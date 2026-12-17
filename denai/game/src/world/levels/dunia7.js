// Dunia 7 "Bengkel Algebra": the second Tingkatan 2 world (Fasa B, Dec 2026), eight long levels on dirt in a carpenter's workshop.
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them. Its level shapes start
// from Dunia 2's (dunia2.js); it has no zone on the long map: its door stands on the Tingkatan 2 meadow (learn/dunia.js).
// Skill: ALG.FACT, Pemfaktoran dan rumus algebra (KSSM Tingkatan 2 Bab 2 and Bab 3):
//  stones (L2, L4, L6, L8): factor stones. Each stone is k(ax + b); it holds if it is a factorisation of the sign's expression (any common
//    factor k > 1: 2(6x + 9), 3(4x + 6) and 6(2x + 3) all hold for 12x + 18). Wrong ones are near misses, never two in a row.
//  rumus (L5, L7, L8): the formula bridge. A sign gives a formula, another the values known; the spiked gap is as many planks as the
//    unknown (make it the subject of the formula): P = 2(p + l), v = u + at, A = ½ × t × h.
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 6, form: 2, name: 'Bengkel Algebra', set: 'dirt', skill: 'ALG.FACT', acts: ['dirt', 'stone', 'sand', 'dirt'], color: '#c27c3e' };

// Things, as the other worlds, and:
//  stones: rule { kind: 'fac', e }, nums the stones k(ax+b) left to right (one tile each, on a 'river' gap as wide as the row)
//  rumus: on a 'dry' gap as wide as the unknown; { f: 'segi', P, l } | { f: 'v', v, u, a } | { f: 'luas', A, h }, max; the ground before
//    it at least 8 tiles (lever, signs, switch)
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js, GERGAJI BESI).
export const LEVELS = [
  { n: 1, name: 'Pintu bengkel', hint: 'Pijak cacing, panjat peti, buka pintu soalan.', acts: ['a1', 'q', 'b2'],
    row: [['s', 1, 17, 'start'], ['dry', 2, 'd1'], ['s', 1, 10, 'a1'], ['s', 1, 5, 'cr'], ['s', 3, 6, 'a2'], ['dry', 2, 'd2'], ['s', 3, 11, 'q'],
      ['s', 2, 9, 'b1'], ['dry', 5, 'mv'], ['s', 2, 8, 'b2'], ['s', 3, 5, 'b3'], ['dry', 2, 'd3'], ['s', 3, 7, 'end']],
    things: [{ k: 'walker', at: 'start', dx: 160, dx2: 560, kind: 'worm' }, { k: 'gem', at: 'start', dx: 282, dy: 60 }, { k: 'gblock', at: 'start', dx: 928 },
      { k: 'arc', at: 'd1' }, { k: 'walker', at: 'a1', dx: 100, dx2: 520, kind: 'worm' }, { k: 'crate', at: 'cr', dx: 256 },
      { k: 'gblock', at: 'a2', dx: 160 }, { k: 'walker', at: 'a2', dx: 200, dx2: 340, kind: 'worm' }, { k: 'arc', at: 'd2' }, { k: 'qgate', at: 'q' },
      { k: 'fly', at: 'b1', dx: 60, dx2: 500, dy: 160 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'spring', at: 'b2', dx: 192 }, { k: 'ledge', at: 'b2', dx: 288, h: 5, n: 3 }, { k: 'gem', at: 'b2', dx: 384, dy: 260, secret: true },
      { k: 'walker', at: 'b2', dx: 260, dx2: 480, kind: 'mouse' }, { k: 'gblock', at: 'b3', dx: 160 }, { k: 'arc', at: 'd3' },
      { k: 'walker', at: 'end', dx: 60, dx2: 260, kind: 'worm' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 320 }] },
  { n: 2, name: 'Batu faktor', hint: 'Pijak faktor bagi 12x + 18.', acts: ['f', 'g2', 'h1'],
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd0'], ['s', 1, 7, 'a1'], ['s', 2, 7, 'logs'], ['river', 5, 'rv'], ['s', 2, 6, 'f'], ['dry', 2, 'd1'],
      ['s', 2, 8, 'g1'], ['s', 3, 6, 'g2'], ['dry', 3, 'd2'], ['s', 3, 7, 'g3'], ['s', 3, 6, 'g4'], ['dry', 5, 'mv'], ['s', 3, 7, 'h1'], ['s', 2, 10, 'end']],
    things: [{ k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'worm' },
      { k: 'stones', at: 'rv', rule: { kind: 'fac', e: '12x+18' }, nums: ['2(6x+9)', '6(2x+6)', '3(4x+6)', '4(3x+4)', '6(2x+3)'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'gem', at: 'f', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'fly', at: 'g1', dx: 40, dx2: 460, dy: 170 }, { k: 'gblock', at: 'g1', dx: 320 }, { k: 'walker', at: 'g2', dx: 40, dx2: 330, kind: 'worm' },
      { k: 'ledge', at: 'd2', dx: 64, h: 3, n: 1 }, { k: 'walker', at: 'g3', dx: 60, dx2: 400, kind: 'mouse' },
      { k: 'spring', at: 'g4', dx: 128 }, { k: 'ledge', at: 'g4', dx: 224, h: 6, n: 2 }, { k: 'gem', at: 'g4', dx: 288, dy: 250, secret: true },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'walker', at: 'h1', dx: 60, dx2: 380, kind: 'worm' }, { k: 'gblock', at: 'h1', dx: 256 },
      { k: 'fly', at: 'end', dx: 40, dx2: 300, dy: 150 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 3, name: 'Rak perkakas', hint: 'Pelantar atas sungai, kumbang dan duri.', acts: ['q', 'g1', 'g3'],
    row: [['s', 1, 6, 'start'], ['river', 3, 'r1'], ['s', 1, 6, 'f1'], ['s', 2, 6, 'f2'], ['river', 4, 'r2'], ['s', 2, 11, 'q'], ['s', 2, 6, 't'],
      ['dry', 2, 'd1'], ['s', 2, 10, 'g1'], ['s', 3, 6, 'g2'], ['river', 5, 'mv'], ['s', 3, 7, 'g3'], ['s', 3, 7, 'g4'], ['s', 2, 8, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 224 }, { k: 'ledge', at: 'r1', dx: 32, h: 2, n: 2 }, { k: 'gem', at: 'r1', dx: 96, dy: 110 },
      { k: 'stalker', at: 'f1', dx: 120, dx2: 330 }, { k: 'gem', at: 'f2', dx: 64, dy: 60 }, { k: 'stalker', at: 'f2', dx: 120, dx2: 340 },
      { k: 'ledge', at: 'r2', dx: 64, h: 3, n: 2 }, { k: 'gem', at: 'r2', dx: 128, dy: 120 }, { k: 'qgate', at: 'q' },
      { k: 'tspike', at: 't', dx: 128 }, { k: 'gem', at: 't', dx: 256, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'walker', at: 'g1', dx: 60, dx2: 560, kind: 'worm' }, { k: 'fly', at: 'g1', dx: 100, dx2: 560, dy: 180 }, { k: 'gblock', at: 'g2', dx: 192 },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'walker', at: 'g3', dx: 60, dx2: 400, kind: 'mouse' },
      { k: 'ledge', at: 'g4', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'g4', dx: 256, h: 9, n: 2 }, { k: 'gem', at: 'g4', dx: 320, dy: 440, secret: true },
      { k: 'tspike', at: 'end', dx: 192 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 4, name: 'Faktor sepunya', hint: 'Pijak faktor bagi 8x + 12.', acts: ['f', 'g3', 'g5'],
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 7, 'logs'], ['river', 4, 'rv'], ['s', 1, 4, 'bank'], ['s', 2, 7, 'f'], ['dry', 2, 'd2'],
      ['s', 2, 7, 'g1'], ['s', 2, 5, 'g2'], ['dry', 6, 'mv'], ['s', 2, 9, 'g3'], ['s', 3, 6, 'g4'], ['dry', 3, 'd3'], ['s', 3, 8, 'g5'], ['s', 2, 10, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'stones', at: 'rv', rule: { kind: 'fac', e: '8x+12' }, nums: ['4(2x+3)', '2(4x+5)', '2(4x+6)', '4(2x+12)'] }, { k: 'gem', at: 'rv', dx: 128, dy: 110 },
      { k: 'stalker', at: 'f', dx: 120, dx2: 400 }, { k: 'arc', at: 'd2' }, { k: 'walker', at: 'g1', dx: 60, dx2: 400, kind: 'worm' }, { k: 'gblock', at: 'g1', dx: 256 },
      { k: 'weight', at: 'g2', dx: 160 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'fly', at: 'g3', dx: 60, dx2: 520, dy: 170 }, { k: 'walker', at: 'g3', dx: 200, dx2: 540, kind: 'mouse' }, { k: 'gblock', at: 'g4', dx: 192 },
      { k: 'ledge', at: 'd3', dx: 64, h: 3, n: 1 }, { k: 'spring', at: 'g5', dx: 160 }, { k: 'ledge', at: 'g5', dx: 256, h: 6, n: 3 },
      { k: 'gem', at: 'g5', dx: 352, dy: 250, secret: true }, { k: 'walker', at: 'g5', dx: 300, dx2: 480, kind: 'worm' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 5, name: 'Jambatan rumus', hint: 'P = 2(p + l). P = 16, l = 3. Cari p.', acts: ['cpp', 'g1', 'g3'],
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd0'], ['s', 1, 7, 'a1'], ['s', 2, 8, 'clk'], ['dry', 5, 'ch'], ['s', 2, 5, 'cpp'], ['s', 3, 11, 'q'],
      ['dry', 2, 'd1'], ['s', 3, 7, 'g1'], ['s', 3, 6, 'g2'], ['dry', 5, 'mv'], ['s', 3, 7, 'g3'], ['s', 4, 6, 'g4'], ['dry', 2, 'd2'], ['s', 4, 8, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 224 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'worm' },
      { k: 'rumus', at: 'ch', f: 'segi', P: 16, l: 3, max: 12 }, { k: 'gem', at: 'ch', dx: 104, dy: 150 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd1' }, { k: 'fly', at: 'g1', dx: 40, dx2: 400, dy: 160 }, { k: 'walker', at: 'g1', dx: 100, dx2: 420, kind: 'mouse' },
      { k: 'weight', at: 'g2', dx: 192 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'walker', at: 'g3', dx: 60, dx2: 400, kind: 'worm' },
      { k: 'gblock', at: 'g3', dx: 288 }, { k: 'ledge', at: 'g4', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'g4', dx: 256, h: 10, n: 2 },
      { k: 'gem', at: 'g4', dx: 320, dy: 440, secret: true }, { k: 'arc', at: 'd2' }, { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'mouse' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 6, name: 'Batu kurungan', hint: 'Faktor bagi 10x + 20, kemudian penembak.', acts: ['c', 'g2', 'g4'],
    row: [['s', 1, 6, 'start'], ['s', 1, 7, 'logs'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 6, 'f'],
      ['s', 2, 7, 'g1'], ['dry', 4, 'd2'], ['s', 2, 7, 'g2'], ['s', 3, 6, 'g3'], ['dry', 6, 'mv'], ['s', 3, 8, 'g4'], ['s', 4, 7, 'g5'], ['dry', 2, 'd3'],
      ['s', 3, 8, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'fac', e: '10x+20' }, nums: ['5(2x+4)', '2(5x+20)', '10(x+2)', '5(x+4)', '2(5x+10)'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 330 },
      { k: 'walker', at: 'g1', dx: 60, dx2: 400, kind: 'worm' }, { k: 'gblock', at: 'g1', dx: 256 }, { k: 'ledge', at: 'd2', dx: 96, h: 2, n: 1 },
      { k: 'fly', at: 'd2', dx: 0, dx2: 250, dy: 220 }, { k: 'walker', at: 'g2', dx: 60, dx2: 400, kind: 'mouse' }, { k: 'weight', at: 'g3', dx: 192 },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'caster', at: 'g4', dx: 420 }, { k: 'walker', at: 'g4', dx: 60, dx2: 340, kind: 'worm' },
      { k: 'spring', at: 'g5', dx: 192 }, { k: 'ledge', at: 'g5', dx: 288, h: 7, n: 2 }, { k: 'gem', at: 'g5', dx: 352, dy: 250, secret: true },
      { k: 'arc', at: 'd3' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 7, name: 'Laju bengkel', hint: 'v = u + at. Cari t untuk jambatan.', acts: ['cpp', 'g2', 'g5'],
    row: [['s', 1, 7, 'start'], ['s', 3, 4, 'hi'], ['dry', 2, 'd1'], ['s', 3, 8, 'clk'], ['dry', 6, 'ch'], ['s', 3, 4, 'cpp'], ['s', 3, 6, 'f'],
      ['dry', 2, 'd2'], ['s', 3, 11, 'q'], ['s', 3, 7, 'g1'], ['dry', 5, 'mv'], ['s', 3, 6, 'g2'], ['s', 4, 7, 'g3'], ['s', 4, 6, 'g4'], ['dry', 3, 'd3'],
      ['s', 4, 6, 'g5'], ['s', 3, 7, 'cp2'], ['s', 3, 8, 'g6'], ['dry', 2, 'd4'], ['s', 3, 8, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'hi', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'rumus', at: 'ch', f: 'v', v: 20, u: 2, a: 3, max: 12 }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'stalker', at: 'f', dx: 100, dx2: 330 },
      { k: 'arc', at: 'd2' }, { k: 'qgate', at: 'q' }, { k: 'walker', at: 'g1', dx: 60, dx2: 400, kind: 'worm' }, { k: 'gblock', at: 'g1', dx: 288 },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'fly', at: 'g2', dx: 40, dx2: 330, dy: 160 },
      { k: 'walker', at: 'g3', dx: 200, dx2: 420, kind: 'mouse' }, { k: 'weight', at: 'g3', dx: 128 },
      { k: 'ledge', at: 'g4', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'g4', dx: 256, h: 10, n: 2 }, { k: 'gem', at: 'g4', dx: 320, dy: 440, secret: true },
      { k: 'ledge', at: 'd3', dx: 64, h: 4, n: 1 }, { k: 'caster', at: 'g5', dx: 300 }, { k: 'cp', at: 'cp2', dx: 64 },
      { k: 'walker', at: 'g6', dx: 60, dx2: 440, kind: 'mouse' }, { k: 'gblock', at: 'g6', dx: 320 }, { k: 'arc', at: 'd4' },
      { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'worm' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 8, name: 'Cabaran Bengkel', hint: 'Faktor, rumus dan soalan. Semua sekali!', acts: ['clk', 'b2', 'c1'],
    row: [['s', 1, 6, 'start'], ['s', 2, 7, 'logs'], ['river', 5, 'rv'], ['s', 2, 4, 'cp1'], ['s', 2, 7, 'a1'], ['dry', 5, 'mv'], ['s', 2, 8, 'clk'],
      ['dry', 7, 'ch'], ['s', 2, 4, 'cp2'], ['s', 3, 7, 'b1'], ['dry', 2, 'd0'], ['s', 3, 7, 'b2'], ['s', 3, 11, 'q'], ['dry', 2, 'd1'],
      ['s', 3, 8, 'c1'], ['s', 3, 6, 'c2'], ['s', 3, 6, 'end'], ['s', 3, 17, 'bos']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'fac', e: '18x+12' }, nums: ['6(3x+2)', '3(6x+2)', '2(9x+6)', '9(2x+1)', '3(6x+4)'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 }, { k: 'cp', at: 'cp1', dx: 64 },
      { k: 'walker', at: 'a1', dx: 60, dx2: 400, kind: 'worm' }, { k: 'fly', at: 'a1', dx: 100, dx2: 440, dy: 160 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'rumus', at: 'ch', f: 'luas', A: 21, h: 6, max: 12 }, { k: 'cp', at: 'cp2', dx: 64 }, { k: 'stalker', at: 'b1', dx: 100, dx2: 400 }, { k: 'gblock', at: 'b1', dx: 192 },
      { k: 'arc', at: 'd0' }, { k: 'weight', at: 'b2', dx: 192 }, { k: 'walker', at: 'b2', dx: 260, dx2: 420, kind: 'mouse' }, { k: 'qgate', at: 'q' },
      { k: 'arc', at: 'd1' }, { k: 'caster', at: 'c1', dx: 440 }, { k: 'ledge', at: 'c1', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'c1', dx: 256, h: 9, n: 2 },
      { k: 'gem', at: 'c1', dx: 320, dy: 440, secret: true }, { k: 'walker', at: 'c2', dx: 40, dx2: 330, kind: 'worm' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
