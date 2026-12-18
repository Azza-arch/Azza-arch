// M6-M9 end to end against the real API code (workers/denai-api over node:sqlite, Telegram recorded):
// register behind the parent gate, recovery code, cloud save, weekly board, pay by transfer + receipt, owner approves in
// Telegram, the pass arrives; restore on another device signs the old one out; delete removes the account.
// Usage: node tests/e2e/cloud.cjs
const { chromium } = require('playwright');
const path = require('path');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

(async () => {
  const { startApi } = await import(path.resolve(__dirname, '../../../../workers/denai-api/tests/lib/local.mjs'));
  const api = await startApi(); const { srv, url } = await start();
  const GAME = url + '?api=' + encodeURIComponent(api.url);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  const open = async () => { const c = await b.newContext({ viewport: { width: 960, height: 540 } }); await c.grantPermissions(['clipboard-read', 'clipboard-write']); const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(GAME); await p.waitForSelector('[data-screen=title]'); return p; };
  const hold = async p => { await p.waitForSelector('[data-gate]'); const q = await (await p.$('[data-act=gate-hold]')).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(3300); await p.mouse.up(); };
  const tgLast = m => api.tg.filter(c => c.method === m).pop();
  const hook = body => fetch(api.url + '/api/tg/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'local-secret' }, body: JSON.stringify(body) });
  const ls = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);

  const p = await open();
  ok(!(await p.$('text=Muat turun kemajuan')), 'the JSON download button is gone from the title card');
  ok(!!(await p.$('[data-act=board]')) && /Akaun/.test(await p.textContent('[data-act=account]')), 'title card: Papan mata + Akaun');

  // anonymous play: counted for the owner's report before any account
  await p.evaluate(async () => { const m = await import('./src/net/api.js'); m.countCorrect(); m.countCorrect(); await m.flushPlay(); });
  let anon = (await (await fetch(api.url + '/api/tg/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'local-secret' }, body: JSON.stringify({ message: { chat: { id: 42 }, text: '/laporan' } }) })).text(), tgLast('sendMessage').body.text);
  ok(/Main hari ini: <b>1<\/b> peranti · 2 soalan betul/.test(anon) && /Daftar: <b>0<\/b>/.test(anon), 'not registered: the device and its 2 correct answers are in /laporan', anon.split('\n').slice(1, 6).join(' | '));
  ok(!(await ls(p, 'denai.lbq.v1')), 'not registered: nothing queued for the weekly board');

  // board before an account
  await p.click('[data-act=board]'); await p.waitForSelector('[data-act=lb-guest]');
  const guest = await p.textContent('[data-act=lb-guest]'), rows = await p.$$eval('.lb-row', r => r.map(x => [x.className, x.textContent]));
  ok(/#1 · 2 mata/.test(guest) && rows.length === 1 && /is-me/.test(rows[0][0]) && /2 mata/.test(rows[0][1]), 'board without an account: listed under a generated nickname, first with 2 correct', guest + ' ' + JSON.stringify(rows));
  await p.click('[data-act=lb-register]'); await p.waitForSelector('[data-screen=account]');

  // register
  await p.click('[data-act=register]'); await hold(p); await p.waitForSelector('[data-dialog=reg-title]');
  await p.fill('input[name=parent]', 'Puan Aminah'); await p.fill('input[name=contact]', '012-345 6789');
  await p.click('[data-act=reg-send]'); ok(/setuju|persetujuan/i.test(await p.textContent('.form-err')), 'consent is required');
  await p.check('input[name=consent]'); await p.click('[data-act=reg-send]');
  await p.waitForSelector('[data-recovery]'); const code = await p.getAttribute('[data-recovery]', 'data-recovery');
  ok(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code), 'recovery code shown once', code);
  ok(/Daftar baharu/.test(tgLast('sendMessage').body.text) && /Puan Aminah/.test(tgLast('sendMessage').body.text), 'owner gets a Telegram message for the new family');
  await p.click('[data-act=rec-done]'); await p.waitForSelector('[data-signed-in]');
  const acc = await ls(p, 'denai.account.v1'); const nick = await p.getAttribute('[data-nick]', 'data-nick');
  ok(acc && acc.nick === nick && !JSON.stringify(acc).includes(code.replace(/-/g, '')), 'device keeps the token and nickname, not the recovery code', nick);
  const saved = await (await fetch(api.url + '/api/save', { headers: { authorization: 'Bearer ' + acc.token, origin: 'http://127.0.0.1' } })).json();
  ok(saved.at > 0 && typeof saved.data.keys === 'object', 'cloud copy created right after registering', JSON.stringify(saved).slice(0, 160));

  // board: three correct answers
  await p.evaluate(async () => { const m = await import('./src/net/api.js'); m.countCorrect(); m.countCorrect(); m.countCorrect(); await m.flushBoard(); await m.flushPlay(); });
  await p.click('[data-act=back]'); await p.waitForSelector('[data-screen=title]');
  ok((await p.textContent('[data-act=account]')).includes(nick), 'title shows the nickname on the Akaun button');
  await p.click('[data-act=board]'); await p.waitForSelector('[data-act=lb-list]');
  ok(/#1 · 3 mata/.test(await p.textContent('[data-act=lb-me]')) && !!(await p.$('.lb-row.is-me')), 'board: 3 correct answers, first place, own row highlighted');
  ok(!(await p.textContent('[data-screen=board]')).includes('Aminah'), 'parent name never on the board');
  await p.click('[data-act=back]');

  // buy DENAI Penuh by transfer
  await p.click('[data-act=shop]'); await p.waitForSelector('[data-screen=shop]');
  await p.click('[data-act=buy][data-item=penuh]'); await hold(p); await p.waitForSelector('[data-act=pay-bank]');
  ok(/1234 5678 9012/.test(await p.textContent('[data-act=pay-bank]')) && /RM14\.90/.test(await p.textContent('[data-pay]')), 'pay dialog: bank details from the server and the exact amount');
  await p.click('[data-act=pay-send]'); ok(/resit/i.test(await p.textContent('.form-err')), 'a receipt is required');
  await p.setInputFiles('[data-act=pay-file]', { name: 'resit.png', mimeType: 'image/png', buffer: PNG }); await p.fill('[data-act=pay-ref]', 'FT998877');
  await p.click('[data-act=pay-send]'); await p.waitForSelector('[data-claim-code]');
  const claim = await p.getAttribute('[data-claim-code]', 'data-claim-code');
  const photo = tgLast('sendPhoto');
  ok(/^DN-/.test(claim) && photo && photo.body.caption.includes(claim) && /FT998877/.test(photo.body.caption), 'receipt goes to the owner on Telegram with Lulus/Tolak', claim);
  await p.click('[data-act=pay-ok]');
  ok(!!(await p.$('[data-item=penuh] [data-state=pending]')), 'Kedai shows "Menunggu kelulusan"');
  ok(!((await ls(p, 'denai.shop.v1')) || { owned: [] }).owned.includes('penuh'), 'nothing granted before approval');

  // owner approves in Telegram
  await hook({ callback_query: { id: 'q1', data: 'ok:' + claim, message: { message_id: 3, chat: { id: 42 }, caption: 'Bayaran baharu' } } });
  ok(/DILULUSKAN/.test(tgLast('editMessageCaption').body.caption), 'Telegram message marked DILULUSKAN');
  await p.click('[data-act=back]'); await p.click('[data-act=shop]'); await p.waitForSelector('[data-shop-notice]');
  ok(/Pembelian diluluskan/.test(await p.textContent('[data-shop-notice]')), 'next visit to Kedai: "Pembelian diluluskan!"');
  await p.click('[data-act=shop-ok]');
  ok(!!(await p.$('[data-item=penuh] [data-state=owned]')), 'DENAI Penuh owned');
  await p.click('[data-act=back]'); await p.waitForSelector('[data-act=energy]');
  ok((await p.textContent('[data-act=energy]')).includes('∞'), 'title: unlimited energy');
  await hook({ message: { chat: { id: 42 }, text: '/laporan' } });
  const rep = tgLast('sendMessage').body.text;
  ok(/Daftar: <b>1<\/b>/.test(rep) && /Dibayar: <b>1<\/b> \(RM14\.90\)/.test(rep) && /Main hari ini: <b>1<\/b> peranti · 5 soalan betul/.test(rep) && /Papan minggu ini: 1 pemain berdaftar/.test(rep), '/laporan: 1 family, 1 paid RM14.90, 1 device with 5 correct answers (2 before registering), 1 on the board', rep);

  // another device: restore with the recovery code
  await p.evaluate(async () => { const m = await import('./src/net/api.js'); await m.syncNow(); });   // push the pass to the cloud copy
  const q = await open(); await q.evaluate(() => localStorage.clear()); await q.reload(); await q.waitForSelector('[data-screen=title]');
  await q.click('[data-act=account]'); await q.click('[data-act=restore]'); await q.fill('input[name=recovery]', 'zzzz-zzzz-zzzz'); await q.click('[data-act=restore-send]');
  await q.waitForFunction(() => /tidak dijumpai/.test(document.querySelector('.form-err')?.textContent || ''));
  ok(true, 'a wrong recovery code is refused');
  await q.fill('input[name=recovery]', code.toLowerCase()); await Promise.all([q.waitForNavigation(), q.click('[data-act=restore-send]')]);
  await q.waitForSelector('[data-screen=title]');
  ok((await q.textContent('[data-act=account]')).includes(nick) && (await q.textContent('[data-act=energy]')).includes('∞'), 'restored: same nickname and the pass on the new device');
  const r401 = await p.evaluate(async () => { const m = await import('./src/net/api.js'); const r = await m.me(); return [r.status, m.signedIn()]; });
  ok(r401[0] === 401 && r401[1] === false, 'the old device is signed out');

  // delete the account
  await q.click('[data-act=account]'); await q.waitForSelector('[data-signed-in]'); await q.click('[data-act=delete]'); await hold(q);
  await q.click('[data-act=cf-yes]'); await q.waitForSelector('[data-act=register]');
  const n = await (await fetch(api.url + '/api/lb', { headers: { origin: 'http://127.0.0.1' } })).json();
  ok(n.top.length === 0 && api.env.DB._db.prepare('SELECT COUNT(*) AS n FROM accounts').get().n === 0, 'delete: account and board entry gone');

  // no server: the game stays local and says so
  const z = await (await b.newContext()).newPage(); z.on('pageerror', e => errors.push(e.message)); await z.goto(url); await z.waitForSelector('[data-screen=title]');
  await z.click('[data-act=account]'); await z.waitForSelector('[data-act=no-api]'); ok(true, 'without a server: Akaun says it is not available here');

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); api.srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
