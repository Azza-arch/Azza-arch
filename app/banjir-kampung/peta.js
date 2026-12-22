// Banjir Kampung: prototaip reka bentuk peta.
// Peta 2D pandangan sisi (keratan rentas), boleh dijelajah, dengan paras air yang boleh dinaikkan.
(() => {
  'use strict';
  const ASSET = window.BK_ASSETS || {};
  const T = 18; // saiz jubin asal (px)
  const W = 224, H = 48;

  // ---------- Jubin (aset Kenney sahaja) ----------
  // id < 1000: Pixel Platformer; 1000+: Farm; 3000+: Industrial; -2: penanda pelantar halimunan
  const img = (k, f) => { const i = new Image(); i.src = ASSET[k] || 'assets/' + f; return i; };
  const sheetBase = img('tiles', 'tiles.png'), sheetFarm = img('farm', 'farm.png'), sheetInd = img('ind', 'ind.png');
  const sheetChar = img('chars', 'chars.png'), sheetBg = img('bg', 'bg.png');
  const B = { // Pixel Platformer
    gTL: 21, gT: 22, gTR: 23, gS: 20, dL: 121, dC: 122, dR: 123, dS: 120,
    sTL: 61, sT: 62, sTR: 63, sS: 60,
    beamL: 48, beamM: 49, beamR: 50, ladTop: 51, lad: 71,
    canTL: 17, canT: 18, canTR: 19, canL: 37, canC: 38, canR: 39, canBL: 77, canB: 78, canBR: 79,
    trunk: 116, trunkRoot: 117, trunkLeaf: 96,
    doorT: 130, doorB: 150, fence: 106, fenceX: 105, grass: 125, sprout: 124, flag: 111, pole: 131,
    crate: 6, crate2: 26, waterTop: 33, waterBody: 73, signL: 84, signR: 85, sign: 86,
    post: 89, postBase: 109, block: 29, bgA: 4, bgB: 5, bgC: 24, bgD: 25, pine: 126, bush: 16,
    tankTL: 93, tankTR: 94, tankBL: 113, tankBR: 114,
  };
  const F = { // Farm (+1000)
    soTL: 1017, soT: 1018, soTR: 1019, soL: 1033, soC: 1034, soR: 1035, soS: 1016, soSC: 1032,
    hTL: 1013, hT: 1014, hTR: 1015, hL: 1029, hC: 1030, hR: 1031, hBL: 1045, hB: 1046, hBR: 1047,
    padi: 1058, padiMuda: 1074, padiKecil: 1088, sunflower: 1020, stem: 1036, bucket: 1027, can: 1026,
    hayRoll: 1009, hayBlock: 1010, hayMound: 1011, getah: 1092, getahRoot: 1108, carrot: 1056, tomato: 1057, corn: 1059,
    // Dinding papan berbingkai hijau (set rumah kaca Farm): baris bingkai, baris berkaca, baris bawah
    frL: 1080, frM: 1081, frP: 1082, frR: 1083, glL: 1084, glM: 1085, glP: 1086, glR: 1087,
    fbL: 1096, fbM: 1097, fbP: 1098, fbR: 1099, gbL: 1100, gbM: 1101, gbP: 1102, gbR: 1103,
  };
  const I = { // Industrial (+3000)
    girL: 3004, girM: 3005, girR: 3006, rustL: 3020, rustM: 3021, rustR: 3022,
    frameH: 3052, truss: 3053, frameII: 3054, frameTop: 3036, trussTop: 3037,
    barrel: 3009, barrel2: 3010, crateBlue: 3060, crateHaz: 3063, warn: 3042, lampR: 3064, lampB: 3065,
    shop1: 3087, shop2: 3088, shop3: 3089, shop4: 3090, doorT: 3028, doorB: 3044,
    pipeTop: 3059, pipe: 3075, pipeJ: 3091, pipeBot: 3107, belt1: 3100, belt2: 3101, belt3: 3102, sign: 3073,
  };
  const ONE = -2;
  const SOLID = new Set([B.gTL, B.gT, B.gTR, B.gS, B.dL, B.dC, B.dR, B.dS, B.sTL, B.sT, B.sTR, B.sS, B.crate, B.crate2,
    F.soTL, F.soT, F.soTR, F.soL, F.soC, F.soR, F.soS, F.soSC, B.block, I.crateBlue, I.crateHaz]);
  const ONEWAY = new Set([ONE, B.beamL, B.beamM, B.beamR, I.girL, I.girM, I.girR, I.rustL, I.rustM, I.rustR, B.tankTL, B.tankTR]);

  // ---------- Grid ----------
  const main = new Int16Array(W * H).fill(-1);
  const back = new Int16Array(W * H).fill(-1); // latar (dinding, bumbung, pokok)
  const deco = new Int16Array(W * H).fill(-1); // hiasan di depan dinding (tingkap, pintu, tanaman)
  const lad = new Uint8Array(W * H);
  const terr = new Uint8Array(W * H); // 1 rumput, 2 pasir, 3 tanah sawah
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
  function posts(xs, y0, y1) { for (const x of xs) { fillR(back, x, y0, x, y1, B.post); put(back, x, y1, B.postBase); } }
  function girder(x0, x1, y, rust) { for (let x = x0; x <= x1; x++) put(main, x, y, x === x0 ? (rust ? I.rustL : I.girL) : x === x1 ? (rust ? I.rustR : I.girR) : (rust ? I.rustM : I.girM)); }
  // Dinding papan berbingkai hijau; `wins` = senarai x yang bertingkap kaca
  function frameWall(x0, y0, x1, y1, wins = []) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const bot = false, g = wins.includes(x) && y > y0 && y < y1;
      const pos = x === x0 ? 0 : x === x1 ? 3 : (x - x0) % 2 ? 1 : 2;
      const set = bot ? [F.fbL, F.fbM, F.fbP, F.fbR] : g ? [F.glL, F.glM, F.glP, F.glR] : [F.frL, F.frM, F.frP, F.frR];
      put(back, x, y, g && pos === 0 ? F.glM : g && pos === 3 ? F.glP : set[pos]);
    }
  }
  function brownWall(x0, y0, x1, y1, wins = [], wy = []) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(back, x, y, [[B.bgA, B.bgB], [B.bgC, B.bgD]][y % 2][x % 2]);
    // tingkap kaca 2 lebar (kiri/kanan) daripada set Farm
    for (const x of wins) for (const y of wy) put(back, x, y, wins.includes(x - 1) ? F.glP : F.glM);
  }
  const npcs = [];
  const npc = (x, y, f) => npcs.push({ x, y, f, p: Math.random() * 2 });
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

  // 1) Bukit Pusat Pemindahan: dewan berdinding kaca
  frameWall(3, 15, 15, 19, [5, 6, 7, 11, 12, 13]);
  door(9, 19);
  roof(2, 16, 14, 'hay', 2);
  fillR(back, 18, 10, 18, 19, B.pole); put(back, 18, 9, B.flag);
  tree(0, 20, 4); tree(16, 20, 3);
  put(deco, 2, 19, B.grass); put(deco, 17, 19, B.sprout);
  npc(7, 20, 9); npc(12, 20, 2);

  // 2) Sawah padi + pondok
  for (let x = 34; x <= 56; x++) {
    if (ground[x] === 36) put(deco, x, 35, (x * 7) % 5 === 0 ? F.padiMuda : F.padi);
  }
  posts([45, 51], 32, 35); beam(44, 52, 32); posts([45, 51], 30, 31);
  roof(43, 53, 29, 'hay', 2);
  ladder(48, 32, 35);
  put(deco, 46, 31, F.bucket); npc(50, 32, 4);
  tree(37, 36, 3); put(deco, 31, ground[31] - 1, B.signL);

  // 3) Rumah Pak Mat (rumah panggung)
  const PM = { x0: 67, x1: 87 };
  posts([62, 65], 31, 33); beam(61, 66, 30); ladder(62, 30, 33);
  fillR(back, 63, 29, 66, 29, B.fence);
  posts([68, 72, 77, 82, 86], 30, 33); beam(PM.x0, PM.x1, 29);
  brownWall(68, 24, 86, 28, [70, 71, 74, 75, 80, 81], [25, 26]);
  door(68, 28);
  beam(70, 84, 23); ladder(84, 23, 28);
  roof(66, 88, 22, 'hay', 3);
  put(deco, 71, 33, F.hayRoll); put(deco, 79, 33, F.bucket); put(deco, 74, 33, F.can);
  put(deco, 58, 32, F.sunflower); put(deco, 58, 33, F.stem); put(deco, 59, 33, F.carrot); put(deco, 57, 33, F.tomato);
  fillR(deco, 89, 33, 91, 33, B.fence);
  tree(64, 34, 5); npc(64, 30, 0); npc(78, 23, 9);

  // 4) Kedai runcit
  put(main, 93, 32, B.crate); put(main, 94, 32, B.crate2); put(main, 94, 31, B.crate);
  fillR(back, 96, 27, 107, 32, B.block);
  put(back, 98, 29, I.shop1); put(back, 99, 29, I.shop2); put(back, 100, 29, I.shop3); put(back, 101, 29, I.shop4);
  put(back, 98, 30, I.shop1); put(back, 99, 30, I.shop2); put(back, 100, 30, I.shop3); put(back, 101, 30, I.shop4);
  door(104, 32); put(deco, 106, 32, I.barrel);
  girder(97, 102, 28, true);
  girder(95, 108, 26);
  put(deco, 95, 32, B.sign); npc(103, 33, 9);

  // 5) Menara air
  for (let y = 22; y <= 32; y++) { put(back, 110, y, y % 3 ? I.frameII : I.truss); put(back, 113, y, y % 3 ? I.frameII : I.truss); }
  girder(109, 114, 21);
  put(main, 111, 19, B.tankTL); put(main, 112, 19, B.tankTR); put(back, 111, 20, B.tankBL); put(back, 112, 20, B.tankBR);
  ladder(112, 21, 32); ladder(110, 19, 20);
  put(deco, 114, 32, I.warn);

  // 6) Sungai dan titi
  const TITI = 33;
  beam(RIVER.x0, RIVER.x1, TITI);
  fillR(back, RIVER.x0, TITI - 1, RIVER.x1, TITI - 1, B.fence);
  posts([121, 128, 135], TITI + 1, 43);
  for (let x = RIVER.x0 + 4; x <= RIVER.x1 - 4; x += 3) put(deco, x, 43, x % 2 ? B.grass : B.sprout);
  tree(116, 37, 3); put(deco, 143, 32, B.signR);

  // 7) Kilang padi (rangka besi)
  const KP = { x0: 148, x1: 166 };
  for (let y = 25; y <= 31; y++) for (let x = KP.x0; x <= KP.x1; x++) put(back, x, y, x === KP.x0 || x === KP.x1 ? I.frameII : (x - KP.x0) % 4 === 2 ? I.truss : I.frameH);
  girder(KP.x0 - 1, KP.x1 + 1, 24);
  girder(KP.x0 + 1, KP.x0 + 9, 28, true); ladder(KP.x0 + 2, 28, 31);
  for (let x = 152; x <= 160; x++) put(deco, x, 31, x === 152 ? I.belt1 : x === 160 ? I.belt3 : I.belt2);
  put(deco, 163, 30, I.doorT); put(deco, 163, 31, I.doorB);
  put(back, 164, 16, I.pipeTop); fillR(back, 164, 17, 164, 23, I.pipe); put(back, 164, 20, I.pipeJ);
  put(main, 145, 31, I.crateHaz); put(deco, 146, 31, I.barrel); put(deco, 147, 31, I.barrel2);
  put(deco, 150, 27, I.lampR); put(deco, 157, 31, F.hayBlock); put(deco, 158, 31, F.hayBlock);
  npc(155, 28, 2);
  // Menara tinjau kecil di sebelah kilang
  for (let y = 15; y <= 31; y++) { put(back, 171, y, I.frameII); put(back, 172, y, y % 4 ? I.frameH : I.truss); }
  girder(170, 173, 19); ladder(172, 19, 31); girder(170, 173, 14);
  ladder(171, 14, 18);

  // 8) Rumah Mak Long (dua tingkat)
  const ML = { x0: 177, x1: 196 };
  posts([178, 182, 187, 191, 195], 31, 33); beam(ML.x0, ML.x1, 30);
  brownWall(178, 25, 195, 29, [180, 181, 191, 192], [26, 27]);
  door(186, 29); ladder(194, 24, 29);
  beam(174, ML.x1, 24); fillR(back, 174, 23, 176, 23, B.fence); posts([174], 25, 33); ladder(175, 24, 33);
  brownWall(179, 19, 194, 23, [182, 183, 189, 190], [20, 21]);
  door(186, 23);
  roof(176, 197, 18, 'hay', 3);
  tree(199, 34, 4); npc(184, 24, 4); npc(190, 24, 9);

  // 9) Kandang kambing
  fillR(deco, 199, 34, 203, 34, B.fence); put(deco, 201, 34, B.fenceX);
  posts([199, 203], 31, 33); roof(198, 204, 30, 'hay', 3);
  put(deco, 200, 33, F.hayBlock); put(deco, 202, 33, F.hayRoll);

  // 10) Bukit getah
  for (const x of [207, 211, 215]) getah(x, ground[x], 4);
  posts([220, 223], 17, 19); beam(219, 223, 17); roof(219, 223, 16, 'hay', 2);
  tree(221, 20, 4); npc(221, 17, 9);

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
    { id: 'kilang', name: 'Kilang Padi', x0: 143, x1: 174, note: 'Rangka besi dua aras dan menara tinjau paling tinggi di tengah kampung.' },
    { id: 'maklong', name: 'Rumah Mak Long', x0: 175, x1: 198, note: 'Dua tingkat. Tingkat atas kekal kering paling lama.' },
    { id: 'kandang', name: 'Kandang Kambing', x0: 199, x1: 204, note: 'Haiwan perlu dibawa naik ke bukit.' },
    { id: 'getah', name: 'Bukit Getah', x0: 205, x1: W - 1, safe: true, note: 'Tempat selamat kedua dengan pondok penoreh.' },
  ];
  // Paras air dalam unit baris: 0% = sungai biasa, 100% = hampir sampai puncak bukit
  const WATER0 = 37.6, WATER1 = 20.6;
  const levelToY = (f) => WATER0 - (WATER0 - WATER1) * f;
  const yToLevel = (y) => (WATER0 - y) / (WATER0 - WATER1);
  for (const z of ZONES) { let lo = 0; for (let x = z.x0; x <= z.x1; x++) lo = Math.max(lo, ground[x]); z.low = lo; z.floods = Math.max(0, yToLevel(lo)); }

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
    if (id >= 3000) { const i = id - 3000; return [sheetInd, (i % 16) * T, Math.floor(i / 16) * T]; }
    if (id >= 1000) { const i = id - 1000; return [sheetFarm, (i % 16) * T, Math.floor(i / 16) * T]; }
    return [sheetBase, (id % 20) * T, Math.floor(id / 20) * T];
  }
  function drawTile(id, dx, dy, sz) { if (id < 0) return; const [img, sx, sy] = tileImg(id); ctx.drawImage(img, sx, sy, T, T, dx, dy, sz, sz); }

  const skyA = [143, 198, 232], skyB = [72, 86, 112];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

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

    // Latar paralaks dari jubin latar Kenney (set biru jauh, set hijau dekat)
    const BT = 24 * Z, horizon = oy + 30 * TS;
    const bgLayer = (cols, k, top) => {
      const span = cols.length * BT, shift = full ? 0 : ((camX * k) % span + span) % span;
      for (let sx = -shift; sx < VW; sx += BT) {
        const c = cols[Math.round((sx + shift) / BT) % cols.length];
        ctx.drawImage(sheetBg, c * 24, 24, 24, 24, sx, top, BT + 1, BT + 1);
        for (let yy = top + BT; yy < VH; yy += BT) ctx.drawImage(sheetBg, c * 24, 48, 24, 24, sx, yy, BT + 1, BT + 1);
      }
    };
    bgLayer([0, 1, 2, 3], 0.15, Math.round(full ? horizon - 5 * BT : VH * 0.3 + (horizon - VH * 0.75) * 0.2));
    bgLayer([6, 7], 0.4, Math.round(full ? horizon - 2.5 * BT : VH * 0.5 + (horizon - VH * 0.75) * 0.45));
    if (storm > 0) { ctx.fillStyle = `rgba(40,50,72,${storm * 0.45})`; ctx.fillRect(0, 0, VW, VH); }

    const x0 = Math.max(0, Math.floor(-ox / TS) - 1), x1 = Math.min(W - 1, Math.ceil((VW - ox) / TS) + 1);
    const y0 = Math.max(0, Math.floor(-oy / TS) - 1), y1 = Math.min(H - 1, Math.ceil((VH - oy) / TS) + 1);
    // Lapisan latar dan hiasan
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawTile(back[idx(x, y)], ox + x * TS, oy + y * TS, TS);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      drawTile(deco[idx(x, y)], ox + x * TS, oy + y * TS, TS);
      if (lad[idx(x, y)]) drawTile(ladAt(x, y - 1) ? B.lad : B.ladTop, ox + x * TS, oy + y * TS, TS);
    }
    // Orang kampung (watak Kenney)
    for (const n of npcs) {
      const f = n.f + (Math.floor(t * 1.6 + n.p) % 2);
      ctx.drawImage(sheetChar, (f % 9) * 24, Math.floor(f / 9) * 24, 24, 24, Math.round(ox + n.x * TS + TS / 2 - 12 * Z), Math.round(oy + n.y * TS - 24 * Z), 24 * Z, 24 * Z);
    }
    // Lapisan utama
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const id = main[idx(x, y)]; if (id !== ONE) drawTile(id, ox + x * TS, oy + y * TS, TS); }
    // Tanah makin gelap ke bawah (kedalaman)
    for (let x = x0; x <= x1; x++) {
      const gy = oy + (ground[x] + 1.5) * TS;
      const [cx0, cw] = col(ox, x, TS);
      if (gy < VH) { ctx.fillStyle = 'rgba(60,30,40,0.22)'; ctx.fillRect(cx0, gy, cw, VH - gy); ctx.fillRect(cx0, gy + 3 * TS, cw, VH); }
    }
    const wb = oy + H * TS; if (wb < VH) { ctx.fillStyle = '#5a3a3e'; ctx.fillRect(0, wb, VW, VH - wb); }

    // Pemain
    const moving = P.climb ? Math.abs(P.vy) > 0.1 : Math.abs(P.vx) > 0.5 || !P.ground;
    const fr = 6 + (moving ? Math.floor(t * 8) % 2 : 0); // watak kuning Kenney
    const pw = 24 * Z, pxp = ox + P.x * TS, pyp = oy + P.y * TS;
    ctx.save(); ctx.translate(Math.round(pxp), Math.round(pyp)); if (P.face > 0) ctx.scale(-1, 1);
    ctx.drawImage(sheetChar, (fr % 9) * 24, Math.floor(fr / 9) * 24, 24, 24, -pw / 2, -pw, pw, pw); ctx.restore();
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
