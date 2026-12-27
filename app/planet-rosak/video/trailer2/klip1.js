// Klip gameplay 1 (15.5 saat, menegak): satu larian lava tanpa potongan, kemudian topi maskot menutup jadi logo.
const TUTUP = 12, LAJUNYA = 1.25, masaAkhir = (t) => 31.95 + (t - TUTUP) * LAJUNYA, MULA_TUTUP = TUTUP - .93 / LAJUNYA;
AKHIR = ['larian', 0, 1060];
lukis = (t) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; kurang = [];
  if (t < MULA_TUTUP) { game('larian', t, { z: campur(1.12, 1, henti(T(t, 0, .7))) });
    kotak(t, .12, 3.3, [['Jangan', TINTA, 700], ['jatuh.', TINTA, 700]], { y: 330, z: 96, t: 176 });
    kotak(t, 8.5, 10.9, [['Lava', TINTA, 700], ['ikut!', TINTA, 700]], { y: 330, z: 96, t: 176 }); }
  else { const q = masaAkhir(t); AKHIR[1] = q - t; penutup(q); } };
LAJU.length = 0; LAJU.push([0, .5, 4], [3.3, 3.6, 4], [8.5, 9, 4], [MULA_TUTUP, 12.05, 10], [12.4, 13.1, 6], [13.88, 14.6, 4]);
