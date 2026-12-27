// Choreography for "Doing Homework". Aina sits behind the desk, facing us.
(function () {
  var TOP = 13.2; var LAPTOP = -25; var FOLDER = 26; var BOOK = 1;
  function create(stage) {
    var play = window.TenseTales.stage.acting.create(stage);
    var clock = stage.clock; var sfx = play.sfx; var be = play.be; var shot = play.shot;
    var aina = stage.actors.aina; var laptop = stage.prop.laptop; var book = stage.prop.book; var folder = stage.prop.folder; var pencil = stage.prop.pencil;
    function base(pose, mood, views) {
      stage.setActor('amir', { x: 110, hidden: true });
      stage.setActor('aina', { x: 0, base: 7, flip: 1, pose: pose, mood: mood });
      laptop.put({ x: LAPTOP, y: TOP, shelf: true, view: views.laptop });
      folder.put({ x: FOLDER, y: TOP - 2.5, shelf: true, view: views.folder });
      book.put({ x: BOOK, y: TOP, shelf: true, view: 'flat' });
      pencil.put({ x: 43, y: TOP - 3, shelf: true, rot: 78 });
    }
    var setups = {
      open: function () { base('desk', 'calm', { laptop: 'shut', folder: 'blank' }); },
      read: function () { base('desk', 'happy', { laptop: 'open', folder: 'blank' }); },
      write: function () { base('desk', 'happy', { laptop: 'open', folder: 'blank' }); },
      close: function () { base('desk', 'happy', { laptop: 'open', folder: 'full' }); },
      end: function () { base('desk', 'relief', { laptop: 'open', folder: 'shut' }); },
    };
    var acts = {
      open: async function () {
        be(aina, 'desk', 'focus', { x: LAPTOP, y: TOP }); await clock.wait(200);
        await stage.reach('aina', { x: LAPTOP + 6, y: TOP + 6 }, 280, 0, 'l');
        laptop.view = 'open'; sfx('pick');
        await stage.reach('aina', { x: LAPTOP + 7, y: TOP + 20 }, 260, 0, 'l');
        await stage.letGo('aina', 230, 'l');
        aina.mood = 'happy'; clock.wait(100).then(shot);
        await stage.reach('aina', { x: LAPTOP + 9, y: TOP + 7 }, 170, 0, 'l');
        for (var i = 0; i < 3; i += 1) { sfx('step'); await stage.reach('aina', { x: LAPTOP + 7 + i * 2, y: TOP + (i % 2 ? 7 : 5) }, 110, 0, 'l'); }
        await stage.letGo('aina', 200, 'l');
        aina.look = null;
      },
      read: async function () {
        be(aina, 'desk', 'focus', { x: BOOK, y: TOP }); await clock.wait(150);
        await stage.grab('aina', book, 270);
        aina.pose = 'readHold'; book.view = 'cover';
        await stage.putOnPile(book, 'aina', 0, 380);
        book.view = 'open'; await clock.wait(230);
        clock.wait(420).then(shot);
        await play.readLines(aina, 3, 10, 20);
        aina.mood = 'joy'; await clock.wait(420);
        // Back on the desk, shut.
        aina.mood = 'happy'; book.view = 'flat';
        aina.look = { x: BOOK, y: TOP };
        await stage.throwBook(book, { x: BOOK, y: TOP, rot: 0 }, 2, 300, 0); book.shelf = true; sfx('step');
        be(aina, 'desk', 'happy'); await clock.wait(180);
      },
      write: async function () {
        be(aina, 'desk', 'focus', { x: 38, y: TOP }); await clock.wait(120);
        await stage.reach('aina', { x: 32, y: TOP + 9 }, 260);
        // The pencil rolls up into her hand.
        stage.attach(pencil, { grip: 'aina', side: 'r', tilt: 24 }); sfx('pick');
        be(aina, 'deskWrite', 'focus', { x: 29, y: TOP });
        var views = ['some', 'more', 'full'];
        for (var line = 0; line < 3; line += 1) {
          await stage.reach('aina', { x: 26, y: TOP + 14.5 - line * 1.2 }, 150);
          folder.view = 'blank'; folder.view = views[line]; folder.shownView = views[line];
          if (line === 1) shot();
          for (var i = 1; i <= 4; i += 1) { await stage.reach('aina', { x: 26 + i * 2, y: TOP + (i % 2 ? 15.3 : 14.3) - line * 1.2 }, 85); }
          sfx('step');
        }
        aina.mood = 'happy';
        await stage.reach('aina', { x: 32, y: TOP + 11 }, 200);
        await Promise.all([stage.throwBook(pencil, { x: 43, y: TOP - 3, rot: 78 }, 2, 260, 0), stage.letGo('aina', 260)]);
        pencil.shelf = true; sfx('step'); be(aina, 'desk', 'happy'); await clock.wait(180);
      },
      close: async function () {
        be(aina, 'desk', 'happy', { x: FOLDER, y: TOP }); await clock.wait(150);
        await stage.reach('aina', { x: FOLDER + 4, y: TOP + 9 }, 260);
        folder.view = 'shut'; await stage.reach('aina', { x: FOLDER - 4, y: TOP + 6 }, 240, 5);
        sfx('thud'); await stage.squash('aina', 160, 0.03);
        clock.wait(60).then(shot);
        await stage.letGo('aina', 240);
        sfx('cheer'); be(aina, 'cheerB', 'joy'); await clock.wait(620);
        be(aina, 'desk', 'relief'); await clock.wait(260);
      },
    };
    async function tooEarly(name) {
      if (name === 'write') {
        // Writes on the air.
        be(aina, 'deskWrite', 'focus', { x: 22, y: 34 });
        for (var i = 0; i < 5; i += 1) await stage.reach('aina', { x: 17 + i * 2, y: i % 2 ? 36 : 32 }, 120);
        await stage.letGo('aina', 180);
      } else if (name === 'close' || name === 'open') {
        var side = name === 'open' ? 'l' : 'r'; var at = name === 'open' ? LAPTOP + 8 : FOLDER - 4;
        be(aina, 'desk', 'focus', { x: at, y: TOP }); await stage.reach('aina', { x: at, y: TOP + 7 }, 280, 0, side);
        aina.mood = 'puzzled'; await clock.wait(380); await stage.letGo('aina', 200, side);
      } else {
        be(aina, 'deskThink', 'puzzled', { x: -42, y: 50 }); await clock.wait(700);
      }
      await play.shrug('aina');
    }
    return play.cast({
      setups: setups, acts: acts, tooEarly: tooEarly, actorFor: function () { return 'aina'; },
      finale: function () { be(aina, 'cheerB', 'joy'); },
      sleeper: 'aina',
    });
  }
  window.TenseTales.stage.stories['doing-homework'] = { place: 'study', things: [['laptop', 'laptop'], ['folder', 'folder'], ['studyBook', 'book'], ['pencil', 'pencil']], create: create };
})();
