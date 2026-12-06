# Kafeteori: plan redesign + rebrand (Minggu 1, 7–13 Dis 2026)

Site asal: https://ainarusyda90.wixsite.com/kafeteori
Rangka: `demos/sora-brew/` (static HTML + `style.css` + `demo.js`, satu page, tiada build step)
Output: `demos/kafeteori/`, kad baru dalam `work.html`

---

## 1. Hasil research

### Brand (ikut apa yang ada)

| Benda | Apa yang ada sekarang |
|---|---|
| Nama | **Kafeteori** (site pernah tulis "Kopiteori" kat bahagian About, jadi nama tak konsisten) |
| Tagline | **Filosofi Ruang dan Rasa** |
| Logo | Line-art kek naked dua tingkat atas cake stand, ada bunga ros. Wordmark serif lembut, warna coklat atas krim |
| Warna logo | Coklat espresso (~`#5A3A2A`), krim (~`#F1ECE6`), border coklat gelap |
| Menu (Canva) | Kertas kraft bertekstur, ilustrasi botanikal/rempah line-art, tajuk sans tebal coklat, gambar makanan dalam bentuk blob |
| Konsep | Fusion **Melayu × Barat**: dessert, kopi, pasta dan nasi dengan rasa tempatan |
| Signature | **Masak Lemak Pasta**, **Dry Tomyam Pasta** (dua-dua bertanda "*kafeteori signature dish") |
| Asal usul | Bermula dari **Teenbakers.co** (lotus cheesecake Terengganu, sejak 18 Mei 2020) oleh Aina Rusyda. Dapat pengiktirafan UMK dan ebessic 2023 (Best Oral Presentation) |
| Team | Aina Rusyda (CEO, Head Baker), Amira Yusof Hady (COO, Barista), Firdaus Buraera (Manager, Head Chef) |
| Lokasi | 1625C, Jalan Kuala Berang, Kg Pengadang Baru, 21400 Kuala Terengganu |
| SSM | Berdaftar 14 Mei 2025 |
| Vision/Mission | Twist inovatif pada dessert dan kopi klasik Melayu & Barat, suasana cozy, raikan kepelbagaian budaya |

### Menu sebenar (dari gambar menu, **tiada harga**)
- **Nasi:** Nasi Ayam Butter, Nasi Ayam Thai, Nasi Ayam Masak Lemak, Nasi Goreng Cina, Nasi Goreng Ayam
- **Pasta / Main:** Carbonara, Creamy Tomato Pasta, Masak Lemak Pasta ★, Chicken Chop (goreng/grill, sos black pepper), Bolognese, Aglio Olio (seafood), Dry Tomyam Pasta ★, Creamy Tomyam Pasta
- **Kopi:** Espresso, Americano, Cappuccino, Latte
- **Specialty:** Caramel Macchiato, Hazelnut Latte, Vanilla Mocha
- **Jus segar:** Oren, Epal, Tembikai, Pudina Lemon
- **Dessert:** tiada dalam menu, walaupun logo kek dan asal Teenbakers (lotus cheesecake, brownies). Ini gap besar.

### Masalah site lama (audit)
1. **Warna tak ikut brand:** template Wix ungu lilac (`#BCB2C4`) bertembung dengan logo coklat/krim.
2. **Semua isi dalam gambar:** menu, About, Philosophy semuanya PNG dari Canva. Tak boleh baca di phone, tak ada SEO, tak accessible.
3. **Data dummy Wix:** page Menus dan Online Orders masih guna sample Wix (BBQ *Bacon* Burger, alamat San Francisco). Ini merosakkan kepercayaan, lagi-lagi untuk kafe Melayu.
4. **Section kosong/filler:** "Start Now / Empower / Growth", gambar stok padang pasir dan kaktus, page Experiences kosong, newsletter tanpa tujuan.
5. **Footer "THANKYOU FOR WATCHING!":** tinggalan presentation assignment.
6. **Typo:** title "filosfi", "Kopiteori".
7. **Info penting tak ada:** waktu buka, WhatsApp, IG, harga, Google Maps.
8. Gambar makanan nampak macam diambil dari internet, bukan gambar sendiri.

---

## 2. Arah rebrand: "Filosofi Ruang dan Rasa"

Kita kekalkan **nama, tagline, logo kek, dan warna hitam putih banner kedai**, tapi kemaskan jadi sistem. Tagline tu sendiri dah bagi struktur site: **Rasa** (menu) dan **Ruang** (tempat). Kita tak cipta identiti baru.

**Idea utama: "Teori".** Setiap signature dish dibentang macam nota resepi atau buku catatan baker: nombor, bahan, sedikit cerita. Contoh: *Teori No. 01: Masak Lemak Pasta, lemak cili api bertemu fettuccine.* Gunakan sikit-sikit (signature sahaja), jangan semua tempat.

**Elak "AI slop":**
- Tiada gradient random, tiada glassmorphism, tiada emoji ✨, tiada copy generik "Elevate your experience".
- Copy guna isi sebenar (nama menu, kisah Teenbakers 2020 → Kafeteori 2025, Kuala Terengganu).
- Tekstur dan ilustrasi ambil dari bahasa menu Canva diorang (line-art rempah, kertas kraft), dilukis semula sebagai SVG yang ringan.
- Tiada gambar AI. Guna gambar sedia ada (dengan nota) atau placeholder yang jujur.

**Palet: ikut banner kedai (hitam putih).** Banner fizikal kedai guna hitam putih, jadi itulah warna utama brand. Coklat-krim dalam logo Wix dan menu Canva tu cuma versi digital awal. Identiti jadi **monokrom dan editorial**: logo line-art kek tu memang sedap dalam satu warna, macam cop atau stensil. Warna hanya datang dari **gambar makanan**.

| Token | Hex | Guna |
|---|---|---|
| `--ink` | `#141414` | teks utama, logo, section gelap (hero/footer) |
| `--paper` | `#F7F6F2` | background utama (putih hangat sikit, bukan `#fff` keras) |
| `--white` | `#FFFFFF` | kad, teks atas hitam |
| `--grey-1` | `#5C5C5C` | teks kedua |
| `--grey-2` | `#D9D7D0` | garisan, border |
| `--accent` | *(pilihan)* `#C8932F` kunyit | **hanya** untuk tanda signature ★, satu-satunya warna |

- Section berselang **putih ↔ hitam** (contoh: hero putih, menu hitam, cerita putih, lawat hitam), sama ritma macam Sora Brew (langit ↔ biru).
- Tekstur kraft dan ilustrasi rempah dari menu Canva dikekalkan sebagai **line-art hitam/putih** (SVG), bukan warna coklat.
- Gambar makanan dalam bentuk blob (ikut menu asal) jadi satu-satunya warna yang "pop" atas monokrom, jadi makanan yang jual.
### Rujukan visual dari owner (`reference/`)

**`shop-banner.png`: banner fizikal kedai (rujukan utama)**
- Latar putih, teks hitam (`#1E1B20`). Tiada coklat langsung.
- Wordmark **"Kafeteori"**: serif tebal dan lembut dengan hujung serif melebar. Dekat dengan *Recoleta* / *Gloock* / *Fraunces (soft, heavy)*.
- Tagline **"Filosofi Ruang & Rasa"**: sans kecil, spacing lebar. Guna `&` (bukan "dan").
- **"KAFE"** kecil di kiri atas, **Jawi "كافي"** di kanan atas, no. SSM kecil di bawah.
- Tiada ikon kek atas banner, wordmark sahaja.

**`logo-chef-mascot.png`: logo alternatif**
- "Kafe **Teori**" dalam script retro tebal, dengan maskot chef memegang piping bag.
- Warna arang kehijauan (`#565851`) atas putih, garis kelabu lembut (`#CCCBBD`).
- Masih monokrom, sesuai dengan arah hitam putih.

**Keputusan arah:**
1. **Logo utama = wordmark banner.** Inilah yang pelanggan nampak depan kedai, jadi site kena padan dengan kedai. Kita lukis semula sebagai SVG.
2. **Jawi "كافي"** dibawa masuk ke site (header atau hero) sebagai sentuhan Terengganu yang betul-betul ada atas banner. Jangan tambah Jawi lain yang kita reka sendiri.
3. **Maskot chef** jadi elemen sekunder: ilustrasi kecil di section Team atau Cerita, footer, dan 404. Bukan logo header.
4. **Ikon kek + ros** (logo Wix) boleh jadi ikon kecil atau favicon. Masih kena tanya mana satu versi terkini.
5. Tagline di site ditulis **"Filosofi Ruang & Rasa"** ikut banner.

**Tipografi:** serif lembut tebal untuk display, padan dengan wordmark banner (calon: *Fraunces* soft/heavy, atau *Gloock*; uji sebelah-menyebelah dengan gambar banner). Body guna sans bersih: *DM Sans* (dari rangka Sora Brew), atau sans spacing lebar untuk label/tagline ikut banner.

---

## 3. Peta section: lama → baru (atas rangka Sora Brew)

| # | Section baru | Ambil dari site lama | Rangka Sora Brew |
|---|---|---|---|
| 1 | **Header**: logo, "Buka hari ini", Menu / Cerita / Ruang / Lawat | Nav Wix (5 item → 4) | `site-header` |
| 2 | **Hero**: "Filosofi ruang dan rasa." + 1 ayat fusion + CTA *Lihat menu* / *WhatsApp* | Welcome banner | `hero` |
| 3 | **Rasa / Menu**: tab atau kumpulan Signature ★, Nasi, Pasta, Kopi & Minuman, Manis | 4 gambar menu Canva → HTML sebenar | `menu-section` + `menu-group` |
| 4 | **Teori signature**: 2 kad nota resepi (Masak Lemak Pasta, Dry Tomyam Pasta) | Tanda "*signature dish" | baru (kecil) |
| 5 | **Cerita**: Teenbakers 2020 → Kafeteori 2025, vision/mission diringkaskan jadi 2 perenggan | About + Our Philosophy | `story-section` |
| 6 | **Ruang**: suasana cozy, ayat pendek | Philosophy ("cozy, inviting") | `room-section` |
| 7 | **Team**: 3 orang, nama + peranan | Meet the Team | baru |
| 8 | **Kata pelanggan**: 3–4 petikan pendek ditaip semula dari screenshot feedback | Customer Feedback (screenshot WhatsApp) | baru (ringan) |
| 9 | **Lawat**: alamat, map, waktu, WhatsApp, tempahan meja melalui WhatsApp | Our Locations + Reservations | `visit-section` |
| 10 | **Footer**: links, sosial, no. SSM | Contact / SSM | `site-footer` |

**Dibuang:** Online Orders (dummy), Experiences (kosong), Start Now/Empower/Growth, newsletter, gambar padang pasir/kaktus, "Thank you for watching", sijil penuh (kalau nak, jadi satu baris "Diiktiraf oleh UMK · ebessic 2023").

---

## 4. Jadual minggu ni

| Hari | Kerja | Siap bila |
|---|---|---|
| **Isn 7** | Kunci keputusan (bahagian 6), sediakan aset: vector logo semula, potong gambar makanan, ilustrasi SVG | Folder `demos/kafeteori/` + aset |
| **Sel 8** | Design tokens + tipografi, header + hero (desktop & mobile) | Hero siap |
| **Rab 9** | Menu (section paling penting) + kad Teori signature | Menu boleh baca di phone |
| **Kha 10** | Cerita, Ruang, Team, Kata pelanggan | Semua section ada |
| **Jum 11** | Lawat + footer, motion (reveal dari `demo.js`), a11y, Lighthouse, semak kontras | Lighthouse ≥ 95 |
| **Sab 12** | Screenshot before/after, kad dalam `work.html`, deploy | Live di haziqbuilds.com/demos/kafeteori |
| **Ahd 13** | Post IG/LinkedIn, pilih website minggu 2 | Post |

---

## 5. Peraturan teknikal
- Salin rangka `sora-brew` (struktur HTML, `demo.js` reveal/nav), tulis semula `style.css` dengan token baru.
- Static sahaja, CSP sama macam Sora Brew, `noindex` (sebab ini konsep).
- Gambar `.webp`, lazy-load, ada `width/height`.
- Mobile-first: menu kena senang diskrol di phone (ini aduan #1 site lama).
- Teks semua dalam HTML, tiada teks dalam gambar.

## 5b. Aset gambar (diambil dari site Wix asal)

Semua gambar diambil dari site Wix Kafeteori, dipotong dan ditukar ke `.webp`.

| Folder | Isi | Nota |
|---|---|---|
| `images/menu/` | 13 hidangan, latar lutsinar (bentuk blob, ikut menu asal): 5 nasi, 4 pasta + chicken chop, 4 main | Dipotong dari 3 page menu Canva. Saiz ~350–490px, cukup untuk kad menu, **tak cukup untuk hero besar** |
| `images/team/` | Amira, Aina, Firdaus | Dari slide "Meet the Team" |
| `images/story/` | `cookies` (About), `pastries` (Philosophy), `teenbakers-brownies` | `pastries` nampak macam foto stok (ada papan tanda "Charlotte"), jadi guna kecil atau ganti |
| `reference/` | banner kedai, logo chef, logo kek Wix, screenshot feedback pelanggan | Rujukan sahaja, tak dipapar |

**Tiada gambar:** dessert Kafeteori, minuman (gambar dalam menu beverages pudar dan dari stok), suasana dalam kedai (Ruang), dan luar kedai. Section Ruang dan hero perlukan gambar sebenar dari owner. Sementara tu, guna banner kedai sebagai elemen tipografi dan gambar makanan sebagai visual hero.

Fail asal penuh resolusi (24MB) **tidak** dimasukkan ke repo sebab folder `demos/` di-deploy terus. Boleh muat turun semula dari site Wix bila perlu.

## 6. Keputusan yang perlu dibuat (sebelum Isnin)
1. **Bahasa:** BM utama + EN, atau EN sahaja macam Sora Brew? (Cadangan: BM utama, sebab ini kafe di KT)
2. **Gambar:** guna gambar makanan dari site lama (mungkin bukan milik diorang), atau ambil foto stok berlesen (Unsplash) dan tandakan sebagai placeholder?
3. **Harga & waktu buka:** tiada dalam site lama. Letak "Harga di kaunter", atau isi contoh dan label sebagai contoh?
4. **Dessert:** tambah kumpulan "Manis" (lotus cheesecake, brownies dari Teenbakers) walaupun tiada dalam menu Kafeteori?
5. **Label portfolio:** Kafeteori bisnes sebenar, jadi labelkan sebagai *"Unofficial redesign concept"* (bukan fiksyen macam Sora Brew). Nak pitch kepada owner nanti?
6. **Privasi:** jangan papar no. matrik, no. telefon peribadi, atau sijil penuh dari site lama.

---

## 7. Status build (6 Dis 2026)

Siap versi pertama: `index.html`, `style.css`, `site.js` (atas rangka Sora Brew).
- Keputusan diguna: BM utama, "harga di kaunter", kumpulan Manis (dessert Teenbakers yang disebut dalam feedback pelanggan), wordmark banner sebagai logo, palet hitam putih + kunyit untuk ★.
- Section: Hero papan tanda → Dua Teori (signature) → Menu bertab → Cerita (2020 → 2025) → Kata Pelanggan (petikan asal) → Ruang + Team → Lawat → Footer papan tanda.
- Menu bertab guna JS; tanpa JS semua kategori dipapar sebagai satu senarai.
- Maskot chef tidak diguna buat masa ini: fail 199px terlalu kecil dan kabur. Perlukan versi vektor/resolusi tinggi.
- Kad baru dalam `work.html`, label "Unofficial redesign concept".

**Masih menunggu dari owner:** gambar dalam kedai (section Ruang guna placeholder), waktu buka, nombor WhatsApp kedai, harga, logo vektor.
