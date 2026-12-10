// DENAI journey: a READ-ONLY view of what exists and what this browser has done, for Home and Play.
// Nothing here writes a save, adds a key or repeats an unlock rule:
//   content facts  ← level registry, Main berdua zone list, DSKP curriculum, note publication status
//   Solo progress  ← the game's own menu progress view (menu/progress.js) and registry (as the game menu uses them)
//   Learning       ← the Hub's own record (denai-hub-progress-v1), cleaned by the Hub's own sanitiser
// No numbers are estimated: if a source cannot be read, that part is simply left out.
import { LEVELS } from '/app/addmath/denai/src/v14/levels/registry.js';
import { WORLDS, worldOneLevels, worldTwoLevels, worldThreeLevels, currentLevel } from '/app/addmath/denai/src/v14/menu/progress.js';
import { CURRICULUM } from '/app/addmath/src/content/curriculum.js';
import { NOTE_STATUS } from '/app/addmath/src/content/notes/index.js';
import { sanitizeState } from '/denai/hub/js/core/store.js';
import { HUB } from '/denai/hub/js/core/keys.js';

export const GAME = '/app/addmath/denai/';
// Main berdua (/denai/game/berdua.html) plays these zones of the five-zone game; the server level is 'z1-coop'.
const COOP_ZONES = [{ level: 'Zon 1', name: 'Pinggir Hutan' }];
const localPreview = ['localhost', '127.0.0.1', 'azza-arch.test'].includes(location.hostname); // same rule as game.js

/** Verified content counts, counted from the registries (never typed by hand). */
export function facts() {
  const ready = LEVELS.filter((l) => l.ready);
  const worlds = new Set(ready.map((l) => l.id.split('-')[0]));
  const published = CURRICULUM.filter((c) => NOTE_STATUS[c.id] === 'published');
  return {
    soloLevels: ready.length,
    worlds: worlds.size,
    coopLevels: COOP_ZONES,
    chapters: published.length,
    chaptersT4: published.filter((c) => c.form === 4).length,
    chaptersT5: published.filter((c) => c.form === 5).length,
    worldList: WORLDS.map((w) => ({ num: w.num, name: w.name, topic: w.topic, playable: w.state === 'playable' })),
  };
}

const NUMS = { 'w1-l1': '1-1', 'w1-l2': '1-2', 'w1-l3': '1-3' };

/**
 * Solo progress, the way the game's MAIN / SAMBUNG button sees it.
 * { started, done, total, current: {id, num, title, href} | null, levels: [{id, num, state}] }
 * state: done | current | open | locked (for the Garis Denai)
 */
export function soloProgress() {
  const w1 = worldOneLevels({ localPreview }), w2 = worldTwoLevels({ localPreview }), w3 = worldThreeLevels({ localPreview });
  const c1 = currentLevel(w1), c2 = c1 ? null : currentLevel(w2), cur = c1 ?? c2 ?? (c1 || c2 ? null : currentLevel(w3));
  const all = [...w1, ...w2, ...w3];
  const done = all.filter((l) => l.completions > 0).length;
  const started = all.some((l) => l.completions > 0 || l.running);
  const page = cur && LEVELS.find((l) => l.id === cur.id)?.page;
  const href = !cur ? `${GAME}main.html?peta=1` : page ? GAME + page : `${GAME}main.html?mula=1`;
  return {
    started, done, total: all.length,
    current: cur ? { id: cur.id, num: cur.num || NUMS[cur.id], title: cur.title, running: !!cur.running, href } : null,
    mapHref: `${GAME}main.html?peta=1`,
    levels: all.map((l) => ({ id: l.id, num: l.num || NUMS[l.id], title: l.title,
      state: cur && l.id === cur.id ? 'current' : l.completions > 0 ? 'done' : l.unlocked ? 'open' : 'locked' })),
  };
}

/** The learner's last real activity in the Hub, or null. Demo mode never applies here (real key only). */
export function lastLearning() {
  let s;
  try { s = sanitizeState(JSON.parse(localStorage.getItem(HUB.progress) || 'null')); } catch { return null; }
  const e = s.events.at(-1); if (!e) return null;
  const ch = CURRICULUM.find((c) => c.id === e.ch); if (!ch) return null;
  const sub = ch.contentStandards.find((x) => x.code === e.sub);
  const isEx = e.t === 'attempt' || e.t === 'hint' || e.t === 'set-done';
  return {
    ch: ch.id, number: ch.number, form: ch.form, title: ch.title, sub: e.sub, subTitle: sub?.title || '',
    at: e.at, kind: isEx ? 'latihan' : 'nota',
    href: `/denai/hub/#/${isEx ? 'latihan' : 'nota'}/${ch.id}/${e.sub}`,
  };
}
