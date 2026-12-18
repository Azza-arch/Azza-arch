# patch-potong-akhir.sql — 2026-12-18

Pulihkan 2 medan sultan yang masih terpotong pada 255 aksara selepas patch-sama-doc-v2:

| Sultan | Negeri | Medan | Sebelum | Selepas |
|---|---|---|---|---|
| #316 Sultan Ahmad Tajuddin Mukarram Shah | Kedah | anak | 255 (berhenti "Tunku Asiah Tunk") | 265 — 16 nama, hingga "Tunku Mardhiah" |
| #406 Almarhum Tuanku Muhamad | Negeri Sembilan | sumbangan | 255 (berhenti "sejagat. Nam") | 251 — teks penuh doc, hingga "(… 2022)." |

Kenapa terlepas sebelum ini: dalam Google Doc, kedua-dua teks disimpan di bawah nama yang dieja lain
("Sultan Ahmad Tajuddin Mukarram Shah ibni Sultan Za…" dan "Tunku Muhammad Shah"), jadi padanan nama tak jumpa.

Keselamatan: hanya berubah jika medan masih tepat 255 aksara (selamat dijalankan semula). Pahang tidak disentuh.
Diuji pada simulasi: larian 1 betulkan kedua-dua; larian 2 tiada perubahan; Pahang 30 sultan kekal.

Belum disentuh (arahan: Pahang akan dikemas kini kemudian): sultan Pahang #379, #382, #419, #420, #422 mungkin juga 255.
