// "Pilih watak kamu" (Pakej A): on the first play the player chooses one of the five characters, all free. The title card's
// mascot taps open it again. Cosmetic only: it changes nothing in play or answers.
import { h, sfx } from './dom.js';
import { SKINS, load, save, pick } from '../learn/shop.js';

/** art(frame): data URL of a 'chars' atlas frame. onDone(): back to the title card (the choice is saved). */
export function pickScreen(art, onDone, { first = true } = {}) {
  let chosen = load().skin;
  const cards = SKINS.map(it => h('button', { class: 'pick-card' + (it.id === chosen ? ' is-on' : ''), type: 'button', 'data-skin': it.id, 'aria-pressed': String(it.id === chosen),
    onclick: e => { chosen = it.id; root.querySelectorAll('.pick-card').forEach(b => { const on = b.dataset.skin === chosen; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      big.src = art(`character_${it.who}_front`); name.textContent = it.name; try { sfx('tap'); } catch (err) { /* sound optional */ } } },
    h('img', { src: art(`character_${it.who}_front`), alt: '' }), h('span', { text: it.name })));
  const cur = SKINS.find(s => s.id === chosen) || SKINS[0];
  const big = h('img', { class: 'pick-big', src: art(`character_${cur.who}_front`), alt: '' }), name = h('b', { class: 'pick-name', text: cur.name });
  const done = () => { save(pick(load(), chosen)); onDone(); };
  const root = h('main', { class: 'screen screen--splash pick', 'aria-labelledby': 'pick-title', 'data-screen': 'pick' },
    h('div', { class: 'pick-in' },
      h('h1', { id: 'pick-title', text: first ? 'Pilih watak kamu' : 'Tukar watak' }),
      h('div', { class: 'pick-stage' }, big, name),
      h('div', { class: 'pick-row', role: 'group', 'aria-label': 'Watak' }, cards),
      h('button', { class: 'btn btn--primary btn--lg btn--block pick-go', type: 'button', 'data-act': 'pick-go', onclick: done }, first ? 'Jom main' : 'Simpan'),
      h('p', { class: 'pick-note', text: 'Boleh tukar bila-bila masa: ketik watak di skrin utama.' })));
  return root;
}
