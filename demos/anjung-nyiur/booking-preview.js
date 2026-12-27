(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const masuk = $('masuk'), keluar = $('keluar'), bilik = [...$('bilik').children];
  const HARI = 864e5, MAX = 10, KATIL = 8;
  const iso = d => d.toISOString().slice(0, 10);
  const utc = v => v ? Date.parse(v + 'T00:00:00Z') : NaN;
  const rm = n => 'RM' + n.toLocaleString('en-MY');
  const tarikh = t => new Intl.DateTimeFormat('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(t));
  let orang = 6;

  // Terengganu rests on Friday and Saturday, so Thursday and Friday nights are weekend nights.
  const kiraan = () => {
    const a = utc(masuk.value), b = utc(keluar.value);
    if (isNaN(a) || isNaN(b)) return { salah: 'Pilih tarikh masuk dan keluar.' };
    if (a < utc(masuk.min)) return { salah: 'Tarikh masuk sudah lepas.' };
    if (b <= a) return { salah: 'Tarikh keluar mesti selepas tarikh masuk.' };
    const malam = Math.round((b - a) / HARI);
    if (malam > 30) return { salah: 'Untuk lebih 30 malam, tanya terus untuk harga khas.' };
    let hujung = 0;
    for (let i = 0; i < malam; i++) if ([4, 5].includes(new Date(a + i * HARI).getUTCDay())) hujung++;
    const tilam = Math.max(0, orang - KATIL);
    return { a, b, malam, tilam, jumlah: (malam - hujung) * 350 + hujung * 450 + tilam * malam * 30 };
  };

  const papar = () => {
    const k = kiraan();
    $('pecahan').textContent = k.salah || k.malam + ' malam, seluruh rumah' + (k.tilam ? ', ' + k.tilam + ' tilam tambahan' : '') + '. Cuti umum lain harga.';
    $('jumlah').textContent = k.salah ? '' : rm(k.jumlah);
    $('bjumlah').textContent = k.salah ? 'Belum pilih tarikh' : rm(k.jumlah) + ' untuk ' + k.malam + ' malam';
    keluar.setAttribute('aria-invalid', !!k.salah && !!keluar.value && utc(keluar.value) <= utc(masuk.value));
    $('orang').textContent = $('orang2').textContent = orang;
    ['kurang', 'kurang2'].forEach(i => { $(i).disabled = orang <= 1; });
    ['tambah', 'tambah2'].forEach(i => { $(i).disabled = orang >= MAX; });
    let baki = orang, guna = 0;
    bilik.forEach(li => {
      const n = Math.min(2, baki); baki -= n;
      li.classList.toggle('guna', n > 0);
      li.querySelector('b').textContent = n ? n + ' orang' : 'Kosong';
      if (n) guna++;
    });
    $('ringkas').textContent = orang > KATIL ? 'Untuk ' + orang + ' orang, semua katil penuh dan ' + (orang - KATIL) + ' orang tidur atas tilam di ruang tamu.' : 'Untuk ' + orang + ' orang, ' + ['', 'satu', 'dua', 'tiga', 'empat'][guna] + ' bilik sudah cukup.';
    $('mesej').hidden = true;
  };

  const ubah = n => { orang = Math.min(MAX, Math.max(1, orang + n)); papar(); };
  ['kurang', 'kurang2'].forEach(i => $(i).addEventListener('click', () => ubah(-1)));
  ['tambah', 'tambah2'].forEach(i => $(i).addEventListener('click', () => ubah(1)));
  masuk.addEventListener('change', () => {
    const a = utc(masuk.value);
    if (!isNaN(a)) { keluar.min = iso(new Date(a + HARI)); if (!(utc(keluar.value) > a)) keluar.value = keluar.min; }
    papar();
  });
  keluar.addEventListener('change', papar);
  $('tempah').addEventListener('submit', e => {
    e.preventDefault();
    const k = kiraan();
    if (k.salah) { papar(); (isNaN(utc(masuk.value)) ? masuk : keluar).focus(); return; }
    $('teks').textContent = 'Salam, rumah kosong tak?\nMasuk: ' + tarikh(k.a) + '\nKeluar: ' + tarikh(k.b) + '\nOrang: ' + orang + '\nKiraan laman web: ' + rm(k.jumlah) + ' untuk ' + k.malam + ' malam';
    $('mesej').hidden = false;
    $('mesej').focus();
  });

  // Start with the next Thursday to Saturday, so a price shows straight away.
  const kini = new Date(Date.now() + 8 * 36e5), mula = new Date(utc(iso(kini)));
  masuk.min = iso(mula);
  const khamis = new Date(+mula + (((4 - mula.getUTCDay() + 7) % 7) || 7) * HARI);
  masuk.value = iso(khamis); keluar.min = iso(new Date(+khamis + HARI)); keluar.value = iso(new Date(+khamis + 2 * HARI));
  papar();

  // Walk through the house.
  const ruang = $('ruang');
  const halus = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const langkah = () => ruang.children[1].offsetLeft - ruang.children[0].offsetLeft;
  const hujung = () => { $('undur').disabled = ruang.scrollLeft < 10; $('maju').disabled = ruang.scrollLeft > ruang.scrollWidth - ruang.clientWidth - 10; };
  $('undur').addEventListener('click', () => ruang.scrollBy({ left: -langkah(), behavior: halus() }));
  $('maju').addEventListener('click', () => ruang.scrollBy({ left: langkah(), behavior: halus() }));
  ruang.addEventListener('scroll', hujung, { passive: true });
  hujung();

  // On a phone the price stays in reach once the form is out of view.
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => $('bawah').classList.toggle('ada', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('tempah'));
})();
