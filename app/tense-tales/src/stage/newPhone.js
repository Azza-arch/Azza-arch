// Choreography for "The New Phone".
(function () {
  var AMIR = -15; var AINA = 43; var NEAR = 19;
  function create(stage) {
    var play = window.TenseTales.stage.acting.create(stage);
    var clock = stage.clock; var sfx = play.sfx; var be = play.be; var shot = play.shot;
    var amir = stage.actors.amir; var aina = stage.actors.aina; var phone = stage.prop.phone;
    function base(pose, mood, ainaX, ainaMood) {
      stage.setActor('amir', { x: AMIR, flip: 1, pose: pose, mood: mood });
      stage.setActor('aina', { x: ainaX, flip: -1, pose: 'idle', mood: ainaMood || 'calm' });
    }
    function inHand(view, more) { phone.put(Object.assign({ grip: 'amir', side: 'r', view: view }, more)); }
    var setups = {
      hold: function () { base('idle', 'calm', AINA); inHand('back', { hidden: true }); },
      look: function () { base('phoneUp', 'happy', AINA); inHand('off'); },
      show: function () { base('phoneLook', 'happy', AINA, 'puzzled'); inHand('on'); },
      cheer: function () { base('phoneShow', 'happy', NEAR, 'happy'); inHand('on'); },
      end: function () { base('phoneShow', 'happy', NEAR, 'happy'); inHand('photo'); },
    };
    var acts = {
      hold: async function () {
        be(amir, 'pocket', 'focus', { x: AMIR + 12, y: 8 }); await clock.wait(330);
        phone.hidden = false; sfx('pick');
        be(amir, 'phoneUp', 'happy', { x: AMIR + 16, y: 24 });
        await clock.wait(230); phone.view = 'off';
        await clock.wait(200); await stage.hop('amir', 3, 230);
        clock.wait(60).then(shot);
        await clock.wait(420);
        amir.look = null; aina.mood = 'puzzled';
      },
      look: async function () {
        be(amir, 'phoneLook', 'focus', { x: AMIR + 13, y: 22 }); await clock.wait(300);
        phone.view = 'on'; sfx('right'); await clock.wait(220);
        amir.mood = 'shock'; await stage.squash('amir', 200, 0.05);
        clock.wait(330).then(shot);
        // Two taps with the other hand.
        for (var i = 0; i < 2; i += 1) {
          await stage.reach('amir', function () { return { x: phone.x - 2, y: phone.y + 3 }; }, 170, 0, 'l');
          sfx('step'); await stage.letGo('amir', 150, 'l');
        }
        amir.mood = 'happy';
        await clock.wait(350);
        amir.look = null;
      },
      show: async function () {
        be(amir, 'wave', 'happy'); await clock.wait(330);
        aina.mood = 'happy';
        be(amir, 'phoneUp', 'happy');
        await stage.move('aina', NEAR, 'walk', 1000);
        be(amir, 'phoneShow', 'happy');
        be(aina, 'peek', 'focus', { x: AMIR + 22, y: 25 }); await clock.wait(330);
        clock.wait(200).then(shot);
        be(aina, 'startle', 'shock', { x: AMIR + 22, y: 25 }); await stage.hop('aina', 3, 220);
        be(aina, 'idle', 'happy'); await clock.wait(200);
      },
      cheer: async function () {
        be(amir, 'phoneShow', 'joy'); aina.mood = 'joy';
        await Promise.all([stage.squash('amir', 180, 0.1), stage.squash('aina', 180, 0.1)]);
        sfx('cheer'); amir.cycle = 'cheer'; aina.cycle = 'cheer';
        clock.wait(330).then(shot);
        await Promise.all([stage.hop('amir', 9, 350), stage.hop('aina', 8, 350)]);
        phone.view = 'photo'; sfx('shutter'); stage.flash();
        await Promise.all([stage.hop('amir', 8, 330), stage.hop('aina', 9, 330)]);
        amir.cycle = null; aina.cycle = null;
        be(amir, 'phoneShow', 'happy'); be(aina, 'idle', 'happy');
        await clock.wait(320);
      },
    };
    async function tooEarly(name) {
      var empty = phone.hidden;
      if (name === 'cheer') {
        // Cheers all alone, and notices.
        amir.cycle = 'cheer'; amir.mood = 'joy'; aina.mood = 'puzzled';
        await stage.hop('amir', 6, 320); await clock.wait(150);
        amir.cycle = null; be(amir, 'shrug', 'puzzled'); await clock.wait(650); return;
      }
      aina.mood = 'puzzled';
      if (name === 'show' && !empty) { be(amir, 'phoneShow', 'happy'); await clock.wait(450); amir.mood = 'puzzled'; amir.look = { x: AMIR + 20, y: 20 }; await clock.wait(500); }
      else if (name === 'look' && empty) { be(amir, 'phoneLook', 'focus', { x: AMIR + 13, y: 20 }); await clock.wait(650); }
      else if (empty) await play.emptyHand('amir');
      await play.shrug('amir');
    }
    return play.cast({
      setups: setups, acts: acts, tooEarly: tooEarly, actorFor: function () { return 'amir'; },
      puzzle: function (who, act) {
        if (act !== 'show') return null;
        phone.tilt = 180; be(amir, 'phoneShow', 'happy'); aina.mood = 'puzzled'; aina.pose = 'scratch';
        return clock.wait(550).then(function () { amir.mood = 'puzzled'; amir.look = { x: AMIR + 20, y: 20 }; return clock.wait(550); });
      },
      finale: function () { amir.cycle = 'cheer'; aina.cycle = 'cheer'; amir.mood = 'joy'; aina.mood = 'joy'; },
      sleeper: 'aina',
    });
  }
  window.TenseTales.stage.stories['the-new-phone'] = { place: 'street', things: [['phone', 'phone']], create: create };
})();
