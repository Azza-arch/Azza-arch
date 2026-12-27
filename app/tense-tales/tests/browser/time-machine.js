// Plays the Time Machine story the way pupils will: right, wrong, too fast,
// by keyboard, with reduced motion, and walking out half way.
const assert = require('assert');
const { withGame } = require('./helpers.js');

const ready = (page) => page.waitForFunction(() => {
  const game = window.TenseTales.gameplay.timeStory.inspect();
  return !game.busy && document.querySelector('.ts-card:not(:disabled)');
}, null, { timeout: 30000 });
const speed = (page, rate) => page.evaluate((r) => {
  // Only the clock is faster. Every step still runs.
  const clock = window.TenseTales.gameplay.timeStory.inspect().clock; const tick = clock.tick;
  clock.tick = (ms) => { for (let i = 0; i < r; i += 1) tick(ms); };
}, rate);
const pick = async (page, right) => { await ready(page); await page.click(`.ts-card[data-right=${right}]:not(:disabled) >> nth=0`); };
const fits = async (page, name) => {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `${name}: sideways overflow ${wide}`);
};
async function begin(open, options, level) {
  const page = await open(options);
  await page.evaluate((n) => { const app = window.TenseTales.gameplay.appFlow; app.state.mode = 'storyOrder'; app.state.tense = 'pastSimple'; app.openLevel(n); }, level || 1);
  await speed(page, 5);
  return page;
}
async function finish(page) {
  await page.waitForSelector('.ts-dial.is-ready', { timeout: 40000 });
  await page.click('#ts-dial');
}

async function rightAnswers(open, width, height, level) {
  const page = await begin(open, { viewport: { width, height } }, level);
  for (let i = 0; i < 8; i += 1) { await pick(page, true); await fits(page, width); }
  for (let turn = 0; turn < 2; turn += 1) { await finish(page); for (let i = 0; i < 4; i += 1) { await pick(page, true); await fits(page, width); } }
  await page.waitForSelector('#ts-end table');
  assert.strictEqual(await page.locator('.ts-frame.is-first-try').count(), 4);
  await fits(page, width);
  await page.reload();
  const saved = await page.evaluate(() => window.TenseTales.gameplay.masteryStore.load());
  assert.ok(saved.pastSimple.storyOrder[level].mastered && saved.presentSimple.storyOrder[level].mastered && saved.futureSimple.storyOrder[level].mastered, 'all three rounds saved');
  assert.deepStrictEqual(page.problems, []);
}

async function everyMistake(open, level) {
  const page = await begin(open, { viewport: { width: 390, height: 844 } }, level);
  const wrongFirst = async () => {
    for (let k = 0; k < 2; k += 1) {
      await pick(page, false); await ready(page);
      assert.ok(await page.textContent('#ts-hint'), 'a mistake explains itself');
    }
    await pick(page, true);
  };
  for (let i = 0; i < 8; i += 1) await wrongFirst();
  for (let turn = 0; turn < 2; turn += 1) { await finish(page); for (let i = 0; i < 4; i += 1) await wrongFirst(); }
  await page.waitForSelector('#ts-end table');
  assert.strictEqual(await page.locator('.ts-frame.is-first-try').count(), 0);
  const saved = await page.evaluate(() => window.TenseTales.gameplay.masteryStore.load());
  assert.strictEqual(saved.pastSimple.storyOrder[level].mastered, false);
  assert.strictEqual(saved.pastSimple.storyOrder[level].bestAttempts, 16);
  assert.deepStrictEqual(page.problems, []);
}

async function hammering(open, level) {
  const page = await begin(open, { viewport: { width: 390, height: 844 }, hasTouch: true }, level);
  const end = Date.now() + 70000;
  while (Date.now() < end && !(await page.locator('#ts-end table').count())) {
    await page.evaluate(() => {
      document.querySelectorAll('.ts-card').forEach((c) => { c.click(); c.click(); });
      document.getElementById('ts-dial').click(); document.getElementById('ts-dial').click();
    });
    await page.waitForTimeout(40);
  }
  assert.strictEqual(await page.locator('#ts-end table').count(), 1, 'survives tapping everything');
  assert.strictEqual(await page.locator('#ts-cards .ts-card').count(), 0);
  assert.deepStrictEqual(page.problems, []);
}

async function keyboardAndReducedMotion(open, level) {
  const page = await begin(open, { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, level);
  for (let i = 0; i < 16; i += 1) {
    if (i === 8 || i === 12) {
      await page.waitForSelector('.ts-dial.is-ready', { timeout: 40000 });
      assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ts-dial');
      await page.keyboard.press('Enter');
    }
    await ready(page);
    if (i % 2) {
      const number = await page.evaluate(() => [...document.querySelectorAll('.ts-card')].findIndex((c) => c.dataset.right === 'true') + 1);
      await page.keyboard.press(String(number));
    } else {
      for (let t = 0; t < 4; t += 1) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.dataset.right === 'true')) break; }
      await page.keyboard.press('Enter');
    }
  }
  await page.waitForSelector('#ts-end table');
  assert.deepStrictEqual(page.problems, []);
}

async function leaving(open) {
  // Walking out while tomorrow is still only a thought.
  const later = await open({ viewport: { width: 390, height: 844 } });
  await later.evaluate(() => { const app = window.TenseTales.gameplay.appFlow; app.state.mode = 'storyOrder'; app.state.tense = 'futureSimple'; app.openLevel(1); });
  await pick(later, true); await pick(later, true);
  await later.waitForSelector('.ts-thought'); await later.click('#ts-back'); await later.waitForTimeout(1500);
  assert.ok(await later.isVisible('#level-screen')); await later.click('.level-button >> nth=1'); await ready(later);
  assert.strictEqual(await later.locator('.ts-thought').count(), 0); assert.deepStrictEqual(later.problems, []);
  const page = await begin(open, { viewport: { width: 360, height: 640 } });
  await pick(page, true); await pick(page, true);
  await page.waitForTimeout(100);
  await page.click('#ts-back');
  assert.ok(await page.isVisible('#level-screen'));
  await page.waitForTimeout(1500);
  assert.ok(await page.isHidden('#ts-shell'));
  await page.click('.level-button >> nth=0');
  await ready(page);
  assert.strictEqual(await page.locator('.ts-frame.is-filled').count(), 0, 'starts clean');
  await fits(page, 360);
  assert.deepStrictEqual(page.problems, []);
}

const all = { leaving };
[1, 2, 3, 4, 5, 6].forEach((n) => {
  all[`right-${n}`] = (o) => rightAnswers(o, ...[[360, 640], [390, 844], [1280, 800], [360, 640], [1280, 800], [390, 844]][n - 1], n);
  all[`mistakes-${n}`] = (o) => everyMistake(o, n);
  all[`hammering-${n}`] = (o) => hammering(o, n);
  all[`keyboard-${n}`] = (o) => keyboardAndReducedMotion(o, n);
});
// `node time-machine.js 3` runs story 3 only; a name runs that check.
withGame(async (open) => {
  const only = process.argv.slice(2);
  const names = Object.keys(all).filter((n) => !only.length || only.some((o) => n === o || n.endsWith(`-${o}`)));
  const results = await Promise.allSettled(names.map((n) => all[n](open)));
  results.forEach((r, i) => { console.log(r.status === 'fulfilled' ? 'ok  ' : 'FAIL', names[i], r.reason ? r.reason.message.slice(0, 400) : ''); if (r.reason) process.exitCode = 1; });
}).catch((error) => { console.error(error); process.exitCode = 1; });
