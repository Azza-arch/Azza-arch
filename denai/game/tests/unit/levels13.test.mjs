// Dunia 13 "Menara Trigo" (Fasa D): the third Tingkatan 3 world, eight levels up a snowy tower hill, skill Lukisan berskala dan nisbah
// trigonometri. Every level can be played through; every triangle-stone row can be crossed on the right stones alone; each
// trigonometry bridge is exactly the answer wide; world 13 opens after world 12.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia13.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, regionStates, clean, MEADOWS } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, stoneTag, setOf, TRIG, dataCheck, dataNeed, dataSign } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 13 is the third Tingkatan 3 world: snow, trigonometri, no zone on the long map', () => {
  assert.ok(hasLevels(12)); assert.equal(WORLDS[12].WORLD, WORLD);
  assert.equal(WORLD.index, 12); assert.equal(WORLD.form, 3); assert.equal(WORLD.skill, 'TRIG.RATIO');
  assert.ok(generate('TRIG.RATIO').length >= 60);
  assert.notDeepEqual(WORLD.acts, WORLDS[7].WORLD.acts, 'not the same grounds as Dunia 8, whose shapes it borrows');
});

test('eight long levels, each with a name, a short hint, gems, one secret and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1]);
    assert.ok(lay.gems >= 3 && lay.w / 64 >= 85, `L${l.n}`);
    lay.things.forEach(t => { assert.ok(t.part, `L${l.n}: ${t.k} on ${t.at}`); });
    lay.parts.forEach(p => assert.ok(WORLD.acts.includes(p.set)));
    assert.equal(lay.things.filter(t => t.secret).length, 1);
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

test('triangle stones: right triangles, one per tile, crossable on the right stones alone, wrong ones swap two sides', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => [r.l.n, r.t.rule.kind]), [[2, 'trig'], [3, 'trig'], [7, 'trig'], [8, 'trig']]);
  assert.deepEqual([...new Set(rows.map(r => r.t.rule.fn))].sort(), ['kos', 'sin', 'tan'], 'all three ratios');
  rows.forEach(({ l, t }) => {
    const r = t.rule; assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, r));
    t.nums.forEach((n, i) => {
      const [o, a, h] = setOf(n), [x, y] = { sin: [o, h], kos: [a, h], tan: [o, a] }[r.fn];
      assert.equal(o * o + a * a, h * h, `L${l.n}: ${n} is a right triangle`);
      assert.equal(ok[i], x * r.q === y * r.p, `L${l.n}: ${n}`);
      if (!ok[i]) assert.ok(t.nums.some((m, j) => ok[j] && setOf(m)[2] === h && setOf(m)[0] === a), `L${l.n}: ${n} is a right stone with two sides swapped`);
      const v = stoneCheck(n, r); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 60, v.text);
      stoneTag(n, r).split('\n').forEach(z => assert.ok(z.length <= 7, `L${l.n}: tag "${z}" fits a stone`));
    });
    assert.ok(ok.filter(Boolean).length >= 3 && ok.some(v => !v));
    const path = [true, ...ok, true]; let run = 0; path.forEach(v => { run = v ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(r).length <= 32, stoneRule(r)); assert.ok(TRIG[r.fn]);
  });
});

test('trigonometry bridges: a spiked gap exactly the answer wide; one short gives the rule; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'data').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => [b.l.n, b.t.f]), [[4, 'hip'], [6, 'tinggi'], [8, 'skala']]);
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
  const [h, ti, sk] = bs.map(b => b.t);
  assert.equal(h.o / dataNeed(h), h.p / h.q, 'sin θ = o / h');
  assert.equal(dataNeed(ti) / ti.a, ti.p / ti.q, 'tan θ = t / b');
  assert.equal(dataNeed(sk) * 100, sk.cm * sk.n, 'real length = drawing × n');
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const lay = levelLayout(LEVELS[7]), kinds = new Set(lay.things.map(t => t.k));
  ['stones', 'data', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 13 opens after world 12, its levels one by one', () => {
  let s = blank(); assert.equal(regionStates(s, 3)[2], 'locked');
  for (const w of [10, 11]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(regionStates(s, 3)[2], 'open'); assert.deepEqual(levelStates(s, 12), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 12, n, 3);
  assert.deepEqual(regionStates(s, 3).slice(0, 3), ['done', 'done', 'done']); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  assert.equal(MEADOWS[3].STATIONS.find(x => x.world === 12).kind, 'world');
  const R = roomOf(12); assert.ok(R.STATIONS[0].name.includes('Tingkatan 3') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'snow'));
});
