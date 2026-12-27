// How a body moves, as numbers. No DOM here, so all of it can be tested.
//
// A pose says where the hands, feet, hips and head want to be, in the 96x128
// space the characters are drawn in (y grows downwards, 128 is the ground).
// Springs carry the body from one pose to the next, so nothing ever jumps.
(function () {
  var STAND = {
    lift: 0, lean: 0, head: 0, px: 64, py: 105,
    hlx: 24, hly: 112, hrx: 72, hry: 112, bl: 1, br: 1,
    flx: 39.5, fly: 122, fla: 0, tl: -1, frx: 57, fry: 122, fra: 0, tr: 1,
  };
  var HOLD = { lean: -4, hlx: 53, hly: 103, hrx: 75, hry: 103 };
  // px/py is where a pile of books rests, so the pile moves with the hands.
  // hl/hr hands, fl/fr feet (a = angle, t = which way the toe points), bl/br elbows.
  var SEAT = { lift: -15, flx: 58, fly: 121, fla: -58, tl: 1, frx: 73, fry: 122, fra: -64 };
  var POSES = {
    idle: {},
    shift: { lift: -1, lean: 3, head: -5, hlx: 23, hrx: 74, frx: 58 },
    hold: HOLD,
    peek: Object.assign({}, HOLD, { lean: 2, head: 9 }),
    trip: Object.assign({}, HOLD, { lean: 24, head: -10, lift: -1, flx: 44, tl: 1, frx: 38, fry: 118, fra: 48 }),
    windA: { lean: 14, head: -8, lift: 1, hlx: 8, hly: 66, hrx: 90, hry: 92, bl: -0.6, flx: 40, tl: 1, frx: 66, fry: 112, fra: -34 },
    windB: { lean: -12, head: 8, lift: 1, hlx: 6, hly: 92, hrx: 88, hry: 62, br: -0.6, flx: 42, tl: 1, frx: 68, fry: 106, fra: -48 },
    sit: { lift: -15, lean: -14, head: 8, hlx: 14, hly: 97, hrx: 80, hry: 97, flx: 58, fly: 121, fla: -58, tl: 1, frx: 73, fry: 122, fra: -64 },
    crouch: { lift: -8, lean: 24, head: -10, hlx: 36, hly: 106, hrx: 76, hry: 98, flx: 36, frx: 59 },
    crouchHold: Object.assign({}, HOLD, { lift: -7, lean: 15, head: -8, hlx: 58, hly: 100, px: 59, py: 101, flx: 36, frx: 60 }),
    headhold: { lean: -3, head: 4, hlx: 25, hly: 54, hrx: 74, hry: 54, bl: -1, br: -1 },
    cheerA: { lift: -2, hlx: 14, hly: 70, hrx: 84, hry: 70, bl: -0.5, br: -0.5, head: -5 },
    cheerB: { lift: 1, hlx: 11, hly: 54, hrx: 86, hry: 54, bl: -0.5, br: -0.5, head: 5 },
    shrug: { lift: 1, head: 11, hlx: 9, hly: 97, hrx: 88, hry: 97 },
    think: { lean: -2, head: 8, hlx: 42, hly: 104, hrx: 62, hry: 85 },
    scratch: { lean: 2, head: 9, hrx: 77, hry: 49, br: -1 },
    offer: { lean: 7, hrx: 90, hry: 95, head: 3 },
    scratchHold: Object.assign({}, HOLD, { head: 8, hrx: 78, hry: 50, br: -1, hlx: 60 }),
    limp: { lift: -4, lean: 12, head: 20, hlx: 36, hly: 110, hrx: 72, hry: 104 },
    limpHold: Object.assign({}, HOLD, { lift: -4, lean: 6, head: 22, hly: 107, hry: 107, py: 109 }),
    pat: { lift: -8, lean: 26, head: -12, hlx: 36, hly: 106, hrx: 84, hry: 102, flx: 36, frx: 59 },
    readHold: Object.assign({}, HOLD, { lean: 0, head: 5, hlx: 52, hly: 104, hrx: 84, hry: 104, px: 68, py: 111 }),
    sitRead: Object.assign({}, SEAT, { lean: -6, head: 5, hlx: 49, hly: 101, hrx: 82, hry: 101, px: 66, py: 108 }),
    sitNap: Object.assign({}, SEAT, { lean: 2, head: 22, hlx: 49, hly: 99, hrx: 82, hry: 99, px: 66, py: 105 }),
    pocket: { lean: 3, head: 6, hrx: 71, hry: 106 },
    phoneUp: { lean: -2, head: 3, hrx: 79, hry: 93 },
    phoneLook: { lean: 2, head: 9, hrx: 73, hry: 95, hlx: 50, hly: 104 },
    phoneShow: { lean: 6, head: 2, hrx: 93, hry: 88 },
    wave: { lean: -3, head: -4, hrx: 88, hry: 58, br: -0.5 },
    straps: { lean: -2, hlx: 37, hly: 95, hrx: 63, hry: 95 },
    overShoulder: { lean: -8, head: -4, hrx: 30, hry: 72, br: -1 },
    desk: { hlx: 19, hly: 95, hrx: 79, hry: 95 },
    deskThink: { lean: -2, head: 8, hlx: 19, hly: 95, hrx: 63, hry: 85 },
    deskWrite: { lean: 7, head: 9, hlx: 21, hly: 95, hrx: 84, hry: 92 },
    deskNap: { lift: -5, lean: 8, head: 24, hlx: 26, hly: 92, hrx: 78, hry: 92 },
    startle: { lift: 1, lean: -9, head: 5, hlx: 12, hly: 82, hrx: 86, hry: 80, bl: 0.4, br: 0.4, flx: 36, frx: 61 },
    doze: { lift: -15, lean: -8, head: 17, hlx: 34, hly: 101, hrx: 66, hry: 100, flx: 56, fly: 122, fla: -58, tl: 1, frx: 72, fry: 122, fra: -64 },
  };
  Object.keys(POSES).forEach(function (name) { POSES[name] = Object.assign({}, STAND, POSES[name]); });

  // What each hand does, left then right. Anything not listed is at rest.
  var HANDS = {
    trip: ['open', 'open'], windA: ['open', 'open'], windB: ['open', 'open'], sit: ['rest', 'open'], cheerA: ['open', 'open'], cheerB: ['open', 'open'],
    headhold: ['open', 'open'], shrug: ['open', 'open'], startle: ['open', 'open'], wave: ['rest', 'open'], offer: ['rest', 'open'], pat: ['rest', 'open'],
    think: ['rest', 'point'], deskThink: ['rest', 'point'], scratch: ['rest', 'point'], scratchHold: ['rest', 'point'], straps: ['fist', 'fist'], overShoulder: ['rest', 'fist'],
    run: ['fist', 'fist'],
  };
  var AT_REST = ['rest', 'rest'];
  function handsOf(pose) { return HANDS[pose] || AT_REST; }

  // brow lift and tilt, eye opening, cheeks (lower lids), mouth curve / opening / width.
  // Everyday smiles keep the mouth shut: an open grin that never ends looks eerie.
  var FACES = {
    calm: { by: 0, ba: 0, eye: 0.96, cheek: 0.05, curve: 0.75, open: 0, wide: 0.62 },
    happy: { by: 0.8, ba: 1, eye: 0.98, cheek: 0.34, curve: 1.45, open: 0, wide: 0.85 },
    joy: { by: 2, ba: 2, eye: 0.96, cheek: 0.72, curve: 1.15, open: 0.68, wide: 0.8 },
    shock: { by: 3.4, ba: 5, eye: 1.12, cheek: 0, curve: 0, open: 0.8, wide: 0.42 },
    hurt: { by: 0.4, ba: 14, eye: 0.14, cheek: 0.2, curve: -1, open: 0.35, wide: 0.62 },
    worried: { by: 1.6, ba: 13, eye: 1, cheek: 0, curve: -0.9, open: 0, wide: 0.6 },
    puzzled: { by: 1.4, ba: -7, eye: 0.98, cheek: 0, curve: -0.45, open: 0, wide: 0.48 },
    focus: { by: -0.9, ba: -6, eye: 0.88, cheek: 0.12, curve: 0.25, open: 0, wide: 0.55 },
    relief: { by: 1.2, ba: 7, eye: 0.9, cheek: 0.6, curve: 1.3, open: 0, wide: 0.78 },
    asleep: { by: 0, ba: 4, eye: 0.04, cheek: 0, curve: 0.2, open: 0.25, wide: 0.3 },
  };

  // Walking is driven by distance, not time: while a foot is down it moves
  // back exactly as fast as the body moves forward, so it never skates.
  var GAITS = {
    walk: { stride: 9, height: 7, lean: 4, bob: 1.3, arms: 11 },
    carry: { stride: 5.5, height: 6, lean: -3, bob: 1.2, arms: 0 },
    run: { stride: 13, height: 10, lean: 13, bob: 2.4, arms: 16 },
  };
  function foot(phase, gait) {
    var p = phase - Math.floor(phase);
    if (p < 0.5) return { x: gait.stride * (1 - 4 * p), y: 0, a: 0, down: true };
    var q = (p - 0.5) * 2;
    return { x: -gait.stride * Math.cos(q * Math.PI), y: -gait.height * Math.sin(q * Math.PI), a: 30 * Math.sin(q * Math.PI * 2) * (1 - q * 0.4), down: false };
  }
  function stride(name, phase) {
    var gait = GAITS[name];
    var l = foot(phase, gait); var r = foot(phase + 0.5, gait);
    var swing = Math.cos(phase * Math.PI * 2);
    var body = Object.assign({}, name === 'carry' ? POSES.hold : POSES.idle, {
      lift: -1.4 + gait.bob * Math.cos(phase * Math.PI * 4 + Math.PI), lean: gait.lean + Math.sin(phase * Math.PI * 2) * 1.5, head: -gait.lean * 0.5 - Math.sin(phase * Math.PI * 2) * 2,
      flx: 46 + l.x, fly: 122 + l.y, fla: l.a, tl: 1, frx: 51 + r.x, fry: 122 + r.y, fra: r.a, tr: 1,
    });
    if (gait.arms) {
      body.hlx = 30 - swing * gait.arms; body.hrx = 68 + swing * gait.arms;
      body.hly = (name === 'run' ? 98 : 109) - Math.abs(swing) * 3; body.hry = body.hly;
    }
    return { body: body, leftDown: l.down, rightDown: r.down };
  }

  var BODY = Object.keys(STAND);
  var FACE = Object.keys(FACES.calm).concat(['lookx', 'looky']);

  function createBody() {
    var value = Object.assign({}, STAND, FACES.calm, { lookx: 0, looky: 0, hair: 0, wl: 0, wr: 0 });
    var speed = {}; Object.keys(value).forEach(function (k) { speed[k] = 0; });
    var blend = 0;
    function spring(key, target, dt, rate, damping) {
      speed[key] += (rate * rate * (target - value[key]) - 2 * damping * rate * speed[key]) * dt;
      value[key] += speed[key] * dt;
    }
    return {
      value: value,
      // want: { body, face, look: {x, y}, gait: bool, push: sideways speed for the hair }
      step: function (ms, want) {
        var count = Math.max(1, Math.ceil(ms / 8)); var dt = ms / 1000 / count;
        blend = want.gait ? Math.min(1, blend + ms / 170) : 0;
        for (var n = 0; n < count; n += 1) {
          var was = { hlx: value.hlx, hly: value.hly, hrx: value.hrx, hry: value.hry };
          BODY.forEach(function (k) {
            if (!want.gait) { spring(k, want.body[k], dt, want.quick || 13, 0.66); return; }
            // Ease on to the stride, then follow it exactly.
            var ease = blend >= 1 ? 1 : 1 - Math.pow(1 - blend, 2 / count);
            value[k] += (want.body[k] - value[k]) * ease; speed[k] = 0;
          });
          FACE.forEach(function (k) {
            var target = k === 'lookx' ? want.look.x : k === 'looky' ? want.look.y : want.face[k];
            spring(k, target, dt, 24, 0.85);
          });
          // Loose wrists: the hand trails a little behind the arm that moves it.
          ['l', 'r'].forEach(function (side) {
            var x = 'h' + side + 'x'; var y = 'h' + side + 'y';
            var ax = value[x] - (side === 'l' ? 31.5 : 66); var ay = value[y] - 85.5; var far = Math.max(8, Math.hypot(ax, ay));
            var across = ((value[x] - was[x]) * ay - (value[y] - was[y]) * ax) / far / dt;
            spring('w' + side, Math.max(-24, Math.min(24, across * 0.13)), dt, 17, 0.5);
          });
          spring('hair', (want.push || 0) - value.lean * 0.5 - value.head * 0.5, dt, 9, 0.35);
        }
      },
      snap: function (want) {
        BODY.forEach(function (k) { value[k] = want.body[k]; speed[k] = 0; });
        Object.keys(want.face).forEach(function (k) { value[k] = want.face[k]; speed[k] = 0; });
        value.lookx = want.look.x; value.looky = want.look.y; ['hair', 'wl', 'wr'].forEach(function (k) { value[k] = 0; speed[k] = 0; });
      },
      load: function (saved) { Object.assign(value, saved); Object.keys(speed).forEach(function (k) { speed[k] = 0; }); },
    };
  }

  // Two bones from a to b. `bend` picks the elbow's side; long reaches stretch.
  function joint(ax, ay, bx, by, l1, l2, bend) {
    var dx = bx - ax; var dy = by - ay; var d = Math.max(0.01, Math.hypot(dx, dy));
    var along = Math.min(d, l1 + l2); var m = (along * along + l1 * l1 - l2 * l2) / (2 * along);
    m = Math.max(-l1, Math.min(l1, m));
    var h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * bend;
    var k = d / along;
    return { x: ax + dx / d * m * k - dy / d * h, y: ay + dy / d * m * k + dx / d * h };
  }
  function turn(x, y, cx, cy, degrees) {
    var r = degrees * Math.PI / 180; var c = Math.cos(r); var s = Math.sin(r);
    return { x: cx + (x - cx) * c - (y - cy) * s, y: cy + (x - cx) * s + (y - cy) * c };
  }
  var HIP = { x: 48, y: 104 };
  // Chest space (where hands live) to drawing space, and back.
  function fromChest(v, x, y) { var p = turn(x, y, HIP.x, HIP.y, v.lean); return { x: p.x, y: p.y - v.lift }; }
  function toChest(v, x, y) { return turn(x, y + v.lift, HIP.x, HIP.y, -v.lean); }

  var api = { POSES: POSES, FACES: FACES, GAITS: GAITS, handsOf: handsOf, BODY: BODY, stride: stride, createBody: createBody, joint: joint, turn: turn, fromChest: fromChest, toChest: toChest, HIP: HIP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TenseTales.stage.poses = api;
})();
