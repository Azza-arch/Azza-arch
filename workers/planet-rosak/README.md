# Server geganti Planet Rosak

Untuk main ramai Lombong Lama (`app/planet-rosak/ujian/`). **Belum di-deploy.** Ini bukti dua telefon: Si Kuat (tuan bilik) dan Pemanjat.

- Tuan bilik mengira dunia dalam telefonnya. Setiap telefon menggerakkan wataknya sendiri. Server hanya menghantar mesej.
- Tiada nama, akaun, sembang atau storan. Bilik hilang bila tuan bilik keluar.
- Kerusi dihadkan oleh `KERUSI` (2 sekarang, server menyokong 4).

## Cuba pada komputer sendiri

1. Dalam folder ini: `npm install`, kemudian `npm run dev` (port 8788).
2. Dalam `app/planet-rosak`: `python3 -m http.server 8090`.
3. Buka `http://<IP komputer>:8090/ujian/index.html?ramai` pada dua telefon dalam Wi-Fi yang sama.

## Ujian

- `npm test`: bilik, kerusi, kod salah, penyamaran kerusi, had mesej.
- `node tests/dua-telefon.cjs`: dua pelayar sebenar. Arahan penuh di atas fail itu.

## Belum ada

Penyelam dan Jurutera untuk pemain lain, kerja membaiki planet (dimatikan), sambung semula automatik, dan permainan selepas Teras 1 belum diuji ramai-ramai. Sebelum deploy, tambah alamat server ini pada `connect-src` dalam `_headers`.
