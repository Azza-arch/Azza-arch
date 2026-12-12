// One new control per level in Dunia 1 (learn/controls.js): L1 move+jump, then fire, lonjak, melee, dash; all from L6 and in
// every later world.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allowedFor, newControl, keyLine, ALL } from '../../src/learn/controls.js';

test('Dunia 1 adds exactly one control per level, from move+jump to everything at level 5', () => {
  const sets = [1, 2, 3, 4].map(n => [...allowedFor(0, n)]);
  assert.deepEqual(sets[0], ['move', 'jump']);
  assert.deepEqual(sets[1], ['move', 'jump', 'fire']);
  assert.deepEqual(sets[2], ['move', 'jump', 'fire', 'lonjak']);
  assert.deepEqual(sets[3], ['move', 'jump', 'fire', 'lonjak', 'melee']);
  for (const n of [5, 6, 7, 8]) assert.equal(allowedFor(0, n), null);
  assert.deepEqual([2, 3, 4, 5].map(n => newControl(0, n)), ['fire', 'lonjak', 'melee', 'dash']);
  assert.equal(newControl(0, 1), null); assert.equal(newControl(0, 6), null);
});

test('later worlds and the free maps allow every control', () => {
  for (const w of [1, 2, 3, 4]) for (const n of [1, 4, 8]) assert.equal(allowedFor(w, n), null);
  assert.equal(allowedFor(0, null), null);
  assert.equal(ALL.length, 6);
});

test('the key line lists only what the level allows', () => {
  assert.equal(keyLine(allowedFor(0, 1), false), 'A/D atau ← → gerak · Space lompat');
  assert.ok(/J tembak/.test(keyLine(allowedFor(0, 2), false)) && !/libas|pecut/.test(keyLine(allowedFor(0, 2), false)));
  assert.ok(/Shift pecut/.test(keyLine(null, false)));
  assert.ok(/Jalan ke suis/.test(keyLine(allowedFor(0, 1), true)));
});
