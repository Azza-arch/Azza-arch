// Fasa 2 (owner decision, Dec 2026): "Dunia", the Denai home. A meadow the player walks along, with a door for each world
// of the adventure, the Menara Add Math, the Teka harian board and Ulang kaji. Pure rules and storage, no Phaser.
// Worlds are the five zones of the adventure map (world/zones/layout.js); a door starts the run at the start of its zone.
import { LAY, ZONE_SPEC, PUZZLES, PROPS } from '../world/zones/layout.js';

export const KEY = 'denai.dunia.v1';
// which zone each maths puzzle belongs to (a run started at zone i has the puzzles of earlier zones already solved)
export const PUZZLE_ZONE = { gate1: 0, pool: 0, bridge: 1, kstk: 2, scale: 3, fountain: 3, key: 4, balance: 4 };
const SKILL_WORD = { 'NUM.RAT.OP': 'Nombor nisbah', 'NUM.HCF.LCM': 'Faktor dan gandaan', 'RAT.RATIO': 'Nisbah dan kadar', 'ALG.LIN.EQ1': 'Persamaan linear', 'ALG.EXPR': 'Ungkapan algebra' };

export const W = 3400, G = 412, SPAWN_X = 150;
/** Every station along the meadow, left to right. */
export const STATIONS = [
  { id: 'teka', kind: 'link', x: 420, set: 'grass', name: 'Teka harian', sub: 'Satu teka-teki sehari', href: '/denai/teka/?dari=dunia' },
  ...ZONE_SPEC.map((z, i) => ({ id: 'z' + i, kind: 'zone', zone: i, x: 800 + i * 380, name: z.name, sub: SKILL_WORD[z.skill] || '', color: z.color, set: z.set })),
  { id: 'menara', kind: 'link', x: 2780, set: 'stone', name: 'Menara Add Math', sub: 'Laluan Bab 1: Asas hingga KBAT', href: '/denai/hub/#/laluan/t4-1' },
  { id: 'ulang', kind: 'link', x: 3120, set: 'stone', name: 'Ulang kaji', sub: 'Soalan yang pernah salah', href: '/denai/hub/#/ulang-kaji' },
];
// The meadow is a small level, not a flat line: the ground steps up and down one tile between stations, so the doors stand
// at different heights (one tile is an easy jump). h = tiles above the base ground G.
const HEIGHT = { teka: 0, z0: 0, z1: 1, z2: 2, z3: 1, z4: 0, menara: 0, ulang: 0 };
export const SEGMENTS = (() => {
  // each station owns the ground from the midpoint before it to the midpoint after it, in its own ground type (set)
  const out = [{ x0: -200, x1: 0, h: 0, set: STATIONS[0].set }]; let x = 0;
  STATIONS.forEach((s, i) => { const nx = STATIONS[i + 1]; const x1 = nx ? Math.round((s.x + nx.x) / 2 / 64) * 64 : W + 200; out.push({ x0: x, x1, h: HEIGHT[s.id] || 0, set: s.set }); x = x1; });
  // merge neighbours of the same height and ground (one run, no seam)
  return out.reduce((a, g) => { const l = a[a.length - 1]; if (l && l.h === g.h && l.set === g.set && l.x1 === g.x0) l.x1 = g.x1; else a.push({ ...g }); return a; }, []);
})();
const segAt = x => SEGMENTS.find(g => x >= g.x0 && x < g.x1) || SEGMENTS[SEGMENTS.length - 1];
export const heightAt = x => segAt(x).h;
export const setAt = x => segAt(x).set;
/** Props along the meadow: each one in the ground type it stands on, never in front of a station or at a step. */
export const PROPS_AT = (() => {
  const out = [];
  SEGMENTS.forEach((g, gi) => {
    const f = PROPS[g.set] || PROPS.grass;
    for (let x = Math.max(g.x0, -160) + 56, k = gi; x < g.x1 - 48; x += 46) {
      if (STATIONS.some(s => Math.abs(s.x - x) < 120) || x < SPAWN_X + 10 && x > SPAWN_X - 110) continue;
      if (out.some(o => Math.abs(o.x - x) < 130)) continue;   // spaced out, plain ground between
      out.push({ x, frame: f[k++ % f.length], set: g.set });
    }
  });
  return out;
})();
export const groundY = x => G - heightAt(x) * 64;
export const REACH = 70;
/** The station the player stands at (within REACH of its centre), or null. */
export const stationAt = x => STATIONS.find(s => Math.abs(s.x - x) <= REACH) || null;

export const zoneOf = x => { let z = 0; LAY.zones.forEach(([x0], i) => { if (x >= x0) z = i; }); return z; };

// ---------- progress ----------
export const blank = () => ({ v: 1, reached: 0, done: [], last: null });
export function clean(s) {
  const o = blank(); if (!s || typeof s !== 'object' || s.v !== 1) return o;
  o.reached = Number.isInteger(s.reached) ? Math.max(0, Math.min(ZONE_SPEC.length - 1, s.reached)) : 0;
  o.done = [...new Set((Array.isArray(s.done) ? s.done : []).filter(n => Number.isInteger(n) && n >= 0 && n < ZONE_SPEC.length))].sort((a, b) => a - b);
  o.last = Number.isInteger(s.last) && s.last >= 0 && s.last < ZONE_SPEC.length ? s.last : null;
  return o;
}
/** The run reached zone i: earlier zones are done. */
export function reach(s, i) {
  const done = new Set(s.done); for (let k = 0; k < i; k++) done.add(k);
  return { ...s, reached: Math.max(s.reached, i), done: [...done].sort((a, b) => a - b) };
}
/** The whole map was finished (the Guardian): every zone is done. */
export const finishAll = s => ({ ...s, reached: ZONE_SPEC.length - 1, done: ZONE_SPEC.map((_, i) => i) });

/** State of each zone door: done, open or locked. `savedX` (a saved checkpoint) also counts as reached. */
export function doors(s, savedX = null) {
  const st = savedX != null ? reach(s, zoneOf(savedX)) : s;
  return ZONE_SPEC.map((_, i) => (st.done.includes(i) ? 'done' : i === 0 || i <= st.reached || st.done.includes(i - 1) ? 'open' : 'locked'));
}
/** The door to suggest: the first open one that is not done (else the last done). */
export function nextDoor(states) { const i = states.indexOf('open'); return i >= 0 ? i : states.lastIndexOf('done'); }

/** The checkpoint a run started at zone i begins from (null for zone 0: the normal start). */
export function zoneStart(i) {
  if (!i) return null;
  const [x, y] = LAY.cps[i];
  return { x, y: y - 50, run: { solved: PUZZLES.filter(n => PUZZLE_ZONE[n] < i), gems: [] } };
}

// ---------- storage (browser) ----------
const LS = () => { try { const s = window.localStorage; s.length; return s; } catch (e) { return null; } };
export function load() { let raw = null; try { raw = JSON.parse(LS()?.getItem(KEY) || 'null'); } catch (e) { raw = null; } return clean(raw); }
export function save(s) { try { LS()?.setItem(KEY, JSON.stringify(clean(s))); } catch (e) { /* private mode: the game still plays */ } }
export const update = fn => { const s = fn(load()); save(s); return s; };
