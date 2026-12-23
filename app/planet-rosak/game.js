// PLANET ROSAK · platformer co-op tanpa pengkhianat
// Empat kru terkandas di planet asing, setiap seorang ada kebolehan sendiri.
// Kumpul bahagian meriam dari lima biom dan ruang bawah tanah, siapkan tugasan,
// atasi bencana, kemudian pertahankan pangkalan daripada Raksasa Teras.
// Aset: Kenney New Platformer Pack (CC0).
'use strict';
(() => {
  const ASSET = window.PR_ASSETS || {};
  const img = (k, f) => { const i = new Image(); i.src = ASSET[k] || 'assets/' + f; return i; };
  const atlas = img('atlas', 'atlas.png');
  const bgHills = img('hills', 'bg_fade_hills.png');
  const bgTrees = img('trees', 'bg_fade_trees.png');
  const bgClouds = img('clouds', 'bg_clouds.png');
  let A = ASSET.map || null;
  if (!A) fetch('assets/atlas.json').then((r) => r.json()).then((j) => { A = j; });

  // ---------- Bunyi ----------
  const SFX = {};
  for (const n of ['jump', 'coin', 'hurt', 'magic', 'select', 'throw', 'bump', 'gem', 'disappear']) {
    const a = new Audio(); a.preload = 'auto'; a.src = (ASSET.sfx && ASSET.sfx[n]) || `assets/sfx_${n}.ogg`; SFX[n] = a;
  }
  let muted = false;
  function sfx(n, v = 0.5) {
    if (muted || !SFX[n]) return;
    try { const a = SFX[n].cloneNode(); a.volume = v; a.play().catch(() => {}); } catch (e) { /* tiada audio */ }
  }

  // ---------- Kanvas ----------
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const dark = document.createElement('canvas'), dctx = dark.getContext('2d');
  let VW = 0, VH = 0, TS = 40, DPR = 1;
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  const isTouch = () => document.body.classList.contains('touch');
  let rot = false;   // telefon dipegang menegak: paparan dipusing 90 darjah supaya sentiasa landskap
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    rot = isTouch() && innerHeight > innerWidth;
    const w = rot ? innerHeight : innerWidth, h = rot ? innerWidth : innerHeight, root = document.documentElement.style;
    root.setProperty('--vw', w / 100 + 'px'); root.setProperty('--vh', h / 100 + 'px');
    for (const [c, on] of [['rot', rot], ['short', h <= 340], ['low', h <= 420]]) document.body.classList.toggle(c, on);
    VW = Math.floor(w * DPR); VH = Math.floor(h * DPR);
    cv.width = VW; cv.height = VH; dark.width = VW; dark.height = VH;
    TS = Math.round(Math.max(24 * DPR, Math.min(VH / 14, VW / 19)));
  }
  addEventListener('resize', resize); resize();
  // Skrin penuh dan kunci landskap di mana pelayar benarkan (Android). Kalau tidak (iPhone), pusingan di atas mengambil alih.
  async function goLandscape() {
    if (!isTouch()) return;
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
    } catch (e) { /* tak disokong */ }
  }

  // ---------- Peta ----------
  // Peta dilukis dengan tangan, satu aksara satu jubin. Hab kapal di tengah, lima poket biom di sekeliling,
  // setiap poket ada ruang bawah tanah dan laluan menegak sendiri:
  //   Salji: Rekahan Ais -> Gua Ais (lantai ais licin) -> Tasik Bawah Tanah
  //   Gurun: Lubang Pasir (platform kayu di kiri = perlahan dan selamat, terjun di kanan = laju) -> Lombong.
  //     Tiga langkah belajar bom: bata lantai dekat peti bom -> bata lantai di atas lombong dalam -> pintu bata selepas duri.
  //     Pintu bata x=47 ke Bilik Purba ialah jalan pintas: Si Kuat boleh letupkan, atau ia terbuka bila bahagian Gurun dihantar.
  //   Padang: Aci Tengah -> Bilik Purba -> Gua Kristal
  //   Hutan Ungu: Menara Suar (gerbang di bawah), Lekuk Banjir dan Bilik Harta di bawah tanah
  //   Gunung Berapi: kawah, Lubang Lava -> Gua Lava -> Lautan Lava
  // Jubin:  ^ duri  # batu  n s g p d tanah biom  i ais  Z bata menara  B bata boleh letup  V pintu harta
  //         Y bata latar (tak pejal)  = platform sehala  H tangga  ~ air  w lekuk boleh banjir  L lava  S spring
  // Penanda (diganti dengan ruang kosong): K pintu kapal  P panel  W pemberat  D peti bom  C Lif Kargo
  //   A lampu suar  J injap  1-4 tuas  Q R U mesin  T suar  X suis  h u v b $ % l f tempat bahagian kapal
  //   m a e c z y k o r q t x j musuh
  const MAP = [
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#..........................................................................................................................#',
    '#......................................................................................A.h.................................#',
    '#..................................................................................=H======................................#',
    '#...................................................................................HYYYY..................................#',
    '#..h................................................................................HYYYY..................................#',
    '#.====..............................................................................HYYYY..................................#',
    '#...............................................G...................................HYYYY..................................#',
    '#.Q............................................=H=..................................HYYYY..................................#',
    '#nnn............................................H...................................HYYYY....................h....T........#',
    '#nnnnn..........................................H...................................HYYYY....................dd..dd........#',
    '#nnnnnnn............T.....................R.....H...................................HppppppT...............dddd..dddd....f.#',
    '#nnnnnnnnn......m..nn.........T..........sss....H..................................pppppppppp............ddddddLLdddddHdddd#',
    '#nnnnnnnnn....nnnnnnnnn......sss.......sssssss..H..............................X.pppppppppppppp........dddddddddddddddHdddd#',
    '#nnnnnnnnn==..nnnnnnnnnnn..ssssss===..ssssssssssH.D........K.......P.W.........ppppppppppppppppppo...dddddddddddddddddHdddd#',
    '#nnnnnnnnn....nnnnnnnnnnnssssssss.....ssssssssssggggggggggggggggggggggg====ggppppppppppppppppppppppdddddddddddddddddddHdddd#',
    '#nnnnnnnnn..==nnnnnnnnnnnssssssss==...ssssssssssggggggggggggggggggggggg==..ggppppppppppppppppppppppdddddddddddddddddddHdddd#',
    '#nnnnnnnnn....nnnnnnnnnnnssssssss.....ssssssssssggggggggggggggggggggggg....ggppppppppppppppppppppppddddd...#..#......dHdddd#',
    '##########==..###################==...#################################..==#############################...#..#......#H#####',
    '##########....###################.....#################################....#############################......#......#H#####',
    '##########..==###################==...#################################==..#############################.............#H#####',
    '####....##....###################.....#################################....########...#...#...########................H...##',
    '#........#==..###################==...###########......#........#........==########...#.......########................H...##',
    '#..............###########...................####......#........#..........########...........########................H...##',
    '#..............###..######.......==......z...####......................==..########...........########................H...##',
    '#..............................................B...................................................###..==.........y..H...##',
    '#................................==............B.........................==............y..............................H...##',
    '#f.............U....T..X......c.....S..D.....T.B...D..1..2..3..4....C.................................................H...##',
    '###......iiiiii############BB############BBB###########################==..#######.....................T..............H...##',
    '#...==..###################..############.b.###########################....########wwwwwwwww##############LL###.......H...##',
    '#~~~~~~~##################.==..######################..........########..==#########wwwwwww=ww#....#############.l....H...##',
    '#~~~~~~~##################$................##########..........########....##########wwwww#wwwV....################...Hl..##',
    '#~~~~~~~######################.............#######.....................==..###########www##wwwV.v.v################..###..##',
    '#~~~~~~~#######################............B..#####........................########################################..###.l##',
    '#~u~~~~~########################...........B.%#####.....====....q........==########################################..#######',
    '####~~~~########################...##..#############BBB........====........########################################..#######',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##^^#############BBB................==..########################################LL#######',
    '#~~~~~~~~~~~~~~~j~~~~~~~~~~~j~~~~~~#################BbB.....X......T.......########################################LL#######',
    '#~J~~~u~~~~~~~~~~~~~~~~~~~~~~~~~~~~################################################################################LL#######',
    '############################################################################################################################',
    '############################################################################################################################'
  ];
  const LW = MAP[0].length, LH = MAP.length;
  const SOLID = '#nsgpdiZB';
  const TERRAIN = '#nsgpdiZYBVH=~wLS^.';
  const ENEMY_CH = { m: 'mouse', a: 'snail', e: 'worm_normal', c: 'slime_normal', z: 'bee', y: 'fly', k: 'ladybug', o: 'frog', r: 'slime_fire', q: 'slime_spike', t: 'worm_ring', x: 'fish_blue', j: 'fish_yellow' };
  const SPOT_CH = { h: 'high', u: 'water', v: 'vault', b: 'brick', $: 'plug', '%': 'door', l: 'lava', f: 'far' };
  const MARK = {}, BASE = [], ENEMY_AT = [];
  for (let y = 0; y < LH; y++) {
    const row = [];
    for (let x = 0; x < LW; x++) {
      const c = MAP[y][x];
      if (TERRAIN.includes(c)) { row.push(c); continue; }
      const wet = MAP[y][x - 1] === '~' || MAP[y][x + 1] === '~';
      row.push(wet ? '~' : '.');
      if (ENEMY_CH[c]) ENEMY_AT.push([ENEMY_CH[c], x, y + 1]);
      else (MARK[c] = MARK[c] || []).push([x + 0.5, y + 1]);
    }
    BASE.push(row);
  }
  const mk = (c) => ({ x: MARK[c][0][0], y: MARK[c][0][1] });
  // Baris permukaan setiap lajur (untuk latar gua, cahaya dan peta). Lubang dan aci ikut jiran.
  const GS = [];
  for (let x = 0; x < LW; x++) { let y = 0; while (y < LH - 1 && !'#nsgpdi'.includes(BASE[y][x])) y++; GS.push(y); }
  for (let x = 0; x < LW; x++) if (GS[x] > 24) {
    let a = x, b = x; while (a > 0 && GS[a] > 24) a--; while (b < LW - 1 && GS[b] > 24) b++;
    GS[x] = Math.max(GS[a], GS[b]);
  }
  let L = [], L0 = [];
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L[y][x] = c; };
  const biomeChar = (x) => x <= 24 ? 'n' : x <= 47 ? 's' : x <= 76 ? 'g' : x <= 98 ? 'p' : 'd';
  function buildLevel() {
    L = BASE.map((r) => r.slice());
    L0 = L.map((r) => r.slice());
  }
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= LW || y >= LH) ? '#' : L[y][x];

  const ZONES = [ // [nama, x0, y0, x1, y1] (jubin, termasuk)
    ['Pangkalan', 52, 0, 66, 20], ['Menara Suar', 83, 0, 90, 16],
    ['Rekahan Ais', 10, 19, 13, 27], ['Lubang Pasir', 33, 19, 37, 27], ['Aci Tengah', 71, 21, 74, 26], ['Lubang Lava', 118, 15, 118, 25],
    ['Tasik Bawah Tanah', 1, 33, 8, 44], ['Terowong Bawah Air', 9, 40, 34, 44], ['Gua Ais', 1, 22, 24, 34], ['Lombong', 25, 22, 47, 40], ['Bilik Purba', 48, 22, 76, 34],
    ['Gua Kristal', 48, 35, 76, 44], ['Bilik Harta', 95, 34, 98, 38], ['Lekuk Banjir', 77, 22, 98, 39], ['Lautan Lava', 99, 35, 122, 44], ['Gua Lava', 99, 22, 122, 34],
  ];
  function zoneName(x, y) {
    for (const [n, x0, y0, x1, y1] of ZONES) if (x >= x0 && x < x1 + 1 && y >= y0 && y < y1 + 1) return n;
    return x < 25 ? 'Padang Salji' : x < 48 ? 'Gurun' : x < 77 ? 'Padang' : x < 99 ? 'Hutan Ungu' : 'Gunung Berapi';
  }

  // ---------- Role ----------
  const ROLES = [
    { id: 'pemanjat', name: 'Pemanjat', col: 'yellow', hex: '#f6b83c', jump: 3.6, speed: 6.4, can: 'Panjat tangga, lompat paling tinggi' },
    { id: 'jurutera', name: 'Jurutera', col: 'green', hex: '#3fc98a', jump: 2.6, speed: 6, can: 'Tarik tuas, baiki enjin, nampak wayar' },
    { id: 'kuat', name: 'Si Kuat', col: 'pink', hex: '#ff6f91', jump: 2.5, speed: 5.6, can: 'Angkat bom dan pemberat' },
    { id: 'penyelam', name: 'Penyelam', col: 'purple', hex: '#9b7bff', jump: 2.6, speed: 6, can: 'Berenang dan menyelam' },
  ];
  const GRAV = 34;
  const ROUND = 480;
  const PARTS_NEED = 6;
  const SPRING_H = 7.5;

  // Tempat bahagian kapal muncul, ikut siapa yang boleh sampai (dari penanda peta)
  const SPOTS = {};
  for (const [c, cat] of Object.entries(SPOT_CH)) SPOTS[cat] = (MARK[c] || []).map(([x, y]) => [x, y]);
  // Setiap lajur beri satu bahagian; bahagian keenam datang terakhir (sementara dari lajur rawak, sehingga Bilik Purba dibina semula)
  const COLS = [['salji', 24], ['gurun', 47], ['padang', 76], ['hutan', 98], ['gunung', LW]];
  const colOf = (x) => COLS.find(([, x1]) => x < x1 + 1)[0];
  const SPOT_HINT = { plug: 'bawah lantai bata: bom, atau Penyelam ikut terowong', door: 'lombong dalam, di sebalik pintu bata', high: 'di tempat tinggi', water: 'di dasar tasik', vault: 'pintu berkunci, Jurutera buka dengan tuas', brick: 'tertimbus dalam bata', lava: 'atas pulau di Lautan Lava', far: 'di hujung peta' };
  const TORCH_SPOTS = MARK.T, PLATE_SPOTS = MARK.X;
  const MACHINES = [
    { id: 'm_salji', name: 'Penjana Salji', ...mk('Q') },
    { id: 'm_gurun', name: 'Pam Gurun', ...mk('R') },
    { id: 'm_gua', name: 'Penapis Gua', ...mk('U') },
  ];
  const ITEM_NAME = {
    bomb: 'bom', weight: 'pemberat',
    gem_blue: 'kristal biru', gem_red: 'kristal merah', gem_green: 'kristal hijau', gem_yellow: 'kristal kuning',
    key_red: 'kunci enjin merah', key_blue: 'kunci enjin biru', saw: 'gear meriam', spring: 'spring pendarat',
  };
  // Role yang paling sesuai untuk setiap tugasan (ditunjuk dalam panel supaya pasukan tahu siapa pergi)
  const WHO = { water: ['penyelam'], brick: ['kuat'], plug: ['kuat', 'penyelam'], door: ['kuat'], vault: ['jurutera'], high: ['pemanjat'], lava: [], far: [], obor: [], mesin: ['jurutera'], suis: ['kuat'] };
  const PART_KINDS = ['gem_blue', 'gem_red', 'gem_green', 'gem_yellow', 'key_red', 'key_blue', 'saw', 'spring'];
  const DOOR = mk('K');
  const SHIP = { x0: DOOR.x - 7.5, x1: DOOR.x + 6.5, door: DOOR.x, y: DOOR.y };
  const CHUTE = { x: SHIP.door, y: SHIP.y };
  const LEVERS = ['1', '2', '3', '4'].map(mk), LEVERS_X = LEVERS.map((l) => l.x);
  const PANEL = mk('P'), LAMP = mk('A'), VALVE = mk('J'), WEIGHT = mk('W');
  const DISPENSERS = MARK.D.map(([x, y]) => ({ x, y })), DISPENSER = DISPENSERS[0];
  const CHUTES = [{ x: SHIP.door, y: SHIP.y, name: 'pangkalan' }, { ...mk('C'), name: 'Lif Kargo' }];
  const SHAFT_BLOCK = [71, 23, 74, 24];
  // Pertarungan boss di hab: meriam di hujung timur kapal, Menara Pandu untuk Pemanjat, boss atas titi Aci Tengah
  const PERCH = mk('G'), LOADER = { x: Math.floor(SHIP.door) + 4.5, y: SHIP.y };
  const BOSS = { x: 73, w: 3, h: 2.5, wall: 70.6, ground: SHIP.y };
  const REWARD = { obor: ['shield', 5, '+5 perisai', 'Perisai pangkalan +5'], mesin: ['ammo', 1, '+1 peluru', 'Peluru meriam +1'], suis: ['weak', 8, '-8 HP boss', 'Boss lemah: -8 nyawa'] };   // bata yang muncul dalam Aci Tengah semasa Gempa

  // Musuh setiap biom (dari penanda peta); julat ronda dikira dari lantai dan dinding
  const FLY = { bee: 1, fly: 1 }, SWIM = { fish_blue: 1, fish_yellow: 1 };
  const ENEMY_DEFS = ENEMY_AT.map(([kind, x, y]) => {
    const r = y - 1;
    const ok = (cx) => {
      const c = BASE[r][cx];
      if (FLY[kind]) return c === '.';
      if (SWIM[kind]) return c === '~';
      return c === '.' && '#nsgpdiZ='.includes(BASE[y][cx]) && BASE[y - 2][cx] !== '=';   // bukan atas bata yang boleh pecah, dan bukan di kaki tangga platform
    };
    let a = x, b = x;
    while (a > x - 8 && ok(a - 1)) a--;
    while (b < x + 8 && ok(b + 1)) b++;
    return [kind, a + 0.5, b + 0.5, y];
  });
  const STOMP = { mouse: 'mouse_rest', snail: 'snail_shell', worm_normal: 'worm_normal_rest', slime_normal: 'slime_normal_flat', ladybug: 'ladybug_rest', frog: 'frog_rest', worm_ring: 'worm_ring_rest' };
  function enemyFrames(k) {
    if (FLY[k]) return [k + '_a', k + '_b'];
    if (SWIM[k]) return [k + '_swim_a', k + '_swim_b'];
    if (k.startsWith('worm')) return [k + '_move_a', k + '_move_b'];
    if (k === 'frog') return ['frog_idle', 'frog_jump'];
    return [k + '_walk_a', k + '_walk_b'];
  }

  let S = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function init() {
    buildLevel();
    const players = ROLES.map((role, i) => ({
      role, x: SHIP.door - 3 + i * 1.3, y: SHIP.y, vx: 0, vy: 0, face: 1, ground: false, climb: false, swim: false,
      carry: null, ...Object.fromEntries(['check', 'dry', 'home'].map((k) => [k, { x: SHIP.door - 3 + i * 1.3, y: SHIP.y }])), checkT: 0, hitT: 0, anim: 0, coyote: 0, falls: 0, springT: 0,
    }));
    const targets = shuffle(['harta', 'm_salji', 'm_gurun', 'm_gua']);
    S = {
      players, cur: 0, time: 0, over: false, started: false, won: false, launchT: 0,
      items: [mkItem('weight', WEIGHT.x, WEIGHT.y, { home: true })],
      levers: LEVERS.map((l, i) => ({ x: l.x, y: l.y, n: i + 1, on: false, target: targets[i] })),
      orders: [], torches: [], plates: [], nextOrder: 2, orderSeq: 0, parts: 0,
      crisis: null, nextCrisis: 55, crisisBag: [], crisesFixed: 0,
      done: 0, failed: 0, colDone: {}, prep: { shield: 0, ammo: 0, weak: 0 }, boss: null, bombT: DISPENSERS.map(() => 0), fx: [], toastT: 0, shake: 0,
      enemies: ENEMY_DEFS.map(([kind, x0, x1, y], i) => ({ kind, x: rnd(x0, x1), y, by: y, x0, x1, dir: i % 2 ? 1 : -1, sp: rnd(1.2, 2), t: rnd(0, 6), flat: 0, hop: 0, vy: 0 })),
      cam: { x: SHIP.door, y: SHIP.y - 4 },
    };
    DISPENSERS.forEach((d, i) => spawnBomb(i));
  }
  function mkItem(kind, x, y, extra = {}) {
    return { kind, x, y, vx: 0, vy: 0, spawn: { x, y }, lit: 0, ground: false, gone: false, ...extra };
  }
  function spawnBomb(i) { const d = DISPENSERS[i]; S.items.push(mkItem('bomb', d.x, d.y, { bomb: true, home: i })); }

  // ---------- Tugasan ----------
  const busySpots = () => S.orders.filter((o) => o.spot).map((o) => o.spot.join());
  // Tempat bahagian yang boleh muncul sekarang: lajur yang belum selesai dahulu, dan bahagian keenam hanya selepas kelima-lima lajur
  function partChoices() {
    const busy = busySpots(), active = S.orders.filter((o) => o.spot).map((o) => colOf(o.spot[0]));
    const undone = COLS.map((c) => c[0]).filter((c) => !S.colDone[c]);
    return Object.entries(SPOTS).flatMap(([c, list]) => list.map((s) => [c, s])).filter(([, s]) => {
      const col = colOf(s[0]), pocket = pocketAt(s);
      return !active.includes(col) && (!undone.length || undone.includes(col)) && !busy.includes(s.join()) && !(pocket && pocketBusy(pocket));
    });
  }
  function newOrder() {
    const partsActive = S.orders.filter((o) => o.type === 'hantar').length;
    const need = PARTS_NEED - S.parts - partsActive;
    const kinds = ['obor', 'mesin', 'suis'];
    const choices = need > 0 ? partChoices() : [];
    if (choices.length) kinds.push('hantar', 'hantar', 'hantar');
    const active = S.orders.map((o) => o.type);
    let type;
    for (let i = 0; i < 14; i++) {
      type = pick(kinds);
      if (type === 'mesin' && active.filter((t) => t === 'mesin').length >= 2) continue;
      if (type === 'suis' && active.includes('suis')) continue;
      if (type !== 'hantar' && active.filter((t) => t === type).length >= 1) continue;
      if (type === 'hantar' && partsActive >= 2) continue;
      break;
    }
    const id = ++S.orderSeq;
    if (type === 'hantar') {
      const used = S.orders.filter((o) => o.item).map((o) => o.item.kind);
      const kind = pick(PART_KINDS.filter((k) => !used.includes(k)));
      const col = pick([...new Set(choices.map(([, s]) => colOf(s[0])))]);
      const [cat, spot] = pick(choices.filter(([, s]) => colOf(s[0]) === col));
      const item = mkItem(kind, spot[0], spot[1], { order: id, part: true });
      if (pocketAt(spot)) restorePocket(pocketAt(spot));
      S.items.push(item);
      S.orders.push({ id, type, item, spot, cat, t: 180, max: 180, reward: 'meriam',
        text: `Bawa ${ITEM_NAME[kind]}`, hint: `${zoneName(spot[0], spot[1] - 0.5)} · ${SPOT_HINT[cat]}`, icon: kind, who: WHO[cat] });
    } else if (type === 'obor') {
      const free = TORCH_SPOTS.filter((s) => !S.torches.some((t) => t.x === s[0] && !t.lit));
      const s = pick(free); const torch = { x: s[0], y: s[1], lit: false, order: id };
      S.torches = S.torches.filter((t) => !(t.x === s[0] && t.lit)); S.torches.push(torch);
      S.orders.push({ id, type, torch, t: 80, max: 80, reward: REWARD.obor[2], text: 'Nyalakan suar', hint: zoneName(s[0], s[1] - 0.5), icon: 'torch_off', who: WHO.obor });
    } else if (type === 'mesin') {
      const free = MACHINES.filter((m) => !S.orders.some((o) => o.machine === m));
      const m = pick(free);
      S.orders.push({ id, type, machine: m, t: 100, max: 100, reward: REWARD.mesin[2], text: `Hidupkan ${m.name}`, hint: `${zoneName(m.x, m.y - 0.5)} · tuas di Bilik Purba dulu`, icon: 'block_exclamation', who: WHO.mesin });
    } else {
      const s = pick(PLATE_SPOTS); const plate = { x: s[0], y: s[1], hold: 0, order: id };
      S.plates.push(plate);
      S.orders.push({ id, type, plate, t: 100, max: 100, reward: REWARD.suis[2], text: 'Pemberat atas suis', hint: `${zoneName(s[0], s[1] - 0.5)} · pemberat di tepi pangkalan`, icon: 'switch_red', who: WHO.suis });
    }
    sfx('select', 0.4);
  }
  // Kumpulan bata bagi setiap tempat bahagian, dibaca dari peta: bata terdekat dan semua yang bersambung dengannya.
  const POCKETS = {};
  for (const cat of ['brick', 'plug', 'door']) for (const [sx0, sy0] of SPOTS[cat]) {
    const cx = Math.floor(sx0), cy = sy0 - 1, cells = [], todo = [], seen = new Set();
    for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (BASE[y][x] === 'B') todo.push([x, y]);
    while (todo.length) {
      const [x, y] = todo.pop(), k = x + ',' + y; if (seen.has(k) || BASE[y][x] !== 'B') continue;
      seen.add(k); cells.push([x, y]); todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const xs = [...cells.map((c) => c[0]), cx], ys = [...cells.map((c) => c[1]), cy];
    // Bata lantai menutup jalan ke lombong dalam, jadi seluruh lombong dalam mesti kosong sebelum ia muncul semula
    const box = cat === 'plug' ? [25, 33, 46, 41] : [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    POCKETS[[sx0, sy0].join()] = { cells, box };
  }
  const pocketAt = (s) => POCKETS[s.join()];
  // Bata tak muncul semula selagi ada watak di ruang itu
  const pocketBusy = ({ box: [x0, y0, x1, y1] }) => S.players.some((p) => p.x + 0.4 > x0 && p.x - 0.4 < x1 + 1 && p.y > y0 + 0.01 && p.y - 1.4 < y1 + 1);
  const restorePocket = ({ cells }) => { for (const [x, y] of cells) L[y][x] = 'B'; };
  // Jalan pintas: pintu bata antara Lombong dan Bilik Purba (terus ke Lif Kargo)
  const GATE = [30, 31, 32].map((y) => [47, y]);
  const gateShut = () => GATE.some(([x, y]) => tileAt(x, y) === 'B');
  function openGate() { for (const [x, y] of GATE) if (tileAt(x, y) === 'B') { L[y][x] = '.'; puff(x + 0.5, y + 0.5, '#b0623a', 5); } }
  function completeOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.done++;
    if (o.type === 'hantar') {
      S.parts++;
      const col = colOf(o.spot[0]), short = col === 'gurun' && gateShut();
      S.colDone[col] = (S.colDone[col] || 0) + 1;
      if (short) openGate();
      toast(S.parts >= PARTS_NEED ? 'Meriam lengkap! Raksasa Teras sedang bangun...' : `Bahagian meriam dipasang: ${S.parts}/${PARTS_NEED}${short ? '. Jalan pintas Lombong ke Lif Kargo dibuka!' : ''}`);
      if (S.parts >= PARTS_NEED) startBoss();
    } else { const [k, v, , msg] = REWARD[o.type]; S.prep[k] += v; toast(`Tugasan siap: ${msg}`); }
    sfx('gem', 0.6);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
  }
  function failOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.failed++;
    if (o.item) { const h = S.players.find((p) => p.carry === o.item); if (h) h.carry = null; o.item.gone = true; }
    if (o.torch) S.torches = S.torches.filter((t) => t !== o.torch);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
    sfx('bump', 0.5); toast(o.type === 'hantar' ? 'Isyarat bahagian meriam hilang. Ia akan muncul di tempat lain.' : `Tugasan terlepas: ${o.text}`);
  }

  // ---------- Bencana ----------
  const CRISES = {
    banjir: { title: 'GUA BANJIR!', who: 'Penyelam', task: 'Penyelam: putar injap di dasar Tasik Bawah Tanah', role: 'penyelam' },
    gelap: { title: 'GERHANA!', who: 'Pemanjat', task: 'Pemanjat: nyalakan lampu di puncak Menara Suar (Hutan Ungu)', role: 'pemanjat' },
    panel: { title: 'ENJIN ROSAK!', who: 'Jurutera', task: 'Jurutera: baiki panel enjin di tepi pangkalan (tuas mati)', role: 'jurutera' },
    runtuh: { title: 'GEMPA BUMI!', who: 'Si Kuat', task: 'Si Kuat: letupkan batu yang tutup Aci Tengah', role: 'kuat' },
  };
  function startCrisis() {
    if (!S.crisisBag.length) S.crisisBag = shuffle(Object.keys(CRISES));
    const k = S.crisisBag.pop();
    S.crisis = { k, t: 45, penalised: false };
    if (k === 'runtuh') {
      openGate();   // gempa turut merekahkan pintu bata: Bilik Purba sentiasa ada jalan keluar walaupun Aci Tengah tertutup
      const [x0, y0, x1, y1] = SHAFT_BLOCK;
      fill(x0, y0, x1, y1, 'B');
      for (const p of S.players) if (hits(p.x, p.y, 0.4, 1.4)) {
        let y = y1 + 3; while (y < LH - 1 && L[y][Math.floor(p.x)] !== '=' && !solidTile(L[y][Math.floor(p.x)])) y++;
        p.y = y; p.vy = 0; p.check = { x: p.x, y };
      }
    }
    if (k === 'banjir') for (const p of S.players) if (p.role.id !== 'penyelam' && inWaterAt(p.x, p.y - 0.3)) respawn(p);
    sfx('hurt', 0.7); S.shake = 0.5;
  }
  // Bencana yang dibiarkan menghakis pangkalan untuk pertarungan boss, tetapi tak pernah lebih daripada 30
  function loseShield(why) {
    if (S.prep.shield <= -30) return;
    S.prep.shield = Math.max(-30, S.prep.shield - 5); toast(`${why}: perisai pangkalan -5`);
  }
  function fixCrisis() {
    if (!S.crisis) return;
    const k = S.crisis.k;
    if (!S.crisis.penalised) { S.prep.shield += 5; toast(`${CRISES[k].title.replace('!', '')} diatasi: perisai pangkalan +5`); } else toast('Bencana diatasi.');
    S.crisis = null; S.crisesFixed++; S.nextCrisis = S.time + rnd(55, 75);
    sfx('magic', 0.7);
  }
  const flooded = () => S.crisis && S.crisis.k === 'banjir';
  const panelOk = () => !(S.crisis && S.crisis.k === 'panel');
  const leverName = (l) => (l.target === 'harta' ? 'Harta' : MACHINES.find((m) => m.id === l.target).name);
  const leverFor = (target) => S.levers.find((l) => l.target === target);
  // Pintu harta: tuas membukanya dari luar. Dari dalam ia sentiasa terbuka bila watak menghampiri (walaupun Enjin Rosak),
  // dan ia tak tertutup selagi ada watak di ruang pintu.
  const VAULT = (() => { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (BASE[y][x] === 'V') { let y1 = y; while (BASE[y1 + 1][x] === 'V') y1++; return { x, y0: y, y1 }; } })();
  const atVaultDoor = (p) => p.y > VAULT.y0 && p.y - 1.4 < VAULT.y1 + 1 && Math.floor(p.x + 0.4 - 1e-6) >= VAULT.x && p.x < VAULT.x + 2.6;
  const vaultOpen = () => (panelOk() && leverFor('harta').on) || S.players.some(atVaultDoor);
  function shaftBlocked() {
    const [x0, y0, x1, y1] = SHAFT_BLOCK;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L[y][x] === 'B') return true;
    return false;
  }

  // ---------- Fizik ----------
  function solidTile(c) {
    if (SOLID.includes(c) || c === 'S') return true;
    if (c === 'V') return !vaultOpen();
    return false;
  }
  const P = () => S.players[S.cur];
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); if (S) S.toastT = 3; }
  function puff(x, y, col, n = 10) { for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 6, t: 0.6, col }); }

  function hits(x, y, hw, h, oneWayFrom) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6), y0 = Math.floor(y - h), y1 = Math.floor(y - 1e-6);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (solidTile(c)) return true;
      if (oneWayFrom !== undefined && oneWayFrom <= ty + 1e-3 && (c === '=' || (c === 'H' && tileAt(tx, ty - 1) !== 'H' && !solidTile(tileAt(tx, ty - 1))))) return true;
    }
    return false;
  }
  function moveBody(b, dt, hw, h, opts = {}) {
    let nx = b.x + b.vx * dt;
    if (hits(nx, b.y, hw, h)) {
      const step = Math.sign(b.vx) * 0.02; nx = b.x;
      while (step && !hits(nx + step, b.y, hw, h) && Math.abs(nx - b.x) < Math.abs(b.vx * dt)) nx += step;
      b.vx = 0;
    }
    b.x = nx;
    const prevY = b.y;
    let ny = b.y + b.vy * dt;
    b.ground = false;
    const oneWay = (b.vy > 0 && !opts.noOneWay) ? prevY : undefined;
    if (hits(b.x, ny, hw, h, oneWay)) {
      const step = Math.sign(b.vy) * 0.02; ny = b.y;
      while (step && !hits(b.x, ny + step, hw, h, oneWay) && Math.abs(ny - b.y) < Math.abs(b.vy * dt) + 0.02) ny += step;
      if (b.vy > 0) b.ground = true;
      b.vy = 0;
    }
    b.y = ny;
  }
  function inWaterAt(x, y) { const c = tileAt(Math.floor(x), Math.floor(y)); return c === '~' || (c === 'w' && flooded()); }
  const inLava = (x, y) => tileAt(Math.floor(x), Math.floor(y)) === 'L';
  const onLadder = (p) => tileAt(Math.floor(p.x), Math.floor(p.y - 0.3)) === 'H' || tileAt(Math.floor(p.x), Math.floor(p.y + 0.05)) === 'H';

  // Checkpoint terakhir yang masih selamat: kalau ia banjir atau tertutup bata, guna checkpoint kering terakhir, kemudian pangkalan
  function safeSpot(p) {
    const ok = (c) => !hits(c.x, c.y, 0.4, 1.4) && !inLava(c.x, c.y - 0.3) && (p.role.id === 'penyelam' || !inWaterAt(c.x, c.y - 0.7));
    return [p.check, p.dry].find(ok) || p.home;
  }
  function respawn(p, why) {
    if (p.hitT > 0) return;
    sfx('hurt', 0.5); puff(p.x, p.y - 0.7, '#fff');
    const c = safeSpot(p);
    if (p.carry) { const it = p.carry; it.x = c.x; it.y = c.y - 0.1; it.vx = it.vy = 0; p.carry = null; }
    p.x = c.x; p.y = c.y; p.check = { x: c.x, y: c.y }; p.vx = p.vy = 0; p.climb = false; p.hitT = 1; p.falls++;
    if (why && p === P()) toast(why);
  }

  // ---------- Input ----------
  const keys = new Set(), pressed = new Set();
  const stick = { x: 0, y: 0 };
  let touchJump = false, touchE = false;
  addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (!S || !S.started || S.over) { if (e.code === 'Enter') start(); return; }
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const down = (...c) => c.some((k) => keys.has(k));
  const tap = (...c) => c.some((k) => pressed.has(k));

  // ---------- Interaksi ----------
  const heavy = (it) => it.kind === 'bomb' || it.kind === 'weight';
  function nearestItem(p) {
    let best = null, bd = 1.3;
    for (const it of S.items) {
      if (it.gone || S.players.some((q) => q.carry === it)) continue;
      const d = dist(p.x, p.y - 0.5, it.x, it.y - 0.4); if (d >= 1.3) continue;
      const rank = it.part ? d - 1.3 : d;   // bahagian kapal didahulukan daripada bom di peti yang sama
      if (rank < bd) { bd = rank; best = it; }
    }
    return best;
  }
  function interactInfo(p) {
    const near = (o, r = 1.2) => dist(p.x, p.y, o.x, o.y) < r;
    const B = S.boss;
    if (B && B.intro <= 0 && B.dead <= 0) {
      if (near(LOADER, 1.6) && p.carry && p.carry.kind === 'bomb') {
        if (B.ammo >= 3) return { label: 'Meriam penuh (3/3). Jurutera kena tembak', act: () => sfx('bump', 0.3) };
        return { label: `Muat bom ke meriam (${B.ammo}/3)`, act: () => { const it = p.carry; p.carry = null; it.gone = true; B.ammo++; sfx('coin', 0.6); puff(LOADER.x, LOADER.y - 1, '#ffd166', 10); } };
      }
      if (near(PERCH, 1.1)) {
        if (p.role.id !== 'pemanjat') return { label: 'Hanya Pemanjat boleh tandakan titik lemah', act: () => sfx('bump', 0.3) };
        return { label: B.mark > 0 ? 'Tandakan semula titik lemah' : 'Tandakan titik lemah boss', hold: 1.5, act: () => { B.mark = 15; sfx('magic', 0.6); } };
      }
      if (near(PANEL, 1.4)) {
        if (p.role.id !== 'jurutera') return { label: 'Hanya Jurutera boleh tembak meriam', act: () => sfx('bump', 0.3) };
        if (B.ammo <= 0) return { label: 'Meriam kosong. Si Kuat kena muat bom', act: () => sfx('bump', 0.3) };
        return { label: `Tembak meriam (${B.ammo} peluru)${B.mark > 0 ? '' : ' · titik lemah belum ditanda'}`, act: fireCannon };
      }
    }
    const c = S.crisis;
    if (c) {
      const fixAt = c.k === 'banjir' ? VALVE : c.k === 'gelap' ? LAMP : c.k === 'panel' ? PANEL : null;
      if (fixAt && near(fixAt, 1.4)) {
        if (p.role.id !== CRISES[c.k].role) return { label: `Hanya ${CRISES[c.k].who} boleh baiki`, act: () => sfx('bump', 0.3) };
        const lbl = c.k === 'banjir' ? 'Putar injap' : c.k === 'gelap' ? 'Nyalakan lampu suar' : 'Baiki panel enjin';
        return { label: lbl, hold: c.k === 'panel' ? 3 : 2, act: fixCrisis };
      }
    }
    if (p.carry) {
      if (p.carry.kind === 'bomb') return { label: 'Letak bom (meletup 2 saat)', act: () => dropItem(p, true) };
      return { label: 'Letak ' + ITEM_NAME[p.carry.kind], act: () => dropItem(p, false) };
    }
    const it = nearestItem(p);
    if (it) {
      if (heavy(it) && p.role.id !== 'kuat') return { label: 'Terlalu berat. Hanya Si Kuat boleh angkat', act: () => sfx('bump', 0.3) };
      return { label: 'Ambil ' + ITEM_NAME[it.kind], act: () => { p.carry = it; it.lit = 0; sfx('select', 0.5); } };
    }
    for (const l of S.levers) if (near(l, 1)) {
      if (p.role.id !== 'jurutera') return { label: 'Hanya Jurutera boleh tarik tuas', act: () => sfx('bump', 0.3) };
      if (!panelOk()) return { label: 'Enjin rosak. Baiki panel di pangkalan dulu', act: () => sfx('bump', 0.3) };
      return { label: `Tarik tuas ${l.n}: ${leverName(l)}`, act: () => { l.on = !l.on; sfx('magic', 0.4); } };
    }
    for (const m of MACHINES) if (near(m, 1.3)) {
      const o = S.orders.find((q) => q.machine === m);
      if (!o) return { label: `${m.name}: tiada tugasan`, act: () => sfx('bump', 0.2) };
      const l = leverFor(m.id);
      if (!panelOk() || !l.on) return { label: `${m.name} belum ada kuasa. Jurutera kena tarik tuas yang betul`, act: () => sfx('bump', 0.3) };
      return { label: `Hidupkan ${m.name}`, act: () => { l.on = false; completeOrder(o); puff(m.x, m.y - 0.6, '#ffe066', 14); } };
    }
    return null;
  }
  function dropItem(p, light) {
    const it = p.carry; p.carry = null;
    it.x = p.x + p.face * 0.6; it.y = p.y - 0.05; it.vx = 0; it.vy = 0;
    if (hits(it.x, it.y, 0.3, 0.6)) it.x = p.x;
    if (light) { it.lit = 2; sfx('throw', 0.4); }
  }
  function throwItem(p) {
    if (!p.carry) return;
    const it = p.carry; p.carry = null;
    it.x = p.x; it.y = p.y - 1.2; it.vx = p.face * 4.5 + p.vx * 0.3; it.vy = -5;
    if (it.kind === 'bomb') it.lit = 2;
    sfx('throw', 0.5);
  }
  function explode(it) {
    sfx('disappear', 0.7); puff(it.x, it.y - 0.4, '#ffb347', 24); S.shake = 0.35;
    const seeds = [];
    for (let y = Math.floor(it.y - 4); y <= Math.floor(it.y + 2); y++) for (let x = Math.floor(it.x - 2.5); x <= Math.floor(it.x + 2.5); x++)
      if (tileAt(x, y) === 'B' && dist(x + 0.5, y + 0.5, it.x, it.y - 0.4) < 3.3) seeds.push([x, y]);
    while (seeds.length) {
      const [x, y] = seeds.pop(); if (tileAt(x, y) !== 'B') continue;
      L[y][x] = L0[y][x] === 'B' ? '.' : L0[y][x];
      puff(x + 0.5, y + 0.5, '#b0623a', 4);
      seeds.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (S.crisis && S.crisis.k === 'runtuh' && !shaftBlocked()) fixCrisis();
    for (const p of S.players) if (dist(p.x, p.y - 0.7, it.x, it.y) < 1.3) { p.vy = -9; p.vx = Math.sign(p.x - it.x || 1) * 6; }
    it.gone = true;
  }

  function switchTo(i) { if (!S || i < 0 || i > 3 || S.over || S.won) return; S.cur = i; sfx('select', 0.3); }

  // ---------- Boss: Raksasa Teras ----------
  function startBoss() {
    if (S.boss) return;
    const max = Math.max(60, 100 + 20 * (PARTS_NEED - S.parts) - S.prep.weak), hull = 100 + S.prep.shield;
    S.boss = { hp: max, max, hull, hullMax: hull, ammo: Math.min(3, S.prep.ammo), mark: 0, intro: 3.5, dead: 0, next: 3, phase: 1, waves: [], rocks: [], puddles: [], shots: [] };
    S.orders = []; S.crisis = null; S.plates = [];
    for (const it of S.items) if (it.part) it.gone = true;
    S.players.forEach((p, i) => {
      if (p.carry && !p.carry.bomb) p.carry = null;
      p.x = SHIP.door - 3 + i * 1.3; p.y = SHIP.y; p.vx = p.vy = 0; p.climb = p.swim = false; p.check = { x: p.x, y: p.y };
    });
    toast('RAKSASA TERAS keluar dari teras planet! Semua kru balik ke pangkalan.');
    sfx('hurt', 0.8); S.shake = 1.2;
  }
  function fireCannon() {
    const B = S.boss; B.ammo--; B.shots.push({ t: 0, marked: B.mark > 0 });
    sfx('throw', 0.7); S.shake = 0.25;
  }
  function bossHit(p, why) {
    if (p.hitT > 0) return;
    // ditolak, bukan dihantar balik: barang yang dibawa tak hilang
    S.boss.hull -= 5; (S.boss.log = S.boss.log || {})[p.role.id + ':' + why.slice(0, 8)] = (S.boss.log[p.role.id + ':' + why.slice(0, 8)] || 0) + 1;
    p.hitT = 1.2; p.vy = -8; p.vx = (p.x < 60 ? 1 : -1) * 4; p.ground = false; p.climb = false;
    sfx('hurt', 0.5); puff(p.x, p.y - 0.7, '#ffb347');
    if (p === P()) toast(why + ' Pangkalan -5');
  }
  const onFloor = (p) => p.ground && Math.abs(p.y - BOSS.ground) < 0.2;
  function bossAttack(kind) {
    const B = S.boss, me = P();
    if (kind === 'wave') { B.waves.push({ x: BOSS.wall + 0.4 }); if (B.phase === 2) B.waves.push({ x: BOSS.wall + 6 }); }
    else if (kind === 'rocks') {
      const n = B.phase === 2 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        // batu pertama kejar watak yang dikawal; selebihnya jatuh di tempat lain, bukan atas kru yang ditinggalkan
        let x = me.x + rnd(-0.4, 0.4);
        if (i > 0 || me.x >= BOSS.wall) for (let k = 0; k < 10; k++) { x = rnd(49, 69.5); if (!S.players.some((p) => p !== me && Math.abs(p.x - x) < 1.3)) break; }
        B.rocks.push({ x, t: 1.4 + i * 0.25 });
      }
    } else {
      for (let i = 0; i < (B.phase === 2 ? 2 : 1) && B.puddles.length < 4; i++) {
        for (let k = 0; k < 12; k++) {
          const x = Math.floor(rnd(52, 70)) + 0.5;   // bukan di kaki Menara Pandu / peti bom
          if ([LOADER.x, PANEL.x].some((sx_) => Math.abs(sx_ - x) < 1.3) || S.players.some((p) => Math.abs(p.x - x) < 1.4 || Math.abs(p.check.x - x) < 1.2) || B.puddles.some((q) => Math.abs(q.x - x) < 1.6)) continue;
          B.puddles.push({ x, arm: 0.7 }); break;
        }
      }
    }
  }
  function updateBoss(dt, me) {
    const B = S.boss;
    for (const p of S.players) if (p.x > BOSS.wall) { p.x = BOSS.wall; p.vx = Math.min(0, p.vx); }
    if (B.dead > 0) {
      B.dead += dt; S.shake = 0.4;
      if (Math.random() < 0.5) puff(BOSS.x + rnd(-2, 2), BOSS.ground - rnd(0, 4), pick(['#ff6a2a', '#ffd166', '#fff']), 4);
      if (B.dead > 2.5) launch();
      return;
    }
    if (B.intro > 0) { B.intro -= dt; S.shake = Math.max(S.shake, 0.2); return; }
    B.mark = Math.max(0, B.mark - dt);
    B.phase = B.hp <= B.max / 2 ? 2 : 1;
    if ((B.next -= dt) <= 0) {
      const kinds = ['wave', 'rocks', 'spit'];
      const k = pick(kinds); bossAttack(k);
      if (B.phase === 2) bossAttack(pick(kinds.filter((q) => q !== k)));
      B.next = B.phase === 2 ? 4 : 5;
    }
    for (const w of B.waves) {
      w.x -= 7 * dt;
      for (const p of S.players) {
        if (p !== me && onFloor(p) && w.x > p.x && w.x - p.x < 1.6) { p.vy = -Math.sqrt(2 * GRAV * 1.5); p.ground = false; p.springT = 0.4; }
        if (Math.abs(p.x - w.x) < 0.45 && p.y > BOSS.ground - 0.55 && w.x < BOSS.wall + 0.2) bossHit(p, 'Kena gelombang! Lompat bila gelombang datang.');
      }
    }
    B.waves = B.waves.filter((w) => w.x > 47);
    for (const r of B.rocks) {
      r.t -= dt; if (r.t > 0) continue;
      puff(r.x, BOSS.ground - 0.2, '#9a8f86', 12); sfx('bump', 0.5);
      const hit = S.players.filter((p) => Math.abs(p.x - r.x) < 0.8 && p.y > BOSS.ground - 1.6);
      hit.forEach((p) => bossHit(p, 'Dihempap batu! Elak bayang di tanah.'));
    }
    B.rocks = B.rocks.filter((r) => r.t > 0);
    for (const q of B.puddles) {
      if (q.arm > 0) { q.arm -= dt; continue; }
      B.hull -= 0.1 * dt; B.log = B.log || {}; B.log.lava = (B.log.lava || 0) + 0.1 * dt;
      for (const p of S.players) if (onFloor(p) && Math.abs(p.x - q.x) < 0.75) {
        if (p.role.id === 'penyelam') { q.gone = true; puff(q.x, BOSS.ground - 0.3, '#dff4ff', 14); sfx('magic', 0.4); }
        else bossHit(p, 'Lopak lava! Hanya Penyelam boleh padamkan.');
      }
    }
    B.puddles = B.puddles.filter((q) => !q.gone);
    for (const sh of B.shots) {
      sh.t += dt; if (sh.t < 0.7) continue;
      const dmg = sh.marked ? 20 : 7; B.hp = Math.max(0, B.hp - dmg); sh.done = true;
      puff(BOSS.x - 0.5, BOSS.ground - 1.4, '#ffd166', 22); S.shake = 0.5; sfx('disappear', 0.7);
      toast(sh.marked ? `Kena titik lemah! -${dmg}` : `Tembakan biasa -${dmg}. Pemanjat tandakan titik lemah untuk -20!`);
      if (B.hp <= 0) { B.dead = 0.01; B.waves = []; B.rocks = []; B.puddles = []; toast('RAKSASA TERAS TUMBANG! Planet selamat!'); sfx('magic', 0.9); }
    }
    B.shots = B.shots.filter((sh) => !sh.done);
    if (B.hull <= 0) { B.hull = 0; end(); }
  }

  // Satu arahan paling penting sekarang: [role, apa perlu dibuat]
  function bossStep() {
    const B = S.boss; if (!B || B.dead > 0 || B.intro > 0 || S.over || S.won) return null;
    const fire = B.ammo > 0 && B.mark > 0;
    if (!fire && B.puddles.length >= 3) return ['penyelam', 'pijak lopak lava'];
    if (B.ammo < 1) return ['kuat', S.players[2].carry && S.players[2].carry.bomb ? 'muat bom ke meriam' : 'ambil bom untuk meriam'];
    if (!fire) return ['pemanjat', isTouch() ? 'naik Menara Pandu, tahan Guna' : 'naik Menara Pandu, tahan E'];
    return ['jurutera', 'tembak dari panel enjin!'];
  }

  function launch() {
    S.won = true; S.launchT = 0; S.shake = 1;
    sfx('magic', 0.8);
  }

  // ---------- Kemas kini ----------
  let holdT = 0, holdKey = '';
  function update(dt) {
    S.time += dt;
    if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) document.getElementById('toast').classList.remove('on'); }
    S.shake = Math.max(0, S.shake - dt);
    for (const f of S.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 14 * dt; }
    S.fx = S.fx.filter((f) => f.t > 0);
    if (S.won) {
      S.launchT += dt;
      if (Math.random() < 0.3) puff(rnd(SHIP.x0, BOSS.wall), SHIP.y - rnd(4, 8), pick(['#ffe066', '#ff8ad8', '#7fd3ff', '#7dffa8']), 14);
      if (S.launchT > 3.2) end();
      pressed.clear(); return;
    }
    if (tap('Digit1')) switchTo(0); if (tap('Digit2')) switchTo(1); if (tap('Digit3')) switchTo(2); if (tap('Digit4')) switchTo(3);
    if (tap('Tab')) switchTo((S.cur + 1) % 4);

    const me = P();
    for (const p of S.players) updatePlayer(p, dt, p === me);

    const info = interactInfo(me);
    const eDown = down('KeyE') || touchE;
    if (info && info.hold) {
      if (eDown && holdKey === info.label) { holdT += dt; if (holdT >= info.hold) { info.act(); holdT = 0; holdKey = ''; } }
      else if (eDown) { holdKey = info.label; holdT = 0; }
      else { holdT = 0; holdKey = ''; }
    } else { holdT = 0; holdKey = ''; if (info && tap('KeyE')) info.act(); }
    if (tap('KeyQ')) throwItem(me);

    // Barang
    for (const it of S.items) {
      if (it.gone) continue;
      const holder = S.players.find((q) => q.carry === it);
      if (holder) { it.x = holder.x; it.y = holder.y - 1.35; it.vx = it.vy = 0; }
      else {
        const wet = inWaterAt(it.x, it.y - 0.3);
        it.vy = wet ? Math.min(it.vy + 8 * dt, 1.5) : it.vy + GRAV * dt;
        moveBody(it, dt, 0.3, 0.6);
        if (it.ground) it.vx *= 0.8; else it.vx *= 0.995;
        if (it.y > LH || hits(it.x, it.y, 0.25, 0.5) || inLava(it.x, it.y - 0.2) || tileAt(Math.floor(it.x), Math.floor(it.y - 0.1)) === '^') { it.x = it.spawn.x; it.y = it.spawn.y; it.vx = it.vy = 0; }
      }
      // Bom yang ditinggalkan jauh dari petinya hilang selepas 15 saat, supaya peti boleh beri bom baru
      if (it.bomb) { it.idle = holder || it.lit > 0 || dist(it.x, it.y, DISPENSERS[it.home].x, DISPENSERS[it.home].y) < 2 ? 0 : (it.idle || 0) + dt; if (it.idle > 15) { it.gone = true; puff(it.x, it.y - 0.4, '#fff', 8); continue; } }
      if (it.lit > 0) { it.lit -= dt; if (it.lit <= 0) { if (holder) holder.carry = null; explode(it); } }
      const ch = it.order && CHUTES.find((c) => dist(it.x, it.y + (holder ? 1.35 : 0), c.x, c.y) < 1.6);
      if (ch) {
        const o = S.orders.find((q) => q.id === it.order);
        if (o) { if (holder) holder.carry = null; it.gone = true; completeOrder(o); puff(ch.x, ch.y - 0.5, '#ffe066', 16); }
      }
    }
    S.items = S.items.filter((it) => !it.gone || S.players.some((p) => p.carry === it));
    DISPENSERS.forEach((d, i) => { if (!S.items.some((it) => it.bomb && it.home === i)) { S.bombT[i] += dt; if (S.bombT[i] > 3) { S.bombT[i] = 0; spawnBomb(i); } } });

    for (const t of S.torches) if (!t.lit) for (const p of S.players) if (dist(p.x, p.y, t.x, t.y) < 0.9) {
      t.lit = true; const o = S.orders.find((q) => q.torch === t); if (o) completeOrder(o); puff(t.x, t.y - 0.8, '#ffb347', 12);
    }
    for (const pl of S.plates) {
      const w = S.items.find((it) => it.kind === 'weight' && !it.gone && !S.players.some((q) => q.carry === it));
      if (w && Math.abs(w.x - pl.x) < 0.9 && Math.abs(w.y - pl.y) < 0.3) { pl.hold += dt; if (pl.hold > 0.8) { const o = S.orders.find((q) => q.plate === pl); if (o) completeOrder(o); } }
      else pl.hold = 0;
    }
    if (S.won) { pressed.clear(); return; }
    if (S.boss) { updateBoss(dt, me); followCam(me, dt); pressed.clear(); return; }

    for (const o of [...S.orders]) { o.t -= dt; if (o.t <= 0) failOrder(o); }
    if (S.time >= S.nextOrder && S.orders.length < 4) { newOrder(); S.nextOrder = S.time + (S.orders.length < 3 ? 5 : 20); }

    if (!S.crisis && S.time >= S.nextCrisis && S.time < ROUND - 30) startCrisis();
    if (S.crisis) {
      S.crisis.t -= dt;
      if (!S.crisis.penalised && S.crisis.t <= 0) { S.crisis.penalised = true; S.crisis.tick = 10; loseShield('Bencana tak diatasi'); sfx('hurt', 0.6); }
      else if (S.crisis.penalised && (S.crisis.tick -= dt) <= 0) { S.crisis.tick = 10; loseShield('Bencana masih berlaku'); sfx('hurt', 0.4); }
    }

    // Musuh
    for (const e of S.enemies) {
      e.t += dt;
      if (e.flat > 0) { e.flat -= dt; continue; }
      e.x += e.dir * e.sp * dt;
      if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } if (e.x > e.x1) { e.x = e.x1; e.dir = -1; }
      if (FLY[e.kind]) e.y = e.by + Math.sin(e.t * 2.5) * 0.8;
      else if (SWIM[e.kind]) e.y = e.by + Math.sin(e.t * 1.5) * 0.4;
      else if (e.kind === 'frog') { e.hop = (e.t % 2.2) < 0.6 ? Math.sin((e.t % 2.2) / 0.6 * Math.PI) * 1.6 : 0; e.y = e.by - e.hop; }
      const p = me; if (p.hitT > 0) continue;
      const ground = !FLY[e.kind] && !SWIM[e.kind];
      const ey = ground ? e.y - 0.35 : e.y;
      if (Math.abs(p.x - e.x) < 0.75 && p.y > ey - 0.45 && p.y - 1.3 < ey + 0.35) {
        if (STOMP[e.kind] && p.vy > 0 && p.y < e.y - 0.25) { e.flat = 6; p.vy = -10; sfx('bump', 0.5); }
        else respawn(p, e.kind === 'slime_spike' ? 'Slime berduri tak boleh dipijak!' : e.kind === 'slime_fire' ? 'Slime api panas!' : 'Dilanggar musuh! Lompat atas musuh untuk pijak.');
      }
    }

    followCam(me, dt);
    if (S.time >= ROUND) startBoss();
    pressed.clear();
  }
  function followCam(me, dt) {
    // Semasa boss, kamera dikunci dekat arena supaya boss sentiasa nampak
    const fx = S.boss && me.x > 46 && me.y < BOSS.ground + 2 ? Math.max(57, Math.min(66, me.x + 6)) : me.x;
    const tx = Math.max(VW / 2 / TS, Math.min(LW - VW / 2 / TS, fx));
    const ty = Math.max(VH / 2 / TS, Math.min(LH - VH / 2 / TS, me.y - 1));
    S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 7); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 7);
  }

  function updatePlayer(p, dt, active) {
    p.hitT = Math.max(0, p.hitT - dt); p.anim += dt; p.springT = Math.max(0, p.springT - dt);
    let mx = 0, my = 0, jump = false, jumpHeld = false;
    if (active) {
      if (down('KeyA', 'ArrowLeft')) mx -= 1; if (down('KeyD', 'ArrowRight')) mx += 1;
      if (down('KeyW', 'ArrowUp')) my -= 1; if (down('KeyS', 'ArrowDown')) my += 1;
      if (Math.abs(stick.x) > 0.3) mx += Math.sign(stick.x); if (Math.abs(stick.y) > 0.5) my += Math.sign(stick.y);
      mx = Math.max(-1, Math.min(1, mx)); my = Math.max(-1, Math.min(1, my));
      jump = tap('Space', 'KeyW', 'ArrowUp', 'TouchJump'); jumpHeld = down('Space', 'KeyW', 'ArrowUp') || touchJump;
    }
    const r = p.role;
    if (inLava(p.x, p.y - 0.3)) { respawn(p, 'Terbakar lava!'); return; }
    const speed = r.speed * (p.carry && heavy(p.carry) ? 0.8 : 1);
    const wet = inWaterAt(p.x, p.y - 0.7);
    if (wet && r.id !== 'penyelam') { respawn(p, 'Hanya Penyelam boleh berenang.'); return; }
    p.swim = wet;
    if (p.swim) {
      p.vx += (mx * 4.5 - p.vx) * Math.min(1, dt * 6);
      const up = active && (down('KeyW', 'ArrowUp', 'Space') || touchJump || stick.y < -0.5);
      const dn = active && (down('KeyS', 'ArrowDown') || stick.y > 0.5);
      p.vy += ((up ? -4.5 : dn ? 4 : 0.6) - p.vy) * Math.min(1, dt * 5);
      if (up && !inWaterAt(p.x, p.y - 1.5)) p.vy = -Math.sqrt(2 * GRAV * 3);
      if (mx) p.face = mx;
      moveBody(p, dt, 0.4, 1.4, { noOneWay: true });
      afterMove(p, dt); return;
    }
    const fx = Math.floor(p.x), canUp = tileAt(fx, Math.floor(p.y - 0.3)) === 'H', canDown = tileAt(fx, Math.floor(p.y + 0.05)) === 'H';
    if (r.id === 'pemanjat' && !p.climb && ((my < 0 && canUp) || (my > 0 && canDown))) p.climb = true;
    if (p.climb && (!onLadder(p) || jump || (mx !== 0 && my === 0 && p.ground))) p.climb = false;
    if (p.climb) {
      const lx = Math.floor(p.x) + 0.5; p.x += (lx - p.x) * Math.min(1, dt * 12);
      p.vx = mx * 2; p.vy = my * 4.5;
      if (my < 0 && tileAt(Math.floor(p.x), Math.floor(p.y - 0.05)) !== 'H') { p.vy = 0; p.climb = false; p.y = Math.round(p.y); }
      moveBody(p, dt, 0.4, 1.4, { noOneWay: my > 0 });
      if (mx) p.face = mx;
      afterMove(p, dt); return;
    }
    const ice = p.ground && tileAt(Math.floor(p.x), Math.floor(p.y + 0.05)) === 'i';
    const acc = ice ? 5 : p.ground ? 40 : 22;
    p.vx += (mx * speed - p.vx) * Math.min(1, acc * dt / speed);
    if (mx) p.face = mx;
    p.coyote = p.ground ? 0.1 : p.coyote - dt;
    if (jump && p.coyote > 0) { p.vy = -Math.sqrt(2 * GRAV * r.jump); p.coyote = 0; sfx('jump', 0.3); }
    if (!jumpHeld && p.vy < -4 && p.springT <= 0) p.vy += GRAV * 1.6 * dt;
    p.vy = Math.min(p.vy + GRAV * dt, 18);
    moveBody(p, dt, 0.4, 1.4, { noOneWay: active && my > 0 });
    afterMove(p, dt);
  }
  function afterMove(p, dt) {
    for (let x = Math.floor(p.x - 0.35); x <= Math.floor(p.x + 0.35); x++)
      if (tileAt(x, Math.floor(p.y - 0.1)) === '^' && p.y - Math.floor(p.y - 0.1) > 0.5) { respawn(p, 'Aduh, duri!'); return; }
    // Spring
    // Spring hanya melantun watak yang sedang dikawal, supaya watak yang ditinggalkan tak melantun selama-lamanya
    if (p.ground && p === P() && tileAt(Math.floor(p.x), Math.floor(p.y + 0.05)) === 'S') {
      p.vy = -Math.sqrt(2 * GRAV * SPRING_H); p.ground = false; p.springT = 0.5; sfx('jump', 0.5);
    }
    p.checkT -= dt;
    if (p.checkT > 0 || S.boss) return;
    p.checkT = 0.4;
    if (p.swim) { if (!S.enemies.some((e) => SWIM[e.kind] && dist(p.x, p.y, e.x, e.y) < 3)) p.check = { x: p.x, y: p.y }; return; }
    if (!p.ground) return;
    let safe = !S.enemies.some((e) => dist(p.x, p.y, e.x, e.y) < 3);
    const below = (dx) => tileAt(Math.floor(p.x + dx), Math.floor(p.y + 0.05));
    for (const dx of [-0.4, 0, 0.4]) { const b = below(dx); if (b === '.' || b === 'w' || b === 'V' || b === 'S' || b === 'L') safe = false; }
    for (let x = Math.floor(p.x - 1.5); x <= Math.floor(p.x + 1.5); x++) if (tileAt(x, Math.floor(p.y - 0.1)) === 'L' || tileAt(x, Math.floor(p.y + 0.5)) === 'L') safe = false;
    if (safe) { p.check = { x: p.x, y: p.y }; if (!'~w'.includes(tileAt(Math.floor(p.x), Math.floor(p.y - 0.7)))) p.dry = p.check; }
  }

  // ---------- Lukis ----------
  // Atlas dengan tepi setiap sprite disalin 1 px keluar. Tanpa ini, jubin yang dibesarkan (TS > 64) bercampur dengan
  // ruang lut sinar di sebelahnya dalam atlas dan tepinya nampak sebagai garisan grid.
  let sheet = null, dimSheet = null;   // dimSheet: versi gelap untuk struktur latar yang tak boleh dipijak
  function buildSheet() {
    sheet = document.createElement('canvas'); sheet.width = atlas.naturalWidth + 2; sheet.height = atlas.naturalHeight + 2;
    const g = sheet.getContext('2d');
    for (const [x, y, w, h] of Object.values(A)) {
      const c = (sx0, sy0, sw, sh, dx, dy) => g.drawImage(atlas, sx0, sy0, sw, sh, dx + 1, dy + 1, sw, sh);
      c(x, y, w, h, x, y);
      c(x, y, 1, h, x - 1, y); c(x + w - 1, y, 1, h, x + w, y); c(x, y, w, 1, x, y - 1); c(x, y + h - 1, w, 1, x, y + h);
      c(x, y, 1, 1, x - 1, y - 1); c(x + w - 1, y, 1, 1, x + w, y - 1); c(x, y + h - 1, 1, 1, x - 1, y + h); c(x + w - 1, y + h - 1, 1, 1, x + w, y + h);
    }
    dimSheet = document.createElement('canvas'); dimSheet.width = sheet.width; dimSheet.height = sheet.height;
    const d = dimSheet.getContext('2d'); d.drawImage(sheet, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(44,26,30,0.6)'; d.fillRect(0, 0, dimSheet.width, dimSheet.height);
  }
  function spr(name, x, y, w, h, flip = false, alpha = 1) {
    const r = A && A[name]; if (!r) return;
    if (!sheet) buildSheet();
    if (alpha !== 1) ctx.globalAlpha = alpha;
    if (flip) { ctx.save(); ctx.translate(Math.round(x + w), Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(sheet, r[0] + 1, r[1] + 1, r[2], r[3], 0, 0, Math.ceil(w), Math.ceil(h)); ctx.restore(); }
    else ctx.drawImage(sheet, r[0] + 1, r[1] + 1, r[2], r[3], Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
    if (alpha !== 1) ctx.globalAlpha = 1;
  }
  function sprDim(name, x, y, w, h) { const r = A && A[name]; if (!r) return; if (!sheet) buildSheet(); ctx.drawImage(dimSheet, r[0] + 1, r[1] + 1, r[2], r[3], Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); }
  let camX = 0, camY = 0;
  // Asal grid dibundarkan sekali setiap bingkai: jubin bersambung tepat tanpa bertindih atau jurang pada semua saiz
  let ox = 0, oy = 0;
  const sx = (x) => ox + Math.round(x * TS);
  const sy = (y) => oy + Math.round(y * TS);
  const frame = (n, a, b) => (Math.floor(S.time * n) % 2 ? a : b);
  const BIOME = { n: 'snow', s: 'sand', g: 'grass', p: 'purple', d: 'dirt', i: 'snow', '#': 'stone' };
  const SKY = [[0, [188, 222, 255]], [22, [190, 226, 250]], [36, [255, 226, 180]], [62, [170, 220, 255]], [88, [214, 190, 255]], [108, [255, 182, 160]], [124, [255, 170, 150]]];
  const BG_SKY = 'rgb(195,227,255)';   // warna tepi atas awan dan tepi bawah bukit dalam gambar Kenney
  function skyAt(x) {
    for (let i = 1; i < SKY.length; i++) if (x <= SKY[i][0]) {
      const [a, ca] = SKY[i - 1], [b, cb] = SKY[i], k = (x - a) / (b - a);
      return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
    }
    return SKY[SKY.length - 1][1];
  }
  // Pemilihan jubin sahaja, bukan pelanggaran: bata, pintu dan spring bukan tanah,
  // jadi lantai dan dinding di sebelahnya kekal betul walaupun selepas bata pecah.
  const landAt = (x, y) => '#nsgpdi'.includes(tileAt(x, y));
  function terrainName(c, x, y) {
    const b = BIOME[c];
    const u = !landAt(x, y - 1), d = !landAt(x, y + 1), l = !landAt(x - 1, y), r = !landAt(x + 1, y);
    if (u && d) return `terrain_${b}_${l && r ? 'block' : 'horizontal_' + (l ? 'left' : r ? 'right' : 'middle')}`;   // rak setebal 1 jubin
    if (l && r) return `terrain_${b}_vertical_${u ? 'top' : d ? 'bottom' : 'middle'}`;   // tiang atau stalaktit selebar 1 jubin
    if (u) return `terrain_${b}_block_${l ? 'top_left' : r ? 'top_right' : 'top'}`;
    if (d) return `terrain_${b}_block_${l ? 'bottom_left' : r ? 'bottom_right' : 'bottom'}`;
    return `terrain_${b}_block_${l ? 'left' : r ? 'right' : 'center'}`;
  }
  // Batu yang dikelilingi batu di semua 8 arah sahaja digelapkan
  const buried = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!landAt(x + i, y + j)) return false; return true; };
  // Lajur Gurun: platform kayu dalam lombong
  const inMine = (x) => x >= 25 && x <= 47;
  function platformName(x, y) {
    if (inMine(x)) return 'bridge';
    const open = y <= GS[x];
    const b = open ? BIOME[biomeChar(x)] : 'stone';
    // hujung yang menyentuh dinding dikira bersambung, supaya platform nampak melekat pada batu
    const l = tileAt(x - 1, y) !== '=' && !landAt(x - 1, y), r = tileAt(x + 1, y) !== '=' && !landAt(x + 1, y);
    // Platform atas menara bata guna jubin penuh, supaya tiada jurang antara platform dan bata
    let a = x, z = x; while ('=H'.includes(tileAt(a - 1, y))) a--; while ('=H'.includes(tileAt(z + 1, y))) z++;
    let full = !open; for (let i = a; i <= z; i++) if (tileAt(i, y + 1) === 'Y') full = true;
    // Pelantar bersambung tangga: kayu di semua petak, termasuk puncak tangga, supaya ia satu lantai
    if (!full) for (let i = a; i <= z; i++) if (tileAt(i, y) === 'H') return 'bridge';
    if (l && r) return `terrain_${b}_${full ? 'block' : 'cloud'}`;   // platform 1 jubin: kedua-dua hujung bertutup
    return `terrain_${b}_${full ? 'horizontal' : 'cloud'}_${l ? 'left' : r ? 'right' : 'middle'}`;
  }
  // Hiasan (bukan halangan)
  const DECOR = [
    ['snow', 4, 13], ['rock', 7, 15], ['snow', 15, 17], ['sign_right', 22, 18], ['snow', 23, 19],
    ['cactus', 26, 19], ['cactus', 30, 16], ['sign_right', 31, 17], ['rock', 43, 15], ['cactus', 46, 19],
    ['grass', 49, 19], ['mushroom_red', 51, 19], ['grass', 66, 19], ['fence', 70, 19], ['sign_exit', 75, 19], 
    ['grass_purple', 78, 19], ['mushroom_brown', 81, 17], ['grass_purple', 83, 15], ['grass_purple', 92, 15], ['mushroom_brown', 94, 17], ['grass_purple', 96, 19],
    ['rock', 101, 19], ['fence_broken', 103, 17], ['rock', 107, 13], ['rock', 116, 11], ['flag_red_a', 122, 13],
    ['rock', 3, 32], ['snow', 9, 32], ['rock', 26, 32], ['rock', 35, 38], ['rock', 30, 37],
    ['window', 52, 28], ['window', 60, 28], ['window', 68, 28], ['mushroom_brown', 69, 42], ['rock', 56, 42], ['rock', 48, 42],
    ['rock', 103, 33], ['rock', 120, 33], ['mushroom_brown', 80, 32],
  ];
  const DECOR_SNAP = DECOR.map(([n, x, y]) => {   // guna BASE: L belum dibina semasa fail dimuat
    const t = (yy) => BASE[yy][x], sol = (yy) => SOLID.includes(t(yy)) || t(yy) === 'V';
    while (y > 0 && sol(y)) y--;
    while (y < LH - 2 && !sol(y + 1) && t(y + 1) !== '=') y++;
    return [n, x, y];
  }).filter(([n, x, y]) => !'~wL'.includes(BASE[y][x]));
  // Prop di sempadan biom, dilukis atas tanah untuk menutup potongan tegak. Hiasan sahaja, tiada pelanggaran.
  // [sprite, x tengah, y tapak, saiz]. Batu dilukis dari atas ke bawah supaya setiap satu menutup tapak batu di atasnya.
  const rockSeam = (x) => [20.95, 21.5, 22, 22.5, 23].map((y, i) => ['rock', x + [0, 0.12, -0.1, 0.1, -0.05][i], y, [1.1, 1.2, 1.15, 1.2, 1.25][i]]);
  const SEAMS = [
    ...rockSeam(25), ['bush', 25.3, 20, 1], ...rockSeam(48), ...rockSeam(77), ['bush', 76.8, 20, 1],
    ['rock', 99, 21, 1.2], ['grass_purple', 98.5, 20, 1], ['rock', 99.1, 20, 0.9],
  ];
  // Struktur lombong (mercu tanda Gurun): menara takal di atas Lubang Pasir, dan rangka kayu gelap dalam gua sebagai latar
  function drawMine() {
    for (const x of [32, 38]) for (let y = 15; y <= 18; y++) spr('rope', sx(x), sy(y), TS, TS);
    for (let x = 32; x <= 38; x++) spr('bridge_logs', sx(x), sy(14.6), TS, TS);
    for (let y = 15; y <= 24; y++) (y > 18 ? sprDim : spr)('chain', sx(35), sy(y), TS, TS);
    spr('saw', sx(34.6), sy(13.4), TS * 1.8, TS * 1.8);
    const frame = (x0, x1, top, posts) => {
      for (const [x, y1] of posts) for (let y = top; y <= y1; y++) sprDim('rope', sx(x), sy(y), TS, TS);
      for (let x = x0; x <= x1; x++) sprDim('bridge', sx(x), sy(top), TS, TS);
    };
    frame(26, 32, 28, [[26, 32], [30, 32]]); frame(38, 44, 28, [[38, 32], [44, 32]]);
    frame(32, 42, 36, [[36, 39], [41, 39]]);
  }
  // Warna gua setiap lajur, pudar perlahan di sempadan
  function mineTint(rgb, a) {
    const g = ctx.createLinearGradient(sx(25), 0, sx(48), 0), k = 4 / 23;
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(k, `rgba(${rgb},${a})`); g.addColorStop(1 - k, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    return g;
  }
  function drawSeams() { for (const [n, x, y, s] of SEAMS) spr(n, sx(x - s / 2), sy(y - s), TS * s, TS * s); }
  function drawShip() {
    // Pangkalan kru: dibina sepenuhnya dari sprite Kenney. Bumbung = 6 slot bahagian meriam (kuning bila dipasang).
    const c0 = Math.floor(SHIP.door) - 3, cd = Math.floor(SHIP.door), G = SHIP.y;
    for (let k = 0; k < 6; k++) {
      const x = c0 + k;
      spr(k < S.parts ? 'block_yellow' : 'block_strong_empty', sx(x), sy(G - 3), TS, TS);
      for (const r of [2, 1]) if (x !== cd) spr('bricks_grey', sx(x), sy(G - r), TS, TS);
    }
    spr('door_open_top', sx(cd), sy(G - 2), TS, TS); spr('door_open', sx(cd), sy(G - 1), TS, TS);
    spr(frame(3, 'flag_blue_a', 'flag_blue_b'), sx(c0), sy(G - 4), TS, TS);
    spr(S.boss && S.boss.dead <= 0 ? frame(4, 'torch_on_a', 'torch_on_b') : 'torch_off', sx(c0 + 5), sy(G - 4), TS, TS);
    if (S.boss && S.boss.hull < S.boss.hullMax * 0.5 && Math.random() < 0.12) puff(SHIP.door + rnd(-3, 3), G - 3.2, 'rgba(90,90,100,0.8)', 1);
    label(`PANGKALAN ${S.parts}/${PARTS_NEED}`, SHIP.door, G - 4.4, '#fff', 0.42);
  }
  function draw() {
    camX = S.cam.x + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    camY = S.cam.y + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    ox = Math.round(VW / 2 - camX * TS); oy = Math.round(VH / 2 - camY * TS);
    const [cr, cg, cb] = skyAt(camX);
    // Latar legap Kenney: awan berwarna langit di atas dan putih di bawah, bukit putih di atas dan biru di bawah.
    // Setiap lapisan disambung dengan warna tepinya sendiri supaya tiada jalur pada mana-mana kedudukan kamera.
    const layer = (ims, top, par, sz) => {
      const bw = sz * TS, n0 = Math.floor(camX * par / sz), x0 = Math.round(n0 * bw - camX * TS * par), y = Math.round(sy(top) + (camY - 16) * TS * par);
      for (let n = 0; x0 + n * bw < VW; n++) { const im = ims[(((n0 + n) % ims.length) + ims.length) % ims.length]; if (im.complete && im.naturalWidth) ctx.drawImage(im, x0 + n * bw, y, bw, bw); }
      return y + bw;
    };
    ctx.fillStyle = BG_SKY; ctx.fillRect(0, 0, VW, VH);
    const yc = layer([bgClouds], 3, 0.15, 8);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, yc, VW, Math.max(0, VH - yc));
    ctx.globalCompositeOperation = 'multiply';   // bahagian putih gambar bukit jadi lut sinar, awan tak terpotong
    const yh = layer([bgTrees, bgHills], 9, 0.3, 9);
    ctx.fillStyle = BG_SKY; ctx.fillRect(0, yh, VW, Math.max(0, VH - yh));
    ctx.fillStyle = `rgba(${cr},${cg},${cb},0.6)`; ctx.fillRect(0, 0, VW, VH);   // rona biom
    ctx.globalCompositeOperation = 'source-over';
    const x0 = Math.max(0, Math.floor(camX - VW / 2 / TS) - 1), x1 = Math.min(LW - 1, Math.ceil(camX + VW / 2 / TS) + 1);
    const y0 = Math.max(0, Math.floor(camY - VH / 2 / TS) - 1), y1 = Math.min(LH - 1, Math.ceil(camY + VH / 2 / TS) + 1);
    // Latar gua
    ctx.fillStyle = '#3b3346';
    for (let x = x0; x <= x1; x++) { const top = GS[x] + (landAt(x, GS[x]) ? 1 : 0); ctx.fillRect(sx(x), sy(top), TS, Math.max(0, (LH - top) * TS)); }
    ctx.globalAlpha = 0.22;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= GS[x] && !landAt(x, y)) spr('terrain_stone_block_center', sx(x), sy(y), TS, TS);
    ctx.globalAlpha = 1;
    ctx.fillStyle = mineTint('150,74,20', 0.34);
    for (let x = Math.max(x0, 25); x <= Math.min(x1, 47); x++) { const top = GS[x] + (landAt(x, GS[x]) ? 1 : 0); ctx.fillRect(sx(x), sy(top), TS, (LH - top) * TS); }
    if (x1 >= 25 && x0 <= 48) drawMine();
    for (const [n, x, y] of DECOR_SNAP) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) spr(n, sx(x), sy(y), TS, TS);
    drawShip();
    const stoneTint = mineTint('200,96,30', 0.3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x], px = sx(x), py = sy(y);
      if (BIOME[c]) {
        const n = terrainName(c, x, y); spr(n, px, py, TS, TS);
        if (c === '#' && buried(x, y)) { ctx.fillStyle = 'rgba(28,22,40,0.55)'; ctx.fillRect(px, py, TS, TS); }
        if (c === '#' && inMine(x)) { ctx.fillStyle = stoneTint; ctx.fillRect(px, py, TS, TS); }
        if (c === 'i') { ctx.fillStyle = 'rgba(120,200,255,0.45)'; ctx.fillRect(px, py, TS, TS); }
      }
      else if (c === '=') spr(platformName(x, y), px, py, TS, TS);
      else if (c === 'B') spr('bricks_brown', px, py, TS, TS);
      else if (c === 'Z') spr('bricks_grey', px, py, TS, TS);
      else if (c === 'Y') { spr('bricks_grey', px, py, TS, TS); ctx.fillStyle = 'rgba(38,30,62,0.55)'; ctx.fillRect(px, py, TS, TS); }
      else if (c === 'H') { const up = tileAt(x, y - 1), deck = up !== 'H' && (tileAt(x - 1, y) === '=' || tileAt(x + 1, y) === '='); spr(up !== 'H' && !deck ? 'ladder_top' : tileAt(x, y + 1) !== 'H' && !landAt(x, y + 1) ? 'ladder_bottom' : 'ladder_middle', px, py, TS, TS); if (deck) spr('bridge', px, py, TS, TS); }
      else if (c === '^') spr('spikes', px, py, TS, TS);
      else if (c === 'S') spr(S.players.some((p) => p.springT > 0.3 && Math.abs(p.x - x - 0.5) < 1.5 && p.y < y + 1) ? 'spring_out' : 'spring', px, py, TS, TS);
      else if (c === 'L') spr(tileAt(x, y - 1) !== 'L' ? frame(2, 'lava_top', 'lava_top_low') : 'lava', px, py, TS, TS);
      else if (c === 'V') { const up = tileAt(x, y - 1); spr(vaultOpen() ? (up === 'V' ? 'door_open' : 'door_open_top') : (up === 'V' ? 'door_closed' : 'door_closed_top'), px, py, TS, TS); }
    }
    drawSeams();
    drawStations();
    drawBoss();
    for (const it of S.items) if (!it.gone && !S.players.some((q) => q.carry === it)) drawItem(it);
    for (const e of S.enemies) {
      const fr = enemyFrames(e.kind)[Math.floor(e.t * 6) % 2];
      const n = e.flat > 0 ? STOMP[e.kind] : e.kind === 'frog' ? (e.hop > 0 ? 'frog_jump' : 'frog_idle') : fr;
      const flying = FLY[e.kind] || SWIM[e.kind];
      spr(n, sx(e.x - 0.5), sy(e.y - (flying ? 0.5 : 1)), TS, TS, e.dir > 0);
    }
    S.players.forEach((p, i) => { if (i !== S.cur) drawPlayer(p, false); }); drawPlayer(P(), true);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x];
      if (c === '~' || (c === 'w' && flooded())) {
        const top = '.H'.includes(tileAt(x, y - 1));   // ombak hanya di bawah ruang terbuka, bukan di bawah siling
        spr(top ? 'water_top' : 'water', sx(x), sy(y), TS, TS, false, 0.6);
      }
    }
    for (const f of S.fx) { ctx.fillStyle = f.col; ctx.globalAlpha = Math.max(0, f.t / 0.6); ctx.fillRect(sx(f.x), sy(f.y), TS * 0.12, TS * 0.12); }
    ctx.globalAlpha = 1;
    const under = Math.max(0, Math.min(1, (camY - 22) / 8));
    const gelap = S.crisis && S.crisis.k === 'gelap';
    if (gelap || under > 0) drawDark(gelap ? 0.72 : 0.5 * under);
    drawValve();
    drawMarkers();
    drawMinimap();
  }
  function label(t, x, y, col, size = 0.34) {
    const px = Math.max(Math.round(TS * size), 12 * DPR);   // tak kurang 12 px pada telefon
    ctx.font = `700 ${px}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.36; ctx.strokeStyle = '#26203a'; ctx.strokeText(t, sx(x), sy(y));
    ctx.fillStyle = col; ctx.fillText(t, sx(x), sy(y));
  }
  const NAMES = [[12, 8.5, 'PADANG SALJI'], [38, 9.5, 'GURUN'], [70, 13, 'PADANG'], [93, 5.5, 'HUTAN UNGU'], [112, 6.5, 'GUNUNG BERAPI'],
    [11.5, 16.5, 'REKAHAN AIS'], [35, 16.8, 'LUBANG PASIR'], [5, 28.5, 'GUA AIS'], [32, 28.5, 'LOMBONG'], [72.5, 19.2, 'ACI TENGAH'], [60, 30, 'BILIK PURBA'],
    [111, 28.5, 'GUA LAVA'], [8, 37.5, 'TASIK BAWAH TANAH'], [60, 38.5, 'GUA KRISTAL'], [88, 31.5, 'LEKUK BANJIR'], [96.8, 36, 'HARTA'], [112, 37.5, 'LAUTAN LAVA']];
  function drawBoss() {
    // Meriam di bumbung hujung kapal dan Menara Pandu (sentiasa nampak supaya pemain kenal sebelum boss)
    const cx = LOADER.x, by = BOSS.ground;
    spr('block_strong_empty', sx(cx - 0.5), sy(by - 1), TS, TS); spr('block_strong_danger', sx(cx - 0.5), sy(by - 2), TS, TS);
    label('MERIAM', cx, by - 2.3, '#fff'); label('MENARA PANDU', PERCH.x, PERCH.y - 1.9, '#fff');
    const B = S.boss; if (!B) return;
    for (let i = 0; i < 3; i++) spr(i < B.ammo ? 'bomb' : 'block_empty', sx(cx - 1.05 + i * 0.7), sy(by - 3.25), TS * 0.6, TS * 0.6, false, i < B.ammo ? 1 : 0.5);
    for (const q of B.puddles) spr(frame(3, 'lava_top', 'lava_top_low'), sx(q.x - 0.75), sy(by - (q.arm > 0 ? 0.2 : 0.45)), TS * 1.5, TS * 0.5, false, q.arm > 0 ? 0.5 : 1);
    for (const r of B.rocks) {
      const k = Math.max(0, 1 - r.t / 1.4);
      ctx.fillStyle = `rgba(20,10,30,${0.25 + 0.4 * k})`; ctx.beginPath(); ctx.ellipse(sx(r.x), sy(by), TS * (0.35 + 0.4 * k), TS * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      spr('rock', sx(r.x - 0.5), sy(by - 1 - r.t * 9), TS, TS);
    }
    for (const w of B.waves) if (w.x < BOSS.wall + 0.5) {
      ctx.fillStyle = 'rgba(255,120,40,0.85)'; ctx.beginPath(); ctx.ellipse(sx(w.x), sy(by), TS * 0.45, TS * 0.55, 0, Math.PI, 0); ctx.fill();
      spr('fireball', sx(w.x - 0.35), sy(by - 0.8), TS * 0.7, TS * 0.7);
    }
    const rise = B.intro > 0 ? B.intro / 3.5 : 0, w = BOSS.w, h = BOSS.h;
    const top = by - h + rise * (h + 1), squash = B.dead > 0 ? Math.min(1, B.dead / 1.5) : 0;
    const name = B.dead > 0 ? 'slime_fire_flat' : B.phase === 2 ? frame(6, 'slime_fire_walk_a', 'slime_fire_walk_b') : frame(3, 'slime_fire_walk_a', 'slime_fire_walk_b');
    spr(name, sx(BOSS.x - w / 2), sy(top + squash * h * 0.6), w * TS, h * TS * (1 - squash * 0.6), false, B.dead > 0 ? Math.max(0, 1 - B.dead / 2.5) : 1);
    if (B.mark > 0 && B.dead <= 0) {
      const r = TS * (0.7 + 0.12 * Math.sin(S.time * 8));
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx(BOSS.x - 0.5), sy(top + h * 0.45), r, 0, Math.PI * 2); ctx.stroke();
      spr('star', sx(BOSS.x - 0.75), sy(top + h * 0.45 - 0.25), TS * 0.5, TS * 0.5);
    }
    for (const sh of B.shots) {
      const k = sh.t / 0.7, x = cx + 0.5 + (BOSS.x - 0.5 - cx - 0.5) * k, y = by - 1.6 + (top + h * 0.45 - by + 1.6) * k - Math.sin(k * Math.PI) * 2.5;
      spr('fireball', sx(x - 0.4), sy(y - 0.4), TS * 0.8, TS * 0.8);
    }
  }
  function drawStations() {
    for (const d of DISPENSERS) label('BOM', d.x, d.y - 1.3, '#fff');
    const lif = CHUTES[1];
    spr(frame(2, 'block_strong_coin', 'block_strong_coin_active'), sx(lif.x - 0.5), sy(lif.y - 1), TS, TS);
    label('LIF KARGO', lif.x, lif.y - 1.3, '#ffe066');
    for (const l of S.levers) {
      spr(l.on ? 'lever_right' : 'lever_left', sx(l.x - 0.5), sy(l.y - 1), TS, TS);
      // Jurutera yang dekat nampak nama mesin; kuning = tuas yang perlu ditarik sekarang
      const eng = P().role.id === 'jurutera', close = eng && Math.abs(P().x - l.x) < 8 && Math.abs(P().y - l.y) < 3;
      const need = close && !l.on && S.orders.some((o) => (o.machine && o.machine.id === l.target) || (o.cat === 'vault' && l.target === 'harta'));
      label(close ? leverName(l).split(' ')[0] : String(l.n), l.x, l.y - 1.15, need ? '#ffe066' : eng ? '#3fc98a' : '#fff');
    }
    const broken = !panelOk();
    spr(broken ? frame(8, 'block_strong_danger_active', 'block_strong_danger') : 'block_strong_danger', sx(PANEL.x - 0.5), sy(PANEL.y - 1), TS, TS);
    label(broken ? 'ENJIN ROSAK' : 'PANEL ENJIN', PANEL.x, PANEL.y - 1.2, broken ? '#ff6b6b' : '#fff');
    for (const m of MACHINES) {
      const o = S.orders.find((q) => q.machine === m), l = leverFor(m.id);
      const live = o && l.on && panelOk();
      spr(live ? frame(4, 'block_exclamation_active', 'block_exclamation') : 'block_exclamation', sx(m.x - 0.5), sy(m.y - 1), TS, TS, false, o ? 1 : 0.55);
      if (o) label(live ? 'TEKAN E!' : 'PERLU KUASA', m.x, m.y - 1.25, live ? '#7dffa8' : '#ffd36b');
    }
    const gelap = S.crisis && S.crisis.k === 'gelap';
    spr(gelap ? 'torch_off' : 'torch_on_' + frame(6, 'a', 'b'), sx(LAMP.x - 0.75), sy(LAMP.y - 1.5), TS * 1.5, TS * 1.5);
    if (gelap) label('LAMPU SUAR', LAMP.x + 1.5, LAMP.y - 2, '#ffe066');
    for (const t of S.torches) spr(t.lit ? 'torch_on_' + frame(6, 'a', 'b') : 'torch_off', sx(t.x - 0.5), sy(t.y - 1), TS, TS);
    for (const pl of S.plates) spr(pl.hold > 0 ? 'switch_red_pressed' : 'switch_red', sx(pl.x - 0.5), sy(pl.y - 1), TS, TS);
  }
  // Dilukis selepas air dan kegelapan supaya sentiasa jelas
  function drawValve() {
    spr(flooded() ? frame(3, 'switch_blue', 'switch_blue_pressed') : 'switch_blue', sx(VALVE.x - 0.5), sy(VALVE.y - 1), TS, TS);
    label('INJAP', VALVE.x, VALVE.y - 1.2, '#fff');
  }
  function drawItem(it) {
    const isOrder = !!it.order;
    const bob = isOrder && it.ground ? Math.sin(S.time * 3 + it.x) * TS * 0.05 : 0;
    const name = it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind;
    spr(name, sx(it.x - 0.5), sy(it.y - 1) + bob, TS, TS);
    if (isOrder) { ctx.strokeStyle = 'rgba(255,240,150,0.85)'; ctx.lineWidth = TS * 0.05; ctx.beginPath(); ctx.arc(sx(it.x), sy(it.y - 0.5), TS * (0.55 + 0.05 * Math.sin(S.time * 4)), 0, 7); ctx.stroke(); }
  }
  function drawPlayer(p, active) {
    if (p.hitT > 0 && Math.floor(p.hitT * 12) % 2) return;
    let fr = 'idle';
    if (p.climb) fr = Math.floor(p.y * 3) % 2 ? 'climb_a' : 'climb_b';
    else if (p.swim) fr = frame(4, 'walk_a', 'jump');
    else if (!p.ground) fr = 'jump';
    else if (Math.abs(p.vx) > 0.5) fr = Math.floor(p.anim * 8) % 2 ? 'walk_a' : 'walk_b';
    if (p.hitT > 0.6) fr = 'hit';
    spr(`character_${p.role.col}_${fr}`, sx(p.x - 1), sy(p.y - 2), TS * 2, TS * 2, p.face < 0, active ? 1 : 0.85);
    if (p.carry) {
      const it = p.carry;
      spr(it.kind === 'bomb' ? (it.lit > 0 && Math.floor(it.lit * 8) % 2 ? 'bomb_active' : 'bomb') : it.kind, sx(p.x - 0.4), sy(p.y - 2.25), TS * 0.8, TS * 0.8);
    }
    if (active) {
      const ay = sy(p.y - (p.carry ? 2.5 : 1.75)) + Math.sin(S.time * 5) * TS * 0.06;
      ctx.fillStyle = p.role.hex; ctx.strokeStyle = '#26203a'; ctx.lineWidth = TS * 0.05;
      ctx.beginPath(); ctx.moveTo(sx(p.x) - TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x) + TS * 0.18, ay - TS * 0.22); ctx.lineTo(sx(p.x), ay); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (holdT > 0) {
        const info = interactInfo(p);
        if (info && info.hold) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = TS * 0.1; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y - 0.7), TS * 0.9, -1.57, -1.57 + holdT / info.hold * 6.283); ctx.stroke(); }
      }
    } else label(String(S.players.indexOf(p) + 1), p.x, p.y - 1.65, p.role.hex);
  }
  function drawDark(alpha) {
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, VW, VH);
    dctx.fillStyle = `rgba(10,8,25,${alpha})`; dctx.fillRect(0, 0, VW, VH);
    dctx.globalCompositeOperation = 'destination-out';
    const light = (x, y, r) => {
      const cx = sx(x), cy = sy(y), rr = r * TS;
      if (cx < -rr || cx > VW + rr || cy < -rr || cy > VH + rr) return;
      const g = dctx.createRadialGradient(cx, cy, rr * 0.2, cx, cy, rr);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      dctx.fillStyle = g; dctx.beginPath(); dctx.arc(cx, cy, rr, 0, 7); dctx.fill();
    };
    for (const p of S.players) light(p.x, p.y - 0.8, S.crisis && S.crisis.k === 'gelap' ? 5.5 : 4);
    for (const t of S.torches) if (t.lit) light(t.x, t.y - 0.6, 3);
    light(LAMP.x, LAMP.y - 1, 1.5);
    // Cahaya lava dan permukaan
    const x0 = Math.floor(camX - VW / 2 / TS) - 1, x1 = Math.ceil(camX + VW / 2 / TS) + 1;
    const y0 = Math.floor(camY - VH / 2 / TS) - 1, y1 = Math.ceil(camY + VH / 2 / TS) + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x += 2) if (tileAt(x, y) === 'L' && tileAt(x, y - 1) !== 'L') light(x + 0.5, y, 2.2);
    if (!(S.crisis && S.crisis.k === 'gelap')) {
      dctx.fillStyle = 'rgba(0,0,0,1)';
      for (let x = Math.max(0, x0); x <= Math.min(LW - 1, x1); x++) dctx.fillRect(sx(x), 0, TS, Math.max(0, sy(GS[x] + 1.5)));
    }
    ctx.drawImage(dark, 0, 0);
  }
  function targets() {
    const out = [];
    const B = S.boss;
    if (B && B.dead <= 0) {   // tunjuk stesen role yang sedang dikawal
      const r = P().role.id, c = '#ffe066';
      if (r === 'kuat') {
        if (P().carry && P().carry.bomb) out.push({ x: LOADER.x, y: LOADER.y - 0.5, icon: 'block_strong_danger', col: c });
        else { const d = DISPENSERS.reduce((a, q) => (dist(P().x, P().y, q.x, q.y) < dist(P().x, P().y, a.x, a.y) ? q : a)); out.push({ x: d.x, y: d.y - 0.5, icon: 'bomb', col: c }); }
      }
      if (r === 'pemanjat') out.push({ x: PERCH.x, y: PERCH.y - 0.5, icon: 'star', col: c });
      if (r === 'jurutera') out.push({ x: PANEL.x, y: PANEL.y - 0.5, icon: 'block_strong_danger', col: c });
      if (r === 'penyelam') for (const q of B.puddles) out.push({ x: q.x, y: BOSS.ground - 0.5, icon: 'lava_top', col: '#ff8a4a' });
      return out;
    }
    for (const o of S.orders) {
      if (o.item && !o.item.gone) {
        const held = S.players.find((p) => p.carry === o.item);
        const nc = held && (gateShut() && held.x > 9 && held.x < 47 && held.y > 22 ? CHUTES.slice(0, 1) : CHUTES).reduce((a, c) => (dist(held.x, held.y, c.x, c.y) < dist(held.x, held.y, a.x, a.y) ? c : a));
        out.push(held ? { x: nc.x, y: nc.y - 0.5, icon: 'block_strong_coin', col: '#ffe066' } : { x: o.item.x, y: o.item.y - 0.5, icon: o.item.kind, col: '#ffe066' });
      }
      if (o.torch) out.push({ x: o.torch.x, y: o.torch.y - 0.5, icon: 'torch_off', col: '#ffb347' });
      if (o.machine) out.push({ x: o.machine.x, y: o.machine.y - 0.5, icon: 'block_exclamation', col: '#7dffa8' });
      if (o.plate) out.push({ x: o.plate.x, y: o.plate.y - 0.5, icon: 'switch_red', col: '#ff8a8a' });
    }
    if (S.crisis) {
      const k = S.crisis.k;
      const at = k === 'banjir' ? VALVE : k === 'gelap' ? LAMP : k === 'panel' ? PANEL : { x: (SHAFT_BLOCK[0] + SHAFT_BLOCK[2] + 1) / 2, y: SHAFT_BLOCK[3] + 1 };
      out.push({ x: at.x, y: at.y - 0.5, icon: k === 'banjir' ? 'switch_blue' : k === 'gelap' ? 'torch_off' : k === 'panel' ? 'block_strong_danger' : 'bricks_brown', col: '#ff5d5d', crisis: true });
    }
    return out;
  }
  function drawMarkers() {
    const pad = TS * 0.8;
    const list = targets();
    const touch = isTouch(), top = touch ? 100 * DPR : pad;   // telefon: penanda tak masuk bawah HUD, dan watak lain cukup di popup peta
    if (!touch) S.players.forEach((p, i) => { if (i !== S.cur) list.push({ x: p.x, y: p.y - 0.8, icon: 'hud_player_' + p.role.col, col: p.role.hex, player: true }); });
    for (const m of list) {
      let x = sx(m.x), y = sy(m.y);
      if (x > pad && x < VW - pad && y > pad && y < VH - pad) continue;
      const cx = VW / 2, cy = VH / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((VW / 2 - pad) / Math.abs(dx || 1), (VH / 2 - pad) / Math.abs(dy || 1));
      x = cx + dx * k; y = Math.max(top, cy + dy * k);
      if (touch && y > VH - 160 * DPR && (x < 150 * DPR || x > VW - 180 * DPR)) y = VH - 160 * DPR;
      if (touch && y < VH - 130 * DPR) x = Math.max(x, 78 * DPR);   // lajur ikon tugasan di kiri
      ctx.fillStyle = m.crisis && Math.floor(S.time * 4) % 2 ? '#ffdede' : 'rgba(255,255,255,0.92)'; ctx.strokeStyle = m.col; ctx.lineWidth = TS * 0.08;
      ctx.beginPath(); ctx.arc(x, y, TS * 0.45, 0, 7); ctx.fill(); ctx.stroke();
      const a = Math.atan2(dy, dx); ctx.fillStyle = m.col; ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * TS * 0.7, y + Math.sin(a) * TS * 0.7);
      ctx.lineTo(x + Math.cos(a + 0.45) * TS * 0.48, y + Math.sin(a + 0.45) * TS * 0.48);
      ctx.lineTo(x + Math.cos(a - 0.45) * TS * 0.48, y + Math.sin(a - 0.45) * TS * 0.48); ctx.fill();
      spr(m.icon, x - TS * 0.3, y - TS * 0.3, TS * 0.6, TS * 0.6);
      if (!m.player) { const d = Math.round(dist(P().x, P().y, m.x, m.y)); ctx.font = `700 ${Math.round(TS * 0.26)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = TS * 0.07; ctx.strokeStyle = 'rgba(30,30,50,0.85)'; ctx.strokeText(d + 'm', x, y + TS * 0.78); ctx.fillStyle = '#fff'; ctx.fillText(d + 'm', x, y + TS * 0.78); }
    }
  }
  // Peta besar juga ialah jeda: masa berhenti semasa ia dibuka
  let mini = null, bigMap = false, petaOnly = false;   // petaOnly = popup peta sahaja (ikon peta); tanpa itu = paparan jeda
  function setMap(v, only) {
    petaOnly = !!v && !!only;
    if (v && (!S || !S.started || S.over || S.won)) return;
    bigMap = v;
    keys.clear(); pressed.clear(); touchJump = touchE = false; stopStick();   // butang hilang semasa jeda, jadi jangan biar ia tersangkut
  }
  function drawMinimap() {
    const touch = isTouch();
    document.body.classList.toggle('map', bigMap); document.body.classList.toggle('peta', petaOnly);
    if (!bigMap) return;   // semasa main peta tak dilukis langsung
    const mw = petaOnly ? Math.min(VW * 0.94, (VH - 64 * DPR) * LW / LH) : Math.min(VW * (touch ? 0.61 : 0.9), 1300 * DPR), k = mw / LW, mh = LH * k;
    const mx = touch && !petaOnly ? VW - mw - 14 * DPR : (VW - mw) / 2;
    const my = (VH - mh) / 2 + (petaOnly ? 12 * DPR : 0);
    if (!mini || mini.width !== Math.ceil(mw)) { mini = document.createElement('canvas'); mini.width = Math.ceil(mw); mini.height = Math.ceil(mh); }
    const g = mini.getContext('2d');
    g.clearRect(0, 0, mini.width, mini.height);
    g.fillStyle = 'rgba(38,32,58,0.8)'; g.fillRect(0, 0, mini.width, mini.height);
    const BC = { n: '#e8f4ff', i: '#bfe6ff', s: '#e8b56a', g: '#6cc04a', p: '#9a6fe0', d: '#b06a3a', '#': null };
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const c = L[y][x];
      const col = c in BC ? (y <= GS[x] + 1 ? BC[c] : null) : c === '~' || (c === 'w' && flooded()) ? '#4aa3ff' : c === 'L' ? '#ff6a2a' : c === '^' ? '#e8edf5' : c === 'B' ? '#c0703a' : c === 'H' ? '#d08a4a' : c === '=' ? '#aab' : c === 'S' ? '#ff5d5d' : c === 'V' ? (vaultOpen() ? null : '#e0b040') : c === 'Z' || c === 'Y' ? '#9aa0aa' : y < GS[x] ? 'rgba(150,200,255,0.18)' : 'rgba(255,255,255,0.2)';
      if (col) { g.fillStyle = col; g.fillRect(x * k, y * k, Math.ceil(k), Math.ceil(k)); }
    }
    g.fillStyle = '#cfd6e0'; g.fillRect((SHIP.x0 + 1) * k, (SHIP.y - 4) * k, (SHIP.x1 - SHIP.x0) * k, 4 * k);
    for (const t of targets()) { if (t.crisis && Math.floor(S.time * 4) % 2) continue; g.fillStyle = t.col; g.fillRect(t.x * k - 2.5 * DPR, t.y * k - 2.5 * DPR, 5 * DPR, 5 * DPR); }
    S.players.forEach((p, i) => {
      g.fillStyle = p.role.hex; g.beginPath(); g.arc(p.x * k, (p.y - 0.7) * k, (i === S.cur ? 6 : 4.5) * DPR, 0, 7); g.fill();
      if (i === S.cur) { g.strokeStyle = '#fff'; g.lineWidth = DPR; g.stroke(); }
    });
    if (bigMap) {
      g.font = `600 ${Math.round((touch ? 8.5 : 11) * DPR)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff';
      for (const [x, y, t] of NAMES) { const h = g.measureText(t).width / 2 + 3 * DPR; g.fillText(t, Math.max(h, Math.min(mini.width - h, x * k)), (y + 0.5) * k); }
    }
    if (bigMap) { ctx.fillStyle = 'rgba(38,32,58,0.7)'; ctx.fillRect(0, 0, VW, VH); }
    ctx.drawImage(mini, mx, my);
    if (bigMap) { ctx.font = `700 ${Math.round(16 * DPR)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText(petaOnly ? `PETA · ${touch ? 'tekan mana-mana' : 'M'} untuk tutup` : 'DIJEDA', mx + mw / 2, my - 9 * DPR); }
  }

  // ---------- HUD ----------
  const teamEl = document.getElementById('team');
  function paintIcons(root) {
    if (!A) return;
    root.querySelectorAll('[data-s]').forEach((el) => {
      const r = A[el.dataset.s]; if (!r) return;
      const size = Number(el.dataset.z) || el.offsetWidth || 32, s = size / Math.max(r[2], r[3]);
      el.style.backgroundImage = `url(${atlas.src})`;
      el.style.backgroundSize = `${atlas.naturalWidth * s}px ${atlas.naturalHeight * s}px`;
      el.style.backgroundPosition = `${-r[0] * s}px ${-r[1] * s}px`;
    });
  }
  function buildHud() {
    teamEl.innerHTML = '';
    S.players.forEach((p, i) => {
      const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', p.role.hex);
      b.innerHTML = `<span class="ic" data-s="hud_player_${p.role.col}"></span><span class="nm"><b>${i + 1}</b> ${p.role.name}</span><span class="cr"></span>`;
      b.addEventListener('click', () => switchTo(i));
      teamEl.appendChild(b); p.card = b;
    });
    paintIcons(teamEl);
  }
  // Nama kawasan muncul sekejap bila watak dikawal masuk kawasan baru
  const area = { cand: '', n: 0, shown: '', t: 0, seen: {} };
  function updateArea(name) {
    const el = document.getElementById('area');
    if (area.t > 0 && (area.t -= 0.1) <= 0) el.classList.remove('on');
    if (S.boss) { el.classList.remove('on'); return; }
    if (name !== area.cand) { area.cand = name; area.n = 0; }
    if (++area.n !== 3 || name === area.shown || S.time - (area.seen[name] ?? -99) < 8) return;   // elak berkelip di sempadan
    area.shown = name; area.seen[name] = S.time; area.t = 2;
    el.textContent = name; el.classList.add('on');
  }
  let hudT = 0, orderKey = '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function updateHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.1;
    const me = P();
    updateArea(zoneName(me.x, me.y - 0.5));
    S.players.forEach((p, i) => {
      p.card.classList.toggle('on', i === S.cur);
      p.card.querySelector('.cr').textContent = zoneName(p.x, p.y - 0.5) + (p.carry ? ' · bawa ' + ITEM_NAME[p.carry.kind] : '');
    });
    const B = S.boss, bb = document.getElementById('bossbar');
    bb.hidden = !B;
    const box = document.getElementById('orders');
    if (B) {
      bb.querySelector('u').style.width = (B.hp / B.max * 100) + '%';
      bb.querySelector('span').textContent = B.dead > 0 ? 'Tumbang!' : B.intro > 0 ? 'Bangun...' : `${Math.ceil(B.hp)}/${B.max}${B.phase === 2 ? ' · MENGAMUK' : ''}`;
      const jobs = [
        ['kuat', 'bomb', 'Si Kuat: bawa bom ke meriam', `Peluru ${B.ammo}/3`],
        ['pemanjat', 'star', `Pemanjat: panjat Menara Pandu, tahan ${isTouch() ? 'Guna' : 'E'}`, B.mark > 0 ? `Ditanda ${Math.ceil(B.mark)}s` : 'Belum ditanda'],
        ['jurutera', 'block_strong_danger', 'Jurutera: tembak dari panel enjin', B.ammo && B.mark > 0 ? 'SEDIA!' : 'Tunggu'],
        ['penyelam', 'water', 'Penyelam: pijak lopak lava', `${B.puddles.length} lopak`],
      ];
      const k2 = 'boss|' + me.role.id + '|' + jobs.map((j) => j[3]).join();
      if (k2 !== orderKey) {
        orderKey = k2;
        box.innerHTML = jobs.map(([r, ic, t, st]) => `<li data-who="${r}" class="job ${r === me.role.id ? 'part' : ''}"><span class="ic" data-s="${ic}"></span><div><b>${esc(t)}</b><small>${esc(st)}</small></div></li>`).join('');
        paintIcons(box);
      }
    }
    const key = S.orders.map((o) => o.id).join() + '|' + me.role.id;
    const faces = (o) => o.who.map((id) => `<span class="ic face" data-z="20" data-s="hud_player_${ROLES.find((q) => q.id === id).col}"></span>`).join('');
    const roleChip = (o) => o.who.length ? o.who.map((id) => { const r = ROLES.find((q) => q.id === id); return `<span class="who" style="--c:${r.hex}">${r.name}</span>`; }).join('') : '<span class="who any">Semua</span>';
    if (!B) {
    if (key !== orderKey) {
      orderKey = key;
      box.innerHTML = S.orders.length ? S.orders.map((o) => `<li data-id="${o.id}" data-who="${o.who.join()}" class="${o.type === 'hantar' ? 'part' : ''} ${!o.who.length || o.who.includes(me.role.id) ? 'mine' : ''}"><span class="ic" data-s="${o.icon}"></span><div><b>${esc(o.text)}</b><small>${esc(o.hint)}</small><p>${roleChip(o)}</p><i><u></u></i></div><em>${esc(o.reward)}</em>${faces(o)}</li>`).join('')
        : '<li class="empty">Tugasan baru akan masuk...</li>';
      paintIcons(box);
    }
    for (const o of S.orders) {
      const li = box.querySelector(`[data-id="${o.id}"]`); if (!li) continue;
      li.querySelector('u').style.width = Math.max(0, o.t / o.max * 100) + '%';
      if (o.seenAt === undefined) o.seenAt = S.time;
      li.classList.toggle('new', S.time - o.seenAt < 5);   // telefon: nama tugasan 5 saat, kemudian ikon sahaja
      li.classList.toggle('late', o.t < 20);
    }
    }
    const st = bossStep(), sb = document.getElementById('step');
    sb.hidden = !st;
    if (st) {
      const [id, text] = st, mine = id === me.role.id, r = ROLES.find((q) => q.id === id), txt = mine ? text[0].toUpperCase() + text.slice(1) : `${r.name}: ${text}`;
      const b = sb.querySelector('b'), ic = sb.querySelector('.ic');
      if (b.textContent !== txt) { b.textContent = txt; ic.dataset.s = 'hud_player_' + r.col; ic.dataset.z = 32; paintIcons(sb); }
      sb.classList.toggle('mine', mine);
    }
    const pz = document.getElementById('pause'); pz.textContent = bigMap ? 'Sambung' : isTouch() ? 'II' : 'Jeda'; pz.setAttribute('aria-label', bigMap ? 'Sambung' : 'Jeda');
    const w = document.getElementById('wires');
    w.hidden = !!B || me.role.id !== 'jurutera'; document.getElementById('score').hidden = !!B;
    w.classList.toggle('other', me.role.id !== 'jurutera');
    if (me.role.id === 'jurutera') {
      const name = (t) => t === 'harta' ? 'Pintu Bilik Harta' : MACHINES.find((m) => m.id === t).name;
      w.innerHTML = '<b>Wayar tuas (rahsia Jurutera)</b>' + S.levers.map((l) => `<span class="${l.on ? 'on' : ''}">Tuas ${l.n} → ${name(l.target)}</span>`).join('');
    } else w.innerHTML = '<b>Wayar tuas</b><span>Cuma Jurutera tahu tuas mana untuk apa. Tanya dia!</span>';
    const cb = document.getElementById('crisis');
    if (S.crisis) {
      const c = CRISES[S.crisis.k];
      cb.hidden = false;
      cb.innerHTML = `<b>${c.title}</b><span>${c.task}</span>${S.crisis.penalised ? '<em>-10/10s</em>' : `<em>${Math.ceil(S.crisis.t)}s</em>`}`;
      cb.classList.toggle('mine', me.role.id === c.role);
    } else cb.hidden = true;
    const left = Math.max(0, Math.ceil(ROUND - S.time));
    document.getElementById('time').textContent = B ? 'BOSS' : `Boss ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    document.getElementById('score').textContent = B ? '' : `Pangkalan ${100 + S.prep.shield} · Peluru ${Math.min(3, S.prep.ammo)}/3 · Boss −${S.prep.weak} HP`;
    document.getElementById('parts').innerHTML = B ? `Pangkalan <b>${Math.max(0, Math.ceil(B.hull / B.hullMax * 100))}%</b>` : `Meriam <b>${S.parts}/${PARTS_NEED}</b>`;
    const info = interactInfo(me);
    const pr = document.getElementById('prompt');
    const bG = document.getElementById('bE'); bG.classList.toggle('on', !!info && !/^(Hanya|Terlalu)/.test(info.label)); bG.textContent = info && info.hold ? 'Tahan' : 'Guna';
    document.getElementById('bQ').hidden = !me.carry;
    pr.hidden = !info && (!me.carry || isTouch());
    pr.textContent = isTouch() ? (info ? info.label : '') : info ? `E${info.hold ? ' (tahan)' : ''}: ${info.label}${me.carry ? '   ·   Q: Baling' : ''}` : (me.carry ? 'Q: Baling' : '');
  }

  function end() {
    if (S.over) return; S.over = true; sfx('magic', 0.7);
    const el = document.getElementById('screen-end');
    const B = S.boss, hp = B ? Math.max(0, Math.ceil(B.hull / B.hullMax * 100)) : 0;
    const stats = `Bahagian meriam: ${S.parts}/${PARTS_NEED} · Tugasan siap: ${S.done} · Bencana diatasi: ${S.crisesFixed}.`;
    if (S.won) {
      const st = hp >= 70 ? 3 : hp >= 35 ? 2 : 1;
      el.querySelector('h2').textContent = `${'★'.repeat(st)}${'☆'.repeat(3 - st)}  Raksasa Teras tumbang!`;
      el.querySelector('p').textContent = `Pangkalan selamat dengan ${hp}% kekuatan. ${stats} 3 bintang: menang dengan pangkalan 70% atau lebih.`;
    } else {
      el.querySelector('h2').textContent = 'Pangkalan musnah';
      el.querySelector('p').textContent = `Raksasa Teras masih ada ${B ? Math.ceil(B.hp) : '?'} nyawa. ${stats} Lebih banyak bahagian meriam dan tugasan = boss lebih lemah, pangkalan lebih kuat.`;
    }
    el.hidden = false;
  }

  // ---------- Sentuh ----------
  const stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null, sc = { x: 0, y: 0 };
  stickEl.addEventListener('pointerdown', (e) => { sid = e.pointerId; stickEl.setPointerCapture(sid); const r = stickEl.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; mv(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === sid) mv(e); });
  function stopStick() { sid = null; stick.x = stick.y = 0; knob.style.transform = ''; }
  const stop = (e) => { if (e.pointerId === sid) stopStick(); };
  stickEl.addEventListener('pointerup', stop); stickEl.addEventListener('pointercancel', stop);
  function mv(e) {
    const R = stickEl.offsetWidth / 2; let dx = e.clientX - sc.x, dy = e.clientY - sc.y; if (rot) [dx, dy] = [dy, -dx]; const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    stick.x = dx / R; stick.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  const bJ = document.getElementById('bJ');
  bJ.addEventListener('pointerdown', (e) => { e.preventDefault(); touchJump = true; pressed.add('TouchJump'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bJ.addEventListener(ev, () => { touchJump = false; }));
  const bE = document.getElementById('bE');
  bE.addEventListener('pointerdown', (e) => { e.preventDefault(); touchE = true; pressed.add('KeyE'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bE.addEventListener(ev, () => { touchE = false; }));
  document.getElementById('bQ').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('KeyQ'); });
  // Tekan tugasan: tukar ke watak yang boleh membuatnya. Kalau watak sekarang sudah boleh, telefon buka/tutup senarai penuh.
  function goRole(who) {
    if (!who.length || who.includes(P().role.id)) return false;
    switchTo(ROLES.findIndex((r) => r.id === who[0])); setMap(false); return true;
  }
  document.getElementById('orders').addEventListener('click', (e) => {
    const li = e.target.closest('li'); if (!S || !S.started) return;
    if (!(li && goRole((li.dataset.who || '').split(',').filter(Boolean))) && isTouch()) setMap(!bigMap);
  });
  document.getElementById('crisis').addEventListener('click', () => { if (S && S.crisis) goRole([CRISES[S.crisis.k].role]); });
  document.getElementById('step').addEventListener('click', () => { const st = S && bossStep(); if (st) goRole([st[0]]); });
  document.getElementById('pause').addEventListener('click', (e) => { setMap(!bigMap); e.currentTarget.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setMap(true); });
  document.getElementById('mapBtn').addEventListener('click', (e) => { setMap(!bigMap, true); e.currentTarget.blur(); });
  document.getElementById('bM').addEventListener('pointerdown', (e) => { e.preventDefault(); setMap(false); });   // lapisan penuh: tekan untuk tutup
  addEventListener('keydown', (e) => { if (['KeyM', 'KeyP', 'Escape'].includes(e.code) && !e.repeat && S && S.started) setMap(!bigMap, e.code === 'KeyM'); });

  // ---------- Mula ----------
  function start() {
    init(); buildHud(); S.started = true; orderKey = ''; setMap(false); area.shown = area.cand = ''; area.seen = {};
    document.body.classList.add('playing');
    document.getElementById('screen-start').hidden = true;
    document.getElementById('screen-end').hidden = true;
    toast(isTouch() ? 'Tekan tugasan untuk tukar ke watak yang sesuai.' : 'Kumpul 6 bahagian meriam sebelum boss bangun. 1–4 tukar watak · M peta · P jeda');
  }
  document.getElementById('howBtn').addEventListener('click', (e) => {
    const h = document.getElementById('how'); h.hidden = !h.hidden; e.currentTarget.setAttribute('aria-expanded', String(!h.hidden));
    if (!h.hidden) h.scrollIntoView({ block: 'nearest' });
  });
  document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => { goLandscape(); start(); }));
  document.getElementById('restart').addEventListener('click', () => { if (S && S.started) start(); });
  document.getElementById('mute').addEventListener('click', (e) => { muted = !muted; e.currentTarget.textContent = muted ? 'Bunyi: tutup' : 'Bunyi: buka'; });

  function showRoles() {
    const ul = document.getElementById('roles');
    if (ul.children.length || !A) return;
    ROLES.forEach((r, i) => {
      const li = document.createElement('li'); li.style.setProperty('--c', r.hex);
      li.innerHTML = `<span class="ic" data-s="hud_player_${r.col}"></span><div><b>${i + 1}. ${r.name}</b><span>${r.can}</span></div>`;
      ul.appendChild(li);
    });
    paintIcons(ul);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (A && atlas.complete) {
      showRoles();
      if (!S) init();
      if (S.started && !S.over && !bigMap) update(dt); else pressed.clear();
      draw();
      if (S.started) updateHud(dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.__pr = { get state() { return S; }, start, switchTo, get level() { return L; }, newOrder, startCrisis, fixCrisis, completeOrder, tileAt, zoneName, LW, LH,
    toggleMap: () => setMap(!bigMap),
    // Untuk bot ujian
    solidTile, flooded: () => S && flooded(), vaultOpen: () => S && vaultOpen(), leverFor: (t) => leverFor(t), shaftBlocked,
    startBoss, fireCannon,
    consts: { PERCH, LOADER, BOSS, CHUTE, CHUTES, DISPENSERS, LEVERS_X, MACHINES, VALVE, LAMP, PANEL, DISPENSER, SHAFT_BLOCK, CRISES, ROUND } };
})();
