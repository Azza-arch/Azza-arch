// Bab 2 Fungsi Kuadratik: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-2/s2-*.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 2.1 Persamaan dan Ketaksamaan Kuadratik
export const L2_1 = {
  minutes: 14,
  cards: [
    { kind: 'hook', title: 'Cabaran: kad segi empat tepat',
      html: R`<p>Sekeping kad segi empat tepat mempunyai <b>panjang 3 cm lebih</b> daripada lebarnya. Luasnya <b>40 cm²</b>.</p>
        <p>Cuba teka lebarnya dahulu, kemudian semak: lebar × panjang mesti 40.</p>`,
      ask: { q: R`Berapakah lebar kad itu (cm)?`, kind: 'num', answer: 5,
        wrong: [{ value: 8, feedback: R`8 cm ialah <b>panjang</b> (\(5 + 3\)). Soalan meminta lebar.` }, { value: -8, feedback: R`\(-8\) memang memenuhi persamaan, tetapi lebar tidak boleh negatif.` }, { value: 37, feedback: R`Luas ialah lebar <b>darab</b> panjang, bukan tolak. Cuba lebar \(x\) dan panjang \(x + 3\).` }],
        hint: R`Jika lebar \(x\), panjang \(x + 3\), jadi \(x(x + 3) = 40\). Nombor apa darab nombor 3 lebih besar memberi 40?`,
        right: R`Betul. \(x(x + 3) = 40 \Rightarrow x^2 + 3x - 40 = 0 \Rightarrow (x + 8)(x - 5) = 0\). Lebar tidak boleh negatif, jadi 5 cm. Persamaan yang sebutan tertingginya \(x^2\) ialah <b>persamaan kuadratik</b>.` } },

    { kind: 'learn', title: 'Penyempurnaan kuasa dua', concept: 'Kaedah penyempurnaan kuasa dua',
      ask: { q: R`Untuk menyelesaikan \(x^2 + 10x + 16 = 0\), langkah pertama penyempurnaan kuasa dua ialah`, kind: 'mcq', options: [
        { t: R`\((x + 5)^2 - 25 + 16 = 0\)`, ok: true, why: R`Betul. Separuh daripada 10 ialah 5, dan lebihan \(5^2 = 25\) ditolak semula.` },
        { t: R`\((x + 10)^2 - 100 + 16 = 0\)`, why: R`Guna <b>separuh</b> pekali \(x\): \(\tfrac{10}{2} = 5\), bukan 10.` },
        { t: R`\((x + 5)^2 + 25 + 16 = 0\)`, why: R`\((x + 5)^2\) sudah mengandungi lebihan \(+25\), jadi lebihan itu mesti <b>ditolak</b>, bukan ditambah.` },
        { t: R`\((x + 5)^2 - 5 + 16 = 0\)`, why: R`Lebihan ialah \(5^2 = 25\), bukan 5. Kembangkan \((x + 5)^2\) untuk semak.` }] } },

    { kind: 'learn', title: 'Jangan lupa ±',
      lead: R`<p>Jika \(u^2 = 9\), maka \(u = 3\) <b>atau</b> \(u = -3\), kerana \((-3)^2 = 9\) juga. Setiap kali mengambil punca kuasa dua kedua-dua belah, tulis \(\pm\).</p>`,
      ask: { q: R`Selesaikan \((x - 1)^2 = 16\). Beri punca yang <b>lebih besar</b>.`, kind: 'num', answer: 5,
        wrong: [{ value: 4, feedback: R`\(x - 1 = 4\), jadi tambah 1 lagi untuk mendapat \(x\).` }, { value: 17, feedback: R`Ambil punca kuasa dua dahulu: \(x - 1 = \pm 4\). Jangan tambah 1 kepada 16.` }, { value: -3, feedback: R`\(-3\) memang satu punca, tetapi soalan meminta punca yang lebih besar.` }],
        right: R`Betul. \(x - 1 = \pm 4\), jadi \(x = 5\) atau \(x = -3\). Tanpa \(\pm\), punca \(-3\) hilang.` } },

    { kind: 'learn', title: 'Rumus kuadratik', concept: 'Dari penyempurnaan kuasa dua kepada rumus',
      ask: { q: R`Bagi \(3x^2 - 5x - 2 = 0\), hitung \(b^2 - 4ac\).`, kind: 'num', answer: 49,
        wrong: [{ value: 1, feedback: R`\(c = -2\), jadi \(-4ac = -4(3)(-2) = +24\). Tolak nombor negatif bermaksud tambah: \(25 + 24\).` }, { value: -49, feedback: R`\((-5)^2 = 25\), positif. Letak \(-5\) dalam kurungan sebelum kuasa dua.` }, { value: 19, feedback: R`\(4ac = 4 \times 3 \times (-2) = -24\), bukan \(-6\). Darab ketiga-tiga nombor.` }],
        hint: R`\(a = 3\), \(b = -5\), \(c = -2\). Kira \((-5)^2 - 4(3)(-2)\).`,
        right: R`Betul. \(\sqrt{49} = 7\), jadi \(x = \dfrac{5 \pm 7}{6}\), iaitu \(x = 2\) atau \(x = -\tfrac{1}{3}\).` } },

    { kind: 'learn', title: 'Punca pada graf', visual: 'Punca = titik graf memotong paksi-x',
      lead: R`<p>Gerakkan peluncur \(b\) dan \(c\). Punca persamaan ialah koordinat-\(x\) di mana graf memotong paksi-\(x\).</p>`,
      ask: { q: R`Graf \(y = x^2 + bx + c\) memotong paksi-\(x\) di \(x = -3\) dan \(x = 1\). Apakah punca \(x^2 + bx + c = 0\)?`, kind: 'mcq', options: [
        { t: R`\(x = -3\) dan \(x = 1\)`, ok: true, why: R`Betul. Di titik itu \(y = 0\), jadi koordinat-\(x\) itulah punca.` },
        { t: R`\(x = 3\) dan \(x = -1\)`, why: R`Tanda tidak bertukar. Punca ialah koordinat-\(x\) titik persilangan itu sendiri.` },
        { t: R`\(x = c\) sahaja`, why: R`\(c\) ialah pintasan-<b>\(y\)</b> (apabila \(x = 0\)). Punca dibaca pada paksi-\(x\).` },
        { t: 'Tiada punca', why: R`Graf memotong paksi-\(x\) di dua titik, jadi ada dua punca nyata.` }] } },

    { kind: 'learn', title: 'Membentuk persamaan daripada punca', concept: 'Membentuk persamaan daripada punca',
      ask: { q: R`Persamaan dengan punca \(5\) dan \(-2\) ialah \(x^2 + px + q = 0\). Cari \(q\).`, kind: 'num', answer: -10,
        wrong: [{ value: 10, feedback: R`\(q\) ialah hasil darab punca (HDP): \(5 \times (-2) = -10\). Semak tanda.` }, { value: -3, feedback: R`\(-3\) ialah \(p = -(\text{HTP}) = -(5 + (-2))\). Soalan meminta \(q\), iaitu HDP.` }, { value: 3, feedback: R`3 ialah hasil tambah punca. \(q\) ialah hasil <b>darab</b> punca.` }],
        right: R`Betul. HTP \(= 3\), HDP \(= -10\), jadi \(x^2 - 3x - 10 = 0\).` } },

    { kind: 'learn', title: 'Ketaksamaan kuadratik', concept: 'Ketaksamaan kuadratik', visual: 'Kaedah jadual: tanda setiap faktor',
      ask: { q: R`Selesaikan \((x - 1)(x - 6) > 0\).`, kind: 'mcq', options: [
        { t: R`\(x < 1\) atau \(x > 6\)`, ok: true, why: R`Betul. Graf terbuka ke atas, jadi ia di <b>atas</b> paksi-\(x\) (positif) di luar kedua-dua punca.` },
        { t: R`\(1 < x < 6\)`, why: R`Di antara punca, graf berada di bawah paksi-\(x\): itu penyelesaian bagi \(< 0\).` },
        { t: R`\(x > 6\) sahaja`, why: R`Uji \(x = 0\): \((-1)(-6) = 6 > 0\). Kawasan kiri juga memenuhi ketaksamaan.` },
        { t: R`\(x < -1\) atau \(x > -6\)`, why: R`Punca bagi \(x - 1 = 0\) ialah \(x = 1\), bukan \(-1\). Tanda dalam faktor diterbalikkan.` }] } },

    { kind: 'example', title: 'Contoh: guna rumus', example: 1, lead: R`<p>Tulis setiap pekali dalam kurungan sebelum menggantikan. Ini mengelakkan kesilapan tanda.</p>` },

    { kind: 'fade', title: 'Giliran kamu: bentuk persamaan', example: 3,
      lead: R`<p>HTP dan HDP sudah dikira. Lengkapkan persamaannya.</p>`,
      ask: { q: R`Persamaan itu ialah \(x^2 + 2x + q = 0\). Cari \(q\).`, kind: 'num', answer: -15,
        wrong: [{ value: 15, feedback: R`\(q\) ialah HDP \(= 3 \times (-5) = -15\). Semak tanda.` }, { value: -2, feedback: R`\(-2\) ialah HTP. Sebutan pemalar ialah HDP.` }],
        right: R`Betul. \(x^2 + 2x - 15 = 0\). Semak: \((x - 3)(x + 5) = x^2 + 2x - 15\) ✓` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Faktorkan, cari punca, lakar graf ∪, kemudian baca kawasan di bawah paksi-\(x\).</p>`,
      ask: { q: R`Apakah integer <b>terbesar</b> \(x\) yang memenuhi \(x^2 - 5x - 14 < 0\)?`, kind: 'num', answer: 6,
        wrong: [{ value: 7, feedback: R`\(x = 7\) memberi \(49 - 35 - 14 = 0\), dan \(0 < 0\) palsu. Hujung tidak termasuk.` }, { value: -2, feedback: R`\(-2\) ialah punca yang lebih kecil, dan ia juga tidak termasuk. Soalan meminta integer terbesar.` }, { value: -1, feedback: R`\(-1\) ialah integer <b>terkecil</b> dalam julat. Cari yang terbesar.` }],
        hint: R`\(x^2 - 5x - 14 = (x - 7)(x + 2)\).`,
        right: R`Betul. \((x - 7)(x + 2) < 0 \Rightarrow -2 < x < 7\), jadi integer terbesar ialah 6.` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Selesaikan \(x^2 = 5x\).`, kind: 'mcq', options: [
        { t: R`\(x = 0\) atau \(x = 5\)`, ok: true, why: R`Betul. \(x^2 - 5x = 0 \Rightarrow x(x - 5) = 0\).` },
        { t: R`\(x = 5\) sahaja`, why: R`Membahagi dengan \(x\) membuang punca \(x = 0\). Pindahkan semua ke satu belah dan faktorkan.` },
        { t: R`\(x = \pm\sqrt{5}\)`, why: R`Itu penyelesaian \(x^2 = 5\). Di sini belah kanan ialah \(5x\).` },
        { t: R`\(x = 0\) sahaja`, why: R`\(x = 5\) juga memenuhi: \(25 = 25\) ✓` }] },
      { q: R`\(\alpha\) dan \(\beta\) ialah punca \(2x^2 + 3x - 5 = 0\). Cari \(\alpha\beta\).`, kind: 'num', answer: -2.5,
        wrong: [{ value: 2.5, feedback: R`\(\alpha\beta = \tfrac{c}{a} = \tfrac{-5}{2}\). Semak tanda \(c\).` }, { value: -5, feedback: R`Bahagi dengan \(a = 2\): \(\alpha\beta = \tfrac{c}{a}\).` }, { value: -1.5, feedback: R`\(-\tfrac{3}{2}\) ialah \(\alpha + \beta = -\tfrac{b}{a}\). Hasil darab ialah \(\tfrac{c}{a}\).` }],
        right: R`Betul. \(\alpha\beta = \tfrac{c}{a} = -\tfrac{5}{2}\).` },
      { q: R`Selesaikan \(x^2 - 9 \le 0\).`, kind: 'mcq', options: [
        { t: R`\(-3 \le x \le 3\)`, ok: true, why: R`Betul. Graf ∪ berada pada atau di bawah paksi-\(x\) di antara punca, termasuk hujung.` },
        { t: R`\(x \le 3\)`, why: R`Uji \(x = -4\): \(16 - 9 = 7 > 0\). Julat mesti dihadkan di kedua-dua belah.` },
        { t: R`\(x \le -3\) atau \(x \ge 3\)`, why: R`Itu penyelesaian bagi \(\ge 0\). Untuk \(\le 0\), ambil kawasan di antara punca.` },
        { t: R`\(-3 < x < 3\)`, why: R`Tanda \(\le\) termasuk titik apabila ungkapan sama dengan 0, iaitu \(x = \pm 3\).` }] },
      { q: R`Selesaikan \(x^2 - 6x + 2 = 0\). Beri punca yang lebih besar, betul kepada 3 tempat perpuluhan.`, kind: 'num', answer: 5.646, tol: 0.002,
        wrong: [{ value: 0.354, feedback: R`Itu punca yang lebih kecil, \(3 - \sqrt{7}\). Ambil tanda \(+\).` }, { value: 3, feedback: R`3 ialah \(-\tfrac{b}{2a}\) sahaja. Tambah \(\tfrac{\sqrt{b^2 - 4ac}}{2a} = \sqrt{7}\).` }],
        right: R`Betul. \(x = \dfrac{6 \pm \sqrt{36 - 8}}{2} = 3 \pm \sqrt{7}\), jadi \(5.646\) atau \(0.354\).` }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 2.2 Jenis-jenis Punca Persamaan Kuadratik
export const L2_2 = {
  minutes: 11,
  cards: [
    { kind: 'hook', title: 'Cabaran: setinggi 8 m?',
      html: R`<p>Sebiji batu dilontar ke atas. Tingginya selepas \(t\) saat ialah \(h = -5t^2 + 10t + 2\) meter.</p>
        <div class="lx-machine"><span>t = 0 → 2 m</span><span>t = 1 → 7 m</span><span>t = 2 → 2 m</span></div>`,
      ask: { q: R`Bolehkah batu itu mencapai ketinggian 8 m?`, kind: 'mcq', options: [
        { t: 'Tidak', ok: true, why: R`Betul. Lengkung simetri, jadi \(t = 1\) (7 m) ialah titik tertinggi. Secara algebra, \(5t^2 - 10t + 6 = 0\) mempunyai \(b^2 - 4ac = 100 - 120 = -20 < 0\): tiada penyelesaian. Nombor \(b^2 - 4ac\) itulah topik subtopik ini.` },
        { t: R`Ya, di antara \(t = 1\) dan \(t = 2\)`, why: R`Tinggi pada \(t = 0\) dan \(t = 2\) sama, jadi puncak berada tepat di tengah, \(t = 1\). Selepas itu batu turun.` },
        { t: R`Ya, pada \(t = 1.5\)`, why: R`Kira: \(-5(2.25) + 15 + 2 = 5.75\) m. Batu sudah turun.` }] } },

    { kind: 'learn', title: 'Pembezalayan', concept: 'Pembezalayan menentukan jenis punca',
      ask: { q: R`Hitung \(b^2 - 4ac\) bagi \(x^2 - 6x + 9 = 0\).`, kind: 'num', answer: 0,
        wrong: [{ value: 72, feedback: R`\(4ac = 4(1)(9) = 36\) <b>ditolak</b>: \(36 - 36\).` }, { value: -72, feedback: R`\((-6)^2 = 36\), positif. Guna kurungan: \((-6)^2\).` }],
        right: R`Betul. \(b^2 - 4ac = 0\), jadi dua punca nyata yang sama: \((x - 3)^2 = 0\), \(x = 3\).` } },

    { kind: 'learn', title: 'Tentukan jenis punca',
      lead: R`<p>\(> 0\): dua punca berbeza. \(= 0\): dua punca sama. \(< 0\): tiada punca nyata.</p>`,
      ask: { q: R`Jenis punca bagi \(3x^2 + 2x + 1 = 0\) ialah`, kind: 'mcq', options: [
        { t: 'Tiada punca nyata', ok: true, why: R`Betul. \(2^2 - 4(3)(1) = 4 - 12 = -8 < 0\).` },
        { t: 'Dua punca nyata yang berbeza', why: R`Kira: \(4 - 12 = -8\), negatif. Dua punca berbeza memerlukan nilai positif.` },
        { t: 'Dua punca nyata yang sama', why: R`Punca sama memerlukan \(b^2 - 4ac = 0\). Di sini \(-8\).` }] } },

    { kind: 'learn', title: 'Lihat pada graf', visual: 'Lihat pembezalayan berubah',
      lead: R`<p>Ubah \(a\), \(b\) dan \(c\). Kira berapa kali graf memotong paksi-\(x\).</p>`,
      ask: { q: R`Graf \(y = ax^2 + bx + c\) <b>menyentuh</b> paksi-\(x\) pada satu titik sahaja. Maka`, kind: 'mcq', options: [
        { t: R`\(b^2 - 4ac = 0\)`, ok: true, why: R`Betul. Satu titik sentuhan bermaksud dua punca yang sama.` },
        { t: R`\(b^2 - 4ac > 0\)`, why: R`Nilai positif memberi dua titik persilangan yang berbeza.` },
        { t: R`\(b^2 - 4ac < 0\)`, why: R`Nilai negatif bermaksud graf langsung tidak menyentuh paksi-\(x\).` }] } },

    { kind: 'learn', title: 'Mencari pemalar', concept: 'Menyelesaikan masalah tentang jenis punca',
      ask: { q: R`\(x^2 + 8x + k = 0\) mempunyai dua punca sama. Cari \(k\).`, kind: 'num', answer: 16,
        wrong: [{ value: 64, feedback: R`\(64 - 4k = 0\), jadi bahagi dengan 4: \(k = 16\).` }, { value: 4, feedback: R`4 ialah separuh pekali \(x\). Punca sama: \(8^2 - 4(1)(k) = 0\).` }, { value: -16, feedback: R`\(64 - 4k = 0 \Rightarrow 4k = 64\). \(k\) positif.` }],
        right: R`Betul. \(64 - 4k = 0 \Rightarrow k = 16\), dan persamaan menjadi \((x + 4)^2 = 0\).` } },

    { kind: 'example', title: 'Contoh: julat nilai p', example: 2, lead: R`<p>"Dua punca berbeza" menjadi ketaksamaan \(b^2 - 4ac > 0\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: dua punca sama', example: 1,
      lead: R`<p>Persamaan dalam \(k\) sudah dibentuk. Selesaikannya.</p>`,
      ask: { q: R`\(k^2 = 36\). Nilai-nilai \(k\) ialah`, kind: 'mcq', options: [
        { t: R`\(k = 6\) atau \(k = -6\)`, ok: true, why: R`Betul. \((-6)^2 = 36\) juga, jadi \(k = \pm 6\).` },
        { t: R`\(k = 6\) sahaja`, why: R`Punca kuasa dua memberi \(\pm\). \((-6)^2 = 36\) juga.` },
        { t: R`\(k = 18\)`, why: R`\(k^2 = 36\) bermaksud \(k \times k = 36\), bukan \(2k = 36\).` },
        { t: R`\(k = \pm 3\)`, why: R`\(3^2 = 9\). Nombor apa dikuasa duakan memberi 36?` }] } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Garis menyentuh lengkung pada satu titik: samakan, susun menjadi kuadratik, kemudian guna "punca sama".</p>`,
      ask: { q: R`Garis \(y = x + c\) menyentuh lengkung \(y = x^2 + 3x\) pada satu titik sahaja. Cari \(c\).`, kind: 'num', answer: -1,
        wrong: [{ value: 1, feedback: R`\(x^2 + 2x - c = 0\) memberi \(4 - 4(1)(-c) = 4 + 4c = 0\). Semak tanda.` }, { value: -4, feedback: R`\(4 + 4c = 0 \Rightarrow c = -1\). Bahagi dengan 4.` }],
        hint: R`\(x^2 + 3x = x + c \Rightarrow x^2 + 2x - c = 0\). Tetapkan \(b^2 - 4ac = 0\).`,
        right: R`Betul. \(4 + 4c = 0\), jadi \(c = -1\). Titik sentuhan: \((x + 1)^2 = 0\), \(x = -1\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`"Dua punca nyata yang berbeza" bermaksud`, kind: 'mcq', options: [
        { t: R`\(b^2 - 4ac > 0\)`, ok: true, why: R`Betul. Ketat, kerana \(= 0\) memberi punca yang sama.` },
        { t: R`\(b^2 - 4ac \ge 0\)`, why: R`\(\ge 0\) termasuk punca sama. "Berbeza" memerlukan \(> 0\).` },
        { t: R`\(b^2 - 4ac = 0\)`, why: R`Itu dua punca yang sama.` },
        { t: R`\(b^2 - 4ac < 0\)`, why: R`Itu tiada punca nyata.` }] },
      { q: R`\(kx^2 - 4x + 1 = 0\) mempunyai dua punca sama. Cari \(k\).`, kind: 'num', answer: 4,
        wrong: [{ value: 16, feedback: R`\(16 - 4k = 0\), jadi \(k = 4\).` }, { value: -4, feedback: R`\((-4)^2 - 4(k)(1) = 16 - 4k = 0 \Rightarrow k = 4\).` }, { value: 0.25, feedback: R`\(16 = 4k\), jadi \(k = \tfrac{16}{4}\), bukan \(\tfrac{4}{16}\).` }],
        right: R`Betul. \(16 - 4k = 0 \Rightarrow k = 4\) (dan \(k \ne 0\), jadi persamaan kekal kuadratik).` },
      { q: R`\(x^2 + 2x + m = 0\) tiada punca nyata. Julat nilai \(m\) ialah`, kind: 'mcq', options: [
        { t: R`\(m > 1\)`, ok: true, why: R`Betul. \(4 - 4m < 0 \Rightarrow 4 < 4m \Rightarrow m > 1\).` },
        { t: R`\(m < 1\)`, why: R`Semak: \(m = 0\) memberi \(x^2 + 2x = 0\), yang ada punca \(0\) dan \(-2\). Arah ketaksamaan terbalik.` },
        { t: R`\(m \ge 1\)`, why: R`\(m = 1\) memberi \((x + 1)^2 = 0\), ada punca. "Tiada punca nyata" ialah ketaksamaan ketat.` },
        { t: R`\(m > 4\)`, why: R`\(4 - 4m < 0\): bahagi dengan 4 untuk mendapat \(m > 1\).` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 2.3 Fungsi Kuadratik
export const L2_3 = {
  minutes: 15,
  cards: [
    { kind: 'hook', title: 'Cabaran: kandang terluas',
      html: R`<p>Ada <b>24 m pagar</b> untuk sebuah kandang segi empat tepat, jadi panjang + lebar = 12 m.</p>
        <div class="lx-machine"><span>lebar 2 → 20 m²</span><span>lebar 4 → 32 m²</span><span>lebar 8 → 32 m²</span><span>lebar 10 → 20 m²</span></div>`,
      ask: { q: R`Lebar berapakah (m) yang memberi luas terbesar?`, kind: 'num', answer: 6,
        wrong: [{ value: 8, feedback: R`Lebar 8 memberi \(8 \times 4 = 32\), sama dengan lebar 4. Luas terbesar berada di tengah-tengah.` }, { value: 12, feedback: R`Lebar 12 menjadikan panjang 0, jadi luas 0.` }, { value: 36, feedback: R`36 m² ialah luas terbesar. Soalan meminta lebarnya.` }],
        hint: R`Jadual itu simetri: 2 dan 10 sama, 4 dan 8 sama. Di mana paksi simetrinya?`,
        right: R`Betul. \(A = x(12 - x)\) ialah fungsi kuadratik. Grafnya parabola ∩, dan luas terbesar (36 m²) berada di bucunya, \(x = 6\).` } },

    { kind: 'learn', title: 'Kesan a, b dan c', concept: 'Kesan a, b dan c',
      ask: { q: R`Graf \(f(x) = -2x^2 + x + 5\)`, kind: 'mcq', options: [
        { t: R`terbuka ke bawah, pintasan-\(y\) ialah 5`, ok: true, why: R`Betul. \(a = -2 < 0\) memberi bentuk ∩, dan \(f(0) = 5\).` },
        { t: R`terbuka ke atas, pintasan-\(y\) ialah 5`, why: R`Tanda \(a\) menentukan bentuk. \(a = -2\) negatif, jadi ∩.` },
        { t: R`terbuka ke bawah, pintasan-\(y\) ialah \(-2\)`, why: R`Pintasan-\(y\) ialah \(f(0) = c = 5\). \(-2\) ialah \(a\).` },
        { t: R`terbuka ke bawah, pintasan-\(y\) ialah 1`, why: R`1 ialah \(b\). Gantikan \(x = 0\): \(f(0) = 5\).` }] } },

    { kind: 'learn', title: 'Paksi simetri', visual: 'Teroka a, b dan c',
      lead: R`<p>Ubah \(b\) dan lihat graf bergerak ke kiri dan kanan. Paksi simetri ialah \(x = -\dfrac{b}{2a}\).</p>`,
      ask: { q: R`Cari paksi simetri bagi \(f(x) = x^2 - 10x + 4\): \(x = \;?\)`, kind: 'num', answer: 5,
        wrong: [{ value: -5, feedback: R`Rumus ada tanda negatif: \(x = -\dfrac{-10}{2(1)} = 5\).` }, { value: 10, feedback: R`Bahagi dengan \(2a = 2\): \(\tfrac{10}{2} = 5\).` }],
        right: R`Betul. \(x = -\dfrac{-10}{2} = 5\).` } },

    { kind: 'learn', title: 'Graf dan jenis punca', concept: 'Kedudukan graf dan jenis punca',
      ask: { q: R`Bagi \(f(x) = x^2 + 4x + 7\), \(b^2 - 4ac = -12\). Di manakah grafnya?`, kind: 'mcq', options: [
        { t: R`Seluruhnya di atas paksi-\(x\)`, ok: true, why: R`Betul. Tiada pintasan-\(x\), dan \(a > 0\) (∪), jadi \(f(x) > 0\) bagi semua \(x\).` },
        { t: R`Memotong paksi-\(x\) di dua titik`, why: R`Dua titik memerlukan \(b^2 - 4ac > 0\). Di sini \(-12\).` },
        { t: R`Menyentuh paksi-\(x\) di satu titik`, why: R`Satu titik sentuhan memerlukan \(b^2 - 4ac = 0\).` },
        { t: R`Seluruhnya di bawah paksi-\(x\)`, why: R`\(a = 1 > 0\), jadi graf ∪ dan pintasan-\(y\) ialah \(+7\), di atas paksi.` }] } },

    { kind: 'learn', title: 'Bentuk verteks', concept: 'Bentuk verteks dan bentuk-bentuk lain',
      ask: { q: R`Tulis \(x^2 + 6x + 1\) dalam bentuk verteks.`, kind: 'mcq', options: [
        { t: R`\((x + 3)^2 - 8\)`, ok: true, why: R`Betul. \((x + 3)^2 = x^2 + 6x + 9\), jadi tolak 9: \(9 - 8 = 1\) ✓` },
        { t: R`\((x + 3)^2 + 1\)`, why: R`\((x + 3)^2\) sudah memberi \(+9\). Tolak lebihan 9 dahulu: \(-9 + 1 = -8\).` },
        { t: R`\((x - 3)^2 - 8\)`, why: R`\((x - 3)^2\) memberi \(-6x\). Untuk \(+6x\), guna \((x + 3)^2\).` },
        { t: R`\((x + 6)^2 - 35\)`, why: R`Guna separuh pekali \(x\): \(\tfrac{6}{2} = 3\).` }] } },

    { kind: 'learn', title: 'Bucu daripada bentuk verteks', concept: 'Kesan a, h dan k', visual: 'Teroka bentuk verteks',
      ask: { q: R`Bucu bagi \(f(x) = 3(x + 4)^2 - 2\) ialah`, kind: 'mcq', options: [
        { t: R`\((-4, -2)\)`, ok: true, why: R`Betul. \((x + 4) = (x - (-4))\), jadi \(h = -4\) dan \(k = -2\).` },
        { t: R`\((4, -2)\)`, why: R`Tanda dalam kurungan diterbalikkan: \(x + 4 = 0\) apabila \(x = -4\).` },
        { t: R`\((-4, 2)\)`, why: R`\(k\) dibaca terus, termasuk tandanya: \(-2\).` },
        { t: R`\((3, -2)\)`, why: R`3 ialah \(a\), yang menentukan bentuk. Bucu datang daripada kurungan.` }] } },

    { kind: 'example', title: 'Contoh: a bukan 1', example: 2, lead: R`<p>Faktorkan \(a\) daripada dua sebutan pertama dahulu, kemudian sempurnakan kuasa dua di dalam kurungan.</p>` },

    { kind: 'fade', title: 'Giliran kamu: tinggi maksimum', example: 6,
      lead: R`<p>Bentuk verteks sudah ditemui. Baca jawapannya.</p>`,
      ask: { q: R`\(h(t) = -5(t - 2)^2 + 21.5\). Berapakah tinggi maksimum (m)?`, kind: 'num', answer: 21.5,
        wrong: [{ value: 2, feedback: R`2 ialah <b>masa</b> (\(t = 2\) s). Tinggi maksimum ialah \(k\).` }, { value: 1.5, feedback: R`1.5 m ialah tinggi ketika dilambung (\(t = 0\)). Nilai maksimum ialah \(k\) dalam bentuk verteks.` }],
        right: R`Betul. \(a = -5 < 0\), jadi \(k = 21.5\) ialah nilai maksimum, pada \(t = 2\) s.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Sempurnakan kuasa dua, kemudian baca \(k\).</p>`,
      ask: { q: R`Cari nilai minimum \(f(x) = x^2 - 8x + 21\).`, kind: 'num', answer: 5,
        wrong: [{ value: 4, feedback: R`4 ialah nilai \(x\) di mana minimum berlaku. Nilai minimum ialah \(f(4)\).` }, { value: 21, feedback: R`21 ialah pintasan-\(y\), \(f(0)\). Bucu berada di \(x = 4\).` }, { value: 37, feedback: R`\((x - 4)^2 = x^2 - 8x + 16\), jadi <b>tolak</b> 16: \(21 - 16\).` }],
        right: R`Betul. \(f(x) = (x - 4)^2 + 5\), jadi nilai minimum 5 apabila \(x = 4\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(f(x) = -(x - 2)^2 + 9\) mempunyai`, kind: 'mcq', options: [
        { t: R`nilai maksimum 9 apabila \(x = 2\)`, ok: true, why: R`Betul. \(a = -1 < 0\) (∩), bucu \((2, 9)\).` },
        { t: R`nilai minimum 9 apabila \(x = 2\)`, why: R`\(a\) negatif, jadi graf ∩: bucu ialah titik tertinggi.` },
        { t: R`nilai maksimum 9 apabila \(x = -2\)`, why: R`\(x - 2 = 0\) apabila \(x = 2\). Tanda dalam kurungan diterbalikkan.` },
        { t: R`nilai maksimum 2 apabila \(x = 9\)`, why: R`Bucu ialah \((h, k) = (2, 9)\). Nilai maksimum ialah \(k\).` }] },
      { q: R`Paksi simetri bagi \(f(x) = 2x^2 - 12x + 5\) ialah \(x = \;?\)`, kind: 'num', answer: 3,
        wrong: [{ value: -3, feedback: R`\(x = -\dfrac{-12}{2(2)} = 3\). Dua tanda negatif menjadi positif.` }, { value: 6, feedback: R`Bahagi dengan \(2a = 4\), bukan 2.` }],
        right: R`Betul. \(x = \dfrac{12}{4} = 3\).` },
      { q: R`Graf manakah terbuka ke bawah dan <b>menyentuh</b> paksi-\(x\)?`, kind: 'mcq', options: [
        { t: R`\(y = -(x - 1)^2\)`, ok: true, why: R`Betul. \(a < 0\) (∩) dan bucu \((1, 0)\) terletak pada paksi-\(x\).` },
        { t: R`\(y = (x - 1)^2\)`, why: R`Ia menyentuh paksi-\(x\), tetapi \(a > 0\): terbuka ke atas.` },
        { t: R`\(y = -(x - 1)^2 - 2\)`, why: R`Bucu \((1, -2)\) di bawah paksi-\(x\), dan graf ∩ tidak pernah naik sampai ke paksi.` },
        { t: R`\(y = -x^2 + 1\)`, why: R`Bucu \((0, 1)\) di atas paksi, jadi graf ∩ memotong paksi-\(x\) di dua titik (\(x = \pm 1\)).` }] },
      { q: R`Seutas dawai 36 cm dibengkokkan menjadi segi empat tepat. Berapakah luas maksimumnya (cm²)?`, kind: 'num', answer: 81,
        wrong: [{ value: 324, feedback: R`Panjang + lebar ialah separuh perimeter, 18 cm. \(A = x(18 - x)\).` }, { value: 9, feedback: R`9 cm ialah sisi yang memberi luas maksimum. Luasnya \(9 \times 9\).` }, { value: 80, feedback: R`\(10 \times 8 = 80\) hampir, tetapi bucu \(A = x(18 - x)\) ialah \(x = 9\).` }],
        hint: R`Lebar \(x\), panjang \(18 - x\). Cari bucu \(A(x) = -x^2 + 18x\).`,
        right: R`Betul. \(A(x) = -x^2 + 18x\), bucu pada \(x = 9\), jadi luas maksimum \(81\) cm² (segi empat sama).` }] },

    { kind: 'done', title: 'Selesai' },
  ],
};
