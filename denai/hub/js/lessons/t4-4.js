// Bab 4 Indeks, Surd dan Logaritma: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t4-4/s4-*.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
const R = String.raw;

// 4.1 Hukum Indeks
export const L4_1 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: bakteria berganda',
      html: R`<p>Satu koloni bermula dengan <b>200 bakteria</b>. Bilangannya <b>berganda setiap jam</b>.</p>
        <div class="lx-machine"><span>0 j → 200</span><span>1 j → 400</span><span>2 j → 800</span><span>4 j → ?</span></div>`,
      ask: { q: R`Berapakah bilangan bakteria selepas 4 jam?`, kind: 'num', answer: 3200,
        wrong: [{ value: 1000, feedback: R`Itu jika bertambah 200 setiap jam (linear). Di sini bilangan <b>berganda</b>: setiap jam darab 2.` }, { value: 1600, feedback: R`Itu selepas 3 jam. Gandakan sekali lagi.` }, { value: 1200, feedback: R`Itu menambah 400 setiap jam. Berganda bermaksud darab 2 setiap jam.` }],
        hint: R`Darab 2 untuk setiap jam: \(200 \times 2 \times 2 \times 2 \times 2\).`,
        right: R`Betul, \(200 \times 2^4 = 3200\). Menulis "darab 2 sebanyak 4 kali" sebagai \(2^4\) ialah tatatanda <b>indeks</b>.` } },

    { kind: 'learn', title: 'Hukum indeks', concept: 'Hukum indeks dan sebabnya',
      ask: { q: R`Permudahkan \(x^4 \times x^2 \div x^3\).`, kind: 'mcq', options: [
        { t: R`\(x^3\)`, ok: true, why: R`Betul. Darab: tambah indeks (\(4 + 2 = 6\)); bahagi: tolak indeks (\(6 - 3 = 3\)).` },
        { t: R`\(x^{8/3}\)`, why: R`Indeks didarab hanya untuk kuasa bagi kuasa, \((x^m)^n\). Di sini darab asas: tambah indeks.` },
        { t: R`\(x^9\)`, why: R`Bahagi bermaksud <b>tolak</b> indeks, bukan tambah: \(x^6 \div x^3 = x^3\).` },
        { t: R`\(x^{-3}\)`, why: R`Semak tanda: \(4 + 2 - 3 = 3\), positif.` }] } },

    { kind: 'learn', title: 'Indeks sifar dan negatif', visual: 'Lihat pertumbuhan eksponen',
      lead: R`<p>\(a^0 = 1\) (semua graf melalui \((0, 1)\)) dan \(a^{-n} = \dfrac{1}{a^n}\). Indeks negatif bermaksud <b>salingan</b>, bukan nombor negatif.</p>`,
      ask: { q: R`Nilaikan \(2^{-3}\). (Boleh tulis pecahan, contoh 1/8.)`, kind: 'num', answer: 0.125,
        wrong: [{ value: -8, feedback: R`Indeks negatif tidak menjadikan nilai negatif. \(2^{-3} = \dfrac{1}{2^3}\).` }, { value: -6, feedback: R`\(2^{-3}\) bukan \(2 \times (-3)\). Ia salingan bagi \(2^3 = 8\).` }, { value: 8, feedback: R`Hampir: \(2^3 = 8\), dan indeks negatif mengambil salingannya.` }],
        right: R`Betul. \(2^{-3} = \dfrac{1}{8}\).` } },

    { kind: 'learn', title: 'Indeks pecahan',
      lead: R`<p>\(a^{\frac{1}{n}} = \sqrt[n]{a}\) dan \(a^{\frac{m}{n}} = \left(\sqrt[n]{a}\right)^m\). Ambil <b>punca dahulu</b>, kemudian kuasa, supaya nombor kekal kecil.</p>
        <p>Contoh: \(8^{\frac{2}{3}} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4\).</p>`,
      ask: { q: R`Nilaikan \(16^{\frac{3}{4}}\).`, kind: 'num', answer: 8,
        wrong: [{ value: 12, feedback: R`\(16^{\frac{3}{4}}\) bukan \(16 \times \tfrac{3}{4}\). Indeks pecahan bermaksud punca: \(\sqrt[4]{16} = 2\), kemudian \(2^3\).` }, { value: 2, feedback: R`Itu \(16^{\frac{1}{4}}\). Kuasakan lagi dengan 3: \(2^3\).` }, { value: 4096, feedback: R`Itu \(16^3\). Penyebut 4 bermaksud punca ke-4.` }],
        right: R`Betul. \(\sqrt[4]{16} = 2\), dan \(2^3 = 8\).` } },

    { kind: 'learn', title: 'Persamaan indeks', concept: 'Menyelesaikan persamaan indeks',
      ask: { q: R`Selesaikan \(25^x = 125^{x - 2}\).`, kind: 'num', answer: 6,
        wrong: [{ value: 2, feedback: R`Indeks 3 mesti mendarab <b>seluruh</b> \(x - 2\): \((5^3)^{x-2} = 5^{3x - 6}\).` }, { value: -6, feedback: R`Semak tanda: \(2x = 3x - 6 \Rightarrow x = 6\).` }],
        hint: R`Tulis kedua-duanya sebagai kuasa 5: \(25 = 5^2\), \(125 = 5^3\).`,
        right: R`Betul. \(5^{2x} = 5^{3x - 6}\), jadi \(2x = 3x - 6\) dan \(x = 6\).` } },

    { kind: 'example', title: 'Contoh: faktorkan kuasa', example: 3, lead: R`<p>Dua sebutan dengan asas yang sama? Faktorkan kuasa yang lebih kecil.</p>` },

    { kind: 'fade', title: 'Giliran kamu: bilakah 6400?', example: 4,
      lead: R`<p>Kuasa sudah diasingkan. Langkah terakhir untuk kamu.</p>`,
      ask: { q: R`\(2^t = 32\). Cari \(t\).`, kind: 'num', answer: 5,
        wrong: [{ value: 16, feedback: R`\(32 \div 2 = 16\) bukan caranya. Tanya: 2 dikuasakan berapa untuk mendapat 32?` }, { value: 6, feedback: R`\(2^6 = 64\). Cuba \(2^5\).` }],
        right: R`Betul. \(2^5 = 32\), jadi \(t = 5\) jam.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Tip: \(3^{x+1} = 3^x \times 3\). Faktorkan \(3^x\).</p>`,
      ask: { q: R`Selesaikan \(3^{x+1} + 3^x = 108\).`, kind: 'num', answer: 3,
        wrong: [{ value: 27, feedback: R`\(3^x = 27\) betul, tetapi soalan meminta \(x\). \(27 = 3^3\).` }, { value: 36, feedback: R`\(3^x(3 + 1) = 108\), jadi \(3^x = 27\). Kemudian \(x\) ialah indeksnya.` }, { value: 4, feedback: R`\(3^4 = 81\), dan \(3^5 + 3^4 = 324\). Semak semula: \(3^x \cdot 4 = 108\).` }],
        right: R`Betul. \(3^x(3 + 1) = 108 \Rightarrow 3^x = 27 = 3^3\), jadi \(x = 3\). Semak: \(81 + 27 = 108\) ✓` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(5x^{-2}\) sama dengan`, kind: 'mcq', options: [
        { t: R`\(\dfrac{5}{x^2}\)`, ok: true, why: R`Betul. Indeks \(-2\) hanya pada \(x\).` },
        { t: R`\(\dfrac{1}{5x^2}\)`, why: R`Indeks hanya pada \(x\), bukan pada 5. Pemalar 5 kekal di atas.` },
        { t: R`\(-5x^2\)`, why: R`Indeks negatif bermaksud salingan, bukan nilai negatif.` },
        { t: R`\(\dfrac{1}{25x^2}\)`, why: R`5 tidak dikuasakan langsung; hanya \(x^{-2} = \tfrac{1}{x^2}\).` }] },
      { q: R`\((a^3)^4 \div a^5 = a^k\). Cari \(k\).`, kind: 'num', answer: 7,
        wrong: [{ value: 2, feedback: R`Kuasa bagi kuasa: <b>darab</b> indeks, \((a^3)^4 = a^{12}\). Kemudian tolak 5.` }, { value: 17, feedback: R`Bahagi: tolak indeks, \(12 - 5\).` }],
        right: R`Betul. \(a^{12} \div a^5 = a^7\).` },
      { q: R`Nilaikan \(7^0 + 9^{\frac{1}{2}}\).`, kind: 'mcq', options: [
        { t: '4', ok: true, why: R`Betul. \(7^0 = 1\) dan \(9^{\frac{1}{2}} = \sqrt{9} = 3\).` },
        { t: '3', why: R`\(7^0 = 1\), bukan 0. Mana-mana nombor bukan sifar kuasa sifar ialah 1.` },
        { t: '11.5', why: R`\(7^0 \ne 7\) dan \(9^{\frac{1}{2}} \ne 4.5\). Indeks \(\tfrac{1}{2}\) ialah punca kuasa dua.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 4.2 Hukum Surd
export const L4_2 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: pepenjuru jubin',
      html: R`<p>Sebuah jubin segi empat sama bersisi <b>1 m</b>. Panjang pepenjurunya ialah \(\sqrt{1^2 + 1^2}\).</p>
        <div class="lx-machine"><span>sisi 1 m</span><span>sisi 1 m</span><span>pepenjuru ?</span></div>`,
      ask: { q: R`Apakah panjang <b>tepat</b> pepenjuru itu?`, kind: 'mcq', options: [
        { t: R`\(\sqrt{2}\) m`, ok: true, why: R`Betul. \(\sqrt{2} = 1.41421356\ldots\) tidak pernah berhenti atau berulang, jadi hanya \(\sqrt{2}\) tepat. Nombor seperti ini dipanggil <b>surd</b>.` },
        { t: '1.41 m', why: R`1.41 ialah anggaran. \(1.41^2 = 1.9881\), bukan 2.` },
        { t: '2 m', why: R`\(\sqrt{1^2 + 1^2} = \sqrt{2}\), bukan \(1 + 1\).` },
        { t: '1.4142 m', why: R`Masih dibundarkan: digit \(\sqrt{2}\) tidak pernah habis.` }] } },

    { kind: 'learn', title: 'Surd atau bukan?', concept: 'Nombor nisbah, tak nisbah dan surd',
      ask: { q: R`Yang manakah surd?`, kind: 'mcq', options: [
        { t: R`\(\sqrt{20}\)`, ok: true, why: R`Betul. 20 bukan kuasa dua sempurna, jadi \(\sqrt{20}\) tak nisbah.` },
        { t: R`\(\sqrt{16}\)`, why: R`\(\sqrt{16} = 4\), nombor nisbah. Tidak semua punca ialah surd.` },
        { t: R`\(\sqrt[3]{27}\)`, why: R`\(\sqrt[3]{27} = 3\), nombor nisbah.` },
        { t: R`\(0.333\ldots\)`, why: R`Perpuluhan berulang ialah nombor nisbah: \(\tfrac{1}{3}\).` }] } },

    { kind: 'learn', title: 'Darab dan bahagi surd', concept: 'Hukum surd: pendaraban dan pembahagian',
      ask: { q: R`Nilaikan \(\sqrt{3} \times \sqrt{12}\).`, kind: 'num', answer: 6,
        wrong: [{ value: 36, feedback: R`\(\sqrt{3}\sqrt{12} = \sqrt{36}\), dan \(\sqrt{36} = 6\).` }, { value: 15, feedback: R`Hukum surd ialah untuk <b>darab</b>: \(\sqrt{3 \times 12}\), bukan \(3 + 12\).` }],
        right: R`Betul. \(\sqrt{3 \times 12} = \sqrt{36} = 6\).` } },

    { kind: 'learn', title: 'Permudahkan surd', concept: 'Mempermudahkan ungkapan surd',
      ask: { q: R`Permudahkan \(\sqrt{75} - \sqrt{12}\).`, kind: 'mcq', options: [
        { t: R`\(3\sqrt{3}\)`, ok: true, why: R`Betul. \(\sqrt{75} = 5\sqrt{3}\), \(\sqrt{12} = 2\sqrt{3}\), jadi \(5\sqrt{3} - 2\sqrt{3}\).` },
        { t: R`\(\sqrt{63}\)`, why: R`Tiada hukum untuk tolak: \(\sqrt{75} - \sqrt{12} \ne \sqrt{75 - 12}\).` },
        { t: R`\(7\sqrt{3}\)`, why: R`Itu \(5\sqrt{3} + 2\sqrt{3}\). Soalan menolak.` },
        { t: '3', why: R`Surd serupa digabung seperti sebutan algebra: \(5\sqrt{3} - 2\sqrt{3} = 3\sqrt{3}\); \(\sqrt{3}\) kekal.` }] } },

    { kind: 'learn', title: 'Nisbahkan penyebut', concept: 'Menisbahkan penyebut', visual: 'Nilai tidak berubah selepas penisbahan',
      ask: { q: R`Nisbahkan penyebut: \(\dfrac{6}{\sqrt{2}}\).`, kind: 'mcq', options: [
        { t: R`\(3\sqrt{2}\)`, ok: true, why: R`Betul. \(\dfrac{6\sqrt{2}}{2} = 3\sqrt{2}\).` },
        { t: R`\(6\sqrt{2}\)`, why: R`Penyebut menjadi \(\sqrt{2} \times \sqrt{2} = 2\). Jangan lupa bahagi dengan 2.` },
        { t: R`\(\sqrt{3}\)`, why: R`6 tidak berada di bawah punca. Darab atas dan bawah dengan \(\sqrt{2}\).` },
        { t: '3', why: R`\(\dfrac{6}{\sqrt{2}} \ne \dfrac{6}{2}\). Semak: \(3 \times 1.414 = 4.24\), dan \(6 \div 1.414 = 4.24\).` }] } },

    { kind: 'example', title: 'Contoh: jadikan surd serupa', example: 1, lead: R`<p>Keluarkan kuasa dua sempurna supaya semua surd menjadi serupa.</p>` },

    { kind: 'fade', title: 'Giliran kamu: surd konjugat', example: 3,
      lead: R`<p>Hampir siap. Kira penyebut selepas didarab dengan konjugat.</p>`,
      ask: { q: R`\((6 - \sqrt{5})(6 + \sqrt{5})\) = ?`, kind: 'num', answer: 31,
        wrong: [{ value: 41, feedback: R`\((p - q)(p + q) = p^2 - q^2\): tolak, bukan tambah. \(36 - 5\).` }, { value: 1, feedback: R`\(p^2 - q^2\): kuasa duakan 6 dahulu, \(6^2 = 36\).` }, { value: 11, feedback: R`\((\sqrt{5})^2 = 5\), dan \(6^2 = 36\), jadi \(36 - 5\).` }],
        right: R`Betul. \(36 - 5 = 31\), dan tiada lagi surd di penyebut.` } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Penyebut \(3 - \sqrt{5}\)? Darab atas dan bawah dengan konjugatnya.</p>`,
      ask: { q: R`Nisbahkan penyebut: \(\dfrac{4}{3 - \sqrt{5}}\).`, kind: 'mcq', options: [
        { t: R`\(3 + \sqrt{5}\)`, ok: true, why: R`Betul. \(\dfrac{4(3 + \sqrt{5})}{9 - 5} = \dfrac{4(3 + \sqrt{5})}{4}\).` },
        { t: R`\(3 - \sqrt{5}\)`, why: R`Konjugat menukar tanda: pengangka menjadi \(4(3 + \sqrt{5})\).` },
        { t: R`\(\dfrac{12 + 4\sqrt{5}}{14}\)`, why: R`\((3 - \sqrt{5})(3 + \sqrt{5}) = 9 - 5 = 4\), bukan \(9 + 5\).` },
        { t: R`\(\dfrac{4(3 - \sqrt{5})}{14 - 6\sqrt{5}}\)`, why: R`Itu darab dengan \(3 - \sqrt{5}\) sendiri; surd masih di penyebut. Gunakan konjugat.` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Permudahkan \(\sqrt{2} + \sqrt{8}\).`, kind: 'mcq', options: [
        { t: R`\(3\sqrt{2}\)`, ok: true, why: R`Betul. \(\sqrt{8} = 2\sqrt{2}\), jadi \(\sqrt{2} + 2\sqrt{2}\).` },
        { t: R`\(\sqrt{10}\)`, why: R`Tiada hukum untuk tambah: \(\sqrt{a} + \sqrt{b} \ne \sqrt{a + b}\).` },
        { t: '4', why: R`\(\sqrt{2} \times \sqrt{8} = 4\), tetapi soalan menambah.` }] },
      { q: R`Nilaikan \((\sqrt{7} + \sqrt{3})(\sqrt{7} - \sqrt{3})\).`, kind: 'num', answer: 4,
        wrong: [{ value: 10, feedback: R`\((p + q)(p - q) = p^2 - q^2\): \(7 - 3\), bukan \(7 + 3\).` }, { value: 2, feedback: R`\((\sqrt{7})^2 = 7\), bukan \(\sqrt{7}\). Jadi \(7 - 3\).` }],
        right: R`Betul. \(7 - 3 = 4\).` },
      { q: R`Yang manakah sama dengan \(2\sqrt{3}\)?`, kind: 'mcq', options: [
        { t: R`\(\sqrt{12}\)`, ok: true, why: R`Betul. \(\sqrt{12} = \sqrt{4 \times 3} = 2\sqrt{3}\).` },
        { t: R`\(\sqrt{6}\)`, why: R`\(2\sqrt{3} = \sqrt{2^2 \times 3}\); 2 dikuasaduakan apabila dimasukkan ke dalam punca.` },
        { t: R`\(\sqrt[2]{3}\)`, why: R`\(\sqrt[2]{3}\) ialah \(\sqrt{3}\). \(2\sqrt{3}\) bermaksud 2 darab \(\sqrt{3}\).` },
        { t: R`\(2 + \sqrt{3}\)`, why: R`\(2\sqrt{3}\) ialah pendaraban, bukan tambah.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 4.3 Hukum Logaritma
export const L4_3 = {
  minutes: 14,
  cards: [
    { kind: 'hook', title: 'Cabaran: soalan terbalik',
      html: R`<p>Kita tahu \(2^3 = 8\). Sekarang terbalikkan soalan:</p>
        <div class="lx-machine"><span>2<sup>?</sup> = 64</span></div>`,
      ask: { q: R`2 dikuasakan berapa untuk mendapat 64?`, kind: 'num', answer: 6,
        wrong: [{ value: 32, feedback: R`Itu \(64 \div 2\). Kita cari <b>indeks</b>: berapa kali 2 didarab untuk mendapat 64?` }, { value: 8, feedback: R`\(8^2 = 64\), tetapi asasnya mesti 2. \(2^? = 64\).` }],
        hint: R`\(2, 4, 8, 16, 32, 64\): kira berapa kali darab 2.`,
        right: R`Betul. \(2^6 = 64\), dan kita tulis \(\log_2 64 = 6\). <b>Logaritma ialah indeks yang dicari.</b>` } },

    { kind: 'learn', title: 'Bentuk indeks ⇔ logaritma', concept: 'Bentuk indeks dan bentuk logaritma',
      ask: { q: R`Cari \(\log_5 125\).`, kind: 'num', answer: 3,
        wrong: [{ value: 25, feedback: R`Itu \(125 \div 5\). \(\log_5 125\) bertanya: 5 dikuasakan berapa ialah 125?` }, { value: 625, feedback: R`Itu \(5 \times 125\). Logaritma memberi indeks: \(5^3 = 125\).` }],
        right: R`Betul. \(5^3 = 125 \iff \log_5 125 = 3\).` } },

    { kind: 'learn', title: 'Logaritma nombor negatif?', visual: 'Graf eksponen dan logaritma',
      lead: R`<p>Lengkung merah \(y = \log_a x\) ialah pantulan \(y = a^x\) pada \(y = x\). Perhatikan di mana lengkung merah <b>wujud</b>.</p>`,
      ask: { q: R`Apakah nilai \(\log_2(-4)\)?`, kind: 'mcq', options: [
        { t: 'Tidak tertakrif', ok: true, why: R`Betul. \(2^x\) sentiasa positif, jadi tiada \(x\) dengan \(2^x = -4\).` },
        { t: R`\(-2\)`, why: R`\(2^{-2} = \tfrac{1}{4}\), bukan \(-4\). Indeks negatif memberi salingan, bukan nilai negatif.` },
        { t: '2', why: R`\(2^2 = 4\), bukan \(-4\).` },
        { t: '0', why: R`\(\log_2 1 = 0\). Bagi \(-4\), tiada indeks yang memberi nombor negatif.` }] } },

    { kind: 'learn', title: 'Hukum logaritma', concept: 'Membuktikan hukum logaritma',
      ask: { q: R`\(\log_2 8 + \log_2 4 = \log_2 N\). Cari \(N\).`, kind: 'num', answer: 32,
        wrong: [{ value: 12, feedback: R`Tambah logaritma bermaksud <b>darab</b> nombor: \(\log_2(8 \times 4)\).` }, { value: 5, feedback: R`5 ialah nilai \(\log_2 N\). Soalan meminta \(N\) sendiri: \(N = 2^5\).` }],
        right: R`Betul. \(\log_2(8 \times 4) = \log_2 32\). Semak: \(3 + 2 = 5 = \log_2 32\) ✓` } },

    { kind: 'learn', title: 'Gabungkan menjadi satu log', concept: 'Mempermudahkan ungkapan logaritma',
      ask: { q: R`Nilaikan \(3\lg 2 + \lg 125\).`, kind: 'num', answer: 3,
        wrong: [{ value: 1000, feedback: R`\(\lg 1000\) betul, tetapi nilainya ialah 3, kerana \(10^3 = 1000\).` }],
        hint: R`\(3\lg 2 = \lg 8\). Kemudian \(\lg 8 + \lg 125 = \lg(8 \times 125)\).`,
        right: R`Betul. \(\lg 8 + \lg 125 = \lg 1000 = 3\).` } },

    { kind: 'learn', title: 'Penukaran asas', concept: 'Penukaran asas',
      ask: { q: R`Nilaikan \(\log_9 3\).`, kind: 'mcq', options: [
        { t: R`\(\tfrac{1}{2}\)`, ok: true, why: R`Betul. \(\log_9 3 = \dfrac{1}{\log_3 9} = \dfrac{1}{2}\). Semak: \(9^{\frac{1}{2}} = 3\) ✓` },
        { t: '2', why: R`Itu \(\log_3 9\). Asas dan nombor bertukar tempat, jadi ambil salingan.` },
        { t: '3', why: R`\(9^3 = 729\). Kita perlu \(9^? = 3\).` },
        { t: R`\(\tfrac{1}{3}\)`, why: R`\(9^{\frac{1}{3}} \approx 2.08\). Cuba \(\sqrt{9}\).` }] } },

    { kind: 'learn', title: 'Persamaan logaritma', concept: 'Persamaan dan masalah logaritma',
      ask: { q: R`Selesaikan \(\log_3 x + \log_3(x - 8) = 2\).`, kind: 'mcq', options: [
        { t: R`\(x = 9\)`, ok: true, why: R`Betul. \(x(x - 8) = 9 \Rightarrow (x - 9)(x + 1) = 0\). \(x = -1\) dibuang kerana \(\log_3(-1)\) tidak tertakrif.` },
        { t: R`\(x = 9\) atau \(x = -1\)`, why: R`Semak setiap jawapan dalam logaritma asal: \(\log_3(-1)\) tidak tertakrif.` },
        { t: R`\(x = -1\)`, why: R`Logaritma nombor negatif tidak tertakrif, jadi \(-1\) mesti dibuang.` },
        { t: R`\(x = 5\)`, why: R`\(2\) bermaksud \(3^2 = 9\), bukan 2. \(x(x - 8) = 9\).` }] } },

    { kind: 'example', title: 'Contoh: permudahkan', example: 2, lead: R`<p>Hukum kuasa dahulu, kemudian hukum hasil bahagi.</p>` },

    { kind: 'fade', title: 'Giliran kamu: buang jawapan tidak sah', example: 4,
      lead: R`<p>Kuadratik sudah diselesaikan. Pilih jawapan yang sah.</p>`,
      ask: { q: R`\(x = 4\) atau \(x = -2\). Jawapan bagi \(\log_2 x + \log_2(x - 2) = 3\) ialah`, kind: 'mcq', options: [
        { t: R`\(x = 4\) sahaja`, ok: true, why: R`Betul. \(\log_2(-2)\) tidak tertakrif.` },
        { t: R`\(x = 4\) atau \(x = -2\)`, why: R`Masukkan \(x = -2\): \(\log_2(-2)\) tidak tertakrif.` },
        { t: R`\(x = -2\) sahaja`, why: R`\(x = 4\) sah: \(\log_2 4 + \log_2 2 = 3\).` }] } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Gabungkan menjadi satu logaritma, tukar ke bentuk indeks, kemudian semak domain.</p>`,
      ask: { q: R`Selesaikan \(\lg x + \lg(x + 3) = 1\).`, kind: 'num', answer: 2,
        wrong: [{ value: -5, feedback: R`\(\lg(-5)\) tidak tertakrif. Buang jawapan ini.` }, { value: 7, feedback: R`\(\lg\) asas 10, jadi \(x(x + 3) = 10^1 = 10\).` }],
        hint: R`\(\lg x(x + 3) = 1 \Rightarrow x^2 + 3x = 10\).`,
        right: R`Betul. \(x^2 + 3x - 10 = 0 \Rightarrow (x + 5)(x - 2) = 0\); buang \(-5\), jadi \(x = 2\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(\log_a 1\) bersamaan`, kind: 'mcq', options: [
        { t: '0', ok: true, why: R`Betul. \(a^0 = 1\).` },
        { t: '1', why: R`Itu \(\log_a a\). Untuk mendapat 1, indeksnya 0.` },
        { t: R`\(a\)`, why: R`Logaritma memberi indeks, bukan asas.` }] },
      { q: R`Cari \(\log_4 64\).`, kind: 'num', answer: 3,
        wrong: [{ value: 16, feedback: R`Itu \(64 \div 4\). Cari indeks: \(4^? = 64\).` }],
        right: R`Betul. \(4^3 = 64\).` },
      { q: R`\(\lg(x + y)\) sama dengan`, kind: 'mcq', options: [
        { t: 'Tidak boleh dipecahkan', ok: true, why: R`Betul. Hukum hasil darab hanya untuk \(\lg(xy)\).` },
        { t: R`\(\lg x + \lg y\)`, why: R`Itu \(\lg(xy)\), untuk darab, bukan tambah.` },
        { t: R`\(\lg x \times \lg y\)`, why: R`Tiada hukum seperti ini.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 4.4 Aplikasi Indeks, Surd dan Logaritma
export const L4_4 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: bilakah simpanan berganda?',
      html: R`<p>RM5000 disimpan dengan <b>faedah kompaun 4% setahun</b>: \(A = 5000(1.04)^t\).</p>
        <div class="lx-machine"><span>RM5000</span><span>→ ? tahun →</span><span>RM10 000</span></div>
        <p>Teka dahulu.</p>`,
      ask: { q: R`Kira-kira berapa tahun sehingga simpanan melebihi RM10 000?`, kind: 'mcq', options: [
        { t: '18 tahun', ok: true, why: R`Betul. Faedah kompaun bertambah atas faedah, jadi lebih cepat daripada 25 tahun. Untuk mengira tepat, kita selesaikan \(1.04^t = 2\) dengan logaritma.` },
        { t: '25 tahun', why: R`Itu faedah <b>mudah</b> (RM200 setahun). Faedah kompaun juga mendapat faedah atas faedah, jadi lebih cepat.` },
        { t: '50 tahun', why: R`Terlalu lama: walaupun faedah mudah hanya mengambil 25 tahun.` },
        { t: '2 tahun', why: R`4% setahun hanya RM200 pada tahun pertama.` }] } },

    { kind: 'learn', title: 'Ambil log kedua-dua belah', concept: 'Mengambil logaritma kedua-dua belah',
      ask: { q: R`Selesaikan \(2^x = 15\), betul kepada 3 tempat perpuluhan.`, kind: 'num', answer: 3.907, tol: 0.0006,
        wrong: [{ value: 7.5, feedback: R`Bahagi tidak membatalkan kuasa. \(x = \dfrac{\lg 15}{\lg 2}\).` }, { value: 0.875, feedback: R`Itu \(\lg \tfrac{15}{2}\). Kira \(\lg 15\) dan \(\lg 2\) berasingan, kemudian bahagi.` }],
        hint: R`\(x \lg 2 = \lg 15\), jadi \(x = \dfrac{\lg 15}{\lg 2}\). Gunakan kalkulator.`,
        right: R`Betul. \(x = \dfrac{\lg 15}{\lg 2} = 3.907\). Semak: \(2^{3.907} \approx 15\) ✓` } },

    { kind: 'learn', title: 'Tafsir dalam konteks', visual: 'Masa untuk simpanan berganda',
      lead: R`<p>Gerakkan kadar faedah \(r\). Titik pada garis RM10 000 menunjukkan bila wang berganda. Faedah dikreditkan setiap tahun, jadi jawapan mesti <b>bilangan tahun penuh</b>.</p>`,
      ask: { q: R`Pada kadar 6% setahun, selepas berapa tahun penuh simpanan mula melebihi RM10 000?`, kind: 'num', answer: 12,
        wrong: [{ value: 11, feedback: R`\(t = \dfrac{\ln 2}{\ln 1.06} = 11.90\). Selepas 11 tahun belum cukup: \(1.06^{11} = 1.898\).` }, { value: 11.9, feedback: R`11.90 ialah jawapan algebra, tetapi faedah dikreditkan setiap tahun. Bundarkan ke atas.` }],
        right: R`Betul. \(t = 11.90\), jadi selepas 12 tahun penuh. Semak: \(1.06^{12} = 2.012 > 2\) ✓` } },

    { kind: 'learn', title: 'Logaritma jati, ln',
      lead: R`<p>\(\ln x = \log_e x\), dengan \(e \approx 2.71828\). Kerana \(\ln e^x = x\), persamaan dengan \(e\) paling mudah diselesaikan dengan \(\ln\):</p>
        \[e^x = N \iff x = \ln N\]`,
      ask: { q: R`Selesaikan \(e^x = 5\), betul kepada 3 tempat perpuluhan.`, kind: 'num', answer: 1.609, tol: 0.0006,
        wrong: [{ value: 0.699, feedback: R`Itu \(\lg 5\) (asas 10). Asas di sini ialah \(e\): gunakan \(\ln\).` }, { value: 1.839, feedback: R`\(5 \div e\) tidak membatalkan kuasa. \(x = \ln 5\).` }],
        right: R`Betul. \(x = \ln 5 = 1.609\).` } },

    { kind: 'example', title: 'Contoh: asas tidak boleh disamakan', example: 0, lead: R`<p>3 dan 20 tidak boleh ditulis dengan asas yang sama. Ambil \(\lg\).</p>` },

    { kind: 'fade', title: 'Giliran kamu: pereputan', example: 3,
      lead: R`<p>\(e^{-0.05t} = 0.25\) sudah diasingkan. Langkah terakhir untuk kamu.</p>`,
      ask: { q: R`\(-0.05t = \ln 0.25\). Cari \(t\) (2 tempat perpuluhan).`, kind: 'num', answer: 27.73, tol: 0.006,
        wrong: [{ value: -27.73, feedback: R`\(\ln 0.25\) negatif, dan dibahagi dengan \(-0.05\) yang juga negatif, jadi \(t\) positif.` }, { value: 5, feedback: R`\(0.25 \div 0.05 = 5\) tidak menggunakan \(\ln\). \(t = \dfrac{\ln 0.25}{-0.05}\).` }],
        right: R`Betul. \(t = \dfrac{\ln 4}{0.05} = 27.73\) hari.` } },

    { kind: 'try', title: 'Cuba sendiri: kuadratik dalam eˣ', lead: R`<p>Biar \(u = e^x\). Maka \(e^{2x} = u^2\).</p>`,
      ask: { q: R`Selesaikan \(e^{2x} - 7e^x + 12 = 0\).`, kind: 'mcq', options: [
        { t: R`\(x = \ln 3\) atau \(x = \ln 4\)`, ok: true, why: R`Betul. \((u - 3)(u - 4) = 0\), jadi \(e^x = 3\) atau \(e^x = 4\).` },
        { t: R`\(x = 3\) atau \(x = 4\)`, why: R`Itu nilai \(u = e^x\). Langkah terakhir: \(x = \ln u\).` },
        { t: R`\(x = \ln 12\)`, why: R`Faktorkan kuadratik: \(u^2 - 7u + 12 = (u - 3)(u - 4)\).` },
        { t: R`\(x = -3\) atau \(x = -4\)`, why: R`Tanda: \((u - 3)(u - 4) = 0\) memberi \(u = 3, 4\). Lagipun \(e^x\) sentiasa positif.` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Penyelesaian \(5^x = 40\) ialah`, kind: 'mcq', options: [
        { t: R`\(x = \dfrac{\lg 40}{\lg 5}\)`, ok: true, why: R`Betul. Ambil \(\lg\): \(x \lg 5 = \lg 40\).` },
        { t: R`\(x = \dfrac{40}{5}\)`, why: R`Bahagi tidak membatalkan kuasa: \(5^8\) jauh lebih besar daripada 40.` },
        { t: R`\(x = \lg \dfrac{40}{5}\)`, why: R`Pembahagian logaritma bukan logaritma hasil bahagi.` }] },
      { q: R`Simpanan bertambah 5% setahun: \(1.05^t > 2\). Berapakah bilangan tahun penuh terkecil?`, kind: 'num', answer: 15,
        wrong: [{ value: 14, feedback: R`\(t = \dfrac{\ln 2}{\ln 1.05} = 14.21\). Selepas 14 tahun belum cukup, jadi 15.` }],
        right: R`Betul. \(t = 14.21\), jadi 15 tahun penuh.` },
      { q: R`\(\ln e^3\) bersamaan`, kind: 'mcq', options: [
        { t: '3', ok: true, why: R`Betul. \(\ln\) membatalkan \(e^{(\ldots)}\).` },
        { t: R`\(e^3\)`, why: R`\(\ln\) ialah songsang bagi \(e^x\), jadi ia memberi indeks.` },
        { t: '1', why: R`\(\ln e = 1\), tetapi di sini \(e^3\): \(\ln e^3 = 3\ln e = 3\).` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};
