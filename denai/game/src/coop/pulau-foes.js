// Ekspedisi Berdua: the creatures (Tahap 2-6) and Tahap 6's twist, the Cacing Gergasi (COOP-PLAN.md §9).
// The rules are in pulau/world.js (shared with the server): where a creature walks is a function of the level's age, and
// the boss's state comes from the server with "ms into this state", so both pages draw the same thing without
// agreeing on a clock. This page only judges its own player: touching a creature, or the boss while it lunges, sends
// you back to your partner (a RESPAWN, like falling in the water). A shot that lands is sent as HIT; the server decides.
import { R } from '../config.js';
import { foeAt, bossPose, bossLine, BOSS, FOE } from './pulau/world.js';
import { RM } from '../runtime/motion.js';
import { net } from './net.js';

const FRAMES = {
  snail: ['snail_walk_a', 'snail_walk_b', 'snail_shell'], slime: ['slime_normal_walk_a', 'slime_normal_walk_b', 'slime_normal_flat'],
  ladybug: ['ladybug_walk_a', 'ladybug_walk_b', 'ladybug_rest'], mouse: ['mouse_walk_a', 'mouse_walk_b', 'mouse_rest'],
};
const NAMES = { snail: 'siput', slime: 'lendir', ladybug: 'kumbang', mouse: 'tikus' };
const SAFE_MS = 1500;   // after coming back, a moment in which nothing can touch you

export class Foes {
  constructor(s) {
    this.s = s; this.base = null;
    this.list = s.geo.foes.map((f) => {
      const spr = s.add.sprite(f.x0, f.y + 2, 'enemies', FRAMES[f.kind][0]).setOrigin(0.5, 1).setScale(R).setDepth(6);
      const o = { f, spr, x: f.x0, until: 0, dead: false };
      o.rect = () => new Phaser.Geom.Rectangle(o.x - 28, f.y - 46, 56, 46);
      o.hit = () => this.hit(o);
      s.targets.push(o);
      return o;
    });
  }
  /** The server's view: the level's age (so the walk lines up) and who is knocked out, for how long. */
  sync(w) {
    if (typeof w.age === 'number') { const b = this.s.time.now - w.age; if (this.base === null || Math.abs(b - this.base) > 160) this.base = b; }
    for (const o of this.list) { const left = w.stun && w.stun[o.f.id]; if (left) this.knock(o, left, true); }
  }
  knock(o, ms, quiet) {
    const until = this.s.time.now + ms;
    if (o.dead) { o.until = Math.max(o.until, until); return; }
    o.dead = true; o.until = until;
    o.spr.setFrame(FRAMES[o.f.kind][2]);
    if (!quiet) { this.s.fx.stars.explode(10, o.x, o.f.y - 30); this.s.sfx('disappear', 0.45); }
    this.s.tweens.killTweensOf(o.spr);
    if (RM() || quiet) o.spr.setAlpha(0);
    else this.s.tweens.add({ targets: o.spr, alpha: 0, scaleY: R * 0.4, duration: 260, delay: 140 });
  }
  hit(o) { if (o.dead) return; this.knock(o, FOE.stunMs, false); net.action({ t: 'HIT', id: o.f.id }); }
  /** A creature the partner knocked out (event FOE). */
  knocked(id, ms) { const o = this.list.find((q) => q.f.id === id); if (o) this.knock(o, ms, false); }
  tick(now) {
    if (this.base === null) this.base = now;
    const s = this.s, p = s.player, b = p.b, safe = now < (s.safeUntil || 0);
    for (const o of this.list) {
      const a = foeAt(o.f, now - this.base); o.x = a.x; o.spr.x = a.x; o.spr.setFlipX(a.dir > 0);   // the art faces left
      if (o.dead) {
        if (now >= o.until) { o.dead = false; o.spr.setScale(R); s.tweens.killTweensOf(o.spr); s.tweens.add({ targets: o.spr, alpha: 1, duration: 300 }); }
        continue;
      }
      o.spr.setFrame(FRAMES[o.f.kind][Math.floor(now / 180) % 2]);
      if (!safe && !p.dead && !s.done && Math.abs(b.center.x - o.x) < 42 && b.bottom > o.f.y - 40 && b.top < o.f.y - 4) {
        p.die(false); s.hud.toast(`Aduh, ${NAMES[o.f.kind]}! TEMBAK (J) untuk pengsankan`);
      }
    }
  }
}

// Distance from a point to a segment.
function segDist(px, py, l) {
  const dx = l.x1 - l.x0, dy = l.y1 - l.y0, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - l.x0) * dx + (py - l.y0) * dy) / L2));
  return Math.hypot(px - (l.x0 + t * dx), py - (l.y0 + t * dy));
}

export class Boss {
  constructor(s) {
    const g = this.g = s.geo.boss; this.s = s;
    this.state = { st: 'sleep', round: 0, hp: 0 }; this.base = 0; this.prev = 'sleep'; this.dead = true;
    // the worm stands in a hole in the snow; whatever is below the ground is hidden
    const m = s.make.graphics({ x: 0, y: 0, add: false }); m.fillStyle(0xffffff).fillRect(g.x - 700, g.y - 1200, 1400, 1200);
    this.spr = s.add.sprite(g.x, g.y + BOSS.len, 'enemies', 'worm_ring_rest').setOrigin(0.94, 0.74).setScale(BOSS.len / (0.9 * 128)).setAngle(90).setDepth(7.6);   // in front of the signs and labels
    this.spr.setMask(m.createGeometryMask());
    this.hole = s.add.ellipse(g.x, g.y + 4, 170, 30, 0x1d2430).setDepth(7.7).setAlpha(0);
    this.stars = s.add.text(g.x, g.y - 300, '★ ★ ★', { fontFamily: '"Baloo 2", system-ui', fontSize: '30px', fontStyle: '800', color: '#FFE16B', stroke: '#233B2C', strokeThickness: 5 }).setOrigin(0.5).setDepth(9).setVisible(false);
    this.name = s.label(g.x, g.y - 430, 'Cacing Gergasi', 30).setVisible(false).setDepth(9);
    this.bar = s.label(g.x, g.y - 396, '', 26, '#FFCF3F').setVisible(false).setDepth(9);
    this.stone = s.add.image(g.x, g.y - 900, 'enemies', 'block_fall').setScale(R * 2.2).setDepth(9).setVisible(false);
    this.rect = () => { const l = this.line || { x0: g.x, y0: g.y, x1: g.x, y1: g.y }; return new Phaser.Geom.Rectangle(Math.min(l.x0, l.x1) - l.r, Math.min(l.y0, l.y1) - l.r, Math.abs(l.x1 - l.x0) + 2 * l.r, Math.abs(l.y1 - l.y0) + l.r); };
    this.hit = () => this.shot();
    s.targets.push(this);
  }
  /** The server's view: the state and how far into it, the round and the hits left. */
  sync(b) {
    if (!b) return;
    const now = this.s.time.now, cur = this.local(now);
    if (b.st !== cur.st || Math.abs(b.el - cur.el) > 250 || b.round !== this.state.round) { this.state = { st: b.st, round: b.round, hp: b.hp }; this.base = now - b.el; }
    else { this.state.hp = b.hp; }
  }
  /** Event BOSS (a hit, a round won, gone): taken at once, el = 0. */
  event(m) {
    if (m.st === 'hit') { this.state.hp = m.hp; this.flash(); return; }
    this.state = { st: m.st, round: m.round, hp: 0 }; this.base = this.s.time.now;
  }
  /** Lever event: the boss wakes ('rise') or the stone drops ('drop' → dizzy). */
  lever(kind) {
    if (kind === 'rise') this.state = { st: 'rise', round: 0, hp: 0 };
    if (kind === 'drop') this.state = { st: 'dizzy', round: this.state.round, hp: BOSS.hits };
    this.base = this.s.time.now;
  }
  // the timed states move on by themselves, as on the server
  local(now) {
    let st = this.state.st, el = now - this.base;
    if (st === 'rise' && el >= BOSS.riseMs) { st = 'up'; el -= BOSS.riseMs; }
    if (st === 'down' && el >= BOSS.downMs) { st = 'up'; el -= BOSS.downMs; }
    if (st === 'dizzy' && el >= BOSS.dizzyMs) { st = 'up'; el -= BOSS.dizzyMs; }
    return { st, el };
  }
  flash() { this.spr.setTintFill(0xffffff); this.s.time.delayedCall(70, () => this.spr.clearTint()); this.s.sfx('hurt', 0.35); }
  shot() {
    const { st } = this.local(this.s.time.now);
    if (st === 'dizzy') { net.action({ t: 'HIT', id: 'boss' }); this.flash(); }
    else { this.s.fx.sparks.explode(6, this.line.x1, this.line.y1 + 30); this.s.sfx('bump', 0.4); if (this.s.time.now - (this.tingAt || 0) > 2500) { this.tingAt = this.s.time.now; this.s.hud.toast('Ting! Perisai: tarik dua tuas serentak dulu'); } }
  }
  changed(from, to) {
    const s = this.s, hud = s.hud;
    if (to === 'rise') {   // the twist
      hud.toast('Eh?! Tanah bergegar…'); s.shake(0.012, BOSS.riseMs);
      this.hole.setAlpha(1); this.hole.setScale(0.2); s.tweens.add({ targets: this.hole, scale: 1, duration: 500 });
      for (let i = 0; i < 4; i++) s.time.delayedCall(i * 420, () => { s.sfx('bump', 0.7); s.fx.dust.explode(10, this.g.x + (Math.random() - 0.5) * 120, this.g.y); });
      s.time.delayedCall(BOSS.riseMs - 200, () => { s.sfx('hurt', 0.8); s.title('CACING GERGASI!'); });
      s.time.delayedCall(BOSS.riseMs + 1400, () => hud.toast('Perisai! Tarik dua tuas SERENTAK untuk jatuhkan batu'));
      this.name.setVisible(true); this.bar.setVisible(true);
    }
    if (to === 'dizzy') {   // the stone
      this.stone.setVisible(true).setPosition(this.g.x, this.g.y - 1000).setAlpha(1);
      s.tweens.add({ targets: this.stone, y: this.g.y - BOSS.len * 0.82 - 30, duration: 260, ease: 'Quad.easeIn', onComplete: () => {
        s.shake(0.014, 260); s.sfx('bump', 0.9); s.fx.sparks.explode(18, this.g.x, this.g.y - BOSS.len * 0.8); s.fx.stars.explode(10, this.g.x, this.g.y - BOSS.len * 0.8);
        s.tweens.add({ targets: this.stone, alpha: 0, y: this.stone.y - 60, x: this.g.x + 140, angle: 40, duration: 420, onComplete: () => this.stone.setVisible(false).setAngle(0) });
      } });
      hud.toast('Perisai pecah! TEMBAK sekarang! (J)');
    }
    if (from === 'dizzy' && to === 'up') hud.toast('Perisai kembali! Tarik tuas serentak lagi');
    if (to === 'down') { s.sfx('magic', 0.7); hud.toast(`Kena! Cacing menyorok… (${this.state.round}/${BOSS.rounds})`); }
    if (to === 'gone') {
      s.sfx('magic', 0.9); s.fx.stars.explode(30, this.g.x, this.g.y - 200); this.name.setVisible(false); this.bar.setVisible(false);
      hud.toast('Cacing Gergasi lari! Pintu terbuka: pacak bendera berdua!');
      s.time.delayedCall(BOSS.goneMs, () => s.tweens.add({ targets: this.hole, alpha: 0, duration: 600 }));
    }
  }
  tick(now) {
    const s = this.s, { st, el } = this.local(now);
    if (st !== this.prev) { const f = this.prev; this.prev = st; this.changed(f, st); }
    const pose = bossPose(st, el, this.state.round), l = this.line = bossLine(s.geo, pose);
    const a = (pose.lean * BOSS.lean * Math.PI) / 180, hidden = BOSS.len * (1 - pose.rise);
    this.spr.setPosition(this.g.x - Math.sin(a) * hidden, this.g.y + Math.cos(a) * hidden).setAngle(90 + pose.lean * BOSS.lean);
    this.spr.setFrame(pose.armour ? (Math.floor(now / 200) % 2 ? 'worm_ring_move_a' : 'worm_ring_move_b') : 'worm_normal_rest');
    if (pose.windup && !RM()) this.spr.setTint(0xff9a9a); else if (!this.spr.isTintFill) this.spr.clearTint();
    this.dead = pose.rise < 0.35 || st === 'gone';
    this.stars.setVisible(!!pose.dizzy).setPosition(l.x1, l.y1 - 50).setAngle(Math.sin(now / 120) * 12);
    const left = BOSS.rounds - this.state.round, top = Math.max(s.cameras.main.worldView.y + 64, this.g.y - BOSS.len - 60);   // its name stays on screen
    this.name.setY(top); this.bar.setY(top + 34);
    this.bar.setText((st === 'dizzy' ? '▮'.repeat(this.state.hp) + '▯'.repeat(BOSS.hits - this.state.hp) + '   ' : '') + '❤'.repeat(Math.max(0, left)));
    // touching it while it is out and fighting sends you back
    const p = s.player, b = p.b;
    if (pose.harm && pose.rise > 0.5 && !p.dead && !s.done && now >= (s.safeUntil || 0) && segDist(b.center.x, b.center.y, l) < l.r + 24) {
      p.die(false); s.hud.toast('Aduh! Jauhi Cacing Gergasi bila ia menerkam');
    }
  }
}
