// M3A: co-op Level 2-2 "Lembah Puncak" (Phaser 3.90, unlinked prototype page).
// Map: VD-05 F-8 data through l22-map.js (the same module the server validates with), drawn with the construction
// plan's verified Kenney frames (autotile §1, trees §3). Stations D/E/F are SHARED (owner decision for M3A): each
// player sets the levers on their own screen; whoever acts sends the values, the SERVER judges them with DENAI's
// peak.js and opens the mechanism for both. Same local-body / remote-sprite / own-camera model as M1 and M2.
import * as L from './l22-map.js';
import { generalForm } from './l22-text.js';
import { MOTION as M } from '/app/addmath/denai/src/level.js';
import { CoopNet } from '../common/net.js';
import { CHARACTERS, SEAT_CHARACTER, SCALE, SHEET } from '../common/characters.js';
import { T as TC, setAction, setLadder, fitGame, showStatus, partnerText, panelCamera } from '../common/shell.js';
import { simBase, trackSim } from '../common/shell.js';

const { wx, wy, T, DATA } = L;
const MAX_FALL = 850, SEND_MS = 1000 / 15, INTERP_MS = 120, LADDER_REACH = 34;
const ACTION = { D: 'Tembak', E: 'Sembur', F: 'Susun peti' };
const $ = (id) => document.getElementById(id);
const st = { seat: null, status: 'idle', phase: null, game: null, players: {}, me: null, log: [], errors: [], corrections: 0, respawns: 0, results: [],
  complete: false, auto: null, pending: new Set(), levers: {}, climbing: false, near: null };
window.__l22 = st;
const log = (s) => { const l = `${new Date().toISOString().slice(11, 23)} ${s}`; st.log.push(l); $('log').textContent += l + '\n'; $('log').scrollTop = 1e9; };
let scene = null, stations = L.stations('base');

const net = new CoopNet((m) => {
  switch (m.t) {
    case '_STATUS': st.status = m.status; $('status').textContent = m.status; showStatus(m.status); break;
    case 'WELCOME': {
      st.seat = m.seat; $('me').textContent = `P${m.seat} · anda`; $('me').title = CHARACTERS[SEAT_CHARACTER[m.seat]].label; $('me').className = `badge p${m.seat}`;
      log(`WELCOME P${m.seat}${m.rejoined ? ' (rejoined, same identity)' : ''}`);
      applyState(m.state); const me = m.state.players.find((p) => p.seat === m.seat);
      st.spawn = { x: me.x, y: me.y }; scene?.placeLocal(me.x, me.y); break;
    }
    case 'ROOM_STATE': applyState(m); break;
    case 'PLAYER_MOVED':
      if (m.seat === st.seat) { if (m.correction) { st.corrections++; scene?.placeLocal(m.x, m.y); log(`correction → (${m.x | 0}, ${m.y | 0})`); } }
      else partnerUpdate(m.seat, m.x, m.y, m.seq, m.vx);
      break;
    case 'PLAYER_RESPAWNED':
      if (m.seat === st.seat) { if (m.reason === 'respawn') st.respawns++; scene?.placeLocal(m.x, m.y); st.pending.delete('respawn'); } else partnerUpdate(m.seat, m.x, m.y, null, 0, true);
      break;
    case 'PLAYER_JOINED': log(`P${m.seat} ${m.rejoined ? 'reconnected' : 'joined'}`); break;
    case 'PLAYER_LEFT': log(`P${m.seat} left (${m.reason})`); if (st.players[m.seat]) st.players[m.seat].connected = m.reason === 'disconnect' || m.reason === 'transition' ? false : null; break;
    case 'LEVEL_START': log(`LEVEL_START ${m.level} run ${m.run}`); break;
    case 'STATION_RESULT':   // shared result: both players see it; the game state update follows in ROOM_STATE
      st.results.push(m); if (st.game) { st.game.stations[m.station].solved ||= m.correct; st.game.checkpoint = m.checkpoint; }
      feedback(m); scene?.syncShared(); scene?.showResult(m); break;
    case 'COIN_TAKEN': if (st.game) st.game.coins[m.id] = m.seat; st.pending.delete('coin:' + m.id); scene?.syncShared(); log(`syiling ${m.id} → P${m.seat}`); break;
    case 'SECRET_FOUND': if (st.game) st.game.secrets[m.id] = m.seat; st.pending.delete('secret:' + m.id); scene?.syncShared(); log(`rahsia ${m.id} → P${m.seat}`); break;
    case 'LEVEL_COMPLETE': st.complete = true; $('c-text').textContent = `Lembah Puncak selesai bersama! Syiling pasukan: ${m.coins} / 12`; $('complete').style.display = 'block'; log('LEVEL_COMPLETE'); break;
    case 'GO': log(`GO → ${m.level}`); if (m.level === 'hub') location.href = `../?room=${net.room}`; break;
    case 'ERROR': st.errors.push(m.code); log(`ERROR ${m.code}: ${m.msg}`); for (const k of [...st.pending]) if (k !== 'respawn') st.pending.delete(k); break;
  }
}, 'w2-coop');

function applyState(s) {
  st.phase = s.phase; if (s.game) { st.game = s.game; stations = L.stations(s.game.variant); }
  for (const p of s.players) if (p.seat !== st.seat) partnerUpdate(p.seat, p.x, p.y, p.seq, 0, true, p.connected);
  for (const k of Object.keys(st.players)) if (!s.players.some((p) => p.seat === +k)) delete st.players[k];
  const partner = s.players.find((p) => p.seat !== st.seat);
  $('h-room').textContent = net.room || '–'; $('h-partner').textContent = partner ? partnerText(partner) : 'menunggu…';
  $('waiting').style.display = st.seat && !s.phase?.started ? 'block' : 'none';
  if (st.game) {
    $('h-st').textContent = ['D', 'E', 'F'].map((id) => `${id}${st.game.stations[id].solved ? ' ✓' : ''}`).join(' · ');
    $('h-cp').textContent = st.game.checkpoint; $('h-coins').textContent = `${st.game.coinTotal ?? Object.keys(st.game.coins).length} / 12`;
    $('h-secret').textContent = Object.keys(st.game.secrets).length ? 'ditemui ✓' : '–';
    if (st.game.completed) { st.complete = true; $('complete').style.display = 'block'; }
  }
  scene?.syncShared();
}
function partnerUpdate(seat, x, y, seq, vx = 0, snap = false, connected) {
  const p = st.players[seat] ||= { seat, buf: [], pos: { x, y }, seq: 0, connected: true, vx: 0 };
  if (seq !== null && seq < p.seq) return;
  if (seq !== null) p.seq = seq; if (connected !== undefined) p.connected = connected; else if (p.connected === false) p.connected = true;
  p.vx = vx || 0; const t = performance.now();
  if (snap) { p.buf = [{ t, x, y }]; p.pos = { x, y }; } else { p.buf.push({ t, x, y }); if (p.buf.length > 30) p.buf.shift(); }
}
function interp(p, now) {
  const rt = now - INTERP_MS, b = p.buf;
  if (!b.length) return p.pos; if (rt <= b[0].t) return b[0];
  for (let i = b.length - 1; i > 0; i--) if (b[i - 1].t <= rt) { const a = b[i - 1], c = b[i], u = Math.min(1, (rt - a.t) / Math.max(1, c.t - a.t)); return { x: a.x + (c.x - a.x) * u, y: a.y + (c.y - a.y) * u }; }
  return b.at(-1);
}

// ── station panel (texts from DENAI's station data; outcome judged on the server) ──
const fmt = (v) => (Number.isInteger(v) ? String(v) : String(v).replace('.', ','));
function leversOf(s) { return (st.levers[s.id] ||= { ...s.st.start }); }
function renderPanel(s) {
  const g = st.game?.stations[s.id], c = leversOf(s);
  $('s-name').textContent = s.name + (g?.solved ? ' ✓' : '');
  $('s-formula').textContent = s.id === 'D' ? generalForm(s.st.coeff) : s.id === 'E' ? `${generalForm(s.st.coeff)} · loceng pada y = ${s.st.bellY}` : `Pagar ${s.st.perimeter} unit · ${s.st.crates} peti · A(x) = x(6 − x)`;
  $('s-text').textContent = g?.solved ? `Selesai. ${s.lesson}.` : s.id === 'D' ? 'Letak cawan (x, y), kemudian tembak.' : s.id === 'E' ? 'Alihkan loceng, kemudian sembur air.' : 'Pilih lebar x, kemudian susun peti.';
  $('s-levers').innerHTML = '';
  if (!g?.solved) for (const lv of s.st.levers) {
    const row = document.createElement('div'); row.className = 'lever';
    row.innerHTML = `<span>${lv} =</span><button data-d="-1" aria-label="${lv} kurang">◀</button><b id="lv-${lv}">${fmt(c[lv])}</b><button data-d="1" aria-label="${lv} tambah">▶</button>`;
    row.querySelectorAll('button').forEach((b) => b.onclick = () => { const o = s.st.options[lv], i = o.indexOf(c[lv]); c[lv] = o[Math.max(0, Math.min(o.length - 1, i + +b.dataset.d))]; renderPanel(s); scene?.drawStation(s); });
    $('s-levers').append(row);
  }
  $('s-act').textContent = g?.solved ? 'Selesai' : ACTION[s.id]; $('s-act').disabled = !!g?.solved; $('s-act').dataset.station = s.id;
}
$('s-act').onclick = () => { const s = stations.find((q) => q.id === $('s-act').dataset.station); if (!s) return; scene?.flush(); net.action({ t: 'STATION_ACT', station: s.id, ...leversOf(s) }); };
function feedback(m) {
  const who = m.seat === st.seat ? 'Anda' : `P${m.seat}`, o = m.outcome, v = m.values;
  const text = m.correct ? { D: 'Bola tertangkap di puncak! Tangga batu naik.', E: 'DING! Air sampai ke loceng. Gerbang batu terbuka.', F: 'Kesemua 9 peti muat! Lif kargo naik.' }[m.station]
    : m.station === 'D' ? (o.result === 'bounce' ? `Bola melantun: di x = ${fmt(v.x)} bola masih ${o.slope > 0 ? 'naik' : 'turun'}.` : `Bola lalu di ${o.result === 'over' ? 'atas' : 'bawah'} cawan: di x = ${fmt(v.x)}, y bola = ${fmt(o.ballY)}.`)
    : m.station === 'E' ? `Air hanya setinggi ${fmt(o.jetY)} di x = ${fmt(v.x)} (loceng di 8).` : `Luas ${o.area}: hanya ${o.fit} peti muat, ${o.left} tertinggal.`;
  $('s-feedback').textContent = `${who} · Stesen ${m.station}: ${text}`; $('s-feedback').style.color = m.correct ? 'var(--ok)' : 'var(--warn)';
  log(`station ${m.station}: P${m.seat} ${JSON.stringify(v)} → ${m.correct ? 'solved' : 'not yet'}`);
}

class Lembah extends Phaser.Scene {
  constructor() { super('lembah'); }
  preload() {
    this.load.spritesheet('chars', SHEET, { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('kpp', '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap_packed.png', { frameWidth: 18, frameHeight: 18 });
    this.load.spritesheet('kpf', '/app/addmath/denai/assets/kenney-pixel-platformer-farm/Tilemap/tilemap_packed.png', { frameWidth: 18, frameHeight: 18 });
    this.load.spritesheet('bg', '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap-backgrounds_packed.png', { frameWidth: 24, frameHeight: 24 });
  }
  create() {
    scene = this; window.__l22scene = this;
    const W = L.WORLD;
    this.physics.world.setBounds(0, W.top - 120, W.width, W.height - W.top + 120);
    this.cameras.main.setBounds(0, W.top - 120, W.width, W.floor - W.top + 120).setBackgroundColor('#dff6f5');
    // pale background set (BG_THEMES.snow in DENAI's environment.js): sky row, silhouette band, fill; half parallax
    const bgY = 820;   // horizon placed for this level's camera range (half-speed parallax: shown at bgY − scrollY / 2)
    for (let x = 0, i = 0; x < W.width; x += 72, i++) {
      for (let y = bgY - 72; y > W.top - 300; y -= 72) this.add.image(x, y, 'bg', [0, 1, 2, 3][i % 4]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
      this.add.image(x, bgY, 'bg', [8, 9, 10, 11][i % 4]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
      for (let y = bgY + 72; y < W.floor + 300; y += 72) this.add.image(x, y, 'bg', [16, 17, 18, 19][i % 4]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
    }
    this.tile = (key, f, x, y, depth = 2) => this.add.image(x, y, key, f).setOrigin(0).setScale(3).setDepth(depth);
    for (const w of DATA.waters) for (let x = w.x0; x < w.x1; x++) {   // water: surface 33 at y −0.5, body 73 below
      this.tile('kpp', 33, wx(x), wy(w.top), 1); for (let y = wy(w.top) + T; y < W.floor + 40; y += T) this.tile('kpp', 73, wx(x), y, 1);
    }
    this.props();
    this.solids = this.physics.add.staticGroup(); this.terrainImgs = []; this.mechImgs = [];
    this.player = this.add.rectangle(L.SPAWN[1].x, L.SPAWN[1].y - M.bodyHeight / 2, M.bodyWidth, M.bodyHeight, 0xffffff, 0);
    this.physics.add.existing(this.player);
    this.player.body.setSize(M.bodyWidth, M.bodyHeight).setMaxVelocity(M.speed, MAX_FALL).setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solids, null, (_p, s) => !s.getData('oneWay') || (!st.climbing && this.player.body.velocity.y >= 0 && this.player.body.prev.y + M.bodyHeight <= s.body.top + 8));
    this.sprites = {}; this.tags = {};
    for (const seat of [1, 2]) {
      const c = CHARACTERS[SEAT_CHARACTER[seat]];
      this.anims.create({ key: `walk-${seat}`, frames: c.frames.map((frame) => ({ key: 'chars', frame })), frameRate: 8, repeat: -1 });
      this.sprites[seat] = this.add.sprite(0, 0, 'chars', c.frames[0]).setOrigin(0.5, 1).setScale(SCALE).setDepth(20).setVisible(false);
      this.tags[seat] = this.add.text(0, 0, `P${seat}`, { font: 'bold 13px Nunito, system-ui, sans-serif', color: '#fff', backgroundColor: seat === 1 ? '#1F7A4A' : '#B83A5E', padding: { x: 4, y: 1 } }).setOrigin(0.5, 1).setDepth(21).setVisible(false);
    }
    this.stationGfx = this.add.graphics().setDepth(15); this.resultGfx = this.add.graphics().setDepth(16);
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', down: 'DOWN', s: 'S', jump: 'SPACE', r: 'R' });
    this.input.keyboard.removeCapture(['W', 'A', 'S', 'D', 'R']);
    this.jumpAt = -1e9; this.groundedAt = -1e9; this.lastSend = 0; this.placed = false; this.builtKey = null;
    this.simMs = simBase(); trackSim(() => this.simMs); this.physics.world.on('worldstep', () => { this.simMs += 1000 / 60; });   // physics time (Arcade fixed 60 Hz steps)
    this.syncShared();
    if (st.spawn) this.placeLocal(st.spawn.x, st.spawn.y);
  }
  // static props from the construction plan (no collision)
  props() {
    const k = (f, x, top, d = 3) => this.tile('kpp', f, wx(x), wy(top) - T, d), fm = (f, x, top, d = 3) => this.tile('kpf', f, wx(x), wy(top) - T, d);
    // bell frame (C2): pillars 120 at x 26 and 32 (y 4 → 12.6), beam 41 · 42×5 · 43 at y 12.6–13.6 (background, no collision)
    for (const px of [26, 32]) for (let y = 5; y <= 12; y++) this.tile('kpp', 120, wx(px), wy(y), 0.5);
    for (let x = 26; x <= 32; x++) this.tile('kpp', x === 26 ? 41 : x === 32 ? 43 : 42, wx(x), wy(13.6), 0.5);
    // exit gate (E4): pillars 120 at x 55 and 57 (y 8–11), lintel 41 · 42 · 43 at y 12 (the secret's platform)
    for (const px of [55, 57]) for (let y = 9; y <= 11; y++) this.tile('kpp', 120, wx(px), wy(y), 0.5);
    [41, 42, 43].forEach((f, i) => this.tile('kpp', f, wx(55 + i), wy(12)));
    const lad = DATA.ladders[0]; this.tile('kpp', 51, wx(lad.x - 0.5), wy(lad.top), 4); for (let y = lad.top - 1; y > lad.bottom; y--) this.tile('kpp', 71, wx(lad.x - 0.5), wy(y), 4);
    // levers 64 and the launcher / nozzle 95 at each station's maths origin
    for (const s of L.stations()) { k(64, s.leverX - 0.5, L.surfaceTopAt(s.leverX)); if (s.id !== 'F') k(95, s.ox + (s.id === 'D' ? 1 : 0) - 0.5, s.oy); }
    [39, 40, 40, 41].forEach((f, i) => fm(f, 40 + i, 4, 4));                              // Station F fence on the arch (FARM 39–41)
    fm(9, 6, 3); fm(20, 3, 3); k(124, 10, 0); k(124, 45, 4); k(125, 31, 4);               // hay, sunflower, sprouts
    // autumn trees (§3): T3 at x 5 and 59, T4 at x 23, sapling at x 11
    const tree = (x, top, trunk, branches = []) => {
      trunk.forEach((f, i) => fm(f, x, top + i, 1.5)); const y0 = top + trunk.length;
      for (const [dx, dy, f] of branches) fm(f, x + dx, top + dy, 1.5);
      [[45, 77, 47], [13, 30, 15], [null, 28, null]].forEach((row, i) => row.forEach((f, j) => f !== null && fm(f, x - 1 + j, y0 + i, 1.5)));
    };
    tree(5, 3, [109, 108]); tree(59, 8, [109, 108]); tree(23, 4, [109, 110, 92], [[1, 1, 79], [-1, 2, 78]]);
    fm(109, 11, 0, 1.5); fm(12, 11, 1, 1.5);
    this.cpFlags = Object.fromEntries(DATA.checkpoints.map((c) => [c.id, k(111, c.x - 0.5, c.y)]));
    k(112, DATA.goal.x - 0.5, DATA.goal.y);
    this.coinImgs = Object.fromEntries(DATA.coins.map((c) => [c.id, this.tile('kpp', 151, wx(c.x) - 27, wy(c.y) - 27, 6)]));
    this.gem = this.tile('kpp', 67, wx(DATA.secrets[0].x) - 27, wy(DATA.secrets[0].y) - 27, 6);
  }
  // terrain + mechanisms for the current station state (rebuilt only when it changes)
  build(state) {
    const key = `${+!!state.D}${+!!state.E}${+!!state.F}`;
    if (key === this.builtKey) return; this.builtKey = key;
    for (const i of this.terrainImgs) i.destroy(); this.terrainImgs = [];
    this.solids.clear(true, true);
    for (const c of L.cells(state)) this.terrainImgs.push(this.tile('kpp', c.frame, wx(c.x), wy(c.r), 2));
    if (state.F) for (const p of DATA.mechanisms.find((m) => m.station === 'F').active) {   // lift: plank 146 on poles 89 down to the plateau (y 4)
      this.terrainImgs.push(this.tile('kpp', 146, wx(p.x0), wy(p.top), 3));
      for (let y = p.top - 1; y >= 5; y--) this.terrainImgs.push(this.tile('kpp', 89, wx(p.x0), wy(y), 2.5));
    }
    const col = L.collision(state);
    for (const s of col.solids) { const r = this.add.rectangle(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, 0, 0); this.physics.add.existing(r, true); r.setData('oneWay', false); this.solids.add(r); }
    for (const s of col.oneWay) { const r = this.add.rectangle(s.x + s.w / 2, s.y + 8, s.w, 16, 0, 0); this.physics.add.existing(r, true); r.setData('oneWay', true); this.solids.add(r); }
    this.ladders = col.ladders; this.supports = col.supports;
  }
  syncShared() {
    if (!this.coinImgs) return;
    const g = st.game, state = g ? { D: g.stations.D.solved, E: g.stations.E.solved, F: g.stations.F.solved } : {};
    this.build(state);
    if (g) {
      for (const [id, img] of Object.entries(this.coinImgs)) img.setVisible(!g.coins[id]);
      this.gem.setVisible(!Object.keys(g.secrets).length);
      const order = DATA.checkpoints.map((c) => c.id), cur = order.indexOf(g.checkpoint);
      order.forEach((id, i) => this.cpFlags[id].setFrame(i <= cur ? 112 : 111));
    }
    for (const s of stations) this.drawStation(s);
  }
  // code-drawn station overlays (as in the solo game): D curve + cup, E jet + bell, F pen
  drawStation(s) {
    if (!this.stationGfx) return;
    if (s.id === 'D') this.stationGfx.clear();
    const g = this.stationGfx, X = (x) => wx(s.ox + x), Y = (y) => wy(s.oy + y), c = leversOf(s), solved = st.game?.stations[s.id].solved;
    if (s.id === 'D' || s.id === 'E') {
      const { a, b, c: k } = s.st.coeff, f = (x) => a * x * x + b * x + k;
      g.lineStyle(3, s.id === 'D' ? 0x203e36 : 0x2a8ae0, 0.55).beginPath();
      for (let x = s.st.from; x <= s.st.to + 1e-9; x += 0.1) (x === s.st.from ? g.moveTo : g.lineTo).call(g, X(x), Y(f(x)));
      g.strokePath();
      if (s.id === 'D') g.fillStyle(solved ? 0xfee481 : 0xd7a21f, 1).fillTriangle(X(c.x) - 18, Y(c.y), X(c.x) + 18, Y(c.y), X(c.x), Y(c.y) + 22);
      else g.fillStyle(solved ? 0xfee481 : 0xd7a21f, 1).fillTriangle(X(c.x) - 20, Y(s.st.bellY) + 10, X(c.x) + 20, Y(s.st.bellY) + 10, X(c.x), Y(s.st.bellY) - 22).fillCircle(X(c.x), Y(s.st.bellY) + 14, 6);
    } else {
      const x = c.x, len = s.st.perimeter / 2 - x, cell = 16, bx = wx(39.6), by = wy(4) - 8 - len * cell;
      g.lineStyle(3, solved ? 0x1f6e3a : 0x8a5a2b, 1).strokeRect(bx, by, x * cell, len * cell);
    }
  }
  showResult(m) {   // brief trail of the ball / water at the reported outcome
    const s = stations.find((q) => q.id === m.station); if (!s) return;
    const g = this.resultGfx; g.clear();
    if (m.station === 'D') g.fillStyle(m.correct ? 0x1f6e3a : 0xb03a2e, 1).fillCircle(wx(s.ox + m.values.x), wy(s.oy + m.outcome.ballY), 9);
    if (m.station === 'E') g.fillStyle(0x2a8ae0, 1).fillCircle(wx(s.ox + m.values.x), wy(s.oy + m.outcome.jetY), 9);
    this.time.delayedCall(1600, () => g.clear());
  }
  placeLocal(x, feet) { const b = this.player.body; st.climbing = false; b.setAllowGravity(true); b.reset(x, feet - M.bodyHeight / 2); b.setVelocity(0, 0); this.placed = true; this.sentSig = null; this.lastSend = 0; this.placedAt = performance.now(); }   // report it on the next frame, once physics has the player grounded (an immediate send says 'in the air' and starts the server's airtime clock)
  flush() { this.sendMove(); }
  update(time, delta) {
    const now = performance.now(), b = this.player.body, k = this.keys;
    if (st.seat && this.placed) {
      const a = st.auto;
      const dir = a ? a.dir : Math.sign((k.right.isDown || k.d.isDown) - (k.left.isDown || k.a.isDown) + TC.dir());
      const up = a ? !!a.up : k.up.isDown || k.w.isDown || TC.up, down = a ? !!a.down : k.down.isDown || k.s.isDown || TC.down;
      let jump = a ? (a.jump && !(a.jump = false)) : Phaser.Input.Keyboard.JustDown(k.jump) || TC.take('jump');
      if (a?.jumpAtX && this.player.x > a.jumpAtX) { jump = true; a.jumpAtX = null; }   // test hook: jump on the exact frame a position is passed
      if (jump) this.jumpAt = time;
      const grounded = b.blocked.down || b.touching.down; if (grounded) this.groundedAt = time;
      // ladders: DENAI rules (grab within 34 px, climb at MOTION.climb, jump off sideways, step off at the top)
      const lad = this.ladders?.find((l) => Math.abs(this.player.x - l.x) < LADDER_REACH && b.bottom > l.top - 2 && b.bottom <= l.bottom + 2);
      if (!st.climbing && lad && (up || down) && ((up && b.bottom > lad.top + 2) || (down && b.bottom < lad.bottom - 2))) { st.climbing = lad; b.setAllowGravity(false); b.reset(lad.x, this.player.y); }
      setLadder(lad || st.climbing);
      if (st.climbing) {
        const l = st.climbing; b.setVelocity(0, ((down ? 1 : 0) - (up ? 1 : 0)) * M.climb);
        if (jump) { st.climbing = false; b.setAllowGravity(true); b.setVelocity(dir * M.speed, -M.jump); this.jumpAt = -1e9; }
        else if (b.bottom <= l.top + 6 && !down) {
          // DENAI steps off at the top onto the platform there. The F-8 shaft ladder tops out beside an OPEN shaft, so
          // with no floor under the body the player clings to the top instead, and jumps off sideways (onto the outcrop).
          const floor = this.supports?.some((s) => this.player.x + 14 > s.x && this.player.x - 14 < s.x + s.w && Math.abs(s.y - l.top) < 1);
          if (floor) { b.reset(l.x, l.top - M.bodyHeight / 2 - 1); st.climbing = false; b.setAllowGravity(true); }
          else { b.reset(l.x, l.top - M.bodyHeight / 2); b.setVelocity(0, 0); }
        }
        else if (b.bottom >= l.bottom && down) { st.climbing = false; b.setAllowGravity(true); }
      } else {
        const change = (dir ? M.acceleration : M.braking) * Math.min(delta, 40) / 1000;
        b.setVelocityX(b.velocity.x + Phaser.Math.Clamp(dir * M.speed - b.velocity.x, -change, change));
        if (time - this.jumpAt < M.buffer && time - this.groundedAt < M.coyote) { b.setVelocityY(-M.jump); this.jumpAt = -1e9; this.groundedAt = -1e9; }
        if (!a && !lad && (Phaser.Input.Keyboard.JustDown(k.up) || Phaser.Input.Keyboard.JustDown(k.w)) && grounded) b.setVelocityY(-M.jump);
      }
      if ((Phaser.Input.Keyboard.JustDown(k.r) || TC.take('respawn') || (a?.respawn && !(a.respawn = false)) || L.inWater(this.player.x, b.bottom)) && !st.pending.has('respawn')) { st.pending.add('respawn'); net.action({ t: 'RESPAWN' }); }
      const settling = !(b.blocked.down || b.touching.down) && now - (this.placedAt || 0) < 400;   // after a placement, wait until physics has landed the player
      if (!settling && now - this.lastSend >= SEND_MS && this.stateSig() !== this.sentSig) this.sendMove();   // only when something changed (idle rooms can hibernate)
      this.claims(grounded);
    }
    for (const seat of [1, 2]) {
      const sp = this.sprites[seat], tag = this.tags[seat];
      let pos = null, vx = 0, alpha = 1;
      if (seat === st.seat) { pos = { x: this.player.x, y: b.bottom }; vx = b.velocity.x; }
      else if (st.players[seat] && st.players[seat].connected !== null) { const p = st.players[seat]; pos = interp(p, now); vx = p.vx; alpha = p.connected === false ? 0.35 : 1; p.pos = pos; }
      sp.setVisible(!!pos); tag.setVisible(!!pos); if (!pos) continue;
      sp.setPosition(pos.x, pos.y).setAlpha(alpha); tag.setPosition(pos.x, pos.y - 64).setText(`P${seat}${seat === st.seat ? ' (anda)' : alpha < 1 ? ' · menyambung semula' : ''}`);
      if (Math.abs(vx) > 20) { sp.play(`walk-${seat}`, true); sp.setFlipX(vx < 0); } else { sp.stop(); sp.setFrame(CHARACTERS[SEAT_CHARACTER[seat]].frames[0]); }
    }
    st.me = { x: this.player.x, y: b.bottom };
  }
  stateSig() { const b = this.player.body; return `${this.player.x.toFixed(1)},${b.bottom.toFixed(1)},${b.velocity.x | 0},${b.velocity.y | 0},${b.blocked.down || b.touching.down},${!!st.climbing}`; }
  sendMove() {   // like CoopNet.move, plus the climbing flag (the server honours it only on a real ladder)
    if (!net.seat) return; const b = this.player.body; this.sentSig = this.stateSig();
    net.send({ t: 'MOVE', seq: ++net.seq, x: +this.player.x.toFixed(2), y: +b.bottom.toFixed(2), vx: +b.velocity.x.toFixed(1), vy: +b.velocity.y.toFixed(1), grounded: !!(b.blocked.down || b.touching.down), climbing: !!st.climbing, e: net.epoch, ms: Math.round(this.simMs) });
    this.lastSend = performance.now();
  }
  claims(grounded) {   // the client only detects; the SERVER decides from its own accepted position
    const g = st.game; if (!g || !st.phase?.started || g.completed) { $('station').style.display = 'none'; return; }
    const x = this.player.x, feet = this.player.body.bottom;
    for (const c of DATA.coins) if (!g.coins[c.id] && !st.pending.has('coin:' + c.id) && Math.abs(wx(c.x) - x) < 36 && Math.abs(wy(c.y) - (feet - 30)) < 48) { this.sendMove(); st.pending.add('coin:' + c.id); net.action({ t: 'CLAIM_COIN', id: c.id }); }
    for (const q of DATA.secrets) if (!g.secrets[q.id] && !st.pending.has('secret:' + q.id) && grounded && q.platforms.some((p) => x >= wx(p.x0) && x <= wx(p.x1) && Math.abs(feet - wy(p.top)) < 6)) { this.sendMove(); st.pending.add('secret:' + q.id); net.action({ t: 'CLAIM_SECRET', id: q.id }); }
    const near = stations.find((s) => Math.abs(x - wx(s.leverX)) < 76 && Math.abs(feet - s.leverFeet) < 8);
    if (near !== st.near) { st.near = near || null; if (near) renderPanel(near); }
    $('station').style.display = near ? 'block' : 'none'; panelCamera(this.cameras.main, !!near);
  }
}

// canvas text is drawn once: wait briefly for the self-hosted DENAI face (falls back after 1.2 s)
await Promise.race([document.fonts?.load('700 15px Nunito'), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width: 960, height: 540, pixelArt: true, input: { activePointers: 3 }, backgroundColor: '#dff6f5',
  physics: { default: 'arcade', arcade: { gravity: { y: 1400 }, debug: false } }, scene: Lembah, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER } });
fitGame(game);
$('respawn').onclick = () => TC.edges.add('respawn');
$('back').onclick = (e) => { e.preventDefault(); if (st.complete || confirm('Keluar dari tahap ini? Rakan anda akan ditinggalkan.')) location.href = '/denai/coop/'; };
$('to-hub').onclick = () => net.action({ t: 'TRANSITION', level: 'hub' });
const q = new URLSearchParams(location.search).get('room');
if (q) net.connect(q.toUpperCase()); else { $('status').textContent = 'no room'; showStatus('disconnected (4004 no room)'); }
st.net = net;
