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
| Kilang Padi | 32 (busut) | Rangka besi dua aras, tali sawat, paip, menara tinjau |
| Rumah Mak Long | 34 | Dua tingkat, tangga luar dan dalam |
| Kandang Kambing | 35 | Pagar, jerami |
| Bukit Getah | 20 (selamat) | Pokok getah, pondok penoreh |

Aras tanah berbeza supaya banjir datang berperingkat: sungai, sawah, kampung, surau, akhirnya
tinggal tingkat atas, bumbung dan dua bukit.

Orang kampung (watak Kenney) diletak di setiap bangunan sebagai contoh mangsa. Belum ada kambing
kerana pek Kenney tiada haiwan ternakan.

## Aset
Semua grafik ialah jubin Kenney (CC0): Pixel Platformer (jubin, watak, latar), Farm Expansion
(jerami, tanaman, tingkap kaca, pokok getah) dan Industrial Expansion (rangka besi, girder, tong,
tali sawat). Lihat `assets/KENNEY-LICENSE.txt`. Cuma langit, air dan hujan dilukis dengan kod.
