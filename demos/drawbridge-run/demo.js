(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const RACES = {
    5: { off: '6.50 am', cross: '1', cut: '1 hr', water: '1', fee: 'RM55', km: 5, min: 18, max: 60, start: 32 },
    10: { off: '6.35 am', cross: '2', cut: '1 hr 45 min', water: '3', fee: 'RM75', km: 10, min: 35, max: 105, start: 60 },
    21: { off: '6.20 am', cross: '2', cut: '3 hr', water: '7', fee: 'RM95', km: 21.1, min: 75, max: 180, start: 130 }
  };
  let race = RACES[10];
  const pace = () => {
    const minutes = +$('t').value;
    const seconds = Math.round(minutes * 60 / race.km);
    $('to').textContent = minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' hr' + (minutes % 60 ? ' ' + minutes % 60 + ' min' : '');
    $('p').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };
  const buttons = document.querySelectorAll('.pick button');
  buttons.forEach(button => button.addEventListener('click', () => {
    race = RACES[button.dataset.d];
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    ['off', 'cross', 'cut', 'water', 'fee'].forEach(key => { $(key).textContent = race[key]; });
    $('dn').textContent = button.dataset.d + ' km';
    $('t').min = race.min; $('t').max = race.max; $('t').value = race.start;
    pace();
  }));
  $('t').addEventListener('input', pace);
  $('f').addEventListener('submit', e => e.preventDefault());
  pace();
})();
