// PLANET ROSAK · bahasa. Kod dan rangkaian kekal guna ayat Melayu sebagai kunci; T() menukarnya masa dipaparkan sahaja.
// Jadi satu bilik boleh ada pemain Melayu dan Inggeris serentak. {} dalam kunci ialah bahagian yang berubah, dan bahagian itu diterjemah juga.
// Pilihan: ?lang=en atau ?lang=ms (diingati), kemudian pilihan lama, kemudian zon masa peranti. Tiada yang dihantar ke mana-mana.
// Ayat baru dalam permainan mesti ada di sini: node app/planet-rosak/ujian/semak-bahasa.mjs
'use strict';
(() => {
  const EN = {
    // Watak dan tempat
    'Si Kuat': 'Lifter', 'Pemanjat': 'Climber', 'Penyelam': 'Diver', 'Jurutera': 'Engineer',
    'Lombong Lama': 'The Old Mine', 'Lombong': 'Mine', 'Sayap Timur': 'East Wing', 'Gua': 'Cave', 'Tasik': 'Lake', 'Bilik Mesin': 'Engine Room', 'Khemah': 'Camp',
    // Amaran
    'Lava naik! Lari!': 'Lava rising! Run!', 'Lava dekat!': 'Lava is close!', 'Kumpul di sini!': 'Gather here!',
    // Tugas sekarang
    'Terjun ke dalam lubang lombong': 'Jump into the mine shaft', 'Lari! Semua berkumpul di atas': 'Run! Everyone meet at the top', 'Tunggu semua berkumpul di sini': 'Wait for everyone here',
    'Bawa bintang naik ke atas': 'Carry the star to the top', 'Bawa bintang ke tebing': 'Bring the star to the lake shore', 'Tunggu Penyelam di tebing tasik': 'Wait for Diver at the lake shore', 'Angkat bintang!': 'Grab the star!',
    'Tukar kepada {}': 'Switch to {}', 'Lava naik! Lari ke atas': 'Lava rising! Run to the top', 'Tunggu Si Kuat bawa bintang naik': 'Wait for Lifter to bring the star up',
    'Tersangkut? Buka menu, Balik ke khemah': 'Stuck? Open the menu, Back to camp', 'Pergi ke {}, dia panggil awak': 'Go to {}, they are calling you', 'Tunggu {} buka jalan': 'Wait for {} to open the way', 'Perlu bantuan {} di sini': '{} is needed here',
    'Letak bom di sebelah bata': 'Put the bomb next to the bricks', 'Baling bom, kemudian angkat bintang': 'Throw the bomb, then grab the star', 'Berdiri di suis, dan panggil kawan': 'Stand on the switch and call a friend', 'Pijak suis untuk buka pintu': 'Step on the switch to open the door',
    'Pijak suis ikut warna yang ditunjuk': 'Step on the switches in the colour order shown', 'Baiki mesin untuk dapat kunci': 'Fix the engine to get the key', 'Ambil kunci merah': 'Get the red key', 'Ambil kunci kuning': 'Get the yellow key', 'Ambil kunci hijau': 'Get the green key',
    'Angkat bintang': 'Grab the star', 'Ambil bom untuk pecahkan bata': 'Get a bomb to break the bricks', 'Baiki lif': 'Fix the elevator', 'Pusing injap di dasar tasik': 'Turn the valve at the bottom of the lake', 'Tarik tuas': 'Pull the lever',
    'Ikut {}, dia buka jalan': 'Follow {}, they are opening the way', 'Perlu Si Kuat di sini': 'Lifter is needed here', 'Ambil ketul planet': 'Get the planet piece', 'Naik ke atas': 'Go up',
    // Kad watak
    'Boleh angkat, baling dan tumbuk': 'Can lift, throw and punch', 'Lompat paling tinggi, dan pasang tangga': 'Jumps the highest and places ladders', 'Ambil kunci, dan buat tangga untuk kawan': 'Get the keys and place ladders for friends',
    'Seorang sahaja yang boleh berenang': 'The only one who can swim', 'Ambil kunci dan bintang di dalam tasik': 'Get the keys and the star in the lake', 'Boleh baiki lif dan mesin': 'Can fix the elevator and the engine', 'Baiki lif, kemudian buka Bilik Mesin': 'Fix the elevator, then open the Engine Room',
    'Tugas': 'Job', 'Tutup kad': 'Close card', 'Kad watak': 'Character card',
    // Tindakan (dibaca oleh pembaca skrin)
    'Tindakan': 'Action', 'Lompat': 'Jump', 'Lepas': 'Let go', 'Letak': 'Put down', 'Baling': 'Throw', 'Tumbuk': 'Punch', 'Pecut': 'Dash', 'Terkunci': 'Locked', 'Tanam': 'Plant', 'Gali': 'Dig', 'Tengok dulu': 'Watch first', 'Naikkan': 'Raise',
    'Lif naik': 'Elevator up', 'Lif turun': 'Elevator down', 'Panggil lif': 'Call the elevator', 'Baiki': 'Fix', 'Baiki mesin': 'Fix the engine', 'Lepas teras': 'Drop the star', 'Angkat teras': 'Grab the star', 'Angkat batu': 'Lift the rock', 'Angkat planet': 'Lift the planet piece',
    'Ambil bom': 'Get the bomb', 'Angkat rakan': 'Lift a friend', 'Pusing injap': 'Turn the valve', 'Ambil tangga': 'Take the ladder', 'Pasang tangga': 'Place a ladder', 'Kawan di bawah': 'Friend below',
    // Pesanan
    'Bintang awak masih selamat. Terjun untuk sambung.': 'Your stars are still safe. Jump in to continue.', 'Kunci awak masih ada. Terjun untuk sambung.': 'You still have your keys. Jump in to continue.', 'Cabaran penuh dibuka: 5 bintang dan bencana. Terjun untuk mula.': 'Full challenge unlocked: 5 stars and disasters. Jump in to start.',
    '{} panggil awak': '{} is calling you', '{} panggil awak, dia sedang tahan suis': '{} is calling you while holding a switch', 'Panggil {} ke sini': 'Call {} here', 'Panggil watak lain ke sini': 'Call another character here', 'Naik ke darat dulu untuk memanggil.': 'Get out of the water to call.', '{} dah dipanggil': 'Called {}',
    'Tekan muka watak lain untuk bertukar.': 'Tap another character’s face to switch.', 'Kawan masih di bawah tangga ini.': 'A friend is still below this ladder.',
    // Paparan
    'Permainan Planet Rosak': 'Planet Rosak game', 'Buka peta': 'Open map', 'Tutup peta': 'Close map', 'Peta lombong': 'Mine map', 'Jeda': 'Pause', 'Tukar ke {}': 'Switch to {}', 'Planet boleh retak {} kali lagi': 'Cracks left before the planet breaks: {}',
    '{} daripada {} bintang': '{} of {} stars', 'Planet retak {} kali': 'Planet cracks: {}', 'Rekod baru': 'New record', 'Lencana baru: {}': 'New badge: {}',
    // Menu
    'Menu': 'Menu', 'Berhenti sekejap': 'Paused', 'Sambung': 'Continue', 'Balik ke khemah': 'Back to camp', 'Pusingan baru': 'New round', 'Buang pusingan lama?': 'Drop the old round?', 'Rakan: ikut': 'Friends: follow', 'Rakan: tunggu': 'Friends: wait', 'Bunyi: buka': 'Sound: on', 'Bunyi: tutup': 'Sound: off',
    'Peranti ini tak benarkan simpanan, jadi kemajuan hilang bila game ditutup.': 'This device blocks saving, so progress is lost when you close the game.', 'Kalau balik sekarang, teras yang diangkat balik ke tempat asal.': 'If you go back now, the star returns to where it was.',
    'Terjun ke dalam lubang lombong untuk sambung.': 'Jump into the mine shaft to continue.', 'Terjun ke dalam lubang lombong untuk mula.': 'Jump into the mine shaft to start.',
    'A D jalan, W S panjat, Space lompat, E guna, Tab tukar watak.': 'A D walk, W S climb, Space jump, E use, Tab switch character.',
    'Si Kuat: tumbuk, angkat, baling (tahan W untuk tinggi, S untuk letak).': 'Lifter: punch, lift, throw (hold W to throw high, S to put down).', 'Si Kuat: tumbuk, angkat, baling.': 'Lifter: punch, lift, throw.',
    'Pemanjat: panjat pasir, pasang tangga di tepi lubang. Penyelam: berenang. Jurutera: baiki lif.': 'Climber: climbs sand, places ladders next to gaps. Diver: swims. Engineer: fixes the elevator.',
    // Bengkel dan lencana
    'Bengkel': 'Workshop', 'Lencana': 'Badges', 'Kembali': 'Back', 'Padam kemajuan': 'Erase progress', 'Padam semua kemajuan?': 'Erase everything?', 'Dah ada': 'Owned', 'Beli {}, {} permata': 'Buy {}, {} gems',
    'Magnet': 'Magnet', 'Permata tertarik dari jauh.': 'Pulls gems from far away.', 'Tangga': 'Ladders', 'Dua tangga lagi.': 'Two more ladders.', 'Topi keras': 'Hard hat', 'Batu jatuh tak lagi menghentak awak.': 'Falling rocks no longer hurt you.', 'Kasut ringan': 'Light boots', 'Si Kuat lebih laju bila bawa beban.': 'Lifter is faster when carrying.',
    'Penyejuk': 'Cooler', 'Lava naik 10% lebih perlahan.': 'Lava rises 10% slower.', 'Hati': 'Heart', 'Satu hati lagi untuk semua watak.': 'One more heart for everyone.',
    'Teras pertama': 'First star', 'Selamatkan satu teras': 'Save one star', 'Cukup empat': 'All four', 'Guna keempat-empat watak': 'Use all four characters', 'Planet hidup': 'Planet alive', 'Selamatkan lima teras': 'Save five stars', 'Tak retak': 'No cracks', 'Lima teras, planet tak retak': 'Five stars, no planet cracks',
    'Tak tumbang': 'Never down', 'Lima teras, tiada pengsan': 'Five stars, nobody faints', 'Pantas': 'Fast', 'Lima teras bawah 20 minit': 'Five stars in under 20 minutes', 'Pemburu': 'Gem hunter', '50 permata sepusingan': '50 gems in one round', 'Berani': 'Brave', 'Menang walau planet retak dua kali': 'Win with two planet cracks',
    'Rekod: {}.': 'Record: {}.', 'belum ada': 'none yet', '{} teras': '{} stars', '{} teras dalam {}': '{} stars in {}', 'Rahsia: {} daripada {}.': 'Secrets: {} of {}.',
    // Bilik
    'Main ramai': 'Play together', 'Dua hingga empat orang, satu lombong. Seorang cipta bilik, yang lain masuk dengan kod.': 'Two to four people, one mine. One makes a room, the others join with the code.', 'Cipta bilik': 'Make a room', 'Main dengan kawan': 'Play with friends', 'Game co-op DENAI untuk 1 hingga 4 orang. Bawa semua bintang naik sebelum lava sampai.': 'A DENAI co-op game for 1 to 4 people. Bring every star up before the lava gets there.', 'Menyambung semula...': 'Reconnecting...', 'Keluar': 'Leave', 'Main seorang': 'Play solo', 'Masuk': 'Join', 'KOD': 'CODE', 'Kod bilik': 'Room code',
    'Kod ada enam huruf atau nombor.': 'The code has six letters or numbers.', 'Mencipta bilik...': 'Making a room...', 'Menyambung...': 'Connecting...', 'Server tak dapat dihubungi. Cuba lagi.': 'Can’t reach the server. Try again.',
    'Versi permainan tak sama. Muat semula halaman ini.': 'Different game version. Reload this page.', 'Kod itu sedang digunakan. Cuba lagi.': 'That code is in use. Try again.', 'Bilik itu tak ada. Semak kod, atau minta tuan bilik cipta semula.': 'No such room. Check the code, or ask the host to make a new one.', 'Bilik itu dah penuh.': 'That room is full.', 'Sambungan terputus terlalu lama.': 'You were disconnected for too long.', 'Tak dapat masuk.': 'Could not join.',
    'Bilik awak': 'Your room', 'Mula': 'Start', 'Cuba lagi': 'Try again', '3 bintang sahaja': '3 stars only', 'Salin pautan': 'Copy link', 'Dah disalin': 'Copied', '{} orang dah ada. Boleh mula, atau tunggu lagi (paling ramai {}).': '{} people are here. Start now, or wait for more (up to {}).', 'Hantar kod atau pautan ini kepada kawan. Dua hingga empat orang boleh main.': 'Send this code or link to friends. Two to four people can play.',
    'Sambungan terputus.': 'Disconnected.', 'Sambungan terputus': 'Disconnected', 'Permainan tetap berjalan untuk semua orang. Kod bilik: {}': 'The game keeps running for everyone. Room code: {}', 'Dah masuk': 'You’re in', 'Menunggu tuan bilik mula.': 'Waiting for the host to start.', 'Tuan bilik dah keluar, jadi pusingan tamat.': 'The host left, so the round is over.',
    'Lombong runtuh': 'The mine collapsed', 'Mula semula': 'Start over', 'Bintang dan kunci yang dah dapat masih ada.': 'You keep the stars and keys you have.', 'Cabaran penuh dibuka: 5 bintang dan bencana.': 'Full challenge unlocked: 5 stars and disasters.', 'Hebat, semua selamat!': 'Great, everyone is safe!', 'Planet hidup semula': 'The planet is alive again', 'Main 5 bintang': 'Play 5 stars', 'Main lagi': 'Play again',
    '{} daripada {} bintang selamat, dalam {} minit {} saat.': '{} of {} stars saved, in {} min {} sec.', 'Menunggu tuan bilik mula semula.': 'Waiting for the host to start again.', 'Sambungan perlahan': 'Slow connection', 'Menunggu tuan bilik...': 'Waiting for the host...', 'Semua kawan dah keluar. Kod bilik: {}': 'All your friends left. Room code: {}', 'Menunggu kawan...': 'Waiting for a friend...',
    // Selepas pusingan (kira.js)
    'Aku selamatkan {} bintang dalam {} di Planet Rosak. Boleh lagi laju?': 'I saved {} stars in {} in Planet Rosak. Can you do it faster?', 'Kami selamatkan {} bintang dalam {} di Planet Rosak. Boleh lagi laju?': 'We saved {} stars in {} in Planet Rosak. Can you do it faster?',
    'Lombong runtuh! Aku dapat {} daripada {} bintang di Planet Rosak. Boleh buat lagi baik?': 'The mine collapsed! I got {} of {} stars in Planet Rosak. Can you do better?', 'Lombong runtuh! Kami dapat {} daripada {} bintang di Planet Rosak. Boleh buat lagi baik?': 'The mine collapsed! We got {} of {} stars in Planet Rosak. Can you do better?',
    'Selamat dalam {}': 'Saved in {}', 'Cabar kawan': 'Challenge friends', 'Tak dapat disalin': 'Could not copy', 'Nak main lagi dengan kawan?': 'Want to play again with friends?', 'Nak': 'Yes', 'Mungkin': 'Maybe', 'Tak': 'No', 'Terima kasih!': 'Thank you!', 'Tulis cadangan': 'Write a suggestion',
    'Apa yang paling menyusahkan?': 'What was the most annoying part?', 'Contoh: lava laju sangat': 'Example: the lava is too fast', 'Jangan tulis nama, sekolah atau nombor telefon.': 'Do not write names, schools or phone numbers.', 'Hantar': 'Send', 'Tutup': 'Close', 'Terima kasih, dah dihantar.': 'Thank you, sent.',
  };
  const KUNCI = 'planet-rosak-bahasa', q = new URLSearchParams(location.search).get('lang'), sah = (v) => v === 'en' || v === 'ms' ? v : '';
  const simpan = (v) => { try { localStorage.setItem(KUNCI, v); } catch (e) { /* tiada simpanan */ } }, lama = () => { try { return sah(localStorage.getItem(KUNCI)); } catch (e) { return ''; } };
  // Kawasan yang faham Melayu bermula dengan Melayu, walaupun telefonnya berbahasa Inggeris. Pakej untuk laman lain bermula dengan Inggeris, dan ujian setempat dengan Melayu
  function teka() {
    if (window.PR_TEMPAT) return 'en'; if (!location.hostname.endsWith('haziqbuilds.com')) return 'ms'; let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* pelayar lama */ }
    return !z || /^Asia\/(Kuala_Lumpur|Kuching|Singapore|Brunei|Jakarta|Pontianak|Makassar|Jayapura)$|^Singapore$/.test(z) || (navigator.languages || []).some((l) => /^(ms|id)\b/i.test(l)) ? 'ms' : 'en';
  }
  const kini = sah(q) || lama() || teka(); if (sah(q)) simpan(kini);
  const corak = Object.entries(EN).filter(([k]) => k.includes('{}')).map(([k, v]) => [new RegExp('^' + k.split('{}').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), v]), ingat = new Map(), tiada = new Set();
  function cari(s) {
    if (Object.hasOwn(EN, s)) return EN[s]; for (const [r, v] of corak) { const m = r.exec(s); if (m) { let i = 0; return v.replace(/\{\}/g, () => T(m[++i])); } }
    if (/[a-z]{2}/.test(s)) tiada.add(s); return s;
  }
  function T(s) { if (kini === 'ms' || !s) return s; let v = ingat.get(s); if (v === undefined) { v = cari(s); if (ingat.size > 500) ingat.clear(); ingat.set(s, v); } return v; }
  T.kini = kini; T.EN = EN; T.tiada = tiada;   // tiada: ayat yang dipaparkan tanpa terjemahan, untuk ujian
  T.lain = kini === 'ms' ? 'English' : 'Bahasa Melayu';
  T.tukar = () => { const v = kini === 'ms' ? 'en' : 'ms', u = new URL(location.href); simpan(v); u.searchParams.set('lang', v); location.replace(u); };
  // Halaman ini ditulis dalam Melayu: tukar ayat dan label yang sudah ada
  if (kini === 'en') {
    document.documentElement.lang = 'en'; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.nodeValue.trim(); if (t && !n.parentNode.closest('script, style, kbd, svg, #cores, #gems, #b-n')) n.nodeValue = T(t); }
    for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', T(e.getAttribute('aria-label')));
  }
  window.PR_T = T;
})();
