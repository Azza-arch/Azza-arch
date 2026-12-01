// M3A: Level 2-2 "Lembah Puncak" co-op map (pure: no Phaser, no DOM; used by the page AND the server).
// Source of truth: the VD-05 blueprint data with the F-8 redesign (proposed-level-f8.json, byte-identical copy of
// audits/visual-direction/evidence/vd05/proposed-level-f8.json). Station maths, names, lessons and the replay variant
// come unchanged from DENAI's level-2-2-data.js / peak.js. Coordinates are DENAI's own: tiles of 54 units,
// wx(x) = 54x, wy(y) = 1400 − 54y (y up from the valley floor).
import DATA from './vd05-f8-data.js';   // VD-05 F-8 data as a module (identical content; audits/ is not part of the site)
import { stationsFor, variantFor } from '../../../app/addmath/denai/src/v14/levels/w2/level-2-2-data.js';
import { MECHANISMS } from '../../../app/addmath/denai/src/v14/levels/w2/peak.js';

export { DATA, variantFor };
export const T = 54, OY = 1400;
export const wx = (x) => x * T, wy = (y) => OY - y * T;
export const WORLD = { width: DATA.width * T, top: wy(DATA.top), floor: wy(DATA.floor), height: wy(DATA.floor) + 40 };
export const SPAWN = { 1: { x: wx(DATA.spawn.x), y: wy(DATA.spawn.y) }, 2: { x: wx(DATA.spawn.x + 1), y: wy(DATA.spawn.y) } };
export const WATER_LINE = wy(-0.5);                      // falling below this inside a water span = respawn

/** Stations: VD-05 positions (+4 shift) merged with DENAI's station maths/lesson for the run's variant. */
export function stations(variant = 'base') {
  const base = stationsFor(variant);
  return DATA.stations.map((s) => { const d = base.find((b) => b.mech === s.id); return { ...s, st: d.st, lesson: d.lesson, leverFeet: wy(surfaceTopAt(s.leverX)) }; });
}
export function surfaceTopAt(x) { const t = DATA.terrain.find((t) => x >= t.x0 && x <= t.x1); return t ? t.top : null; }

const mech = (id) => DATA.mechanisms.find((m) => m.station === id);
/** Collision for a mechanism state { D, E, F } (true = solved), in world units, in movement.js's map shape. */
export function collision(state = {}) {
  const solids = [], supports = [], floor = wy(DATA.floor);
  const add = (id, x0, x1, top, bottomY, kind) => { solids.push({ id, x: wx(x0), y: wy(top), w: (x1 - x0) * T, h: bottomY - wy(top), kind }); supports.push({ id, x: wx(x0), y: wy(top), w: (x1 - x0) * T }); };
  for (const t of DATA.terrain) add(t.id, t.x0, t.x1, t.top, floor, 'terrain');
  for (const s of DATA.slabs) add(s.id, s.x0, s.x1, s.top, wy(s.bottom), 'slab');
  if (state.D) for (const p of mech('D').active) add(`stairs-${p.id}`, p.x0, p.x1, p.top, wy(0), 'stairs');       // solid columns down to the valley
  if (!state.E) for (const b of mech('E').blocking) add(`gate-${b.id}`, b.x0, b.x1, b.top, wy(4), 'gate');        // the stone gate stands on its floor (y 4)
  if (state.F) for (const p of mech('F').active) add(`lift-${p.id}`, p.x0, p.x1, p.top, wy(p.top) + 30, 'lift');  // plank ledges, 30 units thick (as in the solo game)
  const oneWay = DATA.secrets.flatMap((q) => q.platforms).map((p, i) => ({ id: `lintel-${i}`, x: wx(p.x0), y: wy(p.top), w: (p.x1 - p.x0) * T }));
  for (const p of oneWay) supports.push(p);
  return { solids, supports, oneWay, ladders: DATA.ladders.map((l) => ({ id: l.id, x: wx(l.x), top: wy(l.top), bottom: wy(l.bottom) })), floor };
}
export const waters = () => DATA.waters.map((w) => ({ id: w.id, x0: wx(w.x0), x1: wx(w.x1), y: wy(w.top) }));
export const inWater = (x, feet) => DATA.waters.some((w) => x > wx(w.x0) && x < wx(w.x1) && feet > wy(w.top));

/** Tile cells for the autotile renderer (VD-05 construction plan §1). A cell (x, r) spans y in [r − 1, r]. */
export function cells(state = {}) {
  const m = new Map(), key = (x, r) => `${x},${r}`, bottom = DATA.floor + 1;
  const fill = (x0, x1, rTop, rBottom, style, ground) => { for (let x = x0; x < x1; x++) for (let r = rBottom; r <= rTop; r++) m.set(key(x, r), { x, r, style, ground }); };
  for (const t of DATA.terrain) fill(t.x0, t.x1, t.top, bottom, t.style, true);
  for (const s of DATA.slabs) fill(s.x0, s.x1, s.top, s.bottom + 1, 'stone', false);
  if (state.D) for (const p of mech('D').active) fill(p.x0, p.x1, p.top, 1, 'stone', true);
  if (!state.E) for (const b of mech('E').blocking) fill(b.x0, b.x1, b.top, 5, 'stone', true);
  const has = (x, r) => m.has(key(x, r)) || (r < bottom);
  const out = [];
  for (const c of m.values()) {
    const above = m.has(key(c.x, c.r + 1)), below = has(c.x, c.r - 1), left = m.has(key(c.x - 1, c.r)), right = m.has(key(c.x + 1, c.r));
    const lr = (s, l, r_, mid) => (!left && !right ? s : !left ? l : !right ? r_ : mid);
    let frame;
    if (!above) frame = c.style === 'grass' ? lr(20, 21, 23, 22) : lr(60, 61, 63, 62);
    else if (!below) frame = lr(140, 141, 143, 142);
    else frame = !left && !right ? 120 : !left ? 121 : !right ? 123 : (c.x + c.r) % 2 ? 5 : 4;
    out.push({ x: c.x, r: c.r, frame });
  }
  return out;
}
export { MECHANISMS };
