// Ekspedisi Berdua (Pulau Kembar): room entries, protocol additions, team progress and movement limits. node --test tests/pulau-unit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels.js';
import { pulauLevels, doneCount, HUB, LEVEL_IDS, seedFor } from '../src/pulau.js';
import { parseClientMessage } from '../src/protocol.js';
import { createMover, validatePlatformerMove } from '../src/movement.js';
import { geometry, LAUNCH } from '../../../denai/game/src/coop/pulau/world.js';
import { PL } from '../../../denai/game/src/runtime/player.js';

test('the island and six levels are room levels with the shared rules', () => {
  for (const id of [HUB, ...LEVEL_IDS]) {
    const L = LEVELS[id];
    assert.ok(L && L.pulau && L.vote && L.mode === 'platformer', id);
    for (const k of ['createGame', 'mapFor', 'respawnPoint', 'isComplete', 'publicGame', 'anySolved', 'act', 'onMove']) assert.equal(typeof L.rules[k], 'function', `${id} ${k}`);
  }
  assert.deepEqual(LEVELS[HUB].doors.map((d) => d.target), [...LEVEL_IDS, 'm1', 'm2', 'hx']);
  assert.ok(LEVELS.m1 && LEVELS.m1.again && LEVELS.m1.next === null, 'the mission can be played again');
  assert.ok(LEVELS.hx && !LEVELS.hx.again, 'Cabaran Harian: no replay from the results');
  { const a = seedFor('hx', Date.UTC(2026, 11, 15, 1)), b = seedFor('hx', Date.UTC(2026, 11, 15, 15, 59)), c = seedFor('hx', Date.UTC(2026, 11, 15, 16, 1));
    assert.equal(a, b, 'one seed all day (Malaysia time)'); assert.notEqual(b, c, 'a new day at midnight Malaysia time (16:00 UTC)'); }
  assert.equal(LEVELS.p6.next, null); assert.equal(LEVELS.p1.next, 'p2');
});

test('doors: door n opens once level n−1 is done by either player or in this room', () => {
  const hub = pulauLevels()[HUB], d = (n) => hub.doors[n - 1];
  assert.ok(!hub.doorLocked(d(1), 0)); assert.ok(hub.doorLocked(d(2), 0));
  assert.equal(doneCount({ 1: { done: 0 }, 2: { done: 3 } }, {}), 3);
  assert.equal(doneCount({ 1: { done: 1 }, 2: null }, { p4: 1 }), 4);
  assert.equal(doneCount({ 1: { done: 99 } }, {}), 6, 'capped');
  assert.equal(doneCount({ 1: { done: 'x' } }, null), 0);
});

test('rules adapter: isComplete takes the room\'s [seat1, seat2] list', () => {
  const L = LEVELS.p1, g = L.rules.createGame(), ex = geometry('p1').exit;
  const s = (x) => ({ x, y: ex.y, arrived: true, connected: true });
  assert.ok(L.rules.isComplete(g, [s(ex.x - 10), s(ex.x + 10)]));
  assert.ok(!L.rules.isComplete(g, [s(ex.x), s(0)]));
});

test('protocol: the new messages parse, bad values are refused', () => {
  const good = [{ t: 'ARRIVE', level: 'p1' }, { t: 'EMOTE', e: 4 }, { t: 'EMOTE', e: 5 }, { t: 'PING_AT', x: 10, y: -20 }, { t: 'ACT', id: 'l1' }, { t: 'PUSH', d: -1 }, { t: 'RESPAWN', home: true }];
  assert.equal(parseClientMessage(JSON.stringify({ t: 'STONE', id: 's1', d: -1 })).ok, true, 'a stone push');
  for (const m of good) assert.equal(parseClientMessage(JSON.stringify(m)).ok, true, JSON.stringify(m));
  for (const m of [{ t: 'EMOTE', e: 6 }, { t: 'EMOTE', e: 'hai' }, { t: 'PUSH', d: 2 }, { t: 'PING_AT', x: 'a', y: 1 }, { t: 'STONE', id: 's1', d: 0 }, { t: 'STONE', d: 1 }]) assert.equal(parseClientMessage(JSON.stringify(m)).ok, false, JSON.stringify(m));
});

// the page's own jump (runtime/player.js), sampled at the page's 15 Hz send rate
function flight(vy0, { x = 200, y0 } = {}) {
  const out = []; let y = y0, vy = vy0, t = 0;
  for (let f = 1; f <= 120; f++) {
    const dt = 1 / 60; vy = Math.min(vy + (vy < 0 ? PL.gRise : PL.gFall) * dt, PL.maxFall); y += vy * dt; t += dt;
    let grounded = false; if (y >= y0) { y = y0; grounded = true; }
    if (f % 4 === 0) out.push({ x, y, grounded, ms: t * 1000 });
    if (grounded && f > 10) break;
  }
  return out;
}
const run = (L, map, y0, samples, boost) => {
  let mv = createMover({ x: 200, y: y0 }, 0, L.motion); if (boost) mv.boost = { px: LAUNCH.boostPx, until: 1e12 };
  for (const p of samples) { const r = validatePlatformerMove(mv, p, p.ms, { ...L, map }, L.motion); if (!r.ok) return r.code; mv = r.mover; if (boost) mv.boost = { px: LAUNCH.boostPx, until: 1e12 }; }
  return null;
};

test('movement: a normal jump passes; a seesaw launch passes only with the boost the server gave', () => {
  const L = LEVELS.pulau, map = { ...L.map, solids: [] }, y0 = geometry(HUB).ground[0].y;
  assert.equal(run(L, map, y0, flight(PL.jumpV, { y0 })), null);
  const launch = flight(LAUNCH.vy, { y0 });
  assert.notEqual(run(L, map, y0, launch), null, 'without a boost the launch looks like cheating');
  assert.equal(run(L, map, y0, launch, true), null);
});
