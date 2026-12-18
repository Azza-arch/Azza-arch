// Fasa A: the question generator (src/learn/gen.js). Every generated item is solved again here from its own question text,
// by a solver written separately from the generator, so a template that computes the wrong answer, or offers a "wrong"
// option that is in fact right, fails the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, TEMPLATES, gcd, lcm } from '../../src/learn/gen.js';
import { validItem } from '../../src/learn/ask.js';
import { adaptPack, pickItem } from '../../src/learn/items.js';

const SKILLS = Object.keys(TEMPLATES);
const ALL = SKILLS.flatMap(s => generate(s));
const N = s => Number(String(s).replace('−', '-'));
const nums = q => (q.replace(/−/g, '-').match(/-?\d+/g) || []).map(Number);
const tpl = it => it.id.split('-').slice(1).join('-');
const reduce = (...xs) => { const g = xs.reduce(gcd); return xs.map(x => x / g).join(' : '); };
const isRatioOf = (s, ...xs) => reduce(...s.split(' : ').map(Number)) === reduce(...xs) && s.split(' : ').length === xs.length;

// answer of a numeric question, from its text alone
const SOLVE = {
  'NRO-agih': q => { const [a, b, c] = nums(q); return a * (b + c); },
  'NRO-cekap': q => nums(q).reduce((x, y) => x * y, 1),
  'NRO-hampir100': q => { const [a, b] = nums(q); return a * b; },
  'NRO-suhu': q => { const [t, a, b] = nums(q); return t + a - b; },
  'NRO-integer': q => { const [a, b, c] = nums(q); return a * b + c; },
  'NRO-baki': q => { const [t, , k] = nums(q); return t - t / k; },
  'NRO-diskaun': q => { const [p, d] = nums(q); return p - p * d / 100; },
  'HCF-fstb': q => { const [a, b] = nums(q); return gcd(a, b); },
  'HCF-gstk': q => { const [a, b] = nums(q); return lcm(a, b); },
  'HCF-bas': q => { const [a, b] = nums(q); return lcm(a, b); },
  'HCF-kayu': q => { const [a, b] = nums(q); return gcd(a, b); },
  'HCF-tiga': q => { const [a, b, c] = nums(q); return gcd(gcd(a, b), c); },
  'RAT-bahagi': q => { const [t, m, n] = nums(q); return t * m / (m + n); },
  'RAT-skala': q => { const [, k, d] = nums(q); return k * d; },
  'RAT-syiling': q => { const [p, , e] = nums(q); return p * e; },
  'EXP-nilai': q => { const [p, m, v] = nums(q.replace(/(\d)x/, '$1 x')); return p * v - m; },
  'LIN-selesai': q => { const [a, b, c] = nums(q.replace(/ \+ /, ' ').replace(/ − /, ' -')); return (c - b) / a; },
  'LIN-pecahan': q => { const [a, b, c] = nums(q); return (c - b) * a; },
  'LIN-kurungan': q => { const [a, b, c] = nums(q.replace(' − ', ' ')); return c / a + b; },
  'LIN-umur': q => { const k = /Dua/.test(q) ? 2 : 3, [b, c] = nums(q); return (c - b) / k; },
  'LIN-panjang': q => { const [w, P] = nums(q); return P / 2 - w; },
  'NRO-punca': q => { const [v] = nums(q); return Math.round(q.includes('∛') ? Math.cbrt(v) : Math.sqrt(v)); },
  // Tingkatan 2: Pola dan jujukan, from the terms shown alone
  'SEQ-seterusnya': q => { const t = nums(q); return 2 * t[t.length - 1] - t[t.length - 2]; },
  'SEQ-hilang': q => { const t = q.split(': ')[1].split(', '); const d = (Number(t[3]) - Number(t[0])) / 3; return Number(t[0]) + t.indexOf('?') * d; },
  'SEQ-darab': q => { const t = nums(q); return t[2] * t[2] / t[1]; },
  'SEQ-khas': q => {
    const t = nums(q), n = t.length;
    if (t.slice(2).every((v, i) => v === t[i] + t[i + 1])) return t[n - 1] + t[n - 2];
    const d = t.slice(1).map((v, i) => v - t[i]), dd = d[1] - d[0];
    assert.ok(d.slice(1).every((v, i) => v - d[i] === dd), q); return t[n - 1] + d[d.length - 1] + dd;
  },
  'SEQ-keN': q => { const [a, b, , n] = nums(q.replace('ke-', 'ke ')); return a + (n - 1) * (b - a); },
  'RAT-kadar': q => { const [d, t] = nums(q); return d / t; },
  'RAT-seunit': q => { const [k, p, m] = nums(q); return p / k * m; },
};
// answer of a written (expression / ratio) question
const SOLVE_S = {
  'RAT-termudah': q => { const [a, b] = nums(q); return reduce(a, b); },
  'RAT-tiga': q => { const [a, b, c] = nums(q); return reduce(a, b, c); },
  'EXP-serupa': q => { const [a, b] = nums(q); const v = q.match(/\d([a-z])/)[1]; return `${a + b}${v}`; },
  'EXP-perimeter': q => { const [a, b] = nums(q); return `2x + ${2 * a + 2 * b}`; },
  'SEQ-ungkapan': q => { const [a, b] = nums(q), d = b - a, c = a - d; return `${d}n${c ? (c < 0 ? ' − ' + -c : ' + ' + c) : ''}`; },
  'NRO-anggar': q => { const n = nums(q)[0], lo = Math.floor(Math.sqrt(n)); return `${lo} dan ${lo + 1}`; },
  'LIN-taksama': q => {   // a·x + b (sg) c, solved by testing which side of the boundary holds
    const m = q.replace(/−/g, '-').match(/: (-?\d*)x \+ (\d+) (<|>|≤|≥) (-?\d+)/);
    const a = m[1] === '-' ? -1 : m[1] === '' ? 1 : Number(m[1]), b = Number(m[2]), sg = m[3], c = Number(m[4]);
    const bound = (c - b) / a, holds = x => ({ '<': (u, v) => u < v, '>': (u, v) => u > v, '≤': (u, v) => u <= v, '≥': (u, v) => u >= v })[sg](a * x + b, c);
    const big = holds(bound + 1), eq = holds(bound);
    return `x ${big ? (eq ? '≥' : '>') : (eq ? '≤' : '<')} ${String(bound).replace('-', '−')}`;
  },
  'EXP-umur': q => { const [k] = nums(q); return /tua/.test(q) ? `x + ${k}` : `x − ${k}`; },
};

test('the generator gives many valid, unique, stable items for every T1 skill', () => {
  assert.deepEqual(SKILLS.sort(), ['ALG.EXPR', 'ALG.FACT', 'ALG.LIN.EQ1', 'DAT.HANDLE', 'FIN.CONS', 'GEO.ANGLE', 'GRA.LINE', 'IDX.LAW', 'NUM.HCF.LCM', 'NUM.RAT.OP', 'PAT.SEQ', 'RAT.RATIO', 'SPD.RATE', 'STA.DATA', 'TRIG.RATIO']);
  for (const s of SKILLS) assert.ok(generate(s).length >= 40, `${s}: ${generate(s).length} items`);
  assert.equal(new Set(ALL.map(i => i.id)).size, ALL.length, 'ids unique');
  assert.deepEqual(generate('RAT.RATIO'), generate('RAT.RATIO'), 'same items every time');
  for (const it of ALL) {
    assert.ok(validItem(it), it.id);
    assert.ok([1, 2, 3].includes(it.band), it.id);
    const text = JSON.stringify(it);
    assert.ok(!/NaN|undefined|Infinity|null/.test(text), `${it.id}: ${text}`);
    if (it.type === 'choose') {
      assert.equal(it.options.length, 4, it.id);
      assert.equal(new Set(it.options).size, 4, `${it.id} options distinct`);
      for (const o of it.options) assert.ok(['IDX.LAW', 'TRIG.RATIO'].includes(it.skill) ? !/\d\.\d\d/.test(o) : !/\d\.\d/.test(o), `${it.id}: whole numbers only, or one decimal place in standard form (${o})`);
    }
  }
});

test('every numeric answer is right and every other option is wrong', () => {
  let n = 0;
  for (const it of ALL) {
    const f = SOLVE[tpl(it)]; if (!f) continue;
    const want = f(it.q); n++;
    assert.ok(Number.isInteger(want), `${it.id}: ${it.q} -> ${want}`);
    assert.equal(N(it.answer), want, `${it.id}: ${it.q}`);
    for (const o of it.options) if (o !== it.answer) assert.notEqual(N(o), want, `${it.id}: option ${o} is also right`);
  }
  assert.ok(n > 180, `checked ${n}`);
});

test('ratio and expression answers are right and their other options wrong', () => {
  let n = 0;
  for (const it of ALL) {
    const f = SOLVE_S[tpl(it)]; if (!f) continue; n++;
    assert.equal(it.answer, f(it.q), `${it.id}: ${it.q}`);
    for (const o of it.options) if (o !== it.answer) assert.notEqual(o, f(it.q), it.id);
  }
  for (const it of ALL.filter(i => tpl(i) === 'RAT-setara')) {   // equivalent to m : n, and the others not
    const [m, n2] = nums(it.q);
    assert.ok(isRatioOf(it.answer, m, n2), it.id);
    for (const o of it.options) if (o !== it.answer) assert.ok(!isRatioOf(o, m, n2), `${it.id}: ${o} is also equivalent`);
  }
  for (const it of ALL.filter(i => tpl(i) === 'NRO-taknisbah')) {   // exactly one option is a root of a non-square
    const irr = o => /^√\d+$/.test(o) && !Number.isInteger(Math.sqrt(Number(o.slice(1))));
    assert.equal(it.options.filter(irr).length, 1, it.id);
    assert.ok(irr(it.answer), it.id);
  }
  for (const it of ALL.filter(i => tpl(i) === 'HCF-koperdana')) {
    const pairs = it.options.map(o => o.split(' dan ').map(Number));
    pairs.forEach((p, i) => assert.equal(gcd(...p) === 1, it.options[i] === it.answer, `${it.id}: ${it.options[i]}`));
  }
  for (const it of ALL.filter(i => tpl(i) === 'EXP-kembang')) {   // k(v ± c) = kv ± kc
    const [k, c] = nums(it.q.replace(' − ', ' -')); const v = it.q.match(/\(([a-z])/)[1];
    const want = `${k}${v} ${k * c < 0 ? '−' : '+'} ${Math.abs(k * c)}`;
    assert.equal(it.answer, want, it.id);
  }
  for (const it of ALL.filter(i => tpl(i) === 'EXP-kumpul')) {   // pa + c − qa + d
    const [, p, c, q, d] = it.q.match(/(\d*)a \+ (\d+) − (\d*)a \+ (\d+)/).map(x => (x === '' ? 1 : Number(x)));
    assert.equal(it.answer, `${p - q === 1 ? '' : p - q}a + ${c + d}`, `${it.id}: ${it.q}`);
  }
  assert.ok(n > 40, `checked ${n}`);
});

// Tingkatan 2 algebra: an expression read as JavaScript (implicit products, ², ½, π, ×, ÷) and compared by its values
const js = e => e.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/½/g, '(1/2)').replace(/²/g, '**2')
  .replace(/(\d|[a-zA-Zπ]|\))\s*(?=[a-zA-Zπ(])/g, '$1*').replace(/π/g, 'Math.PI');
const val = (e, env) => Function(...Object.keys(env), `return ${js(e)}`)(...Object.values(env));
const sameAt = (a, b) => [2, 3, 7].every(x => Math.abs(val(a, { x }) - val(b, { x })) < 1e-9);
const FAC = {
  'FAC-kembang': it => it.q.split(': ')[1], 'FAC-sempurna': it => it.q.split(': ')[1], 'FAC-sepunya': it => it.q.split(': ')[1],
  'FAC-beza': it => it.q.split(': ')[1], 'FAC-pecahan': it => it.q.split(': ')[1],
};
test('Tingkatan 2 algebra: the answer has the same value as the question at every x, no other option does', () => {
  let n = 0;
  for (const it of ALL) {
    const f = FAC[tpl(it)]; if (!f) continue; n++;
    assert.ok(sameAt(it.answer, f(it)), `${it.id}: ${it.q} = ${it.answer}?`);
    for (const o of it.options) if (o !== it.answer) assert.ok(!sameAt(o, f(it)), `${it.id}: ${o} is also equal`);
    if (tpl(it) === 'FAC-sepunya') { const [k, a, b] = nums(it.answer.replace('(', ' ').replace(/x/, ' ')); assert.equal(gcd(a, b), 1, `${it.id}: fully factorised`); }
  }
  assert.ok(n >= 40, `checked ${n}`);
});
test('Tingkatan 2 formulae: values put in give the answer, and the subject of the formula holds for any values', () => {
  for (const it of ALL.filter(i => tpl(i) === 'FAC-rumusNilai')) { const [p, l] = nums(it.q.split('apabila')[1]); assert.equal(N(it.answer), 2 * (p + l), it.id); }
  for (const it of ALL.filter(i => tpl(i) === 'FAC-rumusCari')) {
    const [v, u, a] = nums(it.q.split('apabila')[1]), t = N(it.answer);
    assert.equal(u + a * t, v, it.id); for (const o of it.options) if (o !== it.answer) assert.notEqual(u + a * N(o), v, `${it.id}: ${o}`);
  }
  const per = ALL.filter(i => tpl(i) === 'FAC-perkara'); assert.ok(per.length >= 3);
  for (const it of per) {
    const [lhs, rhs] = it.q.split('rumus bagi ')[1].replace(/\.$/, '').split(' = '), sub = it.answer.split(' = ')[0];
    const vars = [...new Set((rhs.match(/[a-zA-Z]/g) || []))].filter(c => c !== sub);
    for (let k = 0; k < 4; k++) {   // any values: the subject from the answer, put back, gives the formula's own left side
      const env = Object.fromEntries(vars.map((c, i) => [c, 3 + 2 * i + k])), target = 11 + k * 3;
      const holds = o => { const [s2, r2] = o.split(' = '); assert.equal(s2, sub); const v = val(r2, { ...env, [lhs]: target }); return Math.abs(val(rhs, { ...env, [sub]: v }) - target) < 1e-9; };
      assert.ok(holds(it.answer), `${it.id}: ${it.answer}`);
      if (k === 0) for (const o of it.options) if (o !== it.answer) assert.ok(!holds(o), `${it.id}: ${o} also holds`);
    }
  }
});

// Tingkatan 2 coordinates and graphs, from the question's numbers alone
const pts = q => [...q.replace(/−/g, '-').matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m => [Number(m[1]), Number(m[2])]);
const GRA = {
  'GRA-jarak': q => { const [[a, b], [c, d]] = pts(q); return Math.hypot(c - a, d - b); },
  'GRA-kecerunan': q => { const [[a, b], [c, d]] = pts(q); return (d - b) / (c - a); },
  'GRA-naikLari': q => { const [r, u] = nums(q); return (/turun/.test(q) ? -1 : 1) * r / u; },
  'GRA-pintasan': q => { const [[a], [, b]] = pts(q); return (b - 0) / (0 - a); },
  'GRA-fungsi': q => { const f = q.split('y = ')[1].split('.')[0], x = nums(q.split('apabila')[1])[0]; return val(f, { x }); },
};
test('Tingkatan 2 graphs: every numeric answer is right and no other option is', () => {
  let n = 0;
  for (const it of ALL) {
    const f = GRA[tpl(it)]; if (!f) continue; n++;
    const want = f(it.q); assert.ok(Number.isInteger(want), `${it.id}: ${want}`);
    assert.equal(N(it.answer), want, `${it.id}: ${it.q}`);
    for (const o of it.options) if (o !== it.answer) assert.notEqual(N(o), want, `${it.id}: ${o}`);
  }
  assert.ok(n >= 45, `checked ${n}`);
  for (const it of ALL.filter(i => tpl(i) === 'GRA-sukuan')) {
    const [[x, y]] = pts(it.q), q = x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III');
    assert.equal(it.answer, `Sukuan ${q}`, it.id); assert.equal(new Set(it.options).size, 4);
  }
  for (const it of ALL.filter(i => tpl(i) === 'GRA-tengah')) {
    const [[a, b], [c, d]] = pts(it.q), [[mx, my]] = pts(it.answer);
    assert.deepEqual([mx, my], [(a + c) / 2, (b + d) / 2], it.id);
    for (const o of it.options) if (o !== it.answer) assert.notDeepEqual(pts(o)[0], [mx, my], `${it.id}: ${o}`);
  }
  for (const it of ALL.filter(i => tpl(i) === 'GRA-atasGaris')) {   // exactly one option is on the line
    const f = it.q.split('y = ')[1].replace('?', ''), on = o => { const [[x, y]] = pts(o); return val(f, { x }) === y; };
    assert.equal(it.options.filter(on).length, 1, `${it.id}: ${it.options}`); assert.ok(on(it.answer), it.id);
  }
});

// Tingkatan 2 speed and acceleration, worked from the question's numbers (decimals and "30 minit" included)
const dnums = q => (q.replace(/−/g, '-').replace(/m\/s²/g, '').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const SPD = {
  'SPD-laju': q => { const [d, t] = dnums(q); return d / t; },
  'SPD-jarak': q => { const [v, t, min] = dnums(q); return v * (t + (/minit/.test(q) ? min / 60 : 0)); },
  'SPD-masa': q => { const [d, v] = dnums(q); return d / v; },
  'SPD-tukar': q => { const [x] = dnums(q); return /kepada m\/s/.test(q) ? x * 1000 / 3600 : x * 3600 / 1000; },
  'SPD-purata': q => { const [d1, t1, d2, t2] = dnums(q); return (d1 + d2) / (t1 + t2); },
  'SPD-pecutan': q => { const [u, v, t] = dnums(q); return (v - u) / t; },
  'SPD-akhir': q => { const [u, a, t] = dnums(q); return u + a * t; },
};
test('Tingkatan 2 speed: every answer is right and no other option is', () => {
  let n = 0;
  for (const it of ALL) {
    const f = SPD[tpl(it)]; if (!f) continue; n++;
    const want = f(it.q); assert.ok(Number.isInteger(want), `${it.id}: ${want} from ${it.q}`);
    assert.equal(N(it.answer), want, `${it.id}: ${it.q}`); assert.equal(new Set(it.options).size, 4, it.id);
    for (const o of it.options) if (o !== it.answer) assert.notEqual(N(o), want, `${it.id}: ${o}`);
  }
  assert.ok(n >= 50, `checked ${n}`);
});

// Tingkatan 2 data and chance, worked from the question's numbers
const after = (q, k) => nums(q.split(k)[1]);
const sorted = xs => [...xs].sort((a, b) => a - b), medianOf = xs => { const st = sorted(xs), k = st.length; return k % 2 ? st[k >> 1] : (st[k / 2 - 1] + st[k / 2]) / 2; };
const frOf = s => { const [p, q] = String(s).split('/').map(Number); return q ? p / q : p; };
const STA = {
  'STA-min': q => { const xs = after(q, ':'); return xs.reduce((a, b) => a + b, 0) / xs.length; },
  'STA-median': q => medianOf(after(q, ':')),
  'STA-mod': q => { const xs = after(q.split('. Apakah')[0], ':'), c = {}; xs.forEach(x => (c[x] = (c[x] || 0) + 1)); return +Object.keys(c).sort((a, b) => c[b] - c[a])[0]; },
  'STA-julat': q => { const xs = after(q.split('. Berapakah')[0], ':'); return Math.max(...xs) - Math.min(...xs); },
  'STA-cariNilai': q => { const [k, m] = nums(q), known = nums(q.split('. Cari')[0].split('ialah ').pop()); return m * k - known.reduce((a, b) => a + b, 0); },
  'STA-peluang': q => { const [a, b, c] = nums(q); return a / (a + b + c); },
  'STA-pelengkap': q => 1 - frOf(q.match(/ialah (\d+\/\d+)/)[1]),
  'STA-dadu': q => { const k = nums(q)[0], set = /genap/.test(q) ? [2, 4, 6] : /ganjil/.test(q) ? [1, 3, 5] : /perdana/.test(q) ? [2, 3, 5] : /lebih/.test(q) ? [1, 2, 3, 4, 5, 6].filter(v => v > k) : [1, 2, 3, 4, 5, 6].filter(v => v < k); return set.length / 6; },
};
test('Tingkatan 2 data and chance: every answer is right and no other option is', () => {
  let n = 0;
  for (const it of ALL) {
    const f = STA[tpl(it)]; if (!f) continue; n++;
    const want = f(it.q), got = frOf(it.answer);
    assert.ok(Math.abs(got - want) < 1e-9, `${it.id}: ${it.answer} vs ${want} from ${it.q}`); assert.equal(new Set(it.options).size, 4, it.id);
    if (/\//.test(it.answer)) { const [p, q] = it.answer.split('/').map(Number); assert.equal(gcd(p, q), 1, `${it.id}: lowest terms`); }
    for (const o of it.options) if (o !== it.answer) assert.ok(Math.abs(frOf(o) - want) > 1e-9, `${it.id}: ${o}`);
  }
  assert.ok(n >= 60, `checked ${n}`);
});

// Tingkatan 1 geometry and data handling (KP2027), worked from the question's numbers
const GEO = {
  'GEO-pelengkap': q => 90 - nums(q)[0],
  'GEO-penggenap': q => 180 - nums(q)[0],
  'GEO-bucu': q => nums(q)[0],
  'GEO-pedalaman': q => 180 - nums(q)[0],
  'GEO-segitiga': q => { const [a, b] = nums(q); return 180 - a - b; },
  'GEO-peluaran': q => { const [a, b] = nums(q); return a + b; },
  'GEO-sisiempat': q => { const [a, b, c] = nums(q); return 360 - a - b - c; },
  'GEO-pythagoras': q => { const [a, b] = nums(q); return /hipotenus \d/.test(q) ? Math.sqrt(a * a - b * b) : Math.hypot(a, b); },
  'DAT-kekerapan': q => { const body = q.split('): ')[1].split('. Berapakah')[0].split(', '), name = q.match(/warna (\w+)\?/)[1], c = { merah: 'M', biru: 'B', hijau: 'H', kuning: 'K' }[name]; return body.filter(x => x === c).length; },
  'DAT-jumlah': q => nums(q).reduce((a, b) => a + b, 0),
  'DAT-pai': q => { const [n, k] = nums(q); return k / n * 360; },
  'DAT-peratus': q => nums(q)[0] / 360 * 100,
  'DAT-palang': q => { const v = {}; for (const m of q.matchAll(/(Isnin|Selasa|Rabu|Khamis|Jumaat) (\d+)/g)) v[m[1]] = +m[2]; const [, a, b] = q.match(/antara (\w+) dan (\w+)\?/); return Math.abs(v[a] - v[b]); },
};
const val1 = o => Number(String(o).replace(/[°%]|cm/g, '').trim());
test('Tingkatan 1 geometry and data: every numeric answer is right and no other option is', () => {
  let n = 0;
  for (const it of ALL) {
    const f = GEO[tpl(it)]; if (!f) continue; n++;
    const want = f(it.q); assert.ok(Number.isInteger(want) && want > 0, `${it.id}: ${want} from ${it.q}`);
    assert.equal(val1(it.answer), want, `${it.id}: ${it.q}`); assert.equal(new Set(it.options).size, 4, it.id);
    for (const o of it.options) { if (o !== it.answer) assert.notEqual(val1(o), want, `${it.id}: ${o}`); assert.ok(val1(o) >= 0, `${it.id}: ${o} not negative`); }
  }
  assert.ok(n >= 110, `checked ${n}`);
  const kinds = { kategori: /warna|jenama|bulan lahir/, diskret: /bilangan/, selanjar: /tinggi|masa|jisim/ };
  for (const it of ALL.filter(i => tpl(i) === 'DAT-jenis')) { const k = Object.keys(kinds).find(k => kinds[k].test(it.q)); assert.ok(it.answer.toLowerCase().includes(k), `${it.id}: ${it.answer}`); }
});

// Tingkatan 3 (IDX.LAW): indices written as superscripts; each answer recomputed from the question
const UNSUP = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
const supNums = q => (q.match(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).map(x => Number(x.split('').map(c => UNSUP[c]).join('')));
const plain = x => Number(String(x).replace(/ /g, '').replace(/−/g, '-'));
const std = a => { const m = /^([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(a); return m ? +m[1] * 10 ** supNums(m[2])[0] : NaN; };
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
test('Tingkatan 3 index items: every answer is right by the laws of indices and standard form', () => {
  let n = 0;
  for (const it of ALL.filter(i => i.skill === 'IDX.LAW' && i.type === 'choose')) {
    const t = tpl(it), e = supNums(it.q), got = supNums(it.answer)[0] ?? 1, base = it.q.match(/(\d+|[a-z])[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/)?.[1]; n++;
    if (t === 'IDX-darab') assert.equal(got, e[0] + e[1], it.q);
    else if (t === 'IDX-bahagi') assert.equal(got, e[0] - e[1], it.q);
    else if (t === 'IDX-kuasa') assert.equal(got, e[0] * e[1], it.q);
    else if (t === 'IDX-sifar') assert.equal(plain(it.answer), 1 + Number(it.q.match(/(\d+)²/)[1]) ** 2, it.q);
    else if (t === 'IDX-negatif') assert.equal(it.answer, `1/${(+base) ** -e[0]}`, it.q);
    else if (t === 'IDX-nilai') assert.equal(plain(it.answer), (+base) ** (e[0] + e[1] - e[2]), it.q);
    else if (t === 'IDX-pecahan') { const [, a, p, q] = /(\d+)\^\((\d+)\/(\d+)\)/.exec(it.q); assert.ok(near(plain(it.answer), a ** (p / q)), it.q); }
    else if (t === 'IDX-piawai' || t === 'IDX-piawaiKecil') { const v = plain(/Tulis ([\d. ]+) dalam/.exec(it.q)[1]); assert.ok(near(std(it.answer), v), it.q); const A = +it.answer.split(' ')[0]; assert.ok(A >= 1 && A < 10); }
    else if (t === 'IDX-piawaiNilai') assert.ok(near(plain(it.answer), std(/Tulis (.+) sebagai/.exec(it.q)[1])), it.q);
    else assert.fail(`unchecked ${t}`);
    assert.equal(it.options.filter(o => o === it.answer).length, 1);
  }
  assert.ok(n >= 80, `checked ${n}`);
});

// Tingkatan 3 (FIN.CONS): money with a space for thousands; each answer recomputed from the question
const rmNums = q => (q.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+(\.\d+)?/g) || []).map(Number);
test('Tingkatan 3 money items: every answer is right by the consumer maths formulas', () => {
  let n = 0;
  for (const it of ALL.filter(i => i.skill === 'FIN.CONS' && i.type === 'choose')) {
    const t = tpl(it), v = rmNums(it.q), got = rmNums(it.answer)[0]; n++;
    if (t === 'FIN-faedah') { const [P, k, t2] = v; assert.equal(got, P * k * t2 / 100, it.q); }
    else if (t === 'FIN-jumlah') { const [P, k, t2] = v; assert.equal(got, P + P * k * t2 / 100, it.q); }
    else if (t === 'FIN-kompaun') { const [P, k, t2] = v; assert.ok(Math.abs(got - P * (1 + k / 100) ** t2) < 1e-6, it.q); }
    else if (t === 'FIN-dividen') { const [M, k] = v; assert.equal(got, M * k / 100, it.q); }
    else if (t === 'FIN-pulangan') { const [C, G] = v; assert.equal(got, G / C * 100, it.q); }
    else if (t === 'FIN-kadKredit') { const [B, k] = v; assert.ok(Math.abs(got - B * k / 100) < 1e-9, it.q); }
    else if (t === 'FIN-pinjaman') { const [P, k, t2] = v; assert.equal(got, (P + P * k * t2 / 100) / (12 * t2), it.q); }
    else assert.fail(`unchecked ${t}`);
    assert.equal(it.options.filter(o => o === it.answer).length, 1);
  }
  assert.ok(n >= 50, `checked ${n}`);
});

// Tingkatan 3 (TRIG.RATIO): ratios of a right triangle, special angles and scale drawings, each recomputed from the question
const SPECIAL = { 'sin 30': '1/2', 'kos 60': '1/2', 'tan 45': '1', 'sin 90': '1', 'kos 0': '1', 'kos 30': '√3/2', 'sin 60': '√3/2', 'tan 60': '√3', 'tan 30': '1/√3', 'sin 45': '1/√2' };
const frEq = (s, p, q) => { const [a, b] = s.split('/').map(Number); return a * q === b * p; };
test('Tingkatan 3 trigonometry items: every answer is right', () => {
  let n = 0;
  for (const it of ALL.filter(i => i.skill === 'TRIG.RATIO' && i.type === 'choose')) {
    const t = tpl(it), v = rmNums(it.q), got = rmNums(it.answer)[0]; n++;
    if (['TRG-sinNilai', 'TRG-kosNilai', 'TRG-tanNilai'].includes(t)) { const [o, a, h] = v, f = t.slice(4, 7); assert.equal(o * o + a * a, h * h, it.q); const [x, y] = { sin: [o, h], kos: [a, h], tan: [o, a] }[f]; assert.ok(frEq(it.answer, x, y), it.q); }
    else if (t === 'TRG-cariSisi') { const [p, q, A] = v; assert.equal(got, A * p / q, it.q); }
    else if (t === 'TRG-cariHip') { const [p, q, O] = v; assert.equal(got, O * q / p, it.q); }
    else if (t === 'TRG-sudutKhas') { const [, f, d] = /(sin|kos|tan) (\d+)°/.exec(it.q); assert.equal(it.answer, SPECIAL[`${f} ${d}`], it.q); }
    else if (t === 'TRG-skala') { const [, nn, x] = v; const cm = x * nn; assert.ok(/meter/.test(it.q) ? got === cm / 100 : got === cm, it.q); }
    else if (t === 'TRG-skalaLukisan') { const [m, , nn] = v; assert.equal(got, m * 100 / nn, it.q); }
    else assert.fail(`unchecked ${t}`);
    assert.equal(it.options.filter(o => o === it.answer).length, 1);
  }
  assert.ok(n >= 60, `checked ${n}`);
});

test('true/false items say the truth', () => {
  for (const it of ALL.filter(i => i.type === 'truefalse')) {
    const t = tpl(it), q = it.q.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    let truth;
    if (t === 'NRO-hukum') { const [l, r] = q.split('='); truth = Function(`return ${l}`)() === Function(`return ${r}`)(); }
    else if (t === 'HCF-betul') { const [a, b, g] = nums(q); truth = gcd(a, b) === g; }
    else if (t === 'RAT-betul') { const [a, b, c, d] = nums(q); truth = a * d === b * c; }
    else if (t === 'LIN-semak') { const [x, a, b, c] = nums(q.replace(/(\d)x/, '$1 ')); truth = a * x + b === c; }
    else if (t === 'LIN-takbetul') { const [x, a, b, c] = nums(q.replace(/(\d)x/, '$1 ')); truth = q.includes('<') ? a * x + b < c : a * x + b > c; }
    else if (t === 'SEQ-jujukan') { const v = nums(q); truth = v[1] - v[0] === v[2] - v[1] && v[2] - v[1] === v[3] - v[2]; }
    else if (t === 'FAC-sahkan') { const [l, r] = it.q.split(' = '); truth = sameAt(l, r); }
    else if (t === 'TRG-sahkan') { const [o, a, h] = rmNums(it.q), f = it.q.match(/Maka (sin|kos|tan)/)[1], [p, q] = it.q.split('θ = ').pop().replace('.', '').split('/').map(Number), [x, y] = { sin: [o, h], kos: [a, h], tan: [o, a] }[f]; truth = x * q === y * p; }
    else if (t === 'FIN-sahkan') { const [P, k, t2, I] = rmNums(it.q); truth = P * k * t2 / 100 === I; }
    else if (t === 'IDX-sahkan') { const [m, n, shown] = supNums(it.q); truth = m * n === shown; }
    else if (t === 'GEO-sahkan') { const [a, b, c] = nums(it.q); truth = a * a + b * b === c * c; }
    else if (t === 'DAT-sahkan') { const [n, k, ang] = nums(it.q); truth = k / n * 360 === ang; }
    else if (t === 'STA-sahkan') { const xs = nums(it.q.split('ialah')[0]), shown = nums(it.q.split('ialah')[1])[0]; truth = medianOf(xs) === shown; }
    else if (t === 'SPD-sahkan') { const [d, h, v] = dnums(it.q); truth = d / h === v; }
    else if (t === 'GRA-sahkan') { const [[a, b], [c, d]] = pts(it.q), m = N(it.q.split('ialah ')[1].replace('.', '')); truth = (d - b) / (c - a) === m; }
    else assert.fail('unchecked true/false template ' + t);
    assert.equal(it.answer, truth, `${it.id}: ${it.q}`);
  }
});

test('packs carry the generated items after the handwritten ones, and the picker cycles the kinds of question', () => {
  const pack = adaptPack({ skill: { id: 'NUM.HCF.LCM', title: 'FSTB dan GSTK' }, items: [] });
  assert.ok(pack.items.length >= 40);
  const seen = [], ev = [];
  for (let i = 0; i < 8; i++) {   // answer each picked item right; the next pick should not repeat the same template at once
    const it = pickItem(pack, { skill: pack.skill, evidence: ev }, 's1', '2026-12-17');
    seen.push(tpl(it)); ev.push({ item: it.id, skill: pack.skill, seq: i, ok: true, attemptNo: 1, hint: false, source: 'live', session: 's1', date: '2026-12-17', band: it.band });
  }
  assert.ok(new Set(seen).size >= 4, seen.join(' '));
});
