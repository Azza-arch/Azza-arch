# kod-paparan-v6.zip — 2026-12-23

Ganti fail `app/Support/DisplayText.php` di server dengan fail dalam zip ini (1 fail sahaja). Tiada perubahan database.

## Sebab
Semakan live 23/12/2026 (288 halaman) dapati data dalam database dah sama dengan Google Doc, tetapi kod paparan v5 memotong atau menyorok isi dalam 18 medan:

1. **Sub-tajuk dianggap seksyen lain.** Baris seperti "Sumbangan kepada negeri:" atau "Sumbangan Sosial:" menyebabkan semua teks selepasnya dibuang.
   v6: hanya tajuk lajur doc ("Sumbangan", "Sumbangan & Peranan", "Sumbangan kepada Islam") masih jadi sempadan. Baris "Maklumat" yang tinggal seorang diri pula dilangkau sahaja.
2. **"Tiada maklumat…" sorok seluruh medan**, walaupun selepasnya ada isi ("…, namun beliau …").
   v6: medan disorok hanya jika isinya ayat "Tiada maklumat" semata-mata.

## Medan yang kini dipaparkan penuh (diuji: v5 lawan v6 pada 1707 medan doc, hanya 18 berubah)
| Rekod | Medan | Sebelum (v5) | Selepas (v6) |
|---|---|---|---|
| Ulama #235 (Kelantan) | Sumbangan | 10 point | 20 point (Sumbangan Sosial, Politik, Keperibadian, Falsafah Pembangunan) |
| Sultan #263 (Perlis) | Sumbangan | 4 point | 13 point (Sumbangan kepada negeri, Manuskrip atau karya) |
| Sultan #264 (Perlis) | Sumbangan | 1 | 9 |
| Sultan #265 (Perlis) | Sumbangan | 1 | 5 |
| Ulama #168 | Sumbangan | 3 | 5 (Tajwid & Qiraat) |
| Ulama #62 | Pendidikan | tersorok | dipapar |
| Ulama #132, #228 | Kesultanan Berkaitan | tersorok | dipapar |
| Ulama #217 | Nama Gelaran | tersorok | dipapar |
| Ulama #219 | Kesultanan Berkaitan, Makam | tersorok | dipapar |
| Ulama #264 | Tarikh & Tempat Lahir | tersorok | dipapar |
| Sultan #201, #266, #348 | Pendidikan | tersorok / kurang 1 point | dipapar |
| Manuskrip #314 | Lokasi Keberadaan | tersorok | dipapar |
| Manuskrip #333 | Tarikh Dikarang | tersorok | dipapar |
| Manuskrip #352 | Tarikh Disalin | tersorok | dipapar |

Medan yang hanya tulis "Tiada maklumat…" tanpa isi lain (cth. Ulama #215 Makam) kekal disorok. Butang peta tidak berubah: lokasi "Tiada maklumat…" tetap tiada peta.

## Selepas pasang
Kosongkan cache paparan: `php artisan view:clear` (dan `php artisan cache:clear` jika guna cache).

## Status patch data
`patch-potong-akhir.sql` sudah dipasang (disahkan live 23/12): Sultan #316 Anak penuh hingga "Tunku Mardhiah", Sultan #406 tiada lagi sisa "Nam".

---
**Kemas kini:** guna `kod-paparan-v7.zip`. Ia termasuk semua isi v6, ditambah carian dan bullet ".- ". Arahan penuh ada dalam `my-warisan-import/ARAHAN-PASANG-2026-12-23.md`.

---
**v8 (23/12):** v7 + sorok 6 profil pengarang yang tiada dalam tab Ulama doc (perlu `patch-sorok-2026-12-23/patch-sorok-ulama.sql`). Fail tambahan berbanding v7: `app/Support/UlamaTersembunyi.php` (baharu), `UlamaShow.php`, `SultanShow.php`, `ManuskripShow.php`, `ulama-dashboard.blade.php`, `public-manuskrip-landing.blade.php`, serta `Carian.php` dan `manuskrip-show.blade.php` yang dikemas kini.

---
**v9 (23/12):** v8 + tempoh pemerintahan pada kad sultan diseragamkan kepada tahun sahaja ("1879 – 1881", "2010 – kini", "1831, 1839 – 1876"). Kad dashboard kesultanan, kad carian dan "Kesultanan Pilihan" di halaman utama terlibat. Halaman profil sultan masih papar teks penuh. Diuji pada 138 nilai live: 124 ada tahun, 14 memang kosong. Fail tambahan berbanding v8: `resources/views/livewire/sultan-dashboard.blade.php`. **Guna v9 dan jangan pasang v8**, sebab v9 dah termasuk semua isi v8.
