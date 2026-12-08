// "Kemajuan saya" (P2c). One card per skill with its mastery level, plus the adventure record. Built only from the app's existing
// screen, tab header, card, badge, progress-bar and stat styles (zip shell.js vocabulary). Read-only: it changes nothing.
// What it shows is exactly the evaluated record (src/learn/mastery.js); nothing is estimated or invented.
import { h, svg, fmt } from './dom.js';
import { DenaiIcons } from './icons.js';

const LEVEL = { belum: ['Belum', 'badge--locked'], mencuba: ['Mencuba', 'badge--practiced'], faham: ['Faham', 'badge--progress'], mahir: ['Mahir', 'badge--mastery'] };
const RANK = { belum: 0, mencuba: 1, faham: 2, mahir: 3 };
const CONF = { low: 'rendah', medium: 'sederhana', high: 'tinggi' };
const NEXT = {
  belum: 'Jawab soalan gerbang untuk bermula.',
  mencuba: 'Untuk Faham: betul pada cubaan pertama, tanpa petunjuk, bagi 3 soalan berbeza (sekurang-kurangnya satu soalan sederhana).',
  faham: 'Untuk Mahir: 5 soalan terkini betul pada cubaan pertama, termasuk satu soalan sukar, pada sekurang-kurangnya 2 hari berbeza.',
  mahir: 'Teruskan ulang kaji supaya kekal mahir.',
};
const MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const dmy = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };
const mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
const icon = (name, fill) => DenaiIcons.make(name, { fill: !!fill });

function skillCard(s) {
  const [label, cls] = LEVEL[s.level] || LEVEL.belum, r = RANK[s.level] || 0;
  return h('section', { class: 'card prog-skill', 'aria-labelledby': 'sk-' + s.skill, 'data-skill': s.skill, 'data-level': s.level },
    h('div', { class: 'prog-skill__head' },
      h('h2', { id: 'sk-' + s.skill, text: s.title }),
      h('span', { class: 'badge ' + cls, 'data-level-badge': s.level }, r === 3 ? icon('star', true) : null, label)),
    h('div', { class: 'progress prog-meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '3', 'aria-valuenow': String(r), 'aria-valuetext': label, 'aria-label': 'Tahap ' + s.title },
      h('span', { style: `width:${Math.round(r / 3 * 100)}%` })),
    h('ol', { class: 'prog-steps', 'aria-hidden': 'true' }, ['Mencuba', 'Faham', 'Mahir'].map((t, i) => h('li', { class: r > i ? 'is-on' : '', text: t }))),
    h('p', { class: 'prog-next', text: NEXT[s.level] || NEXT.belum }),
    h('ul', { class: 'prog-facts' },
      h('li', {}, `Keyakinan: ${CONF[s.confidence] || 'rendah'} · ${s.distinctTried} soalan berbeza dicuba`),
      s.prerequisiteTitle ? h('li', {}, 'Asas yang dicadangkan: ' + s.prerequisiteTitle) : null,
      s.reviewDue ? h('li', { 'data-review-due': s.reviewDue }, (s.overdue ? 'Ulang kaji tertunggak sejak ' : 'Ulang kaji seterusnya: ') + dmy(s.reviewDue)) : null,
      s.carriedOver ? h('li', { 'data-carried': '1' }, 'Ada rekod lama yang dibawa masuk. Rekod itu dipaparkan sahaja dan tidak dikira untuk Faham.') : null),
    h('div', { class: 'prog-badges' },
      s.needsReview ? h('span', { class: 'badge badge--review', 'data-needs-review': '1' }, 'Ulang kaji disyorkan') : null,
      s.candidate ? h('span', { class: 'badge badge--draft', 'data-draft': '1' }, 'Soalan draf, belum disemak guru') : null));
}

function adventureCard(g, key = 'grove', title = 'Pengembaraan: Lost Grove') {   // Phase 4: one card per map
  const best = g && g.best, hid = key === 'grove' ? 'adv-title' : 'adv-title-' + key;
  return h('section', { class: 'card', 'aria-labelledby': hid, 'data-adventure': key === 'grove' ? '1' : key },
    h('h2', { id: hid, text: title }),
    best ? h('div', { class: 'stats' },
      h('div', { class: 'stat', 'data-best-time': String(best.time) }, icon('trophy'), h('b', { text: mmss(best.time) }), h('span', { text: 'masa terbaik' })),
      h('div', { class: 'stat' }, icon('star', true), h('b', { text: `${best.stars} / 3` }), h('span', { text: 'bintang (larian terbaik)' })),
      h('div', { class: 'stat', 'data-runs': String(g.runs) }, icon('flag'), h('b', { text: String(g.runs) }), h('span', { text: 'kali tamat' })))
      : h('p', { class: 'muted', text: g && g.checkpoint ? 'Belum tamat. Kamu boleh sambung dari titik semak terakhir.' : 'Belum tamat. Mulakan dari skrin permulaan.' }));
}

// D4 (Phase 5): Taman Nombor, the early-learner area. Plays per game, Katak levels finished, and the numbers that come back more often.
function kidsCard(k) {
  const miss = m => Object.entries((m) || {}).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).map(([n]) => n);
  const again = [...new Set([...miss(k && k.lebah.miss), ...miss(k && k.kira.miss)])].slice(0, 4);
  return h('section', { class: 'card', 'aria-labelledby': 'kids-title', 'data-kids': '1' },
    h('h2', { id: 'kids-title', text: 'Taman Nombor' }),
    k ? [h('div', { class: 'stats' },
      h('div', { class: 'stat', 'data-katak': String(k.katak.done.length) }, icon('star', true), h('b', { text: `${k.katak.done.length} / 5` }), h('span', { text: 'tahap Katak makan lalat' })),
      h('div', { class: 'stat', 'data-lebah': String(k.lebah.plays) }, icon('flag'), h('b', { text: String(k.lebah.plays) }), h('span', { text: 'kali Tangkap Lebah' })),
      h('div', { class: 'stat', 'data-kira': String(k.kira.plays) }, icon('flag'), h('b', { text: String(k.kira.plays) }), h('span', { text: 'kali Ketik dan Kira' }))),
      h('p', { class: 'muted', 'data-again': again.join(',') , text: again.length ? 'Nombor yang akan keluar lebih kerap: ' + again.join(', ') : 'Tiada nombor yang perlu diulang.' })]
      : h('p', { class: 'muted', text: 'Belum dimain. Buka Taman Nombor dari skrin permulaan.' }));
}

// data = { skills: [...], grove: { best, runs, checkpoint }, denai, kids }; onBack() returns to the title card
export function progressScreen(data, onBack) {
  const skills = (data && data.skills) || [];
  return h('main', { class: 'screen screen--canvas screen--tab', 'aria-labelledby': 'scr-title', 'data-screen': 'progress' },
    h('header', { class: 'tabhead' },
      h('button', { class: 'btn btn--ghost btn--icon', type: 'button', 'data-act': 'back', 'aria-label': 'Kembali ke skrin permulaan', onclick: onBack }, icon('arrow-left')),
      h('h1', { id: 'scr-title', text: 'Kemajuan saya' })),
    h('div', { class: 'stack' },
      h('p', { class: 'muted prog-intro', text: fmt('Tahap setiap kemahiran dikira daripada jawapan kamu dalam permainan. Hanya jawapan betul pada cubaan pertama tanpa petunjuk dikira untuk Faham dan Mahir.') }),
      data && data.denai ? adventureCard(data.denai, 'denai', 'Pengembaraan: Denai 5 Zon') : null,
      adventureCard(data && data.grove),
      kidsCard(data && data.kids),
      skills.length ? skills.map(skillCard) : h('p', { class: 'muted', text: 'Tiada kemahiran dimuatkan.' }),
      h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'back-bottom', onclick: onBack }, 'Kembali')));
}
