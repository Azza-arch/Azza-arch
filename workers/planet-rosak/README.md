# Server geganti Planet Rosak

Untuk main ramai Lombong Lama (`app/planet-rosak/ujian/`). Hidup di `planet-rosak.syhaziqdev.workers.dev`, dan dimain di haziqbuilds.com/denai/. 2 hingga 4 orang, setiap orang satu watak.

- Tuan bilik mengira dunia dalam telefonnya. Setiap telefon menggerakkan wataknya sendiri. Server hanya menghantar mesej.
- Tiada nama, akaun, sembang atau storan. Bilik hilang bila tuan bilik keluar.
- Kerusi dihadkan oleh `KERUSI` (4).

## Cuba pada komputer sendiri

1. Dalam folder ini: `npm install`, kemudian `npm run dev` (port 8788).
2. Dalam `app/planet-rosak`: `python3 -m http.server 8090`.
3. Buka `http://<IP komputer>:8090/ujian/index.html?ramai` pada dua telefon dalam Wi-Fi yang sama.

## Siapa boleh menyambung

- `ALLOWED_ORIGINS` ialah senarai alamat tepat. Senarai kosong menolak semua orang; hanya `npm run dev` membuka untuk semua (`IZIN_SEMUA`). Jangan tambah `null` atau corak umum.
- Alamat bukan log masuk: `html-classic.itch.zone` dikongsi oleh semua game web di itch.io. Tambah hanya selepas pemilik setuju.
- Pakej di laman lain tak berubah bila laman ini dikemas kini. Kalau bentuk mesej bilik berubah, naikkan `VERSI` di `src/worker.js` dan `ramai.js`, supaya salinan lama diberitahu.

## Ujian

- `npm test`: bilik, kerusi, kod salah, penyamaran kerusi, had mesej.
- `node tests/dua-telefon.cjs`: dua pelayar sebenar. Arahan penuh di atas fail itu.

- `node tests/empat-telefon.cjs`: empat pelayar, satu pusingan penuh sampai menang.
- `node tests/pusingan.cjs 2` (atau 3, 4): pusingan penuh dengan bilangan orang itu; setiap kunci dan suis diambil oleh watak yang betul.
- `node tests/seorang.cjs`: mod seorang (laluan terbuka, panduan, Panggil, satu suis). Tidak perlu geganti.
- `node tests/ikut-panduan.cjs 3 1,2`: bot yang hanya ikut panduan pada skrin (di sini tiga orang, benih 1 dan 2). TAK HABIS bermaksud panduan buntu. Tidak perlu geganti.
- `node tests/pendek.cjs`: pusingan pertama tiga bintang, berkumpul di atas, dan bintang yang kekal selepas lombong runtuh (solo dan dua orang). Ujian lain membuka pusingan penuh dahulu.
- `node tests/bantuan.cjs`: Balik ke khemah dalam menu, Panggil, tangga yang masih dipakai kawan, dan laluan yang terbuka dari mula.
- `node tests/kira.cjs`: kiraan tanpa nama, Cabar kawan dan soalan selepas pusingan, dengan API DENAI sebenar (Node 22+). Jalankan `bina.mjs` dahulu: halaman depan diuji dari salinan terbitan.
- `node tests/bahasa.cjs`: bilik campur bahasa, bahasa mula ikut kawasan, dan laman hadapan Inggeris. Jalankan `bina.mjs` dan `bina-en.mjs` dahulu.
- `node tests/edaran.cjs`: pakej itch.io dalam bingkai laman lain, sambung semula, saiz bingkai dan senarai alamat. Arahan penuh di atas fail itu.

## Terbitkan

- Server: `npx wrangler deploy` dalam folder ini.
- Game: `node app/planet-rosak/bina.mjs` dari akar repo menyalin `app/planet-rosak/ujian/` ke `denai/lombong/`. Push ke `main` menerbitkannya.

## Had sekarang

Kerja membaiki planet dimatikan dalam main ramai. Kalau tuan bilik keluar, pusingan tamat. Tetamu yang terputus disambung semula sendiri selama 30 saat. Pusingan ramai tak disimpan.
