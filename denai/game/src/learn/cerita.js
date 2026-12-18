// DENAI lore (cerita): which story scenes have played, so each plays once. Pure rules and storage, no Phaser.
// Its own key: denai.dunia.v1 (world progress) is never touched.
//   seen: { intro, putus, penutup }: the one-off scenes already watched (or skipped)
//   cantum: worlds whose denai piece has already joined back on the denai map (scene 4)
//   pos: the world the traveller last stood at on the denai map (scene 3); denai.dunia.v1 keeps only Tingkatan 1 there
export const KEY = 'denai.cerita.v1';
export const SCENES = ['intro', 'putus', 'penutup'];
export const WORLDS = 13;

export const blank = () => ({ v: 1, seen: {}, cantum: [], pos: 0 });
export function clean(s) {
  const o = blank(); if (!s || typeof s !== 'object' || s.v !== 1) return o;
  if (s.seen && typeof s.seen === 'object') SCENES.forEach(k => { if (s.seen[k] === true) o.seen[k] = true; });
  o.cantum = [...new Set((Array.isArray(s.cantum) ? s.cantum : []).filter(n => Number.isInteger(n) && n >= 0 && n < WORLDS))].sort((a, b) => a - b);
  o.pos = Number.isInteger(s.pos) && s.pos >= 0 && s.pos < WORLDS ? s.pos : 0;
  return o;
}
export const seen = (s, k) => !!clean(s).seen[k];
export const markSeen = (s, k) => (SCENES.includes(k) ? { ...clean(s), seen: { ...clean(s).seen, [k]: true } } : clean(s));

// ---------- storage (browser) ----------
const LS = () => { try { const s = window.localStorage; s.length; return s; } catch (e) { return null; } };
export function load() { let raw = null; try { raw = JSON.parse(LS()?.getItem(KEY) || 'null'); } catch (e) { raw = null; } return clean(raw); }
export function save(s) { try { LS()?.setItem(KEY, JSON.stringify(clean(s))); } catch (e) { /* private mode: the story may play again */ } }
export const update = fn => { const s = fn(load()); save(s); return s; };

/** ?cerita=<scene> asks for a scene now (trailer recording, owners). Automated browsers never get a scene on their own. */
export const asked = () => { try { const m = /[?&]cerita=([a-z]+)/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } };
export const auto = () => { try { return !navigator.webdriver; } catch (e) { return true; } };

// ---------- the denai map (scene 3 "Peta denai", scene 4 "Denai bercantum") ----------
// 13 worlds on one denai, in three rows on a 960 x 540 frame: Tingkatan 1 (worlds 1-5) along the bottom left to right, a ladder
// up, Tingkatan 2 (6-10) right to left, a ladder up, Tingkatan 3 (11-13) left to right to Menara Trigo. piece w = the stretch of
// denai that leads INTO world w (world 1's comes in from the kampung on the left edge); it is whole once world w's boss is beaten.
export const ROWS = [450, 310, 170];
export const NODES = [
  ...[120, 300, 480, 660, 840].map(x => ({ x, y: ROWS[0] })),
  ...[840, 660, 480, 300, 120].map(x => ({ x, y: ROWS[1] })),
  ...[120, 340, 600].map(x => ({ x, y: ROWS[2] })),
];
/** The stretch of denai into world w: from (x0, y0) to (x1, y1); 'h' a bridge along a row, 'v' a ladder up between rows. */
export function piece(w) {
  const b = NODES[w], a = w ? NODES[w - 1] : { x: -20, y: b.y };
  return a.y === b.y ? { kind: 'h', x0: a.x, y0: a.y, x1: b.x, y1: b.y } : { kind: 'v', x0: a.x, y0: a.y, x1: b.x, y1: b.y };
}
/** The worlds the traveller passes, from world `from` to world `to` (both ends included). */
export function path(from, to) {
  const f = Math.max(0, Math.min(WORLDS - 1, from | 0)), t = Math.max(0, Math.min(WORLDS - 1, to | 0)), d = t >= f ? 1 : -1, out = [];
  for (let w = f; ; w += d) { out.push(w); if (w === t) break; }
  return out;
}
/** Is world w's denai piece whole? Its boss is beaten = its last level has stars (denai.dunia.v1 lv, read only). */
export const joined = (prog, w, last = 8) => !!(prog && prog.lv && prog.lv[w] && prog.lv[w][last]);
export const addCantum = (s, ws) => ({ ...clean(s), cantum: [...new Set([...clean(s).cantum, ...ws])].filter(n => Number.isInteger(n) && n >= 0 && n < WORLDS).sort((a, b) => a - b) });
export const setPos = (s, w) => ({ ...clean(s), pos: Math.max(0, Math.min(WORLDS - 1, w | 0)) });
