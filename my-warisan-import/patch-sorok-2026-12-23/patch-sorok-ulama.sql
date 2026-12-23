-- patch-sorok-ulama.sql — 2026-12-23
-- Sorokkan 6 profil ulama yang TIADA dalam tab Ulama Google Doc (profil pengarang manuskrip sahaja),
-- supaya bilangan ulama di laman sama dengan doc: Melaka 5, Negeri Sembilan 2, Perak 6.
--
-- Rekod TIDAK dipadam: manuskrip mendapat negerinya melalui ulama. Jika dipadam, 14 manuskrip
-- akan hilang dari dashboard Melaka / N9 / Perak. Perlu kod paparan v8 (kod-paparan-v8.zip).
-- Selamat dijalankan lebih sekali. Untuk batal: UPDATE ulamas SET disembunyikan = 0 WHERE ulama_id IN (...);
SET NAMES utf8mb4;

-- 1. Tambah kolum `disembunyikan` (dilangkau jika sudah ada)
SET @ada := (SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ulamas' AND COLUMN_NAME = 'disembunyikan');
SET @sql := IF(@ada = 0, 'ALTER TABLE `ulamas` ADD COLUMN `disembunyikan` TINYINT(1) NOT NULL DEFAULT 0', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- 2. Sorokkan 6 profil
-- Melaka #276 Syeikh Abdul Lathif Tambi bin Haji Tambi  (pengarang 3 manuskrip Melaka)
-- Melaka #278 Syed Sheikh bin Ahmad al-Hadi             (pengarang 3 manuskrip Melaka)
-- N9     #99  Tuan Haji Ahmad bin Mohd Said             (pengarang 1 manuskrip N9)
-- N9     #199 Tuan Guru Haji Ibrahim bin Mohd Dahan     (pengarang 2 manuskrip N9)
-- N9     #202 Syeikh Haji Ahmad bin Syeikh Haji Muhammad Said (pengarang 4 manuskrip N9)
-- Perak  #269 "Nama belum disahkan"                     (pengarang 1 manuskrip Perak)
UPDATE `ulamas` SET `disembunyikan` = 1 WHERE `ulama_id` IN (276, 278, 99, 199, 202, 269);

-- 3. Semakan: patut keluar 6 baris, semua disembunyikan = 1
SELECT ulama_id, nama_ulama, negeri_id, disembunyikan FROM ulamas WHERE ulama_id IN (276, 278, 99, 199, 202, 269);
