// Dunia 8 "Bukit Graf" (Fasa B): the third Tingkatan 2 world, eight levels on grass, skill Koordinat, graf dan kecerunan. Every level can
// be played through; every point-stone and gradient-stone row can be crossed on the right points alone; each distance bridge is exactly
// AB wide; world 8 opens after world 7 on the Tingkatan 2 meadow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia8.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, t2States, clean } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, ptOf, jarakCheck, jarakNeed } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 8 is the third Tingkatan 2 world: grass, Koordinat dan graf, no zone on the long map', () => {
  assert.ok(hasLevels(7)); assert.equal(WORLDS[7].WORLD, WORLD);
  assert.equal(WORLD.index, 7); assert.equal(WORLD.form, 2); assert.equal(WORLD.skill, 'GRA.LINE');
  assert.ok(generate('GRA.LINE').length >= 60);
  assert.notDeepEqual(WORLD.acts, WORLDS[0].WORLD.acts, 'not the same grounds as Dunia 1, whose shapes it borrows');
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
    assert.ok(!lay.things.some(t => ['rumah', 'rope', 'gauge', 'lift', 'frac'].includes(t.k)), `L${l.n}: no Dunia 1 machine left`);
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
      if (on('stones', p) || on('jarak', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap); assert.equal(p.prev.h, p.next.h); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('point and gradient stones: one per tile, crossable on the right points alone, wrong ones are near misses', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => [r.l.n, r.t.rule.kind]), [[2, 'line'], [3, 'grad'], [7, 'line'], [8, 'grad']]);
  rows.forEach(({ l, t }) => {
    const r = t.rule; assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, r));
    t.nums.forEach((n, i) => {   // the truth from the point alone: on the line, or (y − ay) = m(x − ax) with x ≠ ax
      const [x, y] = ptOf(n), truth = r.kind === 'line' ? y === r.m * x + r.c : x !== r.ax && (y - r.ay) / (x - r.ax) === r.m;
      assert.equal(ok[i], truth, `L${l.n}: ${n}`); assert.ok(String(n).length <= 7);
      const v = stoneCheck(n, r); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 60, v.text);
      if (!ok[i]) assert.ok(r.kind === 'line' ? Math.abs(y - (r.m * x + r.c)) <= 2 : x !== r.ax, `L${l.n}: ${n} is a near miss`);
    });
    assert.ok(ok.filter(Boolean).length >= 3);
    const path = [true, ...ok, true]; let run = 0; path.forEach(v => { run = v ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(r).length <= 32, stoneRule(r));
  });
});

test('distance bridges: a spiked gap exactly AB wide; one short gives the formula; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'jarak').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => b.l.n), [4, 6, 8]);
  assert.equal(new Set(bs.map(({ t }) => `${t.ax},${t.ay},${t.bx},${t.by}`)).size, 3, 'three different pairs of points');
  bs.forEach(({ l, t }) => {
    const need = jarakNeed(t);
    assert.ok(Number.isInteger(need) && need > JUMP.gap && need < t.max, `L${l.n}: ${need}`);
    assert.ok(t.bx !== t.ax && t.by !== t.ay, 'a slanted AB, not a straight count');
    assert.equal(t.part.kind, 'dry'); assert.equal((t.part.x1 - t.part.x0) / 64, need);
    assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 8 * 64); assert.equal(t.part.prev.h, t.part.next.h);
    assert.ok(!jarakCheck(need - 1, t).ok && /√/.test(jarakCheck(need - 1, t).text));
    assert.ok(jarakCheck(need, t).ok && !jarakCheck(need, t).waste); assert.equal(jarakCheck(need + 1, t).waste, 1);
    [need - 1, need, need + 1].forEach(n => assert.ok(jarakCheck(n, t).text.length <= 60, jarakCheck(n, t).text));
  });
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const lay = levelLayout(LEVELS[7]), kinds = new Set(lay.things.map(t => t.k));
  ['stones', 'jarak', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 8 opens after world 7, its levels one by one; its room leads back to Tingkatan 2', () => {
  let s = blank(); assert.equal(t2States(s)[2], 'locked');
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 5, n, 2);
  assert.equal(t2States(s)[2], 'locked');
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 6, n, 2);
  assert.equal(t2States(s)[2], 'open'); assert.deepEqual(levelStates(s, 7), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 7, n, 3);
  assert.deepEqual(t2States(s), ['done', 'done', 'done', 'open', 'locked']); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  const R = roomOf(7); assert.ok(R.STATIONS[0].name.includes('Tingkatan 2') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'grass'));
});
