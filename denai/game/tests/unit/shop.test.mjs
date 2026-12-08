import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, clean, owns, grant, equip, rm, looks, testMode, item } from '../../src/learn/shop.js';

test('catalog: one pass at RM14.90, the rest are cosmetics, ids unique, one free default of each kind', () => {
  assert.equal(new Set(CATALOG.map(c => c.id)).size, CATALOG.length);
  const pass = CATALOG.filter(c => c.kind === 'pass'); assert.equal(pass.length, 1); assert.equal(pass[0].price, 1490);
  for (const k of ['skin', 'trail']) assert.equal(CATALOG.filter(c => c.kind === k && c.price === 0).length, 1);
  assert.ok(CATALOG.every(c => ['pass', 'skin', 'trail'].includes(c.kind)));
});
test('prices', () => { assert.equal(rm(1490), 'RM14.90'); assert.equal(rm(290), 'RM2.90'); assert.equal(rm(0), 'Percuma'); });
test('a broken or forged save gives only the free defaults', () => {
  for (const bad of [null, 'x', 5, { owned: 'penuh' }]) { const s = clean(bad); assert.deepEqual(s.owned, []); assert.equal(s.skin, 'warna-asal'); assert.equal(s.trail, 'jejak-tiada'); }
  const s = clean({ owned: ['nope', 'warna-asal', 'warna-emas', 'warna-emas'], skin: 'warna-laut', trail: 'warna-emas' });
  assert.deepEqual(s.owned, ['warna-emas']); assert.equal(s.skin, 'warna-asal'); assert.equal(s.trail, 'jejak-tiada');
});
test('equip only what you own, and only in its own slot', () => {
  let s = clean(null);
  assert.equal(equip(s, 'warna-emas').skin, 'warna-asal');
  s = grant(s, 'warna-emas'); assert.ok(owns(s, 'warna-emas')); assert.equal(equip(s, 'warna-emas').skin, 'warna-emas');
  s = grant(s, 'penuh'); assert.deepEqual(equip(s, 'penuh'), s);
  assert.equal(grant(s, 'warna-emas'), s);
});
test('looks: hue and trail for the game', () => {
  let s = equip(grant(clean(null), 'jejak-api'), 'jejak-api'); s = equip(grant(s, 'warna-laut'), 'warna-laut');
  const l = looks(s); assert.equal(l.hue, item('warna-laut').hue); assert.equal(l.trail.id, 'jejak-api');
  assert.equal(looks(clean(null)).trail, null);
});
test('test mode only on local and preview hosts', () => {
  assert.ok(testMode({ hostname: 'localhost', search: '?kedai=uji' }));
  assert.ok(testMode({ hostname: 'claude-denai-unified.ziqfolio.pages.dev', search: '?a=1&kedai=uji' }));
  assert.ok(!testMode({ hostname: 'haziqbuilds.com', search: '?kedai=uji' }));
  assert.ok(!testMode({ hostname: 'localhost', search: '?kedai=ujian' }));
});
