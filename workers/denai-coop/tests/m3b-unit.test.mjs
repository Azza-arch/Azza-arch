// M3B unit tests: co-op Level 1-2 — vendored DENAI files unchanged, the two-machine composition rules checked against
// DENAI's own composition.js (command/solved), forged/duplicate/invalid actions, coins/secrets/checkpoints/completion,
// reachability on the real solo V3 map with DENAI-like physics (ladders included), and normal movement accepted.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as M from '../../../denai/coop/l12/l12-map.js';
import * as R from '../src/coop12.js';
import { command, initialPuzzle, solved as denaiSolved } from '../../../app/addmath/denai/src/v14/levels/composition.js';
import { createMover, validatePlatformerMove } from '../src/movement.js';
import { makeBody, step, randomInputs, trajectory } from './lib/platformer-sim.mjs';

const REPO = process.env.DENAI_REPO || new URL('../../../', import.meta.url).pathname;
const BLOCKED = existsSync(REPO + 'app/addmath/denai/src/level.js') ? false : `BLOCKED: DENAI repository not found at ${REPO}`;
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const { W } = M;
const at = (sid, m) => ({ x: M.MACHINES[sid][m].x, y: M.MACHINES[sid][m].feet });
const run = (g, seat, sid, machine, x, now = 1e6) => R.machineRun(g, seat, at(sid, machine), x === undefined ? { station: sid, machine } : { station: sid, machine, x }, now);

// reachability: supports reachable from the spawn with real jumps / walk-offs, plus DENAI ladders (climb, step off at the top)
function explore(state) {
  const map = M.collision(state), world = { w: M.WORLD.width, h: map.floor, map };
  const supportAt = (x, y) => map.supports.filter((s) => Math.abs(s.y - y) < 0.5 && x + 14 > s.x && x - 14 < s.x + s.w).sort((a, b) => a.y - b.y)[0];
  const coins = new Set(), seen = new Set(), queue = [];
  const visit = (id) => { if (!seen.has(id)) { seen.add(id); queue.push(id); } };
  const sim = (b, inputs) => {
    let air = false;
    for (let f = 0; f < 170; f++) {
      step(b, inputs(f), world);
      for (const c of W.COINS) if (Math.abs(c.x - b.x) <= 30 && Math.abs(c.y - (b.y - 30)) <= 48) coins.add(c.id);
      if (b.y > M.RESPAWN_BELOW) return;
      if (!b.grounded) air = true; else if (air || f > 40) { const s = supportAt(b.x, b.y); if (s) visit(s.id); if (air) return; }
    }
  };
  visit(supportAt(M.SPAWN[1].x, M.SPAWN[1].y).id);
  while (queue.length) {
    const id = queue.shift(), sup = map.supports.find((s) => s.id === id);
    const clear = (x) => !map.solids.some((q) => x + 14 > q.x + 1 && x - 14 < q.x + q.w - 1 && sup.y - 1 > q.y && sup.y - 60 < q.y + q.h);
    for (let x = sup.x + 2; x <= sup.x + sup.w - 2; x += 9) if (clear(x)) for (const dir of [-1, 0, 1]) for (const jf of [null, 0, 4, 8, 14, 22, 34]) for (const hold of [170, 12, 24]) {
      const b = makeBody(x, sup.y); b.t = 1; sim(b, (f) => ({ dir: f < hold ? dir : 0, jump: f === jf }));
    }
    for (const l of map.ladders) if (sup.x <= l.x && sup.x + sup.w >= l.x && Math.abs(sup.y - l.bottom) < 0.5) {   // climb this ladder
      const top = supportAt(l.x, l.top); if (top) visit(top.id);
      for (const dir of [-1, 1]) { const b = makeBody(l.x, l.top); b.vy = -520; b.vx = dir * 280; b.grounded = false; b.t = 1; sim(b, () => ({ dir, jump: false })); }
    }
    for (const l of map.ladders) if (sup.x <= l.x && sup.x + sup.w >= l.x && Math.abs(sup.y - l.top) < 0.5) { const bottom = supportAt(l.x, l.bottom); if (bottom) visit(bottom.id); }
  }
  return { reached: seen, coins };
}
const REACH = { none: explore({}), twins: explore({ twins: true }), all: explore({ twins: true, final: true }) };

describe('M3B-U1 reused files are unchanged copies', () => {
  for (const f of ['twin-world.js', 'composition.js']) test(f, { skip: BLOCKED }, () =>
    assert.equal(sha(new URL(`../../../app/addmath/denai/src/v14/levels/${f}`, import.meta.url).pathname), sha(REPO + `app/addmath/denai/src/v14/levels/${f}`)));
});

describe('M3B-U2 map: the solo V3 map, unchanged', () => {
  test('terrain, decks, piers, ladders, water, stations and bridges come from twin-world.js', () => {
    const c = M.collision({});
    assert.equal(c.solids.length, W.AB_TERRAIN.length); assert.equal(c.oneWay.length, W.DECKS.length + W.PIERS.length); assert.equal(c.ladders.length, 3);
    assert.deepEqual(M.collision({ twins: true }).solids.at(-1).id, 'twins-bridge'); assert.ok(M.collision({ twins: true, final: true }).solids.some((s) => s.id === 'final-bridge'));
    assert.equal(W.COINS.length, 15); assert.equal(W.SECRETS.length, 2); assert.equal(W.CHECKPOINTS.length, 6);
  });
  test('Machines G and F stand on terrain; Dua Mesin machines are on opposite banks of the river', () => {
    for (const sid of M.STATION_ORDER) for (const m of ['G', 'F']) {
      const p = M.MACHINES[sid][m]; assert.ok(W.AB_TERRAIN.some((t) => p.x >= t.x && p.x <= t.x + t.width && t.y === p.feet), `${sid} ${m}`);
    }
    const river = M.bridgeOf('twins'); assert.ok(M.MACHINES.twins.G.x < river.x && M.MACHINES.twins.F.x > river.x + river.width);
  });
  test('autotile: every terrain top has a grass top tile', () => {
    const tops = new Set(M.cells().filter((c) => [20, 21, 22, 23].includes(c.frame)).map((c) => `${c.c},${c.r}`));
    for (const t of W.AB_TERRAIN) for (let c = t.x / 54; c < (t.x + t.width) / 54; c++) assert.ok(tops.has(`${c},${t.y / 54}`), `${t.id} col ${c}`);
  });
});

describe('M3B-U3 reachability with DENAI-like physics (ladders included)', () => {
  const on = (sid, m) => W.AB_TERRAIN.find((t) => M.MACHINES[sid][m].x >= t.x && M.MACHINES[sid][m].x <= t.x + t.width).id;
  test('before any bridge: both Dua Mesin machines are reachable (F across the river by the piers)', () => {
    assert.ok(REACH.none.reached.has(on('twins', 'G')) && REACH.none.reached.has(on('twins', 'F')));
  });
  test('both Jambatan Akhir machines are reachable; the exit is NOT reachable before the final bridge', () => {
    assert.ok(REACH.twins.reached.has(on('final', 'G')) && REACH.twins.reached.has(on('final', 'F')));
    assert.ok(!REACH.twins.reached.has('exit') && !REACH.twins.reached.has('flag'));
  });
  test('with both bridges: exit and goal flag reachable; upper decks, canopy and lookout reachable (secrets)', () => {
    for (const id of ['exit', 'flag', 'upper-west', 'upper-east', 'canopy', 'lookout', 'island', 'secret-bank', 'rise', 'final-yard']) assert.ok(REACH.all.reached.has(id), id);
  });
  test('all 15 coins are collectable', () => assert.deepEqual([...REACH.all.coins].sort(), W.COINS.map((c) => c.id).sort()));
});

describe('M3B-U4 two-machine composition (DENAI composition.js is the authority)', () => {
  test('every x and both orders, both stations: the co-op chain gives exactly compose() and DENAI\'s target test', () => {
    for (const sid of M.STATION_ORDER) for (let x = 0; x <= 4; x++) for (const order of ['fg', 'gf']) {
      const g = R.createGame(); if (sid === 'final') g.stations.twins.solved = true;
      const inner = order === 'fg' ? 'G' : 'F', outer = inner === 'G' ? 'F' : 'G', ro = M.ROLES[sid];
      const a = run(g, ro[inner], sid, inner, x); assert.equal(a.ok, true, JSON.stringify(a)); assert.equal(a.event.middle, M.compose(x, order).middle);
      const b = run(g, ro[outer], sid, outer); assert.equal(b.ok, true, JSON.stringify(b));
      const ref = command({ ...initialPuzzle(), input: x, order }, 'send', sid);           // DENAI's own reducer
      assert.equal(b.event.output, ref.last.output); assert.equal(b.event.hit, ref.receivers[order], `${sid} ${order} x=${x}`);
    }
  });
  test('solving needs BOTH orders (DENAI solved()); roles: Dua Mesin P1=G/P2=F, Jambatan Akhir swapped', () => {
    const g = R.createGame();
    assert.equal(run(g, 1, 'twins', 'G', 2).event.middle, 4);            // P1: g(2) = 4, crate → F
    let r = run(g, 2, 'twins', 'F'); assert.deepEqual([r.event.output, r.event.hit, r.event.solved], [9, true, false]);   // P2: f(4) = 9 ✓
    run(g, 2, 'twins', 'F', 2); r = run(g, 1, 'twins', 'G');              // P2: f(2) = 5 → P1: g(5) = 25 ✓
    assert.deepEqual([r.event.output, r.event.hit, r.event.solved], [25, true, true]);
    assert.equal(denaiSolved({ receivers: g.stations.twins.receivers }), true);
    assert.equal(run(g, 2, 'final', 'G', 3).event.middle, 9);             // swapped: P2 runs G
    r = run(g, 1, 'final', 'F'); assert.equal(r.event.output, 19);
    run(g, 1, 'final', 'F', 3); r = run(g, 2, 'final', 'G'); assert.deepEqual([r.event.output, r.event.solved], [49, true]);
  });
  test('rejects wrong operator, distance, bad x, x on the receiving machine, order already done, sequence and duplicates', () => {
    const g = R.createGame();
    assert.equal(run(g, 2, 'twins', 'G', 2).code, 'NOT_YOUR_MACHINE');
    assert.equal(R.machineRun(g, 1, { x: 400, y: 1296 }, { station: 'twins', machine: 'G', x: 2 }, 1e6).code, 'TOO_FAR');
    for (const x of [5, -1, 2.5]) assert.equal(run(g, 1, 'twins', 'G', x).code, 'BAD_VALUE');
    assert.equal(run(g, 1, 'twins', 'G').code, 'BAD_VALUE');
    const here = at('twins', 'G');
    assert.equal(R.machineRun(g, 1, here, { station: 'twins', machine: 'Z', x: 1 }, 1e6).code, 'UNKNOWN_MACHINE');
    assert.equal(R.machineRun(g, 1, here, { station: 'nope', machine: 'G', x: 1 }, 1e6).code, 'UNKNOWN_STATION');
    assert.equal(run(g, 2, 'final', 'G', 3).code, 'PREVIOUS_NOT_SOLVED');
    run(g, 1, 'twins', 'G', 2); assert.equal(run(g, 2, 'twins', 'F', 1).code, 'BAD_VALUE');
    assert.equal(R.machineRun(g, 2, at('twins', 'F'), { station: 'twins', machine: 'F' }, 1e6, 1e6 - 100).code, 'TOO_FAST');
    run(g, 2, 'twins', 'F'); assert.equal(run(g, 1, 'twins', 'G', 2).code, 'ORDER_DONE');
    assert.equal(run(g, 1, 'twins', 'G', 1).code, 'ORDER_DONE');
    run(g, 2, 'twins', 'F', 2); run(g, 1, 'twins', 'G');
    assert.equal(run(g, 1, 'twins', 'G', 2).code, 'ALREADY_SOLVED');
  });
  test('a wrong number is shared but changes nothing; the inner operator may re-send a crate', () => {
    const g = R.createGame(); run(g, 1, 'twins', 'G', 1);
    assert.equal(run(g, 1, 'twins', 'G', 3).event.replaced, true);
    const r = run(g, 2, 'twins', 'F'); assert.deepEqual([r.event.input, r.event.output, r.event.hit], [3, 19, false]);
    assert.deepEqual(g.stations.twins.receivers, { fg: false, gf: false });
  });
});

describe('M3B-U5 coins, secrets, checkpoints, completion', () => {
  test('coins and secrets: one owner, reach from the accepted position', () => {
    const g = R.createGame(), c = W.COINS[0], q = W.SECRETS[0];
    assert.equal(R.claimCoin(g, 1, { x: c.x + 200, y: c.y + 30 }, c.id).code, 'TOO_FAR');
    assert.equal(R.claimCoin(g, 1, { x: c.x, y: c.y + 30 }, c.id).event.total, 1);
    assert.equal(R.claimCoin(g, 2, { x: c.x, y: c.y + 30 }, c.id).code, 'COIN_ALREADY_TAKEN');
    assert.equal(R.claimSecret(g, 2, { x: q.x, y: q.feet }, q.id).ok, true); assert.equal(R.claimSecret(g, 1, { x: q.x, y: q.feet }, q.id).code, 'SECRET_ALREADY_FOUND');
  });
  test('checkpoints: forward only; the exit checkpoint needs the final bridge; respawn at the team checkpoint', () => {
    const g = R.createGame(), cp = (id) => W.CHECKPOINTS.find((k) => k.id === id);
    assert.equal(R.claimCheckpoint(g, 1, { x: cp('machines').x, y: 1296 }, 'machines').ok, true);
    assert.equal(R.claimCheckpoint(g, 2, { x: cp('beyond-twins').x, y: 1134 }, 'beyond-twins').ok, true);
    assert.equal(R.claimCheckpoint(g, 1, { x: cp('machines').x, y: 1296 }, 'machines').code, 'NOT_FORWARD');
    assert.equal(R.claimCheckpoint(g, 1, { x: cp('exit').x, y: 1242 }, 'exit').code, 'LOCKED');
    assert.deepEqual(R.respawnPoint(g), { x: cp('beyond-twins').x, y: 1296 });
  });
  test('completion: both stations AND both players at the goal', () => {
    const g = R.createGame(), goal = { x: W.GOAL.x, y: W.GOAL.feet, connected: true, arrived: true };
    assert.equal(R.isComplete(g, [goal, goal]), false);
    g.stations.twins.solved = g.stations.final.solved = true;
    assert.equal(R.isComplete(g, [goal, { ...goal, x: 3000 }]), false); assert.equal(R.isComplete(g, [goal, goal]), true);
  });
});

describe('M3B-U6 normal movement on the 1-2 map is accepted by the server validator', () => {
  test('30 random 20 s runs from each checkpoint (bridges built): 0 rejections', () => {
    const map = M.collision({ twins: true, final: true }), level = { world: { w: M.WORLD.width, h: M.WORLD.height }, map }; let acc = 0; const rej = [];
    for (const cp of W.CHECKPOINTS) for (let seed = 1; seed <= 5; seed++) {
      const traj = trajectory(makeBody(cp.x, cp.feet), randomInputs(seed * 23 + cp.x, 20), { w: M.WORLD.width, h: map.floor, map });
      let mv = createMover({ x: cp.x, y: cp.feet }, 0);
      for (const p of traj) { if (p.y > M.RESPAWN_BELOW) break; const r = validatePlatformerMove(mv, p, p.tMs, level); mv = r.mover; if (r.ok) acc++; else { rej.push(`${cp.id} ${seed} ${r.code} ${r.detail}`); break; } }
    }
    assert.deepEqual(rej, []); assert.ok(acc > 2000);
  });
});
