// Dunia 10 "Pulau Data" (Fasa B): the last Tingkatan 2 world, eight levels on purple, skill Statistik dan kebarangkalian. Every level can
// be played through; every mean-stone and median-stone row can be crossed on the right stones alone; each data bridge is exactly the
// answer wide; world 10 opens after world 9 and finishing it completes Tingkatan 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia10.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, t2States, clean } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, setOf, dataCheck, dataNeed, dataSign } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 10 is the last Tingkatan 2 world: purple, Statistik dan kebarangkalian, no zone on the long map', () => {
  assert.ok(hasLevels(9)); assert.equal(WORLDS[9].WORLD, WORLD);
  assert.equal(WORLD.index, 9); assert.equal(WORLD.form, 2); assert.equal(WORLD.skill, 'STA.DATA');
  assert.ok(generate('STA.DATA').length >= 60);
  assert.notDeepEqual(WORLD.acts, WORLDS[6].WORLD.acts, 'not the same grounds as Dunia 7, whose shapes it borrows');
});

test('eight long levels, each with a name, a short hint, gems, one secret and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1]);
    assert.ok(lay.gems >= 3 && lay.w / 64 >= 85, `L${l.n}`);
    lay.things.forEach(t => { assert.ok(t.part, `L${l.n}: ${t.k} on ${t.at}`); if (t.part.kind === 's') assert.ok(t.x >= t.part.x0 && t.x <= t.part.x1, `L${l.n}: ${t.k} inside its part`); });
    lay.parts.forEach(p => assert.ok(WORLD.acts.includes(p.set)));
    assert.equal(lay.things.filter(t => t.secret).length, 1);
    assert.ok(!lay.things.some(t => ['rumus'].includes(t.k)), `L${l.n}: no Dunia 7 bridge left`);
  });
  assert.ok(PROPS[WORLD.set].length);
});

test('every gap and step can be cleared', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), on = (k, p) => lay.things.find(t => t.k === k && t.part === p);
    lay.parts.forEach((p, i) => {
      if (p.kind === 's') {
        const prev = lay.parts[i - 1], from = prev && prev.kind === 's' ? prev : prev && lay.parts[i - 2];
        if (!from || from.kind !== 's') return; const up = p.h - from.h; if (up <= JUMP.step) return;
        const crate = on('crate', from), spring = on('spring', from);
        assert.ok((crate && up <= JUMP.crateStep && crate.x === from.x1 - 64) || (spring && up <= JUMP.springStep), `L${l.n}: step up to ${p.id}`);
        return;
      }
      const tiles = (p.x1 - p.x0) / 64;
      if (on('stones', p) || on('data', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap); assert.equal(p.prev.h, p.next.h); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('mean and median stones: one per tile, crossable on the right stones alone, wrong ones are near misses', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => [r.l.n, r.t.rule.kind]), [[2, 'min'], [4, 'median'], [6, 'min'], [8, 'median']]);
  rows.forEach(({ l, t }) => {
    const r = t.rule; assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, r));
    t.nums.forEach((n, i) => {   // the truth from the stone alone: the sum, or the middle once sorted
      const xs = setOf(n), sum = xs.reduce((a, b) => a + b, 0), got = r.kind === 'min' ? sum / 3 : [...xs].sort((a, b) => a - b)[1];
      assert.equal(xs.length, 3); assert.equal(ok[i], got === r.m, `L${l.n}: ${n}`); assert.ok(String(n).length <= 7);
      if (!ok[i]) assert.ok(r.kind === 'min' ? Math.abs(sum - 3 * r.m) <= 3 : xs.includes(r.m), `L${l.n}: ${n} is a near miss`);
      const v = stoneCheck(n, r); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 60, v.text);
    });
    if (r.kind === 'median') assert.ok(t.nums.some((n, i) => !ok[i] && setOf(n)[1] === r.m), `L${l.n}: one trap has ${r.m} in the middle as written`);
    assert.ok(t.nums.filter((n, i) => ok[i] && setOf(n)[1] !== r.m).length >= 1, `L${l.n}: a right stone is not already sorted`);
    assert.ok(ok.filter(Boolean).length >= 3);
    const path = [true, ...ok, true]; let run = 0; path.forEach(v => { run = v ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(r).length <= 32, stoneRule(r));
  });
});

test('data bridges: a spiked gap exactly the answer wide; one short gives the rule; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'data').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => [b.l.n, b.t.f]), [[5, 'julat'], [7, 'hilang'], [8, 'peluang']]);
  bs.forEach(({ l, t }) => {
    const need = dataNeed(t);
    assert.ok(Number.isInteger(need) && need > JUMP.gap && need < t.max, `L${l.n}: ${need}`);
    assert.equal(t.part.kind, 'dry'); assert.equal((t.part.x1 - t.part.x0) / 64, need);
    assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 8 * 64); assert.equal(t.part.prev.h, t.part.next.h);
    ['rule', 'data'].forEach(k => dataSign(t, k).split('\n').forEach(x => assert.ok(x.length <= 9, `L${l.n}: sign line "${x}" fits`)));
    assert.ok(!dataCheck(need - 1, t).ok && /tak cukup/.test(dataCheck(need - 1, t).text));
    assert.ok(dataCheck(need, t).ok && !dataCheck(need, t).waste); assert.equal(dataCheck(need + 1, t).waste, 1);
    [need - 1, need, need + 1].forEach(n => assert.ok(dataCheck(n, t).text.length <= 60, dataCheck(n, t).text));
  });
  const [j, h, p] = bs.map(b => b.t);
  assert.equal(dataNeed(j), Math.max(...j.xs) - Math.min(...j.xs));
  assert.equal((h.xs.reduce((a, b) => a + b, 0) + dataNeed(h)) / (h.xs.length + 1), h.m, 'the missing number gives the mean');
  assert.equal(dataNeed(p) / p.n, p.a / p.b, 'the red marbles give the probability');
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const lay = levelLayout(LEVELS[7]), kinds = new Set(lay.things.map(t => t.k));
  ['stones', 'data', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 10 opens after world 9, its levels one by one; finishing it completes Tingkatan 2', () => {
  let s = blank(); assert.equal(t2States(s)[4], 'locked');
  for (const w of [5, 6, 7]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(t2States(s)[4], 'locked');
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 8, n, 2);
  assert.equal(t2States(s)[4], 'open'); assert.deepEqual(levelStates(s, 9), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 9, n, 3);
  assert.deepEqual(t2States(s), ['done', 'done', 'done', 'done', 'done']); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  const R = roomOf(9); assert.ok(R.STATIONS[0].name.includes('Tingkatan 2') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'purple'));
});
