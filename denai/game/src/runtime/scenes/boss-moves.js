// Body moves for world bosses (owner, Dec 2026: "bos lompat ke atas kita, kita lari"). The boss itself attacks with a clear
// warning, a fast move and a landing or stop the player can see coming. After the last move of a round the boss is stuck where
// it ended (its 'dizzy' pose): the opening is earned by dodging, not given by a timer. Everything a move makes is kept on b.mv so
// reset / defeat / dizzy stop it at once; shards, minions and thrown things live on b.waves / b.mins / b.shots (updateExtras).
//
// Building blocks (each boss in SETS combines a few, one per attack, a list per phase):
//   leap / leapBig   crouch and shake while a shadow marks where the player stood, then an arc to it (big: shards both ways)
//   hops             3 small leaps after the player, the last a big one
//   drop             up out of the screen; the shadow follows the player, stops, flashes, then the boss falls on it
//   slam             straight up and down where it stands, shards both ways
//   charge           back up and paw the ground, then rush to the wall on the player's side and bonk it
//   feint            starts a rush the wrong way, stops, then charges the player
//   roll             tucks in (shell, saw) and rolls wall to wall, bouncing twice
//   slide            goes flat and slides fast to the far wall (jump over it)
//   dive             (flyers) a dashed line to the player's spot, a fast dive to the floor, then back up
//   burrow           sinks into the ground, a dust mound runs under the player, then it bursts up and out
//   blink            vanishes in a puff and comes back somewhere else in the arena
//   bite             stretches out fast toward the player and snaps back
//   throw            throws three things in arcs to and around the player (fireballs, rocks, logs)
//   summon           calls three small helpers that run or fly at the player (stomp them)
// Kenney frames only; the motion is tweens, particles and the camera.
import { R } from '../../config.js';
import { RM } from '../motion.js';

const ANGRY = n => ['', `${n} makin laju!`, `${n} marah!`];
const set = (name, o) => ({ tint: [null, 0xffd9a0, 0xff9c9c], angry: ANGRY(name), stuckHint: `${name} tersangkut! Pukul dia!`, ...o });

// one entry per world (index = WORLD index), in the same order as BOSSES in boss.js
export const SETS = [
  set('Raja Siput', { phases: [['charge', 'roll'], ['roll', 'slam'], ['roll', 'roll']], frames: { crouch: 'snail_walk_a', air: 'snail_shell', stuck: 'snail_shell', roll: 'snail_shell' },
    hint: 'Lompat atas cangkerang yang bergolek.', shard: 0xc08a54 }),
  set('Kumbang Gergasi', { phases: [['charge', 'charge'], ['dive', 'charge'], ['dive', 'dive']], frames: { crouch: 'ladybug_walk_a', air: 'ladybug_fly', stuck: 'ladybug_rest' },
    hint: 'Bila kumbang mengundur, bersedia untuk lompat.', fly: 'ladybug_fly', rain3: true }),
  set('Ratu Lebah', { phases: [['dive', 'dive'], ['summon', 'dive'], ['summon', 'dive']], frames: { crouch: 'bee_a', air: 'bee_b', stuck: 'bee_rest' },
    hint: 'Ikut garis merah: lari dari tempat ia menjunam.', minion: { frames: ['bee_a', 'bee_b'], fly: true }, rain3: true }),
  set('Cacing Pasir', { phases: [['burrow', 'burrow'], ['leapBig', 'burrow'], ['summon', 'burrow']], frames: { crouch: 'worm_ring_move_a', air: 'worm_ring_move_b', stuck: 'worm_ring_rest' },
    hint: 'Timbunan pasir bergerak ke arah kamu: lari!', minion: { frames: ['worm_normal_move_a', 'worm_normal_move_b'] }, mound: 0xf0d79a, shard: 0xd9b26a }),
  set('Penjaga Takhta', { phases: [['slam', 'leapBig'], ['throw', 'leapBig'], ['slide', 'leapBig']], frames: { crouch: 'slime_spike_walk_a', air: 'slime_spike_walk_b', stuck: 'slime_spike_rest', flat: 'slime_spike_flat' },
    hint: 'Lompat atas gelombang bila ia menghempas.', shard: 0xb98cff }),
  set('Katak Salji', { phases: [['leap', 'leapBig'], ['hops', 'leapBig'], ['drop', 'leapBig']], frames: { crouch: 'frog_idle', air: 'frog_jump', stuck: 'frog_rest' },
    tint: [null, 0xb8e4ff, 0xff9c9c], hint: 'Lari dari bayang. Lompat atas ais.', stuckHint: 'Katak tersangkut! Pukul dia!', mound: 0xf4fbff, shard: 0xbfe8ff }),
  set('Gergaji Besi', { phases: [['roll', 'roll'], ['roll', 'slam'], ['summon', 'roll']], frames: { crouch: 'saw_a', air: 'saw_b', stuck: 'saw_rest', roll: 'saw_a' },
    hint: 'Gergaji melantun: lompat bila ia datang.', minion: { frames: ['saw_a', 'saw_b'], k: 0.5 }, shard: 0x9aa6b2 }),
  set('Lalat Bukit', { phases: [['dive', 'dive'], ['dive', 'summon'], ['dive', 'dive']], frames: { crouch: 'fly_a', air: 'fly_b', stuck: 'fly_rest' },
    hint: 'Garis merah ialah laluan junamannya.', minion: { frames: ['fly_a', 'fly_b'], fly: true } }),
  set('Tikus Pecut', { phases: [['charge', 'charge'], ['charge', 'leapBig'], ['feint', 'charge']], frames: { crouch: 'mouse_walk_a', air: 'mouse_walk_b', stuck: 'mouse_rest' },
    hint: 'Tikus berlari ke dinding: lompat melepasinya.' }),
  set('Kotak Data', { phases: [['leap', 'leapBig'], ['hops', 'leapBig'], ['drop', 'leapBig']], frames: { crouch: 'slime_block_walk_a', air: 'slime_block_jump', stuck: 'slime_block_rest' },
    hint: 'Lari dari bayang kotak.', rain3: true, shard: 0x9fd0ff }),
  set('Raja Kuasa', { phases: [['throw', 'leapBig'], ['throw', 'slam'], ['summon', 'leapBig']], frames: { crouch: 'slime_fire_walk_a', air: 'slime_fire_walk_b', stuck: 'slime_fire_flat' },
    hint: 'Bola api jatuh di bayangnya. Ia makin besar setiap fasa.', grow: [1, 1.18, 1.36], minion: { frames: ['slime_fire_walk_a', 'slime_fire_walk_b'] }, shard: 0xff8a3d }),
  set('Raksasa Hutang', { phases: [['charge', 'slam'], ['charge', 'slam'], ['summon', 'slam']], frames: { crouch: 'slime_normal_walk_a', air: 'slime_normal_walk_b', stuck: 'slime_normal_flat' },
    hint: 'Ia membesar seperti faedah kompaun. Elak rempuhannya.', grow: [1, 1.25, 1.5], minion: { frames: ['slime_normal_walk_a', 'slime_normal_walk_b'] }, shard: 0x7fd36b }),
  set('Teritip Menara', { phases: [['blink', 'bite'], ['blink', 'throw'], ['blink', 'bite']], frames: { crouch: 'barnacle_attack_rest', air: 'barnacle_attack_a', stuck: 'barnacle_attack_rest', bite: 'barnacle_attack_b' },
    hint: 'Ia muncul di tempat lain: jauhi rahangnya.', shard: 0xbfe8ff, rain3: true }),
];

const K = b => R * b.cfg.k * (b.grow || 1);
export const bodyScale = K;
const later = (b, ms, fn) => { const e = b.s.time.delayedCall(ms, () => { if (b.moving) fn(); }); b.mv.push(e); return e; };
const tween = (b, cfg) => { const t = b.s.tweens.add(cfg); b.mv.push(t); return t; };
const F = b => b.cfg.moves.frames;
const px = b => b.s.player.b.center.x;
const L = b => b.x0 + 230, Rt = b => b.x1 - 190;   // the arena's usable floor, clear of the gate and the exit
const clampX = (b, x) => Math.max(L(b), Math.min(Rt(b), x));
const tint = b => { if (b.tint) b.spr.setTint(b.tint); };

/** A warning crouch: squash and shake for ms (the 'wind-up' that tells the player a move is coming). */
function windUp(b, ms, frame) {
  const spr = b.spr, k = K(b), sx = spr.x; spr.setFrame(frame || F(b).crouch); tint(b);
  tween(b, { targets: spr, scaleY: k * 0.74, scaleX: k * 1.12, duration: ms, ease: 'Quad.easeOut' });
  if (!RM()) tween(b, { targets: spr, x: { from: sx - 3, to: sx + 3 }, duration: 50, yoyo: true, repeat: Math.max(0, Math.floor(ms / 100)) });
}
const land = (b, big, x = b.spr.x) => {
  const s = b.s, k = K(b);
  tween(b, { targets: b.spr, scaleY: { from: k * 0.62, to: k }, scaleX: { from: k * 1.25, to: k }, duration: 260, ease: 'Back.easeOut' });
  s.fx.dust.explode(big ? 14 : 6, x, b.gy - 6); if (big) s.fx.debris.explode(8, x, b.gy - 6);
  s.sfx('bump', big ? 0.8 : 0.4); if (!RM()) s.shake(big ? 0.014 : 0.005, big ? 320 : 140);
  if (big) { shards(b, x, -1); shards(b, x, 1); }
};

/** The landing shadow: a dark ellipse on the floor that grows as the boss comes down. */
function shadow(b, x) {
  const sh = b.s.add.ellipse(x, b.gy - 4, 170, 30, 0x1d2b3a, 0.4).setDepth(2).setScale(0.5);
  b.mv.push({ remove: () => sh.destroy() }); return sh;
}

/** Shards that run along the floor from x in direction dir (jump over them). */
function shards(b, x, dir) {
  const spr = b.s.add.image(x + dir * 70, b.gy, 'tiles', 'spikes').setOrigin(0.5, 1).setScale(R * 0.85).setTint(b.cfg.moves.shard || 0xbfe8ff).setDepth(13);
  b.waves.push({ spr, dir, v: 430 + b.round * 50, left: 520, hit: false });
}

/** An arc from where the boss is to x. o: { warn, dur, h, big } (ms, ms, px). */
export function leap(b, x, o, done) {
  const s = b.s, spr = b.spr, k = K(b), tx = clampX(b, x), sx = spr.x, sy = spr.y, sh = shadow(b, tx);
  spr.setFlipX(tx > sx); windUp(b, o.warn);
  tween(b, { targets: sh, alpha: { from: 0.2, to: 0.5 }, duration: o.warn });
  if (o.big) s.sfx('select', 0.35);
  later(b, o.warn, () => {
    spr.setFrame(F(b).air).setScale(k * 0.9, k * 1.14); s.sfx('jump', o.big ? 0.6 : 0.35);
    const arc = { p: 0 };
    tween(b, { targets: arc, p: 1, duration: o.dur, onUpdate: () => { const p = arc.p; spr.x = sx + (tx - sx) * p; spr.y = sy + (b.gy - sy) * p - o.h * 4 * p * (1 - p); sh.setScale(0.5 + 0.5 * p); } });
    tween(b, { targets: spr, scaleX: k, scaleY: k, duration: o.dur * 0.6 });
    later(b, o.dur, () => { spr.setPosition(tx, b.gy).setFrame(F(b).crouch); sh.destroy(); land(b, o.big, tx); later(b, 120, done); });
  });
}

function hops(b, n, done) {
  const step = i => {
    const last = i === n - 1, x = last ? px(b) : b.spr.x + (px(b) - b.spr.x) / 2.2;
    leap(b, x, last ? { warn: 420, dur: 620, h: 280, big: true } : { warn: 200, dur: 360, h: 110 }, () => (last ? done() : step(i + 1)));
  };
  step(0);
}

function drop(b, done) {
  const s = b.s, spr = b.spr, k = K(b);
  windUp(b, 320);
  later(b, 320, () => {
    spr.setFrame(F(b).air).setScale(k * 0.88, k * 1.18); s.sfx('jump', 0.6);
    tween(b, { targets: spr, y: b.gy - 900, duration: 420, ease: 'Quad.easeIn' });
    const sh = shadow(b, clampX(b, px(b))); sh.setScale(0.7);
    const follow = s.time.addEvent({ delay: 16, loop: true, callback: () => { sh.x += (clampX(b, px(b)) - sh.x) * 0.12; } }); b.mv.push(follow);
    later(b, 1300, () => {
      follow.remove(); tween(b, { targets: sh, alpha: { from: 0.55, to: 0.2 }, duration: 90, yoyo: true, repeat: 2 });
      later(b, 380, () => {
        spr.setPosition(sh.x, b.gy - 900).setScale(k, k);
        tween(b, { targets: spr, y: b.gy, duration: 300, ease: 'Quad.easeIn', onUpdate: () => sh.setScale(0.7 + 0.3 * (1 - (b.gy - spr.y) / 900)) });
        later(b, 300, () => { sh.destroy(); spr.setFrame(F(b).crouch); land(b, true, spr.x); if (!RM()) s.shake(0.018, 380); later(b, 160, done); });
      });
    });
  });
}

/** Straight up and down where it stands. */
const slam = (b, done) => leap(b, b.spr.x, { warn: 520, dur: 640, h: 320, big: true }, done);

/** Rush along the floor to x at speed v (px/s), then bonk. frame: the frame while rushing (else it walks). */
function rush(b, tx, v, frame, done, spin) {
  const s = b.s, spr = b.spr, sx = spr.x, d = Math.abs(tx - sx), dur = Math.max(160, d / v * 1000), fr = F(b);
  spr.setFlipX(tx > sx);
  const walk = frame ? null : s.time.addEvent({ delay: 90, loop: true, callback: () => spr.setFrame(spr.frame.name === fr.crouch ? fr.air : fr.crouch) }); if (walk) b.mv.push(walk);
  if (frame) spr.setFrame(frame);
  const dust = s.time.addEvent({ delay: 70, loop: true, callback: () => s.fx.dust.explode(1, spr.x, b.gy - 6) }); b.mv.push(dust);
  tween(b, { targets: spr, x: tx, duration: dur, ease: 'Quad.easeIn' });
  if (spin) { spr.setOrigin(0.5, 0.5).setY(b.gy - spr.displayHeight / 2); tween(b, { targets: spr, angle: (tx > sx ? 1 : -1) * 360 * Math.ceil(d / 260), duration: dur }); }   // spins round its middle, not its feet
  later(b, dur, () => { if (walk) walk.remove(); dust.remove(); spr.setAngle(0).setOrigin(0.5, 1).setY(b.gy); s.sfx('bump', 0.7); s.fx.debris.explode(6, spr.x, b.gy - 30); if (!RM()) s.shake(0.01, 200); done(); });
}

function charge(b, done, feint) {
  const s = b.s, spr = b.spr, dir = Math.sign(px(b) - spr.x) || -1, wall = dir < 0 ? L(b) : Rt(b);
  spr.setFlipX(dir > 0); windUp(b, 520);
  tween(b, { targets: spr, x: spr.x - dir * 40, duration: 520, ease: 'Quad.easeOut' });   // backs up before the rush
  const paw = s.time.addEvent({ delay: 120, repeat: 3, callback: () => s.fx.dust.explode(2, spr.x - dir * 30, b.gy - 6) }); b.mv.push(paw);
  later(b, 520, () => {
    spr.setScale(K(b)); s.sfx('throw', 0.5);
    if (feint) {   // a short rush the wrong way, a stop, then the real one
      const fake = clampX(b, spr.x - dir * 160);
      return rush(b, fake, 700, null, () => { windUp(b, 260); later(b, 260, () => { spr.setScale(K(b)); rush(b, dir < 0 ? L(b) : Rt(b), 1100, null, done); }); });
    }
    rush(b, wall, 950, null, done);
  });
}

function roll(b, done) {
  const s = b.s, spr = b.spr, fr = F(b);
  windUp(b, 420, fr.roll);
  later(b, 420, () => {
    spr.setScale(K(b)); s.sfx('throw', 0.5);
    const first = px(b) < spr.x ? L(b) : Rt(b), other = first === L(b) ? Rt(b) : L(b);
    rush(b, first, 900, fr.roll, () => rush(b, other, 900, fr.roll, () => rush(b, first, 900, fr.roll, () => { spr.setFrame(fr.crouch); done(); }, true), true), true);
  });
}

function slide(b, done) {
  const spr = b.spr, fr = F(b), far = Math.abs(spr.x - L(b)) > Math.abs(spr.x - Rt(b)) ? L(b) : Rt(b);
  windUp(b, 480);
  later(b, 480, () => { spr.setScale(K(b)); rush(b, far, 1000, fr.flat || fr.stuck, () => { spr.setFrame(fr.crouch); done(); }); });
}

/** Flyers: a dashed line to the player's spot, a fast dive, then back up (or stay down if it is the round's last move). */
function dive(b, done) {
  const s = b.s, spr = b.spr, fr = F(b), tx = clampX(b, px(b)), last = b.left <= 0, hover = b.cfg.fly ? b.by : b.gy - 230;
  const low = spr.y > hover + 20;
  if (low) { spr.setFrame(fr.air); tween(b, { targets: spr, y: hover, duration: 380, ease: 'Quad.easeOut' }); }
  later(b, low ? 400 : 0, () => {
    const g = s.add.graphics().setDepth(12); b.mv.push({ remove: () => g.destroy() });
    const draw = a => { g.clear(); g.lineStyle(4, 0xe8453c, a); const x0 = spr.x, y0 = spr.y - 30, n = 9; for (let i = 0; i < n; i += 2) g.lineBetween(x0 + (tx - x0) * i / n, y0 + (b.gy - 20 - y0) * i / n, x0 + (tx - x0) * (i + 1) / n, y0 + (b.gy - 20 - y0) * (i + 1) / n); };
    let on = true; const flash = s.time.addEvent({ delay: 110, loop: true, callback: () => { on = !on; draw(on ? 0.85 : 0.3); } }); b.mv.push(flash); draw(0.85);
    spr.setFlipX(tx > spr.x); windUp(b, 560, fr.crouch); s.sfx('select', 0.35);
    later(b, 560, () => {
      flash.remove(); g.destroy(); spr.setScale(K(b)).setFrame(fr.air); s.sfx('throw', 0.6);
      tween(b, { targets: spr, x: tx, y: b.gy, duration: 380, ease: 'Quad.easeIn' });
      later(b, 380, () => {
        land(b, false, tx); if (last || !b.cfg.fly) { later(b, 150, done); return; }   // the round's last dive stays down (stuck); a ground boss stays down anyway
        later(b, 350, () => { spr.setFrame(fr.air); tween(b, { targets: spr, y: b.by, duration: 380, ease: 'Quad.easeOut' }); later(b, 400, done); });
      });
    });
  });
}

function burrow(b, done) {
  const s = b.s, spr = b.spr, k = K(b), fr = F(b);
  windUp(b, 300);
  later(b, 300, () => {   // sinks: squashed into the floor
    s.fx.dust.explode(10, spr.x, b.gy - 6); s.sfx('disappear', 0.4);
    tween(b, { targets: spr, scaleY: 0.01, scaleX: k * 1.2, duration: 260, ease: 'Quad.easeIn' });
    later(b, 280, () => {
      spr.setVisible(false);
      const mound = s.add.ellipse(spr.x, b.gy, 110, 34, b.cfg.moves.mound || 0xd9b26a).setStrokeStyle(3, 0x8a6a3a).setDepth(13); b.mv.push({ remove: () => mound.destroy() });
      const run = s.time.addEvent({ delay: 16, loop: true, callback: () => { mound.x += Math.sign(clampX(b, px(b)) - mound.x) * Math.min(5.5, Math.abs(clampX(b, px(b)) - mound.x)); if (Math.random() < 0.3) s.fx.dust.explode(1, mound.x, b.gy - 6); } }); b.mv.push(run);
      later(b, 1500, () => {   // stops under the player, trembles, then bursts up
        run.remove(); if (!RM()) tween(b, { targets: mound, scaleX: { from: 0.9, to: 1.15 }, duration: 70, yoyo: true, repeat: 4 });
        later(b, 420, () => {
          mound.destroy(); spr.setVisible(true).setPosition(mound.x, b.gy).setFrame(fr.air).setScale(k * 0.8, k * 1.3); s.sfx('jump', 0.7);
          s.fx.debris.explode(12, mound.x, b.gy - 6); if (!RM()) s.shake(0.012, 260);
          tween(b, { targets: spr, y: b.gy - 260, duration: 280, ease: 'Quad.easeOut', yoyo: true, onComplete: () => spr.setY(b.gy) });
          later(b, 580, () => { land(b, true, spr.x); later(b, 120, done); });
        });
      });
    });
  });
}

function blink(b, done) {
  const s = b.s, spr = b.spr, k = K(b), P = px(b);
  windUp(b, 260);
  later(b, 260, () => {
    s.fx.ring.emitParticleAt(spr.x, spr.y - 60); s.sfx('disappear', 0.5);
    tween(b, { targets: spr, alpha: 0, scaleX: k * 0.4, scaleY: k * 1.3, duration: 220 });
    later(b, 520, () => {   // comes back on the far side of the player, close enough to threaten
      const side = P > (b.x0 + b.x1) / 2 ? -1 : 1, nx = clampX(b, P + side * (240 + Math.random() * 120));
      spr.setPosition(nx, b.gy).setFlipX(P > nx); s.fx.ring.emitParticleAt(nx, b.gy - 60); s.sfx('magic', 0.4);
      tween(b, { targets: spr, alpha: 1, scaleX: k, scaleY: k, duration: 260, ease: 'Back.easeOut' });
      later(b, 300, done);
    });
  });
}

function bite(b, done) {
  const s = b.s, spr = b.spr, k = K(b), fr = F(b), dir = Math.sign(px(b) - spr.x) || -1, x0 = spr.x;
  spr.setFlipX(dir > 0); windUp(b, 520, fr.crouch); s.sfx('select', 0.35);
  later(b, 520, () => {
    spr.setFrame(fr.bite || fr.air).setScale(k * 1.5, k * 0.9); s.sfx('throw', 0.6);
    tween(b, { targets: spr, x: clampX(b, x0 + dir * 260), duration: 160, ease: 'Quad.easeOut', yoyo: true, hold: 220 });
    const snap = s.time.addEvent({ delay: 80, repeat: 6, callback: () => spr.setFrame(spr.frame.name === fr.air ? (fr.bite || fr.crouch) : fr.air) }); b.mv.push(snap);
    later(b, 620, () => { spr.setScale(k).setX(x0); done(); });
  });
}

/** Three things in arcs: one at the player, one each side; they burst where they land (step off the marks). */
function throwIt(b, done) {
  const s = b.s, spr = b.spr, key = b.cfg.drop || 'rock';
  windUp(b, 420);
  later(b, 420, () => {
    spr.setScale(K(b)); s.sfx('throw', 0.6);
    const P = clampX(b, px(b));
    [P, P - 200, P + 200].forEach((tx, i) => {
      if (tx < L(b) - 40 || tx > Rt(b) + 60) return;
      const mark = s.add.ellipse(tx, b.gy - 4, 80, 16, 0x3a2b2b, 0.35).setDepth(2);
      const o = s.add.image(spr.x, spr.y - 80, 'tiles', key).setScale(R * 0.8).setDepth(13);
      b.shots.push({ o, mark, sx: spr.x, sy: spr.y - 80, tx, t: -i * 120, dur: 900, hit: false });
    });
    later(b, 500, done);
  });
}

function summon(b, done) {
  const s = b.s, spr = b.spr, m = b.cfg.moves.minion || { frames: [F(b).crouch, F(b).air] };
  windUp(b, 380); s.sfx('magic', 0.5);
  later(b, 380, () => {
    spr.setScale(K(b));
    [-1, 1, -1].forEach((side, i) => later(b, i * 260, () => {
      const x = spr.x + side * 60, y = m.fly ? b.gy - 120 - i * 40 : b.gy;
      const o = s.add.sprite(x, y, 'enemies', m.frames[0]).setOrigin(0.5, 1).setScale(R * (m.k || 0.75)).setDepth(13);
      s.fx.ring.emitParticleAt(x, y - 30);
      b.mins.push({ o, m, v: 150 + i * 30 + b.round * 30, fly: !!m.fly, life: 6500, y0: y });
    }));
    later(b, 900, done);
  });
}

/** Runs move `name` of this boss; done() when it has finished. */
export function runMove(b, name, done) {
  const P = () => px(b);
  switch (name) {
    case 'leap': return leap(b, P(), { warn: 620, dur: 720, h: 300 }, done);
    case 'leapBig': return leap(b, P(), { warn: 560, dur: 700, h: 360, big: true }, done);
    case 'hops': return hops(b, 3, done);
    case 'drop': return drop(b, done);
    case 'slam': return slam(b, done);
    case 'charge': return charge(b, done);
    case 'feint': return charge(b, done, true);
    case 'roll': return roll(b, done);
    case 'slide': return slide(b, done);
    case 'dive': return dive(b, done);
    case 'burrow': return burrow(b, done);
    case 'blink': return blink(b, done);
    case 'bite': return bite(b, done);
    case 'throw': return throwIt(b, done);
    case 'summon': return summon(b, done);
    default: return done();
  }
}

/** Shards, thrown things and helpers: moved and checked every frame (WorldBoss.update); they hurt on touch. */
export function updateExtras(b, dt, now) {
  const s = b.s, P = s.player, touch = r => !P.dead && Phaser.Geom.Intersects.RectangleToRectangle(r, P.b);
  b.waves = b.waves.filter(w => {
    const d = w.v * dt; w.spr.x += w.dir * d; w.left -= d;
    const r = w.spr.getBounds(); r.setTo(r.x + 6, r.y + 8, r.width - 12, r.height - 8);
    if (!w.hit && touch(r)) { w.hit = true; P.hurt(w.dir, 1, 300); }
    if (w.left <= 0 || w.spr.x < b.x0 + 150 || w.spr.x > b.x1 - 60) { s.fx.dust.explode(3, w.spr.x, b.gy - 6); w.spr.destroy(); return false; }
    return true;
  });
  b.shots = b.shots.filter(t => {
    t.t += dt * 1000; if (t.t < 0) return true;
    const p = Math.min(1, t.t / t.dur); t.o.setPosition(t.sx + (t.tx - t.sx) * p, t.sy + (b.gy - 20 - t.sy) * p - 320 * 4 * p * (1 - p)).setAngle(p * 540);
    if (!t.hit && touch(t.o.getBounds())) { t.hit = true; P.hurt(Math.sign(P.b.center.x - t.tx) || 1, 1, 300); }
    if (p >= 1) { s.fx.dust.explode(6, t.tx, b.gy - 6); s.fx.sparks.explode(4, t.tx, b.gy - 20); s.sfx('bump', 0.4); t.o.destroy(); t.mark.destroy(); return false; }
    return true;
  });
  b.mins = b.mins.filter(m => {
    m.life -= dt * 1000; const dir = Math.sign(P.b.center.x - m.o.x) || 1;
    m.o.x += dir * m.v * dt; m.o.setFlipX(dir > 0).setFrame(m.m.frames[Math.floor(now / 120) % m.m.frames.length]);
    if (m.fly) m.o.y += Math.sign(Math.min(P.b.bottom, b.gy) - 20 - m.o.y) * 70 * dt;
    const r = m.o.getBounds(); r.setTo(r.x + 6, r.y + 6, r.width - 12, r.height - 6);
    if (touch(r)) {
      if (P.b.velocity.y > 0 && P.b.bottom < r.y + 24) { P.b.setVelocityY(-420); m.life = 0; s.sfx('bump', 0.5); }   // stomped
      else { P.hurt(dir, 1, 260); m.life = 0; }
    }
    if (m.life <= 0) { s.fx.dust.explode(5, m.o.x, m.o.y - 10); m.o.destroy(); return false; }
    return true;
  });
}

/** Clears shards, thrown things and helpers (reset, defeat). */
export function clearExtras(b) {
  b.waves.forEach(w => w.spr.destroy()); b.waves = [];
  b.shots.forEach(t => { t.o.destroy(); t.mark.destroy(); }); b.shots = [];
  b.mins.forEach(m => m.o.destroy()); b.mins = [];
}

/** A plain hop to x (no warning, no landing harm): knocked back after a hit. */
export function hopTo(b, x, dur = 460, h = 130) {
  const spr = b.spr, sx = spr.x, sy = spr.y, tx = clampX(b, x), arc = { p: 0 }, fr = F(b);
  spr.setFrame(fr.air).setFlipX(tx > sx).setVisible(true).setAlpha(1);
  b.s.tweens.add({ targets: arc, p: 1, duration: dur, onUpdate: () => { spr.x = sx + (tx - sx) * arc.p; spr.y = sy + (b.gy - sy) * arc.p - h * 4 * arc.p * (1 - arc.p); },
    onComplete: () => { spr.setPosition(tx, b.gy); b.s.fx.dust.explode(5, tx, b.gy - 6); } });
}

/** Stuck where it landed: a mound round its feet (snow, sand) while it is dizzy, for bosses that have one. */
export function stuckMound(b) {
  const c = b.cfg.moves.mound; if (!c) return null;
  const m = b.s.add.container(b.spr.x, b.gy + 4).setDepth(14.5);
  [[-46, 0, 70, 30], [44, 2, 64, 26], [0, 6, 120, 34]].forEach(([x, y, w, hh]) => m.add(b.s.add.ellipse(x, y, w, hh, c).setStrokeStyle(3, 0x9fb6c8)));
  b.s.fx.dust.explode(10, b.spr.x, b.gy - 8); return m;
}
