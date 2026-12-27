// The dial that owns the tense. The needle, the sky and the light always
// agree, so the three times look different before any reading: a low evening sun,
// a bright day, and a pink dawn.
(function () {
  var LOOK = {
    pastSimple: { needle: -120, warm: 1, dawn: 0, angle: -48 },
    presentSimple: { needle: 0, warm: 0, dawn: 0, angle: 14 },
    futureSimple: { needle: 120, warm: 0, dawn: 1, angle: 40 },
  };
  Object.keys(LOOK).forEach(function (tense) { LOOK[tense].label = window.TenseTales.data.times.of(tense).time; });
  var teeth = '';
  for (var i = 0; i < 12; i += 1) teeth += '<rect x="45" y="0" width="10" height="14" rx="3" transform="rotate(' + i * 30 + ' 50 50)"/>';

  function create(button, stage) {
    button.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><g class="ts-dial-gear" fill="#d9952b">' + teeth + '<circle cx="50" cy="50" r="42"/></g><circle cx="50" cy="50" r="35" fill="#fffaf0"/><path d="M50 50V18A32 32 0 0 0 22.290 66z" transform="rotate(-60 50 50)" fill="#f6b45c"/><path d="M50 50V18A32 32 0 0 0 22.290 66z" transform="rotate(60 50 50)" fill="#7cc7ee"/><path d="M50 50V18A32 32 0 0 0 22.290 66z" transform="rotate(180 50 50)" fill="#f7a9c4"/><path d="M29 54a7.500 7.500 0 1 0 7 10 8 8 0 0 1-7-10z" fill="#fff4d6"/><circle cx="50" cy="32" r="7" fill="#ffe27a"/><path d="M61 63a7 7 0 0 1 14 0z" fill="#fff0c9"/><path d="M58 65.500h20M68 53v-3M60.500 56l-2-2M75.500 56l2-2" stroke="#fff0c9" stroke-width="2.200" stroke-linecap="round"/><g class="ts-dial-needle"><path d="M50 14l6 36a6 6 0 0 1-12 0z" fill="#22383f"/><circle cx="50" cy="50" r="6" fill="#fffaf0" stroke="#22383f" stroke-width="4"/></g></svg><span class="ts-dial-label"></span>';
    var needle = button.querySelector('.ts-dial-needle');
    var gear = button.querySelector('.ts-dial-gear');
    var label = button.querySelector('.ts-dial-label');
    var clock = stage.clock;
    var turnBy = 0;
    function point(degrees, gearDegrees) {
      needle.setAttribute('transform', 'rotate(' + degrees + ' 50 50)');
      gear.setAttribute('transform', 'rotate(' + gearDegrees + ' 50 50)');
    }
    function set(tense) {
      var look = LOOK[tense];
      label.textContent = look.label;
      stage.light.warm = look.warm; stage.light.dawn = look.dawn; stage.light.night = 0; stage.light.angle = look.angle; stage.light.wind = 1;
      point(look.needle, turnBy);
    }
    // One big sweep: gears, sky wheel, clouds and light move together.
    function turn(from, to) {
      var a = LOOK[from]; var b = LOOK[to];
      window.TenseTales.stage.sfx.play('dial');
      stage.light.wind = 40;
      label.textContent = '';
      var sweep = b.angle > a.angle ? 720 : -720;
      return clock.tween(1500, function (e) {
        point(a.needle + (b.needle - a.needle) * e, turnBy + (b.needle - a.needle) * 3 * e);
        stage.light.angle = a.angle + (b.angle + sweep - a.angle) * e;
        stage.light.warm = a.warm + (b.warm - a.warm) * e; stage.light.dawn = a.dawn + (b.dawn - a.dawn) * e;
        stage.light.night = Math.pow(Math.sin(e * Math.PI * 2), 2) * 0.9;
      }).then(function () { turnBy += (b.needle - a.needle) * 3; set(to); });
    }
    function jam(tense) {
      var look = LOOK[tense];
      window.TenseTales.stage.sfx.play('jam');
      button.classList.add('is-jammed');
      return clock.tween(420, function (e, t) { point(look.needle + Math.sin(t * Math.PI * 6) * 16 * (1 - t), turnBy + Math.sin(t * Math.PI * 6) * 6); }, 'linear')
        .then(function () { button.classList.remove('is-jammed'); point(look.needle, turnBy); });
    }
    // Sun down, sun up: what "every day" means.
    // `atNight` runs in the dark, so the scene can reset unseen.
    function nextDay(atNight) {
      var start = stage.light.angle;
      stage.light.wind = 14;
      return clock.tween(900, function (e) {
        if (e >= 0.5 && atNight) { atNight(); atNight = null; }
        stage.light.angle = start + 360 * e;
        stage.light.night = Math.sin(e * Math.PI) * 0.95;
      }).then(function () { stage.light.angle = start; stage.light.night = 0; stage.light.wind = 1; });
    }
    return { set: set, turn: turn, jam: jam, nextDay: nextDay };
  }

  window.TenseTales.stage.timeDial = { create: create, LOOK: LOOK };
})();
