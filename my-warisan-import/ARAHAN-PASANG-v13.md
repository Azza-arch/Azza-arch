# Arahan pasang v13 (30/12/2026) — reka semula landing page

v13 = v12 (sudah dipasang) + landing page baharu. **Hanya halaman utama (/manuskrip) berubah.** Tiada perubahan database, tiada perubahan pada dashboard, biodata, carian atau layout.

Laporan reka bentuk, audit kontras dan research: `my-warisan-import/reka-landing-2026-12-30/LAPORAN.md`

````text
Tugas: pada laman Laravel MyWarisan (https://mywarisan.kadmehq.com), pasang kod-paparan-v13.zip. v12 SUDAH dipasang. Jangan ubah fail layout, head.blade.php atau komponen dashboard.

Muat turun:
- Zip: https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/reka-landing-2026-12-30/kod-paparan-v13.zip

Apa yang berubah:
- resources/views/livewire/public-manuskrip-landing.blade.php  (DIGANTI: markup landing baharu)
- resources/views/livewire/partials/mw-landing-style.blade.php (BAHARU: CSS landing, diskop .mw-landing)
- Fail lain dalam zip sama dengan v12 (tidak berubah).
- Pemboleh ubah komponen PublicManuskripLanding tidak berubah: $totalUlama, $totalSultan, $totalManuskrip,
  $featuredUlama, $featuredSultan, $latestManuskrip, $negeri, $gallery (tidak dipakai lagi), storageUrl().
- Font baharu dimuat dari Google Fonts dalam view itu sendiri: Alegreya, Alegreya Sans, Alegreya Sans SC.
- Pada landing sahaja (CSS body:has(.mw-landing)): latar gambar asal mw-bg.jpg KEKAL di seluruh halaman;
  bar atas layout diganti bar landing; bar tab bawah disorok pada skrin >= 900px (kekal asal di telefon).

LANGKAH
1. BACKUP ke backup-v13-<tarikh>/: resources/views/livewire/public-manuskrip-landing.blade.php
2. diff fail server dengan versi v12 dalam zip lama; jika server ada perubahan sendiri selepas v12, laporkan dahulu.
3. unzip -o kod-paparan-v13.zip -d .
4. php artisan view:clear && php artisan cache:clear
5. SEMAK (desktop dan telefon):
   a) https://mywarisan.kadmehq.com/manuskrip terbuka tanpa ralat; latar gambar asal masih kelihatan, kandungan atas helaian kertas, teks hitam jelas.
   b) Tajuk besar "Warisan ilmu dan daulat Melayu, terhimpun semula." kelihatan.
   c) Kotak carian hero: taip "Kasyful" → Cari → halaman /carian?q=Kasyful keluar keputusan.
   d) Jalur fakta: Ulama, Manuskrip, Kesultanan (99), Negeri — setiap satu boleh diklik.
   e) 13 bendera negeri dengan nama; klik Terengganu → /ulama_dashboard?negeri=13.
   f) Ulama pilihan, Kesultanan pilihan (nama penuh, tidak terpotong), "Baru masuk arkib" (senarai No./tajuk/negeri).
   g) Ikon carian di bar atas buka kotak carian; ikon menu buka sidebar.
   h) Telefon: bar tab bawah (asal) tidak menutup teks kaki halaman. Desktop: tiada bar tab bawah.
   i) Halaman lain (ulama_dashboard, /ulama/287, /sultan/422, /manuskrip/352) kelihatan SAMA seperti sebelum.
6. Jika ralat 500: storage/logs/laravel.log. Untuk batal: pulihkan public-manuskrip-landing.blade.php dari backup,
   padam resources/views/livewire/partials/mw-landing-style.blade.php, kemudian php artisan view:clear.
7. LAPOR: fail diganti, keputusan 5a–5i, ralat jika ada, dan screenshot desktop + telefon.
````
