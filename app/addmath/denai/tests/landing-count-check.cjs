// Public pages show NO player count (owner decision, Dec 2026): the PlayFab 'denai_players' entry count measures
// anonymous device identities, not people, so Home, Play and Tentang show content facts only.
// Checks, for /denai/, /denai/main/ and /denai/tentang/ (new and returning visitor):
//   no request to PlayFab, no "pemain" count text, no #players-live element, and content counts are present.
// Usage: node tests/landing-count-check.cjs   (python3 -m http.server 8790 at the repo root)
const { chromium } = require('playwright');
const HOST = 'http://localhost:8790';
const results = [];
const check = (name, ok, detail = '') => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
const RETURNING = { 'denai-profile-v1': { schemaVersion: 1, levels: { 'w1-l1': { completions: 1 } } }, 'denai-lb-device': 'test-device' };

(async () => {
  const browser = await chromium.launch();
  for (const [who, saves] of [['new', null], ['returning', RETURNING]]) {
    const ctx = await browser.newContext();
    const playfab = [];
    await ctx.route(/playfabapi\.com/, (r) => { playfab.push(r.request().url()); return r.abort(); });
    if (saves) await ctx.addInitScript(([s]) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, [saves]);
    const p = await ctx.newPage();
    for (const path of ['/denai/', '/denai/main/', '/denai/tentang/']) {
      await p.goto(HOST + path); await p.waitForTimeout(2500);
      const t = await p.evaluate(() => ({ text: document.body.innerText, live: !!document.getElementById('players-live') }));
      check(`${who} ${path}: no player count shown`, !t.live && !/(\d{2,}[\d,.]*|\d+[.,]\d+)\s+(pemain|players)\b|pemain (telah|sedang) (mencuba|bermain)/i.test(t.text), t.live ? '#players-live present' : '');
      check(`${who} ${path}: content counts present`, /10\s*level/.test(t.text) && /3\s*dunia/.test(t.text));
    }
    check(`${who}: no PlayFab request from the public pages`, playfab.length === 0, playfab.slice(0, 2).join(' '));
    await ctx.close();
  }
  await browser.close();
  const fail = results.filter((x) => !x).length;
  console.log(`landing-count-check: ${results.length - fail} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
