// DENAI lore, scene 5 "Penutup" (about 13 s, no words): after TERITIP MENARA (Dunia 13 Tahap 8) is beaten the first time.
// The traveller climbs the ladder up Menara Trigo; at the top the 13 blue gems (the craft's energy, one from each world) fly in and
// become one; its light beams up into the sky; an answering light comes down (the same light ball as the intro's craft), takes the
// traveller and rises away; a fade to the end card (the DENAI mark, 13 gems, one icon button back to the title).
// Kenney art only: buildTower (terrain tiles), ladder tiles, the player's character frames, gem_blue, Particle Pack light.
// Reduced motion: no camera pan or shake, few particles. Langkau / Enter / Space goes straight to the end card.
import { W, H, R, BAKE, PS } from '../../config.js';
import { GameAssets } from '../assets.js';
import { FX } from '../fx.js';
import { UI } from '../ui.js';
import { RM } from '../motion.js';
import { looks } from '../../learn/shop.js';
import { h, svg, S } from '../../ui/dom.js';
import { update as ceritaUpdate, markSeen } from '../../learn/cerita.js';
import { skipControl } from './skip.js';
import { buildTower } from './intro.js';

const K = 0.6, U = 128 * K;          // the tower's tile scale: 77 px tiles
const TX = 480, FOOT = 1000;          // the tower's foot (its hill top), in a 960 x 1100 world
const TOP = FOOT - 5 * U;             // where the traveller stands: on the snowy top
const LX = TX + 1.15 * U;             // the ladder up its right side
export const T = { climb: 600, top: 4200, gems: 4700, one: 6300, beam: 6900, reply: 8600, board: 10300, away: 11000, end: 12600 };

export class PenutupScene extends Phaser.Scene {
  constructor() { super('Penutup'); }
  preload() { GameAssets.load(this); }
  create(data = {}) {
    const rm = RM(), cam = this.cameras.main; this.over = false; this.next = data.next || 'Title';
    window.__penutup = { phase: 'climb', done: false };
    ceritaUpdate(c => markSeen(c, 'penutup'));   // once: a skip still counts
    window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    cam.setBackgroundColor('#c3e3ff'); this.fx = GameAssets.emitters(this);
    this.sfx = (n, v = 0.5) => { try { if (!this.sound.locked) this.sound.play('sfx_' + n, { volume: v }); } catch (e) { /* no audio */ } };
    // sky: Kenney clouds high up, the pale hills at the tower's foot (opaque, as everywhere in the game)
    // the smooth cloud band runs blue -> white (as on the title), so the sky is blue above it and pale below it: no hard edge under the band
    const CY = 120, cb = CY + this.textures.get('background_clouds').getSourceImage().height * 0.503;
    this.add.rectangle(-600, -600, W + 1200, CY + 602, 0xc3e3ff).setOrigin(0).setDepth(-12);
    this.add.rectangle(-600, cb - 2, W + 1200, 2400, 0xfbfdff).setOrigin(0).setDepth(-12);
    for (let i = -3; i < 7; i++) this.add.image(i * 257.5, CY, UI.smoothClouds(this)).setOrigin(0).setScale(0.503).setDepth(-10);
    for (let i = -3; i < 7; i++) this.add.image(i * 257.5, FOOT - 260, 'background_fade_hills').setOrigin(0).setScale(0.503).setDepth(-9).setTint(0xeef4fb);
    this.add.rectangle(-600, FOOT - 4, W + 1200, 600, 0xeef4fb).setOrigin(0).setDepth(-9.5);
    this.tower = buildTower(this, TX, FOOT, K, null, 4).setDepth(2);
    for (let y = FOOT - U, i = 0; y > TOP - U * 0.6; y -= U, i++) this.add.image(LX, y + U, 'tiles', i === 0 ? 'ladder_bottom' : 'ladder_middle').setOrigin(0.5, 1).setScale(K * 1.02).setDepth(2.5);
    this.add.image(LX, TOP + U * 0.4, 'tiles', 'ladder_top').setOrigin(0.5, 1).setScale(K * 1.02).setDepth(2.5);
    // the traveller (the player's own character)
    const who = looks().who, f = n => `character_${who}_${n}`;
    const hero = this.hero = this.add.sprite(LX - 70, FOOT, 'chars', f('idle')).setOrigin(0.5, 1).setScale(R).setDepth(5);
    const fit = () => cam.setZoom(Math.min(this.scale.width / W, this.scale.height / H) * (rm ? 0.5 : 1));
    fit(); this.scale.on('resize', fit); this.events.once('shutdown', () => this.scale.off('resize', fit));
    cam.setBounds(-200, -200, W + 400, FOOT + 300);
    if (rm) cam.centerOn(TX, FOOT - 420); else { cam.centerOn(TX, FOOT - 180); cam.fadeIn(300, 0, 0, 0); }
    const at = (ms, fn) => this.time.delayedCall(ms, () => { if (!this.over) fn(); });
    const phase = p => { window.__penutup.phase = p; };

    // a. walk to the ladder and climb it, the camera following up
    at(T.climb - 400, () => { hero.setFrame(f('walk_a')); this.tweens.add({ targets: hero, x: LX, duration: 380, onComplete: () => hero.setFrame(f('climb_a')) }); });
    at(T.climb, () => {
      const climb = this.time.addEvent({ delay: 170, loop: true, callback: () => hero.setFrame(hero.frame.name === f('climb_a') ? f('climb_b') : f('climb_a')) });
      this.tweens.add({ targets: hero, y: TOP + 6, duration: T.top - T.climb - 300, ease: 'Sine.easeInOut', onComplete: () => climb.remove() });
      if (!rm) cam.pan(TX, TOP - 40, T.top - T.climb, 'Sine.easeInOut');
    });
    // b. up on the top beside the flag: the 13 gems fly in from every side and become one, held high
    at(T.top, () => { phase('top'); hero.setFrame(f('jump')); this.sfx('jump', 0.4); this.tweens.add({ targets: hero, x: TX + 18, y: TOP, duration: 360, ease: 'Quad.easeOut', onComplete: () => hero.setFrame(f('front')) }); });
    const gemAt = () => ({ x: hero.x, y: hero.y - hero.displayHeight - 22 });
    at(T.gems, () => {
      phase('gems'); const g = gemAt(), n = rm ? 4 : 13;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, d = 560, gm = this.add.image(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * 0.7, 'tiles', 'gem_blue').setScale(R * 0.7).setDepth(8);
        this.tweens.add({ targets: gm, x: g.x, y: g.y, angle: 360, duration: 1100, delay: i * 50, ease: 'Cubic.easeIn', onComplete: () => { gm.destroy(); if (!rm) this.fx.sparks.explode(2, g.x, g.y); if (i % 3 === 0) this.sfx('gem', 0.3); } });
      }
    });
    at(T.one, () => {
      phase('one'); const g = gemAt();
      this.gem = this.add.image(g.x, g.y, 'tiles', 'gem_blue').setScale(R * 1.2).setDepth(8);
      this.glow = this.add.image(g.x, g.y, 'p_circle_03').setTint(0x8ff7ff).setBlendMode('ADD').setAlpha(0.7).setDisplaySize(90, 90).setDepth(7.9);
      this.fx.ring.emitParticleAt(g.x, g.y); this.sfx('coin', 0.5);
      if (!rm) this.tweens.add({ targets: this.glow, alpha: 0.35, duration: 380, yoyo: true, repeat: -1 });
    });
    // c. the gem's light beams up into the sky
    at(T.beam, () => {
      phase('beam'); const g = gemAt(); this.sfx('magic', 0.7);
      const tex = FX.bake(this, 'p_trace_01', BAKE, true);
      this.beam = this.add.particles(g.x, g.y - 10, tex, { lifespan: 900, speedY: { min: -900, max: -700 }, scaleX: { start: 1.1 * PS, end: 0.6 * PS }, scaleY: { start: 2.6 * PS, end: 3.4 * PS }, alpha: { start: 0.95, end: 0 }, tint: [0x8ff7ff, 0xffffff, 0x7ff5ff], blendMode: 'ADD', frequency: rm ? 120 : 30, quantity: 1 }).setDepth(7.5);
      if (!rm) { cam.pan(TX, TOP - 240, 900, 'Sine.easeInOut'); cam.flash(220, 220, 250, 255, true); }
    });
    // d. an answering light comes down, the traveller hops in
    at(T.reply, () => {
      phase('reply'); const g = gemAt();
      this.orb = this.add.container(g.x, g.y - 700).setDepth(9);
      const glow = this.add.image(0, 0, 'p_circle_03').setTint(0x8ff7ff).setAlpha(0.4).setBlendMode('ADD').setDisplaySize(170, 170);
      const ball = this.add.image(0, 0, 'p_circle_03').setTint(0xbfefff).setAlpha(0.75).setDisplaySize(124, 124);
      this.orb.add([glow, ball]);
      this.tweens.add({ targets: this.orb, y: hero.y - hero.displayHeight * 0.55, duration: T.board - T.reply - 200, ease: 'Sine.easeOut' });
      this.sfx('select', 0.5);
    });
    at(T.board, () => {
      phase('board'); this.beam && this.beam.stop(); this.gem && this.gem.destroy(); this.glow && this.glow.destroy();
      this.fx.ring.emitParticleAt(this.orb.x, this.orb.y); this.sfx('disappear', 0.5);
      hero.setFrame(f('jump')); this.tweens.add({ targets: hero, y: this.orb.y + hero.displayHeight * 0.5, scale: R * 0.7, duration: 320, ease: 'Quad.easeOut', onComplete: () => { hero.setDepth(9.5).setFrame(f('front')); } });
    });
    // e. it rises away with the traveller inside
    at(T.away, () => {
      phase('away'); const sm = FX.bake(this, 'p_star_01', BAKE, true);
      this.trail = this.add.particles(0, 0, sm, { follow: this.orb, lifespan: 600, speed: { min: 10, max: 50 }, scale: { start: 0.5 * PS, end: 0 }, tint: 0xfff3a0, blendMode: 'ADD', frequency: rm ? 200 : 40 }).setDepth(8.9);
      this.tweens.add({ targets: [this.orb, hero], y: '-=1200', duration: 1400, ease: 'Quad.easeIn' });
      this.sfx('throw', 0.5);
    });
    at(T.end, () => this.finish(false));
    this.offSkip = skipControl(this, () => this.finish(true));
  }
  finish(skipped) {
    if (this.over) return; this.over = true; this.offSkip && this.offSkip();
    window.__penutup = { phase: 'tamat', done: true, skipped };
    const show = () => { this.cameras.main.resetFX(); this.endCard(); };
    if (RM() || skipped) show(); else { this.cameras.main.fadeOut(500, 255, 255, 255); this.time.delayedCall(520, show); }
  }
  /** The end card: the DENAI mark, the 13 gems in a row, one icon button back to the title (no words of story). */
  endCard() {
    const art = (a, n) => { try { return this.textures.getBase64(a, n); } catch (e) { return ''; } };
    const gem = art('tiles', 'gem_blue'), who = looks().who;
    const back = () => { if (this.card) this.card.remove(); this.card = null; S.current = null; if (S.root) S.root.hidden = true; this.scene.start(this.next); };
    if (!S.root) { S.root = h('div', { id: 'ui' }); document.body.appendChild(S.root); }
    this.card = h('main', { class: 'screen screen--splash screen--tamat', 'aria-label': 'Tamat', 'data-screen': 'tamat' },
      h('div', { class: 'splash' },
        h('div', { class: 'splash__art' }, h('h1', { class: 'wordmark' }, 'DENAI'), h('img', { class: 'splash__mascot', src: art('chars', `character_${who}_front`), alt: '' })),
        h('div', { class: 'splash__cta' },
          h('div', { class: 'tamat__gems', 'aria-hidden': 'true' }, ...Array.from({ length: 13 }, () => h('img', { src: gem, alt: '' }))),
          h('button', { class: 'btn btn--primary btn--lg btn--icon tamat__home', type: 'button', 'data-act': 'tamat-home', 'aria-label': 'Kembali ke skrin utama', onclick: back }, svg('house')))));
    S.root.replaceChildren(this.card); S.current = 'tamat'; S.root.hidden = false;
    const b = this.card.querySelector('[data-act=tamat-home]'); b && b.focus({ preventScroll: true });
    this.events.once('shutdown', () => { if (this.card) this.card.remove(); this.card = null; S.current = null; if (S.root) S.root.hidden = true; });
  }
}
