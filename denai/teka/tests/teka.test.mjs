// Teka harian: puzzle per day, feeds and guesses (5 steps), colours, share grid, streak with shields. Usage: node --test denai/teka/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../teka-logic.js';

const D = '2026-12-14';   // a Monday
test('puzzle: the same day gives the same puzzle; different days differ; numbered from the first day', () => {
  assert.deepEqual(T.puzzle(D), T.puzzle(D));
  assert.equal(T.puzzle(T.EPOCH).no, 1);
  const all = Array.from({ length: 60 }, (_, i) => T.puzzle(T.addDays(D, i)));
  assert.ok(new Set(all.map(p => `${p.a},${p.b}`)).size > 30, 'enough variety');
  all.forEach(p => { assert.ok(p.a >= 2 && p.b !== 0 && p.xs.length === T.TRIES && new Set(p.xs).size === T.TRIES); });
  assert.equal(T.puzzle(D).level, 'Mudah'); assert.equal(T.puzzle('2026-12-19').level, 'Mencabar');
});

test('puzzle: the free example plus one fed number always pin down the rule (it can be solved with algebra)', () => {
  for (let i = 0; i < 365; i++) {
    const p = T.puzzle(T.addDays(D, i)), d = T.feed(p, T.blankDay(), 0), [e1, e2] = T.seen(p, d);
    const a = (e2.y - e1.y) / (e2.x - e1.x), b = e1.y - a * e1.x;
    assert.equal(a, p.a); assert.equal(b, p.b);
  }
});

test('feed: any new number from -20 to 20 costs one step; the last step must be a guess', () => {
  const p = T.puzzle(D);
  let d = T.blankDay();
  assert.equal(T.seen(p, d).length, 1);
  d = T.feed(p, d, 0); assert.equal(d.moves.length, 1); assert.deepEqual(T.seen(p, d)[1], { x: 0, y: p.b });
  assert.equal(T.cannotFeed(p, d, 0), 'seen'); assert.equal(T.cannotFeed(p, d, p.xs[0]), 'seen');
  assert.equal(T.cannotFeed(p, d, 21), 'range'); assert.equal(T.cannotFeed(p, d, 1.5), 'range');
  assert.equal(T.feed(p, d, 0), d, 'a number already shown costs nothing');
  d = [-1, -2, 5].reduce((acc, x) => T.feed(p, acc, x), T.feed(p, T.blankDay(), 0));
  assert.equal(d.moves.length, 4); assert.equal(T.cannotFeed(p, d, 7), 'last'); assert.equal(T.stepsLeft(d), 1);
  d = T.play(p, d, { a: p.a, b: p.b }); assert.ok(d.done && d.won); assert.equal(T.cannotFeed(p, d, 7), 'done');
});

test('marks: green, yellow (1 away), grey; arrow points to the answer', () => {
  assert.deepEqual(T.mark(3, 3), { c: 'g', dir: '' });
  assert.deepEqual(T.mark(2, 3), { c: 'y', dir: 'up' });
  assert.deepEqual(T.mark(9, 3), { c: 'x', dir: 'down' });
});

test('play: a win or five steps ends the day; the share grid shows steps without numbers', () => {
  const p = T.puzzle(D);
  let d = T.blankDay();
  d = T.feed(p, d, 0);
  d = T.play(p, d, { a: p.a + 5, b: p.b }); assert.ok(!d.done);
  assert.ok(!T.fits(p, { a: p.a + 5, b: p.b }, d)); assert.ok(T.fits(p, { a: p.a, b: p.b }, d));
  d = T.play(p, d, { a: p.a, b: p.b }); assert.ok(d.done && d.won);
  assert.equal(T.play(p, d, { a: 1, b: 1 }), d, 'nothing after the end');
  const s = T.shareText(p, d), [head, row] = s.split('\n');
  assert.equal(head, `DENAI Teka #${p.no} 3/5`); assert.equal(row, '⚙️ ⬛🟩 🟩🟩');
  assert.ok(!row.match(/\d/), 'the grid row carries no digits');
  let l = T.blankDay(); for (let i = 0; i < 5; i++) l = T.play(p, l, { a: 99, b: 99 });
  assert.ok(l.done && !l.won); assert.match(T.shareText(p, l), / X\/5/);
});

const done = d => ({ moves: [{ a: T.puzzle(d).a, b: T.puzzle(d).b }] });
test('streak: days in a row; an unfinished today does not break it; a gap does', () => {
  const st = T.cleanStore({ v: 1, days: { '2026-12-12': done('2026-12-12'), '2026-12-13': done('2026-12-13') } }, '2026-12-14');
  assert.equal(T.streak(st, '2026-12-14'), 2);
  assert.equal(T.streak(st, '2026-12-15'), 0);
  assert.equal(T.bestStreak(st), 2);
});

test('shields: one shield covers one missed day automatically; not used when there is no streak to save', () => {
  let st = T.cleanStore({ v: 1, days: { '2026-12-11': done('2026-12-11'), '2026-12-12': done('2026-12-12') }, shields: 1 }, '2026-12-14');
  st = T.applyShields(st, '2026-12-14');
  assert.equal(st.shields, 0); assert.deepEqual(st.shielded, ['2026-12-13']); assert.equal(T.streak(st, '2026-12-14'), 3);
  const lone = T.applyShields(T.cleanStore({ v: 1, days: {}, shields: 2 }, '2026-12-14'), '2026-12-14');
  assert.equal(lone.shields, 2);
  const two = T.applyShields(T.cleanStore({ v: 1, days: { '2026-12-11': done('2026-12-11') }, shields: 1 }, '2026-12-14'), '2026-12-14');
  assert.equal(two.shields, 1, 'two missed days need two shields');
});

test('shields: bought with permata, at most two held', () => {
  const st = T.blankStore();
  assert.deepEqual(T.buyShield(st, { gems: 3 }), { ok: false, reason: 'short', need: 7 });
  const r = T.buyShield(st, { gems: 25 }); assert.ok(r.ok); assert.equal(r.wallet.gems, 15); assert.equal(r.store.shields, 1);
  assert.equal(T.buyShield({ ...st, shields: 2 }, { gems: 99 }).reason, 'full');
});

test('store: a cleaned store re-checks wins against the real puzzle and drops future days', () => {
  const st = T.cleanStore({ v: 1, days: { '2026-12-13': { guesses: [{ a: 1, b: 1 }], won: true }, '2099-01-01': done('2099-01-01'), bad: {} }, shields: 7 }, '2026-12-14');
  assert.equal(st.days['2026-12-13'].won, false); assert.equal(st.days['2099-01-01'], undefined); assert.equal(st.shields, 2);
  // a day saved before the steps (guesses only) still reads, and still counts for the streak
  const P = T.puzzle('2026-12-13'), old = T.cleanStore({ v: 1, days: { '2026-12-13': { guesses: [{ a: 1, b: 1 }, { a: P.a, b: P.b }] } } }, '2026-12-14');
  assert.ok(old.days['2026-12-13'].won && old.days['2026-12-13'].moves.length === 2); assert.equal(T.streak(old, '2026-12-14'), 1);
  // a stored feed that breaks the rules is dropped
  const bad = T.cleanStore({ v: 1, days: { '2026-12-13': { moves: [{ x: 99 }, { x: 0 }, { x: 0 }] } } }, '2026-12-14');
  assert.deepEqual(bad.days['2026-12-13'].moves, [{ x: 0 }]);
});
