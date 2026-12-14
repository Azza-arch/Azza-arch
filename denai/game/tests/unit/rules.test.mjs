// The maths of the DENAI map puzzles, worked in the world (src/world/zones/rules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { liftMove, LIFT, sawLine, sawCut, kstkCheck, skalaCheck, keyCheck, fracFill, fracNeed, ropeCheck, ropeNeed, dec, angleCheck, angleNeed } from '../../src/world/zones/rules.js';

test('lift: down 3, down 3, up 2 reaches the key on −4; it cannot leave the shaft', () => {
  let f = LIFT.start; for (const d of [-3, -3, 2]) f = liftMove(f, d).floor;
  assert.equal(f, -4); assert.equal(liftMove(-6, 2).ok, true);
  assert.equal(liftMove(-6, -3).floor, -6); assert.equal(liftMove(0, 2).floor, 0);   // refused moves leave the lift where it is
});
test('saw: each log shows its pieces; leftovers fail; only 6 m (the FSTB) builds the bridge', () => {
  assert.equal(sawLine(12, 4), '12 m = 4 + 4 + 4 ✓'); assert.equal(sawLine(18, 4), '18 m = 4 + 4 + 4 + 4 + baki 2 ✗'); assert.equal(sawLine(18, 1), '18 m = 18 × 1 ✓');
  assert.equal(sawCut(4).ok, false); assert.equal(sawCut(5).ok, false);
  assert.deepEqual([1, 2, 3].map(L => [sawCut(L).ok, !!sawCut(L).short]), [[false, true], [false, true], [false, true]]);   // too short for the river posts
  assert.equal(sawCut(6).best, true); assert.equal(sawCut(6).n, 5);
});
test('jump clock: only common multiples of 4 and 6; 12 is the first', () => {
  assert.equal(kstkCheck(8).ok, false); assert.equal(kstkCheck(6).ok, false); assert.equal(kstkCheck(12).best, true); assert.equal(kstkCheck(24).ok, true);
});
test('scale map: 2 cm at 1 cm : 2 m is 4 planks of 1 m; extra planks are waste', () => {
  assert.equal(skalaCheck(3).ok, false); assert.equal(skalaCheck(4).ok, true); assert.equal(skalaCheck(6).waste, 2);
});
test('key: 3(4) + 2 = 14; less fails, more gets change', () => {
  assert.equal(keyCheck(14).best, true); assert.equal(keyCheck(13).ok, false); assert.match(keyCheck(20).text, /Baki 6/);
});
test('every toast line is short enough for a phone held sideways', () => {
  const texts = [liftMove(0, -3), liftMove(-6, -3), liftMove(0, 2), ...[1, 4, 6].map(sawCut), ...[8, 12, 24].map(kstkCheck), ...[3, 4, 6].map(skalaCheck), ...[13, 14, 20].map(keyCheck)].map(v => v.text);
  texts.forEach(t => assert.ok(t.length <= 56, t));
});

test('the fraction bridge: a/b built plus n planks of 1/d must make exactly 1', () => {
  const F = { built: [1, 3], d: 6 };
  assert.equal(fracNeed(F), 4); assert.equal(fracNeed({ built: [1, 4], d: 8 }), 6); assert.equal(fracNeed({ built: [1, 2], d: 8 }), 4);
  const ok = fracFill(4, F); assert.ok(ok.ok); assert.match(ok.text, /1\/3 \+ 4\/6 = 2\/6 \+ 4\/6 = 6\/6 = 1/);
  const few = fracFill(3, F); assert.ok(!few.ok && few.short); assert.match(few.text, /5\/6\. Kurang 1\/6/);
  const many = fracFill(6, F); assert.ok(!many.ok && many.over); assert.match(many.text, /8\/6\. Lebih 2\/6/);
  assert.ok(!fracFill(0, F).ok);
  assert.match(fracFill(5, { built: [3, 8], d: 8 }).text, /^3\/8 \+ 5\/8 = 8\/8 = 1/, 'same denominator: no conversion step');
});

test('the rope cliff: n pieces of p metres must make exactly h (decimals, in tenths)', () => {
  const R = { h: 24, p: 6 };
  assert.equal(ropeNeed(R), 4); assert.equal(dec(15), '1.5'); assert.equal(dec(30), '3.0');
  const ok = ropeCheck(4, R); assert.ok(ok.ok); assert.match(ok.text, /^4 × 0\.6 m = 2\.4 m\. Tepat 2\.4 m/);
  const few = ropeCheck(3, R); assert.ok(!few.ok && few.short); assert.match(few.text, /1\.8 m\. Kurang 0\.6 m/);
  const many = ropeCheck(5, R); assert.ok(!many.ok && many.over); assert.match(many.text, /3\.0 m\. Lebih 0\.6 m/);
  assert.ok(!ropeCheck(0, R).ok);
  assert.ok(ropeCheck(3, { h: 21, p: 7 }).ok, '3 × 0.7 = 2.1 with no floating-point error');
});

test('angle bridge: m·x + a = 180 lays it flat; short stays raised, over dips, x = 0 does nothing', () => {
  const A = { a: 100, m: 2 }; assert.equal(angleNeed(A), 40);
  const ok = angleCheck(40, A); assert.ok(ok.ok); assert.match(ok.text, /^2\(40°\) \+ 100° = 180°\. Garis lurus/);
  const lo = angleCheck(35, A); assert.ok(!lo.ok && lo.short); assert.match(lo.text, /terangkat 10°/);
  const hi = angleCheck(45, A); assert.ok(!hi.ok && hi.over); assert.match(hi.text, /terjunam 10°/);
  assert.ok(!angleCheck(0, A).ok);
  const B = { a: 120, m: 1 }; assert.equal(angleNeed(B), 60); assert.match(angleCheck(60, B).text, /^60° \+ 120° = 180°/);
  for (let x = 0; x <= 50; x += 5) assert.ok(angleCheck(x, A).text.length <= 56, angleCheck(x, A).text);
});
