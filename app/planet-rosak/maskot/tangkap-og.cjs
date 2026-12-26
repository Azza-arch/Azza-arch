// Gambar pratonton pautan (1200x630) daripada hero sebenar. Perlu pelayan 8091 di akar repo. Guna: node tangkap-og.cjs
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' }); await p.goto('http://localhost:8091/denai/', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.hero{height:630px!important;min-height:0!important}.hero .btns,.hero p{display:none!important}.hero h1{font-size:66px!important}.top{justify-content:center!important;min-height:112px!important}.mark{font-size:44px!important}.mark img{width:74px!important;height:74px!important}' }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, '../../../denai/img/maskot/og.png') }); await b.close(); })().catch((e) => { console.log('RANAP', e.message); process.exit(1); });
