// "Tenaga habis" dialog: play time is used up, learning is not. Shown in the game when the bar empties and on the title
// screen when MAIN is pressed with less than one unit. The wait updates every 30 s while it is open.
import { h, modal } from './dom.js';
import { load, untilOne, untilFull, fmtWait, ENERGY } from '../learn/energy.js';

export const PRACTICE_URL = '/denai/hub/#/bab';

export function energyOut(o) {
  let busy = false;
  const act = fn => { if (busy) return; busy = true; clearInterval(tick); m.close(); fn && fn(); };
  const wait = h('p', { id: 'energy-sub', class: 'pause-sub' });
  const show = () => { const s = load(), one = untilOne(s, Date.now()); wait.textContent = one ? `Boleh main semula dalam ${fmtWait(one)} · penuh dalam ${fmtWait(untilFull(s, Date.now()))}` : 'Tenaga dah ada semula. Jom sambung!'; play.style.display = one ? 'none' : ''; };
  const play = h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'energy-play', onclick: () => act(o.play) }, 'Main');
  const el = h('div', { class: 'dialog dialog--pause dialog--energy', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'energy-title', 'aria-describedby': 'energy-sub', tabindex: '-1', 'data-energy': '1' },
    h('h2', { id: 'energy-title', text: 'Tenaga habis, rehat dulu!' }),
    wait,
    h('p', { class: 'pause-sub energy-tip', text: `Jawab ${ENERGY.perCorrect} soalan latihan dengan betul = +1 tenaga. Latihan tiada had.` }),
    h('div', { class: 'pause-actions' },
      play,
      h('a', { class: 'btn btn--secondary btn--block', href: PRACTICE_URL, 'data-act': 'energy-practice' }, 'Latihan soalan'),
      h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'energy-menu', onclick: () => act(o.menu) }, o.menuLabel || 'Keluar ke menu')));
  const m = modal(el, null); m.scrim.classList.add('scrim--pause');
  show(); const tick = setInterval(show, 30e3);
  (el.querySelector('[data-act=energy-practice]')).focus({ preventScroll: true });
  return m;
}
