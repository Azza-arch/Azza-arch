// Bab 1 Fungsi: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-1/s1-*.js by title or index; only the challenges and checks are written here.
// Card kinds: hook, learn, example (full, step by step), fade (worked example with the last step for the learner),
// try (one problem alone), summary, quiz, done. Checks: { kind: 'mcq', options: [{ t, ok, why }] } or
// { kind: 'num', answer, tol?, wrong: [{ value, feedback }], hint } (tol: absolute tolerance for rounded answers). Every wrong answer gets a reason, never just "salah".
const R = String.raw;

export const L1_1 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: mesin nombor',
      html: R`<p>Sebuah mesin menerima satu nombor dan mengeluarkan satu nombor.</p>
        <div class="lx-machine"><span>1 → 3</span><span>2 → 6</span><span>5 → 15</span></div>
        <p>Teka dahulu, sebelum ada apa-apa penerangan.</p>`,
      ask: { q: R`Apakah nombor yang keluar jika 4 dimasukkan?`, kind: 'num', answer: 12,
        wrong: [{ value: 7, feedback: R`Mesin ini tidak menambah 3. Lihat \(2 \to 6\): \(2 + 3 = 5\), bukan 6.` }, { value: 8, feedback: R`Bukan "tambah 4". Semak \(5 \to 15\): mesin ini mendarab dengan 3.` }],
        hint: R`Bandingkan input dan output: 1 jadi 3, 2 jadi 6. Operasi apa yang sama untuk ketiga-tiganya?`,
        right: R`Betul, \(4 \times 3 = 12\). Setiap input memberi <b>tepat satu</b> output. Itulah <b>fungsi</b>.` } },

    { kind: 'learn', title: 'Objek, imej dan f(x)', concept: 'Objek, imej dan tatatanda fungsi',
      ask: { q: R`Diberi \(f(x) = 2x + 1\). Cari \(f(-2)\).`, kind: 'num', answer: -3,
        wrong: [{ value: -4, feedback: R`Hampir. \(2(-2) = -4\), kemudian jangan lupa \(+1\).` }, { value: 5, feedback: R`Tanda negatif hilang. Letak \(-2\) dalam kurungan: \(2(-2) + 1 = -4 + 1\).` }, { value: -1, feedback: R`\(f(-2)\) bukan \(f \times (-2)\). Gantikan \(x = -2\) ke dalam \(2x + 1\).` }],
        right: R`Betul. \(f(-2) = 2(-2) + 1 = -3\): imej bagi objek \(-2\) ialah \(-3\).` } },

    { kind: 'learn', title: 'Bila ia bukan fungsi?', visual: 'Bandingkan jenis hubungan',
      lead: R`<p>Syaratnya cuma satu: <b>setiap objek mesti ada tepat satu imej</b>. Tekan setiap butang di bawah dan kira anak panah yang keluar dari setiap objek.</p>`,
      ask: { q: R`Objek 4 menghala ke \(-2\) dan \(2\). Adakah hubungan itu fungsi?`, kind: 'mcq', options: [
        { t: 'Bukan fungsi', ok: true, why: R`Betul. Satu objek mempunyai dua imej, jadi syarat fungsi dilanggar.` },
        { t: 'Fungsi', why: R`Lihat objek 4: ia ada <b>dua</b> anak panah keluar. Fungsi hanya membenarkan satu imej bagi setiap objek.` },
        { t: 'Fungsi, kerana imejnya berbeza', why: R`Imej yang berbeza bukan masalahnya. Masalahnya ialah <b>satu objek</b> menghala ke dua imej.` }] } },

    { kind: 'learn', title: 'Ujian garis mencancang', concept: 'Fungsi pada graf: ujian garis mencancang', visual: 'Gerakkan garis mencancang',
      ask: { q: R`Garis \(x = 1\) memotong bulatan di dua titik. Apakah kesimpulannya?`, kind: 'mcq', options: [
        { t: 'Bulatan bukan graf fungsi', ok: true, why: R`Betul. Objek \(x = 1\) mempunyai dua imej, iaitu \(\sqrt{8}\) dan \(-\sqrt{8}\).` },
        { t: 'Bulatan ialah graf fungsi', why: R`Dua titik persilangan bermaksud satu nilai \(x\) ada dua nilai \(y\). Itu melanggar syarat fungsi.` },
        { t: 'Tidak boleh ditentukan', why: R`Boleh. Cukup satu garis mencancang yang memotong lebih daripada sekali untuk menunjukkan ia bukan fungsi.` }] } },

    { kind: 'learn', title: 'Tidak tertakrif', concept: 'Fungsi yang tidak tertakrif pada nilai tertentu', visual: 'Apa yang berlaku dekat x = 1?',
      ask: { q: R`Bagi \(g(x) = \dfrac{6}{x + 2}\), nilai \(x\) yang mana mesti dikeluarkan daripada domain?`, kind: 'num', answer: -2,
        wrong: [{ value: 2, feedback: R`Semak: \(2 + 2 = 4\), bukan sifar. Cari nilai yang menjadikan <b>penyebut</b> \(x + 2 = 0\).` }, { value: 0, feedback: R`\(g(0) = 6/2 = 3\), tertakrif. Penyebut \(x + 2\) sifar apabila \(x = -2\).` }, { value: 6, feedback: R`Pengangka boleh jadi apa-apa. Yang dilarang ialah penyebut sifar.` }],
        right: R`Betul. \(x + 2 = 0\) apabila \(x = -2\), jadi tulis \(x \neq -2\).` } },

    { kind: 'learn', title: 'Nilai mutlak: graf V', concept: 'Fungsi nilai mutlak', visual: 'Bina graf y = |ax + b|',
      ask: { q: R`Diberi \(f(x) = |x - 2|\). Cari \(f(-3)\).`, kind: 'num', answer: 5,
        wrong: [{ value: -5, feedback: R`Nilai mutlak tidak pernah negatif: \(|-5| = 5\).` }, { value: 1, feedback: R`Kira di dalam dahulu: \(-3 - 2 = -5\), bukan \(-1\). Kemudian \(|-5| = 5\).` }],
        right: R`Betul. \(|-3 - 2| = |-5| = 5\).` } },

    { kind: 'learn', title: 'Domain dan julat', concept: 'Domain, kodomain dan julat', visual: 'Julat bergantung pada domain',
      ask: { q: R`Fungsi \(f(x) = |x - 2|\) bagi \(0 \le x \le 5\). Apakah julatnya?`, kind: 'mcq', options: [
        { t: R`\(0 \le f(x) \le 3\)`, ok: true, why: R`Betul. Bucu \(x = 2\) berada dalam domain, jadi nilai terkecil ialah \(f(2) = 0\); terbesar \(f(5) = 3\).` },
        { t: R`\(2 \le f(x) \le 3\)`, why: R`Ini kesilapan paling biasa: hanya hujung domain dikira (\(f(0) = 2\), \(f(5) = 3\)). Bucu \(x = 2\) berada dalam domain dan \(f(2) = 0\).` },
        { t: R`\(0 \le f(x) \le 5\)`, why: R`5 ialah hujung domain (nilai \(x\)), bukan imej. \(f(5) = |5 - 2| = 3\).` }] } },

    { kind: 'example', title: 'Contoh: cari imej', example: 0, lead: R`<p>Ikut contoh ini langkah demi langkah. Perhatikan sebab setiap langkah.</p>` },

    { kind: 'fade', title: 'Giliran kamu: cari objek', example: 1,
      lead: R`<p>Contoh ini hampir siap. Langkah terakhir ditinggalkan untuk kamu.</p>`,
      ask: { q: R`Daripada \(3a = 15\), apakah nilai \(a\)?`, kind: 'num', answer: 5,
        wrong: [{ value: 45, feedback: R`Untuk menghapuskan darab 3, <b>bahagi</b> kedua-dua belah dengan 3, bukan darab.` }, { value: 12, feedback: R`Bukan tolak 3. \(3a\) bermaksud \(3 \times a\), jadi bahagi dengan 3.` }],
        right: R`Betul, \(a = 5\). Semak: \(f(5) = 3(5) - 4 = 11\) ✓` } },

    { kind: 'try', title: 'Cuba sendiri: dua jawapan', lead: R`<p>Ingat: \(|u|\) ialah jarak \(u\) dari sifar. Jarak 3 boleh ke kanan atau ke kiri sifar.</p>`,
      ask: { q: R`Selesaikan \(|x - 2| = 3\).`, kind: 'mcq', options: [
        { t: R`\(x = 5\) atau \(x = -1\)`, ok: true, why: R`Betul. \(x - 2 = 3\) atau \(x - 2 = -3\).` },
        { t: R`\(x = 5\) sahaja`, why: R`Kes negatif terlupa. \(x - 2\) juga boleh bernilai \(-3\), memberi \(x = -1\).` },
        { t: R`\(x = 1\) atau \(x = -5\)`, why: R`Tanda terbalik. Daripada \(x - 2 = 3\), tambah 2: \(x = 5\). Daripada \(x - 2 = -3\): \(x = -1\).` },
        { t: 'Tiada penyelesaian', why: R`Itu hanya berlaku jika nilai mutlak disamakan dengan nombor negatif. Di sini \(3 > 0\).` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Hubungan mana yang <b>bukan</b> fungsi?`, kind: 'mcq', options: [
        { t: R`\(\{(1, 5), (2, 5), (3, 7)\}\)`, why: R`Objek 1 dan 2 berkongsi imej 5. Banyak kepada satu masih fungsi.` },
        { t: R`\(\{(1, 4), (1, 6), (2, 8)\}\)`, ok: true, why: R`Betul. Objek 1 mempunyai dua imej, 4 dan 6.` },
        { t: R`\(\{(2, 3), (4, 5), (6, 7)\}\)`, why: R`Setiap objek ada satu imej sahaja, jadi ini fungsi.` }] },
      { q: R`Diberi \(h(x) = 7 - 2x\). Cari objek yang imejnya \(-1\).`, kind: 'num', answer: 4,
        wrong: [{ value: 9, feedback: R`Itu \(h(-1)\), iaitu imej bagi \(-1\). Soalan memberi <b>imej</b>: selesaikan \(7 - 2x = -1\).` }, { value: -4, feedback: R`Semak tanda: \(7 - 2x = -1 \Rightarrow -2x = -8 \Rightarrow x = 4\).` }],
        right: R`Betul. \(7 - 2x = -1\), jadi \(x = 4\).` },
      { q: R`\(f(x) = |2x - 4|\) bagi \(0 \le x \le 5\). Nilai terkecil \(f(x)\) ialah`, kind: 'num', answer: 0,
        wrong: [{ value: 4, feedback: R`\(f(0) = 4\) ialah nilai di hujung domain. Bucu \(2x - 4 = 0\), iaitu \(x = 2\), berada dalam domain dan memberi 0.` }, { value: 6, feedback: R`\(f(5) = 6\) ialah nilai terbesar. Cari bucu: \(x = 2\) memberi \(f(2) = 0\).` }],
        right: R`Betul. Bucu \(x = 2\) dalam domain, jadi nilai terkecil ialah 0.` },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 1.2 Fungsi Gubahan: content from s1-2.js.
export const L1_2 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: baucar dan diskaun',
      html: R`<p>Sebuah kedai memberi <b>baucar RM20</b> dan <b>diskaun 20%</b>. Kasut berharga <b>RM200</b>.</p>
        <div class="lx-machine"><span>RM200</span><span>→ baucar −RM20</span><span>→ diskaun 20%</span><span>→ ?</span></div>
        <p>Baucar digunakan dahulu, kemudian diskaun.</p>`,
      ask: { q: R`Berapakah harga akhir yang dibayar (RM)?`, kind: 'num', answer: 144,
        wrong: [{ value: 140, feedback: R`Itu susunan terbalik: diskaun dahulu (\(160\)), kemudian baucar (\(140\)). Di sini baucar dahulu: \(200 - 20 = 180\).` }, { value: 160, feedback: R`Baucar terlupa. Tolak RM20 dahulu, kemudian ambil 80% daripada hasilnya.` }, { value: 180, feedback: R`Itu selepas baucar sahaja. Diskaun 20% masih belum dikenakan pada 180.` }],
        hint: R`Output langkah pertama menjadi input langkah kedua: \(200 - 20\), kemudian darab 0.8.`,
        right: R`Betul, \(0.8 \times 180 = 144\). Jika diskaun dahulu, jawapannya RM140. <b>Susunan mengubah jawapan.</b> Inilah fungsi gubahan.` } },

    { kind: 'learn', title: 'Maksud fg(x)', concept: 'Maksud fg(x)', visual: 'Ikuti satu nilai melalui dua mesin',
      ask: { q: R`\(f(x) = 2x + 1\) dan \(g(x) = x^2\). Cari \(fg(3)\).`, kind: 'num', answer: 19,
        wrong: [{ value: 49, feedback: R`Itu \(gf(3)\): \(f\) dahulu. Dalam \(fg(3)\), fungsi paling dekat dengan 3 ialah \(g\): \(g(3) = 9\) dahulu.` }, { value: 63, feedback: R`\(fg(3)\) bukan \(f(3) \times g(3)\). Masukkan \(g(3) = 9\) ke dalam \(f\).` }, { value: 37, feedback: R`\(g(3) = 3^2 = 9\), bukan 18. Kemudian \(f(9) = 2(9) + 1\).` }],
        right: R`Betul. \(g(3) = 9\), kemudian \(f(9) = 19\).` } },

    { kind: 'learn', title: 'Cari ungkapan fg(x)', concept: 'Menentukan fungsi gubahan',
      ask: { q: R`\(f(x) = 3x - 2\) dan \(g(x) = 2x + 1\). Cari \(fg(x)\).`, kind: 'mcq', options: [
        { t: R`\(6x + 1\)`, ok: true, why: R`Betul. \(f(2x + 1) = 3(2x + 1) - 2 = 6x + 3 - 2\).` },
        { t: R`\(6x - 1\)`, why: R`Kurungan tertinggal: 3 mesti mendarab <b>seluruh</b> \(2x + 1\), jadi \(3(2x + 1) = 6x + 3\).` },
        { t: R`\(6x - 3\)`, why: R`Itu \(gf(x) = 2(3x - 2) + 1\). Dalam \(fg\), \(g(x)\) dimasukkan ke dalam \(f\).` },
        { t: R`\(6x^2 - x - 2\)`, why: R`Itu \(f(x) \times g(x)\). Gubahan bukan pendaraban.` }] } },

    { kind: 'learn', title: 'Imej diberi, cari objek', concept: 'Imej dan objek bagi fungsi gubahan',
      ask: { q: R`\(f(x) = x + 4\) dan \(g(x) = 3x\). Cari \(k\) jika \(gf(k) = 24\).`, kind: 'num', answer: 4,
        wrong: [{ value: 84, feedback: R`Itu \(gf(24)\). Di sini 24 ialah <b>imej</b>: bina \(gf(x) = 3(x + 4)\), kemudian selesaikan \(3(k + 4) = 24\).` }, { value: 8, feedback: R`Hampir. \(24 \div 3 = 8\) ialah \(f(k)\), separuh jalan. Kemudian \(k + 4 = 8\).` }, { value: 20, feedback: R`\(24 - 4\) hanya membalikkan \(f\). \(gf(x) = g(x + 4) = 3x + 12\), jadi \(3k + 12 = 24\).` }],
        hint: R`Tulis \(gf(x)\) dahulu: masukkan \(f(x)\) ke dalam \(g\).`,
        right: R`Betul. \(3k + 12 = 24\), jadi \(k = 4\). Semak: \(f(4) = 8\), \(g(8) = 24\) ✓` } },

    { kind: 'learn', title: 'Cari fungsi yang hilang', concept: 'Mencari fungsi yang tidak diketahui',
      ask: { q: R`\(f(x) = 3x - 2\) dan \(fg(x) = 6x + 7\). Cari \(g(x)\).`, kind: 'mcq', options: [
        { t: R`\(2x + 3\)`, ok: true, why: R`Betul. \(3g(x) - 2 = 6x + 7\), jadi \(3g(x) = 6x + 9\) dan \(g(x) = 2x + 3\).` },
        { t: R`\(6x + 9\)`, why: R`Itu \(3g(x)\). Langkah terakhir: bahagi kedua-dua belah dengan 3.` },
        { t: R`\(3x + 9\)`, why: R`Ini \(fg(x) - f(x)\). Fungsi gubahan tidak boleh "ditolak" begitu. Tulis \(f(g(x)) = 3g(x) - 2\).` },
        { t: R`\(2x + \tfrac{5}{3}\)`, why: R`Tanda salah: daripada \(3g(x) - 2 = 6x + 7\), <b>tambah</b> 2 pada kedua-dua belah.` }] } },

    { kind: 'learn', title: 'Gubahan berulang', concept: 'Gubahan berulang: f²(x), f³(x), …, fⁿ(x)', visual: 'Lihat corak fⁿ(x) bagi f(x) = 2x − 1',
      ask: { q: R`Diberi \(f(x) = 3x + 1\). Cari \(f^2(x)\).`, kind: 'mcq', options: [
        { t: R`\(9x + 4\)`, ok: true, why: R`Betul. \(f(3x + 1) = 3(3x + 1) + 1 = 9x + 4\).` },
        { t: R`\(9x^2 + 6x + 1\)`, why: R`Itu \([f(x)]^2\). Indeks dalam \(f^2\) bermaksud kenakan \(f\) dua kali.` },
        { t: R`\(9x + 1\)`, why: R`Kurungan tertinggal: \(3(3x + 1) = 9x + 3\), kemudian tambah 1.` },
        { t: R`\(6x + 2\)`, why: R`Itu \(2f(x)\). \(f^2(x) = f(f(x))\), bukan dua kali ganda.` }] } },

    { kind: 'example', title: 'Contoh: imej gubahan diberi', example: 2, lead: R`<p>Bina \(fg(x)\) dahulu, kemudian selesaikan persamaan.</p>` },

    { kind: 'fade', title: 'Giliran kamu: corak fⁿ', example: 5,
      lead: R`<p>Coraknya sudah ditemui. Langkah terakhir untuk kamu.</p>`,
      ask: { q: R`\(f^4(x) = 16x - 15\). Cari \(f^4(2)\).`, kind: 'num', answer: 17,
        wrong: [{ value: 47, feedback: R`Tanda: \(16(2) - 15\), bukan \(+15\).` }, { value: 1, feedback: R`Gantikan \(x = 2\): \(16 \times 2 = 32\), bukan 16.` }],
        right: R`Betul, \(32 - 15 = 17\). Semakan terus: \(2 \to 3 \to 5 \to 9 \to 17\) ✓` } },

    { kind: 'try', title: 'Cuba sendiri: cari f', lead: R`<p>Fungsi luar yang tidak diketahui? Biar \(u = g(x)\), ungkapkan \(x\) dalam sebutan \(u\).</p>`,
      ask: { q: R`\(g(x) = 2x\) dan \(fg(x) = 6x + 5\). Cari \(f(x)\).`, kind: 'mcq', options: [
        { t: R`\(3x + 5\)`, ok: true, why: R`Betul. \(u = 2x \Rightarrow x = \tfrac{u}{2}\), jadi \(f(u) = 6 \cdot \tfrac{u}{2} + 5 = 3u + 5\).` },
        { t: R`\(6x + 5\)`, why: R`Itu \(fg(x)\), bukan \(f(x)\). Semak: \(f(2x) = 12x + 5 \neq 6x + 5\).` },
        { t: R`\(12x + 5\)`, why: R`Penggantian terbalik: daripada \(u = 2x\), \(x = \tfrac{u}{2}\), bukan \(2u\).` },
        { t: R`\(3x + \tfrac{5}{2}\)`, why: R`Hanya \(x\) digantikan; pemalar 5 kekal. \(f(u) = 3u + 5\).` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Untuk mengira \(fg(5)\), apa yang dikira dahulu?`, kind: 'mcq', options: [
        { t: R`\(g(5)\)`, ok: true, why: R`Betul. Fungsi paling dekat dengan 5 bertindak dahulu.` },
        { t: R`\(f(5)\)`, why: R`Itu untuk \(gf(5)\). Dalam \(fg(5)\), \(g\) paling dekat dengan 5.` },
        { t: R`\(f(5) \times g(5)\)`, why: R`Gubahan bukan pendaraban: output \(g\) menjadi input \(f\).` }] },
      { q: R`\(f(x) = x - 1\) dan \(g(x) = x^2\). Cari \(gf(4)\).`, kind: 'num', answer: 9,
        wrong: [{ value: 15, feedback: R`Itu \(fg(4) = 16 - 1\). Dalam \(gf\), \(f\) dahulu: \(f(4) = 3\).` }, { value: 48, feedback: R`Itu \(f(4) \times g(4)\). Masukkan \(f(4) = 3\) ke dalam \(g\).` }],
        right: R`Betul. \(f(4) = 3\), \(g(3) = 9\).` },
      { q: R`\(f(x) = x + 5\). Cari \(f^3(x)\).`, kind: 'mcq', options: [
        { t: R`\(x + 15\)`, ok: true, why: R`Betul. Setiap kali \(f\) dikenakan, tambah 5: tiga kali memberi \(+15\).` },
        { t: R`\((x + 5)^3\)`, why: R`Itu \([f(x)]^3\). \(f^3\) bermaksud kenakan \(f\) tiga kali.` },
        { t: R`\(3x + 15\)`, why: R`Itu \(3f(x)\). \(f(f(f(x)))\) menambah 5 tiga kali; pekali \(x\) kekal 1.` },
        { t: R`\(x + 10\)`, why: R`Itu \(f^2(x)\). Kenakan \(f\) sekali lagi.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 1.3 Fungsi Songsang: content from s1-3.js.
export const L1_3 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: pecahkan kod',
      html: R`<p>Aina menghantar nombor rahsia dengan peraturan <b>"darab 3, kemudian tambah 2"</b>.</p>
        <div class="lx-machine"><span>5 → 17</span><span>4 → 14</span><span>? → 23</span></div>
        <p>Kawannya menerima 23. Apakah nombor asal?</p>`,
      ask: { q: R`Nombor asal yang dihantar ialah`, kind: 'num', answer: 7,
        wrong: [{ value: 71, feedback: R`Itu mengekod 23 sekali lagi. Kita perlu <b>membalikkan</b> peraturan: tolak 2, kemudian bahagi 3.` }, { value: 67, feedback: R`Arah salah: songsang "darab 3" ialah bahagi 3, dan songsang "tambah 2" ialah tolak 2.` }],
        hint: R`Balikkan setiap langkah dengan susunan terbalik: buka "tambah 2" dahulu.`,
        right: R`Betul. \((23 - 2) \div 3 = 7\). Semak: \(3(7) + 2 = 23\) ✓ Peraturan yang membatalkan peraturan asal ialah <b>fungsi songsang</b>.` } },

    { kind: 'learn', title: 'Maksud f⁻¹', concept: 'Maksud songsangan',
      ask: { q: R`Diberi \(f(x) = 5x - 4\). Tanpa mencari rumus, cari \(f^{-1}(16)\).`, kind: 'num', answer: 4,
        wrong: [{ value: 76, feedback: R`Itu \(f(16)\). \(f^{-1}(16) = a\) bermaksud \(f(a) = 16\): selesaikan \(5a - 4 = 16\).` }, { value: 2.4, feedback: R`Tanda: \(5a - 4 = 16 \Rightarrow 5a = 20\), tambah 4, bukan tolak.` }],
        right: R`Betul. \(5a - 4 = 16\), jadi \(a = 4\). Semak: \(f(4) = 16\) ✓` } },

    { kind: 'learn', title: 'Bila songsang wujud?', concept: 'Bilakah fungsi songsang wujud?', visual: 'Ujian garis mengufuk',
      ask: { q: R`Fungsi mana mempunyai songsang bagi <b>semua</b> nombor nyata \(x\)?`, kind: 'mcq', options: [
        { t: R`\(f(x) = 2x - 7\)`, ok: true, why: R`Betul. Garis lurus menaik: setiap garis mengufuk memotongnya tepat sekali.` },
        { t: R`\(f(x) = x^2 + 1\)`, why: R`\(f(-1) = f(1) = 2\). Garis \(y = 2\) memotong dua kali, jadi tidak satu kepada satu.` },
        { t: R`\(f(x) = |x - 3|\)`, why: R`Graf V: \(f(1) = f(5) = 2\). Dua objek, satu imej.` },
        { t: R`\(f(x) = 4\)`, why: R`Semua objek memberi imej 4. Dari 4, kita tidak tahu objek mana hendak kembali.` }] } },

    { kind: 'learn', title: 'Pantulan pada y = x', concept: 'Sifat-sifat fungsi songsang', visual: 'Pantulan pada garis y = x',
      ask: { q: R`Titik \((3, 8)\) berada pada graf \(f\). Titik mana pasti berada pada graf \(f^{-1}\)?`, kind: 'mcq', options: [
        { t: R`\((8, 3)\)`, ok: true, why: R`Betul. Songsang menukar objek dan imej: \(f(3) = 8 \iff f^{-1}(8) = 3\).` },
        { t: R`\((-3, -8)\)`, why: R`Itu pantulan pada asalan. Songsang ialah pantulan pada garis \(y = x\): tukar koordinat.` },
        { t: R`\((3, \tfrac{1}{8})\)`, why: R`\(f^{-1}\) bukan salingan \(\tfrac{1}{f}\). Tukar tempat \(x\) dan \(y\).` },
        { t: R`\((-8, -3)\)`, why: R`Koordinat bertukar tempat, tetapi tanda tidak berubah.` }] } },

    { kind: 'learn', title: 'Cari f⁻¹(x) secara algebra', concept: 'Menentukan fungsi songsang secara algebra',
      ask: { q: R`Cari \(f^{-1}(x)\) bagi \(f(x) = 4x + 1\).`, kind: 'mcq', options: [
        { t: R`\(\dfrac{x - 1}{4}\)`, ok: true, why: R`Betul. \(y = 4x + 1 \Rightarrow x = \dfrac{y - 1}{4}\).` },
        { t: R`\(\dfrac{x}{4} - 1\)`, why: R`Susunan salah: buka "tambah 1" dahulu (tolak 1), kemudian bahagi 4.` },
        { t: R`\(\dfrac{1}{4x + 1}\)`, why: R`\(f^{-1}(x)\) bukan \(\dfrac{1}{f(x)}\). \(-1\) bermaksud songsang.` },
        { t: R`\(\dfrac{x + 1}{4}\)`, why: R`Songsang "tambah 1" ialah tolak 1. Semak: \(f\!\left(\tfrac{x+1}{4}\right) = x + 2 \neq x\).` }] } },

    { kind: 'example', title: 'Contoh: songsang dengan nilai terkecuali', example: 2, lead: R`<p>Perhatikan bagaimana nilai terkecuali \(f^{-1}\) datang daripada julat \(f\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: hadkan domain', example: 3,
      lead: R`<p>Domain \(f\) sudah dihadkan kepada \(x \ge 0\), dan \(x = \sqrt{y + 4}\). Langkah terakhir: domain songsang.</p>`,
      ask: { q: R`\(f^{-1}(x) = \sqrt{x + 4}\). Apakah domain \(f^{-1}\)?`, kind: 'mcq', options: [
        { t: R`\(x \ge -4\)`, ok: true, why: R`Betul. Julat \(f(x) = x^2 - 4\) bagi \(x \ge 0\) ialah \(f(x) \ge -4\), dan itulah domain \(f^{-1}\).` },
        { t: R`\(x \ge 0\)`, why: R`Itu domain \(f\). Domain \(f^{-1}\) ialah <b>julat</b> \(f\).` },
        { t: R`Semua nombor nyata`, why: R`\(\sqrt{x + 4}\) tidak tertakrif apabila \(x + 4 < 0\).` },
        { t: R`\(x \ge 4\)`, why: R`Tanda: \(x + 4 \ge 0\) memberi \(x \ge -4\).` }] } },

    { kind: 'try', title: 'Cuba sendiri: adakah ia songsang?', lead: R`<p>Dua fungsi songsang antara satu sama lain jika <b>kedua-dua</b> \(fg(x) = x\) dan \(gf(x) = x\).</p>`,
      ask: { q: R`\(f(x) = 2x - 6\) dan \(g(x) = \dfrac{x}{2} + 3\). Adakah \(g = f^{-1}\)?`, kind: 'mcq', options: [
        { t: R`Ya, \(fg(x) = gf(x) = x\)`, ok: true, why: R`Betul. \(fg(x) = 2\left(\tfrac{x}{2} + 3\right) - 6 = x\) dan \(gf(x) = \tfrac{2x - 6}{2} + 3 = x\).` },
        { t: R`Tidak, \(g(x)\) sepatutnya \(\dfrac{1}{2x - 6}\)`, why: R`Itu salingan, bukan songsang. Uji dengan gubahan.` },
        { t: R`Tidak, kerana \(gf(x) \neq x\)`, why: R`Kira semula: \(\tfrac{2x - 6}{2} + 3 = x - 3 + 3 = x\).` },
        { t: R`Tidak boleh ditentukan tanpa graf`, why: R`Boleh: semakan algebra \(fg(x) = gf(x) = x\) sudah cukup.` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Jika \(f(2) = 9\), maka`, kind: 'mcq', options: [
        { t: R`\(f^{-1}(9) = 2\)`, ok: true, why: R`Betul. Songsang membalikkan pasangan objek dan imej.` },
        { t: R`\(f^{-1}(2) = 9\)`, why: R`Terbalik. \(f\) menghantar 2 ke 9, jadi \(f^{-1}\) menghantar 9 kembali ke 2.` },
        { t: R`\(f^{-1}(9) = \tfrac{1}{9}\)`, why: R`\(-1\) bukan kuasa negatif.` }] },
      { q: R`\(f(x) = \dfrac{x - 3}{2}\). Cari \(f^{-1}(4)\).`, kind: 'num', answer: 11,
        wrong: [{ value: 0.5, feedback: R`Itu \(f(4)\). Cari \(a\) supaya \(\tfrac{a - 3}{2} = 4\).` }, { value: 5, feedback: R`Songsang "tolak 3" ialah <b>tambah</b> 3: \(f^{-1}(x) = 2x + 3\).` }],
        right: R`Betul. \(f^{-1}(x) = 2x + 3\), jadi \(f^{-1}(4) = 11\).` },
      { q: R`\(f(x) = \dfrac{6}{x + 1}\), \(x \neq -1\). Nilai mana dikecualikan daripada domain \(f^{-1}\)?`, kind: 'mcq', options: [
        { t: R`\(0\)`, ok: true, why: R`Betul. \(\tfrac{6}{x + 1}\) tidak pernah sifar, jadi 0 bukan dalam julat \(f\).` },
        { t: R`\(-1\)`, why: R`Itu dikecualikan daripada domain \(f\). Domain \(f^{-1}\) ialah julat \(f\).` },
        { t: R`\(6\)`, why: R`\(f(0) = 6\), jadi 6 berada dalam julat \(f\).` },
        { t: R`\(1\)`, why: R`\(f(5) = 1\), jadi 1 berada dalam julat \(f\).` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};
