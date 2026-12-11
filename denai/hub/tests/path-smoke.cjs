// Laluan (path) smoke test: map, locks, playing units, Awas card, XP, review-only questions.
// Usage: node denai/hub/tests/path-smoke.cjs [--shots <dir>]
const { chromium } = require('playwright');
const { ORIGIN, attach } = require('./serve.cjs');

const HUB = `${ORIGIN}/denai/hub/`;
const KEY = 'denai-hub-progress-v1';
const shotDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
let failures = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failures++; console.log(`  ✗ ${msg}`); } };
const settle = async (page) => { await page.waitForFunction(() => !document.querySelector('#view .loading')); await page.waitForTimeout(150); };
const go = async (page, url) => { await page.goto(url); await settle(page); };
const record = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{"events":[]}'), KEY);

// The question on screen: read the unit's ids the same way the page builds them.
const unitQs = (page, unit) => page.evaluate(async (u) => {
  const { loadChapter } = await import('/denai/hub/js/data.js');
  const { buildPath } = await import('/denai/hub/js/core/path.js');
  const ch = await loadChapter('t4-1'); const all = [...ch.questions, ...ch.laluan];
  const un = buildPath(ch.subtopics, all).units.find((x) => x.id === u);
  return un.qids.map((id) => { const q = all.find((x) => x.id === id); return { id, type: q.type, right: q.type === 'mcq' ? q.options.findIndex((o) => o.correct) : String(q.answer), wrongIdx: q.type === 'mcq' ? q.options.findIndex((o) => !o.correct) : null, awas: q.awas ?? ch.laluanAwas[q.id] ?? null }; });
}, unit);

async function answer(page, q, right) {
  if (q.type === 'mcq') await page.click(`#lp-host [data-opt="${right ? q.right : q.wrongIdx}"]`);
  else await page.fill('#ans', right ? q.right : '987654');
  await page.click('[data-act="submit"]');
  await page.waitForTimeout(60);
}

async function playUnit(page, unit, plan = () => true) {
  await go(page, `${HUB}#/laluan/t4-1/${unit}`);
  const qs = await unitQs(page, unit);
  let awasSeen = 0;
  for (let k = 0; k < qs.length; k++) {
    const p = plan(k, qs[k]); // true: right first try; 'second': wrong then right; false: wrong twice
    if (p === true) await answer(page, qs[k], true);
    else { await answer(page, qs[k], false); await answer(page, qs[k], p === 'second'); }
    if (await page.locator('.lawas').count()) awasSeen++;
    await page.click('[data-act="next"]');
    await page.waitForTimeout(60);
  }
  return { qs, awasSeen };
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await attach(ctx);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  console.log('public view (published questions only)');
  await go(page, `${HUB}?semak=0#/bab/t4-1`);
  ok(await page.locator('a.row-laluan[href="#/laluan/t4-1"]').count() === 1, 'chapter page links to the Laluan');
  await go(page, `${HUB}#/laluan/t4-1`);
  ok((await page.locator('#view h1').innerText()).includes('Laluan'), 'map opens');
  ok(await page.locator('#lt-kbat').count() === 1 && (await page.locator('.lt:has(#lt-kbat) .notice').count()) === 1, 'KBAT tier says its questions are still in review');
  ok(await page.locator('.ln.is-current').count() === 1 && await page.locator('.ln.is-locked').count() > 0, 'one current unit, the rest locked');
  await go(page, `${HUB}#/laluan/t4-1/a2`);
  ok(page.url().endsWith('#/laluan/t4-1'), 'a locked unit redirects to the map');

  console.log('review view (?semak=1: Laluan questions included)');
  await go(page, `${HUB}?semak=1#/laluan/t4-1`);
  const sizes = await page.evaluate(async () => {
    const { loadChapter } = await import('/denai/hub/js/data.js'); const { buildPath } = await import('/denai/hub/js/core/path.js');
    const ch = await loadChapter('t4-1'); return buildPath(ch.subtopics, [...ch.questions, ...ch.laluan]).units.map((u) => `${u.id}:${u.qids.length}`).join(' ');
  });
  ok(sizes === 'a1:6 a2:5 a3:5 s1:5 s2:5 s3:5 m1:5 m2:5 k1:6', `units ${sizes}`);
  if (shotDir) await page.screenshot({ path: `${shotDir}/laluan-map.png`, fullPage: true });

  const a1 = await playUnit(page, 'a1');
  ok(await page.locator('#h-done').innerText() === 'Unit lulus!', 'a1 all right → passed');
  ok((await page.locator('.qcard.done').innerText()).includes(`+${a1.qs.length * 10} XP`), `XP +${a1.qs.length * 10} shown`);
  const ev = (await record(page)).events;
  ok(ev.filter((e) => e.t === 'attempt' && e.set.startsWith('L-a1-')).length === a1.qs.length, 'every answer recorded as an attempt event');
  ok(ev.some((e) => e.t === 'set-done' && e.set.startsWith('L-a1-') && e.right === a1.qs.length), 'set-done recorded');
  ok(await page.locator('a.btn-primary[href="#/laluan/t4-1/a2"]').count() === 1, 'next unit offered');

  // a2: first question wrong once (it has an Awas card), the rest right.
  const a2 = await playUnit(page, 'a2', (k) => (k === 0 ? 'second' : true));
  ok(a2.qs[0].awas !== null && a2.awasSeen === 1, 'Awas card shown after a mistake, only there');
  ok(await page.locator('#h-done').innerText() === 'Unit lulus!', 'a2 passed with one second try');

  // a3: three wrong → not passed, a3 stays current, s1 stays locked.
  await playUnit(page, 'a3', (k) => (k < 2 ? false : true));
  ok(await page.locator('#h-done').innerText() === 'Hampir!', 'a3 at 60% → not passed');
  await go(page, `${HUB}?semak=1#/laluan/t4-1`);
  ok(await page.locator('.ln.is-done').count() === 2, 'map: two units done');
  ok((await page.locator('.lstats').innerText()).includes(String(a1.qs.length * 10 + 40 + 5 + 30)), 'map: XP total');
  ok((await page.locator('.lstats').innerText()).includes('1 hari'), 'map: streak 1 day');
  const cur = await page.evaluate(() => [...document.querySelectorAll('.ln.is-current .ln-dot')].map((a) => a.getAttribute('href')).join(','));
  ok(cur === '#/laluan/t4-1/a3', `a3 is the current unit (${cur})`);

  // A question from the review-only bank shows up in practice mode? It must not.
  const pool = await page.evaluate(async () => { const { loadChapter, questionPool } = await import('/denai/hub/js/data.js'); const ch = await loadChapter('t4-1'); return questionPool(ch, '1.1').some((q) => /-2\d$/.test(q.id)); });
  ok(!pool, 'Laluan questions stay out of the Latihan pool');

  await go(page, `${HUB}?semak=1#/laluan/t4-1/a3`);
  if (shotDir) {
    await page.locator('[data-opt], #ans').first().waitFor();
    const q = (await unitQs(page, 'a3'))[0];
    await answer(page, q, false); await answer(page, q, false);
    await page.screenshot({ path: `${shotDir}/laluan-awas.png`, fullPage: true });
  }
  ok(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : '\npath smoke: all checks passed');
  process.exit(failures ? 1 : 0);
})();
