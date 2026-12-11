// M1: the level and title backdrops are Kenney's opaque layers (sky, clouds, pale fade_trees): no half-transparent props, no fog, light shafts or fireflies.
// Particle emitters (dust, hits) are gameplay feedback and are not counted. Usage: node tests/e2e/m1-backdrop.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const scan = scene => { const HAZE = ['p_smoke_01', 'p_trace_01', 'p_circle_03', 'menu_grad'], list = scene.children.list; return {
  haze: list.filter(o => o.type === 'Image' && o.texture && HAZE.some(k => o.texture.key.startsWith(k))).length,
  faded: list.filter(o => o.type === 'Image' && o.depth < 0 && o.alpha < 1).length,
  trees: list.filter(o => o.texture && o.texture.key === 'background_fade_trees').length,
  green: list.filter(o => o.texture && o.texture.key === 'background_color_trees').length }; };
(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('[data-act=play]', { timeout: 30000 });
  const t = await page.evaluate(src => { const sc = window.__game ? window.__game.scene.getScene('Title') : null; return sc ? (0, eval)('(' + src + ')')(sc) : null; }, scan.toString());
  if (t) ok(t.haze === 0 && t.green === 0 && t.trees > 0, 'title: pale tree band, no sky wash', JSON.stringify(t)); else console.log('SKIP  title scene not exposed');
  await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 60000 }); await page.waitForTimeout(800);
  const a = await page.evaluate(src => (0, eval)('(' + src + ')')(window.__arena), scan.toString());
  ok(a.haze === 0, 'level: no fog, light shafts, fireflies or sky wash', a.haze);
  ok(a.faded === 0, 'level: no half-transparent backdrop images', a.faded);
  ok(a.trees > 0 && a.green === 0, 'level: pale fade_trees band, green color_trees gone', `${a.trees} / ${a.green}`);
  // camera climbs to the canopy: no blue strip between the cloud and tree bands
  await page.evaluate(() => { const P = window.__arena.player; P.b.reset(6300, -150); P.b.setVelocity(0, 0); }); await page.waitForTimeout(1500);
  const g = await page.evaluate(() => { const a = window.__arena, c = a.bands[0].imgs[0], t = a.bands[1].imgs[0], f = a.gapFill; return { gap: t.y - (c.y + c.displayHeight), top: f.y, bottom: f.y + f.height, cBottom: c.y + c.displayHeight, tTop: t.y }; });
  ok(g.gap <= 0 || (g.top <= g.cBottom && g.bottom >= g.tTop), 'canopy: the gap between bands is filled', JSON.stringify(g));
  ok(errors.length === 0, 'no console errors', errors.slice(0, 2).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
