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
