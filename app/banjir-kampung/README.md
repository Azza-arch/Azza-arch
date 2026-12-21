# Banjir Kampung: reka bentuk peta

Prototaip **peta sahaja** untuk game co-op Banjir Kampung: pasukan penyelamat selamatkan orang
kampung, haiwan dan barang sebelum air naik. Belum ada misi. Fail ini untuk rasa peta, laluan dan
tahap banjir.

Buka `index.html` (perlu pelayan tempatan, contohnya `python3 -m http.server`).

## Kawalan
A/D jalan, W/Space lompat, W/S panjat tangga, dalam air tekan lompat untuk berenang,
M peta penuh, L label. Gelangsar "Paras air" naikkan banjir; "Main banjir" naik sendiri (75 saat).

## Peta (224 x 48 jubin, pandangan sisi keratan rentas)
| Kawasan | Aras tanah | Ciri |
|---|---|---|
| Bukit Pusat Pemindahan | 20 (selamat) | Balai raya, tiang bendera, cerun bertangga |
| Sawah Padi | 36 (banjir dulu) | Batas, padi, pondok atas tiang |
| Rumah Pak Mat | 34 | Rumah panggung: kolong, serambi + tangga, ruang tamu, loteng, bumbung boleh dipijak |
| Kedai Runcit | 33 | Peti, awning, bumbung rata |
| Menara Air | 33 | Titik tinjau tinggi + tangki |
| Sungai dan Titi | 44 dasar | Titi kayu, tiang dalam air, punca banjir |
| Surau | 32 (busut) | Asas batu, bumbung zink hijau, kubah, menara dengan balkoni |
| Rumah Mak Long | 34 | Dua tingkat, tangga luar dan dalam |
| Kandang Kambing | 35 | Pagar, jerami |
| Bukit Getah | 20 (selamat) | Pokok getah, pondok penoreh |

Aras tanah berbeza supaya banjir datang berperingkat: sungai, sawah, kampung, surau, akhirnya
tinggal tingkat atas, bumbung dan dua bukit.

## Aset
Kenney Pixel Platformer + Farm Expansion (CC0), lihat `assets/KENNEY-LICENSE.txt`.
Dinding papan, zink, tingkap, tiang, pokok kelapa, pisang, kubah dan watak penyelamat dilukis
sendiri dalam kod (`peta.js`) mengikut palet Kenney.
