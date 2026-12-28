// PLANET ROSAK · prototaip Lombong Lama (ujian cara main, berasingan daripada permainan utama)
// Dua kru, satu teras. Teras itu yang menahan lava: bila ia diangkat, lava naik.
// Jadi seluruh permainan ialah menyediakan jalan pulang dahulu, kemudian lari melaluinya.
// Aset: Kenney New Platformer Pack dan Background Elements Remastered (CC0).
'use strict';
(() => {
  const ASSET = window.PR_ASSETS || {};
  const img = (k, f) => { const i = new Image(); i.src = ASSET[k] || f; return i; };
  const atlas = img('atlas', '../assets/atlas.png'), far = img('latar', 'latar.png');
  let A = ASSET.map || null, F = ASSET.latarMap || null;
  if (!A) fetch('../assets/atlas.json').then((r) => r.json()).then((j) => { A = j; });
  if (!F) fetch('latar.json').then((r) => r.json()).then((j) => { F = j; });
  const $ = (id) => document.getElementById(id);
  const N = window.PR_RAMAI || null;   // main ramai (ramai.js). null dalam mod seorang, dan setiap cangkuk N di bawah tak berbuat apa-apa

  const T = window.PR_T, KIRA = window.PR_KIRA, kira = (e, b) => KIRA.kira(e, !!N, b); KIRA.aset = () => [atlas, A];   // kira.js: kiraan tanpa nama, dan baris Cabar kawan

  // ---------- Bunyi ----------
  // ---------- Simpanan: dalam peranti ini sahaja, tiada rangkaian ----------
  const KUNCI = 'planet-rosak-lombong', VERSI = 1; let bolehSimpan = true;
  const kosong = () => ({ v: VERSI, permata: 0, beli: {}, lencana: {}, rekod: {}, main: 0, tahu: false, bisu: false, rakan: true, rahsia: {}, simpan: null });
  function satuRekod(r) {   // simpanan lama ada satu rekod bagi setiap tahap: ambil yang terbaik, dan Santai hanya jika itu sahaja yang ada
    if (!r.santai && !r.biasa && !r.susah) return r; const l = r.biasa || r.susah ? [r.biasa, r.susah].filter(Boolean) : [r.santai], m = l.map((q) => q.masa).filter(Boolean);
    return { teras: Math.max(...l.map((q) => q.teras)), masa: m.length ? Math.min(...m) : 0 };
  }
  function baca() { try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (!d || d.v !== VERSI) return kosong(); delete d.tahap; d.rekod = satuRekod(d.rekod || {}); return { ...kosong(), ...d }; } catch (e) { return kosong(); } }
  function tulis() { if (N) return; try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch (e) { bolehSimpan = false; } }
  // Pusingan penuh (lima bintang dan bencana) terbuka selepas menang sekali. Disimpan berasingan kerana main ramai tak menyentuh kemajuan solo
  const BUKA = KUNCI + '-penuh', mahir = () => { try { return P.rekod.teras >= 3 || !!localStorage.getItem(BUKA); } catch (e) { return false; } }, bukaPenuh = () => { try { localStorage.setItem(BUKA, '1'); } catch (e) { /* tiada simpanan */ } };
  let P = N ? { ...kosong(), bisu: baca().bisu } : baca(); tulis();   // main ramai tak membaca atau mengubah kemajuan solo
  const HATI = 3, RETAK = 3, GANJAR_TERAS = 10;   // satu aturan untuk semua pemain
  const BENGKEL = {
    magnet: ['coin_gold', 'Magnet', 'Permata tertarik dari jauh.', 20], tangga: ['ladder_middle', 'Tangga', 'Dua tangga lagi.', 30],
    topi: ['hud_player_helmet_pink', 'Topi keras', 'Batu jatuh tak lagi menghentak awak.', 45], kasut: ['spring', 'Kasut ringan', 'Si Kuat lebih laju bila bawa beban.', 60],
    sejuk: ['snow', 'Penyejuk', 'Lava naik 10% lebih perlahan.', 80], hati: ['hud_heart', 'Hati', 'Satu hati lagi untuk semua watak.', 100],
  };
  const GANJAR = 15, LENCANA = {
    teras: ['star', 'Teras pertama', 'Selamatkan satu teras'], kawan: ['hud_player_green', 'Cukup empat', 'Guna keempat-empat watak'],
    hidup: ['flag_green_a', 'Planet hidup', 'Selamatkan lima teras'], utuh: ['rock', 'Tak retak', 'Lima teras, planet tak retak'],
    tegap: ['hud_heart', 'Tak tumbang', 'Lima teras, tiada pengsan'], laju: ['spring_out', 'Pantas', 'Lima teras bawah 20 minit'],
    permata: ['gem_blue', 'Pemburu', '50 permata sepusingan'], berani: ['fireball', 'Berani', 'Menang walau planet retak dua kali'],
  };
  const SFX = {}; let muted = P.bisu;
  const BUNYI = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';   // iPhone lama tak memainkan OGG
  for (const n of ['jump', 'coin', 'hurt', 'magic', 'select', 'throw', 'bump', 'gem', 'disappear']) { const a = new Audio(); a.preload = 'auto'; a.src = (ASSET.sfx && ASSET.sfx[n]) || `../assets/sfx_${n}.${BUNYI}`; SFX[n] = a; }
  function sfx(n, v = 0.5, rate = 1) { if (N) N.gema('sfx', [n, v, rate]); if (muted) return; try { const a = SFX[n].cloneNode(); a.volume = v; a.playbackRate = rate; a.play().catch(() => {}); } catch (e) { /* tiada audio */ } }
  const buzz = (ms) => { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* tak disokong */ } };

  // ---------- Kanvas ----------
  const cv = $('game'), ctx = cv.getContext('2d'), dark = document.createElement('canvas'), dctx = dark.getContext('2d');
  let VW = 0, VH = 0, TS = 40, DPR = 1, rot = false;
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  const isTouch = () => document.body.classList.contains('touch');
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); rot = isTouch() && innerHeight > innerWidth;
    const w = rot ? innerHeight : innerWidth, h = rot ? innerWidth : innerHeight, r = document.documentElement.style;
    r.setProperty('--vw', w / 100 + 'px'); r.setProperty('--vh', h / 100 + 'px'); document.body.classList.toggle('rot', rot);
    VW = Math.floor(w * DPR); VH = Math.floor(h * DPR); cv.width = VW; cv.height = VH; dark.width = Math.ceil(VW / 4); dark.height = Math.ceil(VH / 4);
    TS = Math.round(Math.max(24 * DPR, Math.min(VH / 12, VW / 19)));
  }
  addEventListener('resize', resize); resize();
  async function goLandscape() { if (!isTouch()) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { /* tak disokong */ } }

  // ---------- Peta ----------
  // s pasir (boleh dibom)  # batu keras (tak pecah, licin)  B bata (boleh dibom)  X peti (boleh ditumbuk)
  // = platform kayu  H tangga (dipasang Pemanjat)  ^ duri  t obor  D peti bom  g permata  C teras  K P kru
  // m tikus  q slime berduri  y lalat  f slime api  h ikan  w gergaji  b slime kotak  c penghantar  G pintu besi
  const MAP = [
    '............................................................................................................',
    '............................................................................................................',
    '............................................................................................................',
    '............................................................................................................',
    '............................................................................................................',
    '............................................................................................................',
    '............................................................................................................',
    '.........................................................................................................###',
    '####.....................................................................................................###',
    '####............................................g........................................................###',
    '####.ss......................................ssBBss......................................................###',
    '####sssss.................................ssss....ss.......................................g.............###',
    '####ssssst...X....D.P.K................sssssss=...sss.D...........Xg...g........g.........XX..g..........###',
    '###ssssssssssssssssssssssss.....sssssssssssssssssssssssssssBBBsssssssssssssssssssssssssssssssssssssssGGGs###',
    '###ssssssssssss...g.sssssss.....ssssssssssssssssss#####ssssBBBssss###################################...####',
    '###ssssssssss#########sssss...==ssssssssssssssssss#...G....BBB....G....##############################.....##',
    '###........ssssssssssssssss.....ssssssssssssssssss#g..G....BBB....G...g######.......#.......#.............##',
    '###........ssssssssssssssss...==ssssssssssssssssss#####===.....===###########.....g.#.......#.............##',
    '###..ggg...ssssssssssssssss.....sssssssssssssssssssssss.................#####....==.#.......#............g##',
    '########....sssss.............==...ssssssss......ss.......=====.........#####.......#.......#...........####',
    '########................................y........ss...y..............E......G.====..G...M...G...........####',
    '###..g.B..........X...........==..t.m........g....X........===gg...t###g..t.G..t..bgGgt###tgG...b.t.....####',
    '###...gB.....t...XX..D..t........X...ss..t........X.tgm...g.m......##################################...####',
    '###########ssssssssssssssssBBBssssssssssssss=====sssssss..ssss..ssssssss#############################...####',
    '###ssssssssssss....ssssssssBBBssssssss....ss===..sssssss^^ssss^^ssssssss#############################.....##',
    '###ssssssssssss....ssssssssBBBssssssss....ss.....sssssss##ssss##ssssssss#############################.....##',
    '###ssssssssssssss..ssssssssBBBssssssssss..ss..===sssssssssssssssssssssss#######...........................##',
    '###ssssssssssssssg.ssssssssBBBssssssssss.gss.....sssssssssssssssssssssss#######......g........gg.........g##',
    '###sss..........s......................s......===ss.....................#######.....===.......===.......####',
    '###sss..........s......................s.........BB.....................#######........y................####',
    '###.gG.........X..............................===BB.....................###...G.........................####',
    '###..G......t##XX........t.....D.......t..X.D.t..BB..N.t................###.J.G...t..........w....t.....####',
    '###sss===..########ssBBBs#########gg###############ssssss.............gg#######...##cccccc##################',
    '###sss.g...ssssssssssBBBssssssssss^^sssssssssssssss######............##########...##########################',
    '###sss..===ssssssssssBBBssssssssss##sssssssssssssss######............##########...##########################',
    '###sss...y..sssss......................ssssssssssss###..G.......h.......#######.g.##########################',
    '###sss..===.............................BB......sss###g.G.g.............#######...##########################',
    '###sss.............................C....BB......sss######....#......g...#######...##########################',
    '###sss..===.........X.............##....BB.Xg##gsss################.....#######.g.##########################',
    '###sss....t.....D..XX...t...f..t.####..ssssssssssss################.....#######...##########################',
    '###sssssssss===sssssssssssBBBssssssssssssssssssssss######.........................##########################',
    '############...###########BBB#########################..G.........h......g.h.g....##########################',
    '############===###########BBB#########################g.G..g..........g...........##########################',
    '############...###########BBB############################.......^^......####################################',
    '##########..===...........BBB.....................#######.....##############################################',
    '##########........................................#######.....##############################################',
    '##########..===..........................y...U....#######.g.............####################################',
    '##########..................................##....#######...............####################################',
    '##########..###..t....g....t....f....g....t####t..#######.....h...g.....####################################',
    '##########......###..###..###..###..###..#######..#######...............####################################',
    '##########......###..###..###..###..###..#######gg#######.V...........T.####################################',
    '##########g....=###==###==###==###==###==#######==##########################################################',
    '############################################################################################################',
    '############################################################################################################',
    '############################################################################################################',
    '############################################################################################################',
  ];
  const ORE = [[22, 16], [23, 17], [35, 16], [40, 23], [8, 26], [50, 20], [49, 29], [48, 36], [24, 24], [57, 14], [63, 14], [53, 25], [69, 25], [6, 24], [36, 24], [13, 33]];   // permata tertanam dalam pasir
  const LW = MAP[0].length, LH = MAP.length, TOP = 13;
  const HARD = '#', SOLID = '#sBXcG', SOFT = 'sBX';
  const KIND = { m: 'mouse', q: 'slime_spike', y: 'fly', f: 'slime_fire', h: 'fish', w: 'saw', b: 'slime_block' };
  let L = [], S = null;
  const tileAt = (x, y) => y < 0 ? '.' : (x < 0 || x >= LW || y >= LH) ? '#' : L[y][x];
  const solid = (c) => SOLID.includes(c);
  const land = (x, y) => '#s'.includes(tileAt(x, y));
  const GRAV = 34, TANGGA = 4, REACH = 20, DEEP = 54.6;
  // Selepas setiap teras selamat, lava surut tetapi tinggal lebih tinggi, dan mengejar lebih laju
  const REST = [DEEP, 50.7, 50.6, 50.5, 50.5, 50.5], TERAS = ['C', 'E', 'T', 'M', 'U'], PENDEK = ['C', 'T', 'M'];   // PENDEK: pusingan pertama, satu bintang bagi setiap kebolehan: Lombong (Si Kuat, Pemanjat), Tasik (Penyelam), Bilik Mesin (Jurutera)
  const ROLE = {
    kuat: { id: 'kuat', name: 'Si Kuat', col: 'pink', hex: '#ff7ba0', speed: 5, jump: 2.9 },
    selam: { id: 'selam', name: 'Penyelam', col: 'purple', hex: '#9b7bff', speed: 5.6, jump: 2.7 },
    juru: { id: 'juru', name: 'Jurutera', col: 'green', hex: '#3fc98a', speed: 6, jump: 2.8 },
    panjat: { id: 'panjat', name: 'Pemanjat', col: 'yellow', hex: '#ffc83d', speed: 6.2, jump: 3.6 },
  };
  // Tasik: air bersih yang tak bercampur dengan lava. Penyelam seorang sahaja boleh berenang.
  const LAKE = { x0: 57, x1: 72, y: 33, y1: 51 }, WATER = [[57, 72, 33, 51], [72, 82, 40, 43], [79, 82, 33, 43], [54, 57, 35, 37], [54, 57, 41, 43]], inLake = (x, y) => WATER.some(([a, b, t, d]) => x >= a && x < b && y > t && y < d + 0.2), wet = (p) => inLake(p.x, p.y - 0.6);
  // Bilik Mesin: lif tiga hentian, tuas, dua suis dan pintu besi. Panel lif ada di setiap hentian supaya Jurutera sentiasa boleh sampai.
  const LIFT = { x: 102.5, w: 1.5, stops: [32, 22, TOP] }, PANEL = [[99.5, 32], [99.5, 22], [99.5, TOP]], CONV = -2.2;
  const DOORS = [['sel', 78, 30, 31], ['timur', 76, 20, 21], ['kiri', 84, 20, 21], ['kanan', 92, 20, 21], ['tutup', 101, 13, 13, 3]];
  const LEVERS = [['sel', 96.5, 32], ['timur', 97.5, 22]], PLATES = [[80.5, 22], [94.5, 22]];
  // Setiap pusingan berbeza: tempat teras dipilih rawak, dan setiap kali turun ada bencana lain
  const SITES = { C: [[35, 38], [46, 38], [14, 31]], E: [[69.5, 21], [60.5, 19]], T: [[70.5, 51], [68.5, 44]] };
  // Setiap teras dimangga dengan tiga kunci. Cara mendapatkannya berbeza di setiap kawasan, dan tempatnya berubah setiap pusingan.
  // cara: curi = dibawa lari musuh, urut = suis ikut urutan warna, rosak = mesin perlu dibaiki, suis = suis berjangka, tiada = terus diambil
  const MANGGA = {
    C: {
      merah: { spr: 'red', di: [[4.6, 23], [16.5, 15]], satu: true },
      kuning: { spr: 'yellow', di: [[15.6, 26], [38.6, 26]] },
      hijau: { spr: 'green', di: [[3.8, 32], [4, 19]], satu: true },   // satu: tempat kedua perlu dibaling kawan atau dikorek dengan bom, jadi main seorang guna yang pertama sahaja
    },
    E: {
      merah: { spr: 'red', cara: 'curi', di: [[54.5, 23], [60.5, 23]] },
      kuning: { spr: 'yellow', di: [[52.2, 17], [68.6, 17]] },
      hijau: { spr: 'green', di: [[60.5, 15], [47.4, 13]] },
    },
    T: {
      merah: { spr: 'red', cara: 'curi', di: [[64.5, 36], [66.5, 42]] },
      kuning: { spr: 'yellow', di: [[55, 37], [55, 43]] },
      hijau: { spr: 'green', di: [[70.6, 33], [75.5, 43]] },
    },
    M: {
      merah: { spr: 'red', cara: 'urut', di: [[80, 22]] },
      kuning: { spr: 'yellow', di: [[104.6, 19], [104.6, 28]] },
      hijau: { spr: 'green', cara: 'rosak', di: [[82.9, 32], [96, 22]] },
    },
    U: Object.fromEntries([['merah', 'red', [13.5, 48], [16.6, 49]], ['kuning', 'yellow', [22.5, 49], [32.5, 49]], ['hijau', 'green', [37.5, 49], [41.6, 49]]].map(([id, spr, ...p]) => [id, { spr, cara: 'suis', di: p }])),
  };
  const jenis = (k) => MANGGA[k.a][k.id], KUNCI3 = MANGGA.C;
  // Pintu berjangka di Sayap Timur, dan pagar tasik yang dibuka oleh injap. dalam = julat x di sebalik pintu
  const GERBANG = [{ x: 54, y0: 15, y1: 16, dalam: [51, 55.45], sx: 65.5, sy: 23 }, { x: 66, y0: 15, y1: 16, dalam: [65.55, 71], sx: 53.4, sy: 23 }, { x: 56, y0: 35, y1: 36, injap: 1 }, { x: 56, y0: 41, y1: 42, injap: 1 }];
  const WARNA = [['merah', 'red', 78.6, 20], ['kuning', 'yellow', 79.1, 22], ['hijau', 'green', 81.5, 18]], BAIKI = 5;
  const PAGAR = { x: 5, y0: 30, y1: 31, px: 19.5, py: 32 };
  // Selepas setiap teras ada dua kerja membaiki planet, dan tiga selepas teras ketiga. Setiap satu cara mainnya lain, dan teras seterusnya terkunci sehingga semuanya siap.
  const KERJA_IDS = ['api', 'bendera', 'mesin', 'hujan', 'benih', 'bara', 'batu', 'haiwan', 'litar'], SUAR = { x: 36.8, y: 13 }, API = 12, PASANG = [0, 2, 4, 7, 9, 9], PASANG_LAMA = [0, 2, 4, 6, 9, 9];
  // Susunan dalam simpanan lama: sebelum Jurutera diawalkan, dan sebelum batu hidup diawalkan
  const LAMA = ['api', 'bendera', 'haiwan', 'hujan', 'benih', 'bara', 'litar', 'mesin', 'batu'], LAMA3 = ['api', 'bendera', 'mesin', 'hujan', 'benih', 'bara', 'haiwan', 'litar', 'batu'];
  const susunan = (j) => j.lama === 3 ? LAMA3 : j.lama ? LAMA : KERJA_IDS, dahSiap = (id) => S.kerja.siap > susunan(S.kerja).indexOf(id);
  const TIANG = [['red', 71.5], ['yellow', 75], ['green', 79.8], ['blue', 83.2]], URUTAN = [3, 4, 5, 6];   // bendera di gurun timur, dan panjang urutan setiap pusingan
  const BATU = [[60.5, 19], [14, 31], [46, 38]], RUMAH = [[6.6, 40], [7.8, 40], [9, 40]];   // rumah batu hidup di hujung kiri galeri paling bawah
  const PADANG = [68.5, 96], HUJAN = 24;   // kawasan hujan cahaya di gurun timur
  const BARA = [[58.6, 36.4], [64.5, 35.8], [70, 37], [69.6, 40], [60, 42], [67, 42], [76.5, 42.2], [59.4, 45.6], [63, 49], [68.5, 48], [59, 50]], PADAM = 16;
  const TUAS = [[83, 22], [85.4, 22], [88, 21], [91.4, 22], [93.5, 22]], LITAR = [1, 2, 2, 3];   // bilangan tarikan paling sedikit bagi setiap litar
  const HAIWAN = [['snail', 'snail_walk_a', 'snail_walk_b', 41.5, 32], ['frog', 'frog_idle', 'frog_jump', 66.8, 23], ['ladybug', 'ladybug_walk_a', 'ladybug_walk_b', 34.5, 38], ['worm', 'worm_normal_move_a', 'worm_normal_move_b', 38.6, 26], ['worm2', 'worm_ring_move_a', 'worm_ring_move_b', 7.5, 40]];
  const BENIH = [[[82.5, 13], [94.5, 13]], [[59.5, 23], [54.4, 23]], [[43, 32], [36.5, 32]], [[54.5, 32], [52.5, 32]]], TANAM = [20.4, 23, 34.3, 38.4];
  const STESEN = [[29.2, 40], [15.7, 26], [62.5, 51], [97.8, 22]];
  const HIVE = [[40, 21], [36, 29], [18, 30], [46, 29], [30, 37], [60, 20], [55, 30], [96, 19], [81, 19], [24, 46]];
  const RUNTUH = [[27, 31, 15, 17], [59, 61, 14, 16]];   // aci yang tertimbus dalam larian terakhir
  const rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b, c, d) => Math.hypot(a - c, b - d), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function init(o = {}) {
    const nc = o.nc || (mahir() ? 5 : 3), aktif = nc === 3 ? PENDEK : TERAS;
    L = []; const at = {}, torches = [], gems = [], boxes = [], foes = [];
    for (let y = 0; y < LH; y++) { L.push([]); for (let x = 0; x < LW; x++) {
      const c = MAP[y][x]; L[y].push('#sBX=^cG'.includes(c) ? c : '.');
      if (c === 't') torches.push({ x: x + 0.5, y: y + 1, lit: false });
      else if (c === 'g') gems.push({ x: x + 0.5, y: y + 0.6, k: ['gem_blue', 'gem_green', 'gem_red'][(x + y) % 3] });
      else if (c === 'D') boxes.push({ x: x + 0.5, y: y + 1, t: 9 });
      else if (KIND[c]) foes.push(mkFoe(KIND[c], x + 0.5, y + 1));
      else if ('KPCEUTNVMJ'.includes(c)) at[c] = { x: x + 0.5, y: y + 1 };
    } }
    tutupLubang(); for (const [x, y] of ORE) gems.push({ x: x + 0.5, y: y + 0.6, k: 'gem_yellow', ore: true });
    const beli = { ...(o.beli || P.beli) }, maxHati = HATI + (beli.hati ? 1 : 0);
    const mkP = (r, p) => ({ role: r, x: p.x, y: p.y, vx: 0, vy: 0, face: 1, ground: false, coy: 0, buf: 0, hp: maxHati, hitT: 0, anim: 0, sq: 0, carry: null, climb: false, cling: false, punch: 0, fly: 0, home: { ...p }, safe: [p.x, p.y] });
    // Main seorang tak guna tempat kedua C: ia di sebalik dua dinding bata, dan jalan pulangnya merentas lubang bom
    for (const id of Object.keys(SITES)) { const l = SITES[id], k = o.sites && o.sites[id] !== undefined ? o.sites[id] : id === 'C' && !learned ? 0 : !N && id === 'C' ? (Math.random() < 0.5 ? 0 : 2) : Math.floor(Math.random() * l.length); at[id] = { x: l[k][0], y: l[k][1] }; }
    S = { nc, jatuh: 0, beli, maxHati, maxRetak: RETAK, maxTangga: TANGGA + (beli.tangga ? 2 : 0), kuasa: beli.sejuk ? 0.9 : 1, rakan: o.rakan !== undefined ? o.rakan : P.rakan, jejak: [], jb: 0, jcur: 0, pagar: { on: false, open: false, kekal: false }, gerbang: GERBANG.map((g) => ({ ...g, t: 0, open: false })), petunjuk: 0,
      kunci: Object.keys(MANGGA).filter((a) => aktif.includes(a)).flatMap((a) => Object.keys(MANGGA[a]).map((id) => {
        const j = MANGGA[a][id], l = j.di, w = o.kunci && (a === 'C' ? o.kunci[id] : o.kunci[a] && o.kunci[a][id]), k = w !== undefined && w !== null ? w : !learned || !N && j.satu ? 0 : Math.floor(Math.random() * l.length), q = { a, id, k, x: l[k][0], y: l[k][1], ada: !!o.buka };
        if (j.cara === 'curi') { q.ox = q.x; q.oy = q.y; q.lepas = false; } else if (j.cara) { q.sorok = true; q.n = 0; q.t = 0; } if (j.cara === 'urut') q.urut = shuffle([0, 1, 2]); return q;
      })), plan: o.plan || shuffle(['gempa', 'gelap', 'letusan', 'sarang']), mala: '', final: false, seal: [], t: 0, on: false, over: false, players: [mkP(ROLE.kuat, at.K), mkP(ROLE.panjat, at.P), { ...mkP(ROLE.selam, at.N), home: { x: 18.5, y: TOP }, face: -1 }, { ...mkP(ROLE.juru, at.J), home: { x: 17, y: TOP } }], lift: { y: 32, to: 32, gear: 0, on: false, cd: 0 }, doors: DOORS.map(([id, x, y0, y1, w]) => ({ id, x, y0, y1, w: w || 1, open: false })), levers: LEVERS.map(([id, x, y]) => ({ id, x, y, on: false })), plates: PLATES.map(([x, y]) => ({ x, y, on: false })), spin: 0, valve: { x: at.V.x, y: at.V.y, on: false }, cur: 0, cam: { x: at.K.x, y: at.K.y - 2 },
      items: aktif.map((id) => mkItem('core', at[id].x, at[id].y, { id, home: { ...at[id] } })), torches, gems, got: 0, total: gems.length, boxes, foes, ladders: [], fx: [], late: [], rocks: [], rockT: 4,
      lava: DEEP, esc: false, escT: 0, burnt: false, faint: 0, shake: [0, 0], stop: 0, balls: [], ballT: 2, won: 0, tip: {}, sayT: 0, bank: 0, crack: 0, baiki: 0, cari: 0, heal: 0, hookT: 9, rahsia: {}, diam: 0, tukar: -1, guna: { 0: 1 }, basah: 0, buntu: { t: 0, p: 0, s: '', dah: false }, lima: { x: P.rahsia.hilang ? KHEMAH : GUA[0], y: P.rahsia.hilang ? TOP : GUA[1], ada: !!P.rahsia.hilang, t: 0 }, sentak: null, kerja: { v: 4, on: '', siap: 0, tiada: o.kerja !== true }, trek: [[], [], [], []], khemah: '', tunggu: 0, tabir: 0 };
    bebas(); for (const f of foes) range(f); S.nest = foes.map((f) => [f.k, f.x, f.y]);
  }
  // Dinding bata di tepi tasik dan sel Jurutera terbuka dari mula, jadi tiada watak terkurung menunggu yang lain
  function bebas() { for (const x of [48, 49]) if (L[12][x] === '.') L[12][x] = '=';   // anak tangga di lubang rahsia (x 46-49): tiga petak terlalu tinggi untuk tiga watak
    for (let y = 29; y < 32; y++) for (const x of [49, 50]) L[y][x] = '.'; const d = S.doors[0]; d.open = S.levers[0].on = true; for (let y = d.y0; y <= d.y1; y++) L[y][d.x] = '.'; }
  function mkItem(k, x, y, e = {}) { return { k, x, y, vx: 0, vy: 0, lit: 0, ground: false, ...e }; }
  function mkFoe(k, x, y) { return { k, x, y, ox: x, oy: y, by: y, dir: 1, t: Math.random() * 5, sp: k === 'fly' ? 1.8 : k === 'bee' ? 1.5 : k === 'mouse' ? 2 : k === 'fish' ? 2.4 : k === 'saw' ? 2.8 : 1.1, x0: x - 3, x1: x + 3 }; }
  function range(f) {   // julat ronda: berhenti di dinding dan tepi lantai
    if (f.k === 'fly' || f.k === 'fish' || f.k === 'bee') { f.x0 = f.x - 4; f.x1 = f.x + 4; for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) if (solid(tileAt(Math.floor(f.x + s * i), Math.floor(f.y - 0.5)))) { f[s < 0 ? 'x0' : 'x1'] = f.x + s * (i - 1); break; } return; }
    if (f.k === 'saw') { f.x0 = f.x - 2.5; f.x1 = f.x + 1.5; return; }
    for (const s of [-1, 1]) { let i = 0; while (i < 6 && !solid(tileAt(Math.floor(f.x + s * (i + 1)), Math.floor(f.y - 0.5))) && solid(tileAt(Math.floor(f.x + s * (i + 1)), Math.floor(f.y + 0.1)))) i++; f[s < 0 ? 'x0' : 'x1'] = f.x + s * i; }
  }
  const pemain = () => N && N.orang ? N.orang() : [me()], hampir = (x, y) => pemain().reduce((a, p) => dist(p.x, p.y, x, y) < dist(a.x, a.y, x, y) ? p : a);   // watak yang dikawal manusia, dan yang paling dekat dengan satu tempat
  const me = () => S.players[S.cur], kuat = () => S.players[0], panjat = () => S.players[1], selam = () => S.players[2], juru = () => S.players[3], core = (id = 'C') => S.items.find((i) => i.k === 'core' && i.id === id && !i.gone);
  // Hanya dua mesej semasa bermain: lava naik, dan lava dekat. Yang lain semuanya dilihat, bukan dibaca.
  function amaran(m, t) { if (N) N.gema('amaran', [m, t]); m = T(m); if ($('say').textContent !== m) $('say').textContent = m; $('say').classList.add('on'); S.sayT = t; }

  // ---------- Kesan ----------
  function bits(n, x, y, k, v = 6, up = 6) { if (N) N.gema('bits', [n, x, y, k, v, up]); for (let i = 0; i < k; i++) S.fx.push({ n, x, y, vx: rnd(-v, v), vy: -rnd(0, up), t: rnd(0.35, 0.8), r: rnd(0.25, 0.6), s: rnd(-6, 6), a: rnd(0, 6) }); if (S.fx.length > 260) S.fx.splice(0, S.fx.length - 260); }
  const terkubur = (g) => solid(tileAt(Math.floor(g.x), Math.floor(g.y)));   // permata di bawah peti penutup tak nampak dan tak boleh dikutip
  const PAPAN = [34, 35], tutupLubang = () => { for (const x of PAPAN) if (L[32][x] === '.') L[32][x] = 'X'; }, bukaLubang = () => { for (const x of PAPAN) if (L[32][x] === 'X') { L[32][x] = '.'; bits('brick_brown_diagonal', x + 0.5, 32.5, 4); } };
  function kick(p, x = 0, y = 1) { S.shake = [x * p, y * p]; }
  const later = (t, f) => S.late.push({ t, f });

  // ---------- Fizik ----------
  function hits(x, y, hw, h, from) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6), y0 = Math.floor(y - h), y1 = Math.floor(y - 1e-6);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty); if (solid(c)) return true;
      if (from !== undefined && from <= ty + 1e-3 && (c === '=' || (c === 'H' && tileAt(tx, ty - 1) !== 'H'))) return true;
    }
    return false;
  }
  function move(b, dt, hw, h, drop) {
    let nx = b.x + b.vx * dt; b.wall = 0; b.lift = false;
    if (hits(nx, b.y, hw, h)) { const st = Math.sign(b.vx) * 0.02; nx = b.x; while (st && !hits(nx + st, b.y, hw, h) && Math.abs(nx - b.x) < Math.abs(b.vx * dt)) nx += st; b.wall = Math.sign(b.vx); if (b.bounce) b.vx *= -0.35; else b.vx = 0; }
    b.x = nx;
    const py = b.y, one = b.vy > 0 && !drop ? py : undefined; let ny = b.y + b.vy * dt; b.ground = false;
    if (hits(b.x, ny, hw, h, one)) {
      const st = Math.sign(b.vy) * 0.02; ny = b.y; while (st && !hits(b.x, ny + st, hw, h, one) && Math.abs(ny - b.y) < Math.abs(b.vy * dt) + 0.02) ny += st;
      if (b.vy > 0) { b.ground = true; b.land = b.vy; } b.vy = b.bounce && b.vy > 6 ? -b.vy * 0.25 : 0;
    }
    const l = S.lift; if (!drop || l.y > 31.9) if (b.vy >= 0 && Math.abs(b.x - LIFT.x) < LIFT.w + hw * 0.5 && py <= l.y + 0.06 && ny >= l.y - 0.01) { ny = l.y; b.land = b.ground ? b.land : b.vy; b.vy = 0; b.ground = b.lift = true; }
    b.y = ny;
  }
  function liftStep(dt) {
    const l = S.lift, o = l.y; l.cd = Math.max(0, l.cd - dt);
    if (N && l.y === l.to) { l.rehat = Math.max(0, (l.rehat || 0) - dt); if (l.nanti && !l.rehat) { l.to = l.nanti; l.nanti = 0; } }   // panggilan dari tingkat lain tunggu dua saat, supaya yang di sini sempat naik
    if (l.on && l.y !== l.to) { const d = l.to - l.y; l.y = Math.abs(d) < 5 * dt ? l.to : l.y + Math.sign(d) * 5 * dt; if (l.y === l.to) { l.rehat = 2; sfx('bump', 0.4, 0.7); kick(0.08); } }
    if (l.y !== o) for (const b of [...S.players, ...S.items]) if (b.lift && !b.held) { b.y = l.y; for (let n = 0; n < 30 && hits(b.x, b.y - 0.02, 0.3, 1.2); n++) b.x += Math.sign(LIFT.x - b.x) * 0.05; }   // yang berdiri di tepi lif tak lagi masuk ke dalam batu
    if (l.on) S.spin += dt;
  }
  function openDoor(id) {
    const d = S.doors.find((q) => q.id === id); if (d.open) return; d.open = true; for (let y = d.y0; y <= d.y1; y++) for (let x = d.x; x < d.x + d.w; x++) L[y][x] = '.';
    bits('brick_grey', d.x + d.w / 2, d.y1, 6); sfx('magic', 0.6, 0.8); kick(0.25);
  }
  const kunciLagi = (a = 'C') => S.kunci.filter((k) => k.a === a && !k.ada);
  const kawasan = (p) => p.y > 43.2 && p.x < 51 ? 'U' : p.x >= 72 && !(p.y > 39 && p.x < 82) ? 'M' : p.x >= 51 && p.y > 27 ? 'T' : p.x >= 46 && p.y < 27 ? 'E' : 'C';
  const perluKerja = (a) => { sfx('bump', 0.4); tunjuk(a); };
  const terkunci = (c) => c.up || S.esc ? null : S.kerja.on ? ['Terkunci', () => perluKerja()] : !kunciLagi(c.id).length ? null : ['Terkunci', () => perluKerja(c.id)];
  function dapat(k) {
    k.ada = true; if (k.a === 'C' && k.x < PAGAR.x && k.y > 30) S.pagar.kekal = true; const n = kunciLagi(k.a); sfx('gem', 0.7, 1.1); buzz(40); bits('star', k.x, k.y - 0.6, 8, 4, 6); hud(); potret();
  }
  const pijak = (x, y) => pemain().some((p) => !p.held && Math.abs(p.x - x) < 0.62 && Math.abs(p.y - y) < 0.35 && p.ground);
  const detik = (o, n) => { if (Math.ceil(o * 2) !== Math.ceil(n * 2) && n > 0) sfx('select', n < 3 ? 0.3 : 0.14, n < 3 ? 1.5 : 1); };
  function gerbangStep(dt) {
    for (const g of S.gerbang) {
      if (g.sx) { const o = g.t; g.t = Math.max(0, g.t - dt); if (pijak(g.sx, g.sy)) { if (!o) sfx('select', 0.6, 0.7); g.t = 8; } else detik(o, g.t); }
      const buka = g.injap ? S.valve.on : g.t > 0 || g.open && S.players.some((p) => !p.lost && p.y < 17.4 && p.y > 14 && p.x > g.dalam[0] && p.x < g.dalam[1]);
      if (buka !== g.open) { g.open = buka; for (let y = g.y0; y <= g.y1; y++) L[y][g.x] = buka ? '.' : 'G'; sfx('magic', 0.4, buka ? 1 : 0.7); }
    }
  }
  function kunciKhas(k, dt) {
    const c = jenis(k).cara;
    if (c === 'curi' && !k.lepas) {
      const f = S.foes.find((q) => !q.dead && q.ox === k.ox && q.oy === k.oy); if (f) { f.curi = true; k.x = f.x; k.y = f.y - 0.6; }
      else { k.lepas = true; k.y += 0.5; bits('star', k.x, k.y, 4); }
    }
    if (c === 'urut' && k.sorok) for (const [i, [, , x, y]] of WARNA.entries()) {
      if (!pijak(x, y) || k.urut.indexOf(i) < k.n) { if (k.pijak === i) k.pijak = -1; continue; }
      if (k.urut[k.n] === i) { k.n++; k.pijak = -1; sfx('magic', 0.5, 0.8 + k.n * 0.2); }
      else {   // lalu sahaja tak dikira salah, berdiri di situ baru dikira
        const o = k.pijak === i ? k.tp : 0; k.pijak = i; k.tp = o + dt; if (o < 0.35 && k.tp >= 0.35) { sfx('bump', 0.4); kick(0.15, 1, 0); k.n = 0; }
      }
      if (k.n === 3) { k.sorok = false; k.y = 17.2; sfx('gem', 0.6); kick(0.15); }
    }
    if (c === 'suis') { const o = k.t; k.t = Math.max(0, k.t - dt); if (pijak(k.x, k.y)) { if (!o) { sfx('magic', 0.5, 1); hud(); } k.t = 11; } else { detik(o, k.t); if (o && !k.t) { hud(); sfx('disappear', 0.4); } } }
  }
  function kunciStep(dt) {
    const g = S.pagar, o = g.on; g.on = S.players.some((q) => !q.lost && !q.held && Math.abs(q.x - PAGAR.px) < 0.75 && Math.abs(q.y - PAGAR.py) < 0.35); if (g.on && !o) sfx('select', 0.5, 0.7);
    const buka = g.on || g.kekal || S.players.some((q) => !q.lost && Math.abs(q.x - PAGAR.x - 0.5) < 0.95 && Math.abs(q.y - PAGAR.y1 - 1) < 1.5 && g.open);
    if (buka !== g.open) { g.open = buka; for (let y = PAGAR.y0; y <= PAGAR.y1; y++) L[y][PAGAR.x] = buka ? '.' : 'G'; sfx('magic', 0.4, buka ? 1 : 0.7); }
    gerbangStep(dt);
    for (const k of S.kunci) if (!k.ada) {
      kunciKhas(k, dt); if (k.sorok || k.lepas === false) continue; const x = Math.floor(k.x), c = tileAt(x, Math.floor(k.y - 0.5));
      if (!solid(c)) { const f = Math.floor(k.y + 0.02), b = tileAt(x, f); if (!solid(b) && b !== '=' && b !== 'H') k.y = Math.min(k.y + (inLake(k.x, k.y) ? 4 : 11) * dt, f + 1); }   // kunci yang terlepas jatuh ke lantai
      if (!solid(c) && pemain().some((p) => !p.lost && !p.held && dist(p.x, p.y - 0.6, k.x, k.y - 0.5) < (wet(p) ? 1.3 : 0.95))) dapat(k);
    }
    { const u = kunciLagi('U'); if (u.length && u.every((k) => k.t > 0)) { for (const k of u) k.ada = true; dapat(u[0]); } }
    for (const b of S.boxes) { const f = Math.floor(b.y + 0.05); if (!solid(tileAt(Math.floor(b.x), f)) && b.y < LH - 1) b.y = Math.min(f + 1, b.y + 0.25); }   // peti jatuh bila lantainya dibom
  }

  // ---------- Kerja membaiki planet ----------
  const tapak = (x, y) => { let f = Math.floor(y + 0.02); while (f < LH - 1 && !solid(tileAt(Math.floor(x), f)) && tileAt(Math.floor(x), f) !== '=') f++; return f; };
  const oborKerja = () => S.torches.filter((t) => t.y > TOP && t.y < 41 && t.x < 49.5 && !(t.y < 24 && t.x < 20));
  function mulaKerja() {
    const j = S.kerja; if (j.tiada || j.siap >= (j.lama ? PASANG_LAMA : PASANG)[S.bank] || j.siap >= KERJA_IDS.length) return false; const id = j.on = susunan(j)[j.siap];
    if (id === 'api') { j.api = -1; j.t = 0; const l = oborKerja(); for (const t of l) t.lit = false; l.reduce((a, b) => b.y > a.y ? b : a).lit = true; }
    if (id === 'haiwan') j.h = HAIWAN.map((h, i) => ({ i, x: h[3], y: h[4], p: -1, ok: false, t: i, d: 1 }));
    if (id === 'benih') { j.b = BENIH.map((l) => { const [x, y] = l[Math.floor(Math.random() * l.length)]; return { x, y, n: 0, ada: false }; }); j.tanam = [false, false, false, false]; }
    if (id === 'mesin') { j.m = [false, false, false, false]; j.kekal = null; }
    if (id === 'bendera') { j.r = 0; urutBaru(j); }
    if (id === 'hujan') Object.assign(j, { n: 0, jatuh: [], jt: 0.6, bt: 2.5, siri: 0 });
    if (id === 'batu') { j.batu = [false, false, false]; susunBatu(); }
    if (id === 'bara') { j.n = 0; j.bara = []; j.bt = 0; }
    if (id === 'litar') { j.r = 0; litarBaru(j); }
    j.bip = 0; hud(); return true;
  }
  function urutBaru(j) { const n = URUTAN[j.r]; do { j.u = Array.from({ length: n }, () => Math.floor(Math.random() * 4)); } while (new Set(j.u).size < 3 || j.u.some((v, i) => i && v === j.u[i - 1])); j.i = 0; j.main = null; }
  function litarBaru(j) { j.l = [true, true, true, true, true]; for (const i of shuffle([0, 1, 2, 3, 4]).slice(0, LITAR[j.r])) tarik(j, i); if (j.l.every(Boolean)) tarik(j, 2); }
  const tarik = (j, i) => { for (const k of [i - 1, i, i + 1]) if (k >= 0 && k < 5) j.l[k] = !j.l[k]; };
  const susunBatu = () => { S.items = S.items.filter((i) => i.k !== 'batu'); for (const p of S.players) if (p.carry && p.carry.k === 'batu') p.carry = null; S.kerja.batu.forEach((ok, n) => { if (!ok) S.items.push(mkItem('batu', BATU[n][0], BATU[n][1], { n, home: { x: BATU[n][0], y: BATU[n][1] } })); }); };
  const batuPulang = (it) => { Object.assign(it, { x: it.home.x, y: it.home.y, vx: 0, vy: 0 }); sfx('disappear', 0.4, 1.4); };
  const diPadang = (p) => p.y < TOP + 0.3 && p.x > PADANG[0] - 1 && p.x < PADANG[1] + 1;
  function siapKerja() {
    const j = S.kerja; j.on = ''; j.siap++; for (const p of S.players) p.hp = S.maxHati; sfx('gem', 0.8, 0.9); buzz([40, 40, 90]); kick(0.3); bits('star', me().x, me().y - 1.2, 14, 5, 8); mulaKerja(); hud(); potret(); tunjukJalan(1.8);
  }
  const majuKerja = () => { hud(); potret(); };
  const diStesen = (i) => { const p = S.players[i], [x, y] = STESEN[i]; return !p.lost && !p.held && Math.abs(p.x - x) < 0.8 && Math.abs(p.y - y) < (i === 2 ? 1.3 : 0.4); };
  const terkurung = () => selam().lost || juru().lost;
  function rakanSasaran() {   // jalan ke rakan yang masih terkurung, sepetak demi sepetak
    const p = me(), q = selam(); if (q.lost) return [['hud_player_purple', q.x, q.y]]; if (S.levers[0].on) return [['hud_player_green', juru().x, juru().y]];
    if (p !== q) return [['hud_player_purple', q.x, q.y]];
    return [p.x < 72 ? ['hud_player_green', 74, 42] : p.y > 33 ? ['hud_player_green', 80.5, 33] : ['lever_right', S.levers[0].x, S.levers[0].y]];
  }
  function kerjaSasaran() {   // [ikon, x, y] untuk anak panah di tepi skrin
    const j = S.kerja;
    if (j.on === 'api') { const l = oborKerja(), g = l.filter((t) => !t.lit), p = me(); if (j.api < 0) { const s = l.filter((t) => t.lit).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0] || l.reduce((a, b) => b.y > a.y ? b : a); return [['torch_on_a', s.x, s.y]]; } const n = g.sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; return [n ? ['torch_off', n.x, n.y] : ['torch_on_a', SUAR.x, SUAR.y]]; }
    if (j.on === 'haiwan') { const l = j.h.filter((h) => !h.ok && h.p < 0); return l.length ? l.map((h) => [HAIWAN[h.i][1], h.x, h.y]) : [['tuding', 29, TOP]]; }
    if (j.on === 'benih') { const l = j.b.filter((b) => !b.ada); return l.length ? l.filter((b) => dist(b.x, b.y, me().x, me().y) > 11).map((b) => ['grass', b.x, b.y]) : TANAM.filter((_, i) => !j.tanam[i]).map((x) => ['grass', x, TOP]); }
    if (j.on === 'bendera') return diPadang(me()) ? [] : [['flag_red_a', 77, TOP]];
    if (j.on === 'hujan') return diPadang(me()) ? [] : [['coin_gold', 80, TOP]];
    if (j.on === 'bara') return j.bara.length ? j.bara.map((b) => ['fireball', BARA[b][0], BARA[b][1]]) : [['fireball', 62, 36]];
    if (j.on === 'batu') return kuat().carry && kuat().carry.k === 'batu' ? [['sign_left', RUMAH[1][0], RUMAH[1][1]]] : S.items.filter((i) => i.k === 'batu').map((i) => ['block_rest', i.x, i.y]);
    if (j.on === 'litar') return Math.abs(me().y - 21.5) < 1 && Math.abs(me().x - 88) < 6 ? [] : [['lever_right', 88, 21]];
    if (j.on === 'mesin') return terkurung() ? rakanSasaran() : j.m[S.cur] ? [] : [['switch_blue', STESEN[S.cur][0], STESEN[S.cur][1]]];
    return [];
  }
  const isyarat = () => { const j = S.kerja; if (j.on !== 'benih') return 0; const p = me(), d = Math.min(...j.b.filter((b) => !b.ada).map((b) => dist(b.x, tapak(b.x, b.y), p.x, p.y))); return d < 2.2 ? 4 : d < 5 ? 3 : d < 9 ? 2 : d < 14 ? 1 : 0; };
  // ---------- Rahsia: lima benda kecil yang tak pernah disebut dalam panduan ----------
  const GUA = [48.3, 13], KHEMAH = 12.4, LAGU = [1, 1.25, 1.5, 1.25, 1.12, 1.33, 1.68, 1.5], TAPAK_TARI = ['front', 'duck', 'jump', 'duck'];
  function jumpa(id) {
    if (S.rahsia[id]) return; S.rahsia[id] = 1; const baru = !P.rahsia[id]; if (baru) { P.rahsia[id] = 1; P.permata += 5; tulis(); }
    sfx('gem', 0.7, 1.4); bits('star', me().x, me().y - 1.2, 12, 5, 8);
  }
  const pokok = (p) => { const j = S.kerja; return j.tanam && p.y < TOP + 0.1 ? TANAM.findIndex((x, i) => j.tanam[i] && dahSiap('benih') && Math.abs(x - p.x - p.face * 0.5) < 1) : -1; };
  function kelapa(p) { const i = pokok(p), k = S.rahsia.pokok || (S.rahsia.pokok = []); if (i < 0) return; bits('grass', TANAM[i], TOP - 3, 5, 2, 2); if (k.includes(i)) return; k.push(i); S.gems.push({ x: TANAM[i] + p.face * 0.8, y: TOP - 0.5, k: 'gem_red', free: 0.4, extra: true }); jumpa('kelapa'); }
  function ketukBata() { if (selam().lost && tileAt(50, 30) === 'B' && dist(me().x, me().y, 48, 31) < 9 && S.t % 2.6 < 0.4 && !(S.ketukT > S.t)) { S.ketukT = S.t + 1; sfx('bump', 0.3, 1.5); later(0.18, () => sfx('bump', 0.3, 1.5)); } }
  function rahsiaStep(dt) {
    ketukBata();
    const p = me(), z = S.lima, [mx, my] = aim(), sibuk = mx || my || tJ || keys.size || !p.ground || S.esc || S.sayT > 0 && !S.tari;
    if (!z.ada && !z.t && S.players.some((q) => !q.lost && dist(q.x, q.y, z.x, z.y) < 1.6)) { z.t = S.t; jumpa('hilang'); }
    if (!z.ada && z.t && S.t - z.t > 2.2) { bits('star', z.x, z.y - 0.8, 8, 4, 6); sfx('disappear', 0.5, 1.4); z.ada = true; z.x = KHEMAH; z.y = TOP; }
    if (sibuk) { S.diam = 0; S.tari = 0; } else if ((S.diam += dt) > 20 && !S.tari) { S.tari = S.t; S.ketuk = -1; jumpa('tari'); }
    if (S.tari) { const b = Math.floor((S.t - S.tari) * 3); if (b !== S.ketuk) { S.ketuk = b; if (b < 24) sfx('select', 0.16, LAGU[b % 8]); } }
    const h = my > 0 && p.ground && p.y < TOP + 0.1 && Math.abs(p.vx) < 0.5 && (S.kerja.h || []).find((q) => q.ok && !q.salam && Math.abs(q.x - p.x) < 1);
    S.tunduk = h ? (S.tunduk || 0) + dt : 0; if (S.tunduk > 1.2) { S.tunduk = 0; h.salam = S.t; S.gems.push({ x: h.x, y: TOP - 0.5, k: 'gem_blue', free: 0.4, extra: true }); bits('heart', h.x, h.y - 0.8, 4, 2, 5); jumpa('salam'); }
  }
  function limaLukis() {
    const z = S.lima, i = Math.floor((S.t - (S.tari || 0)) * 3), dekat = z.t && !z.ada, lompat = S.won || dekat || !S.tari && S.t % 7 < 0.7, up = S.tari ? (i % 4 === 2 ? 0.35 : 0) : lompat ? Math.abs(Math.sin(S.t * (dekat || S.won ? 9 : 9))) * 0.35 : 0;
    fspr(far, 'beige_' + (S.tari ? TAPAK_TARI[i % 4] : up > 0.12 ? 'jump' : S.t % 5 < 1.6 ? 'front' : 'idle'), sx(z.x), sy(z.y - up), 2);
  }
  function kerjaAksi(p) {
    const j = S.kerja; if (!j.on || p.carry || p.held || !p.ground) return null;
    if (j.on === 'bendera') return benderaAksi(j, p); if (j.on === 'litar') return litarAksi(j, p); if (j.on !== 'benih') return null;
    const i = TANAM.findIndex((x, k) => !j.tanam[k] && Math.abs(x - p.x) < 0.9), n = j.b.filter((b) => b.ada).length - j.tanam.filter(Boolean).length;
    if (i >= 0 && n > 0 && Math.abs(p.y - TOP) < 0.2) return ['Tanam', () => { j.tanam[i] = S.t; sfx('magic', 0.6, 1.2); bits('grass', TANAM[i], TOP - 0.3, 6, 3, 6); majuKerja(); if (j.tanam.every(Boolean)) siapKerja(); }];
    if (isyarat() < 3 || S.foes.some((f) => !f.dead && dist(f.x, f.y, p.x, p.y) < 1.8)) return null;
    return ['Gali', () => {
      const b = j.b.find((q) => !q.ada && Math.abs(q.x - p.x) < 0.75 && Math.abs(tapak(q.x, q.y) - p.y) < 0.5); p.punch = 0.12; bits('brick_brown', p.x, p.y, 4, 3, 6); sfx('bump', 0.5, b ? 1.1 + b.n * 0.2 : 0.7);
      if (!b || ++b.n < 3) return;
      b.ada = true; sfx('gem', 0.7, 1.2); bits('grass', b.x, p.y - 0.3, 6, 4, 8); majuKerja();
    }];
  }
  function benderaAksi(j, p) {
    const i = TIANG.findIndex(([, x]) => Math.abs(x - p.x) < 1.1); if (i < 0 || p.y > TOP + 0.2) return null;
    if (!j.main || !j.main.siap) return ['Tengok dulu', () => {}, true];
    return ['Naikkan', () => {
      j.naik = [i, 0.5]; sfx('magic', 0.5, 0.8 + i * 0.2); if (j.u[j.i] !== i) { sfx('bump', 0.6, 0.6); j.i = 0; j.main = { t: -1.2 }; hud(); kick(0.15, 1, 0); return; }
      j.i++; bits('star', TIANG[i][1], TOP - 1.4, 3, 3, 5); if (j.i < j.u.length) return; j.r++; sfx('gem', 0.6, 0.9 + j.r * 0.1); if (j.r >= URUTAN.length) return siapKerja();
      urutBaru(j); j.main = { t: -1.4 }; majuKerja();
    }];
  }
  function litarAksi(j, p) {
    let i = -1, d = 0.9; TUAS.forEach(([x, y], k) => { if (Math.abs(y - p.y) < 0.3 && Math.abs(x - p.x) < d) { d = Math.abs(x - p.x); i = k; } }); if (i < 0) return null;
    if (j.tunggu) return null; if (p.role.id !== 'juru') return ['Terkunci', () => { sfx('bump', 0.4); }];
    return ['Tarik tuas', () => {
      tarik(j, i); p.punch = 0.1; sfx('bump', 0.5, 0.8 + j.l.filter(Boolean).length * 0.12); hud(); if (!j.l.every(Boolean)) return;
      j.r++; sfx('gem', 0.6, 0.9 + j.r * 0.1); for (const [x, y] of TUAS) bits('star', x, y - 1.8, 2, 3, 5); if (j.r >= LITAR.length) return siapKerja(); j.tunggu = S.t + 1.1; majuKerja();   // lampu kekal menyala sekejap, dan satu gear di belakang mula berpusing
    }];
  }
  function hujanStep(j, p, dt) {   // cahaya jatuh, tinggal sekejap di tanah. Batu jatuh di tempat yang berkilau merah
    const buka = diPadang(p); if (buka && !p.lost) {
      const tempat = (l) => clamp(p.x + rnd(-l, l), PADANG[0], PADANG[1]);
      j.jt -= dt; if (j.jt <= 0) { j.jt = rnd(1.1, 1.7); j.jatuh.push({ x: tempat(7), y: TOP - 8, t: 0 }); }
      j.bt -= dt; if (j.bt <= 0) { j.bt = rnd(1.5, 2.4) * (j.n > HUJAN / 2 ? 0.75 : 1); j.jatuh.push({ x: clamp(p.x + p.vx * 0.9 + rnd(-1.5, 1.5), PADANG[0], PADANG[1]), y: TOP - 8, t: 0, batu: true, w: 0.8, vy: 2 }); }
    }
    for (const b of j.jatuh) {
      if (b.batu) { if (b.w > 0) { b.w -= dt; continue; } b.vy += 24 * dt; b.y += b.vy * dt; if (dist(p.x, p.y - 0.7, b.x, b.y - 0.5) < 0.85) { b.hilang = true; j.siri = 0; hurt(p, Math.sign(p.x - b.x) || 1); } if (b.y >= TOP) { b.y = TOP; b.hilang = true; } if (b.hilang) { bits('brick_grey', b.x, b.y - 0.4, 6); sfx('bump', 0.35, 0.8); } continue; }
      if (b.y < TOP) b.y = Math.min(TOP, b.y + 5.5 * dt); else { b.t += dt; if (b.t > 2.4) { b.hilang = true; j.siri = 0; } }
      if (!p.lost && dist(p.x, p.y - 0.7, b.x, b.y - 0.4) < 1) { b.hilang = true; j.n++; j.siri++; sfx('gem', 0.45, 0.9 + Math.min(j.siri, 10) * 0.06); bits('star', b.x, b.y - 0.5, 4, 3, 5); hud(); if (j.n >= HUJAN) { j.jatuh = []; return siapKerja(); } }
    }
    j.jatuh = j.jatuh.filter((b) => !b.hilang);
  }
  function baraStep(j, p, dt) {   // bara muncul di tempat rawak dalam tasik. Pecut memadamkannya, sentuhan biasa hanya menolak
    j.bt -= dt; if (j.bt <= 0 && j.bara.length < 4 && j.n + j.bara.length < PADAM) { j.bt = j.bara.length < 2 ? 0.3 : 3.5; const l = BARA.map((_, i) => i).filter((i) => !j.bara.includes(i) && i !== j.akhir && dist(p.x, p.y, BARA[i][0], BARA[i][1]) > 3.5); j.bara.push(l[Math.floor(Math.random() * l.length)]); }
    for (const i of j.bara) if (Math.random() < dt * 5) S.fx.push({ n: 'fireball', x: BARA[i][0] + rnd(-0.3, 0.3), y: BARA[i][1] - 0.6, vx: rnd(-0.4, 0.4), vy: -2, t: 0.6, r: 0.16, s: 3, a: 0 });
    if (p.role.id !== 'selam' || p.lost || !wet(p)) return;
    const i = j.bara.find((b) => dist(p.x, p.y - 0.6, BARA[b][0], BARA[b][1] - 0.4) < (p.dash > -0.08 ? 1.35 : 0.8)); if (i === undefined) return;
    if (p.dash <= -0.08) return hurt(p, Math.sign(p.x - BARA[i][0]) || 1, true);
    j.bara.splice(j.bara.indexOf(i), 1); j.akhir = i; j.n++; sfx('disappear', 0.5, 1.2 + (j.n % 4) * 0.1); bits('gem_blue', BARA[i][0], BARA[i][1] - 0.5, 7, 4, 5); S.stop = 0.04; majuKerja(); if (j.n >= PADAM) siapKerja();
  }
  function kerjaStep(dt) {
    const j = S.kerja; if (S.won) return;
    for (const h of j.h || []) if (h.ok) { h.t += dt; const v = Math.sin(h.t * 0.7 + h.i) > 0 ? 0.7 : 0; h.x += h.d * v * dt; if (h.x > h.r + 1.6) h.d = -1; if (h.x < h.r - 1.6) h.d = 1; h.y = TOP; }
    if (!j.on || S.esc) return; const p = me();
    if (j.on === 'api') {
      const l = oborKerja(), asal = l.reduce((a, b) => b.y > a.y ? b : a); asal.lit = true;
      if (j.api >= 0) {
        const q = S.players[j.api], o = j.t; if (!S.sentak) j.t -= dt; detik(o, j.t); if (Math.random() < dt * 14) S.fx.push({ n: 'fireball', x: q.x + rnd(-0.2, 0.2), y: q.y - 1.7, vx: rnd(-0.6, 0.6), vy: -3, t: 0.35, r: 0.22, s: 3, a: 0 });
        for (const t of l) if (dist(q.x, q.y, t.x, t.y) < 1.6) { if (!t.lit) { t.lit = true; sfx('magic', 0.5, 1.3); bits('fireball', t.x, t.y - 0.7, 6, 3, 5); majuKerja(); } j.t = API; }
        if (l.every((t) => t.lit) && dist(q.x, q.y, SUAR.x, SUAR.y) < 1.4) { j.api = -1; bits('fireball', SUAR.x, SUAR.y - 1.5, 16, 5, 9); return siapKerja(); }
        if (j.t <= 0 || q.hitT > 1.2 || wet(q)) { j.api = -1; sfx('disappear', 0.5, 1.3); bits('brick_grey', q.x, q.y - 1.6, 5, 2, 3); }
      } else if (!p.lost && p.hitT <= 1) { const t = l.find((k) => k.lit && dist(p.x, p.y, k.x, k.y) < 1.3); if (t) { j.api = S.cur; j.t = API; sfx('magic', 0.5, 1); hud(); } }
    }
    if (j.on === 'haiwan') {
      for (const [i, q] of S.players.entries()) { const T = S.trek[i], z = T[T.length - 1]; if (z && dist(z[0], z[1], q.x, q.y) > 3) T.length = 0; if (!z || dist(z[0], z[1], q.x, q.y) > 0.05) T.push([q.x, q.y]); if (T.length > 400) T.splice(0, 100); }
      const lepas = S.players.map((q, i) => { const k = q.hitT > 1.2 && !q.kejut; q.kejut = q.hitT > 0.6; return k ? j.h.filter((o) => !o.ok && o.p === i).sort((a, b) => b.n - a.n)[0] : null; });   // sekali cedera, seekor sahaja lari
      for (const h of j.h) {
        if (h.ok) continue; h.t += dt; const q = S.players[h.p];
        if (h.p < 0) {
          h.y = tapak(h.x, h.y); const c = S.cur; if (p.lost || p.held || wet(p) || dist(p.x, p.y, h.x, h.y) > 1.1 || p.hitT > 0.6) continue;
          h.n = j.h.filter((o) => o.p === c).length; h.p = c; sfx('gem', 0.5, 1.3); bits('heart', h.x, h.y - 0.8, 3, 2, 5); majuKerja();
        } else {
          const T = S.trek[h.p], s = T[Math.max(0, T.length - 1 - (h.n + 1) * 16)] || [q.x, q.y], ox = h.x; h.x += (s[0] - h.x) * Math.min(1, dt * 12); h.y += (s[1] - h.y) * Math.min(1, dt * 12); if (Math.abs(h.x - ox) > 0.01) h.d = Math.sign(h.x - ox);
          if (q.y < TOP + 0.1 && q.ground && q.x > 11 && q.x < 39) { h.ok = true; h.p = -1; h.r = [14.5, 17.5, 21.5, 34, 36][h.i]; h.x = q.x; h.y = TOP; h.d = Math.sign(h.r - h.x) || 1; sfx('gem', 0.6, 1 + h.i * 0.1); bits('star', h.x, h.y - 0.8, 5, 3, 6); majuKerja(); }
          else if (lepas.includes(h)) { h.p = -1; h.x = HAIWAN[h.i][3]; h.y = HAIWAN[h.i][4]; sfx('disappear', 0.4, 1.4); majuKerja(); }
        }
      }
      if (j.h.every((h) => h.ok)) siapKerja();
    }
    if (j.on === 'benih' && j.b.some((b) => !b.ada)) { const k = isyarat(); j.bip -= dt; if (k && j.bip <= 0) { j.bip = [0, 1.3, 0.8, 0.42, 0.2][k]; j.nyala = 0.12; sfx('select', 0.14 + k * 0.05, 0.8 + k * 0.25); } j.nyala = Math.max(0, (j.nyala || 0) - dt); }
    if (j.on === 'bendera') {
      if (j.naik && (j.naik[1] -= dt) <= 0) j.naik = null;
      if (diPadang(p) && p.x < 88) { if (!j.main) { j.i = 0; j.main = { t: -0.8 }; } const m = j.main, a = Math.floor(m.t / 0.85); if (!m.siap) { m.t += dt; const b = Math.floor(m.t / 0.85); if (b !== a && b >= 0 && b < j.u.length) sfx('magic', 0.5, 0.8 + j.u[b] * 0.2); if (b >= j.u.length) m.siap = true; } } else if (j.main && !j.main.siap) j.main = null;
    }
    if (j.on === 'batu') for (const it of S.items) if (it.k === 'batu') {
      const h = S.players.find((q) => q.carry === it); if (!h && (inLake(it.x, it.y) || it.y > S.lava && it.home.y < S.lava)) { batuPulang(it); continue; }
      if (Math.abs(it.x - RUMAH[1][0]) > 2.2 || (h ? !h.ground || Math.abs(h.y - RUMAH[1][1]) > 0.3 : !it.ground || Math.abs(it.y - RUMAH[1][1]) > 0.3)) continue;
      if (h) h.carry = null; S.items.splice(S.items.indexOf(it), 1); j.batu[it.n] = true; sfx('gem', 0.7, 1.1); kick(0.15); bits('star', RUMAH[it.n][0], RUMAH[it.n][1] - 0.8, 8, 3, 6); majuKerja(); if (j.batu.every(Boolean)) siapKerja(); break;
    }
    if (j.on === 'litar' && j.tunggu && S.t > j.tunggu) { j.tunggu = 0; litarBaru(j); hud(); }
    if (j.on === 'hujan') hujanStep(j, p, dt);
    if (j.on === 'bara') baraStep(j, p, dt);
    if (j.on === 'mesin') {
      j.m.forEach((o, i) => { const n = diStesen(i) || !!(j.kekal && j.kekal[i]); if (n === o) return; j.m[i] = n; hud(); if (n) { sfx('magic', 0.6, 0.8 + i * 0.15); bits('star', S.players[i].x, S.players[i].y - 1, 5, 3, 5); } });
      if (j.m.every(Boolean)) siapKerja();
    }
  }

  // ---------- Rakan ----------
  // Rakan berjalan ikut jejak orang yang dikawal, dan hanya setakat yang dia sendiri mampu: berhenti di dinding pasir, air, atau lubang yang terlalu dalam.
  function catatJejak() {
    const p = me(), T = S.jejak, z = T[T.length - 1];
    if (S.jcur !== S.cur || (z && dist(z.x, z.y, p.x, p.y) > 2)) { S.jcur = S.cur; S.jb += T.length; T.length = 0; for (const q of S.players) q.ik = null; }
    const e = T[T.length - 1], g = p.ground && !p.lift, m = e ? dist(e.x, e.y, p.x, p.y) : 1; if (m < 0.004 && e.g === g) return;
    T.push({ x: p.x, y: p.y, d: (e ? e.d : 0) + (e ? m : 0), g, c: p.climb, k: p.cling, w: wet(p), f: p.fly > 0 || !!p.held, l: p.lift }); if (T.length > 1500) { T.splice(0, 300); S.jb += 300; }
  }
  function lurus(a, b, y) { for (let x = Math.min(a, b); x < Math.max(a, b); x += 0.4) if (!alas(x, y) || solid(tileAt(Math.floor(x), Math.floor(y - 0.5))) || solid(tileAt(Math.floor(x), Math.floor(y - 1.2)))) return false; return true; }
  const suisKosong = (x, y) => [...(S.doors[2].open ? [] : S.plates), ...(S.pagar.kekal || S.kunci[2].k ? [] : [{ x: PAGAR.px, y: PAGAR.py }])].find((q) => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 0.3 && lurus(x, q.x, y) && !S.players.some((o) => o !== me() && !o.lost && Math.abs(o.x - q.x) < 0.75 && Math.abs(o.y - q.y) < 0.35 && o.jaga));
  const alas = (x, y) => { const c = tileAt(Math.floor(x), Math.floor(y + 0.1)); return solid(c) || c === '=' || c === 'H'; };
  function sampai(p, a, T, i) {   // boleh atau tidak dari titik ini ke pijakan seterusnya; null jika ketua masih di udara
    for (let j = i; j < T.length; j++) {
      const s = T[j]; if (s.f || s.l || (s.k && p.role.id !== 'panjat') || (s.w && p.role.id !== 'selam')) return false;
      if (!(s.g || s.c || s.w)) continue; if (a.c || s.c || s.w || a.w) return true;
      return a.y - s.y < p.role.jump + 0.15 && s.y - a.y < 6.5 && Math.abs(s.x - a.x) < p.role.speed * 0.9 && (j === i || alas(s.x, s.y) || alas(s.x - 0.35, s.y) || alas(s.x + 0.35, s.y));
    }
    return null;
  }
  function ikut(p, dt) {   // benar jika rakan digerakkan oleh jejak pada bingkai ini
    if (!S.rakan || p.lost || p.held || p.carry || p.fly > 0 || S.won || S.kerja.on === 'mesin' && diStesen(S.players.indexOf(p))) { p.ik = null; return false; }
    if (p.jaga) {
      const d = p.jaga.x - p.x, siap = p.jaga.x === PAGAR.px ? S.pagar.kekal : S.doors[2].open;
      if (siap || Math.abs(d) > 3.2 || Math.abs(p.y - p.jaga.y) > 0.4) p.jaga = null; else { if (Math.abs(d) < 0.2) { p.vx = 0; return false; } const v = Math.min(Math.abs(d), p.role.speed * dt); p.x += Math.sign(d) * v; p.vx = Math.sign(d) * p.role.speed; p.face = Math.sign(d); p.ground = true; p.anim += dt; after(p, dt); return true; }
    }
    const T = S.jejak, q = me(), z = T[T.length - 1]; if (!z) return false;
    if (!p.ik && p.ground) { const j = suisKosong(p.x, p.y); if (j && Math.abs(j.x - p.x) < 0.9) { p.jaga = { x: j.x, y: j.y }; return false; } }
    if (!p.ik) {
      if (!p.ground || !z.g || p.lift || Math.abs(p.x - q.x) > 2.4 || Math.abs(p.y - q.y) > 0.2) return false;
      if (!lurus(p.x, q.x, p.y)) return false;
      p.ik = { i: S.jb + T.length - 1, m: true };
    }
    let i = p.ik.i - S.jb; if (i < 0) { p.ik = null; return false; }
    const n = S.players.filter((o) => o !== q && o.ik && S.players.indexOf(o) < S.players.indexOf(p)).length, jarak = 1.8 + n * 1.3, ox = p.x, oy = p.y;
    if (p.ik.m) {
      const s = T[i]; if (!p.ground || Math.abs(s.y - p.y) > 0.25 || hits(p.x + Math.sign(s.x - p.x) * p.role.speed * dt, p.y, 0.3, 1.2)) { p.ik = null; return false; } if (z.d - s.d < jarak) return false; const d = s.x - p.x, v = p.role.speed * dt; p.x = Math.abs(d) <= v ? s.x : p.x + Math.sign(d) * v; if (p.x === s.x) { p.ik.m = false; p.y = s.y; }
    } else for (let k = 0; k < 2; k++) {
      const a = T[i], s = T[i + 1]; if (!s) break;
      if (a.g || a.c || a.w) { if (z.d - a.d < jarak) break; const b = sampai(p, a, T, i + 1); if (b === null) break; if (!b) { p.ik = null; break; } }
      if (hits(s.x, s.y, 0.3, 1.2)) { p.ik = null; break; }
      p.x = s.x; p.y = s.y; i++; p.ik.i++;
      const j = s.g && suisKosong(s.x, s.y); if (j) { p.jaga = { x: j.x, y: j.y }; p.ik = null; break; }
    }
    if (p.x === ox && p.y === oy) { const a = p.ik && T[i]; if (a && a.c) { p.climb = true; p.vx = p.vy = 0; return true; } p.vx = 0; return false; }
    const a = p.ik ? T[i] : { g: true }; p.vx = (p.x - ox) / dt; p.vy = 0; if (Math.abs(p.x - ox) > 0.01) p.face = Math.sign(p.x - ox); p.ground = p.ik && p.ik.m ? true : a.g; p.climb = !!a.c; p.cling = !!a.k; p.lift = false; p.anim += dt; p.hitT = Math.max(0, p.hitT - dt); p.sq *= Math.pow(0.0005, dt);
    after(p, dt); return true;
  }
  function machines(dt) {
    liftStep(dt); kunciStep(dt); let n = 0;
    for (const p of S.plates) { const o = p.on; p.on = S.players.some((q) => !q.lost && !q.held && Math.abs(q.x - p.x) < 0.75 && Math.abs(q.y - p.y) < 0.35); if (p.on) n++; if (p.on && !o) sfx('select', 0.5, 0.7); }
    if (S.doors[2].open) return;
    if (n === 2 || n && !N) {   // main seorang: satu suis dah cukup
      openDoor('kiri'); openDoor('kanan'); for (const x of [85.5, 91.5]) S.items.push(mkItem('heart', x, 22));   // bekalan sebelum larian paling jauh
      } else if (n && !S.tip.dua && S.plates.some((q) => q.on && dist(q.x, q.y, me().x, me().y) < 1)) { S.tip.dua = 1; const q = S.plates.find((o) => !o.on); lawat([{ x: q.x, y: q.y, d: 1.1 }]); }
  }
  const atStop = (p) => LIFT.stops.find((y) => Math.abs(p.y - y) < 0.3), ridable = (p) => S.lift.on && S.lift.y === S.lift.to;
  function liftAct(p) {   // berdiri di atas lif: naik atau turun; berdiri di tepi aci: panggil lif
    const l = S.lift, i = LIFT.stops.indexOf(l.y); if (!ridable(p)) return null;   // main seorang: lif terus ke arah barang yang dicari
    if (p.lift) { const dn = i === 2 || (i > 0 && (aim()[1] > 0.5 || aim()[1] > -0.5 && lifTurun(p))); return [dn ? 'Lif turun' : 'Lif naik', () => { l.nanti = 0; l.to = LIFT.stops[i + (dn ? -1 : 1)]; sfx('magic', 0.3, dn ? 0.7 : 1); }]; }
    const s = atStop(p); if (s && s !== l.y && p.x > 98.2 && p.x < (N ? 101 : 105)) return ['Panggil lif', () => { if (N && l.rehat > 0) l.nanti = s; else l.to = s; sfx('select', 0.5); }];
    return null;
  }
  // Papan kayu di tengah tangga tetap boleh dipanjat, kalau tidak tangga terputus di situ
  const isH = (x, y) => { const tx = Math.floor(x), ty = Math.floor(y), c = tileAt(tx, ty); return c === 'H' || c === '=' && S.ladders.some((l) => l.x === tx && l.y0 < ty && l.y1 > ty); };

  // ---------- Tanah berubah ----------
  function breakTile(x, y) {
    if (x >= 52 && x <= 68 && y >= 23 && y <= 26) return;   // lantai Sayap Timur: kalau berlubang, Si Kuat tak boleh melepasi duri untuk ambil bintang
    const c = tileAt(x, y); if (!SOFT.includes(c) || (y === 32 && (x === 19 || x === 20 || x === 24)) || x < 1 || x > LW - 2) return;
    L[y][x] = '.'; bits(c === 'X' ? 'brick_brown_diagonal' : 'brick_brown', x + 0.5, y + 0.5, c === 's' ? 2 : 4);
    if (c === 'X') spill(x, y);
    for (let a = y - 1, k = y; tileAt(x, a) === 'X'; a--) {   // peti di atasnya jatuh, tak tergantung
      let b = k; while (tileAt(x, b + 1) === '.') b++; if (S.players.some((p) => !p.lost && Math.abs(p.x - x - 0.5) < 0.9 && p.y > a + 1 && p.y - 1.4 < b + 1)) break;
      L[a][x] = '.'; L[b][x] = 'X'; k = b - 1;
    }
    for (const g of S.gems) if (g.ore && Math.floor(g.x) === x && Math.floor(g.y) === y) { g.ore = false; g.free = 0.35; }
  }
  function spill(x, y) {   // isi peti rawak
    const r = Math.random(), cx = x + 0.5, cy = y + 0.8;
    if (r < 0.5) S.gems.push({ x: cx, y: cy, k: 'gem_green', free: 0.25, extra: true });
    else if (r < 0.64) { S.gems.push({ x: cx - 0.3, y: cy, k: 'gem_red', free: 0.25, extra: true }, { x: cx + 0.3, y: cy, k: 'gem_red', free: 0.25, extra: true }); }
    else if (r < 0.8) S.items.push(mkItem('heart', cx, y + 1));
    else if (r < 0.92) S.items.push(mkItem('bomb', cx, y + 1, { lit: 1.6 }));
    else S.gems.push({ x: cx, y: cy, k: 'gem_blue', free: 0.25, extra: true });
  }
  function growLadders() {   // tangga memanjang sendiri bila lantai di bawahnya pecah
    for (const l of S.ladders) { let y = l.y0; while (y <= l.y0 + REACH && (tileAt(l.x, y) === '.' || tileAt(l.x, y) === 'H' || tileAt(l.x, y) === '=')) { if (L[y][l.x] !== '=') L[y][l.x] = 'H'; y++; } l.y1 = y - 1; }
  }
  function boom(it) {
    it.gone = true; sfx('disappear', 0.8, rnd(0.8, 1)); buzz(70); S.stop = 0.07;
    const cx = it.x, cy = it.y - 0.4; kick(0.5, Math.sign(me().x - cx) || 1, 1);
    bits('fireball', cx, cy, 12, 9, 9); bits('brick_grey', cx, cy, 6, 8, 9); S.fx.push({ n: 'fireball', x: cx, y: cy, vx: 0, vy: -2, t: 0.26, r: 8, s: 0, a: 0, kembang: 0.26 });
    for (let y = Math.floor(cy - 3); y <= cy + 3; y++) for (let x = Math.floor(cx - 3); x <= cx + 3; x++) if (dist(x + 0.5, y + 0.5, cx, cy) < 2.45) breakTile(x, y);
    // bata pecah bersambung, supaya lantai bertanda bata terbuka sekali gus
    const q = []; for (let y = Math.floor(cy - 3); y <= cy + 3; y++) for (let x = Math.floor(cx - 3); x <= cx + 3; x++) if (tileAt(x, y) === 'B') q.push([x, y]);
    while (q.length) { const [x, y] = q.pop(); if (tileAt(x, y) !== 'B') continue; breakTile(x, y); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    growLadders();
    for (const o of S.items) if (o !== it && !o.gone && dist(o.x, o.y, cx, cy) < 3) { if (o.k === 'bomb') { if (!o.lit || o.lit > 0.18) o.lit = 0.18; } else if (o.k === 'core' && o.up && !held(o)) { o.vx = Math.sign(o.x - cx || 1) * 6; o.vy = -9; } }
    for (const f of S.foes) if (!f.dead && dist(f.x, f.y - 0.4, cx, cy) < 2.6) killFoe(f, Math.sign(f.x - cx) || 1);
    for (const p of S.players) if (dist(p.x, p.y - 0.7, cx, cy) < 2.1) hurt(p, Math.sign(p.x - cx) || 1);
  }
  const held = (it) => S.players.some((p) => p.carry === it);
  function killFoe(f, d) { if (f.k === 'saw') return; f.dead = 1.2; f.vx = d * 7; f.vy = -9; sfx('bump', 0.6); bits('star', f.x, f.y - 0.5, 3); }

  function hurt(p, d, soft) {   // soft: terhentak sahaja, tanpa hilang nyawa
    if (p.hitT > 0 || S.won || S.over || (S.rakan && !pemain().includes(p) && !p.carry)) return;   // rakan yang tak dikawal tak cedera
    if (N && N.tamu) { p.hitT = 1.3; p.vx = d * 7; p.vy = -8; p.climb = p.cling = false; sfx('hurt', 0.5); buzz(35); kick(0.25, d, 0.3); return N.sakit(d, soft); }
    if (!soft) p.hp--; p.hitT = 1.3; p.vx = d * 7; p.vy = -8; p.climb = p.cling = false; sfx('hurt', 0.5); if (p === me()) { kick(0.25, d, 0.3); buzz(35); S.stop = 0.05; }
    if (p.carry) release(p, soft ? 0 : d * 3, -6);
    if (p.hp <= 0) {
      if (S.esc && p === kuat()) { S.faint++; return caught('Si Kuat tumbang'); }
      bits('brick_grey', p.x, p.y - 0.7, 8); p.hp = S.maxHati; if (p.role.id === 'juru') p.lift = false; const h = p.role.id === 'selam' && S.lava > 34 ? (p.x > 78 ? { x: 82.7, y: 32 } : { x: 54.5, y: 32 }) : p.home; p.x = h.x; p.y = h.y; p.vx = p.vy = 0; S.faint++;
    }
  }
  function release(p, vx, vy) { if (N && N.tamu) return N.lepas(p); const it = p.carry; p.carry = null; if (!it) return; if (it.role) { it.held = null; it.fly = 0.9; } it.x = p.x; it.y = p.y - 1.45; if (hits(it.x, it.y, 0.3, 0.6)) it.y = p.y - 0.1; if (it.role && hits(it.x, it.y, 0.38, 1.35)) it.y = p.y; it.vx = vx; it.vy = vy; if (it.k === 'bomb' && !it.lit) it.lit = 1.7; }

  // ---------- Tindakan ----------
  function ladderSpot(p) {
    if (!p.ground) return null; const f = Math.floor(p.y + 0.05), px = Math.floor(p.x);
    // Tangga dilontar ke lajur paling dalam dalam jangkauan, kerana kawah bom cetek di tepinya
    for (const d of [p.face, -p.face]) {
      let best = null;
      for (let i = 0; i <= 3; i++) {
        const c = px + d * i; if (solid(tileAt(c, f - 1))) break; if (tileAt(c, f - 1) !== '.' || tileAt(c, f) !== '.') continue;
        let n = 1; while (n < REACH && '.=H'.includes(tileAt(c, f + n))) n++;
        if (n >= 2 && (!best || n > best.n)) best = { x: c, y0: f - 1, n };
      }
      if (best) return { x: best.x, y0: best.y0 };
    }
    return null;
  }
  const ladderNear = (p) => S.ladders.find((l) => Math.abs(l.x + 0.5 - p.x) < 1.1 && p.ground && (Math.abs(p.y - 1 - l.y0) < 0.6 || Math.abs(p.y - 1 - l.y1) < 0.6));
  function action(p) {   // [label, buat]
    if (p.held) return ['Lepas', () => release(p.held, 0, -3)];
    const la = pintuRumah(p) || liftAct(p); if (la) return la; const ka = kerjaAksi(p); if (ka) return ka;
    if (!p.carry) for (const v of S.levers) if (!v.on && dist(p.x, p.y, v.x, v.y) < 1.2) return ['Tarik tuas', () => { v.on = true; sfx('bump', 0.6); openDoor(v.id); const d = S.doors.find((q) => q.id === v.id); lawat([{ x: d.x + 0.5, y: d.y1 + 1, d: 1.1 }]); }];
    if (p.role.id === 'juru') {
      const m = S.kunci.find((k) => k.a === 'M' && k.id === 'hijau'); if (m.sorok && !m.ada && dist(p.x, p.y, m.x, m.y) < 1.3) return ['Baiki mesin', () => { m.n++; p.punch = 0.12; bits('star', m.x, m.y - 0.7, 3, 3, 5); sfx('bump', 0.6, 0.8 + m.n * 0.15); if (m.n >= BAIKI) { m.sorok = false; m.y -= 0.9; sfx('gem', 0.6); } }];
      const l = S.lift; if (!l.on && PANEL.some(([x, y]) => dist(p.x, p.y, x, y) < 1.4)) return ['Baiki', () => { if (l.cd > 0) return; l.cd = 0.4; l.gear++; bits('star', p.x + 0.5, p.y - 1, 4, 3, 5); sfx('bump', 0.6, 0.9 + l.gear * 0.2); if (l.gear < 3) return; l.on = l.done = true; sfx('gem', 0.6, 0.8); openDoor('tutup'); }];
      return null;
    }
    if (p.role.id === 'selam') {
      if (p.carry) return ['Lepas teras', () => release(p, p.face * 2, -2)];
      const c = core('T'), v = S.valve; if (c && !held(c) && (wet(p) || p.x > LAKE.x0) && dist(p.x, p.y - 0.6, c.x, c.y - 0.3) < 1.7) return terkunci(c) || ['Angkat teras', () => { p.carry = c; c.up = true; sfx('select', 0.5); }];
      if (!v.on && dist(p.x, p.y, v.x, v.y) < 2) return ['Pusing injap', () => { v.on = true; sfx('magic', 0.6, 0.7); kick(0.3); bits('brick_grey', v.x, v.y - 0.5, 5); lawat([{ x: 56, y: 43, d: 0.7 }, { x: 56, y: 37, d: 0.7 }]); }];
      return wet(p) ? ['Pecut', () => { if (p.dash > -0.35) return; p.dash = 0.28; sfx('throw', 0.4, 1.4); }] : null;
    }
    if (p.role.id === 'panjat') {
      const n = ladderNear(p); if (n && N && N.bawah(n, p)) return ['Kawan di bawah', () => sfx('bump', 0.4)]; if (n) return ['Ambil tangga', () => { for (let y = n.y0; y <= n.y1; y++) if (L[y][n.x] === 'H') L[y][n.x] = '.'; S.ladders.splice(S.ladders.indexOf(n), 1); sfx('select', 0.4); }];
      const s = ladderSpot(p); if (s && S.ladders.length < S.maxTangga) return ['Pasang tangga', () => { S.ladders.push({ ...s, y1: s.y0 }); growLadders(); sfx('magic', 0.4); kick(0.1); }];
      return null;
    }
    if (p.carry) {
      const [mx, my] = aim();
      const onBrick = p.carry.k === 'bomb' && p.ground && my >= 0 && (tileAt(Math.floor(p.x), Math.floor(p.y + 0.1)) === 'B' || tileAt(Math.floor(p.x + p.face * 1.1), Math.floor(p.y - 0.5)) === 'B');
      if (my > 0.5 || onBrick || tepiBata(p)) return ['Letak', () => { const it = p.carry; release(p, 0, 0); it.x = p.x + (onBrick ? 0 : p.face * 0.75); it.y = p.y - 0.05; if (hits(it.x, it.y, 0.3, 0.6)) it.x = p.x; it.vy = 0; if (it.role) { it.x = p.x; it.y = p.y; } sfx('bump', 0.3); }];
      const w = p.carry.k === 'core' ? 0.72 : 1, up = my < -0.5;
      return ['Baling', () => { release(p, up ? mx * 3 : p.face * 8.5 * w + p.vx * 0.4, (up ? -19.5 : -9.5) * w); p.sq = -0.25; sfx('throw', 0.6); buzz(15); if (p.lastFriend && !N) { S.cur = S.players.indexOf(p.lastFriend); p.lastFriend = null; hud(); } }];
    }
    const front = (x, y, r) => dist(p.x + p.face * 0.6, p.y - 0.6, x, y) < r;
    let it = null, bd = 1.35; for (const o of S.items) if (!o.gone && o.k !== 'heart') { const d = dist(p.x + p.face * 0.3, p.y - 0.4, o.x, o.y - 0.4); if (d < bd) { bd = d; it = o; } }
    if (it && it.id === 'U' && !S.esc && S.kerja.on) return ['Terkunci', () => perluKerja()];
    if (it && it.id === 'U' && !S.esc && (S.bank < S.nc - 1 || !S.lift.on)) return ['Terkunci', () => { sfx('bump', 0.4); const c = S.bank < S.nc - 1 ? core(terasSeterus()) : { x: PANEL[0][0], y: PANEL[0][1] }; lawat([{ x: c.x, y: c.y, d: 1.3 }]); }];
    if (it && it.k === 'core') { const m = terkunci(it); if (m) return m; }
    if (it) return [it.k === 'core' ? 'Angkat teras' : it.k === 'batu' ? 'Angkat batu' : it.k === 'ketul' ? 'Angkat planet' : 'Ambil bom', () => { p.carry = it; if (it.k === 'ketul') S.cari = 10; p.sq = 0.25; sfx('select', 0.5); if (it.k === 'core') grabCore(it); }];
    const foe = S.foes.find((f) => !f.dead && f.k !== 'saw' && front(f.x, f.y - 0.4, 1.15));
    const bx = Math.floor(p.x + p.face * 0.85), by = [0, 1, 2].map((k) => Math.floor(p.y - 0.5) - k).find((y) => tileAt(bx, y) === 'X');
    if (!foe && by === undefined) { const q = S.players.find((o) => o !== p && !o.lost && !o.held && !o.carry && dist(p.x, p.y, o.x, o.y) < 1.2); if (q) return ['Angkat rakan', () => { p.carry = q; q.held = p; p.lastFriend = q; p.sq = 0.25; q.climb = q.cling = false; sfx('select', 0.5); }]; }
    return ['Tumbuk', () => { p.punch = 0.22; p.vx += p.face * 3; sfx('throw', 0.35, 1.3); kelapa(p);
      if (foe) { killFoe(foe, p.face); S.stop = 0.06; kick(0.15, p.face, 0); buzz(20); }
      if (by !== undefined) { breakTile(bx, by); growLadders(); S.stop = 0.05; kick(0.12, p.face, 0); sfx('bump', 0.6); buzz(20); } }, !foe && by === undefined];
  }
  function grabCore(c) {
    if (S.sentak) { S.sentak = null; S.lava = REST[S.bank]; }
    if (!S.esc) potret();
    c.up = true; if (c.id === 'T') c.home = { x: 55.5, y: 32 };   // dah di tebing, jadi Penyelam tak perlu ulang
    if (c.id === 'M' && N) { const l = S.lift; l.on = false; l.gear = 0; l.to = l.y; }   // teras inilah yang memberi kuasa kepada mesin; main seorang: lif kekal hidup, tak perlu ke sana lagi untuk membaikinya
    if (S.esc) return; S.esc = true; S.escT = 0; S.escId = c.id; if (c.id === 'U') { S.final = true; collapse(); } sfx('magic', 0.7, 0.6); kick(0.6); buzz(200); amaran(LAVA_NAIK, 1.4); lawatLava();
  }
  function collapse() {
    for (const [a, b, t, d] of RUNTUH) for (let y = t; y <= d; y++) for (let x = a; x <= b; x++) if (!solid(L[y][x])) { S.seal.push([x, y, L[y][x]]); L[y][x] = '#'; if (Math.random() < 0.5) bits('brick_grey', x + 0.5, y + 0.5, 1); }
    for (const p of S.players) if (hits(p.x, p.y, 0.38, 1.35)) { p.x = p.home.x; p.y = p.home.y; p.vx = p.vy = 0; p.climb = p.cling = false; }
    S.lift.to = 22;   // lif menunggu di dewan atas, supaya tiada siapa jatuh ke dalam aci kosong
    kick(1); buzz([80, 40, 80, 40, 160]); sfx('disappear', 0.8, 0.6);
  }
  function unseal() { for (const [x, y, c] of S.seal) L[y][x] = c; S.seal = []; S.final = false; }
  // Peluang membaiki, sekali sahaja setiap pusingan: retak pertama menjatuhkan seketul planet ke galeri paling bawah. Dibawa naik ke permukaan, satu tanda retak pulih.
  const KETUL = [25, 40], ketul = () => S.items.find((i) => i.k === 'ketul' && !i.gone), jumlahRetak = () => S.crack + S.baiki + S.jatuh * RETAK;
  function jatuhKetul() { if (S.crack && !S.baiki && !ketul()) S.items.push(mkItem('ketul', KETUL[0], KETUL[1])); }
  const petuaKetul = () => { S.cari = 10; const q = ketul(); if (!(kuat().carry && kuat().carry.k === 'ketul')) lawat([{ x: q.x, y: q.y, d: 1.3 }]); };
  function pulih(it) {
    for (const p of S.players) if (p.carry === it) p.carry = null; it.gone = true; S.crack--; S.baiki = 1; S.cari = 0; sfx('gem', 0.8, 0.9); kick(0.15); buzz([40, 40, 90]);
    bits('grass', it.x, it.y - 0.6, 9, 4, 7); bits('star', it.x, it.y - 0.6, 8, 4, 7); hud(); potret();
  }
  // Kena lava: teras balik ke tempat asal dan planet retak. Tiga retak, lombong runtuh.
  function caught(why) {
    if (S.over) return; const k = kuat(); S.crack++; kick(0.8); buzz([60, 40, 120]); sfx('hurt', 0.7, 0.7); release(k, 0, 0); k.held = null;
    S.lawat = null; pulang(); if (S.crack >= S.maxRetak) return fail();
    k.x = k.home.x; k.y = k.home.y; k.vx = k.vy = 0; k.climb = false; k.hp = S.maxHati; k.hitT = 1; if (!N) S.cur = 0; jatuhKetul(); hud(); potret();
    later(1.6, () => { if (ketul() && !S.esc && !S.over && !kuat().carry) petuaKetul(); });
  }
  function pulang() {   // bintang yang sedang dibawa balik ke tempatnya, dan lava berhenti
    for (const c of S.items) if (c.k === 'core' && c.up && !c.gone && !(c.id === 'T' && inLake(c.x, c.y))) { if (c.id === 'M' && S.lift.done) { S.lift.on = true; S.lift.gear = 3; } c.up = false; c.x = c.home.x; c.y = c.home.y; c.vx = c.vy = 0; }
    unseal(); S.kumpulT = 0; S.esc = false; S.rocks = []; S.balls = [];
  }
  // Tiga retak: lombong runtuh dan semua orang balik ke khemah, tetapi bintang yang selamat, kunci dan jalan yang dibuka kekal
  let bermula = false, runtuhTadi = false;   // untuk kiraan: dah dikira bermain sejak halaman dibuka, dan baru sahaja runtuh
  function fail() {
    if (S.over) return; catatRekod(); S.hasil = hasil(0, lencana(false)); S.tamat = { menang: false, bank: S.bank, nc: S.nc, t: masa() }; kira('kalah', S.bank); runtuhTadi = true; if (!N) { segar(); potret(); } S.over = true; S.runtuh = 0;
  }
  function segar() { S.jatuh++; S.crack = S.baiki = S.cari = 0; S.items = S.items.filter((i) => i.k !== 'ketul'); }
  function cubaLagi() {   // main ramai: dunia yang sama diteruskan dari khemah
    segar(); S.over = false; S.late = []; S.lava = REST[S.bank]; S.t = Math.max(0, S.t); for (const [i, p] of S.players.entries()) { p.carry = p.held = null; p.climb = p.cling = p.lift = false; p.x = KHEMAH_X[i]; p.y = TOP; p.vx = p.vy = p.hitT = 0; p.hp = S.maxHati; }
    S.items = S.items.filter((i) => !i.lit); penghuni(); for (const e of document.querySelectorAll('.screen')) e.hidden = true; hud();
  }
  // Lombong runtuh: debu, gegaran, gelap, kemudian semua orang selamat di khemah
  function runtuhStep(dt) {
    S.runtuh += dt; S.esc = false; for (const p of S.players) p.anim += dt; if (S.runtuh < 1.3) { kick(0.35); if (Math.random() < dt * 40) bits(Math.random() < 0.5 ? 'brick_grey' : 'rock', me().x + rnd(-11, 11), me().y - rnd(2, 7), 1, 1, 0); }
    S.tabir = clamp((S.runtuh - 1) / 0.7, 0, 1); if (S.runtuh > 1.9) { const h = S.hasil, t = S.tamat; rumah(); papar(h, t); pesan(S.bank ? 'Bintang awak masih selamat. Terjun untuk sambung.' : 'Kunci awak masih ada. Terjun untuk sambung.', 9); }
  }
  // Teras sampai ke atas: selamat, dan permainan terus berjalan sehingga kelima-lima teras selamat.
  function bank(c) {
    for (const p of S.players) if (p.carry === c) p.carry = null; c.gone = true; S.bank++; learned = P.tahu = true; S.esc = false; S.rocks = []; S.hookT = 0; sfx('gem', 0.8, 0.8); buzz([40, 40, 90]); $('say').classList.remove('on'); hud();
    if (S.bank === 1) bukaLubang(); if (S.bank >= S.nc) return win(); seterusnya();
  }
  function seterusnya() {   // bencana baru bermula serta-merta, tanpa menghentikan permainan
    const last = S.bank === S.nc - 1; for (const p of S.players) p.hp = S.maxHati; S.mala = last || S.nc === 3 ? '' : S.plan[(S.bank - 1) % S.plan.length]; hud();
    if (S.mala === 'gelap') for (const t of S.torches) t.lit = false;
    mulaKerja(); hud(); penghuni(); potret(); if (S.mala === 'gempa') kick(0.6); tunjukJalan(3);
  }
  // Permulaan pusingan baru: kamera turun ke bintang pertama, kemudian balik
  const tunjukBintang = () => later(0.7, () => { const c = core(); if (c) lawat([{ x: c.x, y: c.y, d: 1.6 }]); });
  function mulaBaru() { start(); tunjukBintang(); }
  // ---------- Khemah: tempat bermula dan tempat pulang. Masa belum dikira; terjun ke aci untuk mula, sambung, atau main semula ----------
  const masa = () => S.t - S.tunggu, layar = () => LAYAR.some((s) => !s.hidden), LAYAR = [...document.querySelectorAll('.screen')];
  function pintuRumah(p) {
    if (!S.khemah || p.carry || !p.ground || Math.abs(p.y - TOP) > 0.3) return null;
    if (Math.abs(p.x - PINTU.bengkel) < 0.85) return ['Bengkel', bengkel]; if (Math.abs(p.x - PINTU.lencana) < 0.85) return ['Lencana', papan]; return null;
  }
  function khemahStep(dt) {
    if (hasilT > 0 && (hasilT -= dt) <= 0) papar('');
    const p = me(); if (!p.held && (p.y > TOP + 1.5 || S.khemah !== 'tamat' && p.x > 41)) return turun();
    if (tajukT >= 0 && (aim()[0] || tJ || down('Space') || S.tunggu > tajukT)) tajuk(false);
    if (S.khemah === 'mula' && !P.main && !S.intai && S.tunggu > 10) { S.intai = true; lawat([{ x: 29.5, y: TOP + 3, d: 1.7 }]); }   // orang baru: tunjuk lubangnya sekali
  }
  function turun() {
    if (S.khemah === 'tamat') {   // pusingan baru bermula ketika masih jatuh: langit kembali senja perlahan-lahan di belakang gelap
      const { heal, cam, players: l } = S, { x, y, vx, vy, face } = me(), i = S.cur < 2 ? S.cur : 0, q = l[1 - i]; start(); S.cur = i; Object.assign(S.players[i], { x, y, vx, vy, face }); if (q.y < TOP + 0.3) S.players[1 - i].x = q.x; Object.assign(S, { heal, cam, tabir: 1, khemah: 'mula' });
    }
    const k = S.khemah; S.khemah = ''; document.body.classList.remove('khemah'); tajuk(false); papar(''); hud(); if (k === 'mula') kira('mula'); else { if (runtuhTadi) kira('cuba'); if (!bermula) kira('sambung'); } bermula = true; runtuhTadi = false; if (k === 'mula') tunjukBintang(); else if (S.kerja.on) tunjukJalan(0.8);
  }
  function penghuni() {   // penghuni lombong kembali, ditambah lebah jika itu bencananya
    S.foes = S.nest.filter(([, x, y]) => y < REST[S.bank] || inLake(x, y)).map((n) => mkFoe(...n));
    if (S.mala === 'sarang') for (const [x, y] of HIVE) if (!solid(tileAt(x, y))) S.foes.push(mkFoe('bee', x + 0.5, y + 1));
    for (const f of S.foes) range(f);
  }
  // Potret pusingan. Semasa lari tiada potret baru, jadi pusingan yang ditinggalkan bersambung sebelum teras diangkat.
  function potret() {
    if (N || !S.on || S.over || S.won || S.esc || S.khemah === 'tamat') return; if (S.khemah) turun();   // sesuatu dah berubah di atas tanah, jadi pusingan pun bermula
    const teras = {}; for (const c of S.items) if (c.k === 'core' && !c.gone) { const t = c.id === 'T' && !inLake(c.x, c.y); teras[c.id] = t ? [55.5, 32] : [c.home.x, c.home.y]; }
    P.simpan = { peta: 4, nc: S.nc, jatuh: S.jatuh, guna: S.guna, kunci: S.kunci, kekal: S.pagar.kekal, beli: S.beli, plan: S.plan, mala: S.mala, kerja: S.kerja, bank: S.bank, crack: S.crack, baiki: S.baiki, t: masa(), got: S.got, faint: S.faint, burnt: S.burnt, deep: S.deep || 0, tip: S.tip,
      L: L.map((q) => q.join('')), teras, hati: S.items.filter((i) => i.k === 'heart').map((i) => [i.x, i.y]), gems: S.gems, lit: S.torches.map((t) => t.lit), ladders: S.ladders, lift: S.lift,
      doors: S.doors.map((d) => d.open), levers: S.levers.map((v) => v.on), valve: S.valve.on, lost: S.players.map((p) => !!p.lost) };
    tulis();
  }
  function sambung(rehat) {
    const d = P.simpan && JSON.parse(JSON.stringify(P.simpan)); if (!d || d.peta !== 4 || d.L.length !== LH || d.L[0].length !== LW) { if (d && d.peta === 3) P.permata += (d.got || 0) + (d.bank || 0) * GANJAR_TERAS;   // pusingan susunan lama tak boleh disambung, tapi permatanya tak hilang
      P.simpan = null; tulis(); return start(); }
    start({ beli: d.beli, plan: d.plan, nc: d.nc || 5 }); S.jatuh = d.jatuh || 0; L = d.L.map((q) => q.split('')); if (L[10][47] === 's' && L[11][47] === 's') { for (const x of [47, 48]) L[10][x] = 'B'; for (const x of [46, 47, 48, 49]) { L[11][x] = '.'; L[12][x] = x > 46 ? '.' : '='; } }
    if (!d.bank) tutupLubang(); for (const k of d.kunci) k.t = k.t === undefined ? k.t : 0;
    for (const k of ['mala', 'bank', 'crack', 't', 'got', 'faint', 'burnt', 'deep', 'tip', 'gems', 'ladders', 'lift', 'kunci']) S[k] = d[k]; S.crack = Math.min(S.crack, RETAK - 1); S.baiki = d.baiki || 0; S.guna = d.guna || {}; S.pagar.kekal = d.kekal; S.pagar.open = tileAt(PAGAR.x, PAGAR.y1) !== 'G'; for (const g of S.gerbang) g.open = tileAt(g.x, g.y1) !== 'G';
    S.items = Object.entries(d.teras).map(([id, [x, y]]) => mkItem('core', x, y, { id, home: { x, y } })).concat(d.hati.map(([x, y]) => mkItem('heart', x, y)));
    S.torches.forEach((t, i) => { t.lit = d.lit[i]; }); S.doors.forEach((q, i) => { q.open = d.doors[i]; }); S.levers.forEach((q, i) => { q.on = d.levers[i]; }); S.valve.on = d.valve; S.players.forEach((p, i) => { p.lost = d.lost[i]; });
    S.kerja = d.kerja || { on: '', siap: S.bank }; { const j = S.kerja; if (!j.v) j.siap = j.on ? LAMA.indexOf(j.on) : j.siap * 2; if (j.v !== 4) { if (!j.lama) j.lama = j.v === 3 ? 3 : true; j.v = 4; } j.main = j.naik = null; j.i = 0; j.jatuh = []; if (j.on === 'batu') susunBatu(); } if (S.kerja.on === 'api') S.kerja.api = -1; if (S.kerja.on === 'haiwan') for (const h of S.kerja.h) if (!h.ok && h.p >= 0) { h.p = -1; h.x = HAIWAN[h.i][3]; h.y = HAIWAN[h.i][4]; }
    jatuhKetul(); S.lava = REST[S.bank]; penghuni(); hud(); if (d.tanya) seterusnya(); else if (S.kerja.on && !rehat) tunjukJalan(0.8);
  }
  // Permata tak pernah hilang. Setiap teras yang sampai ke atas tetap dibayar, walaupun lombong runtuh kemudian.
  function bayar(d, teras) { const n = d.got + teras * GANJAR_TERAS; P.permata += n; P.main++; P.simpan = null; tulis(); return n; }
  function lencana(menang) {
    const penuh = menang && S.nc === 5, dapat = { teras: S.bank > 0, kawan: [0, 1, 2, 3].every((i) => S.guna[i]), hidup: penuh, utuh: penuh && !jumlahRetak(), tegap: penuh && !S.faint, laju: penuh && masa() < 1200, permata: S.got >= 50, berani: penuh && jumlahRetak() >= 2 };
    const baru = Object.keys(LENCANA).filter((k) => dapat[k] && !P.lencana[k]); for (const k of baru) { P.lencana[k] = 1; P.permata += GANJAR; } return baru;
  }
  function hasil(n, baru, menang) {   // keputusan sebagai gambar: bintang, retak, masa jika menang, permata, lencana baru
    const ic = (n, z, x = '') => `<i class="ic${x}" data-s="${n}" data-z="${z}"></i>`, k = Math.max(0, S.maxRetak - S.crack);
    return `<span role="img" aria-label="${T(`${S.bank} daripada ${S.nc} bintang`)}">${Array.from({ length: S.nc }, (_, i) => ic('star', 30, i < S.bank ? '' : ' no')).join('')}</span><span role="img" aria-label="${T(`Planet retak ${jumlahRetak()} kali`)}">${Array.from({ length: S.maxRetak }, (_, i) => ic(i < k ? 'terrain_grass_block' : 'block_fall', 22)).join('')}</span>${menang ? `<span${S.rekod ? ` class="rekod" aria-label="${T('Rekod baru')}"` : ''}>${jam(S.winT)}</span>` : ''}${n + baru.length ? `<span>${ic('gem_blue', 26)}+${n + baru.length * GANJAR}</span>` : ''}${baru.length ? `<span>${baru.map((k) => `<i class="ic" role="img" aria-label="${T(`Lencana baru: ${LENCANA[k][1]}`)}" data-s="${LENCANA[k][0]}" data-z="28"></i>`).join('')}</span>` : ''}`;
  }
  let hasilT = -1; function papar(h, t) { hasilT = h ? t ? 20 : 10 : -1; $('tamat').replaceChildren(...(h && t ? [KIRA.tamat(t)] : [])); if (h) { $('hasil').innerHTML = h; icons($('hasil')); $('tamat').style.top = 18 + $('hasil').offsetHeight + 'px'; } $('hasil').classList.toggle('on', !!h); }
  function catatRekod() {
    if (!S.bank) return;
    const r = { teras: 0, masa: 0, ...P.rekod }, penuh = S.bank === 5; S.rekod = S.bank > r.teras || penuh && masa() < r.masa ? r.teras > 0 : false;
    P.rekod = { teras: Math.max(r.teras, S.bank), masa: penuh ? Math.min(r.masa || 1e9, masa()) : r.masa };
  }
  const PENTAS = [26, 24.4, 32.4, 34];   // kiri dan kanan aci, di bawah menara: tempat keempat-empat watak meraikan kemenangan
  // Teras terakhir: belum menang sehingga semua pemain naik dan berkumpul di tepi lif atas. Rakan yang tiada pemain naik sendiri.
  // Pemain yang tak bergerak lebih seminit dibawa naik, supaya pusingan tak tersekat
  // Pusingan pendek: tempatnya di mulut lombong. Pusingan penuh: di tepi lif di hujung timur
  const KUMPUL = { get x() { return S.nc === 3 ? 38 : 98.6; }, x0: 95.5 }, diKumpul = (p) => p.y < TOP + 0.1 && (S.nc === 3 ? p.x > 14 && p.x < 44 : p.x > KUMPUL.x0), terakhir = () => S.esc && (S.final || S.nc === 3 && S.bank === 2), perlu = () => N ? N.perlu() : [...new Set([0, S.cur])];
  function kumpul(dt) {
    if (!S.kumpulT) { S.genap = 0; sfx('gem', 0.6); if (!perlu().every((i) => diKumpul(S.players[i]))) amaran('Kumpul di sini!', 2.5); }
    S.kumpulT = (S.kumpulT || 0) + dt; if (!S.genap && S.kumpulT < 75 && !perlu().every((i) => diKumpul(S.players[i]))) return false;
    if (!S.genap) S.players.forEach((q, i) => { if (q.lost || diKumpul(q)) return; if (q.held) release(q.held, 0, 0); q.x = S.nc === 3 ? PENTAS[i] : 96.2 + i * 1.1; q.y = TOP; q.vx = q.vy = 0; q.climb = q.cling = false; q.ik = q.jaga = null; q.hp = Math.max(1, q.hp); bits('star', q.x, q.y - 0.8, 6, 3, 6); sfx('magic', 0.4, 1.2); });
    S.genap += dt; return S.genap > 1.3;
  }
  function win() {
    const baharu = S.nc === 3 && !mahir(); catatRekod(); const baru = lencana(true); bukaPenuh(); S.baharu = baharu; unseal();
    S.mala = ''; for (const [i, p] of S.players.entries()) { if (p.lost) continue; p.carry = p.held = null; p.climb = p.cling = false; p.x = PENTAS[i]; p.y = TOP; p.vx = p.vy = 0; p.face = p.x < 29 ? 1 : -1; } S.jejak = []; S.won = 0.01; S.winT = masa(); S.tamat = { menang: true, bank: S.bank, nc: S.nc, t: S.winT }; kira('menang'); S.hasil = hasil(bayar(S, S.bank), baru, true); document.body.classList.add('menang'); $('say').classList.remove('on'); for (const t of S.torches) t.lit = true;
  }

  // ---------- Input ----------
  const keys = new Set(), hit = new Set(), stick = { x: 0, y: 0 }; let tJ = false;
  const down = (...c) => c.some((k) => keys.has(k)), tap = (...c) => c.some((k) => hit.has(k));
  let pinjam = null;   // arah pemain jauh semasa tindakannya dijalankan
  function aim() { if (pinjam) return pinjam; let x = 0, y = 0; if (down('KeyA', 'ArrowLeft')) x--; if (down('KeyD', 'ArrowRight')) x++; if (down('KeyW', 'ArrowUp')) y--; if (down('KeyS', 'ArrowDown')) y++; if (Math.abs(stick.x) > 0.28) x += Math.sign(stick.x); if (Math.abs(stick.y) > 0.5) y += Math.sign(stick.y); return [clamp(x, -1, 1), clamp(y, -1, 1)]; }
  // Butang tindakan ikut barang yang dicari: bom diletak di tepi bata, lif bergerak ke arah sasaran. Kayu ria yang ditolak sentiasa menang.
  const tepiBata = (p) => !pinjam && p.carry && p.carry.k === 'bomb' && S.rc && S.rc.bata && Math.abs(S.rc.bata[0] - p.x) < 1.9 && Math.abs(S.rc.bata[1] - p.y) < 2.2, lifTurun = (p) => !pinjam && !!S.rc && !!S.rc.titik && S.rc.t[2] > p.y + 3;
  const aimBantu = (p) => { const [x, y] = aim(); return [x, y || (tepiBata(p) || p.lift && lifTurun(p) ? 1 : 0)]; };
  const TATAL = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'];
  addEventListener('keydown', (e) => {
    if (layar()) { if (TATAL.includes(e.code) && !e.target.closest('input') || e.code === 'Space' && !e.target.closest('input, button')) e.preventDefault();   // halaman luar tak ikut bergerak bila game berada dalam bingkai
      if (!(N && !N.main) && !e.repeat && (e.code === 'Escape' || e.code === 'KeyP' && !$('s-pause').hidden || e.code === 'KeyE' && $('s-pause').hidden && S.khemah)) $('s-pause').hidden ? undur() : pause(false); return; }   // Tab dan Space milik butang
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && S && S.on) e.preventDefault();
    if (e.repeat) return; if (kadBuka()) { if (e.code === 'Escape') return tutupKad(); if (performance.now() - kadAda > 700) tutupKad(); } if (e.code === 'KeyM' || petaBuka() && e.code === 'Escape') return peta(!petaBuka()); if (e.code === 'Escape' || e.code === 'KeyP') return pause(true);
    keys.add(e.code); hit.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const st = $('stick'), ring = $('ring'), knob = $('knob'); let sid = null, c0 = null;
  const pt = (e) => rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  st.addEventListener('pointerdown', (e) => { e.preventDefault(); sid = e.pointerId; try { st.setPointerCapture(sid); } catch (x) { /* sintetik */ } const [x, y] = pt(e); c0 = [Math.max(70, x), Math.min((rot ? innerWidth : innerHeight) - 70, y)]; ring.style.left = c0[0] - 62 + 'px'; ring.style.bottom = (rot ? innerWidth : innerHeight) - c0[1] - 62 + 'px'; mv(e); });
  st.addEventListener('pointermove', (e) => { if (e.pointerId === sid) mv(e); });
  function mv(e) { const [x, y] = pt(e); let dx = (x - c0[0]) / 52, dy = (y - c0[1]) / 52; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } stick.x = dx; stick.y = dy; knob.style.transform = `translate(${dx * 34}px,${dy * 34}px)`; }
  for (const ev of ['pointerup', 'pointercancel']) st.addEventListener(ev, (e) => { if (e.pointerId === sid) { sid = null; stick.x = stick.y = 0; knob.style.transform = ''; } });
  $('bJ').addEventListener('pointerdown', (e) => { e.preventDefault(); tJ = true; hit.add('Space'); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bJ').addEventListener(ev, () => { tJ = false; });
  $('bE').addEventListener('pointerdown', (e) => { e.preventDefault(); hit.add('KeyE'); });
  addEventListener('pointerdown', () => { ketukan = true; }, true);
  function swap(i) { if (N) return N.tukar(i); if (!S.on || S.over || S.won || S.cur === i || !S.players[i] || S.players[i].lost) return; S.cur = i; S.guna[i] = 1; sfx('select', 0.3); hud(); }

  // ---------- Kemas kini ----------
  function update(dt) {
    if (N) S.stop = 0; if (S.stop > 0) { S.stop -= dt; return; }   // tekanan semasa hentian singkat disimpan untuk bingkai seterusnya
    S.t += dt; if (S.khemah) S.tunggu += dt; S.tabir = Math.max(0, S.tabir - dt * 2.2); S.shake[0] *= 0.86; S.shake[1] *= 0.86;
    for (const f of S.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 20 * dt; f.a += f.s * dt; } S.fx = S.fx.filter((f) => f.t > 0);
    if (N && N.tamu) return N.kemasTamu(dt);
    if (S.lawat) return lawatStep(dt);
    if (S.sayT > 0 && (S.sayT -= dt) <= 0) $('say').classList.remove('on');
    for (const l of S.late) if ((l.t -= dt) <= 0) l.f(); S.late = S.late.filter((l) => l.t > 0);
    S.hookT += dt; S.cari = Math.max(0, S.cari - dt); S.heal += (([0, 0.35, 0.55, 0.75, 0.9, 1][S.bank]) - S.heal) * Math.min(1, dt * 0.9);
    if (S.won) { hit.clear(); return winStep(dt); } if (S.over) { hit.clear(); return runtuhStep(dt); }
    if (tap('Digit1')) swap(0); if (tap('Digit2')) swap(1); if (tap('Digit3')) swap(2); if (tap('Digit4')) swap(3); if (N && tap('Tab', 'KeyQ')) N.seterusnya(); else if (tap('Tab', 'KeyQ')) { let i = S.cur; do i = (i + 1) % S.players.length; while (S.players[i].lost); swap(i); }
    if (N) N.sebelum(dt); machines(dt); for (const p of S.players) if (N ? !N.jauh(p) : p === me() || !ikut(p, dt)) step(p, dt, p === me()); if (!N) catatJejak();
    const a = action(me()); if (a && tap('KeyE')) { me().aksi = { n: a[0], t: S.t }; a[1](); } rahsiaStep(dt); kerjaStep(dt);
    for (const it of S.items) stepItem(it, dt); S.items = S.items.filter((i) => !i.gone);
    for (const b of S.boxes) if (b.y < S.lava && !S.items.some((i) => i.k === 'bomb' && dist(i.x, i.y, b.x, b.y) < 1) && (b.t += dt) > 2.5) { b.t = 0; S.items.push(mkItem('bomb', b.x, b.y)); }
    for (const g of S.gems) { if (g.free > 0) g.free -= dt; if (g.ore || g.free > 0 || terkubur(g)) continue; for (const p of S.players) if (dist(p.x, p.y - 0.7, g.x, g.y) < (S.beli.magnet ? 2.4 : p.ik ? 1.6 : 0.95)) { g.got = true; if (S.khemah === 'tamat') { P.permata++; tulis(); } else S.got++; sfx('coin', 0.5, 1 + Math.min(0.5, S.got * 0.02)); bits('star', g.x, g.y, 3, 3, 5); hud(); } } S.gems = S.gems.filter((g) => !g.got);
    const relay = S.kerja.on === 'api' ? oborKerja() : []; for (const t of S.torches) if (!t.lit && !relay.includes(t) && S.players.some((p) => dist(p.x, p.y, t.x, t.y) < 1.6)) { t.lit = true; sfx('magic', 0.15, 1.5); bits('fireball', t.x, t.y - 0.7, 3, 2, 4); }
    if (!S.khemah) { quake(dt); balls(dt); } rescue(); foes(dt); escape(dt); if (S.khemah) khemahStep(dt); else { guide(); if (!S.esc && !S.sentak) buntuStep(dt); } S.basah = Math.max(0, S.basah - dt); camera(dt); if (!N) { catatTapak(); bantuStep(SEORANG); rancangStep(dt); const t = T(pesanKini()); if ($('r-info').textContent !== t) $('r-info').textContent = t; $('r-info').hidden = !t; } hit.clear(); if (N) N.selepas(dt);
  }
  function rescue() {
    for (const q of [selam(), juru()]) {
      if (!q.lost || S.players.every((p) => p.lost || dist(p.x, p.y, q.x, q.y) > 1.7)) continue;
      q.lost = false; sfx('gem', 0.6); bits('star', q.x, q.y - 1, 8, 4, 6); hud(); potret(); if (S.kerja.on === 'mesin') tunjukJalan(1.5);
    }
  }
  function swim(p, dt, mx, my, jt, jh) {
    p.climb = p.cling = false; p.dash = (p.dash || 0) - dt; const v = p.dash > 0 ? 13 : p.carry ? 4.2 : 5.4, up = jh ? -1 : my, l = Math.hypot(mx, up) || 1, k = Math.min(1, dt * (p.dash > 0 ? 14 : 6));
    if (p.dash > 0 && !mx && !up) p.vx = p.face * v; else { p.vx += (mx / l * v - p.vx) * k; p.vy += ((mx || up ? up / l * v : 0.5) - p.vy) * k; }
    if (p.y - 1.1 < LAKE.y && (jt || jh || my < 0)) { p.vy = -11; if (jt || jh) sfx('jump', 0.2, 1.2); }   // lompat keluar dari permukaan
    if (p.dash > 0) for (const f of S.foes) if (!f.dead && dist(f.x, f.y - 0.4, p.x, p.y - 0.6) < 1.1) { killFoe(f, p.face); S.stop = 0.05; }
    if (Math.random() < dt * 3) S.fx.push({ n: 'water_top_low', x: p.x, y: p.y - 1.2, vx: 0, vy: -3.4, t: 0.5, r: 0.12, s: 0, a: 0 });
    if (p.carry && p.x > 71.4) { p.vx = Math.min(0, p.vx); p.x = Math.min(p.x, 71.6); }
    move(p, dt, 0.38, 1.1, true); after(p, dt);
  }
  function step(p, dt, on) {
    p.hitT = Math.max(0, p.hitT - dt); p.punch = Math.max(0, p.punch - dt); p.anim += dt; p.fly = Math.max(0, p.fly - dt); p.sq *= Math.pow(0.0005, dt);
    if (p.held) { p.x = p.held.x; p.y = p.held.y - 1.3; p.face = p.held.face; p.vx = p.vy = 0; p.ground = false; return; }
    if (p.lost) return;
    let [mx, my] = on ? aim() : [0, 0]; const jt = on && tap('Space'), jh = on && (down('Space') || tJ || down('KeyW', 'ArrowUp'));
    const jtap = jt || (on && tap('KeyW', 'ArrowUp') && !isH(p.x, p.y - 0.3)), r = p.role, hv = p.carry && p.carry.k === 'core';
    if (p.hitT > 1) mx = 0; if (mx && p.hitT < 1) p.face = mx;
    const sp = r.speed * (hv ? (S.beli.kasut ? 0.92 : 0.82) : 1), hJ = hv ? 2.6 : r.jump;
    if (wet(p)) {
      if (r.id === 'selam') return swim(p, dt, mx, my, jt, jh);
      if (p.carry) release(p, 0, 0); p.x = p.safe[0]; p.y = p.safe[1]; p.vx = p.vy = 0; p.hitT = 0.9; sfx('disappear', 0.3, 1.5); if (on) S.basah = 3; return;
    }
    if (r.id === 'selam' && p.carry && p.ground && p.x < LAKE.x0) release(p, 0, 0);
    // Tangga
    const lad = isH(p.x, p.y - 0.3) || isH(p.x, p.y + 0.05);
    if (!p.climb && ((my < 0 && isH(p.x, p.y - 0.3)) || (my > 0 && isH(p.x, p.y + 0.05)))) p.climb = true;
    if (p.climb && (!lad || (jt && mx) || (my >= 0 && mx && p.ground))) { p.climb = false; if (jt && mx) { p.vy = -7; p.vx = mx * 4; } }
    if (p.climb) {
      p.x += (Math.floor(p.x) + 0.5 - p.x) * Math.min(1, dt * 10) * (mx ? 0 : 1); p.vx = mx * 2.6; p.vy = (my || (jh ? -1 : 0)) * (r.id === 'panjat' ? 5.5 : hv ? 2.9 : 3.6);
      if (p.vy < 0 && !isH(p.x, p.y - 0.25)) { p.vy = -6; p.climb = false; }
      move(p, dt, 0.38, 1.35, my > 0); p.cling = false; return after(p, dt);
    }
    // Pemanjat berpaut pada pasir dan bata; batu kelabu licin
    const wx = Math.floor(p.x + mx * 0.5), grip = (y) => SOFT.includes(tileAt(wx, Math.floor(y)));
    p.cling = r.id === 'panjat' && mx !== 0 && !p.ground && (grip(p.y - 0.1) || grip(p.y - 1)) && hits(p.x + mx * 0.06, p.y, 0.38, 1.35) && p.vy > -5;
    if (p.cling) { p.vy = my < 0 || jh ? -4.6 : 1.2; p.vx = mx; move(p, dt, 0.38, 1.35); if (!hits(p.x + mx * 0.06, p.y, 0.38, 1.35)) { p.vy = -5; p.vx = mx * 4; } return after(p, dt); }
    const acc = p.ground ? 42 : p.fly > 0 ? 9 : 24; p.vx += (mx * sp - p.vx) * Math.min(1, acc * dt / sp);
    p.coy = p.ground ? 0.1 : p.coy - dt; p.buf = jtap ? 0.13 : p.buf - dt;
    if (p.buf > 0 && p.coy > 0) { p.vy = -Math.sqrt(2 * GRAV * hJ); p.buf = p.coy = 0; p.sq = -0.22; sfx('jump', 0.3, r.id === 'kuat' ? 0.8 : 1.1); bits('brick_grey', p.x, p.y, 2, 2, 2); }
    if (!jh && p.vy < -4 && p.fly <= 0 && on) p.vy += GRAV * 1.6 * dt;
    p.vy = Math.min(p.vy + GRAV * dt, 19); const air = !p.ground;
    move(p, dt, 0.38, 1.35, on && my > 0);
    if (p.ground && S.lift.on && tileAt(Math.floor(p.x), Math.floor(p.y + 0.1)) === 'c' && !hits(p.x + CONV * dt, p.y, 0.38, 1.35)) p.x += CONV * dt;
    if (p.ground && air && p.land > 9) { p.sq = Math.min(0.3, p.land / 50); bits('brick_grey', p.x, p.y, p.land > 14 ? 5 : 2, 3, 2); if (p.land > 15 && r.id === 'kuat') { kick(0.12); sfx('bump', 0.3, 0.7); } }
    after(p, dt);
  }
  function after(p) {
    if (p.ground && !inLake(p.x, p.y + 0.5) && !inLake(p.x - 0.7, p.y + 1.5) && !inLake(p.x + 0.7, p.y + 1.5)) p.safe = [p.x, p.y];
    if (tileAt(Math.floor(p.x), Math.floor(p.y - 0.1)) === '^' && p.y % 1 > 0.45 || (p.ground && tileAt(Math.floor(p.x), Math.floor(p.y - 0.1)) === '^')) { const d = p.hitT <= 0; hurt(p, -p.face); if (d) p.vy = -15; }
    if (p.y > LH) { p.x = p.home.x; p.y = p.home.y; }
    if (!(N && N.tamu)) kenaLava(p);
  }
  function kenaLava(p) {
    const akhir = S.final && S.esc && p !== kuat(); if (p.y - 0.2 > S.lava && (akhir || !wet(p))) {
      bits('fireball', p.x, S.lava, 10);
      if (S.sentak && !S.esc) kenaSentak(p);
      else if (p === kuat()) caught('Lava lebih laju');
      else if (akhir) { if (p.carry) release(p, 0, 0); p.x = 24 + S.players.indexOf(p); p.y = TOP; p.vx = p.vy = 0; p.climb = p.cling = false; p.hitT = 1; if (!S.rakan || p === me()) S.burnt = true; }   // ditarik naik di khemah, jadi dia kena berlari merentas gurun ke tempat berkumpul
      else { if (!S.rakan || p === me()) S.burnt = true; p.x = p.home.x; p.y = p.home.y; p.vx = p.vy = 0; p.hitT = 1; }
    }
  }
  function arahBalik(it) {   // teras yang dilambung lava: naik ikut lajur terbuka yang paling dekat, kemudian ke arah Si Kuat
    const k = kuat(), y0 = Math.floor(k.y - 0.5), y1 = Math.floor(it.y - 0.3), x = Math.floor(it.x); if (y1 <= y0) return k.x;
    for (let i = 0; i < 9; i++) for (const c of [x - i, x + i]) { let y = y1; while (y >= y0 && !solid(tileAt(c, y))) y--; if (y < y0) return c + 0.5; }
    return k.x;
  }
  function stepItem(it, dt) {
    if (it.gone) return; const h = S.players.find((p) => p.carry === it);
    if (it.k === 'ketul') { if (it.dibawa && !h) S.cari = 10; it.dibawa = !!h; }   // terlepas di tengah jalan: anak panah tunjuk tempatnya
    if (h) { it.x = h.x; it.y = h.y - 1.35; it.vx = it.vy = 0; it.balik = false; }
    else if (it.k === 'core' && !it.up) { it.vx = it.vy = 0; }   // teras yang belum diangkat melekat pada alasnya
    else {
      it.bounce = true; const w = inLake(it.x, it.y); it.vy = w ? Math.min(it.vy + 6 * dt, 1.6) : Math.min(it.vy + GRAV * dt, 18); if (it.balik && (it.balik = S.esc && !it.ground)) it.vx = clamp((arahBalik(it) - it.x) * 3, -7, 7); if (w) { it.vx *= 0.96; if (it.k === 'core' && it.x > 71.4) it.vx = -1; } const v = it.vy; move(it, dt, 0.32, 0.62); if (it.ground && it.k === 'batu') { if (tileAt(Math.floor(it.x), Math.floor(it.y - 0.1)) !== '^') it.duri = 0; else if ((it.duri = (it.duri || 0) + 1) > 4) { it.duri = 0; batuPulang(it); } }   // tersangkut dalam lubang duri
      if (it.ground && (it.k === 'core' || it.k === 'batu' || it.k === 'ketul') && tileAt(Math.floor(it.x), Math.floor(it.y - 0.1)) === '^') { it.vy = -13.5; it.vx = 4 * (Math.sign(kuat().x - it.x) || -1); it.ground = false; sfx('bump', 0.4, 1.3); }   // duri melambung teras keluar, ke arah Si Kuat
      if (it.ground) { it.vx *= Math.pow(0.004, dt); if (v > 7 && it.k === 'core') { sfx('bump', 0.5, 0.6); kick(0.12); } }
      if (Math.hypot(it.vx, it.vy) > 5) {   // barang dibaling memecahkan peti dan menjatuhkan musuh
        const cx = Math.floor(it.x + Math.sign(it.vx) * 0.5), cy = Math.floor(it.y - 0.3); if (tileAt(cx, cy) === 'X') { breakTile(cx, cy); sfx('bump', 0.5); }
        for (const f of S.foes) if (!f.dead && dist(f.x, f.y - 0.4, it.x, it.y - 0.3) < 0.9) killFoe(f, Math.sign(it.vx) || 1);
      }
      if (S.esc && it.k === 'core' && it.up && it.y > S.lava + 0.1 && it.vy > -1 && !inLake(it.x, it.y)) {   // lava melambung teras balik ke arah Si Kuat: yang hilang masa, bukan peluang
        const k = kuat(), v = Math.sqrt(2 * GRAV * clamp(it.y - k.y + 2, 2.5, 12)); it.vy = -v; it.balik = true; it.ground = false; bits('fireball', it.x, it.y, 6, 4, 6); sfx('bump', 0.5, 1.3);
      } else if (it.y > S.lava + 0.2 && !inLake(it.x, it.y)) { if (it.k === 'core') { const ny = Math.max(S.lava + 0.2, it.y - 0.25); if (!hits(it.x, ny, 0.32, 0.62)) it.y = ny; it.vy = -2; it.vx *= 0.9; } else if (it.k === 'bomb') it.lit = it.lit || 0.1; else if (it.k === 'batu') { if (it.home.y < S.lava) batuPulang(it); } else if (S.sentak && it.k === 'heart') ; else if (it.k === 'ketul') { it.x = KETUL[0]; it.y = KETUL[1]; it.vx = it.vy = 0; } else it.gone = true; }
      if (it.k === 'ketul' && inLake(it.x, it.y)) { it.x = KETUL[0]; it.y = KETUL[1]; it.vx = it.vy = 0; }
    }
    if (it.k === 'heart' && !it.gone) for (const p of S.players) if (dist(p.x, p.y - 0.6, it.x, it.y - 0.3) < 0.9 && p.hp < S.maxHati) { p.hp++; it.gone = true; sfx('gem', 0.4); hud(); return; }
    if (it.k === 'ketul' && !S.esc && !S.won && !S.over && (h ? h.ground && h.y < TOP + 0.1 : it.ground && it.y < TOP + 0.2)) return pulih(it);
    if (it.lit > 0) { it.lit -= dt; if (it.lit <= 0) { if (h) h.carry = null; boom(it); } }
    if (it.k === 'core' && (h ? h.ground && h.y < TOP + 0.1 : it.y < TOP + 0.2) && (it.x > 20 && it.x < 38 || S.final && it.x > 97) && !S.won && (it.id === 'U' ? it.x > KUMPUL.x0 && kumpul(dt) : !terakhir() || kumpul(dt))) bank(it);
  }
  function foes(dt) {
    for (const f of S.foes) {
      f.t += dt;
      if (f.dead) { f.dead -= dt; f.vy += GRAV * dt; f.x += f.vx * dt; f.y += f.vy * dt; continue; }
      if (f.y > S.lava && !inLake(f.x, f.y)) { f.dead = 0.01; bits('fireball', f.x, f.y, 5); continue; }
      if (f.lompat > 0) {   // tikus pencuri melompat lubang duri
        const o = f.lompat; f.lompat = Math.max(0, o - dt * 2); f.x += f.dir * 3 * (o - f.lompat); f.y = f.by - Math.sin(Math.PI * f.lompat) * 1.5; if (!f.lompat) { f.y = f.by; range(f); }
      }
      const q = hampir(f.x, f.y), lari = !(f.lompat > 0) && f.curi && Math.abs(q.x - f.x) < 5 && Math.abs(q.y - f.y) < 3; if (lari && Math.abs(q.x - f.x) > 0.5) f.dir = Math.sign(f.x - q.x);
      if (lari && f.k === 'mouse' && (f.dir > 0 ? f.x > f.x1 - 0.1 : f.x < f.x0 + 0.1) && [1, 2].every((i) => !solid(tileAt(Math.floor(f.x + f.dir * i), Math.floor(f.y + 0.1)))) && solid(tileAt(Math.floor(f.x + f.dir * 3), Math.floor(f.y + 0.1))) && !solid(tileAt(Math.floor(f.x + f.dir * 3), Math.floor(f.y - 0.5)))) { f.lompat = 1; f.by = f.y; }
      if (!(f.lompat > 0)) f.x += f.dir * (lari ? f.k === 'fish' ? 4.4 : 3.7 : f.sp) * dt; if (f.lompat > 0) ; else if (lari) f.x = clamp(f.x, f.x0, f.x1); else if (f.k !== 'bee') { if (f.x < f.x0) { f.x = f.x0; f.dir = 1; } if (f.x > f.x1) { f.x = f.x1; f.dir = -1; } } else if (f.x < f.x0 - 8 || f.x > f.x1 + 8) f.dir = f.x < f.x0 ? 1 : -1;
      if (f.k === 'bee') {   // lebah mengejar watak yang dekat, perlahan sedikit daripada larian
        const p = hampir(f.x, f.y), d = dist(p.x, p.y - 0.4, f.x, f.y), n = d < 6 && !p.lost && p.hitT <= 0; f.x -= f.dir * f.sp * dt;
        const vx = n ? (p.x - f.x) / d * 2.6 : f.dir * f.sp, vy = n ? (p.y - 0.4 - f.y) / d * 2.2 : Math.sin(f.t * 2.4) * 1.2; if (n) f.dir = Math.sign(vx) || 1;
        if (!hits(f.x + vx * dt, f.y, 0.3, 0.6)) f.x += vx * dt; else f.dir *= -1; if (!hits(f.x, f.y + vy * dt, 0.3, 0.6)) f.y += vy * dt;
      } else if (f.k === 'fly') f.y = f.by + Math.sin(f.t * 2.4) * 0.9; else if (f.k === 'fish') f.y = f.by + Math.sin(f.t * 1.6) * 0.35;
      else if (!(f.lompat > 0) && !solid(tileAt(Math.floor(f.x), Math.floor(f.y + 0.1)))) { f.y += 9 * dt; if (solid(tileAt(Math.floor(f.x), Math.floor(f.y + 0.1)))) { f.y = Math.floor(f.y + 0.1); f.by = f.y; range(f); } continue; }
      // Watak yang sedang ditinggalkan tak diserang, supaya pemain boleh bertukar dengan tenang
      for (const p of pemain()) if (!p.held && Math.abs(p.x - f.x) < 0.72 && p.y > f.y - 0.75 && p.y - 1.25 < f.y - 0.1) {
        if (p.vy > 2 && p.y < f.y - 0.15 && f.k !== 'slime_spike' && f.k !== 'fish' && f.k !== 'saw') { killFoe(f, p.face); p.vy = -11; p.sq = -0.2; S.stop = 0.04; }
        else if (p.punch <= 0) hurt(p, Math.sign(p.x - f.x) || 1);
      }
    }
    S.foes = S.foes.filter((f) => !(f.dead <= 0) || !f.dead);
  }
  // Lava naik selepas teras diangkat, makin laju tetapi tak pernah lebih laju daripada laluan yang disediakan
  // Dalam Gua Purba lava bermula dekat dengan kaki, jadi ia naik perlahan sehingga Si Kuat keluar dari gua
  // LAJU ikut panjang laluan mendatar bagi setiap teras: pemain yang dua kali lebih perlahan daripada bot masih sempat
  const LAVA_NAIK = 'Lava naik! Lari!', LAVA_DEKAT = 'Lava dekat!';
  const LAJU = { C: 0.2, T: 0.22, E: 0.18, M: 0.13 }, lavaSpeed = () => (S.final ? kuat().y > 43 && S.lava > 47 ? 0.12 : 0.32 : (LAJU[S.escId] || 0.2) + Math.max(0, S.escT - 15) * 0.006) * (S.valve.on ? 0.75 : 1);
  const JARAK = [5.4, 5.1, 4.8, 4.5, 9], lantai = (p) => S.final || p.climb ? p.y : p.y > 33 && p.x < 51 ? 40 : p.y > 24.1 ? Math.max(p.y, 32) : p.y > TOP + 1 ? 23 : p.y;
  function escape(dt) {
    if (!S.esc && sentakStep(dt)) return;
    if (!S.esc) { const to = REST[S.bank], d = to - S.lava; S.lava += clamp(d, -1.2 * dt, 11 * dt); return; }
    // Lava meluru sehingga nampak di bawah kaki, kemudian merayap. Ia diukur dari lantai galeri, supaya jalan yang turun sedikit tak terus masuk lava. Makin banyak teras selamat, makin dekat.
    S.escT += dt; const k = kuat(), gap = S.lava - lantai(k), jarak = k.climb ? JARAK[S.bank] - 1.5 : JARAK[S.bank], chase = S.final && k.y < TOP + 1 ? 0 : S.final ? Math.min(2.3, k.climb ? Math.max(0, gap - 3.5) * 1.6 : Math.max(0, gap - 9) * 0.3) : Math.min(5.5, Math.max(0, gap - jarak) * 1.2);
    if (S.lava > TOP + 1.2) S.lava -= (lavaSpeed() + chase) * S.kuasa * dt;
    if (S.lava - k.y < 2) amaran(LAVA_DEKAT, 0.8);
    if (Math.random() < dt * 5) S.shake[0] += rnd(-0.05, 0.05);
    if (Math.random() < dt * 14) S.fx.push({ n: 'fireball', x: S.cam.x + rnd(-14, 14), y: S.lava, vx: rnd(-1, 1), vy: -rnd(4, 9), t: 0.8, r: 0.35, s: 3, a: 0, lava: 1 });
  }
  function quake(dt) {
    const g = S.mala === 'gempa'; if (!S.esc && !g) return;
    // Batu jatuh dari siling, dengan habuk sebagai amaran
    S.rockT -= dt; const p = N ? N.giliran() : me();
    if (S.rockT <= 0 && !p.climb) { S.rockT = rnd(3.2, 5.2) * (g ? 0.6 : 1); const x = Math.floor(p.x + rnd(-1, 5) * p.face); let y = Math.floor(p.y - 1); while (y > 0 && !solid(tileAt(x, y))) y--; if (y > TOP && p.y - y < 9 && p.y - y > 2) { S.rocks.push({ x: x + 0.5, y: y + 1.9, w: 0.95, vy: 0 }); } }
    for (const r of S.rocks) {
      if (r.w > 0) { r.w -= dt; if (Math.random() < 0.4) bits('brick_grey', r.x + rnd(-0.3, 0.3), r.y - 0.9, 1, 1, 0); continue; }
      r.vy += 26 * dt; r.y += r.vy * dt;
      for (const q of S.players) if (dist(q.x, q.y - 0.7, r.x, r.y - 0.5) < 0.85) { r.gone = true; if (!S.beli.topi) hurt(q, Math.sign(q.x - r.x) || 1, true); }
      if (solid(tileAt(Math.floor(r.x), Math.floor(r.y)))) r.gone = true; if (r.gone) { bits('brick_grey', r.x, r.y - 0.4, 6); sfx('bump', 0.4, 0.8); }
    }
    S.rocks = S.rocks.filter((r) => !r.gone && r.y < LH);
  }
  // Letusan: bola api melompat dari permukaan lava, dengan percikan sebagai amaran
  function balls(dt) {
    const k = kuat(), gap = S.lava - k.y; S.ballT -= dt;
    if (S.mala === 'letusan' && gap < 12 && S.ballT <= 0 && S.lava < DEEP - 1) { S.ballT = S.esc ? 1.5 : 2.6; const x = Math.floor(k.x + rnd(-4, 7) * k.face) + 0.5; if (!solid(tileAt(Math.floor(x), Math.floor(S.lava - 0.5))) && !inLake(x, S.lava + 0.5)) S.balls.push({ x, y: S.lava, w: 0.8, vy: -rnd(17, 22) }); }
    for (const b of S.balls) {
      if (b.w > 0) { b.w -= dt; b.y = S.lava; if (Math.random() < 0.5) S.fx.push({ n: 'fireball', x: b.x, y: b.y, vx: rnd(-1.5, 1.5), vy: -rnd(3, 6), t: 0.4, r: 0.25, s: 3, a: 0 }); continue; }
      b.vy += GRAV * dt; b.y += b.vy * dt; if (b.vy < 0 && solid(tileAt(Math.floor(b.x), Math.floor(b.y - 0.3)))) b.vy = 2; if (b.vy > 0 && b.y > S.lava) b.gone = true;
      for (const p of pemain()) if (dist(p.x, p.y - 0.7, b.x, b.y) < 0.8) hurt(p, Math.sign(p.x - b.x) || 1, true);
    }
    S.balls = S.balls.filter((b) => !b.gone);
  }
  // Lava menyentak: sekali dalam empat kerja bawah tanah, semasa pemain di galeri paling bawah. Lava naik ke bawah galeri kedua, tunggu sekejap, kemudian surut.
  // Masa lari dikira dari jarak ke jalan keluar yang paling dekat, jadi ia sentiasa cukup. Terkena lava: hilang satu hati dan ditarik naik, planet tak retak.
  const SENTAK = { api: (j) => j.api >= 0 && oborKerja().filter((t) => t.lit).length > 2, mesin: (j) => j.m.some(Boolean), batu: (j) => j.batu.some(Boolean) && me().x > 18, haiwan: (j) => j.h.filter((h) => h.ok || h.p >= 0).length > 1 && me().x > 14 }, PARAS = 34.4;
  const keluarBawah = (p) => [9.5, ...S.ladders.filter((l) => l.y0 < 33 && l.y1 > 38).map((l) => l.x + 0.5)].reduce((a, x) => Math.abs(x - p.x) < Math.abs(a - p.x) ? x : a);
  const diBawah = (p) => p.x < 50.5 && p.y > 33.2 && p.y < 41;
  function sentakStep(dt) {
    const j = S.kerja, p = me(); if (!S.sentak) {
      const f = SENTAK[j.on]; if (!f || j.sentak === j.on || !diBawah(p) || p.y < 35 || !p.ground || p.lost || p.hitT > 0 || S.tari || S.over || S.won || !f(j)) return false;
      j.sentak = j.on; if (j.on === 'mesin') j.kekal = [...j.m]; const lari = (Math.abs(keluarBawah(p) - p.x) / p.role.speed + 3) * 1.7; S.sentak = { t: 0, tahan: 0, laju: 4.6 / lari, turun: false };
      S.lava = Math.max(p.y + 4.6, 44.6); sfx('magic', 0.7, 0.6); kick(0.6); buzz(200); amaran(LAVA_NAIK, 1.6); lawatLava(true); return true;
    }
    const s = S.sentak, atas = !diBawah(p); s.t += dt;
    if (!s.turun) { S.lava = Math.max(PARAS, S.lava - (atas ? 2.6 : S.lava > 40 ? s.laju : Math.min(s.laju, 0.6)) * dt); if (S.lava <= PARAS && (s.tahan += dt) > 2) s.turun = true; }
    else if ((S.lava += 7 * dt) >= REST[S.bank]) { S.lava = REST[S.bank]; S.sentak = null; potret(); return true; }
    if (!atas && S.lava - p.y < 2 && !s.turun) amaran(LAVA_DEKAT, 0.8);
    if (Math.random() < dt * 5) S.shake[0] += rnd(-0.05, 0.05); if (Math.random() < dt * 14) S.fx.push({ n: 'fireball', x: S.cam.x + rnd(-14, 14), y: S.lava, vx: rnd(-1, 1), vy: -rnd(4, 9), t: 0.8, r: 0.35, s: 3, a: 0, lava: 1 });
    for (const [i, q] of S.players.entries()) if (q !== p && !q.lost && !q.held && diBawah(q) && q.y > S.lava - 1.2) { bits('star', q.x, q.y - 0.8, 4, 3, 5); q.x = 25.5 + i; q.y = 32; q.vx = q.vy = 0; q.ik = q.jaga = null; q.climb = q.cling = false; }   // rakan naik sendiri
    return true;
  }
  function kenaSentak(p) {   // ditarik naik ke galeri kedua bersama apa yang dibawa
    const it = p.carry; p.hitT = 0; if (p === me()) hurt(p, 1); if (p.y < TOP + 0.5) return; p.x = 25.5 + S.players.indexOf(p); p.y = 32; p.vx = p.vy = 0; p.hitT = Math.min(p.hitT, 1.1); if (it && !it.role) { it.x = p.x + 0.8; it.y = 31.9; it.vx = it.vy = 0; }
  }
  // Muka di atas skrin berdenyut bila tempat atau kerja ini perlukan watak lain
  const SIAPA = { C: { merah: 0, kuning: 1 }, E: { hijau: 0 }, T: { merah: 2, kuning: 2, hijau: 2 }, M: { hijau: 3 }, U: {} };
  function perluTukar() {
    if (N) { const t = S.rc ? S.rc.tukar : undefined; return t === undefined || t === S.cur || N.perlu().includes(t) ? -1 : t; }   // hanya watak yang tiada pemain
    const p = me(), i = S.cur, j = S.kerja, dekat = (o, d = 9) => dist(p.x, p.y, o.x, o.y) < d; let r = -1; if (S.won || S.over || p.held) return -1;
    if (S.esc && S.rc) r = S.rc.tukar === undefined ? -1 : S.rc.tukar; else if (S.esc) r = S.escId === 'M' && i === 3 ? -1 : 0; else if (S.basah > 0) r = 2; else if (p.carry) r = -1; else if (S.cari > 0 && ketul()) r = 0; else if (j.on) {
      if (j.on === 'bara') r = 2; if (j.on === 'litar') r = 3; if (j.on === 'mesin') r = juru().lost ? selam().lost ? -1 : 2 : j.m[i] ? j.m.indexOf(false) : -1;
      if (j.on === 'batu' && S.items.some((o) => o.k === 'batu' && dekat(o, 6) && !held(o))) r = 0; if (j.on === 'haiwan' && j.h.some((h) => h.i === 3 && !h.ok && h.p < 0 && dekat(h))) r = 1;
    } else if (S.rc) r = S.rc.tukar === undefined ? -1 : S.rc.tukar; else if (!learned) r = S.tukar; else {
      const a = kawasan(p), c = core(a), k = kunciLagi(a).find((q) => dekat(q) && SIAPA[a][q.id] !== undefined);
      if (c && c.up) r = inLake(c.x, c.y) ? 2 : dekat(c, 12) ? 0 : -1; else if (k) r = SIAPA[a][k.id]; else if (c && dekat(c) && !kunciLagi(a).length) r = a === 'T' ? 2 : 0; else if (!S.lift.on && !S.lift.done && PANEL.some(([x, y]) => dekat({ x, y }, 6))) r = 3;
    }
    return r < 0 || r === i || S.players[r].lost ? -1 : r;
  }
  // Tempat yang perlu dilihat bagi kerja ini, mengikut turutan
  function kerjaLawat() {
    const j = S.kerja, t = (l, d) => l.map(([x, y]) => ({ x, y, d }));
    if (j.on === 'mesin' && terkurung() || j.on === 'haiwan' || j.on === 'bara') return t(kerjaSasaran().slice(0, 5).map((q) => [q[1], q[2]]), j.on === 'haiwan' ? 0.55 : 1.2);
    if (j.on === 'api') { const o = oborKerja().filter((q) => q.lit).sort((a, b) => b.y - a.y)[0]; return t([[SUAR.x, SUAR.y - 1], ...(o ? [[o.x, o.y]] : [])], 1); }
    if (j.on === 'mesin') return t(STESEN, 0.7); if (j.on === 'bendera') return t([[77.5, TOP]], 1.3); if (j.on === 'hujan') return t([[82, TOP]], 1.2); if (j.on === 'litar') return t([[88, 21]], 1.3);
    if (j.on === 'benih') return [...t(j.b.filter((b) => !b.ada).slice(0, 1).map((b) => [b.x, tapak(b.x, b.y)]), 1.1), ...t([[30, TOP]], 0.8)];
    if (j.on === 'batu') return [...t(S.items.filter((i) => i.k === 'batu').map((i) => [i.x, i.y]), 0.7), ...t([RUMAH[1]], 0.8)]; return [];
  }
  const terasSeterus = () => URUT.find((i) => core(i) && (i !== 'U' || S.bank === S.nc - 1) && (i !== 'M' || !juru().lost)) || 'U';
  function tunjukJalan(lepas) {   // kerja baru, atau bintang seterusnya: kamera singgah sekali
    const id = S.kerja.on; later(lepas, () => { if (S.khemah || S.kerja.on !== id || S.esc || S.over || S.won) return; if (id) return lawat(kerjaLawat()); const a = terasSeterus(), c = a === 'T' && selam().lost ? selam() : core(a); if (c) lawat([{ x: c.x, y: c.y, d: 1.3 }]); });
  }
  function tunjuk(a) {   // satu sasaran: bila ikon diketuk, bintang yang berkunci disentuh, atau pemain buntu
    if (S.lawat || S.esc || S.sentak) return; const j = S.kerja, u = S.petunjuk++, satu = (l) => { if (l.length) lawat([{ ...l[u % l.length], d: 1.3 }]); };
    if (j.on === 'bendera' && diPadang(me())) { j.main = null; return; } if (j.on) { const l = kerjaSasaran(); return satu(l.length ? l.map((q) => ({ x: q[1], y: q[2] })) : kerjaLawat()); }
    if (!a && !learned && S.aim) return satu([{ x: S.aim[0], y: S.aim[1] }]); a = a || kawasan(me()); const n = kunciLagi(a), c = core(a) || core(terasSeterus()); satu(n.length && core(n[0].a) ? n : c ? [c] : []);
  }
  function buntuStep(dt) {   // 40 saat tanpa kemajuan: kamera singgah di sasaran sekali
    const j = S.kerja, b = S.buntu; b.t += dt; if ((b.p -= dt) > 0) return; b.p = 0.5;
    const s = JSON.stringify([S.bank, S.crack, S.deep | 0, S.ladders.length, S.lift.gear, S.valve.on, S.levers.map((v) => v.on), S.players.map((p) => p.lost), S.kunci.map((k) => k.ada || k.t > 0 || k.n), S.items.map((i) => i.up || i.k === 'batu' && held(i)), j.on, j.n, j.r, j.i, j.l, j.m, j.tanam, j.batu, j.on === 'api' && oborKerja().map((t) => t.lit), (j.b || []).map((q) => q.n), (j.h || []).map((h) => h.p)]);
    if (s !== b.s) { b.s = s; b.t = 0; b.dah = false; } if (b.t < 40 || b.dah || S.tari || S.cari > 0) return; const p = me(); if (!p.ground && !wet(p) || p.carry && p.carry.k === 'bomb') return; b.dah = true; tunjuk();
  }
  // Permulaan berpandu: satu arahan pada satu masa, ikut keadaan lombong, jadi pemain boleh ambil jalan sendiri
  let learned = P.tahu;
  function guide() {   // permulaan: satu tempat pada satu masa, ditunjuk dengan cahaya, anak panah dan muka yang berdenyut
    S.aim = S.aimLama = null; S.tukar = -1;   // semua orang ikut titik emas (lihat rancang); nextStep ialah panduan lama
  }
  function nextStep() {
    const k = kuat(), q = panjat(), onK = S.cur === 0, deep = Math.max(S.deep || 0, k.y), tukar = (i, o = i ? k : q) => { S.tukar = i; return [o.x, o.y]; }; S.deep = deep;
    const bomb = (bx, tx, y) => { const b = S.items.find((i) => i.k === 'bomb' && i.lit); return b ? [b.x + (b.x < 12 || k.x > b.x ? 6 : -6), k.y] : k.carry && k.carry.k === 'bomb' ? [tx, y] : [bx, y]; };
    const low = S.ladders.some((l) => l.y0 > 29), core1 = core();
    if (deep < 34.5) {
      if (deep < 20) return onK ? [28.5, 22] : tukar(0, q);
      if (onK && k.y < 14) return [28.5, 22];
      const ada = (id) => S.kunci.find((o) => o.id === id).ada;
      if (deep < 30 && !ada('merah')) return !onK ? tukar(0, q) : tileAt(7, 22) !== 'B' ? [4.6, 23] : bomb(21.5, 8.6, 23);
      if (deep < 30) return !onK ? tukar(0, q) : tileAt(28, 23) === 'B' ? bomb(21.5, 28.5, 23) : [28.5, 27];
      if (tileAt(22, 32) === 'B') return onK ? bomb(31.5, 22.5, 32) : tukar(0, q);
      if (!S.ladders.length) return onK ? tukar(1) : [26.5, q.y > 20 && q.y < 24 ? 23 : 13];
      const bawah = q.y > 30 && q.y < 33, lubang = () => { let b = 46.5; for (let x = 8; x < 44; x++) if ([23, 24, 25, 26, 27].every((y) => tileAt(x, y) === '.') && Math.abs(x + 0.5 - q.x) < Math.abs(b - q.x)) b = x + 0.5; return b; }, turunT = () => q.ground && q.y > 20 && q.y < 27.6 ? [lubang(), 31] : [S.ladders[0].x + 0.5, 32];
      if (!ada('kuning')) {
        if (onK) return tukar(1); if (q.y > 33) return [21.4, 31];
        if (q.x < 20.5 && q.y > 24) return q.y < 27.9 && q.x < 16.8 ? [15.6, 26] : q.x > 18.9 || q.x < 16.8 ? [17.4, 31] : [17.4, 26];   // di dalam cerobong pasir
        return q.y > 30.5 || q.y > 27.9 && !q.climb ? [17.4, 31] : turunT();
      }
      if (!ada('hijau')) return !onK ? Math.abs(q.x - PAGAR.px) < 0.75 && bawah ? tukar(0, k) : q.y < 27.9 || q.climb ? turunT() : [PAGAR.px, 32] : S.pagar.on || S.pagar.open ? [3.8, 32] : tukar(1, q);
      if (!low) return onK ? tukar(1) : q.y < 30 ? turunT() : q.y > 33 ? [21.4, 31] : [q.x < 22 ? 20.2 : 24.5, 32];
      return onK ? [22.5, 36] : tukar(0, k);
    }
    if (!onK) return tukar(0, k); if (!core1 || core1.up) return null;
    if (k.y < 33) return k.y < 24 ? [28.5, k.y < 14 ? 22 : 31] : [22.5, 36];
    const n = kunciLagi()[0]; return n && core1.id === 'C' ? [n.x, n.y] : [core1.x, core1.y];
  }
  // ---------- Jalan ke barang seterusnya (mod seorang) ----------
  // Titik emas ikut laluan yang watak ini benar-benar boleh lalu: berjalan, melompat, jatuh, memanjat, berenang atau naik lif.
  // Kalau ada penghalang, titik itu pergi dahulu ke benda yang membukanya: bom, suis, injap, tuas atau panel lif.
  const NAIKAN = 4, SISI = 5, PM = 1 << 30; let jalanKos = null, jalanDari = null, jalanAkhir = null, kuatTahan = false, tutupX = [];   // tutupX: pintu yang sedang dicari pembukanya dikira batu, supaya jalan ke suisnya tak melalui pintu itu sendiri
  function kosPetak(x, y, w) {   // 0 bebas, positif boleh lalu selepas sesuatu dibuka, -1 batu
    if (x < 1 || x >= LW - 1 || y >= LH - 1) return -1; if (y < 0) return 0; const c = L[y][x];
    if (c === '^') return 9; if (kuatTahan && 'BX'.includes(c)) return 400; if (c === 'B') return 40; if (c === 'X') return 8; if (c === 'G') return tutupX.includes(x) ? -1 : 40; if (solid(c)) return -1;
    if (x === PAGAR.x && y >= PAGAR.y0 && y <= PAGAR.y1 && pagarSaya()) return 40;
    return w !== 2 && inLake(x + 0.5, y + 0.4) ? -1 : 0;
  }
  const adaDi = (x, y, bukan) => S.players.some((q) => q !== bukan && !q.lost && !q.held && Math.abs(q.x - x) < 0.75 && Math.abs(q.y - y) < 0.35);
  const pagarSaya = () => S.pagar.open && !S.pagar.kekal && !adaDi(PAGAR.px, PAGAR.py, me());   // terbuka hanya kerana saya yang memijak suisnya
  function cariJalan(p) {   // jarak dari watak p ke setiap petak. Keadaan: petak, baki lompatan naik, baki gerakan sisi di udara
    const cap = [S.players.indexOf(p), p.x, p.y, S.t, tutupX].join(); if (jalanAkhir && jalanAkhir.cap === cap && jalanAkhir.S === S) return jalanAkhir;   // sama seperti tadi
    kuatTahan = !!N && p !== kuat() && N.perlu().includes(0) && S.plates.some((q) => diSuis(q, kuat()));   // Si Kuat sedang menahan suis, jadi dia tak boleh buka batu atau bata: cari jalan lain
    const w = S.players.indexOf(p), n = LW * LH * NAIKAN * SISI, kos = jalanKos && jalanKos.length === n ? jalanKos.fill(PM) : jalanKos = new Int32Array(n).fill(PM), dari = jalanDari && jalanDari.length === n ? jalanDari.fill(-1) : jalanDari = new Int32Array(n).fill(-1);
    const petak = new Int16Array(LW * LH).fill(-2), k = (x, y) => { if (x < 0 || y < 0 || x >= LW || y >= LH) return y < 0 && x > 0 && x < LW - 1 ? 0 : -1; const i = y * LW + x; return petak[i] > -2 ? petak[i] : petak[i] = kosPetak(x, y, w); };
    const J = Math.floor(p.carry && p.carry.k === 'core' ? 2.6 : p.role.jump), baldi = [], tambah = (x, y, r, s, c, d) => { const i = ((y * LW + x) * NAIKAN + r) * SISI + s; if (c >= kos[i]) return; kos[i] = c; dari[i] = d; (baldi[c] || (baldi[c] = [])).push(i); };
    const lantai = (x, y) => { const c = tileAt(x, y + 1); return solid(c) || c === '=' || c === 'H' || c === '^'; }, aci = (x, y) => S.lift.on && (x === 102 ? y >= TOP - 1 && y < 32 : (x === 101 || x === 103) && LIFT.stops.includes(y + 1)), basah = (x, y) => w === 2 && inLake(x + 0.5, y + 0.4);
    const lembut = (x, y) => w === 1 && (SOFT.includes(tileAt(x - 1, y)) || SOFT.includes(tileAt(x + 1, y)));
    const x0 = clamp(Math.floor(p.x), 1, LW - 2), y0 = clamp(Math.floor(p.y - 0.05), 0, LH - 2); tambah(x0, y0, p.ground ? J : 0, SISI - 1, 0, -1);
    for (let c = 0; c < baldi.length; c++) { const l = baldi[c]; if (!l) continue; for (let q = 0; q < l.length; q++) {
      const i = l[q]; if (kos[i] !== c) continue; let s = i % SISI, r = Math.floor(i / SISI) % NAIKAN; const e = Math.floor(i / SISI / NAIKAN), x = e % LW, y = (e - x) / LW, g = lantai(x, y), bebas = tileAt(x, y) === 'H' || aci(x, y) || basah(x, y) || lembut(x, y);
      if (g || bebas) { r = J; s = SISI - 1; }
      const ke = (nx, ny, nr, ns, t) => { if (ny < 0) return; const a = k(nx, ny), b = k(nx, ny - 1); if (a < 0 || b < 0) return; const pecah = Math.max(a, b); tambah(nx, ny, nr, ns, c + t + (pecah > Math.max(k(x, y), k(x, y - 1)) || pecah === 9 ? pecah : 0), i); };
      if (s > 0 || g) for (const d of [-1, 1]) ke(x + d, y, r, g && lantai(x + d, y) ? SISI - 1 : s - 1 < 0 ? 0 : s - 1, basah(x, y) || aci(x + d, y) || g && lantai(x + d, y) ? 1 : 2);   // berjalan lebih murah daripada bergerak di udara
      if (r > 0 || bebas) ke(x, y - 1, bebas ? J : r - 1, bebas ? s : Math.min(s, SISI - 2), x === 101 || x === 103 ? 6 : 1);   // lompat tinggi tak sampai sejauh lompat rata (rata: jurang tiga petak, diukur)
      const b = tileAt(x, y + 1); if (!solid(b) || 'BXG'.includes(b)) ke(x, y + 1, 0, Math.min(SISI - 1, s + (y % 2)), g && !bebas && (solid(tileAt(x - 1, y + 1)) || solid(tileAt(x + 1, y + 1))) ? 4 : 1);   // turun di tengah lubang, bukan di bibirnya
    } }
    return jalanAkhir = { kos, dari, x0, y0, cap, S };
  }
  function hujung(j, x, y) {   // keadaan paling murah berhampiran sasaran
    const cx = Math.floor(x), cy = Math.floor(y - 0.05); let b = -1, m = PM;
    for (const [dx, dy, t] of [[0, 0, 0], [-1, 0, 1], [1, 0, 1], [0, 1, 1], [0, -1, 2]]) { const u = cx + dx, v = cy + dy; if (u < 0 || v < 0 || u >= LW || v >= LH) continue; const e = (v * LW + u) * NAIKAN * SISI; for (let i = e; i < e + NAIKAN * SISI; i++) if (j.kos[i] + t < m) { m = j.kos[i] + t; b = i; } }
    return { i: b, kos: m };
  }
  function urutJalan(j, i) { const l = []; for (; i >= 0; i = j.dari[i]) { const e = Math.floor(i / SISI / NAIKAN), x = e % LW, y = (e - x) / LW, z = l[l.length - 1]; if (!z || z[0] !== x || z[1] !== y) l.push([x, y]); } return l.reverse(); }
  const pasu = () => S.boxes.filter((b) => b.y < S.lava).map((b) => [b.x, b.y]), bomDiri = () => S.items.some((i) => i.k === 'bomb' && i.lit > 0);
  // Barang seterusnya: [gambar, x, y, watak yang boleh mengambilnya (atau undefined), kunci unik]
  function barang(a) {
    const p = me(), ada = URUT.filter((i) => core(i) && (i !== 'U' || S.bank === S.nc - 1)), mula = (i) => S.kunci.some((k) => k.a === i && (k.ada || k.t > 0)), ka = kawasan(p), i = a || (ada.includes(ka) && mula(ka) ? ka : ada.find(mula) || ada[0]); if (!i) return [];
    if ('UM'.includes(i) && !S.lift.on) return PANEL.map(([x, y]) => ['saw', x, y, 3, 'lif']);
    const l = kunciLagi(i).filter((k) => !(k.t > 0)); if (!l.length) { const c = core(i); return kunciLagi(i).length ? [] : [['star', c.x, c.y, c.id === 'T' && inLake(c.x, c.y) ? 2 : 0, i + 'teras']]; }
    return l.map((k) => { const s = `key_${jenis(k).spr}`, w = SIAPA[i][k.id]; if (k.sorok && k.urut) { const [, , x, y] = WARNA[k.urut[k.n]]; return [s, x, y, w, i + k.id]; } return [s, k.x, k.y, w, i + k.id]; });
  }
  // Suis ini sudah dijaga orang lain? Kalau dua orang berdiri di suis yang sama, yang pertama dalam senarai tinggal di situ
  const diSuis = (q, o) => !o.lost && !o.held && Math.abs(o.x - q.x) < 0.9 && Math.abs(o.y - q.y) < 1.6, diganti = (q, p) => S.players.some((o, i) => o !== p && diSuis(q, o) && (!diSuis(q, p) || i < S.players.indexOf(p)));
  // Apa yang membuka petak yang tertutup ini?
  function pembuka(x, y) {
    const c = tileAt(x, y), p = me(); if (c === 'B') return p.carry && p.carry.k === 'bomb' || bomDiri() ? null : pasu().map(([a, b]) => ['bomb', a, b, 0]);
    if (c === 'X') return S.cur === 0 ? null : [['hud_player_pink', x + 0.5, y + 1, 0]];
    if (x === PAGAR.x) return [['switch_blue', PAGAR.px, PAGAR.py, undefined, 'suis']];
    const g = S.gerbang.find((q) => q.x === x && y >= q.y0 && y <= q.y1); if (g) return g.injap ? [['lever_right', S.valve.x, S.valve.y, 2]] : [['switch_blue', g.sx, g.sy]];
    const d = S.doors.find((q) => x >= q.x && x < q.x + q.w && y >= q.y0 && y <= q.y1); if (!d) return null;
    if (d.id === 'timur') return [['lever_right', S.levers[1].x, S.levers[1].y]]; if (d.id === 'tutup') return PANEL.map(([a, b]) => ['saw', a, b, 3]);
    return S.plates.filter((q) => N ? !diganti(q, p) : !adaDi(q.x, q.y, p)).map((q) => ['switch_blue', q.x, q.y, undefined, 'suis']);
  }
  const ATAS = [['tuding', 25.5, TOP], ['tuding', 33.5, TOP]];   // tanah di kiri dan kanan mulut lubang
  // Rancangan sekarang: { t: gambar dan tempat, titik: petak laluan, tukar: watak yang diperlukan, panggil: perlu kawan di sini }
  // Main ramai: setiap orang dapat barangnya sendiri. Barang yang kawan lebih dekat dengannya ditinggalkan untuk kawan itu
  function barangRamai() {
    const p = me(), w = S.cur, orang = N.perlu(), lain = orang.filter((i) => i !== w), dekat = (t) => lain.some((i) => (t[3] === undefined || t[3] === i) && dist(S.players[i].x, S.players[i].y, t[1], t[2]) < dist(p.x, p.y, t[1], t[2]) * 0.6);
    // Seorang sedang menahan suis: yang lain siapkan bahagian satu lagi
    const pad = { x: PAGAR.px, y: PAGAR.py }, kc = kunciLagi('C').find((k) => k.id === 'hijau' && !(k.t > 0)); if (kc && !S.pagar.kekal && diganti(pad, p)) return [[`key_${jenis(kc).spr}`, kc.x, kc.y, undefined, 'Chijau']];
    if (!S.doors[2].open && core('M')) { const g = S.plates.filter((q) => diganti(q, p)); if (g.length === 1) return S.plates.filter((q) => q !== g[0]).map((q) => ['switch_blue', q.x, q.y, undefined, 'suis']); }
    const lif = PANEL.map(([x, y]) => ['saw', x, y, 3, 'lif']), senarai = []; if (!S.lift.on) { if (w === 3) return lif; senarai.push(lif); }
    for (const i of URUT) { const c = core(i); if (!c || i === 'U' && S.bank < S.nc - 1 || 'UM'.includes(i) && !S.lift.on) continue; const l = barang(i); if (l.length) senarai.push(l); }
    const j = cariJalan(p), saya = senarai.map((l) => l.filter((t) => (t[3] === undefined || t[3] === w) && hujung(j, t[1], t[2]).kos < PM)).filter((l) => l.length), bebas = saya.map((l) => l.filter((t) => !dekat(t))).filter((l) => l.length);
    const ka = kawasan(p), kosong = senarai.map((l) => l.filter((t) => t[3] !== undefined && !orang.includes(t[3]))).filter((l) => l.length), sini = (l) => { const khas = l.filter((q) => q.some((t) => t[3] === w)), a = khas.length ? khas : l; return a.find((q) => q[0][4].startsWith(ka)) || a[0]; };   // barang yang hanya saya boleh ambil didahulukan
    return sini(bebas.length ? bebas : saya.length ? saya : kosong) || (w ? [['ikut', kuat().x, kuat().y]] : []);
  }
  // Jalan saya terhalang dan kawan yang membukanya masih jauh: ikut dia, supaya tak berdiri menunggu
  function ikutKawan(r) {
    const p = me(), q = r && r.tukar !== undefined && r.tukar !== S.cur && !(kuatTahan && !r.tukar) && N.perlu().includes(r.tukar) && S.players[r.tukar]; if (!q || dist(q.x, q.y, p.x, p.y) < 2.5) return r;
    const u = jalanKe([['ikut', q.x, q.y]]); return u && u.t[0] === 'ikut' && u.titik ? { ...u, ikut: r.tukar } : r;
  }
  function rancangRamai() {
    const p = me(), k = kuat(); if (p === selam() && p.carry && p.carry.k === 'core') return jalanKe([['hud_player_pink', 55.5, 32]]);
    if (p.carry && p.carry.k === 'ketul') return jalanKe(ATAS); const s = diseru(); if (s) { const q = S.players[s.i], u = jalanKe([['ikut', q.x, q.y]]); if (u && u.t[0] === 'ikut' && u.titik) return { ...u, ikut: s.i }; }
    if (!S.esc) return ikutKawan(jalanKe(barangRamai())); const c = core(S.escId); if (!c) return null;
    if (p === k && !p.carry) { const q = held(c) || inLake(c.x, c.y); if (!(S.final && dist(c.x, c.y, KUMPUL.x, TOP) < 3)) return jalanKe([q ? ['hud_player_purple', 54.5, 32] : ['star', c.x, c.y]]); }
    if (p === selam() && inLake(c.x, c.y)) return jalanKe([['star', c.x, c.y]]); return S.final ? jalanKe([['tuding', KUMPUL.x, TOP]]) : terakhir() && !p.carry ? diKumpul(p) ? null : jalanKe(ATAS) : p.y < TOP + 1 && !p.carry ? null : jalanKe(ATAS);
  }
  function rancang() {
    if (N) return rancangRamai();
    const p = me(); if (p === selam() && p.carry && p.carry.k === 'core') return jalanKe([['hud_player_pink', 55.5, 32]]);   // bawa teras ke tebing
    if (S.esc) { const c = core(S.escId); if (!c) return null; if (S.final && (held(c) || dist(c.x, c.y, KUMPUL.x, TOP) < 3)) return p === kuat() ? jalanKe([['tuding', KUMPUL.x, TOP]]) : { tukar: 0 }; if (p.carry === c) return jalanKe(ATAS); return p === kuat() || p === selam() && inLake(c.x, c.y) ? jalanKe([['star', c.x, c.y]]) : { tukar: inLake(c.x, c.y) ? 2 : 0 }; }
    if (p.carry && p.carry.k === 'ketul') return jalanKe(ATAS); if (S.cari > 0 && ketul()) return S.cur ? { tukar: 0 } : jalanKe([['terrain_grass_block', ketul().x, ketul().y]]);
    return jalanKe(barang());
  }
  // Watak lain diperlukan di sana. Kalau batu atau bata menghalangnya, Si Kuat buka jalan ke situ sendiri, kemudian memanggilnya
  function terhalang(l) {
    const i = l[0][3], j = cariJalan(S.players[i]), h = l.filter((t) => t[3] === i).map((t) => hujung(j, t[1], t[2])).reduce((a, b) => b.kos < a.kos ? b : a); if (h.kos >= PM) return false;
    for (const [x, y] of urutJalan(j, h.i)) for (const v of [y, y - 1]) { const c = tileAt(x, v); if (c === 'G') return false; if (c === 'X' || c === 'B') return true; }
    return false;
  }
  function jalanKe(l) { tutupX = []; try { return jalanKeDalam(l); } finally { tutupX = []; } }
  function jalanKeDalam(l) {
    const p = me(), w = S.cur; let j = null, akhirnya = null, ganti = -1;
    for (let n = 0; n < 5 && l && l.length; n++) {
      const saya = l.filter((t) => t[3] === undefined || t[3] === w); if (!saya.length) { const i = l[0][3]; if (w || ganti >= 0 || !terhalang(l)) return { t: akhirnya || l[0], tukar: i }; ganti = i; l = l.map((t) => [t[0], t[1], t[2], 0, t[4]]); continue; } j = j || cariJalan(p);
      const a = saya.map((t) => ({ t, h: hujung(j, t[1], t[2]) })).filter((q) => q.h.kos < PM).sort((u, v) => u.h.kos - v.h.kos), lama = a.find((q) => q.t[4] && q.t[4] === S.tuju), b = lama && a[0].h.kos * 1.5 + 6 > lama.h.kos ? lama : a[0];
      if (!b) { if (!S.lift.on && l[0][1] > 71 && l[0][4] !== 'lif') { l = PANEL.map(([x, y]) => ['saw', x, y, 3, 'lif']); continue; } const o = l.find((t) => t[3] !== undefined && t[3] !== w); return { t: l[0], tukar: o ? o[3] : [1, 0, 2, 3].find((i) => i !== w && hujung(cariJalan(S.players[i]), l[0][1], l[0][2]).kos < PM) }; }
      if (!akhirnya) { akhirnya = b.t; S.tuju = b.t[4]; }
      if (b.t[4] === 'suis' && dist(p.x, p.y, b.t[1], b.t[2]) < 0.9) return { t: b.t, panggil: !S.players.some((q) => q !== p && !q.lost && dist(q.x, q.y, p.x, p.y) < 4), titik: [] };
      const titik = urutJalan(j, b.h.i), k = titik.findIndex(([x, y]) => [y, y - 1].some((v) => 'BXG'.includes(tileAt(x, v)) || pagarSaya() && x === PAGAR.x && v >= PAGAR.y0 && v <= PAGAR.y1)); if (k < 0) return ganti >= 0 && b.t === akhirnya && dist(p.x, p.y, b.t[1], b.t[2]) < 3 ? { t: b.t, tukar: ganti } : { t: b.t, titik };
      const [x, y] = titik[k], v = 'BXG'.includes(tileAt(x, y)) || x === PAGAR.x ? y : y - 1, m = pembuka(x, v); if (!m) return { t: b.t, titik: titik.slice(0, k + 1), bata: tileAt(x, v) === 'B' && [x + 0.5, v + 1] }; l = m; if (tileAt(x, v) === 'G' && x !== PAGAR.x) { tutupX.push(...(m[0] && m[0][4] === 'suis' ? [84, 92] : [x - 2, x - 1, x, x + 1, x + 2])); j = cariJalan(p); }
    }
    return akhirnya ? { t: akhirnya } : null;
  }
  function rancangStep(dt) {   // dikira semula dua kali sesaat sahaja, elok bila berpijak; yang melompat tanpa henti pun dapat jalan baru
    S.rcT = (S.rcT || 0) - dt; if (S.khemah || S.won || S.over) { S.rc = null; return; } const p = me(); if (S.rcT > 0 && S.rcW === S.cur || !(p.ground || p.climb || p.cling || wet(p)) && S.rcW === S.cur && S.rcT > -0.7) return; S.rcT = 0.45; S.rcW = S.cur;
    if (!N && p === selam() && p.carry && p.carry.k === 'core' && p.ground && !wet(p) && p.x < 57) release(p, -2, -2);   // sampai di tebing: letak sendiri untuk Si Kuat
    const r = S.rc = rancang(), q = r && r.t && S.players[r.tukar]; if (q && !p.held && dist(p.x, p.y, r.t[1], r.t[2]) < 4 && dist(p.x, p.y, q.x, q.y) > 8) r.panggil = true;   // saya dah sampai, yang diperlukan masih jauh
    sangkutStep();
  }
  // Ada jalan tetapi tak makin dekat selama 20 saat, contohnya dalam lubang yang dibuat bom: butang menu berdenyut, dan di dalamnya ada Balik ke khemah
  function sangkutStep() {
    const r = S.rc, p = me(), id = r && r.titik && r.titik.length > 2 && !S.esc && !S.khemah ? S.cur + (r.t[4] || r.t[0]) : '', n = id ? r.titik.length : 0, q = S.sangkut; if (!id || !q || q.id !== id || n < q.n - 1 || dist(p.x, p.y, q.x, q.y) > 7) { S.sangkut = { id, n, x: p.x, y: p.y, t: S.t }; return; }
  }
  const tersangkut = () => !!(S.sangkut && S.sangkut.id && !S.esc && S.t - S.sangkut.t > 20);
  // Arah laluan yang sedang diikut. Garisnya hanya dilukis dalam peta; semasa bermain hanya gambar barang di tepi skrin menunjukkan arahnya
  function lukisJalan() {
    const r = S.rc, p = me(); if (!r || !r.titik || S.lawat || S.tari) return; const l = r.titik; let a = 0, m = 1e9; for (let i = 0; i < Math.min(l.length, 40); i++) { const d = dist(l[i][0] + 0.5, l[i][1] + 1, p.x, p.y); if (d < m) { m = d; a = i; } }
    r.depan = l[Math.min(l.length - 1, a + 14)];
  }

  // Lawatan kamera: dunia berhenti sekejap, kamera singgah di setiap tempat, kemudian balik. Tiada apa bergerak, jadi tiada apa yang rugi. Ketuk untuk langkau.
  let lawatan = true, ketukan = false; const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)');
  function lawat(l, o = {}) { if (!N && lawatan && l.length && !S.won && !S.over) { S.lawat = { l, i: 0, u: 0, t: 0, ...o }; ketukan = false; document.body.classList.add('lawat'); } }
  function lawatStep(dt) {
    const w = S.lawat, hw = VW / 2 / TS, hh = VH / 2 / TS; w.t += dt; w.u += dt; if (w.t > 0.4 && (hit.size || ketukan)) w.i = w.l.length; ketukan = false; hit.clear();
    while (w.i < w.l.length && w.u >= w.l[w.i].d) { w.u -= w.l[w.i].d; w.i++; } const q = w.l[w.i], k = kurangGerak.matches ? 1 : Math.min(1, dt * 13);
    if (q && q.x === undefined) return;   // berhenti di tempat, sekadar bergegar
    const [x, y] = q ? [clamp(q.x, hw, LW - hw), clamp(q.y - 1, hh - 6, LH - hh)] : camTuju(); S.cam.x += (x - S.cam.x) * k; S.cam.y += (y - S.cam.y) * k; if (!q && Math.abs(x - S.cam.x) + Math.abs(y - S.cam.y) < 0.7) S.lawat = null;
  }
  // Teras diangkat: lava yang mula naik, kemudian setiap rakan yang terkejut. Lava sebenar tak bergerak; yang naik hanya lukisannya.
  function lawatLava(ringkas) {
    const k = me(), y = S.lava, buka = (x) => [-1, 0, 1].every((i) => !solid(tileAt(x + i, Math.floor(y - 1.2)))) && !inLake(x, y - 1), l = [{ d: 0.25 }], n = S.final ? 0.3 : 0.4;
    let x = Math.floor(k.x); for (let i = 0; i < LW; i++) { const c = [x - i, x + i].find((q) => q > 2 && q < LW - 3 && buka(q)); if (c !== undefined) { x = c; break; } }
    l.push({ x: x + 0.5, y: y - 1.5, d: S.final ? 0.9 : 1.2, lava: true }); if (!ringkas) for (const p of S.players) if (p !== k && !p.lost && dist(p.x, p.y, k.x, k.y) > 4 && !l.some((q) => q.x && !q.lava && dist(q.x, q.y, p.x, p.y) < 4)) l.push({ x: p.x, y: p.y, d: n });
    if (S.final) l.push({ x: LIFT.x, y: 22, d: 0.7 });
    lawat(l, { kejut: true, naik: clamp(y - k.y - 6, 0, Math.max(3, y - 48.2)) });
  }
  const lavaLukis = () => { const w = S.lawat; if (!w || !w.kejut || w.i < 1) return 0; const e = w.i > 1 ? 1 : clamp(w.u / 0.95, 0, 1); return (1 - e) * 1.6 - e * w.naik; };
  function camTuju() {
    const p = me(), hw = VW / 2 / TS, hh = VH / 2 / TS, ty = p.y - (S.khemah ? 3.8 : 1.2) + clamp(p.vy * 0.12, 0, 2) + (S.esc || S.sentak ? (p.climb ? 2.6 : S.final ? 1 : 2.2) : 0) + (p.climb && aim()[1] > 0 ? 1.5 : 0);
    return [clamp(p.x + (S.look || 0), hw, LW - hw), clamp(ty, hh - 6, LH - hh)];
  }
  function camera(dt) {
    const p = me(); S.look = (S.look || 0) + (p.face * 2 * (Math.abs(p.vx) > 1 ? 1 : 0.5) - (S.look || 0)) * Math.min(1, dt * 1.8);
    const [x, y] = camTuju(), k = Math.min(1, dt * 6); S.cam.x += (x - S.cam.x) * k; S.cam.y += (y - S.cam.y) * k;
  }
  // Teras naik ke menara takal, lava surut, dan gurun hidup semula
  function winStep(dt) {
    S.won += dt; S.esc = false; S.lava = Math.min(DEEP, S.lava + dt * 11); S.rocks = [];
    const hh = VH / 2 / TS, k = Math.min(1, dt * 2.5); S.cam.x += (28 - S.cam.x) * k; S.cam.y += (TOP - hh * 0.62 - S.cam.y) * k;
    for (const p of S.players) { p.anim += dt; p.sq *= Math.pow(0.0005, dt); p.hitT = Math.max(0, p.hitT - dt); p.vy = Math.min(p.vy + GRAV * dt, 18); p.vx *= 0.9; if (p.held) { p.held = null; } if (p.ground && Math.random() < dt * 2) { p.vy = -9; p.sq = -0.2; } move(p, dt, 0.38, 1.35); }
    if (S.won < 6 && Math.random() < dt * 9) bits('star', 29.5 + rnd(-9, 9), rnd(6, 11), 2, 3, 4);
    if (S.won > 4) {   // sorakan selesai: khemah yang sama, dah hidup, dan pemain bebas berjalan
      S.won = 0; S.khemah = 'tamat'; S.lava = DEEP; S.foes = []; S.look = 0; document.body.classList.remove('menang'); document.body.classList.add('khemah'); hud(); papar(S.hasil, S.tamat); if (S.baharu) pesan('Cabaran penuh dibuka: 5 bintang dan bencana. Terjun untuk mula.', 10);
    }
  }
  const jam = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  // ---------- Lukis ----------
  let sheet = null, dim = null; const pale = {};
  function sheets() {
    // Tepi setiap sprite disalin 1 px keluar supaya jubin yang diskalakan tak bercampur dengan jirannya
    sheet = document.createElement('canvas'); sheet.width = atlas.naturalWidth + 2; sheet.height = atlas.naturalHeight + 2; const g = sheet.getContext('2d');
    for (const [x, y, w, h] of Object.values(A)) { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) g.drawImage(atlas, x, y, w, h, x + 1 + a, y + 1 + b, w, h); g.clearRect(x + 1, y + 1, w, h); g.drawImage(atlas, x, y, w, h, x + 1, y + 1, w, h); }
    dim = document.createElement('canvas'); dim.width = sheet.width; dim.height = sheet.height; const d = dim.getContext('2d'); d.drawImage(sheet, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(52,24,30,0.74)'; d.fillRect(0, 0, dim.width, dim.height);
    // Latar jauh dipudarkan ke warna langit: tanpa garis luar dan pucat bermakna jauh, bergaris luar bermakna boleh disentuh
    for (const [k, c] of [['sakit', 'rgba(226,150,112,'], ['sihat', 'rgba(170,220,250,']]) for (const [n, a] of [['jauh', 0.62], ['dekat', 0.36]]) { const q = document.createElement('canvas'); q.width = far.naturalWidth; q.height = far.naturalHeight; const h = q.getContext('2d'); h.drawImage(far, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = c + a + ')'; h.fillRect(0, 0, q.width, q.height); pale[k + n] = q; }
  }
  let ox = 0, oy = 0; const sx = (x) => ox + Math.round(x * TS), sy = (y) => oy + Math.round(y * TS), fr = (n, a, b) => (Math.floor(S.t * n) % 2 ? a : b);
  function spr(n, x, y, w, h, flip, src = sheet) {
    const r = A[n]; if (!r) return;
    if (flip) { ctx.save(); ctx.translate(Math.round(x + w), Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(src, r[0] + 1, r[1] + 1, r[2], r[3], 0, 0, Math.ceil(w), Math.ceil(h)); ctx.restore(); }
    else ctx.drawImage(src, r[0] + 1, r[1] + 1, r[2], r[3], Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
  const tspr = (n, x, y, s = sheet) => spr(n, sx(x), sy(y), TS, TS, false, s);
  // ---------- Animasi: paparan sahaja, tak menyentuh fizik, peraturan atau simpanan ----------
  const memo = new WeakMap(), ingat = (o) => { let g = memo.get(o); if (!g) memo.set(o, g = { t: S.t, x: o.x, y: o.y, jalan: 0, diam: S.t, miring: 0, a: 0 }); return g; };
  const ubah = (o, k, v) => { const g = ingat(o), q = g['_' + k]; if (!q) { g['_' + k] = { v, t: -99 }; return 99; } if (q.v !== v) { q.v = v; q.t = S.t; } return S.t < q.t ? 99 : S.t - q.t; };   // berapa saat sejak keadaan ini bertukar
  const lantun = (u, d = 0.28) => u > 0 && u < d ? Math.sin(u / d * Math.PI) : 0;
  function gerak(o) { const g = ingat(o), dt = clamp(S.t - g.t, 0, 0.1), dx = o.x - g.x, dy = o.y - g.y; g.t = S.t; g.x = o.x; g.y = o.y; g.dt = dt; if (Math.hypot(dx, dy) > 3) g.lahir = S.t; else { g.jalan += Math.abs(dx); if (dt) g.v = Math.abs(dx) / dt; if (dt) g.vy = dy / dt; g.dx = dx; } return g; }
  function putar(n, x, y, w, h, a, flip, mid, src) { ctx.save(); ctx.translate(sx(x), sy(y)); if (a) ctx.rotate(a); spr(n, -w / 2, mid === 'kepala' ? -h * 0.64 : mid ? -h / 2 : -h, w, h, flip, src); ctx.restore(); }   // paksi di tapak, atau di tengah
  const kenyal = (n, x, y, k, src) => k ? putar(n, x + 0.5, y + 1, TS * (1 + k * 0.2), TS * (1 - k * 0.24), 0, false, false, src) : tspr(n, x, y, src);
  function pintu(o, x, y0, y1, buka) {   // daun pintu berayun pada engselnya
    const e = clamp(ubah(o, 'buka', !!buka) / 0.32, 0, 1), k = buka ? 1 - e : e;
    if (k < 1) { tspr('door_open_top', x, y0); tspr('door_open', x, y1); } if (k > 0) { spr('door_closed_top', sx(x), sy(y0), TS * k, TS); spr('door_closed', sx(x), sy(y1), TS * k, TS); }
  }
  const tuas = (v) => { const u = ubah(v, 'on', !!v.on); kenyal(u < 0.1 ? 'lever' : v.on ? 'lever_right' : 'lever_left', v.x - 0.5, v.y - 1, lantun(u - 0.1 > 0 ? u - 0.1 : 9)); };
  const suis = (o, k, n, tekan, x, y) => kenyal(tekan ? n + '_pressed' : n, x, y, lantun(ubah(o, k, !!tekan), 0.24));
  let tanggaBila = {}, tanggaS = null;
  function tanggaTumbuh() {   // setiap anak tangga keluar satu demi satu
    const baru = tanggaS === S; tanggaS = S; tanggaBila = {};
    for (const l of S.ladders) { const g = ingat(l); g.c = g.c || {}; let n = 0; for (let y = l.y0; y <= l.y1; y++) { if (g.c[y] === undefined) g.c[y] = baru ? S.t + n++ * 0.045 : -99; tanggaBila[l.x + ',' + y] = g.c[y]; } }
  }
  // Satu bahan bagi setiap kawasan: pasir di gurun dan lombong, batu di tasik, Bilik Mesin dan Gua Purba.
  // Lantai keras dalam kawasan pasir ialah binaan bata kelabu: bata coklat boleh dibom, bata kelabu tak boleh.
  const binaan = (x, y) => y > 13 && y < 41 && x > 2 && (x < 51 || y < 27 && x < 66);
  function name(c, x, y) {
    if (c === '#' && binaan(x, y)) return 'bricks_grey';
    const b = c === '#' ? 'stone' : 'sand', u = !land(x, y - 1), d = !land(x, y + 1), l = !land(x - 1, y), r = !land(x + 1, y);
    if (u && d) return `terrain_${b}_${l && r ? 'block' : 'horizontal_' + (l ? 'left' : r ? 'right' : 'middle')}`;
    if (l && r) return `terrain_${b}_vertical_${u ? 'top' : d ? 'bottom' : 'middle'}`;
    return `terrain_${b}_block_` + (u ? (l ? 'top_left' : r ? 'top_right' : 'top') : d ? (l ? 'bottom_left' : r ? 'bottom_right' : 'bottom') : l ? 'left' : r ? 'right' : 'center');
  }
  // Latar luar: [sprite, x dunia, tapak y, skala, lapisan jauh?]
  const SKYLINE = [['pyramid', 8, 13.6, 1, 1], ['pyramidMayan', 27, 13.4, 0.9, 1], ['pyramid', 21, 13.6, 0.62, 1], ['pyramid', 40, 13.6, 0.85, 1], ['pyramidMayan', 50, 13.4, 0.8, 1], ['pyramid', 61, 13.6, 1, 1], ['pyramidMayan', 72, 13.4, 0.85, 1]];
  const PLANTS = [['cactus3', 36.5, 13], ['treeDead', 16, 13.1], ['treeDead', 41, 12.4], ['cactus1', 12, 13], ['cactus2', 51, 11.2], ['treeDead', 63, 13.1], ['treeDead', 5.5, 10.2], ['cactus1', 57, 13], ['cactus3', 69.5, 13], ['treeDead', 78, 13.1], ['cactus1', 85, 13], ['cactus2', 92, 13]];
  const GREEN = ['bush1', 'treePalm', 'treePalm', 'treePalm', 'cactus1', 'treePalm', 'treePalm', 'bush1', 'treePalm', 'treePalm', 'bush1', 'treePalm'];
  function fspr(src, n, cx, base, k) { const r = F[n], s = TS / 128 * k; ctx.drawImage(src, r[0], r[1], r[2], r[3], Math.round(cx - r[2] * s / 2), Math.round(base - r[3] * s), Math.ceil(r[2] * s), Math.ceil(r[3] * s)); }
  function goyang(x, y, a, f) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); f(); ctx.restore(); }
  function sky(cx, cy, heal) {
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, sy(TOP + 1))), mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * heal)).join()})`;
    g.addColorStop(0, mix([160, 92, 98], [126, 200, 245])); g.addColorStop(0.55, mix([226, 150, 112], [176, 224, 250])); g.addColorStop(1, mix([250, 196, 138], [226, 244, 252]));
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    if (cy > TOP + VH / TS / 2 + 2) return;
    const px = (x, p) => VW / 2 + (x - 28 - (cx - 28) * p) * TS, py = (y, p) => oy + y * TS + (cy - 8) * TS * (1 - p) * 0.25 - TS * 1.2 * (1 - p);
    for (const [k, a] of [['sakit', 1 - heal], ['sihat', heal]]) if (a > 0.01) {
      ctx.globalAlpha = a; const J = pale[k + 'jauh'], N = pale[k + 'dekat'];
      fspr(N, 'sun', px(38, 0.05), py(5.4, 0.1), 1);
      ['cloud4', 'cloud1', 'cloud8', 'cloud3'].forEach((n, i) => fspr(J, n, px(((i * 17 + S.t * (0.12 + i * 0.03)) % 70) - 8, 0.15), py(4.2 + (i % 3) * 1.4, 0.15), 0.8));
      for (const [n, x, y, z] of SKYLINE) fspr(J, n, px(x, 0.35), py(y, 0.35), z);
      ctx.globalAlpha = 1;
    }
    for (const [i, [n, x, y]] of PLANTS.entries()) { const grow = clamp((S.heal - 0.06 - i * 0.07) / 0.08, 0, 1); const an = (n) => Math.sin(S.t * 1.3 + i * 1.7) * (n.startsWith('cactus') ? 0.006 : 0.02); if (grow < 1) { ctx.globalAlpha = 1 - grow; goyang(sx(x), sy(y + 0.15), an(n), () => fspr(pale.sakitdekat, n, 0, 0, 1)); } if (grow > 0) { ctx.globalAlpha = 1; goyang(sx(x), sy(y + 0.15), an(GREEN[i]), () => fspr(pale.sihatdekat, GREEN[i], 0, 0, grow)); } ctx.globalAlpha = 1; }
  }
  // Kerangka lombong di belakang: tiang dan palang kayu setiap beberapa petak, supaya gua nampak pernah digali orang
  const FRAMES = [[9, 14, 19, 22], [20, 25, 19, 22], [33, 38, 20, 22], [7, 12, 28, 31], [16, 20, 29, 31], [25, 31, 28, 31], [38, 43, 28, 31], [12, 18, 36, 39], [27, 32, 35, 39], [53, 58, 19, 22], [61, 66, 18, 22], [17, 22, 46, 48], [32, 37, 46, 48], [78, 82, 17, 21], [94, 99, 17, 21], [83, 88, 27, 31], [92, 97, 27, 31]];
  function mineBack(x0, x1, y0, y1) {
    ctx.fillStyle = '#3a1f26'; ctx.fillRect(0, sy(TOP), VW, Math.max(0, VH - sy(TOP)));
    ctx.globalAlpha = 0.5; for (let y = Math.max(TOP, y0); y <= y1; y++) for (let x = x0; x <= x1; x++) if (!land(x, y)) tspr('terrain_sand_block_center', x, y, dim); ctx.globalAlpha = 1;
    for (let x = 46; x < 50; x++) for (const y of [11, 12]) if (solid(tileAt(x, 10)) && !land(x, y)) tspr('terrain_sand_block_center', x, y, dim);   // poket dalam bukit, supaya langit tak nampak tembus
    for (const [a, b, t, d] of FRAMES) { for (const x of [a, b]) for (let y = t; y <= d; y++) if (!land(x, y)) tspr('rope', x, y, dim); for (let x = a; x <= b; x++) if (!land(x, t)) tspr('bridge', x, t, dim); }
  }
  function cangkuk(k = 1) {   // cangkuk besi di hujung rantai, dilukis dari titik gantungnya. Warna sama dengan rantai
    for (const [w, c] of [[0.23, '#363642'], [0.12, '#bac3cb']]) { ctx.lineWidth = TS * w * k; ctx.strokeStyle = c; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, TS * 0.3 * k); ctx.arc(0, TS * 0.52 * k, TS * 0.22 * k, -Math.PI / 2, Math.PI * 0.95); ctx.stroke(); }
  }
  const GANTUNG = [[26.8, 9.3], [32.2, 9.3], [28.1, 8.9], [30.9, 8.9], [29.5, 8.9]];   // hujung rantai bagi setiap teras yang selamat
  function bintangGantung(x, h, a, ada, z = 1) {   // rantai, cangkuk dan bintang berayun bersama dari palang
    ctx.save(); ctx.translate(sx(x), sy(8.1)); ctx.rotate(a); ctx.save(); ctx.beginPath(); ctx.rect(-TS, 0, TS * 2, TS * 9); ctx.clip(); for (let y = h - 9.1; y > -1; y--) spr('chain', -TS / 2, y * TS, TS, TS); ctx.restore(); ctx.translate(0, (h - 8.1) * TS - TS * 0.06);
    if (ada) { const q = TS * 1.25 * z; spr('star', -q / 2, TS * 1.03 - q / 2, q, q); } cangkuk(); ctx.restore();
  }
  function headframe() {   // menara takal: mercu tanda, dan tempat teras dihantar
    const busy = S.hookT < 3, lift = busy ? clamp((S.hookT - 0.3) / 1.6, 0, 1) : 0, done = busy ? S.bank - 1 : S.bank, baru = S.bank - 1, pindah = busy && baru < 4 ? clamp((S.hookT - 2.1) / 0.8, 0, 1) : 0;
    for (const x of [25, 33]) for (let y = 8; y < TOP; y++) tspr('rope', x, y);
    for (let k = 0; k < Math.min(4, busy ? baru + 1 : done); k++) { const [x, h] = GANTUNG[k], d = S.t * 3 + k * 1.3, ada = k < done; if (ada) glow(x, h + 0.97, 1.8 + Math.sin(d) * 0.2, '255,226,120', 0.6); bintangGantung(x, h, Math.sin(S.t * 1.6 + k) * 0.05, ada, 1 + Math.sin(d) * 0.06); }   // teras selamat bersinar, tergantung di menara
    for (let x = 25; x <= 33; x++) tspr('bridge_logs', x, 7.6);
    const akhir = !busy && done > 4, h = busy ? 11.8 - lift * 2.9 : akhir ? 8.9 : 11.3, ada = busy && !pindah || akhir; if (ada) glow(29.5, h + 0.97, busy ? 3.4 : 2.2, '255,226,120', 0.75);
    bintangGantung(29.5, h, busy ? Math.sin(S.hookT * 7) * 0.05 * (1 - lift) : Math.sin(S.t * 1.3) * 0.02, ada);
    if (pindah) { const [x, y] = GANTUNG[baru], u = pindah * pindah * (3 - 2 * pindah), bx = 29.5 + (x - 29.5) * u, by = 9.87 + (y + 0.97 - 9.87) * u + Math.sin(u * Math.PI) * 0.7; glow(bx, by, 3, '255,226,120', 0.75); putar('star', bx, by, TS * 1.25, TS * 1.25, u * Math.PI * 2, false, true); }   // dari cangkuk utama ke cangkuknya sendiri
    ctx.save(); ctx.translate(sx(29.5), sy(7.4)); ctx.rotate(busy ? S.hookT * 5 : 0); spr('saw', -TS / 2, -TS / 2, TS, TS); ctx.restore();
    tspr(S.bank ? fr(4, 'flag_green_a', 'flag_green_b') : 'flag_off', 25, 6.6);
  }
  function glow(x, y, r, c, a) { const X = sx(x), Y = sy(y), R = r * TS; if (X < -R || X > VW + R || Y < -R || Y > VH + R) return; const g = ctx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); }
  // Khemah: dua rumah di atas lombong. Rumah ialah latar seperti pokok, jadi pemain lalu di depannya. Tingkap menyala bagi setiap kawan yang selamat.
  const KAMPUNG = [['houseAlt1', 11, 1.6], ['houseAlt2', 16.6, 1.36]], PINTU = { lencana: 10.1, bengkel: 17.05 };
  const KACA = [['k1', 0, 80, 330, () => !S.players[0].lost], ['k2', 0, 143, 330, () => !S.players[1].lost], ['k3', 1, 97, 308, () => !S.players[2].lost], ['k4', 1, 179, 308, () => !S.players[3].lost], ['k5', 1, 269, 307, () => true], ['k6', 1, 158, 173, () => S.bank >= S.nc]];
  function kampung(x0, x1) {
    if (x1 < 7 || x0 > 20) return; for (const [n, x, k] of KAMPUNG) fspr(far, n, sx(x), sy(TOP + 0.1), k);
    for (const [n, i, a, b, on] of KACA) if (on()) {
      const [h, x, k] = KAMPUNG[i], r = F[h], q = F[n], s = TS / 128 * k, X = Math.round(sx(x) - r[2] * s / 2) + a * s, Y = Math.round(sy(TOP + 0.1) - r[3] * s) + b * s;
      ctx.drawImage(far, q[0], q[1], q[2], q[3], X, Y, q[2] * s, q[3] * s); glow((X + q[2] * s / 2 - ox) / TS, (Y + q[3] * s / 2 - oy) / TS, 0.9, '255,214,110', 0.35);
    }
  }
  const DECOR = [['fence', 21, 12], ['fence_broken', 22, 12], ['sign_right', 24, 12], ['bush', 11, 12], ['cactus', 47, 9], ['fence_broken', 43, 10], ['rock', 23, 22], ['rock', 43, 22], ['rock', 8, 31], ['fence_broken', 13, 31], ['mushroom_brown', 27, 39], ['mushroom_red', 17, 39], ['rock', 38, 39], ['mushroom_brown', 45, 38], ['sign_left', 30, 39], ['rock', 6, 18], ['mushroom_red', 19, 16], ['fence', 81, 12], ['fence_broken', 82, 12], ['rock', 88, 12], ['sign_right', 97, 12], ['weight', 90, 31]];
  // Gear besar di dinding belakang: berpusing hanya bila Bilik Mesin ada kuasa
  const GEARS = [[88.5, 18.4, 2.6, 1], [86.4, 19.6, 1.5, -1.7], [90.6, 19.6, 1.5, -1.7], [94, 28.6, 2.4, 1], [91.9, 29.9, 1.4, -1.7], [80.5, 18.6, 2, 1]];
  function gears() {
    const j = S.kerja, r = j.on === 'litar' ? j.r : 0;   // tiga gear pertama menyala satu demi satu bila litar siap
    for (const [i, [x, y, z, v]] of GEARS.entries()) { const on = i < r; if (on) glow(x, y, z * 0.9, '255,226,120', 0.45); ctx.save(); ctx.translate(sx(x), sy(y)); ctx.rotate((on ? S.t * 1.6 : S.spin) * v); const w = TS * z; spr('saw', -w / 2, -w / 2, w, w, false, on ? sheet : dim); ctx.restore(); }
  }
  function machinery() {
    const l = S.lift, on = l.on;
    for (const d of S.doors) { if (d.w > 1) { if (!d.open) for (let i = 0; i < d.w; i++) tspr('block_strong_danger', d.x + i, d.y0); continue; } pintu(d, d.x, d.y0, d.y1, d.open); }
    for (const v of S.levers) { if (!v.on) glow(v.x, v.y - 0.5, 1.2, '255,226,120', 0.35); tuas(v); }
    for (const p of S.plates) suis(p, 'suis', 'switch_red', p.on || S.doors[2].open, p.x - 0.5, p.y - 1);
    for (let y = S.doors[4].open ? 9.6 : 14; y < l.y; y++) for (const x of [101, 103]) tspr('chain', x, Math.min(y, l.y - 1), dim);
    for (let i = 0; i < 3; i++) tspr('bridge_logs', 101 + i, l.y);
    for (const [x, y] of PANEL) { tspr('window', x - 0.5, y - 1.9); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(sx(x + (k - 1) * 0.5), sy(y - 2.2 + (k === 1 ? -0.25 : 0))); ctx.rotate(on ? S.spin * 4 * (k % 2 ? 1 : -1) : 0); const z = TS * 0.55; spr('saw', -z / 2, -z / 2, z, z, false, k < l.gear ? sheet : dim); ctx.restore(); } if (!on && !juru().lost) glow(x, y - 1.4, 1.6, '120,255,170', 0.3 + Math.sin(S.t * 5) * 0.1); }
    for (const x of [100, 104]) for (let y = 9; y < TOP; y++) tspr('rope', x, y); for (let x = 100; x <= 104; x++) tspr('bridge_logs', x, 8.6);
  }
  function drawP(p, on) {
    if (p.hitT > 0 && Math.floor(p.hitT * 14) % 2) return; const c = `character_${p.role.col}_`;
    if (p.cling && on && Math.random() < 0.12) S.fx.push({ n: 'brick_brown', x: p.x + p.face * 0.4, y: p.y - 0.5, vx: -p.face * rnd(0.3, 1.2), vy: -1, t: 0.4, r: 0.16, s: 4, a: 0 });
    const g = gerak(p), i = S.players.indexOf(p), t = S.t + i * 2.3, v = Math.abs(p.vx), air = !p.ground && !p.lift && !p.lost, aksi = p.aksi ? S.t - p.aksi.t : 9, n = p.aksi && p.aksi.n, giliran = t % 6.5;
    let f = 'idle', r = 0, kx = 1, ky = 1, up = 0, mid = false, terus = false; if (v > 0.6 || air || aksi < 0.5) g.diam = S.t;
    const kaki = (d) => ['walk_a', 'idle', 'walk_b', 'idle'][Math.floor(g.jalan / d) % 4];
    if (S.lawat && S.lawat.kejut && !on) { f = 'hit'; up = Math.abs(Math.sin(S.lawat.t * 13 + i)) * 0.35; }   // rakan terkejut melihat lava
    else if (p.climb || p.cling) { const u = p.y * 1.15; f = Math.floor(u) % 2 ? 'climb_a' : 'climb_b'; r = Math.sin(u * Math.PI) * 0.08 + (p.cling ? p.face * 0.1 : 0); ky = 1 + Math.abs(Math.sin(u * Math.PI)) * 0.06; kx = 2 - ky; }   // tegak menghadap tangga atau dinding, satu langkah bagi setiap anak tangga, tangan berselang
    else if (p.hitT > 0.9) { f = 'hit'; r = clamp(p.vx * 0.05, -0.35, 0.35); }
    else if (S.won) f = p.ground ? 'front' : 'jump';
    else if (p.held) { f = 'front'; r = Math.sin(S.t * 9) * 0.09; }
    else if (p.role.id === 'selam' && wet(p) && !p.lost) {   // berenang: badan condong ke arah gerakan dan kaki menendang
      const w = Math.hypot(p.vx, p.vy), pecut = p.dash > 0; mid = true;
      if (w > 1.2) { f = Math.floor(S.t * (pecut ? 16 : 7)) % 2 ? 'walk_a' : 'walk_b'; r = clamp(Math.atan2(p.vx, -p.vy) * 0.8, -2.3, 2.3); if (pecut) { kx = 0.86; ky = 1.16; } } else { f = Math.floor(S.t * 2) % 2 ? 'jump' : 'idle'; r = Math.sin(S.t * 1.7) * 0.09; up = Math.sin(S.t * 2.2) * 0.06; }
    } else if (p.fly > 0 && air) { f = 'jump'; mid = terus = true; r = p.face * (1 - clamp(p.fly / 0.9, 0, 1)) * Math.PI * 2; }   // rakan yang dibaling berguling
    else if (air) { f = p.vy > 7 ? (Math.floor(S.t * 11) % 2 ? 'walk_a' : 'walk_b') : 'jump'; r = clamp(p.vx * 0.016, -0.14, 0.14); }
    else if (p.lost) { f = 'front'; up = giliran < 1.9 ? Math.abs(Math.sin(giliran * Math.PI / 0.38)) * 0.28 : 0; }
    else if (n === 'Tumbuk' && aksi < 0.24) { f = 'walk_a'; r = p.face * 0.24; }
    else if (n === 'Baling' && aksi < 0.22) { f = 'jump'; r = p.face * 0.16; }
    else if (n === 'Terkunci' && aksi < 0.4) { f = 'front'; r = Math.sin(aksi * 40) * 0.1; }
    else if (n && n !== 'Pecut' && n !== 'Tumbuk' && n !== 'Baling' && n !== 'Terkunci' && aksi < 0.24 && v < 3 || p.sq > 0.1 || on && v < 1 && aim()[1] > 0.5) f = 'duck';
    else if (v > 0.6) { const j = Math.sign(p.vx) !== p.face; f = j ? 'idle' : kaki(0.34); r = j ? p.face * -0.16 : p.vx * 0.013; ky = 1 + Math.abs(Math.sin(g.jalan / 0.68 * Math.PI)) * 0.035; }   // empat langkah, ikut jarak sebenar; berpatah balik nampak brek
    else { const h = Math.sin(t * 2.7) * 0.018; ky = 1 + h; kx = 1 - h; if (S.t - g.diam > 2.2 && giliran < 1.7) f = 'front'; }
    if (S.tari && p.ground && !p.lost && !p.carry && !p.climb && !mid) { const b = Math.floor((S.t - S.tari) * 3) + i; f = TAPAK_TARI[b % 4]; r = 0; up = b % 4 === 2 ? 0.35 : 0; }
    if (p.carry && p.carry.k === 'core' && !air && !p.climb && !mid) r -= p.face * 0.07;
    g.miring = terus ? 0 : g.miring + (r - g.miring) * Math.min(1, g.dt * 16); if (on) { const k = lantun(ubah(S.players, 'cur', S.cur), 0.26); kx += k * 0.1; ky += k * 0.13; }
    if (g.lahir !== undefined && S.t - g.lahir < 0.28) { const k = 0.25 + (S.t - g.lahir) / 0.28 * 0.75; kx *= k; ky *= k; }
    const sq = f === 'duck' ? p.sq * 0.45 : p.sq, w = TS * 2 * (1 + sq) * kx, h = TS * 2 * (1 - sq) * ky;
    putar(c + f, p.x + (n === 'Tumbuk' && aksi < 0.24 ? p.face * 0.3 : 0), p.y - up - (mid ? 0.72 : 0), w, h, terus ? r : g.miring, p.face < 0, mid && 'kepala');
  }
  function kunciLukis() {
    for (const g of S.gerbang) {
      const kelip = g.sx && g.open && g.t > 0 && g.t < 2.5 && Math.floor(g.t * 6) % 2; if (kelip) { tspr('door_closed_top', g.x, g.y0); tspr('door_closed', g.x, g.y1); } else pintu(g, g.x, g.y0, g.y1, g.open);
      if (g.sx) suis(g, 'suis', 'switch_yellow', g.t > 0, g.sx - 0.5, g.sy - 1);
    }
    for (const k of S.kunci) {
      const j = jenis(k), c = j.cara;
      if (c === 'urut') { for (const [i, [, w, x, y]] of WARNA.entries()) suis(k, 'w' + i, `switch_${w}`, k.ada || !k.sorok || k.pijak === i || k.urut.indexOf(i) < k.n, x - 0.5, y - 1); if (k.sorok) k.urut.forEach((q, i) => { tspr(`block_${WARNA[q][1]}`, 79 + i, 16, i < k.n ? dim : sheet); }); }
      if (c === 'rosak') { if (k.sorok && !k.ada) { glow(k.x, k.y - 0.5, 1.4, '255,120,80', 0.3 + Math.sin(S.t * 7) * 0.15); if (Math.random() < 0.06) S.fx.push({ n: 'brick_grey', x: k.x, y: k.y - 1, vx: rnd(-0.6, 0.6), vy: -3, t: 0.5, r: 0.25, s: 2, a: 0 }); } tspr(k.sorok && !k.ada ? 'block_strong_exclamation' : 'block_strong_exclamation_active', j.di[k.k][0] - 0.5, j.di[k.k][1] - 1); }
      if (c === 'suis') { suis(k, 'suis', `switch_${j.spr}`, k.ada || k.t > 0 && !(k.t < 2.5 && Math.floor(k.t * 6) % 2), k.x - 0.5, k.y - 1); if (!k.ada && k.t > 0) glow(k.x, k.y - 0.4, 1.6, '255,240,190', 0.6); }
      const u = ubah(k, 'ada', !!k.ada); if (k.ada && u < 0.6 && c !== 'suis') { const z = TS * (1 + lantun(u, 0.6) * 0.5); ctx.globalAlpha = clamp((0.6 - u) * 4, 0, 1); putar(`key_${j.spr}`, k.x, k.y - 1 - u * 2.6, z, z, Math.sin(u * 14) * 0.25, false, true); ctx.globalAlpha = 1; }   // kunci melompat naik bila diambil
      if (k.ada || k.sorok) continue; const y = k.y - 1.1 + (k.lepas === false ? 0 : Math.sin(S.t * 3 + k.x) * 0.08); glow(k.x, y + 0.5, 1.7, '255,240,190', 0.5); tspr(`key_${j.spr}`, k.x - 0.5, y);
    }
    for (const a of Object.keys(MANGGA)) { const c = core(a); if (c && !c.up) for (const k of S.kunci) { if (k.a !== a) continue; const buka = k.ada || k.t > 0, u = ubah(k, 'mangga', !!buka); if (buka && u > 0.4) continue; const z = TS * 0.56 * (buka ? 1 + u * 2.2 : 1), i = Object.keys(MANGGA[a]).indexOf(k.id); ctx.globalAlpha = buka ? clamp(1 - u / 0.4, 0, 1) : 1; spr(`lock_${jenis(k).spr}`, sx(c.home.x + (i - 1) * 0.6) - z / 2, sy(c.home.y + 0.5) - z / 2, z, z); ctx.globalAlpha = 1; } }
    const g = S.pagar; pintu(g, PAGAR.x, PAGAR.y0, PAGAR.y1, g.open); suis(g, 'suis', 'switch_green', g.on || g.kekal, PAGAR.px - 0.5, PAGAR.py - 1);
  }
  // Petunjuk bergambar, dilukis pada tanah atau dinding itu sendiri
  const CEROBONG = [[16, 28, 15.6], [39, 28, 38.6]], BATA_SELAM = (x, y) => (x === 49 || x === 50) && y > 28 && y < 32;
  const muka = (i, x, y, k = 0.7) => spr(`hud_player_${S.players[i].role.col}`, sx(x) - TS * k / 2, sy(y) - TS * k / 2, TS * k, TS * k);
  const panah = (x, y, a, k = 0.8) => putar('sign_right', x, y, TS * k, TS * k, a, false, true);
  function petunjukLukis(x0, x1, y0, y1) {
    const p = me(), j = S.kerja, d = Math.sin(S.t * 5);
    for (const [x, y, kx] of CEROBONG) if (S.kunci.some((k) => k.a === 'C' && k.id === 'kuning' && !k.ada && Math.abs(k.x - kx) < 1) || j.on === 'haiwan' && kx > 30 && j.h[3].p < 0 && !j.h[3].ok || j.on === 'mesin' && kx < 30 && !j.m[1]) if (tileAt(x, y) === 's' && tileAt(x, y - 1) === 's') { glow(x + 0.5, y + 0.5, 1.2, '255,226,120', 0.4 + d * 0.12); muka(1, x + 0.5, y + 0.5); panah(x + 0.5, y - 0.5 - Math.max(0, d) * 0.12, -Math.PI / 2); }
    if (tileAt(44, 24) === 's') panah(44.5, 24.5 + Math.max(0, d) * 0.1, Math.PI / 2, 0.7);   // jambatan ini boleh dituruni
    if (selam().lost && tileAt(50, 30) === 'B') { const u = S.t % 2.6, k = clamp(Math.min(u, 1.5 - u) * 5, 0, 1); if (k > 0) { glow(50, 30.5, 1.4, '200,170,255', 0.5 * k); ctx.globalAlpha = k; muka(2, 50 + Math.sin(S.t * 30) * 0.03, 30.5, 0.95); ctx.globalAlpha = 1; } }
    if (juru().lost && !S.levers[0].on) muka(3, S.levers[0].x, S.levers[0].y - 1.6 + d * 0.06);
    if (!juru().lost && !S.lift.on && p !== juru()) for (const [x, y] of PANEL) muka(3, x, y - 3.2 + d * 0.06);
    if (j.on === 'bendera' && j.main && j.main.siap) for (const [, x] of TIANG) glow(x, TOP - 0.4, 1.3, '255,240,190', 0.45 + d * 0.2);
    const w = S.lawat, q = w && !w.kejut && w.l[w.i]; if (q) { glow(q.x, q.y - 0.6, 2 + d * 0.2, '255,226,120', 0.7); if (j.on === 'benih' && j.b.some((b) => !b.ada && Math.abs(b.x - q.x) < 0.1)) kenyal('grass', q.x - 0.5, q.y - 1, d * 0.3); }
  }
  function kumpulLukis() {   // bendera, dan muka setiap orang yang perlu ada: malap sehingga dia sampai
    if (!terakhir() || S.won) return; const l = perlu(); glow(KUMPUL.x, TOP - 1, 3.2 + Math.sin(S.t * 4) * 0.2, '150,255,150', 0.45); tspr(fr(4, 'flag_green_a', 'flag_green_b'), KUMPUL.x - 0.5, TOP - 1);
    l.forEach((i, n) => { const ada = diKumpul(S.players[i]), x = KUMPUL.x + (n - (l.length - 1) / 2) * 1.15, y = TOP - 3 + (ada ? 0 : Math.sin(S.t * 5 + n) * 0.08); if (ada) glow(x, y, 1.1, '255,226,120', 0.7); ctx.globalAlpha = ada ? 1 : 0.4; muka(i, x, y, 1); ctx.globalAlpha = 1; });
  }
  const TUAS_LUKIS = TUAS.map(() => ({}));
  function kerjaLukis() {
    const j = S.kerja, nyala = j.siap > 0, z = TS * 1.7;
    tspr('block_strong_empty', SUAR.x - 0.5, SUAR.y - 1); spr(nyala ? fr(6, 'torch_on_a', 'torch_on_b') : 'torch_off', sx(SUAR.x) - z / 2, sy(SUAR.y - 0.95) - z, z, z); if (nyala) glow(SUAR.x, SUAR.y - 2, 4, '255,190,90', 0.5);
    if (j.on === 'api') { for (const t of oborKerja()) if (!t.lit) glow(t.x, t.y - 0.6, 1.2, '255,190,90', 0.22 + Math.sin(S.t * 5) * 0.08); if (oborKerja().every((t) => t.lit)) glow(SUAR.x, SUAR.y - 1.8, 2.4, '255,226,120', 0.5); }
    for (const h of j.h || []) if ((h.ok || j.on === 'haiwan') && !tenggelam(h.y)) haiwanLukis(h);
    if (j.tanam) TANAM.forEach((x, i) => { const t = j.tanam[i]; if (t) { const g = dahSiap('benih') ? 1 : clamp((S.t - t) / 0.8, 0.1, 1); goyang(sx(x), sy(TOP + 0.1), Math.sin(S.t * 1.4 + x) * 0.022, () => fspr(far, 'treePalm', 0, 0, g * 0.9 * (1 + lantun(S.t - t - 0.6, 0.4) * 0.08))); } else { tspr('grass', x - 0.5, TOP - 1); if (j.b.some((b) => b.ada)) glow(x, TOP - 0.4, 1.3, '150,255,150', 0.35 + Math.sin(S.t * 5) * 0.1); } });
    TIANG.forEach(([w, x], i) => {   // tiang kekal di gurun; bendera berkibar selepas isyarat dihantar
      const siap = dahSiap('bendera'), on = j.on === 'bendera', m = j.main, k = on && m && !m.siap && m.t >= 0 && m.t % 0.85 < 0.62 ? j.u[Math.floor(m.t / 0.85)] : on && j.naik ? j.naik[0] : -1, naik = siap || k === i, z = TS * 1.7;
      if (k === i) glow(x, TOP - 1.2, 2.4, '255,240,190', 0.6); spr(naik ? fr(6, `flag_${w}_a`, `flag_${w}_b`) : 'flag_off', sx(x) - z * 0.16, sy(TOP) - z, z, z); if (!siap && !naik) spr(`switch_${w}`, sx(x) - TS * 0.5, sy(TOP - 1), TS, TS);
      else if (!siap) spr(`switch_${w}_pressed`, sx(x) - TS * 0.5, sy(TOP - 1), TS, TS);
    });
    if (j.batu && !tenggelam(40)) RUMAH.forEach(([x, y], i) => { if (j.batu[i]) { const k = Math.max(0, Math.sin(S.t * 2.2 + i * 1.7)) * 0.06; putar(Math.sin(S.t * 0.9 + i * 2) > 0.93 ? 'block_rest' : 'block_idle', x, y, TS * (1 - k * 0.5), TS * (1 + k)); } else glow(x, y - 0.4, 1.1, '150,255,150', 0.4 + Math.sin(S.t * 4) * 0.1); });
    if (j.on === 'hujan') for (const b of j.jatuh) {
      if (b.batu) { glow(b.x, TOP - 0.1, 1.3, '255,70,50', 0.75); putar('rock', b.x + (b.w > 0 ? Math.sin(S.t * 50) * 0.05 : 0), b.y - 0.5, TS, TS, b.w > 0 ? 0 : b.y * 0.9, false, true); }
      else if (b.t < 1.6 || Math.floor(b.t * 9) % 2) { glow(b.x, b.y - 0.45, 1.5, '255,226,120', 0.6); spr(fr(5, 'coin_gold', 'coin_gold_side'), sx(b.x) - TS * 0.55, sy(b.y - 1), TS * 1.1, TS * 1.1); }
    }
    if (j.on === 'litar' || dahSiap('litar')) TUAS.forEach(([x, y], i) => { const on = j.on !== 'litar' || j.l[i]; tspr('window', x - 0.5, y - 2.6); if (on) { glow(x, y - 2, 1.1, '255,226,120', 0.95); spr(fr(6, 'torch_on_a', 'torch_on_b'), sx(x) - TS * 0.4, sy(y - 2.48), TS * 0.8, TS * 0.8); } kenyal(on ? 'lever_right' : 'lever_left', x - 0.5, y - 1, lantun(ubah(TUAS_LUKIS[i], 'on', on), 0.24)); });
    if (j.on === 'mesin') STESEN.forEach(([x, y], i) => { const c = S.players[i].role.col, on = j.m[i]; glow(x, y - 0.5, 1.7, '140,210,255', on ? 0.7 : 0.35 + Math.sin(S.t * 5) * 0.1); suis(STESEN[i], 'suis', 'switch_blue', on, x - 0.5, y - 1); if (!on) spr(`hud_player_${c}`, sx(x) - TS * 0.35, sy(y - 2.1 + Math.sin(S.t * 3) * 0.08), TS * 0.7, TS * 0.7); });
  }
  function haiwanLukis(h) {   // tidur semasa menunggu, melompat atau merangkak bila bergerak
    const a = HAIWAN[h.i], g = gerak(h), lari = ubah(h, 'p', h.p), jalan = g.v > 0.35, katak = a[0] === 'frog', naik = katak && jalan ? Math.abs(Math.sin(g.jalan * 1.9)) : 0, nafas = Math.sin(S.t * 2.4 + h.i) * 0.03;
    let n = jalan ? Math.floor(g.jalan * 3.2) % 2 ? a[2] : a[1] : h.p < 0 && !h.ok ? a[1].replace(/_(walk_a|move_a|idle)$/, '_rest') : a[1]; if (katak && jalan) n = naik > 0.3 ? 'frog_jump' : 'frog_idle'; if (a[0] === 'ladybug' && Math.abs(g.vy || 0) > 2.5) n = 'ladybug_fly'; if (a[0] === 'snail' && h.p < 0 && !h.ok && lari < 2) n = 'snail_shell';
    if (h.p < 0 && !h.ok) glow(h.x, h.y - 0.5, 1.6, '255,240,190', 0.5); const k = lantun(lari, 0.35), z = TS * 0.9; putar(n, h.x, h.y - naik * 0.45 - (h.salam && S.t - h.salam < 1.4 && S.t >= h.salam ? Math.abs(Math.sin((S.t - h.salam) * 9)) * 0.6 : 0), z * (1 - nafas - k * 0.12), z * (1 + nafas + k * 0.25), 0, h.d > 0);
  }
  function kerjaAtas() {   // api di atas kepala, dan lampu radar
    const j = S.kerja; if (j.on === 'api' && j.api >= 0) { const q = S.players[j.api], f = clamp(j.t / API, 0, 1), z = TS * (0.75 + f * 0.45); if (!(j.t < 3 && Math.floor(j.t * 8) % 2)) { glow(q.x, q.y - 2, 1.4 + f * 2, '255,170,70', 0.6); spr(fr(8, 'torch_on_a', 'torch_on_b'), sx(q.x) - z / 2, sy(q.y - 1.5) - z, z, z); } }
    if (j.on === 'benih') { const k = isyarat(), p = me(); if (k) { glow(p.x, p.y - 0.7, 1 + k * 0.5, '150,255,150', j.nyala > 0 ? 0.55 : 0.12); for (let i = 0; i < 4; i++) { const z = TS * 0.46; spr('gem_green', sx(p.x + (i - 1.5) * 0.44) - z / 2, sy(p.y - 2.15) - z / 2, z, z, false, i < k ? sheet : dim); } } }
  }
  const RUPA = { mouse: ['mouse_walk_a', 'mouse_walk_b', 'mouse_rest', 'mouse_rest', 8], slime_spike: ['slime_spike_walk_a', 'slime_spike_walk_b', 'slime_spike_rest', 'slime_spike_flat', 5], slime_fire: ['slime_fire_walk_a', 'slime_fire_walk_b', 'slime_fire_rest', 'slime_fire_flat', 5], fly: ['fly_a', 'fly_b', 'fly_a', 'fly_rest', 16], bee: ['bee_a', 'bee_b', 'bee_a', 'bee_rest', 16], fish: ['fish_yellow_swim_a', 'fish_yellow_swim_b', 'fish_yellow_rest', 'fish_yellow_rest', 6], saw: ['saw_a', 'saw_b', 'saw_a', 'saw_rest', 14], slime_block: ['slime_block_walk_a', 'slime_block_walk_b', 'slime_block_jump', 'slime_block_rest', 5] };
  function musuh(f) {   // [langkah 1, langkah 2, berpusing, tewas, kelajuan]
    const a = RUPA[f.k], g = gerak(f), terbang = f.k === 'fly' || f.k === 'bee', d = terbang || f.k === 'saw';
    if (f.dead) { ctx.globalAlpha = clamp(f.dead * 3, 0, 1); putar(a[3], f.x, f.y - 0.5, TS, TS, f.t * 9 % (Math.PI * 2), f.dir > 0, true); ctx.globalAlpha = 1; return; }
    const u = ubah(f, 'dir', f.dir), pusing = u < 0.16 && !d, k = d ? 0 : lantun(u, 0.24), lompat = f.lompat > 0, r = lompat ? -f.dir * Math.cos(Math.PI * f.lompat) * 0.45 : terbang ? f.dir * 0.12 + Math.sin(f.t * 5) * 0.06 : f.k === 'fish' ? Math.sin(f.t * 5) * 0.08 : 0;
    putar(pusing ? a[2] : a[Math.floor(f.t * a[4]) % 2], f.x, f.y - 0.5, TS * (1 - k * 0.22), TS * (1 + k * 0.08), r, f.dir > 0, true);
  }
  const tenggelam = (y) => S.sentak && !S.esc && y > S.lava + 0.4;   // semasa lava menyentak, benda di bawahnya tak kelihatan
  function item(it) {
    if (it.gone || tenggelam(it.y)) return; const g = gerak(it), h = S.players.find((p) => p.carry === it), bawa = h ? Math.abs(Math.sin(ingat(h).jalan / 0.68 * Math.PI)) * 0.07 : 0, y = it.y - (h ? 0.75 : 0.88) - bawa;
    if (h || g.v < 0.3 && it.ground !== false) g.a += (Math.round(g.a / (Math.PI * 2)) * Math.PI * 2 - g.a) * Math.min(1, g.dt * 12); else g.a += (g.dx || 0) * 1.7;   // berguling ikut jarak, kemudian tegak semula
    if (it.k === 'core') { const z = TS * (1 + Math.sin(S.t * 4) * 0.04); glow(it.x, y + 0.5, 2.6 + Math.sin(S.t * 4) * 0.15, '255,226,120', 0.6); putar('star', it.x, y + 0.5, z, z, g.a + (h ? Math.sin(S.t * 6) * 0.06 : 0), false, true); }
    else if (it.k === 'bomb') { const z = TS * (it.lit > 0 ? 1 + Math.abs(Math.sin(it.lit * 9)) * 0.14 : 1); putar(it.lit > 0 && Math.floor(it.lit * (it.lit < 0.7 ? 16 : 7)) % 2 ? 'bomb_active' : 'bomb', it.x, y + 0.5, z, z, g.a, false, true); } else if (it.k === 'ketul') { const z = TS * 0.86; glow(it.x, y + 0.5, 2.1 + Math.sin(S.t * 4) * 0.15, '150,255,150', 0.6); putar('terrain_grass_block', it.x, y + 0.5, z, z, g.a, false, true); } else if (it.k === 'batu') { if (!h) glow(it.x, y + 0.5, 1.8, '150,255,150', 0.5); const k = h ? 0 : Math.sin(S.t * 1.8 + it.n) * 0.03; putar(h ? 'block_fall' : 'block_rest', it.x, y + 0.5, TS * (1 - k), TS * (1 + k), g.a, false, true); } else { const z = TS * (1 + Math.max(0, Math.sin(S.t * 6)) * 0.1); putar(it.k, it.x, y + 0.4, z, z, 0, false, true); }
  }
  function draw() {
    const lava0 = S.lava; S.lava += lavaLukis(); lukis(); S.lava = lava0;
  }
  function lukis() {
    const heal = S.heal, cx = S.cam.x + S.shake[0] * Math.sin(S.t * 60), cy = S.cam.y + S.shake[1] * Math.cos(S.t * 53);
    ox = Math.round(VW / 2 - cx * TS); oy = Math.round(VH / 2 - cy * TS); ctx.globalAlpha = 1;
    const x0 = Math.max(0, Math.floor(-ox / TS)), x1 = Math.min(LW - 1, Math.ceil((VW - ox) / TS)), y0 = Math.max(0, Math.floor(-oy / TS)), y1 = Math.min(LH - 1, Math.ceil((VH - oy) / TS));
    sky(cx, cy, heal); mineBack(x0, x1, y0, y1);
    kampung(x0, x1); for (const [n, x, y] of DECOR) if (x >= x0 && x <= x1 && solid(tileAt(x, y + 1)) && !solid(tileAt(x, y))) { if (n === 'bush' || n.startsWith('mushroom')) kenyal(n, x, y, Math.sin(S.t * 1.8 + x) * 0.14); else tspr(n, x, y); } for (const q of papanTanda()) tanda(q);
    for (const b of S.boxes) { tspr('block_empty', b.x - 0.5, b.y - 1, dim); }
    for (const t of S.torches) tspr(t.lit ? fr(6, 'torch_on_a', 'torch_on_b') : 'torch_off', t.x - 0.5, t.y - 1);
    tanggaTumbuh(); gears(); machinery(); headframe();
    // Lava satu paras merentasi lombong, dilukis sebelum tanah supaya ia mengisi setiap ruang yang terbuka
    if (S.lava < DEEP) for (let y = 0; S.lava + y < y1 + 1; y++) for (let x = x0; x <= x1; x++) if (S.lava + y >= y0 - 1 && S.lava > TOP && !inLake(x + 0.5, S.lava + y + 0.6)) tspr(y ? 'lava' : fr(3, 'lava_top', 'lava_top_low'), x, S.lava + y - (y ? 0 : 0.02));
    if (S.lava < DEEP && S.lava > TOP && S.lava < y1 + 1) for (let x = x0 - x0 % 3; x <= x1; x += 3) { const u = (S.t * 0.42 + x * 0.377) % 1; if (u < 0.34 && tileAt(x, Math.floor(S.lava - 0.4)) === '.' && !inLake(x + 0.5, S.lava)) { const k = Math.sin(u / 0.34 * Math.PI), z = TS * 0.42 * k; putar('fireball', x + 0.5, S.lava + 0.1 - k * 0.5, z, z, u * 4, false, true); } }   // lava menggelegak
    lake(x0, x1, y0, y1, 0.8);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x]; if (c === '.' || c === 'G') continue;
      if (c === 'c') { spr('conveyor', sx(x), sy(y), TS, TS, true, S.lift.on && (x + Math.floor(S.t * 7)) % 4 ? sheet : dim); continue; }
      if (c === 's' || c === '#') tspr(name(c, x, y), x, y);
      else if (c === 'H') { const u = S.t - (tanggaBila[x + ',' + y] ?? -99); if (u > 0) kenyal(tileAt(x, y - 1) !== 'H' ? 'ladder_top' : tileAt(x, y + 1) !== 'H' ? 'ladder_bottom' : 'ladder_middle', x, y, lantun(u, 0.2)); }
      else tspr({ B: 'bricks_brown', X: 'block_planks', '=': 'bridge', '^': 'spikes' }[c], x + (c === 'B' && selam().lost && BATA_SELAM(x, y) && S.t % 2.6 < 1.5 ? Math.sin(S.t * 45 + y) * 0.035 : 0), y);
    }
    for (const g of S.gems) if (g.ore) { ctx.globalAlpha = 0.9; tspr(g.k, g.x - 0.5, g.y - 0.6); ctx.globalAlpha = 1; } else if (!terkubur(g)) tspr(g.k, g.x - 0.5, g.y - 0.6 + Math.sin(S.t * 3 + g.x) * 0.06);
    kunciLukis(); kerjaLukis(); limaLukis(); petunjukLukis(x0, x1, y0, y1); kumpulLukis();
    for (const it of S.items) if (!held(it)) item(it);
    for (const f of S.foes) musuh(f);
    for (const b of S.balls) if (b.w <= 0) { glow(b.x, b.y, 1.6, '255,150,50', 0.6); ctx.save(); ctx.translate(sx(b.x), sy(b.y)); ctx.rotate(b.vy > 0 ? Math.PI : 0); spr('fireball', -TS / 2, -TS / 2, TS, TS); ctx.restore(); }
    for (const r of S.rocks) putar('rock', r.x + (r.w > 0 ? Math.sin(S.t * 50) * 0.04 : 0), r.y - 0.5, TS, TS, r.w > 0 ? 0 : r.y * 0.9, false, true);
    { const v = S.valve; tuas(v); if (!v.on) glow(v.x, v.y - 0.5, 1.2, '160,220,255', 0.35); }
    for (const p of S.players) if (p !== me()) drawP(p, false); drawP(me(), true);
    for (const p of S.players) if (p.carry && !p.carry.role) item(p.carry); kerjaAtas();
    for (const f of S.fx) { ctx.save(); ctx.globalAlpha = clamp(f.t * 3, 0, 1); ctx.translate(sx(f.x), sy(f.y)); ctx.rotate(f.a); const z = TS * f.r * (f.kembang ? 1 - f.t / f.kembang * 0.75 : 1); spr(f.n, -z / 2, -z / 2, z, z); ctx.restore(); }
    lake(x0, x1, y0, y1, 0.3); shade(cy, heal);
    if (me().carry && me().carry.k === 'bomb') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42 + Math.sin(S.t * 5) * 0.22; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L[y][x] === 'B') tspr('bricks_brown', x, y); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }   // bata yang boleh pecah bercahaya
    { const j = S.kerja; if (j.on === 'bara') for (const i of j.bara) { const [x, y] = BARA[i], q = Math.sin(S.t * 3 + i) * 0.1, z = TS * (2.5 + Math.sin(S.t * 6 + i) * 0.1); glow(x, y - 0.4, 2.6, '255,120,50', 0.8); putar('fireball', x, y - 0.4 + q, z, z, S.t * 5 + i, false, true); } }   // bara menyala sendiri, jadi ia dilukis di atas air dan gelap
    if (S.esc || S.sentak) { const d = S.lava - me().y; if (d < 9) { const g = ctx.createLinearGradient(0, VH, 0, VH * 0.55); g.addColorStop(0, `rgba(255,96,20,${clamp(0.6 - d * 0.06, 0.05, 0.6)})`); g.addColorStop(1, 'rgba(255,96,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, VH * 0.5, VW, VH * 0.5); } }
    if (S.aim && !S.over) glow(S.aim[0], S.aim[1] - 0.6, 1.5 + Math.sin(S.t * 5) * 0.25, '255,226,120', 0.55);
    arrow(); if (S.tabir > 0) { ctx.fillStyle = `rgba(30,18,20,${Math.min(1, S.tabir)})`; ctx.fillRect(0, 0, VW, VH); }
  }
  function lake(x0, x1, y0, y1, a) {   // di belakang tanah, kemudian nipis di hadapan supaya benda nampak berada dalam air
    if (x1 < 54 || y1 < LAKE.y) return; ctx.globalAlpha = a;
    for (const [i, [a0, b0, t, d]] of WATER.entries()) for (let y = Math.max(t, y0); y <= Math.min(d - 1, y1); y++) for (let x = Math.max(a0, x0); x <= Math.min(b0 - 1, x1); x++) if ((!solid(L[y][x]) || L[y][x] === 'G') && !(i === 1 && x >= 79)) tspr(y === LAKE.y ? fr(2, 'water_top', 'water_top_low') : 'water', x, y);
    ctx.globalAlpha = 1;
  }
  function shade(cy, heal) {
    const g = S.mala === 'gelap' ? 1 : 0, a = clamp((cy - 15) / 7, 0, 1) * (0.62 + g * 0.27); if (a <= 0) return; const q = 4;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, dark.width, dark.height); dctx.fillStyle = `rgba(24,8,20,${a})`; dctx.fillRect(0, 0, dark.width, dark.height); dctx.globalCompositeOperation = 'destination-out';
    const li = (x, y, r, k = 1) => { const X = sx(x) / q, Y = sy(y) / q, R = r * TS / q; if (X < -R || X > dark.width + R || Y < -R || Y > dark.height + R) return; const g = dctx.createRadialGradient(X, Y, R * 0.15, X, Y, R); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.fillRect(X - R, Y - R, R * 2, R * 2); };
    for (const p of S.players) li(p.x, p.y - 0.8, 5 - g); { const w = S.lawat, q = w && w.l[w.i]; if (q && q.x) li(q.x, q.y - 0.6, 6); } if (S.kerja.on) for (const [, x, y] of kerjaSasaran()) li(x, y - 0.6, 2.8); for (const t of S.torches) if (t.lit) li(t.x, t.y - 0.7, 4.6 + Math.sin(S.t * 9 + t.x) * 0.12); for (const i of S.items) if (i.k === 'core' || i.k === 'ketul') li(i.x, i.y, 4.5); for (const k of S.kunci) if (!k.ada) li(k.x, k.y - 0.6, 2.6); for (const g of S.gerbang) if (g.sx) li(g.sx, g.sy - 0.5, 2.2); li(80.5, 17, 4); for (const q of papanTanda()) li(q[1], q[2] - 0.5, 2.2); li(64.5, 41, 11, 0.45); li(77, 41, 6, 0.4); li(80.5, 33, 5, 0.5); if (S.lift.on) { li(88.5, 20, 9, 0.6); li(92, 29, 10, 0.6); li(102.5, S.lift.y - 1, 5); } else { li(88.5, 20, 5, 0.4); li(99.5, 31, 4, 0.7); li(99.5, 21, 4, 0.7); } li(29.5, TOP, 5);
    if (S.lava < DEEP) { const Y = sy(S.lava) / q, R = 6 * TS / q, g = dctx.createLinearGradient(0, Y - R, 0, Y); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); dctx.fillStyle = g; dctx.fillRect(0, Y - R, dark.width, R); dctx.fillStyle = '#000'; dctx.fillRect(0, Y, dark.width, dark.height); }
    const Y = sy(TOP + 1) / q; if (Y > 0) dctx.clearRect(0, 0, dark.width, Y);
    ctx.drawImage(dark, 0, 0, VW, VH);
    for (const t of S.torches) if (t.lit && t.y > TOP) glow(t.x, t.y - 0.8, 3.4, '255,170,70', 0.2);
  }
  // Muka rakan di tepi skrin bila rakan di luar pandangan
  // Papan tanda dalam larian terakhir: berdiri di lantai, atau dipaku ke dinding dan menuding ke atas di dalam aci
  function papanTanda() {
    if (!S.final || !S.esc) return []; const l = S.ladders.find((q) => q.y0 >= 24 && q.y1 >= 38), K = 'sign_right', I = 'sign_left';
    return [[I, 36.5, 49], [I, 28.4, 49], [I, 18.5, 49], [K, 14.5, 44, 1], ...(l ? [[K, 16, 40], l.x > 21 ? [I, 21.5, 35, 1] : [K, 23.5, 35, 1]] : [[I, 15.6, 40], [K, 10.5, 34, 1]]),
      [K, 11.4, 32], [K, 29.4, 32], [K, 36.8, 32], [K, 48.5, 28, 1], [K, 54.6, 23], [K, 60.4, 23], [K, 72.6, 22], [K, 82.8, 22], [K, 93.3, 22], [K, 100.5, 22]]
      .filter(([n, x, y, up]) => { const X = Math.floor(x), Y = Math.floor(y - 0.5); return tileAt(X, Y) === '.' && solid(up ? tileAt(X + (n === K ? 1 : -1), Y) : tileAt(X, Y + 1)); });   // lantai yang dah dibom tak boleh pegang papan
  }
  function tanda([n, x, y, up]) {
    glow(x, y - 0.5, 1.5, '255,226,120', 0.4 + Math.sin(S.t * 6) * 0.12); ctx.save(); ctx.translate(sx(x), sy(y - 0.5)); if (up) ctx.rotate(n === 'sign_right' ? -Math.PI / 2 : Math.PI / 2); spr(n, -TS / 2, -TS / 2, TS, TS); ctx.restore();
  }
  function wayOut() {   // titik seterusnya dalam larian terakhir
    const p = N ? me() : kuat(), l = S.ladders.find((q) => q.y0 >= 24 && q.y1 >= 38); if (p.y < TOP + 1) return diKumpul(p) ? null : [KUMPUL.x, TOP];
    if (p.y > 41) return p.x > 15 && p.y > 47 ? [14, 47.5] : [13.5, 39.5]; if (p.y > 32.6 && p.x < 52) return l ? [l.x + 0.5, 32] : [9, 32]; if (p.y > 23.6 && p.x < 52) return [46.5, 23]; return p.x > 98 && !p.lift ? [102.5, 21.5] : p.x < 98 ? [99, 21.5] : null;
  }
  // Satu sasaran sahaja pada satu masa: kerja yang belum siap, atau teras seterusnya dan kuncinya
  const URUT = ['C', 'T', 'E', 'M', 'U'];
  function sasaran() {
    if (S.esc || S.won || S.khemah) return null; if (S.sentak) { const x = keluarBawah(me()); return diBawah(me()) ? ['tuding', x, Math.abs(x - me().x) > 3 ? me().y : 32] : null; } const p = me(),   // ke tepi dahulu, kemudian ke atas
      jauh = (q) => dist(q[1], q[2], p.x, p.y);
    const pilih = (l) => { if (!l.length) return S.tuju = null; const a = l.reduce((m, q) => jauh(q) < jauh(m) ? q : m), lama = l.find((q) => (q[3] || q[0] + q[1]) === S.tuju), t = lama && jauh(a) > jauh(lama) * 0.6 ? lama : a; S.tuju = t[3] || t[0] + t[1]; return t; };   // kekal pada sasaran lama kecuali ada yang jauh lebih dekat
    { const q = ketul(); if (q && p.carry === q) return ['tuding', 29, TOP]; if (q && S.cari > 0) return ['terrain_grass_block', q.x, q.y]; }   // hanya bila pemain bertanya atau sedang membawanya
    if (p.role.id === 'selam' && p.carry && p.carry.k === 'core') return ['hud_player_pink', 55.5, 32];   // serahkan kepada Si Kuat di tebing
    if (N) { const t = N.sasaran(p, kunciLagi, core, jenis); if (t !== undefined) return t && pilih(t); }
    if (S.kerja.on) return S.kerja.on === 'benih' && isyarat() > 1 && S.kerja.b.some((b) => !b.ada) ? null : pilih(kerjaSasaran());
    if (!learned) {
      if (!S.aimLama) return null; const [x, y] = S.aimLama, kat = (q, r = 1.2) => dist(q.x, q.y, x, y) < r, k = S.kunci.find((q) => !q.ada && kat(q)), o = S.players.find((q) => q !== p && !q.lost && kat(q, 0.3)), c = S.items.find((i) => i.k === 'core' && kat(i));
      return [k ? `key_${jenis(k).spr}` : o ? `hud_player_${o.role.col}` : c ? 'star' : S.boxes.some((b) => kat(b)) ? 'bomb' : S.ladders.some((l) => Math.abs(l.x + 0.5 - x) < 0.6) ? 'ladder_middle' : 'tuding', x, y];
    }
    const ada = URUT.filter((i) => core(i) && (i !== 'U' || S.bank === S.nc - 1) && (i !== 'M' || !juru().lost)), mula = (i) => S.kunci.some((k) => k.a === i && k.ada), ka = kawasan(p), i = ada.includes(ka) && mula(ka) ? ka : ada.find(mula) || ada[0]; if (!i) return null;
    if (i === 'T' && selam().lost) return ['hud_player_purple', selam().x, selam().y];
    const c = core(i), l = kunciLagi(i); return l.length && (ka === i || i === 'C') ? pilih(l.map((k) => [`key_${jenis(k).spr}`, k.x, k.y, k.a + k.id])) : ['star', c.x, c.y];
  }
  function tuding([n, wx, wy]) {   // gambar sasaran di tepi skrin, bergerak-gerak ke arah sasaran
    const x = sx(wx), y = sy(wy - 0.6), z = TS * 0.9, r = TS * 1.6; if (x > 0 && x < VW && y > 0 && y < VH) return;
    const X = clamp(x, r, VW - r), Y = clamp(y, TS * 2.8, VH - TS), a = Math.atan2(y - Y, x - X), g = Math.sin(S.t * 6) * TS * 0.12, px = X + Math.cos(a) * g, py = Y + Math.sin(a) * g;
    glow((X - ox) / TS, (Y - oy) / TS, 1.3, '255,226,120', 0.8); if (n === 'fireball') return putar(n, px / TS - ox / TS, py / TS - oy / TS, z, z, S.t * 5, false, true); if (n !== 'tuding') return spr(n, px - z / 2, py - z / 2, z, z);
    const kiri = Math.abs(a) > Math.PI * 0.75, tegak = !kiri && Math.abs(a) > Math.PI / 4; ctx.save(); ctx.translate(px, py); if (tegak) ctx.rotate(a > 0 ? Math.PI / 2 : -Math.PI / 2); spr(kiri ? 'sign_left' : 'sign_right', -z / 2, -z / 2, z, z); ctx.restore();
  }
  function hala(n, wx, wy) {   // gambar barang di hujung titik yang nampak, atau di tepi skrin ke arah titik itu
    const m = TS * 1.1, X = clamp(sx(wx), m, VW - m), Y = clamp(sy(wy - 0.6), TS * 2.8, VH - m), z = TS * (0.85 + Math.sin(S.t * 5) * 0.06); glow((X - ox) / TS, (Y - oy) / TS, 1.2, '255,226,120', 0.7); spr(n === 'tuding' ? 'flag_green_a' : n, X - z / 2, Y - z / 2, z, z);
  }
  function arrow() {
    if (S.won || S.khemah) return;
    if (N && S.final && S.esc) { const w = wayOut(); if (w) tuding(['tuding', ...w]); }
    const r = S.rc, t = r && r.t ? r.t : N && r ? null : sasaran(); lukisJalan(); if (r && r.t) { const [n, x, y] = r.t, X = sx(x), Y = sy(y - 0.6), d = r.titik && r.titik.length ? r.depan : null; if (n === 'ikut') { /* muka Si Kuat dah ada di tepi skrin */ } else if (X < 0 || X > VW || Y < 0 || Y > VH) d ? hala(n, d[0] + 0.5, d[1] + 1) : r.tukar === undefined && tuding(r.t); } else if (t) tuding(t);
    for (const p of S.players) { if (p === me() || p.lost || t && t[0] === `hud_player_${p.role.col}`) continue; const m = TS * (S.seru && S.players[S.seru.i] === p ? 1.3 + Math.sin(S.t * 6) * 0.2 : 0.9), x = sx(p.x), y = sy(p.y - 0.7); if (x > 0 && x < VW && y > 0 && y < VH) continue; ctx.globalAlpha = 0.85; spr(`hud_player_${p.role.col}`, clamp(x, m, VW - m) - m / 2, clamp(y, TS * 1.9, VH - m) - m / 2, m, m); ctx.globalAlpha = 1; } }

  // ---------- Tugas sekarang, kad watak dan peta ----------
  const WARNA_KUNCI = { red: 'merah', yellow: 'kuning', green: 'hijau' };
  function ayatTugas() {   // satu ayat pendek: apa yang perlu dibuat sekarang
    const p = me(), r = S.rc; if (S.over || S.won || S.lawat) return ''; if (S.khemah) return S.khemah === 'mula' ? 'Terjun ke dalam lubang lombong' : '';
    if (S.esc) { const c = core(S.escId); if (S.final && !(p === kuat() && c && !held(c))) return 'Lari! Semua berkumpul di atas'; if (p.carry && p.carry.k === 'core') return p === kuat() ? S.kumpulT ? 'Tunggu semua berkumpul di sini' : 'Bawa bintang naik ke atas' : 'Bawa bintang ke tebing'; if (p === kuat() && c) return inLake(c.x, c.y) || held(c) ? 'Tunggu Penyelam di tebing tasik' : 'Angkat bintang!'; if (!N && r && r.tukar !== undefined) return `Tukar kepada ${S.players[r.tukar].role.name}`; return terakhir() ? diKumpul(p) ? 'Tunggu semua berkumpul di sini' : 'Lari! Semua berkumpul di atas' : p.y > TOP + 1 ? 'Lava naik! Lari ke atas' : 'Tunggu Si Kuat bawa bintang naik'; }
    if (tersangkut()) return 'Tersangkut? Buka menu, Balik ke khemah'; if (N && diseru()) return `Pergi ke ${nama(S.seru.i)}, dia panggil awak`; if (!r) return ''; if (r.tukar !== undefined && r.tukar !== S.cur) { const n = S.players[r.tukar].role.name; return N && N.perlu().includes(r.tukar) ? dist(p.x, p.y, S.players[r.tukar].x, S.players[r.tukar].y) < 4 ? `Tunggu ${n} buka jalan` : `Perlu bantuan ${n} di sini` : `Tukar kepada ${n}`; }
    if (p.carry && p.carry.k === 'bomb') return r.bata || r.titik && r.titik.length > 4 || !r.t || r.t[0] !== 'star' ? 'Letak bom di sebelah bata' : 'Baling bom, kemudian angkat bintang'; if (!r.t) return ''; const [n, x, y, , id = ''] = r.t;
    if (id === 'suis' || n === 'switch_blue') return r.panggil ? 'Berdiri di suis, dan panggil kawan' : 'Pijak suis untuk buka pintu'; if (id === 'Mmerah' && S.kunci.some((k) => k.a === 'M' && k.id === 'merah' && k.sorok)) return 'Pijak suis ikut warna yang ditunjuk'; if (id === 'Mhijau' && S.kunci.some((k) => k.a === 'M' && k.id === 'hijau' && k.sorok)) return 'Baiki mesin untuk dapat kunci';
    if (n.startsWith('key_')) return `Ambil kunci ${WARNA_KUNCI[n.slice(4)]}`; if (n === 'star') return 'Angkat bintang'; if (n === 'bomb') return 'Ambil bom untuk pecahkan bata'; if (n === 'saw') return 'Baiki lif'; if (n === 'lever_right') return y > 40 ? 'Pusing injap di dasar tasik' : 'Tarik tuas'; if (n === 'ikut') return `Ikut ${S.players[r.ikut || 0].role.name}, dia buka jalan`; if (n === 'hud_player_pink') return 'Perlu Si Kuat di sini'; if (n === 'terrain_grass_block') return 'Ambil ketul planet'; return n === 'tuding' ? 'Naik ke atas' : '';
  }
  const KAD = {
    kuat: ['Boleh angkat, baling dan tumbuk', 'Bawa bintang naik ke atas'], panjat: ['Lompat paling tinggi, dan pasang tangga', 'Ambil kunci, dan buat tangga untuk kawan'],
    selam: ['Seorang sahaja yang boleh berenang', 'Ambil kunci dan bintang di dalam tasik'], juru: ['Boleh baiki lif dan mesin', 'Baiki lif, kemudian buka Bilik Mesin'],
  };
  const kenal = new Set(), SUDUT = { kuat: 'bomb', panjat: 'ladder_middle', selam: 'water_top', juru: 'saw' }; let kadAda = 0, kadTutupT = 0;
  const kadBuka = () => !$('kad').hidden && !kadTutupT;
  // Kad watak: datang tertutup, terbalik menunjukkan siapa saya. Ketuk untuk tutup; ketuk muka sendiri di atas untuk buka semula
  function kad() {
    const r = me().role, e = $('kad'), [a, b] = KAD[r.id]; clearTimeout(kadTutupT); kadTutupT = 0; kenal.add(r.id); kadAda = performance.now(); e.className = 'hud'; e.dataset.w = r.id; e.style.setProperty('--c', r.hex); e.hidden = false; stick.x = stick.y = 0; tJ = false; const z = parseFloat(getComputedStyle(e).fontSize), ic = (n, k) => `<i class="ic" data-s="${n}" data-z="${Math.round(z * k)}"></i>`;
    e.innerHTML = `<div class="kotak"><div class="putar"><div class="muka depan"><span class="sudut">${ic(SUDUT[r.id], 2.3)}</span><div class="bujur"></div><div class="orang">${ic(`character_${r.col}_front`, 8.4)}</div><b class="nama">${T(r.name)}</b><p>${T(a)}.<em>${T('Tugas')}: ${T(b).charAt(0).toLowerCase() + T(b).slice(1)}.</em></p></div><div class="muka blkg"><div class="bujur"></div><div class="orang">${ic('star', 6)}</div><b class="nama">${T('Lombong Lama')}</b></div></div><button aria-label="${T('Tutup kad')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
    icons(e); sfx('throw', 0.4); void e.offsetWidth; e.classList.add('masuk');
  }
  function tutupKad(terus) {
    const e = $('kad'); if (e.hidden || kadTutupT && !terus) return; if (terus) { clearTimeout(kadTutupT); kadTutupT = 0; e.hidden = true; return; }
    const m = $('crew').querySelector('.on'); if (m) { e.style.setProperty('--kx', `${$('crew').offsetLeft + m.offsetLeft + 24 - e.clientWidth / 2}px`); e.style.setProperty('--ky', `${$('crew').offsetTop + m.offsetTop + 24 - e.clientHeight / 2}px`); }
    e.classList.remove('masuk'); e.classList.add('keluar'); sfx('select', 0.3); kadTutupT = setTimeout(() => { kadTutupT = 0; e.hidden = true; }, kurangGerak.matches ? 0 : 420);
  }
  const ketukKad = (e) => { if (performance.now() - kadAda > 700 || e.target.closest('button')) tutupKad(); };   // ketukan yang tertinggal dari skrin sebelumnya tak menutup kad
  function kadStep() {   // sekali bagi setiap watak, bila dia berpijak
    const p = me(), r = p.role, boleh = !S.khemah && !S.lawat && !S.over && !S.won;
    if (boleh && !S.esc && !kenal.has(r.id) && (p.ground || p.climb || wet(p)) && !petaBuka() && !layar()) kad();
    if (kadBuka()) { if (!boleh || $('kad').dataset.w !== r.id) tutupKad(true); else if (p.hitT > 0 || S.esc && !S.sentak) tutupKad(); }
    const t = T(ayatTugas()); if ($('tugas').textContent !== t) $('tugas').textContent = t; $('tugas').hidden = !t;
  }
  let petaT = 0; const petaBuka = () => !$('peta').hidden;
  function peta(v) { if (!S.on || S.over || S.won) v = false; $('peta').hidden = !v; petaT = 0; if (v) { keys.clear(); stick.x = stick.y = 0; lukisPeta(); } }
  function lukisPeta() {
    const q = $('peta'), c = q.querySelector('canvas'), W = Math.round(q.clientWidth * DPR), H = Math.round(q.clientHeight * DPR); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'), Y0 = 7, Y1 = 53, z = Math.min(W / LW, H / (Y1 - Y0)), X = (x) => (W - LW * z) / 2 + x * z, Y = (y) => (H - (Y1 - Y0) * z) / 2 + (y - Y0) * z, kotak = (x, y, w, h) => g.fillRect(X(x), Y(y), w * z + 0.7, h * z + 0.7);
    g.fillStyle = '#2a1a1c'; g.fillRect(0, 0, W, H); g.fillStyle = '#e79a6b'; kotak(0, Y0, LW, TOP - Y0);
    for (let y = Y0; y < Y1; y++) for (let x = 0; x < LW; x++) { const t = L[y][x], air = inLake(x + 0.5, y + 0.6); if (t === '.' && y < TOP) continue; g.fillStyle = t === 's' ? '#b8653f' : t === '#' ? '#85747a' : t === 'B' ? '#d98a4a' : t === 'X' ? '#a9683a' : t === 'G' ? '#f0f0f0' : t === 'H' || t === '=' ? '#ffcf8a' : air ? '#3f8fd0' : S.lava < DEEP && y >= S.lava ? '#ff7a1a' : '#4a2f33'; kotak(x, y, 1, t === '=' ? 0.4 : 1); }
    const r = S.rc, muka = (n, x, y, s) => { const d = s * z, q = A[n]; if (q) g.drawImage(atlas, q[0], q[1], q[2], q[3], X(x) - d / 2, Y(y) - d / 2, d, d); };
    if (r && r.titik && r.titik.length > 1) { g.strokeStyle = '#ffd75a'; g.lineWidth = z * 0.7; g.lineJoin = g.lineCap = 'round'; g.setLineDash([z * 0.2, z * 1.4]); g.beginPath(); r.titik.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x + 0.5), Y(y + 0.5))); g.stroke(); g.setLineDash([]); }
    if (S.lift.on) { g.strokeStyle = '#fff'; g.lineWidth = z * 0.5; g.strokeRect(X(LIFT.x - 1.5), Y(S.lift.y - 2), z * 3, z * 2); }
    for (const k of S.kunci) if (!k.ada && core(k.a) && (k.a !== 'U' || S.bank === S.nc - 1)) { g.globalAlpha = r && r.t && dist(k.x, k.y, r.t[1], r.t[2]) < 1 ? 1 : 0.5; muka(`key_${jenis(k).spr}`, k.x, k.y - 0.6, 3); } g.globalAlpha = 1; for (const i of S.items) if (i.k === 'core' && !i.gone) muka('star', i.x, i.y - 0.6, 4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.round(z * 2.5)}px Fredoka, sans-serif`; g.lineWidth = z * 0.7; g.lineJoin = 'round'; for (const [t, x, y] of [['Lombong', 17, 29], ...(S.nc === 5 ? [['Sayap Timur', 63, 18.4], ['Gua', 29, 46.4]] : []), ['Tasik', 64, 39], ['Bilik Mesin', 90, 25.4], ['Khemah', 12, 9.6]]) { g.strokeStyle = 'rgba(30,18,20,.85)'; g.strokeText(T(t), X(x), Y(y)); g.fillStyle = '#fff'; g.fillText(T(t), X(x), Y(y)); }
    for (const p of S.players) if (p !== me() && !p.lost) muka(`hud_player_${p.role.col}`, p.x, p.y - 0.8, 3.6); const p = me(), u = 3.2 + Math.sin(performance.now() / 180) * 0.5;
    if (r && r.t && r.t[0] !== 'ikut') { g.strokeStyle = '#ffd75a'; g.lineWidth = z * 0.6; g.beginPath(); g.arc(X(r.t[1]), Y(r.t[2] - 0.6), z * u * 0.8, 0, 7); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(X(p.x), Y(p.y - 0.8), z * 2.7, 0, 7); g.fill(); muka(`hud_player_${p.role.col}`, p.x, p.y - 0.8, 4.6);
  }
  function petaTick(dt) { if (!petaBuka()) return; if (S.over || S.won || S.lawat) return peta(false); if ((petaT -= dt) <= 0) { petaT = 0.12; lukisPeta(); } }

  // ---------- Bantuan: tiada tempat dalam lombong yang boleh memerangkap pemain ----------
  // Panggil: seorang sahaja. Solo: watak itu terus dibawa ke sini. Main ramai: kawan itu diberitahu dan ditunjuk jalannya, dia turun sendiri
  const larianAkhir = () => S.final && S.esc, muat = ([x, y]) => !hits(x, y, 0.38, 1.35) && y < S.lava - 2, KHEMAH_X = [22.5, 20.5, 18.5, 17];
  function catatTapak() { for (const p of S.players) if (p.ground && !p.held && !p.lift && !wet(p) && tileAt(Math.floor(p.x), Math.floor(p.y - 0.1)) !== '^') p.tapak = [p.x, p.y]; }   // tempat selamat terakhir
  function pindah(p, x, y) {   // yang dibawa tinggal di situ
    if (p.held) release(p.held, 0, 0); if (p.carry) release(p, 0, 0); bits('star', p.x, p.y - 0.8, 6, 3, 6);
    Object.assign(p, { x, y, vx: 0, vy: 0, fly: 0, hitT: 0, climb: false, cling: false, lift: false, ik: null, jaga: null, safe: [x, y], tapak: [x, y] }); bits('star', x, y - 0.8, 6, 3, 6); sfx('magic', 0.5, 1.2);
  }
  function panggil(p, i) { const t = p.tapak, q = S.players[i]; if (!larianAkhir() && !p.held && t && dist(...t, p.x, p.y) <= 3 && muat(t)) pindah(q, ...t); }
  // Siapa yang dipanggil: yang diperlukan sekarang, kalau tidak yang paling dekat. Pilihan kekal supaya mukanya tak bertukar di bawah jari
  function calon() {
    const p = me(), jauh = (i) => dist(S.players[i].x, S.players[i].y, p.x, p.y), l = (N ? N.perlu() : [0, 1, 2, 3]).filter((i) => i !== S.cur && !S.players[i].lost && !S.players[i].held && jauh(i) > (N ? 4 : 2.5)), t = S.rc ? S.rc.tukar : undefined;
    return S.calon = l.includes(t) ? t : l.includes(S.calon) ? S.calon : l.sort((a, b) => jauh(a) - jauh(b))[0];
  }
  const nama = (i) => S.players[i].role.name;
  function seru(i) { sfx('select', 0.6, 1.3); buzz(40); const q = S.players[i], suis = [...(S.doors[2].open ? [] : S.plates), ...(S.pagar.kekal ? [] : [{ x: PAGAR.px, y: PAGAR.py }])].some((o) => diSuis(o, q)); if (S.esc || suis) pesan(`${nama(i)} panggil awak${suis ? ', dia sedang tahan suis' : ''}`, 5); else { S.seru = { i, w: S.cur, t: performance.now() + 25000 }; S.rcT = 0; } }   // kawan memanggil saya
  function diseru() { const s = S.seru; if (!s) return; const p = me(), q = S.players[s.i]; if (S.esc || s.w !== S.cur || performance.now() > s.t || dist(p.x, p.y, q.x, q.y) < 3) S.seru = null; return S.seru; }
  const SEORANG = { panggil: (i) => panggil(me(), i) };
  let pesanan = '', pesanT = 0; const pesan = (t, saat = 2.5) => { pesanan = t; pesanT = performance.now() + saat * 1000; }, pesanKini = () => performance.now() < pesanT ? pesanan : '';
  const bPanggil = $('bPanggil'); let jariP = false, mukaP = -1, seruT = 0;
  bPanggil.addEventListener('pointerdown', (e) => { e.preventDefault(); jariP = true; }); bPanggil.addEventListener('contextmenu', (e) => e.preventDefault());
  function bantuStep(cara) {   // butang, setiap bingkai
    const p = me(), tutup = larianAkhir() || !!S.khemah; $('r-bantu').hidden = tutup; const siapa = calon(), q = S.duduk, lama = q && q.w === S.cur && dist(p.x, p.y, q.x, q.y) < 5; if (!lama) S.duduk = { w: S.cur, x: p.x, y: p.y, t: S.t };
    // Butang keluar bila diperlukan sahaja: tak bergerak jauh selama 12 saat, tersangkut, atau watak lain diperlukan. Kekunci F sentiasa berfungsi
    const perlu = S.t - S.duduk.t > 12 || tersangkut(), panggilBoleh = siapa !== undefined, r = S.rc, minta = !!r && panggilBoleh && (r.tukar === siapa || !!r.panggil && r.tukar === undefined); bPanggil.hidden = !panggilBoleh || !(perlu || minta); bPanggil.classList.toggle('perlu', minta && !!r.panggil); if (panggilBoleh && mukaP !== siapa) { mukaP = siapa; const e = bPanggil.querySelector('.ic'); e.dataset.s = `hud_player_${S.players[siapa].role.col}`; icons(bPanggil); bPanggil.setAttribute('aria-label', T(`Panggil ${nama(siapa)} ke sini`)); } $('menu').classList.toggle('perlu', tersangkut()); const f = jariP || tap('KeyF'), kini = performance.now(); jariP = false;
    if (f && !tutup && panggilBoleh) { if (!N && wet(p)) pesan('Naik ke darat dulu untuk memanggil.'); else if (!N) cara.panggil(siapa); else if (kini > seruT) { seruT = kini + 3000; sfx('select', 0.4, 1.3); cara.panggil(siapa); pesan(`${nama(siapa)} dah dipanggil`); } }
  }

  // ---------- Paparan ----------
  function icons(root) { if (!A) return; for (const e of root.querySelectorAll('.ic')) { const r = A[e.dataset.s], z = +e.dataset.z, k = z / r[2]; e.style.cssText = `width:${z}px;height:${z}px;background-image:url(${atlas.src});background-position:${-r[0] * k}px ${-r[1] * k}px;background-size:${atlas.naturalWidth * k}px${e.dataset.r ? `;transform:rotate(${e.dataset.r}deg)` : ''}`; } }
  let hudLama = null;
  function denyut() {   // hanya benda yang baru berubah bergerak
    const kini = { s: S, retak: S.crack, cores: S.bank, gems: S.got, cur: S.cur, hp: S.players.map((p) => p.hp), k: [...$('kunci').children].map((e) => !e.classList.contains('no')), kt: $('kunci').textContent }, l = hudLama; hudLama = kini; if (!l || l.s !== S) return;
    const pop = (e, c = 'pop') => { if (!e) return; e.classList.remove('pop', 'sakit'); void e.offsetWidth; e.classList.add(c); };
    if (kini.retak > l.retak) pop($('crackd'), 'sakit'); if (kini.retak < l.retak) pop($('crackd')); if (kini.cores > l.cores) pop($('cores').parentNode); if (kini.gems > l.gems) pop($('gems').parentNode); if (kini.cur !== l.cur) pop($('crew').querySelector('.on'));
    S.players.forEach((p, i) => { if (p.hp < l.hp[i]) pop($('crew').querySelector(`[data-i="${i}"]`), 'sakit'); });
    if (kini.k.length === l.k.length) kini.k.forEach((on, i) => { if (on && !l.k[i]) pop($('kunci').children[i]); }); if (kini.kt !== l.kt) pop($('kunci').querySelector('b'));
  }
  function hud() {
    $('crew').classList.toggle('tiga', !selam().lost || S.maxHati > 3); $('crew').classList.toggle('empat', S.maxHati > 3 || S.players.every((p) => !p.lost)); $('crew').innerHTML = S.players.map((p, i) => p.lost ? '' : `<button data-i="${i}" class="${i === S.cur ? 'on' : i === perluTukar() ? 'perlu' : ''}${N && N.orangLain(i) ? ' orang' : ''}" style="--c:${p.role.hex}" aria-label="${T(`Tukar ke ${p.role.name}`)}"><i class="ic" data-s="hud_player_${p.role.col}" data-z="38"></i><span class="hp">${Array.from({ length: S.maxHati }, (_, k) => `<i class="ic" data-s="${k < p.hp ? 'hud_heart' : 'hud_heart_empty'}" data-z="18"></i>`).join('')}</span></button>`).join('');
    const ka = kawasan(me()), kc = core(ka); $('kunci').hidden = !kc || kc.up; $('kunci').innerHTML = S.kunci.filter((k) => k.a === ka).map((k) => `<i class="ic${k.ada || k.t > 0 ? '' : ' no'}" data-s="hud_key_${jenis(k).spr}" data-z="22"></i>`).join(''); icons($('kunci')); { const j = S.kerja, ic = (n, on) => `<i class="ic${on ? '' : ' no'}" data-s="${n}" data-z="24"></i>`; if (j.on && !S.esc) { $('kunci').hidden = false; $('kunci').innerHTML = j.on === 'api' ? `${ic('torch_on_a', true)}<b>${oborKerja().filter((t) => t.lit).length}/${oborKerja().length}</b>` : j.on === 'haiwan' ? j.h.map((h) => ic(HAIWAN[h.i][1], h.ok || h.p >= 0)).join('') : j.on === 'benih' ? (j.b.every((b) => b.ada) ? j.tanam.map((t) => ic('grass', t)) : j.b.map((b) => ic('grass', b.ada))).join('') : j.on === 'bendera' ? URUTAN.map((_, i) => ic('flag_yellow_a', i < j.r)).join('') : j.on === 'hujan' ? `${ic('coin_gold', true)}<b>${j.n}/${HUJAN}</b>` : j.on === 'bara' ? `${ic('fireball', true)}<b>${j.n}/${PADAM}</b>` : j.on === 'batu' ? j.batu.map((o) => ic('block_idle', o)).join('') : j.on === 'litar' ? j.l.map((o) => ic(o ? 'torch_on_a' : 'torch_off', o)).join('') : S.players.map((p, i) => ic(`hud_player_${p.role.col}`, j.m[i])).join(''); icons($('kunci')); } }
    $('gems').textContent = S.khemah ? P.permata : S.got; $('cores').textContent = `${S.bank}/${S.nc}`; { const n = S.maxRetak - S.crack; $('crackd').innerHTML = Array.from({ length: S.maxRetak }, (_, k) => `<i class="ic${k < n ? '' : k === n && !S.baiki ? ' boleh' : ' no'}" data-s="${k < n ? 'terrain_grass_block' : 'block_fall'}" data-z="20"></i>`).join(''); $('crackd').setAttribute('aria-label', T(`Planet boleh retak ${n} kali lagi`)); icons($('crackd')); } icons($('crew'));
    denyut();
  }
  $('crew').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b) { e.preventDefault(); if (+b.dataset.i !== S.cur) swap(+b.dataset.i); else if (!S.khemah && !S.lawat && !S.over && !S.won) kad(); } });
  $('kunci').parentNode.addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.on && !S.over && !S.won) tunjuk(); });
  $('kad').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); }); $('kad').addEventListener('click', ketukKad);
  $('bPeta').addEventListener('click', () => peta(!petaBuka())); $('peta').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); }); $('peta').addEventListener('click', () => peta(false)); $('tugas').addEventListener('click', () => peta(true));
  $('crackd').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.on && !S.over && !S.esc && !S.won) { if (ketul()) petuaKetul(); } });
  // Gambar bagi setiap tindakan: [benda, arah anak panah kecil, pusingan gambar]
  const NAIK = -90, TURUN = 90, BENDA = (o) => !o ? 'star' : o.role ? `hud_player_${o.role.col}` : { core: 'star', bomb: 'bomb', batu: 'block_rest', ketul: 'terrain_grass_block' }[o.k];
  function gambarAksi(n, p) {
    if (n === 'Baling') return [BENDA(p.carry), aim()[1] < -0.5 ? NAIK : p.face > 0 ? -35 : -145]; if (n === 'Letak' || n === 'Lepas teras') return [BENDA(p.carry), TURUN]; if (n === 'Lepas') return [BENDA(p.held), TURUN];
    if (n === 'Angkat rakan') { const q = S.players.find((o) => o !== p && !o.lost && !o.held && !o.carry && dist(p.x, p.y, o.x, o.y) < 1.2); return [BENDA(q || p), NAIK]; }
    if (n === 'Tumbuk') { const f = S.foes.find((q) => !q.dead && q.k !== 'saw' && dist(p.x + p.face * 0.6, p.y - 0.6, q.x, q.y - 0.4) < 1.15); return [f ? RUPA[f.k][0] : [0, 1, 2].some((k) => tileAt(Math.floor(p.x + p.face * 0.85), Math.floor(p.y - 0.5) - k) === 'X') ? 'block_planks' : 'character_pink_walk_a']; }
    if (n === 'Kawan di bawah') { const l = ladderNear(p); return [BENDA(l && N.bawah(l, p) || p), TURUN]; }
    if (n === 'Naikkan') { const i = TIANG.findIndex(([, x]) => Math.abs(x - p.x) < 1.1); return [`flag_${TIANG[Math.max(0, i)][0]}_a`]; }
    if (n === 'Tarik tuas' && S.kerja.on === 'litar') return ['lever_right'];
    return { 'Angkat teras': ['star', NAIK], 'Angkat batu': ['block_rest', NAIK], 'Angkat planet': ['terrain_grass_block', NAIK], 'Ambil bom': ['bomb', NAIK], 'Pasang tangga': ['ladder_middle', TURUN], 'Ambil tangga': ['ladder_middle', NAIK], Baiki: ['saw'], 'Baiki mesin': ['saw'], Pecut: ['sign_right', undefined, p.face > 0 ? 0 : 180], 'Tarik tuas': ['lever_right'], 'Pusing injap': ['lever_right'], 'Tengok dulu': ['flag_off'], Gali: ['grass', NAIK], Tanam: ['grass', TURUN], Terkunci: ['lock_yellow'], 'Lif naik': ['sign_right', undefined, NAIK], 'Lif turun': ['sign_right', undefined, TURUN], Bengkel: ['gem_blue'], Lencana: ['flag_green_a'], 'Panggil lif': ['bridge_logs', S.lift.y > p.y ? NAIK : TURUN] }[n] || [''];
  }
  let shown = '', hpKey = '';
  let tikT = 0;
  function hudTick() {
    if (!S.khemah) { if (S.esc) KIRA.tahap(0); if (S.bank) KIRA.tahap(S.bank); }   // sampai mana pemain pergi: bintang diangkat, dan bintang keberapa yang selamat
    { const t = performance.now(), dt = Math.min(0.1, (t - tikT) / 1000); tikT = t; if (N && !N.main) { tutupKad(true); $('tugas').hidden = true; peta(false); } else { kadStep(); petaTick(dt); } }
    document.body.classList.toggle('lawat', !!S.lawat);
    const a = S.over || S.won ? null : action(me()), t = a ? a[0] : '', idle = !a || a[2], g = a ? gambarAksi(t, me()) : ['', 0], baki = t === 'Pasang tangga' ? S.maxTangga - S.ladders.length : '', k = t + idle + g + baki;
    if (k !== shown) { shown = k; const h = g[0] ? `<i class="ic" data-s="${g[0]}" data-z="46"${g[2] === undefined ? '' : ` data-r="${g[2]}"`}></i>${g[1] === undefined ? '' : `<i class="ic lk" data-s="sign_right" data-z="26" data-r="${g[1]}"></i>`}${baki ? `<b class="bil">${baki}</b>` : ''}` : ''; $('bE').innerHTML = h; $('bE').setAttribute('aria-label', T(t || 'Tindakan')); $('bE').classList.toggle('on', !idle); $('do').hidden = idle; $('do').innerHTML = `<kbd>E</kbd>${h}`; icons($('bE')); icons($('do')); }
    const h = S.players.map((p) => p.hp).join() + S.ladders.length + kawasan(me()) + S.esc + perluTukar(); if (h !== hpKey) { hpKey = h; hud(); }
  }
  function pause(v) {
    if (!S.on || S.over || S.won) return; if (v && !S.khemah) potret(); lupa(); $('s-pause').hidden = !v; keys.clear(); hit.clear(); if (!v) return;
    $('keluar').hidden = N ? larianAkhir() : !!S.khemah; $('again').hidden = S.khemah && !P.simpan; const sentuh = isTouch(), w = P.simpan || !S.khemah;
    $('help').textContent = [!bolehSimpan ? 'Peranti ini tak benarkan simpanan, jadi kemajuan hilang bila game ditutup.' : S.esc ? 'Kalau balik sekarang, teras yang diangkat balik ke tempat asal.' : '', S.khemah ? `Terjun ke dalam lubang lombong untuk ${w ? 'sambung' : 'mula'}.` : '',
      ...(sentuh ? ['Si Kuat: tumbuk, angkat, baling.'] : ['A D jalan, W S panjat, Space lompat, E guna, Tab tukar watak.', 'Si Kuat: tumbuk, angkat, baling (tahan W untuk tinggi, S untuk letak).']), 'Pemanjat: panjat pasir, pasang tangga di tepi lubang. Penyelam: berenang. Jurutera: baiki lif.'].filter(Boolean).map(T).join(' '); fokus('cont');
  }
  function start(o) { init(o && o.type ? {} : o); S.on = true; for (const s of document.querySelectorAll('.screen')) s.hidden = true; document.body.classList.add('playing'); document.body.classList.remove('menang', 'khemah'); $('say').classList.remove('on'); tajuk(false); papar(''); peta(false); tutupKad(true); hud(); icons(document.body); }
  // Butang yang membuang pusingan perlu ditekan dua kali
  let pasti = null; function lupa() { if (pasti) pasti.b.textContent = pasti.t; pasti = null; }
  function duaKali(id, soal, f) { $(id).addEventListener('click', () => { const b = $(id); if (pasti && pasti.b === b) { lupa(); return f(); } lupa(); pasti = { b, t: b.textContent }; b.textContent = T(soal); }); }
  const fokus = (id) => { if (!isTouch()) $(id).focus(); };   // papan kekunci: butang utama terus sedia
  // Ketukan yang membuka skrin tak boleh sekali gus menekan butang yang muncul di bawah jari
  let ditekan = 0, dibuka = 0; addEventListener('pointerdown', (e) => { ditekan = e.timeStamp; }, true); addEventListener('click', (e) => { if (e.detail && dibuka > ditekan) { e.stopPropagation(); e.preventDefault(); } }, true);
  function buka(id, f) { const baru = $(id).hidden; if (baru) dibuka = performance.now(); lupa(); for (const s of LAYAR) s.hidden = s.id !== id; icons($(id)); if (baru) fokus(f); }
  function rumah(nama) {   // balik ke khemah, bersama pusingan yang disimpan jika ada
    if (P.simpan) sambung(true); else start(); S.khemah = P.simpan ? 'sambung' : 'mula'; S.tunggu = 0; S.tabir = 1; document.body.classList.add('khemah');
    // berdiri di tepi, supaya pintu dan tingkap semua nampak
    for (const [i, x] of [20.2, 21.6].entries()) Object.assign(S.players[i], { x, y: TOP, face: -1 }); S.look = -1; const [x, y] = camTuju(); S.cam = { x, y }; hud(); tajuk(nama === true);
  }
  // Nama permainan muncul sekejap di langit, dan hilang bila pemain mula berjalan
  let tajukT = -1, ketukTajuk = 0; function tajuk(v) { tajukT = v ? 7 : -1; $('tajuk').classList.toggle('on', v); }
  $('tajuk').addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (tajukT < 0) return; tajukT = S.tunggu + 5; if (++ketukTajuk % 5) return; S.tari = S.t || 0.01; S.ketuk = -1; bits('star', me().x, me().y - 1.2, 12, 5, 8); sfx('gem', 0.7, 1.4);
    if (!P.rahsia.tajuk) { P.rahsia.tajuk = 1; P.permata += 5; tulis(); hud(); }
  });
  function bengkel() {
    $('b-n').textContent = P.permata; $('b-g').innerHTML = Object.entries(BENGKEL).map(([k, [ic, n, ket, h]]) => `<div class="kad"><i class="ic" data-s="${ic}" data-z="40"></i><span><b>${T(n)}</b>${T(ket)}</span>${P.beli[k] ? `<em>${T('Dah ada')}</em>` : `<button data-k="${k}" class="${P.permata >= h ? 'go' : ''}" ${P.permata >= h ? '' : 'disabled'} aria-label="${T(`Beli ${n}, ${h} permata`)}"><i class="ic" data-s="gem_blue" data-z="22"></i>${h}</button>`}</div>`).join(''); buka('s-bengkel', 'b-b');
  }
  $('b-g').addEventListener('click', (e) => { const b = e.target.closest('button'), k = b && b.dataset.k; if (!k || P.beli[k] || P.permata < BENGKEL[k][3]) return; P.permata -= BENGKEL[k][3]; P.beli[k] = 1; tulis(); sfx('gem', 0.6); pakai(); bengkel(); });
  function pakai() {   // barang yang dibeli terus berguna, termasuk dalam pusingan yang disimpan
    if (S.khemah === 'tamat') return; const h = HATI + (P.beli.hati ? 1 : 0), d = h - S.maxHati; S.beli = { ...P.beli }; S.maxHati = h; S.maxTangga = TANGGA + (P.beli.tangga ? 2 : 0); S.kuasa = P.beli.sejuk ? 0.9 : 1; for (const p of S.players) p.hp += d; if (P.simpan) { P.simpan.beli = { ...P.beli }; tulis(); }
  }
  function papan() {
    $('l-g').innerHTML = Object.entries(LENCANA).map(([k, [ic, n, ket]]) => `<div class="kad${P.lencana[k] ? '' : ' no'}"><i class="ic" data-s="${ic}" data-z="38"></i><span><b>${T(n)}</b>${T(ket)}</span></div>`).join('');
    $('l-r').textContent = T(`Rekod: ${P.rekod.teras ? `${P.rekod.teras} teras${P.rekod.masa ? ` dalam ${jam(P.rekod.masa)}` : ''}` : 'belum ada'}.`) + (Object.keys(P.rahsia).length ? ' ' + T(`Rahsia: ${Object.keys(P.rahsia).length} daripada ${3 + ['kelapa', 'salam'].filter((k) => P.rahsia[k]).length}.`) : ''); buka('s-lencana', 'l-b');
  }
  function undur() { lupa(); for (const s of LAYAR) s.hidden = true; keys.clear(); hit.clear(); hud(); } for (const id of ['b-b', 'l-b', 'm-solo']) if ($(id)) $(id).addEventListener('click', undur);
  let penuhkan = true; addEventListener('pointerup', () => { if (penuhkan) { penuhkan = false; goLandscape(); } }, true); $('keluar').addEventListener('click', () => { if (!N) return rumah(); pause(false); N.khemah(); });   // skrin penuh pada sentuhan pertama
  duaKali('again', 'Buang pusingan lama?', () => { const h = hasil(bayar(S, S.bank), []); rumah(); papar(h); });
  duaKali('padam', 'Padam semua kemajuan?', () => { const b = P.bisu; P = kosong(); try { localStorage.removeItem(BUKA); } catch (e) { /* tiada simpanan */ } P.bisu = b; learned = false; tulis(); rumah(true); });
  $('cont').addEventListener('click', () => pause(false)); $('menu').addEventListener('click', () => pause(true));
  const teman = () => { $('teman').textContent = T(P.rakan ? 'Rakan: ikut' : 'Rakan: tunggu'); }; teman(); $('teman').addEventListener('click', () => { P.rakan = S.rakan = !P.rakan; tulis(); teman(); });
  $('bahasa').textContent = T.lain; $('bahasa').lang = T.kini === 'ms' ? 'en' : 'ms'; $('bahasa').hidden = !!N; $('bahasa').addEventListener('click', T.tukar);   // main ramai: tukar bahasa di skrin bilik, sebab halaman dimuat semula
  const bunyi = () => { $('mute').textContent = T(muted ? 'Bunyi: tutup' : 'Bunyi: buka'); }; bunyi(); $('mute').addEventListener('click', () => { muted = P.bisu = !muted; tulis(); bunyi(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !layar()) { if (!S.khemah) potret(); pause(true); } }); addEventListener('pagehide', () => { if (!S.khemah) potret(); });

  let last = performance.now(), auto = true;
  function loop(now) {
    const dt = clamp((now - last) / 1000, 0, 0.033);   // bingkai pertama boleh bertarikh sebelum halaman siap
    last = now;
    if (A && F && atlas.complete && far.complete && far.naturalWidth) {
      if (!sheet) { sheets(); rumah(true); if (N) N.sedia(); else if ($('s-mula')) { S.tabir = 0; buka('s-mula', 'm-solo'); } }
      if (auto) { if (S.on && (N ? N.main : !layar() && !petaBuka() && !kadBuka())) update(dt); else hit.clear(); }   // main ramai tak berhenti bila menu dibuka
      draw(); if (S.on) hudTick();
    }
    requestAnimationFrame(loop);
  }
  if (N) N.pasang({ get S() { return S; }, get L() { return L; }, me, step, action, hurt, camera, hud, icons, start, mkFoe, mkItem, isyarat: guide, release, kenaLava, liftStep, killFoe, wet, LAKE, PANEL, TOP, sfx, bits, amaran, $, tap, aim, clamp, dist, HATI, bantuStep, rancangStep, aimBantu, pindah, muat, seru, catatTapak, larianAkhir, KHEMAH_X, pesan, pesanKini, mahir, bukaPenuh, cubaLagi,
    selesai: () => hit.clear(), belajar: (v) => { learned = v; }, sebagai(i, arah, f) { const c = S.cur; S.cur = i; pinjam = arah; try { f(); } finally { S.cur = c; pinjam = null; } } });
  requestAnimationFrame(loop);
  window.__lb = { kadDiam() { for (const k in KAD) kenal.add(k); tutupKad(true); }, cariJalan, hujung, urutJalan, rancang, barang, pindah, kumpul, diKumpul, turun, masa, PINTU, lawat, perluTukar, tunjuk, kerjaLawat, mulaBaru, set lawatan(v) { lawatan = v; }, ketul, KETUL, caught, LAMA, terkurung, gambarAksi, GUA, KHEMAH,  get S() { return S; }, get L() { return L; }, get P() { return P; }, start, sambung, potret, rumah, satuRekod, BENGKEL, LENCANA, update, openDoor, LIFT, KUNCI3, MANGGA, GERBANG, WARNA, kawasan, penghuni, KERJA_IDS, LAMA3, keluarBawah, diBawah, HAIWAN, BENIH, TANAM, STESEN, SUAR, basah: inLake, TIANG, BARA, BATU, RUMAH, PASANG, TUAS, PADANG, mulaKerja, siapKerja, oborKerja, kerjaSasaran, sasaran, lantai, guide, set belajar(v) { learned = v; }, isyarat, tapak, PAGAR, nextStep, wayOut, papanTanda, grabCore, set auto(v) { auto = v; }, keys, hit, action, tileAt, solid, hits, bank, core, REST, swap, LW, LH, boom, breakTile, setLava: (v) => { S.lava = v; } };
})();
