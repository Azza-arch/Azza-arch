# Lombong Lama: pelan satu dunia

## Fasa 0: kira, tanya, kongsi (Disember 2026)

- **`kira.js`** menghantar kiraan tanpa nama ke `denai-api` (`/api/rosak`): lawatan, pusingan mula (solo atau ramai), menang, runtuh, bilik dicipta, kawan masuk, kongsi. "Cuba lagi" selepas runtuh bukan pusingan baru. Hanya di haziqbuilds.com; pratonton dan ujian tak dikira.
- **Tanda pautan**: `https://haziqbuilds.com/denai/?dari=threads` (huruf kecil, nombor dan sempang, 20 aksara). Tanda pertama kekal pada peranti itu. Pautan bilik ditanda `bilik`, pautan Cabar kawan ditanda `kawan`.
- **Sampai mana pemain pergi** (`tahap`): 0 bila bintang pertama diangkat, 1 hingga 5 bila bintang keberapa selamat. Sekali setiap kali halaman dibuka, untuk solo, tuan bilik dan tetamu. `/rosak` menunjukkan di mana paling ramai berhenti.
- **Selepas pusingan**: "Cabar kawan" (gambar keputusan dan pautan) dan satu soalan, paling kerap sekali dalam tujuh hari. Solo: 20 saat di khemah atau sehingga terjun.
- **Baca keputusan** dalam Telegram: `/rosak` dan `/suara`. Notis privasi di `/denai/terma/`.

## Bahasa Inggeris (Disember 2026)

- **`bahasa.js`**: kod dan rangkaian kekal guna ayat Melayu; `T()` menterjemah di tempat paparan sahaja, jadi satu bilik boleh campur bahasa. Ayat baru mesti masuk kamus: `node ujian/semak-bahasa.mjs` menyenaraikan yang tertinggal.
- **Bahasa mula**: `?lang=en` atau `?lang=ms` (diingati), kemudian pilihan lama, kemudian zon masa. Malaysia, Singapura, Brunei dan Indonesia bermula dengan Melayu walaupun telefonnya Inggeris. Butang tukar bahasa ada dalam menu (solo) dan skrin bilik.
- **Laman hadapan Inggeris** `/denai/en/` dibina daripada laman Melayu dengan `bina-en.mjs`. Jalankan setiap kali `denai/index.html` berubah.
- Nama watak: Si Kuat Lifter, Pemanjat Climber, Penyelam Diver, Jurutera Engineer. "Teras" dan "bintang" kedua-duanya "star".

## Pakej untuk laman lain (Disember 2026)

- `node app/planet-rosak/edaran/bina-edaran.mjs itch` membuat ZIP daripada `denai/lombong/` (jalankan `bina.mjs` dahulu). Hanya `tempat.js`, fon dan kepala halaman berbeza.
- Pakej bermula dengan bahasa Inggeris dan skrin pilihan: seorang (utama) atau berkawan. Pautan jemputan membuka haziqbuilds.com, dan kedua-duanya guna server bilik yang sama.
- Belum hidup: server bilik dan kiraan hanya menerima haziqbuilds.com sehingga `ALLOWED_ORIGINS` (planet-rosak) dan `COUNT_ORIGINS` (denai-api) ditambah.
- Kiraan baru: `sambung` (lombong yang disimpan diteruskan), `cuba` (terus selepas runtuh), dan bintang yang dah selamat ketika runtuh. "Bilik yang dimasuki kawan" kini dihantar oleh tuan bilik sahaja.

## Pusingan pertama yang pendek (Disember 2026)

- **Pusingan pertama tiga bintang** (`S.nc = 3`, `PENDEK`): Lombong, Tasik dan Bilik Mesin, supaya setiap kebolehan ada kerja. Tiada bencana, Gua dan Sayap Timur tak perlu dimasuki, sembilan kunci. Bintang ketiga dikira selepas semua berkumpul di mulut lombong. Lava dan had tiga retak sama.
- **Menang sekali membuka pusingan penuh** (lima bintang dan bencana) untuk setiap pemain dalam bilik itu; tanda `planet-rosak-lombong-penuh` dalam pelayar. Tuan bilik yang sudah membukanya masih boleh pilih "3 bintang sahaja". Lencana dan rekod masa hanya untuk pusingan penuh.
- **Kalah tak membuang bintang**: tiga retak tetap runtuh, tetapi bintang yang selamat, kunci, tangga dan jalan yang dibuka kekal. Solo: terjun semula untuk sambung. Main ramai: "Cuba lagi" (dunia sama) atau "Mula semula". Permata dibayar selepas menang sahaja.
- **Garis laluan hanya dalam peta.** Semasa bermain: ayat tugas, dan gambar barang di tepi skrin. Bahagian di bawah yang menyebut titik emas dalam dunia tidak lagi terpakai; kiraannya (`S.rc`) masih digunakan.
- **Skrin yang lapang**: permata hanya di khemah dan keputusan; baki tangga pada butang tindakan; butang tindakan hilang kalau tiada apa untuk dibuat; Panggil keluar selepas 12 saat di tempat sama, bila tersangkut, atau bila watak lain diperlukan (kekunci F sentiasa berfungsi).
- Bot yang hanya ikut panduan, 2 hingga 4 orang: 24 pusingan pendek terakhir, 23 menang (2.9 hingga 6.5 minit) dan satu runtuh dengan dua bintang selamat. Belum diuji dengan orang sebenar.

## Mod seorang yang dimudahkan (Disember 2026)

Maklum balas: "nak ke cari barang tu lama". Lava dan had tiga retak tidak diubah. Bahagian di bawah yang bercanggah dengan senarai ini merujuk reka bentuk lama; kodnya masih ada.

- **Titik emas** (`rancang`, `cariJalan` dalam `lombong.js`): laluan sebenar watak semasa ke barang seterusnya, termasuk lompat, tangga, renang dan lif. Kalau terhalang, titik pergi dahulu ke bom, suis, injap atau panel lif yang membukanya. Kalau watak lain diperlukan, mukanya berdenyut. Pemain baru pun guna panduan ini.
- **Panggil** (F, ikon pembesar suara dan muka) memanggil seorang sahaja: yang diperlukan sekarang, kalau tidak yang paling dekat. Solo: dia terus dibawa ke sini. Main ramai: tiada teleport; kawan itu dapat ayat "Pergi ke ..., dia panggil awak" dan garis dalam petanya, lalu turun sendiri. Kalau pemanggil sedang menahan suis, kawan itu dihantar ke suis satu lagi. Watak kosong digerakkan dengan menekan mukanya; Butang Tolong dibuang; yang terperangkap guna menu, Balik ke khemah (main ramai: hanya wataknya yang naik). Kodnya dikongsi dengan main ramai.
- Sembilan kerja baiki planet disorok (`start({ kerja: true })` menghidupkannya semula). Dinding bata tasik dan sel Jurutera terbuka dari mula.
- Teras C tidak lagi di (46,38). Kunci C merah dan hijau di tempat pertamanya sahaja.
- Pintu mesin perlukan satu suis, bukan dua serentak. Lif kekal hidup selepas teras M diambil.
- Simpanan `peta: 4`. Pusingan lama (`peta: 3`) bermula semula, tetapi permatanya dimasukkan ke dalam dompet.
- Diuji dengan bot yang hanya mengikut titik, muka berdenyut dan butang: semua 15 kunci siap dalam kira-kira 5.5 hingga 6.5 minit, menang dalam 7 hingga 11 minit, tetapi larian terakhir masih kerap gagal sekali dua. Belum diuji dengan orang sebenar.

Satu pemain, satu map, sasaran sekurang-kurangnya 20 minit satu permainan. Masa di bawah ialah anggaran untuk pemain baru dan belum diuji dengan orang.

| Masa | Kawasan | Yang baru | Keadaan |
|---|---|---|---|
| 0-3 min | Lombong | Teras 1. Belajar bom dan tangga. Tiga kunci sebelum teras boleh diangkat | Siap |
| 3-7 min | Sayap Timur | Teras 2. Duri, siling bata sebagai jalan pintas | Siap |
| 7-11 min | Tasik Bawah Tanah | Selamatkan Penyelam, berenang, injap air sejuk, teras 3 | Siap |
| 11-15 min | Bilik Mesin | Lif, dua suis serentak, teras 4 | Siap |
| 15-20 min | Gua Purba | Teras 5 dan larian terakhir merentas map | Siap |

Bahan tanah: gurun dan lombong pasir, tasik, Bilik Mesin dan Gua Purba batu. Sambungan antara dua bahan tiada garis. Lantai keras dalam kawasan pasir ialah bata kelabu: bata coklat boleh dibom, bata kelabu tak boleh.

Selepas setiap teras ada dua kerja membaiki planet, dan tiga selepas teras ketiga. Mesin planet perlu keempat-empat watak, jadi Penyelam dan Jurutera diselamatkan sejurus selepas Teras 2 (bot: minit 6 hingga 9, dahulu sekitar 13). Pusingan yang disimpan sebelum susunan ini kekal pada susunan lamanya. Setiap satu cara mainnya lain, dan teras seterusnya terkunci sehingga semuanya siap:

| Selepas | Kerja | Cara main | Hasil |
|---|---|---|---|
| Teras 1 | Suar planet | Ambil api di dasar, bawa dari obor ke obor sebelum padam (12 saat), nyalakan sepuluh obor dan suar | Lombong terang, suar menyala |
| Teras 1 | Bendera isyarat | Tengok urutan warna, kemudian naikkan bendera ikut urutan sama. Empat pusingan: 3, 4, 5 dan 6 bendera | Empat bendera berkibar di gurun timur |
| Teras 2 | Mesin planet | Empat watak di empat suis serentak, setiap seorang di tempat yang hanya dia sesuai | Mesin hidup |
| Teras 2 | Hujan cahaya | Tangkap 24 cahaya yang jatuh. Tanah berkilau merah bermakna batu akan jatuh di situ | Sedia untuk teras 3 |
| Teras 3 | Benih | Radar makin laju bila dekat, gali, kemudian tanam empat pokok | Pokok tumbuh |
| Teras 3 | Bara dalam tasik | Penyelam padamkan 16 bara dengan Pecut. Sentuh tanpa Pecut hanya menolak | Sedia untuk teras 4 |
| Teras 3 | Batu hidup | Si Kuat bawa balik tiga batu dari tiga kawasan ke rumahnya. Satu di sebalik dinding bata | Sedia untuk teras 4 |
| Teras 4 | Haiwan tersesat | Lima haiwan ikut di belakang seperti anak itik. Kalau cedera, yang terakhir lari | Haiwan tinggal di permukaan |
| Teras 4 | Litar | Jurutera tarik lima tuas. Setiap tuas menukar lampunya dan lampu jiran. Empat litar | Lampu dewan mesin menyala, Teras Purba terbuka |

Lava menyentak: sekali dalam setiap satu daripada empat kerja bawah tanah (suar, mesin, batu hidup, haiwan), lava naik dari bawah sementara pemain di galeri paling bawah. Kamera tunjuk lava dahulu, kemudian pemain naik ke galeri kedua, dan lava surut selepas beberapa saat (bot: 12 hingga 16 saat). Kelajuan lava dikira dari jarak ke jalan keluar yang paling dekat. Kena lava hanya hilang satu hati dan ditarik naik; planet tak retak dan kerja yang sudah dibuat kekal. Rakan naik sendiri.

Tanpa tulisan semasa main: hanya dua amaran lava yang bertulis, "Lava naik! Lari!" dan "Lava dekat!". Yang lain ditunjuk dengan gambar:

- Bila teras diangkat, kamera pergi ke lava, kemudian ke setiap watak yang jauh, kemudian balik. Dunia berhenti sementara itu. Ketuk untuk langkau.
- Bila kerja baru bermula, kamera singgah di tempat kerja. Ketuk ikon di atas skrin, atau sentuh teras yang masih terkunci, untuk tengok satu sasaran seterusnya. Kalau 40 saat tiada kemajuan, kamera tunjuk sendiri.
- Muka watak berdenyut bila tempat itu perlukan dia. Butang tindakan menunjukkan gambar benda dan anak panah kecil.
- Pembaca skrin masih dapat nama butang dan kiraan retak.

Peraturan utama:

- Lubang duri di atas Teras Lombong ditutup peti sehingga teras pertama selamat.
- Setiap teras yang diangkat membuat lava naik. Selepas teras selamat, lava surut tetapi tinggal lebih tinggi dan mengejar lebih laju.
- Permainan tak berhenti selepas setiap teras. Ia terus berjalan sehingga kelima-lima teras selamat atau lombong runtuh.
- Semasa lari, lava meluru sehingga nampak di bawah kaki, kemudian merayap naik. Tiga ketul planet di atas skrin sentiasa menunjukkan berapa kali lagi planet boleh retak.
- Teras yang jatuh ke dalam lava dilambung balik ke arah Si Kuat, jadi yang hilang ialah masa.
- Kena lava: planet retak dan teras balik ke tempat asal. Tiga retak, lombong runtuh dan pusingan tamat.
- Retak pertama menjatuhkan seketul planet ke galeri paling bawah. Kalau Si Kuat bawa ia naik ke permukaan, satu tanda retak pulih. Sekali sahaja setiap pusingan (bot: 30 hingga 54 saat). Ikon retak yang berdenyut bermakna peluang itu masih ada; ketuk ikon untuk anak panah.
- Gurun di atas pulih sedikit demi sedikit bagi setiap teras.

Setiap pusingan berbeza:

- Teras Lombong ada tiga tempat, Teras Timur dan Teras Tasik dua tempat. Dalam pusingan pertama, Teras Lombong kekal di ruang teras supaya panduan betul.
- Satu anak panah sahaja pada satu masa: kerja yang belum siap, kunci seterusnya atau teras seterusnya. Sasaran yang belum boleh dicapai tak ditunjuk.
- Selepas setiap teras ada bencana lain: gempa, gelap, letusan lava atau sarang lebah. Tiga daripada empat muncul dalam satu pusingan penuh.
- Teras Purba terkunci sehingga empat teras lain selamat dan lif hidup. Bila diangkat, aci utama runtuh dan jalan keluar ialah lif di hujung kanan.

Kunci (semua kawasan):

- Setiap teras dimangga dengan tiga kunci. Cara mendapatkannya berbeza di setiap kawasan:
  - Lombong: bom, panjat cerobong, pagar dan suis untuk dua orang atau baling rakan.
  - Sayap Timur: kejar tikus yang curi kunci, lari ke bilik atas sebelum pintu tutup, bom siling atau bukit pasir.
  - Tasik: kejar ikan dengan Pecut, pusing injap untuk buka pagar, cari di tebing seberang atau dalam terowong.
  - Bilik Mesin: pijak tiga suis ikut urutan warna, naik lif ke ceruk tepi aci, Jurutera baiki mesin rosak.
  - Gua Purba: pijak tiga suis di atas tiang batu sebelum yang pertama terpadam.
- Kebanyakan kunci ada dua tempat, dan urutan warna diacak setiap pusingan. Pusingan pertama guna tempat pertama supaya panduan betul.
- Hanya watak yang dikawal boleh ambil kunci. Tekan gambar kunci di atas skrin dan kamera tunjuk satu kunci.
- Masa satu pusingan penuh (15 kunci, lima teras, sembilan kerja) diukur dengan bot yang hafal jalan, ditambah tabiat manusia yang dianggarkan: masa mencari arah, menekan butang dan menukar watak. Enam larian: lima tamat dalam 18.4, 18.4, 18.9, 19.0 dan 20.7 minit, termasuk 42 hingga 57 saat lawatan kamera. Satu tak tamat kerana bot tak patah balik mengambil teras yang jatuh di dasar tasik; teras itu ditunjuk dan boleh diambil. Masa selepas teras keempat 3.3 hingga 3.9 minit, atau 4.8 minit bila larian terakhir perlu diulang. Masa lava 12 hingga 14 peratus (tiga larian), termasuk kamera singgah di lava. Belum diukur dengan orang sebenar.
- Teras yang jatuh ke dalam lubang duri melambung keluar semula, supaya tak perlu cedera untuk mengambilnya. Batu hidup pun sama; kalau masih tersangkut dalam duri, ia balik sendiri ke tempat asal.

Rahsia (lima, +5 permata bagi setiap satu kali pertama, kekal dalam peranti):

- Angkasawan kelima tersembunyi dalam bukit pasir. Bom batanya; selepas itu dia berkhemah di permukaan.
- Biarkan watak diam 20 saat di atas tanah: semua orang menari.
- Tunduk di sebelah haiwan yang sudah diselamatkan.
- Si Kuat tumbuk pokok yang sudah ditanam.
- Ketuk tajuk "Lombong Lama" lima kali semasa ia muncul di khemah.

Tiada petunjuk dalam permainan. Skrin lencana hanya tunjuk kiraan selepas rahsia pertama dijumpai.

Rakan:

- Rakan yang tak dikawal ikut jejak pemain, kutip permata yang dilalui dan jaga suis yang dekat. Mereka berhenti di tempat yang mereka sendiri tak mampu lalu.
- Rakan yang tak dikawal tak cedera, tak angkat teras dan tak guna bom. Boleh ditutup dalam menu jeda.

Khemah (tempat mula dan tempat pulang):

- Dua rumah di gurun atas lombong, dalam map yang sama. Rumah ialah latar: pemain lalu di depannya. Tingkap menyala bagi setiap kawan yang selamat, dan tingkap atas menyala bila lima teras selamat.
- Permainan terus bermula di khemah, tanpa menu. Terjun ke aci untuk mula, atau untuk sambung pusingan yang disimpan. Masa hanya dikira selepas terjun.
- Di khemah, skrin hanya tunjuk permata dan butang jeda. Kerja yang boleh dibuat di atas tanah, atau berjalan jauh ke timur, turut memulakan pusingan.
- Pintu rumah tinggi membuka Lencana, pintu rumah lebar membuka Bengkel. Barang yang dibeli terus berguna, termasuk dalam pusingan yang disimpan.
- Pusingan baru dan Balik ke khemah ada dalam menu jeda.
- Menang: empat watak bersorak 4 saat, kemudian pemain bebas berjalan di khemah yang sudah hidup. Terjun semula untuk pusingan baru. Tiga retak: lombong runtuh, dan pemain pulang ke khemah senja.
- Keputusan (bintang, retak, masa, permata, lencana baru) muncul sebagai gambar selama 10 saat.
- Orang yang belum pernah main dan masih di khemah selepas 10 saat ditunjukkan aci sekali oleh kamera.

Kemajuan (disimpan dalam peranti sahaja):

- Pusingan disimpan bila teras selamat, rakan diselamatkan, jeda, atau aplikasi ditutup. Kalau keluar semasa lari, pusingan bersambung sebelum teras itu diangkat.
- Permata tak pernah hilang. Hadiah teras (10 permata) dibayar untuk setiap teras yang sampai ke atas, walaupun lombong runtuh kemudian.
- Bengkel: enam barang kekal, 335 permata semuanya. Lencana: lapan, 15 permata setiap satu.
- Tiada pilihan tahap. Semua orang main aturan yang sama: 3 hati, 3 retak, 10 permata setiap teras. Simpanan lama daripada mana-mana tahap masih boleh dibuka. Lencana Berani kini untuk yang menang walau planet retak dua kali.

Panduan (semua mod):

- Kad watak, sekali bagi setiap watak: datang tertutup, terbalik, dan tunjuk siapa saya, apa yang saya boleh buat, dan tugas saya. Ketuk X, ketuk mana-mana, atau mula bergerak dengan kekunci untuk tutup. Ketuk muka sendiri di kiri atas untuk buka semula. Main seorang berhenti semasa kad dibuka; main ramai tidak, dan kad tertutup sendiri kalau watak tercedera.
- Satu ayat tugas di kiri atas sentiasa menyatakan apa yang perlu dibuat sekarang. Ketuk ayat itu, butang Peta atau kekunci M untuk peta seluruh lombong. Dalam main ramai, dunia terus berjalan semasa peta dibuka.
- Main ramai: setiap orang dapat titik emas ke barang yang wataknya boleh ambil. Kalau kawan menahan suis, yang lain dihantar ke bahagian satu lagi. Kalau jalan terhalang, ikut kawan yang boleh membukanya.
- Butang tindakan ikut sasaran: bom diletak di tepi bata, lif bergerak ke arah sasaran. Lif berhenti dua saat sebelum pergi ke panggilan lain.
- 20 saat tanpa makin dekat: butang menu berdenyut, dan ayat tugas menyuruh buka menu, Balik ke khemah.
- Lantai Sayap Timur (x 52-68, y 23-26) tak boleh dibom, supaya Si Kuat sentiasa boleh menyeberang duri ke bintang.
