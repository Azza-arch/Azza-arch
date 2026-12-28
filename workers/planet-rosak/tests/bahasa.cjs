// Bahasa: bilik campur (tuan Melayu, tetamu Inggeris), tukar bahasa, bahasa mula ikut kawasan, dan laman hadapan Inggeris.
// Persediaan sama seperti pendek.cjs; jalankan bina.mjs dan bina-en.mjs dahulu. Guna: node tests/bahasa.cjs [folder tangkapan skrin]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), dir = process.argv[2], U = process.env.LAMAN || 'http://127.0.0.1:8090/ujian/index.html', AKAR = path.resolve(__dirname, '../../..');
let gagal = 0; const ok = (n, v, x = '') => { if (!v) gagal++; console.log((v ? 'ok    ' : 'GAGAL ') + n, v ? '' : JSON.stringify(x)); }, T = (m) => new Promise((r) => setTimeout(r, m));
(async () => {
  const b = await chromium.launch(), ralat = [], tel = async (n, o = {}) => { const c = await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', ...o }), p = await c.newPage(); p.on('pageerror', (e) => ralat.push(n + ': ' + e.message)); return p; };
  const sedia = (p) => p.waitForFunction(() => window.__lb && __lb.S && __lb.S.on), tiada = (p) => p.evaluate(() => [...PR_T.tiada]), gambar = (p, n) => dir && p.screenshot({ path: `${dir}/${n}.png` });
  const melayu = (p) => p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.offsetParent && e.childNodes.length && [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim()) && !e.matches('script, style')).map((e) => e.textContent.trim()).filter((t) => t !== 'Bahasa Melayu' && /\b(dan|untuk|yang|kawan|bintang|bilik|tekan|orang|lombong|semua|naik|kunci)\b/i.test(t)));
  await Promise.all([ramai(), solo(), kawasan()]);
  async function ramai() {
    const [A, B] = await Promise.all(['tuan', 'tetamu'].map((n) => tel(n))); await A.goto(`${U}?ramai&lang=ms`); await A.getByRole('button', { name: 'Cipta bilik' }).click(); await A.waitForSelector('#s-bilik .kod'); const kod = await A.textContent('#s-bilik .kod');
    await B.goto(`${U}?bilik=${kod}`); await B.getByText('Menunggu tuan bilik').waitFor(); await B.getByRole('button', { name: 'English' }).click(); await B.getByText('Waiting for the host to start').waitFor(); ok('tetamu tukar bahasa di dalam bilik dan masuk semula', true); await gambar(B, 'b1-tetamu-tunggu');
    await A.getByText('2 orang dah ada').waitFor(); await A.getByRole('button', { name: 'Mula', exact: true }).click(); await B.waitForFunction(() => PR_RAMAI.main); await T(600); await gambar(B, 'b2-kad'); for (const p of [A, B]) await p.evaluate(() => __lb.kadDiam()); await T(300);
    await A.evaluate(() => { const c = __lb.core('C'), p = __lb.S.players[0]; for (const k of __lb.S.kunci) k.ada = true; Object.assign(p, { x: c.x, y: c.y, vx: 0, vy: 0 }); p.carry = c; __lb.grabCore(c); });
    const lava = (p) => p.waitForFunction(() => /^(Lava naik! Lari!|Lava rising! Run!)$/.test(document.querySelector('#say').textContent), null, { timeout: 8000 }).then(() => p.textContent('#say')); const s = await Promise.all([lava(A), lava(B)]); ok('amaran yang sama, bahasa masing-masing', s.join() === 'Lava naik! Lari!,Lava rising! Run!', s); await gambar(B, 'b3-lava');
    await A.evaluate(() => { __lb.S.crack = __lb.S.maxRetak - 1; __lb.S.lava = __lb.S.players[0].y - 1; }); await A.getByText('Lombong runtuh').waitFor(); await B.getByText('The mine collapsed').waitFor(); await T(400); await gambar(B, 'b4-runtuh'); ok('tetamu Inggeris: tiada ayat Melayu', !(await tiada(B)).length && !(await melayu(B)).length, [await tiada(B), await melayu(B)]);
  }
  async function solo() {
    const p = await tel('solo'); await p.goto(`${U}?lang=en`); await sedia(p); await p.evaluate(() => { __lb.lawatan = false; __lb.kadDiam(); __lb.turun(); }); await T(500);
    // Ayat tugas untuk setiap watak di banyak tempat, dan peta
    for (let i = 0; i < 4; i++) for (const [x, y] of [[30, 15], [40, 40], [64, 50], [90, 32], [17, 13]]) { await p.evaluate(([i, x, y]) => { const S = __lb.S; for (const q of S.players) q.lost = false; S.lawat = null; if (S.cur !== i) __lb.swap(i); __lb.pindah(S.players[i], x, y); }, [i, x, y]); await T(120); }
    await p.evaluate(() => { __lb.S.lawat = null; document.querySelector('#bPeta').click(); }); await T(500); await gambar(p, 'b5-peta'); await p.evaluate(() => document.querySelector('#peta').click());
    await p.click('#menu'); await T(400); await gambar(p, 'b6-menu'); const k = await p.evaluate(() => [...document.querySelectorAll('#s-pause button')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.height >= 44]; })); ok('menu 667x375: semua butang muat', k.length === 6 && k.every((x) => x[1]), k);
    ok('solo Inggeris: tiada ayat Melayu', !(await tiada(p)).length && !(await melayu(p)).length, [await tiada(p), await melayu(p)]);
    await p.getByRole('button', { name: 'Bahasa Melayu' }).click(); await sedia(p); ok('tukar balik ke Melayu dan diingati', await p.evaluate(() => PR_T.kini === 'ms' && document.querySelector('#cont').textContent === 'Sambung' && document.documentElement.lang === 'ms' && localStorage.getItem('planet-rosak-bahasa') === 'ms')); await p.goto(U); await sedia(p); ok('tanpa ?lang: pilihan lama', await p.evaluate(() => PR_T.kini === 'ms'));
  }
  async function kawasan() {   // laman sebenar dari fail tempatan; tiada satu permintaan pun keluar
    const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
    for (const [n, timezoneId, locale, jangka] of [['Malaysia, telefon Inggeris', 'Asia/Kuala_Lumpur', 'en-US', 'ms'], ['Filipina', 'Asia/Manila', 'en-US', 'en'], ['London, telefon Melayu', 'Europe/London', 'ms-MY', 'ms'], ['Amerika', 'America/New_York', 'en-US', 'en']]) {
      const p = await tel(n, { timezoneId, locale, serviceWorkers: 'block' }); await p.route('**/*', (r) => { const u = new URL(r.request().url()); let f = path.join(AKAR, u.pathname); if (f.endsWith('/')) f += 'index.html'; if (u.hostname !== 'haziqbuilds.com' || !fs.existsSync(f)) return r.abort(); r.fulfill({ contentType: JENIS[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
      await p.goto('https://haziqbuilds.com/denai/lombong/'); const v = await p.evaluate(() => PR_T.kini); ok(`bahasa mula: ${n}`, v === jangka, v);
      if (n !== 'Malaysia, telefon Inggeris') continue; await p.goto('https://haziqbuilds.com/denai/'); await p.getByRole('link', { name: 'English' }).click(); await p.getByRole('heading', { name: 'Save the planet with friends' }).waitFor(); await p.getByRole('link', { name: 'Play solo' }).click(); await sedia(p); ok('laman Inggeris membuka permainan Inggeris', await p.evaluate(() => PR_T.kini === 'en'));
    }
  }
  ok('tiada ralat halaman', !ralat.length, ralat.slice(0, 4)); await b.close(); console.log(gagal ? `GAGAL ${gagal}` : 'LULUS'); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.log('RANAP', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
