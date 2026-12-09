// Shared DOM helpers for the dialogs. Ported from the top of zip src/ui/shell.js (h, svg, fmt, mount, modal, sfx).
// Changes: ES module; only the helpers the question and pause dialogs use.
import { DenaiIcons } from './icons.js';

const IMAP = { check: 'check', x: 'x', bulb: 'lightbulb', chevron: 'chevron-right', undo: 'undo-2', star: 'star', play: 'play' };
export const svg = name => DenaiIcons.make(IMAP[name] || name, { fill: ['star', 'play'].includes(name) });

export const h = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) {
    if (k === 'class') e.className = a[k];
    else if (k === 'text') e.textContent = a[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]);
    else if (a[k] === true) e.setAttribute(k, '');
    else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
  }
  kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
};

export const fmt = s => String(s).replace(/(^|[\s(=])-(?=\d)/g, '$1−')   // display-only typographic minus
  .replace(/([\w)²³]) ([×÷=+−<>:]) (?=[\w(−])/g, '$1\u00a0$2\u00a0');   // keep "25 × 7 × 4" on one line: no break around an operator

export const S = { root: null, scene: null, current: null, keepRoot: false, sound: true };

export function mount(scene) {
  S.scene = scene;
  if (!S.root) { S.root = h('div', { id: 'ui' }); document.body.appendChild(S.root); }
  return S;
}

const SFX = { right: 'sfx_coin', wrong: 'sfx_bump', tap: 'sfx_select' }, SFXDIR = 'assets/kenney/new-platformer-pack/Sounds/';
const sfxCache = {};
export function sfx(kind) {   // short, quiet; never throws (autoplay rules, missing codec)
  if (!S.sound || !SFX[kind]) return;
  try { const a = sfxCache[kind] || (sfxCache[kind] = new Audio(SFXDIR + SFX[kind] + '.ogg')); a.volume = kind === 'wrong' ? 0.25 : 0.4; a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* audio optional */ }
}

export const mascot = k => h('img', { class: 'mascot', src: `assets/ui/mascot_green_${k}.png`, alt: '', 'aria-hidden': 'true' });

let lastFocus = null;
export function modal(el, onClose) {
  lastFocus = document.activeElement;
  const scrim = h('div', { class: 'scrim' }, el); S.root.hidden = false; S.root.appendChild(scrim);
  const kb = S.scene && S.scene.game && S.scene.game.input && S.scene.game.input.keyboard; const kbWas = kb ? kb.enabled : null; if (kb) kb.enabled = false;   // Phaser would swallow Space/arrows
  const focusables = () => [...el.querySelectorAll('button:not([disabled]):not([aria-disabled="true"]), [href], [tabindex]:not([tabindex="-1"])')];
  const onKey = e => {
    if (e.key === 'Tab') { const f = focusables(); if (!f.length) { e.preventDefault(); return; } const i = f.indexOf(document.activeElement), j = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 ? 0 : i + 1); e.preventDefault(); f[j].focus(); }
    else if (e.key === 'Escape' && onClose) { e.preventDefault(); close(); }
  };
  scrim.addEventListener('keydown', onKey);
  function close() {
    scrim.remove(); if (kb && kbWas !== null) kb.enabled = kbWas;
    if (S.current === null && !S.keepRoot) S.root.hidden = true;
    const f = lastFocus && document.contains(lastFocus) ? lastFocus : null; f && f.focus({ preventScroll: true });
    onClose && onClose();
  }
  return { close, scrim };
}
