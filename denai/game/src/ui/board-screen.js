// Papan mata (weekly board), opened from the title card. Owner decision M8: it counts correct answers this week (effort,
// not speed), shows generated nicknames only, and starts again every Monday 00:00 Malaysian time. Players without an account are on
// it too, under a nickname the server makes from this device's id.
import { h } from './dom.js';
import { DenaiIcons } from './icons.js';
import * as API from '../net/api.js';

const icon = (name, fill) => DenaiIcons.make(name, { fill: !!fill });
const MEDAL = ['🥇', '🥈', '🥉'];

/** onBack: back to the title card. onAccount: open the Akaun screen (to register). */
export function boardScreen({ onBack, onAccount }) {
  const root = h('main', { class: 'screen screen--canvas screen--tab', 'aria-labelledby': 'lb-title', 'data-screen': 'board' });
  const head = h('header', { class: 'tabhead' },
    h('button', { class: 'btn btn--ghost btn--icon', type: 'button', 'data-act': 'back', 'aria-label': 'Kembali ke skrin permulaan', onclick: onBack }, icon('arrow-left')),
    h('h1', { id: 'lb-title', text: 'Papan mata minggu ini' }));
  const body = h('div', { class: 'stack lb' }, h('p', { class: 'muted', 'data-act': 'lb-loading', text: 'Memuatkan…' }));
  root.replaceChildren(head, body);
  (async () => {
    await API.flushBoard();
    const r = API.available() ? await API.board() : { ok: false, data: { error: 'no_api' } };
    const parts = [h('p', { class: 'lb-how', text: 'Setiap jawapan betul = 1 mata. Papan bermula semula setiap Isnin.' })];
    if (!r.ok) parts.push(h('p', { class: 'card muted', 'data-act': 'lb-off', text: r.data.error === 'no_api' ? 'Papan mata tidak tersedia di sini.' : 'Tidak dapat sambung ke pelayan. Cuba lagi nanti.' }));
    else {
      const { top, me } = r.data;
      if (me) parts.push(h('section', { class: 'card lb-me', 'data-act': me.guest ? 'lb-guest' : 'lb-me' }, h('b', { text: me.nick }),
        h('span', { text: me.rank ? `Tempat #${me.rank} · ${me.score} mata` : me.shown ? `${me.score} mata · jawab soalan untuk masuk papan` : `${me.score} mata · nama tidak dipaparkan (tukar di Akaun)` }),
        me.guest ? h('span', { class: 'muted lb-guest-note', text: 'Nama ini dijana untuk peranti ini. Daftar akaun (ibu bapa) untuk simpan kemajuan di telefon lain.' }) : null,
        me.guest ? h('button', { class: 'btn btn--secondary', type: 'button', 'data-act': 'lb-register', onclick: onAccount }, 'Akaun') : null));
      else parts.push(h('section', { class: 'card lb-me', 'data-act': 'lb-join' }, h('span', { text: 'Jawab soalan dalam permainan untuk masuk papan.' }),
        h('button', { class: 'btn btn--primary', type: 'button', 'data-act': 'lb-register', onclick: onAccount }, 'Akaun')));
      parts.push(top.length
        ? h('ol', { class: 'lb-list', 'data-act': 'lb-list' }, top.map(t => h('li', { class: 'card lb-row' + (t.me ? ' is-me' : ''), 'data-rank': t.rank },
          h('span', { class: 'lb-rank', text: MEDAL[t.rank - 1] || '#' + t.rank }), h('span', { class: 'lb-nick', text: t.nick }), h('span', { class: 'lb-score', text: t.score + ' mata' }))))
        : h('p', { class: 'card muted', 'data-act': 'lb-empty', text: 'Belum ada mata minggu ini. Jadilah yang pertama!' }));
    }
    parts.push(h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'back-bottom', onclick: onBack }, 'Kembali'));
    body.replaceChildren(...parts);
  })();
  return root;
}
