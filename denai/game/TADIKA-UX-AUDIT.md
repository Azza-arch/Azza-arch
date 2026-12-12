# Audit UX/UI: Taman Nombor (DENAI Tadika)

Disemak pada 12 Dis 2026, pada skrin landskap 1331×559 dan telefon potret 390×844.

## A. Pepijat yang sudah dibaiki

| # | Masalah | Punca | Pembaikan |
|---|---|---|---|
| 1 | Lebah dan lalat hiasan di peta terbang **mengundur** | Sprite Kenney menghadap kiri, tapi animasi `fly-by` menggerakkan mereka ke kanan | Sprite diterbalikkan (`scaleX(-1)`) supaya menghadap arah terbang |
| 2 | Lebah di peta **tiada animasi** (kepak tak bergerak) | Hanya satu bingkai (`bee_a`) yang dipakai | Dua bingkai `bee_a` dan `bee_b` silih ganti (kepak), sama seperti dalam permainan |
| 3 | Dalam Tangkap Lebah, lebah sebelah kanan menghadap **keluar** skrin, dan lebah bergerak ke belakang semasa terapung | Logik flip terbalik (kod kata "menghadap tengah" tapi buat sebaliknya); arah muka tak ikut arah gerak | Lebah sentiasa menghadap arah dia bergerak, dan berpusing dengan lembut (`transition`). Bila animasi dikurangkan (reduced motion), lebah menghadap ke tengah |
| 4 | Dalam Katak makan lalat, semua lalat menghadap **jauh dari katak** | Flip yang sama terbalik | Lalat di kiri pula yang diterbalikkan, jadi semua menghadap katak |
| 5 | Susunan peta **1–5 kemudian 10, 9, 8, 7, 6** (barisan bawah dari kanan ke kiri) | Susunan "ular" | Kini dibaca macam garis nombor, dari kiri ke kanan: satu baris 1–10 di landskap, dan 1–5 di atas 6–10 di potret. Siegler & Ramani (2008), kajian yang dirujuk dalam kod sendiri, menunjukkan papan nombor yang **lurus dari kiri ke kanan** paling membantu |
| 6 | Katak di peta menutup ikon tahap 1 | Katak diletakkan di atas sudut nod | Katak kini berdiri di atas nod, dan nombor tahap tidak tertutup |
| 7 | Arahan soalan kurang jelas: "Beri katak tiga lalat" (beri macam mana?) | Arahan tak sebut apa yang perlu ditekan | "Katak lapar! **Ketik** tiga lalat untuk katak." dan "…**Ketik** empat lalat lagi." |
| 8 | Papan tanda "?" kosong dalam Tangkap Lebah mengelirukan budak, kerana nampak macam ada soalan lain | Papan dipaparkan sejak awal | Papan tersembunyi, dan hanya muncul (bersama nombor) selepas 2 cubaan salah |
| 9 | Label "Main bebas" nampak macam butang padahal bukan | Gaya yang sama dengan butang (sempadan dan latar) | Kini hanya tajuk teks di atas tiga butang permainan |

Ujian: `npm test`, `f1-peta`, `k2-taman`, `k1-katak` dan `d4-kids` semuanya lulus.

## B. Kritikan UX dan cadangan (belum dibuat, perlu keputusan)

Rujukan: Hirsh-Pasek et al. (2015) *Putting Education in "Educational" Apps*, iaitu empat tiang aplikasi pendidikan: aktif, fokus, bermakna dan sosial. Juga amalan apl kanak-kanak yang berjaya (Khan Academy Kids, Endless Numbers dan Duolingo ABC): suara dahulu, teks kemudian; satu tindakan untuk satu skrin; dan petunjuk tangan jika budak tidak bergerak.

### Keutamaan tinggi
1. **Tiada demo "apa nak buat".** Budak 4–5 tahun tak boleh membaca kapsyen. Cadangan: jika tiada ketikan selama 6 saat, tunjukkan animasi tangan 👆 yang mengetik *sebarang* lalat atau kepik (bukan jawapan dalam Tangkap Lebah), dan ulang suara arahan.
2. **Skrin peta tiada suara.** Bila masuk, budak tak tahu nak tekan apa. Cadangan: "Ketik tahap satu untuk mula!" dengan tangan menunjuk nod yang terbuka. (Pelayar menyekat suara sebelum ketikan pertama, jadi suara diputar selepas ketikan pertama di mana-mana.)
3. **Main bebas melangkau kurikulum.** Tangkap Lebah bebas terus guna nombor 1–9, dan menu Katak membuka Tambah/Tolak tanpa kunci, sedangkan peta bermula dengan 1–3. Cadangan: julat dalam main bebas ikut tahap tertinggi yang sudah siap di peta (contohnya selepas tahap 4, lebah guna 1–5).
4. **Ketik dan Kira dengan 1 kepik** sahaja: soalan "Berapa kepik?" dengan pilihan 1/2/3 terlalu mudah. Dalam main bebas, mulakan dengan sekurang-kurangnya 2 kepik.
5. **Tahap 4 dan 7 hampir sama** (Kenal 1–5 dengan 3 lebah, dan Cari 1–5 dengan 4 lebah). Cadangan: tahap 7 menjadi "Cari 1 hingga 7", supaya kemajuan lebih jelas sebelum Jejak Nombor 1–10.

### Keutamaan sederhana
6. **Kapsyen terlalu kecil** (lebih kurang 14px) dan diletakkan dalam bar atas yang panjang. Ibu bapa yang membaca bersama perlukan teks sekurang-kurangnya 18px. Di landskap, kapsyen boleh dipendekkan.
7. **"Berapa kepik?" muncul dua kali** (dalam kapsyen dan dalam kotak jawapan). Cukup satu kali, dalam kotak jawapan.
8. **Tambah: papan tanda tunjuk 4 (yang perlu diketik)** tetapi soalan akhir ialah "semuanya" (6). Cadangan: papan tanda tunjuk "2 + 4" semasa soalan akhir, supaya simbol tambah diperkenalkan.
9. **Menu Katak (main bebas):** ikon tahap 3 berbeza (katak, sedangkan yang lain lalat), dan label seperti "Kira 6 hingga 10" ialah teks kecil yang budak tak boleh baca. Cadangan: tunjuk bilangan lalat sebagai titik (●●●) atau gambar sahaja.
10. **Potret:** butang Main bebas tiada nama (ikon sahaja). Ini OK untuk budak, tetapi tambah `title`/suara bila diketik dan ditahan.
11. **Garisan 5→6 di potret** melintang secara pepenjuru. Ini boleh diterima (macam membaca baris baru), tetapi lebih kemas jika diganti dengan anak panah kecil "⤶" di hujung baris.

### Peraturan permainan (game rules) yang disemak
- ✅ Tiada perkataan "salah". Jawapan yang salah hanya digoyang dan diberi petunjuk suara.
- ✅ Nombor yang selalu salah keluar lebih kerap, dan nombor yang sama tidak keluar dua kali berturut-turut.
- ✅ Had harian lembut 15 minit, dan ibu bapa tekan-tahan untuk tambah 5 minit.
- ✅ Pelekat hanya bertambah (tiada streak yang boleh hilang).
- ⚠️ Kepik yang dikira menunjukkan nombor (1, 2, 3…), jadi soalan "Berapa?" sebenarnya hanya mengulang nombor terakhir. Ini sengaja (prinsip kardinal: nombor terakhir = jumlah), tetapi pada tahap 8 boleh disembunyikan tag sebelum soalan untuk menguji.
- ⚠️ Katak: mengetik lalat yang berlebihan tidak menolak apa-apa. Ini baik, tetapi tiada maklum balas "kenyang" yang visual selain goyangan. Cadangan: katak menggeleng atau memegang perut.

## C. Susunan (urutan) yang disyorkan
Peta: **Lebah (kenal) → Kepik (kira) → Katak (beri)**, diulang dengan julat 1–3, kemudian 1–5, kemudian 3–6/banding, dan diakhiri Jejak 1–10. Susunan ini betul secara pedagogi: kenal simbol, kemudian kira objek, kemudian hasilkan kuantiti. Butang Main bebas juga mengikut urutan yang sama. Yang perlu diubah hanya tahap 7 (lihat B5).
