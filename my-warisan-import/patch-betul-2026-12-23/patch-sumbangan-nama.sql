-- patch-sumbangan-nama.sql
-- 8 sultan yang medan Sumbangan berisi NAMA sultan (sisa import lama). Google Doc tulis 'Tiada maklumat'.
-- Medan dikosongkan, jadi slaid Sumbangan tidak dipaparkan. Hanya berubah jika nilai masih pendek seperti nama (≤ 80 aksara, tiada titik); selamat diulang. Doc disemak: semua 8 'Tiada maklumat'.
SET NAMES utf8mb4;
START TRANSACTION;
-- Perak #234 Sultan Alauddin Shah
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 234 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Selangor #268 Sultan Ibrahim Shah
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 268 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Perak #237 Sultan Sallehuddin
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 237 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Selangor #305 Raja Lumu
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 305 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Selangor #308 Sultan Hisamuddin Alam Shah ibni almarhum Sultan Alauddin Sulaiman Shah
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 308 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Perak #235 Sultan Mukaddam Shah
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 235 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Selangor #307 Sultan Muhammad Shah
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 307 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
-- Perak #232 Sultan Ahmad Tajuddin Shah (Sumbangan berisi 'Raja Ahmad Tajuddin Shah'; doc: Tiada maklumat)
UPDATE `sultans` SET `sumbangan` = NULL, `updated_at` = NOW() WHERE `sultan_id` = 232 AND CHAR_LENGTH(TRIM(`sumbangan`)) <= 80 AND `sumbangan` NOT LIKE '%.%';
COMMIT;
SELECT sultan_id, nama_sultan, sumbangan FROM sultans WHERE sultan_id IN (232,234,268,237,305,308,235,307);
