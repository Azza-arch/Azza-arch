// Rakam setiap adegan trailer: landskap 1920×1080, 60 bingkai sesaat, satu langkah enjin setiap bingkai. Guna: node rakam-adegan.cjs <folder> [nama,nama]
// Kamera dua laluan: laluan pertama mencatat pergerakan watak, laluan kedua melukis dengan jejak yang dilembutkan (tiada lag, tiada goyang).
const { buka } = require('../enjin.cjs'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [folder, hanya] = process.argv.slice(2), V = JSON.parse(fs.readFileSync(process.env.PELAN || path.join(__dirname, 'pelan.json'))), ARAHAN = fs.readFileSync(path.join(__dirname, '../arahan.js'), 'utf8'), LANGKAU = +process.env.LANGKAU || 1;
fs.mkdirSync(folder, { recursive: true });
const sedia = async (a) => { const { b, p } = await buka({ benih: a.benih, bintang: a.bintang, w: V.lebar, h: V.tinggi, dpr: 1 }); await p.addStyleTag({ content: 'body > *:not(canvas) { display: none !important; }' });
  await p.evaluate(([kod, a]) => { window.KAM = a.kam ?? 0; window.JUBIN = a.jubin; window.TANPA_AWAN = true; dispatchEvent(new Event('resize')); maju(a.dari - 90); if (a.arahan) { (0, eval)(kod); const A = ARAHAN[a.arahan]; A.sedia(__lb, __lb.S, __lb.S.players); window.__otak = (o) => A.otak(o.w, Z - a.dari, __lb.S.players); } }, [ARAHAN, a]); return { b, p }; };
const lembut = (v, s) => v.map((_, i) => { let t = 0, w = 0; for (let k = -3 * s; k <= 3 * s; k++) { const g = Math.exp(-k * k / (2 * s * s)); t += g * v[Math.min(v.length - 1, Math.max(0, i + k))]; w += g; } return t / w; });
async function adegan(nama, a) {
  const n = Math.round((a.tamat - a.mula) * V.fps), PAD = 80; let jejak, had = 1e9;
  if (a.tetap) jejak = Array(n + PAD * 2).fill(a.tetap);
  else { const { b, p } = await sedia(a), [t, siapZ] = await p.evaluate(([z, n]) => { maju(z); const o = []; for (let k = 0; k < n; k++) { maju(z + k); const q = __lb.S.players[KAM]; if (__lb.S.won) { window.SIAP = Z - 1; break; } o.push([q.x, q.y]); } return [o, window.SIAP]; }, [a.dari - PAD, n + PAD * 2]); await b.close(); if (siapZ) had = siapZ - 1; while (t.length < n + PAD * 2) t.push(t.at(-1)); const x = lembut(t.map((q) => q[0]), 24), y = lembut(t.map((q) => q[1]), 30); jejak = x.map((v, i) => [Math.max(a.kiri || 0, Math.min(a.kanan || 1e9, v)), y[i] - 1.1]); }
  const { b, p } = await sedia(a), f = path.join(folder, nama + '.mp4');
  await p.evaluate(([z, j, PAD]) => { const asal = __lb.lukis; window.LUKIS = (k) => { const S = __lb.S, c = S.cam, [x, y] = j[Math.min(j.length - 1, k + PAD)]; S.cam = { x, y }; lukis(); S.cam = c; }; for (let k = z - 90; k <= z; k += 2) { maju(k); LUKIS(0); } }, [a.dari, jejak, PAD]);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(V.fps / LANGKAU), '-i', '-', '-r', String(V.fps), '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '10', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), siap = new Promise((r) => ff.on('close', r));
  for (let k = 0; k < n; k += LANGKAU) { await p.evaluate(([z, k, had]) => { maju(Math.min(had, z + k)); LUKIS(k); }, [a.dari, k, had]);   // had: berhenti sebelum skrin menang memindahkan watak
    if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 96 }))) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await siap; const bunyi = await p.evaluate(([z, e]) => (window.BUNYI || []).filter((q) => q[0] >= z && q[0] < e), [a.dari, a.dari + n]); await b.close(); fs.writeFileSync(path.join(folder, nama + '.json'), JSON.stringify(bunyi.map(([z, s, v, r]) => [a.mula + (z - a.dari) / 60, s, v, r]))); console.log(nama, n);
}
(async () => { const l = Object.entries(V.adegan).filter(([n]) => !hanya || hanya.split(',').includes(n)).sort((a, b) => (b[1].tamat - b[1].mula) - (a[1].tamat - a[1].mula)); await Promise.all([0, 1, 2].map(async () => { let x; while ((x = l.shift())) await adegan(...x); })); })().catch((e) => { console.log('RANAP', e.stack); process.exit(1); });
