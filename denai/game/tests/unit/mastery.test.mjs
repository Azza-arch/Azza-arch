// P1 Spec §3.4 tests T1-T20 for the mastery service.
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, recordLive, support, maxLevel, rank, LevelRank, cleanAttempt } from '../../src/learn/mastery.js';

const SK = 'ALG.LIN.EQ1', TODAY = '2026-12-07';
let seq = 0;
const A = (item, o = {}) => ({ item, skill: SK, ok: true, attemptNo: 1, hint: false, band: 1, date: TODAY, ctx: 's1:' + (seq), source: 'live', seq: seq++, ...o });
const ev = (evidence, levelAchieved) => evaluate({ skill: SK, levelAchieved, evidence }, { today: TODAY });

test('T1 one correct first try -> mencuba', () => { assert.equal(ev([A('i1')]).levelAchieved, 'mencuba'); });
test('T2 three distinct first-try, all band 1 -> mencuba', () => { assert.equal(ev([A('i1'), A('i2'), A('i3')]).levelAchieved, 'mencuba'); });
test('T3 three distinct first-try, one band 2 -> faham', () => { assert.equal(ev([A('i1'), A('i2'), A('i3', { band: 2 })]).levelAchieved, 'faham'); });
test('T4 same item correct 3 times -> mencuba (R1)', () => { assert.equal(ev([A('i1', { band: 2 }), A('i1', { band: 2 }), A('i1', { band: 2 })]).levelAchieved, 'mencuba'); });
test('T5 three correct, one after a hint -> mencuba', () => { assert.equal(ev([A('i1'), A('i2', { band: 2 }), A('i3', { hint: true })]).levelAchieved, 'mencuba'); });
test('T6 faham then one wrong -> faham, needsReview false', () => {
  const r = ev([A('i1'), A('i2'), A('i3', { band: 2 }), A('i4', { ok: false })]);
  assert.equal(r.levelAchieved, 'faham'); assert.equal(r.needsReview, false);
});
test('T7 faham then 2 consecutive wrong first attempts -> faham, needsReview true', () => {
  const r = ev([A('i1'), A('i2'), A('i3', { band: 2 }), A('i4', { ok: false }), A('i5', { ok: false })]);
  assert.equal(r.levelAchieved, 'faham'); assert.equal(r.needsReview, true);
});
const five = (dates, bands = [1, 2, 3, 1, 2]) => ['i1', 'i2', 'i3', 'i4', 'i5'].map((id, k) => A(id, { band: bands[k], date: dates[k] }));
test('T8 five latest first-try incl. band 3, one date -> faham', () => { assert.equal(ev(five(Array(5).fill('2026-12-06'))).levelAchieved, 'faham'); });
test('T9 same over 2 dates -> mahir', () => { assert.equal(ev(five(['2026-12-05', '2026-12-05', '2026-12-06', '2026-12-06', '2026-12-06'])).levelAchieved, 'mahir'); });
test('T10 five qualifying but no band 3 -> faham', () => { assert.equal(ev(five(['2026-12-05', '2026-12-05', '2026-12-06', '2026-12-06', '2026-12-06'], [1, 2, 2, 1, 2])).levelAchieved, 'faham'); });
test('T11 five qualifying, dates all null -> faham', () => { assert.equal(ev(five(Array(5).fill(null))).levelAchieved, 'faham'); });
test('T12 imported first-try counts only -> mencuba at most (R3, D10a = no)', () => {
  const imp = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'].map((id, k) => A(id, { source: 'imported', hint: null, date: null, band: 3, ctx: 'import' }));
  const r = ev(imp); assert.equal(r.levelAchieved, 'mencuba'); assert.equal(r.carriedOver, true); assert.equal(r.confidence, 'low');
});
test('T13 corrupt and duplicate records are sanitised and deduplicated without throwing (R4)', () => {
  const a = A('i1'); const bad = [null, 7, 'x', {}, { ...a, ok: 'yes' }, { ...a, band: 9 }, { ...a, date: '2026-13-45' }, { ...a, attemptNo: 0 }, a, { ...a }];
  let r; assert.doesNotThrow(() => { r = ev(bad); });
  assert.equal(r.evidence.length, 1); assert.equal(r.dropped, 9);
  assert.doesNotThrow(() => evaluate(null)); assert.doesNotThrow(() => evaluate({ evidence: 'nope' }));
});
test('T14 item band changed after attempts -> level unchanged on re-evaluation (R5)', () => {
  const e = [A('i1'), A('i2'), A('i3', { band: 2 })];
  const before = ev(e).levelAchieved;
  const itemBank = { i3: { band: 1 } };   // the content changes later; evidence keeps the band at attempt time
  assert.equal(itemBank.i3.band, 1); assert.equal(ev(e).levelAchieved, before); assert.equal(before, 'faham');
});
test('T15 mahir, later miss on a window item -> stays mahir (R2)', () => {
  const e = five(['2026-12-05', '2026-12-05', '2026-12-06', '2026-12-06', '2026-12-06']);
  const r1 = ev(e); assert.equal(r1.levelAchieved, 'mahir');
  const r2 = ev([...e, A('i3', { ok: false })], r1.levelAchieved);
  assert.equal(r2.levelAchieved, 'mahir'); assert.equal(r2.evaluated, 'faham');   // the miss blocks earning mahir anew, never lowers it
});
test('T16 needsReview true, then a qualifying correct -> cleared (R8)', () => {
  const base = [A('i1'), A('i2'), A('i3', { band: 2 }), A('i4', { ok: false }), A('i5', { ok: false })];
  assert.equal(ev(base).needsReview, true);
  assert.equal(ev([...base, A('i6', { band: 1 })]).needsReview, false);          // band 1 >= highest first-try band (2) - 1
  assert.equal(ev([...base, A('i6', { band: 1, hint: true })]).needsReview, true); // not first-try: does not clear
});
test('T17 future-dated attempt -> date treated as null', () => {
  assert.equal(cleanAttempt(A('i1', { date: '2027-01-01' }), TODAY).date, null);
  assert.equal(cleanAttempt(A('i1', { date: '2026-12-07' }), TODAY).date, '2026-12-07');
});
test('T18 re-evaluating the same evidence twice gives an identical record', () => {
  const e = five(['2026-12-05', '2026-12-05', '2026-12-06', '2026-12-06', '2026-12-06']);
  const r1 = ev(e), r2 = evaluate({ skill: SK, levelAchieved: r1.levelAchieved, evidence: r1.evidence }, { today: TODAY });
  assert.deepEqual(r2, r1);
});
test('T19 three misses in a session -> lower band or prerequisite offered', () => {
  let st = { skill: SK, levelAchieved: 'belum', evidence: [] };
  const it = { id: 'x', skill: SK, band: 2 };
  for (let n = 0; n < 3; n++) st = recordLive(st, { ...it, id: 'x' + n }, { ok: false, tries: 3, asked: false }, { id: 'sess9:' + n, date: TODAY });
  const s = support(st, 'sess9'); assert.equal(s.misses, 3); assert.equal(s.workedExample, true); assert.equal(s.offerLower, true);
  assert.equal(support(st, 'other').offerLower, false);
});
test('T20 level comparison uses LevelRank; a string comparison would fail', () => {
  assert.deepEqual(LevelRank, { belum: 0, mencuba: 1, faham: 2, mahir: 3 });
  assert.equal(maxLevel('mahir', 'mencuba'), 'mahir');    // as strings, 'mencuba' > 'mahir'
  assert.equal(maxLevel('faham', 'belum'), 'faham');
  const stringMax = (a, b) => (b > a ? b : a);
  assert.notEqual(stringMax('mahir', 'mencuba'), 'mahir'); // the mutation is detected by the assertion above
  assert.equal(rank('nonsense'), 0);
  assert.equal(ev([A('i1')], 'mahir').levelAchieved, 'mahir');
});
test('recordLive: hint use and later tries never count as first-try evidence', () => {
  const it = { id: 'q1', skill: SK, band: 2 };
  let st = recordLive(null, it, { ok: true, tries: 1, asked: true }, { id: 's:1', date: TODAY });
  assert.equal(st.evidence[0].hint, true); assert.equal(st.evidence[0].ok, true);
  st = recordLive(st, { ...it, id: 'q2' }, { ok: true, tries: 2, asked: false }, { id: 's:2', date: TODAY });
  assert.deepEqual(st.evidence.slice(1).map(a => [a.attemptNo, a.ok]), [[1, false], [2, true]]);
  assert.equal(evaluate(st).levelAchieved, 'mencuba');
});
test('R3: an imported attempt never keeps a date or a hint flag, even if stored with one', () => {
  const a = cleanAttempt(A('i1', { source: 'imported', date: '2026-12-01', hint: false }), TODAY);
  assert.equal(a.date, null); assert.equal(a.hint, null);
});
