// P2a save fields: the checkpoint run snapshot and the best run are sanitised like everything else in the profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitize } from '../../src/learn/profile.js';

const TODAY = '2026-12-07';
const base = grove => ({ v: 1, adventure: { grove } });

test('checkpoint run snapshot: keys must be true booleans, gem indices small unique integers', () => {
  const p = sanitize(base({ checkpoint: { x: 9900, y: 362, run: { runeA: true, runeB: 'yes', gems: [0, 3, 3, -1, 2.5, 99, '4', 7] } } }), TODAY);
  assert.deepEqual(p.adventure.grove.checkpoint, { x: 9900, y: 362, run: { runeA: true, runeB: false, gems: [0, 3, 7] } });
});

test('checkpoint without a snapshot stays as P1b wrote it', () => {
  assert.deepEqual(sanitize(base({ checkpoint: { x: 1750, y: 362 } }), TODAY).adventure.grove.checkpoint, { x: 1750, y: 362 });
});

test('best run: clamped, future date dropped, invalid best ignored', () => {
  const p = sanitize(base({ best: { time: 412.7, gems: 80, stars: 9, restored: 1, date: '2027-01-01' }, runs: 3 }), TODAY);
  assert.deepEqual(p.adventure.grove.best, { time: 412, gems: 50, stars: 3, restored: false, date: null });
  assert.equal(p.adventure.grove.runs, 3);
  assert.equal(sanitize(base({ best: { time: 0 } }), TODAY).adventure.grove.best, null);
  assert.equal(sanitize(base({ best: 'fast' }), TODAY).adventure.grove.best, null);
});

test('a P1b profile (no best, no runs) loads with defaults', () => {
  const g = sanitize(base({ checkpoint: null }), TODAY).adventure.grove;
  assert.equal(g.best, null); assert.equal(g.runs, 0);
});
