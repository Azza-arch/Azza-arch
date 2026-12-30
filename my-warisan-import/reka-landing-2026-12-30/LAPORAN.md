# Reka semula landing page MyWarisan — analisis, research & cadangan (30/12/2026)

Halaman: https://mywarisan.kadmehq.com/ (`/manuskrip`, komponen Livewire `public-manuskrip-landing`).
Skop: **landing page sahaja**. Dashboard, biodata, carian dan layout tidak diubah.

- Prototaip (buka dalam pelayar): `prototaip.html` (guna data dan gambar live)
- Kod untuk server: `kod-paparan-v13.zip` → arahan di `../ARAHAN-PASANG-v13.md`
- Gambar: `gambar/banding-sebelum-selepas.jpg`, `gambar/selepas-desktop-skrol.jpg`, `gambar/selepas-telefon-skrol.jpg`

![Sebelum lawan selepas](gambar/banding-sebelum-selepas.jpg)

## 1. Analisis halaman lama

### Kontras teks (diukur pada piksel sebenar, 30/12/2026)
| Elemen | Warna teks | Latar | Kontras | WCAG AA |
|---|---|---|---|---|
| Nombor statistik 70 / 74 / 99 | `#a5701f` | gambar kertas | **1.39 : 1** | Gagal |
| Label ULAMA / MANUSKRIP / KESULTANAN | `#7a5228` | gambar kertas | **2.24 : 1** | Gagal |
| Nama negeri bawah bendera (11px) | `#7a5228` | gambar kertas | **2.24 : 1** | Gagal |
| Tagline hero | `#5c3a16` | gambar kertas | 3.31 : 1 | Gagal |
| Tajuk "GALERI ARKIB", "ULAMA PILIHAN" | `#c9a24a` | `#7a5626` | 2.75 : 1 | Gagal |
| Butang "Lihat semua …" | `#6b451a` | ~`#b79a70` | 3.16 : 1 | Gagal |

Punca utama: teks coklat/emas diletak **terus atas gambar latar coklat** (warna sama keluarga, kecerahan hampir sama).

### Rupa "template AI"
- Semua di tengah, logo besar menjadi "hero", tiada `<h1>` dan tiada mesej nilai.
- Butang pil bergradient emas, ikon dalam bulatan emas berglow, 3 kad ciri generik ("Terokai / Biodata / Carian").
- Bayang dan drop-shadow pada hampir setiap elemen.
- Manuskrip Terkini: 5/5 kad guna logo sebagai gambar (placeholder berulang, nampak tak siap).
- Nama sultan terpotong ("…ibni Sul…"), 7 gambar galeri tanpa `alt`.
- Font Amiri (font Arab Naskh) dipakai untuk tajuk Latin. Huruf Latinnya hanya klon Times, jadi nampak generik.
- Carian ialah ciri utama tetapi tersorok di ikon kecil.
- Bar tab bawah menindih kad di desktop.

## 2. Research niche

Niche: **arkib warisan ilmiah** (institusi universiti, UniSZA). Rujukan yang berjaya: Qatar Digital Library, British Library *Endangered Archives*, Wellcome Collection, Europeana, Malay Concordance Project. Corak yang dikongsi:
1. **Carian di hero**: pengunjung arkib datang dengan nama atau judul di kepala.
2. **Rupa katalog**: nombor rekod, negeri, pengarang. Rasa institusi, bukan "app".
3. **Imej artifak sebenar** (potret, folio) jadi wira, dengan kapsyen ringkas di bawah.
4. **Warna terhad**: satu dakwat, satu kertas, satu atau dua aksen budaya.

Rujukan demo sendiri (`demos/anjung-nyiur`, `demos/sora-brew`), dan apa yang diambil:
- Satu font display berkarakter yang ikut niche + font badan sans biasa.
- Tajuk besar dan rapat, subjek sebenar yang besar di hero.
- **Senarai bergaris 1px** (seperti `stay-facts` dan menu Sora Brew) ganti grid kad.
- Butang segi empat, pautan teks bergaris bawah, tiada gradient dan glow.

## 3. Reka bentuk baharu

### Latar
**Latar gambar asal (`mw-bg.jpg`) kekal di seluruh halaman.** Teks tidak lagi diletak terus atas gambar. Kandungan duduk atas **helaian kertas rata** (tanpa bayang, garis atas emas/perang/tembaga ikut koleksi), seperti dokumen arkib di atas meja. Hero dan bar atas guna tabir kertas lutsinar, jadi gambar masih kelihatan. Kaki halaman guna perang logo `#442212`. Bar tab bawah telefon kekal asal.

### Palet ikut warna logo (tiada merah, tiada hijau)
Warna diambil terus dari `images/logo.png` (kuantisasi piksel): perang gelap `#442212`, coklat `#673922`, tembaga `#AF763B`, emas `#D3AA57`, krim `#ECDDBB`. Untuk teks, ton digelapkan sedikit supaya lulus kontras.

| Token | Hex | Asal logo | Guna | Kontras atas kertas |
|---|---|---|---|---|
| Kertas | `#F4EAD3` | krim `#ECDDBB` | helaian kandungan | — |
| Dakwat | `#2A170C` | perang `#3B1C10` | tajuk & teks | 15 : 1 |
| Dakwat-2 | `#5A3A22` | coklat `#673922` | teks sekunder | 8.6 : 1 |
| Perang | `#6B3D1C` | coklat `#673922` | butang, pautan | 8.7 : 1 (krim atas perang 10 : 1) |
| Tembaga | `#7A4A1E` | tembaga `#AF763B` | nombor katalog, label koleksi, aksen *dan* | 6 : 1 |
| Emas | `#C0954A` | emas `#D3AA57` | garis & bingkai sahaja | — |
| Emas terang | `#D3AA57` | emas `#D3AA57` | teks di kaki halaman | 6.1 : 1 atas `#442212` |
| Coklat kaki | `#442212` | perang `#442212` | kaki halaman | — |

### Font (tiada Inter / Playfair / Poppins)
- **Alegreya** (tajuk). Direka untuk teks sastera dan berakar kaligrafi, jadi sesuai untuk manuskrip.
- **Alegreya Sans** (badan). Sekeluarga dengan tajuk, sangat jelas pada skrin.
- **Alegreya Sans SC** (label katalog: "No. 0353 · Perak").

### Struktur
1. Bar atas: MyWarisan, pautan koleksi dan butang "Cari arkib".
2. Hero rata kiri: tajuk "Warisan ilmu *dan* daulat Melayu, terhimpun semula.", kotak carian besar terus ke `/carian`, dan lambang di kanan.
3. Fakta arkib: Ulama, Manuskrip, Kesultanan, Negeri (boleh klik).
4. Mula dari negeri anda: senarai bendera bergaris dengan nama 18px (dulu 11px).
5. Ulama pilihan dan Kesultanan pilihan: potret dengan kapsyen "No. · Negeri", nama penuh tidak dipotong.
6. Baru masuk arkib: senarai katalog manuskrip (No., judul, pengarang, negeri). Tiada lagi logo berulang.
7. Tentang projek: UniSZA, dan alamat dipindah ke kaki halaman.

## 4. Pengesahan
- Kontras diukur pada **piksel sebenar** (teks disorok, latar disampel, termasuk bahagian atas gambar latar) pada 1440px dan 390px. **Semua teks lulus WCAG AA.** Paling rendah ialah 4.7 : 1 (jenama, 25px), teks badan 5.3 : 1 ke atas (sebelum ini serendah 1.04 : 1).
- Satu `<h1>`. Semua gambar kandungan ada `alt` (nama tokoh).
- Tiada skrol mendatar pada 1440 / 768 / 390px.
- Blade dikompil dan dijalankan dengan data live (renderer pratonton). Pemboleh ubah komponen tidak berubah.
- **Belum diuji pada server sebenar.** Ikut langkah semakan dalam `ARAHAN-PASANG-v13.md`.
