// D4 (Phase 5): the early-learner area in the unified save (areas.kids).
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitize, sanitizeKids, blankKids, createStore, KEY } from '../../src/learn/profile.js';
import { foldMiss } from '../../src/tadika/kids-save.js';

const mem = (init = {}) => { const d = { ...init }; return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; }, d }; };

test('kids: null until the first game; a fresh area is the blank one', () => {
  assert.equal(sanitize({ v: 1 }, '2026-12-08').areas.kids, null);
  assert.deepEqual(sanitizeKids(blankKids(), '2026-12-08'), blankKids());
});

test('kids: sanitizer keeps only valid levels, plays and miss counts', () => {
  const k = sanitizeKids({ fmt: 'taman-1', katak: { done: [3, 1, 3, 9, '2', 0], plays: 4.7 }, lebah: { plays: -2, miss: { 3: 2, 10: 4, 5: 40, x: 1 } }, kira: { plays: 2, miss: { 8: 1, 9: 3 } }, last: '2099-01-01', name: 'Ali' }, '2026-12-08');
  assert.deepEqual(k.katak, { done: [1, 3], plays: 4 });
  assert.deepEqual(k.lebah, { plays: 0, miss: { 3: 2, 5: 9 } });
  assert.deepEqual(k.kira, { plays: 2, miss: { 8: 1 } });
  assert.equal(k.last, null); assert.equal(k.name, undefined);
});

test('kids: legacy zip data (denai.kids.v1) is kept untouched under legacy', () => {
  const k = sanitizeKids({ done: ['kira-1', 'warna-2'] }, '2026-12-08');
  assert.equal(k.fmt, 'taman-1'); assert.deepEqual(k.legacy, { done: ['kira-1', 'warna-2'] }); assert.deepEqual(k.katak.done, []);
  const again = sanitizeKids(JSON.parse(JSON.stringify(k)), '2026-12-08');
  assert.deepEqual(again.legacy, { done: ['kira-1', 'warna-2'] });
});

test('kids: foldMiss adds misses, takes one off a number caught first time, caps at 9', () => {
  assert.deepEqual(foldMiss({ 3: 2, 7: 1 }, { 3: 1, 4: 12 }, [7, 5]), { 3: 3, 4: 9 });
  assert.deepEqual(foldMiss({}, { 6: 1 }, [6]), { 6: 1 }, 'missed and later caught in the same game still counts as missed');
});

test('kids: the adventure store keeps the stored areas.kids when it saves (Taman Nombor may have saved in another tab)', () => {
  const s = mem(), adv = createStore(s, '2026-12-08', { kidsFromDisk: true }); const p = adv.load(); adv.save();
  const kids = createStore(s, '2026-12-08'); const q = kids.load(); q.areas.kids = blankKids(); q.areas.kids.katak.done = [1, 2]; kids.save();
  p.mastery = {}; adv.save();   // the adventure page saves its older copy
  assert.deepEqual(JSON.parse(s.d[KEY]).areas.kids.katak.done, [1, 2]);
});
