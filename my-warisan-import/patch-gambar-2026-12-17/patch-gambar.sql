-- My Warisan: patch gambar dari Google Doc, 2026-12-17.
-- Menambah gambar yang ada dalam Google Doc tetapi belum dipaparkan di laman live.
-- Hanya rekod yang disenaraikan di bawah disentuh. Selamat diimport lebih sekali.
SET NAMES utf8mb4;
START TRANSACTION;

-- Johor | manuskrip #249 Bughyat al-Ani fi Hurufil Ma'ani | dokumen 1 gambar, live 0, ditambah 1
UPDATE `manuskrips` SET `gambar_manuskrip` = 'manuskrip/bughyat-al-ani-fi-hurufil-ma-ani-249-doc1.webp' WHERE `id` = 249;

-- Johor | sultan #404 Sultan Iskandar ibni Sultan Ismail | dokumen 1 gambar, live 1, ditambah 1
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-iskandar-ibni-sultan-ismail-404-doc1.webp') WHERE `sultan_id` = 404 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-iskandar-ibni-sultan-ismail-404-doc1.webp%');

-- Johor | sultan #403 Sultan Abu Bakar Ibn Daeng Ibrahim | dokumen 5 gambar, live 4, ditambah 1
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-abu-bakar-ibn-daeng-ibrahim-403-doc1.webp') WHERE `sultan_id` = 403 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-abu-bakar-ibn-daeng-ibrahim-403-doc1.webp%');

-- Johor | sultan #193 Sultan Ibrahim ibni Almarhum Sultan Abu Bakar | dokumen 2 gambar, live 1, ditambah 1
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-ibrahim-ibni-almarhum-sultan-abu-bakar-193-doc1.webp') WHERE `sultan_id` = 193 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-ibrahim-ibni-almarhum-sultan-abu-bakar-193-doc1.webp%');

-- Johor | ulama #240 Tuan Guru Haji Abu Bakar al-Muari | dokumen 13 gambar, live 13, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/tuan-guru-haji-abu-bakar-al-muari-240-doc1.webp') WHERE `ulama_id` = 240 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%tuan-guru-haji-abu-bakar-al-muari-240-doc1.webp%');

-- Kedah | ulama #109 Haji Muhammad Salleh bin Haji Hashim | dokumen 2 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-muhammad-salleh-bin-haji-hashim-109-doc1.webp') WHERE `ulama_id` = 109 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-muhammad-salleh-bin-haji-hashim-109-doc1.webp%');

-- Kedah | ulama #108 Haji Wan Ibrahim bin Wan Abdul Kadir | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/haji-wan-ibrahim-bin-wan-abdul-kadir-108-doc1.webp' WHERE `ulama_id` = 108;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-wan-ibrahim-bin-wan-abdul-kadir-108-doc2.webp') WHERE `ulama_id` = 108 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-wan-ibrahim-bin-wan-abdul-kadir-108-doc2.webp%');

-- Kedah | ulama #106 Haji Muhammad Said Yan | dokumen 4 gambar, live 1, ditambah 3
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-muhammad-said-yan-106-doc1.webp') WHERE `ulama_id` = 106 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-muhammad-said-yan-106-doc1.webp%');
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-muhammad-said-yan-106-doc2.webp') WHERE `ulama_id` = 106 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-muhammad-said-yan-106-doc2.webp%');
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-muhammad-said-yan-106-doc3.webp') WHERE `ulama_id` = 106 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-muhammad-said-yan-106-doc3.webp%');

-- Kedah | ulama #113 Syeikh Ismail bin Haji Muhammad Salleh | dokumen 2 gambar, live 2, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/syeikh-ismail-bin-haji-muhammad-salleh-113-doc1.webp') WHERE `ulama_id` = 113 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%syeikh-ismail-bin-haji-muhammad-salleh-113-doc1.webp%');

-- Negeri Sembilan | sultan #229 Tuanku Muhriz ibni Almarhum Tuanku Munawir | dokumen 1 gambar, live 0, ditambah 1
UPDATE `sultans` SET `gambar` = 'sultan/tuanku-muhriz-ibni-almarhum-tuanku-munawir-229-doc1.webp' WHERE `sultan_id` = 229;

-- Pahang | sultan #379 Sultan Abdullah Al-Mu'tassim Billah Shah | dokumen 1 gambar, live 0, ditambah 1
UPDATE `sultans` SET `gambar` = 'sultan/sultan-abdullah-al-mu-tassim-billah-shah-379-doc1.webp' WHERE `sultan_id` = 379;

-- Pahang | sultan #421 Sultan Sir Abu Bakar Ri'ayatuddin Al-Mu'azzam Shah | dokumen 2 gambar, live 0, ditambah 2
UPDATE `sultans` SET `gambar` = 'sultan/sultan-sir-abu-bakar-ri-ayatuddin-al-mu-azzam-shah-421-doc1.webp' WHERE `sultan_id` = 421;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-sir-abu-bakar-ri-ayatuddin-al-mu-azzam-shah-421-doc2.webp') WHERE `sultan_id` = 421 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-sir-abu-bakar-ri-ayatuddin-al-mu-azzam-shah-421-doc2.webp%');

-- Pahang | sultan #420 Sultan Mahmud Ibni Almarhum Sultan Ahmad | dokumen 2 gambar, live 0, ditambah 2
UPDATE `sultans` SET `gambar` = 'sultan/sultan-mahmud-ibni-almarhum-sultan-ahmad-420-doc1.webp' WHERE `sultan_id` = 420;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-mahmud-ibni-almarhum-sultan-ahmad-420-doc2.webp') WHERE `sultan_id` = 420 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-mahmud-ibni-almarhum-sultan-ahmad-420-doc2.webp%');

-- Pahang | sultan #422 Sultan Haji Ahmad Shah Al-Musta'in Billah | dokumen 2 gambar, live 0, ditambah 2
UPDATE `sultans` SET `gambar` = 'sultan/sultan-haji-ahmad-shah-al-musta-in-billah-422-doc1.webp' WHERE `sultan_id` = 422;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-haji-ahmad-shah-al-musta-in-billah-422-doc2.webp') WHERE `sultan_id` = 422 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-haji-ahmad-shah-al-musta-in-billah-422-doc2.webp%');

-- Pahang | sultan #382 Sultan Abdullah Ri'ayatuddin Al-Mustafa Billah Shah | dokumen 3 gambar, live 0, ditambah 3
UPDATE `sultans` SET `gambar` = 'sultan/sultan-abdullah-ri-ayatuddin-al-mustafa-billah-sha-382-doc1.webp' WHERE `sultan_id` = 382;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-abdullah-ri-ayatuddin-al-mustafa-billah-sha-382-doc2.webp') WHERE `sultan_id` = 382 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-abdullah-ri-ayatuddin-al-mustafa-billah-sha-382-doc2.webp%');
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-abdullah-ri-ayatuddin-al-mustafa-billah-sha-382-doc3.webp') WHERE `sultan_id` = 382 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-abdullah-ri-ayatuddin-al-mustafa-billah-sha-382-doc3.webp%');

-- Pahang | sultan #419 Sultan Ahmad Al-Mu'adzam Shah | dokumen 2 gambar, live 0, ditambah 2
UPDATE `sultans` SET `gambar` = 'sultan/sultan-ahmad-al-mu-adzam-shah-419-doc1.webp' WHERE `sultan_id` = 419;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/sultan-ahmad-al-mu-adzam-shah-419-doc2.webp') WHERE `sultan_id` = 419 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%sultan-ahmad-al-mu-adzam-shah-419-doc2.webp%');

-- Pahang | ulama #255 Kadi Ibrahim bin Hurairah | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/kadi-ibrahim-bin-hurairah-255-doc1.webp' WHERE `ulama_id` = 255;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/kadi-ibrahim-bin-hurairah-255-doc2.webp') WHERE `ulama_id` = 255 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%kadi-ibrahim-bin-hurairah-255-doc2.webp%');

-- Pahang | ulama #209 Haji Ishak bin Muhammad Arif | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/haji-ishak-bin-muhammad-arif-209-doc1.webp' WHERE `ulama_id` = 209;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-ishak-bin-muhammad-arif-209-doc2.webp') WHERE `ulama_id` = 209 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-ishak-bin-muhammad-arif-209-doc2.webp%');

-- Pahang | ulama #229 Haji Uthman bin Haji Senik | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/haji-uthman-bin-haji-senik-229-doc1.webp' WHERE `ulama_id` = 229;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-uthman-bin-haji-senik-229-doc2.webp') WHERE `ulama_id` = 229 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-uthman-bin-haji-senik-229-doc2.webp%');

-- Pahang | ulama #208 Tuan Muhammad bin Shihabuddin bin Zainal Abidin | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/tuan-muhammad-bin-shihabuddin-bin-zainal-abidin-208-doc1.webp' WHERE `ulama_id` = 208;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/tuan-muhammad-bin-shihabuddin-bin-zainal-abidin-208-doc2.webp') WHERE `ulama_id` = 208 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%tuan-muhammad-bin-shihabuddin-bin-zainal-abidin-208-doc2.webp%');

-- Pahang | ulama #230 Tuk Shihabuddin bin Zainal Abidin | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/tuk-shihabuddin-bin-zainal-abidin-230-doc1.webp' WHERE `ulama_id` = 230;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/tuk-shihabuddin-bin-zainal-abidin-230-doc2.webp') WHERE `ulama_id` = 230 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%tuk-shihabuddin-bin-zainal-abidin-230-doc2.webp%');

-- Perlis | ulama #176 Abu Bakar bin Shaari | dokumen 3 gambar, live 0, ditambah 3
UPDATE `ulamas` SET `galeri` = 'ulama/abu-bakar-bin-shaari-176-doc1.webp' WHERE `ulama_id` = 176;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/abu-bakar-bin-shaari-176-doc2.webp') WHERE `ulama_id` = 176 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%abu-bakar-bin-shaari-176-doc2.webp%');
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/abu-bakar-bin-shaari-176-doc3.webp') WHERE `ulama_id` = 176 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%abu-bakar-bin-shaari-176-doc3.webp%');

-- Perlis | ulama #174 Ismail bin Mahmud | dokumen 1 gambar, live 0, ditambah 1
UPDATE `ulamas` SET `galeri` = 'ulama/ismail-bin-mahmud-174-doc1.webp' WHERE `ulama_id` = 174;

-- Perlis | ulama #177 Datuk Muhamad Arshad bin Muhamad Yunus | dokumen 2 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/datuk-muhamad-arshad-bin-muhamad-yunus-177-doc1.webp') WHERE `ulama_id` = 177 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%datuk-muhamad-arshad-bin-muhamad-yunus-177-doc1.webp%');

-- Perlis | ulama #173 Tuan Guru Haji Adnan bin Abdullah | dokumen 1 gambar, live 0, ditambah 1
UPDATE `ulamas` SET `galeri` = 'ulama/tuan-guru-haji-adnan-bin-abdullah-173-doc1.webp' WHERE `ulama_id` = 173;

-- Pulau Pinang | sultan #316 Paduka Sri Sultan Ahmad Tajuddin Mukarram Shah ibni Almarhum Sultan Za | dokumen 6 gambar, live 0, ditambah 6
UPDATE `sultans` SET `gambar` = 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc1.webp' WHERE `sultan_id` = 316;
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc2.webp') WHERE `sultan_id` = 316 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc2.webp%');
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc3.webp') WHERE `sultan_id` = 316 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc3.webp%');
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc4.webp') WHERE `sultan_id` = 316 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc4.webp%');
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc5.webp') WHERE `sultan_id` = 316 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc5.webp%');
UPDATE `sultans` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'sultan/paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc6.webp') WHERE `sultan_id` = 316 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%paduka-sri-sultan-ahmad-tajuddin-mukarram-shah-ibn-316-doc6.webp%');

-- Pulau Pinang | ulama #257 Abu Abdullah Hussin bin Muhammad Nasir | dokumen 3 gambar, live 0, ditambah 3
UPDATE `ulamas` SET `galeri` = 'ulama/abu-abdullah-hussin-bin-muhammad-nasir-257-doc1.webp' WHERE `ulama_id` = 257;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/abu-abdullah-hussin-bin-muhammad-nasir-257-doc2.webp') WHERE `ulama_id` = 257 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%abu-abdullah-hussin-bin-muhammad-nasir-257-doc2.webp%');
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/abu-abdullah-hussin-bin-muhammad-nasir-257-doc3.webp') WHERE `ulama_id` = 257 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%abu-abdullah-hussin-bin-muhammad-nasir-257-doc3.webp%');

-- Pulau Pinang | ulama #259 Syeikh Haji Wan Ishak bin Abdul Kadir | dokumen 2 gambar, live 0, ditambah 2
UPDATE `ulamas` SET `galeri` = 'ulama/syeikh-haji-wan-ishak-bin-abdul-kadir-259-doc1.webp' WHERE `ulama_id` = 259;
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/syeikh-haji-wan-ishak-bin-abdul-kadir-259-doc2.webp') WHERE `ulama_id` = 259 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%syeikh-haji-wan-ishak-bin-abdul-kadir-259-doc2.webp%');

-- Pulau Pinang | ulama #260 Tuan Guru Haji Salleh Penaga, Limbong Kapal, Alor Setar | dokumen 1 gambar, live 0, ditambah 1
UPDATE `ulamas` SET `galeri` = 'ulama/tuan-guru-haji-salleh-penaga-limbong-kapal-alor-se-260-doc1.webp' WHERE `ulama_id` = 260;

-- Pulau Pinang | ulama #258 Syeikh Muhammad Taib | dokumen 1 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/syeikh-muhammad-taib-258-doc1.webp') WHERE `ulama_id` = 258 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%syeikh-muhammad-taib-258-doc1.webp%');

-- Sabah | ulama #281 Datuk Haji Ismail Abbas | dokumen 2 gambar, live 1, ditambah 2
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/datuk-haji-ismail-abbas-281-doc1.webp') WHERE `ulama_id` = 281 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%datuk-haji-ismail-abbas-281-doc1.webp%');
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/datuk-haji-ismail-abbas-281-doc2.webp') WHERE `ulama_id` = 281 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%datuk-haji-ismail-abbas-281-doc2.webp%');

-- Sabah | ulama #280 Tuan Guru Lebai Said al-Sabahi | dokumen 2 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/tuan-guru-lebai-said-al-sabahi-280-doc1.webp') WHERE `ulama_id` = 280 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%tuan-guru-lebai-said-al-sabahi-280-doc1.webp%');

-- Sarawak | ulama #284 Datuk Hakim Imam Abang Haji Morshidi | dokumen 1 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/datuk-hakim-imam-abang-haji-morshidi-284-doc1.webp') WHERE `ulama_id` = 284 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%datuk-hakim-imam-abang-haji-morshidi-284-doc1.webp%');

-- Sarawak | ulama #228 Haji Abdul Kadir Hassan | dokumen 2 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-abdul-kadir-hassan-228-doc1.webp') WHERE `ulama_id` = 228 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-abdul-kadir-hassan-228-doc1.webp%');

-- Selangor | sultan #270 Sultan Abdul Samad Ibni Tengku Abdullah | dokumen 1 gambar, live 0, ditambah 1
UPDATE `sultans` SET `gambar` = 'sultan/sultan-abdul-samad-ibni-tengku-abdullah-270-doc1.webp' WHERE `sultan_id` = 270;

-- Terengganu | manuskrip #212 Kitab Kifayah | dokumen 2 gambar, live 0, ditambah 2
UPDATE `manuskrips` SET `gambar_manuskrip` = 'manuskrip/kitab-kifayah-212-doc1.webp' WHERE `id` = 212;
UPDATE `manuskrips` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'manuskrip/kitab-kifayah-212-doc2.webp') WHERE `id` = 212 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%kitab-kifayah-212-doc2.webp%');

-- Terengganu | manuskrip #21 Hikam Melayu | dokumen 1 gambar, live 0, ditambah 1
UPDATE `manuskrips` SET `gambar_manuskrip` = 'manuskrip/hikam-melayu-21-doc1.webp' WHERE `id` = 21;

-- Terengganu | manuskrip #331 Ma'arij al-Lahfan Lil Taraqqi Ila Haqaiq Al Irfan | dokumen 2 gambar, live 1, ditambah 1
UPDATE `manuskrips` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'manuskrip/ma-arij-al-lahfan-lil-taraqqi-ila-haqaiq-al-irfan-331-doc1.webp') WHERE `id` = 331 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%ma-arij-al-lahfan-lil-taraqqi-ila-haqaiq-al-irfan-331-doc1.webp%');

-- Terengganu | manuskrip #330 Mir’āt al-Mu’minīn wa Tazkirah li al-Ghāfilīn | dokumen 2 gambar, live 1, ditambah 1
UPDATE `manuskrips` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'manuskrip/mirat-al-muminin-wa-tazkirah-li-al-ghafilin-330-doc1.webp') WHERE `id` = 330 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%mirat-al-muminin-wa-tazkirah-li-al-ghafilin-330-doc1.webp%');

-- Terengganu | sultan #304 KDYMM Al-Wathiqu Billah Tuanku Mizan Zainal Abidin Ibni Al-Marhum Sult | dokumen 1 gambar, live 0, ditambah 1
UPDATE `sultans` SET `gambar` = 'sultan/kdymm-al-wathiqu-billah-tuanku-mizan-zainal-abidin-304-doc1.webp' WHERE `sultan_id` = 304;

-- Terengganu | ulama #64 Syed Muhammad bin Zainal Abidin al-Idrus | dokumen 1 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/syed-muhammad-bin-zainal-abidin-al-idrus-64-doc1.webp') WHERE `ulama_id` = 64 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%syed-muhammad-bin-zainal-abidin-al-idrus-64-doc1.webp%');

-- Terengganu | ulama #66 Syeikh Abdul Malik bin Abdullah | dokumen 1 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/syeikh-abdul-malik-bin-abdullah-66-doc1.webp') WHERE `ulama_id` = 66 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%syeikh-abdul-malik-bin-abdullah-66-doc1.webp%');

-- Terengganu | ulama #62 Wan Abdul Kadir bin Wan Abdul Rahim (dikenali sebagai Syeikh Abdul Kad | dokumen 2 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/wan-abdul-kadir-bin-wan-abdul-rahim-dikenali-sebag-62-doc1.webp') WHERE `ulama_id` = 62 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%wan-abdul-kadir-bin-wan-abdul-rahim-dikenali-sebag-62-doc1.webp%');

-- Terengganu | ulama #63 Haji Wan Abdullah bin Haji Wan Mohammad Amin | dokumen 1 gambar, live 1, ditambah 1
UPDATE `ulamas` SET `foto_tambahan` = JSON_ARRAY_APPEND(IF(`foto_tambahan` IS NOT NULL AND JSON_VALID(`foto_tambahan`) AND JSON_TYPE(`foto_tambahan`) = 'ARRAY', `foto_tambahan`, '[]'), '$', 'ulama/haji-wan-abdullah-bin-haji-wan-mohammad-amin-63-doc1.webp') WHERE `ulama_id` = 63 AND (`foto_tambahan` IS NULL OR `foto_tambahan` NOT LIKE '%haji-wan-abdullah-bin-haji-wan-mohammad-amin-63-doc1.webp%');

-- Terengganu | manuskrip baharu: Risalah Kayfiyyah al-Niyyah (Tok Pulau Manis, ulama #66), 2 gambar
INSERT INTO `manuskrips` (`tajuk`, `pengarang`, `lokasi_keberadaan`, `tarikh_dikarang`, `tarikh_disalin`, `bidang`, `keterangan`, `sinopsis`, `gambar_manuskrip`, `foto_tambahan`, `ulama_id`, `created_at`, `updated_at`)
SELECT 'Risalah Kayfiyyah al-Niyyah', 'Syeikh Abdul Malik bin Abdullah ( Tok Pulau Manis)', 'Perpustakaan Muzium Kesenian Islam Antarabangsa Malaysia', NULL, NULL, 'Fiqh', '', 'Fokus perbincangannya ialah tentang cara berniat ketika melakukan ibadat . Berdasarkan kepada maklumat dari ‘Dutch Catalogue of Malay Manuscripts’ yang dikeluarkan oleh Het Museum van het Bataviaasch Genootschapvan Kunst en Wetenschappen in Batavia, Java, satu salinan naskhah Risalah Kayfiyyah al-Niyyah ditemui pada pengakhiran naskhah Hikam Melayu. Penemuan ini membuktikan bahawa risalah ini pernah dipelajari di luar daripada Terengganu.', 'manuskrip/risalah-kayfiyyah-al-niyyah-doc1.webp', '["manuskrip/risalah-kayfiyyah-al-niyyah-doc2.webp"]', 66, NOW(), NOW() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `manuskrips` WHERE `tajuk` = 'Risalah Kayfiyyah al-Niyyah');

COMMIT;
