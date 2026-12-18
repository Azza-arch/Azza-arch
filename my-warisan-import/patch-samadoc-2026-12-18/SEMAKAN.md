# Patch "sama dengan Google Doc": 18 Disember 2026

Patch ini menjadikan teks setiap ulama, sultan dan manuskrip di laman live sama dengan Google Doc versi terkini. Baca `LAPORAN-PERBEZAAN.md` untuk senarai penuh medan yang berubah.

- **Diganti:** setiap medan teks yang ada isi dalam dokumen ditetapkan kepada teks dokumen.
- **Diisi:** medan yang kosong di live diisi dari dokumen.
- **Dikosongkan:** hanya "Keterangan" manuskrip yang berisi sampah "Nama Judul: …" dari import lama.
- **Tidak diubah:** medan yang tiada isi dalam dokumen (lihat lajur "Dikekalkan" dalam laporan), nama rekod, gambar, dan semua rekod Pahang.

## Cara pasang

1. Backup database (phpMyAdmin → `u218688055_mywarisan` → Export → Quick → SQL).
2. phpMyAdmin → Import → `patch-sama-doc.sql` → Go. Satu transaksi; selamat diimport lebih sekali.
3. Semak beberapa profil dalam laporan.

Diuji dua kali pada simulasi database live.
