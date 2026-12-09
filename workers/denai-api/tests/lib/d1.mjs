// A tiny stand-in for Cloudflare D1 over node:sqlite (tests and the local server only).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const MIG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'migrations');

export function fakeD1(file = ':memory:') {
  const db = new DatabaseSync(file);
  const fresh = !db.prepare("SELECT name FROM sqlite_master WHERE name = 'accounts'").get();
  if (fresh) for (const f of fs.readdirSync(MIG).sort()) db.exec(fs.readFileSync(path.join(MIG, f), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; },
  });
  return { prepare: sql => stmt(sql), _db: db };
}

/** Records Telegram calls instead of sending them. */
export function fakeTelegram() {
  const calls = [];
  const FETCH = async (url, init) => {
    const method = url.split('/').pop(); let body = init.body;
    if (body instanceof FormData) { const o = {}; for (const [k, v] of body) o[k] = typeof v === 'string' ? v : { file: v.name, type: v.type, size: v.size }; body = o; } else body = JSON.parse(body);
    calls.push({ method, body });
    return new Response(JSON.stringify({ ok: true, result: { message_id: calls.length } }));
  };
  return { calls, FETCH };
}
