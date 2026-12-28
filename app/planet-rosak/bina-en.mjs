// Bina laman hadapan Inggeris (denai/en/) daripada laman Melayu (denai/index.html), supaya reka bentuknya sentiasa sama.
// Ubah laman Melayu dahulu, kemudian: node app/planet-rosak/bina-en.mjs. Kalau ayat Melayu berubah, skrip ini berhenti dan menyebut ayat itu.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const akar = new URL('../../denai/', import.meta.url); let s = readFileSync(new URL('index.html', akar), 'utf8');
const TUKAR = [
  ['<html lang="ms">', '<html lang="en">'],
  ['<title>DENAI: Planet Rosak, game co-op 2 hingga 4 orang | haziqbuilds</title>', '<title>DENAI: Planet Rosak, a co-op game for 2 to 4 people | haziqbuilds</title>'],
  ['Planet Rosak ialah game co-op untuk 2 hingga 4 orang. Turun ke Lombong Lama, kumpul bintang planet dan bawa naik sebelum lava sampai. Percuma, terus dalam pelayar, tanpa daftar.', 'Planet Rosak is a co-op game for 2 to 4 people. Go down the old mine, grab the planet’s stars and carry them up before the lava gets you. Free, in your browser, no sign-up.'],
  ['<link rel="canonical" href="https://haziqbuilds.com/denai/">', '<link rel="canonical" href="https://haziqbuilds.com/denai/en/">'],
  ['Planet Rosak: selamatkan planet bersama kawan', 'Planet Rosak: save the planet with friends'],
  ['Game co-op untuk 2 hingga 4 orang. Setiap orang guna telefon sendiri. Percuma, tanpa daftar.', 'A co-op game for 2 to 4 people. Everyone plays on their own phone. Free, no sign-up.'],
  ['<meta property="og:url" content="https://haziqbuilds.com/denai/">', '<meta property="og:url" content="https://haziqbuilds.com/denai/en/">'],
  ['img/maskot/og.png', 'img/maskot/og-en.png'],
  ['<a class="mark" href="/denai/">', '<a class="mark" href="/denai/en/">'],
  ['<a class="bhs" href="/denai/en/" lang="en" hreflang="en">English</a>', '<a class="bhs" href="/denai/" lang="ms" hreflang="ms">Bahasa Melayu</a>'],
  ['Pasang app', 'Install app'],
  ['Selamatkan planet bersama kawan', 'Save the planet with friends'],
  ['Game co-op 2 hingga 4 orang. Percuma, tanpa daftar.', 'A co-op game for 2 to 4 people. Free, no sign-up.'],
  ['>Main dengan kawan</a>', '>Play with friends</a>', 2], ['>Main seorang</a>', '>Play solo</a>'], ['lang=ms"', 'lang=en"', 3],
  ['Ambil bintang. Lepas tu lari.', 'Grab the star. Then run.'],
  ['Rakaman game: Si Kuat mengangkat bintang, kemudian lari bersama Pemanjat di atas lava', 'Game footage: Lifter grabs the star, then runs over the lava with Climber'],
  ['Satu bilik, empat telefon', 'One room, four phones'], ['Semua di lombong yang sama. Setiap orang ada kerja sendiri.', 'All in the same mine. Everyone has their own job.'],
  ['Si Kuat dalam bilik batu, baru meletupkan dinding', 'Lifter in a stone room, just after blowing up a wall'], ['<h3>Si Kuat</h3><p>Pecahkan peti, letak bom, dan baling kawan ke tempat tinggi.</p>', '<h3>Lifter</h3><p>Breaks crates, places bombs, and throws friends up high.</p>'],
  ['Pemanjat melompat dalam terowong lombong', 'Climber jumping in a mine tunnel'], ['<h3>Pemanjat</h3><p>Lompat paling tinggi, dan pasang tangga untuk yang lain.</p>', '<h3>Climber</h3><p>Jumps the highest, and places ladders for the others.</p>'],
  ['Penyelam di dasar tasik bawah tanah', 'Diver at the bottom of the underground lake'], ['<h3>Penyelam</h3><p>Satu-satunya yang boleh berenang.</p>', '<h3>Diver</h3><p>The only one who can swim.</p>'],
  ['Jurutera di hadapan pintu bilik mesin', 'Engineer in front of the engine room door'], ['<h3>Jurutera</h3><p>Baiki lif dan mesin. Tanpa dia, semua tertinggal.</p>', '<h3>Engineer</h3><p>Fixes the elevator and the engine. Without them, everyone is left behind.</p>'],
  ['Tiga langkah, terus main', 'Three steps and you’re in'], ['<b>Cipta bilik</b><p>Tekan Main dengan kawan, kemudian Cipta bilik.</p>', '<b>Make a room</b><p>Press Play with friends, then Make a room.</p>'],
  ['<b>Hantar pautan</b><p>Kawan buka di telefon atau komputer sendiri.</p>', '<b>Send the link</b><p>Friends open it on their own phone or computer.</p>'], ['<b>Tekan Mula</b><p>Cukup dua orang dah boleh main. Yang lambat masih boleh masuk.</p>', '<b>Press Start</b><p>Two people are enough. Latecomers can still join.</p>'],
  ['Siapa turun dulu?', 'Who goes down first?'], ['DENAI oleh <a href="/">haziqbuilds</a>', 'DENAI by <a href="/">haziqbuilds</a>'],
  ['<p>Grafik dan bunyi: Kenney (CC0)</p>', '<p>Graphics and sound: Kenney (CC0)</p>\n  <p><a href="/denai/terma/#privacy-en">Privacy</a></p>'],
  ['Pasang DENAI di iPhone atau iPad: ketik butang Kongsi, kemudian “Tambah ke Skrin Utama”.', 'Install DENAI on iPhone or iPad: tap Share, then “Add to Home Screen”.'],
];
for (const [a, b, n = 0] of TUKAR) { const k = s.split(a).length - 1; if (!k || n && k !== n) throw new Error(`Dijumpai ${k} kali: ${a}`); s = s.replaceAll(a, b); }
// Tiada ayat Melayu yang tertinggal: teks, alt, aria-label dan content sahaja, bukan nama kelas atau fail
const bersih = s.replace(/<(style|script|svg)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, ''), ayat = [...bersih.matchAll(/(?:alt|aria-label|content)="([^"]*)"|>([^<>]+)</g)].map((m) => (m[1] ?? m[2]).trim());
const baki = ayat.filter((t) => t !== 'Bahasa Melayu' && !t.startsWith('https://') && /\b(dan|untuk|yang|dengan|kawan|bintang|tekan|orang|percuma|main|dalam|semua|tanpa|lari|di)\b/i.test(t)); if (baki.length) throw new Error('Masih Melayu: ' + baki.join(' | '));
mkdirSync(new URL('en/', akar), { recursive: true }); writeFileSync(new URL('en/index.html', akar), s); console.log('Siap: denai/en/index.html');
