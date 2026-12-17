-- My Warisan: patch pembersihan, 2026-12-17. Menjadikan laman live sama dengan Google Doc.
-- Pahang tidak disentuh. Rekod pendua digabungkan dahulu (medan kosong diisi, manuskrip dan pautan dialihkan) sebelum dipadam.
-- Import SELEPAS backup. Satu transaksi: kalau ada ralat, tiada apa yang berubah.
SET NAMES utf8mb4;
START TRANSACTION;

-- 1. Gabungkan rekod pendua
-- ulama #107 Tuan Haji Muhammad Said bin Penghulu Muhammad Taib -> #106 Haji Muhammad Said Yan
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 107
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 106;
UPDATE `manuskrips` SET `ulama_id` = 106 WHERE `ulama_id` = 107;
UPDATE `sultans` SET `ulama_id` = 106 WHERE `ulama_id` = 107;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 106, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 107;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 107;
DELETE FROM `ulamas` WHERE `ulama_id` = 107;

-- ulama #111 Haji Muhammad Salleh -> #109 Haji Muhammad Salleh bin Haji Hashim
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 111
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 109;
UPDATE `manuskrips` SET `ulama_id` = 109 WHERE `ulama_id` = 111;
UPDATE `sultans` SET `ulama_id` = 109 WHERE `ulama_id` = 111;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 109, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 111;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 111;
DELETE FROM `ulamas` WHERE `ulama_id` = 111;

-- ulama #114 Dato’ Mursyid Diraja -> #210 Abdul Majid bin Mohd. Noor
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 114
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 210;
UPDATE `manuskrips` SET `ulama_id` = 210 WHERE `ulama_id` = 114;
UPDATE `sultans` SET `ulama_id` = 210 WHERE `ulama_id` = 114;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 210, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 114;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 114;
DELETE FROM `ulamas` WHERE `ulama_id` = 114;

-- ulama #256 PakCu Him -> #108 Haji Wan Ibrahim bin Wan Abdul Kadir
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 256
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 108;
UPDATE `manuskrips` SET `ulama_id` = 108 WHERE `ulama_id` = 256;
UPDATE `sultans` SET `ulama_id` = 108 WHERE `ulama_id` = 256;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 108, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 256;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 256;
DELETE FROM `ulamas` WHERE `ulama_id` = 256;

-- ulama #238 Tuan Guru Haji Abdullah Lubok Tapah -> #172 Haji Abdullah bin Haji Abdul Rahman bin Che Wan bin Senik bi
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 238
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 172;
UPDATE `manuskrips` SET `ulama_id` = 172 WHERE `ulama_id` = 238;
UPDATE `sultans` SET `ulama_id` = 172 WHERE `ulama_id` = 238;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 172, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 238;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 238;
DELETE FROM `ulamas` WHERE `ulama_id` = 238;

-- ulama #271 Syeikh Noor As-Sururi -> #174 Ismail bin Mahmud
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 271
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 174;
UPDATE `manuskrips` SET `ulama_id` = 174 WHERE `ulama_id` = 271;
UPDATE `sultans` SET `ulama_id` = 174 WHERE `ulama_id` = 271;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 174, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 271;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 271;
DELETE FROM `ulamas` WHERE `ulama_id` = 271;

-- ulama #180 Yusof bin Abdullah Ar-Rawi -> #213 Yusof bin Abdullah Ar-Rawi
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 180
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 213;
UPDATE `manuskrips` SET `ulama_id` = 213 WHERE `ulama_id` = 180;
UPDATE `sultans` SET `ulama_id` = 213 WHERE `ulama_id` = 180;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 213, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 180;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 180;
DELETE FROM `ulamas` WHERE `ulama_id` = 180;

-- ulama #279 Imam Haji Muhammad Suhaili -> #129 Tuan Guru Imam Haji Muhammad Suhaili
UPDATE `ulamas` k JOIN `ulamas` d ON d.`ulama_id` = 279
SET k.`nama_gelaran` = IF(k.`nama_gelaran` IS NULL OR TRIM(k.`nama_gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`nama_gelaran`, k.`nama_gelaran`),
  k.`susur_galur_keturunan` = IF(k.`susur_galur_keturunan` IS NULL OR TRIM(k.`susur_galur_keturunan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur_keturunan`, k.`susur_galur_keturunan`),
  k.`tempat_lahir` = IF(k.`tempat_lahir` IS NULL OR TRIM(k.`tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_lahir`, k.`tempat_lahir`),
  k.`tarikh_tempat_lahir` = IF(k.`tarikh_tempat_lahir` IS NULL OR TRIM(k.`tarikh_tempat_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_lahir`, k.`tarikh_tempat_lahir`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_meninggal` = IF(k.`tarikh_meninggal` IS NULL OR TRIM(k.`tarikh_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_meninggal`, k.`tarikh_meninggal`),
  k.`tempat_meninggal` = IF(k.`tempat_meninggal` IS NULL OR TRIM(k.`tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempat_meninggal`, k.`tempat_meninggal`),
  k.`tarikh_tempat_meninggal` = IF(k.`tarikh_tempat_meninggal` IS NULL OR TRIM(k.`tarikh_tempat_meninggal`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_tempat_meninggal`, k.`tarikh_tempat_meninggal`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`karya_manuskrip` = IF(k.`karya_manuskrip` IS NULL OR TRIM(k.`karya_manuskrip`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`karya_manuskrip`, k.`karya_manuskrip`),
  k.`kesultanan_berkaitan` = IF(k.`kesultanan_berkaitan` IS NULL OR TRIM(k.`kesultanan_berkaitan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`kesultanan_berkaitan`, k.`kesultanan_berkaitan`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`makam` = IF(k.`makam` IS NULL OR TRIM(k.`makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`makam`, k.`makam`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`ulama_id` = 129;
UPDATE `manuskrips` SET `ulama_id` = 129 WHERE `ulama_id` = 279;
UPDATE `sultans` SET `ulama_id` = 129 WHERE `ulama_id` = 279;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT `sultan_id`, 129, NOW(), NOW() FROM `sultan_ulama` WHERE `ulama_id` = 279;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 279;
DELETE FROM `ulamas` WHERE `ulama_id` = 279;

-- sultan #349 Raja Kasim. -> #217 Sultan Muzaffar Syah
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 349
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 217;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 217, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 349;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 349;
DELETE FROM `sultans` WHERE `sultan_id` = 349;

-- sultan #350 Raja Abdul. -> #218 Sultan Mansur Syah
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 350
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 218;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 218, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 350;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 350;
DELETE FROM `sultans` WHERE `sultan_id` = 350;

-- sultan #220 Sultan Mahmud Syah -> #352 Raja Mahmud / Raja Mamat.
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 220
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 352;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 352, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 220;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 220;
DELETE FROM `sultans` WHERE `sultan_id` = 220;

-- sultan #267 Sultan Salehuddin Shah (Raja Lumu) -> #305 Raja Lumu
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 267
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 305;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 305, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 267;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 267;
DELETE FROM `sultans` WHERE `sultan_id` = 267;

-- sultan #309 Tengku Musauddin -> #273 Sultan Musa Ghiathuddin Riayat Shah
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 309
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 273;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 273, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 309;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 309;
DELETE FROM `sultans` WHERE `sultan_id` = 309;

-- sultan #402 Sultan Muhammad I -> #204 Long Muhammad bin Long Yunus
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 402
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 204;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 204, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 402;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 402;
DELETE FROM `sultans` WHERE `sultan_id` = 402;

-- sultan #326 Raja Ahmad Tajuddin Shah -> #232 Sultan Ahmad Tajuddin Shah
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 326
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 232;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 232, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 326;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 326;
DELETE FROM `sultans` WHERE `sultan_id` = 326;

-- sultan #327 Raja Ariffin -> #233 Sultan Tajul Ariffin
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 327
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 233;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 233, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 327;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 327;
DELETE FROM `sultans` WHERE `sultan_id` = 327;

-- sultan #328 Sultan Mahmud -> #238 Sultan Mahmud Iskandar Shah
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 328
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 238;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 238, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 328;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 328;
DELETE FROM `sultans` WHERE `sultan_id` = 328;

-- sultan #260 Raja Syed Hussein Jamalullail -> #347 Syed Husain Jamalullail Ibni Al-Marhum Syed Haron Jamalullai
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 260
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 347;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 347, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 260;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 260;
DELETE FROM `sultans` WHERE `sultan_id` = 260;

-- sultan #314 Tunku Ahmad Tajuddin Halim Shah ibni al-Marhum Sultan Abdull -> #200 Sultan Ahmad Tajuddin Halim Shah II
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 314
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 200;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 200, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 314;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 314;
DELETE FROM `sultans` WHERE `sultan_id` = 314;

-- sultan #315 Tunku Zainal Rashid ibni al-Marhum Sultan Ahmad Tajuddin Hal -> #201 Sultan Zainal Rashid Al-Mu'adzam Shah I
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 315
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 201;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 201, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 315;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 315;
DELETE FROM `sultans` WHERE `sultan_id` = 315;

-- sultan #323 Sultan Muhammad Jiwa Zainal Adilin Mu'adzam Shah II -> #321 Paduka Sri Sultan Muhammad
UPDATE `sultans` k JOIN `sultans` d ON d.`sultan_id` = 323
SET k.`gelaran` = IF(k.`gelaran` IS NULL OR TRIM(k.`gelaran`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gelaran`, k.`gelaran`),
  k.`jajahan_takluk` = IF(k.`jajahan_takluk` IS NULL OR TRIM(k.`jajahan_takluk`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`jajahan_takluk`, k.`jajahan_takluk`),
  k.`tempoh_pemerintahan` = IF(k.`tempoh_pemerintahan` IS NULL OR TRIM(k.`tempoh_pemerintahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tempoh_pemerintahan`, k.`tempoh_pemerintahan`),
  k.`susur_galur` = IF(k.`susur_galur` IS NULL OR TRIM(k.`susur_galur`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`susur_galur`, k.`susur_galur`),
  k.`tarikh_lahir` = IF(k.`tarikh_lahir` IS NULL OR TRIM(k.`tarikh_lahir`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_lahir`, k.`tarikh_lahir`),
  k.`tarikh_mangkat` = IF(k.`tarikh_mangkat` IS NULL OR TRIM(k.`tarikh_mangkat`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`tarikh_mangkat`, k.`tarikh_mangkat`),
  k.`pendidikan` = IF(k.`pendidikan` IS NULL OR TRIM(k.`pendidikan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`pendidikan`, k.`pendidikan`),
  k.`sumbangan` = IF(k.`sumbangan` IS NULL OR TRIM(k.`sumbangan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`sumbangan`, k.`sumbangan`),
  k.`isteri` = IF(k.`isteri` IS NULL OR TRIM(k.`isteri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`isteri`, k.`isteri`),
  k.`anak` = IF(k.`anak` IS NULL OR TRIM(k.`anak`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`anak`, k.`anak`),
  k.`ulama_sezaman_teks` = IF(k.`ulama_sezaman_teks` IS NULL OR TRIM(k.`ulama_sezaman_teks`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`ulama_sezaman_teks`, k.`ulama_sezaman_teks`),
  k.`lokasi_istana` = IF(k.`lokasi_istana` IS NULL OR TRIM(k.`lokasi_istana`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_istana`, k.`lokasi_istana`),
  k.`lokasi_makam` = IF(k.`lokasi_makam` IS NULL OR TRIM(k.`lokasi_makam`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`lokasi_makam`, k.`lokasi_makam`),
  k.`gambar` = IF(k.`gambar` IS NULL OR TRIM(k.`gambar`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`gambar`, k.`gambar`),
  k.`galeri` = IF(k.`galeri` IS NULL OR TRIM(k.`galeri`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`galeri`, k.`galeri`),
  k.`map` = IF(k.`map` IS NULL OR TRIM(k.`map`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`map`, k.`map`),
  k.`foto_tambahan` = IF(k.`foto_tambahan` IS NULL OR TRIM(k.`foto_tambahan`) IN ('', '[]', 'null', '"[]"', 'Tiada maklumat', 'Tiada maklumat.'), d.`foto_tambahan`, k.`foto_tambahan`)
WHERE k.`sultan_id` = 321;
INSERT IGNORE INTO `sultan_ulama` (`sultan_id`,`ulama_id`,`created_at`,`updated_at`) SELECT 321, `ulama_id`, NOW(), NOW() FROM `sultan_ulama` WHERE `sultan_id` = 323;
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 323;
DELETE FROM `sultans` WHERE `sultan_id` = 323;

-- 2. Betulkan negeri
UPDATE `ulamas` SET `negeri_id` = 9 WHERE `ulama_id` = 257; -- Abu Abdullah Hussin bin Muhammad Nasir: Kedah -> Pulau Pinang
UPDATE `ulamas` SET `negeri_id` = 9 WHERE `ulama_id` = 258; -- Syeikh Muhammad Taib: Kedah -> Pulau Pinang
UPDATE `ulamas` SET `negeri_id` = 9 WHERE `ulama_id` = 259; -- Syeikh Haji Wan Ishak bin Abdul Kadir: Kedah -> Pulau Pinang
UPDATE `ulamas` SET `negeri_id` = 9 WHERE `ulama_id` = 260; -- Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor : Kedah -> Pulau Pinang
UPDATE `ulamas` SET `negeri_id` = 9 WHERE `ulama_id` = 261; -- Tuan Guru Haji Ahmad Tua: Kedah -> Pulau Pinang

-- 3. Pautkan manuskrip kepada ulama mengikut dokumen
UPDATE `manuskrips` SET `ulama_id` = 197 WHERE `id` = 250; -- Ta'lim al-Lughat al-'Arabiyyah
UPDATE `manuskrips` SET `ulama_id` = 203 WHERE `id` = 307; -- Kitab Tarjamah Al-‘Alâmat Al-‘Allâmat
UPDATE `manuskrips` SET `ulama_id` = 176 WHERE `id` = 317; -- Kitab Intisari Taksir Juzuk Amma
UPDATE `manuskrips` SET `ulama_id` = 176 WHERE `id` = 318; -- Sejarah Al-Anbiya
UPDATE `manuskrips` SET `ulama_id` = 176 WHERE `id` = 319; -- Pedoman Ibadat Rasulullah
UPDATE `manuskrips` SET `ulama_id` = 129 WHERE `id` = 326; -- Risalatut Tauhid
UPDATE `manuskrips` SET `ulama_id` = 129 WHERE `id` = 327; -- Risalatus Shalah
UPDATE `manuskrips` SET `ulama_id` = 228 WHERE `id` = 328; -- Peranan Datuk Haji Abdul Kadir Hassan dalam Pemurn

-- 4. Tambah rekod dokumen yang belum ada di live
-- Kelantan | manuskrip: Tuhfatu Sibyan Fi Tajwid al-Quran (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Tuhfatu Sibyan Fi Tajwid al-Quran', 'Syeikh Nuh bin Jamaluddin Al-Kelantani', NULL, NULL, NULL, NULL, 'Kandungan & Sumbangan:
Kitab tajwid yang menjadi rujukan utama.', NULL, 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Tuhfatu Sibyan Fi Tajwid al-Quran');
-- Kelantan | manuskrip: al-Durratul Muntakhab Fi Riwayat Syu'bah (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'al-Durratul Muntakhab Fi Riwayat Syu''bah', 'Syeikh Nuh bin Jamaluddin Al-Kelantani', NULL, NULL, NULL, NULL, 'Kandungan & Sumbangan:
Kitab Qiraat yang lengkap, khusus pada riwayat Syu’bah.', NULL, 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'al-Durratul Muntakhab Fi Riwayat Syu''bah');
-- Kelantan | manuskrip: Dua Risalah Pada Ilmu Qiraat (Atau dikenali sbg: Inilah Risalah Riwaya (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Dua Risalah Pada Ilmu Qiraat (Atau dikenali sbg: Inilah Risalah Riwayat Warsy Al-Misri Dan Risalah Bagi Riwayat Qalun)', 'Syeikh Nuh Jamaluddin al-Kelantani', 'Cetakan asal dibuat di Matba’ah al-Majidiyyah, Mekah dan Matba''ah Hijazi, Mesir (Mahmood et al., 2024),.', 'Sebelum tahun 1938M', 'Cetakan pertama pada 18 Rabi’al-Awwal 1357H (1938M) dan diulang cetak di Mesir pada 1373H (1954M) (Mahmood et al., 2024),.', 'Ilmu Qiraat (Riwayat Warsy & Qalun)', 'Kandungan & Sumbangan:
Terjemahan dan huraian dua kitab Arab: Manzumah Fi Riwayat Warsy (Mutawali) & Nazm Ma Khalafa Fihi Qalun (Dabba’). Mengandungi syair, huraian, gambar rajah, dan penjelasan khilaf.', 'Menghuraikan kaedah riwayat Warsy dan Qalun dari Imam Nafi'' (Mohamad et al., 2024). Ia adalah terjemahan dan huraian bahasa Melayu terhadap matan yang dihasilkan oleh Syeikh Muhammad al-Mutawwali serta Syeikh Ali Dabba'', disertakan juga takhrij bagi lima buah hadis rujukan tajwid (Mohamad et al., 2024),.', 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Dua Risalah Pada Ilmu Qiraat (Atau dikenali sbg: Inilah Risalah Riwayat Warsy Al-Misri Dan Risalah Bagi Riwayat Qalun)');
-- Kelantan | manuskrip: Al-Durar Al-Wafirat Bi Halli Alfaz Al-Raudhat Fi Qiraati Al-Imam Hamza (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Al-Durar Al-Wafirat Bi Halli Alfaz Al-Raudhat Fi Qiraati Al-Imam Hamzah Al-Zayyati', 'Syeikh Nuh Jamaluddin al-Kelantani', 'Tersimpan rapi di Pondok Madrasah al-I’anah al-Diniyyah, Din Lan, Hatyai, Songkhla (Selatan Thailand) (Mahmood et al., 2025).', 'Selesai ditulis pada 5 Zulkaedah 1365H bersamaan 30 September 1946M (Mahmood et al., 2024).', 'Karya asli ini masih dalam bentuk manuskrip tulisan tangan dan belum pernah dicetak (Mahmood et al., 2024).', 'Ilmu Qiraat (Fokus Qiraat Hamzah)', '', 'Manuskrip ini mengandungi syarahan berkaitan Qiraat Hamzah yang berasaskan kitab matan al-Raudhat Fima Qara Hamzah al-Zayyat. Ia ditulis sepenuhnya dalam bahasa Arab, berbeza daripada karya lain yang lazimnya ditulis dalam tulisan Jawi (Mahmood et al., 2025). Manuskrip ini dihadiahkan kepada murid kanannya, Haji Ismail Mahmud al-Thailand (Mahmood et al., 2025).', 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Al-Durar Al-Wafirat Bi Halli Alfaz Al-Raudhat Fi Qiraati Al-Imam Hamzah Al-Zayyati');
-- Kelantan | manuskrip: Tuhfatul Al-Sibyan Fi Tajwid Al-Quran (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Tuhfatul Al-Sibyan Fi Tajwid Al-Quran', 'Syeikh Nuh Jamaluddin al-Kelantani', 'Cetakan asal: Matba’ah PERSAMA, Acheen Street, Pulau Pinang (Mahmood et al., 2024). Masih digunapakai di masjid-masjid sekitar Kelantan (Mahmood et al., 2024).', 'Sebelum tahun 1935M', 'Cetakan pertama pada tahun 1354H (1935M) dan mengalami ulang cetak berkali-kali (Mahmood et al., 2024).', 'Ilmu Tajwid al-Quran', '', 'Menggunakan susunan bahasa Melayu (Jawi klasik), ia menghuraikan 7 bab utama hukum tajwid secara komprehensif berserta dalil dari al-Quran dan hadis. Kitab ini menyenaraikan takrifan, contoh, hukum bacaan, dan faedah membaca al-Quran (Mahmood et al., 2024),,.', 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Tuhfatul Al-Sibyan Fi Tajwid Al-Quran');
-- Kelantan | manuskrip: Al-Durrah al-Muntakhabah Fi Riwayat Syu’bah (ulama #168)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Al-Durrah al-Muntakhabah Fi Riwayat Syu’bah', 'Syeikh Nuh Jamaluddin al-Kelantani', 'Cetakan asal dibuat di Matba’ah al-Majidiyyah, Mekah (Mahmood et al., 2024).', 'Sebelum tahun 1940M', 'Dicetak pertama kali pada 17 Zulhijjah 1358H (1940M) (Mahmood et al., 2024).', 'Ilmu Qiraat (Riwayat Syu''bah)', '', 'Karya yang menterjemahkan dan membahaskan ilmu Qiraat khusus memfokuskan kepada gaya bacaan Riwayat Syu''bah (Mahmood et al., 2024).', 168, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Al-Durrah al-Muntakhabah Fi Riwayat Syu’bah');
-- Kelantan | manuskrip: Penulisan Tafsir al-Quran di Kelantan Selepas Merdeka (Disertasi Sarja (ulama #235)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Penulisan Tafsir al-Quran di Kelantan Selepas Merdeka (Disertasi Sarjana / Master)', 'Nik Abdul Aziz bin Nik Mat', 'Perpustakaan Universiti Kebangsaan Malaysia (UKM), Bangi; Arkib Negara Malaysia; Rujukan silang di Universiti Malaya ("Intelektualisme dan Warisan Persuratan", n.d.).', 'Disiapkan pada tahun 1980 ("Intelektualisme dan Warisan Persuratan", n.d.).', 'N/A (Bentuk asal tesis akademik) ("Intelektualisme dan Warisan Persuratan", n.d.).', 'Pengajian Al-Quran dan Tafsir (Sejarah Intelektual / Persuratan Islam) ("Intelektualisme dan Warisan Persuratan", n.d.).', '', 'Disertasi ini menganalisis perkembangan penulisan tafsir di Kelantan pada fasa pasca-kemerdekaan. Ia menjejaki peralihan fokus pengajian pondok dari ilmu Fiqh dan Tauhid kepada pengajian tafsir, yang didorong oleh gerakan Islah dari Al-Azhar serta penterjemahan karya besar seperti Fi Zilal al-Quran ("Intelektualisme dan Warisan Persuratan", n.d.).', 235, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Penulisan Tafsir al-Quran di Kelantan Selepas Merdeka (Disertasi Sarjana / Master)');
-- Kelantan | manuskrip: Tafsir Al-Quran Nik Abdul Aziz Nik Mat (Koleksi Berjilid, cth: Surah A (ulama #235)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Tafsir Al-Quran Nik Abdul Aziz Nik Mat (Koleksi Berjilid, cth: Surah Al-Fatihah, Surah Hud, dll.)', 'Disampaikan oleh Nik Abdul Aziz Nik Mat (Disusun dan ditranskripsi oleh Ahmad Saifuddin Yusof)', 'Perpustakaan Negara Malaysia (PNM); Perpustakaan Awam Kelantan; Koleksi Pusat Kajian Pemikiran Tok Guru; dan kedai-kedai buku agama utama ("Intelektualisme dan Warisan Persuratan", n.d.).', 'Disampaikan melalui silsilah kuliah Jumaat selama lebih dua dekad ("Intelektualisme dan Warisan Persuratan", n.d.).', 'Diterbitkan secara intensif bermula tahun 2010 sehingga kini (termasuk terbitan anumerta) ("Intelektualisme dan Warisan Persuratan", n.d.).', 'Tafsir Al-Quran (Tafsir Ijmali dan Maudhu''i) ("Intelektualisme dan Warisan Persuratan", n.d.).', '', 'Mengandungi 13 karya primer yang merakamkan huraian tafsir yang bersifat pragmatik. Beliau menghubungkan ayat suci dengan realiti sosiopolitik semasa, pentadbiran awam, dan integriti menentang rasuah, menggunakan analogi mudah berasaskan kehidupan masyarakat Kelantan ("Intelektualisme dan Warisan Persuratan", n.d.).', 235, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Tafsir Al-Quran Nik Abdul Aziz Nik Mat (Koleksi Berjilid, cth: Surah Al-Fatihah, Surah Hud, dll.)');
-- Kelantan | manuskrip: Kitab Miftah al-Jannah (Kunci Syurga) (ulama #237)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Kitab Miftah al-Jannah (Kunci Syurga)', 'Tuan Guru Dato’ Haji Muhammad Nor bin Haji Ibrahim', 'Perpustakaan Negara Malaysia (PNM), Arkib Negara Malaysia (Kelantan), Perpustakaan Masjid Muhammadi, dan Koleksi Peribadi Keluarga Penambang (Historiografi dan Analisis Kodikologi, n.d.).', 'Anggaran 1935 – 1980 (Historiografi dan Analisis Kodikologi, n.d.).', 'Terdapat salinan tangan bertarikh sekitar 1952 dan 1965 oleh murid-murid di Pondok Penambang (Historiografi dan Analisis Kodikologi, n.d.).', 'Fiqah, Aqidah, Tasawuf', '', 'Merangkumi penjelasan asas agama, rukun iman, dan rukun Islam secara komprehensif. Bahagian Khatimah (Penutup) pula mengandungi nasihat kerohanian tentang adab menuntut ilmu dan kepentingan menjaga hati (Historiografi dan Analisis Kodikologi, n.d.).', 237, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Kitab Miftah al-Jannah (Kunci Syurga)');
-- Kelantan | manuskrip: Syarahan Al-Yawaqit wal-Jawahir (ulama #237)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Syarahan Al-Yawaqit wal-Jawahir', 'Tuan Guru Dato’ Haji Muhammad Nor bin Haji Ibrahim', 'PNM, Arkib Negara Malaysia, Perpustakaan Masjid Muhammadi, Koleksi Peribadi (Historiografi dan Analisis Kodikologi, n.d.).', 'Anggaran 1935 – 1980 (Historiografi dan Analisis Kodikologi, n.d.).', 'Sekitar 1952 dan 1965 (Historiografi dan Analisis Kodikologi, n.d.).', 'Tasawuf dan Akhlak', '', 'Karya terjemahan dan ulasan teks tasawuf. Ia menghuraikan konsep kerohanian seperti maqamat (kedudukan) tasawuf dan cara membersihkan jiwa daripada sifat mazmumah, dengan menggunakan metafora puitis berasaskan alam sekitar di Kelantan (Historiografi dan Analisis Kodikologi, n.d.).', 237, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Syarahan Al-Yawaqit wal-Jawahir');
-- Kelantan | manuskrip: Koleksi Fatwa Penambang (Fatwa-Fatwa Mufti Kelantan) (ulama #237)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Koleksi Fatwa Penambang (Fatwa-Fatwa Mufti Kelantan)', 'Tuan Guru Dato’ Haji Muhammad Nor bin Haji Ibrahim', 'Arkib Majlis Agama Islam dan Adat Istiadat Melayu Kelantan (MAIK), PNM, Koleksi Peribadi (Historiografi dan Analisis Kodikologi, n.d.; Tradisi Intelektual Kelantan, n.d.).', 'Dihasilkan terutamanya ketika menjawat jawatan Mufti Kelantan (anggaran 1935 - 1980) (Historiografi dan Analisis Kodikologi, n.d.).', '-', 'Fiqah (Perundangan Islam, Muamalat, Munakahat)', '', 'Merekodkan panduan hukum harian masyarakat seperti urusan rumah tangga, pembahagian harta, dan isu baharu seperti penggunaan radio. Ia menitikberatkan konsep maslahah bersandarkan teks muktabar Mazhab Syafi''i berserta keputusan hukum yang sangat pragmatik (Historiografi dan Analisis Kodikologi, n.d.; Tradisi Intelektual Kelantan, n.d.).', 237, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Koleksi Fatwa Penambang (Fatwa-Fatwa Mufti Kelantan)');
-- Kelantan | manuskrip: Tafsir Surah al-Fatihah dan Juzuk Amma (Nota Tafsir) (ulama #237)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Tafsir Surah al-Fatihah dan Juzuk Amma (Nota Tafsir)', 'Tuan Guru Dato’ Haji Muhammad Nor bin Haji Ibrahim', 'PNM dan Koleksi Peribadi (Tradisi Intelektual Kelantan, n.d.).', 'Fasa kematangan: 1940-an - 1950-an (Tradisi Intelektual Kelantan, n.d.).', 'Fasa cetakan awal/semakan: 1960-an - 1970-an (Tradisi Intelektual Kelantan, n.d.).', 'Tafsir Al-Quran', '', 'Ia dianggap sebagai karya agung beliau yang menghuraikan surah-surah lazim secara Tahlili. Mengintegrasikan rujukan muktabar (Tafsir al-Jalalayn, al-Baidawi), ilmu linguistik (nahu Arab), dan hadis, serta menghubungkan pengajaran ibrah dengan realiti kehidupan masyarakat Melayu tempatan (Tradisi Intelektual Kelantan, n.d.).', 237, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Tafsir Surah al-Fatihah dan Juzuk Amma (Nota Tafsir)');
-- Kelantan | manuskrip: Suluhan Darul Naim Bagi Penuntut Bacaan Nafi’ Bin Abi Na’im (ulama #237)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Suluhan Darul Naim Bagi Penuntut Bacaan Nafi’ Bin Abi Na’im', 'Muhammad Nur Mufti Hj Ibrahim', 'Cetakan Khazanah Al-Fataniyyah (066 Tok Senggora, 2014).', 'Tidak dinyatakan.', 'Dicetak pada tahun 2004 (066 Tok Senggora, 2014).', 'Ilmu Qiraat / Tajwid', '', 'Buku rujukan khusus yang disusun untuk membimbing penuntut ilmu mendalami kaedah dan kaedah bacaan al-Quran berasaskan riwayat Nafi'' bin Abi Na''im (066 Tok Senggora, 2014).', 237, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Suluhan Darul Naim Bagi Penuntut Bacaan Nafi’ Bin Abi Na’im');
-- Kelantan | manuskrip: Persediaan Bagi Sekalian Mukallaf (ulama #172)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Persediaan Bagi Sekalian Mukallaf', 'Tuan Guru Haji Abdullah bin Haji Abdul Rahman', 'Madrasah Al-Rahmaniah Lubuk Tapah, Pasir Mas, Kelantan; Arkib Digital Internet Archive (Persediaan Bagi Sekelian Mukallaf, 2021; Tradisi Intelektual, n.d.).', 'Tahun 1967, dikarang sekembali beliau daripada Makkah (Mudir Pondok Lubuk Tapah, 2009; Tradisi Intelektual, n.d.).', 'Dicetak dalam format "kitab kuning". Salinan digital telah dimuat naik ke arkib digital pada tahun 2021 (Persediaan Bagi Sekelian Mukallaf, 2021; Tradisi Intelektual, n.d.).', 'Ilmu Tauhid / Aqidah dan Himpunan Doa / Amalan (Mudir Pondok Lubuk Tapah, 2009; Persediaan Bagi Sekelian Mukallaf, 2021).', '', 'Sebuah risalah pemurnian akidah Ahli Sunnah Wal Jamaah yang membicarakan Sifat Dua Puluh dan ulasan mendalam mengenai hakikat mustahil bagi zat Allah. Ia turut memuatkan fadhilat serta pelbagai amalan doa harian, termasuk doa solat hajat dalam bahasa Melayu, yang melambangkan integrasi antara iman dan amal (Mudir Pondok Lubuk Tapah, 2009; Persediaan Bagi Sekelian Mukallaf, 2021; Tradisi Intelektual, n.d.).', 172, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Persediaan Bagi Sekalian Mukallaf');
-- Kelantan | manuskrip: Risalah Doa-doa (juga dikenali sebagai Ini Risalah Wirid Dan Doa) (ulama #172)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Risalah Doa-doa (juga dikenali sebagai Ini Risalah Wirid Dan Doa)', 'Tuan Guru Haji Abdullah bin Haji Abdul Rahman', 'Simpanan keluarga waris; Perpustakaan Pondok Lubuk Tapah (Tradisi Intelektual, n.d.).', 'Tahun 1965, ditulis semasa beliau masih berada di Makkah (Mudir Pondok Lubuk Tapah, 2009; Tradisi Intelektual, n.d.).', 'Terdapat dalam bentuk manuskrip asal (tulisan tangan) dan juga salinan cetakan awal (Tradisi Intelektual, n.d.).', 'Tasawuf Amali / Wirid dan Doa (Tradisi Intelektual, n.d.).', '', 'Memuatkan pelbagai amalan doa dan wirid yang dikumpulkan oleh beliau dari guru-gurunya di Makkah. Ia sering dirujuk oleh masyarakat untuk amalan perlindungan diri, penerang hati bagi pelajar, serta doa-doa khusus untuk kesihatan dan perubatan Islam (jampi air penawar) (Mudir Pondok Lubuk Tapah, 2009; Tradisi Intelektual, n.d.).', 172, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Risalah Doa-doa (juga dikenali sebagai Ini Risalah Wirid Dan Doa)');
-- Pulau Pinang | sultan: Sultan Ahmad Tajuddin Mukarram Shah ibni Sultan Zainal Rashid Mu'adzam
INSERT INTO `sultans` (`nama_sultan`, `gelaran`, `jajahan_takluk`, `tempoh_pemerintahan`, `susur_galur`, `tarikh_lahir`, `tarikh_mangkat`, `pendidikan`, `sumbangan`, `isteri`, `anak`, `ulama_sezaman_teks`, `lokasi_istana`, `lokasi_makam`, `negeri_id`, `gambar`, `foto_tambahan`, `created_at`, `updated_at`) SELECT 'Sultan Ahmad Tajuddin Mukarram Shah ibni Sultan Zainal Rashid Mu''adzam Shah I Sultan Kedah ke-24', NULL, NULL, '1854–1879', NULL, NULL, '22 Jun 1879 (umur 46/47)', NULL, NULL, 'Wan Jah binti Luang Nik Abidin
Wan Hajar binti Wan Ismail', 'Sultan Zainal Rashid Mu''adzam Shah II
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
Tunku Mardhiah', NULL, NULL, NULL, 9, (SELECT g FROM (SELECT `gambar` AS g FROM `sultans` WHERE `sultan_id` = 316) x), (SELECT f FROM (SELECT `foto_tambahan` AS f FROM `sultans` WHERE `sultan_id` = 316) y), NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sultans` WHERE `nama_sultan` = 'Sultan Ahmad Tajuddin Mukarram Shah ibni Sultan Zainal Rashid Mu''adzam Shah I Sultan Kedah ke-24' AND `negeri_id` = 9);
-- Perak | manuskrip: Kasyful Asrar (ulama #214)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Kasyful Asrar', 'Syeikh Muhammad Saleh Al-Minankabawi. Nota: Untuk karya Mawa''izhul Badi''ah, beliau meringkaskannya daripada karya asal Syeikh Abdur Rauf bin Ali al-Fansuri', NULL, '- Kasyful Asrar: Selasa, 27 Safar 1344 Hijrah.
- Mawa''izhul Badi''ah: 24 Muharam 1335 Hijrah.
- Jalan Kematian: 14 Jamadil Akhir 1344 Hijrah.
- Nashihatul Mubtadi: Dicetak pertama kali pada 1346 Hijrah / 1927 Masihi.
(Iskandar Zulqarnain, 2020).', 'Tiada maklumat manuskrip salinan ditemui di dalam sumber. Sumber bagaimanapun merekodkan karya-karya ini telah dicetak dan diterbitkan (contohnya oleh Maktabah wa Mathba''ah Al-Ahmadiah, Singapura) (Iskandar Zulqarnain, 2020).', '- Kasyful Asrar: Tasawuf hakikat atau tasawuf falsafi.
- Mawa''izhul Badi''ah: Akhlak dan nasihat.
- Nashihatul Mubtadi: Akidah (Iman) dan agama.
(Iskandar Zulqarnain, 2020; Tradisi Kesultanan, t.t.).', '2. Mawa''izhul Badi''ah
3. Jalan Kematian
4. Nashihatul Mubtadi
(Iskandar Zulqarnain, 2020; Tradisi Kesultanan, t.t.)', '- Kasyful Asrar: Membicarakan secara mendalam tentang ilmu tasawuf falsafi dan hakikat. Kitab ini sangat terkenal sehingga dicetak sebanyak 29 kali dan pernah ditahqiq serta diterjemahkan ke dalam bahasa Indonesia dengan judul Menyingkap Rahasia Agama dan Tasawuf (Iskandar Zulqarnain, 2020).
- Mawa''izhul Badi''ah: Mengandungi ringkasan tentang nasihat dan akhlak yang berguna untuk umat Islam (Iskandar Zulqarnain, 2020).
- Nashihatul Mubtadi: Sarat dengan pelbagai nasihat bagi memastikan keteguhan pegangan dalam beragama Islam dan keimanan (Iskandar Zulqarnain, 2020).', 214, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Kasyful Asrar');
-- Perak | manuskrip: Catatan pengajian lisan di majlis taklim (ulama #219)
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `ulama_id`, `created_at`, `updated_at`) SELECT 'Catatan pengajian lisan di majlis taklim', 'Usman Perak bertindak sebagai penyampai ilmu secara lisan, manakala dokumen dan nota di atas dicatat atau dikarang oleh anak-anak muridnya serta pencatat biografi yang mengkaji sejarah ulama Melayu', 'Catatan ilmunya tersebar di kalangan murid-muridnya dalam majlis-majlis taklim di kawasan Sawah Besar, Rawa Buaya, dan Basmol, Jakarta (
Analisis Terperinci Legasi Intelektual, t.t.).', 'Sekitar tahun 1955 hingga awal tahun 1970-an, selari dengan tempoh kedatangan dan aktiviti dakwah beliau di Tanah Betawi (Jakarta) (
Analisis Terperinci Legasi Intelektual, t.t.).', 'Tiada maklumat spesifik mengenai tarikh catatan ini disalin di dalam sumber
(Analisis Terperinci Legasi Intelektual, t.t.).', 'Fiqh
, Ilmu Hisab (astronomi Islam / penentuan kalendar), dan Sejarah/Biografi (Analisis Terperinci Legasi Intelektual, t.t.).', '2.
Sanad Fikih NU hingga Rasulullah SAW (dokumen rantaian transmisi keilmuan).
3. Biografi Ulama Melayu (naskhah pendek mendokumentasikan ulama asal Malaysia) (Analisis Terperinci Legasi Intelektual, t.t.).', 'Usman Perak memindahkan ilmu pengiraannya yang tepat dalam bidang hisab (seperti menentukan awal Ramadan dan Aidilfitri) serta huraian hukum fiqh melalui gaya pidato lisan yang sangat hebat (
Analisis Terperinci Legasi Intelektual, t.t.). Ilmu tersebut kemudiannya dirakam menerusi catatan murid-muridnya. Kedudukan intelek beliau turut direkodkan di dalam dokumen rantaian sanad fiqh, manakala kaedah dakwah dan karismanya didokumentasikan ke dalam naskhah Biografi Ulama Melayu sebagai warisan kebangkitan umat di Jakarta (Analisis Terperinci Legasi Intelektual, t.t.).', 219, NOW(), NOW() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Catatan pengajian lisan di majlis taklim');

-- 5. Padam rekod yang tiada dalam dokumen
DELETE FROM `manuskrips` WHERE `id` = 289; -- Johor: Tuan Guru Haji Mohd Lazim
DELETE FROM `manuskrips` WHERE `id` = 224; -- Kelantan: Tasawuf / Rahsia Asma'
DELETE FROM `manuskrips` WHERE `id` = 226; -- Kelantan: Amalan Hikmah
DELETE FROM `manuskrips` WHERE `id` = 228; -- Kelantan: Sejarah / Geografi Islam
DELETE FROM `manuskrips` WHERE `id` = 230; -- Kelantan: Sejarah Islam / Dakwah
DELETE FROM `manuskrips` WHERE `id` = 232; -- Kelantan: Sejarah / Panduan Ibadah Haji
DELETE FROM `manuskrips` WHERE `id` = 234; -- Kelantan: Jawi Nusantara. (2014). Syeikh Muhammad Salleh al-Kalantani.
DELETE FROM `manuskrips` WHERE `id` = 299; -- Negeri Sembilan: Silsilah Thariqah An-Naqsyabandiyah
DELETE FROM `manuskrips` WHERE `id` = 316; -- Perak: 
DELETE FROM `manuskrips` WHERE `id` = 287; -- Pulau Pinang: Karya Haji Wan Ishak (musnah dalam kebakaran)
DELETE FROM `manuskrips` WHERE `id` = 288; -- Pulau Pinang: intelektualisme Islam di Pulau Pinang dan wilayah utara: Ana
DELETE FROM `manuskrips` WHERE `id` = 313; -- Pulau Pinang: Terbitan Haji Abdullah Nordin Ar-Rawi: Fath al-Mubin, Bisyar
DELETE FROM `manuskrips` WHERE `id` = 309; -- Selangor: Aqidatul Iman
DELETE FROM `manuskrips` WHERE `id` = 1; -- Terengganu: Judul Kitab/Manuskrip
DELETE FROM `manuskrips` WHERE `id` = 2; -- Terengganu: Himpunan 41 Risalah
DELETE FROM `manuskrips` WHERE `id` = 3; -- Terengganu: Kitab Zammud Dunia
DELETE FROM `manuskrips` WHERE `id` = 4; -- Terengganu: Kitab berkaitan martabat tujuh dan simbolisme tasawuf
DELETE FROM `manuskrips` WHERE `id` = 5; -- Terengganu: Kanz al-‘Ula
DELETE FROM `manuskrips` WHERE `id` = 6; -- Terengganu: Nazam
DELETE FROM `manuskrips` WHERE `id` = 7; -- Terengganu: Akidah Islam
DELETE FROM `manuskrips` WHERE `id` = 8; -- Terengganu: Al-Durrah al-Fakbirah
DELETE FROM `manuskrips` WHERE `id` = 10; -- Terengganu: Terjemahan Syahadah
DELETE FROM `manuskrips` WHERE `id` = 11; -- Terengganu: Tahliyatu al-Unildan
DELETE FROM `manuskrips` WHERE `id` = 14; -- Terengganu: Al-Fawaid Fi al-Salah wa ‘Awaid wa Fath al-Malik al-Majid
DELETE FROM `manuskrips` WHERE `id` = 15; -- Terengganu: Fatwa pengharaman rokok
DELETE FROM `manuskrips` WHERE `id` = 16; -- Terengganu: Kelebihan keluarga Nabi
DELETE FROM `manuskrips` WHERE `id` = 17; -- Terengganu: Terjemahan & huraian Ratib al-Hadad
DELETE FROM `manuskrips` WHERE `id` = 18; -- Terengganu: Panduan hukum nikah
DELETE FROM `manuskrips` WHERE `id` = 19; -- Terengganu: Kompilasi wirid dan doa harian
DELETE FROM `manuskrips` WHERE `id` = 20; -- Terengganu: Banyak karya terjemahan dan penulisan dalam bahasa Arab
DELETE FROM `manuskrips` WHERE `id` = 22; -- Terengganu: Kitab tasawuf terbesar & terawal Melayu
DELETE FROM `manuskrips` WHERE `id` = 23; -- Terengganu: Fiqah (Panduan solat Jumaat)
DELETE FROM `manuskrips` WHERE `id` = 24; -- Terengganu: Kayfiyat al-Niyyat
DELETE FROM `manuskrips` WHERE `id` = 25; -- Terengganu: Berasaskan Ihya Ulumiddin
DELETE FROM `manuskrips` WHERE `id` = 26; -- Terengganu: Usuluddin & Fiqah
DELETE FROM `manuskrips` WHERE `id` = 194; -- Terengganu: Tempat Minum Air yang Bersih pada Menyatakan Isyarat Tasawuf
DELETE FROM `manuskrips` WHERE `id` = 197; -- Terengganu: Sifat Nabi Muhammad
DELETE FROM `manuskrips` WHERE `id` = 198; -- Terengganu: Jawahir al-Saniyyah
DELETE FROM `manuskrips` WHERE `id` = 200; -- Terengganu: Uqud al-Durratayn
DELETE FROM `manuskrips` WHERE `id` = 202; -- Terengganu: Masalah Fiqh
DELETE FROM `manuskrips` WHERE `id` = 203; -- Terengganu: Hukum Sembahyang
DELETE FROM `manuskrips` WHERE `id` = 204; -- Terengganu: Tanbih al-Ghafilin
DELETE FROM `manuskrips` WHERE `id` = 205; -- Terengganu: Targhib al-‘Ibad Fi Qiraah Ratib al-Hadad
DELETE FROM `manuskrips` WHERE `id` = 206; -- Terengganu: Husul el-Ngjah fi Ahkam al-Nikah
DELETE FROM `manuskrips` WHERE `id` = 209; -- Terengganu: Risalah Naql
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 191;
DELETE FROM `sultans` WHERE `sultan_id` = 191; -- Johor: Sultan Alauddin Riayat Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 383;
DELETE FROM `sultans` WHERE `sultan_id` = 383; -- Kedah: Sultan Mudzaffar Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 384;
DELETE FROM `sultans` WHERE `sultan_id` = 384; -- Kedah: Sultan Mu'adzam Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 385;
DELETE FROM `sultans` WHERE `sultan_id` = 385; -- Kedah: Sultan Muhammad Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 386;
DELETE FROM `sultans` WHERE `sultan_id` = 386; -- Kedah: Sultan Muzzil Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 387;
DELETE FROM `sultans` WHERE `sultan_id` = 387; -- Kedah: Sultan Mahmud Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 388;
DELETE FROM `sultans` WHERE `sultan_id` = 388; -- Kedah: Sultan Ibrahim Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 389;
DELETE FROM `sultans` WHERE `sultan_id` = 389; -- Kedah: Sultan Sulaiman Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 390;
DELETE FROM `sultans` WHERE `sultan_id` = 390; -- Kedah: Sultan Ataullah Muhammad Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 391;
DELETE FROM `sultans` WHERE `sultan_id` = 391; -- Kedah: Sultan Muhammad Jiwa Zainal Adilin Mu'adzam Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 392;
DELETE FROM `sultans` WHERE `sultan_id` = 392; -- Kedah: Sultan Mahmud Shah II
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 393;
DELETE FROM `sultans` WHERE `sultan_id` = 393; -- Kedah: Sultan Mudzaffar Shah III
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 394;
DELETE FROM `sultans` WHERE `sultan_id` = 394; -- Kedah: Sultan Sulaiman Shah II
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 395;
DELETE FROM `sultans` WHERE `sultan_id` = 395; -- Kedah: Sultan Rijaluddin Muhammad Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 396;
DELETE FROM `sultans` WHERE `sultan_id` = 396; -- Kedah: Sultan Muhyiddin Mansur Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 397;
DELETE FROM `sultans` WHERE `sultan_id` = 397; -- Kedah: Sultan Dziaddin Mukarram Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 398;
DELETE FROM `sultans` WHERE `sultan_id` = 398; -- Kedah: Sultan Ataullah Muhammad Shah II
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 399;
DELETE FROM `sultans` WHERE `sultan_id` = 399; -- Kedah: Sultan Abdullah Mu'adzam Shah
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 400;
DELETE FROM `sultans` WHERE `sultan_id` = 400; -- Kedah: Sultan Ahmad Tajuddin Halim Shah I
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 401;
DELETE FROM `sultans` WHERE `sultan_id` = 401; -- Kedah: Sultan Sallehuddin
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 236;
DELETE FROM `sultans` WHERE `sultan_id` = 236; -- Perak: Sultan Mansur Shah II
DELETE FROM `sultan_ulama` WHERE `sultan_id` = 259;
DELETE FROM `sultans` WHERE `sultan_id` = 259; -- Perlis: Tuan Syed Harun Jamalullail
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 100;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 100;
DELETE FROM `ulamas` WHERE `ulama_id` = 100; -- Negeri Sembilan: Mufti Pertama Negeri Sembilan (1950-1964)
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 102;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 102;
DELETE FROM `ulamas` WHERE `ulama_id` = 102; -- Negeri Sembilan: Dato’ Haji Abdullah bin Haji Sijang
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 103;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 103;
DELETE FROM `ulamas` WHERE `ulama_id` = 103; -- Negeri Sembilan: Tuan Haji Maarof bin Yaakob
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 198;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 198;
DELETE FROM `ulamas` WHERE `ulama_id` = 198; -- Negeri Sembilan: Dato' Haji Mohd Murtadza bin Syeikh Haji Ahmad
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 200;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 200;
DELETE FROM `ulamas` WHERE `ulama_id` = 200; -- Negeri Sembilan: Tuan Guru Dr. Haji Jahid bin Haji Sidek al-Khalidi
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 201;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 201;
DELETE FROM `ulamas` WHERE `ulama_id` = 201; -- Negeri Sembilan: Dato' Haji Mohd Yusof bin Haji Ahmad
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 266;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 266;
DELETE FROM `ulamas` WHERE `ulama_id` = 266; -- Pulau Pinang: Nama belum disahkan
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 286;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 286;
DELETE FROM `ulamas` WHERE `ulama_id` = 286; -- Sarawak: Kipli Hj. Yassin
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 156;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 156;
DELETE FROM `ulamas` WHERE `ulama_id` = 156; -- Selangor: Nama belum disahkan
UPDATE `sultans` SET `ulama_id` = NULL WHERE `ulama_id` = 251;
DELETE FROM `sultan_ulama` WHERE `ulama_id` = 251;
DELETE FROM `ulamas` WHERE `ulama_id` = 251; -- Selangor: Nama belum disahkan

COMMIT;
