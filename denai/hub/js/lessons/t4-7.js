// Bab 7 Geometri Koordinat: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-7/s7.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 7.1 Pembahagi Tembereng Garis
export const L7_1 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: di mana injap?',
      html: R`<p>Paip lurus menghubungkan tangki \(A(2, 1)\) ke tangki \(B(11, 7)\). Injap \(C\) dipasang <b>dua pertiga</b> daripada jalan dari \(A\) ke \(B\).</p>`,
      ask: { q: R`Cari koordinat-\(x\) bagi \(C\).`, kind: 'num', answer: 8,
        wrong: [{ value: 5, feedback: R`5 ialah satu pertiga daripada jalan. Dua pertiga: \(2 + \tfrac23(9)\).` }, { value: 6.5, feedback: R`6.5 ialah titik tengah. Injap berada dua pertiga dari \(A\), lebih dekat ke \(B\).` }, { value: 6, feedback: R`6 ialah dua pertiga daripada <b>perubahan</b> \(x\). Tambah kedudukan permulaan \(x = 2\).` }],
        hint: R`Perubahan \(x\) dari \(A\) ke \(B\) ialah 9. Bergerak dua pertiga daripadanya.`,
        right: R`Betul. \(2 + 6 = 8\). Begitu juga \(y = 1 + \tfrac23(6) = 5\), jadi \(C(8, 5)\). Bab ini memberi rumus untuk sebarang nisbah.` } },

    { kind: 'learn', title: 'Nisbah dan kedudukan', concept: 'Nisbah dan kedudukan titik',
      ask: { q: R`\(P\) membahagi \(AB\) dengan nisbah \(AP : PB = 1 : 3\). Di manakah \(P\)?`, kind: 'mcq', options: [
        { t: R`\(\tfrac14\) daripada jalan dari \(A\)`, ok: true, why: R`Betul. \(\tfrac{m}{m+n} = \tfrac{1}{1+3} = \tfrac14\).` },
        { t: R`\(\tfrac13\) daripada jalan dari \(A\)`, why: R`Bahagikan dengan jumlah bahagian \(m + n = 4\), bukan dengan 3.` },
        { t: R`lebih dekat kepada \(B\)`, why: R`\(m = 1\) lebih kecil daripada \(n = 3\), jadi \(P\) lebih dekat kepada \(A\).` },
        { t: R`di tengah-tengah \(AB\)`, why: R`Titik tengah ialah nisbah \(1 : 1\).` }] } },

    { kind: 'learn', title: 'Rumus pembahagi', concept: 'Rumus pembahagi tembereng garis', visual: 'Ubah nisbah, lihat titik bergerak',
      ask: { q: R`\(P\) membahagi \(A(1, -3)\) ke \(B(9, 5)\) dengan nisbah \(1 : 3\). Cari koordinat-\(x\) bagi \(P\).`, kind: 'num', answer: 3,
        wrong: [{ value: 7, feedback: R`Pemberat tertukar. \(n = 3\) mendarab \(x_1\): \(\tfrac{3(1) + 1(9)}{4}\).` }, { value: 5, feedback: R`5 ialah titik tengah, untuk nisbah \(1 : 1\).` }, { value: 2.5, feedback: R`Bahagi dengan \(m + n = 4\): \(\tfrac{3 + 9}{4}\).` }],
        right: R`Betul. \(x = \tfrac{3 + 9}{4} = 3\) dan \(y = \tfrac{3(-3) + 5}{4} = -1\), jadi \(P(3, -1)\).` } },

    { kind: 'learn', title: 'Titik tengah',
      lead: R`<p>Apabila \(m = n\), rumus menjadi titik tengah: purata koordinat-\(x\) dan purata koordinat-\(y\).</p>`,
      ask: { q: R`Cari koordinat-\(y\) titik tengah \((-4, 7)\) dan \((6, -1)\).`, kind: 'num', answer: 3,
        wrong: [{ value: 4, feedback: R`Itu \(\tfrac{7 - (-1)}{2}\). Titik tengah menggunakan <b>tambah</b>: \(\tfrac{7 + (-1)}{2}\).` }, { value: 6, feedback: R`Bahagi dengan 2: \(\tfrac{6}{2}\).` }, { value: 1, feedback: R`1 ialah koordinat-\(x\), \(\tfrac{-4 + 6}{2}\).` }],
        right: R`Betul. Titik tengah \((1, 3)\).` } },

    { kind: 'learn', title: 'Rumus secara terbalik', concept: 'Masalah pembahagi tembereng',
      ask: { q: R`\(P(5, 2)\) membahagi \(A(1, -2)\) ke \(B\) dengan nisbah \(AP : PB = 2 : 1\). Cari koordinat-\(x\) bagi \(B\).`, kind: 'num', answer: 7,
        wrong: [{ value: 13, feedback: R`Pemberat tertukar. \(\tfrac{1(1) + 2x_2}{3} = 5\), jadi \(2x_2 = 14\).` }, { value: 9, feedback: R`9 menjadikan \(P\) titik tengah. Nisbahnya \(2 : 1\).` }, { value: 14, feedback: R`14 ialah \(2x_2\). Bahagi dengan 2.` }],
        right: R`Betul. \(2x_2 = 15 - 1 = 14\), jadi \(x_2 = 7\). Begitu juga \(y_2 = 4\): \(B(7, 4)\).` } },

    { kind: 'example', title: 'Contoh: injap pada paip', example: 4, lead: R`<p>Kenal pasti \(A\), \(B\) dan nisbah \(m : n = AC : CB\) sebelum menggantikan.</p>` },

    { kind: 'fade', title: 'Giliran kamu: cari nisbah', example: 3,
      lead: R`<p>Pecahan jalan sudah dikira. Tukarkan kepada nisbah.</p>`,
      ask: { q: R`\(P\) berada \(\tfrac34\) daripada jalan dari \(A\). Jika \(AP : PB = k : 1\), cari \(k\).`, kind: 'num', answer: 3,
        wrong: [{ value: 0.75, feedback: R`0.75 ialah pecahan jalan, \(\tfrac{AP}{AB}\). Nisbah membandingkan \(AP\) dengan \(PB\): \(\tfrac34 : \tfrac14\).` }, { value: 4, feedback: R`4 ialah jumlah bahagian. \(AP\) ialah 3 bahagian, \(PB\) ialah 1 bahagian.` }],
        right: R`Betul. \(\tfrac34 : \tfrac14 = 3 : 1\).` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>\(P = \left(\tfrac{nx_1 + mx_2}{m + n}, \tfrac{ny_1 + my_2}{m + n}\right)\).</p>`,
      ask: { q: R`\(P\) membahagi \(A(-1, 4)\) ke \(B(8, -2)\) dengan nisbah \(2 : 1\). Cari koordinat-\(x\) bagi \(P\).`, kind: 'num', answer: 5,
        wrong: [{ value: 2, feedback: R`Pemberat tertukar: \(\tfrac{1(-1) + 2(8)}{3}\).` }, { value: 3.5, feedback: R`3.5 ialah titik tengah.` }, { value: 15, feedback: R`Bahagi dengan \(m + n = 3\).` }],
        right: R`Betul. \(x = \tfrac{15}{3} = 5\), dan \(y = \tfrac{4 - 4}{3} = 0\): \(P(5, 0)\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(AP : PB = 5 : 2\). Titik \(P\)`, kind: 'mcq', options: [
        { t: R`lebih dekat kepada \(B\)`, ok: true, why: R`Betul. \(m > n\), jadi \(P\) berada \(\tfrac57\) daripada jalan, melepasi titik tengah.` },
        { t: R`lebih dekat kepada \(A\)`, why: R`\(AP\) lebih panjang daripada \(PB\), jadi \(P\) jauh dari \(A\).` },
        { t: R`di luar tembereng \(AB\)`, why: R`Bagi \(m, n\) positif, \(P\) sentiasa di antara \(A\) dan \(B\).` }] },
      { q: R`Cari koordinat-\(x\) titik tengah \((2, 9)\) dan \((8, -3)\).`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`Itu \(\tfrac{8 - 2}{2}\). Tambah koordinat: \(\tfrac{2 + 8}{2}\).` }, { value: 10, feedback: R`Bahagi dengan 2.` }],
        right: R`Betul. \(\tfrac{10}{2} = 5\).` },
      { q: R`Bagi \(AP : PB = m : n\), koordinat-\(x\) bagi \(P\) ialah`, kind: 'mcq', options: [
        { t: R`\(\dfrac{nx_1 + mx_2}{m + n}\)`, ok: true, why: R`Betul. "Silang": \(n\) mendarab \(x_1\).` },
        { t: R`\(\dfrac{mx_1 + nx_2}{m + n}\)`, why: R`Semak: jika \(m\) besar, \(P\) dekat \(B\), jadi \(m\) mesti mendarab \(x_2\).` },
        { t: R`\(\dfrac{x_1 + x_2}{m + n}\)`, why: R`Koordinat mesti diberi pemberat \(n\) dan \(m\).` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 7.2 Garis Lurus Selari dan Garis Lurus Serenjang
export const L7_2 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: jalan pintas',
      html: R`<p>Sebuah rumah terletak berhampiran jalan raya yang lurus. Pemilik mahu membina laluan <b>paling pendek</b> dari rumah ke jalan.</p>`,
      ask: { q: R`Laluan terpendek itu`, kind: 'mcq', options: [
        { t: 'bertemu jalan pada sudut tegak (90°)', ok: true, why: R`Betul. Laluan serenjang adalah yang paling pendek; laluan condong ialah hipotenus, yang lebih panjang. Untuk menulis persamaannya, kita perlu kaitan kecerunan garis serenjang.` },
        { t: 'bertemu jalan pada 45°', why: R`Laluan condong membentuk hipotenus segi tiga bersudut tegak, lebih panjang daripada sisi tegak.` },
        { t: 'selari dengan jalan', why: R`Laluan selari tidak akan bertemu jalan langsung.` }] } },

    { kind: 'learn', title: 'Kecerunan dan sudut', concept: 'Kecerunan, sudut, garis selari dan serenjang',
      ask: { q: R`Garis membuat sudut \(45^\circ\) dengan arah positif paksi-\(x\). Cari kecerunannya.`, kind: 'num', answer: 1,
        wrong: [{ value: 45, feedback: R`Kecerunan ialah \(\tan\theta\), bukan sudut itu sendiri.` }, { value: 0.707, feedback: R`Itu \(\sin 45^\circ\). Guna \(\tan\): naik ÷ ke kanan.` }],
        right: R`Betul. \(\tan 45^\circ = 1\): naik 1 bagi setiap 1 ke kanan.` } },

    { kind: 'learn', title: 'Kecerunan serenjang', visual: 'Putar garis, lihat kecerunan serenjang',
      lead: R`<p>Garis serenjang: \(m_1 m_2 = -1\), jadi \(m_2 = -\tfrac{1}{m_1}\) (salingan negatif).</p>`,
      ask: { q: R`Cari kecerunan garis yang serenjang dengan garis berkecerunan 4.`, kind: 'num', answer: -0.25,
        wrong: [{ value: -4, feedback: R`Tukar tanda <b>dan</b> ambil salingan: \(-\tfrac14\).` }, { value: 0.25, feedback: R`Salingan betul, tetapi tanda mesti bertukar: \(-\tfrac14\).` }, { value: 4, feedback: R`Kecerunan sama bermaksud selari, bukan serenjang.` }],
        right: R`Betul. \(4 \times (-\tfrac14) = -1\).` } },

    { kind: 'learn', title: 'Kecerunan selari',
      lead: R`<p>Tulis semula dalam bentuk \(y = mx + c\) dahulu, kemudian baca \(m\).</p>`,
      ask: { q: R`Cari kecerunan garis yang selari dengan \(3y = 12x - 7\).`, kind: 'num', answer: 4,
        wrong: [{ value: 12, feedback: R`Bahagi kedua-dua belah dengan 3 dahulu: \(y = 4x - \tfrac73\).` }, { value: -0.25, feedback: R`Itu kecerunan serenjang. Garis selari mempunyai kecerunan yang <b>sama</b>.` }],
        right: R`Betul. \(y = 4x - \tfrac73\), jadi \(m = 4\).` } },

    { kind: 'learn', title: 'Persamaan garis', concept: 'Persamaan garis selari dan serenjang',
      ask: { q: R`Garis melalui \((4, 1)\) dan serenjang dengan \(y = 2x + 3\) ialah \(y = mx + c\). Cari \(c\).`, kind: 'num', answer: 3,
        wrong: [{ value: -7, feedback: R`Itu garis selari (\(m = 2\)). Serenjang memerlukan \(m = -\tfrac12\).` }, { value: 9, feedback: R`\(m = -2\) bukan serenjang dengan 2: \(2 \times (-2) \ne -1\). Guna \(-\tfrac12\).` }, { value: -1, feedback: R`\(y - 1 = -\tfrac12(x - 4)\): \(-\tfrac12 \times (-4) = +2\), jadi \(c = 1 + 2\).` }],
        right: R`Betul. \(y - 1 = -\tfrac12(x - 4) \Rightarrow y = -\tfrac12x + 3\).` } },

    { kind: 'example', title: 'Contoh: pembahagi dua sama serenjang', example: 3, lead: R`<p>Dua bahan: titik tengah \(AB\) dan kecerunan serenjang kepada \(AB\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: semak serenjang', example: 1,
      lead: R`<p>Kedua-dua kecerunan sudah ditemui. Lengkapkan semakan.</p>`,
      ask: { q: R`Kira \(m_1 \times m_2 = 2 \times \left(-\tfrac12\right)\).`, kind: 'num', answer: -1,
        wrong: [{ value: 1.5, feedback: R`Itu hasil tambah. Syaratnya ialah hasil <b>darab</b>.` }, { value: 1, feedback: R`Positif darab negatif memberi negatif.` }],
        right: R`Betul. Hasil darab \(-1\), jadi kedua-dua garis serenjang.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Cari titik tengah dan kecerunan serenjang, kemudian guna \(y - y_1 = m(x - x_1)\).</p>`,
      ask: { q: R`Pembahagi dua sama serenjang bagi \(A(2, 1)\) dan \(B(6, 5)\) ialah \(y = mx + c\). Cari \(c\).`, kind: 'num', answer: 7,
        wrong: [{ value: -1, feedback: R`Itu garis \(AB\) sendiri (\(m = 1\)). Pembahagi dua sama serenjang mempunyai \(m = -1\).` }, { value: 3, feedback: R`3 ialah koordinat-\(y\) titik tengah. Teruskan: \(y - 3 = -(x - 4)\).` }],
        right: R`Betul. Titik tengah \((4, 3)\), \(m_{AB} = 1\), jadi \(m = -1\): \(y = -x + 7\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Garis \(y = 3x + 1\) dan \(6x - 2y = 5\)`, kind: 'mcq', options: [
        { t: 'selari', ok: true, why: R`Betul. \(6x - 2y = 5 \Rightarrow y = 3x - 2.5\): kecerunan sama, 3.` },
        { t: 'serenjang', why: R`\(3 \times 3 = 9 \ne -1\).` },
        { t: 'bukan selari dan bukan serenjang', why: R`Tulis semula garis kedua: \(y = 3x - 2.5\). Kecerunannya juga 3.` }] },
      { q: R`Cari kecerunan garis yang serenjang dengan \(y = -\tfrac23x + 1\).`, kind: 'num', answer: 1.5,
        wrong: [{ value: -1.5, feedback: R`Salingan betul, tetapi tanda mesti bertukar: negatif menjadi positif.` }, { value: 0.6667, feedback: R`Ambil salingan juga: \(\tfrac32\).` }],
        right: R`Betul. \(-\tfrac23 \times \tfrac32 = -1\).` },
      { q: R`Syarat \(m_1 m_2 = -1\) tidak boleh digunakan apabila`, kind: 'mcq', options: [
        { t: 'salah satu garis mencancang', ok: true, why: R`Betul. Garis mencancang tiada kecerunan. Garis mencancang dan mengufuk tetap serenjang.` },
        { t: 'salah satu kecerunan negatif', why: R`Garis serenjang biasanya ada satu kecerunan negatif. Syarat itu masih terpakai.` },
        { t: 'garis tidak melalui asalan', why: R`Pintasan tidak mempengaruhi kecerunan.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 7.3 Luas Poligon
export const L7_3 = {
  minutes: 13,
  cards: [
    { kind: 'hook', title: 'Cabaran: luas tanah',
      html: R`<p>Sebidang tanah segi tiga mempunyai bucu \((0, 0)\), \((6, 0)\) dan \((0, 4)\) (unit: meter).</p>`,
      ask: { q: R`Cari luasnya (m²).`, kind: 'num', answer: 12,
        wrong: [{ value: 24, feedback: R`Luas segi tiga ialah <b>separuh</b> tapak × tinggi.` }, { value: 10, feedback: R`Darab tapak dan tinggi, bukan tambah: \(\tfrac12 \times 6 \times 4\).` }],
        right: R`Betul. 12 m². Mudah kerana ada sudut tegak di asalan. Bagaimana pula dengan segi tiga condong? Rumus luas poligon menjawabnya.` } },

    { kind: 'learn', title: 'Dari mana rumusnya', concept: 'Menerbitkan rumus luas segi tiga',
      ask: { q: R`Kenapa rumus luas mempunyai tanda nilai mutlak?`, kind: 'mcq', options: [
        { t: 'Susunan bucu mengikut arah jam memberi nilai negatif', ok: true, why: R`Betul. Nilai mutlak memastikan luas sentiasa positif.` },
        { t: 'Koordinat mungkin negatif', why: R`Koordinat negatif dikendalikan oleh rumus. Tanda luas bergantung pada arah susunan bucu.` },
        { t: 'Untuk membundarkan jawapan', why: R`Nilai mutlak tidak membundarkan; ia membuang tanda negatif.` }] } },

    { kind: 'learn', title: 'Shoelace', concept: 'Algoritma shoelace dan kaedah kotak',
      ask: { q: R`Cari luas segi tiga \((1, 1)\), \((7, 3)\), \((3, 6)\).`, kind: 'num', answer: 13,
        wrong: [{ value: 26, feedback: R`\(48 - 22 = 26\). Bahagi dengan 2.` }, { value: 35, feedback: R`Tolak jumlah "ke atas", bukan tambah: \(\tfrac12|48 - 22|\).` }],
        hint: R`Ke bawah: \(1(3) + 7(6) + 3(1)\). Ke atas: \(7(1) + 3(3) + 1(6)\).`,
        right: R`Betul. \(\tfrac12|48 - 22| = 13\) unit².` } },

    { kind: 'learn', title: 'Luas sifar', visual: 'Gerakkan bucu C',
      lead: R`<p>Jika luas segi tiga ialah 0, ketiga-tiga titik terletak pada satu garis lurus (segaris).</p>`,
      ask: { q: R`\(A(0, 0)\), \(B(5, 1)\) dan \(C(10, k)\) segaris. Cari \(k\).`, kind: 'num', answer: 2,
        wrong: [{ value: 1, feedback: R`\(C\) dua kali lebih jauh ke kanan daripada \(B\), jadi naik dua kali lebih tinggi.` }, { value: 10, feedback: R`Shoelace: \(5k - 10 = 0\), jadi \(k = 2\).` }],
        right: R`Betul. Luas \(= \tfrac12|5k - 10| = 0 \Rightarrow k = 2\).` } },

    { kind: 'learn', title: 'Sisi empat', concept: 'Sisi empat dan poligon',
      ask: { q: R`Cari luas sisi empat \((0, 0)\), \((5, 0)\), \((6, 4)\), \((1, 3)\).`, kind: 'num', answer: 17,
        wrong: [{ value: 34, feedback: R`Bahagi dengan 2.` }, { value: 21, feedback: R`Tolak, bukan tambah: \(\tfrac12|38 - 4|\).` }, { value: 19, feedback: R`Jumlah "ke atas" ialah 4 (\(1 \times 4\)). \(\tfrac12|38 - 4|\).` }],
        hint: R`Ke bawah: \(0 + 5(4) + 6(3) + 1(0)\). Ke atas: \(5(0) + 6(0) + 1(4) + 0(3)\).`,
        right: R`Betul. \(\tfrac12|38 - 4| = 17\) unit².` } },

    { kind: 'example', title: 'Contoh: sisi empat', example: 3, lead: R`<p>Bucu disusun mengikut urutan di sekeliling bentuk, dan bucu pertama diulang di hujung.</p>` },

    { kind: 'fade', title: 'Giliran kamu: pilih nilai', example: 5,
      lead: R`<p>Persamaan nilai mutlak sudah memberi dua nilai. Pilih yang sesuai dengan syarat.</p>`,
      ask: { q: R`\(k = 4\) atau \(k = -3\). Nilai positif \(k\)?`, kind: 'num', answer: 4,
        wrong: [{ value: -3, feedback: R`\(-3\) negatif. Soalan meminta nilai positif.` }],
        right: R`Betul. \(k = 4\). Kedua-dua nilai memberi luas 7, dan syarat soalan memilih satu.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Bina \(\tfrac12|\ldots| = \text{luas}\), kemudian selesaikan dua kes.</p>`,
      ask: { q: R`Luas segi tiga \((0, 0)\), \((6, 2)\), \((k, 4)\) ialah 10 unit². Cari \(k\) jika \(k < 10\).`, kind: 'num', answer: 2,
        wrong: [{ value: 22, feedback: R`22 ialah penyelesaian kes kedua, tetapi syarat \(k < 10\).` }, { value: 12, feedback: R`\(k = 12\) memberi luas 0 (segaris). Selesaikan \(|24 - 2k| = 20\).` }, { value: 7, feedback: R`\(24 - 2k = 10\) terlupa \(\tfrac12\): \(\tfrac12|24 - 2k| = 10\) bermaksud \(|24 - 2k| = 20\).` }],
        right: R`Betul. \(24 - 2k = \pm 20\) memberi \(k = 2\) atau \(k = 22\); syarat memilih \(k = 2\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Cari luas segi tiga \((-1, 0)\), \((3, 0)\), \((1, 5)\).`, kind: 'num', answer: 10,
        wrong: [{ value: 20, feedback: R`Bahagi dengan 2: tapak 4, tinggi 5, luas \(\tfrac12(4)(5)\).` }, { value: 7.5, feedback: R`Tapak dari \(-1\) ke \(3\) ialah 4, bukan 3.` }],
        right: R`Betul. Shoelace atau \(\tfrac12 \times 4 \times 5 = 10\).` },
      { q: R`Dalam susunan shoelace bagi segi tiga, bucu pertama`, kind: 'mcq', options: [
        { t: 'ditulis semula di hujung', ok: true, why: R`Betul. Ini menutup kitaran supaya setiap sisi didarab.` },
        { t: 'ditulis sekali sahaja', why: R`Tanpa mengulang, hasil darab sisi terakhir (bucu 3 ke bucu 1) tertinggal.` },
        { t: 'mesti titik paling kiri', why: R`Sebarang bucu boleh menjadi permulaan, asalkan urutan diikut.` }] },
      { q: R`Bucu sisi empat ditulis dalam urutan bersilang (bukan mengikut sempadan). Maka`, kind: 'mcq', options: [
        { t: 'luas yang dikira salah', ok: true, why: R`Betul. Shoelace memerlukan bucu disusun mengikut urutan di sekeliling bentuk.` },
        { t: 'luas tetap betul', why: R`Susunan bersilang menghasilkan bentuk lain (simpul), jadi luasnya berbeza.` },
        { t: 'hanya tanda jawapan berubah', why: R`Membalikkan arah hanya menukar tanda. Susunan bersilang menukar nilai.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 7.4 Persamaan Lokus
export const L7_4 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: kambing ditambat',
      html: R`<p>Seekor kambing ditambat pada pancang dengan tali 4 m. Ia berjalan ke mana-mana dengan tali sentiasa tegang.</p>`,
      ask: { q: R`Laluan kambing itu membentuk`, kind: 'mcq', options: [
        { t: 'bulatan berpusat di pancang', ok: true, why: R`Betul. Setiap titik pada laluan berjarak tepat 4 m dari pancang. Laluan titik yang memenuhi syarat dipanggil <b>lokus</b>.` },
        { t: 'garis lurus', why: R`Jarak dari satu titik tetap kekal 4 m ke semua arah, jadi laluannya melengkung.` },
        { t: 'segi empat sama bersisi 4 m', why: R`Bucu segi empat sama lebih jauh daripada 4 m dari pusat.` }] } },

    { kind: 'learn', title: 'Jarak malar', concept: 'Lokus jarak malar dan nisbah jarak malar',
      ask: { q: R`Lokus titik berjarak 5 unit dari \((2, -1)\) ialah \(x^2 + y^2 - 4x + 2y + c = 0\). Cari \(c\).`, kind: 'num', answer: -20,
        wrong: [{ value: 20, feedback: R`\(4 + 1 - 25 = -20\): tanda negatif.` }, { value: 30, feedback: R`Pindahkan \(r^2\) ke kiri: \(4 + 1 - 25\), bukan \(+ 25\).` }, { value: -25, feedback: R`Kembangan \((x - 2)^2\) dan \((y + 1)^2\) memberi \(+4\) dan \(+1\). \(4 + 1 - 25\).` }],
        right: R`Betul. \((x - 2)^2 + (y + 1)^2 = 25 \Rightarrow x^2 + y^2 - 4x + 2y - 20 = 0\).` } },

    { kind: 'learn', title: 'Bentuk lokus nisbah', visual: 'Kesan nisbah terhadap bentuk lokus',
      ask: { q: R`Lokus titik \(P\) dengan \(PA = PB\) ialah`, kind: 'mcq', options: [
        { t: R`pembahagi dua sama serenjang \(AB\)`, ok: true, why: R`Betul. Nisbah \(1 : 1\) memberi garis lurus.` },
        { t: R`bulatan berdiameter \(AB\)`, why: R`Bulatan muncul bagi nisbah selain \(1 : 1\).` },
        { t: R`titik tengah \(AB\) sahaja`, why: R`Titik tengah memang memenuhi syarat, tetapi banyak titik lain juga, di sepanjang satu garis.` },
        { t: R`garis \(AB\)`, why: R`Kebanyakan titik pada garis \(AB\) tidak sama jarak dari \(A\) dan \(B\).` }] } },

    { kind: 'learn', title: 'Sama jarak',
      lead: R`<p>Tulis \(PA^2 = PB^2\), kembangkan, dan sebutan \(x^2\), \(y^2\) terbatal.</p>`,
      ask: { q: R`Lokus titik yang sama jarak dari \(A(2, 0)\) dan \(B(8, 0)\) ialah \(x = k\). Cari \(k\).`, kind: 'num', answer: 5,
        wrong: [{ value: 6, feedback: R`6 ialah jarak \(AB\). Lokusnya melalui titik tengah.` }, { value: 10, feedback: R`Bahagi dengan 2: titik tengah \(\tfrac{2 + 8}{2}\).` }],
        right: R`Betul. \((x - 2)^2 = (x - 8)^2 \Rightarrow 12x = 60 \Rightarrow x = 5\).` } },

    { kind: 'learn', title: 'Kuasaduakan nisbah',
      lead: R`<p>Untuk syarat nisbah, kuasaduakan kedua-dua belah untuk membuang punca kuasa dua.</p>`,
      ask: { q: R`\(PA = 3PB\). Selepas dikuasaduakan`, kind: 'mcq', options: [
        { t: R`\(PA^2 = 9PB^2\)`, ok: true, why: R`Betul. \((3PB)^2 = 9PB^2\).` },
        { t: R`\(PA^2 = 3PB^2\)`, why: R`Pekali 3 juga dikuasaduakan: \(3^2 = 9\).` },
        { t: R`\(PA^2 = 6PB^2\)`, why: R`\(3^2 = 9\), bukan \(3 \times 2\).` }] } },

    { kind: 'example', title: 'Contoh: nisbah 2 : 1', example: 2, lead: R`<p>Kuasaduakan, kembangkan, kumpul sebutan, kemudian bahagi dengan pekali \(x^2\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: kembangkan', example: 0,
      lead: R`<p>Persamaan bentuk pusat sudah ditulis. Kembangkan.</p>`,
      ask: { q: R`\((x - 1)^2 + (y - 2)^2 = 9\) menjadi \(x^2 + y^2 - 2x - 4y + c = 0\). Cari \(c\).`, kind: 'num', answer: -4,
        wrong: [{ value: 14, feedback: R`Pindahkan 9 ke kiri dengan menolak: \(1 + 4 - 9\).` }, { value: 4, feedback: R`\(1 + 4 - 9 = -4\): tanda negatif.` }],
        right: R`Betul. \(1 + 4 - 9 = -4\).` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>\(PA : PB = 2 : 1 \Rightarrow PA^2 = 4PB^2\).</p>`,
      ask: { q: R`\(A(0, 0)\), \(B(6, 0)\). Lokus \(P\) dengan \(PA : PB = 2 : 1\) ialah \(x^2 + y^2 - 16x + c = 0\). Cari \(c\).`, kind: 'num', answer: 48,
        wrong: [{ value: 144, feedback: R`\(3x^2 + 3y^2 - 48x + 144 = 0\). Bahagi semua sebutan dengan 3.` }, { value: 72, feedback: R`Itu daripada \(PA^2 = 2PB^2\). Kuasaduakan nisbah: \(PA^2 = 4PB^2\).` }, { value: 36, feedback: R`\(4(x - 6)^2\) memberi \(4 \times 36 = 144\); kemudian bahagi dengan 3.` }],
        right: R`Betul. \(x^2 + y^2 = 4(x^2 - 12x + 36 + y^2) \Rightarrow 3x^2 + 3y^2 - 48x + 144 = 0 \Rightarrow x^2 + y^2 - 16x + 48 = 0\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Titik \((k, 3)\) dengan \(k > 0\) terletak pada lokus \(x^2 + y^2 = 25\). Cari \(k\).`, kind: 'num', answer: 4,
        wrong: [{ value: 16, feedback: R`\(k^2 = 16\), jadi \(k = 4\).` }, { value: -4, feedback: R`Syarat \(k > 0\).` }, { value: 22, feedback: R`\(3^2 = 9\), bukan \(3\): \(k^2 = 25 - 9\).` }],
        right: R`Betul. \(k^2 + 9 = 25 \Rightarrow k = 4\).` },
      { q: R`\(\sqrt{(x - 1)^2 + y^2} = 3\). Langkah pertama yang betul ialah`, kind: 'mcq', options: [
        { t: R`kuasaduakan: \((x - 1)^2 + y^2 = 9\)`, ok: true, why: R`Betul. Kuasaduakan kedua-dua belah membuang punca.` },
        { t: R`tulis \(x - 1 + y = 3\)`, why: R`\(\sqrt{a^2 + b^2} \ne a + b\). Kuasaduakan dahulu.` },
        { t: R`tulis \((x - 1)^2 + y^2 = 3\)`, why: R`Belah kanan juga dikuasaduakan: \(3^2 = 9\).` }] },
      { q: R`Lokus titik \(P\) dengan \(PA : PB = 3 : 1\) ialah`, kind: 'mcq', options: [
        { t: 'bulatan', ok: true, why: R`Betul. Nisbah selain \(1 : 1\) memberi bulatan.` },
        { t: 'garis lurus', why: R`Garis lurus hanya untuk nisbah \(1 : 1\).` },
        { t: 'dua garis selari', why: R`Selepas dikuasaduakan, sebutan \(x^2\) dan \(y^2\) kekal dengan pekali sama: persamaan bulatan.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};
