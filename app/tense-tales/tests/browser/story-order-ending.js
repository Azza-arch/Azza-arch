// The ending of "Order the Story" must show the sentences and save progress.
// Story 1 has moved to the Time Machine (see time-machine.js).
const assert = require('assert');
const { withGame } = require('./helpers.js');

withGame(async (open) => {
  await Promise.all([2, 3, 4, 5].map(async (level) => {
    const page = await open({ viewport: { width: 390, height: 844 } });
    await page.click('#home-explore');
    await page.click('[data-tense=pastSimple]');
    await page.click('[data-mode=storyOrder]');
    await page.click(`.level-button >> nth=${level - 1}`);
    await page.waitForSelector('.so-slot-button', { state: 'attached' });
    await page.evaluate(async () => {
      const flow = window.TenseTales.gameplay.appFlow;
      const story = window.TenseTales.data.stories[flow.STORY_IDS[flow.state.level - 1]];
      const labels = story.panels.map((panel) => panel.actionLabel);
      const slots = () => [...document.querySelectorAll('.so-slot-button')];
      for (let i = 0; i < 4; i += 1) {
        const from = slots().findIndex((slot) => slot.textContent === `Slot ${from_(slot)}: ${labels[i]}`);
        if (from !== i) { slots()[from].click(); slots()[i].click(); await new Promise((r) => setTimeout(r, 700)); }
      }
      function from_(slot) { return Number(slot.dataset.slotIndex) + 1; }
    });
    await page.click('#so-check');
    await page.click('#so-continue');
    assert.strictEqual(await page.locator('#so-recap .marked-sentence').count(), 4, `level ${level}: four sentences`);
    assert.strictEqual(await page.locator('#so-tense-compare .marked-sentence').count(), 2, `level ${level}: comparison`);
    const saved = await page.evaluate(() => window.TenseTales.gameplay.masteryStore.load().pastSimple.storyOrder);
    assert.ok(saved[level] && saved[level].completed, `level ${level}: saved`);
    assert.deepStrictEqual(page.problems, []);
  }));
  console.log('ok story-order-ending');
}).catch((error) => { console.error(error); process.exitCode = 1; });
