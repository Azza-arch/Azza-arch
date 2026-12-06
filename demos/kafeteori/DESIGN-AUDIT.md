# Kafeteori v1: kritik design + unslop pass

Rujukan peraturan:
- **unslop** oleh Damir Sokolovsky (@heydamir), CC BY 4.0: https://github.com/heydamir/unslop (senarai *signs*, token spacing/type/motion)
- **Impeccable** anti-patterns (Paul Bakaus): https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
- Anti AI slop ban list: https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list

Tahap: **slop ringan.** v1 dah ada arah sendiri (papan tanda, gambar makanan sebenar, dialek Ganu), tapi masih ada tabiat AI yang ketara pada type, copy, motion dan beberapa komponen. Jadi kita guna *polish mode*: kekalkan palet, layout dan section, betulkan apa yang audit jumpa.

## Arah (5 baris)

- **Produk:** kafe fusion Melayu–Barat di Kuala Terengganu yang lahir dari bisnes kek Teenbakers. Site ni untuk orang tempatan cari menu, cerita dan lokasi.
- **Watak:** bersahaja, sedap, orang tempatan.
- **Dunia:** papan tanda kedai hitam putih, kertas menu, pinggan makanan sebenar.
- **Moment:** (1) pinggan hidangan, iaitu satu-satunya benda berwarna atas monokrom; (2) petikan pelanggan dalam loghat Ganu.
- **Signature:** bingkai papan tanda (garis atas-bawah, "KAFE" dan Jawi كافي), dipakai di hero dan footer sahaja.

Peraturan tambahan dari arah: **makanan sahaja yang berwarna.** Orang (team) kekal hitam putih, chrome kekal neutral, kunyit untuk ★ sahaja.

## Audit: tanda slop yang dijumpai

| # | Tanda | Di mana | Pembetulan |
|---|---|---|---|
| 1 | Heading weight 800–900 | Semua `h2`, `h3` | Fraunces 600. Weight 900 hanya untuk wordmark papan tanda (itu logo sebenar) |
| 2 | Label UPPERCASE + tracking lebar | `.eyebrow` (SIGNATURE, RASA…), `TEORI NO. 01`, `ALAMAT`, tajuk minuman | Sentence case, tracking 0. UPPERCASE kekal **hanya** dalam papan tanda (memang ada atas banner) |
| 3 | Italic untuk penekanan | Waktu buka / tempahan "belum diumumkan" | Warna muted, bukan italic |
| 4 | Noktah di hujung heading | "Menu.", "Singgah sekejap." dll | Buang noktah |
| 5 | Claim yang direka | "kenal pelanggan tetap dengan nama", "untuk sembang panjang atau kerja sekejap", "Kami tak cuba jadi kafe Itali…" | Buang. Tulis semula dari ayat About/Mission asal sahaja |
| 6 | Kad feature template (tajuk + ayat kabur ×3) | Ruang / Rasa / Layanan | Buang. Ganti dengan satu perenggan dari teks asal |
| 7 | Placeholder berlabel sebagai visual | Kotak "Menunggu foto" di Ruang | Buang. Section tanpa gambar lebih jujur daripada kotak kosong |
| 8 | Kad bersenget (tilt) gimik | Kata pelanggan | Senarai petikan rata dengan hairline |
| 9 | Radius tak konsisten (butang segi, tab pill, chip pill) | Tab menu, chip bahan | Ikut papan tanda: segi empat. Tab jadi garis bawah, chip radius 4 |
| 10 | Gambar sama berulang 3 kali | Masak Lemak + Dry Tomyam di hero, signature, menu | Hero guna hidangan lain (Nasi Ayam Butter, Aglio Olio, Chicken Chop) |
| 11 | Hover pusing/zoom | Pinggan hero (−4°), thumbnail menu (−6°, 1.06×) | Buang. Hover = perubahan warna sahaja |
| 12 | Hover grayscale → warna pada orang | Team | Kekal hitam putih, tiada hover (makanan sahaja berwarna) |
| 13 | Semua elemen fade-up 26px + clip-path wipe | 46 `data-reveal` | Satu sistem: fade + naik 12px, 480–600ms, stagger 60ms (max 5) |
| 14 | Masuk dengan pusing −8° | Pinggan hero | Fade + naik 16px + scale .98 → 1 |
| 15 | **Kelip (flash) masa load** | `motion-ready` diset oleh JS `defer` selepas paint pertama: kandungan muncul, hilang, kemudian animate | Skrip kecil `motion.js` dalam `<head>` set class sebelum paint, ada fallback 2.5s |
| 16 | Animate property layout | Menu mudah alih guna `grid-template-rows` | Opacity + translateY sahaja |
| 17 | Reveal ikut section penuh | Section menu panjang di phone lambat trigger | Observe setiap elemen, `rootMargin` −8% bawah |
| 18 | Nilai luar grid 4px | 22px, 26px, 18px, 140px | 24, 28, 16/20, 128 |
| 19 | Hitam tulen `#141414` tanpa tint | Semua section gelap | Ramp hangat: `#161513` / `#f7f5f0` (dunia makanan + kertas) |

**Tidak dikira slop, kekal:** hero berpusat (itu papan tanda kedai, signature); wordmark 900; kunyit ★; dialek dalam petikan; gambar makanan dengan bentuk blob (ikut menu asal).

## Motion: spesifikasi baru

| Guna | Nilai |
|---|---|
| Easing | `cubic-bezier(.22, 1, .36, 1)`, satu curve sahaja |
| Hover / press | 160ms, warna/latar sahaja; press `scale(.98)` |
| Menu mudah alih, tukar tab | 200–220ms, opacity + naik 6–8px |
| Masuk (scroll) | opacity 500ms + transform 600ms, naik 12px |
| Stagger | 60ms, max 5 elemen satu batch |
| Hero load | papan tanda → tagline → copy → pinggan, jarak 80ms |
| Reduced motion | semua terus muncul, tiada transform |
| Tanpa JS | semua kandungan kelihatan |

Hanya `opacity` dan `transform` dianimasi.

## Selepas pass

- Semua 19 tanda di atas dibetulkan. Label kecil di atas setiap section (Signature, Rasa, Cerita…) dibuang terus atas permintaan owner projek. Heading sendiri dah cukup jelas.
- Hero: Chicken Chop (kolaj dua gambar segi empat) diganti Nasi Goreng Cina supaya tiga pinggan sama bentuk.
- Radius lembut (atas permintaan owner, ganti #9): font Fraunces SOFT bulat, jadi sudut ikut. Token `--r-sm` 8px (chip, skip link, focus), `--r-md` 12px (butang, tab), `--r-lg` 20px (kad teori, gambar). Tab menu jadi butang bersegi lembut, yang aktif berlatar hitam. Papan tanda hero/footer kekal garis lurus.
- Nav tak lagi kekal "Lawat" bila scroll balik ke hero.
- Ujian (Playwright, desktop 1440 + iPhone 13): kandungan hero tersembunyi sebelum paint pertama (tiada flash), semua 29 elemen reveal sampai opacity 1 selepas scroll, tab menu bertukar dengan betul, tiada scroll mendatar, tiada error JS.
