# Planet Rosak

Prototaip platformer co-op tanpa pengkhianat: gabungan rasa dunia luas berbiom dengan senarai tugasan dan bencana. Semua pemain satu pasukan.

Kapal terhempas di planet asing. Empat kru perlu kumpul **6 bahagian kapal** yang bertaburan di permukaan dan ruang bawah tanah, kemudian terbangkan kapal dalam **8 minit**. Setiap round, tempat bahagian, wayar tuas dan susunan bencana berubah.

## Peta (124 × 46 jubin)

Peta dilukis dengan tangan sebagai grid teks dalam `game.js` (`MAP`), satu aksara satu jubin. Penanda dalam grid menentukan kedudukan kapal, tuas, mesin, suar, tempat bahagian kapal dan musuh, jadi peta boleh diubah tanpa sentuh kod lain.

Kapal di tengah. Di sekelilingnya ada lima poket biom, dan setiap poket ada ruang bawah tanah tepat di bawahnya serta laluan menegaknya sendiri:

| Poket | Permukaan | Laluan menegak | Bawah tanah |
| --- | --- | --- | --- |
| Padang Salji | Tebing dengan Penjana Salji, beting ais (Pemanjat) | Rekahan Ais: laluan turun sahaja, semua role (platform terakhir 6 jubin dari lantai, jadi tak boleh naik semula di sini) | Gua Ais (lantai ais licin), Tasik Bawah Tanah dengan batu loncatan |
| Gurun | Bukit pasir, mesa dengan Pam Gurun, puncak batu (Pemanjat) | Lubang Pasir di bawah menara takal: platform kayu di kiri, terjun di kanan | Lombong dua tingkat: bom pecahkan lantai dan pintu bata |
| Padang (hab) | Kapal, panel enjin, peti bom, pemberat | Aci Tengah: platform sehala sampai ke dasar | Bilik Purba (tuas, Lif Kargo, peti bom kedua), Gua Kristal |
| Hutan Ungu | Bukit dengan Menara Suar (tangga untuk Pemanjat) | Lekuk menurun dari Bilik Purba | Lekuk Banjir, Bilik Harta (pintu bertuas) |
| Gunung Berapi | Lereng bertangga, kawah lava, tebing timur | Lubang Lava: terjun untuk semua, tangga untuk Pemanjat | Gua Lava dan tasik lava dengan pulau |

**Anak tangga 1 jubin di laluan utama:** semua role boleh naik dengan selesa. Lompatan 2 jubin dan lebih hanya untuk tempat yang sengaja mencabar atau dikhaskan untuk Pemanjat.

**Tile bersambung:** bukit diisi penuh dengan tanah biom, tanpa teras batu kelabu. Anak tangga di permukaan 2 jubin lebar supaya tak bergerigi. Platform dalam aci melekat ke dinding dan disusun selang-seli kiri dan kanan. Anak tangga bawah tanah ialah blok batu yang naik dari lantai, dan pulau lava ialah tiang batu.

**Musuh:** 9 sahaja, ditempatkan jauh dari objektif, tempat mendarat dan tangga.

**Gelung, bukan jalan mati:** pemain boleh turun melalui satu laluan dan pulang melalui laluan lain.

| Laluan | Turun | Naik |
| --- | --- | --- |
| Rekahan Ais | Semua | Tiada |
| Lubang Pasir | Semua: platform (perlahan, selamat) atau terjun (laju, ada lebah) | Semua: platform, atau spring dari lantai Lombong |
| Aci Tengah | Semua | Semua |
| Lubang Lava | Semua | Pemanjat |

Hutan Ungu tiada laluan turun sendiri: masuk ke Lekuk Banjir dari Bilik Purba atau Gua Lava.

**Jalan pintas Penyelam:** Terowong Bawah Air dari Tasik Bawah Tanah terus ke kolam di tingkat bawah Lombong.

**Jalan pintas Lombong:** pintu bata antara Lombong dan Bilik Purba terbuka bila bahagian Gurun dihantar, bila Si Kuat meletupkannya, atau bila gempa berlaku. Dari situ terus ke Lif Kargo.

**Belajar bom di Lombong (tiga langkah):** bata lantai dekat peti bom (selamat) -> bata lantai yang dijaga slime, membuka tingkat bawah -> pintu bata selepas lubang duri.

**Tempat bahagian:** rawak, tetapi lima bahagian pertama datang dari lima lajur berbeza. Bahagian keenam rawak buat sementara, sehingga Bilik Purba dibina semula.

Semasa Gua Banjir, Lekuk Banjir penuh air dan memutuskan laluan bawah tanah ke Gunung Berapi untuk semua kecuali Penyelam.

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
| Gempa Bumi | Si Kuat | Letupkan bata yang menutup Aci Tengah, dari atas atau dari bawah |

Bencana yang dibaiki dalam 45 saat: perisai pangkalan +5. Selepas 45 saat: −5, kemudian −5 lagi setiap 10 saat sehingga dibaiki (perisai tak kurang dari −30). Tiada lagi sistem mata.

## Kawalan

| Kekunci | Tindakan |
| --- | --- |
| A / D | Jalan |
| W / Space | Lompat |
| W / S | Panjat, selam, turun platform |
| E | Ambil atau letak barang; tahan untuk baiki |
| Q | Baling |
| 1–4 / Tab | Tukar watak |
| M | Buka dan tutup peta |
| P / Esc | Jeda, dengan peta dan semua tugasan |

Pada telefon, guna kayu bedik dan butang di skrin.

## Fail

- `index.html`: antara muka dan skrin
- `game.js`: permainan
- `assets/`: atlas sprite, latar dan bunyi daripada Kenney New Platformer Pack (CC0). Semua grafik datang dari pek ini; hanya langit dan kegelapan gua dilukis dengan kod.

Jalankan dengan `python3 -m http.server` dalam folder ini, kemudian buka `http://localhost:8000`.

## Ujian kebolehcapaian

Setiap kawasan boleh dicapai oleh semua role dan pulang ke kapal, kecuali tempat yang memang dikhaskan:
- beting ais Salji, puncak batu Gurun dan puncak Menara Suar: Pemanjat sahaja;
- dasar tasik dan Terowong Bawah Air: Penyelam sahaja.

Bilik Harta pula perlu Jurutera buka pintunya dengan tuas dari luar.

**Tiada watak tersangkut:**
- Pintu harta terbuka sendiri bila watak menghampirinya dari dalam, walaupun Enjin Rosak, dan tak tertutup selagi ada watak di ruang pintu.
- Bata tak muncul semula selagi ada watak di ruang 3 × 3 itu.
- Kalau checkpoint sudah banjir atau tertutup bata, watak kembali ke checkpoint kering terakhir, kemudian pangkalan.


## Fasa kumpul dan pertarungan boss

**Fasa kumpul (8 minit).** Kumpul 6 bahagian meriam. Setiap bahagian yang tiada menambah 20 nyawa boss. Tugasan lain memberi persediaan:

| Tugasan | Kesan dalam pertarungan boss |
| --- | --- |
| Suar | Perisai kapal +5 |
| Mesin | Peluru meriam +1 (maksimum 3) |
| Suis | Boss −8 nyawa |

Boss bangun bila 6 bahagian lengkap atau bila masa tamat. Tiada lagi kalah serta-merta.

**Raksasa Teras.** Boss menyerang dari titi Aci Tengah. Setiap role ada satu kerja:

| Role | Kerja |
| --- | --- |
| Si Kuat | Bawa bom dari peti ke meriam di hujung kapal (maksimum 3) |
| Pemanjat | Panjat Menara Pandu dan tahan E untuk tanda titik lemah selama 15 saat |
| Jurutera | Tembak dari panel enjin: 20 kerosakan kalau titik lemah ditanda, 7 kalau tidak |
| Penyelam | Pijak lopak lava untuk padamkannya. Lopak membakar kapal sedikit demi sedikit |

Serangan boss:
- **Gelombang di tanah:** lompat untuk elak.
- **Batu jatuh:** elak bayang di tanah.
- **Lopak lava:** Penyelam padamkan, role lain lompat di atasnya.

Kru yang terkena akan tertolak dan kapal −5. Kru yang tak dikawal melompat sendiri untuk elak gelombang. Bila nyawa boss tinggal separuh, boss mengamuk dan menyerang dua kali serentak.

**Menang** bila boss tumbang. **Kalah** bila badan kapal sampai 0%. Bintang dikira dari baki badan kapal.


## UX

- **Panel tugasan ringkas:** setiap kad tunjuk tajuk pendek, kawasan, role yang sesuai (cip berwarna) dan ganjaran. Tugasan yang bukan untuk role semasa dipudarkan.
- **Wayar tuas** hanya muncul bila Jurutera dikawal.
- **Anak panah sasaran** tunjuk jarak dalam meter.
- **Pesanan (toast)** muncul di bawah, tidak menutup kawasan permainan di atas.
- **Nama kawasan** muncul sekejap bila watak masuk kawasan itu, bukan kekal di skrin.
- **Label dalam dunia** dibesarkan, dan **peta kecil** dibesarkan sedikit.


## Pangkalan (ganti kapal)

Pek Kenney tiada sprite kapal, dan kapal yang dilukis sendiri nampak lain daripada gaya aset. Jadi kapal diganti dengan pangkalan kru yang dibina sepenuhnya dari sprite Kenney:
- Dinding bata kelabu dengan pintu.
- Bumbung 6 blok yang jadi kuning bila bahagian meriam dipasang.
- Bendera dan suar.
- Meriam di sebelah pangkalan.

Bila boss tumbang, pangkalan selamat dan bunga api dilancarkan. Kapal tidak lagi berlepas.

## Paparan telefon

Semasa main hanya perkara penting dipaparkan: masa, bahagian meriam, ikon tugasan, ikon jeda dan peta, empat ikon watak, joystick, lompat (anak panah) dan Guna. Baling muncul bila watak membawa barang. Nama tugasan baharu dipaparkan 5 saat, kemudian tinggal ikon.

Ikon peta membuka popup peta sahaja; peta tidak dipaparkan semasa main. Butang jeda membuka peta bersama senarai tugasan penuh, persediaan, wayar tuas (Jurutera), Bunyi dan Ulang. Tekan mana-mana untuk tutup. Masa berhenti semasa peta dibuka, dan permainan menjeda sendiri bila tab atau aplikasi ditinggalkan.

Muka kecil pada ikon tugasan menunjukkan watak yang boleh membuatnya; tiada muka bermaksud semua boleh. Tekan ikon untuk terus tukar ke watak itu. Jurutera nampak nama mesin di atas tuas bila dekat, dan tuas yang diperlukan berwarna kuning. Semasa boss, satu arahan sahaja dipaparkan pada satu masa; tekan arahan itu untuk tukar watak.

**Sentiasa landskap.** Main membuka skrin penuh dan mengunci landskap di pelayar yang menyokongnya (Android). Di pelayar lain (iPhone), paparan dipusing 90 darjah selagi telefon dipegang menegak.
