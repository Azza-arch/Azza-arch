// K1 round rules: every round is solvable, inside the level's range, and never repeats the last number.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, makeRound, tapFly, choices, seeded, MAX_FLIES } from '../../src/tadika/katak-logic.js';

const many = (lv, n = 400) => { const r = seeded(lv * 97 + 5), out = []; let prev = null; for (let i = 0; i < n; i++) { const q = makeRound(lv, r, prev); out.push(q); prev = q.key; } return out; };

test('feed levels: target in range, enough flies, tray big enough', () => {
  for (const lv of [1, 2]) for (const q of many(lv)) {
    const L = LEVELS[lv - 1];
    assert.ok(q.target >= L.lo && q.target <= L.hi, `level ${lv} target ${q.target}`);
    assert.ok(q.flies > q.target && q.flies <= MAX_FLIES, `flies ${q.flies} for ${q.target}`);
    assert.ok(q.tray >= q.target);
  }
});

test('add: a + b within 10, the tray holds the sum, answer among three choices', () => {
  for (const q of many(4)) {
    assert.ok(q.pre >= 1 && q.target >= 1 && q.answer === q.pre + q.target && q.answer <= 10);
    assert.ok(q.tray >= q.answer && q.flies > q.target);
    assert.equal(q.options.length, 3); assert.ok(q.options.includes(q.answer)); assert.equal(new Set(q.options).size, 3);
  }
});

test('sub: frog eats fewer than are flying, answer is what is left', () => {
  for (const q of many(5)) {
    assert.ok(q.target >= 1 && q.target < q.flies && q.flies <= 10);
    assert.equal(q.answer, q.flies - q.target); assert.ok(q.options.includes(q.answer));
  }
});

test('compare: counts differ, answer names the frog that ate more (or fewer)', () => {
  for (const q of many(3)) {
    assert.notEqual(q.left, q.right);
    const want = q.more ? (q.left > q.right ? 'left' : 'right') : (q.left < q.right ? 'left' : 'right');
    assert.equal(q.answer, want);
  }
});

test('never the same number twice in a row', () => {
  for (const lv of [1, 2, 3, 4, 5]) { const qs = many(lv); for (let i = 1; i < qs.length; i++) assert.notEqual(qs[i].key, qs[i - 1].key, `level ${lv} round ${i}`); }
});

test('tapFly: eats up to the target, then the frog is full', () => {
  const q = { kind: 'add', target: 2, pre: 3 };
  assert.deepEqual(tapFly(q, 0), { eat: true, eaten: 1, inTray: 4, done: false });
  assert.deepEqual(tapFly(q, 1), { eat: true, eaten: 2, inTray: 5, done: true });
  assert.deepEqual(tapFly(q, 2), { eat: false, full: true });
  assert.deepEqual(tapFly({ kind: 'compare' }, 0), { eat: false });
});

test('choices stay inside 0..10', () => {
  const r = seeded(3);
  for (const a of [0, 1, 9, 10]) { const c = choices(a, r); assert.ok(c.every(v => v >= 0 && v <= 10) && c.includes(a) && new Set(c).size === 3, `${a}: ${c}`); }
});
