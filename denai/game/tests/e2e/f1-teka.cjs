// Fasa 1 Denai: the Teka harian page (/denai/teka/). One puzzle a day, five tries, colour tiles with arrows, a new example after
// each wrong try, a spoiler-free share grid, the streak, and shields bought with permata from the shop wallet.
// Usage: node tests/e2e/f1-teka.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const origin = new URL(url).origin; const b = await chromium.launch(); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const shot = async n => { if (shotDir) await page.screenshot({ path: `${shotDir}/${n}.png`, fullPage: true }); };
  const T = await import(require('path').resolve(__dirname, '../../../teka/teka-logic.js'));
  const day = '2026-12-16', P = T.puzzle(day);
  const go = async d => { await page.goto(`${origin}/denai/teka/index.html?hari=${d}`); await page.waitForSelector('.teka__head'); };
  const guess = async (a, b) => { await page.fill('#ga', String(a)); await page.fill('#gb', String(b)); await page.click('[data-act=teka]'); };

  // the two days before were played: the streak should reach today
  await page.goto(`${origin}/denai/teka/index.html`);
  await page.evaluate(([d1, d2]) => {
    localStorage.setItem('denai.teka.v1', JSON.stringify({ v: 1, days: { [d1.d]: { guesses: [{ a: d1.a, b: d1.b }] }, [d2.d]: { guesses: [{ a: d2.a, b: d2.b }] } }, shields: 0 }));
    localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: [], skin: 'watak-hijau', trail: 'jejak-tiada', gems: 25 }));
  }, [{ d: '2026-12-14', ...T.puzzle('2026-12-14') }, { d: '2026-12-15', ...T.puzzle('2026-12-15') }]);
  await go(day);
  ok(/Teka harian #6/.test(await page.textContent('.kicker')), 'header: the puzzle number of the day', await page.textContent('.kicker'));
  ok((await page.$$('.examples li')).length === 1, 'one example at the start');
  ok((await page.$$('.row--empty')).length === 5, 'five empty tries');
  await shot('teka-mula');

  await page.click('[data-act=teka]'); ok(/Isi kedua-dua/.test(await page.textContent('.note')), 'empty guess: a gentle note, no try used');
  await guess(P.a + 1, P.b + 5);
  const t1 = await page.$$eval('.row:not(.row--empty) .tile', ts => ts.map(t => t.className + '|' + t.textContent));
  ok(/tile--y/.test(t1[0]) && /↓/.test(t1[0]) && /tile--x/.test(t1[1]) && /↓/.test(t1[1]), 'try 1: yellow + down arrow (1 away), grey + down arrow', t1.join(' '));
  ok((await page.$$('.examples li')).length === 2, 'a wrong try shows one more example');
  ok(/tidak padan/.test(await page.textContent('.note')), 'a guess that does not fit the example gets a tip');
  await shot('teka-cuba');
  await guess(P.a, P.b);
  await page.waitForSelector('[data-result=menang]');
  ok(/Betul dalam 2 cubaan/.test(await page.textContent('.result h2')), 'win in 2 tries');
  const grid = await page.textContent('.grid');
  ok(grid.startsWith('DENAI Teka #6 2/5\n') && grid.includes('🟨⬛') && grid.includes('🟩🟩') && grid.includes('haziqbuilds.com/denai/teka/'), 'share grid: number, score, colours, link', JSON.stringify(grid));
  ok(await page.getAttribute('[data-streak]', 'data-streak') === '3', 'streak: three days in a row', await page.getAttribute('[data-streak]', 'data-streak'));
  await page.click('[data-act=kongsi]');
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  ok(clip === grid || /Disalin/.test(await page.textContent('[data-act=kongsi]')), 'share: the grid is copied');

  // shields: buy one with permata (25 -> 15), then skip a day; the shield keeps the streak
  await page.click('[data-act=beli-perisai]');
  ok(await page.getAttribute('.shield', 'data-shields') === '1', 'shield: bought with permata');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('denai.shop.v1')).gems) === 15, 'shield: 10 permata taken from the shop wallet');
  await shot('teka-menang');
  await go('2026-12-18');   // the 17th is missed
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('denai.teka.v1')));
  ok(st.shields === 0 && st.shielded.includes('2026-12-17'), 'shield: used automatically for the missed day', JSON.stringify(st.shielded));
  for (let i = 0; i < 5; i++) await guess(99, 99);
  await page.waitForSelector('[data-result=kalah]');
  ok(/X\/5/.test(await page.textContent('.grid')) && /Peraturan hari ini/.test(await page.textContent('.answer')), 'five wrong tries: the answer is shown, X/5');
  ok(await page.getAttribute('[data-streak]', 'data-streak') === '5', 'streak: a lost day still counts as played; the shield day too', await page.getAttribute('[data-streak]', 'data-streak'));
  ok((await page.$$('.examples li')).length === 5, 'after the end, all five examples are shown');

  await go('2026-12-18'); ok(!!(await page.$('[data-result=kalah]')), 'reload: the finished day stays finished');
  ok(!(await page.$('[data-review]')), 'no Add Math review due: no review card');

  // an Add Math question missed two days ago in the Learning Hub is due today: the result shows "Ulang kaji hari ini"
  await page.evaluate(() => localStorage.setItem('denai-hub-progress-v1', JSON.stringify({ v: 1, active: {}, events: [
    { v: 1, t: 'attempt', at: new Date(Date.now() - 2 * 864e5).toISOString(), ch: 't4-1', sub: '1.1', q: 't4-1.1-01', set: 'x1', try: 1, ok: false }] })));
  await go('2026-12-18');
  ok(await page.getAttribute('[data-review]', 'data-review') === '1' && (await page.getAttribute('.review a', 'href')) === '/denai/hub/#/ulang-kaji', 'review: one due Add Math question links to Ulang kaji hari ini');
  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
})();
