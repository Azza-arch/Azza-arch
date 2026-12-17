// Dunia 1 "Pinggir Hutan": eight short levels on grass (owner decision, Dec 2026: 5 worlds × 8 levels, world 1 first).
// Pure data and rules, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// A level is a row of ground and gaps in the five-zone map's own format (world/zones/layout.js), plus things placed on its parts.
// Every level is on one ground type (grass) with only that ground's props (PROPS.grass), so a world reads as one place.
// Skill: NUM.RAT.OP (integers and rational numbers). Questions come from that pack; two levels use integer machines in the world:
// the water gauge (L4, L8: levers add and take away metres), the mine lift (L6, L8: floors below zero) and the fraction bridge
// (L3, L7, L8: a/b of the bridge is built; planks of 1/d make it whole) and the rope cliff (L2, L6, L8: decimals, n × p = h).
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 0, name: 'Pinggir Hutan', set: 'grass', skill: 'NUM.RAT.OP', acts: ['grass', 'dirt', 'stone', 'grass'], color: '#7ccf5a' };

// Things: { k, at: part id, dx: px from the part's left edge, ... }
//  gems: arc over a gap ('arc', at = the gap) or one gem ('gem', dy above the ground)
//  stalker / caster: an enemy patrolling dx..dx2 · spring · tspike (timed spikes) · cp (checkpoint) · exit (the finish door)
//  ledge: a floating platform n tiles at height h (tiles, as Y(h)) · qgate: answer blocks over the part (11 tiles) and a lock gate 2 tiles before its end (runtime/scenes/answers.js)
//  gauge: the water level puzzle on a 'pool' gap (levers on the part before it) · lift: the mine lift puzzle and its gate
//  rope: the rope cliff at a high part (h, p in tenths of a metre; the cliff is h / p tiles; the part before needs 7 tiles)
//  rumah: the kampung house, Dunia 1's landmark (runtime/scenes/rumah.js); 8.6 tiles wide from dx, its floor a platform to climb
//  frac: the fraction bridge on a river (built = [a, b] reaches out from the near bank; planks of 1/d; its bank needs 7 tiles)
// Level 8 ends in the world boss's arena (runtime/scenes/boss.js): 'bos' on the last ground (17 tiles), its exit locked until
// the boss is beaten.
// Long levels (owner, Dec 2026: "map panjang", solo first): every level is four acts, about 80 to 150 tiles, 3 to 5 minutes.
//   Kenal (meet the level's idea, safe) · Kembang (the idea with foes and gaps) · Twist (the idea another way) · Penutup (a harder
//   run to the exit). Each level also hides a red secret gem off the main path, has gem blocks to knock, and foes to stomp.
//  walker: a critter that patrols dx..dx2 (kind snail / slime / mouse), stomped from above · fly: a fly over dx..dx2, dy up
//  gblock: a coin block (lift px over the ground) that pops a gem when knocked from below · mover: a moving platform over a gap
//  of up to 7 tiles · weight: a falling weight · gem with secret: true is red (the level's secret)
export const LEVELS = [
  { n: 1, name: 'Langkah pertama', hint: 'Pijak siput, ketuk blok, buka pintu soalan.', acts: ['a1', 'a4', 'b2'],
    row: [['s', 1, 18, 'start'], ['dry', 2, 'd1'], ['s', 1, 9, 'a1'], ['s', 2, 5, 'a2'], ['dry', 2, 'd2'], ['s', 2, 8, 'a3'], ['s', 1, 6, 'a4'],
      ['s', 1, 11, 'q'], ['s', 2, 8, 'b1'], ['dry', 3, 'd3'], ['s', 2, 6, 'b2'], ['s', 3, 5, 'up'], ['s', 2, 7, 'end']],
    things: [{ k: 'rumah', at: 'start', dx: 256 }, { k: 'gem', at: 'start', dx: 516, dy: 150 }, { k: 'gblock', at: 'start', dx: 960 },
      { k: 'walker', at: 'start', dx: 1000, dx2: 1120, kind: 'snail' }, { k: 'arc', at: 'd1' },
      { k: 'walker', at: 'a1', dx: 160, dx2: 520, kind: 'snail' }, { k: 'gblock', at: 'a2', dx: 160 }, { k: 'arc', at: 'd2' },
      { k: 'walker', at: 'a3', dx: 100, dx2: 440, kind: 'snail' }, { k: 'gem', at: 'a3', dx: 320, dy: 120 }, { k: 'walker', at: 'a4', dx: 60, dx2: 330, kind: 'snail' },
      { k: 'qgate', at: 'q' },
      { k: 'spring', at: 'b1', dx: 192 }, { k: 'ledge', at: 'b1', dx: 288, h: 5, n: 3 }, { k: 'gem', at: 'b1', dx: 384, dy: 260, secret: true },
      { k: 'ledge', at: 'd3', dx: 64, h: 2, n: 1 }, { k: 'gem', at: 'd3', dx: 96, dy: 90 }, { k: 'walker', at: 'b2', dx: 80, dx2: 330, kind: 'snail' },
      { k: 'gblock', at: 'up', dx: 160 }, { k: 'gem', at: 'end', dx: 64, dy: 60 }, { k: 'exit', at: 'end', dx: 320 }] },
  { n: 2, name: 'Lubang duri', hint: 'Tembak lalat, naik pelantar, panjat tebing bertali.', acts: ['f', 'g3', 'run'],
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 5, 'mid'], ['dry', 2, 'd2'], ['s', 2, 8, 'f'], ['s', 2, 6, 'g1'], ['dry', 5, 'mv1'],
      ['s', 2, 8, 'g2'], ['s', 1, 6, 'g3'], ['dry', 2, 'd3'], ['s', 2, 7, 'foot'], ['s', 5, 6, 'cliff'], ['s', 5, 9, 'top'], ['dry', 2, 'd4'],
      ['s', 4, 7, 'run'], ['s', 3, 7, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'fly', at: 'mid', dx: 40, dx2: 280, dy: 150 }, { k: 'arc', at: 'd2' },
      { k: 'stalker', at: 'f', dx: 200, dx2: 440 }, { k: 'gblock', at: 'g1', dx: 160 }, { k: 'walker', at: 'g1', dx: 200, dx2: 360, kind: 'snail' },
      { k: 'mover', at: 'mv1' }, { k: 'arc', at: 'mv1' }, { k: 'fly', at: 'g2', dx: 60, dx2: 440, dy: 170 }, { k: 'walker', at: 'g2', dx: 120, dx2: 460, kind: 'slime' },
      { k: 'gem', at: 'g3', dx: 200, dy: 60 }, { k: 'arc', at: 'd3' }, { k: 'rope', at: 'cliff', h: 15, p: 5 },
      { k: 'spring', at: 'top', dx: 448 }, { k: 'ledge', at: 'top', dx: 512, h: 8, n: 2 }, { k: 'gem', at: 'top', dx: 576, dy: 250, secret: true },
      { k: 'walker', at: 'top', dx: 60, dx2: 380, kind: 'slime' }, { k: 'arc', at: 'd4' }, { k: 'fly', at: 'run', dx: 60, dx2: 380, dy: 140 },
      { k: 'gblock', at: 'run', dx: 288 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Tebing sungai', hint: 'Jambatan separuh siap: cukupkan dengan pecahan.', acts: ['b1', 'q', 'c2'],
    row: [['s', 1, 7, 'start'], ['river', 2, 'r1'], ['s', 1, 7, 'mid'], ['river', 6, 'r2'], ['s', 1, 7, 'b1'], ['s', 2, 5, 'b2'], ['river', 4, 'r4'],
      ['s', 2, 6, 'b3'], ['s', 1, 11, 'q'], ['s', 2, 4, 'up'], ['river', 2, 'r3'], ['s', 2, 8, 'c1'], ['s', 3, 6, 'c2'], ['river', 5, 'mv'],
      ['s', 3, 7, 'c3'], ['s', 2, 8, 'end']],
    things: [{ k: 'arc', at: 'r1' }, { k: 'gblock', at: 'start', dx: 288 }, { k: 'frac', at: 'r2', built: [1, 3], d: 6 }, { k: 'gem', at: 'r2', dx: 160, dy: 100 },
      { k: 'walker', at: 'b1', dx: 100, dx2: 400, kind: 'snail' }, { k: 'fly', at: 'b2', dx: 40, dx2: 280, dy: 160 },
      { k: 'ledge', at: 'r4', dx: 96, h: 3, n: 1 }, { k: 'gem', at: 'r4', dx: 128, dy: 150 }, { k: 'walker', at: 'b3', dx: 80, dx2: 320, kind: 'slime' },
      { k: 'qgate', at: 'q' }, { k: 'arc', at: 'r3' },
      { k: 'ledge', at: 'c1', dx: 128, h: 6, n: 2 }, { k: 'ledge', at: 'c1', dx: 320, h: 9, n: 2 }, { k: 'gem', at: 'c1', dx: 384, dy: 512, secret: true },
      { k: 'walker', at: 'c1', dx: 200, dx2: 480, kind: 'slime' }, { k: 'gblock', at: 'c2', dx: 192 },
      { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' }, { k: 'fly', at: 'c3', dx: 60, dx2: 400, dy: 150 }, { k: 'walker', at: 'end', dx: 60, dx2: 240, kind: 'snail' },
      { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 4, name: 'Paras air', hint: 'Libas tuas: tambah dan tolak paras air.', acts: ['bank', 'g2', 'g4'],
    row: [['s', 1, 7, 'start'], ['dry', 2, 'd0'], ['s', 1, 6, 'a1'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 3, 'bank'], ['s', 1, 8, 'f'],
      ['dry', 2, 'd1'], ['s', 2, 6, 'g1'], ['s', 3, 5, 'g2'], ['dry', 4, 'd2'], ['s', 3, 7, 'g3'], ['s', 2, 6, 'g4'], ['dry', 6, 'mv'],
      ['s', 2, 7, 'h1'], ['s', 1, 9, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 320 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 330, kind: 'slime' },
      { k: 'gauge', at: 'pool', start: -6, up: 2, down: 3 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 },
      { k: 'gem', at: 'bank', dx: 96, dy: 60 }, { k: 'stalker', at: 'f', dx: 160, dx2: 440 }, { k: 'arc', at: 'd1' },
      { k: 'gblock', at: 'g1', dx: 128 }, { k: 'gblock', at: 'g1', dx: 256 }, { k: 'walker', at: 'g2', dx: 40, dx2: 260, kind: 'slime' },
      { k: 'ledge', at: 'd2', dx: 96, h: 3, n: 1 }, { k: 'fly', at: 'd2', dx: 0, dx2: 250, dy: 210 },
      { k: 'ledge', at: 'g3', dx: 160, h: 6, n: 2 }, { k: 'gem', at: 'g3', dx: 224, dy: 250, secret: true }, { k: 'walker', at: 'g3', dx: 60, dx2: 400, kind: 'snail' },
      { k: 'walker', at: 'g4', dx: 60, dx2: 330, kind: 'slime' }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'fly', at: 'h1', dx: 40, dx2: 400, dy: 160 }, { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'snail' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 448 }] },
  { n: 5, name: 'Pegas tinggi', hint: 'Pegas, duri bermasa dan batu jatuh: pecut!', acts: ['q', 'ts2', 'hi2'],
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
  { n: 6, name: 'Lif lombong', hint: 'Bawa lif ke tingkat kunci, panjat tebing.', acts: ['f', 'cliff', 'c4'],
    row: [['s', 1, 7, 'start'], ['dry', 2, 'd0'], ['s', 1, 7, 'a1'], ['s', 1, 8, 'lift'], ['s', 1, 4, 'out'], ['dry', 2, 'd1'], ['s', 1, 12, 'f'],
      ['s', 5, 6, 'cliff'], ['s', 5, 6, 'c1'], ['dry', 5, 'mv'], ['s', 5, 7, 'c2'], ['s', 4, 5, 'c3'], ['dry', 3, 'd2'], ['s', 4, 8, 'c4'],
      ['s', 3, 6, 'c5'], ['s', 2, 8, 'end']],
    things: [{ k: 'gblock', at: 'start', dx: 256 }, { k: 'arc', at: 'd0' }, { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'mouse' },
      { k: 'lift', at: 'lift', top: 0, bottom: -6, key: -5, down: 3, up: 2 }, { k: 'arc', at: 'd1' },
      { k: 'stalker', at: 'f', dx: 60, dx2: 230 }, { k: 'rope', at: 'cliff', h: 32, p: 8 }, { k: 'gem', at: 'cliff', dx: 96, dy: 60 },
      { k: 'fly', at: 'c1', dx: 40, dx2: 330, dy: 150 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'walker', at: 'c2', dx: 60, dx2: 400, kind: 'slime' }, { k: 'gblock', at: 'c3', dx: 160 },
      { k: 'ledge', at: 'd2', dx: 64, h: 4, n: 1 }, { k: 'caster', at: 'c4', dx: 400 },
      { k: 'ledge', at: 'c4', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'c4', dx: 256, h: 10, n: 2 }, { k: 'gem', at: 'c4', dx: 320, dy: 460, secret: true },
      { k: 'walker', at: 'c5', dx: 40, dx2: 330, kind: 'mouse' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 7, name: 'Hutan bercabang', hint: 'Gabungan: sungai, kumbang, penembak dan soalan.', acts: ['c', 'g1', 'cp2'],
    row: [['s', 1, 9, 'start'], ['river', 8, 'r1'], ['s', 1, 7, 'f'], ['dry', 2, 'd1'], ['s', 2, 4, 'cpp'], ['s', 3, 8, 'c'], ['river', 2, 'r2'],
      ['s', 2, 11, 'q'], ['dry', 2, 'd2'], ['s', 2, 8, 'g1'], ['river', 5, 'mv'], ['s', 2, 7, 'g2'], ['s', 3, 6, 'g3'], ['s', 4, 8, 'g4'],
      ['dry', 3, 'd3'], ['s', 3, 5, 'cp2'], ['s', 3, 9, 'g5'], ['dry', 2, 'd4'], ['s', 2, 8, 'end']],
    things: [{ k: 'frac', at: 'r1', built: [1, 4], d: 8 }, { k: 'gem', at: 'r1', dx: 192, dy: 100 }, { k: 'gblock', at: 'start', dx: 224 },
      { k: 'stalker', at: 'f', dx: 140, dx2: 400 }, { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 400 },
      { k: 'fly', at: 'c', dx: 40, dx2: 300, dy: 180 }, { k: 'arc', at: 'r2' }, { k: 'qgate', at: 'q' }, { k: 'arc', at: 'd2' },
      { k: 'walker', at: 'g1', dx: 60, dx2: 440, kind: 'mouse' }, { k: 'gblock', at: 'g1', dx: 320 }, { k: 'mover', at: 'mv' }, { k: 'arc', at: 'mv' },
      { k: 'fly', at: 'mv', dx: 0, dx2: 300, dy: 230 }, { k: 'walker', at: 'g2', dx: 60, dx2: 380, kind: 'slime' }, { k: 'weight', at: 'g3', dx: 224 },
      { k: 'stalker', at: 'g4', dx: 120, dx2: 440 }, { k: 'ledge', at: 'g4', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'g4', dx: 288, h: 11, n: 2 },
      { k: 'gem', at: 'g4', dx: 352, dy: 520, secret: true }, { k: 'ledge', at: 'd3', dx: 64, h: 4, n: 1 }, { k: 'cp', at: 'cp2', dx: 64 },
      { k: 'caster', at: 'g5', dx: 480 }, { k: 'walker', at: 'g5', dx: 60, dx2: 360, kind: 'mouse' }, { k: 'arc', at: 'd4' },
      { k: 'walker', at: 'end', dx: 60, dx2: 300, kind: 'slime' }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 384 }] },
  { n: 8, name: 'Cabaran Pinggir Hutan', hint: 'Paras air, lif, pecahan, tali dan soalan. Semua sekali!', acts: ['a2', 'b1', 'cliff'],
    row: [['s', 1, 6, 'start'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 4, 'cpp'], ['s', 2, 7, 'a1'], ['dry', 5, 'mv1'], ['s', 2, 6, 'a2'],
      ['s', 2, 8, 'lift'], ['s', 2, 7, 'out'], ['river', 8, 'fr'], ['s', 2, 6, 'cp2'], ['s', 3, 7, 'b1'], ['dry', 2, 'd1'], ['s', 3, 7, 'b2'],
      ['s', 2, 11, 'q'], ['s', 2, 7, 'foot'], ['s', 5, 6, 'cliff'], ['s', 5, 8, 'c1'], ['dry', 3, 'd2'], ['s', 5, 6, 'c2'], ['s', 5, 5, 'end'],
      ['s', 5, 17, 'bos']],
    things: [{ k: 'gauge', at: 'pool', start: -7, up: 3, down: 2 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 }, { k: 'cp', at: 'cpp', dx: 96 },
      { k: 'walker', at: 'a1', dx: 60, dx2: 380, kind: 'mouse' }, { k: 'mover', at: 'mv1' }, { k: 'arc', at: 'mv1' }, { k: 'fly', at: 'a2', dx: 40, dx2: 330, dy: 160 },
      { k: 'lift', at: 'lift', top: 0, bottom: -8, key: -7, down: 3, up: 2 }, { k: 'frac', at: 'fr', built: [1, 2], d: 8 }, { k: 'gem', at: 'fr', dx: 96, dy: 100 }, { k: 'gem', at: 'fr', dx: 224, dy: 100 },
      { k: 'cp', at: 'cp2', dx: 64 }, { k: 'gblock', at: 'cp2', dx: 256 }, { k: 'stalker', at: 'b1', dx: 100, dx2: 400 }, { k: 'arc', at: 'd1' },
      { k: 'weight', at: 'b2', dx: 192 }, { k: 'walker', at: 'b2', dx: 260, dx2: 420, kind: 'slime' }, { k: 'qgate', at: 'q' },
      { k: 'rope', at: 'cliff', h: 21, p: 7 }, { k: 'gem', at: 'cliff', dx: 96, dy: 60 },
      { k: 'caster', at: 'c1', dx: 440 }, { k: 'ledge', at: 'c1', dx: 64, h: 8, n: 2 }, { k: 'ledge', at: 'c1', dx: 256, h: 11, n: 2 }, { k: 'gem', at: 'c1', dx: 320, dy: 450, secret: true },
      { k: 'ledge', at: 'd2', dx: 64, h: 5, n: 1 }, { k: 'fly', at: 'c2', dx: 40, dx2: 330, dy: 150 }, { k: 'gem', at: 'end', dx: 96, dy: 60 },
      { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
/** The level's ground and gaps (as the zone map's), with every thing at an absolute position. */
export const levelLayout = level => layoutIn(level, WORLD);
