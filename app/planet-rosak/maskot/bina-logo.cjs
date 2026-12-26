// Hasilkan semua fail logo DENAI (pilihan A: kepala penuh). Guna: node bina-logo.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { kepala, INK } = require('./maskot.js');
const D = path.join(__dirname, '../../../denai/img/logo/'), X = 'xmlns="http://www.w3.org/2000/svg"', besar = () => kepala('hijau', { mata: 21, mulut: 9 }), kecil = () => kepala('hijau', { mata: 25, mulut: 13 });
const bulat = (isi) => `<svg ${X} viewBox="95 115 290 290" role="img" aria-label="DENAI">${isi}</svg>\n`;   // tepi topi menyentuh tepi kanvas
const penuh = (r) => `<svg ${X} viewBox="0 0 512 512"><rect width="512" height="512" fill="${INK}"/><g transform="translate(256 256) scale(${r / 145}) translate(-240 -260)">${besar()}</g></svg>\n`;   // latar penuh untuk ikon telefon
(async () => {
  const maskable = penuh(204), epal = penuh(252);   // maskable: seluruh topi dalam bulatan selamat 80%
  fs.writeFileSync(D + 'mark.svg', bulat(besar())); fs.writeFileSync(D + 'favicon.svg', bulat(kecil())); fs.writeFileSync(D + 'maskable.svg', maskable);
  const b = await chromium.launch(), p = await b.newPage(); const png = async (svg, n) => { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`); return p.screenshot({ omitBackground: true }); };
  const ico = []; for (const n of [16, 32, 48]) { const q = await png(bulat(kecil()), n); fs.writeFileSync(D + `icon-${n}.png`, q); ico.push([n, q]); }
  for (const n of [192, 512]) { fs.writeFileSync(D + `icon-${n}.png`, await png(bulat(besar()), n)); fs.writeFileSync(D + `maskable-${n}.png`, await png(maskable, n)); }
  fs.writeFileSync(D + 'apple-touch-icon.png', await png(epal, 180)); await b.close();
  const h = Buffer.alloc(6 + 16 * ico.length); h.writeUInt16LE(1, 2); h.writeUInt16LE(ico.length, 4); let o = h.length;
  ico.forEach(([n, q], i) => { const a = 6 + 16 * i; h[a] = n; h[a + 1] = n; h.writeUInt16LE(1, a + 4); h.writeUInt16LE(32, a + 6); h.writeUInt32LE(q.length, a + 8); h.writeUInt32LE(o, a + 12); o += q.length; });
  fs.writeFileSync(D + 'favicon.ico', Buffer.concat([h, ...ico.map((x) => x[1])]));
})().catch((e) => { console.log('RANAP', e.message); process.exit(1); });
