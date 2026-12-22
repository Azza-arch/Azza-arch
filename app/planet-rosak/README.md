# Planet Rosak

Prototaip platformer co-op tanpa pengkhianat: gabungan rasa dunia luas berbiom dengan senarai tugasan dan bencana. Semua pemain satu pasukan.

Kapal terhempas di planet asing. Empat kru perlu kumpul **6 bahagian kapal** yang bertaburan di permukaan dan ruang bawah tanah, kemudian terbangkan kapal dalam **8 minit**. Setiap round, tempat bahagian, wayar tuas dan susunan bencana berubah.

## Peta (172 × 50 jubin)

**Permukaan**, dari kiri ke kanan:

- **Padang Salji**: bukit, dataran tinggi dan platform awan
- **Gurun**: bukit pasir, mesa (anak tangga dari Padang) dan spring dalam lubang
- **Padang**: kapal (tempat hantar), peti bom dan pemberat
- **Hutan Ungu**: Menara Suar, yang hanya boleh dipanjat oleh Pemanjat (tangga di sebelah barat, ada lorong di bawahnya)
- **Gunung Berapi**: lubang lava dan puncak bertangga

**Ruang bawah tanah** ada dua tingkat:

- **Terowong atas**: Gua Ais, Lombong (bata dan peti bom kedua), Bilik Purba (tuas dan **Lif Kargo**, tempat hantar kedua), Gua Lava (lava di lantai)
- **Gua bawah**: Tasik Bawah Tanah (untuk Penyelam), Gua Kristal, Lekuk Banjir, Bilik Harta (pintu bertuas), Lautan Lava (pulau terapung)

**Laluan antara tingkat:**

- **Aci Tengah**, di sebelah kapal, sambung semua tingkat dengan platform sehala yang semua watak boleh naik.
- **Aci Gurun** dan **Aci Salji** sambung terowong ke permukaan, juga untuk semua watak.
- Tangga di Salji dan Gunung Berapi hanya untuk Pemanjat.
- Lubang di Gua Ais membawa terus ke tasik, sesuai untuk Penyelam.

## Role

| Role | Kebolehan |
| --- | --- |
| Pemanjat | Panjat tangga, lompat paling tinggi |
| Jurutera | Tarik tuas di Bilik Purba, baiki enjin, dan satu-satunya yang nampak wayar tuas |
| Si Kuat | Angkat bom (pecahkan bata) dan pemberat (tekan suis) |
| Penyelam | Berenang dan menyelam |

## Tugasan

- **Bahagian kapal**: bawa ke pintu kapal atau ke Lif Kargo. Ini syarat untuk menang.
- **Suar**: nyalakan suar di tempat tertentu.
- **Mesin**: Jurutera tarik tuas yang betul, kemudian sesiapa tekan E di mesin.
- **Suis**: Si Kuat letak pemberat atas suis.

## Bencana

| Bencana | Siapa baiki | Apa perlu dibuat |
| --- | --- | --- |
| Gua Banjir | Penyelam | Putar injap di dasar tasik |
| Gerhana | Pemanjat | Nyalakan lampu di puncak Menara Suar |
| Enjin Rosak | Jurutera | Baiki panel di tepi kapal (semua tuas mati sehingga dibaiki) |
| Gempa Bumi | Si Kuat | Letupkan batu yang menutup Aci Tengah, dari atas atau dari bawah |

Bencana yang tak dibaiki dalam 45 saat: −20 mata, kemudian −10 setiap 10 saat sehingga dibaiki.

## Kawalan

| Kekunci | Tindakan |
| --- | --- |
| A / D | Jalan |
| W / Space | Lompat |
| W / S | Panjat, selam, turun platform |
| E | Ambil atau letak barang; tahan untuk baiki |
| Q | Baling |
| 1–4 / Tab | Tukar watak |
| M | Peta besar |

Pada telefon, guna kayu bedik dan butang di skrin.

## Fail

- `index.html`: antara muka dan skrin
- `game.js`: permainan
- `assets/`: atlas sprite, latar dan bunyi daripada Kenney New Platformer Pack (CC0). Semua grafik datang dari pek ini; hanya langit dan kegelapan gua dilukis dengan kod.

Jalankan dengan `python3 -m http.server` dalam folder ini, kemudian buka `http://localhost:8000`.

## Ujian kebolehcapaian

Setiap kawasan boleh dicapai oleh semua role dan pulang ke kapal, kecuali dua tempat yang memang dikhaskan:
- puncak Menara Suar, untuk Pemanjat sahaja;
- dasar tasik, untuk Penyelam sahaja.

Bilik Harta pula perlu Jurutera buka pintunya dengan tuas.
