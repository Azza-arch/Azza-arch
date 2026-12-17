// Fasa 3: Dunia 1's eight levels. Every level can be played through with the player's own jump, on one ground type, with
// puzzles that can be solved, and the progress rules open the levels one by one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, levelLayout, levelStars, reachable, JUMP } from '../../src/world/levels/dunia1.js';
import { blank, levelStates, finishLevel, levelStarsOf, doors, clean, ROOM } from '../../src/learn/dunia.js';
import { PROPS, Y } from '../../src/world/zones/layout.js';
import { liftMove, fracNeed, ropeNeed } from '../../src/world/zones/rules.js';

test('eight levels, numbered 1-8, each with a name, a hint and one exit at the end', () => {
  assert.equal(LEVELS.length, 8);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1); assert.ok(l.name && l.hint);
    const lay = levelLayout(l), ex = lay.things.filter(t => t.k === 'exit');
    assert.equal(ex.length, 1, `L${l.n}: one exit`); assert.ok(ex[0].part === lay.parts[lay.parts.length - 1] && ex[0].x < lay.w - 32, `L${l.n}: the exit is on the last ground`);
    assert.ok(lay.gems >= 3, `L${l.n}: gems to collect`);
  });
});

test('ground by act: every part of every level is on one of the world\'s act grounds, grass first (tests/unit/acts.test.mjs)', () => {
  LEVELS.forEach(l => levelLayout(l).parts.forEach(p => assert.ok(WORLD.acts.includes(p.set))));
  assert.equal(WORLD.set, 'grass');
  assert.ok(PROPS[WORLD.set].length);
});

test('every gap and step can be cleared with the player\'s own jump (or the spring / ledge the level puts there)', () => {
  LEVELS.forEach(l => {
    const lay = levelLayout(l), has = (k, at) => lay.things.some(t => t.k === k && t.at === at);
    lay.parts.forEach((p, i) => {
      if (p.kind === 's') {
        const prev = lay.parts[i - 1]; const from = prev && prev.kind === 's' ? prev : prev && lay.parts[i - 2];
        const rp = lay.things.find(t => t.k === 'rope' && t.part === p);
        if (rp) {   // the rope cliff: as many tiles high as rope pieces, too high to jump, with room for the puzzle at its foot
          assert.equal(p.h - prev.h, ropeNeed(rp), `L${l.n}: ${p.id} is h / p tiles high`); assert.ok(p.h - prev.h > JUMP.step, `L${l.n}: ${p.id} cannot be jumped`);
          assert.equal(rp.h % rp.p, 0, `L${l.n}: whole pieces`); assert.ok((prev.x1 - prev.x0) / 64 >= 7, `L${l.n}: room at the foot`); return;
        }
        if (from && from.kind === 's' && p.h - from.h > JUMP.step) assert.ok(lay.things.some(t => t.k === 'spring' && t.part === from) && p.h - from.h <= JUMP.springStep, `L${l.n}: step up to ${p.id} needs a spring`);
        return;
      }
      const tiles = (p.x1 - p.x0) / 64;
      if (p.kind === 'pool') { assert.ok(lay.things.some(t => t.k === 'gauge' && t.part === p), `L${l.n}: a pool comes with its gauge`); return; }
      const fr = lay.things.find(t => t.k === 'frac' && t.part === p);
      if (fr) {   // the fraction bridge: the river is d planks wide, both banks level, and the open water is wider than a jump
        assert.equal(tiles, fr.d, `L${l.n}: ${p.id} is ${fr.d} planks wide`); assert.equal(p.prev.h, p.next.h, `L${l.n}: ${p.id} banks level`);
        assert.ok(fracNeed(fr) > JUMP.gap, `L${l.n}: ${p.id} cannot be jumped`); assert.ok((p.prev.x1 - p.prev.x0) / 64 >= 7, `L${l.n}: room for the planks, sign, lever and switch`);
        assert.equal((fr.d * fr.built[0]) % fr.built[1], 0, `L${l.n}: a/b is a whole number of planks`); return;
      }
      if (has('mover', p.id)) { assert.ok(tiles <= JUMP.moverGap && tiles > JUMP.gap, `L${l.n}: mover gap ${p.id} (${tiles})`); assert.equal(p.prev.h, p.next.h, `L${l.n}: ${p.id} banks level for the mover`); return; }
      if (tiles > JUMP.gap) assert.ok(has('ledge', p.id) && tiles <= JUMP.ledgeGap, `L${l.n}: gap ${p.id} (${tiles} tiles) needs a ledge`);
      assert.ok(p.next.h - p.prev.h <= JUMP.step, `L${l.n}: no climb across gap ${p.id}`);
    });
  });
});

test('the water gauges and lifts can be solved with their two levers', () => {
  LEVELS.forEach(l => levelLayout(l).things.forEach(t => {
    if (t.k === 'gauge') assert.ok(reachable(t.start, 0, t.up, t.down, -12, 4) > 0, `L${l.n}: gauge`);
    if (t.k === 'lift') {
      const n = reachable(t.top, t.key, t.up, t.down, t.bottom, t.top); assert.ok(n > 0, `L${l.n}: lift`);
      let f = t.top, ok = false; for (const d of [-t.down, -t.down, t.up, -t.down, t.up, -t.down]) { const v = liftMove(f, d, t); f = v.floor; if (v.ok) { ok = true; break; } }
      assert.ok(n <= 6, `L${l.n}: a short route`); void ok;
    }
  }));
});

test('levels get harder: later levels are longer and level 8 uses every idea of the world', () => {
  const w = LEVELS.map(l => levelLayout(l).w);
  assert.ok(w[7] > w[0] && w[6] > w[1]);
  const kinds = new Set(LEVELS[7].things.map(t => t.k)); ['gauge', 'lift', 'frac', 'rope', 'qgate', 'cp'].forEach(k => assert.ok(kinds.has(k), k));
});

test('stars: finish, every gem, no fall (one allowed from level 6)', () => {
  const [l1, , , , , l6] = LEVELS;
  assert.equal(levelStars(l1, { gems: 5, total: 5, deaths: 0 }), 3);
  assert.equal(levelStars(l1, { gems: 4, total: 5, deaths: 1 }), 1);
  assert.equal(levelStars(l6, { gems: 4, total: 4, deaths: 1 }), 3);
});

test('progress: level 1 open, each finished level opens the next, all eight finish the world and open door 2', () => {
  let s = blank();
  assert.deepEqual(levelStates(s), ['open', ...Array(7).fill('locked')]);
  s = finishLevel(s, 0, 1, 2); assert.deepEqual(levelStates(s).slice(0, 3), ['done', 'open', 'locked']);
  s = finishLevel(s, 0, 1, 1); assert.equal(levelStarsOf(s, 0, 1), 2, 'the best stars are kept');
  for (let n = 2; n <= 7; n++) s = finishLevel(s, 0, n, 3);
  assert.equal(doors(s)[1], 'locked'); assert.ok(!s.done.includes(0));
  s = finishLevel(s, 0, 8, 3);
  assert.ok(s.done.includes(0)); assert.equal(doors(s)[1], 'open');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s))).lv, s.lv, 'stored and read back');
  assert.deepEqual(clean({ v: 1, lv: { 0: { 1: 9, 2: 2, 12: 3 }, x: {} } }).lv, { 0: { 2: 2 } }, 'junk is dropped');
});

test('the room: a door per level in order, the long map and the way back, never overlapping', () => {
  const st = ROOM.STATIONS, xs = st.map(s => s.x);
  assert.deepEqual(st.filter(s => s.kind === 'level').map(s => s.level), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(st[0].kind, 'back'); assert.ok(st.some(s => s.id === 'penuh'));
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 200);
  for (let i = 1; i < ROOM.SEGMENTS.length; i++) assert.ok(Math.abs(ROOM.SEGMENTS[i].h - ROOM.SEGMENTS[i - 1].h) <= 1);
  ROOM.PROPS_AT.forEach(p => assert.ok(PROPS.grass.includes(p.frame)));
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
    const on = th.find(t => t.k === 'ledge' && gx >= t.x && gx <= t.x + 64 * (t.n || 1) && gy < Y(t.h) - 30 && gy > Y(t.h) - 90);
    assert.ok(on, `L${l.n}: the secret gem stands on a ledge`);
  });
});
