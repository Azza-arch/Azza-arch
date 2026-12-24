# Arahan pasang v12 (24/12/2026)

v12 = v11 (sudah dipasang, termasuk pembaikan baris 62) + sokongan sorok sultan. Bersama patch-aiman-sultan.sql.

````text
Tugas: pada laman Laravel MyWarisan (https://mywarisan.kadmehq.com), pasang kod-paparan-v12.zip dan jalankan patch-aiman-sultan.sql. v11 SUDAH dipasang. Jangan ubah komponen dashboard.

Muat turun:
- Zip: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/kod-paparan-2026-12-23/kod-paparan-v12.zip
- SQL: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/patch-aiman-2026-12-24/patch-aiman-sultan.sql
- Senarai rekod: https://github.com/Azza-arch/Azza-arch/blob/claude/trusting-tesla-g0tbva/my-warisan-import/patch-aiman-2026-12-24/SENARAI.md

Apa yang berubah:
- Sultan Perak dan Pahang ikut aimanasyraf.com/warisan: Perak 13 dan Pahang 6 dipapar, dengan medan diganti teks aimanasyraf. 39 lagi (Perak 15, Pahang 24) disorok melalui kolum baharu sultans.disembunyikan (tidak dipadam).
- Kod v12: sultan tersorok tidak keluar di dashboard, kiraan halaman utama, Kesultanan Pilihan, carian dan pautan; halaman profilnya beri 404.
- Kelantan tidak disentuh. Nama sultan dan gambar tidak diubah.

Fail dalam zip (17): sama seperti v11 + app/Support/SultanTersembunyi.php (BAHARU). Fail yang berubah berbanding v11:
  app/Support/SultanTersembunyi.php, app/Livewire/SultanShow.php, app/Livewire/UlamaShow.php, app/Livewire/Carian.php,
  resources/views/livewire/sultan-dashboard.blade.php, resources/views/livewire/public-manuskrip-landing.blade.php
  (manuskrip-show.blade.php dalam zip sudah mengandungi pembaikan baris 62: $ulamaUrl ?.)

LANGKAH
1. BACKUP ke backup-v12-<tarikh>/: 6 fail di atas yang sudah wujud, serta mysqldump <nama_db> sultans > backup-v12-<tarikh>/sultans.sql
2. diff setiap fail server dengan versi zip; perubahan v12 hanya baris SultanTersembunyi. Jika ada beza lain, gabung sahaja dan laporkan.
3. unzip -o kod-paparan-v12.zip -d .
4. Jalankan patch-aiman-sultan.sql. SELECT di hujung patut tunjuk: disembunyikan 0 → 19, disembunyikan 1 → 39.
5. php -l app/Support/SultanTersembunyi.php app/Livewire/*.php && php artisan view:clear && php artisan cache:clear
6. SEMAK:
   a) Kesultanan Perak → "13 rekod". Ada Sultan Mudzaffar Shah I, Sultan Alauddin Shah (#234, 1594–1603), Sultan Abdul Jalil Karamatullah Shah (#253), Sultan Nazrin. Tiada "Sultan Alauddin Shah (Sultan Perak Ke-17)".
   b) Kesultanan Pahang → "6 rekod".
   c) https://mywarisan.kadmehq.com/sultan/234 → Gelaran "Marhum Mangkat di Darat", Tempoh "1594 - 1603".
   d) https://mywarisan.kadmehq.com/sultan/333 dan /sultan/354 → 404.
   e) Kesultanan Kelantan masih 14 rekod; Terengganu 17.
   f) Halaman utama: kiraan Kesultanan 99 (138 − 39). Carian "mahmud shah" tidak keluar sultan Pahang yang disorok.
   g) Semua halaman ulama, manuskrip dan sultan yang dipapar masih terbuka tanpa ralat.
7. Jika ralat 500: storage/logs/laravel.log. Untuk batal: pulihkan fail dari backup, dan
   UPDATE sultans SET disembunyikan = 0;  (atau pulihkan sultans.sql), kemudian php artisan view:clear.
8. LAPOR: fail diganti / digabung, keputusan 6a–6g, ralat jika ada.
````
