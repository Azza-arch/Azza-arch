// Teman (Pakej B): a small friend from Kedai that floats after the player in a soap bubble. Looks only: no body, no
// collision, never helps or hinders. The bubble marks it as a friend (the same Kenney art is never a bubbled foe).
import { RM } from './motion.js';
import { R } from '../config.js';

export class Pet {
  constructor(scene, it, x, y) {
    this.s = scene; this.it = it; this.x = x - 60; this.y = y - 120; this.t = 0; this.f = 0;
    this.spr = scene.add.sprite(this.x, this.y, 'enemies', it.frames[0]).setDepth(21).setScale(R * 0.7);
    const d = Math.max(this.spr.displayWidth, this.spr.displayHeight) * 1.9;   // circle_03 is a soft ring: its edge sits well inside the image
    this.bub = scene.add.image(this.x, this.y, 'p_circle_03').setDepth(21).setTint(0xBFEFFF).setAlpha(0.55).setDisplaySize(d, d);
  }
  /** px, py: the player's feet; face: 1 right, -1 left. */
  update(now, dtMs, px, py, face, visible = true) {
    const dt = Math.min(dtMs, 34) / 1000, tx = px - face * 62, ty = py - 128;
    const k = 1 - Math.pow(0.02, dt);   // eases towards the spot behind the player's shoulder
    this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
    const bob = RM() ? 0 : Math.sin(now / 380) * 6;
    if (now - this.t > 260) { this.t = now; this.f ^= 1; this.spr.setFrame(this.it.frames[this.f]); }
    this.spr.setPosition(this.x, this.y + bob).setFlipX(face > 0).setVisible(visible);   // Kenney foes face left
    this.bub.setPosition(this.x, this.y + bob).setVisible(visible);
  }
  destroy() { this.spr.destroy(); this.bub.destroy(); }
}
