// The world boss (Bos Dunia) at the end of each world's level 8: an arena on the level's last ground, its gate shut behind the
// player and its exit door locked until the boss is beaten. One plain state machine for all five worlds; each world only
// changes the Kenney enemy it is made of, its name and what it drops.
//   DORMANT -> (player walks into the arena) INTRO -> ATTACK ... -> DIZZY -> (hit it) a question of the world's skill as answer
//   blocks over the arena floor (runtime/scenes/answers.js; the boss stays dizzy until it is answered)
//   -> right: the boss loses a heart (three hearts) -> ATTACK again, a little faster; wrong: no harm done, ATTACK again
// Attacks: 'wave' (a saw rolls along the floor from the boss: jump it) and 'rain' (three marks on the floor, then things drop
// on them: step off the marks). While it is dizzy (stars round its head) it does no harm and waits to be hit.
import { R } from '../../config.js';
import { Ask } from '../../learn/ask.js';
import { Hooks } from '../hooks.js';
import { LockGate } from '../../world/zones/mechanics.js';
import { RM } from '../motion.js';
import { ZOOM } from './grove.js';
import { AnswerBlocks, choices } from './answers.js';
import { KATAK, katakMove, hopTo, snowMound } from './boss-moves.js';

export const BOSSES = [
  { name: 'RAJA SIPUT', walk: ['snail_walk_a', 'snail_walk_b'], dizzy: 'snail_shell', dz: 0.62, k: 2.4, drop: 'rock', fly: false },
  { name: 'KUMBANG GERGASI', walk: ['ladybug_walk_a', 'ladybug_walk_b'], dizzy: 'ladybug_rest', dz: 0.66, k: 2.4, drop: 'bridge_logs', fly: false },
  { name: 'RATU LEBAH', walk: ['bee_a', 'bee_b'], dizzy: 'bee_rest', dz: 0.72, k: 2.2, drop: 'rock', fly: true },
  { name: 'CACING PASIR', walk: ['worm_ring_move_a', 'worm_ring_move_b'], dizzy: 'worm_ring_rest', dz: 0.5, k: 3.0, drop: 'rock', fly: false },
  { name: 'PENJAGA TAKHTA', walk: ['slime_spike_walk_a', 'slime_spike_walk_b'], dizzy: 'slime_spike_flat', dz: 0.55, k: 2.6, drop: 'fireball', fly: false },
  { name: 'KATAK SALJI', walk: ['frog_idle', 'frog_jump'], dizzy: 'frog_rest', dz: 0.6, k: 2.6, drop: 'rock', fly: false, moves: KATAK },   // Dunia 6 (T2): leaps at the player (boss-moves.js)
  { name: 'GERGAJI BESI', walk: ['saw_a', 'saw_b'], dizzy: 'saw_rest', dz: 0.6, k: 2.4, drop: 'bridge_logs', fly: false },   // Dunia 7 (T2)
  { name: 'LALAT BUKIT', walk: ['fly_a', 'fly_b'], dizzy: 'fly_rest', dz: 0.72, k: 2.4, drop: 'rock', fly: true },   // Dunia 8 (T2)
  { name: 'TIKUS PECUT', walk: ['mouse_walk_a', 'mouse_walk_b'], dizzy: 'mouse_rest', dz: 0.6, k: 2.6, drop: 'rock', fly: false },   // Dunia 9 (T2)
  { name: 'KOTAK DATA', walk: ['slime_block_walk_a', 'slime_block_walk_b'], dizzy: 'slime_block_rest', dz: 0.6, k: 2.4, drop: 'rock', fly: false },   // Dunia 10 (T2)
  { name: 'RAJA KUASA', walk: ['slime_fire_walk_a', 'slime_fire_walk_b'], dizzy: 'slime_fire_flat', dz: 0.55, k: 2.6, drop: 'fireball', fly: false },   // Dunia 11 (T3)
  { name: 'RAKSASA HUTANG', walk: ['slime_normal_walk_a', 'slime_normal_walk_b'], dizzy: 'slime_normal_flat', dz: 0.55, k: 2.8, drop: 'rock', fly: false },   // Dunia 12 (T3)
  { name: 'TERITIP MENARA', walk: ['barnacle_attack_a', 'barnacle_attack_b'], dizzy: 'barnacle_attack_rest', dz: 0.6, k: 2.4, drop: 'rock', fly: false },   // Dunia 13 (T3)
];
export const BOS = { hp: 3, intro: 1400, dizzy: 6500, idle: [1100, 850, 650], attacks: [2, 3, 3], waveSpeed: [240, 290, 330], rainWarn: [1000, 850, 750] };

export class WorldBoss {
  constructor(s, t, exit) {
    const part = t.part, gy = t.gy, cfg = BOSSES[s.world] || BOSSES[0];
    Object.assign(this, { s, cfg, exit, gy, x0: part.x0, x1: part.x1, hp: BOS.hp, state: 'DORMANT', at: 0, round: 0, left: 0, engaged: false, defeated: false, asking: false, saws: [], drops: [], waves: [], mv: [], moving: false });
    this.home = part.x0 + 700; this.by = cfg.fly ? gy - 170 : gy;   // where it stands (or hovers), the exit door is right of it
    this.gate = new LockGate(s, part.x0 + 128, gy, 4, 'lock_red'); this.gate.open(true);
    this.spr = s.add.sprite(this.home, this.by, 'enemies', cfg.walk[0]).setOrigin(0.5, 1).setScale(R * cfg.k).setDepth(14);
    this.stars = [0, 1, 2].map(() => s.add.image(0, 0, 'tiles', 'star').setScale(R * 0.45).setDepth(15).setVisible(false));
    this.tag = s.add.text(this.home, this.by - 190, 'Pukul!', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '26px', fontStyle: '800', color: '#ffd36b', stroke: '#3a2b2b', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setDepth(16).setVisible(false);
    exit.locked = true; exit.spr.setFrame('door_closed'); exit.top.setFrame('door_closed_top'); exit.sign.setAlpha(0.45);
    s.targets.push(this);
  }
  get dead() { return !this.engaged || this.defeated || this.asking; }
  get dizzy() { return this.state === 'DIZZY'; }
  rect() { const b = this.spr.getBounds(); return new Phaser.Geom.Rectangle(b.x + b.width * 0.15, b.y + b.height * 0.2, b.width * 0.7, b.height * 0.8); }
  go(st) { this.state = st; this.at = this.s.time.now; }
  publish() { this.s.registry.set('boss', this.engaged && !this.defeated ? { hp: this.hp, max: BOS.hp, phase: this.round + 1, exposed: this.dizzy, name: this.cfg.name,
    hint: this.asking ? '' : this.dizzy ? (this.cfg.moves ? this.cfg.moves.stuckHint : 'Pukul bos dan jawab soalan!') : this.cfg.moves ? this.cfg.moves.hint : 'Elak serangan sampai bos pening.' } : null); }

  start() {
    const s = this.s; this.engaged = true; this.hp = BOS.hp; this.round = 0; this.gate.close();
    s.cameras.main.setBounds(this.x0 + 64, s.cfg.top, Math.max(960, this.x1 - this.x0 - 64), s.cfg.h); s.setZoomK(1);
    s.registry.set('toast', this.cfg.name); s.sfx('disappear', 0.6); s.shake(0.01, 600); this.go('INTRO'); this.publish();
  }
  reset() {   // the player fell: everything back as it was before the fight
    const s = this.s; this.engaged = false; this.asking = false; this.state = 'DORMANT'; this.hp = BOS.hp; this.round = 0; this.clear();
    this.gate.open(true); this.calm(); s.tweens.killTweensOf(this.spr); this.spr.setPosition(this.home, this.by).setAngle(0);
    s.cameras.main.setBounds(0, s.cfg.top, s.cfg.w, s.cfg.h); s.setZoomK(ZOOM); this.publish();
  }
  clear() { if (this.answers) { this.answers.destroy(); this.answers = null; } this.s.missions = this.s.missions.filter(m => m.key !== 'bos'); this.saws.forEach(w => w.spr.destroy()); this.saws = []; this.drops.forEach(d => { d.mark.destroy(); d.spr && d.spr.destroy(); }); this.drops = []; this.waves.forEach(w => w.spr.destroy()); this.waves = []; if (this.mv) this.stopMove(); }
  calm() { this.stars.forEach(st => st.setVisible(false)); this.tag.setVisible(false); this.spr.clearTint(); if (this.mound) { this.mound.destroy(); this.mound = null; } }

  update(now, dtMs) {
    const s = this.s, P = s.player, t = now - this.at, dt = Math.min(dtMs, 34) / 1000;
    if (this.defeated) return;
    if (!this.engaged) { if (!P.dead && P.b.center.x > this.x0 + 260) this.start(); this.pose(now); return; }
    if (P.dead) { this.reset(); return; }
    this.updateSaws(dt, now); this.updateDrops(now); this.updateWaves(dt);
    const ph = Math.min(this.round, 2);
    switch (this.state) {
      case 'INTRO': if (t > BOS.intro) { this.left = this.attacksIn(ph); this.go('IDLE'); } break;
      case 'IDLE': if (t > BOS.idle[ph]) { if (this.left-- > 0) this.attack(ph); else this.getDizzy(); } break;
      case 'ATTACK': if (t > 700) this.go('IDLE'); break;
      case 'MOVE': if (t > 9000) { this.stopMove(); this.go('IDLE'); } break;   // a body move runs on its own timers (boss-moves.js); this is only a safety net
      case 'DIZZY': this.spinStars(now); if (t > BOS.dizzy && !this.asking) { this.calm(); this.left = this.attacksIn(ph); this.go('IDLE'); this.publish(); } break;
      default: break;
    }
    if (!this.dizzy && this.state !== 'INTRO' && Phaser.Geom.Intersects.RectangleToRectangle(this.rect(), P.b)) P.hurt(Math.sign(P.b.center.x - this.spr.x) || -1, 1, 380);
    if (this.dizzy && !this.asking && Phaser.Geom.Intersects.RectangleToRectangle(this.rect(), P.b)) this.hit(1, 0, 'touch');   // walking into it works as a hit
    this.pose(now);
  }
  pose(now) {   // walk frames while it fights, its dizzy frame while dizzy; a flyer bobs
    const c = this.cfg; if (this.moving) return;   // a body move sets its own frames
    if (this.dizzy) { this.spr.setFrame(c.dizzy); this.spr.y = c.fly ? this.gy : this.by; return; }
    this.spr.setFrame(c.walk[Math.floor(now / (this.engaged ? 140 : 320)) % 2]);
    if (c.fly) this.spr.y = this.by + Math.sin(now * 0.004) * 14;
  }
  /** A body-move boss gets angrier each phase: a roar (shake, pulse, its phase tint) and a toast after the 'Betul!' one. */
  enrage(ph) {
    const s = this.s, k = R * this.cfg.k, msg = this.cfg.moves.angry[ph]; if (!msg) return;
    s.time.delayedCall(900, () => {
      if (this.defeated || !this.engaged) return;
      this.spr.setTint(this.cfg.moves.tint[ph]); s.registry.set('toast', msg); s.sfx('magic', 0.5); if (!RM()) s.shake(0.01, 400);
      s.tweens.add({ targets: this.spr, scaleX: k * 1.15, scaleY: k * 1.15, duration: 160, yoyo: true, repeat: 1 });
    });
  }
  attacksIn(ph) { return this.cfg.moves ? this.cfg.moves.phases[ph].length : BOS.attacks[ph]; }
  /** A body move (boss-moves.js): the boss itself leaps or falls; after the round's last move it is stuck (dizzy) where it landed. */
  move(ph) {
    const list = this.cfg.moves.phases[ph], name = list[list.length - 1 - this.left];
    this.go('MOVE'); this.moving = true; this.tint = this.cfg.moves.tint[ph] || null;
    katakMove(this, name, () => {
      this.moving = false; this.mv = [];
      if (ph === 2 && name === 'leapBig') this.rain(ph);   // the last phase adds falling ice to the big leap
      if (this.left <= 0) this.getDizzy(); else this.go('IDLE');
    });
  }
  stopMove() {
    this.mv.forEach(x => { try { if (x.stop) x.stop(); if (x.remove) x.remove(); } catch (e) { /* already gone */ } }); this.mv = []; this.moving = false;
    this.s.tweens.killTweensOf(this.spr); this.spr.setScale(R * this.cfg.k).setY(this.by);
  }
  updateWaves(dt) {   // ice shards from a big landing run along the floor; jump over them
    const P = this.s.player;
    this.waves = this.waves.filter(w => {
      const d = w.v * dt; w.spr.x += w.dir * d; w.left -= d;
      const r = w.spr.getBounds(); r.setTo(r.x + 6, r.y + 8, r.width - 12, r.height - 8);
      if (!w.hit && !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(r, P.b)) { w.hit = true; P.hurt(w.dir, 1, 300); }
      if (w.left <= 0 || w.spr.x < this.x0 + 150 || w.spr.x > this.x1 - 60) { this.s.fx.dust.explode(3, w.spr.x, this.gy - 6); w.spr.destroy(); return false; }
      return true;
    });
  }
  attack(ph) {
    if (this.cfg.moves) { this.move(ph); return; }
    const s = this.s, kind = this.cfg.fly ? (this.left % 2 ? 'rain' : 'wave') : (this.left % 2 ? 'wave' : 'rain'); this.go('ATTACK');
    s.tweens.add({ targets: this.spr, scaleY: R * this.cfg.k * 0.86, yoyo: true, duration: 140 });
    if (kind === 'wave') { const spr = s.add.sprite(this.spr.x - 70, this.gy, 'enemies', 'saw_a').setOrigin(0.5, 1).setScale(R * 0.8).setDepth(13); this.saws.push({ spr, v: BOS.waveSpeed[ph], hit: false }); s.sfx('bump', 0.6); s.shake(0.006, 160); return; }
    this.rain(ph);
  }
  rain(ph) {
    const s = this.s, px = Phaser.Math.Clamp(this.s.player.b.center.x, this.x0 + 240, this.home - 120);
    [px, px - 230, px + 230].filter(x => x > this.x0 + 200 && x < this.home - 90).forEach((x, i) => {
      const mark = s.add.ellipse(x, this.gy - 4, 90, 18, 0x3a2b2b, 0.35).setDepth(2);
      if (!RM()) s.tweens.add({ targets: mark, alpha: { from: 0.2, to: 0.55 }, yoyo: true, repeat: -1, duration: 220 });
      this.drops.push({ x, mark, spr: null, at: s.time.now + BOS.rainWarn[ph] + i * 120, hit: false });
    });
    s.sfx('select', 0.4);
  }
  updateSaws(dt, now) {
    const P = this.s.player;
    this.saws = this.saws.filter(w => {
      w.spr.x -= w.v * dt; w.spr.setFrame(Math.floor(now / 70) % 2 ? 'saw_a' : 'saw_b');
      const r = w.spr.getBounds(); r.setTo(r.x + 8, r.y + 10, r.width - 16, r.height - 10);
      if (!w.hit && !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(r, P.b)) { w.hit = true; P.hurt(-1, 1, 320); }
      if (w.spr.x < this.x0 + 190) { this.s.fx.dust.explode(4, w.spr.x, this.gy - 6); w.spr.destroy(); return false; } return true;
    });
  }
  updateDrops(now) {
    const s = this.s, P = s.player;
    this.drops = this.drops.filter(d => {
      if (!d.spr && now >= d.at) { d.spr = s.add.image(d.x, this.gy - 520, 'tiles', this.cfg.drop).setScale(R * 0.9).setDepth(13); d.vy = 0; }
      if (!d.spr) return true;
      d.vy += 2200 * 0.016; d.spr.y += d.vy * 0.016; d.spr.angle += 6;
      const r = d.spr.getBounds(); if (!d.hit && !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(r, P.b)) { d.hit = true; P.hurt(Math.sign(P.b.center.x - d.x) || 1, 1, 300); }
      if (d.spr.y >= this.gy - 20) { s.fx.dust.explode(6, d.x, this.gy - 6); s.fx.debris.explode(4, d.x, this.gy - 6); s.sfx('bump', 0.4); d.spr.destroy(); d.mark.destroy(); return false; }
      return true;
    });
  }
  getDizzy() {
    const s = this.s; if (this.moving) this.stopMove(); this.go('DIZZY'); if (this.cfg.moves && !this.mound) this.mound = snowMound(this); this.stars.forEach(st => st.setVisible(true)); this.pose(s.time.now); this.tag.setPosition(this.spr.x, this.headY() - 44).setVisible(true);
    if (!RM()) s.tweens.add({ targets: this.tag, scale: { from: 0.9, to: 1.1 }, yoyo: true, repeat: -1, duration: 380 });
    s.registry.set('toast', 'Bos pening! Pukul dia!'); s.sfx('magic', 0.4); this.publish();
  }
  headY() { return this.spr.y - this.spr.displayHeight * this.cfg.dz; }   // the top of the dizzy boss (its frame has empty space above)
  spinStars(now) { const cx = this.spr.x, cy = this.headY() - 14; this.stars.forEach((st, i) => { const a = now * 0.006 + i * 2.09; st.setPosition(cx + Math.cos(a) * 46, cy + Math.sin(a) * 12); }); }
  hit() {
    const s = this.s; if (this.dead) return;
    if (!this.dizzy) { s.fx.sparks.explode(4, this.spr.x, this.spr.y - 60); s.sfx('bump', 0.3); return; }   // it shrugs off hits until it is dizzy
    this.asking = true; this.publish();
    const it = this.item = Hooks.items.pickSkill(s.W.skill);   // kept for the e2e test
    if (choices(it)) {   // answer blocks over the floor between the gate and the boss; the question on the card under the boss bar
      if (this.cfg.moves) { if (this.mound) { this.mound.destroy(); this.mound = null; } hopTo(this, this.x1 - 170); } else s.tweens.add({ targets: this.spr, x: this.x1 - 170, duration: 420, ease: 'Quad.easeOut' });   // knocked back to make room (a body-move boss hops)
      this.tag.setVisible(false); this.answers = new AnswerBlocks(s, it, { key: 'bos', x0: this.x0 + 240, x1: this.x0 + 780, gy: this.gy, onDone: res => { this.answers = null; this.answered(res); } });
      s.missions.push(this.answers.card({ title: 'Soalan Bos', x0: this.x0, x1: this.x1 })); return;
    }
    Ask.ask(s, it, res => this.answered(res), { label: 'Soalan Bos', why: 'Jawab betul untuk melemahkan bos. Ada petunjuk jika perlu.' });
  }
  answered(res) {
    const s = this.s; this.asking = false; if (this.defeated || !this.engaged) return;
    s.missions = s.missions.filter(m => m.key !== 'bos');
    if (res && !res.skipped) { s.quiz.asked++; if (res.ok && res.tries === 1) s.quiz.right++; }
    const ok = !res || res.ok || res.skipped; this.calm(); this.round++;
    if (!this.cfg.moves) s.tweens.add({ targets: this.spr, x: this.home, duration: 600, ease: 'Sine.easeInOut' });   // a body-move boss starts its next round from where it is
    if (ok) {
      this.hp--; s.fx.stars.explode(10, this.spr.x, this.spr.y - 80); s.sfx('hurt', 0.6); s.shake(0.012, 260); s.hitstop(90);
      this.spr.setTintFill(0xffffff); s.time.delayedCall(120, () => this.spr.clearTint());
      if (this.hp <= 0) { this.defeat(); return; }
      s.registry.set('toast', `Betul! Bos tinggal ${this.hp} nyawa.`);
      if (this.cfg.moves) this.enrage(Math.min(this.round, 2));
    } else s.registry.set('toast', 'Belum tepat. Bos bangun semula!');
    this.left = this.attacksIn(Math.min(this.round, 2)); this.go('IDLE'); if (this.cfg.moves) this.at += 1400; this.publish();   // a body-move boss takes a breath (and its roar) first
  }
  defeat() {
    const s = this.s; this.defeated = true; this.state = 'DEFEATED'; this.clear(); this.calm(); s.registry.set('boss', null);
    s.fx.stars.explode(24, this.spr.x, this.spr.y - 80); s.fx.ring.emitParticleAt(this.spr.x, this.spr.y - 80); s.sfx('magic', 0.7);
    s.tweens.add({ targets: this.spr, scale: 0, angle: 200, alpha: 0, duration: 700, ease: 'Back.easeIn', onComplete: () => this.spr.destroy() });
    s.registry.set('toast', `${this.cfg.name} TUMPAS! Pintu keluar terbuka.`); s.solved.add('bos');
    s.time.delayedCall(900, () => { this.exit.unlock(); this.gate.open(false); s.cameras.main.setBounds(0, s.cfg.top, s.cfg.w, s.cfg.h); s.setZoomK(ZOOM); });
  }
}
