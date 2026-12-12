import test from 'node:test';
import assert from 'node:assert/strict';
import { STATIONS, SEGMENTS, heightAt, groundY, stationAt, zoneOf, blank, clean, reach, finishAll, doors, nextDoor, zoneStart, PUZZLE_ZONE, G, W } from '../../src/learn/dunia.js';
import { LAY, PUZZLES, ZONE_SPEC } from '../../src/world/zones/layout.js';

test('stations: left to right, one door per zone, far enough apart', () => {
  const xs = STATIONS.map(s => s.x);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
  assert.equal(STATIONS.filter(s => s.kind === 'zone').length, ZONE_SPEC.length);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 140, 'stations overlap');
  assert.ok(xs.at(-1) < W);
});

test('segments: contiguous, steps of at most one tile, doors on varied ground', () => {
  for (let i = 1; i < SEGMENTS.length; i++) {
    assert.equal(SEGMENTS[i].x0, SEGMENTS[i - 1].x1);
    assert.ok(Math.abs(SEGMENTS[i].h - SEGMENTS[i - 1].h) <= 1, 'step too high to jump');
  }
  assert.equal(heightAt(150), 0);
  assert.equal(groundY(150), G);
  const hs = new Set(STATIONS.filter(s => s.kind === 'zone').map(s => heightAt(s.x)));
  assert.ok(hs.size > 1);
});

test('stationAt and zoneOf', () => {
  assert.equal(stationAt(800).id, 'z0');
  assert.equal(stationAt(860).id, 'z0');
  assert.equal(stationAt(1000), null);
  assert.equal(zoneOf(0), 0);
  assert.equal(zoneOf(LAY.zones[2][0] + 5), 2);
});

test('clean rejects junk', () => {
  assert.deepEqual(clean(null), blank());
  assert.deepEqual(clean({ v: 2, reached: 3 }), blank());
  assert.deepEqual(clean({ v: 1, reached: 99, done: [1, 1, 0, -1, 'x', 9], last: 7 }), { v: 1, reached: ZONE_SPEC.length - 1, done: [0, 1], last: null, lv: {}, lastLevel: null });
});

test('reach, finishAll and door states', () => {
  let s = blank();
  assert.deepEqual(doors(s), ['open', 'locked', 'locked', 'locked', 'locked']);
  s = reach(s, 2);
  assert.deepEqual(s.done, [0, 1]);
  assert.deepEqual(doors(s), ['done', 'done', 'open', 'locked', 'locked']);
  assert.equal(nextDoor(doors(s)), 2);
  assert.deepEqual(doors(blank(), LAY.zones[3][0] + 10), ['done', 'done', 'done', 'open', 'locked']);
  s = finishAll(s);
  assert.deepEqual(doors(s), ['done', 'done', 'done', 'done', 'done']);
  assert.equal(nextDoor(doors(s)), 4);
});

test('zoneStart: earlier puzzles solved, at the zone checkpoint', () => {
  assert.equal(zoneStart(0), null);
  for (const n of PUZZLES) assert.ok(n in PUZZLE_ZONE, n + ' has no zone');
  const z = zoneStart(2);
  assert.equal(z.x, LAY.cps[2][0]);
  assert.equal(z.y, LAY.cps[2][1] - 50);
  assert.deepEqual(z.run.solved.sort(), ['bridge', 'gate1', 'pool']);
  assert.equal(zoneOf(z.x), 2);
});

test('one ground type per station, and props only of the ground they stand on', async () => {
  const { setAt, PROPS_AT } = await import('../../src/learn/dunia.js');
  const { PROPS } = await import('../../src/world/zones/layout.js');
  for (const s of STATIONS) {
    assert.equal(setAt(s.x), s.set, s.id + ' stands on its own ground');
    if (s.kind === 'zone') assert.equal(s.set, ZONE_SPEC[s.zone].set);
  }
  for (const p of PROPS_AT) {
    assert.equal(setAt(p.x), p.set);
    assert.ok(PROPS[p.set].includes(p.frame), `${p.frame} on ${p.set}`);
    assert.ok(STATIONS.every(s => Math.abs(s.x - p.x) >= 120), 'no prop in front of a door');
  }
  // the arena worlds: each prop list stays inside its ground
  assert.ok(!PROPS.purple.includes('bush') && !PROPS.dirt.includes('grass'));
});
