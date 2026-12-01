// TEST-ONLY trajectory generator. It produces *legitimate* DENAI-like player movement so the server's validator can be
// checked for false positives. It is NOT part of the server and NOT a deterministic/authoritative physics model:
// the real game keeps using Phaser Arcade on the client. It integrates like Arcade (semi-implicit Euler at 60 Hz,
// velocity clamp setMaxVelocity(280, 850)) with DENAI's MOTION values and simple AABB collision against a map
// description (the same shape movement.js consumes). Ladders, lifts and crates are not simulated.
import { DENAI_MOTION as M } from '../../src/movement.js';
const ACCEL = 2100, BRAKE = 2500, COYOTE = 0.11, BUFFER = 0.13;   // DENAI MOTION.acceleration/braking/coyote/buffer

export function makeBody(x, feetY) { return { x, y: feetY, vx: 0, vy: 0, grounded: true, groundedAt: 0, jumpAt: -1, t: 0 }; }

/** Advance one 1/60 s frame. input = { dir: -1|0|1, jump: boolean (edge) }. world = { w, h, map? } */
export function step(b, input, world, dt = 1 / 60) {
  b.t += dt;
  if (input.jump) b.jumpAt = b.t;
  if (b.grounded) b.groundedAt = b.t;
  const target = input.dir * M.speed, change = (input.dir ? ACCEL : BRAKE) * dt;
  b.vx += Math.max(-change, Math.min(change, target - b.vx));
  if (b.t - b.jumpAt < BUFFER && b.t - b.groundedAt < COYOTE) { b.vy = -M.jump; b.jumpAt = -1; b.groundedAt = -1; }
  b.vy += M.gravity * dt;
  b.vx = Math.max(-M.speed, Math.min(M.speed, b.vx)); b.vy = Math.max(-M.maxFall, Math.min(M.maxFall, b.vy));
  const hw = M.bodyWidth / 2, H = M.bodyHeight, solids = world.map?.solids || [];
  // horizontal
  let nx = b.x + b.vx * dt;
  for (const s of solids) {
    if (b.y > s.y + 0.01 && b.y - H < s.y + s.h && nx + hw > s.x && nx - hw < s.x + s.w) {
      nx = b.vx > 0 ? s.x - hw : s.x + s.w + hw; b.vx = 0;
    }
  }
  b.x = Math.max(hw, Math.min(world.w - hw, nx));
  // vertical
  let ny = b.y + b.vy * dt; const wasY = b.y; b.grounded = false;
  if (world.map) {
    if (b.vy >= 0) {   // landing on any support top (solid tops, slabs, one-way decks, walls)
      for (const s of world.map.supports) {
        if (b.x + hw > s.x && b.x - hw < s.x + s.w && wasY <= s.y + 0.01 && ny >= s.y) { ny = s.y; b.vy = 0; b.grounded = true; }
      }
    } else {           // ceiling: head hits the underside of a solid
      for (const s of solids) {
        const bottom = s.y + s.h;
        if (b.x + hw > s.x && b.x - hw < s.x + s.w && wasY - H >= bottom - 0.01 && ny - H < bottom) { ny = bottom + H; b.vy = 0; }
      }
    }
  }
  if (ny >= world.h) { ny = world.h; b.vy = 0; b.grounded = true; }
  b.y = ny;
  return b;
}

/** Seeded PRNG (mulberry32) so every generated trajectory is reproducible. */
export function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** A random but legitimate input script: runs, stops, direction changes and (frequent) jumps. */
export function randomInputs(seed, seconds) {
  const r = rng(seed), frames = Math.round(seconds * 60), out = [];
  let dir = 1, hold = 0;
  for (let f = 0; f < frames; f++) {
    if (hold-- <= 0) { const p = r(); dir = p < 0.15 ? 0 : p < 0.55 ? 1 : -1; hold = 10 + Math.floor(r() * 50); }
    out.push({ dir, jump: r() < 0.06 });
  }
  return out;
}

/** Run inputs and sample what a client would send at 15 Hz: [{ tMs, x, y, vx, vy, grounded }]. */
export function trajectory(body, inputs, world, sendEvery = 4) {
  const out = [];
  inputs.forEach((inp, f) => {
    step(body, inp, world);
    if ((f + 1) % sendEvery === 0) out.push({ tMs: Math.round(body.t * 1000), x: +body.x.toFixed(2), y: +body.y.toFixed(2), vx: +body.vx.toFixed(1), vy: +body.vy.toFixed(1), grounded: body.grounded });
  });
  return out;
}
