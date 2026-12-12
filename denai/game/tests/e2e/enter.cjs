// Fasa 2: MAIN on the Denai title opens Dunia (the door hub). Tests that want the adventure click MAIN, then the first door.
// A world's door opens its room of levels (Fasa 3); these tests want the long map, so they take its "Peta penuh" door.
// On other maps (?peta=grove) MAIN still starts the Arena directly; all are handled.
async function enterGame(page) {
  await page.click('[data-act=play]');
  const h = await page.waitForFunction(() => (window.__arena && window.__arena.scene && window.__arena.scene.isActive() && 'arena') || (document.querySelector('[data-act=masuk]') && 'dunia') || (document.querySelector('[data-energy]') && 'energy'), null, { timeout: 60000 });
  if ((await h.jsonValue()) !== 'dunia') return;
  await page.click('[data-act=masuk]');
  const r = await page.waitForFunction(() => (window.__arena && window.__arena.scene && window.__arena.scene.isActive() && 'arena') || (document.querySelector('[data-energy]') && 'energy') || (window.__dunia && window.__dunia.room != null && window.__dunia.scene.isActive() && window.__dunia.objs && 'room'), null, { timeout: 30000 });
  if ((await r.jsonValue()) === 'room') await page.evaluate(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'penuh')));
}
module.exports = { enterGame };
