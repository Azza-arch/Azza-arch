// Which skill and item the adventure asks next (P2b). Pure: no storage, no DOM; `today` and the session id are passed in.
// Rules (owner-approved P2b; P1 Spec §3.3 support triggers):
//  1. Review first: a skill with needsReview (R8) or an overdue spaced review is asked before anything else.
//  2. Stay after a miss: when the last live first attempt this session was wrong, the next question stays on that skill,
//     so the support triggers can work (2 misses -> worked example, 3 -> one band lower or the prerequisite).
//  3. 2 misses in this session on a skill: the worked example is shown once per skill per session, before the question.
//  4. 3 misses: if the skill has a prerequisite that is below faham, ONE prerequisite question is offered (once per skill per
//     session); after that the skill itself continues at band 1 (pickItem).
//  5. Otherwise rotate: among skills below mahir, the one asked least this session; ties in curriculum order (content/index.json).
// The route is never blocked: with no valid item the caller gets null and the gate opens anyway.
import { evaluate, support, rank, LevelRank } from './mastery.js';
import { pickItem } from './items.js';

export function createScheduler(packs, getRecord, session, today) {
  const order = packs.map(p => p.skill), bySkill = new Map(packs.map(p => [p.skill, p]));
  const asked = new Map(), workedShown = new Set(), prereqOffered = new Set();
  let last = null;   // { skill, ok } of the last recorded live first attempt this session
  const rec = skill => evaluate(getRecord(skill) || { skill, evidence: [] }, { today });

  function chooseSkill() {
    const recs = order.map(skill => ({ skill, r: rec(skill) })).filter(x => bySkill.get(x.skill).items.length);
    if (!recs.length) return null;
    const review = recs.find(x => x.r.needsReview || x.r.overdue);
    if (review) return { ...review, why: 'review' };
    if (last && !last.ok && bySkill.has(last.skill)) { const x = recs.find(y => y.skill === last.skill); if (x) return { ...x, why: 'after-miss' }; }
    const open = recs.filter(x => rank(x.r.levelAchieved) < LevelRank.mahir), pool = open.length ? open : recs;
    const n = s => asked.get(s) || 0;
    return { ...pool.slice().sort((a, b) => n(a.skill) - n(b.skill) || order.indexOf(a.skill) - order.indexOf(b.skill))[0], why: 'rotate' };
  }

  return {
    // -> { item, skill, worked: {title, explanation, example} | null, prerequisiteFor: skill | null, why } or null
    next() {
      const c = chooseSkill(); if (!c) return null;
      let pack = bySkill.get(c.skill), prerequisiteFor = null;
      const sup = support(c.r, session);
      const pre = pack.prerequisite && bySkill.get(pack.prerequisite);
      if (sup.offerLower && pre && pre.items.length && rank(rec(pre.skill).levelAchieved) < LevelRank.faham && !prereqOffered.has(c.skill)) {
        prereqOffered.add(c.skill); prerequisiteFor = c.skill; pack = pre;
      }
      const item = pickItem(pack, getRecord(pack.skill), session, today); if (!item) return null;
      let worked = null;
      if (!prerequisiteFor && sup.workedExample && pack.worked && !workedShown.has(pack.skill)) { workedShown.add(pack.skill); worked = { title: pack.title, ...pack.worked }; }
      asked.set(pack.skill, (asked.get(pack.skill) || 0) + 1);
      return { item, skill: pack.skill, worked, prerequisiteFor, prerequisiteTitle: prerequisiteFor ? pack.title : null, why: prerequisiteFor ? 'prerequisite' : c.why };
    },
    // called after each recorded answer; firstOk = the first try was correct (no hint)
    answered(skill, firstOk) { last = { skill, ok: !!firstOk }; },
  };
}
