// Dunia 6 "Lembah Pola" (Fasa B): the first Tingkatan 2 world, eight levels on snow, skill Pola dan jujukan. Every level can be played
// through with the player's own jump (or the spring, ledge, sequence stones or pattern bridge it puts there); every stone row can be
// crossed on the terms of its sequence alone; each pattern bridge is exactly the nth term wide; the world's door stands on the
// Tingkatan 2 meadow (not on the long map) and its levels open one by one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia6.js';
import { WORLDS, hasLevels, levelOf } from '../../src/world/levels/index.js';
import { blank, levelStates, finishLevel, doors, roomOf, clean, STATIONS, T2_STATIONS, T2_MEADOW, t2States, T2_FIRST } from '../../src/learn/dunia.js';
import { PROPS, ZONE_SPEC, Y } from '../../src/world/zones/layout.js';
import { stoneOk, stoneCheck, stoneRule, polaCheck, polaNeed, seqIndex } from '../../src/world/zones/rules.js';
import { generate } from '../../src/learn/gen.js';

test('world 6 is the first Tingkatan 2 world: snow, Pola dan jujukan, no zone on the long map', () => {
  assert.ok(hasLevels(5)); assert.equal(WORLDS[5].WORLD, WORLD); assert.equal(T2_FIRST, 5);
  assert.equal(WORLD.index, 5); assert.equal(WORLD.form, 2); assert.equal(WORLD.set, 'snow'); assert.equal(WORLD.skill, 'PAT.SEQ');
  assert.equal(ZONE_SPEC.length, 5, 'the long map keeps its five Tingkatan 1 zones');
  assert.ok(generate('PAT.SEQ').length >= 40, 'the world asks generated sequence questions');
  assert.equal(levelOf(5, 2).name, 'Batu jujukan');
});

test('eight levels, each with a name, a short hint, gems and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1] && ex[0].x < lay.w - 32, `L${l.n}: exit on the last ground`);
    assert.ok(lay.gems >= 3, `L${l.n}: gems`); assert.ok(lay.w / 64 >= 85, `L${l.n}: a long level`);
    lay.things.forEach(t => { assert.ok(t.part, `L${l.n}: ${t.k} on ${t.at}`); if (t.part.kind === 's') assert.ok(t.x >= t.part.x0 && t.x <= t.part.x1, `L${l.n}: ${t.k} inside its part`); });
    lay.parts.forEach(p => assert.ok(WORLD.acts.includes(p.set)));
    assert.equal(lay.things.filter(t => t.secret).length, 1, `L${l.n}: one secret gem`);
  });
  assert.ok(PROPS.snow.length);
});

test('every gap and step can be cleared', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), on = (k, p) => lay.things.find(t => t.k === k && t.part === p);
    lay.parts.forEach((p, i) => {
      if (p.kind === 's') {
        const prev = lay.parts[i - 1], from = prev && prev.kind === 's' ? prev : prev && lay.parts[i - 2];
        if (!from || from.kind !== 's' || p.h - from.h <= JUMP.step) return;
        assert.ok(on('spring', from) && p.h - from.h <= JUMP.springStep, `L${l.n}: step up to ${p.id} needs a spring`);
        return;
      }
      const tiles = (p.x1 - p.x0) / 64;
      if (on('stones', p) || on('pola', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap, `L${l.n}: mover gap ${p.id} (${tiles})`); assert.equal(p.prev.h, p.next.h); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('sequence stones: one per tile, crossable on the terms alone, wrong stones are near misses between two terms', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => r.l.n), [2, 4, 6, 8]);
  const seqs = new Set();
  rows.forEach(({ l, t }) => {
    assert.equal(t.rule.kind, 'seq'); seqs.add(`${t.rule.a},${t.rule.d}`);
    assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length, `L${l.n}: one stone per tile`);
    assert.equal(new Set(t.nums).size, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    ok.forEach((x, i) => { const n = Number(t.nums[i]); assert.equal(x, n >= t.rule.a && (n - t.rule.a) % t.rule.d === 0, `L${l.n}: ${n}`); });
    assert.ok(ok.filter(Boolean).length >= 2 && ok.filter(x => !x).length >= 1, `L${l.n}: right and wrong stones`);
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    t.nums.forEach((n, i) => {
      const v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text);
      if (ok[i]) assert.ok(v.text.includes(`ke-${seqIndex(n, t.rule)}`));
      else assert.ok(Number(n) > t.rule.a && Number(n) < t.rule.a + 6 * t.rule.d, `L${l.n}: ${n} sits between two terms`);
    });
    assert.ok(stoneRule(t.rule).length <= 36);
  });
  assert.equal(seqs.size, 4, 'a new sequence on every row');
});

test('pattern bridges: a spiked gap exactly the nth term wide, n past the three shown, only the exact count is clean', () => {
  const ps = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'pola').map(t => ({ l, t })));
  assert.deepEqual(ps.map(p => p.l.n), [5, 7, 8]);
  ps.forEach(({ l, t }) => {
    const P = { a: t.a, d: t.d, n: t.nth }, need = polaNeed(P);
    assert.equal(need, t.a + (t.nth - 1) * t.d);
    assert.ok(t.nth >= 4, `L${l.n}: not one of the bridges on the sign`);
    assert.equal(t.part.kind, 'dry'); assert.equal((t.part.x1 - t.part.x0) / 64, need, `L${l.n}: the gap is ${need} tiles`);
    assert.ok(need > JUMP.gap && need < t.max); assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 8 * 64, `L${l.n}: room before the gap`);
    assert.equal(t.part.prev.h, t.part.next.h);
    assert.ok(!polaCheck(need - 1, P).ok); assert.ok(polaCheck(need, P).ok && !polaCheck(need, P).waste); assert.equal(polaCheck(need + 2, P).waste, 2);
    [need - 1, need, need + 1].forEach(n => assert.ok(polaCheck(n, P).text.length <= 60, polaCheck(n, P).text));
  });
  assert.ok(ps.some(({ t }) => t.nth >= 5), 'one bridge is further than the next term');
});

test('level 8 uses every idea of the world and ends at the boss', () => {
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['stones', 'pola', 'qgate', 'cp', 'bos'].forEach(k => assert.ok(kinds.has(k), k));
});

test('the Tingkatan 2 meadow: a door on the first meadow, five T2 worlds, all built, back to Tingkatan 1', () => {
  const door = STATIONS.find(s => s.kind === 'region'); assert.equal(door.region, 2);
  const xs = STATIONS.map(s => s.x); xs.slice(1).forEach((x, i) => assert.ok(x - xs[i] >= 200, 'stations spaced'));
  assert.equal(T2_STATIONS[0].kind, 'back');
  assert.deepEqual(T2_STATIONS.slice(1, 6).map(s => s.world), [5, 6, 7, 8, 9]);
  assert.deepEqual(T2_STATIONS.slice(1).map(s => s.kind), ['world', 'world', 'world', 'world', 'world', 'region']);
  assert.equal(T2_STATIONS[1].name, WORLD.name);
  assert.equal(T2_MEADOW.stationAt(T2_STATIONS[1].x).id, 'w5');
});

test('progress: world 6 is open from the start (a Tingkatan 2 pupil need not finish Tingkatan 1), its levels one by one', () => {
  let s = blank();
  assert.deepEqual(t2States(s), ['open', 'locked', 'locked', 'locked', 'locked']);
  assert.deepEqual(levelStates(s, 5), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 5, n, 3);
  assert.deepEqual(t2States(s).slice(0, 2), ['done', 'open'], 'world 6 done opens world 7');
  assert.deepEqual(s.done, [], 'the Tingkatan 1 doors are not touched'); assert.deepEqual(doors(s), doors(blank()));
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv, 'the save keeps world 6');
  assert.deepEqual(clean({ v: 1, lv: { 15: { 1: 3 } } }).lv, {}, 'a world without levels is dropped');
});

test('the room of world 6: snow ground, eight doors, back to Tingkatan 2, no long map', () => {
  const R = roomOf(5), st = R.STATIONS;
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(!st.some(s => s.id === 'penuh'));
  assert.equal(st[0].kind, 'back'); assert.ok(st[0].name.includes('Tingkatan 2'));
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'snow')); R.PROPS_AT.forEach(p => assert.ok(PROPS.snow.includes(p.frame)));
});
