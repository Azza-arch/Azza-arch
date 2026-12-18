// Boot: unified save ('denai-unified-v1'), read-only migration of legacy keys (P1b), and the learning side of the adventure.
// P2b: five Form 1 skills (content/index.json); the gate and Guardian questions come from the scheduler (src/learn/scheduler.js),
// which adds the support triggers (worked example after 2 misses, prerequisite or band 1 after 3).
import { Hooks } from './runtime/hooks.js';
import { Ask } from './learn/ask.js';
import { createStore, KEY } from './learn/profile.js';
import { migrateOnce } from './learn/migrate.js';
import { evaluate, recordLive, localDate } from './learn/mastery.js';
import { adaptPack } from './learn/items.js';
import { createScheduler } from './learn/scheduler.js';
import { WORLDS } from './world/levels/index.js';
import { load as duniaLoad } from './learn/dunia.js';

const P1A_KEY = 'denai-proto-p1a';   // temporary P1a key: removed (it only ever held a checkpoint position)
const LABEL = { belum: 'Belum', mencuba: 'Mencuba', faham: 'Faham', mahir: 'Mahir' };

function safeStorage() {
  try { const s = window.localStorage; s.length; return s; } catch (e) { return { getItem() { throw e; }, setItem() { throw e; }, removeItem() { throw e; }, key() { return null; }, length: 0 }; }
}
function storageKeys(s) { const out = []; try { for (let i = 0; i < s.length; i++) out.push(s.key(i)); } catch (e) { /* blocked */ } return out; }

function showNotice(text) {
  if (!text) return; let el = document.getElementById('notice');
  if (!el) { el = document.createElement('div'); el.id = 'notice'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text;
}

export async function boot() {
  const today = localDate(), storage = safeStorage();
  try { storage.removeItem(P1A_KEY); } catch (e) { /* blocked */ }
  const getJSON = async f => { try { return await (await fetch('content/' + f)).json(); } catch (e) { return null; } };
  const index = (await getJSON('index.json')) || { packs: [] };
  const packs = (await Promise.all((Array.isArray(index.packs) ? index.packs : []).map(getJSON))).map(adaptPack).filter(p => p.skill && p.items.length);
  const bySkill = new Map(packs.map(p => [p.skill, p])), byId = new Map(packs.flatMap(p => p.items.map(i => [i.id, i])));
  const store = createStore(storage, today, { kidsFromDisk: true });   // D4: Taman Nombor owns areas.kids
  const skillOf = id => { const it = byId.get(id); return it ? { skill: it.skill, band: it.band } : null; };
  const mig = migrateOnce(store, { get: k => storage.getItem(k), keys: storageKeys(storage), today, skillOf });
  const profile = store.load();
  showNotice(store.notice);
  const session = Date.now().toString(36); let n = 0;

  // Phase 4: two adventure maps, two save areas. 'denai' (the five-zone map) is new; 'grove' (Lost Grove, ?peta=grove) is unchanged.
  const area = map => (map === 'denai' ? profile.adventure.denai : profile.adventure.grove);
  Hooks.progress = {
    loadCheckpoint: (map = 'grove') => area(map).checkpoint,
    saveCheckpoint(cp, map = 'grove') { area(map).checkpoint = cp.run ? { x: cp.x, y: cp.y, run: cp.run } : { x: cp.x, y: cp.y }; store.save(); },
    clearCheckpoint(map = 'grove') { area(map).checkpoint = null; store.save(); },
    complete(rec, map = 'grove') {   // P2a: a finished run clears the checkpoint and keeps the best time; returns what the results card may say
      const g = area(map), prev = g.best, first = !prev;
      const newTime = !!prev && rec.time < prev.time;
      g.runs = (g.runs || 0) + 1; g.checkpoint = null;
      if (first || newTime) g.best = { time: rec.time, gems: rec.gems, stars: rec.stars, restored: !!rec.restored, date: today };
      const saved = store.save();
      return { saved, first, newTime, bestTime: (g.best || {}).time };
    },
  };
  // the gate and Guardian rotate Tingkatan 1 skills only; a Tingkatan 2 world asks its own skill (pickSkill)
  const sched = createScheduler(packs.filter(p => p.form === 1), skill => profile.mastery[skill], session, today);
  const pending = new Map();   // item id -> scheduler extras for Ask.before
  const pick = () => { const n = sched.next(); if (!n) return null; pending.set(n.item.id, n); return n.item; };
  Hooks.items.pickGate = pick; Hooks.items.pickBoss = pick;
  // Phase 4: a zone asks a question from its own skill (Zone 1 integers, ...). Items not yet answered come first, then the rest in turn.
  const askedNow = new Set();
  Hooks.items.pickSkill = skill => {
    const p = bySkill.get(skill); if (!p) return pick();
    const seen = new Set(((profile.mastery[skill] || {}).evidence || []).map(e => e.item));
    const pool = p.items.filter(i => !askedNow.has(i.id)), list = pool.length ? pool : p.items;
    const it = list.find(i => !seen.has(i.id)) || list[0]; askedNow.add(it.id); return it;
  };
  Hooks.items.byId = id => byId.get(id) || null;
  Ask.before = it => { const n = pending.get(it.id); pending.delete(it.id); return n ? { worked: n.worked, note: n.prerequisiteFor ? 'Asas dahulu: ' + n.prerequisiteTitle : null } : null; };
  Ask.onResult = (it, res) => {
    if (res.skipped || !byId.has(it.id)) return;
    const pack = bySkill.get(it.skill);
    sched.answered(it.skill, res.ok && res.tries === 1 && !res.asked);
    const before = profile.mastery[it.skill] && profile.mastery[it.skill].levelAchieved;
    profile.mastery[it.skill] = recordLive(profile.mastery[it.skill], it, res, { id: `${session}:${n++}`, date: today });
    store.save();
    const r = evaluate(profile.mastery[it.skill], { today });
    const lv = window.__arena && window.__arena.registry;
    if (lv) lv.set('toast', r.levelAchieved !== before ? `${pack.title}: ${LABEL[r.levelAchieved]}` : r.needsReview ? 'Ulang kaji disyorkan' : '');
  };

  Hooks.learning.summary = () => ({   // P2c: what the Kemajuan saya screen shows, straight from the evaluated records
    skills: packs.map(p => { const r = evaluate(profile.mastery[p.skill] || { skill: p.skill, evidence: [] }, { today }); const pre = p.prerequisite && bySkill.get(p.prerequisite);
      return { skill: p.skill, title: p.title, form: p.form || 1, prerequisiteTitle: pre ? pre.title : null, level: r.levelAchieved, needsReview: r.needsReview, reviewDue: r.reviewDue, overdue: r.overdue,
        confidence: r.confidence, distinctTried: r.distinctTried, carriedOver: r.carriedOver, candidate: p.items.every(i => i.status === 'candidate') }; }),
    grove: { best: profile.adventure.grove.best, runs: profile.adventure.grove.runs || 0, checkpoint: profile.adventure.grove.checkpoint },
    worlds: WORLDS.map(w => ({ name: w.WORLD.name, form: w.WORLD.form || 1, skill: w.WORLD.skill, color: w.WORLD.color })), lv: duniaLoad().lv || {},
    kids: (() => { try { const p = createStore(storage, today).load(); return p.areas.kids; } catch (e) { return profile.areas.kids; } })(),   // D4: read fresh (Taman Nombor may have saved since boot)
  });

  // owner review aids (no personal data): the current record and an export of the whole profile
  window.DENAI = {
    key: KEY, migration: mig.ran ? { sources: mig.sources, notes: mig.notes } : null,
    record: (skill = 'ALG.LIN.EQ1') => evaluate(profile.mastery[skill] || { skill, evidence: [] }, { today }),
    skills: () => packs.map(p => ({ skill: p.skill, title: p.title, prerequisite: p.prerequisite, items: p.items.length })),
    exportJSON: () => store.exportJSON(),
  };
}
