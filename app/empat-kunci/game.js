// EMPAT KUNCI · prototaip platformer co-op (tempatan, tukar watak 1-4)
// Aset: Kenney New Platformer Pack (CC0). Atlas dibina dari spritesheet "double" diskala 50%.
'use strict';
(() => {
  const ASSET = window.EK_ASSETS || {};
  const atlas = new Image();
  atlas.src = ASSET.atlas || 'assets/atlas.png';
  const bgHills = new Image(); bgHills.src = ASSET.hills || 'assets/bg_hills.png';
  const bgClouds = new Image(); bgClouds.src = ASSET.clouds || 'assets/bg_clouds.png';
  let A = ASSET.map || null;
  if (!A) fetch('assets/atlas.json').then((r) => r.json()).then((j) => { A = j; });

  // ---------- Bunyi ----------
  const SFX = {};
  for (const n of ['jump', 'coin', 'hurt', 'magic', 'select', 'throw', 'bump', 'gem', 'disappear']) {
    const a = new Audio(); a.preload = 'auto'; a.src = (ASSET.sfx && ASSET.sfx[n]) || `assets/sfx_${n}.ogg`; SFX[n] = a;
  }
  let muted = false;
  function sfx(n, v = 0.5) {
    if (muted || !SFX[n]) return;
    try { const a = SFX[n].cloneNode(); a.volume = v; a.play().catch(() => {}); } catch (e) { /* tiada audio */ }
  }

  // ---------- Kanvas ----------
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  let VW = 0, VH = 0, TS = 48;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    VW = Math.floor(innerWidth * dpr); VH = Math.floor(innerHeight * dpr);
    cv.width = VW; cv.height = VH;
    TS = Math.round(Math.max(28 * dpr, Math.min(VH / 11, VW / 13)));
  }
  addEventListener('resize', resize); resize();

  // ---------- Level ----------
  const LW = 70, LH = 24;
  let L = [];
  const SOLID = new Set(['#', '%', 'B', 'b', 'g']);
  function buildLevel() {
    L = [];
    for (let y = 0; y < LH; y++) L.push(new Array(LW).fill('.'));
    const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L[y][x] = c; };
    fill(0, 0, 69, 0, '#'); fill(0, 0, 0, 23, '#'); fill(69, 0, 69, 23, '#');
    fill(0, 15, 32, 23, '#');          // tanah mula + tengah
    fill(33, 15, 61, 15, '#');         // lantai atas air
    fill(33, 22, 69, 23, '#');         // dasar air
    fill(62, 15, 69, 21, '#');         // tanah bawah kawasan keluar
    fill(33, 16, 61, 21, '~');         // air
    L[15][34] = 'b';                   // penutup air (kunci biru)
    L[15][61] = '.';                   // lubang keluar air
    fill(50, 16, 50, 21, 'G');         // pintu air (tuas A)
    fill(10, 6, 56, 6, '%');           // laluan atas
    L[6][27] = '.'; L[6][28] = '.'; L[6][29] = '.'; // lubang jatuh
    fill(9, 5, 9, 14, 'H'); fill(31, 5, 31, 14, 'H'); // tangga
    fill(20, 3, 22, 3, '%');           // tebing tinggi (kunci biru)
    fill(42, 3, 50, 3, '%');           // terowong gergaji
    fill(34, 5, 35, 5, '^');           // duri atas
    fill(13, 7, 14, 14, 'B');          // dinding bata
    fill(39, 7, 39, 11, '#'); fill(39, 12, 39, 14, 'g'); // bilik kawalan, pintu kunci hijau
    fill(49, 7, 49, 12, '#'); L[13][49] = 'D'; L[14][49] = 'D'; // pintu (tuas B)
    fill(54, 7, 54, 14, 'R');          // pagar merah (suis merah)
  }
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= LW || y >= LH) ? '#' : L[y][x];

  // ---------- Role ----------
  const ROLES = [
    { id: 'pemanjat', name: 'Pemanjat', col: 'yellow', flag: 'yellow', hex: '#f6b83c', jump: 3.6, speed: 6,
      can: 'Panjat tangga, lompat paling tinggi' },
    { id: 'jurutera', name: 'Jurutera', col: 'green', flag: 'green', hex: '#3fc98a', jump: 2.3, speed: 5.5,
      can: 'Satu-satunya yang boleh tarik tuas' },
    { id: 'kuat', name: 'Si Kuat', col: 'pink', flag: 'red', hex: '#ff6f91', jump: 2.1, speed: 5,
      can: 'Angkat bom dan pemberat' },
    { id: 'penyelam', name: 'Penyelam', col: 'purple', flag: 'blue', hex: '#9b7bff', jump: 2.3, speed: 5.5,
      can: 'Berenang dan menyelam' },
  ];
  const GRAV = 34;

  let S = null;
  function init() {
    buildLevel();
    const players = ROLES.map((role, i) => ({
      role, x: 2.5 + i * 1.1, y: 15, vx: 0, vy: 0, face: 1, ground: false, climb: false, swim: false,
      carry: null, check: { x: 2.5 + i * 1.1, y: 15 }, checkT: 0, hitT: 0, anim: 0, coyote: 0, everTop: false, falls: 0,
    }));
    const item = (kind, x, y) => ({ kind, x, y, vx: 0, vy: 0, spawn: { x, y }, lit: 0, ground: false });
    S = {
      players, cur: 0, time: 0, over: false, started: false,
      items: [item('bomb', 7.5, 15), item('weight', 24.5, 15), item('key_blue', 21.5, 3), item('key_green', 44.5, 22)],
      levers: [
        { x: 42.5, y: 15, id: 'A', label: 'pintu air', on: false },
        { x: 44.5, y: 15, id: 'B', label: 'pintu', on: false },
        { x: 46.5, y: 15, id: 'C', label: 'gergaji', on: false },
      ],
      flags: [
        { x: 63.5, color: 'yellow', role: 'pemanjat', up: false },
        { x: 64.8, color: 'green', role: 'jurutera', up: false },
        { x: 66.1, color: 'red', role: 'kuat', up: false },
        { x: 67.4, color: 'blue', role: 'penyelam', up: false },
      ],
      enemies: [
        { kind: 'slime', x: 20, y: 15, x0: 16.5, x1: 26.5, dir: 1, sp: 1.4, flat: 0 },
        { kind: 'bee', x: 38, y: 3.4, x0: 36.5, x1: 41.5, dir: 1, sp: 1.6, t: 0 },
        { kind: 'fish', x: 40, y: 18.6, x0: 36, x1: 48.5, dir: 1, sp: 1.8 },
        { kind: 'fish', x: 56, y: 19.6, x0: 52, x1: 60, dir: -1, sp: 2.2 },
      ],
      saws: [{ x: 45.5, y: 5.5 }, { x: 48.5, y: 5.5 }],
      wallBroken: false, blueOpen: false, greenOpen: false, everBlue: false, everGreen: false,
      switchDown: false, cam: { x: 4, y: 11 }, toastT: 0, fx: [], doneT: 0,
    };
    if (document.body.classList.contains('playing')) toast('Setiap orang ada tugas sendiri. Tekan 1–4 untuk tukar watak.');
  }

  // ---------- Bantuan ----------
  const lever = (id) => S.levers.find((l) => l.id === id).on;
  function solidTile(c) {
    if (SOLID.has(c)) return true;
    if (c === 'R') return !S.switchDown;
    if (c === 'G') return !lever('A');
    if (c === 'D') return !lever('B');
    return false;
  }
  const P = () => S.players[S.cur];
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); if (S) S.toastT = 3.4; }
  function puff(x, y, col, n = 10) { for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 6, t: 0.6, col }); }

  // Kotak lawan grid. h = tinggi badan. Pulangkan true jika bertembung.
  function hits(x, y, hw, h, oneWayFrom) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6), y0 = Math.floor(y - h), y1 = Math.floor(y - 1e-6);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (solidTile(c)) return true;
      // Hujung tangga = platform sehala
      if (oneWayFrom !== undefined && c === 'H' && tileAt(tx, ty - 1) !== 'H' && oneWayFrom <= ty + 1e-3) return true;
    }
    return false;
  }
  function moveBody(b, dt, hw, h, opts = {}) {
    // X
    let nx = b.x + b.vx * dt;
    if (hits(nx, b.y, hw, h)) {
      const step = Math.sign(b.vx) * 0.02; nx = b.x;
      while (step && !hits(nx + step, b.y, hw, h) && Math.abs(nx - b.x) < Math.abs(b.vx * dt)) nx += step;
      b.vx = 0; b.hitWall = true;
    } else b.hitWall = false;
    b.x = nx;
    // Y
    const prevY = b.y;
    let ny = b.y + b.vy * dt;
    b.ground = false;
    const oneWay = (b.vy > 0 && !opts.noOneWay) ? prevY : undefined;
    if (hits(b.x, ny, hw, h, oneWay)) {
      const step = Math.sign(b.vy) * 0.02; ny = b.y;
      while (step && !hits(b.x, ny + step, hw, h, oneWay) && Math.abs(ny - b.y) < Math.abs(b.vy * dt) + 0.02) ny += step;
      if (b.vy > 0) b.ground = true;
      b.vy = 0;
    }
    b.y = ny;
  }
  const inWater = (x, y) => tileAt(Math.floor(x), Math.floor(y)) === '~';
  const onLadder = (p) => tileAt(Math.floor(p.x), Math.floor(p.y - 0.3)) === 'H' || tileAt(Math.floor(p.x), Math.floor(p.y + 0.05)) === 'H';

  function respawn(p, why) {
    if (p.hitT > 0) return;
    sfx('hurt', 0.5); puff(p.x, p.y - 0.7, '#fff');
    if (p.carry) { const it = p.carry; it.x = p.check.x; it.y = p.check.y - 0.1; it.vx = it.vy = 0; p.carry = null; }
    p.x = p.check.x; p.y = p.check.y; p.vx = p.vy = 0; p.climb = false; p.hitT = 1; p.falls++;
    if (why) toast(why);
  }

  // ---------- Input ----------
  const keys = new Set();
  const pressed = new Set();
  const stick = { x: 0, y: 0 };
  let touchJump = false;
  addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (!S || !S.started || S.over) { if (e.code === 'Enter') start(); return; }
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const down = (...c) => c.some((k) => keys.has(k));
  const tap = (...c) => c.some((k) => pressed.has(k));

  // ---------- Aksi ----------
  function nearestItem(p) {
    let best = null, bd = 1.3;
    for (const it of S.items) {
      if (it.gone || S.players.some((q) => q.carry === it)) continue;
      const d = dist(p.x, p.y - 0.5, it.x, it.y - 0.4); if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  const heavy = (it) => it.kind === 'bomb' || it.kind === 'weight';
  const ITEM_NAME = { bomb: 'bom', weight: 'pemberat', key_blue: 'kunci biru', key_green: 'kunci hijau' };

  function interactInfo(p) {
    if (p.carry) {
      if (p.carry.kind === 'bomb') return { label: 'Letak bom (meletup 2 saat)', act: () => dropItem(p, true) };
      return { label: 'Letak ' + ITEM_NAME[p.carry.kind], act: () => dropItem(p, false) };
    }
    const it = nearestItem(p);
    if (it) {
      if (heavy(it) && p.role.id !== 'kuat') return { label: 'Terlalu berat. Hanya Si Kuat boleh angkat', act: () => sfx('bump', 0.3) };
      return { label: 'Ambil ' + ITEM_NAME[it.kind], act: () => { p.carry = it; it.lit = 0; sfx('select', 0.5); } };
    }
    for (const l of S.levers) if (dist(p.x, p.y, l.x, l.y) < 1.1) {
      if (p.role.id !== 'jurutera') return { label: 'Hanya Jurutera boleh tarik tuas', act: () => sfx('bump', 0.3) };
      return { label: `Tarik tuas ${l.label}`, act: () => { l.on = !l.on; sfx('magic', 0.5); toast(leverMsg(l)); } };
    }
    return null;
  }
  function leverMsg(l) {
    if (l.id === 'A') return l.on ? 'Pintu air terbuka. Penyelam boleh lalu.' : 'Pintu air ditutup.';
    if (l.id === 'B') return l.on ? 'Pintu bilik kawalan terbuka.' : 'Pintu ditutup.';
    return l.on ? 'Gergaji di laluan atas berhenti.' : 'Gergaji berpusing semula.';
  }
  function dropItem(p, light) {
    const it = p.carry; p.carry = null;
    it.x = p.x + p.face * 0.6; it.y = p.y - 0.05; it.vx = 0; it.vy = 0;
    if (hits(it.x, it.y, 0.3, 0.6)) it.x = p.x;
    if (light) { it.lit = 2; sfx('throw', 0.4); }
  }
  function throwItem(p) {
    if (!p.carry) return;
    const it = p.carry; p.carry = null;
    it.x = p.x; it.y = p.y - 1.2; it.vx = p.face * 4.5 + p.vx * 0.3; it.vy = -5;
    if (it.kind === 'bomb') it.lit = 2;
    sfx('throw', 0.5);
  }
  function explode(it) {
    sfx('disappear', 0.7); puff(it.x, it.y - 0.4, '#ffb347', 24); S.shake = 0.35;
    // Pecahkan bata yang bersambung dengan kawasan letupan
    const seeds = [];
    for (let y = Math.floor(it.y - 3); y <= Math.floor(it.y + 1); y++) for (let x = Math.floor(it.x - 2.2); x <= Math.floor(it.x + 2.2); x++)
      if (tileAt(x, y) === 'B' && dist(x + 0.5, y + 0.5, it.x, it.y - 0.4) < 2.4) seeds.push([x, y]);
    while (seeds.length) {
      const [x, y] = seeds.pop(); if (tileAt(x, y) !== 'B') continue;
      L[y][x] = '.'; puff(x + 0.5, y + 0.5, '#b0623a', 4);
      seeds.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (!S.wallBroken && tileAt(13, 14) !== 'B') { S.wallBroken = true; toast('Dinding bata pecah! Laluan tengah terbuka.'); }
    for (const p of S.players) if (dist(p.x, p.y - 0.7, it.x, it.y) < 1.3) { p.vy = -9; p.vx = Math.sign(p.x - it.x || 1) * 6; }
    it.lit = 0;
    if (!S.wallBroken) { it.x = it.spawn.x; it.y = it.spawn.y; it.vx = it.vy = 0; toast('Bom kembali ke tempat asal. Letak betul-betul tepi dinding bata.'); }
    else it.gone = true;
  }

  function switchTo(i) {
    if (!S || i < 0 || i > 3 || S.over) return;
    S.cur = i; sfx('select', 0.3);
  }

  // ---------- Kemas kini ----------
  function update(dt) {
    S.time += dt;
    if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) document.getElementById('toast').classList.remove('on'); }
    S.shake = Math.max(0, (S.shake || 0) - dt);

    if (tap('Digit1')) switchTo(0); if (tap('Digit2')) switchTo(1); if (tap('Digit3')) switchTo(2); if (tap('Digit4')) switchTo(3);
    if (tap('Tab')) switchTo((S.cur + 1) % 4);

    const me = P();
    for (const p of S.players) updatePlayer(p, dt, p === me);
    if (tap('KeyE')) { const info = interactInfo(me); if (info) info.act(); }
    if (tap('KeyQ')) throwItem(me);

    // Kunci buka mangga
    for (const p of S.players) {
      if (!p.carry || !p.carry.kind.startsWith('key')) continue;
      const c = p.carry.kind === 'key_blue' ? 'b' : 'g';
      let touch = false;
      for (let y = Math.floor(p.y - 2.5); y <= Math.floor(p.y + 1.5); y++) for (let x = Math.floor(p.x - 1.5); x <= Math.floor(p.x + 1.5); x++)
        if (tileAt(x, y) === c && dist(x + 0.5, y + 0.5, p.x, p.y - 0.7) < 1.35) touch = true;
      if (touch) {
        for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (L[y][x] === c) { L[y][x] = '.'; puff(x + 0.5, y + 0.5, c === 'b' ? '#5aa9ff' : '#3fc98a', 6); }
        p.carry.gone = true; p.carry = null; sfx('magic', 0.6);
        if (c === 'b') { S.blueOpen = true; toast('Penutup air terbuka! Penyelam boleh terjun.'); }
        else { S.greenOpen = true; toast('Bilik kawalan terbuka! Jurutera, tarik tuas.'); }
      }
    }

    // Barang
    for (const it of S.items) {
      if (it.gone) continue;
      const holder = S.players.find((q) => q.carry === it);
      if (holder) {
        it.x = holder.x; it.y = holder.y - 1.35; it.vx = it.vy = 0;
        if (it.kind === 'key_blue') S.everBlue = true; if (it.kind === 'key_green') S.everGreen = true;
      } else {
        const wet = inWater(it.x, it.y - 0.3);
        it.vy = wet ? Math.min(it.vy + 8 * dt, 1.5) : it.vy + GRAV * dt;
        moveBody(it, dt, 0.3, 0.6, { noOneWay: true });
        if (it.ground) it.vx *= 0.8; else it.vx *= 0.995;
        if (it.y > LH + 2 || hits(it.x, it.y, 0.25, 0.5)) { it.x = it.spawn.x; it.y = it.spawn.y; it.vx = it.vy = 0; }
      }
      if (it.lit > 0) { it.lit -= dt; if (it.lit <= 0) { if (holder) holder.carry = null; explode(it); } }
    }

    // Suis merah: ditekan oleh pemberat atau pemain
    const onPlate = (x, y) => Math.abs(x - 51.5) < 0.9 && Math.abs(y - 15) < 0.3;
    const was = S.switchDown;
    S.switchDown = S.items.some((it) => !it.gone && it.kind === 'weight' && !S.players.some((q) => q.carry === it) && onPlate(it.x, it.y))
      || S.players.some((p) => onPlate(p.x, p.y));
    if (S.switchDown !== was) sfx(S.switchDown ? 'coin' : 'bump', 0.35);
    // Pemain tersepit dalam pagar merah ditolak keluar
    if (!S.switchDown) for (const p of S.players) if (hits(p.x, p.y, 0.4, 1.4)) p.x = p.x < 54.5 ? 53.5 : 55.6;

    // Musuh
    for (const e of S.enemies) {
      if (e.flat > 0) { e.flat -= dt; continue; }
      e.x += e.dir * e.sp * dt;
      if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } if (e.x > e.x1) { e.x = e.x1; e.dir = -1; }
      if (e.kind === 'bee') { e.t += dt; e.y = 3.4 + Math.sin(e.t * 2.5) * 0.6; }
      const p = me; if (p.hitT > 0) continue;
      const ey = e.kind === 'slime' ? e.y - 0.35 : e.y;
      if (Math.abs(p.x - e.x) < 0.75 && p.y > ey - 0.45 && p.y - 1.3 < ey + 0.35) {
        if (e.kind === 'slime' && p.vy > 0 && p.y < e.y - 0.25) { e.flat = 6; p.vy = -10; sfx('bump', 0.5); }
        else respawn(p, e.kind === 'fish' ? 'Ikan gigit! Elak ikan bila menyelam.' : null);
      }
    }
    if (!lever('C')) for (const s of S.saws) for (const p of S.players) if (p === me && Math.abs(p.x - s.x) < 0.75 && p.y > s.y - 0.45 && p.y - 1.4 < s.y + 0.45) respawn(p, 'Gergaji! Minta Jurutera matikan gergaji.');

    // Bendera
    for (const f of S.flags) if (!f.up) {
      const p = S.players.find((q) => q.role.id === f.role);
      if (Math.abs(p.x - f.x) < 0.6 && p.y > 13.5) { f.up = true; sfx('gem', 0.6); puff(f.x, 13.5, '#fff27a', 14); toast(`${p.role.name} naikkan bendera!`); }
    }
    if (S.flags.every((f) => f.up)) { S.doneT += dt; if (S.doneT > 1.2) end(); }

    for (const f of S.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 14 * dt; }
    S.fx = S.fx.filter((f) => f.t > 0);

    // Kamera
    const tx = Math.max(VW / 2 / TS, Math.min(LW - VW / 2 / TS, me.x));
    const ty = Math.max(VH / 2 / TS, Math.min(LH - VH / 2 / TS, me.y - 1));
    S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 7); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 7);
    pressed.clear();
  }

  function updatePlayer(p, dt, active) {
    p.hitT = Math.max(0, p.hitT - dt); p.anim += dt;
    let mx = 0, my = 0, jump = false, jumpHeld = false;
    if (active) {
      if (down('KeyA', 'ArrowLeft')) mx -= 1; if (down('KeyD', 'ArrowRight')) mx += 1;
      if (down('KeyW', 'ArrowUp')) my -= 1; if (down('KeyS', 'ArrowDown')) my += 1;
      if (Math.abs(stick.x) > 0.3) mx += Math.sign(stick.x); if (Math.abs(stick.y) > 0.5) my += Math.sign(stick.y);
      mx = Math.max(-1, Math.min(1, mx)); my = Math.max(-1, Math.min(1, my));
      jump = tap('Space', 'KeyW', 'ArrowUp', 'TouchJump'); jumpHeld = down('Space', 'KeyW', 'ArrowUp') || touchJump;
    }
    const r = p.role;
    const speed = r.speed * (p.carry && heavy(p.carry) ? 0.8 : 1);
    const wet = inWater(p.x, p.y - 0.7);
    // Air
    if (wet && r.id !== 'penyelam') { respawn(p, 'Hanya Penyelam boleh berenang.'); return; }
    p.swim = wet;
    if (p.swim) {
      p.vx += (mx * 4.5 - p.vx) * Math.min(1, dt * 6);
      const up = active && (down('KeyW', 'ArrowUp', 'Space') || touchJump || stick.y < -0.5);
      const dn = active && (down('KeyS', 'ArrowDown') || stick.y > 0.5);
      const want = up ? -4.5 : dn ? 4 : 0.6;
      p.vy += (want - p.vy) * Math.min(1, dt * 5);
      // Keluar dari air: lompat bila kepala dah di permukaan
      if (up && !inWater(p.x, p.y - 1.5)) p.vy = -Math.sqrt(2 * GRAV * 2.4);
      if (mx) p.face = mx;
      moveBody(p, dt, 0.4, 1.4, { noOneWay: true });
      afterMove(p, dt); return;
    }
    // Tangga (Pemanjat sahaja)
    if (r.id === 'pemanjat' && onLadder(p) && my !== 0 && !p.climb) p.climb = true;
    if (p.climb) {
      if (!onLadder(p) || jump || (mx !== 0 && my === 0 && p.ground)) p.climb = false;
    }
    if (p.climb) {
      const lx = Math.floor(p.x) + 0.5; p.x += (lx - p.x) * Math.min(1, dt * 12);
      p.vx = mx * 2; p.vy = my * 4;
      // Berhenti di puncak tangga
      if (my < 0 && tileAt(Math.floor(p.x), Math.floor(p.y - 0.05)) !== 'H') { p.vy = 0; p.climb = false; }
      moveBody(p, dt, 0.4, 1.4, { noOneWay: my > 0 });
      if (mx) p.face = mx;
      afterMove(p, dt); return;
    }
    // Biasa
    const acc = p.ground ? 40 : 22;
    p.vx += (mx * speed - p.vx) * Math.min(1, acc * dt / speed);
    if (mx) p.face = mx;
    p.coyote = p.ground ? 0.1 : p.coyote - dt;
    if (jump && p.coyote > 0) { p.vy = -Math.sqrt(2 * GRAV * r.jump); p.coyote = 0; sfx('jump', 0.3); }
    if (!jumpHeld && p.vy < -4) p.vy += GRAV * 1.6 * dt;
    p.vy = Math.min(p.vy + GRAV * dt, 18);
    const dropThrough = active && my > 0;
    moveBody(p, dt, 0.4, 1.4, { noOneWay: dropThrough });
    afterMove(p, dt);
  }
  function afterMove(p, dt) {
    // Duri
    for (let x = Math.floor(p.x - 0.35); x <= Math.floor(p.x + 0.35); x++)
      if (tileAt(x, Math.floor(p.y - 0.1)) === '^' && p.y - Math.floor(p.y - 0.1) > 0.5) { respawn(p, 'Aduh, duri!'); return; }
    if (p.y < 6.5) p.everTop = true;
    // Titik simpan: bila berdiri selamat
    p.checkT -= dt;
    if (p.ground && !p.swim && p.checkT <= 0) {
      p.checkT = 0.4;
      let safe = true;
      for (const e of S.enemies) if (dist(p.x, p.y, e.x, e.y) < 3) safe = false;
      for (const s of S.saws) if (dist(p.x, p.y, s.x, s.y) < 2.5) safe = false;
      for (let x = Math.floor(p.x - 1.5); x <= Math.floor(p.x + 1.5); x++) if (tileAt(x, Math.floor(p.y - 0.1)) === '^') safe = false;
      if (tileAt(Math.floor(p.x), Math.floor(p.y)) === '~' || tileAt(Math.floor(p.x - 0.4), Math.floor(p.y)) === '.' || tileAt(Math.floor(p.x + 0.4), Math.floor(p.y)) === '.') safe = false;
      if (safe) p.check = { x: p.x, y: p.y };
    }
    if (p.swim && p.checkT <= 0) {
      p.checkT = 0.4;
      if (!S.enemies.some((e) => e.kind === 'fish' && dist(p.x, p.y, e.x, e.y) < 3)) p.check = { x: p.x, y: p.y };
    }
  }

  // ---------- Senarai tugas ----------
  function tasks(role) {
    const f = (c) => S.flags.find((x) => x.color === c).up;
    if (role === 'pemanjat') return [
      ['Panjat tangga ke laluan atas', S.players[0].everTop],
      ['Ambil kunci biru di tebing tinggi', S.everBlue],
      ['Hantar kunci biru ke bawah melalui lubang', S.blueOpen || S.items[2].y > 7],
      ['Tunggu Jurutera matikan gergaji', lever('C')],
      ['Naikkan bendera kuning', f('yellow')]];
    if (role === 'jurutera') return [
      ['Tunggu Si Kuat letupkan dinding bata', S.wallBroken],
      ['Masuk bilik kawalan (perlu kunci hijau)', S.greenOpen],
      ['Tarik tuas gergaji untuk Pemanjat', lever('C')],
      ['Tarik tuas pintu untuk Si Kuat', lever('B')],
      ['Tarik tuas pintu air untuk Penyelam', lever('A')],
      ['Naikkan bendera hijau', f('green')]];
    if (role === 'kuat') return [
      ['Bawa bom ke dinding bata, tekan E', S.wallBroken],
      ['Bawa pemberat ke suis merah', S.switchDown],
      ['Naikkan bendera merah', f('red')]];
    return [
      ['Tunggu kunci biru untuk buka penutup air', S.blueOpen],
      ['Selam, ambil kunci hijau di dasar', S.everGreen],
      ['Buka bilik kawalan dengan kunci hijau', S.greenOpen],
      ['Lalu pintu air, timbul di kawasan keluar', S.players[3].x > 57 && S.players[3].y < 16],
      ['Naikkan bendera biru', f('blue')]];
  }

  // ---------- Lukis ----------
  function spr(name, x, y, w, h, flip = false, alpha = 1) {
    const r = A && A[name]; if (!r) return;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(atlas, r[0], r[1], r[2], r[3], 0, 0, w, h); ctx.restore(); }
    else ctx.drawImage(atlas, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
    if (alpha !== 1) ctx.globalAlpha = 1;
  }
  let camX = 0, camY = 0;
  const sx = (x) => (x - camX) * TS + VW / 2;
  const sy = (y) => (y - camY) * TS + VH / 2;

  function draw() {
    camX = S.cam.x + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    camY = S.cam.y + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    // Langit dan latar: awan di atas, bukit di bawah, bergerak perlahan (parallax)
    ctx.fillStyle = '#c3e3ff'; ctx.fillRect(0, 0, VW, VH);
    const bw = 8 * TS, off = -((camX * TS * 0.3) % bw);
    for (const [img, top] of [[bgClouds, -1], [bgHills, 7]]) {
      if (!img.complete || !img.naturalWidth) continue;
      const y = sy(top) + (camY - 11) * TS * 0.3;
      for (let x = off - bw; x < VW + bw; x += bw) ctx.drawImage(img, x, y, bw + 1, bw);
    }
    const x0 = Math.max(0, Math.floor(camX - VW / 2 / TS) - 1), x1 = Math.min(LW - 1, Math.ceil(camX + VW / 2 / TS) + 1);
    const y0 = Math.max(0, Math.floor(camY - VH / 2 / TS) - 1), y1 = Math.min(LH - 1, Math.ceil(camY + VH / 2 / TS) + 1);
    // Dinding belakang gua (di bawah laluan atas)
    ctx.fillStyle = 'rgba(70,60,90,0.35)';
    ctx.fillRect(sx(10), sy(7), 47 * TS, 8 * TS);
    ctx.fillStyle = 'rgba(30,80,140,0.25)';
    ctx.fillRect(sx(33), sy(16), 29 * TS, 6 * TS);

    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x], px = sx(x), py = sy(y);
      const up = tileAt(x, y - 1);
      if (c === '#') spr(SOLID.has(up) || up === 'g' ? 'terrain_stone_block_center' : 'terrain_stone_block_top', px, py, TS + 1, TS + 1);
      else if (c === '%') spr(up === '%' ? 'terrain_purple_block_center' : 'terrain_purple_block_top', px, py, TS + 1, TS + 1);
      else if (c === 'B') spr('bricks_brown', px, py, TS + 1, TS + 1);
      else if (c === 'b') spr('lock_blue', px, py, TS + 1, TS + 1);
      else if (c === 'g') spr('lock_green', px, py, TS + 1, TS + 1);
      else if (c === 'H') spr(up !== 'H' ? 'ladder_top' : tileAt(x, y + 1) !== 'H' ? 'ladder_bottom' : 'ladder_middle', px, py, TS, TS);
      else if (c === '^') spr('spikes', px, py, TS, TS);
      else if (c === 'R') spr('block_red', px, py, TS + 1, TS + 1, false, S.switchDown ? 0.18 : 1);
      else if (c === 'G') spr(lever('A') ? 'block_strong_danger_active' : 'block_strong_danger', px, py, TS + 1, TS + 1, false, lever('A') ? 0.2 : 1);
      else if (c === 'D') spr(lever('B') ? (tileAt(x, y - 1) === 'D' ? 'door_open' : 'door_open_top') : (tileAt(x, y - 1) === 'D' ? 'door_closed' : 'door_closed_top'), px, py, TS, TS);
    }
    // Hiasan
    spr('torch_on_' + (Math.floor(S.time * 6) % 2 ? 'a' : 'b'), sx(41), sy(10), TS, TS);
    spr('window', sx(44), sy(9), TS, TS);
    spr('torch_on_' + (Math.floor(S.time * 6 + 1) % 2 ? 'a' : 'b'), sx(47), sy(10), TS, TS);
    spr('sign_right', sx(11), sy(14), TS, TS);
    spr('bush', sx(3), sy(14), TS, TS); spr('grass', sx(60), sy(14), TS, TS); spr('mushroom_red', sx(17), sy(5), TS, TS);
    spr('sign_exit', sx(58), sy(14), TS, TS);
    // Pintu keluar
    const allUp = S.flags.every((f) => f.up);
    spr(allUp ? 'door_open_top' : 'door_closed_top', sx(68) - TS * 0.02, sy(13), TS, TS);
    spr(allUp ? 'door_open' : 'door_closed', sx(68) - TS * 0.02, sy(14), TS, TS);
    // Suis merah
    spr(S.switchDown ? 'switch_red_pressed' : 'switch_red', sx(51), sy(14), TS, TS);
    // Tuas
    for (const l of S.levers) {
      spr(l.on ? 'lever_right' : 'lever_left', sx(l.x - 0.5), sy(l.y - 1), TS, TS);
      label(l.id === 'A' ? 'Air' : l.id === 'B' ? 'Pintu' : 'Gergaji', l.x, l.y - 1.15, '#fff');
    }
    // Bendera
    for (const f of S.flags) spr(f.up ? `flag_${f.color}_${Math.floor(S.time * 4) % 2 ? 'a' : 'b'}` : 'flag_off', sx(f.x - 0.5), sy(14), TS, TS);
    for (const f of S.flags) if (!f.up) { ctx.fillStyle = { yellow: '#f6b83c', green: '#3fc98a', red: '#ff5d6c', blue: '#5aa9ff' }[f.color]; ctx.fillRect(sx(f.x - 0.15), sy(14.85), TS * 0.3, TS * 0.12); }
    // Gergaji
    for (const s of S.saws) if (!lever('C')) spr(Math.floor(S.time * 16) % 2 ? 'saw_a' : 'saw_b', sx(s.x - 0.5), sy(s.y - 0.5), TS, TS);
      else spr('saw_a', sx(s.x - 0.5), sy(s.y - 0.1), TS, TS, false, 0.3);
    // Musuh
    for (const e of S.enemies) {
      const fr = Math.floor(S.time * 6) % 2 ? 'a' : 'b';
      if (e.kind === 'slime') spr(e.flat > 0 ? 'slime_normal_flat' : 'slime_normal_walk_' + fr, sx(e.x - 0.5), sy(e.y - 1), TS, TS, e.dir > 0);
      else if (e.kind === 'bee') spr('bee_' + fr, sx(e.x - 0.5), sy(e.y - 0.5), TS, TS, e.dir > 0);
      else spr('fish_blue_swim_' + fr, sx(e.x - 0.5), sy(e.y - 0.5), TS, TS, e.dir > 0);
    }
    // Barang
    for (const it of S.items) if (!it.gone && !S.players.some((q) => q.carry === it)) drawItem(it);
    // Pemain
    S.players.forEach((p, i) => { if (i !== S.cur) drawPlayer(p, false); });
    drawPlayer(P(), true);
    // Air di depan
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L[y][x] === '~')
      spr(tileAt(x, y - 1) !== '~' ? 'water_top' : 'water', sx(x), sy(y), TS + 1, TS + 1, false, 0.55);
    for (const f of S.fx) { ctx.fillStyle = f.col; ctx.globalAlpha = Math.max(0, f.t / 0.6); ctx.fillRect(sx(f.x), sy(f.y), TS * 0.12, TS * 0.12); }
    ctx.globalAlpha = 1;
    drawMarkers();
  }
  function label(t, x, y, col) {
    ctx.font = `600 ${Math.round(TS * 0.26)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = TS * 0.08; ctx.strokeStyle = 'rgba(30,30,50,0.8)'; ctx.strokeText(t, sx(x), sy(y));
    ctx.fillStyle = col; ctx.fillText(t, sx(x), sy(y));
  }
  function drawItem(it) {
    const bob = it.kind.startsWith('key') && it.ground ? Math.sin(S.time * 3 + it.x) * TS * 0.05 : 0;
    const name = it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind;
    spr(name, sx(it.x - 0.5), sy(it.y - 1) + bob, TS, TS);
    if (it.kind.startsWith('key') && it.ground) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = TS * 0.04; ctx.beginPath(); ctx.arc(sx(it.x), sy(it.y - 0.5), TS * (0.55 + 0.05 * Math.sin(S.time * 4)), 0, 7); ctx.stroke(); }
  }
  function drawPlayer(p, active) {
    if (p.hitT > 0 && Math.floor(p.hitT * 12) % 2) return;
    const c = p.role.col;
    let fr = 'idle';
    if (p.climb) fr = Math.floor(p.y * 3) % 2 ? 'climb_a' : 'climb_b';
    else if (p.swim) fr = Math.floor(S.time * 4) % 2 ? 'walk_a' : 'jump';
    else if (!p.ground) fr = 'jump';
    else if (Math.abs(p.vx) > 0.5) fr = Math.floor(p.anim * 8) % 2 ? 'walk_a' : 'walk_b';
    if (p.hitT > 0.6) fr = 'hit';
    spr(`character_${c}_${fr}`, sx(p.x - 1), sy(p.y - 2), TS * 2, TS * 2, p.face < 0, active ? 1 : 0.85);
    if (p.carry) {
      const it = p.carry;
      spr(it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind, sx(p.x - 0.4), sy(p.y - 2.25), TS * 0.8, TS * 0.8);
    }
    if (active) {
      const ay = sy(p.y - (p.carry ? 2.5 : 1.75)) + Math.sin(S.time * 5) * TS * 0.06;
      ctx.fillStyle = p.role.hex; ctx.strokeStyle = '#26203a'; ctx.lineWidth = TS * 0.05;
      ctx.beginPath(); ctx.moveTo(sx(p.x) - TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x) + TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x), ay); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else label(String(S.players.indexOf(p) + 1), p.x, p.y - 1.65, p.role.hex);
  }
  function drawMarkers() {
    const pad = TS * 0.8;
    S.players.forEach((p, i) => {
      if (i === S.cur) return;
      let x = sx(p.x), y = sy(p.y - 0.8);
      if (x > pad && x < VW - pad && y > pad && y < VH - pad) return;
      const cx = VW / 2, cy = VH / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((VW / 2 - pad) / Math.abs(dx || 1), (VH / 2 - pad) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k;
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = p.role.hex; ctx.lineWidth = TS * 0.08;
      ctx.beginPath(); ctx.arc(x, y, TS * 0.45, 0, 7); ctx.fill(); ctx.stroke();
      spr('hud_player_' + p.role.col, x - TS * 0.32, y - TS * 0.32, TS * 0.64, TS * 0.64);
    });
  }

  // ---------- HUD ----------
  const teamEl = document.getElementById('team');
  function buildHud() {
    teamEl.innerHTML = '';
    S.players.forEach((p, i) => {
      const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', p.role.hex);
      b.innerHTML = `<span class="ic" data-s="hud_player_${p.role.col}"></span><span class="nm"><b>${i + 1}</b> ${p.role.name}</span><span class="cr"></span>`;
      b.addEventListener('click', () => switchTo(i));
      teamEl.appendChild(b); p.card = b;
    });
    paintIcons(teamEl);
  }
  function paintIcons(root) {
    if (!A) return;
    root.querySelectorAll('[data-s]').forEach((el) => {
      const r = A[el.dataset.s]; if (!r) return;
      const s = 32 / r[2];
      el.style.backgroundImage = `url(${atlas.src})`;
      el.style.backgroundSize = `${atlas.naturalWidth * s}px ${atlas.naturalHeight * s}px`;
      el.style.backgroundPosition = `${-r[0] * s}px ${-r[1] * s}px`;
    });
  }
  let hudT = 0, lastTaskKey = '';
  function updateHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.12;
    S.players.forEach((p, i) => {
      p.card.classList.toggle('on', i === S.cur);
      const t = tasks(p.role.id); const next = t.find((x) => !x[1]);
      p.card.querySelector('.cr').textContent = next ? next[0] : 'Siap!';
      p.card.classList.toggle('done', !next);
    });
    const me = P(), t = tasks(me.role.id);
    const key = me.role.id + t.map((x) => x[1] ? 1 : 0).join('');
    if (key !== lastTaskKey) {
      lastTaskKey = key;
      const box = document.getElementById('tasks');
      box.style.setProperty('--c', me.role.hex);
      const ni = t.findIndex((x) => !x[1]);
      box.innerHTML = `<h3>${me.role.name}</h3><p>${me.role.can}</p><ol>${t.map(([txt, ok], i) => `<li class="${ok ? 'ok' : ''}${i === ni ? ' next' : ''}" value="${i + 1}">${txt}</li>`).join('')}</ol>`;
    }
    const info = interactInfo(me);
    const pr = document.getElementById('prompt');
    pr.hidden = !info && !me.carry;
    pr.textContent = info ? `E: ${info.label}${me.carry ? '   ·   Q: Baling' : ''}` : '';
    const tm = Math.floor(S.time);
    document.getElementById('time').textContent = `${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, '0')}`;
  }

  function end() {
    if (S.over) return; S.over = true; sfx('magic', 0.7);
    const tm = Math.floor(S.time), falls = S.players.reduce((s, p) => s + p.falls, 0);
    const el = document.getElementById('screen-end');
    el.querySelector('p').textContent = `Masa: ${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, '0')} · Jatuh atau tersangkut: ${falls} kali`;
    el.hidden = false;
  }

  // ---------- Sentuh ----------
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  const stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null, sc = { x: 0, y: 0 };
  stickEl.addEventListener('pointerdown', (e) => { sid = e.pointerId; stickEl.setPointerCapture(sid); const r = stickEl.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; mv(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === sid) mv(e); });
  const stop = (e) => { if (e.pointerId !== sid) return; sid = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', stop); stickEl.addEventListener('pointercancel', stop);
  function mv(e) {
    const R = stickEl.offsetWidth / 2; let dx = e.clientX - sc.x, dy = e.clientY - sc.y; const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    stick.x = dx / R; stick.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  const bJ = document.getElementById('bJ');
  bJ.addEventListener('pointerdown', (e) => { e.preventDefault(); touchJump = true; pressed.add('TouchJump'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bJ.addEventListener(ev, () => { touchJump = false; }));
  document.getElementById('bE').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('KeyE'); });
  document.getElementById('bQ').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('KeyQ'); });
  document.getElementById('bT').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('Tab'); });

  // ---------- Mula ----------
  function start() {
    init(); buildHud(); S.started = true; lastTaskKey = ''; document.body.classList.add('playing'); toast('Setiap orang ada tugas sendiri. Tekan 1–4 untuk tukar watak.');
    document.getElementById('screen-start').hidden = true;
    document.getElementById('screen-end').hidden = true;
  }
  document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', start));
  document.getElementById('restart').addEventListener('click', () => { if (S && S.started) start(); });
  document.getElementById('mute').addEventListener('click', (e) => { muted = !muted; e.currentTarget.textContent = muted ? 'Bunyi: tutup' : 'Bunyi: buka'; });

  function showRoles() {
    const ul = document.getElementById('roles');
    if (ul.children.length || !A) return;
    ROLES.forEach((r, i) => {
      const li = document.createElement('li'); li.style.setProperty('--c', r.hex);
      li.innerHTML = `<span class="ic" data-s="hud_player_${r.col}"></span><div><b>${i + 1}. ${r.name}</b><span>${r.can}</span></div>`;
      ul.appendChild(li);
    });
    paintIcons(ul);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (A && atlas.complete) {
      showRoles();
      if (!S) init();
      if (S.started && !S.over) update(dt); else pressed.clear();
      draw();
      if (S.started) updateHud(dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.__ek = { get state() { return S; }, start, switchTo, get level() { return L; } };
})();
