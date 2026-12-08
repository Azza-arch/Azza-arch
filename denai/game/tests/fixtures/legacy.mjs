// Synthetic legacy-storage fixtures (P1 Spec §4.2). No real player data: every value here is made up.
export class FakeStorage {
  constructor(entries = {}) { this.m = new Map(Object.entries(entries)); this.writes = []; }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.writes.push(k); this.m.set(k, String(v)); }
  removeItem(k) { this.writes.push('-' + k); this.m.delete(k); }
  snapshot() { return Object.fromEntries([...this.m.entries()].sort()); }
}
export class BlockedStorage {
  get length() { throw new Error('SecurityError'); }
  key() { throw new Error('SecurityError'); }
  getItem() { throw new Error('SecurityError'); }
  setItem() { throw new Error('SecurityError'); }
  removeItem() { throw new Error('SecurityError'); }
}

const J = v => JSON.stringify(v);
const libItems = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [`T1B${1 + (i % 8)}-x.${i}`, { s: 2, f: i % 3 === 0 ? 1 : 0 }]));

export const ZIP = {
  'denai.library.v1': {
    empty: J({ v: 1, items: {}, secs: {} }),
    typical: J({ v: 1, items: { 'T1B5-5.1.1-01': { s: 3, f: 2 }, 'T1B5-5.1.2-02': { s: 1, f: 1 }, 'T1B5-5.1.3-04': { s: 2, f: 0 }, 'T1B1-1.1.1-01': { s: 4, f: 1 }, 'T1B2-2.1.1-01': { s: 1, f: 0 }, 'ASAS-A-01': { s: 2, f: 2 }, 'ASAS-A-02': { s: 1, f: 0 }, 'T1B8-8.1.1-01': { s: 1, f: 1 }, 'T1B6-6.1.1-01': { s: 2, f: 0 }, 'T1B4-4.1.1-01': { s: 1, f: 1 } }, secs: { 't1:5.1': { n: 2, best: 4, last: 3, of: 5 } } }),
    corrupt: '{"v":1,"items":{',
    wrongV: J({ v: 7, items: { 'T1B5-5.1.1-01': { s: 3, f: 3 } } }),
    cap: J({ v: 1, items: libItems(900), secs: {} }),
  },
  'denai.learn.v1': { empty: J({ v: 2, items: {}, journal: [], nodes: {} }), typical: J({ v: 2, items: { A1: { seen: 3, correct: 2, firstTry: 1, lastOk: true, last: 1765000000000 }, G1: { seen: 1, correct: 1, firstTry: 1, lastOk: true, last: 1765000000000 } }, journal: [{ id: 'A2', misc: 'm2', at: 1 }], nodes: { A: { sessions: 1, best: 4, lastScore: 4 } } }), corrupt: 'not json' },
  'denai.game.v1': { empty: J({ v: 1, course: 1, xp: 0, days: [], today: { date: '2026-12-01', xp: 0, sessions: 0, first: 0, chest: false } }), typical: J({ v: 1, course: 5, xp: 135, days: ['2026-12-01', '2026-12-02', '2026-12-02', '2099-01-01', 'bad'], today: { date: '2026-12-02', xp: 20, sessions: 1, first: 2, chest: false } }), corrupt: '{xp:' },
  'denai.records.v1': { empty: J({}), typical: J({ runs: 4, wins: 1, bestTime: 312, bestGems: 7, fewestDeaths: 3, bestStars: 2, secrets: 0 }), corrupt: '[[' },
  'denai.onboard.v1': { empty: J({ v: 1 }), typical: J({ v: 1, seen: true }), corrupt: '}' },
  'denai.kids.v1': { empty: J({ v: 1, done: [] }), typical: J({ v: 1, done: ['kira-1', 'warna-2'], games: { kira: 3 } }), corrupt: 'x' },
  'denai.lb.v1': { present: J({ name: 'Pemain Contoh', id: 'abc123', joined: true }) },
};

export const REPO = {
  'denai-profile-v1': { typical: J({ version: 1, levels: { 'w1-l1': { completions: 2, bestMs: 401234 } } }), corrupt: '{' },
  'denai-save-v14': { typical: J({ v: 14, level: 'denai-bab1-functions-v14-slice', completed: true, cp: 3 }), corrupt: 'nope' },
  'denai-records-v14': { typical: J({ 'bab1-l1-jejak-taman-fungsi': { completions: 1, bestMs: 455000 } }), corrupt: '[' },
  'denai-campaign-v1': { typical: J({ v: 1, levels: { 'w1-l1': { completed: true }, 'w1-l2': { completed: false } } }), corrupt: '{]' },
  'denai-l3-campaign-v1': { typical: J({ v: 1, levels: { 'w1-l3': { completed: false } } }) },
  'denai-hub-progress-v1': { typical: J({ v: 1, skills: { 'F4.1.1': { state: 'faham', n: 6 } } }) },
};
export const REPO_LB = {
  withConsent: { 'denai-lb-consent': 'joined', 'denai-lb-name': 'Nama Contoh', 'denai-lb-device': 'dev-000-fake', 'denai-lb-submitted:w1': '401234', 'denai-counted:players': '1' },
  withoutConsent: { 'denai-lb-device': 'dev-111-fake' },
};

export function storageWith(spec) {   // spec: { key: variantName | rawString }
  const e = {};
  for (const [k, v] of Object.entries(spec)) { const fam = ZIP[k] || REPO[k]; e[k] = fam && Object.prototype.hasOwnProperty.call(fam, v) ? fam[v] : v; }
  return new FakeStorage(e);
}
