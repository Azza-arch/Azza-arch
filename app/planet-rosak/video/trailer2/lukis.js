// Trailer DENAI versi 2: semuanya dilukis pada satu kanvas sebagai fungsi masa, jadi setiap bingkai boleh diulang dengan tepat.
// Bahasa gerakan: masuk dan keluar melalui cermin topi maskot. Satu benda bertukar jadi benda seterusnya (topi, bintang, butang).
const TEGAK = location.search.startsWith('?tegak'), pt = (landskap, tegak) => TEGAK ? tegak : landskap;   // satu cerita, dua susun atur. Menegak: teks di antara y 200 dan 1480, di luar butang dan kapsyen TikTok
const W = pt(1920, 1080), H = pt(1080, 1920), INK = '#353541', TINTA = '#2b1d1a', GUA = '#2a1a1c', EMAS = '#ffc83d', KRIM = '#fff6ea', PANJANG = 37.5;
const WARNA = { hijau: ['#5ad6a8', '#49bd92', '#7ddcbb'], merah: ['#ff8aae', '#ea6f97', '#ffa6c2'], kuning: ['#f9b92b', '#eca222', '#fcc94f'], ungu: ['#c6b3ff', '#b09af0', '#d6c8ff'] };
const kv = document.querySelector('canvas'), g = kv.getContext('2d', { willReadFrequently: true }); kv.width = W; kv.height = H;
// Masa dan lengkung
const T = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), campur = (a, b, u) => a + (b - a) * u, henti = (u) => 1 - (1 - u) ** 4, mula = (u) => u * u * u, dua = (u) => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, lantun = (u, k = 1.6) => u <= 0 ? 0 : 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2;
// Bingkai game: dimuat bila diperlukan
const KLIP = { camp: 300, kuat: 192, panjat: 192, selam: 192, juru: 192, ambil: 300, lari: 342, lari2: 84, lari3: 84, lif: 270, larian: 744 }, stor = new Map(); let kurang = [];
function gambar(n, s) { const k = Math.min(KLIP[n] - 1, Math.max(0, Math.round(s * 60))), kunci = `${n}/${String(k).padStart(4, '0')}`, b = stor.get(kunci); if (!b) kurang.push(kunci); return b; }
async function muat() { for (const k of new Set(kurang)) { stor.set(k, await createImageBitmap(await (await fetch(`/f/${k}.jpg`)).blob())); if (stor.size > 8) { const [a] = stor.keys(); stor.get(a).close(); stor.delete(a); } } kurang = []; }
function game(n, s, { z = 1, x = W / 2, y = H / 2, dx = 0, dy = 0 } = {}) { const b = gambar(n, s); if (!b) return; g.save(); g.translate(x + dx, y + dy); g.scale(z, z); g.imageSmoothingQuality = 'high'; g.drawImage(b, -x, -y); g.restore(); }
// Maskot: ukuran sama dengan maskot/maskot.js (kotak 480, pusat topi 240,260). x,y = pusat topi di skrin, s = skala
const GAYA = { diri: [[168, 366, 140, 396], [312, 366, 340, 396], [195, 410, 195, 444], [285, 410, 285, 444]], lambai: [[168, 366, 138, 398], [318, 372, 396, 300], [195, 410, 192, 444], [285, 410, 288, 444]], jatuh: [[164, 362, 88, 322], [316, 362, 392, 322], [192, 406, 158, 446], [288, 406, 322, 446]] };
const bulat = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); }, tali = ([a, b, x, y], w, c) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); };
const badan = () => { g.beginPath(); g.moveTo(160, 340); g.lineTo(320, 340); g.lineTo(320, 364); g.ellipse(240, 364, 80, 68, 0, 0, Math.PI); g.closePath(); };
function maskot(w, x, y, s, { gaya, ayun = 0, kelip = 0, pandang = [0, 0], turun = 0, isi, pusing = 0, sengih = 0 } = {}) {
  const [c, gelap, terang] = WARNA[w]; g.save(); g.translate(x, y); g.rotate(pusing); g.scale(s, s); g.translate(-240, -260); g.lineJoin = 'round';
  if (gaya) { let [a1, a2, k1, k2] = GAYA[gaya]; if (ayun) { const q = Math.cos(ayun), r = Math.sin(ayun), dx = a2[2] - a2[0], dy = a2[3] - a2[1]; a2 = [a2[0], a2[1], a2[0] + dx * q - dy * r, a2[1] + dx * r + dy * q]; }
    for (const l of [a1, a2, k1, k2]) tali(l, 72, INK); badan(); g.lineWidth = 28; g.strokeStyle = g.fillStyle = INK; g.stroke(); g.fill(); tali(k1, 44, gelap); tali(k2, 44, gelap); badan(); g.fillStyle = c; g.fill(); tali(a1, 44, c); tali(a2, 44, c); }
  bulat(240, 260, 145, INK); bulat(240, 260, 131, '#f4f9fc'); g.beginPath(); g.moveTo(109, 262); g.arc(240, 260, 131, Math.PI, 0, true); g.bezierCurveTo(349, 310, 300, 336, 240, 336); g.bezierCurveTo(180, 336, 131, 310, 109, 262); g.fillStyle = '#cde8f3'; g.fill();
  bulat(240, 260, 103, INK); const rj = 103 - 8 * Math.min(1, turun * 4);
  if (isi) { g.save(); g.beginPath(); g.arc(240, 260, rj, 0, 7); g.clip(); g.translate(240, 260); g.scale(1 / s, 1 / s); g.rotate(-pusing); g.translate(-x, -y); isi(); g.restore(); }
  if (turun < 1) { const d = turun * 215; g.save(); g.beginPath(); g.arc(240, 260, rj, 0, 7); g.clip(); g.translate(0, d);
    g.beginPath(); g.moveTo(158, 420); g.lineTo(158, 284); g.arc(240, 284, 82, Math.PI, 0); g.lineTo(322, 420); g.fillStyle = c; g.fill();
    if (w === 'ungu') { g.fill(new Path2D('M214 210q-6-20 6-24 8 2 12 16 4-20 18-20 8 8-4 26Z')); }
    bulat(198, 250, 16, terang); g.save(); g.translate(pandang[0], pandang[1]); const b = 1 - .93 * kelip, mata = (x, y, f) => { g.save(); g.translate(x, y); g.scale(1, b); f(); g.restore(); };
    if (w === 'merah') mata(240, 284, () => { bulat(0, 0, 34, '#fff'); bulat(pandang[0] * .5, pandang[1] * .5, 19, '#a9525c'); });
    else if (w === 'kuning') for (const x of [202, 278]) mata(x, 308, () => { g.fillStyle = INK; g.fill(new Path2D('M-18 4a19 19 0 0 1 36 0q0 6-6 6h-24q-6 0-6-6Z')); bulat(8, -3, 6, '#6b6b78'); });
    else for (const [x, y] of w === 'ungu' ? [[202, 306], [278, 306], [240, 273]] : [[202, 303], [278, 303]]) mata(x, y, () => { bulat(0, 0, 20, INK); bulat(7.2, -6, 7.2, '#73737f'); });
    g.beginPath(); g.moveTo(224, 330); g.quadraticCurveTo(240, 345 + sengih * 10, 256, 330); g.lineWidth = 8; g.lineCap = 'round'; g.strokeStyle = w === 'merah' || w === 'kuning' ? '#96493f' : INK; g.stroke(); g.restore(); g.restore(); }
  bulat(270, 226, 46, `rgba(255,255,255,${.2 * (isi ? 1 - turun : 1)})`); g.restore(); }
const kelip = (t, ...saat) => Math.max(0, ...saat.map((s) => 1 - Math.abs(t - s) / .075));
// Teks: setiap perkataan melantun masuk selang 0.11 saat
const fon = (z, b = 600) => { g.font = `${b} ${z}px Fredoka`; g.letterSpacing = `${-z * .014}px`; g.textBaseline = 'alphabetic'; };
function kata(l, z, x, y, t, a, b, { kiri = false, tebal = 600, jarak = .11 } = {}) { if (t < a || t > b + .3) return; fon(z, tebal); const sela = z * .27, lebar = l.map(([q]) => g.measureText(q).width), jum = lebar.reduce((p, q) => p + q, 0) + sela * (l.length - 1), out = mula(T(t, b, b + .26)); let k = kiri ? x : x - jum / 2;
  l.forEach(([q, c], i) => { const u = T(t, a + i * jarak, a + i * jarak + .44), e = lantun(u); if (u > 0) { g.save(); g.globalAlpha *= Math.min(1, u * 5) * (1 - out); g.translate(k + lebar[i] / 2, y - z * .34 + (1 - henti(u)) * z * .34 - out * z * .28); const p = .72 + .28 * e; g.scale(p, p); g.textAlign = 'center'; g.fillStyle = c || KRIM; fon(z, tebal); g.fillText(q, 0, z * .34); g.restore(); } k += lebar[i] + sela; }); }
const timbun = (p, q, [y1, y2], t, a, b) => y2 ? (kata([[p]], 200, W / 2, y1, t, a, b), kata([[q, EMAS]], 200, W / 2, y2, t, a + .11, b)) : kata([[p], [q, EMAS]], 168, W / 2, y1, t, a, b);
// Kotak nama: bermula sebagai bulatan, memanjang, kemudian perkataan masuk
function kotak(t, a, b, l, { y = 948, z = 58, t: tinggi = 118, warna = '#fff', muka, x = W / 2, kiri } = {}) { if (t < a || t > b + .25) return; const o = mula(T(t, b, b + .22)), sela = z * .27, lead = muka ? tinggi * 1.34 : tinggi * .46; let jum = 0; const lebar = l.map(([q, , w]) => { fon(z, w || 600); const n = g.measureText(q).width; jum += n; return n; }); jum += sela * (l.length - 1);
  const penuh = lead + jum + tinggi * .46, u = lantun(T(t, a + .1, a + .46), 1.1), w = campur(tinggi, penuh, u) , naik = lantun(T(t, a, a + .3)); if (kiri != null) x = kiri + w / 2 - o * 120; g.save(); g.translate(x, y + (kiri == null) * o * 70); g.scale(naik, naik); g.globalAlpha *= 1 - o; g.beginPath(); g.roundRect(-w / 2, -tinggi / 2, w, tinggi, tinggi / 2); g.fillStyle = warna; g.fill();
  g.beginPath(); g.roundRect(-w / 2, -tinggi / 2, w, tinggi, tinggi / 2); g.save(); g.clip(); let k = -w / 2 + lead; l.forEach(([q, c, b], i) => { const v = T(t, a + .2 + i * .09, a + .5 + i * .09); fon(z, b || 600); g.save(); g.globalAlpha *= Math.min(1, v * 3); g.textAlign = 'left'; g.fillStyle = c || TINTA; g.fillText(q, k, z * .335 + (1 - henti(v)) * z * .5); g.restore(); k += lebar[i] + sela; }); g.restore();
  if (muka) maskot(muka, -w / 2 + tinggi * .46, -tinggi * .06, tinggi / 200, { kelip: kelip(t, a + .95) }); g.restore(); }
function bintang(x, y, r, p = 0) { g.save(); g.translate(x, y); g.rotate(p); g.scale(r / 50, r / 50); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 27.5 : 50; g.lineTo(q * Math.cos(a), q * Math.sin(a)); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 46; g.stroke(); g.fill(); g.strokeStyle = g.fillStyle = EMAS; g.lineWidth = 18; g.stroke(); g.fill(); g.restore(); }
const senja = () => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#f3a57c'); q.addColorStop(.78, '#ffd093'); g.fillStyle = q; g.fillRect(0, 0, W, H); }, penuh = (c, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); };
const pudar = (y0, y1, a = 1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(42,26,28,0)'); q.addColorStop(1, `rgba(42,26,28,${a})`); g.fillStyle = q; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
// Zum masuk cermin topi. L = saat mendarat. Skala bergerak secara eksponen supaya kelajuan nampak sekata
const zum = (t, a, b, s0, s1) => s0 * (s1 / s0) ** dua(T(t, a, b)), S1 = 13, S0 = pt(2.42, 2.75);
function masuk(t, L, w, n, dari, s0, opsyen = {}) { // satu watak masuk, kemudian kamera menembusi topinya ke dalam game
  const e = T(t, L - .92, L - .5), u = lantun(e, 1.25), s = zum(t, L - .56, L + .16, s0, S1), y0 = pt(500, 900), [dx, dy, r] = dari, turun = henti(T(t, L - .5, L - .2)); if (e <= 0 || t > L + .16) return;
  const z = campur(1.3, 1.06, henti(T(t, L - .5, L + .16))); penuh(GUA, .5 * Math.min(1, e * 2) * (opsyen.gelap ?? 1));
  maskot(w, W / 2 + dx * (1 - u), y0 + dy * pt(1, 1.7) * (1 - u) + (H / 2 - y0) * T(t, L - .56, L + .16), s, { gaya: opsyen.gaya || 'diri', pusing: r * (1 - u), kelip: kelip(t, L - .6), turun, isi: t > L - .52 ? () => { penuh(INK); g.save(); g.globalAlpha *= T(t, L - .52, L - .4); game(n, t - L + .6, { z }); g.restore(); } : null }); }
const dalam = (t, L, n) => game(n, t - L + .6, { z: campur(1.06, 1, henti(T(t, L + .16, L + .9))) + .06 * mula(T(t, L + 1.1, L + 2)) });
// Lava daripada jubin game sendiri
let LAVA, LARI; async function sediaLava() { LARI = new OffscreenCanvas(1400, 600); const l = LARI.getContext('2d'); l.font = '700 300px Fredoka'; l.letterSpacing = '-3px'; l.textAlign = 'center'; l.lineJoin = 'round'; l.lineWidth = 26; l.strokeStyle = TINTA; l.strokeText('Lari!', 700, 402); l.fillStyle = '#fff'; l.fillText('Lari!', 700, 402);
  const at = await (await fetch('/aset/atlas.json')).json(), p = at.frames || at, im = await createImageBitmap(await (await fetch('/aset/atlas.png')).blob()), J = 160, o = LAVA = new OffscreenCanvas(W + J, H + J * 2), c = o.getContext('2d'); c.imageSmoothingQuality = 'high';
  for (let j = 0; j * J < o.height; j++) for (let i = 0; i < o.width; i += J) { const q = p[j ? 'lava' : 'lava_top'], [x, y, w, h] = Array.isArray(q) ? q : [q.x, q.y, q.w, q.h]; c.drawImage(im, x + 1, y + (j ? 1 : 0), w - 2, h - (j ? 2 : 1), i - 1, j * J - (j ? 1 : 0), J + 2, J + 2); } }
const BINT = [[0, 1696, 408], [20, 1512, 436], [42, 1328, 498], [70, 1134, 582]].map(([f, x, y]) => TEGAK ? [f, 540 + (x - 960) * 90 / (1920 / 17), 960 + (y - 540) * 90 / (1920 / 17)] : [f, x, y]);
const dimana = (s) => { const f = s * 60; let i = 0; while (i < 2 && f > BINT[i + 1][0]) i++; const [a, x, y] = BINT[i], [b, p, q] = BINT[i + 1], u = (f - a) / (b - a); return [campur(x, p, u), campur(y, q, u)]; };

const YB = pt(430, 720);
const WATAK = [[8, 'merah', 'kuat', [0, 900, 0], 'Si Kuat', 'letupkan jalan'], [10, 'kuning', 'panjat', [0, -950, .5], 'Pemanjat', 'sampai dulu'], [12, 'ungu', 'selam', [-500, 850, -.6], 'Penyelam', 'masuk ke air'], [14, 'hijau', 'juru', [1450, 0, 1.6], 'Jurutera', 'hidupkan lif']];
function lukis(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; kurang = [];
  if (t < 2.2) { // 0 s: maskot keluar dari lubang, melambai, kemudian kamera masuk ke topinya
    const sa = pt(2.42, 2.55), u = lantun(T(t, -.16, .5), 1.3), s = zum(t, 1.3, 2.14, sa, S1), k = s / sa, y0 = pt(500, 880), q = sa / 2.42, naik = (1 - u) * 620, kam = (H / 2 - y0) * T(t, 1.3, 2.14); senja();
    const dunia = (f) => { g.save(); g.translate(W / 2, y0 + kam); g.scale(k * q, k * q); g.translate(-960, -500); f(); g.restore(); }, petak = (c, y, h) => { g.fillStyle = c; g.fillRect(-200, y, 2320, h); };
    dunia(() => { petak('#e07f45', 988, 700); petak('#ffe1b8', 960, 34); petak(INK, 954, 8); });
    if (TEGAK) { g.save(); g.translate(W / 2, y0 + kam); g.scale(k, k); g.translate(-W / 2, -y0); for (const [i, b] of [[['Nak', 'turun'], 270], [['lombong?'], 410]].entries()) kata(b[0].map((q) => [q, TINTA]), 146, W / 2, b[1], t, .25 + i * .22, 9, { tebal: 700 }); g.restore(); }
    const tanah = () => dunia(() => { g.beginPath(); g.roundRect(960 - pt(480, 350), 1012, pt(960, 700), 700, 46); g.fillStyle = GUA; g.fill(); });
    maskot('hijau', W / 2, y0 + kam + naik * k, s, { gaya: 'lambai', ayun: t > .3 && t < 1.6 ? Math.sin((t - .3) * 13) * .22 * Math.sin(Math.PI * T(t, .3, 1.6)) : 0, kelip: kelip(t, .95), pandang: [0, -4 * T(t, 1, 1.2)], sengih: T(t, .5, .8) * (1 - T(t, 1.2, 1.4)), turun: henti(T(t, 1.36, 1.72)), isi: t > 1.34 ? () => { penuh(INK); g.save(); g.globalAlpha *= T(t, 1.34, 1.46); game('camp', t - 1.6, { z: campur(1.3, 1.04, henti(T(t, 1.36, 2.14))) }); g.restore(); } : null }); if (t < 1.7) tanah(); }
  else if (t < 7.99 - .56 + .73 && t < 8.16) { // 2 s: empat kawan terjun; kamera ikut turun ke dalam gelap
    const p = dua(T(t, 4.55, 5.5)) * H; if (p < H) { game('camp', t - 1.6, { z: campur(1.04, 1, henti(T(t, 2.2, 3))), dy: -p }); kata([['Empat'], ['kawan.', EMAS]], pt(148, 138), pt(150, W / 2), pt(290, 420) - p, t, 2.25, 6, { kiri: !TEGAK }); }
    if (p > 0) { pudar(H - p - 420 * Math.min(1, p / 300), H - p); g.fillStyle = GUA; g.fillRect(0, H - p - 1, W, H + 2); g.save(); g.translate(0, H - p); timbun('Satu', 'lombong.', pt([500], [800, 1000]), t, 5.05, 7);
      const buka = T(t, 5.7, 5.8) * (1 - T(t, 6.96, 7.06)); [[-420, 5.7], [-140, 5.8], [140, 5.9], [420, 6]].forEach(([dx, a], i) => { const o = lantun(T(t, a, a + .22)) * (1 - T(t, 6.96, 7.06)), k = 1 - .95 * kelip(t, 6.42 + i * .05); if (o > 0) (i === 0 ? [[0, 0, 40]] : i === 2 ? [[-40, 12, 27], [40, 12, 27], [0, -40, 27]] : [[-40, 0, 27], [40, 0, 27]]).forEach(([x, y, r]) => { g.save(); g.translate(W / 2 + dx * pt(1, .76) + x, pt(740, 1220) + y); g.scale(1, Math.max(.05, o * k)); bulat(0, 0, r, KRIM); bulat(0, -r * .2, r * .55, INK); g.restore(); }); }); g.restore(); }
    masuk(t, 8, 'merah', 'kuat', [0, 900, 0], S0, { gaya: 'diri', gelap: 0 }); }
  else if (t < 15.98) { const i = Math.min(3, Math.floor((t - 8.16 + 2) / 2) - 1), [L, , n, , nama, kerja] = WATAK[i], M = WATAK[i + 1];
    if (i === 3 && t > 15.3) { const r = pt(1130, 1330) * (1 - dua(T(t, 15.32, 15.98))); penuh(GUA); g.save(); g.beginPath(); g.arc(W / 2, YB, r + 20, 0, 7); g.fillStyle = EMAS; g.fill(); g.beginPath(); g.arc(W / 2, YB, r, 0, 7); g.clip(); dalam(t, L, n); g.restore(); } else dalam(t, L, n);
    kotak(t, L + .1, L + (M ? 1.42 : 1.36), [[nama, TINTA, 700], [kerja, '#6b5048', 500]], { muka: WATAK[i][1], kiri: pt(92, 86), y: pt(946, 1400) }); if (M) masuk(t, M[0], M[1], M[2], M[3], S0); }
  else if (t < 22) { // 16 s: satu bintang. Bintang besar terbang masuk ke tempatnya dalam game
    const s = t - 17.3, b = dua(T(t, 17.3, 17.82)), [bx, by] = dimana(Math.max(0, s)), z = campur(1.05, 1, henti(T(t, 17.4, 18.4))), gx = (bx - W / 2) * z + W / 2, gy = (by - H / 2) * z + H / 2, x = campur(W / 2, gx, b), y = campur(YB, gy, b) - 90 * Math.sin(Math.PI * b), r = campur(pt(150, 190) * lantun(T(t, 15.98, 16.42), 2.2), 22, b), R = 2300 * mula(T(t, 17.56, 18.12));
    if (t < 18.12) { penuh(GUA); const q = g.createRadialGradient(x, y, 0, x, y, 620); q.addColorStop(0, `rgba(255,200,61,${.26 * T(t, 16, 16.4) * (1 - b)})`); q.addColorStop(1, 'rgba(255,200,61,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); timbun('Satu', 'bintang.', pt([850], [1170, 1370]), t, 16.3, 17.2);
      if (R > 0) { bulat(x, y, R + 16, EMAS); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); game('ambil', s, { z }); g.restore(); } if (t < 17.86) bintang(x, y, r, Math.sin((t - 16) * 2.6) * .1 * (1 - b)); } else game('ambil', s, { z }); }
  else if (t < 28.5) { const p = dua(T(t, 27.55, 28.35)) * H;
    if (t < 23.5) game('lari', t - 22, { z: 1.03 }); else if (t < 24.5) game('lari2', t - 23.4, { z: 1 + .05 * (t - 23.5) }); else if (t < 25.5) game('lari3', t - 24.4, { z: 1 + .05 * (t - 24.5) }); else { game('lari', t - 22.3, { z: 1.03 + .04 * T(t, 25.5, 27.5), dy: p }); if (p > 0) { pudar(p + 380, p - 1, Math.min(1, p / 300)); game('lif', t - 27.3, { dy: p - H }); pudar(p - 380, p, Math.min(1, (H - p) / 300)); } } }
  else if (t < 31.0) game('lif', t - 27.3);
  else penutup(t);
  // Lava menutup skrin; "Lari!" kekal walaupun babak bertukar
  if (t > 21.1 && t < 23.3) { const n = t < 22.2 ? dua(T(t, 21.15, 21.98)) : 1 - dua(T(t, 22.45, 23.25)), y = H + 30 - (H + 230) * n; g.drawImage(LAVA, -((t * 130) % 160), y); }
  if (t > 21.9 && t < 23.4) { const u = lantun(T(t, 21.96, 22.4), 1.8), j = mula(T(t, 22.45, 23.2)); maskot('hijau', W / 2 + Math.sin(t * 26) * 9, pt(760, 1130) + (1 - u) * pt(760, 1300) + j * pt(900, 1400), pt(1.62, 2.2), { gaya: 'jatuh', pusing: Math.sin(t * 19) * .05, sengih: -2.6, pandang: [0, -5] }); }
  if (t > 21.9 && t < 25.3) { const u = T(t, 21.95, 22.3), o = T(t, 24.6, 25.2), s = .6 + .4 * lantun(u, 2.4) + .05 * o; g.save(); g.globalAlpha = Math.min(1, u * 6) * (1 - o); g.translate(W / 2, pt(240, 470)); g.rotate(-.03); g.scale(s * pt(1, 1.3), s * pt(1, 1.3)); g.drawImage(LARI, -700, -300); g.restore(); }
  if (t > 28.4 && t < 31.3) kotak(t, 28.55, 30.85, [['Balik'], ['bersama.']], { y: pt(930, 1400), z: 84, t: 158 });
}
let AKHIR = ['lif', 27.3, 400];   // [adegan dalam topi, saat klip bermula, tinggi watak]
function penutup(t) { // 31 s: bulatan mengecil semula jadi topi maskot, topi jadi logo, butang masuk
  senja(); const s = S1 * (S0 / S1) ** dua(T(t, 31.02, 31.95)) * (1 - .035 * Math.sin(Math.PI * T(t, 31.95, 32.3))), p = dua(T(t, 32.45, 33.05)), sk = campur(s, pt(1.24, 1.75), p), x = campur(W / 2, pt(574, W / 2), p), y = campur(campur(H / 2, pt(480, 860), T(t, 31.02, 31.95)), pt(330, 500), p), naik = 1 - lantun(T(t, 31.58, 32.02), 1.1), lif = T(t, 31.02, 31.9);
  // DENAI keluar dari belakang topi, huruf demi huruf
  const zd = pt(260, 290), yd = pt(330, 900); if (TEGAK) { g.fillStyle = '#e07f45'; g.fillRect(0, 1790, W, 200); g.fillStyle = '#ffe1b8'; g.fillRect(0, 1762, W, 34); g.fillStyle = INK; g.fillRect(0, 1756, W, 8); }
  fon(zd, 700); g.textAlign = 'left'; let k = pt(800, W / 2 - g.measureText('DENAI').width / 2); [...'DENAI'].forEach((h, i) => { const w = g.measureText(h).width, u = T(t, 32.7 + i * .07, 33.12 + i * .07); if (u > 0) { const e = .5 + .5 * lantun(u, 1.8); g.save(); g.globalAlpha = Math.min(1, u * 5); g.translate(k + w / 2, yd + (1 - henti(u)) * 90); g.scale(e, e); g.textAlign = 'center'; g.fillStyle = TINTA; g.fillText(h, 0, zd * .354); g.restore(); } k += w; });
  maskot('hijau', x, y, sk, { kelip: kelip(t, 32.3, 33.7, 35.9), sengih: T(t, 32.1, 32.4) * .6, turun: Math.max(0, naik), pandang: [7 * Math.sin(Math.PI * T(t, 33.3, 34.6)), 5 * Math.sin(Math.PI * T(t, 33.3, 34.6))], isi: t < 32.4 ? () => { penuh(INK); g.save(); g.globalAlpha = 1 - T(t, 31.62, 31.85); const q = T(95 * s, 230, 600), v = 1 - q; game(AKHIR[0], t - AKHIR[1], { z: campur(.72, 1, q), x: W / 2, y: campur(H / 2, AKHIR[2], v), dy: campur(0, y - H / 2, v) }); g.restore(); } : null });
  const ayat = (l, y, a) => kata(l.split(' ').map((q) => [q, TINTA]), pt(56, 62), W / 2, y, t, a, 99, { tebal: 500, jarak: .06 });
  if (TEGAK) { ayat('Game co-op 2 hingga 4 orang.', 1110, 33.45); ayat('Percuma.', 1194, 33.8); } else ayat('Game co-op 2 hingga 4 orang. Percuma.', 610, 33.45);
  kotak(t, 33.9, 99, [['haziqbuilds.com/denai', TINTA, 700]], { y: pt(745, 1330), z: 68, t: 136, warna: '#fff' });
  [['merah', pt(160, 140), 34.3, 'diri'], ['kuning', pt(446, 405), 34.42, 'diri'], ['ungu', pt(1464, 670), 34.54, 'lambai'], ['hijau', pt(1750, 940), 34.66, pt('lambai', 'diri')]].forEach(([w, x, a, gaya], i) => { const u = lantun(T(t, a, a + .5), 1.5); if (u > 0) maskot(w, x, pt(948, 1610) + (1 - u) * pt(400, 600), pt(.92, .86), { gaya, ayun: gaya === 'lambai' && t > a + .4 ? Math.sin((t - a) * 9) * .16 * Math.sin(Math.PI * T(t, a + .4, 36.9)) : 0, kelip: kelip(t, 35.2 + i * .13, 36.6) }); });
}
// Kabur gerakan: purata beberapa gambar dalam separuh masa bingkai, hanya bila sesuatu bergerak laju
const LAJU = [[0, .45, 6], [1.4, 2.2, 10], [4.6, 5.5, 10], [7.05, 7.45, 6], [15.35, 16, 14], [16, 16.4, 4], [17.3, 17.7, 6], [17.7, 18.15, 14], [21.15, 23.3, 6], [27.55, 28.4, 12], [31.02, 32, 10], [32.45, 33.3, 6], [34.3, 35.2, 4]].concat([8, 10, 12, 14].flatMap((L) => [[L - .92, L - .56, 8], [L - .56, L + .17, 10], [L + .17, L + .5, 4]]));
async function bingkai(k, halus = 1) { const t = k / 60, n = halus ? Math.max(1, ...LAJU.filter(([a, b]) => t >= a && t <= b).map((q) => q[2])) : 1;
  if (n === 1) { lukis(t); while (kurang.length) { await muat(); lukis(t); } return g.getImageData(0, 0, W, H).data; }
  const J = new Uint16Array(W * H * 4); for (let i = 0; i < n; i++) { const q = t + (i / n) * .55 / 60; lukis(q); while (kurang.length) { await muat(); lukis(q); } const d = g.getImageData(0, 0, W, H).data; for (let j = 0; j < J.length; j++) J[j] += d[j]; } const o = new Uint8ClampedArray(J.length); for (let j = 0; j < o.length; j++) o[j] = J[j] / n; return o; }
const kj = new OffscreenCanvas(W, H), cj = kj.getContext('2d', { willReadFrequently: true });
const jpeg = (d) => { cj.putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, H), 0, 0); return kj.convertToBlob({ type: 'image/jpeg', quality: .98 }); };
window.sedia = (async () => { await Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 60px Fredoka`))); if (!document.fonts.check('600 60px Fredoka')) throw Error('fon tiada'); await sediaLava(); })();
