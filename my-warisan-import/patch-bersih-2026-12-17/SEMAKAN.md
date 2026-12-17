# Patch pembersihan My Warisan: 17 Disember 2026

Patch ini menjadikan laman live sama dengan [Google Doc MyWarisan](https://docs.google.com/document/d/1fplDy2QTnJl0wVDh5Rm2sZ1e7fw-EFf9zFdr1yBETaw/edit). **Pahang tidak disentuh**, kerana dokumen Pahang akan dikemas kini.

**Patch ini memadam rekod.** Wajib backup database dahulu. Diuji dua kali pada salinan simulasi database live (ID, negeri, pautan manuskrip–ulama dan gambar sebenar dari laman live): tiada ralat, dan import kali kedua tidak mengubah apa-apa.

## Bilangan selepas patch

| Negeri | Ulama (doc / sebelum / selepas) | Manuskrip (doc / sebelum / selepas) | Kesultanan (doc / sebelum / selepas) |
|---|---|---|---|
| Johor | 5 / 5 / **5** | 5 / 6 / **5** | 5 / 6 / **5** |
| Kedah | 5 / 14 / **5** | 0 / 0 / **0** | 10 / 31 / **10** |
| Kelantan | 5 / 6 / **5** | 24 / 15 / **24** | 14 / 15 / **14** |
| Melaka | 5 / 8 / **7** ⚠️ | 6 / 8 / **6** | 5 / 8 / **5** |
| Negeri Sembilan | 3 / 11 / **5** ⚠️ | 17 / 18 / **17** | 10 / 10 / **10** |
| Pahang | 5 / 6 / **6** ⚠️ | 0 / 3 / **0** | 6 / 30 / **30** ⚠️ |
| Perak | 6 / 7 / **7** ⚠️ | 7 / 3 / **4** ⚠️ | 28 / 32 / **28** |
| Perlis | 5 / 7 / **5** | 3 / 0 / **3** | 6 / 8 / **6** |
| Pulau Pinang | 11 / 7 / **11** | 6 / 5 / **2** ⚠️ | 3 / 3 / **3** |
| Sabah | 5 / 5 / **5** | 3 / 0 / **2** ⚠️ | 0 / 0 / **0** |
| Sarawak | 4 / 5 / **4** | 2 / 2 / **2** | 1 / 1 / **1** |
| Selangor | 5 / 7 / **5** | 7 / 4 / **3** ⚠️ | 9 / 11 / **9** |
| Terengganu | 6 / 6 / **6** | 6 / 38 / **6** | 17 / 17 / **17** |

⚠️ = masih berbeza dengan dokumen. Sebabnya di bahagian "Kenapa masih berbeza".

## Cara pasang

1. **Backup** database: phpMyAdmin → `u218688055_mywarisan` → Export → Quick → SQL.
2. phpMyAdmin → Import → `patch-bersih.sql` → Go. Satu transaksi: kalau ada ralat, tiada apa yang berubah.
3. Semak senarai ulama, sultan dan manuskrip setiap negeri.

Untuk patah balik: import fail backup dari langkah 1.

## Kenapa masih berbeza

- **Pahang**: tidak disentuh. 3 manuskrip Perlis (Kitab Intisari Taksir Juzuk Amma, Sejarah Al-Anbiya, Pedoman Ibadat Rasulullah) yang tersilap di bawah Pahang dialihkan ke Perlis, seperti dalam dokumen.
- **Ulama yang dikekalkan walaupun tiada dalam tab Ulama dokumen**, kerana mereka pengarang manuskrip yang ADA dalam dokumen. Kalau dipadam, manuskrip mereka hilang negeri:
  - Melaka: [Syeikh Abdul Lathif Tambi bin Haji Tambi](https://mywarisan.kadmehq.com/ulama/276)
  - Melaka: [Syed Sheikh bin Ahmad al-Hadi](https://mywarisan.kadmehq.com/ulama/278)
  - Negeri Sembilan: [Tuan Haji Ahmad bin Mohd Said](https://mywarisan.kadmehq.com/ulama/99)
  - Negeri Sembilan: [Tuan Guru Haji Ibrahim bin Mohd Dahan](https://mywarisan.kadmehq.com/ulama/199)
  - Negeri Sembilan: [Syeikh Haji Ahmad bin Syeikh Haji Muhammad Said](https://mywarisan.kadmehq.com/ulama/202)
  - Perak: [Nama belum disahkan](https://mywarisan.kadmehq.com/ulama/269)
- **Negeri Sembilan**: dokumen ada 2 profil untuk orang yang sama (Syeikh Muhammad Said Linggi). Live simpan satu ([#243](https://mywarisan.kadmehq.com/ulama/243)).
- **"Tajuk" manuskrip dalam dokumen yang bukan tajuk** (tidak ditambah; perlu dibetulkan dalam Google Doc dahulu):
  - Pulau Pinang: "Tiada maklumat judul manuskrip bertulis direkodkan. Namun, ukiran batu nisan beliau diiktiraf oleh pengkaji sebagai sebu"
  - Pulau Pinang: "Tiada judul spesifik direkodkan di dalam sumber kerana manuskrip tulisan beliau dipercayai telah musnah"
  - Pulau Pinang: "Antara karya agung yang diterbitkannya termasuklah"
  - Pulau Pinang: "Karya Diterbitkan"
  - Perak: "Manuskrip"
  - Perak: "Terdapat beberapa dokumen"
  - Perak: "Undang-Undang"
  - Sabah: "(Tiada judul tunggal secara rasmi; beberapa manuskrip tulisan tangan milik beliau dalam bahasa Melayu Jawi)"
- **Manuskrip dalam dokumen tanpa profil ulama** (tidak ditambah, kerana tanpa ulama ia tidak muncul di bawah mana-mana negeri). Tambah profil pengarang dalam dokumen, atau beritahu ulama mana yang patut dipautkan:
  - Selangor: "Al-Bahjatul Mubtadin wa Farhatul Mujtadin" (pengarang: Syeikh Ahmad bin Muhammad Zain al-Fathani)
  - Selangor: "'Unwanul Falah wa 'Unfuwanul Salah" (pengarang: Syeikh Ahmad bin Muhammad Zain al-Fathani)
  - Selangor: "Jumanah at-Tauhid" (pengarang: Syeikh Ahmad bin Muhammad Zain al-Fathani)
  - Selangor: "Hadiqatul Azhar war Rayahin" (pengarang: Syeikh Ahmad bin Muhammad Zain al-Fathani)

## Senarai penuh perubahan

### Pendua digabungkan dan dipadam

Medan kosong rekod yang disimpan diisi daripada pendua (termasuk gambar). Manuskrip dan pautan sultan–ulama dialihkan.

| Negeri | Jenis | Dipadam | Digabung ke |
|---|---|---|---|
| Kedah | Ulama | #107 Tuan Haji Muhammad Said bin Penghulu Muhammad Taib | [#106](https://mywarisan.kadmehq.com/ulama/106) |
| Kedah | Ulama | #111 Haji Muhammad Salleh | [#109](https://mywarisan.kadmehq.com/ulama/109) |
| Kedah | Ulama | #114 Dato’ Mursyid Diraja | [#210](https://mywarisan.kadmehq.com/ulama/210) |
| Kedah | Ulama | #256 PakCu Him | [#108](https://mywarisan.kadmehq.com/ulama/108) |
| Kelantan | Ulama | #238 Tuan Guru Haji Abdullah Lubok Tapah | [#172](https://mywarisan.kadmehq.com/ulama/172) |
| Perlis | Ulama | #271 Syeikh Noor As-Sururi | [#174](https://mywarisan.kadmehq.com/ulama/174) |
| Perlis | Ulama | #180 Yusof bin Abdullah Ar-Rawi | [#213](https://mywarisan.kadmehq.com/ulama/213) |
| Melaka | Ulama | #279 Imam Haji Muhammad Suhaili | [#129](https://mywarisan.kadmehq.com/ulama/129) |
| Melaka | Sultan | #349 Raja Kasim. | [#217](https://mywarisan.kadmehq.com/sultan/217) |
| Melaka | Sultan | #350 Raja Abdul. | [#218](https://mywarisan.kadmehq.com/sultan/218) |
| Melaka | Sultan | #220 Sultan Mahmud Syah | [#352](https://mywarisan.kadmehq.com/sultan/352) |
| Selangor | Sultan | #267 Sultan Salehuddin Shah (Raja Lumu) | [#305](https://mywarisan.kadmehq.com/sultan/305) |
| Selangor | Sultan | #309 Tengku Musauddin | [#273](https://mywarisan.kadmehq.com/sultan/273) |
| Kelantan | Sultan | #402 Sultan Muhammad I | [#204](https://mywarisan.kadmehq.com/sultan/204) |
| Perak | Sultan | #326 Raja Ahmad Tajuddin Shah | [#232](https://mywarisan.kadmehq.com/sultan/232) |
| Perak | Sultan | #327 Raja Ariffin | [#233](https://mywarisan.kadmehq.com/sultan/233) |
| Perak | Sultan | #328 Sultan Mahmud | [#238](https://mywarisan.kadmehq.com/sultan/238) |
| Perlis | Sultan | #260 Raja Syed Hussein Jamalullail | [#347](https://mywarisan.kadmehq.com/sultan/347) |
| Kedah | Sultan | #314 Tunku Ahmad Tajuddin Halim Shah ibni al-Marhum Sultan Abdull | [#200](https://mywarisan.kadmehq.com/sultan/200) |
| Kedah | Sultan | #315 Tunku Zainal Rashid ibni al-Marhum Sultan Ahmad Tajuddin Hal | [#201](https://mywarisan.kadmehq.com/sultan/201) |
| Pulau Pinang | Sultan | #323 Sultan Muhammad Jiwa Zainal Adilin Mu'adzam Shah II | [#321](https://mywarisan.kadmehq.com/sultan/321) |

### Negeri dibetulkan

- [Abu Abdullah Hussin bin Muhammad Nasir](https://mywarisan.kadmehq.com/ulama/257): Kedah → **Pulau Pinang**
- [Syeikh Muhammad Taib](https://mywarisan.kadmehq.com/ulama/258): Kedah → **Pulau Pinang**
- [Syeikh Haji Wan Ishak bin Abdul Kadir](https://mywarisan.kadmehq.com/ulama/259): Kedah → **Pulau Pinang**
- [Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar](https://mywarisan.kadmehq.com/ulama/260): Kedah → **Pulau Pinang**
- [Tuan Guru Haji Ahmad Tua](https://mywarisan.kadmehq.com/ulama/261): Kedah → **Pulau Pinang**

### Manuskrip dipautkan semula mengikut dokumen

- [Ta'lim al-Lughat al-'Arabiyyah](https://mywarisan.kadmehq.com/manuskrip/250) (Johor): ulama #240 → #197
- [Kitab Tarjamah Al-‘Alâmat Al-‘Allâmat](https://mywarisan.kadmehq.com/manuskrip/307) (Selangor): ulama #251 → #203
- [Kitab Intisari Taksir Juzuk Amma](https://mywarisan.kadmehq.com/manuskrip/317) (Perlis): ulama #273 → #176
- [Sejarah Al-Anbiya](https://mywarisan.kadmehq.com/manuskrip/318) (Perlis): ulama #273 → #176
- [Pedoman Ibadat Rasulullah](https://mywarisan.kadmehq.com/manuskrip/319) (Perlis): ulama #273 → #176
- [Risalatut Tauhid](https://mywarisan.kadmehq.com/manuskrip/326) (Sabah): ulama #279 → #129
- [Risalatus Shalah](https://mywarisan.kadmehq.com/manuskrip/327) (Sabah): ulama #279 → #129
- [Peranan Datuk Haji Abdul Kadir Hassan dalam Pemurnian Akidah Umat Isla](https://mywarisan.kadmehq.com/manuskrip/328) (Sarawak): ulama #286 → #228

### Rekod ditambah (ada dalam dokumen, tiada di live)

- Kelantan · Manuskrip: Tuhfatu Sibyan Fi Tajwid al-Quran
- Kelantan · Manuskrip: al-Durratul Muntakhab Fi Riwayat Syu'bah
- Kelantan · Manuskrip: Dua Risalah Pada Ilmu Qiraat (Atau dikenali sbg: Inilah Risalah Riwayat Warsy Al-Misri Dan
- Kelantan · Manuskrip: Al-Durar Al-Wafirat Bi Halli Alfaz Al-Raudhat Fi Qiraati Al-Imam Hamzah Al-Zayyati
- Kelantan · Manuskrip: Tuhfatul Al-Sibyan Fi Tajwid Al-Quran
- Kelantan · Manuskrip: Al-Durrah al-Muntakhabah Fi Riwayat Syu’bah
- Kelantan · Manuskrip: Penulisan Tafsir al-Quran di Kelantan Selepas Merdeka (Disertasi Sarjana / Master)
- Kelantan · Manuskrip: Tafsir Al-Quran Nik Abdul Aziz Nik Mat (Koleksi Berjilid, cth: Surah Al-Fatihah, Surah Hud
- Kelantan · Manuskrip: Kitab Miftah al-Jannah (Kunci Syurga)
- Kelantan · Manuskrip: Syarahan Al-Yawaqit wal-Jawahir
- Kelantan · Manuskrip: Koleksi Fatwa Penambang (Fatwa-Fatwa Mufti Kelantan)
- Kelantan · Manuskrip: Tafsir Surah al-Fatihah dan Juzuk Amma (Nota Tafsir)
- Kelantan · Manuskrip: Suluhan Darul Naim Bagi Penuntut Bacaan Nafi’ Bin Abi Na’im
- Kelantan · Manuskrip: Persediaan Bagi Sekalian Mukallaf
- Kelantan · Manuskrip: Risalah Doa-doa (juga dikenali sebagai Ini Risalah Wirid Dan Doa)
- Pulau Pinang · Sultan: Sultan Ahmad Tajuddin Mukarram Shah ibni Sultan Zainal Rashid Mu'adzam Shah I Sultan Kedah
- Perak · Manuskrip: Kasyful Asrar
- Perak · Manuskrip: Catatan pengajian lisan di majlis taklim

### Rekod dipadam (tiada dalam dokumen)

| Negeri | Jenis | Rekod |
|---|---|---|
| Johor | Manuskrip | #289 Tuan Guru Haji Mohd Lazim |
| Kelantan | Manuskrip | #224 Tasawuf / Rahsia Asma' |
| Kelantan | Manuskrip | #226 Amalan Hikmah |
| Kelantan | Manuskrip | #228 Sejarah / Geografi Islam |
| Kelantan | Manuskrip | #230 Sejarah Islam / Dakwah |
| Kelantan | Manuskrip | #232 Sejarah / Panduan Ibadah Haji |
| Kelantan | Manuskrip | #234 Jawi Nusantara. (2014). Syeikh Muhammad Salleh al-Kalantani. Jawi Nusa |
| Negeri Sembilan | Manuskrip | #299 Silsilah Thariqah An-Naqsyabandiyah |
| Perak | Manuskrip | #316  |
| Pulau Pinang | Manuskrip | #287 Karya Haji Wan Ishak (musnah dalam kebakaran) |
| Pulau Pinang | Manuskrip | #288 intelektualisme Islam di Pulau Pinang dan wilayah utara: Analisis biog |
| Pulau Pinang | Manuskrip | #313 Terbitan Haji Abdullah Nordin Ar-Rawi: Fath al-Mubin, Bisyaratul ‘Amil |
| Selangor | Manuskrip | #309 Aqidatul Iman |
| Terengganu | Manuskrip | #1 Judul Kitab/Manuskrip |
| Terengganu | Manuskrip | #2 Himpunan 41 Risalah |
| Terengganu | Manuskrip | #3 Kitab Zammud Dunia |
| Terengganu | Manuskrip | #4 Kitab berkaitan martabat tujuh dan simbolisme tasawuf |
| Terengganu | Manuskrip | #5 Kanz al-‘Ula |
| Terengganu | Manuskrip | #6 Nazam |
| Terengganu | Manuskrip | #7 Akidah Islam |
| Terengganu | Manuskrip | #8 Al-Durrah al-Fakbirah |
| Terengganu | Manuskrip | #10 Terjemahan Syahadah |
| Terengganu | Manuskrip | #11 Tahliyatu al-Unildan |
| Terengganu | Manuskrip | #14 Al-Fawaid Fi al-Salah wa ‘Awaid wa Fath al-Malik al-Majid |
| Terengganu | Manuskrip | #15 Fatwa pengharaman rokok |
| Terengganu | Manuskrip | #16 Kelebihan keluarga Nabi |
| Terengganu | Manuskrip | #17 Terjemahan & huraian Ratib al-Hadad |
| Terengganu | Manuskrip | #18 Panduan hukum nikah |
| Terengganu | Manuskrip | #19 Kompilasi wirid dan doa harian |
| Terengganu | Manuskrip | #20 Banyak karya terjemahan dan penulisan dalam bahasa Arab |
| Terengganu | Manuskrip | #22 Kitab tasawuf terbesar & terawal Melayu |
| Terengganu | Manuskrip | #23 Fiqah (Panduan solat Jumaat) |
| Terengganu | Manuskrip | #24 Kayfiyat al-Niyyat |
| Terengganu | Manuskrip | #25 Berasaskan Ihya Ulumiddin |
| Terengganu | Manuskrip | #26 Usuluddin & Fiqah |
| Terengganu | Manuskrip | #194 Tempat Minum Air yang Bersih pada Menyatakan Isyarat Tasawuf |
| Terengganu | Manuskrip | #197 Sifat Nabi Muhammad |
| Terengganu | Manuskrip | #198 Jawahir al-Saniyyah |
| Terengganu | Manuskrip | #200 Uqud al-Durratayn |
| Terengganu | Manuskrip | #202 Masalah Fiqh |
| Terengganu | Manuskrip | #203 Hukum Sembahyang |
| Terengganu | Manuskrip | #204 Tanbih al-Ghafilin |
| Terengganu | Manuskrip | #205 Targhib al-‘Ibad Fi Qiraah Ratib al-Hadad |
| Terengganu | Manuskrip | #206 Husul el-Ngjah fi Ahkam al-Nikah |
| Terengganu | Manuskrip | #209 Risalah Naql |
| Johor | Sultan | #191 Sultan Alauddin Riayat Shah |
| Kedah | Sultan | #383 Sultan Mudzaffar Shah I |
| Kedah | Sultan | #384 Sultan Mu'adzam Shah |
| Kedah | Sultan | #385 Sultan Muhammad Shah |
| Kedah | Sultan | #386 Sultan Muzzil Shah |
| Kedah | Sultan | #387 Sultan Mahmud Shah I |
| Kedah | Sultan | #388 Sultan Ibrahim Shah |
| Kedah | Sultan | #389 Sultan Sulaiman Shah I |
| Kedah | Sultan | #390 Sultan Ataullah Muhammad Shah I |
| Kedah | Sultan | #391 Sultan Muhammad Jiwa Zainal Adilin Mu'adzam Shah I |
| Kedah | Sultan | #392 Sultan Mahmud Shah II |
| Kedah | Sultan | #393 Sultan Mudzaffar Shah III |
| Kedah | Sultan | #394 Sultan Sulaiman Shah II |
| Kedah | Sultan | #395 Sultan Rijaluddin Muhammad Shah |
| Kedah | Sultan | #396 Sultan Muhyiddin Mansur Shah |
| Kedah | Sultan | #397 Sultan Dziaddin Mukarram Shah I |
| Kedah | Sultan | #398 Sultan Ataullah Muhammad Shah II |
| Kedah | Sultan | #399 Sultan Abdullah Mu'adzam Shah |
| Kedah | Sultan | #400 Sultan Ahmad Tajuddin Halim Shah I |
| Kedah | Sultan | #401 Sultan Sallehuddin |
| Perak | Sultan | #236 Sultan Mansur Shah II |
| Perlis | Sultan | #259 Tuan Syed Harun Jamalullail |
| Negeri Sembilan | Ulama | #100 Mufti Pertama Negeri Sembilan (1950-1964) |
| Negeri Sembilan | Ulama | #102 Dato’ Haji Abdullah bin Haji Sijang |
| Negeri Sembilan | Ulama | #103 Tuan Haji Maarof bin Yaakob |
| Negeri Sembilan | Ulama | #198 Dato' Haji Mohd Murtadza bin Syeikh Haji Ahmad |
| Negeri Sembilan | Ulama | #200 Tuan Guru Dr. Haji Jahid bin Haji Sidek al-Khalidi |
| Negeri Sembilan | Ulama | #201 Dato' Haji Mohd Yusof bin Haji Ahmad |
| Pulau Pinang | Ulama | #266 Nama belum disahkan |
| Sarawak | Ulama | #286 Kipli Hj. Yassin |
| Selangor | Ulama | #156 Nama belum disahkan |
| Selangor | Ulama | #251 Nama belum disahkan |
