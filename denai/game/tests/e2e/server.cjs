// Minimal static file server for the e2e tests (no dependencies), on 127.0.0.1.
// Default: serves the game folder (denai/game) as the site root.
// DENAI_SUBPATH=1: serves the whole azza-arch site root instead, opens the game at /denai/game/, and sends the
// Content-Security-Policy and the other headers of the "/*" block in the site's _headers file, as Cloudflare Pages does.
const http = require('http'), fs = require('fs'), path = require('path');
const GAME = path.resolve(__dirname, '..', '..');
const SUB = !!process.env.DENAI_SUBPATH;
const ROOT = SUB ? path.resolve(GAME, '..', '..') : GAME;
const BASE = SUB ? '/denai/game/' : '/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain' };
function siteHeaders() {   // the "/*" block of _headers (only in DENAI_SUBPATH mode)
  if (!SUB) return {};
  const out = {}; let inAll = false;
  for (const line of fs.readFileSync(path.join(ROOT, '_headers'), 'utf8').split('\n')) {
    if (/^\S/.test(line)) { inAll = line.trim() === '/*'; continue; }
    const m = inAll && line.match(/^\s+([\w-]+):\s*(.+)$/); if (m && !/^Strict-Transport/i.test(m[1])) out[m[1]] = m[2].trim();
  }
  return out;
}
const HEAD = siteHeaders();
function start(port = 0, query = '') {   // Phase 4: query 'peta=grove' opens Lost Grove (the default map is the five-zone map)
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (u.endsWith('/')) u += 'index.html';
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      const SITE = path.resolve(GAME, '..', '..'), alt = !SUB && u.startsWith('/denai/') ? path.join(SITE, u) : null;   // site-wide files the game pages link by absolute path (logo, manifest, pwa.js)
      fs.readFile(f, (err0, buf0) => (err0 && alt ? fs.readFile(alt, (e, b) => done(e, b, alt)) : done(err0, buf0, f)));
      function done(err, buf, f) {
        if (err) { res.writeHead(404); return res.end('not found'); }
        res.writeHead(200, { ...HEAD, 'Content-Type': TYPES[path.extname(f)] || (f.endsWith('.webmanifest') ? 'application/manifest+json' : f.endsWith('.ico') ? 'image/x-icon' : 'application/octet-stream'), 'Cache-Control': 'no-store' }); res.end(buf);
      }
    });
    srv.listen(port, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}${BASE}` + (query ? '?' + query : '') }));
  });
}
module.exports = { start, SUB, ROOT };
if (require.main === module) start(+process.argv[2] || 8765).then(({ url }) => console.log('serving', url));
