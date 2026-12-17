// P1b acceptance for save, sanitise, migration, honesty and rollback (P1 Spec §2.2, §4). Synthetic fixtures only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore, sanitize, blank, KEY } from '../../src/learn/profile.js';
import { migrate, migrateOnce } from '../../src/learn/migrate.js';
import { evaluate, recordLive, rank } from '../../src/learn/mastery.js';
import { adaptPack, pickItem } from '../../src/learn/items.js';
import { FakeStorage, BlockedStorage, ZIP, REPO, REPO_LB, storageWith } from '../fixtures/legacy.mjs';

const TODAY = '2026-12-07';
const pack = adaptPack(JSON.parse(readFileSync(new URL('../../content/alg-lin-eq1.json', import.meta.url))));
const skillOf = id => { const it = pack.byId.get(id); return it ? { skill: it.skill, band: it.band } : null; };
const env = s => ({ get: k => s.getItem(k), keys: Array.from({ length: s.length }, (_, i) => s.key(i)), today: TODAY, skillOf });
const keysOf = s => Array.from({ length: s.length }, (_, i) => s.key(i));

test('unified key does not collide with any legacy key (E3)', () => {
  assert.equal(KEY, 'denai-unified-v1');
  const legacy = [...Object.keys(ZIP), ...Object.keys(REPO), ...Object.keys(REPO_LB.withConsent)];
  assert.ok(!legacy.includes(KEY));
});

test('save: profile survives a reload', () => {
  const s = new FakeStorage(), a = createStore(s, TODAY), p = a.load();
  p.adventure.grove.checkpoint = { x: 1750, y: 362 };
  p.mastery['ALG.LIN.EQ1'] = recordLive(null, pack.items[0], { ok: true, tries: 1, asked: false }, { id: 's:0', date: TODAY });
  assert.equal(a.save(), true);
  const b = createStore(s, TODAY).load();
  assert.deepEqual(b.adventure.grove.checkpoint, { x: 1750, y: 362 });
  assert.equal(b.mastery['ALG.LIN.EQ1'].evidence.length, 1);
  assert.equal(b.mastery['ALG.LIN.EQ1'].levelAchieved, 'mencuba');
});

test('save: blocked storage gives an in-memory session and a visible notice', () => {
  const st = createStore(new BlockedStorage(), TODAY); const p = st.load();
  assert.equal(st.persistent, false); assert.match(st.notice, /disekat/);
  p.adventure.rune = 5; assert.equal(st.save(), false); assert.equal(st.load().adventure.rune, 5);
  assert.doesNotThrow(() => migrateOnce(st, { get: k => { throw new Error('blocked'); }, keys: [], today: TODAY, skillOf }));
});

test('sanitise: every malformed profile loads without throwing and yields a valid profile', () => {
  const bad = [null, 1, 'x', [], {}, { v: 2 }, { v: 1, mastery: 'x' }, { v: 1, mastery: { 'ALG.LIN.EQ1': { evidence: [null, { item: 1 }] } } },
    { v: 1, mastery: { '<script>': { levelAchieved: 'mahir' } } }, { v: 1, adventure: { rune: -5, streakDays: ['2099-01-01', 'x'], grove: { checkpoint: { x: 'a' } } } },
    { v: 1, carried: { items: { 'ok-id': { tried: -1, firstTry: 9 }, 'bad id!': {} }, tried: [1, 'ok-id'] } }, { v: 1, __proto__: { polluted: true }, social: { consented: 'yes' } },
    { v: 1, mastery: { 'ALG.LIN.EQ1': { levelAchieved: 'guru', evidence: [] } } }];
  for (const raw of bad) {
    let p; assert.doesNotThrow(() => { p = sanitize(raw, TODAY); }, JSON.stringify(raw));
    assert.equal(p.v, 1); assert.equal(typeof p.mastery, 'object'); assert.equal(p.social.consented, false);
    Object.values(p.mastery).forEach(r => assert.ok(['belum', 'mencuba', 'faham', 'mahir'].includes(r.levelAchieved)));
    assert.ok(p.adventure.rune >= 0); assert.ok(p.adventure.streakDays.every(d => d <= TODAY));
  }
  assert.deepEqual(sanitize({ v: 1, carried: { items: { 'ok-id': { tried: -1, firstTry: 9 } } } }, TODAY).carried.items['ok-id'], { tried: 0, firstTry: 0, skill: null, from: '' });
  assert.equal({}.polluted, undefined);
});

test('migration: zip library typical -> carried progress; mapped items are imported evidence only (B15, D10a)', () => {
  const { profile: p, sources } = migrate(env(storageWith({ 'denai.library.v1': 'typical' })));
  assert.deepEqual(sources, ['denai.library.v1']);
  assert.equal(Object.keys(p.carried.items).length, 10);
  assert.deepEqual(p.carried.items['T1B5-5.1.1-01'], { tried: 3, firstTry: 2, skill: 'ALG.LIN.EQ1', from: 'library' });
  const r = evaluate(p.mastery['ALG.LIN.EQ1'], { today: TODAY });
  assert.equal(r.evidence.length, 2);                                    // the two mapped items with f > 0
  assert.ok(r.evidence.every(a => a.source === 'imported' && a.hint === null && a.date === null));
  assert.equal(r.levelAchieved, 'mencuba'); assert.equal(r.confidence, 'low');
});

test('migration: empty, corrupt, wrong version and cap fixtures', () => {
  for (const v of ['empty', 'corrupt', 'wrongV']) {
    const { profile: p, notes } = migrate(env(storageWith({ 'denai.library.v1': v })));
    assert.equal(Object.keys(p.carried.items).length, 0, v); assert.deepEqual(p.mastery, {}, v);
    if (v !== 'empty') assert.equal(notes.length, 1, v);
  }
  const { profile: p } = migrate(env(storageWith({ 'denai.library.v1': 'cap' })));
  assert.equal(Object.keys(p.carried.items).length, 800);              // same cap as the zip's own sanitiser
  assert.doesNotThrow(() => sanitize(JSON.parse(JSON.stringify(p)), TODAY));
});

test('migration: other zip keys (typical and corrupt)', () => {
  const t = migrate(env(storageWith({ 'denai.learn.v1': 'typical', 'denai.game.v1': 'typical', 'denai.records.v1': 'typical', 'denai.onboard.v1': 'typical', 'denai.kids.v1': 'typical' }))).profile;
  assert.deepEqual(t.carried.items.A1, { tried: 3, firstTry: 1, skill: null, from: 'learn' });
  assert.equal(t.adventure.rune, 135);                                   // XP -> Rune 1:1
  assert.deepEqual(t.adventure.streakDays, ['2026-12-01', '2026-12-02']); // deduplicated, invalid and future days dropped
  assert.equal(t.adventure.legacyRecords.bestTime, 312); assert.equal(t.flags.seenIntro, true); assert.deepEqual(t.areas.kids.done, ['kira-1', 'warna-2']);
  assert.deepEqual(t.mastery, {});                                       // unit 1 items are not the P1b skill: carried only
  const c = migrate(env(storageWith({ 'denai.learn.v1': 'corrupt', 'denai.game.v1': 'corrupt', 'denai.records.v1': 'corrupt', 'denai.onboard.v1': 'corrupt', 'denai.kids.v1': 'corrupt' })));
  assert.equal(c.notes.length, 4); assert.equal(c.profile.adventure.rune, 0); assert.equal(c.profile.flags.seenIntro, false);
});

test('migration: leaderboard identity is never copied (zip and repo, with or without consent)', () => {
  for (const lb of [REPO_LB.withConsent, REPO_LB.withoutConsent]) {
    const s = new FakeStorage({ ...lb, 'denai.lb.v1': ZIP['denai.lb.v1'].present });
    const { profile: p } = migrate(env(s)); const text = JSON.stringify(p);
    assert.equal(p.social.consented, false);
    for (const secret of ['Pemain Contoh', 'abc123', 'Nama Contoh', 'dev-000-fake', 'dev-111-fake']) assert.ok(!text.includes(secret), secret);
    assert.ok(p.social.legacyLeaderboard.includes('denai.lb.v1'));
  }
});

test('migration: repo Add Math game and hub keys are archived under expansions.addmath, not as mastery', () => {
  const s = storageWith({ 'denai-profile-v1': 'typical', 'denai-save-v14': 'typical', 'denai-records-v14': 'typical', 'denai-campaign-v1': 'typical', 'denai-l3-campaign-v1': 'typical', 'denai-hub-progress-v1': 'typical' });
  const { profile: p } = migrate(env(s));
  assert.equal(p.expansions.addmath.game['denai-profile-v1'].levels['w1-l1'].completions, 2);
  assert.equal(p.expansions.addmath.hub.skills['F4.1.1'].state, 'faham');
  assert.deepEqual(p.mastery, {});
  const c = migrate(env(storageWith({ 'denai-profile-v1': 'corrupt', 'denai-save-v14': 'corrupt' }))).profile;
  assert.deepEqual(c.expansions.addmath.game['denai-profile-v1'], { corrupt: true });
});

test('migration: idempotent, legacy keys byte-identical, rollback restores the legacy state exactly', () => {
  const s = storageWith({ 'denai.library.v1': 'typical', 'denai.learn.v1': 'typical', 'denai.game.v1': 'typical', 'denai-profile-v1': 'typical', 'denai-hub-progress-v1': 'typical', ...REPO_LB.withConsent });
  const before = s.snapshot();
  const a = migrate(env(s)).profile, b = migrate(env(s)).profile;
  assert.deepEqual(a, b);                                                // same inputs, same profile
  const store = createStore(s, TODAY), first = migrateOnce(store, env(s));
  assert.equal(first.ran, true);
  const saved = s.getItem(KEY);
  const again = migrateOnce(createStore(s, TODAY), env(s));
  assert.equal(again.ran, false); assert.equal(s.getItem(KEY), saved);   // running twice gives no change
  assert.ok(s.writes.every(k => k === KEY || k === '-' + KEY || k.startsWith(KEY + ':probe') || k.startsWith('-' + KEY + ':probe')), s.writes.join());
  const after = s.snapshot(); delete after[KEY];
  assert.deepEqual(after, before);                                       // legacy keys byte-identical
  // play a little, then roll back by deleting the unified key
  const st = createStore(s, TODAY), p = st.load();
  p.mastery['ALG.LIN.EQ1'] = recordLive(p.mastery['ALG.LIN.EQ1'], pack.items[3], { ok: true, tries: 1, asked: false }, { id: 's:1', date: TODAY }); st.save();
  s.removeItem(KEY);
  assert.deepEqual(s.snapshot(), before);
});

test('honesty: imported evidence never reaches faham or mahir, whatever its volume', () => {
  const items = Object.fromEntries(pack.items.map(it => [it.id, { s: 9, f: 9 }]));
  const { profile: p } = migrate(env(new FakeStorage({ 'denai.library.v1': JSON.stringify({ v: 1, items, secs: {} }) })));
  const r = evaluate(p.mastery['ALG.LIN.EQ1'], { today: TODAY });
  assert.equal(r.evidence.length, pack.items.length); assert.equal(r.levelAchieved, 'mencuba');
  assert.ok(r.evidence.every(a => a.date === null && a.hint === null && a.source === 'imported'));
  // live answers on top still need the full rules
  let rec = p.mastery['ALG.LIN.EQ1'];
  for (const [k, it] of pack.items.slice(0, 3).entries()) rec = recordLive(rec, it, { ok: true, tries: 1, asked: false }, { id: 's:' + k, date: TODAY });
  assert.equal(evaluate(rec).levelAchieved, 'mencuba');                  // three live band-1 items: still mencuba (no band 2)
  rec = recordLive(rec, pack.items.find(i => i.band === 2), { ok: true, tries: 1, asked: false }, { id: 's:9', date: TODAY });
  assert.ok(rank(evaluate(rec).levelAchieved) >= 2);
});

test('items: pack is the ALG.LIN.EQ1 skill, 8-10 candidate items; picker follows the support rules', () => {
  assert.equal(pack.skill, 'ALG.LIN.EQ1'); const hand = pack.items.filter(i => !i.gen); assert.ok(hand.length >= 8 && hand.length <= 10 && pack.items.length > 40);   // handwritten 8-10, then the generated ones (Fasa A)
  assert.ok(pack.items.every(i => i.status === 'candidate'));
  assert.equal(pickItem(pack, null, 's', TODAY).band, 1);
  let rec = null; const miss = { ok: false, tries: 3, asked: false };
  for (let k = 0; k < 3; k++) rec = recordLive(rec, pack.items.find(i => i.band === 3), miss, { id: 'S:' + k, date: TODAY });
  assert.equal(pickItem(pack, rec, 'S', TODAY).band, 1);                 // 3 misses: one band lower
  const text = JSON.stringify(pack.items.map(i => [i.q, i.options, i.hints, i.why]));
  assert.ok(!/Tingkatan|Form [1-5]/.test(text));                        // no form labels in player-facing text
});

test('blank profile is valid input to sanitize', () => { assert.deepEqual(sanitize(blank(TODAY), TODAY), blank(TODAY)); });
