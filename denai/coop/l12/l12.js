// M3B: co-op Level 1-2 "Jambatan Berkembar" (Phaser 3.90, unlinked prototype page).
// Map: DENAI's solo V3 map (twin-world.js) through l12-map.js — the same module the server validates with.
// Two machines (DENAI composition.js): G applies g(x) = x², F applies f(x) = 2x + 1. The operator of the machine that
// runs FIRST chooses x; its output crate goes to the other machine, whose operator runs it. f(g(x)) and g(f(x)) must both
// hit the station's targets. Dua Mesin: P1 = G, P2 = F (opposite banks); Jambatan Akhir: roles swapped.
// The server judges everything; both players see every crate and result. Player model as M1–M3A.
import * as L from './l12-map.js';
import { MOTION as M } from '/app/addmath/denai/src/level.js';
import { CoopNet } from '../common/net.js';
import { CHARACTERS, SEAT_CHARACTER, SCALE, SHEET } from '../common/characters.js';
import { T as TC, setAction, setLadder, fitGame, showStatus, partnerText, panelCamera } from '../common/shell.js';
import { simBase, trackSim } from '../common/shell.js';

const { W, T } = L;
const MAX_FALL = 850, SEND_MS = 1000 / 15, INTERP_MS = 120, LADDER_REACH = 34;
const RULE = { G: 'g(x) = x²', F: 'f(x) = 2x + 1' };
const $ = (id) => document.getElementById(id);
const st = { seat: null, status: 'idle', phase: null, game: null, players: {}, me: null, log: [], errors: [], corrections: 0, respawns: 0, results: [], crates: [],
  complete: false, auto: null, pending: new Set(), x: {}, climbing: false, near: null };
window.__l12 = st;
const log = (s) => { const l = `${new Date().toISOString().slice(11, 23)} ${s}`; st.log.push(l); $('log').textContent += l + '\n'; $('log').scrollTop = 1e9; };
let scene = null;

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
    case 'CRATE_SENT':     // shared: the crate (inner machine's output) is now waiting at the other machine
      st.crates.push(m); if (st.game) st.game.stations[m.station].pending = { order: m.order, input: m.input, middle: m.middle, inner: m.machine === 'G' ? 'g' : 'f', by: m.seat };
      feedback(`P${m.seat} · Mesin ${m.machine}: ${m.machine === 'G' ? 'g' : 'f'}(${m.input}) = ${m.middle} → peti ke Mesin ${m.to}`, 'var(--text)');
      scene?.syncShared(); break;
    case 'MACHINE_RESULT': {
      st.results.push(m);
      if (st.game) { const g = st.game.stations[m.station]; g.pending = null; g.receivers = m.receivers; g.solved = m.solved; }
      const name = m.order === 'fg' ? 'f(g(x))' : 'g(f(x))';
      feedback(`${m.notation} = ${m.output} (${m.trace}). ${name} sasaran ${m.target}: ${m.hit ? 'TEPAT ✓' : 'belum'}${m.solved ? ` · ${L.stationTitle(m.station)} terbina!` : ''}`, m.hit ? 'var(--ok)' : 'var(--warn)');
      scene?.syncShared(); break;
    }
    case 'COIN_TAKEN': if (st.game) st.game.coins[m.id] = m.seat; st.pending.delete('coin:' + m.id); scene?.syncShared(); break;
    case 'SECRET_FOUND': if (st.game) st.game.secrets[m.id] = m.seat; st.pending.delete('secret:' + m.id); scene?.syncShared();
      log(`nota ${m.id} (P${m.seat}): ${W.SECRETS.find((q) => q.id === m.id)?.text}`); break;
    case 'CHECKPOINT': if (st.game) st.game.checkpoint = m.id; st.pending.delete('cp:' + m.id); scene?.syncShared(); log(`checkpoint ${m.id} (P${m.seat})`); break;
    case 'LEVEL_COMPLETE': st.complete = true; $('c-text').textContent = `Jambatan Berkembar selesai bersama! Syiling pasukan: ${m.coins} / 15`; $('complete').style.display = 'block'; log('LEVEL_COMPLETE'); break;
    case 'GO': log(`GO → ${m.level}`); if (m.level === 'hub') location.href = `../?room=${net.room}`; break;
    case 'ERROR': st.errors.push(m.code); log(`ERROR ${m.code}: ${m.msg}`); for (const k of [...st.pending]) if (k !== 'respawn') st.pending.delete(k);
      if (st.near) feedback(m.msg, 'var(--warn)'); break;
  }
}, 'w1-l2-coop');

function applyState(s) {
  st.phase = s.phase; if (s.game) st.game = s.game;
  for (const p of s.players) if (p.seat !== st.seat) partnerUpdate(p.seat, p.x, p.y, p.seq, 0, true, p.connected);
  for (const k of Object.keys(st.players)) if (!s.players.some((p) => p.seat === +k)) delete st.players[k];
  const partner = s.players.find((p) => p.seat !== st.seat);
  $('h-room').textContent = net.room || '–'; $('h-partner').textContent = partner ? partnerText(partner) : 'menunggu…';
  $('waiting').style.display = st.seat && !s.phase?.started ? 'block' : 'none';
  if (st.game) {
    $('h-st').textContent = L.STATION_ORDER.map((id) => `${L.stationTitle(id)}${st.game.stations[id].solved ? ' ✓' : ''}`).join(' · ');
    $('h-cp').textContent = st.game.checkpoint; $('h-coins').textContent = `${st.game.coinTotal ?? Object.keys(st.game.coins).length} / 15`;
    $('h-secret').textContent = `${Object.keys(st.game.secrets).length} / 2`;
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

// ── machine panel ──
function feedback(text, color) { $('s-feedback').textContent = text; $('s-feedback').style.color = color; log(text); }
function renderPanel(near) {
  const { sid, machine } = near, g = st.game?.stations[sid], op = L.ROLES[sid][machine], mine = op === st.seat, p = g?.pending;
  const fn = L.MACHINE_FN[machine], other = machine === 'G' ? 'F' : 'G', crateHere = p && p.inner !== fn;
  st.x[sid] ??= 0;
  $('s-name').textContent = `${L.stationTitle(sid)} · Mesin ${machine}${g?.solved ? ' ✓' : ''}`;
  $('s-formula').textContent = `${RULE[machine]}   ·   sasaran f(g(x)) = ${L.TARGETS[sid].fg}, g(f(x)) = ${L.TARGETS[sid].gf}`;
  $('s-recv').textContent = `f(g(x)): ${g?.receivers.fg ? '✓' : '—'}   g(f(x)): ${g?.receivers.gf ? '✓' : '—'}`;
  $('s-levers').innerHTML = ''; $('s-act').disabled = true; $('s-act').dataset.station = sid; $('s-act').dataset.machine = machine;
  if (g?.solved) { $('s-text').textContent = 'Jambatan sudah terbina.'; $('s-act').textContent = 'Selesai'; return; }
  if (!mine) { $('s-text').textContent = `Mesin ini dikendalikan oleh P${op}.`; $('s-act').textContent = '—'; return; }
  if (crateHere) { $('s-text').textContent = `Peti tiba dari Mesin ${other}: nombor ${p.middle}. Masukkan ke ${fn}.`; $('s-act').textContent = `Jalankan ${fn}(${p.middle})`; $('s-act').disabled = false; return; }
  if (p) { $('s-text').textContent = `Peti ${p.middle} menunggu di Mesin ${other} (P${L.ROLES[sid][other]}).`; }
  else $('s-text').textContent = `Anda bermula: pilih x, jalankan ${fn}, peti dihantar ke Mesin ${other}.`;
  const row = document.createElement('div'); row.className = 'lever';
  row.innerHTML = `<span>x =</span><button data-d="-1" aria-label="x kurang">◀</button><b id="lv-x">${st.x[sid]}</b><button data-d="1" aria-label="x tambah">▶</button>`;
  row.querySelectorAll('button').forEach((b) => b.onclick = () => { st.x[sid] = Math.max(0, Math.min(4, st.x[sid] + +b.dataset.d)); renderPanel(near); });
  $('s-levers').append(row); $('s-act').textContent = `Jalankan ${fn}(${st.x[sid]}) → Mesin ${other}`; $('s-act').disabled = false;
}
$('s-act').onclick = () => {
  const sid = $('s-act').dataset.station, machine = $('s-act').dataset.machine, g = st.game?.stations[sid], p = g?.pending, fn = L.MACHINE_FN[machine];
  scene?.flush();
  net.action(p && p.inner !== fn ? { t: 'MACHINE_RUN', station: sid, machine } : { t: 'MACHINE_RUN', station: sid, machine, x: st.x[sid] ?? 0 });
};

class Jambatan extends Phaser.Scene {
  constructor() { super('jambatan'); }
  preload() {
    this.load.spritesheet('chars', SHEET, { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('kpp', '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap_packed.png', { frameWidth: 18, frameHeight: 18 });
    this.load.spritesheet('bg', '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap-backgrounds_packed.png', { frameWidth: 24, frameHeight: 24 });
  }
  create() {
    scene = this; window.__l12scene = this;
    const Wd = L.WORLD;
    this.physics.world.setBounds(0, 700, Wd.width, Wd.height - 700);
    this.cameras.main.setBounds(0, 700, Wd.width, Wd.floor - 700).setBackgroundColor('#cfeffc');
    // forest background set (BG_THEMES.forest in DENAI's environment.js): sky 6/7, band 14/15, fill 22/23; half parallax
    const bgY = 900;
    for (let x = 0, i = 0; x < Wd.width; x += 72, i++) {
      for (let y = bgY - 72; y > 300; y -= 72) this.add.image(x, y, 'bg', [6, 7][i % 2]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
      this.add.image(x, bgY, 'bg', [14, 15][i % 2]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
      for (let y = bgY + 72; y < 1700; y += 72) this.add.image(x, y, 'bg', [22, 23][i % 2]).setOrigin(0).setScale(3).setScrollFactor(0.5).setDepth(-10);
    }
    this.tile = (f, x, y, depth = 2) => this.add.image(x, y, 'kpp', f).setOrigin(0).setScale(3).setDepth(depth);
    for (const w of W.WATER) for (let x = w.x; x < w.x + w.width; x += T) { this.tile(33, x, W.WATER_Y, 1); this.tile(73, x, W.WATER_Y + T, 1); }   // as the solo scene
    for (const c of L.cells()) this.tile(c.frame, c.c * T, c.r * T, 2);
    const plank = (x, y, w, d = 3) => { for (let i = 0, n = Math.round(w / T); i < n; i++) this.tile(n === 1 ? 49 : i === 0 ? 48 : i === n - 1 ? 50 : 49, x + i * T, y, d); };
    for (const d of W.DECKS) plank(d.x, d.y, d.width);
    for (const p of W.PIERS) { this.tile(146, p.x + 9, p.y, 3); for (let y = p.y + T; y < W.WATER_Y + T; y += T) this.tile(89, p.x + 9, y, 1.5); }
    W.LADDERS.forEach((l) => { this.tile(51, l.x - 27, l.top, 4); for (let y = l.top + T; y < l.bottom; y += T) this.tile(71, l.x - 27, y, 4); });
    // machines (1-1-style bodies KPP 29/31, as the D1 concept), lever 64, rule label
    this.crateImgs = {};
    for (const sid of L.STATION_ORDER) for (const m of ['G', 'F']) {
      const p = L.MACHINES[sid][m];
      this.tile(29, p.x - 54, p.feet - 108, 3); this.tile(29, p.x, p.feet - 108, 3); this.tile(29, p.x - 54, p.feet - 54, 3); this.tile(31, p.x, p.feet - 54, 3);
      this.tile(64, p.x + 30, p.feet - 54, 3.5);
      this.add.text(p.x, p.feet - 116, `Mesin ${m} · ${RULE[m]}\n${L.stationTitle(sid)} · P${L.ROLES[sid][m]}`, { font: 'bold 13px Nunito, system-ui, sans-serif', color: '#fff1cf', stroke: '#3d493c', strokeThickness: 3, align: 'center' }).setOrigin(0.5, 1).setDepth(12);
      this.crateImgs[`${sid}:${m}`] = this.tile(26, p.x - 27, p.feet - 162, 13).setVisible(false);
    }
    this.crateText = this.add.text(0, 0, '', { font: 'bold 15px Nunito, system-ui, sans-serif', color: '#fff', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(14);
    this.bridgeImgs = {};
    for (const sid of L.STATION_ORDER) { const b = L.bridgeOf(sid); this.bridgeImgs[sid] = []; for (let i = 0; i < b.width / T; i++) this.bridgeImgs[sid].push(this.tile(i === 0 ? 48 : i === b.width / T - 1 ? 50 : 49, b.x + i * T, b.y, 3).setVisible(false)); }
    this.cpFlags = Object.fromEntries(W.CHECKPOINTS.map((c) => [c.id, this.tile(111, c.x - 27, c.feet - T, 3)]));
    this.tile(112, W.GOAL.x - 27, W.GOAL.feet - T, 3);
    this.coinImgs = Object.fromEntries(W.COINS.map((c) => [c.id, this.tile(151, c.x - 27, c.y - 27, 6)]));
    this.secretImgs = Object.fromEntries(W.SECRETS.map((q) => [q.id, this.tile(67, q.x - 27, q.feet - 54, 6)]));
    this.solids = this.physics.add.staticGroup();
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
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', down: 'DOWN', s: 'S', jump: 'SPACE', e: 'E', r: 'R' });
    this.input.keyboard.removeCapture(['W', 'A', 'S', 'D', 'E', 'R']);
    this.jumpAt = -1e9; this.groundedAt = -1e9; this.lastSend = 0; this.placed = false; this.builtKey = null;
    this.simMs = simBase(); trackSim(() => this.simMs); this.physics.world.on('worldstep', () => { this.simMs += 1000 / 60; });   // physics time for the server's validation clock
    this.syncShared();
    if (st.spawn) this.placeLocal(st.spawn.x, st.spawn.y);
  }
  build(state) {   // colliders for the current bridge state (rebuilt only when it changes)
    const key = `${+!!state.twins}${+!!state.final}`;
    if (key === this.builtKey) return; this.builtKey = key;
    this.solids.clear(true, true);
    const col = L.collision(state);
    for (const s of col.solids) { const r = this.add.rectangle(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, 0, 0); this.physics.add.existing(r, true); r.setData('oneWay', false); this.solids.add(r); }
    for (const s of col.oneWay) { const r = this.add.rectangle(s.x + s.w / 2, s.y + 8, s.w, 16, 0, 0); this.physics.add.existing(r, true); r.setData('oneWay', true); this.solids.add(r); }
    this.ladders = col.ladders; this.supports = col.supports;
    for (const sid of L.STATION_ORDER) for (const img of this.bridgeImgs[sid]) img.setVisible(!!state[sid]);
  }
  syncShared() {
    if (!this.coinImgs) return;
    const g = st.game, state = g ? { twins: g.stations.twins.solved, final: g.stations.final.solved } : {};
    this.build(state);
    if (!g) return;
    for (const [id, img] of Object.entries(this.coinImgs)) img.setVisible(!g.coins[id]);
    for (const [id, img] of Object.entries(this.secretImgs)) img.setAlpha(g.secrets[id] ? 0.4 : 1);
    const order = W.CHECKPOINTS.map((c) => c.id), cur = order.indexOf(g.checkpoint);
    order.forEach((id, i) => this.cpFlags[id].setFrame(i <= cur ? 112 : 111));
    this.crateText.setText('');
    for (const sid of L.STATION_ORDER) for (const m of ['G', 'F']) {
      const p = g.stations[sid].pending, here = !!p && p.inner !== L.MACHINE_FN[m], img = this.crateImgs[`${sid}:${m}`];
      img.setVisible(here); if (here) this.crateText.setPosition(img.x + 27, img.y - 4).setText(String(p.middle));
    }
    if (st.near) renderPanel(st.near);
  }
  placeLocal(x, feet) { const b = this.player.body; st.climbing = false; b.setAllowGravity(true); b.reset(x, feet - M.bodyHeight / 2); b.setVelocity(0, 0); this.placed = true; this.sentSig = null; this.lastSend = 0; this.placedAt = performance.now(); }   // report it on the next frame, once physics has the player grounded (an immediate send says 'in the air' and starts the server's airtime clock)
  flush() { this.sendMove(); }
  stateSig() { const b = this.player.body; return `${this.player.x.toFixed(1)},${b.bottom.toFixed(1)},${b.velocity.x | 0},${b.velocity.y | 0},${b.blocked.down || b.touching.down},${!!st.climbing}`; }
  sendMove() {
    if (!net.seat) return; const b = this.player.body; this.sentSig = this.stateSig();
    net.send({ t: 'MOVE', seq: ++net.seq, x: +this.player.x.toFixed(2), y: +b.bottom.toFixed(2), vx: +b.velocity.x.toFixed(1), vy: +b.velocity.y.toFixed(1), grounded: !!(b.blocked.down || b.touching.down), climbing: !!st.climbing, e: net.epoch, ms: Math.round(this.simMs) });
    this.lastSend = performance.now();
  }
  update(time, delta) {
    const now = performance.now(), b = this.player.body, k = this.keys;
    if (st.seat && this.placed) {
      const a = st.auto;
      if (a?.stopAtX != null && this.player.x > a.stopAtX) { a.dir = 0; a.stopAtX = null; }   // test hook (input only): release the key at x
      const dir = a ? a.dir : Math.sign((k.right.isDown || k.d.isDown) - (k.left.isDown || k.a.isDown) + TC.dir());
      const up = a ? !!a.up : k.up.isDown || k.w.isDown || TC.up, down = a ? !!a.down : k.down.isDown || k.s.isDown || TC.down;
      let jump = a ? (a.jump && !(a.jump = false)) : Phaser.Input.Keyboard.JustDown(k.jump) || TC.take('jump');
      if (a?.jumps?.length && this.player.x > a.jumps[0]) { jump = true; a.jumps.shift(); }   // test hook (input only): press jump at these x
      const interact = a ? (a.interact && !(a.interact = false)) : Phaser.Input.Keyboard.JustDown(k.e) || TC.take('act');
      if (jump) this.jumpAt = time;
      const grounded = b.blocked.down || b.touching.down; if (grounded) this.groundedAt = time;
      const lad = this.ladders?.find((l) => Math.abs(this.player.x - l.x) < LADDER_REACH && b.bottom > l.top - 2 && b.bottom <= l.bottom + 2);
      if (!st.climbing && lad && (up || down) && ((up && b.bottom > lad.top + 2) || (down && b.bottom < lad.bottom - 2))) { st.climbing = lad; b.setAllowGravity(false); b.reset(lad.x, this.player.y); }
      setLadder(lad || st.climbing);
      if (st.climbing) {   // DENAI ladder rules (grab within 34 px, MOTION.climb, jump off, step off onto the platform at the top)
        const l = st.climbing; b.setVelocity(0, ((down ? 1 : 0) - (up ? 1 : 0)) * M.climb);
        if (jump) { st.climbing = false; b.setAllowGravity(true); b.setVelocity(dir * M.speed, -M.jump); this.jumpAt = -1e9; }
        else if (b.bottom <= l.top + 6 && !down) {
          const floor = this.supports?.some((s) => this.player.x + 14 > s.x && this.player.x - 14 < s.x + s.w && Math.abs(s.y - l.top) < 1);
          if (floor) { b.reset(l.x, l.top - M.bodyHeight / 2 - 1); st.climbing = false; b.setAllowGravity(true); } else { b.reset(l.x, l.top - M.bodyHeight / 2); b.setVelocity(0, 0); }
        } else if (b.bottom >= l.bottom && down) { st.climbing = false; b.setAllowGravity(true); }
      } else {
        const change = (dir ? M.acceleration : M.braking) * Math.min(delta, 40) / 1000;
        b.setVelocityX(b.velocity.x + Phaser.Math.Clamp(dir * M.speed - b.velocity.x, -change, change));
        if (time - this.jumpAt < M.buffer && time - this.groundedAt < M.coyote) { b.setVelocityY(-M.jump); this.jumpAt = -1e9; this.groundedAt = -1e9; }
      }
      if ((Phaser.Input.Keyboard.JustDown(k.r) || TC.take('respawn') || (a?.respawn && !(a.respawn = false)) || b.bottom > L.RESPAWN_BELOW) && !st.pending.has('respawn')) { st.pending.add('respawn'); net.action({ t: 'RESPAWN' }); }
      const settling = !(b.blocked.down || b.touching.down) && now - (this.placedAt || 0) < 400;   // after a placement, wait until physics has landed the player
      if (!settling && now - this.lastSend >= SEND_MS && this.stateSig() !== this.sentSig) this.sendMove();   // only when something changed (idle rooms can hibernate)
      this.claims(grounded, interact);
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
  claims(grounded, interact) {   // the client only detects; the SERVER decides from its own accepted position
    const g = st.game; if (!g || !st.phase?.started || g.completed) { $('station').style.display = 'none'; return; }
    const x = this.player.x, feet = this.player.body.bottom, cy = feet - 30;
    for (const c of W.COINS) if (!g.coins[c.id] && !st.pending.has('coin:' + c.id) && Math.abs(c.x - x) < 30 && Math.abs(c.y - cy) < 48) { this.sendMove(); st.pending.add('coin:' + c.id); net.action({ t: 'CLAIM_COIN', id: c.id }); }
    const note = W.SECRETS.find((q) => !g.secrets[q.id] && Math.abs(q.x - x) < 55 && Math.abs(feet - q.feet) < 12); setAction(note ? 'Baca nota' : null); if (!note) TC.take('act');
    for (const q of W.SECRETS) if (interact && !g.secrets[q.id] && !st.pending.has('secret:' + q.id) && Math.abs(q.x - x) < 55 && Math.abs(feet - q.feet) < 12) { this.sendMove(); st.pending.add('secret:' + q.id); net.action({ t: 'CLAIM_SECRET', id: q.id }); }
    const cur = W.CHECKPOINTS.findIndex((c) => c.id === g.checkpoint);
    W.CHECKPOINTS.forEach((cp, i) => {
      if (i <= cur || !grounded || st.pending.has('cp:' + cp.id) || (cp.requires && !g.stations.final.solved)) return;
      const onLanding = Math.abs(feet - cp.feet) < 8 || (cp.id === 'beyond-twins' && Math.abs(feet - 1134) < 8);
      if (Math.abs(x - cp.x) < 44 && onLanding) { this.sendMove(); st.pending.add('cp:' + cp.id); net.action({ t: 'CLAIM_CHECKPOINT', id: cp.id }); }
    });
    let near = null;
    for (const sid of L.STATION_ORDER) for (const m of ['G', 'F']) { const p = L.MACHINES[sid][m]; if (Math.abs(x - p.x) < 76 && Math.abs(feet - p.feet) < 8) near = { sid, machine: m }; }
    const key = near && `${near.sid}:${near.machine}`;
    if (key !== st.nearKey) { st.nearKey = key; st.near = near; if (near) renderPanel(near); }
    $('station').style.display = near ? 'block' : 'none'; panelCamera(this.cameras.main, !!near);
  }
}

// canvas text is drawn once: wait briefly for the self-hosted DENAI face (falls back after 1.2 s)
await Promise.race([document.fonts?.load('700 15px Nunito'), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width: 960, height: 540, pixelArt: true, input: { activePointers: 3 }, backgroundColor: '#cfeffc',
  physics: { default: 'arcade', arcade: { gravity: { y: W.WORLD.gravity }, debug: false } }, scene: Jambatan, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER } });
fitGame(game);
$('respawn').onclick = () => TC.edges.add('respawn');
$('back').onclick = (e) => { e.preventDefault(); if (st.complete || confirm('Keluar dari tahap ini? Rakan anda akan ditinggalkan.')) location.href = '/denai/coop/'; };
$('to-hub').onclick = () => net.action({ t: 'TRANSITION', level: 'hub' });
const q = new URLSearchParams(location.search).get('room');
if (q) net.connect(q.toUpperCase()); else { $('status').textContent = 'no room'; showStatus('disconnected (4004 no room)'); }
st.net = net;
