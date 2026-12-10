// Main berdua: the room screen. Same canvas backdrop as the solo title (TitleScene), with a room card instead of the menu:
// create a room (and share its code or link) or join a friend's code. Energy is checked first, as for solo play.
// When both players are in the room, the level starts on both devices.
import { TitleScene } from '../runtime/scenes/title.js';
import { h, svg, mount, S } from '../ui/dom.js';
import { DenaiIcons } from '../ui/icons.js';
import { load as energyLoad, level as energyLevel, playMin, untilNext, fmtWait, ENERGY } from '../learn/energy.js';
import { energyOut } from '../ui/energy-dialog.js';
import { hasPass, looks } from '../learn/shop.js';
import { net } from './net.js';

const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
const WHY = { full: 'Bilik ini sudah ada 2 pemain.', missing: 'Bilik tidak ditemui. Semak kod, atau cipta bilik baharu.', exists: 'Kod bilik sudah digunakan. Cuba lagi.',
  level: 'Main berdua belum dibuka di pelayan. Cuba lagi nanti.', closed: 'Main berdua ditutup buat sementara.', version: 'Muat semula halaman ini.' };

export class CoopTitle extends TitleScene {
  init(data) { this.left = !!(data && data.left); this.starting = false; }
  create() {
    if (this.left && net.room) net.leave();
    this.off = net.on((m) => this.onNet(m)); this.events.once('shutdown', () => this.off && this.off());
    super.create();
  }
  cloud() {}   // the solo title's cloud sync is not needed here
  energyOk(then) {
    if (hasPass() || energyLevel(energyLoad(), Date.now()) >= 1) { then(); return; }
    energyOut({ play: () => this.energyOk(then), menu: () => {}, menuLabel: 'Kembali' });
  }
  showCard(view = 'menu', msg = '') {
    mount(this); if (this.hero) this.hero.setFrame(`character_${looks().who}_idle`);
    this.view = view;
    const pass = hasPass(), now = Date.now(), es = energyLoad(), ev = energyLevel(es, now), next = untilNext(es, now);
    const energy = h('div', { class: 'splash__energy' + (pass ? ' is-pass' : ev < 1 ? ' is-empty' : ''), role: 'status' },
      h('b', { class: 'splash__energy-n' }, DenaiIcons.make('zap', { fill: true }), pass ? '∞' : `${Math.floor(ev)}/${ENERGY.max}`),
      h('span', { class: 'splash__energy-t', text: pass ? 'Tenaga tanpa had · DENAI Penuh' : ev < 1 ? `Rehat dulu · +1 dalam ${fmtWait(next)}` : `± ${playMin(es, now)} min main` }));
    let body;
    if (view === 'wait') {
      const link = `${location.origin}${location.pathname}?bilik=${net.room}`;
      const copy = h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'copy', onclick: async (e) => { try { await navigator.clipboard.writeText(link); e.currentTarget.textContent = 'Pautan disalin ✓'; } catch { e.currentTarget.textContent = link; } } }, 'Salin pautan');
      body = [
        h('p', { class: 'berdua-step', text: `Kamu P${net.seat || 1}. Kongsi kod ini dengan rakan:` }),
        h('p', { class: 'berdua-code', 'data-code': net.room, 'aria-label': 'Kod bilik ' + [...net.room].join(' '), text: net.room }),
        copy,
        navigator.share ? h('button', { class: 'btn btn--secondary btn--block', type: 'button', onclick: () => navigator.share({ title: 'DENAI · Main berdua', text: `Jom main DENAI berdua. Kod bilik: ${net.room}`, url: link }).catch(() => {}) }, 'Kongsi') : null,
        h('p', { class: 'berdua-wait', role: 'status' }, h('span', { class: 'berdua-dot', 'aria-hidden': 'true' }), 'Menunggu rakan masuk…'),
        h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'cancel', onclick: () => { net.leave(); this.showCard(); } }, 'Batal'),
      ];
    } else if (view === 'busy') {
      body = [h('p', { class: 'berdua-wait', role: 'status' }, h('span', { class: 'berdua-dot', 'aria-hidden': 'true' }), msg || 'Menyambung…')];
    } else {
      const input = h('input', { id: 'berdua-room', class: 'berdua-input', maxlength: '6', placeholder: 'KOD', 'aria-label': 'Kod bilik rakan', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go' });
      input.addEventListener('input', () => { input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
      const join = (e) => { e && e.preventDefault(); const c = input.value.trim().toUpperCase(); if (!CODE_RE.test(c)) { this.showCard('menu', 'Kod bilik ialah 6 huruf atau nombor.'); return; } this.energyOk(() => this.join(c)); };
      body = [
        h('p', { class: 'splash__tag', text: 'Dua pemain, dua peranti. Setiap orang pegang tuil sendiri: kamu perlu bekerjasama untuk buka jalan.' }),
        energy,
        h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'create', onclick: () => this.energyOk(() => this.createRoom()) }, svg('play'), 'Cipta bilik'),
        h('form', { class: 'berdua-join', onsubmit: join }, input, h('button', { class: 'btn btn--secondary', type: 'submit', 'data-act': 'join' }, 'Sertai')),
        msg ? h('p', { class: 'berdua-err', role: 'alert', text: msg }) : null,
        h('p', { class: 'berdua-fine', text: 'Zon 1 Pinggir Hutan · nombor integer. Tenaga digunakan seperti main seorang. Watak dari Kedai kamu dilihat oleh rakan.' }),
        h('a', { class: 'btn btn--ghost btn--block', href: './', 'data-act': 'solo' }, 'Main seorang'),
      ];
    }
    this.card && this.card.remove();
    this.card = h('main', { class: 'screen screen--splash berdua', 'aria-label': 'Main berdua', 'data-screen': 'berdua', 'data-view': view },
      h('div', { class: 'splash' },
        h('div', { class: 'splash__art' }, h('h1', { class: 'wordmark' }, h('img', { class: 'wordmark__logo', src: '/denai/img/logo/mark.svg', alt: '' }), 'DENAI'), h('p', { class: 'berdua-kicker', text: 'Main berdua · Beta' })),
        h('div', { class: 'splash__cta' }, ...body)));
    this.card.querySelectorAll('.splash__cta > *').forEach((e, i) => e.style.setProperty('--i', i));   // buttons rise one after another, as on the solo title
    S.root.replaceChildren(this.card); S.current = 'title'; S.root.hidden = false;
    const f = this.card.querySelector(view === 'menu' ? '[data-act=create]' : 'button'); f && f.focus({ preventScroll: true });
    if (view === 'menu' && !this.autoTried) { this.autoTried = true; const q = new URLSearchParams(location.search).get('bilik'); if (q && CODE_RE.test(q.toUpperCase())) this.energyOk(() => this.join(q.toUpperCase())); }
  }
  async createRoom() {
    this.showCard('busy', 'Mencipta bilik…');
    try { const room = await net.newRoom(); net.connect(room, { create: true, look: looks().who }); }
    catch (e) { this.showCard('menu', /RATE/.test(e.message) ? 'Terlalu banyak bilik dicipta. Tunggu sebentar.' : 'Tidak dapat menghubungi pelayan. Semak internet dan cuba lagi.'); }
  }
  join(code) { this.showCard('busy', `Masuk bilik ${code}…`); net.connect(code, { look: looks().who }); }
  onNet(m) {
    if (m.t === '_STATUS' && m.status === 'refused') { this.showCard('menu', WHY[m.why] || 'Tidak dapat masuk bilik.'); return; }
    if (m.t === '_STATUS' && m.status === 'disconnected' && this.view === 'busy' && !net.seat) { this.showCard('menu', 'Tidak dapat menghubungi pelayan. Cuba lagi.'); net.leave(); return; }
    if (m.t === 'WELCOME') { if (!this.maybeStart(m.state)) this.showCard('wait'); return; }
    if (m.t === 'ROOM_STATE' && net.seat) this.maybeStart(m);
  }
  maybeStart(rs) {
    if (!rs || !rs.phase || !rs.phase.started || this.starting) return false;
    const me = (rs.players || []).find(p => p.seat === net.seat); if (!me) return false;
    this.starting = true; this.card && this.card.remove(); this.card = null; S.current = null; S.root.hidden = true;
    this.scene.start('Arena', { fresh: true, at: { x: me.x, y: me.y }, state: rs });
    return true;
  }
}
