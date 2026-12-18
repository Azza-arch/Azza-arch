// Ground by act (owner, Dec 2026): a long level changes its ground type at the start of each of its four acts, at a gap or a step
// (so the change sits on a cliff edge, never mid-run), starts and ends on its world's own ground, and props stay on their own ground.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS } from '../../src/world/levels/index.js';
import { PROPS, ZONE_SPEC } from '../../src/world/zones/layout.js';

const longWorlds = WORLDS.filter(w => w && w.WORLD.acts);

test('worlds 1 to 3 and 6 to 13 change ground by act; every world of a Tingkatan has a ground of its own', () => {
  assert.deepEqual(longWorlds.map(w => w.WORLD.index), [0, 1, 2, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const form of [1, 2, 3]) { const sets = WORLDS.filter(w => (w.WORLD.form || 1) === form).map(w => w.WORLD.set); assert.equal(new Set(sets).size, sets.length, `no two Tingkatan ${form} worlds on the same ground`); }
  assert.equal(ZONE_SPEC[2].set, 'stone');
});

test('each long level: four acts, each a different ground from the last, changing only at a gap or a step', () => {
  longWorlds.forEach(({ WORLD, LEVELS, levelLayout }) => {
    assert.equal(WORLD.acts.length, 4); assert.equal(WORLD.acts[0], WORLD.set); assert.equal(WORLD.acts[3], WORLD.set);
    WORLD.acts.forEach(a => assert.ok(PROPS[a] && PROPS[a].length, a));
    LEVELS.forEach(l => {
      const tag = `D${WORLD.index + 1} L${l.n}`, lay = levelLayout(l), ps = lay.parts;
      assert.equal(l.acts.length, 3, tag);
      const starts = l.acts.map(id => ps.indexOf(lay.id[id])); assert.ok(starts.every((v, i) => v > 0 && (i === 0 || v > starts[i - 1])), `${tag}: acts in order`);
      assert.deepEqual([...new Set(ps.map(p => p.zone))], [0, 1, 2, 3], `${tag}: four acts`);
      ps.forEach((p, i) => {
        assert.equal(p.set, WORLD.acts[p.zone], `${tag}: ${p.id || i} on its act's ground`);
        const prev = ps[i - 1]; if (!prev || prev.set === p.set) return;
        assert.ok(p.kind === 's' && (prev.kind !== 's' || prev.h !== p.h), `${tag}: ground changes at ${p.id} on a cliff edge`);
      });
      assert.equal(ps[ps.length - 1].set, WORLD.set, `${tag}: ends on the world's own ground`);
      assert.ok(!l.acts.includes('bos'));
    });
  });
});
