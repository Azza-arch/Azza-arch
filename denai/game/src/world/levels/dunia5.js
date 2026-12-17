// Dunia 5 "Takhta Penjaga": eight short levels on purple ground, the last world (owner plan, Dec 2026: 5 worlds × 8 levels).
// Pure data, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// Same format as the other worlds (world/levels/dunia1.js). Ground type and skill come from the zone table (ZONE_SPEC[4]).
// Skill: ALG.LIN.EQ1 (linear equations in one unknown), worked in the world:
//  key (L2, L5, L8): the locksmith's price is ax + b coins for a key with x teeth; the gate says how many teeth. The lever counts the
//    coins, Bayar pays: only the exact price opens the gate (substitution). As Zone 5 of the long map, with each level's own numbers.
//  balance (L4, L7, L8): the seesaw x + l = r; take weights off one at a time, the beam tilts with the real masses, so only taking the
//    same from both sides keeps it level; when x stands alone the drawbridge over the moat comes down. As Zone 5 of the long map.
//  stones (L3, L8): number stones (Dunia 3) carrying equations; only the ones that are true for the sign's x hold.
//  stones (L6, KP2027 Segi tiga): triangle stones 'a,b,c'; only three angles adding to 180° hold. Level 1's question gate, by
//    the angle bridge, asks a lines-and-angles question (level skill GEO.ANGLE).
//  angle (L1, L5, L8): angles on a straight line. A drawbridge stands raised a° from the bank; the river side angle is m·x, so the
//    bridge lies flat only when m·x + a = 180. The lever sets x (steps of 5°), Turun lowers it.
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 4, name: 'Takhta Penjaga', set: 'purple', skill: 'ALG.LIN.EQ1', color: '#8c6ad6' };

// Things, as the other worlds, and:
//  key: on a ground part of at least 9 tiles: the price sign, the coin lever, Bayar, and the lock gate near the end; perTooth, fee, teeth
//  balance: on a ground part of at least 8 tiles, with a 'moat' gap of 5 tiles right after it (both banks as high); X, left, right
//    (left at most 3 weights, right at most 8: the beam's slots)
//  stones with rule { kind: 'sol', x } and nums like '2x+1=7'
//  angle: on a 'river' gap of 5 tiles after a ground part of at least 6 tiles (both banks as high); a (the bank angle), m (x's
//    multiplier); 180 − a must be m times a multiple of 5
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js): 'bos' on the last ground (17 tiles), its exit locked until
// the boss is beaten.
export const LEVELS = [
  { n: 1, name: 'Gerbang takhta', hint: 'Lompat dan pegas. Jambatan: x + 120° = 180°.', skill: 'GEO.ANGLE',
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 7, 'sp'], ['s', 3, 11, 'q'], ['s', 3, 6, 'ab'], ['river', 5, 'arv'], ['s', 3, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'stalker', at: 'sp', dx: 64, dx2: 260 }, { k: 'spring', at: 'sp', dx: 352 }, { k: 'qgate', at: 'q', dx: 160 },
      { k: 'angle', at: 'arv', a: 120, m: 1 }, { k: 'gem', at: 'arv', dx: 160, dy: 80 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Tukang kunci', hint: 'Harga kunci 2x + 1. Kunci ada 3 gigi.',
    row: [['s', 1, 4, 'start'], ['dry', 2, 'd1'], ['s', 1, 10, 'shop'], ['s', 1, 4, 'out'], ['dry', 2, 'd2'], ['s', 1, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'key', at: 'shop', perTooth: 2, fee: 1, teeth: 3, max: 20 }, { k: 'gem', at: 'out', dx: 128, dy: 60 },
      { k: 'arc', at: 'd2' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Batu persamaan', hint: 'Pijak persamaan yang benar bila x = 2.',
    row: [['s', 1, 6, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 5, 'f'], ['dry', 2, 'd1'], ['s', 1, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'sol', x: 2 }, nums: ['x+3=5', '2x=6', '3x=6', 'x-1=3', 'x+4=6'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'stalker', at: 'f', dx: 80, dx2: 260 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 4, name: 'Neraca kecil', hint: 'x + 2 = 5. Angkat sama banyak.',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 8, 'bl'], ['moat', 5, 'moat'], ['s', 1, 5, 'f'], ['dry', 2, 'd2'], ['s', 1, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'balance', at: 'bl', X: 3, left: 2, right: 5 }, { k: 'gem', at: 'moat', dx: 160, dy: 110 },
      { k: 'gem', at: 'f', dx: 128, dy: 60 }, { k: 'arc', at: 'd2' }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 5, name: 'Kunci besar', hint: 'Kunci 4x + 3. Jambatan: 2x + 100° = 180°.',
    row: [['s', 1, 5, 'start'], ['s', 1, 10, 'shop'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['s', 2, 6, 'ab'], ['river', 5, 'arv'], ['s', 2, 6, 'end']],
    things: [{ k: 'key', at: 'shop', perTooth: 4, fee: 3, teeth: 5, max: 30 }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 },
      { k: 'gem', at: 'c', dx: 96, dy: 60 }, { k: 'angle', at: 'arv', a: 100, m: 2 }, { k: 'gem', at: 'arv', dx: 160, dy: 80 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 6, name: 'Batu segi tiga', hint: 'Pijak sudut segi tiga: jumlah 180°.',
    row: [['s', 1, 5, 'start'], ['s', 1, 4, 'bank'], ['river', 5, 'rv'], ['s', 1, 4, 'cpp'], ['s', 2, 7, 'c'], ['dry', 2, 'd1'], ['s', 2, 5, 'f'], ['s', 2, 6, 'end']],
    things: [{ k: 'stones', at: 'rv', rule: { kind: 'tri' }, nums: ['50,60,70', '40,60,90', '30,60,90', '45,45,90', '20,70,80'] }, { k: 'gem', at: 'rv', dx: 96, dy: 110 },
      { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'd1' }, { k: 'stalker', at: 'f', dx: 80, dx2: 280 },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 7, name: 'Neraca berat', hint: 'x + 3 = 7. Pegas, kumbang dan neraca.',
    row: [['s', 1, 7, 'start'], ['s', 3, 4, 'hi'], ['dry', 2, 'd1'], ['s', 3, 4, 'cpp'], ['s', 3, 8, 'bl'], ['moat', 5, 'moat'], ['s', 3, 6, 'f'], ['dry', 2, 'd2'], ['s', 3, 11, 'q'], ['s', 3, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'hi', dx: 128, dy: 60 }, { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 },
      { k: 'balance', at: 'bl', X: 4, left: 3, right: 7 }, { k: 'stalker', at: 'f', dx: 100, dx2: 330 }, { k: 'arc', at: 'd2' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Takhta', hint: 'Kunci, batu, neraca dan sudut. Semua sekali!',
    row: [['s', 1, 4, 'start'], ['s', 1, 10, 'shop'], ['s', 1, 4, 'cp1'], ['river', 5, 'rv'], ['s', 1, 4, 'cp2'], ['s', 1, 8, 'bl'], ['moat', 5, 'moat'], ['s', 1, 4, 'cp3'], ['s', 2, 11, 'q'], ['s', 2, 6, 'ab'], ['river', 5, 'arv'], ['s', 2, 6, 'end'], ['s', 2, 17, 'bos']],
    things: [{ k: 'key', at: 'shop', perTooth: 3, fee: 5, teeth: 4, max: 30 }, { k: 'cp', at: 'cp1', dx: 64 },
      { k: 'stones', at: 'rv', rule: { kind: 'sol', x: 5 }, nums: ['x+2=7', '2x=12', '3x=15', 'x-1=5', '2x-3=7'] }, { k: 'gem', at: 'rv', dx: 160, dy: 110 },
      { k: 'cp', at: 'cp2', dx: 64 }, { k: 'balance', at: 'bl', X: 6, left: 2, right: 8 }, { k: 'cp', at: 'cp3', dx: 64 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'angle', at: 'arv', a: 80, m: 2 }, { k: 'gem', at: 'arv', dx: 160, dy: 80 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
export const levelLayout = level => layoutIn(level, WORLD);
