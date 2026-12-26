# Video promo tanpa muka

Video menegak 1080×1920 daripada gameplay sebenar. Empat bot (`workers/planet-rosak/tests/ikut-panduan.cjs`) bermain dengan enjin game sebenar; jam dan rawak dikunci, jadi saat yang sama boleh dirakam semula. **Jangan sebut "pemain" untuk klip ini: yang bermain ialah bot.**

1. Dalam `app/planet-rosak`: `python3 -m http.server 8090`.
2. `node cari.cjs 1,2,3 3`: cari larian lava, bintang dan saat hampir kena (benih, bilangan bintang). `node aksi.cjs 5 5`: tindakan setiap watak.
3. `node helaian.cjs 5 5 0 13935 14100 20 keluar.jpg`: lihat adegan sebelum memilih. Kamera: 0 Si Kuat, 1 Pemanjat, 2 Penyelam, 3 Jurutera.
4. Tulis `skrip/nama.json`, kemudian `node rakam.cjs skrip/nama.json keluar.mp4`.

Adegan yang bot tak pernah buat (baling kawan, menari) disusun dalam `arahan.js` dan dipanggil dengan `"arahan": "nama"`. Pratonton: `ARAHAN=lubang node helaian.cjs 5 3 0 100 330 15 keluar.jpg`.

Angka sebenar: `ANGKA=37 node rakam.cjs skrip/05-azam.json keluar.mp4`. Ambil angkanya daripada `/rosak`; tanpa `ANGKA`, video keluar tanpa kiraan. Jangan reka angka.

Muzik dalam `bunyi.py` disintesis dengan kod, jadi tiada lesen diperlukan. Bunyi game ialah Kenney (CC0). Mengubah enjin atau bot akan mengubah pusingan bagi benih yang sama: semak semula adegan lama.
