// Salin Lombong Lama ke denai/lombong/, iaitu yang dimain di haziqbuilds.com/denai/. Sumber tetap di ujian/.
// Guna dari mana-mana folder: node app/planet-rosak/bina.mjs
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const dari = new URL('./', import.meta.url), ke = new URL('../../denai/lombong/', import.meta.url), tukar = (s, a, b) => { if (!s.includes(a)) throw new Error('Tak jumpa: ' + a); return s.replaceAll(a, b); };
rmSync(ke, { recursive: true, force: true }); mkdirSync(new URL('assets/', ke), { recursive: true });
for (const f of ['bahasa.js', 'kira.js', 'ramai.js', 'latar.png', 'latar.json', 'LATAR-LICENSE.txt']) cpSync(new URL('ujian/' + f, dari), new URL(f, ke));
for (const f of readdirSync(new URL('assets/', dari))) if (!f.startsWith('bg_')) cpSync(new URL('assets/' + f, dari), new URL('assets/' + f, ke));
writeFileSync(new URL('lombong.js', ke), tukar(readFileSync(new URL('ujian/lombong.js', dari), 'utf8'), '../assets/', 'assets/'));
const kepala = `<title>Planet Rosak: Lombong Lama | DENAI</title>
<meta name="description" content="Game co-op untuk 2 hingga 4 orang. Terus dalam pelayar, percuma, tanpa daftar.">
<meta property="og:type" content="website">
<meta property="og:title" content="Jom main Planet Rosak">
<meta property="og:description" content="Buka pautan ini untuk masuk bilik. Terus dalam pelayar, percuma, tanpa daftar.">
<meta property="og:image" content="https://haziqbuilds.com/denai/img/lombong/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a1a1c">
<link rel="icon" href="/denai/img/logo/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/denai/img/logo/apple-touch-icon.png">`;
writeFileSync(new URL('index.html', ke), tukar(readFileSync(new URL('ujian/index.html', dari), 'utf8'), '<title>Planet Rosak: ujian Lombong</title>', kepala));
console.log('Siap: denai/lombong/');
