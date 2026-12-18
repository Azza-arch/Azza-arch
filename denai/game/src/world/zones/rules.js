// The maths behind the DENAI map puzzles, worked in the world (no dialogs). Pure functions, so the unit tests can check them.
// Every `text` is one short line for the mascot's toast (it must fit on a phone held sideways).

export const fmtInt = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

// Zone 1a: the mine lift. It starts at floor 0; the key is on floor −4; the lift only goes down 3 or up 2.
export const LIFT = { start: 0, key: -4, down: -3, up: 2, top: 0, bottom: -6 };
export function liftMove(floor, d, L = LIFT) {   // L: the lift's numbers (the Dunia levels use their own)
  const to = floor + d;
  if (to < L.bottom) return { floor, ok: false, text: `Tiada tingkat ${fmtInt(to)}. Paling bawah ${fmtInt(L.bottom)}.` };
  if (to > L.top) return { floor, ok: false, text: 'Lif sudah di atas. Tiada tingkat lebih tinggi.' };
  return { floor: to, ok: to === L.key, text: `${fmtInt(floor)} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${fmtInt(to)}` };
}

// Zone 2: cut two logs (12 m and 18 m) into planks that are all the same length, with nothing left over, as long as possible:
// only the FSTB works (shorter planks fall between the river piers; longer ones leave an offcut).
export const SAW = { logs: [12, 18], best: 6, max: 9 };
export function sawLine(len, L) {   // what one log turns into, e.g. "12 m = 4 + 4 + 4 ✓" or "18 m = 4 + 4 + 4 + 4 + baki 2 ✗"
  const n = Math.floor(len / L), rest = len % L;
  const parts = n <= 6 ? Array(n).fill(L).join(' + ') : `${n} × ${L}`;
  return `${len} m = ${parts}${rest ? ` + baki ${rest}` : ''} ${rest ? '✗' : '✓'}`;
}
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => a / gcd(a, b) * b;
export function sawCut(L, logs) {   // logs: the two lengths (the Dunia 2 levels use their own); the best cut is their FSTB
  const [a, b] = Array.isArray(logs) ? logs : SAW.logs, best = gcd(a, b), rest = a % L + b % L, n = Math.floor(a / L) + Math.floor(b / L);
  if (rest) return { ok: false, n, text: `Ada baki kayu terbuang. Cuba panjang lain.` };
  // the river has a pier under every plank joint, one FSTB apart: a shorter plank does not reach from pier to pier and falls in
  if (L < best) return { ok: false, short: true, n, text: `Papan ${L} m tak sampai tiang ke tiang. Lebih panjang!` };
  return { ok: true, best: true, n, text: `${a / L} + ${b / L} = ${n} papan ${L} m. Tiada baki!` };
}

// Zone 3: platform A drops every 4 s, B every 6 s. Set the jump clock to a moment when both are down together.
export const KSTK = { a: 4, b: 6, best: 12, max: 24 };
export function kstkCheck(T, K) {   // K: the two periods (the Dunia 2 levels use their own); the best clock is their GSTK
  if (!K || !K.a) K = KSTK;   // also when called from Array.map (an index, not periods)
  const A = T % K.a === 0, B = T % K.b === 0;
  if (!(A && B)) return { ok: false, text: `Saat ${T}: ${A ? 'A turun' : 'A di atas'}, ${B ? 'B turun' : 'B di atas'}.` };
  return { ok: true, best: T === lcm(K.a, K.b), text: `Saat ${T}: A dan B turun serentak!` };
}

// Dunia 3: number stones over a river. A stone holds if its number fits the rule, else it sinks: common multiples ('cm') or common
// factors ('cf') of a and b.
// Dunia 4 adds 'eq': stones carry ratios "p:q", and a stone holds if p : q is equivalent to a : b.
const ratioOf = n => String(n).split(':').map(Number);
// Dunia 5 adds 'sol': stones carry simple linear equations ("2x+1=7", "x-2=3", "3x=9"); a stone holds if x = r.x makes it true.
export function eqParse(e) {
  const m = /^(\d*)x(?:([+-])(\d+))?=(\d+)$/.exec(String(e)); if (!m) return null;
  return { a: m[1] ? +m[1] : 1, b: m[2] ? (m[2] === '-' ? -m[3] : +m[3]) : 0, c: +m[4] };
}
export const eqShow = e => String(e).replace(/-/g, '−').replace(/([+=−])/g, ' $1 ');
// Dunia 3 (Fasa A: Ungkapan algebra) adds 'val' and 'same'. Stones carry linear expressions in x, written plain ("2x+5", "3(x+1)",
// "4x-1", "3x+2x+2"). 'val': a stone holds if its value at x = r.x is r.v. 'same': a stone holds if it equals the expression r.e
// for every x (two values of x are enough for a linear expression).
export function exprVal(e, x) {   // the value of a linear expression in x, or null if it is not one this game writes
  const src = String(e).replace(/\s+/g, '').replace(/−/g, '-'); let i = 0, total = 0;
  if (!/^[-+]?[\dx(]/.test(src)) return null;
  while (i < src.length) {
    let sign = 1; if (src[i] === '+' || src[i] === '-') { sign = src[i] === '-' ? -1 : 1; i++; }
    const m = /^(\d*)(x|\(([-+]?\d*x?(?:[-+]\d*x?)*)\))?/.exec(src.slice(i)); if (!m || !m[0]) return null;
    const k = m[1] === '' ? 1 : +m[1];
    if (!m[2]) { if (m[1] === '') return null; total += sign * k; }
    else if (m[2] === 'x') total += sign * k * x;
    else { const inner = exprVal(m[3], x); if (inner === null) return null; total += sign * k * inner; }
    i += m[0].length;
  }
  return total;
}
export const exprShow = e => String(e).replace(/-/g, '−').replace(/([+−])/g, ' $1 ').replace(/^ − /, '−').replace(/\( /g, '(');
const sameExpr = (a, b) => [1, 2].every(x => exprVal(a, x) !== null && exprVal(a, x) === exprVal(b, x));
// Dunia 6 (Fasa B, Tingkatan 2): a stone holds if its number is a term of the sign's sequence a, a + d, a + 2d, ...
export const seqShow = (a, d, k = 3) => Array.from({ length: k }, (_, i) => a + i * d).join(', ') + ', …';
export const seqIndex = (n, r) => { const q = (Number(n) - r.a) / r.d; return Number.isInteger(q) && q >= 0 ? q + 1 : 0; };
// Dunia 7 (Fasa B): a stone holds if it is a factorisation k(ax + b), k > 1, of the sign's expression
const isFactored = n => /^\d+\(/.test(String(n)) && Number(String(n).match(/^\d+/)[0]) > 1;
// Dunia 8 (Fasa B): stones are points (x, y). 'line' holds a point on y = mx + c; 'grad' a point B with AB of gradient m.
export const ptOf = n => { const m = /^\((-?\d+),\s*(-?\d+)\)$/.exec(String(n).replace(/−/g, '-')); return m ? [+m[1], +m[2]] : null; };
export const ptShow = n => { const [x, y] = ptOf(n); return `(${x}, ${y})`.replace(/-/g, '−'); };
export const lineShow = (m, c) => `y = ${m === 1 ? '' : m === -1 ? '−' : m}x${c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : ''}`.replace(/-/g, '−');
const sgn = v => String(v).replace(/-/g, '−'), par = v => (v < 0 ? `(${sgn(v)})` : String(v));
const frac = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(Math.abs(p), q) || 1; return q / g === 1 ? sgn(p / g) : `${sgn(p / g)}/${q / g}`; };
// Dunia 9 (Fasa B): 'laju' stones are 'd/t' (km in hours): they hold if d ÷ t is the sign's speed. 'pecut' stones are 'u>v/t'
// (from u m/s to v m/s in t s): they hold if (v − u) ÷ t is the sign's acceleration.
export const lajuOf = n => { const m = /^(\d+)\/(\d+)$/.exec(String(n)); return m ? [+m[1], +m[2]] : null; };
export const pecutOf = n => { const m = /^(\d+)>(\d+)\/(\d+)$/.exec(String(n)); return m ? [+m[1], +m[2], +m[3]] : null; };
// Dunia 10 (Fasa B): 'min' and 'median' stones are three numbers 'a,b,c': they hold if their mean (or median) is the sign's.
export const setOf = n => String(n).split(',').map(Number);
const medianOf = xs => [...xs].sort((a, b) => a - b)[xs.length >> 1];
// Tingkatan 1 KP2027: 'pai' stones are 'k>ang' (k pupils of n drawn as a sector of ang degrees): they hold if k/n × 360° = ang.
// 'tri' stones are three angles 'a,b,c': they hold if they can be a triangle's (a + b + c = 180°).
export const paiOf = n => String(n).split('>').map(Number);
// Dunia 11 (Fasa D, Tingkatan 3): 'idx' stones are two indices of the sign's base: 'm*n' (aᵐ × aⁿ), 'm/n' (aᵐ ÷ aⁿ) or 'm^n'
// ((aᵐ)ⁿ). A stone holds if the laws of indices give the sign's index p.
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
// Dunia 12 (Fasa D): 'faedah' stones are 'P>t' (RM P saved for t years); they hold if the simple interest P × r% × t is the sign's I.
// Dunia 13 (Fasa D): 'trig' stones are right triangles 'o,a,h' (opposite θ, adjacent θ, hypotenuse); they hold if the sign's ratio
// (sin o/h, kos a/h, tan o/a) of the triangle is p/q.
export const TRIG = { sin: ([o, , h]) => [o, h], kos: ([, a, h]) => [a, h], tan: ([o, a]) => [o, a] };
const redFr = (p, q) => { const g = gcd(p, q); return `${p / g}/${q / g}`; };
export const faedahOf = n => String(n).split('>').map(Number);
export const rm = n => 'RM' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const idxOf = n => { const m = /^(\d+)([*/^])(\d+)$/.exec(String(n)); return m ? { m: +m[1], op: m[2], n: +m[3] } : null; };
export const idxVal = I => (I.op === '*' ? I.m + I.n : I.op === '/' ? I.m - I.n : I.m * I.n);
const idxShow = (b, I) => (I.op === '^' ? `(${b}${sup(I.m)})${sup(I.n)}` : `${b}${sup(I.m)} ${I.op === '*' ? '×' : '÷'} ${b}${sup(I.n)}`);
const idxHow = (b, I) => `${b}${sup(I.m)}${I.op === '*' ? '⁺' : I.op === '/' ? '⁻' : 'ˣ'}${sup(I.n)}`;
export const stoneTag = (n, r) => { if (r.kind === 'trig') { const [o, a, h] = setOf(n); return `${o}, ${a}\nh ${h}`; } if (r.kind === 'faedah') { const [P, t] = faedahOf(n); return `RM${P}\n${t} th`; } if (r.kind === 'idx') { const I = idxOf(n); return I.op === '^' ? `(${r.b}${sup(I.m)})${sup(I.n)}` : `${r.b}${sup(I.m)}\n${I.op === '*' ? '×' : '÷'} ${r.b}${sup(I.n)}`; } if (r.kind === 'pai') { const [k, a] = paiOf(n); return `${k} murid\n${a}°`; } if (r.kind === 'tri') { const [a, b, c] = setOf(n); return `${a}°,${b}°\n${c}°`; } if (r.kind === 'laju') { const [d, t] = lajuOf(n); return `${d} km\n${t} j`; } if (r.kind === 'pecut') { const [u, v, t] = pecutOf(n); return `${u}→${v}\n${t} s`; } return null; };
export const stoneOk = (n, r) => {
  if (r.kind === 'trig') { const [x, y] = TRIG[r.fn](setOf(n)); return x * r.q === y * r.p; }
  if (r.kind === 'faedah') { const [P, t] = faedahOf(n); return P * r.r * t === r.I * 100; }
  if (r.kind === 'idx') { const I = idxOf(n); return !!I && idxVal(I) === r.p; }
  if (r.kind === 'pai') { const [k, a] = paiOf(n); return k * 360 === a * r.n; }
  if (r.kind === 'tri') { const xs = setOf(n); return xs.length === 3 && xs.every(v => v > 0) && xs[0] + xs[1] + xs[2] === 180; }
  if (r.kind === 'min') { const xs = setOf(n); return xs.reduce((a, b) => a + b, 0) === r.m * xs.length; }
  if (r.kind === 'median') return medianOf(setOf(n)) === r.m;
  if (r.kind === 'laju') { const L = lajuOf(n); return !!L && L[0] === r.v * L[1]; }
  if (r.kind === 'pecut') { const P = pecutOf(n); return !!P && P[1] - P[0] === r.a * P[2]; }
  if (r.kind === 'line') { const P = ptOf(n); return !!P && P[1] === r.m * P[0] + r.c; }
  if (r.kind === 'grad') { const P = ptOf(n); return !!P && P[0] !== r.ax && (P[1] - r.ay) === r.m * (P[0] - r.ax); }
  if (r.kind === 'seq') return seqIndex(n, r) > 0;
  if (r.kind === 'fac') return isFactored(n) && sameExpr(n, r.e);
  if (r.kind === 'val') return exprVal(n, r.x) === r.v;
  if (r.kind === 'same') return sameExpr(n, r.e);
  if (r.kind === 'sol') { const q = eqParse(n); return !!q && q.a * r.x + q.b === q.c; }
  if (r.kind === 'eq') { const [p, q] = ratioOf(n); return p * r.b === q * r.a; }
  return r.kind === 'cm' ? n % r.a === 0 && n % r.b === 0 : r.a % n === 0 && r.b % n === 0;
};
export const stoneRule = r => (r.kind === 'trig' ? `dengan ${r.fn} θ = ${r.p}/${r.q}` : r.kind === 'faedah' ? `dengan faedah ${rm(r.I)}` : r.kind === 'idx' ? `bernilai ${r.b}${sup(r.p)}` : r.kind === 'pai' ? `sektor betul untuk ${r.n} murid` : r.kind === 'tri' ? 'sudut sebuah segi tiga' : r.kind === 'min' ? `dengan min ${r.m}` : r.kind === 'median' ? `dengan median ${r.m}` : r.kind === 'laju' ? `dengan laju ${r.v} km/j` : r.kind === 'pecut' ? `dengan pecutan ${sgn(r.a)} m/s²` : r.kind === 'line' ? `pada garis ${lineShow(r.m, r.c)}` : r.kind === 'grad' ? `dengan kecerunan ${sgn(r.m)} dari A(${sgn(r.ax)}, ${sgn(r.ay)})` : r.kind === 'fac' ? `faktor bagi ${exprShow(r.e)}` : r.kind === 'seq' ? `sebutan jujukan ${seqShow(r.a, r.d)}` : r.kind === 'val' ? `bernilai ${r.v} bila x = ${r.x}` : r.kind === 'same' ? `sama dengan ${exprShow(r.e)}` : r.kind === 'sol' ? `benar bila x = ${r.x}` : r.kind === 'eq' ? `nisbah setara ${r.a} : ${r.b}` : `${r.kind === 'cm' ? 'gandaan' : 'faktor'} sepunya ${r.a} dan ${r.b}`);
export function stoneCheck(n, r) {
  if (r.kind === 'trig') {   // "tan θ = 6/8 = 3/4 ✓"
    const [x, y] = TRIG[r.fn](setOf(n)), v = redFr(x, y), how = `${r.fn} θ = ${x}/${y}${v === `${x}/${y}` ? '' : ` = ${v}`}`;
    return stoneOk(n, r) ? { ok: true, text: `${how} ✓` } : { ok: false, text: `${how}, bukan ${r.p}/${r.q}. Batu tenggelam!` };
  }
  if (r.kind === 'faedah') {   // "RM600 × 5% × 2 = RM60 ✓"
    const [P, t] = faedahOf(n), I = P * r.r * t / 100, how = `${rm(P)} × ${r.r}% × ${t} = ${rm(I)}`;
    return I === r.I ? { ok: true, text: `${how} ✓` } : { ok: false, text: `${how}, bukan ${rm(r.I)}. Batu tenggelam!` };
  }
  if (r.kind === 'idx') {   // "2³ × 2⁴ = 2³⁺⁴ = 2⁷ ✓"
    const I = idxOf(n), v = idxVal(I), how = `${idxShow(r.b, I)} = ${idxHow(r.b, I)} = ${r.b}${sup(v)}`;
    return v === r.p ? { ok: true, text: `${how} ✓` } : { ok: false, text: `${how}, bukan ${r.b}${sup(r.p)}. Batu tenggelam!` };
  }
  if (r.kind === 'pai') {   // "10/40 × 360° = 90° ✓"
    const [k, a] = paiOf(n), how = `${k}/${r.n} × 360°`, v = k * 360 / r.n, show = Number.isInteger(v) ? v : v.toFixed(1);
    return stoneOk(n, r) ? { ok: true, text: `${how} = ${a}° ✓` } : { ok: false, text: `${how} = ${show}°, bukan ${a}°. Batu tenggelam!` };
  }
  if (r.kind === 'tri') {   // "50° + 60° + 70° = 180° ✓"
    const xs = setOf(n), sum = xs.reduce((a, b) => a + b, 0), how = xs.map(v => `${v}°`).join(' + ');
    return stoneOk(n, r) ? { ok: true, text: `${how} = 180° ✓` } : { ok: false, text: `${how} = ${sum}°, bukan 180°. Batu tenggelam!` };
  }
  if (r.kind === 'min') {   // "(4 + 6 + 8) ÷ 3 = 6 ✓"
    const xs = setOf(n), sum = xs.reduce((a, b) => a + b, 0), how = `(${xs.join(' + ')}) ÷ ${xs.length}`, m = frac(sum, xs.length);
    return stoneOk(n, r) ? { ok: true, text: `${how} = ${m} ✓` } : { ok: false, text: `${how} = ${m}, bukan ${r.m}. Batu tenggelam!` };
  }
  if (r.kind === 'median') {   // "2, 5, 9: median 5 ✓": sorted first
    const st = [...setOf(n)].sort((a, b) => a - b), md = medianOf(st);
    return md === r.m ? { ok: true, text: `Susun: ${st.join(', ')}. Median ${md} ✓` } : { ok: false, text: `Susun: ${st.join(', ')}. Median ${md}, bukan ${r.m}. Batu tenggelam!` };
  }
  if (r.kind === 'laju') {   // "180 ÷ 3 = 60 km/j ✓"
    const [d, t] = lajuOf(n), v = d / t, show = Number.isInteger(v) ? v : v.toFixed(1);
    return stoneOk(n, r) ? { ok: true, text: `${d} km ÷ ${t} j = ${show} km/j ✓` } : { ok: false, text: `${d} km ÷ ${t} j = ${show} km/j, bukan ${r.v}. Batu tenggelam!` };
  }
  if (r.kind === 'pecut') {   // "(14 − 2) ÷ 4 = 3 m/s² ✓"
    const [u, v, t] = pecutOf(n), how = `(${v} − ${u}) ÷ ${t}`, a = frac(v - u, t);
    return stoneOk(n, r) ? { ok: true, text: `${how} = ${a} m/s² ✓` } : { ok: false, text: `${how} = ${a} m/s², bukan ${sgn(r.a)}. Batu tenggelam!` };
  }
  if (r.kind === 'line') {   // "(2, 5): 2(2) + 1 = 5 ✓": x put into the line, against the point's y
    const [x, y] = ptOf(n), v = r.m * x + r.c, put = `${r.m === 1 ? par(x) : r.m === -1 ? '−' + par(x) : `${sgn(r.m)}${'(' + sgn(x) + ')'}`}${r.c ? (r.c > 0 ? ' + ' : ' − ') + Math.abs(r.c) : ''}`;
    return v === y ? { ok: true, text: `${ptShow(n)}: ${put} = ${sgn(v)} ✓` } : { ok: false, text: `${ptShow(n)}: ${put} = ${sgn(v)}, bukan ${sgn(y)}. Batu tenggelam!` };
  }
  if (r.kind === 'grad') {   // "(3, 8): (8 − 2) ÷ (3 − 1) = 3 ✓"
    const [x, y] = ptOf(n), how = `(${sgn(y)} − ${par(r.ay)}) ÷ (${sgn(x)} − ${par(r.ax)})`;
    if (x === r.ax) return { ok: false, text: `${ptShow(n)}: lari = 0, garis tegak. Batu tenggelam!` };
    const m = frac(y - r.ay, x - r.ax);
    return stoneOk(n, r) ? { ok: true, text: `${ptShow(n)}: ${how} = ${m} ✓` } : { ok: false, text: `${ptShow(n)}: ${how} = ${m}, bukan ${sgn(r.m)}. Batu tenggelam!` };
  }
  if (r.kind === 'fac') {   // "6(2x + 3) = 12x + 18 ✓": the stone expanded
    const a = exprVal(n, 0), k = exprVal(n, 1) - a, open = exprShow(`${k === 1 ? '' : k}x${a ? (a > 0 ? '+' : '-') + Math.abs(a) : ''}`);
    return stoneOk(n, r) ? { ok: true, text: `${exprShow(n)} = ${open} ✓` } : { ok: false, text: `${exprShow(n)} = ${open}, bukan ${exprShow(r.e)}. Batu tenggelam!` };
  }
  if (r.kind === 'seq') {   // "15 = 3 + 3 × 4: sebutan ke-5 ✓"
    const k = seqIndex(n, r), v = Number(n);
    if (k) return { ok: true, text: `${v} = ${r.a} + ${k - 1} × ${r.d}: sebutan ke-${k} ✓` };
    const lo = Math.max(0, Math.floor((v - r.a) / r.d)), a = r.a + lo * r.d;
    return { ok: false, text: `${v} bukan sebutan: ${a} lepas itu ${a + r.d}. Batu tenggelam!` };
  }
  if (r.kind === 'val') {   // "2(3) + 5 = 11 ✓": the expression with x put in, then its value
    const v = exprVal(n, r.x), put = exprShow(n).replace(/(\d)x/g, `$1(${r.x})`).replace(/x/g, String(r.x));
    return v === r.v ? { ok: true, text: `${put} = ${v} ✓` } : { ok: false, text: `${put} = ${v}, bukan ${r.v}. Batu tenggelam!` };
  }
  if (r.kind === 'same') {
    const a = exprVal(n, 0), k = exprVal(n, 1) - a, simple = exprShow(`${k === 1 ? '' : k}x${a ? (a > 0 ? '+' : '-') + Math.abs(a) : ''}`);
    return sameExpr(n, r.e) ? { ok: true, text: `${exprShow(n)} = ${simple} ✓` } : { ok: false, text: `${exprShow(n)} = ${simple}, bukan ${exprShow(r.e)}. Batu tenggelam!` };
  }
  if (r.kind === 'sol') {
    const q = eqParse(n), lhs = q.a * r.x + q.b, side = `${q.a === 1 ? r.x : `${q.a}(${r.x})`}${q.b ? (q.b > 0 ? ' + ' : ' − ') + Math.abs(q.b) : ''}`;
    return lhs === q.c ? { ok: true, text: `${side} = ${q.c} ✓` } : { ok: false, text: `${side} = ${lhs}, bukan ${q.c}. Batu tenggelam!` };
  }
  if (r.kind === 'eq') {
    const [p, q] = ratioOf(n), k = p / r.a;
    return stoneOk(n, r) ? { ok: true, text: `${p} : ${q} = ${r.a} : ${r.b} (× ${k}) ✓` } : { ok: false, text: `${p} : ${q} tidak setara ${r.a} : ${r.b}. Batu tenggelam!` };
  }
  const w = r.kind === 'cm' ? 'gandaan' : 'faktor', A = r.kind === 'cm' ? n % r.a === 0 : r.a % n === 0, B = r.kind === 'cm' ? n % r.b === 0 : r.b % n === 0;
  if (A && B) return { ok: true, text: `${n}: ${w} ${r.a} dan ${r.b} ✓` };
  return { ok: false, text: `${n} bukan ${w} ${A ? r.b : r.a}. Batu tenggelam!` };
}

// Zone 4a: scale map. The gap is 2 cm on the map, the scale is 1 cm : 2 m, each plank is 1 m.
export const SKALA = { mapCm: 2, mPerCm: 2, plankM: 1, max: 9 };
export const skalaNeed = (S = SKALA) => S.mapCm * S.mPerCm / S.plankM;
export function skalaCheck(planks, S) {   // S: the map's numbers (the Dunia 4 levels use their own)
  if (!S || !S.mapCm) S = SKALA;   // also when called from Array.map (an index)
  const need = skalaNeed(S), m = S.mapCm * S.mPerCm;
  if (planks < need) return { ok: false, need, text: `${planks} papan = ${planks * S.plankM} m. Jurang lebih lebar!` };
  if (planks === need) return { ok: true, need, text: `${S.mapCm} cm × ${S.mPerCm} = ${m} m. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir.` };
}

// Dunia 3 (Fasa A): the expression bridge. The gap is (a·x + b) planks wide and the sign gives x: take exactly that many planks.
export const ungkapNeed = U => U.a * U.x + U.b;
export function ungkapCheck(planks, U) {
  const need = ungkapNeed(U), e = exprShow(`${U.a === 1 ? '' : U.a}x${U.b > 0 ? '+' + U.b : U.b < 0 ? U.b : ''}`), put = e.replace(/(\d)x/, `$1(${U.x})`).replace('x', String(U.x));
  if (planks < need) return { ok: false, need, text: `${planks} papan tak cukup. ${put} = ?` };
  if (planks === need) return { ok: true, need, text: `${put} = ${need}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${put} = ${need}.` };
}

// Zone 4b (the long map) and Dunia 4: the coin exchange stall. The toll gate wants `want` gold coins; the stall changes p silver for
// q gold. Pay exactly enough silver.
export const tradeNeed = T => T.want * T.rate[0] / T.rate[1];
export function tradeCheck(silver, T) {
  const [p, q] = T.rate, gold = silver * q / p, need = tradeNeed(T);
  if (!Number.isInteger(gold)) return { ok: false, gold: Math.floor(gold), text: `${silver} perak tak boleh ditukar habis. Cuba lagi!` };
  if (silver < need) return { ok: false, gold, text: `${silver} perak = ${gold} emas. Tol perlu ${T.want}!` };
  if (silver > need) return { ok: false, gold, text: `${silver} perak = ${gold} emas. Terlebih bayar!` };
  return { ok: true, gold, text: `${p} : ${q} = ${silver} : ${gold}. Tol dibayar!` };
}

// Zone 5a: a key with x teeth costs 3x + 2 coins. The lock has 4 pins, so x = 4.
export const KEY = { perTooth: 3, fee: 2, teeth: 4, max: 20 };
export const keyPrice = (K = KEY) => K.perTooth * K.teeth + K.fee;
export const keyExpr = (K = KEY) => `${K.perTooth}x + ${K.fee}`;
export function keyCheck(pay, K) {   // K: the price ax + b and the teeth (the Dunia 5 levels use their own; they also set exact)
  if (!K || !K.perTooth) K = KEY;
  const p = keyPrice(K), sub = `${K.perTooth}(${K.teeth}) + ${K.fee}`;
  if (pay < p) return { ok: false, text: `${pay} syiling tak cukup. ${sub} = ?` };
  if (pay > p) return K.exact ? { ok: false, text: `${pay} syiling terlebih. ${sub} = ?` } : { ok: true, text: `${sub} = ${p}. Baki ${pay - p} syiling dipulangkan.` };
  return { ok: true, best: true, text: `${sub} = ${p} syiling. Pintu terbuka!` };
}

// Dunia 1, the fraction bridge: part of a bridge is already built out from the near bank (built = [a, b] of the river); each plank on the
// near bank is 1/d of the river. n planks finish it only when a/b + n/d = 1 (b divides d, so a/b is a whole number of planks).
export function fracNeed(F) { return F.d - (F.d * F.built[0]) / F.built[1]; }
export function fracFill(n, F) {
  const [a, b] = F.built, d = F.d, have = (d * a) / b, sum = have + n, need = d - have;
  if (!n) return { ok: false, n, text: `Belum ada papan. Setiap papan 1/${d} jambatan.` };
  const head = b === d ? `${a}/${d} + ${n}/${d} = ${sum}/${d}` : `${a}/${b} + ${n}/${d} = ${have}/${d} + ${n}/${d} = ${sum}/${d}`;
  if (sum === d) return { ok: true, n, text: `${head} = 1. Jambatan penuh!` };
  if (sum < d) return { ok: false, short: true, n, text: `${head}. Kurang ${need - n}/${d} lagi.` };
  return { ok: false, over: true, n, text: `${head}. Lebih ${n - need}/${d}: papan tak muat.` };
}

// Dunia 1, the rope cliff (decimals): a cliff h metres high, rope pieces p metres long (both in tenths of a metre, so no floating
// point creeps in). n pieces reach exactly from the top to the ground only when n × p = h.
export const dec = t => (t / 10).toFixed(1);
export const ropeNeed = R => R.h / R.p;
export function ropeCheck(n, R) {
  const len = n * R.p, head = `${n} × ${dec(R.p)} m = ${dec(len)} m`;
  if (!n) return { ok: false, n, text: `Belum ada tali. Setiap tali ${dec(R.p)} m.` };
  if (len === R.h) return { ok: true, n, text: `${head}. Tepat ${dec(R.h)} m: tali sampai ke bawah!` };
  if (len < R.h) return { ok: false, short: true, n, text: `${head}. Kurang ${dec(R.h - len)} m: tali tak sampai ke bawah.` };
  return { ok: false, over: true, n, text: `${head}. Lebih ${dec(len - R.h)} m: tali berlonggok di bawah.` };
}

// Dunia 5, the angle bridge (angles on a straight line): a drawbridge stands raised from the near bank. The angle between it and the
// bank is a degrees; the angle on the river side is m·x. Lowered flat, bridge and bank make a straight line, so m·x + a = 180. The
// lever sets x, Turun swings the bridge down by m·x: only the right x lays it flat.
export const angleNeed = A => (180 - A.a) / A.m;
export function angleCheck(x, A) {
  const turn = A.m * x, sum = turn + A.a, up = 180 - A.a;
  const head = A.m === 1 ? `${x}° + ${A.a}° = ${sum}°` : `${A.m}(${x}°) + ${A.a}° = ${sum}°`;
  if (!x) return { ok: false, short: true, x, text: `x = 0°: jambatan tak bergerak. Garis lurus = 180°.` };
  if (turn === up) return { ok: true, x, text: `${head}. Garis lurus: jambatan rata!` };
  if (turn < up) return { ok: false, short: true, x, text: `${head}. Belum 180°: masih terangkat ${up - turn}°.` };
  return { ok: false, over: true, x, text: `${head}. Lebih 180°: terjunam ${turn - up}°.` };
}

// Dunia 6 (Fasa B): the pattern bridge. Bridge 1 took a planks, bridge 2 a + d, bridge 3 a + 2d; this gap is bridge n: the nth term.
export const polaNeed = P => P.a + (P.n - 1) * P.d;
export function polaCheck(planks, P) {
  const need = polaNeed(P), how = `${P.a} + (${P.n} − 1) × ${P.d}`;
  if (planks < need) return { ok: false, need, text: `${planks} papan tak cukup. Jambatan ke-${P.n} = ${how} = ?` };
  if (planks === need) return { ok: true, need, text: `${how} = ${need}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${how} = ${need}.` };
}

// Dunia 7 (Fasa B): the formula bridge. A sign gives a formula and the known values; the gap is as many planks as the unknown.
export const RUMUS = {
  segi: { f: 'P = 2(p + l)', unk: 'p', lhs: R => R.P, need: R => R.P / 2 - R.l, put: (R, v) => `2(${v} + ${R.l})`, calc: (R, v) => 2 * (v + R.l), give: R => `P = ${R.P}\nl = ${R.l}`, how: 'p = P/2 − l' },
  v: { f: 'v = u + at', unk: 't', lhs: R => R.v, need: R => (R.v - R.u) / R.a, put: (R, v) => `${R.u} + ${R.a}(${v})`, calc: (R, v) => R.u + R.a * v, give: R => `v = ${R.v}, u = ${R.u}\na = ${R.a}`, how: 't = (v − u)/a' },
  luas: { f: 'A = ½ × t × h', unk: 't', lhs: R => R.A, need: R => 2 * R.A / R.h, put: (R, v) => `½ × ${v} × ${R.h}`, calc: (R, v) => v * R.h / 2, give: R => `A = ${R.A}\nh = ${R.h}`, how: 't = 2A/h' },
};
export const rumusNeed = R => RUMUS[R.f].need(R);
export function rumusCheck(planks, R) {
  const F = RUMUS[R.f], need = rumusNeed(R), side = F.f.split(' = ')[0];
  if (planks < need) return { ok: false, need, text: `${F.unk} = ${planks}? ${F.put(R, planks)} = ${F.calc(R, planks)}, bukan ${F.lhs(R)}.` };
  if (planks === need) return { ok: true, need, text: `${F.unk} = ${need}: ${F.put(R, need)} = ${F.lhs(R)}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${F.unk} = ${need}, ${side} = ${F.lhs(R)}.` };
}

// Dunia 8 (Fasa B): the distance bridge. Signs give A and B; the gap is AB planks wide. AB = √(dx² + dy²), whole by design.
export const jarakNeed = J => Math.hypot(J.bx - J.ax, J.by - J.ay);
export function jarakCheck(planks, J) {
  const dx = Math.abs(J.bx - J.ax), dy = Math.abs(J.by - J.ay), need = jarakNeed(J), how = `√(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${need}`;
  if (planks < need) return { ok: false, need, text: `${planks} papan tak cukup. AB = √(dx² + dy²)` };
  if (planks === need) return { ok: true, need, text: `${how}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${how}.` };
}

// Dunia 9 (Fasa B): the speed bridge. 'jarak': a cart runs v m/s for t s; the gap is the distance, v × t planks (1 m each).
// 'akhir': a cart starts at u m/s and speeds up a m/s² for t s; the gap is its final speed u + at.
export const LAJU = {
  jarak: { f: 'jarak = laju × masa', sign: 'jarak\n= v × t', need: L => L.v * L.t, give: L => `laju ${L.v} m/s\nmasa ${L.t} s`, how: L => `${L.v} × ${L.t}`, ask: 'jarak' },
  akhir: { f: 'v = u + at', sign: 'v =\nu + at', need: L => L.u + L.a * L.t, give: L => `u = ${L.u}, a = ${L.a}\nt = ${L.t} s`, how: L => `${L.u} + ${L.a} × ${L.t}`, ask: 'laju akhir' },
};
export const lajuNeed = L => LAJU[L.f].need(L);
export function lajuCheck(planks, L) {
  const F = LAJU[L.f], need = lajuNeed(L);
  if (planks < need) return { ok: false, need, text: `${planks} papan tak cukup. Guna ${F.f}.` };
  if (planks === need) return { ok: true, need, text: `${F.how(L)} = ${need}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${F.how(L)} = ${need}.` };
}

// Dunia 10 (Fasa B): the data bridge. 'julat': the gap is the range of the sign's data; 'hilang': the mean of k numbers is m and one is
// missing, the gap is that number; 'peluang': P(merah) = a/b of n marbles, the gap is how many are red.
const fr = (p, q) => { const h = gcd(p, q); return `${p / h}/${q / h}`; };
const lines = xs => (xs.length > 3 ? `${xs.slice(0, 3).join(', ')}\n${xs.slice(3).join(', ')}` : xs.join(', '));
export const DATA = {
  julat: { need: D => Math.max(...D.xs) - Math.min(...D.xs), rule: 'jurang\n= julat', data: D => lines(D.xs), how: D => `${Math.max(...D.xs)} − ${Math.min(...D.xs)}`, ask: 'julat', tip: 'Julat = terbesar − terkecil' },
  hilang: { need: D => D.m * (D.xs.length + 1) - D.xs.reduce((a, b) => a + b, 0), rule: D => `min = ${D.m}\n${D.xs.length + 1} nombor`, data: D => lines([...D.xs, '?']), how: D => `${D.m} × ${D.xs.length + 1} − ${D.xs.reduce((a, b) => a + b, 0)}`, ask: 'nombor yang hilang', tip: 'Jumlah = min × bilangan' },
  // Dunia 11 (Fasa D): the index bridge. The gap is the index n in bⁿ = v (kuasa), in a law of indices (hukum), or in standard form (piawai)
  kuasa: { title: 'Jambatan indeks', lead: 'Petunjuk', need: D => Math.round(Math.log(D.v) / Math.log(D.b)), rule: 'jurang\n= n', data: D => `${D.b}ⁿ = ${D.v}`, how: D => `${D.b}${sup(Math.round(Math.log(D.v) / Math.log(D.b)))} = ${D.v}`, eq: D => `${D.b}${sup(Math.round(Math.log(D.v) / Math.log(D.b)))} = ${D.v}, n = ${Math.round(Math.log(D.v) / Math.log(D.b))}`, ask: 'indeks n', tip: D => `Darab ${D.b} berulang kali sehingga dapat ${D.v}` },
  hukum: { title: 'Jambatan indeks', lead: 'Petunjuk', need: D => D.m + D.n - D.q, rule: 'jurang\n= n', data: D => `${D.b}${sup(D.m)} × ${D.b}${sup(D.n)}\n÷ ${D.b}${sup(D.q)} = ${D.b}ⁿ`, how: D => `${D.m} + ${D.n} − ${D.q}`, ask: 'indeks n', tip: () => 'Darab tambah indeks, bahagi tolak' },
  piawai: { title: 'Jambatan piawai', lead: 'Petunjuk', need: D => String(D.v).length - 1, rule: 'jurang\n= n', data: D => `${D.v % 1e6 ? String(D.v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : `${D.v / 1e6} juta`}\n= ${String(D.v)[0]}.${String(D.v)[1]}×10ⁿ`, how: D => `titik perpuluhan bergerak ${String(D.v).length - 1} tempat`, eq: D => `${String(D.v)[0]}.${String(D.v)[1]} × 10${sup(String(D.v).length - 1)}, n = ${String(D.v).length - 1}`, ask: 'indeks n', tip: () => 'Kira tempat titik perpuluhan bergerak' },
  // Dunia 12 (Fasa D): money bridges. The gap is the years of simple interest (tahun), the months of a loan (ansuran) or a dividend rate
  tahun: { title: 'Jambatan faedah', lead: 'Petunjuk', need: D => D.I * 100 / (D.P * D.r), rule: 'jurang\n= tahun', data: D => `RM${D.P}, ${D.r}%\nI = RM${D.I}`, goal: D => `Simpanan ${rm(D.P)} pada faedah mudah ${D.r}% setahun mendapat faedah ${rm(D.I)}.`,
    how: D => `${D.I} ÷ (${D.P} × ${D.r}%)`, eq: D => `${D.I} ÷ (${D.P} × ${D.r}%) = ${D.I * 100 / (D.P * D.r)} tahun`, ask: 'bilangan tahun', tip: () => 'Faedah = P × r × t' },
  ansuran: { title: 'Jambatan ansuran', lead: 'Petunjuk', need: D => D.T / D.m, rule: 'jurang\n= bulan', data: D => `${rm(D.T)}\nRM${D.m}/bln`, goal: D => `Hutang ${rm(D.T)} dibayar ${rm(D.m)} sebulan.`,
    how: D => `${rm(D.T)} ÷ ${rm(D.m)}`, eq: D => `${rm(D.T)} ÷ ${rm(D.m)} = ${D.T / D.m} bulan`, ask: 'bilangan bulan', tip: () => 'Bulan = jumlah hutang ÷ ansuran' },
  dividen: { title: 'Jambatan dividen', lead: 'Petunjuk', need: D => D.D * 100 / D.M, rule: 'jurang\n= kadar %', data: D => `M = RM${D.M}\nD = RM${D.D}`, goal: D => `Modal ${rm(D.M)} memberi dividen ${rm(D.D)} setahun.`,
    how: D => `${D.D} ÷ ${D.M} × 100%`, eq: D => `${D.D} ÷ ${D.M} × 100% = ${D.D * 100 / D.M}%`, ask: 'kadar dividen (%)', tip: () => 'Kadar = dividen ÷ modal × 100%' },
  // Dunia 13 (Fasa D): the trigonometry bridges. The gap is a hypotenuse from sin θ (hip), a height from tan θ (tinggi), or a real
  // length in metres from a scale drawing (skala)
  hip: { title: 'Jambatan trigo', lead: 'Petunjuk', need: D => D.o * D.q / D.p, rule: 'jurang\n= h', data: D => `sin θ=${D.p}/${D.q}\nt = ${D.o}`, goal: D => `sin θ = ${D.p}/${D.q} dan sisi bertentangan θ ialah ${D.o}. Jurang ialah hipotenus h.`,
    how: D => `${D.o} ÷ ${D.p}/${D.q}`, ask: 'hipotenus h', tip: () => 'sin θ = bertentangan ÷ hipotenus' },
  tinggi: { title: 'Jambatan trigo', lead: 'Petunjuk', need: D => D.a * D.p / D.q, rule: 'jurang\n= t', data: D => `tan θ=${D.p}/${D.q}\nb = ${D.a}`, goal: D => `tan θ = ${D.p}/${D.q} dan sisi bersebelahan θ ialah ${D.a}. Jurang ialah sisi bertentangan t.`,
    how: D => `${D.a} × ${D.p}/${D.q}`, ask: 'sisi bertentangan t', tip: () => 'tan θ = bertentangan ÷ bersebelahan' },
  skala: { title: 'Jambatan skala', lead: 'Petunjuk', need: D => D.cm * D.n / 100, rule: 'jurang\n= meter', data: D => `1 : ${D.n}\n${D.cm} cm`, goal: D => `Pelan berskala 1 : ${D.n}. Jurang ini ${D.cm} cm dalam pelan. Satu papan = 1 m.`,
    how: D => `${D.cm} cm × ${D.n} = ${D.cm * D.n} cm`, eq: D => `${D.cm} × ${D.n} = ${D.cm * D.n} cm = ${D.cm * D.n / 100} m`, ask: 'panjang sebenar (m)', tip: () => 'Sebenar = lukisan × n, kemudian ÷ 100' },
  peluang: { need: D => D.n * D.a / D.b, rule: D => `P(merah)\n= ${fr(D.a, D.b)}`, data: D => `${D.n} guli\nmerah = ?`, how: D => `${fr(D.a, D.b)} × ${D.n}`, ask: 'bilangan guli merah', tip: 'Merah = P(merah) × jumlah guli' },
};
export const dataNeed = D => DATA[D.f].need(D);
export const dataSign = (D, k) => { const v = DATA[D.f][k]; return typeof v === 'function' ? v(D) : v; };
export function dataCheck(planks, D) {
  const F = DATA[D.f], need = dataNeed(D), tip = typeof F.tip === 'function' ? F.tip(D) : F.tip, eq = F.eq ? F.eq(D) : `${F.how(D)} = ${need}`;
  if (planks < need) return { ok: false, need, text: `${planks} papan tak cukup. ${tip}.` };
  if (planks === need) return { ok: true, need, text: `${eq}. Tepat ${need} papan!` };
  return { ok: true, need, waste: planks - need, text: `Siap, tetapi ${planks - need} papan terbazir. ${eq}.` };
}
