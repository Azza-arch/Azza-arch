// Penjana soalan (Fasa A): parameterised questions for the five Tingkatan 1 skills, so a player stops meeting the same 10
// questions per skill. Each template draws its numbers from a seeded generator, so variant k of a template is the same item
// on every device and in every session (mastery evidence is keyed by item id). The wrong options are the usual mistakes
// (GSTK for FSTB, adding instead of multiplying, a sign slip), never random numbers, so a wrong answer says something.
// Pure: no DOM, no storage. The handwritten items in content/*.json stay and come first; these are added after them.
//
// Item ids: V<kk>-<template>. Sorting by id walks variant 0 of every template, then variant 1, ..., so the picker cycles
// through the kinds of question instead of asking one kind ten times. Changing a template's numbers changes its items: give
// it a new template id then, or old evidence points at different questions.

export const VARIANTS = 10;

// ── numbers and text ──
function rngOf(str) {   // FNV-1a hash -> mulberry32
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  let a = h;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pickOf = (r, arr) => arr[Math.floor(r() * arr.length)];
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => a / gcd(a, b) * b;
export const num = n => (n < 0 ? '−' + Math.abs(n) : String(n));
const ratio = (...xs) => xs.join(' : ');
// a·v as a term: 1x -> x, −1x -> −x, 0x -> ''
const term = (a, v) => (a === 1 ? v : a === -1 ? '−' + v : num(a) + v);
// a linear expression a·v + b in the usual written form
export const lin = (a, v, b) => {
  const head = a ? term(a, v) : '';
  if (!b) return head || '0';
  if (!head) return num(b);
  return head + (b < 0 ? ' − ' + Math.abs(b) : ' + ' + b);
};
function shuffle(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// four options: the answer and the first three distinct wrong candidates; if the mistakes collide, nearby numbers fill in
function options(r, answer, wrong, near) {
  const ans = String(answer), out = [];
  for (const w of wrong) { const s = String(w); if (s && s !== ans && !s.includes('NaN') && !s.includes('undefined') && !out.includes(s)) out.push(s); if (out.length === 3) break; }
  for (let d = 1; out.length < 3 && d < 50; d++) for (const s of (near ? near(d) : [])) { const t = String(s); if (out.length < 3 && t !== ans && !out.includes(t)) out.push(t); }
  return shuffle(r, [ans, ...out]);
}
const nearN = n => d => [num(n + d), num(n - d)];
// Tingkatan 3: superscript indices (2⁻³), thousands with a space (34 000), one decimal place only when needed (3.4, 5)
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// TRIG.RATIO: right triangles with whole sides (opposite, adjacent, hypotenuse) and one ratio of θ, reduced
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]];
function trigRatio(r, f) {
  const [o, a, h] = pickOf(r, TRIPLES), k = int(r, 1, 4), [O, A, H] = [o * k, a * k, h * k];
  const red = (p, q) => { const g = gcd(p, q); return `${p / g}/${q / g}`; }, all = { sin: red(O, H), kos: red(A, H), tan: red(O, A) }, ans = all[f];
  return { band: 1, q: `Segi tiga bersudut tegak: sisi bertentangan θ = ${O} cm, sisi bersebelahan θ = ${A} cm, hipotenus = ${H} cm. Apakah nilai ${f} θ?`, answer: ans,
    options: options(r, ans, [...Object.values(all), red(A, O), red(H, O), red(H, A)].filter(w => w !== ans), () => [red(O + 1, H), red(A + 1, H)]),
    hints: ['sin = bertentangan/hipotenus, kos = bersebelahan/hipotenus, tan = bertentangan/bersebelahan', `${f} θ = ${f === 'sin' ? `${O}/${H}` : f === 'kos' ? `${A}/${H}` : `${O}/${A}`}`],
    why: `${f} θ = ${f === 'sin' ? `${O}/${H}` : f === 'kos' ? `${A}/${H}` : `${O}/${A}`} = ${ans}.` };
}
const dec1 = x => (Number.isInteger(x) ? String(x) : x.toFixed(1));

// ── templates: (r) => partial item { band, type, q, answer, options | -, hints, why } ──
const T = {
  'NUM.RAT.OP': {
    agih(r) {
      const a = int(r, 3, 9), b = pickOf(r, [10, 20, 30]), c = int(r, 2, 9), ans = a * (b + c);
      return { band: 1, q: `Guna hukum kalis agihan: ${a} × (${b} + ${c}) = ?`, answer: num(ans),
        options: options(r, num(ans), [a * b + c, a + b + c, a * b, a * c + b].map(num), nearN(ans)),
        hints: ['Darab nombor di luar kurungan dengan setiap nombor di dalam kurungan.', `${a} × ${b} dan ${a} × ${c}, kemudian tambah.`],
        why: `${a} × (${b} + ${c}) = ${a} × ${b} + ${a} × ${c} = ${a * b} + ${a * c} = ${ans}.` };
    },
    cekap(r) {
      const [p, q] = pickOf(r, [[25, 4], [5, 2], [50, 2], [20, 5], [125, 8]]), k = int(r, 3, 9), ans = p * k * q;
      return { band: 1, q: `Kira dengan cara cekap: ${p} × ${k} × ${q}`, answer: num(ans),
        options: options(r, num(ans), [p * k + q, p + k * q, p * q + k, ans / 10, ans * 10].map(num), nearN(ans)),
        hints: ['Hukum tukar tertib: susun semula supaya mudah didarab.', `Darab ${p} × ${q} dahulu.`],
        why: `${p} × ${k} × ${q} = (${p} × ${q}) × ${k} = ${p * q} × ${k} = ${ans}.` };
    },
    hampir100(r) {
      const n = int(r, 11, 19), up = r() < 0.5, b = up ? 101 : 99, ans = b * n;
      return { band: 2, q: `Kira dengan cekap: ${b} × ${n}`, answer: num(ans),
        options: options(r, num(ans), [100 * n, up ? 100 * n - n : 100 * n + n, b * n + 10, ans - 100].map(num), nearN(ans)),
        hints: [`Tulis ${b} sebagai 100 ${up ? '+' : '−'} 1.`, `Kemudian guna hukum kalis agihan.`],
        why: `${b} × ${n} = (100 ${up ? '+' : '−'} 1) × ${n} = ${100 * n} ${up ? '+' : '−'} ${n} = ${ans}.` };
    },
    suhu(r) {
      const t0 = int(r, -9, 4), a = int(r, 3, 12), b = int(r, 4, 15), ans = t0 + a - b;
      return { band: 2, q: `Suhu pagi ${num(t0)}°C. Tengah hari naik ${a}°C. Malam turun ${b}°C. Berapakah suhu malam (°C)?`, answer: num(ans),
        options: options(r, num(ans), [t0 + a + b, -ans, t0 - a - b, -t0 + a - b].map(num), nearN(ans)),
        hints: ['Naik bermaksud tambah, turun bermaksud tolak.', `Kira ${num(t0)} + ${a} dahulu.`],
        why: `${num(t0)} + ${a} = ${num(t0 + a)}, kemudian ${num(t0 + a)} − ${b} = ${num(ans)}.` };
    },
    integer(r) {
      const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 3, 20), ans = -a * b + c;
      return { band: 2, q: `Kira: (${num(-a)}) × ${b} + ${c}`, answer: num(ans),
        options: options(r, num(ans), [a * b + c, -a * b - c, -a * (b + c), a * b - c].map(num), nearN(ans)),
        hints: ['Darab dahulu, kemudian tambah.', 'Negatif darab positif memberi negatif.'],
        why: `(${num(-a)}) × ${b} = ${num(-a * b)}. ${num(-a * b)} + ${c} = ${num(ans)}.` };
    },
    baki(r) {
      const k = pickOf(r, [2, 3, 4, 5]), total = k * int(r, 4, 30) * 2, spent = total / k, ans = total - spent;
      return { band: 2, q: `Aina ada RM${total}. Dia membelanjakan 1/${k} daripada wangnya. Berapakah baki wangnya (RM)?`, answer: num(ans),
        options: options(r, num(ans), [spent, total - k, total + spent, total / (k + 1)].filter(Number.isInteger).map(num), nearN(ans)),
        hints: [`Cari 1/${k} daripada RM${total} dahulu.`, 'Baki = jumlah − yang dibelanjakan.'],
        why: `1/${k} × ${total} = ${spent}. Baki: ${total} − ${spent} = ${ans}.` };
    },
    diskaun(r) {
      const d = pickOf(r, [10, 20, 25, 50]), p = pickOf(r, [20, 40, 60, 80, 100, 120, 160, 200]), off = p * d / 100, ans = p - off;
      return { band: 1, q: `Harga sebuah beg ialah RM${p}. Diskaun ${d}%. Harga selepas diskaun (RM)?`, answer: num(ans),
        options: options(r, num(ans), [off, p - d, p + off, p * (100 - d)].map(num), nearN(ans)),
        hints: [`Cari ${d}% daripada RM${p}.`, 'Tolak diskaun daripada harga asal.'],
        why: `${d}% × ${p} = ${off}. ${p} − ${off} = ${ans}.` };
    },
    hukum(r) {
      const a = int(r, 2, 9); let b = int(r, 2, 9); if (b === a) b = a + 1;
      const [s, ok, law] = pickOf(r, [
        [`${a} + ${b} = ${b} + ${a}`, true, 'Hukum tukar tertib berlaku bagi penambahan.'],
        [`${a} × ${b} = ${b} × ${a}`, true, 'Hukum tukar tertib berlaku bagi pendaraban.'],
        [`${a} − ${b} = ${b} − ${a}`, false, `Penolakan tidak mematuhi hukum tukar tertib: ${a} − ${b} = ${num(a - b)} tetapi ${b} − ${a} = ${num(b - a)}.`],
        [`${a * b} ÷ ${a} = ${a} ÷ ${a * b}`, false, `Pembahagian tidak mematuhi hukum tukar tertib: ${a * b} ÷ ${a} = ${b}, tetapi ${a} ÷ ${a * b} ialah pecahan.`],
        [`(${a} + ${b}) + 5 = ${a} + (${b} + 5)`, true, 'Hukum sekutuan berlaku bagi penambahan.'],
      ]);
      return { band: 1, type: 'truefalse', q: s, answer: ok,
        hints: ['Kira kedua-dua belah.', 'Sama atau tidak?'], why: law };
    },
    // KP2027 Nombor Nyata: punca kuasa, nombor tak nisbah, anggaran tanpa kalkulator
    punca(r) {
      const cube = r() < 0.35, k = cube ? int(r, 2, 6) : int(r, 4, 15), val = cube ? k * k * k : k * k, sym = cube ? '∛' : '√';
      return { band: 1, q: `Tanpa kalkulator: ${sym}${val} = ?`, answer: num(k),
        options: options(r, num(k), (cube ? [val / 3, k * k, 3 * k, k + 3] : [val / 2, 2 * k, k * k, k + 2]).filter(Number.isInteger).map(num), nearN(k)),
        hints: [cube ? 'Cari nombor yang didarab tiga kali dengan dirinya sendiri.' : 'Cari nombor yang didarab dengan dirinya sendiri.', cube ? `? × ? × ? = ${val}` : `? × ? = ${val}`],
        why: cube ? `${k} × ${k} × ${k} = ${val}, jadi ∛${val} = ${k}.` : `${k} × ${k} = ${val}, jadi √${val} = ${k}.` };
    },
    taknisbah(r) {
      const sq = [4, 9, 16, 25, 36, 49, 64, 81, 100], non = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 19, 20];
      const p = pickOf(r, non), a = pickOf(r, sq), b = int(r, 2, 9), c = int(r, b + 1, 12);
      const right = `√${p}`, wrong = [`√${a}`, `${b}/${c}`, num(-int(r, 2, 20))];
      return { band: 2, q: 'Antara berikut, yang manakah nombor tak nisbah?', answer: right,
        options: options(r, right, wrong),
        hints: ['Nombor nisbah boleh ditulis sebagai a/b.', `√${a} = ${Math.sqrt(a)}, nombor bulat.`],
        why: `${p} bukan kuasa dua sempurna, jadi √${p} tidak boleh ditulis sebagai pecahan: nombor tak nisbah. √${a} = ${Math.sqrt(a)}, ${b}/${c} dan nombor bulat negatif ialah nombor nisbah.` };
    },
    anggar(r) {
      let n; do n = int(r, 5, 140); while (Number.isInteger(Math.sqrt(n)));
      const lo = Math.floor(Math.sqrt(n)), right = `${lo} dan ${lo + 1}`;
      const wrong = [`${lo - 1} dan ${lo}`, `${lo + 1} dan ${lo + 2}`, `${Math.floor(n / 2)} dan ${Math.floor(n / 2) + 1}`].filter(s => !s.startsWith('0 ') && !s.startsWith('−'));
      return { band: 2, q: `√${n} terletak di antara dua integer yang mana?`, answer: right,
        options: options(r, right, wrong, d => [`${lo + 1 + d} dan ${lo + 2 + d}`]),
        hints: ['Cari kuasa dua sempurna yang paling hampir.', `${lo}² = ${lo * lo} dan ${lo + 1}² = ${(lo + 1) * (lo + 1)}.`],
        why: `${lo * lo} < ${n} < ${(lo + 1) * (lo + 1)}, jadi ${lo} < √${n} < ${lo + 1}.` };
    },
  },
  'NUM.HCF.LCM': {
    fstb(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]]), g = int(r, 2, 9), a = g * m, b = g * n;
      const small = [1, 2, 3, 4].filter(x => x < g && g % x === 0).pop() || 1;
      return { band: a > 40 || b > 40 ? 2 : 1, q: `Berapakah FSTB bagi ${a} dan ${b}?`, answer: num(g),
        options: options(r, num(g), [lcm(a, b), small, a * b, b - a].map(num), nearN(g)),
        hints: ['Senaraikan faktor kedua-dua nombor.', 'Pilih faktor sepunya yang paling besar.'],
        why: `${a} = ${g} × ${m} dan ${b} = ${g} × ${n}. ${m} dan ${n} tiada faktor sepunya selain 1, jadi FSTB ialah ${g}.` };
    },
    gstk(r) {
      const [a, b] = pickOf(r, [[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [12, 18], [4, 10], [6, 15], [8, 10], [12, 16], [15, 20]]), ans = lcm(a, b);
      return { band: ans > 40 ? 2 : 1, q: `Berapakah GSTK bagi ${a} dan ${b}?`, answer: num(ans),
        options: options(r, num(ans), [a * b, gcd(a, b), ans * 2, a + b].map(num), nearN(ans)),
        hints: [`Senaraikan gandaan ${b}: ${b}, ${2 * b}, ${3 * b}, ...`, `Cari yang pertama juga gandaan ${a}.`],
        why: `Gandaan ${b}: ${b}, ${2 * b}, ${3 * b}, ... Yang pertama boleh dibahagi tepat dengan ${a} ialah ${ans}.` };
    },
    bas(r) {
      const [a, b] = pickOf(r, [[10, 15], [12, 18], [6, 8], [8, 12], [15, 20], [20, 30], [9, 12]]), ans = lcm(a, b);
      return { band: 2, q: `Lampu A berkelip setiap ${a} saat dan lampu B setiap ${b} saat. Kedua-duanya berkelip serentak. Selepas berapa saat mereka berkelip serentak lagi?`, answer: num(ans),
        options: options(r, num(ans), [a * b, gcd(a, b), a + b, ans * 2].map(num), nearN(ans)),
        hints: ['Serentak lagi bermaksud gandaan sepunya.', 'Cari GSTK, bukan FSTB.'],
        why: `Gandaan ${a}: ${a}, ${2 * a}, ... Gandaan ${b}: ${b}, ${2 * b}, ... Yang terkecil dalam kedua-duanya ialah ${ans}.` };
    },
    kayu(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), g = int(r, 2, 8), a = g * m, b = g * n;
      return { band: 2, q: `Dua batang kayu ${a} m dan ${b} m dipotong kepada kepingan yang sama panjang tanpa baki. Berapakah panjang kepingan yang paling panjang (m)?`, answer: num(g),
        options: options(r, num(g), [lcm(a, b), b - a, m, a + b].map(num), nearN(g)),
        hints: ['Panjang kepingan mesti faktor kedua-dua panjang.', 'Paling panjang: FSTB.'],
        why: `FSTB bagi ${a} dan ${b} ialah ${g}. Kayu ${a} m jadi ${m} keping, kayu ${b} m jadi ${n} keping.` };
    },
    betul(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7]]), g = int(r, 2, 7), a = g * m, b = g * n;
      const lie = r() < 0.5, shown = lie ? pickOf(r, [lcm(a, b), g * 2 <= a ? g * 2 : 1, 1]) : g, ok = shown === g;
      return { band: 2, type: 'truefalse', q: `FSTB bagi ${a} dan ${b} ialah ${shown}.`, answer: ok,
        hints: ['Cari faktor sepunya terbesar.', `Adakah ${shown} membahagi kedua-dua nombor, dan adakah ia yang terbesar?`],
        why: `FSTB bagi ${a} dan ${b} ialah ${g}, jadi pernyataan ini ${ok ? 'betul' : 'salah'}.` };
    },
    koperdana(r) {
      const good = pickOf(r, [[8, 15], [9, 14], [4, 9], [10, 21], [6, 25], [14, 15], [8, 21]]);
      const bad = shuffle(r, [[8, 12], [9, 15], [14, 21], [6, 10], [10, 25], [12, 18], [15, 21]]).slice(0, 3);
      const s = ([a, b]) => `${a} dan ${b}`;
      return { band: 3, q: 'Yang manakah pasangan nombor ko-perdana?', answer: s(good),
        options: options(r, s(good), bad.map(s)),
        hints: ['Ko-perdana: FSTB ialah 1.', 'Cari pasangan yang tiada faktor sepunya selain 1.'],
        why: `FSTB bagi ${s(good)} ialah 1. Pasangan lain ada faktor sepunya: ${bad.map(([a, b]) => `${a} dan ${b} (${gcd(a, b)})`).join(', ')}.` };
    },
    tiga(r) {
      const [m, n, p] = pickOf(r, [[2, 3, 5], [2, 3, 7], [3, 4, 5], [2, 5, 7], [3, 5, 7]]), g = pickOf(r, [4, 6, 8, 12]), a = g * m, b = g * n, c = g * p;
      const half = g / 2;
      return { band: 3, q: `Berapakah FSTB bagi ${a}, ${b} dan ${c}?`, answer: num(g),
        options: options(r, num(g), [half, 2, g * m, gcd(a, b) === g ? g * 2 : gcd(a, b)].map(num), nearN(g)),
        hints: ['Cari nombor terbesar yang membahagi ketiga-tiga nombor.', `Cuba bahagi semuanya dengan ${half}, kemudian lihat jika boleh dibahagi lagi.`],
        why: `${a} = ${g} × ${m}, ${b} = ${g} × ${n}, ${c} = ${g} × ${p}. ${m}, ${n} dan ${p} tiada faktor sepunya selain 1, jadi FSTB ialah ${g}.` };
    },
  },
  'RAT.RATIO': {
    termudah(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7]]), g = pickOf(r, [4, 6, 8, 9]), a = g * m, b = g * n;
      const part = [2, 3].find(d => g % d === 0 && g !== d);
      return { band: 1, q: `Ungkapkan ${a} : ${b} dalam bentuk termudah.`, answer: ratio(m, n),
        options: options(r, ratio(m, n), [ratio(n, m), part ? ratio(a / part, b / part) : ratio(m * 2, n * 2), ratio(m, n + 1), ratio(m + 1, n)]),
        hints: [`Cari FSTB bagi ${a} dan ${b}.`, 'Bahagi kedua-dua sebutan dengan FSTB itu.'],
        why: `FSTB bagi ${a} dan ${b} ialah ${g}. ${a} ÷ ${g} = ${m}, ${b} ÷ ${g} = ${n}. Jawapan: ${ratio(m, n)}.` };
    },
    setara(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7]]), k = int(r, 2, 5);
      return { band: 1, q: `Yang manakah nisbah setara dengan ${ratio(m, n)}?`, answer: ratio(k * m, k * n),
        options: options(r, ratio(k * m, k * n), [ratio(m + k, n + k), ratio(k * n, k * m), ratio(k * m, n), ratio(m, k * n)]),
        hints: ['Nisbah setara: darab kedua-dua sebutan dengan nombor yang sama.', 'Menambah nombor yang sama tidak memberi nisbah setara.'],
        why: `${m} × ${k} = ${k * m} dan ${n} × ${k} = ${k * n}, jadi ${ratio(m, n)} = ${ratio(k * m, k * n)}.` };
    },
    tiga(r) {
      const [m, n, p] = pickOf(r, [[2, 3, 5], [1, 2, 3], [3, 2, 1], [2, 3, 4], [3, 4, 5], [1, 3, 5]]), g = pickOf(r, [3, 4, 6]);
      return { band: 3, q: `Ungkapkan ${ratio(g * m, g * n, g * p)} dalam bentuk termudah.`, answer: ratio(m, n, p),
        options: options(r, ratio(m, n, p), [ratio(p, n, m), ratio(2 * m, 2 * n, 2 * p), ratio(m, n), ratio(m + 1, n + 1, p + 1)]),
        hints: ['Cari FSTB bagi ketiga-tiga sebutan.', 'Bahagi setiap sebutan dengan FSTB itu, urutan kekal.'],
        why: `FSTB ialah ${g}. ${g * m} ÷ ${g} = ${m}, ${g * n} ÷ ${g} = ${n}, ${g * p} ÷ ${g} = ${p}.` };
    },
    bahagi(r) {
      const [m, n] = pickOf(r, [[1, 2], [2, 3], [3, 5], [1, 3], [3, 4], [2, 5]]), u = int(r, 4, 20) * 2, total = (m + n) * u, ans = m * u;
      return { band: 2, q: `RM${total} dibahagikan antara Mei dan Raju mengikut nisbah ${ratio(m, n)}. Berapakah bahagian Mei (RM)?`, answer: num(ans),
        options: options(r, num(ans), [n * u, total / 2, u, total - u].map(num), nearN(ans)),
        hints: [`Jumlah bahagian: ${m} + ${n} = ${m + n}.`, `Satu bahagian = ${total} ÷ ${m + n}.`],
        why: `Satu bahagian = ${total} ÷ ${m + n} = ${u}. Mei dapat ${m} bahagian: ${m} × ${u} = ${ans}.` };
    },
    betul(r) {
      const [m, n] = pickOf(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), k = int(r, 2, 5), j = k + int(r, 1, 3), ok = r() < 0.5;
      const c = ok ? j * m : j * m + 1, d = j * n;
      return { band: 2, type: 'truefalse', q: `${ratio(k * m, k * n)} dan ${ratio(c, d)} ialah nisbah setara.`, answer: ok,
        hints: ['Ungkapkan kedua-dua nisbah dalam bentuk termudah.', 'Sama atau tidak?'],
        why: ok ? `Kedua-duanya ialah ${ratio(m, n)} dalam bentuk termudah.` : `${ratio(k * m, k * n)} = ${ratio(m, n)}, tetapi ${ratio(c, d)} = ${ratio(c / gcd(c, d), d / gcd(c, d))}.` };
    },
    skala(r) {
      const k = int(r, 2, 6), d = int(r, 3, 12), ans = k * d;
      return { band: 2, q: `Skala peta 1 cm : ${k} m. Jarak di peta ${d} cm. Berapakah jarak sebenar (m)?`, answer: num(ans),
        options: options(r, num(ans), [d + k, ans * 10, d, k].map(num), nearN(ans)),
        hints: [`Setiap 1 cm di peta ialah ${k} m.`, `${d} cm: darab dengan ${k}.`],
        why: `${d} cm × ${k} m = ${ans} m.` };
    },
    syiling(r) {
      const p = int(r, 2, 5), e = int(r, 2, 6), ans = p * e;
      return { band: 1, q: `${p} syiling perak = 1 syiling emas. Berapa syiling perak untuk ${e} syiling emas?`, answer: num(ans),
        options: options(r, num(ans), [p + e, e, ans + p, ans - p].map(num), nearN(ans)),
        hints: [`Satu emas = ${p} perak.`, `${e} emas: ${e} × ${p}.`],
        why: `Nisbah perak : emas = ${p} : 1 = ${ans} : ${e}. Jadi ${ans} syiling perak.` };
    },
    // KP2027 Nisbah, Kadar dan Perkadaran
    kadar(r) {
      const t = int(r, 2, 6), v = pickOf(r, [40, 45, 50, 60, 70, 75, 80, 90]), d = v * t;
      return { band: 1, q: `Sebuah bas bergerak sejauh ${d} km dalam ${t} jam. Berapakah laju puratanya (km/j)?`, answer: num(v),
        options: options(r, num(v), [d * t, d - t, d + t, d / (t + 1)].filter(Number.isInteger).map(num), nearN(v)),
        hints: ['Laju = jarak ÷ masa.', `${d} ÷ ${t}`],
        why: `Laju = ${d} km ÷ ${t} j = ${v} km/j.` };
    },
    seunit(r) {
      const k = int(r, 2, 5), u = int(r, 3, 12), m = int(r, k + 1, k + 6), p = k * u, ans = u * m;
      return { band: 2, q: `${k} kg beras berharga RM${p}. Berapakah harga ${m} kg beras yang sama (RM)?`, answer: num(ans),
        options: options(r, num(ans), [p * m, p + m - k, u, p * m / (k + 1), p + u].filter(Number.isInteger).map(num), nearN(ans)),
        hints: ['Cari harga 1 kg dahulu.', `RM${p} ÷ ${k} = harga sekilogram.`],
        why: `1 kg = RM${p} ÷ ${k} = RM${u}. ${m} kg = ${m} × ${u} = RM${ans}.` };
    },
  },
  'ALG.EXPR': {
    serupa(r) {
      const v = pickOf(r, ['x', 'y', 'a', 'm']), a = int(r, 2, 9), b = int(r, 2, 9);
      return { band: 1, q: `Permudahkan ${term(a, v)} + ${term(b, v)}.`, answer: term(a + b, v),
        options: options(r, term(a + b, v), [term(a + b, v + '²'), term(a * b, v), num(a + b), term(a * b, v + '²')]),
        hints: ['Sebutan serupa: tambah pekalinya sahaja.', 'Huruf kekal sama.'],
        why: `${a} + ${b} = ${a + b}, jadi ${term(a, v)} + ${term(b, v)} = ${term(a + b, v)}.` };
    },
    nilai(r) {
      const p = int(r, 2, 7), q = int(r, 1, 9), v = int(r, 2, 6), ans = p * v - q;
      return { band: 1, q: `Nilai ${lin(p, 'x', -q)} apabila x = ${v} ialah …`, answer: num(ans),
        options: options(r, num(ans), [p * v + q, p + v - q, Number(String(p) + String(v)) - q, p * (v - q)].map(num), nearN(ans)),
        hints: [`Gantikan x dengan ${v}.`, `${p}x bermaksud ${p} × x.`],
        why: `${p} × ${v} − ${q} = ${p * v} − ${q} = ${num(ans)}.` };
    },
    kembang(r) {
      const v = pickOf(r, ['x', 'y', 'p']), k = int(r, 2, 7), c = int(r, 1, 9) * (r() < 0.35 ? -1 : 1);
      const show = c < 0 ? `${k}(${v} − ${-c})` : `${k}(${v} + ${c})`, ans = lin(k, v, k * c);
      return { band: 2, q: `Kembangkan ${show}.`, answer: ans,
        options: options(r, ans, [lin(k, v, c), lin(1, v, k * c), lin(k, v, -k * c), term(k + c, v)]),
        hints: ['Darab nombor di luar dengan SETIAP sebutan dalam kurungan.', `${k} × ${v} dan ${k} × ${num(c)}.`],
        why: `${k} × ${v} = ${term(k, v)} dan ${k} × ${num(c)} = ${num(k * c)}. Jawapan: ${ans}.` };
    },
    kumpul(r) {
      const a = int(r, 3, 9), b = int(r, 1, a - 1), c = int(r, 1, 9), d = int(r, 1, 9), ans = lin(a - b, 'a', c + d);
      return { band: 2, q: `Permudahkan ${term(a, 'a')} + ${c} − ${term(b, 'a')} + ${d}.`, answer: ans,
        options: options(r, ans, [lin(a + b, 'a', c + d), lin(a - b, 'a', c - d), lin(a, 'a', c + d - b), lin(a - b, 'a', 0)]),
        hints: ['Kumpulkan sebutan a dahulu, kemudian nombor.', `${term(a, 'a')} − ${term(b, 'a')} = ?`],
        why: `${term(a, 'a')} − ${term(b, 'a')} = ${term(a - b, 'a')}. ${c} + ${d} = ${c + d}. Jawapan: ${ans}.` };
    },
    umur(r) {
      const k = int(r, 2, 9), older = r() < 0.5, ans = older ? lin(1, 'x', k) : lin(1, 'x', -k);
      return { band: 1, q: `Umur Hana ialah x tahun. ${older ? 'Abangnya' : 'Adiknya'} ${k} tahun lebih ${older ? 'tua' : 'muda'}. Ungkapan umur ${older ? 'abangnya' : 'adiknya'} ialah …`, answer: ans,
        options: options(r, ans, [older ? lin(1, 'x', -k) : lin(1, 'x', k), term(k, 'x'), `${k} − x`, lin(k, 'x', k)]),
        hints: [older ? 'Lebih tua: tambah.' : 'Lebih muda: tolak.', 'Mula dengan x.'],
        why: `${older ? 'Lebih tua' : 'Lebih muda'} ${k} tahun: x ${older ? '+' : '−'} ${k}.` };
    },
    perimeter(r) {
      const a = int(r, 1, 6), b = int(r, 2, 8), ans = lin(2, 'x', 2 * a + 2 * b);
      return { band: 3, q: `Segi empat tepat berpanjang (x + ${a}) cm dan berlebar ${b} cm. Ungkapan perimeternya (cm) ialah …`, answer: ans,
        options: options(r, ans, [lin(1, 'x', a + b), lin(2, 'x', a + b), lin(2, 'x', a + 2 * b), lin(b, 'x', a * b)]),
        hints: ['Perimeter = 2 × panjang + 2 × lebar.', `2(x + ${a}) + 2 × ${b}.`],
        why: `2(x + ${a}) + 2 × ${b} = 2x + ${2 * a} + ${2 * b} = ${ans}.` };
    },
  },
  'ALG.LIN.EQ1': {
    selesai(r) {
      const a = int(r, 2, 6), x = int(r, 2, 9), b = int(r, 1, 9) * (r() < 0.5 ? -1 : 1), c = a * x + b;
      const wrong = [(c + b) / a, c - b, (c - b) - a, x + a].filter(Number.isInteger);
      return { band: 2, q: `Selesaikan ${lin(a, 'x', b)} = ${num(c)}.`, answer: num(x),
        options: options(r, num(x), wrong.map(num), nearN(x)),
        hints: [b > 0 ? `Tolak ${b} pada kedua-dua belah.` : `Tambah ${-b} pada kedua-dua belah.`, `Kemudian bahagi dengan ${a}.`],
        why: `${lin(a, 'x', b)} = ${num(c)} → ${term(a, 'x')} = ${num(c - b)} → x = ${num(c - b)} ÷ ${a} = ${x}. Semak: ${a} × ${x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}.` };
    },
    pecahan(r) {
      const a = int(r, 2, 5), b = int(r, 1, 6), x = a * int(r, 2, 6), c = x / a + b;
      return { band: 3, q: `Selesaikan x/${a} + ${b} = ${c}.`, answer: num(x),
        options: options(r, num(x), [(c - b) / a, c * a - b, (c + b) * a, c - b].filter(Number.isInteger).map(num), nearN(x)),
        hints: [`Tolak ${b} dahulu.`, `Kemudian darab dengan ${a}.`],
        why: `x/${a} = ${c} − ${b} = ${c - b}. x = ${c - b} × ${a} = ${x}.` };
    },
    kurungan(r) {
      const a = int(r, 2, 5), b = int(r, 1, 6), x = int(r, b + 1, b + 8), c = a * (x - b);
      return { band: 3, q: `Selesaikan ${a}(x − ${b}) = ${c}.`, answer: num(x),
        options: options(r, num(x), [c / a - b, (c + b) / a, c - b, c / a].filter(Number.isInteger).map(num), nearN(x)),
        hints: [`Bahagi kedua-dua belah dengan ${a} dahulu.`, `Kemudian tambah ${b}.`],
        why: `x − ${b} = ${c} ÷ ${a} = ${c / a}. x = ${c / a} + ${b} = ${x}.` };
    },
    umur(r) {
      const k = pickOf(r, [2, 3]), b = int(r, 1, 8), x = int(r, 8, 15), c = k * x + b;
      const kali = k === 2 ? 'Dua' : 'Tiga';
      return { band: 2, q: `Umur Danial ialah x tahun. ${kali} kali umurnya ditambah ${b} ialah ${c}. Berapakah umur Danial?`, answer: num(x),
        options: options(r, num(x), [c - b, (c + b) / k, c / k, x + b].filter(Number.isInteger).map(num), nearN(x)),
        hints: [`Tulis persamaan: ${k}x + ${b} = ${c}.`, `Tolak ${b}, kemudian bahagi dengan ${k}.`],
        why: `${k}x + ${b} = ${c} → ${k}x = ${c - b} → x = ${x}.` };
    },
    bentuk(r) {
      const k = int(r, 3, 12), m = k + int(r, 5, 20), op = pickOf(r, ['tambah', 'tolak', 'darab']);
      const right = op === 'tambah' ? `n + ${k} = ${m}` : op === 'tolak' ? `n − ${k} = ${m}` : `${k}n = ${m}`;
      const all = [`n + ${k} = ${m}`, `n − ${k} = ${m}`, `${k}n = ${m}`, `n + ${m} = ${k}`];
      const say = op === 'tambah' ? `ditambah ${k}` : op === 'tolak' ? `ditolak ${k}` : `didarab dengan ${k}`;
      return { band: 1, q: `Satu nombor ${say} menjadi ${m}. Persamaan yang mewakili situasi ini ialah …`, answer: right,
        options: options(r, right, all.filter(s => s !== right)),
        hints: ['Gunakan n untuk nombor itu.', `"${say}" — tulis operasinya pada n.`],
        why: `Nombor itu n; ${say} menjadi ${m}: ${right}.` };
    },
    panjang(r) {
      const w = int(r, 3, 9), l = w + int(r, 2, 10), P = 2 * (l + w);
      return { band: 3, q: `Segi empat tepat berlebar ${w} cm mempunyai perimeter ${P} cm. Berapakah panjangnya (cm)?`, answer: num(l),
        options: options(r, num(l), [P - w, P / 2, P - 2 * w, (P - w) / 2].filter(Number.isInteger).map(num), nearN(l)),
        hints: ['Perimeter = 2(panjang + lebar).', `2(p + ${w}) = ${P}, jadi p + ${w} = ${P / 2}.`],
        why: `2(p + ${w}) = ${P} → p + ${w} = ${P / 2} → p = ${l}.` };
    },
    semak(r) {
      const a = int(r, 2, 6), x = int(r, 2, 9), b = int(r, 1, 9), c = a * x + b, ok = r() < 0.5, shown = ok ? x : x + pickOf(r, [-1, 1, 2]);
      return { band: 2, type: 'truefalse', q: `x = ${shown} ialah penyelesaian bagi ${lin(a, 'x', b)} = ${c}.`, answer: ok,
        hints: [`Gantikan x = ${shown}.`, `Adakah ${a} × ${shown} + ${b} sama dengan ${c}?`],
        why: `${a} × ${shown} + ${b} = ${a * shown + b}${ok ? ` = ${c}, jadi betul` : `, bukan ${c}, jadi salah (x = ${x})`}.` };
    },
    // KP2027 Ketaksamaan linear dalam satu pemboleh ubah
    taksama(r) {
      const neg = r() < 0.35, a = int(r, 2, 6), x = int(r, -4, 9), b = int(r, 1, 12), sg = pickOf(r, ['<', '>', '≤', '≥']);
      const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, A = neg ? -a : a, c = A * x + b;
      const out = neg ? flip[sg] : sg, right = `x ${out} ${num(x)}`;
      const wrong = [`x ${flip[out]} ${num(x)}`, `x ${out} ${num(c + b)}`, `x ${out} ${num(c - b)}`, `x ${out} ${num(-x)}`];
      return { band: neg ? 3 : 2, q: `Selesaikan ketaksamaan: ${lin(A, 'x', b)} ${sg} ${num(c)}`, answer: right,
        options: options(r, right, wrong.filter(w => w !== right)),
        hints: [`Tolak ${b} pada kedua-dua belah.`, neg ? `Bahagi dengan ${num(A)}: bila bahagi dengan nombor negatif, simbol ketaksamaan diterbalikkan.` : `Bahagi kedua-dua belah dengan ${a}.`],
        why: `${lin(A, 'x', b)} ${sg} ${num(c)} → ${term(A, 'x')} ${sg} ${num(c - b)} → x ${out} ${num(x)}${neg ? ' (simbol terbalik kerana bahagi dengan nombor negatif)' : ''}.` };
    },
    takbetul(r) {
      const a = int(r, 2, 6), b = int(r, 1, 9), sg = pickOf(r, ['<', '>']), v = int(r, 1, 9);
      const lhs = a * v + b, c = lhs + pickOf(r, [-5, -3, -1, 1, 3, 5]), ok = sg === '<' ? lhs < c : lhs > c;
      return { band: 2, type: 'truefalse', q: `x = ${v} memuaskan ketaksamaan ${lin(a, 'x', b)} ${sg} ${c}.`, answer: ok,
        hints: [`Gantikan x = ${v}.`, `Adakah ${lhs} ${sg} ${c}?`],
        why: `${a} × ${v} + ${b} = ${lhs}. ${lhs} ${sg} ${c} ${ok ? 'benar' : 'tidak benar'}, jadi pernyataan ini ${ok ? 'betul' : 'salah'}.` };
    },
  },
  // ── Tingkatan 2 (KSSM) ──
  'PAT.SEQ': {   // Bab 1 Pola dan Jujukan
    seterusnya(r) {
      const a = int(r, -6, 15), d = pickOf(r, [2, 3, 4, 5, 6, 7, 9, 11, -2, -3, -4, -5]), t = [0, 1, 2, 3].map(i => a + i * d), ans = a + 4 * d;
      return { band: 1, q: `Apakah sebutan seterusnya? ${t.map(num).join(', ')}, …`, answer: num(ans),
        options: options(r, num(ans), [ans + d, t[3] + d + (d > 0 ? 1 : -1), t[3] - d, t[3] + 2 * d + 1].map(num), nearN(ans)),
        hints: ['Cari beza antara dua sebutan berturut-turut.', `${num(t[1])} − ${num(t[0])} = ${num(d)}`],
        why: `Setiap sebutan ${d > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(d)}. ${num(t[3])} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${num(ans)}.` };
    },
    hilang(r) {
      const a = int(r, 1, 20), d = int(r, 2, 9), t = [0, 1, 2, 3].map(i => a + i * d), k = int(r, 1, 2), ans = t[k];
      const show = t.map((v, i) => (i === k ? '?' : String(v))).join(', ');
      return { band: 1, q: `Cari nombor yang hilang: ${show}`, answer: num(ans),
        options: options(r, num(ans), [ans + 1, ans - 1, ans + d, (t[0] + t[3]) / 2 | 0].map(num), nearN(ans)),
        hints: ['Beza antara sebutan adalah sama.', `Beza = (${t[3]} − ${t[0]}) ÷ 3`],
        why: `Beza = ${d}. Jujukan: ${t.join(', ')}.` };
    },
    darab(r) {
      const a = int(r, 1, 5), m = pickOf(r, [2, 3, 4, 5]), t = [0, 1, 2].map(i => a * m ** i), ans = a * m ** 3;
      return { band: 2, q: `Apakah sebutan seterusnya? ${t.join(', ')}, …`, answer: num(ans),
        options: options(r, num(ans), [t[2] + (t[2] - t[1]), t[2] + m, t[2] * (m + 1), t[2] + t[1]].map(num), nearN(ans)),
        hints: ['Bukan tambah: bahagi sebutan dengan sebutan sebelumnya.', `${t[1]} ÷ ${t[0]} = ${m}`],
        why: `Setiap sebutan didarab ${m}. ${t[2]} × ${m} = ${ans}.` };
    },
    khas(r) {   // nombor kuasa dua, segi tiga, Fibonacci
      const kind = pickOf(r, ['kuasa', 'segitiga', 'fibo']), s0 = int(r, 1, 4);
      let t, ans, why, hint;
      if (kind === 'kuasa') { t = [0, 1, 2, 3].map(i => (s0 + i) ** 2); ans = (s0 + 4) ** 2; hint = 'Nombor kuasa dua.'; why = `${t.join(', ')} ialah ${s0}², ${s0 + 1}², ${s0 + 2}², ${s0 + 3}². Seterusnya ${s0 + 4}² = ${ans}.`; }
      else if (kind === 'segitiga') { const T = n => n * (n + 1) / 2; t = [0, 1, 2, 3].map(i => T(s0 + i)); ans = T(s0 + 4); hint = 'Beza bertambah 1 setiap kali.'; why = `Beza: ${s0 + 1}, ${s0 + 2}, ${s0 + 3}, jadi seterusnya tambah ${s0 + 4}: ${t[3]} + ${s0 + 4} = ${ans}.`; }
      else { const f = [s0, s0 + 1]; while (f.length < 6) f.push(f[f.length - 1] + f[f.length - 2]); t = f.slice(0, 5); ans = f[5]; hint = 'Lihat dua sebutan sebelumnya.'; why = `Setiap sebutan ialah hasil tambah dua sebutan sebelumnya: ${t[3]} + ${t[4]} = ${ans}.`; }
      const last = t[t.length - 1], d = last - t[t.length - 2];
      return { band: 2, q: `Apakah sebutan seterusnya? ${t.join(', ')}, …`, answer: num(ans),
        options: options(r, num(ans), [last + d, last + d + 2, last * 2, ans + 1].map(num), nearN(ans)),
        hints: [hint, 'Cuba cari beza dahulu, kemudian lihat beza itu sendiri.'], why };
    },
    keN(r) {
      const a = int(r, 1, 12), d = int(r, 2, 8), n = int(r, 8, 25), ans = a + (n - 1) * d;
      const t = [0, 1, 2].map(i => a + i * d);
      return { band: 2, q: `Jujukan: ${t.join(', ')}, … Apakah sebutan ke-${n}?`, answer: num(ans),
        options: options(r, num(ans), [a + n * d, n * d, a * n, a + (n - 2) * d].map(num), nearN(ans)),
        hints: [`Sebutan pertama ${a}, beza ${d}.`, `Sebutan ke-${n} = ${a} + (${n} − 1) × ${d}`],
        why: `${a} + (${n} − 1) × ${d} = ${a} + ${(n - 1) * d} = ${ans}.` };
    },
    ungkapan(r) {
      const d = int(r, 2, 7), c = int(r, Math.max(1 - d, -4), 6), t = [1, 2, 3].map(n => d * n + c);
      const right = lin(d, 'n', c), wrong = [lin(1, 'n', d), lin(d, 'n', t[0]), lin(t[0], 'n', d), lin(d, 'n', c + d), lin(d + 1, 'n', c - 1), lin(d, 'n', c - 1)];
      return { band: 3, q: `Ungkapan bagi sebutan ke-n jujukan ${t.join(', ')}, … ialah`, answer: right,
        options: options(r, right, wrong.filter(w => w !== right)),
        hints: [`Beza ialah ${d}, jadi ungkapan bermula dengan ${d}n.`, `Bila n = 1, ${d}(1) + ? = ${t[0]}.`],
        why: `Beza ${d}: ${d}n. Bila n = 1, ${d} + (${num(c)}) = ${t[0]}. Jadi ${right}.` };
    },
    jujukan(r) {
      const a = int(r, 1, 15), d = int(r, 2, 8), ok = r() < 0.5, t = [0, 1, 2, 3].map(i => a + i * d);
      if (!ok) t[3] += pickOf(r, [-1, 1, 2]);
      return { band: 1, type: 'truefalse', q: `${t.join(', ')} ialah jujukan dengan beza yang sama.`, answer: ok,
        hints: ['Kira beza setiap pasangan sebutan.', `${t[1]} − ${t[0]}, ${t[2]} − ${t[1]}, ${t[3]} − ${t[2]}`],
        why: `Beza: ${t[1] - t[0]}, ${t[2] - t[1]}, ${t[3] - t[2]}. ${ok ? 'Semua sama, jadi betul.' : 'Tidak sama, jadi salah.'}` };
    },
  },
  'ALG.FACT': {   // Bab 2 Pemfaktoran dan pecahan algebra, Bab 3 Rumus algebra
    kembang(r) {   // (x + a)(x + b)
      const a = int(r, 1, 9), b = pickOf(r, [-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8].filter(v => v !== a && v !== -a));
      const quad = (p, q) => 'x² ' + (p ? (p < 0 ? '− ' : '+ ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'x ' : '') + (q < 0 ? '− ' : '+ ') + Math.abs(q);
      const right = quad(a + b, a * b), wrong = [quad(a * b, a + b), quad(0, a * b), quad(a + b, a + b), quad(a - b, a * b), quad(a + b, -a * b)];
      return { band: 2, q: `Kembangkan: (x + ${a})(${lin(1, 'x', b)})`, answer: right,
        options: options(r, right, wrong.filter(w => w !== right)),
        hints: ['Darab setiap sebutan dalam kurungan pertama dengan setiap sebutan dalam kurungan kedua.', `x × x, x × ${num(b)}, ${a} × x, ${a} × ${num(b)}`],
        why: `x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${a}x ${a * b < 0 ? '−' : '+'} ${Math.abs(a * b)} = ${right}.` };
    },
    sepunya(r) {   // k(px + q), gcd(p, q) = 1
      const k = int(r, 2, 7); let p = int(r, 2, 6), q = int(r, 1, 9); while (gcd(p, q) !== 1) q++;
      const e = lin(k * p, 'x', k * q), f = (m, a, b) => `${m}(${lin(a, 'x', b)})`;
      const right = f(k, p, q), wrong = [f(k, p, k * q), f(k * p, 1, q), f(k, k * p, q), f(k + 1, p, q), f(k, p + 1, q)];
      return { band: 1, q: `Faktorkan selengkapnya: ${e}`, answer: right,
        options: options(r, right, wrong.filter(w => w !== right)),
        hints: [`Cari FSTB bagi ${k * p} dan ${k * q}.`, `FSTB = ${k}. Bahagi setiap sebutan dengan ${k}.`],
        why: `FSTB ${k * p} dan ${k * q} ialah ${k}: ${e} = ${right}.` };
    },
    beza(r) {   // x² − k²
      const k = int(r, 2, 12), right = `(x + ${k})(x − ${k})`;
      return { band: 2, q: `Faktorkan: x² − ${k * k}`, answer: right,
        options: options(r, right, [`(x − ${k})²`, `(x + ${k})²`, `(x + ${k * k})(x − 1)`, `x(x − ${k * k})`]),
        hints: ['Beza dua kuasa dua: a² − b² = (a + b)(a − b).', `${k * k} = ${k}²`],
        why: `x² − ${k * k} = x² − ${k}² = ${right}.` };
    },
    sempurna(r) {   // (x ± k)²
      const k = int(r, 2, 9), neg = r() < 0.4, s1 = neg ? '−' : '+';
      const right = `x² ${s1} ${2 * k}x + ${k * k}`;
      return { band: 2, q: `Kembangkan: (x ${s1} ${k})²`, answer: right,
        options: options(r, right, [`x² + ${k * k}`, `x² ${s1} ${k}x + ${k * k}`, `x² ${s1} ${2 * k}x + ${2 * k}`, `x² ${neg ? '+' : '−'} ${2 * k}x + ${k * k}`]),
        hints: [`(x ${s1} ${k})² = (x ${s1} ${k})(x ${s1} ${k})`, 'Jangan lupa sebutan tengah: 2 × x × ' + k],
        why: `(x ${s1} ${k})² = x² ${s1} 2(${k})x + ${k}² = ${right}.` };
    },
    pecahan(r) {   // (kx + km) / k
      const k = int(r, 2, 6), a = int(r, 1, 5), m = int(r, 1, 9), right = lin(a, 'x', m);
      return { band: 2, q: `Permudahkan: (${lin(k * a, 'x', k * m)}) ÷ ${k}`, answer: right,
        options: options(r, right, [lin(a, 'x', k * m), lin(k * a, 'x', m), lin(a + k, 'x', m), lin(a, 'x', m + k)].filter(w => w !== right)),
        hints: ['Bahagi setiap sebutan dengan ' + k + '.', `${k * a}x ÷ ${k} dan ${k * m} ÷ ${k}`],
        why: `${k * a}x ÷ ${k} = ${term(a, 'x')}, ${k * m} ÷ ${k} = ${m}. Jawapan: ${right}.` };
    },
    rumusNilai(r) {   // P = 2(p + l)
      const p = int(r, 4, 15), l = int(r, 2, p - 1), ans = 2 * (p + l);
      return { band: 1, q: `Diberi P = 2(p + l). Cari nilai P apabila p = ${p} dan l = ${l}.`, answer: num(ans),
        options: options(r, num(ans), [2 * p + l, p + l, 2 * p * l, p + 2 * l].map(num), nearN(ans)),
        hints: ['Gantikan nilai p dan l ke dalam rumus.', `2(${p} + ${l})`],
        why: `P = 2(${p} + ${l}) = 2 × ${p + l} = ${ans}.` };
    },
    rumusCari(r) {   // v = u + at
      const u = int(r, 0, 10), a = int(r, 2, 5), t = int(r, 2, 9), v = u + a * t;
      return { band: 3, q: `Diberi v = u + at. Cari t apabila v = ${v}, u = ${u} dan a = ${a}.`, answer: num(t),
        options: options(r, num(t), [v - u, (v + u) / a, v / a, v - u - a].filter(Number.isInteger).map(num), nearN(t)),
        hints: ['Jadikan t perkara rumus: t = (v − u) ÷ a.', `(${v} − ${u}) ÷ ${a}`],
        why: `t = (v − u) ÷ a = (${v} − ${u}) ÷ ${a} = ${t}.` };
    },
    perkara(r) {   // subject of the formula
      const [f, right, wrong, how] = pickOf(r, [
        ['P = 2(p + l)', 'p = P/2 − l', ['p = 2P − l', 'p = P − 2l', 'p = P/2 + l'], 'Bahagi dengan 2, kemudian tolak l.'],
        ['v = u + at', 't = (v − u)/a', ['t = v − u − a', 't = (v + u)/a', 't = a(v − u)'], 'Tolak u, kemudian bahagi dengan a.'],
        ['y = mx + c', 'x = (y − c)/m', ['x = y − c − m', 'x = (y + c)/m', 'x = m(y − c)'], 'Tolak c, kemudian bahagi dengan m.'],
        ['A = ½ × t × h', 't = 2A/h', ['t = A/(2h)', 't = 2Ah', 't = A − 2h'], 'Darab dengan 2, kemudian bahagi dengan h.'],
        ['K = 2πj', 'j = K/(2π)', ['j = 2πK', 'j = K − 2π', 'j = 2K/π'], 'Bahagi kedua-dua belah dengan 2π.'],
      ]);
      return { band: 2, q: `Ungkapkan ${right[0]} sebagai perkara rumus bagi ${f}.`, answer: right,
        options: options(r, right, wrong), hints: [`Asingkan ${right[0]} di sebelah kiri.`, how], why: `${f} → ${right}. ${how}` };
    },
    sahkan(r) {   // true / false identities
      const k = int(r, 2, 9);
      const [st, ok, why] = pickOf(r, [
        [`(x + ${k})² = x² + ${k * k}`, false, `(x + ${k})² = x² + ${2 * k}x + ${k * k}; sebutan tengah ${2 * k}x tertinggal.`],
        [`x² − ${k * k} = (x + ${k})(x − ${k})`, true, 'Beza dua kuasa dua.'],
        [`${k}x + ${k * 2} = ${k}(x + 2)`, true, `Faktor sepunya ${k}.`],
        [`(x + ${k})(x − ${k}) = x² − ${2 * k}x − ${k * k}`, false, `Sebutan x terbatal: (x + ${k})(x − ${k}) = x² − ${k * k}.`],
        [`${2 * k}x ÷ ${k} = 2x`, true, `${2 * k} ÷ ${k} = 2.`],
      ]);
      return { band: 2, type: 'truefalse', q: st, answer: ok, hints: ['Kembangkan sebelah kanan, atau gantikan x = 1 di kedua-dua belah.', 'Sama atau tidak?'], why };
    },
  },
  'GRA.LINE': {   // Bab 7 Koordinat, Bab 8 Graf fungsi, Bab 10 Kecerunan garis lurus
    sukuan(r) {
      const a = int(r, 1, 9), b = int(r, 1, 9), q = int(r, 1, 4), [sx, sy] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q - 1];
      const right = `Sukuan ${['I', 'II', 'III', 'IV'][q - 1]}`;
      return { band: 1, q: `Titik (${num(sx * a)}, ${num(sy * b)}) terletak di sukuan mana?`, answer: right,
        options: options(r, right, ['Sukuan I', 'Sukuan II', 'Sukuan III', 'Sukuan IV'].filter(x => x !== right)),
        hints: ['Lihat tanda koordinat-x dan koordinat-y.', 'Sukuan I (+, +), II (−, +), III (−, −), IV (+, −).'],
        why: `x ${sx > 0 ? 'positif' : 'negatif'}, y ${sy > 0 ? 'positif' : 'negatif'}: ${right}.` };
    },
    jarak(r) {
      const [p, q, d] = pickOf(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [9, 12, 15]]), x1 = int(r, -5, 5), y1 = int(r, -5, 5);
      const x2 = x1 + p * (r() < 0.5 ? 1 : -1), y2 = y1 + q * (r() < 0.5 ? 1 : -1);
      return { band: 2, q: `Cari jarak antara titik (${num(x1)}, ${num(y1)}) dan (${num(x2)}, ${num(y2)}).`, answer: num(d),
        options: options(r, num(d), [p + q, d * d, Math.abs(p - q), p * q].map(num), nearN(d)),
        hints: ['Jarak = √((x₂ − x₁)² + (y₂ − y₁)²)', `Beza x = ${p}, beza y = ${q}.`],
        why: `√(${p}² + ${q}²) = √${d * d} = ${d}.` };
    },
    tengah(r) {
      const x1 = int(r, -6, 6), y1 = int(r, -6, 6), x2 = x1 + 2 * int(r, -4, 4), y2 = y1 + 2 * int(r, 1, 4), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const pt = (a, b) => `(${num(a)}, ${num(b)})`, right = pt(mx, my);
      return { band: 2, q: `Cari titik tengah bagi (${num(x1)}, ${num(y1)}) dan (${num(x2)}, ${num(y2)}).`, answer: right,
        options: options(r, right, [pt(x2 - x1, y2 - y1), pt(x1 + x2, y1 + y2), pt(my, mx), pt(mx, y2)].filter(w => w !== right), d => [pt(mx + d, my), pt(mx, my - d)]),
        hints: ['Titik tengah = ((x₁ + x₂)/2, (y₁ + y₂)/2)', `(${num(x1)} + ${num(x2)}) ÷ 2`],
        why: `((${num(x1)} + ${num(x2)})/2, (${num(y1)} + ${num(y2)})/2) = ${right}.` };
    },
    kecerunan(r) {
      const m = pickOf(r, [-4, -3, -2, -1, 1, 2, 3, 4, 5]), x1 = int(r, -4, 4), y1 = int(r, -6, 6), run = int(r, 1, 4), x2 = x1 + run, y2 = y1 + m * run;
      return { band: 2, q: `Cari kecerunan garis lurus yang melalui (${num(x1)}, ${num(y1)}) dan (${num(x2)}, ${num(y2)}).`, answer: num(m),
        options: options(r, num(m), [-m, m * run, run, y2 - y1].filter(v => v !== m).map(num), nearN(m)),
        hints: ['Kecerunan = (y₂ − y₁) ÷ (x₂ − x₁)', `(${num(y2)} − ${num(y1)}) ÷ (${num(x2)} − ${num(x1)})`],
        why: `(${num(y2)} − ${num(y1)}) ÷ (${num(x2)} − ${num(x1)}) = ${num(y2 - y1)} ÷ ${run} = ${num(m)}.` };
    },
    naikLari(r) {
      const m = int(r, 2, 6), run = int(r, 2, 6), rise = m * run, down = r() < 0.35, ans = down ? -m : m;
      return { band: 1, q: `Sebatang garis ${down ? 'turun' : 'naik'} ${rise} unit bagi setiap ${run} unit ke kanan. Apakah kecerunannya?`, answer: num(ans),
        options: options(r, num(ans), [-ans, rise, run, rise - run].filter(v => v !== ans).map(num), nearN(ans)),
        hints: ['Kecerunan = jarak mencancang ÷ jarak mengufuk.', down ? 'Garis yang turun ke kanan mempunyai kecerunan negatif.' : `${rise} ÷ ${run}`],
        why: `${down ? '−' : ''}${rise} ÷ ${run} = ${num(ans)}.` };
    },
    fungsi(r) {
      const sq = r() < 0.5, x = int(r, -4, 5), a = int(r, 2, 5), c = int(r, -6, 6), y = sq ? x * x + c : a * x + c;
      const f = sq ? lin(1, 'x²', c) : lin(a, 'x', c);
      return { band: 1, q: `Diberi y = ${f}. Cari nilai y apabila x = ${num(x)}.`, answer: num(y),
        options: options(r, num(y), (sq ? [-x * x + c, 2 * x + c, x * x - c, x + c] : [a + x + c, a * x - c, -a * x + c, a * (x + c)]).map(num), nearN(y)),
        hints: [`Gantikan x = ${num(x)}.`, sq ? `(${num(x)})² = ${x * x}` : `${a} × (${num(x)}) = ${a * x}`],
        why: sq ? `(${num(x)})² ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${x * x} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(y)}.` : `${a}(${num(x)}) ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(y)}.` };
    },
    atasGaris(r) {
      const m = int(r, 2, 4), c = int(r, -5, 5), xs = shuffle(r, [-2, -1, 0, 1, 2, 3]).slice(0, 4), pt = (x, y) => `(${num(x)}, ${num(y)})`;
      const on = (x, y) => y === m * x + c, cand = [[xs[1], m * xs[1] + c + 1], [xs[2], m * xs[2] - c + (c === 0 ? 2 : 0)], [xs[3], xs[3] + c], [m * xs[0] + c, xs[0]], [xs[3], m * xs[3] + c - 2]];
      const right = pt(xs[0], m * xs[0] + c), wrong = cand.filter(([x, y]) => !on(x, y)).map(([x, y]) => pt(x, y));   // a "wrong" point must really be off the line
      return { band: 2, q: `Titik manakah terletak pada garis y = ${lin(m, 'x', c)}?`, answer: right,
        options: options(r, right, wrong.filter(w => w !== right)),
        hints: ['Gantikan koordinat-x ke dalam persamaan.', 'Nilai y yang dikira mesti sama dengan koordinat-y titik itu.'],
        why: `x = ${num(xs[0])}: y = ${m}(${num(xs[0])}) ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(m * xs[0] + c)}. Titik ${right} pada garis.` };
    },
    pintasan(r) {
      const a = pickOf(r, [1, 2, 3, 4, 5]), k = int(r, 1, 4), neg = r() < 0.5, b = (neg ? -1 : 1) * a * k, m = -b / a;
      return { band: 3, q: `Satu garis lurus memotong paksi-x di (${a}, 0) dan paksi-y di (0, ${num(b)}). Apakah kecerunannya?`, answer: num(m),
        options: options(r, num(m), [-m, b, a, b + a].filter(v => v !== m).map(num), nearN(m)),
        hints: ['Kecerunan = −(pintasan-y) ÷ (pintasan-x)', `Atau guna dua titik (${a}, 0) dan (0, ${num(b)}).`],
        why: `(${num(b)} − 0) ÷ (0 − ${a}) = ${num(m)}.` };
    },
    sahkan(r) {
      const x1 = int(r, -3, 3), y1 = int(r, -3, 5), run = int(r, 1, 3), m = int(r, -3, 4) || 2, x2 = x1 + run, y2 = y1 + m * run, ok = r() < 0.5, shown = ok ? m : m + pickOf(r, [-1, 1, 2]);
      return { band: 2, type: 'truefalse', q: `Kecerunan garis yang melalui (${num(x1)}, ${num(y1)}) dan (${num(x2)}, ${num(y2)}) ialah ${num(shown)}.`, answer: ok,
        hints: ['Kecerunan = (y₂ − y₁) ÷ (x₂ − x₁)', `(${num(y2)} − ${num(y1)}) ÷ ${run}`],
        why: `(${num(y2)} − ${num(y1)}) ÷ (${num(x2)} − ${num(x1)}) = ${num(m)}${ok ? ', jadi betul' : `, bukan ${num(shown)}`}.` };
    },
  },
  'SPD.RATE': {   // Bab 9 Laju dan pecutan
    laju(r) {
      const v = pickOf(r, [40, 45, 50, 60, 70, 75, 80, 90]), t = int(r, 2, 5), d = v * t, who = pickOf(r, ['Sebuah bas', 'Sebuah kereta', 'Sebuah lori', 'Encik Ali']);
      return { band: 1, q: `${who} bergerak sejauh ${d} km dalam ${t} jam. Berapakah lajunya, dalam km/j?`, answer: num(v),
        options: options(r, num(v), [d * t, d - t, v + t * 5].filter(w => w !== v).map(num), nearN(v)),
        hints: ['Laju = jarak ÷ masa', `${d} ÷ ${t}`], why: `Laju = ${d} km ÷ ${t} j = ${v} km/j.` };
    },
    jarak(r) {
      const v = pickOf(r, [4, 6, 8, 12, 15, 20, 60, 80]), half = v % 2 === 0 && r() < 0.4, t = half ? int(r, 1, 3) + 0.5 : int(r, 2, 5), d = v * t, unit = v < 30 ? ['m/s', 's', 'm'] : ['km/j', 'jam', 'km'];
      const tt = unit[1] === 'jam' && half ? `${Math.floor(t)} jam 30 minit` : `${t} ${unit[1]}`;
      return { band: 2, q: `Sebuah objek bergerak dengan laju seragam ${v} ${unit[0]} selama ${tt}. Berapakah jarak yang dilalui, dalam ${unit[2]}?`, answer: num(d),
        options: options(r, num(d), [v + t, v * Math.floor(t), d * 2].filter(w => w !== d && Number.isInteger(w)).map(num), nearN(d)),
        hints: ['Jarak = laju × masa', half ? '30 minit = 0.5 jam' : `${v} × ${t}`], why: `Jarak = ${v} × ${t} = ${d} ${unit[2]}.` };
    },
    masa(r) {
      const v = pickOf(r, [30, 40, 50, 60, 80, 90]), t = int(r, 2, 6), d = v * t;
      return { band: 1, q: `Jarak dari bandar P ke bandar Q ialah ${d} km. Sebuah kereta bergerak dengan laju purata ${v} km/j. Berapa jamkah masa perjalanan itu?`, answer: num(t),
        options: options(r, num(t), [d * v, v / 10 + t, t + 1].filter(w => w !== t && Number.isInteger(w)).map(num), nearN(t)),
        hints: ['Masa = jarak ÷ laju', `${d} ÷ ${v}`], why: `Masa = ${d} ÷ ${v} = ${t} jam.` };
    },
    tukar(r) {
      const [k, m] = pickOf(r, [[18, 5], [36, 10], [54, 15], [72, 20], [90, 25], [108, 30]]), up = r() < 0.5;
      return up
        ? { band: 2, q: `Tukarkan ${m} m/s kepada km/j.`, answer: num(k), options: options(r, num(k), [m * 60, m * 10, Math.round(m * 3.6) + 6].filter(w => w !== k).map(num), nearN(k)),
          hints: ['1 m/s = 3.6 km/j (darab 3600, bahagi 1000)', `${m} × 3.6`], why: `${m} m/s = ${m} × 3600 ÷ 1000 = ${k} km/j.` }
        : { band: 2, q: `Tukarkan ${k} km/j kepada m/s.`, answer: num(m), options: options(r, num(m), [k * 3.6, k / 60, m * 2].filter(w => w !== m && Number.isInteger(w)).map(num), nearN(m)),
          hints: ['1 km = 1000 m, 1 jam = 3600 s', `${k} × 1000 ÷ 3600`], why: `${k} km/j = ${k} × 1000 ÷ 3600 = ${m} m/s.` };
    },
    purata(r) {
      for (;;) {
        const t1 = int(r, 1, 3), t2 = int(r, 1, 3), v1 = pickOf(r, [40, 50, 60, 70, 80, 90]), v2 = pickOf(r, [30, 40, 60, 90, 100]), d1 = v1 * t1, d2 = v2 * t2, avg = (d1 + d2) / (t1 + t2), wrong = (v1 + v2) / 2;
        if (!Number.isInteger(avg) || avg === wrong || v1 === v2) continue;
        return { band: 3, q: `Encik Raju memandu ${d1} km dalam ${t1} jam, kemudian ${d2} km lagi dalam ${t2} jam. Berapakah laju puratanya, dalam km/j?`, answer: num(avg),
          options: options(r, num(avg), [wrong, d1 + d2, avg + 10].filter(w => w !== avg && Number.isInteger(w)).map(num), nearN(avg)),
          hints: ['Laju purata = jumlah jarak ÷ jumlah masa (bukan purata dua laju)', `(${d1} + ${d2}) ÷ (${t1} + ${t2})`],
          why: `(${d1} + ${d2}) ÷ (${t1} + ${t2}) = ${d1 + d2} ÷ ${t1 + t2} = ${avg} km/j.` };
      }
    },
    pecutan(r) {
      const t = int(r, 2, 6), a = pickOf(r, [2, 3, 4, 5, -2, -3, -4]), u = a > 0 ? int(r, 0, 10) : int(r, 4, 8) * -a, v = u + a * t;
      return { band: 2, q: `Laju sebuah kereta berubah daripada ${u} m/s kepada ${v} m/s dalam ${t} s. Berapakah pecutannya, dalam m/s²?`, answer: num(a),
        options: options(r, num(a), [-a, v - u, (u + v) / t].filter(w => w !== a && Number.isInteger(w)).map(num), nearN(a)),
        hints: ['Pecutan = (laju akhir − laju awal) ÷ masa', `(${v} − ${u}) ÷ ${t}${a < 0 ? '. Laju berkurang: nyahpecutan, negatif' : ''}`],
        why: `(${v} − ${u}) ÷ ${t} = ${num(a)} m/s²${a < 0 ? ' (nyahpecutan)' : ''}.` };
    },
    akhir(r) {
      const u = int(r, 0, 12), a = int(r, 2, 5), t = int(r, 2, 6), v = u + a * t;
      return { band: 3, q: `Sebuah motosikal bermula dengan laju ${u} m/s dan memecut ${a} m/s² selama ${t} s. Berapakah laju akhirnya, dalam m/s?`, answer: num(v),
        options: options(r, num(v), [a * t, u + a + t, u * t + a].filter(w => w !== v).map(num), nearN(v)),
        hints: ['Laju bertambah a m/s setiap saat', `${u} + ${a} × ${t}`], why: `${u} + ${a} × ${t} = ${v} m/s.` };
    },
    sahkan(r) {
      const v = pickOf(r, [40, 50, 60, 80]), t = int(r, 2, 4), d = v * t, ok = r() < 0.5, shown = ok ? v : pickOf(r, [d * t, v + 10, v - 10]);
      return { band: 1, type: 'truefalse', q: `Sebuah kereta bergerak ${d} km dalam ${t} jam. Lajunya ialah ${shown} km/j.`, answer: ok,
        hints: ['Laju = jarak ÷ masa', `${d} ÷ ${t}`], why: `${d} ÷ ${t} = ${v} km/j${ok ? ', jadi betul' : `, bukan ${shown}`}.` };
    },
  },
  'STA.DATA': {   // Bab 12 Sukatan kecenderungan memusat, Bab 13 Kebarangkalian mudah
    min(r) {
      for (;;) {
        const k = int(r, 4, 6), xs = Array.from({ length: k }, () => int(r, 2, 15)), sum = xs.reduce((a, b) => a + b, 0), m = sum / k;
        if (!Number.isInteger(m)) continue;
        return { band: 1, q: `Cari min bagi data ini: ${xs.join(', ')}`, answer: num(m),
          options: options(r, num(m), [sum, Math.max(...xs) - Math.min(...xs), m + 1, [...xs].sort((a, b) => a - b)[k >> 1]].filter(w => w !== m).map(num), nearN(m)),
          hints: ['Min = jumlah semua nilai ÷ bilangan nilai', `${sum} ÷ ${k}`], why: `(${xs.join(' + ')}) ÷ ${k} = ${sum} ÷ ${k} = ${m}.` };
      }
    },
    median(r) {
      for (;;) {
        const k = pickOf(r, [5, 7, 6]), xs = Array.from({ length: k }, () => int(r, 1, 20)), st = [...xs].sort((a, b) => a - b), md = k % 2 ? st[k >> 1] : (st[k / 2 - 1] + st[k / 2]) / 2;
        if (!Number.isInteger(md)) continue;
        return { band: 2, q: `Cari median bagi data ini: ${xs.join(', ')}`, answer: num(md),
          options: options(r, num(md), [xs[k >> 1], st[k - 1] - st[0], st[(k >> 1) + 1]].filter(w => w !== md).map(num), nearN(md)),
          hints: ['Susun data dahulu, dari kecil ke besar', `${st.join(', ')}: ambil nilai di tengah${k % 2 ? '' : ' (purata dua nilai tengah)'}`],
          why: `Tersusun: ${st.join(', ')}. Median = ${md}.` };
      }
    },
    mod(r) {
      const md = int(r, 1, 6), others = shuffle(r, [1, 2, 3, 4, 5, 6].filter(v => v !== md)).slice(0, 4), xs = shuffle(r, [md, md, md, others[0], others[0], others[1], others[2], others[3]]);
      return { band: 1, q: `Skor sebiji dadu yang dilambung 8 kali: ${xs.join(', ')}. Apakah mod?`, answer: num(md),
        options: options(r, num(md), [others[0], others[1], 8].filter(w => w !== md).map(num), nearN(md)),
        hints: ['Mod ialah nilai yang paling kerap muncul', 'Kira berapa kali setiap nilai muncul.'], why: `${md} muncul 3 kali, paling kerap. Mod = ${md}.` };
    },
    julat(r) {
      for (;;) {
        const xs = Array.from({ length: int(r, 5, 7) }, () => int(r, 10, 60)), hi = Math.max(...xs), lo = Math.min(...xs), rg = hi - lo;
        if (rg < 5) continue;
        return { band: 1, q: `Jisim (kg) beberapa orang murid: ${xs.join(', ')}. Berapakah julat jisim itu?`, answer: num(rg),
          options: options(r, num(rg), [hi, xs[xs.length - 1] - xs[0], hi + lo].filter(w => w !== rg && w > 0).map(num), nearN(rg)),
          hints: ['Julat = nilai terbesar − nilai terkecil', `${hi} − ${lo}`], why: `${hi} − ${lo} = ${rg} kg.` };
      }
    },
    cariNilai(r) {
      for (;;) {
        const k = int(r, 4, 5), m = int(r, 5, 12), known = Array.from({ length: k - 1 }, () => int(r, m - 4, m + 4)), have = known.reduce((a, b) => a + b, 0), x = m * k - have;
        if (x < 1 || x > 30) continue;
        return { band: 3, q: `Min bagi ${k} nombor ialah ${m}. ${k === 5 ? 'Empat' : 'Tiga'} daripadanya ialah ${known.join(', ')}. Cari nombor yang ${k === 5 ? 'kelima' : 'keempat'}.`, answer: num(x),
          options: options(r, num(x), [m, m * k, x + k].filter(w => w !== x).map(num), nearN(x)),
          hints: ['Jumlah semua nombor = min × bilangan', `${m} × ${k} = ${m * k}, tolak jumlah yang diketahui.`], why: `${m} × ${k} = ${m * k}. ${m * k} − ${have} = ${x}.` };
      }
    },
    peluang(r) {
      const fr = (p, q) => { const h = gcd(p, q); return `${p / h}/${q / h}`; };
      const a = int(r, 2, 7), b = int(r, 2, 7), c = int(r, 1, 5), n = a + b + c, ans = fr(a, n);
      return { band: 2, q: `Sebuah beg mengandungi ${a} guli merah, ${b} guli biru dan ${c} guli hijau. Sebiji guli dipilih secara rawak. Apakah kebarangkalian guli itu merah?`, answer: ans,
        options: options(r, ans, [...new Set([fr(a, b + c), fr(b, n), fr(a + c, n), fr(c, n), fr(1, 3)])].filter(w => w !== ans)),
        hints: ['P(E) = bilangan kesudahan E ÷ jumlah kesudahan', `${a} ÷ (${a} + ${b} + ${c})`], why: `P(merah) = ${a}/${n}${fr(a, n) !== `${a}/${n}` ? ` = ${ans}` : ''}.` };
    },
    pelengkap(r) {
      const fr = (x, y) => { const h = gcd(x, y); return `${x / h}/${y / h}`; }, q = pickOf(r, [5, 7, 8, 9, 10, 12]), p = int(r, 1, q - 1), ans = fr(q - p, q);
      return { band: 2, q: `Kebarangkalian hujan esok ialah ${fr(p, q)}. Apakah kebarangkalian esok tidak hujan?`, answer: ans,
        options: options(r, ans, [...new Set([fr(p, q), fr(q, q + p), `1/${q}`, fr(p, q + 1), fr(q - p, q + 1)])].filter(w => w !== ans)),
        hints: ["P(E') = 1 − P(E)", `1 − ${fr(p, q)}`], why: `1 − ${fr(p, q)} = ${ans}.` };
    },
    dadu(r) {
      const kind = pickOf(r, ['genap', 'ganjil', 'lebih', 'kurang', 'perdana']), k = int(r, 2, 4), set = { genap: [2, 4, 6], ganjil: [1, 3, 5], lebih: [1, 2, 3, 4, 5, 6].filter(v => v > k), kurang: [1, 2, 3, 4, 5, 6].filter(v => v < k), perdana: [2, 3, 5] }[kind];
      const what = { genap: 'nombor genap', ganjil: 'nombor ganjil', lebih: `nombor lebih besar daripada ${k}`, kurang: `nombor kurang daripada ${k}`, perdana: 'nombor perdana' }[kind];
      const h = gcd(set.length, 6), ans = `${set.length / h}/${6 / h}`;
      return { band: 2, q: `Sebiji dadu adil dilambung. Apakah kebarangkalian mendapat ${what}?`, answer: ans,
        options: options(r, ans, ['1/6', '1/2', '1/3', '2/3', '5/6'].filter(w => w !== ans)),
        hints: ['Ruang sampel dadu: 1, 2, 3, 4, 5, 6', `Kesudahan: ${set.join(', ')}`], why: `${set.length} daripada 6 kesudahan: ${set.length}/6${h > 1 ? ` = ${ans}` : ''}.` };
    },
    sahkan(r) {
      const xs = Array.from({ length: 5 }, () => int(r, 1, 12)), st = [...xs].sort((a, b) => a - b), md = st[2], shown = r() < 0.5 ? md : (xs[2] !== md ? xs[2] : md + 1);
      return { band: 2, type: 'truefalse', q: `Median bagi ${xs.join(', ')} ialah ${shown}.`, answer: shown === md,
        hints: ['Susun data dahulu.', `${st.join(', ')}`], why: `Tersusun: ${st.join(', ')}. Median = ${md}${shown === md ? ', jadi betul' : `, bukan ${shown}`}.` };
    },
  },
  'GEO.ANGLE': {   // T1 KP2027: Garis dan sudut, Segi tiga dan sisi empat (dengan teorem Pythagoras)
    pelengkap(r) {
      const a = int(r, 12, 78), x = 90 - a;
      return { band: 1, q: `Sudut P dan sudut Q ialah sudut pelengkap. Jika P = ${a}°, cari Q.`, answer: `${x}°`,
        options: options(r, `${x}°`, [180 - a, a, 360 - a].filter(w => w !== x).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
        hints: ['Sudut pelengkap: hasil tambah 90°', `90° − ${a}°`], why: `${a}° + ${x}° = 90°.` };
    },
    penggenap(r) {
      const a = int(r, 25, 165), x = 180 - a;
      return { band: 1, q: `Dua sudut pada satu garis lurus. Satu sudut ialah ${a}°. Cari sudut yang satu lagi.`, answer: `${x}°`,
        options: options(r, `${x}°`, [90 - a, a, 360 - a].filter(w => w !== x && w > 0).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
        hints: ['Sudut pada garis lurus: hasil tambah 180°', `180° − ${a}°`], why: `${a}° + ${x}° = 180°.` };
    },
    bucu(r) {
      const a = int(r, 20, 160), kind = pickOf(r, ['bertentang bucu', 'selang-seli', 'sepadan']);
      const ctx = kind === 'bertentang bucu' ? `Dua garis lurus bersilang. Satu sudut ialah ${a}°. Berapakah sudut yang bertentang bucu dengannya?`
        : `Dua garis selari dipotong oleh satu garis rentas. Satu sudut ialah ${a}°. Berapakah sudut ${kind} dengannya?`;
      return { band: 1, q: ctx, answer: `${a}°`, options: options(r, `${a}°`, [180 - a, 90 - a, 360 - a].filter(w => w !== a && w > 0).map(v => `${v}°`), d => [`${a + d}°`, `${a - d}°`]),
        hints: [`Sudut ${kind} adalah sama besar.`, 'Tiada apa-apa perlu dikira.'], why: `Sudut ${kind} sama: ${a}°.` };
    },
    pedalaman(r) {
      const a = int(r, 35, 145), x = 180 - a;
      return { band: 2, q: `Dua garis selari dipotong oleh satu garis rentas. Sudut pedalaman ialah ${a}°. Cari sudut pedalaman yang satu lagi di sebelah yang sama.`, answer: `${x}°`,
        options: options(r, `${x}°`, [a, 90 - a, 360 - a].filter(w => w !== x && w > 0).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
        hints: ['Sudut pedalaman (di antara dua garis selari, sebelah yang sama): hasil tambah 180°', `180° − ${a}°`], why: `${a}° + ${x}° = 180°.` };
    },
    segitiga(r) {
      const a = int(r, 25, 90), b = int(r, 20, 150 - a), x = 180 - a - b;
      return { band: 1, q: `Dua sudut sebuah segi tiga ialah ${a}° dan ${b}°. Cari sudut ketiga.`, answer: `${x}°`,
        options: options(r, `${x}°`, [360 - a - b, a + b, 90 - Math.abs(a - b)].filter(w => w !== x && w > 0).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
        hints: ['Hasil tambah sudut segi tiga = 180°', `180° − ${a}° − ${b}°`], why: `180° − ${a}° − ${b}° = ${x}°.` };
    },
    peluaran(r) {
      const a = int(r, 30, 80), b = int(r, 25, 80), x = a + b;
      return { band: 2, q: `Dalam sebuah segi tiga, dua sudut pedalaman ialah ${a}° dan ${b}°. Berapakah sudut peluaran pada bucu ketiga?`, answer: `${x}°`,
        options: options(r, `${x}°`, [180 - a - b, 180 - x + a, 360 - x].filter(w => w !== x && w > 0).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
        hints: ['Sudut peluaran = hasil tambah dua sudut pedalaman yang bertentangan', `${a}° + ${b}°`], why: `${a}° + ${b}° = ${x}° (atau 180° − ${180 - x}°).` };
    },
    sisiempat(r) {
      for (;;) {
        const a = int(r, 60, 130), b = int(r, 60, 130), c = int(r, 50, 130), x = 360 - a - b - c;
        if (x < 40 || x > 170) continue;
        return { band: 2, q: `Tiga sudut sebuah sisi empat ialah ${a}°, ${b}° dan ${c}°. Cari sudut keempat.`, answer: `${x}°`,
          options: options(r, `${x}°`, [180 - a - b - c, 360 - a - b, x + 90].filter(w => w !== x && w > 0).map(v => `${v}°`), d => [`${x + d}°`, `${x - d}°`]),
          hints: ['Hasil tambah sudut sisi empat = 360°', `360° − ${a}° − ${b}° − ${c}°`], why: `360° − ${a + b + c}° = ${x}°.` };
      }
    },
    pythagoras(r) {
      const [p, q, h] = pickOf(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]]), leg = r() < 0.5;
      return leg
        ? { band: 3, q: `Sebuah segi tiga bersudut tegak mempunyai hipotenus ${h} cm dan satu sisi ${p} cm. Cari panjang sisi yang satu lagi.`, answer: `${q} cm`,
          options: options(r, `${q} cm`, [h - p, h + p, Math.round(Math.sqrt(h * h + p * p))].filter(w => w !== q).map(v => `${v} cm`), d => [`${q + d} cm`, `${q - d} cm`]),
          hints: ['Hipotenus² = sisi² + sisi², jadi sisi² = hipotenus² − sisi²', `√(${h}² − ${p}²) = √${h * h - p * p}`], why: `√(${h * h} − ${p * p}) = √${q * q} = ${q} cm.` }
        : { band: 2, q: `Dua sisi yang membentuk sudut tegak sebuah segi tiga ialah ${p} cm dan ${q} cm. Cari panjang hipotenus.`, answer: `${h} cm`,
          options: options(r, `${h} cm`, [p + q, q + 1, Math.abs(q - p) + 4].filter(w => w !== h).map(v => `${v} cm`), d => [`${h + d} cm`, `${h - d} cm`]),
          hints: ['Teorem Pythagoras: hipotenus² = a² + b²', `√(${p}² + ${q}²) = √${p * p + q * q}`], why: `√(${p * p} + ${q * q}) = √${h * h} = ${h} cm.` };
    },
    sahkan(r) {
      const [p, q, h] = pickOf(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), ok = r() < 0.5, c = ok ? h : h + pickOf(r, [-1, 1]);
      return { band: 2, type: 'truefalse', q: `Segi tiga dengan sisi ${p} cm, ${q} cm dan ${c} cm ialah segi tiga bersudut tegak.`, answer: ok,
        hints: ['Uji: adakah sisi terpanjang² = jumlah kuasa dua dua sisi yang lain?', `${p}² + ${q}² = ${p * p + q * q}, ${c}² = ${c * c}`],
        why: `${p * p} + ${q * q} = ${p * p + q * q}${ok ? ` = ${c}², jadi betul` : `, tetapi ${c}² = ${c * c}`}.` };
    },
  },
  'DAT.HANDLE': {   // T1 KP2027: Pengendalian data
    kekerapan(r) {
      const cats = ['M', 'B', 'H', 'K'], names = { M: 'merah', B: 'biru', H: 'hijau', K: 'kuning' }, xs = Array.from({ length: int(r, 10, 14) }, () => pickOf(r, cats)), c = pickOf(r, cats.filter(v => xs.includes(v))), f = xs.filter(v => v === c).length;
      return { band: 1, q: `Warna kegemaran murid (M = merah, B = biru, H = hijau, K = kuning): ${xs.join(', ')}. Berapakah kekerapan warna ${names[c]}?`, answer: num(f),
        options: options(r, num(f), [xs.length, f + 2, xs.length - f].filter(w => w !== f && w >= 0).map(num), nearN(f)),
        hints: ['Kira berapa kali huruf itu muncul (guna gundalan).', `Cari setiap ${c}.`], why: `${c} muncul ${f} kali.` };
    },
    jumlah(r) {
      const fs = Array.from({ length: 4 }, () => int(r, 2, 15)), cat = ['Bola sepak', 'Badminton', 'Bola jaring', 'Renang'], n = fs.reduce((a, b) => a + b, 0);
      return { band: 1, q: `Jadual kekerapan sukan kegemaran: ${cat.map((c, i) => `${c} ${fs[i]}`).join(', ')}. Berapakah bilangan murid yang ditinjau?`, answer: num(n),
        options: options(r, num(n), [Math.max(...fs), n - fs[0], 4].filter(w => w !== n).map(num), nearN(n)),
        hints: ['Jumlah murid = jumlah semua kekerapan', fs.join(' + ')], why: `${fs.join(' + ')} = ${n}.` };
    },
    pai(r) {
      const n = pickOf(r, [20, 24, 30, 36, 40, 60, 72]), ks = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30].filter(k => k < n && (k * 360) % n === 0), k = pickOf(r, ks), ang = k * 360 / n;
      return { band: 2, q: `Seramai ${n} orang murid ditinjau. ${k} orang memilih nasi lemak. Dalam carta pai, berapakah sudut sektor nasi lemak?`, answer: `${ang}°`,
        options: options(r, `${ang}°`, [k * 10, Math.round(k / n * 100), 360 - ang].filter(w => w !== ang && w > 0).map(v => `${v}°`), d => [`${ang + d * 2}°`, `${ang - d * 2}°`]),
        hints: ['Sudut sektor = (kekerapan ÷ jumlah) × 360°', `${k}/${n} × 360°`], why: `${k}/${n} × 360° = ${ang}°.` };
    },
    peratus(r) {
      const ang = pickOf(r, [36, 72, 90, 108, 144, 180, 54, 18, 126, 162]), p = ang / 3.6;
      return { band: 2, q: `Satu sektor dalam carta pai bersudut ${ang}°. Berapa peratuskah sektor itu daripada keseluruhan data?`, answer: `${p}%`,
        options: options(r, `${p}%`, [ang, Math.round(ang / 3.6 * 2), 100 - p].filter(w => w !== p).map(v => `${v}%`), d => [`${p + d * 5}%`, `${p - d * 5}%`].filter(x => !x.startsWith('-'))),
        hints: ['Peratus = sudut ÷ 360° × 100%', `${ang} ÷ 360 × 100`], why: `${ang}/360 × 100% = ${p}%.` };
    },
    palang(r) {
      const days = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat'], v = days.map(() => int(r, 2, 12) * 5), [i, j] = shuffle(r, [0, 1, 2, 3, 4]).slice(0, 2);
      if (v[i] === v[j]) v[j] += 5;
      const dd = Math.abs(v[i] - v[j]);
      return { band: 1, q: `Carta palang jualan roti: ${days.map((x, k) => `${x} ${v[k]}`).join(', ')}. Berapakah beza jualan antara ${days[i]} dan ${days[j]}?`, answer: num(dd),
        options: options(r, num(dd), [v[i] + v[j], Math.max(...v) - Math.min(...v), v[i]].filter(w => w !== dd).map(num), d => [num(dd + d * 5), ...(dd - d * 5 > 0 ? [num(dd - d * 5)] : [])]),
        hints: ['Baca tinggi kedua-dua palang, kemudian tolak.', `${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])}`], why: `${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])} = ${dd}.` };
    },
    jenis(r) {
      const [what, ans] = pickOf(r, [['warna kereta di tempat letak kereta', 'Data kategori'], ['jenama telefon murid', 'Data kategori'], ['bilangan adik-beradik murid', 'Data numerik diskret'],
        ['bilangan buku yang dibaca sebulan', 'Data numerik diskret'], ['tinggi murid (cm)', 'Data numerik selanjar'], ['masa larian 100 m (s)', 'Data numerik selanjar'], ['jisim beg sekolah (kg)', 'Data numerik selanjar'], ['bulan lahir murid', 'Data kategori']]);
      return { band: 2, q: `Apakah jenis data bagi: ${what}?`, answer: ans, options: shuffle(r, ['Data kategori', 'Data numerik diskret', 'Data numerik selanjar', 'Bukan data']),
        hints: ['Kategori: label atau kumpulan. Diskret: dibilang (nombor bulat). Selanjar: diukur.', 'Boleh dibilang atau diukur?'], why: `${what[0].toUpperCase() + what.slice(1)}: ${ans.toLowerCase()}.` };
    },
    sahkan(r) {
      const n = pickOf(r, [30, 36, 40, 60]), k = pickOf(r, [3, 6, 9, 10, 12, 15].filter(x => x < n && (x * 360) % n === 0)), ang = k * 360 / n, ok = r() < 0.5, shown = ok ? ang : ang + pickOf(r, [-10, 10, 20]);
      return { band: 2, type: 'truefalse', q: `Daripada ${n} orang murid, ${k} orang suka sains. Sudut sektor sains dalam carta pai ialah ${shown}°.`, answer: ok,
        hints: ['Sudut sektor = kekerapan ÷ jumlah × 360°', `${k}/${n} × 360°`], why: `${k}/${n} × 360° = ${ang}°${ok ? ', jadi betul' : `, bukan ${shown}°`}.` };
    },
  },
  'IDX.LAW': {   // T3 Bab 1 Indeks, Bab 2 Bentuk piawai
    darab(r) {
      const a = pickOf(r, [2, 3, 5, 7, 10, 'x', 'y']), m = int(r, 2, 7), n = int(r, 2, 6), p = m + n;
      return { band: 1, q: `Ringkaskan ${a}${sup(m)} × ${a}${sup(n)}.`, answer: `${a}${sup(p)}`,
        options: options(r, `${a}${sup(p)}`, [`${a}${sup(m * n)}`, `${typeof a === 'number' ? a * a : a + a}${sup(p)}`, `${a}${sup(Math.abs(m - n) || p + 2)}`], d => [`${a}${sup(p + d)}`, `${a}${sup(p - d)}`]),
        hints: ['Darab, asas sama: tambah indeks. aᵐ × aⁿ = aᵐ⁺ⁿ', `${m} + ${n}`], why: `${a}${sup(m)} × ${a}${sup(n)} = ${a}${sup(m)}⁺${sup(n)} = ${a}${sup(p)}.` };
    },
    bahagi(r) {
      const a = pickOf(r, [2, 3, 4, 6, 'k', 'm']), n = int(r, 2, 5), p = int(r, 1, 6), m = n + p;
      return { band: 1, q: `Ringkaskan ${a}${sup(m)} ÷ ${a}${sup(n)}.`, answer: p === 1 ? String(a) : `${a}${sup(p)}`,
        options: options(r, p === 1 ? String(a) : `${a}${sup(p)}`, [`${a}${sup(m + n)}`, ...(m % n === 0 && m / n !== p ? [`${a}${sup(m / n)}`] : []), '1'], d => [`${a}${sup(p + d)}`, ...(p - d > 1 ? [`${a}${sup(p - d)}`] : [])]),
        hints: ['Bahagi, asas sama: tolak indeks. aᵐ ÷ aⁿ = aᵐ⁻ⁿ', `${m} − ${n}`], why: `${a}${sup(m)} ÷ ${a}${sup(n)} = ${a}${sup(m - n)}${p === 1 ? ` = ${a}` : ''}.` };
    },
    kuasa(r) {
      const a = pickOf(r, [2, 3, 5, 'p', 'h']), m = int(r, 2, 5), n = int(r, 2, 4), p = m * n;
      return { band: 2, q: `Ringkaskan (${a}${sup(m)})${sup(n)}.`, answer: `${a}${sup(p)}`,
        options: options(r, `${a}${sup(p)}`, [`${a}${sup(m + n)}`, `${a}${sup(m ** n > 99 ? p + m : m ** n)}`, `${a}${sup(p + 1)}`], d => [`${a}${sup(p + d * 2)}`, `${a}${sup(p - d)}`]),
        hints: ['Kuasa bagi kuasa: darab indeks. (aᵐ)ⁿ = aᵐⁿ', `${m} × ${n}`], why: `(${a}${sup(m)})${sup(n)} = ${a}${sup(m)}ˣ${sup(n)} = ${a}${sup(p)}.` };
    },
    sifar(r) {
      const a = pickOf(r, [5, 9, 12, 25, 100, 3]), b = int(r, 2, 4), v = b ** 2;
      return { band: 1, q: `Nilaikan ${a}⁰ + ${b}².`, answer: num(1 + v),
        options: options(r, num(1 + v), [v, a + v, 2 * b].filter(w => w !== 1 + v).map(num), nearN(1 + v)),
        hints: ['Sebarang nombor (bukan sifar) kuasa sifar ialah 1: a⁰ = 1', `1 + ${b} × ${b}`], why: `${a}⁰ = 1 dan ${b}² = ${v}. 1 + ${v} = ${1 + v}.` };
    },
    negatif(r) {
      const [a, n] = pickOf(r, [[2, 3], [2, 4], [3, 2], [5, 2], [10, 3], [4, 2], [2, 5], [3, 3]]), v = a ** n;
      return { band: 2, q: `Nilaikan ${a}${sup(-n)}.`, answer: `1/${v}`,
        options: options(r, `1/${v}`, [`−${v}`, `−${a * n}`, `1/${a * n}`].filter(w => w !== `1/${v}`), d => [`1/${v + d}`, `1/${v * (d + 1)}`]),
        hints: ['Indeks negatif: a⁻ⁿ = 1/aⁿ', `1 ÷ ${a}${sup(n)}`], why: `${a}${sup(-n)} = 1/${a}${sup(n)} = 1/${v}.` };
    },
    pecahan(r) {
      const [a, p, q, v] = pickOf(r, [[8, 1, 3, 2], [27, 1, 3, 3], [16, 1, 4, 2], [25, 1, 2, 5], [64, 2, 3, 16], [8, 2, 3, 4], [81, 3, 4, 27], [32, 2, 5, 4], [100, 3, 2, 1000], [125, 2, 3, 25]]);
      return { band: 3, q: `Nilaikan ${a}^(${p}/${q}).`, answer: num(v),
        options: options(r, num(v), [a * p / q, Math.round(a / q), v * 2].filter(w => w !== v && Number.isInteger(w)).map(num), nearN(v)),
        hints: [`a^(m/n): ambil punca kuasa ${q} dahulu, kemudian kuasa ${p}.`, `Punca kuasa ${q} bagi ${a} = ${Math.round(a ** (1 / q))}`], why: `Punca kuasa ${q} bagi ${a} = ${Math.round(a ** (1 / q))}, kuasa ${p}: ${v}.` };
    },
    nilai(r) {
      for (;;) {
        const a = pickOf(r, [2, 3]), m = int(r, 3, 7), n = int(r, 1, 4), k = int(r, 2, 7), p = m + n - k;
        if (p < 1 || a ** p > 81) continue;
        const v = a ** p;
        return { band: 2, q: `Nilaikan ${a}${sup(m)} × ${a}${sup(n)} ÷ ${a}${sup(k)}.`, answer: num(v),
          options: options(r, num(v), [a * p, a ** (m * n - k) > 1000 ? v * a * a : a ** (m * n - k), p].filter(w => w !== v && w > 0).map(num), nearN(v)),
          hints: ['Tambah indeks bagi darab, tolak bagi bahagi.', `${m} + ${n} − ${k} = ${p}`], why: `${a}${sup(m)}⁺${sup(n)}⁻${sup(k)} = ${a}${sup(p)} = ${v}.` };
      }
    },
    piawai(r) {
      const d = int(r, 11, 98), e = int(r, 3, 6), big = d * 10 ** (e - 1), A = d / 10;
      return { band: 1, q: `Tulis ${fmt(big)} dalam bentuk piawai.`, answer: `${dec1(A)} × 10${sup(e)}`,
        options: options(r, `${dec1(A)} × 10${sup(e)}`, [`${d} × 10${sup(e - 1 === e ? e + 1 : e - 1)}`, `${dec1(A)} × 10${sup(e + 1)}`, `${dec1(A)} × 10${sup(e - 1)}`], k => [`${dec1(A)} × 10${sup(e + k + 1)}`]),
        hints: ['Bentuk piawai: A × 10ⁿ, dengan 1 ≤ A < 10', `Gerakkan titik perpuluhan ${e} tempat ke kiri`], why: `${fmt(big)} = ${dec1(A)} × 10${sup(e)}.` };
    },
    piawaiKecil(r) {
      const d = int(r, 11, 98), e = int(r, 2, 5), A = d / 10, small = (d / 10) / 10 ** e;
      const shown = small.toFixed(e + 1).replace(/0+$/, '');
      return { band: 2, q: `Tulis ${shown} dalam bentuk piawai.`, answer: `${dec1(A)} × 10${sup(-e)}`,
        options: options(r, `${dec1(A)} × 10${sup(-e)}`, [`${dec1(A)} × 10${sup(e)}`, `${dec1(A)} × 10${sup(-e - 1)}`, `${d} × 10${sup(-e)}`], k => [`${dec1(A)} × 10${sup(-e + k)}`]),
        hints: ['Nombor kurang daripada 1: indeks negatif.', `Gerakkan titik perpuluhan ${e} tempat ke kanan`], why: `${shown} = ${dec1(A)} × 10${sup(-e)}.` };
    },
    piawaiNilai(r) {
      const d = int(r, 11, 98), e = int(r, 2, 5), A = d / 10, v = d * 10 ** (e - 1);
      return { band: 2, q: `Tulis ${dec1(A)} × 10${sup(e)} sebagai nombor tunggal.`, answer: fmt(v),
        options: options(r, fmt(v), [fmt(v * 10), fmt(v / 10), fmt(d * 10 ** e * 10)].filter(w => w !== fmt(v)), k => [fmt(v * 10 ** (k + 1))]),
        hints: [`Darab dengan 10${sup(e)}: gerakkan titik perpuluhan ${e} tempat ke kanan`, `${dec1(A)} × ${fmt(10 ** e)}`], why: `${dec1(A)} × ${fmt(10 ** e)} = ${fmt(v)}.` };
    },
    sahkan(r) {
      const a = pickOf(r, [2, 3, 'x']), m = int(r, 2, 5), n = int(r, 2, 4), ok = r() < 0.5, shown = ok ? m * n : m + n;
      return { band: 2, type: 'truefalse', q: `(${a}${sup(m)})${sup(n)} = ${a}${sup(shown)}`, answer: ok,
        hints: ['Kuasa bagi kuasa: darab indeks', `${m} × ${n}`], why: `(${a}${sup(m)})${sup(n)} = ${a}${sup(m * n)}${ok ? ', jadi betul' : `, bukan ${a}${sup(shown)}`}.` };
    },
  },
  'FIN.CONS': {   // T3 Bab 3 Matematik pengguna: simpanan dan pelaburan, kredit dan hutang
    faedah(r) {
      const P = pickOf(r, [500, 800, 1000, 1200, 2000, 2500, 3000, 5000]), k = pickOf(r, [2, 3, 4, 5, 6]), t = int(r, 1, 5), I = P * k * t / 100;
      return { band: 1, q: `Encik Ali menyimpan RM${fmt(P)} dalam akaun simpanan dengan kadar faedah mudah ${k}% setahun. Berapakah faedah yang diperoleh selepas ${t} tahun?`, answer: `RM${fmt(I)}`,
        options: options(r, `RM${fmt(I)}`, [P * k / 100, P + I, P * k * (t + 1) / 100].filter(w => w !== I).map(w => `RM${fmt(w)}`), d => [`RM${fmt(I + d * 10)}`, `RM${fmt(Math.max(5, I - d * 10))}`]),
        hints: ['Faedah mudah: I = Prt', `RM${fmt(P)} × ${k}/100 × ${t}`], why: `I = ${fmt(P)} × ${k}% × ${t} = RM${fmt(I)}.` };
    },
    jumlah(r) {
      const P = pickOf(r, [1000, 1500, 2000, 4000, 6000]), k = pickOf(r, [3, 4, 5]), t = int(r, 2, 4), I = P * k * t / 100, A = P + I;
      return { band: 2, q: `Aina melabur RM${fmt(P)} dengan faedah mudah ${k}% setahun selama ${t} tahun. Berapakah jumlah wang Aina pada akhir tempoh itu?`, answer: `RM${fmt(A)}`,
        options: options(r, `RM${fmt(A)}`, [I, P + P * k / 100, A + P * k / 100].filter(w => w !== A).map(w => `RM${fmt(w)}`), d => [`RM${fmt(A + d * 20)}`, `RM${fmt(A - d * 20)}`]),
        hints: ['Jumlah = pokok + faedah', `${fmt(P)} + ${fmt(P)} × ${k}% × ${t}`], why: `Faedah = RM${fmt(I)}. Jumlah = ${fmt(P)} + ${fmt(I)} = RM${fmt(A)}.` };
    },
    kompaun(r) {
      for (;;) {
        const k = pickOf(r, [5, 10, 20]), t = 2, P = pickOf(r, [400, 800, 1000, 1200, 2000, 4000]), A = P * (100 + k) ** t / 10000;
        if (!Number.isInteger(A)) continue;
        const simple = P + P * k * t / 100;
        return { band: 3, q: `RM${fmt(P)} disimpan dengan faedah ${k}% setahun, dikompaun setiap tahun. Berapakah nilai matang selepas ${t} tahun?`, answer: `RM${fmt(A)}`,
          options: options(r, `RM${fmt(A)}`, [simple, A - P, P * (100 + k) / 100].filter(w => w !== A).map(w => `RM${fmt(w)}`), d => [`RM${fmt(A + d * 10)}`, `RM${fmt(A - d * 10)}`]),
          hints: ['Faedah kompaun: MV = P(1 + r/n)ⁿᵗ', `${fmt(P)} × ${(100 + k) / 100} × ${(100 + k) / 100}`], why: `Tahun 1: ${fmt(P * (100 + k) / 100)}. Tahun 2: ${fmt(A)}. Nilai matang RM${fmt(A)}.` };
      }
    },
    dividen(r) {
      const n = pickOf(r, [500, 1000, 2000, 4000]), k = pickOf(r, [3, 4, 5, 6, 8]), D = n * k / 100;
      return { band: 1, q: `Pelaburan unit amanah bernilai RM${fmt(n)} memberi dividen ${k}% setahun. Berapakah dividen setahun?`, answer: `RM${fmt(D)}`,
        options: options(r, `RM${fmt(D)}`, [n + D, k * 10, D * 2].filter(w => w !== D).map(w => `RM${fmt(w)}`), d => [`RM${fmt(D + d * 5)}`, `RM${fmt(Math.max(1, D - d * 5))}`]),
        hints: ['Dividen = kadar dividen × modal', `${k}% × ${fmt(n)}`], why: `${k}/100 × ${fmt(n)} = RM${fmt(D)}.` };
    },
    pulangan(r) {
      const C = pickOf(r, [1000, 2000, 2500, 4000, 5000]), p = pickOf(r, [4, 5, 8, 10, 12, 15, 20]), G = C * p / 100;
      return { band: 2, q: `Zul membeli saham bernilai RM${fmt(C)} dan memperoleh keuntungan RM${fmt(G)}. Berapakah pulangan pelaburan (ROI)?`, answer: `${p}%`,
        options: options(r, `${p}%`, [p * 10, 100 - p, p + 5].filter(w => w !== p).map(w => `${w}%`), d => [`${p + d}%`, `${Math.max(1, p - d)}%`]),
        hints: ['ROI = jumlah pulangan ÷ modal × 100%', `${fmt(G)} ÷ ${fmt(C)} × 100%`], why: `${fmt(G)}/${fmt(C)} × 100% = ${p}%.` };
    },
    kadKredit(r) {
      const B = pickOf(r, [1000, 1200, 2000, 2400, 3000]), k = pickOf(r, [1.5, 1.25, 1]), f = B * k / 100;
      if (!Number.isInteger(f)) return { band: 2, q: `Baki tertunggak kad kredit RM${fmt(B)} dikenakan caj kewangan 1% sebulan. Berapakah caj kewangan bulan itu?`, answer: `RM${fmt(B / 100)}`,
        options: options(r, `RM${fmt(B / 100)}`, [B / 10, B * 12 / 100, B / 100 + 10].map(w => `RM${fmt(w)}`), d => [`RM${fmt(B / 100 + d * 3)}`]), hints: ['Caj = baki × kadar', `${fmt(B)} × 1%`], why: `${fmt(B)} × 1% = RM${fmt(B / 100)}.` };
      return { band: 2, q: `Baki tertunggak kad kredit RM${fmt(B)} dikenakan caj kewangan ${k}% sebulan. Berapakah caj kewangan bulan itu?`, answer: `RM${fmt(f)}`,
        options: options(r, `RM${fmt(f)}`, [B * k / 10, B / 100, f * 12].filter(w => w !== f && Number.isInteger(w)).map(w => `RM${fmt(w)}`), d => [`RM${fmt(f + d * 3)}`, `RM${fmt(Math.max(1, f - d * 3))}`]),
        hints: ['Caj kewangan = baki tertunggak × kadar', `${fmt(B)} × ${k}%`], why: `${fmt(B)} × ${k}/100 = RM${fmt(f)}.` };
    },
    pinjaman(r) {
      for (;;) {
        const P = pickOf(r, [3000, 4000, 6000, 8000, 12000]), k = pickOf(r, [3, 4, 5, 6]), t = int(r, 2, 4), A = P + P * k * t / 100, m = A / (12 * t);
        if (!Number.isInteger(m)) continue;
        return { band: 3, q: `Pinjaman peribadi RM${fmt(P)} dengan kadar faedah ${k}% setahun selama ${t} tahun (faedah mudah). Berapakah ansuran bulanan?`, answer: `RM${fmt(m)}`,
          options: options(r, `RM${fmt(m)}`, [P / (12 * t), A / 12, A / t].filter(w => w !== m && Number.isInteger(w)).map(w => `RM${fmt(w)}`), d => [`RM${fmt(m + d * 5)}`, `RM${fmt(m - d * 5)}`]),
          hints: ['Jumlah bayaran balik = P + Prt, kemudian bahagi dengan bilangan bulan', `(${fmt(P)} + ${fmt(P * k * t / 100)}) ÷ ${12 * t}`], why: `Jumlah RM${fmt(A)} ÷ ${12 * t} bulan = RM${fmt(m)} sebulan.` };
      }
    },
    sahkan(r) {
      const P = pickOf(r, [1000, 2000, 5000]), k = pickOf(r, [2, 4, 5]), t = int(r, 2, 5), I = P * k * t / 100, ok = r() < 0.5, shown = ok ? I : P * k / 100;
      return { band: 2, type: 'truefalse', q: `Faedah mudah bagi RM${fmt(P)} pada kadar ${k}% setahun selama ${t} tahun ialah RM${fmt(shown)}.`, answer: ok,
        hints: ['I = Prt: jangan lupa darab dengan bilangan tahun', `${fmt(P)} × ${k}% × ${t}`], why: `${fmt(P)} × ${k}% × ${t} = RM${fmt(I)}${ok ? ', jadi betul' : `, bukan RM${fmt(shown)}`}.` };
    },
  },
  'TRIG.RATIO': {   // T3 Bab 4 Lukisan berskala, Bab 5 Nisbah trigonometri
    sinNilai(r) { return trigRatio(r, 'sin'); },
    kosNilai(r) { return trigRatio(r, 'kos'); },
    tanNilai(r) { return trigRatio(r, 'tan'); },
    cariSisi(r) {
      const [o, a] = pickOf(r, TRIPLES), k = int(r, 2, 5), A = a * k, O = o * k, g = gcd(o, a);
      return { band: 2, q: `Dalam segi tiga bersudut tegak, tan θ = ${o / g}/${a / g}. Sisi bersebelahan θ ialah ${A} cm. Berapakah panjang sisi bertentangan θ?`, answer: `${O} cm`,
        options: options(r, `${O} cm`, [A * a / o, A + o, O + a].filter(w => w !== O && Number.isInteger(w)).map(w => `${w} cm`), d => [`${O + d}`.concat(' cm'), `${O - d} cm`]),
        hints: ['tan θ = bertentangan ÷ bersebelahan', `bertentangan = ${A} × ${o / g}/${a / g}`], why: `${A} × ${o / g}/${a / g} = ${O} cm.` };
    },
    cariHip(r) {
      const [o, a, h] = pickOf(r, TRIPLES), k = int(r, 2, 4), O = o * k, H = h * k, g = gcd(o, h);
      return { band: 3, q: `Dalam segi tiga bersudut tegak, sin θ = ${o / g}/${h / g}. Sisi bertentangan θ ialah ${O} cm. Berapakah panjang hipotenus?`, answer: `${H} cm`,
        options: options(r, `${H} cm`, [O * o / h, a * k, O + h].filter(w => w !== H && Number.isInteger(w)).map(w => `${w} cm`), d => [`${H + d} cm`, `${H - d} cm`]),
        hints: ['sin θ = bertentangan ÷ hipotenus', `hipotenus = ${O} ÷ ${o / g}/${h / g}`], why: `${O} × ${h / g}/${o / g} = ${H} cm.` };
    },
    sudutKhas(r) {
      const [f, d, v] = pickOf(r, [['sin', 30, '1/2'], ['kos', 60, '1/2'], ['tan', 45, '1'], ['sin', 90, '1'], ['kos', 0, '1'], ['kos', 30, '√3/2'], ['sin', 60, '√3/2'], ['tan', 60, '√3'], ['tan', 30, '1/√3'], ['sin', 45, '1/√2']]);
      return { band: 2, q: `Apakah nilai ${f} ${d}°?`, answer: v,
        options: options(r, v, ['1/2', '√3/2', '1', '√3', '1/√2', '0', '2'].filter(w => w !== v), () => ['0', '2']),
        hints: ['Ingat segi tiga 30°–60°–90° (sisi 1, √3, 2) dan 45°–45°–90° (sisi 1, 1, √2).', `${f} = ${f === 'sin' ? 'bertentangan ÷ hipotenus' : f === 'kos' ? 'bersebelahan ÷ hipotenus' : 'bertentangan ÷ bersebelahan'}`], why: `${f} ${d}° = ${v}.` };
    },
    skala(r) {
      const n = pickOf(r, [50, 100, 200, 250, 500, 1000]), x = pickOf(r, [2, 3, 4, 5, 6, 8, 2.5, 1.5]), cm = x * n, m = cm / 100;
      if (!Number.isInteger(m)) return { band: 1, q: `Sebuah pelan dilukis dengan skala 1 : ${n}. Panjang bilik dalam pelan ialah ${x} cm. Berapakah panjang sebenar bilik itu dalam cm?`, answer: `${fmt(cm)} cm`,
        options: options(r, `${fmt(cm)} cm`, [x * n * 10, x + n, n / x].filter(w => w !== cm && Number.isInteger(w)).map(w => `${fmt(w)} cm`), d => [`${fmt(cm + d * n)} cm`]),
        hints: ['Panjang sebenar = panjang lukisan × n', `${x} × ${n}`], why: `${x} × ${n} = ${fmt(cm)} cm.` };
      return { band: 1, q: `Sebuah pelan dilukis dengan skala 1 : ${n}. Panjang bilik dalam pelan ialah ${x} cm. Berapakah panjang sebenar bilik itu dalam meter?`, answer: `${m} m`,
        options: options(r, `${m} m`, [cm, m * 10, Math.max(1, m / 10)].filter(w => w !== m && Number.isInteger(w)).map(w => `${fmt(w)} m`), d => [`${m + d} m`, ...(m - d > 0 ? [`${m - d} m`] : [])]),
        hints: ['Panjang sebenar = panjang lukisan × n, kemudian tukar cm kepada m (÷ 100)', `${x} × ${n} = ${fmt(cm)} cm`], why: `${x} × ${n} = ${fmt(cm)} cm = ${m} m.` };
    },
    skalaLukisan(r) {
      const n = pickOf(r, [100, 200, 500]), m = pickOf(r, [4, 6, 8, 10, 12, 15, 20]), cm = m * 100 / n;
      return { band: 2, q: `Sebuah dewan sepanjang ${m} m dilukis dengan skala 1 : ${n}. Berapakah panjang dewan itu dalam lukisan?`, answer: `${num(cm)} cm`,
        options: options(r, `${num(cm)} cm`, [m * n, m * 100, cm * 10].filter(w => w !== cm).map(w => `${fmt(w)} cm`), d => [`${cm + d} cm`]),
        hints: ['Tukar kepada cm dahulu, kemudian bahagi dengan n', `${m * 100} ÷ ${n}`], why: `${m} m = ${m * 100} cm. ${m * 100} ÷ ${n} = ${num(cm)} cm.` };
    },
    sahkan(r) {
      const [o, a, h] = pickOf(r, TRIPLES), k = int(r, 1, 3), f = pickOf(r, ['sin', 'kos', 'tan']), ok = r() < 0.5;
      const right = { sin: [o, h], kos: [a, h], tan: [o, a] }[f], wrong = { sin: [a, h], kos: [o, h], tan: [a, o] }[f], [p, q] = ok ? right : wrong;
      return { band: 2, type: 'truefalse', q: `Segi tiga bersudut tegak: sisi bertentangan θ = ${o * k} cm, bersebelahan θ = ${a * k} cm, hipotenus = ${h * k} cm. Maka ${f} θ = ${p}/${q}.`, answer: ok,
        hints: ['sin = t/h, kos = b/h, tan = t/b (t bertentangan, b bersebelahan, h hipotenus)', `${f} θ = ?`], why: `${f} θ = ${right[0]}/${right[1]}${ok ? ', jadi betul' : `, bukan ${p}/${q}`}.` };
    },
  },
};

/** The generated items for one skill: VARIANTS of every template, interleaved (variant 0 of each, then variant 1, ...),
 *  questions repeated by chance dropped. [] for a skill with no templates. */
export function generate(skill, n = VARIANTS) {
  const tpl = T[skill]; if (!tpl) return [];
  const short = { 'NUM.RAT.OP': 'NRO', 'NUM.HCF.LCM': 'HCF', 'RAT.RATIO': 'RAT', 'ALG.EXPR': 'EXP', 'ALG.LIN.EQ1': 'LIN', 'PAT.SEQ': 'SEQ', 'ALG.FACT': 'FAC', 'GRA.LINE': 'GRA', 'SPD.RATE': 'SPD', 'STA.DATA': 'STA', 'GEO.ANGLE': 'GEO', 'DAT.HANDLE': 'DAT', 'IDX.LAW': 'IDX', 'FIN.CONS': 'FIN', 'TRIG.RATIO': 'TRG' }[skill];
  const out = [], seen = new Set();
  for (let k = 0; k < n; k++) {
    for (const [name, f] of Object.entries(tpl)) {
      const id = `V${String(k).padStart(2, '0')}-${short}-${name}`;
      const it = f(rngOf(skill + '|' + name + '|' + k));
      if (seen.has(it.q)) continue; seen.add(it.q);
      out.push({ id, type: it.type || 'choose', ...it, skill, status: 'candidate', gen: true, standard_codes: [] });
    }
  }
  return out;
}

export const TEMPLATES = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Object.keys(v)]));
