-- patch-nama-ulama.sql — 2026-12-23
-- Tukar nama paparan ulama kepada 'Nama Penuh' dalam Google Doc (rujukan dalam kurungan dibuang).
-- Nama Gelaran TIDAK diubah: ia masih dipaparkan di bawah nama sebagai gelaran. Pahang tidak disentuh.
-- Selamat dijalankan semula (hanya menetapkan nilai yang sama).
SET NAMES utf8mb4;
START TRANSACTION;
-- Melaka #246: "Makhdum" -> "Sayyid Abdul Aziz atau Makhdum Saiyid Abdul Aziz"
UPDATE `ulamas` SET `nama_ulama` = 'Sayyid Abdul Aziz atau Makhdum Saiyid Abdul Aziz', `updated_at` = NOW() WHERE `ulama_id` = 246;
-- Melaka #247: "Ulama Tasawuf dan Guru Sufi" -> "Maulana Abu Bakar"
UPDATE `ulamas` SET `nama_ulama` = 'Maulana Abu Bakar', `updated_at` = NOW() WHERE `ulama_id` = 247;
-- Johor #241: "Kiai Haji Ahmad Shah" -> "Ahmad Shah bin Abdul Jabar"
UPDATE `ulamas` SET `nama_ulama` = 'Ahmad Shah bin Abdul Jabar', `updated_at` = NOW() WHERE `ulama_id` = 241;
-- Johor #240: "Tuan Guru Haji Abu Bakar al-Muari" -> "Haji Abu Bakar bin Haji Hasan al-Muari"
UPDATE `ulamas` SET `nama_ulama` = 'Haji Abu Bakar bin Haji Hasan al-Muari', `updated_at` = NOW() WHERE `ulama_id` = 240;
-- Kedah #106: "Haji Muhammad Said Yan" -> "Muhammad Said bin Penghulu Muhammad Taib"
UPDATE `ulamas` SET `nama_ulama` = 'Muhammad Said bin Penghulu Muhammad Taib', `updated_at` = NOW() WHERE `ulama_id` = 106;
-- Pulau Pinang #258: "Syeikh Muhammad Taib" -> "Syeikh Muhammad Taib bin Haji Mas‘ud"
UPDATE `ulamas` SET `nama_ulama` = 'Syeikh Muhammad Taib bin Haji Mas‘ud', `updated_at` = NOW() WHERE `ulama_id` = 258;
-- Pulau Pinang #261: "Tuan Guru Haji Ahmad Tua" -> "Tuan Guru Haji Ahmad bin Haji Yasin"
UPDATE `ulamas` SET `nama_ulama` = 'Tuan Guru Haji Ahmad bin Haji Yasin', `updated_at` = NOW() WHERE `ulama_id` = 261;
-- Pulau Pinang #264: "Sheikh Zakaria" -> "Sheikh Zakaria bin Sheikh Omar Basheer"
UPDATE `ulamas` SET `nama_ulama` = 'Sheikh Zakaria bin Sheikh Omar Basheer', `updated_at` = NOW() WHERE `ulama_id` = 264;
-- Pulau Pinang #259: "Syeikh Haji Wan Ishak bin Abdul Kadir" -> "Haji Wan Ishak bin Abdul Kadir"
UPDATE `ulamas` SET `nama_ulama` = 'Haji Wan Ishak bin Abdul Kadir', `updated_at` = NOW() WHERE `ulama_id` = 259;
-- Pulau Pinang #260: "Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar" -> "Salleh bin Musa"
UPDATE `ulamas` SET `nama_ulama` = 'Salleh bin Musa', `updated_at` = NOW() WHERE `ulama_id` = 260;
-- Sabah #280: "Tuan Guru Lebai Said al-Sabahi" -> "Tuan Guru Haji Muhammad Said @ Dungur bin Abdullah @ Galabi bin Sadangka bin Kunjungan"
UPDATE `ulamas` SET `nama_ulama` = 'Tuan Guru Haji Muhammad Said @ Dungur bin Abdullah @ Galabi bin Sadangka bin Kunjungan', `updated_at` = NOW() WHERE `ulama_id` = 280;
-- Sabah #129: "Tuan Guru Imam Haji Muhammad Suhaili" -> "Tuan Guru Haji Muhammad Suhaili bin Haji Yaakub"
UPDATE `ulamas` SET `nama_ulama` = 'Tuan Guru Haji Muhammad Suhaili bin Haji Yaakub', `updated_at` = NOW() WHERE `ulama_id` = 129;
-- Sarawak #284: "Datuk Hakim Imam Abang Haji Morshidi" -> "Abang Haji Morshidi bin Abang Haji Narudin (Nuruddin) bin Datuk Bandar Haji Bolhasan"
UPDATE `ulamas` SET `nama_ulama` = 'Abang Haji Morshidi bin Abang Haji Narudin (Nuruddin) bin Datuk Bandar Haji Bolhasan', `updated_at` = NOW() WHERE `ulama_id` = 284;
-- Sarawak #132: "Syeikh Othman Sarawak" -> "Othman bin Abdul Wahab bin Ahmad bin Abdullah bin Patinggi Amir bin Datu Akbar"
UPDATE `ulamas` SET `nama_ulama` = 'Othman bin Abdul Wahab bin Ahmad bin Abdullah bin Patinggi Amir bin Datu Akbar', `updated_at` = NOW() WHERE `ulama_id` = 132;
-- Selangor #250: "Abdul Ghani al-Mandaili al-Khalidi" -> "Syekh Haji Abdul Ghani al-Khalidi al-Mandaili al-Kamfari"
UPDATE `ulamas` SET `nama_ulama` = 'Syekh Haji Abdul Ghani al-Khalidi al-Mandaili al-Kamfari', `updated_at` = NOW() WHERE `ulama_id` = 250;
-- Perlis #177: "Datuk Muhamad Arshad bin Muhamad Yunus" -> "Muhamad Arshad bin Muhamad Yunus"
UPDATE `ulamas` SET `nama_ulama` = 'Muhamad Arshad bin Muhamad Yunus', `updated_at` = NOW() WHERE `ulama_id` = 177;
-- Perlis #175: "Syeikh Mahmud bin Haji Mohd Saman" -> "Syeikh Mahmud bin Haji Muhammad Saman"
UPDATE `ulamas` SET `nama_ulama` = 'Syeikh Mahmud bin Haji Muhammad Saman', `updated_at` = NOW() WHERE `ulama_id` = 175;
-- Terengganu #64: "Syed Muhammad bin Zainal Abidin al-Idrus" -> "Sayiyd Muhammad bin Zayn al-Abidin al-Aydarus"
UPDATE `ulamas` SET `nama_ulama` = 'Sayiyd Muhammad bin Zayn al-Abidin al-Aydarus', `updated_at` = NOW() WHERE `ulama_id` = 64;
-- Terengganu #63: "Haji Wan Abdullah bin Haji Wan Mohammad Amin" -> "Wan Abdullah bin Haji Wan Mohammad Amin"
UPDATE `ulamas` SET `nama_ulama` = 'Wan Abdullah bin Haji Wan Mohammad Amin', `updated_at` = NOW() WHERE `ulama_id` = 63;
-- Terengganu #62: "Wan Abdul Kadir bin Wan Abdul Rahim (dikenali sebagai Syeikh Abdul Kadir…)" -> "Wan Abdul Kadir bin Wan Abdul Rahim"
UPDATE `ulamas` SET `nama_ulama` = 'Wan Abdul Kadir bin Wan Abdul Rahim', `updated_at` = NOW() WHERE `ulama_id` = 62;
-- Negeri Sembilan #243: "Allahyarham Syeikh Haji Muhammad Said bin Haji Muhammad Jamaluddin" -> "Syeikh Haji Muhammad Said bin Haji Jamaluddin"
UPDATE `ulamas` SET `nama_ulama` = 'Syeikh Haji Muhammad Said bin Haji Jamaluddin', `updated_at` = NOW() WHERE `ulama_id` = 243;
-- Kelantan #235: "Tuan Guru Nik Abdul Aziz Nik Mat" -> "Tuan Guru Nik Abdul Aziz bin Nik Mat"
UPDATE `ulamas` SET `nama_ulama` = 'Tuan Guru Nik Abdul Aziz bin Nik Mat', `updated_at` = NOW() WHERE `ulama_id` = 235;
-- Kelantan #237: "Tuan Guru Dato’ Haji Muhammad Nor Penambang" -> "Tuan Guru Dato’ Haji Muhammad Nor bin Dato’ Haji Ibrahim Penambang"
UPDATE `ulamas` SET `nama_ulama` = 'Tuan Guru Dato’ Haji Muhammad Nor bin Dato’ Haji Ibrahim Penambang', `updated_at` = NOW() WHERE `ulama_id` = 237;
COMMIT;
SELECT ulama_id, nama_ulama, nama_gelaran FROM ulamas WHERE ulama_id IN (246,247,241,240,106,258,261,264,259,260,280,129,284,132,250,177,175,64,63,62,243,235,237);
