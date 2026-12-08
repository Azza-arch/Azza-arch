// D4 (Phase 5): Taman Nombor writes its progress into the unified save ('denai-unified-v1', areas.kids), the same profile the
// adventure uses. No name, age or form is asked or stored. If this page is opened before the adventure ever ran, it first runs
// the same one-time read of legacy keys as the adventure (P1b), so writing here never skips that migration.
// Every write reads the stored profile again first, so a save made in another tab since this page opened is not lost.
import { createStore, blankKids } from '../learn/profile.js';
import { migrateOnce } from '../learn/migrate.js';
import { localDate } from '../learn/mastery.js';
import { adaptPack } from '../learn/items.js';

const safeStorage = () => { try { const s = window.localStorage; s.length; return s; } catch (e) { return { getItem() { throw e; }, setItem() { throw e; }, removeItem() { throw e; }, key() { return null; }, length: 0 }; } };
const keys = s => { const out = []; try { for (let i = 0; i < s.length; i++) out.push(s.key(i)); } catch (e) { /* blocked */ } return out; };
let ready = null;

function open() {
  if (ready) return ready;
  ready = (async () => {
    const storage = safeStorage(), today = localDate(), store = createStore(storage, today);
    if (!store.exists()) {   // first visit to anything: run the legacy migration (it needs the packs to map old item ids to skills)
      const getJSON = async f => { try { return await (await fetch('content/' + f)).json(); } catch (e) { return null; } };
      const index = (await getJSON('index.json')) || { packs: [] };
      const packs = (await Promise.all((Array.isArray(index.packs) ? index.packs : []).map(getJSON))).map(adaptPack).filter(p => p.skill && p.items.length);
      const byId = new Map(packs.flatMap(p => p.items.map(i => [i.id, i])));
      migrateOnce(store, { get: k => storage.getItem(k), keys: keys(storage), today, skillOf: id => { const it = byId.get(id); return it ? { skill: it.skill, band: it.band } : null; } });
    }
    return { storage, today };
  })();
  return ready;
}

// The area as stored now (a blank one if nothing was saved yet).
export async function kidsLoad() {
  try { const { storage, today } = await open(); return createStore(storage, today).load().areas.kids || blankKids(); } catch (e) { return blankKids(); }
}

// Change the area and save it. Returns true when it was kept (false when storage is blocked: the game still plays).
export async function kidsUpdate(fn) {
  try {
    const { storage, today } = await open(), store = createStore(storage, today), p = store.load();
    if (!p.areas.kids) p.areas.kids = blankKids();
    fn(p.areas.kids); p.areas.kids.last = today;
    store.replace(p); return store.save();
  } catch (e) { return false; }
}

// Fold the numbers missed in one game into the stored counts: a miss adds 1; a number caught first time, and not missed anywhere
// in this game, takes 1 off (0 to 9).
export const foldMiss = (stored, missed, firstTry) => {
  const o = { ...stored };
  Object.entries(missed).forEach(([n, c]) => { o[n] = Math.min(9, (o[n] || 0) + c); });
  firstTry.filter(n => !missed[n]).forEach(n => { if (o[n]) o[n]--; if (!o[n]) delete o[n]; });
  return o;
};
