// Ported from zip src/world/Pickups.js: Gem, Checkpoint (P1a), MovingPlatform, ExitDoor (P2a). Changes: ES module; PL imported.
import { R } from '../../config.js';
import { PL } from '../../runtime/player.js';
import { RM } from '../../runtime/motion.js';
// Level objects: gems, checkpoints, moving platform, exit.
export class Gem {
  constructor(s, x, y, secret = false) {
    this.s = s; this.x = x; this.y = y; this.secret = secret; this.got = false; this.next = 0;
    this.spr = s.add.image(x, y, 'tiles', secret ? 'gem_red' : 'gem_blue').setScale(R).setDepth(8);
  }
  update(now) {
    if (this.got || this.hidden) return; const P = this.s.player;   // hidden: still inside its gem block
    this.spr.y = this.y + Math.sin(now * 0.004 + this.x) * 4;
    if (this.secret && now > this.next) { this.next = now + 650; this.s.fx.stars.emitParticleAt(this.x + Phaser.Math.Between(-30, 30), this.y + Phaser.Math.Between(-30, 20)); }
    if (!P.dead && Math.abs(P.b.center.x - this.x) < 40 && Math.abs(P.b.center.y - this.y) < 56) this.take(now);
  }
  take(now) {   // collected: by touch, or straight away when a gem block pops it out
    if (this.got) return;
    this.got = true; { this.s.fx.stars.explode(this.secret ? 14 : 8, this.x, this.y); this.s.fx.ring.emitParticleAt(this.x, this.y); this.s.sfx('magic', 0.5);
      this.s.tweens.add({ targets: this.spr, y: this.y - 30, alpha: 0, scale: R * 1.5, duration: 260, onComplete: () => this.spr.destroy() });
      const cam = this.s.cameras.main; this.s.registry.set('gemFly', { sx: (this.x - cam.worldView.x) * cam.zoom, sy: (this.y - cam.worldView.y) * cam.zoom, red: this.secret, t: now });   // M5: the HUD flies it to the counter
      this.s.registry.set('gems', (this.s.registry.get('gems') || 0) + 1); if (this.secret) this.s.registry.set('toast', 'Rahsia ditemui!');
    }
  }
}
export class Checkpoint {
  constructor(s, x, y) { this.s = s; this.x = x; this.y = y; this.on = false; this.spr = s.add.image(x, y, 'tiles', 'flag_blue_b').setOrigin(0.5, 1).setScale(R).setDepth(4);   // V2 (L2): a still blue flag (not a bare pole); it turns green and waves when reached
    if (!s.anims.exists('flag_on')) s.anims.create({ key: 'flag_on', frames: [{ key: 'tiles', frame: 'flag_green_a' }, { key: 'tiles', frame: 'flag_green_b' }], frameRate: 3, repeat: -1 }); }
  update() {
    const P = this.s.player; if (this.on || P.dead || Math.abs(P.b.center.x - this.x) > 55 || Math.abs(P.b.bottom - this.y) > 100) return;
    this.on = true; this.s.checkpoint = { x: this.x, y: this.y - 50 }; this.spr.destroy(); this.spr = this.s.add.sprite(this.x, this.y, 'tiles').setOrigin(0.5, 1).setScale(R).setDepth(4).play('flag_on');
    if (!RM()) { this.spr.setScale(R, R * 0.15); this.s.tweens.add({ targets: this.spr, scaleY: R, duration: 520, ease: 'Back.easeOut' }); }   // M5: the flag rises and waves
    this.s.sfx('coin', 0.55); this.s.time.delayedCall(180, () => this.s.sfx('coin', 0.35));   // M5: a two-note bell
    P.hp = PL.hp; this.s.registry.set('hp', P.hp); this.s.fx.ring.emitParticleAt(this.x, this.y - 40); this.s.fx.stars.explode(8, this.x, this.y - 40); this.s.sfx('magic', 0.5); this.s.registry.set('toast', 'Titik semak disimpan');
  }
}

// P2a: MovingPlatform and ExitDoor, ported from zip src/world/Pickups.js unchanged.
export class MovingPlatform {   // horizontal mover; carries the player standing on it
  constructor(s, cx0, cx1, y, w = 128, set = 'grass') {   // set: the world's ground type, so its tiles match the level
    this.s = s; this.mid = (cx0 + cx1) / 2; this.amp = (cx1 - cx0) / 2; this.y = y; this.w = w; this.cx = this.mid;
    this.ph = 0; this.r = s.add.rectangle(this.cx, y + 28, w + 12, 40, 0x000000, 0).setDepth(3); s.physics.add.existing(this.r); this.body = this.r.body; this.body.setImmovable(true).setAllowGravity(false);
    s.physics.add.collider(s.player.zone, this.r); const n = w / 64; this.tiles = [];
    for (let i = 0; i < n; i++) this.tiles.push(s.add.image(0, y, 'tiles', `terrain_${set}_horizontal_` + (i === 0 ? 'left' : i === n - 1 ? 'right' : 'middle')).setOrigin(0).setScale(R * 1.02).setDepth(3));
    this.update(0);
  }
  update(now, dt) {
    if (now > 0) this.ph += Math.min(dt || 16.7, 34);   // phase advances in clamped steps: a lag spike must not teleport the platform out from under the player
    const old = this.cx; this.cx = this.mid + this.amp * Math.sin(this.ph * 0.0011); const dx = this.cx - old;
    this.r.x = this.cx; this.body.updateFromGameObject(); this.tiles.forEach((t, i) => t.setPosition(this.cx - this.w / 2 + i * 64 - 0.64, this.y - 0.64));
    const P = this.s.player; if (!P.dead && now > 0 && Math.abs(P.b.bottom - (this.y + 8)) <= 10 && P.b.right > this.cx - this.w / 2 - 6 && P.b.left < this.cx + this.w / 2 + 6 && P.b.velocity.y >= 0) P.b.x += dx;
  }
}
export class ExitDoor {   // stays shut until unlock() (the Grove Guardian restores it); completion fires once
  constructor(s, x, y, locked = false) { this.s = s; this.x = x; this.y = y; this.locked = locked; this.spr = s.add.image(x, y, 'tiles', locked ? 'door_closed' : 'door_open').setOrigin(0.5, 1).setScale(R).setDepth(3);
    this.top = s.add.image(x, y - 64, 'tiles', locked ? 'door_closed_top' : 'door_open_top').setOrigin(0.5, 1).setScale(R).setDepth(3);   // V2 (L21): a two-tile door, taller than the player
    this.sign = s.add.image(x - 88, y, 'tiles', 'sign_exit').setOrigin(0.5, 1).setScale(R).setDepth(3).setAlpha(locked ? 0.45 : 1); }
  unlock() { if (!this.locked) return; this.locked = false; this.spr.setFrame('door_open'); this.top.setFrame('door_open_top'); this.s.sfx('select', 0.5);
    if (!RM()) { this.spr.setScale(R * 0.2, R); this.top.setScale(R * 0.2, R); this.s.tweens.add({ targets: [this.spr, this.top], scaleX: R, duration: 600, ease: 'Back.easeOut' }); }   // M5: the door swings open
    this.sign.setAlpha(1); this.s.fx.ring.emitParticleAt(this.x, this.y - 50); this.s.fx.stars.explode(14, this.x, this.y - 60); this.s.sfx('magic', 0.6); }
  update() { const P = this.s.player; if (!this.locked && !this.s.done && !P.dead && Math.abs(P.b.center.x - this.x) < 36 && Math.abs(P.b.bottom - this.y) < 20) this.s.complete(); }
}
