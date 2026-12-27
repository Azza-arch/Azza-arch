(() => {
  'use strict';
  const items = [...document.querySelectorAll('#menu li')];
  const ringkas = document.getElementById('ringkas');
  const mesej = document.getElementById('mesej');
  const rm = n => 'RM' + n.toFixed(2);
  const pilihan = () => items.map(li => ({ nama: li.dataset.nama, harga: +li.dataset.harga, bil: +li.querySelector('output').textContent })).filter(i => i.bil);
  const jumlah = p => p.reduce((s, i) => s + i.harga * i.bil, 0);
  const kira = () => {
    const p = pilihan();
    const bil = p.reduce((s, i) => s + i.bil, 0);
    ringkas.textContent = bil ? bil + ' item, ' + rm(jumlah(p)) : 'Belum pilih apa-apa.';
    ringkas.parentElement.classList.toggle('ada', bil > 0);
    mesej.hidden = true;
  };
  items.forEach(li => {
    const out = li.querySelector('output');
    const [kurang, tambah] = li.querySelectorAll('button');
    kurang.addEventListener('click', () => { out.textContent = Math.max(0, +out.textContent - 1); kira(); });
    tambah.addEventListener('click', () => { out.textContent = Math.min(20, +out.textContent + 1); kira(); });
  });
  document.getElementById('semak').addEventListener('click', () => {
    const p = pilihan();
    if (!p.length) { ringkas.textContent = 'Pilih sekurang-kurangnya satu roti dulu.'; return; }
    mesej.textContent = 'Salam, saya nak pesan untuk esok pagi:\n' + p.map(i => i.bil + ' x ' + i.nama).join('\n') + '\nJumlah ' + rm(jumlah(p)) + '\n\nIni contoh mesej WhatsApp. Demo ini tidak menghantarnya.';
    mesej.hidden = false;
    mesej.focus();
  });
})();
