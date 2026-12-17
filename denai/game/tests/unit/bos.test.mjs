// The world boss (runtime/scenes/boss.js): level 8 of every world ends in its arena. The arena is the level's last ground, wide
// enough to fight on and as high as the ground before it (no step to climb into it), with a checkpoint at its entrance, the boss
// and the exit on it; no other level has a boss.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS, levelLayout } from '../../src/world/levels/index.js';

test('level 8 of every world ends in the boss arena; no other level has a boss', () => {
  WORLDS.forEach((D, w) => D.LEVELS.forEach(l => {
    const lay = levelLayout(w, l), bos = lay.things.filter(t => t.k === 'bos');
    if (l.n !== 8) { assert.equal(bos.length, 0, `D${w + 1} L${l.n}: no boss`); return; }
    assert.equal(bos.length, 1, `D${w + 1}: one boss`);
    const arena = bos[0].part, last = lay.parts[lay.parts.length - 1], prev = arena.prev;
    assert.equal(arena, last, `D${w + 1}: the arena is the last ground`);
    assert.ok((arena.x1 - arena.x0) / 64 >= 17, `D${w + 1}: the arena is 17 tiles`);
    assert.equal(prev.y, arena.y, `D${w + 1}: the arena is as high as the ground before it`);
    const ex = lay.things.find(t => t.k === 'exit'), cp = lay.things.find(t => t.k === 'cp' && t.part === arena);
    assert.ok(ex.part === arena && ex.x > arena.x0 + 760 && ex.x < arena.x1 - 32, `D${w + 1}: the exit is at the far end of the arena`);
    assert.ok(cp && cp.x < arena.x0 + 128, `D${w + 1}: a checkpoint at the arena entrance, before its gate`);
  }));
});
