// P2b scheduler: review first, stay after a miss, worked example after 2 misses (once), prerequisite once after 3, rotation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScheduler } from '../../src/learn/scheduler.js';
import { recordLive } from '../../src/learn/mastery.js';

const TODAY = '2026-12-07', SESSION = 'sess';
const item = (skill, n, band) => ({ id: `${skill}-${n}`, skill, band, type: 'truefalse', q: 'q', answer: true, hints: ['h'], why: 'w', status: 'candidate' });
const pack = (skill, prerequisite = null, worked = { explanation: 'E', example: 'Ex.' }) =>
  ({ skill, title: skill + ' title', prerequisite, worked, items: [1, 2, 3, 4, 5, 6].map(n => item(skill, n, n <= 2 ? 1 : n <= 4 ? 2 : 3)) });

function setup() {
  const packs = [pack('A'), pack('B', 'A'), pack('C')];
  const db = {}; let k = 0;
  const s = createScheduler(packs, skill => db[skill], SESSION, TODAY);
  const answer = (n, ok) => { db[n.item.skill] = recordLive(db[n.item.skill], n.item, { ok, tries: ok ? 1 : 2, asked: false }, { id: `${SESSION}:${k++}`, date: TODAY }); s.answered(n.item.skill, ok); };
  return { s, db, answer };
}

test('rotation: with no history, skills are asked in curriculum order, least-asked first', () => {
  const { s } = setup();
  assert.deepEqual([s.next(), s.next(), s.next(), s.next()].map(n => n.skill), ['A', 'B', 'C', 'A']);
});

test('stay after a miss: a wrong first try keeps the next question on the same skill', () => {
  const { s, answer } = setup();
  const n1 = s.next(); answer(n1, false);
  const n2 = s.next(); assert.equal(n2.skill, n1.skill); assert.equal(n2.why, 'after-miss');
  answer(n2, true); assert.notEqual(s.next().skill, n1.skill);   // a correct answer resumes rotation
});

test('2 misses on a skill -> worked example once per session; 3 misses -> prerequisite once, then band 1', () => {
  const { s, answer } = setup();
  s.next(); let n = s.next(); assert.equal(n.skill, 'B');          // A, then B (B has prerequisite A)
  answer(n, false); n = s.next(); assert.equal(n.worked, null);    // 1 miss: no worked example yet
  answer(n, false); n = s.next(); assert.equal(n.skill, 'B'); assert.ok(n.worked); assert.equal(n.worked.example, 'Ex.');   // 2 misses
  answer(n, false); n = s.next();                                    // 3 misses: prerequisite A (below faham)
  assert.equal(n.skill, 'A'); assert.equal(n.prerequisiteFor, 'B'); assert.equal(n.why, 'prerequisite');
  answer(n, false); n = s.next(); assert.equal(n.skill, 'A');        // missed the prerequisite: stays on A
  answer(n, true); n = s.next();
  // B again later: no second worked example, no second prerequisite offer, band 1 item (offerLower)
  while (n.skill !== 'B') { assert.equal(n.prerequisiteFor, null, 'the prerequisite is offered only once per skill per session'); answer(n, true); n = s.next(); }
  assert.equal(n.worked, null); assert.equal(n.prerequisiteFor, null); assert.equal(n.item.band, 1);
});

test('review first: a skill with needsReview is asked before rotation', () => {
  const { s, db } = setup();
  // C reaches faham, then two wrong first attempts -> needsReview
  let seq = 0; const A = (id, o) => ({ item: id, skill: 'C', ok: true, attemptNo: 1, hint: false, band: 2, date: TODAY, ctx: 'old:' + seq, source: 'live', seq: seq++, ...o });
  db.C = { skill: 'C', levelAchieved: 'faham', evidence: [A('C-1'), A('C-2'), A('C-3'), A('C-4', { ok: false }), A('C-5', { ok: false })] };
  const n = s.next(); assert.equal(n.skill, 'C'); assert.equal(n.why, 'review');
});

test('never blocks: empty packs give null', () => {
  const s = createScheduler([{ skill: 'X', items: [] }], () => null, SESSION, TODAY);
  assert.equal(s.next(), null);
});
