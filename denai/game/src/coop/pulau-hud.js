// Ekspedisi Berdua: the DOM layer over the canvas. Top bar (pause, level, relics, timer, talk), toasts, the Aksi hint,
// the learn card at level start, the pause menu, the five talk phrases, the partner/ping arrows at the screen edge,
// votes (both players choose where to go next) and the results card. Styles: coop.css (.pulau-*).
import { geometry, HUB } from './pulau/world.js';
import * as Prog from './pulau/progress.js';
import { net } from './net.js';

export const EMOTES = [{ text: 'Sini!' }, { text: 'Tunggu' }, { text: 'Jom!' }, { text: 'Tolong!' }, { text: 'Bagus!' }];
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v === null || v === undefined || v === false) continue; if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
};
const btn = (text, onclick, cls = 'btn btn--primary btn--block', act = null) => el('button', { class: cls, type: 'button', 'data-act': act, onclick: (e) => { e.stopPropagation(); onclick(); } }, text);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ACT_NAME = { door: 'Masuk pintu', lever: 'Tarik tuas', anchor: 'Turunkan', post: 'Tanglung', winch: 'Tarik tali' };

export class Hud {
  constructor(s) {
    this.s = s; this.modal = null; this.pingAt = null; this.capShown = false; this.toastT = null;
    const geo = s.geo, hub = s.isHub;
    document.getElementById('pulau-hud')?.remove();
    this.root = el('div', { id: 'pulau-hud', class: 'pulau' + (window.IS_TOUCH ? ' is-touch' : ''), 'data-level': s.levelId });
    this.relicEl = el('b', { class: 'pulau-relic', 'aria-label': 'Relik' }, '★ 0/' + geo.relics.length);
    this.timeEl = el('b', { class: 'pulau-time', 'aria-label': 'Masa' }, '0:00');
    this.talk = el('div', { class: 'pulau-talk', hidden: '' }, EMOTES.map((e, i) => btn(`${i + 1} · ${e.text}`, () => { this.talk.hidden = true; s.emote(i); }, 'pulau-say', 'say' + i)));
    this.top = el('div', { class: 'pulau-top' },
      btn('☰', () => this.menu(), 'pulau-icon', 'pause'),
      el('div', { class: 'pulau-title' }, el('span', { class: 'pulau-n', text: hub ? 'Pulau Kembar' : `Tahap ${geo.n}` }), el('span', { class: 'pulau-name', text: hub ? 'Pilih pintu bersama' : geo.name })),
      hub ? el('b', { class: 'pulau-time', text: `${Prog.minutesLeft(Prog.load())} min lagi` }) : el('div', { class: 'pulau-stats' }, this.relicEl, this.timeEl),
      btn('💬', () => { this.talk.hidden = !this.talk.hidden; }, 'pulau-icon', 'talk'));
    this.bannerEl = el('div', { class: 'pulau-banner', role: 'status', hidden: '' });
    this.toastEl = el('div', { class: 'pulau-toast', role: 'status', 'aria-live': 'polite', hidden: '' });
    this.hintEl = el('div', { class: 'pulau-hint', hidden: '' });
    this.chipEl = el('div', { class: 'berdua-chip pulau-chip', role: 'status' });
    this.arrow = el('div', { class: 'pulau-arrow', hidden: '' }, el('span', { class: 'pulau-arrow-tip' }), el('b', { text: 'P' + (net.seat === 1 ? 2 : 1) }));
    this.pingArrow = el('div', { class: 'pulau-arrow is-ping', hidden: '' }, el('span', { class: 'pulau-arrow-tip' }), el('b', { text: '!' }));
    this.root.append(this.top, this.talk, this.bannerEl, this.toastEl, this.hintEl, this.chipEl, this.arrow, this.pingArrow);
    document.body.append(this.root);
    this.chip();
  }
  get busy() { return !!this.modal; }
  destroy() { clearTimeout(this.toastT); this.root.remove(); }
  banner(t) { this.bannerEl.textContent = t; this.bannerEl.hidden = !t; }
  toast(t, action) {
    if (!t) return; clearTimeout(this.toastT);
    this.toastEl.replaceChildren(...[el('span', { text: t }), action ? btn(action.text, () => { this.toastEl.hidden = true; action.fn(); }, 'btn btn--primary pulau-toast-btn', 'toast-act') : null].filter(Boolean));
    this.toastEl.hidden = false; this.toastT = setTimeout(() => { this.toastEl.hidden = true; }, action ? 6000 : 2600);
  }
  relics(n, total) { this.relicEl.textContent = `★ ${n}/${total}`; this.relicEl.classList.toggle('is-full', n >= total && total > 0); }
  hint(n) {
    const on = !!n && !this.modal; this.hintEl.hidden = !on; if (!on) return;
    const t = (window.IS_TOUCH ? 'AKSI' : 'E') + ' · ' + (ACT_NAME[n.kind] || 'Guna');
    if (this.hintEl.textContent !== t) this.hintEl.textContent = t;
  }
  chip() {
    const s = this.s, q = s.partner, st = net.status;
    const partner = !q || q.gone ? 'menunggu rakan' : q.connected === false ? 'rakan terputus' : 'rakan ada';
    this.chipEl.textContent = st === 'connected' ? `P${net.seat} · ${net.room || ''} · ${partner}` : st === 'lost' || st === 'disconnected' ? 'Menyambung semula…' : st === 'refused' ? 'Bilik ditutup' : '…';
    this.chipEl.dataset.state = st !== 'connected' || !q || q.gone || q.connected === false ? 'warn' : 'ok';
  }
  tick(now) {
    const s = this.s;
    if (!s.isHub) { const t = mmss(s.timeMs / 1000); if (this.timeEl.textContent !== t) this.timeEl.textContent = t; this.timeEl.classList.toggle('is-late', s.geo.target && s.timeMs / 1000 > s.geo.target); }
    const q = s.partner;
    this.edge(this.arrow, q && !q.gone && q.here !== false ? { x: q.x, y: q.y - 40 } : null);
    if (this.pingAt && now > this.pingAt.until) this.pingAt = null;
    this.edge(this.pingArrow, this.pingAt);
  }
  // an arrow at the screen edge pointing at something the camera does not show
  edge(a, p) {
    if (!p || this.modal) { a.hidden = true; return; }
    const cam = this.s.cameras.main, v = cam.worldView, k = this.s.game.canvas.getBoundingClientRect().width / this.s.scale.width * cam.zoom;
    const sx = (p.x - v.x) * k, sy = (p.y - v.y) * k, W = window.innerWidth, H = window.innerHeight, m = 36;
    if (sx > 0 && sx < W && sy > 0 && sy < H) { a.hidden = true; return; }
    const cx = W / 2, cy = H / 2, dx = sx - cx, dy = sy - cy, f = Math.min((W / 2 - m) / Math.abs(dx || 1e-6), (H / 2 - m) / Math.abs(dy || 1e-6));
    a.hidden = false; a.style.transform = `translate(${cx + dx * f}px, ${cy + dy * f}px)`;
    a.firstChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  }

  // ── cards ──
  open(card, name) {
    this.close(); this.talk.hidden = true; this.hintEl.hidden = true;
    this.modal = el('div', { class: 'pulau-veil', 'data-card': name }, card);
    this.root.append(this.modal); this.s.menuOpen = true;
    window.TOUCH_SHOW && window.TOUCH_SHOW(false);
    const f = card.querySelector('button'); f && f.focus({ preventScroll: true });
  }
  close() { if (!this.modal) return; this.modal.remove(); this.modal = null; this.s.menuOpen = false; if (!this.s.done || this.s.leaving) window.TOUCH_SHOW && window.TOUCH_SHOW(true); }
  learn(geo) {
    if (!geo.learn || this.s.done) return;
    this.open(el('section', { class: 'pulau-card', 'aria-label': 'Kerjasama baharu' },
      el('p', { class: 'pulau-kicker', text: `Tahap ${geo.n} · ${geo.name}` }),
      el('h2', { text: 'Kerjasama baharu' }),
      el('p', { class: 'pulau-learn', text: geo.learn }),
      geo.line ? el('p', { class: 'pulau-line', text: geo.line }) : null,
      el('p', { class: 'pulau-fine', text: 'Gerak · lompat · AKSI (E). Bercakap: 💬 atau kekunci 1–5. Tanda tempat: klik (atau tekan lama) pada skrin.' }),
      btn('Mula!', () => this.close(), 'btn btn--primary btn--lg btn--block', 'start')), 'learn');
  }
  menu() {
    if (this.modal) { if (this.modal.dataset.card === 'menu' || this.modal.dataset.card === 'learn') this.close(); return; }
    const s = this.s;
    this.open(el('section', { class: 'pulau-card', 'aria-label': 'Jeda' },
      el('h2', { text: 'Jeda' }),
      el('p', { class: 'pulau-fine', text: 'Permainan rakan terus berjalan.' }),
      btn('Sambung', () => this.close(), 'btn btn--primary btn--lg btn--block', 'resume'),
      btn('Kembali ke titik mula', () => { this.close(); s.respawnHome(); }, 'btn btn--secondary btn--block', 'home'),
      s.isHub ? null : btn('Kembali ke Pulau', () => { this.close(); s.vote(HUB); this.toast('Menunggu rakan setuju kembali ke Pulau…'); }, 'btn btn--secondary btn--block', 'hub'),
      btn('Keluar bilik', () => { this.close(); s.leaveRoom(); }, 'btn btn--ghost btn--block', 'leave')), 'menu');
  }
  vote(level) {
    const name = level === HUB ? 'Pulau' : `Tahap ${geometry(level).n}: ${geometry(level).name}`;
    const mark = this.modal && this.modal.querySelector(`[data-go="${level}"]`);
    if (mark) { mark.classList.add('is-voted'); mark.textContent = `${mark.dataset.label} (rakan pilih ini)`; return; }
    this.toast(`Rakan mahu ke ${name}.`, { text: 'Ikut', fn: () => this.s.vote(level) });
  }
  results(r) {
    const s = this.s, starRow = el('p', { class: 'pulau-stars', 'aria-label': `${r.stars} bintang` }, [0, 1, 2].map((i) => el('span', { class: i < r.stars ? 'on' : '', text: '★' })));
    const go = (level, label, cls) => { const b = btn(label, () => { s.vote(level); b.classList.add('is-mine'); b.textContent = `${label} · menunggu rakan…`; }, cls, 'go'); b.dataset.go = level; b.dataset.label = label; return b; };
    const card = el('section', { class: 'pulau-card is-results', 'aria-label': 'Tahap selesai' },
      el('p', { class: 'pulau-kicker', text: `Tahap ${r.n} · ${r.name}` }),
      el('h2', { text: r.n === 6 ? 'Ekspedisi berjaya!' : 'Berjaya berdua!' }),
      starRow,
      el('ul', { class: 'pulau-res' },
        el('li', {}, el('span', { text: 'Tamat bersama' }), el('b', { text: '★' })),
        el('li', {}, el('span', { text: `Relik ${r.relics}/${r.total}` }), el('b', { text: r.relics >= 3 ? '★' : '–' })),
        el('li', {}, el('span', { text: `Masa ${mmss(r.time)} (sasaran ${mmss(r.target)})` }), el('b', { text: r.target && r.time <= r.target ? '★' : '–' }))),
      el('p', { class: 'pulau-earn', 'data-res-earn': r.gems, text: `+${r.gems} permata` }),
      r.cap ? el('p', { class: 'pulau-fine', text: 'Masa main berdua hari ini sudah habis. Rehat dulu, jumpa esok!' }) : null,
      !r.cap && r.next ? go(r.next, `Tahap seterusnya: ${geometry(r.next).name}`, 'btn btn--primary btn--lg btn--block') : null,
      !r.cap ? go(HUB, 'Kembali ke Pulau', 'btn btn--secondary btn--block') : null,
      btn('Keluar bilik', () => { this.close(); s.leaveRoom(); }, 'btn btn--ghost btn--block', 'leave'));
    this.open(card, 'results');
    for (const [seat, lv] of Object.entries(s.votes)) if (+seat !== net.seat) this.vote(lv);
  }
  capOver() {
    this.capShown = true; const s = this.s;
    this.open(el('section', { class: 'pulau-card', 'aria-label': 'Masa habis' },
      el('h2', { text: 'Masa hari ini habis' }),
      el('p', { class: 'pulau-learn', text: 'Kamu sudah main berdua 30 minit hari ini. Rehatkan mata, jumpa esok!' }),
      btn('Keluar bilik', () => { this.close(); s.leaveRoom(); }, 'btn btn--primary btn--lg btn--block', 'leave')), 'cap');
  }
}
