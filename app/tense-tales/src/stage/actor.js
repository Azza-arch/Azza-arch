// The stage: scenery, two actors, the books, and the light that tells the
// player what time it is. Everything is measured in "units": 100 units is the
// stage height, x = 0 is the middle and y = 0 is the ground, so a scene looks
// the same on a phone and a projector.
(function () {
  // Order matches POSES in tools/sharpen.py.
  var POSES = ['walk0', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7',
    'carry0', 'carry1', 'carry2', 'carry3', 'carry4', 'carry5', 'carry6', 'carry7',
    'idle', 'hold', 'hit', 'fall', 'down', 'slide', 'duck', 'show',
    'cheer0', 'cheer1', 'wide', 'think', 'interact', 'talk', 'run0', 'run2'];
  var CYCLES = {
    walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7'], ms: 75 },
    carry: { frames: ['carry0', 'carry1', 'carry2', 'carry3', 'carry4', 'carry5', 'carry6', 'carry7'], ms: 85 },
    run: { frames: ['run0', 'run2'], ms: 110 },
    cheer: { frames: ['cheer0', 'cheer1'], ms: 190 },
  };
  var HEIGHT = 64;
  var WIDTH = HEIGHT * 0.75;
  var BOOK = 4.6;
  var HAND = { x: 7.5, y: 14.5 };
  var BOOKS = [['#d8503f', '#a93527'], ['#f2b632', '#c58a12'], ['#3f7fc4', '#2a5f9a']];

  function el(className, parent, html) {
    var node = document.createElement('span');
    node.className = className;
    if (html) node.innerHTML = html;
    parent.appendChild(node);
    return node;
  }
  function bookSvg(colours) {
    return '<svg viewBox="0 0 88 23" aria-hidden="true"><rect x="6" y="4" width="80" height="15" fill="#fff6e2"/><path d="M8 8h76M8 11.500h76M8 15h76" stroke="#dccdae" stroke-width="1.200"/><path d="M10 0h76v4.500H12a7 7 0 0 0 0 14h74V23H10A10 10 0 0 1 0 13v-3A10 10 0 0 1 10 0z" fill="' + colours[0] + '"/><path d="M10 0C4 0 0 5 0 11.500S4 23 10 23h4V18.500h-2a7 7 0 0 1 0-14h2V0z" fill="' + colours[1] + '"/></svg>';
  }

  function create(root, clock) {
    root.textContent = '';
    var world = el('ts-world', root);
    el('ts-sky ts-sky-day', world);
    var warmSky = el('ts-sky ts-sky-warm', world);
    var nightSky = el('ts-sky ts-sky-night', world);
    var wheel = el('ts-wheel', world, '<i class="ts-sun"></i><i class="ts-moon"></i>');
    var clouds = [['ts-cloud ts-cloud-a', -46, 0.0016], ['ts-cloud ts-cloud-b', 38, 0.0010], ['ts-cloud ts-cloud-c', 104, 0.0013]].map(function (c) {
      return { el: el(c[0], world), x: c[1], speed: c[2] };
    });
    el('ts-hills', world, '<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34C50 8 92 8 142 30c46-26 100-30 150-4 38-18 72-16 108 2v32z" fill="#a9dcae"/><path d="M0 60V48c60-20 120-18 176-2 70-20 150-20 224-6v20z" fill="#8ccf93"/></svg>');
    [[-66, 0.9], [-52, 1.12], [-41, 0.8], [18, 0.72], [66, 1.05], [80, 0.85]].forEach(function (p) {
      var pine = el('ts-pine', world); pine.style.transform = 'translate(calc(-50% + ' + p[0] + 'cqh), 0) scale(' + p[1] + ')';
    });
    el('ts-ground', world);
    el('ts-tree', world);
    el('ts-bush', world);
    el('ts-fern', world);
    el('ts-stone', world, '<svg viewBox="0 0 60 34" aria-hidden="true"><path d="M3 34C0 20 10 5 27 3c18-3 31 12 30 31z" fill="#93a3a8"/><path d="M12 20C14 11 21 7 30 7" stroke="#c4cfd2" stroke-width="4" stroke-linecap="round" fill="none"/></svg>');
    var cast = el('ts-cast', world);
    var dustLayer = el('ts-dust-layer', world);
    var tint = el('ts-tint', world);

    var light = { warm: 0, night: 0, angle: 0, wind: 1 };
    var actors = {};

    ['aina', 'amir'].forEach(function (name) {
      actors[name] = {
        name: name, x: 0, y: 0, flip: 1, pose: 'idle', cycle: null, since: 0, sx: 1, sy: 1, rot: 0, books: [], breathe: name === 'aina' ? 0 : 900,
        shadow: el('ts-shadow', cast), el: el('ts-actor ts-' + name, cast),
      };
    });
    var books = BOOKS.map(function (colours, i) {
      return { id: i, x: 0, y: 0, rot: 0, holder: null, slot: 0, lag: 0, shadow: el('ts-shadow ts-shadow-book', cast), el: el('ts-book', cast, bookSvg(colours)) };
    });

    function handOf(actor) {
      return { x: actor.x + actor.flip * HAND.x * actor.sx, y: actor.y + HAND.y * actor.sy };
    }
    function slotPosition(actor, slot, lean) {
      var hand = handOf(actor);
      return { x: hand.x + (lean || 0) * slot, y: hand.y + slot * BOOK };
    }

    function draw(dt) {
      Object.keys(actors).forEach(function (name) {
        var a = actors[name];
        var pose = a.pose;
        if (a.cycle) {
          a.since += dt;
          var cycle = CYCLES[a.cycle];
          var index = Math.floor(a.since / cycle.ms) % cycle.frames.length;
          pose = clock.reduced ? cycle.frames[0] : cycle.frames[index];
          if ((a.cycle === 'walk' || a.cycle === 'carry') && index % 4 === 1 && a.lastStep !== index) window.TenseTales.stage.sfx.play('step');
          if (a.cycle === 'run' && a.lastStep !== index) window.TenseTales.stage.sfx.play('step');
          a.lastStep = index;
        }
        var breath = a.cycle || clock.reduced ? 0 : Math.sin((clock.time + a.breathe) / 420) * 0.012;
        var cell = POSES.indexOf(pose);
        a.shown = pose;
        a.el.style.backgroundPosition = (cell % 8) / 7 * 100 + '% ' + Math.floor(cell / 8) / 3 * 100 + '%';
        a.el.style.transform = 'translate(calc(-50% + ' + a.x.toFixed(2) + 'cqh), ' + (-a.y).toFixed(2) + 'cqh) rotate(' + a.rot.toFixed(1) + 'deg) scale(' + (a.flip * (a.sx - breath)).toFixed(3) + ',' + (a.sy + breath).toFixed(3) + ')';
        a.shadow.style.transform = 'translate(calc(-50% + ' + a.x.toFixed(2) + 'cqh), 50%) scale(' + Math.max(0.3, 1 - a.y / 60).toFixed(2) + ')';
      });
      books.forEach(function (b) {
        if (b.holder) {
          var a = actors[b.holder];
          var moving = a.cycle ? Math.sin(a.since / 95) * 0.5 : 0;
          // The top of the pile trails behind the hands.
          b.lag += ((moving * a.flip) - b.lag) * Math.min(1, dt / 90);
          var at = slotPosition(a, b.slot, b.lag);
          b.x = at.x; b.y = at.y + (a.cycle ? Math.abs(Math.sin(a.since / 170)) * 0.7 : 0); b.rot = b.lag * 3 * b.slot;
        }
        b.el.style.transform = 'translate(calc(-50% + ' + b.x.toFixed(2) + 'cqh), ' + (-b.y).toFixed(2) + 'cqh) rotate(' + b.rot.toFixed(1) + 'deg)';
        b.shadow.style.opacity = b.holder ? 0 : 1;
        b.shadow.style.transform = 'translate(calc(-50% + ' + b.x.toFixed(2) + 'cqh), 50%) scale(' + Math.max(0.3, 1 - b.y / 40).toFixed(2) + ')';
      });
      clouds.forEach(function (c) {
        if (!clock.reduced) c.x += dt * c.speed * light.wind;
        if (c.x > 130) c.x -= 260;
        c.el.style.transform = 'translate(calc(-50% + ' + c.x.toFixed(2) + 'cqh), 0)';
      });
      warmSky.style.opacity = light.warm;
      nightSky.style.opacity = light.night;
      tint.style.opacity = Math.max(light.warm * 0.5, light.night * 0.75);
      tint.classList.toggle('is-night', light.night > light.warm);
      wheel.style.transform = 'rotate(' + light.angle.toFixed(1) + 'deg)';
    }

    function setActor(name, values) { Object.assign(actors[name], { cycle: null, y: 0, sx: 1, sy: 1, rot: 0 }, values); }
    function giveBooks(name, upsideDown) { books.forEach(function (b, i) { b.holder = name; b.slot = upsideDown ? 2 - i : i; b.lag = 0; }); }
    function layBooks(places) { books.forEach(function (b, i) { b.holder = null; b.x = places[i][0]; b.y = 0; b.rot = places[i][1]; }); }

    // ---- movements every act is built from ----
    function move(name, to, cycle, ms) {
      var a = actors[name]; var from = a.x;
      if (Math.abs(to - from) > 0.5) a.flip = to > from ? 1 : -1;
      a.cycle = cycle; a.since = 0;
      return clock.tween(ms, function (t) { a.x = from + (to - from) * t; }, 'linear').then(function () { a.cycle = null; });
    }
    function squash(name, ms, amount) {
      var a = actors[name];
      return clock.tween(ms || 220, function (e, t) { var s = Math.sin(t * Math.PI) * (amount || 0.12); a.sy = 1 - s; a.sx = 1 + s; }, 'linear').then(function () { a.sx = 1; a.sy = 1; });
    }
    function hop(name, height, ms) {
      var a = actors[name];
      return clock.tween(ms, function (e, t) {
        a.y = Math.sin(t * Math.PI) * height;
        a.sy = 1 + Math.sin(t * Math.PI) * 0.06; a.sx = 1 / a.sy;
      }, 'linear').then(function () { a.y = 0; return squash(name, 150, 0.1); });
    }
    function throwBook(i, to, height, ms, spin, land) {
      var b = books[i]; var fx = b.x; var fy = b.y; var fr = b.rot;
      b.holder = null;
      return clock.tween(ms, function (e, t) {
        b.x = fx + (to.x - fx) * t;
        b.y = fy + (to.y - fy) * t + Math.sin(t * Math.PI) * height;
        b.rot = fr + ((to.rot || 0) + spin - fr) * t;
      }, 'linear').then(function () { b.rot = to.rot || 0; if (land) land(); });
    }
    function bounceBook(i, height, ms) {
      var b = books[i]; var x = b.x;
      return clock.tween(ms, function (e, t) { b.y = Math.abs(Math.sin(t * Math.PI * 2)) * height * (1 - t); b.x = x + t * 1.5; }, 'linear').then(function () { b.y = 0; });
    }
    function handBook(i, name, slot, ms) {
      var a = actors[name]; var at = slotPosition(a, slot);
      return throwBook(i, { x: at.x, y: at.y }, 9, ms, 0, function () {
        books[i].holder = name; books[i].slot = slot; books[i].lag = 0;
        window.TenseTales.stage.sfx.play('pick');
      });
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

    function snapshot() {
      return {
        actors: Object.keys(actors).map(function (n) { var a = actors[n]; return { name: n, x: a.x, y: a.y, flip: a.flip, pose: a.shown || a.pose, sx: a.sx, sy: a.sy, rot: a.rot }; }),
        books: books.map(function (b) { return { x: b.x, y: b.y, rot: b.rot, holder: b.holder, slot: b.slot }; }),
      };
    }
    function restore(state) {
      state.actors.forEach(function (s) { setActor(s.name, s); });
      state.books.forEach(function (s, i) { Object.assign(books[i], s); });
    }

    // Film tape: remembers the last moments so a wrong verb can run backwards.
    var tape = null; var recording = false;
    function record(on) { recording = on; if (on) tape = []; }
    function rewind() {
      var frames = tape || []; tape = null; recording = false;
      if (!frames.length) return Promise.resolve();
      window.TenseTales.stage.sfx.play('rewind');
      root.classList.add('is-rewinding');
      return clock.tween(Math.min(700, 200 + frames.length * 7), function (t) {
        restore(frames[Math.max(0, Math.round((1 - t) * (frames.length - 1)))]);
      }, 'linear').then(function () { root.classList.remove('is-rewinding'); });
    }

    clock.onFrame = function (dt) { draw(dt); if (recording) tape.push(snapshot()); };

    // A still for the film strip. The copy scales by itself (container units).
    function photo() {
      draw(0);
      var copy = world.cloneNode(true);
      copy.querySelectorAll('.ts-dust-layer').forEach(function (n) { n.textContent = ''; });
      return copy;
    }
    function clear() { dustLayer.textContent = ''; root.classList.remove('is-rewinding', 'is-jammed'); tape = null; recording = false; }

    return {
      root: root, clock: clock, light: light, actors: actors, books: books, draw: draw, setActor: setActor, giveBooks: giveBooks, layBooks: layBooks,
      move: move, squash: squash, hop: hop, throwBook: throwBook, bounceBook: bounceBook, handBook: handBook, dust: dust,
      snapshot: snapshot, restore: restore, record: record, rewind: rewind, photo: photo, clear: clear,
    };
  }

  window.TenseTales.stage.actor = { create: create, POSES: POSES, CYCLES: CYCLES, WIDTH: WIDTH, HEIGHT: HEIGHT };
})();
