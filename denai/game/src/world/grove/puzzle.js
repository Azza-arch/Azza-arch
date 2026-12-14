// Ported from zip src/world/Puzzle.js: PulseSwitch, RootGate (P1a), RuneItem, RuneAltar (P2a). Changes: ES module.
import { R, BAKE, PS } from '../../config.js';
// Pulse puzzle pieces: a switch that any blaster bolt or melee hit toggles, and a root gate that opens when enough switches are lit.
// PulseSwitch follows the same target interface as enemies (dead / rect() / hit()) so Projectiles and melee need no changes.
export class PulseSwitch {
  constructor(s, x, y, onLit, req) {
    this.s = s; this.x = x; this.y = y; this.dead = false; this.lit = false; this.onLit = onLit; this.req = req || null; this.ok = true; this.told = -1e9; this.col = 'red';
    this.spr = s.add.image(x, y, 'tiles', 'switch_red').setOrigin(0.5, 1).setScale(R).setDepth(6);
    this.glow = s.add.image(x, y - 28, 'p_star_01_' + BAKE).setScale(PS * 1.3).setTint(0xff7a5a).setBlendMode('ADD').setDepth(7).setAlpha(0.7);
    this.pulse = s.tweens.add({ targets: this.glow, alpha: 0.2, scale: PS * 0.9, yoyo: true, repeat: -1, duration: 700 });
    s.targets.push(this); s.pickups.push(this); this.update();
  }
  // a planning puzzle's own colour (Kenney has red, blue, green and yellow switches): it matches the puzzle's gate or theme, so the
  // switches along the map do not all look alike. Lit, it shows its own colour pressed.
  paint(col) {
    this.col = col; this.tint = { red: 0xff7a5a, blue: 0x6ab8ff, green: 0x7dffb0, yellow: 0xffd36b }[col];
    this.spr.setFrame(this.lit ? `switch_${col}_pressed` : `switch_${col}`); if (!this.lit) this.glow.setTint(this.tint); return this;
  }
  rect() { return this._r || (this._r = new Phaser.Geom.Rectangle(this.x - 30, this.y - 70, 60, 74)); }
  hit(dmg, dirX, kind) {
    if (this.lit) return; const s = this.s;
    if (this.req && !this.req()) { s.fx.sparks.explode(3, this.x, this.y - 30); s.sfx('bump', 0.3); if (s.time.now - this.told > 4000) { this.told = s.time.now; s.registry.set('toast', 'Altar masih tidur'); } return; }
    this.lit = true;
    this.spr.setFrame(this.col === 'red' ? 'switch_green_pressed' : `switch_${this.col}_pressed`); this.glow.setTint(0x7dffb0); this.pulse.stop(); this.glow.setAlpha(0.8).setScale(PS * 1.1);
    s.fx.ring.emitParticleAt(this.x, this.y - 30); s.fx.stars.explode(8, this.x, this.y - 30); s.sfx('magic', 0.6);
    if (this.onLit) this.onLit(this);
  }
  rearm() {   // planning puzzles: after a plan that did not work, the switch can be used again
    if (!this.lit) return; this.lit = false; this.spr.setFrame(`switch_${this.col}`); this.glow.setTint(this.tint || 0xff7a5a).setAlpha(0.7).setScale(PS * 1.3); this.pulse.restart();
  }
  update() {
    const p = this.s.player;   // walk: a question-gate switch presses when walked into (once per touch); puzzle switches never do,
    // so a plan never runs before the player has set it
    if (this.walk && p && p.b && !this.lit && this.s.time && !this.s.done) {
      const b = p.b, on = Phaser.Geom.Intersects.RectangleToRectangle(this.rect(), new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height));
      if (on && !this.touching) this.hit(1, p.face || 1, 'walk');
      this.touching = on;
    }
    if (this.lit || !this.req) return; const ok = !!this.req(); if (ok === this.ok) return; this.ok = ok; this.glow.setTint(ok ? 0xff7a5a : 0x777777).setAlpha(ok ? 0.7 : 0.3); if (ok) this.pulse.resume(); else this.pulse.pause(); }
}
export class RootGate {   // solid wall; `need` switches (or runes) open it. Built only from Kenney tiles: dirt column (style 'dirt') or stone wall (style 'stone') with lock icons that turn green.
  constructor(s, x, gy, w, h, need, style = 'dirt') {
    this.s = s; this.x = x; this.gy = gy; this.w = w; this.h = h; this.need = need; this.litCount = 0; this.isOpen = false; this.locks = [];
    const r = s.add.rectangle(x + w / 2, gy - h / 2, w, h).setVisible(false); s.physics.add.existing(r, true); s.solids.add(r); this.r = r;
    this.tiles = s.add.container(0, 0).setDepth(3);
    const rows = Math.round(h / 64), cols = Math.round(w / 64);
    for (let i = 0; i < rows; i++) for (let c = 0; c < cols; c++) {
      const f = style === 'stone' ? 'terrain_stone_block_center' : (i === 0 ? 'terrain_dirt_vertical_top' : 'terrain_dirt_vertical_middle');
      this.tiles.add(s.add.image(x + c * 64 - 0.64, gy - (rows - i) * 64 - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02));
    }
    const lf = style === 'stone' ? ['lock_blue', 'lock_yellow'] : Array(need).fill('lock_red');
    for (let i = 0; i < need; i++) this.locks.push(this.tiles.add(s.add.image(x + w / 2, gy - h / 2 + (i - (need - 1) / 2) * 76, 'tiles', lf[i % lf.length]).setScale(R * 1.1).setDepth(4)) && this.tiles.list[this.tiles.list.length - 1]);
  }
  solid(on) {   // static bodies live in the world's tree; toggle both the flag and tree membership
    const w = this.s.physics.world, b = this.r.body, inTree = w.staticTree.search(b).includes(b);
    if (on) { b.enable = true; if (!inTree) w.staticTree.insert(b); } else { if (inTree) w.staticTree.remove(b); b.enable = false; }
  }
  light() {
    if (this.isOpen) return; const k = this.locks[this.litCount]; this.litCount++;
    if (k) { k.setFrame('lock_green'); this.s.fx.stars.explode(6, k.x, k.y); }
    if (this.litCount >= this.need) this.open(false);
  }
  open(quiet) {
    if (this.isOpen) return; this.isOpen = true; this.solid(false); const s = this.s;
    if (!quiet) { s.sfx('disappear', 0.6); s.shake(0.006, 260); s.fx.dust.explode(10, this.x + this.w / 2, this.gy - 10); s.registry.set('toast', 'Akar terbuka'); }
    s.tweens.add({ targets: this.tiles, y: -this.h - 40, alpha: 0, duration: quiet ? 1 : 700, ease: 'Sine.easeIn' });
  }
  close() {
    if (!this.isOpen) return; this.isOpen = false; this.solid(true); this.s.tweens.killTweensOf(this.tiles);
    this.s.tweens.add({ targets: this.tiles, y: 0, alpha: 1, duration: 350, ease: 'Bounce.easeOut', onComplete: () => { this.s.shake(0.008, 160); this.s.fx.dust.explode(8, this.x + this.w / 2, this.gy - 10); } });
  }
  update() {}
}

// P2a: RuneItem and RuneAltar, ported from zip src/world/Puzzle.js unchanged.
export class RuneItem {   // a progression item (not a gem): picking it up sets registry flag run<id>
  constructor(s, x, y, id, color, name) {
    this.s = s; this.x = x; this.y = y; this.id = id; this.name = name; this.got = false;
    this.halo = s.add.image(x, y, 'p_star_01_' + BAKE).setScale(PS * 1.8).setTint(color).setBlendMode('ADD').setDepth(8).setAlpha(0.7);
    this.spr = s.add.image(x, y, 'tiles', 'star').setScale(R * 1.4).setTintFill(color).setDepth(9); this.core = s.add.image(x, y, 'tiles', 'star').setScale(R * 0.7).setTintFill(0xffffff).setDepth(10);
    this.orbit = [0, 1, 2].map(i => s.add.image(x, y, 'p_star_01_' + BAKE).setScale(PS * 0.35).setTint(0xffffff).setBlendMode('ADD').setDepth(9));
  }
  update(now) {
    if (this.got) return; const t = now * 0.003, by = this.y + Math.sin(t * 1.4) * 6;
    this.spr.y = by; this.core.y = by; this.halo.y = by; this.halo.setScale(PS * (1.7 + 0.25 * Math.sin(t * 2)));
    this.orbit.forEach((o, i) => o.setPosition(this.x + Math.cos(t * 2 + i * 2.09) * 30, by + Math.sin(t * 2 + i * 2.09) * 30));
    const P = this.s.player;
    if (!P.dead && Math.abs(P.b.center.x - this.x) < 42 && Math.abs(P.b.center.y - this.y) < 60) this.take();
  }
  take() {
    if (this.got) return; this.got = true; const s = this.s;
    s.registry.set('rune' + this.id, true); s.registry.set('toast', this.name + ' ditemui');
    s.fx.ring.emitParticleAt(this.x, this.y); s.fx.stars.explode(16, this.x, this.y); s.sfx('magic', 0.7);
    [this.spr, this.core, this.halo, ...this.orbit].forEach(o => o.destroy());
  }
}
export class RuneAltar {   // wakes up when the player carries Rune A; the shrine switches stay dormant until it does
  constructor(s, x, gy) {
    this.s = s; this.x = x; this.gy = gy; this.powered = false; this.told = -1e9;
    s.add.image(x, gy, 'tiles', 'terrain_stone_block').setOrigin(0.5, 1).setScale(R).setDepth(3);
    this.orb = s.add.image(x, gy - 92, 'p_star_01_' + BAKE).setScale(PS * 1.4).setTint(0x777777).setBlendMode('ADD').setDepth(9).setAlpha(0.4);
    this.socket = s.add.image(x, gy - 92, 'p_star_01_' + BAKE).setScale(PS * 0.55).setTint(0x333333).setDepth(8);
    s.add.image(x - 58, gy, 'tiles', 'torch_off').setOrigin(0.5, 1).setScale(R).setDepth(3); this.torch = s.add.image(x + 58, gy, 'tiles', 'torch_off').setOrigin(0.5, 1).setScale(R).setDepth(3);
  }
  update(now) {
    const P = this.s.player, near = !P.dead && Math.abs(P.b.center.x - this.x) < 90;
    if (this.powered) { this.orb.setAlpha(0.7 + 0.2 * Math.sin(now * 0.005)); return; }
    this.orb.setAlpha(0.3 + 0.15 * Math.sin(now * 0.004));
    if (!near) return;
    if (this.s.registry.get('runeA')) this.power();
    else if (now - this.told > 6000) { this.told = now; this.s.registry.set('toast', 'Soket kosong… satu kunci belum ditemui'); }
  }
  power() {
    if (this.powered) return; this.powered = true; const s = this.s;
    this.orb.setTint(0x7fe8ff); this.socket.setTint(0x7fe8ff); this.torch.setFrame('torch_on_a');
    s.fx.ring.emitParticleAt(this.x, this.gy - 92); s.fx.stars.explode(14, this.x, this.gy - 92); s.sfx('magic', 0.7); s.shake(0.005, 200);
    s.registry.set('toast', 'Altar bangun — suis kuil bergerak');
  }
}
