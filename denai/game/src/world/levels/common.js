// The parts every Dunia world's levels share (world/levels/dunia1.js, dunia2.js ...): the layout of a level from its row and things,
// its stars, and what the player's jump can clear. Pure, no Phaser: the game scene draws levels, the unit tests check them.
import { buildLayout, Y, TILE } from '../zones/layout.js';
export { TILE };

/** The level's ground and gaps (in the five-zone map's own format), with every thing placed. Ground type by act (owner, Dec 2026):
 *  a world's `acts` names the ground of each of a level's four acts, a level's `acts` the parts where acts 2, 3 and 4 begin
 *  (each after a gap or at a step, so the change sits on a cliff edge). Without them, all the world's own ground. */
export function levelLayout(level, world) {
  const lay = buildLayout(actZones(level, world));
  const things = level.things.map(t => { const p = lay.id[t.at]; return { ...t, part: p, x: p.x0 + (t.dx || 0), gy: p.kind === 's' ? p.y : p.bank }; });
  const gems = things.reduce((n, t) => n + (t.k === 'arc' ? 3 : t.k === 'gem' || t.k === 'gblock' ? 1 : 0), 0);
  const cps = things.filter(t => t.k === 'cp').map(t => [t.x, t.gy]);
  return { ...lay, things, gems, cps, spawn: { x: 120, y: Y(level.row[0][1]) - 72 } };
}

export function actZones(level, world) {
  const starts = level.acts || [], zones = [{ set: world.set, row: [] }];
  level.row.forEach(e => {
    const id = e[0] === 's' ? e[3] : e[2], k = starts.indexOf(id);
    if (k >= 0) zones.push({ set: (world.acts && world.acts[k + 1]) || world.set, row: [] });
    zones[zones.length - 1].row.push(e);
  });
  if (world.acts) zones[0].set = world.acts[0];
  return zones;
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
// what the player can clear: tiles across, tiles up (crateStep: with a crate on the lower ground, two ordinary jumps)
export const JUMP = { gap: 2, ledgeGap: 4, moverGap: 7, step: 1, springStep: 3, crateStep: 2 };   // moverGap: a gap a moving platform crosses
