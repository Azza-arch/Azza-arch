// PLANET ROSAK · kiraan tanpa nama, Cabar kawan, dan satu soalan selepas pusingan.
// Yang dihantar: nombor rawak peranti, nama kejadian, dan tanda pautan (?dari=threads). Tiada nama, akaun atau alamat. Lihat workers/denai-api/src/rosak.js.
// Tiada yang dihantar kalau pelayar meminta tidak dijejak, kalau tiada simpanan, atau di luar haziqbuilds.com dan pakej edaran (ujian setempat: ?api=http://127.0.0.1:8787).
// Fail ini juga dipakai oleh halaman depan /denai/, yang hanya mengira lawatan.
'use strict';
(() => {
  const q = new URLSearchParams(location.search), T = window.PR_T || ((s) => s), PAUTAN = `https://haziqbuilds.com/denai/${T.kini === 'en' ? 'en/' : ''}?dari=kawan`, KUNCI = 'planet-rosak-kira', REHAT = 7 * 864e5;
  const setempat = ['localhost', '127.0.0.1'].includes(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q.get('api') || '') ? q.get('api') : '';
  const TEMPAT = window.PR_TEMPAT;   // hanya dalam pakej untuk laman lain, lihat edaran/bina-edaran.mjs
  const server = location.hostname === 'haziqbuilds.com' || TEMPAT ? 'https://denai-api.syhaziqdev.workers.dev' : setempat;
  const jangan = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || navigator.webdriver && !setempat;

  // Satu simpanan kecil dalam peranti: { id, dari, tanya }. Tanpa simpanan, setiap lawatan akan nampak seperti orang baru, jadi jangan kira.
  let d = null;
  if (server && !jangan) try {
    d = JSON.parse(localStorage.getItem(KUNCI)) || {};
    if (!/^[a-f0-9]{32}$/.test(d.id)) d = { id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) => v.toString(16).padStart(2, '0')).join(''), dari: ((q.get('dari') || '').toLowerCase().match(/^[a-z0-9-]{1,20}$/) || [q.has('bilik') ? 'bilik' : TEMPAT ? TEMPAT.nama : ''])[0], tanya: 0 };
    localStorage.setItem(KUNCI, JSON.stringify(d));
  } catch (e) { d = null; }
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { /* tiada simpanan */ } };
  // text/plain: tiada permintaan tambahan sebelum setiap kiraan. Gagal bermaksud kiraan itu hilang; permainan tak pernah menunggu
  function hantar(o) { if (d) try { fetch(server + '/api/rosak', { method: 'POST', keepalive: true, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ d: d.id, dari: d.dari, ...o }) }).catch(() => {}); } catch (e) { /* pelayar lama */ } }
  const kira = (e, ramai, b) => hantar({ e, ...(ramai ? { r: 1 } : {}), ...(b === undefined ? {} : { b }) });   // b: bintang yang dah selamat ketika runtuh

  // Salin teks. Sesetengah laman menutup papan klip untuk game dalam bingkai, jadi cara lama dicuba selepas itu
  async function salin(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* cuba cara lama */ }
    const k = document.activeElement, i = document.createElement('textarea'); i.value = t; i.readOnly = true; i.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* tak disokong */ } i.remove(); if (k && k.focus) k.focus(); return ok;
  }

  // Sejauh mana pemain pergi: 0 bintang pertama diangkat, 1 hingga 5 bintang keberapa yang selamat. Sekali sahaja setiap kali halaman dibuka
  const dah = new Set(), tahap = (n) => { if (dah.has(n)) return; dah.add(n); hantar({ e: 'tahap', n }); };

  const jam = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const ayat = (h) => T(h.menang ? `${h.ramai ? 'Kami' : 'Aku'} selamatkan ${h.bank} bintang dalam ${jam(h.t)} di Planet Rosak. Boleh lagi laju?` : `Lombong runtuh! ${h.ramai ? 'Kami' : 'Aku'} dapat ${h.bank} daripada ${h.nc} bintang di Planet Rosak. Boleh buat lagi baik?`);

  // Keputusan sebagai gambar segi empat sama, dilukis dengan gambar permainan sendiri
  function kad(h) {
    return new Promise((siap) => {
      const [img, peta] = K.aset ? K.aset() : []; if (!img || !peta) return siap(null);
      const c = document.createElement('canvas'), g = c.getContext('2d'), Z = c.width = c.height = 1080, s = (n, x, y, z) => { const r = peta[n]; if (r) g.drawImage(img, ...r, x, y, z, z); };
      const langit = g.createLinearGradient(0, 0, 0, 800); for (const [i, w] of (h.menang ? ['#86a9d6', '#dfe9e2'] : ['#8f4f5c', '#f0b06f']).entries()) langit.addColorStop(i, w); g.fillStyle = langit; g.fillRect(0, 0, Z, Z);
      const jubin = 120; for (let y = 800; y < Z; y += jubin) for (let x = 0; x < Z; x += jubin) s(y === 800 ? 'terrain_sand_block_top' : 'terrain_sand_block_center', x - 1, y - (y > 800 ? 1 : 0), jubin + 2);
      ['pink', 'yellow', 'purple', 'green'].forEach((w, i) => s(`character_${w}_${h.menang ? 'jump' : 'front'}`, 70 + i * 240, h.menang ? 545 - (i % 2) * 40 : 582, 220));
      const b = h.nc === 5 ? 150 : 190; for (let i = 0; i < h.nc; i++) { g.globalAlpha = i < h.bank ? 1 : 0.28; s('star', Z / 2 + (i - h.nc / 2) * b, 250, b); } g.globalAlpha = 1;
      g.textAlign = 'center'; g.lineJoin = 'round'; g.fillStyle = '#fff'; g.strokeStyle = '#2b1d1a'; const tulis = (t, y, z, w = 12) => { g.font = `700 ${z}px Fredoka, sans-serif`; g.lineWidth = w; g.strokeText(t, Z / 2, y); g.fillText(t, Z / 2, y); };
      tulis('Planet Rosak', 150, 116, 18); tulis(T(h.menang ? `Selamat dalam ${jam(h.t)}` : 'Lombong runtuh'), 515, 68); tulis('haziqbuilds.com/denai', 985, 60);
      c.toBlob((f) => siap(f && new File([f], 'planet-rosak.png', { type: 'image/png' })), 'image/png');
    }).catch(() => null);
  }
  async function cabar(h, gambar, b) {
    const text = `${ayat(h)} ${PAUTAN}`, dah = (t) => { kira('kongsi', h.ramai); if (t) b.textContent = T(t); };
    try {
      const f = await gambar; if (navigator.share && document.body.classList.contains('touch')) { await navigator.share(f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f], text } : { text }); return dah(); }
    } catch (e) { if (e.name === 'AbortError') return; }   // pemain batalkan. Ralat lain: salin sahaja
    if (await salin(text)) dah('Dah disalin'); else b.textContent = T('Tak dapat disalin');
  }

  const el = (t, o = {}, ...anak) => { const e = Object.assign(document.createElement(t), o); e.append(...anak); return e; };
  const butang = (t, f, go) => { const b = el('button', { type: 'button', textContent: T(t), className: go ? 'go' : '' }); b.addEventListener('click', () => { f(b); if (b.isConnected) b.blur(); }); return b; };   // blur: Space milik lompatan
  // Skrin menulis cadangan. Dibina di sini supaya wujud sebelum lombong.js mengumpul semua skrin
  let skrin = null, isi = null;
  if (document.getElementById('game')) {
    isi = el('input', { id: 'suara', type: 'text', maxLength: 200, autocomplete: 'off', placeholder: T('Contoh: lava laju sangat') }); isi.setAttribute('aria-labelledby', 'suara-t');
    const tutup = () => { isi.blur(); skrin.hidden = true; }, beri = () => { const t = isi.value.trim(); if (!t) return isi.focus(); hantar({ e: 'suara', t }); isi.value = ''; for (const s of document.querySelectorAll('.tamat .soal')) s.replaceChildren(T('Terima kasih, dah dihantar.')); tutup(); };
    for (const n of ['keydown', 'keyup']) isi.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Enter') beri(); if (n === 'keydown' && e.key === 'Escape') tutup(); });
    skrin = el('div', { className: 'screen penuh', id: 's-suara', hidden: true }, el('h1', { id: 'suara-t', textContent: T('Apa yang paling menyusahkan?') }), isi, el('p', { textContent: T('Jangan tulis nama, sekolah atau nombor telefon.') }), el('div', { className: 'btns' }, butang('Hantar', beri, true), butang('Tutup', tutup)));
    document.body.append(skrin);
  }

  const K = window.PR_KIRA = {
    kira, tahap, salin, aset: null,
    // Baris selepas pusingan. h: { menang, bank, nc, t (saat), ramai }
    tamat(h) {
      const gambar = kad(h), baris = el('div', { className: 'btns tamat' }, butang('Cabar kawan', (b) => cabar(h, gambar, b), true));
      if (d && Date.now() - (d.tanya || 0) > REHAT) {
        const soal = el('div', { className: 'soal' }, T('Nak main lagi dengan kawan?')); soal.setAttribute('role', 'group'); soal.setAttribute('aria-label', T('Nak main lagi dengan kawan?'));
        for (const [j, t] of [['nak', 'Nak'], ['mungkin', 'Mungkin'], ['tak', 'Tak']]) soal.append(butang(t, () => { hantar({ e: 'suara', j }); d.tanya = Date.now(); simpan(); soal.replaceChildren(T('Terima kasih!'), butang('Tulis cadangan', () => { skrin.hidden = false; isi.focus(); })); }));
        baris.append(soal);
      }
      return baris;
    },
  };
  kira(skrin ? 'buka' : 'lihat');
})();
