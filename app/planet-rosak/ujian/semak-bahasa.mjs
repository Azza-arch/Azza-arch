// Setiap ayat yang boleh dipaparkan mesti ada dalam kamus bahasa.js. Guna: node app/planet-rosak/ujian/semak-bahasa.mjs
import { readFileSync } from 'node:fs';
const baca = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), EN = new Function('return {' + baca('bahasa.js').match(/const EN = \{([\s\S]*?)\n  \};/)[1] + '}')();
const corak = Object.keys(EN).map((k) => new RegExp('^' + k.split('{}').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+?') + '$')), ada = (s) => corak.some((r) => r.test(s)) || s.includes('X') && Object.keys(EN).some((k) => new RegExp('^' + s.split('X').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(k));
// Kekunci, kod dunia, dan dua sebab dalam caught() yang tak pernah dipaparkan
const BUKAN = /^(Arrow\w+|Digit\d|[A-Z]{2,}|Xpx|AbortError|Planet Rosak|Si Kuat tumbang|Lava lebih laju|Escape|Space|PageUp|PageDown|Home|End|TIADA_BILIK|Tab|Enter|Digit|Key[A-Z]|Chijau|Mhijau|Mmerah|Fredoka|SIAP|MASUK|KELUAR|TOLAK|Panggil|Khemah|English|Bahasa Melayu)$|cubic-bezier|px |^\s*[a-z_0-9#.:-]+( [a-z_#.:-]+)*\s*$|^[#.]|=|\$\{r\.|rgba|application|Tak jumpa/;
const kurang = [];
for (const f of ['lombong.js', 'ramai.js', 'kira.js']) baca(f).split('\n').forEach((b, i) => {
  for (const [, a, c] of b.replace(/(^|\s)\/\/ .*$/, '').matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\$]|\\.|\$\{[^{}`]*\})*)`/g)) {
    const t = (a ?? c ?? '').replace(/\$\{[^{}]*\}/g, 'X').trim();
    if (!/[a-zA-Z]{2}/.test(t) || /[<>]/.test(t) || BUKAN.test(t) || !/^[A-ZX3]/.test(t) || ada(t)) continue; kurang.push(`${f}:${i + 1}  ${t}`);
  }
});
const html = baca('index.html').replace(/<(style|script|svg|kbd)[\s\S]*?<\/\1>/g, '').replace(/<head>[\s\S]*<\/head>/, '');
for (const [, a, b] of html.matchAll(/aria-label="([^"]+)"|>([^<>]+)</g)) { const t = (a ?? b).trim(); if (/[a-zA-Z]{2}/.test(t) && !ada(t)) kurang.push('index.html  ' + t); }
for (const [k, v] of Object.entries(EN)) if ((k.match(/\{\}/g) || []).length !== (v.match(/\{\}/g) || []).length) kurang.push('Bilangan {} tak sama: ' + k);
if (kurang.length) { console.log('Tiada terjemahan:\n' + kurang.join('\n')); process.exit(1); } console.log(`Semua ayat ada terjemahan (${Object.keys(EN).length}).`);
