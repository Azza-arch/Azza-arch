// Planet Rosak counts and feedback: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { numbers, cleanComment } from '../src/rosak.js';
import { report } from '../src/worker.js';
import { fakeD1, fakeTelegram } from './lib/d1.mjs';

const DAY = 864e5, dev = i => i.toString(16).padStart(32, '0');
function setup() {
  const tgf = fakeTelegram(); let t = Date.UTC(2026, 11, 28, 4);
  const env = { DB: fakeD1(), ALLOWED_ORIGINS: 'https://haziqbuilds.com', TG_TOKEN: 'x', TG_CHAT: '42', TG_SECRET: 's3cret', FETCH: tgf.FETCH, NOW: () => t };
  // text/plain, as the game sends it: no CORS preflight
  const send = async (b, origin = 'https://haziqbuilds.com') => (await worker.fetch(new Request('https://api.test/api/rosak', { method: 'POST', headers: { origin, 'content-type': 'text/plain' }, body: JSON.stringify(b) }), env)).status;
  const bot = async (text, id = 42) => { const n = tgf.calls.length; await worker.fetch(new Request('https://api.test/api/tg/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 's3cret' }, body: JSON.stringify({ message: { chat: { id }, text } }) }), env); return tgf.calls.length > n ? tgf.calls.at(-1).body.text : null; };
  return { env, send, bot, now: () => t, tick: ms => { t += ms; } };
}

test('rosak: bad ids, events, answers and origins are refused', async () => {
  const s = setup();
  for (const b of [null, {}, { d: 'x', e: 'mula' }, { d: dev(1) }, { d: dev(1), e: 'mula); DROP TABLE rosak_hari' }, { d: dev(1), e: 'suara' }, { d: dev(1), e: 'suara', j: 'toString' }, { d: dev(1), e: 'ramai' }]) assert.equal(await s.send(b), 400, JSON.stringify(b));
  assert.equal(await s.send({ d: dev(1), e: 'mula' }, 'https://evil.example'), 403);
  assert.equal((await numbers(s.env, s.now())).lawat, 0);
});

test('rosak: a site in COUNT_ORIGINS may send counts and reach nothing else', async () => {
  const s = setup(), itch = 'https://html-classic.itch.zone', call = async (path, method, origin) => (await worker.fetch(new Request('https://api.test' + path, { method, headers: { origin }, ...(method === 'POST' ? { body: '{}' } : {}) }), s.env)).status;
  assert.equal(await s.send({ d: dev(1), e: 'buka', dari: 'itch' }, itch), 403, 'not set: refused'); s.env.COUNT_ORIGINS = itch;
  assert.equal(await s.send({ d: dev(1), e: 'buka', dari: 'itch' }, itch), 200);
  for (const o of ['null', itch + '.evil.example', 'http://html-classic.itch.zone', '']) assert.equal(await s.send({ d: dev(1), e: 'buka' }, o), 403, o);
  for (const [p, m] of [['/api/register', 'POST'], ['/api/restore', 'POST'], ['/api/pay/info', 'GET'], ['/api/pay/claim', 'POST'], ['/api/me', 'GET'], ['/api/save', 'GET'], ['/api/lb', 'GET'], ['/api/play', 'POST'], ['/api/rosak', 'OPTIONS']]) assert.equal(await call(p, m, itch), 403, p);
});

test('rosak: visitors, players, sources, rooms, next-day return and invited players', async () => {
  const s = setup(), ev = (i, e, o) => s.send({ d: dev(i), e, ...o });
  await ev(1, 'lihat', { dari: 'threads' }); await ev(1, 'buka', { dari: 'kawan' }); await ev(1, 'mula', { r: 1 }); await ev(1, 'menang', { r: 1 }); await ev(1, 'bilik'); await ev(1, 'bilik'); await ev(1, 'kawan'); await ev(1, 'kongsi');
  await ev(2, 'buka', { dari: 'bilik' }); await ev(2, 'mula', { r: 1 }); await ev(2, 'kalah'); await ev(3, 'lihat'); await ev(4, 'lihat', { dari: '<b>x' });
  let n = await numbers(s.env, s.now());
  assert.deepEqual([n.semua, n.hariIni, n.lawat, n.main, n.ramai, n.mula, n.menang, n.kalah, n.bilik, n.kawan, n.kongsi, n.baru, n.dibawa, n.asas], [2, 2, 4, 2, 2, 2, 1, 1, 2, 1, 1, 2, 1, 0]);
  assert.deepEqual(Object.fromEntries(n.dariBaru), { threads: 1, bilik: 1 }, 'the first tag wins');
  s.tick(DAY); await ev(1, 'buka'); n = await numbers(s.env, s.now());
  assert.equal(n.semalam, 2); assert.equal(n.dariSemalam.length, 2); assert.equal(n.asas, 0, 'the next day is not over yet');
  s.tick(DAY); n = await numbers(s.env, s.now()); assert.deepEqual([n.asas, n.esok], [2, 1]);
  const r = await s.bot('/rosak'); assert.match(r, /Pernah main: <b>2<\/b>/); assert.match(r, /Kembali esoknya: 50% \(1\/2\)/); assert.match(r, /Pelawat yang mula main: 50% \(2\/4\)/); assert.match(r, /5\.0 daripada setiap 10/);
  assert.equal(await s.bot('/rosak', 7), null, 'only the owner');
});

test('rosak: how far players get, and where most of them stop', async () => {
  const s = setup(), t = (i, n) => s.send({ d: dev(i), e: 'tahap', n });
  for (const n of [-1, 6, 1.5, '1', null, undefined]) assert.equal(await t(1, n), 400, String(n));
  await s.send({ d: dev(9), e: 'mula' }); assert.match(await s.bot('/rosak'), /Sampai mana pemain pergi: belum ada data/);
  s.tick(DAY); for (const i of [1, 2, 3, 4, 5]) await s.send({ d: dev(i), e: 'mula' });
  for (const [i, n] of [[1, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [3, 0], [4, 0]]) assert.equal(await t(i, n), 200);
  assert.deepEqual((await numbers(s.env, s.now())).had, [5, 4, 2, 1, 1, 0, 0], 'a day before this count began is left out');
  await t(7, 2); assert.deepEqual((await numbers(s.env, s.now())).had, [6, 5, 3, 2, 1, 0, 0], 'a saved round continued without a new start still counts once');
  const r = await s.bot('/rosak'); assert.match(r, /mula 6, angkat bintang 83% \(5\/6\), selamat 1 bintang 50% \(3\/6\)/); assert.match(r, /Paling ramai berhenti: <b>semasa lari dengan bintang pertama<\/b> \(2 peranti\)/); assert.doesNotMatch(r, /Pusingan penuh/);
  s.tick(61 * DAY); await report(s.env); assert.equal(s.env.DB._db.prepare('SELECT COUNT(*) AS n FROM rosak_tahap').get().n, 0);
});

test('rosak: comments lose contacts, are escaped, limited per day and carry no device', async () => {
  assert.equal(cleanComment('call 012-345 6789 atau a.b@c.my ya\nok'), 'call [dibuang] atau [dibuang] ya ok'); assert.equal(cleanComment('level 3, 5 bintang'), 'level 3, 5 bintang'); assert.equal(cleanComment('x'.repeat(500)).length, 200);
  const s = setup(); await s.send({ d: dev(1), e: 'suara', j: 'nak' }); await s.send({ d: dev(1), e: 'suara', t: 'Lava <b>laju</b> sangat' });
  for (let i = 0; i < 5; i++) assert.equal(await s.send({ d: dev(1), e: 'suara', j: 'tak' }), 200);
  assert.deepEqual((await numbers(s.env, s.now())).jawab, { nak: 1, tak: 2 });
  const v = await s.bot('/suara'); assert.match(v, /Lava &lt;b&gt;laju&lt;\/b&gt; sangat/);
  assert.equal('device' in s.env.DB._db.prepare('SELECT * FROM rosak_suara').get(), false);
});

test('rosak: counters are capped, day rows go after 60 days, the total stays', async () => {
  const s = setup(); for (let i = 0; i < 205; i++) await s.send({ d: dev(1), e: 'mula' }); await s.send({ d: dev(1), e: 'suara', t: 'ok' });
  assert.equal((await numbers(s.env, s.now())).mula, 200);
  s.tick(61 * DAY); await report(s.env); const c = q => s.env.DB._db.prepare('SELECT COUNT(*) AS n FROM ' + q).get().n;
  assert.deepEqual([c('rosak_hari'), c('rosak_suara'), (await numbers(s.env, s.now())).semua], [0, 0, 1]);
});

test('rosak: a saved mine continued counts as playing, collapses keep their star, and tries are counted', async () => {
  const s = setup(); await s.send({ d: dev(1), e: 'mula' }); s.tick(DAY); await s.send({ d: dev(1), e: 'buka' }); await s.send({ d: dev(1), e: 'sambung' }); await s.send({ d: dev(1), e: 'sambung' });
  let n = await numbers(s.env, s.now()); assert.deepEqual([n.hariIni, n.semalam, n.main, n.mula], [1, 1, 1, 1]);
  for (const b of [0, 0, 2, undefined]) assert.equal(await s.send({ d: dev(1), e: 'kalah', b }), 200); await s.send({ d: dev(1), e: 'cuba' });
  for (const b of [5, -1, '1', null, 0.5]) assert.equal(await s.send({ d: dev(1), e: 'kalah', b }), 400, String(b));
  n = await numbers(s.env, s.now()); assert.deepEqual([n.kalah, n.lain], [4, { cuba: 1, runtuh0: 2, runtuh2: 1, sambung: 2 }]);
  assert.match(await s.bot('/rosak'), /Runtuh ketika: belum ada bintang 2, 2 bintang dah selamat 1\. Cuba lagi selepas runtuh: 33% \(1\/3\)/);
  s.tick(61 * DAY); await report(s.env); assert.equal(s.env.DB._db.prepare('SELECT COUNT(*) AS n FROM rosak_lain').get().n, 0);
});

test('rosak: tables are made on first use when the migration was never run', async () => {
  const s = setup(); for (const t of ['rosak_peranti', 'rosak_hari', 'rosak_suara', 'rosak_tahap', 'rosak_lain']) s.env.DB._db.exec('DROP TABLE ' + t);
  assert.equal(await s.send({ d: dev(1), e: 'mula' }), 200); assert.equal((await numbers(s.env, s.now())).semua, 1);
});
