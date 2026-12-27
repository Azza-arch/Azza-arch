// Choreography for "Getting Ready".
(function () {
  var DOOR = -40; var BAG = 23; var HOOK = { x: -13.5, y: 22.5 }; var GATE = 38;
  var BACK = { by: 'amir', x: 27, y: 110 };
  function create(stage) {
    var play = window.TenseTales.stage.acting.create(stage);
    var clock = stage.clock; var sfx = play.sfx; var be = play.be; var shot = play.shot;
    var amir = stage.actors.amir; var bag = stage.prop.bag; var keys = stage.prop.keys;
    function base(x, pose, mood) {
      stage.setActor('aina', { x: 90, hidden: true });
      stage.setActor('amir', { x: x, flip: 1, pose: pose, mood: mood });
    }
    function hung() { keys.put({ x: HOOK.x, y: HOOK.y, shelf: true, behind: true }); }
    var setups = {
      pickUp: function () { base(DOOR, 'idle', 'calm'); bag.put({ x: BAG }); hung(); },
      putOn: function () { base(BAG - 13, 'hold', 'happy'); bag.put({ holder: 'amir' }); hung(); },
      take: function () { base(BAG - 13, 'straps', 'happy'); bag.put({ worn: BACK, behind: true }); hung(); },
      leave: function () { base(HOOK.x - 13, 'phoneUp', 'happy'); bag.put({ worn: BACK, behind: true }); keys.put({ grip: 'amir', side: 'r' }); },
      end: function () { base(GATE, 'wave', 'happy'); amir.flip = -1; bag.put({ worn: BACK, behind: true }); keys.put({ grip: 'amir', side: 'r' }); },
    };
    async function jingle() { for (var i = 0; i < 4; i += 1) { keys.tilt = i % 2 ? 16 : -16; await clock.wait(85); } keys.tilt = 0; }
    var acts = {
      pickUp: async function () {
        be(amir, 'idle', 'happy', { x: BAG, y: 8 }); await stage.squash('amir', 180, 0.06);
        await stage.move('amir', BAG - 13, 'walk', 1500);
        be(amir, 'crouch', 'focus', { x: BAG, y: 6 }); await clock.wait(170);
        await stage.grab('amir', bag, 280);
        amir.pose = 'hold';
        clock.wait(330).then(shot);
        await stage.putOnPile(bag, 'amir', 0, 430);
        be(amir, 'hold', 'happy'); await stage.squash('amir', 220, 0.08);
        await clock.wait(200);
      },
      putOn: async function () {
        be(amir, 'hold', 'focus'); await stage.squash('amir', 200, 0.09);
        // Swing it up and over, then settle the straps.
        stage.attach(bag, { grip: 'amir', side: 'r' });
        be(amir, 'overShoulder', 'focus', { x: amir.x - 40, y: 40 });
        await clock.wait(230);
        bag.behind = true; stage.attach(bag, { worn: BACK });
        sfx('thud'); be(amir, 'straps', 'happy');
        await clock.wait(150);
        await stage.hop('amir', 4, 240);
        clock.wait(80).then(shot);
        await clock.wait(380);
      },
      take: async function () {
        be(amir, 'idle', 'happy', HOOK);
        await stage.move('amir', HOOK.x - 13, 'walk', 1250);
        amir.flip = 1; be(amir, 'idle', 'focus', HOOK); await clock.wait(230);
        await stage.grab('amir', keys, 330);
        keys.behind = false; sfx('pick'); be(amir, 'phoneUp', 'happy', { x: amir.x + 15, y: 14 });
        await stage.letGo('amir', 260);
        clock.wait(160).then(shot);
        await jingle(); await clock.wait(300);
        amir.look = null; keys.moving = false;
      },
      leave: async function () {
        be(amir, 'phoneUp', 'happy', { x: DOOR, y: 30 }); await clock.wait(260);
        clock.wait(900).then(shot);
        await stage.move('amir', GATE, 'walk', 2300);
        amir.flip = -1; be(amir, 'wave', 'happy', { x: DOOR, y: 34 });
        await clock.wait(200);
        for (var i = 0; i < 2; i += 1) { amir.pose = 'phoneShow'; await clock.wait(150); amir.pose = 'wave'; await clock.wait(170); }
        amir.look = null;
      },
    };
    async function tooEarly(name) {
      if (play.holding('amir')) { await play.puzzle('amir'); return; }
      if (name === 'putOn' && !bag.worn) {
        // Straps on a bag that is not there.
        be(amir, 'overShoulder', 'happy'); await clock.wait(280); be(amir, 'straps', 'happy'); await clock.wait(350);
        amir.look = { x: amir.x - 60, y: 24 }; amir.mood = 'puzzled'; await clock.wait(480);
      } else if (name === 'leave') {
        // Sets off, feels that something is missing, comes back.
        var home = amir.x;
        amir.mood = 'happy'; await stage.move('amir', home + 15, 'walk', 720);
        be(amir, 'straps', 'shock', { x: home - 40, y: 24 }); sfx('trip'); await stage.hop('amir', 3, 200);
        await stage.move('amir', home, 'run', 620); amir.flip = 1;
      } else if (name === 'pickUp') await play.patGround('amir');
      else await play.emptyHand('amir');
      await play.shrug('amir');
    }
    return play.cast({
      setups: setups, acts: acts, tooEarly: tooEarly, actorFor: function () { return 'amir'; },
      // "Putted on": the bag goes on the front.
      puzzle: function (who, act) {
        if (act !== 'putOn') return null;
        stage.attach(bag, { worn: { by: 'amir', x: 58, y: 116 } }); be(amir, 'shrug', 'puzzled', { x: amir.x + 8, y: 10 });
        return clock.wait(1100);
      },
      finale: function () { amir.mood = 'joy'; stage.hop('amir', 5, 280); },
    });
  }
  window.TenseTales.stage.stories['getting-ready'] = { place: 'home', things: [['backpack', 'bag'], ['keys', 'keys']], create: create };
})();
