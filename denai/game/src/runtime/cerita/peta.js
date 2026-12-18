// DENAI lore, scene 3 "Peta denai" (about 2 s, every time a world is entered from a meadow; a tap, Enter, Space or Langkau skips
// it). It also carries "Denai bercantum" (owner, Dec 2026: three scenes, not five): the first map after a boss is beaten shows that
// world's piece broken, then joining back with a burst of light, before the traveller walks (denai.cerita.v1 cantum: once a world). One denai through the 13 worlds, in three rows (learn/cerita.js NODES): each world
// an island of its own ground (Kenney terrain_<set>_horizontal tiles) with a door; the denai between them a plank bridge (Kenney
// 'bridge') along a row and a ladder (Kenney 'ladder_*') up to the next row; Menara Trigo at the end (buildTower, Kenney tiles).
// A world whose boss is beaten has its piece of denai whole; the others are broken (planks missing, the ends hanging).
// The traveller (Kenney hud_player_helmet_<character>) hops along the denai from the world they last stood at to the chosen one,
// then the door opens into that world. Reduced motion: no hops or particles, a short glide.
import { W, H } from '../../config.js';
import { GameAssets } from '../assets.js';
import { UI } from '../ui.js';
import { RM } from '../motion.js';
import { looks } from '../../learn/shop.js';
import { worldOf, levelCount } from '../../world/levels/index.js';
import { load as duniaLoad, doors, regionStates, REGIONS } from '../../learn/dunia.js';
import { NODES, piece, path, joined, WORLDS, load as ceritaLoad, update as ceritaUpdate, setPos, addCantum } from '../../learn/cerita.js';
import { skipControl } from './skip.js';
import { buildTower } from './intro.js';

const K = 0.22, U = 128 * K;   // tile scale on the map: 28 px tiles on the 960 x 540 frame
const ISLE = 1.5 * U;         // half an island (three tiles)
const LADDER_X = x => (x > 480 ? x + ISLE + U * 0.5 : x - ISLE - U * 0.5);   // the ladders stand outside the row's end islands

/** Each world: open, done or locked (the same rules as the meadow doors: learn/dunia.js). */
export function worldStates(prog) {
  const t1 = doors(prog), out = [];
  for (let w = 0; w < WORLDS; w++) {
    if (w < 5) { out.push(t1[w]); continue; }
    const r = worldOf(w) && REGIONS[worldOf(w).form] ? worldOf(w).form : w < 10 ? 2 : 3;
    out.push(regionStates(prog, r)[w - REGIONS[r].first] || 'locked');
  }
  return out;
}

export class PetaScene extends Phaser.Scene {
  constructor() { super('Peta'); }
  preload() { GameAssets.load(this); }
  create(data = {}) {
    const rm = RM(), prog = duniaLoad();
    this.next = data.next || null;
    const from = Number.isInteger(data.from) ? data.from : ceritaLoad().pos, to = Number.isInteger(data.to) ? data.to : from;
    this.from = from; this.to = to; this.over = false;
    window.__peta = { from, to, phase: 'in', done: false, cantum: [] };
    ceritaUpdate(c => setPos(c, to));   // the traveller now stands at the chosen world
    window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    this.cameras.main.setBackgroundColor('#c3e3ff'); this.fx = GameAssets.emitters(this);
    this.sky();
    this.states = worldStates(prog);
    this.joined = Array.from({ length: WORLDS }, (_, w) => joined(prog, w, levelCount(w) || 8));
    // Denai bercantum: a beaten world whose piece has not yet joined on screen (data.cantum: one forced, for a trailer recording)
    const had = ceritaLoad().cantum;
    this.fresh = this.joined.map((j, w) => (j && !had.includes(w)) || data.cantum === w ? w : -1).filter(w => w >= 0);
    if (this.fresh.length) { ceritaUpdate(c => addCantum(c, this.fresh)); window.__peta.cantum = [...this.fresh]; }   // saved now: a skip still counts
    this.pieces = []; for (let w = 0; w < WORLDS; w++) this.pieces.push(this.drawPiece(w, this.joined[w] && !this.fresh.includes(w)));
    this.isles = NODES.map((n, w) => this.drawIsle(w, n));
    this.add.image(26, NODES[0].y, 'tiles', 'sign_right').setOrigin(0.5, 1).setScale(K).setDepth(3);   // the kampung end
    const fit = () => this.cameras.main.setZoom(Math.min(this.scale.width / W, this.scale.height / H)).centerOn(W / 2, H / 2);
    fit(); this.scale.on('resize', fit); this.events.once('shutdown', () => this.scale.off('resize', fit));
    this.sfx = (n, v = 0.5) => { try { if (!this.sound.locked) this.sound.play('sfx_' + n, { volume: v }); } catch (e) { /* no audio */ } };
    // the traveller
    const who = looks().who, f = this.textures.get('tiles').has(`hud_player_helmet_${who}`) ? `hud_player_helmet_${who}` : 'hud_player_helmet_green';
    const n0 = NODES[from]; this.trav = this.add.image(n0.x, n0.y - 2, 'tiles', f).setOrigin(0.5, 1).setScale(K * 1.6).setDepth(10);
    this.offSkip = skipControl(this, () => this.finish(true));
    this.input.once('pointerdown', () => this.finish(true));
    if (!rm) this.cameras.main.fadeIn(180, 0, 0, 0);
    if (this.fresh.length) this.join(rm, () => this.walk(rm)); else this.walk(rm);
  }
  sky() {   // the title's sky: Kenney clouds and pale hills (opaque, as everywhere in the game)
    this.add.rectangle(-600, -400, W + 1200, H + 800, 0xc3e3ff).setOrigin(0).setDepth(-12);
    ['background_clouds', 'background_fade_trees'].forEach((k, b) => { for (let i = -3; i < 7; i++) this.add.image(i * 257.5, b ? 200 : -40, b ? k : UI.smoothClouds(this)).setOrigin(0).setScale(0.503).setDepth(-10 + b); });
    this.add.rectangle(-600, 60, W + 1200, 240, 0xffffff).setOrigin(0).setDepth(-10.5);
  }
  /** World w's piece of denai: whole, or broken (its middle planks / rungs gone, the ends hanging). Returns its tiles. */
  drawPiece(w, whole) {
    const p = piece(w), tiles = [];
    if (p.kind === 'h') {
      const dir = Math.sign(p.x1 - p.x0) || 1, a = p.x0 + dir * (w ? ISLE : 0), b = p.x1 - dir * ISLE, n = Math.max(1, Math.round(Math.abs(b - a) / U));
      const step = (b - a) / n, gap = [Math.floor((n - 1) / 2), Math.floor((n - 1) / 2) + (n > 5 ? 1 : 0)];
      for (let i = 0; i < n; i++) {
        const im = this.add.image(a + step * (i + 0.5), p.y0 - 2, 'tiles', 'bridge').setOrigin(0.5, 0).setScale(K * 1.03).setDepth(2);
        im.home = { x: im.x, y: im.y, a: 0 }; tiles.push(im);
        if (!whole) {
          if (i >= gap[0] && i <= gap[1]) im.setVisible(false).setData('gone', true);
          else if (i === gap[0] - 1) im.setAngle(dir * 24).setPosition(im.x - dir * 2, im.y + 9);
          else if (i === gap[1] + 1) im.setAngle(-dir * 24).setPosition(im.x + dir * 2, im.y + 9);
        }
      }
    } else {
      const lx = LADDER_X(p.x0), top = Math.min(p.y0, p.y1), bot = Math.max(p.y0, p.y1), n = Math.round((bot - top) / U);
      // short plank stubs from the two islands to the ladder
      [top, bot].forEach(y => { const im = this.add.image((lx + p.x0) / 2 + (lx > p.x0 ? 6 : -6), y - 2, 'tiles', 'bridge').setOrigin(0.5, 0).setScale(K * 1.03).setDepth(2); im.home = { x: im.x, y: im.y, a: 0 }; tiles.push(im); });
      for (let i = 0; i < n; i++) {
        const f = i === 0 ? 'ladder_top' : i === n - 1 ? 'ladder_bottom' : 'ladder_middle';
        const im = this.add.image(lx, top - U * 0.5 + U * i, 'tiles', f).setOrigin(0.5, 0).setScale(K * 1.03).setDepth(1.9);
        im.home = { x: im.x, y: im.y, a: 0 }; tiles.push(im);
        if (!whole && n > 2) { if (i === Math.floor(n / 2)) im.setVisible(false).setData('gone', true); else if (i === Math.floor(n / 2) + 1) im.setAngle(18).setPosition(im.x + 8, im.y + 6); }
      }
    }
    return tiles;
  }
  drawIsle(w, n) {
    const W_ = worldOf(w), set = (W_ && W_.set) || 'grass', st = this.states[w], c = this.add.container(n.x, n.y).setDepth(3);
    ['left', 'middle', 'right'].forEach((f, i) => c.add(this.add.image((i - 1) * U, 0, 'tiles', `terrain_${set}_horizontal_${f}`).setOrigin(0.5, 0).setScale(K * 1.03)));
    if (w === WORLDS - 1) {   // Menara Trigo
      const t = buildTower(this, n.x, n.y + 2, K * 0.62, null, 0).setDepth(2.5); c.tower = t;
    } else {
      const open = st !== 'locked';
      c.add(this.add.image(0, 0, 'tiles', open ? 'door_open' : 'door_closed').setOrigin(0.5, 1).setScale(K * 0.9));
      c.add(this.add.image(0, -U * 0.9, 'tiles', open ? 'door_open_top' : 'door_closed_top').setOrigin(0.5, 1).setScale(K * 0.9));
      if (!open) c.list.forEach(o => o.setTint(0xb9c3cc));
    }
    const num = this.add.text(n.x + (w === WORLDS - 1 ? 40 : 0), n.y + U * 0.95, String(w + 1), { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '18px', fontStyle: '800', color: '#ffffff', stroke: '#233B2C', strokeThickness: 5 }).setOrigin(0.5, 0).setDepth(4);
    c.num = num; return c;
  }
  /** The fresh pieces join back: lost planks drop into place, hanging ends swing level, light along the denai. */
  join(rm, then) {
    window.__peta.phase = 'cantum';
    const gap = rm ? 0 : 160;
    this.fresh.forEach((w, k) => this.time.delayedCall(250 + k * gap, () => {
      if (this.over) return;
      const tiles = this.pieces[w], mid = tiles[Math.floor(tiles.length / 2)];
      tiles.forEach((im, i) => {
        const back = () => im.setVisible(true).setAlpha(1).setAngle(0).setPosition(im.home.x, im.home.y).setData('gone', false);
        if (rm) { back(); return; }
        if (im.getData('gone')) { im.setVisible(true).setAlpha(0).setPosition(im.home.x, im.home.y - 34).setData('gone', false); this.tweens.add({ targets: im, y: im.home.y, alpha: 1, duration: 420, delay: 80 + i * 40, ease: 'Back.easeOut' }); }
        else if (im.angle) this.tweens.add({ targets: im, angle: 0, x: im.home.x, y: im.home.y, duration: 360, delay: 60, ease: 'Back.easeOut' });
        this.time.delayedCall(120 + i * 40, () => this.fx.sparks.explode(3, im.home.x, im.home.y + 4));
      });
      if (!rm) { this.time.delayedCall(480, () => { this.fx.ring.emitParticleAt(mid.home.x, mid.home.y + 4); this.fx.stars.explode(12, mid.home.x, mid.home.y); }); }
      this.sfx('magic', 0.55); this.time.delayedCall(rm ? 0 : 460, () => this.sfx('coin', 0.45));
    }));
    this.time.delayedCall(rm ? 400 : 250 + (this.fresh.length - 1) * gap + 950, () => { if (!this.over) then(); });
  }
  walk(rm) {
    const steps = path(this.from, this.to), pts = [];
    steps.forEach((w, i) => {
      if (i) { const a = NODES[steps[i - 1]], b = NODES[w]; if (a.y !== b.y) { const lx = LADDER_X(a.x); pts.push({ x: lx, y: a.y - 2 }, { x: lx, y: b.y - 2 }); } }
      pts.push({ x: NODES[w].x, y: NODES[w].y - 2, w });
    });
    const legs = pts.length - 1, per = legs ? Math.max(rm ? 60 : 110, Math.min(380, (rm ? 600 : 1250) / legs)) : 0;
    window.__peta.phase = 'walk';
    const tl = this.tweens.chain({ targets: this.trav, tweens: legs ? pts.slice(1).map(p => ({ x: p.x, y: p.y, duration: per, ease: 'Sine.easeInOut',
      onStart: () => { if (!rm && p.w != null) this.tweens.add({ targets: this.trav, scaleY: K * 1.4, duration: per / 2, yoyo: true }); },
      onComplete: () => { if (p.w != null && !rm) { this.sfx('jump', 0.2); this.fx.dust.explode(2, p.x, p.y + 2); } } })) : [{ x: this.trav.x, duration: rm ? 300 : 800 }],
      onComplete: () => this.arrive(rm) });
    this.chainTw = tl;
  }
  arrive(rm) {
    if (this.over) return; window.__peta.phase = 'arrive';
    const c = this.isles[this.to]; this.sfx('select', 0.5);
    if (!rm) { this.fx.sparks.explode(8, NODES[this.to].x, NODES[this.to].y - 40); this.tweens.add({ targets: c, scale: 1.12, duration: 160, yoyo: true }); this.tweens.add({ targets: this.trav, alpha: 0, scale: K * 0.8, y: this.trav.y - 18, duration: 260, delay: 120 }); }
    this.time.delayedCall(rm ? 250 : 520, () => this.finish(false));
  }
  finish(skipped) {
    if (this.over) return; this.over = true; this.offSkip && this.offSkip();
    window.__peta = { ...window.__peta, phase: 'out', done: true, skipped };
    const go = () => { if (this.next) this.scene.start(this.next.scene, this.next.data); };
    if (RM() || skipped) go(); else { this.cameras.main.fadeOut(200, 0, 0, 0); this.time.delayedCall(210, go); }
  }
}
