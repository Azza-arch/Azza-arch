// Worked example card (P2b, §3.3 support trigger: 2 misses on a skill in a session). Built from the app's dialog, button and
// type styles (no new visual language). Text is the zip unit's own explanation and guided example (content/*.json skill.worked).
// One action, "Saya faham, cuba soalan"; Escape does the same, so the card never traps the player.
import { h, modal, svg, mascot, fmt } from './dom.js';

export function worked(w, done) {
  let fired = false;
  const go = () => { if (fired) return; fired = true; m.close(); done(); };
  const steps = String(w.example).split(/(?<=\.)\s+(?=[A-Z0-9])/).filter(Boolean);   // one sentence per line, as the zip writes them
  const el = h('div', { class: 'dialog dialog--worked', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'worked-title', tabindex: '-1', 'data-worked': '1' },
    h('div', { class: 'worked-head' }, mascot('happy'),
      h('div', {}, h('p', { class: 'worked-kicker', text: 'Contoh berpandu' }), h('h2', { id: 'worked-title', text: w.title || 'Mari lihat contoh' }))),
    w.explanation ? h('p', { class: 'worked-expl', text: fmt(w.explanation) }) : null,
    h('ol', { class: 'worked-steps' }, steps.map(t => h('li', { text: fmt(t) }))),
    h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'worked-ok', onclick: go }, 'Saya faham, cuba soalan', svg('chevron')));
  const m = modal(el, go); m.scrim.classList.add('scrim--pause');
  el.focus({ preventScroll: true });
  return m;
}
