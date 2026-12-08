// K2 round rules: Tangkap Lebah and Ketik dan Kira stay in range, never repeat a number, and favour missed numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickNumber, lebahRound, kiraRound } from '../../src/tadika/taman-logic.js';
import { seeded } from '../../src/tadika/katak-logic.js';

test('lebah: target 1-9 among 3 then 4 distinct bees', () => {
  const rnd = seeded(11); let prev = 0;
  for (let i = 0; i < 400; i++) {
    const r = i % 5, q = lebahRound(r, prev, {}, rnd);
    assert.ok(q.target >= 1 && q.target <= 9 && q.target !== prev);
    assert.equal(q.nums.length, r < 2 ? 3 : 4); assert.equal(new Set(q.nums).size, q.nums.length); assert.ok(q.nums.includes(q.target));
    assert.ok(q.nums.every(n => n >= 1 && n <= 9)); prev = q.target;
  }
});

test('kira: 1-5 then 1-8 ladybugs, three distinct choices >= 1 including the answer', () => {
  const rnd = seeded(12); let prev = 0;
  for (let i = 0; i < 400; i++) {
    const r = i % 5, q = kiraRound(r, prev, {}, rnd);
    assert.ok(q.n >= 1 && q.n <= (r < 2 ? 5 : 8) && q.n !== prev);
    assert.equal(q.options.length, 3); assert.equal(new Set(q.options).size, 3); assert.ok(q.options.includes(q.n) && q.options.every(v => v >= 1));
    prev = q.n;
  }
});

test('missed numbers come back more often', () => {
  const rnd = seeded(13); let hits = 0;
  for (let i = 0; i < 2000; i++) if (pickNumber(1, 9, 0, { 7: 3 }, rnd) === 7) hits++;
  // weight 7 of 15 in the bag -> about 47%; without misses it would be 11%
  assert.ok(hits > 800 && hits < 1100, `7 picked ${hits} times`);
});
