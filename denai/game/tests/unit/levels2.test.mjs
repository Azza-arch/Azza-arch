// Dunia 2 "Gaung Kayu": eight levels on dirt. Every level can be played through with the player's own jump (or the crate, spring,
// ledge, plank bridge or swinging platforms the level puts there), its saws and clocks have a right answer within their lever's range,
// and the progress rules open its levels one by one once world 1 is done.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, JUMP } from '../../src/world/levels/dunia2.js';
import { WORLDS, hasLevels, levelOf } from '../../src/world/levels/index.js';
import { blank, levelStates, finishLevel, doors, roomOf, clean } from '../../src/learn/dunia.js';
import { PROPS, ZONE_SPEC, Y } from '../../src/world/zones/layout.js';
import { sawCut, kstkCheck, gcd, lcm, sawLine } from '../../src/world/zones/rules.js';

test('world 2 is the zone map\'s second zone, on dirt, with the factors and multiples skill', () => {
  assert.ok(WORLDS.length >= 2); assert.ok(hasLevels(1)); assert.ok(!hasLevels(WORLDS.length)); assert.equal(WORLDS[1].WORLD, WORLD);
  assert.equal(WORLD.index, 1); assert.equal(WORLD.name, ZONE_SPEC[1].name); assert.equal(WORLD.set, ZONE_SPEC[1].set); assert.equal(WORLD.skill, ZONE_SPEC[1].skill);
  assert.equal(levelOf(1, 3).name, LEVELS[2].name);
});

test('eight levels, each with a name, a hint, gems and one exit on its last ground', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint && l.hint.length <= 48, `L${l.n}: hint fits`);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1] && ex[0].x < lay.w - 32, `L${l.n}: exit on the last ground`);
    assert.ok(lay.gems >= 3, `L${l.n}: gems`);
    lay.things.forEach(t => assert.ok(t.part, `L${l.n}: ${t.k} stands on a part (${t.at})`));
    lay.parts.forEach(p => assert.ok(WORLD.acts.includes(p.set)));
  });
  assert.ok(PROPS.dirt.length);
});

test('every gap and step can be cleared', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), on = (k, p) => lay.things.find(t => t.k === k && t.part === p);
    lay.parts.forEach((p, i) => {
      if (p.kind === 's') {
        const prev = lay.parts[i - 1], from = prev && prev.kind === 's' ? prev : prev && lay.parts[i - 2];
        if (!from || from.kind !== 's') return; const up = p.h - from.h;
        if (up <= JUMP.step) return;
        const crate = on('crate', from), spring = on('spring', from);
        assert.ok((crate && up <= JUMP.crateStep && crate.x === from.x1 - 64) || (spring && up <= JUMP.springStep), `L${l.n}: step up to ${p.id} (${up}) needs a crate at the edge or a spring`);
        return;
      }
      const tiles = (p.x1 - p.x0) / 64;
      if (on('saw', p) || on('kstk', p)) { assert.equal(p.next.h, p.prev.h, `L${l.n}: the bridge / platforms join banks of one height (${p.id})`); return; }
      if (on('mover', p)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap, `L${l.n}: mover gap ${p.id} (${tiles})`); assert.equal(p.prev.h, p.next.h, `L${l.n}: ${p.id} banks level for the mover`); return; }
      if (tiles > JUMP.gap) assert.ok(on('ledge', p) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles}) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('saws: on a river, room for logs, lever and switch on the bank, and the FSTB is on the lever', () => {
  const saws = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'saw').map(t => ({ l, t })));
  assert.deepEqual(saws.map(s => s.l.n), [2, 4, 6, 8]);
  const bests = saws.map(({ l, t }) => {
    assert.equal(t.part.kind, 'river'); assert.ok(t.part.prev.kind === 's' && t.part.prev.x1 - t.part.prev.x0 >= 6 * 64, `L${l.n}: bank of 6 tiles`);
    const best = gcd(...t.logs); assert.ok(best >= 2 && best <= t.max, `L${l.n}: FSTB ${best} on the lever`);
    assert.ok(best < Math.min(...t.logs), `L${l.n}: the answer is not just the shorter log`);
    const v = sawCut(best, t.logs); assert.ok(v.ok && v.best && v.text.length <= 56, v.text);
    assert.ok(!sawCut(best + 1, t.logs).best);
    for (let L = 1; L <= t.max; L++) { assert.ok(sawLine(t.logs[0], L).length <= 40 && sawLine(t.logs[1], L).length <= 40, `L${l.n}: ${L} m fits`); if (L > best) assert.ok(!sawCut(L, t.logs).ok, `L${l.n}: nothing longer than the FSTB works`); }
    return best;
  });
  assert.equal(new Set(bests).size, bests.length, 'a different answer in every saw level');
});

test('swinging platforms: a 6-tile chasm, the GSTK on the clock, and both down together only at a common multiple', () => {
  const ks = LEVELS.flatMap(l => levelLayout(l).things.filter(t => t.k === 'kstk').map(t => ({ l, t })));
  assert.deepEqual(ks.map(s => s.l.n), [5, 7, 8]);
  const bests = ks.map(({ l, t }) => {
    assert.equal(t.part.kind, 'chasm'); assert.equal((t.part.x1 - t.part.x0) / 64, 6); assert.ok(t.part.prev.x1 - t.part.prev.x0 >= 6 * 64);
    const best = lcm(t.a, t.b); assert.ok(best <= t.max && best <= 24, `L${l.n}: GSTK ${best} on the clock, not a long wait`);
    assert.ok(gcd(t.a, t.b) >= 2, `L${l.n}: with 2 s down, the platforms are only down together at a common multiple`);
    assert.ok(kstkCheck(best, t).ok && kstkCheck(best, t).best); assert.ok(!kstkCheck(best - 1, t).ok);
    // simulate 2 s down every period: both down only within 2 s after a multiple of the GSTK
    for (let ms = 0; ms < best * 3000; ms += 100) { const both = ms % (t.a * 1000) < 2000 && ms % (t.b * 1000) < 2000; if (both) assert.ok(ms % (best * 1000) < 2000, `L${l.n}: both down at ${ms} ms`); }
    return best;
  });
  assert.equal(new Set(bests).size, bests.length);
});

test('levels get harder and level 8 uses every idea of the world', () => {
  const w = LEVELS.map(l => levelLayout(l).w);
  assert.ok(w[7] > w[0] && w[6] > w[1]);
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['saw', 'kstk', 'qgate', 'cp'].forEach(k => assert.ok(kinds.has(k), k));
  LEVELS.filter(l => l.things.some(t => t.k === 'kstk')).forEach(l => assert.ok(l.things.some(t => t.k === 'cp'), `L${l.n}: a checkpoint after the chasm`));
});

test('progress: world 2 opens after world 1, its levels open one by one, all eight finish it and open door 3', () => {
  let s = blank();
  for (let n = 1; n <= 8; n++) s = finishLevel(s, 0, n, 2);
  assert.equal(doors(s)[1], 'open');
  assert.deepEqual(levelStates(s, 1), ['open', ...Array(7).fill('locked')]);
  s = finishLevel(s, 1, 1, 3); assert.deepEqual(levelStates(s, 1).slice(0, 3), ['done', 'open', 'locked']);
  for (let n = 2; n <= 7; n++) s = finishLevel(s, 1, n, 1);
  assert.equal(doors(s)[2], 'locked');
  s = finishLevel(s, 1, 8, 1); assert.ok(s.done.includes(1)); assert.equal(doors(s)[2], 'open');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv);
});

test('the room of world 2: dirt ground and props, its eight doors, and Peta penuh starts the long map at zone 2', () => {
  const R = roomOf(1), st = R.STATIONS;
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(st.filter(s => s.kind === 'level').every((s, i) => s.name.includes(LEVELS[i].name)));
  assert.equal(st.find(s => s.id === 'penuh').zone, 1);
  R.SEGMENTS.forEach(g => assert.equal(g.set, 'dirt')); R.PROPS_AT.forEach(p => assert.ok(PROPS.dirt.includes(p.frame)));
  assert.equal(roomOf(WORLDS.length), null, 'no room for a world without levels yet');
});

test('long levels (Dec 2026): 85+ tiles, foes to stomp, gem blocks, and one red secret gem standing on a high ledge', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), th = lay.things, tiles = lay.w / 64;
    assert.ok(tiles >= 85, `L${l.n}: ${tiles} tiles`);
    assert.ok(th.filter(t => ['walker', 'fly', 'stalker', 'caster'].includes(t.k)).length >= 3, `L${l.n}: foes`);
    assert.ok(th.some(t => t.k === 'gblock'), `L${l.n}: a gem block`);
    th.filter(t => t.k === 'walker' || t.k === 'fly').forEach(t => assert.ok(t.dx >= 0 && t.dx2 > t.dx && t.dx2 <= t.part.x1 - t.part.x0 + (t.k === 'fly' ? 64 : 0), `L${l.n}: ${t.k} at ${t.at} stays on its part`));
    const sec = th.filter(t => t.secret); assert.equal(sec.length, 1, `L${l.n}: one secret`);
    const g = sec[0], gx = g.x, gy = g.gy - g.dy;
    assert.ok(th.find(t => t.k === 'ledge' && gx >= t.x && gx <= t.x + 64 * (t.n || 1) && gy < Y(t.h) - 30 && gy > Y(t.h) - 90), `L${l.n}: the secret gem stands on a ledge`);
  });
});
