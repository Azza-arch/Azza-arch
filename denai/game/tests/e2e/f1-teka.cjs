// Teka harian (/denai/teka/): one machine puzzle a day, 5 steps (feed a number or guess the rule on the machine), colour tiles
// with arrows, a spoiler-free share grid, the streak, and shields bought with permata from the shop wallet.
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
  const go = async d => { await page.goto(`${origin}/denai/teka/index.html?hari=${d}`); await page.waitForSelector('.tk-bar'); };
  const type = async v => { for (const c of String(v)) await page.click(`[data-key="${c}"]`); };
  const neg = async v => { if (v < 0) await page.click('[data-key="±"]'); };
  const feedN = async x => { await type(Math.abs(x)); await neg(x); await page.click('[data-act=suap]'); };
  const guess = async (a, b) => { if (await page.$('[data-act=tahu]')) await page.click('[data-act=tahu]'); await page.click('[data-field=a]'); await type(Math.abs(a)); await neg(a);
    await page.click('[data-field=b]'); await type(Math.abs(b)); await neg(b); await page.click('[data-act=semak]'); };

  // the two days before were played: the streak should reach today
  await page.goto(`${origin}/denai/teka/index.html`);
  await page.evaluate(([d1, d2]) => {
    localStorage.setItem('denai.teka.v1', JSON.stringify({ v: 1, days: { [d1.d]: { guesses: [{ a: d1.a, b: d1.b }] }, [d2.d]: { guesses: [{ a: d2.a, b: d2.b }] } }, shields: 0 }));
    localStorage.setItem('denai.shop.v1', JSON.stringify({ owned: [], skin: 'watak-hijau', trail: 'jejak-tiada', gems: 25 }));
  }, [{ d: '2026-12-14', ...T.puzzle('2026-12-14') }, { d: '2026-12-15', ...T.puzzle('2026-12-15') }]);
  await go(day);
  ok(/Teka #6/.test(await page.textContent('.tk-title h1')), 'bar: the puzzle number of the day', await page.textContent('.tk-title h1'));
  ok(await page.getAttribute('.tk-back', 'href') === '/denai/', 'bar: back to DENAI');
  ok((await page.$$('.tk-row--empty')).length === 5 && !!(await page.$('.tk-row--free')), 'one free example and five empty steps');
  ok(await page.evaluate(() => document.querySelector('[data-act=tahu]').getBoundingClientRect().bottom <= innerHeight), 'phone: machine, log, keypad and action fit on one screen');
  await shot('teka-mula');

  await page.click('[data-act=suap]'); ok(/Tekan satu nombor/.test(await page.textContent('.tk-note')), 'feed with nothing typed: a gentle note, no step used');
  await type(P.xs[0]); await page.click('[data-act=suap]');
  ok(/sudah tunjuk/.test(await page.textContent('.tk-note')) && (await page.$$('.tk-row--empty')).length === 5, 'feeding the example again: a note, no step used');
  for (let i = 0; i < 2; i++) await page.click('[data-key="⌫"]');
  await feedN(0);
  ok(await page.textContent('output.tk-slot') === String(P.b).replace('-', '−') && (await page.$$('[data-step=suap]')).length === 1, 'feed 0: the machine shows b, one step used', await page.textContent('output.tk-slot'));
  await guess(P.a + 1, P.b + 5);
  const t1 = await page.$$eval('[data-step=teka] .tk-tile', ts => ts.map(t => t.className + '|' + t.textContent));
  ok(/tk-tile--y/.test(t1[0]) && /↓/.test(t1[0]) && /tk-tile--x/.test(t1[1]) && /↓/.test(t1[1]), 'guess: yellow + down arrow (1 away), grey + down arrow', t1.join(' '));
  ok(/tak padan/.test(await page.textContent('.tk-note')), 'a guess that does not fit the examples gets a tip');
  ok(!!(await page.$('[data-act=tahu]')), 'after a wrong guess: back to feeding');
  await shot('teka-cuba');
  await guess(P.a, P.b);
  await page.waitForSelector('[data-result=menang]');
  ok(/Betul dalam 3 langkah/.test(await page.textContent('.tk-result h2')), 'win in 3 steps');
  const grid = await page.textContent('.tk-share');
  ok(grid === 'DENAI Teka #6 3/5\n⚙️ 🟨⬛ 🟩🟩\nhaziqbuilds.com/denai/teka/', 'share grid: number, score, steps, link', JSON.stringify(grid));
  ok(await page.getAttribute('[data-streak]', 'data-streak') === '3', 'streak: three days in a row', await page.getAttribute('[data-streak]', 'data-streak'));
  await page.click('[data-act=kongsi]');
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  ok(clip === grid || /Disalin/.test(await page.textContent('[data-act=kongsi]')), 'share: the grid is copied');

  // shields: buy one with permata (25 -> 15), then skip a day; the shield keeps the streak
  await page.click('[data-act=beli-perisai]');
  ok(await page.getAttribute('[data-shields]', 'data-shields') === '1', 'shield: bought with permata');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('denai.shop.v1')).gems) === 15, 'shield: 10 permata taken from the shop wallet');
  await shot('teka-menang');
  await go('2026-12-18');   // the 17th is missed
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('denai.teka.v1')));
  ok(st.shields === 0 && st.shielded.includes('2026-12-17'), 'shield: used automatically for the missed day', JSON.stringify(st.shielded));
  await feedN(-3); await feedN(-5); await feedN(15); await feedN(0);   // never the free example (1-10)
  ok(!(await page.$('[data-act=tahu]')) && !(await page.$('[data-act=batal]')) && /Langkah terakhir/.test(await page.textContent('.tk-note')), 'four steps used: the last one must be a guess');
  await guess(99, 99);
  await page.waitForSelector('[data-result=kalah]');
  ok(/X\/5/.test(await page.textContent('.tk-share')) && /Peraturan hari ini/.test(await page.textContent('.tk-answer')), 'five steps without the rule: the answer is shown, X/5');
  ok(await page.getAttribute('[data-streak]', 'data-streak') === '5', 'streak: a lost day still counts as played; the shield day too', await page.getAttribute('[data-streak]', 'data-streak'));
  ok(!!(await page.$('.tk-face.is-solved')), 'after the end, the machine shows its rule');
  await go('2026-12-18'); ok(!!(await page.$('[data-result=kalah]')), 'reload: the finished day stays finished');
  ok(!(await page.$('[data-review]')), 'no Add Math review due: no review card');

  // an Add Math question missed two days ago in the Learning Hub is due today: the result shows "Ulang kaji hari ini"
  await page.evaluate(() => localStorage.setItem('denai-hub-progress-v1', JSON.stringify({ v: 1, active: {}, events: [
    { v: 1, t: 'attempt', at: new Date(Date.now() - 2 * 864e5).toISOString(), ch: 't4-1', sub: '1.1', q: 't4-1.1-01', set: 'x1', try: 1, ok: false }] })));
  await go('2026-12-18');
  ok(await page.getAttribute('[data-review]', 'data-review') === '1' && (await page.getAttribute('[data-review] a', 'href')) === '/denai/hub/#/ulang-kaji', 'review: one due Add Math question links to Ulang kaji hari ini');
  // from the game's Dunia sign: the way back leads to the game
  await page.goto(`${origin}/denai/teka/index.html?hari=2026-12-18&dari=dunia`); await page.waitForSelector('.tk-bar');
  ok(await page.getAttribute('.tk-back', 'href') === '/denai/game/', 'opened from Dunia: back goes to the game');
  // a day saved by the old page (guesses only) still reads
  await page.evaluate(d => localStorage.setItem('denai.teka.v1', JSON.stringify({ v: 1, days: { [d.d]: { guesses: [{ a: d.a, b: d.b }] } } })), { d: '2026-12-19', ...T.puzzle('2026-12-19') });
  await go('2026-12-19'); ok(!!(await page.$('[data-result=menang]')), 'old save: a day won before the update still shows as won');
  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
})();
