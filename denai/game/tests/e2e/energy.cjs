// Energy (learn/energy.js): play time empties the bar, the game pauses with the "Tenaga habis" dialog, MAIN is blocked
// below one unit, and correct practice answers give energy back without being overwritten by the running game.
// Usage: node tests/e2e/energy.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const KEY = 'denai.energy.v1', put = u => `localStorage.setItem('${KEY}', JSON.stringify({ units: ${u}, at: Date.now(), correct: 0 }))`;

(async () => {
  const { srv, url } = await start(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.evaluate(`localStorage.clear(); ${put(3.4)}`); await p.reload(); await p.waitForSelector('[data-act=play]');
  ok(/^3\/5± 3\d min main · \+1 dalam 3\d min(Tenaga pulih sendiri\. Setiap 5 jawapan betul = \+1\.)?$/.test(await p.textContent('[data-act=energy]')), 'title shows units, minutes of play and the next +1', await p.textContent('[data-act=energy]'));
  await enterGame(p); await p.waitForFunction(() => window.__arena && window.__arena.missions, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  const lv = await p.evaluate(() => window.__arena.registry.get('energy'));
  ok(lv > 3.3 && lv < 3.41, 'the HUD gets the energy level', lv);
  ok(!(await p.evaluate(() => window.__arena.scene.get('HUD').enTxt.visible)), 'HUD: no energy chip while there is plenty');
  await p.evaluate(put(0.5)); await p.waitForFunction(() => window.__arena.scene.get('HUD').enTxt.visible, null, { timeout: 5000 }).catch(() => {});
  ok(/^[45] min$/.test(await p.evaluate(() => window.__arena.scene.get('HUD').enTxt.text)), 'HUD: a minutes chip in the last 10 minutes', await p.evaluate(() => window.__arena.scene.get('HUD').enTxt.text));
  await p.keyboard.press('Escape'); await p.waitForSelector('[data-act=pause-energy]');
  ok(/Lebih kurang [45] min main lagi · tenaga 0\/5/.test(await p.textContent('[data-act=pause-energy]')), 'pause menu says how much play is left', await p.textContent('[data-act=pause-energy]'));
  await p.click('[data-act=pause-resume]'); await p.waitForTimeout(400);
  await p.evaluate(() => localStorage.setItem('denai.energy.v1', JSON.stringify({ units: 0.001, at: Date.now(), correct: 2 }))); await p.waitForSelector('[data-energy]', { timeout: 15000 });
  ok(/2\/5 soalan betul/.test(await p.textContent('[data-energy]')), 'the break dialog shows progress towards the next +1 from practice');
  ok(await p.evaluate(() => window.__arena.paused), 'empty bar: the game pauses with the dialog');
  ok(!(await p.isVisible('[data-act=energy-play]')) && await p.isVisible('[data-act=energy-practice]') && await p.isVisible('[data-act=energy-menu]'), 'no Main button until a unit is back; practice and menu are there');
  await p.evaluate(async () => { const m = await import('./src/learn/energy.js'); for (let i = 0; i < 5; i++) m.earnCorrect(); });
  await p.click('[data-act=energy-menu]'); await p.waitForSelector('.dunia-bar [data-act=menu]'); await p.click('.dunia-bar [data-act=menu]'); await p.waitForSelector('[data-act=play]');   // Fasa 2: the game's home is Dunia, its menu button goes to the title
  ok(/^1\/5/.test(await p.textContent('[data-act=energy]')), '5 correct answers give one unit, and leaving the game keeps it', await p.textContent('[data-act=energy]'));
  await p.evaluate(put(0.5)); await enterGame(p); await p.waitForTimeout(400);
  ok(!!(await p.$('[data-energy]')) && !(await p.evaluate(() => !!(window.__arena && window.__arena.scene.isActive()))), 'MAIN with less than one unit opens the dialog instead of the game');
  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await b.close(); srv.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
