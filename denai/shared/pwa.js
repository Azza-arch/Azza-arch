// DENAI as an installable app, on every DENAI page: registers the service worker (/denai/sw.js) and drives the
// "Pasang app" controls a page may carry:
//   [data-pasang]      a button, shown once the browser offers installing (Chrome, Edge, Samsung Internet on Android
//                      and desktop); a click opens the browser's own install dialog
//   [data-pasang-ios]  a short "Kongsi, Tambah ke Skrin Utama" note, shown on iPhone/iPad Safari, which has no install
//                      dialog of its own
// Nothing shows once DENAI already runs as an installed app. All of it is optional: without a service worker
// (old browser, private mode) every page works as before.
(() => {
  const installed = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: minimal-ui)').matches || navigator.standalone === true;
  const all = sel => [...document.querySelectorAll(sel)];
  const show = (sel, on) => all(sel).forEach(el => { el.hidden = !on; });
  if ('serviceWorker' in navigator && location.pathname.startsWith('/denai/')) {
    addEventListener('load', () => { navigator.serviceWorker.register('/denai/sw.js', { scope: '/denai/' }).catch(() => {}); });
  }
  if (installed()) { document.documentElement.dataset.app = '1'; return; }   // pages may style the installed app (no install prompts)

  let offer = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; show('[data-pasang]', true); show('[data-pasang-ios]', false); });
  addEventListener('appinstalled', () => { offer = null; show('[data-pasang]', false); show('[data-pasang-ios]', false); });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-pasang]'); if (!b || !offer) return;
    e.preventDefault(); const o = offer; offer = null; show('[data-pasang]', false);
    try { await o.prompt(); await o.userChoice; } catch (_) {}
  });
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const safari = /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  const ready = () => show('[data-pasang-ios]', ios && safari);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
