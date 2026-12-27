// What a place does when nobody is acting: leaves sway, a bird crosses the sky,
// somebody cycles past. It runs on the story clock, so it stops, and runs
// backwards, together with the cast.
//
// Visitors take turns, so there is never more than one to look at, and they
// slip away while the cast is acting.
(function () {
  function create(light, clock) {
    var time = { sway: 0, visits: 0, here: 1 }; // seconds, seconds, 0 to 1
    var swaying = []; var loops = []; var visitors = []; var round = 0;

    function place(node, x, y, more) { node.style.transform = 'translate(calc(-50% + ' + x.toFixed(2) + 'cqh), ' + (-y).toFixed(2) + 'cqh)' + (more || ''); }
    var api = {
      place: place,
      // Plants lean from the root. `base` is a transform the plant already has.
      sway: function (node, degrees, base) { swaying.push({ node: node, degrees: degrees, base: base ? base + ' ' : '', phase: swaying.length * 1.7 }); node.style.transformOrigin = '50% 100%'; return node; },
      // Small things that never stop, like the hands of a clock.
      loop: function (draw) { loops.push(draw); },
      // Crosses the scene once in every round. draw(node, 0 to 1, seconds)
      visit: function (node, seconds, gap, draw) { visitors.push({ node: node, from: round + gap, long: seconds, draw: draw }); round += gap + seconds; node.style.opacity = 0; },
      step: function (dt, resting) {
        if (dt && !clock.reduced) {
          time.sway += dt / 1000 * Math.min(5, light.wind);
          time.here = Math.max(0, Math.min(1, time.here + (resting ? dt : -dt) / 350));
          if (resting) time.visits += dt / 1000;
        }
        api.draw();
      },
      draw: function () {
        var strength = clock.reduced ? 0 : (0.3 + 0.7 * time.here) * Math.min(2.2, 0.8 + light.wind * 0.2);
        swaying.forEach(function (s) { s.node.style.transform = s.base + 'skewX(' + ((Math.sin(time.sway * 1.25 + s.phase) + Math.sin(time.sway * 0.53 + s.phase * 2) * 0.6) * s.degrees * strength).toFixed(2) + 'deg)'; });
        loops.forEach(function (draw) { draw(time.sway, strength); });
        var now = round ? time.visits % round : 0;
        visitors.forEach(function (v) {
          var p = (now - v.from) / v.long; var on = p > 0 && p < 1 && !clock.reduced;
          v.node.style.opacity = on ? time.here.toFixed(2) : 0;
          if (on) v.draw(v.node, p, now - v.from);
        });
      },
      save: function () { return Object.assign({}, time); },
      load: function (saved) { Object.assign(time, saved); },
    };
    return api;
  }
  window.TenseTales.stage.life = { create: create };
})();
