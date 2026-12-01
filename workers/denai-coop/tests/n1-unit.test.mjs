// N1 unit tests (Node built-in test runner; no dependencies). Pure modules only: protocol, movement validator,
// map adapter. DENAI repository files are only IMPORTED (read-only) for constant-drift checks and real World 1
// geometry; if the repository is not next to this folder those tests are reported as skipped (BLOCKED).
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { parseClientMessage, PROTOCOL_VERSION } from '../src/protocol.js';
import { DENAI_MOTION, ENVELOPE, apexPx, maxRiseAt, createMover, validatePlatformerMove, mapFromDenaiLevel, insideSolid } from '../src/movement.js';
import { LEVELS } from '../src/levels.js';
import { makeBody, randomInputs, trajectory, rng } from './lib/platformer-sim.mjs';

const REPO = process.env.DENAI_REPO || new URL('../../../', import.meta.url).pathname;
const SRC = REPO + 'app/addmath/denai/src/';
const HAVE_REPO = existsSync(SRC + 'level.js') && existsSync(SRC + 'v14/level.js');
const BLOCKED = HAVE_REPO ? false : `BLOCKED: DENAI repository not found at ${REPO} (set DENAI_REPO)`;
const W1 = HAVE_REPO ? await import(SRC + 'v14/level.js') : null;
const W1MAP = W1 ? mapFromDenaiLevel(W1) : null;
const W1LEVEL = W1 ? { world: { w: W1.WORLD.width, h: W1.WORLD.height }, map: W1MAP } : null;
export const summary = { replays: [] };

/** Deliver a trajectory like one TCP stream: in order, each message delayed by base + U(0, jitter) (+ spikes). */
function arrivals(traj, { base = 0, jitter = 0, spikeP = 0, spikeMs = 0, seed = 1 } = {}) {
  const r = rng(seed); let prev = -Infinity;
  return traj.map((p) => { const a = Math.max(prev, p.tMs + base + r() * jitter + (r() < spikeP ? spikeMs : 0)); prev = a; return a; });
}
/** Replay through the validator exactly as the room does; returns { accepted, rejected: [codes], flags }. */
function replay(traj, level, start, delivery, t0 = 100000) {
  let mv = createMover(start, t0); const arr = arrivals(traj, delivery), res = { accepted: 0, rejected: [], flags: {} };
  traj.forEach((p, i) => {
    const r = validatePlatformerMove(mv, p, t0 + arr[i], level);
    mv = r.mover;
    for (const f of Object.keys(r.flags)) res.flags[f] = (res.flags[f] || 0) + 1;
    if (r.ok) res.accepted++; else res.rejected.push(`${r.code}@${i}: ${r.detail}`);
  });
  return res;
}
const plain = (lvl) => ({ world: LEVELS[lvl].world, map: null });

describe('U1 protocol v2', () => {
  test('accepts v2 fields', () => {
    for (const m of [{ t: 'JOIN', v: 2, level: 'test-a', create: true }, { t: 'TRANSITION', level: 'test-b' },
      { t: 'MOVE', seq: 3, x: 1, y: 2, vx: -280, vy: 850, grounded: true, climbing: false, e: 4 }])
      assert.equal(parseClientMessage(JSON.stringify(m)).ok, true, JSON.stringify(m));
    assert.equal(PROTOCOL_VERSION, 2);
  });
  test('rejects malformed v2 fields', () => {
    const cases = [[{ t: 'JOIN', create: false }, 'BAD_FIELD'], [{ t: 'JOIN', level: 'Bad Level!' }, 'BAD_FIELD'], [{ t: 'TRANSITION' }, 'MISSING_FIELD'],
      [{ t: 'TRANSITION', level: 'x'.repeat(30) }, 'BAD_FIELD'], [{ t: 'MOVE', seq: 1, x: 1, y: 1, grounded: 'yes' }, 'BAD_FIELD'],
      [{ t: 'MOVE', seq: 1, x: 1, y: 1, e: -1 }, 'BAD_FIELD'], [{ t: 'MOVE', seq: 1, x: 1, y: 1, vx: 1e9 }, 'BAD_FIELD'],
      [{ t: 'TRANSITION', level: 'test-a', seat: 2 }, 'IDENTITY_NOT_ALLOWED'], [{ t: 'MOVE', seq: 1, x: 1, y: 1, player: 2 }, 'IDENTITY_NOT_ALLOWED']];
    for (const [m, code] of cases) assert.equal(parseClientMessage(JSON.stringify(m)).code, code, JSON.stringify(m));
  });
});

describe('U2 movement constants match DENAI (read-only import)', () => {
  test('MOTION, max fall, gravity', { skip: BLOCKED }, async () => {
    const root = await import(SRC + 'level.js');
    for (const k of ['speed', 'jump', 'climb', 'bodyWidth', 'bodyHeight']) assert.equal(DENAI_MOTION[k], root.MOTION[k], k);
    assert.equal(DENAI_MOTION.coyoteMs, root.MOTION.coyote);
    assert.equal(DENAI_MOTION.gravity, W1.WORLD.gravity);
    const { readFileSync } = await import('node:fs');
    assert.match(readFileSync(SRC + 'v14/core/player.js', 'utf8'), /setMaxVelocity\(MOTION\.speed, 850\)/);
    assert.equal(DENAI_MOTION.maxFall, 850);
  });
  test('analytic apex bounds DENAI\'s own 60 Hz jump envelope', { skip: BLOCKED }, async () => {
    const q = await import(SRC + 'v14/levels/w2/quadratic.js');
    const env = q.jumpEnvelope(DENAI_MOTION, DENAI_MOTION.gravity);
    assert.ok(env.peak <= apexPx() && apexPx() - env.peak < 6, `measured ${env.peak} vs analytic ${apexPx()}`);
    for (const p of env.path) assert.ok(p.rise <= maxRiseAt(p.t) + 1e-6, `envelope below the real path at t=${p.t}`);
    summary.apex = { analytic: +apexPx().toFixed(2), denai60Hz: +env.peak.toFixed(2) };
  });
});

describe('U3 normal movement is not rejected (map-less synthetic level)', () => {
  const deliveries = { exact: {}, 'jitter 0-100 ms': { jitter: 100 }, 'jitter 0-200 ms': { jitter: 200 }, 'jitter 0-300 ms': { jitter: 300 },
    'jitter 0-400 ms': { jitter: 400 }, 'jitter 100 ms + 5% spikes of 250 ms': { jitter: 100, spikeP: 0.05, spikeMs: 250 } };
  for (const [name, d] of Object.entries(deliveries)) {
    test(`100 random 20 s runs with jumps, test-a floor, ${name}`, () => {
      let acc = 0; const rej = [];
      for (let seed = 1; seed <= 100; seed++) {
        const L = LEVELS['test-a'], b = makeBody(L.spawn[1].x, L.spawn[1].y);
        const r = replay(trajectory(b, randomInputs(seed, 20), { w: L.world.w, h: L.world.h }), plain('test-a'), L.spawn[1], { ...d, seed });
        acc += r.accepted; rej.push(...r.rejected.map((x) => `seed ${seed} ${x}`));
      }
      summary.replays.push({ level: 'test-a', delivery: name, accepted: acc, rejected: rej.length });
      assert.deepEqual(rej, []);
    });
  }
  test('falling from height (test-b spawn in the air), jitter 0-300 ms', () => {
    let acc = 0; const rej = [];
    for (let seed = 1; seed <= 50; seed++) {
      const L = LEVELS['test-b'], b = makeBody(L.spawn[1].x, L.spawn[1].y); b.grounded = false;
      const r = replay(trajectory(b, randomInputs(seed, 6), { w: L.world.w, h: L.world.h }), plain('test-b'), L.spawn[1], { jitter: 300, seed });
      acc += r.accepted; rej.push(...r.rejected);
    }
    summary.replays.push({ level: 'test-b (falls)', delivery: 'jitter 0-300 ms', accepted: acc, rejected: rej.length });
    assert.deepEqual(rej, []);
  });
});

describe('U4 real DENAI World 1 geometry (read-only data)', () => {
  test('map adapter builds terrain from World 1 data', { skip: BLOCKED }, () => {
    assert.ok(W1MAP.solids.length >= 20 && W1MAP.supports.length >= 30 && W1MAP.ladders.length === 3);
    assert.equal(insideSolid(W1MAP, W1.SPAWN.x, W1.SPAWN.feet, ENVELOPE.solidInsetPx), null, 'spawn is not inside terrain');
  });
  for (const [name, d] of Object.entries({ exact: {}, 'jitter 0-300 ms': { jitter: 300 } })) {
    test(`60 random 25 s runs from the World 1 spawn (steps, slabs, decks, chasm), ${name}`, { skip: BLOCKED }, () => {
      let acc = 0; const rej = [], flags = {};
      for (let seed = 1; seed <= 60; seed++) {
        const b = makeBody(W1.SPAWN.x, W1.SPAWN.feet);
        const traj = trajectory(b, randomInputs(seed * 7, 25), { w: W1.WORLD.width, h: W1MAP.floor, map: W1MAP });
        const r = replay(traj, W1LEVEL, { x: W1.SPAWN.x, y: W1.SPAWN.feet }, { ...d, seed });
        acc += r.accepted; rej.push(...r.rejected.map((x) => `seed ${seed} ${x}`));
        for (const [k, v] of Object.entries(r.flags)) flags[k] = (flags[k] || 0) + v;
      }
      summary.replays.push({ level: 'DENAI World 1 map', delivery: name, accepted: acc, rejected: rej.length, flags });
      assert.deepEqual(rej, []);
    });
  }
  test('legitimate ladder climb on root-ladder (1404 -> 1080) is accepted', { skip: BLOCKED }, () => {
    let mv = createMover({ x: 1215, y: 1404 }, 0), t = 0;
    for (let y = 1394; y >= 1080; y -= 10) { t += 67; const r = validatePlatformerMove(mv, { x: 1215, y, climbing: true }, t, W1LEVEL); assert.ok(r.ok, `${y}: ${r.code} ${r.detail}`); mv = r.mover; }
  });
});

describe('U5 injected violations are rejected', () => {
  const L = plain('test-a'), F = 900, at = (mv, m, t, lvl = L) => validatePlatformerMove(mv, m, t, lvl);
  test('teleport (300 px in one update)', () => assert.equal(at(createMover({ x: 400, y: F }, 0), { x: 700, y: F }, 67).code, 'MOVE_TOO_FAR'));
  test('idle time does not bank a long move (10 s idle, then 200 px)', () => assert.equal(at(createMover({ x: 400, y: F }, 0), { x: 600, y: F }, 10000).code, 'MOVE_TOO_FAR'));
  test('rising faster than the jump impulse (300 px up)', () => assert.equal(at(createMover({ x: 400, y: F }, 0), { x: 400, y: F - 300 }, 500).code, 'RISE_TOO_FAST'));
  test('falling faster than 850 px/s (600 px in 0.1 s)', () => assert.equal(at(createMover({ x: 400, y: 300 }, 0), { x: 400, y: 900 }, 100).code, 'FALL_TOO_FAST'));
  test('jump higher than the apex (3 x 60 px up)', () => {
    let mv = createMover({ x: 400, y: F }, 0), r;
    for (let i = 1; i <= 3; i++) { r = at(mv, { x: 400, y: F - 60 * i }, i * 67); mv = r.mover; if (!r.ok) break; }
    assert.equal(r.code, 'JUMP_TOO_HIGH');
  });
  test('hovering in the air (stay 80 px up, no grounded claim) is rejected after the envelope', () => {
    let mv = createMover({ x: 400, y: F }, 0), r, t = 0, x = 400;
    do { t += 67; x += 18; r = at(mv, { x, y: F - 80 }, t); mv = r.mover; } while (r.ok && t < 5000);
    assert.equal(r.code, 'JUMP_TOO_HIGH'); assert.ok(t > 300 && t < 1500, `rejected after ${t} ms`);   // M1: horizontal-airtime clock catches a moving hover sooner
    summary.hoverRejectedAfterMs = t;
  });
  test('out of bounds', () => {
    assert.equal(at(createMover({ x: 400, y: F }, 0), { x: -50, y: F }, 67).code, 'OUT_OF_BOUNDS');
    assert.equal(at(createMover({ x: 400, y: F }, 0), { x: 400, y: F + 50 }, 67).code, 'OUT_OF_BOUNDS');
  });
  test('climbing claim without ladder data is ignored (cannot fly up)', () => {
    let mv = createMover({ x: 400, y: F }, 0), r;
    for (let i = 1; i <= 20; i++) { r = at(mv, { x: 400, y: F - 10 * i, climbing: true }, i * 67); mv = r.mover; if (!r.ok) break; }
    assert.equal(r.code, 'JUMP_TOO_HIGH'); assert.equal(r.flags.climbIgnored, true);
  });
  test('W1: body inside terrain (meadow column)', { skip: BLOCKED }, () => assert.equal(at(createMover({ x: 300, y: 1296 }, 0), { x: 300, y: 1340 }, 200, W1LEVEL).code, 'INSIDE_SOLID'));
  test('W1: path through a wall (tinjau-low-left) in one update', { skip: BLOCKED }, () => assert.equal(at(createMover({ x: 4300, y: 1134 }, 0), { x: 4248, y: 1134 }, 200, W1LEVEL).code, 'THROUGH_SOLID'));
  test('W1: climbing claim away from any ladder is ignored', { skip: BLOCKED }, () => {
    let mv = createMover({ x: 700, y: 1296 }, 0), r;
    for (let i = 1; i <= 20; i++) { r = at(mv, { x: 700, y: 1296 - 10 * i, climbing: true }, i * 67, W1LEVEL); mv = r.mover; if (!r.ok) break; }
    assert.equal(r.code, 'JUMP_TOO_HIGH');
  });
  test('W1: air-jump with a false grounded claim (no support) is rejected', { skip: BLOCKED }, () => {
    let mv = createMover({ x: 300, y: 1296 }, 0), r = at(mv, { x: 300, y: 1206 }, 300, W1LEVEL); mv = r.mover; assert.ok(r.ok);
    r = at(mv, { x: 300, y: 1206, grounded: true }, 367, W1LEVEL); mv = r.mover; assert.ok(r.ok); assert.equal(r.flags.groundRejected, true);
    r = at(mv, { x: 300, y: 1120 }, 600, W1LEVEL); assert.equal(r.code, 'JUMP_TOO_HIGH');
  });
  test('W1: mid-air fall-then-rise (fake landing, no support below) is rejected', { skip: BLOCKED }, () => {
    let mv = createMover({ x: 300, y: 1296 }, 0), r = at(mv, { x: 300, y: 1210 }, 300, W1LEVEL); mv = r.mover; assert.ok(r.ok);
    r = at(mv, { x: 300, y: 1214 }, 367, W1LEVEL); mv = r.mover; assert.ok(r.ok);              // "falls" 4 px ...
    r = at(mv, { x: 300, y: 1130 }, 600, W1LEVEL);                                             // ... then jumps again in the air
    assert.equal(r.code, 'JUMP_TOO_HIGH'); assert.equal(r.flags.reversalUnsupported, true);
  });
  test('a rejected update leaves the authoritative position unchanged', () => {
    const mv = createMover({ x: 400, y: F }, 0), r = at(mv, { x: 900, y: F }, 67);
    assert.equal(r.ok, false); assert.equal(r.mover.x, 400); assert.equal(r.mover.y, F);
  });
});

describe('U6 documented limitation (asserts CURRENT behaviour, not desired behaviour)', () => {
  test('KNOWN LIMITATION: without map data, repeated grounded claims allow air-jumping', () => {
    let mv = createMover({ x: 400, y: 900 }, 0), t = 0, ok = true;
    for (let k = 0; k < 4; k++) {    // jump 90 px, "land" in mid-air, jump again ...
      t += 300; let r = validatePlatformerMove(mv, { x: 400, y: mv.y - 90 }, t, plain('test-a')); ok &&= r.ok; mv = r.mover;
      t += 67; r = validatePlatformerMove(mv, { x: 400, y: mv.y, grounded: true }, t, plain('test-a')); ok &&= r.ok; mv = r.mover;
    }
    assert.ok(ok && mv.y === 900 - 360, 'if this starts failing, the limitation was fixed: update N1-TECHNICAL-LIMITATIONS.md');
    summary.knownLimitationAirJumpMapless = 'accepted (360 px climbed with false grounded claims)';
  });
  test('KNOWN LIMITATION: without map data, a fake fall-then-rise counts as a landing', () => {
    let mv = createMover({ x: 400, y: 900 }, 0), t = 0, ok = true;
    for (let k = 0; k < 4; k++) {
      t += 300; let r = validatePlatformerMove(mv, { x: 400, y: mv.y - 85 }, t, plain('test-a')); ok &&= r.ok; mv = r.mover;
      t += 67; r = validatePlatformerMove(mv, { x: 400, y: mv.y + 2 }, t, plain('test-a')); ok &&= r.ok; mv = r.mover;
    }
    assert.ok(ok && mv.y < 900 - 300, 'if this starts failing, the limitation was fixed: update N1-TECHNICAL-LIMITATIONS.md');
  });
});

after(async () => {
  const { writeFileSync, mkdirSync } = await import('node:fs');
  const dir = new URL('../evidence/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'n1-unit-summary.json', JSON.stringify({ when: new Date().toISOString(), denaiRepo: HAVE_REPO ? REPO : null, envelope: ENVELOPE, ...summary }, null, 1));
});
