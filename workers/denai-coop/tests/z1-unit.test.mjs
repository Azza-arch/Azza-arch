// Co-op Zone 1 (new game): rules, map and movement limits. node --test tests/z1-unit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels.js';
import { RULES, createGame, pullLever, claimGem, claimCheckpoint, isComplete, respawnPoint, mapFor } from '../src/coopz1.js';
import { LEVERS, GEMS, CHECKPOINTS, DOOR, SPAWN, MOTION, POOL, raftTop, END } from '../../../denai/game/src/coop/z1-map.js';
import { PL } from '../../../denai/game/src/runtime/player.js';
import { createMover, validatePlatformerMove, insideSolid, supportUnder, ENVELOPE } from '../src/movement.js';
import { parseClientMessage } from '../src/protocol.js';

const at = (id) => ({ x: LEVERS[id].x, y: LEVERS[id].gy });
const L = LEVELS['z1-coop'];

test('lever roles: each seat has its own levers', () => {
  const g = createGame();
  assert.equal(pullLever(g, 2, at('liftD'), 'liftD', 1000).code, 'NOT_YOUR_LEVER');
  assert.equal(pullLever(g, 1, at('liftU'), 'liftU', 1000).code, 'NOT_YOUR_LEVER');
  assert.equal(pullLever(g, 1, { x: at('liftD').x + 400, y: at('liftD').y }, 'liftD', 1000).code, 'TOO_FAR');
});

test('lift needs both players: 0 − 3 − 3 + 2 = −4', () => {
  const g = createGame(); let t = 1000;
  for (const [s, id] of [[1, 'liftD'], [1, 'liftD']]) { const r = pullLever(g, s, at(id), id, t, t - 1000); assert.ok(r.ok); t += 1000; }
  assert.equal(g.machines.lift.floor, -6); assert.equal(g.machines.lift.solved, false);
  assert.equal(pullLever(g, 1, at('liftD'), 'liftD', t, t - 1000).event.moved, false, 'no floor −9');
  const r = pullLever(g, 2, at('liftU'), 'liftU', t + 1000, t);
  assert.equal(g.machines.lift.floor, -4); assert.ok(g.machines.lift.solved); assert.match(r.event.text, /kunci/);
  assert.ok(!mapFor(g).solids.some((s) => s.id === 'gate1'), 'gate opens');
});

test('river needs both players: −5 + 2 + 2 + 2 + 2 − 3 = 0, and one player alone cannot reach 0', () => {
  let g = createGame(), t = 1e6;
  for (let i = 0; i < 4; i++) { pullLever(g, 2, at('poolU'), 'poolU', (t += 1000), t - 1000); }
  assert.equal(g.machines.pool.L, 3); pullLever(g, 1, at('poolD'), 'poolD', (t += 1000), t - 1000);
  assert.equal(g.machines.pool.L, 0); assert.ok(g.machines.pool.solved);
  // P2 alone: −5, −3, −1, +1, +3 (never 0); P1 alone only goes down
  g = createGame(); const seen = [];
  for (let i = 0; i < 6; i++) { pullLever(g, 2, at('poolU'), 'poolU', (t += 1000), t - 1000); seen.push(g.machines.pool.L); }
  assert.ok(!seen.includes(0));
});

test('gems, checkpoints, completion at the door', () => {
  const g = createGame(), gem = GEMS[0];
  assert.equal(claimGem(g, 1, { x: gem.x, y: gem.y + 40 }, gem.id).ok, true);
  assert.equal(claimGem(g, 2, { x: gem.x, y: gem.y + 40 }, gem.id).code, 'COIN_ALREADY_TAKEN');
  assert.equal(claimGem(g, 2, { x: gem.x + 500, y: gem.y + 40 }, GEMS[1].id).code, 'TOO_FAR');
  const c2 = CHECKPOINTS[2];
  assert.ok(claimCheckpoint(g, 1, { x: c2.x, y: c2.y }, c2.id).ok);
  assert.equal(claimCheckpoint(g, 2, CHECKPOINTS[1], CHECKPOINTS[1].id).code, 'CHECKPOINT_BEHIND');
  assert.deepEqual(respawnPoint(g), { x: c2.x, y: c2.y });
  const seat = (x) => ({ connected: true, arrived: true, x, y: DOOR.y });
  assert.equal(isComplete(g, [seat(DOOR.x), seat(DOOR.x + 10)]), false, 'machines not solved');
  g.machines.lift.solved = g.machines.pool.solved = true;
  assert.equal(isComplete(g, [seat(DOOR.x), seat(DOOR.x + 300)]), false, 'partner not at the door');
  assert.equal(isComplete(g, [seat(DOOR.x), seat(DOOR.x + 10)]), true);
  assert.ok(RULES.anySolved(g));
});

test('map: spawns, flags, levers and the door stand on support, not inside terrain', () => {
  const map = mapFor(createGame()), m = MOTION;
  for (const p of [SPAWN[1], SPAWN[2], ...CHECKPOINTS, DOOR, ...Object.values(LEVERS).map((l) => ({ x: l.x, y: l.gy }))]) {
    assert.equal(insideSolid(map, p.x, p.y, ENVELOPE.solidInsetPx, m), null, `${p.x},${p.y} inside`);
    assert.ok(supportUnder(map, p.x, p.y, ENVELOPE, m), `${p.x},${p.y} unsupported`);
  }
  assert.ok(supportUnder(map, (POOL.x0 + POOL.x1) / 2, raftTop(-5), ENVELOPE, m), 'raft is a support');
  assert.equal(L.world.w, END); assert.equal(L.motion, MOTION);
});

test('JOIN accepts a Kedai look and refuses anything else', () => {
  assert.ok(parseClientMessage(JSON.stringify({ t: 'JOIN', v: 2, level: 'z1-coop', look: 'pink' })).ok);
  assert.equal(parseClientMessage(JSON.stringify({ t: 'JOIN', v: 2, level: 'z1-coop', look: 'gold' })).code, 'BAD_FIELD');
});

// The new game's physics (runtime/player.js PL), on flat ground at feet y = G, sampled at 15 Hz like the page sends.
function run(script, x0 = 200, G = 412, secs = 3) {
  const map = mapFor(createGame()); let mv = createMover({ x: x0, y: G }, 0, MOTION), x = x0, y = G, vx = 0, vy = 0, ground = true, charges = 3, dashUntil = -1, bad = [];
  for (let f = 1; f <= secs * 60; f++) {
    const t = f / 60, i = script(t, { ground, vy }), dt = 1 / 60;
    if (i.dash && dashUntil < t) dashUntil = t + PL.dashTime / 1000;
    if (t < dashUntil) { vx = PL.dashSpeed; vy = 0; }
    else {
      vx = Math.min(PL.run, vx + PL.accel * dt);
      vy = Math.min(PL.maxFall, vy + (vy < 0 ? PL.gRise : PL.gFall) * dt);
      if (i.jump && ground) { vy = PL.jumpV; ground = false; }
      if (i.spring && ground) { vy = -1000; ground = false; }
      if (i.recoil && !ground && charges > 0) { charges--; vy = Math.min(vy, -PL.recoilUp); }
    }
    x += vx * dt; y += vy * dt; if (y >= G) { y = G; vy = 0; ground = true; charges = 3; }
    if (x > END - 40) x = END - 40;
    if (f % 4 === 0) {
      const r = validatePlatformerMove(mv, { x, y, grounded: ground }, t * 1000, { ...L, map: { ...map, solids: [] } }, MOTION);
      mv = r.mover; if (!r.ok) bad.push(`${t.toFixed(2)}s ${r.code} ${r.detail}`);
    }
  }
  return bad;
}

test('movement limits accept real play: run, jump, dash, spring with three recoils', () => {
  assert.deepEqual(run(() => ({})), []);
  assert.deepEqual(run((t) => ({ jump: t > 0.2 })), []);
  assert.deepEqual(run((t) => ({ dash: Math.floor(t * 10) % 7 === 0, jump: t > 0.5 })), []);
  let n = 0;
  assert.deepEqual(run((t, s) => ({ spring: t > 0.2 && t < 0.25, recoil: !s.ground && s.vy > -60 && (n++ % 10 === 0) }), 200, 412, 4), []);
});

test('movement limits still refuse a teleport and flying', () => {
  const map = mapFor(createGame()); let mv = createMover({ x: 200, y: 412 }, 0, MOTION);
  assert.equal(validatePlatformerMove(mv, { x: 1200, y: 412, grounded: true }, 70, { ...L, map }, MOTION).code, 'MOVE_TOO_FAR');
  let bad = null;
  for (let k = 1; k < 80 && !bad; k++) { const r = validatePlatformerMove(mv, { x: 200, y: 412 - k * 12 }, k * 67, { ...L, map }, MOTION); mv = r.mover; if (!r.ok) bad = r.code; }
  assert.equal(bad, 'JUMP_TOO_HIGH');
});
