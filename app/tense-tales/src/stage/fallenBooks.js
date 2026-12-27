// Choreography for "The Fallen Books". Each act starts from its own `setup`,
// so it can be replayed, rewound or skipped to without playing the others.
(function () {
  var SCATTER = [[15, -8], [24, 6], [33, -4]];

  function create(stage) {
    var clock = stage.clock;
    var sfx = function (name) { window.TenseTales.stage.sfx.play(name); };
    var aina = stage.actors.aina;
    var amir = stage.actors.amir;
    var shot = null;

    var setups = {
      carry: function () {
        stage.setActor('aina', { x: -40, flip: 1, pose: 'hold' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle' });
      },
      drop: function () {
        stage.setActor('aina', { x: -17, flip: 1, pose: 'hold' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle' });
      },
      pickUp: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'show' }); stage.layBooks(SCATTER);
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle' });
      },
      give: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'idle' });
        stage.setActor('amir', { x: 25, flip: -1, pose: 'hold' }); stage.giveBooks('amir', true);
      },
      end: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'hold' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 20, flip: -1, pose: 'idle' });
      },
    };

    var acts = {
      carry: async function () {
        await stage.squash('aina', 240, 0.1);
        var walk = stage.move('aina', -17, 'carry', 1700);
        clock.wait(950).then(function () { if (shot) shot(); });
        await walk;
        aina.pose = 'hold';
        await stage.squash('aina', 200, 0.08);
      },
      drop: async function () {
        await stage.move('aina', -11, 'carry', 480);
        sfx('trip');
        aina.pose = 'hit';
        // Anticipation: she hangs over the stone for a moment before the fall.
        await clock.tween(170, function (t) { aina.rot = 16 * t; aina.x = -11 + 2 * t; }, 'out');
        var landed = SCATTER.map(function (place, i) {
          return clock.wait((2 - i) * 80).then(function () {
            return stage.throwBook(i, { x: place[0], y: 0, rot: place[1] }, 20 + i * 7, 560 + i * 70, 340 + i * 60, function () {
              sfx('thud'); stage.dust(place[0], 3);
            });
          }).then(function () { return stage.bounceBook(i, 5 - i, 300); });
        });
        clock.wait(330).then(function () { if (shot) shot(); });
        clock.wait(260).then(function () { amir.pose = 'hit'; return stage.hop('amir', 5, 260); });
        await clock.tween(240, function (e, t) { aina.y = Math.sin(t * Math.PI) * 7; aina.rot = 16 * (1 - t); aina.x = -9; }, 'linear');
        aina.y = 0; aina.pose = 'slide';
        sfx('thud'); stage.dust(-9, 5);
        await stage.squash('aina', 220, 0.2);
        await Promise.all(landed);
        await clock.wait(420);
        aina.pose = 'duck';
        await clock.tween(180, function (t) { aina.x = -9 - 4 * t; });
        aina.pose = 'show';
        await stage.hop('aina', 4, 220);
        amir.pose = 'idle';
      },
      pickUp: async function () {
        await stage.squash('amir', 200, 0.14);
        await stage.move('amir', 41, 'run', 200);
        for (var n = 0; n < 3; n += 1) {
          var i = 2 - n;
          amir.pose = 'duck'; amir.flip = -1;
          await stage.squash('amir', 170, 0.08);
          await stage.handBook(i, 'amir', n, 230);
          amir.pose = 'hold';
          await stage.squash('amir', 130, 0.07);
          if (n < 2) await stage.move('amir', 41 - (n + 1) * 8, 'carry', 260);
          if (n === 1 && shot) shot();
        }
        aina.pose = 'idle';
        await stage.hop('aina', 4, 230);
      },
      give: async function () {
        await stage.move('amir', 20, 'carry', 440);
        amir.pose = 'hold';
        aina.pose = 'hold';
        for (var n = 0; n < 3; n += 1) {
          await stage.handBook(n, 'aina', n, 260);
          if (n === 0) { if (shot) shot(); }
        }
        await stage.squash('aina', 180, 0.1);
        sfx('cheer');
        amir.cycle = 'cheer'; amir.since = 0;
        await Promise.all([stage.hop('amir', 9, 360), stage.hop('aina', 6, 360)]);
        await Promise.all([stage.hop('amir', 7, 320), stage.hop('aina', 4, 320)]);
        amir.cycle = null; amir.pose = 'idle';
      },
    };

    // What happens when the player picks an action the story is not ready for.
    async function tryTooEarly(name) {
      var who = name === 'carry' || name === 'drop' ? 'aina' : 'amir';
      var actor = stage.actors[who];
      await stage.squash(who, 180, 0.1);
      if (name === 'pickUp') { actor.pose = 'duck'; await clock.wait(420); actor.flip *= -1; await clock.wait(320); actor.flip *= -1; }
      if (name === 'give') { actor.pose = 'interact'; await clock.wait(520); }
      if (name === 'carry' || name === 'drop') { actor.pose = 'think'; await clock.wait(520); }
      actor.pose = 'wide';
      sfx('trip');
      await stage.hop(who, 3, 200);
      await clock.wait(500);
    }

    return {
      actorFor: function (act) { return act === 'carry' || act === 'drop' ? 'aina' : 'amir'; },
      setup: function (act) { stage.clear(); setups[act](); stage.draw(0); },
      play: function (act, onPhoto) { shot = onPhoto || null; return acts[act]().then(function () { shot = null; }); },
      tryTooEarly: tryTooEarly,
    };
  }

  window.TenseTales.stage.fallenBooks = { create: create };
})();
