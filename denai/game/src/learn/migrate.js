// Read-only migration of the two legacy save families into the unified profile (D10, D10a, P1 Spec §4).
// Rules:
//  - legacy keys are only READ (getItem); nothing here writes or removes them, so the old games keep working and rollback
//    is "delete the unified key";
//  - imported answers are never live evidence: zip first-try counts include hint-assisted answers (finding B15) and have no
//    dates, so they become carried-over progress only (D10a = no: they never count toward faham or mahir);
//  - leaderboard identity (names, device ids) is never copied; only the fact that a legacy key existed is noted;
//  - the result depends only on the inputs, so running it twice gives the same profile (idempotent).
import { blank, archiveCopy } from './profile.js';

export const ZIP_KEYS = ['denai.library.v1', 'denai.learn.v1', 'denai.game.v1', 'denai.records.v1', 'denai.onboard.v1', 'denai.kids.v1', 'denai.lb.v1'];
export const REPO_GAME_KEYS = ['denai-save-v14', 'denai-profile-v1', 'denai-records-v14', 'denai-campaign-v1', 'denai-l3-campaign-v1', 'denai-w2-campaign-v1', 'denai-w3-campaign-v1'];
export const REPO_HUB_KEY = 'denai-hub-progress-v1';
export const isRepoLeaderboardKey = k => /^denai-lb-/.test(k) || /^denai-counted:/.test(k);

const plainObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const num = x => (Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), 1e7) : 0);
const ITEM_ID = /^[A-Za-z0-9._-]{1,60}$/;
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

function readJSON(get, key) {
  let s; try { s = get(key); } catch (e) { return { present: false, value: null, error: 'blocked' }; }
  if (s === null || s === undefined) return { present: false, value: null };
  try { return { present: true, value: JSON.parse(s) }; } catch (e) { return { present: true, value: null, error: 'corrupt' }; }
}

// get: key -> string|null (like localStorage.getItem); keys: every key name in storage; skillOf: itemId -> { skill, band } or null.
export function migrate({ get, keys = [], today = null, skillOf = () => null }) {
  const p = blank(today), sources = [], notes = [];
  const carry = (id, tried, ft, from) => {
    if (!ITEM_ID.test(id)) return;
    const map = skillOf(id), prev = p.carried.items[id] || { tried: 0, firstTry: 0, skill: map ? map.skill : null, from };
    prev.tried = Math.max(prev.tried, num(tried)); prev.firstTry = Math.min(Math.max(prev.firstTry, num(ft)), prev.tried);
    if (!prev.from.includes(from)) prev.from = prev.from ? prev.from + ',' + from : from;
    p.carried.items[id] = prev;
  };

  // zip: practice library { v:1, items: { id: { s, f } } } (s = seen, f = first-try correct, may include hint use: B15)
  const lib = readJSON(get, 'denai.library.v1');
  if (lib.present) { sources.push('denai.library.v1'); if (plainObj(lib.value) && lib.value.v === 1 && plainObj(lib.value.items)) Object.keys(lib.value.items).slice(0, 800).forEach(id => { const i = lib.value.items[id]; if (plainObj(i)) carry(id, i.s, i.f, 'library'); }); else notes.push('denai.library.v1: ' + (lib.error || 'format tidak dikenali')); }
  // zip: unit 1 nodes { v:2, items: { id: { seen, correct, firstTry, lastOk, last } } }. `last` is the time of the LATEST attempt,
  // not of the first-try answers, so it is not used as an evidence date.
  const learn = readJSON(get, 'denai.learn.v1');
  if (learn.present) { sources.push('denai.learn.v1'); if (plainObj(learn.value) && plainObj(learn.value.items)) Object.keys(learn.value.items).slice(0, 200).forEach(id => { const i = learn.value.items[id]; if (plainObj(i)) carry(id, i.seen, i.firstTry, 'learn'); }); else notes.push('denai.learn.v1: ' + (learn.error || 'format tidak dikenali')); }
  // zip: adventure layer. XP becomes Rune 1:1; practice days become streak days (adventure data, not mastery).
  const game = readJSON(get, 'denai.game.v1');
  if (game.present) { sources.push('denai.game.v1'); if (plainObj(game.value) && game.value.v === 1) { p.adventure.rune = num(game.value.xp); p.adventure.streakDays = (Array.isArray(game.value.days) ? game.value.days : []).filter(isDate).filter(d => !today || d <= today).sort().filter((d, i, a) => a.indexOf(d) === i).slice(-400); } else notes.push('denai.game.v1: ' + (game.error || 'format tidak dikenali')); }
  const rec = readJSON(get, 'denai.records.v1');
  if (rec.present) { sources.push('denai.records.v1'); if (plainObj(rec.value)) p.adventure.legacyRecords = archiveCopy(rec.value); else notes.push('denai.records.v1: ' + (rec.error || 'format tidak dikenali')); }
  const onb = readJSON(get, 'denai.onboard.v1');
  if (onb.present) { sources.push('denai.onboard.v1'); p.flags.seenIntro = !!(plainObj(onb.value) && onb.value.seen === true); }
  const kids = readJSON(get, 'denai.kids.v1');
  if (kids.present) { sources.push('denai.kids.v1'); if (plainObj(kids.value)) p.areas.kids = archiveCopy(kids.value); else notes.push('denai.kids.v1: ' + (kids.error || 'format tidak dikenali')); }
  // zip leaderboard: identity is NOT migrated (no consent for the new social board). Only presence is noted.
  if (readJSON(get, 'denai.lb.v1').present) { sources.push('denai.lb.v1'); p.social.legacyLeaderboard.push('denai.lb.v1'); }

  // repo Add Math game and hub: archived as is under expansions.addmath (Additional Maths is a later expansion, not ordinary-Maths mastery)
  const add = { game: {}, hub: null };
  REPO_GAME_KEYS.forEach(k => { const r = readJSON(get, k); if (!r.present) return; sources.push(k); add.game[k] = r.error ? { corrupt: true } : archiveCopy(r.value); });
  const hub = readJSON(get, REPO_HUB_KEY);
  if (hub.present) { sources.push(REPO_HUB_KEY); add.hub = hub.error ? { corrupt: true } : archiveCopy(hub.value); }
  if (Object.keys(add.game).length || add.hub) p.expansions.addmath = add;
  // repo leaderboard keys: names, device ids and consent are NOT copied; social.consented stays false until the player opts in again
  keys.filter(isRepoLeaderboardKey).sort().forEach(k => { sources.push(k); p.social.legacyLeaderboard.push(k.replace(/:.*/, ':*')); });
  p.social.legacyLeaderboard = [...new Set(p.social.legacyLeaderboard)];

  p.carried.tried = Object.keys(p.carried.items).sort();
  // items that belong to a skill we track: first-try counts become `imported` evidence (R3): undated, hint unknown,
  // never first-try evidence. They can give at most `mencuba` (R6, T12).
  let seq = 0;
  p.carried.tried.forEach(id => {
    const c = p.carried.items[id], map = skillOf(id); if (!map || c.firstTry < 1) return;
    const r = p.mastery[map.skill] || (p.mastery[map.skill] = { skill: map.skill, levelAchieved: 'belum', evidence: [] });
    r.evidence.push({ item: id, skill: map.skill, ok: true, attemptNo: 1, hint: null, band: map.band, date: null, ctx: 'import', source: 'imported', seq: seq++ });
  });
  Object.values(p.mastery).forEach(r => { r.levelAchieved = r.evidence.length ? 'mencuba' : 'belum'; });
  p.seq = seq;
  p.migration = { at: today, sources: [...new Set(sources)] };
  return { profile: p, sources: p.migration.sources, notes };
}

// Applies the migration once: an existing unified profile is never overwritten.
export function migrateOnce(store, env) {
  if (store.exists()) return { ran: false, profile: store.load() };
  const { profile, sources, notes } = migrate(env);
  if (!sources.length) { const p = store.load(); return { ran: false, profile: p }; }
  const p = store.replace(profile); store.save();
  return { ran: true, profile: p, sources, notes };
}
