// Render the solo trailer's word cards (cards.html) to transparent PNG frames: <out>/<card>/00000.png …
// Usage: node trailer/solo/render.cjs <out> [card=…] ; the question card: node render.cjs <out> q "<question>"
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { start } = require('../../tests/e2e/server.cjs');
(async () => {
  const out = process.argv[2], only = process.argv[3], q = process.argv[4];
  const srv = await start(8766), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  const cards = only ? [only] : ['hook', 'kssm', 'lompat', 'tembak', 'lonjak', 'libas', 'pecut', 'jawab', 'dunia', 'bos', 'akhir'];
  for (const c of cards) {
    await p.goto(`http://127.0.0.1:8766/trailer/solo/cards.html?card=${c}${q ? '&q=' + encodeURIComponent(q) : ''}`); await p.evaluate(() => document.fonts.ready);
    const n = await p.evaluate(() => window.CARD_N), dir = path.join(out, c); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let f = 0; f < n; f++) { await p.evaluate(f => window.draw(f), f); await p.screenshot({ path: path.join(dir, String(f).padStart(5, '0') + '.png'), omitBackground: true }); }
    console.log(c, n);
  }
  await b.close(); (srv.close ? srv.close() : srv.srv && srv.srv.close()); process.exit(0);
})();
