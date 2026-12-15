// Ekspedisi Berdua: this device's record (localStorage). Co-op uses no energy (owner decision, Dec 2026); instead there is a
// gentle daily limit of 30 minutes of play together. A level already started is never cut off: the limit is checked on the
// island (hub) and when a level ends.
export const KEY = 'denai.pulau.v1';
export const DAY_MS = 30 * 60 * 1000;
const LS = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function clean(raw, day = today()) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const done = Number.isInteger(s.done) && s.done >= 0 && s.done <= 6 ? s.done : 0;
  const stars = {}; for (const [k, v] of Object.entries(s.stars || {})) if (/^(p[1-6]|m[1-3])$/.test(k) && Number.isInteger(v) && v >= 1 && v <= 3) stars[k] = v;
  const bt = {}; for (const [k, v] of Object.entries(s.bt || {})) if (/^m[1-3]$/.test(k) && Number.isInteger(v) && v > 0 && v < 36000) bt[k] = v;   // Misi Berdua: best time (s)
  const plays = Number.isInteger(s.plays) && s.plays >= 0 ? Math.min(s.plays, 1e6) : 0;
  const same = s.day === day;
  return { done, stars, bt, plays, day, ms: same && Number.isFinite(s.ms) && s.ms >= 0 ? Math.min(s.ms, DAY_MS * 4) : 0 };
}
export function load(day = today()) { let raw = null; try { raw = JSON.parse(LS()?.getItem(KEY) || 'null'); } catch { raw = null; } return clean(raw, day); }
export function save(s) { try { LS()?.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play still works */ } }
/** A finished level: the highest level done and the best stars. Returns { first, best }. */
export function finish(s, n, st) {
  const k = 'p' + n, first = !s.stars[k], best = Math.max(s.stars[k] || 0, st);
  return { state: { ...s, done: Math.max(s.done, n), stars: { ...s.stars, [k]: best } }, first, best };
}
/** A finished Misi Berdua round: best stars and best time under the mission's id, and one more round played. */
export function finishMisi(s, id, st, time) {
  const first = !s.stars[id], best = Math.max(s.stars[id] || 0, st), bestTime = Math.min((s.bt || {})[id] || Infinity, time);
  return { state: { ...s, stars: { ...s.stars, [id]: best }, bt: { ...(s.bt || {}), [id]: bestTime }, plays: (s.plays || 0) + 1 }, first, best, bestTime, newTime: time === bestTime && time < (((s.bt || {})[id]) || Infinity) };
}
export const addTime = (s, ms) => ({ ...s, ms: s.ms + Math.max(0, Math.min(ms, 1000)) });
export const minutesLeft = (s) => Math.max(0, Math.ceil((DAY_MS - s.ms) / 60000));
export const capReached = (s) => s.ms >= DAY_MS;
