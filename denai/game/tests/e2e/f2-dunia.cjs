// Fasa 2 Denai: Dunia, the door hub. MAIN opens a meadow with a numbered door per world; walk to a door, Masuk starts the
// adventure at that world; leaving the game comes back to Dunia; later doors stay locked until the one before is done.
// Usage: node tests/e2e/f2-dunia.cjs [--shots <dir>]
const { chromium, devices } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const shotDir = (i => (i > 0 ? process.argv[i + 1] : null))(process.argv.indexOf('--shots'));

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const errors = [];
  const watch = p => { p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); watch(p);
  const ev = (f, a) => p.evaluate(f, a);
  const dunia = () => p.waitForFunction(() => window.__dunia && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  const arena = () => p.waitForFunction(() => window.__arena && window.__arena.scene.isActive() && window.__arena.player, null, { timeout: 30000 });

  await p.goto(url); await ev(() => localStorage.clear()); await p.reload(); await p.waitForSelector('[data-act=play]', { timeout: 30000 });
  await p.click('[data-act=play]'); await dunia(); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.states.join()) === 'open,locked,locked,locked,locked', 'fresh save: door 1 open, the rest locked');
  ok(await ev(() => document.querySelectorAll('.dunia-gems i').length) === 5 && await ev(() => document.querySelectorAll('.dunia-gems i.is-done').length) === 0, 'five empty diamonds in the top bar');
  ok(/Dunia 1/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')), 'the player starts at door 1 with its prompt', await ev(() => document.querySelector('.dunia-prompt')?.textContent));
  if (shotDir) await p.screenshot({ path: `${shotDir}/dunia-1.png` });

  // a locked door does nothing
  await ev(() => window.__dunia.enter(window.__dunia.objs.z2.s)); await p.waitForTimeout(500);
  ok(await ev(() => window.__dunia.scene.isActive() && !(window.__arena && window.__arena.scene.isActive())), 'a locked door does not start the game');

  // walk right to door 2: the prompt says it is locked
  await p.keyboard.down('ArrowRight');
  for (let i = 0; i < 30 && (await ev(() => window.__dunia.player.b.center.x)) < 1110; i++) { await p.keyboard.press('ArrowUp', { delay: 220 }); await p.waitForTimeout(250); }
  await p.keyboard.up('ArrowRight'); for (let i = 0; i < 20 && (await ev(() => window.__dunia.player.b.center.x)) < 1130; i++) { await p.keyboard.press('ArrowRight', { delay: 60 }); await p.waitForTimeout(150); }
  await p.keyboard.up('ArrowRight'); await p.waitForTimeout(900);
  const px = await ev(() => window.__dunia.player.b.center.x);
  ok(px > 1110 && px < 1250, 'the player can walk and jump the step up to door 2', px);
  ok(/Siapkan/.test(await ev(() => document.querySelector('.dunia-prompt')?.textContent || '')) && !(await p.$('[data-act=masuk]')), 'door 2 prompt: locked, no Masuk button');

  // back to door 1: Masuk opens World 1's room of levels; its "Peta penuh" door starts the long map at the start
  await ev(() => window.__dunia.enter(window.__dunia.objs.z0.s));
  await p.waitForFunction(() => window.__dunia && window.__dunia.room === 0 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  ok(await ev(() => window.__dunia.lvStates.join()) === 'open,' + Array(7).fill('locked').join(), 'door 1 opens the room: level 1 open, levels 2-8 locked');
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'penuh'))); await arena();
  ok(await ev(() => window.__arena.player.b.center.x) < 300, 'Peta penuh starts the adventure at the beginning');
  ok(await ev(() => JSON.parse(localStorage.getItem('denai.dunia.v1')).last) === 0, 'the last door is remembered');

  // leave from the pause menu: back to the room, in front of Peta penuh
  await p.waitForTimeout(600); await p.keyboard.press('Escape'); await p.waitForSelector('[data-act=pause-exit], [data-act=pause-menu]', { timeout: 8000 }).catch(() => {});
  const exitSel = (await p.$('[data-act=pause-exit]')) ? '[data-act=pause-exit]' : '[data-act=pause-menu]';
  if (await p.$(exitSel)) { await p.click(exitSel); await dunia(); ok(true, 'leaving the game returns to Dunia'); }
  else ok(false, 'pause menu has an exit button');
  ok(await ev(() => window.__dunia.room) === 0 && Math.abs(await ev(() => window.__dunia.player.b.center.x) - 2960) < 120, 'back in the room, in front of Peta penuh');
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.kind === 'back')));
  await p.waitForFunction(() => window.__dunia && window.__dunia.room == null && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 });
  ok(Math.abs(await ev(() => window.__dunia.player.b.center.x) - 800) < 120, 'Keluar: back on the meadow in front of door 1');

  // progress: worlds 1-2 done, door 3 opens its room; the room's Peta penuh starts at zone 3 with earlier puzzles solved
  await ev(() => { localStorage.setItem('denai.dunia.v1', JSON.stringify({ v: 1, reached: 2, done: [0, 1], last: 1 })); window.__dunia.scene.restart({}); });
  await dunia(); await p.waitForTimeout(700);
  ok(await ev(() => window.__dunia.states.join()) === 'done,done,open,locked,locked', 'two worlds done: door 3 opens', await ev(() => window.__dunia.states.join()));
  ok(await ev(() => document.querySelectorAll('.dunia-gems i.is-done').length) === 2, 'two diamonds filled');
  if (shotDir) await p.screenshot({ path: `${shotDir}/dunia-2.png` });
  await ev(() => window.__dunia.enter(window.__dunia.objs.z2.s));
  await p.waitForFunction(() => window.__dunia && window.__dunia.room === 2 && window.__dunia.scene.isActive() && window.__dunia.player, null, { timeout: 30000 }); await p.waitForTimeout(500);
  ok(true, 'door 3 opens world 3\'s room of levels');
  await ev(() => window.__dunia.enter(window.__dunia.map.STATIONS.find(s => s.id === 'penuh'))); await arena(); await p.waitForTimeout(500);
  ok(Math.abs(await ev(() => window.__arena.player.b.center.x) - 3900) < 80, 'its Peta penuh starts at the start of world 3', await ev(() => window.__arena.player.b.center.x));
  ok(await ev(() => ['gate1', 'pool', 'bridge'].every(n => window.__arena.solved.has(n))), 'earlier puzzles count as solved');

  // the menu button goes to the title
  await ev(() => { const a = window.__arena; a.scene.stop('HUD'); a.scene.start('Dunia', {}); }); await dunia();
  await p.click('[data-act=menu]'); await p.waitForSelector('[data-act=play]', { timeout: 10000 });
  ok(!(await p.$('.dunia-bar')), 'menu: back to the title, the Dunia bar is gone');

  // phone, landscape and touch: the bar and the prompt fit
  const m = await (await b.newContext({ ...devices['iPhone 13'], viewport: { width: 844, height: 390 } })).newPage(); watch(m);
  await m.goto(url + '?touch=1'); await m.evaluate(() => localStorage.clear()); await m.reload(); await m.waitForSelector('[data-act=play]', { timeout: 30000 });
  await m.tap('[data-act=play]'); await m.waitForFunction(() => window.__dunia && window.__dunia.player, null, { timeout: 30000 }); await m.waitForTimeout(800);
  const fit = await m.evaluate(() => [...document.querySelectorAll('.dunia-bar, .dunia-prompt')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1; }));
  ok(fit, 'phone landscape: top bar and prompt are on screen');
  await m.tap('[data-act=masuk]'); await m.waitForFunction(() => window.__dunia && window.__dunia.room === 0 && window.__dunia.player && document.querySelector('[data-act=masuk]'), null, { timeout: 30000 }); await m.waitForTimeout(500);
  await m.tap('[data-act=masuk]'); await m.waitForFunction(() => window.__arena && window.__arena.scene.isActive() && window.__arena.player, null, { timeout: 30000 }).then(() => ok(true, 'phone: Masuk, then Main on level 1, starts the game'), () => ok(false, 'phone: Masuk, then Main on level 1, starts the game'));
  if (shotDir) await m.screenshot({ path: `${shotDir}/dunia-phone.png` });

  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
