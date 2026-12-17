// Small platformer foes and toys for the long Dunia levels (owner, Dec 2026: longer, livelier solo levels).
//  Walker: a Kenney critter that patrols its ground (snail, slime, mouse, worm). Touching its side hurts; landing on it from above
//          squashes it and bounces the player up (a stomp). A bolt or a hit beats it too.
//  Flyer:  a fly that drifts to and fro in the air over its stretch; stomp it or shoot it.
//  GemBlock: a Kenney coin block over the path; knock it from below (or shoot it) and a gem pops out, collected at once.
// They share the Enemy base (world/grove/enemies.js), so bolts, melee, the touch HIT button and the results' foe count all work.
import { R } from '../../config.js';
import { Enemy } from './enemies.js';
import { Gem } from './pickups.js';
import { RM } from '../../runtime/motion.js';
import { count as harian } from '../../learn/harian.js';

export const CRITTERS = {
  snail: { walk: ['snail_walk_a', 'snail_walk_b'], flat: 'snail_shell', speed: 45, w: 54, h: 40 },
  slime: { walk: ['slime_normal_walk_a', 'slime_normal_walk_b'], flat: 'slime_normal_flat', speed: 75, w: 50, h: 36 },
  mouse: { walk: ['mouse_walk_a', 'mouse_walk_b'], flat: 'mouse_rest', speed: 135, w: 50, h: 36 },
  worm: { walk: ['worm_normal_move_a', 'worm_normal_move_b'], flat: 'worm_normal_rest', speed: 38, w: 56, h: 30 },
};
export const STOMP = { bounce: -600, slack: 22 };

// a stomp: the player is falling and its feet came down onto the foe's top (not its side). `last` is where the player's feet
// were on the foe's previous update: at a low frame rate one update can carry the feet well past the top, so a fall that
// started above the top counts too.
export function stomped(P, b, last) {
  const pb = P.b; if (P.dead || pb.velocity.y <= 40 || pb.right <= b.left + 4 || pb.left >= b.right - 4) return false;
  if (pb.bottom < b.top - 6) return false;
  return pb.bottom <= b.top + STOMP.slack || (last != null && last <= b.top + 8 && last >= b.top - 90 && pb.bottom <= b.bottom + 8);
}
function bounce(s, P) { P.b.velocity.y = STOMP.bounce; P.jumping = false; s.sfx('bump', 0.5); s.fx.dust.explode(5, P.b.center.x, P.b.bottom); }

export class Walker extends Enemy {
  constructor(s, x, y, x0, x1, kind = 'snail') {
    const c = CRITTERS[kind] || CRITTERS.snail;
    super(s, x, y, { kind, hp: 1, w: c.w, h: c.h, frame: c.walk[0], x0, x1 }); this.c = c; this.stunFrame = c.flat; this.go('walk', 0);
  }
  think(now) {
    const P = this.s.player, last = this.lastFeet; this.lastFeet = P.b.bottom;
    if (stomped(P, this.b, last)) { bounce(this.s, P); this.squash(); harian('pijak'); return; }
    this.clampPatrol(); if (this.b.blocked.left) this.face = 1; else if (this.b.blocked.right) this.face = -1;
    this.b.velocity.x = this.face * this.c.speed; this.frame = this.walkFrame(now, this.c.walk[0], this.c.walk[1], 200);
  }
  attackRect() { return this.b; }   // its side hurts (a stomp is checked first, in think)
  squash() {   // flattened: its flat frame, then it fades (no white flash: it was beaten fairly)
    if (this.dead) return; this.dead = true; const s = this.s; this.b.enable = false; this.spr.setFrame(this.c.flat).clearTint();
    s.fx.stars.explode(6, this.b.center.x, this.b.top); s.sfx('disappear', 0.4);
    s.tweens.add({ targets: this.spr, scaleY: R * 0.45, duration: 90, onComplete: () => s.tweens.add({ targets: this.spr, alpha: 0, delay: 350, duration: 250, onComplete: () => this.spr.setVisible(false) }) });
  }
}

// flying foes: the fly (Dunia 1, 2) and the canopy bee (Dunia 3, a little quicker)
export const FLYERS = { fly: { frames: ['fly_a', 'fly_b'], rest: 'fly_rest', speed: 80 }, bee: { frames: ['bee_a', 'bee_b'], rest: 'bee_rest', speed: 100 } };
export class Flyer extends Enemy {
  constructor(s, x, y, x0, x1, kind = 'fly') {
    const c = FLYERS[kind] || FLYERS.fly;
    super(s, x, y, { kind, hp: 1, w: 50, h: 36, frame: c.frames[0], x0, x1 }); this.c = c; this.hy = y - 18; this.stunFrame = c.rest; this.go('fly', 0);
  }
  update(now, dtMs) {   // no gravity: it holds its height and bobs
    if (this.dead) return; const b = this.b;
    if (now < this.stunUntil) { b.velocity.x *= 0.9; b.velocity.y = 0; this.frame = this.stunFrame; } else this.think(now);
    this.draw(now);
  }
  think(now) {
    const P = this.s.player, b = this.b, last = this.lastFeet; this.lastFeet = P.b.bottom;
    if (stomped(P, b, last)) { bounce(this.s, P); this.die(0); harian('pijak'); return; }
    this.clampPatrol(); b.velocity.x = this.face * this.c.speed; b.velocity.y = (this.hy + Math.sin(now * 0.003 + this.x0) * 26 - b.center.y) * 5;
    this.frame = this.c.frames[Math.floor(now / 90) % 2];
  }
  attackRect() { return this.b; }
}

export class GemBlock {
  // x: the block's centre, gy: the ground under it; the gem joins the level's gems (it counts towards the stars and the save)
  constructor(s, x, gy, lift = 152) {
    Object.assign(this, { s, x, top: gy - lift - 64, used: false, dead: false, bumpAt: 0 });
    this.img = s.add.image(x, this.top + 32, 'tiles', 'block_coin').setScale(R * 1.02).setDepth(6);
    this.body = s.block(x - 32, this.top, 64, 64);
    this.gem = new Gem(s, x, this.top - 40); this.gem.spr.setVisible(false); this.gem.hidden = true;
    s.targets.push(this);
  }
  rect() { return new Phaser.Geom.Rectangle(this.x - 48, this.top - 16, 96, 96); }
  hit() { this.pop(); }
  update(now) {
    if (this.gem.got && !this.used) this.spent();   // restored from a checkpoint save
    if (this.used) return; const P = this.s.player, b = P.b;
    if (!P.dead && (b.blocked.up || b.touching.up) && Math.abs(b.top - (this.top + 64)) < 14 && b.center.x > this.x - 40 && b.center.x < this.x + 40) this.pop();
  }
  spent() { this.used = true; this.dead = true; this.img.setFrame('block_coin_active'); }
  pop() {
    if (this.used) return; this.spent(); const s = this.s, g = this.gem;
    if (!RM()) s.tweens.add({ targets: this.img, y: this.top + 32 - 12, yoyo: true, duration: 90 });
    g.spr.setVisible(true).setPosition(this.x, this.top); s.sfx('coin', 0.5);
    s.tweens.add({ targets: g.spr, y: this.top - 70, duration: 220, ease: 'Quad.easeOut', onComplete: () => { g.y = this.top - 70; g.take(s.time.now); } });
  }
}
