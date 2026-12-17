// Fasa 2 (owner decision, Dec 2026): "Dunia", the Denai home. A meadow the player walks along, with a door for each world
// of the adventure, the Menara Add Math, the Teka harian board and Ulang kaji. Pure rules and storage, no Phaser.
// Worlds are the five zones of the adventure map (world/zones/layout.js); a door starts the run at the start of its zone.
import { LAY, ZONE_SPEC, PUZZLES, PROPS } from '../world/zones/layout.js';
import { worldOf, levelsOf, levelCount, PER_WORLD } from '../world/levels/index.js';

export const KEY = 'denai.dunia.v1';
// which zone each maths puzzle belongs to (a run started at zone i has the puzzles of earlier zones already solved)
export const PUZZLE_ZONE = { gate1: 0, pool: 0, bridge: 1, kstk: 2, scale: 3, fountain: 3, key: 4, balance: 4 };
const SKILL_WORD = { 'NUM.RAT.OP': 'Nombor nyata', 'NUM.HCF.LCM': 'Faktor dan gandaan', 'RAT.RATIO': 'Nisbah, kadar dan perkadaran', 'ALG.LIN.EQ1': 'Persamaan dan ketaksamaan', 'ALG.EXPR': 'Ungkapan algebra' };

export const W = 3400, G = 412, SPAWN_X = 150;
/** Every station along the meadow, left to right. */
export const STATIONS = [
  { id: 'misi', kind: 'misi', x: 380, set: 'grass', name: 'Misi harian', sub: 'Tiga misi kecil setiap hari' },
  { id: 'teka', kind: 'link', x: 600, set: 'grass', name: 'Teka harian', sub: 'Satu teka-teki sehari', href: '/denai/teka/?dari=dunia' },
  ...ZONE_SPEC.map((z, i) => ({ id: 'z' + i, kind: 'zone', zone: i, x: 800 + i * 380, name: z.name, sub: SKILL_WORD[z.skill] || '', color: z.color, set: z.set })),
  { id: 't2', kind: 'region', region: 2, x: 2550, set: 'grass', name: 'Tingkatan 2', sub: 'Pola, algebra, graf dan data' },
  { id: 'menara', kind: 'link', x: 2780, set: 'stone', name: 'Menara Add Math', sub: 'Laluan Bab 1: Asas hingga KBAT', href: '/denai/hub/#/laluan/t4-1' },
  { id: 'ulang', kind: 'link', x: 3120, set: 'stone', name: 'Ulang kaji', sub: 'Soalan yang pernah salah', href: '/denai/hub/#/ulang-kaji' },
];
// The meadow is a small level, not a flat line: the ground steps up and down one tile between stations, so the doors stand
// at different heights (one tile is an easy jump). h = tiles above the base ground G.
const HEIGHT = { misi: 0, teka: 0, z0: 0, z1: 1, z2: 2, z3: 1, z4: 0, t2: 0, menara: 0, ulang: 0 };
export const REACH = 70;

/** A walkable map of stations: each station owns the ground from the midpoint before it to the midpoint after it, at its own
 *  height and in its own ground type (set); props stand only on their own ground, never in front of a station. */
export function makeMap(stations, height, w, spawnX = SPAWN_X) {
  const out = [{ x0: -200, x1: 0, h: 0, set: stations[0].set }]; let x = 0;
  stations.forEach((s, i) => { const nx = stations[i + 1]; const x1 = nx ? Math.round((s.x + nx.x) / 2 / 64) * 64 : w + 200; out.push({ x0: x, x1, h: height[s.id] || 0, set: s.set }); x = x1; });
  // merge neighbours of the same height and ground (one run, no seam)
  const segments = out.reduce((a, g) => { const l = a[a.length - 1]; if (l && l.h === g.h && l.set === g.set && l.x1 === g.x0) l.x1 = g.x1; else a.push({ ...g }); return a; }, []);
  const segAt = x => segments.find(g => x >= g.x0 && x < g.x1) || segments[segments.length - 1];
  const heightAt = x => segAt(x).h, groundY = x => G - heightAt(x) * 64, setAt = x => segAt(x).set;
  const props = [];
  segments.forEach((g, gi) => {
    const f = PROPS[g.set] || PROPS.grass;
    for (let x = Math.max(g.x0, -160) + 56, k = gi; x < g.x1 - 48; x += 46) {
      if (stations.some(s => Math.abs(s.x - x) < 120) || (x < spawnX + 10 && x > spawnX - 110)) continue;
      if (props.some(o => Math.abs(o.x - x) < 130)) continue;   // spaced out, plain ground between
      props.push({ x, frame: f[k++ % f.length], set: g.set });
    }
  });
  return { W: w, STATIONS: stations, SEGMENTS: segments, PROPS_AT: props, SPAWN_X: spawnX, heightAt, groundY, setAt,
    stationAt: x => stations.find(s => Math.abs(s.x - x) <= REACH) || null };
}
export const MEADOW = makeMap(STATIONS, HEIGHT, W);

// Fasa B / Fasa D: a meadow per Tingkatan from 2 on, behind a 'region' door (Tingkatan 2 on the first meadow, Tingkatan 3 at the
// end of the Tingkatan 2 meadow). Five worlds planned each (KSSM); a world whose levels file exists (world/levels/index.js,
// WORLD.form) has a door, the others stand as 'Akan datang' signs. Worlds 6-10 = index 5-9 (T2), 11-15 = index 10-14 (T3).
export const T2_PLAN = [
  { name: 'Lembah Pola', sub: 'Pola dan jujukan' },
  { name: 'Bengkel Algebra', sub: 'Pemfaktoran dan rumus algebra' },
  { name: 'Bukit Graf', sub: 'Koordinat, graf dan kecerunan' },
  { name: 'Landasan Laju', sub: 'Laju dan pecutan' },
  { name: 'Pulau Data', sub: 'Statistik dan kebarangkalian' },
];
export const T3_PLAN = [
  { name: 'Gua Indeks', sub: 'Indeks dan bentuk piawai' },
  { name: 'Pasar Wang', sub: 'Matematik pengguna: simpanan, pelaburan dan kredit' },
  { name: 'Menara Trigo', sub: 'Lukisan berskala dan nisbah trigonometri' },
  { name: 'Taman Bulatan', sub: 'Sudut dan tangen bagi bulatan' },
  { name: 'Lembah Lokus', sub: 'Pelan, dongakan dan lokus' },
];
export const REGIONS = {
  2: { first: 5, plan: T2_PLAN, name: 'Tingkatan 2', back: 'Kembali ke Tingkatan 1', backSub: 'Padang Dunia 1 hingga 5', next: 3, nextSub: 'Indeks, wang, trigonometri dan bulatan' },
  3: { first: 10, plan: T3_PLAN, name: 'Tingkatan 3', back: 'Kembali ke Tingkatan 2', backSub: 'Padang Dunia 6 hingga 10' },
};
export const T2_FIRST = REGIONS[2].first;
function regionMap(r) {
  const R = REGIONS[r], last = 600 + (R.plan.length - 1) * 380;
  const st = [
    { id: 'keluar', kind: 'back', x: 240, set: 'grass', name: R.back, sub: R.backSub },
    ...R.plan.map((p, i) => {
      const w = R.first + i, W = worldOf(w);
      return { id: 'w' + w, kind: W ? 'world' : 'soon', world: w, x: 600 + i * 380, set: W ? W.set : 'grass', name: W ? W.name : p.name, sub: p.sub, color: W ? W.color : null };
    }),
    ...(R.next ? [{ id: 't' + R.next, kind: 'region', region: R.next, x: last + 400, set: 'stone', name: REGIONS[R.next].name, sub: R.nextSub }] : []),
  ];
  const h = { keluar: 0 }; [0, 1, 2, 1, 0].forEach((v, i) => { h['w' + (R.first + i)] = v; });
  return makeMap(st, h, R.next ? last + 780 : last + 380, 240);
}
export const T2_STATIONS = regionMap(2).STATIONS;
export const MEADOWS = { 2: regionMap(2), 3: regionMap(3) };
export const T2_MEADOW = MEADOWS[2], T3_MEADOW = MEADOWS[3];
/** State of each world door of a region: done (every level has stars), open (the first, or after a done world), locked, or soon. */
export function regionStates(s, r) {
  const R = REGIONS[r];
  return R.plan.map((_, i) => {
    const w = R.first + i; if (!worldOf(w)) return 'soon';
    const doneW = k => levelCount(k) > 0 && Object.keys((s.lv && s.lv[k]) || {}).length >= levelCount(k);
    return doneW(w) ? 'done' : i === 0 || doneW(w - 1) ? 'open' : 'locked';
  });
}
export const t2States = s => regionStates(s, 2);
export const { SEGMENTS, PROPS_AT, heightAt, groundY, setAt, stationAt } = MEADOW;

// The room behind a world's door: a numbered door for each level, the whole long map ("Peta penuh", from this world's zone) and
// the way back. All on the world's own ground type. One room per world that has levels (world/levels/index.js).
export const ROOM_W = 3240;
const rooms = {};
export function roomOf(w) {
  if (rooms[w]) return rooms[w];
  const W = worldOf(w); if (!W) return null; const L = levelsOf(w), set = W.set;
  const t2 = W.form >= 2;   // a Tingkatan 2 or 3 world: back to its own meadow, and no long map
  return (rooms[w] = makeMap([
    { id: 'keluar', kind: 'back', x: 240, set, name: t2 ? `Kembali ke Tingkatan ${W.form}` : 'Kembali ke Dunia', sub: t2 ? `Padang Tingkatan ${W.form}` : 'Peta semua dunia' },
    ...L.map((l, i) => ({ id: 'l' + l.n, kind: 'level', level: l.n, x: 560 + i * 300, set, name: `Tahap ${l.n}: ${l.name}`, sub: l.hint })),
    ...(t2 ? [] : [{ id: 'penuh', kind: 'zone', zone: w, x: 560 + L.length * 300 + 40, set, name: 'Peta penuh', sub: w ? `Peta panjang dari Zon ${w + 1}` : 'Lima zon dalam satu perjalanan panjang' }]),
  ], { keluar: 0, l1: 0, l2: 0, l3: 1, l4: 1, l5: 2, l6: 1, l7: 1, l8: 2, penuh: 1 }, ROOM_W, 240));
}
export const ROOM = roomOf(0);

export const zoneOf = x => { let z = 0; LAY.zones.forEach(([x0], i) => { if (x >= x0) z = i; }); return z; };

// ---------- progress ----------
export const blank = () => ({ v: 1, reached: 0, done: [], last: null, lv: {}, lastLevel: null });
export function clean(s) {
  const o = blank(); if (!s || typeof s !== 'object' || s.v !== 1) return o;
  o.reached = Number.isInteger(s.reached) ? Math.max(0, Math.min(ZONE_SPEC.length - 1, s.reached)) : 0;
  o.done = [...new Set((Array.isArray(s.done) ? s.done : []).filter(n => Number.isInteger(n) && n >= 0 && n < ZONE_SPEC.length))].sort((a, b) => a - b);
  o.last = Number.isInteger(s.last) && s.last >= 0 && s.last < ZONE_SPEC.length ? s.last : null;
  // lv: { world: { level: best stars 1-3 } } (a level is done once it has stars)
  if (s.lv && typeof s.lv === 'object') Object.keys(s.lv).forEach(w => {
    if (!/^[0-9]{1,2}$/.test(w) || !levelCount(+w) || !s.lv[w] || typeof s.lv[w] !== 'object') return; const m = {};
    Object.keys(s.lv[w]).forEach(n => { const v = s.lv[w][n]; if (/^[1-8]$/.test(n) && +n <= levelCount(+w) && Number.isInteger(v) && v >= 1 && v <= 3) m[n] = v; });
    if (Object.keys(m).length) o.lv[w] = m;
  });
  o.lastLevel = Number.isInteger(s.lastLevel) && s.lastLevel >= 1 && s.lastLevel <= PER_WORLD ? s.lastLevel : null;
  return o;
}
/** Each level of world w: done (has stars), open (the first, or the one after a done level) or locked. */
export function levelStates(s, w = 0) {
  const m = (s.lv && s.lv[w]) || {};
  return Array.from({ length: levelCount(w) }, (_, i) => (m[i + 1] ? 'done' : i === 0 || m[i] ? 'open' : 'locked'));
}
export const levelStarsOf = (s, w, n) => ((s.lv && s.lv[w]) || {})[n] || 0;
/** A level finished with `stars`: keep the best; all levels done finishes the world (its next door opens). */
export function finishLevel(s, w, n, stars) {
  const m = { ...((s.lv && s.lv[w]) || {}) }; m[n] = Math.max(m[n] || 0, Math.max(1, Math.min(3, stars)));
  let o = { ...s, lv: { ...(s.lv || {}), [w]: m }, lastLevel: n };
  if (w < ZONE_SPEC.length && Object.keys(m).length >= levelCount(w) && !o.done.includes(w)) o = { ...o, done: [...o.done, w].sort((a, b) => a - b), reached: Math.max(o.reached, Math.min(ZONE_SPEC.length - 1, w + 1)) };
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
