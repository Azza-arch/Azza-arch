// K1 "Katak makan lalat": round rules, kept free of the DOM so they can be unit-tested.
// Five levels (proposal K1): count 1-5, count 6-10, more/fewer, add within 10, subtract within 10. Five rounds per level.
// Nothing here is ever "wrong": a level only describes what the frog wants and what the right answer is.

export const WORDS = ['kosong', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan', 'sepuluh'];
export const ROUNDS = 5;
export const MAX_FLIES = 12;

export const LEVELS = [
  { id: 1, kind: 'feed', title: 'Kira 1 hingga 5', lo: 1, hi: 5, tray: 5 },
  { id: 2, kind: 'feed', title: 'Kira 6 hingga 10', lo: 6, hi: 10, tray: 10 },
  { id: 3, kind: 'compare', title: 'Lebih atau kurang', lo: 1, hi: 9 },
  { id: 4, kind: 'add', title: 'Tambah', hi: 10 },
  { id: 5, kind: 'sub', title: 'Tolak', hi: 10 },
];

export const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

// three distinct choices in 0..10, one of them the answer, in shuffled order
export function choices(answer, rnd) {
  const set = new Set([answer]);
  for (const d of [1, -1, 2, -2, 3]) { if (set.size === 3) break; const v = answer + d; if (v >= 0 && v <= 10) set.add(v); }
  const a = [...set];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// one round. feed/add/sub: the child taps `target` flies into the tray (which starts with `pre`); add/sub then ask a number.
// compare: two frogs already ate `left` and `right` flies; the child taps the frog that ate more (or fewer).
export function makeRound(level, rnd, prev = null) {
  const L = typeof level === 'number' ? LEVELS[level - 1] : level;
  if (L.kind === 'feed') {
    let n; do { n = int(rnd, L.lo, L.hi); } while (n === prev && L.hi > L.lo);
    const flies = Math.min(MAX_FLIES, n + int(rnd, 2, 3));
    return { kind: 'feed', key: n, target: n, pre: 0, tray: L.tray, flies, say: `Katak lapar! Beri katak ${WORDS[n]} lalat.` };
  }
  if (L.kind === 'add') {
    let a, b; do { a = int(rnd, 1, 6); b = int(rnd, 1, Math.min(4, L.hi - a)); } while (a + b === prev);
    const sum = a + b;
    return { kind: 'add', key: sum, target: b, pre: a, tray: sum > 5 ? 10 : 5, flies: Math.min(MAX_FLIES, b + int(rnd, 2, 3)), answer: sum, options: choices(sum, rnd),
      say: `Katak sudah makan ${WORDS[a]} lalat. Beri ${WORDS[b]} lagi.`, ask: 'Berapa lalat semuanya?' };
  }
  if (L.kind === 'sub') {
    let t, e; do { t = int(rnd, 4, L.hi); e = int(rnd, 1, Math.min(5, t - 1)); } while (t - e === prev);
    return { kind: 'sub', key: t - e, target: e, pre: 0, tray: e > 5 ? 10 : 5, flies: t, answer: t - e, options: choices(t - e, rnd),
      say: `Ada ${WORDS[t]} lalat. Katak makan ${WORDS[e]}.`, ask: 'Berapa lalat masih terbang?' };
  }
  // compare
  let x, y; do { x = int(rnd, L.lo, L.hi); y = int(rnd, L.lo, L.hi); } while (Math.abs(x - y) < 1 || (prev && x * 100 + y === prev));
  const more = rnd() < 0.5;
  return { kind: 'compare', key: x * 100 + y, left: x, right: y, more, answer: (x > y) === more ? 'left' : 'right',
    say: more ? 'Katak mana makan lebih banyak lalat?' : 'Katak mana makan lebih sedikit lalat?' };
}

// what a tap on a flying fly does, given how many the frog has eaten this round
export function tapFly(round, eaten) {
  if (round.kind === 'compare') return { eat: false };
  if (eaten >= round.target) return { eat: false, full: true };
  const now = eaten + 1;
  return { eat: true, eaten: now, inTray: round.pre + now, done: now === round.target };
}
