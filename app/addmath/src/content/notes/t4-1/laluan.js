// Bab 1 Laluan (Duolingo-style path in the Learning Hub, owner decision 2026-12-11): extra
// questions that fill the four tiers Asas / Sederhana / Mahir / KBAT. Kept apart from the
// verified bank (questions.js) so the Latihan pool and mastery rules stay unchanged.
// Status 'review': shown only with ?semak=1 until the owner checks the maths and sets
// 'published' by hand (with review.ownerApproved). Checked by tests/validate-notes.mjs and
// tests/checker-roundtrip.mjs like the main bank.
//   tier: 'kbat' marks a KBAT question (difficulty stays 'mencabar' for the mastery rules).
//   awas: index of the subtopic's "mistakes" entry shown when the learner gets it wrong.
const R = String.raw;
const P = { origin: 'original', author: 'Claude', createdAt: '2026-12-11', note: 'Ditulis asal untuk laman ini; bukan soalan SPM sebenar.' };
const RV = { autoChecked: true, mathReviewed: null, ownerApproved: null };
const q = (o) => ({ chapter: 't4-1', status: 'review', provenance: P, review: RV, ...o });

export const LALUAN = [
  // ---------------------------------------------------------------- 1.1
  q({ id: 't4-1.1-21', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'mudah', type: 'numeric', prompt: R`Diberi \(f(x) = 3x + 2\). Cari \(f(4)\).`,
    answer: 14, check: { kind: 'evaluate', rule: '3x+2', x: 4 },
    wrong: [{ value: 9, feedback: R`\(3x\) bermaksud \(3 \times x\). Gantikan \(x = 4\): \(3(4) + 2\), bukan \(3 + 4 + 2\).` }],
    solution: [R`\(f(4) = 3(4) + 2\)`, R`\(= 12 + 2 = 14\)`] }),
  q({ id: 't4-1.1-22', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'mudah', type: 'numeric', prompt: R`Diberi \(f(x) = |x - 4|\). Cari \(f(1)\).`,
    answer: 3, check: { kind: 'evaluate', rule: 'abs(x-4)', x: 1 },
    wrong: [{ value: -3, feedback: R`\(1 - 4 = -3\), tetapi nilai mutlak tidak pernah negatif: \(|-3| = 3\).` }, { value: 5, feedback: R`Kira di dalam dahulu: \(1 - 4 = -3\), bukan \(-5\).` }],
    solution: [R`\(f(1) = |1 - 4| = |-3|\)`, R`\(= 3\)`] }),
  q({ id: 't4-1.1-23', subtopic: '1.1', sp: ['1.1.1'], difficulty: 'mudah', type: 'mcq', prompt: R`Bagi fungsi \(f : 2 \mapsto 7\), apakah imej?`,
    check: { kind: 'manual' }, awas: 0,
    options: [
      { text: R`7`, correct: true, feedback: R`Betul. Imej ialah output: nombor yang keluar selepas objek 2 dimasukkan.` },
      { text: R`2`, correct: false, misconception: 'objek-imej', feedback: R`2 ialah objek (input). Imej ialah output.` },
      { text: R`\(f\)`, correct: false, misconception: 'nama-fungsi', feedback: R`\(f\) ialah nama peraturan, bukan nombor.` },
      { text: R`9`, correct: false, misconception: 'tambah', feedback: R`Tiada apa-apa yang perlu ditambah. Imej sudah tertulis selepas anak panah.` },
    ],
    solution: [R`Dalam \(f : 2 \mapsto 7\), 2 ialah objek dan 7 ialah imej.`, R`Maka imejnya 7.`] }),
  q({ id: 't4-1.1-24', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'sederhana', type: 'numeric', prompt: R`Diberi \(f(x) = |x + 1|\). Cari objek <strong>negatif</strong> yang imejnya 4.`,
    answer: -5, check: { kind: 'solve', rule: 'abs(x+1)', target: 4, pick: 'min' }, awas: 2,
    wrong: [{ value: 3, feedback: R`\(f(3) = 4\) memang betul, tetapi 3 positif. Ada kes kedua: \(x + 1 = -4\).` }, { value: -3, feedback: R`Semak: \(|-3 + 1| = |-2| = 2\), bukan 4. Selesaikan \(x + 1 = -4\).` }],
    solution: [R`\(|x + 1| = 4\) bermaksud \(x + 1 = 4\) atau \(x + 1 = -4\).`, R`\(x = 3\) atau \(x = -5\).`, R`Objek negatif ialah \(-5\). Semak: \(|-5 + 1| = |-4| = 4\) ✓`] }),
  q({ id: 't4-1.1-25', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'sederhana', type: 'numeric', prompt: R`Diberi \(f(x) = x^2 - 5\). Cari \(f(-3)\).`,
    answer: 4, check: { kind: 'evaluate', rule: 'x^2-5', x: -3 },
    wrong: [{ value: -14, feedback: R`\((-3)^2 = 9\), bukan \(-9\). Letak \(-3\) dalam kurungan sebelum dikuasaduakan.` }, { value: -11, feedback: R`\((-3)^2\) ialah \((-3) \times (-3) = 9\), bukan \(-6\).` }],
    solution: [R`\(f(-3) = (-3)^2 - 5\)`, R`\(= 9 - 5 = 4\)`] }),
  q({ id: 't4-1.1-26', subtopic: '1.1', sp: ['1.1.2'], difficulty: 'mencabar', type: 'numeric', prompt: R`Fungsi \(f(x) = |2x - 6|\) ditakrifkan bagi \(0 \le x \le 5\). Cari nilai <strong>terkecil</strong> dalam julat \(f\).`,
    answer: 0, check: { kind: 'range-interval', rule: 'abs(2x-6)', from: 0, to: 5, part: 'min' }, awas: 1,
    wrong: [{ value: 4, feedback: R`\(f(5) = 4\) ialah nilai di hujung domain. Bucu \(x = 3\) berada dalam domain, dan \(f(3) = 0\).` }, { value: 6, feedback: R`6 ialah nilai terbesar, iaitu \(f(0)\). Soalan minta nilai terkecil.` }],
    solution: [R`Bucu: \(2x - 6 = 0 \Rightarrow x = 3\), dan \(0 \le 3 \le 5\).`, R`\(f(3) = 0\); hujung: \(f(0) = 6\), \(f(5) = 4\).`, R`Nilai terkecil ialah 0 (di bucu), jadi julat \(0 \le f(x) \le 6\).`] }),
  q({ id: 't4-1.1-27', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'mencabar', type: 'numeric', prompt: R`Diberi \(f(x) = |3x - a|\), dengan \(a > 6\), dan \(f(2) = 4\). Cari nilai \(a\).`,
    answer: 10, check: { kind: 'substitute', expr: 'abs(6-a)', variable: 'a', equals: 4 }, awas: 2,
    wrong: [{ value: 2, feedback: R`\(a = 2\) memang memberi \(|6 - 2| = 4\), tetapi syaratnya \(a > 6\). Gunakan kes kedua.` }],
    solution: [R`\(f(2) = |6 - a| = 4\), jadi \(6 - a = 4\) atau \(6 - a = -4\).`, R`\(a = 2\) atau \(a = 10\).`, R`Oleh sebab \(a > 6\), \(a = 10\).`] }),
  q({ id: 't4-1.1-28', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Tambang teksi ialah \(C(d) = 4 + 1.5d\) ringgit bagi perjalanan \(d\) km. Ali ada RM25. Berapakah jarak paling jauh (km) yang boleh dia bayar?`,
    answer: 14, unit: 'km', check: { kind: 'solve', rule: '4+1.5x', target: 25 },
    wrong: [{ value: 50 / 3, feedback: R`Caj asas RM4 dibayar dahulu. Hanya \(25 - 4 = 21\) ringgit untuk jarak.` }],
    solution: [R`Jarak paling jauh apabila \(C(d) = 25\): \(4 + 1.5d = 25\).`, R`\(1.5d = 21\)`, R`\(d = 14\) km. Semak: \(4 + 1.5(14) = 25\) ✓`] }),
  q({ id: 't4-1.1-29', subtopic: '1.1', sp: ['1.1.3'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Sebuah gerai menjual burger pada harga \(p\) ringgit. Bilangan burger yang dijual ialah \(n(p) = 200 - 20p\), jadi hasil jualan ialah \(H(p) = p(200 - 20p)\). Cari harga \(p > 5\) yang memberi hasil RM480.`,
    answer: 6, check: { kind: 'solve', rule: 'x*(200-20x)', target: 480, pick: 'max' },
    wrong: [{ value: 4, feedback: R`\(H(4) = 480\) juga, tetapi syaratnya \(p > 5\). Ada satu lagi penyelesaian.` }],
    solution: [R`\(p(200 - 20p) = 480 \Rightarrow 20p^2 - 200p + 480 = 0\)`, R`Bahagi dengan 20: \(p^2 - 10p + 24 = 0\), jadi \((p - 4)(p - 6) = 0\).`, R`\(p = 4\) atau \(p = 6\). Dengan \(p > 5\), harga ialah RM6. Semak: \(6 \times 80 = 480\) ✓`] }),

  // ---------------------------------------------------------------- 1.2
  q({ id: 't4-1.2-21', subtopic: '1.2', sp: ['1.2.3'], difficulty: 'mudah', type: 'numeric', prompt: R`Diberi \(f(x) = x - 1\) dan \(g(x) = 2x\). Cari \(fg(3)\).`,
    answer: 5, check: { kind: 'compose-value', f: 'x-1', g: '2x', order: 'fg', x: 3 }, awas: 1,
    wrong: [{ value: 4, feedback: R`Itu \(gf(3) = g(2) = 4\). Dalam \(fg(3)\), \(g\) bertindak dahulu: \(g(3) = 6\).` }],
    solution: [R`\(g(3) = 2(3) = 6\)`, R`\(fg(3) = f(6) = 6 - 1 = 5\)`] }),
  q({ id: 't4-1.2-22', subtopic: '1.2', sp: ['1.2.3'], difficulty: 'mudah', type: 'numeric', prompt: R`Diberi \(f(x) = x + 4\) dan \(g(x) = x^2\). Cari \(gf(2)\).`,
    answer: 36, check: { kind: 'compose-value', f: 'x+4', g: 'x^2', order: 'gf', x: 2 }, awas: 1,
    wrong: [{ value: 8, feedback: R`Itu \(fg(2) = f(4) = 8\). Dalam \(gf(2)\), \(f\) bertindak dahulu: \(f(2) = 6\).` }],
    solution: [R`\(f(2) = 2 + 4 = 6\)`, R`\(gf(2) = g(6) = 6^2 = 36\)`] }),
  q({ id: 't4-1.2-23', subtopic: '1.2', sp: ['1.2.1'], difficulty: 'mudah', type: 'mcq', prompt: R`Apakah maksud \(fg(x)\)?`,
    check: { kind: 'manual' }, awas: 0,
    options: [
      { text: R`\(f(g(x))\)`, correct: true, feedback: R`Betul. Output \(g\) menjadi input \(f\).` },
      { text: R`\(f(x) \times g(x)\)`, correct: false, misconception: 'gubahan-darab', feedback: R`Gubahan bukan pendaraban. Output satu fungsi dimasukkan ke dalam fungsi lain.` },
      { text: R`\(g(f(x))\)`, correct: false, misconception: 'susunan-gubahan', feedback: R`Itu \(gf(x)\). Dalam \(fg(x)\), \(g\) (paling dekat dengan \(x\)) bertindak dahulu.` },
      { text: R`\(f(x) + g(x)\)`, correct: false, misconception: 'gubahan-tambah', feedback: R`Gubahan bukan penambahan dua fungsi.` },
    ],
    solution: [R`\(fg(x)\) bermaksud \(f(g(x))\): kira \(g(x)\) dahulu, kemudian masukkan hasilnya ke dalam \(f\).`, R`Maka jawapannya \(f(g(x))\).`] }),
  q({ id: 't4-1.2-24', subtopic: '1.2', sp: ['1.2.2'], difficulty: 'sederhana', type: 'expression', prompt: R`Diberi \(f(x) = 2x + 5\) dan \(g(x) = x - 3\). Cari \(gf(x)\).`,
    answer: '2x+2', check: { kind: 'compose-expr', f: '2x+5', g: 'x-3', order: 'gf' }, awas: 1,
    wrong: [{ expr: '2x-1', feedback: R`Itu \(fg(x) = 2(x - 3) + 5\). Dalam \(gf(x)\), masukkan \(f(x)\) ke dalam \(g\).` }],
    solution: [R`\(gf(x) = g(2x + 5)\)`, R`\(= (2x + 5) - 3 = 2x + 2\)`] }),
  q({ id: 't4-1.2-25', subtopic: '1.2', sp: ['1.2.3'], difficulty: 'mencabar', type: 'numeric', prompt: R`Diberi \(f(x) = 3x - 1\) dan \(g(x) = x + k\). Jika \(fg(2) = 17\), cari nilai \(k\).`,
    answer: 4, check: { kind: 'substitute', expr: '3*(2+k)-1', variable: 'k', equals: 17 }, awas: 1,
    wrong: [{ value: 12, feedback: R`Itu daripada \(gf(2) = 5 + k = 17\). Dalam \(fg(2)\), \(g\) dahulu: \(g(2) = 2 + k\).` }, { value: 6, feedback: R`Kurungan tertinggal? \(f(2 + k) = 3(2 + k) - 1 = 5 + 3k\).` }],
    solution: [R`\(g(2) = 2 + k\), jadi \(fg(2) = f(2 + k) = 3(2 + k) - 1 = 5 + 3k\).`, R`\(5 + 3k = 17 \Rightarrow 3k = 12\)`, R`\(k = 4\). Semak: \(g(2) = 6\), \(f(6) = 17\) ✓`] }),
  q({ id: 't4-1.2-26', subtopic: '1.2', sp: ['1.2.3'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Sebuah kedai memberi kupon RM10, \(g(x) = x - 10\), dan diskaun 25%, \(f(x) = 0.75x\), dengan \(x\) harga asal dalam ringgit. Bagi barang berharga RM80, berapakah beza harga (RM) antara susunan \(fg\) dan \(gf\)?`,
    answer: 2.5, unit: 'RM', check: { kind: 'value', expr: '0.75*(80-10)-(0.75*80-10)' },
    wrong: [{ value: 0, feedback: R`Susunan memberi harga berbeza. Kira kedua-duanya: \(fg(80) = f(70)\) dan \(gf(80) = g(60)\).` }, { value: 10, feedback: R`Kira setiap susunan sepenuhnya: \(fg(80) = 0.75(70)\) dan \(gf(80) = 60 - 10\).` }],
    solution: [R`\(fg(80) = f(70) = 0.75 \times 70 = 52.50\) (kupon dahulu, kemudian diskaun).`, R`\(gf(80) = g(60) = 60 - 10 = 50\) (diskaun dahulu, kemudian kupon).`, R`Beza \(= 52.50 - 50 = 2.50\). Pembeli patut minta diskaun dikira dahulu.`] }),
  q({ id: 't4-1.2-27', subtopic: '1.2', sp: ['1.2.2'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Diberi \(f(x) = 2x + 3\) dan \(g(x) = mx + 1\). Cari nilai \(m\) supaya \(fg(x) = gf(x)\) bagi semua \(x\).`,
    answer: 4 / 3, tolerance: 0.004, check: { kind: 'substitute', expr: '5-(3*m+1)', variable: 'm', equals: 0 }, awas: 1,
    wrong: [{ value: 2, feedback: R`Semak: dengan \(m = 2\), \(fg(x) = 4x + 5\) tetapi \(gf(x) = 4x + 7\). Samakan pemalar \(5\) dan \(3m + 1\).` }],
    solution: [R`\(fg(x) = 2(mx + 1) + 3 = 2mx + 5\)`, R`\(gf(x) = m(2x + 3) + 1 = 2mx + 3m + 1\)`, R`Pekali \(x\) sudah sama, jadi samakan pemalar: \(5 = 3m + 1 \Rightarrow m = \dfrac{4}{3}\).`] }),

  // ---------------------------------------------------------------- 1.3
  q({ id: 't4-1.3-21', subtopic: '1.3', sp: ['1.3.1'], difficulty: 'mudah', type: 'numeric', prompt: R`Diberi \(f(x) = 4x + 1\). Cari \(f^{-1}(9)\).`,
    answer: 2, check: { kind: 'inverse-value', f: '4x+1', y: 9 }, awas: 0,
    wrong: [{ value: 37, feedback: R`Itu \(f(9)\). \(f^{-1}(9)\) ialah objek yang imejnya 9: selesaikan \(4x + 1 = 9\).` }, { value: 1 / 9, feedback: R`\(f^{-1}(9)\) bukan \(\dfrac{1}{9}\). Cari objek yang imejnya 9.` }],
    solution: [R`\(f^{-1}(9) = a\) bermaksud \(f(a) = 9\).`, R`\(4a + 1 = 9 \Rightarrow a = 2\)`] }),
  q({ id: 't4-1.3-22', subtopic: '1.3', sp: ['1.3.3'], difficulty: 'mudah', type: 'expression', prompt: R`Cari \(f^{-1}(x)\) bagi \(f(x) = x - 5\).`,
    answer: 'x+5', check: { kind: 'inverse-expr', f: 'x-5' }, awas: 0,
    wrong: [{ expr: '1/(x-5)', feedback: R`\(f^{-1}(x) \ne \dfrac{1}{f(x)}\). Songsang membalikkan operasi: "tolak 5" menjadi "tambah 5".` }],
    solution: [R`\(y = x - 5 \Rightarrow x = y + 5\)`, R`\(f^{-1}(x) = x + 5\)`] }),
  q({ id: 't4-1.3-23', subtopic: '1.3', sp: ['1.3.3'], difficulty: 'mudah', type: 'expression', prompt: R`Cari \(f^{-1}(x)\) bagi \(f(x) = 2x\).`,
    answer: 'x/2', check: { kind: 'inverse-expr', f: '2x' }, awas: 0,
    wrong: [{ expr: '1/(2x)', feedback: R`\(f^{-1}(x) \ne \dfrac{1}{f(x)}\). "Darab 2" dibalikkan menjadi "bahagi 2".` }, { expr: '2x', feedback: R`Itu fungsi asal. Balikkan operasinya: bahagi dengan 2.` }],
    solution: [R`\(y = 2x \Rightarrow x = \dfrac{y}{2}\)`, R`\(f^{-1}(x) = \dfrac{x}{2}\)`] }),
  q({ id: 't4-1.3-24', subtopic: '1.3', sp: ['1.3.3'], difficulty: 'sederhana', type: 'expression', prompt: R`Cari \(f^{-1}(x)\) bagi \(f(x) = 5x + 3\).`,
    answer: '(x-3)/5', check: { kind: 'inverse-expr', f: '5x+3' }, awas: 1,
    wrong: [{ expr: 'x/5-3', feedback: R`Susunan terbalik diperlukan: tolak 3 dahulu, kemudian bahagi 5, jadi \(\dfrac{x - 3}{5}\).` }, { expr: '1/(5x+3)', feedback: R`\(f^{-1}(x) \ne \dfrac{1}{f(x)}\).` }],
    solution: [R`\(y = 5x + 3 \Rightarrow 5x = y - 3\)`, R`\(x = \dfrac{y - 3}{5}\), jadi \(f^{-1}(x) = \dfrac{x - 3}{5}\)`, R`Semak: \(f\left(\dfrac{x - 3}{5}\right) = x - 3 + 3 = x\) ✓`] }),
  q({ id: 't4-1.3-25', subtopic: '1.3', sp: ['1.3.3'], difficulty: 'mencabar', type: 'expression', prompt: R`Diberi \(f(x) = \dfrac{2}{x - 3}\), \(x \ne 3\). Cari \(f^{-1}(x)\).`,
    answer: '2/x+3', check: { kind: 'inverse-expr', f: '2/(x-3)' }, awas: 3,
    wrong: [{ expr: '(x-3)/2', feedback: R`Itu \(\dfrac{1}{f(x)}\), bukan songsang. Tulis \(y = \dfrac{2}{x - 3}\) dan jadikan \(x\) perkara rumus.` }, { expr: '2/x-3', feedback: R`Hampir. Daripada \(x - 3 = \dfrac{2}{y}\), tambah 3: \(x = \dfrac{2}{y} + 3\).` }],
    solution: [R`\(y = \dfrac{2}{x - 3} \Rightarrow x - 3 = \dfrac{2}{y}\)`, R`\(x = \dfrac{2}{y} + 3\)`, R`\(f^{-1}(x) = \dfrac{2}{x} + 3 = \dfrac{3x + 2}{x}\), \(x \ne 0\). (Julat \(f\) tidak mengandungi 0.)`] }),
  q({ id: 't4-1.3-26', subtopic: '1.3', sp: ['1.3.1'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Setiap nombor \(x\) dalam satu mesej rahsia ditukar kepada \(E(x) = 3x + 7\). Nombor yang diterima ialah 52. Apakah nombor asalnya?`,
    answer: 15, check: { kind: 'inverse-value', f: '3x+7', y: 52 }, awas: 0,
    wrong: [{ value: 163, feedback: R`Itu \(E(52)\), iaitu menyulitkan sekali lagi. Kita perlu membalikkan: \(E^{-1}(52)\).` }],
    solution: [R`Nombor asal ialah \(E^{-1}(52)\): cari \(x\) supaya \(3x + 7 = 52\).`, R`\(3x = 45\)`, R`\(x = 15\). Semak: \(3(15) + 7 = 52\) ✓`] }),
  q({ id: 't4-1.3-27', subtopic: '1.3', sp: ['1.3.2'], difficulty: 'mencabar', tier: 'kbat', type: 'numeric', prompt: R`Graf \(f(x) = ax + b\) dan graf \(f^{-1}(x)\) bersilang di titik \((2, 2)\). Diberi \(f(0) = -4\). Cari nilai \(a\).`,
    answer: 3, check: { kind: 'substitute', expr: '2*a-4', variable: 'a', equals: 2 },
    wrong: [{ value: 1, feedback: R`Gunakan dua fakta: \(f(0) = b = -4\), dan \((2, 2)\) berada pada graf \(f\), jadi \(2a + b = 2\).` }, { value: -1, feedback: R`Semak tanda: \(2a - 4 = 2 \Rightarrow 2a = 6\).` }],
    solution: [R`\(f(0) = b = -4\).`, R`Titik persilangan \(f\) dan \(f^{-1}\) di sini terletak pada \(y = x\), dan \((2, 2)\) berada pada graf \(f\): \(f(2) = 2a - 4 = 2\).`, R`\(2a = 6 \Rightarrow a = 3\). Semak: \(f(x) = 3x - 4\), \(f(2) = 2\) dan \(f^{-1}(2) = \dfrac{2 + 4}{3} = 2\) ✓`] }),
];

// Kad "Awas" for questions of the verified bank (questions.js), by the same rule as `awas` above:
// question id → index of its subtopic's "mistakes" entry. Questions not listed show no card.
export const AWAS_BANK = {
  't4-1.1-01': 3, 't4-1.1-09': 1,
  't4-1.2-01': 1, 't4-1.2-02': 1, 't4-1.2-03': 2, 't4-1.2-04': 2, 't4-1.2-05': 2, 't4-1.2-08': 3,
  't4-1.3-02': 0, 't4-1.3-03': 0, 't4-1.3-04': 1, 't4-1.3-05': 3, 't4-1.3-07': 2,
};
