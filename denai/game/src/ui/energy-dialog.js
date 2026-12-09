// "Masa rehat" dialog: play time is used up, learning is not. Shown in the game when the bar empties and on the title
// screen when MAIN is pressed with less than one unit. Framed as a break, never as a punishment: the mascot, when the next
// unit comes back, and how far the player is towards the next +1 from practice. The wait updates every 30 s while open.
import { h, modal, mascot } from './dom.js';
import { load, untilOne, fmtWait, ENERGY } from '../learn/energy.js';

export const PRACTICE_URL = '/denai/hub/#/bab';

export function energyOut(o) {
  let busy = false;
  const act = fn => { if (busy) return; busy = true; clearInterval(tick); m.close(); fn && fn(); };
  const wait = h('p', { id: 'energy-sub', class: 'pause-sub' });
  const pips = h('span', { class: 'energy-pips', 'aria-hidden': 'true' });
  const count = h('span', { class: 'energy-count' });
  const show = () => {
    const s = load(), one = untilOne(s, Date.now());
    wait.textContent = one ? `Tenaga baru dalam ${fmtWait(one)}. Kemajuan sampai titik semak terakhir disimpan.` : 'Tenaga dah ada. Jom sambung!';
    play.style.display = one ? 'none' : ''; practice.className = 'btn btn--block ' + (one ? 'btn--primary btn--lg' : 'btn--secondary');
    pips.replaceChildren(...Array.from({ length: ENERGY.perCorrect }, (_, i) => h('i', { class: i < s.correct ? 'on' : '' })));
    count.textContent = `${s.correct}/${ENERGY.perCorrect} soalan betul`;
  };
  const play = h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'energy-play', onclick: () => act(o.play) }, 'Main');
  const practice = h('a', { class: 'btn btn--primary btn--lg btn--block', href: PRACTICE_URL, 'data-act': 'energy-practice' }, 'Latihan soalan');
  const el = h('div', { class: 'dialog dialog--pause dialog--energy', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'energy-title', 'aria-describedby': 'energy-sub', tabindex: '-1', 'data-energy': '1' },
    h('div', { class: 'energy-head' }, mascot('oops'), h('div', {},
      h('h2', { id: 'energy-title', text: 'Masa rehat!' }), wait)),
    h('div', { class: 'energy-earn' },
      h('p', { text: `Nak cepat? Setiap ${ENERGY.perCorrect} jawapan latihan yang betul = +1 tenaga.` }),
      h('div', { class: 'energy-progress' }, pips, count)),
    h('div', { class: 'pause-actions' },
      play, practice,
      h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'energy-menu', onclick: () => act(o.menu) }, o.menuLabel || 'Keluar ke menu')));
  const m = modal(el, null); m.scrim.classList.add('scrim--pause');
  show(); const tick = setInterval(show, 30e3);
  (play.style.display === 'none' ? practice : play).focus({ preventScroll: true });
  return m;
}
