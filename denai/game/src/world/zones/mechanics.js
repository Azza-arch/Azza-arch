// Phase 4b (M6): maths mechanics of the five-zone map. Kenney tiles only, always at their own size and proportions
// (no stretching or squashing); the only extra drawing is short Baloo text on Kenney signs, levers and platforms (numbers need a minus sign
// and a colon, which the Kenney digits do not have).
import { R, BAKE, PS } from '../../config.js';
import { RM } from '../../runtime/motion.js';

export const FH = '"Baloo 2", "Nunito Sans", system-ui, sans-serif';
const T = (s, x, y, f, d = 2) => s.add.image(x - 0.64, y - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02).setDepth(d);   // one 64 px tile, top-left at (x, y)
export const label = (s, x, y, text, size = 26, d = 7) => s.add.text(x, y, text, { fontFamily: FH, fontSize: size + 'px', fontStyle: '800', color: '#ffffff', stroke: '#233B2C', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setDepth(d);

// A Kenney wooden sign with a short text on its board.
export class Sign {
  constructor(s, x, gy, text, { size = 17, frame = 'sign' } = {}) {
    this.s = s; this.gy = gy; this.spr = s.add.image(x, gy, 'tiles', frame).setOrigin(0.5, 1).setScale(R).setDepth(2);
    this.size = size; this.txt = s.add.text(x, gy - 46, '', { fontFamily: FH, fontSize: size + 'px', fontStyle: '800', color: '#4a2c14', align: 'center', lineSpacing: -6, resolution: 2 }).setOrigin(0.5).setDepth(2.1); this.set(text);
  }
  // shrink to stay on the sign's board; V2 (L10): if it does not fit at full size, the text stands above the sign as a label instead
  set(text) {
    let f = this.size; const t = this.txt; t.setText(text).setFontSize(f); while ((t.width > 52 || t.height > 40) && f > 17) t.setFontSize(--f);
    const fits = !String(text).includes('\n') && t.width <= 52 && t.height <= 40;   // two-line texts are always too cramped on the board
    if (fits) { t.setColor('#4a2c14').setStroke('#4a2c14', 0).setY(this.gy - 46).setDepth(2.1); return; }
    t.setFontSize(20).setColor('#ffffff').setStroke('#233B2C', 6).setLineSpacing(-4).setY(this.gy - 84 - (t.height > 30 ? 12 : 0)).setDepth(7);
  }
  update() {}
}

// A Kenney ladder (top, middle, bottom tiles). Hold up (jump) to climb, down to go down; let go to hang on it.
export class Ladder {
  constructor(s, x, top, bottom) {
    Object.assign(this, { s, x, top, bottom, climbs: 0, on: false });
    // V2 (L4): the top and bottom ladder tiles are half empty, so the tiles are drawn half a tile lower: the rungs then run exactly
    // from the ledge surface (top + 64) to the ground (bottom), with no gap under the ladder and nothing sticking up above the ledge
    for (let y = top + 32, i = 0; y < bottom + 32; y += 64, i++) T(s, x - 32, y, i === 0 ? 'ladder_top' : y + 64 >= bottom + 32 ? 'ladder_bottom' : 'ladder_middle', 1.8);
  }
  update() {
    const P = this.s.player, b = P.b; if (P.dead) { this.on = false; return; }
    const on = Math.abs(b.center.x - this.x) < 26 && b.bottom > this.top - 2 && b.bottom <= this.bottom + 2; if (!on) { this.on = false; return; }
    const I = P.input(), ground = b.blocked.down || b.touching.down;
    if (I.jump) { if (!this.on) this.climbs++; this.on = true; b.velocity.y = -240; P.jumping = false; }
    else if (I.down && !ground) { this.on = true; b.velocity.y = 240; }
    else if (this.on && !ground) b.velocity.y = 0;
  }
}

// A lever the player hits (bolt or melee). Every hit runs onHit; a short cooldown stops one swing counting twice.
export class Lever {
  constructor(s, x, gy, text, onHit) {
    Object.assign(this, { s, x, y: gy, dead: false, onHit, at: -1e9, enabled: true, flip: false, hits: 0 });
    this.spr = s.add.image(x, gy, 'tiles', 'lever_left').setOrigin(0.5, 1).setScale(R).setDepth(6);
    this.tag = label(s, x, gy - 84, text);
    s.targets.push(this); s.pickups.push(this);
  }
  rect() { return this._r || (this._r = new Phaser.Geom.Rectangle(this.x - 30, this.y - 70, 60, 74)); }
  hit() {
    const s = this.s; if (!this.enabled || s.time.now - this.at < 300) return; this.at = s.time.now; this.hits++;
    this.flip = !this.flip; this.spr.setFrame(this.flip ? 'lever_right' : 'lever_left'); s.sfx('select', 0.5); s.fx.sparks.explode(4, this.x, this.y - 40);
    this.onHit && this.onHit(this);
  }
  disable() { this.enabled = false; this.spr.setFrame('lever'); this.tag.setAlpha(0.45); }
  update() {}
}

// A gate of Kenney lock blocks (as in the Kenney sample). Same interface as RootGate: light(), open(quiet), close(), isOpen.
export class LockGate {
  constructor(s, x, gy, rows, frame = 'lock_red') {
    Object.assign(this, { s, x, gy, w: 64, h: rows * 64, need: 1, litCount: 0, isOpen: false });
    this.r = s.add.rectangle(x + 32, gy - this.h / 2, 64, this.h).setVisible(false); s.physics.add.existing(this.r, true); s.solids.add(this.r);
    this.tiles = s.add.container(0, 0).setDepth(3); for (let i = 1; i <= rows; i++) this.tiles.add(T(s, x, gy - i * 64, frame, 3));
  }
  solid(on) { const w = this.s.physics.world, b = this.r.body, inTree = w.staticTree.search(b).includes(b); if (on) { b.enable = true; if (!inTree) w.staticTree.insert(b); } else { if (inTree) w.staticTree.remove(b); b.enable = false; } }
  light() { this.litCount++; if (this.litCount >= this.need) this.open(false); }
  open(quiet) {
    if (this.isOpen) return; this.isOpen = true; this.solid(false); const s = this.s;
    if (!quiet) { s.sfx('disappear', 0.6); s.shake(0.005, 220); s.fx.stars.explode(10, this.x + 32, this.gy - this.h / 2); }
    s.tweens.add({ targets: this.tiles, y: -this.h - 40, alpha: 0, duration: quiet ? 1 : 650, ease: 'Sine.easeIn' });
  }
  close() { if (!this.isOpen) return; this.isOpen = false; this.solid(true); this.s.tweens.killTweensOf(this.tiles); this.tiles.setY(0).setAlpha(1); }
  update() {}
}

// A spring: landing on it throws the player about 4 tiles up (Zone 1 teaches it before the two-tile step).
export class Spring {
  constructor(s, x, gy) { Object.assign(this, { s, x, y: gy, at: -1e9, uses: 0 }); this.spr = s.add.image(x, gy, 'tiles', 'spring').setOrigin(0.5, 1).setScale(R).setDepth(5); }
  update(now) {
    const P = this.s.player; if (P.dead || now - this.at < 300) return;
    if (Math.abs(P.b.center.x - this.x) < 28 && Math.abs(P.b.bottom - this.y) < 26 && P.b.velocity.y >= 0) {
      this.at = now; this.uses++; P.b.velocity.y = -1000; P.jumping = false; this.spr.setFrame('spring_out'); this.s.sfx('jump', 0.6);
      this.s.time.delayedCall(220, () => this.spr.setFrame('spring'));
    }
  }
}

// A platform of whole Kenney tiles that moves to a target y and carries the player standing on it. `lip` is how far below the tile's top
// edge its walking surface is (8 px for the thin "horizontal" platforms, as the Grove ledges).
export class LiftPlatform {
  constructor(s, cx, y, n, frames, { depth = 3, lip = 8 } = {}) {
    Object.assign(this, { s, cx, y, w: n * 64, lip });
    this.r = s.add.rectangle(cx, y + lip + 20, this.w, 40, 0, 0).setDepth(depth); s.physics.add.existing(this.r, true); this.body = this.r.body;   // static body moved by hand
    s.physics.add.collider(s.player.zone, this.r);
    this.tiles = Array.from({ length: n }, (_, i) => s.add.image(0, 0, 'tiles', frames(i, n)).setOrigin(0).setScale(R * 1.02).setDepth(depth));
    this.place(y);
  }
  get top() { return this.y + this.lip; }
  standing() { const P = this.s.player; return !P.dead && Math.abs(P.b.bottom - this.top) <= 10 && P.b.right > this.cx - this.w / 2 - 4 && P.b.left < this.cx + this.w / 2 + 4 && P.b.velocity.y >= -1; }
  place(y) {
    const dy = y - this.y, on = this.standing(); this.y = y;
    this.r.y = y + this.lip + 20; this.body.updateFromGameObject(); this.tiles.forEach((t, i) => t.setPosition(this.cx - this.w / 2 + i * 64 - 0.64, y - 0.64));
    if (on && dy) { const P = this.s.player; P.b.y += dy; if (dy < 0) P.b.velocity.y = Math.min(P.b.velocity.y, 0); }
  }
  moveTo(ty, speed = 260, dt = 16.7) { const d = ty - this.y; this.place(this.y + Math.sign(d) * Math.min(Math.abs(d), speed * Math.min(dt, 34) / 1000)); }   // placed every frame so the body never drifts from its tiles
  update() {}
}

// Zone 1: the river gauge. Water level L in whole metres (16 px per metre); at L = 0 the water sits a quarter tile below the bank grass
// (rule 2) and the plank raft is level with both banks. Levers add +2 or −3; a press past the gauge is refused, so the sum shown is never cut.
export class WaterGauge {
  constructor(s, x0, x1, bankY, start, onLevel) {
    Object.assign(this, { s, x0, x1, bankY, L: start, onLevel, solved: false, min: -12, max: 4, refused: 0 });
    this.wy = () => bankY + 16 - this.L * 16;
    this.c = s.add.container(0, this.wy()).setDepth(0.5); const n = Math.round((x1 - x0) / 64);
    for (let i = 0; i < n; i++) { const t = T(s, x0 + i * 64, 0, 'water_top', 0.5); this.c.add(t); s.water.push(t); for (let k = 1; k <= 9; k++) this.c.add(T(s, x0 + i * 64, k * 64 - 1, 'water', 0.5)); }
    this.raft = new LiftPlatform(s, (x0 + x1) / 2, this.wy() - 16, 3, () => 'bridge', { depth: 3.5, lip: 0 });
    s.pickups.push(this.raft);
  }
  get top() { return this.c.y; }
  add(d) {
    if (this.solved) return false; const n = this.L + d;
    if (n < this.min || n > this.max) { this.refused++; this.s.registry.set('toast', 'Tuas tersekat: paras ' + (n < this.min ? 'terlalu rendah' : 'terlalu tinggi')); return false; }
    this.L = n; this.onLevel && this.onLevel(n); return true;
  }
  snap() { this.c.y = this.wy(); this.raft.place(this.c.y - 16); }
  update(now, dt) {
    const wy = this.wy(), cur = this.c.y, ny = cur + Math.sign(wy - cur) * Math.min(Math.abs(wy - cur), 90 * Math.min(dt || 16.7, 34) / 1000);
    this.c.y = ny; this.raft.place(ny - 16);
  }
}

// Zone 3: a platform hanging by chains (whole Kenney chain tiles, at most 3 per chain) from a floating grass ledge (rule 1).
// It is down (level with the bank) for `down` ms at the start of every `period`, otherwise it waits `up` px higher.
export class HangPlatform {
  constructor(s, cx, downY, anchorY, period, text, { up = 96, down = 2000, set = 'grass' } = {}) {
    Object.assign(this, { s, cx, downY, anchorY, period, up, down });
    // V2 (L7): it hangs from the scene's canopy beam (ZonesScene.canopyBeam), no small floating ledge of its own
    this.chainTop = anchorY + 36;
    this.chains = [-32, 32].map(dx => Array.from({ length: 3 }, (_, k) => s.add.image(cx + dx, this.chainTop + k * 64, 'tiles', 'chain').setOrigin(0.5, 0).setScale(R).setDepth(2.5)));
    this.p = new LiftPlatform(s, cx, downY - up, 2, i => 'terrain_' + set + '_horizontal_' + (i ? 'right' : 'left'));
    s.pickups.push(this.p);
    this.tag = label(s, cx, downY - up + 40, text, 22, 3.6);
  }
  isDown(t) { return (((t % this.period) + this.period) % this.period) < this.down; }
  links() { return Math.ceil((this.p.y - this.chainTop) / 64); }
  update(now, dt) {
    const t = this.s.time.now - this.s.t0; this.p.moveTo(this.isDown(t) ? this.downY : this.downY - this.up, 300, dt);
    this.chains.forEach(col => col.forEach((im, k) => im.setVisible(this.chainTop + k * 64 < this.p.y + 4)));
    this.tag.y = this.p.y + 40;
  }
}

// Zone 2: plank bridge of whole Kenney bridge tiles, one per column, built one plank at a time (12 m gives 2, 18 m gives 3: five 6 m planks).
export class PlankBridge {
  constructor(s, x0, x1, y) {
    Object.assign(this, { s, x0, x1, y, built: false });
    const n = Math.round((x1 - x0) / 64); this.planks = Array.from({ length: n }, (_, i) => T(s, x0 + i * 64, y - 1, 'bridge', 2).setVisible(false));
    this.r = s.add.rectangle((x0 + x1) / 2, y + 16, x1 - x0, 32).setVisible(false); s.physics.add.existing(this.r, true); s.solids.add(this.r); this.setSolid(false);
  }
  setSolid(on) { const w = this.s.physics.world, b = this.r.body, inTree = w.staticTree.search(b).includes(b); if (on) { b.enable = true; if (!inTree) w.staticTree.insert(b); } else { if (inTree) w.staticTree.remove(b); b.enable = false; } }
  build(quiet) {
    if (this.built) return; this.built = true; this.setSolid(true); const s = this.s;
    this.planks.forEach((p, i) => {
      if (quiet || RM()) { p.setVisible(true); return; }
      s.time.delayedCall(i * 260, () => { const y = p.y; p.setVisible(true).setAlpha(0); p.y = y - 40; s.tweens.add({ targets: p, y, alpha: 1, duration: 240, ease: 'Back.easeOut' }); s.sfx('bump', 0.4); s.fx.dust.explode(3, p.x + 32, this.y); });
    });
  }
  update() {}
}

// Zone 4: the fountain. A stone basin; when it runs, whole Kenney water tiles rise as one column above it.
export class Fountain {
  constructor(s, x, gy) {
    Object.assign(this, { s, x, gy, on: false });
    // V2 (L11): a basin of three stone tiles and a stone spout in the middle; the water rises from the spout when it runs
    ['left', 'middle', 'right'].forEach((k, i) => T(s, x - 96 + i * 64, gy - 64, 'terrain_stone_horizontal_' + k, 2.2));
    T(s, x - 32, gy - 128, 'terrain_stone_vertical_top', 2.15);
    this.jet = [0, 1].map(k => T(s, x - 32, gy - 64 * (k + 3) + 24, k === 1 ? 'water_top' : 'water', 1.9).setVisible(false));
  }
  start(quiet) {
    if (this.on) return; this.on = true;
    this.jet.forEach((t, k) => { if (quiet || RM()) { t.setVisible(true); return; } this.s.time.delayedCall(k * 220, () => { t.setVisible(true); this.s.fx.dust.explode(3, this.x, t.y + 20); }); });
  }
  update() {}
}

// Zone 5: the balance x + 3 = 8, built from Kenney stone tiles and chains. It is level from the start (the two sides ARE equal);
// the answer shows what the box weighs.
export class Balance {
  constructor(s, x, gy) {
    Object.assign(this, { s, x, gy, level: false });
    for (let k = 1; k <= 3; k++) T(s, x - 32, gy - k * 64, k === 3 ? 'terrain_stone_vertical_top' : 'terrain_stone_vertical_middle', 1.6);
    ['left', 'middle', 'middle', 'middle', 'right'].forEach((k, i) => T(s, x - 160 + i * 64, gy - 256, 'terrain_stone_horizontal_' + k, 1.7));
    // V2 (L15): each pan hangs on a whole chain tile below the beam; the box sits fully on its pan; the equation is on a sign
    [-128, 128].forEach(dx => {
      // two chains per pan, both under the beam (the beam spans x ± 160), two whole chain tiles each, from the beam to the pan
      [-28, 28].forEach(cx => [0, 1].forEach(k => s.add.image(x + dx + cx, gy - 204 + k * 50, 'tiles', 'chain').setOrigin(0.5, 0).setScale(R).setDepth(1.65)));
      ['left', 'right'].forEach((k, i) => T(s, x + dx - 64 + i * 64, gy - 104, 'terrain_stone_horizontal_' + k, 1.7));
    });
    this.box = T(s, x - 186, gy - 160, 'block_empty', 1.8); this.boxTxt = label(s, x - 154, gy - 128, 'x', 28, 1.9);
    this.w3 = s.add.image(x - 92, gy - 96, 'tiles', 'weight').setOrigin(0.5, 1).setScale(R).setDepth(1.8); label(s, x - 92, gy - 118, '3', 22, 1.9);
    this.w8 = s.add.image(x + 128, gy - 96, 'tiles', 'weight').setOrigin(0.5, 1).setScale(R).setDepth(1.8); label(s, x + 128, gy - 118, '8', 22, 1.9);
    this.sign = new Sign(s, x - 224, gy, 'x + 3 = 8');
  }
  settle(quiet) {
    if (this.level) return; this.level = true; this.boxTxt.setText('5'); this.sign.set('x = 5');
    if (!quiet && !RM()) { this.s.fx.stars.explode(10, this.x - 154, this.gy - 128); this.s.tweens.add({ targets: this.boxTxt, scale: 1.4, yoyo: true, duration: 220 }); }
  }
  update() {}
}

// Zone 5: a drawbridge of Kenney bridge tiles hinged on the far bank. Up: it stands against the bank. Down: it spans the moat.
export class DrawBridge {
  constructor(s, x0, x1, y) {
    Object.assign(this, { s, x0, x1, y, down: false });
    this.c = s.add.container(x1, y).setDepth(2.2);
    const n = Math.round((x1 - x0) / 64); for (let i = 0; i < n; i++) this.c.add(s.add.image(-(i + 1) * 64 - 0.64, -1, 'tiles', 'bridge').setOrigin(0).setScale(R * 1.02));
    this.c.setAngle(90);
    this.r = s.add.rectangle((x0 + x1) / 2, y + 16, x1 - x0, 32).setVisible(false); s.physics.add.existing(this.r, true); s.solids.add(this.r);
    const b = this.r.body; s.physics.world.staticTree.remove(b); b.enable = false;
  }
  lower(quiet) {
    if (this.down) return; this.down = true; const b = this.r.body; b.enable = true; this.s.physics.world.staticTree.insert(b);
    if (quiet || RM()) { this.c.setAngle(0); return; }
    this.s.tweens.add({ targets: this.c, angle: 0, duration: 1100, ease: 'Bounce.easeOut', onComplete: () => { this.s.shake(0.006, 200); this.s.fx.dust.explode(8, (this.x0 + this.x1) / 2, this.y); } });
  }
  update() {}
}

export const glow = (s, x, y, c = 0xfff3a0) => { const g = s.add.image(x, y, 'p_star_01_' + BAKE).setScale(PS * 0.9).setTint(c).setBlendMode('ADD').setDepth(6); s.tweens.add({ targets: g, alpha: { from: 0.2, to: 0.8 }, yoyo: true, repeat: -1, duration: 900 }); return g; };
