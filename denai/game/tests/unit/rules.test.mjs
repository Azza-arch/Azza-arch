// The maths of the DENAI map puzzles, worked in the world (src/world/zones/rules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { liftMove, LIFT, sawLine, sawCut, kstkCheck, skalaCheck, tankCheck, keyCheck } from '../../src/world/zones/rules.js';

test('lift: down 3, down 3, up 2 reaches the key on −4; it cannot leave the shaft', () => {
  let f = LIFT.start; for (const d of [-3, -3, 2]) f = liftMove(f, d).floor;
  assert.equal(f, -4); assert.equal(liftMove(-6, 2).ok, true);
  assert.equal(liftMove(-6, -3).floor, -6); assert.equal(liftMove(0, 2).floor, 0);   // refused moves leave the lift where it is
});
test('saw: each log shows its pieces; leftovers fail; 6 m is the best cut', () => {
  assert.equal(sawLine(12, 4), '12 m = 4 + 4 + 4 ✓'); assert.equal(sawLine(18, 4), '18 m = 4 + 4 + 4 + 4 + baki 2 ✗'); assert.equal(sawLine(18, 1), '18 m = 18 × 1 ✓');
  assert.equal(sawCut(4).ok, false); assert.equal(sawCut(5).ok, false);
  assert.deepEqual([1, 2, 3].map(L => [sawCut(L).ok, sawCut(L).best]), [[true, false], [true, false], [true, false]]);
  assert.equal(sawCut(6).best, true); assert.equal(sawCut(6).n, 5);
});
test('jump clock: only common multiples of 4 and 6; 12 is the first', () => {
  assert.equal(kstkCheck(8).ok, false); assert.equal(kstkCheck(6).ok, false); assert.equal(kstkCheck(12).best, true); assert.equal(kstkCheck(24).ok, true);
});
test('scale map: 2 cm at 1 cm : 2 m is 4 planks of 1 m; extra planks are waste', () => {
  assert.equal(skalaCheck(3).ok, false); assert.equal(skalaCheck(4).ok, true); assert.equal(skalaCheck(6).waste, 2);
});
test('tank: 3 : 12 is 1 : 4', () => { assert.equal(tankCheck(12).ok, true); assert.equal(tankCheck(4).ok, false); assert.equal(tankCheck(15).ok, false); });
test('key: 3(4) + 2 = 14; less fails, more gets change', () => {
  assert.equal(keyCheck(14).best, true); assert.equal(keyCheck(13).ok, false); assert.match(keyCheck(20).text, /Baki 6/);
});
test('every toast line is short enough for a phone held sideways', () => {
  const texts = [liftMove(0, -3), liftMove(-6, -3), liftMove(0, 2), ...[1, 4, 6].map(sawCut), ...[8, 12, 24].map(kstkCheck), ...[3, 4, 6].map(skalaCheck), ...[4, 12, 15].map(tankCheck), ...[13, 14, 20].map(keyCheck)].map(v => v.text);
  texts.forEach(t => assert.ok(t.length <= 56, t));
});
