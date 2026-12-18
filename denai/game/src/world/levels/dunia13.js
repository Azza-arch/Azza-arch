// Dunia 13 "Menara Trigo": the third Tingkatan 3 world (Fasa D, Dec 2026), eight long levels up a snowy tower hill. Pure data, no
// Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them. Its level shapes start from
// Dunia 8's (dunia8.js, itself from dunia1.js); it has no zone on the long map: its door stands on the Tingkatan 3 meadow.
// Skill: TRIG.RATIO, Lukisan berskala dan nisbah trigonometri (KSSM Tingkatan 3 Bab 4 and Bab 5):
//  stones 'trig' (L2, L3, L7, L8): each stone is a right triangle (opposite θ, adjacent θ, hypotenuse); it holds if the sign's ratio
//    (sin, kos or tan θ) is the sign's fraction. Near misses swap two sides (the ratio upside down, or the other ratio). Never two
//    wrong in a row.
//  data (L4, L6, L8): the trigonometry bridge. The gap is a hypotenuse from sin θ (L4), a height from tan θ (L6), or a real length in
//    metres from a scale drawing (L8).
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 12, form: 3, name: 'Menara Trigo', set: 'snow', skill: 'TRIG.RATIO', acts: ['snow', 'stone', 'dirt', 'snow'], color: '#6fa8dc' };

// Things, as the other worlds, and:
//  stones: rule { kind: 'trig', fn: 'sin' | 'kos' | 'tan', p, q }, nums the triangles 'o,a,h' left to right (one tile each, on a 'river'
//    gap as wide as the row)
//  data: on a 'dry' gap as wide as the answer; { f: 'hip', p, q, o } | { f: 'tinggi', p, q, a } | { f: 'skala', n, cm }, max; the ground
//    before it at least 8 tiles (lever, signs, switch)
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js, TERITIP MENARA).
export const LEVELS = [
  { n: 1, name: 'Kaki menara', hint: 'Pijak siput, ketuk blok, buka pintu soalan.', acts: ['a1', 'a4', 'b2'],
    row: [['s', 1, 18, 'start'], ['dry', 2, 'd1'], ['s', 1, 9, 'a1'], ['s', 2, 5, 'a2'], ['dry', 2, 'd2'], ['s', 2, 8, 'a3'], ['s', 1, 6, 'a4'],
      ['s', 1, 11, 'q'], ['s', 2, 8, 'b1'], ['dry', 3, 'd3'], ['s', 2, 6, 'b2'], ['s', 3, 5, 'up'], ['s', 2, 7, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 320 }, { k: 'gem', at: 'start', dx: 516, dy: 150 }, { k: 'gblock', at: 'start', dx: 960 },
      { k: 'walker', at: 'start', dx: 640, dx2: 1120, kind: 'snail' }, { k: 'arc', at: 'd1' },
      { k: 'walker', at: 'a1', dx: 160, dx2: 520, kind: 'snail' }, { k: 'gblock', at: 'a2', dx: 160 }, { k: 'arc', at: 'd2' },
      { k: 'walker', at: 'a3', dx: 100, dx2: 440, kind: 'snail' }, { k: 'gem', at: 'a3', dx: 320, dy: 120 }, { k: 'walker', at: 'a4', dx: 60, dx2: 330, kind: 'snail' },
      { k: 'qgate', at: 'q' },
      { k: 'spring', at: 'b1', dx: 192 }, { k: 'ledge', at: 'b1', dx: 288, h: 5, n: 3 }, { k: 'gem', at: 'b1', dx: 384, dy: 260, secret: true },
      { k: 'ledge', at: 'd3', dx: 64, h: 2, n: 1 }, { k: 'gem', at: 'd3', dx: 96, dy: 90 }, { k: 'walker', at: 'b2', dx: 80, dx2: 330, kind: 'snail' },
      { k: 'gblock', at: 'up', dx: 160 }, { k: 'gem', at: 'end', dx: 64, dy: 60 }, { k: 'exit', at: 'end', dx: 320 }] },
  { n: 2, name: 'Batu tangen', hint: 'Pijak segi tiga dengan tan θ = 3/4.', acts: ['f', 'g3', 'run'],
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 5, 'mid'], ['dry', 2, 'd2'], ['s', 2, 8, 'f'], ['s', 2, 6, 'g1'], ['dry', 5, 'mv1'],
      ['s', 2, 8, 'g2'], ['s', 1, 6, 'g3'], ['dry', 2, 'd3'], ['s', 2, 7, 'foot'], ['river', 5, 'rv'], ['s', 2, 6, 'bank'], ['s', 2, 9, 'top'],
      ['dry', 2, 'd4'], ['s', 2, 7, 'run'], ['s', 2, 7, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'fly', at: 'mid', dx: 40, dx2: 280, dy: 150 }, { k: 'arc', at: 'd2' },
      { k: 'stalker', at: 'f', dx: 200, dx2: 440 }, { k: 'gblock', at: 'g1', dx: 160 }, { k: 'walker', at: 'g1', dx: 200, dx2: 360, kind: 'snail' },
      { k: 'mover', at: 'mv1' }, { k: 'arc', at: 'mv1' }, { k: 'fly', at: 'g2', dx: 60, dx2: 440, dy: 170 }, { k: 'walker', at: 'g2', dx: 120, dx2: 460, kind: 'slime' },
      { k: 'gem', at: 'g3', dx: 200, dy: 60 }, { k: 'arc', at: 'd3' },
      { k: 'stones', at: 'rv', rule: { kind: 'trig', fn: 'tan', p: 3, q: 4 }, nums: ['3,4,5', '6,8,10', '8,6,10', '9,12,15', '12,16,20'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'gem', at: 'bank', dx: 96, dy: 60 },
      { k: 'spring', at: 'top', dx: 448 }, { k: 'ledge', at: 'top', dx: 512, h: 5, n: 2 }, { k: 'gem', at: 'top', dx: 576, dy: 250, secret: true },
      { k: 'walker', at: 'top', dx: 60, dx2: 380, kind: 'slime' }, { k: 'arc', at: 'd4' }, { k: 'fly', at: 'run', dx: 60, dx2: 380, dy: 140 },
      { k: 'gblock', at: 'run', dx: 288 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Batu sinus', hint: 'Pijak segi tiga dengan sin θ = 3/5.', acts: ['b1', 'q', 'c2'],
    row: [['s', 1, 7, 'start'], ['river', 2, 'r1'], ['s', 1, 7, 'mid'], ['river', 5, 'r2'], ['s', 1, 7, 'b1'], ['s', 2, 5, 'b2'], ['river', 4, 'r4'],
      ['s', 2, 6, 'b3'], ['s', 1, 11, 'q'], ['s', 2, 4, 'up'], ['river', 2, 'r3'], ['s', 2, 8, 'c1'], ['s', 3, 6, 'c2'], ['river', 5, 'mv'],
      ['s', 3, 7, 'c3'], ['s', 2, 8, 'end']],
    things: [{ k: 'arc', at: 'r1' }, { k: 'gblock', at: 'start', dx: 288 },
      { k: 'stones', at: 'r2', rule: { kind: 'trig', fn: 'sin', p: 3, q: 5 }, nums: ['3,4,5', '6,8,10', '4,3,5', '9,12,15', '12,9,15'] }, { k: 'gem', at: 'r2', dx: 160, dy: 110 },
      { k: 'walker', at: 'b1', dx: 100, dx2: 400, kind: 'snail' }, { k: 'fly', at: 'b2', dx: 40, dx2: 280, dy: 160 },
      { k: 'ledge', at: 'r4', dx: 96, h: 3, n: 1 }, { k: 'gem', at: 'r4', dx: 128, dy: 150 }, { k: 'walker', at: 'b3', dx: 80, dx2: 320, kind: 'slime' },
      { k: 'qgate', at: 'q' }, { k: 'arc', at: 'r3' },
      { k: 'ledge', at: 'c1', dx: 128, h: 6, n: 2 }, { k: 'ledge', at: 'c1', dx: 320, h: 9, n: 2 }, { k: 'gem', at: 'c1', dx: 384, dy: 512, secret: true },
      { k: 'walker', at: 'c1', dx: 200, dx2: 480, kind: 'slime' }, { k: 'gblock', at: 'c2', dx: 192 },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'fly', at: 'c3', dx: 60, dx2: 400, dy: 150 }, { k: 'walker', at: 'end', dx: 60, dx2: 240, kind: 'snail' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 4, name: 'Tali menara', hint: 'sin θ = 3/5, bertentangan 3. Hipotenus?', acts: ['bank', 'g2', 'g4'],
    row: [['s', 1, 7, 'start'], ['dry', 2, 'd0'], ['s', 1, 6, 'a1'], ['s', 2, 9, 'lv'], ['dry', 5, 'ab'], ['s', 2, 3, 'bank'], ['s', 1, 8, 'f'],
      ['dry', 2, 'd1'], ['s', 2, 6, 'g1'], ['s', 3, 5, 'g2'], ['dry', 4, 'd2'], ['s', 3, 7, 'g3'], ['s', 2, 6, 'g4'], ['dry', 6, 'mv'],
      ['s', 2, 7, 'h1'], ['s', 1, 9, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 320 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 330, kind: 'slime' },
      { k: 'data', at: 'ab', f: 'hip', p: 3, q: 5, o: 3, max: 12 }, { k: 'gem', at: 'ab', dx: 128, dy: 150 },
      { k: 'gem', at: 'bank', dx: 96, dy: 60 }, { k: 'stalker', at: 'f', dx: 160, dx2: 440 }, { k: 'arc', at: 'd1' },
      { k: 'gblock', at: 'g1', dx: 128 }, { k: 'gblock', at: 'g1', dx: 256 }, { k: 'walker', at: 'g2', dx: 40, dx2: 260, kind: 'slime' },
      { k: 'ledge', at: 'd2', dx: 96, h: 3, n: 1 }, { k: 'fly', at: 'd2', dx: 0, dx2: 250, dy: 210 },
      { k: 'ledge', at: 'g3', dx: 160, h: 6, n: 2 }, { k: 'gem', at: 'g3', dx: 224, dy: 250, secret: true }, { k: 'walker', at: 'g3', dx: 60, dx2: 400, kind: 'snail' },
      { k: 'walker', at: 'g4', dx: 60, dx2: 330, kind: 'slime' }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'fly', at: 'h1', dx: 40, dx2: 400, dy: 160 }, { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'snail' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 5, name: 'Lereng salji', hint: 'Pegas, duri bermasa dan batu jatuh: pecut!', acts: ['q', 'ts2', 'hi2'],
    row: [['s', 1, 8, 'start'], ['s', 4, 5, 'high'], ['dry', 2, 'd1'], ['s', 4, 6, 'ts'], ['s', 3, 3, 'down'], ['s', 2, 11, 'q'], ['s', 2, 8, 'w1'],
      ['dry', 2, 'd2'], ['s', 2, 9, 'ts2'], ['s', 1, 7, 'm1'], ['dry', 5, 'mv'], ['s', 1, 6, 'm2'], ['s', 4, 6, 'hi2'], ['s', 3, 8, 'w2'],
      ['dry', 2, 'd3'], ['s', 3, 8, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 192 }, { k: 'spring', at: 'start', dx: 448 }, { k: 'gem', at: 'high', dx: 160, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'tspike', at: 'ts', dx: 128 }, { k: 'tspike', at: 'ts', dx: 256 }, { k: 'qgate', at: 'q' },
      { k: 'weight', at: 'w1', dx: 224 }, { k: 'walker', at: 'w1', dx: 300, dx2: 480, kind: 'mouse' }, { k: 'arc', at: 'd2' },
      { k: 'tspike', at: 'ts2', dx: 128 }, { k: 'tspike', at: 'ts2', dx: 256 }, { k: 'tspike', at: 'ts2', dx: 384 }, { k: 'gem', at: 'ts2', dx: 256, dy: 130 },
      { k: 'fly', at: 'm1', dx: 40, dx2: 400, dy: 170 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'spring', at: 'm2', dx: 224 },
      { k: 'ledge', at: 'hi2', dx: 64, h: 8, n: 2 }, { k: 'gem', at: 'hi2', dx: 128, dy: 310, secret: true }, { k: 'gblock', at: 'hi2', dx: 256 },
      { k: 'weight', at: 'w2', dx: 160 }, { k: 'weight', at: 'w2', dx: 352 }, { k: 'arc', at: 'd3' },
      { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'mouse' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 6, name: 'Tinggi menara', hint: 'tan θ = 5/4, bersebelahan 8. Tinggi?', acts: ['f', 'cliff', 'c4'],
    row: [['s', 1, 7, 'start'], ['dry', 2, 'd0'], ['s', 1, 7, 'a1'], ['s', 1, 8, 'lv'], ['dry', 10, 'ab'], ['s', 1, 4, 'out'], ['dry', 2, 'd1'],
      ['s', 1, 12, 'f'], ['s', 2, 6, 'cliff'], ['s', 2, 6, 'c1'], ['dry', 5, 'mv'], ['s', 2, 7, 'c2'], ['s', 3, 5, 'c3'], ['dry', 3, 'd2'],
      ['s', 3, 8, 'c4'], ['s', 2, 6, 'c5'], ['s', 2, 8, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 256 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'mouse' },
      { k: 'data', at: 'ab', f: 'tinggi', p: 5, q: 4, a: 8, max: 14 }, { k: 'gem', at: 'ab', dx: 192, dy: 150 }, { k: 'gem', at: 'ab', dx: 448, dy: 150 }, { k: 'arc', at: 'd1' },
      { k: 'stalker', at: 'f', dx: 60, dx2: 230 }, { k: 'gem', at: 'cliff', dx: 96, dy: 60 },
      { k: 'fly', at: 'c1', dx: 40, dx2: 330, dy: 150 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'walker', at: 'c2', dx: 60, dx2: 400, kind: 'slime' }, { k: 'gblock', at: 'c3', dx: 160 },
      { k: 'ledge', at: 'd2', dx: 64, h: 4, n: 1 }, { k: 'caster', at: 'c4', dx: 400 },
      { k: 'ledge', at: 'c4', dx: 64, h: 7, n: 2 }, { k: 'ledge', at: 'c4', dx: 256, h: 9, n: 2 }, { k: 'gem', at: 'c4', dx: 320, dy: 460, secret: true },
      { k: 'walker', at: 'c5', dx: 40, dx2: 330, kind: 'mouse' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 7, name: 'Batu kosinus', hint: 'Pijak segi tiga dengan kos θ = 12/13.', acts: ['c', 'g1', 'cp2'],
    row: [['s', 1, 9, 'start'], ['river', 5, 'r1'], ['s', 1, 7, 'f'], ['dry', 2, 'd1'], ['s', 2, 4, 'cpp'], ['s', 3, 8, 'c'], ['river', 2, 'r2'],
      ['s', 2, 11, 'q'], ['dry', 2, 'd2'], ['s', 2, 8, 'g1'], ['river', 5, 'mv'], ['s', 2, 7, 'g2'], ['s', 3, 6, 'g3'], ['s', 4, 8, 'g4'],
      ['dry', 3, 'd3'], ['s', 3, 5, 'cp2'], ['s', 3, 9, 'g5'], ['dry', 2, 'd4'], ['s', 2, 8, 'end']],
    things: [{ k: 'stones', at: 'r1', rule: { kind: 'trig', fn: 'kos', p: 12, q: 13 }, nums: ['5,12,13', '10,24,26', '12,5,13', '15,36,39', '20,48,52'] }, { k: 'gem', at: 'r1', dx: 160, dy: 110 },
      { k: 'gblock', at: 'start', dx: 224 },
      { k: 'stalker', at: 'f', dx: 140, dx2: 400 }, { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 400 },
      { k: 'fly', at: 'c', dx: 40, dx2: 300, dy: 180 }, { k: 'arc', at: 'r2' }, { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd2' },
      { k: 'walker', at: 'g1', dx: 60, dx2: 440, kind: 'mouse' }, { k: 'gblock', at: 'g1', dx: 320 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'fly', at: 'mv', dx: 0, dx2: 300, dy: 230 }, { k: 'walker', at: 'g2', dx: 60, dx2: 380, kind: 'slime' }, { k: 'weight', at: 'g3', dx: 224 },
      { k: 'stalker', at: 'g4', dx: 120, dx2: 440 }, { k: 'ledge', at: 'g4', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'g4', dx: 288, h: 11, n: 2 },
      { k: 'gem', at: 'g4', dx: 352, dy: 520, secret: true }, { k: 'ledge', at: 'd3', dx: 64, h: 4, n: 1 }, { k: 'cp', at: 'cp2', dx: 64 },
      { k: 'caster', at: 'g5', dx: 480 }, { k: 'walker', at: 'g5', dx: 60, dx2: 360, kind: 'mouse' }, { k: 'arc', at: 'd4' },
      { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'slime' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 8, name: 'Cabaran Menara Trigo', hint: 'Skala, trigo dan soalan. Semua!', acts: ['a2', 'b1', 'cliff'],
    row: [['s', 1, 6, 'start'], ['s', 2, 9, 'lv'], ['dry', 5, 'ab'], ['s', 2, 4, 'cpp'], ['s', 2, 7, 'a1'], ['dry', 5, 'mv1'], ['s', 2, 6, 'a2'],
      ['s', 2, 8, 'b0'], ['s', 2, 7, 'out'], ['river', 5, 'fr'], ['s', 2, 6, 'cp2'], ['s', 3, 7, 'b1'], ['dry', 2, 'd1'], ['s', 3, 7, 'b2'],
      ['s', 2, 11, 'q'], ['s', 2, 7, 'foot'], ['s', 3, 6, 'cliff'], ['s', 3, 8, 'c1'], ['dry', 3, 'd2'], ['s', 3, 6, 'c2'], ['s', 3, 5, 'end'],
      ['s', 3, 17, 'bos']],
    things: [{ k: 'data', at: 'ab', f: 'skala', n: 200, cm: 2.5, max: 12 }, { k: 'gem', at: 'ab', dx: 128, dy: 150 }, { k: 'cp', at: 'cpp', dx: 96 },
      { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'mouse' }, { k: 'mover', at: 'mv1' }, { k: 'arc', at: 'mv1' }, { k: 'fly', at: 'a2', dx: 40, dx2: 330, dy: 160 },
      { k: 'walker', at: 'b0', dx: 60, dx2: 440, kind: 'slime' }, { k: 'gblock', at: 'out', dx: 192 },
      { k: 'stones', at: 'fr', rule: { kind: 'trig', fn: 'tan', p: 4, q: 3 }, nums: ['4,3,5', '8,6,10', '6,8,10', '12,9,15', '16,12,20'] }, { k: 'gem', at: 'fr', dx: 160, dy: 110 },
      { k: 'cp', at: 'cp2', dx: 64 }, { k: 'gblock', at: 'cp2', dx: 256 }, { k: 'stalker', at: 'b1', dx: 100, dx2: 400 }, { k: 'arc', at: 'd1' },
      { k: 'weight', at: 'b2', dx: 192 }, { k: 'walker', at: 'b2', dx: 260, dx2: 420, kind: 'slime' }, { k: 'qgate', at: 'q' },
      { k: 'gem', at: 'cliff', dx: 96, dy: 60 },
      { k: 'caster', at: 'c1', dx: 440 }, { k: 'ledge', at: 'c1', dx: 64, h: 6, n: 2 }, { k: 'ledge', at: 'c1', dx: 256, h: 9, n: 2 }, { k: 'gem', at: 'c1', dx: 320, dy: 450, secret: true },
      { k: 'ledge', at: 'd2', dx: 64, h: 3, n: 1 }, { k: 'fly', at: 'c2', dx: 40, dx2: 330, dy: 150 }, { k: 'gem', at: 'end', dx: 96, dy: 60 },
      { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
