// Dunia 1 "Pinggir Hutan": eight short levels on grass (owner decision, Dec 2026: 5 worlds × 8 levels, world 1 first).
// Pure data and rules, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// A level is a row of ground and gaps in the five-zone map's own format (world/zones/layout.js), plus things placed on its parts.
// Every level is on one ground type (grass) with only that ground's props (PROPS.grass), so a world reads as one place.
// Skill: NUM.RAT.OP (integers and rational numbers). Questions come from that pack; two levels use integer machines in the world:
// the water gauge (L4, L8: levers add and take away metres), the mine lift (L6, L8: floors below zero) and the fraction bridge
// (L3, L7, L8: a/b of the bridge is built; planks of 1/d make it whole) and the rope cliff (L2, L6, L8: decimals, n × p = h).
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP, TILE } from './common.js';

export const WORLD = { index: 0, name: 'Pinggir Hutan', set: 'grass', skill: 'NUM.RAT.OP', color: '#7ccf5a' };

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
export const LEVELS = [
  { n: 1, name: 'Langkah pertama', hint: 'Lompat lubang, buka pintu soalan.',
    row: [['s', 1, 15, 'start'], ['dry', 2, 'd1'], ['s', 1, 11, 'q'], ['s', 2, 4, 'up'], ['s', 2, 6, 'end']],
    things: [{ k: 'rumah', at: 'start', dx: 256 }, { k: 'gem', at: 'start', dx: 516, dy: 150 }, { k: 'arc', at: 'd1' }, { k: 'gem', at: 'up', dx: 96, dy: 60 }, { k: 'gem', at: 'end', dx: 64, dy: 60 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Lubang duri', hint: 'Dua lubang, seekor kumbang dan tebing bertali.',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 3, 'mid'], ['dry', 2, 'd2'], ['s', 2, 7, 'f'], ['dry', 2, 'd3'], ['s', 2, 7, 'foot'], ['s', 5, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'arc', at: 'd2' }, { k: 'arc', at: 'd3' }, { k: 'stalker', at: 'f', dx: 200, dx2: 400 },
      { k: 'rope', at: 'end', h: 15, p: 5 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 3, name: 'Tebing sungai', hint: 'Jambatan separuh siap: cukupkan dengan pecahan.',
    row: [['s', 1, 5, 'start'], ['river', 2, 'r1'], ['s', 1, 7, 'mid'], ['river', 6, 'r2'], ['s', 1, 11, 'q'], ['s', 2, 3, 'up'], ['river', 2, 'r3'], ['s', 2, 6, 'end']],
    things: [{ k: 'arc', at: 'r1' }, { k: 'frac', at: 'r2', built: [1, 3], d: 6 }, { k: 'gem', at: 'r2', dx: 160, dy: 100 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'r3' }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 4, name: 'Paras air', hint: 'Tuas tambah dan tolak paras air.',
    row: [['s', 1, 5, 'start'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 3, 'bank'], ['s', 1, 7, 'f'], ['s', 1, 5, 'end']],
    things: [{ k: 'gauge', at: 'pool', start: -6, up: 2, down: 3 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 },
      { k: 'gem', at: 'bank', dx: 96, dy: 60 }, { k: 'stalker', at: 'f', dx: 160, dx2: 380 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 5, name: 'Pegas tinggi', hint: 'Pegas melontar kamu ke tebing tinggi.',
    row: [['s', 1, 7, 'start'], ['s', 4, 5, 'high'], ['dry', 2, 'd1'], ['s', 4, 4, 'ts'], ['s', 3, 3, 'down'], ['s', 2, 11, 'q'], ['s', 2, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'high', dx: 160, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'tspike', at: 'ts', dx: 128 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 6, name: 'Lif lombong', hint: 'Bawa lif ke tingkat kunci.',
    row: [['s', 1, 5, 'start'], ['s', 1, 8, 'lift'], ['s', 1, 4, 'out'], ['dry', 2, 'd1'], ['s', 1, 12, 'f'], ['s', 5, 5, 'end']],
    things: [{ k: 'lift', at: 'lift', top: 0, bottom: -6, key: -5, down: 3, up: 2 }, { k: 'arc', at: 'd1' },
      { k: 'stalker', at: 'f', dx: 60, dx2: 230 }, { k: 'rope', at: 'end', h: 32, p: 8 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 7, name: 'Hutan bercabang', hint: 'Gabungan: sungai, kumbang dan penembak.',
    row: [['s', 1, 9, 'start'], ['river', 8, 'r1'], ['s', 1, 6, 'f'], ['dry', 2, 'd1'], ['s', 2, 3, 'cpp'], ['s', 3, 6, 'c'], ['river', 2, 'r2'], ['s', 2, 11, 'q'], ['dry', 2, 'd2'], ['s', 2, 5, 'end']],
    things: [{ k: 'frac', at: 'r1', built: [1, 4], d: 8 }, { k: 'gem', at: 'r1', dx: 192, dy: 100 }, { k: 'stalker', at: 'f', dx: 140, dx2: 330 },
      { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'r2' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd2' }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Pinggir Hutan', hint: 'Paras air, lif, pecahan, tali dan soalan. Semua sekali!',
    row: [['s', 1, 5, 'start'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 4, 'cpp'], ['s', 2, 8, 'lift'], ['s', 2, 7, 'out'], ['river', 8, 'fr'], ['s', 2, 11, 'q'], ['s', 2, 7, 'foot'], ['s', 5, 5, 'end'], ['s', 5, 17, 'bos']],
    things: [{ k: 'gauge', at: 'pool', start: -7, up: 3, down: 2 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 }, { k: 'cp', at: 'cpp', dx: 96 },
      { k: 'lift', at: 'lift', top: 0, bottom: -8, key: -7, down: 3, up: 2 }, { k: 'frac', at: 'fr', built: [1, 2], d: 8 }, { k: 'gem', at: 'fr', dx: 96, dy: 100 }, { k: 'gem', at: 'fr', dx: 224, dy: 100 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'rope', at: 'end', h: 21, p: 7 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'cp', at: 'bos', dx: 64 }, { k: 'bos', at: 'bos' }, { k: 'exit', at: 'bos', dx: 960 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;
/** The level's ground and gaps (as the zone map's), with every thing at an absolute position. */
export const levelLayout = level => layoutIn(level, WORLD);
