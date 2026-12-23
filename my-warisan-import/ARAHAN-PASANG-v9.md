# Arahan pasang v9 + patch sorok ulama + default Terengganu (23/12/2026)

Prompt ini menggantikan semua arahan v8. Zip yang betul ialah kod-paparan-v9.zip, yang sudah termasuk semua isi v7 dan v8.
v7, patch nama ulama dan patch-potong-akhir SUDAH dipasang di server.

````text
Tugas: pada laman Laravel MyWarisan (https://mywarisan.kadmehq.com), buat 3 perkara:
(A) pasang kod-paparan-v9.zip, (B) jalankan patch-sorok-ulama.sql, (C) dashboard Ulama, Kesultanan dan Manuskrip terus buka negeri Terengganu.
Nota: zip ini v9. Jika ada arahan lama yang sebut v8, abaikan, sebab v9 = v8 + format tahun pada kad sultan. Jangan pasang v8.

Muat turun:
- Zip: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/kod-paparan-2026-12-23/kod-paparan-v9.zip
- SQL: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/patch-sorok-2026-12-23/patch-sorok-ulama.sql

Isi zip v9 (12 fail, path relatif kepada folder utama projek yang ada fail `artisan`):
  app/Support/DisplayText.php               (ganti; tambah fungsi reignYears + isi v6/v7)
  app/Support/UlamaTersembunyi.php          (BAHARU)
  app/Livewire/Carian.php                   (ganti; versi v7 + sorok ulama)
  app/Livewire/UlamaShow.php                (ganti; 404 untuk ulama tersorok)
  app/Livewire/SultanShow.php               (ganti; tidak pautkan ulama tersorok)
  app/Livewire/ManuskripShow.php            (ganti; tidak pautkan ulama tersorok)
  resources/views/livewire/ulama-dashboard.blade.php          (ganti; tidak senaraikan ulama tersorok)
  resources/views/livewire/sultan-dashboard.blade.php         (ganti; tempoh jadi tahun sahaja)
  resources/views/livewire/public-manuskrip-landing.blade.php (ganti; kiraan ulama tolak yang tersorok; tempoh sultan tahun sahaja)
  resources/views/livewire/manuskrip-show.blade.php           (ganti; v7 + tiada pautan ke ulama tersorok)
  resources/views/livewire/carian.blade.php                   (ganti; tempoh tahun sahaja)
  resources/views/partials/head.blade.php                     (sama dengan v7)
  resources/views/partials/mw-search.blade.php                (sama dengan v7)

LANGKAH
1. Pergi ke folder utama projek. BACKUP ke backup-v9-<tarikh>/ (struktur path sama): semua fail di atas yang sudah wujud,
   serta app/Livewire/UlamaDashboard.php, app/Livewire/SultanDashboard.php, app/Livewire/ManuskripDashboard.php
   (atau nama sebenar komponen untuk ulama-dashboard / sultan-dashboard / manuskrip-dashboard; cari dengan
   grep -rl "livewire.ulama-dashboard\|livewire.sultan-dashboard\|livewire.manuskrip-dashboard" app/).
   Backup database jadual ulamas: mysqldump <nama_db> ulamas > backup-v9-<tarikh>/ulamas.sql
2. Bandingkan setiap fail server dengan versi dalam zip (diff). Jika fail server ada perubahan lain yang TIADA dalam zip
   (bukan dari v7/v8/v9), jangan ganti penuh: gabungkan perubahan v9 sahaja, dan laporkan.
3. (A) Unzip: unzip -o kod-paparan-v9.zip -d .
4. (B) Jalankan SQL patch-sorok-ulama.sql dalam database. SELECT di hujung patut tunjuk 6 baris (ulama_id 276, 278, 99, 199, 202, 269)
   dengan disembunyikan = 1. Patch ini selamat dijalankan lebih sekali.
5. (C) Default Terengganu. Dalam KETIGA-TIGA komponen dashboard (ulama, sultan, manuskrip):
   - Komponen ada property $selectedNegeri (URL ?negeri=) dan method changeNegeri($id).
   - Dalam mount() (cipta mount() jika tiada), selepas kod sedia ada, tambah:
         if (empty($this->selectedNegeri)) {
             $this->selectedNegeri = \App\Models\Negeri::query()->where('nama_negeri', 'Terengganu')->value('negeri_id') ?? 13;
         }
     (Terengganu ialah negeri_id 13 di server ini; pautan bendera Terengganu di halaman utama ialah ?negeri=13.)
   - Pastikan data yang dipaparkan dikira SELEPAS nilai ini ditetapkan. Jika data dimuat dalam mount() sebelum baris ini,
     alihkan baris ke awal mount(), atau pastikan render() yang menapis ikut $selectedNegeri.
   - Jangan ubah changeNegeri(). Pautan dengan ?negeri=<id> mesti terus berfungsi seperti biasa.
6. php -l untuk setiap fail PHP yang diubah, kemudian:
   php artisan view:clear && php artisan cache:clear
   (Jika production guna cache: php artisan route:cache && php artisan config:cache)
7. SEMAK (semua mesti lulus):
   a) https://mywarisan.kadmehq.com/ulama_dashboard (tanpa ?negeri) → "Negeri Terengganu · 6 rekod", bendera Terengganu aktif.
   b) https://mywarisan.kadmehq.com/sultan_dashboard → "Negeri Terengganu · 17 rekod".
   c) https://mywarisan.kadmehq.com/manuskrip_dashboard → "Negeri Terengganu · 6 rekod".
   d) Klik bendera Melaka di dashboard ulama → "Negeri Melaka · 5 rekod" (tiada Syed Sheikh al-Hadi, tiada Syeikh Abdul Lathif Tambi).
      Ulama N9 → 2 rekod. Ulama Perak → 6 rekod.
   e) https://mywarisan.kadmehq.com/ulama/276 → 404.
   f) https://mywarisan.kadmehq.com/manuskrip/320 masih terbuka dengan "· Melaka"; dashboard manuskrip Melaka masih 6, N9 17, Perak 4.
   g) Dashboard Kesultanan Kedah: kad tunjuk tahun sahaja, contohnya "1879 – 1881", "1882 – 1943", "1943 – 1958".
      Kesultanan Melaka: "1446 – 1458" (tiada lagi "Masihi (Atau …)"). Halaman profil sultan masih papar teks penuh.
   h) Halaman utama: kiraan Ulama 70. Carian (ikon kanta) masih berfungsi; "tambi" tidak tunjuk kad ulama.
8. Jika ralat 500: baca storage/logs/laravel.log. Untuk batal: pulihkan fail dari backup-v9-<tarikh>/,
   jalankan UPDATE ulamas SET disembunyikan = 0 WHERE ulama_id IN (276,278,99,199,202,269); dan php artisan view:clear.
9. LAPOR: fail yang diganti penuh atau digabung, nama fail komponen dashboard yang diubah dan baris yang ditambah,
   keputusan semakan 7a–7h, dan ralat jika ada.
````
