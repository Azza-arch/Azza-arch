-- patch-potong-akhir.sql — 2026-12-18
-- Pulihkan 2 medan sultan yang terpotong pada 255 aksara (dari import lama).
-- Teks penuh diambil dari Google Doc. Hanya berubah jika medan masih tepat 255 aksara (selamat dijalankan semula).
-- Pahang TIDAK disentuh.
SET NAMES utf8mb4;
ALTER TABLE sultans MODIFY anak LONGTEXT NULL, MODIFY sumbangan LONGTEXT NULL;
START TRANSACTION;
UPDATE sultans SET anak = 'Sultan Zainal Rashid Mu''adzam Shah II\nTunku Kassim\nSultan Abdul Hamid Halim Shah\nTunku Abdul Jalil\nTunku Azhari\nTunku Abdul Aziz\nTunku Zainal Abidin\nTunku Jiwa\nTunku Mahmud\nTunku Fatimah\nTunku Aminah\nTunku Jahara\nTunku Rokiah\nTunku Hafsah\nTunku Asiah\nTunku Mardhiah', updated_at = NOW()
 WHERE sultan_id = 316 AND negeri_id = 2 AND CHAR_LENGTH(anak) = 255;
UPDATE sultans SET sumbangan = 'Baginda seorang yang mementingkan kedamaian dan sangat mengasihi ulama. Baginda juga bertanggungjawab menghapuskan sistem hamba/teman dalam masyarakat tempatan pada 8 Mac 1904, ke arah keadilan sejagat (Ahmad Bazri Mokhtar & Mohd Rosli Saludin, 2022).', updated_at = NOW()
 WHERE sultan_id = 406 AND negeri_id = 5 AND CHAR_LENGTH(sumbangan) = 255;
COMMIT;
-- Semakan: kedua-dua baris patut tunjuk panjang > 255 (316) dan 251 (406)
SELECT sultan_id, CHAR_LENGTH(anak) AS panjang_anak, CHAR_LENGTH(sumbangan) AS panjang_sumbangan FROM sultans WHERE sultan_id IN (316,406);
