# Arahan pasang v11 (24/12/2026)

v11 = v9 (sudah dipasang) + v10 + nama popular. Pasang v11 sahaja; abaikan v10 dan sorok-tahun.zip jika belum dipasang.

````text
Tugas: pada laman Laravel MyWarisan (https://mywarisan.kadmehq.com), pasang kod-paparan-v11.zip dan jalankan 2 patch SQL. v9 SUDAH dipasang (termasuk default Terengganu dan patch-sorok-ulama). Jangan ubah komponen dashboard.

Muat turun:
- Zip:  https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/kod-paparan-2026-12-23/kod-paparan-v11.zip
- SQL1: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/patch-nama-popular-2026-12-24/patch-nama-popular.sql
- SQL2: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/patch-betul-2026-12-23/patch-sumbangan-nama.sql

Perubahan v11 berbanding v9:
- Nama popular ulama (contoh "Tok Pulau Manis", "Tok Kenali") jadi tajuk kad, halaman profil, carian dan pautan. Slaid "Nama Penuh" kekal nama penuh.
- Baris tahun pada kad sultan (dashboard, carian, Kesultanan Pilihan) disorok terus.
- Baris teks yang bermula huruf kecil disambung ke baris atas (betulkan "dalam sumber." dan senarai yang terpecah).

Fail dalam zip (path relatif kepada folder utama projek):
  app/Support/DisplayText.php, app/Support/UlamaTersembunyi.php, app/Support/CrossLinks.php,
  app/Livewire/Carian.php, app/Livewire/UlamaShow.php, app/Livewire/SultanShow.php, app/Livewire/ManuskripShow.php,
  resources/views/livewire/{ulama-dashboard,sultan-dashboard,carian,public-manuskrip-landing,manuskrip-show,ulama-show,sultan-show}.blade.php,
  resources/views/partials/head.blade.php, resources/views/partials/mw-search.blade.php

LANGKAH
1. BACKUP ke backup-v11-<tarikh>/ semua fail di atas yang sudah wujud (struktur path sama), dan jadual database:
   mysqldump <nama_db> ulamas sultans > backup-v11-<tarikh>/db.sql
2. Bandingkan (diff) setiap fail server dengan versi zip. Fail CrossLinks.php, ulama-show.blade.php dan sultan-show.blade.php
   kali pertama diganti sejak v4: jika versi server ada perubahan lain yang tiada dalam zip, gabungkan sahaja perubahan v11
   (baris yang menambah `nama_popular` sebagai argumen ketiga ulamaPrimaryName / ulamaHonorific) dan laporkan.
3. Unzip: unzip -o kod-paparan-v11.zip -d .
4. Jalankan SQL1 (patch-nama-popular.sql): tambah kolum ulamas.nama_popular dan isi 68 nama. SELECT di hujung patut tunjuk 68 baris.
5. Jalankan SQL2 (patch-sumbangan-nama.sql): kosongkan Sumbangan 8 sultan yang berisi nama sultan. SELECT patut tunjuk sumbangan NULL.
6. php -l untuk setiap fail PHP dalam zip, kemudian: php artisan view:clear && php artisan cache:clear
7. SEMAK:
   a) https://mywarisan.kadmehq.com/ulama_dashboard → kad Terengganu: "Tok Pulau Manis (Syeikh Abdul Malik bin Abdullah)", "Syeikh Abdul Kadir Bukit Bayas", "Tok Ku Tuan Besar", "Tok Syeikh Duyong", "Tok Ku Malaka".
   b) https://mywarisan.kadmehq.com/ulama/170 → tajuk "Tok Kenali"; slaid "Nama Penuh" = "Muhamad Yusof bin Ahmad".
   c) Carian "tok kenali" → keluar kad Tok Kenali.
   d) https://mywarisan.kadmehq.com/sultan_dashboard → kad sultan TIADA baris tahun.
   e) https://mywarisan.kadmehq.com/sultan/234 → tiada slaid "Sumbangan kepada Islam" berisi nama sultan.
   f) https://mywarisan.kadmehq.com/ulama/217 → slaid "Tarikh & Tempat Wafat" tidak lagi tunjuk "dalam sumber.".
   g) Halaman utama, carian, dan halaman manuskrip/sultan masih terbuka tanpa ralat.
8. Jika ralat 500: storage/logs/laravel.log. Untuk batal: pulihkan fail dari backup-v11-<tarikh>/ dan php artisan view:clear
   (kolum nama_popular boleh dibiar; kod lama tidak menggunakannya).
9. LAPOR: fail diganti penuh / digabung, keputusan 7a–7g, ralat jika ada.
````
