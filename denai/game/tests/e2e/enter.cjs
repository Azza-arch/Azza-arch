// Fasa 2: MAIN on the Denai title opens Dunia (the door hub). Tests that want the adventure click MAIN, then the first door.
// On other maps (?peta=grove) MAIN still starts the Arena directly; both are handled.
async function enterGame(page) {
  await page.click('[data-act=play]');
  const h = await page.waitForFunction(() => (window.__arena && window.__arena.scene && window.__arena.scene.isActive() && 'arena') || (document.querySelector('[data-act=masuk]') && 'dunia') || (document.querySelector('[data-energy]') && 'energy'), null, { timeout: 60000 });
  if ((await h.jsonValue()) === 'dunia') await page.click('[data-act=masuk]');
}
module.exports = { enterGame };
