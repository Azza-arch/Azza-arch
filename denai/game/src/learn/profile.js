// Unified save service (P1b). Key 'denai-unified-v1' (collision review E3: 'denai-profile-v2' would read as a successor of the
// repo's Level 1-1 key 'denai-profile-v1', which it is not). Local only; no name, age, school or account data.
// Storage is injected (window.localStorage in the browser, a fake in tests). Every read is sanitised; nothing here throws.
import { evaluate, isDate, LEVELS } from './mastery.js';

export const KEY = 'denai-unified-v1';
export const SCHEMA = 1;

export function blank(today) {
  return {
    v: SCHEMA, created: isDate(today) ? today : null,
    mastery: {},                                   // skill -> { skill, levelAchieved, evidence[] }
    adventure: { rune: 0, streakDays: [], grove: { checkpoint: null, best: null, runs: 0 }, denai: { checkpoint: null, best: null, runs: 0 }, legacyRecords: null },
    carried: { items: {}, tried: [] },             // imported, undated, hint-unknown progress (display only, D10a)
    areas: { kids: null },                         // D4 (Phase 5): Taman Nombor progress, see sanitizeKids; null until the first finished game
    expansions: { addmath: null },                 // repo Add Math game + hub data, archived as is (not ordinary-Maths mastery)
    social: { consented: false, legacyLeaderboard: [] },
    flags: { seenIntro: false },
    migration: null,                               // { at, sources[] } once legacy keys were read
    seq: 0,
  };
}

const plainObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x, max = 1e7) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), max) : 0);
const ITEM_ID = /^[A-Za-z0-9._-]{1,60}$/;

// JSON-safe deep copy with size limits, for archived legacy data (no functions, no prototypes, bounded depth and length).
export function archiveCopy(v, depth = 0) {
  if (v === null || typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') return v.slice(0, 2000);
  if (depth > 8) return null;
  if (Array.isArray(v)) return v.slice(0, 500).map(x => archiveCopy(x, depth + 1));
  if (plainObj(v)) { const o = {}; Object.keys(v).slice(0, 500).forEach(k => { if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k.slice(0, 100)] = archiveCopy(v[k], depth + 1); }); return o; }
  return null;
}

// D4 (Phase 5): the early-learner area. No name, age or form. Per game: Katak levels finished, plays, and the numbers a child
// missed (1-9, at most 9 each) so they come back more often next visit. Anything else found here (the zip's 'denai.kids.v1',
// migrated in P1b) is kept untouched under `legacy`.
export const KIDS_FMT = 'taman-1';
export const blankKids = () => ({ fmt: KIDS_FMT, legacy: null, katak: { done: [], plays: 0 }, lebah: { plays: 0, miss: {} }, kira: { plays: 0, miss: {} }, peta: { done: [], days: [], time: { day: null, ms: 0, extra: 0 } }, last: null });
const missMap = (m, hi) => { const o = {}; if (plainObj(m)) for (let n = 1; n <= hi; n++) { const v = num(m[n], 9); if (v) o[n] = v; } return o; };
export function sanitizeKids(k, today) {
  if (k === null || k === undefined) return null;
  const o = blankKids();
  if (!plainObj(k) || k.fmt !== KIDS_FMT) { o.legacy = archiveCopy(k); return o; }
  o.legacy = k.legacy === undefined ? null : archiveCopy(k.legacy);
  if (plainObj(k.katak)) { o.katak.done = [...new Set((Array.isArray(k.katak.done) ? k.katak.done : []).filter(n => Number.isInteger(n) && n >= 1 && n <= 5))].sort(); o.katak.plays = num(k.katak.plays, 1e5); }
  if (plainObj(k.lebah)) { o.lebah.plays = num(k.lebah.plays, 1e5); o.lebah.miss = missMap(k.lebah.miss, 9); }
  if (plainObj(k.kira)) { o.kira.plays = num(k.kira.plays, 1e5); o.kira.miss = missMap(k.kira.miss, 8); }
  if (plainObj(k.peta)) {   // Fasa 1: the Taman map (levels 1-10), sticker days, and today's play time for the soft limit
    const P = k.peta, T = plainObj(P.time) ? P.time : {};
    o.peta.done = [...new Set((Array.isArray(P.done) ? P.done : []).filter(n => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a, b) => a - b);
    o.peta.days = (Array.isArray(P.days) ? P.days : []).filter(isDate).filter(d => !today || d <= today).sort().filter((d, i, a) => a.indexOf(d) === i).slice(-400);
    if (isDate(T.day) && (!today || T.day === today)) o.peta.time = { day: T.day, ms: num(T.ms, 864e5), extra: num(T.extra, 36e5) };
  }
  o.last = isDate(k.last) && (!today || k.last <= today) ? k.last : null;
  return o;
}

export function sanitize(raw, today) {
  const p = blank(today); if (!plainObj(raw) || raw.v !== SCHEMA) return p;
  if (isDate(raw.created)) p.created = raw.created;
  let maxSeq = -1;
  if (plainObj(raw.mastery)) Object.keys(raw.mastery).slice(0, 200).forEach(skill => {
    const r = raw.mastery[skill]; if (!/^[A-Z0-9._-]{1,40}$/.test(skill) || !plainObj(r)) return;
    const e = evaluate({ skill, levelAchieved: r.levelAchieved, evidence: (r.evidence || []).filter(a => a && a.skill === skill) }, { today });
    p.mastery[skill] = { skill, levelAchieved: e.levelAchieved, evidence: e.evidence };
    e.evidence.forEach(a => { maxSeq = Math.max(maxSeq, a.seq); });
  });
  const A = raw.adventure;
  if (plainObj(A)) {
    p.adventure.rune = num(A.rune);
    if (Array.isArray(A.streakDays)) p.adventure.streakDays = A.streakDays.filter(isDate).filter(d => !today || d <= today).sort().filter((d, i, a) => a.indexOf(d) === i).slice(-400);
    const cp = plainObj(A.grove) && A.grove.checkpoint;
    if (plainObj(cp) && Number.isFinite(cp.x) && Number.isFinite(cp.y) && Math.abs(cp.x) < 1e5 && Math.abs(cp.y) < 1e5) {
      p.adventure.grove.checkpoint = { x: cp.x, y: cp.y };
      const run = cp.run;   // P2a run snapshot: keys held and gem indices collected when the checkpoint was reached
      if (plainObj(run)) p.adventure.grove.checkpoint.run = { runeA: run.runeA === true, runeB: run.runeB === true, gems: Array.isArray(run.gems) ? run.gems.filter(i => Number.isInteger(i) && i >= 0 && i < 50).filter((i, k, a) => a.indexOf(i) === k).slice(0, 50) : [] };
    }
    const best = plainObj(A.grove) && A.grove.best;   // P2a: best completed run (time in s, gems, stars 1-3, restored)
    if (plainObj(best) && Number.isFinite(best.time) && best.time > 0) p.adventure.grove.best = { time: num(best.time, 1e6), gems: num(best.gems, 50), stars: Math.min(3, Math.max(1, num(best.stars, 3))), restored: best.restored === true, date: isDate(best.date) && (!today || best.date <= today) ? best.date : null };
    if (plainObj(A.grove)) p.adventure.grove.runs = num(A.grove.runs, 1e5);
    const D = A.denai;   // Phase 4: the five-zone map. Run snapshot = gem indices and the zone puzzles already solved
    if (plainObj(D)) {
      const dc = D.checkpoint;
      if (plainObj(dc) && Number.isFinite(dc.x) && Number.isFinite(dc.y) && Math.abs(dc.x) < 1e5 && Math.abs(dc.y) < 1e5) {
        p.adventure.denai.checkpoint = { x: dc.x, y: dc.y };
        if (plainObj(dc.run)) p.adventure.denai.checkpoint.run = { gems: Array.isArray(dc.run.gems) ? dc.run.gems.filter(i => Number.isInteger(i) && i >= 0 && i < 50).filter((i, k, a) => a.indexOf(i) === k).slice(0, 50) : [],
          solved: Array.isArray(dc.run.solved) ? dc.run.solved.filter(x => typeof x === 'string' && /^[a-z0-9]{1,16}$/.test(x)).filter((x, k, a) => a.indexOf(x) === k).slice(0, 20) : [] };
      }
      const db = D.best;
      if (plainObj(db) && Number.isFinite(db.time) && db.time > 0) p.adventure.denai.best = { time: num(db.time, 1e6), gems: num(db.gems, 50), stars: Math.min(3, Math.max(1, num(db.stars, 3))), restored: db.restored === true, date: isDate(db.date) && (!today || db.date <= today) ? db.date : null };
      p.adventure.denai.runs = num(D.runs, 1e5);
    }
    if (plainObj(A.legacyRecords)) p.adventure.legacyRecords = archiveCopy(A.legacyRecords);
  }
  const C = raw.carried;
  if (plainObj(C)) {
    if (plainObj(C.items)) Object.keys(C.items).slice(0, 1000).forEach(id => { const i = C.items[id]; if (ITEM_ID.test(id) && plainObj(i)) p.carried.items[id] = { tried: num(i.tried), firstTry: Math.min(num(i.firstTry), num(i.tried)), skill: typeof i.skill === 'string' && /^[A-Z0-9._-]{1,40}$/.test(i.skill) ? i.skill : null, from: typeof i.from === 'string' ? i.from.slice(0, 40) : '' }; });
    if (Array.isArray(C.tried)) p.carried.tried = C.tried.filter(id => typeof id === 'string' && ITEM_ID.test(id)).slice(0, 1000);
  }
  if (plainObj(raw.areas) && raw.areas.kids !== undefined) p.areas.kids = sanitizeKids(raw.areas.kids, today);
  if (plainObj(raw.expansions) && raw.expansions.addmath !== undefined) p.expansions.addmath = archiveCopy(raw.expansions.addmath);
  if (plainObj(raw.social)) { p.social.consented = raw.social.consented === true; if (Array.isArray(raw.social.legacyLeaderboard)) p.social.legacyLeaderboard = raw.social.legacyLeaderboard.filter(x => typeof x === 'string' && /^[a-z0-9.:_-]{1,60}$/i.test(x)).slice(0, 20); }
  if (plainObj(raw.flags)) p.flags.seenIntro = raw.flags.seenIntro === true;
  if (plainObj(raw.migration) && Array.isArray(raw.migration.sources)) p.migration = { at: isDate(raw.migration.at) ? raw.migration.at : null, sources: raw.migration.sources.filter(s => typeof s === 'string').slice(0, 50) };
  p.seq = Math.max(num(raw.seq), maxSeq + 1);
  return p;
}

// Store: load / save / export over an injected storage. When storage is blocked, the profile lives in memory for this session
// and `notice` explains that progress will not be kept.
// opts.kidsFromDisk (the adventure page): areas.kids belongs to Taman Nombor, which may have saved in another tab since this page
// loaded, so each save keeps the stored areas.kids instead of writing back this page's older copy.
export function createStore(storage, today, opts = {}) {
  let mem = null, persistent = true, notice = '';
  const probe = () => { try { const k = KEY + ':probe'; storage.setItem(k, '1'); storage.removeItem(k); return true; } catch (e) { return false; } };
  return {
    load() {
      if (mem) return mem;
      persistent = probe();
      let raw = null;
      if (persistent) { try { raw = JSON.parse(storage.getItem(KEY) || 'null'); } catch (e) { raw = null; } }
      else notice = 'Simpanan pelayar disekat. Kemajuan hanya kekal sehingga tab ini ditutup.';
      mem = sanitize(raw, today);
      return mem;
    },
    exists() { try { return storage.getItem(KEY) !== null; } catch (e) { return false; } },
    save() { if (!mem) return false; if (!persistent) return false;
      if (opts.kidsFromDisk) { try { const raw = JSON.parse(storage.getItem(KEY) || 'null'); if (plainObj(raw) && raw.v === SCHEMA && plainObj(raw.areas) && raw.areas.kids !== undefined) mem.areas.kids = sanitizeKids(raw.areas.kids, today); } catch (e) { /* unreadable: keep ours */ } }
      try { storage.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { persistent = false; notice = 'Kemajuan tidak dapat disimpan (storan penuh atau disekat).'; return false; } },
    replace(p) { mem = sanitize(p, today); return mem; },
    exportJSON() { return JSON.stringify(this.load(), null, 1); },
    get persistent() { return persistent; },
    get notice() { return notice; },
  };
}

export const levelOf = (p, skill) => (p.mastery[skill] && LEVELS.includes(p.mastery[skill].levelAchieved) ? p.mastery[skill].levelAchieved : 'belum');
