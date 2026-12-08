// Mastery service (P1 Spec §3, approved under D8). Pure functions: no storage, no clock unless `today` is passed in.
// Levels: belum < mencuba < faham < mahir, compared ONLY through LevelRank (never as strings).
//
// Attempt = { item, skill, ok:boolean, attemptNo:int>=1, hint:boolean|null, band:1|2|3, date:'YYYY-MM-DD'|null, ctx:string, source:'live'|'imported', seq:int }
//   hint null = unknown (imported). seq = order of recording (monotonic per profile), used for "latest" and "consecutive".
// Stored record = { skill, levelAchieved, evidence: Attempt[] }. Everything else is derived by evaluate(), so the same evidence
// always gives the same result (T18).

export const LevelRank = Object.freeze({ belum: 0, mencuba: 1, faham: 2, mahir: 3 });
export const LEVELS = Object.freeze(['belum', 'mencuba', 'faham', 'mahir']);
export const rank = l => (Object.prototype.hasOwnProperty.call(LevelRank, l) ? LevelRank[l] : 0);
export const maxLevel = (a, b) => (rank(b) > rank(a) ? b : a);

export const EVIDENCE_CAP = 200;              // per skill; oldest dropped first
export const REVIEW_DAYS = [1, 3, 7, 21];

// ---- dates (local calendar dates, YYYY-MM-DD) ----
const pad = n => String(n).padStart(2, '0');
export const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
export function addDays(date, n) { const [y, m, d] = date.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; }

// ---- attempts ----
export const firstTry = a => a.ok === true && a.attemptNo === 1 && a.hint === false && a.source === 'live';

// R4 + date guard: returns a clean attempt or null. A date later than `today` becomes null (clock-change guard, T17).
export function cleanAttempt(a, today) {
  if (!a || typeof a !== 'object') return null;
  if (typeof a.item !== 'string' || !a.item || a.item.length > 80) return null;
  if (typeof a.skill !== 'string' || !a.skill || a.skill.length > 40) return null;
  if (typeof a.ok !== 'boolean') return null;
  if (!Number.isInteger(a.attemptNo) || a.attemptNo < 1 || a.attemptNo > 20) return null;
  if (!(a.hint === true || a.hint === false || a.hint === null)) return null;
  if (![1, 2, 3].includes(a.band)) return null;
  if (!['live', 'imported'].includes(a.source)) return null;
  if (!Number.isInteger(a.seq) || a.seq < 0) return null;
  let date = a.date === null || a.date === undefined ? null : (isDate(a.date) ? a.date : undefined);
  if (date === undefined) return null;
  if (date && today && date > today) date = null;
  if (a.source === 'imported') date = null;    // imported evidence never carries a date (R3)
  const hint = a.source === 'imported' ? null : a.hint;
  return { item: a.item, skill: a.skill, ok: a.ok, attemptNo: a.attemptNo, hint, band: a.band, date, ctx: typeof a.ctx === 'string' ? a.ctx.slice(0, 60) : '', source: a.source, seq: a.seq };
}

// R4: drop malformed, deduplicate by (item, attemptNo, date, ctx) keeping the first, order by seq, cap.
export function cleanEvidence(list, today) {
  const out = [], seen = new Set(); let dropped = 0;
  for (const raw of Array.isArray(list) ? list : []) {
    const a = cleanAttempt(raw, today); if (!a) { dropped++; continue; }
    const k = `${a.item}|${a.attemptNo}|${a.date}|${a.ctx}|${a.source}`;
    if (seen.has(k)) { dropped++; continue; } seen.add(k); out.push(a);
  }
  out.sort((x, y) => x.seq - y.seq);
  return { evidence: out.slice(-EVIDENCE_CAP), dropped };
}

// ---- evaluation ----
function levelFrom(ev) {
  const live = ev.filter(a => a.source === 'live');
  const F = new Map();   // item -> its first-try attempts (R1: only attemptNo 1 can qualify)
  for (const a of live) if (firstTry(a)) F.set(a.item, (F.get(a.item) || []).concat(a));
  const faham = F.size >= 3 && [...F.values()].some(xs => xs.some(a => a.band >= 2));   // R3 / D10a: imported never counts
  // W: latest FIRST attempt per distinct item (live only), most recent 5 items (R2)
  const latest = new Map();
  for (const a of live) if (a.attemptNo === 1) latest.set(a.item, a);   // ev is ordered by seq, so the last one wins
  const W = [...latest.values()].sort((x, y) => y.seq - x.seq).slice(0, 5);
  const mahir = faham && W.length === 5 && W.every(firstTry) && W.some(w => w.band === 3) && new Set(W.map(w => w.date).filter(Boolean)).size >= 2;
  if (mahir) return 'mahir';
  if (faham) return 'faham';
  return ev.length > 0 ? 'mencuba' : 'belum';   // R6
}

// needsReview (R8): set when the last two live first attempts on the skill are wrong while levelAchieved >= faham;
// cleared by one live first-try correct at band >= (highest first-try band so far) - 1.
function reviewFlag(ev, levelAchieved) {
  if (rank(levelAchieved) < LevelRank.faham) return false;
  let flag = false, wrongRun = 0, topBand = 0;
  for (const a of ev) {
    if (a.source !== 'live' || a.attemptNo !== 1) continue;
    if (a.ok) {
      wrongRun = 0;
      if (firstTry(a)) { if (flag && a.band >= topBand - 1) flag = false; topBand = Math.max(topBand, a.band); }
    } else { wrongRun++; if (wrongRun >= 2) flag = true; }
  }
  return flag;
}

// Spaced review: starts once the evidence prefix reaches faham. Overdue is a badge only.
function reviewState(ev) {
  let box = 0, due = null, started = false;
  for (let i = 0; i < ev.length; i++) {
    const a = ev[i];
    if (!started) { if (rank(levelFrom(ev.slice(0, i + 1))) >= LevelRank.faham) { started = true; if (a.date) due = addDays(a.date, REVIEW_DAYS[0]); } continue; }
    if (a.source !== 'live' || a.attemptNo !== 1 || !a.date) continue;
    if (firstTry(a)) { if (due === null || a.date >= due) { box = Math.min(box + 1, 3); due = addDays(a.date, REVIEW_DAYS[box]); } }
    else if (!a.ok) { box = Math.max(box - 1, 0); due = addDays(a.date, 1); }
  }
  return { reviewBox: box, reviewDue: due };
}

export function confidenceOf(ev) {
  const n = new Set(ev.filter(a => a.source === 'live').map(a => a.item)).size;
  return n < 3 ? 'low' : n < 8 ? 'medium' : 'high';
}

// evaluate(stored, { today }) -> full Record. levelAchieved never goes down (argmax by LevelRank).
export function evaluate(stored, opts = {}) {
  const skill = stored && typeof stored.skill === 'string' ? stored.skill : '';
  const { evidence, dropped } = cleanEvidence(stored && stored.evidence, opts.today);
  const prior = stored && LEVELS.includes(stored.levelAchieved) ? stored.levelAchieved : 'belum';
  const evaluated = levelFrom(evidence);
  const levelAchieved = maxLevel(prior, evaluated);
  const { reviewBox, reviewDue } = reviewState(evidence);
  return {
    skill, levelAchieved, evaluated,
    needsReview: reviewFlag(evidence, levelAchieved),
    reviewBox, reviewDue,
    overdue: !!(reviewDue && opts.today && opts.today > reviewDue),
    confidence: confidenceOf(evidence),
    distinctTried: new Set(evidence.map(a => a.item)).size,
    carriedOver: evidence.some(a => a.source === 'imported'),
    evidence, dropped,
  };
}

// Records one live answer (from the question dialog result) and returns the new stored record.
export function recordLive(stored, item, res, ctx) {
  const ev = (stored && Array.isArray(stored.evidence) ? stored.evidence : []).slice();
  const seq = ev.reduce((m, a) => Math.max(m, Number.isInteger(a.seq) ? a.seq : -1), -1) + 1;
  // the dialog reports the final outcome after `tries` tries; the first try was correct only if ok && tries === 1
  ev.push({ item: item.id, skill: item.skill, ok: !!(res.ok && res.tries === 1), attemptNo: 1, hint: !!res.asked, band: item.band, date: ctx.date, ctx: ctx.id, source: 'live', seq });
  if (!(res.ok && res.tries === 1) && res.ok) ev.push({ item: item.id, skill: item.skill, ok: true, attemptNo: res.tries, hint: true, band: item.band, date: ctx.date, ctx: ctx.id, source: 'live', seq: seq + 1 });   // later try got it after hints (counts as tried only)
  const r = evaluate({ skill: item.skill, levelAchieved: stored && stored.levelAchieved, evidence: ev }, { today: ctx.date });
  return { skill: item.skill, levelAchieved: r.levelAchieved, evidence: r.evidence };
}

// Support triggers (§3.3): 2 live misses on a skill in a session -> worked example; 3 -> one band lower or a prerequisite.
export function support(record, sessionId) {
  const misses = record.evidence.filter(a => a.source === 'live' && a.ctx.startsWith(sessionId + ':') && a.attemptNo === 1 && !a.ok).length;
  return { misses, workedExample: misses >= 2, offerLower: misses >= 3 };
}
