// M3B: Level 1-2 "Jambatan Berkembar" co-op map (pure: shared by the page and the server).
// Owner decisions (M3B, 2026-11-30): the SOLO V3 map is the source of truth (twin-world.js, byte-identical copy, unchanged);
// the maths is DENAI's twin-station model (composition.js, byte-identical copy): f(x) = 2x + 1, g(x) = x², x in 0–4,
// "Dua Mesin" targets f(g(x)) = 9 and g(f(x)) = 25, "Jambatan Akhir" 19 and 49, BOTH orders per station (DENAI solved()).
// The solo map already carries both stations and their bridges (STATIONS); co-op places Machine G at the station and
// Machine F across the river (Dua Mesin) or across the final yard (Jambatan Akhir: the far bank is only reachable by its
// bridge, so both machines stand on the yard). Roles: Dua Mesin P1 = G, P2 = F; Jambatan Akhir swapped (P2 = G, P1 = F).
import * as W from '../../../app/addmath/denai/src/v14/levels/twin-world.js';
import { FUNCTIONS, TARGETS, compose } from '../../../app/addmath/denai/src/v14/levels/composition.js';

export { W, FUNCTIONS, TARGETS, compose };
export const T = 54;
export const WORLD = { width: W.WORLD.width, height: W.WORLD.height, floor: W.WORLD.floor };
export const SPAWN = { 1: { x: W.SPAWN.x, y: W.SPAWN.feet }, 2: { x: W.SPAWN.x + 54, y: W.SPAWN.feet } };
export const RESPAWN_BELOW = 1525;                                // solo twin-scene: body.bottom > 1525 → respawn
export const STATION_ORDER = ['twins', 'final'];
export const ROLES = Object.freeze({ twins: { G: 1, F: 2 }, final: { G: 2, F: 1 } });
const st = (id) => W.STATIONS.find((s) => s.id === id);
export const MACHINES = Object.freeze({
  twins: { G: { x: st('twins').x, feet: st('twins').y }, F: { x: 2400, feet: 1296 } },          // F on the landing, across the river
  final: { G: { x: st('final').x, feet: st('final').y }, F: { x: 3780, feet: 1242 } },          // both on the final yard
});
export const MACHINE_FN = { G: 'g', F: 'f' };                    // Machine G applies g, Machine F applies f
export const MACHINE_REACH = { x: 80, y: 12 };
export const stationTitle = (id) => st(id).title;
export const bridgeOf = (id) => st(id).bridge;

/** Collision for a station state { twins, final } (true = solved), in movement.js's map shape (world units). */
export function collision(state = {}) {
  const solids = [], supports = [], oneWay = [];
  for (const t of W.AB_TERRAIN) { solids.push({ id: t.id, x: t.x, y: t.y, w: t.width, h: W.WORLD.floor - t.y }); supports.push({ id: t.id, x: t.x, y: t.y, w: t.width }); }
  for (const d of [...W.DECKS, ...W.PIERS]) { oneWay.push({ id: d.id, x: d.x, y: d.y, w: d.width }); supports.push({ id: d.id, x: d.x, y: d.y, w: d.width }); }
  for (const id of STATION_ORDER) if (state[id]) { const b = bridgeOf(id); solids.push({ id: b.id, x: b.x, y: b.y, w: b.width, h: 30 }); supports.push({ id: b.id, x: b.x, y: b.y, w: b.width }); }
  return { solids, supports, oneWay, ladders: W.LADDERS.map((l, i) => ({ id: `ladder-${i}`, x: l.x, top: l.top, bottom: l.bottom })), floor: W.WORLD.floor };
}

/** Tile cells for the autotile renderer (forest: grass tops), from the full-depth terrain columns. Cell = (col, row), 54 px. */
export function cells() {
  const m = new Map(), key = (c, r) => `${c},${r}`, floorRow = W.WORLD.floor / T;
  for (const t of W.AB_TERRAIN) for (let c = t.x / T; c < (t.x + t.width) / T; c++) for (let r = t.y / T; r < floorRow; r++) m.set(key(c, r), { c, r });
  const out = [];
  for (const k of m.values()) {
    const above = m.has(key(k.c, k.r - 1)), left = m.has(key(k.c - 1, k.r)), right = m.has(key(k.c + 1, k.r));
    const lr = (s, l, rr, mid) => (!left && !right ? s : !left ? l : !right ? rr : mid);
    out.push({ c: k.c, r: k.r, frame: !above ? lr(20, 21, 23, 22) : !left && !right ? 120 : !left ? 121 : !right ? 123 : (k.c + k.r) % 2 ? 5 : 4 });
  }
  return out;
}
