// Dunia 5 "Takhta Penjaga": eight levels on purple ground, the last world. Every level can be played through with the player's own jump
// (or the spring, drawbridge, number stones the level puts there); every key price has its exact answer on the lever; every balance
// fits the beam and can be solved by taking the same from both sides; the equation stones can be crossed on true equations alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia5.js';
import { WORLDS, hasLevels, levelOf } from '../../src/world/levels/index.js';
import { blank, levelStates, finishLevel, doors, roomOf, clean } from '../../src/learn/dunia.js';
import { PROPS, ZONE_SPEC } from '../../src/world/zones/layout.js';
import { keyCheck, keyPrice, stoneOk, stoneCheck, stoneRule, eqParse, angleCheck, angleNeed } from '../../src/world/zones/rules.js';

const all = k => LEVELS.flatMap(l => { const lay = levelLayout(l); return lay.things.filter(t => t.k === k).map(t => ({ l, t, lay })); });

test('world 5 is the zone map\'s fifth zone, with its ground and skill; every world now has levels', () => {
  assert.ok(hasLevels(4)); assert.equal(WORLDS.filter(w => (w.WORLD.form || 1) === 1).length, ZONE_SPEC.length); assert.equal(WORLDS[4].WORLD, WORLD);
  assert.equal(WORLD.index, 4); assert.equal(WORLD.name, ZONE_SPEC[4].name); assert.equal(WORLD.set, ZONE_SPEC[4].set); assert.equal(WORLD.skill, ZONE_SPEC[4].skill);
  assert.equal(levelOf(4, 2).name, 'Tukang kunci');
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
      if (on('stones', p) || on('angle', p) || (p.kind === 'moat' && on('balance', p.prev))) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('locksmiths: room on the ground, the exact price on the lever, nothing else counts', () => {
  const ks = all('key'); assert.deepEqual(ks.map(r => r.l.n), [2, 5, 8]);
  const prices = ks.map(({ l, t, lay }) => {
    const K = { perTooth: t.perTooth, fee: t.fee, teeth: t.teeth, exact: true }, p = keyPrice(K);
    assert.ok(t.part.kind === 's' && t.part.x1 - t.part.x0 >= 9 * 64, `L${l.n}: room for the shop`);
    assert.ok(p < t.max, `L${l.n}: ${p} on the lever`);
    assert.ok(p !== t.perTooth + t.fee + t.teeth && p !== (t.perTooth * 10 + t.teeth) + t.fee, `L${l.n}: not an added or digit-joined guess`);
    assert.ok(keyCheck(p, K).ok && !keyCheck(p - 1, K).ok && !keyCheck(p + 1, K).ok);
    for (let n = 0; n <= t.max; n++) assert.ok(keyCheck(n, K).text.length <= 56);
    assert.ok(lay.things.every(o => o === t || o.part !== t.part || o.k === 'gem'));
    return p;
  });
  assert.equal(new Set(prices).size, prices.length);
});

test('balances: they fit the beam, a 5-tile moat follows, and taking one from each side in turn solves them', () => {
  const bs = all('balance'); assert.deepEqual(bs.map(r => r.l.n), [4, 7, 8]);
  const xs = bs.map(({ l, t }) => {
    assert.equal(t.X + t.left, t.right, `L${l.n}: it starts level`); assert.ok(t.left >= 1 && t.left <= 3 && t.right <= 8, `L${l.n}: fits the slots`);
    assert.ok(t.part.x1 - t.part.x0 >= 8 * 64); assert.equal(t.part.next.kind, 'moat'); assert.equal((t.part.next.x1 - t.part.next.x0) / 64, 5);
    let L = t.left, R = t.right; while (L) { L--; R--; assert.equal(R - (t.X + L), 0, `L${l.n}: level after each pair`); } assert.equal(R, t.X);
    return t.X;
  });
  assert.equal(new Set(xs).size, xs.length);
});

test('equation stones: one per tile, true equations a jump apart, every wrong one is a common slip, short labels', () => {
  const rows = all('stones').filter(r => r.t.rule.kind === 'sol'); assert.deepEqual(rows.map(r => r.l.n), [3, 8]);
  rows.forEach(({ l, t }) => {
    assert.equal(t.rule.kind, 'sol'); assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    assert.equal(new Set(t.nums).size, t.nums.length); t.nums.forEach(n => assert.ok(eqParse(n) && n.length <= 6, `L${l.n}: ${n}`));
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    assert.ok(ok.filter(Boolean).length >= 2 && ok.filter(x => !x).length >= 2);
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
    t.nums.forEach((n, i) => {
      const v = stoneCheck(n, t.rule), q = eqParse(n); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text);
      if (!ok[i]) assert.ok(Math.abs(q.a * t.rule.x + q.b - q.c) <= 2 || q.c === t.rule.x + q.b + (q.a - 1) || q.c === q.a + t.rule.x, `L${l.n}: ${n} is near (off by a little)`);
    });
    assert.ok(stoneRule(t.rule).length <= 30);
  });
  assert.deepEqual(rows.map(r => r.t.rule.x), [2, 5]);
});

test('angle bridges: a 5-tile river after room for the lever, x a whole multiple of 5°, only the right x lays it flat', () => {
  const rows = all('angle'); assert.deepEqual(rows.map(r => r.l.n), [1, 5, 8]);
  const xs = rows.map(({ l, t }) => {
    const p = t.part, A = { a: t.a, m: t.m }, x = angleNeed(A);
    assert.equal(p.kind, 'river'); assert.equal((p.x1 - p.x0) / 64, 5); assert.ok(5 > JUMP.ledgeGap, `L${l.n}: cannot be jumped`);
    assert.equal(p.prev.h, p.next.h); assert.ok((p.prev.x1 - p.prev.x0) / 64 >= 6, `L${l.n}: room for the lever and switch`);
    assert.ok(Number.isInteger(x) && x % 5 === 0 && x > 0, `L${l.n}: x = ${x}`); assert.ok(t.a > 0 && t.a < 180);
    assert.ok(angleCheck(x, A).ok && !angleCheck(x - 5, A).ok && !angleCheck(x + 5, A).ok && !angleCheck(0, A).ok);
    if (t.m > 1) assert.ok(!angleCheck(180 - t.a, A).ok, `L${l.n}: forgetting to divide fails`);
    return x;
  });
  assert.equal(new Set(xs).size, xs.length);
});

test('levels get harder and level 8 uses every idea of the world', () => {
  const w = LEVELS.map(l => levelLayout(l).w);
  assert.ok(w[7] > w[0] && w[6] > w[1]);
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['key', 'stones', 'balance', 'angle', 'qgate', 'cp'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 5 opens after world 4, its levels one by one, and all eight finish every world', () => {
  let s = blank();
  for (const w of [0, 1, 2, 3]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(doors(s)[4], 'open');
  assert.deepEqual(levelStates(s, 4), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 4, n, 3);
  assert.deepEqual(s.done, [0, 1, 2, 3, 4]); assert.equal(s.reached, 4); assert.deepEqual(doors(s), Array(5).fill('done'));
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
});

test('the room of world 5: its ground, its eight doors, and Peta penuh starts the long map at zone 5', () => {
  const R = roomOf(4), st = R.STATIONS;
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(st.filter(s => s.kind === 'level').every((s, i) => s.name.includes(LEVELS[i].name)));
  assert.equal(st.find(s => s.id === 'penuh').zone, 4);
  R.SEGMENTS.forEach(g => assert.equal(g.set, WORLD.set)); R.PROPS_AT.forEach(p => assert.ok(PROPS[WORLD.set].includes(p.frame)));
});

// KP2027 (Tingkatan 1 Segi tiga dan sisi empat): level 6 has triangle stones, and level 1's gate (by the angle bridge) asks geometry.
test('triangle stones (L6): three angles hold only if they add to 180°; right ones a jump apart, wrong ones 10° off', () => {
  const rows = all('stones').filter(r => r.t.rule.kind === 'tri'); assert.deepEqual(rows.map(r => r.l.n), [6]);
  rows.forEach(({ l, t }) => {
    assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    t.nums.forEach((n, i) => {
      const xs = n.split(',').map(Number), sum = xs.reduce((a, b) => a + b, 0);
      assert.equal(xs.length, 3); assert.equal(ok[i], sum === 180, `L${l.n}: ${n}`); if (!ok[i]) assert.equal(Math.abs(sum - 180), 10, `L${l.n}: ${n} is a near miss`);
      const v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text);
    });
    assert.ok(t.nums.some((n, i) => ok[i] && n.split(',').includes('90')), 'one right-angled triangle');
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1, `L${l.n}: a jump apart`); });
  });
  assert.equal(LEVELS[0].skill, 'GEO.ANGLE', 'level 1 gate asks Garis dan sudut'); assert.ok(levelLayout(LEVELS[0]).things.some(t => t.k === 'angle'));
});
