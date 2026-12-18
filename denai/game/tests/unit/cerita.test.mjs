import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, markSeen, NODES, piece, path, joined, setPos, WORLDS } from '../../src/learn/cerita.js';

test('cerita store: clean keeps only known scenes, worlds and a position', () => {
  assert.deepEqual(clean(null), { v: 1, seen: {}, cantum: [], pos: 0 });
  assert.deepEqual(clean({ v: 1, seen: { intro: true, x: true, putus: 'y' }, cantum: [3, 3, 99, -1, 1], pos: 40 }), { v: 1, seen: { intro: true }, cantum: [1, 3], pos: 0 });
  assert.equal(markSeen(null, 'penutup').seen.penutup, true);
  assert.equal(setPos(null, 7).pos, 7);
});
test('denai map: 13 worlds, three rows, every piece joins its two ends', () => {
  assert.equal(NODES.length, WORLDS);
  for (let w = 0; w < WORLDS; w++) { const p = piece(w); assert.equal(p.x1, NODES[w].x); assert.equal(p.y1, NODES[w].y); if (w) { assert.equal(p.x0, NODES[w - 1].x); assert.equal(p.y0, NODES[w - 1].y); } }
  assert.equal(piece(5).kind, 'v'); assert.equal(piece(10).kind, 'v'); assert.equal(piece(3).kind, 'h');
});
test('denai map: the traveller walks world by world, both ways', () => {
  assert.deepEqual(path(0, 3), [0, 1, 2, 3]);
  assert.deepEqual(path(6, 4), [6, 5, 4]);
  assert.deepEqual(path(2, 2), [2]);
});
test('a piece is whole once that world\'s last level (its boss) has stars', () => {
  assert.equal(joined({ lv: { 0: { 8: 2 } } }, 0), true);
  assert.equal(joined({ lv: { 0: { 1: 3, 7: 1 } } }, 0), false);
  assert.equal(joined({}, 4), false);
});
