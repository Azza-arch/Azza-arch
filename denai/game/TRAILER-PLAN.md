# Pelan Treler: "DENAI · Ekspedisi Berdua" (1 min 15 s)

Status: **dibuat** (12 Dis 2026). Semua rakaman ialah permainan sebenar (dua pemain, pelayan co-op tempatan),
dirakam dalam gerak perlahan lalu dimainkan pada 60 fps. Muzik disintesis dengan kod (boleh ganti trek berlesen).
URL di kad penutup belum diletak: tunggu alamat daripada pemilik.
Versi 2 (maklum balas pemilik: "banyak level, patut ada smooth transition"): bahagian mekanik kini satu perjalanan
ikut turutan tahap 1→6: shot lebar seluruh pulau (6 pintu), kamera masuk ke pintu 1, kemudian setiap tahap disambung
dengan whip pan (kabur gerakan) dan lencana laluan "n/6" di penjuru atas yang terisi satu demi satu; masuk gua: gelap.
Versi 3 (pemilik: "plot twist… boss akhir cacing"): kekacauan kini termasuk tembak siput; klimaks Tahap 6 ialah twist:
tuas terakhir ditarik, muzik berhenti mati (bar 29), tanah bergegar, Cacing Gergasi keluar dan tajuknya jatuh tepat pada
bar 30 (tema bos A minor), batu jatuh + tembak, cacing lari pada kord C major besar, bendera, bintang, kad penutup. Cara bina semula: `trailer/README.md`.
Sasaran penonton: budak **dan** remaja.

## 1. Kajian: apa yang membuatkan treler game berkesan

| Prinsip | Sumber | Maksud untuk kita |
|---|---|---|
| **Hook → Genre → Isi** | Derek Lieu (penyunting treler game, melalui PC Gamer dan Game Developer) | Mula dengan momen paling menarik, kemudian tunjuk jenis game, baru isi |
| **Hook dalam 10–15 saat pertama**, idealnya terus dari saat 0 | Derek Lieu; Steam Page Analyzer | Tiada logo atau skrin hitam di awal |
| **Jangan buka dengan logo**: perhatian penonton jatuh selepas ~5 saat | Derek Lieu; Steam Page Analyzer ("kesilapan paling biasa") | Logo hanya di hujung |
| **Gameplay dahulu**: kebanyakan pengunjung Steam mahu lihat apa yang mereka akan buat | Valve, dokumentasi Steamworks | 100% rakaman game sebenar, bukan animasi palsu |
| **60–90 saat** untuk treler utama | Steam Page Analyzer | 75 saat: tepat dalam julat |
| **Ada naik dan turun**: kalau semua bertenaga tinggi, tiada apa yang rasa tinggi | Derek Lieu | Satu momen sunyi (gua gelap) sebelum klimaks |
| **Satu idea mudah dikongsi** | Derek Lieu | "Tiada siapa boleh siap seorang diri" |
| **Penonton faham genre dalam 15 saat**; HUD membantu | panduan itch.io, Game Developer | Tunjuk dua peranti dan dua watak sejak awal |
| **Co-op = jual "berdua"**, komedi slapstik, tema kerjasama | Treler It Takes Two (EA, PC Gamer) | Momen lucu dan "kacau kawan", bukan sekadar teka-teki |
| **Panggilan bertindak (CTA)** sering terlupa | Game Developer | Kad akhir: di mana main, cara ajak kawan |

Penting untuk remaja: humor, kekecohan, rasa "susah tapi puas", dan versi menegak 9:16 untuk TikTok dan Reels.

## 2. Papan cerita (75 saat, 16:9, 1920×1080)
Muzik: rentak ceria lebih kurang 124 BPM. Potongan ikut rentak. Kapsyen BM besar, kerana video media sosial selalunya dimainkan tanpa bunyi.

| Masa | Babak | Skrin | Bunyi / teks |
|---|---|---|---|
| **0:00–0:04** | **Hook (lawak)** | P2 melompat ke atas kepala P1. P1 berjalan pergi, dan P2 jatuh ke air. | Percikan air, muzik berhenti sekejap |
| 0:04–0:07 | **Hook (wow)** | Jungkat-jungkit: P1 terjun, P2 terpelanting tinggi keluar dari skrin | Muzik mula kuat |
| 0:07–0:09 | Kad | **"2 pemain. 2 peranti. 1 pulau."** | |
| 0:09–0:15 | **Genre** | Skrin terbelah: telefon (P1) dan laptop (P2) pada saat yang sama. P1 pijak suis, dan pintu terbuka di skrin P2. | Kapsyen kecil: "Setiap orang guna peranti sendiri" |
| 0:15–0:17 | Kad | **"Tiada siapa boleh siap seorang diri."** | |
| 0:17–0:38 | **Isi: 6 cara bekerjasama** (2.5–3 s setiap satu, makin laju) | Pijak butang · Naik bahu · Terpelanting · Tarik serentak (bulatan 3-2-1) · Tolak kotak gergasi · Bawa tanglung | Kapsyen satu perkataan untuk setiap babak |
| 0:38–0:44 | **Turun (sunyi)** | Gua Gelap: hanya cahaya tanglung, kristal muncul satu-satu, rakan melompat di atasnya | Muzik reda, bunyi gua |
| 0:44–0:54 | **Kekecohan (remaja)** | Tolak rakan keluar dari butang (pintu tertutup depan dia), kemudian high five "Geng berdua!", ping, frasa "Tolong!", jatuh dan ketawa | Kad: **"Kerjasama… atau kekacauan?"** |
| 0:54–1:03 | **Klimaks** | Tahap 6: kotak + kepala + lonjakan, tuas serentak, pacak bendera, bunga api, bar sinematik "Ekspedisi berjaya!" | Muzik paling tinggi |
| 1:03–1:08 | Ganjaran | Bintang muncul satu-satu, patung emas pasukan di Pulau | Bunyi "ting" bintang |
| **1:08–1:15** | **Kad akhir (CTA)** | Logo **DENAI · Ekspedisi Berdua** · "Percuma di pelayar · telefon & komputer" · "Ajak kawan dengan kod bilik 6 huruf" · alamat laman | Nota akhir muzik |

**Versi 9:16 (30 saat)** untuk TikTok dan Reels: hook 0:00–0:07, kekecohan, klimaks, kad akhir.

## 3. Cara membuatnya (bila diluluskan)
1. **Rakaman sebenar:**
   - dua pelayar Playwright sebenar dengan pelayan tempatan;
   - setiap babak diatur: kedudukan dengan titik debug, input papan kekunci berskrip;
   - masa maya (*virtual time*) diambil bingkai demi bingkai, supaya 60 fps lancar walaupun dirakam tanpa GPU.
2. **Kad teks dan logo:** halaman HTML gaya DENAI (fon Baloo 2, warna sama) yang dirakam jadi bingkai.
3. **Suntingan:** `ffmpeg` (tersedia dalam persekitaran ini) untuk potongan ikut rentak, skrin terbelah, kapsyen, dan pudar masuk/keluar.
4. **Muzik:** perlu keputusan pemilik (lihat bahagian 5). Bunyi kesan diambil daripada Kenney (CC0, sudah ada dalam projek).
5. **Hasil:** `trailer-16x9.mp4` (75 s) dan `trailer-9x16.mp4` (30 s), dengan tangkapan setiap babak untuk semakan.

## 4. Kejujuran treler
- Hanya ciri yang **sudah ada** dalam game ditunjukkan.
- Frasa seperti "Salah kau!" dan baling rakan belum wujud, jadi tidak ditunjukkan. Kalau pakej remaja (relik emas, rekod masa) dibina dahulu, treler boleh tunjuk cabaran dan pingat. Itu lebih menarik untuk remaja.

## 5. Keputusan pemilik diperlukan
1. **Muzik:** trek bebas royalti yang pemilik pilih (perlu fail dan lesen), atau muzik ringkas yang dijana sendiri (tiada isu lesen, kurang profesional)?
2. **Bila buat:** sekarang, atau selepas pakej remaja (relik emas, rekod masa, Mod Mencabar)?
3. **Alamat dalam kad akhir:** alamat laman sebenar DENAI.

## Sumber
- PC Gamer: [The art of making effective game trailers](https://www.pcgamer.com/the-art-of-making-effective-game-trailers)
- Medium: [Making great game trailers with Derek Lieu](https://medium.com/@valadria/making-great-game-trailers-with-derek-lieu-c8b5b9243758)
- Valve: [Steamworks: Trailer](https://partner.steamgames.com/doc/store/trailer)
- Steam Page Analyzer: [Steam trailer best practices](https://www.steampageanalyzer.com/blog/steam-trailer-best-practices)
- Game World Observer: [Common game trailer mistakes](https://gameworldobserver.com/2022/09/22/common-game-trailer-mistkaes-indie-developers-steam)
- Game Developer: [Indie trailer tips](https://www.gamedeveloper.com/business/indie-game-indie-trailer-tips-for-making-a-trailer)
- EA: [It Takes Two official gameplay trailer](https://www.ea.com/games/it-takes-two/news/it-takes-two-official-gameplay-trailer)
- PC Gamer: [It Takes Two trailer: bizarre co-op gameplay](https://www.pcgamer.com/it-takes-two-trailer-showcases-bizarre-co-op-gameplay-and-a-shouting-book-named-dr-hakim)
