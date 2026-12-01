// M1 unit tests: vendored DENAI files are byte-identical to the DENAI repository (read-only check), the co-op
// gameplay rules (src/coop.js) accept valid actions and reject forged / duplicate / invalid ones, and normal movement
// on the real World 1 co-op map is not rejected by the server's validator.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as C from '../src/coop.js';
import * as W1 from '../../../app/addmath/denai/src/v14/level.js';
import { createMover, validatePlatformerMove } from '../src/movement.js';
import { makeBody, randomInputs, trajectory } from './lib/platformer-sim.mjs';

const REPO = process.env.DENAI_REPO || new URL('../../../', import.meta.url).pathname;
const DENAI = REPO + 'app/addmath/denai/';
const BLOCKED = existsSync(DENAI + 'src/level.js') ? false : `BLOCKED: DENAI repository not found at ${REPO}`;
const VENDORED = ['src/level.js', 'src/v14/level.js', 'src/v14/puzzles/index.js', 'src/v14/puzzles/rules.js', 'src/v14/puzzles/models/linear-cost.js',
  'src/v14/puzzles/models/composite.js', 'src/v14/puzzles/models/inverse.js', 'src/v14/puzzles/definitions/world1.js', 'vendor/phaser-3.90.0.min.js',
  'assets/kenney-pixel-platformer/Tilemap/tilemap-characters_packed.png', 'assets/kenney-pixel-platformer/Tilemap/tilemap_packed.png',
  'assets/kenney-pixel-platformer/KENNEY-PIXEL-PLATFORMER-LICENSE.txt'];
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const PUB = new URL('../../../app/addmath/denai/', import.meta.url).pathname;
const at = (x, y) => ({ x, y });
const T = C.STATION;

describe('M1-U1 reused DENAI files are unchanged copies', () => {
  for (const f of VENDORED) test(f, { skip: BLOCKED }, () => assert.equal(sha(PUB + f), sha(DENAI + f)));
});

describe('M1-U2 lift station (DENAI supply-store maths)', () => {
  test('every live 1-1 variant: DENAI\'s accepted answers solve, others give DENAI\'s codes', () => {
    for (let run = 1; run <= C.SUPPLY.length; run++) {
      const def = C.SUPPLY[run - 1], p = def.parameters;
      for (let x = 0; x <= p.stock + 1; x++) {
        const g = C.createGame(run), r = C.stationInput(g, 1, at(T.x, T.feet), { station: 'lift', value: x }, 10000);
        assert.equal(r.ok, true);
        assert.equal(r.event.correct, def.answer.accepted.includes(x), `${def.id} x=${x}`);
        assert.equal(g.station.solved, r.event.correct);
        if (!r.event.correct) assert.ok(['range', 'short', 'budget'].includes(r.event.code));
      }
    }
  });
  test('rejects: far away, unknown station, too fast, duplicate after solved', () => {
    const g = C.createGame(1), good = C.SUPPLY[0].answer.best;
    assert.equal(C.stationInput(g, 2, at(T.x + 300, T.feet), { station: 'lift', value: good }, 10000).code, 'TOO_FAR');
    assert.equal(C.stationInput(g, 2, at(T.x, T.feet - 120), { station: 'lift', value: good }, 10000).code, 'TOO_FAR');
    assert.equal(C.stationInput(g, 1, at(T.x, T.feet), { station: 'probe', value: good }, 10000).code, 'UNKNOWN_STATION');
    assert.equal(C.stationInput(g, 1, at(T.x, T.feet), { station: 'lift', value: 1 }, 10000, 9500).code, 'TOO_FAST');
    assert.equal(g.station.solved, false);
    assert.equal(C.stationInput(g, 1, at(T.x, T.feet), { station: 'lift', value: good }, 10000).event.correct, true);
    assert.equal(C.stationInput(g, 2, at(T.x, T.feet), { station: 'lift', value: good }, 20000).code, 'ALREADY_SOLVED');
  });
});

describe('M1-U3 coins, checkpoints, respawn, completion', () => {
  const coin = W1.COLLECTIBLES[0];
  test('coin: reach from the accepted body only; no duplicates; unknown ids', () => {
    const g = C.createGame(1);
    assert.equal(C.claimCoin(g, 1, at(coin.x, 1296), coin.id).code, 'TOO_FAR');            // standing below: out of reach
    assert.equal(C.claimCoin(g, 1, at(coin.x, coin.y + 60), 'no-such-coin').code, 'UNKNOWN_COIN');
    const r = C.claimCoin(g, 1, at(coin.x, coin.y + 60), coin.id);                         // body around the coin (jump apex)
    assert.deepEqual([r.ok, r.event.total], [true, 1]);
    assert.equal(C.claimCoin(g, 2, at(coin.x, coin.y + 60), coin.id).code, 'COIN_ALREADY_TAKEN');
    assert.equal(C.claimCoin(g, 1, at(coin.x, coin.y + 60), coin.id).code, 'COIN_ALREADY_TAKEN');
  });
  test('checkpoint: forward only, bridge requirement, reach; respawn uses the team checkpoint', () => {
    const g = C.createGame(1), [start, rise, gate] = W1.CHECKPOINTS;
    assert.deepEqual(C.respawnPoint(g), { x: start.x, y: start.feet });
    assert.equal(C.claimCheckpoint(g, 1, at(rise.x + 200, rise.feet), rise.id).code, 'TOO_FAR');
    assert.equal(C.claimCheckpoint(g, 1, at(rise.x, rise.feet), rise.id).ok, true);
    assert.deepEqual(C.respawnPoint(g), { x: rise.x, y: rise.feet });
    assert.equal(C.claimCheckpoint(g, 2, at(start.x, start.feet), start.id).code, 'NOT_FORWARD');
    assert.equal(C.claimCheckpoint(g, 2, at(gate.x, gate.feet), gate.id).code, 'LOCKED');
    assert.equal(C.claimCheckpoint(g, 2, at(gate.x, gate.feet), 'nope').code, 'UNKNOWN_CHECKPOINT');
  });
  test('completion needs the bridge AND both players connected at the goal', () => {
    const goal = { x: W1.GOAL.x, y: W1.GOAL.feet, connected: true, arrived: true }, away = { ...goal, x: 100 };
    const g = C.createGame(1);
    assert.equal(C.isComplete(g, [goal, goal]), false, 'bridge not solved');
    g.station.solved = true;
    assert.equal(C.isComplete(g, [goal, away]), false, 'one player only');
    assert.equal(C.isComplete(g, [goal, { ...goal, connected: false }]), false, 'partner disconnected');
    assert.equal(C.isComplete(g, [goal, null]), false, 'partner missing');
    assert.equal(C.isComplete(g, [goal, goal]), true);
  });
});

describe('M1-U4 movement on the real co-op map', () => {
  test('40 random 25 s runs from the spawn: 0 rejections (lift locked)', () => {
    let rej = [], acc = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = makeBody(60, 1296), traj = trajectory(b, randomInputs(seed * 13, 25), { w: 5940, h: C.MAP_LOCKED.floor, map: C.MAP_LOCKED });
      let mv = createMover({ x: 60, y: 1296 }, 0);
      for (const p of traj) { const r = validatePlatformerMove(mv, p, p.tMs, { world: { w: 5940, h: 1600 }, map: C.MAP_LOCKED }); mv = r.mover; if (r.ok) acc++; else { rej.push(`seed ${seed} ${r.code}`); break; } }
    }
    assert.deepEqual(rej, []); assert.ok(acc > 5000);
  });
  test('walking over the chasm at deck height: rejected while locked, accepted once the bridge is open', () => {
    const LIFT = W1.GATES[0];
    const walk = (map) => { let mv = createMover({ x: LIFT.x - 30, y: 1242 }, 0), t = 0;
      for (let x = LIFT.x - 12; x <= LIFT.x + LIFT.width + 20; x += 18) { t += 67; const r = validatePlatformerMove(mv, { x, y: 1242, grounded: true }, t, { world: { w: 5940, h: 1600 }, map }); if (!r.ok) return r.code; mv = r.mover; }
      return 'ok'; };
    assert.equal(walk(C.MAP_LOCKED), 'JUMP_TOO_HIGH');      // walking on air: no support, envelope runs out
    assert.equal(walk(C.MAP_OPEN), 'ok');
  });
});
