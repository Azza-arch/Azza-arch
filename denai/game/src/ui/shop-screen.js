// Kedai (shop) screen, opened from the title card. The permata wallet, the DENAI Penuh pass, then characters and jump trails.
// Characters and trails cost permata collected in the levels (owner decision M10): no money and no parent gate, a short
// confirm only. DENAI Penuh is the one thing bought with money and always goes through a parent gate (hold a button for
// 3 s). Then: test mode (preview, ?kedai=uji) grants for free; otherwise the parent needs an account and pays by transfer
// with a receipt (ui/pay-dialog.js, owner decision M6). An approved pass comes back from the server each time Kedai opens.
// Without a server: "Bayaran belum dibuka".
import { h, modal } from './dom.js';
import { DenaiIcons } from './icons.js';
import { CATALOG, load, save, owns, equip, rm, checkout, testMode, looks, mergeOwned, item, spend } from '../learn/shop.js';
import * as API from '../net/api.js';
import { payDialog } from './pay-dialog.js';
import { cleanStore, buyShield, localDate, SHIELD_PRICE, SHIELD_MAX } from '/denai/teka/teka-logic.js';

// Perisai streak (Pakej B): the Teka harian shield, also sold here (same store as the Teka page).
const TEKA = 'denai.teka.v1';
const tekaRead = () => { let raw = null; try { raw = JSON.parse(localStorage.getItem(TEKA) || 'null'); } catch (e) { raw = null; } return cleanStore(raw, localDate()); };
const tekaWrite = st => { try { localStorage.setItem(TEKA, JSON.stringify(st)); } catch (e) { /* private mode */ } };

const icon = (name, fill) => DenaiIcons.make(name, { fill: !!fill });
const HOLD_MS = 3000;
const GEM = 'assets/kenney/new-platformer-pack/Sprites/Tiles/Default/gem_blue.png';

/** Parent gate: hold the button for 3 s (pointer or Space/Enter). Calls ok() once, or nothing if cancelled. */
export function parentGate(ok) {
  let t = null, start = 0, raf = 0, done = false;
  const bar = h('span', { class: 'gate-fill' });
  const stop = () => { clearTimeout(t); cancelAnimationFrame(raf); t = null; bar.style.width = '0%'; };
  const go = () => { if (t || done) return; start = performance.now(); const step = () => { bar.style.width = Math.min(100, (performance.now() - start) / HOLD_MS * 100) + '%'; raf = requestAnimationFrame(step); }; step(); t = setTimeout(() => { done = true; stop(); m.close(); ok(); }, HOLD_MS); };
  const hold = h('button', { class: 'btn btn--primary btn--lg btn--block gate-hold', type: 'button', 'data-act': 'gate-hold' }, bar, h('span', { class: 'gate-label', text: 'Tekan dan tahan' }));
  hold.addEventListener('pointerdown', e => { e.preventDefault(); go(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => hold.addEventListener(k, stop));
  hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } });
  hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  hold.addEventListener('click', e => e.preventDefault());
  const el = h('div', { class: 'dialog dialog--pause dialog--gate', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gate-title', 'aria-describedby': 'gate-sub', tabindex: '-1', 'data-gate': '1' },
    h('h2', { id: 'gate-title', text: 'Untuk ibu bapa' }),
    h('p', { id: 'gate-sub', class: 'pause-sub', text: 'Tekan dan tahan butang ini selama 3 saat untuk teruskan pembelian.' }),
    h('div', { class: 'pause-actions' }, hold, h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'gate-cancel', onclick: () => { stop(); m.close(); } }, 'Batal')));
  const m = modal(el, () => stop()); m.scrim.classList.add('scrim--pause'); hold.focus({ preventScroll: true });
  return m;
}

function notice(title, text) {
  const el = h('div', { class: 'dialog dialog--pause', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'shop-n-title', tabindex: '-1', 'data-shop-notice': '1' },
    h('h2', { id: 'shop-n-title', text: title }), h('p', { class: 'pause-sub', text }),
    h('div', { class: 'pause-actions' }, h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'shop-ok', onclick: () => m.close() }, 'OK')));
  const m = modal(el, () => {}); m.scrim.classList.add('scrim--pause'); el.querySelector('button').focus({ preventScroll: true });
}

function confirmGems(it, have, ok) {
  const el = h('div', { class: 'dialog dialog--pause', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'shop-c-title', tabindex: '-1', 'data-shop-confirm': '1' },
    h('h2', { id: 'shop-c-title', text: `Tukar ${it.gems} permata?` }),
    h('p', { class: 'pause-sub', text: `${it.name} untuk ${it.gems} permata. Baki selepas ini: ${have - it.gems}.` }),
    h('div', { class: 'pause-actions' },
      h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'gems-ok', onclick: () => { m.close(); ok(); } }, 'Ya, tukar'),
      h('button', { class: 'btn btn--ghost btn--block', type: 'button', 'data-act': 'gems-cancel', onclick: () => m.close() }, 'Batal')));
  const m = modal(el, () => {}); m.scrim.classList.add('scrim--pause'); el.querySelector('button').focus({ preventScroll: true });
}

/**
 * art(frame): data URL of a frame of the 'chars' atlas (each character's picture in its card).
 * onBack: back to the title card.
 */
export function shopScreen(art, onBack) {
  let s = load(); const test = testMode(), pending = new Set();
  const root = h('main', { class: 'screen screen--canvas screen--tab', 'aria-labelledby': 'shop-title', 'data-screen': 'shop' });
  const buyGems = it => {
    if (s.gems < it.gems) return notice('Permata belum cukup', `Perlu ${it.gems - s.gems} permata lagi. Kutip permata dalam level dan habiskan level untuk menyimpannya.`);
    confirmGems(it, s.gems, () => { const r = spend(it.id, s); s = r.state; render(it.id); if (r.ok) notice('Siap!', `${it.name} kini milik kamu dan sedang dipakai.`); });
  };
  const buy = it => parentGate(async () => {
    if (!test && API.available() && !API.signedIn()) return notice('Perlu akaun ibu bapa', 'Daftar dulu di skrin Akaun (menu utama), kemudian kembali ke Kedai. Akaun juga menyimpan kemajuan di awan.');
    if (!test && API.signedIn()) return payDialog(it, () => { pending.add(it.id); render(it.id); });
    const r = await checkout(it.id);
    if (r.ok) { s = it.kind === 'pass' ? r.state : equip(r.state, it.id); save(s); render(it.id); notice('Terima kasih!', test ? `${it.name} diberi percuma (mod uji, tiada bayaran).` : `${it.name} kini milik kamu.`); }
    else if (r.reason === 'closed') notice('Bayaran belum dibuka', 'Pembelian akan dibuka tidak lama lagi. Tiada bayaran dibuat.');
  });
  const fromServer = async () => {   // items approved by the owner, and receipts still waiting
    if (!API.signedIn()) return;
    const r = await API.me(); if (!r.ok) return;
    const before = new Set(s.owned); s = mergeOwned(r.data.owned, s);
    pending.clear(); r.data.claims.filter(c => c.status === 'pending').forEach(c => pending.add(c.item));
    if (!root.isConnected) return;
    render(); const got = s.owned.filter(id => !before.has(id));
    if (got.length) notice('Pembelian diluluskan!', got.map(id => item(id).name).join(', ') + ' kini milik kamu. Terima kasih!');
  };
  const wear = it => { s = equip(s, it.id); save(s); render(it.id); };
  const wait = () => h('span', { class: 'badge badge--review', 'data-state': 'pending' }, 'Menunggu kelulusan');
  const action = it => {
    if (!owns(s, it.id) && pending.has(it.id)) return wait();
    if (it.kind === 'pass') return owns(s, it.id) ? h('span', { class: 'badge badge--mastery', 'data-state': 'owned' }, icon('check'), 'Dimiliki')
      : h('button', { class: 'btn btn--primary btn--block', type: 'button', 'data-act': 'buy', 'data-item': it.id, onclick: () => buy(it) }, 'Beli ' + rm(it.price));
    if (s[it.kind] === it.id) return h('span', { class: 'badge badge--progress', 'data-state': 'worn' }, icon('check'), 'Dipakai');
    if (owns(s, it.id)) return h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'wear', 'data-item': it.id, onclick: () => wear(it) }, 'Pakai');
    const short = s.gems < it.gems;
    return h('button', { class: 'btn btn--block ' + (short ? 'btn--secondary' : 'btn--primary'), type: 'button', 'data-act': 'buy-gems', 'data-item': it.id, 'aria-label': `${it.name}: ${it.gems} permata`, onclick: () => buyGems(it) },
      h('img', { class: 'gem-ic', src: GEM, alt: '' }), String(it.gems));
  };
  const look = it => it.kind === 'pet'
    ? h('div', { class: 'shop-pet' + (it.frames ? '' : ' is-none'), 'aria-hidden': 'true' }, it.frames ? h('img', { class: 'shop-art', src: art('enemies:' + it.frames[0]), alt: '' }) : null)
    : it.kind === 'skin'
    ? h('img', { class: 'shop-art', src: art(`character_${it.who}_front`), alt: '' })
    : h('div', { class: 'shop-trail', 'aria-hidden': 'true' }, h('img', { class: 'shop-art', src: art(`character_${looks(s).who}_jump`), alt: '' }),
      it.css ? h('span', { class: 'shop-dots' }, [10, 7, 5].map(d => h('i', { style: `width:${d}px;height:${d}px;background:${it.css};color:${it.css.startsWith('#') ? it.css : '#FFD93D'}` }))) : null);
  const card = it => h('li', { class: 'card shop-item' + (s[it.kind] === it.id ? ' is-worn' : ''), 'data-item': it.id },
    look(it), h('p', { class: 'shop-name', text: it.name }), action(it));
  const grid = (kind, title) => h('section', { class: 'shop-sec', 'aria-labelledby': 'sec-' + kind },
    h('h2', { id: 'sec-' + kind, text: title }), h('ul', { class: 'shop-grid' }, CATALOG.filter(c => c.kind === kind).map(card)));
  const shield = () => {
    const t = tekaRead(), full = t.shields >= SHIELD_MAX;
    const buyShieldNow = () => {
      const r = buyShield(tekaRead(), s);
      if (!r.ok) return r.reason === 'full' ? notice('Perisai penuh', `Kamu boleh simpan ${SHIELD_MAX} perisai sahaja.`) : notice('Permata belum cukup', `Perlu ${r.need} permata lagi.`);
      tekaWrite(r.store); s = { ...s, gems: r.wallet.gems }; save(s); s = load(); render('perisai'); notice('Perisai dibeli!', 'Jika kamu terlepas Teka harian sehari, streak kamu tidak putus.');
    };
    return h('section', { class: 'card shop-shield', 'data-item': 'perisai', 'aria-labelledby': 'sec-perisai' },
      h('div', { class: 'shop-shield__ic', 'aria-hidden': 'true' }, icon('shield', true)),
      h('div', {}, h('h2', { id: 'sec-perisai', text: 'Perisai streak' }),
        h('p', { class: 'muted', text: `Lindungi streak Teka harian bila terlepas sehari. Ada ${t.shields}/${SHIELD_MAX}.` })),
      full ? h('span', { class: 'badge badge--mastery', 'data-state': 'full' }, icon('check'), 'Penuh')
        : h('button', { class: 'btn ' + (s.gems < SHIELD_PRICE ? 'btn--secondary' : 'btn--primary'), type: 'button', 'data-act': 'buy-shield', 'aria-label': `Perisai streak: ${SHIELD_PRICE} permata`, onclick: buyShieldNow },
          h('img', { class: 'gem-ic', src: GEM, alt: '' }), String(SHIELD_PRICE)));
  };
  function render(focusId) {
    const pass = CATALOG.find(c => c.kind === 'pass');
    root.replaceChildren(
      h('header', { class: 'tabhead' },
        h('button', { class: 'btn btn--ghost btn--icon', type: 'button', 'data-act': 'back', 'aria-label': 'Kembali ke skrin permulaan', onclick: onBack }, icon('arrow-left')),
        h('h1', { id: 'shop-title', text: 'Kedai' })),
      h('div', { class: 'stack shop' },
        h('p', { class: 'shop-wallet', 'data-wallet': String(s.gems) }, h('img', { src: GEM, alt: '' }), h('strong', { text: String(s.gems) }), ' permata',
          h('span', { class: 'muted', text: 'Kutip permata dalam level untuk jejak, teman dan perisai.' })),
        test ? h('p', { class: 'shop-test', 'data-act': 'shop-test', text: 'Mod uji: pembelian diberi percuma, hanya di preview.' }) : null,
        h('section', { class: 'card shop-pass', 'data-item': pass.id },
          h('div', {}, h('h2', { text: pass.name }), h('p', { class: 'muted', text: pass.desc })), action(pass)),
        grid('skin', 'Watak'),
        grid('trail', 'Jejak lompat'),
        grid('pet', 'Teman'),
        shield(),
        h('p', { class: 'muted shop-note' }, 'Watak, jejak dan teman hanya untuk gaya dan hanya ditukar dengan permata, bukan wang. Semua watak bergerak sama; ia tidak mengubah permainan atau jawapan. ', h('a', { href: '/denai/terma/', target: '_blank', rel: 'noopener', 'data-act': 'terms-link' }, 'Terma, Privasi & Refund'), '.'),
        h('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-act': 'back-bottom', onclick: onBack }, 'Kembali')));
    const f = focusId && root.querySelector(`[data-item="${focusId}"] button, [data-item="${focusId}"] .badge`); f && f.focus && f.focus({ preventScroll: true });
  }
  render(); setTimeout(fromServer, 0);
  return root;
}
