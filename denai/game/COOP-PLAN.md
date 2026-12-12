# Pelan Co-op baharu: "Ekspedisi Berdua" (13 Dis 2026)

Permintaan pemilik:
- Co-op **berbeza** daripada tahap solo.
- Pemain **perlu bekerjasama**.
- **Tiada soalan**: betul-betul pengembaraan.
- Seronok dimainkan.
- Kajian dan susunan dirancang dahulu.

## 1. Apa yang ada sekarang

- **`berdua.html` (Zon 1 berdua, v1):** peta tahap solo Zon 1, dengan tuas lif dan paras air dibahagi dua pemain. Setiap tuas ialah **soalan integer** (−3, +2…).
  - Kerjasama hanya "tekan tuas kamu". Pemain tidak saling memerlukan dari segi pergerakan.
  - Peta dan rupa sama dengan solo.
- **Pelayan (`workers/denai-coop`):** bilik dua kerusi dengan kod bilik. Pelayan menyemak setiap pergerakan (anti-tipu) dan memiliki keadaan dunia: tuas, permata, bendera dan pintu keluar.
- **Tiada:** ping/emote, berdiri di atas rakan, respawn dekat rakan, dan petunjuk arah rakan bila dia di luar skrin.

Kesimpulan: rangka bilik dan pelayan boleh diguna semula, tetapi **reka bentuk tahap dan mekanik perlu baharu**.

## 2. Kajian: apa yang membuatkan co-op seronok

| Dapatan | Sumber | Maksud untuk DENAI |
|---|---|---|
| Co-op terbaik berlaku bila pemain **saling bergantung**: aksi seorang membuka jalan untuk yang lain, dengan matlamat dan maklum balas yang dikongsi | Kajian *asymmetric cooperative games*, Touch Lab, Universiti Waterloo | Setiap halangan mesti **mustahil diselesaikan seorang diri**, bukan sekadar "lebih cepat berdua" |
| Saling bergantung yang **lebih ketat** membuatkan pemain rasa lebih rapat, tetapi pasangan yang kurang mahir lebih suka yang **longgar**. Penyelidik memanggilnya **"rentak saling bergantung"** | Kajian *Beam Me 'Round, Scotty!* dan susulannya (Waterloo) | Mulakan dengan bahagian longgar. Seli ketat dan longgar dalam setiap tahap, dan jangan ketat sepanjang masa |
| **Masa** aksi bersama dan **arah** kebergantungan (siapa bergantung kepada siapa) mengubah pengalaman | Kajian yang sama | Tukar peranan: kadang-kadang P1 membuka jalan untuk P2, kadang-kadang sebaliknya, supaya tiada seorang yang jadi "penumpang" |
| Corak co-op klasik: peranan saling melengkapi, matlamat dikongsi, kebolehan yang hanya berguna pada rakan, dan sinergi | Rocha, Mascarenhas & Prada (2008), *Game Mechanics for Cooperative Games* | Mekanik seperti "berdiri di atas bahu rakan" dan "seorang pegang tuas, seorang lalu" |
| Unravel Two: dua watak terikat. Teka-teki dibina supaya mereka **mesti dekat** (seorang menjadi sauh, seorang berayun) | Temu bual pengarah Unravel Two (EA) dan ulasan | Respawn **dekat rakan**, bukan di bendera, supaya pasangan sentiasa bersama |
| Gerakan **serentak** (tarik, lompat bersama, angkat) menjadikan kerjasama sebagai sistem utama, bukan tambahan | Ulasan Unravel Two | Tuas serentak, menolak kotak berat bersama |
| Journey: komunikasi melalui **ping** sahaja. Tiada suara, tiada teks, dan hampir tiada ketoksikan | Jenova Chen, Game Developer | Pemain kanak-kanak pada dua peranti: **ping + emote sahaja**, tiada sembang bebas |
| Kanak-kanak: sembang awam tidak disyorkan tanpa pengawasan | eSafety Commissioner (Australia) | Sama seperti di atas: pilihan ayat tetap ("Sini!", "Tunggu", "Jom!", "Tolong!", "Bagus!") |

Sumber:
- [Touch Lab Waterloo: asymmetric games](https://uwaterloo.ca/touchlab/projects/asymmetric-games-understanding-how-meaningfully-engage)
- [To Asymmetry and Beyond! (interdependence)](https://uwaterloo.ca/touchlab/references/asymmetry-and-beyond-improving-social-connectedness)
- [Beam Me 'Round, Scotty! (interdependence)](https://uwaterloo.ca/touchlab/references/beam-me-round-scotty-exploring-effect-interdependence)
- [Rocha, Mascarenhas & Prada 2008](https://gaips.inesc-id.pt/component/gaips/publications/showPublication/3/87)
- [Unravel Two: temu bual pengarah](https://www.ea.com/en-us/news/unravel-two-director-interview-co-op)
- [Journey: ping menggantikan sembang](https://gamedeveloper.com/design/how-i-journey-i-eliminated-online-toxicity-with-a-simple-ping)
- [eSafety: bermain dengan orang lain](https://esafety.gov.au/parents/issues-and-advice/gaming/playing-games-with-others)

## 3. Prinsip reka bentuk (peraturan untuk setiap tahap)

1. **Tiada soalan, tiada nombor yang perlu dikira.** Co-op ialah ganjaran dan pengembaraan.
2. **Satu mekanik co-op baharu bagi setiap tahap**, sama seperti tahap solo mengajar satu kawalan baharu. Tahap terakhir menggabungkan semuanya.
3. **Setiap halangan memerlukan dua orang.** Ujian reka bentuk: "Boleh siap seorang diri?" Jika boleh, ubah.
4. **Tukar arah kebergantungan:** P1 membuka untuk P2, kemudian P2 membuka untuk P1.
5. **Rentak longgar → ketat → longgar** dalam setiap tahap, dan bermula longgar di tahap 1.
6. **Tiada salah-menyalah:**
   - Jatuh = muncul semula di sebelah rakan, tanpa kehilangan nyawa atau masa.
   - Tiada musuh dan tiada tembakan (berbeza daripada solo).
   - Permata dan relik dikongsi.
7. **Kawalan ringkas:** gerak, lompat dan **Aksi** (pegang, tolak, tarik). Tiada tembak, libas, pecut atau lonjak.
8. **Komunikasi tanpa sembang:** ping pada skrin dan 5 emote tetap.
9. **Sentiasa tahu di mana rakan:** anak panah di tepi skrin bila rakan di luar skrin.
10. **Landskap sahaja**, dan butang sentuh besar.

## 4. Susunan tahap: "Ekspedisi Berdua" (6 tahap + bilik pintu)

Tema: dua peneroka di **Pulau Kembar** (rupa baharu: pantai, gua dan runtuhan; bukan rumput Pinggir Hutan), supaya co-op terasa seperti tempat lain.

| Tahap | Nama | Mekanik co-op baharu | Rentak | Contoh halangan |
|---|---|---|---|---|
| 1 | **Pintu Kembar** | **Plat tekan dan pintu berpasangan**: berdiri di atas plat membuka pintu untuk rakan | Longgar (bergilir) | P1 berdiri di plat merah supaya pintu P2 terbuka. P2 lalu dan berdiri di plat biru supaya pintu P1 terbuka. Pada akhirnya kedua-dua berdiri serentak di depan pintu keluar |
| 2 | **Menara Bahu** | **Berdiri di atas rakan** (rakan menjadi pelantar) untuk capai tebing tinggi | Sederhana | Tebing terlalu tinggi untuk satu lompatan: P2 berdiri, P1 lompat dari bahunya. Di atas, P1 menurunkan tangga tali untuk P2 |
| 3 | **Jungkat-jungkit** | **Pengimbang**: bila seorang turun, yang lain naik (lif timbal balas, papan jungkat) | Ketat | Lif dua sangkar: P1 masuk sangkar kiri, jadi sangkar kanan naik dan P2 sampai ke atas. P2 tekan suis supaya P1 boleh naik pula |
| 4 | **Tuas Serentak** | **Tuas dua orang**: dua tuas mesti dipegang **pada masa yang sama** (kiraan 3, 2, 1 ditunjuk) | Ketat (masa) | Jambatan gantung hanya turun bila kedua-dua tuas ditarik serentak. Ada juga versi "pegang sambil rakan lalu" |
| 5 | **Gua Gelap** | **Tanglung**: hanya satu pemain membawa cahaya, dan pelantar tersembunyi hanya kelihatan dalam cahaya. Rakan perlu dipandu dengan ping | Sederhana (komunikasi) | P1 berdiri dengan tanglung supaya pelantar kelihatan untuk P2. Tanglung boleh diserahkan di tiang tanglung, jadi peranan bertukar |
| 6 | **Puncak Ekspedisi** | Gabungan: plat, bahu, pengimbang, tuas serentak dan **kotak gergasi** (hanya bergerak bila dua orang menolak) | Longgar → ketat → longgar, ditutup dengan perayaan | Tolak kotak gergasi bersama ke bawah tebing, naik ke atasnya, gunakan bahu dan tuas serentak di puncak. Bendera ekspedisi dipacak bersama |

Setiap tahap:
- Panjangnya lebih kurang 3–5 minit.
- Ada **3 relik tersembunyi** yang hanya boleh dicapai dengan teknik tahap itu (contohnya bahu + plat), sebagai sebab untuk main semula.
- Bintang pasukan: ⭐ siap, ⭐ 3 relik, ⭐ masa sasaran. Kematian tidak dikira, jadi tiada siapa disalahkan.

Bilik pintu "Pulau Kembar" menggunakan gaya bilik tahap Dunia (pintu bernombor dan pintu yang berkunci ikut urutan), supaya konsisten dengan solo.

## 5. Aliran pemain (UX)

1. Skrin utama → **"Main berdua (Co-op)"** (butang di bawah Main, ✅ siap).
2. **Cipta bilik**: kod 4 huruf, butang Salin/Kongsi pautan, dan "Menunggu kawan…" dengan watak Kedai kedua-dua pemain. Atau masukkan kod kawan.
3. Bilik pintu Pulau Kembar: kedua-dua pemain berjalan ke pintu. Tahap hanya bermula bila **kedua-dua** berdiri di depan pintu ("Tunggu kawan…").
4. Dalam tahap:
   - Butang emote 💬: Sini! · Tunggu · Jom! · Tolong! · Bagus!
   - Ketik lama pada skrin = ping bulat yang dilihat rakan.
   - Anak panah menunjuk rakan bila dia di luar skrin.
5. Tahap pertama setiap mekanik bermula dengan kad **"Kerja sama baharu: …"**, seperti kad "Kawalan baharu" di solo.
6. Tamat: kad keputusan pasukan (bintang, relik dan permata untuk kedua-dua pemain), kemudian "Tahap seterusnya" (kedua-dua mesti setuju) atau "Bilik pintu".
7. Rakan terputus sambungan: game dijeda bersama dan memaparkan "Menunggu kawan kembali… (30 s)". Kerusinya disimpan.

## 6. Kerja teknikal: susunan fasa

| Fasa | Kerja | Bergantung pada |
|---|---|---|
| **F0** | Keputusan pemilik (bahagian 7) | — |
| **F1 Asas** | Scene co-op baharu (`src/coop2/`, bukan subclass ZonesScene):<br>• kawalan gerak/lompat/Aksi<br>• respawn di sebelah rakan<br>• anak panah rakan<br>• ping dan emote (mesej `EMOTE` dan `PING_AT` di pelayan, dengan had kadar)<br>• bilik pintu Pulau Kembar | F0 |
| **F2 Mekanik pelayan** | Di `workers/denai-coop`:<br>• **permukaan dinamik**: berdiri di atas rakan, sangkar lif dan kotak (penyemak pergerakan perlu tahu permukaan yang bergerak)<br>• plat tekan dikira daripada kedudukan yang disahkan<br>• tuas serentak (tetingkap 600 ms)<br>• pengimbang<br>• pemegang tanglung<br>• kotak berat (2 penolak) | F1 |
| **F3 Tahap 1–3** | Data tahap (format yang dikongsi halaman dan pelayan), rupa pulau, kad mekanik dan ujian unit pelayan untuk setiap mekanik | F2 |
| **F4 Tahap 4–6** | Sama seperti F3, ditambah perayaan akhir | F3 |
| **F5 Ganjaran dan rakaman** | Bintang pasukan, relik, permata Kedai (kedua-dua pemain) dan rekod tahap co-op dalam simpanan bersatu | F3 |
| **F6 Uji dan lancar** | Ujian e2e dua pelayar untuk setiap tahap, **ujian dengan kanak-kanak sebenar** (2–3 pasangan, perhatikan di mana mereka tersekat atau bergaduh), deploy pelayan (`npx wrangler deploy`) dan merge | F4, F5 |

Saiz anggaran:
- F1–F2: 2–3 sesi kerja. Bahagian paling sukar ialah **berdiri di atas rakan** yang perlu disahkan pelayan.
- Setiap 3 tahap: lebih kurang 2 sesi.

Zon 1 berdua yang lama (tuas integer) **dibuang dari menu** bila Tahap 1–3 siap, kerana ia ada soalan.

## 7. Keputusan pemilik (13 Dis 2026: "Yes for all, buat real terus, no prototype")

1. **Tenaga:** co-op **tidak menggunakan tenaga**. Hadnya lembut: **30 minit sehari** setiap peranti (`src/coop/pulau/progress.js`). Tahap yang sedang dimainkan tidak pernah dipotong; had diperiksa di Pulau dan di kad keputusan.
2. **Peranan:** **kedua-dua pemain sama kebolehan** (gerak, lompat, AKSI).
3. **Tema:** **Pulau Kembar**.
4. **Tiada prototaip:** semua 6 tahap dan Pulau (bilik pintu) dibina terus.

## 8. Apa yang sudah dibina

| Bahagian | Fail |
|---|---|
| Data tahap (unit petak, 64 px) | `src/coop/pulau/levels.js` |
| Peraturan bersama halaman + pelayan (suis, pintu, tuas serentak, jungkat-jungkit, kotak, tanglung, relik, titik muncul semula) | `src/coop/pulau/world.js` |
| Rekod peranti (tahap siap, bintang, had 30 minit) | `src/coop/pulau/progress.js` |
| Babak permainan (Pulau + 6 tahap dalam satu babak, tanpa muat semula) | `src/coop/pulau-scene.js` |
| HUD DOM: jeda, relik, masa, 5 frasa bual, tanda tempat, anak panah rakan, kad belajar, undian, keputusan | `src/coop/pulau-hud.js`, `src/coop/coop.css` |
| Skrin bilik (tiada tenaga, had harian) | `src/coop/title.js` |
| Pelayan: tahap `pulau`, `p1`..`p6`, ARRIVE, EMOTE, PING_AT, ACT, PUSH, undian, lonjakan | `workers/denai-coop/src/pulau.js`, `room.js`, `protocol.js`, `movement.js` |

**Cara bermain:**
- Kedua-dua pemain bermula di Pulau. Berdiri berdua di pintu bernombor dan tekan AKSI (E / K / Enter / butang AKSI) untuk masuk.
- Pintu n dibuka bila tahap n−1 sudah siap, sama ada oleh mana-mana pemain atau dalam bilik ini.
- Jatuh ke air tidak menghukum: pemain muncul semula di sebelah rakan.
- Tamat bila kedua-dua pemain berdiri di pintu keluar. Ganjaran: bintang (tamat, 3 relik, dalam masa sasaran) dan permata (3 + 2 × relik).
- Ke tahap seterusnya atau kembali ke Pulau: **kedua-dua pemain mesti memilih**.

**Penamat tahap (keputusan pemilik: semua tahap ada penamat, tahap akhir lain sikit):**
- **Tahap 1–5** (lebih kurang 3 saat):
  - bar sinematik atas dan bawah, kamera mendekati kedua-dua pemain;
  - pemain melompat gembira, bintang meletup di antara mereka (*high five*);
  - satu ayat cerita (`outro` dalam `levels.js`) menyambung ke tahap seterusnya;
  - kemudian kad bintang yang sama seperti main seorang.
- **Tahap 6** (penamat ekspedisi): bendera berkibar, bunga api, kamera naik ke puncak. Selepas itu kad **"Ekspedisi berjaya!"**:
  - 6 pintu dengan bintang setiap tahap;
  - jumlah bintang dikira naik (contoh ★ 12/18);
  - ucapan terima kasih;
  - kemudian kad keputusan.
- **Ganjaran di Pulau:** patung emas pasukan bersama jumlah bintang, di sebelah pintu 6.
- Ketik / Enter / Space untuk langkau. Dengan "kurangkan gerakan", terus ke kad.

**Penambah seronok (pakej B, selepas analisis "seronok ke tak"):**
- **Badan pejal, gaya Pico Park:** pemain tak boleh menembusi rakan. Berjalan ke arah rakan akan menolak dia perlahan-lahan. Berdiri atas kepala kekal seperti dahulu.
- **High five:** tekan AKSI dekat rakan. Kalau dua-dua tekan dalam 1.5 saat, keluar "Geng berdua!" dengan letupan bintang besar (EMOTE 5, perlu deploy pelayan).
- **Demo hantu "Cuba begini!":**
  - dua watak lutsinar menunjukkan cara kerjasama baru setiap tahap, di tempat ia diperlukan (`src/coop/pulau/demo.js`);
  - ia bermula bila pemain mendekat, dan hilang sendiri bila pemain berjaya buat.
- **Gua Gelap lebih gelap:** bulatan cahaya tanglung yang dilukis lebih kecil, tetapi jangkauan untuk kristal tidak berubah. Kristal yang menyala bercahaya sendiri.

**Ujian:**
- `tests/unit/pulau.test.mjs` (19 ujian peraturan dan rekod).
- `workers/denai-coop/tests/pulau-unit.test.mjs` (5 ujian: tahap bilik, pintu, protokol, had gerakan dengan lonjakan).
- `tests/e2e/berdua.cjs`: dua pelayar dari Pulau sampai tamat Tahap 6, dengan tangkapan skrin setiap tahap, penamat, kad Tahap 6 dan patung (52 semakan).

Zon 1 berdua yang lama (tuas integer) tidak lagi di menu. Kodnya di pelayan dikekalkan, tetapi `z1-coop` dibuang daripada `ENABLED_LEVELS`.

**Pemilik perlu deploy pelayan:** `cd workers/denai-coop && npx wrangler deploy`. Halaman baharu memerlukan pelayan baharu. Jika halaman dipush tanpa deploy, bilik akan gagal dengan "Main berdua belum dibuka di pelayan".

## 9. Pepijat yang dijumpai semasa merakam treler (12 Dis 2026)
- p6: ditolak rakan boleh menyelinap P1 menembusi kotak. Kini `shove(dx)` menyekat pada dinding, kotak dan pagar tertutup
  (ujian e2e "p6: being pushed by the partner stops at the crate").
- High-five: toleransi menegak `nearest()` naik dari 40 ke 140 kerana rakan masih dalam lompatan high-five;
  sebelum ini kombo hampir tidak pernah menjadi.

## 10. Musuh, tembakan dan Cacing Gergasi (12 Dis 2026, permintaan pemilik: "plot twist", bos cacing dalam Tahap 6)
- **TEMBAK** (J / butang TEMBAK): Pulse Blaster permainan solo, tanpa lonjakan udara. Rakan nampak tembakan kita (SHOT).
- **Makhluk kecil** di Tahap 2-6 (siput, lendir, kumbang, tikus; Tahap 1 kekal untuk belajar): berjalan ulang-alik, jauh
  dari tuas/butang. Tersentuh = kembali ke sisi rakan (seperti jatuh air). Kena tembak = pengsan 6 s (pelayan: HIT → FOE).
  Gerakan ialah fungsi umur tahap (`foeAt`), jadi dua skrin dan pelayan sama tanpa jam dikongsi.
- **Plot twist Tahap 6:** dua tuas terakhir tidak membuka pintu. Tanah bergegar dan Cacing Gergasi keluar dari lubang. Ia
  berperisai gelang (tembakan melantun) dan menerkam kiri-kanan (amaran merah dulu). Tarik dua tuas serentak: batu jatuh,
  gelang pecah, cacing pening 5.5 s dan tembakan dikira (8). Tiga pusingan, lalu ia lari dan pintu terbuka. Tiada mati:
  disentuh = kembali ke rakan. Peraturan dalam `pulau/world.js` (`bossNow`, `bossPose`, HIT), lukisan dalam `pulau-foes.js`.


## 11. Tahap lebih panjang: 4 babak setiap tahap (13 Dis 2026, permintaan pemilik: "xlama, terlalu simple, xde enemy, logik/fizik kurang")
Pilihan pemilik: 5–7 minit setiap tahap, 4 babak, dan semua mekanik baharu (platform bergerak + spring, kunci & pintu
kunci, blok runtuh + batu tolak, tali antara pemain).

**Kajian.** Nintendo membina tahap dengan *kishōtenketsu*: (1) kenal satu idea dengan selamat, (2) kembangkan ia,
(3) pusingan: gabung dengan sesuatu yang baharu, (4) ujian akhir. (Super Mario 3D World:
engadget.com/2015/03/17/super-mario-3d-world-design, mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps,
kitsunethegame.blogspot.com/2016/03/kishotenketsu-nintendo-formula-for.html). Pico Park: setiap tahap satu idea co-op dan
kunci yang mesti dibawa ke pintu (en.wikipedia.org/wiki/Pico_Park). Unravel Two: dua watak diikat seutas tali, yang
digunakan untuk berayun, memanjat dan menarik rakan (ea.com/games/unravel/unravel-two/gameplay, ulasan GameSpot dan
Destructoid).

**Susunan.** Babak 1–2 ialah tahap asal (idea utama tahap itu). Babak 3–4 ialah bahagian baharu yang dibina di sebelah
kanan. Setiap babak mempunyai kawasan kemunculan semula sendiri (checkpoint). Tajuk "Babak n: …" muncul kali pertama
pemain sampai ke babak itu. Sekarang setiap tahap mempunyai 5 relik, dan bintang relik memerlukan semuanya.

| Tahap | Babak 3 (pusingan) | Babak 4 (ujian) | Panjang |
|---|---|---|---|
| 1 Pintu Kembar | batu kecil: tekan butang, jadi tangga; batu + rakan untuk pintu "semua" | kunci emas di bilik berbutang, siput, pintu berkunci | 190 jubin |
| 2 Menara Bahu | spring ke tebing 4 jubin, tangga untuk rakan, rakit bergerak | jambatan blok runtuh, bahu + tangga, blok runtuh di atas air | 192 |
| 3 Jungkat-jungkit | **bertali**: dilontar ke tebing 5 jubin, kemudian tarik rakan naik | rakit merentas air, kumbang, lontar ke langkan tinggi | 172 |
| 4 Tuas Serentak | lif batu: butang di bawah atau di atas menggerakkan lif | kunci di langkan (bahu), jambatan runtuh, tuas lagi | 172 |
| 5 Gua Gelap | batu isi lubang supaya pembawa tanglung (tidak boleh lompat) boleh lalu | bahu, kemudian tali: rakan tarik pembawa tanglung ke atas; jambatan kristal | 150 |
| 6 Puncak | spring ke kunci merah, rakit, tangga blok runtuh, tikus, pintu berkunci | Cacing Gergasi (sama seperti §10, dipindah ke puncak baharu) | 120 |

Makhluk kecil kini ada di semua tahap. Di Tahap 1 hanya siput (perlahan).

**Mekanik (peraturan dalam `pulau/world.js`, dikongsi dengan pelayan; lukisan dan fizik dalam `pulau-things.js`):**
- **Spring** (`springs`): memijak spring melantun 333 px (kira-kira 5 jubin). Pelayan membenarkan lonjakan itu berhampiran spring (`SPRING.boostPx`).
- **Platform bergerak** (`movers`): pergi-balik mengikut umur tahap (berhenti 0.7 s di setiap hujung). Dengan `plate`, ia
  menjadi lif yang keluar selagi butang ditekan dan kembali bila butang dilepas. Pelayan menghantar `{p, dir}`. Pemain
  yang berdiri di atasnya dibawa bersama. Pelayan menerima "berdiri" di mana-mana sepanjang laluannya.
- **Blok runtuh** (`crumbles`): bergegar 0.65 s selepas dipijak, hilang, dan kembali selepas 3.4 s (tidak kembali di
  dalam badan pemain). Di pelayan, blok ini hanya permukaan, bukan dinding.
- **Batu kecil** (`stones`, tindakan `STONE {id, d}`): seorang pemain cukup untuk menolaknya. Batu menekan butang. Ia
  jatuh ke lubang yang muat (dan mengisinya), atau tenggelam dalam air lalu kembali ke tempat asal.
- **Kunci** (`keys`, pintu `key`): diambil dengan menyentuhnya, satu kunci seorang. Bila pembawa dihantar balik
  (makhluk, jatuh), kunci jatuh di tempat terakhir dia berdiri (`onRespawn`, peristiwa KEY). Kunci membuka pintunya buat selamanya.
- **Tali** (`ropes`): bila kedua-dua pemain berada dalam kawasan tali, mereka diikat (panjang `len`). Di tanah rata, tali
  hanya menghalang mereka berpisah. Bila tergantung, pemain berayun atau memanjat (tahan LOMPAT). Bila rakan di atas
  berjalan menjauh, pemain di bawah ditarik naik dan melepasi bibir tebing. Pelayan menganggap pemain yang diikat seperti
  di atas tangga (`hold`): setiap langkah diukur dari langkah sebelumnya.

**Pepijat lama yang dibetulkan:** pada peranti perlahan (kurang 30 fps), fizik melangkah lebih lama daripada graviti
pemain (had 34 ms sebingkai), jadi lompatan dan spring terapung terlalu tinggi (spring 790 px pada 16 fps!). Kini fizik
co-op juga dihadkan 34 ms sebingkai: peranti perlahan bermain dalam gerak perlahan yang betul, dan langkah dihantar
dengan jam simulasi (`ms`), yang memang disokong oleh semakan pergerakan pelayan. Tembakan juga hidup 800 ms masa
simulasi, jadi jaraknya sama pada peranti perlahan.

**Ujian:** unit (`tests/unit/pulau.test.mjs`): babak, platform/lif, spring/tali, blok runtuh, batu, kunci.
e2e baharu `tests/e2e/babak.cjs` (dua pelayar + pelayan tempatan) menguji setiap mekanik pada kedua-dua skrin, dan
memastikan pelayan tidak membetulkan pergerakan (spring, menunggang rakit, ditarik tali, lif).

**Belum dibuat:** demo "Cuba begini!" untuk mekanik baharu, dan treler belum dirakam semula dengan babak baharu
(`trailer/scenes.cjs` masih memakai susunan lama tahap 6: puncak, tuas dan cacing kini di x+48).
