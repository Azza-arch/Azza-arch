// "Ekspedisi Berdua" on Pulau Kembar: the co-op world (COOP-PLAN.md). Pure data, no Phaser: the game page draws it
// (src/coop/pulau-scene.js) and the co-op server checks movement and runs the rules from the same data
// (workers/denai-coop/src/pulau.js through ./world.js), so the two can never disagree.
//
// Units: x in tiles from the left edge (1 tile = 64 px); heights h in tiles above the base ground (h = 0 is the beach).
// One new way of working together per level, and every obstacle needs two players (COOP-PLAN.md §3):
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
//  signs {x, h, text}
//  outro                       the story line of the level's ending (Tahap 6: the expedition's finale)

export const HUB = 'pulau';
export const LEVEL_IDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

export const LEVELS = {
  // The island: one door per level. A door opens when the team has finished the level before it.
  pulau: { id: 'pulau', n: 0, name: 'Pulau Kembar', set: 'sand', w: 36,
    ground: [[0, 36, 0]], start: [[3, 0], [4, 0]],
    doors: LEVEL_IDS.map((id, i) => ({ id, n: i + 1, x: 8 + i * 4, h: 0 })),
    signs: [{ x: 1, h: 0, text: 'Pulau\nKembar' }],
    zones: [{ x0: 0, x1: 36, spawn: [3, 0] }] },

  p1: { id: 'p1', n: 1, name: 'Pintu Kembar', learn: 'Butang & pintu', line: 'Berdiri atas butang: pintu untuk rakan terbuka.', outro: 'Pintu-pintu kembar terbuka. Jalan ke menara kini jelas!', set: 'sand', w: 80, target: 150,
    ground: [[0, 14, 0], [16, 38, 0], [38, 49, 1], [49, 50, 2], [50, 52, 3], [52, 80, 1]],
    plates: [{ id: 'p0', x: 5, h: 0 }, { id: 'p0i', x: 0, h: 0 }, { id: 'c2', x: 79, h: 1 }, { id: 'a1', x: 24, h: 0 }, { id: 'a2', x: 32, h: 0 }, { id: 'b1', x: 44, h: 1 }, { id: 'b2', x: 51, h: 3 }, { id: 'c1', x: 66, h: 1 }],
    gates: [{ id: 'g0', x: 3, h: 0, rows: 3, any: ['p0', 'p0i'] }, { id: 'g1', x: 28, h: 0, rows: 3, any: ['a1', 'a2'] },
      { id: 'g2', x: 56, h: 1, rows: 4, all: ['b1', 'b2'], latch: true }, { id: 'g3', x: 76, h: 1, rows: 3, any: ['c1', 'c2'] }],
    relics: [[14.5, 0, 2.2], [1, 0], [78, 1]],
    exit: { x: 70, h: 1 }, start: [[7, 0], [8, 0]],
    signs: [{ x: 6, h: 0, text: 'Butang' }, { x: 22, h: 0, text: 'Tahan untuk\nrakan' }, { x: 42, h: 1, text: 'Serentak!' }, { x: 68, h: 1, text: 'Keluar\nberdua' }],
    zones: [{ x0: 0, x1: 28, spawn: [7, 0] }, { x0: 28, x1: 56, spawn: [34, 0] }, { x0: 56, x1: 80, spawn: [58, 1] }] },

  p2: { id: 'p2', n: 2, name: 'Menara Bahu', learn: 'Naik atas bahu', line: 'Seorang berdiri, seorang lompat ke atas kepalanya, kemudian lompat lagi.', outro: 'Dari atas menara, kamu nampak jungkat-jungkit di pantai seberang.', set: 'grass', w: 90, target: 180,
    ground: [[0, 12, 0], [12, 22, 3], [24, 30, 3], [30, 32, 2], [32, 34, 1], [34, 38, 0], [38, 39, 3], [39, 44, 0], [44, 58, 3], [62, 74, 3], [74, 76, 2], [76, 78, 1], [78, 90, 1]],
    ledges: [[6, 3, 1], [55, 6, 2], [81, 4, 1]],
    anchors: [{ id: 'r1', x: 13, h: 3, ladder: { x: 12, top: 3, bottom: 0 } }, { id: 'r2', x: 45, h: 3, ladder: { x: 44, top: 3, bottom: 0 } }, { id: 'r3', x: 56, h: 6, bridge: 'j1' }],
    bridges: [{ id: 'j1', x0: 58, x1: 62, h: 3 }],
    relics: [[6, 3], [38, 3], [81, 4]],
    foes: [{ id: 'e1', kind: 'snail', x0: 64, x1: 73, h: 3 }, { id: 'e2', kind: 'slime', x0: 79, x1: 85, h: 1 }],
    exit: { x: 86, h: 1 }, start: [[2, 0], [3, 0]],
    signs: [{ x: 9, h: 0, text: 'Naik\nbahu!' }, { x: 15, h: 3, text: 'Turunkan\ntangga' }, { x: 41, h: 0, text: 'Tukar\ngiliran' }, { x: 51, h: 3, text: 'Ke atas:\njambatan' }],
    zones: [{ x0: 12, x1: 34, hMin: 0.5, spawn: [14, 3] }, { x0: 0, x1: 12, spawn: [3, 0] }, { x0: 34, x1: 44, spawn: [35, 0] }, { x0: 44, x1: 62, hMin: 2, spawn: [46, 3] }, { x0: 62, x1: 90, spawn: [63, 3] }] },

  p3: { id: 'p3', n: 3, name: 'Jungkat-jungkit', learn: 'Jungkat-jungkit', line: 'Seorang berdiri di hujung bawah. Rakan terjun dari tebing ke hujung atas: yang di bawah terpelanting tinggi!', outro: 'Terbang tinggi berdua! Di hadapan ada runtuhan dengan tuas-tuas lama.', set: 'sand', w: 84, target: 210,
    ground: [[0, 11, 0], [11, 12, 1], [12, 13, 2], [13, 15, 3], [15, 22, 0], [44, 52, 5], [52, 53, 4], [53, 54, 3], [54, 55, 2], [55, 56, 1], [56, 62, 0], [62, 63, 1], [63, 64, 2], [64, 66, 3], [66, 71, 0], [71, 79, 5], [79, 80, 8], [80, 84, 5]],
    seesaws: [{ id: 's1', x: 15, h: 0, tilt: 1 }, { id: 's2', x: 66, h: 0, tilt: 1 }],
    ledges: [[20, 5, 10], [32, 5, 6], [40, 5, 4], [36, 8, 1]],
    anchors: [{ id: 'r1', x: 21, h: 5, ladder: { x: 20, top: 4.875, bottom: 0 } }, { id: 'r2', x: 72, h: 5, ladder: { x: 71, top: 5, bottom: 0 } }],
    relics: [[17.75, 0, 7], [36, 8], [79, 8]],
    foes: [{ id: 'e1', kind: 'ladybug', x0: 23, x1: 30, h: 5, ledge: true }, { id: 'e2', kind: 'mouse', x0: 44, x1: 52, h: 5 }],
    exit: { x: 76, h: 5 }, start: [[4, 0], [5, 0]],
    signs: [{ x: 8, h: 0, text: 'Terjun\nke atas' }, { x: 58, h: 0, text: 'Tukar\ngiliran' }],
    zones: [{ x0: 19, x1: 52, hMin: 4, spawn: [21, 5] }, { x0: 0, x1: 22, spawn: [5, 0] }, { x0: 52, x1: 71, spawn: [57, 0] }, { x0: 71, x1: 84, hMin: 4, spawn: [72, 5] }] },

  p4: { id: 'p4', n: 4, name: 'Tuas Serentak', learn: 'Tuas serentak', line: 'Dua tuas mesti ditarik pada masa yang sama. Kira bersama: 3, 2, 1, tarik!', outro: 'Jambatan batu tersusun semula. Sebuah gua gelap menanti…', set: 'stone', w: 76, target: 180,
    ground: [[0, 14, 0], [14, 15, 1], [15, 20, 2], [20, 22, 0], [28, 48, 0], [48, 49, 1], [49, 50, 2], [50, 52, 3], [52, 56, 0], [64, 76, 0]],
    ledges: [[36, 3, 1], [60, 3, 1]],
    levers: [{ id: 'l1', x: 11, h: 0 }, { id: 'l2', x: 18, h: 2 }, { id: 'l3', x: 29, h: 0 }, { id: 'l4', x: 36, h: 0 }, { id: 'l5', x: 45, h: 0 }, { id: 'l6', x: 51, h: 3 }],
    groups: [{ id: 'k1', levers: ['l1', 'l2'], window: 1400, bridge: 'j1' }, { id: 'k2', levers: ['l3', 'l4'], window: 1500, gate: 'g1', openMs: 7000 },
      { id: 'k3', levers: ['l5', 'l6'], window: 1200, bridge: 'j2' }],
    plates: [{ id: 'b1', x: 41, h: 0 }],
    gates: [{ id: 'g1', x: 38, h: 0, rows: 4, group: 'k2', any: ['b1'] }],
    bridges: [{ id: 'j1', x0: 22, x1: 28, h: 0 }, { id: 'j2', x0: 56, x1: 64, h: 0 }],
    relics: [[25, 0, 1.6], [36, 3], [60, 3]],
    foes: [{ id: 'e1', kind: 'slime', x0: 65, x1: 71, h: 0 }],
    exit: { x: 72, h: 0 }, start: [[3, 0], [4, 0]],
    signs: [{ x: 8, h: 0, text: '3, 2, 1\ntarik!' }, { x: 27.5, h: 0, text: 'Cepat\nlalu!' }],
    zones: [{ x0: 0, x1: 22, spawn: [4, 0] }, { x0: 22, x1: 38, spawn: [29, 0] }, { x0: 38, x1: 56, spawn: [40, 0] }, { x0: 56, x1: 76, spawn: [65, 0] }] },

  p5: { id: 'p5', n: 5, name: 'Gua Gelap', learn: 'Tanglung', line: 'Kristal biru hanya muncul dalam cahaya tanglung. Pembawa tanglung tidak boleh melompat: terangi jalan untuk rakan.', outro: 'Cahaya tanglung membawa kamu keluar dari gua. Puncak pulau sudah kelihatan!', set: 'stone', w: 70, dark: true, target: 240,
    ground: [[0, 10, 0], [17, 30, 0], [37, 50, 1], [57, 70, 5]],
    crystals: [[11, 0], [13, 0], [15, 0], [31, 0], [33, 1], [35, 2], [51, 2], [53, 3], [55, 4]],
    posts: [{ id: 'pa', x: 8, h: 0 }, { id: 'pb', x: 18, h: 0 }, { id: 'pc', x: 28, h: 0 }, { id: 'pd', x: 38, h: 1 }, { id: 'pe', x: 48, h: 1 }, { id: 'pf', x: 58, h: 5 }],
    lantern: 'pa',
    winches: [{ id: 'wb', x: 20, h: 0, from: 'pa', to: 'pb' }, { id: 'wd', x: 40, h: 1, from: 'pc', to: 'pd' }, { id: 'wf', x: 60, h: 5, from: 'pe', to: 'pf' }],
    ledges: [[63, 8, 1]],
    relics: [[13, 0, 2], [35, 2, 2], [63, 8]],
    foes: [{ id: 'e1', kind: 'snail', x0: 21, x1: 27, h: 0 }, { id: 'e2', kind: 'mouse', x0: 41, x1: 47, h: 1 }],
    exit: { x: 67, h: 5 }, start: [[3, 0], [4, 0]],
    signs: [{ x: 5, h: 0, text: 'Ambil\ntanglung' }, { x: 22, h: 0, text: 'Tarik tali:\ntanglung' }],
    zones: [{ x0: 57, x1: 70, hMin: 4, spawn: [59, 5] }, { x0: 0, x1: 16.5, spawn: [3, 0] }, { x0: 16.5, x1: 36.5, spawn: [19, 0] }, { x0: 36.5, x1: 57, spawn: [39, 1] }] },

  p6: { id: 'p6', n: 6, name: 'Puncak Ekspedisi', learn: 'Semua sekali', line: 'Kotak gergasi hanya bergerak bila kamu berdua menolaknya. Kemudian: butang, jungkat-jungkit dan tuas. Pacak bendera bersama!', outro: 'Cacing Gergasi lari ke dalam salji, dan kamu berdua sampai ke puncak Pulau Kembar. Ekspedisi berjaya!', set: 'snow', w: 72, target: 300,
    ground: [[0, 30, 0], [30, 49, 4], [49, 50, 5], [50, 51, 6], [51, 52, 7], [52, 57, 4], [57, 72, 9]],
    crate: { x: 10, min: 2, max: 28, h: 0 },
    ledges: [[20, 4, 1], [41, 7, 1]],
    anchors: [{ id: 'r1', x: 31, h: 4, ladder: { x: 30, top: 4, bottom: 0 } }, { id: 'r2', x: 58, h: 9, ladder: { x: 57, top: 9, bottom: 4 } }],
    plates: [{ id: 'a1', x: 37, h: 4 }, { id: 'a2', x: 43, h: 4 }],
    gates: [{ id: 'g1', x: 40, h: 4, rows: 3, any: ['a1', 'a2'] }, { id: 'g2', x: 68, h: 9, rows: 3, group: 'k1' }],
    seesaws: [{ id: 's1', x: 52, h: 4, tilt: 1 }],
    levers: [{ id: 'l1', x: 60, h: 9 }, { id: 'l2', x: 66, h: 9 }],
    groups: [{ id: 'k1', levers: ['l1', 'l2'], window: 1300, gate: 'g2' }],
    relics: [[20, 4], [41, 7], [54.75, 4, 6.5]],
    foes: [{ id: 'e1', kind: 'slime', x0: 44, x1: 49, h: 4 }],
    boss: { x: 63, h: 9, group: 'k1' },
    exit: { x: 70, h: 9, flag: true }, start: [[3, 0], [4, 0]],
    signs: [{ x: 7, h: 0, text: 'Tolak\nberdua' }, { x: 62.5, h: 9, text: 'Serentak!' }],
    zones: [{ x0: 57, x1: 72, hMin: 8, spawn: [59, 9] }, { x0: 30, x1: 57, hMin: 3.5, spawn: [32, 4] }, { x0: 0, x1: 30, spawn: [3, 0] }] },
};
