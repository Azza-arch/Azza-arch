// Fasa 1 KidDenai: "Jejak Nombor", level 10 of the Taman map. A straight board 1 to 10 (Siegler & Ramani 2008: linear, not
// circular). The child taps the spinner (1 or 2), then taps each square the frog hops to; every square says its number.
// A tap on the wrong square only gets a gentle hint. Reaching 10 finishes the level.
import { el, img, say, later, EN, TI, shell, topBottom, idle } from './common.js';
import { WORDS } from './katak-logic.js';
import { BOARD, spin, stepTo } from './peta-logic.js';

const cap = w => w[0].toUpperCase() + w.slice(1);

export function jejak(goHub, tahap) {
  const S = shell('jejak', 'Kembali ke peta', goHub, 0);
  let pos = 0, target = 0, phase = 'spin';
  S.root.dataset.pos = '0';
  S.stage.append(el('div', { class: 'bank bank--full' }));
  const board = el('ol', { class: 'board', 'aria-label': 'Papan nombor 1 hingga 10' });
  const squares = Array.from({ length: BOARD }, (_, i) => el('li', {}, el('button', { class: 'sq', type: 'button', 'data-sq': i + 1, 'aria-label': `Petak ${i + 1}`, onclick: () => hop(i + 1) }, el('b', { text: String(i + 1) }))));
  board.append(...squares);
  const frog = el('div', { class: 'jfrog', 'aria-hidden': 'true' }, img(EN + 'frog_idle.png'));
  const dial = el('div', { class: 'dial', 'aria-hidden': 'true' }, el('b', { text: '?' }), el('i'));
  const spinBtn = el('button', { class: 'btn btn--go spin', type: 'button', 'data-act': 'spin', onclick: doSpin }, 'Putar');
  const pad = el('div', { class: 'spinpad' }, dial, spinBtn);
  const start = el('div', { class: 'jstart', 'aria-hidden': 'true' }, img(TI + 'bush.png'));
  S.stage.append(board, pad);
  S.stage.style.setProperty('--top', Math.ceil(topBottom() + 10) + 'px');
  board.prepend(el('li', { class: 'home' }, start));
  place();
  const intro = 'Putar, kemudian ketik petak untuk katak melompat!';
  S.setRepeat(intro); say(intro);
  // no tap: the hand shows the spinner, or the next square to hop to
  idle(() => (phase === 'spin' ? { at: spinBtn, line: 'Ketik Putar!' } : phase === 'hop' ? { at: squares[pos].firstChild, line: `Lompat ke petak ${WORDS[pos + 1]}.` } : {}));

  function place() {   // the frog sits on its square (or at the start bush before the first hop)
    const host = pos ? squares[pos - 1].firstChild : start;
    host.append(frog);
    squares.forEach((li, i) => { const b = li.firstChild; b.classList.toggle('is-past', i + 1 <= pos); b.classList.toggle('is-next', phase === 'hop' && i + 1 === pos + 1); });
  }
  function doSpin() {
    if (phase !== 'spin') return;
    const n = spin(); target = stepTo(pos, n); phase = 'hop';
    S.root.dataset.target = String(target); S.root.dataset.phase = 'hop';
    dial.querySelector('b').textContent = String(n);
    dial.querySelector('i').replaceChildren(...Array.from({ length: n }, () => el('span')));
    spinBtn.disabled = true;
    const line = n === 1 ? 'Satu! Lompat satu petak.' : 'Dua! Lompat dua petak.';
    S.setRepeat(line); say(line); place();
  }
  function hop(sq) {
    if (phase !== 'hop') { if (phase === 'spin') say('Putar dulu!'); return; }
    if (sq !== pos + 1) {   // not the next square: nothing is wrong, just show where to go
      const b = squares[pos].firstChild; b.classList.remove('is-wiggle'); void b.offsetWidth; b.classList.add('is-wiggle');
      say(`Lompat ke petak ${WORDS[pos + 1]}.`); return;
    }
    pos = sq; S.root.dataset.pos = String(pos); say(cap(WORDS[pos]) + '!');
    frog.classList.remove('is-hop'); void frog.offsetWidth; frog.classList.add('is-hop');
    if (pos < target) { place(); return; }
    phase = pos >= BOARD ? 'done' : 'spin'; S.root.dataset.phase = phase; place();
    if (phase === 'done') { later(() => { say('Hebat! Katak sampai ke sepuluh!'); tahap.finish(S.root); }, 900); return; }
    later(() => { spinBtn.disabled = false; dial.querySelector('b').textContent = '?'; dial.querySelector('i').replaceChildren(); S.setRepeat('Putar lagi!'); say(`Katak di petak ${WORDS[pos]}. Putar lagi!`); spinBtn.focus({ preventScroll: true }); }, 700);
  }
}
