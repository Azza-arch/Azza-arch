// DENAI energy (owner decision, Dec 2026): play time is limited, learning is not.
//   - 5 units; one unit lasts 10 minutes of active play (paused time and menus do not count)
//   - empty to full again in 5 hours (one unit per hour), whether or not the game is open
//   - every 5 correct answers in practice (Hub exercises or questions in the game) give one unit back
// Notes and practice are never limited. Kept in this browser only (no account yet), so it is a rhythm for play,
// not a lock: the one-time "Penuh" purchase that will lift the limit needs accounts and payment first.
export const ENERGY = { max: 5, playMs: 10 * 60e3, refillMs: 60 * 60e3, perCorrect: 5, key: 'denai.energy.v1' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fresh = now => ({ units: ENERGY.max, at: now, correct: 0 });

/** A clean state from anything stored (bad, missing or future values never give more than full). */
export function clean(s, now) {
  if (!s || typeof s !== 'object' || !Number.isFinite(s.units) || !Number.isFinite(s.at)) return fresh(now);
  return { units: clamp(s.units, 0, ENERGY.max), at: Math.min(s.at, now), correct: clamp(Math.floor(s.correct) || 0, 0, ENERGY.perCorrect - 1) };
}

/** Units now, with the refill since `at` added. */
export const level = (s, now) => clamp(s.units + (now - s.at) / ENERGY.refillMs, 0, ENERGY.max);

/** Spend `ms` of play time. */
export const spend = (s, ms, now) => ({ ...s, units: clamp(level(s, now) - Math.max(0, ms) / ENERGY.playMs, 0, ENERGY.max), at: now });

/** Count one correct practice answer; every `perCorrect` of them gives a unit (never above full). */
export function earn(s, now) {
  const c = s.correct + 1, gain = c >= ENERGY.perCorrect ? 1 : 0;
  return { units: clamp(level(s, now) + gain, 0, ENERGY.max), at: now, correct: gain ? 0 : c };
}

/** Milliseconds until full again (0 when full). */
export const untilFull = (s, now) => Math.ceil((ENERGY.max - level(s, now)) * ENERGY.refillMs);
/** Milliseconds until there is one whole unit to play with (0 when there is). */
export const untilOne = (s, now) => Math.max(0, Math.ceil((1 - level(s, now)) * ENERGY.refillMs));
/** Milliseconds until the next whole unit (0 when full). */
export const untilNext = (s, now) => { const v = level(s, now); return v >= ENERGY.max ? 0 : Math.ceil((Math.floor(v) + 1 - v) * ENERGY.refillMs); };
/** Minutes of play left. */
export const playMin = (s, now) => Math.floor(level(s, now) * ENERGY.playMs / 60e3);

/** "4 j 12 min", "35 min", "kurang 1 min" */
export function fmtWait(ms) {
  const m = Math.ceil(ms / 60e3); if (m < 1) return 'kurang 1 min';
  const h = Math.floor(m / 60), r = m % 60; return h ? `${h} j${r ? ' ' + r + ' min' : ''}` : `${r} min`;
}

// ---- storage (browser) ----
const LS = () => { try { return window.localStorage; } catch { return null; } };
export function load(now = Date.now()) { let raw = null; try { raw = JSON.parse(LS()?.getItem(ENERGY.key) || 'null'); } catch { raw = null; } return clean(raw, now); }
export function save(s) { try { LS()?.setItem(ENERGY.key, JSON.stringify(s)); } catch { /* private mode: play on with the state in memory */ } }
/** One correct practice answer (used by the Hub and by the questions in the game). */
export function earnCorrect(now = Date.now()) { const s = earn(load(now), now); save(s); return s; }
