// Ported from zip src/enemies/Enemies.js: Enemy base, GroveStalker, Spores (P1a) and SporeCaster, HollowBeast (P2a). Changes: ES module.
import { R, BAKE, PS } from '../../config.js';
// Phase 3 enemies. Real frames only where the pack has them; wind-ups/telegraphs are tint, squash, shake and particles.
export class Enemy {
  constructor(scene, x, y, o) {
    this.s = scene; this.o = o; this.hp = this.maxHp = o.hp; this.dead = false; this.face = -1; this.state = 'idle'; this.stateAt = 0; this.stunUntil = 0; this.kind = o.kind;
    this.x0 = o.x0; this.x1 = o.x1; this.nextAnim = 0; this.animI = 0;
    this.zone = scene.add.zone(x, y - o.h / 2, o.w, o.h); scene.physics.add.existing(this.zone); this.b = this.zone.body; this.b.setMaxVelocity(700, 900);
    scene.physics.add.collider(this.zone, scene.solids);
    this.spr = scene.add.sprite(x, y, 'enemies', o.frame).setOrigin(0.5, 1).setScale(R * (o.scale || 1)).setDepth(18);
  }
  rect() { return this.b; }
  go(s, now) { this.state = s; this.stateAt = now; }
  get ground() { return this.b.blocked.down || this.b.touching.down; }
  toward() { const P = this.s.player; return Math.sign(P.b.center.x - this.b.center.x) || this.face; }
  dist() { const P = this.s.player; return { dx: P.b.center.x - this.b.center.x, dy: Math.abs(P.b.center.y - this.b.center.y), on: !P.dead }; }
  // V3 (A7): the walk frame changes with distance walked (one step per ~12 px), so the feet never slide; `ms` is kept for callers
  walkFrame(now, a, b, ms) { const dt = Math.min(now - (this.walkAt || now), 50); this.walkAt = now; this.walkD = (this.walkD || 0) + Math.abs(this.b.velocity.x) * dt / 1000; if (this.walkD >= 12) { this.walkD %= 12; this.animI ^= 1; } return this.animI ? a : b; }
  clampPatrol() { const x = this.b.center.x; if (x < this.x0) this.face = 1; else if (x > this.x1) this.face = -1; }
  attackRect() { return null; }
  update(now, dtMs) {
    if (this.dead) return; const dt = Math.min(dtMs, 34) / 1000, b = this.b;
    b.velocity.y = Math.min(b.velocity.y + 2200 * dt, 900);
    if (now < this.stunUntil) { b.velocity.x *= Math.pow(0.02, dt); this.frame = this.stunFrame || this.frame; } else this.think(now, dt);
    this.draw(now);
  }
  draw(now) {
    this.spr.setPosition(this.b.center.x + (this.shake || 0), this.b.bottom + 1).setFlipX(this.face > 0 !== !!this.o.facesRight).setScale(R * (this.o.scale || 1) * (this.sx || 1), R * (this.o.scale || 1) * (this.sy || 1));
    if (this.frame) this.spr.setFrame(this.frame);
    if (now < (this.flashUntil || 0)) this.spr.setTintFill(0xffffff); else if (this.tint) this.spr.setTint(this.tint); else this.spr.clearTint();
  }
  hit(dmg, dirX, kind) {
    if (this.dead) return; const s = this.s, now = s.time.now; dirX = dirX || -this.face; this.hp -= dmg; this.flashUntil = now + 70;
    s.fx.sparks.explode(kind === 'melee' ? 8 : 5, this.b.center.x - dirX * 14, this.b.center.y); s.sfx('hurt', 0.4); s.shake(kind === 'melee' ? 0.005 : 0.002, 90); s.hitstop(kind === 'melee' ? 55 : 25);
    if (this.hp <= 0) return this.die(dirX);
    this.onHit(now, dirX, kind);
  }
  die(dirX) {
    this.dead = true; const s = this.s; s.sfx('disappear', 0.5); s.fx.sparks.explode(14, this.b.center.x, this.b.center.y); s.fx.stars.explode(6, this.b.center.x, this.b.center.y);
    s.fx.dust.explode(6, this.b.center.x, this.b.bottom - 4); this.b.enable = false; this.spr.setTintFill(0xffffff);
    s.tweens.add({ targets: this.spr, scaleY: 0, scaleX: this.spr.scaleX * 1.3, alpha: 0, duration: 260, onComplete: () => this.spr.setVisible(false) });
  }
}

// Grove Stalker: patrol -> detect -> chase -> telegraphed lunge. Only the lunge hurts; the wind-up can be interrupted.
export class GroveStalker extends Enemy {
  constructor(s, x, y, x0, x1) { super(s, x, y, { kind: 'stalker', hp: 3, w: 46, h: 44, frame: 'ladybug_rest', x0, x1 }); this.stunFrame = 'ladybug_rest'; this.go('patrol', 0); }
  think(now, dt) {
    const b = this.b, d = this.dist(), ad = Math.abs(d.dx), t = now - this.stateAt, near = d.on && ad < 210 && d.dy < 90; this.sx = this.sy = 1; this.tint = null; this.shake = 0;
    switch (this.state) {
      case 'patrol': this.clampPatrol(); b.velocity.x = this.face * 70; this.frame = this.walkFrame(now, 'ladybug_walk_a', 'ladybug_walk_b', 170); if (near) this.go('chase', now); break;
      case 'chase': this.face = this.toward(); this.frame = this.walkFrame(now, 'ladybug_walk_a', 'ladybug_walk_b', 110);
        b.velocity.x = (b.center.x < this.x0 - 50 && this.face < 0) || (b.center.x > this.x1 + 50 && this.face > 0) ? 0 : this.face * 100;
        if (d.on && ad < 85 && d.dy < 70) { b.velocity.x = 0; this.go('prep', now); } else if (!near && ad > 340) this.go('patrol', now); break;
      case 'prep': b.velocity.x = 0; this.frame = 'ladybug_rest'; this.sx = 1.08; this.sy = 0.82; this.shake = Math.sin(now * 0.08) * 1.5; this.tint = Math.floor(now / 70) % 2 ? 0xff8f8f : null;
        if (t === 0 || t < 20) this.face = this.toward(); if (t >= 520) { this.go('lunge', now); b.velocity.x = this.face * 300; this.s.fx.dust.explode(3, b.center.x, b.bottom - 2); } break;
      case 'lunge': this.frame = 'ladybug_fly'; this.sx = 1.12; this.sy = 0.92; if (t >= 230) this.go('recover', now); break;
      case 'recover': b.velocity.x *= Math.pow(0.001, dt); this.frame = 'ladybug_rest'; if (t >= 750) this.go('chase', now); break;
    }
  }
  attackRect() { return this.state === 'lunge' ? this.b : null; }
  onHit(now, dirX, kind) { if (this.state === 'prep' || this.state === 'lunge') this.go('recover', now); this.stunUntil = now + 280; this.b.velocity.x = dirX * 220; this.b.velocity.y = -120; }
}

export class Spores {
  constructor(scene) { this.s = scene; this.list = []; }
  fire(x, y, dx, dy) {
    const n = Math.hypot(dx, dy) || 1, sp = 250, img = this.s.add.image(x, y, 'p_dirt_01_' + BAKE).setTint(0x9be15d).setScale(0.55 * PS * 1.2).setDepth(40).setBlendMode('NORMAL');
    this.list.push({ img, vx: dx / n * sp, vy: dy / n * sp * 0.6, born: this.s.time.now });
  }
  update(now, dtMs) {
    const dt = Math.min(dtMs, 34) / 1000, P = this.s.player, circ = new Phaser.Geom.Circle(0, 0, 11);
    this.list = this.list.filter(p => {
      p.img.x += p.vx * dt; p.img.y += p.vy * dt; p.img.rotation += dt * 6; circ.setPosition(p.img.x, p.img.y); let gone = now - p.born > 3000;
      if (now % 90 < 17) this.s.fx.dust.emitParticleAt(p.img.x, p.img.y);
      if (!gone) this.s.solids.getChildren().forEach(r => { if (Phaser.Geom.Intersects.CircleToRectangle(circ, r.getBounds())) gone = true; });
      if (!gone && !P.dead && Phaser.Geom.Intersects.CircleToRectangle(circ, P.b)) { P.hurt(Math.sign(p.vx) || 1, 1, 240); gone = true; }
      if (gone) { this.s.fx.sparks.explode(4, p.img.x, p.img.y); p.img.destroy(); } return !gone;
    });
  }
}

// P2a: SporeCaster and HollowBeast, ported from zip src/enemies/Enemies.js lines 62-78 and 96-116 unchanged.
// Spore Caster: keeps its distance, telegraphs (glow + real attack_a frame), fires a slow dodgeable spore, then is open.
export class SporeCaster extends Enemy {
  constructor(s, x, y, x0, x1) { super(s, x, y, { kind: 'caster', hp: 3, w: 44, h: 56, frame: 'barnacle_attack_rest', x0, x1, facesRight: false }); this.nextShot = 1200; this.stunFrame = 'barnacle_attack_rest'; this.go('idle', 0); }
  think(now, dt) {
    const b = this.b, d = this.dist(), ad = Math.abs(d.dx), t = now - this.stateAt; this.tint = null; this.shake = 0; this.sx = this.sy = 1; if (this.state !== 'recover') this.face = this.toward();
    switch (this.state) {
      case 'idle': this.frame = 'barnacle_attack_rest'; b.velocity.x = d.on && ad < 230 && ((this.face > 0 && b.center.x > this.x0) || (this.face < 0 && b.center.x < this.x1)) ? -this.face * 60 : 0;
        if (d.on && ad < 560 && d.dy < 220 && now > this.nextShot) { b.velocity.x = 0; this.go('telegraph', now); } break;
      case 'telegraph': b.velocity.x = 0; this.frame = 'barnacle_attack_a'; this.tint = Math.floor(now / 90) % 2 ? 0xc6ffa0 : null; this.sy = 1 + 0.05 * Math.sin(t * 0.03);
        if (Math.floor(t / 150) !== Math.floor((t - 16) / 150)) this.s.fx.ring.emitParticleAt(this.b.center.x + this.face * 14, this.b.center.y - 14);
        if (t >= 650) { this.go('fire', now); this.s.spores.fire(this.b.center.x + this.face * 16, this.b.center.y - 14, d.dx, (this.s.player.b.center.y - this.b.center.y)); this.s.sfx('throw', 0.35); } break;
      case 'fire': this.frame = 'barnacle_attack_b'; this.sy = 1.08; if (t >= 220) this.go('recover', now); break;
      case 'recover': this.frame = 'barnacle_attack_rest'; b.velocity.x = 0; if (t >= 900) { this.nextShot = now + 800; this.go('idle', now); } break;
    }
  }
  onHit(now, dirX) { if (this.state === 'telegraph') this.go('recover', now); this.stunUntil = now + 220; this.b.velocity.x = dirX * 160; }
}


// Hollow Beast: slow, tough, huge wind-up then a ground slam with heavy knockback. Not staggered by blaster fire.
export class HollowBeast extends Enemy {
  constructor(s, x, y, x0, x1) { super(s, x, y, { kind: 'beast', hp: 8, w: 76, h: 74, frame: 'slime_block_rest', scale: 1.6, x0, x1 }); this.go('patrol', 0); this.warn = s.add.rectangle(0, 0, 150, 40, 0xff3b30, 0.28).setVisible(false).setDepth(5); }
  think(now, dt) {
    const b = this.b, d = this.dist(), ad = Math.abs(d.dx), t = now - this.stateAt, near = d.on && ad < 330 && d.dy < 110; this.sx = this.sy = 1; this.tint = null; this.shake = 0; this.warn.setVisible(false);
    switch (this.state) {
      case 'patrol': this.clampPatrol(); b.velocity.x = this.face * 40; this.frame = this.walkFrame(now, 'slime_block_walk_a', 'slime_block_walk_b', 260); if (near) this.go('chase', now); break;
      case 'chase': this.face = this.toward(); b.velocity.x = this.face * 75; this.frame = this.walkFrame(now, 'slime_block_walk_a', 'slime_block_walk_b', 220);
        if (d.on && ad < 125 && d.dy < 80) { b.velocity.x = 0; this.face = this.toward(); this.go('windup', now); } else if (!near && ad > 420) this.go('patrol', now); break;
      case 'windup': b.velocity.x = 0; this.frame = 'slime_block_jump'; this.sy = 1.1 + 0.04 * Math.sin(t * 0.02); this.sx = 0.94; this.shake = Math.sin(t * 0.09) * 2 * (t / 900); this.tint = Math.floor(t / 100) % 2 ? 0xff9090 : null;
        this.warn.setVisible(true).setPosition(b.center.x + this.face * 78, b.bottom - 18); if (Math.floor(t / 300) !== Math.floor((t - 16) / 300)) this.s.fx.dust.explode(2, b.center.x, b.bottom - 2);
        if (t >= 900) { this.go('slam', now); this.s.sfx('bump', 0.6); this.s.shake(0.012, 200); this.s.fx.dust.explode(10, b.center.x + this.face * 70, b.bottom - 2); this.s.fx.debris.explode(6, b.center.x + this.face * 70, b.bottom - 2); this.s.fx.ring.emitParticleAt(b.center.x + this.face * 70, b.bottom - 6); } break;
      case 'slam': this.frame = 'slime_block_rest'; this.sx = 1.2; this.sy = 0.8; if (t >= 160) this.go('recover', now); break;
      case 'recover': this.frame = 'slime_block_rest'; b.velocity.x = 0; if (t >= 1000) this.go('chase', now); break;
    }
  }
  attackRect() { const b = this.b; return this.state === 'slam' ? new Phaser.Geom.Rectangle(this.face > 0 ? b.center.x : b.center.x - 150, b.bottom - 46, 150, 46) : null; }
  onHit(now, dirX, kind) { if (kind === 'melee' && this.state === 'windup') { this.go('recover', now); this.warn.setVisible(false); } this.b.velocity.x += dirX * 25; }
  die(dirX) { this.warn.destroy(); super.die(dirX); }
}
