// P2b browser test: seven T1 skills, rotation, and the support triggers in the real dialogs.
// The S1 switch is re-armed between questions (test-only) so the gate asks again; answers come from the content files.
// Usage: node tests/e2e/p2b-support.cjs
const { enterGame } = require('./enter.cjs');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const fs = require('fs'), path = require('path');
const CONTENT = path.join(__dirname, '../../content'), ITEMS = new Map();
fs.readdirSync(CONTENT).filter(f => f.endsWith('.json')).forEach(f => { const d = JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')); (d.items || []).forEach(it => ITEMS.set(it.id, it)); });

let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };

(async () => {
  // Fasa A: the generated items too (src/learn/gen.js), computed here from the module, never read from the page
  { const gen = await import(require('url').pathToFileURL(path.join(__dirname, '../../src/learn/gen.js')).href); Object.keys(gen.TEMPLATES).forEach(s => gen.generate(s).forEach(it => ITEMS.set(it.id, it))); }
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 812, height: 375 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const ev = (fn, arg) => page.evaluate(fn, arg);
  await page.goto(url); await ev(() => localStorage.clear()); await page.reload();
  await enterGame(page); await page.waitForFunction(() => window.__arena && window.__arena.player, null, { timeout: 30000 }); await page.waitForTimeout(600);
  ok(await ev(() => window.DENAI.skills().length === 15 && window.DENAI.skills().every(s => s.items > 40)), '15 skills loaded (7 T1 + 5 T2 + 3 T3), handwritten and generated items', JSON.stringify(await ev(() => window.DENAI.skills().map(s => s.skill))));

  // ask(decide): decide(item) -> true to answer right, false to answer wrong (all tries) -> { skill, band, worked, label, id }
  const ask = async decide => {
    await ev(() => { const s = window.__arena.switch1; s.lit = false; s.hit(1, 1, 'blast'); });   // test-only: re-arm the S1 switch
    let worked = null;
    await page.waitForSelector('[data-worked], .dialog--q', { timeout: 10000 });
    if (await page.$('[data-worked]')) { worked = await ev(() => document.querySelector('[data-worked] #worked-title').textContent); await page.click('[data-act=worked-ok]'); await page.waitForSelector('.dialog--q', { timeout: 5000 }); }
    const id = await page.getAttribute('.dialog--q', 'data-qid'), it = ITEMS.get(id), label = await ev(() => document.getElementById('dlg-count').textContent);
    if (decide(it)) await page.click(`.dialog--q .answer[data-v="${String(it.answer)}"]`);
    else for (const v of (it.type === 'truefalse' ? [true, false] : it.options).map(String).filter(v => v !== String(it.answer))) {
      if (await page.$('.dialog--q [data-act=next]')) break;
      const el = await page.$(`.dialog--q .answer[data-v="${v}"]:not([aria-disabled="true"])`); if (el) await el.click();
    }
    await page.waitForSelector('.dialog--q [data-act=next]', { timeout: 8000 }); await page.click('.dialog--q [data-act=next]');
    await page.waitForFunction(() => !document.querySelector('.dialog--q'));
    return { skill: it.skill, band: it.band, worked, label, id };
  };
  const right = () => true, missLin = it => it.skill !== 'ALG.LIN.EQ1';

  const order = []; for (let i = 0; i < 5; i++) order.push((await ask(right)).skill);
  ok(order.join() === 'NUM.RAT.OP,NUM.HCF.LCM,RAT.RATIO,ALG.EXPR,ALG.LIN.EQ1', 'rotation: one question from each skill in curriculum order', order.join(','));

  // ALG.LIN.EQ1 has the proposed prerequisite ALG.EXPR. Answer everything right except ALG.LIN.EQ1.
  let q; for (let i = 0; i < 8; i++) { q = await ask(missLin); if (q.skill === 'ALG.LIN.EQ1') break; }
  ok(q.skill === 'ALG.LIN.EQ1' && !q.worked, 'miss 1 on ALG.LIN.EQ1');
  const m2 = await ask(missLin);
  ok(m2.skill === 'ALG.LIN.EQ1' && !m2.worked, 'after 1 miss: stays on the skill, no worked example yet', `${m2.skill} worked=${m2.worked}`);
  const m3 = await ask(missLin);
  ok(m3.skill === 'ALG.LIN.EQ1' && m3.worked === 'Persamaan dan ketaksamaan linear', 'after 2 misses: worked example shown before the next question', `${m3.skill} worked=${m3.worked}`);
  const m4 = await ask(right);
  ok(m4.skill === 'ALG.EXPR' && /Asas dahulu: Ungkapan algebra/.test(m4.label), 'after 3 misses: one prerequisite question (ALG.EXPR), labelled', `${m4.skill} "${m4.label}"`);
  let m5; for (let i = 0; i < 30; i++) { m5 = await ask(right); if (m5.skill === 'ALG.LIN.EQ1') break; }
  ok(m5.skill === 'ALG.LIN.EQ1' && m5.band === 1 && !m5.worked && !/Asas/.test(m5.label), 'back on the skill later: band 1, no repeat of worked example or prerequisite', `${m5.skill} band ${m5.band} worked=${m5.worked} label="${m5.label}"`);
  if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'p2b-after.png') }).catch(() => null);   // only when asked; never into the project root

  const prof = await ev(() => JSON.parse(localStorage.getItem('denai-unified-v1')).mastery);
  const sk = Object.keys(prof).sort();
  ok(sk.length === 7, 'answers recorded under each skill in the unified save', sk.join(','));
  const lin = prof['ALG.LIN.EQ1'].evidence.filter(a => a.attemptNo === 1);
  ok(lin.filter(a => !a.ok).length >= 3, 'the misses are recorded as live first attempts (not first-try)', lin.map(a => a.ok ? 1 : 0).join(''));
  ok(errors.length === 0, 'no console errors', errors.slice(0, 3).join(' | '));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
