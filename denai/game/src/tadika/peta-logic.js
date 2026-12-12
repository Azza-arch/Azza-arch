// Fasa 1 KidDenai: the Taman map (10 levels), the sticker book and the soft daily limit. Pure rules, no DOM, so they can be
// unit-tested. Owner decision (Dec 2026, riset "map, level dan sebab pemain kembali"): no streak that can be lost; stickers
// only ever grow; after 15 minutes of play in a day the frog gets sleepy (a parent can add 5 minutes at a time).
// Levels reuse the three Taman games with a narrower range; level 10 is the Jejak Nombor board (Siegler & Ramani 2008: a
// straight 1-10 number board, saying each number while moving).

export const TAMAN = [
  { n: 1, game: 'lebah', title: 'Kenal 1, 2, 3', lo: 1, hi: 3, bees: 3 },
  { n: 2, game: 'kira', title: 'Kira hingga 3', lo: 1, hi: 3 },
  { n: 3, game: 'katak', title: 'Beri katak 1 hingga 3', level: { id: 3, kind: 'feed', title: 'Kira 1 hingga 3', lo: 1, hi: 3, tray: 5 } },
  { n: 4, game: 'lebah', title: 'Kenal 1 hingga 5', lo: 1, hi: 5, bees: 3 },
  { n: 5, game: 'kira', title: 'Kira hingga 5', lo: 1, hi: 5 },
  { n: 6, game: 'katak', title: 'Beri katak 1 hingga 5', level: { id: 6, kind: 'feed', title: 'Kira 1 hingga 5', lo: 1, hi: 5, tray: 5 } },
  { n: 7, game: 'lebah', title: 'Cari 1 hingga 7', lo: 1, hi: 7, bees: 4 },
  { n: 8, game: 'kira', title: 'Kira 3 hingga 6', lo: 3, hi: 6 },
  { n: 9, game: 'katak', title: 'Lebih atau kurang', level: { id: 9, kind: 'compare', title: 'Lebih atau kurang', lo: 1, hi: 5 } },
  { n: 10, game: 'jejak', title: 'Jejak Nombor 1 hingga 10' },
];
export const MAP_NAME = 'Taman';

/** "Main bebas" follows the map: a free game uses the widest range of the map levels done so far for that game (the first
 *  level's range before any), and its full range once the whole map is done. Ketik dan Kira never asks about one ladybug. */
export function freeRange(game, done = []) {
  if (mapDone(done)) return game === 'kira' ? { lo: 2 } : {};
  const mine = TAMAN.filter(L => L.game === game), got = mine.filter(L => done.includes(L.n)), L = got.length ? got[got.length - 1] : mine[0];
  if (!L) return {};
  if (game === 'lebah') return { lo: 1, hi: L.hi, bees: L.hi <= 3 ? 3 : 0 };
  if (game === 'kira') return { lo: 2, hi: Math.max(3, L.hi) };
  return {};
}
export const LIMIT_MS = 15 * 60e3, EXTRA_MS = 5 * 60e3, MAX_EXTRA_MS = 60 * 60e3, LEVEL_CAP_MS = 10 * 60e3;

export const blankPeta = () => ({ done: [], days: [], time: { day: null, ms: 0, extra: 0 } });

/** Each level with its state: done, open (playable, not done yet) or locked. Levels open in order; done ones can be replayed. */
export function mapState(done) {
  const d = new Set(done); let open = true;
  return TAMAN.map(L => {
    const state = d.has(L.n) ? 'done' : open ? 'open' : 'locked';
    if (!d.has(L.n)) open = false;
    return { ...L, state };
  });
}
export const isOpen = (done, n) => { const L = mapState(done).find(x => x.n === n); return !!L && L.state !== 'locked'; };
export const nextLevel = done => (mapState(done).find(x => x.state === 'open') || null);
export const mapDone = done => TAMAN.every(L => done.includes(L.n));

/** A finished level: mark it done and add today to the sticker days (once a day). Returns { peta, newSticker, newMap }. */
export function finishLevel(peta, n, today) {
  const p = { ...peta, done: [...peta.done], days: [...peta.days] };
  const wasMap = mapDone(p.done);
  if (!p.done.includes(n)) p.done.push(n);
  p.done.sort((a, b) => a - b);
  const newSticker = !p.days.includes(today);
  if (newSticker) p.days.push(today);
  return { peta: p, newSticker, newMap: !wasMap && mapDone(p.done) };
}

// ---------- stickers ----------
// Kenney sprites (CC0) on coloured discs. One per day played, then one big one when the Taman map is done.
export const STICKER_PICS = ['bee_a', 'ladybug_rest', 'frog_idle', 'fly_a', 'mushroom_red', 'bee_b', 'ladybug_walk_a', 'frog_jump', 'mushroom_brown', 'fly_b'];
export const STICKER_TINTS = ['#FFE27A', '#FFB4A2', '#B8E986', '#9FE8FF', '#D7B8FF'];
export function stickers(peta) {
  const out = peta.days.map((date, i) => ({ kind: 'day', i: i + 1, date, pic: STICKER_PICS[i % STICKER_PICS.length], tint: STICKER_TINTS[i % STICKER_TINTS.length] }));
  if (mapDone(peta.done)) out.push({ kind: 'map', name: MAP_NAME, pic: 'gem_blue', tint: '#9FE8FF' });
  return out;
}
/** Slots shown in the book: what is collected, then empty ones up to the next ten (at least ten). */
export const bookSlots = count => Math.max(10, Math.ceil((count + 1) / 10) * 10);

// ---------- soft daily limit ----------
const today0 = (t, today) => (t && t.day === today ? t : { day: today, ms: 0, extra: 0 });
export const playedToday = (t, today) => today0(t, today).ms;
export const limitToday = (t, today) => LIMIT_MS + today0(t, today).extra;
export const sleepy = (t, today) => playedToday(t, today) >= limitToday(t, today);
/** Add play time (one level counts at most LEVEL_CAP_MS, so a screen left open does not eat the day). */
export function addTime(t, today, ms) {
  const c = today0(t, today);
  return { ...c, ms: c.ms + Math.max(0, Math.min(LEVEL_CAP_MS, ms || 0)) };
}
/** A parent adds 5 more minutes (counted from now, at most an hour of extra time a day). */
export function addExtra(t, today) {
  const c = today0(t, today);
  const extra = Math.min(MAX_EXTRA_MS, Math.max(c.extra, c.ms - LIMIT_MS) + EXTRA_MS);
  return { ...c, extra };
}

// ---------- Jejak Nombor ----------
export const BOARD = 10;
/** The spinner: 1 or 2. */
export const spin = (rnd = Math.random) => (rnd() < 0.5 ? 1 : 2);
/** Where a spin takes the token (never past the end). */
export const stepTo = (pos, steps) => Math.min(BOARD, pos + steps);
