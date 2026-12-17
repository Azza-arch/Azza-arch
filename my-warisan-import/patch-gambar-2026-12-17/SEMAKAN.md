# Patch gambar My Warisan: 17 Disember 2026

Patch ini menambah ke laman live gambar yang ada dalam [Google Doc MyWarisan](https://docs.google.com/document/d/1fplDy2QTnJl0wVDh5Rm2sZ1e7fw-EFf9zFdr1yBETaw/edit) tetapi belum dipaparkan. Senarai rekod live dan gambarnya diambil daripada laman live pada 17 Dis 2026. Setiap gambar dibandingkan dengan gambar yang sudah dipaparkan, jadi gambar yang sama tidak dimasukkan dua kali.

## Hasil

- **72 gambar** ditambah kepada **45 rekod**.
- 25 rekod yang dahulunya tiada gambar langsung mendapat gambar utama (dan galeri jika ada lebih satu).
- 19 rekod yang sudah ada gambar utama mendapat gambar tambahan dalam galeri. Gambar utama yang sedia ada tidak diubah.
- 1 manuskrip baharu, **Risalah Kayfiyyah al-Niyyah** (Tok Pulau Manis, Terengganu), dimasukkan bersama 2 gambarnya. Ia ada dalam dokumen tetapi belum ada di live.
- 18 rekod lain sudah memaparkan semua gambar daripada dokumen, jadi tidak disentuh.
- Rekod yang tiada gambar dalam dokumen tidak disentuh.

## Cara pasang di Hostinger

1. **Backup dulu.** Buka hPanel, kemudian Databases, kemudian phpMyAdmin. Pilih database, tab Export, Quick, SQL. Simpan fail ni.
2. **Upload gambar.** Buka File Manager, pergi ke folder projek Laravel, kemudian `storage/app/public/`. Upload `gambar.zip` dan klik Extract di situ. Ia menambah fail baharu (nama berakhir `-docN.webp`) ke folder `ulama/`, `sultan/` dan `manuskrip/` sedia ada. Tiada fail lama ditimpa.
3. **Import patch.** Dalam phpMyAdmin, tab Import, pilih `patch-gambar.sql`, kemudian Go. Patch berjalan dalam satu transaksi: kalau ada ralat, tiada apa yang berubah.
4. **Semak.** Buka beberapa profil dalam senarai di bawah, contohnya [Haji Uthman bin Haji Senik](https://mywarisan.kadmehq.com/ulama/229) (Pahang) dan [Syeikh Abdul Kadir Bukit Bayas](https://mywarisan.kadmehq.com/ulama/62) (Terengganu), dan pastikan gambar keluar.

Patch ni selamat diimport lebih sekali. Gambar galeri ditambah di hujung senarai yang sedia ada, dan tidak ditambah lagi kalau sudah ada. Untuk patah balik, import fail backup dari langkah 1.

Diuji dua kali pada salinan database: galeri sedia ada kekal, gambar tidak berganda, dan manuskrip baharu dimasukkan sekali sahaja.

## Perlu tahu

- **Sultan Ahmad Tajuddin Mukarram Shah (1854–1879)**: dokumen meletakkannya di bawah Pulau Pinang dengan 6 gambar. Di live, sultan yang sama ialah [#316](https://mywarisan.kadmehq.com/sultan/316) di Kedah, yang tiada gambar langsung, jadi gambar dipasang di situ.
- **Johor**: padanan dua sultan pertama dalam dokumen disemak sendiri: rekod "Wan Abu Bakar" ialah [#403](https://mywarisan.kadmehq.com/sultan/403) dan "Sultan Ibrahim Iskandar" ialah [#193](https://mywarisan.kadmehq.com/sultan/193).

## Senarai penuh ikut negeri

### Terengganu

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Manuskrip | [Hikam Melayu](https://mywarisan.kadmehq.com/manuskrip/21) | 1 | 0 | 1 |
| Manuskrip | [Kitab Kifayah](https://mywarisan.kadmehq.com/manuskrip/212) | 2 | 0 | 2 |
| Manuskrip | [Ma'arij al-Lahfan Lil Taraqqi Ila Haqaiq Al Irfan](https://mywarisan.kadmehq.com/manuskrip/331) | 2 | 1 | 1 |
| Manuskrip | [Mir’āt al-Mu’minīn wa Tazkirah li al-Ghāfilīn](https://mywarisan.kadmehq.com/manuskrip/330) | 2 | 1 | 1 |
| Manuskrip | Risalah Kayfiyyah al-Niyyah (rekod baharu) | 2 | 0 | 2 |
| Sultan | [KDYMM Al-Wathiqu Billah Tuanku Mizan Zainal Abidin Ibni Al-Marhum Sult](https://mywarisan.kadmehq.com/sultan/304) | 1 | 0 | 1 |
| Ulama | [Haji Wan Abdullah bin Haji Wan Mohammad Amin](https://mywarisan.kadmehq.com/ulama/63) | 1 | 1 | 1 |
| Ulama | [Syed Muhammad bin Zainal Abidin al-Idrus](https://mywarisan.kadmehq.com/ulama/64) | 1 | 1 | 1 |
| Ulama | [Syeikh Abdul Malik bin Abdullah](https://mywarisan.kadmehq.com/ulama/66) | 1 | 1 | 1 |
| Ulama | [Wan Abdul Kadir bin Wan Abdul Rahim (dikenali sebagai Syeikh Abdul Kad](https://mywarisan.kadmehq.com/ulama/62) | 2 | 1 | 1 |

### Johor

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Manuskrip | [Bughyat al-Ani fi Hurufil Ma'ani](https://mywarisan.kadmehq.com/manuskrip/249) | 1 | 0 | 1 |
| Sultan | [Sultan Abu Bakar Ibn Daeng Ibrahim](https://mywarisan.kadmehq.com/sultan/403) | 5 | 4 | 1 |
| Sultan | [Sultan Ibrahim ibni Almarhum Sultan Abu Bakar](https://mywarisan.kadmehq.com/sultan/193) | 2 | 1 | 1 |
| Sultan | [Sultan Iskandar ibni Sultan Ismail](https://mywarisan.kadmehq.com/sultan/404) | 1 | 1 | 1 |
| Ulama | [Tuan Guru Haji Abu Bakar al-Muari](https://mywarisan.kadmehq.com/ulama/240) | 13 | 13 | 1 |

### Negeri Sembilan

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Sultan | [Tuanku Muhriz ibni Almarhum Tuanku Munawir](https://mywarisan.kadmehq.com/sultan/229) | 1 | 0 | 1 |

### Selangor

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Sultan | [Sultan Abdul Samad Ibni Tengku Abdullah](https://mywarisan.kadmehq.com/sultan/270) | 1 | 0 | 1 |

### Pahang

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Sultan | [Sultan Abdullah Al-Mu'tassim Billah Shah](https://mywarisan.kadmehq.com/sultan/379) | 1 | 0 | 1 |
| Sultan | [Sultan Abdullah Ri'ayatuddin Al-Mustafa Billah Shah](https://mywarisan.kadmehq.com/sultan/382) | 3 | 0 | 3 |
| Sultan | [Sultan Ahmad Al-Mu'adzam Shah](https://mywarisan.kadmehq.com/sultan/419) | 2 | 0 | 2 |
| Sultan | [Sultan Haji Ahmad Shah Al-Musta'in Billah](https://mywarisan.kadmehq.com/sultan/422) | 2 | 0 | 2 |
| Sultan | [Sultan Mahmud Ibni Almarhum Sultan Ahmad](https://mywarisan.kadmehq.com/sultan/420) | 2 | 0 | 2 |
| Sultan | [Sultan Sir Abu Bakar Ri'ayatuddin Al-Mu'azzam Shah](https://mywarisan.kadmehq.com/sultan/421) | 2 | 0 | 2 |
| Ulama | [Haji Ishak bin Muhammad Arif](https://mywarisan.kadmehq.com/ulama/209) | 2 | 0 | 2 |
| Ulama | [Haji Uthman bin Haji Senik](https://mywarisan.kadmehq.com/ulama/229) | 2 | 0 | 2 |
| Ulama | [Kadi Ibrahim bin Hurairah](https://mywarisan.kadmehq.com/ulama/255) | 2 | 0 | 2 |
| Ulama | [Tuan Muhammad bin Shihabuddin bin Zainal Abidin](https://mywarisan.kadmehq.com/ulama/208) | 2 | 0 | 2 |
| Ulama | [Tuk Shihabuddin bin Zainal Abidin](https://mywarisan.kadmehq.com/ulama/230) | 2 | 0 | 2 |

### Kedah

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Ulama | [Haji Muhammad Said Yan](https://mywarisan.kadmehq.com/ulama/106) | 4 | 1 | 3 |
| Ulama | [Haji Muhammad Salleh bin Haji Hashim](https://mywarisan.kadmehq.com/ulama/109) | 2 | 1 | 1 |
| Ulama | [Haji Wan Ibrahim bin Wan Abdul Kadir](https://mywarisan.kadmehq.com/ulama/108) | 2 | 0 | 2 |
| Ulama | [Syeikh Ismail bin Haji Muhammad Salleh](https://mywarisan.kadmehq.com/ulama/113) | 2 | 2 | 1 |

### Pulau Pinang

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Sultan | [Paduka Sri Sultan Ahmad Tajuddin Mukarram Shah ibni Almarhum Sultan Za](https://mywarisan.kadmehq.com/sultan/316) | 6 | 0 | 6 |
| Ulama | [Abu Abdullah Hussin bin Muhammad Nasir](https://mywarisan.kadmehq.com/ulama/257) | 3 | 0 | 3 |
| Ulama | [Syeikh Haji Wan Ishak bin Abdul Kadir](https://mywarisan.kadmehq.com/ulama/259) | 2 | 0 | 2 |
| Ulama | [Syeikh Muhammad Taib](https://mywarisan.kadmehq.com/ulama/258) | 1 | 1 | 1 |
| Ulama | [Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar](https://mywarisan.kadmehq.com/ulama/260) | 1 | 0 | 1 |

### Perlis

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Ulama | [Abu Bakar bin Shaari](https://mywarisan.kadmehq.com/ulama/176) | 3 | 0 | 3 |
| Ulama | [Datuk Muhamad Arshad bin Muhamad Yunus](https://mywarisan.kadmehq.com/ulama/177) | 2 | 1 | 1 |
| Ulama | [Ismail bin Mahmud](https://mywarisan.kadmehq.com/ulama/174) | 1 | 0 | 1 |
| Ulama | [Tuan Guru Haji Adnan bin Abdullah](https://mywarisan.kadmehq.com/ulama/173) | 1 | 0 | 1 |

### Sabah

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Ulama | [Datuk Haji Ismail Abbas](https://mywarisan.kadmehq.com/ulama/281) | 2 | 1 | 2 |
| Ulama | [Tuan Guru Lebai Said al-Sabahi](https://mywarisan.kadmehq.com/ulama/280) | 2 | 1 | 1 |

### Sarawak

| Jenis | Rekod live | Gambar dalam dokumen | Di live sebelum | Ditambah |
|---|---|---:|---:|---:|
| Ulama | [Datuk Hakim Imam Abang Haji Morshidi](https://mywarisan.kadmehq.com/ulama/284) | 1 | 1 | 1 |
| Ulama | [Haji Abdul Kadir Hassan](https://mywarisan.kadmehq.com/ulama/228) | 2 | 1 | 1 |

