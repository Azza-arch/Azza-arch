// Ported from zip src/combat/Projectiles.js. Changes: ES module.
import { BAKE, PS } from '../config.js';
// Pooled Pulse Blaster bolts. Hits solids (spark + ring) or targets (damage + knockback).
export class Projectiles {
  constructor(scene) {
    this.s = scene;
    this.group = scene.physics.add.group({ allowGravity: false, maxSize: 12 });
    scene.physics.add.overlap(this.group, scene.solids, p => this.kill(p, true));
    this.circ = new Phaser.Geom.Circle(0, 0, 16);
  }
  shoot(x, y, a, ghost = false) {   // ghost: drawn only (co-op: the partner's shot; the partner's page judges its hits)
    const p = this.group.get(x, y, 'p_star_01_' + BAKE); if (!p) return;
    p.ghost = ghost;
    p.setActive(true).setVisible(true).setTint(0x8ff7ff).setBlendMode('ADD').setScale(0.8 * PS).setDepth(40);
    p.body.reset(x, y); p.body.setSize(60, 60, true); p.body.setVelocity(a.x * 640, a.y * 640); p.born = this.s.simMs ?? this.s.time.now; p.aim = a; p.nextTrail = 0;
  }
  kill(p, impact) {
    if (!p.active) return; if (impact) { this.s.fx.sparks.explode(5, p.x, p.y); this.s.fx.ring.emitParticleAt(p.x, p.y); }
    p.setActive(false).setVisible(false); p.body.reset(-999, -999); p.body.stop();
  }
  update(now) {
    this.group.children.iterate(p => {
      if (!p || !p.active) return;
      if (now - p.born > 800) return this.kill(p, false);
      this.circ.setPosition(p.x, p.y);
      if (!p.ghost) for (const t of this.s.targets) if (!t.dead && Phaser.Geom.Intersects.CircleToRectangle(this.circ, t.rect())) { t.hit(1, Math.sign(p.body.velocity.x) || 0, 'blast'); this.kill(p, true); return; }
      if (now >= p.nextTrail) { p.nextTrail = now + 22; this.s.fx[p.aim.y ? 'traceV' : 'traceH'].emitParticleAt(p.x - p.aim.x * 12, p.y - p.aim.y * 12); }
    });
  }
}
