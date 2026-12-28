// DENAI API (Cloudflare Worker + D1). Owner decisions: denai/MONETISATION-PLAN.md (M6 manual transfer, M7 accounts and
// cloud save, M8 weekly board, M9 Telegram reports). Routes:
//   POST /api/register          parent name + contact + consent → device token, recovery code (shown once), nickname
//   POST /api/restore           recovery code → new device token (other phone)
//   GET/PATCH/DELETE /api/me    nickname, board choice, owned items, recent claims / change board choice / delete all data
//   GET/PUT /api/save           cloud save (the game's local keys as one blob, last write wins)
//   POST /api/lb/add  GET /api/lb   weekly board of correct answers (generated nicknames only; players without an account
//                               are listed by device, from /api/play, under a nickname made from the device id)
//   POST /api/play              anonymous activity: a random device id + correct answers, registered or not (owner's report)
//   POST /api/rosak           Planet Rosak: anonymous counts and one-question feedback (src/rosak.js); read with /rosak and /suara
//   GET /api/pay/info  POST /api/pay/claim   bank details; a transfer receipt goes to the owner's Telegram for approval
//   POST /api/tg/webhook  GET /api/tg/setup   the owner's bot: Lulus/Tolak buttons and /laporan-style commands
// Cron: a daily report to the owner at 21:00 Malaysian time.
import { PRICES, NAMES } from './catalog.js';
import { randCode, randToken, recoveryCode, normRecovery, sha256, weekKey, weekStart, dayStart, deviceNick, fmtDate, rm, cleanContact, cleanName, nickname, esc } from './util.js';
import { tg, say, sendReceipt } from './tg.js';
import { record, clean, rosakReport, voices } from './rosak.js';

const LIMITS = { saveBytes: 200_000, receiptBytes: 5_000_000, perAdd: 10, perMinute: 30, perWeek: 3000, pendingClaims: 3 };
const now = env => (env.NOW ? env.NOW() : Date.now());

// ---------- HTTP plumbing ----------
function allowedOrigin(env, origin) {
  if (!origin) return null;
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (list.includes(origin)) return origin;
  try {
    const u = new URL(origin);
    if (u.protocol === 'https:' && env.ALLOWED_ORIGIN_SUFFIX && u.hostname.endsWith(env.ALLOWED_ORIGIN_SUFFIX)) return origin;
    if (env.ALLOW_LOCAL === '1' && ['localhost', '127.0.0.1'].includes(u.hostname)) return origin;
  } catch (e) { /* bad origin */ }
  return null;
}
// Other sites that carry the game may send anonymous counts, and nothing else: accounts, saves, scores and payments stay with ALLOWED_ORIGINS.
function countOrigin(env, origin) { return origin && String(env.COUNT_ORIGINS || '').split(',').map(s => s.trim()).includes(origin) ? origin : null; }
const cors = o => (o ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {});
const json = (o, data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors(o) } });
const fail = (o, status, error) => json(o, { error }, status);
async function body(req) { try { return await req.json(); } catch (e) { return null; } }

async function account(env, req) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,100})$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  return env.DB.prepare('SELECT * FROM accounts WHERE token_hash = ?').bind(await sha256(m[1])).first();
}

// ---------- routes ----------
async function register(env, o, req) {
  const b = await body(req); if (!b) return fail(o, 400, 'bad_json');
  const parent = cleanName(b.parent), contact = cleanContact(b.contact);
  if (!parent) return fail(o, 400, 'parent');
  if (!contact) return fail(o, 400, 'contact');
  if (b.consent !== true) return fail(o, 400, 'consent');
  const token = randToken(), recovery = recoveryCode(), nick = nickname(), t = now(env);
  const r = await env.DB.prepare('INSERT INTO accounts (token_hash, recovery_hash, parent, contact, nick, lb, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(await sha256(token), await sha256(normRecovery(recovery)), parent, contact, nick, b.lb === false ? 0 : 1, t).run();
  const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM accounts').first()).n;
  await say(env, `🆕 <b>Daftar baharu</b> #${total}\n👤 ${esc(parent)}\n📞 ${esc(contact)}\n🎮 ${esc(nick)}`);
  return json(o, { token, recovery, nick, id: r.meta.last_row_id }, 201);
}

async function restore(env, o, req) {
  const b = await body(req), code = normRecovery(b && b.recovery);
  if (code.length !== 12) return fail(o, 400, 'recovery');
  const a = await env.DB.prepare('SELECT id, nick FROM accounts WHERE recovery_hash = ?').bind(await sha256(code)).first();
  if (!a) return fail(o, 404, 'not_found');
  const token = randToken();   // one device token at a time: the old device is signed out
  await env.DB.prepare('UPDATE accounts SET token_hash = ? WHERE id = ?').bind(await sha256(token), a.id).run();
  return json(o, { token, nick: a.nick });
}

async function me(env, o, a) {
  const owned = (await env.DB.prepare('SELECT item FROM owned WHERE account_id = ?').bind(a.id).all()).results.map(r => r.item);
  const claims = (await env.DB.prepare('SELECT code, item, amount, status, created_at FROM claims WHERE account_id = ? ORDER BY created_at DESC LIMIT 10').bind(a.id).all()).results;
  const save = await env.DB.prepare('SELECT at FROM saves WHERE account_id = ?').bind(a.id).first();
  return json(o, { nick: a.nick, lb: !!a.lb, owned, claims, saveAt: save ? save.at : 0 });
}

async function removeAccount(env, o, a) {
  for (const t of ['saves', 'scores', 'owned', 'claims']) await env.DB.prepare(`DELETE FROM ${t} WHERE account_id = ?`).bind(a.id).run();
  await env.DB.prepare('DELETE FROM accounts WHERE id = ?').bind(a.id).run();
  await say(env, `🗑️ Akaun dipadam oleh ibu bapa: ${esc(a.nick)} (${esc(a.parent)})`);
  return json(o, { ok: true });
}

async function putSave(env, o, req, a) {
  const text = await req.text();
  if (text.length > LIMITS.saveBytes) return fail(o, 413, 'too_large');
  let d; try { d = JSON.parse(text); } catch (e) { return fail(o, 400, 'bad_json'); }
  if (!d || typeof d !== 'object' || typeof d.keys !== 'object' || !d.keys) return fail(o, 400, 'shape');
  const at = now(env);
  await env.DB.prepare('INSERT INTO saves (account_id, data, at) VALUES (?, ?, ?) ON CONFLICT(account_id) DO UPDATE SET data = excluded.data, at = excluded.at').bind(a.id, JSON.stringify({ v: 1, keys: d.keys }), at).run();
  return json(o, { at });
}
async function getSave(env, o, a) {
  const r = await env.DB.prepare('SELECT data, at FROM saves WHERE account_id = ?').bind(a.id).first();
  return json(o, r ? { at: r.at, data: JSON.parse(r.data) } : { at: 0, data: null });
}

async function lbAdd(env, o, req, a) {
  const b = await body(req), n = Math.floor(Number(b && b.n));
  if (!(n >= 1 && n <= LIMITS.perAdd)) return fail(o, 400, 'n');
  const t = now(env), week = weekKey(t), minute = Math.floor(t / 60e3);
  const row = await env.DB.prepare('SELECT score, minute, minute_n FROM scores WHERE account_id = ? AND week = ?').bind(a.id, week).first();
  const usedThisMinute = row && row.minute === minute ? row.minute_n : 0;
  const add = Math.max(0, Math.min(n, LIMITS.perMinute - usedThisMinute, LIMITS.perWeek - (row ? row.score : 0)));   // no human answers 30 a minute
  if (row) await env.DB.prepare('UPDATE scores SET score = score + ?, minute = ?, minute_n = ? WHERE account_id = ? AND week = ?').bind(add, minute, usedThisMinute + add, a.id, week).run();
  else await env.DB.prepare('INSERT INTO scores (account_id, week, score, minute, minute_n) VALUES (?, ?, ?, ?, ?)').bind(a.id, week, add, minute, add).run();
  return json(o, { added: add, score: (row ? row.score : 0) + add, week });
}
// Anonymous play counts. The table is created here on first use too, so a deploy needs no manual D1 step.
let playsReady = false;
async function plays(env) {
  if (playsReady) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS plays (device TEXT NOT NULL, day INTEGER NOT NULL, correct INTEGER NOT NULL DEFAULT 0, minute INTEGER NOT NULL DEFAULT 0, minute_n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (device, day))').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS plays_day ON plays (day)').run();
  try { await env.DB.prepare('ALTER TABLE plays ADD COLUMN reg INTEGER NOT NULL DEFAULT 0').run(); } catch (e) { /* already there */ }
  playsReady = true;
}
async function play(env, o, req, a) {
  const b = await body(req), device = b && b.device, n = Math.floor(Number(b && b.n) || 0);
  if (typeof device !== 'string' || !/^[A-Za-z0-9_-]{16,40}$/.test(device)) return fail(o, 400, 'device');
  if (!(n >= 0 && n <= LIMITS.perAdd)) return fail(o, 400, 'n');
  await plays(env);
  const t = now(env), day = dayStart(t), minute = Math.floor(t / 60e3);
  const row = await env.DB.prepare('SELECT correct, minute, minute_n FROM plays WHERE device = ? AND day = ?').bind(device, day).first();
  const used = row && row.minute === minute ? row.minute_n : 0, add = Math.max(0, Math.min(n, LIMITS.perMinute - used));
  const reg = a ? 1 : 0;   // sent while signed in: this device is on the board under its account, not as a guest
  if (row) await env.DB.prepare('UPDATE plays SET correct = correct + ?, minute = ?, minute_n = ?, reg = MAX(reg, ?) WHERE device = ? AND day = ?').bind(add, minute, used + add, reg, device, day).run();
  else await env.DB.prepare('INSERT INTO plays (device, day, correct, minute, minute_n, reg) VALUES (?, ?, ?, ?, ?, ?)').bind(device, day, add, minute, add, reg).run();
  return json(o, { added: add });
}
// The weekly board: registered players (opted in) and players without an account (by device, generated nickname), together.
const GUESTS = 'SELECT device, MIN(SUM(correct), ?) AS score FROM plays WHERE day >= ? GROUP BY device HAVING SUM(reg) = 0';
async function lbGet(env, o, a, device) {
  await plays(env);
  const t = now(env), week = weekKey(t), w0 = weekStart(t), cap = LIMITS.perWeek;
  const regs = (await env.DB.prepare('SELECT a.nick, s.score, a.id = ? AS me FROM scores s JOIN accounts a ON a.id = s.account_id WHERE s.week = ? AND a.lb = 1 AND s.score > 0 ORDER BY s.score DESC, s.account_id ASC LIMIT 20').bind(a ? a.id : -1, week).all()).results
    .map(r => ({ nick: r.nick, score: r.score, me: !!r.me }));
  const guest = !a && typeof device === 'string' && /^[A-Za-z0-9_-]{16,40}$/.test(device) ? device : null;
  const gs = (await env.DB.prepare(`${GUESTS} AND score > 0 ORDER BY score DESC, device ASC LIMIT 20`).bind(cap, w0).all()).results;
  const guests = await Promise.all(gs.map(async r => ({ nick: await deviceNick(r.device), score: r.score, me: r.device === guest, guest: true })));
  const top = [...regs, ...guests].sort((x, y) => y.score - x.score).slice(0, 20)
    .map((r, i, all) => ({ rank: all.findIndex(x => x.score === r.score) + 1, nick: r.nick, score: r.score, me: r.me, ...(r.guest ? { guest: true } : {}) }));   // equal scores share a place
  const above = async score => (await env.DB.prepare('SELECT COUNT(*) AS n FROM scores s JOIN accounts a ON a.id = s.account_id WHERE s.week = ? AND a.lb = 1 AND s.score > ?').bind(week, score).first()).n
    + (await env.DB.prepare(`SELECT COUNT(*) AS n FROM (${GUESTS} AND score > ?)`).bind(cap, w0, score).first()).n;
  let mine = null;
  if (a) {
    const s = await env.DB.prepare('SELECT score FROM scores WHERE account_id = ? AND week = ?').bind(a.id, week).first(), score = s ? s.score : 0;
    mine = { nick: a.nick, score, rank: score > 0 && a.lb ? (await above(score)) + 1 : null, shown: !!a.lb };
  } else if (guest) {
    const g = await env.DB.prepare(`SELECT score FROM (${GUESTS}) WHERE device = ?`).bind(cap, w0, guest).first(), score = g ? g.score : 0;
    mine = { nick: await deviceNick(guest), score, rank: score > 0 ? (await above(score)) + 1 : null, shown: true, guest: true };
  }
  return json(o, { week, top, me: mine });
}

function payInfo(env, o) {
  if (!env.PAY_ACCOUNT || !env.PAY_BANK || !env.PAY_NAME) return json(o, { open: false });
  return json(o, { open: true, bank: env.PAY_BANK, name: env.PAY_NAME, account: env.PAY_ACCOUNT, prices: PRICES });
}

async function claim(env, o, req, a) {
  if (!env.PAY_ACCOUNT) return fail(o, 403, 'closed');
  let fd; try { fd = await req.formData(); } catch (e) { return fail(o, 400, 'form'); }
  const item = String(fd.get('item') || ''), ref = String(fd.get('ref') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60), file = fd.get('receipt');
  if (!PRICES[item]) return fail(o, 400, 'item');
  if (!file || typeof file === 'string' || !file.size) return fail(o, 400, 'receipt');
  if (file.size > LIMITS.receiptBytes) return fail(o, 413, 'receipt_size');
  if (!/^image\/(jpeg|png|webp)$|^application\/pdf$/.test(file.type)) return fail(o, 400, 'receipt_type');
  if ((await env.DB.prepare('SELECT 1 FROM owned WHERE account_id = ? AND item = ?').bind(a.id, item).first())) return fail(o, 409, 'owned');
  const pend = (await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE account_id = ? AND status = 'pending'").bind(a.id).first()).n;
  if (pend >= LIMITS.pendingClaims) return fail(o, 429, 'pending');
  const code = 'DN-' + randCode(5), t = now(env), amount = PRICES[item];
  await env.DB.prepare("INSERT INTO claims (code, account_id, item, amount, ref, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?)").bind(code, a.id, item, amount, ref || null, t).run();
  const cap = `💳 <b>Bayaran baharu</b> ${code}\n🛍️ ${esc(NAMES[item])} · <b>${rm(amount)}</b>\n👤 ${esc(a.parent)} · 📞 ${esc(a.contact)}\n🎮 ${esc(a.nick)}` + (ref ? `\n🔖 Rujukan: ${esc(ref)}` : '') + `\n\nSemak akaun bank, kemudian tekan Lulus.`;
  const sent = await sendReceipt(env, file, cap, code);
  return json(o, { code, status: 'pending', notified: !!(sent && sent.ok) }, 201);
}

// ---------- owner's bot ----------
async function decide(env, code, ok) {
  const c = await env.DB.prepare('SELECT * FROM claims WHERE code = ?').bind(code).first();
  if (!c) return { msg: `Tiada bayaran ${code}.` };
  if (c.status !== 'pending') return { msg: `${code} sudah ${c.status === 'approved' ? 'diluluskan' : 'ditolak'}.`, c };
  const t = now(env);
  const r = await env.DB.prepare("UPDATE claims SET status = ?, decided_at = ? WHERE code = ? AND status = 'pending'").bind(ok ? 'approved' : 'rejected', t, code).run();
  if (!r.meta.changes) return { msg: `${code} sudah diproses.`, c };
  if (ok) await env.DB.prepare('INSERT OR IGNORE INTO owned (account_id, item, code, at) VALUES (?, ?, ?, ?)').bind(c.account_id, c.item, code, t).run();
  return { msg: `${code} ${ok ? '✅ diluluskan' : '❌ ditolak'}.`, c, done: true };
}

export async function report(env) {
  const t = now(env), d0 = dayStart(t), w0 = d0 - 6 * 864e5, week = weekKey(t), DB = env.DB;
  const one = async (sql, ...v) => (await DB.prepare(sql).bind(...v).first()) || {};
  const acc = await one('SELECT COUNT(*) AS n, SUM(created_at >= ?) AS today, SUM(created_at >= ?) AS week FROM accounts', d0, w0);
  const paid = await one("SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS sen, SUM(decided_at >= ?) AS today, COALESCE(SUM(CASE WHEN decided_at >= ? THEN amount END), 0) AS today_sen FROM claims WHERE status = 'approved'", d0, d0);
  const payers = await one("SELECT COUNT(DISTINCT account_id) AS n FROM claims WHERE status = 'approved'");
  const pend = await one("SELECT COUNT(*) AS n FROM claims WHERE status = 'pending'");
  const board = await one('SELECT COUNT(*) AS n FROM scores WHERE week = ? AND score > 0', week);
  await plays(env); await DB.prepare('DELETE FROM plays WHERE day < ?').bind(d0 - 60 * 864e5).run(); await clean(env, t);
  const today = await one('SELECT COUNT(*) AS n, COALESCE(SUM(correct), 0) AS total FROM plays WHERE day = ?', d0);
  const week7 = await one('SELECT COUNT(DISTINCT device) AS n, COALESCE(SUM(correct), 0) AS total FROM plays WHERE day >= ?', w0);
  const best = (await DB.prepare("SELECT item, COUNT(*) AS n FROM claims WHERE status = 'approved' GROUP BY item ORDER BY n DESC LIMIT 3").all()).results;
  return [
    `📊 <b>Laporan DENAI</b> · ${fmtDate(t).slice(0, 10)}`,
    `👪 Daftar: <b>${acc.n || 0}</b> jumlah · +${acc.today || 0} hari ini · +${acc.week || 0} 7 hari`,
    `💳 Dibayar: <b>${paid.n || 0}</b> (${rm(paid.sen || 0)}) oleh ${payers.n || 0} keluarga · hari ini ${paid.today || 0} (${rm(paid.today_sen || 0)})`,
    `⏳ Menunggu kelulusan: <b>${pend.n || 0}</b>` + (pend.n ? ' → /tunggu' : ''),
    `🎮 Main hari ini: <b>${today.n || 0}</b> peranti · ${today.total || 0} soalan betul`,
    `🎮 Main 7 hari: <b>${week7.n || 0}</b> peranti · ${week7.total || 0} soalan betul (berdaftar atau tidak)`,
    `🏆 Papan minggu ini: ${board.n || 0} pemain berdaftar`,
    best.length ? `🛍️ Paling laku: ${best.map(b => `${esc(NAMES[b.item] || b.item)} ×${b.n}`).join(', ')}` : '🛍️ Belum ada jualan',
  ].join('\n');
}

/** Totals only, for the owner's Haziq OS Worker (private link plus the bot secret). No names, contacts or device ids. */
async function osTotals(env, req) {
  if (!env.TG_SECRET || req.headers.get('x-os-secret') !== env.TG_SECRET) return new Response('no', { status: 403 });
  await plays(env); const t = now(env), d0 = dayStart(t), n = async (sql, ...v) => (await env.DB.prepare(sql).bind(...v).first()).n;
  return Response.json({
    today: await n('SELECT COUNT(*) AS n FROM plays WHERE day = ?', d0), week: await n('SELECT COUNT(DISTINCT device) AS n FROM plays WHERE day >= ?', d0 - 6 * 864e5),
    accountsToday: await n('SELECT COUNT(*) AS n FROM accounts WHERE created_at >= ?', d0), pending: await n("SELECT COUNT(*) AS n FROM claims WHERE status = 'pending'"),
    paidTodaySen: await n("SELECT COALESCE(SUM(amount), 0) AS n FROM claims WHERE status = 'approved' AND decided_at >= ?", d0),
  });
}

async function listClaims(env, status, limit = 10) {
  const rows = (await env.DB.prepare(`SELECT c.code, c.item, c.amount, c.ref, c.created_at, c.decided_at, a.parent, a.contact FROM claims c JOIN accounts a ON a.id = c.account_id WHERE c.status = ? ORDER BY ${status === 'pending' ? 'c.created_at ASC' : 'c.decided_at DESC'} LIMIT ?`).bind(status, limit).all()).results;
  if (!rows.length) return status === 'pending' ? 'Tiada bayaran menunggu. 👍' : 'Belum ada bayaran diluluskan.';
  return rows.map(r => `<b>${r.code}</b> · ${esc(NAMES[r.item])} · ${rm(r.amount)}\n   ${esc(r.parent)} · ${esc(r.contact)} · ${fmtDate(status === 'pending' ? r.created_at : r.decided_at)}` + (r.ref ? ` · ref ${esc(r.ref)}` : '')).join('\n')
    + (status === 'pending' ? '\n\nLuluskan: /lulus DN-XXXXX · Tolak: /tolak DN-XXXXX' : '');
}
async function latestAccounts(env) {
  const rows = (await env.DB.prepare('SELECT parent, contact, nick, created_at FROM accounts ORDER BY id DESC LIMIT 10').all()).results;
  return rows.length ? rows.map(r => `${fmtDate(r.created_at)} · ${esc(r.parent)} · ${esc(r.contact)} · ${esc(r.nick)}`).join('\n') : 'Belum ada pendaftaran.';
}
async function find(env, q) {
  const like = '%' + q.replace(/[%_]/g, '') + '%';
  const rows = (await env.DB.prepare('SELECT id, parent, contact, nick, created_at FROM accounts WHERE parent LIKE ? OR contact LIKE ? OR nick LIKE ? ORDER BY id DESC LIMIT 5').bind(like, like, like).all()).results;
  if (!rows.length) return 'Tiada padanan.';
  const out = [];
  for (const r of rows) {
    const own = (await env.DB.prepare('SELECT item FROM owned WHERE account_id = ?').bind(r.id).all()).results.map(x => NAMES[x.item] || x.item);
    out.push(`${esc(r.parent)} · ${esc(r.contact)} · ${esc(r.nick)}\n   daftar ${fmtDate(r.created_at)} · milik: ${own.length ? esc(own.join(', ')) : '-'}`);
  }
  return out.join('\n');
}
const HELP = ['🤖 <b>Bot DENAI</b>', '/laporan — ringkasan daftar, bayaran, pemain', '/tunggu — bayaran menunggu kelulusan', '/bayar — 10 bayaran terakhir diluluskan',
  '/daftar — 10 pendaftaran terakhir', '/cari nama|telefon — cari keluarga', '/lulus DN-XXXXX · /tolak DN-XXXXX', '/rosak — pemain Planet Rosak dan dari mana', '/suara — cadangan pemain Planet Rosak'].join('\n');

async function webhook(env, req) {
  if (!env.TG_SECRET || req.headers.get('x-telegram-bot-api-secret-token') !== env.TG_SECRET) return new Response('no', { status: 403 });
  const u = await body(req); if (!u) return new Response('ok');
  const owner = id => String(id) === String(env.TG_CHAT);
  if (u.callback_query) {
    const q = u.callback_query, m = /^(ok|no):(DN-[A-Z0-9]{5})$/.exec(q.data || '');
    if (!m || !owner(q.message && q.message.chat && q.message.chat.id)) { await tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: 'Tidak dibenarkan' }); return new Response('ok'); }
    const r = await decide(env, m[2], m[1] === 'ok');
    await tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: r.msg.replace(/<[^>]+>/g, '') });
    if (r.done) await tg(env, 'editMessageCaption', { chat_id: q.message.chat.id, message_id: q.message.message_id, parse_mode: 'HTML',
      caption: esc(q.message.caption || '') + `\n\n${m[1] === 'ok' ? '✅ <b>DILULUSKAN</b>' : '❌ <b>DITOLAK</b>'} · ${fmtDate(now(env))}` });
    return new Response('ok');
  }
  const msg = u.message; if (!msg || !owner(msg.chat && msg.chat.id) || typeof msg.text !== 'string') return new Response('ok');
  const [cmd0, ...rest] = msg.text.trim().split(/\s+/), cmd = cmd0.toLowerCase().replace(/@.*$/, ''), arg = rest.join(' ');
  let out = HELP;
  if (cmd === '/laporan') out = await report(env);
  else if (cmd === '/rosak') out = await rosakReport(env, now(env));
  else if (cmd === '/suara') out = await voices(env);
  else if (cmd === '/tunggu') out = await listClaims(env, 'pending', 20);
  else if (cmd === '/bayar') out = await listClaims(env, 'approved', 10);
  else if (cmd === '/daftar') out = await latestAccounts(env);
  else if (cmd === '/cari') out = arg.length >= 2 ? await find(env, arg) : 'Guna: /cari nama atau nombor telefon';
  else if (cmd === '/lulus' || cmd === '/tolak') { const code = arg.toUpperCase(); out = /^DN-[A-Z0-9]{5}$/.test(code) ? (await decide(env, code, cmd === '/lulus')).msg : 'Guna: /lulus DN-XXXXX'; }
  await say(env, out, { message_thread_id: msg.message_thread_id });   // answer in the topic where the command was typed
  return new Response('ok');
}

async function tgSetup(env, o, url) {
  if (!env.TG_SECRET || url.searchParams.get('key') !== env.TG_SECRET) return fail(o, 403, 'key');
  const hook = `${url.origin}/api/tg/webhook`;
  const r = await tg(env, 'setWebhook', { url: hook, secret_token: env.TG_SECRET, allowed_updates: ['message', 'callback_query'] });
  await tg(env, 'setMyCommands', { commands: [['laporan', 'Ringkasan'], ['tunggu', 'Bayaran menunggu'], ['bayar', 'Bayaran diluluskan'], ['daftar', 'Pendaftaran terbaru'], ['cari', 'Cari keluarga'], ['rosak', 'Pemain Planet Rosak'], ['suara', 'Cadangan pemain']].map(([command, description]) => ({ command, description })) });
  if (r && r.ok) await say(env, '✅ Bot DENAI disambungkan.\n\n' + HELP);
  return json(o, { ok: !!(r && r.ok), webhook: hook, telegram: r });
}

// ---------- entry ----------
export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, method = req.method;
    if (path === '/api/tg/webhook' && method === 'POST') return webhook(env, req);   // from Telegram: no Origin, checked by secret
    if (path === '/api/os/totals' && method === 'GET') return osTotals(env, req);
    const from = req.headers.get('origin'), o = allowedOrigin(env, from) || (path === '/api/rosak' && method === 'POST' ? countOrigin(env, from) : null);
    if (path === '/api/tg/setup' && method === 'GET') return tgSetup(env, o, url);
    if (!path.startsWith('/api/')) return new Response('DENAI API', { status: 404 });
    if (method === 'OPTIONS') return new Response(null, { status: o ? 204 : 403, headers: cors(o) });
    if (!o) return new Response('forbidden', { status: 403 });
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    if (env.RL_API && !(await env.RL_API.limit({ key: ip })).success) return fail(o, 429, 'slow_down');
    try {
      if (path === '/api/register' && method === 'POST') {
        if (env.RL_REGISTER && !(await env.RL_REGISTER.limit({ key: ip })).success) return fail(o, 429, 'slow_down');
        return await register(env, o, req);
      }
      if (path === '/api/restore' && method === 'POST') {
        if (env.RL_REGISTER && !(await env.RL_REGISTER.limit({ key: ip })).success) return fail(o, 429, 'slow_down');
        return await restore(env, o, req);
      }
      if (path === '/api/pay/info' && method === 'GET') return payInfo(env, o);
      if (path === '/api/rosak' && method === 'POST') { const bad = await record(env, await body(req), now(env)); return bad ? fail(o, 400, bad) : json(o, { ok: true }); }
      const a = await account(env, req);
      if (path === '/api/play' && method === 'POST') return await play(env, o, req, a);
      if (path === '/api/lb' && method === 'GET') return await lbGet(env, o, a, url.searchParams.get('device'));
      if (!a) return fail(o, 401, 'auth');
      if (path === '/api/me') {
        if (method === 'GET') return await me(env, o, a);
        if (method === 'DELETE') return await removeAccount(env, o, a);
        if (method === 'PATCH') { const b = await body(req); if (!b || typeof b.lb !== 'boolean') return fail(o, 400, 'lb'); await env.DB.prepare('UPDATE accounts SET lb = ? WHERE id = ?').bind(b.lb ? 1 : 0, a.id).run(); return json(o, { lb: b.lb }); }
      }
      if (path === '/api/save') { if (method === 'GET') return await getSave(env, o, a); if (method === 'PUT') return await putSave(env, o, req, a); }
      if (path === '/api/lb/add' && method === 'POST') return await lbAdd(env, o, req, a);
      if (path === '/api/pay/claim' && method === 'POST') return await claim(env, o, req, a);
      return fail(o, 404, 'not_found');
    } catch (e) {
      console.error(e);
      return fail(o, 500, 'server');
    }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(report(env).then(t => (env.OS_REPORT === '1' ? null : say(env, t))));   // OS_REPORT=1: Haziq OS sends the nightly report; the 60-day cleanup inside report() still runs
  },
};
