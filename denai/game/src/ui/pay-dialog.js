// Pembayaran (owner decision M6): pay by bank transfer / DuitNow to the owner's account, then upload the receipt. The
// owner checks the bank and taps Lulus in Telegram; the item then arrives on the next visit to Kedai. The bank details come
// from the API (never written in the code). The receipt goes straight to the owner and is not kept by the server.
import { h, modal } from './dom.js';
import { rm } from '../learn/shop.js';
import * as API from '../net/api.js';
import { errText, TERMS } from './account-screen.js';

const MSG = { owned: 'Item ini sudah dimiliki.', pending: 'Ada 3 pembayaran masih menunggu kelulusan. Tunggu dulu ya.', receipt: 'Pilih gambar atau PDF resit.',
  receipt_type: 'Resit mesti gambar (JPG, PNG) atau PDF.', receipt_size: 'Fail resit terlalu besar (had 5 MB).', closed: 'Bayaran belum dibuka.' };

function shell(title, ...kids) {
  const el = h('div', { class: 'dialog dialog--pause dialog--form dialog--pay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pay-title', tabindex: '-1', 'data-pay': '1' }, h('h2', { id: 'pay-title', text: title }), ...kids);
  const m = modal(el, () => {}); m.scrim.classList.add('scrim--pause');
  return { el, m };
}

/** it: catalogue item. onSent(code): called after the receipt is sent. */
export async function payDialog(it, onSent) {
  const d = shell('Pembayaran', h('p', { class: 'pause-sub', text: 'Memuatkan…' }));
  const info = await API.payInfo();
  const close = h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'pay-cancel', onclick: () => d.m.close() }, 'Batal');
  if (!info.ok || !info.data.open) {
    d.el.replaceChildren(h('h2', { id: 'pay-title', text: 'Bayaran belum dibuka' }), h('p', { class: 'pause-sub', text: info.ok ? 'Pembelian akan dibuka tidak lama lagi. Tiada bayaran dibuat.' : errText(info) }), h('div', { class: 'pause-actions' }, close));
    close.focus(); return d;
  }
  const p = info.data, file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,application/pdf', 'data-act': 'pay-file', class: 'input' });
  const ref = h('input', { class: 'input', maxlength: '60', placeholder: 'Pilihan', 'data-act': 'pay-ref' });
  const err = h('p', { class: 'form-err', role: 'alert' });
  const copy = (txt, b) => async () => { try { await navigator.clipboard.writeText(txt.replace(/\s/g, '')); b.textContent = 'Disalin ✓'; } catch (e) { b.textContent = 'Salin sendiri'; } };
  const cbtn = h('button', { class: 'btn btn--secondary pay-copy', type: 'button', 'data-act': 'pay-copy' }, 'Salin'); cbtn.onclick = copy(p.account, cbtn);
  const send = h('button', { class: 'btn btn--primary btn--lg btn--block', type: 'submit', 'data-act': 'pay-send' }, 'Hantar resit');
  const form = h('form', { class: 'form', novalidate: true },
    h('p', { class: 'pay-item' }, h('b', { text: it.name }), h('span', { class: 'pay-amount', 'data-amount': it.price, text: rm(it.price) })),
    h('ol', { class: 'pay-steps' },
      h('li', {}, h('span', { text: `Pindahkan tepat ${rm(it.price)} (FPX, DuitNow atau pindahan bank) ke:` }),
        h('div', { class: 'pay-bank', 'data-act': 'pay-bank' }, h('span', { text: p.bank }), h('span', { text: p.name }), h('span', { class: 'pay-acc' }, h('b', { text: p.account }), cbtn))),
      h('li', {}, h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'Muat naik resit (gambar atau PDF)' }), file)),
      h('li', {}, h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'No. rujukan dalam resit' }), ref))),
    err,
    h('p', { class: 'muted pay-note' }, 'Pembelian diluluskan secara manual, biasanya dalam 24 jam. Item akan muncul di Kedai selepas diluluskan. Refund dalam 7 hari: ', h('a', { href: TERMS + '#refund', target: '_blank', rel: 'noopener', 'data-act': 'refund-link' }, 'Terma & Refund'), '.'),
    h('div', { class: 'pause-actions' }, send, close));
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const f = file.files && file.files[0]; if (!f) { err.textContent = MSG.receipt; return; }
    if (f.size > 5e6) { err.textContent = MSG.receipt_size; return; }
    send.disabled = true; send.textContent = 'Menghantar…';
    const r = await API.claim(it.id, f, ref.value);
    send.disabled = false; send.textContent = 'Hantar resit';
    if (!r.ok) { err.textContent = MSG[r.data && r.data.error] || errText(r); return; }
    const ok = h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'pay-ok', onclick: () => d.m.close() }, 'OK');
    d.el.replaceChildren(h('h2', { id: 'pay-title', text: 'Resit dihantar!' }),
      h('p', { class: 'pause-sub', text: 'Terima kasih. Kami akan semak dan luluskan, biasanya dalam 24 jam.' }),
      h('p', { class: 'rec-code', 'data-claim-code': r.data.code, text: r.data.code }),
      h('p', { class: 'muted pay-note', text: 'Simpan kod ini jika perlu bertanya. Status ada di skrin Akaun.' }), h('div', { class: 'pause-actions' }, ok));
    ok.focus(); onSent && onSent(r.data.code);
  });
  d.el.replaceChildren(h('h2', { id: 'pay-title', text: 'Pembayaran' }), form);
  file.focus({ preventScroll: true });
  return d;
}
