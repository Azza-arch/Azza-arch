// M2 Learning Hub scene (Phaser 3.90, unlinked page). Reuses the M1/N1 room and networking unchanged (CoopNet with
// level 'hub'), the M1 character registry, and the same local-body / remote-sprite model: the local player has a
// 28x60 Arcade body with DENAI MOTION; the partner is an interpolated sprite with no body; the camera follows the
// local player only. The two entrances are locked placeholders: they show a notice and send nothing to the server.
import { MOTION as M } from '/app/addmath/denai/src/level.js';
import { CoopNet } from '../common/net.js';
import { HTTP_BASE } from '../common/config.js';
import { CHARACTERS, SEAT_CHARACTER, SCALE, SHEET } from '../common/characters.js';
import { WORLD, SURFACES, DOORS, DOOR_REACH, doorLabel } from './hub-data.js';
import { T, setAction, fitGame, showStatus, isTouch, partnerText } from '../common/shell.js';
import { simBase, trackSim } from '../common/shell.js';
document.documentElement.classList.add('lobby');

const LEVEL_PAGES = { 'w2-coop': 'l22/', 'w1-l2-coop': 'l12/' };   // door target → page (M3A 2-2, M3B 1-2)
const MAX_FALL = 850, SEND_MS = 1000 / 15, INTERP_MS = 120, TILE = 18, K = 3;   // Kenney 18 px tiles drawn x3
const $ = (id) => document.getElementById(id);
const st = { seat: null, status: 'idle', phase: null, players: {}, me: null, log: [], errors: [], corrections: 0, auto: null, notice: '', doorPrompts: 0 };
window.__m2 = st;
const log = (s) => { const l = `${new Date().toISOString().slice(11, 23)} ${s}`; st.log.push(l); $('log').textContent += l + '\n'; $('log').scrollTop = 1e9; };
$('door-list').textContent = DOORS.map((d) => `${doorLabel(d)} (${d.locked ? 'terkunci' : 'terbuka: masuk berdua'})`).join(' · ');
let scene = null;

const net = new CoopNet((m) => {
  switch (m.t) {
    case '_STATUS': st.status = m.status; $('status').textContent = m.status; showStatus(m.status);
      if (/\(4004|\(4000/.test(m.status)) lobby(/4000/.test(m.status) ? 'Bilik ini sudah penuh (2 pemain).' : `Bilik ${net.room} tidak ditemui. Semak kod, atau cipta bilik baharu.`);
      break;
    case 'WELCOME': {
      st.seat = m.seat; $('lobby').style.display = 'none'; document.documentElement.classList.remove('lobby'); $('me').textContent = `P${m.seat} · anda`; $('me').title = CHARACTERS[SEAT_CHARACTER[m.seat]].label; $('me').className = `badge p${m.seat}`;
      log(`WELCOME P${m.seat}${m.rejoined ? ' (rejoined, same identity)' : ''}`);
      applyState(m.state); const me = m.state.players.find((p) => p.seat === m.seat);
      st.spawn = { x: me.x, y: me.y }; scene?.placeLocal(me.x, me.y); break;   // create() applies it if the scene isn't ready yet
    }
    case 'ROOM_STATE': applyState(m); break;
    case 'PLAYER_MOVED':
      if (m.seat === st.seat) { if (m.correction) { st.corrections++; scene?.placeLocal(m.x, m.y); } }
      else partnerUpdate(m.seat, m.x, m.y, m.seq, m.vx);
      break;
    case 'PLAYER_RESPAWNED':   // a server-issued position (respawn / test placement): apply it, never fight it
      if (m.seat === st.seat) scene?.placeLocal(m.x, m.y); else partnerUpdate(m.seat, m.x, m.y, null, 0, true);
      break;
    case 'PLAYER_JOINED': log(`P${m.seat} ${m.rejoined ? 'reconnected' : 'joined'}`); break;
    case 'PLAYER_LEFT': log(`P${m.seat} left (${m.reason})`); if (st.players[m.seat]) st.players[m.seat].connected = m.reason === 'disconnect' || m.reason === 'transition' ? false : null; break;
    case 'LEVEL_START': log('both players are in the hub'); break;
    case 'GO':   // M3A: the room moved to a level (both players were at its door): load that level's page with the same room
      log(`GO → ${m.level}`); if (LEVEL_PAGES[m.level]) { st.go = m.level; location.href = `${LEVEL_PAGES[m.level]}?room=${net.room}`; } break;
    case 'ERROR': st.errors.push(m.code); log(`ERROR ${m.code}: ${m.msg}`); if (m.code === 'ROOM_FULL') { $('full').style.display = 'block'; $('waiting').style.display = 'none'; $('lobby').style.display = 'none'; }
      if (m.code === 'DOOR_NEEDS_BOTH' && st.lastDoor) notice(`${doorLabel(st.lastDoor)}: tunggu rakan anda di pintu ini, kemudian tekan ${isTouch() ? 'Masuk' : 'E'}.`); break;   // starts with the label, so the door prompt keeps it
  }
});
net.level = 'hub';
function applyState(s) {
  st.phase = s.phase;
  for (const p of s.players) if (p.seat !== st.seat) partnerUpdate(p.seat, p.x, p.y, p.seq, 0, true, p.connected);
  for (const k of Object.keys(st.players)) if (!s.players.some((p) => p.seat === +k)) delete st.players[k];
  const partner = s.players.find((p) => p.seat !== st.seat);
  $('h-room').textContent = net.room || '–'; $('h-partner').textContent = partner ? partnerText(partner) : 'menunggu…';
  // waiting state: shown until the server says both players are in (phase.started), and again if the partner seat empties
  const waiting = !!st.seat && (!s.phase?.started || !partner);
  $('waiting').style.display = waiting ? 'block' : 'none'; $('w-code').textContent = net.room || '—'; st.waiting = waiting;
  const mine = st.seat || 1, other = mine === 2 ? 1 : 2; // seat chips on the waiting card (seat colour + words)
  $('w-me').textContent = `P${mine} · anda`; $('w-me').className = `dn-chip dn-chip--p${mine}`; $('w-p2').textContent = `P${other} · belum masuk`;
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
function notice(text) { st.notice = text; const n = $('notice'); n.textContent = text; n.style.display = text ? 'block' : 'none'; }

class HubScene extends Phaser.Scene {
  constructor() { super('hub'); }
  preload() {
    this.load.spritesheet('chars', SHEET, { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('tiles', '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap_packed.png', { frameWidth: TILE, frameHeight: TILE });
  }
  create() {
    scene = this; window.__m2scene = this;
    this.physics.world.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height).setBackgroundColor('#9fd4f0');
    const T = TILE * K, tile = (f, x, y) => this.add.image(x, y, 'tiles', f).setOrigin(0).setScale(K);
    this.solids = this.physics.add.staticGroup();
    for (const s of SURFACES) {   // verified Kenney frames: grass top 2, dirt 122, wooden plank 48-50
      if (s.kind === 'solid') { for (let x = s.x; x < s.x + s.width; x += T) { tile(2, x, s.y); for (let y = s.y + T; y < WORLD.height; y += T) tile(122, x, y); } }
      else for (let x = s.x, i = 0; x < s.x + s.width; x += T, i++) tile(i === 0 ? 48 : x + T >= s.x + s.width ? 50 : 49, x, s.y);
      const h = s.kind === 'solid' ? WORLD.height - s.y : 16, r = this.add.rectangle(s.x + s.width / 2, s.y + h / 2, s.width, h, 0, 0);
      this.physics.add.existing(r, true); r.setData('oneWay', s.kind === 'oneWay'); this.solids.add(r);
    }
    this.doorTexts = {};
    for (const d of DOORS) {   // wooden door (frames 130 top, 150 bottom) with a padlock block (28) and a label
      tile(130, d.x - T / 2, d.feet - 2 * T); tile(150, d.x - T / 2, d.feet - T); if (d.locked) tile(28, d.x - T / 2, d.feet - 3 * T).setAlpha(0.95);   // padlock only on locked doors
      this.doorTexts[d.id] = this.add.text(d.x, d.feet - 3 * T - 6, `${doorLabel(d)}\n(${d.locked ? 'terkunci' : 'terbuka · berdua'})`, { font: 'bold 15px Nunito, system-ui, sans-serif', color: '#22262F', align: 'center',
        backgroundColor: '#FFFDF7', padding: { x: 6, y: 3 } }).setOrigin(0.5, 1).setDepth(5);
    }
    this.player = this.add.rectangle(WORLD.width / 2, WORLD.floor - M.bodyHeight / 2, M.bodyWidth, M.bodyHeight, 0xffffff, 0);
    this.physics.add.existing(this.player);
    this.player.body.setSize(M.bodyWidth, M.bodyHeight).setMaxVelocity(M.speed, MAX_FALL).setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solids, null, (_p, s) => !s.getData('oneWay') || (this.player.body.velocity.y >= 0 && this.player.body.prev.y + M.bodyHeight <= s.body.top + 8));
    this.sprites = {}; this.tags = {};
    for (const seat of [1, 2]) {
      const c = CHARACTERS[SEAT_CHARACTER[seat]];
      this.anims.create({ key: `walk-${seat}`, frames: c.frames.map((frame) => ({ key: 'chars', frame })), frameRate: 8, repeat: -1 });
      this.sprites[seat] = this.add.sprite(0, 0, 'chars', c.frames[0]).setOrigin(0.5, 1).setScale(SCALE).setDepth(10).setVisible(false);
      this.tags[seat] = this.add.text(0, 0, `P${seat}`, { font: 'bold 13px Nunito, system-ui, sans-serif', color: '#fff', backgroundColor: seat === 1 ? '#1F7A4A' : '#B83A5E', padding: { x: 4, y: 1 } }).setOrigin(0.5, 1).setDepth(11).setVisible(false);
    }
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', jump: 'SPACE', e: 'E' });
    this.input.keyboard.removeCapture(['W', 'A', 'D', 'E']);
    this.jumpAt = -1e9; this.groundedAt = -1e9; this.lastSend = 0; this.placed = false;
    this.simMs = simBase(); trackSim(() => this.simMs); this.physics.world.on('worldstep', () => { this.simMs += 1000 / 60; });   // M3A: physics time for the server's validation clock
    if (st.spawn) this.placeLocal(st.spawn.x, st.spawn.y);
  }
  placeLocal(x, feet) { const b = this.player.body; b.reset(x, feet - M.bodyHeight / 2); b.setVelocity(0, 0); this.placed = true; this.sentSig = null; this.lastSend = 0; this.placedAt = performance.now(); }   // report it on the next frame, once physics has the player grounded (an immediate send says 'in the air' and starts the server's airtime clock)
  stateSig() { const b = this.player.body; return `${this.player.x.toFixed(1)},${b.bottom.toFixed(1)},${b.velocity.x | 0},${b.velocity.y | 0},${b.blocked.down || b.touching.down}`; }
  flush() { this.sentSig = this.stateSig(); const b = this.player.body; net.move(this.player.x, b.bottom, b.velocity.x, b.velocity.y, b.blocked.down || b.touching.down, this.simMs); this.lastSend = performance.now(); }
  update(time, delta) {
    const now = performance.now(), b = this.player.body, k = this.keys;
    if (st.seat && this.placed) {   // DENAI MOTION rules, as in the M1 co-op page; nothing is sent before the server position is applied
      const a = st.auto;
      const dir = a ? a.dir : Math.sign((k.right.isDown || k.d.isDown) - (k.left.isDown || k.a.isDown) + T.dir());
      const jump = a ? (a.jump && !(a.jump = false)) : Phaser.Input.Keyboard.JustDown(k.jump) || Phaser.Input.Keyboard.JustDown(k.up) || Phaser.Input.Keyboard.JustDown(k.w) || T.take('jump');
      const interact = a ? (a.interact && !(a.interact = false)) : Phaser.Input.Keyboard.JustDown(k.e) || T.take('act');
      if (jump) this.jumpAt = time;
      const grounded = b.blocked.down || b.touching.down; if (grounded) this.groundedAt = time;
      const change = (dir ? M.acceleration : M.braking) * Math.min(delta, 40) / 1000;
      b.setVelocityX(b.velocity.x + Phaser.Math.Clamp(dir * M.speed - b.velocity.x, -change, change));
      if (time - this.jumpAt < M.buffer && time - this.groundedAt < M.coyote) { b.setVelocityY(-M.jump); this.jumpAt = -1e9; this.groundedAt = -1e9; }
      const settling = !(b.blocked.down || b.touching.down) && now - (this.placedAt || 0) < 400;   // after a placement, wait until physics has landed the player
      if (!settling && now - this.lastSend >= SEND_MS && this.stateSig() !== this.sentSig) this.flush();   // only when something changed (idle rooms can hibernate)
      const door = DOORS.find((d) => Math.abs(this.player.x - d.x) <= DOOR_REACH && Math.abs(b.bottom - d.feet) < 12);
      setAction(door && !door.locked ? 'Masuk' : null); if (!door) T.take('act');
      if (door && interact) {
        st.doorPrompts++;
        if (door.locked) { notice(`${doorLabel(door)}: terkunci. Tahap ini belum tersedia.`); log(`door ${door.id}: locked`); }
        else { this.flush(); st.lastDoor = door; notice(`${doorLabel(door)}: memasuki bersama rakan…`); net.action({ t: 'TRANSITION', level: door.target }); log(`door ${door.id}: enter requested`); }
      }
      else if (door && !st.notice.startsWith(doorLabel(door))) notice(`${doorLabel(door)}: tekan ${isTouch() ? 'Masuk' : 'E'} (berdua di pintu)`);
      else if (!door && st.notice) notice('');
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
}

// canvas text is drawn once: wait briefly for the self-hosted DENAI face (falls back after 1.2 s)
await Promise.race([document.fonts?.load('700 15px Nunito'), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width: 960, height: 540, pixelArt: true, backgroundColor: '#9fd4f0', input: { activePointers: 3 },
  physics: { default: 'arcade', arcade: { gravity: { y: WORLD.gravity }, debug: false } }, scene: HubScene, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER } });
fitGame(game);

function lobby(err = '') { document.documentElement.classList.add('lobby'); $('lobby').style.display = 'block'; $('waiting').style.display = 'none'; $('lobby-err').textContent = err; for (const id of ['create', 'join']) $(id).disabled = false; }
const start = (room, create) => {
  history.replaceState(null, '', `?room=${room}`); $('room').value = room; $('full').style.display = 'none'; $('lobby-err').textContent = 'Menyambung…';
  for (const id of ['create', 'join']) $(id).disabled = true; net.connect(room, { create });
};
$('create').onclick = async () => {
  $('create').disabled = true; $('lobby-err').textContent = 'Mencipta bilik…';
  try {
    const res = await fetch(`${HTTP_BASE}/api/new-room`), r = await res.json();
    if (!res.ok) { lobby(r.error === 'PREVIEW_ENDED' ? 'DENAI Co-op ditutup buat sementara.' : r.error === 'RATE_LIMITED' ? 'Terlalu banyak bilik dicipta. Cuba lagi sebentar.' : `Ralat: ${r.error}`); return; }
    start(r.room, true);
  } catch { lobby('Tidak dapat menghubungi pelayan co-op. Semak sambungan internet dan cuba lagi.'); }
};
// Public preview: if the preview has ended, say so and disable create/join (the server refuses them anyway).
fetch(`${HTTP_BASE}/api/status`).then((r) => r.json()).then((s) => {
  if (s.open) return;
  $('status').textContent = 'DENAI Co-op ditutup buat sementara.'; lobby('DENAI Co-op ditutup buat sementara.'); for (const id of ['create', 'join', 'room']) $(id).disabled = true;
}).catch(() => {});
$('join-form').onsubmit = (e) => {
  e.preventDefault(); const r = $('room').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (r.length !== 6) { $('lobby-err').textContent = 'Kod bilik ada 6 aksara.'; return; }
  $('room').blur(); start(r, false);
};
$('join').onclick = null;
const link = () => `${location.origin}/denai/coop/?room=${net.room}`;
$('copy-link').onclick = async () => {
  try { await navigator.clipboard.writeText(link()); $('copy-done').textContent = 'Pautan disalin. Hantar kepada rakan anda.'; }
  catch { $('copy-done').textContent = link(); }
};
if (navigator.share) { $('share').hidden = false; $('share').onclick = () => navigator.share({ title: 'DENAI Co-op', text: `Jom main DENAI berdua! Kod bilik: ${net.room}`, url: link() }).catch(() => {}); }
const q = new URLSearchParams(location.search).get('room'); if (q) start(q.toUpperCase(), false);
st.net = net;
