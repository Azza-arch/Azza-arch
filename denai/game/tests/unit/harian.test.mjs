// Misi harian (src/learn/harian.js): three missions a day, one per group, the same for a date; counters finish them once and pay
// 5 permata each, 5 more for all three; a new day starts clean; the meadow board stands clear of the other stations.
import test from 'node:test';
import assert from 'node:assert/strict';
import { POOL, KINDS, missionsOf, clean, bump, view, REWARD, BONUS } from '../../src/learn/harian.js';
import { STATIONS, stationAt, SPAWN_X } from '../../src/learn/dunia.js';

test('three missions a day, one from each group, the same for everyone on a date, and they change over the days', () => {
  const days = Array.from({ length: 60 }, (_, i) => new Date(2027, 0, 1 + i)).map(d => d.toISOString().slice(0, 10));
  const seen = new Set();
  days.forEach(d => {
    const ms = missionsOf(d);
    assert.deepEqual(ms.map(m => m.group), ['belajar', 'main', 'cabar']);
    assert.deepEqual(missionsOf(d), ms);
    ms.forEach(m => { assert.ok(KINDS.includes(m.kind) && m.n >= 1 && m.t.length <= 40, m.id); seen.add(m.id); });
  });
  const all = Object.values(POOL).flat();
  assert.equal(seen.size, all.length, 'every mission comes up within two months');
});

test('counting finishes a mission once and pays for it; all three pay the bonus once', () => {
  const d = '2027-01-05', ms = missionsOf(d);
  let rec = clean(null, d), paid = 0;
  for (const m of ms) {
    for (let i = 0; i < m.n - 1; i++) { const r = bump(rec, m.kind); assert.equal(r.finished.length, 0); rec = r.rec; }
    const r = bump(rec, m.kind); rec = r.rec; paid += r.permata;
    assert.deepEqual(r.finished.map(x => x.id), [m.id]);
    assert.equal(bump(rec, m.kind).finished.length, 0, 'not again');
  }
  assert.equal(paid, ms.length * REWARD + BONUS); assert.ok(rec.bonus);
  assert.ok(view(rec).every(v => v.ok && v.have === v.n));
  assert.equal(bump(rec, 'nothing').permata, 0); assert.equal(bump(rec, 'betul', -3).permata, 0);
});

test('a big count (gems of a level) can finish a mission at once; a new day starts clean; bad saves are cleaned', () => {
  const d = '2027-02-01', ms = missionsOf(d), m = ms[1];
  const r = bump(clean(null, d), m.kind, m.n + 50); assert.deepEqual(r.finished.map(x => x.id), [m.id]);
  assert.deepEqual(clean(r.rec, '2027-02-02').done, []); assert.equal(clean(r.rec, '2027-02-02').c[m.kind], 0);
  const bad = clean({ date: d, c: { betul: 'x', pijak: -4, tahap: 1e9 }, done: ['nope', ms[0].id], bonus: 1 }, d);
  assert.equal(bad.c.betul, 0); assert.equal(bad.c.pijak, 0); assert.equal(bad.c.tahap, 9999); assert.deepEqual(bad.done, [ms[0].id]);
});

test('the Misi harian board stands on the meadow before the doors, clear of the spawn and of Teka harian', () => {
  const misi = STATIONS.find(s => s.id === 'misi'), teka = STATIONS.find(s => s.id === 'teka');
  assert.equal(misi.kind, 'misi'); assert.ok(misi.x > SPAWN_X + 140 && misi.x < teka.x);
  assert.equal(stationAt(misi.x), misi); assert.equal(stationAt(teka.x), teka);
  const xs = STATIONS.map(s => s.x); xs.slice(1).forEach((x, i) => assert.ok(x - xs[i] >= 200, `${STATIONS[i].id} and ${STATIONS[i + 1].id}`));
});
