// DENAI lore, scene 1 "Jatuh dari langit" (about 13 s, no words): played inside Dunia 1 Tahap 1 itself, so it ends in play
// with no black screen. A traveller's small craft crosses the DENAI sky smoking, shakes, cracks (its energy flies out as blue
// gems in every direction), dives and crashes beside the kampung house; the traveller climbs out, shakes their head, fixes the
// helmet; the camera pans far right to Menara Trigo, small on the horizon; back to the traveller, and the level begins.
// Kenney art only: the craft (CRAFT below), gem_blue, the player's own character frames, Particle Pack smoke, dirt, sparks, stars.
// Reduced motion (RM): no camera shake or zoom, short pans, a few particles.
import { R, BAKE, PS } from '../../config.js';
import { FX } from '../fx.js';
import { RM } from '../motion.js';
import { skipControl } from './skip.js';
import { update as ceritaUpdate, markSeen } from '../../learn/cerita.js';

// Where it happens in Dunia 1 Tahap 1 (ground y 412; spawn x 120; the house's stairs at x 256)
const GY = 412, CRASH_X = 168, HERO_X = 214;
// The far tower (Menara Trigo, Dunia 13) on the horizon of Dunia 1 Tahap 1: Kenney tiles, small and pale, slow parallax
// screen-space like the backdrop bands (grove.js parallax()): x slides at sf of the camera, the base sits in the pale tree band
const TOWER = { x: 1100, dy: 150, sf: 0.15, k: 0.2 };   // x: game units from the view's left edge when the camera is at 0
export const T = { fly: 2600, crack: 3000, dive: 3700, hit: 5000, out: 5500, shake: 6300, helmet: 7300, pan: 8300, look: 10400, back: 11900, end: 13300 };

/** Menara Trigo from Kenney tiles: a solid stone column (terrain_stone, the game's own stone ground), a snowy top, two windows, a
 *  blue flag, on a snowy hill (Dunia 13's ground). k: tile scale; the container's origin is the tower's foot (hill top). */
export function buildTower(s, x, y, k, tint, hillRows = 6) {
  const c = s.add.container(x, y), u = 128 * k;
  const tile = (tx, ty, f) => { const im = s.add.image(tx * u, ty * u, 'tiles', f).setOrigin(0.5, 1).setScale(k * 1.05); if (tint) im.setTint(tint); c.add(im); return im; };
  for (let r = 0; r < 5; r++) { tile(-0.5, -r, 'terrain_stone_block_left'); tile(0.5, -r, 'terrain_stone_block_right'); }
  tile(-0.5, -5, 'terrain_snow_block_top_left'); tile(0.5, -5, 'terrain_snow_block_top_right');
  tile(0, -1.3, 'window'); tile(0, -3.3, 'window');
  c.flag = tile(0, -6, 'flag_blue_a');
  if (hillRows) {
    [[-2, 'top_left'], [-1, 'top'], [0, 'top'], [1, 'top'], [2, 'top_right']].forEach(([tx, f]) => tile(tx, 1, 'terrain_snow_block_' + f));
    for (let r = 2; r < 2 + hillRows; r++) for (let tx = -3; tx <= 3; tx++) tile(tx, r, 'terrain_snow_block_' + (tx === -3 ? 'left' : tx === 3 ? 'right' : 'center'));
    [[-3, 'top_left'], [3, 'top_right']].forEach(([tx, f]) => tile(tx, 2, 'terrain_snow_block_' + f));
  }
  c.top = -6 * u; return c;
}

/** Menara Trigo far away on the horizon (kept for the whole level: the goal is always there, small, to the right). */
export function farTower(s) {
  const c = buildTower(s, TOWER.x, 300, TOWER.k, 0xd2deeb).setDepth(-7.95).setScrollFactor(0);
  s.farTowerObj = c;
  // a scroll-factor-0 object is placed in canvas pixels around the camera centre (as the bands): convert from view units
  s.farTowerAt = cam => { const band = s.bands[1].imgs[0], hx = TOWER.x - cam.scrollX * TOWER.sf; c.setPosition(cam.width / 2 - cam.width / cam.zoom / 2 + hx, band.y + TOWER.dy); };
  return c;
}

/** The craft. Until a Kenney ship pack is added, the Particle Pack light ball with the traveller inside (as the title's pet bubble). */
function craft(s, x, y) {
  const who = s.player ? s.player.cf('front') : 'character_green_front';
  const hero = s.add.image(0, 8, 'chars', who).setScale(R * 0.62);
  const ball = s.add.image(0, 0, 'p_circle_03').setTint(0xbfefff).setAlpha(0.7);
  ball.setDisplaySize(hero.displayHeight * 1.5, hero.displayHeight * 1.5);
  const glow = s.add.image(0, 0, 'p_circle_03').setTint(0x8ff7ff).setAlpha(0.35).setBlendMode('ADD'); glow.setDisplaySize(ball.displayWidth * 1.35, ball.displayWidth * 1.35);
  const c = s.add.container(x, y, [glow, ball, hero]).setDepth(21);
  return { c, hero, ball, r: ball.displayWidth / 2 };
}

/** Runs the intro in a level scene (ZonesScene, Dunia 1 Tahap 1). opts.replay: from "Tonton cerita" (ends back at the title). */
export function playIntro(s, opts = {}) {
  const rm = RM(), cam = s.cameras.main, made = [], timers = [], P = s.player;
  const keep = o => (made.push(o), o), at = (ms, fn) => timers.push(s.time.delayedCall(rm && ms > 0 ? ms : ms, fn));
  s.cut = 'intro'; window.__cerita = { scene: 'intro', t0: s.time.now, phase: 'fly' };
  const phase = p => { if (window.__cerita) window.__cerita.phase = p; };
  ceritaUpdate(c => markSeen(c, 'intro'));   // once: even a skipped or interrupted intro does not come back on its own
  P.spr.setVisible(false);
  cam.stopFollow(); if (!rm) { s.zoomK = 1.0; s.fit(); }
  const viewW = () => cam.width / cam.zoom, viewH = () => cam.height / cam.zoom;
  cam.centerOn(420, GY - viewH() * 0.95);   // the sky above the kampung: clouds, the pale trees, the top of the roof
  const smokeTex = FX.bake(s, 'p_smoke_01', BAKE, true), dirtTex = FX.bake(s, 'p_dirt_01', BAKE, true);
  const smoke = keep(s.add.particles(0, 0, smokeTex, { emitting: false, lifespan: rm ? 500 : 900, speed: { min: 10, max: 40 }, angle: { min: 160, max: 220 }, scale: { start: 0.6 * PS, end: 1.6 * PS }, alpha: { start: 0.85, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0x7a7f87, 0x9aa1aa, 0x5d636b] }).setDepth(20.5));

  // a. the craft crosses from the upper left, smoking
  const C = craft(s, cam.scrollX - 80, cam.scrollY + viewH() * 0.18); keep(C.c);
  const trail = s.time.addEvent({ delay: rm ? 240 : 70, loop: true, callback: () => smoke.emitParticleAt(C.c.x - C.r * 0.8, C.c.y + 4, 1) }); timers.push(trail);
  s.tweens.add({ targets: C.c, x: cam.scrollX + viewW() * 0.42, y: cam.scrollY + viewH() * 0.34, duration: T.fly, ease: 'Sine.easeOut' });
  if (!rm) s.tweens.add({ targets: C.c, angle: { from: -8, to: 8 }, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  at(150, () => s.sfx('throw', 0.45));

  // b. it shakes and cracks: the gems (its energy) burst out in every direction, off screen
  at(T.fly, () => { phase('crack'); if (!rm) { s.tweens.add({ targets: C.c, x: '+=6', duration: 50, yoyo: true, repeat: 7 }); s.shake(0.004, 400); } s.sfx('bump', 0.5); });
  at(T.crack, () => {
    s.sfx('hurt', 0.55); s.fx.sparks.explode(rm ? 4 : 14, C.c.x, C.c.y); s.fx.ring.emitParticleAt(C.c.x, C.c.y);
    C.ball.setTint(0xffe27a); s.time.delayedCall(140, () => C.ball && C.ball.active && C.ball.setTint(0xbfefff));
    const n = rm ? 6 : 13;   // one per world
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 0.95 + (i / (n - 1)) * Math.PI * 1.6 + (i % 2 ? 0.12 : -0.08), d = 1100 + (i % 4) * 120;
      const g = keep(s.add.image(C.c.x, C.c.y, 'tiles', 'gem_blue').setScale(R * 0.8).setDepth(22));
      s.tweens.add({ targets: g, x: C.c.x + Math.cos(a) * d, y: C.c.y + Math.sin(a) * d * 0.8, angle: (i % 2 ? 1 : -1) * 540, duration: 1300 + (i % 3) * 200, ease: 'Quad.easeOut', delay: i * 30, onComplete: () => g.destroy() });
      if (i % 4 === 0) s.time.delayedCall(i * 40, () => s.sfx('gem', 0.3));
    }
  });

  // c. it dives and crashes beside the kampung house: dust, a small camera shake
  at(T.dive, () => {
    phase('dive'); s.tweens.killTweensOf(C.c);
    s.tweens.add({ targets: C.c, x: CRASH_X, y: GY - C.r * 0.75, angle: 35, duration: T.hit - T.dive, ease: 'Quad.easeIn' });
    cam.pan(330, GY - viewH() * 0.28, rm ? 500 : T.hit - T.dive - 100, 'Sine.easeInOut');
  });
  at(T.hit, () => {
    phase('crash'); trail.remove(); s.sfx('bump', 0.7); s.sfx('hurt', 0.4);
    if (!rm) s.shake(0.012, 380);
    s.fx.dust.explode(rm ? 5 : 22, CRASH_X, GY - 6); s.fx.debris.explode(rm ? 3 : 14, CRASH_X, GY - 6);
    if (!rm) s.fx.dust.explode(10, CRASH_X - 40, GY - 4), s.fx.dust.explode(10, CRASH_X + 40, GY - 4);
    s.tweens.add({ targets: C.c, angle: 18, y: GY - C.r * 0.62, duration: 260, ease: 'Bounce.easeOut' });
    C.c.setDepth(19.5);
  });

  // d. the light ball pops; the traveller tumbles out, shakes their head and fixes the helmet
  const H = keep(s.add.sprite(CRASH_X, GY, 'chars', P.cf('hit')).setOrigin(0.5, 1).setScale(R).setDepth(20).setVisible(false));
  at(T.out, () => {
    phase('out'); s.sfx('disappear', 0.5); s.fx.ring.emitParticleAt(C.c.x, C.c.y); s.fx.sparks.explode(rm ? 3 : 10, C.c.x, C.c.y);
    s.tweens.add({ targets: C.c, scale: 1.35, alpha: 0, duration: 220, onComplete: () => C.c.setVisible(false) });
    H.setVisible(true).setPosition(CRASH_X, GY - 30).setFrame(P.cf('jump')).setAngle(-20); s.sfx('jump', 0.4);
    s.tweens.add({ targets: H, x: HERO_X, duration: 520, ease: 'Linear' });
    s.tweens.add({ targets: H, y: GY - 70, duration: 240, ease: 'Quad.easeOut', yoyo: true, onYoyo: () => H.setFrame(P.cf('hit')),
      onComplete: () => { H.setAngle(0).setFrame(P.cf('duck')).setY(GY); s.fx.dust.explode(rm ? 2 : 6, HERO_X, GY - 4); s.time.delayedCall(220, () => H.setFrame(P.cf('idle'))); } });
  });
  at(T.shake, () => {   // a dizzy head shake: left, right, left, right
    phase('shake'); H.setFrame(P.cf('hit'));
    for (let i = 0; i < 4; i++) s.time.delayedCall(i * 150, () => { H.setFlipX(i % 2 === 0); if (!rm) H.setAngle(i % 2 ? 6 : -6); });
    s.time.delayedCall(620, () => { H.setAngle(0).setFlipX(false).setFrame(P.cf('idle')); });
    if (!rm) s.fx.stars.explode(5, HERO_X, GY - 82);
  });
  at(T.helmet, () => {   // faces us and pushes the helmet straight: a small squash and a ping
    phase('helmet'); H.setFrame(P.cf('front')); s.sfx('select', 0.4);
    s.tweens.add({ targets: H, scaleY: R * 0.9, scaleX: R * 1.08, duration: 120, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
    s.fx.sparks.explode(rm ? 2 : 5, HERO_X + 4, GY - 76);
  });

  // e. the camera pans far right: Menara Trigo, small on the horizon; the traveller looks at it
  at(T.pan, () => { phase('pan'); H.setFrame(P.cf('idle')).setFlipX(false); cam.pan(HERO_X + 2700, GY - viewH() * 0.85, rm ? 700 : 1900, 'Sine.easeInOut'); });
  at(T.look, () => { phase('tower'); s.farTowerObj && s.tweens.add({ targets: s.farTowerObj, scale: 1.04, duration: 300, yoyo: true }); });
  // f. back to the traveller; the level begins where they stand
  at(T.back, () => { phase('back'); cam.pan(HERO_X + 120, GY - 140, rm ? 600 : 1200, 'Sine.easeInOut'); if (!rm) s.setZoomK(s.baseZoomK || 1.4, 1200); });

  let over = false;
  const finish = skipped => {
    if (over) return; over = true; offSkip();
    timers.forEach(t => t.remove(false)); made.forEach(o => { s.tweens.killTweensOf(o); o.destroy(); }); s.tweens.killTweensOf(C.c);
    if (window.__cerita) window.__cerita = { scene: 'intro', done: true, skipped };
    if (opts.replay) { s.cut = 'replay-end'; s.cameras.main.fadeOut(rm ? 0 : 300, 0, 0, 0); s.time.delayedCall(rm ? 0 : 320, () => s.leaveToTitle()); return; }
    s.endCut({ x: HERO_X, y: GY - 40, skipped });
  };
  const offSkip = skipControl(s, () => finish(true));
  timers.push(s.time.delayedCall(T.end, () => finish(false)));
  return { finish };
}
