// Phase 4b (M6): maths mechanics of the five-zone map. Kenney tiles only, always at their own size and proportions
// (no stretching or squashing); the only extra drawing is short Baloo text on Kenney signs, levers and platforms (numbers need a minus sign
// and a colon, which the Kenney digits do not have).
import { R, BAKE, PS } from '../../config.js';
import { RM } from '../../runtime/motion.js';

export const FH = '"Baloo 2", "Nunito Sans", system-ui, sans-serif';
const T = (s, x, y, f, d = 2) => s.add.image(x - 0.64, y - 0.64, 'tiles', f).setOrigin(0).setScale(R * 1.02).setDepth(d);   // one 64 px tile, top-left at (x, y)
export const label = (s, x, y, text, size = 26, d = 7) => s.add.text(x, y, text, { fontFamily: FH, fontSize: size + 'px', fontStyle: '800', color: '#ffffff', stroke: '#233B2C', strokeThickness: 6, resolution: 2, padding: { x: 4, y: 2 } }).setOrigin(0.5).setDepth(d);

// Tap (or click) a world object: the same as hitting it. The tap does not reach the game behind it.
export const tap = (o, fn) => o.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => { e && e.stopPropagation && e.stopPropagation(); fn(); });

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
    tap(this.spr, () => this.hit()); tap(this.tag, () => this.hit());   // a tap works as well as a bolt or a melee hit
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

// A lever that sets a number: every hit or tap moves it one step up (after the last value it goes back to the first).
// Its label shows the value, so the child sees the plan before trying it.
export class Dial {
  constructor(s, x, gy, { min = 0, max = 9, value = min, fmt = String, onChange } = {}) {
    Object.assign(this, { min, max, value, fmt, onChange, set: false });
    this.lever = new Lever(s, x, gy, fmt(value), () => { this.value = this.value >= this.max ? this.min : this.value + 1; this.set = true; this.show(); this.onChange && this.onChange(this.value); });
    this.x = x;
  }
  show() { this.lever.tag.setText(this.fmt(this.value)); }
  to(v) { this.value = v; this.show(); }
  disable() { this.lever.disable(); }
}

// A gate of Kenney lock blocks (as in the Kenney sample). Same interface as RootGate: light(), open(quiet), close(), isOpen.
export class LockGate {
  constructor(s, x, gy, rows, frame = 'lock_red') {
    Object.assign(this, { s, x, gy, w: 64, h: rows * 64, need: 1, litCount: 0, isOpen: false });
    this.r = s.add.rectangle(x + 32, gy - this.h / 2, 64, this.h).setVisible(false); s.physics.add.existing(this.r, true); s.solids.add(this.r);
    this.tiles = s.add.container(0, 0).setDepth(3); for (let i = 1; i <= rows; i++) this.tiles.add(T(s, x, gy - i * 64, frame, 3));
  }
  shake() {   // a plan that did not open it: the blocks rattle
    if (this.isOpen || RM()) return; this.s.sfx('bump', 0.4);
    this.s.tweens.add({ targets: this.tiles, x: { from: -6, to: 0 }, duration: 360, ease: 'Elastic.easeOut' });
  }
  solid(on) { const w = this.s.physics.world, b = this.r.body, inTree = w.staticTree.search(b).includes(b); if (on) { b.enable = true; if (!inTree) w.staticTree.insert(b); } else { if (inTree) w.staticTree.remove(b); b.enable = false; } }
  light() { this.litCount++; if (this.litCount >= this.need) this.open(false); }
  open(quiet) {
    if (this.isOpen) return; this.isOpen = true; this.solid(false); const s = this.s;
    if (quiet || RM()) { this.tiles.setAlpha(0); return; }
    s.sfx('disappear', 0.6); s.shake(0.005, 220);
    // V3 (A5): the lock blocks pop one at a time from the top (grow a little, then shrink away with a puff), not fly off as one piece
    const blocks = [...this.tiles.list].sort((p, q) => p.y - q.y);
    blocks.forEach((im, i) => s.time.delayedCall(i * 110, () => {
      if (!this.isOpen) return; const cx = im.x + im.displayWidth / 2, cy = im.y + im.displayHeight / 2, sc = im.scaleX;
      im.setOrigin(0.5).setPosition(cx, cy); s.fx.stars.explode(4, cx, cy); s.fx.dust.explode(3, cx, cy + 20); s.sfx('bump', 0.25);
      s.tweens.add({ targets: im, scale: sc * 1.18, duration: 90, ease: 'Quad.easeOut', onComplete: () => s.tweens.add({ targets: im, scale: 0, alpha: 0, angle: 25, duration: 180, ease: 'Back.easeIn' }) });
    }));
  }
  close() {
    if (!this.isOpen) return; this.isOpen = false; this.solid(true); this.s.tweens.killTweensOf(this.tiles); this.tiles.setY(0).setAlpha(1);
    this.tiles.list.forEach(im => { this.s.tweens.killTweensOf(im); if (im.originX === 0.5) im.setPosition(im.x - im.displayWidth / 2, im.y - im.displayHeight / 2); im.setOrigin(0).setScale(R * 1.02).setAngle(0).setAlpha(1); });
  }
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
    if (this.fallT) this.fallT.remove(false); this.planks.forEach(p => { s.tweens.killTweensOf(p); p.setAngle(0).setAlpha(1); p.y = this.y - 1 - 0.64; });   // a failed try may still be falling
    this.planks.forEach((p, i) => {
      if (quiet || RM()) { p.setVisible(true); return; }
      s.time.delayedCall(i * 260, () => { const y = p.y; p.setVisible(true).setAlpha(0); p.y = y - 40; s.tweens.add({ targets: p, y, alpha: 1, duration: 240, ease: 'Back.easeOut' }); s.sfx('bump', 0.4); s.fx.dust.explode(3, p.x + 32, this.y); });
    });
  }
  // Planning prototype: a plan with too few planks. They are laid from the near bank, then drop into the gap.
  fall(n) {
    const s = this.s, ps = this.planks.slice(0, Math.min(n, this.planks.length - 1)), y0 = this.y - 1 - 0.64;
    ps.forEach(p => { s.tweens.killTweensOf(p); p.setVisible(true).setAlpha(1).setAngle(0); p.y = y0; });
    if (RM()) { this.fallT = s.time.delayedCall(900, () => ps.forEach(p => p.setVisible(false))); return; }
    ps.forEach((p, i) => { const y = p.y; p.setAlpha(0); p.y = y - 40; s.tweens.add({ targets: p, y, alpha: 1, duration: 220, delay: i * 200, ease: 'Back.easeOut' }); });
    this.fallT = s.time.delayedCall(ps.length * 200 + 600, () => { s.sfx('bump', 0.5); s.shake(0.004, 160);
      ps.forEach((p, i) => s.tweens.add({ targets: p, y: p.y + 150, angle: (i % 2 ? 1 : -1) * (20 + i * 8), alpha: 0, duration: 520, delay: (ps.length - 1 - i) * 90, ease: 'Quad.easeIn', onComplete: () => { if (this.built) return; p.setVisible(false).setAngle(0).setAlpha(1); p.y = y0; } })); });
  }
  // Planning prototype: planks left over after an over-sized plan tumble off the far end and lie on the spikes below: waste you can see.
  waste(k) {
    if (!k) return; const s = this.s, n = this.planks.length;
    for (let i = 0; i < k; i++) {
      const x = this.x0 + ((i * 2 + 1) % n) * 64 + 32, ang = (i % 2 ? 1 : -1) * (14 + i * 6), p = s.add.image(x, this.y + 78, 'tiles', 'bridge').setScale(R * 1.02).setDepth(2.4).setAngle(ang);
      if (RM()) continue;
      p.setAlpha(0); p.y = this.y + 10; s.tweens.add({ targets: p, y: this.y + 78, alpha: 1, duration: 420, delay: 1400 + i * 180, ease: 'Bounce.easeOut' });
    }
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
  sputter() {   // a wrong mix: a weak, short splash that dies away
    if (this.on || RM()) return; const s = this.s, j = this.jet[0]; s.tweens.killTweensOf(j);
    j.setVisible(true).setAlpha(0.8); const y = j.y; j.y = y + 40; s.sfx('bump', 0.3);
    s.tweens.add({ targets: j, y: y + 24, alpha: 0, duration: 700, ease: 'Quad.easeOut', onComplete: () => { if (!this.on) { j.setVisible(false).setAlpha(1); j.y = y; } } });
  }
  start(quiet) {
    if (this.on) return; this.on = true;
    this.jet.forEach((t, k) => { if (quiet || RM()) { t.setVisible(true); return; } this.s.time.delayedCall(k * 220, () => { t.setVisible(true); this.s.fx.dust.explode(3, this.x, t.y + 20); }); });
  }
  update() {}
}

// Zone 5: the balance x + 3 = 8, worked IN the world (no dialog). The box x (secretly 5) and 3 weights stand on the left end of a
// seesaw, 8 weights on the right; it starts level because the two sides are equal. The player takes weights off by tapping them or by
// hitting a side with a bolt or melee. The beam tilts with the real masses, so taking from one side only tips it; taking the same from
// both keeps it level. When x stands alone and the beam is level, the weights left on the right ARE x.
const SLOTS = { l: [[-120, -10], [-120, -70], [-60, -10]], r: [[30, -10], [30, -70], [86, -10], [86, -70], [142, -10], [142, -70], [198, -10], [198, -70]] };
export class Balance {
  constructor(s, x, gy, { X = 5, left = 3, right = 8, onSolve, say } = {}) {
    Object.assign(this, { s, x, gy, X, L0: left, R0: right, onSolve, say, level: false, told: -1e9, at: -1e9, fallen: [], w: { l: [], r: [] } });
    T(s, x - 32, gy - 64, 'terrain_stone_vertical_top', 1.6);   // a low stone post: the beam rests on it
    const c = this.c = s.add.container(x, gy - 64).setDepth(1.7);
    for (let i = 0; i < 7; i++) c.add(s.add.image(-224 + i * 64 - 0.64, -16, 'tiles', 'bridge').setOrigin(0).setScale(R * 1.02));
    this.box = s.add.image(-188, -10, 'tiles', 'block_empty').setOrigin(0.5, 1).setScale(R * 1.02);
    this.boxTxt = label(s, -188, -42, 'x', 30); c.add([this.box, this.boxTxt]);
    this.eq = label(s, x - 188, gy - 172, '', 22, 1.9);   // above the x box (the mission card shows it too)
    // the two sides are also hit targets (bolt or melee), like a lever
    this.sides = ['l', 'r'].map(k => { const t = { x: x + (k === 'l' ? -112 : 112), y: gy - 60, dead: false, rect: () => t._r || (t._r = new Phaser.Geom.Rectangle(t.x - 112, gy - 210, 224, 194)), hit: () => this.take(k), update() {} }; s.targets.push(t); return t; });
    this.fill(left, right); this.tilt(true);
  }
  get l() { return this.w.l.length; }
  get r() { return this.w.r.length; }
  fill(l, r) {   // put the weights on the beam (top of each column last, so it is the first one taken)
    ['l', 'r'].forEach(k => { this.w[k].forEach(o => o.destroy()); this.w[k] = SLOTS[k].slice(0, k === 'l' ? l : r).map(([px, py]) => {
      const o = this.s.add.image(px, py, 'tiles', 'weight').setOrigin(0.5, 1).setScale(R); this.c.add(o);
      o.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => { e && e.stopPropagation && e.stopPropagation(); this.take(k); });
      return o; }); });
  }
  take(k) {
    const s = this.s; if (this.level || s.time.now - this.at < 250) return; this.at = s.time.now;
    const o = this.w[k].pop(); if (!o) { s.sfx('bump', 0.3); return; }
    const m = o.getWorldTransformMatrix(), wx = m.tx, wy = m.ty; o.destroy();   // a loose copy falls off the beam to the ground below
    const f = s.add.image(wx, wy, 'tiles', 'weight').setOrigin(0.5, 1).setScale(R).setAngle(this.c.angle).setDepth(1.65); this.fallen.push(f);
    const tx = wx + (k === 'l' ? -1 : 1) * (10 + (this.fallen.length % 3) * 14);
    if (RM()) f.setPosition(tx, this.gy).setAngle(0);
    else s.tweens.add({ targets: f, x: tx, y: this.gy, angle: 0, duration: 420, ease: 'Bounce.easeOut', onComplete: () => s.fx.dust.explode(3, tx, this.gy) });
    s.sfx('select', 0.5); this.tilt(); this.check();
  }
  diff() { return this.r - (this.X + this.l); }   // > 0: the right side is heavier
  tilt(quiet) {
    const d = this.diff(), a = Math.max(-12, Math.min(12, d * 3));
    this.eq.setText(`x${this.l ? ' + ' + this.l : ''}  ${d === 0 ? '=' : d > 0 ? '<' : '>'}  ${this.r}`).setColor(d === 0 ? '#ffffff' : '#ffd36b');
    this.s.tweens.killTweensOf(this.c);
    if (quiet || RM()) this.c.setAngle(a); else this.s.tweens.add({ targets: this.c, angle: a, duration: 650, ease: 'Back.easeOut' });
  }
  check() {
    const d = this.diff(), s = this.s;
    if (d === 0 && this.l === 0) { this.onSolve && this.onSolve(); return; }
    if (d !== 0 && s.time.now - this.told > 4000) { this.told = s.time.now; this.say && this.say(`Condong ke ${d > 0 ? 'kanan' : 'kiri'}! Angkat sama banyak dari kedua-dua belah.`); }
  }
  wobble() { if (RM()) return; this.s.tweens.add({ targets: this.c, angle: { from: this.c.angle - 6, to: this.c.angle }, duration: 700, ease: 'Elastic.easeOut' }); }
  reset() {   // the reset switch: every weight back on the beam
    if (this.level) return; this.fallen.forEach(f => f.destroy()); this.fallen = []; this.fill(this.L0, this.R0); this.tilt(); this.s.sfx('disappear', 0.4);
  }
  settle(quiet) {
    if (this.level) return; this.level = true;
    if (quiet) { this.fill(0, this.X); this.c.setAngle(0); }
    this.boxTxt.setText(String(this.X)); this.eq.setText(`x = ${this.X}  ✓`).setColor('#ffffff');
    [...this.w.l, ...this.w.r].forEach(o => o.disableInteractive());
    if (quiet || RM()) return;
    this.s.fx.stars.explode(10, this.x - 188, this.gy - 120); this.s.tweens.add({ targets: [this.boxTxt, this.eq], scale: 1.3, yoyo: true, duration: 220 });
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
