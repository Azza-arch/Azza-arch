// Pusingan pertama: tiga bintang tanpa bencana, berkumpul di mulut lombong, dan lombong runtuh yang tak membuang bintang. Solo dan dua orang.
// Persediaan sama seperti dua-telefon.cjs. Guna: node tests/pendek.cjs [folder tangkapan skrin]
const { chromium } = require('playwright'); const dir = process.argv[2], U = process.env.LAMAN || 'http://127.0.0.1:8090/ujian/index.html';
let gagal = 0; const ok = (n, v, x = '') => { if (!v) gagal++; console.log((v ? 'ok    ' : 'GAGAL ') + n, v ? '' : JSON.stringify(x)); }, T = (m) => new Promise((r) => setTimeout(r, m));
(async () => {
  const b = await chromium.launch(), ralat = [], tel = async (n) => { const c = await b.newContext({ viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', (e) => ralat.push(n + ': ' + e.message)); return p; };
  const S = (p) => p.evaluate(() => { const S = __lb.S; return { nc: S.nc, bank: S.bank, crack: S.crack, over: S.over, esc: S.esc, won: S.won, mala: S.mala, jatuh: S.jatuh, kunci: S.kunci.filter((k) => k.ada).length, semua: S.kunci.length, teras: S.items.filter((i) => i.k === 'core').map((i) => i.id).sort().join(''), khemah: S.khemah, y: S.players.map((q) => q.y), cur: S.cur, bintang: document.querySelector('#cores').textContent }; });
  const nanti = (p, f, a) => p.waitForFunction(f, a, { timeout: 12000 }).then(() => true, () => false), kunci = (p, a) => p.evaluate((a) => { for (const q of __lb.S.kunci) if (q.a === a) q.ada = true; for (const m of __lb.S.foes) m.dead = 0.01; }, a);
  const ambil = async (p, id) => { await kunci(p, id); await p.evaluate((id) => { const S = __lb.S, c = S.items.find((q) => q.id === id); if (id === 'M') { __lb.openDoor('kiri'); __lb.openDoor('kanan'); } if (id === 'T') { c.x = 55.5; c.y = 32; } Object.assign(S.players[0], { x: c.x - 0.4, y: c.y, vx: 0, vy: 0, hitT: 0 }); }, id); await T(250); await p.keyboard.press('KeyE', { delay: 60 }); return nanti(p, () => __lb.S.esc); };
  const naik = (p) => p.evaluate(() => { const q = __lb.S.players[0]; Object.assign(q, { x: 24, y: 13, vx: 0, vy: 0, climb: false }); });

  // ---------- Solo ----------
  const p = await tel('solo'); await p.goto(U); await p.waitForFunction(() => window.__lb && __lb.S && __lb.S.on); await p.evaluate(() => { __lb.lawatan = false; __lb.kadDiam(); __lb.start(); }); let s = await S(p);
  ok('orang baru dapat tiga bintang', s.nc === 3 && s.teras === 'CMT' && s.semua === 9 && s.bintang === '0/3', s);
  ok('angkat bintang pertama', await ambil(p, 'C')); await naik(p); ok('satu bintang selamat, tiada bencana', await nanti(p, () => __lb.S.bank === 1) && !(s = await S(p)).mala, s);
  for (let i = 0; i < 3; i++) { await ambil(p, 'T'); await p.evaluate(() => __lb.caught('uji')); await T(120); }
  ok('tiga retak: runtuh, kemudian balik ke khemah', await nanti(p, () => __lb.S.khemah === 'sambung')); s = await S(p); ok('bintang dan kunci kekal, retak pulih', s.bank === 1 && s.crack === 0 && s.jatuh === 1 && s.kunci === 6 && s.teras === 'MT' && s.nc === 3, s); if (dir) await p.screenshot({ path: dir + '/p1.png' });
  await p.reload(); await p.waitForFunction(() => window.__lb && __lb.S && __lb.S.on); s = await S(p); ok('masih ada selepas halaman dimuat semula', s.bank === 1 && s.nc === 3 && s.khemah === 'sambung', s);
  await p.evaluate(() => { __lb.lawatan = false; __lb.kadDiam(); __lb.turun(); }); ok('bintang kedua', await ambil(p, 'T')); await naik(p); ok('dua selamat', await nanti(p, () => __lb.S.bank === 2));
  ok('bintang ketiga', await ambil(p, 'M')); await naik(p); ok('menang dengan tiga', await nanti(p, () => __lb.S.khemah === 'tamat'), await S(p)); if (dir) await p.screenshot({ path: dir + '/p2.png' });
  await p.evaluate(() => __lb.start()); s = await S(p); ok('selepas itu lima bintang', s.nc === 5 && s.teras === 'CEMTU' && s.semua === 15, s);

  // ---------- Dua orang ----------
  const [A, B] = await Promise.all(['tuan', 'tetamu'].map(tel)); await A.goto(U + '?ramai'); await A.getByRole('button', { name: 'Cipta bilik' }).click(); await A.waitForSelector('#s-bilik .kod'); const kod = await A.textContent('#s-bilik .kod'); await B.goto(U + '?bilik=' + kod); await B.getByText('Menunggu tuan bilik').waitFor();
  ok('bilik baru tiada pilihan pendek', !(await A.getByRole('button', { name: '3 bintang sahaja' }).count())); await A.getByRole('button', { name: 'Mula', exact: true }).click(); await B.waitForFunction(() => PR_RAMAI.main); await T(500); for (const q of [A, B]) await q.evaluate(() => __lb.kadDiam());
  let l = [await S(A), await S(B)]; ok('tiga bintang di kedua-dua telefon', l.every((q) => q.nc === 3 && q.teras === 'CMT' && q.semua === 9 && q.bintang === '0/3'), l);
  await ambil(A, 'C'); await naik(A); await nanti(A, () => __lb.S.bank === 1); for (let i = 0; i < 3; i++) { await ambil(A, 'T'); await A.evaluate(() => { __lb.S.lava = __lb.S.players[0].y - 1; }); await nanti(A, () => !__lb.S.esc); await T(150); }
  await A.getByText('Lombong runtuh').waitFor(); await B.getByText('masih ada').waitFor(); if (dir) await A.screenshot({ path: dir + '/p3.png' }); await A.getByRole('button', { name: 'Cuba lagi' }).click(); await B.waitForFunction(() => PR_RAMAI.main); await T(900);
  l = [await S(A), await S(B)]; ok('cuba lagi: bintang, kunci dan watak kekal', l.every((q, i) => q.bank === 1 && q.crack === 0 && q.kunci === 6 && q.cur === i && q.y[i] < 13.2), l);
  await ambil(A, 'T'); await naik(A); await nanti(A, () => __lb.S.bank === 2); await B.evaluate(() => { const S = __lb.S, q = S.players[S.cur]; Object.assign(q, { x: 21.4, y: 32, vx: 0, vy: 0 }); }); await T(400); await ambil(A, 'M'); await naik(A); await T(1500);
  l = [await S(A), await S(B)]; ok('belum menang: kawan masih di bawah', l[0].bank === 2 && l[0].esc, l); if (dir) { await A.screenshot({ path: dir + '/p4.png' }); await B.screenshot({ path: dir + '/p5.png' }); }
  await B.evaluate(() => { const S = __lb.S, q = S.players[S.cur]; Object.assign(q, { x: 26, y: 13, vx: 0, vy: 0, climb: false }); }); ok('semua berkumpul: menang', await A.getByText('Hebat, semua selamat').waitFor({ timeout: 9000 }).then(() => true, () => false)); ok('tetamu juga', await B.getByText('Cabaran penuh dibuka').waitFor({ timeout: 5000 }).then(() => true, () => false)); if (dir) await A.screenshot({ path: dir + '/p6.png' });
  await A.getByRole('button', { name: 'Main 5 bintang' }).click(); await T(1200); l = [await S(A), await S(B)]; ok('kemudian lima bintang', l.every((q) => q.nc === 5 && q.teras === 'CEMTU' && q.semua === 15 && q.bank === 0), l);
  ok('tiada ralat halaman', !ralat.length, ralat.slice(0, 4)); await b.close(); console.log(gagal ? `GAGAL ${gagal}` : 'LULUS'); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.log('RANAP', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
