// Dunia 4 "Pasar Lama": eight short levels on sand (owner plan, Dec 2026: 5 worlds × 8 levels, one at a time).
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// Same format as the other worlds (world/levels/dunia1.js). Ground type and skill come from the zone table (ZONE_SPEC[3]).
// Skill: RAT.RATIO (ratio, rate and proportion), worked in the world:
//  scale (L2, L6, L8): a map sign gives the gap on the map and the scale; the lever takes planks of a given length; Bina builds.
//    Too few planks fall onto the spikes, too many leave waste. As Zone 4 of the long map, with each level's own numbers.
//  trade (L4, L7, L8): a toll gate wants some gold coins; the coin stall changes silver for gold at a rate (p silver = q gold); the
//    lever counts the silver to pay and Tukar pays it. Only the exact amount (an equivalent ratio) pays the toll and opens the gate.
//    (It replaced a dye-and-water fountain, Dec 2026: the owner found the fountain did not read as one.)
//  stones (L3, L8): number stones (Dunia 3) carrying ratios; only the ones equivalent to the sign's ratio hold.
//  stones (L5, KP2027 Pengendalian data): pie-chart stones 'k>ang'; only k pupils of n drawn as k/n × 360° hold. Level 7's
//    question gate asks a data-handling question (level skill DAT.HANDLE).
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 3, name: 'Pasar Lama', set: 'sand', skill: 'RAT.RATIO', color: '#d9a441' };

// Things, as the other worlds, and:
//  scale: on a 'dry' gap as wide as the plank count it needs (cm × m per cm ÷ plank m = tiles); the signs, lever and Bina switch
//    stand on the part before it (at least 8 tiles); both banks as high
//  trade: on a ground part of at least 10 tiles: rate sign, silver lever, the coin stall and its Tukar switch, the toll sign, the gate at the end
//  stones with rule { kind: 'eq', a, b } and nums like '4:6'
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js): 'bos' on the last ground (17 tiles), its exit locked until
// the boss is beaten.
export const LEVELS = [
  { n: 1, name: 'Pintu pasar', hint: 'Pasir panas. Lompat, pegas dan soalan.',
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 7, 'sp'], ['s', 3, 11, 'q'], ['dry', 2, 'd2'], ['s', 3, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'spring', at: 'sp', dx: 352 }, { k: 'stalker', at: 'sp', dx: 64, dx2: 260 }, { k: 'qgate', at: 'q', dx: 160 },
      { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Peta skala', hint: 'Skala 1 cm : 3 m. Berapa papan?',
    row: [['s', 1, 4, 'start'], ['s', 2, 8, 'map'], ['dry', 3, 'gap'], ['s', 2, 5, 'f'], ['dry', 2, 'd1'], ['s', 2, 6, 'end']],
    things: [{ k: 'scale', at: 'gap', mapCm: 1, mPerCm: 3, plankM: 1, max: 9 }, { k: 'gem', at: 'gap', dx: 96, dy: 110 }, { k: 'gem', at: 'f', dx: 128, dy: 60 },
      { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Batu setara', hint: 'Pijak nisbah yang setara 2 : 3.',
    row: [['s', 1, 6, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 5, 'f'], ['dry', 2, 'd1'], ['s', 1, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'eq', a: 2, b: 3 }, nums: ['3:4', '4:6', '6:8', '6:9', '8:12'] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'stalker', at: 'f', dx: 80, dx2: 260 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 4, name: 'Kedai tukar', hint: '3 perak = 1 emas. Tol perlu 4 emas.',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 10, 'ft'], ['s', 1, 4, 'out'], ['dry', 2, 'd2'], ['s', 1, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'trade', at: 'ft', rate: [3, 1], want: 4, max: 20 }, { k: 'gem', at: 'out', dx: 128, dy: 60 },
      { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 5, name: 'Batu carta pai', hint: 'Carta pai 40 murid. Awas penembak!',
    row: [['s', 1, 5, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'pai', n: 40 }, nums: ['10>90', '8>70', '20>180', '4>36', '15>120'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 6, name: 'Jambatan skala', hint: 'Skala 1 cm : 4 m. Papan 2 m.',
    row: [['s', 1, 5, 'start'], ['s', 1, 8, 'map'], ['dry', 4, 'gap'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 5, 'f'], ['s', 2, 6, 'end']],
    things: [{ k: 'scale', at: 'gap', mapCm: 2, mPerCm: 4, plankM: 2, max: 9 }, { k: 'gem', at: 'gap', dx: 128, dy: 110 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 280 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 7, name: 'Tol pasar', hint: '5 perak = 2 emas. Tol perlu 6 emas.', skill: 'DAT.HANDLE',
    row: [['s', 1, 7, 'start'], ['s', 3, 4, 'hi'], ['dry', 2, 'd1'], ['s', 3, 4, 'cpp'], ['s', 3, 10, 'ft'], ['s', 3, 4, 'out'], ['dry', 2, 'd2'], ['s', 3, 11, 'q'], ['s', 3, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'hi', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'trade', at: 'ft', rate: [5, 2], want: 6, max: 20 }, { k: 'stalker', at: 'out', dx: 40, dx2: 220 }, { k: 'arc', at: 'd2' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Pasar Lama', hint: 'Skala, batu dan tukar syiling. Semua sekali!',
    row: [['s', 1, 4, 'start'], ['s', 2, 8, 'map'], ['dry', 5, 'gap'], ['s', 2, 4, 'cp1'], ['river', 4, 'rv'], ['s', 2, 4, 'cp2'], ['s', 2, 10, 'ft'], ['s', 2, 11, 'q'], ['dry', 2, 'd1'], ['s', 2, 6, 'end'], ['s', 2, 17, 'bos']],
    things: [{ k: 'scale', at: 'gap', mapCm: 5, mPerCm: 2, plankM: 2, max: 9 }, { k: 'gem', at: 'gap', dx: 160, dy: 110 }, { k: 'cp', at: 'cp1', dx: 64 },
      { k: 'stones', at: 'rv', rule: { kind: 'eq', a: 1, b: 4 }, nums: ['4:1', '2:8', '3:9', '3:12'] }, { k: 'cp', at: 'cp2', dx: 64 },
      { k: 'trade', at: 'ft', rate: [4, 3], want: 6, max: 20 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd1' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
