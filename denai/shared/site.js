// DENAI site navigation: one header (wordmark + 4 links) and, on portrait phones, a bottom tab bar.
// Used by Home (/denai/), Play (/denai/main/) and Tentang (/denai/tentang/). The Learning Hub keeps its own
// in-app tabs and links back to Home from its wordmark; the games keep their own chrome.
import { icon } from './icons.js';

export const SITE_NAV = [
  ['home', 'Utama', '/denai/', 'home'],
  ['learn', 'Belajar', '/denai/hub/#/hub', 'book'],
  ['play', 'Main', '/denai/game/', 'play'],   // the five-zone game (the old chooser /denai/main/ redirects there)
  ['about', 'Tentang', '/denai/tentang/', 'info'],
];

/** Fill <header id="dn-site"> and <nav id="dn-tabbar"> with the site navigation; `current` is a SITE_NAV key. */
export function mountSiteNav(current, { sub = 'Add Math · Tingkatan 4–5' } = {}) {
  const items = SITE_NAV.map(([k, label, href, ico]) =>
    `<li><a href="${href}"${k === current ? ' aria-current="page"' : ''}>${icon(ico)}<span>${label}</span></a></li>`).join('');
  const head = document.getElementById('dn-site');
  if (head) head.innerHTML = `<div class="dn-site-in"><a class="dn-wordmark" href="/denai/" aria-label="DENAI, halaman utama"><img class="dn-logo" src="/denai/img/logo/mark.svg" alt="" width="32" height="32">DENAI</a>`
    + `<span class="dn-site-sub">${sub}</span><nav aria-label="Navigasi DENAI"><ul class="dn-nav">${items}</ul></nav></div>`;
  const tab = document.getElementById('dn-tabbar');
  if (tab) { tab.innerHTML = `<ul>${items}</ul>`; tab.setAttribute('aria-label', 'Navigasi DENAI (telefon)'); }
}
