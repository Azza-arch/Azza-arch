// Mod seorang: laluan terbuka, tiada kerja baiki, titik panduan, Tolong, Panggil, suis tunggal dan simpanan lama
const { chromium } = require('playwright'); const LAMAN = process.env.LAMAN || 'http://127.0.0.1:8090/ujian/index.html';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 800, height: 370 }, hasTouch: true, isMobile: true }), p = await c.newPage(), ralat = []; let gagal = 0; p.on('pageerror', (e) => ralat.push(e.message));
  const uji = (n, ok, x = '') => { console.log(ok ? 'ok   ' : 'GAGAL', n, ok ? '' : x); if (!ok) gagal++; }, sedia = () => p.waitForFunction(() => window.__lb && __lb.S && __lb.S.on), tunggu = (f) => p.waitForFunction(f, null, { timeout: 9000 }).then(() => true, () => false);
  await p.addInitScript(() => localStorage.setItem('planet-rosak-lombong-penuh', '1'));
  await p.goto(LAMAN); await sedia(); await p.evaluate(() => { __lb.lawatan = false; __lb.belajar = false; __lb.start(); });
  uji('kad watak muncul dan dunia berhenti', await p.waitForSelector('#kad:not([hidden])').then(() => true) && await p.evaluate(async () => { const t = __lb.S.t; await new Promise((r) => setTimeout(r, 400)); return __lb.S.t === t; }));
  await p.locator('#kad button').tap(); uji('kad boleh ditutup', await tunggu(() => document.querySelector('#kad').hidden)); await p.waitForTimeout(200);
  await p.locator('#crew button.on').tap(); uji('ketuk muka sendiri buka kad semula', await tunggu(() => !document.querySelector('#kad').hidden)); await p.evaluate(() => __lb.kadDiam());
  const a = await p.evaluate(() => { const S = __lb.S; return { bebas: S.players.every((q) => !q.lost), sel: S.doors[0].open, bata: __lb.L[30][49], tiada: S.kerja.tiada }; });
  uji('empat watak bebas, laluan terbuka, tiada kerja', a.bebas && a.sel && a.bata === '.' && a.tiada, JSON.stringify(a));
  uji('titik panduan ada dari saat pertama', await tunggu(() => __lb.S.rc && __lb.S.rc.titik && __lb.S.rc.titik.length > 1));
  await p.evaluate(() => { const S = __lb.S; for (const k of S.kunci) if (k.a === 'C' && k.id !== 'kuning') k.ada = true; }); uji('muka Pemanjat berdenyut bila dia diperlukan', await tunggu(() => __lb.S.rc && __lb.S.rc.tukar === 1));
  await p.evaluate(() => { const S = __lb.S; S.rakan = false; Object.assign(S.players[0], { x: 30, y: 32, vx: 0, vy: 0 }); }); await p.waitForTimeout(500);
  uji('butang bantuan disorok semasa bermain', await p.evaluate(() => document.getElementById('bTolong').hidden)); await p.evaluate(() => { __lb.S.duduk.t = -99; }); uji('butang bantuan keluar bila lama di tempat sama', await tunggu(() => !document.getElementById('bTolong').hidden && !document.getElementById('bPanggil').hidden));
  await p.locator('#bPanggil').tap(); const dekat = () => p.evaluate(() => __lb.S.players.filter((q, i) => i !== __lb.S.cur && Math.hypot(q.x - 30, q.y - 32) < 3).length); await p.waitForTimeout(300); uji('Panggil bawa seorang sahaja ke sini', await dekat() === 1, await dekat());
  await p.locator('#bTolong').tap(); await p.waitForTimeout(300); uji('Tolong ditekan sekejap: petua sahaja', await p.evaluate(() => __lb.S.players[0].y > 30 && !document.getElementById('r-info').hidden));
  await p.keyboard.down('r'); uji('Tolong ditahan: naik ke khemah', await tunggu(() => __lb.S.players[0].y < 14)); await p.keyboard.up('r');
  await p.evaluate(() => { const S = __lb.S; S.lift.on = true; S.lift.y = S.lift.to = 22; Object.assign(S.players[0], { x: 94.5, y: 22 }); }); uji('satu suis buka kedua-dua pintu mesin', await tunggu(() => __lb.S.doors[2].open && __lb.S.doors[3].open));
  await p.evaluate(() => { const S = __lb.S, t = S.items.find((i) => i.id === 'M'); for (const k of S.kunci) k.ada = true; S.bank = 3; S.final = S.esc = true; S.escId = 'U'; }); uji('larian terakhir: butang hilang', await tunggu(() => document.getElementById('r-bantu').hidden));
  uji('tiada ralat halaman', !ralat.length, ralat.join()); console.log(gagal ? 'GAGAL' : 'LULUS'); await b.close(); process.exit(gagal ? 1 : 0);
})();
