// Dunia 2 "Gaung Kayu": eight short levels on dirt (owner decision, Dec 2026: 5 worlds × 8 levels, one world at a time).
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// Same format as Dunia 1 (world/levels/dunia1.js): a row of ground and gaps, plus things placed on its parts.
// Every level is on one ground type (dirt) with only that ground's props (PROPS.dirt).
// Skill: NUM.HCF.LCM (factors and multiples). Questions come from that pack; two machines work the idea in the world:
//  saw (L2, L4, L6, L8): two logs cut into planks all of one length with nothing left over; the longest plank is their FSTB
//  kstk (L5, L7, L8): platforms A and B drop every a and b seconds; both are down together only at a common multiple (GSTK first).
//    Each pair has an FSTB of 2 or more, so with 2 s down the platforms are never both down except at a common multiple.
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 1, name: 'Gaung Kayu', set: 'dirt', skill: 'NUM.HCF.LCM', color: '#e07a45' };

// Things, as Dunia 1, and:
//  saw: on a 'river' gap; logs [a, b] in metres, the lever goes 1..max; the logs, the lever and the Potong switch stand on the part
//    before it (at least 6 tiles), and the bridge is built at that part's height (the far bank is as high)
//  kstk: on a 'chasm' gap of 6 tiles; periods a and b in seconds, the clock lever goes 1..max; the lever and the countdown board
//    stand on the part before it (at least 6 tiles), both banks as high
//  crate: a plank crate on the ground at dx: with it a step of two tiles is two ordinary jumps
//  kilang: the village sawmill, Dunia 2's landmark (runtime/scenes/kilang.js); about 10 tiles wide from dx, its log pile and plank stack
//    are platforms to stand on
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js): 'bos' on the last ground (17 tiles), its exit locked until
// the boss is beaten.
export const LEVELS = [
  { n: 1, name: 'Masuk gaung', hint: 'Tanah merah. Lompat, panjat peti.',
    row: [['s', 1, 15, 'start'], ['dry', 2, 'd1'], ['s', 1, 5, 'cr'], ['s', 3, 11, 'q'], ['dry', 2, 'd2'], ['s', 3, 6, 'end']],
    things: [{ k: 'kilang', at: 'start', dx: 192 }, { k: 'gem', at: 'start', dx: 282, dy: 130 }, { k: 'arc', at: 'd1' }, { k: 'crate', at: 'cr', dx: 256 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd2' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Jambatan papan', hint: 'Potong kayu 12 m dan 18 m sama panjang.',
    row: [['s', 1, 4, 'start'], ['s', 2, 7, 'logs'], ['river', 5, 'rv'], ['s', 2, 5, 'f'], ['dry', 2, 'd1'], ['s', 2, 6, 'end']],
    things: [{ k: 'saw', at: 'rv', logs: [12, 18], max: 9 }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'gem', at: 'f', dx: 128, dy: 60 },
      { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Kumbang kayu', hint: 'Pelantar di atas sungai dan dua kumbang.',
    row: [['s', 1, 5, 'start'], ['river', 3, 'r1'], ['s', 1, 6, 'f1'], ['s', 2, 6, 'f2'], ['river', 4, 'r2'], ['s', 2, 11, 'q'], ['s', 2, 6, 'end']],
    things: [{ k: 'ledge', at: 'r1', dx: 32, h: 2, n: 2 }, { k: 'gem', at: 'r1', dx: 96, dy: 110 }, { k: 'stalker', at: 'f1', dx: 120, dx2: 330 },
      { k: 'gem', at: 'f2', dx: 64, dy: 60 }, { k: 'stalker', at: 'f2', dx: 120, dx2: 340 }, { k: 'ledge', at: 'r2', dx: 64, h: 3, n: 2 },
      { k: 'gem', at: 'r2', dx: 128, dy: 120 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'tspike', at: 'end', dx: 128 },
      { k: 'gem', at: 'end', dx: 256, dy: 60 }, { k: 'exit', at: 'end', dx: 320 }] },
  { n: 4, name: 'Papan sama panjang', hint: 'Kayu 8 m dan 20 m. Papan paling panjang?',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 7, 'logs'], ['river', 4, 'rv'], ['s', 1, 4, 'bank'], ['s', 2, 6, 'f'], ['dry', 2, 'd2'], ['s', 2, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'saw', at: 'rv', logs: [8, 20], max: 10 }, { k: 'gem', at: 'rv', dx: 128, dy: 110 },
      { k: 'stalker', at: 'f', dx: 120, dx2: 330 }, { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 5, name: 'Platform berayun', hint: 'A turun setiap 4 s, B setiap 6 s. Bila serentak?',
    row: [['s', 1, 5, 'start'], ['s', 2, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 5, 'cpp'], ['s', 3, 11, 'q'], ['dry', 2, 'd1'], ['s', 3, 6, 'end']],
    things: [{ k: 'kstk', at: 'ch', a: 4, b: 6, max: 24 }, { k: 'gem', at: 'ch', dx: 104, dy: 150 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 6, name: 'Dua jambatan', hint: 'Kayu 16 m dan 24 m, kemudian penembak.',
    row: [['s', 1, 5, 'start'], ['s', 1, 7, 'logs'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 5, 'f'], ['s', 2, 6, 'end']],
    things: [{ k: 'saw', at: 'rv', logs: [16, 24], max: 12 }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 280 },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 7, name: 'Gaung dalam', hint: 'Pegas, kumbang dan platform 6 s dan 9 s.',
    row: [['s', 1, 7, 'start'], ['s', 3, 4, 'hi'], ['dry', 2, 'd1'], ['s', 3, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 3, 4, 'cpp'], ['s', 3, 6, 'f'], ['dry', 2, 'd2'], ['s', 3, 11, 'q'], ['s', 3, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'hi', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'kstk', at: 'ch', a: 6, b: 9, max: 24 }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'f', dx: 100, dx2: 330 },
      { k: 'arc', at: 'd2' }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Gaung Kayu', hint: 'Kayu, platform dan soalan. Semua sekali!',
    row: [['s', 1, 5, 'start'], ['s', 2, 7, 'logs'], ['river', 5, 'rv'], ['s', 2, 4, 'cp1'], ['s', 2, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 4, 'cp2'], ['s', 3, 11, 'q'], ['dry', 2, 'd1'], ['s', 3, 6, 'end'], ['s', 3, 17, 'bos']],
    things: [{ k: 'saw', at: 'rv', logs: [15, 25], max: 12 }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'cp', at: 'cp1', dx: 64 },
      { k: 'kstk', at: 'ch', a: 4, b: 10, max: 24 }, { k: 'cp', at: 'cp2', dx: 64 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd1' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
