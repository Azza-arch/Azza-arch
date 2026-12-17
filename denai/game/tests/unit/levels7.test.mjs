// Dunia 7 "Bengkel Algebra" (Fasa B): the second Tingkatan 2 world, eight levels on dirt, skill Pemfaktoran dan rumus algebra. Every level
// can be played through; every factor-stone row can be crossed on the factorisations alone (several common factors hold); each formula
// bridge is exactly the unknown wide; world 7 opens after world 6 on the Tingkatan 2 meadow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia7.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, t2States, clean } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, exprVal, rumusCheck, rumusNeed, RUMUS } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 7 is the second Tingkatan 2 world: dirt, Pemfaktoran dan rumus, no zone on the long map', () => {
  assert.ok(hasLevels(6)); assert.equal(WORLDS[6].WORLD, WORLD);
  assert.equal(WORLD.index, 6); assert.equal(WORLD.form, 2); assert.equal(WORLD.skill, 'ALG.FACT');
  assert.ok(generate('ALG.FACT').length >= 40);
  assert.notDeepEqual(WORLD.acts, WORLDS[1].WORLD.acts, 'not the same grounds as Dunia 2, whose shapes it borrows');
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
      if (on('stones', p) || on('rumus', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap); assert.equal(p.prev.h, p.next.h); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('factor stones: one per tile, crossable on the factorisations alone, several common factors hold, wrong ones are near misses', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => r.l.n), [2, 4, 6, 8]);
  rows.forEach(({ l, t }) => {
    assert.equal(t.rule.kind, 'fac'); assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const e = x => exprVal(t.rule.e, x), ok = t.nums.map(n => stoneOk(n, t.rule));
    t.nums.forEach((n, i) => {   // a stone holds exactly when it is k(…) with k > 1 and its value equals the sign's at every x
      const k = Number(String(n).match(/^(\d+)\(/)[1]), same = [0, 1, 2, 5].every(x => exprVal(n, x) === e(x));
      assert.equal(ok[i], k > 1 && same, `L${l.n}: ${n}`); assert.ok(String(n).length <= 9);
      const v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text);
      if (!ok[i]) assert.ok(exprVal(n, 1) - exprVal(n, 0) === e(1) - e(0) || exprVal(n, 0) === e(0) || e(0) % k === 0, `L${l.n}: ${n} is a near miss`);
    });
    assert.ok(new Set(t.nums.filter((n, i) => ok[i]).map(n => n.match(/^\d+/)[0])).size >= 2, `L${l.n}: two different common factors hold`);
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(t.rule).length <= 30);
  });
});

test('formula bridges: a spiked gap exactly the unknown wide; one short says the formula does not balance; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'rumus').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => b.l.n), [5, 7, 8]); assert.deepEqual(bs.map(b => b.t.f), ['segi', 'v', 'luas'], 'three different formulae');
  bs.forEach(({ l, t }) => {
    const need = rumusNeed(t), F = RUMUS[t.f];
    assert.ok(Number.isInteger(need) && need > JUMP.gap && need < t.max, `L${l.n}: ${need}`);
    assert.equal(F.calc(t, need), F.lhs(t), `L${l.n}: the unknown put back gives the formula's own value`);
    assert.equal(t.part.kind, 'dry'); assert.equal((t.part.x1 - t.part.x0) / 64, need);
    assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 8 * 64); assert.equal(t.part.prev.h, t.part.next.h);
    assert.ok(!rumusCheck(need - 1, t).ok && /bukan/.test(rumusCheck(need - 1, t).text));
    assert.ok(rumusCheck(need, t).ok && !rumusCheck(need, t).waste); assert.equal(rumusCheck(need + 1, t).waste, 1);
    [need - 1, need, need + 1].forEach(n => assert.ok(rumusCheck(n, t).text.length <= 60, rumusCheck(n, t).text));
  });
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['stones', 'rumus', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 7 opens after world 6, its levels one by one; its room leads back to Tingkatan 2', () => {
  let s = blank(); assert.equal(t2States(s)[1], 'locked');
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 5, n, 2);
  assert.equal(t2States(s)[1], 'open'); assert.deepEqual(levelStates(s, 6), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 6, n, 3);
  assert.deepEqual(t2States(s).slice(0, 3), ['done', 'done', 'open']); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  const R = roomOf(6); assert.ok(R.STATIONS[0].name.includes('Tingkatan 2') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'dirt'));
});
