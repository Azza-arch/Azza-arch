// Dunia 11 "Gua Indeks" (Fasa D): the first Tingkatan 3 world, eight levels in a stone cave, skill Indeks dan bentuk piawai. Every
// level can be played through; every index-stone row can be crossed on the right stones alone; each index bridge is exactly the
// answer wide; the Tingkatan 3 meadow opens from the end of the Tingkatan 2 meadow and world 11 is its first door.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia11.js';
import { WORLDS, hasLevels } from '../../src/world/levels/index.js';
import { blank, finishLevel, levelStates, roomOf, regionStates, clean, MEADOWS, REGIONS, T2_STATIONS } from '../../src/learn/dunia.js';
import { PROPS } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, stoneTag, idxOf, dataCheck, dataNeed, dataSign } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 11 is the first Tingkatan 3 world: stone cave, Indeks dan bentuk piawai, no zone on the long map', () => {
  assert.ok(hasLevels(10)); assert.equal(WORLDS[10].WORLD, WORLD);
  assert.equal(WORLD.index, 10); assert.equal(WORLD.form, 3); assert.equal(WORLD.skill, 'IDX.LAW');
  assert.ok(generate('IDX.LAW').length >= 80);
  assert.notDeepEqual(WORLD.acts, WORLDS[9].WORLD.acts, 'not the same grounds as Dunia 10, whose shapes it borrows');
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

test('index stones: one per tile, crossable on the right stones alone, wrong ones use the wrong law or are near', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => [r.l.n, r.t.rule.kind]), [[2, 'idx'], [4, 'idx'], [6, 'idx'], [8, 'idx']]);
  rows.forEach(({ l, t }) => {
    const r = t.rule; assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, r));
    t.nums.forEach((n, i) => {
      const I = idxOf(n), truth = I.op === '*' ? I.m + I.n : I.op === '/' ? I.m - I.n : I.m * I.n;
      assert.equal(ok[i], truth === r.p, `L${l.n}: ${n}`);
      if (!ok[i]) assert.ok(I.m + I.n === r.p || I.m * I.n === r.p || I.m - I.n === r.p || Math.abs(truth - r.p) <= 3 || I.op === '^', `L${l.n}: ${n} is a near miss`);
      const v = stoneCheck(n, r); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 60, v.text);
      stoneTag(n, r).split('\n').forEach(x => assert.ok(x.length <= 7, `L${l.n}: tag "${x}" fits a stone`));
    });
    assert.ok(ok.filter(Boolean).length >= 2 && ok.some(v => !v));
    const path = [true, ...ok, true]; let run = 0; path.forEach(v => { run = v ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    assert.ok(stoneRule(r).length <= 32, stoneRule(r));
  });
  assert.ok(rows.some(({ t }) => t.nums.some(n => idxOf(n).op === '/')) && rows.some(({ t }) => t.nums.some(n => idxOf(n).op === '^')), 'all three laws appear');
});

test('index bridges: a spiked gap exactly the answer wide; one short gives the rule; exact is clean', () => {
  const bs = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'data').map(t => ({ l, t })));
  assert.deepEqual(bs.map(b => [b.l.n, b.t.f]), [[5, 'kuasa'], [7, 'hukum'], [8, 'piawai']]);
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
  const [k, h, p] = bs.map(b => b.t);
  assert.equal(k.b ** dataNeed(k), k.v, 'bⁿ = v');
  assert.equal(h.m + h.n - h.q, dataNeed(h));
  assert.equal(3.6 * 10 ** dataNeed(p), p.v, 'standard form');
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const lay = levelLayout(LEVELS[7]), kinds = new Set(lay.things.map(t => t.k));
  ['stones', 'data', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('Tingkatan 3 meadow: its door ends the Tingkatan 2 meadow; world 11 open first, worlds 14 and 15 coming soon', () => {
  const door = T2_STATIONS[T2_STATIONS.length - 1];
  assert.equal(door.kind, 'region'); assert.equal(door.region, 3); assert.equal(door.name, 'Tingkatan 3');
  const M = MEADOWS[3], st = M.STATIONS;
  assert.equal(st[0].kind, 'back'); assert.ok(st[0].name.includes('Tingkatan 2'));
  assert.deepEqual(st.slice(1).map(s => s.world), [10, 11, 12, 13, 14]);
  assert.deepEqual(st.slice(1).map(s => s.kind), ['world', 'world', 'world', 'soon', 'soon']);
  assert.equal(st[1].name, WORLD.name); assert.equal(REGIONS[3].plan.length, 5);
  assert.ok(!st.some(s => s.kind === 'region'), 'no Tingkatan 4 door yet');
  assert.deepEqual(regionStates(blank(), 3), ['open', 'locked', 'locked', 'soon', 'soon']);
});

test('progress: world 11 levels one by one, saved and cleaned (two-digit world keys kept)', () => {
  let s = blank(); assert.deepEqual(levelStates(s, 10), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 10, n, 3);
  assert.equal(regionStates(s, 3)[0], 'done'); assert.deepEqual(s.done, []);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
  assert.deepEqual(clean({ ...s, lv: { ...s.lv, 99: { 1: 3 } } }).lv, s.lv, 'an unknown world is dropped');
  const R = roomOf(10); assert.ok(R.STATIONS[0].name.includes('Tingkatan 3') && !R.STATIONS.some(x => x.id === 'penuh'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'stone'));
});
