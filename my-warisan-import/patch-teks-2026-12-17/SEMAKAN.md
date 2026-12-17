# Patch teks My Warisan: 17 Disember 2026

Patch ini mengisi medan yang **kosong** di laman live dengan teks dari [Google Doc MyWarisan](https://docs.google.com/document/d/1fplDy2QTnJl0wVDh5Rm2sZ1e7fw-EFf9zFdr1yBETaw/edit).

- Medan yang sudah berisi di live **tidak diubah**. Hanya medan kosong atau "Tiada maklumat" yang diisi.
- Kecuali dua medan yang dipaparkan sebagai pautan: **Kesultanan Berkaitan** (ulama) dan **Ulama Sezaman** (sultan). Dua medan ni diganti dengan teks dokumen, supaya nama sultan atau ulama boleh diklik.
- Rekod yang disentuh: 69 ulama, 102 sultan, 56 manuskrip.
- Kalau dokumen sendiri tulis "Tiada maklumat" (contohnya Ulama Sezaman dan Lokasi Makam Sultan Omar), medan tu kekal kosong.

## Cara pasang

1. Backup database dalam phpMyAdmin (tab Export, Quick, SQL).
2. Dalam phpMyAdmin, pilih database `u218688055_mywarisan`, tab Import, pilih `patch-teks.sql`, kemudian Go.
3. Semak beberapa profil, contohnya [ulama/62](https://mywarisan.kadmehq.com/ulama/62) (Kesultanan Berkaitan sepatutnya papar "Baginda Sultan Omar" yang boleh diklik).

Patch berjalan dalam satu transaksi dan selamat diimport lebih sekali. Diuji dua kali pada salinan database.

