// Short stage sounds made in the browser, so there are no audio files to load.
(function () {
  var context = null;
  var noise = null;

  function ready() {
    var settings = window.TenseTales.utils.audioManager.load();
    if (settings.muted || settings.volume === 0) return null;
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    if (!context) {
      context = new Context();
      noise = context.createBuffer(1, context.sampleRate * 0.6, context.sampleRate);
      var data = noise.getChannelData(0);
      for (var i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    if (context.state === 'suspended') context.resume();
    return settings.volume;
  }
  function envelope(level, at, length) {
    var gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(context.destination);
    return gain;
  }
  function tone(volume, type, from, to, delay, length, level) {
    var at = context.currentTime + delay;
    var osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(envelope(volume * level, at, length));
    osc.start(at); osc.stop(at + length + 0.02);
  }
  function hiss(volume, type, from, to, delay, length, level) {
    var at = context.currentTime + delay;
    var source = context.createBufferSource();
    var filter = context.createBiquadFilter();
    source.buffer = noise;
    filter.type = type; filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter); filter.connect(envelope(volume * level, at, length));
    source.start(at, Math.random() * 0.05); source.stop(at + length + 0.02);
  }

  var sounds = {
    step: function (v) { hiss(v, 'lowpass', 520, 180, 0, 0.07, 0.35); },
    pick: function (v) { tone(v, 'sine', 380, 620, 0, 0.09, 0.22); },
    trip: function (v) { tone(v, 'triangle', 620, 170, 0, 0.32, 0.3); },
    thud: function (v) { tone(v, 'sine', 150, 55, 0, 0.16, 0.7); hiss(v, 'lowpass', 900, 200, 0, 0.09, 0.45); },
    whoosh: function (v) { hiss(v, 'bandpass', 400, 1900, 0, 0.34, 0.4); },
    rewind: function (v) { hiss(v, 'bandpass', 2600, 700, 0, 0.42, 0.3); tone(v, 'sawtooth', 900, 260, 0, 0.4, 0.05); },
    jam: function (v) { [0, 0.09, 0.18].forEach(function (d) { tone(v, 'square', 130, 90, d, 0.06, 0.16); hiss(v, 'highpass', 2200, 1600, d, 0.04, 0.2); }); },
    water: function (v) { hiss(v, 'bandpass', 2600, 2100, 0, 0.55, 0.3); hiss(v, 'highpass', 3600, 3000, 0.1, 0.5, 0.12); },
    chop: function (v) { hiss(v, 'lowpass', 1500, 500, 0, 0.05, 0.5); tone(v, 'sine', 300, 170, 0, 0.06, 0.3); },
    splash: function (v) { hiss(v, 'bandpass', 700, 2200, 0, 0.18, 0.4); tone(v, 'sine', 240, 520, 0.04, 0.12, 0.22); },
    shutter: function (v) { hiss(v, 'highpass', 3200, 2400, 0, 0.04, 0.4); hiss(v, 'highpass', 2400, 1800, 0.09, 0.05, 0.3); },
    right: function (v) { [523, 659, 784].forEach(function (f, i) { tone(v, 'sine', f, f, i * 0.08, 0.2, 0.2); }); },
    dial: function (v) { for (var i = 0; i < 9; i += 1) hiss(v, 'bandpass', 1800, 1500, i * 0.11, 0.03, 0.5); hiss(v, 'bandpass', 300, 1500, 0, 0.55, 0.3); },
    cheer: function (v) { [523, 659, 784, 1047].forEach(function (f, i) { tone(v, 'triangle', f, f * 1.01, i * 0.09, 0.32, 0.22); }); },
  };

  function play(name) {
    var volume = ready();
    if (volume !== null && sounds[name]) sounds[name](volume);
  }
  window.TenseTales.stage.sfx = { play: play };
})();
