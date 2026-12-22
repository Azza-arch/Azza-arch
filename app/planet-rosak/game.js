// PLANET ROSAK · platformer co-op tanpa pengkhianat
// Kapal terhempas di planet asing. Empat kru, setiap seorang ada kebolehan sendiri.
// Kumpul bahagian kapal yang bertaburan di lima biom dan ruang bawah tanah, siapkan
// tugasan, baiki bencana, dan terbangkan kapal sebelum masa tamat.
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
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    VW = Math.floor(innerWidth * DPR); VH = Math.floor(innerHeight * DPR);
    cv.width = VW; cv.height = VH; dark.width = VW; dark.height = VH;
    TS = Math.round(Math.max(24 * DPR, Math.min(VH / 14, VW / 19)));
  }
  addEventListener('resize', resize); resize();

  // ---------- Peta ----------
  // Permukaan (tanah sekitar baris 20): Salji | Gurun | Padang (kapal) | Hutan Ungu | Gunung Berapi
  // Terowong atas: terbuka baris 27-32, lantai 33.  Gua bawah: terbuka 36-44, lantai 45.
  // Aci tengah (x 94-99) sambung permukaan, terowong dan gua dengan platform sehala.
  const LW = 172, LH = 50;
  let L = [], L0 = [], GS = [];
  const SOLID = '#nsgpdB';
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L[y][x] = c; };
  const biomeChar = (x) => x <= 34 ? 'n' : x <= 64 ? 's' : x <= 104 ? 'g' : x <= 136 ? 'p' : 'd';
  function buildLevel() {
    L = [];
    for (let y = 0; y < LH; y++) L.push(new Array(LW).fill('#'));
    // Profil tanah permukaan
    GS = new Array(LW).fill(20);
    const setG = (a, b, g) => { for (let x = a; x <= b; x++) GS[x] = g; };
    setG(8, 13, 18); setG(26, 26, 18); setG(27, 33, 16); setG(34, 34, 18);   // Salji: bukit dan dataran tinggi
    setG(40, 45, 18); setG(52, 56, 18); setG(57, 57, 21); setG(58, 64, 15);   // Gurun: bukit pasir, lubang spring, mesa
    setG(65, 65, 17); setG(66, 66, 19);                                        // anak tangga Padang -> mesa
    setG(101, 104, 19);                                                        // Padang
    setG(137, 145, 21); setG(146, 147, 23); setG(148, 156, 21); setG(157, 158, 23);
    setG(159, 159, 21); setG(160, 161, 19); setG(162, 163, 17); setG(164, 170, 15); // Gunung Berapi
    for (let x = 1; x < LW - 1; x++) {
      const b = biomeChar(x);
      for (let y = 0; y < LH; y++) L[y][x] = y < GS[x] ? '.' : y <= Math.max(26, GS[x] + 2) ? b : '#';
    }
    // Lava di lubang gunung berapi
    fill(146, 22, 147, 22, 'L'); fill(157, 22, 158, 22, 'L');
    // Platform awan dan spring di permukaan
    fill(28, 13, 31, 13, '=');                 // atas dataran salji (Pemanjat sahaja)
    fill(15, 15, 18, 15, '=');
    L[20][57] = 'S';                           // spring ke mesa
    fill(108, 18, 111, 18, '='); fill(112, 16, 114, 16, '=');
    // Menara Suar di Hutan Ungu: batang, tangga, platform atas
    fill(119, 9, 120, 16, 'p');   // lorong di bawah menara (baris 17-19) supaya semua boleh lalu
    fill(118, 8, 118, 19, 'H'); fill(115, 8, 117, 8, '='); fill(119, 8, 123, 8, '=');

    // Terowong atas
    fill(3, 27, 168, 32, '.');
    fill(3, 33, 40, 34, 'n');                  // lantai ais di Gua Ais
    fill(30, 33, 31, 35, '.');                 // lubang terjun ke Tasik
    fill(146, 33, 147, 33, 'L'); fill(157, 33, 158, 33, 'L');   // lava di lantai Gua Lava
    fill(139, 33, 142, 35, '.');               // lubang ke Lautan Lava
    // Gua bawah
    fill(3, 36, 168, 44, '.');
    fill(3, 40, 58, 44, '~'); fill(59, 40, 59, 44, '#');          // Tasik Bawah Tanah
    fill(66, 42, 70, 42, '='); fill(74, 40, 78, 40, '='); fill(83, 42, 87, 42, '=');   // Gua Kristal
    fill(102, 45, 109, 46, 'w');               // lekuk yang boleh banjir
    fill(111, 36, 111, 42, '#'); fill(111, 43, 111, 44, 'V');     // pintu Bilik Harta
    fill(125, 36, 125, 44, '#');
    fill(126, 43, 168, 44, 'L');               // Lautan Lava
    for (const [a, b] of [[138, 144], [147, 150], [153, 156], [159, 162], [164, 168]]) fill(a, 40, b, 40, '=');
    fill(139, 34, 140, 34, '='); fill(141, 36, 142, 36, '='); fill(139, 38, 140, 38, '=');   // tangga keluar Lautan Lava
    // Aci tengah
    fill(94, 0, 99, 44, '.');
    // Aci Gurun dan Aci Salji: platform sehala dari terowong ke permukaan, untuk semua role
    for (const [a, b] of [[47, 50], [21, 24]]) {
      fill(a, 20, b, 26, '.');
      for (let y = 21, i = 0; y <= 31; y += 2, i++) fill(i % 2 ? a + 1 : a, y, i % 2 ? b : b - 1, y, '=');
    }
    for (let y = 21, i = 0; y <= 43; y += 2, i++) fill(i % 2 ? 96 : 94, y, i % 2 ? 99 : 97, y, '=');
    // Tangga (Pemanjat)
    fill(18, 20, 18, 32, 'H');                 // Salji -> Gua Ais
    fill(151, 21, 151, 32, 'H');               // Gunung Berapi -> Gua Lava
    fill(167, 33, 167, 39, 'H');               // Gua Lava -> Lautan Lava
    // Tiang di terowong
    fill(100, 27, 100, 29, '#'); fill(136, 27, 136, 28, '#');
    L0 = L.map((r) => r.slice());
  }
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= LW || y >= LH) ? '#' : L[y][x];

  function zoneName(x, y) {
    if (y < 26) {
      if (x >= 75 && x <= 91) return 'Kapal';
      return x <= 34 ? 'Padang Salji' : x <= 64 ? 'Gurun' : x <= 104 ? 'Padang' : x <= 136 ? 'Hutan Ungu' : 'Gunung Berapi';
    }
    if (x >= 94 && x <= 99) return y < 34.5 ? 'Aci Tengah' : 'Dasar Aci';
    if (y < 34.5) return x < 41 ? 'Gua Ais' : x < 94 ? 'Lombong' : x < 137 ? 'Bilik Purba' : 'Gua Lava';
    return x < 60 ? 'Tasik Bawah Tanah' : x < 94 ? 'Gua Kristal' : x < 111 ? 'Lekuk Banjir' : x < 125 ? 'Bilik Harta' : 'Lautan Lava';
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

  // Tempat bahagian kapal muncul, ikut siapa yang boleh sampai
  const SPOTS = {
    high: [[29.5, 13], [122.5, 8], [62.5, 15], [167.5, 15]],
    water: [[15.5, 45], [28.5, 45], [44.5, 45]],
    vault: [[116.5, 45], [121.5, 45]],
    brick: [[43.5, 33], [62.5, 33], [76.5, 33], [64.5, 45], [80.5, 45]],
    lava: [[154.5, 40], [165.5, 40]],
    far: [[4.5, 33], [4.5, 20], [165.5, 33]],
  };
  const SPOT_HINT = { high: 'di tempat tinggi', water: 'di dasar tasik', vault: 'dalam Bilik Harta', brick: 'tertimbus dalam bata', lava: 'atas pulau di Lautan Lava', far: 'di hujung peta' };
  const TORCH_SPOTS = [[12.5, 17], [42.5, 18], [113.5, 16], [133.5, 20], [166.5, 15], [4.5, 33], [130.5, 33], [88.5, 45]];
  const PLATE_SPOTS = [[70.5, 20], [20.5, 33], [126.5, 33], [72.5, 45], [140.5, 21]];
  const MACHINES = [
    { id: 'm_salji', name: 'Penjana Salji', x: 30.5, y: 16 },
    { id: 'm_gurun', name: 'Pam Gurun', x: 59.5, y: 15 },
    { id: 'm_gua', name: 'Penapis Gua', x: 10.5, y: 33 },
  ];
  const ITEM_NAME = {
    bomb: 'bom', weight: 'pemberat',
    gem_blue: 'kristal biru', gem_red: 'kristal merah', gem_green: 'kristal hijau', gem_yellow: 'kristal kuning',
    key_red: 'kunci enjin merah', key_blue: 'kunci enjin biru', saw: 'gear kapal', spring: 'spring pendarat',
  };
  const PART_KINDS = ['gem_blue', 'gem_red', 'gem_green', 'gem_yellow', 'key_red', 'key_blue', 'saw', 'spring'];
  const SHIP = { x0: 76, x1: 90, door: 83.5, y: 20 };
  const CHUTE = { x: SHIP.door, y: 20 };
  const LEVERS_X = [105.5, 108.5, 111.5, 114.5];
  const PANEL = { x: 89.5, y: 20 }, LAMP = { x: 116.5, y: 8 }, VALVE = { x: 8.5, y: 45 }, DISPENSERS = [{ x: 73.5, y: 20 }, { x: 88.5, y: 33 }], DISPENSER = DISPENSERS[0];
  const CHUTES = [{ x: SHIP.door, y: 20, name: 'kapal' }, { x: 101.5, y: 33, name: 'Lif Kargo' }];
  const SHAFT_BLOCK = [94, 24, 99, 25];

  // Musuh setiap biom. stomp: boleh dipijak
  const ENEMY_DEFS = [
    ['mouse', 2.5, 7, 20], ['snail', 35.5, 39.5, 20], ['worm_normal', 58.5, 63.5, 15], ['slime_normal', 67.5, 75, 20],
    ['bee', 66, 92, 15], ['ladybug', 105, 115.5, 20], ['frog', 125, 135.5, 20], ['slime_fire', 164.5, 169.5, 15], ['fly', 139, 166, 16],
    ['slime_spike', 6, 28, 33], ['worm_ring', 52, 72, 33], ['mouse', 118, 134, 33], ['slime_fire', 160, 166.5, 33],
    ['fish_blue', 8, 30, 42], ['fish_yellow', 34, 55, 43.5], ['snail', 61, 91, 45], ['fly', 139, 166, 37],
  ];
  const STOMP = { mouse: 'mouse_rest', snail: 'snail_shell', worm_normal: 'worm_normal_rest', slime_normal: 'slime_normal_flat', ladybug: 'ladybug_rest', frog: 'frog_rest', worm_ring: 'worm_ring_rest' };
  const FLY = { bee: 1, fly: 1 }, SWIM = { fish_blue: 1, fish_yellow: 1 };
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
      role, x: 80.5 + i * 1.3, y: 20, vx: 0, vy: 0, face: 1, ground: false, climb: false, swim: false,
      carry: null, check: { x: 80.5 + i * 1.3, y: 20 }, checkT: 0, hitT: 0, anim: 0, coyote: 0, falls: 0, springT: 0,
    }));
    const targets = shuffle(['harta', 'm_salji', 'm_gurun', 'm_gua']);
    S = {
      players, cur: 0, time: 0, over: false, started: false, won: false, launchT: 0,
      items: [mkItem('weight', 92.5, 20, { home: true })],
      levers: LEVERS_X.map((x, i) => ({ x, y: 33, n: i + 1, on: false, target: targets[i] })),
      orders: [], torches: [], plates: [], nextOrder: 2, orderSeq: 0, parts: 0,
      crisis: null, nextCrisis: 55, crisisBag: [], crisesFixed: 0,
      score: 0, done: 0, failed: 0, bombT: [0, 0], fx: [], toastT: 0, shake: 0,
      enemies: ENEMY_DEFS.map(([kind, x0, x1, y], i) => ({ kind, x: rnd(x0, x1), y, by: y, x0, x1, dir: i % 2 ? 1 : -1, sp: rnd(1.2, 2), t: rnd(0, 6), flat: 0, hop: 0, vy: 0 })),
      cam: { x: 83, y: 16 },
    };
    spawnBomb(0); spawnBomb(1);
  }
  function mkItem(kind, x, y, extra = {}) {
    return { kind, x, y, vx: 0, vy: 0, spawn: { x, y }, lit: 0, ground: false, gone: false, ...extra };
  }
  function spawnBomb(i) { const d = DISPENSERS[i]; S.items.push(mkItem('bomb', d.x, d.y, { bomb: true, home: i })); }

  // ---------- Tugasan ----------
  const busySpots = () => S.orders.filter((o) => o.spot).map((o) => o.spot.join());
  function newOrder() {
    const partsActive = S.orders.filter((o) => o.type === 'hantar').length;
    const need = PARTS_NEED - S.parts - partsActive;
    const kinds = ['obor', 'mesin', 'suis'];
    if (need > 0) kinds.push('hantar', 'hantar', 'hantar');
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
      const cat = pick(['high', 'water', 'vault', 'brick', 'lava', 'far', 'brick', 'water', 'high']);
      const spot = pick(SPOTS[cat].filter((s) => !busySpots().includes(s.join()))) || SPOTS.far[0];
      const item = mkItem(kind, spot[0], spot[1], { order: id, part: true });
      if (cat === 'brick') brickPocket(Math.floor(spot[0]), spot[1]);
      S.items.push(item);
      S.orders.push({ id, type, item, spot, cat, t: 180, max: 180, pts: 50,
        text: `Bawa ${ITEM_NAME[kind]} ke kapal / Lif Kargo`, hint: `${zoneName(spot[0], spot[1] - 0.5)} · ${SPOT_HINT[cat]}`, icon: kind });
    } else if (type === 'obor') {
      const free = TORCH_SPOTS.filter((s) => !S.torches.some((t) => t.x === s[0] && !t.lit));
      const s = pick(free); const torch = { x: s[0], y: s[1], lit: false, order: id };
      S.torches = S.torches.filter((t) => !(t.x === s[0] && t.lit)); S.torches.push(torch);
      S.orders.push({ id, type, torch, t: 80, max: 80, pts: 25, text: `Nyalakan suar di ${zoneName(s[0], s[1] - 0.5)}`, hint: 'sentuh suar untuk nyalakan', icon: 'torch_off' });
    } else if (type === 'mesin') {
      const free = MACHINES.filter((m) => !S.orders.some((o) => o.machine === m));
      const m = pick(free);
      S.orders.push({ id, type, machine: m, t: 100, max: 100, pts: 35, text: `Hidupkan ${m.name}`, hint: 'Jurutera tarik tuas betul di Bilik Purba, kemudian tekan E di mesin', icon: 'block_exclamation' });
    } else {
      const s = pick(PLATE_SPOTS); const plate = { x: s[0], y: s[1], hold: 0, order: id };
      S.plates.push(plate);
      S.orders.push({ id, type, plate, t: 100, max: 100, pts: 30, text: `Letak pemberat atas suis di ${zoneName(s[0], s[1] - 0.5)}`, hint: 'Si Kuat bawa pemberat dari tepi kapal', icon: 'switch_red' });
    }
    sfx('select', 0.4);
  }
  function brickPocket(x, fy) {
    fill(x - 1, fy - 3, x + 1, fy - 3, 'B'); fill(x - 1, fy - 2, x - 1, fy - 1, 'B'); fill(x + 1, fy - 2, x + 1, fy - 1, 'B');
  }
  function completeOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.score += o.pts; S.done++;
    if (o.type === 'hantar') {
      S.parts++;
      toast(S.parts >= PARTS_NEED ? 'Kapal siap dibaiki! Berlepas!' : `Bahagian kapal dipasang: ${S.parts}/${PARTS_NEED}`);
      if (S.parts >= PARTS_NEED) launch();
    } else toast(`Tugasan siap: +${o.pts}`);
    sfx('gem', 0.6);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
  }
  function failOrder(o) {
    S.orders = S.orders.filter((q) => q !== o);
    S.score = Math.max(0, S.score - 10); S.failed++;
    if (o.item) { const h = S.players.find((p) => p.carry === o.item); if (h) h.carry = null; o.item.gone = true; }
    if (o.torch) S.torches = S.torches.filter((t) => t !== o.torch);
    if (o.plate) S.plates = S.plates.filter((p) => p !== o.plate);
    sfx('bump', 0.5); toast(o.type === 'hantar' ? 'Isyarat bahagian kapal hilang. Ia akan muncul di tempat lain.' : 'Tugasan terlepas: -10');
  }

  // ---------- Bencana ----------
  const CRISES = {
    banjir: { title: 'GUA BANJIR!', who: 'Penyelam', task: 'Penyelam: putar injap di dasar Tasik Bawah Tanah', role: 'penyelam' },
    gelap: { title: 'GERHANA!', who: 'Pemanjat', task: 'Pemanjat: nyalakan lampu di puncak Menara Suar (Hutan Ungu)', role: 'pemanjat' },
    panel: { title: 'ENJIN ROSAK!', who: 'Jurutera', task: 'Jurutera: baiki panel enjin di tepi kapal (tuas mati)', role: 'jurutera' },
    runtuh: { title: 'GEMPA BUMI!', who: 'Si Kuat', task: 'Si Kuat: letupkan batu yang tutup Aci Tengah', role: 'kuat' },
  };
  function startCrisis() {
    if (!S.crisisBag.length) S.crisisBag = shuffle(Object.keys(CRISES));
    const k = S.crisisBag.pop();
    S.crisis = { k, t: 45, penalised: false };
    if (k === 'runtuh') {
      const [x0, y0, x1, y1] = SHAFT_BLOCK;
      fill(x0, y0, x1, y1, 'B');
      for (const p of S.players) if (hits(p.x, p.y, 0.4, 1.4)) { p.y = 28; p.vy = 0; }
    }
    if (k === 'banjir') for (const p of S.players) if (p.role.id !== 'penyelam' && inWaterAt(p.x, p.y - 0.3)) respawn(p);
    sfx('hurt', 0.7); S.shake = 0.5;
  }
  function fixCrisis() {
    if (!S.crisis) return;
    const k = S.crisis.k;
    if (!S.crisis.penalised) { S.score += 20; toast(`${CRISES[k].title.replace('!', '')} diatasi: +20`); } else toast('Bencana diatasi.');
    S.crisis = null; S.crisesFixed++; S.nextCrisis = S.time + rnd(55, 75);
    sfx('magic', 0.7);
  }
  const flooded = () => S.crisis && S.crisis.k === 'banjir';
  const panelOk = () => !(S.crisis && S.crisis.k === 'panel');
  const leverFor = (target) => S.levers.find((l) => l.target === target);
  const vaultOpen = () => panelOk() && leverFor('harta').on;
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

  function respawn(p, why) {
    if (p.hitT > 0) return;
    sfx('hurt', 0.5); puff(p.x, p.y - 0.7, '#fff');
    if (p.carry) { const it = p.carry; it.x = p.check.x; it.y = p.check.y - 0.1; it.vx = it.vy = 0; p.carry = null; }
    p.x = p.check.x; p.y = p.check.y; p.vx = p.vy = 0; p.climb = false; p.hitT = 1; p.falls++;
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
      const d = dist(p.x, p.y - 0.5, it.x, it.y - 0.4); if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  function interactInfo(p) {
    const near = (o, r = 1.2) => dist(p.x, p.y, o.x, o.y) < r;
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
      if (!panelOk()) return { label: 'Enjin rosak. Baiki panel di kapal dulu', act: () => sfx('bump', 0.3) };
      return { label: `Tarik tuas ${l.n}`, act: () => { l.on = !l.on; sfx('magic', 0.4); } };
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
      if (Math.random() < 0.6) puff(rnd(SHIP.x0 + 3, SHIP.x1 - 3), SHIP.y - S.launchT * S.launchT * 2, '#ffb347', 2);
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
        if (it.y > LH || hits(it.x, it.y, 0.25, 0.5) || inLava(it.x, it.y - 0.2)) { it.x = it.spawn.x; it.y = it.spawn.y; it.vx = it.vy = 0; }
      }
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

    for (const o of [...S.orders]) { o.t -= dt; if (o.t <= 0) failOrder(o); }
    if (S.time >= S.nextOrder && S.orders.length < 4) { newOrder(); S.nextOrder = S.time + (S.orders.length < 3 ? 5 : 20); }

    if (!S.crisis && S.time >= S.nextCrisis && S.time < ROUND - 30) startCrisis();
    if (S.crisis) {
      S.crisis.t -= dt;
      if (!S.crisis.penalised && S.crisis.t <= 0) { S.crisis.penalised = true; S.crisis.tick = 10; S.score = Math.max(0, S.score - 20); toast('Bencana tak diatasi: -20, kemudian -10 setiap 10 saat!'); sfx('hurt', 0.6); }
      else if (S.crisis.penalised && (S.crisis.tick -= dt) <= 0) { S.crisis.tick = 10; S.score = Math.max(0, S.score - 10); toast('Bencana masih berlaku: -10'); sfx('hurt', 0.4); }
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

    const tx = Math.max(VW / 2 / TS, Math.min(LW - VW / 2 / TS, me.x));
    const ty = Math.max(VH / 2 / TS, Math.min(LH - VH / 2 / TS, me.y - 1));
    S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 7); S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 7);

    if (S.time >= ROUND) end();
    pressed.clear();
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
    const acc = p.ground ? 40 : 22;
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
    if (p.checkT > 0) return;
    p.checkT = 0.4;
    if (p.swim) { if (!S.enemies.some((e) => SWIM[e.kind] && dist(p.x, p.y, e.x, e.y) < 3)) p.check = { x: p.x, y: p.y }; return; }
    if (!p.ground) return;
    let safe = !S.enemies.some((e) => dist(p.x, p.y, e.x, e.y) < 3);
    const below = (dx) => tileAt(Math.floor(p.x + dx), Math.floor(p.y + 0.05));
    for (const dx of [-0.4, 0, 0.4]) { const b = below(dx); if (b === '.' || b === 'w' || b === 'V' || b === 'S' || b === 'L') safe = false; }
    for (let x = Math.floor(p.x - 1.5); x <= Math.floor(p.x + 1.5); x++) if (tileAt(x, Math.floor(p.y - 0.1)) === 'L' || tileAt(x, Math.floor(p.y + 0.5)) === 'L') safe = false;
    if (safe) p.check = { x: p.x, y: p.y };
  }

  // ---------- Lukis ----------
  function spr(name, x, y, w, h, flip = false, alpha = 1) {
    const r = A && A[name]; if (!r) return;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    if (flip) { ctx.save(); ctx.translate(Math.round(x + w), Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(atlas, r[0], r[1], r[2], r[3], 0, 0, Math.ceil(w), Math.ceil(h)); ctx.restore(); }
    else ctx.drawImage(atlas, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
    if (alpha !== 1) ctx.globalAlpha = 1;
  }
  let camX = 0, camY = 0;
  const sx = (x) => Math.round((x - camX) * TS + VW / 2);
  const sy = (y) => Math.round((y - camY) * TS + VH / 2);
  const frame = (n, a, b) => (Math.floor(S.time * n) % 2 ? a : b);
  const BIOME = { n: 'snow', s: 'sand', g: 'grass', p: 'purple', d: 'dirt', '#': 'stone' };
  const SKY = [[0, [188, 222, 255]], [34, [190, 226, 250]], [50, [255, 226, 180]], [84, [170, 220, 255]], [120, [214, 190, 255]], [150, [255, 182, 160]], [172, [255, 170, 150]]];
  function skyAt(x) {
    for (let i = 1; i < SKY.length; i++) if (x <= SKY[i][0]) {
      const [a, ca] = SKY[i - 1], [b, cb] = SKY[i], k = (x - a) / (b - a);
      return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
    }
    return SKY[SKY.length - 1][1];
  }
  const solidAt = (x, y) => solidTile(tileAt(x, y)) || tileAt(x, y) === 'V';
  function terrainName(c, x, y) {
    const b = BIOME[c];
    const u = !solidAt(x, y - 1), d = !solidAt(x, y + 1), l = !solidAt(x - 1, y), r = !solidAt(x + 1, y);
    if (u) return `terrain_${b}_block_${l ? 'top_left' : r ? 'top_right' : 'top'}`;
    if (d) return `terrain_${b}_block_${l ? 'bottom_left' : r ? 'bottom_right' : 'bottom'}`;
    return `terrain_${b}_block_${l ? 'left' : r ? 'right' : 'center'}`;
  }
  function platformName(x, y) {
    const b = y < 26 ? BIOME[biomeChar(x)] : 'stone';
    const l = tileAt(x - 1, y) !== '=', r = tileAt(x + 1, y) !== '=';
    if (y < 26) return `terrain_${b}_cloud_${l && r ? 'middle' : l ? 'left' : r ? 'right' : 'middle'}`;
    return `terrain_${b}_horizontal_${l && r ? 'middle' : l ? 'left' : r ? 'right' : 'middle'}`;
  }
  // Hiasan (bukan halangan)
  const DECOR = [
    ['snow', 3, 19], ['snow', 10, 17], ['snow', 23, 19], ['rock', 30, 15], ['sign_right', 33, 15],
    ['cactus', 37, 19], ['cactus', 44, 17], ['rock', 48, 19], ['cactus', 54, 17], ['rock', 63, 14],
    ['bush', 67, 19], ['grass', 70, 19], ['mushroom_red', 73, 19], ['fence', 92, 19], ['sign', 93, 19], ['bush', 102, 18], ['grass', 104, 18],
    ['grass_purple', 106, 19], ['mushroom_brown', 110, 19], ['grass_purple', 115, 19], ['grass_purple', 124, 19], ['mushroom_brown', 129, 19], ['grass_purple', 134, 19],
    ['rock', 139, 20], ['fence_broken', 149, 20], ['rock', 160, 18], ['rock', 166, 14], ['flag_red_a', 169, 14],
    ['rock', 15, 32], ['snow', 26, 32], ['chain', 50, 27], ['chain', 69, 27], ['chain', 85, 27], ['rock', 58, 32],
    ['window', 104, 29], ['window', 120, 29], ['window', 131, 29], ['rock', 150, 32], ['mushroom_brown', 64, 44], ['rock', 90, 44],
    ['rock', 61, 38], ['mushroom_brown', 118, 44], ['sign_exit', 101, 44],
  ];
  function drawShip() {
    const lift = S.won ? S.launchT * S.launchT * 2 : 0;
    const Y = (r) => sy(r - lift);
    const rows = [[19, 77, 89], [18, 77, 89], [17, 78, 88], [16, 80, 86], [15, 82, 84]];
    for (const [r, a, b] of rows) for (let x = a; x <= b; x++) {
      let n = 'block_blue';
      if (r === 18 && (x === 79 || x === 87)) n = 'window';
      if (r === 17 && x >= 80 && x <= 85) n = x - 80 < S.parts ? 'block_yellow' : 'block_strong_empty';
      if ((r === 19 || r === 18) && x === 83) continue;
      spr(n, sx(x), Y(r), TS + 1, TS + 1);
    }
    spr(S.won ? 'door_closed_top' : 'door_open_top', sx(83), Y(18), TS, TS); spr(S.won ? 'door_closed' : 'door_open', sx(83), Y(19), TS, TS);
    spr(frame(3, 'flag_blue_a', 'flag_blue_b'), sx(83), Y(14), TS, TS);
    if (S.won) for (const x of [78, 83, 88]) spr('fireball', sx(x), Y(20), TS, TS);
    if (!S.won) label(`KAPAL ${S.parts}/${PARTS_NEED}`, 83.5, 13.6 - lift, '#fff', 0.42);
  }
  function draw() {
    camX = S.cam.x + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    camY = S.cam.y + (S.shake > 0 ? (Math.random() - 0.5) * 0.15 : 0);
    const [cr, cg, cb] = skyAt(camX);
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, `rgb(${cr - 30},${cg - 20},${cb})`); g.addColorStop(1, `rgb(${cr},${cg},${cb})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    for (const [im, top, par, sz] of [[bgClouds, 2, 0.15, 7], [bgTrees, 9, 0.25, 6], [bgHills, 11, 0.4, 8]]) {
      if (!im.complete || !im.naturalWidth) continue;
      const bw = sz * TS, off = -((camX * TS * par) % bw);
      const y = sy(top) + (camY - 16) * TS * par;
      for (let x = off - bw; x < VW + bw; x += bw) ctx.drawImage(im, x, y, bw + 1, bw);
    }
    const x0 = Math.max(0, Math.floor(camX - VW / 2 / TS) - 1), x1 = Math.min(LW - 1, Math.ceil(camX + VW / 2 / TS) + 1);
    const y0 = Math.max(0, Math.floor(camY - VH / 2 / TS) - 1), y1 = Math.min(LH - 1, Math.ceil(camY + VH / 2 / TS) + 1);
    // Latar gua
    ctx.fillStyle = '#3b3346';
    for (let x = x0; x <= x1; x++) { const top = Math.max(GS[x] + 1, 21); ctx.fillRect(sx(x), sy(top), TS + 1, Math.max(0, (LH - top) * TS)); }
    ctx.globalAlpha = 0.22;
    for (let y = Math.max(y0, 21); y <= y1; y++) for (let x = x0; x <= x1; x++) if (y > GS[x] && !solidAt(x, y)) spr('terrain_stone_block_center', sx(x), sy(y), TS + 1, TS + 1);
    ctx.globalAlpha = 1;
    for (const [n, x, y] of DECOR) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) spr(n, sx(x), sy(y), TS, TS);
    drawShip();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x], px = sx(x), py = sy(y);
      if (BIOME[c]) {
        const n = terrainName(c, x, y); spr(n, px, py, TS + 1, TS + 1);
        if (c === '#' && n.endsWith('_center')) { ctx.fillStyle = 'rgba(28,22,40,0.55)'; ctx.fillRect(px, py, TS + 1, TS + 1); }
      }
      else if (c === '=') spr(platformName(x, y), px, py, TS + 1, TS);
      else if (c === 'B') spr('bricks_brown', px, py, TS + 1, TS + 1);
      else if (c === 'H') { const up = tileAt(x, y - 1); spr(up !== 'H' ? 'ladder_top' : tileAt(x, y + 1) !== 'H' ? 'ladder_bottom' : 'ladder_middle', px, py, TS, TS); }
      else if (c === '^') spr('spikes', px, py, TS, TS);
      else if (c === 'S') spr(S.players.some((p) => p.springT > 0.3 && Math.abs(p.x - x - 0.5) < 1.5 && p.y < y + 1) ? 'spring_out' : 'spring', px, py, TS, TS);
      else if (c === 'L') spr(tileAt(x, y - 1) !== 'L' ? frame(2, 'lava_top', 'lava_top_low') : 'lava', px, py, TS + 1, TS + 1);
      else if (c === 'V') { const up = tileAt(x, y - 1); spr(vaultOpen() ? (up === 'V' ? 'door_open' : 'door_open_top') : (up === 'V' ? 'door_closed' : 'door_closed_top'), px, py, TS, TS); }
    }
    drawStations();
    for (const it of S.items) if (!it.gone && !S.players.some((q) => q.carry === it)) drawItem(it);
    for (const e of S.enemies) {
      const fr = enemyFrames(e.kind)[Math.floor(e.t * 6) % 2];
      const n = e.flat > 0 ? STOMP[e.kind] : e.kind === 'frog' ? (e.hop > 0 ? 'frog_jump' : 'frog_idle') : fr;
      const flying = FLY[e.kind] || SWIM[e.kind];
      spr(n, sx(e.x - 0.5), sy(e.y - (flying ? 0.5 : 1)), TS, TS, e.dir > 0);
    }
    if (!S.won) { S.players.forEach((p, i) => { if (i !== S.cur) drawPlayer(p, false); }); drawPlayer(P(), true); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = L[y][x];
      if (c === '~' || (c === 'w' && flooded())) {
        const up = tileAt(x, y - 1), top = up !== '~' && !(up === 'w' && flooded());
        spr(top ? 'water_top' : 'water', sx(x), sy(y), TS + 1, TS + 1, false, 0.6);
      }
    }
    for (const f of S.fx) { ctx.fillStyle = f.col; ctx.globalAlpha = Math.max(0, f.t / 0.6); ctx.fillRect(sx(f.x), sy(f.y), TS * 0.12, TS * 0.12); }
    ctx.globalAlpha = 1;
    const under = Math.max(0, Math.min(1, (camY - 22) / 8));
    const gelap = S.crisis && S.crisis.k === 'gelap';
    if (gelap || under > 0) drawDark(gelap ? 0.72 : 0.5 * under);
    drawMarkers();
    drawMinimap();
  }
  function label(t, x, y, col, size = 0.26) {
    ctx.font = `600 ${Math.round(TS * size)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = TS * 0.08; ctx.strokeStyle = 'rgba(30,30,50,0.85)'; ctx.strokeText(t, sx(x), sy(y));
    ctx.fillStyle = col; ctx.fillText(t, sx(x), sy(y));
  }
  const NAMES = [[14, 11.5, 'PADANG SALJI'], [48, 13, 'GURUN'], [70, 13, 'PADANG'], [128, 13, 'HUTAN UNGU'], [150, 13, 'GUNUNG BERAPI'],
    [20, 28.5, 'GUA AIS'], [62, 28.5, 'LOMBONG'], [97, 26.5, 'ACI TENGAH'], [124, 28.5, 'BILIK PURBA'], [150, 28.5, 'GUA LAVA'],
    [30, 37.5, 'TASIK BAWAH TANAH'], [76, 37.5, 'GUA KRISTAL'], [105.5, 41.5, 'LEKUK'], [118, 38.5, 'BILIK HARTA'], [146, 37.5, 'LAUTAN LAVA']];
  function drawStations() {
    for (const [x, y, t] of NAMES) label(t, x, y, 'rgba(255,255,255,0.85)', 0.42);
    label('PENGHANTARAN', CHUTE.x, CHUTE.y - 2.6, '#ffe066');
    for (const d of DISPENSERS) label('BOM', d.x, d.y - 1.3, '#fff');
    const lif = CHUTES[1];
    spr(frame(2, 'block_strong_coin', 'block_strong_coin_active'), sx(lif.x - 0.5), sy(lif.y - 1), TS, TS);
    label('LIF KARGO', lif.x, lif.y - 1.3, '#ffe066');
    for (const l of S.levers) {
      spr(l.on ? 'lever_right' : 'lever_left', sx(l.x - 0.5), sy(l.y - 1), TS, TS);
      label(String(l.n), l.x, l.y - 1.15, P().role.id === 'jurutera' ? '#3fc98a' : '#fff');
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
    label('MENARA SUAR', LAMP.x + 1.5, LAMP.y - 2, '#ffe066');
    spr(flooded() ? frame(3, 'switch_blue', 'switch_blue_pressed') : 'switch_blue_pressed', sx(VALVE.x - 0.5), sy(VALVE.y - 1), TS, TS);
    label('INJAP', VALVE.x, VALVE.y - 1.2, '#9fd0ff');
    for (const t of S.torches) spr(t.lit ? 'torch_on_' + frame(6, 'a', 'b') : 'torch_off', sx(t.x - 0.5), sy(t.y - 1), TS, TS);
    for (const pl of S.plates) spr(pl.hold > 0 ? 'switch_red_pressed' : 'switch_red', sx(pl.x - 0.5), sy(pl.y - 1), TS, TS);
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
      const top = sy(26);
      if (top > 0) dctx.fillRect(0, 0, VW, Math.min(VH, top));
      for (let x = Math.max(0, x0); x <= Math.min(LW - 1, x1); x++) if (x >= 94 && x <= 99) dctx.fillRect(sx(x), 0, TS + 1, Math.max(0, sy(27)));
    }
    ctx.drawImage(dark, 0, 0);
  }
  function targets() {
    const out = [];
    for (const o of S.orders) {
      if (o.item && !o.item.gone) {
        const held = S.players.find((p) => p.carry === o.item);
        const nc = held && CHUTES.reduce((a, c) => (dist(held.x, held.y, c.x, c.y) < dist(held.x, held.y, a.x, a.y) ? c : a));
        out.push(held ? { x: nc.x, y: nc.y - 0.5, icon: 'block_strong_coin', col: '#ffe066' } : { x: o.item.x, y: o.item.y - 0.5, icon: o.item.kind, col: '#ffe066' });
      }
      if (o.torch) out.push({ x: o.torch.x, y: o.torch.y - 0.5, icon: 'torch_off', col: '#ffb347' });
      if (o.machine) out.push({ x: o.machine.x, y: o.machine.y - 0.5, icon: 'block_exclamation', col: '#7dffa8' });
      if (o.plate) out.push({ x: o.plate.x, y: o.plate.y - 0.5, icon: 'switch_red', col: '#ff8a8a' });
    }
    if (S.crisis) {
      const k = S.crisis.k;
      const at = k === 'banjir' ? VALVE : k === 'gelap' ? LAMP : k === 'panel' ? PANEL : { x: 96.5, y: 25 };
      out.push({ x: at.x, y: at.y - 0.5, icon: k === 'banjir' ? 'switch_blue' : k === 'gelap' ? 'torch_off' : k === 'panel' ? 'block_strong_danger' : 'bricks_brown', col: '#ff5d5d', crisis: true });
    }
    return out;
  }
  function drawMarkers() {
    const pad = TS * 0.8;
    const list = targets();
    S.players.forEach((p, i) => { if (i !== S.cur) list.push({ x: p.x, y: p.y - 0.8, icon: 'hud_player_' + p.role.col, col: p.role.hex }); });
    for (const m of list) {
      let x = sx(m.x), y = sy(m.y);
      if (x > pad && x < VW - pad && y > pad && y < VH - pad) continue;
      const cx = VW / 2, cy = VH / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((VW / 2 - pad) / Math.abs(dx || 1), (VH / 2 - pad) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k;
      ctx.fillStyle = m.crisis && Math.floor(S.time * 4) % 2 ? '#ffdede' : 'rgba(255,255,255,0.92)'; ctx.strokeStyle = m.col; ctx.lineWidth = TS * 0.08;
      ctx.beginPath(); ctx.arc(x, y, TS * 0.45, 0, 7); ctx.fill(); ctx.stroke();
      const a = Math.atan2(dy, dx); ctx.fillStyle = m.col; ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * TS * 0.7, y + Math.sin(a) * TS * 0.7);
      ctx.lineTo(x + Math.cos(a + 0.45) * TS * 0.48, y + Math.sin(a + 0.45) * TS * 0.48);
      ctx.lineTo(x + Math.cos(a - 0.45) * TS * 0.48, y + Math.sin(a - 0.45) * TS * 0.48); ctx.fill();
      spr(m.icon, x - TS * 0.3, y - TS * 0.3, TS * 0.6, TS * 0.6);
    }
  }
  let mini = null, bigMap = false;
  function drawMinimap() {
    const touch = document.body.classList.contains('touch');
    const mw = bigMap ? Math.min(VW * 0.9, 1300 * DPR) : Math.min(VW * (touch ? 0.28 : 0.28), 360 * DPR), k = mw / LW, mh = LH * k;
    const mx = bigMap ? (VW - mw) / 2 : touch ? VW - mw - 10 * DPR : 10 * DPR;
    const my = bigMap ? (VH - mh) / 2 : touch ? 58 * DPR : VH - mh - 10 * DPR;
    if (!mini || mini.width !== Math.ceil(mw)) { mini = document.createElement('canvas'); mini.width = Math.ceil(mw); mini.height = Math.ceil(mh); }
    const g = mini.getContext('2d');
    g.clearRect(0, 0, mini.width, mini.height);
    g.fillStyle = 'rgba(38,32,58,0.8)'; g.fillRect(0, 0, mini.width, mini.height);
    const BC = { n: '#e8f4ff', s: '#e8b56a', g: '#6cc04a', p: '#9a6fe0', d: '#b06a3a', '#': null };
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const c = L[y][x];
      const col = c in BC ? (y <= GS[x] + 1 ? BC[c] : null) : c === '~' || (c === 'w' && flooded()) ? '#4aa3ff' : c === 'L' ? '#ff6a2a' : c === 'B' ? '#c0703a' : c === 'H' ? '#d08a4a' : c === '=' ? '#aab' : c === 'S' ? '#ff5d5d' : c === 'V' ? (vaultOpen() ? null : '#e0b040') : y < 26 && y < GS[x] ? 'rgba(150,200,255,0.18)' : 'rgba(255,255,255,0.2)';
      if (col) { g.fillStyle = col; g.fillRect(x * k, y * k, Math.ceil(k), Math.ceil(k)); }
    }
    g.fillStyle = '#cfd6e0'; g.fillRect(SHIP.x0 * k, 16 * k, (SHIP.x1 - SHIP.x0) * k, 4 * k);
    for (const t of targets()) { if (t.crisis && Math.floor(S.time * 4) % 2) continue; g.fillStyle = t.col; g.fillRect(t.x * k - 2.5 * DPR, t.y * k - 2.5 * DPR, 5 * DPR, 5 * DPR); }
    S.players.forEach((p, i) => {
      g.fillStyle = p.role.hex; g.beginPath(); g.arc(p.x * k, (p.y - 0.7) * k, (i === S.cur ? 4 : 3) * DPR * (bigMap ? 1.5 : 1), 0, 7); g.fill();
      if (i === S.cur) { g.strokeStyle = '#fff'; g.lineWidth = DPR; g.stroke(); }
    });
    if (bigMap) {
      g.font = `600 ${Math.round(11 * DPR)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff';
      for (const [x, y, t] of NAMES) g.fillText(t, x * k, (y + 0.5) * k);
    }
    ctx.drawImage(mini, mx, my);
  }

  // ---------- HUD ----------
  const teamEl = document.getElementById('team');
  function paintIcons(root) {
    if (!A) return;
    root.querySelectorAll('[data-s]').forEach((el) => {
      const r = A[el.dataset.s]; if (!r) return;
      const size = el.offsetWidth || 32, s = size / Math.max(r[2], r[3]);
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
  let hudT = 0, orderKey = '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function updateHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.1;
    const me = P();
    S.players.forEach((p, i) => {
      p.card.classList.toggle('on', i === S.cur);
      p.card.querySelector('.cr').textContent = zoneName(p.x, p.y - 0.5) + (p.carry ? ' · bawa ' + ITEM_NAME[p.carry.kind] : '');
    });
    const key = S.orders.map((o) => o.id).join() + '|' + me.role.id;
    const box = document.getElementById('orders');
    if (key !== orderKey) {
      orderKey = key;
      box.innerHTML = S.orders.length ? S.orders.map((o) => `<li data-id="${o.id}" class="${o.type === 'hantar' ? 'part' : ''}"><span class="ic" data-s="${o.icon}"></span><div><b>${esc(o.text)}</b><small>${esc(o.hint)}</small><i><u></u></i></div><em>+${o.pts}</em></li>`).join('')
        : '<li class="empty">Tugasan baru akan masuk...</li>';
      paintIcons(box);
    }
    for (const o of S.orders) {
      const li = box.querySelector(`[data-id="${o.id}"]`); if (!li) continue;
      li.querySelector('u').style.width = Math.max(0, o.t / o.max * 100) + '%';
      li.classList.toggle('late', o.t < 20);
    }
    const w = document.getElementById('wires');
    w.classList.toggle('other', me.role.id !== 'jurutera');
    if (me.role.id === 'jurutera') {
      const name = (t) => t === 'harta' ? 'Pintu Bilik Harta' : MACHINES.find((m) => m.id === t).name;
      w.innerHTML = '<b>Wayar tuas di Bilik Purba (cuma kau nampak)</b>' + S.levers.map((l) => `<span class="${l.on ? 'on' : ''}">Tuas ${l.n} → ${name(l.target)}</span>`).join('');
    } else w.innerHTML = '<b>Wayar tuas</b><span>Cuma Jurutera tahu tuas mana untuk apa. Tanya dia!</span>';
    const cb = document.getElementById('crisis');
    if (S.crisis) {
      const c = CRISES[S.crisis.k];
      cb.hidden = false;
      cb.innerHTML = `<b>${c.title}</b><span>${c.task}</span>${S.crisis.penalised ? '<em>-10/10s</em>' : `<em>${Math.ceil(S.crisis.t)}s</em>`}`;
      cb.classList.toggle('mine', me.role.id === c.role);
    } else cb.hidden = true;
    const left = Math.max(0, Math.ceil(ROUND - S.time));
    document.getElementById('time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    document.getElementById('score').textContent = `${S.score} mata`;
    document.getElementById('parts').innerHTML = `Kapal <b>${S.parts}/${PARTS_NEED}</b>`;
    const info = interactInfo(me);
    const pr = document.getElementById('prompt');
    pr.hidden = !info && !me.carry;
    pr.textContent = info ? `E${info.hold ? ' (tahan)' : ''}: ${info.label}${me.carry ? '   ·   Q: Baling' : ''}` : (me.carry ? 'Q: Baling' : '');
  }

  function end() {
    if (S.over) return; S.over = true; sfx('magic', 0.7);
    const el = document.getElementById('screen-end');
    const left = Math.max(0, Math.ceil(ROUND - S.time));
    if (S.won) {
      const bonus = left; S.score += bonus;
      const st = left >= 180 ? 3 : left >= 90 ? 2 : 1;
      el.querySelector('h2').textContent = `${'★'.repeat(st)}${'☆'.repeat(3 - st)}  Kapal berlepas!`;
      el.querySelector('p').textContent = `Baki masa ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} (+${bonus} mata). Jumlah ${S.score} mata. Tugasan siap: ${S.done} · Terlepas: ${S.failed} · Bencana diatasi: ${S.crisesFixed}. 3 bintang: siap dengan baki 3 minit.`;
    } else {
      el.querySelector('h2').textContent = 'Kapal tak sempat dibaiki';
      el.querySelector('p').textContent = `Bahagian dipasang: ${S.parts}/${PARTS_NEED}. ${S.score} mata. Tugasan siap: ${S.done} · Terlepas: ${S.failed} · Bencana diatasi: ${S.crisesFixed}.`;
    }
    el.hidden = false;
  }

  // ---------- Sentuh ----------
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  const stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null, sc = { x: 0, y: 0 };
  stickEl.addEventListener('pointerdown', (e) => { sid = e.pointerId; stickEl.setPointerCapture(sid); const r = stickEl.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; mv(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === sid) mv(e); });
  const stop = (e) => { if (e.pointerId !== sid) return; sid = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', stop); stickEl.addEventListener('pointercancel', stop);
  function mv(e) {
    const R = stickEl.offsetWidth / 2; let dx = e.clientX - sc.x, dy = e.clientY - sc.y; const d = Math.hypot(dx, dy);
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
  document.getElementById('bT').addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.add('Tab'); });
  document.getElementById('bM').addEventListener('pointerdown', (e) => { e.preventDefault(); bigMap = !bigMap; });
  addEventListener('keydown', (e) => { if (e.code === 'KeyM' && S && S.started) bigMap = !bigMap; });

  // ---------- Mula ----------
  function start() {
    init(); buildHud(); S.started = true; orderKey = ''; bigMap = false;
    document.body.classList.add('playing');
    document.getElementById('screen-start').hidden = true;
    document.getElementById('screen-end').hidden = true;
    toast('Baiki kapal: kumpul 6 bahagian dalam 8 minit. Tekan 1–4 tukar watak, M peta.');
  }
  document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', start));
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
      if (S.started && !S.over) update(dt); else pressed.clear();
      draw();
      if (S.started) updateHud(dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.__pr = { get state() { return S; }, start, switchTo, get level() { return L; }, newOrder, startCrisis, fixCrisis, completeOrder, tileAt, zoneName, LW, LH,
    toggleMap: () => { bigMap = !bigMap; },
    // Untuk bot ujian
    solidTile, flooded: () => S && flooded(), vaultOpen: () => S && vaultOpen(), leverFor: (t) => leverFor(t), shaftBlocked,
    consts: { CHUTE, CHUTES, DISPENSERS, LEVERS_X, MACHINES, VALVE, LAMP, PANEL, DISPENSER, SHAFT_BLOCK, CRISES, ROUND } };
})();
