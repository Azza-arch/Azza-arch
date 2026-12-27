// The live stage on the home page: Aina and Amir wait there, look at whatever
// you are about to press, and jump when you tap them.
(function () {
  function init() {
    var box = document.getElementById('home-stage'); if (!box) return;
    var parts = window.TenseTales.stage;
    var clock = parts.timeline.create(); clock.reduced = prefersReducedMotion();
    var play = parts.stories['climbing-the-tree'];
    var stage = parts.actor.create(box, clock, play.place, play.things);
    var acts = play.create(stage);
    acts.setup('end');
    stage.light.warm = 0; stage.light.angle = 14;
    stage.state.resting = true;
    stage.draw(0);

    function lookAt(node) {
      var b = box.getBoundingClientRect(); var at = node.getBoundingClientRect();
      stage.state.attention = { x: (at.left + at.width / 2 - b.left - b.width / 2) / b.height * 100, y: (b.bottom - at.top - at.height / 2) / b.height * 100 - 9 };
    }
    document.querySelectorAll('.home-actions button').forEach(function (button) {
      ['pointerenter', 'pointerdown', 'focus'].forEach(function (type) { button.addEventListener(type, function () { lookAt(button); }); });
      ['pointerleave', 'blur'].forEach(function (type) { button.addEventListener(type, function () { stage.state.attention = null; }); });
    });
    box.addEventListener('pointerdown', function (event) {
      var b = box.getBoundingClientRect(); var x = (event.clientX - b.left - b.width / 2) / b.height * 100;
      var near = Object.keys(stage.actors).sort(function (m, n) { return Math.abs(stage.actors[m].x - x) - Math.abs(stage.actors[n].x - x); })[0];
      var actor = stage.actors[near];
      if (Math.abs(actor.x - x) > 18 || actor.y > 0) return;
      actor.mood = 'joy'; parts.sfx.play('pick');
      stage.hop(near, 8, 420).then(function () { return clock.wait(700); }).then(function () { actor.mood = 'happy'; });
    });

    // Runs only while somebody can see it.
    var visible = true;
    function update() { if (visible && !document.hidden) clock.start(); else clock.stop(); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (entries) { visible = entries[entries.length - 1].isIntersecting; update(); }).observe(box);
    document.addEventListener('visibilitychange', update);
    update();

    document.querySelectorAll('[data-still]').forEach(function (node) {
      var want = node.dataset.still.split(' ');
      node.appendChild(parts.still.picture(want[0], Number(want[1]), want[2]));
    });
    document.querySelectorAll('[data-dial]').forEach(function (node) {
      parts.timeDial.create(node, { clock: clock, light: {} }).set(node.dataset.dial);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
