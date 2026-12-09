// T5 Bab 6 Fungsi Trigonometri: interactive lessons. Explanations, visuals and worked examples come from
// app/addmath/src/content/notes/t5-6/s6.js by title or index; only the challenges and checks are written here.
// Card and check shapes: see t4-1.js. Checks never reuse a number already worked in the note text.
// Malaysian notation through the note macros: \kos \sek \kosek \kot.
const R = String.raw;

// 6.1 Sudut Positif dan Sudut Negatif
export const L6_1 = {
  minutes: 10,
  cards: [
    { kind: 'hook', title: 'Cabaran: kipas berputar',
      html: R`<p>Satu bilah kipas bermula pada paksi-\(x\) positif dan berputar <b>450°</b> lawan arah jam.</p>
        <div class="lx-machine"><span>0°</span><span>→ 360° (satu pusingan)</span><span>→ 450°</span></div>`,
      ask: { q: R`Di manakah bilah itu berhenti?`, kind: 'mcq', options: [
        { t: R`Pada paksi-\(y\) positif`, ok: true, why: R`Betul. \(450^\circ - 360^\circ = 90^\circ\): satu pusingan penuh, kemudian suku pusingan lagi. Sudut boleh melebihi 360°.` },
        { t: 'Dalam sukuan II', why: R`Sukuan II ialah antara 90° dan 180°. \(450^\circ - 360^\circ = 90^\circ\) tepat, iaitu pada paksi.` },
        { t: R`Pada paksi-\(x\) negatif`, why: R`Itu 180° (atau 540°). Tolak satu pusingan: \(450^\circ - 360^\circ = 90^\circ\).` },
        { t: 'Dalam sukuan I', why: R`Kipas sudah melepasi satu pusingan penuh dan berhenti tepat pada 90°.` }] } },

    { kind: 'learn', title: 'Sudut positif dan negatif', concept: 'Mewakilkan sudut dalam satah Cartes', visual: 'Putaran lengan terminal',
      ask: { q: R`Dalam sukuan manakah sudut \(-200^\circ\)?`, kind: 'mcq', options: [
        { t: 'Sukuan II', ok: true, why: R`Betul. \(-200^\circ + 360^\circ = 160^\circ\), iaitu sukuan II.` },
        { t: 'Sukuan III', why: R`Sudut negatif berputar <b>ikut arah jam</b>. Dari paksi-\(x\) positif, 200° ikut arah jam berakhir di 160°, sukuan II.` },
        { t: 'Sukuan IV', why: R`\(-200^\circ\) melepasi \(-90^\circ\) dan \(-180^\circ\). Tambah 360°: 160°.` },
        { t: 'Sukuan I', why: R`Semak: \(-200^\circ + 360^\circ = 160^\circ\), lebih daripada 90°.` }] } },

    { kind: 'learn', title: 'Darjah dan radian',
      lead: R`<p>\(\pi \text{ rad} = 180^\circ\). Untuk menukar radian kepada darjah, gantikan \(\pi\) dengan \(180^\circ\).</p><p>Contoh: \(\dfrac{\pi}{6} = \dfrac{180^\circ}{6} = 30^\circ\).</p>`,
      ask: { q: R`Tukarkan \(\dfrac{3\pi}{4}\) rad kepada darjah.`, kind: 'num', answer: 135,
        wrong: [{ value: 540, feedback: R`\(3 \times 180^\circ = 540^\circ\), kemudian bahagi dengan 4.` }, { value: 2.36, feedback: R`2.36 ialah nilai radian dalam perpuluhan. Soalan meminta darjah: gantikan \(\pi\) dengan 180°.` }, { value: 240, feedback: R`\(\dfrac{4\pi}{3}\) ialah 240°. Di sini \(\dfrac{3 \times 180^\circ}{4}\).` }],
        right: R`Betul. \(\dfrac{3 \times 180^\circ}{4} = 135^\circ\).` } },

    { kind: 'example', title: 'Contoh: lengan terminal sama', example: 1, lead: R`<p>Tambah atau tolak satu pusingan, \(2\pi\), untuk mendapat sudut dengan lengan terminal yang sama.</p>` },

    { kind: 'fade', title: 'Giliran kamu: roda berputar', example: 2,
      lead: R`<p>Hampir siap. Kenal pasti sukuan kedudukan akhir.</p>`,
      ask: { q: R`\(-780^\circ \equiv 300^\circ\). Dalam sukuan manakah ia?`, kind: 'mcq', options: [
        { t: 'Sukuan IV', ok: true, why: R`Betul. 300° berada antara 270° dan 360°.` },
        { t: 'Sukuan III', why: R`Sukuan III ialah 180°–270°. 300° melepasi 270°.` },
        { t: 'Sukuan I', why: R`\(-60^\circ\) dan 300° sama lengan terminal: di bawah paksi-\(x\) positif.` }] } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Tambah 360° berulang kali sehingga sudut menjadi positif.</p>`,
      ask: { q: R`Cari sudut positif terkecil yang mempunyai lengan terminal sama dengan \(-500^\circ\).`, kind: 'num', answer: 220,
        wrong: [{ value: -140, feedback: R`Masih negatif. Tambah 360° sekali lagi.` }, { value: 140, feedback: R`\(-500^\circ + 360^\circ = -140^\circ\), bukan \(140^\circ\). Tambah 360° lagi.` }, { value: 500, feedback: R`500° ialah putaran lawan arah, lengan terminal berbeza. Tambah 360° pada \(-500^\circ\).` }],
        right: R`Betul. \(-500^\circ + 720^\circ = 220^\circ\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Sudut negatif bermaksud lengan terminal berputar`, kind: 'mcq', options: [
        { t: 'Ikut arah jam', ok: true, why: R`Betul.` },
        { t: 'Lawan arah jam', why: R`Itu sudut positif.` },
        { t: 'Kurang daripada satu pusingan', why: R`Tanda menunjukkan arah, bukan saiz putaran.` }] },
      { q: R`Tukarkan \(\dfrac{5\pi}{6}\) rad kepada darjah.`, kind: 'num', answer: 150,
        wrong: [{ value: 216, feedback: R`Itu \(\dfrac{6\pi}{5}\). Di sini \(\dfrac{5 \times 180^\circ}{6}\).` }, { value: 900, feedback: R`Bahagi dengan 6: \(900^\circ \div 6\).` }],
        right: R`Betul. \(\dfrac{5 \times 180^\circ}{6} = 150^\circ\).` },
      { q: R`Sudut manakah mempunyai lengan terminal sama dengan \(50^\circ\)?`, kind: 'mcq', options: [
        { t: R`\(410^\circ\)`, ok: true, why: R`Betul. \(50^\circ + 360^\circ\).` },
        { t: R`\(-50^\circ\)`, why: R`\(-50^\circ\) berada dalam sukuan IV. Sudut sama lengan berbeza dengan 360°: \(50^\circ - 360^\circ = -310^\circ\).` },
        { t: R`\(130^\circ\)`, why: R`\(180^\circ - 50^\circ\) memberi sudut rujukan sama, bukan lengan terminal sama.` },
        { t: R`\(310^\circ\)`, why: R`\(360^\circ - 50^\circ\) berada dalam sukuan IV.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 6.2 Nisbah Trigonometri bagi Sebarang Sudut
export const L6_2 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: melangkaui segi tiga',
      html: R`<p>Titik \(P\) bergerak di atas bulatan berjejari 1 berpusat di asalan. Lengan \(OP\) membuat sudut <b>150°</b> dengan paksi-\(x\) positif.</p>
        <div class="lx-machine"><span>0° → (1, 0)</span><span>90° → (0, 1)</span><span>150° → (?, ?)</span></div>`,
      ask: { q: R`Koordinat-\(y\) titik \(P\) pada 150° adalah`, kind: 'mcq', options: [
        { t: 'Positif', ok: true, why: R`Betul. 150° dalam sukuan II, di atas paksi-\(x\). Koordinat-\(y\) ialah \(\sin 150^\circ = \tfrac{1}{2}\), positif.` },
        { t: 'Negatif', why: R`150° belum melepasi 180°, jadi \(P\) masih di atas paksi-\(x\).` },
        { t: 'Sifar', why: R`Koordinat-\(y\) sifar hanya pada 0°, 180° dan 360°.` }] } },

    { kind: 'learn', title: 'Sek, kosek, kot', concept: 'Sekan, kosekan dan kotangen',
      ask: { q: R`Diberi \(\kos\theta = 0.8\). Cari \(\sek\theta\).`, kind: 'num', answer: 1.25,
        wrong: [{ value: 0.2, feedback: R`\(\sek\theta\) bukan \(1 - \kos\theta\). Ia salingan: \(\dfrac{1}{\kos\theta}\).` }, { value: -0.8, feedback: R`Salingan, bukan negatif: \(\sek\theta = \dfrac{1}{0.8}\).` }, { value: 1.667, feedback: R`Itu \(\dfrac{1}{0.6} = \kosek\theta\) jika \(\sin\theta = 0.6\). Sek ialah salingan bagi <b>kos</b>.` }],
        right: R`Betul. \(\sek\theta = \dfrac{1}{0.8} = 1.25\).` } },

    { kind: 'learn', title: 'Sebarang sudut: tanda dan sudut rujukan', concept: 'Nilai bagi sebarang sudut', visual: 'Bulatan unit',
      ask: { q: R`Cari nilai tepat \(\sin 210^\circ\).`, kind: 'mcq', options: [
        { t: R`\(-\tfrac{1}{2}\)`, ok: true, why: R`Betul. Sukuan III, \(\alpha = 30^\circ\), dan \(\sin\) negatif dalam sukuan III.` },
        { t: R`\(\tfrac{1}{2}\)`, why: R`Tanda: dalam sukuan III hanya \(\tan\) positif.` },
        { t: R`\(-\tfrac{\sqrt{3}}{2}\)`, why: R`Sudut rujukan \(210^\circ - 180^\circ = 30^\circ\), dan \(\sin 30^\circ = \tfrac12\), bukan \(\tfrac{\sqrt3}{2}\).` },
        { t: R`\(\tfrac{\sqrt{3}}{2}\)`, why: R`Sudut rujukan 30°, dan tanda negatif dalam sukuan III.` }] } },

    { kind: 'learn', title: 'Sudut pelengkap',
      lead: R`<p>Dalam segi tiga tegak, sisi bertentangan bagi \(\theta\) ialah sisi bersebelahan bagi \(90^\circ - \theta\). Jadi \(\sin\theta = \kos(90^\circ - \theta)\), \(\tan\theta = \kot(90^\circ - \theta)\) dan \(\sek\theta = \kosek(90^\circ - \theta)\).</p>`,
      ask: { q: R`\(\sin 20^\circ = \kos\theta\), dengan \(\theta\) tirus. Cari \(\theta\).`, kind: 'num', answer: 70,
        wrong: [{ value: 160, feedback: R`\(180^\circ - 20^\circ\) memberi \(\sin\) yang sama. Sudut <b>pelengkap</b> ialah \(90^\circ - 20^\circ\).` }, { value: 20, feedback: R`\(\kos 20^\circ \approx 0.940\), tetapi \(\sin 20^\circ \approx 0.342\). Gunakan \(90^\circ - 20^\circ\).` }],
        right: R`Betul. \(\sin 20^\circ = \kos 70^\circ\).` } },

    { kind: 'example', title: 'Contoh: tanpa kalkulator', example: 1, lead: R`<p>Untuk setiap sudut: cari sukuan, sudut rujukan, kemudian tanda.</p>` },

    { kind: 'fade', title: 'Giliran kamu: kosek', example: 2,
      lead: R`<p>\(\sin\theta = -\tfrac{12}{13}\) sudah ditemui. Langkah terakhir: \(\kosek\theta\).</p>`,
      ask: { q: R`Jika \(\sin\theta = -\tfrac{12}{13}\), maka \(\kosek\theta =\)`, kind: 'mcq', options: [
        { t: R`\(-\tfrac{13}{12}\)`, ok: true, why: R`Betul. Salingan kekalkan tanda: \(\dfrac{1}{-12/13}\).` },
        { t: R`\(\tfrac{13}{12}\)`, why: R`Salingan tidak menukar tanda. \(\sin\theta\) negatif, jadi \(\kosek\theta\) juga negatif.` },
        { t: R`\(-\tfrac{13}{5}\)`, why: R`Itu \(\dfrac{1}{\kos\theta}\) jika \(\kos\theta = -\tfrac{5}{13}\), iaitu \(\sek\theta\). Kosek ialah salingan bagi sin.` }] } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Ingat "Semua Sin Tan Kos": dalam sukuan manakah \(\tan\) negatif?</p>`,
      ask: { q: R`Selesaikan \(\tan\theta = -1\) bagi \(90^\circ \le \theta \le 180^\circ\).`, kind: 'num', answer: 135,
        wrong: [{ value: 45, feedback: R`45° ialah sudut rujukan, tetapi \(\tan 45^\circ = 1\). Dalam sukuan II: \(180^\circ - 45^\circ\).` }, { value: 225, feedback: R`225° di luar julat, dan \(\tan 225^\circ = +1\) (sukuan III).` }, { value: -45, feedback: R`\(-45^\circ\) di luar julat \(90^\circ\)–\(180^\circ\). Gunakan \(180^\circ - 45^\circ\).` }],
        right: R`Betul. \(\alpha = 45^\circ\), sukuan II: \(180^\circ - 45^\circ = 135^\circ\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Nilai tepat \(\kos 300^\circ\) ialah`, kind: 'mcq', options: [
        { t: R`\(\tfrac{1}{2}\)`, ok: true, why: R`Betul. Sukuan IV, \(\alpha = 60^\circ\), \(\kos\) positif.` },
        { t: R`\(-\tfrac{1}{2}\)`, why: R`Dalam sukuan IV, \(\kos\) positif.` },
        { t: R`\(\tfrac{\sqrt{3}}{2}\)`, why: R`\(\alpha = 360^\circ - 300^\circ = 60^\circ\), dan \(\kos 60^\circ = \tfrac12\).` }] },
      { q: R`Nilaikan \(\sek 60^\circ\).`, kind: 'num', answer: 2,
        wrong: [{ value: 0.5, feedback: R`Itu \(\kos 60^\circ\). \(\sek 60^\circ = \dfrac{1}{\kos 60^\circ}\).` }],
        right: R`Betul. \(\dfrac{1}{1/2} = 2\).` },
      { q: R`Dalam sukuan manakah \(\sin\) dan \(\kos\) kedua-duanya negatif?`, kind: 'mcq', options: [
        { t: 'Sukuan III', ok: true, why: R`Betul. Kedua-dua koordinat negatif; hanya \(\tan\) positif.` },
        { t: 'Sukuan II', why: R`Dalam sukuan II, \(\sin\) positif.` },
        { t: 'Sukuan IV', why: R`Dalam sukuan IV, \(\kos\) positif.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 6.3 Graf Fungsi Sinus, Kosinus dan Tangen
export const L6_3 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: kincir ria',
      html: R`<p>Ketinggian sebuah kerusi kincir ria (meter) ialah \(h = 10 + 8\sin x\), dengan \(x\) sudut putaran.</p>
        <div class="lx-machine"><span>sin x: −1 hingga 1</span><span>h maksimum = ?</span></div>`,
      ask: { q: R`Berapakah ketinggian maksimum kerusi itu (m)?`, kind: 'num', answer: 18,
        wrong: [{ value: 8, feedback: R`8 ialah amplitud (separuh tinggi turun naik). Tambah aras tengah 10.` }, { value: 10, feedback: R`10 ialah aras tengah, apabila \(\sin x = 0\). Maksimum apabila \(\sin x = 1\).` }, { value: 80, feedback: R`\(h = 10 + 8\sin x\): tambah, bukan darab. Apabila \(\sin x = 1\), \(h = 10 + 8\).` }],
        right: R`Betul. Apabila \(\sin x = 1\), \(h = 18\) m. Graf sinus memodelkan gerakan berkala seperti ini.` } },

    { kind: 'learn', title: 'Kesan a, b dan c', concept: 'Graf y = a sin bx + c dan rakan-rakannya', visual: 'Kesan a, b dan c',
      ask: { q: R`Apakah kala bagi \(y = 4\kos 3x - 1\)?`, kind: 'mcq', options: [
        { t: R`\(120^\circ\)`, ok: true, why: R`Betul. Kala \(= \dfrac{360^\circ}{3}\). Amplitud (4) dan anjakan (−1) tidak mengubah kala.` },
        { t: R`\(1080^\circ\)`, why: R`\(b = 3\) bermaksud 3 kitaran dalam 360°, jadi setiap kitaran lebih <b>pendek</b>: \(360^\circ \div 3\).` },
        { t: R`\(360^\circ\)`, why: R`\(b\) mengubah kala. Hanya \(y = \kos x\) (\(b = 1\)) berkala 360°.` },
        { t: R`\(90^\circ\)`, why: R`Kala bergantung pada \(b = 3\), bukan amplitud 4: \(360^\circ \div 3\).` }] } },

    { kind: 'learn', title: 'Nilai maksimum dan minimum',
      lead: R`<p>Bagi \(y = a\sin bx + c\): maksimum \(= |a| + c\), minimum \(= -|a| + c\). Pemalar \(b\) tidak mengubah kedua-duanya.</p>`,
      ask: { q: R`Cari nilai minimum bagi \(y = 5\sin 2x + 2\).`, kind: 'num', answer: -3,
        wrong: [{ value: 7, feedback: R`Itu nilai maksimum, \(5 + 2\). Minimum: \(-5 + 2\).` }, { value: -7, feedback: R`Minimum ialah \(-|a| + c = -5 + 2\), bukan \(-5 - 2\).` }, { value: -5, feedback: R`Jangan lupa anjakan \(+2\): \(-5 + 2\).` }],
        right: R`Betul. \(-5 + 2 = -3\).` } },

    { kind: 'learn', title: 'Graf nilai mutlak',
      lead: R`<p>Bagi \(y = |a\sin bx|\), bahagian graf di bawah paksi-\(x\) dipantulkan ke atas. Graf tidak pernah negatif, dan kalanya menjadi separuh.</p>`,
      ask: { q: R`Apakah julat \(y = |3\sin x|\) bagi \(0^\circ \le x \le 360^\circ\)?`, kind: 'mcq', options: [
        { t: R`\(0 \le y \le 3\)`, ok: true, why: R`Betul. Nilai mutlak tidak pernah negatif, dan nilai terbesar ialah 3.` },
        { t: R`\(-3 \le y \le 3\)`, why: R`Itu julat \(y = 3\sin x\). Nilai mutlak memantulkan bahagian negatif ke atas.` },
        { t: R`\(0 \le y \le 1\)`, why: R`Amplitud 3 masih berlaku: \(|3 \times 1| = 3\).` }] } },

    { kind: 'learn', title: 'Kira penyelesaian dengan graf', concept: 'Menyelesaikan persamaan dengan kaedah graf',
      lead: R`<p>Lakar \(y = 2\sin x\) dan garis \(y = 1 - \dfrac{x}{240^\circ}\) (dari \((0^\circ, 1)\) hingga \((360^\circ, -0.5)\)) pada paksi yang sama.</p>`,
      ask: { q: R`Berapakah bilangan penyelesaian bagi \(2\sin x = 1 - \dfrac{x}{240^\circ}\) untuk \(0^\circ \le x \le 360^\circ\)?`, kind: 'num', answer: 3,
        wrong: [{ value: 2, feedback: R`Semak hujung kanan: pada 270°, lengkung (−2) di bawah garis (−0.125); pada 360°, lengkung (0) di atas garis (−0.5). Itu satu lagi persilangan.` }, { value: 1, feedback: R`Bandingkan di 0°, 90°, 180°, 270° dan 360°: setiap kali kedudukan lengkung dan garis bertukar, ada satu persilangan.` }, { value: 4, feedback: R`Pada 90°–270°, lengkung turun dari 2 ke −2 dan memotong garis sekali sahaja.` }],
        right: R`Betul. Persilangan di sekitar 26°, 172° dan 347°.` } },

    { kind: 'example', title: 'Contoh: lakar dan julat', example: 1, lead: R`<p>Perhatikan bagaimana \(a\) dan \(c\) menentukan julat.</p>` },

    { kind: 'fade', title: 'Giliran kamu: graf |sin 2x|', example: 2,
      lead: R`<p>Kala dan bonggol sudah diterangkan. Langkah terakhir: julat.</p>`,
      ask: { q: R`Julat \(y = |\sin 2x|\) bagi \(0^\circ \le x \le 360^\circ\) ialah`, kind: 'mcq', options: [
        { t: R`\(0 \le y \le 1\)`, ok: true, why: R`Betul. Amplitud 1, dan nilai mutlak tidak pernah negatif.` },
        { t: R`\(-1 \le y \le 1\)`, why: R`Nilai mutlak memantulkan bahagian negatif ke atas.` },
        { t: R`\(0 \le y \le 2\)`, why: R`2 dalam \(\sin 2x\) ialah \(b\), yang mengubah kala, bukan amplitud.` }] } },

    { kind: 'try', title: 'Cuba sendiri: graf tangen', lead: R`<p>Ingat: kala bagi \(\tan\) ialah \(\dfrac{180^\circ}{b}\), bukan \(\dfrac{360^\circ}{b}\).</p>`,
      ask: { q: R`Apakah kala bagi \(y = 2\tan 3x\)?`, kind: 'mcq', options: [
        { t: R`\(60^\circ\)`, ok: true, why: R`Betul. \(\dfrac{180^\circ}{3} = 60^\circ\).` },
        { t: R`\(120^\circ\)`, why: R`Itu menggunakan 360°. Graf tangen berulang setiap 180°.` },
        { t: R`\(90^\circ\)`, why: R`Pekali 2 tidak mengubah kala. \(\dfrac{180^\circ}{3}\).` },
        { t: R`\(540^\circ\)`, why: R`Bahagi dengan \(b\), bukan darab: \(180^\circ \div 3\).` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Apakah amplitud bagi \(y = -5\sin x + 1\)?`, kind: 'num', answer: 5,
        wrong: [{ value: -5, feedback: R`Amplitud ialah \(|a|\), sentiasa positif. Tanda negatif hanya memantulkan graf.` }, { value: 6, feedback: R`\(c = 1\) menganjak graf, tidak mengubah amplitud.` }],
        right: R`Betul. \(|-5| = 5\).` },
      { q: R`Kala bagi \(y = \kos\dfrac{x}{2}\) ialah`, kind: 'mcq', options: [
        { t: R`\(720^\circ\)`, ok: true, why: R`Betul. \(b = \tfrac12\), jadi \(\dfrac{360^\circ}{1/2} = 720^\circ\).` },
        { t: R`\(180^\circ\)`, why: R`\(b = \tfrac12\), bukan 2. Separuh kitaran dalam 360° bermaksud kala lebih <b>panjang</b>.` },
        { t: R`\(360^\circ\)`, why: R`\(b = \tfrac12\) mengubah kala: \(360^\circ \div \tfrac12\).` }] },
      { q: R`Julat \(y = \sin x + 3\) ialah`, kind: 'mcq', options: [
        { t: R`\(2 \le y \le 4\)`, ok: true, why: R`Betul. \(-1 + 3\) hingga \(1 + 3\).` },
        { t: R`\(-1 \le y \le 1\)`, why: R`Itu julat \(\sin x\). \(+3\) menganjak ke atas.` },
        { t: R`\(0 \le y \le 3\)`, why: R`Anjakan menambah 3 pada <b>kedua-dua</b> hujung: \(-1 + 3\) dan \(1 + 3\).` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 6.4 Identiti Asas
export const L6_4 = {
  minutes: 10,
  cards: [
    { kind: 'hook', title: 'Cabaran: kalkulator',
      html: R`<p>Gunakan kalkulator (mod darjah): \(\sin 40^\circ \approx 0.6428\) dan \(\kos 40^\circ \approx 0.7660\).</p>
        <div class="lx-machine"><span>(0.6428)² + (0.7660)² = ?</span></div>
        <p>Cuba juga dengan sudut lain.</p>`,
      ask: { q: R`Apakah nilai \(\sin^2 40^\circ + \kos^2 40^\circ\) (bundarkan kepada integer)?`, kind: 'num', answer: 1, tol: 0.01,
        wrong: [{ value: 1.4088, feedback: R`Itu \(\sin 40^\circ + \kos 40^\circ\) tanpa kuasa dua. Kuasa duakan setiap nilai dahulu.`, }, { value: 0, feedback: R`\(0.6428^2 \approx 0.413\) dan \(0.7660^2 \approx 0.587\). Tambah kedua-duanya.` }],
        right: R`Betul, 1. Bagi <b>setiap</b> sudut, \(\sin^2 A + \kos^2 A = 1\). Persamaan yang benar untuk semua sudut dipanggil <b>identiti</b>.` } },

    { kind: 'learn', title: 'Tiga identiti asas', concept: 'Tiga identiti asas', visual: 'Pythagoras dalam bulatan unit',
      ask: { q: R`Diberi \(\sin A = 0.6\). Cari \(\kos^2 A\).`, kind: 'num', answer: 0.64,
        wrong: [{ value: 0.4, feedback: R`Kuasa duakan dahulu: \(\kos^2 A = 1 - \sin^2 A = 1 - 0.36\).` }, { value: 0.8, feedback: R`0.8 ialah \(\kos A\) (bagi \(A\) tirus). Soalan meminta \(\kos^2 A\).` }, { value: 0.36, feedback: R`Itu \(\sin^2 A\). \(\kos^2 A = 1 - 0.36\).` }],
        right: R`Betul. \(\kos^2 A = 1 - 0.36 = 0.64\).` } },

    { kind: 'learn', title: '1 + tan² A = sek² A',
      lead: R`<p>Bahagi \(\sin^2 A + \kos^2 A = 1\) dengan \(\kos^2 A\): \(\tan^2 A + 1 = \sek^2 A\). Bahagi dengan \(\sin^2 A\): \(1 + \kot^2 A = \kosek^2 A\).</p>`,
      ask: { q: R`Diberi \(\tan A = 2\). Cari \(\sek^2 A\).`, kind: 'num', answer: 5,
        wrong: [{ value: 3, feedback: R`Kuasa duakan \(\tan A\) dahulu: \(1 + 2^2\), bukan \(1 + 2\).` }, { value: 4, feedback: R`Itu \(\tan^2 A\). Tambah 1.` }, { value: -3, feedback: R`\(\sek^2 A = 1 + \tan^2 A\), bukan \(1 - \tan^2 A\).` }],
        right: R`Betul. \(1 + 4 = 5\).` } },

    { kind: 'learn', title: 'Membuktikan identiti', concept: 'Membuktikan identiti',
      ask: { q: R`Permudahkan \(\dfrac{1 - \sin^2 x}{\kos x}\).`, kind: 'mcq', options: [
        { t: R`\(\kos x\)`, ok: true, why: R`Betul. \(1 - \sin^2 x = \kos^2 x\), dan \(\dfrac{\kos^2 x}{\kos x} = \kos x\).` },
        { t: R`\(\sek x\)`, why: R`\(1 - \sin^2 x = \kos^2 x\) (bukan 1), jadi satu \(\kos x\) tinggal di atas.` },
        { t: R`\(\kos x - \tan x\)`, why: R`Pecahan ini tidak boleh dipisahkan begitu. Gantikan \(1 - \sin^2 x\) dengan \(\kos^2 x\) dahulu.` },
        { t: '1', why: R`\(\dfrac{\kos^2 x}{\kos x} = \kos x\), bukan 1.` }] } },

    { kind: 'example', title: 'Contoh: buktikan identiti', example: 1, lead: R`<p>Mula dari sebelah kiri, gunakan identiti asas, kemudian permudahkan.</p>` },

    { kind: 'fade', title: 'Giliran kamu: langkah terakhir', example: 2,
      lead: R`<p>Hampir siap. Tukar kembali kepada sek dan kosek.</p>`,
      ask: { q: R`\(\dfrac{1}{\kos^2 x \sin^2 x}\) bersamaan`, kind: 'mcq', options: [
        { t: R`\(\sek^2 x\,\kosek^2 x\)`, ok: true, why: R`Betul. \(\dfrac{1}{\kos^2 x} = \sek^2 x\) dan \(\dfrac{1}{\sin^2 x} = \kosek^2 x\).` },
        { t: R`\(\tan^2 x\)`, why: R`\(\tan^2 x = \dfrac{\sin^2 x}{\kos^2 x}\); di sini kedua-duanya di penyebut.` },
        { t: R`\(\kot^2 x\)`, why: R`\(\kot^2 x = \dfrac{\kos^2 x}{\sin^2 x}\). Di sini \(1\) di atas: salingan bagi setiap faktor.` }] } },

    { kind: 'try', title: 'Cuba sendiri', lead: R`<p>Susun semula \(1 + \tan^2 x = \sek^2 x\).</p>`,
      ask: { q: R`Permudahkan \(\sek^2 x - \tan^2 x\).`, kind: 'mcq', options: [
        { t: '1', ok: true, why: R`Betul. \(\sek^2 x = 1 + \tan^2 x\), jadi bakinya 1.` },
        { t: R`\(\kos^2 x\)`, why: R`Gunakan \(\sek^2 x = 1 + \tan^2 x\): \((1 + \tan^2 x) - \tan^2 x\).` },
        { t: '0', why: R`\(\sek^2 x\) dan \(\tan^2 x\) tidak sama; bezanya 1.` },
        { t: R`\(\sin^2 x\)`, why: R`Semak dengan \(x = 0\): \(\sek^2 0 - \tan^2 0 = 1 - 0 = 1\), tetapi \(\sin^2 0 = 0\).` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(\kosek^2 A - \kot^2 A\) bersamaan`, kind: 'mcq', options: [
        { t: '1', ok: true, why: R`Betul. \(1 + \kot^2 A = \kosek^2 A\).` },
        { t: R`\(\sin^2 A\)`, why: R`Susun semula \(1 + \kot^2 A = \kosek^2 A\).` },
        { t: '−1', why: R`\(\kosek^2 A\) lebih besar daripada \(\kot^2 A\) sebanyak 1.` }] },
      { q: R`Diberi \(\kos A = 0.28\), \(A\) tirus. Cari \(\sin A\).`, kind: 'num', answer: 0.96, tol: 0.001,
        wrong: [{ value: 0.72, feedback: R`\(\sin A \ne 1 - \kos A\). Gunakan \(\sin^2 A = 1 - 0.28^2 = 0.9216\).` }, { value: 0.9216, feedback: R`Itu \(\sin^2 A\). Ambil punca kuasa dua.` }],
        right: R`Betul. \(\sqrt{1 - 0.0784} = \sqrt{0.9216} = 0.96\).` },
      { q: R`\((1 + \tan^2 x)\kos^2 x\) bersamaan`, kind: 'mcq', options: [
        { t: '1', ok: true, why: R`Betul. \(\sek^2 x \times \kos^2 x = 1\).` },
        { t: R`\(\sin^2 x\)`, why: R`\(1 + \tan^2 x = \sek^2 x = \dfrac{1}{\kos^2 x}\).` },
        { t: R`\(\kos^2 x + \tan^2 x\)`, why: R`Darab \(\kos^2 x\) dengan <b>kedua-dua</b> sebutan: \(\kos^2 x + \sin^2 x\).` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 6.5 Rumus Sudut Majmuk dan Rumus Sudut Berganda
export const L6_5 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: bolehkah dipecahkan?',
      html: R`<p>Kalkulator: \(\sin 45^\circ \approx 0.707\), \(\sin 30^\circ = 0.5\), \(\sin 75^\circ \approx 0.966\).</p>
        <div class="lx-machine"><span>sin(45° + 30°)</span><span>sin 45° + sin 30°</span></div>`,
      ask: { q: R`Adakah \(\sin(45^\circ + 30^\circ) = \sin 45^\circ + \sin 30^\circ\)?`, kind: 'mcq', options: [
        { t: R`Tidak: kiri \(\approx 0.966\), kanan \(\approx 1.207\)`, ok: true, why: R`Betul. Malah \(1.207 > 1\), mustahil bagi \(\sin\). Kita perlukan <b>rumus sudut majmuk</b>.` },
        { t: 'Ya, sinus boleh dipecahkan', why: R`\(\sin 75^\circ \approx 0.966\), tetapi \(0.707 + 0.5 = 1.207\). Sinus bukan pendaraban yang boleh diagihkan.` },
        { t: 'Ya, jika sudut dalam darjah', why: R`Unit tidak mengubah apa-apa: \(0.966 \ne 1.207\).` }] } },

    { kind: 'learn', title: 'Rumus sudut majmuk', concept: 'Rumus sudut majmuk',
      ask: { q: R`Cari nilai tepat \(\sin 15^\circ = \sin(45^\circ - 30^\circ)\).`, kind: 'mcq', options: [
        { t: R`\(\dfrac{\sqrt{6} - \sqrt{2}}{4}\)`, ok: true, why: R`Betul. \(\tfrac{\sqrt2}{2} \cdot \tfrac{\sqrt3}{2} - \tfrac{\sqrt2}{2} \cdot \tfrac12\).` },
        { t: R`\(\dfrac{\sqrt{6} + \sqrt{2}}{4}\)`, why: R`Itu \(\sin(45^\circ + 30^\circ)\). Bagi \(\sin(A - B)\), tanda tengah ialah tolak.` },
        { t: R`\(\dfrac{\sqrt{2} - 1}{2}\)`, why: R`Itu \(\sin 45^\circ - \sin 30^\circ\), yang tidak sah. Gunakan \(\sin A\kos B - \kos A\sin B\).` },
        { t: R`\(\dfrac{\sqrt{3} - 1}{2}\)`, why: R`Itu seperti \(\kos 30^\circ - \sin 30^\circ\). Gunakan \(\sin A\kos B - \kos A\sin B\) dengan \(A = 45^\circ\), \(B = 30^\circ\).` }] } },

    { kind: 'learn', title: 'Sudut berganda', concept: 'Rumus sudut berganda dan separuh', visual: 'sin 2x bukan 2 sin x',
      ask: { q: R`Diberi \(\sin A = 0.6\) dan \(\kos A = 0.8\). Cari \(\sin 2A\).`, kind: 'num', answer: 0.96,
        wrong: [{ value: 1.2, feedback: R`Itu \(2\sin A\). \(\sin 2A = 2\sin A\kos A\), dan \(\sin\) tidak boleh melebihi 1.` }, { value: 0.48, feedback: R`Jangan lupa pekali 2: \(2 \times 0.6 \times 0.8\).` }, { value: 0.28, feedback: R`Itu \(\kos^2 A - \sin^2 A = \kos 2A\). Soalan meminta \(\sin 2A\).` }],
        right: R`Betul. \(2(0.6)(0.8) = 0.96\).` } },

    { kind: 'learn', title: 'Pilih bentuk kos 2A',
      lead: R`<p>\(\kos 2A\) ada tiga bentuk: \(\kos^2 A - \sin^2 A = 2\kos^2 A - 1 = 1 - 2\sin^2 A\). Pilih bentuk yang menggunakan nilai yang diberi.</p>`,
      ask: { q: R`Diberi \(\kos A = \tfrac{1}{3}\). Cari \(\kos 2A\). (Boleh tulis pecahan.)`, kind: 'num', answer: -7 / 9, tol: 0.001,
        wrong: [{ value: 2 / 3, feedback: R`Itu \(2\kos A\). Gunakan \(2\kos^2 A - 1 = 2\left(\tfrac19\right) - 1\).` }, { value: 2 / 9, feedback: R`Hampir: \(2\kos^2 A = \tfrac29\), kemudian tolak 1.` }, { value: -1 / 3, feedback: R`Kuasa duakan \(\kos A\): \(\left(\tfrac13\right)^2 = \tfrac19\).` }],
        right: R`Betul. \(2\left(\tfrac19\right) - 1 = -\tfrac79\).` } },

    { kind: 'learn', title: 'Bukti dengan sudut berganda', concept: 'Membuktikan identiti dengan rumus sudut berganda',
      ask: { q: R`Permudahkan \(\dfrac{1 - \kos 2x}{\sin 2x}\).`, kind: 'mcq', options: [
        { t: R`\(\tan x\)`, ok: true, why: R`Betul. \(\dfrac{2\sin^2 x}{2\sin x\kos x} = \dfrac{\sin x}{\kos x}\).` },
        { t: R`\(\kot x\)`, why: R`\(1 - \kos 2x = 2\sin^2 x\) (bukan \(2\kos^2 x\)), jadi \(\sin x\) tinggal di atas.` },
        { t: R`\(\sin x\)`, why: R`Penyebut \(\sin 2x = 2\sin x\kos x\) meninggalkan \(\kos x\) di bawah.` },
        { t: R`\(\dfrac{1}{\sin 2x} - \kot 2x\)`, why: R`Betul secara algebra tetapi bukan bentuk termudah. Gunakan \(1 - \kos 2x = 2\sin^2 x\).` }] } },

    { kind: 'example', title: 'Contoh: kos(A + B)', example: 1, lead: R`<p>Cari nisbah yang hilang dengan segi tiga, kemudian gunakan rumus.</p>` },

    { kind: 'fade', title: 'Giliran kamu: kos 2A', example: 2,
      lead: R`<p>\(\sin 2A\) sudah dikira. Langkah terakhir: \(\kos 2A\) dengan \(1 - 2\sin^2 A\).</p>`,
      ask: { q: R`\(\kos 2A = 1 - 2\left(\tfrac{9}{25}\right) =\) ? (pecahan atau perpuluhan)`, kind: 'num', answer: 0.28, tol: 0.0001,
        wrong: [{ value: 0.64, feedback: R`\(1 - \tfrac{9}{25} = \tfrac{16}{25}\) terlupa pekali 2: \(1 - \tfrac{18}{25}\).` }, { value: -0.28, feedback: R`\(1 - \tfrac{18}{25} = \tfrac{7}{25}\), positif.` }],
        right: R`Betul. \(\tfrac{25 - 18}{25} = \tfrac{7}{25}\).` } },

    { kind: 'try', title: 'Cuba sendiri: tan(A + B)', lead: R`<p>\(\tan(A + B) = \dfrac{\tan A + \tan B}{1 - \tan A\tan B}\).</p>`,
      ask: { q: R`Diberi \(\tan A = \tfrac12\) dan \(\tan B = \tfrac13\). Cari \(\tan(A + B)\).`, kind: 'num', answer: 1,
        wrong: [{ value: 5 / 6, feedback: R`Itu hanya pengangka, \(\tfrac12 + \tfrac13\). Bahagi dengan \(1 - \tfrac16\).` }, { value: 5 / 7, feedback: R`Penyebut \(1 - \tan A\tan B\), bukan \(1 + \): \(\dfrac{5/6}{5/6}\).` }],
        right: R`Betul. \(\dfrac{5/6}{1 - 1/6} = \dfrac{5/6}{5/6} = 1\), jadi \(A + B = 45^\circ\).` } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`\(\sin 2x\) bersamaan`, kind: 'mcq', options: [
        { t: R`\(2\sin x\kos x\)`, ok: true, why: R`Betul.` },
        { t: R`\(2\sin x\)`, why: R`Lihat visual: graf \(2\sin x\) dan \(\sin 2x\) berbeza.` },
        { t: R`\(\sin^2 x\)`, why: R`\(\sin^2 x = (\sin x)^2\), bukan sudut berganda.` }] },
      { q: R`Nilaikan \(\kos^2 22.5^\circ - \sin^2 22.5^\circ\) (4 tempat perpuluhan).`, kind: 'num', answer: 0.7071, tol: 0.0002,
        wrong: [{ value: 1, feedback: R`Itu \(\kos^2 + \sin^2\). Di sini tolak: \(\kos 2(22.5^\circ) = \kos 45^\circ\).` }],
        right: R`Betul. \(\kos 45^\circ = \tfrac{\sqrt2}{2} \approx 0.7071\).` },
      { q: R`\(\kos(A + B)\) bersamaan`, kind: 'mcq', options: [
        { t: R`\(\kos A\kos B - \sin A\sin B\)`, ok: true, why: R`Betul. Dalam \(\kos\), tanda bertukar.` },
        { t: R`\(\kos A\kos B + \sin A\sin B\)`, why: R`Itu \(\kos(A - B)\).` },
        { t: R`\(\kos A + \kos B\)`, why: R`Kosinus tidak boleh dipecahkan begitu.` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};

// 6.6 Aplikasi Fungsi Trigonometri
export const L6_6 = {
  minutes: 12,
  cards: [
    { kind: 'hook', title: 'Cabaran: air pasang',
      html: R`<p>Ketinggian air (m) di sebuah pelabuhan ialah \(h = 4 + 1.5\sin(30t)^\circ\), dengan \(t\) jam selepas tengah malam.</p>
        <div class="lx-machine"><span>t = 0 → 4 m</span><span>t = 3 → ?</span></div>`,
      ask: { q: R`Berapakah ketinggian air pada \(t = 3\) (m)?`, kind: 'num', answer: 5.5,
        wrong: [{ value: 4, feedback: R`\(30 \times 3 = 90\), dan \(\sin 90^\circ = 1\), bukan 0.` }, { value: 1.5, feedback: R`Tambah aras purata 4: \(4 + 1.5(1)\).` }, { value: 2.5, feedback: R`\(\sin 90^\circ = +1\), jadi tambah: \(4 + 1.5\).` }],
        right: R`Betul. \(4 + 1.5\sin 90^\circ = 5.5\) m, iaitu air pasang maksimum.` } },

    { kind: 'learn', title: 'Selesaikan persamaan', concept: 'Menyelesaikan persamaan trigonometri', visual: 'Penyelesaian sebagai persilangan',
      ask: { q: R`Selesaikan \(\kos x = 0.5\) bagi \(0^\circ \le x \le 360^\circ\).`, kind: 'mcq', options: [
        { t: R`\(60^\circ, 300^\circ\)`, ok: true, why: R`Betul. \(\alpha = 60^\circ\); \(\kos\) positif dalam sukuan I dan IV: \(60^\circ\), \(360^\circ - 60^\circ\).` },
        { t: R`\(60^\circ, 120^\circ\)`, why: R`\(\kos 120^\circ = -0.5\). \(\kos\) positif dalam sukuan I dan <b>IV</b>.` },
        { t: R`\(60^\circ\) sahaja`, why: R`Ada satu lagi dalam julat: sukuan IV, \(360^\circ - 60^\circ\).` },
        { t: R`\(30^\circ, 330^\circ\)`, why: R`\(\kos 30^\circ = \tfrac{\sqrt3}{2}\), bukan 0.5. Sudut rujukan ialah 60°.` }] } },

    { kind: 'learn', title: 'Jangan bahagi, faktorkan',
      lead: R`<p>Jika \(\sin x\) muncul dalam setiap sebutan, <b>faktorkan</b>. Membahagi dengan \(\sin x\) menghilangkan penyelesaian \(\sin x = 0\).</p>`,
      ask: { q: R`Selesaikan \(2\sin^2 x - \sin x = 0\) bagi \(0^\circ \le x \le 360^\circ\).`, kind: 'mcq', options: [
        { t: R`\(0^\circ, 30^\circ, 150^\circ, 180^\circ, 360^\circ\)`, ok: true, why: R`Betul. \(\sin x(2\sin x - 1) = 0\): \(\sin x = 0\) atau \(\sin x = \tfrac12\).` },
        { t: R`\(30^\circ, 150^\circ\)`, why: R`Ini berlaku jika dibahagi dengan \(\sin x\). Faktorkan: \(\sin x = 0\) juga memberi 0°, 180°, 360°.` },
        { t: R`\(0^\circ, 180^\circ, 360^\circ\)`, why: R`Faktor kedua terlupa: \(2\sin x - 1 = 0\) memberi 30° dan 150°.` },
        { t: R`\(30^\circ, 210^\circ\)`, why: R`\(\sin x = \tfrac12\) positif: sukuan I dan II (30°, 150°). Dan \(\sin x = 0\) juga.` }] } },

    { kind: 'learn', title: 'Model berkala', concept: 'Masalah melibatkan fungsi trigonometri',
      ask: { q: R`Bagi \(h = 4 + 1.5\sin(30t)^\circ\), \(0 \le t \le 12\), pada pukul berapa (\(t\)) air paling surut?`, kind: 'num', answer: 9,
        wrong: [{ value: 3, feedback: R`Pada \(t = 3\), \(\sin 90^\circ = 1\): itu air pasang. Paling surut apabila \(\sin(30t)^\circ = -1\), iaitu \(30t = 270\).` }, { value: 6, feedback: R`Pada \(t = 6\), \(\sin 180^\circ = 0\), jadi \(h = 4\) (aras purata).` }, { value: 12, feedback: R`\(\sin 360^\circ = 0\), jadi \(h = 4\). Cari \(30t = 270\).` }],
        right: R`Betul. \(30t = 270 \Rightarrow t = 9\), iaitu 9:00 pagi, \(h = 2.5\) m.` } },

    { kind: 'example', title: 'Contoh: kuadratik dalam kos x', example: 1, lead: R`<p>Faktorkan seperti kuadratik biasa, kemudian selesaikan setiap faktor.</p>` },

    { kind: 'fade', title: 'Giliran kamu: sin 2x = kos x', example: 2,
      lead: R`<p>Persamaan sudah difaktorkan dan \(\kos x = 0\) sudah diselesaikan. Langkah terakhir untuk kamu.</p>`,
      ask: { q: R`Selesaikan \(\sin x = \tfrac12\) bagi \(0^\circ \le x \le 360^\circ\).`, kind: 'mcq', options: [
        { t: R`\(30^\circ, 150^\circ\)`, ok: true, why: R`Betul. \(\sin\) positif dalam sukuan I dan II.` },
        { t: R`\(30^\circ, 330^\circ\)`, why: R`\(\sin 330^\circ = -\tfrac12\). \(\sin\) positif dalam sukuan I dan <b>II</b>.` },
        { t: R`\(30^\circ, 210^\circ\)`, why: R`\(\sin 210^\circ = -\tfrac12\) (sukuan III).` }] } },

    { kind: 'try', title: 'Cuba sendiri: sudut berganda', lead: R`<p>Bagi \(\sin 2x\), julat \(2x\) ialah dua kali julat \(x\). Selesaikan untuk \(2x\) dahulu, kemudian bahagi dengan 2.</p>`,
      ask: { q: R`Selesaikan \(\sin 2x = 0.5\) bagi \(0^\circ \le x \le 180^\circ\).`, kind: 'mcq', options: [
        { t: R`\(15^\circ, 75^\circ\)`, ok: true, why: R`Betul. \(2x = 30^\circ, 150^\circ\) (dalam \(0^\circ\)–\(360^\circ\)), jadi \(x = 15^\circ, 75^\circ\).` },
        { t: R`\(30^\circ, 150^\circ\)`, why: R`Itu nilai \(2x\). Bahagi dengan 2.` },
        { t: R`\(15^\circ\) sahaja`, why: R`\(2x = 150^\circ\) juga dalam julat \(0^\circ\)–\(360^\circ\).` },
        { t: R`\(15^\circ, 75^\circ, 195^\circ, 255^\circ\)`, why: R`Julat \(x\) hanya hingga 180°, jadi 195° dan 255° di luar julat.` }] } },

    { kind: 'summary', title: 'Ringkasan' },

    { kind: 'quiz', title: 'Kuiz pantas', questions: [
      { q: R`Berapakah bilangan penyelesaian \(\tan x = 1\) bagi \(0^\circ \le x \le 360^\circ\)?`, kind: 'num', answer: 2,
        wrong: [{ value: 1, feedback: R`\(\tan\) positif dalam sukuan I dan III: 45° dan 225°.` }, { value: 4, feedback: R`\(\tan\) negatif dalam sukuan II dan IV, jadi hanya 45° dan 225°.` }],
        right: R`Betul. 45° dan 225°.` },
      { q: R`Bagi \(\sin x = -0.5\), penyelesaian terletak dalam sukuan`, kind: 'mcq', options: [
        { t: 'III dan IV', ok: true, why: R`Betul. \(\sin\) negatif di bawah paksi-\(x\).` },
        { t: 'I dan II', why: R`Itu untuk \(\sin\) positif.` },
        { t: 'II dan IV', why: R`Itu sukuan di mana \(\tan\) negatif.` }] },
      { q: R`Apakah kala bagi \(h = 4 + 1.5\sin(30t)^\circ\)?`, kind: 'mcq', options: [
        { t: '12 jam', ok: true, why: R`Betul. \(\tfrac{360}{30} = 12\).` },
        { t: '30 jam', why: R`Kala \(= \tfrac{360}{b}\), bukan \(b\).` },
        { t: '6 jam', why: R`6 jam ialah separuh kitaran (pasang ke surut).` }] },
    ] },

    { kind: 'done', title: 'Selesai!' },
  ],
};
