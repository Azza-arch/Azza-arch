// Ported from zip src/enemies/GroveGuardian.js. Changes: ES module; the pre-fight question goes through the injected item picker
// (Hooks.items.pickBoss) and Ask instead of the zip's fixed item G2 and Learn.
import { R, BAKE, PS } from '../../config.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../../runtime/hooks.js';
// THE GROVE GUARDIAN — three-phase boss. Logic is a plain state machine; presentation helpers sit at the bottom.
// States: DORMANT -> INTRO -> IDLE -> TELEGRAPH -> EXECUTE -> RECOVERY -> EXPOSE -> (PHASE_TRANSITION) -> IDLE ... -> DEFEATED
// Only the core is vulnerable, and only during EXPOSE. Each exposure can take at most GG.cap damage, so every phase needs its own opening.
export const GG = {
  hp: 18, p2: 12, p3: 6, cap: 3,
  intro: 1800, trans: 1600,
  idle: [1100, 1000, 800],               // by phase 1..3
  tele: { slam: 1200, roots: 1500, combo: 1100 },
  telP3: { slam: 1000, roots: 1300, combo: 1000 },
  expose: [3400, 3000, 2600],
  recover: 350, slamExec: 320, rootExec: 650, comboExec: 1250,
  waveSpeed: 250, waveW: 46, waveH: 46, wallX: 11015, floorL: 10250
};
export class GroveGuardian {
  constructor(s, cx, gy, gate) {
    Object.assign(this, { s, cx, gy, gate, dx: cx - 11110, hp: GG.hp, state: 'DORMANT', stateAt: 0, phase: 1, engaged: false, defeated: false, exposed: false, pending: 0, flag2: false, flag3: false,
      winDmg: 0, waves: [], patches: [], decor: [], atk: null, seq: 0, comboWave2: false, lastDraw: 0 });
    this.coreX = cx - 95; this.coreY = gy - 95;
    this.body = s.add.sprite(cx, gy, 'enemies', 'block_idle').setOrigin(0.5, 1).setScale(R * 3.4).setDepth(14).setTint(0x7d9f57);
    this.halo = s.add.image(this.coreX, this.coreY, 'p_star_01_' + BAKE).setScale(PS * 2.4).setTint(0x7dffb0).setBlendMode('ADD').setDepth(15).setAlpha(0.35);
    this.core = s.add.image(this.coreX, this.coreY, 'tiles', 'gem_green').setScale(R * 2.0).setDepth(16);
    this.cage = s.add.container(this.coreX, this.coreY, [s.add.image(0, 0, 'tiles', 'lock_yellow').setScale(R * 1.5)]).setDepth(17);   // Kenney lock tile shields the core until it is exposed
    this.lane = s.add.image((GG.wallX + this.dx) - 10, gy - 26, 'enemies', 'saw_rest').setScale(R * 0.8).setDepth(15).setAlpha(0);   // ghost of the incoming saw = slam telegraph
    this.rect_ = new Phaser.Geom.Rectangle(this.coreX - 46, gy - 150, 92, 112);
    s.targets.push(this);
    this.setPose(); this.body.setScale(R * 3.4, R * 2.2); this.core.setVisible(false); this.halo.setVisible(false); this.cage.setVisible(false);
  }
  get dead() { return !this.engaged || this.defeated; }
  rect() { return this.rect_; }
  go(st, now) { this.state = st; this.stateAt = now; }
  publish() { this.s.registry.set('boss', this.engaged ? { hp: this.hp, max: GG.hp, phase: this.phase, exposed: this.exposed, name: 'GROVE GUARDIAN' } : null); }

  start(now) {
    const s = this.s; this.engaged = true; this.defeated = false; this.hp = GG.hp; this.phase = 1; this.flag2 = this.flag3 = false; this.pending = 0; this.seq = 0;
    this.gate.close(); const c = s.cameras.main; c.setBounds(10270 + this.dx, s.cfg.top, 960, s.cfg.h); s.setZoomK && s.setZoomK(1);   // M3: the whole arena in view
    this.core.setVisible(true); this.halo.setVisible(true); this.cage.setVisible(true).setAlpha(1).setScale(1);
    s.sfx('disappear', 0.7); s.shake(0.012, 900); s.fx.dust.explode(14, this.cx - 80, this.gy - 4); s.fx.debris.explode(10, this.cx - 80, this.gy - 4);
    s.tweens.add({ targets: this.body, scaleY: R * 3.4, duration: GG.intro - 300, ease: 'Back.easeOut' });
    s.registry.set('toast', 'PENJAGA LOST GROVE'); this.go('INTRO', now); this.publish();
  }
  reset() {   // player died / level restarted: back to a clean dormant state, nothing left running
    const s = this.s; this.engaged = false; this.defeated = false; this.exposed = false; this.state = 'DORMANT'; this.hp = GG.hp; this.phase = 1; this.pending = 0; this.flag2 = this.flag3 = false;
    this.waves.forEach(w => w.spr.destroy()); this.waves = []; this.patches.forEach(p => p.destroy()); this.patches = []; this.decor.forEach(d => d.destroy()); this.decor = [];
    s.tweens.killTweensOf(this.body); s.tweens.killTweensOf(this.cage); this.lane.setAlpha(0);
    this.body.y = this.gy; this.core.setVisible(false); this.halo.setVisible(false); this.cage.setVisible(false); this.body.setScale(R * 3.4, R * 2.2).setTint(0x7d9f57);
    this.gate.open(true); s.cameras.main.setBounds(0, s.cfg.top, s.cfg.w, s.cfg.h); s.setZoomK && s.setZoomK(1.4); this.publish();
  }

  update(now, dt) {
    const s = this.s, P = s.player, t = now - this.stateAt;
    if (!this.engaged) { if (!this.defeated && !P.dead && this.gate.isOpen && P.b.center.x > 10420 + this.dx && !Ask.busy) Ask.ask(this.s, Hooks.items.pickBoss(), () => this.start(this.s.time.now), { label: 'Soalan Penjaga' }); return; }
    if (this.defeated) { this.draw(now); return; }
    if (P.dead) { this.reset(); return; }
    this.updateWaves(now, dt); this.updatePatches(now);
    switch (this.state) {
      case 'INTRO': this.rumble(now, 3); if (t >= GG.intro) this.go('IDLE', now); break;
      case 'IDLE': if (t >= GG.idle[this.phase - 1]) this.chooseAttack(now); break;
      case 'TELEGRAPH': this.telegraph(now, t); if (t >= this.teleDur()) this.execute(now); break;
      case 'EXECUTE': this.exec(now, t); break;
      case 'RECOVERY': this.body.y = Phaser.Math.Linear(this.body.y, this.gy, 0.3); if (t >= GG.recover) this.beginExpose(now); break;
      case 'EXPOSE': if (t >= this.exposeDur) this.endExpose(now); break;
      case 'PHASE_TRANSITION': this.rumble(now, 4); if (t >= GG.trans) { this.go('IDLE', now); } break;
      case 'DEFEATED': break;
    }
    this.draw(now);
  }
  teleDur() { return (this.phase === 3 ? GG.telP3 : GG.tele)[this.atk]; }
  chooseAttack(now) {
    const P = this.s.player;
    const order = this.phase === 1 ? ['slam'] : this.phase === 2 ? ['roots', 'slam', 'roots', 'slam'] : ['slam', 'roots', 'slam', 'combo'];
    this.atk = order[this.seq++ % order.length]; this.go('TELEGRAPH', now);
    if (this.atk !== 'slam') this.planRoots(P);
    this.s.sfx('bump', 0.4);
  }
  planRoots(P) {   // positions are locked at the start of the telegraph, so a moving player can always step away
    this.patches.forEach(p => p.destroy()); this.patches = [];
    const px = Phaser.Math.Clamp(P.b.center.x, (GG.floorL + this.dx) + 40, (GG.wallX + this.dx) - 60), xs = this.phase === 3 ? [px, px - 280] : [px];   // one thorn patch in phase 2, two (well apart) in phase 3: always an obvious safe side
    xs.forEach(x => { x = Phaser.Math.Clamp(x, (GG.floorL + this.dx) + 40, (GG.wallX + this.dx) - 60); const r = this.s.add.container(x, this.gy, [-40, 40].map(dx => this.s.add.image(dx, 0, 'tiles', 'spikes').setOrigin(0.5, 1).setScale(R * 1.25).setTint(0xff7a5a))).setDepth(6).setAlpha(0.5).setScale(1, 0.12); r.active_ = false; r.cx_ = x; this.patches.push(r); });
  }
  telegraph(now, t) {
    const k = t / this.teleDur(), pulse = 0.18 + 0.22 * Math.abs(Math.sin(t * 0.018));
    this.body.y = this.gy - 18 * Math.min(1, k * 1.4);   // the Guardian rears up before it strikes
    if (this.atk !== 'roots') this.lane.setAlpha(0.35 + 0.45 * Math.abs(Math.sin(t * 0.018))).setFrame(Math.floor(t / 70) % 2 ? 'saw_a' : 'saw_b');
    this.patches.forEach(p => p.setAlpha(0.45 + 0.45 * Math.abs(Math.sin(t * 0.02))).setScale(1, 0.12 + 0.1 * k));
    this.body.setTint(Math.floor(t / 90) % 2 ? 0xffb09a : 0x7d9f57);
  }
  execute(now) {
    const s = this.s; this.lane.setAlpha(0); this.body.setTint(0x7d9f57); this.go('EXECUTE', now); this.comboWave2 = false;
    this.body.y = this.gy; s.tweens.add({ targets: this.body, scaleY: R * 3.0, yoyo: true, duration: 110 });
    if (this.atk !== 'roots') this.spawnWave(now);
    if (this.atk !== 'slam') this.patches.forEach(p => { p.active_ = true; p.list.forEach(im => im.clearTint()); p.setAlpha(1); p.born_ = now; s.sfx('bump', 0.5); s.fx.debris.explode(5, p.cx_, this.gy - 6); });
    s.shake(0.012, 220); s.sfx('bump', 0.8); s.fx.dust.explode(10, this.cx - 90, this.gy - 4);
  }
  exec(now, t) {
    const dur = this.atk === 'slam' ? GG.slamExec : this.atk === 'roots' ? GG.rootExec : GG.comboExec;
    if (this.atk === 'combo' && !this.comboWave2 && t > 800) { this.comboWave2 = true; this.spawnWave(now); this.s.shake(0.008, 140); }
    if (t >= dur) { this.patches.forEach(p => { p.active_ = false; p.setScale(1, 0.05).setAlpha(0.4); this.s.time.delayedCall(220, () => p.destroy()); }); this.patches = []; this.go('RECOVERY', now); }
  }
  spawnWave(now) {
    const spr = this.s.add.sprite((GG.wallX + this.dx) - 10, this.gy - GG.waveH / 2 - 3, 'enemies', 'saw_a').setScale(R * 0.8).setDepth(15);
    this.waves.push({ spr, hit: false });
  }
  updateWaves(now, dtMs) {
    const dt = Math.min(dtMs, 34) / 1000, P = this.s.player;
    this.waves = this.waves.filter(w => {
      w.spr.x -= GG.waveSpeed * dt; w.spr.setFrame(Math.floor(now / 70) % 2 ? 'saw_a' : 'saw_b'); w.spr.y = this.gy - GG.waveH / 2 - 3;
      if (!w.hit && !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(w.spr.getBounds(), P.b)) { w.hit = true; P.hurt(-1, 1, 320); }
      if (w.spr.x < (GG.floorL + this.dx) - 40) { w.spr.destroy(); return false; } return true;
    });
  }
  updatePatches(now) {
    const P = this.s.player;
    this.patches.forEach(p => { if (p.active_) p.setScale(1, Math.min(1, 0.12 + 0.88 * (now - p.born_) / 140)); if (p.active_ && !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(p.getBounds(), P.b)) P.hurt(Math.sign(P.b.center.x - p.cx_) || 1, 1, 320); });
  }
  beginExpose(now) {
    this.exposed = true; this.winDmg = 0; this.exposeDur = GG.expose[this.phase - 1]; this.go('EXPOSE', now); const s = this.s;
    s.tweens.add({ targets: this.cage, alpha: 0, scale: 1.5, duration: 260 }); s.fx.ring.emitParticleAt(this.coreX, this.coreY); s.sfx('magic', 0.5); this.publish();
  }
  endExpose(now) {
    this.exposed = false; const s = this.s; s.tweens.killTweensOf(this.cage); this.cage.setScale(0.7).setAlpha(0); s.tweens.add({ targets: this.cage, alpha: 1, scale: 1, duration: 220 });
    if (this.pending) { this.phase = this.pending; this.pending = 0; this.transition(now); } else this.go('IDLE', now); this.publish();
  }
  transition(now) {
    const s = this.s; this.go('PHASE_TRANSITION', now); this.waves.forEach(w => w.spr.destroy()); this.waves = []; this.seq = 0;
    s.shake(0.014, 900); s.sfx('disappear', 0.7); s.cameras.main.flash(260, 255, 160, 60, true); s.registry.set('toast', this.phase === 2 ? 'Hutan semakin rosak…' : 'JANTUNG HUTAN');
    const n = this.phase === 2 ? 4 : 4, base = this.phase === 2 ? 0 : 4;
    for (let i = 0; i < n; i++) { const x = (GG.floorL + this.dx) + 70 + (base + i) * 58 + (i % 2) * 130, d = s.add.image(x, this.gy, 'tiles', 'bush').setOrigin(0.5, 1).setScale(R * 0.2).setDepth(2); s.tweens.add({ targets: d, scale: R * 0.9, duration: 700 }); this.decor.push(d); }
    this.body.setTint(this.phase === 3 ? 0xd9835a : 0x9bb34a); this.halo.setTint(this.phase === 3 ? 0xffd27d : 0xa8ff7d);
  }
  hit(dmg, dirX, kind) {
    const s = this.s, now = s.time.now; if (this.dead) return;
    if (!this.exposed) { s.fx.sparks.explode(4, this.coreX, this.coreY); s.sfx('bump', 0.35); s.tweens.add({ targets: this.cage, scale: 1.08, yoyo: true, duration: 70 }); return; }
    dmg = Math.min(dmg, GG.cap - this.winDmg); if (dmg <= 0) return; this.winDmg += dmg; this.hp -= dmg;
    s.fx.sparks.explode(10, this.coreX, this.coreY); s.fx.stars.explode(5, this.coreX, this.coreY); s.sfx('hurt', 0.6); s.shake(0.008, 120); s.hitstop(kind === 'melee' ? 70 : 35);
    this.core.setTintFill(0xffffff); s.time.delayedCall(80, () => this.core.clearTint());
    if (this.hp <= GG.p2 && !this.flag2) { this.flag2 = true; this.pending = 2; }
    if (this.hp <= GG.p3 && !this.flag3) { this.flag3 = true; this.pending = 3; }
    if (this.hp <= 0) { this.hp = 0; this.publish(); return this.defeat(now); }
    if (this.winDmg >= GG.cap) { this.exposeDur = Math.min(this.exposeDur, now - this.stateAt + 450); s.registry.set('toast', 'Teras tersentak'); }
    this.publish();
  }
  defeat(now) {
    if (this.defeated) return; this.defeated = true; this.exposed = false; this.state = 'DEFEATED'; this.waves.forEach(w => w.spr.destroy()); this.waves = []; this.patches.forEach(p => p.destroy()); this.patches = [];
    this.lane.setAlpha(0); this.body.setTint(0x7d9f57); this.body.y = this.gy; this.cage.setAlpha(0); this.s.registry.set('boss', null); this.s.guardianRestored(this);
  }
  setPose() { this.body.setPosition(this.cx, this.gy); }
  rumble(now, a) { this.body.x = this.cx + Math.sin(now * 0.12) * a; }
  draw(now) {
    const p = Math.sin(now * (this.exposed ? 0.012 : 0.004));
    this.halo.setAlpha(this.exposed ? 0.7 + 0.25 * p : 0.18).setScale(PS * (this.exposed ? 2.8 + 0.4 * p : 2.0));
    this.core.setScale(R * (2.0 + (this.exposed ? 0.18 * p : 0)));
    if (this.state !== 'INTRO' && this.state !== 'PHASE_TRANSITION') this.body.x = this.cx;
  }
}
