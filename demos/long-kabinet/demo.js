(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const kira = () => {
    const kaki = +$('p').value;
    const harga = +document.querySelector('[name=b]:checked').value;
    $('po').textContent = $('label').textContent = kaki + ' kaki';
    $('j').textContent = 'RM' + (kaki * harga * ($('a').checked ? 2 : 1)).toLocaleString('en-MY');
  };
  $('f').addEventListener('input', kira);
  $('f').addEventListener('submit', e => e.preventDefault());
  kira();
})();
