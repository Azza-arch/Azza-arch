// PLANET ROSAK · main ramai, 2 hingga 4 orang. Hidup hanya bila alamat ada ?ramai atau ?bilik=KOD. Selain itu fail ini tak berbuat apa-apa.
// Setiap telefon menggerakkan wataknya sendiri, jadi lompatan tak pernah menunggu rangkaian.
// Setiap orang ada satu watak. Watak yang tiada pemain boleh diambil dengan mengetik mukanya.
// Tuan bilik (kerusi 0) mengira dunia: pintu, kunci, musuh, bom, tangga, lava. Tetamu menerima keadaan dunia itu.
// Bila dunia mengubah watak tetamu (cedera, dibaling, hati), tuan bilik menghantar "paksa": medan yang berubah sahaja, dengan nombor siri.
'use strict';
(() => {
  const q = new URLSearchParams(location.search); if (!q.has('ramai') && !q.has('bilik')) return;
  const VERSI = 1, KADAR = 1000 / 15, LEWAT = 90, KOD = /^[A-HJ-NP-Z2-9]{6}$/;
  const RUMAH = ['haziqbuilds.com', 'www.haziqbuilds.com'].includes(location.hostname);
  const SERVER = RUMAH ? 'https://planet-rosak.syhaziqdev.workers.dev' : `http://${location.hostname}:8788`;   // bukan dari alamat, supaya pautan orang lain tak boleh menukar server
  const jam = () => performance.now(), bulat = (v) => Math.round(v * 100) / 100, no = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a;

  // ---------- Skrin bilik ----------
  document.body.classList.add('ramai');
  const gaya = document.createElement('style'); gaya.textContent = `
    body.ramai :is(#keluar, #again, #teman, #help) { display: none !important; }
    body:has(#s-bilik:not([hidden])) .hud { display: none !important; }
    #s-bilik input { font: inherit; font-weight: 600; font-size: 22px; letter-spacing: .16em; text-transform: uppercase; width: 8.2em; min-height: 52px; padding: 6px 16px; border-radius: 28px; border: 3px solid #fff; background: #fff; color: var(--ink); }
    #s-bilik .kod { font-weight: 700; font-size: 44px; letter-spacing: .14em; line-height: 1; user-select: all; }
    #r-info { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); padding: 3px 12px; border-radius: 12px; background: rgba(30,18,20,.62); color: #fff; font-size: 15px; font-weight: 500; pointer-events: none; white-space: nowrap; }
    body:not(.touch) #r-info { bottom: 62px; }
    #crew button.orang { opacity: .5; }
    #r-bantu { position: absolute; right: max(18px, env(safe-area-inset-right)); bottom: 14px; display: flex; gap: 8px; touch-action: none; }
    body.touch #r-bantu { bottom: 122px; }
    #r-bantu button { min-height: 46px; padding: 4px 16px; border-radius: 23px; border: 2px solid rgba(255,255,255,.75); color: #fff; font-weight: 600; font-size: 16px; touch-action: none; background: linear-gradient(90deg, var(--biru) calc(var(--k, 0) * 100%), rgba(30,18,20,.62) 0); }
    #r-bantu kbd { font: inherit; background: var(--gold); color: var(--ink); border-radius: 6px; padding: 0 7px; margin-right: 6px; }
    body.touch #r-bantu kbd { display: none; }`;
  document.head.append(gaya);
  const skrin = document.createElement('div'); skrin.className = 'screen'; skrin.id = 's-bilik'; skrin.hidden = true; document.body.append(skrin);
  const info = document.createElement('div'); info.id = 'r-info'; info.className = 'hud'; info.hidden = true; document.body.append(info);
  // Tolong: tahan 3 saat bila tersangkut. Panggil: bawa watak yang tiada pemain ke tempat saya
  const kotak = document.createElement('div'), bTolong = document.createElement('button'), bPanggil = document.createElement('button'); kotak.id = 'r-bantu'; kotak.className = 'hud'; kotak.hidden = true;
  bTolong.innerHTML = '<kbd>R</kbd>Tolong'; bPanggil.innerHTML = '<kbd>F</kbd>Panggil'; bTolong.setAttribute('aria-label', 'Tolong, tahan tiga saat'); bPanggil.setAttribute('aria-label', 'Panggil watak yang tiada pemain'); kotak.append(bPanggil, bTolong); document.querySelector('.screen').before(kotak);
  const nota = document.createElement('p'); { const p = nota; const h = document.querySelector('#s-pause h1'); h.textContent = 'Menu'; h.after(p); }
  const el = (t, o = {}, ...anak) => { const e = Object.assign(document.createElement(t), o); e.append(...anak); return e; };
  function papar(tajuk, ...isi) { skrin.replaceChildren(el('h1', { textContent: tajuk }), ...isi); skrin.hidden = false; }
  const teks = (t) => el('p', { textContent: t }), butang = (t, f, go) => { const b = el('button', { textContent: t, className: go ? 'go' : '' }); b.addEventListener('click', f); return b; }, baris = (...b) => el('div', { className: 'btns' }, ...b);
  const RALAT = { VERSI: 'Versi permainan tak sama. Muat semula halaman ini.', KOD_DIGUNAKAN: 'Kod itu sedang digunakan. Cuba lagi.', TIADA_BILIK: 'Bilik itu tak ada. Semak kod, atau minta tuan bilik cipta semula.', PENUH: 'Bilik itu dah penuh.', SENYAP: 'Sambungan terputus terlalu lama.' };

  function lobi(pesan) {
    N.main = false; info.hidden = true;
    const i = el('input', { maxLength: 6, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'KOD', ariaLabel: 'Kod bilik' }), masuk = () => { const k = i.value.trim().toUpperCase(); if (KOD.test(k)) sambung(k, false); else lobi('Kod ada enam huruf atau nombor.'); };
    i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') masuk(); });
    papar('Main ramai', teks(pesan || 'Dua hingga empat orang, satu lombong. Seorang cipta bilik, yang lain masuk dengan kod.'), baris(butang('Cipta bilik', cipta, true), butang('Main seorang', () => { location.href = location.pathname; })), baris(i, butang('Masuk', masuk)));
  }
  async function cipta() {
    papar('Main ramai', teks('Mencipta bilik...'));
    try { const r = await fetch(SERVER + '/api/bilik'); if (!r.ok) throw 0; sambung((await r.json()).kod, true); } catch (e) { lobi('Server tak dapat dihubungi. Cuba lagi.'); }
  }
  function bilikTuan() {
    const url = `${location.origin}${location.pathname}?bilik=${kod}`, ada = kawan.size > 0;
    const salin = butang('Salin pautan', async () => { try { if (navigator.share && document.body.classList.contains('touch')) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); salin.textContent = 'Dah disalin'; } } catch (e) { /* pemain batalkan */ } });
    const mula = butang('Mula', mulaTuan, true); mula.disabled = !ada; mula.style.opacity = ada ? '' : '.45';
    papar('Bilik awak', el('div', { className: 'kod', textContent: kod }), teks(ada ? `${kawan.size + 1} orang dah ada. Boleh mula, atau tunggu lagi (paling ramai ${had}).` : 'Hantar kod atau pautan ini kepada kawan. Dua hingga empat orang boleh main.'), baris(mula, salin));
  }

  // ---------- Sambungan ----------
  let K = null, ws = null, kod = '', saya = 0, hb = 0, had = 4;
  const kawan = new Map();   // kerusi -> { w: watak, buf, siri, terima, paksa, aksi, asal }
  function sambung(k, baru) {
    putus(); kod = k; papar('Main ramai', teks('Menyambung...'));
    const s = ws = new WebSocket(`${SERVER.replace('http', 'ws')}/ws?kod=${k}&v=${VERSI}${baru ? '&cipta=1' : ''}`); let siap = false;
    s.onmessage = (e) => { if (s !== ws || e.data === 'hb') return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!Array.isArray(m)) return; if (m[0] === 'SIAP') siap = true; terima(m, s); };
    s.onclose = () => { if (s !== ws) return; putus(); lobi(siap ? saya ? 'Bilik ditutup, atau sambungan terputus.' : 'Sambungan terputus.' : 'Server tak dapat dihubungi. Cuba lagi.'); };
    hb = setInterval(() => { if (s.readyState === 1) s.send('hb'); }, 5000);
  }
  function putus() { clearInterval(hb); const s = ws; ws = null; kawan.clear(); if (s) s.close(); }
  const hantar = (o) => { if (ws && ws.readyState === 1 && ws.bufferedAmount < 65536) { ws.send(JSON.stringify(o)); return true; } return false; };
  function terima([k, m], s) {
    if (k === 'TOLAK') { putus(); return lobi(RALAT[m] || 'Tak dapat masuk.'); }
    if (k === 'SIAP') { saya = m.k; had = m.had; N.tamu = saya > 0; nota.textContent = `Permainan tetap berjalan untuk semua orang. Kod bilik: ${kod}`; if (N.tamu) papar('Dah masuk', teks('Menunggu tuan bilik mula.')); else bilikTuan(); return; }
    if (k === 'MASUK') { kawan.set(m, { w: -1, buf: rakaman(), siri: 1, terima: jam(), paksa: null, aksi: [] }); if (N.main) { sambut(m); semula(); K.hud(); } else bilikTuan(); return; }
    if (k === 'KELUAR' && m === 0) { putus(); return lobi('Tuan bilik dah keluar, jadi pusingan tamat.'); }
    if (k === 'KELUAR') { const g = kawan.get(m); kawan.delete(m); if (N.tamu || !g) return; if (!N.main) { if (!larian || !kawan.size) bilikTuan(); } else { if (g.w >= 0) lepaskan(K.S.players[g.w]); K.hud(); } return; }
    if (typeof k !== 'number' || !m || typeof m !== 'object') return;
    if (N.tamu) return k === 0 && dariTuan(m); const g = kawan.get(k); if (g) dariTetamu(g, m);
  }

  // ---------- Rakaman: kedudukan orang lain dimainkan sedikit lewat, supaya licin walaupun mesej tiba tak sekata ----------
  function selisih() { let o = null; return { catat(c) { const d = jam() - c; o = o === null || d < o || d > o + 1000 ? d : o + (d - o) * 0.002; }, kini: () => o === null ? 0 : jam() - o - LEWAT }; }
  function rakaman(sel = selisih()) {
    const l = [];
    return { sel, l, tolak(c, v) { const a = l[l.length - 1]; if (a && c <= a[0]) return; if (a && c - a[0] > 220) l.push([c - 70, a[1]]); l.push([c, v]); if (l.length > 24) l.splice(0, l.length - 24); },
      baca() { const t = sel.kini(); if (!l.length) return null; let i = l.length - 1; while (i > 0 && l[i][0] > t) i--; const a = l[i], b = l[i + 1]; if (!b || t <= a[0]) return { a: a[1], b: a[1], k: 0 }; const j = Math.hypot(b[1][0] - a[1][0], b[1][1] - a[1][1]) > 3; return { a: a[1], b: b[1], k: j ? 1 : (t - a[0]) / (b[0] - a[0]) }; } };
  }
  const antara = (o, r) => { o.x = r.a[0] + (r.b[0] - r.a[0]) * r.k; o.y = r.a[1] + (r.b[1] - r.a[1]) * r.k; };
  // Watak: [x, y, vx, vy, muka, bendera, hitT, hp, punch]
  const bungkus = (p) => [bulat(p.x), bulat(p.y), bulat(p.vx), bulat(p.vy), p.face < 0 ? -1 : 1, (p.ground ? 1 : 0) | (p.climb ? 2 : 0) | (p.cling ? 4 : 0) | (p.lift ? 8 : 0), bulat(p.hitT), p.hp, bulat(p.punch)];
  function buka(p, v, hati = true) { [, , p.vx, p.vy, p.face] = v; const b = v[5]; p.ground = !!(b & 1); p.climb = !!(b & 2); p.cling = !!(b & 4); p.lift = !!(b & 8); p.hitT = v[6]; if (hati) p.hp = v[7]; p.punch = v[8]; }

  // ---------- Tuan bilik ----------
  let akhir = 0, dulu = {}, gema = [], nid = 0; const idBenda = new WeakMap(), id = (o) => { let n = idBenda.get(o); if (!n) idBenda.set(o, n = ++nid); return n; };
  const semula = () => { dulu = {}; };   // hantar semula seluruh dunia pada mesej seterusnya
  let larian = 0;
  // Semua watak bebas dari mula, di tempat masing-masing dalam lombong. Dinding bata di tepi tasik dan sel Jurutera dah terbuka,
  // jadi tiada sesiapa terkurung menunggu orang lain
  function siapkan(S) {
    S.rakan = true; for (const p of S.players) p.lost = false; const [, , , j] = S.players;
    for (let y = 29; y < 32; y++) for (const x of [49, 50]) K.L[y][x] = '.'; { const d = S.doors[0]; d.open = S.levers[0].on = true; for (let y = d.y0; y <= d.y1; y++) K.L[y][d.x] = '.'; }
    Object.defineProperty(j, 'home', { get: () => S.doors[1].open || S.lava < 34 ? { x: 17, y: K.TOP } : { x: 83.5, y: 32 } });   // Bilik Mesin terputus dari khemah sehingga pintu timur dibuka
  }
  const diambil = () => [K.S.cur, ...[...kawan.values()].map((g) => g.w)];
  function mulaTuan() {
    if (!kawan.size) return; larian++; K.belajar(larian > 1); K.start({ kerja: false }); siapkan(K.S); N.main = true; info.hidden = false; gema = []; semula();
    for (const g of kawan.values()) g.w = -1; for (const k of [...kawan.keys()].sort()) sambut(k); K.hud(); if (kosong().length) pesan(TUKAR, 6);
  }
  const penuhkan = (p) => ({ x: p.x, y: p.y, vx: 0, vy: 0, hp: p.hp, hitT: 0, fly: 0, held: !!p.held, climb: !!p.climb, cling: false });
  function beri(g, i) { g.w = i; g.siri++; g.aksi = []; g.buf.l.length = 0; g.asal = null; g.paksa = penuhkan(K.S.players[i]); }
  function sambut(k) { const a = diambil(); beri(kawan.get(k), [k, 1, 2, 3, 0].find((i) => !a.includes(i))); }
  function lepaskan(p) { p.vx = 0; p.climb = p.cling = false; }
  function dariTetamu(g, m) {
    g.terima = jam(); if (Number.isFinite(m.g)) hantar({ g: m.g }); if (!N.main || g.w < 0) return;
    if (m.w !== undefined) { if ([0, 1, 2, 3].includes(m.w) && !diambil().includes(m.w)) { lepaskan(K.S.players[g.w]); beri(g, m.w); K.hud(); } return; }
    if (!Array.isArray(m.p) || m.p.length !== 9 || m.p.some((v) => !Number.isFinite(v)) || !Number.isFinite(m.c)) return;
    const catat = (v) => { if (Array.isArray(m.e)) for (const e of m.e.slice(0, 4)) if (Array.isArray(e) && g.aksi.length < 6) g.aksi.push([String(e[0]).slice(0, 24), [Math.sign(e[1]) || 0, Math.sign(e[2]) || 0], v]); };
    if (m.s !== g.siri) return catat(null);   // dihantar sebelum paksaan terakhir sampai kepadanya: kedudukannya basi, tapi tekanan butangnya tetap dikira
    const v = m.p; v[0] = no(v[0], 0.4, K.L[0].length - 0.4); v[1] = no(v[1], -2, K.L.length); v[2] = no(v[2], -30, 30); v[3] = no(v[3], -30, 30); v[4] = v[4] < 0 ? -1 : 1; v[5] &= 15; v[6] = no(v[6], 0, 1.3); v[8] = no(v[8], 0, 0.3);
    if (g.paksa) { g.paksa = null; g.buf.l.length = 0; }   // paksaan dah diterima: mula semula dari tempat barunya
    g.buf.sel.catat(m.c); g.buf.tolak(m.c, v);
    catat(v);
  }
  // Tetamu dah merasa cedera itu pada telefonnya. Di sini hanya hati, barang yang dibawa, dan akibatnya
  function cedera(p, d, lembut) {
    const { vx, vy, x, y, hitT } = p; p.hitT = 0; K.hurt(p, d || 1, lembut); if (p.x === x && p.y === y) Object.assign(p, { vx, vy, hitT });
  }
  // ---------- Bantuan: tiada tempat dalam lombong yang boleh memerangkap pemain selama-lamanya ----------
  const TUKAR = 'Tekan muka watak lain untuk bertukar.', kosong = () => { const l = N.tamu ? siapa : diambil(); return K.S.players.map((_, i) => i).filter((i) => !l.includes(i) && !K.S.players[i].lost); };
  let pesanan = '', pesanT = 0, tuan = 0; const pesan = (t, saat = 2.5) => { pesanan = t; pesanT = jam() + saat * 1000; };
  const muat = ([x, y]) => !K.hits(x, y, 0.38, 1.35) && y < K.S.lava - 2, larianAkhir = () => K.S.final && K.S.esc;
  function catatTapak() { for (const p of K.S.players) if (p.ground && !p.held && !p.lift && !K.wet(p) && K.tileAt(Math.floor(p.x), Math.floor(p.y - 0.1)) !== '^') p.tapak = [p.x, p.y]; }   // tempat selamat terakhir
  function pindah(p, x, y) {   // yang dibawa tinggal di situ
    if (p.held) K.release(p.held, 0, 0); if (p.carry) K.release(p, 0, 0); K.bits('star', p.x, p.y - 0.8, 6, 3, 6);
    Object.assign(p, { x, y, vx: 0, vy: 0, fly: 0, hitT: 0, climb: false, cling: false, lift: false, safe: [x, y], tapak: [x, y] }); K.bits('star', x, y - 0.8, 6, 3, 6); K.sfx('magic', 0.5, 1.2);
  }
  // Ke kawan yang paling dekat. Kalau dia di tempat yang sama, mungkin dia pun tersangkut: ke khemah
  function tolong(p) {
    if (larianAkhir() || p.tolongT > jam() - 2000) return; p.tolongT = jam();
    const l = N.orang().filter((q) => q !== p && q.tapak && !q.held && muat(q.tapak) && !(Math.abs(q.tapak[0] - p.x) < 6 && Math.abs(q.tapak[1] - p.y) < 1.6)).sort((a, b) => K.dist(...a.tapak, p.x, p.y) - K.dist(...b.tapak, p.x, p.y));
    if (l.length) pindah(p, ...l[0].tapak); else pindah(p, [22.5, 20.5, 18.5, 17][K.S.players.indexOf(p)], K.TOP);
  }
  function panggil(p) {
    const t = p.tapak; if (larianAkhir() || p.held || !t || K.dist(...t, p.x, p.y) > 3 || !muat(t)) return;
    for (const i of kosong()) { const q = K.S.players[i]; if (!q.held && K.dist(q.x, q.y, ...t) > 2.5) pindah(q, ...t); }
  }
  let tekanT = 0, jariT = false, jariP = false, dahT = false;
  bTolong.addEventListener('pointerdown', (e) => { e.preventDefault(); jariT = true; }); for (const n of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(n, () => { jariT = false; });
  bPanggil.addEventListener('pointerdown', (e) => { e.preventDefault(); jariP = true; }); for (const b of [bTolong, bPanggil]) b.addEventListener('contextmenu', (e) => e.preventDefault());
  function minta(n) { if (N.tamu) aksi.push([n, 0, 0]); else (n === 'Tolong' ? tolong : panggil)(K.me()); }
  function bantu() {   // butang, setiap bingkai
    const p = K.me(); kotak.hidden = larianAkhir(); bPanggil.hidden = !kosong().length; const f = jariP || K.tap('KeyF'), pegang = !kotak.hidden && (jariT || K.keys.has('KeyR')); jariP = false;
    if (f && !kotak.hidden && !bPanggil.hidden) { if (K.wet(p)) pesan('Naik ke darat dulu untuk memanggil.'); else minta('Panggil'); }
    if (!pegang) { if (tekanT && !dahT) pesan('Tahan Tolong 3 saat kalau tersangkut.'); tekanT = 0; dahT = false; } else if (!tekanT) tekanT = jam();
    const k = tekanT && !dahT ? Math.min(1, (jam() - tekanT) / 3000) : 0; bTolong.style.setProperty('--k', k); if (k === 1) { dahT = true; minta('Tolong'); }
    if (p.role.id === 'panjat' && K.tap('KeyE') && (K.action(p) || [])[0] === 'Kawan di bawah') pesan('Kawan masih di bawah tangga ini.');
  }
  const MEDAN = ['x', 'y', 'vx', 'vy', 'hp', 'hitT', 'fly', 'held', 'punch', 'climb', 'cling'];
  const potret = (p) => { const o = {}; for (const m of MEDAN) o[m] = p[m]; return o; };
  const N = window.PR_RAMAI = {
    tamu: false, main: false,
    pasang(k) { K = k; },
    sedia() { const k = (q.get('bilik') || '').toUpperCase(); if (KOD.test(k)) sambung(k, false); else lobi(); },
    orang: () => N.main && !N.tamu ? diambil().filter((i) => i >= 0).map((i) => K.S.players[i]) : [K.me()],
    perlu: () => (N.tamu ? siapa : diambil()).filter((i) => i >= 0),
    giliran() { const l = N.orang(); return l[Math.floor(Math.random() * l.length)]; },
    jauh: (p) => { const i = K.S.players.indexOf(p); return !p.held && [...kawan.values()].some((g) => g.w === i); },   // digerakkan oleh telefonnya sendiri
    gema(n, a) { if (!N.main || N.tamu || gema.length > 40) return; if (n === 'sfx') gema.push(['s', a[0], bulat(a[1]), bulat(a[2])]); else if (n === 'bits') gema.push(['b', a[0], bulat(a[1]), bulat(a[2]), a[3], bulat(a[4]), bulat(a[5])]); else gema.push(['a', a[0], a[1]]); },
    // Pemain lain yang masih memerlukan tangga ini untuk naik
    bawah(l, p) { const ada = N.tamu ? siapa : [tuan, ...[...kawan.values()].map((g) => g.w)]; return K.S.players.find((q, i) => q !== p && ada.includes(i) && !q.lost && !q.held && Math.abs(q.x - l.x - 0.5) < 8 && q.y > l.y0 + 1.6 && q.y < l.y1 + 2); },
    orangLain: (i) => N.main && i !== K.S.cur && (N.tamu ? siapa : diambil()).includes(i),
    tukar(i) {
      if (!N.main || i === K.S.cur || !K.S.players[i]) return; if (N.orangLain(i)) return K.sfx('bump', 0.3);
      if (N.tamu) return void hantar({ w: i }); lepaskan(K.me()); K.S.cur = i; K.sfx('select', 0.3); K.hud();
    },
    seterusnya() { for (let k = 1; k < 4; k++) { const i = (K.S.cur + k) % 4; if (!N.orangLain(i)) return N.tukar(i); } },
    sakit(d, lembut) { aksi.push(['!', d, lembut ? 1 : 0]); },
    lepas(p) { if (p === K.me() && p.carry && jam() - lepasT > 400) { lepasT = jam(); aksi.push(['~', 0, 0]); } },
    // Penyelam dan Jurutera ada tugas sendiri dari mula: buka sel, baiki lif, buka pintu timur. undefined = ikut penunjuk biasa
    sasaran(p, kunciLagi, core, jenis) {
      const S = K.S, kunci = (a) => { const l = kunciLagi(a), c = core(a); return l.length ? l.map((k) => [`key_${jenis(k).spr}`, k.x, k.y, a + k.id]) : c && !c.up ? [['star', c.x, c.y]] : []; };
      if (p.role.id === 'selam') return S.levers[0].on ? kunci('T') : [p.x < 72 ? ['hud_player_green', 74, 42] : p.y > 33 ? ['hud_player_green', 80.5, 33] : ['lever_right', S.levers[0].x, S.levers[0].y]];
      if (p.role.id === 'juru') return !S.doors[0].open ? [] : !S.lift.on ? K.PANEL.map(([x, y]) => ['saw', x, y, 'lif']) : !S.levers[1].on ? [['lever_right', S.levers[1].x, S.levers[1].y]] : kunci('M');
    },
    sebelum(dt) {   // letak watak tetamu mengikut telefonnya, kemudian jalankan tindakannya
      tuan = K.S.cur; bantu();
      for (const g of kawan.values()) {
        const p = K.S.players[g.w]; if (!p) continue; p.anim += dt; p.dash = (p.dash || 0) - dt;
        if (!g.paksa && !p.held) { const r = g.buf.baca(); if (r) { antara(p, r); buka(p, r.k < 0.5 ? r.a : r.b, false); } }
        const [nx, ny] = [p.x, p.y]; g.asal = potret(p);
        for (const [nama, arah, hantaran] of g.aksi.splice(0)) {
          const v = g.paksa || !hantaran ? [p.x, p.y, ...bungkus(p).slice(2)] : hantaran;   // baru dipindahkan: bertindak dari tempat barunya
          if (nama === '!') { cedera(p, arah[0], !!arah[1]); continue; } if (nama === '~') { if (p.carry) { const { x, y } = p; p.x = v[0]; p.y = v[1]; K.release(p, 0, 0); p.x = x; p.y = y; } continue; }
          if (nama === 'Tolong' || nama === 'Panggil') { (nama === 'Tolong' ? tolong : panggil)(p); break; }   // tindakan lain dari tempat lamanya dah basi
          const [ax, ay] = [p.x, p.y]; if (!p.held) { p.x = v[0]; p.y = v[1]; buka(p, v, false); g.asal = { ...potret(p), hp: g.asal.hp }; }
          K.sebagai(g.w, arah, () => { const a = K.action(p); if (a && a[0] === nama) { p.aksi = { n: a[0], t: K.S.t }; a[1](); } }); K.hud();
          g.asal.punch = p.punch; if (nama === 'Tumbuk') g.asal.vx = p.vx;   // dah dirasa pada telefonnya
          if (!p.held && p.x === v[0] && p.y === v[1]) { p.x = ax; p.y = ay; g.asal.x = ax; g.asal.y = ay; }
        }
        if (p.dash > 0) for (const f of K.S.foes) if (!f.dead && K.dist(f.x, f.y - 0.4, p.x, p.y - 0.6) < 1.1) K.killFoe(f, p.face);
        if (!g.paksa && !p.held) K.kenaLava(p);
      }
    },
    selepas() {
      const S = K.S; catatTapak();
      for (const g of kawan.values()) {   // apa yang dunia ubah pada watak tetamu?
        const p = S.players[g.w], a = g.asal; if (!a || !p) continue; const d = {}; for (const m of MEDAN) if (p[m] !== a[m] && !(m === 'y' && p.lift)) d[m] = m === 'held' ? !!p.held : p[m];
        if (d.held === false) { d.x = p.x; d.y = p.y; }
        if (p.held && !d.held) { delete d.x; delete d.y; delete d.vx; delete d.vy; }   // sedang didukung: kedudukannya ikut Si Kuat
        if (Object.keys(d).length) { g.paksa = { ...g.paksa, ...d }; g.siri++; }
      }
      const kini = jam(), tamat = S.over || S.won > 0; if (kini - akhir >= KADAR || tamat) { akhir = Math.max(akhir + KADAR, kini - KADAR); siarkan(kini); }
      if (tamat) { N.main = false; papar(S.won ? 'Planet hidup semula' : 'Lombong runtuh', teks(rumusan(S)), baris(butang('Main lagi', mulaTuan, true))); } else status();
    },
    kemasTamu, SERVER, get ping() { return ping; }, get saiz() { return saiz; }, get kod() { return kod; },
  };
  let saiz = [];
  const rumusan = (S) => `${S.bank} daripada 5 teras selamat, dalam ${Math.floor(S.t / 60)} minit ${Math.floor(S.t % 60)} saat.`;
  const SKALAR = ['esc', 'escId', 'final', 'bank', 'crack', 'baiki', 'mala', 'over', 'got', 'maxRetak'];
  function siarkan(kini) {
    const S = K.S, d = {}, lama = dulu, beza = (n, v) => { const s = JSON.stringify(v); if (lama[n] !== s) { lama[n] = s; d[n] = v; } };
    { const l = []; for (let y = 0; y < K.L.length; y++) { const s = K.L[y].join(''); if (lama['L' + y] !== s) { lama['L' + y] = s; l.push([y, s]); } } if (l.length) d.L = l; }
    beza('sk', Object.fromEntries(SKALAR.map((k) => [k, S[k]]))); beza('menang', S.won > 0);
    beza('kunci', S.kunci.map((k) => ({ ...k, x: bulat(k.x), y: bulat(k.y), t: k.t === undefined ? undefined : bulat(k.t), tp: undefined, pijak: undefined })));
    beza('suis', [S.pagar, S.gerbang.map((g) => [g.open, bulat(g.t)]), S.doors.map((g) => g.open), S.levers.map((g) => g.on), S.plates.map((g) => g.on), S.valve.on]);
    beza('lift', { ...S.lift, y: bulat(S.lift.y), cd: 0 }); beza('obor', S.torches.map((t) => t.lit ? 1 : 0).join('')); beza('peti', S.boxes.map((b) => [bulat(b.x), bulat(b.y)]));
    beza('permata', S.gems.map((g) => [bulat(g.x), bulat(g.y), g.k, g.ore ? 1 : 0])); beza('tangga', S.ladders); beza('batu', S.rocks.map((r) => [bulat(r.x), bulat(r.y), bulat(r.w)])); beza('bola', S.balls.map((b) => [bulat(b.x), bulat(b.y), bulat(b.w), bulat(b.vy)]));
    beza('lost', S.players.map((p) => !!p.lost));
    // Benda dan musuh: senarai bila ada yang baru atau hilang, kemudian hanya yang bergerak
    beza('ib', S.items.map((i) => [id(i), i.k, i.id || '', i.home ? [i.home.x, i.home.y] : 0])); beza('im', S.foes.map((f) => [id(f), f.k]));
    const gerak = [], g = (o, v) => { const n = id(o), s = JSON.stringify(v); if (lama['#' + n] !== s) { lama['#' + n] = s; gerak.push([n, ...v]); } };
    const tamu = [...kawan.values()].map((g) => S.players[g.w]).filter(Boolean), penuh = !lama.dah; lama.dah = '1';
    for (const i of S.items) g(i, [bulat(i.x), bulat(i.y), (i.up ? 1 : 0) | (i.ground ? 2 : 0), bulat(Math.max(0, i.lit || 0))]);
    for (const f of S.foes) if (penuh || tamu.some((p) => Math.abs(p.x - f.x) < 20 && Math.abs(p.y - f.y) < 13)) g(f, [bulat(f.x), bulat(f.y), f.dir, bulat(f.dead || 0), f.curi ? 1 : 0, bulat(f.lompat || 0)]);
    const bawa = S.players.map((p) => !p.carry ? 0 : p.carry.role ? -1 - S.players.indexOf(p.carry) : id(p.carry));
    const m = { c: Math.round(kini), t: bulat(S.t), v: bulat(S.lava), p: S.players.map((p) => p.lost ? 0 : bungkus(p)), b: bawa, k: Array.from({ length: 4 }, (_, k) => k ? kawan.has(k) ? kawan.get(k).w : -1 : S.cur), r: larian, x: {} }; if (penuh) m.mula = 1;
    for (const [k, w] of kawan) m.x[k] = w.paksa ? [w.siri, w.paksa] : [w.siri];
    if (gerak.length) m.g_ = gerak; if (Object.keys(d).length) m.d = d; if (gema.length) m.e = gema.splice(0);
    if (!hantar(m)) return semula(); if (penuh || saiz.length < 2000) saiz.push(JSON.stringify(m).length);
  }

  // ---------- Tetamu ----------
  let jamTuan = selisih(), rak = new Map(), benda = new Map(), siri = 0, ping = 0, pingT = 0, dapat = 0, tT = 0, hantarT = 0, terakhir = '', aksi = [], siapa = [], lepasT = 0, larianTuan = 0;
  const rakam = (n) => { let r = rak.get(n); if (!r) rak.set(n, r = rakaman(jamTuan)); return r; };
  function dariTuan(m) {
    if (m.g) { ping = ping ? ping * 0.7 + (jam() - m.g) * 0.3 : jam() - m.g; return; }
    if (!Number.isFinite(m.c) || !Array.isArray(m.p)) return; if (!N.main && !m.mula) return;   // tunggu dunia penuh
    if (m.mula && !(N.main && larianTuan === m.r)) { larianTuan = m.r; K.belajar(false); K.start({ kerja: false }); const S = K.S; siapkan(S); S.items = []; S.foes = []; jamTuan = selisih(); rak = new Map(); benda = new Map(); siri = 0; aksi = []; siapa = []; terakhir = ''; S.t = m.t; S.lava = m.v; N.main = true; info.hidden = false; if (Array.isArray(m.k) && [0, 1, 2, 3].some((i) => !m.k.includes(i))) pesan(TUKAR, 6); }
    const S = K.S; dapat = jam(); jamTuan.catat(m.c); tT = m.t; S.lavaTuju = m.v; let papan = !!m.d; if (Array.isArray(m.k) && m.k.join() !== siapa.join()) { const baru = m.k[saya]; if (siapa[saya] !== baru) { rak.delete('p' + S.cur); rak.delete('p' + baru); if (siapa.length) K.sfx('select', 0.3); else { const c = S.players[baru]; S.cam = { x: c.x, y: c.y - 2 }; } S.cur = baru; aksi = []; } siapa = m.k; papan = true; } if (m.d) dunia(S, m.d);
    m.p.forEach((v, i) => { if (v && i !== S.cur) rakam('p' + i).tolak(m.c, v); });
    for (const [n, ...v] of m.g_ || []) { const o = benda.get(n); if (!o) continue; rakam(n).tolak(m.c, v); if (o.x === undefined) { o.x = v[0]; o.y = v[1]; } }
    m.b.forEach((n, i) => { const p = S.players[i]; p.carry = !n ? null : n < 0 ? S.players[-1 - n] : benda.get(n) || null; });
    const x = m.x[saya]; if (x && x[0] !== siri) { siri = x[0]; terakhir = ''; if (x[1]) paksa(K.me(), x[1]); }
    for (const e of m.e || []) if (e[0] === 'b') K.bits(...e.slice(1)); else if (e[0] === 's') { if (K.dist(S.players[0].x, S.players[0].y, K.me().x, K.me().y) < 16) K.sfx(...e.slice(1)); } else K.amaran(e[1], e[2]);
    if (papan) K.hud();
    if (m.d && (m.d.sk && m.d.sk.over || m.d.menang)) { N.main = false; papar(m.d.menang ? 'Planet hidup semula' : 'Lombong runtuh', teks(rumusan(S)), teks('Menunggu tuan bilik mula semula.')); }
  }
  function paksa(p, d) {
    for (const k of MEDAN) if (k in d) p[k] = k === 'held' ? d.held ? K.S.players.find((o) => o.carry === p) || K.S.players[0] : null : d[k];
    if ('hitT' in d && d.hitT > 1) { K.S.shake = [0.2, 0.08]; K.sfx('hurt', 0.5); } K.hud();
  }
  // Ganti senarai tanpa menukar objek yang masih sama, supaya animasinya tak bermula semula
  const senarai = (lama, baru, kunci, buat) => { const m = new Map(lama.map((o) => [kunci(o), o])); return baru.map((v) => { const o = buat(v), a = m.get(kunci(o)); return a ? Object.assign(a, o) : o; }); };
  function dunia(S, d) {
    if (d.L) for (const [y, s] of d.L) K.L[y] = s.split('');
    if (d.sk) { Object.assign(S, d.sk); K.belajar(S.bank > 0 || larianTuan > 1); }
    if (d.kunci) S.kunci = senarai(S.kunci, d.kunci, (k) => k.a + k.id, (k) => k);
    if (d.suis) { const [p, g, o, l, s, v] = d.suis; Object.assign(S.pagar, p); g.forEach(([a, t], i) => { S.gerbang[i].open = a; S.gerbang[i].t = t; }); o.forEach((a, i) => { S.doors[i].open = a; }); l.forEach((a, i) => { S.levers[i].on = a; }); s.forEach((a, i) => { S.plates[i].on = a; }); S.valve.on = v; }
    if (d.lift) { const y = S.lift.y; Object.assign(S.lift, d.lift); if (Math.abs(y - S.lift.y) < 1.6) S.lift.y = y; } if (d.obor) S.torches.forEach((t, i) => { t.lit = d.obor[i] === '1'; }); if (d.peti) S.boxes = senarai(S.boxes, d.peti, (b) => b.x, ([x, y]) => ({ x, y, t: 0 }));
    if (d.permata) S.gems = senarai(S.gems, d.permata, (g) => g.x + ',' + g.y, ([x, y, k, ore]) => ({ x, y, k, ore: !!ore })); if (d.tangga) S.ladders = senarai(S.ladders, d.tangga, (l) => l.x + ',' + l.y0, (l) => l);
    if (d.batu) S.rocks = d.batu.map(([x, y, w]) => ({ x, y, w, vy: 0 })); if (d.bola) S.balls = d.bola.map(([x, y, w, vy]) => ({ x, y, w, vy })); if (d.lost) d.lost.forEach((v, i) => { S.players[i].lost = v; });
    const ada = (l, buat) => l.map((v) => { let o = benda.get(v[0]); if (!o) { o = buat(v); o.x = o.y = undefined; benda.set(v[0], o); } return o; });
    if (d.ib) S.items = ada(d.ib, ([, k, i, h]) => K.mkItem(k, 0, 0, { ...(i ? { id: i } : {}), ...(h ? { home: { x: h[0], y: h[1] } } : {}) })); if (d.im) S.foes = ada(d.im, ([, k]) => K.mkFoe(k, 0, 0));
    if (d.ib || d.im) { const hidup = new Set([...S.items, ...S.foes]); for (const [n, o] of benda) if (!hidup.has(o)) { benda.delete(n); rak.delete(n); } }
  }
  function kemasTamu(dt) {   // dunia datang dari tuan bilik; hanya watak sendiri dikira di sini
    const S = K.S, p = K.me(), kini = jam();
    { const d = tT + (kini - dapat) / 1000 - 0.05 - S.t; S.t += Math.abs(d) > 0.6 ? d : d * Math.min(1, dt * 2); }
    if (S.sayT > 0 && (S.sayT -= dt) <= 0) K.$('say').classList.remove('on'); S.lava += (S.lavaTuju - S.lava) * Math.min(1, dt * 12); S.basah = Math.max(0, S.basah - dt);
    S.players.forEach((o, i) => { if (o === p || o.lost) return; o.anim += dt; o.sq *= Math.pow(0.0005, dt); const r = rak.get('p' + i) && rak.get('p' + i).baca(); if (r) { antara(o, r); buka(o, r.k < 0.5 ? r.a : r.b); } });
    for (const [n, o] of benda) { const r = rak.get(n) && rak.get(n).baca(); if (!r) continue; const h = S.players.find((w) => w.carry === o); antara(o, r); if (h) { o.x = h.x; o.y = h.y - 1.35; } const v = r.k < 0.5 ? r.a : r.b; if (o.dir !== undefined) { o.t += dt; o.dir = v[2]; o.dead = v[3] || undefined; o.curi = !!v[4]; o.lompat = v[5]; } else { o.up = !!(v[2] & 1); o.ground = !!(v[2] & 2); o.lit = v[3]; } }
    for (const o of [p.carry]) if (o && o.role) { o.x = p.x; o.y = p.y - 1.3; }   // yang saya dukung ikut saya, bukan rakaman yang lewat
    for (let i = 0; i < 4; i++) if (K.tap('Digit' + (i + 1))) N.tukar(i); if (K.tap('Tab', 'KeyQ')) N.seterusnya();
    if (K.tap('KeyE')) { const a = K.action(p); if (a && !(a[2] && a[0] !== 'Tumbuk')) { aksi.push([a[0], ...K.aim()]); if (a[0] === 'Pecut') a[1](); if (a[0] === 'Tumbuk') { p.punch = 0.22; p.vx += p.face * 3; } } }
    bantu(); K.liftStep(dt); K.step(p, dt, true); K.isyarat(); K.camera(dt); K.selesai();
    if (kini - hantarT >= KADAR || aksi.length) {
      const v = bungkus(p), s = JSON.stringify(v); if (aksi.length || s !== terakhir || kini - hantarT > 900) { const m = { c: Math.round(kini), s: siri, p: v }; if (aksi.length) m.e = aksi; if (kini - pingT > 1000) { m.g = Math.round(kini * 10) / 10; pingT = kini; } if (hantar(m)) { aksi = []; terakhir = s; } hantarT = kini; }
    }
    status();
  }
  const PERLAHAN = 'Sambungan perlahan'; let statusLama = '';
  function status() {
    const kini = jam(), senyap = N.tamu ? kini - dapat > 2000 : [...kawan.values()].some((g) => kini - g.terima > 3000);
    const s = N.tamu ? senyap ? 'Menunggu tuan bilik...' : ping > 350 ? PERLAHAN : '' : !kawan.size ? `Semua kawan dah keluar. Kod bilik: ${kod}` : senyap ? 'Menunggu kawan...' : '', tulis = s && s !== PERLAHAN ? s : kini < pesanT ? pesanan : s;
    if (tulis !== statusLama) { statusLama = tulis; info.textContent = tulis; } info.hidden = !tulis;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { statusLama = ''; } });
})();
