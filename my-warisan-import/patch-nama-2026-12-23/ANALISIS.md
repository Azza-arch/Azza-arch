# Analisis Google Doc lawan laman live — 23/12/2026

Sumber: Google Doc MyWarisan (dibaca 23/12/2026, semua tab) dan semua 288 halaman live (76 ulama, 138 kesultanan, 74 manuskrip). Setiap rekod doc dipadankan dengan rekod live, kemudian disemak secara manual.

## 1. Kenapa Melaka ada 7 ulama, doc cuma 5?

Tab **Ulama Mlk** dalam doc memang ada 5 ulama, dan kelima-limanya ada di live. Dua lagi di live ialah:

| Live | Kenapa ada |
|---|---|
| [#276 Syeikh Abdul Lathif Tambi bin Haji Tambi](https://mywarisan.kadmehq.com/ulama/276) | Pengarang 3 manuskrip Melaka. Dalam doc, dia hanya ada dalam tab **Manuskrip Mlk** ("1. Karya Syeikh Abdul Lathif Tambi"), bukan dalam tab Ulama. |
| [#278 Syed Sheikh bin Ahmad al-Hadi](https://mywarisan.kadmehq.com/ulama/278) | Sama: pengarang 3 manuskrip Melaka ("2. Karya Syed Sheikh bin Ahmad al-Hadi"). |

Profil ini dikekalkan sebelum ini supaya nama pengarang pada halaman manuskrip boleh diklik. Masalah yang sama berlaku di negeri lain:

| Negeri | Ulama doc / live | Lebih di live | Sebab |
|---|---|---|---|
| Melaka | 5 / 7 | #276, #278 | pengarang manuskrip, tiada dalam tab Ulama |
| Negeri Sembilan | 2 / 5 | #99 Tuan Haji Ahmad bin Mohd Said, #199 Tuan Guru Haji Ibrahim bin Mohd Dahan, #202 Syeikh Haji Ahmad bin Syeikh Haji Muhammad Said | pengarang manuskrip N9 |
| Perak | 6 / 7 | #269 "Nama belum disahkan" | profil kosong untuk pengarang manuskrip, nama pun tiada |
| Pahang | 5 / 6 | #273 Syeikh Abu Bakar As-Shaari | data lama (Pahang belum dikemas kini) |

Nota N9: tab Ulama Ng9 ada 3 jadual, tetapi 2 daripadanya orang yang sama (Syeikh Muhammad Said Linggi, ditulis dua kali dengan format berbeza). Jadi doc sebenarnya ada 2 ulama, dan kedua-duanya ada di live (#243, #105).

Negeri lain: bilangan ulama sama dengan doc, dan tiada ulama doc yang tertinggal.

## 2. Kenapa tak guna nama sebenar?

Dua sebab:
1. Patch sebelum ini (18/12) sengaja **tidak mengubah nama rekod**. Nama di live masih nama dari import lama.
2. Bila nama dalam database tak sesuai dijadikan tajuk, laman guna **Nama Gelaran** sebagai tajuk. Sebab itu #246 keluar sebagai "Makhdum" dan #247 sebagai "Ulama Tasawuf dan Guru Sufi".

`patch-nama-ulama.sql` dalam folder ini menetapkan nama setiap ulama kepada **Nama Penuh dalam doc** (rujukan dalam kurungan dibuang). Nama Gelaran tidak disentuh, dan masih dipaparkan di bawah nama. Pahang tidak disentuh. Patch ini dah diuji pada database simulasi: 23 rekod berubah.

| Negeri | Rekod | Nama di live sekarang | Nama baharu (Nama Penuh doc) |
|---|---|---|---|
| Melaka | [#246](https://mywarisan.kadmehq.com/ulama/246) | Makhdum | **Sayyid Abdul Aziz atau Makhdum Saiyid Abdul Aziz** |
| Melaka | [#247](https://mywarisan.kadmehq.com/ulama/247) | Ulama Tasawuf dan Guru Sufi | **Maulana Abu Bakar** |
| Johor | [#241](https://mywarisan.kadmehq.com/ulama/241) | Kiai Haji Ahmad Shah | **Ahmad Shah bin Abdul Jabar** |
| Johor | [#240](https://mywarisan.kadmehq.com/ulama/240) | Tuan Guru Haji Abu Bakar al-Muari | **Haji Abu Bakar bin Haji Hasan al-Muari** |
| Kedah | [#106](https://mywarisan.kadmehq.com/ulama/106) | Haji Muhammad Said Yan | **Muhammad Said bin Penghulu Muhammad Taib** |
| Pulau Pinang | [#258](https://mywarisan.kadmehq.com/ulama/258) | Syeikh Muhammad Taib | **Syeikh Muhammad Taib bin Haji Mas‘ud** |
| Pulau Pinang | [#261](https://mywarisan.kadmehq.com/ulama/261) | Tuan Guru Haji Ahmad Tua | **Tuan Guru Haji Ahmad bin Haji Yasin** |
| Pulau Pinang | [#264](https://mywarisan.kadmehq.com/ulama/264) | Sheikh Zakaria | **Sheikh Zakaria bin Sheikh Omar Basheer** |
| Pulau Pinang | [#259](https://mywarisan.kadmehq.com/ulama/259) | Syeikh Haji Wan Ishak bin Abdul Kadir | **Haji Wan Ishak bin Abdul Kadir** |
| Pulau Pinang | [#260](https://mywarisan.kadmehq.com/ulama/260) | Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar | **Salleh bin Musa** |
| Sabah | [#280](https://mywarisan.kadmehq.com/ulama/280) | Tuan Guru Lebai Said al-Sabahi | **Tuan Guru Haji Muhammad Said @ Dungur bin Abdullah @ Galabi bin Sadangka bin Kunjungan** |
| Sabah | [#129](https://mywarisan.kadmehq.com/ulama/129) | Tuan Guru Imam Haji Muhammad Suhaili | **Tuan Guru Haji Muhammad Suhaili bin Haji Yaakub** |
| Sarawak | [#284](https://mywarisan.kadmehq.com/ulama/284) | Datuk Hakim Imam Abang Haji Morshidi | **Abang Haji Morshidi bin Abang Haji Narudin (Nuruddin) bin Datuk Bandar Haji Bolhasan** |
| Sarawak | [#132](https://mywarisan.kadmehq.com/ulama/132) | Syeikh Othman Sarawak | **Othman bin Abdul Wahab bin Ahmad bin Abdullah bin Patinggi Amir bin Datu Akbar** |
| Selangor | [#250](https://mywarisan.kadmehq.com/ulama/250) | Abdul Ghani al-Mandaili al-Khalidi | **Syekh Haji Abdul Ghani al-Khalidi al-Mandaili al-Kamfari** |
| Perlis | [#177](https://mywarisan.kadmehq.com/ulama/177) | Datuk Muhamad Arshad bin Muhamad Yunus | **Muhamad Arshad bin Muhamad Yunus** |
| Perlis | [#175](https://mywarisan.kadmehq.com/ulama/175) | Syeikh Mahmud bin Haji Mohd Saman | **Syeikh Mahmud bin Haji Muhammad Saman** |
| Terengganu | [#64](https://mywarisan.kadmehq.com/ulama/64) | Syed Muhammad bin Zainal Abidin al-Idrus | **Sayiyd Muhammad bin Zayn al-Abidin al-Aydarus** |
| Terengganu | [#63](https://mywarisan.kadmehq.com/ulama/63) | Haji Wan Abdullah bin Haji Wan Mohammad Amin | **Wan Abdullah bin Haji Wan Mohammad Amin** |
| Terengganu | [#62](https://mywarisan.kadmehq.com/ulama/62) | Wan Abdul Kadir bin Wan Abdul Rahim (dikenali sebagai Syeikh Abdul Kadir…) | **Wan Abdul Kadir bin Wan Abdul Rahim** |
| Negeri Sembilan | [#243](https://mywarisan.kadmehq.com/ulama/243) | Allahyarham Syeikh Haji Muhammad Said bin Haji Muhammad Jamaluddin | **Syeikh Haji Muhammad Said bin Haji Jamaluddin** |
| Kelantan | [#235](https://mywarisan.kadmehq.com/ulama/235) | Tuan Guru Nik Abdul Aziz Nik Mat | **Tuan Guru Nik Abdul Aziz bin Nik Mat** |
| Kelantan | [#237](https://mywarisan.kadmehq.com/ulama/237) | Tuan Guru Dato’ Haji Muhammad Nor Penambang | **Tuan Guru Dato’ Haji Muhammad Nor bin Dato’ Haji Ibrahim Penambang** |
Nota: dalam doc sendiri, Nama Penuh #240 terpotong ("…bin Dato’ Sijo Bukit Moh"). Jadi patch guna bahagian yang lengkap sahaja, "Haji Abu Bakar bin Haji Hasan al-Muari". Sila lengkapkan dalam doc.

**Kesultanan:** nama di live ialah nama pemerintahan (contoh: "Sultan Muzaffar Syah"), manakala "Nama Penuh" dalam doc ialah nama asal sebelum menaiki takhta ("Raja Kasim"). Nama pemerintahan lebih tepat dijadikan tajuk, jadi tidak diubah. Nama asal sudah dipaparkan dalam baris Nama Penuh pada halaman.

## 3. Kesultanan: lebih / tertinggal

| Negeri | Doc / live | Dapatan |
|---|---|---|
| Negeri Sembilan | 9 / 10 | Rekod [#406 "Almarhum Tuanku Muhamad"](https://mywarisan.kadmehq.com/sultan/406) ialah **pendua bercampur**. Gelaran, tempoh (1824–1850) dan susur galurnya ialah Raja Radin (YDP Besar IV), yang sudah ada sebagai #405. Medan Sumbangan pula ialah sumbangan Tuanku Muhammad, yang sudah ada sebagai #227. Doc pun ada jadual Raja Radin dua kali. **Cadangan: padam #406.** |
| Perak | 29 / 28 | **Sultan Mansur Shah II (Sultan Perak Ketujuh) tiada di live.** Profilnya dalam doc semuanya "Tiada maklumat", jadi tidak diimport. Perlu isi doc dahulu. |
| Kelantan | 14 / 14 | Lengkap. Senarai doc tulis "Long Muhammad bin Long Yunus" dua kali (no. 3 dan 4). Live #205 Long Jenal @ Long Zainal ialah pemerintah ke-4 yang betul. "Sultan Muhammad V" dalam doc = live #215 Tengku Muhammad Faris Petra. 9 jadual profil sultan Kelantan dalam doc masih kosong (templat). |
| Pahang | 6 / 30 | 24 rekod lama. Menunggu kemas kini doc (ikut arahan). |
| Negeri lain | sama | — |

## 4. Manuskrip: lebih / tertinggal

| Negeri | Doc / live | Dapatan |
|---|---|---|
| Kelantan | 22 / 24 | 2 rekod nampak pendua di live (judul hampir sama): [#337 Tuhfatu Sibyan Fi Tajwid al-Quran](https://mywarisan.kadmehq.com/manuskrip/337) = #341, [#338 al-Durratul Muntakhab Fi Riwayat Syu'bah](https://mywarisan.kadmehq.com/manuskrip/338) = #342. **Cadangan: padam salah satu dari setiap pasangan.** |
| Selangor | 8 / 3 | **Tertinggal 5:** Aqidatul Iman (Syeikh Abdul Ghani al-Mandaili), serta 4 karya Syeikh Ahmad al-Fathani dalam jadual senarai: Al-Bahjatul Mubtadin wa Farhatul Mujtadin, 'Unwanul Falah wa 'Unfuwanul Salah, Jumanah at-Tauhid dan Hadiqatul Azhar war Rayahin. 4 karya Kiyai Haji Tengku Muhammad pula digabung jadi satu rekod (#310). |
| Pulau Pinang | 6 / 2 | Tertinggal: karya Haji Abdullah Nordin Ar-Rawi (Fath al-Mubin, Bisyaratul 'Amilin, Kasyfu al-Ghaybiyyat, Luqthah al-'Ajlan) dan karya Tuan Guru Haji Yusof Rawa (Tafsir al-Rawi dan lain-lain). Dua jadual lain memang tiada judul ("manuskrip batu" Tengku Syed Hussain; karya Haji Wan Ishak musnah). |
| Perak | 7 / 4 | Tertinggal: Undang-Undang 99 Perak (Sayid Hussain al-Faradz), karya Syeikh Idris al-Marbawi (Tafsir 30 Juzuk, Aghmadhus Sail, Bahr al-Mazi…) dan dokumen Syeikh Abu Bakar al-Baqir. Jadual Kasyful Asrar dan Catatan Usman Perak mengandungi beberapa judul, tetapi setiap satu diimport sebagai satu rekod sahaja. |
| Sabah | 4 / 2 | 2 jadual doc tiada judul ("Tiada judul tunggal…", "Tiada maklumat"), jadi memang tidak diimport. |
| Negeri lain | sama | — |

Manuskrip yang tertinggal itu ditulis dalam doc sebagai **senarai beberapa judul dalam satu jadual**, bukan satu jadual untuk setiap manuskrip. Sebab itu importer tak kenal pasti. Perlu keputusan sama ada setiap judul dijadikan rekod sendiri.
