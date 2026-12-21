// Body moves for world bosses (owner, Dec 2026: "bos lompat ke atas kita, kita lari"). The boss itself attacks: a clear warning,
// a fast move, then a landing the player can see coming. Shared building blocks, so other bosses can reuse them:
//   leap(b, o)  crouch and shake while a shadow marks the landing spot (where the player stood), then an arc to it; a big
//               landing shakes the camera and sends ice shards along the floor both ways (jump over them)
//   hops(b, n)  n quick small leaps after the player, the last one big
//   drop(b)     up out of the screen; the shadow follows the player, stops, flashes, then the boss falls on it
// After the last move of a round the boss is stuck where it landed (its 'dizzy' pose): the opening is earned by dodging,
// not given by a timer. Everything a move makes is kept on b.mv so reset / defeat / dizzy can stop it at once.
// Kenney frames only (frog_idle, frog_jump, frog_rest; tiles 'spikes'); the motion is tweens, particles and the camera.
import { R } from '../../config.js';
import { RM } from '../motion.js';

// Katak Salji (Dunia 6): each phase is a list of moves, one per attack; a round ends stuck in the snow
export const KATAK = { phases: [['leap', 'leapBig'], ['hops', 'leapBig'], ['drop', 'leapBig']], frames: { crouch: 'frog_idle', air: 'frog_jump', stuck: 'frog_rest' },
  tint: [null, 0xb8e4ff, 0xff9c9c],   // phase 2 icy blue, phase 3 angry red
  hint: 'Lari dari bayang. Lompat atas ais.', stuckHint: 'Katak tersangkut! Pukul dia!', angry: ['', 'Katak Salji makin laju!', 'Katak Salji marah!'] };

/** A plain hop to x (no warning, no landing harm): after a hit, or to make room. */
export function hopTo(b, x, dur = 460, h = 130) {
  const spr = b.spr, sx = spr.x, tx = clampX(b, x), arc = { p: 0 }, F = KATAK.frames;
  spr.setFrame(F.air).setFlipX(tx > sx);
  b.s.tweens.add({ targets: arc, p: 1, duration: dur, onUpdate: () => { spr.x = sx + (tx - sx) * arc.p; spr.y = b.gy - h * 4 * arc.p * (1 - arc.p); },
    onComplete: () => { spr.setPosition(tx, b.gy); b.s.fx.dust.explode(5, tx, b.gy - 6); } });
}

/** Stuck in the snow: a white mound round its feet while it is dizzy (removed by WorldBoss.calm). */
export function snowMound(b) {
  const m = b.s.add.container(b.spr.x, b.gy + 4).setDepth(14.5);
  [[-46, 0, 70, 30], [44, 2, 64, 26], [0, 6, 120, 34]].forEach(([x, y, w, hh]) => m.add(b.s.add.ellipse(x, y, w, hh, 0xf4fbff).setStrokeStyle(3, 0x9fc6e0)));
  b.s.fx.dust.explode(10, b.spr.x, b.gy - 8); return m;
}

const K = b => R * b.cfg.k;
const later = (b, ms, fn) => { const e = b.s.time.delayedCall(ms, () => { if (b.moving) fn(); }); b.mv.push(e); return e; };
const tween = (b, cfg) => { const t = b.s.tweens.add(cfg); b.mv.push(t); return t; };

/** Where the boss may land: inside the arena, clear of the gate and the exit. */
const clampX = (b, x) => Math.max(b.x0 + 230, Math.min(b.x1 - 190, x));

/** The landing shadow: a dark ellipse on the floor that grows as the boss comes down. */
function shadow(b, x) {
  const sh = b.s.add.ellipse(x, b.gy - 4, 170, 30, 0x1d2b3a, 0.4).setDepth(2).setScale(0.5);
  b.mv.push({ remove: () => sh.destroy() }); return sh;
}

/** One leap from where the boss stands to x. o: { warn, dur, h, big } (ms, ms, px). done() runs after the landing. */
export function leap(b, x, o, done) {
  const s = b.s, spr = b.spr, F = KATAK.frames, k = K(b), rm = RM(), tx = clampX(b, x), sx = spr.x;
  const sh = shadow(b, tx);
  // 1. warning: crouch low and shake, the shadow appears where it will land
  spr.setFrame(F.crouch).setFlipX(tx > sx); if (b.tint) spr.setTint(b.tint);
  tween(b, { targets: spr, scaleY: k * 0.68, scaleX: k * 1.16, duration: o.warn, ease: 'Quad.easeOut' });
  if (!rm) tween(b, { targets: spr, x: { from: sx - 3, to: sx + 3 }, duration: 50, yoyo: true, repeat: Math.floor(o.warn / 100) });
  tween(b, { targets: sh, alpha: { from: 0.2, to: 0.5 }, duration: o.warn });
  if (o.big) s.sfx('select', 0.35);
  // 2. the jump: stretched in the air, an arc to the shadow; the shadow grows as it comes down
  later(b, o.warn, () => {
    spr.setFrame(F.air).setPosition(sx, b.gy).setScale(k * 0.9, k * 1.14); s.sfx('jump', o.big ? 0.6 : 0.35);
    const arc = { p: 0 };
    tween(b, { targets: arc, p: 1, duration: o.dur, ease: 'Linear',
      onUpdate: () => { const p = arc.p; spr.x = sx + (tx - sx) * p; spr.y = b.gy - o.h * 4 * p * (1 - p); sh.setScale(0.5 + 0.5 * p); } });
    tween(b, { targets: spr, scaleX: k, scaleY: k, duration: o.dur * 0.6 });
    // 3. landing: squash flat, dust, shake; a big one sends ice shards both ways
    later(b, o.dur, () => {
      spr.setPosition(tx, b.gy).setFrame(F.crouch); sh.destroy();
      tween(b, { targets: spr, scaleY: { from: k * 0.62, to: k }, scaleX: { from: k * 1.25, to: k }, duration: 260, ease: 'Back.easeOut' });
      s.fx.dust.explode(o.big ? 14 : 6, tx, b.gy - 6); if (o.big) s.fx.debris.explode(8, tx, b.gy - 6);
      s.sfx('bump', o.big ? 0.8 : 0.4); if (!rm) s.shake(o.big ? 0.014 : 0.005, o.big ? 320 : 140);
      if (o.big) { shards(b, tx, -1); shards(b, tx, 1); }
      later(b, 120, done);
    });
  });
}

/** Ice shards that run along the floor from x in direction dir (jump over them). Moved and checked in WorldBoss.updateWaves. */
function shards(b, x, dir) {
  const spr = b.s.add.image(x + dir * 70, b.gy, 'tiles', 'spikes').setOrigin(0.5, 1).setScale(R * 0.85).setTint(0xbfe8ff).setDepth(13);
  b.waves.push({ spr, dir, v: 430 + b.round * 50, left: 520, hit: false });
}

/** n small hops after the player (each aims a third of the way), the last a big leap onto them. */
export function hops(b, n, done) {
  const step = i => {
    const P = b.s.player.b.center.x, last = i === n - 1;
    const x = last ? P : b.spr.x + (P - b.spr.x) / 2.2;
    leap(b, x, last ? { warn: 420, dur: 620, h: 280, big: true } : { warn: 200, dur: 360, h: 110 }, () => (last ? done() : step(i + 1)));
  };
  step(0);
}

/** Up out of the screen; the shadow follows the player for a while, stops and flashes, then the boss falls on it. */
export function drop(b, done) {
  const s = b.s, spr = b.spr, F = KATAK.frames, k = K(b), rm = RM();
  spr.setFrame(F.crouch); tween(b, { targets: spr, scaleY: k * 0.7, scaleX: k * 1.15, duration: 320 });
  later(b, 320, () => {
    spr.setFrame(F.air).setScale(k * 0.88, k * 1.18); s.sfx('jump', 0.6);
    tween(b, { targets: spr, y: b.gy - 900, duration: 420, ease: 'Quad.easeIn' });
    const sh = shadow(b, clampX(b, s.player.b.center.x)); sh.setScale(0.7);
    const follow = s.time.addEvent({ delay: 16, loop: true, callback: () => { sh.x += (clampX(b, s.player.b.center.x) - sh.x) * 0.12; } }); b.mv.push(follow);
    later(b, 1300, () => {   // the shadow stops: a short flash says "now"
      follow.remove(); tween(b, { targets: sh, alpha: { from: 0.55, to: 0.2 }, duration: 90, yoyo: true, repeat: 2 });
      later(b, 380, () => {
        spr.setPosition(sh.x, b.gy - 900).setScale(k, k);
        tween(b, { targets: spr, y: b.gy, duration: 300, ease: 'Quad.easeIn', onUpdate: () => sh.setScale(0.7 + 0.3 * (1 - (b.gy - spr.y) / 900)) });
        later(b, 300, () => {
          sh.destroy(); spr.setFrame(F.crouch);
          tween(b, { targets: spr, scaleY: { from: k * 0.6, to: k }, scaleX: { from: k * 1.3, to: k }, duration: 280, ease: 'Back.easeOut' });
          s.fx.dust.explode(16, spr.x, b.gy - 6); s.fx.debris.explode(10, spr.x, b.gy - 6); s.sfx('bump', 0.9);
          if (!rm) s.shake(0.018, 380);
          shards(b, spr.x, -1); shards(b, spr.x, 1);
          later(b, 160, done);
        });
      });
    });
  });
}

/** Runs move `name` of the Katak Salji; done() when it has landed. */
export function katakMove(b, name, done) {
  const P = () => b.s.player.b.center.x;
  if (name === 'leap') return leap(b, P(), { warn: 620, dur: 720, h: 300 }, done);
  if (name === 'leapBig') return leap(b, P(), { warn: 560, dur: 700, h: 360, big: true }, done);
  if (name === 'hops') return hops(b, 3, done);
  if (name === 'drop') return drop(b, done);
  done();
}
