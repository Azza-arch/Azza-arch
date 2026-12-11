// K2 round rules for Tangkap Lebah and Ketik dan Kira (pure, no DOM). Taken from the zip's Taman Nombor (kids_games.js):
// numbers the child missed come back more often, and never the same number twice in a row. Here the miss counts live only
// for the page visit (no save yet).
import { WORDS } from './katak-logic.js';
export const ROUNDS = 5;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// a number in [lo, hi]: each miss adds weight (at most 3 misses count); never `prev`
export function pickNumber(lo, hi, prev, miss = {}, rnd = Math.random) {
  const bag = [];
  for (let n = lo; n <= hi; n++) if (n !== prev) for (let k = 0; k < 1 + Math.min(3, miss[n] || 0) * 2; k++) bag.push(n);
  return bag[Math.floor(rnd() * bag.length)];
}

// Tangkap Lebah: hear a number (1-9), catch the bee that carries it. Rounds 1-2: three bees; later: four.
// A map level (peta-logic.js) can narrow it: { lo, hi, bees } (bees: how many in every round).
export function lebahRound(r, prev, miss, rnd = Math.random, { lo = 1, hi = 9, bees = 0 } = {}) {
  const target = pickNumber(lo, hi, prev, miss, rnd), pool = [];
  for (let n = lo; n <= hi; n++) if (n !== target) pool.push(n);
  const others = shuffle(pool, rnd).slice(0, (bees || (r < 2 ? 3 : 4)) - 1);
  return { target, nums: shuffle([target, ...others], rnd), say: `Cari nombor ${WORDS[target]}!` };
}

// Ketik dan Kira: tap each ladybug to count it (1-5 in rounds 1-2, then 1-8), then choose how many. Three choices, all >= 1.
// A map level can set { lo, hi } for every round.
export function kiraRound(r, prev, miss, rnd = Math.random, { lo = 1, hi = 0 } = {}) {
  const n = pickNumber(lo, hi || (r < 2 ? 5 : 8), prev, miss, rnd);
  const opts = new Set([n, n + 1]); opts.add(n > 1 ? n - 1 : n + 2);
  return { n, options: [...opts].sort((a, b) => a - b), say: 'Ketik setiap kepik dan kira!' };   // in counting order, like a number line
}
