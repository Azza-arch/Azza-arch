const { chromium } = require('playwright');
const { ORIGIN, attach } = require('../../denai/hub/tests/serve.cjs');

const HUB = `${ORIGIN}/denai/hub/`;
const sizes = [[1280, 900, 'desktop'], [820, 1180, 'tablet'], [390, 844, 'mobile']];
const fail = (message) => { throw new Error(message); };

(async () => {
  const browser = await chromium.launch();
  for (const [width, height, name] of sizes) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width === 390, hasTouch: width !== 1280 });
    await attach(context);
    const page = await context.newPage();
    const errors = [];
    const knownWarnings = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      if (m.text().includes("Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element")) knownWarnings.push(m.text());
      else errors.push(m.text());
    });
    await page.goto(`${HUB}#/kemajuan`);
    await page.waitForSelector('#h-rev');
    if (!(await page.locator('.section-sm:has(#h-rev) .empty').innerText()).includes('Belum ada aktiviti')) fail(`${name}: fresh state incorrect`);
    if (await page.locator('.prog-subs .mastery-faham, .prog-subs .mastery-mahir').count()) fail(`${name}: fresh learner has mastery`);
    if (!(await page.locator('.section-sm:has(#h-rev) .empty a').innerText()).includes('Mula belajar')) fail(`${name}: fresh CTA missing`);

    await page.goto(`${HUB}#/nota/t4-1/1.1`);
    await page.waitForSelector('#note-done');
    await page.goto(`${HUB}#/kemajuan`);
    await page.waitForSelector('#h-rev');
    const noteRow = page.locator('.prog-subs li:has(a[href="#/nota/t4-1/1.1"])');
    if (!(await noteRow.innerText()).includes('Belum mula')) fail(`${name}: note-only subtopic did not remain academically unmastered`);
    await page.goto(`${HUB}#/nota/t4-1/1.1`);
    await page.waitForSelector('[data-act="done"]');
    await page.click('[data-act="done"]');
    await page.goto(`${HUB}#/kemajuan`);
    await page.waitForSelector('.section-sm:has(#h-rev) .empty a');
    const href = await page.locator('.section-sm:has(#h-rev) .empty a').getAttribute('href');
    if (href !== '#/latihan/t4-1/1.1') fail(`${name}: next action does not follow note-only record: ${href}`);
    await page.screenshot({ path: `audits/denai-phase5/after/kemajuan-next-action-${name}.png`, fullPage: true });

    if (name === 'desktop') {
      await page.locator('.section-sm:has(#h-rev) .empty a').click();
      await page.waitForURL(/#\/latihan\/t4-1\/1\.1/);

      const gameOnly = await page.evaluate(async () => {
        localStorage.setItem('denai-profile-v1', JSON.stringify({ schemaVersion: 1, levels: { 'w1-l1': { completions: 2 } } }));
        localStorage.setItem('addmath-progress-v1', JSON.stringify({ lastForm: 4, lastChapterId: 't4-1', lastLessonIndex: 0 }));
        const { store } = await import('/denai/hub/js/core/store.js');
        store.reset();
        return { addmath: localStorage.getItem('addmath-progress-v1'), hub: localStorage.getItem('denai-hub-progress-v1') };
      });
      await page.goto(`${HUB}#/kemajuan`);
      await page.waitForSelector('#h-game');
      const gameText = await page.locator('.section-sm:has(#h-game)').innerText();
      if (!gameText.includes('Selesai 2 kali')) fail(`game completions not displayed: ${gameText.slice(0, 500)}`);
      const gameMastery = await page.evaluate(async () => (await import('/denai/hub/js/core/learner.js')).getLearner().then((l) => l.level('t4-1', '1.1')));
      if (gameMastery !== 'belum') fail(`game record affected mastery: ${gameMastery}`);
      const untouched = await page.evaluate(() => ({ addmath: localStorage.getItem('addmath-progress-v1'), hub: localStorage.getItem('denai-hub-progress-v1') }));
      if (JSON.stringify(gameOnly) !== JSON.stringify(untouched)) fail('Hub changed isolated AddMath or game-only storage');

      await page.evaluate(async () => {
        const { store } = await import('/denai/hub/js/core/store.js');
        const { loadChapter, questionPool } = await import('/denai/hub/js/data.js');
        const ch = await loadChapter('t4-1');
        const pool = questionPool(ch, '1.1');
        const qs = [pool.find((q) => q.difficulty === 'mudah'), pool.find((q) => q.difficulty === 'sederhana' || q.difficulty === 'mencabar'), ...pool].filter(Boolean);
        const unique = [...new Map(qs.map((q) => [q.id, q])).values()].slice(0, 3);
        const now = new Date().toISOString();
        unique.forEach((q, i) => store.append({ v: 1, t: 'attempt', at: now, ch: 't4-1', sub: '1.1', q: q.id, set: i < 2 ? 'phase5-set-a' : 'phase5-set-b', try: 1, ok: true, sp: q.sp || [], diff: q.difficulty, type: q.type }));
        store.append({ v: 1, t: 'set-done', at: now, ch: 't4-1', sub: '1.1', set: 'phase5-set-a', total: 2, first: 2, right: 2 });
        store.append({ v: 1, t: 'set-done', at: now, ch: 't4-1', sub: '1.1', set: 'phase5-set-b', total: 1, first: 1, right: 1 });
      });
      await page.reload();
      await page.waitForSelector('#h-hist');
      if (!(await page.locator('.section-sm:has(#h-hist)').innerText()).includes('2/2')) fail('completed set history missing');
      if (!(await page.locator('.prog-subs .mastery-faham').count())) fail('three first-try distinct attempts did not derive Faham');
      await page.reload();
      await page.waitForSelector('#h-hist');
      if (!(await page.locator('.section-sm:has(#h-hist)').innerText()).includes('2/2')) fail('academic history did not persist after refresh');

      const hubRecordBeforeApp = await page.evaluate(() => localStorage.getItem('denai-hub-progress-v1'));
      await page.goto(`${ORIGIN}/app/addmath/#/map/4`);
      await page.waitForSelector('#hub-bar-link');
      await page.waitForTimeout(250);
      const appStorage = await page.evaluate(() => ({ addmath: JSON.parse(localStorage.getItem('addmath-progress-v1') || 'null'), hub: localStorage.getItem('denai-hub-progress-v1') }));
      if (appStorage.addmath?.lastForm !== 4) fail('AddMath map did not persist its own last location');
      if (appStorage.hub !== hubRecordBeforeApp) fail('AddMath app modified the Hub academic record');
      if (!(await page.locator('#hub-bar').innerText()).includes('tidak dikira')) fail('AddMath/Hub separation disclosure missing');
      await page.goto(`${HUB}#/kemajuan`);
      await page.waitForSelector('#h-mas');
      const persistedLevel = await page.evaluate(async () => (await import('/denai/hub/js/core/learner.js')).getLearner().then((l) => l.level('t4-1', '1.1')));
      if (persistedLevel !== 'faham') fail(`Hub academic record changed after AddMath visit: ${persistedLevel}`);
    }

    await page.goto(`${HUB}#/kemajuan`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow !== 0) fail(`${name}: horizontal overflow ${overflow}px`);
    if (errors.length) fail(`${name}: browser errors: ${errors.join(' | ')}`);
    console.log(`${name} ${width}x${height}: isolated progress scenarios passed; overflow ${overflow}px; console/page errors ${errors.length}; known meta-CSP warning ${knownWarnings.length}`);
    await page.screenshot({ path: `audits/denai-phase5/after/kemajuan-${name}.png`, fullPage: true });
    await context.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
