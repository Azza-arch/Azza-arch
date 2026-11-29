# DENAI — Laporan Fasa 5: Progress & Integration

Tarikh pemeriksaan: 29 November 2026  
Skop: audit storage/data flow, halaman Kemajuan, integrasi Hub dengan aplikasi nota AddMath dan rekod game. Tiada rekod sebenar digunakan; semua senario browser menggunakan context sementara.

## 1. Objective

Memastikan kemajuan akademik, tahap mastery dan rekod permainan kekal berasingan, tepat berdasarkan bukti sedia ada, dan memberi pelajar langkah pembelajaran seterusnya yang jelas.

## 2. Existing State — aliran data yang disahkan

### Kemajuan akademik Hub

- Sumber tunggal Hub ialah `localStorage` key `denai-hub-progress-v1`, versi rekod `v: 1`, dibaca dan ditulis oleh `denai/hub/js/core/store.js`.
- Rekod menyimpan event nota (`note-open`, `note-done`), cubaan (`attempt`), petunjuk (`hint`), set selesai (`set-done`) dan set latihan aktif untuk sambungan selepas refresh.
- Jawapan bebas pelajar tidak disimpan; cubaan menyimpan id soalan, id set, cubaan ke berapa, betul/salah, kesukaran, jenis dan kod kemahiran yang dibekalkan soalan.
- Refresh dan tab lain membaca semula key yang sama. Demo menggunakan state dalam memori dan tidak menulis ke rekod sebenar. Hub juga menyediakan export/import rekod secara gabung.
- Rekod dihadkan kepada 5,000 event; event terlama dibuang apabila had dilampaui.

### Mastery akademik

Mastery tidak disimpan sebagai skor berasingan. `denai/hub/js/core/learner.js` membina tahap daripada event cubaan dan bank soalan, menggunakan peraturan dalam `denai/hub/js/core/mastery.js`:

- **Belum mula**: tiada cubaan.
- **Mencuba**: sekurang-kurangnya satu cubaan.
- **Faham**: sekurang-kurangnya 3 soalan berbeza betul pada cubaan pertama, termasuk soalan sederhana/cabaran jika bank menyediakannya.
- **Mahir**: syarat Faham, syarat cabaran jika tersedia, lima soalan berbeza terkini betul pada cubaan pertama, dan bukti pada dua hari berbeza.
- Jawapan betul pada cubaan kedua, jawapan selepas hint, nota dibuka/ditandakan selesai dan aktiviti game tidak menjadi bukti cubaan pertama. Mengulang id soalan yang sama tidak menambah bukti unik.
- Ambang dinyatakan dalam kod sebagai hipotesis sementara, bukan pengesahan pedagogi. Inventori kandungan semasa menunjukkan **0 subtopik dengan bank di bawah 3 soalan**.

### Game records

- `denai/hub/js/core/game-records.js` membaca secara sahaja beberapa key simpanan game (`denai-save-v14`, `denai-profile-v1`, key campaign dan legacy yang disenaraikan dalam `denai/hub/js/core/keys.js`).
- Hub meringkaskan misi selesai, sedang dimainkan dan masa terbaik. Ia tidak menulis, memindah atau memadam key game.
- `denai/hub/js/pages/progress.js` meletakkan rekod game dalam seksyen berasingan dan menyatakan rekod itu bukan bukti penguasaan. Reset Hub hanya memadam rekod Hub; smoke test mengesahkan save game kekal.
- Bendera `mastered` bagi puzzle/game ialah keadaan game sendiri dan tidak dibaca sebagai mastery akademik Hub.

### Hub dengan aplikasi nota AddMath

- `app/addmath/src/utils/storage.js` menggunakan key berasingan `addmath-progress-v1`. Ia menyimpan lokasi terakhir seperti `lastForm`, `lastChapterId` dan `lastLessonIndex`; bukan rekod jawapan atau mastery.
- Hub menggunakan kandungan nota AddMath melalui pemuatan kandungan, tetapi tiada aliran yang mengimport lokasi terakhir aplikasi nota sebagai `note-done` atau event latihan Hub.
- `app/addmath/src/hubBar.js` menerangkan bahawa jawapan dalam aplikasi nota rujukan tidak dikira dalam kemajuan Hub dan menyediakan pautan kembali yang berkaitan.
- Pemisahan ini konsisten dengan tujuan storage semasa. Tiada bukti yang menyokong penggabungan storage; menggabungkannya akan memerlukan pemetaan semantik dan migrasi yang belum wujud.

## 3. Findings

### Disahkan

1. **Kemajuan tidak memaparkan tindakan seterusnya dalam satu keadaan kosong.** Jika pelajar sudah mempunyai aktiviti tetapi tiada item dalam senarai “Perlu diulang kaji”, halaman hanya menyatakan tiada perkara untuk diulang kaji. Model learner sudah mengira `nextAction()` daripada rekod, tetapi halaman Progress tidak memaparkannya. Ini meninggalkan pelajar tanpa CTA pada saat itu.
2. **Pemisahan tiga jenis rekod adalah konsisten.** Cubaan latihan membentuk mastery akademik; game dibaca berasingan; lokasi aplikasi nota AddMath tidak dikira sebagai penyelesaian nota Hub.
3. **Status mastery bersifat konservatif dan boleh berubah dengan bukti latihan baharu.** Nota atau game sahaja tidak menaikkan status. Rekod cubaan dan event set tersimpan selepas refresh.
4. **Semua bank soalan subtopik yang diterbitkan mempunyai sekurang-kurangnya 3 soalan.** Tiada kes semasa di mana pelajar disuruh mencapai ambang Faham yang mustahil disebabkan bank terlalu kecil.
5. **Halaman Kemajuan panjang pada telefon.** Kandungan bab, sejarah dan 10 misi game mengambil ruang menatal yang ketara. Ini sudah wujud sebelum Fasa 5; kandungan dipisahkan mengikut seksyen dan bab belum dimulakan dilipat apabila bab lain sudah dimulakan. Tiada overflow mendatar.

### Berpotensi / risiko data

- Had 5,000 event menyebabkan event terlama dibuang. Oleh sebab mastery dikira daripada event cubaan yang masih ada, penggunaan sangat tinggi berpotensi mengurangkan bukti lama dan menurunkan tahap yang dikira semula. Ini risiko had kapasiti yang disahkan dalam kod, tetapi belum diuji pada rekod sebenar yang mencapai had.
- Versi storage selain `v: 1` dibaca sebagai state kosong oleh sanitizer semasa. Tiada migrasi versi seterusnya ditemui atau diuji. Perubahan format pada masa depan perlu mempunyai laluan migrasi yang mengekalkan data.
- Data Hub dan aplikasi AddMath kekal pada peranti/pelayar masing-masing; pertukaran peranti memerlukan export/import Hub. Tiada sync akaun atau backend dalam aliran yang diperiksa.

### Belum diuji

- Tiada akaun pelajar/backend, pelbagai peranti atau migrasi versi baharu untuk diuji.
- Senario game mengesahkan pembacaan rekod siap yang disuntik sebagai data ujian dan pelancaran Phaser sedia ada. Satu misi game tidak dimainkan hingga tamat dalam Fasa 5.
- Tiada ujian beban dengan 5,000+ event atau rekod besar import sebenar.

## 4. Proposed Solution dan keputusan reka bentuk

- Kekalkan model event, syarat mastery, storage keys dan aliran read-only game yang sedia ada.
- Apabila senarai ulang kaji kosong **dan** rekod akademik wujud, gunakan `nextAction()` sedia ada untuk memaparkan satu butang yang menuju ke nota, latihan atau set aktif yang berkaitan. Label CTA mengikut jenis tindakan.
- Apabila belum ada aktiviti, kekalkan CTA “Mula belajar”. Apabila senarai ulang kaji mempunyai item, kekalkan pautan tindakan bagi setiap item dan jangan tambah CTA kedua.
- Jangan tafsir rekod game atau lokasi AddMath sebagai bukti akademik. Jangan ubah algoritma mastery atau format rekod.

## 5. Implementation

Perubahan produk hanya pada `denai/hub/js/pages/progress.js`: keadaan kosong “Perlu diulang kaji” kini memaparkan langkah seterusnya daripada `l.nextAction()` apabila pelajar mempunyai aktiviti. Link dibina dengan helper `actionHref()` dan tajuk subtopik sebenar; jenis tindakannya menentukan label butang.

Ditambah skrip audit `audits/denai-phase5/integration.cjs` untuk senario browser dalam context sementara. Tiada perubahan dibuat kepada core storage, mastery, data soalan, nota, jawapan, progress game atau gameplay.

## 6. Testing

### Browser khusus Fasa 5

| Viewport | Keputusan | Senario utama |
|---|---|---|
| Desktop 1280 × 900 | Lulus; overflow 0px; 0 ralat page/console | Pelajar baharu, nota dibuka, nota selesai → CTA latihan, game-only completion tidak mengubah mastery, dua set akademik dan refresh, aplikasi AddMath mengubah key lokasinya tanpa mengubah rekod Hub |
| Tablet 820 × 1180 | Lulus; overflow 0px; 0 ralat page/console | Pelajar baharu, nota-only kekal Belum mula, CTA latihan berdasarkan event nota |
| Telefon 390 × 844 | Lulus; overflow 0px; 0 ralat page/console | Pelajar baharu, nota-only kekal Belum mula, CTA latihan berdasarkan event nota |

Ujian data menyuntik event ujian melalui store Hub untuk mensimulasikan 3 soalan berbeza betul pada cubaan pertama dalam dua set; tahap terbit sebagai Faham dan sejarah kekal selepas refresh. Ini ujian derivasi/storage, bukan pengesahan kandungan matematik. Ujian UI latihan sebenar turut diliputi smoke test di bawah.

### Smoke test sedia ada

`denai/hub/tests/hub-smoke.cjs` **lulus sepenuhnya**:

- Desktop, tablet dan telefon: aliran Hub, nota dan latihan, hint, sambung selepas refresh, demo isolation, game tab, storage keys dan tiada ralat console.
- 278 route Hub dilawati; tiada route rosak atau overflow mendatar.
- 59 subtopik diterbitkan; nota dan contoh/formula/visual dilukis pada halaman yang betul.
- Jawapan bank latihan diterima untuk 59 subtopik (386 soalan); 105 bahagian soalan bertulis auto-check lulus.
- Reset Hub mengekalkan save game; game sebenar masih memuatkan Phaser 3.90.0.

### Impeccable

Detector dijalankan pada `denai/hub/js/pages/progress.js`; tiada finding dikeluarkan (`[]`).

### Console / CSP

Tiada ralat page atau console pada Hub dalam senario Fasa 5 dan smoke test. Ketika membuka aplikasi nota AddMath, Chromium mengeluarkan amaran bahawa arahan CSP `frame-ancestors` diabaikan apabila dihantar melalui `<meta>`. Ini amaran konfigurasi sedia ada dalam `app/addmath/index.html`, bukan ralat render; ia tidak diubah dalam fasa ini.

## 7. Screenshot bukti

Screenshot sebelum perubahan asal dikekalkan dalam `audits/denai-phase5/before/`:

- Kemajuan: `kemajuan-d.png`, `kemajuan-t.png`, `kemajuan-m.png`.
- Hub dan Game Hub: `hub-d/t/m.png` dan `main-d/t/m.png`.

Screenshot selepas perubahan dalam `audits/denai-phase5/after/`:

- CTA langkah seterusnya pada tiga viewport: `kemajuan-next-action-desktop.png`, `kemajuan-next-action-tablet.png`, `kemajuan-next-action-mobile.png`.
- Keadaan baharu selepas senario ujian: `kemajuan-desktop.png`, `kemajuan-tablet.png`, `kemajuan-mobile.png`.

Screenshot dibuat daripada sumber semasa melalui Playwright dan profil/context sementara. Tiada screenshot sebelum audit ditindih.

## 8. Files Changed

- Produk: `denai/hub/js/pages/progress.js`.
- Ujian audit: `audits/denai-phase5/integration.cjs`.
- Bukti imej: fail PNG dalam `audits/denai-phase5/after/`; fail `before/` dikekalkan.
- Laporan: `denai/PHASE-5-REPORT.md`.

Tiada schema, API, dependency, storage key, soalan, jawapan, gameplay atau fail aplikasi AddMath diubah.

## 9. Remaining Issues

- Halaman Kemajuan masih panjang pada telefon, khususnya apabila semua 18 bab dan 10 misi game dipaparkan. Tiada kandungan hilang atau overflow; perubahan susun atur besar lebih sesuai dinilai dalam QA keseluruhan.
- Amaran CSP meta `frame-ancestors` pada aplikasi nota AddMath masih wujud; penetapan yang berkesan perlu dibuat melalui header HTTP jika hosting membenarkannya.
- Risiko had event 5,000 dan ketiadaan laluan migrasi storage versi baharu perlu dipertimbangkan sebelum sebarang migrasi atau perubahan storage.
- Browser automation berjalan pada Chromium headless; Safari/iOS dan peranti fizikal tidak diuji.

## 10. Cadangan Fasa 6

1. Uji keseluruhan perjalanan kembali belajar, termasuk resume set selepas tab ditinggalkan dan selepas browser dibuka semula.
2. Periksa keyboard focus dan pembaca skrin pada CTA Progress, disclosures bab, jadual sejarah dan pautan Game Hub.
3. Semak saiz teks/zoom 200%, kontras, safe area dan overlay bottom navigation pada peranti fizikal atau browser WebKit jika tersedia.
4. Sahkan amaran CSP pada hosting sebenar dan susun pembaikan header jika perlu.
5. Tetapkan ujian regresi untuk keserasian versi dan retention event sebelum sebarang migrasi atau perubahan storage.
6. Kekalkan perbezaan akademik/game semasa QA; jangan jadikan skor game sebagai bukti mastery.

Fasa 5 selesai. Fasa 6 belum dimulakan.
