-- patch-nama-popular.sql — 2026-12-24
-- Nama popular ulama (tajuk rekod dalam Google Doc, sama seperti aimanasyraf.com/warisan) untuk tajuk kad,
-- tajuk halaman, carian dan pautan. Nama Penuh (nama_ulama) TIDAK diubah: masih dipapar dalam slaid 'Nama Penuh'.
-- Perlu kod paparan v11. Selamat dijalankan lebih sekali.
SET NAMES utf8mb4;
SET @ada := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ulamas' AND COLUMN_NAME = 'nama_popular');
SET @sql := IF(@ada = 0, 'ALTER TABLE `ulamas` ADD COLUMN `nama_popular` VARCHAR(255) NULL AFTER `nama_ulama`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
START TRANSACTION;
UPDATE `ulamas` SET `nama_popular` = 'Syeikhul Islam Johor Syeikh Raja Ali Kelana al-Ahmadi' WHERE `ulama_id` = 159; -- Johor
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Muhammad Yassin bin Muhammad' WHERE `ulama_id` = 162; -- Johor
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Mohd Lazim' WHERE `ulama_id` = 197; -- Johor
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Abu Bakar al-Muari' WHERE `ulama_id` = 240; -- Johor
UPDATE `ulamas` SET `nama_popular` = 'Kiai Haji Ahmad Shah' WHERE `ulama_id` = 241; -- Johor
UPDATE `ulamas` SET `nama_popular` = 'Haji Muhammad Said Yan' WHERE `ulama_id` = 106; -- Kedah
UPDATE `ulamas` SET `nama_popular` = 'PakCu Him' WHERE `ulama_id` = 108; -- Kedah
UPDATE `ulamas` SET `nama_popular` = 'Haji Muhammad Salleh bin Haji Hashim' WHERE `ulama_id` = 109; -- Kedah
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Ismail bin Haji Muhammad Salleh' WHERE `ulama_id` = 113; -- Kedah
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Nuh bin Jamaluddin Al-Kelantani' WHERE `ulama_id` = 168; -- Kelantan
UPDATE `ulamas` SET `nama_popular` = 'Tok Kenali' WHERE `ulama_id` = 170; -- Kelantan
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Abdullah Lubok Tapah' WHERE `ulama_id` = 172; -- Kelantan
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Nik Abdul Aziz Nik Mat' WHERE `ulama_id` = 235; -- Kelantan
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Dato’ Haji Muhammad Nor Penambang' WHERE `ulama_id` = 237; -- Kelantan
UPDATE `ulamas` SET `nama_popular` = 'Maulana Sardar Jahan' WHERE `ulama_id` = 222; -- Melaka
UPDATE `ulamas` SET `nama_popular` = 'Maulana Jalaluddin' WHERE `ulama_id` = 223; -- Melaka
UPDATE `ulamas` SET `nama_popular` = 'Kadi Maulana Yusuf' WHERE `ulama_id` = 224; -- Melaka
UPDATE `ulamas` SET `nama_popular` = 'Sayyid Abdul Aziz' WHERE `ulama_id` = 246; -- Melaka
UPDATE `ulamas` SET `nama_popular` = 'Maulana Abu Bakar' WHERE `ulama_id` = 247; -- Melaka
UPDATE `ulamas` SET `nama_popular` = 'Allahyarham Tuan Guru Syeikh Haji Ahmad Haji Muhamad al-Baqir' WHERE `ulama_id` = 105; -- Negeri Sembilan
UPDATE `ulamas` SET `nama_popular` = 'Allahyarham Syeikh Haji Muhammad Said bin Haji Muhammad Jamaluddin' WHERE `ulama_id` = 243; -- Negeri Sembilan
UPDATE `ulamas` SET `nama_popular` = 'Tuan Muhammad bin Shihabuddin' WHERE `ulama_id` = 208; -- Pahang
UPDATE `ulamas` SET `nama_popular` = 'Imam Haji Ishak bin Muhammad Arif' WHERE `ulama_id` = 209; -- Pahang
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Haji Uthman bin Haji Senik' WHERE `ulama_id` = 229; -- Pahang
UPDATE `ulamas` SET `nama_popular` = 'Tuk Shihabuddin bin Zainal Abidin (Imam Syahibudin)' WHERE `ulama_id` = 230; -- Pahang
UPDATE `ulamas` SET `nama_popular` = 'Kadi Ibrahim bin Hurairah' WHERE `ulama_id` = 255; -- Pahang
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Muhammad Saleh Al-Minankabawi' WHERE `ulama_id` = 214; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Nawawi Janggut Merah' WHERE `ulama_id` = 215; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Dr. Syeikh Mohamad Idris bin Abdul Rauf Al-Marbawi' WHERE `ulama_id` = 216; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Sayid Hussain al-Faradz' WHERE `ulama_id` = 217; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Haji Abu Bakar Al-Baqir' WHERE `ulama_id` = 218; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Usman Perak' WHERE `ulama_id` = 219; -- Perak
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Adnan bin Abdullah' WHERE `ulama_id` = 173; -- Perlis
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Noor As-Sururi' WHERE `ulama_id` = 174; -- Perlis
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Mahmud bin Haji Mohd Saman' WHERE `ulama_id` = 175; -- Perlis
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Abu Bakar Al-Shaari' WHERE `ulama_id` = 176; -- Perlis
UPDATE `ulamas` SET `nama_popular` = 'Datuk Muhamad Arshad bin Muhamad Yunus' WHERE `ulama_id` = 177; -- Perlis
UPDATE `ulamas` SET `nama_popular` = 'Haji Wan Ishak' WHERE `ulama_id` = 211; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Haji Abdullah bin Nordin Ar-Rawi' WHERE `ulama_id` = 212; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Yusof Rawa' WHERE `ulama_id` = 213; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Abu Abdullah Hussin bin Muhammad Nasir' WHERE `ulama_id` = 257; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Muhammad Taib' WHERE `ulama_id` = 258; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Haji Wan Ishak bin Abdul Kadir' WHERE `ulama_id` = 259; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar' WHERE `ulama_id` = 260; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Haji Ahmad Tua' WHERE `ulama_id` = 261; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Tengku Syed Hussain Al-Aidid' WHERE `ulama_id` = 262; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Sheikh Omar Basheer Al-Khalilee' WHERE `ulama_id` = 263; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Sheikh Zakaria' WHERE `ulama_id` = 264; -- Pulau Pinang
UPDATE `ulamas` SET `nama_popular` = 'Imam Haji Muhammad Suhaili' WHERE `ulama_id` = 129; -- Sabah
UPDATE `ulamas` SET `nama_popular` = 'Haji Zaini Palembang' WHERE `ulama_id` = 225; -- Sabah
UPDATE `ulamas` SET `nama_popular` = 'Haji Said Haji Ibrahim' WHERE `ulama_id` = 226; -- Sabah
UPDATE `ulamas` SET `nama_popular` = 'Tuan Guru Lebai Said al-Sabahi' WHERE `ulama_id` = 280; -- Sabah
UPDATE `ulamas` SET `nama_popular` = 'Datuk Haji Ismail Abbas' WHERE `ulama_id` = 281; -- Sabah
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Othman Sarawak' WHERE `ulama_id` = 132; -- Sarawak
UPDATE `ulamas` SET `nama_popular` = 'Al-Marhum Datuk Hakim Keramat' WHERE `ulama_id` = 227; -- Sarawak
UPDATE `ulamas` SET `nama_popular` = 'Datuk Haji Abdul Kadir Hassan' WHERE `ulama_id` = 228; -- Sarawak
UPDATE `ulamas` SET `nama_popular` = 'Datuk Hakim Imam Abang Haji Morshidi' WHERE `ulama_id` = 284; -- Sarawak
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Abdul Ghani bin Subuh bin Ismail al-Bimawi (Bima) Sumbawa' WHERE `ulama_id` = 203; -- Selangor
UPDATE `ulamas` SET `nama_popular` = 'Tengku Mahmud Zuhdi al-Fathani' WHERE `ulama_id` = 204; -- Selangor
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Ahmad bin Mahyiddin bin Mustafa bin Muhammad bin Ali al-Fathani' WHERE `ulama_id` = 205; -- Selangor
UPDATE `ulamas` SET `nama_popular` = 'Kiyai Haji Tengku Muhammad' WHERE `ulama_id` = 207; -- Selangor
UPDATE `ulamas` SET `nama_popular` = 'Abdul Ghani al-Mandaili al-Khalidi' WHERE `ulama_id` = 250; -- Selangor
UPDATE `ulamas` SET `nama_popular` = 'Syeikh Abdul Kadir Bukit Bayas' WHERE `ulama_id` = 62; -- Terengganu
UPDATE `ulamas` SET `nama_popular` = 'Tok Syeikh Duyong' WHERE `ulama_id` = 63; -- Terengganu
UPDATE `ulamas` SET `nama_popular` = 'Tok Ku Tuan Besar' WHERE `ulama_id` = 64; -- Terengganu
UPDATE `ulamas` SET `nama_popular` = 'Tok Ku Malaka' WHERE `ulama_id` = 65; -- Terengganu
UPDATE `ulamas` SET `nama_popular` = 'Tok Pulau Manis (Syeikh Abdul Malik bin Abdullah)' WHERE `ulama_id` = 66; -- Terengganu
UPDATE `ulamas` SET `nama_popular` = 'Tokku Tuan Besar' WHERE `ulama_id` = 287; -- Terengganu
COMMIT;
SELECT ulama_id, nama_popular, nama_ulama FROM ulamas WHERE nama_popular IS NOT NULL ORDER BY negeri_id, ulama_id;
