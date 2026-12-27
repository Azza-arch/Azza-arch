// Pictures for every other screen, taken from the same stage as the stories.
//   photo(storyId, panel, light)   a still of the big moment, as a promise
//   theatre(box, storyId, panel, light)   a still that can also be acted out
// panel counts from 0. light is a tense, or 'neutral' when the light would give
// the answer away.
(function () {
  var stages = {}; var cache = {}; var queue = Promise.resolve();
  function lightUp(stage, light) {
    var look = window.TenseTales.stage.timeDial.LOOK[light];
    stage.light.warm = look ? look.warm : 0.5; stage.light.dawn = look ? look.dawn : 0; stage.light.angle = look ? look.angle : -20; stage.light.night = 0;
  }
  function build(id, root) {
    var play = window.TenseTales.stage.stories[id];
    var clock = window.TenseTales.stage.timeline.create();
    var stage = window.TenseTales.stage.actor.create(root, clock, play.place, play.things);
    return { clock: clock, stage: stage, acts: play.create(stage) };
  }
  function actOf(id, panel) { return window.TenseTales.data.beats.stories[id][panel].act; }

  // Runs the act off screen, in silence, until it says "now".
  async function shoot(id, panel, light) {
    if (!stages[id]) { stages[id] = build(id, document.createElement('div')); stages[id].clock.silent = true; }
    var it = stages[id]; var picture = null; var act = actOf(id, panel);
    it.clock.cancel(); it.acts.setup(act); lightUp(it.stage, light);
    it.acts.play(act, function () { picture = it.stage.photo(); });
    for (var i = 0; i < 300 && !picture; i += 1) { it.clock.tick(20); for (var k = 0; k < 8; k += 1) await null; }
    it.clock.cancel();
    return picture || it.stage.photo();
  }
  function photo(id, panel, light) {
    var key = id + panel + light;
    if (!cache[key]) {
      // One at a time, with a pause between, so a phone stays responsive.
      cache[key] = queue.then(function () { return new Promise(function (go) { setTimeout(go, 0); }); }).then(function () { return shoot(id, panel, light); });
      queue = cache[key];
    }
    return cache[key].then(function (picture) { return picture.cloneNode(true); });
  }
  function frame(className) {
    var view = document.createElement('span'); view.className = 'ts-still' + (className ? ' ' + className : ''); view.setAttribute('aria-hidden', 'true');
    return view;
  }
  // A still that fills whatever box it is put in.
  function picture(id, panel, light) {
    var view = frame();
    photo(id, panel, light).then(function (node) { view.appendChild(node); view.classList.add('is-developed'); });
    return view;
  }

  function theatre(box, id, panel, light) {
    var live = null;
    function show(nextLight) { stop(); box.textContent = ''; box.appendChild(picture(id, panel, nextLight || light)); }
    function stop() { if (live) { live.clock.stop(); live = null; } }
    async function act(nextLight) {
      stop(); box.textContent = '';
      var view = frame('is-developed'); box.appendChild(view);
      var root = document.createElement('span'); view.appendChild(root); root.className = 'ts-live';
      var it = live = build(id, root); var draw = it.clock.onFrame;
      it.clock.reduced = prefersReducedMotion();
      // Leaving the screen, by any road, ends the show.
      it.clock.onFrame = function (dt) { if (!root.isConnected || root.closest('[hidden]')) it.clock.stop(); else draw(dt); };
      it.acts.setup(actOf(id, panel)); lightUp(it.stage, nextLight || light);
      it.clock.start();
      await it.acts.play(actOf(id, panel));
      it.stage.state.resting = true;
    }
    show();
    return { show: show, act: act, stop: stop };
  }
  function panelIndex(story, panelId) { return story.panels.find(function (p) { return p.id === panelId; }).order - 1; }

  window.TenseTales.stage.still = { photo: photo, picture: picture, theatre: theatre, panelIndex: panelIndex };
})();
