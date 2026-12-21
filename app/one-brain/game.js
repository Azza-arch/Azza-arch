// ONE BRAIN · prototaip co-op (tempatan, belum online)
// Aset: Kenney Tiny Dungeon (CC0). Tile 16 px, sheet 12 lajur x 11 baris.
'use strict';
(() => {
  const T = 16;
  const sheet = new Image();
  sheet.src = window.ONE_BRAIN_SHEET || 'assets/tiny_dungeon.png';

  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const dark = document.createElement('canvas');
  const dctx = dark.getContext('2d');
  let VW = 0, VH = 0, Z = 3;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    VW = Math.floor(innerWidth * dpr); VH = Math.floor(innerHeight * dpr);
    cv.width = VW; cv.height = VH; dark.width = VW; dark.height = VH;
    Z = Math.max(2, Math.round(Math.min(VH / (T * 12), VW / (T * 9))));
  }
  addEventListener('resize', resize); resize();

  // ---------- Bunyi ringkas ----------
  let AC = null;
  function beep(f = 440, d = 0.08, type = 'square', v = 0.05) {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = f; g.gain.value = v;
      g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d);
      o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
    } catch (e) { /* tiada audio */ }
  }

  // ---------- Peta ----------
  const W = 44, H = 30;
  const grid = new Uint8Array(W * H);      // 0 lantai, 1 dinding, 2 runtuhan
  const solid = new Uint8Array(W * H);     // prop yang menghalang
  const floorVar = new Uint8Array(W * H);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 1 : grid[y * W + x];
  const carve = (x, y, w, h, v = 0) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j * W + i] = v; };
  const ROOMS = { start: [18, 21, 9, 6], portal: [18, 2, 9, 6], hub: [17, 12, 11, 5], nw: [3, 3, 10, 7], ne: [32, 3, 9, 7], sw: [3, 19, 10, 8], se: [32, 19, 9, 8] };
  const DOOR_DEFS = [[[16, 13], [16, 14]], [[28, 13], [28, 14]], [[21, 10], [22, 10], [23, 10]], [[21, 18], [22, 18], [23, 18]], [[7, 11], [8, 11]], [[36, 11], [37, 11]], [[7, 17], [8, 17]], [[36, 17], [37, 17]]];
  const doorAt = new Int16Array(W * H).fill(-1);
  DOOR_DEFS.forEach((c, i) => c.forEach(([x, y]) => { doorAt[y * W + x] = i; }));
  const PORTAL = { x: 22.5, y: 4.6 };

  const ROLES = [
    { id: 'tukang', name: 'Tukang', spr: 87, tool: 117, col: '#f0a540', skill: 'Kunci Pintu', cd: 12,
      pasif: 'Baiki mesin 2x laju' },
    { id: 'peninjau', name: 'Peninjau', spr: 112, tool: 103, col: '#62d67f', skill: 'Tanda', cd: 14,
      pasif: 'Lari laju, cahaya luas, boleh lalu runtuhan' },
    { id: 'penyembuh', name: 'Penyembuh', spr: 100, tool: 130, col: '#ff7a8f', skill: 'Aura Sembuh', cd: 15,
      pasif: 'Revive 3x laju' },
    { id: 'pengawal', name: 'Pengawal', spr: 97, tool: 102, col: '#72b6ff', skill: 'Hentak Perisai', cd: 10,
      pasif: 'Kurang damage, monster kejar dia dulu' },
  ];
  const COMPS = {
    vial: { name: 'Botol Hijau', spr: 114 },
    rune: { name: 'Kepingan Rune', spr: 101 },
    staff: { name: 'Tongkat Portal', spr: 130 },
  };

  // ---------- Kesukaran ----------
  const DIFFS = {
    santai: { cySpd: 1.2, cyChase: 1.1, cySight: 5, cyDmg: 1, cyWind: 0.8, spSpd: 2.5, spRange: 8, spCool: 5,
      grace: 20, ramp: 0.04, rampEvery: 120, extraAt: 360, hp: 4 },
    cabar: { cySpd: 1.7, cyChase: 1.25, cySight: 7, cyDmg: 2, cyWind: 0.5, spSpd: 3.5, spRange: 13, spCool: 2.5,
      grace: 6, ramp: 0.07, rampEvery: 90, extraAt: 180, hp: 3 },
  };
  let diffKey = 'santai';
  let D = DIFFS.santai;

  // ---------- Keadaan ----------
  let S = null;
  const keys = new Set();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const center = (r) => ({ x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 });

  function init() {
    D = DIFFS[diffKey];
    grid.fill(1); solid.fill(0);
    for (const k in ROOMS) carve(...ROOMS[k]);
    carve(21, 17, 3, 4); carve(21, 8, 3, 4);
    carve(7, 10, 2, 9); carve(9, 13, 8, 2);
    carve(36, 10, 2, 9); carve(28, 13, 8, 2);
    carve(13, 5, 5, 1); carve(27, 5, 5, 1);
    grid[5 * W + 15] = 2; grid[5 * W + 29] = 2;
    for (let i = 0; i < W * H; i++) floorVar[i] = Math.random() < 0.12 ? 49 : 48;

    // Bilik sisi diagih rawak setiap round
    const side = shuffle(['nw', 'ne', 'sw', 'se']);
    const roomOf = { statue: side[0], anvil: side[1], chests: side[2], lair: side[3] };
    const props = [];
    const addProp = (type, x, y, extra = {}) => { const p = { type, x, y, ...extra }; props.push(p); solid[y * W + x] = 1; return p; };

    const rs = ROOMS[roomOf.statue];
    const statue = addProp('statue', Math.floor(rs[0] + rs[2] / 2), rs[1] + 1);
    addProp('deco', rs[0] + 1, rs[1] + rs[3] - 2, { spr: 82 });
    addProp('deco', rs[0] + rs[2] - 2, rs[1] + rs[3] - 2, { spr: 82 });

    const ra = ROOMS[roomOf.anvil];
    const anvil = addProp('anvil', Math.floor(ra[0] + ra[2] / 2), Math.floor(ra[1] + ra[3] / 2), { done: false });
    addProp('deco', ra[0] + 1, ra[1] + 1, { spr: 63 });
    addProp('deco', ra[0] + 2, ra[1] + 1, { spr: 75 });
    addProp('deco', ra[0] + ra[2] - 2, ra[1] + 1, { spr: 82 });

    const rc = ROOMS[roomOf.chests];
    const contents = shuffle(['comp', 'mimic', 'red', 'blue']);
    const chestCells = [[rc[0] + 1, rc[1] + 1], [rc[0] + rc[2] - 2, rc[1] + 1], [rc[0] + 1, rc[1] + rc[3] - 2], [rc[0] + rc[2] - 2, rc[1] + rc[3] - 2]];
    const chests = chestCells.map(([x, y], i) => addProp('chest', x, y, { open: false, has: contents[i] }));

    const rl = ROOMS[roomOf.lair];
    addProp('deco', rl[0] + 1, rl[1] + 1, { spr: 64 });
    addProp('deco', rl[0] + rl[2] - 2, rl[1] + rl[3] - 2, { spr: 65 });
    addProp('deco', rl[0] + 1, rl[1] + rl[3] - 2, { spr: 64 });

    addProp('deco', 18, 21, { spr: 72 });
    addProp('deco', 26, 21, { spr: 82 });
    addProp('deco', 19, 3, { spr: 63 });
    addProp('deco', 25, 3, { spr: 63 });

    // Botol kosong di tempat rawak
    const bottleRooms = [ROOMS.hub, ROOMS.portal, ROOMS[roomOf.lair], ROOMS[roomOf.chests], ROOMS[roomOf.anvil]];
    let bx, by;
    for (let tries = 0; tries < 200; tries++) {
      const r = bottleRooms[ri(0, bottleRooms.length - 1)];
      bx = ri(r[0] + 1, r[0] + r[2] - 2); by = ri(r[1] + 1, r[1] + r[3] - 2);
      if (!solid[by * W + bx] && grid[by * W + bx] === 0) break;
    }
    const items = [{ kind: 'bottle', x: bx + 0.5, y: by + 0.5 }];

    const players = ROLES.map((role, i) => ({
      role, x: 20 + i * 1.5 + 0.2, y: 24.5, hp: D.hp, atk: 0, swing: 0, down: false, inv: 0, slow: 0, buff: 0,
      carry: null, cd: 0, face: 1, moving: false, t: 0, kx: 0, ky: 0, revT: 0,
      next: null, repath: 0,
    }));

    const lairC = center(rl);
    const monsters = [
      makeMonster('cyclops', PORTAL.x, PORTAL.y + 1),
      makeMonster('spider', lairC.x, lairC.y, lairC),
    ];

    S = {
      players, monsters, items, props, statue, anvil, chests, roomOf,
      doors: DOOR_DEFS.map((c) => ({ cells: c, t: 0, bash: 0,
        x: c.reduce((s, q) => s + q[0], 0) / c.length + 0.5, y: c.reduce((s, q) => s + q[1], 0) / c.length + 0.5 })),
      delivered: { vial: false, rune: false, staff: false },
      cur: 0, follow: true, time: 0, ping: 0, interact: null,
      fx: [], texts: [], shake: 0, toastT: 0, over: false, started: false,
      cam: { x: players[0].x, y: players[0].y }, downs: 0, extraSpawned: false,
    };
    toast(`Cari 3 komponen dan hidupkan portal. Monster bangun dalam ${D.grace} saat.`);
  }

  function makeMonster(kind, x, y, home) {
    return { kind, x, y, home: home || { x, y }, hp: 3, dead: 0, slowT: 0, stun: 0, cool: 0, windup: 0, retreat: 0,
      next: null, repath: 0, goal: null, lost: 0, last: null, wp: null, t: 0, bump: 0 };
  }

  // ---------- Bantuan peta ----------
  const doorClosed = (x, y) => { const i = doorAt[y * W + x]; return i >= 0 && S.doors[i].t > 0; };
  function blocked(p, x, y) {
    const v = at(x, y);
    if (v === 1) return true;
    if (v === 2 && !(p && p.role && p.role.id === 'peninjau')) return true;
    return !!solid[y * W + x];
  }
  function collide(e, nx, ny, r) {
    for (let y = Math.floor(ny - r); y <= Math.floor(ny + r); y++)
      for (let x = Math.floor(nx - r); x <= Math.floor(nx + r); x++)
        if (blocked(e, x, y)) return true;
    return false;
  }
  function moveEnt(e, dx, dy, r = 0.3) {
    if (dx && !collide(e, e.x + dx, e.y, r)) e.x += dx;
    if (dy && !collide(e, e.x, e.y + dy, r)) e.y += dy;
  }
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const prevBuf = new Int32Array(W * H), qBuf = new Int32Array(W * H);
  function bfsStep(sx, sy, gx, gy, pass) {
    if (sx === gx && sy === gy) return null;
    prevBuf.fill(-1);
    const s = sy * W + sx, g = gy * W + gx;
    let h = 0, t = 0; prevBuf[s] = s; qBuf[t++] = s;
    while (h < t) {
      const c = qBuf[h++]; if (c === g) break;
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of DIRS) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const n = y * W + x;
        if (prevBuf[n] !== -1 || !pass(x, y)) continue;
        prevBuf[n] = c; qBuf[t++] = n;
      }
    }
    if (prevBuf[g] === -1) return null;
    let c = g; while (prevBuf[c] !== s) c = prevBuf[c];
    return [c % W, (c / W) | 0];
  }
  const monPass = (x, y) => at(x, y) === 0 && !solid[y * W + x];
  function los(a, b) {
    const d = dist(a, b), n = Math.ceil(d * 4);
    for (let i = 1; i < n; i++) {
      const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
      if (at(Math.floor(x), Math.floor(y)) !== 0) return false;
    }
    return true;
  }

  // Gerak ejen (monster / rakan AI) ikut laluan BFS
  function steer(e, goal, speed, dt, pass, isMonster) {
    e.repath -= dt;
    const tx = Math.floor(e.x), ty = Math.floor(e.y), gx = Math.floor(goal.x), gy = Math.floor(goal.y);
    if (tx === gx && ty === gy) { e.next = null; return moveToward(e, goal.x, goal.y, speed, dt, isMonster); }
    if (!e.next || e.repath <= 0 || (Math.floor(e.x) === e.next[0] && Math.floor(e.y) === e.next[1] &&
      Math.abs(e.x - e.next[0] - 0.5) < 0.15 && Math.abs(e.y - e.next[1] - 0.5) < 0.15)) {
      e.next = bfsStep(tx, ty, gx, gy, pass); e.repath = 0.25;
    }
    if (!e.next) return 'stuck';
    if (isMonster && doorClosed(e.next[0], e.next[1])) return 'door';
    return moveToward(e, e.next[0] + 0.5, e.next[1] + 0.5, speed, dt, isMonster);
  }
  function moveToward(e, x, y, speed, dt, free) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy);
    if (d < 0.02) return 'here';
    const s = Math.min(d, speed * dt);
    if (Math.abs(dx) > 0.05) e.face = dx > 0 ? 1 : -1;
    if (free) { e.x += dx / d * s; e.y += dy / d * s; } else moveEnt(e, dx / d * s, dy / d * s);
    e.moving = true;
    return 'move';
  }

  // ---------- Kesan ----------
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); S && (S.toastT = 3.2); }
  function floatText(x, y, txt, col) { S.texts.push({ x, y, txt, col, t: 1.2 }); }
  function ring(x, y, r, col) { S.fx.push({ x, y, r, col, t: 0.6 }); }

  // ---------- Aksi pemain ----------
  const P = () => S.players[S.cur];
  const alive = () => S.players.filter((p) => !p.down);

  function hit(p, dmg, src) {
    if (p.inv > 0 || p.down) return;
    if (p.role.id === 'pengawal') dmg = Math.max(1, dmg - 1);
    p.hp -= dmg; p.inv = 1.5; S.shake = 0.25;
    const d = Math.hypot(p.x - src.x, p.y - src.y) || 1;
    p.kx = (p.x - src.x) / d * 7; p.ky = (p.y - src.y) / d * 7;
    floatText(p.x, p.y - 1, '-' + dmg, '#ff5d5d'); beep(140, 0.15, 'sawtooth', 0.07);
    if (p.hp <= 0) {
      p.hp = 0; p.down = true; S.downs++;
      if (p.carry) { S.items.push({ kind: p.carry === 'bottle' ? 'bottle' : 'comp', comp: p.carry, x: p.x, y: p.y }); p.carry = null; }
      toast(p.role.name + ' tumbang! Tahan E dekat dia untuk revive.');
    }
  }

  function useSkill() {
    const p = P(); if (p.down || p.cd > 0 || S.over) return;
    const id = p.role.id;
    if (id === 'tukang') {
      let best = null, bd = 6;
      for (const d of S.doors) { const dd = dist(p, d); if (dd < bd && d.t <= 0) { bd = dd; best = d; } }
      if (!best) { toast('Tiada pintu dekat. Pintu ada di hujung lorong.'); return; }
      best.t = 8; best.bash = 0; ring(best.x, best.y, 1.5, '#f0a540'); beep(220, 0.12); toast('Pintu dikunci 8 saat.');
    } else if (id === 'peninjau') {
      S.ping = 5; ring(p.x, p.y, 6, '#62d67f'); beep(880, 0.1, 'sine'); beep(1320, 0.12, 'sine');
    } else if (id === 'penyembuh') {
      ring(p.x, p.y, 3, '#ff7a8f'); beep(660, 0.15, 'sine');
      for (const q of alive()) if (dist(p, q) < 3 && q.hp < D.hp) { q.hp++; floatText(q.x, q.y - 1, '+1', '#7dff9a'); }
    } else if (id === 'pengawal') {
      ring(p.x, p.y, 2.8, '#72b6ff'); beep(110, 0.2, 'square', 0.08); S.shake = 0.15;
      for (const m of S.monsters) if (!m.dead && dist(p, m) < 2.8) { m.stun = 2.5; m.windup = 0; floatText(m.x, m.y - 1.2, 'STUN', '#72b6ff'); }
    }
    p.cd = p.role.cd;
  }

  // Pukul: tolak monster ke belakang dan perlahankan. Labah-labah mati selepas 3 kali.
  function attack(p) {
    if (!p || p.down || p.atk > 0 || S.over) return;
    p.atk = 1.2; p.swing = 0.25;
    const strong = p.role.id === 'pengawal';
    let any = false;
    for (const m of S.monsters) {
      if (m.dead) continue;
      const d = dist(p, m); if (d > 1.5) continue;
      any = true;
      const ux = (m.x - p.x) / (d || 1), uy = (m.y - p.y) / (d || 1);
      const push = m.kind === 'cyclops' ? (strong ? 1.2 : 0.6) : (strong ? 2.2 : 1.5);
      for (let k = 0; k < 10; k++) {
        const nx = m.x + ux * push / 10, ny = m.y + uy * push / 10;
        if (at(Math.floor(nx), Math.floor(ny)) !== 0 || solid[Math.floor(ny) * W + Math.floor(nx)]) break;
        m.x = nx; m.y = ny;
      }
      m.windup = 0; m.slowT = 1.5; m.next = null; m.bump = 0.2;
      if (m.kind === 'spider') {
        m.hp -= strong ? 2 : 1; m.retreat = Math.max(m.retreat, 1.5);
        if (m.hp <= 0) { m.dead = 30; floatText(m.x, m.y - 1, 'Tumpas!', '#ffe066'); beep(300, 0.2, 'triangle'); }
        else floatText(m.x, m.y - 1, 'Pap!', '#ffe066');
      } else floatText(m.x, m.y - 1.4, 'Undur!', '#ffe066');
    }
    beep(any ? 260 : 420, 0.06, 'square', 0.04);
    if (any) S.shake = 0.08;
  }

  function switchTo(i) {
    if (i < 0 || i >= 4 || S.over) return;
    S.cur = i; S.interact = null; beep(520, 0.05);
  }

  // Cari benda yang boleh diinteraksi berdekatan
  function findInteract(p) {
    for (const q of S.players) if (q !== p && q.down && dist(p, q) < 1.3)
      return { key: 'rev' + q.role.id, label: 'Revive ' + q.role.name, need: p.role.id === 'penyembuh' ? 1.3 : 4, done: () => revive(q, p) };
    const st = S.statue;
    if (p.carry === 'bottle' && dist(p, { x: st.x + 0.5, y: st.y + 0.5 }) < 1.6)
      return { key: 'statue', label: 'Isi botol di patung', need: 3, done: () => { p.carry = 'vial'; beep(700, 0.2, 'sine'); toast('Botol Hijau siap. Bawa ke portal!'); } };
    const an = S.anvil;
    if (!an.done && dist(p, { x: an.x + 0.5, y: an.y + 0.5 }) < 1.5)
      return { key: 'anvil', label: 'Baiki mesin', need: p.role.id === 'tukang' ? 3.5 : 8, done: () => {
        an.done = true; S.items.push({ kind: 'comp', comp: 'rune', x: an.x + 0.5, y: an.y + 1.6 }); beep(990, 0.15); toast('Mesin hidup! Kepingan Rune keluar.'); } };
    for (const c of S.chests) if (!c.open && dist(p, { x: c.x + 0.5, y: c.y + 0.5 }) < 1.4)
      return { key: 'chest' + c.x + ',' + c.y, label: 'Buka peti', need: 1, done: () => openChest(c, p) };
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = Math.floor(p.x) + dx, y = Math.floor(p.y) + dy;
      if (at(x, y) === 2) return { key: 'rub' + x, label: 'Alihkan runtuhan', need: 5, done: () => { grid[y * W + x] = 0; beep(180, 0.2, 'triangle'); } };
    }
    return null;
  }
  function revive(q, by) {
    q.down = false; q.hp = by.role.id === 'penyembuh' ? 2 : 1; q.inv = 1.5;
    floatText(q.x, q.y - 1, 'BANGUN!', '#7dff9a'); beep(523, 0.1, 'sine'); beep(784, 0.15, 'sine');
  }
  function openChest(c, p) {
    c.open = true;
    const ix = c.x + 0.5, iy = c.y + 1.4;
    if (c.has === 'comp') { S.items.push({ kind: 'comp', comp: 'staff', x: ix, y: iy }); toast('Jumpa Tongkat Portal!'); beep(880, 0.2, 'sine'); }
    else if (c.has === 'mimic') { c.mimic = true; hit(p, 1, { x: c.x + 0.5, y: c.y + 0.5 }); p.slow = 1.5; toast('Peti Mimik! Ia menggigit.'); }
    else S.items.push({ kind: c.has, x: ix, y: iy });
  }

  function pickups(p) {
    if (p.down) return;
    for (let i = S.items.length - 1; i >= 0; i--) {
      const it = S.items[i]; if (dist(p, it) > 0.65) continue;
      if (it.kind === 'red') { if (p.hp >= D.hp) continue; p.hp = Math.min(D.hp, p.hp + 2); floatText(p.x, p.y - 1, '+2', '#7dff9a'); }
      else if (it.kind === 'blue') { p.buff = 6; floatText(p.x, p.y - 1, 'LAJU!', '#6cd4ff'); }
      else { if (p.carry) continue; p.carry = it.kind === 'bottle' ? 'bottle' : it.comp; floatText(p.x, p.y - 1, it.kind === 'bottle' ? 'Botol kosong' : COMPS[it.comp].name, '#fff2a8'); }
      S.items.splice(i, 1); beep(760, 0.08, 'sine');
    }
    if (p.carry && p.carry !== 'bottle' && dist(p, PORTAL) < 1.8) {
      S.delivered[p.carry] = true; floatText(PORTAL.x, PORTAL.y - 1, COMPS[p.carry].name + '!', '#9dffb0'); p.carry = null;
      beep(660, 0.1, 'sine'); beep(990, 0.18, 'sine'); ring(PORTAL.x, PORTAL.y, 2.5, '#7dffb5');
      if (portalOpen()) toast('Portal terbuka! Bawa semua orang masuk portal.');
    }
  }
  const portalOpen = () => S.delivered.vial && S.delivered.rune && S.delivered.staff;

  // ---------- Kemas kini ----------
  function speedOf(p) {
    let s = 3.2;
    if (p.role.id === 'peninjau') s *= 1.2;
    if (p.carry && p.carry !== 'bottle') s *= 0.8;
    if (p.slow > 0) s *= 0.5;
    if (p.buff > 0) s *= 1.4;
    return s;
  }

  const stick = { x: 0, y: 0 };
  let touchE = false;

  function update(dt) {
    S.time += dt;
    S.ping = Math.max(0, S.ping - dt); S.shake = Math.max(0, S.shake - dt);
    if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) document.getElementById('toast').classList.remove('on'); }
    for (const d of S.doors) if (d.t > 0) d.t -= dt;

    if (!S.extraSpawned && S.time > D.extraAt) {
      S.extraSpawned = true; const l = center(ROOMS[S.roomOf.lair]);
      S.monsters.push(makeMonster('spider', l.x, l.y, l)); toast('Labah-labah kedua keluar dari sarang!');
    }

    // Pemain dikawal
    const me = P();
    for (const p of S.players) {
      p.inv = Math.max(0, p.inv - dt); p.slow = Math.max(0, p.slow - dt); p.buff = Math.max(0, p.buff - dt);
      p.cd = Math.max(0, p.cd - dt); p.atk = Math.max(0, p.atk - dt); p.swing = Math.max(0, p.swing - dt); p.moving = false; p.t += dt;
      if (p.kx || p.ky) { moveEnt(p, p.kx * dt, p.ky * dt); p.kx *= 0.82; p.ky *= 0.82; if (Math.abs(p.kx) + Math.abs(p.ky) < 0.1) p.kx = p.ky = 0; }
    }
    if (!me.down) {
      let mx = 0, my = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
      mx += stick.x; my += stick.y;
      const m = Math.hypot(mx, my);
      if (m > 0.15) {
        const k = Math.min(1, m) / m, s = speedOf(me) * dt;
        moveEnt(me, mx * k * s, my * k * s); me.moving = true; if (Math.abs(mx) > 0.1) me.face = mx > 0 ? 1 : -1;
      }
      const holding = keys.has('KeyE') || keys.has('Space') || touchE;
      const target = findInteract(me);
      const pr = document.getElementById('prompt');
      if (target) {
        pr.style.display = 'block';
        if (holding) {
          if (!S.interact || S.interact.key !== target.key) S.interact = { key: target.key, t: 0 };
          S.interact.t += dt;
          if (S.interact.t >= target.need) { target.done(); S.interact = null; }
        } else S.interact = null;
        const pct = S.interact ? Math.min(100, S.interact.t / target.need * 100) : 0;
        pr.innerHTML = `<span>${holding ? '' : (isTouch ? 'Tahan E: ' : 'Tahan E: ')}${target.label}</span><i style="width:${pct}%"></i>`;
      } else { pr.style.display = 'none'; S.interact = null; }
    } else document.getElementById('prompt').style.display = 'none';

    // Rakan AI
    for (const p of S.players) {
      if (p === me || p.down) continue;
      const threat = S.monsters.find((m) => !m.dead && m.stun <= 0 && dist(p, m) < 2.4);
      const downed = S.players.find((q) => q !== p && q.down && dist(p, q) < 9);
      if (threat && (p.role.id !== 'pengawal' || p.hp <= 1)) {
        const d = dist(p, threat) || 1, s = speedOf(p) * dt;
        moveEnt(p, (p.x - threat.x) / d * s, (p.y - threat.y) / d * s); p.moving = true;
      } else if (downed) {
        if (dist(p, downed) > 1.0) { p.revT = 0; steer(p, downed, speedOf(p), dt, (x, y) => !blocked(p, x, y), false); }
        else { p.revT += dt; if (p.revT >= (p.role.id === 'penyembuh' ? 1.3 : 4)) { revive(downed, p); p.revT = 0; } }
      } else if (S.follow && dist(p, me) > 2.2 && !me.down) {
        steer(p, me, speedOf(p) * 1.05, dt, (x, y) => !blocked(p, x, y), false);
      }
    }
    // Jarakkan pemain supaya tak bertindih
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const a = S.players[i], b = S.players[j], d = dist(a, b);
      if (d < 0.6 && d > 0.001) {
        const push = (0.6 - d) * 0.5, ux = (a.x - b.x) / d, uy = (a.y - b.y) / d;
        if (!a.down) moveEnt(a, ux * push, uy * push); if (!b.down) moveEnt(b, -ux * push, -uy * push);
      }
    }
    for (const p of S.players) pickups(p);

    // Monster
    const mul = 1 + D.ramp * Math.floor(S.time / D.rampEvery);
    if (S.time >= D.grace) for (const m of S.monsters) updateMonster(m, dt, mul);
    else for (const m of S.monsters) m.t += dt;
    for (const p of S.players) if (p !== me && !p.down && p.atk <= 0 && S.monsters.some((m) => !m.dead && dist(p, m) < 1.3)) attack(p);

    for (const f of S.fx) f.t -= dt; S.fx = S.fx.filter((f) => f.t > 0);
    for (const t of S.texts) { t.t -= dt; t.y -= dt * 0.8; } S.texts = S.texts.filter((t) => t.t > 0);

    // Kamera
    S.cam.x += (me.x - S.cam.x) * Math.min(1, dt * 8);
    S.cam.y += (me.y - S.cam.y) * Math.min(1, dt * 8);

    // Menang / kalah
    if (alive().length === 0) end(false);
    else if (portalOpen() && S.players.every((p) => !p.down && dist(p, PORTAL) < 1.9)) end(true);
  }

  function updateMonster(m, dt, mul) {
    if (m.dead > 0) { m.dead -= dt; if (m.dead <= 0) { m.x = m.home.x; m.y = m.home.y; m.hp = 3; toast('Labah-labah keluar semula dari sarang.'); } return; }
    m.t += dt; m.cool = Math.max(0, m.cool - dt); m.bump = Math.max(0, m.bump - dt); m.slowT = Math.max(0, m.slowT - dt);
    const slowK = m.slowT > 0 ? 0.5 : 1;
    if (m.stun > 0) { m.stun -= dt; return; }
    const al = alive(); if (!al.length) return;
    const guard = S.players.find((p) => p.role.id === 'pengawal' && !p.down && dist(p, m) < 4.5 && los(p, m));

    if (m.kind === 'cyclops') {
      const speed = D.cySpd * mul * slowK;
      let tgt = guard || null;
      if (!tgt) {
        let bd = 99;
        for (const p of al) { const d = dist(p, m); if ((d < D.cySight && los(p, m)) || d < 1.8) if (d < bd) { bd = d; tgt = p; } }
      }
      if (tgt) { m.last = { x: tgt.x, y: tgt.y }; m.lost = 4; }
      else m.lost -= dt;
      if (m.windup > 0) {
        m.windup -= dt;
        if (m.windup <= 0) { for (const p of al) if (dist(p, m) < 1.25) hit(p, D.cyDmg + 0, m); m.cool = 1.6; S.shake = 0.2; beep(90, 0.2, 'sawtooth', 0.08); }
        return;
      }
      if (tgt && dist(tgt, m) < 0.95 && m.cool <= 0) { m.windup = D.cyWind; return; }
      let goal;
      if (m.lost > 0 && m.last) goal = m.last;
      else {
        if (!m.wp || dist(m, m.wp) < 0.6) {
          const pts = ['hub', 'portal', 'nw', 'ne', 'sw', 'se'].map((k) => center(ROOMS[k])).concat([{ x: 8, y: 14 }, { x: 37, y: 14 }]);
          m.wp = pts[ri(0, pts.length - 1)];
        }
        goal = m.wp;
      }
      const r = steer(m, goal, speed * (tgt ? D.cyChase : 1), dt, monPass, true);
      if (r === 'door') {
        const d = S.doors[doorAt[m.next[1] * W + m.next[0]]];
        d.bash += dt; m.bump = 0.1;
        if (d.bash >= 3) { d.t = 0; d.bash = 0; S.shake = 0.3; beep(70, 0.3, 'sawtooth', 0.09); toast('Gergasi pecahkan pintu!'); }
      } else if (r === 'stuck' || (r === 'here' && !tgt)) { m.wp = null; if (m.lost <= 0) m.last = null; }
    } else {
      const speed = D.spSpd * mul * slowK;
      if (m.retreat > 0) { m.retreat -= dt; steer(m, m.home, speed * 0.8, dt, monPass, true); return; }
      let tgt = guard || null;
      if (!tgt) {
        let best = -99;
        for (const p of al) {
          const d = dist(p, m); if (d > D.spRange) continue;
          let iso = 12; for (const q of al) if (q !== p) iso = Math.min(iso, dist(p, q));
          const score = iso - d * 0.35;
          if (score > best) { best = score; tgt = p; }
        }
      }
      if (tgt) {
        if (dist(tgt, m) < 0.8 && m.cool <= 0) {
          hit(tgt, 1, m); tgt.slow = 2; m.cool = D.spCool; m.retreat = 3;
          floatText(tgt.x, tgt.y - 1.4, 'Sarang!', '#e6e6e6'); return;
        }
        const r = steer(m, tgt, speed, dt, monPass, true);
        if (r === 'door') { m.retreat = 1.5; }
      } else {
        if (!m.wp || dist(m, m.wp) < 0.6) {
          const ks = ['hub', 'nw', 'ne', 'sw', 'se'];
          m.wp = Math.random() < 0.5 ? m.home : center(ROOMS[ks[ri(0, ks.length - 1)]]);
        }
        const r = steer(m, m.wp, speed * 0.5, dt, monPass, true);
        if (r === 'door' || r === 'stuck') m.wp = null;
      }
    }
  }

  // ---------- Lukis ----------
  function tile(i, sx, sy, s = 1, flip = false) {
    const c = i % 12, r = (i / 12) | 0, sz = T * Z * s;
    if (flip) { ctx.save(); ctx.translate(sx + sz, sy); ctx.scale(-1, 1); ctx.drawImage(sheet, c * T, r * T, T, T, 0, 0, sz, sz); ctx.restore(); }
    else ctx.drawImage(sheet, c * T, r * T, T, T, Math.round(sx), Math.round(sy), sz, sz);
  }
  let camX = 0, camY = 0;
  const sx = (x) => (x - camX) * T * Z + VW / 2;
  const sy = (y) => (y - camY) * T * Z + VH / 2;

  function draw() {
    ctx.imageSmoothingEnabled = false;
    camX = S.cam.x + (S.shake > 0 ? rnd(-0.08, 0.08) : 0);
    camY = S.cam.y + (S.shake > 0 ? rnd(-0.08, 0.08) : 0);
    ctx.fillStyle = '#1a1018'; ctx.fillRect(0, 0, VW, VH);
    const ts = T * Z;
    const x0 = Math.max(0, Math.floor(camX - VW / 2 / ts) - 1), x1 = Math.min(W - 1, Math.ceil(camX + VW / 2 / ts) + 1);
    const y0 = Math.max(0, Math.floor(camY - VH / 2 / ts) - 1), y1 = Math.min(H - 1, Math.ceil(camY + VH / 2 / ts) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = at(x, y), px = sx(x), py = sy(y);
      if (v === 1) {
        if (at(x, y + 1) !== 1) tile(x === 22 && y === 1 ? 10 : 40, px, py);
        else { ctx.fillStyle = '#763b36'; ctx.fillRect(px, py, ts, ts); if ((x * 7 + y * 13) % 11 === 0) tile(12, px, py); }
      } else {
        tile(floorVar[y * W + x], px, py);
        if (v === 2) tile(42, px, py);
        const di = doorAt[y * W + x];
        if (di >= 0) {
          const d = S.doors[di];
          if (d.t > 0) { tile(46, px, py); if (d.bash > 0) { ctx.fillStyle = 'rgba(255,80,60,' + (d.bash / 3 * 0.6) + ')'; ctx.fillRect(px, py, ts, ts); } }
          else { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(px, py + ts * 0.8, ts, ts * 0.2); }
        }
      }
    }
    drawPortal();

    // Senarai lukisan disusun ikut Y
    const list = [];
    for (const pr of S.props) list.push({ y: pr.y + 0.9, f: () => drawProp(pr) });
    for (const it of S.items) list.push({ y: it.y, f: () => drawItem(it) });
    for (const p of S.players) list.push({ y: p.y, f: () => drawPlayer(p) });
    for (const m of S.monsters) if (!m.dead) list.push({ y: m.y, f: () => drawMonster(m) });
    list.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    for (const f of S.fx) {
      ctx.strokeStyle = f.col; ctx.globalAlpha = f.t / 0.6; ctx.lineWidth = Z * 1.5;
      ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), f.r * ts * (1.1 - f.t / 0.6 * 0.4), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }

    drawDark();

    if (S.ping > 0) for (const m of S.monsters) if (!m.dead) {
      ctx.globalAlpha = 0.85; drawMonster(m); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = Z; ctx.beginPath(); ctx.arc(sx(m.x), sy(m.y - 0.2), ts * 0.7, 0, 7); ctx.stroke();
    }
    for (const t of S.texts) {
      ctx.globalAlpha = Math.min(1, t.t * 2); ctx.font = `${6 * Z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center';
      ctx.fillStyle = '#000'; ctx.fillText(t.txt, sx(t.x) + Z, sy(t.y) + Z); ctx.fillStyle = t.col; ctx.fillText(t.txt, sx(t.x), sy(t.y));
      ctx.globalAlpha = 1;
    }
    drawMarkers();
  }

  function drawPortal() {
    const ts = T * Z, cx = sx(PORTAL.x), cy = sy(PORTAL.y);
    const open = portalOpen();
    ctx.save();
    ctx.lineWidth = Z * 2;
    const n = ['vial', 'rune', 'staff'];
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = S.delivered[n[i]] ? '#6dffb0' : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, ts * 1.4, -Math.PI / 2 + i * 2.094 + 0.1, -Math.PI / 2 + (i + 1) * 2.094 - 0.1); ctx.stroke();
    }
    if (open) {
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = `rgba(110,255,180,${0.5 - k * 0.12})`;
        ctx.beginPath(); ctx.arc(cx, cy, ts * (0.5 + k * 0.3 + 0.1 * Math.sin(S.time * 4 + k)), S.time * 2 + k, S.time * 2 + k + 4.5); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(80,255,170,0.18)'; ctx.beginPath(); ctx.arc(cx, cy, ts * 1.3, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + i * 2.094 + 1.047, ix = cx + Math.cos(a) * ts * 1.4 - ts * 0.35, iy = cy + Math.sin(a) * ts * 1.4 - ts * 0.35;
      ctx.globalAlpha = S.delivered[n[i]] ? 1 : 0.3; tile(COMPS[n[i]].spr, ix, iy, 0.7);
    }
    ctx.restore();
  }

  function drawProp(pr) {
    const px = sx(pr.x), py = sy(pr.y), ts = T * Z;
    if (pr.type === 'statue') { tile(20, px, py - ts); tile(32, px, py); }
    else if (pr.type === 'anvil') {
      tile(74, px, py);
      if (!pr.done && Math.sin(S.time * 6) > 0.3) { ctx.fillStyle = 'rgba(200,200,200,0.5)'; ctx.fillRect(px + ts * 0.6, py - ts * 0.3 - (S.time * 20 % 8) * Z, Z * 2, Z * 2); }
      if (pr.done) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(px + ts * 0.45 + Math.sin(S.time * 9) * Z * 3, py + Z, Z, Z); }
    }
    else if (pr.type === 'chest') tile(pr.mimic ? 92 : pr.open ? 90 : 89, px, py);
    else tile(pr.spr, px, py);
  }
  function drawItem(it) {
    const spr = it.kind === 'bottle' ? 113 : it.kind === 'red' ? 115 : it.kind === 'blue' ? 116 : COMPS[it.comp].spr;
    const b = Math.sin(S.time * 4 + it.x) * Z * 1.5, ts = T * Z;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx(it.x), sy(it.y) + ts * 0.25, ts * 0.25, ts * 0.08, 0, 0, 7); ctx.fill();
    tile(spr, sx(it.x) - ts / 2, sy(it.y) - ts * 0.6 + b);
  }
  function drawPlayer(p) {
    const ts = T * Z, px = sx(p.x) - ts / 2, py = sy(p.y) - ts * 0.75;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y) + ts * 0.22, ts * 0.32, ts * 0.1, 0, 0, 7); ctx.fill();
    if (p.down) {
      ctx.save(); ctx.translate(sx(p.x), sy(p.y)); ctx.rotate(Math.PI / 2 * p.face); ctx.globalAlpha = 0.75;
      tile(p.role.spr, -ts / 2, -ts / 2); ctx.restore();
      ctx.fillStyle = '#ff7a8f'; ctx.font = `${7 * Z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center';
      ctx.fillText('!', sx(p.x), sy(p.y) - ts * 0.6 + Math.sin(S.time * 6) * Z * 2);
      const rev = S.interact && S.interact.key === 'rev' + p.role.id ? S.interact.t / (P().role.id === 'penyembuh' ? 1.3 : 4)
        : Math.max(0, ...S.players.map((q) => q.revT / (q.role.id === 'penyembuh' ? 1.3 : 4)));
      if (rev > 0) { ctx.strokeStyle = '#7dff9a'; ctx.lineWidth = Z * 1.5; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), ts * 0.6, -1.57, -1.57 + rev * 6.283); ctx.stroke(); }
      return;
    }
    if (p.inv > 0 && Math.floor(p.t * 14) % 2) return;
    const bob = p.moving ? -Math.abs(Math.sin(p.t * 12)) * Z * 2 : 0;
    const squash = p.moving ? 1 : 1 + Math.sin(p.t * 3) * 0.02;
    ctx.save(); ctx.translate(0, bob);
    if (squash !== 1) { ctx.translate(sx(p.x), sy(p.y) + ts * 0.25); ctx.scale(1, squash); ctx.translate(-sx(p.x), -(sy(p.y) + ts * 0.25)); }
    tile(p.role.spr, px, py, 1, p.face < 0);
    if (p.swing > 0) {
      const a = (1 - p.swing / 0.25) * 2.2 - 1.1;
      ctx.save(); ctx.translate(sx(p.x), sy(p.y) - ts * 0.3); ctx.rotate(a * p.face);
      tile(p.role.tool, (p.face > 0 ? ts * 0.25 : -ts * 0.95), -ts * 0.35, 0.7, p.face < 0); ctx.restore();
      ctx.strokeStyle = 'rgba(255,240,180,0.7)'; ctx.lineWidth = Z * 1.5; ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y) - ts * 0.3, ts * 1.1, p.face > 0 ? -0.9 : Math.PI - 0.9, p.face > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
    } else tile(p.role.tool, px + (p.face > 0 ? ts * 0.55 : -ts * 0.25), py + ts * 0.35, 0.7, p.face < 0);
    ctx.restore();
    if (p.carry) tile(p.carry === 'bottle' ? 113 : COMPS[p.carry].spr, px + ts * 0.15, py - ts * 0.75 + Math.sin(p.t * 5) * Z, 0.7);
    if (p === P()) {
      ctx.fillStyle = p.role.col; const ax = sx(p.x), ay = py - (p.carry ? ts * 0.9 : ts * 0.25);
      ctx.beginPath(); ctx.moveTo(ax - Z * 3, ay - Z * 4); ctx.lineTo(ax + Z * 3, ay - Z * 4); ctx.lineTo(ax, ay); ctx.fill();
    }
    if (p.slow > 0) { ctx.strokeStyle = 'rgba(235,235,235,0.7)'; ctx.lineWidth = Z * 0.7; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + i * ts * 0.4, py + ts * 0.4); ctx.lineTo(px + ts - i * ts * 0.3, py + ts); ctx.stroke(); } }
  }
  function drawMonster(m) {
    const ts = T * Z, big = m.kind === 'cyclops' ? 1.4 : 1;
    const shake = (m.windup > 0 || m.bump > 0) ? rnd(-Z, Z) : 0;
    const px = sx(m.x) - ts * big / 2 + shake, py = sy(m.y) - ts * big * 0.8;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(sx(m.x), sy(m.y) + ts * 0.2, ts * 0.35 * big, ts * 0.12, 0, 0, 7); ctx.fill();
    const bob = m.kind === 'spider' ? Math.sin(m.t * 20) * Z : Math.abs(Math.sin(m.t * 4)) * -Z * 1.5;
    tile(m.kind === 'cyclops' ? 109 : 122, px, py + bob, big, m.face < 0);
    if (m.windup > 0) { ctx.fillStyle = '#ff3b3b'; ctx.font = `bold ${9 * Z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillText('!', sx(m.x), py - Z * 2); }
    if (m.stun > 0) {
      ctx.fillStyle = '#ffe066';
      for (let i = 0; i < 3; i++) { const a = m.t * 5 + i * 2.1; ctx.fillRect(sx(m.x) + Math.cos(a) * ts * 0.4 - Z, py + Math.sin(a) * ts * 0.12 - Z, Z * 2, Z * 2); }
    }
  }

  function drawDark() {
    const ts = T * Z;
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, VW, VH);
    dctx.fillStyle = 'rgba(12,7,18,0.93)'; dctx.fillRect(0, 0, VW, VH);
    dctx.globalCompositeOperation = 'destination-out';
    const light = (x, y, r, a = 1) => {
      const cx = sx(x), cy = sy(y), rr = r * ts * (1 + Math.sin(S.time * 7 + x) * 0.015);
      const g = dctx.createRadialGradient(cx, cy, rr * 0.15, cx, cy, rr);
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      dctx.fillStyle = g; dctx.beginPath(); dctx.arc(cx, cy, rr, 0, 7); dctx.fill();
    };
    for (const p of S.players) light(p.x, p.y - 0.2, p.down ? 2 : p.role.id === 'peninjau' ? 6.2 : 4.6);
    light(PORTAL.x, PORTAL.y, portalOpen() ? 4 : 2.2, 0.8);
    light(S.statue.x + 0.5, S.statue.y, 2, 0.6);
    if (S.anvil.done) light(S.anvil.x + 0.5, S.anvil.y + 0.5, 2.2, 0.7);
    ctx.drawImage(dark, 0, 0);
  }

  function drawMarkers() {
    const ts = T * Z, me = P();
    const marks = [];
    if (S.ping > 0) {
      for (const it of S.items) if (it.kind === 'bottle' || it.kind === 'comp') marks.push({ x: it.x, y: it.y, spr: it.kind === 'bottle' ? 113 : COMPS[it.comp].spr, col: '#fff2a8' });
      if (!S.anvil.done) marks.push({ x: S.anvil.x + 0.5, y: S.anvil.y + 0.5, spr: 74, col: '#f0a540' });
      if (!S.delivered.vial) marks.push({ x: S.statue.x + 0.5, y: S.statue.y + 0.5, spr: 32, col: '#62d67f' });
      for (const c of S.chests) if (!c.open && c.has === 'comp') marks.push({ x: c.x + 0.5, y: c.y + 0.5, spr: 89, col: '#ffd34d' });
      for (const m of S.monsters) if (!m.dead) marks.push({ x: m.x, y: m.y, spr: m.kind === 'cyclops' ? 109 : 122, col: '#ff4d4d' });
    }
    if (portalOpen() || (me.carry && me.carry !== 'bottle')) marks.push({ x: PORTAL.x, y: PORTAL.y, spr: 10, col: '#6dffb0' });
    if (me.carry === 'bottle') marks.push({ x: S.statue.x + 0.5, y: S.statue.y + 0.5, spr: 32, col: '#62d67f' });
    for (const p of S.players) if (p.down && p !== me) marks.push({ x: p.x, y: p.y, spr: p.role.spr, col: '#ff7a8f' });
    const pad = ts * 0.9;
    for (const mk of marks) {
      let x = sx(mk.x), y = sy(mk.y);
      if (x > pad && x < VW - pad && y > pad && y < VH - pad) continue;
      const cx = VW / 2, cy = VH / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((VW / 2 - pad) / Math.abs(dx || 1), (VH / 2 - pad) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k;
      ctx.fillStyle = 'rgba(10,6,14,0.75)'; ctx.strokeStyle = mk.col; ctx.lineWidth = Z;
      ctx.beginPath(); ctx.arc(x, y, ts * 0.55, 0, 7); ctx.fill(); ctx.stroke();
      const a = Math.atan2(dy, dx);
      ctx.fillStyle = mk.col; ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * ts * 0.85, y + Math.sin(a) * ts * 0.85);
      ctx.lineTo(x + Math.cos(a + 0.4) * ts * 0.6, y + Math.sin(a + 0.4) * ts * 0.6);
      ctx.lineTo(x + Math.cos(a - 0.4) * ts * 0.6, y + Math.sin(a - 0.4) * ts * 0.6); ctx.fill();
      tile(mk.spr, x - ts * 0.35, y - ts * 0.4, 0.7);
    }
  }

  // ---------- HUD ----------
  const teamEl = document.getElementById('team');
  const objEl = document.getElementById('objlist');
  function iconCanvas(spr, size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(sheet, (spr % 12) * T, ((spr / 12) | 0) * T, T, T, 0, 0, size, size);
    return c;
  }
  function buildHud() {
    teamEl.innerHTML = '';
    S.players.forEach((p, i) => {
      const card = document.createElement('button');
      card.className = 'card'; card.style.setProperty('--c', p.role.col);
      card.innerHTML = `<b class="k">${i + 1}</b><span class="nm">${p.role.name}</span><span class="hp"></span><span class="sk"><i></i><em>${p.role.skill}</em></span>`;
      card.prepend(iconCanvas(p.role.spr, 32));
      card.addEventListener('click', () => switchTo(i));
      teamEl.appendChild(card); p.card = card;
    });
    objEl.innerHTML = '';
    for (const k of ['vial', 'rune', 'staff']) {
      const li = document.createElement('li'); li.dataset.k = k;
      li.append(iconCanvas(COMPS[k].spr, 24)); li.append(Object.assign(document.createElement('span'), { textContent: COMPS[k].name }));
      objEl.appendChild(li);
    }
  }
  let hudT = 0;
  function updateHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.1;
    S.players.forEach((p, i) => {
      const c = p.card; c.classList.toggle('on', i === S.cur); c.classList.toggle('down', p.down);
      c.querySelector('.hp').textContent = p.down ? 'TUMBANG' : '♥'.repeat(p.hp) + '♡'.repeat(Math.max(0, D.hp - p.hp));
      c.querySelector('.sk i').style.width = (100 - p.cd / p.role.cd * 100) + '%';
      c.classList.toggle('ready', p.cd <= 0);
    });
    for (const li of objEl.children) {
      const k = li.dataset.k; li.classList.toggle('done', S.delivered[k]);
      li.classList.toggle('held', S.players.some((p) => p.carry === k));
    }
    const t = Math.floor(S.time);
    document.getElementById('time').textContent = S.time < D.grace ? `Monster tidur ${Math.ceil(D.grace - S.time)}s` : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    document.getElementById('mode').textContent = S.follow ? 'Rakan: IKUT (F)' : 'Rakan: TUNGGU (F)';
    document.getElementById('bF').textContent = S.follow ? 'Ikut' : 'Tunggu';
    const me = P();
    document.getElementById('bQ').textContent = me.cd > 0 ? Math.ceil(me.cd) + 's' : me.role.skill;
  }

  // ---------- Tamat ----------
  function end(win) {
    if (S.over) return; S.over = true;
    const t = Math.floor(S.time);
    const el = document.getElementById('screen-end');
    el.querySelector('h2').textContent = win ? 'Semua berjaya keluar!' : 'Semua tumbang...';
    el.querySelector('p').textContent = win
      ? `Masa: ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} · Tumbang: ${S.downs} kali`
      : 'Monster menang kali ni. Cuba bergerak berkumpulan dan guna skill setiap role.';
    el.hidden = false;
    if (win) { beep(523, 0.15, 'sine'); setTimeout(() => beep(659, 0.15, 'sine'), 150); setTimeout(() => beep(784, 0.3, 'sine'), 300); }
  }

  // ---------- Input ----------
  addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (!S || !S.started || S.over) { if (e.code === 'Enter') start(); return; }
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code.startsWith('Digit')) switchTo(+e.code.slice(5) - 1);
    if (e.code === 'Tab') switchTo((S.cur + 1) % 4);
    if (e.code === 'KeyQ') useSkill();
    if (e.code === 'KeyJ' || e.code === 'KeyK') attack(P());
    if (e.code === 'KeyF') { S.follow = !S.follow; toast(S.follow ? 'Rakan ikut kau.' : 'Rakan tunggu di tempat.'); }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const isTouch = matchMedia('(pointer: coarse)').matches;
  if (isTouch) document.body.classList.add('touch');
  const stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
  let stickId = null, sc = { x: 0, y: 0 };
  stickEl.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stickEl.setPointerCapture(e.pointerId); const r = stickEl.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; moveStick(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
  const endStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
  function moveStick(e) {
    const R = stickEl.offsetWidth / 2; let dx = e.clientX - sc.x, dy = e.clientY - sc.y; const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    stick.x = dx / R; stick.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  const bE = document.getElementById('bE');
  bE.addEventListener('pointerdown', (e) => { e.preventDefault(); touchE = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bE.addEventListener(ev, () => { touchE = false; }));
  document.getElementById('bQ').addEventListener('click', () => useSkill());
  document.getElementById('bA').addEventListener('pointerdown', (e) => { e.preventDefault(); attack(P()); });
  document.getElementById('bSwap').addEventListener('click', () => switchTo((S.cur + 1) % 4));
  document.getElementById('bF').addEventListener('click', () => { S.follow = !S.follow; });

  // ---------- Mula ----------
  function start() {
    init(); buildHud(); S.started = true;
    document.getElementById('screen-start').hidden = true;
    document.getElementById('screen-end').hidden = true;
    beep(440, 0.05);
  }
  document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', start));
  document.querySelectorAll('[data-diff]').forEach((b) => b.addEventListener('click', () => {
    diffKey = b.dataset.diff;
    document.querySelectorAll('[data-diff]').forEach((x) => x.classList.toggle('on', x.dataset.diff === diffKey));
  }));

  // Senarai role di skrin mula
  sheet.addEventListener('load', () => {
    const ul = document.getElementById('roles');
    for (const r of ROLES) {
      const li = document.createElement('li'); li.style.setProperty('--c', r.col);
      li.append(iconCanvas(r.spr, 40));
      const d = document.createElement('div');
      d.innerHTML = `<b>${r.name}</b><span>${r.pasif}</span><span>Skill: ${r.skill}</span>`;
      li.append(d); ul.append(li);
    }
    init(); buildHud();
  });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S && sheet.complete) {
      if (S.started && !S.over) update(dt);
      draw();
      if (S.started) updateHud(dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.__oneBrain = { get state() { return S; }, start, switchTo, useSkill };
})();
