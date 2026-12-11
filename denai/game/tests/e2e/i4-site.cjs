// I4: the unified game inside the azza-arch site, at /denai/game/, with the live _headers CSP.
// Checks: migration from every legacy key (made-up fixtures in the real formats), old keys left byte-identical, the old game and
// the old /denai/ pages still load from the same origin without missing files, and the CSP header is sent and not violated.
// Usage (from denai/game): DENAI_SUBPATH=1 node tests/e2e/i4-site.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start, SUB } = require('./server.cjs');
const path = require('path');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  if (!SUB) { console.log('Run with DENAI_SUBPATH=1 (serves the whole site).'); process.exit(2); }
  const { ZIP, REPO, REPO_LB } = await import(path.join(__dirname, '..', 'fixtures', 'legacy.mjs'));
  const legacy = {};
  for (const [k, fam] of Object.entries(ZIP)) legacy[k] = fam.typical || fam.present;
  for (const [k, fam] of Object.entries(REPO)) legacy[k] = fam.typical;
  Object.assign(legacy, REPO_LB.withConsent);

  const { srv, url } = await start(); const origin = new URL(url).origin;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  // Outside hosts (CDN fonts, PlayFab, counters) are not part of this check: answer them with an empty 204, offline.
  await ctx.route(u => u.origin !== origin, route => route.fulfill({ status: 204, body: '' }));
  const page = await ctx.newPage(); const errors = [], missing = [], csp = [];
  page.on('console', m => { const t = m.text(); if (/Content Security Policy/i.test(t) && page.url().includes('/denai/game/')) csp.push(t); if (m.type() === 'error') errors.push(t); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.url().startsWith(origin) && r.status() >= 400) missing.push(r.status() + ' ' + r.url().slice(origin.length)); });
  const all = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));

  // ---- the game at /denai/game/, with the live CSP
  const res = await page.goto(url);
  ok(res.status() === 200 && /script-src 'self'/.test(res.headers()['content-security-policy'] || ''), '/denai/game/ is served with the site CSP from _headers', (res.headers()['content-security-policy'] || '').slice(0, 60));
  await page.waitForSelector('[data-act=play]', { timeout: 30000 });
  await page.evaluate(l => { localStorage.clear(); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); }, legacy);
  await page.reload(); await page.waitForSelector('[data-act=play]', { timeout: 30000 });
  const s = await all(); const mig = JSON.parse(s['denai-unified-v1'] || 'null');
  const expected = [...Object.keys(ZIP).filter(k => k !== 'denai.lb.v1'), ...Object.keys(REPO)];
  ok(!!mig && !!mig.migration && expected.every(k => mig.migration.sources.includes(k)), 'migration read every legacy save key (zip denai.*.v1 and the old game keys)', mig && mig.migration && mig.migration.sources.join(','));
  ok(await page.evaluate(() => { const r = window.DENAI.record(); return r.carriedOver === true && r.evidence.length > 0 && r.evidence.every(a => a.source === 'imported'); }), 'progress carried over as imported evidence');
  ok(Object.entries(legacy).every(([k, v]) => s[k] === v), 'every old key is byte-identical after the migration');
  ok(!/Nama Contoh|Pemain Contoh|dev-000-fake/.test(s['denai-unified-v1']), 'leaderboard names and device ids are not copied into the unified save');
  await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 30000 });
  ok(true, 'the adventure starts at /denai/game/');
  await page.goto(url + 'tadika.html'); await page.waitForSelector('[data-screen=hub]', { timeout: 20000 });
  ok(true, 'Taman Nombor opens at /denai/game/tadika.html');
  const unified = (await all())['denai-unified-v1'];

  // ---- the old game and the old DENAI pages, same origin, same storage
  for (const p of ['/app/addmath/denai/main.html', '/denai/', '/denai/hub/', '/denai/tentang/', '/denai/main/', '/denai/coop/']) {
    const before = missing.length, errs = errors.length;
    let r = null; try { r = await page.goto(origin + p, { waitUntil: 'load', timeout: 30000 }); } catch (e) { /* reported below */ }
    await page.waitForTimeout(p.includes('main.html') ? 4000 : 1000);
    const fs = require('fs'), exists = fs.existsSync(path.join(require('./server.cjs').ROOT, p.endsWith('/') ? p + 'index.html' : p));
    if (!exists) { console.log(`SKIP  ${p} (not in this branch)`); continue; }
    ok(!!r && r.status() === 200 && missing.length === before, `old page ${p} loads with no missing same-origin file`, missing.slice(before).join(', '));
    if (errors.length > errs) console.log(`INFO  ${p} console errors (old page, outside hosts answered empty): ${errors.slice(errs, errs + 2).join(' | ').slice(0, 200)}`);
  }
  const after = await all();
  const changed = Object.keys(legacy).filter(k => after[k] !== legacy[k]);   // the old pages may update their own saves as they run
  ok(Object.keys(legacy).every(k => after[k] != null), 'old saves are all still there after the old game and pages ran', 'changed by the old pages themselves: ' + (changed.join(',') || 'none'));
  ok(after['denai-unified-v1'] === unified, 'the old game and pages leave the unified save unchanged');
  ok(csp.length === 0, 'no Content-Security-Policy violation on the /denai/game/ pages', csp.slice(0, 2).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
