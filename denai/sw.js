// DENAI service worker: makes DENAI installable as an app and lets pages already opened work without internet.
// Scope: /denai/ only (the rest of haziqbuilds.com is untouched).
//
// Strategy, chosen so a deploy is never hidden behind an old copy:
// - pages, scripts, styles, data: network first; the copy in the cache is used only when the network fails (offline);
// - images, fonts, sounds: the cached copy at once, refreshed in the background (they rarely change);
// - a page that was never opened, while offline: the offline page.
// Other sites (the payment API, co-op server, analytics) are never touched.
const VERSION = 'denai-v2';
const OFFLINE = '/denai/offline.html';
const PRECACHE = [OFFLINE, '/denai/img/logo/mark.svg', '/denai/img/logo/icon-192.png', '/denai/manifest.webmanifest'];
const STATIC = /\.(png|jpe?g|webp|gif|svg|ico|woff2?|ttf|mp3|ogg|wav|m4a)$/i;

self.addEventListener('install', e => {
  // Each answer is stored as a fresh copy: the host redirects offline.html to /denai/offline, and a browser
  // refuses to show a page from a cached answer that was reached through a redirect.
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(PRECACHE.map(u => fetch(u, { cache: 'reload' }).then(res => {
    if (!res.ok) throw new Error('precache ' + u + ' ' + res.status);
    return res.blob().then(body => c.put(u, new Response(body, { status: 200, headers: res.headers })));
  })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('denai-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (req, res) => {   // only whole, successful, same-site answers are worth keeping
  if (res && res.ok && res.status === 200 && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith('/denai/')) return;
  if (url.pathname === '/denai/sw.js' || req.headers.has('range')) return;   // the worker itself, and partial (media) requests

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => keep(req, res)).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match(OFFLINE))));
    return;
  }
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => {
      const fresh = fetch(req).then(res => keep(req, res));
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh;
    }));
    return;
  }
  e.respondWith(fetch(req).then(res => keep(req, res)).catch(() =>
    caches.match(req).then(hit => hit || Response.error())));
});
