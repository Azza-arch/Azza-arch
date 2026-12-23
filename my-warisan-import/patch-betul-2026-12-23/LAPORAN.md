# Semakan live lawan Google Doc (sumber utama) dan aimanasyraf.com/warisan

Semua 282 halaman live dibanding dengan setiap jadual dalam Google Doc. Rekod dipadankan ikut **isi**, bukan nama.
Laman aimanasyraf.com/warisan (208 rekod) dijadikan rujukan kedua sahaja, kerana:
- ia ada rekod yang **tiada langsung dalam Google Doc sekarang** (contoh: Dato' Haji Mohd Murtadza, Tuan Guru Dr. Haji Jahid, Dato' Haji Mohd Yusof bin Haji Ahmad di N9);
- banyak rekodnya **tersilap padan**: nama satu tokoh, tetapi isi tokoh lain. Contohnya "Raja Hitam" berisi data Tuanku Muhriz, "Mohd Lazim" berisi data Muhammad Yassin, dan "Sultan Muhammad I" berisi data Sultan Muhammad II.

## 1. Rekod live yang ada dalam doc (ulama + sultan)
- **1,217 medan sama dengan doc**, 103 berbeza.
- Kebanyakan beza itu disengajakan: tajuk sultan guna nama pemerintahan (doc "Nama Penuh" ialah nama asal, contohnya "Raja Kasim" = Sultan Muzaffar Syah), dan rujukan / "Sumber:" disorok.

## 2. Kesilapan sebenar yang dibetulkan sekarang
| Masalah | Rekod | Pembetulan |
|---|---|---|
| Medan Sumbangan berisi nama sultan (doc: "Tiada maklumat") | Perak #232 #234 #235 #237, Selangor #268 #305 #307 #308 | `patch-sumbangan-nama.sql` |
| Ayat terpotong di depan ("dalam sumber.") dan senarai terpecah jadi serpihan | Ulama #217 #212, Sultan Kedah #201, Pahang #419, PP #321 | kod v10: baris huruf kecil disambung ke baris atas |
| Tahun pada kad senarai sultan | semua kad sultan | kod v10: baris tahun disorok terus (masih ada di halaman profil) |

## 3. Perlu keputusan: rekod live yang isinya TIADA dalam doc
| Kumpulan | Live | Doc | Isi live sekarang |
|---|---|---|---|
| Sultan Perak (Ke-12, 16, 17, 18, 19, 20, 21, 23, 24, 25, 27, 28, 31, 32) | 14 profil berisi | "Semua medan: Tiada maklumat" (beberapa ada Lokasi Makam / Gelaran sahaja) | data import lama |
| Sultan Kelantan (14) | 14 profil berisi | hanya senarai nama + nota "Penulisan setiap sultan belum ditemui" | data import lama |
| Sultan Pahang | 30 | 6 | 24 rekod lama tiada dalam doc; 6 yang ada belum diselaraskan |
| Ulama Pahang | 6 | 5 | #273 Syeikh Abu Bakar As-Shaari tiada dalam doc |
| Sultan N9 #406 | pendua bercampur (Raja Radin + Tuanku Muhammad) | — | cadangan: sorok |
| Manuskrip Kelantan #337, #338 | pendua #341, #342 | — | cadangan: sorok |
| Manuskrip tertinggal | Selangor 5, Pulau Pinang 2 set, Perak 3 jadual | ada dalam doc sebagai senarai judul | belum diimport |
