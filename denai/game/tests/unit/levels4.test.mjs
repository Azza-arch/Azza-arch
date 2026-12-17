// Dunia 4 "Pasar Lama": eight levels on sand. Every level can be played through with the player's own jump (or the spring, ledge,
// plank bridge, number stones the level puts there); every scale map needs exactly as many planks as its gap is wide; every coin
// stall has a whole answer on its lever; the ratio stones can be crossed on equivalent ratios alone; world 4 opens after world 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia4.js';
import { WORLDS, hasLevels, levelOf } from '../../src/world/levels/index.js';
import { blank, levelStates, finishLevel, doors, roomOf, clean } from '../../src/learn/dunia.js';
import { PROPS, ZONE_SPEC } from '../../src/world/zones/layout.js';
import { skalaCheck, skalaNeed, tradeCheck, tradeNeed, stoneOk, stoneCheck, stoneRule } from '../../src/world/zones/rules.js';

const all = k => LEVELS.flatMap(l => { const lay = levelLayout(l); return lay.things.filter(t => t.k === k).map(t => ({ l, t, lay })); });

test('world 4 is the zone map\'s fourth zone, with its ground and skill', () => {
  assert.ok(hasLevels(3)); assert.equal(WORLDS[3].WORLD, WORLD);
  assert.equal(WORLD.index, 3); assert.equal(WORLD.name, ZONE_SPEC[3].name); assert.equal(WORLD.set, ZONE_SPEC[3].set); assert.equal(WORLD.skill, ZONE_SPEC[3].skill);
  assert.equal(levelOf(3, 4).name, 'Kedai tukar');
});

test('eight levels, each with a name, a short hint, gems and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1] && ex[0].x < lay.w - 32, `L${l.n}: exit on the last ground`);
    assert.ok(lay.gems >= 3, `L${l.n}: gems`);
    lay.things.forEach(t => { assert.ok(t.part, `L${l.n}: ${t.k} on ${t.at}`); if (t.part.kind === 's') assert.ok(t.x >= t.part.x0 && t.x <= t.part.x1, `L${l.n}: ${t.k} inside its part`); });
    lay.parts.forEach(p => assert.equal(p.set, WORLD.set));
  });
  assert.ok(PROPS[WORLD.set].length);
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
      if (on('stones', p) || on('scale', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('scale maps: the gap is as many tiles as the planks it needs, too wide to jump, with room for the signs and lever', () => {
  const sc = all('scale'); assert.deepEqual(sc.map(r => r.l.n), [2, 6, 8]);
  const needs = sc.map(({ l, t }) => {
    const S = { mapCm: t.mapCm, mPerCm: t.mPerCm, plankM: t.plankM }, need = skalaNeed(S), tiles = (t.part.x1 - t.part.x0) / 64;
    assert.equal(t.part.kind, 'dry'); assert.ok(Number.isInteger(need) && need === tiles, `L${l.n}: ${need} planks for ${tiles} tiles`);
    assert.ok(tiles > JUMP.gap, `L${l.n}: the bridge is needed`); assert.ok(need < t.max, `L${l.n}: the answer is on the lever, with more past it`);
    assert.ok(t.part.prev.kind === 's' && t.part.prev.x1 - t.part.prev.x0 >= 8 * 64, `L${l.n}: room for signs, lever and switch`);
    assert.ok(skalaCheck(need, S).ok && !skalaCheck(need, S).waste && !skalaCheck(need - 1, S).ok && skalaCheck(need + 1, S).waste === 1);
    for (let n = 1; n <= t.max; n++) assert.ok(skalaCheck(n, S).text.length <= 56, skalaCheck(n, S).text);
    return need;
  });
  assert.ok(sc[1].t.plankM > 1, 'one map uses longer planks (divide as well as multiply)');
  assert.equal(new Set(needs).size, needs.length);
});

test('coin stalls: room on the ground, a whole silver amount on the lever, only the exact amount pays the toll', () => {
  const tr = all('trade'); assert.deepEqual(tr.map(r => r.l.n), [4, 7, 8]);
  const needs = tr.map(({ l, t, lay }) => {
    const T = { rate: t.rate, want: t.want }, need = tradeNeed(T), [p, q] = t.rate;
    assert.equal(t.part.kind, 's'); assert.ok(t.part.x1 - t.part.x0 >= 10 * 64, `L${l.n}: room for the stall`);
    assert.ok(Number.isInteger(need) && need > 0 && need < t.max, `L${l.n}: ${need} silver on the lever`);
    assert.ok(Number.isInteger(t.want / q), `L${l.n}: the toll is a whole number of trades`);
    assert.ok(need !== t.want && need !== t.want + p - q, `L${l.n}: not the toll number itself or an added guess`);
    assert.ok(tradeCheck(need, T).ok && !tradeCheck(need - 1, T).ok && !tradeCheck(need + 1, T).ok && !tradeCheck(need + p, T).ok);
    for (let n = 0; n <= t.max; n++) assert.ok(tradeCheck(n, T).text.length <= 56, tradeCheck(n, T).text);
    assert.ok(lay.things.every(o => o === t || o.part !== t.part || o.k === 'gem'), `L${l.n}: nothing else on the stall ground`);
    return need;
  });
  assert.equal(new Set(needs).size, needs.length);
  assert.ok(tr.some(({ t }) => t.rate[1] > 1), 'one rate gives more than one gold coin per trade');
});

test('ratio stones: one per tile, equivalent ratios a jump apart, near misses for the rest, short labels', () => {
  const rows = all('stones').filter(r => r.t.rule.kind === 'eq'); assert.deepEqual(rows.map(r => r.l.n), [3, 8]);
  rows.forEach(({ l, t }) => {
    assert.equal(t.rule.kind, 'eq'); assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    assert.equal(new Set(t.nums).size, t.nums.length); t.nums.forEach(n => assert.ok(/^\d+:\d+$/.test(n) && n.length <= 5, `L${l.n}: ${n}`));
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    assert.ok(ok.filter(Boolean).length >= 2 && ok.filter(x => !x).length >= 2);
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    t.nums.forEach((n, i) => {
      const [p, q] = n.split(':').map(Number), v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text);
      if (ok[i]) assert.ok(Number.isInteger(p / t.rule.a) && p / t.rule.a > 1, `L${l.n}: ${n} is a whole multiple`);
      else assert.ok(p % t.rule.a === 0 || q % t.rule.b === 0 || (p === t.rule.b && q === t.rule.a) || q - p === t.rule.b - t.rule.a, `L${l.n}: ${n} is a near miss`);
    });
    assert.ok(stoneRule(t.rule).length <= 30);
  });
});

test('levels get harder and level 8 uses every idea of the world', () => {
  const w = LEVELS.map(l => levelLayout(l).w);
  assert.ok(w[7] > w[0] && w[6] > w[1]);
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['scale', 'stones', 'trade', 'qgate', 'cp'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 4 opens after world 3, its levels one by one, all eight open door 5', () => {
  let s = blank();
  for (const w of [0, 1, 2]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(doors(s)[3], 'open'); assert.equal(doors(s)[4], 'locked');
  assert.deepEqual(levelStates(s, 3), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 3, n, 3);
  assert.ok(s.done.includes(3)); assert.equal(doors(s)[4], 'open');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
});

test('the room of world 4: its ground, its eight doors, and Peta penuh starts the long map at zone 4', () => {
  const R = roomOf(3), st = R.STATIONS;
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(st.filter(s => s.kind === 'level').every((s, i) => s.name.includes(LEVELS[i].name)));
  assert.equal(st.find(s => s.id === 'penuh').zone, 3);
  R.SEGMENTS.forEach(g => assert.equal(g.set, WORLD.set)); R.PROPS_AT.forEach(p => assert.ok(PROPS[WORLD.set].includes(p.frame)));
});

// KP2027 (Tingkatan 1 Pengendalian data): level 5 has pie-chart stones, and level 7's gate asks a data-handling question.
test('pie-chart stones (L5): k pupils of n make a sector of k/n × 360°; right ones a jump apart, wrong ones a few degrees off', () => {
  const rows = all('stones').filter(r => r.t.rule.kind === 'pai'); assert.deepEqual(rows.map(r => r.l.n), [5]);
  rows.forEach(({ l, t }) => {
    assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    t.nums.forEach((n, i) => {
      const [k, a] = n.split('>').map(Number), want = k / t.rule.n * 360;
      assert.equal(ok[i], want === a, `L${l.n}: ${n}`); if (!ok[i]) assert.ok(Math.abs(want - a) <= 15, `L${l.n}: ${n} is a near miss`);
      const v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56 && /360°/.test(v.text), v.text);
    });
    assert.ok(ok.filter(Boolean).length >= 3);
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
  });
  assert.equal(LEVELS[6].skill, 'DAT.HANDLE', 'level 7 gate asks Pengendalian data'); assert.ok(levelLayout(LEVELS[6]).things.some(t => t.k === 'qgate'));
});
