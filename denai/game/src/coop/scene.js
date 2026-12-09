// Main berdua: Zone 1 "Pinggir Hutan" for two players on two devices. It is the solo five-zone scene (ZonesScene: same
// tiles, player, physics, HUD, energy and Kedai character), cut at the start of Zone 2, with the two Zone 1 machines
// rebuilt for two players (src/coop/z1-map.js). The server (workers/denai-coop, level 'z1-coop') owns the machines,
// gems, the team checkpoint and the finish; this page simulates only its own player and draws the partner.
import { R } from '../config.js';
import { UI } from '../runtime/ui.js';
import { ZonesScene, ZLV, Y } from '../runtime/scenes/zones.js';
import { Gem, Checkpoint, ExitDoor } from '../world/grove/pickups.js';
import { Spikes } from '../world/grove/hazards.js';
import { Sign, Lever, Spring, LockGate, WaterGauge, label } from '../world/zones/mechanics.js';
import { fmtInt, LIFT } from '../world/zones/rules.js';
import { RM } from '../runtime/motion.js';
import { END, SPAWN, GEMS, CHECKPOINTS, LEVERS, LIFT_GATE, POOL, DOOR } from './z1-map.js';
import { net } from './net.js';

const SEND_MS = 1000 / 15;
const other = (seat) => (seat === 1 ? 2 : 1);

class NetGem extends Gem {
  constructor(s, g) { super(s, g.x, g.y); this.gid = g.id; this.askAt = 0; }
  update(now) {
    if (this.got) return; const P = this.s.player;
    this.spr.y = this.y + Math.sin(now * 0.004 + this.x) * 4;
    if (!P.dead && now > this.askAt && Math.abs(P.b.center.x - this.x) < 44 && Math.abs(P.b.center.y - this.y) < 60) { this.askAt = now + 400; net.action({ t: 'CLAIM_COIN', id: this.gid }); }
  }
  take(by, quiet) {
    if (this.got) return; this.got = true; const s = this.s;
    if (quiet) { this.spr.destroy(); return; }
    s.fx.stars.explode(8, this.x, this.y); s.fx.ring.emitParticleAt(this.x, this.y); s.sfx('magic', 0.5);
    s.tweens.add({ targets: this.spr, y: this.y - 30, alpha: 0, scale: R * 1.5, duration: 260, onComplete: () => this.spr.destroy() });
    if (by === net.seat) { const cam = s.cameras.main; s.registry.set('gemFly', { sx: (this.x - cam.worldView.x) * cam.zoom, sy: (this.y - cam.worldView.y) * cam.zoom, red: false, t: s.time.now }); }
  }
}
class NetFlag extends Checkpoint {
  constructor(s, c) { super(s, c.x, c.y); this.cid = c.id; this.askAt = 0; }
  update() {
    const s = this.s, P = s.player, now = s.time.now;
    if (this.on || P.dead || now < this.askAt || Math.abs(P.b.center.x - this.x) > 55 || Math.abs(P.b.bottom - this.y) > 100) return;
    this.askAt = now + 600; net.action({ t: 'CLAIM_CHECKPOINT', id: this.cid });
  }
  raise(by, quiet) {
    if (this.on) return; const s = this.s; this.on = true;
    this.spr.destroy(); this.spr = s.add.sprite(this.x, this.y, 'tiles').setOrigin(0.5, 1).setScale(R).setDepth(4).play('flag_on');
    if (quiet) return;
    if (!RM()) { this.spr.setScale(R, R * 0.15); s.tweens.add({ targets: this.spr, scaleY: R, duration: 520, ease: 'Back.easeOut' }); }
    s.sfx('coin', 0.55); s.fx.stars.explode(8, this.x, this.y - 40);
    s.registry.set('toast', by === net.seat ? 'Titik semak pasukan disimpan' : 'Rakan sampai di titik semak');
  }
}
class TeamDoor extends ExitDoor {   // the server ends the level when both players stand here (after both machines)
  update() {
    const s = this.s, P = s.player, now = s.time.now, here = !P.dead && Math.abs(P.b.center.x - this.x) < 36 && Math.abs(P.b.bottom - this.y) < 20;
    if (!here || s.done || now < (this.toldAt || 0)) return; this.toldAt = now + 3500;
    s.registry.set('toast', this.locked ? 'Pintu terkunci: selesaikan lif dan paras air' : s.partnerAtDoor() ? 'Masuk berdua…' : 'Tunggu rakan di pintu');
  }
}

export class CoopScene extends ZonesScene {
  get mapKey() { return 'berdua'; }
  get L() { const a = this.at || SPAWN[net.seat || 1]; return { ...ZLV, w: END, gemTotal: GEMS.length, checkpoints: [], spawn: { x: a.x, y: a.y - 40 } }; }
  init(data) { this.at = data && data.at; this.startState = data && data.state; }

  create(data) {
    super.create({ ...(data || {}), fresh: true });
    this.cfg.deathY = 700;
    this.partner = null; this.sentAt = 0; this.lastSent = '';
    const p = this.player, die = p.die.bind(p);
    p.die = (fell) => { if (!p.dead) net.action({ t: 'RESPAWN' }); die(fell); };   // the server places the seat at the team flag
    this.off = net.on((m) => this.onNet(m)); this.events.once('shutdown', () => { this.off && this.off(); this.chip && this.chip.remove(); });
    this.chip = document.createElement('div'); this.chip.className = 'berdua-chip'; this.chip.setAttribute('role', 'status'); document.body.appendChild(this.chip);
    if (this.startState) this.applyRoom(this.startState, true);
    this.drawChip();
    this.registry.set('toast', `Kamu P${net.seat}. Kerjasama untuk buka jalan!`);
  }

  populate() {
    const { id } = this.lay, P = this.pickups;
    this.bands[0].imgs.forEach(im => im.setTexture(UI.smoothClouds(this)));
    this.fill.setPosition(-480, 448).setSize(960 + 960, 2400);
    this.block(END, -900, 64, 1800);   // Zone 2 is not part of this level
    this.targets = [];                 // no enemies in co-op (they would not be shared between the two screens)
    this.hazards = this.lay.parts.filter(q => q.spikes && q.x1 <= END).map(q => new Spikes(this, q.spikes.x, q.spikes.y, q.spikes.n));
    this.gems = GEMS.map(g => new NetGem(this, g)); P.push(...this.gems);
    this.flags = CHECKPOINTS.filter(c => !c.hidden).map(c => new NetFlag(this, c)); this.cps = this.flags; P.push(...this.flags);
    P.push(this.ladder);
    this.spring = new Spring(this, id.spring.x1 - 40, Y(1)); P.push(this.spring);
    this.machines();
    this.exit = new TeamDoor(this, DOOR.x, DOOR.y, true); P.push(this.exit);
    this.bossGate = null; this.boss = null;
  }

  // The two Zone 1 machines, one lever per player on each.
  machines() {
    const { id } = this.lay, me = net.seat || 1;
    this.solve = {};
    this.gate1 = new LockGate(this, LIFT_GATE.x, LIFT_GATE.gy, LIFT_GATE.rows, 'lock_red');
    this.floor = LIFT.start; const gt = id.gate, fx = gt.x0 + 96, fy = f => Y(1) - 198 + -f * 23;
    this.floors = []; for (let f = LIFT.top; f >= LIFT.bottom; f--) this.floors.push(label(this, fx, fy(f), f ? fmtInt(f) : '0', 18, 2.5));
    label(this, fx + 52, fy(LIFT.key), 'kunci', 16, 2.5).setColor('#ffd36b');
    this.car = label(this, fx - 26, fy(0), '▶', 18, 2.5).setColor('#ffd36b');
    this.showFloor = (quiet) => { this.floors.forEach((t, i) => { const on = LIFT.top - i === this.floor; t.setColor(on ? '#ffd36b' : '#ffffff').setScale(on ? 1.3 : 1); }); this.tweens.add({ targets: this.car, y: fy(this.floor), duration: quiet || RM() ? 0 : 300, ease: 'Quad.easeOut' }); };
    const lev = this.levers = {};
    for (const [k, lv] of Object.entries(LEVERS)) {
      const mine = lv.seat === me;
      lev[k] = new Lever(this, lv.x, lv.gy, `${lv.text} · P${lv.seat}`, () => {
        if (!mine) { this.registry.set('toast', `Tuil ${lv.text} milik P${lv.seat}: minta rakan tarik`); return; }
        net.action({ t: 'STATION_ACT', station: k });
      });
      lev[k].tag.setColor(mine ? '#ffd36b' : '#d8e8ff').setFontSize(20);
    }
    this.gauge = new WaterGauge(this, POOL.x0, POOL.x1, POOL.bank, POOL.start, null); this.pickups.push(this.gauge);
    this.waterPits.push({ x0: POOL.x0, x1: POOL.x1, wy: () => this.gauge.top });
    this.board1 = new Sign(this, id.levers.x0 + 296, Y(2), this.levelText(POOL.start));
    this.solve.gate1 = (quiet) => { if (this.solved.has('gate1')) return; this.solved.add('gate1'); lev.liftD.disable(); lev.liftU.disable(); this.gate1.open(quiet); this.checkOpen(quiet); };
    this.solve.pool = (quiet) => { if (this.solved.has('pool')) return; this.solved.add('pool'); this.gauge.solved = true; if (quiet) this.gauge.snap(); lev.poolU.disable(); lev.poolD.disable(); this.board1.set('0 m ✓'); if (!quiet) this.sfx('magic', 0.6); this.checkOpen(quiet); };
    const who = (k) => (LEVERS[k].seat === me ? 'kamu' : 'rakan');
    const pool = id.pool;
    this.missions = [
      { key: 'gate1', x0: gt.x0 - 32, x1: gt.x1, title: 'Lif lombong · berdua', goal: 'Kunci ada di tingkat −4. Lif bermula di tingkat 0.', ask: 'Turun dan naik bagaimana supaya lif berhenti tepat di −4?', how: `Tuas ▼ turun 3: ${who('liftD')} · tuas ▲ naik 2: ${who('liftU')}`, hint: '0 − 3 − 3 = −6. Dari −6, naik berapa ke −4?', now: () => `Lif di tingkat ${this.floor ? fmtInt(this.floor) : '0'}` },
      { key: 'pool', x0: id.levers.x0, x1: pool.x1, title: 'Paras air · berdua', goal: 'Rakit perlu sama tinggi dengan tebing. Air kini −5 m.', ask: 'Bagaimana nak bawa air tepat ke 0 m?', how: `Tuas +2 m: ${who('poolU')} · tuas −3 m: ${who('poolD')}`, hint: 'Naik 2 empat kali: −5 + 8 = +3. Kemudian?', now: () => `Paras air: ${this.levelText(this.gauge.L)}` },
    ];
    this.missionKey = '';
  }
  checkOpen(quiet) {
    if (!this.solved.has('gate1') || !this.solved.has('pool') || !this.exit.locked) return;
    if (quiet) { this.exit.locked = false; this.exit.spr.setFrame('door_open'); this.exit.top.setFrame('door_open_top'); this.exit.sign.setAlpha(1); }
    else { this.exit.unlock(); this.registry.set('toast', 'Pintu terbuka! Pergi ke pintu berdua'); }
  }

  // ── network ──
  applyMachine(st, quiet) {
    if (st.lift) { this.floor = st.lift.floor; this.showFloor(quiet); this.wrong.gate1 = Math.max(0, st.lift.moves - 3); if (st.lift.solved) this.solve.gate1(quiet); }
    if (st.pool) { this.gauge.L = st.pool.L; if (quiet) this.gauge.snap(); this.board1.set(this.levelText(st.pool.L)); this.wrong.pool = Math.max(0, st.pool.moves - 5); if (st.pool.solved) this.solve.pool(quiet); }
  }
  applyRoom(rs, quiet) {
    const g = rs.game;
    if (g) {
      this.applyMachine(g.machines, quiet);
      for (const [gid, by] of Object.entries(g.gems || {})) this.gems.find(q => q.gid === gid)?.take(by, true);
      this.registry.set('gems', Object.keys(g.gems || {}).length);
      const ci = CHECKPOINTS.findIndex(c => c.id === g.checkpoint);
      CHECKPOINTS.forEach((c, i) => { if (i <= ci) { const f = this.flags.find(q => q.cid === c.id); f && f.raise(0, true); } });
      const cp = CHECKPOINTS[ci]; if (cp) this.checkpoint = { x: cp.x, y: cp.y - 50 };
      if (g.completed && !this.done) this.complete();
    }
    for (const p of rs.players || []) if (p.seat !== net.seat) this.partnerState(p);
    if (!(rs.players || []).some(p => p.seat !== net.seat) && this.partner) this.partner.gone = true;
    this.drawChip();
  }
  onNet(m) {
    switch (m.t) {
      case 'ROOM_STATE': this.applyRoom(m); break;
      case 'PLAYER_MOVED':
        if (m.seat === net.seat) { if (m.correction) this.placeLocal(m.x, m.y); }
        else this.partnerMove(m);
        break;
      case 'PLAYER_RESPAWNED': if (m.seat === net.seat) { if (!this.player.dead) this.placeLocal(m.x, m.y); } else this.partnerMove({ ...m, snap: true }); break;
      case 'STATION_RESULT': {
        const lv = this.levers[m.station]; if (lv && m.seat !== net.seat) { lv.flip = !lv.flip; lv.spr.setFrame(lv.flip ? 'lever_right' : 'lever_left'); this.sfx('select', 0.4); }
        this.applyMachine({ [m.machine]: m.state }, false);
        this.registry.set('toast', (m.seat === net.seat ? '' : 'Rakan: ') + m.text); break;
      }
      case 'COIN_TAKEN': { this.gems.find(q => q.gid === m.id)?.take(m.seat, false); this.registry.set('gems', m.total); break; }
      case 'CHECKPOINT': { const f = this.flags.find(q => q.cid === m.id); f && f.raise(m.seat, false); this.checkpoint = { x: m.x, y: m.y - 50 }; break; }
      case 'LEVEL_COMPLETE': this.complete(); break;
      case 'PLAYER_LEFT': if (m.seat !== net.seat) { this.registry.set('toast', m.reason === 'leave' || m.reason === 'expired' ? 'Rakan keluar dari bilik' : 'Rakan terputus… menunggu'); if (this.partner) this.partner.gone = m.reason === 'leave' || m.reason === 'expired'; } this.drawChip(); break;
      case 'PLAYER_JOINED': if (m.seat !== net.seat) { this.registry.set('toast', m.rejoined ? 'Rakan kembali!' : 'Rakan masuk!'); if (this.partner) this.partner.gone = false; } break;
      case 'ERROR':
        if (m.code === 'NOT_YOUR_LEVER') this.registry.set('toast', 'Tuil itu milik rakan kamu');
        else if (m.code === 'TOO_FAR') this.registry.set('toast', 'Dekati tuil dulu');
        break;
      case '_STATUS': this.drawChip(); if (m.status === 'refused') this.registry.set('toast', 'Bilik ditutup'); break;
    }
  }
  placeLocal(x, feet) { const b = this.player.b; b.reset(x, feet - b.height / 2); b.setVelocity(0, 0); }
  partnerState(p) { this.partnerMove({ seat: p.seat, x: p.x, y: p.y, snap: !this.partner, look: p.look }); if (this.partner) this.partner.connected = p.connected !== false; }
  partnerMove(m) {
    if (!this.partner) {
      const look = m.look || 'green', spr = this.add.sprite(m.x, m.y, 'chars', `character_${look}_idle`).setOrigin(0.5, 1).setScale(R).setDepth(19);
      const tag = this.add.text(m.x, m.y - 92, `P${m.seat}`, { fontFamily: '"Bitter", "Nunito Sans", system-ui, sans-serif', fontSize: '18px', fontStyle: '800', color: '#fff', backgroundColor: m.seat === 1 ? '#2e7d12' : '#c2185b', padding: { x: 6, y: 2 }, resolution: 2 }).setOrigin(0.5, 1).setDepth(19);
      this.partner = { seat: m.seat, look, spr, tag, x: m.x, y: m.y, tx: m.x, ty: m.y, vx: 0, vy: 0, grounded: true, connected: true, gone: false, face: 1 };
    }
    const q = this.partner; if (m.look && m.look !== q.look) q.look = m.look;
    q.tx = m.x; q.ty = m.y; if (m.vx !== undefined) q.vx = m.vx; if (m.vy !== undefined) q.vy = m.vy; if (m.grounded !== undefined) q.grounded = m.grounded;
    if (m.snap || Math.hypot(q.tx - q.x, q.ty - q.y) > 360) { q.x = q.tx; q.y = q.ty; }
  }
  partnerAtDoor() { const q = this.partner; return !!q && !q.gone && Math.abs(q.x - DOOR.x) < 48 && Math.abs(q.y - DOOR.y) < 24; }
  drawPartner(now, dt) {
    const q = this.partner; if (!q) return;
    const k = 1 - Math.pow(0.0001, Math.min(dt, 50) / 1000 * 3); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k;
    if (Math.abs(q.vx) > 20) q.face = Math.sign(q.vx);
    const f = !q.grounded ? 'jump' : Math.abs(q.vx) > 30 ? (Math.floor(now / 130) % 2 ? 'walk_b' : 'walk_a') : 'idle';
    q.spr.setFrame(`character_${q.look}_${f}`).setPosition(q.x, q.y + 1).setFlipX(q.face < 0).setAlpha(q.gone ? 0 : q.connected ? 1 : 0.45);
    q.tag.setPosition(q.x, q.y - 92).setAlpha(q.gone ? 0 : 1);
  }
  drawChip() {
    if (!this.chip) return; const q = this.partner;
    const mate = !q || q.gone ? 'menunggu rakan' : q.connected === false ? 'rakan terputus' : `rakan P${q.seat}`;
    const st = net.status === 'connected' ? '' : net.status === 'connecting' || net.status === 'lost' || net.status === 'disconnected' ? ' · menyambung semula…' : '';
    this.chip.textContent = `Bilik ${net.room || '–'} · P${net.seat || '?'} · ${mate}${st}`;
    this.chip.dataset.state = st ? 'warn' : 'ok';
  }

  update(t, dt) {
    super.update(t, dt);
    const now = this.time.now, p = this.player, b = p.b;
    this.drawPartner(now, dt);
    if (!p.dead && !this.paused && now - this.sentAt >= SEND_MS && net.seat) {
      this.sentAt = now;
      const grounded = b.blocked.down || b.touching.down, climbing = !!(this.ladder && this.ladder.on);
      const k = `${b.center.x.toFixed(1)},${b.bottom.toFixed(1)}`;
      if (k !== this.lastSent || now - (this.idleSent || 0) > 1000) { this.lastSent = k; this.idleSent = now; net.move(b.center.x, b.bottom, b.velocity.x, b.velocity.y, grounded, climbing, now); }
    }
  }

  // Leaving or restarting goes back to the room screen; the solo save is never touched.
  restartRun() { this.leaveRoom(); }
  leavePause(kind) { if (!this.paused || this.leaving) return; this.leaving = true; this.unpauseClock(); this.leaveRoom(); }
  leaveRoom() { window.TOUCH_SHOW && window.TOUCH_SHOW(false); this.scene.stop('HUD'); this.scene.start('Title', { left: true }); }
  extendRecord(rec) { rec.runes = null; rec.puzzles = ['gate1', 'pool'].filter(n => this.solved.has(n)).length; rec.puzzlesTotal = 2; rec.foes = undefined; rec.foesTotal = undefined; rec.secret = undefined; rec.coop = true; }
  runProgress() { return true; }
}
