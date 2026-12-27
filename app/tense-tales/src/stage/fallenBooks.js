// Choreography for "The Fallen Books". Each act starts from its own `setup`,
// so it can be replayed, rewound or skipped to without playing the others.
// Every act ends where the next setup begins, so the story runs on unbroken.
(function () {
  var SCATTER = [[14, -8], [22.5, 6], [31, -4]];
  var REACH = 13; // how far in front of Amir a book is when he bends for it

  function create(stage) {
    var clock = stage.clock;
    var sfx = function (name) { window.TenseTales.stage.sfx.play(name); };
    var aina = stage.actors.aina;
    var amir = stage.actors.amir;
    var shot = null;
    function be(actor, pose, mood, look) { actor.pose = pose; if (mood) actor.mood = mood; actor.look = look || null; }
    function holding(who) { return stage.books.some(function (b) { return b.holder === who; }); }

    var setups = {
      carry: function () {
        stage.setActor('aina', { x: -40, flip: 1, pose: 'hold', mood: 'happy' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle', mood: 'happy' });
      },
      drop: function () {
        stage.setActor('aina', { x: -17, flip: 1, pose: 'hold', mood: 'happy' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle', mood: 'happy' });
      },
      pickUp: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'headhold', mood: 'worried' }); stage.layBooks(SCATTER);
        stage.setActor('amir', { x: 43, flip: -1, pose: 'idle', mood: 'worried' });
      },
      give: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'idle', mood: 'relief' });
        stage.setActor('amir', { x: SCATTER[0][0] + REACH, flip: -1, pose: 'hold', mood: 'happy' }); stage.giveBooks('amir', true);
      },
      end: function () {
        stage.setActor('aina', { x: -13, flip: 1, pose: 'hold', mood: 'relief' }); stage.giveBooks('aina');
        stage.setActor('amir', { x: 20, flip: -1, pose: 'idle', mood: 'happy' });
      },
    };

    var acts = {
      carry: async function () {
        be(aina, 'hold', 'focus', { x: 60, y: 30 });
        await stage.squash('aina', 220, 0.08);
        var walk = stage.move('aina', -17, 'carry', 1700);
        clock.wait(700).then(function () { aina.mood = 'happy'; aina.look = null; });
        clock.wait(950).then(function () { if (shot) shot(); });
        await walk;
        be(aina, 'hold', 'happy');
        await stage.squash('aina', 200, 0.05);
      },
      drop: async function () {
        // She is looking at Amir, not at the stone.
        await stage.move('aina', -9, 'carry', 560);
        sfx('trip');
        aina.quick = 21; be(aina, 'trip', 'shock', { x: 6, y: 0 });
        await clock.tween(200, function (t) { aina.x = -9 + 3 * t; }, 'out');
        var landed = SCATTER.map(function (place, i) {
          return clock.wait((2 - i) * 80).then(function () {
            return stage.throwBook(i, { x: place[0] - 1.5, y: 0, rot: place[1] }, 26 + i * 8, 760 + i * 90, 340 + i * 60, function () {
              sfx('thud'); stage.dust(place[0], 3);
            });
          }).then(function () { return stage.bounceBook(i, 6 - i, 340); });
        });
        clock.wait(230).then(function () { be(amir, 'startle', 'shock'); return stage.hop('amir', 4, 240); });
        // Arms go round to find her balance ...
        be(aina, 'windA', 'shock'); await clock.wait(190);
        if (shot) shot();
        be(aina, 'windB', 'shock'); await clock.wait(190);
        be(aina, 'windA', 'shock'); await clock.wait(150);
        // ... and do not find it.
        be(aina, 'sit', 'hurt');
        await clock.tween(230, function (e, t) { aina.x = -6 - 6 * t; aina.y = Math.sin(t * Math.PI) * 5; }, 'linear');
        aina.y = 0; sfx('thud'); stage.dust(-13, 5);
        await stage.squash('aina', 240, 0.16);
        await Promise.all(landed);
        aina.quick = 0; aina.mood = 'worried'; aina.look = { x: 22, y: 0 };
        be(amir, 'idle', 'worried');
        await clock.wait(260);
        be(aina, 'crouch', 'worried', { x: 22, y: 0 });
        await clock.tween(260, function (t) { aina.x = -12 - t; });
        be(aina, 'headhold', 'worried', { x: 22, y: 0 });
        await clock.wait(300);
        aina.look = null;
      },
      pickUp: async function () {
        be(amir, 'idle', 'focus', { x: SCATTER[2][0], y: 0 });
        await stage.squash('amir', 200, 0.1);
        for (var n = 0; n < 3; n += 1) {
          var i = 2 - n; var place = SCATTER[i][0];
          if (n) await stage.move('amir', place + REACH, 'carry', 420); else await stage.move('amir', place + REACH, 'walk', 160, true);
          be(amir, n ? 'crouchHold' : 'crouch', 'focus', { x: place, y: 0 });
          aina.look = { x: place, y: 0 };
          await clock.wait(120);
          if (n === 1 && shot) clock.wait(300).then(function () { if (shot) shot(); });
          // One hand under the pile, the other on the book.
          clock.wait(200).then(function () { amir.pose = 'crouchHold'; });
          await stage.pickBook(i, 'amir', n);
          be(amir, 'hold', 'focus', { x: place - 14, y: 0 });
          await clock.wait(130);
        }
        be(amir, 'hold', 'happy'); be(aina, 'idle', 'relief');
        await stage.hop('aina', 3, 230);
      },
      give: async function () {
        await stage.move('amir', 20, 'carry', 480);
        be(amir, 'hold', 'happy'); be(aina, 'hold', 'happy');
        await clock.wait(160);
        for (var n = 0; n < 3; n += 1) {
          if (n === 0) clock.wait(430).then(function () { if (shot) shot(); });
          await stage.passBook(n, 'amir', 'aina', n);
          if (n === 2) amir.pose = 'idle';
        }
        aina.mood = 'joy';
        await stage.squash('aina', 180, 0.08);
        sfx('cheer');
        amir.cycle = 'cheer'; amir.mood = 'joy';
        await Promise.all([stage.hop('amir', 8, 340), stage.hop('aina', 4, 340)]);
        await Promise.all([stage.hop('amir', 6, 300), stage.hop('aina', 3, 300)]);
        amir.cycle = null; be(amir, 'idle', 'happy'); aina.mood = 'relief';
        await clock.wait(200);
      },
    };

    // "Did I do that right?" with or without books in their arms.
    async function puzzle(who) {
      var actor = stage.actors[who];
      be(actor, holding(who) ? 'scratchHold' : 'scratch', 'puzzled', { x: actor.x + actor.flip * 20, y: 90 });
      await clock.wait(850);
    }
    // A toy with no spring in it: one twitch, then it runs down.
    async function limp(who) {
      var actor = stage.actors[who]; var full = holding(who);
      be(actor, full ? 'peek' : 'offer', 'calm');
      await clock.wait(220);
      actor.quick = 5; be(actor, full ? 'limpHold' : 'limp', 'asleep');
      await clock.wait(900);
      actor.quick = 0;
    }

    // What happens when the player picks an action the story is not ready for.
    async function tryTooEarly(name) {
      var who = name === 'carry' || name === 'drop' ? 'aina' : 'amir';
      var actor = stage.actors[who]; var front = actor.x + actor.flip * 14;
      // The other one can see that this will not work yet.
      stage.actors[who === 'aina' ? 'amir' : 'aina'].mood = 'puzzled';
      await stage.squash(who, 160, 0.08);
      if (holding(who)) { await puzzle(who); return; }
      if (name === 'pickUp') {
        // Pats the grass, looks both ways: nothing there.
        be(actor, 'pat', 'focus', { x: front, y: 0 });
        await clock.wait(330); actor.pose = 'crouch'; await clock.wait(150); actor.pose = 'pat'; await clock.wait(260);
        be(actor, 'crouch', 'puzzled', { x: front - 60, y: 20 }); await clock.wait(330);
        actor.look = { x: actor.x + 70, y: 20 }; await clock.wait(330);
      } else {
        // Holds out a hand, then sees that it is empty.
        be(actor, 'offer', 'happy'); await clock.wait(480);
        be(actor, 'offer', 'puzzled', { x: front, y: 16 }); await clock.wait(420);
      }
      be(actor, 'shrug', 'puzzled');
      sfx('trip');
      await stage.hop(who, 2, 180);
      await clock.wait(450);
    }

    return {
      actorFor: function (act) { return act === 'carry' || act === 'drop' ? 'aina' : 'amir'; },
      setup: function (act) { stage.clear(); setups[act](); stage.draw(0); },
      play: function (act, onPhoto) { shot = onPhoto || null; return acts[act]().then(function () { shot = null; }); },
      tryTooEarly: tryTooEarly, puzzle: puzzle, limp: limp,
    };
  }

  window.TenseTales.stage.fallenBooks = { create: create };
})();
