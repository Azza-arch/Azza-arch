// Phase 5 (D4): Taman Nombor as the early-learner area. Progress goes into the unified save (areas.kids); the title links to it;
// Kemajuan saya shows it; the adventure page never writes back an older areas.kids; legacy zip data is migrated first and kept.
// Usage: node tests/e2e/d4-kids.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const page = await ctx.newPage(); const errors = [];
  const watch = p => { p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push('pageerror: ' + e.message)); };
  watch(page);
  const kids = p => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); return s && s.areas ? s.areas.kids : undefined; });
  const until = async (p, fn, arg, ms = 8000) => { try { await p.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
  const savedKids = (p, test) => until(p, t => { const s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); return !!(s && s.areas && s.areas.kids && new Function('k', 'return ' + t)(s.areas.kids)); }, test);

  async function playKatak(p, lv) {
    const ds = () => p.evaluate(() => ({ ...document.querySelector('[data-screen=katak]').dataset }));
    await p.waitForSelector(`[data-screen=katak][data-level="${lv}"]`);
    for (let r = 0; r < 5; r++) {
      await p.waitForFunction(n => { const s = document.querySelector('[data-screen=katak]'); return (s && s.dataset.round === String(n) && document.querySelector('.stage').children.length > 0) || document.querySelector('[data-done]'); }, r, { timeout: 15000 });
      const d = await ds();
      if (d.kind === 'compare') { await p.click(`[data-frog=${d.answer}]`); continue; }
      for (let i = 0; i < Number(d.target); i++) { await p.click('.fly:not([data-taken])', { force: true }); await p.waitForTimeout(60); }
      if (d.kind !== 'feed') { await p.waitForSelector('[data-ask]', { timeout: 5000 }); await p.click(`[data-choice="${d.answer}"]`); }
    }
    await p.waitForSelector('[data-done]', { timeout: 15000 });
  }
  const waitRound = (p, screen, n) => p.waitForFunction(([s, n]) => { const e = document.querySelector(`[data-screen=${s}]`); return (e && e.dataset.round === String(n) && e.dataset.target) || document.querySelector('[data-done]'); }, [screen, n], { timeout: 15000 });

  // ---- title link
  await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('[data-act=play]', { timeout: 30000 });
  const link = await page.$('[data-act=tadika]');
  ok(!!link && (await link.getAttribute('href')) === 'tadika.html' && /^Taman Nombor/.test((await link.textContent()).trim()), 'title: a "Taman Nombor" button opens the early-learner area (no age or form question)');
  await link.click(); await page.waitForSelector('[data-screen=hub]');
  ok(!(await page.$('.game__note')) && (await kids(page)) == null, 'hub: nothing saved before a game is finished (no areas.kids yet)', JSON.stringify(await kids(page)));

  // ---- Katak: a finished level is saved and marked in the menu
  await page.click('[data-game=katak]'); await page.waitForSelector('[data-screen=katak-menu]'); await page.click('[data-level="1"]');
  await playKatak(page, 1);
  ok(await savedKids(page, 'k.katak.done.join() === "1" && k.katak.plays === 1'), 'Katak: level 1 finished is saved (areas.kids.katak.done = [1])', JSON.stringify((await kids(page) || {}).katak));
  await page.click('[data-act=menu]'); await page.waitForSelector('[data-screen=katak-menu]');
  ok(await until(page, () => { const b = document.querySelector('.level[data-level="1"]'); return b && b.dataset.done === '1' && !!b.querySelector('.level__done') && /selesai/.test(b.getAttribute('aria-label')); }), 'Katak menu: level 1 shows a Kenney gem and "selesai" for screen readers');

  // ---- Tangkap Lebah: one miss, then right; plays and the missed number are saved
  await page.click('[data-act=hub]'); await page.waitForSelector('[data-screen=hub]');
  await page.click('[data-game=lebah]'); await page.waitForSelector('[data-screen=lebah]');
  let missed = null;
  for (let r = 0; r < 5; r++) {
    await waitRound(page, 'lebah', r); const t = await page.getAttribute('[data-screen=lebah]', 'data-target');
    if (r === 0) { const w = (await page.$$eval('.bee', bs => bs.map(x => x.dataset.n))).find(n => n !== t); await page.click(`.bee[data-n="${w}"]`, { force: true }); missed = t; }
    await page.click(`.bee[data-n="${t}"]`, { force: true });
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(await savedKids(page, `k.lebah.plays === 1 && k.lebah.miss[${missed}] >= 1`), 'Tangkap Lebah: plays and the missed number are saved', JSON.stringify((await kids(page) || {}).lebah));

  // ---- Ketik dan Kira: all right first time
  await page.click('[data-act=hub]'); await page.waitForSelector('[data-screen=hub]');
  await page.click('[data-game=kira]'); await page.waitForSelector('[data-screen=kira]');
  for (let r = 0; r < 5; r++) {
    await waitRound(page, 'kira', r); const N = Number(await page.getAttribute('[data-screen=kira]', 'data-target'));
    for (let i = 0; i < N; i++) { await page.click('.bug:not([data-counted])', { force: true }); await page.waitForTimeout(50); }
    await page.waitForSelector('[data-ask]', { timeout: 5000 }); await page.click(`[data-choice="${N}"]`);
  }
  await page.waitForSelector('[data-done]', { timeout: 15000 });
  ok(await savedKids(page, 'k.kira.plays === 1 && Object.keys(k.kira.miss).length === 0'), 'Ketik dan Kira: plays saved; nothing missed, nothing to repeat', JSON.stringify((await kids(page) || {}).kira));
  await page.click('[data-act=hub]'); await page.waitForSelector('[data-screen=hub]');
  ok(await until(page, () => [...document.querySelectorAll('.game__note')].map(n => n.textContent).join('|') === 'Dimain 1 kali|Dimain 1 kali|Tahap siap: 1 / 5'), 'hub: each game shows what was done (kept after a reload)', await page.evaluate(() => [...document.querySelectorAll('.game__note')].map(n => n.textContent).join('|')));
  const k1 = await kids(page);
  ok(k1 && k1.fmt === 'taman-1' && k1.legacy === null && /^\d{4}-\d{2}-\d{2}$/.test(k1.last) && !JSON.stringify(k1).match(/umur|age|tingkatan|form|name|nama/i), 'save: areas.kids holds only games, counts and a date (no name, age or form)', JSON.stringify(k1));

  // ---- Kemajuan saya
  await page.click('.back-link'); await page.waitForSelector('[data-act=progress]', { timeout: 30000 }); await page.click('[data-act=progress]');
  await page.waitForSelector('[data-kids]');
  const card = await page.evaluate(() => { const c = document.querySelector('[data-kids]'); return { katak: c.querySelector('[data-katak]').dataset.katak, lebah: c.querySelector('[data-lebah]').dataset.lebah, kira: c.querySelector('[data-kira]').dataset.kira, again: c.querySelector('[data-again]').dataset.again, title: c.querySelector('h2').textContent }; });
  ok(card.title === 'Taman Nombor' && card.katak === '1' && card.lebah === '1' && card.kira === '1' && card.again.split(',').includes(missed), 'Kemajuan saya: a Taman Nombor card (1 / 5 Katak levels, plays, the number that comes back more often)', JSON.stringify(card));

  // ---- the adventure page, open since before, never writes back an older areas.kids
  await page.click('[data-act=back]'); await enterGame(page); await until(page, () => window.__arena && window.__arena.player, null, 30000);
  const tab = await ctx.newPage(); watch(tab);
  await tab.goto(url.replace(/\/?$/, '/') + 'tadika.html?tahap=2'); await playKatak(tab, 2);
  ok(await savedKids(tab, 'k.katak.done.join() === "1,2"'), 'second tab: Katak level 2 saved while the adventure is open');
  await page.evaluate(() => { const a = window.__arena, P = a.player, x = a.L.checkpoints[0]; P.hp = 8; P.b.reset(x, 200); P.b.setVelocity(0, 0); });
  ok(await until(page, () => { const s = JSON.parse(localStorage.getItem('denai-unified-v1')); return s.adventure.denai.checkpoint && s.adventure.denai.checkpoint.x === window.__arena.L.checkpoints[0]; }), 'adventure: a checkpoint is saved in the first tab');
  ok((await kids(page)).katak.done.join() === '1,2', 'adventure save keeps the Taman Nombor progress made in the other tab', JSON.stringify((await kids(page)).katak));
  await tab.close();

  // ---- legacy: the zip's denai.kids.v1, Taman Nombor opened first: migrated, then kept under legacy
  const c2 = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const p2 = await c2.newPage(); watch(p2);
  const tadika = url.replace(/\/?$/, '/') + 'tadika.html';
  await p2.goto(tadika); await p2.evaluate(() => { localStorage.clear(); localStorage.setItem('denai.kids.v1', JSON.stringify({ done: ['kira-1', 'warna-2'], stars: 3 })); });
  await p2.goto(tadika); await p2.waitForSelector('[data-screen=hub]');
  ok(await until(p2, () => { const s = JSON.parse(localStorage.getItem('denai-unified-v1') || 'null'); return s && s.migration && s.migration.sources.includes('denai.kids.v1'); }), 'legacy: opening Taman Nombor first runs the one-time migration (denai.kids.v1 read)');
  await p2.click('[data-game=katak]'); await p2.click('[data-level="1"]'); await playKatak(p2, 1);
  ok(await savedKids(p2, 'k.legacy && k.legacy.done.join() === "kira-1,warna-2" && k.katak.done.join() === "1"'), 'legacy: the old zip data is kept untouched under areas.kids.legacy beside the new progress', JSON.stringify(await kids(p2)));
  ok(await p2.evaluate(() => localStorage.getItem('denai.kids.v1') !== null), 'legacy: the old key itself is left in place (read-only migration)');

  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
