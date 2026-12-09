// Bab 1 Fungsi: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-1/s1-1.js by title or index; only the challenges and checks are written here.
// Card kinds: hook, learn, example (full, step by step), fade (worked example with the last step for the learner),
// try (one problem alone), summary, quiz, done. Checks: { kind: 'mcq', options: [{ t, ok, why }] } or
// { kind: 'num', answer, wrong: [{ value, feedback }], hint }. Every wrong answer gets a reason, never just "salah".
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
