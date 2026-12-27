// Choreography for "Cooking Together". Aina has the sink and the board, Amir
// has the pot; both stand behind the counter, facing us.
(function () {
  var TOP = 13.2; var AINA = -26; var AMIR = 26; var SEAT = -14;
  var SINK = -43; var BOARD = -16; var POT = 45; var KNIFE = 0; var LADLE = 47;
  var BOWLS = [{ x: 10, spoon: 13.5 }, { x: 24, spoon: 27.5 }];
  function create(stage) {
    var play = window.TenseTales.stage.acting.create(stage);
    var clock = stage.clock; var sfx = play.sfx; var be = play.be; var shot = play.shot; var p = stage.prop;
    var aina = stage.actors.aina; var amir = stage.actors.amir;
    var spoons = [p.spoonA, p.spoonB]; var bowls = [p.bowlA, p.bowlB];
    // Changes a picture without turning the thing round.
    function show(b, view) { b.view = view; b.shownView = view; }

    function base(now) {
      stage.setActor('aina', { x: now.seat || AINA, base: 7, flip: 1, pose: 'desk', mood: now.mood || 'calm' });
      stage.setActor('amir', { x: AMIR, base: 7, flip: 1, pose: 'desk', mood: now.mood || 'calm' });
      p.board.put({ x: BOARD, y: TOP, shelf: true });
      p.tap.put({ x: SINK, y: TOP, shelf: true, view: 'off' });
      p.basin.put({ x: SINK, y: TOP, shelf: true });
      p.knife.put({ x: KNIFE, y: TOP, shelf: true });
      p.pot.put({ x: POT, y: TOP, shelf: true, view: now.soup ? 'soup' : 'empty' });
      p.ladle.put({ x: LADLE, y: TOP + 4, shelf: true, rot: 10 });
      p.steam.put({ x: POT, y: TOP + 15, shelf: true, hidden: !now.soup });
      if (now.soup) p.veg.put({ x: POT, y: TOP + 4, shelf: true, hidden: true, view: 'cut' });
      else p.veg.put({ x: BOARD, y: TOP + 1.5, shelf: true, view: now.veg });
      BOWLS.forEach(function (b, i) {
        bowls[i].put({ x: b.x, y: TOP, shelf: true, view: now.bowls || 'empty' });
        spoons[i].put({ x: b.spoon, y: TOP + 2.5, shelf: true, rot: 24, view: 'empty' });
      });
    }
    var setups = {
      wash: function () { base({ veg: 'muddy' }); },
      cut: function () { base({ veg: 'clean', mood: 'happy' }); },
      cook: function () { base({ veg: 'cut', mood: 'happy' }); },
      eat: function () { base({ soup: true, bowls: 'soup', mood: 'happy' }); },
      end: function () { base({ soup: true, seat: SEAT, mood: 'relief' }); },
    };

    async function lay(who, b, to, side) {
      await Promise.all([stage.throwBook(b, to, 1.5, 200, 0), stage.letGo(who, 260, side)]);
      b.shelf = true; sfx('step');
    }
    async function turnTap(view) {
      await stage.reach('aina', { x: SINK + 6, y: TOP + 15 }, 260, 2, 'r');
      show(p.tap, view); if (view === 'on') sfx('water');
      await stage.letGo('aina', 240, 'r');
    }
    async function holdLadle() {
      await stage.grab('amir', p.ladle, 260);
      p.ladle.tilt = 10; sfx('pick');
    }
    async function stir(times) {
      for (var i = 0; i < times; i += 1) {
        await stage.reach('amir', { x: POT - 3.5, y: TOP + 17.5 }, 190, -1);
        await stage.reach('amir', { x: POT + 3.5, y: TOP + 18.5 }, 190, 1.5);
      }
    }
    async function serve(i) {
      await stage.reach('amir', { x: POT - 2, y: TOP + 27 }, 230);
      var walk = i === 0 ? stage.move('amir', 14, 'walk', 420, true) : Promise.resolve();
      await Promise.all([walk, stage.reach('amir', { x: BOWLS[i].x + 1, y: TOP + 24 }, 420, 2)]);
      p.ladle.tilt = 32; await clock.wait(110); show(bowls[i], 'soup'); sfx('splash'); await clock.wait(110); p.ladle.tilt = 10;
      walk = i === 0 ? stage.move('amir', AMIR, 'walk', 420, true) : Promise.resolve();
      await Promise.all([walk, stage.reach('amir', { x: POT - 2, y: TOP + 27 }, 400, 2)]);
      await stage.reach('amir', { x: POT + 1, y: TOP + 18 }, 200);
    }
    async function eatWith(who, i, spoonfuls) {
      var a = stage.actors[who]; var spoon = spoons[i];
      be(a, 'desk', 'happy', { x: BOWLS[i].x, y: TOP });
      await stage.grab(who, spoon, 260); spoon.tilt = 24; sfx('pick');
      for (var n = 0; n < spoonfuls; n += 1) {
        await stage.reach(who, { x: BOWLS[i].x + 3, y: TOP + 6.5 }, 180);
        show(spoon, 'full'); a.mood = 'focus';
        spoon.tilt = 72; a.look = { x: a.x + 6, y: 28 };
        clock.wait(200).then(function () { a.mood = 'joy'; });
        await stage.reach(who, { x: a.x + 7, y: 31 }, 330, 1);
        show(spoon, 'empty'); a.mood = 'relief'; a.look = null; if (n === 0 && i === 1) shot();
        show(bowls[i], n === spoonfuls - 1 ? 'empty' : 'half');
        await clock.wait(260); spoon.tilt = 24;
      }
      await stage.reach(who, { x: BOWLS[i].spoon, y: TOP + 8 }, 240);
      await lay(who, spoon, { x: BOWLS[i].spoon, y: TOP + 2.5, rot: 24 });
    }

    var acts = {
      wash: async function () {
        be(aina, 'desk', 'focus', { x: BOARD, y: TOP }); be(amir, 'desk', 'calm', { x: AINA, y: 40 }); await clock.wait(120);
        await stage.grab('aina', p.veg, 280, 'l'); sfx('pick');
        aina.look = { x: SINK, y: TOP + 6 };
        await stage.reach('aina', { x: SINK - 3, y: TOP + 17 }, 380, 3, 'l');
        await turnTap('on');
        for (var i = 0; i < 3; i += 1) {
          await stage.reach('aina', { x: SINK - 5, y: TOP + 9.5 }, 170, 0, 'l');
          if (i) show(p.veg, i === 1 ? 'some' : 'clean');
          if (i === 1) { sfx('water'); shot(); }
          await stage.reach('aina', { x: SINK - 1, y: TOP + 12 }, 170, 0, 'l');
        }
        aina.mood = 'happy';
        await stage.reach('aina', { x: SINK + 1, y: TOP + 17 }, 180, 0, 'l');
        await turnTap('off');
        aina.look = { x: BOARD, y: TOP }; amir.mood = 'happy';
        await stage.reach('aina', { x: BOARD, y: TOP + 7 }, 360, 3, 'l');
        await lay('aina', p.veg, { x: BOARD, y: TOP + 1.5 }, 'l');
        be(aina, 'desk', 'happy'); await clock.wait(180);
      },
      cut: async function () {
        be(aina, 'desk', 'focus', { x: BOARD, y: TOP }); amir.look = { x: BOARD, y: TOP }; await clock.wait(120);
        // One hand holds the far end still, well away from the blade.
        await Promise.all([stage.reach('aina', { x: BOARD - 7, y: TOP + 5.5 }, 280, 0, 'l'), stage.grab('aina', p.knife, 280)]);
        sfx('pick');
        for (var i = 0; i < 6; i += 1) {
          await stage.reach('aina', { x: KNIFE + 1 - i * 0.7, y: TOP + 10.5 }, 110);
          await stage.reach('aina', { x: KNIFE + 1 - i * 0.7, y: TOP + 5 }, 80);
          sfx('chop'); if (i === 1) show(p.veg, 'part'); if (i === 4) show(p.veg, 'cut');
          if (i === 2) shot();
        }
        aina.mood = 'happy';
        await stage.reach('aina', { x: KNIFE, y: TOP + 6 }, 180);
        await Promise.all([lay('aina', p.knife, { x: KNIFE, y: TOP }), stage.letGo('aina', 260, 'l')]);
        be(aina, 'desk', 'happy'); await clock.wait(180);
      },
      cook: async function () {
        be(amir, 'desk', 'focus', { x: BOARD, y: TOP }); aina.look = { x: 6, y: 40 };
        await stage.move('amir', 5, 'walk', 520, true);
        await stage.grab('amir', p.board, 260, 'l');
        stage.attach(p.veg, { grip: 'amir', side: 'l' }); sfx('pick');
        await stage.reach('amir', { x: BOARD + 5, y: TOP + 13 }, 200, 0, 'l');
        amir.look = { x: POT, y: TOP + 10 };
        await Promise.all([stage.move('amir', AMIR, 'walk', 560, true), stage.reach('amir', { x: 31, y: TOP + 19 }, 560, 2, 'l')]);
        // In they go.
        p.board.tilt = 34; p.veg.tilt = 34; await clock.wait(150);
        await stage.throwBook(p.veg, { x: POT, y: TOP + 4 }, 6, 300, 0);
        p.veg.hidden = true; show(p.pot, 'soup'); sfx('splash'); p.steam.hidden = false; amir.mood = 'happy';
        p.board.tilt = 0; await clock.wait(120);
        // The board goes back to Aina through the air.
        aina.look = { x: 0, y: 40 };
        await Promise.all([stage.throwBook(p.board, { x: BOARD, y: TOP }, 11, 520, 0), stage.letGo('amir', 260, 'l')]);
        p.board.shelf = true; sfx('step'); aina.mood = 'joy';
        amir.mood = 'focus'; await holdLadle(); aina.mood = 'happy';
        clock.wait(330).then(shot);
        await stir(2);
        amir.mood = 'happy';
        await serve(1); await serve(0);
        await lay('amir', p.ladle, { x: LADLE, y: TOP + 4, rot: 10 });
        be(amir, 'desk', 'happy'); aina.look = null; await clock.wait(160);
      },
      eat: async function () {
        be(amir, 'desk', 'happy', { x: AINA, y: 40 });
        await stage.move('aina', SEAT, 'walk', 420, true);
        await Promise.all([eatWith('aina', 0, 2), clock.wait(130).then(function () { return eatWith('amir', 1, 2); })]);
        sfx('cheer'); be(aina, 'cheerB', 'joy'); be(amir, 'cheerA', 'joy'); await clock.wait(620);
        be(aina, 'desk', 'relief'); be(amir, 'desk', 'relief'); await clock.wait(260);
      },
    };

    async function tooEarly(name, who) {
      if (name === 'wash') {
        // Water, but nothing to put under it.
        be(aina, 'desk', 'focus', { x: SINK, y: TOP }); await turnTap('on');
        aina.mood = 'puzzled'; await clock.wait(420); await turnTap('off');
      } else if (name === 'cut') {
        // One chop, and the mud jumps up at her.
        be(aina, 'desk', 'focus', { x: BOARD, y: TOP }); await stage.grab('aina', p.knife, 260);
        await stage.reach('aina', { x: KNIFE, y: TOP + 11 }, 160); await stage.reach('aina', { x: KNIFE, y: TOP + 6 }, 90);
        sfx('thud'); be(aina, 'desk', 'shock'); await stage.squash('aina', 160, 0.04);
        await stage.reach('aina', { x: KNIFE, y: TOP + 6 }, 60); await lay('aina', p.knife, { x: KNIFE, y: TOP });
        aina.look = { x: BOARD, y: TOP }; aina.mood = 'puzzled'; await clock.wait(420);
      } else if (name === 'cook') {
        be(amir, 'desk', 'focus', { x: POT, y: TOP + 8 }); await holdLadle(); await stir(2);
        amir.mood = 'puzzled'; await clock.wait(380); await lay('amir', p.ladle, { x: LADLE, y: TOP + 4, rot: 10 });
      } else {
        // A big mouthful of nothing.
        var spoon = spoons[1]; be(amir, 'desk', 'happy', { x: BOWLS[1].x, y: TOP });
        await stage.grab('amir', spoon, 260); spoon.tilt = 72;
        clock.wait(180).then(function () { amir.mood = 'joy'; });
        await stage.reach('amir', { x: AMIR + 7, y: 31 }, 380, 1);
        amir.mood = 'puzzled'; amir.look = { x: AMIR + 6, y: 26 }; await clock.wait(480);
        spoon.tilt = 24; await stage.reach('amir', { x: BOWLS[1].spoon, y: TOP + 8 }, 240);
        await lay('amir', spoon, { x: BOWLS[1].spoon, y: TOP + 2.5, rot: 24 });
      }
      await play.shrug(who);
    }
    return play.cast({
      setups: setups, acts: acts, tooEarly: tooEarly,
      actorFor: function (act) { return act === 'cook' || act === 'eat' ? 'amir' : 'aina'; },
      finale: function () { be(aina, 'cheerB', 'joy'); be(amir, 'cheerA', 'joy'); },
      sleeper: 'aina',
    });
  }
  // Drawn in this order: the vegetables go behind the rim of the sink and the pot.
  window.TenseTales.stage.stories['cooking-together'] = {
    place: 'kitchen',
    things: [['board', 'board'], ['tap', 'tap'], ['veg', 'veg'], ['basin', 'basin'], ['knife', 'knife'], ['steam', 'steam'], ['ladle', 'ladle'], ['pot', 'pot'], ['spoon', 'spoonA'], ['spoon', 'spoonB'], ['bowl', 'bowlA'], ['bowl', 'bowlB']],
    create: create,
  };
})();
