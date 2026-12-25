// DENAI API: accounts, cloud save, weekly board, manual-transfer claims and the owner's Telegram bot.
// Usage: npm test (from workers/denai-api)
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { report } from '../src/worker.js';
import { PRICES } from '../src/catalog.js';
import { weekKey, cleanContact, normRecovery } from '../src/util.js';
import { CATALOG } from '../../../denai/game/src/learn/shop.js';
import { fakeD1, fakeTelegram } from './lib/d1.mjs';

const ORIGIN = 'https://haziqbuilds.com';
function setup(extra = {}) {
  const tgf = fakeTelegram(); let t = Date.UTC(2026, 11, 9, 4, 0, 0);
  const env = { DB: fakeD1(), ALLOWED_ORIGINS: ORIGIN, ALLOWED_ORIGIN_SUFFIX: '.ziqfolio.pages.dev', TG_TOKEN: 'x', TG_CHAT: '42', TG_SECRET: 's3cret',
    PAY_BANK: 'Bank', PAY_NAME: 'PEMILIK', PAY_ACCOUNT: '111', FETCH: tgf.FETCH, NOW: () => t, ...extra };
  const call = async (method, path, { body, token, origin = ORIGIN, form, headers = {} } = {}) => {
    const h = { ...headers }; if (origin) h.origin = origin; if (token) h.authorization = 'Bearer ' + token;
    let b; if (form) b = form; else if (body !== undefined) { b = typeof body === 'string' ? body : JSON.stringify(body); h['content-type'] = 'application/json'; }
    const r = await worker.fetch(new Request('https://api.test' + path, { method, headers: h, body: b }), env);
    const txt = await r.text(); let data = null; try { data = JSON.parse(txt); } catch (e) { data = txt; }
    return { status: r.status, data, headers: r.headers };
  };
  const reg = (o = {}) => call('POST', '/api/register', { body: { parent: 'Puan Aminah', contact: '012-345 6789', consent: true, ...o } });
  const receipt = (item = 'penuh', type = 'image/jpeg') => { const fd = new FormData(); fd.set('item', item); fd.set('ref', 'FT123'); fd.set('receipt', new File([new Uint8Array(500)], 'r.jpg', { type })); return fd; };
  const hook = update => call('POST', '/api/tg/webhook', { origin: null, body: update, headers: { 'x-telegram-bot-api-secret-token': 's3cret' } });
  return { env, call, reg, receipt, hook, tg: tgf.calls, tick: ms => { t += ms; }, at: v => { t = v; } };
}

test('server prices match the game catalogue', () => {
  const game = Object.fromEntries(CATALOG.filter(c => c.price > 0).map(c => [c.id, c.price]));
  assert.deepEqual(PRICES, game);
});

test('helpers: contact, recovery, Malaysian week', () => {
  assert.equal(cleanContact('+60 12-345 6789'), '0123456789');
  assert.equal(cleanContact('Ibu@Contoh.MY'), 'ibu@contoh.my');
  assert.equal(cleanContact('12345'), null);
  assert.equal(normRecovery('abcd-efgh-jkmn'), 'ABCDEFGHJKMN');
  assert.equal(weekKey(Date.UTC(2026, 11, 6, 15, 59)), '2026-W49');   // Sun 23:59 MYT
  assert.equal(weekKey(Date.UTC(2026, 11, 6, 16, 0)), '2026-W50');    // Mon 00:00 MYT
  assert.equal(weekKey(Date.UTC(2027, 0, 1, 4)), '2026-W53');
});

test('origins: live and previews only; others refused', async () => {
  const s = setup();
  assert.equal((await s.call('GET', '/api/lb')).status, 200);
  assert.equal((await s.call('GET', '/api/lb', { origin: 'https://claude-denai-unified.ziqfolio.pages.dev' })).status, 200);
  assert.equal((await s.call('GET', '/api/lb', { origin: 'https://evil.example' })).status, 403);
  assert.equal((await s.call('GET', '/api/lb', { origin: 'http://localhost:8765' })).status, 403);
  const pre = await s.call('OPTIONS', '/api/save');
  assert.equal(pre.status, 204); assert.equal(pre.headers.get('access-control-allow-origin'), ORIGIN);
});

test('register: validates, needs consent, notifies the owner, hashes secrets', async () => {
  const s = setup();
  assert.equal((await s.reg({ consent: false })).data.error, 'consent');
  assert.equal((await s.reg({ contact: 'abc' })).data.error, 'contact');
  assert.equal((await s.reg({ parent: 'A' })).data.error, 'parent');
  const r = await s.reg();
  assert.equal(r.status, 201); assert.match(r.data.recovery, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/); assert.match(r.data.nick, /^\S+ \S+ \d\d$/);
  const row = s.env.DB._db.prepare('SELECT * FROM accounts').get();
  assert.equal(row.contact, '0123456789'); assert.notEqual(row.token_hash, r.data.token); assert.equal(row.token_hash.length, 64);
  const msg = s.tg.find(c => c.method === 'sendMessage');
  assert.match(msg.body.text, /Daftar baharu.*#1/s); assert.match(msg.body.text, /Puan Aminah/);
});

test('me, restore on another device signs the old one out, delete removes everything', async () => {
  const s = setup(); const r = (await s.reg()).data;
  assert.equal((await s.call('GET', '/api/me')).status, 401);
  const me = await s.call('GET', '/api/me', { token: r.token });
  assert.deepEqual([me.data.nick, me.data.lb, me.data.owned], [r.nick, true, []]);
  assert.equal((await s.call('POST', '/api/restore', { body: { recovery: 'AAAA-AAAA-AAAA' } })).status, 404);
  const back = await s.call('POST', '/api/restore', { body: { recovery: r.recovery.toLowerCase().replace(/-/g, ' ') } });
  assert.equal(back.status, 200); assert.equal(back.data.nick, r.nick);
  assert.equal((await s.call('GET', '/api/me', { token: r.token })).status, 401);
  assert.equal((await s.call('GET', '/api/me', { token: back.data.token })).status, 200);
  await s.call('PUT', '/api/save', { token: back.data.token, body: { keys: { a: '1' } } });
  assert.equal((await s.call('DELETE', '/api/me', { token: back.data.token })).status, 200);
  for (const t of ['accounts', 'saves']) assert.equal(s.env.DB._db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n, 0);
});

test('cloud save: round trip, size limit, shape', async () => {
  const s = setup(); const { token } = (await s.reg()).data;
  assert.deepEqual((await s.call('GET', '/api/save', { token })).data, { at: 0, data: null });
  const keys = { 'denai-unified-v1': '{"v":3}', 'denai.energy.v1': '{"u":4}' };
  const put = await s.call('PUT', '/api/save', { token, body: { keys } });
  assert.equal(put.status, 200);
  const got = await s.call('GET', '/api/save', { token });
  assert.deepEqual(got.data.data.keys, keys); assert.equal(got.data.at, put.data.at);
  assert.equal((await s.call('PUT', '/api/save', { token, body: { keys: { x: 'y'.repeat(210_000) } } })).status, 413);
  assert.equal((await s.call('PUT', '/api/save', { token, body: { nope: 1 } })).status, 400);
});

test('weekly board: caps per minute, hides opted-out players, resets on Monday', async () => {
  const s = setup(); const a = (await s.reg()).data, b = (await s.reg({ parent: 'Encik Ali', lb: false })).data, c = (await s.reg({ parent: 'Cik Siti' })).data;
  assert.equal((await s.call('POST', '/api/lb/add', { token: a.token, body: { n: 50 } })).status, 400);
  for (let i = 0; i < 4; i++) await s.call('POST', '/api/lb/add', { token: a.token, body: { n: 10 } });
  let me = (await s.call('GET', '/api/lb', { token: a.token })).data.me;
  assert.equal(me.score, 30, 'at most 30 in one minute');
  s.tick(61e3); await s.call('POST', '/api/lb/add', { token: a.token, body: { n: 5 } });
  await s.call('POST', '/api/lb/add', { token: b.token, body: { n: 10 } });
  await s.call('POST', '/api/lb/add', { token: c.token, body: { n: 7 } });
  const lb = (await s.call('GET', '/api/lb', { token: c.token })).data;
  assert.deepEqual(lb.top.map(r => [r.nick, r.score, r.me]), [[a.nick, 35, false], [c.nick, 7, true]]);
  assert.equal(lb.me.rank, 2);
  assert.equal((await s.call('GET', '/api/lb', { token: b.token })).data.me.rank, null, 'opted out: no rank, not listed');
  assert.ok(!JSON.stringify(lb).includes('Aminah'), 'parent names never on the board');
  await s.call('POST', '/api/lb/add', { token: b.token, body: { n: 0 } });
  const d = (await s.reg({ parent: 'Puan Dina' })).data; await s.call('POST', '/api/lb/add', { token: d.token, body: { n: 7 } });
  assert.deepEqual((await s.call('GET', '/api/lb')).data.top.map(r => r.rank), [1, 2, 2], 'equal scores share a place');
  s.at(Date.UTC(2026, 11, 13, 16, 0)); assert.equal((await s.call('GET', '/api/lb')).data.top.length, 0, 'new week');
});

test('payment: closed without bank details', async () => {
  const s = setup({ PAY_ACCOUNT: '' }); const { token } = (await s.reg()).data;
  assert.deepEqual((await s.call('GET', '/api/pay/info')).data, { open: false });
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt() })).status, 403);
});

test('payment: receipt to Telegram with buttons, owner approves, item owned; others cannot approve', async () => {
  const s = setup(); const { token } = (await s.reg()).data;
  const info = (await s.call('GET', '/api/pay/info')).data; assert.equal(info.open, true); assert.equal(info.prices.penuh, 1490);
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt('palsu') })).data.error, 'item');
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt('penuh', 'text/html') })).data.error, 'receipt_type');
  const c = await s.call('POST', '/api/pay/claim', { token, form: s.receipt() });
  assert.equal(c.status, 201); assert.match(c.data.code, /^DN-[A-Z2-9]{5}$/); assert.equal(c.data.notified, true);
  const photo = s.tg.find(x => x.method === 'sendPhoto');
  assert.match(photo.body.caption, /RM14\.90/); assert.match(photo.body.caption, /FT123/); assert.equal(photo.body.photo.type, 'image/jpeg');
  assert.deepEqual(JSON.parse(photo.body.reply_markup).inline_keyboard[0].map(b => b.callback_data), ['ok:' + c.data.code, 'no:' + c.data.code]);
  assert.equal(s.env.DB._db.prepare('SELECT COUNT(*) AS n FROM claims').get().n, 1);
  assert.ok(!JSON.stringify(s.env.DB._db.prepare('SELECT * FROM claims').all()).includes('jpg'), 'receipt not stored');

  const press = (data, chat = 42) => s.hook({ callback_query: { id: 'q', data, message: { message_id: 7, chat: { id: chat }, caption: 'Bayaran baharu' } } });
  assert.equal((await s.call('POST', '/api/tg/webhook', { origin: null, body: {}, headers: { 'x-telegram-bot-api-secret-token': 'wrong' } })).status, 403);
  await press('ok:' + c.data.code, 999);
  assert.deepEqual((await s.call('GET', '/api/me', { token })).data.owned, [], 'a stranger chat cannot approve');
  await press('ok:' + c.data.code);
  const me = (await s.call('GET', '/api/me', { token })).data;
  assert.deepEqual(me.owned, ['penuh']); assert.equal(me.claims[0].status, 'approved');
  assert.match(s.tg.findLast(x => x.method === 'editMessageCaption').body.caption, /DILULUSKAN/);
  await press('no:' + c.data.code);
  assert.match(s.tg.findLast(x => x.method === 'answerCallbackQuery').body.text, /sudah diluluskan/);
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt() })).data.error, 'owned');
});

test('payment: at most 3 waiting claims; /tolak by command', async () => {
  const s = setup(); const { token } = (await s.reg()).data;
  const codes = [];
  for (let i = 0; i < 3; i++) codes.push((await s.call('POST', '/api/pay/claim', { token, form: s.receipt('penuh') })).data.code);
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt('penuh') })).data.error, 'pending');
  await s.hook({ message: { chat: { id: 42 }, text: '/tolak ' + codes[0].toLowerCase() } });
  assert.match(s.tg.findLast(x => x.method === 'sendMessage').body.text, /ditolak/);
  assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt('penuh') })).status, 201);
});

test('payment: characters and trails are not sold for money (permata only, M10)', async () => {
  const s = setup(); const { token } = (await s.reg()).data;
  for (const it of ['watak-ungu', 'jejak-api']) assert.equal((await s.call('POST', '/api/pay/claim', { token, form: s.receipt(it) })).data.error, 'item');
  assert.deepEqual(Object.keys((await s.call('GET', '/api/pay/info')).data.prices), ['penuh']);
});

test('owner bot: /laporan counts, /tunggu, /bayar, /daftar, /cari; strangers ignored', async () => {
  const s = setup(); const a = (await s.reg()).data; const b = (await s.reg({ parent: 'Encik Ali', contact: 'ali@contoh.my' })).data;
  const c1 = (await s.call('POST', '/api/pay/claim', { token: a.token, form: s.receipt('penuh') })).data.code;
  await s.call('POST', '/api/pay/claim', { token: b.token, form: s.receipt('penuh') });
  await s.hook({ message: { chat: { id: 42 }, text: '/lulus ' + c1 } });
  await s.call('POST', '/api/lb/add', { token: a.token, body: { n: 4 } });
  const text = async cmd => { await s.hook({ message: { chat: { id: 42 }, text: cmd } }); return s.tg.findLast(x => x.method === 'sendMessage').body.text; };
  const r = await text('/laporan');
  assert.match(r, /Daftar: <b>2<\/b> jumlah · \+2 hari ini/); assert.match(r, /Dibayar: <b>1<\/b> \(RM14\.90\) oleh 1 keluarga/);
  assert.match(r, /Menunggu kelulusan: <b>1<\/b>/); assert.match(r, /Papan minggu ini: 1 pemain berdaftar/); assert.match(r, /Main hari ini: <b>0<\/b> peranti/); assert.match(r, /DENAI Penuh ×1/);
  assert.equal(r, await report(s.env));
  assert.match(await text('/tunggu'), /DENAI Penuh · RM14\.90\n   Encik Ali/);
  assert.match(await text('/bayar'), new RegExp(c1 + '.*Puan Aminah', 's'));
  assert.match(await text('/daftar'), /Encik Ali · ali@contoh\.my/);
  assert.match(await text('/cari aminah'), /milik: DENAI Penuh/);
  assert.match(await text('/apa'), /Bot DENAI/);
  const n = s.tg.length; await s.hook({ message: { chat: { id: 7 }, text: '/laporan' } }); assert.equal(s.tg.length, n, 'stranger gets nothing');
});

test('daily cron sends the report; setup registers the webhook only with the secret', async () => {
  const s = setup(); let p; await worker.scheduled({}, s.env, { waitUntil: x => { p = x; } }); await p;
  assert.match(s.tg.findLast(x => x.method === 'sendMessage').body.text, /Laporan DENAI/);
  assert.equal((await s.call('GET', '/api/tg/setup?key=no', { origin: null })).status, 403);
  const ok = await s.call('GET', '/api/tg/setup?key=s3cret', { origin: null });
  assert.equal(ok.data.webhook, 'https://api.test/api/tg/webhook');
  assert.equal(s.tg.find(x => x.method === 'setWebhook').body.secret_token, 's3cret');
});

test('anonymous play: counted in the report without an account; bad ids, sizes and floods refused', async () => {
  const s = setup(), A = 'a'.repeat(32), B = 'b1c2d3e4f5a6b7c8';
  assert.equal((await s.call('POST', '/api/play', { body: { device: A, n: 0 } })).status, 200, 'no token needed');
  assert.equal((await s.call('POST', '/api/play', { body: { device: A, n: 4 } })).data.added, 4);
  await s.call('POST', '/api/play', { body: { device: B, n: 3 } });
  assert.equal((await s.call('POST', '/api/play', { body: { device: 'short', n: 1 } })).status, 400);
  assert.equal((await s.call('POST', '/api/play', { body: { device: 'x<script>'.repeat(3), n: 1 } })).status, 400);
  assert.equal((await s.call('POST', '/api/play', { body: { device: A, n: 11 } })).status, 400);
  assert.equal((await s.call('POST', '/api/play', { body: { device: A, n: 1 }, origin: 'https://evil.example' })).status, 403);
  for (let i = 0; i < 3; i++) await s.call('POST', '/api/play', { body: { device: B, n: 10 } });   // 33 in one minute: capped at 30
  let r = await report(s.env);
  assert.match(r, /Main hari ini: <b>2<\/b> peranti · 34 soalan betul/);
  assert.match(r, /Main 7 hari: <b>2<\/b> peranti · 34 soalan betul/);
  assert.match(r, /Papan minggu ini: 0 pemain berdaftar/);
  s.tick(864e5); await s.call('POST', '/api/play', { body: { device: A, n: 2 } });   // next day: same device again
  r = await report(s.env);
  assert.match(r, /Main hari ini: <b>1<\/b> peranti · 2 soalan betul/);
  assert.match(r, /Main 7 hari: <b>2<\/b> peranti · 36 soalan betul/, 'a device is counted once over 7 days');
  s.tick(70 * 864e5); r = await report(s.env);
  assert.match(r, /Main 7 hari: <b>0<\/b> peranti/);
  assert.equal((await s.env.DB.prepare('SELECT COUNT(*) AS n FROM plays').first()).n, 0, 'old rows deleted');
});

test('weekly board: players without an account are listed by device under a stable generated nickname', async () => {
  const s = setup(), A = 'g'.repeat(24), B = 'h2'.repeat(10), a = (await s.reg()).data;
  await s.call('POST', '/api/play', { body: { device: A, n: 9 } });
  await s.call('POST', '/api/play', { body: { device: B, n: 3 } });
  await s.call('POST', '/api/lb/add', { token: a.token, body: { n: 5 } });
  await s.call('POST', '/api/play', { token: a.token, body: { device: 'r'.repeat(20), n: 5 } });   // the registered player's own device
  const lb = (await s.call('GET', '/api/lb?device=' + A)).data;
  assert.deepEqual(lb.top.map(r => [r.score, !!r.guest]), [[9, true], [5, false], [3, true]], 'guests next to registered players; a signed-in device is not listed twice');
  assert.match(lb.top[0].nick, /^\S.* \S+ \d\d$/); assert.ok(lb.top[0].me && !lb.top[1].me);
  assert.deepEqual([lb.me.nick, lb.me.score, lb.me.rank, lb.me.guest], [lb.top[0].nick, 9, 1, true]);
  assert.equal((await s.call('GET', '/api/lb?device=' + A)).data.me.nick, lb.me.nick, 'the same nickname every time');
  assert.ok(!JSON.stringify(lb).includes(A) && !JSON.stringify(lb).includes(B), 'device ids never on the board');
  const fresh = (await s.call('GET', '/api/lb?device=' + 'z'.repeat(20))).data.me; assert.deepEqual([fresh.score, fresh.rank], [0, null]);
  s.at(Date.UTC(2027, 0, 4, 16, 1)); assert.equal((await s.call('GET', '/api/lb')).data.top.length, 0, 'guests reset with the week too');
});

test('topics: replies stay where the command was typed; automatic messages go to TG_TOPIC', async () => {
  const s = setup({ TG_TOPIC: '77' }); const last = () => s.tg.at(-1).body;
  const a = (await s.reg()).data; assert.equal(last().message_thread_id, 77);
  await s.hook({ message: { chat: { id: 42 }, text: '/tunggu', message_thread_id: 5 } }); assert.equal(last().message_thread_id, 5);
  await s.hook({ message: { chat: { id: 42 }, text: '/tunggu' } }); assert.equal(last().message_thread_id, undefined);
  await s.call('POST', '/api/pay/claim', { token: a.token, form: s.receipt() }); assert.equal(last().message_thread_id, '77');
  const plain = setup(); await plain.reg(); assert.equal('message_thread_id' in plain.tg.at(-1).body, false);
});

test('Haziq OS: totals need the secret and hold no personal data; OS_REPORT silences the nightly message', async () => {
  const s = setup({ OS_REPORT: '1' }); await s.reg(); await s.call('POST', '/api/play', { body: { device: 'abcdefghijklmnop1234', n: 2 } });
  assert.equal((await s.call('GET', '/api/os/totals')).status, 403);
  const r = (await s.call('GET', '/api/os/totals', { origin: null, headers: { 'x-os-secret': 's3cret' } })).data; assert.deepEqual(r, { today: 1, week: 1, accountsToday: 1, pending: 0, paidTodaySen: 0 });
  const n = s.tg.length; let p; await worker.scheduled({}, s.env, { waitUntil: x => { p = x; } }); await p; assert.equal(s.tg.length, n);
});
