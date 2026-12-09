// Pause dialog. Ported from zip src/ui/shell.js pause().
// Changes: ES module; co-op wording removed (D7); "Keluar ke Laluan" becomes "Keluar ke menu" because the prototype has no route screen.
import { h, modal } from './dom.js';

export function pause(o) {
  let busy = false;
  const act = fn => { if (busy) return; busy = true; el.querySelectorAll('button').forEach(b => { b.disabled = true; }); m.close(); fn(); };
  const btn = (cls, key, label, fn) => h('button', { class: 'btn ' + cls + ' btn--block', type: 'button', 'data-act': key, onclick: fn }, label);
  const ASK = { restart: ['Mulakan semula?', 'Ya, mulakan semula', o.restart], exit: ['Keluar ke menu?', 'Ya, keluar', o.exit] };
  const render = view => {
    el.dataset.view = view; el.replaceChildren();
    if (view === 'menu') {
      el.append(h('h2', { id: 'pause-title', text: 'Permainan dijeda' }),
        h('p', { id: 'pause-sub', class: 'pause-sub', text: 'Masa, musuh dan perangkap berhenti sehingga kamu sambung.' }),
        o.energy ? h('p', { class: 'pause-energy', 'data-act': 'pause-energy', text: o.energy }) : null,
        h('div', { class: 'pause-actions' },
          btn('btn--primary btn--lg', 'pause-resume', 'Sambung', () => act(o.resume)),
          btn('btn--secondary', 'pause-restart', 'Mulakan semula', () => (o.progress() ? render('restart') : act(o.restart))),
          btn('btn--ghost', 'pause-exit', 'Keluar ke menu', () => (o.progress() ? render('exit') : act(o.exit)))));
    } else {
      const [title, yes, fn] = ASK[view];
      el.append(h('h2', { id: 'pause-title', text: title }),
        h('p', { id: 'pause-sub', class: 'pause-sub', text: 'Kemajuan pusingan ini (permata dan titik semak) akan hilang. Jawapan soalan yang sudah dihantar tetap disimpan.' }),
        h('div', { class: 'pause-actions' }, btn('btn--primary', 'pause-confirm', yes, () => act(fn)), btn('btn--secondary', 'pause-cancel', 'Batal', () => render('menu'))));
    }
    const f = el.querySelector(view === 'menu' ? '[data-act=pause-resume]' : '[data-act=pause-cancel]'); f && f.focus({ preventScroll: true });
  };
  const el = h('div', { class: 'dialog dialog--pause', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pause-title', 'aria-describedby': 'pause-sub', tabindex: '-1', 'data-pause': '1' });
  const m = modal(el, null); m.scrim.classList.add('scrim--pause');
  // preventDefault: Phaser ignores a handled key, so the Escape that resumes cannot reopen the pause
  el.addEventListener('keydown', e => { if (e.key !== 'Escape') return; e.preventDefault(); if (busy) return; if (el.dataset.view === 'menu') act(o.resume); else render('menu'); });
  render('menu');
  return m;
}
