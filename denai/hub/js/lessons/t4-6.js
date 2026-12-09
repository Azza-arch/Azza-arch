// Bab 6 Hukum Linear: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-6/s6.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 6.1 Hubungan Linear dan Tak Linear
export const L6_1 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: spring dan beban',
      html: R`<p>Seorang pelajar menggantung beban pada spring dan mengukur panjangnya:</p>
        <div class="lx-machine"><span>0 g → 10 cm</span><span>100 g → 13 cm</span><span>200 g → 16 cm</span><span>150 g → ?</span></div>`,
      ask: { q: R`Anggarkan panjang spring (cm) dengan beban 150 g.`, kind: 'num', answer: 14.5,
        wrong: [{ value: 16, feedback: R`16 cm ialah untuk 200 g. 150 g berada di tengah-tengah antara 100 g dan 200 g.` }, { value: 4.5, feedback: R`4.5 cm ialah <b>pertambahan</b> panjang. Tambah panjang asal 10 cm.` }, { value: 15, feedback: R`Spring memanjang 3 cm bagi setiap 100 g, jadi 1.5 cm bagi 50 g: \(13 + 1.5\).` }],
        hint: R`Panjang bertambah 3 cm bagi setiap 100 g. Berapa bagi 150 g?`,
        right: R`Betul. \(10 + 1.5 \times 3 = 14.5\) cm. Panjang bertambah dengan jumlah yang sama bagi setiap langkah beban: hubungan <b>linear</b>.` } },

    { kind: 'learn', title: 'Linear atau tak linear?', concept: 'Linear atau tak linear?',
      ask: { q: R`Bagi \(x = 1, 2, 3, 4\), jadual \(y\) yang manakah linear?`, kind: 'mcq', options: [
        { t: '20, 17, 14, 11', ok: true, why: R`Betul. Beza \(-3, -3, -3\), tetap. Linear boleh menurun.` },
        { t: '1, 2, 4, 8', why: R`Beza 1, 2, 4 bertambah. \(y\) berganda: tak linear.` },
        { t: '1, 4, 9, 16', why: R`Beza 3, 5, 7 tidak tetap. Ini \(y = x^2\).` },
        { t: '2, 3, 5, 8', why: R`Beza 1, 2, 3 tidak tetap.` }] } },

    { kind: 'learn', title: 'Garis penyuaian terbaik', concept: 'Garis lurus penyuaian terbaik', visual: 'Cuba lukis garis anda sendiri',
      ask: { q: R`Garis lurus penyuaian terbaik yang baik`, kind: 'mcq', options: [
        { t: 'mempunyai titik yang tersebar seimbang di kedua-dua belahnya', ok: true, why: R`Betul. Ia mewakili corak keseluruhan, kira-kira sama banyak titik di atas dan di bawah.` },
        { t: 'mesti melalui titik pertama dan titik terakhir', why: R`Titik hujung juga ada ralat. Garis tidak semestinya melalui mana-mana titik data.` },
        { t: 'mesti melalui semua titik', why: R`Itu menyambung titik, bukan garis lurus. Data sebenar ada ralat, jadi titik tidak tepat segaris.` },
        { t: 'mesti melalui asalan', why: R`Hanya jika konteks memerlukannya. Spring dalam cabaran ada panjang asal 10 cm.` }] } },

    { kind: 'learn', title: 'Persamaan garis', concept: 'Persamaan garis penyuaian terbaik',
      ask: { q: R`Garis penyuaian terbaik melalui \((2, 7)\) dan \((8, 25)\). Cari pintasan-\(y\), \(c\).`, kind: 'num', answer: 1,
        wrong: [{ value: 3, feedback: R`3 ialah kecerunan \(m = \tfrac{25 - 7}{8 - 2}\). Kemudian \(c = y_1 - mx_1\).` }, { value: 13, feedback: R`\(c = 7 - 3(2)\): <b>tolak</b> \(mx_1\), bukan tambah.` }, { value: 7, feedback: R`7 ialah \(y\) apabila \(x = 2\), bukan apabila \(x = 0\).` }],
        right: R`Betul. \(m = 3\), \(c = 7 - 6 = 1\), jadi \(y = 3x + 1\).` } },

    { kind: 'learn', title: 'Maksud m dan c', concept: 'Mentafsir garis penyuaian terbaik',
      ask: { q: R`Kos perjalanan teksi ialah \(C = 1.8d + 4\) (RM), dengan \(d\) dalam km. Apakah maksud 4?`, kind: 'mcq', options: [
        { t: 'Tambang asas RM4 sebelum teksi bergerak', ok: true, why: R`Betul. Pintasan ialah nilai \(C\) apabila \(d = 0\).` },
        { t: 'Kos RM4 bagi setiap km', why: R`Kos setiap km ialah kecerunan, RM1.80.` },
        { t: 'Jarak 4 km', why: R`4 ialah nilai \(C\) (RM), bukan \(d\).` },
        { t: 'Jumlah kos perjalanan', why: R`Jumlah kos bergantung pada \(d\). 4 ialah bahagian tetapnya.` }] } },

    { kind: 'learn', title: 'Guna persamaan',
      lead: R`<p>Diberi \(y\), selesaikan persamaan untuk \(x\). Diberi \(x\), gantikan terus.</p>`,
      ask: { q: R`Dengan \(C = 1.8d + 4\), berapakah jarak \(d\) (km) jika kosnya RM22?`, kind: 'num', answer: 10,
        wrong: [{ value: 43.6, feedback: R`Itu kos bagi \(d = 22\). Di sini \(C = 22\) diberi; selesaikan untuk \(d\).` }, { value: 12.2, feedback: R`Tolak tambang asas dahulu: \(1.8d = 22 - 4\).` }],
        right: R`Betul. \(1.8d = 18 \Rightarrow d = 10\) km.` } },

    { kind: 'example', title: 'Contoh: persamaan garis', example: 1, lead: R`<p>Pilih dua titik <b>pada garis yang dilukis</b>, jauh antara satu sama lain.</p>` },

    { kind: 'fade', title: 'Giliran kamu: unjuran', example: 3,
      lead: R`<p>Pintasan dan kecerunan sudah ditafsir. Buat anggarannya.</p>`,
      ask: { q: R`\(L = 0.05m + 12\). Anggarkan \(L\) (cm) bagi \(m = 300\) g.`, kind: 'num', answer: 27,
        wrong: [{ value: 15, feedback: R`15 cm ialah pemanjangan sahaja (\(0.05 \times 300\)). Tambah panjang asal 12 cm.` }, { value: 312, feedback: R`Darab \(m\) dengan 0.05 dahulu: \(0.05 \times 300 = 15\).` }],
        right: R`Betul. 27 cm. Data hanya hingga 200 g, jadi ini <b>unjuran</b>: spring mungkin tidak berkelakuan sama dengan beban lebih berat.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Cari \(m\) dan \(c\), kemudian gantikan \(x\).</p>`,
      ask: { q: R`Garis penyuaian terbaik melalui \((1, 4)\) dan \((5, 2)\). Anggarkan \(y\) apabila \(x = 3\).`, kind: 'num', answer: 3,
        wrong: [{ value: 6, feedback: R`Kecerunan negatif: \(m = \tfrac{2 - 4}{5 - 1} = -0.5\). \(y\) menurun apabila \(x\) bertambah.` }, { value: -1.5, feedback: R`\(-1.5\) ialah \(mx\). Tambah \(c = 4.5\).` }],
        right: R`Betul. \(m = -0.5\), \(c = 4.5\), jadi \(y = -0.5(3) + 4.5 = 3\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Garis penyuaian terbaik bagi markah \(y\) melawan jam ulang kaji \(x\) ialah \(y = 0.8x + 35\). Kecerunan 0.8 bermaksud`, kind: 'mcq', options: [
        { t: 'setiap jam tambahan menaikkan markah kira-kira 0.8', ok: true, why: R`Betul. Kecerunan ialah kadar perubahan \(y\) bagi setiap 1 unit \(x\).` },
        { t: 'markah tanpa ulang kaji ialah 0.8', why: R`Markah apabila \(x = 0\) ialah pintasan, 35.` },
        { t: 'perlu 0.8 jam untuk lulus', why: R`Kecerunan tidak memberitahu syarat lulus. Ia kadar perubahan.` }] },
      { q: R`Garis penyuaian terbaik melalui \((0, 5)\) dan \((4, 17)\). Cari kecerunannya.`, kind: 'num', answer: 3,
        wrong: [{ value: 4.25, feedback: R`\(\tfrac{17}{4}\) mengabaikan titik pertama. Guna beza: \(\tfrac{17 - 5}{4 - 0}\).` }, { value: 12, feedback: R`12 ialah beza \(y\). Bahagi dengan beza \(x\), iaitu 4.` }],
        right: R`Betul. \(m = \tfrac{12}{4} = 3\).` },
      { q: R`Unjuran jauh di luar julat data`, kind: 'mcq', options: [
        { t: 'hanya anggaran dan perlu digunakan dengan berhati-hati', ok: true, why: R`Betul. Corak mungkin berubah di luar nilai yang diukur.` },
        { t: 'sentiasa tepat kerana garisnya lurus', why: R`Garis hanya disahkan dalam julat data. Di luar julat, hubungan mungkin berubah.` },
        { t: 'tidak boleh dibuat langsung', why: R`Unjuran boleh dibuat, tetapi mesti dinyatakan sebagai anggaran.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 6.2 Hukum Linear dan Hubungan Tak Linear
export const L6_2 = {
  minutes: 13,
  cards: [
    { kind: 'hook', title: 'Cabaran: luruskan lengkung',
      html: R`<p>Data: \(x = 0, 1, 2, 3\) dan \(y = 5, 10, 20, 40\). Nilai \(y\) berganda setiap langkah, jadi graf \(y\) melawan \(x\) melengkung.</p>
        <p>Sekarang kira \(\lg y\): \(0.699, 1.000, 1.301, 1.602\).</p>`,
      ask: { q: R`Jika \(\lg y\) diplot melawan \(x\), grafnya ialah`, kind: 'mcq', options: [
        { t: 'garis lurus', ok: true, why: R`Betul. \(\lg y\) bertambah 0.301 (iaitu \(\lg 2\)) setiap langkah, jumlah yang tetap. Menukar pemboleh ubah supaya lengkung menjadi garis lurus ialah idea <b>hukum linear</b>.` },
        { t: 'lengkung yang semakin curam', why: R`Lihat beza \(\lg y\): 0.301, 0.301, 0.301. Beza tetap bermaksud garis lurus.` },
        { t: 'garis mengufuk', why: R`\(\lg y\) bertambah, jadi garis itu condong ke atas.` }] } },

    { kind: 'learn', title: 'Bentuk Y = mX + c', concept: 'Menukar kepada bentuk Y = mX + c',
      ask: { q: R`Bagi hukum \(y = ax + \dfrac{b}{x}\), darab kedua-dua belah dengan \(x\). Paksi yang memberi garis lurus ialah`, kind: 'mcq', options: [
        { t: R`\(Y = xy\), \(X = x^2\)`, ok: true, why: R`Betul. \(xy = ax^2 + b\): kecerunan \(a\), pintasan \(b\).` },
        { t: R`\(Y = y\), \(X = \tfrac{1}{x}\)`, why: R`Sebutan \(ax\) masih bergantung pada \(x\), jadi itu bukan bentuk \(mX + c\).` },
        { t: R`\(Y = \tfrac{y}{x}\), \(X = x\)`, why: R`Itu untuk \(y = ax^2 + bx\). Di sini darab dengan \(x\), bukan bahagi.` },
        { t: R`\(Y = \lg y\), \(X = \lg x\)`, why: R`\(\lg\) diperlukan untuk hukum kuasa \(y = ax^n\). Hukum ini ada hasil tambah dua sebutan.` }] } },

    { kind: 'learn', title: 'Hukum eksponen: ambil lg',
      lead: R`<p>Bagi \(y = ab^x\), ambil \(\lg\) kedua-dua belah. Hukum log menukar <b>darab</b> menjadi tambah dan <b>kuasa</b> menjadi darab.</p>`,
      ask: { q: R`Tulis \(y = 5(3^x)\) dalam bentuk linear.`, kind: 'mcq', options: [
        { t: R`\(\lg y = (\lg 3)x + \lg 5\)`, ok: true, why: R`Betul. \(\lg 5 + \lg 3^x = \lg 5 + x\lg 3\). Plot \(\lg y\) melawan \(x\).` },
        { t: R`\(\lg y = 3x + \lg 5\)`, why: R`\(\lg 3^x = x\lg 3\), bukan \(3x\).` },
        { t: R`\(\lg y = \lg 5 \times x\lg 3\)`, why: R`\(\lg(AB) = \lg A + \lg B\): darab menjadi <b>tambah</b>.` },
        { t: R`\(y = (\lg 3)x + \lg 5\)`, why: R`Belah kiri juga mesti \(\lg y\).` }] } },

    { kind: 'learn', title: 'Baca pemalar daripada graf', visual: 'Lengkung menjadi garis lurus',
      lead: R`<p>Bagi \(\lg y = (\lg b)x + \lg a\): kecerunan \(= \lg b\), jadi \(b = 10^{\text{kecerunan}}\).</p>`,
      ask: { q: R`Bagi \(y = ab^x\), graf \(\lg y\) melawan \(x\) mempunyai kecerunan 0.477. Cari \(b\).`, kind: 'num', answer: 3, tol: 0.02,
        wrong: [{ value: 0.477, feedback: R`0.477 ialah \(\lg b\), bukan \(b\). Kira \(10^{0.477}\).` }, { value: 1.611, feedback: R`Itu \(e^{0.477}\). \(\lg\) ialah log asas 10, jadi guna \(10^{0.477}\).` }],
        right: R`Betul. \(b = 10^{0.477} \approx 3\).` } },

    { kind: 'learn', title: 'Hukum kuasa',
      lead: R`<p>Bagi \(y = ax^n\): \(\lg y = n\lg x + \lg a\). Plot \(\lg y\) melawan \(\lg x\): kecerunan \(n\), pintasan \(\lg a\).</p>`,
      ask: { q: R`Graf \(\lg y\) melawan \(\lg x\) mempunyai kecerunan 2 dan pintasan 0.699. Cari \(a\).`, kind: 'num', answer: 5, tol: 0.02,
        wrong: [{ value: 0.699, feedback: R`0.699 ialah \(\lg a\). Kira \(10^{0.699}\).` }, { value: 2, feedback: R`2 ialah \(n\), daripada kecerunan. \(a\) datang daripada pintasan.` }],
        right: R`Betul. \(a = 10^{0.699} \approx 5\), jadi \(y = 5x^2\).` } },

    { kind: 'example', title: 'Contoh: y = abˣ', example: 1, lead: R`<p>Cari kecerunan dan pintasan dahulu, kemudian tukar balik dengan \(10^{(\ldots)}\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: unjuran', example: 3,
      lead: R`<p>Pemalar sudah ditemui. Guna hukum asal untuk unjuran.</p>`,
      ask: { q: R`\(y = \dfrac{8}{x} + 3\). Unjurkan \(y\) apabila \(x = 4\).`, kind: 'num', answer: 5,
        wrong: [{ value: 35, feedback: R`\(\tfrac{8}{x}\) bermaksud 8 <b>bahagi</b> \(x\), bukan darab.` }, { value: 2, feedback: R`\(\tfrac{8}{4} = 2\), kemudian tambah \(b = 3\).` }],
        right: R`Betul. \(y = 2 + 3 = 5\).` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>\(y = ax^2 + bx \Rightarrow \tfrac{y}{x} = ax + b\). Kecerunan \(a\), pintasan \(b\).</p>`,
      ask: { q: R`Graf \(\tfrac{y}{x}\) melawan \(x\) melalui \((2, 9)\) dan \((6, 25)\). Cari \(b\).`, kind: 'num', answer: 1,
        wrong: [{ value: 4, feedback: R`4 ialah kecerunan, iaitu \(a\). \(b\) ialah pintasan: \(9 - 4(2)\).` }, { value: 17, feedback: R`\(c = Y_1 - mX_1 = 9 - 8\): tolak, bukan tambah.` }, { value: 9, feedback: R`9 ialah nilai \(Y\) apabila \(X = 2\), bukan apabila \(X = 0\).` }],
        right: R`Betul. \(a = \tfrac{25 - 9}{6 - 2} = 4\) dan \(b = 9 - 8 = 1\), jadi \(y = 4x^2 + x\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Untuk hukum \(y = ab^x\), plot yang memberi garis lurus ialah`, kind: 'mcq', options: [
        { t: R`\(\lg y\) melawan \(x\)`, ok: true, why: R`Betul. \(\lg y = (\lg b)x + \lg a\).` },
        { t: R`\(\lg y\) melawan \(\lg x\)`, why: R`Itu untuk hukum kuasa \(y = ax^n\). Di sini \(x\) ialah indeks.` },
        { t: R`\(y\) melawan \(x\)`, why: R`\(y = ab^x\) melengkung. Perlu \(\lg\) dahulu.` },
        { t: R`\(y\) melawan \(\lg x\)`, why: R`Ambil \(\lg\) bagi \(y\), bukan \(x\): \(x\) sudah berada di indeks.` }] },
      { q: R`Bagi \(y = ax^n\), graf \(\lg y\) melawan \(\lg x\) melalui \((0, 0.477)\) dan \((2, 5.477)\). Cari \(n\).`, kind: 'num', answer: 2.5,
        wrong: [{ value: 5, feedback: R`5 ialah beza \(Y\). Bahagi dengan beza \(X = 2\).` }, { value: 0.477, feedback: R`0.477 ialah pintasan, \(\lg a\). \(n\) ialah kecerunan.` }],
        right: R`Betul. \(n = \tfrac{5.477 - 0.477}{2 - 0} = 2.5\), dan \(a = 10^{0.477} \approx 3\).` },
      { q: R`\(\lg(ab^x)\) sama dengan`, kind: 'mcq', options: [
        { t: R`\(\lg a + x\lg b\)`, ok: true, why: R`Betul. Darab menjadi tambah, kuasa menjadi darab.` },
        { t: R`\(\lg a \times x\lg b\)`, why: R`\(\lg(AB) = \lg A + \lg B\), bukan \(\lg A \times \lg B\).` },
        { t: R`\(x\lg(ab)\)`, why: R`Indeks \(x\) hanya pada \(b\), bukan pada \(a\).` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};

// 6.3 Aplikasi Hukum Linear
export const L6_3 = {
  minutes: 10,
  cards: [
    { kind: 'hook', title: 'Cabaran: hukum tersembunyi',
      html: R`<p>Bilangan sel dalam kultur makmal:</p>
        <div class="lx-machine"><span>t = 0 → 100</span><span>t = 1 → 150</span><span>t = 2 → 225</span><span>t = 3 → 337.5</span></div>`,
      ask: { q: R`Hukum manakah paling sesuai dengan data ini?`, kind: 'mcq', options: [
        { t: R`\(N = ab^t\)`, ok: true, why: R`Betul. Nisbah \(\tfrac{150}{100} = \tfrac{225}{150} = \tfrac{337.5}{225} = 1.5\) tetap: setiap jam didarab 1.5.` },
        { t: R`\(N = at + b\)`, why: R`Beza 50, 75, 112.5 tidak tetap, jadi bukan linear.` },
        { t: R`\(N = \dfrac{a}{t}\)`, why: R`Hukum ini tidak tertakrif pada \(t = 0\), tetapi data ada \(N = 100\) di situ.` }] } },

    { kind: 'learn', title: 'Langkah penyelesaian', concept: 'Langkah penyelesaian masalah',
      ask: { q: R`Selepas meneka bentuk hukum \(T = kL^n\), langkah seterusnya ialah`, kind: 'mcq', options: [
        { t: R`bina jadual \(\lg L\) dan \(\lg T\)`, ok: true, why: R`Betul. Bentuk linear \(\lg T = n\lg L + \lg k\) memerlukan nilai \(\lg\).` },
        { t: R`plot \(T\) melawan \(L\) dan cari kecerunannya`, why: R`Graf \(T\) melawan \(L\) melengkung, jadi kecerunannya tidak tetap.` },
        { t: R`gantikan satu titik data untuk mencari \(k\)`, why: R`Ada dua pemalar, \(k\) dan \(n\). Satu titik tidak cukup, dan graf menunjukkan sama ada hukum itu sesuai.` },
        { t: R`bundarkan setiap nilai kepada nombor bulat`, why: R`Membundarkan menambah ralat. Simpan 3–4 tempat perpuluhan bagi nilai \(\lg\).` }] } },

    { kind: 'learn', title: 'Data bandul', visual: 'Data bandul ringkas',
      lead: R`<p>Perhatikan lajur \(\lg L\) dan \(\lg T\): ia berubah secara linear.</p>`,
      ask: { q: R`Jika titik \((\lg L, \lg T)\) segaris dengan kecerunan 0.5, maka \(T\) berkadar dengan`, kind: 'mcq', options: [
        { t: R`\(\sqrt{L}\)`, ok: true, why: R`Betul. \(n = 0.5\), dan \(L^{0.5} = \sqrt{L}\).` },
        { t: R`\(\tfrac{L}{2}\)`, why: R`\(L^{0.5}\) ialah punca kuasa dua, bukan separuh.` },
        { t: R`\(L^2\)`, why: R`Kecerunan ialah indeks \(n = 0.5\), bukan 2.` },
        { t: R`\(\tfrac{1}{\sqrt{L}}\)`, why: R`Itu \(L^{-0.5}\). Kecerunan positif, jadi \(T\) bertambah dengan \(L\).` }] } },

    { kind: 'learn', title: 'Semak dengan data',
      lead: R`<p>Selepas mendapat hukum, gantikan satu nilai untuk menyemak bahawa ia munasabah.</p>`,
      ask: { q: R`Hukum yang ditemui ialah \(y = 4x^{0.5}\). Apakah \(y\) apabila \(x = 9\)?`, kind: 'num', answer: 12,
        wrong: [{ value: 18, feedback: R`\(x^{0.5}\) ialah punca kuasa dua, bukan separuh: \(\sqrt{9} = 3\).` }, { value: 36, feedback: R`Kuasa 0.5 dahulu: \(9^{0.5} = 3\), kemudian \(\times 4\).` }, { value: 3, feedback: R`\(\sqrt{9} = 3\), kemudian darab dengan \(a = 4\).` }],
        right: R`Betul. \(4\sqrt{9} = 12\).` } },

    { kind: 'example', title: 'Contoh: pertumbuhan bakteria', example: 1, lead: R`<p>Jika \(\lg N\) bertambah dengan jumlah tetap, hukum \(N = ab^t\) disokong.</p>` },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>\(\lg N = (\lg b)t + \lg a\): pintasan memberi \(a\), kecerunan memberi \(b\).</p>`,
      ask: { q: R`Graf \(\lg N\) melawan \(t\) ialah garis lurus dengan kecerunan 0.301 dan pintasan 2. Bagi \(N = ab^t\), cari \(a\).`, kind: 'num', answer: 100,
        wrong: [{ value: 2, feedback: R`2 ialah \(\lg a\). Kira \(10^2\).` }, { value: 0.301, feedback: R`0.301 ialah kecerunan, \(\lg b\). \(a\) datang daripada pintasan.` }, { value: 20, feedback: R`\(10^2 = 100\), bukan \(10 \times 2\).` }],
        right: R`Betul. \(a = 10^2 = 100\) dan \(b = 10^{0.301} \approx 2\), jadi \(N = 100(2^t)\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Hukum yang ditemui ialah \(N = 20(1.5)^t\). Unjurkan \(N\) pada \(t = 3\).`, kind: 'num', answer: 67.5,
        wrong: [{ value: 90, feedback: R`\(1.5^3\) ialah kuasa, bukan \(1.5 \times 3\): \(1.5^3 = 3.375\).` }, { value: 45, feedback: R`45 ialah pada \(t = 2\). Darab dengan 1.5 sekali lagi.` }, { value: 30, feedback: R`30 ialah pada \(t = 1\).` }],
        right: R`Betul. \(20 \times 3.375 = 67.5\).` },
      { q: R`Kenapa nilai \(\lg\) perlu disimpan kepada 3–4 tempat perpuluhan?`, kind: 'mcq', options: [
        { t: R`Ralat kecil dalam \(\lg\) menjadi besar selepas \(10^{(\ldots)}\)`, ok: true, why: R`Betul. Contohnya \(10^{0.3} = 1.995\) tetapi \(10^{0.35} = 2.239\).` },
        { t: 'Supaya graf kelihatan lebih kemas', why: R`Sebabnya ketepatan pemalar, bukan rupa graf.` },
        { t: R`Kerana \(\lg\) sentiasa mempunyai 4 tempat perpuluhan`, why: R`Kebanyakan nilai \(\lg\) ialah nombor tak nisbah dengan tempat perpuluhan tidak terhingga.` }] },
      { q: R`Titik \((\lg L, \lg T)\) jelas tidak segaris. Maksudnya`, kind: 'mcq', options: [
        { t: 'tekaan bentuk hukum tidak disokong; cuba bentuk lain', ok: true, why: R`Betul. Garis lurus hanya muncul jika bentuk hukum itu betul.` },
        { t: 'data pasti salah', why: R`Lebih mungkin bentuk hukum yang diteka tidak sesuai.` },
        { t: 'guna dua titik sahaja untuk mencari pemalar', why: R`Itu mengabaikan bukti bahawa hukum itu tidak sesuai.` }] }] },

    { kind: 'done', title: 'Selesai' },
  ],
};
