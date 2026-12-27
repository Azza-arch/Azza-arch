// The screens around the stories: home, film shelf, Build the Sentence,
// Practice and the teacher form, on a small phone and on a desktop.
const assert = require('assert');
const { withGame } = require('./helpers.js');

const sizes = { phone: { width: 360, height: 640 }, desktop: { width: 1280, height: 800 } };
const checks = {
  async home(page) {
    await page.waitForFunction(() => document.querySelectorAll('.home-how .is-developed').length === 2);
    const cast = '#home-stage .r-head';
    const before = await page.evaluate((c) => document.querySelector(c).getAttribute('transform'), cast);
    await page.waitForFunction(([c, was]) => document.querySelector(c).getAttribute('transform') !== was, [cast, before], { timeout: 4000 }); // the cast is alive
    const box = await page.locator('#home-stage').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.7);
    await page.focus('#home-play');
  },
  async shelf(page) {
    await page.evaluate(() => { window.TenseTales.gameplay.masteryStore.record('pastSimple', 'storyOrder', 2, 0); });
    await page.click('#home-explore'); await fits(page, 'tense');
    await page.click('[data-tense=pastSimple]'); await fits(page, 'game');
    await page.click('[data-mode=storyOrder]');
    await page.waitForFunction(() => document.querySelectorAll('.film-box .is-developed').length === 10, null, { timeout: 20000 });
    assert.strictEqual(await page.locator('.film-box.is-mastered .film-strip .is-developed').count(), 4, 'a finished story shows its film');
    await fits(page, 'shelf'); await hands(page, 'shelf');
    await page.click('.film-box >> nth=4');
    assert.strictEqual(await page.textContent('#ts-title'), 'Doing Homework'); await hands(page, 'story');
  },
  async word(page, tense = 'presentSimple') {
    await page.click('#home-explore'); await page.click(`[data-tense=${tense}]`); await page.click('[data-mode=wordOrder]');
    await page.click('.level-button >> nth=0');
    for (let level = 1; level <= 6; level += 1) {
      await page.waitForSelector('#wo-picture .is-developed');
      await page.click('#wo-check');
      assert.match(await page.textContent('#wo-feedback-title'), /not complete/);
      const words = await page.evaluate(([n, tense]) => {
        const story = Object.values(window.TenseTales.data.stories).find((s) => s.level === n);
        const { sentence } = window.TenseTales.grammar.sentenceBuilder.resolvePanelSentence(Object.assign({ id: 'x' }, story.wordChallenge), tense);
        return window.TenseTales.gameplay.wordOrder.tokenize(sentence);
      }, [level, tense]);
      for (const word of words) await page.locator('#wo-bank').getByText(word, { exact: true }).first().click();
      await fits(page, `word ${level}`);
      await page.click('#wo-check');
      await page.waitForSelector('#wo-complete-picture .ts-live .ts-actor', { state: 'attached' });
      await page.waitForTimeout(250);
      await fits(page, `word ${level} done`); await hands(page, `word ${level}`);
      if (level < 6) await page.click('#wo-next');
    }
    const saved = await page.evaluate((t) => window.TenseTales.gameplay.masteryStore.load()[t].wordOrder, tense);
    assert.strictEqual(Object.values(saved).filter((s) => s && s.mastered).length, 6);
    await page.click('#wo-levels');
    assert.ok(await page.isVisible('#level-screen'));
  },
  futureWord(page) { return checks.word(page, 'futureSimple'); },
  async practice(page, tense = 'pastSimple') {
    await page.click('#home-explore'); await page.click(`[data-tense=${tense}]`); await page.click('#practice-entry'); await fits(page, 'practice');
    for (const kind of ['#practice-verb', '#practice-time']) {
      await page.click(kind);
      for (let i = 0; i < 5; i += 1) {
        await page.waitForSelector('#practice-picture .is-developed');
        await page.click(`.practice-option >> nth=${i % 2}`);
        assert.strictEqual(await page.locator('.practice-option.is-correct').count(), 1);
        await page.waitForSelector('#practice-picture .is-developed');
        await fits(page, `${kind} ${i}`); await hands(page, kind);
        await page.click('#practice-next');
      }
      assert.ok(await page.isVisible('#practice-complete'));
      await page.click('#practice-back');
    }
  },
  futurePractice(page) { return checks.practice(page, 'futureSimple'); },
  async teacher(page) {
    await page.click('#home-teacher'); await fits(page, 'teacher');
    await page.selectOption('#teacher-tense', 'presentSimple'); await page.selectOption('#teacher-level', '3');
    await page.click('#teacher-form [type=submit]');
    assert.strictEqual(await page.textContent('#ts-title'), 'The New Phone');
    assert.strictEqual(await page.textContent('#ts-dial .ts-dial-label'), 'Every day');
    await page.click('#ts-back');
    await page.selectOption('#teacher-mode', 'wordOrder'); await page.click('#teacher-form [type=submit]');
    assert.ok(await page.isVisible('#word-order-shell'));
    await page.click('#wo-back');
    assert.ok(await page.isVisible('#teacher-screen'));
  },
};
// Every visible hand needs a paint that is not inside a hidden screen.
async function hands(page, name) {
  const found = await page.evaluate(() => {
    const visible = [...document.querySelectorAll('.r-hand')].filter((n) => n.getClientRects().length);
    const solid = (n) => [...n.querySelectorAll('path')].every((p) => !/url/.test(p.getAttribute('fill') || ''));
    return { count: visible.length, broken: visible.filter((hand) => [...hand.children].filter((g) => g.getClientRects().length && solid(g)).length !== 1).length };
  });
  assert.ok(found.count > 0, `${name}: no hands on screen`);
  assert.strictEqual(found.broken, 0, `${name}: ${found.broken} hands not showing exactly one shape`);
}
async function fits(page, name) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `${name}: sideways overflow ${wide}`);
}

withGame(async (open) => {
  const jobs = Object.keys(checks).flatMap((name) => Object.keys(sizes).map((size) => [name, size]));
  const results = await Promise.allSettled(jobs.map(async ([name, size]) => {
    const page = await open({ viewport: sizes[size], reducedMotion: size === 'desktop' && name === 'word' ? 'reduce' : 'no-preference' });
    await fits(page, 'home'); await checks[name](page);
    assert.deepStrictEqual(page.problems, []);
  }));
  results.forEach((r, i) => { console.log(r.status === 'fulfilled' ? 'ok  ' : 'FAIL', jobs[i].join(' '), r.reason ? r.reason.message.slice(0, 500) : ''); if (r.reason) process.exitCode = 1; });
}).catch((error) => { console.error(error); process.exitCode = 1; });
