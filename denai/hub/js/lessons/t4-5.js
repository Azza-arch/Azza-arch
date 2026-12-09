// Bab 5 Janjang: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-5/s5-*.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 5.1 Janjang Aritmetik
export const L5_1 = {
  minutes: 13,
  cards: [
    { kind: 'hook', title: 'Cabaran: menara cawan',
      html: R`<p>Sebuah menara cawan kertas: baris paling bawah ada <b>15 cawan</b>, dan setiap baris di atasnya ada <b>2 cawan kurang</b>.</p>
        <div class="lx-machine"><span>baris 1 → 15</span><span>baris 2 → 13</span><span>baris 3 → 11</span><span>baris 6 → ?</span></div>`,
      ask: { q: R`Berapakah cawan di baris ke-6?`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`Itu baris ke-7. Dari baris 1 ke baris 6, kamu tolak 2 sebanyak <b>5</b> kali, bukan 6.` }, { value: 27, feedback: R`Setiap baris ada 2 cawan <b>kurang</b>, jadi bilangan menurun.` }, { value: 9, feedback: R`9 ialah baris ke-4. Teruskan dua baris lagi.` }],
        hint: R`Baris 1 belum ditolak apa-apa. Baris 6 sudah ditolak 2 sebanyak \(6 - 1\) kali.`,
        right: R`Betul. \(15 + (6 - 1)(-2) = 5\). Jujukan yang bertambah atau berkurang dengan nombor yang sama setiap kali ialah <b>janjang aritmetik</b>.` } },

    { kind: 'learn', title: 'Kenal pasti JA', concept: 'Mengenal pasti janjang aritmetik',
      ask: { q: R`Yang manakah janjang aritmetik?`, kind: 'mcq', options: [
        { t: '4, 9, 14, 19, …', ok: true, why: R`Betul. Beza \(9 - 4 = 14 - 9 = 19 - 14 = 5\), sama setiap kali.` },
        { t: '1, 4, 9, 16, …', why: R`Beza 3, 5, 7 tidak sama. Ini nombor kuasa dua.` },
        { t: '3, 6, 12, 24, …', why: R`Beza 3, 6, 12 tidak sama. Setiap sebutan <b>didarab</b> dengan 2 (itu janjang geometri, subtopik 5.2).` },
        { t: '10, 7, 5, 4, …', why: R`Beza \(-3, -2, -1\) tidak sama. Menurun sahaja tidak cukup; bezanya mesti tetap.` }] } },

    { kind: 'learn', title: 'Sebutan ke-n', concept: 'Rumus sebutan ke-n', visual: 'Sebutan JA berada pada garis lurus',
      ask: { q: R`Bagi JA 7, 10, 13, …, cari \(T_{15}\).`, kind: 'num', answer: 49,
        wrong: [{ value: 52, feedback: R`Itu \(a + nd\). Sebutan ke-15 menerima \(d\) sebanyak \(15 - 1 = 14\) kali.` }, { value: 42, feedback: R`\(14 \times 3 = 42\) ialah jumlah yang ditambah. Mulakan daripada \(a = 7\).` }, { value: 105, feedback: R`\(T_{15}\) bukan \(15 \times 7\). Guna \(T_n = a + (n - 1)d\).` }],
        right: R`Betul. \(T_{15} = 7 + 14(3) = 49\).` } },

    { kind: 'learn', title: 'Sebutan keberapa?',
      lead: R`<p>Jika nilai sebutan diberi, selesaikan \(a + (n - 1)d = T_n\) untuk \(n\). Jawapan mesti integer positif.</p>`,
      ask: { q: R`Dalam JA 4, 11, 18, …, sebutan keberapakah bernilai 88?`, kind: 'num', answer: 13,
        wrong: [{ value: 12, feedback: R`\(n - 1 = 12\), jadi tambah 1 lagi.` }, { value: 84, feedback: R`\(88 - 4 = 84\) ialah \((n - 1)d\). Bahagi dengan \(d = 7\).` }],
        hint: R`\(4 + (n - 1)(7) = 88\).`,
        right: R`Betul. \((n - 1)(7) = 84 \Rightarrow n - 1 = 12 \Rightarrow n = 13\).` } },

    { kind: 'learn', title: 'Hasil tambah n sebutan', concept: 'Rumus hasil tambah n sebutan pertama',
      ask: { q: R`Cari hasil tambah 12 sebutan pertama JA 3, 7, 11, …`, kind: 'num', answer: 300,
        wrong: [{ value: 47, feedback: R`47 ialah \(T_{12}\), satu sebutan sahaja. Soalan meminta <b>jumlah</b>, \(S_{12}\).` }, { value: 600, feedback: R`Rumus bermula dengan \(\tfrac{n}{2}\), bukan \(n\): \(\tfrac{12}{2} = 6\).` }, { value: 324, feedback: R`\((n - 1)d = 11 \times 4 = 44\), bukan \(12 \times 4\).` }],
        right: R`Betul. \(S_{12} = \tfrac{12}{2}[2(3) + 11(4)] = 6(50) = 300\).` } },

    { kind: 'learn', title: 'Masalah JA', concept: 'Menyelesaikan masalah janjang aritmetik',
      ask: { q: R`Gaji bermula RM2000 sebulan dan naik RM150 setiap tahun. Berapakah gaji bulanan pada tahun ke-6 (RM)?`, kind: 'num', answer: 2750,
        wrong: [{ value: 2900, feedback: R`Tahun pertama belum ada kenaikan. Tahun ke-6 menerima \(6 - 1 = 5\) kenaikan.` }, { value: 14250, feedback: R`Itu jumlah gaji bulanan enam tahun (\(S_6\)). Soalan meminta gaji pada tahun ke-6: satu sebutan.` }],
        right: R`Betul. \(T_6 = 2000 + 5(150) = 2750\).` } },

    { kind: 'example', title: 'Contoh: dua sebutan diberi', example: 4, lead: R`<p>Dua sebutan memberi dua persamaan dalam \(a\) dan \(d\). Tolak untuk menghapuskan \(a\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: jumlah kerusi', example: 5,
      lead: R`<p>Barisan terakhir sudah ditemui. Kira jumlahnya.</p>`,
      ask: { q: R`\(a = 20\), \(l = 68\), \(n = 25\). Cari jumlah kerusi.`, kind: 'num', answer: 1100,
        wrong: [{ value: 2200, feedback: R`Rumus ialah \(\tfrac{n}{2}(a + l)\). Jangan lupa \(\tfrac{1}{2}\).` }, { value: 1700, feedback: R`\(25 \times 68\) menganggap setiap barisan ada 68 kerusi. Guna purata \(\tfrac{a + l}{2}\).` }],
        right: R`Betul. \(S_{25} = \tfrac{25}{2}(20 + 68) = 1100\).` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Jika \(S_n\) diberi sebagai ungkapan, sebutan ke-\(n\) ialah beza dua hasil tambah.</p>`,
      ask: { q: R`Hasil tambah \(n\) sebutan pertama suatu JA ialah \(S_n = 2n^2 + n\). Cari \(T_4\).`, kind: 'num', answer: 15,
        wrong: [{ value: 36, feedback: R`36 ialah \(S_4\), jumlah empat sebutan. \(T_4 = S_4 - S_3\).` }, { value: 21, feedback: R`21 ialah \(S_3\). Tolak daripada \(S_4 = 36\).` }],
        hint: R`\(S_4 = 2(16) + 4\), \(S_3 = 2(9) + 3\).`,
        right: R`Betul. \(T_4 = 36 - 21 = 15\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Rumus sebutan ke-\(n\) suatu JA ialah`, kind: 'mcq', options: [
        { t: R`\(T_n = a + (n - 1)d\)`, ok: true, why: R`Betul. Semak: \(T_1 = a\).` },
        { t: R`\(T_n = a + nd\)`, why: R`Semak \(n = 1\): \(a + d \ne a\). Sebutan pertama belum menerima \(d\).` },
        { t: R`\(T_n = ar^{n-1}\)`, why: R`Itu janjang geometri (darab, bukan tambah).` },
        { t: R`\(T_n = \tfrac{n}{2}[2a + (n - 1)d]\)`, why: R`Itu hasil tambah \(S_n\), bukan satu sebutan.` }] },
      { q: R`Suatu JA mempunyai \(T_3 = 10\) dan \(T_8 = 25\). Cari \(d\).`, kind: 'num', answer: 3,
        wrong: [{ value: 15, feedback: R`15 ialah \(T_8 - T_3 = 5d\). Bahagi dengan 5.` }, { value: 5, feedback: R`5 ialah bilangan langkah antara sebutan ke-3 dan ke-8. \(5d = 15\).` }],
        right: R`Betul. \(a + 7d - (a + 2d) = 5d = 15\), jadi \(d = 3\).` },
      { q: R`Adakah 100 suatu sebutan dalam JA 3, 7, 11, …?`, kind: 'mcq', options: [
        { t: 'Bukan', ok: true, why: R`Betul. \(3 + 4(n - 1) = 100 \Rightarrow n = 25.25\), bukan integer.` },
        { t: 'Ya, sebutan ke-25', why: R`\(T_{25} = 3 + 24(4) = 99\), bukan 100.` },
        { t: 'Ya, sebutan ke-24', why: R`\(T_{24} = 95\). Nilai \(n\) yang memberi 100 ialah 25.25, bukan integer.` }] },
      { q: R`Cari hasil tambah semua nombor ganjil dari 1 hingga 39.`, kind: 'num', answer: 400,
        wrong: [{ value: 380, feedback: R`Ada 20 nombor ganjil, bukan 19: \(\tfrac{39 - 1}{2} + 1 = 20\).` }, { value: 800, feedback: R`\(\tfrac{n}{2}(a + l) = \tfrac{20}{2}(40)\). Jangan lupa \(\tfrac{1}{2}\).` }, { value: 780, feedback: R`\(20 \times 39\) menganggap semua nombor bernilai 39. Guna \(\tfrac{n}{2}(a + l)\).` }],
        hint: R`\(a = 1\), \(d = 2\), \(l = 39\). Cari \(n\) dahulu.`,
        right: R`Betul. \(n = 20\), jadi \(S_{20} = \tfrac{20}{2}(1 + 39) = 400\).` }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 5.2 Janjang Geometri
export const L5_2 = {
  minutes: 14,
  cards: [
    { kind: 'hook', title: 'Cabaran: lipat kertas',
      html: R`<p>Sehelai kertas setebal <b>0.1 mm</b> dilipat dua, kemudian dilipat dua lagi, dan seterusnya.</p>
        <div class="lx-machine"><span>1 lipatan → 0.2 mm</span><span>2 lipatan → 0.4 mm</span><span>3 lipatan → 0.8 mm</span></div>`,
      ask: { q: R`Berapakah tebalnya (mm) selepas 5 lipatan?`, kind: 'num', answer: 3.2,
        wrong: [{ value: 1.6, feedback: R`1.6 mm ialah selepas 4 lipatan. Lipat sekali lagi.` }, { value: 0.6, feedback: R`Melipat dua tidak <b>menambah</b> 0.1 mm. Tebal menjadi dua kali ganda setiap lipatan.` }, { value: 1, feedback: R`Bukan tambah 0.2 setiap kali. Setiap lipatan mendarab tebal dengan 2.` }],
        right: R`Betul. \(0.1 \times 2^5 = 3.2\) mm. Jujukan yang setiap sebutannya didarab dengan nombor yang sama ialah <b>janjang geometri</b>.` } },

    { kind: 'learn', title: 'Nisbah sepunya', concept: 'Mengenal pasti janjang geometri',
      ask: { q: R`Nisbah sepunya bagi JG 48, −12, 3, … ialah`, kind: 'mcq', options: [
        { t: R`\(-\tfrac{1}{4}\)`, ok: true, why: R`Betul. \(\tfrac{-12}{48} = -\tfrac{1}{4}\), dan \(\tfrac{3}{-12} = -\tfrac{1}{4}\).` },
        { t: R`\(\tfrac{1}{4}\)`, why: R`Tanda berselang-seli (\(+, -, +\)), jadi \(r\) negatif.` },
        { t: R`\(-4\)`, why: R`\(r = \tfrac{T_2}{T_1}\), sebutan kemudian bahagi sebutan sebelumnya: \(\tfrac{-12}{48}\).` },
        { t: R`\(-60\)`, why: R`\(-60\) ialah beza \(T_2 - T_1\). JG menggunakan nisbah, bukan beza.` }] } },

    { kind: 'learn', title: 'Sebutan ke-n', concept: 'Rumus sebutan ke-n',
      ask: { q: R`Bagi JG 5, 10, 20, …, cari \(T_7\).`, kind: 'num', answer: 320,
        wrong: [{ value: 640, feedback: R`Itu \(ar^n\). Sebutan ke-7 didarab dengan \(r\) sebanyak \(7 - 1 = 6\) kali.` }, { value: 60, feedback: R`\(r^{n-1}\) ialah kuasa, bukan darab: \(2^6 = 64\), bukan \(2 \times 6\).` }, { value: 35, feedback: R`Itu menambah 5 setiap kali. JG mendarab dengan \(r = 2\).` }],
        right: R`Betul. \(T_7 = 5(2)^6 = 320\).` } },

    { kind: 'learn', title: 'Sebutan keberapa?',
      lead: R`<p>Selesaikan \(ar^{n-1} = T_n\): bahagi dengan \(a\), kemudian tulis kedua-dua belah sebagai kuasa \(r\) (atau guna logaritma).</p>`,
      ask: { q: R`Dalam JG 4, 8, 16, …, sebutan keberapakah bernilai 512?`, kind: 'num', answer: 8,
        wrong: [{ value: 7, feedback: R`\(n - 1 = 7\), jadi \(n = 8\).` }, { value: 128, feedback: R`\(2^{n-1} = 128\). Tulis 128 sebagai kuasa 2, kemudian cari \(n\).` }],
        hint: R`\(4 \times 2^{n-1} = 512 \Rightarrow 2^{n-1} = 128 = 2^7\).`,
        right: R`Betul. \(2^{n-1} = 2^7\), jadi \(n - 1 = 7\) dan \(n = 8\).` } },

    { kind: 'learn', title: 'Hasil tambah n sebutan', concept: 'Rumus hasil tambah n sebutan pertama',
      ask: { q: R`Cari hasil tambah 6 sebutan pertama JG 1, 3, 9, …`, kind: 'num', answer: 364,
        wrong: [{ value: 243, feedback: R`243 ialah \(T_6\), satu sebutan sahaja.` }, { value: 729, feedback: R`\(3^6 = 729\). Rumus: \(\tfrac{a(r^n - 1)}{r - 1}\), jadi tolak 1 dan bahagi dengan 2.` }, { value: 728, feedback: R`Hampir: bahagi dengan \(r - 1 = 2\).` }],
        right: R`Betul. \(S_6 = \dfrac{1(3^6 - 1)}{3 - 1} = \dfrac{728}{2} = 364\).` } },

    { kind: 'learn', title: 'Hingga ketakterhinggaan', concept: 'Hasil tambah hingga ketakterhinggaan', visual: 'Hasil tambah separa menghampiri S∞',
      ask: { q: R`Cari \(S_\infty\) bagi JG 30, 10, \(\tfrac{10}{3}\), …`, kind: 'num', answer: 45,
        wrong: [{ value: 22.5, feedback: R`Penyebut ialah \(1 - r = \tfrac{2}{3}\), bukan \(1 + r\).` }, { value: 90, feedback: R`Bahagi dengan \(1 - r = \tfrac{2}{3}\), bukan dengan \(r = \tfrac{1}{3}\).` }],
        right: R`Betul. \(r = \tfrac{1}{3}\), jadi \(S_\infty = \dfrac{30}{1 - \frac{1}{3}} = 45\).` } },

    { kind: 'learn', title: 'Bilakah S∞ wujud?',
      lead: R`<p>\(S_\infty\) hanya wujud apabila sebutan semakin kecil menghampiri 0, iaitu \(-1 < r < 1\).</p>`,
      ask: { q: R`\(S_\infty\) wujud bagi JG dengan`, kind: 'mcq', options: [
        { t: R`\(r = -0.5\)`, ok: true, why: R`Betul. \(|{-0.5}| < 1\): sebutan berselang-seli tanda tetapi semakin kecil.` },
        { t: R`\(r = 2\)`, why: R`Sebutan berganda dan membesar tanpa had.` },
        { t: R`\(r = 1\)`, why: R`Setiap sebutan sama dengan \(a\), jadi jumlah terus bertambah.` },
        { t: R`\(r = -1.5\)`, why: R`\(|{-1.5}| > 1\): saiz sebutan membesar walaupun tandanya berselang-seli.` }] } },

    { kind: 'learn', title: 'Masalah JG', concept: 'Menyelesaikan masalah janjang geometri',
      ask: { q: R`Populasi sebuah bandar bertambah 4% setiap tahun. Nisbah sepunya \(r\) ialah`, kind: 'mcq', options: [
        { t: '1.04', ok: true, why: R`Betul. Setiap tahun populasi didarab dengan \(1 + 0.04\).` },
        { t: '0.04', why: R`Darab dengan 0.04 memberi hanya 4% populasi. Populasi baharu ialah 100% + 4%.` },
        { t: '4', why: R`Itu menjadikan populasi 4 kali ganda setiap tahun.` },
        { t: '0.96', why: R`0.96 ialah untuk <b>susut</b> 4%. Di sini populasi bertambah.` }] } },

    { kind: 'example', title: 'Contoh: sebutan dan kedudukan', example: 1, lead: R`<p>Untuk mencari \(n\), tulis kedua-dua belah sebagai kuasa yang sama.</p>` },

    { kind: 'fade', title: 'Giliran kamu: perpuluhan berulang', example: 3,
      lead: R`<p>\(0.444\ldots = 0.4 + 0.04 + 0.004 + \cdots\), JG dengan \(a = 0.4\) dan \(r = 0.1\).</p>`,
      ask: { q: R`\(0.444\ldots = \dfrac{4}{b}\). Cari \(b\).`, kind: 'num', answer: 9,
        wrong: [{ value: 10, feedback: R`\(\tfrac{4}{10} = 0.4\) ialah sebutan pertama sahaja. \(S_\infty = \dfrac{0.4}{1 - 0.1} = \dfrac{0.4}{0.9}\).` }, { value: 0.9, feedback: R`\(\dfrac{0.4}{0.9}\) betul. Darab atas dan bawah dengan 10 supaya penyebut ialah integer.` }],
        right: R`Betul. \(\dfrac{0.4}{0.9} = \dfrac{4}{9}\).` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Setiap lantunan naik <b>dan</b> turun. Kira jatuhan pertama secara berasingan.</p>`,
      ask: { q: R`Sebiji bola dijatuhkan dari 8 m dan setiap kali melantun setinggi \(\tfrac{1}{2}\) ketinggian sebelumnya. Berapakah jumlah jarak menegak (m) hingga bola berhenti?`, kind: 'num', answer: 24,
        wrong: [{ value: 16, feedback: R`\(8 + 8\) hanya mengira lantunan ke atas. Setiap lantunan juga turun semula: \(8 + 2(8)\).` }, { value: 8, feedback: R`8 m ialah jumlah semua lantunan ke atas (\(\tfrac{4}{1 - 0.5}\)). Tambah jatuhan pertama dan perjalanan ke bawah.` }],
        hint: R`Lantunan: 4, 2, 1, … jadi \(S_\infty = \dfrac{4}{1 - \frac{1}{2}} = 8\). Jumlah \(= 8 + 2 \times 8\).`,
        right: R`Betul. \(8 + 2 \times 8 = 24\) m.` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Rumus sebutan ke-\(n\) suatu JG ialah`, kind: 'mcq', options: [
        { t: R`\(T_n = ar^{n-1}\)`, ok: true, why: R`Betul. Semak: \(T_1 = ar^0 = a\).` },
        { t: R`\(T_n = ar^n\)`, why: R`Semak \(n = 1\): \(ar \ne a\).` },
        { t: R`\(T_n = a + (n - 1)d\)`, why: R`Itu janjang aritmetik.` },
        { t: R`\(T_n = \dfrac{a}{1 - r}\)`, why: R`Itu \(S_\infty\), hasil tambah hingga ketakterhinggaan.` }] },
      { q: R`Suatu JG mempunyai \(T_2 = 6\) dan \(T_5 = 162\). Cari \(r\).`, kind: 'num', answer: 3,
        wrong: [{ value: 27, feedback: R`\(\tfrac{T_5}{T_2} = r^3 = 27\). Ambil punca kuasa tiga.` }, { value: 52, feedback: R`\(\tfrac{162 - 6}{3}\) ialah cara JA. Untuk JG, bahagi: \(\tfrac{ar^4}{ar} = r^3\).` }, { value: 9, feedback: R`\(9^3 = 729\). Nombor apa dikuasa tigakan memberi 27?` }],
        right: R`Betul. \(r^3 = 27\), jadi \(r = 3\).` },
      { q: R`Sebuah mesin bernilai RM50 000 menyusut nilai 20% setiap tahun. Berapakah nilainya selepas 3 tahun (RM)?`, kind: 'num', answer: 25600,
        wrong: [{ value: 20000, feedback: R`Susut 20% dikira daripada nilai <b>semasa</b> setiap tahun, bukan RM10 000 tetap. Darab dengan 0.8 setiap tahun.` }, { value: 32000, feedback: R`RM32 000 ialah nilai selepas 2 tahun. Darab dengan 0.8 sekali lagi.` }, { value: 40000, feedback: R`RM40 000 ialah selepas setahun sahaja.` }],
        right: R`Betul. \(50\,000 \times 0.8^3 = 25\,600\).` },
      { q: R`\(0.333\ldots\) ialah \(S_\infty\) bagi JG dengan`, kind: 'mcq', options: [
        { t: R`\(a = 0.3\), \(r = 0.1\)`, ok: true, why: R`Betul. \(0.3 + 0.03 + 0.003 + \cdots\), dan \(\tfrac{0.3}{0.9} = \tfrac{1}{3}\).` },
        { t: R`\(a = 0.3\), \(r = 0.3\)`, why: R`Sebutan kedua ialah 0.03 = \(0.3 \times 0.1\), bukan \(0.3 \times 0.3\).` },
        { t: R`\(a = 3\), \(r = 0.1\)`, why: R`Sebutan pertama ialah 0.3, digit pertama selepas titik perpuluhan.` },
        { t: R`\(a = 0.1\), \(r = 0.3\)`, why: R`Nilai \(a\) dan \(r\) tertukar.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};
