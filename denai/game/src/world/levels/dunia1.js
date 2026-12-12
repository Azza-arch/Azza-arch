// Dunia 1 "Pinggir Hutan": eight short levels on grass (owner decision, Dec 2026: 5 worlds × 8 levels, world 1 first).
// Pure data and rules, no Phaser: the game scene (runtime/scenes/zones.js, level mode) draws them; the unit tests check them.
// A level is a row of ground and gaps in the five-zone map's own format (world/zones/layout.js), plus things placed on its parts.
// Every level is on one ground type (grass) with only that ground's props (PROPS.grass), so a world reads as one place.
// Skill: NUM.RAT.OP (integers and rational numbers). Questions come from that pack; two levels use integer machines in the world:
// the water gauge (L4, L8: levers add and take away metres) and the mine lift (L6, L8: floors below zero).
import { buildLayout, Y, TILE } from '../zones/layout.js';

export const WORLD = { index: 0, name: 'Pinggir Hutan', set: 'grass', skill: 'NUM.RAT.OP', color: '#7ccf5a' };

// Things: { k, at: part id, dx: px from the part's left edge, ... }
//  gems: arc over a gap ('arc', at = the gap) or one gem ('gem', dy above the ground)
//  stalker / caster: an enemy patrolling dx..dx2 · spring · tspike (timed spikes) · cp (checkpoint) · exit (the finish door)
//  ledge: a floating platform n tiles at height h (tiles, as Y(h)) · qgate: a switch that asks a question, and a lock gate 3 tiles on
//  gauge: the water level puzzle on a 'pool' gap (levers on the part before it) · lift: the mine lift puzzle and its gate
export const LEVELS = [
  { n: 1, name: 'Langkah pertama', hint: 'Lompat lubang, buka pintu soalan.',
    row: [['s', 1, 6, 'start'], ['dry', 2, 'd1'], ['s', 1, 8, 'q'], ['s', 2, 4, 'up'], ['s', 2, 6, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'gem', at: 'up', dx: 96, dy: 60 }, { k: 'gem', at: 'end', dx: 64, dy: 60 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 2, name: 'Lubang duri', hint: 'Dua lubang dan seekor kumbang.',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'd1'], ['s', 1, 3, 'mid'], ['dry', 2, 'd2'], ['s', 2, 7, 'f'], ['dry', 2, 'd3'], ['s', 2, 7, 'end']],
    things: [{ k: 'arc', at: 'd1' }, { k: 'arc', at: 'd2' }, { k: 'arc', at: 'd3' }, { k: 'stalker', at: 'f', dx: 200, dx2: 400 },
      { k: 'exit', at: 'end', dx: 320 }] },
  { n: 3, name: 'Tebing sungai', hint: 'Pijak pelantar di tengah sungai.',
    row: [['s', 1, 5, 'start'], ['river', 2, 'r1'], ['s', 1, 3, 'mid'], ['river', 4, 'r2'], ['s', 1, 8, 'q'], ['s', 2, 3, 'up'], ['river', 2, 'r3'], ['s', 2, 6, 'end']],
    things: [{ k: 'arc', at: 'r1' }, { k: 'ledge', at: 'r2', dx: 96, h: 2, n: 1 }, { k: 'gem', at: 'r2', dx: 128, dy: 120 },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'r3' }, { k: 'exit', at: 'end', dx: 256 }] },
  { n: 4, name: 'Paras air', hint: 'Tuas tambah dan tolak paras air.',
    row: [['s', 1, 5, 'start'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 3, 'bank'], ['s', 1, 7, 'f'], ['s', 1, 5, 'end']],
    things: [{ k: 'gauge', at: 'pool', start: -6, up: 2, down: 3 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 },
      { k: 'gem', at: 'bank', dx: 96, dy: 60 }, { k: 'stalker', at: 'f', dx: 160, dx2: 380 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 5, name: 'Pegas tinggi', hint: 'Pegas melontar kamu ke tebing tinggi.',
    row: [['s', 1, 7, 'start'], ['s', 4, 5, 'high'], ['dry', 2, 'd1'], ['s', 4, 4, 'ts'], ['s', 3, 3, 'down'], ['s', 2, 8, 'q'], ['s', 2, 5, 'end']],
    things: [{ k: 'spring', at: 'start', dx: 384 }, { k: 'gem', at: 'high', dx: 160, dy: 60 }, { k: 'arc', at: 'd1' },
      { k: 'tspike', at: 'ts', dx: 128 }, { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 6, name: 'Lif lombong', hint: 'Bawa lif ke tingkat kunci.',
    row: [['s', 1, 5, 'start'], ['s', 1, 8, 'lift'], ['s', 1, 4, 'out'], ['dry', 2, 'd1'], ['s', 1, 7, 'f'], ['s', 1, 5, 'end']],
    things: [{ k: 'lift', at: 'lift', top: 0, bottom: -6, key: -5, down: 3, up: 2 }, { k: 'arc', at: 'd1' },
      { k: 'stalker', at: 'f', dx: 140, dx2: 360 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 7, name: 'Hutan bercabang', hint: 'Gabungan: sungai, kumbang dan penembak.',
    row: [['s', 1, 4, 'start'], ['river', 4, 'r1'], ['s', 2, 6, 'f'], ['dry', 2, 'd1'], ['s', 2, 3, 'cpp'], ['s', 3, 6, 'c'], ['river', 2, 'r2'], ['s', 2, 8, 'q'], ['dry', 2, 'd2'], ['s', 2, 5, 'end']],
    things: [{ k: 'ledge', at: 'r1', dx: 96, h: 2, n: 1 }, { k: 'gem', at: 'r1', dx: 128, dy: 120 }, { k: 'stalker', at: 'f', dx: 140, dx2: 330 },
      { k: 'arc', at: 'd1' }, { k: 'cp', at: 'cpp', dx: 64 }, { k: 'caster', at: 'c', dx: 300 }, { k: 'arc', at: 'r2' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'arc', at: 'd2' }, { k: 'exit', at: 'end', dx: 224 }] },
  { n: 8, name: 'Cabaran Pinggir Hutan', hint: 'Paras air, lif dan soalan. Semua sekali!',
    row: [['s', 1, 5, 'start'], ['s', 2, 9, 'lv'], ['pool', 4, 'pool'], ['s', 2, 4, 'cpp'], ['s', 2, 8, 'lift'], ['s', 2, 3, 'out'], ['dry', 2, 'd1'], ['s', 1, 8, 'q'], ['s', 1, 5, 'end']],
    things: [{ k: 'gauge', at: 'pool', start: -7, up: 3, down: 2 }, { k: 'gem', at: 'pool', dx: 128, dy: 90 }, { k: 'cp', at: 'cpp', dx: 96 },
      { k: 'lift', at: 'lift', top: 0, bottom: -8, key: -7, down: 3, up: 2 }, { k: 'arc', at: 'd1' },
      { k: 'qgate', at: 'q', dx: 128 }, { k: 'gem', at: 'end', dx: 96, dy: 60 }, { k: 'exit', at: 'end', dx: 224 }] },
];
export const COUNT = LEVELS.length;
export const levelOf = n => LEVELS.find(l => l.n === n) || null;

/** The level's ground and gaps (as the zone map's), with every thing at an absolute position. */
export function levelLayout(level) {
  const lay = buildLayout([{ set: WORLD.set, row: level.row }]);
  const things = level.things.map(t => { const p = lay.id[t.at]; return { ...t, part: p, x: p.x0 + (t.dx || 0), gy: p.kind === 's' ? p.y : p.bank }; });
  const gems = things.reduce((n, t) => n + (t.k === 'arc' ? 3 : t.k === 'gem' ? 1 : 0), 0);
  const cps = things.filter(t => t.k === 'cp').map(t => [t.x, t.gy]);
  return { ...lay, things, gems, cps, spawn: { x: 120, y: Y(level.row[0][1]) - 72 } };
}

// Stars for a finished level: 1 for the finish, 1 for every gem, 1 for no fall (0 tumbang) or at most 1 in level 6 to 8.
export function levelStars(level, { gems, total, deaths }) {
  return 1 + (total > 0 && gems >= total ? 1 : 0) + (deaths <= (level.n >= 6 ? 1 : 0) ? 1 : 0);
}

// For the tests: the lift and the gauge can always be solved with their two levers (breadth-first over the allowed range).
export function reachable(start, target, up, down, lo, hi) {
  const seen = new Set([start]), q = [[start, 0]];
  while (q.length) { const [v, d] = q.shift(); if (v === target) return d; for (const n of [v + up, v - down]) if (n >= lo && n <= hi && !seen.has(n)) { seen.add(n); q.push([n, d + 1]); } }
  return -1;
}
export const JUMP = { gap: 2, ledgeGap: 4, step: 1, springStep: 3 };   // what the player can clear: tiles across, tiles up
export { TILE };
