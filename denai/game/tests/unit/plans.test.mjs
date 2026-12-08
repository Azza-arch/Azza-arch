// Work plans on the DENAI map: the world's verdict for each plan (pure functions in src/ui/plans.js and plan-dialog.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { liftVerdict, sawVerdict, kstkVerdict, tankVerdict, keyVerdict, balVerdict, LIFT } from '../../src/ui/plans.js';
import { skalaVerdict } from '../../src/ui/plan-dialog.js';

test('lift: only a trip that ends on the key floor works; 3 moves is the shortest', () => {
  assert.equal(liftVerdict([-3]).ok, false);
  assert.equal(liftVerdict([-3, -3, 2]).ok, true); assert.equal(liftVerdict([-3, -3, 2]).best, true);
  assert.equal(liftVerdict([2, -3, -3, -3, 2]).ok, false);   // ends at −5
  assert.equal(liftVerdict([-3, 2, -3]).ok, true);   // −4 in another order
  assert.equal(LIFT.key, -4);
});
test('saw: offcuts fail; common factors build; 6 m is the best plan', () => {
  assert.equal(sawVerdict(4).ok, false); assert.equal(sawVerdict(5).ok, false); assert.equal(sawVerdict(12).ok, false);
  assert.deepEqual([1, 2, 3].map(L => [sawVerdict(L).ok, sawVerdict(L).best]), [[true, false], [true, false], [true, false]]);
  assert.equal(sawVerdict(6).best, true); assert.equal(sawVerdict(6).n, 5);
});
test('timetable: only common multiples of 4 and 6 work; 12 is the first', () => {
  assert.equal(kstkVerdict(8).ok, false); assert.equal(kstkVerdict(6).ok, false); assert.equal(kstkVerdict(10).ok, false);
  assert.equal(kstkVerdict(12).best, true); assert.equal(kstkVerdict(24).ok, true); assert.equal(kstkVerdict(24).best, false);
});
test('tank: 3 : 12 is 1 : 4; thicker and thinner mixes fail', () => {
  assert.equal(tankVerdict(12).ok, true); assert.equal(tankVerdict(4).ok, false); assert.equal(tankVerdict(15).ok, false);
});
test('key: 4 teeth for 4 pins; pay 3(4) + 2 = 14; too little fails, more gets change', () => {
  assert.equal(keyVerdict(4, 14).best, true); assert.equal(keyVerdict(4, 13).ok, false); assert.equal(keyVerdict(3, 20).ok, false);
  const v = keyVerdict(4, 20); assert.equal(v.ok, true); assert.match(v.text, /baki 6/);
});
test('balance: take the same from both sides until x is alone; x = 5', () => {
  assert.equal(balVerdict(3, 8).ok, false); assert.equal(balVerdict(2, 8).ok, false); assert.equal(balVerdict(0, 5).ok, true); assert.equal(balVerdict(0, 8).ok, false);
});
test('scale map: 4 planks of 1 m for a 2 cm gap at 1 cm : 2 m', () => {
  assert.equal(skalaVerdict(3).ok, false); assert.equal(skalaVerdict(4).ok, true); assert.equal(skalaVerdict(6).waste, 2);
});
