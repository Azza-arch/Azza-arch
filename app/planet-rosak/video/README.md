# Video promo tanpa muka

Video menegak 1080×1920 daripada gameplay sebenar. Empat bot (`workers/planet-rosak/tests/ikut-panduan.cjs`) bermain dengan enjin game sebenar; jam dan rawak dikunci, jadi saat yang sama boleh dirakam semula. **Jangan sebut "pemain" untuk klip ini: yang bermain ialah bot.**

1. Dalam `app/planet-rosak`: `python3 -m http.server 8090`.
2. `node cari.cjs 1,2,3 3`: cari larian lava, bintang dan saat hampir kena (benih, bilangan bintang). `node aksi.cjs 5 5`: tindakan setiap watak.
3. `node helaian.cjs 5 5 0 13935 14100 20 keluar.jpg`: lihat adegan sebelum memilih. Kamera: 0 Si Kuat, 1 Pemanjat, 2 Penyelam, 3 Jurutera.
4. Tulis `skrip/nama.json` (contoh: `01-jenis-kawan.json`; medan dijelaskan di atas `rakam.cjs`). Draf cepat: `DRAF=1 HANYA=0,2 node rakam.cjs skrip/nama.json draf.mp4`. Penuh: buang kedua-duanya.

**Rupa** (`lapis.css`, `lapis.js`): Fredoka seperti dalam game, tajuk rata kiri tanpa garis luar, satu warna emas untuk kata penting, plat nama watak, peralihan warna watak, dan kad akhir **DENAI** dengan logo di atas game yang hidup. Teks kekal di luar kawasan butang TikTok dan Reels.

**Rentak**: semua masa dikira dalam ketuk muzik, jadi potongan jatuh tepat pada rentak. `"jatuh": 12` menahan dram sehingga ketuk ke-12 (untuk trailer).

**Versi lama** (`"lama": { "komit": "2e5c3ba" }`) dimainkan terus daripada git untuk video "Hari 1 vs Hari 5".

Adegan yang bot tak pernah buat (baling kawan, menari) disusun dalam `arahan.js` dan dipanggil dengan `"arahan": "nama"`. Pratonton: `ARAHAN=lubang node helaian.cjs 5 3 0 100 330 15 keluar.jpg`.

Angka sebenar: `ANGKA=37 node rakam.cjs skrip/05-azam.json keluar.mp4`. Ambil angkanya daripada `/rosak`; tanpa `ANGKA`, video keluar tanpa kiraan. Jangan reka angka.

Muzik dalam `bunyi.py` disintesis dengan kod, jadi tiada lesen diperlukan. Bunyi game ialah Kenney (CC0). Mengubah enjin atau bot akan mengubah pusingan bagi benih yang sama: semak semula adegan lama.

## Trailer landskap (`trailer/`)

1920×1080, 60 bingkai sesaat, satu kamera yang tak pernah putus. `pelan.json` menyimpan adegan dan masa. Dari `app/planet-rosak`, dengan pelayan 8090 hidup:

1. `node video/trailer/teks.cjs <folder>`: semua teks sebagai PNG lutsinar.
2. `node video/trailer/rakam-adegan.cjs <folder> [nama,nama]`: rakam adegan. `LANGKAU=20` untuk pratonton cepat.
3. `bash video/trailer/siap.sh <folder penuh> <nama keluar>`: gabung, muzik, fail penuh dan fail bawah 10 MB.

**Peraturan rupa**: satu ayat pada satu masa, di tengah dan tanpa benda lain di belakangnya; satu lengkung gerakan (1.2 saat) untuk semua perpindahan; perpindahan dan lava jatuh pada bar muzik; watak sentiasa di tengah supaya mata tak perlu mencari; awan dan matahari dibuang (`TANPA_AWAN`) supaya langit kosong untuk teks.

## Trailer versi 2 (`trailer2/`)

37.5 saat, 1920×1080, 60 bingkai sesaat. Setiap bingkai dilukis pada satu kanvas sebagai fungsi masa (`lukis.js`). Peralihan utama: kamera masuk dan keluar melalui cermin topi maskot; pada akhir, bulatan itu jadi logo.

1. Rakam adegan `../trailer` seperti di atas, dan dua sudut tambahan: `PELAN=$PWD/trailer2/adegan.json node trailer/rakam-adegan.cjs <tambah>`.
2. Pecahkan setiap adegan jadi bingkai: `ffmpeg -i camp.mp4 -q:v 2 -start_number 0 <bingkai>/camp/%04d.jpg` (camp, kuat, panjat, selam, juru, ambil, lari, lari2, lari3, lif).
3. Semak dulu: `node trailer2/bina.cjs <bingkai> helaian.png 1.7,8,22.1,33`. Penuh: `node trailer2/bina.cjs <bingkai> <bahagian>`.
4. `python3 trailer2/muzik.py <adegan v1> <tambah> muzik.wav`, kemudian `bash trailer2/siap.sh <bahagian> muzik.wav <nama keluar>`.

Kalau rakaman `ambil` berubah, ukur semula kedudukan bintang (`BINT`), sebab bintang besar terbang tepat ke bintang dalam game.

**Versi menegak** (1080×1920, cerita dan muzik sama): rakam dengan `PELAN=$PWD/trailer2/adegan-tegak.json`, kemudian tambah `TEGAK=1` di depan `bina.cjs` dan `muka.cjs`. Teks duduk antara y 170 dan 1480 supaya tak dilindungi butang dan kapsyen TikTok.

**Klip gameplay pendek** (`trailer2/klip1.js`, 15.5 saat): rakam `adegan-klip1.json`, pecahkan jadi `<bingkai>/larian/`, kemudian `python3 trailer2/muzik-klip1.py <rakaman> muzik.wav`, `KLIP=klip1.js node trailer2/bina.cjs <bingkai> <bahagian>` dan `bash trailer2/siap.sh <bahagian> muzik.wav <nama keluar> 15.5`. Untuk klip lain, salin `klip1.js` dan tukar adegan, teks dan masa.
