// Acting that every story shares: being puzzled, running down, reaching for
// something that is not there. A story adds its own setups and acts.
(function () {
  function create(stage) {
    var clock = stage.clock;
    var sfx = function (name) { if (!clock.silent) window.TenseTales.stage.sfx.play(name); };
    var onPhoto = null; var napping = null;
    function be(actor, pose, mood, look) { actor.pose = pose; if (mood) actor.mood = mood; actor.look = look || null; }
    function holding(who) { return stage.props.some(function (b) { return b.holder === who; }); }
    function manner(actor) { return /^sit/.test(actor.pose) ? 'sit' : /^desk/.test(actor.pose) || actor.base ? 'desk' : 'stand'; }

    // "Did I do that right?" with or without something in their arms.
    async function puzzle(who) {
      var actor = stage.actors[who]; var how = manner(actor);
      be(actor, holding(who) ? (how === 'sit' ? 'sitRead' : how === 'desk' ? 'readHold' : 'scratchHold') : how === 'desk' ? 'deskThink' : 'scratch', 'puzzled', { x: actor.x + actor.flip * 20, y: 90 });
      await clock.wait(850);
    }
    // A toy with no spring in it: one twitch, then it runs down.
    async function limp(who) {
      var actor = stage.actors[who]; var how = manner(actor); var full = holding(who);
      if (how === 'stand') be(actor, full ? 'peek' : 'offer', 'calm'); else await stage.squash(who, 160, 0.05);
      await clock.wait(220);
      actor.quick = 5; be(actor, how === 'sit' ? 'sitNap' : how === 'desk' ? 'deskNap' : full ? 'limpHold' : 'limp', 'asleep');
      await clock.wait(900);
      actor.quick = 0;
    }
    // Pats the grass, looks both ways: nothing there.
    async function patGround(who) {
      var actor = stage.actors[who]; var front = actor.x + actor.flip * 14;
      be(actor, 'pat', 'focus', { x: front, y: 0 });
      await clock.wait(330); actor.pose = 'crouch'; await clock.wait(150); actor.pose = 'pat'; await clock.wait(260);
      be(actor, 'crouch', 'puzzled', { x: front - 60, y: 20 }); await clock.wait(330);
      actor.look = { x: actor.x + 70, y: 20 }; await clock.wait(330);
    }
    // Holds out a hand, then sees that it is empty.
    async function emptyHand(who) {
      var actor = stage.actors[who]; var front = actor.x + actor.flip * 14;
      be(actor, 'offer', 'happy'); await clock.wait(480);
      be(actor, 'offer', 'puzzled', { x: front, y: 16 }); await clock.wait(420);
    }
    async function shrug(who) {
      be(stage.actors[who], 'shrug', 'puzzled');
      sfx('trip');
      await stage.hop(who, 2, 180);
      await clock.wait(450);
    }
    // Eyes that move along the lines of a page.
    async function readLines(actor, lines, x, y) {
      for (var i = 0; i < lines; i += 1) {
        actor.look = { x: x - 9, y: y }; await clock.wait(190);
        actor.look = { x: x + 9, y: y }; await clock.wait(260);
      }
    }

    // story: { setups, acts, tooEarly(name, who), actorFor(act), finale(), puzzle?(who, act), sleeper? }
    function cast(story) {
      var api = {
        actorFor: story.actorFor,
        setup: function (act) { napping = null; stage.clear(); story.setups[act](); stage.draw(0); },
        play: function (act, photo) { onPhoto = photo || null; return story.acts[act]().then(function () { onPhoto = null; }); },
        tryTooEarly: async function (name, who) {
          who = who || story.actorFor(name);
          await stage.squash(who, 160, stage.actors[who].base ? 0.04 : 0.08);
          await story.tooEarly(name, who);
        },
        puzzle: function (who, act) { return (story.puzzle && story.puzzle(who, act)) || puzzle(who); },
        limp: limp,
        finale: story.finale,
        // Nobody has touched anything for a while.
        nap: function () {
          var actor = stage.actors[story.sleeper || 'amir']; var how = manner(actor); var full = holding(actor.name);
          napping = { actor: actor, pose: actor.pose, mood: actor.mood, look: actor.look };
          actor.quick = 5; be(actor, how === 'sit' ? 'sitNap' : how === 'desk' ? 'deskNap' : full || stage.props.some(function (b) { return b.grip || b.worn; }) ? (full ? 'limpHold' : 'limp') : 'doze', 'asleep');
          return actor;
        },
        wake: function () {
          if (!napping) return;
          var was = napping; var actor = was.actor; napping = null;
          actor.quick = 0; be(actor, /^(sit|desk|read|hold)/.test(was.pose) ? was.pose : 'startle', 'shock');
          var back = function () { if (actor.mood === 'shock') { be(actor, was.pose, was.mood, was.look); } };
          (actor.base || /^sit/.test(was.pose) ? clock.wait(420) : stage.hop(actor.name, 5, 240)).then(back);
        },
        isNapping: function () { return Boolean(napping); },
      };
      return api;
    }
    return { sfx: sfx, be: be, holding: holding, puzzle: puzzle, limp: limp, patGround: patGround, emptyHand: emptyHand, shrug: shrug, readLines: readLines, cast: cast, shot: function () { if (onPhoto) onPhoto(); } };
  }
  window.TenseTales.stage.acting = { create: create };
  window.TenseTales.stage.stories = {};
})();
