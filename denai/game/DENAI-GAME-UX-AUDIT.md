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

## B. Pusingan kedua: kritikan yang sudah dibaiki (13 Dis 2026)

| # | Kritikan | Apa yang dibuat |
|---|---|---|
| 1 | Tahap 1 mengajar 6 kawalan sekaligus | **Satu kawalan baharu bagi setiap tahap Dunia 1** (`src/learn/controls.js`):<br>Tahap 1: gerak + lompat<br>Tahap 2: + TEMBAK<br>Tahap 3: + LONJAK<br>Tahap 4: + LIBAS (tuas paras air)<br>Tahap 5: + PECUT<br>Tahap 6 dan Dunia 2–5: semua kawalan.<br>Kawalan yang belum dibuka tidak berfungsi, butangnya tidak dipaparkan, dan baris kekunci hanya menyenaraikan yang ada. Tahap yang menambah kawalan bermula dengan kad **"Kawalan baharu: …"** (apa ia, kekuncinya, dan gunanya) |
| 2 | Suis soalan hanya boleh ditembak atau dilibas (Tahap 1 tidak boleh tanpa tembak) | Suis kini juga **ditekan dengan berjalan ke arahnya** (di semua tahap). Masih boleh ditembak atau diketik |
| 3 | "LONJAK × 3" ialah jargon | Disembunyikan sehingga Tahap 3, dan diperkenalkan dengan kad yang menerangkan "3 kali sebelum mendarat" |
| 4 | Telefon potret | **Landskap sahaja**. Telefon yang dipegang tegak hanya nampak skrin penuh "Putar telefon ke mendatar". Tahap yang sedang dimainkan dijeda bila telefon diputar ke potret. Dalam app yang dipasang atau mod skrin penuh, orientasi dikunci kepada landskap. (Tadika tidak terlibat) |
| 5 | Soalan tanpa konteks | Baris di bawah label: "Jawab untuk membuka pintu. Ada petunjuk jika perlu." |
| 6 | Skrin utama terpotong pada tinggi 620px | Susun atur sebelah-menyebelah (logo dan maskot di kiri, menu di kanan) untuk semua landskap sehingga tinggi 760px |
| 7 | Tenaga tidak diterangkan | Di bawah cip tenaga: "Tenaga pulih sendiri. Setiap 5 jawapan betul = +1." |
| 8 | TEMBAK/PECUT di Dunia dan bilik tahap | Di skrin itu hanya ◀ ▶ ▼ dan LOMPAT dipaparkan |
| 9 | "Teka harian / Teka-teki hari ini" berulang | Label kedua kini "Satu teka-teki setiap hari" |
| 10 | Topik vs soalan ("Nombor nisbah" tapi soalan 25 × 7 × 4) | **Disemak, bukan pepijat**: soalan itu memang dari pek `num-rat-op.json` (sifat operasi integer, iaitu Bab 1 Nombor Nisbah Tingkatan 1) |

## C. Yang sengaja tidak dibuat
- **Pintu 2 terpotong di tepi skrin Dunia:** ini cara biasa game platform menunjukkan ada lagi di sebelah (kamera mengikut pemain). Dibiarkan.
- **Satukan 9 fail CSS:** kerja besar dan berisiko (semua skrin berubah). Patut dibuat sebagai projek berasingan, dengan tangkapan skrin sebelum dan selepas untuk setiap skrin. Semua pembaikan audit ini diletakkan di lapisan terakhir (`v8-ekspedisi.css`, `dunia.css`) supaya mudah dipindahkan nanti.

## D. Peraturan game yang disemak
- ✅ Percubaan soalan dihadkan (maksimum 3, tetapi tidak pernah sampai pilihan terakhir yang pasti betul melalui penyingkiran).
- ✅ Jawapan salah memberi petunjuk, dan selepas habis cubaan jawapan ditunjukkan serta soalan itu dijadualkan untuk diulang.
- ✅ Tahap dibuka mengikut urutan, dan pintu dunia seterusnya dibuka selepas 8 tahap.
- ✅ Pintu soalan tetap terbuka walaupun jawapan salah ("Semak jawapan tadi ya"), jadi pemain tidak tersekat.
