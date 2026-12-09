// Spaced review and weak topics: pure functions over learning events (unit-tested).
// A question answered wrong on its first try comes back after 1 day, then 3 days,
// then 7 days. Each return counts only when it is right on the first try AND it
// was due (an early right answer neither advances nor resets the step). A new
// first-try mistake starts the steps again. After the third due recall the
// question leaves the queue. Days are the learner's local calendar days.
export const STEPS_DAYS = Object.freeze([1, 3, 7]);

export const dayNo = (iso) => { const d = new Date(iso); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };

function firstTries(events) {
  const by = new Map();
  for (const e of events) {
    if (e.t !== 'attempt' || e.try !== 1) continue;
    const k = `${e.ch}/${e.sub}/${e.q}`;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(e);
  }
  for (const list of by.values()) list.sort((a, b) => a.at.localeCompare(b.at));
  return by;
}

/**
 * Returns { due, upcoming }. due: questions to review today, most overdue first;
 * upcoming: scheduled later, soonest first. Each item: { ch, sub, q, stage, dueDay, inDays }.
 */
export function reviewSchedule(events, now = new Date()) {
  const today = dayNo(now.toISOString()), due = [], upcoming = [];
  for (const list of firstTries(events).values()) {
    let miss = -1;
    list.forEach((e, i) => { if (!e.ok) miss = i; });
    if (miss < 0) continue;
    let stage = 0, last = dayNo(list[miss].at);
    for (const e of list.slice(miss + 1)) {
      if (stage < STEPS_DAYS.length && dayNo(e.at) - last >= STEPS_DAYS[stage]) { stage += 1; last = dayNo(e.at); }
    }
    if (stage >= STEPS_DAYS.length) continue;
    const { ch, sub, q } = list[miss];
    const dueDay = last + STEPS_DAYS[stage], item = { ch, sub, q, stage, dueDay, inDays: dueDay - today };
    (dueDay <= today ? due : upcoming).push(item);
  }
  due.sort((a, b) => a.dueDay - b.dueDay || a.stage - b.stage);
  upcoming.sort((a, b) => a.dueDay - b.dueDay);
  return { due, upcoming };
}

/**
 * Subtopics where the learner's latest first try is still wrong on several
 * questions. Returns [{ ch, sub, missed, tried, misc }] weakest first; misc is
 * the most frequent misconception tag among those misses (or null).
 */
export function weakTopics(events, limit = 5) {
  const subs = new Map();
  for (const [k, list] of firstTries(events)) {
    const [ch, sub] = k.split('/'), key = `${ch}/${sub}`;
    if (!subs.has(key)) subs.set(key, { ch, sub, missed: 0, tried: 0, tags: new Map() });
    const s = subs.get(key), latest = list[list.length - 1];
    s.tried += 1;
    if (!latest.ok) { s.missed += 1; if (latest.misc) s.tags.set(latest.misc, (s.tags.get(latest.misc) || 0) + 1); }
  }
  return [...subs.values()]
    .filter((s) => s.missed >= 2 || (s.missed >= 1 && s.missed / s.tried >= 1 / 3))
    .map(({ tags, ...s }) => ({ ...s, misc: [...tags].sort((a, b) => b[1] - a[1])[0]?.[0] || null }))
    .sort((a, b) => b.missed - a.missed || b.missed / b.tried - a.missed / a.tried)
    .slice(0, limit);
}
