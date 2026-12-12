// Fasa 1 KidDenai: Taman map order, stickers that only grow, the soft daily limit, Jejak Nombor steps, and the saved shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TAMAN, mapState, isOpen, nextLevel, mapDone, finishLevel, stickers, bookSlots, sleepy, addTime, addExtra, limitToday, blankPeta, LIMIT_MS, EXTRA_MS, LEVEL_CAP_MS, spin, stepTo, BOARD } from '../../src/tadika/peta-logic.js';
import { sanitizeKids, blankKids } from '../../src/learn/profile.js';
import { lebahRound, kiraRound } from '../../src/tadika/taman-logic.js';
import { makeRound } from '../../src/tadika/katak-logic.js';

test('peta: ten levels, numbered 1-10, the last is Jejak Nombor', () => {
  assert.deepEqual(TAMAN.map(L => L.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(TAMAN[9].game, 'jejak');
});

test('peta: levels open in order; done ones stay playable', () => {
  assert.deepEqual(mapState([]).map(L => L.state).slice(0, 3), ['open', 'locked', 'locked']);
  assert.deepEqual(mapState([1, 2]).map(L => L.state).slice(0, 4), ['done', 'done', 'open', 'locked']);
  assert.ok(isOpen([1], 1) && isOpen([1], 2) && !isOpen([1], 3));
  assert.equal(nextLevel([1, 2, 3]).n, 4);
  assert.equal(nextLevel(TAMAN.map(L => L.n)), null);
  assert.ok(mapDone(TAMAN.map(L => L.n)) && !mapDone([1, 2]));
});

test('peta: one sticker a day, one more when the map is done; stickers never go away', () => {
  let p = blankPeta();
  let r = finishLevel(p, 1, '2026-12-11'); assert.ok(r.newSticker); p = r.peta;
  r = finishLevel(p, 2, '2026-12-11'); assert.ok(!r.newSticker); p = r.peta;
  assert.equal(stickers(p).length, 1);
  for (let n = 3; n <= 10; n++) { r = finishLevel(p, n, '2026-12-13'); p = r.peta; }
  assert.equal(r.newMap, true);
  assert.deepEqual(p.days, ['2026-12-11', '2026-12-13']);
  const s = stickers(p); assert.equal(s.length, 3); assert.equal(s[2].kind, 'map');
  assert.equal(finishLevel(p, 10, '2026-12-14').newMap, false, 'the map sticker is given once');
  assert.equal(bookSlots(0), 10); assert.equal(bookSlots(9), 10); assert.equal(bookSlots(10), 20);
});

test('peta: the map sticker comes on the level that completes the map', () => {
  let p = blankPeta(); let last = null;
  for (let n = 1; n <= 10; n++) { last = finishLevel(p, n, '2026-12-11'); p = last.peta; }
  assert.equal(last.newMap, true);
});

test('peta: soft limit after 15 minutes; a level counts at most 10; a parent adds 5 minutes from now', () => {
  const d = '2026-12-11';
  let t = addTime(null, d, 9 * 60e3); assert.ok(!sleepy(t, d));
  t = addTime(t, d, 60 * 60e3); assert.equal(t.ms, 9 * 60e3 + LEVEL_CAP_MS); assert.ok(sleepy(t, d));
  t = addExtra(t, d); assert.equal(limitToday(t, d), t.ms + EXTRA_MS); assert.ok(!sleepy(t, d));
  assert.ok(!sleepy(t, '2026-12-12'), 'a new day starts fresh');
  assert.equal(limitToday(null, d), LIMIT_MS);
  let many = t; for (let i = 0; i < 40; i++) many = addExtra(many, d); assert.ok(many.extra <= 60 * 60e3);
});

test('jejak: the spinner gives 1 or 2; the token never passes 10', () => {
  assert.equal(spin(() => 0.1), 1); assert.equal(spin(() => 0.9), 2);
  assert.equal(stepTo(9, 2), BOARD); assert.equal(stepTo(3, 2), 5);
});

test('peta levels: rounds stay inside the level range', () => {
  for (const L of TAMAN) {
    for (let i = 0; i < 200; i++) {
      if (L.game === 'lebah') { const q = lebahRound(i % 5, 0, {}, Math.random, L); assert.equal(q.nums.length, L.bees); assert.ok(q.nums.every(n => n >= L.lo && n <= L.hi) && q.nums.includes(q.target)); }
      if (L.game === 'kira') { const q = kiraRound(i % 5, 0, {}, Math.random, L); assert.ok(q.n >= L.lo && q.n <= L.hi && q.options.includes(q.n)); }
      if (L.game === 'katak') { const q = makeRound(L.level, Math.random); const v = q.kind === 'compare' ? [q.left, q.right] : [q.target]; assert.ok(v.every(n => n >= L.level.lo && n <= L.level.hi)); }
    }
  }
});

test('kids save: the map part is sanitized (levels 1-10, past days, today\'s time only)', () => {
  const k = sanitizeKids({ fmt: 'taman-1', peta: { done: [2, 1, 11, 2, 'x'], days: ['2026-12-10', '2099-01-01', 'bad', '2026-12-10'], time: { day: '2026-12-11', ms: 5e5, extra: 9e9 } } }, '2026-12-11');
  assert.deepEqual(k.peta.done, [1, 2]); assert.deepEqual(k.peta.days, ['2026-12-10']);
  assert.deepEqual(k.peta.time, { day: '2026-12-11', ms: 5e5, extra: 36e5 });
  assert.deepEqual(sanitizeKids({ fmt: 'taman-1', peta: { time: { day: '2026-12-10', ms: 5 } } }, '2026-12-11').peta.time, { day: null, ms: 0, extra: 0 });
  assert.deepEqual(sanitizeKids({ fmt: 'taman-1' }, '2026-12-11').peta, blankKids().peta);
});

test('free play follows the map: the range of the levels done so far, never one ladybug, full range once the map is done', async () => {
  const { freeRange, TAMAN } = await import('../../src/tadika/peta-logic.js');
  assert.deepEqual(freeRange('lebah', []), { lo: 1, hi: 3, bees: 3 });
  assert.deepEqual(freeRange('lebah', [1, 2, 3, 4]), { lo: 1, hi: 5, bees: 0 });
  assert.deepEqual(freeRange('lebah', [1, 2, 3, 4, 5, 6, 7]), { lo: 1, hi: 7, bees: 0 });
  assert.deepEqual(freeRange('kira', []), { lo: 2, hi: 3 });
  assert.deepEqual(freeRange('kira', [1, 2, 3, 4, 5]), { lo: 2, hi: 5 });
  assert.deepEqual(freeRange('kira', [1, 2, 3, 4, 5, 6, 7, 8]), { lo: 2, hi: 6 });
  const all = TAMAN.map(L => L.n);
  assert.deepEqual(freeRange('lebah', all), {}); assert.deepEqual(freeRange('kira', all), { lo: 2 });
});

test('the map grows: level 7 finds numbers up to 7', async () => {
  const { TAMAN } = await import('../../src/tadika/peta-logic.js');
  const L = TAMAN.find(x => x.n === 7); assert.equal(L.hi, 7); assert.equal(L.bees, 4);
});
