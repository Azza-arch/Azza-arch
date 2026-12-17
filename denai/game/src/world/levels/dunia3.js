// Dunia 3 "Kanopi": eight long levels on stone, up in the treetops (owner plan, Dec 2026: 5 worlds × 8 levels, one at a time).
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// Same format as Dunia 1 and 2 (world/levels/dunia1.js). Ground type and skill come from the zone table (ZONE_SPEC[2]).
// Skill: NUM.HCF.LCM, worked differently from Dunia 2 (which cuts logs):
//  stones (L2, L4, L6, L8): a row of numbered stones over a river; a stone holds if its number is a common multiple (or a common factor)
//    of the two numbers on the sign, else it sinks. Wrong stones are never more than one in a row, so the right ones are a jump apart.
//  kstk (L5, L7, L8): the swinging platforms of Dunia 2 with new periods (FSTB of both at least 2, GSTK at most 24 s)
//  ladder (L1, L7): a ladder up to a high ledge with a gem (a side route, never the only way on)
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 2, name: 'Kanopi', set: 'stone', skill: 'NUM.HCF.LCM', acts: ['stone', 'grass', 'dirt', 'stone'], color: '#2f9e6f' };

// Things, as Dunia 1 and 2, and:
//  stones: on a 'river' gap as wide as the row (one tile per stone); rule { kind: 'cm' | 'cf', a, b }; nums left to right; banks as high
//  ladder: at dx on a ground part, up to a 3-tile ledge at height h (tiles) just right of it
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js): 'bos' on the last ground (17 tiles), its exit locked until
// the boss is beaten.
// Long levels (owner, Dec 2026), as Dunia 1 and 2: four acts each (kenal, kembang, twist, penutup), snails, slimes and mice to stomp,
// canopy bees, gem blocks, moving platforms over wide gaps, falling weights and a red secret gem on a high ledge (spring or lonjak).
export const LEVELS = [
  { n: 1, name: 'Naik ke kanopi', hint: 'Panjat tangga ke pelantar tinggi.', acts: ['a1', 'q', 'b2'],
    row: [['s', 1, 18, 'start'], ['dry', 2, 'd1'], ['s', 1, 10, 'a1'], ['s', 2, 6, 'a2'], ['dry', 2, 'd2'], ['s', 2, 11, 'q'],
      ['s', 2, 9, 'b1'], ['dry', 5, 'mv'], ['s', 2, 9, 'b2'], ['s', 3, 6, 'b3'], ['dry', 2, 'd3'], ['s', 3, 9, 'end']],
    things: [{ k: 'ladder', at: 'start', dx: 192, h: 4 }, { k: 'gem', at: 'start', dx: 320, dy: 252 }, { k: 'gblock', at: 'start', dx: 576 },
      { k: 'walker', at: 'start', dx: 720, dx2: 1100, kind: 'snail' }, { k: 'arc', at: 'd1' }, { k: 'walker', at: 'a1', dx: 100, dx2: 560, kind: 'slime' },
      { k: 'gblock', at: 'a2', dx: 160 }, { k: 'arc', at: 'd2' }, { k: 'qgate', at: 'q' },
      { k: 'fly', at: 'b1', dx: 60, dx2: 520, dy: 170, kind: 'bee' }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'spring', at: 'b2', dx: 192 }, { k: 'ledge', at: 'b2', dx: 288, h: 5, n: 3 }, { k: 'gem', at: 'b2', dx: 384, dy: 252, secret: true },
      { k: 'walker', at: 'b2', dx: 300, dx2: 540, kind: 'mouse' }, { k: 'gblock', at: 'b3', dx: 160 }, { k: 'arc', at: 'd3' },
      { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'snail' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 2, name: 'Batu gandaan', hint: 'Pijak gandaan sepunya 2 dan 3 sahaja.', acts: ['f', 'g2', 'g4'],
    row: [['s', 1, 8, 'start'], ['dry', 2, 'd0'], ['s', 1, 10, 'a1'], ['s', 1, 6, 'bank'], ['river', 4, 'rv'], ['s', 1, 7, 'f'], ['dry', 2, 'd1'],
      ['s', 1, 9, 'g1'], ['s', 2, 6, 'g2'], ['dry', 6, 'mv'], ['s', 2, 8, 'g3'], ['s', 3, 6, 'g4'], ['dry', 2, 'd2'], ['s', 2, 12, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 320 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 560, kind: 'slime' },
      { k: 'stones', at: 'rv', rule: { kind: 'cm', a: 2, b: 3 }, nums: [4, 6, 9, 12] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'gem', at: 'f', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' }, { k: 'fly', at: 'g1', dx: 40, dx2: 520, dy: 170, kind: 'bee' },
      { k: 'walker', at: 'g2', dx: 40, dx2: 330, kind: 'snail' }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'spring', at: 'g3', dx: 128 }, { k: 'ledge', at: 'g3', dx: 224, h: 5, n: 2 }, { k: 'gem', at: 'g3', dx: 288, dy: 252, secret: true },
      { k: 'gblock', at: 'g4', dx: 192 }, { k: 'arc', at: 'd2' }, { k: 'walker', at: 'end', dx: 60, dx2: 420, kind: 'mouse' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 576 }] },
  { n: 3, name: 'Kumbang kanopi', hint: 'Pelantar tinggi, kumbang dan penembak.', acts: ['c', 'g1', 'g3'],
    row: [['s', 1, 8, 'start'], ['river', 3, 'r1'], ['s', 1, 6, 'f1'], ['s', 2, 7, 'c'], ['river', 4, 'r2'], ['s', 2, 11, 'q'], ['dry', 2, 'd1'],
      ['s', 2, 10, 'g1'], ['s', 3, 6, 'g2'], ['river', 5, 'mv'], ['s', 3, 8, 'g3'], ['s', 3, 7, 'g4'], ['s', 2, 10, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 288 }, { k: 'ledge', at: 'r1', dx: 32, h: 2, n: 2 }, { k: 'gem', at: 'r1', dx: 96, dy: 110 },
      { k: 'gem', at: 'f1', dx: 64, dy: 60 }, { k: 'stalker', at: 'f1', dx: 120, dx2: 330 }, { k: 'caster', at: 'c', dx: 300 },
      { k: 'ledge', at: 'r2', dx: 64, h: 3, n: 2 }, { k: 'gem', at: 'r2', dx: 128, dy: 120 }, { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd1' },
      { k: 'walker', at: 'g1', dx: 60, dx2: 580, kind: 'slime' }, { k: 'fly', at: 'g1', dx: 100, dx2: 580, dy: 180, kind: 'bee' },
      { k: 'gblock', at: 'g2', dx: 192 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'walker', at: 'g3', dx: 60, dx2: 440, kind: 'mouse' },
      { k: 'ledge', at: 'g4', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'g4', dx: 256, h: 9, n: 2 }, { k: 'gem', at: 'g4', dx: 320, dy: 444, secret: true },
      { k: 'walker', at: 'end', dx: 120, dx2: 420, kind: 'snail' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 512 }] },
  { n: 4, name: 'Batu faktor', hint: 'Pijak faktor sepunya 12 dan 18.', acts: ['cpp', 'g1', 'g3'],
    row: [['s', 1, 7, 'start'], ['dry', 2, 'd1'], ['s', 1, 9, 'a1'], ['s', 1, 6, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'f'],
      ['dry', 2, 'd2'], ['s', 2, 9, 'g1'], ['s', 2, 6, 'g2'], ['dry', 6, 'mv'], ['s', 2, 9, 'g3'], ['s', 3, 6, 'g4'], ['dry', 2, 'd3'], ['s', 3, 10, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 256 }, { k: 'arc', at: 'd1' }, { k: 'walker', at: 'a1', dx: 60, dx2: 500, kind: 'snail' },
      { k: 'stones', at: 'rv', rule: { kind: 'cf', a: 12, b: 18 }, nums: [2, 4, 3, 9, 6] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'f', dx: 120, dx2: 330 }, { k: 'arc', at: 'd2' },
      { k: 'fly', at: 'g1', dx: 40, dx2: 520, dy: 170, kind: 'bee' }, { k: 'spring', at: 'g2', dx: 128 }, { k: 'ledge', at: 'g2', dx: 224, h: 5, n: 2 },
      { k: 'gem', at: 'g2', dx: 288, dy: 252, secret: true }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'walker', at: 'g3', dx: 60, dx2: 520, kind: 'mouse' }, { k: 'gblock', at: 'g3', dx: 320 }, { k: 'weight', at: 'g4', dx: 192 }, { k: 'arc', at: 'd3' },
      { k: 'walker', at: 'end', dx: 120, dx2: 420, kind: 'slime' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 512 }] },
  { n: 5, name: 'Platform kanopi', hint: 'A setiap 4 s, B setiap 8 s. Bila serentak?', acts: ['a2', 'q', 'g3'],
    row: [['s', 1, 6, 'start'], ['s', 1, 10, 'a1'], ['dry', 2, 'd0'], ['s', 2, 7, 'a2'], ['s', 2, 6, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 5, 'cpp'],
      ['s', 3, 11, 'q'], ['dry', 2, 'd1'], ['s', 3, 9, 'g1'], ['s', 3, 7, 'g2'], ['dry', 6, 'mv'], ['s', 3, 8, 'g3'], ['s', 3, 8, 'end']],
    things: [{ k: 'walker', at: 'a1', dx: 60, dx2: 560, kind: 'snail' }, { k: 'gblock', at: 'a1', dx: 320 }, { k: 'arc', at: 'd0' },
      { k: 'fly', at: 'a2', dx: 40, dx2: 420, dy: 170, kind: 'bee' }, { k: 'kstk', at: 'ch', a: 4, b: 8, max: 24 }, { k: 'gem', at: 'ch', dx: 104, dy: 150 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'cpp', dx: 130, dx2: 300 }, { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd1' },
      { k: 'walker', at: 'g1', dx: 60, dx2: 520, kind: 'slime' }, { k: 'ledge', at: 'g2', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'g2', dx: 256, h: 9, n: 2 },
      { k: 'gem', at: 'g2', dx: 320, dy: 444, secret: true }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'gblock', at: 'g3', dx: 256 },
      { k: 'walker', at: 'g3', dx: 60, dx2: 460, kind: 'mouse' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 6, name: 'Batu dalam sungai', hint: 'Gandaan sepunya 4 dan 6. Awas penembak!', acts: ['cpp', 'f', 'g3'],
    row: [['s', 1, 6, 'start'], ['s', 1, 10, 'a1'], ['s', 1, 5, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'],
      ['s', 2, 6, 'f'], ['s', 2, 9, 'g1'], ['dry', 7, 'mv'], ['s', 2, 7, 'g2'], ['s', 3, 8, 'g3'], ['dry', 2, 'd2'], ['s', 3, 8, 'g4'], ['s', 2, 9, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 224 }, { k: 'walker', at: 'a1', dx: 60, dx2: 560, kind: 'mouse' },
      { k: 'stones', at: 'rv', rule: { kind: 'cm', a: 4, b: 6 }, nums: [8, 12, 16, 24, 30] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 280 },
      { k: 'fly', at: 'g1', dx: 60, dx2: 520, dy: 170, kind: 'bee' }, { k: 'gblock', at: 'g1', dx: 256 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'ledge', at: 'g2', dx: 64, h: 6, n: 2 }, { k: 'ledge', at: 'g2', dx: 256, h: 8, n: 2 }, { k: 'gem', at: 'g2', dx: 320, dy: 444, secret: true },
      { k: 'walker', at: 'g3', dx: 60, dx2: 440, kind: 'slime' }, { k: 'weight', at: 'g3', dx: 288 }, { k: 'arc', at: 'd2' },
      { k: 'walker', at: 'g4', dx: 60, dx2: 440, kind: 'mouse' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 7, name: 'Kanopi tinggi', hint: 'Tangga, pegas dan platform 6 s dan 8 s.', acts: ['a1', 'g1', 'g3'],
    row: [['s', 1, 8, 'start'], ['s', 3, 6, 'hi'], ['dry', 2, 'd1'], ['s', 3, 10, 'a1'], ['s', 3, 6, 'a2'], ['s', 3, 6, 'clk'], ['chasm', 6, 'ch'],
      ['s', 3, 4, 'cpp'], ['s', 3, 6, 'f'], ['dry', 2, 'd2'], ['s', 3, 9, 'g1'], ['dry', 7, 'mv'], ['s', 3, 7, 'g2'], ['s', 4, 8, 'g3'],
      ['s', 4, 11, 'q'], ['s', 4, 8, 'end']],
    things: [{ k: 'walker', at: 'start', dx: 40, dx2: 300, kind: 'snail' }, { k: 'spring', at: 'start', dx: 384 }, { k: 'ladder', at: 'hi', dx: 64, h: 6 },
      { k: 'gem', at: 'hi', dx: 192, dy: 252 }, { k: 'arc', at: 'd1' }, { k: 'walker', at: 'a1', dx: 60, dx2: 560, kind: 'mouse' },
      { k: 'gblock', at: 'a1', dx: 320 }, { k: 'weight', at: 'a2', dx: 192 }, { k: 'kstk', at: 'ch', a: 6, b: 8, max: 24 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'stalker', at: 'f', dx: 100, dx2: 330 }, { k: 'arc', at: 'd2' }, { k: 'fly', at: 'g1', dx: 40, dx2: 520, dy: 170, kind: 'bee' },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'ledge', at: 'g2', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'g2', dx: 256, h: 9, n: 2 },
      { k: 'gem', at: 'g2', dx: 320, dy: 444, secret: true }, { k: 'walker', at: 'g3', dx: 60, dx2: 440, kind: 'slime' }, { k: 'weight', at: 'g3', dx: 320 },
      { k: 'qgate', at: 'q' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 8, name: 'Cabaran Kanopi', hint: 'Batu, platform dan soalan. Semua sekali!', acts: ['cp1', 'clk', 'end'],
    row: [['s', 1, 6, 'start'], ['s', 1, 10, 'a1'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cp1'], ['s', 1, 9, 'g1'], ['s', 2, 6, 'g2'],
      ['dry', 6, 'mv'], ['s', 2, 7, 'clk'], ['chasm', 6, 'ch'], ['s', 2, 4, 'cp2'], ['s', 3, 11, 'q'], ['dry', 2, 'd1'], ['s', 3, 8, 'end'], ['s', 3, 17, 'bos']],
    things: [{ k: 'gblock', at: 'start', dx: 224 }, { k: 'walker', at: 'a1', dx: 60, dx2: 560, kind: 'slime' },
      { k: 'stones', at: 'rv', rule: { kind: 'cf', a: 16, b: 24 }, nums: [2, 3, 4, 6, 8] }, { k: 'gem', at: 'rv', dx: 224, dy: 110 },
      { k: 'cp', at: 'cp1', dx: 64 }, { k: 'fly', at: 'g1', dx: 40, dx2: 520, dy: 170, kind: 'bee' }, { k: 'walker', at: 'g1', dx: 100, dx2: 520, kind: 'snail' },
      { k: 'spring', at: 'g2', dx: 128 }, { k: 'ledge', at: 'g2', dx: 224, h: 5, n: 2 }, { k: 'gem', at: 'g2', dx: 288, dy: 252, secret: true },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'kstk', at: 'ch', a: 4, b: 6, max: 24 },
      { k: 'cp', at: 'cp2', dx: 64 }, { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd1' }, { k: 'walker', at: 'end', dx: 60, dx2: 320, kind: 'mouse' }, { k: 'weight', at: 'end', dx: 416 },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
