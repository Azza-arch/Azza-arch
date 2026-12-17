-- My Warisan: patch teks dari Google Doc, 2026-12-17.
-- Mengisi medan yang KOSONG di live dengan teks dari Google Doc (medan yang sudah berisi tidak diubah),
-- dan menggantikan 'Kesultanan Berkaitan' (ulama) dan 'Ulama Sezaman' (sultan) dengan teks dokumen supaya nama boleh dipautkan.
-- Selamat diimport lebih sekali.
SET NAMES utf8mb4;
START TRANSACTION;

-- Terengganu | ulama #66 Syeikh Abdul Malik bin Abdullah
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal daripada keturunan Sharif Mohammad dari Baghdad yang merupakan keluarga pendakwah dan pedagang aktif sejak kurun ke-16.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Lahir sekitar tahun 1650-an di Kampung Pauh, Hulu Terengganu.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada tahun 1736 di Pulau Manis, Terengganu pada usia kira-kira 86 tahun.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Memperoleh pendidikan awal daripada keluarga sendiri; kemudian belajar di Jawa (bersama bapa saudara), Aceh (dengan Syeikh Abdul Rauf Singkel), serta di Mekah (dengan Syeikh Ibrahim al-Kurani). Mendalami ilmu Fiqah Mazhab Syafie, Usuluddin berasaskan Imam Asy\\u2019ari, Tasawuf Shadhiliyah, ilmu tafsir, hadis, nahu, saraf, dan balaghah. Beliau juga pernah menuntut ilmu di Madinah."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pengasas sistem pendidikan Islam berstruktur di Terengganu melalui pondok Pulau Manis; berperanan sebagai Mufti dan penasihat agama kepada Sultan Terengganu; mengeluarkan fatwa dan risalah untuk keperluan masyarakat; melahirkan ramai ulama dan pelajar dari seluruh Nusantara.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menulis karya-karya penting seperti Hikam Melayu (kitab tasawuf Melayu terawal dan terbesar), Risalah Naql (fiqah berkaitan solat Jumaat), Kayfiyat al-Niyyat (tasawuf dan fiqah), dan Kitab Kifayah (Usuluddin dan Fiqh).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampung Pulau Manis, Terengganu', `makam`),
  `kesultanan_berkaitan` = '1- Baginda Sultan Omar
2- Sultan Zainal Abidin I'
WHERE `ulama_id` = 66;

-- Terengganu | ulama #62 Wan Abdul Kadir bin Wan Abdul Rahim (dikenali sebagai Syeikh Abdul Kad
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari Patani, berketurunan Bugis. Moyangnya ialah Fakeh Ali, seorang anak raja Bugis yang pernah merantau ke Malbari dan Johor sebelum menetap di Patani.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anggaran kelahiran Syeikh Abdul Qadir yang paling sesuai ialah sekitar tahun 1740 sehingga 1790. Beliau muncul aktif di Terengganu pada awal abad ke-19.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada tahun 1864 M di Kampung Paya Bunga, Terengganu.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Tiada maklumat mengenai sistem pendidikan formal, namun beliau adalah seorang ulama yang mahir dalam ilmu Usuluddin, Tasawuf, Tafsir, dan Hadis."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pengasas sistem pondok pendidikan agama di Bukit Bayas, Paya Bunga, dan kawasan sekitarnya. Beliau dilantik menjadi Mufti pertama Negeri Terengganu, penasihat utama dan juga guru kepada Sultan Omar. Beliau merupakan pengamal tarekat Syatariyyah dan aktif mengajar mengajar ilmu agama dan silat gayong sebagai warisan kepahlawanan Islam.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1- Mir’ah al-Mu’minin wa Tazkirah lil Ghafilin
2- Risalah fi Bayan Hukm al-Bay‘ wa al-Riba
3- Al-Manhal al-Safi fi Bayan Amr Ahl al-Sufi, Inilah Himpunan yang Mengandungi 41 Risalah
4- Dhamm al-Dunya min Kitab Ihya’ ‘Ulum al-Din', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terletak di Kampung Paya Bunga, Terengganu.', `makam`),
  `kesultanan_berkaitan` = 'Baginda Sultan Omar'
WHERE `ulama_id` = 62;

-- Terengganu | ulama #64 Syed Muhammad bin Zainal Abidin al-Idrus
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keturunan Arab Ahlul Bait, keturunan Saidina Hussein, generasi ke-34.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada 18 Februari 1795 (28 Rejab 1207H) di Kampung Chabang Tiga, Kuala Terengganu.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada 22 Januari 1878 (17 Muharam 1295H).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan awal di dalam negeri; kemudian menuntut ilmu di Mekah, Madinah, dan Hadramaut."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merupakan pengasuh pondok yang berjaya mengembangkan pusat pengajian agama; sangat produktif dalam penulisan karya keagamaan; ketua Dewan Ulama; pentadbir daerah; berperanan sebagai pentadbir dan penguatkuasa undang-undang Islam di Terengganu.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menulis beberapa karya penting seperti Kanz al-‘Ula (sirah Nabi dalam bentuk nazam), Jawahir al-Saniyyah (akidah Ahli Sunnah wa al-Jamaah), Al-Durrah al-Fakhirah, Kitab al-Nur, Targhib al-Sibyan, dan Kayfiyyat ‘Amal Ratib al-Haddad.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Masjid Tok Ku, Kuala Terengganu, Terengganu', `makam`),
  `kesultanan_berkaitan` = 'Sultan Zainal Abidin II (1793-1808)
Baginda Sultan Omar'
WHERE `ulama_id` = 64;

-- Terengganu | ulama #63 Haji Wan Abdullah bin Haji Wan Mohammad Amin
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keturunan orang besar dari Patani dengan dua versi silsilah yang berbeza, iaitu keturunan Champa/Cina dan Bugis.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Lahir di Kampung Chabang Tiga, Patani pada tahun 1216H/1802M', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada 12 Jamadil Akhir 1306H (bersamaan Februari 1889 M) di Duyong Kecil, Terengganu.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Memulakan pendidikan agama dengan berguru kepada Syeikh Abdul Kadir Bukit Bayas dan Syeikh Daud Patani. Beliau menuntut ilmu di Mekah antara 1832 hingga 1846 dan menyalin serta menterjemah kitab-kitab fiqh utama ke dalam Bahasa Melayu."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berperanan sebagai Mufti Kerajaan Terengganu selama pemerintahan tiga sultan.
Tok Syeikh Duying juga merupakan penulis dan pengasas pondok di Pulau Duyong Kecil. Beliau mempunyai perpustakaan peribadi yang mengandungi kitab-kitab bernilai.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menulis dan menggunakan kitab seperti Majmu Musytamil Ala Ihda Arbain Risalah, Ihya Ulumiddin, dan ar-Risalah al-Kubra.
Menterjemahkan Kitab Minhaj At Talibin Karangan Imam Nawawi dan Kitab Al-Umm Karangan Imam As Shafei. Siratal Mustakim, Tuhfatul Muhtaj, Al Fatawa Al Kubra', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Duyong Kecil, Terengganu', `makam`),
  `kesultanan_berkaitan` = '1- Sultan Omar
2- Sultan Zainal Abidin III'
WHERE `ulama_id` = 63;

-- Terengganu | ulama #65 Syed Ahmad bin Muhammad al-Idrus
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keturunan ke-35 Rasulullah SAW (Ahlul Bait)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1822 di Kampung Cabang Tiga, Kuala Terengganu.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada tahun 1897 di Cabang Tiga, Kuala Terengganu.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal dengan ayah; kemudian belajar dengan Syeikh Abdul Kadir Bukit Bayas dan menuntut ilmu di Mekah."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Seorang pendakwah gigih, pendidik, penulis, pembaharu masyarakat; memainkan peranan penting di Terengganu dan Melaka; pengharaman awal merokok; menghasilkan pelbagai karya ilmiah dan terjemahan.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antara karya utamanya termasuk Al-Fawaid Fi al-Salah wa ‘Awaid, Hidayah al-‘Awam Fi Bayan Hukmi Syarab al-Dukhan (fatwa larangan rokok), Tanbih al-Ghafilin, Targhib al-‘Ibad fi Qiraah Ratib al-Haddad (terjemahan dan huraian Ratib al-Haddad), dan lain-lain.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Cabang Tiga, Kuala Terengganu', `makam`),
  `kesultanan_berkaitan` = 'Terengganu dan Melaka'
WHERE `ulama_id` = 65;

-- Terengganu | ulama #287 Sayyid Abdul Rahman bin Sayyid Muhammad al-Aydarus
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sayyid Abdul Rahman Bin Sayyid Muhammad Al-Aidrus Bin Sayyid Muhammad Bun Zayn Al Abidin (M. 1208/1209 H) Bin Husayn (M. 1200 H) Bin Muhammad Mustafa (M. 1164 H) Bin Syakh ( M. 1157 H( Bin Mustafa (M. 1101 H) Bin Ali Zayn Al – Abidin(M.1041 H) Bin Allah Al- Awsat (M. 1019 H) Bin Syakh (M. 990 H) Bi Abd Allah (M. 944 H)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1236 H (1817 M) di Kampung Cabang Tiga, Kuala Terengganu', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1335 H (1917 M) di', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u00b7 Mendapat pendidikan awal dengan ayahandanya, Tokku Tuan Besar.","\\u00b7 Kemudian belajar dengan Syeikh Abdul Kadir Bukit Bayas.","\\u00b7 Menyambung pengajian di Mekah selama 10 tahun"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '· Seorang pendakwah gigih, pendidik, penulis, pembaharu masyarakat; memainkan peranan penting di Terengganu dan Melaka; pengharaman awal merokok; menghasilkan pelbagai karya ilmiah dan terjemahan.
· Bergiat aktif dalam aktiviti penyebaran agama Islam pada abad ke-19 di Terengganu dengan jumlah pelajar yang sangat ramai, termasuklah Sultan Zainal Abidin III.
· Menghasilkan pelbagai karya ilmiah dan terjemahan.
· Mendirikan surau, pondok dan madrasah di Kampung Paloh yang dijadikan tempat utama penyampaian syarahan agama.
· Memimpin perjuangan menentang penjajah.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ma‘arij al-Lahfan ila Haqaiq al-‘Irfan
Diyā ‘Uqūd al- Durratayn fī Tarjamat Kalimatayn al- Syahadatayn.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Makam Tokku Paloh, Kuala Terengganu, Terengganu, Malaysia', `makam`),
  `kesultanan_berkaitan` = 'Sultan Zainal Abidin III
Baginda Sultan Omar'
WHERE `ulama_id` = 287;

-- Terengganu | sultan #276 Sultan Zainal Abidin Shah I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Bukit Nangka', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu yang baru diasaskan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Tun Habib Abdul Majid, Bendahara Johor ke-18', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1677/78 (1089 Hijrah) di Johor', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1733, dimakamkan di Bukit Keledang, Kuala Terengganu', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilantik oleh Qadi Wan Imam Mahmud; memulakan pemerintahan berasaskan Islam; hubungan erat dengan ulama termasuk Tok Pulau Manis (Sheikh Abdul Malik, bapa mertua)', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak orang Muar, Nang Rogayah (Patani), anak Sheikh Abdul Malik (Tok Pulau Manis), anak Dato'' Wan Ismail', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ku Tana Wangsa, Ku Tana Ali, Ku Tana Ismail, Ku Tana Mansor, Ku Embong', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bukit Keledang, Kuala Terengganu', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Sheikh Abdul Malik (Tok Pulau Manis), Qadi Wan Imam Mahmud'
WHERE `sultan_id` = 276;

-- Terengganu | sultan #293 Sultan Mansor I (Ku Tana Mansor)
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Janggut, Tun Dalam, Tun Kechik, Yang di-Pertuan Kechik', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Zainal Abidin Shah I', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1725', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '14 Julai 1794, dimakamkan di Masjid Abidin', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menghantar Bunga Emas ke Siam (1781) sebagai tanda diplomasi damai; melindungi kedaulatan negeri dari pengaruh asing', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Bakul (puteri Daeng Chelak), Raja Bulang (puteri Sultan Sulaiman Johor)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Sulung, Tengku Zainal Abidin (Sultan ke-3), Tengku Embong, Tengku Abdullah, Tengku Sulaiman, Tengku Sa''adiah, Tengku Muhammad (Yang di-Pertuan Negeri Kelantan), dll.', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masjid Abidin', `lokasi_makam`)
WHERE `sultan_id` = 293;

-- Terengganu | sultan #278 Sultan Zainal Abidin Shah II
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Mata Merah, Marhum Masjid', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mansor I', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1808, dimakamkan di Masjid Abidin', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menghidupkan semula jawatan Bendahara (Tun Hussain); meneruskan pengukuhan daerah Kemaman & Dungun berasaskan pentadbiran Islam', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wan Zainab (Che Puan Besar), anak Bendahara Tun Hussain (Che Puan Muda)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Ahmad (Sultan ke-4), Tengku Abdul Rahman (Sultan ke-5), Tengku Mansor (Sultan ke-7), dll.', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masjid Abidin', `lokasi_makam`)
WHERE `sultan_id` = 278;

-- Terengganu | sultan #279 Sultan Ahmad I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Parit', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Zainal Abidin II', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '4 Julai 1830, dimakamkan di Makam Paya Bunga / Makam Sheikh Ibrahim', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membina benteng (parit) melindungi istana dan rakyat; memperkukuh pentadbiran syarak dengan melantik Yang di-Pertuan Muda mengganti Bendahara', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Bulang (puteri Raja Siak), puteri Sultan Mahmud Riwayat Shah, Che Hajar Abdullah (berketurunan Cina)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Daud (Sultan ke-6), Tengku Kalsom, Tengku Omar (Sultan Omar), Tengku Mahmud, Tengku Chik', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kawasan Paya Bunga, Kuala Terengganu', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Sheikh Ibrahim (Paya Bunga)', `lokasi_makam`)
WHERE `sultan_id` = 279;

-- Terengganu | sultan #280 Sultan Abdul Rahman
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Surau', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Adinda kepada Sultan Ahmad I', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1 Januari 1831, dimakamkan di Makam Sheikh Ibrahim', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pemerintahannya singkat, namun menekankan kesinambungan institusi Islam selepas mangkat abangnya', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yam Tuan Muda Tengku Abdullah, Tengku Lijah, Tengku Salmah', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Sheikh Ibrahim', `lokasi_makam`)
WHERE `sultan_id` = 280;

-- Terengganu | sultan #281 Sultan Daud
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Marhum Kampung Daik', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Ahmad I', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '31 Januari 1831, dimakamkan di Makam Sheikh Ibrahim', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Melantik kembali jawatan Bendahara Paduka Raja (Tengku Mansor) untuk menguatkan pentadbiran berasaskan syarak', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Sheikh Ibrahim', `lokasi_makam`)
WHERE `sultan_id` = 281;

-- Terengganu | sultan #282 Sultan Mansor II
UPDATE `sultans` SET `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Zainal Abidin II', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1836, dimakamkan di tanah perkuburan Sheikh Ibrahim', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menyambung tradisi pentadbiran Islam, walau perintah menghadapi perang saudara dengan Tengku Omar', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Muhammad (Sultan ke-8), Tengku Ngah, Tengku Musa, Tengku Maimunah, Tengku Mariam', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Sheikh Ibrahim', `lokasi_makam`)
WHERE `sultan_id` = 282;

-- Terengganu | sultan #283 Sultan Muhammad I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yam Tuan Telor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mansor II', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1839 di Kelantan', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pentadbiran berasaskan hukum syarak diteruskan walaupun singkat; menjadi contoh sultan muda yang berpegang kepada syariat', `sumbangan`),
  `ulama_sezaman_teks` = 'Abdullah Munshi (mencatatkan tentang baginda dalam kitabnya)'
WHERE `sultan_id` = 283;

-- Terengganu | sultan #296 Sultan Omar ibni Sultan Ahmad I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda, digelar "Tok Nyang"', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Ahmad I & Che Hajar Abdullah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '23 April 1876, usia 70 tahun', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menubuhkan Mahkamah Balai berasaskan hukum syarak; menekankan pembangunan sosioekonomi Islam melalui wakaf', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada zuriat, diganti anak saudara', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Hijau, Kuala Terengganu', `lokasi_istana`)
WHERE `sultan_id` = 296;

-- Terengganu | sultan #297 Sultan Ahmad II ibni Tengku Mahmud
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Baharu', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Tengku Mahmud & Tengku Dalam (anak saudara Sultan Omar)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '18 Disember 1881', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menyambung tradisi pemerintahan Sultan Omar, memperkukuh pengamalan hukum syarak', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Long, Tengku Andak, dan beberapa putera-puteri lain', `anak`)
WHERE `sultan_id` = 297;

-- Terengganu | sultan #298 Sultan Zainal Abidin III ibni Sultan Ahmad II
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bapa Pemodenan Terengganu', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Ahmad II & Tengku Kalsom', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '25 November 1918', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menggubal Undang-Undang Tubuh (Itqan al-Muluk Bi Ta''dil al-Suluk, 1911); memperkukuh Mahkamah Syariah; ketua agama Islam yang menolak campur tangan British', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ramai isteri (Tiada maklumat lengkap)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Termasuk Sultan Muhammad, Sultan Sulaiman, Sultan Ismail', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Maziah', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masjid Abidin', `lokasi_makam`)
WHERE `sultan_id` = 298;

-- Terengganu | sultan #299 Sultan Muhammad II ibni Sultan Zainal Abidin III
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Darat', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung Sultan Zainal Abidin III & Che Istana Hajjah Kelsom', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '11 April 1956', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meneruskan kesinambungan kepimpinan Islam di Terengganu; walaupun singkat, baginda terkenal menentang campur tangan penjajah demi kedaulatan umat Islam tempatan', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beberapa isteri (nama tidak dinyatakan)', `isteri`)
WHERE `sultan_id` = 299;

-- Terengganu | sultan #300 Sultan Sulaiman Badrul Alam Shah ibni Sultan Zainal Abidin III
UPDATE `sultans` SET `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Zainal Abidin III & Chik Asiah binti Ismail', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '24 September 1942', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menangani kebangkitan rakyat menentang British (1928); memelihara Islam walau berdepan cabaran penjajahan Jepun dan British', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Ali (putera sulung)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Maziah', `lokasi_istana`)
WHERE `sultan_id` = 300;

-- Terengganu | sultan #301 Tengku Ali ibni Sultan Sulaiman Badrul Alam Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Watik Billah al-Sultan Trengganu (oleh Jepun)', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu (sebagai Sultan lantikan Jepun)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung Sultan Sulaiman Badrul Alam Shah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '17 Mei 1996', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pelantikan oleh Jepun (tidak sah menurut Jumaah Pangkuan Negeri); baginda tetap dikenang kerana menuntut hak diraja hingga akhir hayat', `sumbangan`)
WHERE `sultan_id` = 301;

-- Terengganu | sultan #290 Sultan Ismail Nasiruddin Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang Dipertuan Agong IV (1965–1970)', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Zainal Abidin III & Che Maimunah binti Abdullah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '24 Januari 1907, Kuala Terengganu', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '20 September 1979, dimakamkan di Makam DiRaja Masjid Abidin, Kuala Terengganu', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekolah Melayu Kuala Terengganu, Malay College Kuala Kangsar (MCKK)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menentang Malayan Union; menubuhkan majlis Islam tempatan; Ketua Agama Islam Negeri; menyumbang dalam kebangkitan semangat rakyat Islam menentang penjajah', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Empat isteri: Che’ Wan Aminah, Tengku Tengah Zaharah, Tengku Intan Zaharah, Che’ Jarah', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Mahmud (kemudian menjadi Sultan Mahmud Al-Muktafi Billah Shah) dan lain-lain', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Maziah', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Masjid Abidin', `lokasi_makam`)
WHERE `sultan_id` = 290;

-- Terengganu | sultan #291 Sultan Mahmud Al-Muktafi Billah Shah
UPDATE `sultans` SET `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Ismail Nasiruddin Shah & Tengku Tengah Zaharah binti Tengku Omar', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '29 April 1930, Kuala Terengganu', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '14 Mei 1998, dimakamkan di Makam Diraja Masjid Al-Muktafi Billah Shah', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekolah Melayu, Crown Grammar School, belajar di England (1949–1954) dalam bidang perikanan', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ketua agama Islam negeri; mengembangkan pendidikan Islam; menunaikan haji bersama Sultan Selangor (1984)', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiga: Tengku Bariah, Tengku Besar Sharifah Nong Asegaff, Cik Khadijah', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuanku Mizan Zainal Abidin (kemudian menjadi Sultan Terengganu) dan anak-anak lain', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Maziah', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Masjid Al-Muktafi Billah Shah', `lokasi_makam`)
WHERE `sultan_id` = 291;

-- Terengganu | sultan #304 KDYMM Al-Wathiqu Billah Tuanku Mizan Zainal Abidin Ibni Al-Marhum Sult
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Agong XIII (2006–2011); Sultan Terengganu ke-16', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Terengganu', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mahmud Al-Muktafi Billah Shah & Tengku Besar Sharifah Nong Asegaff', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '22 Januari 1962, Istana Al-Muktafi, Kuala Terengganu', `tarikh_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekolah Rendah Sultan Sulaiman II, Sekolah Menengah Sultan Sulaiman, Geelong Grammar School (Australia), Royal Military Academy Sandhurst (England), Ijazah Sarjana Muda Hubungan Antarabangsa (London)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ketua Agama Islam Negeri; menubuhkan Yayasan Diraja Sultan Mizan (2005) untuk kebajikan, penyelidikan agama, budaya, dan zakat; sering turun padang solat bersama rakyat; menekankan nilai Islam dalam pentadbiran', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuanku Nur Zahirah', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Nadhirah Zahrah, Tengku Muhammad Ismail, Tengku Muhammad Mua’az, Tengku Fatimatuz Zahra’', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Syarqiyyah, Cendering', `lokasi_istana`)
WHERE `sultan_id` = 304;

-- Terengganu | manuskrip #21 Hikam Melayu
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pusat Kebangsaan Manuskrip Melayu, Perpustakaan Negara Malaysia', `lokasi_keberadaan`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hikam Melayu yang merupakan sebuah kitab tasawuf terbesar dan terawal menurut aliran Ahli Sunnah Wal Jamaah yang ditulis di dalam Bahasa Melayu. Ia merupakan syarah terhadap Matan Ḥikam karangan Imām Tāj al-Dīn ‘Aṭaāillāh al-Sakandary yang menurut aliran Shādhilī. Kitab ini banyak disalin, dicetak dan tersebar luas di seluruh rantau Melayu.', `sinopsis`)
WHERE `id` = 21;

-- Terengganu | manuskrip #212 Kitab Kifayah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perpustakaan Negara Malaysia & Perpustakaan Muzium Kesenian Islam Malaysia', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '27hb Jun 1726M', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '16hb Oktober 1880M', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah & Fiqh', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab al-Kifayah merupakan Kitab fiqh terbesar pertama dikarang oleh ulama Melayu tempatan di Terengganu, dan sehingga kini tiada bukti menunjukkan wujud kitab fiqh lain yang lebih awal ditulis di Semenanjung Tanah Melayu. Ia dikarang dengan merujuk kepada kitab yang muktabar dalam Mazhab Syafie seperti Tuḥfat al-Muḥtāj Bisyarḥ al-Minhāj (Ibnu Hajar al-Haytamī) iaitu seorang faqih yang berasal dari Mesir, Kitab Minhāj al-Ṭālibīn Wa ʻUmdah al-Muftīn yang dikarang oleh Muḥyi al-Dīn Abū Zakariyyā Yaḥyā lebih dikenali sebagai Imam al-Nawawi dan Kitab Baḥr al-Madhhab fi Furū’ Madhhab al-Imām al-Shāfi‘ī karangan Imam al-Ruyani. Kitab ini mengandungi perbahasan tentang rukun iman, rukun Islam, jenis-jenis Hukum Fikah Ke atas Perbuatan Manusia dan Perkara-perkara Yang Menyebabkan Menjadi Kafir, bab bersuci, solat dan ibadat-ibadat asas yang lain.', `sinopsis`)
WHERE `id` = 212;

-- Terengganu | manuskrip #329 Risalah fi Bayani Hukm al-Bai’ wa al-Riba
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perpustakaan Negara Malaysia, Perpustakaan Muzium Kesenian Islam Antarabangsa dan Khazanah Fataniyyah', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hari Isnin, 8 Rabiulawal 1234, bersamaan 4 Januari 1819', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh al-Muamalat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab ini mebahaskan tentang hukum hakam jual beli, riba, penipuan dalam jual beli, hukum menyorok barangan yang dijual dan beberapa hukum lain berkaitan jual beli dan riba.', `sinopsis`)
WHERE `id` = 329;

-- Terengganu | manuskrip #330 Mir’āt al-Mu’minīn wa Tazkirah li al-Ghāfilīn
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yala, Thailand', `lokasi_keberadaan`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh dan Tasawuf', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab Mir’āt al-Mu’minīn wa Tazkirah li al-Ghāfilīn yang dihasilkan oleh Tuan Bukit Bayas merupakan sebuah karya keilmuan yang membincangkan pelbagai dimensi kehidupan umat Islam berasaskan gabungan disiplin fiqh dan tasawuf. Kandungannya bukan sekadar menghuraikan ketetapan hukum agama, malah turut menekankan aspek pembinaan rohani melalui seruan kepada muhasabah dan usaha memperkukuh hubungan manusia dengan Allah SWT, sesama insan serta diri sendiri. Dari segi penyusunan, karya ini dibahagikan kepada lima bab utama yang membincangkan perkara-perkara berkaitan kehidupan dan amalan keagamaan. Perbincangan dimulakan dengan peringatan mengenai kematian bagi menyedarkan manusia tentang sifat sementara kehidupan di dunia. Seterusnya, kitab ini mengemukakan kejadian matahari dan bulan sebagai manifestasi keagungan serta kekuasaan Allah SWT. Bab-bab selanjutnya pula memberikan perhatian kepada beberapa persoalan amali dalam kehidupan Muslim, termasuk ketetapan berkaitan zakat, larangan pemakaian tertentu, keutamaan amalan bersedekah serta adab-adab yang perlu dipelihara ketika makan dan minum.', `sinopsis`)
WHERE `id` = 330;

-- Terengganu | manuskrip #331 Ma'arij al-Lahfan Lil Taraqqi Ila Haqaiq Al Irfan
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Koleksi Peribadi Prof Dr Syed Hadzrullatfi bin Syed Omar', `lokasi_keberadaan`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah yang membahaskan persoalan zahir dan batin menurut pemikiran dan pegangan Ahlus Sunnah wal Jamaah. Ia diberi judul yang agak panjang, sesuai dengan perbincangan dalamnya.', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab tasawuf dan panduan menyucikan jiwa dalam tulisan Jawi', `sinopsis`)
WHERE `id` = 331;

-- Kelantan | ulama #168 Syeikh Nuh bin Jamaluddin Al-Kelantani
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1314H / 1896M
Kelantan, Malaysia', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '29 Mei 1948 (1367H)', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["1919M","Guru Utama:","Tok Kenali (Kelantan), Tok Senggora (Makkah)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jawatan:
Guru Tahfiz di Madrasah Dar al-Ulum al-Diniah, Makkah sehingga akhir hayat.
Bidang Kepakaran:
Maklumat
Tajwid & Qiraat:
Diiktiraf dalam bidang Tajwid dan Qiraat, khususnya dalam pengajaran dan penulisan.', `sumbangan`)
WHERE `ulama_id` = 168;

-- Kelantan | ulama #235 Tuan Guru Nik Abdul Aziz Nik Mat
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keluarga Raja Jembal, Kelantan
Keluarga:
Isteri: Tuan Sabariah binti Tuan Ishak; Anak: 10 orang (5 lelaki, 5 perempuan)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1931
Kampung Pulau Melaka, Kelantan', `tarikh_tempat_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pondok Tok Kenali, Kubang Kerian; Pondok Haji Abbas, Jerteh, Terengganu","Pendidikan Tinggi:","Darul Ulum Deoband, India; Kursus Tafsir di Lahore, Pakistan; Universiti Al-Azhar, Mesir (Ijazah Sarjana)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kerjaya Awal:
Guru agama di Madrasah Darul Anuar, pengawas kelas dewasa
Jawatan Politik:
Menteri Besar Kelantan (1990-2013), Pesuruhjaya PAS Kelantan, Ketua Ulama PAS Pusat, Ahli Parlimen
Penglibatan Dakwah:
Kuliah agama di masjid, halaqah, ceramah umum, pengajaran berterusan tanpa mengira tempat atau imbuhan
Metode Dakwah:
Bil-hikmah (kebijaksanaan), al-mauidzatil hasanah (nasihat baik), perbincangan beradab, pendekatan realiti
Prinsip Dakwah:
Dakwah tanggungjawab semua Muslim (fardhu ain), adil, bijaksana, strategi tersusun, bahasa mudah difahami
Sumbangan Sosial:
Memerangi khurafat & bidaah, menekankan pendidikan agama, memperkenal adab Islam dalam majlis, memperkukuh institusi kewangan Islam
Sumbangan Politik:
Pentadbiran berasaskan syariah, penegakan syariat Islam, mewajibkan pemakaian menutup aurat bagi wanita Islam dalam sektor awam dan swasta di Kelantan
Keperibadian:
Ikhlas, zuhud, tidak mengharapkan ganjaran, menolak gelaran “ulama” secara formal, menginfakkan diri sepenuhnya untuk Islam
Falsafah Pembangunan:
Pembangunan berasaskan Islam, menolak model pembangunan Barat, menekankan tauhid sebagai asas pembinaan masyarakat
Karya & Rujukan:
Tafsir Surat Hud, Muhammad Bukan Nasionalis, Tazkirah Sirah Nabawiyah, Peringkat Dakwah Nabi', `sumbangan`)
WHERE `ulama_id` = 235;

-- Kelantan | ulama #170 Muhamad Yusof bin Ahmad
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1868M / 1287H
Kampung Kenali, Mukim Kubang Kerian, Kota Bharu, Kelantan', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Umur Meninggal:
65 tahun', `tarikh_tempat_meninggal`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jawatan:
- Ketua Pelajaran Agama di bawah MAIK
- Pengerusi dan Ahli Dewan Ulama Kelantan', `sumbangan`)
WHERE `ulama_id` = 170;

-- Kelantan | ulama #237 Tuan Guru Dato’ Haji Muhammad Nor Penambang
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak sulung Haji Ibrahim bin Haji Yusof (bekas Mufti Kelantan 1927–1941)
Isteri:
Hajjah Nik Zainab dan seorang lagi (dua balu)
Anak:
13 orang
Cucu:
79 orang', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '20 Ogos 1905 (19 Jamadil Akhir 1323H)
Pasar Lido, Kota Bharu, Kelantan', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Usia Semasa Wafat:
81 tahun', `tarikh_tempat_meninggal`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jawatan/Peranan:
• Qadhi Kelantan — 1937 — Berkhidmat sebagai Qadhi atas perkenan Sultan Ismail.
• Mufti Khas/Istana — 1941–1944 — Penasihat agama kepada Sultan Ismail.
• Tenaga Pengajar Jami’e Merbai — 1945 — Mengajar pelbagai bidang agama.
• Pengajar Kelas Tahfiz, Masjid Negara — 1965–1968 — Melatih generasi awal tahfiz di Malaysia, antaranya Abu Hassan Din al-Hafiz.
• Mufti Kerajaan Kelantan (ke-9) — 1968–1987 — Membawa pembaharuan institusi fatwa, memperkukuh Jemaah Ulama’, keluarkan fatwa-fatwa semasa dan komprehensif.
• Pengerusi Jemaah Ulama’ — 1968–1987 — Memimpin mesyuarat fatwa, memperkenal budaya rujukan kitab, menggalak ijtihad dan mengelak taqlid buta.
• Pengerusi Mahkamah Rayuan Syariah — 1968–1987 — Terlibat dalam urusan kehakiman syariah.
• Ahli Majlis Penasihat Raja & Majlis Perajaan Negeri — 1968–1987 — Memberi nasihat agama kepada istana dan negeri.', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Che Siti, Banggol, Kota Bharu, Kelantan', `makam`)
WHERE `ulama_id` = 237;

-- Kelantan | ulama #172 Haji Abdullah bin Haji Abdul Rahman bin Che Wan bin Senik bin Haji Muh
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '11 Februari 1933
Pondok Lubok Tapah, Kelantan Darulnaim', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '2008 (umur 75 tahun)', `tarikh_tempat_meninggal`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anugerah:
Tokoh Maal Hijrah Peringkat Negeri Kelantan (2005)
Jawatan Penting:
Anggota Jemaah Ulamak Majlis Agama Islam Negeri Kelantan (1969-2008)', `sumbangan`)
WHERE `ulama_id` = 172;

-- Kelantan | sultan #202 Long Yunus bin Long Sulaiman
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang Dipertuan', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Pengasas Kesultanan; bapa Long Muhammad, Long Jenal', `susur_galur`)
WHERE `sultan_id` = 202;

-- Kelantan | sultan #203 Tengku Muhammad bin Tuan Dalam
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Mansur I Terengganu', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Menantu Long Yunus; isteri: Cik Wan Teh binti Long Yunus', `susur_galur`)
WHERE `sultan_id` = 203;

-- Kelantan | sultan #204 Long Muhammad bin Long Yunus
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad I', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Dikenali Marhum Mandul; tiada anak', `susur_galur`)
WHERE `sultan_id` = 204;

-- Kelantan | sultan #205 Long Jenal @ Long Zainal bin Long Yunus
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang Dipertuan', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Juga bergelar Raja Bendahara', `susur_galur`)
WHERE `sultan_id` = 205;

-- Kelantan | sultan #206 Tuan Senik bin Long Tan @ Long Hitam
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad II', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Tuan Senik Mulut Merah / Kampung Sireh; mangkat sebagai Marhum Mulut Merah', `susur_galur`)
WHERE `sultan_id` = 206;

-- Kelantan | sultan #207 Tuan Sulung @ Tuan Ahmad @ Long Sulung @ Long Ahmad
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ahmad', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Digelar Sultan Tengah / Marhum Tengah', `susur_galur`)
WHERE `sultan_id` = 207;

-- Kelantan | sultan #208 Tuan Kundur bin Tuan Ahmad @ Long Kundur
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad III', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Digelar Raja Bendahara / Sultan Bongsu / Marhum Bongsu', `susur_galur`)
WHERE `sultan_id` = 208;

-- Kelantan | sultan #209 Tuan Mansur bin Tuan Ahmad @ Long Mansur
UPDATE `sultans` SET `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Tiada anak', `susur_galur`)
WHERE `sultan_id` = 209;

-- Kelantan | sultan #210 Tuan Senik bin Tuan Kundur @ Long Senik
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad IV', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Dari 1910, gelaran berubah dari "Tuan" ke "Tengku"', `susur_galur`)
WHERE `sultan_id` = 210;

-- Kelantan | sultan #211 Tengku Ismail bin Tengku Senik
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ismail', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Tiada anak; mangkat zaman Jepun/Thai', `susur_galur`)
WHERE `sultan_id` = 211;

-- Kelantan | sultan #212 Tengku Ibrahim bin Tengku Senik
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ibrahim', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Putera kedua Sultan Muhammad IV', `susur_galur`)
WHERE `sultan_id` = 212;

-- Kelantan | sultan #213 Tengku Yahya Petra bin Tengku Ibrahim
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Yahya Petra', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hubungan / Nota Utama:
Jadi Yang di-Pertuan Agong ke-6 (1975–1979)', `susur_galur`)
WHERE `sultan_id` = 213;

-- Kelantan | sultan #214 Tengku Ismail Petra bin Tengku Yahya Petra
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ismail Petra', `gelaran`)
WHERE `sultan_id` = 214;

-- Kelantan | manuskrip #220 At-Thariqatul Ishlahiyah liman Aradad Dun-ya wal Akhirah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Wah Shong Press, Alor Star (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pagi 23 Syaaban 1361 H di Darul Ishlah, Mekah (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Amalan / Wirid / Doa', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membicarakan wirid pagi dan petang, doa selepas sembahyang, serta doa dalam perjalanan. Ia turut menyenaraikan doa yang biasa diamalkan oleh Tok Kenali dan perisai diri dari Kiyai Shalih al-Juhuri (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 220;

-- Kelantan | manuskrip #221 An-Najmut Thali' fi Qira-atin Nafi'
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Mathba''ah al-Hikmah, Kota Bharu, Kelantan (Jawi Nusantara, 2014; Saad, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selesai pada bulan Syawal 1361 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1361 H (Saad, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ilmu Tajwid / Qiraat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membicarakan kaedah tajwid dan ilmu membaca al-Quran yang dipetik daripada kitab Fathul Mu''thi. Penulis turut merekodkan senarai nama guru-gurunya di Mekah dan Madinah pada bahagian pendahuluan (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 221;

-- Kelantan | manuskrip #222 Tazkiratul Ghafilin mim man lahu 'Umril Arba'in
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Tu Ah Sung Press (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '16 Zulkaedah 1369 H (di Masjid al-Haram). Ditulis kembali pada 29 Rabiulakhir 1370 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tafsir / Hadis / Nasihat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merangkumi tafsiran beberapa surah dan ayat al-Quran serta syarah hadis yang ditujukan sebagai peringatan khusus kepada mereka yang berumur 40 tahun dan persediaan buat golongan remaja (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 222;

-- Kelantan | manuskrip #223 Al-Mashabih
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Mathba''ah Al-Ahmadiah, Singapura (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selesai pada 1 Muharam 1371 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Rahsia Asma''', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengandungi syarahan dari Dar al-Ishlah tentang peringkat manusia, perlindungan dari tipu daya iblis, penjelasan Hadis Syamail Tirmizi, serta keterangan bagi mereka yang ke Mekah dan rahsia Asma'' (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 223;

-- Kelantan | manuskrip #225 Risalah ar Rafiqil Watsiq li Rabbil Qarib (termasuk Al-Malja' min Asya
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh The United Press, Pulau Pinang (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selesai pada 28 Muharam 1376 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Amalan Hikmah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memperkenalkan 25 amalan berfaedah untuk keselamatan dunia dan akhirat, termasuk amalan tahan peluru dari Haji Muhammad Thaiyib dan amalan daripada Kiyai Haji Salleh Penghulu Johor (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 225;

-- Kelantan | manuskrip #227 Risalah Mekah wal Madinah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Mathba''ah The United Press, Pulau Pinang (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '10 Zulhijjah 1377 H (ditulis kali kedua pada 20 Zulhijjah 1377 H) (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah / Geografi Islam', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membincangkan asal-usul, sejarah, kelebihan, nama, dan tempat terkenal di Mekah serta Madinah seperti Arafah dan Mina. Mengandungi kata aluan Dr. Burhanuddin al-Helmi (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 227;

-- Kelantan | manuskrip #229 Islam dan Rahsia
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Mathba''ah Al-Hikmah, Kelantan (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selesai pada 27 Ramadan 1379 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah Islam / Dakwah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Penjelasan berkenaan Islam dari segi sejarah penyebaran, pasang surut umatnya, pemikiran, serta pelbagai doa dan amalan yang mustajab di bahagian akhir karya (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 229;

-- Kelantan | manuskrip #231 Risalah Pembinaan Ruhani dan Kebendaan
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Percetakan Al-Ahliah, Kota Bharu, Kelantan (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekitar tahun 1393 H / 1973 M berdasarkan catatan izin terbitan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah / Panduan Ibadah Haji', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Gambaran ringkas tentang keindahan dan pentadbiran Mekah dan Madinah sejak era Raja Abdul Aziz hingga Raja Faisal, beserta bacaan khusus ketika di Arafah (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 231;

-- Kelantan | manuskrip #233 Risalah Anwaril Mashabih
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh Al-Ahliah Sendirian Berhad, Kota Bharu (Jawi Nusantara, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selesai pada 17 Jamadilakhir 1399 H (Jawi Nusantara, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan (Jawi Nusantara, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tauhid / Fiqh / Tasawuf', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bertujuan memperkukuh pengetahuan dalam tiga cabang utama ilmu Islam (Tauhid, Fiqh, Tasawuf) dan ia dimulakan dengan beberapa rangkap syair nasihat yang dihadiahkan kepada para jemaah haji (Jawi Nusantara, 2014).', `sinopsis`)
WHERE `id` = 233;

-- Johor | ulama #159 Raja Ali Kelana bin Sultan Muhammad Yusuf al-Ahmadi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad Yusuf al-Ahmadi (ayah), Raja Ali (datuk), Raja Jaafar (nenda), Raja Haji asy-Syahidu fi Sabilillah (atuk), Upu Daeng Celak (buyut)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1860 Masehi; Tiada maklumat tentang tempat lahir', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '4 Disember 1927 Masehi, di rumahnya di Jalan Teberau, Johor Bahru', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["1- Pendidikan Asas di Riau","\\u2022 mempelajari Islam, bahasa Melayu, bahasa Arab dan adat kebangsawanan Melayu","2- Pendidikan di Mekah","\\u2022 mendalami thariqat Naqsyabandiyah dan lain-lain"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Syeikhul Islam di Johor
• Aktif dalam politik dan dakwah
• Menulis beberapa karya berkenaan tasawuf dan hukum', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1- Pohon Perhimpunan Pada Menyatakan Peri Perjalanan
2- Perhimpunan Pelakat
3- Bughyatul Ani fi Hurufil Maani
4- Rencana Mudah Pada Mengenal Diri Yang Indah
5- Kesempurnaan Yang Lima Bagi Islam Menerima
6- Kumpulan Ringkas', `karya_manuskrip`),
  `kesultanan_berkaitan` = 'Sultan Abu Bakar Johor (1868–1895),
Sultan Ibrahim Johor (1895–1927),
Sultan Sulaiman Badrul Alam Shah II Riau-Lingga (1857–1883),
Sultan Abdul Rahman Muazzam Shah II Riau-Lingga (1885–1911).
https://wadahdbp.my/titisan-pena/raja-ali-kelana-pewaris-yamtuan-muda-riau-terakhir/?utm_source=chatgpt.com'
WHERE `ulama_id` = 159;

-- Johor | ulama #240 Tuan Guru Haji Abu Bakar al-Muari
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Haji Abu Bakar bin Haji Hasan al-Muari bin Haji Ahmad bin Anggak bin Dato’ Sijo Bukit Moh
(atau Dato’ Hijau Bukit Mor – terdapat dua versi menurut sumber)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1875M / 1292H, di Muar Bandar Maharani, Johor Darul Ta’zim. Terdapat juga pandangan mengatakan tarikh lahir beliau ialah pada tahun 1877M / 1294H
tuan guru haji abu bakar bin haji hasan muari [1875-1938m]; tokoh ulama muar.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1938M
tuan guru haji abu bakar bin haji hasan muari [1875-1938m]; tokoh ulama muar.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Belajar di Mekah sejak usia 6 tahun (1881M\\/1883M)","\\u2022 Menghabiskan masa selama 24\\u201334 tahun menuntut ilmu di Mekah","\\u2022 Guru beliau ialah Syeikh Ahmad bin Muhammad Yunus Lingga (Hadis), Syeikh Abdullah bin Qasim al-Sanquri (Qiraat) dan Syeikh Muhammad Nur al-Fathani (Falak)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Kadi Muar (1909M), Mufti Johor (1915M)
• Pengasas Madrasah al-cArabiyah al-Khariyah (1916M)
• Pengasas Madrasah Logatul cArabiah as-Saadiah (1935M)
• Menggubal Undang-Undang Jam’iyah Bandar Maharani (1925M)
• Penentang pengaruh Kaum Muda & peneguh Kaum Tua
• Pakar rujuk dan pendidik ramai ulama setempat
• Penyusun karya-karya agama, sosial, budaya dan pendidikan', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mustika ‘Ajaib, Hikayat Kadi Dengan Harami, Majlis Uraian Muar – Johor, Ilmu Falak; Syarah Nazham al-Fadhil Abi al-Hasan cAli bin Abi ar-Rijal alKatib al-Qairuwani dan Jangka Rampaian, https://www.researchgate.net/publication/323613027_TUAN_GURU_HAJI_ABU_BAKAR_BIN_HAJI_HASAN_MUARI_1875-1938M_TOKOH_ULAMA_MUAR', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak disebut secara spesifik, namun kemungkinan besar di Muar, Johor Darul Ta’zim', `makam`),
  `kesultanan_berkaitan` = 'Tuan Guru Haji Abu Bakar bin Haji Hasan al-Muari (1875–1938) hidup pada penghujung pemerintahan Sultan Abu Bakar (1862–1895) dan sebahagian besar hayat dewasanya berada di bawah pemerintahan Sultan Ibrahim ibni Sultan Abu Bakar (1895–1959). Oleh itu, perkembangan intelektual dan sumbangan beliau terhadap institusi agama di Johor berlaku terutamanya dalam era pemerintahan Sultan Ibrahim.
Kesultanan Johor: Era pemerintahan Sultan Abu Bakar (1862–1895M) dan Sultan Ibrahim (1895–1959M)'
WHERE `ulama_id` = 240;

-- Johor | ulama #241 Kiai Haji Ahmad Shah
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayah: Abdul Jabar (ahli sufi, berasal dari Demak, Indonesia); Datuk: Omar bin Othman; Nenek: Marwiyah binti Abdul Ghafur', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1901, Kampung Rimba Terjun, Pontian, Johor', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '5 November 1971, Kampung Rimba Terjun, Pontian, Johor', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan asas agama dari ayah beliau sendiri iaitu Pak Imam Jabar, Beliau bersekolah di Sekolah Melayu Rimba Terjun (1909), turut menimba ilmu di Sumatera, Medan, Deli, dan Jawa (1927\\u20131930). Kiai Haji Ahmad Shah pernah berguru di Damsyik dan Mekah. Antara gurunya ialah Syaikh Ahmad Khatib al-Sambasi"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'i- Kadi di beberapa daerah Johor; Kadi Besar Johor
ii- Memperkenalkan dan memimpin tarekat Qadiriyah-Naqsyabandiah
iii- Membina surau/masjid dan pusat pengajian di Pontian
iv- Menjadi penasihat Sultan Johor
v- Penulis karya ilmu fardu ain, mengembangkan pendidikan Islam & sosial, guru silat (Silat Cimande)
vi- dilantik sebagai penasihat Sultan Ibrahim', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab Rohaniah (1946)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masjid Haji Ahmad Shah, Kampung Rimba Terjun, Pontian, Johor', `makam`),
  `kesultanan_berkaitan` = 'Kiai Haji Ahmad Shah bin Abdul Jabar (1901–1971) hidup pada zaman pemerintahan Sultan Ibrahim ibni Sultan Abu Bakar (1895–1959) dan Sultan Ismail ibni Sultan Ibrahim (1959–1981). Namun demikian, sebahagian besar sumbangan beliau dalam pentadbiran agama Islam Johor, termasuk sebagai Kadi Besar Johor dan pemimpin Tarekat Qadiriyyah-Naqsyabandiyyah, berlangsung pada era pemerintahan Sultan Ibrahim.
Rujuk artikel bertajuk “Kiai Haji Ahmad Shah: Peranannya dalam Memantapkan Perkembangan Islam di Johor”'
WHERE `ulama_id` = 241;

-- Johor | ulama #162 Tuan Guru Haji Muhammad Yassin bin Muhammad
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Muhammad Yassin bin Muhammad; menadah kitab kepada Tuan Guru Haji Abu Bakar bin Haji Hasan al-Muari bin Haji Ahmad bin Anggak bin Datuk Sijo Bukit Moh', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1902 di Siak, Sumatera, Indonesia', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal di Muar, Johor pada 11 November 1975 ketika berusia 76 tahun
Sumber artikel bertajuk: Sumbangan Dan Legasi Tuan Guru Haji Muhammad Yassin Dalam Bidang Dakwah
Sumber Artikel bertajuk: Ketokohan Haji Muhammad Yassin', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Tuan Guru Haji Muhammad Yassin bin Muhammad menerima pendidikan agama secara tradisional sejak usia muda melalui didikan keluarga dan pengajian dengan ulama tempatan, khususnya Tuan Guru Haji Abu Bakar bin Haji Hasan al-Muari. Berbeza dengan sebahagian ulama sezamannya yang melanjutkan pengajian ke Mekah, beliau banyak memperoleh pendidikan di tanah air sendiri, terutama di Johor. Latar pendidikan tersebut membentuk pemikiran beliau sehingga berjaya melahirkan institusi pendidikan Islam yang berpengaruh di Muar dan Johor amnya.","Sumber Artikel bertajuk: Ketokohan Haji Muhammad Yassin"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pendakwah hebat di daerah Muar; mengajar kitab Tasawwuf dan Ilmu Tauhid; mengasaskan Sekolah Menengah Md. Yassin dan Sekolah Arab Saadiah', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'i-Himpunan Doa dan Amalan Harian
ii-Salawat Fateh', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Bakri, Muar, Johor', `makam`),
  `kesultanan_berkaitan` = 'i- Sultan Ibrahim ibni Sultan Abu Bakar
Memerintah 7 September 1895 – 8 Mei 1959.
Baginda merupakan Sultan Johor sepanjang tempoh kelahiran, zaman kanak-kanak, pendidikan, dan sebahagian besar kehidupan dewasa Muhammad Yassin. Pada zaman pemerintahan baginda, Johor mengalami proses pemodenan yang pesat, termasuk perkembangan sistem pendidikan agama, sekolah Melayu, pentadbiran moden, dan institusi keagamaan.
ii- Sultan Ismail ibni Sultan Ibrahim
Memerintah 8 Mei 1959 – 10 Mei 1981.
Muhammad Yassin melalui kira-kira 16 tahun terakhir hayatnya (1959–1975) di bawah pemerintahan Sultan Ismail. Pada era ini, Johor berada dalam Persekutuan Tanah Melayu (1957) dan kemudiannya Malaysia (1963), dengan pembangunan institusi agama dan pentadbiran negeri diteruskan.
Sumber: Sejarah Kesultanna Johor, https://kemahkotaan.johor.gov.my/pengenalan/sejarah-kesultanan-johor/?utm_source=chatgpt.com'
WHERE `ulama_id` = 162;

-- Johor | ulama #197 Mohd Lazim bin Mohd Saim
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Datuknya Haji Ariff dari Kampung Kuncin, Kendal, Jawa Tengah', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1916 M di Kampung Parit Besar, Bagan, Batu Pahat, Johor', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '5 Januari 1990, tempat: tiada maklumat lengkap', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Sekolah Agama Bagan, Madrasah al-Bayan al-Arabiah, Madrasah Haji Taib, Madrasah al-Junid Singapura, Kuliyyah al-Attas Johor Bahru, Kuliah al-Bidadari Singapore"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Guru, pengasas Madrasah Arabiah di Kluang, Pengerusi Kesatuan Guru Bahasa Arab Johor, ahli Majlis Mesyuarat Agama Islam Johor', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Buku Ta’lim al-Lughat al-Arabiah, teks rujukan pelajaran bahasa Arab di sekolah-sekolah Negeri Johor (setakat ini gagal dikesan)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Kampung Melayu, Kluang', `makam`),
  `kesultanan_berkaitan` = 'Tuan Guru Haji Mohd Lazim bin Mohd Saim (1916–1990) hidup pada zaman pemerintahan tiga orang Sultan Johor, iaitu Sultan Ibrahim ibni Sultan Abu Bakar (1895–1959), Sultan Ismail ibni Sultan Ibrahim (1959–1981) dan Sultan Iskandar ibni Sultan Ismail (1981–2010). Sebahagian besar sumbangan beliau dalam bidang pendidikan Islam Johor berlangsung pada era pemerintahan Sultan Ibrahim dan Sultan Ismail.'
WHERE `ulama_id` = 197;

-- Johor | sultan #403 Sultan Abu Bakar Ibn Daeng Ibrahim
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Temenggong Johor (1862–1868), Maharaja Johor (1868–1886), dan Sultan Johor (1886–1895)
Selain itu, baginda dikenali secara meluas dengan gelaran kehormat "Bapa Pemodenan Johor"
Sumber: https://kemahkotaan.johor.gov.my/pengenalan/sejarah-kesultanan-johor/?
History of Johor Sultanate', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda ialah putera kepada Temenggong Daeng Ibrahim ibni Temenggong Abdul Rahman, pengasas kekuasaan Wangsa Temenggong di Johor. Wangsa Temenggong mengambil alih pemerintahan Johor pada pertengahan abad ke-19 sebelum pengiktirafan rasmi gelaran Sultan pada tahun 1886 (Winstedt, 1992)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '3 Februari 1833 di Istana Lama, Teluk Belanga, Negeri-negeri Selat (Singapura)
Sumber: "Abu Bakar of Johor - Wikipedia"', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '4 Jun 1895 (ketika berusia 62 tahun) akibat penyakit radang paru-paru (pneumonia) di Bailey''s Hotel, South Kensington, London, United Kingdom
Sumber: "Abu Bakar of Johor - Wikipedia"', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda dididik oleh guru tempatan dalam bidang agama Islam dan Adat Melayu pada usia muda. Baginda kemudiannya dimasukkan ke sekolah Melayu Teluk Belanga yang diuruskan oleh mubaligh Reverend Benjamin Peach Keasberry, di mana baginda berjaya menguasai bahasa Inggeris yang fasih serta menimba pengetahuan mengenai adab dan budaya Barat.
Sumber: "Abu Bakar of Johor - Wikipedia"', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Memodenkan pentadbiran Johor berasaskan sistem birokrasi moden.
2. Menukar nama Iskandar Puteri kepada Johor Bahru (1866).
3. Menggubal Undang-Undang Tubuh Kerajaan Johor 1895, iaitu perlembagaan bertulis pertama bagi sebuah negeri Melayu.
4. Menubuhkan pelbagai jabatan kerajaan seperti Jabatan Tanah, Perbendaharaan, Polis, Pendidikan dan Perubatan.
5. Mengukuhkan hubungan diplomatik dengan British tanpa kehilangan kedaulatan negeri.
6. Mengembangkan ekonomi lada hitam dan gambir melalui Sistem Kangchu.
7. Menubuhkan Askar Timbalan Setia Negeri Johor (Johor Military Forces).
Sumber: https://kemahkotaan.johor.gov.my/pengenalan/sejarah-kesultanan-johor/?
History of Johor Sultanate', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Mahmoodiah, Johor Bahru', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Antara ulama besar dan cendekiawan Islam sezaman di Johor yang banyak membantu baginda termasuklah Dato'' Syed Salim bin Ahmad Al-Attas (Mufti) dan Dato'' Haji Abdul Rahman (Kadi), di mana kedua-duanya turut menjadi penandatangan rasmi Undang-undang Tubuh Kerajaan Johor 1895 .
Sumber: "Constitution of Johor - Wikipedia" – Merujuk kepada rekod ulama besar (Mufti dan Kadi) yang meneliti serta menandatangani Undang-Undang Tubuh Kerajaan Johor pada 1895.
Selain itu, Syeikhul Islam Johor Syeikh Raja Ali Kelana al-Ahmadi (1860-1927 M) dan Tuan Guru Haji Abu Bakar bin Haji Hasan al-Muari (1875-1938 M) juga hidup pada zaman pemerintahan baginda.'
WHERE `sultan_id` = 403;

-- Johor | sultan #193 Sultan Ibrahim ibni Almarhum Sultan Abu Bakar
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Masyhur
Sumber: Sultan of Johor. (n.d.). In Wikipedia', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dinasti Temenggong, sebahagian daripada Kesultanan Johor
Sumber: The Sovereign Evolution of Johor: A Comprehensive Analysis of the House of Temenggong and the Reign of His Majesty Sultan Ibrahim. (n.d.).', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '17 September 1873
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '8 Mei 1959
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda dihantar melanjutkan pelajaran ke Eropah pada usia 17 tahun oleh ayahandanya untuk menimba pengalaman pentadbiran.
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memajukan pelajaran Islam/Agama, menubuhkan sekolah agama, penaung Pakatan Bahasa Melayu Di-Raja
Infrastruktur & Pembangunan: Menyiapkan laluan kereta api Johor (1908) dan Tambak Johor (1924) yang menghubungkan Johor Bahru dan Singapura. Baginda juga menyiapkan Bangunan Sultan Ibrahim di Bukit Timbalan pada tahun 1941
Sumber:
Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.
Pendidikan & Agama: Memperkenalkan Enakmen Pendidikan Wajib 1902 untuk mewajibkan pendidikan kepada kanak-kanak dan merasmikan pembukaan Masjid Abu Bakar pada 2 Februari 1900.
Sumber:
Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.
Pentadbiran Negara: Mempertahankan kedaulatan Johor dengan melantik D.G. Campbell hanya sebagai Penasihat Am pada tahun 1910, berbeza dengan status Penasihat Residen di negeri lain, dan memastikan pegawai Melayu mempunyai status yang sama dengan pegawai British
Sumber:
Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). History of the Johor Sultanate.', `sumbangan`),
  `ulama_sezaman_teks` = '1- Syeikhul Islam Johor Syeikh Raja Ali Kelana al-Ahmadi (1860-1927 M)
2- Tuan Guru Haji Abu Bakar bin Haji Hasan al-Muari (1875-1938 M) juga hidup pada zaman pemerintahan baginda.
3- Kiai Haji Ahmad Shah (1901-1971)'
WHERE `sultan_id` = 193;

-- Johor | sultan #194 Sultan Ismail Ibni Almarhum Sultan Ibrahim
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Khalidi (The Everlasting) dan turut dikenali secara mesra sebagai "Lau Sultan" (Sultan Tua) oleh masyarakat Cina di Johor (Ismail of Johor - Wikipedia, n.d.)', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda merupakan putera sulung yang masih hidup kepada Sultan Ibrahim Ibni Al-Marhum Sultan Abu Bakar dan isteri pertamanya, Sultanah Ungku Maimunah binti Ungku Abdul Majid, serta berasal daripada keturunan Dinasti Temenggong (History of the Johor Sultanate)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '28 Oktober 1894 di Istana Semayam, Johor Bahru (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '10 Mei 1981 di Wad Diraja Hospital Besar (kini Hospital Sultanah Aminah), Johor Bahru (The Sovereignty of Modernization, n.d.)', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menerima pendidikan awal di sebuah sekolah Melayu di Johor Bahru sebelum dihantar ke England pada tahun 1904 di mana baginda belajar di Rose Hill School (Tunbridge Wells), Aldeburgh Lodge School (Suffolk), Roydon Hall (Norfolk), dan Christ Church di Oxford (The Sovereignty of Modernization, n.d.). Baginda pulang ke Johor pada 1910 dan mendaftar di Maktab Melayu Kuala Kangsar (MCKK), Perak selama tiga tahun sebelum kembali semula ke England pada tahun 1913 untuk pendidikan tertiari (The Sovereignty of Modernization, n.d.)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pembangunan Politik & Ekonomi:
· Merasmikan Kongres Melayu pada 11 Mei 1946 di Istana Besar Johor Bahru yang membawa kepada penubuhan UMNO (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.).
· Menubuhkan Perbadanan Pembangunan Ekonomi Negeri Johor (PKENJ yang kini dikenali sebagai JCorp), Lembaga Kemajuan Johor Tenggara (KEJORA), dan projek Johor Barat untuk memacu industri dan ekonomi negeri (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.).
· Memberi sokongan padu kepada penempatan semula rancangan tanah persekutuan di bawah FELDA dan FELCRA (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.).
Infrastruktur & Agama:
· Mendorong pembangunan Pelabuhan Pasir Gudang dan memulakan operasi Lapangan Terbang Senai pada tahun 1973 (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.).
· Menubuhkan Majlis Agama Islam Johor bagi mengembangkan syiar Islam di negeri itu (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.).
Pendidikan & Kebajikan:
· Menjadi Canselor pertama Universiti Teknologi Malaysia (UTM) pada tahun 1975 (Ismail of Johor - Wikipedia, n.d.).
· Memainkan peranan penting dalam menubuhkan Zoo Johor dan seterusnya menyerahkan pengurusannya kepada Kerajaan Negeri pada 1 April 1962 untuk dibuka kepada awam (The Sovereignty of Modernization, n.d.)', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Mahmoodiah, Johor Bahru (History of the Johor Sultanate, n.d.; The Sovereignty of Modernization, n.d.)', `lokasi_istana`),
  `ulama_sezaman_teks` = '1- Kiai Haji Ahmad Shah (1901-1971)
2- Tuan Guru Haji Muhammad Yassin bin Muhammad
(1902-1975)
3- Tuan Guru Haji Mohd Lazim (1916-1990)'
WHERE `sultan_id` = 194;

-- Johor | sultan #404 Sultan Iskandar ibni Sultan Ismail
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Johor, Yang di-Pertuan Agong Malaysia ke-8
Sumber: https://tunkuismail.com/almarhum-sultan-iskandar-sentiasa-dalam-ingatan-bangsa-johor/
Almarhum Sultan Iskandar Sentiasa Dalam Ingatan Bangsa Johor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri dan Jajahan Takluk Johor Darul Ta''zim, meliputi seluruh wilayah Johor sebagaimana diperuntukkan dalam Undang-Undang Tubuh Kerajaan Johor.
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung kepada Sultan Ismail ibni Sultan Ibrahim dan Sultanah Aminah. Baginda merupakan cucunda kepada Sultan Ibrahim ibni Sultan Abu Bakar daripada Wangsa Temenggong Johor
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '8 April 1932
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '22 Januari 2010
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pendidikan awal di Sekolah Rendah Ngee Heng, Johor Bahru; pendidikan menengah di English College, Johor Bahru; melanjutkan pelajaran di Trinity Grammar School, Australia (1952); kemudian mengikuti pengajian di Isle of Wight, United Kingdom.
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '(1) Memperkukuh pembangunan ekonomi dan perindustrian Johor; (2) menyokong pembangunan Pelabuhan Pasir Gudang, kawasan perindustrian dan infrastruktur; (3) merasmikan pembangunan Iskandar Malaysia sebagai projek pembangunan strategik Johor; (4) menjadi Canselor Universiti Teknologi Malaysia mulai 1981; (5) berkhidmat sebagai Yang di-Pertuan Agong Malaysia Kelapan (1984–1989).
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Zarith Sofiah Binti Almarhum Sultan Idris Shah', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '5 putera, 1 puteri', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Bukit Serene merupakan kediaman rasmi baginda sebagai Sultan Johor. Istana ini menjadi lokasi pelbagai istiadat rasmi Kesultanan Johor.
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Mahmoodiah, Jalan Mahmoodiah, Johor Bahru, Johor. Baginda dimakamkan di kompleks makam diraja yang turut menempatkan makam Sultan Abu Bakar, Sultan Ibrahim dan Sultan Ismail.
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Antara tokoh agama Johor yang sezaman dengan pemerintahan baginda ialah Syed Alwi Tahir al-Haddad (pada awal kehidupan baginda), Nooh Gadut dan M. Tahrir Samsudin yang memainkan peranan penting dalam pentadbiran agama Islam Johor
Sumber: https://www.johor.gov.my/kerajaan/kesultanan-johor/dymm-sultan-johor?
DYMM Sultan Johor'
WHERE `sultan_id` = 404;

-- Johor | sultan #196 DYMM Sultan Ibrahim Ibni Almarhum Sultan Iskandar
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Yang Dipertuan Bagi Negeri dan Jajahan Takluk Johor Darul Ta''zim (Peringkat Negeri)', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memerintah Negeri dan Jajahan Takluk Johor Darul Ta''zim, serta menaungi seluruh Persekutuan Malaysia sebagai Yang di-Pertuan Agong ke-17
Sumber: His Royal Highness the Sultan of Johor.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Sultan Iskandar Ibni Almarhum Sultan Ismail', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '22 November 1958 di Hospital Sultanah Aminah, Johor Bahru
Sumber: Dynastic Resurgence and Constitutional Assertiveness: A Geopolitical and Socioeconomic Analysis of Sultan Ibrahim of Johor, 17th Yang di-Pertuan Agong of Malaysia.', `tarikh_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda menerima pendidikan awal di Tadika Tunku Ampuan Mariam, Sekolah Temenggong Abdul Rahman (1), dan Sekolah Agama Ayer Molek di Johor11
Sumber: Grokipedia contributors. (n.d.). Ibrahim Iskandar of Johor. Grokipedia.
Baginda kemudiannya melanjutkan pelajaran di Trinity Grammar School (Sydney), Maktab Sultan Abu Bakar (English College), dan menuntut di Fletcher School of Law and Diplomacy, Tufts University (Boston) dalam Kajian Strategik Asia Tenggara dan Undang-Undang Laut Antarabangsa12
Sumber: Dynastic Resurgence and Constitutional Assertiveness: A Geopolitical and Socioeconomic Analysis of Sultan Ibrahim of Johor, 17th Yang di-Pertuan Agong of Malaysia. (n.d.). [Markdown Document].
Baginda juga menerima latihan ketenteraan menyeluruh di PULADA, Fort Benning, dan pasukan Green Beret di Fort Bragg, Amerika Syarikat
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). His Royal Highness the Sultan of Johor.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bertindak sebagai Ketua Agama Islam negeri dan Pengerusi Majlis Agama Islam Negeri Johor (MAINJ) bagi memelihara hal ehwal dan perundangan.
Sumber: Grokipedia contributors. (n.d.). Sultan of Johor. Grokipedia.
Baginda menitikberatkan kesederhanaan dalam beragama, menolak asimilasi budaya "Arabisasi" yang mengubah identiti Melayu, melarang masjid daripada dijadikan platform politik, serta pernah menukar cuti hujung minggu Johor kepada Jumaat dan Sabtu pada tahun 2014 bagi memudahkan pelaksanaan solat Jumaat umat Islam.
Sumber: Dynastic Resurgence and Constitutional Assertiveness: A Geopolitical and Socioeconomic Analysis of Sultan Ibrahim of Johor, 17th Yang di-Pertuan Agong of Malaysia.', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'DYMM Raja Zarith Sofiah Binti Almarhum Sultan Idris Shah', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '-Dikurniakan enam orang cahaya mata iaitu: Tunku Ismail Idris (Tunku Mahkota Johor), Tunku Tun Aminah Maimunah Iskandariah, Tunku Idris Iskandar (Tunku Temenggong), Almarhum Tunku Abdul Jalil (Tunku Laksamana), Tunku Abdul Rahman (Tunku Panglima), dan Tunku Abu Bakar (Tunku Putera)22
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). His Royal Highness the Sultan of Johor.', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana utama di Johor Bahru; Istana Tanjung di Bandar Maharani, Muar
Istana Besar (Johor Bahru), Istana Bukit Serene (Johor Bahru), Istana Pasir Pelangi (Johor Bahru), Istana Tanjong (Muar), Sri Lambak (Kluang), dan Shooting Box (Segamat).
Sumber: Laman Web Rasmi Kemahkotaan DYMM Sultan Ibrahim, Sultan Johor. (n.d.). His Royal Highness the Sultan of Johor.
Selain itu, Istana Negara di Kuala Lumpur sebagai Yang di-Pertuan Agong2829.
Sumber: Grokipedia contributors. (n.d.). Ibrahim Iskandar of Johor. Grokipedia.', `lokasi_istana`),
  `ulama_sezaman_teks` = '1- Profesor Madya Dr. Hussin Bin Salamon
2- Profesor Madya Dr. Arieff Salleh Bin Rosman
Sumber: https://mufti.johor.gov.my/profil/ahli-jawatankuasa-fatwa-negeri-johor/?
Jabatan Mufti Johor'
WHERE `sultan_id` = 196;

-- Johor | manuskrip #332 Pohon Perhimpunan Pada Menyatakan Peri Perjalanan
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Penyengat, Riau, yang merupakan tapak penerbitan di Maktabah wa Mathba''ah ar-Riyauwiyah (Abdullah, 2015)2. Laporan ini merangkumi latar tempat di wilayah Kepulauan Pulau Tujuh yang merangkumi Jemaja, Siantan, Bunguran, Serasan, dan Tambelan (Author Unknown, n.d.)', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Siap dikarang pada hari Sabtu, 23 Ramadan 1313 Hijrah bersamaan 6 Mac 1896 Masihi (Abdullah, 2015)', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak pada tahun 1315 Hijrah / 1897 Masihi oleh Mathba''ah ar-Riyauwiyah di Pulau Penyengat (Abdullah, 2015)2. Terdapat juga sumber yang menyatakan ia diterbitkan pada tahun 1899 Masihi (Rahman, 2016)', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah, laporan perjalanan, geopolitik, sosiologi, tinjauan ekonomi, dan penulisan kewartawanan empirika (Author Unknown, n.d.) . Ia juga merupakan sebuah karya yang menerangkan pemerhatian terhadap amalan agama dan hukum syariat di kawasan yang dilawati (Rahman, 2016)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Buku setebal 46 halaman ini mendokumentasikan misi rasmi kerajaan (inspeksi atau naziran) selama 15 hari dari 9 Februari hingga 6 Mac 1896 oleh Raja Ali Kelana ke wilayah Pulau Tujuh (Van der Putten, 1997) Kisah pelayaran yang berlaku pada tahun 1313H dalam buku ini cukup menarik dari beberapa segi antara lain, yang pertama dari segi isinya yang menceritakan keadaan masyarakat pada waktu yang berupa laporan perjalanan. (https://pustakabbsulsel.kemendikdasmen.go.id/bulian/index.php?p=show_detail&id=7856, dicapai pada 8 Mei 2026)', `sinopsis`)
WHERE `id` = 332;

-- Johor | manuskrip #333 Perhimpunan Pelakat
UPDATE `manuskrips` SET `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada Maklumat. Dicetak pada tahun 1996 oleh Pusat Pengajian Bahasa dan Kebudayaan Melayu, Universitas Riau
Sumber: https://www.google.com.my/books/edition/Perhimpunan_Plakat/hkyuAAAACAAJ?hl=en', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Himpunan surat antara kerajaan Riau-Lingga dengan Hindia-belanda', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perhimpunan Plakat ialah kumpulan surat keputusan dan surat edaran yang dikeluarkan secara bersama oleh kerajaan Riau-Lingga dengan pemerintah Hindia-Belanda. Himpunan ini diterbitkan sekitar tahun 1898/1899 ketika pemerintahan Yang Dipertuan Muda Riau ke-10, iaitu Raja Muhammad Yusuf al-Ahmadi yang memegang jawatan tersebut dari tahun 1858 hingga 1899, serta Sultan Abdul Rahman al-Muazam Syah yang memerintah dari tahun 1885 hingga 1911. Kandungan peraturan tersebut berkait rapat dengan usaha kerajaan Riau-Lingga untuk membangunkan dan memakmurkan seluruh wilayah pemerintahannya. Penerbitan buku ini diselenggarakan oleh Raja Ali Kelana selaku editor dan dicetak oleh Mathba‘at al-Riauwiyah di Pulau Penyengat, Riau. https://radyus808126050.wordpress.com/2018/04/14/tentang-perhimpunan-plakat/', `sinopsis`)
WHERE `id` = 333;

-- Johor | manuskrip #249 Bughyat al-Ani fi Hurufil Ma'ani
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak oleh penerbit Mathba''ah Al-Ahmadiah, yang terletak di 50 Minto Road, Singapura (Abdullah, 2015).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh selesai dikarang tidak diketahui.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya ini dicetak pada tahun 1341 Hijrah / 1922 Masihi (Abdullah, 2015).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tatabahasa, Sintaksis, Morfologi, dan Semantik (Ilmu Linguistik / Bahasa) (Philological Codification, n.d.; Abdullah, 2015; Malik, 2023).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab ini merupakan karya tahap tinggi dalam bidang linguistik bahasa Melayu (khususnya morfologi dan semantik) yang menggunakan kerangka teori tatabahasa klasik bahasa Arab (Malik, 2023; Philological Codification, n.d.). Berbeza dengan penulisan sebelumnya yang memfokuskan kepada ejaan dan kosa kata asas, kitab ini secara teknikal dan bersistematik menganalisis fungsi "partikel makna" (Huruf al-Ma''ani) seperti perkataan ''dan'', ''atau'', ''tetapi'', ''dari'', dan ''pada'' untuk mewujudkan ketepatan struktur logik dan semantik ayat Melayu Tinggi (Philological Codification, n.d.). Karya ini dikarang bukan sahaja untuk rujukan akademik, undang-undang, dan teologi semata-mata, malah bertujuan sebagai penentangan geopolitik budaya untuk membuktikan bahawa bahasa Melayu mempunyai struktur yang sangat logik serta mampu menahan percubaan penjajah Belanda yang ingin memecahbelahkan penyatuan bahasa peribumi (Philological Codification, n.d.).', `sinopsis`)
WHERE `id` = 249;

-- Johor | manuskrip #334 Mustika Ajaib
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diterbitkan oleh Khazanah Fathaniyah pada Januari 2025, Kuala Lumpur', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '9 Safar tahun 1350H bersamaan 28 Jun 1931M
https://www.researchgate.net/publication/323613027_TUAN_GURU_HAJI_ABU_BAKAR_BIN_HAJI_HASAN_MUARI_1875-1938M_TOKOH_ULAMA_MUAR', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diterbitkan oleh Khazanah Fathaniyah pada Januari 2025, Kuala Lumpur', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh dan Sirah (sambutan Maulidurrasul)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab ini membicarakan tentang jawapan terhadap persoalan berkenaan menyambut mawlid Nabi Muhamamd S.A.W pada bulan Rabi’ul Awwal dengan pembacaan kisah-kisah mawlid. Sungguhpun kitab ini ringkas, namun kandungannya padat dan tepat untuk menjelaskan hukum dan kelebihan amalan tersebut yang bersumberkan kitab-kitab muktabar seperti Husnul Maqsid fi Amalil Mawlid karangan Imam as-Suyuthi, I`anatuth Thalibin karangan Syeikh Abu Bakar Syatha ad-Dimyathi dan as-Sirah an-Nabawiyyah karangan Syeikh Ahmad Zaini Dahlan.
https://www.researchgate.net/publication/323613027_TUAN_GURU_HAJI_ABU_BAKAR_BIN_HAJI_HASAN_MUARI_1875-1938M_TOKOH_ULAMA_MUAR', `sinopsis`)
WHERE `id` = 334;

-- Johor | manuskrip #250 Ta'lim al-Lughat al-'Arabiyyah
UPDATE `manuskrips` SET `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1959
Sumber: Buku 40 Tokoh Ulama Johor', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bahasa Arab', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ta''lim al-Lughat al-''Arabiyyah merupakan sebuah kitab pendidikan yang dihasilkan oleh Tuan Guru Haji Mohd Lazim bin Mohd Saim dengan tujuan memperkenalkan asas-asas bahasa Arab kepada pelajar di sekolah agama dan masyarakat Islam. Kitab ini dipercayai disusun secara berperingkat, bermula dengan pengenalan kosa kata dan struktur ayat yang mudah sebelum membawa pelajar kepada penguasaan nahu, saraf, bacaan dan pemahaman teks Arab.', `sinopsis`)
WHERE `id` = 250;

-- Negeri Sembilan | ulama #243 Allahyarham Syeikh Haji Muhammad Said bin Haji Muhammad Jamaluddin
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayah: Syeikh Jamaluddin bin Idris Al-Linggi; Ibu: Hajah Safiah binti Haji Muhammad Saleh al-Fatani (Pattani)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1875, Makkah', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '19 September 1926, Seremban, Negeri Sembilan', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["- Belajar agama di Mekah"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Guru, pengasas & pengembang Tarekat Ahmadiah Idrisiah di Asia Tenggara
• Mendirikan pondok pengajian sistem pondok pertama di Negeri Sembilan.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terdapat penulisan kitab agama (nama tidak terperinci dalam sumber)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ampangan, Seremban, Negeri Sembilan', `makam`),
  `kesultanan_berkaitan` = 'Negeri Sembilan'
WHERE `ulama_id` = 243;

-- Negeri Sembilan | ulama #105 Tuan Guru Syeikh Haji Ahmad Haji Muhamad al-Baqir
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keturunan Dato’ Klana Sungai Ujong; tiada nama penuh keturunan selain ayahnya dicatatkan', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1876, Negeri Sembilan (tepatnya tidak dinyatakan)', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1 Syaaban 1362H / 30 Julai 1942, Pantai, Negeri Sembilan', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["- Menuntut di Mekah, bermukim disana hingga dapat ijazah Khalifah Tarekat","- Guru beliau: Sheikh Ali Redha (Jabal Qubais, Mekah)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Khalifah Naqsyabandiah Kholidiah ke-36 Negeri Sembilan
- Pembuka surau suluk Pantai, pelopor suluk dan tawajuh di Negeri Sembilan
- Ramai murid melanjutkan ajarannya', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Pantai, Negeri Sembilan; kira-kira 15 rantai dari surau beliau', `makam`),
  `kesultanan_berkaitan` = 'Negeri Sembilan'
WHERE `ulama_id` = 105;

-- Negeri Sembilan | sultan #221 Raja Melewar
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Melewar, Yang di-Pertuan Besar Negeri Sembilan I', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan (khususnya Rembau, Seri Menanti, kawasan Minangkabau di Semenanjung)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak Sultan Abdul Jalil dari Pagaruyung (Minangkabau)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan, namun asal Pagaruyung, Sumatera Barat', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1795, ketika lawatan ke Rembau', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ilmu diraja Minangkabau, adat Perpatih (tradisi kerabat Minangkabau)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memperkokoh Adat Perpatih, memperkenal pemerintahan bergabung Minangkabau-Islamik, memartabatkan Undang', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Che Sani binti Penghulu Naam (Rembau)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Puan Aishah, Tunku Totok, Tunku Kadir', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Astana Raja (Rembau), kemudiannya Seri Menanti', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Astana Raja, Bukit Serajin, Rembau', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tidak dinyatakan khusus, tetapi sistem pemerintahan berpaksikan Islam dan adat'
WHERE `sultan_id` = 221;

-- Negeri Sembilan | sultan #405 Yamtuan Radin
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yamtuan Radin, Yang di-Pertuan Besar Negeri Sembilan IV (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Raja Lenggang dan Tuanku Puan Ngah. Baginda merupakan Raja Negeri Sembilan pertama yang diangkat oleh Pemegang Adat yang lahir di Negeri Sembilan (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1861 (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menganugerahkan pangkat Orang Besar Istana/Tiang Balai istana (bergelar Dato'' Siamang Gagap) kepada tokoh agama yang handal persilatan bernama Haji Kahar bin Mukmin, yang berjasa menghalau ancaman luar (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Ampuan Intan (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Muda Cik (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Seri Menanti (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_istana`),
  `ulama_sezaman_teks` = 'Dato'' Siamang Gagap (Haji Kahar bin Mukmin) (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).'
WHERE `sultan_id` = 405;

-- Negeri Sembilan | sultan #225 Yamtuan Imam
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yamtuan Imam, Yamtuan Ulin, "Marhum Janggut", Yang di-Pertuan Besar Negeri Sembilan V (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan / Seri Menanti.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Adik kepada Yamtuan Radin dan putera kepada Raja Lenggang (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1869 (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Giat membangunkan syiar Islam melalui aktiviti Tasawuf dan amalan Suluk (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Cindai dan Tengku Ahmad Tunggal (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Seri Menanti (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mangkat dan dimakamkan di Seri Menanti (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Dato'' Siamang Gagap (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).'
WHERE `sultan_id` = 225;

-- Negeri Sembilan | sultan #226 Tuanku Antah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan VI (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Almarhum Yamtuan Radin (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1888 (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pada akhir hayatnya baginda pernah bersuluk di Gunung Pasir. Pemerintahan baginda dipenuhi dengan konflik terhadap tokoh-tokoh agama tempatan seperti Penghulu Na''am, yang akhirnya berkesudahan dengan permusuhan (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Cik Puan Halimah dan Cik Siti (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Muhamad, Tengku Burhanudin, Tengku Sulaiman, dan Tengku Kahr (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Seri Menanti (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dimakamkan di Gunung Pasir (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Penghulu Na''am, Syeikh Abdul Karim (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).'
WHERE `sultan_id` = 226;

-- Negeri Sembilan | sultan #227 Tuanku Muhammad
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan VII, Tunku Putra, dan Tunku Besar (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan / Seri Menanti.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung kepada Almarhum Tuanku Antah (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mangkat pada hari Selasa, 1 Ogos 1933 (9 Rabiulakhir 1352), pukul 2.40 petang (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terdidik dengan konsep syarak dan adat, serta dekat dengan tokoh-tokoh agama (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda seorang yang mementingkan kedamaian dan sangat mengasihi ulama. Baginda juga bertanggungjawab menghapuskan sistem hamba/teman dalam masyarakat tempatan pada 8 Mac 1904, ke arah keadilan sejagat (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuanku Abdul Rahman (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Seri Menanti.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dimakamkan di Seri Menanti pada hari Khamis, 3 Ogos 1933, jam 5 petang (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Syeikh Muhammad Said bin Haji Jamaluddin (Syeikh Mohd Said Linggi) ("Negeri Sembilan – Jalan Sufi", t.t.; Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).'
WHERE `sultan_id` = 227;

-- Negeri Sembilan | sultan #228 Tuanku Abdul Rahman
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Raja Muda Serting, Yang di-Pertuan Besar Negeri Sembilan VIII, dan Yang di-Pertuan Agong I Malaya (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan (dan Tanah Melayu sebagai Yang di-Pertuan Agong).', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Tuanku Muhammad (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1 April 1960 (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Giat menubuhkan Sekolah Agama Rakyat. Perkembangan bidang keagamaan (khususnya ajaran tasawuf dan sufi) sangat rancak pada zamannya, sehingga Negeri Sembilan mendapat gelaran "Negeri Sembilan Darul Khusus" (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Mahrum, Cik Maimunah, dan Tunku Khursiah (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Munawir, Tunku Aidah, Tunku Jaafar, Tunku Shaelah, Tunku Abdullah, Tengku Bahiyah, dan Tunku Shahariah (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Seri Menanti (Negeri Sembilan) dan Istana Negara (Kuala Lumpur).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dikebumikan di Seri Menanti pada 5 April 1960 (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Syeikh Haji Ahmad bin Syeikh Haji Muhammad Said Al-Linggi ("Tradisi Keilmuan Islam", t.t.).'
WHERE `sultan_id` = 228;

-- Negeri Sembilan | sultan #222 Raja Hitam
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan II', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menantu Raja Melewar, asal Pagaruyung', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1808', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengukuhkan pemerintahan berasaskan adat Minangkabau dan Islam', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Puan Aishah (anak Raja Melewar)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Seri Menanti', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tidak dinyatakan'
WHERE `sultan_id` = 222;

-- Negeri Sembilan | sultan #223 Raja Lenggang
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan III', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dari kerabat Pagaruyung', `susur_galur`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Lain-lain:
Berpesan agar Tuanku Radin (anaknya) menggantikan beliau', `sumbangan`)
WHERE `sultan_id` = 223;

-- Negeri Sembilan | sultan #406 Almarhum Tuanku Muhamad
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan IV', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak Raja Lenggang', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `tarikh_mangkat`)
WHERE `sultan_id` = 406;

-- Negeri Sembilan | sultan #229 Tuanku Muhriz ibni Almarhum Tuanku Munawir
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang di-Pertuan Besar Negeri Sembilan XI', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Sembilan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak Tuanku Munawir (kakak Tuanku Ja’afar) dan cucu Tuanku Abdul Rahman (YDPA I Malaysia)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '14 Januari 1948', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih hidup', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menuntut di luar negara (UK)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mempertabatkan institusi Islam di Negeri Sembilan, memajukan pembangunan agama dan pendidikan', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuanku Aishah Rohani', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tunku Ali Redhauddin, Tunku Zain Al-Abidin, Tunku Alif Hussein', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Besar Seri Menanti', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '—', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tidak dinyatakan khusus'
WHERE `sultan_id` = 229;

-- Negeri Sembilan | manuskrip #290 Ithaf Zawi al-Raghibat, Ta’aliq kaifiyat Tarawih sepuluh rakaat, Kanzu
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan spesifik, namun ada disebut lokasi di Singapura (Jawi Press untuk cetakan), kemungkinan besar di Negeri Sembilan & kawasan pengajian Tariqah serta mungkin di Madrasah al-Saidiyyah', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak disebutkan spesifik, contoh Ithaf Zawi al-Raghibat (1358H), Ta’aliq Tarawih (1356H)', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan spesifik', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh, Akidah, Tasawwuf (penekanan khusus pada Ilmu Tariqah, zikir & disiplin amalan)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya-karya membahaskan isu zikir serta disiplin amalan ahli tariqah, perihal karomah wali, hukum amalan tarawih (sepuluh rakaat), dan panduan mendalami tarekat Ahmadiyyah.', `sinopsis`)
WHERE `id` = 290;

-- Negeri Sembilan | manuskrip #291 Ta'lik Di atas Faedah Pada Menyelitkan Kaifiyyat Terawikh Sepuluh Raka
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara spesifik di dalam sumber.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1305 Hijrah.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh (Ibadah)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya ini membicarakan dan memberi panduan khusus berkenaan perbahasan tatacara serta kaifiyat melaksanakan ibadah solat sunat Tarawih sebanyak sepuluh rakaat.', `sinopsis`)
WHERE `id` = 291;

-- Negeri Sembilan | manuskrip #292 Syarh Kunuz al Jawahir al Nuraniyat Fi Qawaid al Tariqat al Shadhiliya
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Manuskrip ini belum dijumpai dalam rekod simpanan rujukan.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1905 Masihi.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Tarekat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sebuah karya yang mensyarahkan kaedah-kaedah keilmuan dan kerohanian di dalam amalan Tarekat Syaziliyah.', `sinopsis`)
WHERE `id` = 292;

-- Negeri Sembilan | manuskrip #293 Al Ahzab al 'Irfaniyyat Wa al Awrad al Nuraniyah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara spesifik di dalam sumber.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1905 Masihi.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Amalan', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ia merupakan satu himpunan kerohanian yang mengandungi pelbagai hizib dan wirid (awrad) untuk amalan rohani penganut tarekat.', `sinopsis`)
WHERE `id` = 293;

-- Negeri Sembilan | manuskrip #294 Rasail Jawiyah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ia dicetak menggunakan huruf batu atau litografi, namun tidak terdapat rekod pada naskhah tersebut mengenai nama dan tempat di mana ia dicetak atau disimpan kini.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diselesaikan pada pertengahan Rabiulakhir 1323 Hijrah (1905 Masihi) di Bandar Singapura.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Tarekat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kandungannya merupakan kumpulan pelbagai hizib yang diamalkan oleh para Auliya. Perbincangannya bermula dengan Tarekat Syaziliyah dan diikuti dengan Tarekat Ahmadiyah yang dilengkapi dengan riwayat, silsilah, dan berbagai-bagai wirid serta amalan.', `sinopsis`)
WHERE `id` = 294;

-- Negeri Sembilan | manuskrip #295 Majmu'atun Musahatun bi Tahafuh al-Awtan wa al-Ikhwan
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak di Singapura oleh al-Ahmadiyyah Press.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1354 Hijrah / 1935 Masihi.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Umum / Nasihat Kemasyarakatan', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah yang mengandungi nasihat, pesanan, dan panduan berkaitan keutamaan memelihara serta mencintai tanah air (awtan) dan kepentingan ukhuwah atau persaudaraan sesama Islam (ikhwan).', `sinopsis`)
WHERE `id` = 295;

-- Negeri Sembilan | manuskrip #296 Setengah Daripada Munaqib Guru-Guru Yang Mulia
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak di Seremban oleh Sungai Ujung Press.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1354 Hijrah.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Biografi / Sejarah (Manaqib)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Teks ini menghimpunkan penceritaan riwayat hidup (manaqib) dan kemuliaan tokoh-tokoh guru agama sebagai rujukan dan teladan masyarakat.', `sinopsis`)
WHERE `id` = 296;

-- Negeri Sembilan | manuskrip #297 Perbahasan Berzikir Akan Allah Dengan Kuat
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diterbitkan di Kuala Pilah oleh Teruna Press.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1355 Hijrah.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Amalan', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ia merupakan satu karya perbahasan yang mengupas keharusan, hukum, dan hujah tentang amalan berzikir menyebut nama Allah SWT dengan suara yang lantang atau kuat (Jahar).', `sinopsis`)
WHERE `id` = 297;

-- Negeri Sembilan | manuskrip #298 Nur al-Aulad
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara spesifik di dalam sumber yang diberikan.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1939 Masihi (kemudian dicetak berulang kali).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Agama (Pendidikan Umum)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merupakan sebuah kitab rujukan dan panduan agama yang disusun khusus sebagai teks pengajian asas untuk kanak-kanak dan pelajar madrasah.', `sinopsis`)
WHERE `id` = 298;

-- Negeri Sembilan | manuskrip #255 Silsilah Thariqah An-Naqsyabandiyah.
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah salinannya ditemui dan diperoleh di satu kampung di Negeri Sembilan daripada salah seorang murid beliau.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ditulis pada bulan Rejab (tanpa dinyatakan tahun).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diselesaikan salinannya pada 27 Safar 1360 Hijrah (tanpa nama penyalin).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Tarekat', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membicarakan sejarah rantaian silsilah penyebaran Tarekat Naqsyabandiyah yang diterima secara langsung oleh beliau daripada gurunya Syeikh Usman Rais di Mekah.', `sinopsis`)
WHERE `id` = 255;

-- Negeri Sembilan | manuskrip #300 Kasyful Ghiba'an Haqiqatir Riba
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh (Muamalat)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kupasan mendalam bagi membongkar tabir mengenai hukum-hakam sebenar dan hakikat muamalat yang melibatkan riba.', `sinopsis`)
WHERE `id` = 300;

-- Negeri Sembilan | manuskrip #301 Sullamut Ta'rif ila Ilmit Tashrif (atau Sullam al Ta'rif ila 'llm al T
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ilmu Saraf (Bahasa Arab)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah panduan dan perbahasan berkenaan kaedah-kaedah tatabahasa (saraf) dalam Bahasa Arab.', `sinopsis`)
WHERE `id` = 301;

-- Negeri Sembilan | manuskrip #302 Risalah al-Fath (atau Risalah Fath)
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Agama / Umum', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Secara spesifik maklumat mendalam belum ditemui, tetapi ia dipercayai sebuah risalah pencerahan mengenai hal keagamaan.', `sinopsis`)
WHERE `id` = 302;

-- Negeri Sembilan | manuskrip #303 Nazham Kesesatan Kaum Wahabi / Manuskrip Syair Arab
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Aqidah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merupakan sebuah manuskrip berbentuk susunan Syair Arab yang khusus mengupas pandangan beliau tentang kesesatan dan kepincangan yang dibawa oleh golongan/kaum Wahabi.', `sinopsis`)
WHERE `id` = 303;

-- Negeri Sembilan | manuskrip #304 Al-Kasyfu wat Tanfis `an Saiyidi Ahmad bin Idris
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tasawuf / Biografi', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membicarakan tentang penjelasan ajaran dan manaqib tokoh sufi agung yang menjadi inspirasi tarekatnya iaitu Saiyidi Ahmad bin Idris.', `sinopsis`)
WHERE `id` = 304;

-- Negeri Sembilan | manuskrip #305 Risalah al-Fawaid
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Agama (Umum)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sebuah risalah yang berisikan himpunan faedah, manfaat, dan pelbagai nasihat agama bagi penganutnya.', `sinopsis`)
WHERE `id` = 305;

-- Negeri Sembilan | manuskrip #306 Kaifiyat Mengerjakan Tarawih
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih belum dijumpai fizikal karya/manuskripnya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh (Ibadah)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memberikan panduan, tatacara, dan kaedah yang tertib untuk melaksanakan solat sunat Tarawih.', `sinopsis`)
WHERE `id` = 306;

-- Selangor | ulama #203 Syeikh Abdul Ghani bin Subuh bin Ismail bin Abdul Karim al-Bimawi al-J
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal daripada keluarga pendakwah. Moyangnya, Syeikh Abdul Karim ialah seorang ulama keturunan Baghdad yang datang dari Makkah. Bapanya, Syeikh Subuh bin Ismail merupakan seorang hafiz al-Quran dan bekas Mufti Kesultanan Bima. Ibunya pula merupakan gadis Suku Donggo dari Kampung Sarita, Bima (Abubakar, 2020; Administrator, 2024a; Fahrurizki, 2022).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada paruh terakhir abad ke-18, iaitu kira-kira pada tahun 1780 Masihi di Bima, Nusa Tenggara Barat (Abubakar, 2020; Admin, 2019; Redaksi Suara Muslim, 2025).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wafat pada tahun 1270-an Hijrah bersamaan 1853 atau 1854 Masihi di Makkah al-Mukarramah (Abubakar, 2020; Admin, 2019; Redaksi Suara Muslim, 2025).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan awal al-Quran daripada bapanya sebelum merantau ke Kesultanan Banten. Seterusnya, beliau menuntut ilmu di Hijaz (Makkah) dan berguru dengan tokoh seperti Al-''Allamah As-Sayyid Muhammad al-Marzuqi, Sayyid Ahmad al-Marzuqi, Muhammad Sa''id al-Qudsi, dan Al-''Allamah ''Utsman ad-Dimyathi (Abubakar, 2020; Administrator, 2024a). Beliau turut menuntut ilmu fiqh dan tarekat daripada Syeikh Abdul Samad al-Falimbani dan Syeikh Mansyur Badary (Fahrurizki, 2022)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Di Makkah: Memenangi sayembara kerajaan Uthmaniyah dan dilantik sebagai pengajar/Imam Besar di Masjidil Haram. Beliau melahirkan ulama tersohor Nusantara seperti Syeikh Nawawi al-Bantani, Syeikh Ahmad Khatib as-Sambasi, dan Habib Usman bin Yahya (Administrator, 2024a; Fahrurizki, 2022).• Di Selangor: Menjadi penasihat agama (sekitar 1825M). Beliau tegas mengharamkan pemakaian "mahkota leleng" emas tradisi Bugis sehingga hiasan emas kerajaan terdahulu dipecahkan (Tokoh Ulama Termasyhur, t.t.). Beliau turut pernah mengajar Sultan Muhammad Shah Selangor (Fahrurizki, 2022).• Di Nusa Tenggara: Mendirikan masjid dan pesantren setelah dilantik menjadi Qadhi Kesultanan Dompu (Administrator, 2024a). Beliau juga berdakwah di Lombok (1850M) untuk mengislamkan dan membela nasib rakyat Sasak (Fahrurizki, 2022).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab Tarjamah Al-‘Alâmat Al-‘Allâmat (juga dirujuk ringkas sebagai KTAA) (Analisis Khazanah Manuskrip, t.t.; Mukhlis, 2021).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkuburan Ma''la, Makkah al-Mukarramah, berdekatan dengan makam isteri Nabi Muhammad SAW, Sayyidatina Khadijah (Administrator, 2024b; Fahrurizki, 2022; Redaksi Suara Muslim, 2025).', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Selangor (sebagai penasihat agama dan guru Sultan), Kesultanan Bima (tempat asal di mana ayahnya menjadi Mufti), dan Kesultanan Dompu (dilantik sebagai Qadhi dan menantu Sultan) (Administrator, 2024a; Fahrurizki, 2022; Tokoh Ulama Termasyhur, t.t.).'
WHERE `ulama_id` = 203;

-- Selangor | ulama #204 Tengku Mahmud Zuhdi bin Tengku Abdur Rahman bin Tuanku Nur bin Raja Be
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayahnya merupakan Raja Jambu, Patani yang pernah ditangkap oleh tentera Siam dan ditempatkan di sebuah istana tersendiri di Ban Sim Dip, Bangkok, manakala ibunya bernama Kalsum binti Haji Sa''ad yang berasal dari India (Wangsa Mahkota Selangor, 2013).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1293 Hijrah bersamaan 1876 Masihi di Kampung Ban Sam Diep (Ban Sim Dip), Bangkok (Wangsa Mahkota Selangor, 2013).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '6 Rabiulawal 1376 Hijrah bersamaan 10 Oktober 1956 Masihi di Makkah, Arab Saudi (Wangsa Mahkota Selangor, 2013).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Memperoleh pendidikan awal berkenaan ilmu asas Islam tradisi Patani dan adab raja-raja Melayu daripada ayahnya sendiri (Jawi Nusantara, 2014).\\u2022 Sempat berguru dengan Syeikh Abdul Latif bin Mustafa al-Fathani di Thait, pinggiran kota Bangkok (Wangsa Mahkota Selangor, 2013).\\u2022 Dihantar ke Makkah pada usia 8 hingga 9 tahun (sekitar 1885 Masihi) lalu diambil sebagai anak angkat dan dididik oleh Syeikh Ahmad al-Fathani di Maktab Saulatiyah (Jawi Nusantara, 2014; Sejarah Intelektual, n.d.).\\u2022 Melanjutkan pelajaran ke Mesir (Universiti al-Azhar) pada tahun 1900 untuk mendalami ilmu falakiyah dan ilmu khat (Wangsa Mahkota Selangor, 2013).\\u2022 Lulus peperiksaan Hasyimiyah pada 1905 dan memperoleh Syahadah al-Kubra (Wangsa Mahkota Selangor, 2013).\\u2022 Menerima baiah Thariqat Syathariyah dan Syaziliyah daripada Syeikh Wan Ali Kutan al-Kalantani dan berguru dengan Syeikh Mukhtar Atharid Bogor (Wangsa Mahkota Selangor, 2013)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Berkhidmat sebagai tenaga pengajar di Maktab Saulatiyah dan Masjidil Haram sejak tahun 1895 (Jawi Nusantara, 2014).• Membuka sebuah sekolah Arab di Tahtul Yaman ketika berhijrah ke Jambi, Sumatera pada tahun 1925 (Wangsa Mahkota Selangor, 2013).• Menjadi Penasihat Agama dan Syeikhul Islam Setia Diraja Selangor bermula tahun 1929 atas jemputan Sultan Alauddin Sulaiman Shah (Wangsa Mahkota Selangor, 2013).• Bertindak sebagai guru peribadi kepada Sultan Sulaiman dan kerabat diraja, serta membantu Sultan merangka teks dan kurikulum agama (Mohd Nazir bin Kadir, 2018; Wangsa Mahkota Selangor, 2013).• Mencetuskan idea penubuhan institusi pendidikan agama di Klang yang dinamakan Madrasah Marta'' al-Ulum ad-Diniyah pada tahun 1933 (Jawi Nusantara, 2014).• Mempertahankan aqidah dan amalan tradisi Ahli Sunnah Wal Jamaah di Tanah Melayu daripada kritikan reformis Kaum Muda menerusi penulisan kitab (Jawi Nusantara, 2014).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau sangat fasih mengarang dalam dwi bahasa (Arab dan Melayu), antara karyanya ialah:1. Al-Faridatus Saniyah wal Khuthbatul Bahiyah (1903 M / 1321 H) - Kumpulan khutbah Jumaat (Wangsa Mahkota Selangor, 2013).2. Junyah al-Thimarah / Janiyatus Tsamarat fi Ta''rifi Ba''dhil Kalimat (1908 M / 1325 H) - Syarah Matan al-Ajrumiyah dalam ilmu nahu (Wangsa Mahkota Selangor, 2013).3. Syarh Tadrijish Shibyan ila Tasywiqil Bayan (1913 M / 1330 H) - Ilmu isti''arah dan bayan (Wangsa Mahkota Selangor, 2013).4. Tsimarul Khuthab al-Mahbarah al-Minbariyah (1335 H) - Amalan dan himpunan khutbah (Wangsa Mahkota Selangor, 2013).5. Tazkiyatul Anzhar wa Tashfiyatul Afkar (1339 H) - Kitab menolak pemikiran Kaum Muda (Jawi Nusantara, 2014).6. Pemudahan Yang Disayang (1924 M / 1343 H) - Kitab perundangan ibadat dan fidiyah (Jawi Nusantara, 2014).7. Pegangan Yang Terutama Pada Sedikit Daripada Pangkal Ugama (1934 M / 1352 H) - Pembicaraan akidah Islam (Wangsa Mahkota Selangor, 2013).8. Tamhidul Manahij al-Adabiyah fi I''rabi Mabanil Ajrumiyah (1933 M / 1352 H) - Huraian Matan Ajrumiyah (Wangsa Mahkota Selangor, 2013).9. Dua Khutbah Bagi Dua Hari Raya Fitrah Dan Adha - Khutbah raya, doa nisfu Syaaban dan talqin mayat (Wangsa Mahkota Selangor, 2013).10. Kitab Pelajaran Bersuci (c. 1933) (Center for Patani Studies, n.d.).11. Sembahyang Fardu Yang Lima (c. 1933) (Center for Patani Studies, n.d.).12. Sharh Dua'' Hizb al-Bahr (Center for Patani Studies, n.d.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Disemadikan di Makkah, Arab Saudi memandangkan beliau pulang ke sana pada 1953 sebelum menghembuskan nafas terakhirnya di Tanah Suci (Sejarah Intelektual, n.d.).', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Selangor, melalui pertalian perkhidmatan langsung dengan Sultan Alauddin Sulaiman Shah dan perkahwinan anak perempuannya dengan putera Sultan Hisamuddin Alam Shah. Beliau juga berkait darah dengan Kesultanan Patani (Jawi Nusantara, 2014; Sejarah Intelektual, n.d.).'
WHERE `ulama_id` = 204;

-- Selangor | ulama #205 Syeikh Ahmad bin Mahyiddin bin Mustafa bin Muhammad bin Ali al-Fathani
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal daripada keturunan mulia keluarga besar "Wan" di Patani. Nasab beliau bersambung kepada Syeikh Wan Muhammad Arifin Syah al-Jarimi al-Fathani (dikenali sebagai Tok Kelupang), yang merupakan tokoh keturunan Arab-Yaman dan pahlawan awal di Patani. Beliau juga merupakan sepupu rapat kepada tokoh ulama Makkah yang tersohor, Syeikh Ahmad al-Fathani (Wan Ahmad bin Muhammad Zain).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan di Kampung Bermin, Patani pada pertengahan abad ke-19 (dianggarkan antara tahun 1840 hingga 1860 Masihi).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kembali ke rahmatullah pada awal abad ke-20 (dianggarkan sekitar tahun 1915 hingga 1925 Masihi). Walaupun terdapat naratif yang mengatakan beliau meninggal dunia di Makkah, naratif tradisi tempatan yang lebih kuat mengesahkan bahawa beliau wafat di Kampung Bermin, Patani.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau menguasai pelbagai disiplin ilmu syarak dengan mendalami sistem pengajian pondok dan melanjutkan pendidikan agama di Tanah Suci Makkah."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Di Patani/Nusantara: Menubuhkan institusi Pondok Bermin yang berjaya mengangkat Patani sebagai pusat kecemerlangan ilmu antarabangsa. Beliau juga amat aktif bertindak sebagai jambatan yang menyambung rantaian ilmu (sanad) antara generasi ulama Nusantara dan Makkah.• Di Selangor: Berkhidmat sebagai penasihat agama kepada Sultan Selangor pada sekitar tahun 1888 Masihi (Institusi Ulama dan Kesultanan Selangor, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan seorang penulis dan penterjemah yang prolifik. Usaha utamanya menumpukan kepada penterjemahan ringkasan kitab-kitab bahasa Arab ke dalam bahasa Melayu tulisan Jawi (bagi memartabatkan bahasa Melayu sebagai bahasa ilmu). Walaupun kebanyakan naskhah asli tulisannya musnah dalam pergolakan politik Patani-Siam, naskhah salinannya masih terselamat dan disimpan di dalam koleksi peribadi serta perpustakaan.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jenazah beliau diyakini disemadikan di Tanah Perkuburan Islam Kampung Bermin, Patani. Makam ini sering menjadi tumpuan ziarah dan rujukan spiritual masyarakat Islam serantau.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Patani (tempat kelahiran dan pusat dakwahnya) dan Kesultanan Selangor (penasihat istana) (Institusi Ulama dan Kesultanan Selangor, t.t.).'
WHERE `ulama_id` = 205;

-- Selangor | ulama #250 Abdul Ghani al-Mandaili al-Khalidi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan keturunan masyarakat diaspora Mandailing (Tapanuli Selatan) (The Spiritual and Institutional Architecture, t.t.). Bapanya bernama H. Abd. Salam yang berasal dari Pangkalan Koto Baru manakala ibunya adalah dari suku Melayu Rangkayo Besar (Pustaka Arsip Kampar, t.t.). Walaubagaimanapun, salah satu nota silsilah di Selangor mencatatkan nama bapanya sebagai Abdul Hamid (Wan Mohd. Shaghir Abdullah, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada 7 Januari 1811 (sebahagian sejarawan menganggarkan 1834) di Koto Tengah, Batu Bersurat, Kecamatan XIII Koto Kampar (Pustaka Arsip Kampar, t.t.; The Spiritual and Institutional Architecture, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kembali ke rahmatullah pada tahun 1961 Masihi dalam usia yang luar biasa panjang, iaitu dianggarkan mencecah 130 hingga 150 tahun (The Spiritual and Institutional Architecture, t.t.; Waris Tuk Ungku, 2016).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Mendapat didikan awal Al-Quran, tauhid, dan fiqh daripada orang tuanya, sebelum melanjutkan pengajian ke pondok pesantren di Taram, Payakumbuh dan Tsanawiyah di Pariaman (Pustaka Arsip Kampar, t.t.).\\u2022 Turut berguru dengan Syekh Muhammad Said Ranah Kumpai dan Syekh Sumanik di Batusangkar (The Spiritual and Institutional Architecture, t.t.).\\u2022 Melanjutkan pelajaran ke Tanah Suci Makkah dan Madinah, di mana beliau menerima ijazah irsyad dan menjadi khalifah Tarekat Naqsyabandiyah Khalidiyah di Jabal Abu Qubais melalui didikan Syeikh Sulaiman Zuhdi (Dinas Pariwisata dan Kebudayaan Kabupaten Kampar, 2025; Waris Tuk Ungku, 2016)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Di Sumatera/Kampar: Mengasaskan surau dan rumah suluk di Batu Bersurat. Beliau muncul sebagai mursyid dan pelopor utama ajaran Tarekat Naqsyabandiyah di Sumatera Tengah, serta melahirkan ulama ternama seperti Syekh Muda Waly al-Khalidi (tokoh besar Aceh) (Dinas Pariwisata dan Kebudayaan Kabupaten Kampar, 2025; Waris Tuk Ungku, 2016). Beliau juga pernah menganggotai dewan tarekat Pengurus Besar Persatuan Tarbiyah Islamiyah (PERTI) pada 1953-1961 (Wikipedia, t.t.).• Di Selangor: Berhijrah dan menyebarkan dakwah di Semenanjung. Beliau telah berjaya membangunkan sebuah masjid di Kampung Selayang, Selangor pada tahun 1917M bersama Penghulu Mukim Batu, Raja Ali. Beliau sangat berpegang teguh dengan ajaran "Kaum Tua" dalam mempertahan tradisi dan amalan Ahli Sunnah Wal Jamaah (Wan Mohd. Shaghir Abdullah, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Walaupun beliau tidak dikenali dengan penulisan kitab yang banyak, beliau ada meninggalkan karya dalam bentuk surat edaran dan Wasiat bertarikh 26 Januari 1928 (3 Syaaban 1346H). Wasiat ini disebarkan sebagai pedoman ibadah dan pegangan (seperti fidiyah sembahyang) buat para ahli keluarga dan murid-muridnya (Wan Mohd. Shaghir Abdullah, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Asalnya dimakamkan di Koto Tengah, Batu Bersurat berhampiran Sungai Kampar. Namun, akibat pembinaan empangan PLTA Koto Panjang, makam beliau telah dipindahkan dengan selamat pada tahun 1995 ke kompleks rumah suluk yang baru di Muara Mahat, Kecamatan XIII Koto Kampar, Riau (Dinas Pariwisata dan Kebudayaan Kabupaten Kampar, 2025; The Spiritual and Institutional Architecture, t.t.).', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Selangor. Beliau merupakan ulama yang hidup sezaman, menabur bakti dan menyumbang kepada perkembangan institusi Islam di bawah pentadbiran baginda Sultan Alauddin Suleiman Shah di Selangor (Mohd Nazir bin Kadir, 2018).'
WHERE `ulama_id` = 250;

-- Selangor | ulama #207 Kiyai Haji Tengku Muhammad bin Tengku Mahmud Zuhdi bin Tengku Abdur Ra
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan anak kandung kepada Tengku Mahmud Zuhdi al-Fathani (Syeikhul Islam Setia Diraja Selangor yang pertama). Datuknya, Tengku Abdur Rahman, adalah Raja Jambu di Patani (Wan Mohd. Shaghir Abdullah, 2004; Muhammad Safwan Al Jambi, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1323 Hijrah bersamaan 1905 Masihi di Mekah al-Mukarramah (Wan Mohd. Shaghir Abdullah, 2004).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kembali ke rahmatullah pada hari Ahad, 5 Muharam 1397 Hijrah bersamaan 26 Disember 1976 Masihi di Jakarta, Indonesia (Wan Mohd. Shaghir Abdullah, 2004).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau mendapat pendedahan tiga sistem pendidikan Islam yang saling melengkapi:\\u2022 Sistem pondok tradisional Patani: Dibimbing secara terus oleh bapanya dan ulama Patani di Mekah dengan menekankan hafalan matan serta huraian terperinci (termasuk nahu\\/saraf).\\u2022 Sistem Arab Mekah: Menerima pendidikan agama dan budaya intelektual secara langsung di Tanah Suci.\\u2022 Sistem Persekolahan: Dimasukkan ke Madrasah Shaulatiyah di Mekah yang menggabungkan persekolahan moden dan pendidikan Islam tradisional India.\\u2022 Bapanya juga melatih beliau secara khusus dalam perihal pentadbiran duniawi bagi memudahkannya memahami selok-belok pentadbiran sesebuah kerajaan (Wan Mohd. Shaghir Abdullah, 2004)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Khidmat di Selangor: Berhijrah ke Klang, Selangor pada tahun 1929 bersama bapanya. Beliau banyak membantu bapanya dalam urusan pentadbiran agama dan berkhidmat kepada Sultan Alauddin Sulaiman Shah.• Khidmat di Jambi: Atas permintaan rakyat Jambi yang mahukan bapanya kembali, Sultan Sulaiman merestui pemergian Tengku Muhammad ke Jambi sebagai pengganti. Di sana, beliau memimpin Madrasah Sa''adatud Darain di Kampung Tahtul Yaman bermula sekitar 1930 hingga sekolah itu ditutup akibat Perang Dunia Kedua pada 1941.• Pertubuhan Agama: Mengasaskan pertubuhan Azzuhdiyah di Tanjung Pinang, Jambi dan mengendalikannya sehingga akhir hayat.• Pakar Rujuk & Pendakwah: Menjadi tempat rujukan utama ulama di Sumatera dan pemimpin Indonesia, selain aktif menyampaikan ceramah agama (menggunakan bahasa Arab dan Melayu) di Jambi, Jakarta, dan Mekah (Wan Mohd. Shaghir Abdullah, 2004).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau menghasilkan beberapa karya yang tersebar sebagai amalan dan pegangan murid-muridnya, antaranya:1. Badi''uz Zhuhur (Dicetak oleh Al-Ahmadiah, Singapura, sekitar 1930-an).2. Munajat Sebelum Fajar (14 Mei 1966).3. I''tiqad Ahlis Sunnah wal Jamaah (10 Julai 1968).4. Al-Wasilah (Diselesaikan di Mekah pada 3 April 1969) (Wan Mohd. Shaghir Abdullah, 2004).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Walaupun meninggal dunia di Jakarta, jenazah beliau telah diterbangkan dan dimakamkan di Jambi, Sumatera (Wan Mohd. Shaghir Abdullah, 2004).', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Selangor (sewaktu berkhidmat secara langsung membantu bapanya di bawah naungan Sultan Alauddin Sulaiman Shah) dan Kerajaan Patani (susur galur asal keluarganya) (Wan Mohd. Shaghir Abdullah, 2004; Muhammad Safwan Al Jambi, t.t.).'
WHERE `ulama_id` = 207;

-- Selangor | sultan #305 Raja Lumu
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Salehuddin Shah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selangor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera almarhum Sultan Zainal Abidin (Trengganu) dan menantu Sultan Sulaiman Badrul Alam Shah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kira-kira tahun 1778', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Penoh (Tengku Besar), puteri Raja Selangor', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Ibrahim, Raja Nala', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kuala Selangor', `lokasi_istana`)
WHERE `sultan_id` = 305;

-- Selangor | sultan #268 Sultan Ibrahim Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Selangor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selangor, meliputi kawasan dari Sungai Bernam di utara hingga ke Kuala Linggi di selatan', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Marhum (anak saudara Raja Haji)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '27 Oktober 1826', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tun Selamah (anak Bendahara Abdul Majid), Tengku Tengah (sepupu)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Muhammad, Raja Ismail, Raja Abdullah', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kuala Selangor, kemudian berpindah ke lokasi lain yang tidak dinyatakan dengan jelas', `lokasi_istana`)
WHERE `sultan_id` = 268;

-- Selangor | sultan #307 Sultan Muhammad Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Selangor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bernam, Kuala Selangor, Kelang, Langat, Lukut', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Ibrahim, ayahanda Sultan Muhammad Shah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1826 (tahun naik takhta, tarikh lahir sebenar Tiada maklumat)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1857', `tarikh_mangkat`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Sulaiman, Raja Uthman, Raja Yusuf, Raja Mahmud, Raja Mahadi (cucu)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kuala Selangor', `lokasi_istana`)
WHERE `sultan_id` = 307;

-- Selangor | sultan #270 Sultan Abdul Samad Ibni Tengku Abdullah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Yang Dipertuan Negeri Selangor, Sultan Selangor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Selangor (termasuk daerah Langat, Kelang, Kuala Selangor, Lukut, Kuala Lumpur dan lain-lain)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Tengku Abdullah ibni Almarhum Sultan Ibrahim', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '6 Februari 1898 (14 Ramadan 1315)', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengadakan majlis membaca Al-Quran ketika bulan puasa, memelihara keamanan dan menggalakkan pentadbiran Islam di negeri Selangor', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Cik Fatimah binti Imam Haji Abdul Ghani (Che'' Kelang)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Musa (putera sulong), Raja Ya''akub (adik Raja Musa), Raja Kahar, Raja Sulaiman (cucunda)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Langat (Bandar Termasa), Istana Jugra', `lokasi_istana`)
WHERE `sultan_id` = 270;

-- Selangor | sultan #271 Sultan Alauddin Sulaiman Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Selangor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selangor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak Raja Muda Musa, cucu Sultan Abdul Samad', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '31 Mac 1938', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memajukan ajaran Islam, sering berkhutbah pada sembahyang Jumaat, mengukuhkan agama Islam di Selangor', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Mahrum, Hajjah Safiah binti Haji Abdul Ghani', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Musauddin, Tengku Maheran, Tengku Fatimah, Tengku Arfah, Tengku Alam Shah', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Jugra, Istana Langat, Istana Mahkota Puri di Kelang', `lokasi_istana`)
WHERE `sultan_id` = 271;

-- Selangor | sultan #308 Sultan Hisamuddin Alam Shah ibni almarhum Sultan Alauddin Sulaiman Sha
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Selangor', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selangor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera almarhum Sultan Alauddin Sulaiman Shah (Marhum ''Atiqullah)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '13 Mei 1898', `tarikh_lahir`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Mahkota Puri, Kelang', `lokasi_istana`)
WHERE `sultan_id` = 308;

-- Selangor | sultan #273 Sultan Musa Ghiathuddin Riayat Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Musa Ghiathuddin Riayat Shah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Selangor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kekanda kepada Sultan Hisamuddin Alam Shah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '8 November 1955', `tarikh_mangkat`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Mahkota Kelang', `lokasi_istana`)
WHERE `sultan_id` = 273;

-- Selangor | sultan #310 Sultan Salahuddin Abdul Aziz Shah ibni Almarhum Sultan Hisamuddin Alam
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Selangor, Yang Di Pertuan negeri Selangor, "Darul Ihsan"', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Selangor', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung Sultan Hisamuddin Alam Shah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '8 Mac 1926', `tarikh_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekolah Melayu, Kelang; Malay College, Kuala Kangsar, Perak; Pendidikan di London; Latihan tentera di Maktab Tentera Persekutuan Tanah Melayu, Port Dickson', `pendidikan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Rahimah (digelar Tengku Ampuan Selangor)', `isteri`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Alam Shah, Kelang', `lokasi_istana`)
WHERE `sultan_id` = 310;

-- Selangor | sultan #311 Duli Yang Maha Mulia Sultan Sharafuddin Idris Shah Alhaj Ibni Almarhum
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'D.K., D.M.N., D.K.(Terengganu), D.K.(Kelantan), D.K.(Perak), D.K.(Perlis), D.K.(Negeri Sembilan), D.K.(Kedah), S.P.M.S., S.S.I.S., S.P.M.J.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Selangor Darul Ehsan dan segala daerah takluknya', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulong Sultan Salahuddin Abdul Aziz Shah Alhaj dan Raja Saidatul Ihsan binti Tengku Badar Shah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '24 Disember 1945', `tarikh_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Sekolah Menengah Raja Muda & St. John Institution, Kuala Lumpur (1954-59) - Pengajian di Perth, Australia (1960-64) - Pengajian di England (hingga 1968)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sering memberi titah di masjid-masjid menasihatkan rakyat agar mengikut ajaran Islam dengan penuh keyakinan.', `sumbangan`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Y.A.M Tengku Zerafina (Puteri) - Y.A.M Tengku Zatashah (Puteri) - D.Y.T.M Tengku Amir Shah (Putera, Raja Muda Selangor)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Alam Shah, Klang', `lokasi_istana`)
WHERE `sultan_id` = 311;

-- Selangor | manuskrip #307 Kitab Tarjamah Al-‘Alâmat Al-‘Allâmat
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Disimpan di Museum Samparaja Bima, Nusa Tenggara Barat, Indonesia, di bawah pendaftaran koleksi No. 2.9 (CXI) (Analisis Khazanah Manuskrip, t.t.; Mukhlis, 2021).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Manuskrip asalnya dicatatkan dikarang sekitar tahun 1881 Masihi (Analisis Khazanah Manuskrip, t.t.).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Teks salinan ini selesai disalin di Makkah pada hari Khamis, 11 Rabiulawal 1301 Hijrah (bersamaan dengan 10 Januari 1884 Masihi) oleh seorang penyalin awam (faqir) (Mukhlis, 2021).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merangkumi bidang keilmuan Tauhid/Kalam, dengan memfokuskan kepada perbahasan Akidah, Kosmologi, dan Eskatologi Islam (Analisis Khazanah Manuskrip, t.t.; Mukhlis, 2021).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya ini memfokuskan perbahasan kepada dua tema teologi yang besar. Tema pertama membahaskan hal gaib mengenai awal penciptaan alam (creatio ex nihilo), di mana ia bermula secara terperinci daripada penciptaan Nur Muhammad sehinggalah kepada penciptaan susun atur langit dan bumi. Tema kedua pula menjurus kepada gambaran eskatologi Islam (hari akhirat), yang menceritakan perihal sakaratul maut, soal siasat dan alam kubur, tanda-tanda besar berlakunya Kiamat, keadaan manusia di Padang Mahsyar, cabaran di titian sirat, berserta konsep terperinci mengenai balasan syurga dan seksaan neraka (Analisis Khazanah Manuskrip, t.t.; Mukhlis, 2021). Karya ini bukan sahaja berfungsi sebagai teks akidah, tetapi bertindak sebagai panduan moral membimbing masyarakat untuk beramal ibadah sebagai persiapan kehidupan selepas mati (Analisis Khazanah Manuskrip, t.t.).', `sinopsis`)
WHERE `id` = 307;

-- Selangor | manuskrip #308 Al-Faridatus Saniyah wal Khuthbatul Bahiyah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah asli ini telah dicetak di Makkah melalui penerbit berprestij tinggi iaitu Mathba''ah al-Miriyah al-Kainah. Ia kemudiannya tersebar secara meluas di institusi-institusi agama dan masjid di Nusantara, terutamanya di Tanah Melayu dan Selangor (Analisis Khazanah Manuskrip, t.t.; Wan Mohd. Shaghir, 2014).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Manuskrip asalnya selesai dikarang pada hari Isnin, akhir Muharam 1321 Hijrah (bersamaan kira-kira awal tahun 1903 Masihi) (Wan Mohd. Shaghir, 2014).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Edisi cetakan pertamanya telah mula dikeluarkan pada tahun 1331 Hijrah (Wan Mohd. Shaghir, 2014).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Liturgi Islam / Teks Khutbah Jumaat (Sejarah Intelektual, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya dwi bahasa ini mengandungi himpunan panduan dan teks khutbah Jumaat yang tersusun bagi kegunaan para khatib. Ia turut mengandungi kata-kata pujian (taqriz) dan pengiktirafan daripada tokoh-tokoh ulama Makkah sezamannya, iaitu Syeikh Abdullah Daud al-Fathani dan saudaranya Syeikh Muhammad Nur Daudi al-Fathani (Wan Mohd. Shaghir, 2014).', `sinopsis`)
WHERE `id` = 308;

-- Selangor | manuskrip #310 Karya Kiyai Haji Tengku Muhammad: Badi'uz Zhuhur, Munajat Sebelum Faja
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber di manakah lokasi naskhah manuskrip tulisan tangan asal ini disimpan pada masa kini.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh naskhah diselesaikan (berdasarkan catatan pengarang asal):• Munajat Sebelum Fajar: 14 Mei 1966.• I''tiqad Ahlis Sunnah wal Jamaah: 10 Julai 1968.• Al-Wasilah: 3 April 1969 (diselesaikan sewaktu beliau berada di Mekah) (Muhammad Safwan Al Jambi, t.t.).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab Badi''uz Zhuhur direkodkan telah diterbitkan dan dicetak oleh syarikat penerbitan Al-Ahmadiah di Singapura pada sekitar tahun 1930-an (Muhammad Safwan Al Jambi, t.t.).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memfokuskan kepada bidang Aqidah/Tauhid (I''tiqad) serta bimbingan Tasawuf/Amalan (Munajat dan Wasilah) (Muhammad Safwan Al Jambi, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Huraian sinopsis secara menyeluruh bagi setiap karya tidak disediakan di dalam sumber. Secara umumnya, karya-karya ini dikarang sebagai panduan akidah Ahli Sunnah Wal Jamaah dan amalan penyucian jiwa (seperti munajat waktu sahur) buat para muridnya (Muhammad Safwan Al Jambi, t.t.).', `sinopsis`)
WHERE `id` = 310;

-- Pahang | ulama #229 Haji Uthman bin Haji Senik
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau mempunyai darah pahlawan dan bangsawan, merupakan cucu kepada Raja Legeh dan cicit kepada Haji Salim, seorang pahlawan Bugis dari Sulawesi.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1838', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '21 Jun 1918 (12 Ramadan 1336h) di Pekan, Pahang. Beliau dikebumikan di Tanah Perkuburan Islam Batu 2, Ketapang, Pekan.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal beliau bermula di Kelantan dan kemudian ke pengajian ke Pondok Bendang Daya, Patani, di bawah bimbingan Syeikh Wan Mustafa (Tok Bendang Daya I).Mekah: Beliau mendalami ilmu agama di Mekah dan berguru dengan ulama besar seperti Syeikh Nik Dir Patani dan Syeikh Wan Ali Kutan.Sebab Berpindah: Sebelum ke Pahang, beliau pernah berkhidmat sebagai \\"pawang\\" atau penasihat agama di istana Kelantan. Namun, berlaku perselisihan faham yang menyebabkan beliau berhijrah ke Pahang.3."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Perintis Institusi Fatwa Pahang
Sebagai Mufti Pahang pertama (1905–1918), beliau meletakkan batu asas kepada pentadbiran undang-undang Islam di negeri tersebut. Sebelum lantikan beliau, urusan agama tidak mempunyai struktur yang tersusun di peringkat negeri. Beliau bertanggungjawab memberikan nasihat hukum kepada Sultan dan menyelaraskan urusan fatwa mengikut Mazhab Syafi''i.
2. Pendidikan Melalui Sistem Pondok
Beliau mengasaskan Pondok Kampung Ketapang Tengah di Pekan. Pondok ini menjadi pusat tumpuan penuntut ilmu dari seluruh Pahang dan luar negeri. Melalui sistem ini, beliau melahirkan ramai ulama dan kadi tempatan yang kemudiannya meneruskan dakwah di daerah masing-masing.
3. Mendidik Semangat Jihad Pahlawan Pahang
Sumbangan beliau yang paling unik adalah peranannya sebagai guru agama dan guru silat kepada pahlawan-pahlawan Pahang.
• Guru Mat Kilau: Beliau merupakan individu penting yang membentuk kerohanian Mat Kilau sebelum pahlawan tersebut menyambung pengajian di Terengganu.
• Beliau menekankan bahawa perjuangan menentang penjajah British mestilah berlandaskan syariat dan niat kerana Allah SWT.
4. Kepakaran dalam Perubatan Tradisional
Beliau sangat mahir dalam ilmu herba dan perubatan Islam. Produk beliau yang paling terkenal ialah Makjun Haji Montok, yang bukan sahaja digunakan sebagai ubat kesihatan tetapi juga dianggap sebagai simbol kekuatan fizikal bagi mereka yang mempelajari ilmu persilatan pada waktu itu.
5. Legasi Ilmu dan Keluarga
Beliau meninggalkan keturunan yang juga menjadi ulama besar. Anak beliau, Haji Abdul Rahman bin Haji Uthman (Tok Selehor), menjadi antara ulama paling berpengaruh di Kelantan dan Nusantara. Ini menunjukkan ketokohan beliau dalam mendidik generasi seterusnya menjadi ilmuwan yang berwibawa.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berdasarkan catatan sejarah ulama Nusantara, hanya terdapat dua karya utama yang dikaitkan dengan beliau:
1. Majliatul MushalliKandungan: Sebuah risalah atau kitab berkaitan tatacara dan rahsia dalam ibadah solat.Status: Pernah dicetak menggunakan kaedah huruf batu (litografi) di Singapura suatu masa dahulu.
2. Kitab Perubatan Tradisional. Kandungan: Mengandungi pelbagai petua perubatan berasaskan akar kayu yang terdapat di Pahang, jampi serapah, serta kaedah pembuatan makjun.
Status: Naskhah asal kitab ini dilaporkan tidak lagi dijumpai secara lengkap. Walau bagaimanapun, ilmu perubatan beliau diwarisi melalui amalan pembuatan "Makjun Haji Montok" yang pernah terkenal di kalangan masyarakat setempat.Maklumat Manuskrip', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkuburan Islam di Batu 2, Kampung Ketapang, Bandar Diraja Pekan', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Al-Mu’adzam Shah'
WHERE `ulama_id` = 229;

-- Pahang | ulama #230 Tuk Shihabuddin bin Zainal Abidin
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berketurunan Minangkabau (Raja Pagarruyung). Datuk beliau, Tengku Muhammad (Sudi Bilang), berhijrah ke Pahang untuk menyebarkan dakwah di daerah Temerloh.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1141H/1728M di Kampung Tanjung Keramat, Kuala Semantan, Temerloh', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekitar tahun 1806M (beberapa sumber menyebut tahun 1800M) di Kampung Berhala Gantang, Temerloh, Pahang', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Belajar mengaji daripada bapa beliau sendiri, Zainal Abidin, sebelum berguru dengan Kadi Ismail di Kampung Bangau Tanjung. Beliau juga mendapat pengaruh kuat daripada ajaran Fakih Abdullah Yusuf yang membawa rujukan kitab-kitab dari Yaman"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Desa Takwa Berhala Gantang: Beliau mengasaskan Kampung Berhala Gantang sebagai pusat pengajian Islam utama di Pahang. Tempat ini menjadi tumpuan alim ulama dari seluruh negeri untuk mendalami ilmu agama.
Dwi-Peranan: Selain sebagai ulama, beliau juga dikenali sebagai saudagar besar yang berniaga sambil berdakwah sehingga ke Kuala Lipis.
Gelaran "Sultan": Dalam beberapa catatan tradisi lisan, beliau kadangkala digelar sebagai Sultan Shahbuddin, yang merujuk kepada autoriti atau kedudukan tinggi beliau dalam masyarakat', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Syair Asyikin: Karya tasawuf agung beliau yang mengandungi lebih 1,000 bait syair.
Syair al-Ghafilah: Sebuah puisi indah yang menceritakan sejarah sosial dan tokoh-tokoh ulama Pahang pada abad ke-18.
Karya Lain: Beliau juga dikaitkan dengan penulisan Syair Kiamat, Syair Burung, dan nota-nota pengajian agama yang diwarisi oleh anak-anak beliau
.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampung Berhala Gantang, Temerloh, Pahang', `makam`),
  `kesultanan_berkaitan` = 'Beliau hidup pada zaman Kesultanan Melayu Melaka-Pahang (Waris Bendahara Johor-Pahang). Tempoh hayat beliau merangkumi pemerintahan beberapa orang Bendahara yang memegang kuasa di Pahang bagi pihak Kesultanan Johor:
• Bendahara Tun Abbas: (Mangkat 1736).
• Bendahara Tun Husain: (Mangkat 1748).
• Bendahara Tun Abdul Majid: (Pemerintah yang paling lama dalam tempoh hayat beliau, memerintah 1770–1802).
• Bendahara Tun Muhammad (Tun Koris): (Memerintah 1802–1803).
Pada zaman ini, Pahang masih merupakan sebahagian daripada empayar Johor-Pahang sebelum ia menjadi kesultanan yang berdaulat sepenuhnya di bawah Dinasti Bendahara'
WHERE `ulama_id` = 230;

-- Pahang | ulama #255 Kadi Ibrahim bin Hurairah
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dilahirkan di Kampung Berhala Gantang, Temerloh, dan mempunyai salasilah keluarga yang hebat. Dari sebelah ibu, beliau adalah cucu kepada Tuk Shihabuddin bin Zainal Abidin, manakala dari sebelah bapa, beliau berketurunan pembesar Perak (Datuk Matang).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dipercayai beliau lahir disekitar 1830-an di Kampung Berhala Gantang, Temerloh', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1918 di Penjom, Kuala Lipis, Pahang', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau memulakan pengajian di Berhala Gantang sebelum menyambung pelajaran ke Cenor di bawah bimbingan Kadi Haji Abdul Rahman di Kampung Kertau. Pada tahun 1870, beliau melanjutkan pengajian ke Mekah selama beberapa tahun"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Kadi Temerloh & Lipis: Beliau merupakan antara individu awal yang dilantik secara rasmi sebagai Kadi oleh Sultan Ahmad Al-Mu’adzam Shah. Beliau pernah bertugas di Temerloh dan kemudian di Kuala Lipis (pusat pentadbiran Pahang ketika itu).
• Penggubalan Undang-undang: Sebagai kadi senior, beliau terlibat dalam memberikan pandangan hukum bagi kes-kes mahkamah syariah awal di Pahang, terutamanya yang berkaitan dengan undang-undang keluarga dan harta pusaka.
• Penyambung Legasi: Beliau memastikan tradisi keilmuan di Berhala Gantang terus hidup selepas kewafatan datuknya, Tuk Shihabuddin.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Syifa al-Abdan: Sebuah kitab yang menyentuh perihal perubatan dan kesihatan tubuh badan.
Kitab Pengetahuan Hati: Beliau ada menulis mengenai sifat-sifat hati, di mana beliau menghuraikan sepuluh perkara yang tidak patut ada bagi hati, termasuklah lalai dari zikirullah, takbur, dan syirik.
Manuskrip Ilmu Tauhid dan Fikah: Beliau mengarang pelbagai naskhah kitab yang menjadi rujukan penting dalam pelajaran agama di Pahang pada zamannya. Beberapa naskhah tulisan tangan beliau dilaporkan masih disimpan oleh keturunannya, seperti Pak We Salleh Kerdau.
Catatan Hukum-Hakam: Sebagai Kadi Besar Pahang, beliau banyak menulis nota dan panduan berkaitan pengurusan mahkamah syariah dan hukum-hakam kekeluargaan Islam untuk kegunaan pentadbiran agama di Hulu Pahang.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Penjom, Kampung Pagar, Penjom, Kuala Lipis, Pahang.', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Al-Mu’adzam Shah'
WHERE `ulama_id` = 255;

-- Pahang | ulama #208 Tuan Muhammad bin Shihabuddin bin Zainal Abidin
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bapa beliau adalah Tuk Shihabuddin bin Zainal Abidin (Imam Syahibudin) manakala datuk beliau ialah Zainal Abidin. Moyang beliau ialah Tengku Muhammad (Sudi Bilang), seorang putera diraja dari Pagarruyung, Minangkabau yang berhijrah ke Pahang untuk berdakwah', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dilahirkan sekitar tahun 1760-an di Kampung Berhala Gantang, Temerloh, Pahang', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dilaporkan mangkat pada sekitar tahun 1806M atau ada sumber lain menyebut sekitar tahun 1810M dalam usia hampir 50 tahun.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan Awal di Berhala Gantang: Beliau menerima asuhan agama pertama daripada bapanya sendiri, Tuk Shihabuddin, di pusat pengajian yang diasaskan keluarga mereka di Kampung Berhala Gantang, Temerloh.","Pengajian di Mekah: Setelah menguasai asas ilmu di tanah air, beliau berangkat ke Mekah untuk mendalami ilmu agama dengan lebih mendalam. Beliau menetap di sana selama beberapa tahun dan berguru dengan ulama-ulama besar di Masjidil Haram.","Kepakaran Ilmu: Sekembalinya dari Mekah pada sekitar tahun 1780-an, beliau telah menguasai pelbagai cabang ilmu turath termasuk Fikah, Tauhid, dan Tasawuf. Beliau juga mahir dalam seni khat, yang dibuktikan melalui naskhah-naskhah manuskrip yang disalinnya."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Memperkukuh Pentadbiran Syariah Pahang
Beliau merupakan individu penting dalam sejarah perundangan Islam di Pahang. Rekod sejarah menunjukkan beliau memegang jawatan Qadhi (Kadi) Besar Pahang pada tahun 1791 [1, 2]. Peranan beliau bukan sahaja sebagai hakim, malah sebagai penasihat agama kepada pemerintah (Bendahara Tun Abdul Majid) dalam urusan pentadbiran negeri mengikut hukum syarak [2, 3].
2. Peneraju Pusat Pendidikan Berhala Gantang
Sebagai anak sulung kepada Tuk Shihabuddin, beliau mengambil alih tanggungjawab menguruskan Pondok Berhala Gantang di Temerloh [2, 4]. Di bawah kepimpinan beliau, pondok tersebut menjadi tumpuan penuntut dari serata pelosok Pahang, sekali gus menjadikan kampung tersebut sebagai "Kota Ilmu" atau pusat intelektual Islam yang paling berpengaruh di Hulu Pahang pada waktu itu [4].
3. Kelestarian Manuskrip dan Persuratan
Beliau merupakan seorang penyalin dan pengarang manuskrip yang prolifik. Sumbangan beliau dalam bidang ini termasuk:
• Penyalinan Kitab Turath: Beliau menyalin banyak kitab agama untuk dijadikan bahan rujukan penuntut di pondok [2, 5].
• Penyebaran Karya Bapa: Beliau bertanggungjawab menyebar luas dan mendokumentasikan karya-karya tasawuf bapanya, seperti Syair Asyikin, supaya tidak hilang ditelan zaman [5].
• Keindahan Seni Khat: Manuskrip tulisan beliau yang tersimpan di muzium menjadi bukti kehalusan seni khat dan ketelitian intelek ulama Pahang pada abad ke-18 [1, 5].
4. Tokoh Hubungan Antarabangsa (Mekah–Pahang)
Hasil daripada pengajian lamanya di Mekah, beliau menjadi jambatan ilmu yang membawa pulang kitab-kitab dan metodologi pengajian dari Tanah Suci untuk disesuaikan dengan masyarakat setempat [2, 3]. Ini membantu memodernkan sistem pengajian pondok di Pahang pada era tersebut.
5. Legasi Kerohanian dan Kepimpinan
Beliau meninggalkan keturunan yang terus memegang jawatan kadi dan guru agama di Temerloh selama beberapa generasi [2, 4]. Kebijaksanaan beliau dalam menguruskan hal ehwal agama menyebabkan beliau diberi gelaran penghormatan yang tinggi oleh masyarakat, malah makamnya dihormati sebagai tapak sejarah yang melambangkan kekuatan Islam di Temerloh [4].', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Manuskrip Salasilah dan Sejarah
• Catatan Salasilah Keluarga: Beliau bertanggungjawab mendokumentasikan rantaian keturunan keluarga Shihabuddin (Minangkabau-Pahang). Manuskrip ini menjadi rujukan utama bagi cicitnya, Kadi Ibrahim bin Abu Hurairah, ketika menyusun kitab Syifa al-Abdan.
• Nota Sejarah Temerloh: Beliau meninggalkan catatan mengenai pembukaan Kampung Berhala Gantang dan peranan bapanya sebagai ulama perintis di daerah tersebut.
2. Manuskrip Syair Tasawuf (Penyalinan)
Sebagai pewaris utama, Tuan Teh merupakan penyalin utama kepada karya-karya agung bapanya, Tuk Shihabuddin. Antara manuskrip yang disalin dengan tulisan tangan beliau ialah:
• Syair Asyikin: Manuskrip ini mengandungi ajaran tasawuf yang mendalam dalam bentuk puisi. Keindahan khat Tuan Teh dalam menyalin syair ini diakui oleh pengkaji manuskrip.
• Syair al-Ghafilah: Manuskrip yang menceritakan perihal sosiopolitik dan tokoh-tokoh agama di Pahang pada penghujung abad ke-18.
3. Manuskrip Fikah dan Tauhid
• Kumpulan Nota Pengajian: Terdapat helaian manuskrip yang mengandungi nota-nota pengajian agama (kitab-kitab kecil) yang digunakan beliau semasa mengajar di pondok.
• Naskhah Kitab Faraid: Disebabkan kedudukannya sebagai Kadi Besar Pahang pada tahun 1791, beliau banyak menyalin dan menyusun nota mengenai hukum pembahagian harta pusaka untuk kegunaan mahkamah syariah awal.
4. Ciri-Ciri Manuskrip Beliau
• Kualiti Khat: Tulisan beliau dikenali sebagai sangat teliti, kemas, dan menggunakan gaya khat yang dipengaruhi oleh gaya penulisan ulama Mekah (kerana beliau lama menuntut di sana).
• Lokasi Penyimpanan: Sebilangan kecil helaian asal manuskrip beliau kini disimpan sebagai koleksi peribadi waris di Kampung Berhala Gantang, manakala salinan digital atau maklumat mengenainya boleh dirujuk di Lembaga Muzium Negeri Pahang (Muzium Tokoh Kuantan).
5. Kitab yang Pernah Dicetak
Terdapat rekod lisan yang menyatakan beberapa risalah kecil karangan beliau pernah dibawa ke Mekah oleh murid-muridnya dan dicetak menggunakan kaedah huruf batu (litografi), namun naskhah fizikal yang lengkap sangat sukar ditemui pada masa kini.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkarangan Masjid Al-Hasan, Kampung Berhala Gantang, Temerloh, Pahang', `makam`),
  `kesultanan_berkaitan` = 'Tuan Muhammad bin Shihabuddin (Tuan Teh) hidup pada era Kesultanan Melayu Melaka-Pahang (juga dikenali sebagai era Waris Bendahara Johor-Pahang).
Bendahara Tun Abdul Majid (Pemerintah 1770–1802):
1. Ini merupakan era kemuncak sumbangan Tuan Teh. Beliau mempunyai hubungan yang sangat rapat dengan Bendahara Tun Abdul Majid sehingga dilantik menjadi Qadhi (Kadi) Besar Pahang pada tahun 1791. Di bawah naungan Bendahara inilah, Tuan Teh mengukuhkan pusat pengajian di Berhala Gantang.
Bendahara Tun Muhammad (Tun Koris) (Pemerintah 1802–1803):
2. Tuan Teh masih hidup dan meneruskan peranannya sebagai ulama di penghujung hayat beliau semasa fasa peralihan kuasa ini.
Era beliau adalah sebelum bermulanya Kesultanan Pahang Moden yang berdaulat sepenuhnya (yang hanya bermula pada tahun 1881 di bawah Sultan Ahmad). Oleh itu, dalam dokumen sejarah, beliau sering dirujuk sebagai ulama yang berkhidmat di bawah pemerintahan Bendahara Pahang.'
WHERE `ulama_id` = 208;

-- Pahang | ulama #209 Haji Ishak bin Muhammad Arif
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berketurunan Kesultanan Rawa dari Sumatera. Bapanya, Muhammad Arif (Panglima Perang Muhammad Arif), adalah seorang panglima perang yang seangkatan dengan pahlawan Pahang, Mat Kilau', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1908 di Kampung Rawa, Chemor, Perak', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau meninggal dunia pada 21 Februari 1992 pada usia 84 tahun. Jenazah beliau disemadikan di Tanah Perkuburan Islam Kampung Bukit Kemuning, Dong, Raub, Pahang', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan awal di Sekolah Melayu Dong sebelum mendalami ilmu agama daripada pelbagai ulama tersohor"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Tokoh Murabbi Tarekat Naqshabandiyyah
Beliau merupakan pemegang amanah dan pemimpin utama Tarekat Naqshabandiyyah Khalidiyyah di Pahang Barat.
• Amalan Bersuluk: Beliau sangat aktif menganjurkan program bersuluk (pengasingan diri untuk beribadah) bagi tujuan penyucian jiwa. Sepanjang hayatnya, beliau telah memimpin lebih daripada 120 kali amalan bersuluk di Surau Ehyaul Qulub, Dong.
• Penyebaran Ilmu Ihsan: Beliau berjaya melahirkan ramai murid yang kemudiannya menjadi tokoh agama besar, termasuk Tuan Guru Dr. Jahid Sidek (tokoh tasawuf kebangsaan).
2. Dokumentasi Sejarah Masyarakat Rao (Rawa)
Beliau dianggap sebagai "Arkib Berjalan" bagi masyarakat keturunan Rao di Malaysia.
• Penulisan Manuskrip Salasilah: Sumbangan terbesar beliau adalah menulis manuskrip Jawi yang merekodkan sejarah penghijrahan masyarakat Rao dari Sumatera ke Tanah Melayu, khususnya ke daerah Raub dan Perak.
• Kajian Sejarah: Manuskrip beliau menjadi rujukan utama bagi pengkaji sejarah untuk memahami peranan masyarakat Rao dalam Perang Saudara Pahang dan sumbangan mereka dalam pembukaan penempatan di Pahang Barat.
3. Kepimpinan Masjid dan Komuniti
• Imam Termuda: Beliau merupakan antara individu termuda yang ditauliahkan sebagai Imam oleh Sultan Pahang pada usia 24 tahun (tahun 1932).
• Khidmat Kariah: Beliau berkhidmat sebagai Imam di Masjid Kariah Lechar, Raub selama puluhan tahun, di mana beliau bukan sahaja menjadi pemimpin solat tetapi juga hakim masyarakat dan rujukan utama dalam urusan keluarga serta undang-undang Islam setempat.
4. Pengasas Pusat Zikir (Surau Ehyaul Qulub)
Beliau mengasaskan Surau Ehyaul Qulub di Kampung Temau, Dong. Surau ini bukan sekadar tempat solat, tetapi berfungsi sebagai:
• Pusat pengajian kitab-kitab turath (kitab kuning).
• Pusat latihan kerohanian dan zikir bagi penduduk sekitar dan murid dari luar negeri.
5. Legasi Ilmu Penulisan
Beliau banyak meninggalkan nota-nota pengajian berkaitan ilmu tauhid dan tasawuf yang ditulis secara tradisional. Karya-karya beliau kini menjadi subjek kajian disertasi di peringkat Sarjana (Master) dan PhD di universiti-universiti tempatan (seperti UM dan UKM) yang mengkaji tentang doktrin tarekat di Malaysia.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dianggap sebagai perintis dokumentasi sejarah masyarakat Rao di Pahang dan Malaysia melalui penulisan manuskrip.
• Manuskrip Salasilah Rao: Beliau menulis manuskrip Jawi yang merekodkan salasilah keturunan masyarakat Rao, sejarah penghijrahan mereka ke Dong, serta penglibatan mereka dalam Perang Saudara Pahang.
• Penyuntingan Karya: Manuskrip beliau telah dikaji dan disunting oleh Zaffuan bin Haji Manap ar-Rawi untuk diterbitkan sebagai bahan rujukan sejarah.
• Karya Tasawuf: Beliau juga meninggalkan karya berkaitan doktrin dan amalan Tarekat Naqshabandiyyah yang menjadi subjek kajian disertasi akademik di universiti tempatan.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Kampung Bukit Kemuning, Dong, Raub, Pahang', `makam`),
  `kesultanan_berkaitan` = 'Sultan Abdullah Al-Mu’adzam Shah (Pemerintah 1917–1932):
Beliau membesar dan mula berkhidmat di penghujung zaman pemerintahan Sultan Abdullah.
Sultan Abu Bakar Ri’ayatuddin Al-Mu’adzam Shah (Pemerintah 1932–1974):
Ini adalah zaman utama khidmat beliau. Beliau ditauliahkan sebagai Imam Masjid Kariah Lechar pada tahun 1932, iaitu tahun pertama Sultan Abu Bakar menaiki takhta. Beliau berkhidmat di bawah naungan baginda selama 42 tahun.
Sultan Haji Ahmad Shah Al-Musta’in Billah (Pemerintah 1974–2019):
Beliau meneruskan peranannya sebagai ulama tasawuf dan pemimpin tarekat yang disegani di daerah Raub sehingga beliau menghembuskan nafas terakhir pada tahun 1992'
WHERE `ulama_id` = 209;

-- Pahang | sultan #419 Sultan Ahmad Al-Mu'adzam Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ahmad, Al-Mu''adzam Shah', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Duli Yang Maha Mulia Sultan Ahmad Al-Mu’adzam Shah ialah anakanda kepada Bendahara Ali dengan Che Long, juga dikenali sebagai Che Lingga. Bendahara Ali adalah pemerintah Negeri Pahang bagi tahun 1806 hingga 1857', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '23 Mei 1836 bersamaan 5 Muharram 1252H, di istana ayahandanya di Pulau Maulana, Pekan', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Di Makam Diraja di Kampung Marhum, Kuala Pahang pada 11 Mei 1914.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ahmad Al-Mu''adzam Shah menerima pendidikan tradisional Melayu dan Islam sejak kecil, seperti kebanyakan kerabat diraja Melayu pada abad ke-19. Baginda mempelajari:
• ilmu agama Islam,
• al-Quran,
• adat istiadat Melayu,
• kepimpinan pemerintahan,
• serta latihan ketenteraan dan pentadbiran negeri.
Pendidikan baginda lebih banyak diperoleh melalui didikan istana dan pengalaman pemerintahan bersama pembesar Pahang kerana pada zaman tersebut belum wujud sistem pendidikan moden secara meluas di Tanah Melayu. Baginda juga terkenal sebagai seorang pemimpin yang mahir dalam strategi peperangan semasa Perang Saudara Pahang.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menyatukan negeri Pahang
Baginda berjaya menamatkan Perang Saudara Pahang dan menyatukan kawasan-kawasan pemerintahan di bawah satu pentadbiran yang lebih tersusun.
Menjadi Sultan pertama Pahang moden
Pada tahun 1881, baginda dimasyhurkan sebagai Sultan Pahang pertama, sekali gus mengukuhkan sistem kesultanan dan pentadbiran negeri.
Mengukuhkan pentadbiran negeri
Baginda memperkemaskan sistem pemerintahan dengan kerjasama para pembesar Melayu bagi memastikan keamanan dan kestabilan negeri.
Menjalinkan hubungan dengan British
Baginda mengekalkan hubungan diplomatik dengan pihak British untuk menjaga kestabilan politik dan pembangunan negeri walaupun Pahang akhirnya menerima penasihat British pada tahun 1888.
Membangunkan ekonomi negeri
Pada zaman pemerintahan baginda, kegiatan perlombongan emas, pertanian, dan perdagangan mula berkembang, membantu meningkatkan ekonomi Pahang.
Memelihara adat dan agama Islam
Baginda memainkan peranan penting dalam mengekalkan adat Melayu dan memperkukuh kedudukan Islam dalam pemerintahan negeri.', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Mangga Tunggal
• Istana ini merupakan antara pusat pemerintahan awal baginda di Pekan dan menjadi tempat urusan pentadbiran diraja.
Istana Pulau Tawar
• Kawasan Pulau Tawar mempunyai hubungan rapat dengan keluarga diraja dan pembesar Pahang pada zaman baginda.
Pekan
• Pekan menjadi pusat pemerintahan utama Kesultanan Pahang semasa pemerintahan baginda dan kekal sebagai bandar diraja Pahang hingga kini.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Di Kampung Marhum Kuala Pahang', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tok Shihabuddin'
WHERE `sultan_id` = 419;

-- Pahang | sultan #420 Sultan Mahmud Ibni Almarhum Sultan Ahmad
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia Sultan Abdul Jalil Nasir Shah ibni Almarhum Sultan Ahmad Al-Mu’adzam Shah, Sultan Pahang
Marhum Bukit Bius', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda berasal daripada keturunan Bendahara Pahang yang kemudiannya menjadi keluarga Kesultanan Pahang moden. Salasilah ini bersambung hingga kepada Sultan Pahang masa kini', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '4 Februari 1868 bersamaan 10 Syawal 1254H.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '19 Jun 1917 di Rumah Rehat Kuala Pahang.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Walaupun Baginda mendapat pelajaran secara tidak formal tetapi tanda-tanda kepandaian, kecerdikan dan kebijaksanaan Baginda memang terserlah. Tengku Mahmud bijak berkira bicara dan berunding. Pegawai- pegawai British yang datang ke Pahang pada masa itu sangat tertarik hati dan memuji kebijaksanaan Tengku Mahmud. Pergaulan yang baik dengan pegawai-pegawai British memberi peluang kepada Tengku Mahmud belajar menulis dan membaca serta cara-cara berfikir sebagai seorang yang bakal menggantikan ayahandanya.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meneruskan kestabilan pemerintahan negeri
1. Baginda meneruskan pentadbiran negeri selepas pemerintahan Sultan Ahmad Al-Mu’adzam Shah dan memastikan keamanan Pahang kekal terpelihara.
Memelihara institusi Kesultanan Pahang
2. Baginda mengekalkan kedudukan institusi diraja sebagai simbol perpaduan rakyat dan kesinambungan pemerintahan Melayu di Pahang.
Mengekalkan adat dan agama Islam
3. Baginda terus memartabatkan adat Melayu serta memperkukuh peranan Islam dalam kehidupan masyarakat dan pentadbiran negeri.
Kerjasama dalam pentadbiran moden
4. Dalam era pengaruh British yang semakin kuat, baginda membantu mengekalkan kelancaran pentadbiran negeri dengan menyesuaikan sistem tradisional Melayu dengan pentadbiran moden.
Menjamin peralihan pemerintahan yang teratur
5. Walaupun pemerintahan baginda singkat, baginda berjaya memastikan kesinambungan pemerintahan diraja Pahang berjalan dengan stabil sebelum diwarisi oleh Sultan berikutnya.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Pahang di Pekan', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Haji Uthman Senik, Tok Shihabuddin'
WHERE `sultan_id` = 420;

-- Pahang | sultan #379 Sultan Abdullah Al-Mu'tassim Billah Shah
UPDATE `sultans` SET `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda merupakan putera yang kelima Al-Marhum Sultan Ahmad Al-Mu’adzam Shah Ibni Al-Marhum Bendahara Ali.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '25 Syawal 1296 bersamaan 12 Oktober 1874, di istana ayahandanya dan bondanya Cik Su’ma di Pekan Lama.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '22 Jun 1932', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda juga amat meminati seni dan budaya di mana semasa pemerintahan Baginda, kegiatan seni dan budaya seperti joget dan gamelan sangat giat diadakan. Kegiatan sukan dan permainan tradisional Melayu juga sering diadakan seperti lumba perahu, menuba, memburu dan silat.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Kampung Marhum, Kuala Pahang', `lokasi_makam`)
WHERE `sultan_id` = 379;

-- Pahang | sultan #421 Sultan Sir Abu Bakar Ri'ayatuddin Al-Mu'azzam Shah
UPDATE `sultans` SET `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda merupakan putera kepada Al-Marhum Sultan Abdullah dengan Che Kalsum bt Abdullah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '29 Mei 1904 bersamaan 14 Rabi’ul Awal Tahun 1322 Hijrah', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '5 Mei 1974 di Istana Kecil, Pekan setelah memerintah negeri Pahang selama 42 tahun.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda telah mendapat pendidikan awal di Sekolah Melayu Pekan. Selepas itu, Baginda menyambung pendidikannya di dalam aliran Inggeris di Maktab Melayu Kuala Kangsar atau dikenali sebagai Malay College Kuala Kangsar(MCKK) di Negeri Perak.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Semasa penjajahan Jepun dalam tahun 1941 hingga tahun 1945, Al-Marhum telah bersetuju dengan secara sulit supaya orang-orang Melayu dalam negeri ini menubuhkan Pasukan Tentera Wataniah yang dikenali dengan nama ‘Pasukan 136’ yang ketika itu diketuai oleh Yoep Mahidin, Tun Haji Abdul Razak Hussain, Tan Sri Ghazalie Shafie dan Abdul Rahman Ismail. Peranan yang dimainkan oleh Baginda dalam menghadapi jajahan Tentera Jepun di Pahang telah membuktikan kewibawaan Baginda sebagai Raja yang berdaulat.
Peristiwa di mana Baginda ditahan selama 27 hari di Ladang Getah Ng Tiong Kiat, Sungai Jerik (17 Ogos 1945 – 9 September 1945) menjadi natijah kecekapan, kecekalan, kesabaran dan kewibawaan Baginda dalam mengatasi saat-saat yang sangat kritikal. Kejadian tersebut telah menggemparkan masyarakat Pahang pada ketika itu.
Kepesatan pertumbuhan ekonomi seperti perlombongan bijih timah, emas dan perladangan getah berlaku pada zaman pemerintahan Baginda sejurus selepas Kemerdekaan Tanah Melayu. Semasa pemerintahan Baginda juga, ibu negeri Pahang yang pada ketika itu Kuala Lipis, telah dipindahkan ke Kuantan. Sebagai seorang Raja Pemerintah yang sangat prihatin atas segala hal ehwal berkaitan perkembangan agama Islam di Negeri Pahang, Baginda telah mengambil beberapa langkah untuk kemajuan dan kebangkitan agama. Di antaranya, pada Mac 1950 menubuhkan Majlis Agama Islam dan Adat Istiadat Melayu Pahang, menghidupkan kembali jawatan Mufti kerajaan kepada jawatan Kadi Besar serta mewujudkan sebuah Sekolah Arab Tinggi dengan nama Kuliah Al-Lughah Waddin Al-Sultan Abu Bakar Pahang dalam tahun 1941.
Baginda merupakan seorang Raja pencetus kemodenan atau pembawa arus perubahan di dalam sejarah Negeri Pahang moden. Banyak adat-adat yang tidak bersesuaian pada masa itu ditinggalkan. Baginda mengikut dan bergerak menurut masa dari segi pemikiran, pemerintahan dan memimpin rakyat.
Baginda juga turut menyokong proses untuk mendapatkan kemerdekaan untuk Tanah Melayu pada ketika itu. Ketika pemerintahan Baginda jugalah telah lahir ramai pendekar-pendekar yang handal di negeri Pahang.
Di zaman pemerintahan Baginda, bermulalah mercu tanda pembangunan Negeri Pahang moden, di mana perubahan dari segi politik dan sosial berlaku dengan cukup pesat walaupun dengan kemaraan Tentera Jepun di Tanah Melayu ketika Perang Dunia Kedua.', `sumbangan`)
WHERE `sultan_id` = 421;

-- Pahang | sultan #422 Sultan Haji Ahmad Shah Al-Musta'in Billah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia Sultan Haji Ahmad Shah Al-Musta’in Billah, Sultan dan Raja Pemerintah Negeri Pahang dan segala jajahan takluknya.', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Marhum merupakan anakanda ketiga Al-Marhum Sultan Sir Abu Bakar Ri’ayatuddin Al-Mu’adzam Shah Ibni Al-Marhum Sultan Abdullah Al-Mu’tassim Billah dengan Al-Marhumah Tengku Ampuan Besar Pahang Raja Hajjah Fatimah binti Al-Marhum Sultan Iskandar Shah.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '24 Oktober 1930 di Istana Mangga Tunggal (bersebelahan Istana Kuning, Pekan Lama) Bandar Diraja Pekan.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '(17 Ramadan 1440 Hijrah) pada jam 8:50 pagi di Institut Jantung Negara (IJN), Kuala Lumpur.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Marhum diasuh dan dididik dalam pandangan serta perhatian Paduka Ninda Al-Marhum iaitu DYMM Sultan Iskandar Shah Perak yang bersemayam di Kuala Kangsar, Perak.
Al-Marhum Kebawah Duli Yang Maha Mulia Paduka Ayahanda Sultan Haji Ahmad Shah memulakan persekolahannya di Sekolah Melayu di Kuala Kangsar, Perak. Setelah tamat pelajaran darjah empat Al-Marhum telah melanjutkan pelajarannya ke Maktab Melayu Kuala kangsar dan ketika itu Al-Marhum baru berusia 10 tahun.
Namun begitu, pelajaran Al-Marhum telah terganggu semasa pemerintahan Jepun di Tanah Melayu pada akhir tahun 1941. Al-Marhum kemudiannya dibawa pulang ke Pahang.
Semasa zaman pendudukan Jepun di Tanah Melayu, Al-Marhum telah dihantar belajar asas-asas agama di Kuliah Al-lughah Waddin Al-Sultan Abu Bakar, Padang Polo, Pekan. Al-Marhum kemudiannya menyambung semula persekolahannya di Sekolah Clifford, Kuala Lipis. Di sana, Al-Marhum tinggal di asrama bersama-sama dengan para pelajar lain dan Al-Marhum sendiri tidak mahu dilayan seperti putera raja, sebaliknya Al-Marhum banyak bergaul dengan pelajar-pelajar dari kalangan rakyat biasa. Al-Marhum kemudiannya dihantar semula untuk menyambung pelajaran di sekolah lama Al-Marhum iaitu Maktab Melayu Kuala Kangsar.
Pada 25 Mei 1944, dalam satu upacara adat istiadat diraja yang meriah, Al-Marhum telah dikurniakan gelaran Tengku Mahkota Pahang di Istana Seri Terentang, Pekan. Sebagai waris takhta, gelaran tersebut telah dimasyhurkan bagi kali kedua pada 29 Mei 1949.
Pada tahun 1948, Al-Marhum telah ke England dengan menaiki kapal laut yang bernama Audre Lebon dan pelayaran tersebut telah mengambil masa selama 25 hari. Al-Marhum melanjutkan pelajaran di Sekolah Persendirian Sussex sebelum memasuki Worchester College, Oxford bagi mengikuti Kursus Pentadbiran Awam dalam tahun 1950.
Setelah tamat pengajian di Oxford, Al-Marhum kemudiannya melanjutkan pelajaran ke Universiti College Exeter, Devon dari tahun 1951-1953 dan mendapat latihan praktikal dalam bahagian Kerajaan Tempatan di Urban District Council Sidmouth, Devon.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Marhum Kebawah Duli Yang Maha Mulia Paduka Ayahanda Sultan Haji Ahmad Shah Al-Musta’in Billah Ibni Al-Marhum Sultan Sir Abu Bakar Ri’ayatuddin Al-Mu’adzam Shah telah dilantik oleh Majlis Raja-Raja Melayu menjadi Yang Dipertuan Agong ke-VII menggantikan Al-Marhum Kebawah Duli Yang Maha Mulia Yang Dipertuan Agong yang ke-VI, Sultan Yahya Petra Ibni Al-Marhum Sultan Ibrahim yang telah mangkat pada 25 April 1979.
Sebelum bersemayam selaku Yang Dipertuan Agong, Al-Marhum telah diperkenankan oleh Majlis Raja-Raja Melayu untuk memegang jawatan Timbalan Yang Dipertuan Agong pada 21 September 1975.
Al-Marhum Kebawah Duli Yang Maha Mulia Paduka Ayahanda Sultan Haji Ahmad Shah Al-Musta’in Billah Ibni Al-Marhum Sultan Sir Abu Bakar Ri’ayatuddin Al-Mu’adzam Shah mempunyai pengalaman yang luas dalam lapangan ketenteraan. Pada tahun 1953, sekembalinya ke tanah air Al-Marhum beserta 116 anggota lain telah memasuki angkatan tentera sebagai Pelatih Pegawai Kadet di Port Dickson untuk menjalani latihan selama enam bulan. Latihan yang cukup intensif ini akhirnya hanya diselesaikan oleh 13 orang pelatih sahaja dan Al-Marhum adalah seorang daripada yang berjaya itu.
Al-Marhum pernah ditugaskan berkhidmat dalam Batalion ke-4 Rejimen Askar Melayu Diraja (RAMD) di Tapah, Perak dengan pangkat Kapten. Al-Marhum juga pernah ditauliahkan dengan pangkat Major semasa berkhidmat dengan Askar Wataniah sebagai Pegawai Sementara.
Semasa Indonesia melancarkan kempen konfrontasi terhadap Malaysia pada tahun 1963-1965, Al-Marhum telah berkhidmat sepenuh masa dengan Pasukan Infantri ke-12 Batalion Askar Wataniah di Kem Batu 5, Mentakab sebagai Pegawai Pemerintah.
· Al-Marhum merupakan seorang Raja Pemerintah yang unggul dari segi budi pekerti, berhemah dan berpengetahuan tinggi.
Al-Marhum mempunyai falsafah tersendiri iaitu ‘Raja dan Rakyat Berpisah Tiada’. Al-Marhum selalu bercemar duli mengunjungi rakyat di setiap pelusuk negeri untuk mengenal dan mengetahui segala masalah mereka.', `sumbangan`)
WHERE `sultan_id` = 422;

-- Pahang | sultan #382 Sultan Abdullah Ri'ayatuddin Al-Mustafa Billah Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'KEBAWAH DULI PADUKA BAGINDA SULTAN PAHANG
AL-SULTAN ABDULLAH RI’AYATUDDIN AL-MUSTAFA BILLAH SHAH
IBNI ALMARHUM SULTAN HAJI AHMAD SHAH', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Ayahanda: Paduka Ayahanda Sultan Haji Ahmad Shah Al-Musta''in Billah ibni Almarhum Sultan Abu Bakar Ri''ayatuddin Al-Mu''azzam Shah
• Bonda: Tengku Ampuan Afzan binti Tengku Muhammad', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '30 Julai 1959, di Istana Mangga Tunggal, Pekan.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak Berkaitan', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda mendapat pendidikan awal di Sekolah Ahmad, Pekan, Sekolah Rendah St. Thomas, Kuantan serta di Sekolah Menengah St. Thomas, Kuantan sebelum melanjutkan pelajaran ke luar negara.
• Worcester & Queen Elizabeth College (Foreign Affair & Diplomacy) 1981
• Royal Military Academy, Sandhurst, England 1979-1980
• Davies College, London – Advance School 1978-1979
• Aldenham School, Elstree Hertfordshire – Advance School 1975-1978', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Inisiatif Perumahan Mampu Milik dan Kebajikan (Projek Ru''RASA & ERC)
• Rumah Rakyat Al-Sultan Abdullah (Ru''RASA): Baginda mengilhamkan projek Ru''RASA khusus untuk membantu golongan B40 dan miskin tegar di Pahang memiliki kediaman tersendiri yang berkualiti. Beratus-ratus unit rumah telah diserahkan secara berfasa merentasi semua daerah termasuk Bera, Jerantut, Temerloh, dan Kuantan.
• Bantuan Pasca-Banjir (Rumah ERC): Baginda memantau rapat pembinaan rumah Ecosystem Resilient Communities (ERC) bagi membantu menempatkan semula rakyat Pahang yang kehilangan kediaman akibat bencana banjir yang teruk.
2. Memperkasa Institusi Agama Islam dan Kumpulan Asnaf
• Pengurusan Zakat dan Bantuan Strategik: Selaku Ketua Agama Islam Negeri, baginda memastikan agihan zakat melalui Majlis Ugama Islam dan Adat Resam Melayu Pahang (MUIP) disalurkan secara bersasar. Contohnya, kerjasama korporat dimanfaatkan untuk mengagihkan bantuan bot enjin dan kelengkapan menangkap ikan kepada golongan nelayan asnaf di Kuantan, Pekan, dan Rompin bagi membolehkan mereka menjana pendapatan mampan.
• Pembangunan Dakwah: Baginda kerap memasyhurkan masjid-masjid baharu di serata kampung dan daerah untuk memastikan syiar Islam terus subur di bumi Pahang.
3. Pemeliharaan Kebajikan Penduduk Pedalaman & Masyarakat Orang Asli
• Pengiktirafan Hak dan Warisan: Baginda sangat prihatin dan sentiasa menzahirkan penghargaan atas peranan masyarakat Orang Asli dalam memperkayakan khazanah warisan budaya negeri Pahang.
• Baginda sering bertitah agar pihak kerajaan negeri terus memberikan peluang kepada mereka untuk meningkatkan taraf ekonomi menerusi pendidikan, kemahiran, dan pembangunan modal insan yang inklusif.
4. Agenda Pembangunan Infrastruktur Luar Bandar dan Pelancongan
• Penyediaan Kemudahan Asas: Baginda aktif melakukan lawatan kerja ke kawasan pulau dan pedalaman (seperti Pulau Tioman dan Rompin) untuk meneliti kemudahan penduduk. Baginda menyokong penuh menaik taraf prasarana asas seperti pembaikan jeti-jeti utama, pembinaan hospital mini, pemasangan lampu solar, dan pembaikan jalan demi kemudahan komuniti setempat serta industri pelancongan.
• Baginda juga bertindak sebagai penimbang tara yang bijak dengan menolak cadangan projek komersial yang berisiko menjejaskan ekosistem alam semula jadi negeri.
5. Pemacuan Pendidikan Tinggi Negeri
• Dana Endowmen Tuanku Canselor UMPSA: Selaku Canselor Universiti Malaysia Pahang Al-Sultan Abdullah (UMPSA), baginda menerajui pelbagai inisiatif kutipan dana endowmen (seperti kejohanan golf amal) yang berjaya mengumpul jutaan ringgit. Dana ini digunakan secara holistik bagi menanggung kebajikan mahasiswa yang kurang berkemampuan serta membiayai penyelidikan dan inovasi universiti.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak Berkaitan', `lokasi_makam`)
WHERE `sultan_id` = 382;

-- Kedah | ulama #106 Haji Muhammad Said Yan
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Muhammad Said bin Penghulu Muhammad Taib (setakat moyang yang diketahui dari maklumat)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1877, Anak Bukit, Alor Star, Kedah', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1962, Titi Bakong, Yan, Kedah', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Pendidikan awal: Pondok Haji Mat Tamim, Anak Bukit","\\u2022 Sekolah Agama Hamidiah, Limbong Kapal, Alor Star","\\u2022 Melanjutkan pelajaran agama di Mekah selama beberapa tahun"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Menerbitkan akhbar Melayu pertama di Kedah, iaitu akhbar NUN (1926-1932)
• Menjadi kadhi di beberapa daerah Kedah sebelum meletakkan jawatan
• Sebagai guru agama mengajar ilmu tauhid, fiqh, tasawuf, hadis dan Al-Quran
• Dikenali sebagai tabib, mengubati pelbagai penyakit dengan perubatan tradisional Islam', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Buku tulisan tangan berisi petua dan peraturan mengubati pelbagai penyakit
• Risalah dakwah dalam tulisan Jawi (1951-1958) termasuk: Risalah Banyak-banyak Syukur, Risalah Bicara Tertib Puasa Ramadan, dan lain-lain
• Karya lain: Perbendaharaan Mastika Bicara Asmaul-Husna, Syirah Bardah, Selusuh Memudahkan Perempuan Beranak, Wirid-wirid Am, dll.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah perkuburan Yan, Kedah', `makam`)
WHERE `ulama_id` = 106;

-- Kedah | ulama #108 Haji Wan Ibrahim bin Wan Abdul Kadir
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak kepada Wan Abdul Kadir, adik kepada Pak Da Ail Pattani. Tiada maklumat lanjut mengenai moyang', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1894, di Bendang Daya, Pattani', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '11 Januari 1968 (11 Syawal 1388 Hijrah), Tiada maklumat tempat meninggal tetapi jenazah dikebumikan di perkuburan Masjid Lama Kampung Gajah Mati', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Dididik oleh ayahnya dengan cara Islam; belajar agama di Bermin, Pattani; melanjutkan pelajaran di Mekah selama 12 tahun (1912 ke 1924), belajar dengan guru-guru terkenal di Mekah"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengajar agama di Masjidil Haram, mengajar di Pondok Gajah Mati, mengukuhkan perpaduan masyarakat melalui Jami’aitul Ittihadiyah; memajukan pengajaran bahasa Arab dan ilmu agama; tauliah mengajar agama diberikan oleh Syeikhul Islam Negeri Kedah', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengarang kitab Fathul Jalil Wa Syifa Ghalil (siap 30 Jun 1966) berisi 51 bait syair Arab dengan ulasan dalam Bahasa Melayu; tulisan tangan buku Qawaid Al-Fekahiah berbentuk syair; ada banyak catatan fatwa, khutbah, dan syair Arab', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkuburan masjid lama Kampung Gajah Mati, berhampiran kubur Tok Ayah Haji Ismail Che’ Dol', `makam`)
WHERE `ulama_id` = 108;

-- Kedah | ulama #109 Haji Muhammad Salleh bin Haji Hashim
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Haji Muhammad Salleh bin Haji Hashim, cucu kepada Haji Ishak bin Muhammad Hashim (pengasas pondok Pulau Pisang)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1864, Kampung Pulau Pisang, Mukim Tunjang, Jitra', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1944, Tiada maklumat tentang tempat meninggal', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal di pondok Kampung Pulau Pisang di bawah datuknya","Mengaji selama 15 tahun di Mekah (1879-1894), menguasai fekah, tauhid, usuluddin, tasawuf, tafsir, hadis, nahu, saraf"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meningkatkan kegemilangan pondok Pulau Pisang, murid meningkat 800-1,000 orang
Menyediakan kemudahan sosial seperti membina jalan besar menghubungkan Kampung Pulau Pisang dan pekan Tunjang', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengarang kitab seperti Sirajul-Huda, Tanbihul-Awam Listiqadzil-Mana, Nasihatuddin Azzakiyah', `karya_manuskrip`),
  `kesultanan_berkaitan` = 'Kubang Pasu Darulqiyam (pemerintahan Tunku Anom: 1841-1853)'
WHERE `ulama_id` = 109;

-- Kedah | ulama #113 Syeikh Ismail bin Haji Muhammad Salleh
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak kepada Haji Muhammad Salleh bin Haji Hashim; cicit kepada Haji Ishak (pengasas pondok Pulau Pisang dan Kadhi Besar Negeri Kubang Pasu)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada 17 Syaaban 1311 Hijrah; Tiada maklumat tempat lahir', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 23 Syawal 1364 Hijrah dalam usia 53 tahun; Tiada maklumat tempat meninggal', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal di Pondok Pulau Pisang dari bapanya; belajar di Masjidil Haram Mekah (1330 Hijrah); Universiti Al-Azhar, Mesir (1346\\u20131351 Hijrah), mendapat ijazah Aliahtul Qarbak; turut belajar dengan Syeikh Abdul Wasif dan Syeikh Ali Maliki; melawat Palestin dan Mekah semula pada 1352 Hijrah"]', `pendidikan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hidayat-an-Nufus (kitab doa-doa dalam sembahyang dan manfaatnya menurut sunnah Nabi Muhammad SAW); Tarbyiat-ul-Auladiyah (kebaikan Islam sebagai cara hidup)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkuburan Masjid Pulau Pisang berhampiran kubur ayah dan nendanya', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Kedah; berkaitan dengan Duli Yang Teramat Mulia Tunku Mahmud Ibni Almarhum Sultan Ahmad Tajuddin Mukarram Shah'
WHERE `ulama_id` = 113;

-- Kedah | ulama #210 Abdul Majid bin Mohd. Noor
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '12 Februari 1924, Kampung Seberang Pantai Johor, Alor Star, Kedah', `tarikh_tempat_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["- Sekolah Melayu Alor Merah (1930, 3 tahun)","- Sekolah Rendah Suka Menanti (1935)","- Maktab Mahmud (8 tahun)","- Universiti Al-Azhar, Mesir (Ijazah B.A.)","- Institusi Ain Al-Syam (1955)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Guru Bahasa Arab di Maktab Mahmud (1945-1965)
- Pemangku Guru Besar (1961) dan Guru Besar (1965) Maktab Mahmud
- Pendaftar Sekolah-sekolah Agama di Majlis Hal Ehwal Agama Islam (1969)
- Penasihat Lembaga Urusan dan Tabung Haji (1980-an)
- Pengerusi Jawatankuasa Penasihat Ibadat Haji, Tabung Haji
- Pengerusi Lembaga Maktab Mahmud
- Ahli Lembaga Amanah Yayasan Ekonomi Islam Malaysia (YAPIM)
- Hakim pertandingan Tilawatul Al-Quran negeri dan kebangsaan
- Tokoh Guru Negeri Kedah (1986), Tokoh Maal Hijrah (1998)
- Pengerusi Jawatankuasa Fatwa Negeri Kedah
- Yang Dipertua Majlis Hal Ehwal Agama Islam Kedah (bersara 1979)
- Yang Dipertua Persatuan Ulama Kedah (1980-1984)
- Timbalan Pengerusi PERKIM negeri Kedah (5 tahun)
- Ahli Suruhanjaya Perkhidmatan Awam Negeri Kedah (1979-1986)
- Ahli Majlis Agama Islam Kedah, Ahli Jawatankuasa Zakat Negeri Kedah, Pengerusi Jawatankuasa Syariah Kedah', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Risalah Sembahyang Tarawih dan Sembahyang Musafir, Jamak dan Qasar
- Menyusun Kurikulum Sekolah-Sekolah Rendah di Kedah', `karya_manuskrip`),
  `kesultanan_berkaitan` = 'Negeri Kedah'
WHERE `ulama_id` = 210;

-- Kedah | sultan #312 Paduka Sri Sultan Muhammad Jiwa Zainal Adilin Mu'adzam Shah II ibni al
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Al-Adil: Gelaran ini diberikan kerana sifat baginda yang sangat adil dalam memerintah.
Khalifah al-Rahman: Gelaran yang tertera pada mata wang darham zaman baginda, merujuk kepada kasih sayang rakyat dan para pembesar terhadapnya.
Al-Marhum Kota Setar I (atau Al-Marhum Kota Star al-Awwal): Gelaran selepas mangkat (posthumous title) kerana baginda merupakan pengasas dan sultan pertama yang bersemayam di Kota Setar (Alor Setar).
Gelaran Kebesaran Lain: Baginda juga memiliki gelaran panjang seperti al-Azizul-Mulk al-Qadir al-Ghalib Ghahr al-Maghlub dan Khalifatu''llah ''Ala Da''irah Kedah.', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda merupakan putera kepada Sultan Abdullah Mu''adzam Shah (Sultan Kedah ke-17) bersama isteri kedua baginda, Che Puan Paduka Bonda Wan Nang Mas. Baginda juga merupakan kekanda kepada sultan sebelumnya, Sultan Ahmad Tajuddin Halim Shah I.
Ayahanda baginda adalah Sultan Abdullah Mu''adzam Shah (Sultan ke-17) manakala datuk baginda adalah Sultan Ataullah Muhammad Shah II (Sultan ke-16).Moyang baginda pula ialah Sultan Dhiauddin Mukarram Shah I (Sultan ke-15)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II diputerakan pada tahun 1699 di Istana Kota Bukit Pinang, Kedah', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II mangkat pada 23 September 1778 di Istana Baginda, Alor Setar', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II mempunyai latar belakang pendidikan yang unik kerana baginda menggabungkan pendidikan diraja dengan ilmu agama yang mendalam secara "rakyat biasa".
Baginda mendapat pendidikan asas di istana dalam bidang kepimpinan, protokol, dan ilmu mempertahankan diri.
Baginda terkenal kerana pernah meninggalkan istana secara rahsia untuk merantau dan menuntut ilmu agama. Baginda berkelana ke Palembang dan Jawa dengan menyamar sebagai rakyat biasa untuk mengelakkan layanan istimewa.
Baginda belajar di bawah bimbingan ulama-ulama besar di tanah seberang. Pengalaman ini menjadikan baginda seorang sultan yang sangat alim dan tawaduk.Minat terhadap Ilmu
Selain ilmu ukhrawi, baginda juga mendalami ilmu duniawi yang membantu baginda dalam merancang pembangunan Alor Setar sebagai pusat bandar yang sistematik.
Disebabkan kecintaan baginda terhadap ilmu, baginda sering menjemput ulama dari luar (seperti dari Yaman dan India) ke Kedah untuk mengajar di istana dan masjid, menjadikan Kedah sebagai pusat penyebaran ilmu agama pada abad ke-18.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II dianggap sebagai antara sultan yang paling berjasa dalam sejarah Kedah. Sumbangan utama baginda meliputi aspek perbandaran, ekonomi, dan agama:
1. Pengasasan Alor Setar (1735)
Baginda merupakan pengasas bandar Alor Setar. Baginda memindahkan pusat pemerintahan dari Kota Bukit Pinang ke Alor Setar pada 31 Disember 1735. Baginda merancang pelan bandar tersebut dengan membina:
• Balai Besar: Tempat upacara rasmi dan perjumpaan rakyat.
• Balai Nobat: Bangunan khas untuk menyimpan peralatan muzik diraja (Nobat).
• Masjid Negeri (Masjid Zahir): Tapak asal masjid ini telah diwartakan oleh baginda untuk aktiviti ibadat.
2. Pembangunan Infrastruktur & Pertahanan
• Kota Setar: Membina kota pertahanan yang kukuh daripada batu bata untuk melindungi pusat pentadbiran daripada ancaman luar.
• Terusan & Parit: Memulakan sistem pengairan yang membantu aktiviti pertanian padi, sekali gus mengukuhkan ekonomi rakyat Kedah.
3. Pemerkasaan Ilmu Agama
Baginda menjadikan Kedah sebagai pusat pengajian Islam yang terkemuka di Nusantara.
• Menjemput ulama-ulama besar dari tanah Arab (Yaman) dan India untuk menetap di Kedah.
• Pendidikan agama berkembang pesat melalui sistem pondok yang disokong oleh pihak istana.
4. Ekonomi & Mata Wang
Baginda memperkenalkan mata wang darham (emas dan perak) yang stabil. Mata wang ini mempunyai ukiran nama baginda dan gelaran "Khalifah al-Rahman", yang membuktikan kedaulatan ekonomi Kedah dalam perdagangan antarabangsa pada waktu itu.
5. Kestabilan Politik
Walaupun berhadapan dengan Perang Saudara (1723–1726) dan ancaman Bugis, baginda berjaya mengekalkan kedaulatan Kedah selama 68 tahun melalui diplomasi yang bijak dengan kuasa-kuasa jiran.', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana utama pemerintahan Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II terletak di Kota Setar, yang kemudiannya berkembang menjadi bandar Alor Setar.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diberitakan baginda dimakamkan di Makam DiRaja Langgar, Alor Setar. Namun ada pendapat mengatakan baginda dimakamkan di Anak Bukit', `lokasi_makam`)
WHERE `sultan_id` = 312;

-- Kedah | sultan #198 Sultan Abdullah Mukarram Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia Al-Sultan Abdullah Mukarram Shah ibni Almarhum Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayahanda beliau ialah Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II
Bonda beliau adalah Che’ Puan Besar / Wan Hajar (dirujuk dalam beberapa catatan sejarah)
Baginda merupakan pewaris takhta yang meneruskan pemerintahan selepas kemangkatan ayahandanya pada tahun 1778.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda dipercayai dilahirkan sekitar pertengahan abad ke-18 di Kedah.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1797', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diberitakan baginda menerima pendidikan secara istana di Kedah, yang merangkumi:
* Pengajian agama Islam (Al-Quran, fekah, akhlak)
* Latihan pentadbiran kerajaan dan adat istiadat istana
* Didikan kepimpinan dan hal ehwal diplomasi
* Pendedahan kepada urusan perdagangan dan hubungan luar negeri', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antara sumbangan Baginda ialah:
1)Beberapa Penyewaan Pulau Pinang (1786)
Baginda membenarkan Pulau Pinang disewa kepada British Empire melalui Francis Light. Ini membuka laluan kepada perkembangan perdagangan antarabangsa di rantau utara Semenanjung.
2)Pengukuhan hubungan perdagangan
Pemerintahan baginda menyaksikan peningkatan aktiviti perdagangan antara Kedah, Siam, dan pedagang asing.
3)Usaha mempertahankan kedaulatan Kedah
Baginda berhadapan tekanan politik daripada Siam, dan berusaha mengekalkan kestabilan negeri melalui diplomasi.
4)Perkembangan pentadbiran negeri
Sistem pentadbiran tradisional Kedah diteruskan dan diperkukuhkan bagi memastikan kelancaran pemerintahan.
5)Secara keseluruhan, pemerintahan baginda penting kerana ia membawa Kedah lebih dekat kepada jaringan perdagangan global, walaupun turut membuka era campur tangan kuasa luar di wilayah tersebut.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = '1. Syeikh Wan Sulaiman Wan Sidek
Mufti Kedah yang sangat berpengaruh
Menyusun pentadbiran agama Islam negeri Kedah
Banyak terlibat dalam pendidikan dan fatwa rasmi negeri
2. Syeikh Abdul Halim Al-Khalidi
Ulama pondok yang terkenal di Kedah
Mengajar ilmu fiqh, tasawuf dan tauhid'
WHERE `sultan_id` = 198;

-- Kedah | sultan #313 Al-Sultan Dziaddin Mukarram Shah II ibni Almarhum Sultan Abdullah Muka
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia Al-Sultan Dziaddin Mukarram Shah II ibni Almarhum Sultan Abdullah Mukarram Shah', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayahanda baginda ialah Sultan Abdullah Mukarram Shah
Sultan Dziaddin Mukarram Shah II ialah putera kepada Sultan Abdullah Mukarram Shah dan menaiki takhta selepas kemangkatan ayahandanya pada tahun 1797.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dianggarkan sekitar abad ke-18 (kemungkinan pertengahan hingga akhir 1700-an)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1803', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Maklumat pendidikan formal tidak direkodkan secara jelas dalam sumber sejarah utama namun, berdasarkan amalan Kesultanan Kedah pada abad ke-18, pendidikan seorang putera raja lazimnya meliputi:
Pendidikan agama Islam: pembelajaran Al-Quran, fekah, tauhid, dan adab
Latihan istana (pendidikan diraja): etika pemerintahan, adat istiadat Melayu, dan tanggungjawab sebagai bakal pemerintah
Bimbingan ulama dan pembesar istana: khususnya dalam urusan pentadbiran dan diplomasi
Pada zaman itu, pendidikan formal seperti sekolah moden belum wujud, jadi pembelajaran berlaku secara tidak formal di istana melalui guru agama dan pembesar.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sumbangan Sultan Dziaddin Mukarram Shah II boleh dilihat dalam konteks pemerintahan Kedah pada akhir abad ke-18 yang sedang berdepan tekanan politik dari Siam dan pengaruh British di Tanah Melayu.
Antara sumbangan dan peranannya:
1. Mengekalkan kestabilan Kedah
Baginda meneruskan pentadbiran negeri Kedah dalam keadaan serantau yang tidak stabil, terutama dengan tekanan kuasa Siam yang masih menuntut kesetiaan ufti daripada Kedah.
2. Mengurus hubungan dengan Siam
Kedah pada waktu itu berada di bawah pengaruh Siam. Sultan Dziaddin Mukarram Shah II memainkan peranan dalam mengekalkan hubungan diplomatik ini bagi mengelakkan konflik besar dan memastikan kelangsungan pemerintahan negeri.
3. Mempertahankan kedaulatan negeri
Walaupun Kedah sering berada dalam kedudukan lemah berbanding kuasa jiran, baginda berusaha mengekalkan autonomi Kedah dalam urusan dalaman seperti pentadbiran dan adat istiadat.
4. Tempoh peralihan sebelum campur tangan British yang lebih besar
Pemerintahannya berlaku tidak lama selepas penubuhan Pulau Pinang oleh British (1786). Zaman baginda menjadi sebahagian daripada fasa awal perubahan besar politik Kedah akibat kehadiran British di utara Semenanjung.
Secara ringkas, sumbangan baginda lebih kepada memelihara kestabilan dan kesinambungan pemerintahan Kedah dalam era tekanan luar, berbanding pembaharuan besar atau ekspansi.', `sumbangan`)
WHERE `sultan_id` = 313;

-- Kedah | sultan #200 Sultan Ahmad Tajuddin Halim Shah II
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ahmad Tajuddin Halim Shah II', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayahanda baginda adalah Sultan Abdullah Mukarram Shah iaitu Sultan Kedah yang memerintah sebelum baginda). Datuk sebelah ayah pula adalah Sultan Muhammad Jiwa Zainal Adilin II iaitu Sultan Kedah yang sangat lama memerintah dan mengukuhkan kerajaan Kedah pada abad ke-18.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak Dinyatakan', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '3 Januari 1845', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pemerintahan baginda penuh dengan gelora geopolitik, namun baginda meninggalkan kesan yang sangat besar ke atas pensejarahan wilayah utara tanah air:
Penentangan Terhadap Siam (1820-1821): Selepas mendengar khabar tentang perancangan Burma untuk menyerang Siam, baginda memberhentikan penghantaran ufti bunga mas ke Bangkok pada tahun 1820 dan sebaliknya membuka rundingan pakatan bersama Burma
Tindakan ini menyebabkan Siam menyerang dan menawan Kedah pada November 1821
.
Pemerintahan dalam Buangan: Akibat kejatuhan Kedah, baginda terpaksa melarikan diri dan hidup dalam buangan di Pulau Pinang, dan kemudiannya dipindahkan secara paksa ke Melaka oleh pihak Inggeris ekoran Perjanjian Burney 1826
Pemulihan Takhta Kedah (1842): Selepas beberapa percubaan tentera untuk merampas semula takhta gagal, baginda akhirnya menghantar putera-putera baginda ke Bangkok pada 1842 untuk berunding
Siam yang ketika itu telah membahagikan Kedah kepada empat negeri kecil, bersetuju membenarkan baginda pulang sebagai pemerintah nominal di kawasan selatan Kedah
Pembukaan Ibu Kota Baharu: Baginda menjadikan Kota Kuala Muda sebagai pusat pentadbiran baharu setelah mendapati Alor Setar telah dilitupi hutan rimba dan semak samun akibat ditinggalkan.
Perluasan Wilayah: Baginda bertindak memperluas wilayah Kedah dengan merampas kawasan Krian dari Perak pada 20 Disember 1842
Pembentukan Negeri Perlis: Pada tahun 1843, baginda memberikan perkenan kepada keluarga Jamalullail untuk menjadikan Perlis sebagai sebuah negeri beraja yang terpisah dari Kedah', `sumbangan`),
  `ulama_sezaman_teks` = 'Keluarga pimpinan Arab di Kedah, khususnya keluarga Jamalullail, merupakan tokoh penting sezaman baginda
Mereka memainkan peranan utama menyokong usaha baginda menentang pendudukan Siam dan sering menjadi perunding diplomatik ke Bangkok untuk memujuk Siam memulangkan kemerdekaan Kedah
Di atas usaha ini, Syed Hussein Jamalullail telah dilantik oleh Siam dengan perkenan Sultan Ahmad Tajuddin sebagai Raja Perlis yang pertama pada tahun 1843'
WHERE `sultan_id` = 200;

-- Kedah | sultan #201 Sultan Zainal Rashid Al-Mu'adzam Shah I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Zainal Rashid Al-Mu''adzam Shah I', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda adalah putera kepada Sultan Ahmad Tajuddin Halim Shah II. Baginda menaiki takhta bagi menggantikan ayahandanya yang mangkat pada awal tahun 1845
Selepas tamat era pemerintahan baginda pada tahun 1854, takhta Kesultanan Kedah telah diwarisi oleh putera baginda, iaitu Sultan Ahmad Tajuddin Mukarram Shah (yang memerintah dari 1854 hingga 1879)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1803', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '23 September 1854', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat khusus tentang Pendidikan formal yang direkodkan baginda. Antara bentuk pendidikan yang kemungkinan diterima baginda ialah:
· Pendidikan agama Islam
· Pengajian al-Quran
· Fiqh mazhab Syafi‘i
· Tauhid dan akhlak
· Pengajian kitab oleh ulama istana atau guru agama
· Pendidikan adat dan pentadbiran diraja
· Adat istiadat Melayu
· Sistem pemerintahan negeri
· Diplomasi dengan Siam dan negeri Melayu lain
· Latihan kepimpinan sebagai bakal pemerintah
· Latihan ketenteraan dan keselamatan
· Ilmu mempertahankan negeri
· Pengendalian konflik dan strategi asas pemerintahan
Pada zaman itu, pendidikan kerabat diraja biasanya berlangsung secara:
· pembelajaran di istana,
· bimbingan ulama,
· serta pengalaman langsung dalam pentadbiran negeri.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Pemulihan pentadbiran Kedah
Baginda menyusun semula:
· sistem pentadbiran negeri,
· hubungan pembesar,
· dan keamanan dalam negeri selepas era perang.
2. Mengukuhkan hubungan diplomatik
Baginda meneruskan hubungan dengan:
· Siam,
· negeri-negeri Melayu lain,
· dan British di Pulau Pinang
· bagi memastikan Kedah kekal stabil.
3. Perkembangan Islam dan adat Melayu
Pada zaman baginda:
· institusi agama terus diperkukuh,
· pengaruh pondok dan ulama berkembang,
· adat pemerintahan Melayu Kedah diteruskan
Baginda penting dalam sejarah Kedah kerana:
· menjadi penghubung antara era perang Siam–Kedah dengan era pemodenan negeri,
· membantu memulihkan kestabilan politik,
· dan meneruskan kesinambungan Dinasti Kesultanan Kedah.', `sumbangan`)
WHERE `sultan_id` = 201;

-- Kedah | sultan #316 Paduka Sri Sultan Ahmad Tajuddin Mukarram Shah ibni Almarhum Sultan Za
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia (KDYMM) Seri Paduka Baginda Sultan Ahmad Tajuddin Mukarram Shah ibni Almarhum Sultan Zainal Rashid Mu’adzam Shah, Sultan dan Yang di-Pertuan Negeri Kedah Darul Aman.', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayah beliau adalah Sultan Zainal Rashid Mu’adzam Shah manakala ibu beliau bernama Puteri Wan Maheran (atau nama lain mengikut catatan sejarah tempatan). Datuk dipihak ayahanda beliau Sultan Ahmad Tajuddin Halim Shah II.
Beliau merupakan cicit daripada keturunan Sultan Kedah dari awal Kesultanan Kedah bermula dengan Sultan Muzaffar Shah sekitar abad ke-12', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau lahir sekitar 1820-an hingga awal 1830-an', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1879', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pendidikan baginda lebih bersifat tradisional dan berfokus pada agama serta pemerintahan, bukannya pendidikan moden atau Barat.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Memelihara Kedaulatan Negeri
Baginda memerintah pada zaman Kedah berada di bawah tekanan kuasa asing, terutamanya British dan Siam.
Berjaya mengekalkan kedudukan Kesultanan Kedah dan kestabilan politik walaupun terdapat campur tangan luar.
2. Pembangunan Infrastruktur dan Pertanian
Memajukan pertanian, terutamanya penanaman padi, yang merupakan sumber ekonomi utama Kedah.
Menyokong pembangunan sistem pengairan untuk meningkatkan hasil padi.
3. Pengukuhan Institusi Diraja
Memastikan kesinambungan tradisi dan protokol diraja.
Memperkukuh struktur pentadbiran negeri melalui pegawai istana dan pembesar tempatan.
4. Pemeliharaan Agama dan Adat Melayu
Menegakkan hukum Islam dan adat istiadat Melayu di Kedah.
Membina dan menyokong masjid serta pusat pengajian agama.
5. Hubungan Diplomatik
Mengurus hubungan Kedah dengan Siam dan British secara diplomatik, mengelakkan konflik terbuka.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tuan Guru Tuan Hussin Kedah, Syeikh Muhammad Taib'
WHERE `sultan_id` = 316;

-- Kedah | sultan #317 Sultan Zainal Rashid Mu'adzam Shah II
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tengku Putra', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayah baginda adalah Sultan Ahmad Tajuddin Mukarram Shah (1854–1879)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1863', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1881', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Secara ringkas, pendidikan baginda bersifat tradisional dan berfokus pada agama, pemerintahan, dan adat diraja, mirip pendidikan ayahandanya, Sultan Ahmad Tajuddin Mukarram Shah.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pemerintahan baginda sangat singkat, jadi sumbangan utama lebih kepada penjagaan kesinambungan Kesultanan Kedah selepas kemangkatan ayahanda baginda', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Haji Wan Ishak Pulau Pisang'
WHERE `sultan_id` = 317;

-- Kedah | sultan #318 Paduka Sri Sultan Abdul Hamid Halim Shah ibni Almarhum Sultan Ahmad Ta
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kebawah Duli Yang Maha Mulia Seri Paduka Baginda Sultan Abdul Hamid Halim Shah ibni Almarhum Sultan Ahmad Tajuddin Mukarram Shah, Sultan dan Yang di-Pertuan Negeri Kedah Darul Aman', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayah baginda Bernama Sultan Ahmad Tajuddin Mukarram Shah (1854–1879). Baginda adalah penerus Kesultanan Kedah selepas kemangkatan Sultan Zainal Rashid Mu’adzam Shah II', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1864', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '13 Ogos 1943', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pendidikan tradisional istana: ilmu agama Islam, pentadbiran, sejarah, dan adab diraja.
Belajar bahasa Melayu klasik, diplomasi, dan protokol diraja, sebagai persiapan pemerintahan panjang.', `pendidikan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tuan Guru Haji Ahmad Tua, Haji Wan ishak Pulau Pisang'
WHERE `sultan_id` = 318;

-- Kedah | sultan #319 Sultan Badlishah ibni Almarhum Sultan Abdul Hamid Halim Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Paduka Sri Sultan Badlishah ibni Almarhum Sultan Abdul Hamid Halim Shah', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan anakanda kepada Sultan Abdul Hamid Halim Shah (1882–1943)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1894', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '13 Julai 1958', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pendidikan tradisional istana seperti ayahanda dan datuk baginda:
· Ilmu agama Islam, Al-Quran, Fiqh, dan adab diraja
· Pentadbiran negeri, diplomasi, dan sejarah Kesultanan Kedah
· Penguasaan bahasa Melayu klasik dan protokol diraja', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '· Pemulihan Negeri Selepas Perang Dunia II: Mengurus Kedah semasa pendudukan Jepun (1941–1945) dan menstabilkan negeri selepas perang.
· Hubungan dengan British: Menjalin diplomasi untuk memelihara kedudukan Kesultanan Kedah dalam era penstrukturan semula Tanah Melayu.
· Pembangunan Infrastruktur: Menggalakkan pembangunan ekonomi, pendidikan, dan pertanian di Kedah.
· Pemeliharaan Adat dan Agama: Menjaga kesinambungan adat Melayu dan penguatkuasaan Islam sebagai agama rasmi.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tuan Guru Haji Salleh Penaga, Haji Wan Ishak Pulau Pisang'
WHERE `sultan_id` = 319;

-- Kedah | sultan #320 Almu’tasimu Billahi Muhibbuddin Tuanku Alhaj Abdul Halim Mua’dzam Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Almu’tasimu Billahi Muhibbuddin Tuanku Alhaj Abdul Halim Mu’adzam Shah ibni Almarhum Sultan Badlishah, Sultan dan Yang di-Pertuan Negeri Kedah Darul Aman', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda merupakan anakanda kepada Sultan Badlishah (1943–1958)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '28 November 1927', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '11 September 2017', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mula belajar di Sekolah Melayu Alor Setar.
Kemudian belajar di Sekolah Menengah Sultan Abdul Hamid, Alor Setar.
Mendapat pendidikan Islam dan pentadbiran diraja melalui latihan istana.
Menguasai bahasa Melayu dan Inggeris, sesuai untuk hubungan diplomatik dan pentadbiran moden.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pemerintahan Panjang: Memerintah Kedah selama 59 tahun, menstabilkan negeri melalui perubahan sosial dan politik.
Yang di-Pertuan Agong Malaysia: Dilantik dua kali, menjadikan baginda satu-satunya Raja Melayu dengan rekod unik ini.
Pembangunan Ekonomi & Pendidikan: Menyokong pembinaan sekolah, universiti, dan pembangunan infrastruktur Kedah.
Pemeliharaan Islam dan Adat Melayu: Menjadi pelindung agama Islam dan adat istiadat Melayu, memastikan kesinambungan tradisi.
Diplomasi & Integrasi Nasional: Berperanan dalam integrasi Kedah dengan Malaysia selepas kemerdekaan (1957) dan mengekalkan kestabilan negeri.', `sumbangan`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam DiRaja Langgar', `lokasi_makam`),
  `ulama_sezaman_teks` = '1.Tuan Haji Abdul Hamid Abu Bakar
Seorang ulama, pendakwah, dan guru agama yang banyak menyumbang dalam pendidikan Islam di Kedah.
Terlibat dalam penubuhan madrasah dan sekolah agama, membantu memperkukuh pengajaran Al-Quran dan Fiqh.
2.Tuan Haji Wan Mohd. Shafie
Ulama yang berperanan dalam pentadbiran agama Kedah, termasuk Majlis Agama Islam Negeri Kedah.
Membantu Sultan dalam penguatkuasaan hukum syarak dan adat Melayu dalam kehidupan masyarakat.
3.Tuan Haji Abdul Rahman Hashim
Terkenal dalam bidang fatwa dan nasihat agama.
Menjadi penasihat agama kepada Istana dan masyarakat, memastikan keputusan pentadbiran mematuhi syariat Islam.
4.Tuan Haji Osman Mohd. Ali
Guru agama dan pendakwah, khususnya di kawasan luar bandar Kedah.
Mendorong pembangunan masjid, surau, dan sekolah agama rakyat.
5.Tuan Haji Mohd. Noor bin Mohd. Amin
Berperanan dalam pengembangan pendidikan agama formal di peringkat negeri.
Membantu membentuk kurikulum sekolah agama dan mendidik generasi muda Kedah.'
WHERE `sultan_id` = 320;

-- Pulau Pinang | ulama #257 Abu Abdullah Hussin bin Muhammad Nasir
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Keturunan Tuan Hussin Kedah adalah berasal dari Kelompoyan Martapura Banjarmasin, Kalimantan, Indonesia. Sejarah kedatangan keturunan beliau ke Kedah bermula apabila datuk kepada datuknya yang bernama Qadhi Haji Abu Su’ud diceritakan bahawa beliau pulang dari Makkah untuk meneruskan perjalanannya pulang ke Banjar telah singgah di Kedah. Apabila sultan Kedah mendapat tahu kehadiran ulama Banjar ini maka baginda Sultan Kedah telah meminta kepadanya supaya tinggal di Kedah untuk menjadi guru baginda dan juga rakyat Kedah.
Di Kedah Qadhi Haji Abu Su’ud al-Banjari atas kehendak Sultan Kedah telah kahwin dengan perempuan bernama Rajmah. Dari perkahwinan itu memperoleh anak dinamakan Mas’ud, iaitu moyang kepada Tuan Hussin Kedah.
Moyang kepada Tuan Hussin Kedah ini iaitu Haji Mas’udbin Qadhi Abu Su’ud selain menjadi ulama di Kedah, beliau juga dilantik oleh Sultan Kedah, menjadi salah seorang panglima perang kerajaan Kedah ketika menentang kerajaan Thai (Siam Budha). Dan beliau gugur sebagai syahid ketika peperangan menentang Thai.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada hari Ahad 20 Jumadil Awwal 1280H bersamaan 2 November 1863 di Titi Gajah, Kedah', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Batu 16, Padang Lumat, dan pada 18 Zulkaedah 1354H bersamaan 10 Februari 1936M', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Tuan Husein Kedah mendapat pendidikan asas sistem pondok daripada datuknya Haji Muhammad Thayyib bin Mus\\u2019ud al-Khalidi an-Naqsyabandi dipondok Titi Gajah. Datuknya Haji Muhammad Thaiyib Kedah al-Banjari, seorang ulama besar yang juga menghasilkan beberapa buah karangan.","Pelajaran dilanjutkan di Patani, di Pondok Bendang Daya dan sempat belajar kepada pengasasnya, Haji Wan Mushthafa bin Muhammad al-Fathani (Tok Bendang Daya I) dan selanjutnya kepada anak beliau, Syeikh Abdul Qadir (Tok Bendang DayaII). Ketika di Bendang Daya dipercayai beliau bersahabat dengan Wan Ismail bin Mushthafa (Cik Doi) dan Tok Kelaba.","Selain di Bendang Daya Tuan Husein juga pernah belajar di Pondok Semela. Seterusnya beliau menyambung pelajarannya di di Pondok Bendang Daya, Fathani. Beliau sempat belajar dengan Tuan Guru Syaikh Haji Wan Mushthafa bin Muhammad al-Fathani (Tok Bendang Daya I) dan selanjutnya kepada anak beliau, Syaikh Abdul Qadir bin Syaikh Wan Mushthafa (Tok Bendang Daya II). Ketika di Bendang Daya dipercayai beliau bersahabat dengan Wan Ismail bin Mushthafa al-Fathani (Tok Ayah Doi \\u2013 pengasas pondok Gajah Mati, Kedah) dan Tok Kelaba.","Selain di Bendang Daya, Tuan Husein Kedah juga pernah belajar di Pondok Semela, pondok dimana datuknya pernah menuntut ilmu.","Tuan Hussain Kedah telah merantau ke Kelantan, Terengganu, Singapura, Johor dan Perak untuk mendalami ilmu agama. Setelah lama di perantauan mencari ilmu, beliau kembali ke Titi Gajah dengan niat untuk membantu datuknya mengajar.","Pada tahun 1892, beliau berangkat ke Mekah bersama isterinya iaitu Wan Khadijah binti Wan Yusuf untuk mengerjakan haji dan menambahkan pengetahuan agamanya. Ketika di Mekah beliau sempat berjumpa dan berguru dengan ulama-ulama besar disana seperti Syaikh Abdul Qadir bin Abdur Rahman al-Fathani, Sayyid Ahmad bin Zaini Dahlan, dan Syaikh Muhammad bin Sulaiman Hasbullah al-Makki. Allahyarham juga sempat belajar dengan ulama nusantara di sana seperti Syeikh Nawawi Bentan, Tuan Ahmad Linga, Syeikh Ahmad Al-Fathani dan Syeikh Omar Sembawa.","Sewaktu di Mekah Tuan Husein Kedah al-Banjari bersahabat dengan Haji Muhammad Saleh, Pulau Pisang, Tok Kenali dan beberapa orang ulama Tanah Melayu lain yang bersama-sama di sana. Tuan Hussein belajar selama empat tahun di Mekah."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Apabila Tuan Hussain pulang dari Mekah pada tahun 1896M, beliau meneruskan pengajarannya di pondok Titi Gajah disamping menyusun semula pondok peninggalan datuknya itu. Pada waktu yang sama beliau ditawarkan untuk membuka pondok di kampung Alor Ganung, sebuah perkampungan yang berhampiran kerana memenuhi permintaan masyarakat tempatan. Beliau mengajar di situ selama 3 tahun.
Pada tahun 1900, beliau berpindah Bohor dan membuka pondoknya di sana. pelajar-pelajar lelaki dan perempuan di Pondok Bohor berumur antara 15 hingga 60 tahun. Terdapat dua kumpulan pondok iaitu Pondok Dalam di mana disediakan untuk orang yang sudah berkeluarga dan Pondok Luar untuk anak-anak bujang. Tuan Hussin mengendalikan pondoknya di Bohor selama 12 tahun sehingga beliau terkenal dengan panggilan “Tuan Hussain Bohor”. Di Bohor, Tuan Hussein menetap selama 13 tahun. Itulah paling lama beliau menetap di satu-satu tempat dalam sejarah perjuangannya menuntut ilmu dan membangunkan pondok.
Dalam tahun 1912M, Tuan Hussein berhijrah lagi untuk membangunkan pondok di Bagan Ulu, Pantai Merdeka. Selepas lebih kurang tujuh tahun di Pantai Merdeka, barulah beliau membangunkan pondok di Kampung Selengkoh, Sungai Limau. Pada tahun 1924M, Tuan Hussein mengasaskan Pondok al-Taufiqiah al-Hidayah di Batu 16, Padang Lumat (Pondok itu lebih dikenali sebagai Pondok Pak Ya kerana telah dibangunkan semula oeh Tuan Guru Yahaya Joned)', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dengan 18 buah kitab karangannya, Tuan Hussein dikatakan ulama pondok yang paling banyak mengarang kitab, khususnya di Kedah. Kitab-kitab karangan beliau adalah:
1. An-Nurul Mustafid fi Aqaidi Ahlit Tauhid, diselesaikan pada tahun 1305 Hijrah/1888 Masihi. Kandungannya membicarakan tentang tauhid, akidah Ahlis Sunnah wal Jamaah.
2. Tamrinush Shibyan fi Bayani Arkanil Islam wal Iman, diselesaikan pada hari Sabtu, 1 Syaaban 1318 Hijrah. Menggunakan nama Husein Nashir bin Muhammad Thaiyib al-Mas''udi al-Banjari. Kandungannya membicarakan tauhid, akidah Ahlis Sunnah wal Jamaah dinyatakan rujukannya ialah Ummul Barahin, Syarah Hudhudi, karya as-Suhaimi, Hasyiyah Syarqawi dan Dhiyaul Murid. Dicetak oleh Mathba''ah Dar Ihya'' al-Kutub al-''Arabiyah, Mesir, Zulkaedah 1346 Hijrah, ditashhih oleh Ilyas Ya''qub al-Azhari.
3. Hidayatus Shibyan fi Ma''rifatil Islam wal Iman, menggunakan nama Abi Abdullah Husein Nashir bin Muhammad Thaiyib al-Mas''udi al-Banjari. Diselesaikan pada hari Isnin, 18 Muharam 1330 Hijrah. Kandungannya membicarakan tentang tauhid dan fikah. Cetakan yang pertama Mathba''ah At-Taraqqil Majidiyah al-''Utsmaniyah 1330 Hijrah. Dicetak pula oleh Mathba''ah Al-Ahmadiah, 82 Jalan Sultan Singapura, 1345 Hijrah/1927 Masihi. Ditashhih oleh Syeikh Idris bin Husein al-Kalantani.
4. Kisarul Aksir lish Shaghir `indal Kabir li Ma''rifatillahil `Alimil Khabir, diselesaikan pada hari Khamis, 25 Rabiulakhir 1336 Hijrah. Kandungannya membicarakan tentang tasauf dan thariqat. Cetakan yang ketiga, Al-Huda Press, Pulau Pinang, Safar 1356 Hijrah/April 1937 Masihi. Kitab ini baru diperoleh di Kampung Pulau Pisang, Kedah, pada 26 Jamadilawal 1425 Hijrah/14 Julai 2004 Masihi.
5. Hidayatul Athfal, diselesaikan pada 1336 Hijrah. Kandungannya pelajaran tauhid untuk kanak-kanak.
6. Hidayatul Mutafakkirin fi Tahqiqi Ma''rifati Rabbil `Alamin, diselesaikan pada 3 Rabiulakhir 1337 Hijrah. Kandungannya membicarakan tentang tauhid, menurut akidah Ahli Sunnah wal Jamaah. Cetakan yang pertama Mathba''ah Al-Ahmadiah, 82 Jalan Sultan Singapura, 1345 Hijrah/1927 Masihi. Cetakan yang kelima, Mathba''ah Persama, 83-85, Achen Street, dekat Masjid Melayu, Pulau Pinang, 1377 Hijrah/1957 Masihi.
7. Tafrihus Shibyan fi Maulidin Nabi min Waladi `Adnan, diselesaikan pada hari Selasa 3 Rabiulawal 1341 Hijrah. Kandungannya mengenai sejarah kelahiran Nabi Muhammad s.a.w. Dicetak oleh Mathba''ah Persama, 83-85, Achen Street, dekat Masjid Melayu, Pulau Pinang, 1382 Hijrah/1962 Masihi.
8. Tazkiru Qabailil Qadhi, diselesaikan pada 1343 Hijrah. Kandungannya merupakan Terjemahan Hadits Jawahir al-Bukhari, terdiri daripada dua juzuk, yang telah dijumpai hanya juzuk yang pertama saja. Cetakan yang pertama, Al-Maktabah Zainiyah, Taiping Perak, 1350 Hijrah. Dicatatkan, ``Titah membenarkan dicetak dari bawah Duli Yang Maha Mulia as-Sultan Perak atas minit paper Qadhi Kuala Kangsar nombor 149/30''''.
9. Bidayatut Thalibin ila Ma''rifati Rabbil `Alamin, diselesaikan 1344 Hijrah. Kandungannya membicarakan ilmu tauhid. Cetakan yang kedua The United Press, No. 3 Dato'' Keramat Road, Pulau Pinang, 1357 Hijrah. Ditashhih oleh Ilyas Ya''qub al-Azhari.
10. `Alaqatul Lamiyah wash Sharfiyah, diselesaikan 1345 Hijrah. Kandungannya membicarakan ilmu sharaf atau perubahan perkataan dalam bahasa Arab.
11. Ushulut Tauhid fi Ma''rifati Thuruqil Iman lir Rabbil Majid, diselesaikan 6 Syawal 1346 Hijrah. Kandungannya membicarakan falsafah ilmu tauhid dan ilmu fikah. Dicetak oleh Mathba''ah Az-Zainiyah, Taiping, Perak, hari Jumaat, 4 Jamadilakhir, 1347 Hijrah (cetakan kedua). Cetakan ulangan oleh percetakan yang sama tahun 1355 Hijrah (cetakan ketiga). Dicetak semula dengan kebenaran anak pengarangnya Tuan Guru Haji Ahmad bin Tuan Husein, Qadi Besar Pulau Pinang dan Seberang Perai kepada The United Press, Pulau Pinang, selesai cetak 11 Jamadilawal 1393 Hijrah.
12. Hidayatun Nikah, diselesaikan 1347 Hijrah. Kandungannya membicarakan perkara-perkara mengenai nikah kahwin.
13. Qathrul Ghaitsiyah fi `Ilmish Shufiyah `ala Syari''atil Muhammadiyah, diselesaikan 25 Jamadilawal 1348 Hijrah. Kandungannya membicarakan tasawuf. Cetakan yang kedua, Mathba''ah Persama, 93 Achen Street, Pulau Pinang. Kitab ini baru diperoleh di Kampung Pulau Pisang, Kedah, pada 26 Jamadilawal 1425 Hijrah/14 Julai 2004 Masihi.
14. Majmu''ul La-ali lin Nisa'' wal Athfaliyi, juzuk yang pertama, diselesaikan pada hari Jumaat, 5 Jamadilakhir 1350 Hijrah. Kandungan mukadimahnya menyatakan bahawa judul ini terdiri daripada sepuluh juzuk. Juzuk yang pertama, membicarakan hukum taharah dalam bentuk soal-jawab. Cetakan yang ketiga The United Press, Pulau Pinang, Jamadilakhir 1360 Hijrah. Kitab ini baru diperoleh di Kampung Pulau Pisang, Kedah, pada 26 Jamadilawal 1425 Hijrah/14 Julai 2004 Masihi.
15. Majmu''ul La-ali lin Nisa'' wal Athfaliyi, juzuk ke-2, diselesaikan petang Isnin, 20 Rejab 1350 Hijrah. Kandungannya membicarakan tentang sembahyang dalam bentuk soal-jawab. Tidak terdapat nama percetakan. Dicetak pada 22 Jamadilakhir 1352 Hijrah (cetakan kedua), dinyatakan bahawa terdapat tambahan daripada cetakan yang pertama. Cetakan yang ketiga The United Press, Pulau Pinang, 3 Jamadilakhir 1360 Hijrah.
16. Tabshirah li Ulil Albab, diselesaikan tahun 1351 Hijrah. Kandungannya membicarakan tentang akidah/tauhid.
17. Hidayatul Ghilman, diselesaikan pada tahun 1351 Hijrah. Kandungannya membicarakan tentang akidah/tauhid yang ditulis dalam bahasa Arab.
18. Bunga Geti, diselesaikan pada tahun 1354 Hijrah. Kandungannya membicarakan tentang sembahyang qada atau mengganti sembahyang yang ketinggalan.
19. Nailul Maram fi ma Yujabu Husnul Khitam, diselesaikan pada hari Ahad, 6 Syaaban 1354 Hijrah. Kandungannya membicarakan tentang beberapa amalan zikir dan wirid untuk mendapatkan husnul khatimah. Dicetak oleh The United Press, dikeluarkan oleh Haji Ahmad bin Tuan Husein dengan catatan, ``Dicap risalah ini untuk mendapat khairat bagi Al-Madrasah Al-Khairiyah Al-Islamiyah, Pokok Sena, Kepala Batas, Seberang Perai.''''
20. Tanbihul Ikhwan fi Tadbiril Ma''isyah wat Taslikil Buldan, diselesaikan pada tahun 1354 Hijrah. Kandungannya membicarakan tentang penghidupan dan pendatbiran pemerintahan.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perkuburan Titi Gajah, Kedah', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Tajuddin Mukarram Syah (1854-1879 H)'
WHERE `ulama_id` = 257;

-- Pulau Pinang | ulama #258 Syeikh Muhammad Taib
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan generasi ke-3 keturunan Syeikh Muhammad Arsyad al-Banjari dan juga datuk kepada ulama'' besar negeri Kedah, Tuan Hussien Kedah al-Banjari. Syeikh Muhammad Taib hidup sekitar abad ke-19. Beliau seorang sufi pengamal Tareqat Naqshabandiyah al-Khalidiyah.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dilahirkan di Titi Gajah, Kota Setar, Kedah.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Syeikh Muhammad Taib al-Banjari meninggal dunia sekitar tahun 1900an', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awalnya bermula daripada ayahnya sendiri yang dikatakan di antara orang yang terawal mengasaskan sistem pengajian pondok di Kedah. Beliau kemudiannya melanjutkan pelajarannya ke Patani dan akhirnya ke Mekah.","Di antara guru-gurunya yang pernah diriwayatkan ialah :","1. Tuan Semela, Patani","2. Syeikh Ibrahim Bin Abdullah al-Kholidi"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Syeikh Muhammad Taib telah dilantik menjadi Mufti Kerajaan Kedah (Penasihat Agama Sultan Ahmad Tajuddin Mukarram Shah dan sultan seterusnya) pada tahun 1870 sehingga 1900.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Miftahul Jannah Fi Bayan al-Akidah (Selesai dikarang 1831)
2. Bidayatul Ghilman Fi Bayan Arkan al-Iman (Selesai dikarang 1879)
3. Bidayatul Ghulam Fi Bayan Arkan al-Iman
4. Liqaz al-Ghafilin Wa Nasihat al-Salatin
5. Kitabul Nikah
6. Fathul Hadi (Selesai dikarang 1865)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Langgar, Kedah.', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Tajuddin Mukarram Syah (1854-1879 H)'
WHERE `ulama_id` = 258;

-- Pulau Pinang | ulama #259 Syeikh Haji Wan Ishak bin Abdul Kadir
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bapanya Wan Muhammad Hashim bin Haji Abdul Baqi merantau ke Kedah dari kampungnya di Cherang, Patani.
Wan Muhammad Hashim membawa diri ke Kedah bersama orang-orang lain dari Patani kerana Thai sentiasa menindas orang-orang Islam yang tinggal di sana. Wan Muhammad Hashim berkahwin dengan seorang wanita di Kampung Malau, Cik Maryam, dan tinggal menetap di Kedah.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'lahir pada tahun 1771 di Malau, berhampiran pekan Jitra.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1944 dan disemadikan di perkuburan Pulau Pisang', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Haji Wan Ishak belajar agama di kampungnya kemudian berangkat ke Makkah melanjutkan pelajarannya di sana selama 20 tahun. Beliau balik ke Kedah pada tahun 1806, berumur 35 tahun dan membuka pondok di Kampung Malau tersebut."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'beliau dilantik menjadi mufti di Kubang Pasu. Bagaimanapun sebagai mufti beliau membuka pula pondok di ibu negeri Kubang Pasu iaitu di Pulau Pisang pada tahun 1845. Pondok di Pulau Pisang masih segar bugar sekarang sebagai sebuah pusat pengajian Islam yang terulung.
Haji Wan Ishak masih menjadi mufti dan tuan guru DiRaja di bawah pemerintahan Tunku Ishak cucunda Tunku Anum sebagai Raja Kubang Pasu yang kedua', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Haji Wan Ishak menulis banyak kitab-kitab agama tetapi sayang karyanya tidak lagi ditemui sekarang ini.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Kampung Pulau Pisang, Tunjang, Jitra, Kedah.', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Tajuddin Mukarram Syah (1854-1879 H)'
WHERE `ulama_id` = 259;

-- Pulau Pinang | ulama #260 Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar
UPDATE `ulamas` SET `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Hj Salleh yang berasal dari Penaga, Seberang Perai. Beliau merupakan penasihat agama kepada Sultan Ahmad Tajuddin Mukarram Shah (1854 -1879) disamping bertindak sebagai guru agama di istana.
Tapak asal kawasan Mahkamah Rendah Lama di Jalan Raja tersebut pada awalnya merupakan sebuah madrasah yang didirikan oleh Tuan Guru Haji Salleh. Madrasah Tuan Guru Hj Salleh bukan sahaja dijadikan sebagai tempat pengajian agama malahan berperanan sebagai mahkamah syariah yang bertindak mengurus soal nikah cerai penduduk setempat pada ketika itu.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '-', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Lahak Kabot, Mukim Penaga', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Tajuddin Mukarram Shah (1854-1879).'
WHERE `ulama_id` = 260;

-- Pulau Pinang | ulama #261 Tuan Guru Haji Ahmad Tua
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pondok Tuan Guru Haji Ahmad Tua di Alor Setol. Seterusnya beliau berkahwin dengan Hajah Maisarah Binti Tuan Guru Haji Ahmad. Ayah mertuanya ini ialah pengasas kepada Pondok Makam Langgar. Beliau digelar Tuan Guru Haji Ahmad Tua ( Lahir sekitar 1820an ) dan merupakan murid kepada Tuan Guru Haji Mohamad Noor Pondok Tasak. Sahabat sepengajiannya pada ketika itu ialah Tuan Guru Haji Ahmad Tampong. Dianggarkan Pondok Makam Langgar mula dibina pada tahun 1850an dan siap sepenuhnya 3 tahun selepas itu.
Selepas itu, Tuan Guru Haji Ahmad Tua telah menyerahkan tanggungjawab mentadbir pondok kepada menantunya, Tok Janggut Langgar.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1820an', `tarikh_tempat_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan ilmu agama di Pondok Pulau Pisang, Jitra dibawah asuhan Tuan Guru Haji Salleh Bin Haji Ishak."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuan Guru Haji Ahmad Bin Haji Yassin telah banyak menabur jasa terutama dalam jihad beliau mendidik anak bangsa dengan ilmu agama dan melestarikan institusi pendidikan Islam berkonsepkan pondok.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '-', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Pondok Tasak, Langgar, Kedah ( Berhampiran dengan makam Tuan Guru Haji Hussien Langgar )', `makam`),
  `kesultanan_berkaitan` = 'Sultan Ahmad Tajuddin Mukarram Shah (1854-1879).'
WHERE `ulama_id` = 261;

-- Pulau Pinang | ulama #262 Tengku Syed Hussain Al-Aidid
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan seorang tokoh berketurunan Arab dan sebahagian daripada ahli kerabat diraja Kesultanan Acheh di Sumatera', `susur_galur_keturunan`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1840', `tarikh_tempat_meninggal`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '· Pengasas Penempatan dan Pusat Keilmuan:Beliau tiba di Pulau Pinang dan mula membuka penempatan Muslim di kawasan Lebuh Acheh pada tahun 17921more_horiz. Kawasan ini kemudiannya menjadi pusat pengajian agama Islam terawal di Pulau Pinang dan tumpuan jemaah haji dari rantau Asia Tenggara sehinggakan ia mendapat jolokan "Jeddah Kedua" atau "Mekah Kecil"4more_horiz.
· Pewakaf Masjid: Beliau telah mewakafkan sebidang tanah dan membina Masjid Melayu Lebuh Acheh yang siap dibina pada tahun 18084more_horiz.
· Tokoh Ekonomi dan Perdagangan: Beliau memonopoli perdagangan rempah dan dicatatkan sebagai salah seorang lelaki paling kaya di Pulau Pinang pada zamannya18. Sebagai tokoh korporat perkapalan antarabangsa, beliau memiliki kapal-kapal dagang seperti Futty Salim, Kelantan, dan Kota Jawa, serta bertindak sebagai ejen kepada syarikat Palmer and Co. yang berpusat di Calcutta10.
· Kuasa Politik dan Hak Perundangan: Melalui perjanjian khas bersama Francis Light, keluarga diraja beliau dibenarkan memilih kawasan penempatan mereka sendiri di Lebuh Acheh. Lebih istimewa, beliau diberikan kebebasan berdagang serta hak menguatkuasakan undang-undang sendiri ke atas para pengikutnya tanpa campur tangan undang-undang British jika berlakunya pencerobohan di kawasan tersebut311.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Walaupun sumber tidak mencatatkan sebarang manuskrip yang ditulis secara peribadi oleh beliau, penempatan Lebuh Acheh yang diasaskannya muncul sebagai hab persuratan, percetakan, dan penyalinan khazanah manuskrip Islam serantau (termasuk Manuskrip Lebuh Acheh)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Tengku Syed Hussain Al-Aidid terletak di perkarangan atau bahagian belakang Masjid Melayu Lebuh Acheh di George Town, Pulau Pinang, bersama-sama dengan tanah perkuburan ahli keluarganya yang lain17more_horiz', `makam`),
  `kesultanan_berkaitan` = 'Beliau berkait rapat dengan Kesultanan Acheh. Selain merupakan kerabat diraja Acheh, pengaruh politiknya sangat kuat sehinggakan anakandanya berjaya menaiki takhta sebagai Sultan Acheh melalui rampasan kuasa pada tahun 1816, yang sebahagiannya diatur dengan bantuan sekutu di Pulau Pinang'
WHERE `ulama_id` = 262;

-- Pulau Pinang | ulama #263 Sheikh Omar Basheer Al-Khalilee
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau adalah seorang tokoh yang berketurunan Arab-Tempatan3. Beliau mempunyai seorang anak lelaki bernama Sheikh Zakaria, yang menyambung legasinya di Lebuh Acheh dan kemudian dilantik sebagai Mufti Pulau Pinang yang pertama23.', `susur_galur_keturunan`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Latar belakang pendidikan beliau tidak diperincikan dalam sumber yang diberikan, namun kedudukan beliau jelas diiktiraf sebagai seorang tokoh agama dan keilmuan yang tinggi pada zamannya2."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '· Berkhidmat sebagai Imam Masjid Lebuh Acheh, pusat keilmuan penting di Pulau Pinang3.
· Memainkan peranan yang besar dalam menyebarkan ajaran Islam dan amalan tarekat Naqshbandiyah1.
· Bertindak sebagai penasihat dalam hal ehwal undang-undang Islam untuk rujukan masyarakat tempatan1.
· Menjadi tokoh yang berani dan kuat menentang gerakan kongsi gelap yang wujud dalam masyarakat3.', `sumbangan`)
WHERE `ulama_id` = 263;

-- Pulau Pinang | ulama #264 Sheikh Zakaria
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berketurunan Arab Hadhrami dan merupakan sebahagian daripada dinasti keluarga Basheer (The Institutionalization of Islamic Authority, t.t.)1. Bapanya ialah Sheikh Omar Basheer Al-Khalidy, seorang tokoh agama keturunan Arab-Yaman generasi ketiga yang lahir di George Town (The Institutionalization of Islamic Authority, t.t.)4.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat yang mencatatkan tarikh dan tempat lahir yang spesifik untuk beliau di dalam sumber, namun beliau dibesarkan di Pulau Pinang berikutan bapanya merupakan tokoh ulama dan Imam di Masjid Lebuh Acheh, George Town (The Institutionalization of Islamic Authority, t.t.)2more_horiz.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh sebenar beliau meninggal dunia tidak direkodkan secara jelas dalam dokumen ini, namun beliau giat mentadbir urus hal ehwal Islam dan mengambil alih legasi bapanya yang meninggal dunia pada tahun 1881 (Penang Heritage Trust, 2000; The Institutionalization of Islamic Authority, t.t.)23.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau mewarisi tradisi keilmuan Islam, pentadbiran, serta ajaran kerohanian (tarekat Naqshabandiyah) secara langsung daripada bapanya (The Institutionalization of Islamic Authority, t.t.)56."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Menginstitusikan jawatan Mufti di bawah pentadbiran British di Pulau Pinang dan merupakan individu tertinggi yang bertanggungjawab mengeluarkan fatwa serta menjadi penasihat undang-undang Islam untuk pihak pentadbiran kolonial (The Institutionalization of Islamic Authority, t.t.)27.
2. Mengambil alih kepimpinan Masjid Lebuh Acheh selepas kematian bapanya (The Institutionalization of Islamic Authority, t.t.)2.
3. Membina Makam Sheikh Omar di Air Itam menggunakan kepakaran pembina Muslim dari India dengan seni bina Moorish (Mok, 2025; The Institutionalization of Islamic Authority, t.t.)89.
4. Memelihara legasi "Rumah Sulok" bagi memastikan kelangsungan ajaran tarekat Naqshabandiyah (Mok, 2025; The Institutionalization of Islamic Authority, t.t.)610.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada tajuk manuskrip khusus yang dinamakan dalam sumber, namun sebagai Mufti, sumbangan penulisan beliau dizahirkan dalam bentuk pandangan perundangan rasmi (fatwa) yang mengikat dalam urusan pentadbiran negeri (The Institutionalization of Islamic Authority, t.t.)211.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau telah dimakamkan di dalam struktur makam kubah (Makam Sheikh Omar) yang dibinanya di Air Itam, Pulau Pinang bersama-sama bapanya (Penang Heritage Trust, 2000)3.', `makam`),
  `kesultanan_berkaitan` = 'Tidak seperti mufti di negeri Melayu yang lain, beliau tidak berkhidmat di bawah institusi Kesultanan secara langsung, sebaliknya beliau berkhidmat di Pulau Pinang (Negeri-negeri Selat) pada era pentadbiran penjajah British, dan memainkan peranan besar menyeimbangkan antara undang-undang pentadbiran British dengan prinsip Islam (The Institutionalization of Islamic Authority, t.t.)1more_horiz.'
WHERE `ulama_id` = 264;

-- Pulau Pinang | ulama #211 Haji Wan Ishak bin Wan Muhammad Hashim bin Wan Abdul Baqi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berketurunan bangsawan dan ulama yang membawa gelaran "Wan" (Evolusi Intelektualisme Islam, t.t.)5. Bapanya bernama Wan Muhammad Hashim bin Haji Abdul Baqi, seorang perantau dari Cherang, Patani manakala ibunya ialah Cik Maryam, penduduk tempatan Kampung Malau (Evolusi Intelektualisme Islam, t.t.)26.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau dilahirkan pada tahun 1771 Masihi di Kampung Malau, berhampiran pekan Jitra, Kedah (Evolusi Intelektualisme Islam, t.t.)26.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau meninggal dunia pada tahun 1871 Masihi (Evolusi Intelektualisme Islam, t.t.)27.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau telah menuntut ilmu di Makkah selama kira-kira 20 tahun (Evolusi Intelektualisme Islam, t.t.)2. Beliau sangat alim dalam menguasai ilmu nahu dan saraf (tatabahasa Arab), fiqh mazhab Syafi''i, usuluddin mengikut manhaj Asya''irah, serta ilmu tasawuf (Evolusi Intelektualisme Islam, t.t.)8."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Mengasaskan pusat pengajian sistem pondok di Kampung Malau pada tahun 1806 yang kini diiktiraf sebagai pondok tertua di negeri Kedah (Evolusi Intelektualisme Islam, t.t.)910.
2. Mengembangkan rangkaian institusi pondok hingga ke Pulau Pinang yang berperanan sebagai benteng identiti, pusat transit ilmu bagi jemaah haji, dan tempat integrasi sosio-ekonomi Muslim (Evolusi Intelektualisme Islam, t.t.)1112.
3. Berkhidmat di ibu kota Kubang Pasu sebagai Mufti, pakar rujuk, serta penasihat perundangan Islam dan kebajikan rakyat (Evolusi Intelektualisme Islam, t.t.)34.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan seorang ulama yang sangat produktif dalam menghasilkan banyak kitab agama dan karya penulisan (Evolusi Intelektualisme Islam, t.t.)13. Walau bagaimanapun, sebahagian besar khazanah karya beliau telah musnah akibat pondoknya di Kampung Malau terbakar sebanyak dua kali (Evolusi Intelektualisme Islam, t.t.)13.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jenazah beliau telah disemadikan di tanah perkuburan Pulau Pisang, Kedah (Evolusi Intelektualisme Islam, t.t.)714.', `makam`),
  `kesultanan_berkaitan` = 'Beliau memberikan khidmat secara langsung di bawah pentadbiran Kerajaan Kubang Pasu Darul Qiam (sebuah entiti politik separa autonomi di bawah Kesultanan Kedah) pada era pemerintahan Tunku Anum bin Tunku Abdul Rahman dan cucunya, Tunku Ishak (Evolusi Intelektualisme Islam, t.t.)34.'
WHERE `ulama_id` = 211;

-- Pulau Pinang | ulama #212 Haji Abdullah bin Nordin Ar-Rawi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berasal daripada etnik Rawa (Rao) dari daerah Rao, Pasaman, Sumatera Barat, Indonesiasebelum berhijrah ke Pulau Pinang (Hegemoni Intelektual, t.t.)4. Beliau juga merupakan menantu kepada Tuanku Syeikh Rao, seorang ulama dan saudagar kaya di Lebuh Acheh (Rawa, 2021)5. Bapa kepada tokoh politik terkenal, Tuan Guru Haji Yusuf Rawa (Hegemoni Intelektual, t.t.)1.', `susur_galur_keturunan`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terkorban pada tahun 1941 di Lebuh Acheh, George Town (Evolusi Geopolitik, t.t.; Rawa, 2021)67. Beliau meninggal dunia akibat terkena sebutir bom ketika serangan udara tentera Jepun semasa beliau meluru keluar dari Masjid Melayu Lebuh Acheh untuk menyelamatkan harta amanah pelanggannya di kedai (Evolusi Geopolitik, t.t.; Rawa, 2021)67.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Latar belakang pendidikan formal tidak diperincikan secara jelas, namun beliau dicatatkan mempunyai loghat Arab yang pekat, yang mencadangkan kemungkinan besar beliau pernah melalui tempoh pengajian yang lama di Makkah (Hegemoni Intelektual, t.t.)3."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Perintis Industri Percetakan Jawi: Mengasaskan Persama Press (Mathba''ah Persama) pada tahun 1921 di Lebuh Acheh, yang menjadi nadi penyebaran sastera agama dan kitab-kitab rujukan pondok di seluruh Nusantara (Hegemoni Intelektual, t.t.; Rawa, 2021)58.
2. Sistem Pengurusan Haji:Mentransformasikan pengurusan haji yang dulunya tidak formal kepada sistem perniagaan yang profesional, merangkumi rekrutmen di kampung-kampung, pengurusan tiket, pasport, rumah tumpangan, serta perkhidmatan katering yang dijayakan bersama Umi Sekha (Hegemoni Intelektual, t.t.)3more_horiz.
3. Membentuk Identiti "Rawa": Mempopularkan identiti etnik dan nisbah "Ar-Rawi" di Tanah Melayu, memberikan prestij intelektual melalui karya-karya cetakannya (Hegemoni Intelektual, t.t.; Jawi Nusantara, 2014)1112.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau lebih berperanan sebagai penerbit dan "gatekeeper" intelektual yang melakukan proses tashih(penyuntingan dan pengesahan) daripada mengarang kitab sendiri (Hegemoni Intelektual, t.t.)13. Antara karya agung ulama lain yang dicetak di syarikat beliau termasuklah Fath al-Mubin, Bisyaratul ‘Amilin wa Nazaratul Ghafilin, Kasyfu al-Ghaybiyyat, dan Luqthah al-''Ajlan (Hegemoni Intelektual, t.t.)14.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat direkodkan secara spesifik dalam sumber.', `makam`),
  `kesultanan_berkaitan` = 'Beliau beroperasi di wilayah Negeri-negeri Selat di bawah pentadbiran kolonial British di Pulau Pinang dan tiada hubungan rasmi secara langsung dengan mana-mana institusi Kesultanan dicatatkan (Hegemoni Intelektual, t.t.)15.'
WHERE `ulama_id` = 212;

-- Pulau Pinang | ulama #213 Yusof bin Abdullah Ar-Rawi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berketurunan etnik Rawa (Rao) dari Pasaman, Sumatera Barat. Bapanya ialah Haji Abdullah Mohamad Nordin Ar-Rawi, perintis percetakan kitab Jawi di Lebuh Acheh, manakala ibunya Asmah binti Haji Salleh merupakan wanita keturunan Sumatera. Beliau berkahwin dengan Hajah Kalsom Ali dan dikurniakan 11 anak, termasuk tokoh politik Datuk Seri Dr. Mujahid Yusof Rawa (Analisis Komprehensif Biografi, t.t.; Noor, 2013; Wikipedia Bahasa Melayu, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '8 Mei 1922 di Lebuh Acheh, George Town, Pulau Pinang (Analisis Komprehensif Biografi, t.t.; Ibnu Hasyim, 2012).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '28 April 2000 (pada usia 77 tahun) kira-kira jam 7.15 pagi, di Pulau Pinang selepas menunaikan solat Subuh (Ibnu Hasyim, 2012; Wikipedia Bahasa Melayu, t.t.).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal\\/menengah: Sekolah Melayu Jalan Carnavon, Sekolah Chowrasta, Government English School, dan Penang Free School hingga memperoleh sijil Junior \\/ Senior Cambridge.","Pendidikan tinggi: Melanjutkan pengajian agama di Makkah (menetap selama 12 tahun termasuk era Perang Dunia Kedua) di Maahad al-Falah dan memperoleh Diploma Takhassus al-Dini (Analisis Komprehensif Biografi, t.t.; Noor, 2013; Rawa, 2021)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Politik dan Pentadbiran: Menewaskan Dr. Mahathir Mohamad bagi kerusi Parlimen Kota Setar Selatan pada Pilihan Raya 1969. Memegang portfolio Timbalan Menteri Perusahaan Utama dalam kerajaan campuran Barisan Nasional pada tahun 1973/1974 (Ibnu Hasyim, 2012; Analisis Komprehensif Biografi, t.t.).
2. Diplomasi Global: Bertindak sebagai wakil Malaysia ke Pertubuhan Bangsa-Bangsa Bersatu (PBB) dan dilantik sebagai Duta Besar Malaysia ke Iran, Turki, dan Afghanistan (Ibnu Hasyim, 2012; Rawa, 2021).
3. Kepimpinan Gerakan Islam: Beliau merupakan Yang Di-Pertua Agung (Presiden) PAS dari tahun 1982 hingga 1989. Beliau merevolusikan parti dengan memperkenalkan era "Kepimpinan Ulama" melalui pembentukan Majlis Syura Ulamak dan memegang jawatan Mursyidul Am PAS yang pertama (1987-1993/1995) (Analisis Komprehensif Biografi, t.t.; Noor, 2013).
4. Sosio-Ekonomi & Pendidikan: Meneruskan legasi perniagaan keluarganya di Lebuh Acheh dengan menguruskan syarikat United Press (Mathba''ah Persama) dan menjadi salah seorang pengasas serta Bendahari Kehormat pertama bagi Dewan Perniagaan Melayu Pulau Pinang (Hegemoni Intelektual, t.t.; Wikipedia Bahasa Melayu, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau terlibat aktif dalam dunia penerbitan bermula dengan menerbitkan majalah Al-Islah. Antara hasil penulisan buku dan karangan utamanya termasuklah Tafsir Ar-Rawi, Dakwah dan Tarbiah (1992), Masjid dan Peranannya (1993), Khilaf Satu Fenomena (1994), dan Global View of Islam (1996) (Analisis Komprehensif Biografi, t.t.; Rawa, 2021; Wikipedia Bahasa Melayu, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jenazah beliau telah disolatkan di Masjid Gelugor sebelum disemadikan di tanah perkuburan Kampong Makam, yang terletak di pinggir bandar George Town, Pulau Pinang (Ibnu Hasyim, 2012).', `makam`),
  `kesultanan_berkaitan` = 'Beliau dibesarkan dan beroperasi di Pulau Pinang di bawah sistem kolonial British (Negeri-negeri Selat) dan kemudiannya di dalam kerangka demokrasi pentadbiran Malaysia; maka beliau tidak bernaung terus di bawah mana-mana kesultanan Melayu secara peribadi. Namun pada 1983, beliau secara lantang memimpin partinya mempertahankan kuasa dan hak institusi Raja-raja Melayu daripada dihadkan oleh kerajaan pemerintah pada masa itu (Ibnu Hasyim, 2012).'
WHERE `ulama_id` = 213;

-- Pulau Pinang | sultan #321 Paduka Sri Sultan Muhammad
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Kedah ke-19, Khalifah Al-Rahman (Analisis Geopolitik, t.t.; Sultan Muhammad Jiwa II Kedah, 2020).', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera sulung kepada Sultan Abdullah Mu''adzam Shah dan Che Puan Paduka Bonda Wan Nang Mas (Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II, t.t.).', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1699 (Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II, t.t.).', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '23 September 1778 (Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II, t.t.).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda sangat mencintai ilmu agama dan telah merantau untuk berguru dengan Syeikh Abdul Jalil al-Mahdani di Palembang (Jambi), Jawa, dan India (Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II, t.t.; Sultan Muhammad Jiwa II Kedah, 2020).', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Memberikan perkenan
kepada Datuk Nakhoda Intan untuk membuka pelabuhan dan penempatan Melayu-Muslim di
Batu Uban, Pulau Pinang pada 1734 (Analisis Geopolitik, t.t.).
2. Mengasaskan bandar Alor Setar dan membangunkan infrastruktur terusan pada 1735 (Analisis Geopolitik, t.t.).
3. Memperkenalkan sistem mata wang perak (Darham) yang memaparkan ciri-ciri mata wang Islam (Matawang Perak Zaman Pemerintahan, t.t.).', `sumbangan`),
  `ulama_sezaman_teks` = 'Syeikh Abdul Jalil al-Mahdani (dilantik sebagai Mufti), Hafiz Sab (dilantik sebagai Qadhi), dan Datuk Nakhoda Intan / Haji Mohammad Salleh (Analisis Geopolitik, t.t.; Sultan Muhammad Jiwa II Kedah, 2020).'
WHERE `sultan_id` = 321;

-- Pulau Pinang | sultan #322 Sultan Abdullah Mukarram Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Kedah ke-20 (
Kedah Sultanate, t.t.).', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anakanda kepada Sultan Muhammad Jiwa Zainal Adilin Mu''adzam Shah II (
Muhammad Jiwa Zainal Adilin II of Kedah, t.t.).', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1797 (
Kedah Sultanate, t.t.).', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1.
Menawarkan Pulau Pinang kepada Francis Light (SHTI) pada 1786 bagi mendapatkan bantuan ketenteraan untuk mempertahankan Kedah daripada ancaman Siam (Analisis Geopolitik, t.t.; Sejarah Pulau Pinang, t.t.).
2. Berusaha merampas semula Pulau Pinang pada 1791 setelah SHTI memungkiri janji, namun tewas dan terpaksa menandatangani Perjanjian Inggeris-Kedah 1791 yang mengiktiraf pendudukan British secara rasmi (Sejarah Pulau Pinang, t.t.).', `sumbangan`)
WHERE `sultan_id` = 322;

-- Pulau Pinang | sultan #316 Paduka Sri Sultan Ahmad Tajuddin Mukarram Shah ibni Almarhum Sultan Za
UPDATE `sultans` SET `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '22 Jun 1879 (umur 46/47)', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Wan Jah binti Luang Nik Abidin
Wan Hajar binti Wan Ismail', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Zainal Rashid Mu''adzam Shah II
Tunku Kassim
Sultan Abdul Hamid Halim Shah
Tunku Abdul Jalil
Tunku Azhari
Tunku Abdul Aziz
Tunku Zainal Abidin
Tunku Jiwa
Tunku Mahmud
Tunku Fatimah
Tunku Aminah
Tunku Jahara
Tunku Rokiah
Tunku Hafsah
Tunku Asiah
Tunku Mardhiah', `anak`)
WHERE `sultan_id` = 316;

-- Pulau Pinang | manuskrip #311 Buku Catatan Peribadi Sheikh Omar Basheer
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Muzium Negeri Pulau Pinang (Penang State Museum) (Manuskrip dan Legasi Intelektual, t.t.; RESEARCH NOTE PENANG''S HAJJ HERITAGE, t.t.; The man who rescued the British, 2021).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pertengahan abad ke-19. Terdapat catatan khusus yang direkodkan bagi tahun 1864 dan 1867 (RESEARCH NOTE PENANG''S HAJJ HERITAGE, t.t.; Musa, 1995).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat mengenai tarikh manuskrip ini disalin semula direkodkan dalam sumber (Manuskrip dan Legasi Intelektual, t.t.).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah Sosial, Sosiopolitik, Logistik Pengurusan Haji, dan Tasawuf (Tarekat) (Hamid, t.t.; Manuskrip dan Legasi Intelektual, t.t.; Musa, 1995).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Manuskrip ini merupakan sebuah jurnal harian tulisan Jawi yang merakamkan dinamika sejarah, sosial, dan ekonomi Pulau Pinang. Ia bertindak sebagai arkib logistik ibadah haji yang terperinci di mana Sheikh Omar, yang bertindak sebagai ejen haji, mencatatkan pergerakan kapal ke Jeddah (seperti kapal Fatah al-Karim dan Air Tawar), nama jemaah, tempoh pelayaran, serta kos tambang sebanyak $14.00 (Manuskrip dan Legasi Intelektual, t.t.; RESEARCH NOTE PENANG''S HAJJ HERITAGE, t.t.). Selain itu, ia merekodkan peristiwa penting seperti insiden Rusuhan Pulau Pinang (Perang Bintang) pada 1867, dokumen pendamaian antara kongsi gelap, serta catatan kerohanian di mana kerabat diraja Kedah datang menemuinya untuk mendapatkan pengesahan amalan epistel tarekat Naqshabandiyah (Hamid, t.t.; Musa, 1995).', `sinopsis`)
WHERE `id` = 311;

-- Pulau Pinang | manuskrip #312 Dokumen Pengurusan Wakaf Masjid Melayu Lebuh Acheh
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terdapat sekurang-kurangnya tiga naskhah unik yang berpotensi dikaitkan terus dengan koleksi tempatan komuniti ini di
Perpustakaan Awam Pulau Pinang (PPAPP) (Analisis Khazanah Manuskrip, t.t.). Selain itu, barang peribadi dan sebahagian dokumen keluarga Basheer dipelihara di Muzium Negeri Pulau Pinang (Tradisi Literasi dan Korpus Manuskrip, t.t.).', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dihasilkan pada abad ke-19 hingga awal abad ke-20. Keseluruhan koleksi manuskrip yang dikaitkan dengan keluarga Basheer ini direkodkan bertarikh di antara tahun
1900 hingga 1954 (Tradisi Literasi dan Korpus Manuskrip, t.t.).', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dihasilkan pada abad ke-19 hingga awal abad ke-20. Keseluruhan koleksi manuskrip yang dikaitkan dengan keluarga Basheer ini direkodkan bertarikh di antara tahun
1900 hingga 1954 (Tradisi Literasi dan Korpus Manuskrip, t.t.).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqah Terapan
(undang-undang perkahwinan, warisan/faraid, dan pentadbiran harta wakaf), Sirah Nabawiyah, Tafsir/Falsafah, dan Tasawuf/Selawat (Tradisi Literasi dan Korpus Manuskrip, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya dan dokumen tulisannya menumpukan kepada instrumen perundangan (fatwa) bagi mentadbir tataurus sosio-agama umat Islam di George Town agar selari dengan prinsip Ahl al-Sunnah wa al-Jama''ah ketika di bawah era kolonial British. Pemeliharaan naskhah-naskhah seperti biografi Nabi dan falsafah al-Quran bertindak sebagai serampang pendidikan untuk menyatukan kepelbagaian etnik Muslim tempatan. Material manuskrip dari korpus era beliau juga menampilkan seni penjilidan bersalut elemen hibrida gaya Uthmaniyyah dan Indo-Parsi (
Analisis Khazanah Manuskrip, t.t.; Tradisi Literasi dan Korpus Manuskrip, t.t.).', `sinopsis`)
WHERE `id` = 312;

-- Perak | ulama #214 Syeikh Muhammad Saleh Al-Minankabawi atau Syeikh Muhamad Saleh Al Mina
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berasal dari Luak Tanah Datar, Minangkabau dan merupakan anak kepada Syeikh Abdullah (juga dikenali sebagai Syeikh Muhammad Thaiyib), yang merupakan seorang Syeikh haji di Mekah (Iskandar Zulqarnain, 2020).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan di Kampung Tungkar, Luak Tanah Datar, Sumatera Barat pada tahun 1266 Hijrah (walaupun terdapat perbahasan dan keraguan mengenai ketepatan tahun ini berdasarkan riwayat hidupnya) (Iskandar Zulqarnain, 2020).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 17 Zulkaedah 1351 Hijrah bersamaan 12 Mac 1933 Masihi di Kuala Lumpur akibat kemalangan jalan raya (Iskandar Zulqarnain, 2020).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan awal bermula pada usia 6 tahun di Mekah daripada bapanya serta belajar selama 17 tahun bersama ulama besar di sana seperti Saiyid Ahmad bin Zaini Dahlan dan Syeikh Abu Bakar Syatha; beliau turut mendalami ilmu falak, mantiq, tafsir, tasawuf, perubatan, serta ilmu persilatan (Iskandar Zulqarnain, 2020)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengasaskan Madrasah Al-Ihsaniyah di Teluk Anson yang merupakan madrasah moden pertama di Tanah Melayu, berkhidmat sebagai Hakim di kerajaan Riau-Lingga, serta menjadi Syeikh al-Islam Negeri Perak (bermula 1 Januari 1925) untuk mengajar pelbagai kitab agama (Tradisi Kesultanan, t.t.; Iskandar Zulqarnain, 2020).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menghasilkan beberapa karya terkemuka seperti Kasyful Asrar (1344 Hijrah, kitab tasawuf falsafi yang dicetak 29 kali), Mawa''izhul Badi''ah (1335 Hijrah), Jalan Kematian (1344 Hijrah), dan Nashihatul Mubtadi (1346 Hijrah/1927 Masihi) (Iskandar Zulqarnain, 2020; Tradisi Kesultanan, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Disemadikan di Perkuburan Islam Jalan Ampang, Kuala Lumpur (Iskandar Zulqarnain, 2020).', `makam`),
  `kesultanan_berkaitan` = 'Berkhidmat kepada Sultan Iskandar Syah (Sultan Perak) sebagai guru agama peribadi dan Mufti, mendapat restu daripada Sultan Idris (Sultan Perak) sewaktu mula mengajar di Kuala Kangsar (1900 Masihi), serta berkhidmat di bawah Sultan Abdur Rahman Mu''azzam Syah dan Yam-Tuan Muda Raja Muhammad Yusuf al-Ahmadi sewaktu di Riau-Lingga (Iskandar Zulqarnain, 2020; Tradisi Kesultanan, t.t.).'
WHERE `ulama_id` = 214;

-- Perak | ulama #215 Haji Nawawi Bin Haji Mohd Tahir
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berhijrah dan mengikut keluarganya ke Pantai Remis, Perak (Jasbindar, 2019). Beliau juga mempunyai bapa saudara bernama Haji Mohd Shafie Losong yang menetap di Terengganu (Jasbindar, 2019).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1881 di Kampung Kuala Kangkong, negeri Kedah (Jasbindar, 2019).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 21 Julai 1969 ketika berusia 88 tahun (Jasbindar, 2019). (Sumber tidak menyatakan secara spesifik lokasi beliau menghembuskan nafas terakhir).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat didikan agama daripada bapa saudaranya, Haji Mohd Shafie Losong di Terengganu, dan juga daripada Tuan Hussain Al-Banjari di Kedah (Jasbindar, 2019)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Berkhidmat sebagai guru dan penasihat agama kepada lima orang Sultan Perak (Jasbindar, 2019; Tradisi Kesultanan, t.t.).
- Merupakan salah seorang tokoh ulama yang mengasaskan Madrasah Idrisiah di Bukit Chandan bersama ulama lain seperti Sheikh Hassan Yamani, Sheikh Abdullah Maghribi, dan Sheikh Abdullah Fahim (Jasbindar, 2019; Tradisi Kesultanan, t.t.).
- Sangat tegas dan berani mempertahankan syariat Islam, seperti menegur istana berhubung amalan berkabung melilit kain putih di kepala, menghapuskan amalan khurafat menyembah jin dan menjamu kepala kerbau, serta menegur Sultan Iskandar Shah secara langsung dalam insiden berbuka puasa (Jasbindar, 2019; Tradisi Kesultanan, t.t.).
- Mempertahankan kelas pengajian agamanya dan terselamat daripada cubaan bunuh oleh pihak komunis di Pantai Remis (Jasbindar, 2019).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai sebarang karya penulisan atau manuskrip yang dihasilkan oleh beliau.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai lokasi makam beliau.', `makam`),
  `kesultanan_berkaitan` = 'Berkhidmat kepada lima orang Sultan Perak secara berturut-turut iaitu:
1. Sultan Idris Murshidul Adzam Shah I (1887 – 1916)
2. Sultan Abdul Jalil Nasruddin Muhtaram Shah (1916 – 1918)
3. Sultan Iskandar Shah (1918 – 1938)
4. Sultan Abdul Aziz Al-Mutasim Billah Shah (1938 – 1948)
5. Sultan Yussuf Izzuddin Shah (1948 – 1963) (Jasbindar, 2019; Tradisi Kesultanan, t.t.).'
WHERE `ulama_id` = 215;

-- Perak | ulama #216 Dr. Syeikh Mohamad Idris bin Abdul Rauf Al-Marbawi, AMP
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ibu bapa beliau berasal dari keturunan orang Melayu di Kampung Lubok Merbau, Kuala Kangsar, Perak Darul Ridzuan (Syeikh Idris al-Marbawi, 2024).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada 10 Mei 1896 bersamaan 28 Dzulkaedah 1313 Hijrah di Kampung Misfallah, Makkah, Arab Saudi (Syeikh Idris al-Marbawi, 2024).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 13 Oktober 1989 di Hospital Besar Ipoh, Perak ketika berusia 93 tahun (Syeikh Idris al-Marbawi, 2024).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["- Mampu menghafal 16 juzuk al-Quran dan beberapa kitab lain di Makkah seawal usia 10 tahun.","- Belajar di Sekolah Melayu Lubok Merbau apabila pulang ke Tanah Melayu.","- Melanjutkan pengajian di pelbagai institusi pondok seperti Pondok Wan Mohammad (kini Madrasah Idrisiah) di Kuala Kangsar, Pondok Tuan Hussien Al-Masudi (Kedah), Pondok Syeikh Ahmad al-Fatani (Pulau Pinang), dan Pondok Tok Kenali (Kelantan).","- Melanjutkan pelajaran ke Universiti Al-Azhar, Mesir pada tahun 1924 dan memperoleh Ijazah ''Aliyah (Syeikh Idris al-Marbawi, 2024)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Diiktiraf sebagai penerima anugerah Tokoh Ma''al Hijrah Kebangsaan yang pertama di Malaysia pada tahun 1987.
- Menerima Ijazah Kehormat Doktor Persuratan daripada Universiti Kebangsaan Malaysia (UKM) pada 1980.
- Menubuhkan institusi pendidikan Kolej Pengajian Islam yang dinamakan Kolej Idris Al-Marbawi Al-Islami di Ipoh, Perak.
- Menjadi pendidik dan pendakwah berpengaruh yang menjelajah dan banyak memberi kesedaran Islam sepanjang hampir 60 tahun di Timur Tengah dan di Malaysia (Syeikh Idris al-Marbawi, 2024).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Kamus Al-Marbawi: Kamus Arab-Melayu terunggul dan terkenal di Nusantara yang diulang cetak lebih daripada 24 kali.
- Bahrul Mazi: Kitab syarah mendalam terhadap hadis Jami'' at-Tirmidhisetebal 22 jilid dengan lebih 5,000 muka surat dalam bahasa Melayu.
- Karya lain termasuk Tafsir Quran Al Marbawi, Tafsir Surah Yasin, Tafsir Nurul Yaqin, Tafsir Fathul Qadir, Kitab Bulughul Maram, Kitab Jami''ul Ulum, Usulul Islam, Nizamul Hayah, dan Mu''jamul Ka''inat (Syeikh Idris al-Marbawi, 2024; Tradisi Kesultanan, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Disemadikan di Tanah Perkuburan Islam Kampung Lubok Merbau, Kuala Kangsar, Perak, bersebelahan pusara isterinya, Khadijah binti Mohamad Idham (Syeikh Idris al-Marbawi, 2024).', `makam`),
  `kesultanan_berkaitan` = 'Menerima pengiktirafan Pingat Ahli Mahkota Perak (AMP) pada tahun 1988 daripada Sultan Perak ke-34, Paduka Seri Sultan Azlan Muhibbuddin Shah ibni Almarhum Yussuf Izzuddin Shahsempena hari keputeraan baginda (Syeikh Idris al-Marbawi, 2024).'
WHERE `ulama_id` = 216;

-- Perak | ulama #217 Sayid Hussain al-Faradz atau Syed Husain Al Faradz Jamalullail
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berasal dari keturunan Arab (Sayyid) dari Hadramaut, Yaman (Tradisi Kesultanan, t.t.; Jasbindar, 2017). Keturunan Sayyid ini kemudiannya mempunyai peranan besar dalam tradisi pentadbiran istana Perak dengan memegang jawatan-jawatan tinggi seperti Bendahara (Tradisi Kesultanan, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari Hadramaut, Yaman (Tradisi Kesultanan, t.t.; Jasbindar, 2017). (Tiada maklumat spesifik mengenai tarikh lahir beliau ditemui dalam sumber).', `tarikh_tempat_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Tiada maklumat spesifik mengenai latar belakang pendidikan beliau ditemui dalam sumber."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan tokoh penting yang bertanggungjawab membawa kod undang-undang dari Parsi ke negeri Perak (Tradisi Kesultanan, t.t.; Jasbindar, 2017). Kod ini menjadi sistem perundangan yang sangat bersistematik merangkumi 99 perkara (termasuk hukum jenayah, kekeluargaan, pentadbiran tanah, dan etika pemerintahan) yang digunakan secara meluas di negeri tersebut sehingga awal 1900-an (Tradisi Kesultanan, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membawa dan memperkenalkan naskhah Undang-Undang Sembilan Puluh Sembilan Perak (juga dikenali sebagai Undang-Undang 99 Perak) (Tradisi Kesultanan, t.t.; Jasbindar, 2017).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai lokasi makam beliau.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Perak. Beliau tiba di Perak pada abad ke-17 semasa era pemerintahan Sultan Mahmud Iskandar Shah, yang memerintah dari tahun 1653 hingga 1720 (Tradisi Kesultanan, t.t.). (Nota: Sebuah sumber lain mencatatkan ia dibawa pada abad ke-16, namun di bawah sultan yang sama)(Jasbindar, 2017).'
WHERE `ulama_id` = 217;

-- Perak | ulama #218 Haji Abu Bakar bin Mohammad Said bin Haji Abdul Jabbar
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau berketurunan Jawa yang berasal dari datuknya, Haji Abdul Jabbar (dari Kendal, Jawa Tengah) yang berhijrah ke Tanah Melayu dan menetap di Gunung Semanggol pada sekitar 1850-an. Bapa beliau, Mohd. Said merupakan seorang petani yang menyara keluarga melalui penanaman sawah padi (Abu Bakar al-Baqir, 2022).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1907 di Kampung Gunung Semanggol, Bagan Serai, Perak (Abu Bakar al-Baqir, 2022; Tradisi Kesultanan, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 13 Julai 1974 ketika berusia 67 tahun (Abu Bakar al-Baqir, 2022). (Sumber tidak menyatakan lokasi spesifik beliau menghembuskan nafas terakhir).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Mendapat pendidikan awal di Sekolah Melayu selama lima tahun (Abu Bakar al-Baqir, 2022).","\\u2022 Belajar agama di Madrasah ar-Rahmaniah (Gunung Semanggol) selama 6 tahun (1919-1924) (Abu Bakar al-Baqir, 2022).","\\u2022 Melanjutkan pengajian ke Madrasah Dairatul-Maarif al-Wataniah (Kepala Batas, Seberang Perai) di bawah didikan Tok Guru Haji Abdullah Pak Him selama 6 tahun (Abu Bakar al-Baqir, 2022).","\\u2022 Menyambung pelajaran ke Madrasah Idrisiah di Kuala Kangsar (1931-1933) (Abu Bakar al-Baqir, 2022; Tradisi Kesultanan, t.t.)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Pendidikan: Mengasaskan Ma''ahad al-Ehya al-Syarif (Maahad al-Ihya al-Syarif) di Gunung Semanggol pada tahun 1934 yang membawa pendekatan pembaharuan (islah) dalam pendidikan Islam (Abu Bakar al-Baqir, 2022; Tradisi Kesultanan, t.t.). Beliau juga menubuhkan Lembaga Pendidikan Rakyat (LEPIR) bagi menyamakan kurikulum sekolah agama rakyat se-Malaya (Abu Bakar al-Baqir, 2022; Tradisi Kesultanan, t.t.).
• Sosio-Ekonomi: Membentuk Majlis Tertinggi Agama Malaya (MATA) dan menubuhkan Pusat Perekonomian Melayu seMalaya (PEPERMAS) pada tahun 1947 bagi memperkasa taraf umat Islam (Abu Bakar al-Baqir, 2022).
• Politik: Mengasaskan dan memimpin parti politik Islam pertama di Tanah Melayu iaitu Hizbul Muslimin (HAMIM) pada 14 Mac 1948 yang menuntut kemerdekaan penuh daripada penjajah British (Abu Bakar al-Baqir, 2022; Tradisi Kesultanan, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai sebarang karya penulisan atau manuskrip khusus yang dihasilkan oleh beliau, memandangkan fokus utama beliau adalah dalam gerakan islah pendidikan dan sosiopolitik.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai lokasi rasmi makam beliau.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Perak. Perjuangan dan ketokohan beliau diiktiraf di mana beliau pernah dilantik menjadi Ahli Dewan Negara Perak oleh Sultan Perak (Abu Bakar al-Baqir, 2022).'
WHERE `ulama_id` = 218;

-- Perak | ulama #219 Usman Perak. (Tiada maklumat nama penuh yang lain ditemui dalam sumber
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari negeri Perak, Tanah Melayu sebelum berhijrah ke Indonesia (Tradisi Kesultanan, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari negeri Perak (Tradisi Kesultanan, t.t.). (Tiada maklumat spesifik mengenai tarikh dan daerah kelahiran beliau ditemui dalam sumber).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada awal tahun 1970-an di Jakarta, Indonesia (Tradisi Kesultanan, t.t.).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Tiada maklumat spesifik mengenai latar belakang pendidikan beliau ditemui dalam sumber."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Berhijrah ke Jakarta selepas Pilihan Raya 1955 di Indonesia dan menetap di kawasan pinggiran Jakarta Barat seperti Rawa Buaya dan Basmol (Tradisi Kesultanan, t.t.).
• Penyebaran Ilmu Falak dan Hisab: Memperkenalkan ilmu hisab untuk menentukan awal bulan Ramadan dan Aidilfitri, suatu ilmu yang dianggap sangat maju bagi masyarakat tempatan di sana pada waktu itu (Tradisi Kesultanan, t.t.).
• Kesedaran Sosioekonomi dan Politik: Bertindak sebagai seorang ulama pergerakan dengan gaya pidato (orasi) yang luar biasa mirip Presiden Soekarno. Beliau sering meniupkan dan membakar semangat umat Islam untuk bangkit memajukan diri dari segi ekonomi dan sosial (Tradisi Kesultanan, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat ditemui dalam sumber mengenai sebarang karya penulisan atau manuskrip yang dihasilkan oleh beliau.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat spesifik mengenai lokasi makam beliau ditemui dalam sumber, namun beliau dicatatkan meninggal dunia di Jakarta (Tradisi Kesultanan, t.t.).', `makam`),
  `kesultanan_berkaitan` = 'Tiada rekod spesifik dalam sumber mengenai perkaitan langsung beliau dengan mana-mana Sultan Perak, memandangkan sejarah dan legasi beliau lebih menonjol di luar negara (diaspora di Indonesia) (Tradisi Kesultanan, t.t.).'
WHERE `ulama_id` = 219;

-- Perak | sultan #230 Sultan Mudzaffar Shah I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Tanah Abang', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak dengan Beruas sebagai ibu negeri di bawah takluk Melaka', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mahmud Shah (Sultan Kampar) dan puteri Onang Kening (anak Raja Kelantan)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1549', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tun Terang', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Mansur', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Abang, Perak Tengah', `lokasi_makam`)
WHERE `sultan_id` = 230;

-- Perak | sultan #231 Sultan Mansur Shah I
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Kota Lama Kanan', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mudzaffar Shah I', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1577 (hilang ketika solat Jumaat di Masjid Kota Lama Kanan)', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak ketua Orang Asli di Kuala Kinta', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Panglima Kinta', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampung Kan Kong, Kuala Kangsar', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada makam rasmi, hanya batu peringatan', `lokasi_makam`)
WHERE `sultan_id` = 231;

-- Perak | sultan #232 Sultan Ahmad Tajuddin Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Muda', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Adinda Sultan Acheh, Sultan Alaudin Mansur Shah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1584', `tarikh_mangkat`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jalong, kemudian Geronggong', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Semat, Kuala Kangsar', `lokasi_makam`)
WHERE `sultan_id` = 232;

-- Perak | sultan #233 Sultan Tajul Ariffin
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Mangkat di Tebing', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mansur Shah I', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1594', `tarikh_mangkat`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Puteri Ajaib', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada putera', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Semat', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Semat', `lokasi_makam`)
WHERE `sultan_id` = 233;

-- Perak | sultan #234 Sultan Alauddin Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Mangkat di Darat', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Cucu kepada Sultan Ahmad Tajuddin Shah (Sultan Perak ke-3)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1603', `tarikh_mangkat`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bota', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bota Kanan (dipindahkan dari Pulau Bota)', `lokasi_makam`)
WHERE `sultan_id` = 234;

-- Perak | sultan #235 Sultan Mukaddam Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Mangkat di Acheh', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1619', `tarikh_mangkat`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Acheh', `lokasi_makam`)
WHERE `sultan_id` = 235;

-- Perak | sultan #237 Sultan Sallehuddin
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Mangkat di Kampar', `gelaran`)
WHERE `sultan_id` = 237;

-- Perak | sultan #238 Sultan Mahmud Iskandar Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Besar Aulia Allah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Mudzaffar Shah II', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1720', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menerima Syed Hussain Al-Faridz dari Arab untuk mengembangkan Islam', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Geronggong', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Geronggong, Kampung Jawa, Pulau Tiga', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Syed Hussain Al-Faridz'
WHERE `sultan_id` = 238;

-- Perak | sultan #240 Sultan Mudzaffar Shah III
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Aminullah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Yang di-Pertuan Muda Mansur Shah', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1750', `tarikh_mangkat`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Tiga', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Tiga', `lokasi_makam`)
WHERE `sultan_id` = 240;

-- Perak | sultan #241 Sultan Iskandar Dzulkarnain
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Kaharullah', `gelaran`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Sultan Muhammad Shah', `susur_galur`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menggubal Undang-undang 99, memakmurkan negeri, mengangkat beberapa pembesar', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Budak Rasul, Che Puteh Selamah', `isteri`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Indera Sakti', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pulau Indera Sakti', `lokasi_makam`)
WHERE `sultan_id` = 241;

-- Perak | sultan #247 Sultan Abdullah Muhammad Shah I
UPDATE `sultans` SET `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampung Terengganu, Teluk Intan', `lokasi_makam`)
WHERE `sultan_id` = 247;

-- Perak | sultan #250 Sultan Ismail Muabidin Riayat Shah
UPDATE `sultans` SET `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekudai', `lokasi_makam`)
WHERE `sultan_id` = 250;

-- Perak | sultan #252 Sultan Idris Murshidul’azam Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Radziahllah', `gelaran`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Sultan Iskandar Shah', `lokasi_makam`)
WHERE `sultan_id` = 252;

-- Perak | sultan #253 Sultan Abdul Jalil Karamatullah Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Radziallah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak Sultan sebelumnya (Almarhum Ayahanda beliau)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1918', `tarikh_mangkat`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merasmikan pembukaan Masjid Ubudiah di Bukit Chandan dan Masjid Ridzuaniah di Bandar Kuala Kangsar', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bukit Chandan, Kuala Kangsar', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Permakaman Di-Raja Bukit Chandan, Kuala Kangsar', `lokasi_makam`)
WHERE `sultan_id` = 253;

-- Perak | sultan #254 Sultan Iskandar Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Marhum Kadasallah', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perak', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera Almarhum Sultan Idris Murshidul ''adzam Shah', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1876 (di Kuala Keboi, Kampar, Perak)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Oktober 1938', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Central School Taiping, Bellliol College, Oxford, England', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Melantik Sheikh Muhammad Saleh sebagai Shaikul-Islam, melawat dan beri titah agama Islam kepada rakyat', `sumbangan`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Kenangan kemudian Istana Iskandariah, Bukit Chandan, Kuala Kangsar', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Permakaman Di-Raja Bukit Chandan, Kuala Kangsar', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Sheikh Muhammad Saleh (Shaikul-Islam Perak)'
WHERE `sultan_id` = 254;

-- Perak | sultan #256 Sultan Yussuff Izzuddin Shah
UPDATE `sultans` SET `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Almarhum Sultan Yussuff Izzuddin Shah', `lokasi_makam`)
WHERE `sultan_id` = 256;

-- Perak | sultan #257 Sultan Azlan Muhibbuddin Shah Al-Maghfur-Lah
UPDATE `sultans` SET `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '28 Mei 2014', `tarikh_mangkat`)
WHERE `sultan_id` = 257;

-- Perak | sultan #346 Sultan Nazrin Muizzuddin Shah ibni Almarhum Sultan Azlan Muhibbuddin S
UPDATE `sultans` SET `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '27 November 1956', `tarikh_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Oxford (PPE), Harvard (MPA, PhD)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menyokong dialog antara agama, kewangan Islam', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuanku Zara Salim', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Azlan Muzzaffar Shah, Raja Nazira Safya', `anak`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih hidup', `lokasi_makam`)
WHERE `sultan_id` = 346;

-- Perak | manuskrip #314 Risalah Iskandariah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat spesifik. (Berkemungkinan dalam koleksi waris peribadi atau arkib kerajaan negeri Perak) (Eksplorasi Intelektual, t.t.).', `lokasi_keberadaan`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh Perundangan (Eksplorasi Intelektual, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sebuah dokumen perundangan Islam abad ke-20 yang sangat penting. Ia bertindak sebagai manual dan panduan perundangan untuk para qadhi di negeri Perak pada ketika itu (Eksplorasiবদ্ধ Intelektual, t.t.).', `sinopsis`)
WHERE `id` = 314;

-- Perak | manuskrip #315 Kitab Akidah (Tanpa judul khusus, ditulis ketika pelayaran ke Tanah Ar
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat spesifik. (Eksplorasi Intelektual, t.t.).', `lokasi_keberadaan`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah (Eksplorasi Intelektual, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Naskhah yang mengandungi bimbingan dan silibus ilmu akidah yang disesuaikan untuk kefahaman pihak istana pemerintahan (Eksplorasi Intelektual, t.t.).', `sinopsis`)
WHERE `id` = 315;

-- Perlis | ulama #173 Tuan Guru Haji Adnan bin Abdullah
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuan Guru Haji Adnan Bin Abdullah al-Mandili atau lebih terkenal dengan panggilan Lebai Adnan lahir sekitar tahun 1890 di Mandailing, Sumatera Utara.
Beliau mempunyai 5 orang cahaya mata, iaitu :
1. Ustaz Khalil
2. Ghazali
3. Haji Idris
4. Ustaz Badrul Tamam
5. Johari
Sumber?', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanjung Bayan, Perlis. Beliau direkodkan aktif pada pertengahan hingga akhir abad ke-20 ("The Intellectual and Administrative Legacy", t.t.),. Nota: Tarikh lahir spesifik tidak dinyatakan dalam sumber.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak direkodkan di dalam sumber ("The Intellectual and Administrative Legacy", t.t.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan pondok dengan latar belakang keilmuan \\"Haramayn\\" (Mekah dan Madinah) (\\"The Intellectual and Administrative Legacy\\", t.t.). Guru-guru beliau di Makkah termasuk ulama tersohor seperti Shaykh Hasan Masyath, Shaykh Wan Ismail bin Wan ''Abdul Qadir al-Fathani (Pa'' Da Eil), dan Syaikh ''Ali Maliki (\\"The Intellectual and Administrative Legacy\\", t.t.)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antara ulama awal yang mengembangkan dakwah Islam di Perlis; terlibat dalam usaha penubuhan PAS di Perlis sekitar awal 1950-an bersama Haji Ismail Naim Salim dan Haji Ahmad Long; menggunakan institusi pondok sebagai pusat dakwah dan gerakan masyarakat Islam; bertanding sebagai calon PAS bagi kawasan Sanglang dalam Pilihan Raya Negeri Perlis 1955.
Sumber: https://berita.pas.org.my/2021/01/04/ensiklopedia-harian-pas-penubuhan-pas-perlis-sebagai-cawangan-pas-kelima/
Penubuhan PAS Perlis Sebagai Cawangan PAS Kelima', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Jenazahnya disemadikan di Tanah Perkuburan Islam Kampung Sungai Padang, Perlis.', `makam`),
  `kesultanan_berkaitan` = 'Berdasarkan penglibatan beliau sekitar tahun 1950-an, baginda yang memerintah Perlis ketika itu ialah Tuanku Syed Putra ibni Syed Hassan Jamalullail (1945–2000). Jika beliau lahir sebelum 1945, beliau juga berkemungkinan melalui zaman pemerintahan Tuanku Syed Alwi Jamalullail (1905–1943).
Sumber: https://www.perlislib.gov.my/web/ejurnal-perlis/146-sejarah-pemerintahan-tuanku-raja-syed-alwi-jamalulail?
Sejarah Pemerintahan Tuanku Raja Syed Alwi Jamalullail'
WHERE `ulama_id` = 173;

-- Perlis | ulama #174 Ismail bin Mahmud
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Berketurunan Arab Hadramaut
Sumber: https://journals.sagepub.com/doi/10.1177/2158244017726356?utm_source=chatgpt.com
The Historical Development of the “Sunnah” Reform Ideology in the State of Perlis, Malaysia
Hasil perkahwinan Syeikh Noor dengan isterinya Fatimah binti Hat telah dikurniakan tiga orang anak; seorang lelaki dan dua orang perempuan', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1911, di Pulau Pinang (Ahmad Yusof, 2016)
(Sumber: Ahmad Yusof Amin, 2016. Sejarah Pergerakan As-Sunnah di Perlis Dahulu dan Sekarang)', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau telah meninggal dunia pada tahun 1984 pada usia 73 tahun
Sumber: (Zakaria @ Mahmood Dawud, n.d. Jurnal Usuluddin, 1997)
Ahli Sunnah Perlis: Kelahiran dan Perkembangannya', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau mendapat pendidikan agama di Arab Saudi, Mekah dan Madinah. Beliau juga menuntut ilmu di Dar al-Hadis di Madinah dan mendalami ilmu hadis dan pengajian salaf. Pinang (Ahmad Yusof, 2016)","Sumber: Ahmad Yusof Amin, 2016. Sejarah Pergerakan As-Sunnah di Perlis Dahulu dan Sekarang","Syeikh Noor juga mempunyai kelayakan yang membolehkan beliau berkhidmat sebagai hakim Mahkamah Tinggi Mekah selama lapan tahun.","Sumber: https:\\/\\/journals.sagepub.com\\/doi\\/10.1177\\/2158244017726356?utm_source=chatgpt.com","The Historical Development of the \\u201cSunnah\\u201d Reform Ideology in the State of Perlis, Malaysia"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1- Beliau adalah pengasas Persatuan Al-Islah Negeri Perlis dan sumbangannya di dalam meningkatkan perkembangan As-Sunnah di Perlis merupakan sumbangan yang sangat besar. (Ahmad Yusof, 2016)
(Sumber: Ahmad Yusof Amin, 2016. Sejarah Pergerakan
As-Sunnah di Perlis Dahulu dan Sekarang)
2- Syeikh Noor terkenal sebagai seorang guru yang mengajar di beberapa madrasah, surau dan masjid. Beliau juga mengajar di Mata Ayer. Menurut kajian Maszlee Malik dan Hamidah Mat, beliau lebih memilih pendekatan membina murid daripada menonjolkan diri sebagai pemimpin masyarakat.
Sumber: https://journals.sagepub.com/doi/10.1177/2158244017726356?utm_source=chatgpt.com
The Historical Development of the “Sunnah” Reform Ideology in the State of Perlis, Malaysia
3- Beliau merupakan antara tokoh penting selepas generasi awal Sunnah Perlis. Selepas pemergian tokoh-tokoh terdahulu seperti Syeikh Ahmad Hashim, Wan Ahmad, Haji Ahmad. Beliau juga menjadi tempat rujukan utama masyarakat Sunnah di Perlis.
4- Beliau menjadi tokoh rujukan kepada pemimpin-pemimpin al-Islah generasi berikutnya.
5- Penghubung antara ulama Timur Tengah dengan gerakan Sunnah Perlis , penasihat tidak rasmi kepada aktivis Islah, rujukan utama dalam ilmu hadis dan tokoh yang memperkukuh identiti Ahli Sunnah di Perlis.
Sumber: https://journals.sagepub.com/doi/10.1177/2158244017726356?utm_source=chatgpt.com
The Historical Development of the “Sunnah” Reform Ideology in the State of Perlis, Malaysia', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah perkuburan Islam Kampung Mengulang, Perlis.
Sumber: https://islahperlis.blogspot.com/2009/04/perjuangan-sunnah-di-perlis.html?
Persatuan al-Islah Perlis', `makam`),
  `kesultanan_berkaitan` = 'Tuanku Syed Putra Jamalullail (Raja Perlis)
4 Disember 1945–16 April 2000
Sumber: https://islahperlis.blogspot.com/2009/04/perjuangan-sunnah-di-perlis.html?
Persatuan al-Islah Perlis'
WHERE `ulama_id` = 174;

-- Perlis | ulama #175 Syeikh Mahmud bin Haji Mohd Saman
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Nama bapa beliau ialah Haji Muhammad Saman (atau Mat Saman). Nama "Mat Saman" sangat sinonim dengan sejarah awal institusi pendidikan di Perlis, di mana beliau merupakan antara penggerak utama Jawatankuasa Perusahaan yang menubuhkan Madrasah al-Arabiyyah (kemudian menjadi Madrasah al-Alawiyyah) di Arau pada tahun 1353H/1934M. Terdapat rekod sejarah yang mengaitkan keluarga "Mat Saman" di Perlis dengan keturunan pembesar istana. Salah satu jalur keluarga yang mahsyur di Perlis bermula dengan Dato'' Setia Panglima Alang Kechik, seorang pembesar yang mentadbir Mukim Padang Pauh di bawah Raja Perlis pertama, Raja Syed Hussin Jamalullail. Salah seorang anak beliau, Panglima Mat Saman, merupakan tokoh yang memulakan tradisi ilmu (permudiman) dalam keluarga tersebut.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh lahir beliau secara tepat sukar dipastikan melalui rekod terbuka, namun beliau dipercayai lahir pada penghujung abad ke-19 atau awal abad ke-20 berdasarkan tempoh perkhidmatannya sebagai mufti pada tahun 1941 di Perlis', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tahun 1945 di Arau, Perlis', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Beliau menerima pendidikan asas agama di Perlis, berkemungkinan besar di bawah bimbingan bapanya sendiri, Haji Muhammad Saman (Mat Saman), serta tokoh-tokoh ulama tempatan pada awal abad ke-20.","Beliau merupakan antara anak watan Perlis yang berpeluang melanjutkan pengajian ke Universiti al-Azhar, Mesir. Kelulusan dari institusi ini memberikan beliau gelaran \\"al-Azhari\\" yang sering disertakan pada nama beliau sebagai pengiktirafan terhadap kepakarannya dalam ilmu Islam tradisional."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan pentadbir asas yang penting dalam pentadbiran agama Islam negeri Perlis.
Sumber: Historiographical Analysis: The Lineage Discrepancy of Syeikh Mahmud bin Haji Mohd Saman
. Sumbangan beliau dapat dibahagikan kepada dua tahap:
1- Mengikut garis masa rasmi kerajaan negeri (1941–1945):
Beliau berjaya mengekalkan kelangsungan pentadbiran Jabatan Mufti ketika era pergolakan politik yang ekstrem semasa pendudukan Jepun, di mana beliau terpaksa mengemudi pentadbiran ketika wujudnya dasar anti-reformis di bawah pemerintahan Raja Syed Hamzah.
Sumber: Institutional Continuity and Historiographical Divergence: A Critical Analysis of Syeikh Mahmud bin Haji Mohd Saman and the Perlis Muftiat
2- Mengikut garis masa akademik (1945–1970): Beliau merupakan arkitek utama pentadbiran bagi era keemasan reformis pascaperang5. Kepimpinan beliau memainkan peranan penting dalam menyepadukan doktrin "Sunnah Perlis" secara kekal ke dalam sistem perundangan dan pendidikan negeri di bawah naungan progresif Raja Syed Putra.
Sumber: Institutional Continuity and Historiographical Divergence: A Critical Analysis of Syeikh Mahmud bin Haji Mohd Saman and the Perlis Muftiat', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1) al-Khulasah al-Saniyyah Sharh Matn al-Sanusiyyah
Kitab ini merupakan sebuah huraian (syarah) kepada Matn al-Sanusiyyah (juga dikenali sebagai Umm al-Barahin), sebuah teks asas dalam ilmu tauhid aliran Ash''ari. Penulisan ini membuktikan kepakaran beliau dalam membahaskan sifat-sifat Tuhan dan asas-asas keimanan mengikut tradisi Ahli Sunnah Wal Jamaah.
Sumber: Kitab yang telah diterbitkan
Pengalihan Tulisan Jawi Kepada Rumi Oleh Ir. Dr. Mohd Rayme Bin Anang Masuri & Muhamad Rauf Bin Minhat PJK
2) Risalah-risalah Fatwa: Sebagai Mufti pertama, beliau banyak mengeluarkan panduan bertulis dan fatwa awal untuk menyelaraskan urusan ibadah dan undang-undang keluarga Islam di Perlis sebelum institusi fatwa menjadi lebih sistematik seperti hari ini.
3) Dokumentasi Silibus Madrasah: Beliau terlibat secara langsung dalam menyusun kerangka pendidikan bagi Madrasah al-Alawiyyah, yang menggabungkan elemen pengajian tradisional dari Timur Tengah dengan keperluan masyarakat tempatan', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dipercayai beliau dimakamkan di sekitar Arau, Perlis', `makam`),
  `kesultanan_berkaitan` = 'Berdasarkan tempoh perkhidmatan yang dibincangkan, beliau berkhidmat merentasi era pemerintahan Raja Syed Alwi (sebelum pendudukan Jepun), Raja Syed Hamzah (1943-1945, era pendudukan Jepun), dan Raja Syed Putra (dilantik pada hujung 1945, era pascaperang).
Sumber: Institutional Continuity and Historiographical Divergence: A Critical Analysis of Syeikh Mahmud bin Haji Mohd Saman and the Perlis Muftiat'
WHERE `ulama_id` = 175;

-- Perlis | ulama #176 Abu Bakar bin Shaari
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berketurunan Bugis. Bapanya ialah Shaari bin Musa, seorang anggota polis yang berhijrah ke Pulau Pinang. Ibunya bernama Fatimah.
Sumber:
Tafsiran Fiqh Syeikh Abu Bakar
Al-Ashaari: Satu Anjakan Paradigma, Jurnal Syariah, Nornajwa Ghazali* & Mustaffa Abdullah, 2008', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada tahun 1904 di Bayan Lepas, Pulau Pinang. Kebanyakan sumber hanya menyatakan tahun tanpa tarikh lengkap.
Sumber:
Tafsiran Fiqh Syeikh Abu Bakar
Al-Ashaari: Satu Anjakan Paradigma, Jurnal Syariah, Nornajwa Ghazali* & Mustaffa Abdullah, 2008', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meninggal dunia pada 6 Mac 1970, kira-kira jam 6.00 pagi, di rumah anaknya di Port Dickson, Negeri Sembilan.
Sumber:
Tafsiran Fiqh Syeikh Abu Bakar
Al-Ashaari: Satu Anjakan Paradigma, Jurnal Syariah, Nornajwa Ghazali* & Mustaffa Abdullah, 2008', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan awal di Sekolah Melayu Chowrasta, Pulau Pinang; kemudian Anglo Chinese School; seterusnya Madrasah al-Masyhur, Pulau Pinang berguru dengan Syed Syeikh al-Hadi, Syeikh Tahir Jalaluddin dan tokoh Kaum Muda yang lain. Pada tahun 1925 melanjutkan pengajian ke Universiti al-Azhar, Mesir, dan menamatkan pengajian sekitar 1932.","Sumber:","Tafsiran Fiqh Syeikh Abu Bakar","Al-Ashaari: Satu Anjakan Paradigma, Jurnal Syariah, Nornajwa Ghazali* & Mustaffa Abdullah, 2008"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menjadi antara pelopor gerakan Islah (Kaum Muda) di Perlis; Imam Besar Masjid Alwi; guru agama negeri; menyebarkan pendekatan kembali kepada al-Quran dan al-Sunnah; membantu membentuk pemikiran agama negeri Perlis yang kemudiannya diterapkan dalam Undang-undang Tubuh Negeri Perlis 1959; aktif dalam penulisan, dakwah dan penerbitan akhbar Saudara dan Bahtera; pernah mewakili pelajar Melayu ke Muktamar Islam di Baitulmaqdis pada tahun 1930.
Sumber: https://www.yadim.com.my/v2/sheikh-abu-bakar-al-shaari/?
Sheikh Abu Bakar al-Shaari', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antara karya beliau ialah Ibadah Rasulullah, Puasa Rasulullah, Khutbah Jumaat, Soal Jawab Agama, Sejarah Anbia'', Tafsir Juz ''Amma (Intisari Tafsir Juz ''Amma), Jawahir Bukhari, Kemerdekaan Berfikir dalam Islam, Panduan Puasa, Pergerakan Kaum Wanita Dalam Islam, dan Punca Peperangan Akal.
Sumber: https://www.yadim.com.my/v2/sheikh-abu-bakar-al-shaari/?
Sheikh Abu Bakar al-Shaari', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah perkuburan Tok Paduka, Perlis
Sumber: https://www.yadim.com.my/v2/sheikh-abu-bakar-al-shaari/?
Sheikh Abu Bakar al-Shaari', `makam`),
  `kesultanan_berkaitan` = 'Semasa hayat beliau (1904–1970), Perlis diperintah oleh: Raja Syed Alwi ibni Syed Safi Jamalullail (1905–1943), Raja Syed Putra ibni Syed Hassan Jamalullail (1945–2000). Pada zaman Raja Syed Putra, beliau memainkan peranan penting dalam perkembangan pemikiran agama negeri Perlis.
Sumber: https://www.yadim.com.my/v2/sheikh-abu-bakar-al-shaari/?
Sheikh Abu Bakar al-Shaari'
WHERE `ulama_id` = 176;

-- Perlis | ulama #177 Datuk Muhamad Arshad bin Muhamad Yunus
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Susur galur keturunan Tok Arau atau Dato'' Muhamad Arshad bin Muhamad Yunus merupakan salah satu garis nasab pembesar yang paling penting dalam sejarah pembentukan Negeri Perlis. Keturunan beliau bukan sahaja memegang jawatan penting dalam pentadbiran awal, malah menjadi sebahagian daripada leluhur bagi Wangsa Jamalullail (Keluarga Diraja Perlis) melalui hubungan perkahwinan.
Beliau merupakan orang kanan kepada Penghulu Syed Harun Jamalullail (bapa kepada Raja Perlis pertama). Dilantik menjadi Dato'' Belat Paduka Seri Perdana Menteri oleh Raja Syed Hussin Jamalullail. Inche'' Sofia (atau Wan Safiah): Anak perempuan beliau yang berkahwin dengan Raja Perlis pertama, Raja Syed Hussin Jamalullail. Hasil perkahwinan ini melahirkan Raja Syed Ahmad Jamalullail, iaitu Raja Perlis yang kedua. Oleh itu, Tok Arau adalah datuk kepada Raja Perlis kedua.
Beliau juga mempunyai empat orang anak lelaki yang turut berkhidmat sebagai pembesar negeri di bawah pemerintahan Raja Perlis
.', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara jelas namun dipercayai beliau hidup antara abad ke 18 & 19 di Perlis', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dengan jelas namun dipercayai meninggal pada pertengahan abad ke-19 di Arau, Perlis', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Pendidikan Tradisional & Agama: Seperti kebanyakan pembesar Melayu pada era itu, beliau dipercayai menerima pendidikan asas agama dan al-Quran secara tradisional, sama ada melalui sistem pondok atau bimbingan ulama di istana.","Pendidikan Pentadbiran & Adat: Sebagai orang kanan kepada Penghulu Syed Harun Jamalullail dan kemudiannya menjadi Perdana Menteri pertama, beliau dididik dalam selok-belok diplomasi, pentadbiran, dan adat istiadat Melayu secara praktikal.","Kemahiran Diplomasi (Siam & British): Beliau mempunyai kepakaran dalam urusan hubungan luar, terutamanya dengan pihak Siam (Bangkok) dan British di Pulau Pinang, yang memerlukan pemahaman mendalam tentang protokol antarabangsa waktu itu.","Peneraju Ilmu Zaman Seterusnya: Walaupun beliau sendiri tidak mempunyai rekod sekolah formal, keturunan dan perancangan beliau menjadi asas kepada pembangunan pendidikan di Arau. Sekolah Melayu pertama di Perlis dibina di Arau pada tahun 1888 dan diberikan keutamaan kepada anak-anak pembesar serta kerabat diraja."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Membina Asas Pentadbiran Negeri: Beliau memainkan peranan penting dalam merapatkan jurang antara kuasa diraja (dinasti Jamalullail yang berketurunan Arab-Hadrami) dengan legitimasi pentadbiran tempatan semasa awal kemunculan Perlis sebagai negeri berdaulat ("The State-Building of Perlis", n.d.).
2. Perikatan Diplomatik Perkahwinan: Beliau mengukuhkan kedudukan dinasti baharu melalui perkahwinan anak perempuannya dengan Raja Syed Hussein. Penyatuan ini menghasilkan waris-waris takhta Perlis, mengikat secara kekal institusi diraja dengan pentadbiran bangsawan tempatan ("The State-Building of Perlis", n.d.).
3. Ketahanan Institusi: Struktur pentadbiran awal yang dibina oleh para pembesar seperti beliau menjadi benteng pertahanan yang berjaya menghalang rancangan pihak British untuk menyerap kembali Perlis ke dalam negeri Kedah pada tahun 1909 ("The State-Building of Perlis", n.d.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sumbangan beliau terhadap "bahan penulisan" boleh dilihat dalam konteks dokumentasi sejarah dan pentadbiran awal negeri Perlis:
Surat-Menyurat Pentadbiran: Sebagai Perdana Menteri pertama, beliau bertanggungjawab menguruskan surat-menyurat rasmi antara Kerajaan Perlis dengan pihak Siam (Bangkok) dan juga Kerajaan British di Pulau Pinang. Surat-surat ini menjadi bahan rujukan penting dalam arkib sejarah negeri.
Undang-Undang Awal Negeri: Beliau terlibat secara langsung dalam menyusun struktur perundangan dan adat istiadat awal Perlis bagi membezakan pentadbiran Perlis daripada Kedah pada waktu itu.
Rekod Salasilah: Nama dan peranan beliau banyak tercatat dalam manuskrip sejarah tempatan dan rekod salasilah Wangsa Jamalullail. Beliau adalah individu yang mendokumentasikan hubungan kekeluargaan antara pembesar tempatan dan keluarga diraja.
Sejarah Lisan: Kebanyakan "bahan" mengenai beliau kini tersimpan dalam bentuk sejarah lisan yang diwarisi oleh keturunan pembesar di Perlis dan juga penduduk di Kampung Perlis, Pulau Pinang.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Tok Arau, Perlis', `makam`),
  `kesultanan_berkaitan` = 'Beliau hidup pada era Raja Syed Hussein Jamalullail, iaitu Raja Perlis yang pertama yang memerintah dari tahun 1843 hingga 1873 ("The State-Building of Perlis", n.d.). Beliau juga hidup pada zaman pemisahan geopolitik Perlis daripada Kedah pada tahun 1841 ("The State-Building of Perlis", n.d.).'
WHERE `ulama_id` = 177;

-- Perlis | sultan #347 Syed Husain Jamalullail Ibni Al-Marhum Syed Haron Jamalullail
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Perlis Pertama; Putera Indera
Sumber: Sejarah Raja-Raja Perlis Tuanku Syed Husain – Raja Perlis I / Putera Indera
https://melayu.library.uitm.edu.my/2137/?', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Di bawah pemerintahan baginda, Negeri Perlis telah dibahagikan kepada 22 mukim yang ditadbir oleh penghulu lantikan baginda. 22 mukim tersebut adalah mukim Titi Tinggi, Beseri, Chuping, Paya, Padang Siding, Abi, Padang Pauh, Ngulang, Oran, Kurong Batang, Arau, Kechor, Sena, Sungai Adam, Kurong Anai, Jejawi, Kuala Perlis, Wang Bintong, Seriab, Kayang, Utan Aji dan Sanglang.
Sumber: Salasilah Diraja
https://dymm.perlis.gov.my/index.php/info-diraja/dytm-tuanku-raja-puan-muda-perlis?id=17&view=category&utm_source', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak kepada Syed Harun Jamalullail, Penghulu Arau. Wangsa Jamalullail berasal daripada Hadramaut, Yaman dan bersambung nasab kepada Saidina Hasan bin Ali melalui Rasulullah SAW.
Salasilah Diraja
https://dymm.perlis.gov.my/index.php/info-diraja/dytm-tuanku-raja-puan-muda-perlis?id=17&view=category&utm_source', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '10 April 1805 di Arau, Kedah
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '21 November 1873 di Istana Arau, Perlis
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda dibesarkan di istana Kedah dan dididik dengan adat istiadat istana oleh bonda tirinya, Tengku Sofiah yang merupakan puteri kepada Sultan Dhiauddin Mukarram Shah II
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengasaskan Kerajaan Perlis moden; memberi nama "Indera Kayangan" kepada Perlis; menyusun sistem pembesar negeri; membentuk identiti politik Perlis yang berasingan daripada Kedah
Sejarah Raja-Raja Perlis Tuanku Syed Husain – Raja Perlis I / Putera Indera
https://melayu.library.uitm.edu.my/2137/?', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mempunyai 7 orang isteri: Che Sofiah binti Muhammad Arshad, Tengku Nur Aisyah binti Tengku Long Puteh, Inche'' Teka, Sharifah Hawa, Inche'' Fatimah, Inche'' Sarah, dan Hatijah
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dikurniakan 15 orang anak (7 putera dan 8 puteri): Syed Ahmad (Raja Perlis ke-2), Syed Alwi, Syed Harun, Syed Mustafa, Syed Ismail, Syed Zainal Abidin, Syed Bakar, Sharifah Aminah, Sharifah Fatimah, Sharifah Jahara, Sharifah Jeliha, Sharifah Zaina, Sharifah Mariam, Sharifah Maimunah, dan Sharifah Roqaiyah
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Arau, Perlis
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Arau (terletak bersebelahan dengan Masjid Lama Arau / Masjid Negeri Perlis)
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tuan Syed Abdullah al-Hadad, seorang tokoh ilmuwan yang dilantik oleh baginda sebagai Kadi Besar Perlis yang pertama
Sumber: The Sovereignty of Perlis: A Geopolitical and Dynastic Biography of Raja Syed Hussein Jamalullail'
WHERE `sultan_id` = 347;

-- Perlis | sultan #348 Raja Syed Ahmad Jamalullail
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Perlis Kedua (1873–1897)
Salasilah Diraja
https://dymm.perlis.gov.my/index.php/info-diraja/salasilah-diraja?showall=1&utm', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perlis
Pada masa pemerintahan beliau, Perlis merupakan sebuah negeri penampan bersaiz kecil yang bernaung di bawah suzerainti (ketuanan) Siam.
Sumber: Dynastic Consolidation, Sovereign Autonomy, and Borderland Diplomacy: A Comprehensive Historical Analysis of the Reign of Raja Syed Ahmad Jamalullail of Perlis (1873–1897)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda adalah putera kepada Raja Perlis yang pertama, Raja Syed Hussein Jamalullail, dan ibundanya bernama Che Sofiah binti Muhammad Arshad ("Dynastic Consolidation", n.d.)9. Baginda ialah cucu kepada Syed Harun Jamalullail (Penghulu Arau pertama) dan bersusur galur daripada keturunan Arab Hadhrami Sayyid dari titisan Ba''Alawi ("Dynastic Consolidation", n.d.; Grokipedia, n.d.)9more_horiz. Keturunan ini memelihara salasilah (nasab) yang dipercayai bersambung sehingga kepada cucunda Nabi Muhammad SAW, iaitu Husayn ibn Ali (Grokipedia, n.d.)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '3 Mei 1825 di Arau, Perlis ("Dynastic Consolidation", n.d.)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '15 Februari 1897 (14 Ramadan 1314) di Istana Arau, Perlis ("Dynastic Consolidation", n.d.)', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat mengenai pendidikan rasmi baginda di dalam sumber yang diberikan. Namun begitu, baginda sangat mementingkan pendidikan ahli keluarganya, contohnya menghantar cucunda merangkap pewaris takhtanya (Raja Syed Safi) ke Bangkok selama sepuluh tahun untuk dididik di bawah elit pentadbiran Siam ("Dynastic Consolidation", n.d.)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sumber yang diberikan tidak merekodkan sumbangan peribadi secara spesifik oleh baginda terhadap perkembangan agama Islam. Walau bagaimanapun, pemerintahan baginda yang stabil berjaya mempertahankan Perlis daripada diserap ke dalam Kedah, sekaligus melindungi kelangsungan identiti dinasti keturunan Arab-Islam (Sayyid) sebagai pemerintah di Nusantara ("Dynastic Consolidation", n.d.; Grokipedia, n.d.)', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda direkodkan mempunyai lima orang isteri, iaitu Inche'' Manis, Sharifah Jahara, Sharifah Seha binti Syed Muhammad al-Hadad, Inche'' Puteh, dan Inche'' Aishah ("Dynastic Consolidation", n.d.)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menerusi perkahwinan dengan Sharifah Seha, baginda dikurniakan seorang putera bernama Syed Alwi Jamalullail dan seorang puteri bernama Sharifah Tam ("Dynastic Consolidation", n.d.). Putera tunggal baginda (Syed Alwi) telah meninggal dunia lebih awal berikutan tragedi bot karam di Kuala Kedah pada penghujung tahun 1873 ("Dynastic Consolidation", n.d.; Wikipedia Bahasa Melayu, n.d.)1516. Kekosongan waris ini memaksa baginda melantik cucundanya, Raja Syed Safi, sebagai pewaris takhta ("Dynastic Consolidation", n.d.)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Arau ("Dynastic Consolidation", n.d)', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Arau ("Dynastic Consolidation", n.d.)', `lokasi_makam`)
WHERE `sultan_id` = 348;

-- Perlis | sultan #262 Raja Syed Safi Jamalullail
UPDATE `sultans` SET `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perlis Indera Kayangan. Pada era ini, Perlis berstatus negeri naungan (tributary state) di bawah pemerintahan dan suzerainti Kerajaan Siam ("House of Jamalullail (Perlis)", n.d.).', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda ialah putera kepada Syed Alwi ibni Syed Ahmad Jamalullail dan bondanya bernama Wan Tam binti Dato'' Wan Ismail ("Raja Syed Safi Jamalullail", n.d.). Baginda merupakan cucunda kepada Raja Perlis kedua (Raja Syed Ahmad) dan berketurunan Arab Hadhrami Sayyid dari titisan Ba''Alawi ("Dynastic Consolidation", n.d.; "House of Jamalullail (Perlis)", n.d.).', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '10 September 1862 di Kedah ("Raja Syed Safi Jamalullail", n.d.).', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '29 Disember 1904 (pada usia 42 tahun) akibat komplikasi selepas pembedahan hati. Baginda mangkat di Istana Arau, Perlis ("Raja Syed Safi Jamalullail", n.d.).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda dihantar ke Bangkok untuk mendapatkan pendidikan di bawah elit pentadbiran istana Siam selama 10 tahun, dan pernah berkhidmat sebagai Mahat Let (Budak Raja) di Istana Siam ("Dynastic Consolidation", n.d.; "Raja Syed Safi Jamalullail", n.d.). Baginda juga pernah melanjutkan pelajaran di Institut St. Xavier, Pulau Pinang ("Raja Syed Safi Jamalullail", n.d.).', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sumber tidak mencatatkan karya/sumbangan agama yang spesifik. Namun, baginda membawa kemajuan pendidikan dengan membuka sekolah pertama di Perlis iaitu Sekolah Melayu Arau, serta berjaya mempertahankan entiti Perlis sebagai sebuah negeri Melayu-Islam daripada diserap ke dalam Kesultanan Kedah ("Raja Syed Safi Jamalullail", n.d.).
Manuskrip/Karya Beliau:
Tiada maklumat mengenai manuskrip atau penulisan karya beliau direkodkan di dalam sumber yang disediakan.
Gambar-gambar Berkaitan:
Sumber yang diberikan tidak mengandungi gambar Raja Syed Safi Jamalullail. Sumber rujukan (Christmas, 1996) hanya memaparkan gambar kerabat diraja Perlis pada era selepas baginda (seperti Tuanku Syed Putra).', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda mempunyai lima orang isteri: 1. Che Wan Saadiah @ Michu (anak kepada Kelahom, Perdana Menteri Siam)2. Che Shamsiah binti Lebai Mat Amin3. Tengku Saadiah4. Sharifah Jahara5. Che'' Sofiah ("Raja Syed Safi Jamalullail"n.d.; Christmas, 1996).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Melalui perkahwinan baginda, baginda dikurniakan putera dan puteri, antaranya: Syed Alwi (Raja Perlis seterusnya), Syed Mahmud, Syed Hamzah (pernah menjadi Raja Perlis kelima semasa pendudukan Jepun), Syed Husain, Sharifah Tam, Sharifah Lebar, Sharifah Sofiah, Sharifah Hawa, Sharifah Aishah, dan Sharifah Pok ("Family tree of Perlisian monarchs", n.d.; "Raja Syed Safi Jamalullail", n.d.).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Arau. Baginda juga ada membina sebuah istana persinggahan yang dinamakan Tandiap di Kampung Paya ("Raja Syed Safi Jamalullail", n.d.).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Arau ("Raja Syed Safi Jamalullail", n.d.).', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Tiada sebarang tokoh ulama yang direkodkan di dalam sumber sezaman dengan pemerintahan baginda.'
WHERE `sultan_id` = 262;

-- Perlis | sultan #263 Syed Alwi Jamalullail
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Duli Yang Maha Mulia Tuanku Raja Perlis Ke-4', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perlis. Pada awal pemerintahan baginda, Perlis masih berada di bawah naungan Siam sehingga Perjanjian Bangkok 1909. Selepas 1909, Perlis menjadi negeri naungan British di bawah Negeri-negeri Melayu Tidak Bersekutu (Perpustakaan Awam Perlis, n.d.). (Perlis Library)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Ayahanda:
Tuanku Syed Saffi (Safi) Jamalullail, Raja Perlis Ke-3 (Perpustakaan Awam Perlis, n.d.). (Perlis Library)
Bonda:
Wan Saadiah, berketurunan Siam dari Istana Bangkok yang memeluk Islam (Perpustakaan Awam Perlis, n.d.). (Perlis Library)
Susur galur:
Keturunan Wangsa Jamalullail yang memerintah Perlis sejak pemerintahan Raja Syed Hussein Jamalullail. Baginda ialah putera kepada Raja Syed Saffi Jamalullail dan ayahanda saudara kepada Raja Syed Putra Jamalullail. (Perlis Library)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dilahirkan pada 12 Jamadilawal 1298H (April 1881) di Arau, Perlis (Perpustakaan Awam Perlis, n.d.). (Perlis Library)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mangkat pada 2 Februari 1943 di Arau, Perlis ketika pendudukan Jepun (Perpustakaan Awam Perlis, n.d.). (Perlis Library)', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mendapat pendidikan awal di St. Xavier Institution, Pulau Pinang, antara institusi moden terkemuka ketika itu (Perpustakaan Awam Perlis, n.d.). (Perlis Library)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1. Menubuhkan Majlis Agama Islam Perlis (MAIPs) pada tahun 1920, institusi agama tertua di Perlis (MAIPs, n.d.). 2. Memperkenankan pembinaan Masjid Alwi, yang menjadi masjid utama negeri. 3. Mengukuhkan pentadbiran agama Islam melalui institusi rasmi negeri. 4. Menyokong perkembangan pendidikan agama dan pentadbiran syariah negeri. (Laman Web Rasmi MAIPs)
Sumbangan kepada negeri:
• Menubuhkan Majlis Mesyuarat Kerajaan Negeri. • Memodenkan sistem pentadbiran negeri. • Membina Istana Arau sebagai istana rasmi. • Membina Bangunan Jam Besar Arau. • Mengembangkan kesenian tradisional Melayu seperti Hadrah, Beduan, Awang Batil, Makyong, Dike dan Bangsawan. • Memimpin negeri melalui peralihan kuasa daripada Siam kepada British selepas Perjanjian Bangkok 1909. (DYMM Raja Perlis Official Portal)
Manuskrip atau karya:
Tiada manuskrip atau karya penulisan yang diketahui dihasilkan oleh baginda. Kebanyakan sumbangan baginda adalah dalam bentuk dasar pentadbiran, pembangunan institusi dan pembangunan negeri. (Perlis Library)', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antara permaisuri yang sering direkodkan ialah Tengku Budriah binti Tengku Ismail? Tidak tepat. Sumber primer yang boleh dipercayai tidak memberikan senarai lengkap isteri Tuanku Syed Alwi. Oleh itu maklumat ini tidak dapat dipastikan tanpa merujuk Arkib Negara atau salasilah rasmi keluarga diraja.', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Baginda tidak mempunyai putera yang menjadi pewaris takhta. Oleh sebab itu, selepas kemangkatan putera saudaranya Syed Hassan (1935), baginda memperkenankan pelantikan cucu saudaranya Tuanku Syed Putra Jamalullail sebagai bakal Raja Perlis. (Perlis Library)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Arau, Arau, Perlis. Pembinaannya bermula sekitar tahun 1905 atas titah baginda dan kekal menjadi istana rasmi Raja Perlis sehingga hari ini. (Laman Web Rasmi Yayasan Islam Perlis)', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Makam Diraja Arau, Arau, Perlis. Baginda dimakamkan bersama kerabat diraja Perlis yang lain. (Perlis Library)', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Antara tokoh agama yang hidup sezaman termasuk: Tuan Haji Muhammad bin Haji Abdul Latif (Kadi Besar Perlis), Syeikh Mahmud bin Haji Mohd Saman, Tuan Haji Abu Bakar al-Shaari, Datuk Muhamad Arshad bin Muhamad Yunus, dan beberapa ulama Kaum Muda yang aktif di Perlis pada awal abad ke-20. Sebahagian mereka berkhidmat semasa penghujung pemerintahan baginda.'
WHERE `sultan_id` = 263;

-- Perlis | sultan #264 Tuanku Syed Putra Jamalullail
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Perlis Ke-7; Yang di-Pertuan Agong Ke-12 (13 Disember 2001 – 12 Disember 2006). (Laman Web Rasmi MAIPs)', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Negeri Perlis. Sebagai Yang di-Pertuan Agong Ke-12, baginda juga menjadi Ketua Utama Negara Malaysia dari tahun 2001 hingga 2006. (Laman Web Rasmi MAIPs)', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anakanda kedua kepada Almarhum Tuanku Syed Putra Jamalullail (Raja Perlis Ke-6) dan Almarhumah Tuanku Tengku Budriah binti Almarhum Tengku Ismail. Dari sebelah ayahanda, baginda berasal daripada Wangsa Jamalullail yang mempunyai salasilah keturunan Sayyid sehingga kepada Nabi Muhammad SAW. Dari sebelah bonda, baginda mempunyai darah keturunan Kesultanan Patani. (Laman Web Rasmi MAIPs)', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '17 Mei 1943, Arau, Perlis. (Laman Web Rasmi MAIPs)', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Masih hidup (sehingga Julai 2026).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mendapat pendidikan awal di Perlis sebelum melanjutkan pelajaran di Wellesley Primary School dan Penang Free School. Baginda juga menerima latihan ketenteraan di Royal Military Academy Sandhurst, United Kingdom, serta latihan ketenteraan lanjutan dalam Tentera Darat Malaysia. (Laman Web Rasmi MAIPs)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '(i) Menjadi Yang Dipertua MAIPs (1986–2001) sebelum menaiki takhta. (ii) Memperkukuh pentadbiran MAIPs dan pengurusan zakat, wakaf serta baitulmal. (iii) Menegaskan pegangan Ahl al-Sunnah wa al-Jama''ah sebagai dasar pentadbiran agama Islam di Perlis. (iv) Menggalakkan program dakwah, pendidikan Islam, pembinaan masjid serta kebajikan umat Islam. (Laman Web Rasmi MAIPs)
Sumbangan kepada negeri dan negara:
Memodenkan pentadbiran negeri, memperkukuh institusi diraja, memajukan pendidikan dan kebajikan rakyat. Semasa menjadi Yang di-Pertuan Agong Ke-12, baginda memainkan peranan penting dalam memperkukuh institusi Raja Berperlembagaan dan perpaduan negara. (Laman Web Rasmi MAIPs)
Manuskrip atau karya:
Tiada manuskrip, kitab atau karya ilmiah yang diketahui ditulis oleh baginda. Sumbangan baginda lebih tertumpu kepada kepimpinan institusi diraja, pentadbiran Islam dan pembangunan negeri. (Laman Web Rasmi MAIPs)', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'DYMM Tuanku Tengku Fauziah binti Almarhum Tengku Abdul Rashid, Raja Perempuan Perlis. (Laman Web Rasmi MAIPs)', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Antaranya: DYTM Tuanku Syed Faizuddin Putra Jamalullail (Raja Muda Perlis), Syed Atif, Syed Firdaus dan beberapa putera-puteri lain. (Laman Web Rasmi MAIPs)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Istana Arau – Istana rasmi Raja Perlis dan tempat bersemayam baginda.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak berkenaan, kerana baginda masih hidup.', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Antara tokoh agama yang sezaman dengan baginda ialah Dr. Mohd Asri Zainul Abidin, Sheikh Ahmad Mohd Hashim, Abdul Hamid Othman dan Prof. Madya Dr. Mohd Radzi Othman.'
WHERE `sultan_id` = 264;

-- Perlis | manuskrip #317 Kitab Intisari Taksir Juzuk Amma
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber sedia ada.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber sedia ada.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber sedia ada.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tafsir Al-Quran / Pemikiran Islam (Diandaikan berdasarkan penggunaan istilah "Taksir Juzuk Amma" yang merujuk kepada Tafsir Al-Quran) (Sejarah Islam Pahang, 2017).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada sinopsis terperinci yang direkodkan, namun secara umumnya buku-buku karangan beliau pada waktu tersebut memfokuskan kepada penjelasan mengenai kefahaman serta perjuangan aliran Kaum Muda (Sejarah Islam Pahang, 2017).', `sinopsis`)
WHERE `id` = 317;

-- Perlis | manuskrip #318 Sejarah Al-Anbiya
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber sedia ada.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus dalam sumber sedia ada.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan / Tidak berkenaan.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sejarah Islam / Biografi Sejarah ("The History and Intellectual Legacy", t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada sinopsis terperinci untuk buku ini di dalam sumber. Namun secara umumnya, buku ini merupakan salah satu daripada karya beliau yang ditulis bertujuan untuk menjelaskan perjuangan dan fahaman aliran Kaum Muda (golongan reformis) agar masyarakat kembali kepada ajaran al-Quran dan Sunnah (Sejarah Islam Pahang, 2017).', `sinopsis`)
WHERE `id` = 318;

-- Perlis | manuskrip #319 Pedoman Ibadat Rasulullah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber sedia ada.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus di dalam sumber sedia ada.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan / Tidak berkenaan (karya ini merupakan buku yang diterbitkan, bukan manuskrip bersalin).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqah / Amalan Ibadah (The History and Intellectual Legacy, t.t.).', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada sinopsis terperinci untuk naskhah ini di dalam sumber. Namun secara umumnya, buku ini merupakan antara siri penulisan beliau yang dikarang khusus untuk menjelaskan perjuangan dan fahaman aliran Kaum Muda. Ia memfokuskan kepada panduan amalan ibadah harian agar selari dengan Sunnah, di samping mendidik masyarakat menolak taklid buta dan unsur bidaah (Sejarah Islam Pahang, 2017; The History and Intellectual Legacy, t.t.).', `sinopsis`)
WHERE `id` = 319;

-- Melaka | ulama #246 Makhdum
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari wilayah Hijaz, Tanah Arab (berkemungkinan dari Mekah atau Madinah). Beliau juga merupakan datuk kepada Kadi pertama Kesultanan Melaka, iaitu Kadi Maulana Yusuf (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh lahir tidak dicatatkan di dalam sumber, namun tempat asalnya dicatatkan sebagai wilayah Hijaz, kemungkinan Mekah atau Madinah (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Latar belakang pendidikan khusus tidak diperincikan di dalam sumber, tetapi beliau diiktiraf sebagai tokoh ilmuan dan cendekiawan Islam (Abu Talib Ahmad, 2021)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Berjasa besar dalam mengislamkan pengasas Kesultanan Melaka iaitu Parameswara (Sultan Iskandar Shah), golongan pembesar, dan rakyat jelata.- Berkhidmat sebagai guru peribadi Sultan Melaka selama lapan tahun.- Memperkenalkan Islam di Melaka yang seterusnya membawa kepada kemasukan lebih ramai para ulama.- Terlibat dalam penggubalan dan penulisan undang-undang yang menggabungkan unsur Islam (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Terlibat dalam penulisan manuskrip teks perundangan Undang-Undang Melaka (juga dirujuk sebagai Hukum Kanun Melaka) (Abu Talib Ahmad, 2021; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Melaka (secara khusus pada era pemerintahan Parameswara / Sultan Iskandar Shah) (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).'
WHERE `ulama_id` = 246;

-- Melaka | ulama #247 Ulama Tasawuf dan Guru Sufi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal dari Mekah, Tanah Arab. Sumber tidak menyatakan salasilah keluarga yang terperinci, tetapi mencatatkan bahawa beliau adalah anak murid (pengikut) kepada seorang guru Sufi dari Mekah yang bernama Maulana Abu Ishak (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh lahir tidak dicatatkan di dalam sumber, namun tempat asalnya secara jelas dirujuk sebagai Mekah (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat bimbingan agama dan tasawuf daripada gurunya di Mekah, iaitu Maulana Abu Ishak (Hasanuddin Yusof, 2020)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '- Berhijrah ke Melaka atas arahan gurunya dan berjaya mengembangkan ajaran tasawuf di sana.- Mengadakan dan menganjurkan majlis pengajian serta perbahasan agama di istana Melaka.- Menjadi guru kerohanian dan agama kepada Sultan Melaka serta golongan pembesar negeri.- Terlibat dalam penulisan dan penggubalan naskhah Undang-Undang Melaka (Hukum Kanun Melaka) yang menggabungkan unsur Islam (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada naskhah peribadi yang secara khusus dicatatkan sebagai karangan beliau, namun beliau merupakan individu yang bertanggungjawab membawa dan menyebarkan kitab tasawuf Duri''l-Manzum (الدر المنظوم / Darul Manzum) ke Melaka. Beliau juga merupakan antara ulama/cendekiawan yang bersama-sama menyumbang kepada penulisan manuskrip Undang-Undang Melaka (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Melaka (Era pemerintahan Sultan Mansur Syah) (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).'
WHERE `ulama_id` = 247;

-- Melaka | ulama #222 Maulana Sardar Jahan (juga direkodkan sebagai Maulana Sadar Jahan atau
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan seorang ulama yang berasal dari wilayah Hijaz, Tanah Arab (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh dan tempat lahir yang spesifik tidak dicatatkan di dalam sumber, namun tempat asalnya secara jelas dirujuk sebagai wilayah Hijaz (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Latar belakang pendidikan khusus (seperti nama guru dan institusi) tidak diperincikan di dalam sumber, namun beliau diiktiraf mempunyai tahap \\"kealiman\\" yang sangat tinggi dalam ilmu agama Islam (Hasanuddin Yusof, 2020)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Berkhidmat sebagai guru agama utama kepada Sultan Mahmud Syah serta kerabat diraja Melaka.
• Berperanan sebagai ulama yang pragmatik; selain mendidik, beliau terlibat secara langsung dan ketara di medan peperangan menentang pencerobohan armada Portugis di Melaka pada tahun 1511 (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau disenaraikan sebagai salah seorang tokoh cendekiawan Islam (bersama ulama lain) yang menyumbang dan terlibat secara langsung dalam penulisan manuskrip teks perundangan Undang-Undang Melaka (Abu Talib Ahmad, 2021).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Melaka (berkhidmat secara khusus pada era pemerintahan Sultan Mahmud Syah) (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).'
WHERE `ulama_id` = 222;

-- Melaka | ulama #223 Maulana Jalaluddin
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Asal usul keturunan beliau tidak dinyatakan di dalam sumber yang ada (Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber yang diberikan.', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber yang diberikan.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Latar belakang pendidikan khusus institusi atau guru beliau tidak diperincikan di dalam sumber, namun beliau diiktiraf sebagai seorang ulama dan cendekiawan Islam (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Berfungsi bukan sahaja sebagai penasihat agama, bahkan sebagai penasihat politik yang menjadi penyelamat kestabilan politik kerajaan (Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).
• Menyelamatkan Raja Kasim (Sultan Muzaffar Syah) daripada terus terbuang dari istana akibat pengaruh dan muslihat Raja Rokan (Hasanuddin Yusof, 2020).
• Beliau menasihati serta membantu Raja Kasim dalam usaha merampas kembali kuasa dan memulihkan takhta Kesultanan Melaka daripada Sultan Abu Syahid yang pada ketika itu dipengaruhi oleh Raja Rokan (Azmi Arifin, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).
• Terlibat dalam politik pada peringkat tinggi bagi memastikan pentadbiran negara pada waktu itu selaras dengan nilai-nilai Islam (Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan antara cendekiawan Islam yang menyumbang kepakaran dan bernaung di bawah pemerintah awal Melaka untuk menulis dan menggubal manuskrip perundangan Undang-Undang Melaka (Abu Talib Ahmad, 2021).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan di dalam sumber yang diberikan.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Melaka (Paling ketara berkhidmat pada era pemerintahan dan menyokong Raja Kasim / Sultan Muzaffar Syah) (Azmi Arifin, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).'
WHERE `ulama_id` = 223;

-- Melaka | ulama #224 Kadi Maulana Yusuf, juga dirujuk sebagai Qadi Yusof
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau merupakan cucu kepada Sayyid Abdul Aziz (tokoh pendakwah dari Hijaz yang telah mengislamkan pengasas Melaka, Parameswara). Beliau juga adalah bapa kepada Kadi Munawwar yang menggantikannya kelak (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tarikh lahirnya tidak dicatatkan di dalam sumber, namun tempat asal beliau secara khusus direkodkan sebagai Melaka (Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan. Namun, beliau dicatatkan telah mengundurkan diri daripada jawatan kadi (pencen) sebelum jawatan tersebut diambil alih oleh anaknya (Hasanuddin Yusof, 2020).', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Maklumat guru atau institusi pendidikan rasminya tidak diperincikan, namun beliau sangat dihormati kerana keilmuan dan autoriti agamanya yang tinggi sehinggakan Sultan Melaka sanggup berjalan kaki ke rumahnya semata-mata untuk menuntut ilmu (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.)."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Menjawat kedudukan agama tertinggi sebagai Kadi pertama Kesultanan Melaka.
• Berperanan besar dalam menguruskan sistem perundangan negara yang berteraskan syariat Islam.
• Bertindak sebagai guru kepada Sultan Melaka serta masyarakat umum.
• Membantu menjadikan Melaka sebagai sebuah pusat pendidikan dan pengembangan ilmu yang berteraskan tradisi Islam di Nusantara (Abu Talib Ahmad, 2021; Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Beliau telah menyumbang kepakaran perundangannya dan terlibat secara langsung dalam penggubalan serta penulisan manuskrip Undang-Undang Melaka (Hukum Kanun Melaka) dan Undang-Undang Laut Melaka (Abu Talib Ahmad, 2021; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan dalam sumber yang diberikan.', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Melayu Melaka (Berkhidmat secara ketara pada era pemerintahan Sultan Mansur Syah) (Hasanuddin Yusof, 2020; Sejarah dan Tradisi Intelektual Ulama Melaka, t.t.).'
WHERE `ulama_id` = 224;

-- Melaka | sultan #216 Parameswara / Sultan Iskandar Shah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Iskandar Shah.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Membina dan membuka asas negeri Melaka di sekitar pesisir pantai.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera raja dari Palembang, berketurunan Sri Maharaja Sang Utama Parameswara Batara Sri Tri Buana (Sang Nila Utama), dan merupakan putera kepada Paduka Seri Rana Wira Kerma.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1424M (Atau 1281 Masihi mengikut versi lama).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memeluk Islam sekitar tahun 1414, yang telah menjadi titik tolak pengembangan awal agama Islam serta penyerapan etika dan nilai Islam di negeri Melaka.', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Puteri Pasai (anakanda Sultan Zainal Abidin dari Samudera-Pasai).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Megat Iskandar Shah (atau dikenali sebagai Sultan Megat / Sultan Muhammad Shah).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bertam dan di muara Sungai Melaka.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan secara spesifik di dalam sumber.', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Sayyid Abdul Aziz dan Sultan Zainal Abidin dari Pasai.'
WHERE `sultan_id` = 216;

-- Melaka | sultan #217 Sultan Muzaffar Syah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Muzaffar Syah.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meluaskan penguasaan di Semenanjung Tanah Melayu dan pantai timur Sumatera seperti Kampar, Inderagiri, Dinding, Selangor, Muar, Singapura, dan Bentan.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Sultan Muhammad Syah (Raja Tengah) dengan isteri baginda, Tun Ratna Wati binti Mani Purindan.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1459M (Sumber lain mencatatkan 1458M atau 1378M).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Menerima sistem pendidikan di dalam istana, termasuklah ilmu pertahanan dan agama.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mengisytiharkan Islam secara rasmi sebagai agama negeri. Memastikan keadilan perundangan Islam dilaksanakan terhadap rakyat. Turut mengeluarkan mata wang pitis timah terawal yang mempamerkan ciri perundangan Islam dengan ukiran "Muzaffar Syah al-Sultan" dan gelaran "Nasir al-Dunia wa''l Din" (Penyelamat dunia dan agama Islam).', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tun Kudu (yang kemudiannya diceraikan dan dikahwinkan dengan Tun Ali demi penyelesaian konflik politik).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Raja Abdul (Sultan Mansur Syah).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bukit Melaka (juga dikenali kemudiannya sebagai Bukit St. Paul).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan secara spesifik di dalam sumber.', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Maulana Jalaluddin dan Sayyidi Arab.'
WHERE `sultan_id` = 217;

-- Melaka | sultan #218 Sultan Mansur Syah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Mansur Syah.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meluaskan kuasa hingga menjadikan Kedah, Pahang, Johor, Jambi, Siak, dan Inderagiri sebagai wilayah taklukan atau negeri naungan.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Sultan Muzaffar Syah.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1477 Masihi (Atau 1449 Masihi).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mendapat pendidikan istana; baginda meminati dan menganjurkan perbahasan kitab Duri''l-Manzum.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memperkasakan Melaka sebagai pusat intelektual dengan menganjurkan majlis pengajian agama di istana. Mewasiatkan pesanan keadilan yang disandarkan kepada ayat al-Quran dan hadis kepada puteranya. Mengeluarkan mata wang bersyiar Islam yang tertulis namanya "Mansur Syah Ibnu Muzaffar Syah al-Adil".', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Puteri Hang Li Po dan Raden Galuh Cendera Kirana (Puteri Betara Majapahit).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Alauddin Riayat Syah (Raja Radin), Raden Kelang, Raja Mahadewi, dan Raja Bakal.', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berpusat di Bukit Melaka (Replika berskala kecil kini ada di Bandar Hilir).', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan secara spesifik di dalam sumber.', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Maulana Abu Bakar, Syeikh Ahmad Majnun, Kadi Maulana Yusuf, dan Kadi Munawwar.'
WHERE `sultan_id` = 218;

-- Melaka | sultan #219 Sultan Alauddin Riayat Syah
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Alauddin Riayat Syah. Baginda juga dikenali sebagai Wali Allah di batu nisannya.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mempertahankan wilayah yang diwarisinya seperti menjaga Kampar dan pengaruh Melaka yang lain.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Sultan Mansur Syah.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekitar tahun 1462 (berdasarkan rekod baginda menaiki takhta pada usia 15 tahun pada 1477).', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1488 Masihi (akibat diracun mati di Pagoh) (Atau 1481 Masihi).', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Amat mahir mendalami ilmu-ilmu agama.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Memerintah dengan adil, tegas, dan soleh. Sering menyampaikan kuliah-kuliah agama kepada kaum kerabat serta raja naungannya. Baginda sering menyamar pada waktu malam demi menjaga keselamatan rakyat. Menasihati puteranya dengan wasiat berteraskan pesanan junjungan Nabi SAW tentang amanah pemimpin. Menghasilkan mata wang syiling yang unik bergaya monogram geometri yang terukir "al-Sultan al-Adil".', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinamakan secara spesifik di dalam sumber.', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Mahmud Syah (Raja Mahmud / Raja Mamat).', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Bukit Melaka / Kota Melaka.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Di Pagoh. Makamnya tertera inskripsi memujinya sebagai "Wali Allah yang terpilih".', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Kehadiran pelbagai ulama dan kadi istana.'
WHERE `sultan_id` = 219;

-- Melaka | sultan #352 Raja Mahmud / Raja Mamat.
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Mahmud Syah. Bergelar Marhum Kampar selepas kemangkatannya.', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Melebarkan perluasan kuasa menawan negeri seperti Kelantan, Patani, dan Kedah.', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Putera kepada Sultan Alauddin Riayat Syah.', `susur_galur`),
  `tarikh_lahir` = IF(`tarikh_lahir` IS NULL OR TRIM(`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dicatatkan di dalam sumber.', `tarikh_lahir`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1528 Masihi di Kampar, Sumatera.', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dididik semasa kecil oleh bapa saudaranya Bendahara Tun Muzahir. Sangat meminati ilmu agama dan merendah diri dengan berjalan kaki menuntut maklumat daripada Kadi Maulana Yusuf.', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Meneruskan tradisi pencetakan mata wang timah bercirikan Islam yang memaparkan perkataan "al-Sultan Mahmud" dan gelaran "al-Sultan al-Adil". Sangat menghormati golongan ahli agama dan ulama. Walaupun kontroversi peribadi wujud, baginda merupakan seorang pemimpin yang sanggup menghukum pesalah pengkhianat (demi menyucikan masalah rasuah dan penderhakaan dalam politik negaranya) sebelum menentang kebangkitan Portugis.', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tun Fatimah (Puteri Bendahara Tun Muzahir), Onang Kening (Puteri diraja Kelantan), dan Tun Iram Sendari (gundik).', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Ahmad Syah, Sultan Alauddin Riayat Syah II / Raja Ali (Sultan Johor Pertama), Sultan Muzaffar Syah I / Raja Muzaffar (Sultan Perak Pertama), Raja Puteh, dan Raja Khadijah.', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berpusat asalnya di Bukit Melaka / Kota Melaka. Selepas kejatuhan Melaka, pusat pemerintahan berpindah-randah dan berpusat di Pagoh, Bentan (Kopak / Kota Kara), dan Kampar.', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampar, Sumatera.', `lokasi_makam`),
  `ulama_sezaman_teks` = 'Maulana Sadar Jahan, Syeikh Ismail (Sultanul Arifin), Syeikh Jailani Mendik Masab (Datuk Machap), dan Kadi Maulana Yusuf.'
WHERE `sultan_id` = 352;

-- Melaka | manuskrip #320 Hidayatur Rahman
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus di dalam sumber.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diselesaikan pada hari Isnin, 15 Jamadilawal 1318 H / 1900 M.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak buat kali ketiga pada akhir Syawal 1348 H oleh Mathba''ah al-Lathifiyah al-Malakawiyah, Melaka.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab ini membicarakan tentang akidah rukun iman menurut mazhab Ahlus Sunnah wal Jamaah dan akidah Asy''ari.', `sinopsis`)
WHERE `id` = 320;

-- Melaka | manuskrip #321 Tazkiratus Sunnatil Basyar bi Ahkami Itsna Asyar (Rangkapan)
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus di dalam sumber.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diselesaikan pada malam Sabtu, 13 Rabiulakhir 1343 H / 1924 M.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak pada 25 Jamadilakhir 1344 H oleh Mathbaah Al-Ahmadiah, Singapura.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh (Khilafiyah)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kitab ini membicarakan beberapa masalah dan pelbagai disiplin ilmu Islam, terutamanya pertikaian pendapat (khilafiyah) perundangan fiqah dengan merujuk pelbagai kitab Jawi dan Arab.', `sinopsis`)
WHERE `id` = 321;

-- Melaka | manuskrip #322 Risalah Buat Sementara Yang Sebenarnya Kelak Ketara
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus di dalam sumber.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diselesaikan pada hari Jumaat, 23 Jamadilawal 1354 H / 26 Ogos 1935 M.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diterbitkan tanpa tarikh cetakan oleh Lathifiyah Press, Singapura.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqh (Khilafiyah)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sebuah risalah agama yang membicarakan perkara khilafiyah bagi melanjutkan dan memperkukuh sebuah karya tulisan Syeikh Abdul Muhaimin bin Abdul Aziz al-Lasami.', `sinopsis`)
WHERE `id` = 322;

-- Melaka | manuskrip #323 Tafsir Juzuk ʿAmma yatasā'alūn dan Tafsīr al-Fātihah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Edisi terawal karya beliau sebahagian besarnya tersimpan di Perpustakaan Za''ba, Universiti Malaya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya asal Tafsīr al-Fātihah dikarang pada 1901.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dicetak pada tahun 1927 (Juzuk Amma) dan 1928 (Al-Fatihah) oleh Jelutong Press.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tafsir Al-Quran', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Merupakan naskhah terjemahan ke dalam bahasa Melayu berserta ulasan bagi Surah An-Naba'' dan Surah al-Fatihah, berdasarkan ulasan tulisan tokoh reformis Mesir, Muhammad Abduh.', `sinopsis`)
WHERE `id` = 323;

-- Melaka | manuskrip #324 Ugama Islam dan 'Akal
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Edisi terawal sebahagian besarnya tersimpan di Perpustakaan Za''ba, Universiti Malaya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Mula diterbitkan pada tahun 1931 oleh Jelutong Press (versi rumi dicetak pada 1960).', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah / Falsafah Teologi', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Buku ini menekankan keserasian agama Islam dengan akal serta nilai-nilai moden, di samping mengupas peranan akal manusia yang sangat penting dalam memahami ajaran serta ritual Islam.', `sinopsis`)
WHERE `id` = 324;

-- Melaka | manuskrip #325 Kitab 'Alam Perempuan
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Edisi terawal sebahagian besarnya tersimpan di Perpustakaan Za''ba, Universiti Malaya.', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dihimpunkan daripada artikel-artikel bersiri di dalam ruangan "Alam Perempuan" di jurnal al-Ikhwan tulisan beliau.', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Diterbitkan pada tahun 1930 oleh Jelutong Press.', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Perundangan Keluarga Islam / Hak Wanita', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Karya yang diadaptasi ini memperjuangkan emansipasi dan hak-hak wanita, membincangkan pendidikan dan pembebasan wanita dari perspektif kemajuan Islam.', `sinopsis`)
WHERE `id` = 325;

-- Sabah | ulama #129 Tuan Guru Imam Haji Muhammad Suhaili
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tuan Guru Haji Muhammad Suhaili Bin Haji Yaakub Bin Haji Ali', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1918, Kampung Sungai Biawak, Muara, Brunei Darussalam', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1985, Brunei Darussalam', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Mendapat pendidikan lengkap daripada ayahnya, Tuan Guru Haji Yaakub Bin Haji Ali, seorang ulama besar yang berasal dari Kampung Chetok, Kelantan.","\\u2022 Datuknya ialah murid kepada Syeikh Wan Ali Kutan al-Kalantani, Tuan Tabal, dan Syeikh Abdul Mutalib bin Isa al-Kalantani."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Dilantik sebagai Imam Daerah Putatan pada usia 16 tahun (1923).
• Menjadi Imam Jesselton pada tahun 1940 menggantikan ayahnya yang uzur.
• Mengasas persatuan Islam Khairat Jumaat Muslimin (1947).
• Dilantik sebagai Qadhi Daerah Belait di Brunei pada tahun 1950.
• Aktif dalam dakwah Islamiah di Sabah, Brunei, dan Labuan.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Risalatut Tauhid (1958) dan Risalatus Shalah (1961)', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Brunei Darussalam (lokasi tepat tiada maklumat)', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Brunei Darussalam'
WHERE `ulama_id` = 129;

-- Sabah | ulama #280 Tuan Guru Lebai Said al-Sabahi
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dungur (Muhammad Said) → Abdullah @ Galabi → Sadangka → Kunjungan', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '26 Januari 1898, Kampung Pinapak, Pitas, Sabah', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '12 Februari 1968 (12 Zulkaedah 1387H), Kampung Pinggan-Pinggan, Pitas, Sabah', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 1921\\u20131922: Sharif Muhammad (Kampung Pinggan-Pinggan, Pitas, Sabah)","\\u2022 1922\\u20131923: Imam Gusti Pulau Sulu (Kampung Tanjung Batu, Tandek, Sabah)","\\u2022 1923\\u20131925: Syeikh Haji Muhammad Zaini al-Palembangi (Bandau, Kota Marudu, Sabah)","\\u2022 1925\\u20131927: Seorang Ulama Palembang (nama tidak pasti)","\\u2022 1927: Seorang Ulama Aceh (nama tidak pasti)","\\u2022 1925\\u20131927: Seorang Ulama Patani (nama tidak pasti)","\\u2022 1927\\u20131933: Tuan Guru Haji Syafie (Pondok Changloon, Kedah)"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Menjadi pendakwah Islam di Pitas dan kawasan sekitarnya selepas menuntut ilmu selama 15 tahun.
• Mengislamkan ramai masyarakat Dusun Kimarangang-Sonsogon,
• Dikenali sebagai ulama yang mempunyai karamah tersendiri.', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Orang Islam, Kampung Pinggan-Pinggan, Pitas, Sabah', `makam`)
WHERE `ulama_id` = 280;

-- Sabah | ulama #281 Datuk Haji Ismail Abbas
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1931, Kampung Permatang Tok Gelam, Kepala Batas, Pulau Pinang', `tarikh_tempat_lahir`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Sekolah Rendah Atap Permatang Tok Jaya","\\u2022 Madrasah Al-Falah","\\u2022 Darul Ulum Mekah (1951-1955)","\\u2022 Universiti Madinah (1961-1970) dalam bidang Syariah"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Guru agama dan mufti di Sabah selama bertahun-tahun.
• Pembimbing jemaah haji dan umrah.
• Pengajar agama.
• Pendakwah.
• Pengurusan hal ehwal agama di Sabah.
• Menguruskan tanah wakaf untuk masjid dan pusat pendidikan Islam.
• Menjadi rujukan umat Islam di Sabah.
• Memberi panduan agama secara praktikal.', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Kuburan Likas', `makam`)
WHERE `ulama_id` = 281;

-- Sabah | ulama #225 Zaini bin Haji Arif ibni al-Marhum Pengeran Yamin al-Din ibni al-Marhu
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Berasal daripada keturunan bangsawan atau orang besar Palembang; keturunan Pengeran Temenggung melalui jalur Pengeran Yamin al-Din dan Haji Arif', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekitar tahun 1885–1890, Palembang, Sumatera Selatan, Indonesia', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '(Tiada tarikh khusus dinyatakan); meninggal dunia di Kota Belud, Sabah akibat diracun ketika dijemput ke Ranau', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Berasal daripada keluarga berketurunan bangsawan yang mementingkan pendidikan agama.","\\u2022 Dipercayai turut menuntut ilmu di Haramain (Mekah dan Madinah).","\\u2022 Mahir dalam bidang akidah, tasawuf, fiqh dan falak."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Pendakwah generasi awal penyebaran Islam di pedalaman Sabah (Kota Belud & Ranau).
• Mengislamkan dan membimbing masyarakat pedalaman meninggalkan amalan paganisme dan animisme.
• Mengajar di surau berhampiran rumahnya serta berkeliling ke kampung sekitar untuk memperkukuh kefahaman Islam.
• Membentuk asas pendidikan agama di Sabah walau tanpa pesantren formal.
• Melahirkan generasi Muslim yang mewarisi ajaran Islam di wilayah tersebut.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Beberapa manuskrip tulisan tangan dalam bahasa Melayu Jawi berisi panduan akidah, tasawuf, fiqh dan falak.
• Salah satu manuskrip menyebut kewajiban mengenal 20 sifat Allah.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kampung Linau, Kota Belud, Sabah (anggapan berdasarkan lokasi kediaman dan tempat wafat).', `makam`),
  `kesultanan_berkaitan` = 'Kesultanan Palembang (Sumatera Selatan), melalui keturunan bangsawan bergelar Pangeran'
WHERE `ulama_id` = 225;

-- Sabah | ulama #226 Haji Said Haji Ibrahim
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1923, Kampung Kedai Lalat (sekarang Kota Jembal), Kota Bharu, Kelantan Darul Naim', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '2001, Tiada maklumat lokasi', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Pendidikan pondok di Kelantan.","\\u2022 Pendidikan di Jambi, Indonesia (sistem pesantren).","\\u2022 Pengajian di Masjidil Haram, Mekah dalam bidang tafsir, hadis, tauhid, kaedah fiqh dan fasih Bahasa Arab."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Menghasilkan karya dalam perundangan Islam berkaitan umat Islam di Malaysia.
• Dakwah melalui ceramah, radio, televisyen.
• Memegang pelbagai jawatan seperti Mufti Sabah, Pegawai Agama Tentera British, Imam Besar Masjid Negara.
• Penyelidikan dan pengaruh dalam pembentukan perundangan Islam Malaysia.
• Tegas mempertahankan kesucian agama.
• Mengutamakan penyampaian ilmu dan pelopor perundangan fiqh Melayu Malaysia.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Lebih 20 buah buku seperti ''Fiqh Mazhab Shafie'', ''Minhaj Ilmu Fiqh'', ''Qanun Jinayah Syar''iyyah'', ''Jinayah Murtad'', ''Perlaksanaan Hukuman Hudud''.
• Banyak kertas kerja dan artikel diterbitkan dalam majalah seperti al-Islam, Dakwah dan lain-lain.', `karya_manuskrip`)
WHERE `ulama_id` = 226;

-- Sabah | manuskrip #326 Risalatut Tauhid
UPDATE `manuskrips` SET `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1958', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Risalah ini menghuraikan asas-asas ketauhidan, keesaan Allah dan asas akidah Islam dengan pendekatan ulama tradisional Alam Melayu.
• Ditulis untuk pendidikan agama asas bagi masyarakat tempatan di Sabah dan Brunei.', `sinopsis`)
WHERE `id` = 326;

-- Sabah | manuskrip #327 Risalatus Shalah
UPDATE `manuskrips` SET `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1961', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Fiqah', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Risalah ini membahas hukum dan tatacara solat secara lengkap menurut mazhab Syafi‘i.
• Disemak oleh dua ulama terkenal: Syeikh Abdul Rahim Idris al-Kalantani dan Syeikh Hassan Said al-Yamani.', `sinopsis`)
WHERE `id` = 327;

-- Sarawak | ulama #132 Syeikh Othman Sarawak
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Othman (diri) → Abdul Wahab (ayah) → Ahmad (datuk) → Abdullah (moyang) → Patinggi Amir (buyut) → Datu Akbar', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '10 atau 11 Muharam 1281H / 1863M, Kampung Sinjan, Sarawak', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '23 Zulkaedah 1339H / 1921M, Makkah pada pagi Jumaat', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Dididik oleh keluarga sejak kecil.","\\u2022 Belajar dan menghafaz al-Quran sejak usia muda.","\\u2022 Dihantar ke Makkah oleh ayah angkatnya untuk mendalami ilmu agama pada usia 18 tahun.","\\u2022 Mendalami ilmu tajwid al-Quran daripada Syeikh Muhammad al-Sharbini al-Dimyati, seorang ulama besar Mesir.","\\u2022 Mendapat ijazah dan sanad hadis daripada Syeikh Muhammad Sulaiman al-Jazuli dan beberapa ulama besar yang lain."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Mengajar ilmu agama di Masjidil Haram, Makkah.
• Menjadi tenaga pengajar kepada jemaah dan pelajar dari Asia Tenggara, khususnya Sarawak.
• Pulang beberapa kali ke Sarawak untuk menziarahi keluarga serta mengajar agama.
• Guru kepada beberapa tokoh ulama Sarawak seperti Datuk Hakim Imam Abang Haji Morshidi bin Abang Haji Naruddin.', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Hasyiah al-Minhaj
• Tarjumah al-Misbah (kamus Melayu terjemahan daripada kamus Arab al-Misbah al-Munir)
• Manuskrip lain yang tidak dinyatakan secara terperinci.', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Suci Makkah', `makam`),
  `kesultanan_berkaitan` = '• Tiada rekod penglibatan langsung dengan mana-mana kesultanan.
• Masanya banyak dihabiskan di Tanah Suci Makkah. Beliau hanya pulang ke Sarawak untuk menziarahi kaum keluarga serta mengajar agama.'
WHERE `ulama_id` = 132;

-- Sarawak | ulama #284 Datuk Hakim Imam Abang Haji Morshidi
UPDATE `ulamas` SET `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1877M, Sarawak', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1939M, Sarawak', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Mempelajari ilmu agama di Tanah Suci Mekah.","\\u2022 Seterusnya kembali ke Sarawak dan memberi pengajaran kepada masyarakat setempat"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Mengajar agama di Masjid India (Jalan Gambir, Kuching)
• Mempelopori pendidikan Islam formal Sarawak
• Pengasas Madrasah al-Murshidiyah Kuching (1917)
• Memimpin penubuhan pentadbiran hal-ehwal Islam (Majlis Islam Sarawak)
• Mengasaskan Majlis Syuyukh al-Islam, asas kepada penubuhan Majlis Islam Sarawak', `sumbangan`)
WHERE `ulama_id` = 284;

-- Sarawak | ulama #227 Abang Haji Abdul Rahman
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Abang Ambil + Dayang Bagus → Haji Ibrahim + Dayang Maimunah → Abang Haji Abdul Rahman', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1829M, Sarawak', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '1890M, Sarawak', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["Mendapat pendidikan agama, termasuk belajar di Mekah hingga sekitar tahun 1850M."]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Antara ulama perintis di Sarawak.
• Ketua agama Islam Sarawak (Tuan Hakim, 1870; Datuk Hakim, 1886).
• Membina surau di Kampung Bandarsah, pusat pengajaran agama dan kehakiman.
• Membela akidah dan budaya ilmu Islam pada era pemerintahan bukan Islam.
• Membentuk barisan ulama Sarawak dan mendidik ulama besar seperti Syeikh Othman Sarawak.', `sumbangan`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara khusus, tetapi dipercayai di Sarawak', `makam`)
WHERE `ulama_id` = 227;

-- Sarawak | ulama #228 Haji Abdul Kadir Hassan
UPDATE `ulamas` SET `susur_galur_keturunan` = IF(`susur_galur_keturunan` IS NULL OR TRIM(`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak kepada Hassan Bin Hussin (bapa), cucu kepada Hussin (datuk). Ibu bapa isterinya: Maznah bt. Hj. Amin, anak kepada peniaga kedai runcit, pekebun dan nelayan dari Siniawan, Bau. (Moyang Tiada maklumat)', `susur_galur_keturunan`),
  `tarikh_tempat_lahir` = IF(`tarikh_tempat_lahir` IS NULL OR TRIM(`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '6 Ogos 1928M / 28 Safar 1347H, di Kampung Patingan, Kuching, Sarawak', `tarikh_tempat_lahir`),
  `tarikh_tempat_meninggal` = IF(`tarikh_tempat_meninggal` IS NULL OR TRIM(`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '15 Januari 1988M, jam 4.45 petang, di Hospital Umum Sarawak.', `tarikh_tempat_meninggal`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '["\\u2022 Pendidikan awal: Sekolah Merpati Jepang, Kuching (1936\\u20131940, hingga Darjah 4)","\\u2022 Special English Class di Madrasah Melayu, Kuching","\\u2022 Al-Madrasah al-Islamiah, Jalan Gambir, Kuching (1942\\u20131947)","\\u2022 Madrasah al-Junayd, Singapura (1952)","Kolej Islam Malaya, Kelang (1956\\u20131959) dengan biasiswa Kerajaan Sarawak","\\u2022 Guru beliau: Tan Sri Muhammad Abdul Rauf, Tan Sri Abdul Jalil Hassan, Ustaz Zulkifli Muhammad, Ustaz Hassan Salleh, Dr. Zaki Badawi, Ustaz Nik Mohd Mahyuddin Musa"]', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Berkhidmat sebagai pensyarah agama di Majlis Islam Sarawak.
• Pegawai Perhubungan Tabung Haji Negeri Sarawak
• Mufti Negeri Sarawak (jawatan terakhir)
• Pengerusi Jawatankuasa Fatwa Negeri Sarawak
• Ahli Lembaga Penasihat Syariah Bank Islam Malaysia
• Lembaga Penasihat Tabung Haji
• Ahli Jawatankuasa Mentashih al-Qur’an
• Ahli Lembaga Pelajaran Islam atau LEPAI
• Tokoh penting dalam parti Berjasa dan calon pilihan raya negeri Sarawak (Sibu Laut dan Kabong)
• Memperjuangkan integrasi Islam dan politik sebagai agenda umat
• Memurnikan akidah umat Islam di Sarawak dengan menentang amalan syirik, khurafat dan penyerupaan dengan agama lain', `sumbangan`),
  `karya_manuskrip` = IF(`karya_manuskrip` IS NULL OR TRIM(`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Pandangan dan ceramah bertulis mengenai akidah dan tauhid ( Abdul Kadir Hassan, 1966; t.h.)
• Tulisan mengenai larangan berubat dengan cara "berbayuh"
• Huraian konsep tauhid dan syirik ( Al-Huda, 1987: 37)
• Pandangan tentang amalan ancak, tawassul kubur keramat, dan penyerupaan agama lain (rujukan: Abdul Kadir, 1974: t.h.)
• Penjelasan tentang Qadha’ dan Qadar serta larangan terhadap amalan karut semasa haji', `karya_manuskrip`),
  `makam` = IF(`makam` IS NULL OR TRIM(`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tanah Perkuburan Islam Semariang, Kuching, Sarawak', `makam`),
  `kesultanan_berkaitan` = 'Tiada maklumat (tidak disebut secara langsung kaitan dengan kesultanan tertentu)'
WHERE `ulama_id` = 228;

-- Sarawak | sultan #266 Sultan Ibrahim Ali Omar Shah (Sultan Tengah)
UPDATE `sultans` SET `gelaran` = IF(`gelaran` IS NULL OR TRIM(`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sultan Tengah, Raja Tengah, Sultan Sarawak pertama dan terakhir', `gelaran`),
  `jajahan_takluk` = IF(`jajahan_takluk` IS NULL OR TRIM(`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sarawak (termasuk Santubong, Kuching sekarang), wilayah kekuasaan Kesultanan Brunei', `jajahan_takluk`),
  `susur_galur` = IF(`susur_galur` IS NULL OR TRIM(`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Anak kepada Sultan Muhammad Hasan (Sultan Brunei ke-9), adik kepada Sultan Abdul Jalilul Akbar (Sultan Brunei ke-10)', `susur_galur`),
  `tarikh_mangkat` = IF(`tarikh_mangkat` IS NULL OR TRIM(`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Sekitar tahun 1641', `tarikh_mangkat`),
  `pendidikan` = IF(`pendidikan` IS NULL OR TRIM(`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat (namun diketahui mahir berbahasa Arab dan penguasaan ilmu perundangan Islam)', `pendidikan`),
  `sumbangan` = IF(`sumbangan` IS NULL OR TRIM(`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Membawa pengaruh Islam kuat ke Sarawak.
• Mempopularkan undang-undang Islam (Syariah) dengan adat tempatan.
• Memperkenalkan sistem pentadbiran berasaskan Islam.
• Mengukuhkan kerajaan Islam di Sarawak.
• Melakukan dakwah dan pengembaraan ke Johor, Sukadana, Sambas dan Matan.
• Memperkenalkan jawatan penting agama Islam seperti Datu Imam, Siraja Khatib, Mudim dan lain-lain.', `sumbangan`),
  `isteri` = IF(`isteri` IS NULL OR TRIM(`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Puteri dari Matan (nama tidak disebut dalam dokumen)
• Permaisuri bernama Ratu Surya Kesuma', `isteri`),
  `anak` = IF(`anak` IS NULL OR TRIM(`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Pengiran Mangku Negara (menjadi Sultan Matan)', `anak`),
  `lokasi_istana` = IF(`lokasi_istana` IS NULL OR TRIM(`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Santubong, Kuching', `lokasi_istana`),
  `lokasi_makam` = IF(`lokasi_makam` IS NULL OR TRIM(`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Batu Buaya, Santubong, Kuching', `lokasi_makam`),
  `ulama_sezaman_teks` = '- Tiada maklumat'
WHERE `sultan_id` = 266;

-- Sarawak | manuskrip #335 Hasyiah al-Minhaj dan Tarjumah al-Misbah
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Musnah dalam kebakaran', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan secara spesifik (ditulis selepas pengajian dan semasa di Makkah, sekitar akhir abad ke-19 hingga awal abad ke-20)', `tarikh_dikarang`),
  `tarikh_disalin` = IF(`tarikh_disalin` IS NULL OR TRIM(`tarikh_disalin`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tidak dinyatakan', `tarikh_disalin`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Hasyiah al-Minhaj (Fiqh)
• Tarjumah al-Misbah (Kamus Bahasa)', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), '• Hasyiah al-Minhaj: Catatan dan huraian tambahan terhadap kitab Minhaj al-Talibin dalam bidang fiqh.
• Tarjumah al-Misbah: Kamus bahasa Melayu hasil terjemahan daripada kamus Arab al-Misbah al-Munir. Penulisannya adalah bertujuan memudahkan pemahaman pelajar Melayu terhadap istilah Arab.', `sinopsis`)
WHERE `id` = 335;

-- Sarawak | manuskrip #328 Peranan Datuk Haji Abdul Kadir Hassan dalam Pemurnian Akidah Umat Isla
UPDATE `manuskrips` SET `lokasi_keberadaan` = IF(`lokasi_keberadaan` IS NULL OR TRIM(`lokasi_keberadaan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Dokumen bertulis (manuskrip akademik atau bab buku), kemungkinan besar disimpan dalam bentuk digital atau cetak sebagai sebahagian daripada kajian ulama di Sarawak dan Sabah (rujukan: Ulama dan Perkembangan Islam di Sarawak dan Sabah, m/s 120)', `lokasi_keberadaan`),
  `tarikh_dikarang` = IF(`tarikh_dikarang` IS NULL OR TRIM(`tarikh_dikarang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Tiada maklumat (tetapi rujukan merujuk karya Abdul Kadir Hassan dari 1966, 1974, dan 1987, menunjukkan kajian ini ditulis selepas 1988)', `tarikh_dikarang`),
  `bidang` = IF(`bidang` IS NULL OR TRIM(`bidang`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Akidah (utama), dengan unsur dakwah dan fatwa', `bidang`),
  `sinopsis` = IF(`sinopsis` IS NULL OR TRIM(`sinopsis`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.', '["Tiada maklumat"]'), 'Kajian ini membincangkan peranan Datuk Haji Abdul Kadir Hassan sebagai tokoh utama dalam pemurnian akidah umat Islam di Sarawak. Ia merangkumi riwayat hidup, pendidikan, sumbangan ilmu, dan pendekatan dakwah beliau dalam menentang amalan syirik, khurafat, dan penyerupaan agama lain. Fokus utama adalah pada usaha beliau menghapuskan kepercayaan terhadap kubur keramat (seperti Kubur Koteng), larangan terhadap amalan ancak, tawassul dan penggunaan simbol agama lain seperti salib dan lilin di kubur. Beliau dilihat sebagai tokoh yang menggunakan pendekatan berkesan seperti penerangan mudah, turun padang, pengulangan dan hujah naqli-aqli untuk memperkukuh iman dan membetulkan akidah masyarakat. Kajian ini juga menekankan keperibadian mulia dan komitmen beliau terhadap Islam sehingga dihormati sebagai mufti dan tokoh nasional.', `sinopsis`)
WHERE `id` = 328;

COMMIT;
