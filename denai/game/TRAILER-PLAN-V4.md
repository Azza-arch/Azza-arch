# Pelan Treler v4: DENAI · Ekspedisi Berdua (lepas level 4 babak)

Status: **pelan** (12 Dis 2026). Treler v3 (`TRAILER-PLAN.md`) guna susunan level lama: tiada babak, spring, tali,
kunci, batu tolak, lif atau lantai runtuh, dan puncak Tahap 6 sudah beralih (x+48). v4 ialah satu **set video**,
bukan satu treler sahaja, kerana setiap platform mahu bentuk yang lain.

## 1. Kajian ringkas

### 1.1 Treler utama (YouTube, laman web, Play Store)
| Dapatan | Sumber | Maksud untuk kita |
|---|---|---|
| Gameplay dari saat pertama; penonton langkau logo dan shot pembukaan yang panjang | Game World Observer, Game Developer | Tiada logo di awal. Saat 0 sudah main |
| Media sosial: kira-kira 1.6 saat untuk tarik perhatian; jangan mula perlahan | Keywords Studios | Hook mesti ada pergerakan dan kejutan dalam 2 saat |
| Hook = "maklumat menarik yang buat orang nak cuba atau berbual tentangnya" | Game Maker's Toolkit | Hook kita: "seorang jatuh, seorang tarik naik dengan tali" |
| Struktur 3 bahagian: hook (~10 s), pameran, penutup; bawah 90 s | itch.io | Treler utama 60–75 s |
| Lebih banyak potongan tidak semestinya lebih baik; treler game kena terangkan, bukan sekadar laju | Derek Lieu | Shot mekanik 2.5–3 s, cukup untuk faham |
| Potong ikut rentak itu bagus, tapi tidak semua potongan wajib atas beat | Derek Lieu, No Film School | Aksi utama setiap shot jatuh atas beat; yang lain bebas |
| Kapsyen membantu; kebanyakan penonton telefon tidak hidupkan bunyi | itch.io, Creatify | Kapsyen BM besar pada semua versi |

### 1.2 Reels / TikTok / Threads (menegak)
| Dapatan | Sumber | Maksud untuk kita |
|---|---|---|
| 9:16 masih dominan untuk iklan game (74% dalam satu analisis) | Segwise (laporan Q4 2025, vendor) | Kalau hanya satu nisbah, buat 9:16 |
| Pembukaan paling biasa: terus gameplay (69%), tempo laju | Segwise | Sama seperti treler utama: main dari saat 0 |
| Kad teks 1.5–3 s; peralihan kad ≤200 ms | Creatify | Kad pendek, peralihan pantas |
| Hook → demo jujur → CTA yang jelas | Singular, Admiral Media | Satu reel = satu idea, CTA "main di pelayar" |
| "Fake-out hook" (tunjuk benda yang tiada dalam game) | Admiral Media | **Kita tidak buat.** Game budak, dan ia mengelirukan |

Peratusan ini daripada blog vendor iklan. Anggap sebagai arah, bukan fakta tetap.

### 1.3 Video kedai app
| Kedai | Spesifikasi | Sumber |
|---|---|---|
| Google Play | Satu video promo, pautan YouTube (awam atau unlisted, boleh embed). Disyorkan 16:9. Panjang disyorkan 30–90 s, maksimum yang disebut 2 min | Blog ASO (AppFollow, Adjust, AppMySite). Semak dengan Play Console sebelum muat naik |
| App Store (jika ada iOS nanti) | 15–30 s, sehingga 3 video, H.264 .mp4/.mov, ≤500 MB, ikut resolusi peranti | Apple, App Store Connect Help |

### 1.4 Cara studio buat animasi dan peralihan
| Teknik | Apa | Untuk DENAI |
|---|---|---|
| **Rakaman dalam enjin** | Game dikunci 60 fps, UI boleh disorok, kamera dan replay dikawal skrip | Kita sudah ada: Playwright + masa perlahan (`trailer/lib.cjs`) → 60 fps lancar |
| **Kamera berskrip** | Pergerakan kamera licin dengan kod, bukan keyframe tangan | Tambah `camera.pan/zoom` berskrip dalam take (contoh: ikut spring naik ke langit) |
| **Whip pan** | Pan laju dengan kabur gerakan; potong di titik kabur, tambah bunyi "swoosh" | Sudah ada dalam `edit.py` antara pulau |
| **Match cut** | Dua shot disambung oleh bentuk atau gerak yang sama | Kunci kuning (P1) → kunci merah (P6); budak lompat spring → mendarat di pulau lain |
| **Iris / wipe piksel** | Bulatan tutup-buka atau jalur piksel, sesuai gaya retro | Masuk dan keluar babak, ikut gaya "Babak n" dalam game |
| **Hit bunyi** | Bunyi tegas pada beat untuk tekankan aksi | Spring, kunci, batu jatuh, cacing keluar |
| **Peta perjalanan** | Zoom keluar ke peta dan laluan diisi | Sudah ada: lencana laluan `r0…r6` |
| **Kejujuran** | Shot kamera bebas dan replay dilabel; sekurang-kurangnya satu laluan dengan UI sebenar | Semua footage ialah permainan sebenar; UI kekal dalam shot split screen |

## 2. Set video v4

| # | Video | Nisbah | Panjang | Untuk |
|---|---|---|---|---|
| A | Treler utama v4 | 16:9 1920×1080 | 60–75 s | YouTube, laman DENAI, Play Store promo |
| B | Treler menegak | 9:16 1080×1920 | 30 s | Reels, TikTok, Threads, Shorts |
| C | 6 reel mekanik (siri devlog) | 9:16 | 10–15 s setiap satu | Threads plan (post 1, ikut `THREADS-PLAN.md`) |
| D | Video kedai | 16:9 (Play), ikut peranti (iOS) | 30 s | Bila jadi app |
| E | Templat reel nombor pemain | 9:16 | 8 s | Recap mingguan (nombor dari report Telegram) |

## 3. Papan cerita A: treler utama (72 s, 124 BPM, 1 bar ≈ 1.94 s)

| Masa | Bahagian | Skrin | Bunyi / teks |
|---|---|---|---|
| 0:00–0:03 | **Hook (lawak + wow)** | Tahap 3: P2 terlepas tebing dan jatuh. Tali tegang, berayun. P1 tarik dia naik ke atas | Bunyi tali tegang, muzik masuk pada saat P2 sampai atas |
| 0:03–0:05 | Hook 2 | Spring: P1 terpelanting tinggi; kamera ikut naik, whip pan ke bawah | "Boing" pada beat |
| 0:05–0:07 | Kad | **"2 pemain. 2 peranti. 1 pulau."** | |
| 0:07–0:13 | **Genre** | Skrin terbelah, telefon dan laptop: P1 tolak batu ke atas plat, pintu terbuka di skrin P2 | Kapsyen: "Setiap orang guna peranti sendiri" |
| 0:13–0:15 | Kad | **"6 pulau. 4 babak setiap satu."** | Tajuk "Babak 1" dari game jadi peralihan iris |
| 0:15–0:39 | **Perjalanan** (peta → pulau 1→6, lencana `r1…r6`, whip pan antara pulau) | P1: batu + kunci · P2: lif bergerak, lantai runtuh · P3: jungkat-jungkit · P4: lif plat, kunci ke pintu · P5: batu isi lubang · P6: spring ke tebing kunci merah | Satu kapsyen pendek setiap pulau, 3–4 s setiap pulau |
| 0:39–0:44 | **Turun (sunyi)** | Gua gelap: cahaya tanglung sahaja | Muzik reda |
| 0:44–0:52 | **Kekacauan** | Tembak siput, lantai runtuh bawah kaki kawan, hantar balik, kunci jatuh | Kad: **"Kerjasama… atau kekacauan?"** |
| 0:52–1:02 | **Twist + klimaks** | Tuas terakhir: muzik berhenti mati, tanah bergegar, Cacing Gergasi keluar pada beat; batu jatuh + tembak; cacing lari; bendera | Tema bos, kemudian kord besar |
| 1:02–1:06 | Ganjaran | 3 bintang (kena kutip semua relik), patung pasukan | "Ting" bintang |
| 1:06–1:12 | **Kad akhir** | Logo · "Percuma di pelayar" · "Ajak kawan dengan kod 6 huruf" · alamat | Nota akhir |

## 4. Papan cerita B: menegak 30 s

Idea utama: **skrin terbelah atas-bawah**. Atas = telefon P1, bawah = laptop P2. Bentuk ini sesuai untuk 9:16
dan terus tunjuk "berdua" tanpa kata.

| Masa | Skrin |
|---|---|
| 0:00–0:02 | Tali: jatuh dan ditarik naik (atas dan bawah serentak) |
| 0:02–0:04 | Teks besar di tengah: "Kau tak boleh habis level ni sorang" |
| 0:04–0:16 | 4 mekanik × 3 s: batu ke plat, kunci, spring, lantai runtuh |
| 0:16–0:24 | Cacing Gergasi keluar → kalah |
| 0:24–0:30 | Bintang + kad akhir: "Main percuma di pelayar. Ajak kawan." |

**Zon selamat:** UI Reels dan TikTok menutup bahagian atas, bahagian bawah dan butang di kanan. Letak teks dan aksi
penting di tengah. Anggaran: jauhi kira-kira 15% atas, 25–35% bawah dan 15% kanan. Semak dengan templat rasmi setiap
platform sebelum render akhir.

## 5. Siri C: reel mekanik (gaya devlog, ikut cara @christyhuu)

Setiap reel ada format yang sama, supaya orang kenal: **masalah → percubaan → jadi**. Suara ialah teks atas skrin
dan suara sendiri (pilihan), bukan suara AI.

| Reel | Isi (10–15 s) | Post (ikut `THREADS-PLAN.md`) |
|---|---|---|
| C1 Babak | Level lama habis 1 min → kini 4 babak | Sel 15 Dis |
| C2 Spring | Phone lama lompat 2x tinggi → fix langkah physics | Rab 16 Dis |
| C3 Batu | Batu tersekat, level stuck → had batu | Kha 17 Dis |
| C4 Kunci | Sorang ambil kunci, sorang buka jalan | Jum 18 Dis |
| C5 Tali | Jatuh → ditarik naik | Sab 19 Dis |
| C6 Cacing | Boss akhir keluar | Ahd 20 Dis |

## 6. Cara buat (guna pipeline yang sudah ada)

1. **Kemas kini `trailer/scenes.cjs`** untuk susunan level baru (`levels.js`): take baru `tali`, `spring`, `batu`,
   `kunci`, `lif`, `runtuh`, `lubang`, `bos6` (puncak x+48). Kedudukan diset dengan endpoint debug "place";
   dalam take, semuanya input papan kekunci sebenar.
2. **Kamera berskrip** untuk shot spring (ikut naik) dan shot peta (zoom keluar/masuk). Tambah dalam take, bukan dalam game.
3. **Peralihan baru dalam `edit.py`:** iris piksel (bulatan) untuk masuk babak, match cut kunci, dan susunan atas-bawah
   untuk 9:16. Whip pan dan lencana laluan diguna semula.
4. **Kad teks** dalam `trailer/cards.html`, ikut `WEB-RULES.md`: tiada sparkle, tiada glow, tiada nombor rekaan.
   Fon DENAI (Pixelify Sans tajuk, Nunito badan) supaya sama dengan game.
5. **Muzik:** guna semula muzik 124 BPM yang dijana (tiada isu lesen), atau trek berlesen pilihan pemilik.
6. **Render:** `trailer-v4-16x9.mp4`, `trailer-v4-9x16.mp4`, `reel-c1…c6.mp4`. Fail mp4 dan frame **tidak** di-commit.
7. **Semak:** contact sheet (`sheet.py`) setiap take, dan tonton versi menegak dengan bunyi ditutup.

## 7. Kejujuran dan budak

- Hanya ciri yang sudah ada dalam game. Tiada "fake-out hook".
- Tiada muka atau nama budak sebenar dalam video tanpa izin bertulis ibu bapa.
- YouTube: tanda video sebagai **"Made for kids"** kalau sasaran utama budak (ini menutup komen dan iklan berpersonal).
- Nombor pemain dalam reel E hanya daripada report Telegram, dengan nota "bukan orang unik".

## 8. Keputusan pemilik

1. **Alamat di kad akhir** (masih belum ada sejak v1).
2. **Muzik:** muzik yang dijana sendiri, atau trek berlesen?
3. **Turutan:** reel C1–C6 dahulu (untuk post minggu depan), kemudian A dan B.

## Sumber
- Game World Observer: [Common game trailer mistakes](https://gameworldobserver.com/2022/09/22/common-game-trailer-mistkaes-indie-developers-steam)
- Game Developer: [Indie trailer tips](https://www.gamedeveloper.com/business/indie-game-indie-trailer-tips-for-making-a-trailer)
- Keywords Studios: [5 top indie trailer tips](https://www.keywordsstudios.com/en/about-us/news-events/news/5-top-indie-trailer-tips-from-my-14-years-of-trailer-making/)
- itch.io: [Creating a trailer that sells your game](https://itch.io/blog/1030474/creating-a-trailer-that-sells-your-game-a-complete-guide-for-indie-and-aaa-developers.amp)
- Game Maker's Toolkit: [How to Make an Indie Game Trailer (transkrip)](https://amara.org/subtitles/UnJN0fMK8Och/en/1/download/How%20to%20Make%20an%20Indie%20Game%20Trailer%20%20Game%20Makers%20Toolkit.en.txt)
- Derek Lieu: [More trailer editing is not better](https://derek-lieu-yrd2.squarespace.com/blog/2023/4/23/more-trailer-editing-is-not-better-trailer-editing)
- No Film School: [How to edit trailer music](https://nofilmschool.com/how-to-edit-trailer-music)
- Storyblocks: [Film editing techniques](https://www.storyblocks.com/resources/tutorials/film-editing-techniques)
- Segwise: [Mobile game creative insights Q4 2025](https://mobile-game-creative-insights-report-q4-2025.segwise.ai/)
- Creatify: [Scroll-stopping mobile video ads](https://creatify.ai/blog/mobile-advertising-how-to-create-scroll-stopping-mobile-video-ads)
- Admiral Media: [Mobile game creative strategy](https://admiral.media/mobile-game-creative-strategy/?format=markdown)
- Singular: [Mobile game ad creative](https://www.singular.net/blog/mobile-game-ad-creative/)
- Apple: [App preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications?ref_source=blog)
- AppFollow: [ASO video strategies 2026](https://appfollow.io/blog/aso-video-strategies)
- Adjust: [App store videos](https://www.adjust.com/blog/app-store-videos/)
- Microsoft Flight Simulator 2024: [Video Capture Tool](https://docs.flightsimulator.com/msfs2024/html/2_DevMode/Menus/Tools/The_Video_Capture_Tool.htm)
- Game Developer: [How to build a trailer using Unity](https://gamedeveloper.com/audio/how-to-build-a-trailer-using-unity)
