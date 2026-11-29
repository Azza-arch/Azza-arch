// Phase 4 browser evidence. Uses an isolated browser context and read-only content.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ORIGIN, attach } = require('../../denai/hub/tests/serve.cjs');

const OUT = path.resolve(__dirname, 'after');
const KEY = 'denai-hub-progress-v1';
fs.mkdirSync(OUT, { recursive: true });
const viewports = [[1280, 900, 'd'], [820, 1180, 't'], [390, 844, 'm']];
const wait = (p) => p.waitForFunction(() => !document.querySelector('#view .loading') && document.querySelector('#view h1'));
const safe = (s) => s.replace(/[^a-z0-9_-]+/gi, '_');

async function capture(page, name, fullPage = false) {
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}
async function install(page, item) {
  const qids = await page.evaluate(async ({ ch, sub, q }) => {
    const { loadChapter, questionPool } = await import('/denai/hub/js/data.js');
    return [q.id, ...questionPool(await loadChapter(ch), sub).filter((x) => x.id !== q.id).slice(0, 4).map((x) => x.id)];
  }, item);
  await page.evaluate(({ key, item }) => {
    const rec = { v: 1, events: [], active: {} };
    rec.active[`${item.ch}/${item.sub}`] = {
      id: 'phase4-audit', qids: item.qids, i: 0, results: [],
      cur: { try: 1, wrong: [], text: '', hints: 0 }, startedAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(rec));
  }, { key: KEY, item: { ...item, qids } });
  await page.goto(`${ORIGIN}/denai/hub/#/latihan/${item.ch}/${item.sub}`);
  await wait(page);
}

(async () => {
  const browser = await chromium.launch();
  const reports = [];
  try {
    // Inventory actual published note data to select representative short and dense lessons.
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await attach(context);
    const inventoryPage = await context.newPage();
    await inventoryPage.goto(`${ORIGIN}/denai/hub/#/hub`);
    await wait(inventoryPage);
    const inventory = await inventoryPage.evaluate(async () => {
      const { CHAPTERS, loadChapter, questionPool, writtenPool } = await import('/denai/hub/js/data.js');
      const { itemsOf, sectionsOf } = await import('/app/addmath/src/notes/v3.js');
      const rows = [];
      for (const c of CHAPTERS.filter((x) => x.available)) {
        const ch = await loadChapter(c.id);
        for (const sub of ch.subtopics) {
          rows.push({ ch: c.id, sub: sub.id, title: sub.title,
            formulas: itemsOf(sub, 'formula').length, examples: itemsOf(sub, 'examples').length,
            visuals: sectionsOf(sub, 'visual').length, concepts: sectionsOf(sub, 'concept').length,
            pool: questionPool(ch, sub.id).length, written: writtenPool(ch, sub.id).length,
            text: JSON.stringify(sub).length,
            types: [...new Set(questionPool(ch, sub.id).map((q) => q.type))],
          });
        }
      }
      return rows;
    });
    fs.writeFileSync(path.join(__dirname, 'content-inventory.json'), JSON.stringify(inventory, null, 2));
    const short = [...inventory].sort((a, b) => a.text - b.text)[0];
    const formulaDense = [...inventory].sort((a, b) => b.formulas - a.formulas || b.text - a.text)[0];
    const visualDense = [...inventory].filter((x) => x.visuals).sort((a, b) => b.visuals - a.visuals)[0];
    const samples = await inventoryPage.evaluate(async () => {
      const { CHAPTERS, loadChapter, questionPool } = await import('/denai/hub/js/data.js');
      const out = { mcq: null, typed: null, hint: null };
      for (const c of CHAPTERS.filter((x) => x.available)) {
        const ch = await loadChapter(c.id);
        for (const sub of ch.subtopics) {
          const pool = questionPool(ch, sub.id);
          if (!out.mcq) { const q = pool.find((x) => x.type === 'mcq'); if (q) out.mcq = { ch: c.id, sub: sub.id, q }; }
          if (!out.typed) { const q = pool.find((x) => x.type === 'numeric' || x.type === 'expression'); if (q) out.typed = { ch: c.id, sub: sub.id, q }; }
          if (!out.hint) { const q = pool.find((x) => x.type !== 'mcq' && (x.solution || []).length >= 4); if (q) out.hint = { ch: c.id, sub: sub.id, q }; }
          if (out.mcq && out.typed && out.hint) return out;
        }
      }
      return out;
    });
    const { mcq, typed, hint } = samples;
    if (!short || !formulaDense || !visualDense || !mcq || !typed || !hint) throw new Error('Missing representative content state');

    for (const [width, height, label] of viewports) {
      const ctx = await browser.newContext({ viewport: { width, height } });
      await attach(ctx);
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));

      for (const [kind, row] of [['note-short', short], ['note-formula', formulaDense], ['note-visual', visualDense], ['note-long', { ch: 't4-1', sub: '1.1' }]]) {
        const hash = `#/nota/${row.ch}/${row.sub}`;
        await page.goto(`${ORIGIN}/denai/hub/${hash}`); await wait(page);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (overflow > 0) reports.push(`${label} ${kind} overflow ${overflow}px`);
        await capture(page, `${kind}-${safe(row.ch)}-${safe(row.sub)}-${label}`, true);
      }

      await install(page, mcq);
      await capture(page, `exercise-mcq-${label}`);
      const mcqQ = await page.evaluate(async ({ ch, sub }) => {
        const { loadChapter, questionPool } = await import('/denai/hub/js/data.js');
        return questionPool(await loadChapter(ch), sub).find((q) => q.type === 'mcq');
      }, mcq);
      const wrongIdx = mcqQ.options.findIndex((o) => !o.correct);
      await page.click(`[data-opt="${wrongIdx}"]`); await page.click('[data-act="submit"]');
      await page.locator('.feedback.is-retry').waitFor();
      await capture(page, `exercise-mcq-retry-${label}`);

      await install(page, hint);
      const wrongText = String(hint.q.answer) === '987654321' ? '987654322' : '987654321';
      await page.fill('#ans', wrongText); await page.click('[data-act="submit"]');
      await page.locator('.feedback.is-retry').waitFor();
      await capture(page, `exercise-hint-none-${label}`);
      await page.click('[data-act="hint"]'); await page.locator('.hint-box li').first().waitFor();
      await capture(page, `exercise-hint-one-${label}`);
      if (await page.locator('[data-act="hint"]').count()) {
        await page.click('[data-act="hint"]');
        await capture(page, `exercise-hint-two-${label}`);
      }
      await page.fill('#ans', wrongText); await page.click('[data-act="submit"]');
      await page.locator('.feedback.is-wrong').waitFor();
      await capture(page, `exercise-solution-${label}`);
      const focusState = await page.evaluate(() => {
        const el = document.activeElement, r = el.getBoundingClientRect();
        const bar = document.querySelector('#tabbar');
        const nav = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect() : null;
        const navTop = nav ? nav.top : innerHeight;
        return { focused: el?.className, top: Math.round(r.top), bottom: Math.round(r.bottom), navTop: Math.round(navTop),
          visible: r.top >= 0 && r.bottom <= navTop, intersectsVisibleArea: r.bottom > 0 && r.top < navTop };
      });
      reports.push(`${label} feedback focus ${JSON.stringify(focusState)}`);

      const writtenItem = await page.evaluate(async () => {
        const { loadChapter, writtenPool } = await import('/denai/hub/js/data.js');
        const ch = await loadChapter('t4-1');
        return { q: writtenPool(ch, '1.1')[0], ch: 't4-1', sub: '1.1' };
      });
      await page.goto(`${ORIGIN}/denai/hub/#/latihan/${writtenItem.ch}/${writtenItem.sub}?jenis=bertulis`); await wait(page);
      await capture(page, `exercise-written-${label}`);
      const selfPrompt = page.locator('.wpart[data-self] [data-reveal]').first();
      if (await selfPrompt.count()) {
        await selfPrompt.click();
        await capture(page, `exercise-written-solution-${label}`);
      } else {
        const input = page.locator('.wpart input').first();
        const check = page.locator('.wpart [data-check]').first();
        await input.fill('987654321'); await check.click();
        await page.locator('.wpart .feedback.is-retry').first().waitFor();
        await capture(page, `exercise-written-retry-${label}`);
        const part = writtenItem.q.parts[0];
        await input.fill(String(part.answer)); await check.click();
        await page.locator('.wpart .feedback.is-right').first().waitFor();
        await capture(page, `exercise-written-solution-${label}`);
      }

      await install(page, typed);
      const typedQ = await page.evaluate(async ({ ch, sub }) => {
        const { loadChapter, questionPool } = await import('/denai/hub/js/data.js');
        return questionPool(await loadChapter(ch), sub).find((q) => q.type === 'numeric' || q.type === 'expression');
      }, typed);
      await capture(page, `exercise-input-${label}`);
      await page.fill('#ans', 'abc'); await page.click('[data-act="submit"]');
      await capture(page, `exercise-input-error-${label}`);
      // Exercise a correct-answer and full-set completion state without changing source data.
      await install(page, { ...typed, q: typedQ });
      await page.fill('#ans', String(typedQ.answer)); await page.click('[data-act="submit"]');
      await page.locator('.feedback.is-right').waitFor();
      await capture(page, `exercise-correct-${label}`);
      await page.click('[data-act="next"]');
      while (await page.locator('.done').count() === 0) {
        const nextQ = await page.evaluate(async ({ key, ch, sub }) => {
          const active = JSON.parse(localStorage.getItem(key)).active[`${ch}/${sub}`];
          const { loadChapter, questionPool } = await import('/denai/hub/js/data.js');
          return questionPool(await loadChapter(ch), sub).find((x) => x.id === active.qids[active.results.length]) || null;
        }, { key: KEY, ch: typed.ch, sub: typed.sub });
        if (!nextQ) break;
        if (nextQ.type === 'mcq') await page.click(`[data-opt="${nextQ.options.findIndex((o) => o.correct)}"]`);
        else await page.fill('#ans', String(nextQ.answer));
        await page.click('[data-act="submit"]'); await page.locator('.feedback.is-right').waitFor();
        await page.click('[data-act="next"]');
      }
      await page.locator('.done').waitFor();
      await capture(page, `exercise-complete-${label}`);

      const errs = errors.filter((e) => !/favicon/i.test(e));
      reports.push(`${label} console errors ${errs.length}${errs.length ? `: ${errs.join(' | ')}` : ''}`);
      await ctx.close();
    }
    fs.writeFileSync(path.join(__dirname, 'browser-results.txt'), [
      `Representative content: short ${short.ch}/${short.sub}; formulas ${formulaDense.ch}/${formulaDense.sub} (${formulaDense.formulas}); visuals ${visualDense.ch}/${visualDense.sub} (${visualDense.visuals}); long t4-1/1.1.`,
      `Practice states: MCQ ${mcq.ch}/${mcq.sub}; typed ${typed.ch}/${typed.sub}; hint ${hint.ch}/${hint.sub} (${hint.q.solution.length} solution steps).`,
      ...reports,
    ].join('\n'));
    console.log(fs.readFileSync(path.join(__dirname, 'browser-results.txt'), 'utf8'));
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
