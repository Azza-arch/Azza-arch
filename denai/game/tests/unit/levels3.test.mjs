// Dunia 3 "Kanopi": eight levels on stone (ground by act). Every level can be played through with the player's own jump (or the spring, ledge,
// number stones or swinging platforms the level puts there); every stone row can be crossed on its right stones alone and its sign's
// rule is the only one that works; the clocks have their GSTK in range; world 3 opens after world 2 and its levels open one by one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia3.js';
import { WORLDS, hasLevels, levelOf } from '../../src/world/levels/index.js';
import { blank, levelStates, finishLevel, doors, roomOf, clean } from '../../src/learn/dunia.js';
import { PROPS, ZONE_SPEC, Y } from '../../src/world/zones/layout.js';
import { kstkCheck, gcd, lcm, stoneOk, stoneCheck, stoneRule } from '../../src/world/zones/rules.js';

test('world 3 is the zone map\'s third zone, with its ground and skill', () => {
  assert.ok(hasLevels(2)); assert.equal(WORLDS[2].WORLD, WORLD);
  assert.equal(WORLD.index, 2); assert.equal(WORLD.name, ZONE_SPEC[2].name); assert.equal(WORLD.set, ZONE_SPEC[2].set); assert.equal(WORLD.skill, ZONE_SPEC[2].skill);
  assert.equal(levelOf(2, 4).name, 'Batu faktor');
});

test('eight levels, each with a name, a short hint, gems and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1] && ex[0].x < lay.w - 32, `L${l.n}: exit on the last ground`);
    assert.ok(lay.gems >= 3, `L${l.n}: gems`);
    lay.things.forEach(t => { assert.ok(t.part, `L${l.n}: ${t.k} on ${t.at}`); if (t.part.kind === 's') assert.ok(t.x >= t.part.x0 && t.x <= t.part.x1, `L${l.n}: ${t.k} inside its part`); });
    lay.parts.forEach(p => assert.ok(WORLD.acts.includes(p.set)));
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
      if (on('stones', p) || on('kstk', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: banks of one height at ${p.id}`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap, `L${l.n}: mover gap ${p.id} (${tiles})`); assert.equal(p.prev.h, p.next.h, `L${l.n}: ${p.id} banks level for the mover`); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('number stones: one per tile, crossable on the right stones alone, and the sign\'s rule is the one that matters', () => {
  const rows = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'stones').map(t => ({ l, t })));
  assert.deepEqual(rows.map(r => r.l.n), [2, 4, 6, 8]);
  assert.deepEqual(rows.map(r => r.t.rule.kind), ['cm', 'cf', 'cm', 'cf'], 'multiples and factors take turns');
  rows.forEach(({ l, t }) => {
    assert.equal(t.part.kind, 'river'); assert.equal((t.part.x1 - t.part.x0) / 64, t.nums.length, `L${l.n}: one stone per tile`);
    assert.equal(new Set(t.nums).size, t.nums.length);
    const ok = t.nums.map(n => stoneOk(n, t.rule));
    assert.ok(ok.filter(Boolean).length >= 2 && ok.filter(x => !x).length >= 2, `L${l.n}: at least two right and two wrong stones`);
    // from the bank, over the stones, to the far bank, landing only on right stones: never more than one wrong stone in a row
    const path = [true, ...ok, true]; let run = 0; path.forEach(x => { run = x ? 0 : run + 1; assert.ok(run <= 1 && run <= JUMP.gap, `L${l.n}: a jump apart`); });
    // every wrong stone fits one of the two numbers but not both, so the child has to check both
    t.nums.forEach((n, i) => { const v = stoneCheck(n, t.rule); assert.equal(v.ok, ok[i]); assert.ok(v.text.length <= 56, v.text); if (!ok[i]) assert.ok(t.rule.kind === 'cm' ? n % t.rule.a === 0 || n % t.rule.b === 0 : t.rule.a % n === 0 || t.rule.b % n === 0, `L${l.n}: ${n} is a near miss`); });
    assert.ok(stoneRule(t.rule).length <= 30);
  });
});

test('swinging platforms: a 6-tile chasm, the GSTK on the clock, both down together only at a common multiple', () => {
  const ks = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'kstk').map(t => ({ l, t })));
  assert.deepEqual(ks.map(s => s.l.n), [5, 7, 8]);
  const bests = ks.map(({ l, t }) => {
    assert.equal(t.part.kind, 'chasm'); assert.equal((t.part.x1 - t.part.x0) / 64, 6); assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 6 * 64);
    const best = lcm(t.a, t.b); assert.ok(best <= t.max && best <= 24); assert.ok(gcd(t.a, t.b) >= 2);
    assert.ok(kstkCheck(best, t).best); assert.ok(!kstkCheck(best - 1, t).ok);
    for (let ms = 0; ms < best * 3000; ms += 100) if (ms % (t.a * 1000) < 2000 && ms % (t.b * 1000) < 2000) assert.ok(ms % (best * 1000) < 2000, `L${l.n}: ${ms} ms`);
    return best;
  });
  assert.equal(new Set(bests).size, bests.length);
});

test('ladders reach a ledge with a gem on it, beside the main way (never needed to go on)', () => {
  const ls = LEVELS.flatMap(l => { const lay = levelLayout(l); return lay.things.filter(t => t.k === 'ladder').map(t => ({ l, t, lay })); });
  assert.deepEqual(ls.map(r => r.l.n), [1, 7]);
  ls.forEach(({ l, t, lay }) => {
    assert.ok(t.h - t.part.h >= 2 && t.h <= 6, `L${l.n}: a real climb`);
    assert.ok(t.x + 32 + 3 * 64 <= t.part.x1, `L${l.n}: the ledge is over its own ground`);
    assert.ok(lay.things.some(g => g.k === 'gem' && g.part === t.part && g.x > t.x + 32 && g.x < t.x + 224 && Math.abs(g.gy - g.dy - (Y(t.h) - 60)) < 2), `L${l.n}: a gem on the ledge`);
  });
});

test('levels get harder and level 8 uses every idea of the world', () => {
  const w = LEVELS.map(l => levelLayout(l).w);
  assert.ok(w[7] > w[0] && w[6] > w[1]);
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['stones', 'kstk', 'qgate', 'cp'].forEach(k => assert.ok(kinds.has(k), k));
});

test('progress: world 3 opens after world 2, its levels one by one, all eight open door 4', () => {
  let s = blank();
  for (const w of [0, 1]) for (let n = 1; n <= 8; n++) s = finishLevel(s, w, n, 2);
  assert.equal(doors(s)[2], 'open'); assert.equal(doors(s)[3], 'locked');
  assert.deepEqual(levelStates(s, 2), ['open', ...Array(7).fill('locked')]);
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 2, n, 3);
  assert.ok(s.done.includes(2)); assert.equal(doors(s)[3], 'open');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
});

test('the room of world 3: its ground, its eight doors, and Peta penuh starts the long map at zone 3', () => {
  const R = roomOf(2), st = R.STATIONS;
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(st.filter(s => s.kind === 'level').every((s, i) => s.name.includes(LEVELS[i].name)));
  assert.equal(st.find(s => s.id === 'penuh').zone, 2);
  R.SEGMENTS.forEach(g => assert.equal(g.set, WORLD.set)); R.PROPS_AT.forEach(p => assert.ok(PROPS[WORLD.set].includes(p.frame)));
});

test('long levels (Dec 2026): 85+ tiles, foes to stomp, gem blocks, and one red secret gem standing on a high ledge', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), th = lay.things, tiles = lay.w / 64;
    assert.ok(tiles >= 85, `L${l.n}: ${tiles} tiles`);
    assert.ok(th.filter(t => ['walker', 'fly', 'stalker', 'caster'].includes(t.k)).length >= 3, `L${l.n}: foes`);
    assert.ok(th.some(t => t.k === 'gblock'), `L${l.n}: a gem block`);
    assert.ok(th.some(t => t.k === 'fly' && t.kind === 'bee'), `L${l.n}: a canopy bee`);
    th.filter(t => t.k === 'walker' || t.k === 'fly').forEach(t => assert.ok(t.dx >= 0 && t.dx2 > t.dx && t.dx2 <= t.part.x1 - t.part.x0 + (t.k === 'fly' ? 64 : 0), `L${l.n}: ${t.k} at ${t.at} stays on its part`));
    const sec = th.filter(t => t.secret); assert.equal(sec.length, 1, `L${l.n}: one secret`);
    const g = sec[0], gx = g.x, gy = g.gy - g.dy;
    assert.ok(th.find(t => t.k === 'ledge' && gx >= t.x && gx <= t.x + 64 * (t.n || 1) && gy < Y(t.h) - 30 && gy > Y(t.h) - 90), `L${l.n}: the secret gem stands on a ledge`);
  });
});
