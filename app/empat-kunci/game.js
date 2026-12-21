// EMPAT KUNCI: STESEN · platformer co-op yang boleh diulang
// Satu map besar dengan 9 stesen. Setiap round: pesanan rawak, barang di tempat rawak,
// wayar tuas diacak (hanya Jurutera tahu), dan krisis yang perlukan role tertentu.
// Aset: Kenney New Platformer Pack (CC0).
'use strict';
(() => {
  const ASSET = window.EK_ASSETS || {};
  const atlas = new Image(); atlas.src = ASSET.atlas || 'assets/atlas.png';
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
  const dark = document.createElement('canvas'), dctx = dark.getContext('2d');
  let VW = 0, VH = 0, TS = 48, DPR = 1;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    VW = Math.floor(innerWidth * DPR); VH = Math.floor(innerHeight * DPR);
    cv.width = VW; cv.height = VH; dark.width = VW; dark.height = VH;
    TS = Math.round(Math.max(26 * DPR, Math.min(VH / 12, VW / 15)));
  }
  addEventListener('resize', resize); resize();

  // ---------- Map ----------
  // Lapisan: atas (baris 1-10, lantai 11), tengah (12-21, lantai 22), bawah (23-32, lantai 33).
  // Lajur: kiri (x<38), tengah (38-80), kanan (x>81).
  const LW = 120, LH = 36;
  let L = [];
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L[y][x] = c; };
  function buildLevel() {
    L = [];
    for (let y = 0; y < LH; y++) L.push(new Array(LW).fill('#'));
    fill(1, 1, 118, 10, '.'); fill(1, 11, 118, 11, '%');
    fill(1, 12, 118, 21, '.');
    fill(1, 23, 118, 32, '.');
    // Dinding antara stesen
    fill(38, 12, 38, 17, '#'); fill(81, 12, 81, 17, '#');
    fill(38, 23, 38, 28, '#'); fill(81, 23, 81, 32, '#');
    fill(74, 23, 74, 30, '#'); fill(74, 31, 74, 32, 'V');   // Bilik Harta
    // Lubang di lantai tengah
    fill(30, 22, 31, 22, '.');      // Bengkel -> Lombong
    fill(56, 22, 63, 22, '.');      // tangga Hab <-> Parit
    fill(100, 22, 101, 22, '.');    // Kawalan -> Kolam (Penyelam)
    // Tangga platform sehala di Parit
    fill(59, 31, 64, 31, '='); fill(54, 29, 59, 29, '='); fill(59, 27, 64, 27, '=');
    fill(54, 25, 59, 25, '='); fill(59, 23, 64, 23, '=');
    // Lekuk parit yang boleh banjir
    fill(65, 33, 72, 33, 'w');
    // Kolam
    fill(82, 25, 117, 32, '~'); fill(97, 24, 104, 24, '=');
    // Tangga panjat (Pemanjat)
    for (const x of [6, 45, 112]) fill(x, 10, x, 21, 'H');
    // Tebing tinggi dan duri di lapisan atas
    fill(14, 8, 16, 8, '%'); fill(51, 8, 53, 8, '%'); fill(94, 8, 96, 8, '%');
    fill(24, 10, 25, 10, '^'); fill(88, 10, 89, 10, '^'); fill(68, 10, 69, 10, '^');
    fill(33, 8, 35, 8, '%'); fill(78, 8, 80, 8, '%');
  }
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= LW || y >= LH) ? '#' : L[y][x];

  const ZONES = [
    ['Tebing Kiri', 'Menara Lampu', 'Tebing Kanan'],
    ['Bengkel', 'Hab', 'Bilik Kawalan'],
    ['Lombong', 'Parit', 'Kolam'],
  ];
  function zoneName(x, y) {
    const r = y < 11.5 ? 0 : y < 22.5 ? 1 : 2, c = x < 38 ? 0 : x < 81 ? 1 : 2;
    if (r === 2 && c === 1 && x > 74) return 'Bilik Harta';
    return ZONES[r][c];
  }

  // ---------- Role ----------
  const ROLES = [
    { id: 'pemanjat', name: 'Pemanjat', col: 'yellow', hex: '#f6b83c', jump: 3.6, speed: 6.2, can: 'Panjat tangga ke tebing, lompat paling tinggi' },
    { id: 'jurutera', name: 'Jurutera', col: 'green', hex: '#3fc98a', jump: 2.6, speed: 5.8, can: 'Tarik tuas, nampak wayar tuas' },
    { id: 'kuat', name: 'Si Kuat', col: 'pink', hex: '#ff6f91', jump: 2.5, speed: 5.4, can: 'Angkat bom dan pemberat' },
    { id: 'penyelam', name: 'Penyelam', col: 'purple', hex: '#9b7bff', jump: 2.6, speed: 5.8, can: 'Berenang dan menyelam' },
  ];
  const GRAV = 34;
  const ROUND = 360;

  // Tempat barang muncul, ikut siapa yang boleh sampai
  const SPOTS = {
    high: [[15.5, 8], [34.5, 8], [52.5, 8], [79.5, 8], [95.5, 8], [116.5, 11]],
    water: [[88.5, 33], [94.5, 33], [108.5, 33], [116.5, 33]],
    vault: [[77.5, 33], [79.5, 33]],
    brick: [[8.5, 33], [18.5, 33], [28.5, 33]],
  };
  const SPOT_HINT = { high: 'di tebing atas', water: 'di dasar Kolam', vault: 'dalam Bilik Harta', brick: 'dalam bata di Lombong' };
  const TORCH_SPOTS = [[12.5, 11], [33.5, 8], [52.5, 8], [72.5, 11], [95.5, 8], [106.5, 11]];
  const PLATE_SPOTS = [[20.5, 22, 'Bengkel'], [76.5, 22, 'Hab'], [107.5, 22, 'Bilik Kawalan'], [22.5, 33, 'Lombong'], [48.5, 33, 'Parit']];
  const MACHINES = [
    { id: 'm_bengkel', name: 'Mesin Bengkel', x: 25.5, y: 22 },
    { id: 'm_lombong', name: 'Mesin Lombong', x: 34.5, y: 33 },
    { id: 'm_tebing', name: 'Mesin Tebing', x: 104.5, y: 11 },
  ];
  const ITEM_NAME = {
    bomb: 'bom', weight: 'pemberat', key_red: 'kunci merah', key_yellow: 'kunci kuning', key_blue: 'kunci biru', key_green: 'kunci hijau',
    gem_blue: 'permata biru', gem_red: 'permata merah', gem_green: 'permata hijau', gem_yellow: 'permata kuning',
  };
  const CHUTE = { x: 70.5, y: 22 };
  const LEVERS_X = [85.5, 88.5, 91.5, 94.5];
  const PANEL = { x: 97.5, y: 22 }, LAMP = { x: 60.5, y: 11 }, VALVE = { x: 112.5, y: 33 }, DISPENSER = { x: 10.5, y: 22 };

  let S = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function init() {
    buildLevel();
    const players = ROLES.map((role, i) => ({
      role, x: 64.5 + i * 1.2, y: 22, vx: 0, vy: 0, face: 1, ground: false, climb: false, swim: false,
      carry: null, check: { x: 64.5 + i * 1.2, y: 22 }, checkT: 0, hitT: 0, anim: 0, coyote: 0, falls: 0,
    }));
    // Wayar tuas rawak: 4 tuas -> Pintu Harta + 3 mesin
    const targets = shuffle(['harta', 'm_bengkel', 'm_lombong', 'm_tebing']);
    S = {
      players, cur: 0, time: 0, over: false, started: false,
      items: [mkItem('weight', 16.5, 22, { home: true })],
      levers: LEVERS_X.map((x, i) => ({ x, y: 22, n: i + 1, on: false, target: targets[i] })),
      orders: [], torches: [], plates: [], nextOrder: 2, orderSeq: 0,
      crisis: null, nextCrisis: 50, crisisBag: [], crisesFixed: 0,
      score: 0, done: 0, failed: 0, bombT: 0, fx: [], toastT: 0, shake: 0,
      enemies: [
        { kind: 'slime', x: 12, y: 33, x0: 10.5, x1: 16, dir: 1, sp: 1.3, flat: 0 },
        { kind: 'slime', x: 22, y: 33, x0: 20.5, x1: 26.5, dir: -1, sp: 1.5, flat: 0 },
        { kind: 'slime', x: 50, y: 33, x0: 40.5, x1: 53.5, dir: 1, sp: 1.6, flat: 0 },
        { kind: 'bee', x: 60, y: 8, x0: 47, x1: 75, dir: 1, sp: 1.8, t: 0, by: 7.5 },
        { kind: 'bee', x: 100, y: 7, x0: 85, x1: 110, dir: -1, sp: 2, t: 1, by: 6.5 },
        { kind: 'fish', x: 90, y: 28, x0: 84, x1: 97, dir: 1, sp: 1.8 },
        { kind: 'fish', x: 110, y: 30.5, x0: 103, x1: 116, dir: -1, sp: 2.1 },
      ],
      cam: { x: 66, y: 18 },
    };
    spawnBomb();
  }
  function mkItem(kind, x, y, extra = {}) {
    return { kind, x, y, vx: 0, vy: 0, spawn: { x, y }, lit: 0, ground: false, gone: false, ...extra };
  }
  function spawnBomb() { S.items.push(mkItem('bomb', DISPENSER.x, DISPENSER.y, { bomb: true })); }

  // ---------- Pesanan ----------
  const busySpots = () => S.orders.filter((o) => o.spot).map((o) => o.spot.join());
  function newOrder() {
    const kinds = ['hantar', 'hantar', 'obor', 'mesin', 'suis'];
    const active = S.orders.map((o) => o.type);
    let type;
    for (let i = 0; i < 12; i++) {
      type = pick(kinds);
      if (type === 'mesin' && S.orders.filter((o) => o.type === 'mesin').length >= 2) continue;
      if (type === 'suis' && active.includes('suis')) continue;
      if (active.filter((t) => t === type).length >= 2) continue;
      break;
    }
    const id = ++S.orderSeq;
    if (type === 'hantar') {
      const used = S.orders.filter((o) => o.item).map((o) => o.item.kind);
      const kind = pick(Object.keys(ITEM_NAME).filter((k) => k.startsWith('key') || k.startsWith('gem')).filter((k) => !used.includes(k)));
      const cat = pick(['high', 'water', 'vault', 'brick', 'high', 'water', 'brick']);
      const spot = pick(SPOTS[cat].filter((s) => !busySpots().includes(s.join()))) || SPOTS.high[0];
      const item = mkItem(kind, spot[0], spot[1], { order: id });
      if (cat === 'brick') brickPocket(Math.floor(spot[0]));
      S.items.push(item);
      S.orders.push({ id, type, item, spot, cat, t: 110, max: 110, pts: 40,
        text: `Hantar ${ITEM_NAME[kind]} ke Peti Hantar`, hint: SPOT_HINT[cat], icon: kind });
    } else if (type === 'obor') {
      const free = TORCH_SPOTS.filter((s) => !S.torches.some((t) => t.x === s[0] && !t.lit));
      const s = pick(free); const torch = { x: s[0], y: s[1], lit: false, order: id };
      S.torches = S.torches.filter((t) => !(t.x === s[0] && t.lit)); S.torches.push(torch);
      S.orders.push({ id, type, torch, t: 75, max: 75, pts: 25, text: `Nyalakan obor di ${zoneName(s[0], s[1] - 0.5)}`, hint: 'tempat tinggi', icon: 'torch_on_a' });
    } else if (type === 'mesin') {
      const free = MACHINES.filter((m) => !S.orders.some((o) => o.machine === m));
      const m = pick(free);
      S.orders.push({ id, type, machine: m, t: 90, max: 90, pts: 35, text: `Hidupkan ${m.name}`, hint: 'Jurutera tarik tuas yang betul, kemudian tekan E di mesin', icon: 'block_exclamation' });
    } else {
      const s = pick(PLATE_SPOTS); const plate = { x: s[0], y: s[1], hold: 0, order: id };
      S.plates.push(plate);
      S.orders.push({ id, type, plate, t: 90, max: 90, pts: 30, text: `Letak pemberat atas suis di ${s[2]}`, hint: 'Si Kuat bawa pemberat', icon: 'switch_blue' });
    }
    sfx('select', 0.4);
  }
  function brickPocket(x) {
    fill(x - 1, 30, x + 1, 30, 'B'); fill(x - 1, 31, x - 1, 32, 'B'); fill(x + 1, 31, x + 1, 32, 'B');
  }
  function completeOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.score += o.pts; S.done++;
    sfx('gem', 0.6); toast(`Pesanan siap: +${o.pts}`);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
  }
  function failOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.score = Math.max(0, S.score - 10); S.failed++;
    if (o.item && !S.players.some((p) => p.carry === o.item)) o.item.gone = true;
    if (o.item) { const h = S.players.find((p) => p.carry === o.item); if (h) h.carry = null; o.item.gone = true; }
    if (o.torch) S.torches = S.torches.filter((t) => t !== o.torch);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
    sfx('bump', 0.5); toast('Pesanan terlepas: -10');
  }

  // ---------- Krisis ----------
  const CRISES = {
    banjir: { title: 'BANJIR di Parit!', who: 'Penyelam', task: 'Penyelam: putar injap di dasar Kolam', role: 'penyelam' },
    gelap: { title: 'LAMPU PADAM!', who: 'Pemanjat', task: 'Pemanjat: hidupkan lampu di Menara Lampu', role: 'pemanjat' },
    panel: { title: 'PANEL ROSAK!', who: 'Jurutera', task: 'Jurutera: baiki panel di Bilik Kawalan (tuas mati)', role: 'jurutera' },
    runtuh: { title: 'BATU RUNTUH!', who: 'Si Kuat', task: 'Si Kuat: letupkan bata yang tutup tangga Parit', role: 'kuat' },
  };
  function startCrisis() {
    if (!S.crisisBag.length) S.crisisBag = shuffle(Object.keys(CRISES));
    const k = S.crisisBag.pop();
    S.crisis = { k, t: 40, penalised: false };
    if (k === 'runtuh') {
      fill(56, 22, 63, 22, 'B'); fill(56, 21, 63, 21, 'B');
      for (const p of S.players) if (hits(p.x, p.y, 0.4, 1.4)) { p.y = p.y > 22.5 ? 24 : 21; p.vy = 0; if (hits(p.x, p.y, 0.4, 1.4)) p.x = p.x < 60 ? 55 : 65; }
    }
    if (k === 'banjir') for (const p of S.players) if (p.role.id !== 'penyelam' && inWaterAt(p.x, p.y - 0.3)) respawn(p);
    sfx('hurt', 0.7); S.shake = 0.4;
  }
  function fixCrisis() {
    if (!S.crisis) return;
    const k = S.crisis.k;
    if (!S.crisis.penalised) { S.score += 20; toast(`${CRISES[k].title.replace('!', '')} dibaiki: +20`); } else toast('Krisis dibaiki.');
    S.crisis = null; S.crisesFixed++; S.nextCrisis = S.time + rnd(55, 75);
    sfx('magic', 0.7);
  }
  const flooded = () => S.crisis && S.crisis.k === 'banjir';
  const panelOk = () => !(S.crisis && S.crisis.k === 'panel');
  const leverFor = (target) => S.levers.find((l) => l.target === target);
  const vaultOpen = () => panelOk() && leverFor('harta').on;

  // ---------- Fizik ----------
  function solidTile(c) {
    if (c === '#' || c === '%' || c === 'B') return true;
    if (c === 'V') return !vaultOpen();
    return false;
  }
  const P = () => S.players[S.cur];
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); if (S) S.toastT = 3; }
  function puff(x, y, col, n = 10) { for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 6, t: 0.6, col }); }

  function hits(x, y, hw, h, oneWayFrom) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6), y0 = Math.floor(y - h), y1 = Math.floor(y - 1e-6);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (solidTile(c)) return true;
      if (oneWayFrom !== undefined && oneWayFrom <= ty + 1e-3 && (c === '=' || (c === 'H' && tileAt(tx, ty - 1) !== 'H' && tileAt(tx, ty - 1) !== '%'))) return true;
    }
    return false;
  }
  function moveBody(b, dt, hw, h, opts = {}) {
    let nx = b.x + b.vx * dt;
    if (hits(nx, b.y, hw, h)) {
      const step = Math.sign(b.vx) * 0.02; nx = b.x;
      while (step && !hits(nx + step, b.y, hw, h) && Math.abs(nx - b.x) < Math.abs(b.vx * dt)) nx += step;
      b.vx = 0;
    }
    b.x = nx;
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
  function inWaterAt(x, y) { const c = tileAt(Math.floor(x), Math.floor(y)); return c === '~' || (c === 'w' && flooded()); }
  const onLadder = (p) => tileAt(Math.floor(p.x), Math.floor(p.y - 0.3)) === 'H' || tileAt(Math.floor(p.x), Math.floor(p.y + 0.05)) === 'H';

  function respawn(p, why) {
    if (p.hitT > 0) return;
    sfx('hurt', 0.5); puff(p.x, p.y - 0.7, '#fff');
    if (p.carry) { const it = p.carry; it.x = p.check.x; it.y = p.check.y - 0.1; it.vx = it.vy = 0; p.carry = null; }
    p.x = p.check.x; p.y = p.check.y; p.vx = p.vy = 0; p.climb = false; p.hitT = 1; p.falls++;
    if (why) toast(why);
  }

  // ---------- Input ----------
  const keys = new Set(), pressed = new Set();
  const stick = { x: 0, y: 0 };
  let touchJump = false, touchE = false;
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

  // ---------- Interaksi ----------
  const heavy = (it) => it.kind === 'bomb' || it.kind === 'weight';
  function nearestItem(p) {
    let best = null, bd = 1.3;
    for (const it of S.items) {
      if (it.gone || S.players.some((q) => q.carry === it)) continue;
      const d = dist(p.x, p.y - 0.5, it.x, it.y - 0.4); if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  // Pulangkan { label, hold?, act }
  function interactInfo(p) {
    const near = (o, r = 1.2) => dist(p.x, p.y, o.x, o.y) < r;
    const c = S.crisis;
    if (c) {
      const fixAt = c.k === 'banjir' ? VALVE : c.k === 'gelap' ? LAMP : c.k === 'panel' ? PANEL : null;
      if (fixAt && near(fixAt, 1.4)) {
        if (p.role.id !== CRISES[c.k].role) return { label: `Hanya ${CRISES[c.k].who} boleh baiki`, act: () => sfx('bump', 0.3) };
        const lbl = c.k === 'banjir' ? 'Putar injap' : c.k === 'gelap' ? 'Hidupkan lampu' : 'Baiki panel';
        return { label: lbl, hold: c.k === 'panel' ? 3 : 2, act: fixCrisis };
      }
    }
    if (p.carry) {
      if (p.carry.kind === 'bomb') return { label: 'Letak bom (meletup 2 saat)', act: () => dropItem(p, true) };
      return { label: 'Letak ' + ITEM_NAME[p.carry.kind], act: () => dropItem(p, false) };
    }
    const it = nearestItem(p);
    if (it) {
      if (heavy(it) && p.role.id !== 'kuat') return { label: 'Terlalu berat. Hanya Si Kuat boleh angkat', act: () => sfx('bump', 0.3) };
      return { label: 'Ambil ' + ITEM_NAME[it.kind], act: () => { p.carry = it; it.lit = 0; sfx('select', 0.5); } };
    }
    for (const l of S.levers) if (near(l, 1)) {
      if (p.role.id !== 'jurutera') return { label: 'Hanya Jurutera boleh tarik tuas', act: () => sfx('bump', 0.3) };
      if (!panelOk()) return { label: 'Panel rosak. Baiki panel dulu', act: () => sfx('bump', 0.3) };
      return { label: `Tarik tuas ${l.n}`, act: () => { l.on = !l.on; sfx('magic', 0.4); } };
    }
    for (const m of MACHINES) if (near(m, 1.3)) {
      const o = S.orders.find((q) => q.machine === m);
      if (!o) return { label: `${m.name}: tiada pesanan`, act: () => sfx('bump', 0.2) };
      const l = leverFor(m.id);
      if (!panelOk() || !l.on) return { label: `${m.name} belum ada kuasa. Jurutera kena tarik tuas yang betul`, act: () => sfx('bump', 0.3) };
      return { label: `Hidupkan ${m.name}`, act: () => { l.on = false; completeOrder(o); puff(m.x, m.y - 0.6, '#ffe066', 14); } };
    }
    return null;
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
    const seeds = [];
    for (let y = Math.floor(it.y - 3); y <= Math.floor(it.y + 2); y++) for (let x = Math.floor(it.x - 2.5); x <= Math.floor(it.x + 2.5); x++)
      if (tileAt(x, y) === 'B' && dist(x + 0.5, y + 0.5, it.x, it.y - 0.4) < 2.6) seeds.push([x, y]);
    while (seeds.length) {
      const [x, y] = seeds.pop(); if (tileAt(x, y) !== 'B') continue;
      L[y][x] = y === 21 || y === 22 ? (y === 22 && x >= 60 && x <= 62 ? '.' : '.') : '.';
      puff(x + 0.5, y + 0.5, '#b0623a', 4);
      seeds.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (S.crisis && S.crisis.k === 'runtuh' && tileAt(61, 22) !== 'B') fixCrisis();
    for (const p of S.players) if (dist(p.x, p.y - 0.7, it.x, it.y) < 1.3) { p.vy = -9; p.vx = Math.sign(p.x - it.x || 1) * 6; }
    it.gone = true;
  }

  function switchTo(i) { if (!S || i < 0 || i > 3 || S.over) return; S.cur = i; sfx('select', 0.3); }

  // ---------- Kemas kini ----------
  let holdT = 0, holdKey = '';
  function update(dt) {
    S.time += dt;
    if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) document.getElementById('toast').classList.remove('on'); }
    S.shake = Math.max(0, S.shake - dt);
    if (tap('Digit1')) switchTo(0); if (tap('Digit2')) switchTo(1); if (tap('Digit3')) switchTo(2); if (tap('Digit4')) switchTo(3);
    if (tap('Tab')) switchTo((S.cur + 1) % 4);

    const me = P();
    for (const p of S.players) updatePlayer(p, dt, p === me);

    // E: tekan atau tahan
    const info = interactInfo(me);
    const eDown = down('KeyE') || touchE;
    if (info && info.hold) {
      if (eDown && holdKey === info.label) { holdT += dt; if (holdT >= info.hold) { info.act(); holdT = 0; holdKey = ''; } }
      else if (eDown) { holdKey = info.label; holdT = 0; }
      else { holdT = 0; holdKey = ''; }
    } else { holdT = 0; holdKey = ''; if (info && tap('KeyE')) info.act(); }
    if (tap('KeyQ')) throwItem(me);

    // Barang
    for (const it of S.items) {
      if (it.gone) continue;
      const holder = S.players.find((q) => q.carry === it);
      if (holder) { it.x = holder.x; it.y = holder.y - 1.35; it.vx = it.vy = 0; }
      else {
        const wet = inWaterAt(it.x, it.y - 0.3);
        it.vy = wet ? Math.min(it.vy + 8 * dt, 1.5) : it.vy + GRAV * dt;
        moveBody(it, dt, 0.3, 0.6, { noOneWay: false });
        if (it.ground) it.vx *= 0.8; else it.vx *= 0.995;
        if (it.y > LH || hits(it.x, it.y, 0.25, 0.5)) { it.x = it.spawn.x; it.y = it.spawn.y; it.vx = it.vy = 0; }
      }
      if (it.lit > 0) { it.lit -= dt; if (it.lit <= 0) { if (holder) holder.carry = null; explode(it); } }
      // Hantar ke Peti
      if (it.order && dist(it.x, it.y + (holder ? 1.35 : 0), CHUTE.x, CHUTE.y) < 1.4) {
        const o = S.orders.find((q) => q.id === it.order);
        if (o) { if (holder) holder.carry = null; it.gone = true; completeOrder(o); puff(CHUTE.x, CHUTE.y - 0.5, '#ffe066', 16); }
      }
    }
    S.items = S.items.filter((it) => !it.gone || S.players.some((p) => p.carry === it));
    if (!S.items.some((it) => it.bomb)) { S.bombT += dt; if (S.bombT > 3) { S.bombT = 0; spawnBomb(); } }

    // Obor
    for (const t of S.torches) if (!t.lit) for (const p of S.players) if (dist(p.x, p.y, t.x, t.y) < 0.9) {
      t.lit = true; const o = S.orders.find((q) => q.torch === t); if (o) completeOrder(o); puff(t.x, t.y - 0.8, '#ffb347', 12);
    }
    // Suis pemberat
    for (const pl of S.plates) {
      const w = S.items.find((it) => it.kind === 'weight' && !it.gone && !S.players.some((q) => q.carry === it));
      if (w && Math.abs(w.x - pl.x) < 0.9 && Math.abs(w.y - pl.y) < 0.3) { pl.hold += dt; if (pl.hold > 0.8) { const o = S.orders.find((q) => q.plate === pl); if (o) completeOrder(o); } }
      else pl.hold = 0;
    }

    // Pesanan
    for (const o of [...S.orders]) { o.t -= dt; if (o.t <= 0) failOrder(o); }
    if (S.time >= S.nextOrder && S.orders.length < 3) { newOrder(); S.nextOrder = S.time + (S.orders.length < 2 ? 4 : 22); }

    // Krisis
    if (!S.crisis && S.time >= S.nextCrisis && S.time < ROUND - 30) startCrisis();
    if (S.crisis && !S.crisis.penalised) {
      S.crisis.t -= dt;
      if (S.crisis.t <= 0) { S.crisis.penalised = true; S.score = Math.max(0, S.score - 40); toast('Krisis tak dibaiki: -40. Masih perlu dibaiki!'); sfx('hurt', 0.6); }
    }

    // Musuh
    for (const e of S.enemies) {
      if (e.flat > 0) { e.flat -= dt; continue; }
      e.x += e.dir * e.sp * dt;
      if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } if (e.x > e.x1) { e.x = e.x1; e.dir = -1; }
      if (e.kind === 'bee') { e.t += dt; e.y = e.by + Math.sin(e.t * 2.5) * 0.8; }
      const p = me; if (p.hitT > 0) continue;
      const ey = e.kind === 'slime' ? e.y - 0.35 : e.y;
      if (Math.abs(p.x - e.x) < 0.75 && p.y > ey - 0.45 && p.y - 1.3 < ey + 0.35) {
        if (e.kind === 'slime' && p.vy > 0 && p.y < e.y - 0.25) { e.flat = 6; p.vy = -10; sfx('bump', 0.5); }
        else respawn(p);
      }
    }

    for (const f of S.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 14 * dt; }
    S.fx = S.fx.filter((f) => f.t > 0);

    const tx = Math.max(VW / 2 / TS, Math.min(LW - VW / 2 / TS, me.x));
    const ty = Math.max(VH / 2 / TS, Math.min(LH - VH / 2 / TS, me.y - 1));
    S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 7); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 7);

    if (S.time >= ROUND) end();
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
    const wet = inWaterAt(p.x, p.y - 0.7);
    if (wet && r.id !== 'penyelam') { respawn(p, 'Hanya Penyelam boleh berenang.'); return; }
    p.swim = wet;
    if (p.swim) {
      p.vx += (mx * 4.5 - p.vx) * Math.min(1, dt * 6);
      const up = active && (down('KeyW', 'ArrowUp', 'Space') || touchJump || stick.y < -0.5);
      const dn = active && (down('KeyS', 'ArrowDown') || stick.y > 0.5);
      p.vy += ((up ? -4.5 : dn ? 4 : 0.6) - p.vy) * Math.min(1, dt * 5);
      if (up && !inWaterAt(p.x, p.y - 1.5)) p.vy = -Math.sqrt(2 * GRAV * 2.6);
      if (mx) p.face = mx;
      moveBody(p, dt, 0.4, 1.4, { noOneWay: true });
      afterMove(p, dt); return;
    }
    if (r.id === 'pemanjat' && onLadder(p) && my !== 0 && !p.climb) p.climb = true;
    if (p.climb && (!onLadder(p) || jump || (mx !== 0 && my === 0 && p.ground))) p.climb = false;
    if (p.climb) {
      const lx = Math.floor(p.x) + 0.5; p.x += (lx - p.x) * Math.min(1, dt * 12);
      p.vx = mx * 2; p.vy = my * 4.5;
      if (my < 0 && tileAt(Math.floor(p.x), Math.floor(p.y - 0.05)) !== 'H') { p.vy = 0; p.climb = false; }
      moveBody(p, dt, 0.4, 1.4, { noOneWay: my > 0 });
      if (mx) p.face = mx;
      afterMove(p, dt); return;
    }
    const acc = p.ground ? 40 : 22;
    p.vx += (mx * speed - p.vx) * Math.min(1, acc * dt / speed);
    if (mx) p.face = mx;
    p.coyote = p.ground ? 0.1 : p.coyote - dt;
    if (jump && p.coyote > 0) { p.vy = -Math.sqrt(2 * GRAV * r.jump); p.coyote = 0; sfx('jump', 0.3); }
    if (!jumpHeld && p.vy < -4) p.vy += GRAV * 1.6 * dt;
    p.vy = Math.min(p.vy + GRAV * dt, 18);
    moveBody(p, dt, 0.4, 1.4, { noOneWay: active && my > 0 });
    afterMove(p, dt);
  }
  function afterMove(p, dt) {
    for (let x = Math.floor(p.x - 0.35); x <= Math.floor(p.x + 0.35); x++)
      if (tileAt(x, Math.floor(p.y - 0.1)) === '^' && p.y - Math.floor(p.y - 0.1) > 0.5) { respawn(p, 'Aduh, duri!'); return; }
    p.checkT -= dt;
    if (p.checkT > 0) return;
    p.checkT = 0.4;
    if (p.swim) { if (!S.enemies.some((e) => e.kind === 'fish' && dist(p.x, p.y, e.x, e.y) < 3)) p.check = { x: p.x, y: p.y }; return; }
    if (!p.ground) return;
    let safe = !S.enemies.some((e) => dist(p.x, p.y, e.x, e.y) < 3);
    for (let x = Math.floor(p.x - 1.5); x <= Math.floor(p.x + 1.5); x++) if (tileAt(x, Math.floor(p.y - 0.1)) === '^') safe = false;
    const below = (dx) => tileAt(Math.floor(p.x + dx), Math.floor(p.y + 0.05));
    if (below(-0.4) === '.' || below(0.4) === '.' || below(0) === 'w' || below(0) === 'V') safe = false;
    if (safe) p.check = { x: p.x, y: p.y };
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
  const frame = (n, a, b) => (Math.floor(S.time * n) % 2 ? a : b);

  function draw() {
    camX = S.cam.x + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    camY = S.cam.y + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    ctx.fillStyle = '#c3e3ff'; ctx.fillRect(0, 0, VW, VH);
    const bw = 8 * TS, off = -((camX * TS * 0.3) % bw);
    for (const [img, top] of [[bgClouds, -1], [bgHills, 7]]) {
      if (!img.complete || !img.naturalWidth) continue;
      const y = sy(top) + (camY - 11) * TS * 0.3;
      for (let x = off - bw; x < VW + bw; x += bw) ctx.drawImage(img, x, y, bw + 1, bw);
    }
    // Latar dalam bangunan (tengah) dan gua (bawah)
    ctx.fillStyle = 'rgba(80,70,110,0.28)'; ctx.fillRect(sx(1), sy(12), 118 * TS, 11 * TS);
    ctx.fillStyle = 'rgba(60,45,40,0.45)'; ctx.fillRect(sx(1), sy(23), 118 * TS, 11 * TS);

    const x0 = Math.max(0, Math.floor(camX - VW / 2 / TS) - 1), x1 = Math.min(LW - 1, Math.ceil(camX + VW / 2 / TS) + 1);
    const y0 = Math.max(0, Math.floor(camY - VH / 2 / TS) - 1), y1 = Math.min(LH - 1, Math.ceil(camY + VH / 2 / TS) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x], px = sx(x), py = sy(y), up = tileAt(x, y - 1);
      if (c === '#') spr(solidTile(up) || up === 'V' ? 'terrain_stone_block_center' : 'terrain_stone_block_top', px, py, TS + 1, TS + 1);
      else if (c === '%') spr(up === '%' ? 'terrain_purple_block_center' : 'terrain_purple_block_top', px, py, TS + 1, TS + 1);
      else if (c === '=') spr(tileAt(x - 1, y) !== '=' ? 'terrain_stone_horizontal_left' : tileAt(x + 1, y) !== '=' ? 'terrain_stone_horizontal_right' : 'terrain_stone_horizontal_middle', px, py, TS + 1, TS);
      else if (c === 'B') spr('bricks_brown', px, py, TS + 1, TS + 1);
      else if (c === 'H') spr(up !== 'H' ? 'ladder_top' : tileAt(x, y + 1) !== 'H' ? 'ladder_bottom' : 'ladder_middle', px, py, TS, TS);
      else if (c === '^') spr('spikes', px, py, TS, TS);
      else if (c === 'V') spr(vaultOpen() ? (up === 'V' ? 'door_open' : 'door_open_top') : (up === 'V' ? 'door_closed' : 'door_closed_top'), px, py, TS, TS);
    }
    drawStations();
    for (const it of S.items) if (!it.gone && !S.players.some((q) => q.carry === it)) drawItem(it);
    for (const e of S.enemies) {
      const fr = frame(6, 'a', 'b');
      if (e.kind === 'slime') spr(e.flat > 0 ? 'slime_normal_flat' : 'slime_normal_walk_' + fr, sx(e.x - 0.5), sy(e.y - 1), TS, TS, e.dir > 0);
      else if (e.kind === 'bee') spr('bee_' + fr, sx(e.x - 0.5), sy(e.y - 0.5), TS, TS, e.dir > 0);
      else spr('fish_blue_swim_' + fr, sx(e.x - 0.5), sy(e.y - 0.5), TS, TS, e.dir > 0);
    }
    S.players.forEach((p, i) => { if (i !== S.cur) drawPlayer(p, false); });
    drawPlayer(P(), true);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x];
      if (c === '~' || (c === 'w' && flooded())) spr(tileAt(x, y - 1) !== '~' && !(tileAt(x, y - 1) === 'w' && flooded()) ? 'water_top' : 'water', sx(x), sy(y), TS + 1, TS + 1, false, 0.55);
    }
    for (const f of S.fx) { ctx.fillStyle = f.col; ctx.globalAlpha = Math.max(0, f.t / 0.6); ctx.fillRect(sx(f.x), sy(f.y), TS * 0.12, TS * 0.12); }
    ctx.globalAlpha = 1;
    if (S.crisis && S.crisis.k === 'gelap') drawDark();
    drawMarkers();
    drawMinimap();
  }
  function label(t, x, y, col, size = 0.26) {
    ctx.font = `600 ${Math.round(TS * size)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = TS * 0.08; ctx.strokeStyle = 'rgba(30,30,50,0.85)'; ctx.strokeText(t, sx(x), sy(y));
    ctx.fillStyle = col; ctx.fillText(t, sx(x), sy(y));
  }
  function drawStations() {
    // Nama stesen
    const names = [[19, 3, 'TEBING KIRI'], [60, 3, 'MENARA LAMPU'], [100, 3, 'TEBING KANAN'], [19, 14, 'BENGKEL'], [56, 14, 'HAB'],
      [100, 14, 'BILIK KAWALAN'], [19, 25, 'LOMBONG'], [48, 25, 'PARIT'], [77.5, 25, 'BILIK HARTA'], [100, 23.8, 'KOLAM']];
    for (const [x, y, t] of names) label(t, x, y, 'rgba(255,255,255,0.85)', 0.42);
    // Hab: Peti Hantar
    spr(S.orders.some((o) => o.item && S.players.some((p) => p.carry === o.item)) ? 'block_coin_active' : 'block_coin', sx(CHUTE.x - 0.5), sy(CHUTE.y - 1), TS, TS);
    label('PETI HANTAR', CHUTE.x, CHUTE.y - 1.25, '#ffe066');
    spr('sign', sx(52), sy(21), TS, TS); spr('bush', sx(40), sy(21), TS, TS); spr('grass', sx(78), sy(21), TS, TS);
    // Bengkel: dispenser bom dan rumah pemberat
    label('BOM', DISPENSER.x, DISPENSER.y - 1.3, '#fff'); spr('fence', sx(14), sy(21), TS, TS); spr('rock', sx(3), sy(21), TS, TS);
    // Kawalan: tuas, panel, tingkap
    for (const l of S.levers) {
      spr(l.on ? 'lever_right' : 'lever_left', sx(l.x - 0.5), sy(l.y - 1), TS, TS);
      label(String(l.n), l.x, l.y - 1.15, P().role.id === 'jurutera' ? '#3fc98a' : '#fff');
    }
    const broken = !panelOk();
    spr(broken ? frame(8, 'block_strong_danger_active', 'block_strong_danger') : 'block_strong_danger', sx(PANEL.x - 0.5), sy(PANEL.y - 1), TS, TS);
    label(broken ? 'PANEL ROSAK' : 'PANEL', PANEL.x, PANEL.y - 1.2, broken ? '#ff6b6b' : '#fff');
    spr('window', sx(90), sy(16), TS, TS); spr('window', sx(105), sy(16), TS, TS);
    spr('sign_right', sx(99), sy(21), TS, TS); label('KOLAM', 100.5, 20.6, '#9b7bff');
    // Mesin
    for (const m of MACHINES) {
      const o = S.orders.find((q) => q.machine === m), l = leverFor(m.id);
      const live = o && l.on && panelOk();
      spr(live ? frame(4, 'block_exclamation_active', 'block_exclamation') : 'block_exclamation', sx(m.x - 0.5), sy(m.y - 1), TS, TS, false, o ? 1 : 0.55);
      if (o) label(live ? 'TEKAN E!' : 'PERLU KUASA', m.x, m.y - 1.25, live ? '#7dffa8' : '#ffd36b');
    }
    // Lampu menara
    const dark = S.crisis && S.crisis.k === 'gelap';
    spr(dark ? 'torch_off' : 'torch_on_' + frame(6, 'a', 'b'), sx(LAMP.x - 0.75), sy(LAMP.y - 1.5), TS * 1.5, TS * 1.5);
    // Injap kolam
    spr(flooded() ? frame(3, 'switch_blue', 'switch_blue_pressed') : 'switch_blue_pressed', sx(VALVE.x - 0.5), sy(VALVE.y - 1), TS, TS);
    label('INJAP', VALVE.x, VALVE.y - 1.2, '#9fd0ff');
    // Obor pesanan
    for (const t of S.torches) spr(t.lit ? 'torch_on_' + frame(6, 'a', 'b') : 'torch_off', sx(t.x - 0.5), sy(t.y - 1), TS, TS);
    // Suis pemberat
    for (const pl of S.plates) spr(pl.hold > 0 ? 'switch_red_pressed' : 'switch_red', sx(pl.x - 0.5), sy(pl.y - 1), TS, TS);
  }
  function drawItem(it) {
    const isOrder = !!it.order;
    const bob = isOrder && it.ground ? Math.sin(S.time * 3 + it.x) * TS * 0.05 : 0;
    const name = it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind;
    spr(name, sx(it.x - 0.5), sy(it.y - 1) + bob, TS, TS);
    if (isOrder) { ctx.strokeStyle = 'rgba(255,240,150,0.85)'; ctx.lineWidth = TS * 0.05; ctx.beginPath(); ctx.arc(sx(it.x), sy(it.y - 0.5), TS * (0.55 + 0.05 * Math.sin(S.time * 4)), 0, 7); ctx.stroke(); }
  }
  function drawPlayer(p, active) {
    if (p.hitT > 0 && Math.floor(p.hitT * 12) % 2) return;
    let fr = 'idle';
    if (p.climb) fr = Math.floor(p.y * 3) % 2 ? 'climb_a' : 'climb_b';
    else if (p.swim) fr = frame(4, 'walk_a', 'jump');
    else if (!p.ground) fr = 'jump';
    else if (Math.abs(p.vx) > 0.5) fr = Math.floor(p.anim * 8) % 2 ? 'walk_a' : 'walk_b';
    if (p.hitT > 0.6) fr = 'hit';
    spr(`character_${p.role.col}_${fr}`, sx(p.x - 1), sy(p.y - 2), TS * 2, TS * 2, p.face < 0, active ? 1 : 0.85);
    if (p.carry) {
      const it = p.carry;
      spr(it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind, sx(p.x - 0.4), sy(p.y - 2.25), TS * 0.8, TS * 0.8);
    }
    if (active) {
      const ay = sy(p.y - (p.carry ? 2.5 : 1.75)) + Math.sin(S.time * 5) * TS * 0.06;
      ctx.fillStyle = p.role.hex; ctx.strokeStyle = '#26203a'; ctx.lineWidth = TS * 0.05;
      ctx.beginPath(); ctx.moveTo(sx(p.x) - TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x) + TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x), ay); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (holdT > 0) {
        const info = interactInfo(p);
        if (info && info.hold) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = TS * 0.1; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y - 0.7), TS * 0.9, -1.57, -1.57 + holdT / info.hold * 6.283); ctx.stroke(); }
      }
    } else label(String(S.players.indexOf(p) + 1), p.x, p.y - 1.65, p.role.hex);
  }
  function drawDark() {
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, VW, VH);
    dctx.fillStyle = 'rgba(10,8,25,0.9)'; dctx.fillRect(0, 0, VW, VH);
    dctx.globalCompositeOperation = 'destination-out';
    const light = (x, y, r) => {
      const cx = sx(x), cy = sy(y), rr = r * TS;
      const g = dctx.createRadialGradient(cx, cy, rr * 0.2, cx, cy, rr);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      dctx.fillStyle = g; dctx.beginPath(); dctx.arc(cx, cy, rr, 0, 7); dctx.fill();
    };
    for (const p of S.players) light(p.x, p.y - 0.8, 3.2);
    for (const t of S.torches) if (t.lit) light(t.x, t.y - 0.6, 3);
    light(LAMP.x, LAMP.y - 1, 1.5);
    ctx.drawImage(dark, 0, 0);
  }
  // Sasaran semasa: dipapar sebagai anak panah di tepi skrin dan titik di peta kecil
  function targets() {
    const out = [];
    for (const o of S.orders) {
      if (o.item && !o.item.gone) {
        const held = S.players.find((p) => p.carry === o.item);
        out.push(held ? { x: CHUTE.x, y: CHUTE.y - 0.5, icon: 'block_coin', col: '#ffe066' } : { x: o.item.x, y: o.item.y - 0.5, icon: o.item.kind, col: '#ffe066' });
      }
      if (o.torch) out.push({ x: o.torch.x, y: o.torch.y - 0.5, icon: 'torch_off', col: '#ffb347' });
      if (o.machine) out.push({ x: o.machine.x, y: o.machine.y - 0.5, icon: 'block_exclamation', col: '#7dffa8' });
      if (o.plate) out.push({ x: o.plate.x, y: o.plate.y - 0.5, icon: 'switch_red', col: '#ff8a8a' });
    }
    if (S.crisis) {
      const k = S.crisis.k;
      const at = k === 'banjir' ? VALVE : k === 'gelap' ? LAMP : k === 'panel' ? PANEL : { x: 60, y: 22 };
      out.push({ x: at.x, y: at.y - 0.5, icon: k === 'banjir' ? 'switch_blue' : k === 'gelap' ? 'torch_off' : k === 'panel' ? 'block_strong_danger' : 'bricks_brown', col: '#ff5d5d', crisis: true });
    }
    return out;
  }
  function drawMarkers() {
    const pad = TS * 0.8;
    const list = targets().map((t) => ({ ...t, ring: t.col }));
    S.players.forEach((p, i) => { if (i !== S.cur) list.push({ x: p.x, y: p.y - 0.8, icon: 'hud_player_' + p.role.col, col: p.role.hex }); });
    for (const m of list) {
      let x = sx(m.x), y = sy(m.y);
      if (x > pad && x < VW - pad && y > pad && y < VH - pad) continue;
      const cx = VW / 2, cy = VH / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((VW / 2 - pad) / Math.abs(dx || 1), (VH / 2 - pad) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k;
      ctx.fillStyle = m.crisis && Math.floor(S.time * 4) % 2 ? '#ffdede' : 'rgba(255,255,255,0.92)'; ctx.strokeStyle = m.col; ctx.lineWidth = TS * 0.08;
      ctx.beginPath(); ctx.arc(x, y, TS * 0.45, 0, 7); ctx.fill(); ctx.stroke();
      const a = Math.atan2(dy, dx); ctx.fillStyle = m.col; ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * TS * 0.7, y + Math.sin(a) * TS * 0.7);
      ctx.lineTo(x + Math.cos(a + 0.45) * TS * 0.48, y + Math.sin(a + 0.45) * TS * 0.48);
      ctx.lineTo(x + Math.cos(a - 0.45) * TS * 0.48, y + Math.sin(a - 0.45) * TS * 0.48); ctx.fill();
      spr(m.icon, x - TS * 0.3, y - TS * 0.3, TS * 0.6, TS * 0.6);
    }
  }
  let mini = null;
  function drawMinimap() {
    const touch = document.body.classList.contains('touch');
    const mw = Math.min(VW * (touch ? 0.34 : 0.26), 330 * DPR), k = mw / LW, mh = LH * k;
    const mx = touch ? VW - mw - 10 * DPR : 10 * DPR, my = touch ? 58 * DPR : VH - mh - 10 * DPR;
    if (!mini || mini.width !== Math.ceil(mw)) {
      mini = document.createElement('canvas'); mini.width = Math.ceil(mw); mini.height = Math.ceil(mh);
    }
    const g = mini.getContext('2d');
    g.clearRect(0, 0, mini.width, mini.height);
    g.fillStyle = 'rgba(38,32,58,0.75)'; g.fillRect(0, 0, mini.width, mini.height);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const c = L[y][x];
      const col = c === '#' ? null : c === '%' ? '#8a6fd1' : c === '~' || (c === 'w' && flooded()) ? '#4aa3ff' : c === 'B' ? '#c0703a' : c === 'H' ? '#d08a4a' : c === '=' ? '#9aa' : c === 'V' ? (vaultOpen() ? null : '#e0b040') : 'rgba(255,255,255,0.18)';
      if (col) { g.fillStyle = col; g.fillRect(x * k, y * k, Math.ceil(k), Math.ceil(k)); }
    }
    for (const t of targets()) { if (t.crisis && Math.floor(S.time * 4) % 2) continue; g.fillStyle = t.col; g.fillRect(t.x * k - 2 * DPR, t.y * k - 2 * DPR, 4 * DPR, 4 * DPR); }
    S.players.forEach((p, i) => {
      g.fillStyle = p.role.hex; g.beginPath(); g.arc(p.x * k, (p.y - 0.7) * k, (i === S.cur ? 4 : 3) * DPR, 0, 7); g.fill();
      if (i === S.cur) { g.strokeStyle = '#fff'; g.lineWidth = DPR; g.stroke(); }
    });
    ctx.drawImage(mini, mx, my);
  }

  // ---------- HUD ----------
  const teamEl = document.getElementById('team');
  function paintIcons(root) {
    if (!A) return;
    root.querySelectorAll('[data-s]').forEach((el) => {
      const r = A[el.dataset.s]; if (!r) return;
      const size = el.offsetWidth || 32, s = size / Math.max(r[2], r[3]);
      el.style.backgroundImage = `url(${atlas.src})`;
      el.style.backgroundSize = `${atlas.naturalWidth * s}px ${atlas.naturalHeight * s}px`;
      el.style.backgroundPosition = `${-r[0] * s}px ${-r[1] * s}px`;
    });
  }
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
  let hudT = 0, orderKey = '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function updateHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.1;
    const me = P();
    S.players.forEach((p, i) => {
      p.card.classList.toggle('on', i === S.cur);
      p.card.querySelector('.cr').textContent = zoneName(p.x, p.y - 0.5) + (p.carry ? ' · bawa ' + ITEM_NAME[p.carry.kind] : '');
    });
    // Pesanan
    const key = S.orders.map((o) => o.id).join() + '|' + me.role.id;
    const box = document.getElementById('orders');
    if (key !== orderKey) {
      orderKey = key;
      box.innerHTML = S.orders.length ? S.orders.map((o) => `<li data-id="${o.id}"><span class="ic" data-s="${o.icon}"></span><div><b>${esc(o.text)}</b><small>${esc(o.hint)}</small><i><u></u></i></div><em>+${o.pts}</em></li>`).join('')
        : '<li class="empty">Pesanan baru akan masuk...</li>';
      paintIcons(box);
    }
    for (const o of S.orders) {
      const li = box.querySelector(`[data-id="${o.id}"]`); if (!li) continue;
      li.querySelector('u').style.width = Math.max(0, o.t / o.max * 100) + '%';
      li.classList.toggle('late', o.t < 20);
    }
    // Wayar (Jurutera sahaja)
    const w = document.getElementById('wires');
    w.classList.toggle('other', me.role.id !== 'jurutera');
    if (me.role.id === 'jurutera') {
      const name = (t) => t === 'harta' ? 'Pintu Bilik Harta' : MACHINES.find((m) => m.id === t).name;
      w.innerHTML = '<b>Wayar tuas (cuma kau nampak)</b>' + S.levers.map((l) => `<span class="${l.on ? 'on' : ''}">Tuas ${l.n} → ${name(l.target)}</span>`).join('');
    } else w.innerHTML = '<b>Wayar tuas</b><span>Cuma Jurutera tahu tuas mana untuk apa. Tanya dia!</span>';
    // Krisis
    const cb = document.getElementById('crisis');
    if (S.crisis) {
      const c = CRISES[S.crisis.k];
      cb.hidden = false;
      cb.innerHTML = `<b>${c.title}</b><span>${c.task}</span>${S.crisis.penalised ? '<em>Masa tamat</em>' : `<em>${Math.ceil(S.crisis.t)}s</em>`}`;
      cb.classList.toggle('mine', me.role.id === c.role);
    } else cb.hidden = true;
    // Masa dan skor
    const left = Math.max(0, Math.ceil(ROUND - S.time));
    document.getElementById('time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    document.getElementById('score').textContent = `${S.score} mata · ${starsFor(S.score)}★`;
    const info = interactInfo(me);
    const pr = document.getElementById('prompt');
    pr.hidden = !info && !me.carry;
    pr.textContent = info ? `E${info.hold ? ' (tahan)' : ''}: ${info.label}${me.carry ? '   ·   Q: Baling' : ''}` : (me.carry ? 'Q: Baling' : '');
  }
  const STARS = [120, 260, 400];
  const starsFor = (s) => STARS.filter((t) => s >= t).length;

  function end() {
    if (S.over) return; S.over = true; sfx('magic', 0.7);
    const st = starsFor(S.score);
    const el = document.getElementById('screen-end');
    el.querySelector('h2').textContent = st ? `${'★'.repeat(st)}${'☆'.repeat(3 - st)}  ${S.score} mata` : `${S.score} mata`;
    el.querySelector('p').textContent = `Pesanan siap: ${S.done} · Terlepas: ${S.failed} · Krisis dibaiki: ${S.crisesFixed}. Sasaran: ${STARS[0]} / ${STARS[1]} / ${STARS[2]} mata untuk 1 / 2 / 3 bintang.`;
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
  const bE = document.getElementById('bE');
  bE.addEventListener('pointerdown', (e) => { e.preventDefault(); touchE = true; pressed.add('KeyE'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bE.addEventListener(ev, () => { touchE = false; }));
  document.getElementById('bQ').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('KeyQ'); });
  document.getElementById('bT').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('Tab'); });

  // ---------- Mula ----------
  function start() {
    init(); buildHud(); S.started = true; orderKey = '';
    document.body.classList.add('playing');
    document.getElementById('screen-start').hidden = true;
    document.getElementById('screen-end').hidden = true;
    toast('Siapkan seberapa banyak pesanan dalam 6 minit. Tekan 1–4 untuk tukar watak.');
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

  window.__ek = { get state() { return S; }, start, switchTo, get level() { return L; }, newOrder, startCrisis, fixCrisis };
})();
