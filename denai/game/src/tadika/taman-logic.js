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
export function lebahRound(r, prev, miss, rnd = Math.random) {
  const target = pickNumber(1, 9, prev, miss, rnd);
  const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => n !== target), rnd).slice(0, r < 2 ? 2 : 3);
  return { target, nums: shuffle([target, ...others], rnd), say: `Cari nombor ${WORDS[target]}!` };
}

// Ketik dan Kira: tap each ladybug to count it (1-5 in rounds 1-2, then 1-8), then choose how many. Three choices, all >= 1.
export function kiraRound(r, prev, miss, rnd = Math.random) {
  const n = pickNumber(1, r < 2 ? 5 : 8, prev, miss, rnd);
  const opts = new Set([n, n + 1]); opts.add(n > 1 ? n - 1 : n + 2);
  return { n, options: [...opts].sort((a, b) => a - b), say: 'Ketik setiap kepik dan kira!' };   // in counting order, like a number line
}
