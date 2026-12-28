// Pakej ZIP untuk laman lain. Sumbernya salinan terbitan denai/lombong/, jadi jalankan bina.mjs dahulu.
// Guna dari mana-mana folder: node app/planet-rosak/edaran/bina-edaran.mjs itch
// Beza dengan laman sendiri: tempat.js (nama laman), fon dalam pakej, dan tiada meta atau ikon haziqbuilds.com.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { deflateRawSync, crc32 } from 'node:zlib';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const sini = new URL('./', import.meta.url), sumber = new URL('../../../denai/lombong/', sini), nama = process.argv[2] || 'itch', t = JSON.parse(readFileSync(new URL(nama + '.json', sini), 'utf8'));
const ke = new URL(`keluar/${nama}/`, sini), tukar = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`Jangka 1, jumpa ${n}: ${a}`); return s.replace(a, () => b); };
rmSync(ke, { recursive: true, force: true }); mkdirSync(ke, { recursive: true }); cpSync(sumber, ke, { recursive: true });
cpSync(new URL('font/fredoka.woff2', sini), new URL('assets/fredoka.woff2', ke)); cpSync(new URL('font/FREDOKA-LICENSE.txt', sini), new URL('assets/FREDOKA-LICENSE.txt', ke));
let h = readFileSync(new URL('index.html', sumber), 'utf8');
h = tukar(h, h.match(/<title>[\s\S]*?<link rel="apple-touch-icon"[^>]*>/)[0], '<title>Planet Rosak | DENAI</title>');
h = tukar(h, h.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0], '<style>@font-face { font-family: Fredoka; src: url(assets/fredoka.woff2) format("woff2"); font-weight: 300 700; font-display: swap; }</style>').replace(/<link rel="preconnect"[^>]*>\s*/g, '');
h = tukar(tukar(h, '<html lang="ms">', '<html lang="en">'), '<script src="bahasa.js">', '<script src="tempat.js"></script>\n<script src="bahasa.js">');
if (/https?:\/\/|"\/denai/.test(h)) throw new Error('index.html masih menunjuk ke luar pakej');
writeFileSync(new URL('index.html', ke), h); writeFileSync(new URL('tempat.js', ke), `// Dibuat oleh bina-edaran.mjs\nwindow.PR_TEMPAT = ${JSON.stringify({ nama: t.nama })};\n`);

// ZIP dengan tarikh tetap, supaya sumber yang sama memberi fail yang sama
const akar = fileURLToPath(ke), fail = readdirSync(akar, { recursive: true }).map((f) => join(akar, f)).filter((f) => statSync(f).isFile()).sort(), isi = [], pusat = []; let di = 0;
for (const f of fail) {
  const n = Buffer.from(relative(akar, f).split('\\').join('/')), d = readFileSync(f), z = deflateRawSync(d, { level: 9 }), k = Buffer.alloc(26);
  k.writeUInt16LE(20, 0); k.writeUInt16LE(0x800, 2); k.writeUInt16LE(8, 4); k.writeUInt16LE(0, 6); k.writeUInt16LE(0x5c21, 8); k.writeUInt32LE(crc32(d), 10); k.writeUInt32LE(z.length, 14); k.writeUInt32LE(d.length, 18); k.writeUInt16LE(n.length, 22);
  const p = Buffer.alloc(46); p.write('PK\x01\x02', 0, 'latin1'); p.writeUInt16LE(20, 4); k.copy(p, 6); p.writeUInt32LE(di, 42); pusat.push(p, n);
  isi.push(Buffer.from('PK\x03\x04', 'latin1'), k, n, z); di += 30 + n.length + z.length;
}
const c = Buffer.concat(pusat), a = Buffer.alloc(22); a.write('PK\x05\x06', 0, 'latin1'); a.writeUInt16LE(fail.length, 8); a.writeUInt16LE(fail.length, 10); a.writeUInt32LE(c.length, 12); a.writeUInt32LE(di, 16);
writeFileSync(new URL('keluar/' + t.fail, sini), Buffer.concat([...isi, c, a])); console.log(`Siap: app/planet-rosak/edaran/keluar/${t.fail} (${fail.length} fail, ${Math.round((di + c.length) / 1024)} KB)`);
