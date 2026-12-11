// Unit tests for the hub's pure core: events, store sanitising, mastery, set selection.
// Usage: node denai/hub/tests/core.test.mjs
import assert from 'node:assert/strict';
import { sanitizeEvent, attempt, noteDone, setDone, EVENT_VERSION } from '../js/core/events.js';
import { sanitizeState } from '../js/core/store.js';
import { outcomes, levelFor, evidence, poolOf, bySp } from '../js/core/mastery.js';
import { pickSet, mulberry32 } from '../js/core/practice.js';
import { reviewSchedule, weakTopics } from '../js/core/review.js';
import { sanitizeProfile, daysToSpm } from '../js/core/profile.js';
import { buildPath, chunk, tierOf, pathProgress, crowns, nextUnit, pathXp, streak, newSetId, unitOfSet } from '../js/core/path.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`); };

const day = (d, h = 10) => new Date(Date.UTC(2026, 10, d, h)).toISOString();
const q = (id, difficulty = 'mudah', type = 'numeric') => ({ id, difficulty, type, sp: ['1.1.3'] });
const A = (qq, set, tryNo, ok, at) => ({ ...attempt({ ch: 't4-1', sub: '1.1', q: qq, set, tryNo, ok }), at });

console.log('events');
test('valid events survive sanitising unchanged', () => {
  const e = A(q('t4-1.1-01'), 's1', 1, true, day(1));
  assert.deepEqual(sanitizeEvent(e), e);
  assert.ok(sanitizeEvent(noteDone('t4-1', '1.1')));
  assert.ok(sanitizeEvent(setDone({ ch: 't4-1', sub: '1.1', set: 's1', total: 5, first: 3, right: 4 })));
});
test('malformed or foreign events are dropped', () => {
  assert.equal(sanitizeEvent(null), null);
  assert.equal(sanitizeEvent({ v: 2, t: 'note-done', at: day(1), ch: 't4-1', sub: '1.1' }), null);
  assert.equal(sanitizeEvent({ v: EVENT_VERSION, t: 'note-done', at: 'yesterday', ch: 't4-1', sub: '1.1' }), null);
  assert.equal(sanitizeEvent({ v: EVENT_VERSION, t: 'attempt', at: day(1), ch: 't4-1', sub: '1.1', q: 'x', set: 's', try: 3, ok: true }), null);
  assert.equal(sanitizeEvent({ v: EVENT_VERSION, t: 'set-done', at: day(1), ch: 't4-1', sub: '1.1', set: 's', total: 5, first: 4, right: 3 }), null);
  assert.equal(sanitizeEvent({ v: EVENT_VERSION, t: 'note-done', at: day(1), ch: '<script>', sub: '1.1' }), null);
});
test('no free text: unknown fields are not kept', () => {
  const e = sanitizeEvent({ ...A(q('a'), 's1', 1, true, day(1)), name: 'Aina', email: 'x@y' });
  assert.equal(e.name, undefined); assert.equal(e.email, undefined);
});

console.log('store');
test('garbage state → empty record; valid parts kept', () => {
  assert.deepEqual(sanitizeState('nope'), { v: 1, events: [], active: {} });
  const s = sanitizeState({ v: 1, events: [A(q('a'), 's1', 1, true, day(1)), { bad: 1 }], active: { 't4-1/1.1': { id: 's1', qids: ['a', 'b'], results: [{ q: 'a', first: true, ok: true }], cur: { try: 2, wrong: [1] } }, 'bad key': {} } });
  assert.equal(s.events.length, 1);
  assert.deepEqual(Object.keys(s.active), ['t4-1/1.1']);
  assert.equal(s.active['t4-1/1.1'].cur.try, 2);
});

console.log('mastery');
const pool5 = poolOf([q('a'), q('b'), q('c', 'sederhana'), q('d', 'sederhana'), q('e', 'mencabar')]);
test('no attempts → belum', () => assert.equal(levelFor([], pool5), 'belum'));
test('one wrong answer → mencuba', () => assert.equal(levelFor(outcomes([A(q('a'), 's1', 1, false, day(1)), A(q('a'), 's1', 2, false, day(1))]), pool5), 'mencuba'));
test('second-try success is not a first-try success', () => {
  const r = outcomes([A(q('a'), 's1', 1, false, day(1)), A(q('a'), 's1', 2, true, day(1))]);
  assert.equal(r[0].kind, 'second');
});
test('3 first-try right but all Asas → still mencuba (needs Sederhana)', () => {
  const ev = ['a', 'b', 'a'].map((id, i) => A(q(id), `s${i}`, 1, true, day(1)));
  ev.push(A(q('x'), 's9', 1, true, day(1)));
  assert.equal(levelFor(outcomes(ev), pool5), 'mencuba');
});
test('3 distinct first-try incl. Sederhana → faham', () => {
  const ev = [A(q('a'), 's1', 1, true, day(1)), A(q('b'), 's1', 1, true, day(1)), A(q('c', 'sederhana'), 's1', 1, true, day(1))];
  assert.equal(levelFor(outcomes(ev), pool5), 'faham');
});
test('mahir needs Cabaran, a clean last 5 and two different days', () => {
  const D = { c: 'sederhana', d: 'sederhana', e: 'mencabar' };
  const one = ['a', 'b', 'c', 'd', 'e'].map((id) => A(q(id, D[id] || 'mudah'), 's0', 1, true, day(1)));
  assert.equal(levelFor(outcomes(one), pool5), 'faham', 'one day only');
  const s1 = ['a', 'b', 'c'].map((id) => A(q(id, D[id] || 'mudah'), 's1', 1, true, day(1)));
  const s2 = ['d', 'e'].map((id) => A(q(id, D[id] || 'mudah'), 's2', 1, true, day(3)));
  assert.equal(levelFor(outcomes([...s1, ...s2]), pool5), 'mahir', 'new questions on a second day');
  const slip = [...s1, ...s2, A(q('a'), 's3', 1, false, day(4)), A(q('a'), 's3', 2, true, day(4))];
  assert.equal(levelFor(outcomes(slip), pool5), 'faham', 'a recent slip drops mahir');
});
test('a bank too small for a level → no level, "insufficient" instead (never lowered)', () => {
  const tiny = poolOf([q('a'), q('b')]);
  const ev = [A(q('a'), 's1', 1, true, day(1)), A(q('b'), 's1', 1, true, day(2))];
  const e = evidence(outcomes(ev), tiny);
  assert.equal(e.level, 'mencuba'); assert.equal(e.insufficient, 'faham');
  const four = poolOf([q('a'), q('b'), q('c', 'sederhana'), q('d', 'mencabar')]);
  const all = ['a', 'b', 'c', 'd'].map((id) => A(q(id, { c: 'sederhana', d: 'mencabar' }[id] || 'mudah'), 's1', 1, true, day(1)));
  const all2 = ['a', 'b', 'c', 'd'].map((id) => A(q(id, { c: 'sederhana', d: 'mencabar' }[id] || 'mudah'), 's2', 1, true, day(3)));
  const e4 = evidence(outcomes([...all, ...all2]), four);
  assert.equal(e4.level, 'faham'); assert.equal(e4.insufficient, 'mahir');
});
test('repeating the same questions on another day is not new evidence', () => {
  const s1 = ['a', 'b', 'c', 'd', 'e'].map((id) => A(q(id, { c: 'sederhana', d: 'sederhana', e: 'mencabar' }[id] || 'mudah'), 's1', 1, true, day(1)));
  const same = ['a', 'b', 'c', 'd', 'e'].map((id) => A(q(id, { c: 'sederhana', d: 'sederhana', e: 'mencabar' }[id] || 'mudah'), 's2', 1, true, day(3)));
  const e = evidence(outcomes([...s1, ...same]), pool5);
  assert.equal(e.level, 'faham', 'same five questions again'); assert.equal(e.days, 1); assert.equal(e.distinctFirst, 5);
});
test('the same question answered right three times counts once for Faham', () => {
  const ev = ['s1', 's2', 's3'].map((s) => A(q('c', 'sederhana'), s, 1, true, day(1)));
  const e = evidence(outcomes(ev), pool5);
  assert.equal(e.level, 'mencuba'); assert.equal(e.distinctFirst, 1);
});
test('per-SP view counts results', () => {
  const r = outcomes([A(q('a'), 's1', 1, true, day(1)), A(q('b'), 's1', 1, false, day(1))]);
  assert.deepEqual(bySp(r), [{ sp: '1.1.3', first: 1, second: 0, miss: 1 }]);
});

console.log('practice sets');
const bank = [...'abcdefghij'].map((id, i) => q(id, ['mudah', 'mudah', 'mudah', 'sederhana', 'sederhana', 'sederhana', 'sederhana', 'mencabar', 'mencabar', 'mencabar'][i]));
test('5 questions, mixed difficulty, easiest first', () => {
  const ids = pickSet(bank, [], [], mulberry32(1));
  const d = ids.map((id) => bank.find((x) => x.id === id).difficulty);
  assert.equal(ids.length, 5);
  assert.deepEqual(d, ['mudah', 'mudah', 'sederhana', 'sederhana', 'mencabar']);
});
test('"Latihan lagi" avoids the previous set when the pool allows', () => {
  const first = pickSet(bank, [], [], mulberry32(2));
  const second = pickSet(bank, [], first, mulberry32(3));
  assert.ok(second.filter((id) => first.includes(id)).length <= 1, `${first} vs ${second}`);
});
test('within a difficulty, missed questions come before mastered ones', () => {
  // Asas bank is a, b, c; a and b mastered, c missed → c is picked, plus only one of a/b to reach the 2-Asas mix.
  const hist = [{ q: 'a', kind: 'first' }, { q: 'b', kind: 'first' }, { q: 'c', kind: 'miss' }];
  const ids = pickSet(bank, hist, [], mulberry32(4));
  assert.ok(ids.includes('c') && !(ids.includes('a') && ids.includes('b')), String(ids));
});
test('pool smaller than 5 → whole pool', () => assert.equal(pickSet(bank.slice(0, 3), [], [], mulberry32(5)).length, 3));

console.log('spaced review');
const local = (d) => new Date(2026, 10, d, 10).toISOString();   // local-day timestamps (review days are local)
const R = (id, d, ok, tryNo = 1, extra = {}) => ({ ...A(q(id), `s${d}`, tryNo, ok, local(d)), ...extra });
test('a first-try mistake is due after 1 day, not the same day', () => {
  const ev = [R('a', 1, false), R('a', 1, true, 2)];
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 1, 20)).due.length, 0);
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 1, 20)).upcoming[0].inDays, 1);
  assert.deepEqual(reviewSchedule(ev, new Date(2026, 10, 2, 8)).due.map((x) => [x.q, x.stage]), [['a', 0]]);
});
test('due recalls step 1 → 3 → 7 days, then the question leaves the queue', () => {
  let ev = [R('a', 1, false), R('a', 2, true)];
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 4)).due.length, 0);
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 5)).due[0].stage, 1);
  ev = [...ev, R('a', 5, true)];
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 11)).due.length, 0);
  assert.equal(reviewSchedule(ev, new Date(2026, 10, 12)).due[0].stage, 2);
  ev = [...ev, R('a', 12, true)];
  const r = reviewSchedule(ev, new Date(2026, 10, 30));
  assert.equal(r.due.length + r.upcoming.length, 0);
});
test('an early right answer does not advance; a new mistake restarts the steps', () => {
  const early = [R('a', 1, false), R('a', 1, true)];
  assert.equal(reviewSchedule(early, new Date(2026, 10, 2)).due[0].stage, 0);
  const again = [R('a', 1, false), R('a', 2, true), R('a', 5, false)];
  const r = reviewSchedule(again, new Date(2026, 10, 6));
  assert.equal(r.due[0].stage, 0);
});
test('questions never missed on a first try are not scheduled; second tries are ignored', () => {
  assert.equal(reviewSchedule([R('a', 1, true), R('b', 1, true, 2)], new Date(2026, 10, 9)).due.length, 0);
});
test('weak topics: subtopics whose latest first tries are still wrong, weakest first', () => {
  const B = (id, d, ok, sub, misc) => ({ ...R(id, d, ok), sub, ...(misc ? { misc } : {}) });
  const ev = [B('a', 1, false, '1.1', 'm1'), B('b', 1, false, '1.1', 'm1'), B('c', 1, true, '1.1'),
    B('d', 1, false, '1.2'), B('e', 1, true, '1.2'), B('f', 1, true, '1.2'), B('g', 1, true, '1.2'),
    B('h', 1, false, '1.3'), B('h', 3, true, '1.3')];
  const w = weakTopics(ev);
  assert.deepEqual(w.map((x) => [x.sub, x.missed, x.tried, x.misc]), [['1.1', 2, 3, 'm1']]);
});

console.log('profile');
test('profile keeps only form, chapter id and date', () => {
  assert.deepEqual(sanitizeProfile({ v: 1, form: 5, ch: 't5-6', spm: '2027-11-04', name: 'x' }), { v: 1, form: 5, ch: 't5-6', spm: '2027-11-04' });
  assert.deepEqual(sanitizeProfile({ v: 1, form: 6, ch: '<b>', spm: 'esok' }), { v: 1, form: null, ch: null, spm: null });
  assert.deepEqual(sanitizeProfile({ v: 1, skipped: true, form: 4 }), { v: 1, skipped: true });
  assert.equal(sanitizeProfile({ form: 4 }), null);
});
test('days to SPM counts local calendar days and hides past dates', () => {
  assert.equal(daysToSpm({ spm: '2026-12-19' }, new Date(2026, 11, 9, 23)), 10);
  assert.equal(daysToSpm({ spm: '2026-12-09' }, new Date(2026, 11, 9, 8)), 0);
  assert.equal(daysToSpm({ spm: '2026-12-01' }, new Date(2026, 11, 9)), null);
  assert.equal(daysToSpm(null), null);
});

console.log('laluan (path)');
{
  const subs = [{ id: '1.1', title: 'Fungsi' }, { id: '1.2', title: 'Gubahan' }];
  const Q = (id, sub, difficulty, extra = {}) => ({ id, subtopic: sub, difficulty, type: 'numeric', ...extra });
  const qs = [
    Q('a', '1.1', 'mudah'), Q('b', '1.1', 'mudah'), Q('c', '1.2', 'mudah'), Q('d', '1.1', 'sederhana'), Q('e', '1.2', 'mencabar'),
    Q('f', '1.1', 'mencabar'), Q('g', '1.2', 'mencabar', { tier: 'kbat' }), Q('w', '1.1', 'mudah', { type: 'structured' }), Q('z', '9.9', 'mudah'),
  ];
  const path = buildPath(subs, qs);
  test('tiers: asas/sederhana per subtopic, mahir and kbat mixed; written and foreign questions left out', () => {
    assert.deepEqual(path.tiers.map((t) => t.units.map((u) => `${u.id}:${u.qids.join('')}`)), [['a1:ab', 'a2:c'], ['s1:d'], ['m1:fe'], ['k1:g']]);
    assert.equal(tierOf(qs[6]), 'kbat'); assert.equal(tierOf(qs[4]), 'mahir');
  });
  test('chunk keeps about five per unit', () => {
    assert.deepEqual(chunk([1, 2, 3, 4, 5, 6]).map((c) => c.length), [6]);
    assert.deepEqual(chunk([...Array(10).keys()]).map((c) => c.length), [5, 5]);
    assert.deepEqual(chunk([...Array(12).keys()]).map((c) => c.length), [6, 6]);
  });
  const done = (unit, right, total, at = day(3)) => ({ ...setDone({ ch: 't4-1', sub: '1.1', set: newSetId(unit, () => 0.5, 1e12), total, first: 0, right }), at });
  test('only the first unit is open at the start; passing (≥80%) opens the next', () => {
    let p = pathProgress(path, [], 't4-1');
    assert.deepEqual(path.units.map((u) => p[u.id].open), [true, false, false, false, false]);
    assert.equal(nextUnit(path, p).id, 'a1');
    p = pathProgress(path, [done('a1', 3, 5)], 't4-1');
    assert.equal(p.a1.passed, false); assert.equal(p.a2.open, false);
    p = pathProgress(path, [done('a1', 3, 5), done('a1', 4, 5)], 't4-1');
    assert.equal(p.a1.passed, true); assert.equal(p.a1.best, 0.8); assert.equal(p.a1.done, 2); assert.equal(p.a2.open, true);
    assert.equal(nextUnit(path, p).id, 'a2');
  });
  test('crowns need every unit of the tier; other chapters and plain practice sets do not count', () => {
    const ev = [done('a1', 5, 5), done('a2', 1, 1), { ...done('s1', 1, 1), ch: 't4-2' }, { ...setDone({ ch: 't4-1', sub: '1.1', set: 's123', total: 5, first: 5, right: 5 }), at: day(3) }];
    const p = pathProgress(path, ev, 't4-1'), cr = crowns(path, p);
    assert.equal(cr.asas, true); assert.equal(cr.sederhana, false); assert.equal(p.s1.done, 0);
  });
  test('set ids round-trip to the unit and pass the event sanitiser', () => {
    const s = newSetId('m1'); assert.equal(unitOfSet(s), 'm1'); assert.equal(unitOfSet('s1abc'), null);
    assert.ok(sanitizeEvent(setDone({ ch: 't4-1', sub: '1.1', set: s, total: 5, first: 4, right: 5 })));
  });
  test('XP: 10 first try, 5 second try, path sets only', () => {
    const qq = q('t4-1.1-21');
    const ev = [A(qq, 'L-a1-x', 1, true, day(1)), A(qq, 'L-a1-y', 1, false, day(1)), A(qq, 'L-a1-y', 2, true, day(1)), A(qq, 's-plain', 1, true, day(1))];
    assert.equal(pathXp(ev, 't4-1'), 15); assert.equal(pathXp(ev, 't4-2'), 0);
  });
  test('streak counts consecutive local days and survives until the day after', () => {
    const at = (d) => new Date(2026, 10, d, 10).toISOString();
    const ev = [3, 4, 5].map((d) => A(q('x'), 's', 1, true, at(d)));
    assert.deepEqual(streak(ev, new Date(2026, 10, 5, 20)), { days: 3, today: true });
    assert.deepEqual(streak(ev, new Date(2026, 10, 6, 9)), { days: 3, today: false });
    assert.deepEqual(streak(ev, new Date(2026, 10, 7, 9)), { days: 0, today: false });
  });
}

console.log(`\n${n} core tests passed`);
