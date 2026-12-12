// K2 Taman Nombor: the hub, then full plays of Tangkap Lebah and Ketik dan Kira (5 rounds each) through the real screens,
// including the gentle paths (a wrong bee, two misses show the number, a wrong count brings the ladybugs back).
// Answers come from the screen's data attributes. Usage: node tests/e2e/k2-taman.cjs
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const NO_SALAH = "![...document.querySelectorAll('#app *')].some(e => e.children.length === 0 && /salah|wrong/i.test(e.textContent || ''))";

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 812, height: 375 }, hasTouch: true })).newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const said = () => page.evaluate(() => document.querySelector('.say').textContent);
  const ds = () => page.evaluate(() => ({ ...document.querySelector('[data-screen]').dataset }));
  const waitRound = (n) => page.waitForFunction(n => { const s = document.querySelector('[data-screen]'); return (s.dataset.round === String(n) && document.querySelector('.stage').children.length > 1) || document.querySelector('[data-done]'); }, n, { timeout: 15000 });

  // ---------- hub ----------
  await page.goto(url + 'tadika.html'); await page.waitForSelector('[data-screen=hub]');
  ok(await page.evaluate(() => document.querySelectorAll('[data-game]').length === 3 && document.querySelector('[data-game]').dataset.game === 'lebah' && document.activeElement.dataset.tahap === '1'), 'hub (Fasa 1 map): three free games, easiest (Lebah) first; map level 1 has the focus');
  await page.click('[data-game=katak]'); await page.waitForSelector('[data-screen=katak-menu]');
  await page.click('[data-act=hub]'); ok(!!(await page.waitForSelector('[data-screen=hub]')), 'hub -> Katak menu -> back to the hub');

  // ---------- Tangkap Lebah ----------
  await page.click('[data-game=lebah]'); await page.waitForSelector('[data-screen=lebah]');
  let missChecked = false, hintChecked = false;
  for (let r = 0; r < 5; r++) {
    await waitRound(r); const d = await ds(); const target = d.target;
    const nums = await page.$$eval('.bee', bs => bs.map(x => x.dataset.n));
    ok(nums.length === 3 && nums.includes(target) && nums.every(n => n >= 1 && n <= 3), `lebah round ${r + 1}: free play follows the map (nothing done yet: 3 bees, 1 to 3), one carries the number`, `${target} in ${nums}`);
    if (r === 0) {
      const wrong = nums.filter(n => n !== target);
      await page.click(`.bee[data-n="${wrong[0]}"]`, { force: true }); missChecked = /Itu nombor/.test(await said()) && /\?/.test(await page.textContent('.sign--hint'));
      await page.click(`.bee[data-n="${wrong[1]}"]`, { force: true }); hintChecked = (await page.textContent('.sign--hint')).trim() === target;
    }
    await page.click(`.bee[data-n="${target}"]`, { force: true });
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(missChecked, 'lebah: a wrong bee wiggles and the number is said again');
  ok(hintChecked, 'lebah: after two misses the sign shows the number');
  ok(await page.evaluate(NO_SALAH), 'lebah: five rounds done, never "salah"');
  await page.click('[data-act=hub]'); await page.waitForSelector('[data-screen=hub]');

  // ---------- Ketik dan Kira ----------
  await page.click('[data-game=kira]'); await page.waitForSelector('[data-screen=kira]');
  let recountChecked = false, tagsChecked = false;
  const countAll = async () => { const n = await page.$$eval('.bug:not([data-counted])', x => x.length); for (let i = 0; i < n; i++) { await page.click('.bug:not([data-counted])', { force: true }); await page.waitForTimeout(60); } };
  for (let r = 0; r < 5; r++) {
    await waitRound(r); const N = Number((await ds()).target);
    ok((await page.$$('.bug')).length === N && N >= 2 && N <= 3, `kira round ${r + 1}: ${N} ladybugs, free play follows the map (2 to 3, never one)`);
    await countAll();
    if (r === 0) tagsChecked = (await page.$$eval('.bug__tag', t => t.map(x => Number(x.textContent)).sort((a, b) => a - b).join())) === Array.from({ length: N }, (_, i) => i + 1).join();
    await page.waitForSelector('[data-ask]', { timeout: 5000 });
    if (r === 0) {
      const w = (await page.$$eval('[data-choice]', bs => bs.map(x => Number(x.dataset.choice)))).find(v => v !== N);
      await page.click(`[data-choice="${w}"]`);
      recountChecked = /kira sekali lagi/.test(await said()) && !(await page.$('[data-ask]')) && (await page.$$('.bug[data-counted]')).length === 0;
      await countAll(); await page.waitForSelector('[data-ask]', { timeout: 5000 });
    }
    await page.click(`[data-choice="${N}"]`);
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(tagsChecked, 'kira: each ladybug gets its number, 1 to N');
  ok(recountChecked, 'kira: a wrong count brings the ladybugs back to count again');
  ok(await page.evaluate(NO_SALAH), 'kira: five rounds done, never "salah"');
  await page.click('[data-act=again]'); ok(!!(await page.waitForSelector('[data-screen=kira][data-round="0"]')), 'kira: "Main lagi" starts again');
  ok(errors.length === 0, 'no console errors or missing files', errors.slice(0, 3).join(' | '));

  // ---------- layout at three sizes ----------
  for (const [name, viewport] of [['phone-portrait-390x844', { width: 390, height: 844 }], ['phone-landscape-640x360', { width: 640, height: 360 }], ['desktop-1280x800', { width: 1280, height: 800 }]]) {
    const ctx = await b.newContext({ viewport, hasTouch: true, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    for (const game of ['lebah', 'kira']) {
      for (let k = 0; k < 3; k++) {
        await p.goto(url + 'tadika.html?main=' + game); await p.waitForSelector(`[data-screen=${game}] .stage > *`); await p.waitForTimeout(300);
        const m = await p.evaluate(sel => {
          const R = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()), top = document.querySelector('.top').getBoundingClientRect();
          const inside = r => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
          const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
          const t = R(sel), sign = document.querySelector('.sign--hint');
          return { n: t.length, all: t.every(inside), clearTop: t.every(r => !hit(r, top)), big: t.every(r => r.width >= 60 && r.height >= 60),
            apart: t.every((a, i) => t.every((c, j) => i === j || !hit(a, c))), sign: !sign || t.every(r => !hit(r, sign.getBoundingClientRect())), hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
        }, game === 'lebah' ? '.bee' : '.bug');
        if (k === 0 || !(m.all && m.clearTop && m.big && m.apart && m.sign && !m.hscroll)) ok(m.all && m.clearTop && m.big && m.apart && m.sign && !m.hscroll, `${name} ${game}: every target on screen, clear of the top bar and each other, at least 60px`, JSON.stringify(m));
      }
    }
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
