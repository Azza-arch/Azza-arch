// Akaun (parent account) screen, opened from the title card. Owner decision M7: the parent registers (behind the parent
// gate) with a name and one contact, phone or email; no password. The recovery code is shown once and moves the account
// to another phone. The child only gets a generated nickname for the board. Progress then saves to the cloud by itself.
import { h, modal } from './dom.js';
import { DenaiIcons } from './icons.js';
import { parentGate } from './shop-screen.js';
import * as API from '../net/api.js';

const icon = (name, fill) => DenaiIcons.make(name, { fill: !!fill });
export const TERMS = '/denai/terma/';
const ERR = { parent: 'Tulis nama ibu bapa (2 hingga 60 huruf).', contact: 'Tulis nombor telefon bimbit (cth. 012-345 6789) atau emel.', consent: 'Sila tanda persetujuan.',
  recovery: 'Kod pemulihan ada 12 huruf dan nombor.', not_found: 'Kod pemulihan tidak dijumpai. Semak semula.', slow_down: 'Terlalu banyak cubaan. Cuba lagi sebentar.',
  network: 'Tidak dapat sambung ke pelayan. Semak internet dan cuba lagi.', no_api: 'Pelayan akaun tidak tersedia di sini.' };
export const errText = r => ERR[(r && r.data && r.data.error) || 'network'] || 'Ada masalah. Cuba lagi.';

function dialog(id, title, ...kids) {
  const el = h('div', { class: 'dialog dialog--pause dialog--form', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id, tabindex: '-1', 'data-dialog': id }, h('h2', { id, text: title }), ...kids);
  const m = modal(el, () => {}); m.scrim.classList.add('scrim--pause');
  const f = el.querySelector('input, button'); f && f.focus({ preventScroll: true });
  return { el, m };
}
const field = (label, input, hint) => h('label', { class: 'field' }, h('span', { class: 'field__label', text: label }), input, hint ? h('span', { class: 'field__hint', text: hint }) : null);

/** The recovery code, shown once after registering. */
function showRecovery(code, done) {
  const copy = h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'copy-code', onclick: async () => { try { await navigator.clipboard.writeText(code); copy.textContent = 'Disalin ✓'; } catch (e) { copy.textContent = 'Salin sendiri kod di atas'; } } }, 'Salin kod');
  const d = dialog('rec-title', 'Simpan kod pemulihan',
    h('p', { class: 'pause-sub', text: 'Kod ini untuk sambung akaun di telefon atau komputer lain. Ia hanya ditunjuk sekali. Tangkap layar atau tulis di tempat selamat.' }),
    h('p', { class: 'rec-code', 'data-recovery': code, text: code }),
    h('div', { class: 'pause-actions' }, copy, h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'rec-done', onclick: () => { d.m.close(); done(); } }, 'Saya dah simpan')));
}

function registerForm(done) {
  const parent = h('input', { class: 'input', name: 'parent', autocomplete: 'name', maxlength: '60', required: true });
  const contact = h('input', { class: 'input', name: 'contact', autocomplete: 'tel', inputmode: 'email', maxlength: '120', required: true, placeholder: '012-345 6789 atau emel' });
  const consent = h('input', { type: 'checkbox', name: 'consent' }), lb = h('input', { type: 'checkbox', name: 'lb', checked: true });
  const err = h('p', { class: 'form-err', role: 'alert' });
  const send = h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'submit', 'data-act': 'reg-send' }, 'Daftar');
  const form = h('form', { class: 'form', novalidate: true },
    field('Nama ibu bapa / penjaga', parent),
    field('Telefon bimbit atau emel', contact, 'Untuk urusan pembelian dan bantuan sahaja. Tiada iklan.'),
    h('label', { class: 'check' }, lb, h('span', { text: 'Tunjuk nama samaran anak (cth. "Arnab Biru 42") di Papan mata. Nama sebenar tidak pernah dipaparkan.' })),
    h('label', { class: 'check' }, consent, h('span', {}, 'Saya ibu bapa atau penjaga (18 tahun ke atas) dan setuju nama serta telefon/emel ini disimpan untuk akaun DENAI, pembelian dan bantuan, seperti dalam ', h('a', { href: TERMS + '#privasi', target: '_blank', rel: 'noopener', 'data-act': 'terms-link' }, 'Terma & Privasi'), '. Boleh dipadam bila-bila masa di skrin Akaun.')),
    err, h('div', { class: 'pause-actions' }, send, h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'reg-cancel', onclick: () => d.m.close() }, 'Batal')));
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    if (!consent.checked) { err.textContent = ERR.consent; return; }
    send.disabled = true; send.textContent = 'Mendaftar…';
    const r = await API.register({ parent: parent.value, contact: contact.value, lb: lb.checked });
    send.disabled = false; send.textContent = 'Daftar';
    if (!r.ok) { err.textContent = errText(r); return; }
    d.m.close(); showRecovery(r.data.recovery, done);
  });
  const d = dialog('reg-title', 'Daftar akaun ibu bapa', form);
}

function restoreForm(done) {
  const code = h('input', { class: 'input input--code', name: 'recovery', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '20', placeholder: 'XXXX-XXXX-XXXX' });
  const err = h('p', { class: 'form-err', role: 'alert' });
  const send = h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'submit', 'data-act': 'restore-send' }, 'Sambung');
  const form = h('form', { class: 'form', novalidate: true },
    h('p', { class: 'pause-sub', text: 'Kemajuan di awan akan menggantikan kemajuan di peranti ini. Peranti lama akan dilog keluar.' }),
    field('Kod pemulihan', code), err,
    h('div', { class: 'pause-actions' }, send, h('button', { class: 'btn btn--ghost btn--block', type: 'button', onclick: () => d.m.close() }, 'Batal')));
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = ''; send.disabled = true;
    const r = await API.restore(code.value); send.disabled = false;
    if (!r.ok) { err.textContent = errText(r); return; }
    d.m.close(); done(r.pulled);
  });
  const d = dialog('restore-title', 'Ada kod pemulihan?', form);
}

function confirmBox(title, text, yes, act) {
  const d = dialog('cf-title', title, h('p', { class: 'pause-sub', text }),
    h('div', { class: 'pause-actions' },
      h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'cf-yes', onclick: () => { d.m.close(); act(); } }, yes),
      h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'cf-no', onclick: () => d.m.close() }, 'Batal')));
}

const ago = ms => { if (!ms) return 'belum'; const m = Math.round((Date.now() - ms) / 60e3); return m < 1 ? 'baru sahaja' : m < 60 ? `${m} min lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`; };

/**
 * onBack: back to the title card. onReload: the cloud copy replaced local progress (restore), so the game restarts.
 * exportJSON: optional, a copy of the local profile as a file (kept for the parent's own records).
 */
export function accountScreen({ onBack, onReload, exportJSON }) {
  const root = h('main', { class: 'screen screen--canvas screen--tab', 'aria-labelledby': 'acc-title', 'data-screen': 'account' });
  let info = null, status = '';
  const refresh = async () => { if (!API.signedIn()) return render(); const r = await API.me(); info = r.ok ? r.data : null; render(); };
  const sync = async () => { status = 'Menyegerak…'; render(); const s = await API.syncNow(); if (s === 'pulled') return onReload(); status = s === 'error' ? 'Gagal menyegerak. Cuba lagi.' : ''; render(); };
  const doExport = () => { const blob = new Blob([exportJSON()], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(blob), download: 'denai-kemajuan.json' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  function render() {
    const a = API.account(), up = API.available();
    const head = h('header', { class: 'tabhead' },
      h('button', { class: 'btn btn--ghost btn--icon', type: 'button', 'data-act': 'back', 'aria-label': 'Kembali ke skrin permulaan', onclick: onBack }, icon('arrow-left')),
      h('h1', { id: 'acc-title', text: 'Akaun' }));
    const body = a ? [
      h('section', { class: 'card acc-card', 'data-signed-in': '1' },
        h('div', { class: 'acc-who' }, icon('user'), h('div', {}, h('h2', { 'data-nick': a.nick, text: a.nick }), h('p', { class: 'muted', text: 'Nama samaran di Papan mata' }))),
        h('p', { class: 'acc-sync', 'data-act': 'sync-status', text: status || `☁ Disimpan di awan · ${ago(API.lastSync())}` }),
        h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'sync', onclick: sync }, 'Segerakkan sekarang')),
      info ? h('label', { class: 'card check acc-lb' }, h('input', { type: 'checkbox', 'data-act': 'lb-toggle', checked: info.lb, onchange: async e => { const r = await API.setBoard(e.target.checked); if (r.ok) info.lb = e.target.checked; else e.target.checked = info.lb; } }),
        h('span', { text: 'Tunjuk nama samaran di Papan mata' })) : null,
      info && info.claims && info.claims.length ? h('section', { class: 'card acc-claims' }, h('h2', { text: 'Pembelian' }),
        h('ul', {}, info.claims.map(c => h('li', { 'data-claim': c.code, 'data-status': c.status }, h('b', { text: c.code }), ` · RM${(c.amount / 100).toFixed(2)} · `,
          h('span', { class: 'badge ' + (c.status === 'approved' ? 'badge--mastery' : c.status === 'pending' ? 'badge--review' : 'badge--locked'), text: c.status === 'approved' ? 'Diluluskan' : c.status === 'pending' ? 'Menunggu' : 'Ditolak' }))))) : null,
      h('p', { class: 'muted acc-note', text: 'Kod pemulihan diperlukan untuk masuk semula di peranti lain. Ia tidak boleh ditunjuk lagi.' }),
      h('div', { class: 'acc-actions' },
        exportJSON ? h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'export', onclick: doExport }, 'Salinan fail kemajuan') : null,
        h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'signout', onclick: () => confirmBox('Log keluar?', 'Kemajuan kekal di awan. Untuk masuk semula, guna kod pemulihan.', 'Log keluar', () => { API.signOut(); info = null; render(); }) }, 'Log keluar dari peranti ini'),
        h('button', { class: 'btn btn--ghost btn--block acc-danger', type: 'button', 'data-act': 'delete', onclick: () => parentGate(() => confirmBox('Padam akaun?', 'Akaun, nama, telefon/emel, kemajuan di awan, mata papan dan pembelian dipadam selamanya. Kemajuan di peranti ini kekal.', 'Padam selamanya', async () => { const r = await API.deleteAccount(); status = r.ok ? '' : errText(r); info = null; render(); })) }, 'Padam akaun dan data'))]
      : [
        h('section', { class: 'card acc-card' },
          h('h2', { text: 'Simpan kemajuan di awan' }),
          h('ul', { class: 'acc-why' }, ['Sambung main di telefon atau komputer lain', 'Masuk Papan mata mingguan', 'Beli DENAI Penuh dan gaya di Kedai'].map(t => h('li', {}, icon('check'), t))),
          up ? h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'button', 'data-act': 'register', onclick: () => parentGate(() => registerForm(refresh)) }, 'Daftar (ibu bapa)')
            : h('p', { class: 'muted', 'data-act': 'no-api', text: ERR.no_api }),
          up ? h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'restore', onclick: () => restoreForm(pulled => (pulled ? onReload() : refresh())) }, 'Ada kod pemulihan?') : null),
        h('p', { class: 'muted acc-note', text: 'Tanpa akaun, DENAI tetap boleh dimainkan. Kemajuan disimpan di peranti ini sahaja.' }),
        exportJSON ? h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'export', onclick: doExport }, 'Salinan fail kemajuan') : null];
    root.replaceChildren(head, h('div', { class: 'stack acc' }, ...body, h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'back-bottom', onclick: onBack }, 'Kembali')));
  }
  render(); refresh();
  return root;
}
