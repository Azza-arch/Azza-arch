// M3A unit tests: co-op Level 2-2 map (VD-05 F-8), reachability per station state with DENAI-like physics
// (test-only generator, MOTION unchanged), the server rules (peak.js maths, shared stations, coins, secret,
// completion, forged actions) and normal movement accepted by the server validator.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as M from '../../../denai/coop/l22/l22-map.js';
import * as R from '../src/coop22.js';
import { combos, solves } from '../../../app/addmath/denai/src/v14/levels/w2/peak.js';
import { createMover, validatePlatformerMove } from '../src/movement.js';
import { makeBody, step, randomInputs, trajectory } from './lib/platformer-sim.mjs';

const REPO = process.env.DENAI_REPO || new URL('../../../', import.meta.url).pathname;
const BLOCKED = existsSync(REPO + 'app/addmath/denai/src/level.js') ? false : `BLOCKED: DENAI repository not found at ${REPO}`;
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const PUB = new URL('../../../app/addmath/denai/', import.meta.url).pathname;
const VENDORED = [['src/v14/levels/w2/peak.js', 'app/addmath/denai/src/v14/levels/w2/peak.js'], ['src/v14/levels/w2/quadratic.js', 'app/addmath/denai/src/v14/levels/w2/quadratic.js'],
  ['src/v14/levels/w2/level-2-2-data.js', 'app/addmath/denai/src/v14/levels/w2/level-2-2-data.js'],
  ['assets/kenney-pixel-platformer/Tilemap/tilemap-backgrounds_packed.png', 'app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap-backgrounds_packed.png'],
  ['assets/kenney-pixel-platformer-farm/Tilemap/tilemap_packed.png', 'app/addmath/denai/assets/kenney-pixel-platformer-farm/Tilemap/tilemap_packed.png'],
  ['assets/kenney-pixel-platformer-farm/LICENSE.txt', 'app/addmath/denai/assets/kenney-pixel-platformer-farm/LICENSE.txt']];
const { wx, wy, T, DATA } = M;
const S0 = {}, SD = { D: true }, SDE = { D: true, E: true }, SALL = { D: true, E: true, F: true };

// ── reachability search (supports reachable from the spawn with real jumps / walk-offs) ──
function explore(state, startId = null) {
  const map = M.collision(state), world = { w: M.WORLD.width, h: map.floor, map };
  const supportAt = (x, y) => map.supports.filter((s) => Math.abs(s.y - y) < 0.5 && x + 14 > s.x && x - 14 < s.x + s.w).sort((a, b) => a.y - b.y)[0];
  const coins = new Set(), seen = new Set(), queue = [], ladder = map.ladders[0];
  const visit = (id) => { if (!seen.has(id)) { seen.add(id); queue.push(id); } };
  const run = (b, inputs) => {
    let air = false;
    for (let f = 0; f < 170; f++) {
      step(b, inputs(f), world);
      for (const c of DATA.coins) if (Math.abs(wx(c.x) - b.x) <= 36 && Math.abs(wy(c.y) - (b.y - 30)) <= 48) coins.add(c.id);
      if (M.inWater(b.x, b.y)) return;
      if (!b.grounded) air = true; else if (air || f > 40) { const s = supportAt(b.x, b.y); if (s) visit(s.id); if (air) return; }
    }
  };
  visit(startId ?? supportAt(M.SPAWN[1].x, M.SPAWN[1].y).id);
  while (queue.length) {
    const id = queue.shift(), sup = map.supports.find((s) => s.id === id);
    const clear = (x) => !map.solids.some((q) => x + 14 > q.x + 1 && x - 14 < q.x + q.w - 1 && sup.y - 1 > q.y && sup.y - 60 < q.y + q.h);   // never start inside terrain
    for (let x = sup.x + 2; x <= sup.x + sup.w - 2; x += 9) if (clear(x)) for (const dir of [-1, 0, 1]) for (const jf of [null, 0, 4, 8, 14, 22, 34]) for (const hold of [170, 12, 24]) {
      const b = makeBody(x, sup.y); b.t = 1;
      run(b, (f) => ({ dir: f < hold ? dir : 0, jump: f === jf }));
    }
    // the cellar ladder (DENAI climbing is not in the test generator): climb to the top, then jump off either way
    if (ladder && sup.y === ladder.bottom && sup.x <= ladder.x && sup.x + sup.w >= ladder.x)
      for (const dir of [-1, 1]) { const b = makeBody(ladder.x, ladder.top); b.vy = -520; b.vx = dir * 280; b.grounded = false; b.t = 1; run(b, () => ({ dir, jump: false })); }
  }
  return { reached: seen, coins };
}
const REACH = { none: explore(S0), D: explore(SD), DE: explore(SDE), all: explore(SALL) };

describe('M3A-U1 reused files are unchanged copies', () => {
  for (const [p, r] of VENDORED) test(p, { skip: BLOCKED }, () => assert.equal(sha(PUB + p), sha(REPO + r)));
});

describe('M3A-U2 map built from the VD-05 F-8 data', () => {
  test('all blueprint elements are present', () => {
    const ids = [...DATA.terrain, ...DATA.slabs].map((t) => t.id);
    for (const id of ['spur-1', 'shelf', 'step', 'valley', 'plateau-a', 'gate-floor', 'plateau-b1', 'plateau-b2', 'lift-wall', 'cellar-floor', 'exit', 'natural-arch', 'cellar-roof', 'outcrop-1', 'outcrop-2', 'outcrop-3']) assert.ok(ids.includes(id), id);
    assert.deepEqual(DATA.waters.map((w) => w.id), ['kolam-cerun', 'gaung']);
    assert.deepEqual(DATA.coins.map((c) => c.id), ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12']);
    assert.deepEqual(DATA.mechanisms.map((m) => m.id), ['stairs-d', 'gate-e', 'lift-f']);
    assert.equal(DATA.f8, true); assert.equal(DATA.ladders[0].id, 'shaft');
  });
  test('collision follows the station state (steps appear, gate disappears, lift ledges appear)', () => {
    const ids = (s) => M.collision(s).solids.map((x) => x.id);
    assert.ok(ids(S0).includes('gate-W') && !ids(S0).some((i) => i.startsWith('stairs') || i.startsWith('lift-k')));
    assert.ok(ids(SD).filter((i) => i.startsWith('stairs')).length === 3);
    assert.ok(!ids(SDE).includes('gate-W'));
    assert.ok(ids(SALL).filter((i) => i.startsWith('lift-k')).length === 3);
  });
  test('autotile: no cell without a frame; tops on every surface; spawn is not inside terrain', () => {
    for (const s of [S0, SALL]) { const cs = M.cells(s); assert.ok(cs.length > 300); assert.ok(cs.every((c) => Number.isInteger(c.frame))); }
    const tops = new Set(M.cells(S0).filter((c) => [20, 21, 22, 23, 60, 61, 62, 63].includes(c.frame)).map((c) => `${c.x},${c.r}`));
    const covered = (x, top) => DATA.mechanisms.some((m) => m.blocking.some((b) => x >= b.x0 && x < b.x1)) || DATA.slabs.some((q) => x >= q.x0 && x < q.x1 && q.bottom === top);
    for (const t of [...DATA.terrain, ...DATA.slabs]) for (let x = t.x0; x < t.x1; x++) if (!covered(x, t.top)) assert.ok(tops.has(`${x},${t.top}`), `${t.id} top at x ${x}`);
    const sp = M.SPAWN[1]; assert.ok(!M.collision(S0).solids.some((s) => sp.x + 10 > s.x && sp.x - 10 < s.x + s.w && sp.y - 50 < s.y + s.h && sp.y - 4 > s.y));
  });
});

describe('M3A-U3 reachability with DENAI-like physics (MOTION unchanged)', () => {
  test('no station can be bypassed', () => {
    assert.ok(REACH.none.reached.has('valley') && !REACH.none.reached.has('plateau-a'), 'D: plateau only after the steps');
    assert.ok(REACH.D.reached.has('plateau-a') && !REACH.D.reached.has('plateau-b1'), 'E: past the gate only after the bell');
    assert.ok(REACH.DE.reached.has('natural-arch') && REACH.DE.reached.has('plateau-b2') && !REACH.DE.reached.has('lift-wall') && !REACH.DE.reached.has('exit'), 'F: exit only after the lift');
  });
  // (the F-8 cellar roof is fully covered by the three outcrop steps, so its own top is not a walking surface)
  test('every area is reachable once solved: lookout, valley, plateau, bridge, lift, cellar (and back), outcrop, exit, lintel', () => {
    for (const id of ['spur-1', 'spur-2', 'spur-3', 'shelf', 'step', 'valley', 'plateau-a', 'plateau-b1', 'natural-arch', 'plateau-b2', 'lift-wall', 'cellar-floor', 'outcrop-1', 'outcrop-2', 'outcrop-3', 'exit', 'lintel-0'])
      assert.ok(REACH.all.reached.has(id), id);
  });
  test('the cellar is a real secret: from its floor the ladder leads back up and on to the exit', () => {
    const fromCellar = explore(SALL, 'cellar-floor');
    assert.ok(fromCellar.reached.has('lift-wall') && fromCellar.reached.has('exit'), [...fromCellar.reached].join(','));
    assert.ok(fromCellar.coins.has('d9') && fromCellar.coins.has('d10'));
  });
  test('each station lever stands on a surface reachable in its turn', () => {
    const lever = (id) => { const s = M.stations().find((q) => q.id === id); return DATA.terrain.find((t) => s.leverX >= t.x0 && s.leverX <= t.x1).id; };
    assert.ok(REACH.none.reached.has(lever('D'))); assert.ok(REACH.D.reached.has(lever('E'))); assert.ok(REACH.DE.reached.has(lever('F')));
  });
  test('all 12 coins are collectable', () => assert.deepEqual([...REACH.all.coins].sort(), DATA.coins.map((c) => c.id).sort()));
});

describe('M3A-U4 server rules', () => {
  const at = (id) => { const s = M.stations().find((q) => q.id === id); return { x: wx(s.leverX), y: s.leverFeet }; };
  test('every lever combination: exactly DENAI\'s solutions solve (base and replay variants)', () => {
    for (const variant of ['base', 'alt']) for (const s of M.stations(variant)) for (const c of combos(s.st)) {
      const g = R.createGame(1, { completions: variant === 'alt' ? 1 : 0 }); assert.equal(g.variant, variant);
      for (const p of R.ORDER.slice(0, R.ORDER.indexOf(s.id))) g.stations[p].solved = true;
      const r = R.stationAct(g, 1, at(s.id), { station: s.id, ...c }, 10000);
      assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.event.correct, solves(s.st, c), `${variant} ${s.id} ${JSON.stringify(c)}`);
    }
  });
  test('shared stations: either player solves; order, reach, rate, values and duplicates are enforced', () => {
    const g = R.createGame(1), e = { station: 'E', x: 2 }, d = { station: 'D', x: 3, y: 4 };
    assert.equal(R.stationAct(g, 2, at('E'), e, 10000).code, 'PREVIOUS_NOT_SOLVED');
    assert.equal(R.stationAct(g, 2, { x: at('D').x + 300, y: at('D').y }, d, 10000).code, 'TOO_FAR');
    assert.equal(R.stationAct(g, 2, at('D'), { station: 'D', x: 3.5, y: 4 }, 10000).code, 'BAD_VALUE');
    assert.equal(R.stationAct(g, 2, at('D'), { station: 'D', x: 3 }, 10000).code, 'BAD_VALUE');
    assert.equal(R.stationAct(g, 2, at('D'), { station: 'Z' }, 10000).code, 'UNKNOWN_STATION');
    assert.equal(R.stationAct(g, 2, at('D'), d, 10000, 9500).code, 'TOO_FAST');
    const r = R.stationAct(g, 2, at('D'), d, 10000);
    assert.deepEqual([r.event.correct, r.event.seat, g.checkpoint], [true, 2, 'after-d']);
    assert.equal(R.stationAct(g, 1, at('D'), d, 20000).code, 'ALREADY_SOLVED');
    assert.equal(R.stationAct(g, 1, at('E'), { station: 'E', x: 2, y: 1 }, 20000).code, 'BAD_VALUE');
    assert.equal(R.stationAct(g, 1, at('E'), e, 20000).event.correct, true); assert.equal(g.checkpoint, 'after-e');
    assert.deepEqual(R.respawnPoint(g), { x: wx(36), y: wy(4) });
  });
  test('coins and secret: reach on the accepted position, one owner, unknown ids', () => {
    const g = R.createGame(1), c = DATA.coins[4], pos = { x: wx(c.x), y: wy(c.y) + 30 };
    assert.equal(R.claimCoin(g, 1, { x: pos.x + 200, y: pos.y }, c.id).code, 'TOO_FAR');
    assert.equal(R.claimCoin(g, 1, pos, c.id).event.total, 1);
    assert.equal(R.claimCoin(g, 2, pos, c.id).code, 'COIN_ALREADY_TAKEN');
    assert.equal(R.claimCoin(g, 2, pos, 'd99').code, 'UNKNOWN_COIN');
    const q = DATA.secrets[0], lintel = q.platforms[0];
    assert.equal(R.claimSecret(g, 1, { x: wx(q.x), y: wy(8) }, q.id).code, 'TOO_FAR');
    assert.equal(R.claimSecret(g, 1, { x: wx(q.x), y: wy(lintel.top) }, q.id).ok, true);
    assert.equal(R.claimSecret(g, 2, { x: wx(q.x), y: wy(lintel.top) }, q.id).code, 'SECRET_ALREADY_FOUND');
  });
  test('completion: all three stations AND both players on the exit at the goal', () => {
    const g = R.createGame(1), goal = { x: wx(DATA.goal.x), y: wy(DATA.goal.y), connected: true, arrived: true };
    assert.equal(R.isComplete(g, [goal, goal]), false);
    for (const id of R.ORDER) g.stations[id].solved = true;
    assert.equal(R.isComplete(g, [goal, { ...goal, x: wx(50) }]), false);
    assert.equal(R.isComplete(g, [goal, { ...goal, connected: false }]), false);
    assert.equal(R.isComplete(g, [goal, goal]), true);
  });
});

describe('M3A-U5 normal movement on the 2-2 map is accepted by the server validator', () => {
  for (const [name, state] of [['unsolved', S0], ['all solved', SALL]]) test(`30 random 20 s runs from each checkpoint, ${name}`, () => {
    const map = M.collision(state), level = { world: { w: M.WORLD.width, h: M.WORLD.height }, map }; let acc = 0; const rej = [];
    for (const cp of DATA.checkpoints) for (let seed = 1; seed <= 10; seed++) {
      const start = { x: wx(cp.x), y: wy(cp.y) }, traj = trajectory(makeBody(start.x, start.y), randomInputs(seed * 17 + cp.x, 20), { w: M.WORLD.width, h: map.floor, map });
      let mv = createMover(start, 0);
      for (const p of traj) { if (M.inWater(p.x, p.y)) break; const r = validatePlatformerMove(mv, p, p.tMs, level); mv = r.mover; if (r.ok) acc++; else { rej.push(`${cp.id} ${seed} ${r.code} ${r.detail}`); break; } }
    }
    assert.deepEqual(rej, []); assert.ok(acc > 3000);
  });
});

describe('M3A-U6 validation clock (client physics time, clamped)', async () => {
  const { validationTime, CLOCK } = await import('../src/movement.js');
  test('legacy clients (no ms) use the server arrival time', () => assert.equal(validationTime(null, 5000).vt, 5000));
  test('slow motion is judged in game time; faster than real time is capped; a frozen clock still advances', () => {
    let { clock, vt } = validationTime(null, 1000, 0); assert.equal(vt, 1000);
    ({ clock, vt } = validationTime(clock, 2000, 400)); assert.equal(vt, 1400);                          // 1/2.5 speed: game time
    ({ clock, vt } = validationTime(clock, 3000, 99999)); assert.equal(vt, 3000 + CLOCK.leadMs);          // speed hack: capped
    ({ clock, vt } = validationTime(clock, 9000, 99999)); assert.equal(vt, 9000 + CLOCK.leadMs);
    let f = validationTime(null, 0, 500); f = validationTime(f.clock, 8000, 500); assert.equal(f.vt, 8000 / CLOCK.slowestFactor); // frozen
  });
  test('a legal pool jump played at 1/3 speed passes when judged on the clamped client clock (and fails on arrival time)', () => {
    const map = M.collision({}), level = { world: { w: M.WORLD.width, h: M.WORLD.height }, map };
    const traj = trajectory(makeBody(391.5, 1292), Array.from({ length: 90 }, (_, f) => ({ dir: 1, jump: f === 10 })), { w: M.WORLD.width, h: map.floor, map });
    const run = (useClock) => { let mv = createMover({ x: 391.5, y: 1292 }, 0), clock = null;
      for (const p of traj) { const real = p.tMs * 3, c = validationTime(clock, real, useClock ? p.tMs : undefined); clock = c.clock;
        const r = validatePlatformerMove(mv, p, c.vt, level); mv = r.mover; if (!r.ok) return r.code; } return 'ok'; };
    assert.equal(run(true), 'ok'); assert.equal(run(false), 'JUMP_TOO_HIGH');
  });
});
