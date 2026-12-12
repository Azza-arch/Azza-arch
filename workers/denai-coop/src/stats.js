// Player counter for DENAI Co-op, and the weekly Telegram report.
//
// Only anonymous totals per week are kept: no names, no IPs, no device ids, no seat tokens. This matches the
// terms page (game progress is not sent to us). One Durable Object ("all") holds a SQLite table of
// (week, key) -> n, where week is the Monday (Malaysia time) the week starts on.
//
// Keys written by rooms (src/room.js):
//   players       a seat that started at least one level in a room (the same child in another room counts again)
//   rooms         a room where both players started playing together
//   start:<lvl>   a level started by both players
//   done:<lvl>    a level finished together
//
// The weekly report runs from the Worker's cron trigger (wrangler.jsonc) and is sent only when both secrets
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. TELEGRAM_API may point to a local mock for tests.
import { DurableObject } from 'cloudflare:workers';

import { weekKey, cleanItems, reportText, DAY } from './stats-report.js';
export { weekKey, cleanItems, reportText };

export class Stats extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS counts (week TEXT NOT NULL, key TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (week, key))');
  }
  async add(items, now = Date.now()) {
    const w = weekKey(now);
    for (const [k, n] of Object.entries(cleanItems(items)))
      this.sql.exec('INSERT INTO counts (week, key, n) VALUES (?, ?, ?) ON CONFLICT (week, key) DO UPDATE SET n = n + excluded.n', w, k, n);
  }
  async week(w) { return Object.fromEntries(this.sql.exec('SELECT key, n FROM counts WHERE week = ?', w).toArray().map((r) => [r.key, r.n])); }
  async total() { return Object.fromEntries(this.sql.exec('SELECT key, SUM(n) AS n FROM counts GROUP BY key').toArray().map((r) => [r.key, r.n])); }
}

export const statsStub = (env) => (env.STATS ? env.STATS.get(env.STATS.idFromName('all')) : null);

// Build the report for the week that ended before `now` and send it to Telegram.
export async function sendWeekly(env, now = Date.now()) {
  const stub = statsStub(env);
  if (!stub) return { sent: false, reason: 'NO_STATS_BINDING' };
  const week = weekKey(now - 7 * DAY), before = weekKey(now - 14 * DAY);
  const text = reportText(week, await stub.week(week), await stub.week(before), await stub.total());
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return { sent: false, reason: 'NO_TELEGRAM_SECRETS', text };
  const api = env.TELEGRAM_API || 'https://api.telegram.org';
  const res = await fetch(`${api}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
  });
  if (!res.ok) console.log('telegram report failed', res.status, (await res.text()).slice(0, 200));
  return { sent: res.ok, status: res.status, text };
}
