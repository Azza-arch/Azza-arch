// Fasa 1 Denai: "Teka harian", one number-machine puzzle a day, the same for everyone (riset: Wordle's one daily puzzle and
// spoiler-free share grid). Pure rules, no DOM.
// The machine follows a hidden rule  x -> a*x + b. The player sees one example; each try is a guess of a and b, and each wrong
// try shows one more example. Each box gets a colour: hijau (right), kuning (1 away), kelabu (further), with an arrow.
// Streak: days in a row with the puzzle finished (won or not). A perisai (shield) bought with permata covers one missed day.

export const TRIES = 5;
export const EPOCH = '2026-12-11';                     // puzzle #1
export const SHIELD_PRICE = 10, SHIELD_MAX = 2;        // permata, held at most
export const SITE = 'haziqbuilds.com/denai/teka/';

// ---------- dates (local yyyy-mm-dd) ----------
const DAY = 864e5;
const toUTC = d => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd); };
export const dayDiff = (a, b) => Math.round((toUTC(b) - toUTC(a)) / DAY);
export const addDays = (d, n) => new Date(toUTC(d) + n * DAY).toISOString().slice(0, 10);
export const localDate = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const puzzleNo = day => dayDiff(EPOCH, day) + 1;

// ---------- the puzzle of a day ----------
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

/** Weekday sets the size: Monday small numbers, the weekend bigger ones and a negative b. */
export function puzzle(day) {
  const no = puzzleNo(day), r = rng(no + 7919), wd = new Date(toUTC(day)).getUTCDay();   // 0 Sunday
  const hard = wd === 0 || wd === 6, mid = wd >= 3 && wd <= 5;
  const a = int(r, 2, hard ? 9 : mid ? 7 : 5);
  let b = int(r, hard ? -9 : 1, hard ? 9 : mid ? 12 : 9); if (b === 0) b = 4;
  const xs = [], pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  while (xs.length < TRIES) { const x = pool.splice(int(r, 0, pool.length - 1), 1)[0]; xs.push(x); }
  return { no, day, a, b, xs, level: hard ? 'Mencabar' : mid ? 'Sederhana' : 'Mudah' };
}
export const out = (p, x) => p.a * x + p.b;
/** Examples shown after `tries` tries (one at the start, one more after each wrong try). */
export const examples = (p, tries) => p.xs.slice(0, Math.min(TRIES, tries + 1)).map(x => ({ x, y: out(p, x) }));

/** Colour of one box: g (right), y (1 away), x (further); `dir`: 'up' when the answer is bigger, 'down' when smaller. */
export const mark = (guess, answer) => ({ c: guess === answer ? 'g' : Math.abs(guess - answer) === 1 ? 'y' : 'x', dir: guess === answer ? '' : answer > guess ? 'up' : 'down' });
export const check = (p, g) => { const ma = mark(g.a, p.a), mb = mark(g.b, p.b); return { a: ma, b: mb, win: ma.c === 'g' && mb.c === 'g' }; };
/** Does a guess fit every example shown? (shown as a gentle note; any guess is still allowed) */
export const fits = (p, g, tries) => examples(p, tries).every(e => g.a * e.x + g.b === e.y);

// ---------- one day's play ----------
export const blankDay = () => ({ guesses: [], done: false, won: false });
export function play(p, d, g) {
  if (d.done) return d;
  const guesses = [...d.guesses, { a: g.a, b: g.b }], win = check(p, g).win;
  return { guesses, done: win || guesses.length >= TRIES, won: win };
}

// ---------- the share grid (no answers in it) ----------
const SQ = { g: '🟩', y: '🟨', x: '⬛' };
export function shareText(p, d) {
  const rows = d.guesses.map(g => { const c = check(p, g); return SQ[c.a.c] + SQ[c.b.c]; });
  return `DENAI Teka #${p.no} ${d.won ? d.guesses.length : 'X'}/${TRIES}\n${rows.join('\n')}\n${SITE}`;
}

// ---------- streak and shields ----------
// store: { v: 1, days: { [date]: day }, shields: n, shielded: [dates] }
export const blankStore = () => ({ v: 1, days: {}, shields: 0, shielded: [] });
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export function cleanStore(s, today) {
  const o = blankStore(); if (!s || typeof s !== 'object' || s.v !== 1) return o;
  if (s.days && typeof s.days === 'object') Object.keys(s.days).filter(isDate).filter(d => d <= today).sort().slice(-400).forEach(d => {
    const v = s.days[d]; if (!v || !Array.isArray(v.guesses)) return;
    const guesses = v.guesses.filter(g => g && Number.isInteger(g.a) && Number.isInteger(g.b) && Math.abs(g.a) < 1000 && Math.abs(g.b) < 1000).slice(0, TRIES).map(g => ({ a: g.a, b: g.b }));
    const p = puzzle(d), won = guesses.some(g => check(p, g).win);
    o.days[d] = { guesses, won, done: won || guesses.length >= TRIES };
  });
  o.shields = Number.isInteger(s.shields) ? Math.max(0, Math.min(SHIELD_MAX, s.shields)) : 0;
  o.shielded = (Array.isArray(s.shielded) ? s.shielded : []).filter(isDate).filter(d => d < today).sort().filter((d, i, a) => a.indexOf(d) === i).slice(-100);
  return o;
}
const counts = (st, d) => (st.days[d] && st.days[d].done) || st.shielded.includes(d);

/** Use shields for missed days just before today, if the streak behind them is worth saving. Returns a new store. */
export function applyShields(st, today) {
  let s = { ...st, shielded: [...st.shielded] };
  const missed = [];
  for (let d = addDays(today, -1); !counts(s, d) && missed.length <= SHIELD_MAX; d = addDays(d, -1)) missed.push(d);
  const before = addDays(today, -1 - missed.length);
  if (!missed.length || missed.length > s.shields || !counts(s, before)) return s;
  return { ...s, shields: s.shields - missed.length, shielded: [...s.shielded, ...missed].sort() };
}
/** Days in a row up to today (today counts once it is finished; an unfinished today does not break it). */
export function streak(st, today) {
  let n = 0, d = counts(st, today) ? today : addDays(today, -1);
  while (counts(st, d)) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(st) {
  const all = [...new Set([...Object.keys(st.days).filter(d => st.days[d].done), ...st.shielded])].sort();
  let best = 0, run = 0, prev = null;
  all.forEach(d => { run = prev && dayDiff(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return best;
}
export function stats(st) {
  const played = Object.values(st.days).filter(d => d.done), won = played.filter(d => d.won);
  const dist = Array.from({ length: TRIES }, (_, i) => won.filter(d => d.guesses.length === i + 1).length);
  return { played: played.length, won: won.length, dist };
}
/** Buy one shield with permata from the shop wallet ({ gems }). */
export function buyShield(st, wallet) {
  if (st.shields >= SHIELD_MAX) return { ok: false, reason: 'full' };
  if ((wallet.gems || 0) < SHIELD_PRICE) return { ok: false, reason: 'short', need: SHIELD_PRICE - (wallet.gems || 0) };
  return { ok: true, store: { ...st, shields: st.shields + 1 }, wallet: { ...wallet, gems: wallet.gems - SHIELD_PRICE } };
}
