// K1 Katak makan lalat: plays all five levels (5 rounds each) through the real screen, including the gentle paths
// (overfeeding, a wrong number, the wrong frog). Answers come from the screen's data attributes. Usage: node tests/e2e/k1-katak.cjs
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const NO_SALAH = "![...document.querySelectorAll('#app *')].some(e => e.children.length === 0 && /salah|wrong/i.test(e.textContent || ''))";

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch();
  // ---------- full play at phone landscape ----------
  const page = await (await b.newContext({ viewport: { width: 812, height: 375 }, hasTouch: true })).newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(url + 'tadika.html?main=katak'); await page.waitForSelector('[data-screen=katak-menu]');
  ok(await page.evaluate(() => document.querySelectorAll('.level').length === 5 && document.activeElement.dataset.level === '1'), 'menu: five levels, focus on level 1');
  const ds = () => page.evaluate(() => ({ ...document.querySelector('[data-screen=katak]').dataset }));
  const waitRound = n => page.waitForFunction(n => { const s = document.querySelector('[data-screen=katak]'); return (s && s.dataset.round === String(n) && document.querySelector('.stage').children.length > 0) || document.querySelector('[data-done]'); }, n, { timeout: 15000 });
  const feedFlies = async n => { for (let i = 0; i < n; i++) { await page.click('.fly:not([data-taken])', { force: true }); await page.waitForTimeout(80); } };
  const said = () => page.evaluate(() => document.querySelector('.say').textContent);
  let overfedChecked = false, wrongNumberChecked = false, wrongFrogChecked = false;

  await page.click('[data-level="1"]');
  for (let lv = 1; lv <= 5; lv++) {
    await page.waitForSelector(`[data-screen=katak][data-level="${lv}"]`);
    for (let r = 0; r < 5; r++) {
      await waitRound(r); const d = await ds();
      if (d.kind === 'compare') {
        const wrong = d.answer === 'left' ? 'right' : 'left';
        if (!wrongFrogChecked) { await page.click(`[data-frog=${wrong}]`); wrongFrogChecked = /cuba lagi/.test(await said()) && await page.evaluate(w => document.querySelector(`[data-frog=${w}]`).classList.contains('is-off'), wrong); }
        await page.click(`[data-frog=${d.answer}]`);
      } else {
        const target = Number(d.target), before = await page.evaluate(() => document.querySelectorAll('.slot[data-full]').length);
        await feedFlies(target);
        if (!overfedChecked && d.kind === 'feed' && Number(d.flies) > target) {
          await page.click('.fly:not([data-taken])', { force: true });
          overfedChecked = /kenyang/.test(await said());
        }
        if (d.kind !== 'feed') {
          await page.waitForSelector('[data-ask]', { timeout: 5000 });
          const filled = await page.evaluate(() => document.querySelectorAll('.slot[data-full]').length);
          if (r === 0) ok(filled === before + target, `level ${lv}: each fly lands in the tray`, `${before} + ${target} = ${filled}`);
          const opts = await page.$$eval('[data-choice]', bs => bs.map(x => Number(x.dataset.choice)));
          if (!wrongNumberChecked) { const w = opts.find(v => v !== Number(d.answer)); await page.click(`[data-choice="${w}"]`); wrongNumberChecked = (await page.getAttribute(`[data-choice="${w}"]`, 'aria-disabled')) === 'true' && /Kira/.test(await said()); }
          await page.click(`[data-choice="${d.answer}"]`);
        }
      }
    }
    await page.waitForSelector('[data-done]', { timeout: 15000 });
    ok(await page.evaluate(NO_SALAH), `level ${lv}: five rounds done, never "salah"`);
    if (lv < 5) await page.click('[data-act=next-level]');
    else ok(!(await page.$('[data-act=next-level]')) && !!(await page.$('[data-act=menu]')), 'level 5: no next level, back to the menu offered');
  }
  ok(overfedChecked, 'overfeeding: the frog is full, the fly stays, no penalty');
  ok(wrongNumberChecked, 'wrong number: that choice is set aside with a counting hint');
  ok(wrongFrogChecked, 'wrong frog: set aside with a counting hint');
  await page.click('[data-act=menu]'); await page.waitForSelector('[data-screen=katak-menu]');
  ok(errors.length === 0, 'no console errors or missing files', errors.slice(0, 3).join(' | '));

  // ---------- layout at three sizes, and reduced motion ----------
  for (const [name, viewport, rm] of [['phone-portrait-390x844', { width: 390, height: 844 }, false], ['phone-landscape-640x360', { width: 640, height: 360 }, false], ['desktop-1280x800', { width: 1280, height: 800 }, true]]) {
    const ctx = await b.newContext({ viewport, hasTouch: true, reducedMotion: rm ? 'reduce' : 'no-preference' }); const p = await ctx.newPage();
    for (const lv of [2, 3]) {
      await p.goto(url + 'tadika.html?tahap=' + lv); await p.waitForSelector('[data-screen=katak]'); await p.waitForTimeout(300);
      const m = await p.evaluate(() => {
        const R = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()), top = document.querySelector('.top').getBoundingClientRect(), say = document.querySelector('.say').getBoundingClientRect();
        const inside = r => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const targets = [...R('.fly'), ...R('[data-frog]')];
        return { all: targets.length > 0 && targets.every(inside), clearTop: targets.every(r => !hit(r, top) && !hit(r, say)), big: targets.every(r => r.width >= 60 && r.height >= 60),
          tray: [...R('.tray'), ...R('.mini')].every(inside), bob: !!document.querySelector('.fly.bob'), hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      ok(m.all && m.clearTop && m.big && m.tray && !m.hscroll, `${name} level ${lv}: every fly/frog on screen, clear of the top bar, at least 60px`, JSON.stringify(m));
      if (rm && lv === 2) ok(!m.bob, `${name}: reduced motion: flies do not bob`);
    }
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
