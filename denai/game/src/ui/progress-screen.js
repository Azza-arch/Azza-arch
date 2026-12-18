// "Kemajuan saya" (P2c, reworked in Fasa D). A summary, then each Tingkatan: its worlds (levels done, skill level) and, folded,
// the skill details. Built only from the app's existing
// screen, tab header, card, badge, progress-bar and stat styles (zip shell.js vocabulary). Read-only: it changes nothing.
// What it shows is exactly the evaluated record (src/learn/mastery.js); nothing is estimated or invented.
import { h, svg, fmt } from './dom.js';
import { DenaiIcons } from './icons.js';

const LEVEL = { belum: ['Belum', 'badge--locked'], mencuba: ['Mencuba', 'badge--practiced'], faham: ['Faham', 'badge--progress'], mahir: ['Mahir', 'badge--mastery'] };
const RANK = { belum: 0, mencuba: 1, faham: 2, mahir: 3 };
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

// The worlds (Fasa D owner ask: progress by Tingkatan and world, not a long list of cards). Each world: its eight levels as a strip,
// its skill's level as a chip. The skills a world does not carry (Tingkatan 1 has more skills than worlds) follow as plain rows.
const FORM_NAME = { 1: 'Tingkatan 1', 2: 'Tingkatan 2', 3: 'Tingkatan 3' };
function worldRow(w, i, lv, sk) {
  const done = Object.keys(lv || {}).length, [label, cls] = LEVEL[(sk && sk.level) || 'belum'];
  return h('li', { class: 'kj-world', 'data-world': String(i + 1), style: `--wc:${w.color || '#2A8417'}` },
    h('span', { class: 'kj-world__n', 'aria-hidden': 'true', text: String(i + 1) }),
    h('div', { class: 'kj-world__main' },
      h('div', { class: 'kj-world__head' }, h('b', { text: w.name }), sk ? h('span', { class: 'badge ' + cls, 'data-world-level': sk.level }, label) : null),
      h('span', { class: 'kj-world__skill', text: sk ? sk.title : '' }),
      h('ol', { class: 'kj-levels', 'aria-label': `${w.name}: ${done} daripada 8 tahap siap` }, Array.from({ length: 8 }, (_, n) => h('li', { class: lv && lv[n + 1] ? 'is-on' : '' })))));
}
function skillRow(s) {
  const [label, cls] = LEVEL[s.level] || LEVEL.belum, r = RANK[s.level] || 0;
  return h('li', { class: 'kj-skill', 'data-skill': s.skill, 'data-level': s.level },
    h('div', { class: 'kj-skill__head' }, h('b', { text: s.title }), h('span', { class: 'badge ' + cls, 'data-level-badge': s.level }, r === 3 ? icon('star', true) : null, label)),
    h('div', { class: 'progress prog-meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '3', 'aria-valuenow': String(r), 'aria-valuetext': label, 'aria-label': 'Tahap ' + s.title },
      h('span', { style: `width:${Math.round(r / 3 * 100)}%` })),
    h('p', { class: 'kj-skill__next', text: NEXT[s.level] || NEXT.belum }),
    s.needsReview || s.reviewDue || s.carriedOver ? h('p', { class: 'kj-skill__note' },
      s.needsReview ? h('span', { class: 'badge badge--review', 'data-needs-review': '1' }, 'Ulang kaji disyorkan') : null,
      s.reviewDue ? h('span', { 'data-review-due': s.reviewDue }, (s.overdue ? 'Ulang kaji tertunggak sejak ' : 'Ulang kaji seterusnya: ') + dmy(s.reviewDue)) : null,
      s.carriedOver ? h('span', { 'data-carried': '1' }, 'Ada rekod lama (dipaparkan sahaja).') : null) : null);
}

// data = { skills: [...], worlds: [{ name, form, skill, color }], lv: { world: { level: stars } }, grove, kids }; onBack() returns to the title card
export function progressScreen(data, onBack) {
  const skills = (data && data.skills) || [], worlds = (data && data.worlds) || [], lv = (data && data.lv) || {}, bySkill = new Map(skills.map(s => [s.skill, s]));
  const worldsDone = worlds.filter((w, i) => Object.keys(lv[i] || {}).length >= 8).length, levelsDone = worlds.reduce((n, w, i) => n + Object.keys(lv[i] || {}).length, 0);
  const strong = skills.filter(s => RANK[s.level] >= 2).length;
  const forms = [...new Set([...worlds.map(w => w.form || 1), ...skills.map(s => s.form || 1)])].sort();
  const usedSkills = new Set(worlds.map(w => w.skill));
  return h('main', { class: 'screen screen--canvas screen--tab', 'aria-labelledby': 'scr-title', 'data-screen': 'progress' },
    h('header', { class: 'tabhead' },
      h('button', { class: 'btn btn--ghost btn--icon', type: 'button', 'data-act': 'back', 'aria-label': 'Kembali ke skrin permulaan', onclick: onBack }, icon('arrow-left')),
      h('h1', { id: 'scr-title', text: 'Kemajuan saya' })),
    h('div', { class: 'stack' },
      h('div', { class: 'kj-sum', 'data-summary': '1' },
        h('div', { 'data-worlds-done': String(worldsDone) }, h('b', { text: `${worldsDone}/${worlds.length}` }), h('span', { text: 'dunia siap' })),
        h('div', { 'data-levels-done': String(levelsDone) }, h('b', { text: `${levelsDone}/${worlds.length * 8}` }), h('span', { text: 'tahap siap' })),
        h('div', { 'data-strong': String(strong) }, h('b', { text: `${strong}/${skills.length}` }), h('span', { text: 'kemahiran difahami' }))),
      forms.map(f => {
        const ws = worlds.map((w, i) => [w, i]).filter(([w]) => (w.form || 1) === f), extra = skills.filter(s => (s.form || 1) === f && !usedSkills.has(s.skill));
        return h('section', { class: 'kj-form', 'aria-labelledby': 'kj-f' + f, 'data-form': String(f) },
          h('h2', { id: 'kj-f' + f, text: FORM_NAME[f] || 'Tingkatan ' + f }),
          ws.length ? h('ol', { class: 'kj-worlds' }, ws.map(([w, i]) => worldRow(w, i, lv[i], bySkill.get(w.skill)))) : null,
          h('details', { class: 'kj-more' }, h('summary', { text: 'Butiran kemahiran' }),
            h('ul', { class: 'kj-skills' }, [...ws.map(([w]) => bySkill.get(w.skill)).filter(Boolean), ...extra].map(skillRow))));
      }),
      h('p', { class: 'muted prog-intro', text: fmt('Faham dan Mahir dikira daripada jawapan betul pada cubaan pertama, tanpa petunjuk.') }),
      data && data.grove && data.grove.best ? adventureCard(data.grove) : null,
      data && data.kids ? kidsCard(data.kids) : null,
      h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'back-bottom', onclick: onBack }, 'Kembali')));
}
