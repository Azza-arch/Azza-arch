# Arahan pasang — 23/12/2026

Pasang ikut turutan ini. Ambil semua fail dari branch `claude/trusting-tesla-g0tbva` dalam repo Azza-arch/Azza-arch.

| # | Fail (path dalam repo) | Muat turun | Buat apa |
|---|---|---|---|
| 1 | `my-warisan-import/patch-nama-2026-12-23/patch-nama-ulama.sql` | [patch-nama-ulama.sql](https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/patch-nama-2026-12-23/patch-nama-ulama.sql) | Jalankan dalam database (phpMyAdmin → SQL, atau `mysql nama_db < patch-nama-ulama.sql`). |
| 2 | `my-warisan-import/kod-paparan-2026-12-23/kod-paparan-v7.zip` | [kod-paparan-v7.zip](https://github.com/Azza-arch/Azza-arch/raw/claude/trusting-tesla-g0tbva/my-warisan-import/kod-paparan-2026-12-23/kod-paparan-v7.zip) | Unzip di folder utama projek Laravel (folder yang ada `app/` dan `resources/`). Fail sedia ada akan diganti. |
| 3 | `routes/web.php` di server | — | Tambah satu baris (lihat di bawah). |
| 4 | — | — | Jalankan `php artisan view:clear` dan `php artisan route:clear`. |

**Jangan pasang v6:** v7 sudah termasuk semua pembetulan v6.
**Sudah dipasang dan disahkan:** `patch-potong-akhir.sql` (Sultan #316 dan #406).

## Langkah 3: baris untuk routes/web.php
Tambah di bawah route awam yang lain (contohnya selepas route `ulama_dashboard`):

```php
Route::get('/carian', \App\Livewire\Carian::class)->name('carian');
```

## Isi kod-paparan-v7.zip
| Fail | Status | Fungsi |
|---|---|---|
| `app/Support/DisplayText.php` | diganti | v6 (sub-tajuk "Sumbangan kepada negeri:" dan medan "Tiada maklumat…, namun…" dipaparkan penuh) + v7 (".- " dan "(i) (ii)" dalam satu ayat jadi bullet) |
| `app/Livewire/Carian.php` | baharu | halaman `/carian`: cari ulama (nama, gelaran), kesultanan (nama, gelaran), manuskrip (judul, pengarang). Setiap perkataan yang ditaip mesti ada, contohnya "said linggi". |
| `resources/views/livewire/carian.blade.php` | baharu | paparan hasil carian, guna kad yang sama dengan dashboard |
| `resources/views/partials/mw-search.blade.php` | baharu | kotak carian yang terbuka bila ikon kanta diklik (atau tekan "/"); Esc untuk tutup |
| `resources/views/partials/head.blade.php` | diganti | tambah satu baris `@include('partials.mw-search')` di hujung |
| `resources/views/livewire/manuskrip-show.blade.php` | diganti | Tarikh Dikarang / Tarikh Disalin yang ada beberapa bahagian kini jadi bullet |

## Semak selepas pasang
1. [Ulama Melaka](https://mywarisan.kadmehq.com/ulama_dashboard?negeri=11): kad tunjuk **Sayyid Abdul Aziz atau Makhdum Saiyid Abdul Aziz** dan **Maulana Abu Bakar**, bukan "Makhdum" atau "Ulama Tasawuf dan Guru Sufi".
2. [Ulama #247](https://mywarisan.kadmehq.com/ulama/247), bahagian Sumbangan: 4 bullet ("Berhijrah ke Melaka…", "Mengadakan…", "Menjadi guru…", "Terlibat dalam penulisan…").
3. Klik ikon kanta di mana-mana halaman, taip "linggi", tekan Cari: keluar Syeikh Muhammad Said Linggi dan manuskripnya.
4. [Sultan #263 Perlis](https://mywarisan.kadmehq.com/sultan/263): bahagian "Sumbangan kepada negeri" keluar.

Saya boleh semak semua ini di live selepas awak pasang.
