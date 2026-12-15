// "Ekspedisi Berdua" on Pulau Kembar: the co-op world (COOP-PLAN.md). Pure data, no Phaser: the game page draws it
// (src/coop/pulau-scene.js) and the co-op server checks movement and runs the rules from the same data
// (workers/denai-coop/src/pulau.js through ./world.js), so the two can never disagree.
//
// Units: x in tiles from the left edge (1 tile = 64 px); heights h in tiles above the base ground (h = 0 is the beach).
// One new way of working together per level, and every obstacle needs two players (COOP-PLAN.md §3), in four acts each
// (§11: learn it, develop it, a twist with something new, a final test):
//   1 plates and paired gates · 2 standing on the partner (and the rope ladder) · 3 the seesaw launch
//   4 levers pulled at the same moment · 5 the lantern (crystals show only in its light, its carrier cannot jump) · 6 all of them
// What one player can do (client physics, runtime/player.js): a jump of about 136 px (2 tiles), a gap of 2 tiles.
// Standing on the partner's head adds 80 px (216 px: a 3-tile cliff); the crate adds 64 px more (280 px: a 4-tile cliff).
//
// Things (all optional):
//  ground [x0, x1, h]          solid ground from x0 to x1 (tiles) with its top at height h; gaps between runs are water
//  ledges [x, h, n]            a floating platform n tiles wide with its top at height h
//  plates {id, x, h}           a button on the ground: pressed while a player (or the crate) stands on it
//  gates  {id, x, h, rows, any?: [plates], all?: [plates] (latch: stays open once all are pressed together), group?: lever group}
//  levers {id, x, h}           Aksi pulls it; a group opens a gate or lays a bridge when all its levers are pulled within `window` ms
//  groups {id, levers, window, gate?, bridge?, openMs?}   openMs: the gate opens for that long (else for good)
//  anchors {id, x, h, ladder?: {x, top, bottom}, bridge?}  Aksi once: drops a rope ladder or lays a bridge, for good
//  bridges {id, x0, x1, h}     a plank bridge that appears (anchor or lever group)
//  seesaws {id, x, h, tilt}    4 tiles from x on ground at h; ends 1.5 tiles; tilt 1 = right end down, -1 = left end down
//  crate {x, min, max, h}      2 tiles wide, 1 tall; moves only while both players push it the same way
//  posts {id, x, h}, lantern: post id, winches {id, x, h, from, to}, crystals [x, h]   (level 5)
//  relics [x, h]               three per level (the star); h = the ground height under it, `up` lifts it (tiles)
//  zones {x0, x1, hMin?, spawn: [x, h]}   respawn areas, first match wins (see world.js respawnPoint)
//  exit {x, h, flag?}          both players at it finish the level
//  foes {id, kind, x0, x1, h, ledge?}   a creature walking to and fro (snail, slime, ladybug, mouse); a shot knocks it out
//  boss {x, h, group}          Tahap 6: the Cacing Gergasi lives in a hole at x; the lever group wakes it, then stuns it
//  springs {x, h}             a spring pad: landing (or walking) on it throws you about 5 tiles up
//  movers {id, x, h, n, to: [x, h], ms, plate?}   a platform n tiles wide going between (x, h) and `to` (ms each way);
//                              with plate (an id or a list) it is a lift: out while a plate is pressed, back when not
//  crumbles [x, h, n]          n cracked blocks from x with their top at h: they fall away when stood on, then come back
//  stones {id, x, h, min, max} a small stone one player can push between min and max (tiles: never somewhere nobody can
//                              get behind it); it drops into a hole that fits it, presses plates
//  keys {id, x, h, up?, lock, color}   a key for the gate `lock` (a gate with key: id); carried keys drop when sent back
//  ropes {x0, x1, len}         the two players are tied together while both are between x0 and x1 (len tiles of rope)
//  acts {x, name}              the four acts of the level (a title when you first get there)
//  signs {x, h, text}
//  outro                       the story line of the level's ending (Tahap 6: the expedition's finale)

export const HUB = 'pulau';
export const LEVEL_IDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
// Misi Berdua (Dec 2026): replayable mission maps. Each round asks new questions at the same stations (pulau/misi.js).
export const MISI_IDS = ['m1', 'm2', 'hx'];
export const DAILY_ID = 'hx';   // Cabaran Harian: the Lombong map with all six stations open and the day's questions

export const LEVELS = {
  // The island: one door per level. A door opens when the team has finished the level before it.
  // The island: one door per level (a door opens when the team has finished the level before it), and past the monument
  // the Misi Berdua door (n: 0, always open).
  pulau: { id: 'pulau', n: 0, name: 'Pulau Kembar', set: 'sand', w: 48,
    ground: [[0, 48, 0]], start: [[3, 0], [4, 0]],
    doors: [...LEVEL_IDS.map((id, i) => ({ id, n: i + 1, x: 8 + i * 4, h: 0 })), { id: 'm1', n: 0, x: 37, h: 0, tag: 'M1' }, { id: 'm2', n: 0, x: 41, h: 0, tag: 'M2' }, { id: 'hx', n: 0, x: 45, h: 0, tag: 'H' }],
    signs: [{ x: 1, h: 0, text: 'Pulau\nKembar' }],
    zones: [{ x0: 0, x1: 48, spawn: [3, 0] }] },

  // Misi Berdua 1: four stations along the island, a rope ladder the first one up drops for the other, and the misi gate
  // before the flag. Each station: the board at x, dials A/B at x−3 and x+3, the Semak levers at x−6 and x+6.
  m1: { id: 'm1', n: 0, misi: true, name: 'Misi Berdua', learn: 'Jawab soalan berdua', set: 'sand', w: 112, target: 300,
    line: 'Jawab soalan A dan B di setiap stesen. Kemudian tarik dua tuas Semak serentak.',
    outro: 'Semua stesen selesai. Misi berjaya!',
    ground: [[0, 12, 0], [12, 33, 1], [35, 56, 2], [56, 78, 5], [78, 100, 1], [100, 112, 1]],
    stations: [{ id: 's1', x: 22, h: 1 }, { id: 's2', x: 45, h: 2 }, { id: 's3', x: 67, h: 5 }, { id: 's4', x: 89, h: 1 }],
    anchors: [{ id: 'r1', x: 57, h: 5, ladder: { x: 56, top: 5, bottom: 2 } }],
    gates: [{ id: 'gx', x: 101, h: 1, rows: 4, misi: true }],
    exit: { x: 107, h: 1, flag: true }, start: [[3, 0], [4, 0]],
    signs: [{ x: 6, h: 0, text: 'Misi\nBerdua' }, { x: 54, h: 2, text: 'Naik\nbahu' }, { x: 104, h: 1, text: 'Pacak\nbendera' }],
    zones: [{ x0: 0, x1: 34, spawn: [3, 0] }, { x0: 34, x1: 56, spawn: [37, 2] }, { x0: 56, x1: 78, hMin: 5, spawn: [59, 5] }, { x0: 56, x1: 78, spawn: [52, 2] }, { x0: 78, x1: 112, spawn: [80, 1] }] },

  // Misi Berdua 2, Lombong: six stations through an old mine, but each round only four of them are open (need: 4, picked
  // at random by the server): read the boards, find the open ones. A rope ladder up the first shelf, then a mine lift
  // (a plate at the bottom sends it up, a plate at the top calls it back up) the team rides one at a time.
  m2: { id: 'm2', n: 0, misi: true, need: 4, name: 'Lombong', learn: 'Cari stesen yang dibuka', set: 'stone', cave: true, w: 160, target: 360,
    line: 'Hanya 4 daripada 6 stesen dibuka setiap pusingan. Cari papan yang menyala dan jawab berdua.',
    outro: 'Empat stesen selesai. Lombong berjaya diterokai!',
    ground: [[0, 48, 0], [48, 78, 3], [78, 90, 0], [90, 126, 6], [126, 160, 2]],
    stations: [{ id: 's1', x: 20, h: 0 }, { id: 's2', x: 38, h: 0 }, { id: 's3', x: 62, h: 3 }, { id: 's4', x: 102, h: 6 }, { id: 's5', x: 117, h: 6 }, { id: 's6', x: 138, h: 2 }],
    torches: [[11, 0], [29, 0], [53, 3], [71, 3], [86, 0], [124.5, 6], [129, 2], [146, 2]],
    anchors: [{ id: 'r1', x: 49, h: 3, ladder: { x: 48, top: 3, bottom: 0 } }],
    plates: [{ id: 'h1', x: 84, h: 0 }, { id: 'h2', x: 92, h: 6 }],
    movers: [{ id: 'lf', x: 88, h: 0, n: 2, to: [88, 6], ms: 2400, plate: ['h1', 'h2'] }],
    gates: [{ id: 'gx', x: 150, h: 2, rows: 4, misi: true }],
    exit: { x: 155, h: 2, flag: true }, start: [[3, 0], [4, 0]],
    signs: [{ x: 6, h: 0, text: 'Lombong' }, { x: 46, h: 0, text: 'Naik\nbahu' }, { x: 82, h: 0, text: 'Lif\nlombong' }, { x: 94, h: 6, text: 'Butang\nlif' }, { x: 153, h: 2, text: 'Pacak\nbendera' }],
    zones: [{ x0: 0, x1: 48, spawn: [3, 0] }, { x0: 48, x1: 78, hMin: 2, spawn: [51, 3] }, { x0: 48, x1: 90, spawn: [80, 0] }, { x0: 90, x1: 126, hMin: 5, spawn: [94, 6] }, { x0: 90, x1: 126, spawn: [80, 0] }, { x0: 126, x1: 160, spawn: [128, 2] }] },

  // Every level has four acts (COOP-PLAN.md §11, kishōtenketsu): learn the idea safely, develop it, a twist with
  // something new, then a final test that puts it all together. Each act is its own respawn area (a checkpoint).
  p1: { id: 'p1', n: 1, name: 'Pintu Kembar', learn: 'Butang & pintu', line: 'Berdiri atas butang untuk buka pintu rakan. Nanti ada batu dan kunci.', outro: 'Pintu-pintu kembar terbuka. Jalan ke menara kini jelas!', set: 'sand', w: 190, target: 420,
    acts: [{ x: 0, name: 'Butang' }, { x: 28, name: 'Serentak' }, { x: 82, name: 'Batu kecil' }, { x: 132, name: 'Kunci emas' }],
    ground: [[0, 14, 0], [16, 38, 0], [38, 49, 1], [49, 50, 2], [50, 52, 3], [52, 100, 1], [100, 113, 4], [113, 190, 1]],
    ledges: [[169, 3, 2]],
    plates: [{ id: 'p0', x: 5, h: 0 }, { id: 'p0i', x: 0, h: 0 }, { id: 'c2', x: 79, h: 1 }, { id: 'a1', x: 24, h: 0 }, { id: 'a2', x: 32, h: 0 }, { id: 'b1', x: 44, h: 1 }, { id: 'b2', x: 51, h: 3 }, { id: 'c1', x: 66, h: 1 },
      { id: 'd1', x: 89, h: 1 }, { id: 'e1', x: 117, h: 1 }, { id: 'e2', x: 120, h: 1 }, { id: 'e3', x: 127, h: 1 }, { id: 'f1', x: 139, h: 1 }, { id: 'f2', x: 146, h: 1 }],
    gates: [{ id: 'g0', x: 3, h: 0, rows: 3, any: ['p0', 'p0i'] }, { id: 'g1', x: 28, h: 0, rows: 3, any: ['a1', 'a2'] },
      { id: 'g2', x: 56, h: 1, rows: 4, all: ['b1', 'b2'], latch: true }, { id: 'g3', x: 76, h: 1, rows: 3, any: ['c1', 'c2'] },
      { id: 'g4', x: 92, h: 1, rows: 3, any: ['d1'] }, { id: 'g5', x: 124, h: 1, rows: 3, all: ['e1', 'e2'], any: ['e3'] },
      { id: 'g6', x: 143, h: 1, rows: 3, any: ['f1', 'f2'] }, { id: 'g7', x: 157, h: 1, rows: 4, key: 'k1' }],
    stones: [{ id: 's1', x: 84, h: 1, min: 84, max: 89 }, { id: 's2', x: 95, h: 1, min: 95, max: 99 }, { id: 's3', x: 115, h: 1, min: 115, max: 120 }],
    keys: [{ id: 'k1', x: 149, h: 1, lock: 'g7', color: 'yellow' }],
    foes: [{ id: 'e1', kind: 'snail', x0: 58, x1: 64, h: 1 }, { id: 'e2', kind: 'snail', x0: 150, x1: 156, h: 1 }],
    relics: [[14.5, 0, 2.2], [1, 0], [78, 1], [108, 4, 2], [170, 3]],
    exit: { x: 184, h: 1 }, start: [[7, 0], [8, 0]],
    signs: [{ x: 6, h: 0, text: 'Butang' }, { x: 22, h: 0, text: 'Tahan untuk\nrakan' }, { x: 42, h: 1, text: 'Serentak!' }, { x: 82, h: 1, text: 'Tolak\nbatu' },
      { x: 98, h: 1, text: 'Batu jadi\ntangga' }, { x: 115.5, h: 1, text: 'Batu +\nrakan' }, { x: 136, h: 1, text: 'Ambil\nkunci' }, { x: 180, h: 1, text: 'Keluar\nberdua' }],
    zones: [{ x0: 0, x1: 28, spawn: [7, 0] }, { x0: 28, x1: 56, spawn: [34, 0] }, { x0: 56, x1: 82, spawn: [58, 1] }, { x0: 82, x1: 132, spawn: [83, 1] }, { x0: 132, x1: 190, spawn: [133, 1] }] },

  p2: { id: 'p2', n: 2, name: 'Menara Bahu', learn: 'Naik atas bahu', line: 'Lompat ke atas kepala rakan, kemudian lompat lagi. Turunkan tangga untuk dia.', outro: 'Dari atas menara, kamu nampak jungkat-jungkit di pantai seberang.', set: 'grass', w: 192, target: 420,
    acts: [{ x: 0, name: 'Naik bahu' }, { x: 34, name: 'Tukar giliran' }, { x: 90, name: 'Spring & rakit' }, { x: 134, name: 'Menara runtuh' }],
    ground: [[0, 12, 0], [12, 22, 3], [24, 30, 3], [30, 32, 2], [32, 34, 1], [34, 37, 0], [37, 39, 3], [39, 44, 0], [44, 58, 3], [62, 74, 3], [74, 76, 2], [76, 78, 1], [78, 98, 1],
      [98, 112, 5], [122, 134, 5], [139, 152, 5], [152, 166, 8], [174, 192, 8]],
    ledges: [[5, 3, 3], [55, 6, 2], [80, 4, 3], [126, 8, 2]],
    anchors: [{ id: 'r1', x: 13, h: 3, ladder: { x: 12, top: 3, bottom: 0 } }, { id: 'r2', x: 45, h: 3, ladder: { x: 44, top: 3, bottom: 0 } }, { id: 'r3', x: 56, h: 6, bridge: 'j1' },
      { id: 'r4', x: 99, h: 5, ladder: { x: 98, top: 5, bottom: 1 } }, { id: 'r5', x: 153, h: 8, ladder: { x: 152, top: 8, bottom: 5 } }],
    bridges: [{ id: 'j1', x0: 58, x1: 62, h: 3 }],
    springs: [{ x: 95, h: 1 }, { x: 124, h: 5 }],
    movers: [{ id: 'm1', x: 112, h: 5, n: 2, to: [120, 5], ms: 3000 }],
    crumbles: [[134, 5, 5], [166, 8, 3], [170, 8, 4]],
    relics: [[6, 3], [37.5, 3], [81, 4], [127, 8], [181, 8, 2]],
    foes: [{ id: 'e1', kind: 'snail', x0: 64, x1: 73, h: 3 }, { id: 'e2', kind: 'slime', x0: 79, x1: 85, h: 1 }, { id: 'e3', kind: 'mouse', x0: 141, x1: 150, h: 5 }],
    exit: { x: 188, h: 8 }, start: [[2, 0], [3, 0]],
    signs: [{ x: 9, h: 0, text: 'Naik\nbahu!' }, { x: 15, h: 3, text: 'Turunkan\ntangga' }, { x: 41, h: 0, text: 'Tukar\ngiliran' }, { x: 51, h: 3, text: 'Ke atas:\njambatan' },
      { x: 92, h: 1, text: 'Lompat\nspring!' }, { x: 109, h: 5, text: 'Naik\nrakit' }, { x: 131, h: 5, text: 'Blok\nruntuh!' }, { x: 157, h: 8, text: 'Seorang\ndemi seorang' }],
    zones: [{ x0: 12, x1: 34, hMin: 0.5, spawn: [14, 3] }, { x0: 0, x1: 12, spawn: [3, 0] }, { x0: 34, x1: 44, spawn: [35, 0] }, { x0: 44, x1: 62, hMin: 2, spawn: [46, 3] }, { x0: 62, x1: 90, spawn: [63, 3] },
      { x0: 98, x1: 134, hMin: 4, spawn: [100, 5] }, { x0: 90, x1: 98, spawn: [91, 1] }, { x0: 152, x1: 192, hMin: 7, spawn: [154, 8] }, { x0: 134, x1: 152, spawn: [140, 5] }] },

  p3: { id: 'p3', n: 3, name: 'Jungkat-jungkit', learn: 'Jungkat-jungkit', line: 'Seorang tunggu di hujung bawah jungkat-jungkit. Rakan terjun ke hujung atas.', outro: 'Terbang tinggi berdua! Di hadapan ada runtuhan dengan tuas-tuas lama.', set: 'sand', w: 172, target: 420,
    acts: [{ x: 0, name: 'Jungkat-jungkit' }, { x: 52, name: 'Terbang tinggi' }, { x: 84, name: 'Bertali' }, { x: 112, name: 'Rakit & lontar' }],
    ground: [[0, 11, 0], [11, 12, 1], [12, 13, 2], [13, 15, 3], [15, 22, 0], [44, 52, 5], [52, 53, 4], [53, 54, 3], [54, 55, 2], [55, 56, 1], [56, 62, 0], [62, 63, 1], [63, 64, 2], [64, 66, 3], [66, 71, 0], [71, 78, 5], [78, 80, 8], [80, 94, 5],
      [94, 106, 10], [106, 112, 7], [112, 124, 5], [136, 157, 5], [157, 172, 9]],
    seesaws: [{ id: 's1', x: 15, h: 0, tilt: 1 }, { id: 's2', x: 66, h: 0, tilt: 1 }, { id: 's3', x: 88, h: 5, tilt: 1 }, { id: 's4', x: 146, h: 5, tilt: 1 }],
    ledges: [[20, 5, 10], [32, 5, 6], [40, 5, 4], [35, 8, 3], [85, 7, 2], [143, 7, 2], [151, 10, 6]],
    anchors: [{ id: 'r1', x: 21, h: 5, ladder: { x: 20, top: 4.875, bottom: 0 } }, { id: 'r2', x: 72, h: 5, ladder: { x: 71, top: 5, bottom: 0 } }, { id: 'r3', x: 152, h: 10, ladder: { x: 151, top: 9.875, bottom: 5 } }],
    ropes: [{ x0: 84, x1: 112, len: 9 }],
    movers: [{ id: 'm1', x: 124, h: 5, n: 2, to: [134, 5], ms: 3400 }],
    relics: [[17.75, 0, 7], [36, 8], [78.5, 8], [100, 10, 1.5], [129, 5, 2.6]],
    foes: [{ id: 'e1', kind: 'ladybug', x0: 23, x1: 30, h: 5, ledge: true }, { id: 'e2', kind: 'mouse', x0: 44, x1: 52, h: 5 }, { id: 'e3', kind: 'ladybug', x0: 137, x1: 143, h: 5 }],
    exit: { x: 168, h: 9 }, start: [[4, 0], [5, 0]],
    signs: [{ x: 8, h: 0, text: 'Terjun\nke atas' }, { x: 58, h: 0, text: 'Tukar\ngiliran' }, { x: 84.5, h: 5, text: 'Bertali!' }, { x: 102, h: 10, text: 'Tarik\nrakan' }, { x: 116, h: 5, text: 'Naik\nrakit' }],
    zones: [{ x0: 19, x1: 52, hMin: 4, spawn: [21, 5] }, { x0: 0, x1: 22, spawn: [5, 0] }, { x0: 52, x1: 71, spawn: [57, 0] }, { x0: 71, x1: 84, hMin: 4, spawn: [72, 5] },
      { x0: 94, x1: 112, hMin: 6, spawn: [96, 10] }, { x0: 84, x1: 94, spawn: [85, 5] }, { x0: 151, x1: 172, hMin: 8, spawn: [158, 9] }, { x0: 112, x1: 151, spawn: [113, 5] }] },

  p4: { id: 'p4', n: 4, name: 'Tuas Serentak', learn: 'Tuas serentak', line: 'Dua tuas mesti ditarik serentak. Kira bersama: 3, 2, 1, tarik!', outro: 'Jambatan batu tersusun semula. Sebuah gua gelap menanti…', set: 'stone', w: 172, target: 420,
    acts: [{ x: 0, name: 'Tuas' }, { x: 28, name: 'Cepat lalu' }, { x: 76, name: 'Lif batu' }, { x: 100, name: 'Kunci & runtuh' }],
    ground: [[0, 14, 0], [14, 15, 1], [15, 20, 2], [20, 22, 0], [28, 48, 0], [48, 49, 1], [49, 50, 2], [50, 52, 3], [52, 56, 0], [64, 84, 0], [86, 100, 5], [100, 122, 2], [128, 150, 2], [156, 172, 2]],
    ledges: [[35, 3, 3], [59, 3, 3], [116, 5, 2]],
    levers: [{ id: 'l1', x: 11, h: 0 }, { id: 'l2', x: 18, h: 2 }, { id: 'l3', x: 29, h: 0 }, { id: 'l4', x: 36, h: 0 }, { id: 'l5', x: 45, h: 0 }, { id: 'l6', x: 51, h: 3 },
      { id: 'l7', x: 90, h: 5 }, { id: 'l8', x: 97, h: 5 }, { id: 'l9', x: 134, h: 2 }, { id: 'l10', x: 143, h: 2 }],
    groups: [{ id: 'k1', levers: ['l1', 'l2'], window: 1400, bridge: 'j1' }, { id: 'k2', levers: ['l3', 'l4'], window: 1500, gate: 'g1', openMs: 7000 },
      { id: 'k3', levers: ['l5', 'l6'], window: 1200, bridge: 'j2' }, { id: 'k4', levers: ['l7', 'l8'], window: 1400, gate: 'g2', openMs: 6000 },
      { id: 'k5', levers: ['l9', 'l10'], window: 1200, bridge: 'j3' }],
    plates: [{ id: 'b1', x: 41, h: 0 }, { id: 'h1', x: 80, h: 0 }, { id: 'h2', x: 88, h: 5 }],
    gates: [{ id: 'g1', x: 38, h: 0, rows: 4, group: 'k2', any: ['b1'] }, { id: 'g2', x: 98, h: 5, rows: 3, group: 'k4' }, { id: 'g3', x: 130, h: 2, rows: 3, key: 'k1' }],
    bridges: [{ id: 'j1', x0: 22, x1: 28, h: 0 }, { id: 'j2', x0: 56, x1: 64, h: 0 }, { id: 'j3', x0: 150, x1: 156, h: 2 }],
    movers: [{ id: 'm1', x: 84, h: 0, n: 2, to: [84, 5], ms: 2200, plate: ['h1', 'h2'] }],
    crumbles: [[122, 2, 6]],
    keys: [{ id: 'k1', x: 117, h: 5, lock: 'g3', color: 'blue' }],
    relics: [[25, 0, 1.6], [36, 3], [60, 3], [84.5, 5, 1.2], [125, 2, 1.6]],
    foes: [{ id: 'e1', kind: 'slime', x0: 65, x1: 71, h: 0 }, { id: 'e2', kind: 'slime', x0: 106, x1: 114, h: 2 }, { id: 'e3', kind: 'snail', x0: 158, x1: 164, h: 2 }],
    exit: { x: 168, h: 2 }, start: [[3, 0], [4, 0]],
    signs: [{ x: 8, h: 0, text: '3, 2, 1\ntarik!' }, { x: 27.5, h: 0, text: 'Cepat\nlalu!' }, { x: 78, h: 0, text: 'Butang\nlif' }, { x: 112, h: 2, text: 'Kunci\ndi atas' }, { x: 132, h: 2, text: 'Tuas\nlagi!' }],
    zones: [{ x0: 0, x1: 22, spawn: [4, 0] }, { x0: 22, x1: 38, spawn: [29, 0] }, { x0: 38, x1: 56, spawn: [40, 0] }, { x0: 56, x1: 76, spawn: [65, 0] },
      { x0: 86, x1: 100, hMin: 4, spawn: [87, 5] }, { x0: 76, x1: 86, spawn: [78, 0] }, { x0: 100, x1: 128, spawn: [102, 2] }, { x0: 128, x1: 172, spawn: [129, 2] }] },

  p5: { id: 'p5', n: 5, name: 'Gua Gelap', learn: 'Tanglung', line: 'Kristal biru hanya nampak dalam cahaya tanglung. Pembawa tanglung tidak boleh melompat.', outro: 'Cahaya tanglung membawa kamu keluar dari gua. Puncak pulau sudah kelihatan!', set: 'stone', w: 150, dark: true, target: 480,
    acts: [{ x: 0, name: 'Tanglung' }, { x: 30, name: 'Kristal' }, { x: 70, name: 'Batu dalam gelap' }, { x: 96, name: 'Tarik tali' }],
    ground: [[0, 10, 0], [17, 30, 0], [37, 50, 1], [57, 80, 5], [80, 81, 4], [81, 88, 5], [88, 89, 4], [89, 104, 5], [104, 124, 8], [132, 150, 8]],
    crystals: [[11, 0], [13, 0], [15, 0], [31, 0], [33, 1], [35, 2], [51, 2], [53, 3], [55, 4], [124, 8], [125, 8], [126, 8], [127, 8], [128, 8], [129, 8], [130, 8], [131, 8]],
    posts: [{ id: 'pa', x: 8, h: 0 }, { id: 'pb', x: 18, h: 0 }, { id: 'pc', x: 28, h: 0 }, { id: 'pd', x: 38, h: 1 }, { id: 'pe', x: 48, h: 1 }, { id: 'pf', x: 58, h: 5 }],
    lantern: 'pa',
    winches: [{ id: 'wb', x: 20, h: 0, from: 'pa', to: 'pb' }, { id: 'wd', x: 40, h: 1, from: 'pc', to: 'pd' }, { id: 'wf', x: 60, h: 5, from: 'pe', to: 'pf' }],
    ledges: [[62, 8, 3]],
    stones: [{ id: 's1', x: 74, h: 5, min: 74, max: 80 }, { id: 's2', x: 84, h: 5, min: 84, max: 88 }],
    ropes: [{ x0: 96, x1: 124, len: 5 }],
    relics: [[13, 0, 2], [35, 2, 2], [63, 8], [85, 5, 2.5], [128, 8, 2]],
    foes: [{ id: 'e1', kind: 'snail', x0: 21, x1: 27, h: 0 }, { id: 'e2', kind: 'mouse', x0: 41, x1: 47, h: 1 }, { id: 'e3', kind: 'slime', x0: 134, x1: 142, h: 8 }],
    exit: { x: 146, h: 8 }, start: [[3, 0], [4, 0]],
    signs: [{ x: 5, h: 0, text: 'Ambil\ntanglung' }, { x: 22, h: 0, text: 'Tarik tali:\ntanglung' }, { x: 71, h: 5, text: 'Isi\nlubang' }, { x: 98, h: 5, text: 'Bahu,\nkemudian tali' }],
    zones: [{ x0: 57, x1: 96, hMin: 3, spawn: [59, 5] }, { x0: 0, x1: 16.5, spawn: [3, 0] }, { x0: 16.5, x1: 36.5, spawn: [19, 0] }, { x0: 36.5, x1: 57, spawn: [39, 1] },
      { x0: 104, x1: 150, hMin: 7, spawn: [105, 8] }, { x0: 96, x1: 104, spawn: [97, 5] }] },

  p6: { id: 'p6', n: 6, name: 'Puncak Ekspedisi', learn: 'Semua sekali', line: 'Kotak gergasi hanya bergerak bila ditolak berdua. Lepas itu, semua yang kamu sudah belajar.', outro: 'Cacing Gergasi lari ke dalam salji, dan kamu berdua sampai ke puncak Pulau Kembar. Ekspedisi berjaya!', set: 'snow', w: 124, target: 540,
    acts: [{ x: 0, name: 'Kotak gergasi' }, { x: 30, name: 'Jungkat-jungkit' }, { x: 57, name: 'Spring & kunci' }, { x: 101, name: 'Puncak' }],
    ground: [[0, 30, 0], [30, 48, 4], [48, 49, 5], [49, 50, 6], [50, 52, 7], [52, 57, 4], [57, 70, 9], [80, 90, 9], [90, 124, 12]],
    crate: { x: 10, min: 2, max: 28, h: 0 },
    ledges: [[19, 4, 3], [41, 7, 2], [60, 13, 3]],
    anchors: [{ id: 'r1', x: 31, h: 4, ladder: { x: 30, top: 4, bottom: 0 } }, { id: 'r2', x: 58, h: 9, ladder: { x: 57, top: 9, bottom: 4 } }],
    plates: [{ id: 'a1', x: 37, h: 4 }, { id: 'a2', x: 43, h: 4 }],
    gates: [{ id: 'g1', x: 40, h: 4, rows: 3, any: ['a1', 'a2'] }, { id: 'g3', x: 100, h: 12, rows: 3, key: 'k1' }, { id: 'g2', x: 117, h: 12, rows: 3, group: 'k1' }],
    seesaws: [{ id: 's1', x: 52, h: 4, tilt: 1 }],
    springs: [{ x: 64, h: 9 }],
    movers: [{ id: 'm1', x: 70, h: 9, n: 2, to: [78, 9], ms: 2800 }],
    crumbles: [[84, 10, 1], [86, 11, 1], [88, 12, 1]],
    keys: [{ id: 'k1', x: 61, h: 13, lock: 'g3', color: 'red' }],
    levers: [{ id: 'l1', x: 108, h: 12 }, { id: 'l2', x: 114, h: 12 }],
    groups: [{ id: 'k1', levers: ['l1', 'l2'], window: 1300, gate: 'g2' }],
    relics: [[20, 4], [41.5, 7], [54.75, 4, 6.5], [74, 9, 2.6], [95, 12, 1.6]],
    foes: [{ id: 'e1', kind: 'slime', x0: 44, x1: 48, h: 4 }, { id: 'e2', kind: 'mouse', x0: 92, x1: 99, h: 12 }],
    boss: { x: 111, h: 12, group: 'k1' },
    exit: { x: 121, h: 12, flag: true }, start: [[3, 0], [4, 0]],
    signs: [{ x: 7, h: 0, text: 'Tolak\nberdua' }, { x: 66, h: 9, text: 'Kunci\ndi atas!' }, { x: 104.5, h: 12, text: 'Serentak!' }],
    zones: [{ x0: 101, x1: 124, hMin: 11, spawn: [102, 12] }, { x0: 80, x1: 101, hMin: 8, spawn: [81, 9] }, { x0: 57, x1: 80, hMin: 8, spawn: [59, 9] }, { x0: 30, x1: 57, hMin: 3.5, spawn: [32, 4] }, { x0: 0, x1: 30, spawn: [3, 0] }] },
};

// Cabaran Harian: Lombong again, but every station open and the questions of the day (the same for everyone, server seed
// from the date). One go counts for the streak; there is no "Main lagi" (the answers would be known).
LEVELS.hx = { ...LEVELS.m2, id: 'hx', name: 'Cabaran Harian', learn: 'Cabaran harian', daily: true, need: 6, target: 480,
  line: 'Soalan hari ini sama untuk semua pemain. Selesaikan keenam-enam stesen secepat mungkin!',
  outro: 'Cabaran hari ini selesai. Jumpa esok untuk soalan baharu!',
  signs: LEVELS.m2.signs.map((s) => (s.text === 'Lombong' ? { ...s, text: 'Cabaran\nharian' } : s)) };
