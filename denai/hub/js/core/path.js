// Laluan (chapter path) — pure functions, no DOM, no storage (unit-tested in tests/core.test.mjs).
// A chapter's auto-checkable questions are laid out as four tiers (owner decision 2026-12-11):
//   Asas      ← difficulty mudah,     one unit per subtopic
//   Sederhana ← difficulty sederhana, one unit per subtopic
//   Mahir     ← difficulty mencabar,  mixed across the chapter
//   KBAT      ← questions marked tier 'kbat', mixed across the chapter
// A unit is a short set (about 5 questions). The first unit is open; each later unit opens
// when the one before it is passed (≥ PASS of its questions right, second tries included).
// A tier's crown = every unit in it passed. XP and the streak are derived from the same
// learning events as everything else in the hub; nothing new is stored.
export const TIERS = Object.freeze([
  { id: 'asas', label: 'Asas', key: 'a' },
  { id: 'sederhana', label: 'Sederhana', key: 's' },
  { id: 'mahir', label: 'Mahir', key: 'm' },
  { id: 'kbat', label: 'KBAT', key: 'k' },
]);
export const PASS = 0.8;
export const XP = Object.freeze({ first: 10, second: 5 });
const AUTO = new Set(['mcq', 'numeric', 'expression']);
const BY_DIFF = { mudah: 'asas', sederhana: 'sederhana', mencabar: 'mahir' };
const PER_SUB = new Set(['asas', 'sederhana']);
export const SET_PREFIX = 'L-';

export const tierOf = (q) => (q.tier === 'kbat' ? 'kbat' : BY_DIFF[q.difficulty] || 'sederhana');

/** Split a list into about-5 pieces of near-equal size (6 stays one unit, 10 becomes 5 + 5). */
export function chunk(list, size = 5) {
  const k = Math.max(1, Math.round(list.length / size));
  const out = [];
  for (let i = 0; i < k; i++) out.push(list.slice(Math.round((i * list.length) / k), Math.round(((i + 1) * list.length) / k)));
  return out.filter((c) => c.length);
}

/**
 * subtopics: [{ id, title }]; questions: every visible question of the chapter (bank + laluan).
 * Returns { tiers: [{ id, label, units }], units } with units in play order:
 *   { id: 'a1', tier, sub, title, qids }.
 */
export function buildPath(subtopics, questions) {
  const order = new Map(subtopics.map((s, i) => [s.id, i]));
  const pool = questions.filter((q) => AUTO.has(q.type) && !q.parts && order.has(q.subtopic))
    .sort((a, b) => order.get(a.subtopic) - order.get(b.subtopic) || a.id.localeCompare(b.id));
  const tiers = TIERS.map((t) => {
    const qs = pool.filter((q) => tierOf(q) === t.id);
    const groups = PER_SUB.has(t.id)
      ? subtopics.flatMap((s) => chunk(qs.filter((q) => q.subtopic === s.id)).map((g, i, all) => ({ g, sub: s, part: all.length > 1 ? i + 1 : 0 })))
      : chunk(qs).map((g, i, all) => ({ g, sub: null, part: all.length > 1 ? i + 1 : 0 }));
    const units = groups.filter((x) => x.g.length).map((x, i) => ({
      id: `${t.key}${i + 1}`, tier: t.id,
      sub: x.sub ? x.sub.id : x.g[0].subtopic,
      title: x.sub ? `${x.sub.id} ${x.sub.title}${x.part ? ` (${x.part})` : ''}` : `${t.id === 'kbat' ? 'KBAT' : 'Campuran'}${x.part ? ` ${x.part}` : ''}`,
      perSub: !!x.sub,
      qids: x.g.map((q) => q.id),
    }));
    return { id: t.id, label: t.label, units };
  });
  return { tiers, units: tiers.flatMap((t) => t.units) };
}

/** 'L-a1-xyz' → 'a1' (null for sets that are not path units). */
export const unitOfSet = (set) => (typeof set === 'string' && set.startsWith(SET_PREFIX) ? set.slice(SET_PREFIX.length).split('-')[0] : null);
export const newSetId = (unitId, rnd = Math.random, now = Date.now()) => `${SET_PREFIX}${unitId}-${now.toString(36)}${Math.floor(rnd() * 1e6).toString(36)}`;

/**
 * Progress of every unit from set-done events: { [unitId]: { best, passed, done, open } }.
 * best = best right/total ratio; done = times finished; open = playable now.
 */
export function pathProgress(path, events, chId) {
  const best = new Map(), done = new Map();
  for (const e of events) {
    if (e.t !== 'set-done' || e.ch !== chId) continue;
    const u = unitOfSet(e.set); if (!u) continue;
    const r = e.right / e.total;
    best.set(u, Math.max(best.get(u) ?? 0, r)); done.set(u, (done.get(u) || 0) + 1);
  }
  const out = {};
  let prevPassed = true;
  for (const u of path.units) {
    const b = best.get(u.id) ?? null, passed = b !== null && b >= PASS - 1e-9;
    out[u.id] = { best: b, passed, done: done.get(u.id) || 0, open: prevPassed || passed };
    prevPassed = passed;
  }
  return out;
}

/** Tier crowns: { [tierId]: true when the tier has units and every one is passed }. */
export const crowns = (path, prog) => Object.fromEntries(path.tiers.map((t) => [t.id, t.units.length > 0 && t.units.every((u) => prog[u.id]?.passed)]));

/** The unit to play next: the first open unit not yet passed (null when all are passed). */
export const nextUnit = (path, prog) => path.units.find((u) => prog[u.id]?.open && !prog[u.id]?.passed) || null;

/** XP earned in this chapter's path: 10 for a first-try right answer, 5 for a second-try one. */
export function pathXp(events, chId) {
  let xp = 0;
  for (const e of events) if (e.t === 'attempt' && e.ch === chId && e.ok && unitOfSet(e.set)) xp += e.try === 1 ? XP.first : XP.second;
  return xp;
}

const localDay = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
/**
 * Streak: consecutive local days, ending today, with at least one answered question anywhere
 * in the hub. A streak still counts until the end of the day after the last practice
 * (today not practised yet → the run up to yesterday). Returns { days, today }.
 */
export function streak(events, now = new Date()) {
  const days = new Set(events.filter((e) => e.t === 'attempt').map((e) => localDay(new Date(e.at))));
  const today = localDay(now), practisedToday = days.has(today);
  let d = practisedToday ? today : today - 1, n = 0;
  while (days.has(d)) { n += 1; d -= 1; }
  return { days: n, today: practisedToday };
}
