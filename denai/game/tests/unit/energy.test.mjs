import test from 'node:test';
import assert from 'node:assert/strict';
import { ENERGY, clean, level, spend, earn, untilFull, untilOne, untilNext, playMin, fmtWait } from '../../src/learn/energy.js';

const H = 3600e3, M = 60e3;

test('a new or broken save starts full', () => {
  for (const bad of [null, undefined, 'x', {}, { units: 'a', at: 1 }, { units: 3 }]) assert.equal(level(clean(bad, 0), 0), ENERGY.max);
});
test('stored values never give more than full or come from the future', () => {
  const s = clean({ units: 99, at: 5e12, correct: 40 }, 1000);
  assert.equal(s.units, ENERGY.max); assert.equal(s.at, 1000); assert.equal(s.correct, ENERGY.perCorrect - 1);
});
test('50 minutes of play empties a full bar', () => {
  let s = clean(null, 0); s = spend(s, 30 * M, 0); assert.equal(playMin(s, 0), 20);
  s = spend(s, 20 * M, 0); assert.equal(level(s, 0), 0); assert.equal(spend(s, 5 * M, 0).units, 0);
});
test('empty to full in 5 hours, one unit per hour', () => {
  const s = { units: 0, at: 0, correct: 0 };
  assert.equal(level(s, H), 1); assert.equal(untilOne(s, 0), H); assert.equal(untilFull(s, 0), 5 * H); assert.equal(level(s, 9 * H), ENERGY.max); assert.equal(untilFull(s, 9 * H), 0);
});
test('every 5 correct answers give one unit, never above full', () => {
  let s = { units: 0, at: 0, correct: 0 };
  for (let i = 0; i < 4; i++) s = earn(s, 0);
  assert.equal(s.units, 0); assert.equal(s.correct, 4);
  s = earn(s, 0); assert.equal(s.units, 1); assert.equal(s.correct, 0);
  let f = clean(null, 0); for (let i = 0; i < 5; i++) f = earn(f, 0); assert.equal(f.units, ENERGY.max);
});
test('wait text', () => {
  assert.equal(fmtWait(0), 'kurang 1 min'); assert.equal(fmtWait(35 * M), '35 min'); assert.equal(fmtWait(H), '1 j'); assert.equal(fmtWait(4 * H + 12 * M), '4 j 12 min');
});
test('time to the next whole unit', () => {
  assert.equal(untilNext({ units: 2.5, at: 0, correct: 0 }, 0), 30 * M); assert.equal(untilNext({ units: 5, at: 0, correct: 0 }, 0), 0); assert.equal(untilNext({ units: 0, at: 0, correct: 0 }, 0), H);
});
