// Misi harian (Fasa A, Dec 2026): three small goals a day for the solo game, one to learn, one to play, one to master. They are the
// same for everyone on a date (picked from the date), count what the player does anyway (answers, levels, gems, stomps, puzzles) and
// pay permata for the Kedai: 5 a mission, 5 more for all three. Nothing is lost by missing a day. Pure rules plus localStorage.
// Events come from the game: Ask (a right answer), the level scene (a level finished, a puzzle solved), the critters (a stomp).
import { credit } from './shop.js';

export const KEY = 'denai.harian.v1';
export const REWARD = 5, BONUS = 5;
// kind: the counter a mission watches; n: how many
export const POOL = {
  belajar: [
    { id: 'betul5', kind: 'betul', n: 5, t: 'Jawab 5 soalan dengan betul' },
    { id: 'betul8', kind: 'betul', n: 8, t: 'Jawab 8 soalan dengan betul' },
    { id: 'puzzle2', kind: 'puzzle', n: 2, t: 'Selesaikan 2 teka-teki dunia' },
    { id: 'puzzle3', kind: 'puzzle', n: 3, t: 'Selesaikan 3 teka-teki dunia' },
  ],
  main: [
    { id: 'tahap2', kind: 'tahap', n: 2, t: 'Tamatkan 2 tahap' },
    { id: 'permata30', kind: 'permata', n: 30, t: 'Kutip 30 permata' },
    { id: 'pijak8', kind: 'pijak', n: 8, t: 'Pijak 8 musuh' },
    { id: 'pijak12', kind: 'pijak', n: 12, t: 'Pijak 12 musuh' },
  ],
  cabar: [
    { id: 'bintang3', kind: 'bintang3', n: 1, t: 'Dapat 3 bintang dalam satu tahap' },
    { id: 'rahsia', kind: 'rahsia', n: 1, t: 'Jumpa satu permata rahsia merah' },
    { id: 'bersih', kind: 'bersih', n: 1, t: 'Tamatkan satu tahap tanpa tumbang' },
  ],
};
export const KINDS = ['betul', 'puzzle', 'tahap', 'permata', 'pijak', 'bintang3', 'rahsia', 'bersih'];

export function localDate(d = new Date()) { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
function hash(s) {   // FNV-1a, then a final mix so the low bits of nearby strings ("…|0", "…|1") do not move together
  let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16; return h >>> 0;
}

/** The three missions of a date: one from each group, picked from the date. */
export function missionsOf(date) {
  return ['belajar', 'main', 'cabar'].map((g, i) => { const list = POOL[g]; return { ...list[hash(date + '|' + i) % list.length], group: g }; });
}

/** A clean day record: { date, c: {kind: count}, done: [ids], bonus } (yesterday's record starts a new day). */
export function clean(raw, date) {
  const r = raw && typeof raw === 'object' && raw.date === date ? raw : {};
  const c = {}; KINDS.forEach(k => { const v = Math.floor(Number(r.c && r.c[k]) || 0); c[k] = Math.max(0, Math.min(v, 9999)); });
  const ids = new Set(missionsOf(date).map(m => m.id));
  return { date, c, done: Array.isArray(r.done) ? r.done.filter(id => ids.has(id)) : [], bonus: !!r.bonus };
}

/** Pure: adds n to a counter; returns the new record and what this finished: { rec, finished: [missions], bonus, permata }. */
export function bump(rec, kind, n = 1) {
  if (!KINDS.includes(kind) || !(n > 0)) return { rec, finished: [], bonus: false, permata: 0 };
  const c = { ...rec.c, [kind]: rec.c[kind] + Math.floor(n) }, ms = missionsOf(rec.date);
  const finished = ms.filter(m => m.kind === kind && !rec.done.includes(m.id) && c[kind] >= m.n);
  const done = [...rec.done, ...finished.map(m => m.id)], bonus = !rec.bonus && done.length === ms.length;
  return { rec: { ...rec, c, done, bonus: rec.bonus || bonus }, finished, bonus, permata: finished.length * REWARD + (bonus ? BONUS : 0) };
}

/** For the board: the missions of the day with their progress. */
export function view(rec) {
  return missionsOf(rec.date).map(m => ({ ...m, have: Math.min(rec.c[m.kind], m.n), ok: rec.done.includes(m.id) }));
}

// ── storage and the game's events ──
const LS = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };
export function load(date = localDate()) { let raw = null; try { raw = JSON.parse(LS()?.getItem(KEY) || 'null'); } catch (e) { raw = null; } return clean(raw, date); }
function save(rec) { try { LS()?.setItem(KEY, JSON.stringify(rec)); } catch (e) { /* private mode: the day still counts in memory */ } }
let listener = null;
/** The scene playing now shows a toast when a mission finishes: (text) => void, or null. */
export function onFinish(fn) { listener = fn; }
/** Counts an event; finished missions pay their permata and tell the listener. Never throws. */
export function count(kind, n = 1) {
  try {
    const r = bump(load(), kind, n); save(r.rec);
    if (r.permata) credit(r.permata);
    if (r.finished.length && listener) listener(`Misi harian siap: ${r.finished.map(m => m.t).join(', ')}! +${r.permata} permata` + (r.bonus ? ' (semua misi!)' : ''));
    return r;
  } catch (e) { return { finished: [], permata: 0 }; }
}
