// Dunia 3 "Kanopi": eight short levels on grass, up in the treetops (owner plan, Dec 2026: 5 worlds × 8 levels, one at a time).
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// Same format as Dunia 1 and 2 (world/levels/dunia1.js). Ground type and skill come from the zone table (ZONE_SPEC[2]).
// Skill: NUM.HCF.LCM, worked differently from Dunia 2 (which cuts logs):
//  stones (L2, L4, L6, L8): a row of numbered stones over a river; a stone holds if its number is a common multiple (or a common factor)
//    of the two numbers on the sign, else it sinks. Wrong stones are never more than one in a row, so the right ones are a jump apart.
//  kstk (L5, L7, L8): the swinging platforms of Dunia 2 with new periods (FSTB of both at least 2, GSTK at most 24 s)
//  ladder (L1, L7): a ladder up to a high ledge with a gem (a side route, never the only way on)
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 2, name: 'Kanopi', set: 'grass', skill: 'NUM.HCF.LCM', color: '#2f9e6f' };

// Things, as Dunia 1 and 2, and:
//  stones: on a 'river' gap as wide as the row (one tile per stone); rule { kind: 'cm' | 'cf', a, b }; nums left to right; banks as high
//  ladder: at dx on a ground part, up to a 3-tile ledge at height h (tiles) just right of it
//  tualang: the giant tualang tree, Dunia 3's landmark (runtime/scenes/tualang.js); 6 tiles wide from dx, two fungus steps up to
//    its lookout 3.75 tiles up
export const LEVELS = [
  { n: 1, name: 'Naik ke kanopi', hint: 'Panjat tangga ke pelantar tinggi.',
    row: [['s', 1, 16, 'start'], ['dry', 2, 'd1'], ['s', 2, 8, 'mid'], ['s', 2, 6, 'q'], ['dry', 2, 'd2'], ['s', 2, 6, 'end']],
    things: [{ k: 'ladder', at: 'start', dx: 192, h: 4 }, { k: 'gem', at: 'start', dx: 320, dy: 252 },
      { k: 'tualang', at: 'start', dx: 512 }, { k: 'gem', at: 'start', dx: 704, dy: 290 }, { k: 'arc', at: 'd1' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Batu gandaan', hint: 'Pijak gandaan sepunya 2 dan 3 sahaja.',
    row: [['s', 1, 6, 'start'], ['s', 1, 4, 'bank'], ['river', 4, 'rv'], ['s', 1, 5, 'f'], ['dry', 2, 'd1'], ['s', 1, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'cm', a: 2, b: 3 }, nums: [4, 6, 9, 12] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'gem', at: 'f', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Kumbang kanopi', hint: 'Pelantar tinggi, kumbang dan penembak.',
    row: [['s', 1, 5, 'start'], ['river', 3, 'r1'], ['s', 1, 6, 'f1'], ['s', 2, 7, 'c'], ['river', 4, 'r2'], ['s', 2, 8, 'q'], ['s', 2, 6, 'end']],
    things: [{ k: 'ledge', at: 'r1', dx: 32, h: 2, n: 2 }, { k: 'gem', at: 'r1', dx: 96, dy: 110 }, { k: 'gem', at: 'f1', dx: 64, dy: 60 },
      { k: 'stalker', at: 'f1', dx: 120, dx2: 330 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'ledge', at: 'r2', dx: 64, h: 3, n: 2 },
      { k: 'gem', at: 'r2', dx: 128, dy: 120 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 4, name: 'Batu faktor', hint: 'Pijak faktor sepunya 12 dan 18.',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 6, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 6, 'f'], ['dry', 2, 'd2'], ['s', 2, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'stones', at: 'rv', rule: { kind: 'cf', a: 12, b: 18 }, nums: [2, 4, 3, 9, 6] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'f', dx: 120, dx2: 330 }, { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 5, name: 'Platform kanopi', hint: 'A setiap 4 s, B setiap 8 s. Bila serentak?',
    row: [['s', 1, 5, 'start'], ['s', 2, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 5, 'cpp'], ['s', 3, 7, 'q'], ['dry', 2, 'd1'], ['s', 3, 6, 'end']],
    things: [{ k: 'kstk', at: 'ch', a: 4, b: 8, max: 24 }, { k: 'gem', at: 'ch', dx: 104, dy: 150 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'cpp', dx: 130, dx2: 300 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 288 }] },
  { n: 6, name: 'Batu dalam sungai', hint: 'Gandaan sepunya 4 dan 6. Awas penembak!',
    row: [['s', 1, 5, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 5, 'f'], ['s', 2, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'cm', a: 4, b: 6 }, nums: [8, 12, 16, 24, 30] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 280 },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 7, name: 'Kanopi tinggi', hint: 'Tangga, pegas dan platform 6 s dan 8 s.',
    row: [['s', 1, 7, 'start'], ['s', 3, 6, 'hi'], ['dry', 2, 'd1'], ['s', 3, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 3, 4, 'cpp'], ['s', 3, 6, 'f'], ['dry', 2, 'd2'], ['s', 3, 7, 'q'], ['s', 3, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'ladder', at: 'hi', dx: 64, h: 6 }, { k: 'gem', at: 'hi', dx: 192, dy: 252 }, { k: 'arc', at: 'd1' },
      { k: 'kstk', at: 'ch', a: 6, b: 8, max: 24 }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'f', dx: 100, dx2: 330 },
      { k: 'arc', at: 'd2' }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Kanopi', hint: 'Batu, platform dan soalan. Semua sekali!',
    row: [['s', 1, 5, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cp1'], ['s', 2, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 4, 'cp2'], ['s', 3, 7, 'q'], ['dry', 2, 'd1'], ['s', 3, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'cf', a: 16, b: 24 }, nums: [2, 3, 4, 6, 8] }, { k: 'gem', at: 'rv', dx: 224, dy: 110 },
      { k: 'cp', at: 'cp1', dx: 64 }, { k: 'kstk', at: 'ch', a: 4, b: 6, max: 24 }, { k: 'cp', at: 'cp2', dx: 64 }, { k: 'qgate', at: 'q', dx: 128 },
      { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
