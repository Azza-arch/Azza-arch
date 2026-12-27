// The clock behind every stage animation: one requestAnimationFrame loop,
// tweens that return promises, and one place to slow, speed up or stop time.
(function () {
  var EASE = {
    linear: function (t) { return t; },
    in: function (t) { return t * t; },
    out: function (t) { return 1 - (1 - t) * (1 - t); },
    inOut: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    back: function (t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    bounce: function (t) {
      if (t < 0.55) return (t / 0.55) * (t / 0.55);
      if (t < 0.82) { t = (t - 0.685) / 0.135; return 0.86 + 0.14 * t * t; }
      t = (t - 0.91) / 0.09; return 0.965 + 0.035 * t * t;
    },
  };

  function create(options) {
    var tasks = [];
    var clock = { rate: 1, time: 0, reduced: false, onFrame: null };

    // Reduced motion keeps the story beats but jumps to each result.
    clock.tween = function (ms, step, ease) {
      return new Promise(function (resolve) {
        tasks.push({ at: 0, ms: Math.max(1, clock.reduced ? Math.min(ms, 260) : ms), step: step, ease: EASE[ease] || EASE.inOut, jump: clock.reduced, resolve: resolve });
      });
    };
    clock.wait = function (ms) { return clock.tween(ms, null, 'linear'); };
    // Work that was cancelled never resolves, so the code awaiting it just ends.
    clock.cancel = function () { tasks = []; };
    clock.tick = function (ms) {
      var dt = Math.min(ms, 50) * clock.rate;
      clock.time += dt;
      tasks.slice().forEach(function (task) {
        if (tasks.indexOf(task) === -1) return;
        task.at += dt;
        var t = Math.min(1, task.at / task.ms);
        if (task.step && (!task.jump || t === 1)) task.step(task.ease(t), t);
        if (t === 1) { tasks.splice(tasks.indexOf(task), 1); task.resolve(); }
      });
      if (clock.onFrame) clock.onFrame(dt);
    };

    var frame = null; var last = 0;
    clock.start = function () {
      if (frame !== null) return;
      last = 0;
      (function loop(now) {
        frame = requestAnimationFrame(loop);
        if (last && now) clock.tick(now - last);
        last = now || 0;
      })(0);
    };
    clock.stop = function () { if (frame !== null) cancelAnimationFrame(frame); frame = null; tasks = []; };
    return Object.assign(clock, options || {});
  }

  var api = { create: create, EASE: EASE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TenseTales.stage.timeline = api;
})();
