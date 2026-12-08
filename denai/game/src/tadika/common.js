// Tadika shared pieces (K1, K2): DOM helper, sprites, icons, voice with on-screen caption, timers that die with the screen,
// the top bar (exit, round dots, caption, voice) and the finish card. Nothing here saves progress.
export const S = 'assets/kenney/new-platformer-pack/Sprites/';
export const EN = S + 'Enemies/Double/', TI = S + 'Tiles/Double/';
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const app = document.getElementById('app');
export const el = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in a) { if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]); }
  kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
};
export const img = (src, cls = '') => el('img', { src, alt: '', class: cls, draggable: 'false' });
export const ICON = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#233B2C" stroke-width="3.6" stroke-linecap="round"/></svg>',
  voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#fff"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
};
export const iconBtn = (cls, act, label, svg, onclick) => { const b = el('button', { class: 'round-btn ' + cls, type: 'button', 'data-act': act, 'aria-label': label, onclick }); b.innerHTML = svg; return b; };

// ---------- voice ----------
let voice = null;
const pickVoice = () => { try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /^ms(-|_|$)/i.test(v.lang)) || vs.find(v => /^id(-|_|$)/i.test(v.lang)) || null; } catch (e) { voice = null; } };
try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { /* no speech on this device */ }
let caption = null;
export const setCaption = c => { caption = c; return c; };
export function say(text, cut = true) {
  if (caption) caption.textContent = text;
  try {
    if (!('speechSynthesis' in window)) return;
    if (cut) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = voice ? voice.lang : 'ms-MY'; if (voice) u.voice = voice; u.rate = 0.9; u.pitch = 1.1;
    speechSynthesis.speak(u);
  } catch (e) { /* speech is a bonus; the caption carries the words */ }
}
export const hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* none */ } };

// ---------- timers that die with the screen ----------
let timers = [];
export const later = (fn, ms) => { const t = setTimeout(fn, RM() ? Math.min(ms, 250) : ms); timers.push(t); return t; };
export const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

ICON.back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" stroke="#233B2C" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const shuffle = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const PRAISE = ['Sedap!', 'Hebat!', 'Bagus!', 'Pandai!'];

// ---------- one game screen: exit, round dots, caption, voice; `stage` holds the round ----------
export function shell(screen, exitLabel, onExit, rounds) {
  clearTimers(); hush();
  const root = el('section', { class: 'scene scene--' + screen, 'data-screen': screen });
  const dots = el('ol', { class: 'dots', 'aria-label': 'Pusingan' });
  let repeat = () => {};
  const caption = setCaption(el('p', { class: 'say', 'aria-live': 'polite' }));
  const top = el('header', { class: 'top' }, iconBtn('', 'exit', exitLabel, ICON.x, onExit), dots, caption, iconBtn('voice', 'repeat', 'Dengar lagi', ICON.voice, () => repeat()));
  const stage = el('div', { class: 'stage' });
  root.append(stage, top); app.replaceChildren(root);
  return {
    root, stage, top,
    drawDots: r => dots.replaceChildren(...Array.from({ length: rounds }, (_, i) => el('li', { class: (i < r ? 'is-done' : '') + (i === r ? ' is-now' : ''), 'aria-label': `Pusingan ${i + 1}` + (i < r ? ', siap' : '') }))),
    setRepeat: text => { repeat = () => say(text); },
  };
}

// ---------- finish card: a picture, a title, a line and buttons [{ act, label, go, fn }] ----------
export function finishCard(root, picture, title, line, buttons) {
  const card = el('div', { class: 'done', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'done-title', 'data-done': '1' },
    el('div', {}, img(picture), el('h2', { id: 'done-title', text: title }), el('p', { style: 'margin:0', text: line }),
      el('div', { class: 'row' }, buttons.map(b => el('button', { class: 'btn' + (b.go ? ' btn--go' : ''), type: 'button', 'data-act': b.act, onclick: b.fn }, b.label)))));
  root.append(card); card.querySelector('button').focus({ preventScroll: true });
}

// the top bar's final height (caption wrapped, fonts loaded) before anything is placed under it
export const topBottom = () => { const t = document.querySelector('.top'); return t ? t.getBoundingClientRect().bottom : 0; };
