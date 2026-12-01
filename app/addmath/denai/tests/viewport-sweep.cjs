// DENAI viewport sweep (Phase 7): Home (new + returning), Play, Tentang, Solo menu / map / 1-1 / 2-1 / 3-1 and the
// Co-op lobby at the 8 required viewports. Fails a row on sideways overflow, a visible control under 44 px
// (inline text links exempt), a console error or a failed request. 1920×1080 runs with reduced motion.
// Usage: SAVES=<saves.json> node tests/viewport-sweep.cjs <outdir>   (python3 -m http.server 8790 at the repo root)
//   SAVES: a JSON object of localStorage keys for the returning-player rows (e.g. tests/fixtures/returning-saves.json)
const { chromium } = require('playwright');
const OUT = process.argv[2];
const VPS = [[360,640],[390,844],[430,932],[640,360],[844,390],[768,1024],[1366,768],[1920,1080]];
const MID = require(require('path').resolve(process.env.SAVES || `${__dirname}/fixtures/returning-saves.json`));
const PAGES = [
  ['home-new', '/denai/', null], ['home-ret', '/denai/', MID], ['play', '/denai/main/', MID], ['tentang', '/denai/tentang/', null],
  ['solo-menu', '/app/addmath/denai/main.html', MID], ['solo-map', '/app/addmath/denai/main.html?peta=1', MID],
  ['solo-1-1', '/app/addmath/denai/main.html?mula=1', null], ['solo-2-1', '/app/addmath/denai/w2-l1.html', MID], ['solo-3-1', '/app/addmath/denai/w3-l1.html', MID],
  ['coop-lobby', '/denai/coop/', null],
];
const EXPECTED = /denai-coop\.syhaziqdev\.workers\.dev|ERR_FAILED|CORS/; // production co-op server refuses the test host (Origin check)
(async () => {
  const b = await chromium.launch({ args: ['--host-resolver-rules=MAP denai.test 127.0.0.1'] });
  const rows = [];
  for (const [w, h] of VPS) {
    for (const [name, path, saves] of PAGES) {
      const touch = w < 1000;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: w === 1920 ? 'reduce' : 'no-preference' });
      await ctx.route(/playfabapi\.com/, (r) => r.abort());
      if (saves) await ctx.addInitScript(([s]) => { if (!sessionStorage.getItem('qa')) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); sessionStorage.setItem('qa', '1'); } }, [saves]);
      const p = await ctx.newPage(); const errs = [], bad = [];
      p.on('pageerror', (e) => errs.push(e.message));
      p.on('console', (m) => { if (m.type() === 'error' && !EXPECTED.test(m.text())) errs.push(m.text().slice(0, 120)); });
      p.on('requestfailed', (r) => { if (!/playfabapi|workers\.dev/.test(r.url())) bad.push('failed ' + r.url()); });
      p.on('response', (r) => { if (r.status() >= 400 && !/workers\.dev/.test(r.url())) bad.push(r.status() + ' ' + r.url()); });
      await p.goto('http://denai.test:8790' + path, { waitUntil: 'load' });
      await p.waitForTimeout(/solo-[123]/.test(name) ? 6000 : 1800);
      const m = await p.evaluate(() => {
        const shown = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[hidden],dialog:not([open])'); };
        const inline = (e) => e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p,li,td,dd,figcaption'); // inline text links (WCAG 2.5.8 exception)
        const small = [...document.querySelectorAll('a,button,input,select')].filter((e) => shown(e) && !inline(e) && !e.closest('.skip'))
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; })
          .map((e) => (e.id || e.textContent.trim().slice(0, 18) || e.className) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
        return { ovX: document.documentElement.scrollWidth - innerWidth, small: [...new Set(small)].slice(0, 6) };
      });
      await p.screenshot({ path: `${OUT}/${name}-${w}x${h}.png` });
      rows.push({ vp: `${w}x${h}`, name, ovX: m.ovX, small: m.small, errs: errs.slice(0, 2), bad: bad.slice(0, 2) });
      await ctx.close();
    }
  }
  await b.close();
  require('fs').writeFileSync(`${OUT}/qa.json`, JSON.stringify(rows, null, 1));
  for (const r of rows) if (r.ovX > 0 || r.small.length || r.errs.length || r.bad.length) console.log(r.vp, r.name, 'ov', r.ovX, 'small', r.small.join(', '), 'errs', r.errs.join(' | '), 'bad', r.bad.join(' '));
  const clean = rows.filter((r) => !(r.ovX > 0 || r.small.length || r.errs.length || r.bad.length)).length;
  console.log(`viewport-sweep: ${clean}/${rows.length} clean`); process.exitCode = clean === rows.length ? 0 : 1;
  if (0) console.log('rows', rows.length, 'clean', rows.filter((r) => !(r.ovX > 0 || r.small.length || r.errs.length || r.bad.length)).length);
})();
