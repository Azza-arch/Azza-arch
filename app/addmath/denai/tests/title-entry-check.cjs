// DENAI title screen (/denai/) and the way into the game, checked in a real browser.
// Runs on denai.test (not localhost) so the game's real unlock rules apply (no local preview).
//   A new player: MAIN → Level 1-1 starts at once (the game menu is skipped), URL cleaned, no errors
//   B returning player (save made by A): SAMBUNG → the same run continues
//   C returning World 2 player (saves seeded through the stores' own formats): SAMBUNG → 2-2 page
//   D every level finished: MAIN → World Map
//   E PETA DUNIA → World Map, locked levels carry the pixel lock icon
//   F MAIN BERDUA → co-op lobby
//   G every link on /denai/ and /denai/tentang/ answers 200
//   H 7 viewports: no overflow, every control ≥ 44 px, inside the screen, nothing on top of the buttons
//   I game menu: no community card, trophy button shows the pixel icon; no emoji on the checked screens
// Usage: node tests/title-entry-check.cjs   (python3 -m http.server 8790 at the repo root)
const { chromium } = require('playwright');
const HOST = 'http://denai.test:8790';
const TITLE = `${HOST}/denai/`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}]/u;
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
const W1_DONE = { 'denai-profile-v1': { schemaVersion: 1, levels: { 'w1-l1': { completions: 1 } } }, 'denai-campaign-v1': { schemaVersion: 1, levels: { 'w1-l2': { completions: 1 } } }, 'denai-l3-campaign-v1': { schemaVersion: 1, completions: 1 } };
const done = (ids) => ({ schemaVersion: 1, levels: Object.fromEntries(ids.map((id) => [id, { completions: 1 }])) });

// Same test hook as the other game checks: keep a handle on the Phaser game; PlayFab is never contacted.
const HOOK = () => { let P; Object.defineProperty(window, 'Phaser', { configurable: true, get: () => P, set: (v) => { P = v; const G = v.Game; v.Game = class extends G { constructor(c) { super(c); window.__game = this; } }; } }); };
async function context(browser, opts = {}, saves = null) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...opts });
  await ctx.addInitScript(HOOK); await ctx.route(/playfabapi\.com/, (r) => r.abort());
  if (saves) await ctx.addInitScript(([s]) => { if (!sessionStorage.getItem('seeded')) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); sessionStorage.setItem('seeded', '1'); } }, [saves]);
  return ctx;
}
function watch(page) { const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED|WebSocket|playfabapi/.test(m.text())) errs.push(m.text()); }); return errs; }
const title = (p) => p.evaluate(() => ({ label: document.getElementById('play').textContent, sub: document.getElementById('play-sub').textContent, href: document.getElementById('play').getAttribute('href'), tally: document.getElementById('tally').textContent }));
const inLevel11 = (p) => p.waitForFunction(() => { const s = window.__game?.scene?.getScene('Lorong'); return s?.player && document.getElementById('welcome').hidden && !document.getElementById('pause').disabled; }, null, { timeout: 30000 }).then(() => true, () => false);
const mapOpen = (p) => p.waitForFunction(() => { const m = document.getElementById('world-map-page'); return m && !m.hidden; }, null, { timeout: 30000 }).then(() => true, () => false);

(async () => {
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP denai.test 127.0.0.1'] });

  // A + B: new player, then the same browser comes back
  {
    const ctx = await context(browser); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(TITLE); await sleep(600);
    const t = await title(p);
    check('A new player: MAIN, Level 1-1, plain counts', t.label === 'MAIN' && t.sub === 'Level 1-1 · Jejak Taman Fungsi' && t.href.endsWith('main.html?mula=1') && t.tally.startsWith('3 dunia · 10 level'), JSON.stringify(t));
    await p.click('#play');
    const started = await inLevel11(p);
    const after = await p.evaluate(() => ({ search: location.search, entryClass: document.documentElement.classList.contains('auto-entry'), mode: window.__game.scene.getScene('Lorong').mode }));
    check('A MAIN starts Level 1-1 straight away (menu skipped, URL cleaned)', started && after.search === '' && !after.entryClass, JSON.stringify(after));
    await sleep(2500);
    const saved = await p.evaluate(() => !!localStorage.getItem('denai-save-v14'));
    check('A the run is saved by the game', saved);
    check('A no errors', errs.length === 0, errs.join(' | '));
    await p.goto(TITLE); await sleep(600);
    const t2 = await title(p);
    check('B returning player: SAMBUNG Level 1-1', t2.label === 'SAMBUNG' && t2.sub === 'Level 1-1 · Jejak Taman Fungsi', JSON.stringify(t2));
    const before = await p.evaluate(() => JSON.parse(localStorage.getItem('denai-save-v14')));
    await p.click('#play');
    const cont = await inLevel11(p);
    const run = await p.evaluate(() => JSON.parse(localStorage.getItem('denai-save-v14')));
    check('B SAMBUNG continues the same saved run', cont && run && before && run.checkpointId === before.checkpointId, `${before?.checkpointId} → ${run?.checkpointId}`);
    check('B no errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // C: World 1 done, 2-1 done → SAMBUNG opens the 2-2 page
  {
    const ctx = await context(browser, {}, { ...W1_DONE, 'denai-w2-campaign-v1': done(['w2-l1']) }); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(TITLE); await sleep(600);
    const t = await title(p);
    check('C returning World 2 player: SAMBUNG Level 2-2, progress count', t.label === 'SAMBUNG' && t.sub === 'Level 2-2 · Lembah Puncak' && t.href.endsWith('/w2-l2.html') && t.tally.startsWith('4/10 level selesai'), JSON.stringify(t));
    await p.click('#play');
    const ok = await p.waitForFunction(() => location.pathname.endsWith('/w2-l2.html') && window.__w2?.scene, null, { timeout: 30000 }).then(() => true, () => false);
    check('C SAMBUNG opens Level 2-2 and it runs', ok);
    check('C no errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // D: everything finished → MAIN opens the World Map
  {
    const ctx = await context(browser, {}, { ...W1_DONE, 'denai-w2-campaign-v1': done(['w2-l1', 'w2-l2', 'w2-l3']), 'denai-w3-campaign-v1': done(['w3-l1', 'w3-l2', 'w3-l3', 'w3-l4']) }); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(TITLE); await sleep(600);
    const t = await title(p);
    check('D all levels done: map target, 10/10', t.sub.startsWith('Dunia 1–3 selesai') && t.href.endsWith('main.html?peta=1') && t.tally.startsWith('10/10'), JSON.stringify(t));
    await p.click('#play');
    check('D MAIN opens the World Map', await mapOpen(p));
    check('D no errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // E: PETA DUNIA (new player) + lock icon; I: game menu without the community card
  {
    const ctx = await context(browser); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(TITLE); await sleep(400); await p.click('#map');
    const open = await mapOpen(p);
    const lock = await p.evaluate(() => { const c = document.querySelector('.wm-chip.st-locked'); return c ? getComputedStyle(c, '::before').backgroundImage : ''; });
    check('E PETA DUNIA opens the World Map; locked levels show the pixel lock', open && /lock\.svg/.test(lock), lock.slice(0, 80));
    await p.click('#wm-back'); await sleep(800);
    const menu = await p.evaluate(() => { const img = document.querySelector('#lb-btn img'); const r = img?.getBoundingClientRect(); return { card: !!document.getElementById('community'), trophy: !!img && img.complete && img.naturalWidth > 0 && r.width >= 20, ribbon: document.querySelector('#welcome .ribbon')?.textContent, text: document.getElementById('welcome').innerText }; });
    check('I game menu: no community card, pixel trophy, new ribbon', !menu.card && menu.trophy && menu.ribbon === 'Pengembaraan Add Math', JSON.stringify({ card: menu.card, trophy: menu.trophy, ribbon: menu.ribbon }));
    check('I no emoji on the game menu', !EMOJI.test(menu.text));
    check('E no errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // F: MAIN BERDUA
  {
    const ctx = await context(browser); const p = await ctx.newPage();
    await p.goto(TITLE); await sleep(400); await p.click('#coop');
    const ok = await p.waitForFunction(() => location.pathname === '/denai/coop/' && [...document.querySelectorAll('button')].some((b) => /Cipta bilik/.test(b.textContent)), null, { timeout: 20000 }).then(() => true, () => false);
    check('F MAIN BERDUA opens the co-op lobby (Cipta bilik)', ok);
    for (const lv of ['l12', 'l22']) {
      await p.goto(`${HOST}/denai/coop/${lv}/`); await sleep(1500);
      const hud = await p.evaluate(() => ({ text: document.getElementById('hud').innerText, icons: [...document.querySelectorAll('#hud .chip-ico')].map((i) => i.complete && i.naturalWidth > 0) }));
      check(`I co-op ${lv} HUD: pixel icons, no emoji`, hud.icons.length && hud.icons.every(Boolean) && !EMOJI.test(hud.text), JSON.stringify(hud.icons));
    }
    await ctx.close();
  }

  // G: links
  {
    const ctx = await context(browser); const p = await ctx.newPage();
    const hrefs = new Set();
    for (const u of [TITLE, `${HOST}/denai/tentang/`]) { await p.goto(u); for (const h of await p.$$eval('a[href]', (as) => as.map((a) => a.href))) hrefs.add(h.split('#')[0]); }
    const bad = [];
    for (const h of hrefs) { if (!h.startsWith(HOST)) continue; const r = await p.request.get(h.replace(HOST, 'http://127.0.0.1:8790')); if (r.status() !== 200) bad.push(`${h} ${r.status()}`); }
    check(`G every link on /denai/ and /denai/tentang/ answers 200 (${hrefs.size} links)`, bad.length === 0, bad.join(', '));
    await p.goto(`${HOST}/denai/tentang/`);
    const t = await p.evaluate(() => document.body.innerText);
    check('G tentang: current counts (10 level, 3 dunia), no "3 level misi"', /10\s*level/i.test(t) && !/level misi/.test(t));
    await ctx.close();
  }

  // H: viewports
  const VP = { 'phone 360×640': { width: 360, height: 640, touch: 1 }, 'phone 390×844': { width: 390, height: 844, touch: 1 }, 'phone landscape 844×390': { width: 844, height: 390, touch: 1 }, 'small landscape 640×360': { width: 640, height: 360, touch: 1 }, 'tablet 768×1024': { width: 768, height: 1024, touch: 1 }, 'desktop 1366×768': { width: 1366, height: 768 }, 'desktop 1920×1080': { width: 1920, height: 1080 } };
  for (const [name, v] of Object.entries(VP)) {
    const ctx = await context(browser, { viewport: { width: v.width, height: v.height }, isMobile: !!v.touch, hasTouch: !!v.touch }); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(TITLE); await sleep(700);
    const m = await p.evaluate(() => {
      const box = (e) => e.getBoundingClientRect();
      const ctrls = [...document.querySelectorAll('a')].map((a) => ({ t: a.textContent.trim(), r: box(a) }));
      const btns = ['play', 'coop', 'map'].map((id) => box(document.getElementById(id)));
      const hit = btns.every((r) => { const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return el && el.closest('.btn'); });
      const hero = box(document.querySelector('.chillboy')), heroShown = hero.width > 0;
      const overlap = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
      return { ovX: document.documentElement.scrollWidth - innerWidth, ovY: document.documentElement.scrollHeight - innerHeight,
        small: ctrls.filter((c) => c.r.width < 44 || c.r.height < 44).map((c) => c.t),
        outside: ctrls.filter((c) => c.r.x < 0 || c.r.right > innerWidth + 0.5 || c.r.y < 0 || c.r.bottom > innerHeight + 0.5).map((c) => c.t),
        hit, heroShown, heroOnButtons: heroShown && btns.some((r) => overlap(r, hero)),
        links: [...document.querySelectorAll('.links a')].some((a) => btns.some((r) => overlap(r, box(a)))), text: document.body.innerText };
    });
    check(`H ${name}: one screen, controls ≥44 px and on screen, buttons uncovered, Chill Boy shown`, m.ovX <= 0 && m.ovY <= 0 && !m.small.length && !m.outside.length && m.hit && m.heroShown && !m.heroOnButtons && !m.links && !EMOJI.test(m.text) && !errs.length,
      JSON.stringify({ ovX: m.ovX, ovY: m.ovY, small: m.small, outside: m.outside, hit: m.hit, hero: m.heroShown, heroOn: m.heroOnButtons, errs }));
    if (v.touch && name.includes('390×844')) {
      await p.tap('#play');
      const ok = await p.waitForFunction(() => window.__game?.scene?.getScene('Lorong')?.player && document.getElementById('welcome').hidden, null, { timeout: 30000 }).then(() => true, () => false);
      check('H touch: tapping MAIN on a phone starts Level 1-1', ok);
    }
    await ctx.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\ntitle-entry-check: ${results.length - failed} PASS, ${failed} FAIL`);
  process.exit(failed ? 1 : 0);
})();
