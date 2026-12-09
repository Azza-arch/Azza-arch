// Bab 3 Sistem Persamaan: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-3/s3-*.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 3.1 Sistem Persamaan Linear dalam Tiga Pemboleh Ubah
export const L3_1 = {
  minutes: 13,
  cards: [
    { kind: 'hook', title: 'Cabaran: tiga resit kantin',
      html: R`<p>Harga di kantin tidak dipaparkan. Kamu cuma ada tiga resit:</p>
        <div class="lx-machine"><span>nasi + air = RM5.00</span><span>nasi + kuih = RM4.50</span><span>air + kuih = RM2.50</span></div>`,
      ask: { q: R`Berapakah harga sepinggan nasi (RM)?`, kind: 'num', answer: 3.5,
        wrong: [{ value: 6, feedback: R`RM6 ialah harga nasi + air + kuih bersama. Tolak harga air + kuih.` }, { value: 12, feedback: R`RM12 ialah jumlah ketiga-tiga resit, dan setiap barang dikira <b>dua kali</b> di situ.` }, { value: 5, feedback: R`RM5 ialah nasi <b>bersama</b> air. Air pun ada harganya.` }],
        hint: R`Tambah ketiga-tiga resit: setiap barang muncul dua kali.`,
        right: R`Betul. \(2(n + a + k) = 12\), jadi \(n + a + k = 6\) dan \(n = 6 - 2.50 = 3.50\). Tiga nilai tidak diketahui memerlukan <b>tiga persamaan</b>.` } },

    { kind: 'learn', title: 'Sistem tiga pemboleh ubah', concept: 'Apakah sistem tiga pemboleh ubah?',
      ask: { q: R`Yang manakah persamaan <b>linear</b> dalam tiga pemboleh ubah?`, kind: 'mcq', options: [
        { t: R`\(3x - y + 4z = 7\)`, ok: true, why: R`Betul. Setiap pemboleh ubah berkuasa 1, tiada hasil darab antara pemboleh ubah.` },
        { t: R`\(xy + z = 5\)`, why: R`\(xy\) ialah hasil darab dua pemboleh ubah, jadi persamaan itu tak linear.` },
        { t: R`\(x^2 + y + z = 1\)`, why: R`\(x^2\) menjadikannya tak linear.` },
        { t: R`\(\tfrac{2}{x} + y - z = 0\)`, why: R`\(\tfrac{2}{x}\) ialah \(2x^{-1}\), tak linear.` }] } },

    { kind: 'learn', title: 'Semak satu penyelesaian', visual: 'Potong satah pada ketinggian z = k',
      lead: R`<p>Penyelesaian mesti memenuhi <b>ketiga-tiga</b> persamaan serentak: titik di mana tiga satah bertemu.</p>`,
      ask: { q: R`Adakah \((2, 1, 0)\) penyelesaian bagi \(x + y + z = 3\), \(x - y + 2z = 1\), \(2x + y - z = 4\)?`, kind: 'mcq', options: [
        { t: 'Bukan, persamaan ketiga tidak dipenuhi', ok: true, why: R`Betul. \(3 = 3\) ✓ dan \(1 = 1\) ✓, tetapi \(2(2) + 1 - 0 = 5 \ne 4\).` },
        { t: 'Ya, kerana dua persamaan dipenuhi', why: R`Dua daripada tiga tidak cukup. Titik itu terletak pada dua satah sahaja.` },
        { t: 'Ya, semua dipenuhi', why: R`Semak persamaan ketiga: \(2(2) + 1 - 0 = 5\), bukan 4.` }] } },

    { kind: 'learn', title: 'Hapuskan satu pemboleh ubah', concept: 'Kaedah penghapusan dan penggantian',
      lead: R`<p>Sistem: (1) \(x + y + z = 7\), (2) \(x - y + 2z = 7\), (3) \(2x + y - z = 0\).</p>`,
      ask: { q: R`(1) + (2) menghapuskan \(y\). Hasilnya ialah`, kind: 'mcq', options: [
        { t: R`\(2x + 3z = 14\)`, ok: true, why: R`Betul. \(y - y = 0\), \(z + 2z = 3z\), dan \(7 + 7 = 14\).` },
        { t: R`\(2x + z = 14\)`, why: R`Tambah pekali \(z\): \(1 + 2 = 3\).` },
        { t: R`\(2x + 3z = 0\)`, why: R`Belah kanan juga ditambah: \(7 + 7 = 14\).` },
        { t: R`\(2y + 3z = 14\)`, why: R`\(+y\) dan \(-y\) saling menghapuskan. Yang tinggal ialah \(x + x = 2x\).` }] } },

    { kind: 'learn', title: 'Pasangan kedua',
      lead: R`<p>Guna pasangan <b>berbeza</b> untuk persamaan kedua: (2) + (3) juga menghapuskan \(y\) dan memberi \(3x + z = 7\).</p>`,
      ask: { q: R`Selesaikan \(2x + 3z = 14\) dan \(3x + z = 7\). Cari \(x\).`, kind: 'num', answer: 1,
        wrong: [{ value: 4, feedback: R`4 ialah \(z\). Daripada \(z = 7 - 3x\), cari \(x\) dahulu.` }, { value: -1, feedback: R`\(2x + 3(7 - 3x) = 14 \Rightarrow -7x = -7\). Negatif bahagi negatif memberi positif.` }, { value: 2, feedback: R`2 ialah \(y\), pemboleh ubah yang sudah dihapuskan. Selesaikan dua persamaan dalam \(x\) dan \(z\).` }],
        hint: R`Daripada \(3x + z = 7\): \(z = 7 - 3x\). Gantikan ke dalam \(2x + 3z = 14\).`,
        right: R`Betul. \(x = 1\), \(z = 4\), dan daripada (1) \(y = 7 - 1 - 4 = 2\). Semak (3): \(2 + 2 - 4 = 0\) ✓` } },

    { kind: 'learn', title: 'Tiada penyelesaian', concept: 'Bila tiada penyelesaian',
      ask: { q: R`Semasa penghapusan, kamu mendapat \(0 = 5\) dan pengiraan sudah disemak. Maksudnya`, kind: 'mcq', options: [
        { t: 'Sistem tiada penyelesaian', ok: true, why: R`Betul. Pernyataan palsu bermaksud tiada \((x, y, z)\) yang memenuhi semua persamaan.` },
        { t: R`\(x = 0\)`, why: R`Tiada pemboleh ubah yang tinggal. \(0 = 5\) ialah pernyataan palsu, bukan nilai \(x\).` },
        { t: 'Banyak penyelesaian', why: R`Banyak penyelesaian memberi pernyataan yang sentiasa benar seperti \(0 = 0\).` },
        { t: 'Mesti ada kesilapan, ulang dari awal', why: R`Jika pengiraan sudah disemak dan betul, \(0 = 5\) ialah jawapan yang sah: tiada penyelesaian.` }] } },

    { kind: 'learn', title: 'Memodelkan masalah', concept: 'Memodelkan masalah sebenar',
      ask: { q: R`"Ali ada RM1 lebih daripada Bala." Dengan \(A\) dan \(B\) wang mereka (RM), persamaannya ialah`, kind: 'mcq', options: [
        { t: R`\(A = B + 1\)`, ok: true, why: R`Betul. Tambah RM1 kepada wang Bala untuk mendapat wang Ali.` },
        { t: R`\(B = A + 1\)`, why: R`Itu bermaksud Bala yang ada lebih. Ali yang ada lebih, jadi \(A\) lebih besar.` },
        { t: R`\(A + B = 1\)`, why: R`"Lebih daripada" ialah beza, bukan jumlah.` },
        { t: R`\(A = B - 1\)`, why: R`Itu menjadikan Ali RM1 <b>kurang</b>.` }] } },

    { kind: 'example', title: 'Contoh: selesaikan sistem', example: 1, lead: R`<p>\(z\) mempunyai pekali \(\pm 1\), jadi \(z\) paling mudah dihapuskan.</p>` },

    { kind: 'fade', title: 'Giliran kamu: penggantian', example: 2,
      lead: R`<p>\(x\) sudah ditemui. Cari dua nilai lagi.</p>`,
      ask: { q: R`\(x = 4\), \(x = 2y\) dan \(y + z = 7\). Cari \(z\).`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`\(z = 7 - y\), bukan \(7 - x\). Cari \(y = \tfrac{x}{2}\) dahulu.` }, { value: 2, feedback: R`2 ialah \(y\). Kemudian \(z = 7 - 2\).` }, { value: -1, feedback: R`\(y = \tfrac{4}{2} = 2\), bukan 8. Kemudian \(z = 7 - 2\).` }],
        right: R`Betul. \(y = 2\), \(z = 5\). Semak: \(4 + 2 + 5 = 11\) ✓` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Dua persamaan sudah memberi \(y\) dan \(z\) dalam sebutan \(x\). Gantikan kedua-duanya.</p>`,
      ask: { q: R`Selesaikan \(x + y + z = 10\), \(y = 2x\), \(z = x + 2\). Cari \(x\).`, kind: 'num', answer: 2,
        wrong: [{ value: 2.5, feedback: R`\(x + 2x + (x + 2) = 4x + 2\). Jangan lupa \(+2\): \(4x = 8\).` }, { value: 8, feedback: R`\(4x = 8\), jadi bahagi dengan 4.` }, { value: 4, feedback: R`4 ialah \(y\) (dan \(z\)). Soalan meminta \(x\).` }],
        right: R`Betul. \(4x + 2 = 10 \Rightarrow x = 2\), \(y = 4\), \(z = 4\). Semak: \(2 + 4 + 4 = 10\) ✓` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Untuk penyelesaian unik bagi tiga pemboleh ubah, berapa persamaan bebas diperlukan?`, kind: 'mcq', options: [
        { t: '3', ok: true, why: R`Betul. Satu persamaan bebas bagi setiap nilai yang tidak diketahui.` },
        { t: '2', why: R`Dua satah bertemu pada satu garis, jadi ada banyak titik. Perlu satah ketiga.` },
        { t: '1', why: R`Satu persamaan ialah satu satah, dengan banyak penyelesaian.` },
        { t: '6', why: R`Tiga sudah cukup jika ketiga-tiganya bebas.` }] },
      { q: R`\(x + y + z = 12\), \(x - y = 2\), \(z = 4\). Cari \(x\).`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`3 ialah \(y\). \(x = y + 2\).` }, { value: 8, feedback: R`8 ialah \(x + y\). Gabungkan dengan \(x - y = 2\): \(2x = 10\).` }, { value: 7, feedback: R`\(x + y = 12 - 4 = 8\), bukan 12. Kemudian \(2x = 8 + 2\).` }],
        right: R`Betul. \(x + y = 8\) dan \(x - y = 2\), jadi \(x = 5\), \(y = 3\).` },
      { q: R`Sistem dengan \(x + 2y - z = 3\) dan \(2x + 4y - 2z = 8\)`, kind: 'mcq', options: [
        { t: 'tiada penyelesaian', ok: true, why: R`Betul. Persamaan kedua bermaksud \(x + 2y - z = 4\). Ungkapan yang sama tidak boleh bernilai 3 dan 4.` },
        { t: 'banyak penyelesaian', why: R`Itu jika belah kanan ialah \(2 \times 3 = 6\). Di sini 8, jadi bercanggah.` },
        { t: 'satu penyelesaian', why: R`Belah kiri persamaan kedua ialah tepat 2 kali yang pertama, tetapi belah kanan tidak.` }] },
      { q: R`20 tiket dijual: dewasa RM10, kanak-kanak RM5, warga emas RM6. Jumlah RM144. Tiket kanak-kanak 2 kali tiket warga emas. Berapakah tiket dewasa?`, kind: 'num', answer: 8,
        wrong: [{ value: 4, feedback: R`4 ialah tiket warga emas. Dewasa \(= 20 - 3(4)\).` }, { value: 12, feedback: R`\(d = 20 - k - w = 20 - 3w\). Dengan \(w = 4\): \(20 - 12 = 8\).` }],
        hint: R`\(d + k + w = 20\), \(10d + 5k + 6w = 144\), \(k = 2w\). Gantikan \(k\), kemudian \(d = 20 - 3w\).`,
        right: R`Betul. \(10(20 - 3w) + 16w = 144 \Rightarrow 14w = 56 \Rightarrow w = 4\), \(k = 8\), \(d = 8\). Semak: \(80 + 40 + 24 = 144\) ✓` }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 3.2 Persamaan Serentak: Satu Linear dan Satu Tak Linear
export const L3_2 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: dua nombor rahsia',
      html: R`<p>Dua nombor mempunyai <b>hasil tambah 9</b> dan <b>hasil darab 20</b>.</p><p>Teka dahulu, kemudian semak kedua-dua syarat.</p>`,
      ask: { q: R`Apakah nombor yang lebih besar?`, kind: 'num', answer: 5,
        wrong: [{ value: 4, feedback: R`4 ialah nombor yang lebih kecil (\(4 + 5 = 9\), \(4 \times 5 = 20\)).` }, { value: 4.5, feedback: R`\(4.5 + 4.5 = 9\), tetapi \(4.5 \times 4.5 = 20.25\), bukan 20.` }, { value: 11, feedback: R`\(20 - 9\) bukan caranya. Cari dua nombor yang ditambah memberi 9 <b>dan</b> didarab memberi 20.` }],
        right: R`Betul, 5 dan 4. Syarat pertama, \(x + y = 9\), ialah <b>linear</b>. Syarat kedua, \(xy = 20\), ialah <b>tak linear</b>.` } },

    { kind: 'learn', title: 'Kaedah penggantian', concept: 'Kaedah penggantian',
      ask: { q: R`Selesaikan \(y = x - 1\) dan \(x^2 + y^2 = 25\). Selepas penggantian, persamaan kuadratiknya ialah`, kind: 'mcq', options: [
        { t: R`\(x^2 - x - 12 = 0\)`, ok: true, why: R`Betul. \(x^2 + x^2 - 2x + 1 = 25 \Rightarrow 2x^2 - 2x - 24 = 0\), bahagi dengan 2.` },
        { t: R`\(2x^2 - 24 = 0\)`, why: R`\((x - 1)^2 = x^2 - 2x + 1\), bukan \(x^2 + 1\). Sebutan tengah \(-2x\) hilang.` },
        { t: R`\(x^2 + x - 12 = 0\)`, why: R`Semak tanda sebutan tengah: \((x - 1)^2\) memberi \(-2x\).` },
        { t: R`\(x^2 - x + 13 = 0\)`, why: R`Pindahkan 25 ke kiri: \(1 - 25 = -24\), bukan \(+26\).` }] } },

    { kind: 'learn', title: 'Pasangan yang sepadan',
      lead: R`<p>\(x^2 - x - 12 = (x - 4)(x + 3) = 0\), jadi \(x = 4\) atau \(x = -3\). Cari \(y\) bagi setiap \(x\) dengan persamaan <b>linear</b>.</p>`,
      ask: { q: R`Jika \(x = -3\) dan \(y = x - 1\), cari \(y\).`, kind: 'num', answer: -4,
        wrong: [{ value: 4, feedback: R`\(y = -3 - 1 = -4\). Jika guna \(y^2 = 25 - x^2\), kamu dapat \(\pm 4\), dan \(+4\) bukan penyelesaian.` }, { value: -2, feedback: R`\(-3 - 1 = -4\). Tolak 1 menjadikan nombor negatif lebih kecil.` }, { value: 3, feedback: R`Gantikan \(x = -3\) ke dalam \(y = x - 1\).` }],
        right: R`Betul. Penyelesaian ialah \((4, 3)\) dan \((-3, -4)\). Persamaan linear memberi tepat satu \(y\) bagi setiap \(x\).` } },

    { kind: 'learn', title: 'Pada graf', concept: 'Perwakilan graf', visual: 'Garis dan bulatan',
      ask: { q: R`Selepas penggantian, persamaan kuadratik mempunyai \(b^2 - 4ac < 0\). Garis itu`, kind: 'mcq', options: [
        { t: 'tidak menyentuh lengkung', ok: true, why: R`Betul. Tiada punca nyata bermaksud tiada titik persilangan.` },
        { t: 'menyentuh lengkung di satu titik', why: R`Satu titik sentuhan bermaksud \(b^2 - 4ac = 0\).` },
        { t: 'memotong lengkung di dua titik', why: R`Dua titik memerlukan \(b^2 - 4ac > 0\).` }] } },

    { kind: 'learn', title: 'Tolak jawapan tidak munasabah', concept: 'Menyelesaikan masalah',
      ask: { q: R`Sebuah masalah luas memberi lebar \(= 6\) cm atau lebar \(= -2\) cm. Jawapannya ialah`, kind: 'mcq', options: [
        { t: '6 cm sahaja', ok: true, why: R`Betul. Panjang tidak boleh negatif, jadi \(-2\) ditolak dengan sebab.` },
        { t: '6 cm dan −2 cm', why: R`Kedua-duanya memenuhi persamaan, tetapi lebar mesti positif dalam konteks ini.` },
        { t: '−2 cm sahaja', why: R`Lebar negatif tidak bermakna. Ambil nilai positif.` },
        { t: 'Tiada jawapan', why: R`6 cm munasabah. Hanya \(-2\) yang ditolak.` }] } },

    { kind: 'example', title: 'Contoh: garis dan bulatan', example: 0, lead: R`<p>Persamaan linear sudah dalam bentuk \(y = \ldots\), jadi gantikan terus.</p>` },

    { kind: 'fade', title: 'Giliran kamu: titik persilangan', example: 2,
      lead: R`<p>Nilai \(x\) sudah ditemui. Cari \(y\) yang sepadan.</p>`,
      ask: { q: R`Garis \(y = 2x - 1\), dan \(x = 3\). Cari \(y\).`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`3 ialah \(x\). Gantikan ke dalam \(y = 2x - 1\).` }, { value: 7, feedback: R`\(2(3) - 1 = 6 - 1 = 5\).` }],
        right: R`Betul. Titik \((3, 5)\). Semak pada lengkung: \(9 - 6 + 2 = 5\) ✓` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Samakan kedua-dua \(y\), susun menjadi kuadratik, kemudian guna garis untuk \(y\).</p>`,
      ask: { q: R`Garis \(y = 2x + 1\) memotong lengkung \(y = x^2 + 4x - 2\). Cari koordinat-\(y\) bagi titik dengan \(x\) positif.`, kind: 'num', answer: 3,
        wrong: [{ value: 1, feedback: R`\(x = 1\) betul, tetapi soalan meminta koordinat-\(y\): \(2(1) + 1\).` }, { value: -5, feedback: R`\(-5\) datang daripada \(x = -3\). Soalan meminta titik dengan \(x\) positif.` }, { value: -3, feedback: R`\(-3\) ialah koordinat-\(x\) bagi titik yang satu lagi.` }],
        hint: R`\(x^2 + 4x - 2 = 2x + 1 \Rightarrow x^2 + 2x - 3 = 0\).`,
        right: R`Betul. \((x + 3)(x - 1) = 0\), jadi \(x = 1\) memberi \(y = 3\). Titik satu lagi ialah \((-3, -5)\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Bagi \(x + 2y = 5\) dan \(x^2 + y^2 = 10\), langkah pertama yang paling sesuai ialah`, kind: 'mcq', options: [
        { t: R`\(x = 5 - 2y\)`, ok: true, why: R`Betul. Susun persamaan linear, kemudian gantikan.` },
        { t: R`\(y = \sqrt{10 - x^2}\)`, why: R`Menyusun persamaan tak linear memberi punca kuasa dua dan \(\pm\). Guna persamaan linear.` },
        { t: 'Kuasa duakan persamaan linear', why: R`Itu menambah sebutan \(xy\) dan merumitkan masalah.` },
        { t: 'Tambah kedua-dua persamaan', why: R`Penghapusan tidak berkesan apabila satu persamaan ada \(x^2\) dan yang lain tidak.` }] },
      { q: R`\((5 - x)^2\) sama dengan`, kind: 'mcq', options: [
        { t: R`\(25 - 10x + x^2\)`, ok: true, why: R`Betul. Sebutan tengah \(2 \times 5 \times (-x) = -10x\).` },
        { t: R`\(25 - x^2\)`, why: R`Kuasa dua tidak boleh "diagihkan". \((5 - x)(5 - x)\) ada sebutan tengah.` },
        { t: R`\(25 + x^2\)`, why: R`Sebutan tengah \(-10x\) hilang.` },
        { t: R`\(25 - 5x + x^2\)`, why: R`Sebutan tengah ialah <b>dua kali</b> \(5 \times (-x)\).` }] },
      { q: R`Selesaikan \(y = 3 - x\) dan \(xy = 2\). Beri nilai \(x\) yang lebih besar.`, kind: 'num', answer: 2,
        wrong: [{ value: 1, feedback: R`1 ialah nilai \(x\) yang lebih kecil.` }, { value: 3, feedback: R`\(x(3 - x) = 2 \Rightarrow x^2 - 3x + 2 = 0\). Faktorkan.` }],
        right: R`Betul. \((x - 1)(x - 2) = 0\), jadi \((2, 1)\) dan \((1, 2)\).` },
      { q: R`Beza dua nombor positif ialah 2 dan hasil darabnya 48. Apakah nombor yang lebih besar?`, kind: 'num', answer: 8,
        wrong: [{ value: 6, feedback: R`6 ialah nombor yang lebih kecil. Tambah 2.` }, { value: 24, feedback: R`\(24 \times 2 = 48\), tetapi bezanya 22, bukan 2.` }, { value: 7, feedback: R`\(7 \times 5 = 35\). Cuba \(y(y + 2) = 48\).` }],
        hint: R`\(x = y + 2\), jadi \(y(y + 2) = 48 \Rightarrow y^2 + 2y - 48 = 0\).`,
        right: R`Betul. \((y + 8)(y - 6) = 0\), \(y = 6\) (positif), jadi nombor-nombornya 8 dan 6.` }] },

    { kind: 'done', title: 'Selesai' },
  ],
};
