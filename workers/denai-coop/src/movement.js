// N1-C: platformer movement validation (pure: no Workers APIs, unit-tested in Node).
//
// Model: the CLIENT simulates its own player (existing DENAI Arcade physics, unchanged). The SERVER does not simulate
// anything (no deterministic physics). It only checks that each reported position is inside a plausibility ENVELOPE
// derived from DENAI's own movement constants, and that it is not inside known solid terrain.
//
// Design rules:
// - Reject positions, never claims. Client flags (grounded, climbing, vx, vy) are only used when they can be verified
//   against map data, or when ignoring them can only make the check stricter, never looser in a way that matters.
// - A rejection does not change the authoritative state; the room sends ONE correction and bumps an epoch so moves
//   already in flight are dropped instead of each causing another correction (no snap-back cascade).
// - Time allowance is a capped BUDGET per axis that accrues with server time (C1 defect D-1: idle time must not bank
//   an unbounded teleport). Budgets absorb bunched deliveries caused by latency jitter.

// DENAI movement constants, copied read-only. Sources (DENAI repository, not modified):
//   app/addmath/denai/src/level.js:5-6           MOTION (speed, jump, climb, body size)
//   app/addmath/denai/src/v14/core/player.js:6  setMaxVelocity(MOTION.speed, 850)  -> maxFall 850
//   app/addmath/denai/src/v14/level.js:17 (and every world's arcade config)  gravity 1400
//   app/addmath/denai/src/v14/core/player-motion.js:22  ladder grab when |player.x - ladder.x| < 34
// tests/n1-unit.test.mjs re-imports the real values (read-only) and fails if this copy drifts.
export const DENAI_MOTION = Object.freeze({
  speed: 280, jump: 520, climb: 150, gravity: 1400, maxFall: 850, bodyWidth: 28, bodyHeight: 60, coyoteMs: 110,
});

/** Envelope tuning. Every value is configurable per room (see LEVELS / Room env) and documented in N1 docs. */
export const ENVELOPE = Object.freeze({
  slackPx: 12,            // per-move tolerance (float rounding, frame-timing noise)
  maxBankSec: 0.5,        // movement time allowance cap: at most 0.5 s of max-speed travel can be "saved up"
  apexSlackPx: 16,        // tolerance on the jump-height envelope
  // Server arrival time is used as the clock. The envelope is shifted later by this much to cover: network
  // jitter (~0.4 s), the coyote window (0.11 s) and one send interval (1/15 s) between the last grounded report
  // and the real take-off. Too small -> false positives at the top of normal jumps under jitter.
  lagAllowanceSec: 0.6,
  groundTolPx: 10,        // a grounded claim is verified if the feet are within this distance of a support top
  ladderTolPx: 34,        // same as DENAI's ladder grab distance
  solidInsetPx: 4,        // body is shrunk by this before the inside-terrain check (touching a wall is fine)
  sweepInsetPx: 10,       // larger shrink for the path check: only real tunnelling, not corner-cutting between samples
  sweepStepPx: 8,
  boundsTolPx: 2,
  // M1: horizontal travel while airborne is a jitter-free lower bound on real airtime (x speed is capped), minus this
  // margin for ground walked between the last grounded report and the real take-off (send interval + coyote).
  airDxMarginSec: 0.2,
});

export const apexPx = (m = DENAI_MOTION) => (m.jump * m.jump) / (2 * m.gravity);       // 96.57 px (analytic upper bound)

/**
 * Highest possible feet position above the take-off height, tau seconds after leaving the ground.
 * Upper envelope of every legal trajectory: initial upward speed <= jump, constant gravity, downward speed capped at
 * maxFall (Arcade setMaxVelocity). Walking off a ledge (vy = 0) or bumping a ceiling only gives lower curves.
 */
export function maxRiseAt(tau, m = DENAI_MOTION) {
  const g = m.gravity, v0 = m.jump, tApex = v0 / g;
  if (tau <= tApex) return apexPx(m);                       // anywhere up to the apex is reachable early in the jump
  const tCap = (v0 + m.maxFall) / g;                        // time at which the fall reaches terminal speed
  if (tau <= tCap) return v0 * tau - 0.5 * g * tau * tau;
  const atCap = v0 * tCap - 0.5 * g * tCap * tCap;
  return atCap - m.maxFall * (tau - tCap);
}

// ── collision description (supplied by the caller from real map data; nothing is invented here) ──
// map = { solids: [{x,y,w,h}], supports: [{x,y,w}], ladders: [{x,top,bottom}], floor? }
const overlaps = (a, b) => a.x0 < b.x + b.w && a.x1 > b.x && a.y0 < b.y + b.h && a.y1 > b.y;
function bodyRect(x, feetY, inset, m) {
  const hw = m.bodyWidth / 2;
  return { x0: x - hw + inset, x1: x + hw - inset, y0: feetY - m.bodyHeight + inset, y1: feetY - inset };
}
export function insideSolid(map, x, feetY, inset, m = DENAI_MOTION) {
  if (!map?.solids?.length) return null;
  const r = bodyRect(x, feetY, inset, m);
  return map.solids.find((s) => overlaps(r, s)) || null;
}
export function pathThroughSolid(map, x0, y0, x1, y1, env = ENVELOPE, m = DENAI_MOTION) {
  if (!map?.solids?.length) return null;
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / env.sweepStepPx);
  for (let i = 1; i < n; i++) {
    const u = i / n, hit = insideSolid(map, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, env.sweepInsetPx, m);
    if (hit) return hit;
  }
  return null;
}
export function supportUnder(map, x, feetY, env = ENVELOPE, m = DENAI_MOTION) {
  if (map.floor !== undefined && Math.abs(feetY - map.floor) <= env.groundTolPx) return { floor: true };
  const hw = m.bodyWidth / 2;
  return (map.supports || []).find((s) => x + hw > s.x && x - hw < s.x + s.w && Math.abs(feetY - s.y) <= env.groundTolPx) || null;
}
/** A support whose top is at or a little below lowY under either x (where a between-samples landing could have happened). */
// DENAI's coyote time lets a jump start up to 110 ms after walking off an edge: the body may then be up to
// speed x coyote (~31 px) past the edge and ~8.5 px below its top. Both margins are derived from MOTION, not tuned.
export function supportNear(map, xs, lowY, belowPx, env = ENVELOPE, m = DENAI_MOTION) {
  const c0 = m.coyoteMs / 1000, hw = m.bodyWidth / 2 + m.speed * c0, above = env.groundTolPx + 0.5 * m.gravity * c0 * c0;
  const c = (map.supports || []).filter((s) => s.y >= lowY - above && s.y <= lowY + belowPx && xs.some((x) => x + hw > s.x && x - hw < s.x + s.w));
  if (map.floor !== undefined && map.floor >= lowY - above && map.floor <= lowY + belowPx) c.push({ y: map.floor, floor: true });
  return c.length ? c.reduce((a, s) => (s.y < a.y ? s : a)) : null;    // the shallowest: never a lower ground than needed
}
export function onLadder(map, x, feetY, env = ENVELOPE) {
  return (map?.ladders || []).find((l) => Math.abs(x - l.x) < env.ladderTolPx && feetY >= l.top - env.groundTolPx && feetY <= l.bottom + env.groundTolPx) || null;
}

/**
 * Build a collision description from DENAI-style pure level data (e.g. the exports of src/v14/level.js).
 * The data is passed in by the caller; this module never reads the DENAI repository itself.
 * solid -> column from its top down to the floor; slab -> top..bottom; WALLS -> rectangles;
 * every surface top (solid, slab, oneWay, optional, gate) is a support. Puzzle-dependent surfaces (optional, gate)
 * are treated as ALWAYS present: permissive, because the server does not know the puzzle state in N1.
 */
export function mapFromDenaiLevel(data) {
  const floor = data.WORLD.floor ?? data.WORLD.height;
  const seen = new Set(), solids = [], supports = [];
  for (const s of [...(data.SURFACES || []), ...(data.SLABS || []), ...(data.DECKS || [])]) {
    if (seen.has(s.id)) continue; seen.add(s.id);
    supports.push({ x: s.x, y: s.y, w: s.width, id: s.id, kind: s.kind });
    if (s.kind === 'solid') solids.push({ x: s.x, y: s.y, w: s.width, h: floor - s.y, id: s.id });
    if (s.kind === 'slab') solids.push({ x: s.x, y: s.y, w: s.width, h: s.bottom - s.y, id: s.id });
  }
  for (const w of data.WALLS || []) { solids.push({ x: w.x, y: w.top, w: w.width, h: w.bottom - w.top, id: w.id }); supports.push({ x: w.x, y: w.top, w: w.width, id: w.id, kind: 'wall' }); }
  return { solids, supports, ladders: (data.LADDERS || []).map((l) => ({ x: l.x, top: l.top, bottom: l.bottom, id: l.id })), floor };
}

// ── M3A: validation clock ──
// Phaser clamps long frames, so a client's physics can run SLOWER than real time (low frame rate, busy device):
// a legal jump then lasts longer in real time and would look like hovering. Clients therefore stamp each MOVE with
// their simulation time `t` (ms). The server judges movement in that time, clamped so it never runs faster than real
// time (+ CLOCK.leadMs: no speed hack) nor slower than real time / CLOCK.slowestFactor (a frozen clock cannot hover).
// The MOVE field is `ms` (`t` is the message type).
export const CLOCK = Object.freeze({ leadMs: 250, slowestFactor: 4 });
export function validationTime(clock, nowMs, clientT) {
  if (clientT === undefined) return { clock, vt: nowMs };                 // legacy clients: server arrival time
  const c = clock ? { ...clock } : { c0: clientT, s0: nowMs, last: nowMs };
  const real = nowMs - c.s0, game = clientT - c.c0;
  const vt = Math.max(c.last, c.s0 + Math.min(real + CLOCK.leadMs, Math.max(real / CLOCK.slowestFactor, game)));
  c.last = vt;
  return { clock: c, vt };
}

// ── per-seat validator state ──
export function createMover(pos, now, m = DENAI_MOTION, env = ENVELOPE) {
  // Budgets start full: identical to a player who has been standing still (a respawn/level start is idle time).
  return { x: pos.x, y: pos.y, at: now, refY: pos.y, airSince: null, lastDy: 0,
    bud: { x: m.speed * env.maxBankSec, down: m.maxFall * env.maxBankSec, up: m.jump * env.maxBankSec } };
}

/**
 * Validate one platformer MOVE. level = { world: {w,h}, map?: collision description }.
 * Returns { ok, code?, detail?, mover, grounded, flags }. `mover` is always returned (time accrual is kept even on
 * rejection) and must replace the caller's copy; the accepted position is only in it when ok.
 */
export function validatePlatformerMove(prev, msg, now, level, m = DENAI_MOTION, env = ENVELOPE) {
  const mv = { ...prev, bud: { ...prev.bud } }, flags = {};
  const el = Math.max(0, (now - prev.at) / 1000);
  mv.at = now;
  mv.bud.x = Math.min(m.speed * env.maxBankSec, mv.bud.x + m.speed * el);
  mv.bud.down = Math.min(m.maxFall * env.maxBankSec, mv.bud.down + m.maxFall * el);
  mv.bud.up = Math.min(m.jump * env.maxBankSec, mv.bud.up + m.jump * el);
  const fail = (code, detail) => ({ ok: false, code, detail, mover: mv, flags });
  const { x, y } = msg, W = level.world, hw = m.bodyWidth / 2, t = env.boundsTolPx;

  if (x < hw - t || x > W.w - hw + t || y < (W.top || 0) + m.bodyHeight - t || y > W.h + t) return fail('OUT_OF_BOUNDS', 'position outside the level bounds');
  const dx = Math.abs(x - prev.x), dy = y - prev.y;          // dy > 0 = down
  if (dx > mv.bud.x + env.slackPx) return fail('MOVE_TOO_FAR', `horizontal ${dx.toFixed(1)} px > allowance ${(mv.bud.x + env.slackPx).toFixed(1)}`);
  if (dy > 0 && dy > mv.bud.down + env.slackPx) return fail('FALL_TOO_FAST', `fall ${dy.toFixed(1)} px > allowance ${(mv.bud.down + env.slackPx).toFixed(1)}`);
  // Ekspedisi Berdua: a seesaw launch (granted by the rules) allows a higher rise for a moment
  const boost = prev.boost && now < prev.boost.until ? prev.boost.px : 0;
  if (dy < 0 && -dy > mv.bud.up + env.slackPx + boost) return fail('RISE_TOO_FAST', `rise ${(-dy).toFixed(1)} px > allowance ${(mv.bud.up + env.slackPx).toFixed(1)}`);

  const map = level.map || null;
  const ladder = msg.climbing && map ? onLadder(map, x, y, env) : null;   // climbing is only honoured on a known ladder
  if (msg.climbing) flags[ladder ? 'climbVerified' : 'climbIgnored'] = true;
  // Implicit landing: falling in one update and rising in the next is impossible in the air (DENAI has no double
  // jump), so the player touched the ground between two samples (a buffered re-jump can be shorter than the 67 ms
  // send interval). The new jump is measured from that landing. With map data the landing must be on a real support.
  let refY = prev.refY, airSince = prev.airSince, airDx = prev.airSince === null ? 0 : (prev.airDx || 0);
  if (!ladder && prev.lastDy > 0.5 && dy < -0.5) {
    const lowY = Math.max(prev.y, y);
    const sup = map ? supportNear(map, [prev.x, x], lowY, Math.max(60, dy > 0 ? dy : 0) + env.slackPx, env, m) : { y: lowY };
    if (sup) { refY = Math.max(lowY, sup.y); airSince = prev.at; airDx = 0; flags.implicitLanding = true; } else flags.reversalUnsupported = true;
  }
  if (!ladder) {
    const tauT = airSince === null ? 0 : Math.max(0, (now - airSince) / 1000 - env.lagAllowanceSec);
    const tauX = airSince === null ? 0 : Math.max(0, (airDx + dx) / m.speed - env.airDxMarginSec);
    const tau = Math.max(tauT, tauX);
    const rise = refY - y, allowed = maxRiseAt(tau, m) + env.apexSlackPx + boost;
    if (rise > allowed) return fail('JUMP_TOO_HIGH', `${rise.toFixed(1)} px above take-off > envelope ${allowed.toFixed(1)} (air ${tau.toFixed(2)} s after allowance)`);
  }
  if (map) {
    const hit = insideSolid(map, x, y, env.solidInsetPx, m);
    if (hit) return fail('INSIDE_SOLID', `body inside terrain ${hit.id ?? ''}`.trim());
    const through = pathThroughSolid(map, prev.x, prev.y, x, y, env, m);
    if (through) return fail('THROUGH_SOLID', `path crosses terrain ${through.id ?? ''}`.trim());
  }

  // accepted: consume budgets, then decide the new vertical reference
  mv.bud.x = Math.max(0, mv.bud.x - dx);
  if (dy > 0) mv.bud.down = Math.max(0, mv.bud.down - dy); else mv.bud.up = Math.max(0, mv.bud.up + dy);
  mv.x = x; mv.y = y; mv.lastDy = dy; mv.refY = refY; mv.airSince = airSince; mv.airDx = airDx + dx;
  let grounded = false;
  if (ladder) { grounded = true; flags.ladder = ladder.id; }
  else if (msg.grounded) {
    if (map) { grounded = !!supportUnder(map, x, y, env, m); flags[grounded ? 'groundVerified' : 'groundRejected'] = true; }
    else { grounded = dy >= -env.slackPx; flags[grounded ? 'groundUnverifiable' : 'groundRejected'] = true; }   // no map: only "not rising" can be checked
  }
  if (grounded) { mv.refY = y; mv.airSince = null; mv.airDx = 0; }
  else if (mv.airSince === null) mv.airSince = prev.at;       // left the ground somewhere after the last grounded report
  return { ok: true, mover: mv, grounded, flags };
}
