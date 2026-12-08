// DENAI shop (owner decisions M2, M3 in denai/MONETISATION-PLAN.md): one "DENAI Penuh" pass bought once, plus cosmetics only.
// Cosmetics never change play or answers. Colours are a hue turn of the green character (the same turn in the game, Phaser
// colour matrix, and in the shop preview, CSS hue-rotate), trails reuse the particle pack, so no new art is needed.
// Payment is not built: checkout() is the one place a real FPX payment will plug in. Until then only a test mode on
// local and preview hosts can grant items, so nobody on the live site can get the pass for free.
export const CATALOG = [
  { id: 'penuh', kind: 'pass', name: 'DENAI Penuh', price: 1490, desc: 'Tenaga tanpa had, selamanya. Sekali bayar, tiada langganan.' },
  { id: 'warna-asal', kind: 'skin', name: 'Hijau asal', price: 0, hue: 0 },
  { id: 'warna-laut', kind: 'skin', name: 'Biru laut', price: 290, hue: 70 },
  { id: 'warna-senja', kind: 'skin', name: 'Ungu senja', price: 290, hue: 130 },
  { id: 'warna-bara', kind: 'skin', name: 'Bara', price: 290, hue: 190 },
  { id: 'warna-emas', kind: 'skin', name: 'Emas', price: 390, hue: -110 },
  { id: 'jejak-tiada', kind: 'trail', name: 'Tiada jejak', price: 0 },
  { id: 'jejak-bintang', kind: 'trail', name: 'Jejak bintang', price: 290, particle: 'star_01', tint: 0xFFE27A, css: '#FFE27A' },
  { id: 'jejak-gelembung', kind: 'trail', name: 'Jejak gelembung', price: 290, particle: 'circle_03', tint: 0x9FE8FF, css: '#9FE8FF' },
  { id: 'jejak-api', kind: 'trail', name: 'Jejak api', price: 390, particle: 'spark_01', tint: 0xFF8A3D, css: '#FF8A3D' },
];
export const KEY = 'denai.shop.v1';
const BY = Object.fromEntries(CATALOG.map(c => [c.id, c]));
export const item = id => BY[id] || null;
const DEFAULT = { owned: [], skin: 'warna-asal', trail: 'jejak-tiada' };

/** "RM14.90" / "Percuma" from a price in sen. */
export const rm = sen => sen ? 'RM' + (sen / 100).toFixed(2) : 'Percuma';

/** A clean state from anything stored: only known items, equipped items must be owned. */
export function clean(s) {
  const o = s && typeof s === 'object' ? s : {};
  const owned = [...new Set((Array.isArray(o.owned) ? o.owned : []).filter(id => BY[id] && BY[id].price > 0))];
  const st = { owned, skin: DEFAULT.skin, trail: DEFAULT.trail };
  if (owns(st, o.skin) && BY[o.skin].kind === 'skin') st.skin = o.skin;
  if (owns(st, o.trail) && BY[o.trail].kind === 'trail') st.trail = o.trail;
  return st;
}
export const owns = (s, id) => !!BY[id] && (BY[id].price === 0 || s.owned.includes(id));
export const grant = (s, id) => (BY[id] && !owns(s, id) ? { ...s, owned: [...s.owned, id] } : s);
export function equip(s, id) {
  const it = BY[id]; if (!it || !owns(s, id) || it.kind === 'pass') return s;
  return { ...s, [it.kind]: id };
}

// ---- storage (browser) ----
const LS = () => { try { return window.localStorage; } catch { return null; } };
export function load() { let raw = null; try { raw = JSON.parse(LS()?.getItem(KEY) || 'null'); } catch { raw = null; } return clean(raw); }
export function save(s) { try { LS()?.setItem(KEY, JSON.stringify(clean(s))); } catch { /* private mode */ } }
export const hasPass = () => owns(load(), 'penuh');
/** What the game draws: { hue, trail } */
export function looks(s = load()) { return { hue: item(s.skin).hue || 0, trail: s.trail === 'jejak-tiada' ? null : item(s.trail) }; }

/** Test mode: only on local and preview hosts, never on the live domain. */
export function testMode(loc = (typeof location !== 'undefined' ? location : null)) {
  if (!loc) return false;
  const host = loc.hostname || '', local = ['localhost', '127.0.0.1'].includes(host) || host.endsWith('.pages.dev');
  return local && /(?:^|[?&])kedai=uji(?:&|$)/.test(loc.search || '');
}

/**
 * Buy an item. Resolves { ok, state, reason }. Real payment (FPX) is not built: outside test mode it resolves
 * { ok: false, reason: 'closed' } and nothing changes.
 */
export async function checkout(id) {
  const s = load(); if (!BY[id]) return { ok: false, state: s, reason: 'unknown' };
  if (owns(s, id)) return { ok: true, state: s, reason: 'owned' };
  if (!testMode()) return { ok: false, state: s, reason: 'closed' };
  const n = grant(s, id); save(n); return { ok: true, state: n, reason: 'test' };
}
