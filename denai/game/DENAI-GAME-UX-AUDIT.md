# Audit UX/UI: Game DENAI (pengembaraan Dunia 1–5)

Disemak pada 13 Dis 2026 di landskap 1331×620 dan telefon potret 390×844. Aliran yang disemak: skrin utama → Dunia (pintu) → bilik tahap → Tahap 1 → soalan pintu.

## A. Sudah dibaiki

| # | Masalah | Pembaikan |
|---|---|---|
| 1 | **Soalan pintu kurang jelas.** Di skrin lebar, soalan kecil di kiri dan jawapan jauh di kanan (grid dua lajur). Label "SOALAN PINTU" kecil dalam huruf mono, dan butang petunjuk hanya ikon "?" | Soalan kini besar dan di tengah, dibaca dahulu, dengan jawapan terus di bawahnya (2×2, atau 4 sebaris di telefon mendatar). Label jadi pil yang mudah dibaca, dan butang tertulis **"Petunjuk"** |
| 2 | Di telefon potret, teks soalan menyentuh garis merah margin buku | Teks dianjak ke kanan garis |
| 3 | Notis "putar peranti" menindih butang menu ☰ dan bar berlian | Notis diletakkan di bawah bar atas dan hilang sendiri selepas 6 saat |
| 4 | Kad "Dunia 1: Pinggir Hutan / Masuk" di telefon terpecah satu perkataan sebaris, dan ditindih butang PECUT | Kad selebar skrin dan dinaikkan di atas semua butang sentuh |

Ujian: `f2-dunia`, `f3-levels`, `f3b-dunia2`, `f3e-dunia5`, `p2a-level`, `p2b-support` dan `p2c-progress` semuanya lulus.

## B. Kritikan dan cadangan (belum dibuat)

### Keutamaan tinggi
1. **Tahap 1 mengajar terlalu banyak kawalan sekaligus.** Baris kekunci: "A/D gerak · Space lompat · J tembak (tahan ↓ di udara = lonjak) · K libas · Shift pecut". Tahap 1 ("Langkah pertama") hanya perlu **gerak dan lompat**. Cadangan: perkenalkan satu kawalan baharu bagi setiap tahap (tahap 2: tembak, tahap 3: libas, dan seterusnya), dengan papan tanda dalam dunia game, bukan teks di bawah skrin.
2. **HUD guna jargon.** "LONJAK × 3" tidak difahami tanpa penerangan. Berlian "0/5" juga tidak menjelaskan berlian itu untuk apa. Cadangan: ikon dengan tooltip sekali sahaja ("Lonjak: tekan ↓ di udara untuk melantun"), dan berlian dikaitkan dengan bintang tahap.
3. **Telefon potret tidak benar-benar disokong.** Game dikecilkan ke tengah, jadi HUD terapung di tengah skrin dengan teks sangat kecil, dan butang PECUT menindih kawasan permainan (lubang). Pilih satu:
   (a) kunci kepada landskap dengan skrin "putar peranti" penuh semasa bermain, atau
   (b) reka susun atur potret sebenar (kamera lebih tinggi, HUD di atas, butang di zon bawah yang kosong).
   Pilihan (a) lebih cepat dan selamat.
4. **Topik dunia dan soalan tidak sepadan.** Pintu Dunia 1 tertulis "Nombor nisbah", tetapi soalan pertama ialah "25 × 7 × 4". Ini perlu disemak dalam `Hooks.items.pickSkill(W.skill)`. Jika sengaja (ulang kaji), kad Dunia patut berkata begitu.
5. **Soalan tanpa konteks ganjaran.** Pemain tidak tahu kenapa perlu menjawab. Cadangan: tambah baris kecil di bawah label, contohnya "Jawab betul untuk buka pintu", dan tunjukkan pintu terbuka (animasi) selepas betul.

### Keutamaan sederhana
6. **Skrin utama di skrin pendek (tinggi 620px):** logo DENAI terpotong di atas, dan "Papan mata / Akaun" terkeluar di bawah. Cadangan: skala maskot ikut tinggi skrin.
7. **Pintu 2 terpotong di tepi kanan** di Dunia (landskap). Ini OK sebagai "ada lagi di sana", tetapi nombor "2" yang terpotong nampak seperti pepijat. Cadangan: tambah anak panah "→" di tepi skrin.
8. **Butang TEMBAK/PECUT dipaparkan di Dunia dan bilik tahap**, padahal tiada musuh di situ. Sembunyikan butang yang tidak berguna di skrin tersebut.
9. **"Teka harian / Teka-teki hari ini"** ialah dua label yang sama maksud dan bertindih. Cukup satu.
10. **Hutang reka bentuk CSS:** 9 lembaran gaya (`ui`, `v3`, `v4`, `v6`, `v7`, `style`, `dunia`, `proto`, `v8-ekspedisi`) saling menindih, dan banyak `!important`. Setiap pembetulan kecil perlu ditambah di lapisan terakhir. Cadangan: satukan kepada `tokens.css` dan satu `ui.css` sebelum ciri baharu ditambah.

### Peraturan game yang disemak
- ✅ Percubaan soalan dihadkan (maksimum 3, tetapi tidak pernah sampai pilihan terakhir yang pasti betul melalui penyingkiran).
- ✅ Jawapan salah memberi petunjuk, dan selepas habis cubaan jawapan ditunjukkan serta soalan itu dijadualkan untuk diulang.
- ✅ Tahap dibuka mengikut urutan, dan pintu dunia seterusnya dibuka selepas 8 tahap.
- ⚠️ Tenaga "5/5 ± 50 min main" di skrin utama tidak diterangkan kepada pemain baharu: apa jadi bila habis? Tambah satu ayat ("Tenaga pulih sendiri. 5 jawapan betul = +1").
