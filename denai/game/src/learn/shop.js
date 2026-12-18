// DENAI shop (owner decisions M2, M3, M10 in denai/MONETISATION-PLAN.md): one "DENAI Penuh" pass bought once with money,
// and cosmetics bought only with permata (gems) collected in the levels (M10: no real money for cosmetics).
// Cosmetics never change play or answers. Characters are the five Kenney New Platformer Pack aliens (CC0; same frames and
// body, only the art differs), trails reuse the particle pack.
// Permata: each gem collected in a finished level adds 1 to the wallet, the secret gem adds 5 (credit() from complete()).
// The wallet lives in the same saved state (denai.shop.v1), so it moves with the cloud save.
// Payment for DENAI Penuh (owner decision M6): the parent transfers to the owner's account and uploads the receipt; the owner approves in
// Telegram and the item comes back from the server (mergeOwned). The test mode on local and preview hosts still grants
// items for free, so the shop can be checked without paying.
export const CATALOG = [
  { id: 'penuh', kind: 'pass', name: 'DENAI Penuh', price: 1490, desc: 'Tenaga tanpa had, selamanya. Sekali bayar, tiada langganan.' },
  // Pakej A (owner, Dec 2026): all five characters are free and chosen on the first play (pick screen); Kedai keeps them so the
  // choice can change. Krim (the beige explorer in a helmet) is the default before a choice is made.
  { id: 'watak-krim', kind: 'skin', name: 'Krim', price: 0, who: 'beige' },
  { id: 'watak-hijau', kind: 'skin', name: 'Hijau', price: 0, who: 'green' },
  { id: 'watak-ungu', kind: 'skin', name: 'Ungu', price: 0, who: 'purple' },
  { id: 'watak-merah', kind: 'skin', name: 'Merah jambu', price: 0, who: 'pink' },
  { id: 'watak-kuning', kind: 'skin', name: 'Kuning', price: 0, who: 'yellow' },
  { id: 'jejak-tiada', kind: 'trail', name: 'Tiada jejak', price: 0 },
  { id: 'jejak-bintang', kind: 'trail', name: 'Jejak bintang', price: 0, gems: 30, particle: 'star_01', tint: 0xFFE27A, css: '#FFE27A' },
  { id: 'jejak-gelembung', kind: 'trail', name: 'Jejak gelembung', price: 0, gems: 30, particle: 'circle_03', tint: 0x9FE8FF, css: '#9FE8FF' },
  { id: 'jejak-api', kind: 'trail', name: 'Jejak api', price: 0, gems: 50, particle: 'spark_01', tint: 0xFF8A3D, css: '#FF8A3D' },
  // Pakej B (Dec 2026): prices climb so permata keep a use through all of Tingkatan 1-3 (about 14 permata a level).
  { id: 'jejak-awan', kind: 'trail', name: 'Jejak awan', price: 0, gems: 100, particle: 'smoke_01', tint: 0xFFFFFF, blend: 'NORMAL', size: 0.5, css: '#E8F1FF' },
  { id: 'jejak-pelangi', kind: 'trail', name: 'Jejak pelangi', price: 0, gems: 250, particle: 'star_01', tint: [0xFF6B6B, 0xFFD93D, 0x6BCB77, 0x4D96FF, 0xB980F0], css: 'linear-gradient(90deg,#FF6B6B,#FFD93D,#6BCB77,#4D96FF)' },
  // Teman: a small friend in a bubble that floats after the player (Kenney fish and frog, never used as level enemies in a
  // bubble). Only looks: no collision, no help in play.
  { id: 'teman-tiada', kind: 'pet', name: 'Tiada teman', price: 0 },
  { id: 'teman-ikan', kind: 'pet', name: 'Ikan kuning', price: 0, gems: 60, frames: ['fish_yellow_swim_a', 'fish_yellow_swim_b'] },
  { id: 'teman-ikan-ungu', kind: 'pet', name: 'Ikan ungu', price: 0, gems: 150, frames: ['fish_purple_up', 'fish_purple_down'] },
  { id: 'teman-katak', kind: 'pet', name: 'Katak kecil', price: 0, gems: 300, frames: ['frog_idle', 'frog_rest'] },
];
export const KEY = 'denai.shop.v1';
const BY = Object.fromEntries(CATALOG.map(c => [c.id, c]));
export const item = id => BY[id] || null;
const DEFAULT = { owned: [], skin: 'watak-krim', trail: 'jejak-tiada', pet: 'teman-tiada', gems: 0, picked: false };
const GEM_MAX = 99999;
/** Items that cost nothing (the default character and "no trail"). */
export const free = it => !!it && !it.price && !it.gems;

/** "RM14.90" / "Percuma" from a price in sen. */
export const rm = sen => sen ? 'RM' + (sen / 100).toFixed(2) : 'Percuma';

/** A clean state from anything stored: only known items, equipped items must be owned. */
export function clean(s) {
  const o = s && typeof s === 'object' ? s : {};
  const owned = [...new Set((Array.isArray(o.owned) ? o.owned : []).filter(id => BY[id] && !free(BY[id])))];
  const g = Math.floor(Number(o.gems));
  const st = { owned, skin: DEFAULT.skin, trail: DEFAULT.trail, pet: DEFAULT.pet, gems: Number.isFinite(g) ? Math.max(0, Math.min(GEM_MAX, g)) : 0, picked: o.picked === true };
  if (owns(st, o.skin) && BY[o.skin].kind === 'skin') st.skin = o.skin;
  if (owns(st, o.trail) && BY[o.trail].kind === 'trail') st.trail = o.trail;
  if (owns(st, o.pet) && BY[o.pet].kind === 'pet') st.pet = o.pet;
  return st;
}
/** The pick screen: wear a character and remember that the player chose (the screen does not come back by itself). */
export const pick = (s, id) => ({ ...equip(s, id), picked: true });
export const SKINS = CATALOG.filter(c => c.kind === 'skin');
export const owns = (s, id) => !!BY[id] && (free(BY[id]) || s.owned.includes(id));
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
/** What the game draws: { who (Kenney character colour), trail, pet } */
export function looks(s = load()) { return { who: item(s.skin).who, trail: s.trail === 'jejak-tiada' ? null : item(s.trail), pet: s.pet === 'teman-tiada' ? null : item(s.pet) }; }

/** Permata earned from a finished level: 1 per gem, 5 for the secret gem (counted once in gems). */
export const earned = (gems, secret) => Math.max(0, Math.floor(Number(gems) || 0)) + (secret ? 4 : 0);
/** Adds permata to the wallet; returns the new state. */
export function credit(n, s = load()) {
  const add = Math.max(0, Math.floor(Number(n) || 0)); if (!add) return s;
  const st = clean({ ...s, gems: s.gems + add }); save(st); return st;
}
/** Buys a cosmetic with permata. Resolves { ok, state, reason: 'owned' | 'bought' | 'short' | 'money' | 'unknown', need }. */
export function spend(id, s = load()) {
  const it = BY[id]; if (!it) return { ok: false, state: s, reason: 'unknown' };
  if (owns(s, id)) return { ok: true, state: s, reason: 'owned' };
  if (!it.gems) return { ok: false, state: s, reason: 'money' };
  if (s.gems < it.gems) return { ok: false, state: s, reason: 'short', need: it.gems - s.gems };
  const st = equip({ ...grant(s, id), gems: s.gems - it.gems }, id); save(st); return { ok: true, state: st, reason: 'bought' };
}

/** Items the server says this family owns are added to the device (never removed: test-mode items stay). */
export function mergeOwned(ids, s = load()) {
  let n = s; for (const id of Array.isArray(ids) ? ids : []) n = grant(n, id);
  if (n !== s) save(n);
  return n;
}

/** Test mode: only on local and preview hosts, never on the live domain. */
export function testMode(loc = (typeof location !== 'undefined' ? location : null)) {
  if (!loc) return false;
  const host = loc.hostname || '', local = ['localhost', '127.0.0.1'].includes(host) || host.endsWith('.pages.dev');
  return local && /(?:^|[?&])kedai=uji(?:&|$)/.test(loc.search || '');
}

/**
 * Test-mode purchase. Resolves { ok, state, reason }. Outside test mode it resolves { ok: false, reason: 'closed' } and
 * nothing changes: real purchases go through the transfer dialog (ui/pay-dialog.js) and the owner's approval.
 */
export async function checkout(id) {
  const s = load(); if (!BY[id]) return { ok: false, state: s, reason: 'unknown' };
  if (owns(s, id)) return { ok: true, state: s, reason: 'owned' };
  if (!testMode()) return { ok: false, state: s, reason: 'closed' };
  const n = grant(s, id); save(n); return { ok: true, state: n, reason: 'test' };
}
