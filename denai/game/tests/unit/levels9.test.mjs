// Dunia 9 "Landasan Laju" (Fasa B): the fourth Tingkatan 2 world, eight levels on sand, skill Laju dan pecutan. Every level can be played
// through; every speed-stone and acceleration-stone row can be crossed on the right stones alone; each speed bridge is exactly the
// answer wide; world 9 opens after world 8 on the Tingkatan 2 meadow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia9.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, t2States, clean } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, stoneTag, lajuOf, pecutOf, lajuCheck, lajuNeed } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 9 is the fourth Tingkatan 2 world: sand, Laju dan pecutan, no zone on the long map', () => {
  assert.ok(hasLevels(8)); assert.equal(WORLDS[8].WORLD, WORLD);
  assert.equal(WORLD.index, 8); assert.equal(WORLD.form, 2); assert.equal(WORLD.skill, 'SPD.RATE');
  assert.ok(generate('SPD.RATE').length >= 60);
  assert.notDeepEqual(WORLD.acts, WORLDS[5].WORLD.acts, 'not the same grounds as Dunia 6, whose shapes it borrows');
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
    assert.ok(!lay.things.some(t => ['pola'].includes(t.k)), `L${l.n}: no Dunia 6 bridge left`);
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
      if (on('stones', p) || on('laju', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap); assert.equal(p.prev.h, p.next.h); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('speed and acceleration stones: one per tile, crossable on the right stones alone, wrong ones are near misses', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => [r.l.n, r.t.rule.kind]), [[2, 'laju'], [4, 'pecut'], [6, 'laju'], [8, 'pecut']]);
  assert.ok(rows.some(r => r.t.rule.kind === 'pecut' && r.t.rule.a < 0), 'one row is a deceleration');
  rows.forEach(({ l, t }) => {
    const r = t.rule; assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, r));
    t.nums.forEach((n, i) => {   // the truth from the stone alone: d ÷ t, or (v − u) ÷ t
      const got = r.kind === 'laju' ? (([d, h]) => d / h)(lajuOf(n)) : (([u, v, h]) => (v - u) / h)(pecutOf(n)), want = r.kind === 'laju' ? r.v : r.a;
      assert.equal(ok[i], got === want, `L${l.n}: ${n}`); if (!ok[i]) assert.ok(Math.abs(got - want) <= (r.kind === 'laju' ? 20 : 1), `L${l.n}: ${n} is a near miss`);
      const v = stoneCheck(n, r); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 60, v.text);
      assert.ok(stoneTag(n, r).split('\n').every(x => x.length <= 6), stoneTag(n, r));
    });
    assert.ok(ok.filter(Boolean).length >= 3);
    const path = [true, ...ok, true]; let run = 0; path.forEach(v => { run = v ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(r).length <= 32, stoneRule(r));
  });
});

test('speed bridges: a spiked gap exactly the answer wide; one short names the formula; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'laju').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => [b.l.n, b.t.f]), [[5, 'jarak'], [7, 'akhir'], [8, 'jarak']]);
  bs.forEach(({ l, t }) => {
    const need = lajuNeed(t);
    assert.ok(Number.isInteger(need) && need > JUMP.gap && need < t.max, `L${l.n}: ${need}`);
    assert.equal(t.part.kind, 'dry'); assert.equal((t.part.x1 - t.part.x0) / 64, need);
    assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 8 * 64); assert.equal(t.part.prev.h, t.part.next.h);
    assert.ok(!lajuCheck(need - 1, t).ok && /Guna/.test(lajuCheck(need - 1, t).text));
    assert.ok(lajuCheck(need, t).ok && !lajuCheck(need, t).waste); assert.equal(lajuCheck(need + 1, t).waste, 1);
    [need - 1, need, need + 1].forEach(n => assert.ok(lajuCheck(n, t).text.length <= 60, lajuCheck(n, t).text));
  });
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const lay = levelLayout(LEVELS[7]), kinds = new Set(lay.things.map(t => t.k));
  ['stones', 'laju', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 9 opens after world 8, its levels one by one; its room leads back to Tingkatan 2', () => {
  let s = blank(); assert.equal(t2States(s)[3], 'locked');
  for (const w of [5, 6]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(t2States(s)[3], 'locked');
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 7, n, 2);
  assert.equal(t2States(s)[3], 'open'); assert.deepEqual(levelStates(s, 8), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 8, n, 3);
  assert.deepEqual(t2States(s), ['done', 'done', 'done', 'done', 'soon']); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  const R = roomOf(8); assert.ok(R.STATIONS[0].name.includes('Tingkatan 2') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'sand'));
});
