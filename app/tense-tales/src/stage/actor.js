// The stage: a set, two actors, their props, and the light that tells the
// player what time it is. Everything is measured in "units": 100 units is the
// stage height, x = 0 is the middle and y = 0 is the ground, so a scene looks
// the same on a phone and a projector.
(function () {
  var HEIGHT = 64; // units; the drawing is 128 tall, so 1 unit is 2 of its pixels
  var BOOK = 4.6;

  function el(className, parent, html) {
    var node = document.createElement('span');
    node.className = className;
    if (html) node.innerHTML = html;
    parent.appendChild(node);
    return node;
  }
  // place: a key of sets.js. things: [[kind, id], ...] from props.js.
  function create(root, clock, place, things) {
    function sfx(name) { if (!clock.silent) window.TenseTales.stage.sfx.play(name); }
    root.textContent = '';
    var world = el('ts-world', root);
    el('ts-sky ts-sky-day', world);
    var warmSky = el('ts-sky ts-sky-warm', world);
    var dawnSky = el('ts-sky ts-sky-dawn', world);
    var nightSky = el('ts-sky ts-sky-night', world);
    var wheel = el('ts-wheel', world, '<i class="ts-sun"></i><i class="ts-moon"></i>');
    var clouds = [['ts-cloud ts-cloud-a', -46, 0.0016], ['ts-cloud ts-cloud-b', 38, 0.0010], ['ts-cloud ts-cloud-c', 104, 0.0013]].map(function (c) {
      return { el: el(c[0], world), x: c[1], speed: c[2] };
    });
    var light = { warm: 0, dawn: 0, night: 0, angle: 0, wind: 1 };
    var life = window.TenseTales.stage.life.create(light, clock);
    var set = window.TenseTales.stage.sets[place];
    var cast = document.createElement('span');
    cast.className = 'ts-cast';
    set.build(function (c, html) { return el(c, world, html); }, function (c, html) { return el(c, cast, html); }, life);
    root.setAttribute('aria-label', set.label);
    world.appendChild(cast);
    var dustLayer = el('ts-dust-layer', world);
    var tint = el('ts-tint', world);
    var flashLight = el('ts-flash', world);

    var actors = {};

    var P = window.TenseTales.stage.poses;
    ['aina', 'amir'].forEach(function (name, i) {
      var shadow = el('ts-shadow', cast);
      var rig = window.TenseTales.stage.rig.create(name);
      cast.appendChild(rig.el); cast.appendChild(rig.front);
      actors[name] = {
        name: name, x: 0, y: 0, base: 0, hidden: false, flip: 1, facing: 1, pose: 'idle', mood: 'calm', cycle: null, step: 0, quick: 0, sx: 1, sy: 1, look: null, reach: null,
        rig: rig, body: P.createBody(), shown: null, hands: null, shadow: shadow, el: rig.el, phase: i * 900, blink: 1500 + i * 700, whim: null, sides: 0, half: 10, nextWhim: 0, lastX: 0,
      };
    });
    var props = things.map(function (t) { return window.TenseTales.stage.props.create(t[0], t[1], el, cast); });
    var prop = {}; props.forEach(function (b) { prop[b.id] = b; });
    // frozen: hold the drawn bodies still (a jam, or film running backwards).
    // resting: the player is choosing, so the cast may fidget and watch the cards.
    root.style.setProperty('--nap', '0px');
    var state = { frozen: false, resting: false, attention: null, cold: true };

    // ---- drawing space <-> stage units ----
    function toStage(a, px, py) { return { x: a.x + a.facing * a.sx * (px - 48) / 2, y: a.y + a.base + a.sy * (128 - py) / 2 }; }
    function toDrawing(a, x, y) { var w = a.facing * a.sx; if (Math.abs(w) < 0.2) w = w < 0 ? -0.2 : 0.2; return { x: 48 + (x - a.x) / w * 2, y: 128 - (y - a.y - a.base) / a.sy * 2 }; }
    function handOf(a, side) { var p = side === 'l' ? P.fromChest(a.shown, a.shown.hlx, a.shown.hly) : P.fromChest(a.shown, a.shown.hrx, a.shown.hry); return toStage(a, p.x, p.y); }
    function slotPosition(a, slot, lag) {
      var p = P.fromChest(a.shown, a.shown.px, a.shown.py); var at = toStage(a, p.x, p.y);
      var tilt = -(a.shown.lean + 4) * a.facing * 0.6;
      return { x: at.x + slot * (BOOK * Math.sin(-tilt * Math.PI / 180) + (lag || 0)), y: at.y + slot * BOOK, rot: -tilt };
    }

    // ---- life: where they look, when they blink, what they do while waiting ----
    function lookAt(a) {
      if (a.look && a.look.away) return { x: a.look.away, y: a.look.y || 0 };
      var flying = props.filter(function (b) { return b.flying || b.moving; })[0];
      var other = actors[a.name === 'aina' ? 'amir' : 'aina'];
      var goal = a.look || (flying && { x: flying.x, y: flying.y }) || (state.resting && state.attention) || (a.whim && a.whim.look) || (other.hidden ? { x: a.x + a.flip * 70, y: 34 } : { x: other.x, y: other.y + 32 });
      var dx = (goal.x - a.x) * (a.facing < 0 ? -1 : 1); var dy = a.y + a.base + 32 - goal.y; var d = Math.max(14, Math.hypot(dx, dy));
      return { x: dx / d, y: dy / d };
    }
    var WHIMS = {
      idle: [{ pose: 'shift', ms: 1500 }, { pose: 'scratch', ms: 1300, tap: true }, { pose: 'think', ms: 1500, look: { x: 0, y: 95 } }, { pose: 'idle', ms: 1100, look: { x: -90, y: 40 } }, { pose: 'idle', ms: 1100, look: { x: 90, y: 40 } }],
      hold: [{ pose: 'peek', ms: 1300 }, { pose: 'hold', ms: 1100, look: { x: 90, y: 60 } }, { pose: 'hold', ms: 1100, look: { x: 0, y: 0 } }],
      readHold: [{ pose: 'readHold', ms: 900, look: { x: 0, y: 70 } }],
      sitRead: [{ pose: 'sitRead', ms: 900, look: { x: 60, y: 60 } }],
      phoneUp: [{ pose: 'phoneUp', ms: 1000, look: { x: 90, y: 40 } }],
      desk: [{ pose: 'desk', ms: 1000, look: { x: -42, y: 50 } }, { pose: 'deskThink', ms: 1400, look: { x: 20, y: 90 } }],
      headhold: [{ pose: 'headhold', ms: 1400, look: { x: 22, y: 0 } }],
    };
    function whim(a) {
      if (!state.resting || clock.reduced || a.cycle || !WHIMS[a.pose]) { a.whim = null; a.nextWhim = clock.time + 1600 + a.phase * 2; return null; }
      if (a.whim && clock.time > a.whim.until) { a.whim = null; a.nextWhim = clock.time + 1800 + Math.random() * 2600; }
      if (!a.whim && clock.time > a.nextWhim) { var list = WHIMS[a.pose]; a.whim = Object.assign({ until: 0 }, list[Math.floor(Math.random() * list.length)]); a.whim.until = clock.time + a.whim.ms; }
      return a.whim;
    }
    function eyelids(a) {
      if (clock.reduced) return 1;
      var t = clock.time - a.blink;
      if (t > 170) { a.blink = clock.time + (Math.random() < 0.18 ? 120 : 1500 + Math.random() * 2800); return 1; }
      return t < 0 ? 1 : Math.abs(t / 85 - 1);
    }

    function wantOf(a, dt) {
      var moved = (a.x - a.lastX) * a.flip; a.lastX = a.x;
      var want = { face: P.FACES[a.mood], look: lookAt(a), quick: a.quick, push: dt ? Math.max(-14, Math.min(14, moved / dt * -260)) : 0 };
      if (P.GAITS[a.cycle] && !clock.reduced) {
        // One full cycle covers four half-strides, whatever the speed.
        var before = Math.floor(a.step * 2); a.step += Math.abs(moved) / (P.GAITS[a.cycle].stride * 2);
        if (Math.floor(a.step * 2) !== before) sfx('step');
        want.gait = true; want.body = P.stride(a.cycle, a.step).body;
        return want;
      }
      var small = whim(a);
      var pose = small ? small.pose : a.pose;
      if (a.cycle === 'cheer') pose = Math.floor(clock.time / 230) % 2 && !clock.reduced ? 'cheerB' : 'cheerA';
      if (a.cycle === 'carry') pose = 'hold';
      want.body = P.POSES[pose];
      if (small && small.tap) want.body = Object.assign({}, want.body, { hry: want.body.hry + Math.sin(clock.time / 55) * 3 });
      return want;
    }

    // The pose decides what the hands do, until they reach for or hold something.
    function handsOf(a) {
      var small = a.whim ? a.whim.pose : a.pose;
      var pose = P.handsOf(a.cycle === 'cheer' ? 'cheerA' : a.cycle || small); var out = { l: pose[0], r: pose[1], lf: false, rf: false };
      ['l', 'r'].forEach(function (side) { var r = a.reach && a.reach[side]; if (r && r.w > 0.25) out[side] = 'open'; });
      props.forEach(function (b) {
        if (b.hidden) return;
        if (b.grip === a.name) { out[b.side] = b.hold; out[b.side + 'f'] = !b.behind && !b.bare && !b.bySides(); }
        if (b.holder === a.name && b.slot === 0) ['l', 'r'].forEach(function (side) { if (out[side] === 'rest') { out[side] = 'fist'; out[side + 'f'] = true; } });
      });
      return out;
    }

    function draw(dt, posed) {
      Object.keys(actors).forEach(function (name) {
        var a = actors[name];
        var lids = 1; var breath = 0;
        if (!state.frozen) {
          var want = wantOf(a, dt);
          if (state.cold || clock.reduced) { a.body.snap(want); a.facing = a.flip; } else {
            a.body.step(dt, want);
            a.facing += (a.flip - a.facing) * Math.min(1, dt / 55);
            if (Math.abs(a.flip - a.facing) < 0.02) a.facing = a.flip;
          }
          lids = posed || a.mood === 'asleep' ? 1 : eyelids(a);
          breath = clock.reduced ? 0 : Math.sin((clock.time + a.phase) / (a.mood === 'asleep' ? 700 : 430)) * 0.7;
          a.shown = Object.assign({}, a.body.value); a.hands = handsOf(a);
          // Both hands slide to the sides of a book held upright.
          var book = props.filter(function (b) { return b.holder === name && !b.hidden && b.bySides(); })[0];
          var ease = dt === 0 || state.cold || clock.reduced ? 1 : Math.min(1, dt / 80);
          a.sides += ((book ? 1 : 0) - a.sides) * ease;
          if (book) a.half += (book.size().w / 2 - a.half) * ease;
          if (a.sides > 0.01) {
            var low = slotPosition(a, 0);
            ['l', 'r'].forEach(function (side) {
              var at = toDrawing(a, low.x + (side === 'l' ? -1 : 1) * a.facing * a.half, low.y + 5.5); var spot = P.toChest(a.shown, at.x, at.y);
              a.shown['h' + side + 'x'] += (spot.x - a.shown['h' + side + 'x']) * a.sides; a.shown['h' + side + 'y'] += (spot.y - a.shown['h' + side + 'y']) * a.sides;
            });
          }
          // A hand goes where the story needs it, whatever the pose.
          ['l', 'r'].forEach(function (side) {
            var r = a.reach && a.reach[side]; if (!r) return;
            var goal = toDrawing(a, r.x, r.y); var local = P.toChest(a.shown, goal.x, goal.y);
            a.shown['h' + side + 'x'] += (local.x - a.shown['h' + side + 'x']) * r.w; a.shown['h' + side + 'y'] += (local.y - a.shown['h' + side + 'y']) * r.w;
          });
        }
        a.rig.draw(a.shown, lids, breath, a.hands);
        a.rig.front.style.transform = a.el.style.transform = 'translate(calc(-50% + ' + a.x.toFixed(2) + 'cqh), ' + (-a.y - a.base).toFixed(2) + 'cqh) scale(' + (a.facing * a.sx).toFixed(3) + ',' + a.sy.toFixed(3) + ')';
        a.el.style.visibility = a.rig.front.style.visibility = a.shadow.style.visibility = a.hidden ? 'hidden' : '';
        a.shadow.style.transform = 'translate(calc(-50% + ' + a.x.toFixed(2) + 'cqh), 50%) scale(' + Math.max(0.3, 1 - a.y / 60).toFixed(2) + ')';
      });
      state.cold = false;
      props.forEach(function (b) {
        var owner = b.holder || b.grip || (b.worn && b.worn.by);
        if (owner && !state.frozen) {
          var a = actors[owner]; var at;
          if (b.holder) {
            // The top of the pile trails behind the hands.
            b.lag += (a.body.value.hair * a.facing * 0.06 - b.lag) * Math.min(1, dt / 90);
            at = slotPosition(a, b.slot, b.lag);
            at.rot += b.lag * 4 * b.slot + b.tilt;
          } else if (b.grip) {
            at = handOf(a, b.side); at.y += b.hang; at.rot = b.tilt * a.facing;
          } else {
            var back = P.fromChest(a.shown, b.worn.x, b.worn.y);
            at = toStage(a, back.x, back.y); at.rot = a.shown.lean * a.facing;
          }
          // Changing hands never teleports: the gap closes over a few frames.
          if (b.fresh !== undefined) { b.gapX = b.x - at.x; b.gapY = b.y - at.y; delete b.fresh; if (dt === 0 || clock.reduced) { b.gapX = 0; b.gapY = 0; } }
          var close = Math.exp(-dt / 70); b.gapX = (b.gapX || 0) * close; b.gapY = (b.gapY || 0) * close;
          b.x = at.x + b.gapX; b.y = at.y + b.gapY;
          b.rot += (at.rot - b.rot) * (dt === 0 || clock.reduced ? 1 : Math.min(1, dt / 45));
        }
        b.draw(dt, state.frozen, clock.reduced);
      });
      if (state.frozen) life.draw(); else life.step(dt, state.resting);
      clouds.forEach(function (c) {
        if (!clock.reduced) c.x += dt * c.speed * light.wind;
        if (c.x > 130) c.x -= 260;
        c.el.style.transform = 'translate(calc(-50% + ' + c.x.toFixed(2) + 'cqh), 0)';
      });
      warmSky.style.opacity = light.warm;
      dawnSky.style.opacity = light.dawn;
      nightSky.style.opacity = light.night;
      tint.style.opacity = Math.max(light.warm * 0.5, light.dawn * 0.4, light.night * 0.75);
      tint.classList.toggle('is-dawn', light.dawn > light.warm);
      tint.classList.toggle('is-night', light.night > Math.max(light.warm, light.dawn));
      wheel.style.transform = 'rotate(' + light.angle.toFixed(1) + 'deg)';
    }

    // Changes what an actor is doing; the body itself eases over.
    function setActor(name, values) {
      // A cut to another place starts already facing the right way.
      if (Math.abs(values.x - actors[name].x) > 3) actors[name].facing = values.flip || actors[name].flip;
      Object.assign(actors[name], { cycle: null, y: 0, sx: 1, sy: 1, look: null, reach: null, quick: 0, mood: 'calm', base: 0, hidden: false }, values);
      actors[name].lastX = actors[name].x;
    }
    // attach(b, { holder | grip + side | worn: {by, x, y} }) hands a prop over.
    function attach(b, to) { b.free(); b.shelf = false; b.fresh = true; return Object.assign(b, to); }
    function giveBooks(name, upsideDown) { props.forEach(function (b, i) { b.put({ holder: name, slot: upsideDown ? 2 - i : i, x: b.x, y: b.y }); }); }
    function layBooks(places) { props.forEach(function (b, i) { b.put({ x: places[i][0], rot: places[i][1] }); }); }

    // ---- movements every act is built from ----
    function move(name, to, cycle, ms, backwards) {
      var a = actors[name]; var from = a.x;
      if (Math.abs(to - from) > 0.5 && !backwards) a.flip = to > from ? 1 : -1;
      a.cycle = cycle;
      // Short run-up and slow-down, steady in between.
      return clock.tween(ms, function (e, t) {
        var k = 0.2; var s = t < k ? t * t / (2 * k) : t > 1 - k ? 1 - k - (1 - t) * (1 - t) / (2 * k) : t - k / 2;
        a.x = from + (to - from) * s / (1 - k);
      }, 'linear').then(function () { a.x = to; a.cycle = null; });
    }
    function squash(name, ms, amount) {
      var a = actors[name];
      return clock.tween(ms || 220, function (e, t) { var s = Math.sin(t * Math.PI) * (amount || 0.12); a.sy = 1 - s; a.sx = 1 + s; }, 'linear').then(function () { a.sx = 1; a.sy = 1; });
    }
    function hop(name, height, ms) {
      var a = actors[name];
      return squash(name, 110, 0.08).then(function () {
        return clock.tween(ms, function (e, t) {
          a.y = Math.sin(t * Math.PI) * height;
          a.sy = 1 + Math.sin(t * Math.PI) * 0.06; a.sx = 1 / a.sy;
        }, 'linear');
      }).then(function () { a.y = 0; return squash(name, 150, 0.1); });
    }
    // Move a hand to a point (or to wherever `to()` says it is now).
    function reach(name, to, ms, arc, side) {
      var a = actors[name]; side = side || 'r';
      a.reach = a.reach || {};
      var from = a.reach[side];
      var goal = typeof to === 'function' ? to : function () { return to; };
      var set = function (x, y, w) { if (a.reach) a.reach[side] = { x: x, y: y, w: w }; };
      if (!from) { return clock.tween(ms, function (t) { var g = goal(); set(g.x, g.y, t); }); }
      return clock.tween(ms, function (e, t) { var g = goal(); set(from.x + (g.x - from.x) * e, from.y + (g.y - from.y) * e + Math.sin(t * Math.PI) * (arc || 0), from.w + (1 - from.w) * e); });
    }
    function letGo(name, ms, side) {
      var a = actors[name]; side = side || 'r'; var from = a.reach && a.reach[side];
      if (!from) return Promise.resolve();
      return clock.tween(ms || 170, function (t) { if (a.reach) a.reach[side] = { x: from.x, y: from.y, w: from.w * (1 - t) }; }).then(function () { if (a.reach) a.reach[side] = null; });
    }
    function wrist(b, point) { return { x: point.x, y: point.y - b.hang }; }
    // Reach for a prop and close the hand on it.
    function grab(name, b, ms, side) {
      return reach(name, function () { return wrist(b, b); }, ms || 260, 0, side).then(function () { attach(b, { grip: name, side: side || 'r' }); b.moving = true; });
    }
    function putOnPile(b, name, slot, ms) {
      var a = actors[name];
      return reach(name, function () { return wrist(b, slotPosition(a, slot)); }, ms, 5).then(function () {
        attach(b, { holder: name, slot: slot }); b.moving = false;
        sfx('pick');
        return letGo(name, 150);
      });
    }
    // Lift a prop into both hands.
    function pickBook(b, name, slot) { return grab(name, b, 260).then(function () { return putOnPile(b, name, slot, 330); }); }
    // Both hands meet in the middle before the book changes owner.
    function passBook(b, from, to, slot) {
      var g = actors[from]; var t = actors[to];
      var meet = { x: (g.x + t.x) / 2, y: 21 };
      return reach(from, function () { return wrist(b, slotPosition(g, b.slot)); }, 170).then(function () {
        attach(b, { grip: from, side: 'r' }); b.moving = true;
        return Promise.all([reach(from, meet, 250, 2), reach(to, meet, 250)]);
      }).then(function () {
        attach(b, { grip: to, side: 'r' });
        return Promise.all([letGo(from, 200), putOnPile(b, to, slot, 250)]);
      });
    }
    function throwBook(b, to, height, ms, spin, land) {
      var fx = b.x; var fy = b.y; var fr = b.rot;
      b.free(); b.flying = true;
      return clock.tween(ms, function (e, t) {
        b.x = fx + (to.x - fx) * t;
        b.y = fy + (to.y - fy) * t + Math.sin(t * Math.PI) * height;
        b.rot = fr + ((to.rot || 0) + spin - fr) * t;
      }, 'linear').then(function () { b.flying = false; b.rot = to.rot || 0; if (land) land(); });
    }
    function bounceBook(b, height, ms) {
      var x = b.x; var r = b.rot;
      return clock.tween(ms, function (e, t) { b.y = Math.abs(Math.sin(t * Math.PI * 2)) * height * (1 - t); b.x = x + t * 1.5; b.rot = r + Math.sin(t * Math.PI * 3) * height * (1 - t); }, 'linear').then(function () { b.y = 0; b.rot = r; });
    }
    function dust(x, count) {
      if (clock.reduced) return;
      for (var i = 0; i < count; i += 1) (function (n) {
        var puff = el('ts-dust', dustLayer); var dx = (n - (count - 1) / 2) * 5;
        clock.tween(420, function (t) {
          puff.style.transform = 'translate(calc(-50% + ' + (x + dx * t) + 'cqh), ' + (-2 - 5 * t) + 'cqh) scale(' + (0.4 + t) + ')';
          puff.style.opacity = 0.8 * (1 - t);
        }, 'out').then(function () { puff.remove(); });
      })(i);
    }

    function flash() {
      if (clock.reduced) return Promise.resolve();
      return clock.tween(420, function (t) { flashLight.style.opacity = 0.85 * (1 - t); }, 'out').then(function () { flashLight.style.opacity = 0; });
    }

    // Something they are only thinking of: a picture in a cloud beside the head.
    function think(name, picture) {
      var a = actors[name]; var bubble = el('ts-thought', root, '<i></i><i></i>'); var view = el('ts-thought-view', bubble);
      view.appendChild(picture);
      var side = a.x > 12 ? -1 : 1; var x = Math.max(-34, Math.min(34, a.x + side * 40));
      bubble.classList.toggle('is-left', side < 0);
      function size(s) { bubble.style.transform = 'translate(calc(-50% + ' + x + 'cqh), 0) scale(' + s.toFixed(3) + ')'; bubble.style.opacity = Math.min(1, s * 1.6); }
      size(0);
      sfx('pick');
      return clock.tween(280, function (e) { size(e); }, 'out').then(function () {
        return function () { return clock.tween(200, function (e) { size(1 - e); }).then(function () { bubble.remove(); }); };
      });
    }

    function snapshot() {
      return {
        actors: Object.keys(actors).map(function (n) { var a = actors[n]; return { name: n, x: a.x, y: a.y, flip: a.flip, facing: a.facing, sx: a.sx, sy: a.sy, shown: a.shown, hands: a.hands }; }),
        props: props.map(function (b) { return b.save(); }), life: life.save(),
      };
    }
    // Shows a remembered moment and holds it there until the next `clear`.
    function restore(moment) {
      state.frozen = true;
      moment.actors.forEach(function (s) { var a = actors[s.name]; Object.assign(a, s, { cycle: null, reach: null, lastX: s.x }); a.body.load(s.shown); });
      life.load(moment.life);
      moment.props.forEach(function (s, i) { Object.assign(props[i], s, { moving: false, gapX: 0, gapY: 0 }); });
    }

    // Film tape: remembers the last moments so a wrong verb can run backwards.
    var tape = null; var recording = false;
    function record(on) { recording = on; if (on) tape = [snapshot()]; }
    function rewind() {
      var frames = tape || []; tape = null; recording = false;
      if (!frames.length) return Promise.resolve();
      sfx('rewind');
      root.classList.add('is-rewinding');
      return clock.tween(Math.min(700, 200 + frames.length * 7), function (t) {
        restore(frames[Math.max(0, Math.round((1 - t) * (frames.length - 1)))]);
      }, 'linear').then(function () { root.classList.remove('is-rewinding'); });
    }

    clock.onFrame = function (dt) { draw(dt); if (recording) tape.push(snapshot()); };

    // A still for the film strip. The copy scales by itself (container units).
    function photo() {
      draw(0, true); // nobody blinks in a photo
      var copy = world.cloneNode(true);
      copy.querySelectorAll('.ts-dust-layer').forEach(function (n) { n.textContent = ''; });
      return copy;
    }
    function clear() { root.querySelectorAll('.ts-thought').forEach(function (n) { n.remove(); }); dustLayer.textContent = ''; root.classList.remove('is-rewinding', 'is-jammed'); tape = null; recording = false; state.frozen = false; flashLight.style.opacity = 0; props.forEach(function (b) { b.moving = false; b.gapX = 0; b.gapY = 0; }); }

    return {
      root: root, clock: clock, light: light, actors: actors, props: props, prop: prop, draw: draw, setActor: setActor, giveBooks: giveBooks, layBooks: layBooks,
      move: move, squash: squash, hop: hop, throwBook: throwBook, bounceBook: bounceBook, attach: attach, grab: grab, wrist: wrist, handOf: handOf, putOnPile: putOnPile, flash: flash, think: think, pickBook: pickBook, passBook: passBook, reach: reach, letGo: letGo, state: state, dust: dust,
      snapshot: snapshot, restore: restore, record: record, rewind: rewind, photo: photo, clear: clear,
    };
  }

  window.TenseTales.stage.actor = { create: create, HEIGHT: HEIGHT };
})();
