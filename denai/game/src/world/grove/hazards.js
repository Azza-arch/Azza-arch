// Ported from zip src/world/Hazards.js (all of it). Changes: ES module.
import { R } from '../../config.js';
// Phase 3 hazards. Each exposes hitbox(now) -> Rectangle|null (only while it can actually hurt) and a clear telegraph.
export class Spikes {   // static spikes: always dangerous, always visible
  constructor(s, x, y, n = 2) { this.s = s; this.dmg = 1; this.kb = 300; this.r = new Phaser.Geom.Rectangle(x + 6, y - 34, n * 64 - 12, 34);
    for (let i = 0; i < n; i++) s.add.image(x + i * 64 + 32, y, 'tiles', 'spikes').setOrigin(0.5, 1).setScale(R).setDepth(6); }
  update() {} hitbox() { return this.r; }
}
export class TimedSpikes {   // safe 1400 -> warn 550 (shake + sparks + stub) -> active 700 -> retract 200
  constructor(s, x, y, offset = 0) { this.s = s; this.x = x + 32; this.y = y; this.dmg = 1; this.kb = 300; this.offset = offset; this.ext = 0; this.phase = 'safe'; this.r = new Phaser.Geom.Rectangle(x + 8, y - 40, 48, 40);
    this.slot = s.add.rectangle(this.x, y - 2, 56, 5, 0x7a1f1f, 0).setDepth(5).setVisible(false);   // V2 (L14): no drawn red bar; the spikes shake and flash red to warn
    this.spr = s.add.image(this.x, y, 'tiles', 'spikes').setOrigin(0.5, 1).setScale(R).setDepth(7); }
  update(now) {
    const T = 2850, t = (now + this.offset) % T; let ph = 'safe', ext = 0;
    if (t >= 1400 && t < 1950) { ph = 'warn'; ext = 0.18; } else if (t >= 1950 && t < 2650) { ph = 'active'; ext = 1; } else if (t >= 2650) { ph = 'retract'; ext = 0.35; }
    if (ph === 'warn' && this.phase !== 'warn') this.s.fx.sparks.explode(3, this.x, this.y - 6);
    this.phase = ph; this.ext = ext; const h = this.spr.frame.realHeight;
    this.spr.setCrop(0, 0, this.spr.frame.realWidth, h * ext).setY(this.y + (1 - ext) * h * R).setVisible(ext > 0);
    this.spr.x = this.x + (ph === 'warn' ? Math.sin(now * 0.12) * 1.5 : 0); if (ph === 'warn' && Math.floor(now / 80) % 2) this.spr.setTint(0xff8f8f); else this.spr.clearTint(); this.slot.fillColor = ph === 'warn' ? (Math.floor(now / 80) % 2 ? 0xff3b30 : 0x7a1f1f) : 0x7a1f1f;
  }
  hitbox() { return this.phase === 'active' ? this.r : null; }
}
export class FallingWeight {   // trigger -> shadow + shake (550 ms warning) -> fall -> rest -> slowly rises
  constructor(s, x, y) { this.s = s; this.x = x; this.gy = y; this.top = y - 280; this.dmg = 1; this.kb = 420; this.vy = 0; this.phase = 'idle'; this.at = 0; this.cool = 0;
    this.spr = s.add.image(x, this.top, 'tiles', 'weight').setOrigin(0.5, 1).setScale(R * 1.15).setDepth(16); this.chain = s.add.rectangle(x, this.top - 90, 4, 180, 0x555555).setDepth(15);
    this.shadow = s.add.ellipse(x, y - 4, 28, 10, 0xff2a1a, 0.6).setDepth(5).setVisible(false); this.lane = s.add.rectangle(x, y - 24, 64, 48, 0xff3b30, 0.25).setDepth(5).setVisible(false); }
  update(now, dtMs) {
    const dt = Math.min(dtMs, 34) / 1000, P = this.s.player, under = !P.dead && Math.abs(P.b.center.x - this.x) < 60 && P.b.bottom > this.gy - 120;
    if (this.phase === 'idle' && now > this.cool && !P.dead && Math.abs(P.b.center.x - this.x) < 90 && P.b.center.y > this.top) { this.phase = 'warn'; this.at = now; }
    if (this.phase === 'warn') { const t = now - this.at; this.spr.x = this.x + Math.sin(t * 0.09) * 2; this.shadow.setVisible(true).setScale(1 + t * 0.008, 1).setAlpha(0.5 + t / 1600); this.lane.setVisible(true).setAlpha(0.15 + 0.2 * Math.abs(Math.sin(t * 0.02))); if (t >= 550) { this.phase = 'fall'; this.vy = 0; this.spr.x = this.x; } }
    else if (this.phase === 'fall') { this.vy += 2400 * dt; this.spr.y += this.vy * dt; if (this.spr.y >= this.gy) { this.spr.y = this.gy; this.phase = 'rest'; this.at = now; this.s.shake(0.01, 180); this.s.sfx('bump', 0.6); this.s.fx.dust.explode(8, this.x, this.gy - 4); this.s.fx.debris.explode(5, this.x, this.gy - 4); this.s.fx.ring.emitParticleAt(this.x, this.gy - 8); this.shadow.setVisible(false).setScale(1, 1); this.lane.setVisible(false); } }
    else if (this.phase === 'rest' && now - this.at > 900) this.phase = 'rise';
    else if (this.phase === 'rise') { this.spr.y -= 140 * dt; if (this.spr.y <= this.top) { this.spr.y = this.top; this.phase = 'idle'; this.cool = now + 1200; } }
    this.chain.setPosition(this.x, this.spr.y - this.spr.displayHeight - 90).setSize(4, 180);
  }
  hitbox() { return this.phase === 'fall' && this.vy > 150 ? new Phaser.Geom.Rectangle(this.x - 28, this.spr.y - 56, 56, 56) : null; }
}
