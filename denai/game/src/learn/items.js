// Item adapter and picker for one skill (P1b; P2b keeps the pack's title, proposed prerequisite and worked example).
// Items come from content/*.json (status 'candidate', read-only copies built by tools/build-packs.py).
// The picker follows §3.3 and R7: never blocks the route; after 3 misses in a session it offers band 1; at faham it targets band 3.
import { evaluate, support, firstTry } from './mastery.js';
import { validItem } from './ask.js';
import { generate } from './gen.js';

export function adaptPack(pack) {
  const skill = pack && pack.skill && pack.skill.id;
  // Fasa A: the handwritten items first, then the generated variants of the same skill (learn/gen.js)
  const items = (pack && Array.isArray(pack.items) ? pack.items : []).concat(skill ? generate(skill) : [])
    .filter(it => validItem(it) && it.skill === skill && [1, 2, 3].includes(it.band) && ['candidate', 'reviewed', 'verified'].includes(it.status));
  const sk = (pack && pack.skill) || {}, w = sk.worked;
  const worked = w && typeof w.example === 'string' && w.example ? { explanation: typeof w.explanation === 'string' ? w.explanation : '', example: w.example } : null;
  return { skill, title: sk.title, form: [2, 3].includes(sk.form) ? sk.form : 1, prerequisite: typeof sk.prerequisite === 'string' ? sk.prerequisite : null, worked, items, byId: new Map(items.map(i => [i.id, i])) };
}

export function pickItem(pack, stored, sessionId, today) {
  if (!pack.items.length) return null;
  const rec = evaluate(stored || { skill: pack.skill, evidence: [] }, { today });
  const sup = support(rec, sessionId);
  const solved = new Set(rec.evidence.filter(firstTry).map(a => a.item));
  const lastSeen = new Map(); rec.evidence.forEach(a => lastSeen.set(a.item, a.seq));
  // Fasa A: generated variants of one template (id V<kk>-<template>) count as one kind of question, so the picker moves on to
  // another kind instead of asking ten FSTB questions in a row; a handwritten item is its own kind.
  const kind = it => (it.gen ? it.id.slice(4) : it.id), kindSeen = new Map();
  const byId = pack.byId || new Map(pack.items.map(i => [i.id, i]));
  rec.evidence.forEach(a => { const it = byId.get(a.item); if (it) kindSeen.set(kind(it), a.seq); });
  const seenAt = it => (lastSeen.has(it.id) ? lastSeen.get(it.id) : kindSeen.has(kind(it)) ? kindSeen.get(kind(it)) : -1);
  const order = (a, b) => seenAt(a) - seenAt(b) || a.band - b.band || a.id.localeCompare(b.id);
  let want;
  if (sup.offerLower) want = it => it.band === 1;
  else if (rec.levelAchieved === 'faham' || rec.levelAchieved === 'mahir') want = it => it.band === 3;
  else want = () => true;
  const pool = pack.items.filter(want);
  const fresh = pool.filter(it => !solved.has(it.id)).sort(order);
  return fresh[0] || pool.slice().sort(order)[0] || pack.items.slice().sort(order)[0];
}
