// Choreography for "Reading Under the Tree".
(function () {
  var SPOT = 13; var BOOK = 27;
  function create(stage) {
    var play = window.TenseTales.stage.acting.create(stage);
    var clock = stage.clock; var sfx = play.sfx; var be = play.be; var shot = play.shot;
    var amir = stage.actors.amir; var book = stage.prop.book; var leaf = stage.prop.leaf;
    var PAGE = { x: SPOT + 9, y: 8 };
    function base(x, pose, mood) {
      stage.setActor('aina', { x: 90, hidden: true });
      stage.setActor('amir', { x: x, flip: 1, pose: pose, mood: mood });
      leaf.put({ x: 34, y: 78, hidden: true });
    }
    var setups = {
      walk: function () { base(-46, 'idle', 'calm'); book.put({ x: BOOK, view: 'flat' }); },
      hold: function () { base(SPOT, 'idle', 'calm'); book.put({ x: BOOK, view: 'flat' }); },
      read: function () { base(SPOT, 'hold', 'happy'); book.put({ holder: 'amir', view: 'cover' }); },
      close: function () { base(SPOT, 'sitRead', 'happy'); amir.look = PAGE; book.put({ holder: 'amir', view: 'open' }); },
      end: function () { base(SPOT, 'sitRead', 'relief'); book.put({ holder: 'amir', view: 'cover' }); leaf.put({ worn: { by: 'amir', x: 47, y: 38 } }); },
    };
    var acts = {
      walk: async function () {
        be(amir, 'idle', 'happy', { x: 38, y: 50 });
        await stage.squash('amir', 200, 0.06);
        clock.wait(1150).then(shot);
        await stage.move('amir', SPOT, 'walk', 2300);
        be(amir, 'idle', 'happy', { x: 34, y: 90 });
        await clock.wait(420);
        be(amir, 'idle', 'calm');
      },
      hold: async function () {
        be(amir, 'crouch', 'focus', { x: BOOK, y: 0 });
        await clock.wait(200);
        await stage.grab('amir', book, 300);
        be(amir, 'crouchHold', 'focus', { x: BOOK, y: 12 });
        await clock.wait(90);
        amir.pose = 'hold'; book.view = 'cover';
        await stage.putOnPile(book, 'amir', 0, 420);
        be(amir, 'hold', 'happy', { x: SPOT + 9, y: 14 });
        await stage.squash('amir', 200, 0.05);
        clock.wait(120).then(shot);
        await clock.wait(480);
        amir.look = null;
      },
      read: async function () {
        // Down on the grass first, then the book opens.
        be(amir, 'crouchHold', 'calm', PAGE); await clock.wait(170);
        be(amir, 'sitRead', 'focus', PAGE); await clock.wait(260);
        sfx('step'); await stage.squash('amir', 200, 0.08);
        book.view = 'open'; sfx('pick'); await clock.wait(260);
        await play.readLines(amir, 2, PAGE.x, PAGE.y);
        clock.wait(250).then(shot);
        amir.mood = 'shock'; await clock.wait(420);
        amir.mood = 'joy'; await stage.squash('amir', 260, 0.05);
        await play.readLines(amir, 1, PAGE.x, PAGE.y);
        be(amir, 'sitRead', 'happy', PAGE);
      },
      close: async function () {
        be(amir, 'sitRead', 'relief', PAGE); await clock.wait(260);
        book.tilt = -8; await clock.wait(130);
        book.view = 'cover'; book.tilt = 0; sfx('thud'); await stage.squash('amir', 200, 0.06);
        clock.wait(140).then(shot);
        await clock.wait(260);
        // The clap shakes one leaf loose.
        leaf.put({ x: 34, y: 78 }); leaf.flying = true;
        await clock.tween(1100, function (e, t) {
          leaf.x = 34 + (SPOT - 34) * t + Math.sin(t * Math.PI * 3) * 6 * (1 - t); leaf.y = 78 + (38 - 78) * t; leaf.rot = Math.sin(t * Math.PI * 3) * 28;
        }, 'linear');
        stage.attach(leaf, { worn: { by: 'amir', x: 47, y: 38 } });
        be(amir, 'sitRead', 'shock', { x: SPOT, y: 95 }); await stage.squash('amir', 200, 0.05);
        await clock.wait(250);
        be(amir, 'sitRead', 'relief');
        await clock.wait(250);
      },
    };
    async function tooEarly(name) {
      if (play.holding('amir')) { await play.puzzle('amir'); return; }
      if (name === 'read') {
        // Reads his own two hands.
        be(amir, 'readHold', 'focus', { x: amir.x + 9, y: 12 }); await clock.wait(300);
        await play.readLines(amir, 1, amir.x + 9, 12);
      } else if (name === 'close') {
        be(amir, 'readHold', 'happy'); await clock.wait(260); amir.pose = 'hold'; sfx('thud'); await clock.wait(320);
      } else await play.patGround('amir');
      await play.shrug('amir');
    }
    return play.cast({
      setups: setups, acts: acts, tooEarly: tooEarly, actorFor: function () { return 'amir'; },
      // "Readed": the book itself is upside down.
      puzzle: function (who, act) {
        if (act !== 'read') return null;
        book.view = 'open'; book.tilt = 180; be(amir, 'readHold', 'puzzled', { x: SPOT + 9, y: 12 });
        return clock.wait(1000);
      },
      finale: function () { amir.mood = 'joy'; stage.hop('amir', 3, 260); },
    });
  }
  window.TenseTales.stage.stories['reading-under-the-tree'] = { place: 'park', things: [['storyBook', 'book'], ['leaf', 'leaf']], create: create };
})();
