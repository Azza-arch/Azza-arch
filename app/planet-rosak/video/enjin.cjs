// Pasukan bot (tests/ikut-panduan.cjs) bermain dengan enjin sebenar, langkah demi langkah, supaya saat menarik boleh dicari dan dirakam semula dengan tepat.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const F = path.resolve(__dirname, '../../../workers/planet-rosak/tests/ikut-panduan.cjs'), teks = fs.readFileSync(F, 'utf8'), iMula = teks.indexOf('(async () =>');
const { s, otak } = new Function('require', '__dirname', 'process', teks.slice(0, iMula) + '\nreturn { s, otak };')(require, path.dirname(F), { argv: ['', '', '4', '1'], env: {} });
const pasang = teks.slice(teks.indexOf('  await p.addInitScript(', iMula), teks.indexOf('  let q; const mula', iMula)).replace('lb.start({', '__kunci(n0); lb.start({').replace('([otak, BINTANG]) =>', '([otak, BINTANG, n0]) =>').replace('[otak, +(process.env.BINTANG || 5)]', '[otak, +(process.env.BINTANG || 5), n]');
if (!pasang.includes('__kunci(n0)') || !pasang.includes('BINTANG, n0') || !pasang.includes('|| 5), n]')) throw Error('ikut-panduan.cjs berubah');
let kod = s; const r = (a, b) => { if (kod.split(a).length !== 2) throw Error('tampalan video: ' + a); kod = kod.replace(a, () => b); };
r("  window.__lb = {", "  window.__lb = { lukis: () => { draw(); hudTick(); }, ");
r("function sfx(n, v = 0.5, rate = 1) {", "function sfx(n, v = 0.5, rate = 1) { (window.BUNYI = window.BUNYI || []).push([window.Z || 0, n, v, rate]);");
r("['cloud4', 'cloud1', 'cloud8', 'cloud3'].forEach(", "(window.TANPA_AWAN ? [] : ['cloud4', 'cloud1', 'cloud8', 'cloud3']).forEach(");   // langit kosong untuk teks
r("fspr(N, 'sun',", "window.TANPA_AWAN || fspr(N, 'sun',");
r("Math.min(VH / 12, VW / 19)", "window.JUBIN || VH > VW ? VW / (window.JUBIN || 14) : Math.min(VH / 12, VW / 19)");
r("const p = me(), hw = VW / 2 / TS, hh = VH / 2 / TS, ty = p.y", "const p = window.KAM >= 0 ? S.players[window.KAM] : me(), hw = VW / 2 / TS, hh = VH / 2 / TS, ty = p.y");
r("for (const p of S.players) { if (p === me() || p.lost || t && t[0]", "for (const p of S.players) { if (window.KAM >= 0 || p === me() || p.lost || t && t[0]");   // tiada penanda rakan di belakang tajuk
/** Buka halaman dengan `orang` bot dan benih tetap. Tiada apa bergerak sehingga maju() dipanggil. */
async function buka({ benih = 1, orang = 4, bintang = 3, w = 540, h = 960, dpr = 2 } = {}) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); p.on('pageerror', (e) => console.log('RALAT', e.message));
  await p.route('**/ujian/lombong.js*', (q) => q.fulfill({ body: kod, contentType: 'text/javascript' }));
  // Jam permainan ikut langkah (Z), gelung lukis sendiri dihentikan, dan rawak dikunci. Lukisan guna rawak lain supaya merakam tak mengubah pusingan
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let henti = false; window.requestAnimationFrame = (f) => henti ? 0 : raf(f); const benih = (n) => { let a = n * 7919; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
    window.__kunci = (n) => { henti = true; window.Z = 0; performance.now = () => 1e6 + window.Z * 1000 / 60; Date.now = () => 1.7e12 + window.Z * 1000 / 60; Math.random = benih(n); const lain = benih(77); __lb.kadDiam();
      window.maju = (z) => { while (Z < z && !__lb.S.over && !__lb.S.won) { Z++; __lb.update(1 / 60); } }; window.lukis = () => { const m = Math.random; Math.random = lain; __lb.lukis(); Math.random = m; }; }; });
  await new Function('p', 'n', 'ORANG', 'otak', 'process', `return (async () => { ${pasang} })();`)(p, benih, orang, otak, { env: { BINTANG: String(bintang) } });
  return { b, p };
}
module.exports = { buka };
