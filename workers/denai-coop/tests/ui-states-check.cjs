// DENAI Co-op UI states in real Chromium sessions: invalid room code, idle / waiting / connected chips (icon + words),
// network loss → "Menyambung semula…" → reconnected on the same seat, and landscape-phone touch targets.
// Needs: the site on http://127.0.0.1:8080 (python3 -m http.server 8080 --bind 127.0.0.1 at the repo root) and
//   npx wrangler dev --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8080
// Usage: node tests/ui-states-check.cjs <outdir>
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const OUT = process.argv[2] || require('os').tmpdir(), BASE = 'http://127.0.0.1:8080/denai/coop/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chip = (p) => p.evaluate(() => ({ cls: document.getElementById('net').className, text: document.getElementById('net-text').textContent, icon: !!document.querySelector('#net-ico svg'), raw: document.getElementById('status').textContent, banner: getComputedStyle(document.getElementById('net-banner')).display !== 'none' ? document.getElementById('net-banner').textContent : '' }));
const res = []; const check = (n, ok, d = '') => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  ' + d : ''}`); };
(async () => {
  const b = await chromium.launch();
  // 1 invalid code
  { const c = await b.newContext(); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(BASE); await p.fill('#room', 'ZZZZZZ'); await p.click('#join'); await sleep(3000);
    const s = await chip(p); check('invalid room code: chip "Bilik tiada" with icon, banner explains, link to lobby', /bad/.test(s.cls) && s.text === 'Bilik tiada' && s.icon && /tidak ditemui/.test(s.banner), JSON.stringify(s));
    check('invalid room code: no page errors', !errs.length, errs.join('|'));
    await p.screenshot({ path: `${OUT}/coop-invalid.png` }); await c.close(); }
  // 2 create + join on phones (portrait P1, landscape P2)
  const c1 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p1 = await c1.newPage();
  const c2 = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }), p2 = await c2.newPage();
  await p1.goto(BASE); check('lobby idle chip shows icon + "Belum masuk"', (await chip(p1)).text === 'Belum masuk' && (await chip(p1)).icon);
  await p1.click('#create'); await p1.waitForFunction(() => /^[A-Z0-9]{6}$/.test(document.getElementById('w-code').textContent), null, { timeout: 15000 });
  const code = await p1.textContent('#w-code'); await sleep(500);
  check('waiting: P1 chip + "P2 · belum masuk"', (await p1.textContent('#w-me')) === 'P1 · anda' && (await p1.textContent('#w-p2')) === 'P2 · belum masuk');
  await p1.screenshot({ path: `${OUT}/coop-waiting-390.png` });
  await p2.goto(`${BASE}?room=${code}`); await sleep(3500);
  const s1 = await chip(p1), s2 = await chip(p2);
  check('both connected: chip "Bersambung" (ok) on both, raw #status = connected', /ok/.test(s1.cls) && /ok/.test(s2.cls) && s1.text === 'Bersambung' && s2.raw === 'connected', JSON.stringify([s1, s2]));
  check('seat badges: P1 / P2 with words', (await p1.textContent('#me')).includes('P1') && (await p2.textContent('#me')).includes('P2'));
  const touch = await p2.evaluate(() => [...document.querySelectorAll('#touch .tb')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [b.textContent, Math.round(r.width), Math.round(r.height), r.right <= innerWidth && r.bottom <= innerHeight]; }));
  check('landscape phone touch controls: ≥44 px and on screen', touch.length >= 3 && touch.every(([, w, h, on]) => w >= 44 && h >= 44 && on), JSON.stringify(touch));
  await p1.screenshot({ path: `${OUT}/coop-hub-390.png` }); await p2.screenshot({ path: `${OUT}/coop-hub-844.png` });
  // 3 disconnect → reconnecting → reconnected
  await c2.setOffline(true); // network loss: the client notices (heartbeat / close) and starts retrying
  const seen = await p2.waitForFunction(() => { const t = document.getElementById('net-text').textContent; return /Menyambung/.test(t) && { t, cls: document.getElementById('net').className, icon: !!document.querySelector('#net-ico svg') }; }, null, { timeout: 12000, polling: 50 }).then((h) => h.jsonValue(), () => null);
  check('drop: chip "Menyambung semula…" (wait icon), not colour alone', !!seen && seen.t === 'Menyambung semula…' && /wait/.test(seen.cls) && seen.icon, JSON.stringify(seen));
  await p2.screenshot({ path: `${OUT}/coop-reconnecting-844.png` });
  await c2.setOffline(false);
  const back = await p2.waitForFunction(() => document.getElementById('net-text').textContent === 'Bersambung', null, { timeout: 20000 }).then(() => true, () => false);
  check('reconnect: same seat, chip back to "Bersambung"', back && (await p2.textContent('#me')).includes('P2'));
  await b.close();
  console.log(`ui-states-check: ${res.filter(Boolean).length} PASS, ${res.filter((x) => !x).length} FAIL`); process.exitCode = res.every(Boolean) ? 0 : 1;
})();
