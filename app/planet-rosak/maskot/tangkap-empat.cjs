// Saat yang sama daripada empat kamera, untuk bahagian "Satu bilik, empat telefon". Yang bermain ialah bot. Perlu pelayan 8090. Guna: node tangkap-empat.cjs <folder>
const { buka } = require('../video/enjin.cjs'), d = process.argv[2], Z = 586;
Promise.all(['kuat', 'panjat', 'selam', 'juru'].map(async (n, k) => { const { b, p } = await buka({ benih: 5, bintang: 5, w: 1120, h: 560, dpr: 1 }); await p.addStyleTag({ content: 'body > *:not(canvas) { display: none !important; }' });
  await p.evaluate(([z, k]) => { window.KAM = k; window.JUBIN = 13; dispatchEvent(new Event('resize')); maju(z - 90); for (let i = z - 90; i <= z + 240; i += 2) { maju(Math.min(z, i));   // 120 lukisan tambahan: biar saiz watak tenang
      const S = __lb.S, q = S.players[k], c = S.cam; S.cam = { x: q.x, y: q.y - 0.9 }; lukis(); S.cam = c; } }, [Z, k]); await p.screenshot({ path: `${d}/skrin-${n}.png` }); await b.close(); })).catch((e) => { console.log('RANAP', e.stack); process.exit(1); });
