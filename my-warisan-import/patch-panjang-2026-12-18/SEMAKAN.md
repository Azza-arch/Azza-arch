# Patch teks terpotong My Warisan: 18 Disember 2026

Beberapa kolum di database live hanya boleh simpan 255 aksara, jadi teks panjang terpotong di tengah ayat (contohnya Pengarang "Kitab Tarjamah Al-'Alâmat": "…atribusi terus kepada Syeikh A").

1. **Langkah 1:** kolum berikut ditukar ke TEXT (tiada had 255):
   - ulamas: nama_gelaran, tempat_lahir, tempat_meninggal, tarikh_lahir, tarikh_meninggal, makam
   - sultans: gelaran, tempoh_pemerintahan, tarikh_lahir, tarikh_mangkat, lokasi_istana, lokasi_makam
   - manuskrips: pengarang, lokasi_keberadaan, tarikh_dikarang, tarikh_disalin, bidang
2. **Langkah 2:** teks penuh dari Google Doc diisi semula, HANYA untuk medan yang terpotong (teks di live ialah awal teks dokumen, atau panjangnya 250–255 aksara). Teks pendek yang diisi sendiri melalui admin tidak disentuh.

## Cara pasang

Import `patch-panjang.sql` dalam phpMyAdmin (database `u218688055_mywarisan`) SELEPAS backup. Selamat diimport lebih sekali. Diuji dua kali pada simulasi database live.
