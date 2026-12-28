# Maskot DENAI

`maskot.js` melukis keempat-empat watak sebagai SVG (gaya badan: diri, lambai, junjung, jatuh). Ukuran diambil daripada sprite Kenney (CC0) dalam game.

- `node bina-logo.cjs`: semua logo, favicon dan ikon app dalam `denai/img/logo/`.
- `node bina-svg.cjs`: maskot untuk laman hadapan dalam `denai/img/maskot/`.
- `node tangkap-empat.cjs <folder>`: empat telefon pada saat yang sama (perlu pelayan 8090 dari `app/planet-rosak`). Yang bermain ialah bot.
- `node tangkap-og.cjs` (atau `node tangkap-og.cjs en`): gambar pratonton pautan (perlu pelayan 8091 dari akar repo).

Hero dalam `denai/index.html` guna SVG terus dalam halaman supaya lengan boleh melambai dan mata boleh berkelip. `skit.mp4` dipotong daripada adegan `ambil` dan `lari` dalam `video/trailer/`.
