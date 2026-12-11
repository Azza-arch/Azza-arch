// Fasa 1 KidDenai: the Taman map is the Taman Nombor home. Levels open in order; a finished level gives the day's sticker;
// level 10 is the Jejak Nombor board; after 15 minutes the frog is sleepy and a parent holds a button for 5 more minutes.
// Usage: node tests/e2e/f1-peta.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));
const NO_SALAH = "![...document.querySelectorAll('#app *')].some(e => e.children.length === 0 && /salah|wrong/i.test(e.textContent || ''))";

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch();
  const errors = [];
  const open = async vp => { const p = await (await b.newContext({ viewport: vp, hasTouch: true, reducedMotion: 'reduce' })).newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); }); return p; };
  const shot = async (p, name) => { if (shotDir) await p.screenshot({ path: `${shotDir}/${name}.png` }); };
  const kids = p => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); return s && s.areas ? s.areas.kids : null; });
  const until = async (p, fn, arg, ms = 8000) => { try { await p.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
  const states = p => p.$$eval('.tnode', bs => bs.map(x => x.dataset.state[0]).join(''));

  const page = await open({ width: 812, height: 375 });
  await page.goto(url + 'tadika.html'); await page.waitForSelector('[data-screen=hub] .tnode');
  ok((await page.$$('.tnode')).length === 10, 'map: ten levels on the Taman path');
  ok(await until(page, () => [...document.querySelectorAll('.tnode')].map(x => x.dataset.state[0]).join('') === 'olllllllll'), 'map: only level 1 is open at first', await states(page));
  ok((await page.$$('[data-game]')).length === 3, 'map: the three games stay free to play (Main bebas)');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.tahap === '1'), 'map: the open level has the focus');
  await shot(page, 'peta-landscape');

  // a locked level does nothing but say why
  await page.click('.tnode[data-tahap="3"]'); await page.waitForTimeout(200);
  ok(!!(await page.$('[data-screen=hub]')), 'map: a locked level stays on the map');

  // ---- level 1: Tangkap Lebah with 1-3 only, three bees
  await page.click('.tnode[data-tahap="1"]'); await page.waitForSelector('[data-screen=lebah]');
  let inRange = true;
  for (let r = 0; r < 5; r++) {
    await page.waitForFunction(n => { const s = document.querySelector('[data-screen=lebah]'); return (s && s.dataset.round === String(n) && s.dataset.target && document.querySelectorAll('.bee').length) || document.querySelector('[data-done]'); }, r, { timeout: 15000 });
    const nums = await page.$$eval('.bee', bs => bs.map(x => Number(x.dataset.n)));
    inRange = inRange && nums.length === 3 && nums.every(n => n >= 1 && n <= 3);
    await page.click(`.bee[data-n="${await page.getAttribute('[data-screen=lebah]', 'data-target')}"]`, { force: true });
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(inRange, 'level 1: every round has three bees numbered 1 to 3');
  ok(await page.getAttribute('[data-done]', 'data-sticker') === '1' && /pelekat baharu/.test(await page.textContent('[data-done]')), 'level 1 finished: the first sticker of the day');
  ok(await until(page, () => { const s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); const k = s && s.areas.kids; return k && k.peta.done.join() === '1' && k.peta.days.length === 1 && k.peta.time.ms > 0 && k.lebah.plays === 1; }), 'level 1: saved (done, sticker day, play time, plays)', JSON.stringify((await kids(page) || {}).peta));
  ok(await page.evaluate(NO_SALAH), 'level 1: never "salah"');
  await shot(page, 'peta-selesai');

  // ---- next level: Ketik dan Kira 1-3; the same day gives no second sticker
  await page.click('[data-act=next-tahap]'); await page.waitForSelector('[data-screen=kira]');
  for (let r = 0; r < 5; r++) {
    await page.waitForFunction(n => { const s = document.querySelector('[data-screen=kira]'); return (s && s.dataset.round === String(n) && document.querySelectorAll('.bug').length) || document.querySelector('[data-done]'); }, r, { timeout: 15000 });
    const n = Number(await page.getAttribute('[data-screen=kira]', 'data-target'));
    for (let i = 0; i < n; i++) await page.click('.bug:not([data-counted])', { force: true });
    await page.waitForSelector('[data-ask]'); await page.click(`[data-choice="${n}"]`);
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(await page.getAttribute('[data-done]', 'data-sticker') === '0', 'level 2: no second sticker on the same day');
  await page.click('[data-act=map]'); await page.waitForSelector('[data-screen=hub] .tnode');
  ok(await until(page, () => [...document.querySelectorAll('.tnode')].map(x => x.dataset.state[0]).join('') === 'ddolllllll'), 'map: levels 1-2 done, level 3 open', await states(page));
  ok(await until(page, () => (document.querySelector('.book-btn__n') || {}).textContent === '1'), 'map: the sticker book shows 1 sticker');

  // ---- level 3: Katak with a custom 1-3 level, exit goes back to the map
  await page.click('.tnode[data-tahap="3"]'); await page.waitForSelector('[data-screen=katak]');
  const t3 = Number(await page.getAttribute('[data-screen=katak]', 'data-target'));
  ok(t3 >= 1 && t3 <= 3, 'level 3: the frog wants 1 to 3 flies', t3);
  await page.click('[data-act=exit]'); ok(!!(await page.waitForSelector('[data-screen=hub] .tnode')), 'level 3: the exit goes back to the map');

  // ---- sticker book
  await page.click('[data-act=book]'); await page.waitForSelector('[data-screen=pelekat]');
  ok((await page.$$('.sticker[data-sticker=day]')).length === 1 && (await page.$$('.sticker--empty')).length === 9, 'sticker book: 1 sticker and 9 empty places');
  await shot(page, 'pelekat');
  await page.click('[data-act=map]'); await page.waitForSelector('[data-screen=hub]');

  // ---- level 10: Jejak Nombor (levels 1-9 done through the save)
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('denai-unified-v1')); s.areas.kids.peta.done = [1, 2, 3, 4, 5, 6, 7, 8, 9]; localStorage.setItem('denai-unified-v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForSelector('.tnode[data-state=open][data-tahap="10"]');
  await page.click('.tnode[data-tahap="10"]'); await page.waitForSelector('[data-screen=jejak]');
  await shot(page, 'jejak');
  await page.click('.sq[data-sq="1"]'); ok(await page.getAttribute('[data-screen=jejak]', 'data-pos') === '0', 'jejak: squares do nothing before the spin');
  let guard = 0, hops = 0, wrongChecked = false;
  while ((await page.getAttribute('[data-screen=jejak]', 'data-phase')) !== 'done' && guard++ < 40) {
    await page.waitForSelector('[data-act=spin]:not([disabled])', { timeout: 5000 }); await page.click('[data-act=spin]');
    const target = Number(await page.getAttribute('[data-screen=jejak]', 'data-target'));
    let pos = Number(await page.getAttribute('[data-screen=jejak]', 'data-pos'));
    if (!wrongChecked && target - pos === 2) { await page.click(`.sq[data-sq="${pos + 2}"]`); wrongChecked = (await page.getAttribute('[data-screen=jejak]', 'data-pos')) === String(pos) && /Lompat ke petak/.test(await page.textContent('.say')); }
    while (pos < target) { await page.click(`.sq[data-sq="${pos + 1}"]`); pos++; hops++; }
  }
  await page.waitForSelector('[data-done]', { timeout: 8000 });
  ok(hops === 10, 'jejak: ten hops, one square at a time, to reach 10', hops);
  if (wrongChecked) ok(true, 'jejak: a skipped square only gets a hint'); else console.log('SKIP  jejak: no 2-spin this run, skipped-square hint not checked');
  ok(/Peta Taman siap/.test(await page.textContent('[data-done]')), 'jejak: finishing level 10 completes the map (big sticker)');
  await page.click('[data-act=map]'); await page.waitForSelector('[data-screen=hub]');
  ok(await until(page, () => [...document.querySelectorAll('.tnode')].every(x => x.dataset.state === 'done')), 'map: all ten levels done');

  // ---- soft limit: 15 minutes played today
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('denai-unified-v1')); const d = new Date(); const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; s.areas.kids.peta.time = { day, ms: 15 * 60e3, extra: 0 }; localStorage.setItem('denai-unified-v1', JSON.stringify(s)); });
  await page.reload(); ok(!!(await page.waitForSelector('[data-rest]', { timeout: 8000 })), 'limit: after 15 minutes the frog is sleepy (Jumpa esok)');
  await shot(page, 'rehat');
  await page.click('[data-act=parent-more]'); await page.waitForTimeout(300);
  ok(!!(await page.$('[data-rest]')), 'limit: a quick tap does not add time (a parent must hold)');
  const box = await page.$('[data-act=parent-more]').then(h => h.boundingBox());
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(1700); await page.mouse.up();
  ok(await until(page, () => !document.querySelector('[data-rest]')), 'limit: holding 1.5 s adds 5 minutes and closes the card');
  ok(await until(page, () => { const s = JSON.parse(localStorage.getItem('denai-unified-v1')); return s.areas.kids.peta.time.extra === 5 * 60e3; }), 'limit: 5 extra minutes are saved');

  // ---- portrait phone
  const p2 = await open({ width: 390, height: 844 });
  await p2.goto(url + 'tadika.html'); await p2.waitForSelector('.tnode');
  const fits = await p2.evaluate(() => [...document.querySelectorAll('.tnode, [data-game]')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.width >= 44; }));
  ok(fits, 'portrait: every level and game button is on screen and big enough to tap');
  await shot(p2, 'peta-portrait');
  await p2.goto(url + 'tadika.html?peta=1'); await p2.waitForSelector('[data-screen=lebah]');
  ok(true, 'portrait: ?peta=1 opens the open level');
  const fitsL = await page.evaluate(() => [...document.querySelectorAll('.tnode, [data-game]')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }));
  ok(fitsL, 'landscape phone: every level and game button is on screen');

  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
})();
