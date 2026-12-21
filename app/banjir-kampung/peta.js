// Banjir Kampung: prototaip reka bentuk peta.
// Peta 2D pandangan sisi (keratan rentas), boleh dijelajah, dengan paras air yang boleh dinaikkan.
(() => {
  'use strict';
  const ASSET = window.BK_ASSETS || {};
  const T = 18; // saiz jubin asal (px)
  const W = 224, H = 48;
  const OUT = '#434a5f';
  const PAL = { wood: '#9f5a52', woodD: '#6f3e43', woodL: '#cb815e', sand: '#f4ac66', green: '#2eb082', greenL: '#36e377',
    greenD: '#345551', water: '#2cc5f6', waterD: '#1490c3', white: '#ffffff', pale: '#dff6f5', red: '#dd442c' };

  // ---------- Jubin ----------
  // id < 1000: Pixel Platformer; 1000+: Farm; 2000+: jubin lukisan sendiri; -2: penanda pelantar halimunan
  const sheetBase = new Image(); sheetBase.src = ASSET.tiles || 'assets/tiles.png';
  const sheetFarm = new Image(); sheetFarm.src = ASSET.farm || 'assets/farm.png';
  const C = {};
  const CUSTOM_NAMES = ['wood', 'white', 'zincG', 'zincGTop', 'zincR', 'zincRTop', 'win', 'winArch', 'post', 'stone', 'teal',
    'rail', 'tank', 'tankTop', 'board', 'shutter'];
  CUSTOM_NAMES.forEach((n, i) => { C[n] = 2000 + i; });
  const custom = document.createElement('canvas'); custom.width = T * CUSTOM_NAMES.length; custom.height = T;
  (function drawCustom() {
    const g = custom.getContext('2d');
    const at = (n) => CUSTOM_NAMES.indexOf(n) * T;
    const r = (n, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(at(n) + x, y, w, h); };
    // Dinding papan kayu (menegak)
    r('wood', 0, 0, 18, 18, '#b86f50');
    for (const x of [0, 6, 12]) { r('wood', x, 0, 1, 18, PAL.woodD); r('wood', x + 1, 0, 1, 18, '#cf8a64'); }
    r('wood', 3, 4, 1, 1, PAL.woodD); r('wood', 9, 12, 1, 1, PAL.woodD); r('wood', 15, 6, 1, 1, PAL.woodD);
    // Dinding papan dicat hijau kebiruan
    r('teal', 0, 0, 18, 18, '#5fb7a6');
    for (const x of [0, 6, 12]) { r('teal', x, 0, 1, 18, '#2f6f6a'); r('teal', x + 1, 0, 1, 18, '#86d3c0'); }
    // Dinding simen putih
    r('white', 0, 0, 18, 18, '#efe9dc');
    r('white', 0, 8, 18, 1, '#d9d0bd'); r('white', 0, 17, 18, 1, '#d9d0bd'); r('white', 4, 0, 1, 8, '#d9d0bd'); r('white', 13, 9, 1, 8, '#d9d0bd');
    // Zink hijau dan merah
    for (const [n, a, b, top] of [['zincG', '#3fa36f', '#2d7a55', false], ['zincGTop', '#3fa36f', '#2d7a55', true],
      ['zincR', '#c4553b', '#93392b', false], ['zincRTop', '#c4553b', '#93392b', true]]) {
      r(n, 0, 0, 18, 18, a);
      for (let x = 1; x < 18; x += 3) r(n, x, 0, 1, 18, b);
      if (top) { r(n, 0, 0, 18, 2, OUT); r(n, 0, 2, 18, 1, '#ffffff55'); }
      r(n, 0, 17, 18, 1, b);
    }
    // Tingkap kayu dengan kaca
    r('win', 0, 0, 18, 18, PAL.woodD); r('win', 2, 2, 14, 14, '#9fe3ff'); r('win', 8, 2, 2, 14, PAL.woodD); r('win', 2, 8, 14, 2, PAL.woodD);
    r('win', 3, 3, 3, 1, '#ffffff'); r('win', 3, 4, 1, 2, '#ffffff');
    // Atas tingkap berlengkung (surau)
    r('winArch', 0, 0, 18, 18, '#efe9dc'); g.fillStyle = PAL.greenD;
    for (let y = 4; y < 18; y++) { const w = Math.min(14, Math.round(4 + (y - 4) * 1.6)); g.fillRect(at('winArch') + 9 - w / 2, y, w, 1); }
    g.fillStyle = '#9fe3ff';
    for (let y = 6; y < 18; y++) { const w = Math.min(10, Math.round(2 + (y - 6) * 1.4)); g.fillRect(at('winArch') + 9 - w / 2, y, w, 1); }
    // Tiang kayu (rumah panggung, menara)
    r('post', 6, 0, 6, 18, PAL.woodD); r('post', 7, 0, 2, 18, '#8f563b'); r('post', 6, 0, 1, 18, OUT); r('post', 11, 0, 1, 18, OUT);
    // Batu asas
    r('stone', 0, 0, 18, 18, '#9aa3b5'); r('stone', 0, 0, 18, 2, OUT); r('stone', 0, 9, 18, 1, '#7c849a'); r('stone', 8, 2, 1, 7, '#7c849a'); r('stone', 3, 10, 1, 8, '#7c849a');
    r('stone', 0, 2, 18, 1, '#c3cad8');
    // Pagar beranda
    r('rail', 0, 4, 18, 2, PAL.woodD); r('rail', 0, 4, 18, 1, OUT);
    for (const x of [2, 8, 14]) r('rail', x, 6, 2, 12, '#8f563b');
    // Tangki air
    r('tank', 0, 0, 18, 18, '#6aa9d8'); r('tank', 0, 4, 18, 2, '#4b86b8'); r('tank', 0, 12, 18, 2, '#4b86b8'); r('tank', 0, 17, 18, 1, OUT);
    r('tankTop', 0, 6, 18, 12, '#6aa9d8'); r('tankTop', 0, 4, 18, 2, OUT); r('tankTop', 0, 10, 18, 2, '#4b86b8'); r('tankTop', 3, 2, 12, 2, OUT);
    // Papan tanda (latar teks)
    r('board', 0, 0, 18, 18, '#e8b96a'); r('board', 0, 0, 18, 2, OUT); r('board', 0, 16, 18, 2, OUT); r('board', 0, 8, 18, 1, '#cf9a4f');
    // Tingkap tutup (daun tingkap)
    r('shutter', 0, 0, 18, 18, '#2f6f6a'); for (let y = 2; y < 18; y += 3) r('shutter', 1, y, 16, 1, '#86d3c0'); r('shutter', 8, 0, 2, 18, OUT);
  })();

  const B = { // Pixel Platformer
    gTL: 21, gT: 22, gTR: 23, gS: 20, dL: 121, dC: 122, dR: 123, dS: 120,
    sTL: 61, sT: 62, sTR: 63, sS: 60,
    beamL: 48, beamM: 49, beamR: 50, ladTop: 51, lad: 71,
    canTL: 17, canT: 18, canTR: 19, canL: 37, canC: 38, canR: 39, canBL: 77, canB: 78, canBR: 79,
    trunk: 116, trunkRoot: 117, trunkLeaf: 96,
    doorT: 130, doorB: 150, fence: 106, fenceX: 105, grass: 125, sprout: 124, flag: 111, pole: 131,
    crate: 6, crate2: 26, waterTop: 33, waterBody: 73, signL: 84, signR: 85, sign: 86,
  };
  const F = { // Farm (+1000)
    soTL: 1017, soT: 1018, soTR: 1019, soL: 1033, soC: 1034, soR: 1035, soS: 1016, soSC: 1032,
    hTL: 1013, hT: 1014, hTR: 1015, hL: 1029, hC: 1030, hR: 1031, hBL: 1045, hB: 1046, hBR: 1047,
    padi: 1058, padiMuda: 1074, padiKecil: 1088, sunflower: 1020, stem: 1036, bucket: 1027, can: 1026,
    hayRoll: 1009, hayBlock: 1010, hayMound: 1011, getah: 1092, getahRoot: 1108, carrot: 1056, tomato: 1057, corn: 1059,
  };
  const ONE = -2;
  const SOLID = new Set([B.gTL, B.gT, B.gTR, B.gS, B.dL, B.dC, B.dR, B.dS, B.sTL, B.sT, B.sTR, B.sS, B.crate, B.crate2,
    F.soTL, F.soT, F.soTR, F.soL, F.soC, F.soR, F.soS, F.soSC, C.stone, F.hayBlock]);
  const ONEWAY = new Set([ONE, B.beamL, B.beamM, B.beamR, C.zincRTop, C.zincGTop, C.tankTop]);

  // ---------- Grid ----------
  const main = new Int16Array(W * H).fill(-1);
  const back = new Int16Array(W * H).fill(-1); // latar (dinding, bumbung, pokok)
  const deco = new Int16Array(W * H).fill(-1); // hiasan di depan dinding (tingkap, pintu, tanaman)
  const lad = new Uint8Array(W * H);
  const terr = new Uint8Array(W * H); // 1 rumput, 2 pasir, 3 tanah sawah
  const sprites = []; // hiasan besar: kelapa, kubah, papan tanda
  const idx = (x, y) => y * W + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const put = (L, x, y, id) => { if (inb(x, y)) L[idx(x, y)] = id; };
  const get = (L, x, y) => (inb(x, y) ? L[idx(x, y)] : -1);
  const fillR = (L, x0, y0, x1, y1, id) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(L, x, y, id); };

  // ---------- Profil tanah ----------
  const ground = new Int16Array(W);
  const kind = new Uint8Array(W);
  const G = 34; // aras tanah kampung
  for (let x = 0; x < W; x++) { ground[x] = G; kind[x] = 1; }
  const setG = (x0, x1, g, k = 1) => { for (let x = x0; x <= x1; x++) { ground[x] = g; kind[x] = k; } };
  // Bukit kiri (pusat pemindahan) dan cerun bertangga
  setG(0, 19, 20);
  for (let i = 0; i < 14; i++) setG(20 + i, 20 + i, 21 + i);
  // Sawah (lebih rendah, banjir dulu) dengan batas
  setG(34, 56, 36, 3);
  for (const bx of [41, 49]) setG(bx, bx, 35, 1);
  // Jalan kampung berpasir (sedikit tinggi)
  setG(88, 113, 33, 2);
  // Sungai
  const RIVER = { x0: 114, x1: 142 };
  const bank = [35, 37, 40, 42];
  for (let i = 0; i < 4; i++) { setG(RIVER.x0 + i, RIVER.x0 + i, bank[i], 2); setG(RIVER.x1 - i, RIVER.x1 - i, bank[i], 2); }
  setG(RIVER.x0 + 4, RIVER.x1 - 4, 44, 2);
  setG(143, 146, 33, 2);
  setG(147, 174, 32); // busut surau
  setG(199, 203, 35); // kandang di tanah rendah
  // Bukit kanan (kebun getah)
  for (let i = 0; i < 14; i++) setG(204 + i, 204 + i, 34 - i);
  setG(218, W - 1, 20);

  for (let x = 0; x < W; x++) for (let y = ground[x]; y < H; y++) terr[idx(x, y)] = kind[x];

  // ---------- Pembina struktur ----------
  function beam(x0, x1, y) { for (let x = x0; x <= x1; x++) put(main, x, y, x === x0 ? B.beamL : x === x1 ? B.beamR : B.beamM); }
  function ladder(x, y0, y1) { for (let y = y0; y <= y1; y++) lad[idx(x, y)] = 1; }
  function posts(xs, y0, y1) { for (const x of xs) fillR(back, x, y0, x, y1, C.post); }
  function door(x, yBottom) { put(deco, x, yBottom - 1, B.doorT); put(deco, x, yBottom, B.doorB); }
  // Bumbung bertingkat: baris bawah x0..x1 pada yb, setiap baris naik menyempit `step` di setiap sisi
  function roof(x0, x1, yb, style, step = 2) {
    const cells = [];
    for (let y = yb, a = x0, b = x1; b - a >= 1; y--, a += step, b -= step) for (let x = a; x <= b; x++) cells.push([x, y]);
    const has = new Set(cells.map(([x, y]) => x + ',' + y));
    const on = (x, y) => has.has(x + ',' + y);
    let top = yb;
    for (const [x, y] of cells) {
      top = Math.min(top, y);
      let id;
      if (style === 'hay') {
        const u = on(x, y - 1), d = on(x, y + 1), l = on(x - 1, y), r = on(x + 1, y);
        if (!u) id = !l ? F.hTL : !r ? F.hTR : F.hT;
        else if (!d) id = !l ? F.hBL : !r ? F.hBR : F.hB;
        else id = !l ? F.hL : !r ? F.hR : F.hC;
      } else {
        const u = on(x, y - 1);
        id = style === 'zincG' ? (u ? C.zincG : C.zincGTop) : (u ? C.zincR : C.zincRTop);
      }
      put(back, x, y, id);
      if (!on(x, y - 1)) put(main, x, y, ONE); // permukaan bumbung boleh dipijak
    }
    return top;
  }
  function wall(x0, y0, x1, y1, id) { fillR(back, x0, y0, x1, y1, id); }
  function tree(x, gy, h = 3, w = 3) {
    put(back, x, gy - 1, B.trunkRoot);
    for (let i = 2; i <= h; i++) put(back, x, gy - i, B.trunk);
    const top = gy - h - 3, a = x - (w >> 1), b = x + (w >> 1);
    for (let yy = 0; yy < 3; yy++) for (let xx = a; xx <= b; xx++) {
      const row = yy === 0 ? [B.canTL, B.canT, B.canTR] : yy === 1 ? [B.canL, B.canC, B.canR] : [B.canBL, B.canB, B.canBR];
      put(back, xx, top + yy, xx === a ? row[0] : xx === b ? row[2] : row[1]);
    }
  }
  function getah(x, gy, h = 4) {
    put(back, x, gy - 1, F.getahRoot);
    for (let i = 2; i <= h; i++) put(back, x, gy - i, F.getah);
    const top = gy - h - 2;
    for (let xx = x - 1; xx <= x + 1; xx++) { put(back, xx, top, xx === x - 1 ? B.canTL : xx === x + 1 ? B.canTR : B.canT); put(back, xx, top + 1, xx === x - 1 ? B.canBL : xx === x + 1 ? B.canBR : B.canB); }
  }
  const kelapa = (x, gy, lean = 1, h = 6) => sprites.push({ t: 'kelapa', x, y: gy, lean, h });
  const pisang = (x, gy) => sprites.push({ t: 'pisang', x, y: gy });
  const signText = (x, y, w, text, col) => sprites.push({ t: 'sign', x, y, w, text, col });

  // 1) Bukit Pusat Pemindahan: balai raya
  wall(3, 15, 15, 19, C.white);
  for (const x of [5, 7, 11, 13]) put(deco, x, 16, C.win);
  door(9, 19);
  roof(2, 16, 14, 'zincG', 2);
  fillR(back, 18, 10, 18, 19, B.pole); put(back, 18, 9, B.flag);
  signText(9.5, 13.3, 7, 'PUSAT PEMINDAHAN', '#2d7a55');
  tree(0, 20, 4); kelapa(16.5, 20, -1, 5);
  put(deco, 2, 19, B.grass); put(deco, 17, 19, B.sprout);

  // 2) Sawah padi + pondok
  for (let x = 34; x <= 56; x++) {
    if (ground[x] === 36) put(deco, x, 35, (x * 7) % 5 === 0 ? F.padiMuda : F.padi);
  }
  posts([45, 51], 32, 35); beam(44, 52, 32); posts([45, 51], 30, 31);
  roof(43, 53, 29, 'hay', 2);
  ladder(48, 32, 35);
  put(deco, 46, 31, F.bucket);
  kelapa(37.5, 36, 1, 6); kelapa(54.5, 36, -1, 7);

  // 3) Rumah Pak Mat (rumah panggung)
  const PM = { x0: 67, x1: 87 };
  posts([62, 65], 31, 33); beam(61, 66, 30); ladder(62, 30, 33);
  fillR(back, 61, 29, 66, 29, C.rail); put(back, 62, 29, -1);
  posts([68, 72, 77, 82, 86], 30, 33); beam(PM.x0, PM.x1, 29);
  wall(68, 24, 86, 28, C.wood);
  for (const x of [70, 71, 74, 75, 80, 81]) { put(deco, x, 25, C.win); put(deco, x, 26, C.win); }
  put(deco, 84, 25, C.shutter); put(deco, 84, 26, C.shutter);
  door(68, 28);
  beam(70, 84, 23); ladder(84, 23, 28);
  roof(66, 88, 22, 'hay', 3);
  put(deco, 71, 33, F.hayRoll); put(deco, 79, 33, F.bucket); put(deco, 74, 33, F.can);
  for (const x of [57, 58, 59]) put(deco, x, 33, x === 58 ? F.sunflower : F.stem);
  put(deco, 58, 32, F.sunflower); put(deco, 58, 33, F.stem);
  fillR(deco, 89, 33, 91, 33, B.fence);
  kelapa(64.5, 34, -1, 7); pisang(89.5, 34);

  // 4) Kedai runcit
  put(main, 93, 32, B.crate); put(main, 94, 32, B.crate2); put(main, 94, 31, B.crate);
  wall(96, 27, 107, 32, C.white);
  for (const x of [98, 99, 100, 101]) { put(deco, x, 29, C.win); put(deco, x, 30, C.win); }
  door(104, 32); put(deco, 105, 32, B.crate2);
  for (let x = 97; x <= 102; x++) put(main, x, 28, C.zincRTop);
  for (let x = 95; x <= 108; x++) put(main, x, 26, C.zincRTop);
  signText(101.5, 25, 10, 'KEDAI RUNCIT', '#93392b');

  // 5) Menara air
  posts([110, 113], 22, 32); beam(109, 114, 21);
  fillR(back, 111, 18, 112, 20, C.tank); put(back, 111, 18, C.tankTop); put(back, 112, 18, C.tankTop);
  put(main, 111, 18, C.tankTop); put(main, 112, 18, C.tankTop);
  ladder(112, 21, 32); ladder(111, 18, 20);

  // 6) Sungai dan titi
  const TITI = 33;
  beam(RIVER.x0, RIVER.x1, TITI);
  fillR(back, RIVER.x0, TITI - 1, RIVER.x1, TITI - 1, C.rail);
  posts([121, 128, 135], TITI + 1, 43);
  for (let x = RIVER.x0 + 4; x <= RIVER.x1 - 4; x += 3) put(deco, x, 43, x % 2 ? B.grass : B.sprout);
  kelapa(115.5, 37, -1, 7); kelapa(145.5, 33, 1, 6);

  // 7) Surau dan menara
  const SU = { x0: 147, x1: 168 };
  fillR(main, SU.x0, 31, SU.x1, 31, C.stone);
  wall(SU.x0 + 1, 25, SU.x1 - 1, 30, C.white);
  for (const x of [150, 153, 162, 165]) { put(deco, x, 26, C.winArch); put(deco, x, 27, C.win); put(deco, x, 28, C.win); }
  door(157, 30); door(158, 30);
  const sTop = roof(SU.x0, SU.x1, 24, 'zincG', 3);
  sprites.push({ t: 'kubah', x: 158, y: sTop, r: 2.2 });
  wall(171, 15, 172, 31, C.white);
  for (const y of [17, 22, 27]) { put(deco, 171, y, C.winArch); }
  beam(170, 173, 19); ladder(172, 19, 31); fillR(back, 170, 18, 173, 18, C.rail);
  roof(170, 173, 14, 'zincG', 1);
  sprites.push({ t: 'kubah', x: 172, y: 13, r: 1.1 });
  signText(157.5, 23.6, 5, 'SURAU', '#2d7a55');
  pisang(143.5, 33);

  // 8) Rumah Mak Long (dua tingkat)
  const ML = { x0: 177, x1: 196 };
  posts([178, 182, 187, 191, 195], 31, 33); beam(ML.x0, ML.x1, 30);
  wall(178, 25, 195, 29, C.teal);
  for (const x of [180, 181, 191, 192]) { put(deco, x, 26, C.win); put(deco, x, 27, C.win); }
  door(186, 29); ladder(194, 24, 29);
  beam(174, ML.x1, 24); fillR(back, 174, 23, 176, 23, C.rail); posts([174], 25, 33); ladder(175, 24, 33);
  wall(179, 19, 194, 23, C.wood);
  for (const x of [182, 183, 189, 190]) { put(deco, x, 20, C.win); put(deco, x, 21, C.win); }
  door(186, 23);
  roof(176, 197, 18, 'zincR', 3);
  kelapa(199.5, 34, 1, 6);

  // 9) Kandang kambing
  fillR(deco, 199, 34, 203, 34, B.fence); put(deco, 201, 34, B.fenceX);
  posts([199, 203], 31, 33); roof(198, 204, 30, 'hay', 3);
  put(deco, 200, 33, F.hayBlock); put(deco, 202, 33, F.hayRoll);

  // 10) Bukit getah
  for (const x of [207, 211, 215]) getah(x, ground[x], 4);
  posts([220, 223], 17, 19); beam(219, 223, 17); roof(219, 223, 16, 'hay', 2);
  tree(221, 20, 4);

  // Pokok dan rumput rawak di kawasan lapang
  for (const x of [24, 28, 92, 118, 145, 152]) if (ground[x] < 44) put(deco, x, ground[x] - 1, B.grass);
  for (const x of [26, 31, 66, 99, 175, 205]) if (!get(deco, x, ground[x] - 1) || get(deco, x, ground[x] - 1) < 0) put(deco, x, ground[x] - 1, B.sprout);

  // ---------- Autotile tanah ----------
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = terr[idx(x, y)]; if (!k) continue;
    const s = (xx, yy) => (inb(xx, yy) ? terr[idx(xx, yy)] > 0 : xx < 0 || xx >= W);
    const u = s(x, y - 1), l = s(x - 1, y), r = s(x + 1, y);
    let id;
    if (!u) {
      if (k === 1) id = !l && !r ? B.gS : !l ? B.gTL : !r ? B.gTR : B.gT;
      else if (k === 2) id = !l && !r ? B.sS : !l ? B.sTL : !r ? B.sTR : B.sT;
      else id = !l && !r ? F.soS : !l ? F.soTL : !r ? F.soTR : F.soT;
    } else if (k === 3 && y < 39) id = !l ? F.soL : !r ? F.soR : F.soC;
    else id = !l && !r ? B.dS : !l ? B.dL : !r ? B.dR : B.dC;
    put(main, x, y, id);
  }

  // ---------- Kawasan ----------
  const ZONES = [
    { id: 'bukit', name: 'Bukit Pusat Pemindahan', x0: 0, x1: 20, safe: true, note: 'Tempat selamat. Hantar mangsa dan barang ke sini.' },
    { id: 'sawah', name: 'Sawah Padi', x0: 21, x1: 56, note: 'Paling rendah, banjir dulu. Pondok atas tiang jadi tempat berteduh.' },
    { id: 'pakmat', name: 'Rumah Pak Mat', x0: 57, x1: 92, note: 'Rumah panggung: kolong, serambi, ruang tamu dan loteng.' },
    { id: 'kedai', name: 'Kedai Runcit', x0: 93, x1: 108, note: 'Bekalan makanan. Bumbung rata boleh dipijak.' },
    { id: 'menara', name: 'Menara Air', x0: 109, x1: 113, note: 'Titik tinggi untuk tinjau seluruh kampung.' },
    { id: 'sungai', name: 'Sungai dan Titi', x0: 114, x1: 142, note: 'Punca banjir. Titi kayu satu-satunya jalan seberang.' },
    { id: 'surau', name: 'Surau', x0: 143, x1: 174, note: 'Bangunan konkrit. Menara paling tinggi di tengah kampung.' },
    { id: 'maklong', name: 'Rumah Mak Long', x0: 175, x1: 198, note: 'Dua tingkat. Tingkat atas kekal kering paling lama.' },
    { id: 'kandang', name: 'Kandang Kambing', x0: 199, x1: 204, note: 'Haiwan perlu dibawa naik ke bukit.' },
    { id: 'getah', name: 'Bukit Getah', x0: 205, x1: W - 1, safe: true, note: 'Tempat selamat kedua dengan pondok penoreh.' },
  ];
  // Paras air dalam unit baris: 0% = sungai biasa, 100% = hampir sampai puncak bukit
  const WATER0 = 37.6, WATER1 = 20.6;
  const levelToY = (f) => WATER0 - (WATER0 - WATER1) * f;
  const yToLevel = (y) => (WATER0 - y) / (WATER0 - WATER1);
  for (const z of ZONES) { let lo = 0; for (let x = z.x0; x <= z.x1; x++) lo = Math.max(lo, ground[x]); z.low = lo; z.floods = Math.max(0, yToLevel(lo)); }

  // ---------- Sprite hiasan (dilukis sekali ke kanvas) ----------
  function makeSprite(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const SPR = {};
  SPR.frond = makeSprite(64, 40, (g) => {
    const leaf = (sx, sy, dx, dy, n) => { for (let i = 0; i < n; i++) { const x = Math.round(sx + dx * i), y = Math.round(sy + dy * i + (i * i) * 0.06);
      px(g, x - 1, y - 1, 4, 4, OUT); } for (let i = 0; i < n; i++) { const x = Math.round(sx + dx * i), y = Math.round(sy + dy * i + (i * i) * 0.06); px(g, x, y, 2, 2, i % 3 ? PAL.green : PAL.greenL); } };
    leaf(32, 14, -1.6, -0.2, 18); leaf(32, 14, 1.6, -0.2, 18); leaf(32, 14, -1.3, 0.6, 16); leaf(32, 14, 1.3, 0.6, 16);
    leaf(32, 14, -0.5, -0.9, 10); leaf(32, 14, 0.6, -0.9, 10); leaf(32, 14, -1.8, 0.2, 15); leaf(32, 14, 1.8, 0.2, 15);
    px(g, 28, 14, 4, 4, OUT); px(g, 29, 15, 3, 3, '#7a4a2a'); px(g, 33, 15, 4, 4, OUT); px(g, 34, 16, 3, 3, '#7a4a2a');
  });
  SPR.pisang = makeSprite(36, 40, (g) => {
    px(g, 15, 16, 6, 24, OUT); px(g, 16, 16, 4, 24, '#7fbf5a');
    const leaf = (x, y, w, h) => { px(g, x - 1, y - 1, w + 2, h + 2, OUT); px(g, x, y, w, h, PAL.greenL); px(g, x, y + h - 2, w, 2, PAL.green); };
    leaf(2, 10, 14, 6); leaf(20, 8, 14, 6); leaf(8, 2, 10, 7); leaf(18, 1, 9, 6); leaf(4, 18, 10, 5); leaf(22, 17, 10, 5);
  });
  SPR.villager = []; // pemain: penyelamat dengan jaket keselamatan oren dan topi
  for (let f = 0; f < 4; f++) SPR.villager.push(makeSprite(14, 18, (g) => {
    const legA = f === 1 ? 1 : f === 2 ? -1 : 0;
    px(g, 3, 13, 3, 5, OUT); px(g, 8, 13, 3, 5, OUT);
    px(g, 4 + legA, 13, 2, 4, '#3e5a8a'); px(g, 9 - legA, 13, 2, 4, '#3e5a8a');
    px(g, 2, 7, 10, 7, OUT); px(g, 3, 8, 8, 5, '#ff8a2a'); px(g, 6, 8, 2, 5, '#ffd56b');
    px(g, 3, 1, 8, 7, OUT); px(g, 4, 2, 6, 5, '#e7b48a'); px(g, 7, 4, 1, 1, OUT); px(g, 9, 4, 1, 1, OUT);
    px(g, 2, 0, 10, 3, OUT); px(g, 3, 0, 8, 2, '#ffd56b'); px(g, 9, 2, 4, 1, OUT);
    if (f === 3) { px(g, 0, 7, 3, 3, OUT); px(g, 11, 7, 3, 3, OUT); }
  }));

  // ---------- Kamera dan kanvas ----------
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  let DPR = 1, VW = 0, VH = 0, S = 2; // S = skala piksel peranti per piksel jubin
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    VW = cv.width = Math.round(innerWidth * DPR); VH = cv.height = Math.round(innerHeight * DPR);
    S = Math.max(1, Math.round(VH / (T * 19)));
  }
  addEventListener('resize', resize); resize();
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

  // ---------- Pemain ----------
  const P = { x: 10, y: 20, vx: 0, vy: 0, w: 0.55, h: 0.95, ground: false, climb: false, face: 1, anim: 0, drop: 0 };
  const keys = {};
  const touchK = {};
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' && e.key !== 'm' && e.key !== 'M') return;
    keys[e.code] = true;
    if (e.code === 'KeyM') toggleFull();
    if (e.code === 'KeyL') toggleLabels();
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  for (const [id, k] of [['tL', 'left'], ['tR', 'right'], ['tU', 'up'], ['tD', 'down'], ['tJ', 'jump']]) {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); touchK[k] = true; b.setPointerCapture(e.pointerId); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { touchK[k] = false; });
  }
  const inp = () => ({
    l: keys.KeyA || keys.ArrowLeft || touchK.left, r: keys.KeyD || keys.ArrowRight || touchK.right,
    u: keys.KeyW || keys.ArrowUp || touchK.up, d: keys.KeyS || keys.ArrowDown || touchK.down,
    j: keys.Space || keys.KeyW || keys.ArrowUp || touchK.jump,
  });

  const solidAt = (x, y) => { if (x < 0 || x >= W) return true; if (y < 0) return false; if (y >= H) return true; return SOLID.has(main[idx(x, y)]); };
  const oneAt = (x, y) => inb(x, y) && ONEWAY.has(main[idx(x, y)]);
  const ladAt = (x, y) => inb(x, y) && lad[idx(x, y)] === 1;
  function bodyHits(x, y) {
    for (let ty = Math.floor(y - P.h); ty <= Math.floor(y - 0.001); ty++) for (let tx = Math.floor(x - P.w / 2); tx <= Math.floor(x + P.w / 2 - 0.001); tx++) if (solidAt(tx, ty)) return true;
    return false;
  }
  let level = 0, waterY = levelToY(0), playing = false, jumpHeld = false;
  const wet = (y) => y > waterY + 0.3;

  function step(dt) {
    const I = inp();
    const swim = wet(P.y - 0.4);
    const cx = Math.floor(P.x);
    // Tangga
    const onLad = ladAt(cx, Math.floor(P.y - 0.5)) || (I.d && ladAt(cx, Math.floor(P.y + 0.05)));
    if (onLad && (I.u || I.d) && !P.climb && !(I.u && P.ground && !ladAt(cx, Math.floor(P.y - 0.5)))) { P.climb = true; P.x = cx + 0.5; }
    if (P.climb && !onLad) {
      P.climb = false;
      const ry = Math.round(P.y); // keluar di puncak tangga: berdiri atas pelantar
      if (P.vy < 0 && (oneAt(cx, ry) || solidAt(cx, ry)) && Math.abs(P.y - ry) < 0.6) { P.y = ry; P.vy = 0; P.ground = true; }
    }
    const ax = (I.r ? 1 : 0) - (I.l ? 1 : 0);
    if (ax) P.face = ax;
    if (P.climb) {
      P.vx = ax * 3; P.vy = ((I.d ? 1 : 0) - (I.u ? 1 : 0)) * 5.5;
      if (I.j && !jumpHeld && ax) { P.climb = false; P.vy = -9; }
    } else {
      const sp = swim ? 4.2 : 7.2;
      P.vx += (ax * sp - P.vx) * Math.min(1, dt * (P.ground ? 18 : 8));
      if (swim) {
        P.vy = Math.min(P.vy + 9 * dt, 3);
        if (I.j && !jumpHeld) P.vy = -6.5;
        if (I.d) P.vy = Math.min(P.vy + 20 * dt, 4);
      } else {
        P.vy = Math.min(P.vy + 42 * dt, 22);
        if (I.j && !jumpHeld && P.ground) { P.vy = -16.4; P.ground = false; }
      }
      if (I.d && P.ground && !P.climb) P.drop = 0.25;
    }
    jumpHeld = I.j;
    P.drop = Math.max(0, P.drop - dt);
    // Gerak X dengan langkah naik automatik (1 jubin)
    let nx = P.x + P.vx * dt;
    if (bodyHits(nx, P.y)) {
      if ((P.ground || swim) && !bodyHits(nx, P.y - 1.02) && !P.climb) { P.y = Math.floor(P.y - 0.01); nx = P.x + P.vx * dt * 0.5; if (bodyHits(nx, P.y)) nx = P.x; }
      else { nx = P.x; P.vx = 0; }
    }
    P.x = Math.max(0.4, Math.min(W - 0.4, nx));
    // Gerak Y
    const prevY = P.y;
    let ny = P.y + P.vy * dt;
    P.ground = false;
    if (P.vy > 0) {
      for (let ty = Math.floor(prevY); ty <= Math.floor(ny); ty++) {
        let hit = false;
        for (let tx = Math.floor(P.x - P.w / 2); tx <= Math.floor(P.x + P.w / 2 - 0.001); tx++) {
          if (solidAt(tx, ty) && ty >= prevY - 0.001) hit = true;
          else if (!P.climb && !P.drop && oneAt(tx, ty) && prevY <= ty + 0.001) hit = true;
        }
        if (hit) { ny = ty; P.vy = 0; P.ground = true; break; }
      }
    } else if (P.vy < 0) {
      const head = Math.floor(ny - P.h);
      for (let tx = Math.floor(P.x - P.w / 2); tx <= Math.floor(P.x + P.w / 2 - 0.001); tx++) if (solidAt(tx, head)) { ny = head + 1 + P.h; P.vy = 0; break; }
    }
    P.y = ny;
    if (P.y > H) { P.x = 10; P.y = 20; P.vy = 0; }
    P.anim += Math.abs(P.vx) * dt;
  }

  // ---------- Hujan ----------
  const rain = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.6 }));

  // ---------- Lukis ----------
  let camX = P.x, camY = P.y - 3, full = false, labels = true, t = 0;
  function tileImg(id) {
    if (id >= 2000) return [custom, (id - 2000) * T, 0];
    if (id >= 1000) { const i = id - 1000; return [sheetFarm, (i % 16) * T, Math.floor(i / 16) * T]; }
    return [sheetBase, (id % 20) * T, Math.floor(id / 20) * T];
  }
  function drawTile(id, dx, dy, sz) { if (id < 0) return; const [img, sx, sy] = tileImg(id); ctx.drawImage(img, sx, sy, T, T, dx, dy, sz, sz); }

  const skyA = [143, 198, 232], skyB = [72, 86, 112];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  function ridge(seed, x) { return Math.sin(x * 0.013 + seed) * 0.5 + Math.sin(x * 0.031 + seed * 2.1) * 0.3 + Math.sin(x * 0.071 + seed * 0.7) * 0.2; }

  function draw() {
    const storm = Math.min(1, level * 1.3);
    // Langit
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, rgb(mix(skyA, skyB, storm))); g.addColorStop(1, rgb(mix([214, 236, 240], [110, 124, 146], storm)));
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);

    let Z, ox, oy;
    if (full) { const R0 = 6, RH = H - R0 - 2; Z = Math.min(VW / (W * T), VH / (RH * T)); ox = (VW - W * T * Z) / 2; oy = Math.max((VH - RH * T * Z) / 2 - R0 * T * Z, VH - (H - 3) * T * Z); }
    else {
      Z = S;
      const tx = P.x * T * Z - VW / 2, ty = (P.y - 4) * T * Z - VH / 2;
      camX += (tx - camX) * 0.12; camY += (ty - camY) * 0.12;
      camX = Math.max(0, Math.min(W * T * Z - VW, camX)); camY = Math.max(0, Math.min(H * T * Z - VH, camY));
      ox = -Math.round(camX); oy = -Math.round(camY);
    }
    const TS = T * Z;

    // Latar paralaks: banjaran, bukit, barisan pokok
    const layers = [
      { k: 0.12, base: 0.46, amp: 0.16, col: mix([168, 196, 214], [96, 110, 134], storm), seed: 1 },
      { k: 0.3, base: 0.6, amp: 0.1, col: mix([126, 176, 160], [78, 100, 110], storm), seed: 4, palms: true },
      { k: 0.55, base: 0.72, amp: 0.06, col: mix([84, 150, 118], [58, 84, 92], storm), seed: 9 },
    ];
    const blk = Math.max(2, Math.round(2 * Z));
    for (const L of layers) {
      ctx.fillStyle = rgb(L.col);
      const shift = full ? 0 : camX * L.k;
      const baseY = full ? VH * L.base : VH * L.base - (camY - (H * TS - VH) * 0.5) * L.k * 0.5;
      for (let sx = 0; sx < VW; sx += blk) {
        const wx = (sx + shift) / Z;
        const h = Math.round((baseY - ridge(L.seed, wx) * VH * L.amp) / blk) * blk;
        ctx.fillRect(sx, h, blk, VH - h);
        if (L.palms && Math.floor(wx / 9) % 23 === 0 && Math.floor(wx) % 9 === 0) {
          ctx.fillRect(sx, h - 14 * blk, blk, 14 * blk);
          for (let i = -4; i <= 4; i++) ctx.fillRect(sx + i * blk, h - 14 * blk + Math.abs(i) * blk * 0.5, blk, blk);
        }
      }
    }

    const x0 = Math.max(0, Math.floor(-ox / TS) - 1), x1 = Math.min(W - 1, Math.ceil((VW - ox) / TS) + 1);
    const y0 = Math.max(0, Math.floor(-oy / TS) - 1), y1 = Math.min(H - 1, Math.ceil((VH - oy) / TS) + 1);
    // Lapisan latar dan hiasan
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawTile(back[idx(x, y)], ox + x * TS, oy + y * TS, TS);
    // Bayang dalam rumah (keratan rentas)
    for (const s of sprites) if (s.t === 'kelapa') drawKelapa(s, ox, oy, TS, Z);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      drawTile(deco[idx(x, y)], ox + x * TS, oy + y * TS, TS);
      if (lad[idx(x, y)]) drawTile(ladAt(x, y - 1) ? B.lad : B.ladTop, ox + x * TS, oy + y * TS, TS);
    }
    for (const s of sprites) {
      if (s.t === 'pisang') ctx.drawImage(SPR.pisang, ox + s.x * TS - 18 * Z, oy + s.y * TS - 40 * Z, 36 * Z, 40 * Z);
      if (s.t === 'kubah') drawKubah(s, ox, oy, TS, Z);
    }
    // Lapisan utama
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const id = main[idx(x, y)]; if (id !== ONE && !(id >= 2000 && back[idx(x, y)] === id)) drawTile(id, ox + x * TS, oy + y * TS, TS); }
    for (const s of sprites) if (s.t === 'sign') drawSign(s, ox, oy, TS, Z);
    // Tanah makin gelap ke bawah (kedalaman)
    for (let x = x0; x <= x1; x++) {
      const gy = oy + (ground[x] + 1.5) * TS;
      const [cx0, cw] = col(ox, x, TS);
      if (gy < VH) { ctx.fillStyle = 'rgba(60,30,40,0.22)'; ctx.fillRect(cx0, gy, cw, VH - gy); ctx.fillRect(cx0, gy + 3 * TS, cw, VH); }
    }
    const wb = oy + H * TS; if (wb < VH) { ctx.fillStyle = '#5a3a3e'; ctx.fillRect(0, wb, VW, VH - wb); }

    // Pemain
    const fr = P.climb ? (Math.floor(P.y * 3) % 2 ? 1 : 2) : wet(P.y - 0.4) ? 3 : Math.abs(P.vx) > 0.5 && P.ground ? 1 + (Math.floor(P.anim * 1.6) % 2) : 0;
    const pw = 14 * Z, ph = 18 * Z, pxp = ox + P.x * TS, pyp = oy + P.y * TS;
    ctx.save(); ctx.translate(Math.round(pxp), Math.round(pyp)); if (P.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(SPR.villager[fr], -pw / 2, -ph, pw, ph); ctx.restore();
    if (full) { ctx.strokeStyle = '#ffd56b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pxp, pyp - TS / 2, 10, 0, 7); ctx.stroke(); }

    // Air
    const wy = oy + waterY * TS;
    if (wy < VH) {
      for (let x = x0; x <= x1; x++) {
        const gy = oy + ground[x] * TS; if (gy <= wy) continue;
        const [sx, cw] = col(ox, x, TS);
        ctx.fillStyle = 'rgba(20,120,190,0.42)'; ctx.fillRect(sx, wy, cw, gy - wy);
        if (gy - wy > 3 * TS) { ctx.fillStyle = 'rgba(10,60,110,0.22)'; ctx.fillRect(sx, wy + 3 * TS, cw, gy - wy - 3 * TS); }
        ctx.globalAlpha = 0.85; drawTile(B.waterTop, sx, wy - TS * 0.28, TS); ctx.globalAlpha = 1;
      }
    }
    // Hujan
    const rainN = Math.floor(rain.length * (0.25 + 0.75 * Math.min(1, level * 1.2 + (playing ? 0.3 : 0))));
    ctx.fillStyle = 'rgba(220,235,255,0.55)';
    for (let i = 0; i < rainN; i++) {
      const d = rain[i]; d.y += 0.012 * d.s; d.x -= 0.002 * d.s; if (d.y > 1) { d.y = 0; d.x = Math.random() * 1.1; } if (d.x < 0) d.x += 1.1;
      ctx.fillRect(d.x * VW, d.y * VH, Math.max(1, Z * 0.7), 7 * Z * d.s);
    }
    // Label kawasan
    if (labels) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const fs = Math.round(full ? 8.5 * DPR : Math.max(12 * DPR, 6.5 * Z));
      ctx.font = `600 ${fs}px "Pixelify Sans", monospace`;
      ZONES.forEach((z, i) => {
        let top = H; for (let x = z.x0; x <= z.x1; x++) { for (let y = 0; y < H; y++) if (back[idx(x, y)] >= 0 || main[idx(x, y)] >= 0 && main[idx(x, y)] !== ONE) { top = Math.min(top, y); break; } }
        const lx = ox + ((z.x0 + z.x1 + 1) / 2) * TS, ly = full ? oy + top * TS - fs * (2.2 + (i % 2) * 1.8) : oy + (top - 1.2) * TS;
        if (lx < -200 || lx > VW + 200) return;
        if (full) { ctx.fillStyle = 'rgba(38,43,68,0.6)'; ctx.fillRect(lx - 1, ly, 2, oy + top * TS - ly); }
        const wtx = ctx.measureText(z.name).width + fs;
        const bx = full ? Math.max(wtx / 2 + 4, Math.min(VW - wtx / 2 - 4, lx)) : lx;
        ctx.fillStyle = z.safe ? 'rgba(46,176,130,0.92)' : 'rgba(38,43,68,0.82)';
        ctx.fillRect(bx - wtx / 2, ly - fs * 1.25, wtx, fs * 1.4);
        ctx.fillStyle = '#fff'; ctx.fillText(z.name, bx, ly);
        if (full) {
          const fy = oy + levelToY(z.floods) * TS;
          ctx.strokeStyle = z.floods <= level ? '#ff6b6b' : 'rgba(255,255,255,0.6)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(ox + z.x0 * TS, fy); ctx.lineTo(ox + (z.x1 + 1) * TS, fy); ctx.stroke(); ctx.setLineDash([]);
        }
      });
    }
  }
  function col(ox, x, TS) { const a = Math.round(ox + x * TS), b = Math.round(ox + (x + 1) * TS); return [a, b - a]; }
  function drawKelapa(s, ox, oy, TS, Z) {
    const u = TS / T; const bx = ox + s.x * TS, by = oy + s.y * TS; const H2 = s.h * T;
    let topX = 0;
    for (let i = 0; i < H2; i += 2) {
      const k = i / H2; const dx = s.lean * Math.round(k * k * 14);
      ctx.fillStyle = OUT; ctx.fillRect(bx + (dx - 3) * u, by - (i + 2) * u, 6 * u, 2 * u);
      ctx.fillStyle = i % 6 < 2 ? '#a7744f' : '#c48f62'; ctx.fillRect(bx + (dx - 2) * u, by - (i + 2) * u, 4 * u, 2 * u);
      topX = dx;
    }
    ctx.drawImage(SPR.frond, bx + (topX - 32) * u, by - (H2 + 16) * u, 64 * u, 40 * u);
  }
  function drawKubah(s, ox, oy, TS, Z) {
    const u = TS / T, cx = ox + s.x * TS, by = oy + s.y * TS, R = s.r * T;
    for (let y = 0; y <= R; y += 1) {
      const w = Math.sqrt(Math.max(0, R * R - (R - y) * (R - y))) * 1.05;
      ctx.fillStyle = OUT; ctx.fillRect(cx - (w + 1) * u, by - (R - y + 1) * u, (w * 2 + 2) * u, 2 * u);
    }
    for (let y = 1; y <= R; y += 1) {
      const w = Math.sqrt(Math.max(0, R * R - (R - y) * (R - y))) * 1.05;
      ctx.fillStyle = y < R * 0.35 ? '#ffe08a' : '#f2c14e'; ctx.fillRect(cx - w * u, by - (R - y) * u, w * 2 * u, 1 * u + 1);
    }
    ctx.fillStyle = OUT; ctx.fillRect(cx - 1 * u, by - (R + 8) * u, 2 * u, 8 * u);
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(cx, by - (R + 11) * u, 3.2 * u, 0, 7); ctx.fill();
    ctx.fillStyle = mixSky(); ctx.beginPath(); ctx.arc(cx + 1.3 * u, by - (R + 11.6) * u, 2.6 * u, 0, 7); ctx.fill();
  }
  const mixSky = () => rgb(mix(skyA, skyB, Math.min(1, level * 1.3)));
  function drawSign(s, ox, oy, TS, Z) {
    const fs = Math.max(8, Math.round(TS * 0.5));
    ctx.font = `600 ${fs}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const cx = ox + s.x * TS, cy = oy + (s.y + 0.5) * TS;
    const w = Math.max(ctx.measureText(s.text).width + fs, s.w * TS * 0.6);
    ctx.fillStyle = OUT; ctx.fillRect(cx - w / 2 - 2, cy - fs * 0.75 - 2, w + 4, fs * 1.5 + 4);
    ctx.fillStyle = '#f3d08a'; ctx.fillRect(cx - w / 2, cy - fs * 0.75, w, fs * 1.5);
    ctx.fillStyle = s.col; ctx.fillText(s.text, cx, cy + 1);
  }

  // ---------- UI ----------
  const $ = (id) => document.getElementById(id);
  const zl = $('zones');
  for (const z of ZONES) {
    const li = document.createElement('li'); li.dataset.id = z.id;
    li.innerHTML = `<b>${z.name}</b><span></span>`;
    li.onclick = () => { const x = Math.round((z.x0 + z.x1) / 2); P.x = x + 0.5; P.y = topFree(x); P.vx = P.vy = 0; P.climb = false; if (full) toggleFull(); };
    zl.appendChild(li);
  }
  function topFree(x) { for (let y = 0; y < H; y++) if (solidAt(x, y) || oneAt(x, y)) return y; return 20; }
  function setLevel(f) {
    level = Math.max(0, Math.min(1, f)); waterY = levelToY(level);
    $('lvl').value = Math.round(level * 100); $('lvlOut').textContent = Math.round(level * 100) + '%';
    const under = ZONES.filter((z) => !z.safe && z.floods <= level).map((z) => z.name);
    $('stage').textContent = level === 0 ? 'Normal: sungai sahaja' : under.length ? 'Tenggelam: ' + under.join(', ') : 'Air sungai melimpah';
    for (const li of zl.children) {
      const z = ZONES.find((q) => q.id === li.dataset.id);
      li.classList.toggle('wet', z.floods <= level && !z.safe);
      li.querySelector('span').textContent = z.safe ? 'selamat' : z.floods <= level ? 'banjir' : Math.round(z.floods * 100) + '%';
    }
  }
  $('lvl').addEventListener('input', (e) => { playing = false; $('play').classList.remove('on'); setLevel(e.target.value / 100); });
  $('play').onclick = () => { playing = !playing; if (playing && level >= 1) setLevel(0); $('play').classList.toggle('on', playing); $('play').textContent = playing ? 'Jeda' : 'Main banjir'; };
  function toggleFull() { full = !full; $('full').classList.toggle('on', full); document.body.classList.toggle('fullmap', full); }
  function toggleLabels() { labels = !labels; $('labels').classList.toggle('on', labels); }
  $('full').onclick = toggleFull; $('labels').onclick = toggleLabels;
  $('toggleTools').onclick = () => $('tools').classList.toggle('min');
  if (innerWidth < 760 || innerHeight < 520) $('tools').classList.add('min');
  setLevel(0);

  let lastZone = '';
  function hud() {
    const z = ZONES.find((q) => P.x >= q.x0 && P.x < q.x1 + 1) || ZONES[0];
    if (z.id !== lastZone) {
      lastZone = z.id; $('zone').textContent = z.name; $('note').textContent = z.note;
      for (const li of zl.children) li.classList.toggle('here', li.dataset.id === z.id);
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; t += dt;
    if (playing) { setLevel(level + dt / 75); if (level >= 1) { playing = false; $('play').classList.remove('on'); $('play').textContent = 'Main banjir'; } }
    if (!full) step(dt);
    hud(); draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__bk = { P, ZONES, setLevel, toggleFull, get level() { return level; }, ground, main, solidAt, W, H };
})();
