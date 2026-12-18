import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, clean, owns, grant, equip, rm, looks, testMode, item, free, spend } from '../../src/learn/shop.js';

test('catalog: one pass at RM14.90, the rest are cosmetics, ids unique, every character free (Pakej A), one free trail and pet', () => {
  assert.equal(new Set(CATALOG.map(c => c.id)).size, CATALOG.length);
  const pass = CATALOG.filter(c => c.kind === 'pass'); assert.equal(pass.length, 1); assert.equal(pass[0].price, 1490);
  assert.deepEqual(CATALOG.filter(c => c.kind === 'skin' && free(c)).map(c => c.id), ['watak-krim', 'watak-hijau', 'watak-ungu', 'watak-merah', 'watak-kuning']);
  assert.equal(CATALOG.filter(c => c.kind === 'trail' && free(c)).length, 1);
  assert.equal(CATALOG.filter(c => c.kind === 'pet' && free(c)).length, 1);
  assert.ok(CATALOG.every(c => ['pass', 'skin', 'trail', 'pet'].includes(c.kind)));
  assert.ok(CATALOG.filter(c => c.kind !== 'pass' && !free(c)).every(c => c.gems > 0 && !c.price), 'cosmetics cost permata only (M10)');
});
test('prices', () => { assert.equal(rm(1490), 'RM14.90'); assert.equal(rm(0), 'Percuma'); });
test('a broken or forged save gives only the free defaults', () => {
  for (const bad of [null, 'x', 5, { owned: 'penuh' }]) { const s = clean(bad); assert.deepEqual(s.owned, []); assert.equal(s.skin, 'watak-krim'); assert.equal(s.trail, 'jejak-tiada'); }
  const s = clean({ owned: ['nope', 'watak-hijau', 'jejak-api', 'jejak-api'], skin: 'jejak-api', trail: 'watak-kuning', picked: 'yes' });
  assert.deepEqual(s.owned, ['jejak-api']); assert.equal(s.skin, 'watak-krim'); assert.equal(s.trail, 'jejak-tiada'); assert.equal(s.picked, false);
});
test('equip only what you own, and only in its own slot', () => {
  let s = clean(null);
  assert.equal(equip(s, 'jejak-api').trail, 'jejak-tiada');
  s = grant(s, 'jejak-api'); assert.ok(owns(s, 'jejak-api')); assert.equal(equip(s, 'jejak-api').trail, 'jejak-api');
  assert.equal(equip(s, 'watak-kuning').skin, 'watak-kuning', 'characters are free');
  s = grant(s, 'penuh'); assert.deepEqual(equip(s, 'penuh'), s);
  assert.equal(grant(s, 'jejak-api'), s);
});
test('looks: character and trail for the game', () => {
  let s = equip(grant(clean(null), 'jejak-api'), 'jejak-api'); s = equip(grant(s, 'watak-ungu'), 'watak-ungu');
  const l = looks(s); assert.equal(l.who, 'purple'); assert.equal(looks(clean(null)).who, 'beige'); assert.equal(l.trail.id, 'jejak-api');
  assert.equal(looks(clean(null)).trail, null);
});
test('test mode only on local and preview hosts', () => {
  assert.ok(testMode({ hostname: 'localhost', search: '?kedai=uji' }));
  assert.ok(testMode({ hostname: 'claude-denai-unified.ziqfolio.pages.dev', search: '?a=1&kedai=uji' }));
  assert.ok(!testMode({ hostname: 'haziqbuilds.com', search: '?kedai=uji' }));
  assert.ok(!testMode({ hostname: 'localhost', search: '?kedai=ujian' }));
});
test('permata (M10): only the pass costs money; cosmetics cost permata; the wallet is clamped and spent once', async () => {
  const { earned, spend, free } = await import('../../src/learn/shop.js');
  assert.deepEqual(CATALOG.filter(c => c.price > 0).map(c => c.id), ['penuh']);
  assert.ok(CATALOG.filter(c => c.kind !== 'pass' && !free(c)).every(c => c.gems > 0 && !c.price));
  assert.equal(clean({ gems: -5 }).gems, 0); assert.equal(clean({ gems: '12.7' }).gems, 12); assert.equal(clean({ gems: 1e9 }).gems, 99999); assert.equal(clean(null).gems, 0);
  assert.equal(earned(7, false), 7); assert.equal(earned(10, true), 14); assert.equal(earned('x'), 0);
  let s = clean({ gems: 29 });
  let r = spend('jejak-bintang', s); assert.equal(r.ok, false); assert.equal(r.reason, 'short'); assert.equal(r.need, 1);
  s = clean({ gems: 60 }); r = spend('jejak-bintang', s); assert.ok(r.ok); assert.equal(r.state.gems, 30); assert.equal(r.state.trail, 'jejak-bintang');
  const again = spend('jejak-bintang', r.state); assert.equal(again.reason, 'owned'); assert.equal(again.state.gems, 30);
  assert.equal(spend('penuh', clean({ gems: 9999 })).reason, 'money');
});

test('pick (Pakej A): wears the chosen character and remembers the choice', async () => {
  const { pick, SKINS } = await import('../../src/learn/shop.js');
  assert.equal(SKINS.length, 5);
  const s = pick(clean(null), 'watak-ungu'); assert.equal(s.skin, 'watak-ungu'); assert.equal(s.picked, true);
  assert.equal(clean(JSON.parse(JSON.stringify(s))).picked, true); assert.equal(looks(s).who, 'purple');
});

test('teman (Pakej B): bought with permata, worn, kept clean', () => {
  let s = clean({ gems: 400 }); assert.equal(s.pet, 'teman-tiada'); assert.equal(looks(s).pet, null);
  const r = spend('teman-katak', s); assert.ok(r.ok); assert.equal(r.state.pet, 'teman-katak'); assert.equal(r.state.gems, 100);
  assert.deepEqual(looks(r.state).pet.frames, ['frog_idle', 'frog_rest']);
  assert.equal(clean({ owned: [], pet: 'teman-katak' }).pet, 'teman-tiada', 'a pet not owned is not worn');
  assert.equal(clean({ owned: ['jejak-api'], pet: 'jejak-api' }).pet, 'teman-tiada', 'only a pet goes in the pet slot');
});
