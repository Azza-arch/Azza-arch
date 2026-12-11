// P1b in the browser: migration from seeded synthetic legacy keys, blocked storage notice, export. Usage: node tests/e2e/p1b-browser.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  (' + d + ')' : ''}`); if (!ok) fails++; };
(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  try {
    // 1. seeded legacy keys (synthetic) are read once, never changed
    const legacy = { 'denai.library.v1': JSON.stringify({ v: 1, items: { 'T1B5-5.1.1-01': { s: 3, f: 2 }, 'T1B1-1.1.1-01': { s: 1, f: 1 } }, secs: {} }), 'denai.game.v1': JSON.stringify({ v: 1, course: 5, xp: 40, days: ['2026-12-01'], today: { date: '2026-12-01', xp: 0, sessions: 0, first: 0, chest: false } }), 'denai-profile-v1': JSON.stringify({ version: 1 }), 'denai-lb-name': 'Nama Contoh' };
    let ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, acceptDownloads: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url); await page.waitForSelector('[data-act=play]', { timeout: 30000 }); await page.evaluate(l => { localStorage.clear(); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); }, legacy);
    await page.reload(); await page.waitForSelector('[data-act=play]', { timeout: 20000 });
    const s1 = await page.evaluate(() => ({ mig: window.DENAI.migration, rec: window.DENAI.record(), all: Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])) }));
    check('migration ran from the seeded keys', s1.mig && s1.mig.sources.length === 4, s1.mig && s1.mig.sources.join(','));
    check('imported evidence only: level mencuba, carried over', s1.rec.levelAchieved === 'mencuba' && s1.rec.carriedOver && s1.rec.evidence.every(a => a.source === 'imported'));
    check('legacy keys byte-identical after migration', Object.entries(legacy).every(([k, v]) => s1.all[k] === v));
    check('leaderboard name not copied into the profile', !s1.all['denai-unified-v1'].includes('Nama Contoh'));
    await page.reload(); await page.waitForSelector('[data-act=play]');
    check('migration does not run twice', await page.evaluate(() => window.DENAI.migration === null));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=export]')]);
    const body = require('fs').readFileSync(await dl.path(), 'utf8');
    check('export downloads the profile as JSON', dl.suggestedFilename() === 'denai-kemajuan.json' && JSON.parse(body).v === 1);
    // rollback: delete the unified key -> legacy state exactly as seeded
    const after = await page.evaluate(() => { localStorage.removeItem('denai-unified-v1'); return Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])); });
    check('rollback: deleting denai-unified-v1 restores the legacy state exactly', JSON.stringify(Object.entries(after).sort()) === JSON.stringify(Object.entries(legacy).sort()));
    check('no console errors (migration context)', errors.length === 0, errors.join(' | '));
    await ctx.close();
    // 2. storage blocked: in-memory session + visible notice, game still starts
    ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }); page = await ctx.newPage(); errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); });
    await page.goto(url); await page.waitForSelector('[data-act=play]', { timeout: 20000 });
    const note = await page.textContent('#notice').catch(() => null);
    check('blocked storage: visible notice', !!note && /disekat/.test(note), note || 'none');
    await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 20000 });
    check('blocked storage: the game still starts, no page errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
  console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
