# Trailer solo DENAI: "trailer hidup" + lapisan trend

Arahan Haziq (18 Dis): satu trailer penuh untuk seluruh game solo. Tunjuk **setiap level** secara terperinci tapi
**tak main sampai habis**. Trailer dikemas kini dari semasa ke semasa bila level berubah atau bertambah.
Kandungan bukan game semata-mata, tapi juga **ikut trend**.
Ganti `TRAILER-PLAN-V4.md` (co-op) untuk akaun DENAI.

---

## 1. Kenapa reel co-op tak menarik (jangan ulang)

| Masalah | Peraturan baru |
|---|---|
| Watak cuma ~5% lebar skrin, banyak langit kosong | Satu skrin, kamera zoom rapat: watak 15–20% lebar skrin |
| Dua skrin tunjuk benda sama | Satu watak, satu skrin |
| Ada 2 s berdiri tunggu | Setiap 1–1.5 s mesti ada aksi: lompat, tembak, tenggelam, musuh |
| Takde bahaya | Tunjuk risiko: duri, air, musuh, hentakan Penjaga, LONJAK last-second |
| Hook lembik | Saat pertama paling ganas dalam video |

Laporan pemasar indie 2026: klip mentah/lucu (contoh bug) boleh dapat 100× view berbanding trailer polished.
Jadi trailer penuh untuk **dipin dan dikongsi**, manakala klip mingguan pendek dan kasar dikekalkan.

## 2. Trailer penuh (60–75 s): satu shot setiap level

Ada 40 level (5 dunia × 8) + Penjaga. Satu shot setiap level, **1.2–1.5 s**, tunjuk benda yang unik untuk level itu.
**Potong sebelum level habis**: sebelum sampai pintu keluar, sebelum soalan dijawab, sebelum Penjaga kalah.

| Bahagian | Saat | Isi |
|---|---|---|
| Hook | 0–2 | Penjaga hentak, watak elak sipi-sipi (diambil dari pertengahan lawan, bukan dari hujung) |
| Dunia 1 Pinggir Hutan (rumput) | 2–13 | 8 shot: langkah pertama, lubang duri, LONJAK, tolok air, pegas, lif lombong, jalan bercabang, cabaran |
| Dunia 2 Gaung Kayu (tanah) | 13–24 | 8 shot: gergaji papan, kumbang, platform berayun serentak... |
| Dunia 3 Kanopi (pokok) | 24–35 | 8 shot: batu gandaan tenggelam, batu faktor, kumbang kanopi... |
| Dunia 4 Pasar Lama (pasir) | 35–46 | 8 shot: peta skala, kedai tukar, tol pasar... |
| Dunia 5 Takhta Penjaga (ungu) | 46–57 | 8 shot: tukang kunci, batu persamaan, neraca... |
| Penjaga | 57–63 | Penjaga bangun, **satu freeze 0.7 s**, dua pukulan, potong masa fasa 3 bermula |
| Logo | 63–65 | Logo DENAI |

- Nama level datang dari **banner game sendiri** (bukan teks tambahan), jadi peraturan "logo sahaja" kekal.
- Potong ikut beat muzik 124 BPM: 1 shot = 2.5 beat (~1.2 s). Pertukaran dunia jatuh pada downbeat.
- Muzik naik setiap dunia. Senyap sekejap sebelum Penjaga.
- Format: 1080×1920 (TikTok/Reels) + 1920×1080 (YouTube/FB Page) dari rakaman yang sama.

## 3. "Hidup": macam mana trailer dikemas kini

Setiap level ada satu fail shot sendiri. Trailer ialah himpunan shot itu.

```
denai/game/trailer/solo/
  shots.json        # satu baris setiap level: dunia, level, momen, mula (x,y), input, panjang
  solo.cjs          # rakam setiap shot (Playwright, gerak perlahan, sama macam pipeline co-op)
  solo.py           # himpun shot + muzik + logo -> trailer penuh + potongan pendek
```

| Bila | Buat apa | Masa |
|---|---|---|
| Level diubah | Rakam semula shot level itu sahaja, render semula | ~10 minit |
| Level/dunia baru | Tambah baris dalam `shots.json`, rakam, render. Trailer jadi lebih panjang, atau shot lama dipendekkan | ~30 minit |
| Setiap bulan | Render semula semua shot (grafik/HUD mungkin dah berubah) | ~1 jam (auto) |

- Trailer baru = **post baru + pin baru** di TikTok. Caption: "Kemas kini Dis 2026: 40 level, 5 dunia."
- Simpan semua versi lama (`trailer-2026-12.mp4`, `trailer-2027-01.mp4`). Nanti boleh buat video "DENAI dulu vs sekarang".

## 4. Potongan dari rakaman sama (percuma, tiada rakaman tambahan)

| Potongan | Panjang | Guna |
|---|---|---|
| Satu dunia | 12–15 s | 5 video, satu setiap dunia |
| "40 level dalam 40 saat" | 40 s | Satu shot 1 s setiap level, laju |
| Level baru | 8–12 s | Klip Jumaat "update" |
| Penjaga sahaja | 10 s | Klip Sabtu "cabaran" |

## 5. Lapisan trend (supaya bukan game semata-mata)

Trend berubah setiap minggu, jadi plan ini **bukan senarai trend tetap**, tapi cara pilih dan ubah suai trend.

**Setiap Isnin (10 minit, lepas semak report):**
1. Buka TikTok Creative Center → Trends → Songs/Hashtags, negara **Malaysia**, 7 hari.
2. Pilih **satu** bunyi atau format yang:
   - (a) masih naik;
   - (b) boleh guna oleh akaun DENAI. Akaun Business cuma boleh guna **Commercial Music Library**, jadi semak dulu;
   - (c) boleh ditunjuk guna gameplay tanpa muka.
3. Rakam versi DENAI untuk slot **Khamis** (slot trend).

**Format yang serasi dengan DENAI** (sentiasa boleh guna, tak bergantung minggu):

| Format | Versi DENAI |
|---|---|
| "Dulu vs sekarang" (format throwback "tries to act nonchalant" yang tengah naik Dis 2026) | Versi lama DENAI vs sekarang (perlu fail trailer lama, bahagian 3) |
| Level 1 vs level 40 | Shot Dunia 1 L1 vs Cabaran Takhta. Banner game tunjuk nama level |
| Bug lucu | Bug sebenar masa dev (contoh watak tersangkut di tebing), kemudian versi dah dibaiki |
| Susun / packing satu-satu (format "packing" musim cuti) | Kedai: pilih watak, warna, jejak api, satu-satu ikut beat |
| "Kau pilih mana?" / teka | Batu bernombor: penonton jawab dalam komen sebelum jawapan keluar |
| Cuti sekolah / "esok cuti" | Klip tunjuk game boleh main dalam pelayar, 10 minit sehari (untuk ibu bapa, FB) |
| Beat sync bunyi trending | Lompat/mendarat tepat pada beat lagu trending (guna shot dari bahagian 2) |

**Peraturan teks:** peraturan sekarang ialah "logo sahaja". Format seperti "level 1 vs level 40" atau "POV" biasanya
ada teks atas video. Tanpa persetujuan Haziq, guna banner game + caption. Kalau Haziq benarkan teks untuk slot
trend sahaja: satu baris, di atas tengah skrin, 2 s.

## 6. Jadual mingguan (ganti bahagian 3 `DENAI-JADUAL-MINGGUAN.md` bila pipeline siap)

| Hari | Klip | Sumber |
|---|---|---|
| Selasa | Gagal → berjaya | Rakaman baru |
| Khamis | **Slot trend** (bahagian 5) | Shot trailer + rakaman baru |
| Jumaat | Update / level baru | Potongan "level baru" + trailer dikemas kini bila ada |
| Sabtu | Cabaran | Potongan Penjaga / level 8 |
| Pin profil | Trailer penuh terkini | Bahagian 2 |

## 7. Langkah bina

1. **Fasa 1:** buat `solo.cjs` untuk Dunia 1 (8 shot), dengan zoom kamera dan crop 9:16. Hantar ke Haziq untuk semakan
   gaya **sebelum** buat dunia lain.
2. **Fasa 2:** Dunia 2–5 + Penjaga, kemudian trailer penuh 65 s.
3. **Fasa 3:** `solo.py` jana potongan (bahagian 4) secara automatik.
4. Haziq: sahkan peraturan teks untuk slot trend, dan rakam bug lucu bila jumpa (rakam skrin terus).

## Sumber
- CloutBoost: [TikTok's changing landscape for game marketing in 2026](https://www.cloutboost.com/blog/tiktoks-changing-landscape-for-game-marketing-in-2026-what-developers-need-to-know)
- Game Launch Guide: [How to market your indie game on TikTok in 2026](https://gamelaunchguide.com/blog/market-indie-game-tiktok-2026/)
- Althera Games: [Zero-budget indie game marketing](https://altheragames.com/en/blog/indie-game-marketing-zero-budget)
- presskit.gg: [TikTok for indie game developers](https://presskit.gg/field-guides/tiktok-indie-game-marketing)
- The Game Marketer: [TikTok marketing for indie games](https://www.thegamemarketer.com/insight-posts/tiktok-marketing-for-indie-games-turn-views-into-steam-wishlists)
- SocialPilot: [Trending TikTok sounds and trends, December 2026](https://www.socialpilot.co/blog/tiktok-trends) (ringkasan carian; laman tak dapat dibuka dari sini)
- Virlo: [TikTok trends of December 2026](https://virlo.ai/trends/2026-12) (ringkasan carian)
