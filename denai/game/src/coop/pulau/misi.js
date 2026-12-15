// Misi Berdua: the replayable co-op mode (Dec 2026). A mission map has a few maths stations; every round the server picks
// a random question type and fresh numbers for each station, so the same map plays differently every time (like a round
// of a party game on one map). Pure, seeded (no Math.random here): the server passes a seed, the tests pass their own.
//
// A station asks two linked questions, A and B, on one board. Each answer is set on its own dial (Aksi: +1 facing right,
// −1 facing left), then both "Semak" levers, 12 tiles apart, are pulled within 2 s: one player cannot do it alone. Dial
// values are whole numbers; `fmt` says how a page shows them: 'n' as is, 't' in tenths (perpuluhan), 'd' as 10° steps.
// The answers never leave the server (publicMission leaves them out).

export function rng(seed) {   // mulberry32
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, list) => list[Math.floor(r() * list.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const sgn = (n) => (n < 0 ? `(−${-n})` : String(n));
const dec = (t) => (t / 10).toFixed(1);

/** How a page shows a dial value. */
export const show = (v, fmt) => (fmt === 't' ? dec(v) : fmt === 'd' ? `${v * 10}°` : String(v));

// Each maker returns { type, topic, title, lines: [A line, B line], A: dial, B: dial, ans: [a, b] }; dial = { min, max, fmt }.
export const TYPES = {
  integer(r) {
    let p, q;
    do { p = int(r, -8, 8); q = int(r, -8, 8); } while (!p || !q || p + q === 0 || Math.abs(p + q) > 12 || Math.abs(p - q) > 12 || p === q || (p > 0 && q > 0));
    const D = { min: -12, max: 12, fmt: 'n' };
    return { topic: 'Integer', title: 'Integer', lines: [`A = ${sgn(p)} + ${sgn(q)}`, `B = ${sgn(p)} − ${sgn(q)}`], A: D, B: D, ans: [p + q, p - q] };
  },
  fstb(r) {
    const [a, b] = pick(r, [[4, 6], [6, 9], [4, 10], [6, 8], [8, 12], [3, 4], [6, 10], [2, 9], [10, 15], [4, 14]]);
    const D = { min: 0, max: 30, fmt: 'n' }, f = gcd(a, b);
    return { topic: 'FSTB dan GSTK', title: `${a} dan ${b}`, lines: [`A = FSTB ${a} dan ${b}`, `B = GSTK ${a} dan ${b}`], A: D, B: D, ans: [f, (a * b) / f] };
  },
  pecahan(r) {
    const b = int(r, 2, 5), a = int(r, 1, b - 1), k = int(r, 2, 4), m = int(r, 2, 4);
    const D = { min: 0, max: 20, fmt: 'n' };
    return { topic: 'Pecahan setara', title: `${a}/${b}`, lines: [`${a}/${b} = A/${b * k}`, `${a}/${b} = ${a * m}/B`], A: D, B: D, ans: [a * k, b * m] };
  },
  perpuluhan(r) {
    let x, y, z, w;
    do { x = int(r, 2, 12); y = int(r, 2, 9); z = int(r, 8, 20); w = int(r, 1, 9); } while (x + y > 20 || z - w < 1 || x % 10 === 0 || z % 10 === 0);
    const D = { min: 0, max: 20, fmt: 't' };
    return { topic: 'Perpuluhan', title: 'Perpuluhan', lines: [`A = ${dec(x)} + ${dec(y)}`, `B = ${dec(z)} − ${dec(w)}`], A: D, B: D, ans: [x + y, z - w] };
  },
  nisbah(r) {
    let a, b; do { a = int(r, 1, 5); b = int(r, 2, 5); } while (a === b || gcd(a, b) !== 1);
    const k = int(r, 2, 4), m = int(r, 2, 4);
    const D = { min: 0, max: 20, fmt: 'n' };
    return { topic: 'Nisbah', title: `${a} : ${b}`, lines: [`${a} : ${b} = A : ${b * k}`, `${a} : ${b} = ${a * m} : B`], A: D, B: D, ans: [a * k, b * m] };
  },
  persamaan(r) {
    const x = int(r, 2, 12), c = int(r, 2, 9), y = int(r, 2, 8), m = int(r, 2, 3), e = int(r, 1, 7);
    const D = { min: 0, max: 15, fmt: 'n' };
    return { topic: 'Persamaan linear', title: 'Cari nilai', lines: [`A + ${c} = ${x + c}`, `${m}B + ${e} = ${m * y + e}`], A: D, B: D, ans: [x, y] };
  },
  sudut(r) {
    const a = int(r, 3, 15), b = int(r, 1, 8);   // in 10° steps: x + a = 180°, y + b = 90°
    const D = { min: 0, max: 18, fmt: 'd' };
    return { topic: 'Sudut', title: 'Sudut', lines: [`A + ${a * 10}° = 180°`, `B + ${b * 10}° = 90°`], A: D, B: D, ans: [18 - a, 9 - b] };
  },
};
export const TYPE_IDS = Object.keys(TYPES);

/** A new round: a different question type for each station (as long as there are types), fresh numbers. With `need`
 *  below the number of stations (map Lombong), only `need` of them, picked at random, are open this round: the others
 *  are closed (`off`), so the team's route through the map changes from round to round. */
export function makeMission(seed, stationIds, need = stationIds.length) {
  const r = rng(seed), types = [...TYPE_IDS];
  for (let i = types.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
  need = Math.max(1, Math.min(need, stationIds.length));
  let open = stationIds;
  if (need < stationIds.length) {   // drawn after the types, so a map with every station open plays the same as before
    const ids = [...stationIds];
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    open = stationIds.filter((id) => ids.slice(0, need).includes(id));
  }
  const stations = {};
  stationIds.forEach((id) => {
    const i = open.indexOf(id);
    if (i < 0) { stations[id] = { off: true, done: false }; return; }
    const type = types[i % types.length], q = TYPES[type](r); stations[id] = { type, ...q, v: [startOf(q.A), startOf(q.B)], done: false };
  });
  return { seed, need, stations, wrong: 0 };
}
const startOf = (D) => (D.min <= 0 && D.max >= 0 ? 0 : D.min);

/** Turn a dial one step (+1 or −1), wrapping round at its ends. */
export function turn(st, part, d) {
  if (st.off) return 0;
  const D = part === 0 ? st.A : st.B, span = D.max - D.min + 1;
  st.v[part] = D.min + ((((st.v[part] - D.min + d) % span) + span) % span);
  return st.v[part];
}
/** Both dials checked: which are right. */
export function check(st) { if (st.off) return { ok: false, a: false, b: false }; const a = st.v[0] === st.ans[0], b = st.v[1] === st.ans[1]; return { ok: a && b, a, b }; }
export const solvedCount = (m) => Object.values(m.stations).filter((s) => s.done).length;

/** What the pages see: everything but the answers. */
export function publicMission(m) {
  const stations = {};
  for (const [id, s] of Object.entries(m.stations)) stations[id] = s.off ? { off: true, done: false } : { type: s.type, topic: s.topic, title: s.title, lines: s.lines, A: s.A, B: s.B, v: [...s.v], done: s.done };
  return { need: m.need, wrong: m.wrong, solved: solvedCount(m), stations };
}
// Cabaran Harian: one round a day, the same for every team. The day turns at midnight Malaysia time (UTC+8).
export const dayNo = (now = Date.now()) => Math.floor((now + 8 * 3600e3) / 86400e3);
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
export const dayLabel = (day) => { const d = new Date(day * 86400e3); return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]}`; };
export const dailySeed = (day) => ((Math.imul(day, 2654435761) ^ 0x5bd1e995) >>> 0) || 1;

/** Stars for a finished round: 1 for finishing, 1 for at most one wrong check, 1 for beating the target time. */
export const misiStars = (target, { wrong, time }) => 1 + (wrong <= 1 ? 1 : 0) + (target && time <= target ? 1 : 0);
