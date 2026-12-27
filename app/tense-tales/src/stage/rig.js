// Draws a jointed character. The shapes and colours follow the Kenney Toon
// Characters poses this game started with, redrawn as separate moving parts.
(function () {
  var P = window.TenseTales.stage.poses;
  var HAIR = '#bf7958'; var HAIR_LIGHT = '#db855c'; var SKIN = '#ffd7b1'; var SKIN_DARK = '#d9b796'; var BOOT = '#a36e55';

  var EYES = '<g class="r-eye"><ellipse rx="5.300" ry="6.500" fill="#fff"/><ellipse class="r-pupil" rx="2.600" ry="3.700" fill="#a65f42"/></g>';
  var FACE_PARTS = '<ellipse class="r-nose" rx="3.400" ry="2" fill="#e6b687"/><path class="r-mouth" fill="#a85c42" stroke="#a85c42" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"/><path class="r-teeth" fill="#fff"/>';
  var BROW = '<rect class="r-brow" x="-4.700" y="-1.500" width="9.400" height="3" rx="0.500" fill="#b0694b"/>';

  var LOOKS = {
    amir: {
      eyes: [[42, 67], [57.5, 67]], brows: [[41.8, 59, -10], [58.8, 60.8, 7]], nose: [50, 70.3], mouth: [50.5, 75.8],
      thigh: '#e69b5d', shin: '#c98645', cuff: true,
      hairBack: '',
      torso: '<path d="M31 81h35l-3 19H33z" fill="#3cbd7a"/><path d="M41 80h15l-8 8z" fill="#c9a27f"/><path d="M32 81h9l7.500 6-2 4.500zM65 81h-9l-7.500 6 2 4.500z" fill="#1e9055"/><path d="M34 84l4.500 2.500L36 98.500l-5-1zM62.500 84L58 86.500l2.500 12 5-1z" fill="#bd6a4c"/><path d="M33 104h29.500l-1 8H50.500l-2.500-2.500-2.500 2.500H34z" fill="#e69b5d"/><path d="M32.500 99.500h30v6h-30z" fill="#bf7958"/>',
      sleeve: '<path d="M-6.500 11h13v6.500h-13z" fill="#fff"/><path d="M-6-2Q0-8 6-2L7.500 9h-15z" fill="#3cbd7a"/><rect x="-8.300" y="7.500" width="16.600" height="4.200" rx="0.600" fill="#23a25f"/>',
      headBack: '<ellipse cx="28.500" cy="67.500" rx="5.700" ry="8" fill="#f2cda9"/><ellipse cx="30" cy="68" rx="3.200" ry="5.500" fill="#d3ab85"/><ellipse cx="70.500" cy="67.500" rx="5.700" ry="8" fill="#f2cda9"/><ellipse cx="69" cy="68" rx="3.200" ry="5.500" fill="#d3ab85"/><path d="M32 47h36v25q0 5-4 7v3H32v-6q-1-2-1-5z" fill="' + SKIN + '"/>',
      headFront: '<path d="M22 45C32 35 48 32 57.500 37.500L70 22.500C76 26 79 35 77.500 43Q75.500 50 72 55l-.8 15q-.6 2.500-3 2.500T65.500 70L67 53l-6.500-1Q50 58 32.500 53L34 70q-.2 2.500-2.700 2.500T29 70l-1.500-17.500Q26 49 22 45z" fill="' + HAIR + '"/><path d="M22 45C32 35 48 32 57.500 37.500L70 22.500q2.500 2 3.500 5L58 42Q42 37 27 45.500l-3.500 1z" fill="' + HAIR_LIGHT + '"/>',
    },
    aina: {
      eyes: [[41, 64.5], [57.5, 64.5]], brows: [[39.3, 56.3, -5], [58.5, 57, 5]], nose: [49.5, 67.8], mouth: [49.5, 73.6],
      thigh: '#e69b5d', shin: '#eec9a5', cuff: false,
      hairBack: '<path d="M25 52C24 68 25 78 27.500 84h44C74 77 75 66 74 52z" fill="#b37152"/>',
      torso: '<path d="M31 80h35l-4 23H34z" fill="#71a2be"/><path d="M34 90l4 12h-4zM62 90l-4 12h4z" fill="#558baa"/><path d="M39 79h18q-2 9-9 9t-9-9z" fill="#cfa883"/><path d="M34 105h28v7H50.500L48 109.500 45.500 112H34z" fill="#e69b5d"/><path d="M34 101.500h28v6H34z" fill="#bf7958"/><path d="M32 80h7l24 23.500-.5 10q-2.500 3-5 0L56 104 33.500 82z" fill="#bd6f50"/>',
      sleeve: '<path d="M-6.200-2Q0-8 6.200-2L7.200 12H-7.200z" fill="#71a2be"/><rect x="-8" y="10.500" width="16" height="4.600" rx="0.600" fill="#558baa"/>',
      headBack: '<path d="M30 50v16c0 10 10 16 19 16s20-6 20-16V50z" fill="' + SKIN + '"/>',
      headFront: '<path d="M24.500 57C23 41 34 33 49 33s26 8 24.800 24l-4.300 0-1 8.500C58 65 50 59 45.500 48 42 52 38 54 32 54.500z" fill="' + HAIR + '"/><path d="M26.500 46C30 37 39 33 49 33s19 4 22.500 13C66 40 58 38 49 38s-17 2-22.500 8z" fill="' + HAIR_LIGHT + '"/><path d="M31 48.500C34 43 40 40.300 49 40.300S64 43 67 48.500C60 45 38 44.500 31 48.500z" fill="#71a2be"/><path d="M45.500 48C50 59 58 65 68.500 65.500l1-9.500C58 56.500 50 53 45.500 48z" fill="' + HAIR_LIGHT + '"/><ellipse cx="28.500" cy="62.500" rx="5.500" ry="8" fill="#f2cda9"/><ellipse cx="29.700" cy="62.500" rx="2.800" ry="5" fill="#dcb48d"/><ellipse cx="71" cy="62.500" rx="5" ry="7.800" fill="#f2cda9"/><ellipse cx="70.300" cy="63" rx="2.600" ry="5" fill="#dcb48d"/>',
    },
  };
  var BOOT_SHAPE = '<path d="M-6.200-3H6.200V1L11.500 4V6H-6.500z" fill="' + BOOT + '"/><path d="M-6.400 3.800H11.300V6H-6.500z" fill="#8f5c46"/>';

  function create(name) {
    var look = LOOKS[name]; var skin = 'skin-' + name;
    var arm = '<g class="r-fore"><path d="M-5.200-3Q0-6 5.200-3L6.500 8q3 2.500 2.500 7l-1.500 8.500Q7 26 4 26H-4.500Q-7.500 26-8 23L-8.700 12z" fill="url(#' + skin + ')"/></g><g class="r-upper">' + look.sleeve + '</g>';
    var leg = '<path class="r-shin" fill="none" stroke="' + look.shin + '" stroke-width="12" stroke-linejoin="round"/><path class="r-thigh" fill="none" stroke="' + look.thigh + '" stroke-width="12.400" stroke-linejoin="round" stroke-linecap="round"/><g class="r-boot">' + BOOT_SHAPE + '</g>';
    var box = document.createElement('span');
    box.className = 'ts-actor ts-' + name;
    box.innerHTML = '<svg viewBox="0 0 96 128" aria-hidden="true"><defs><linearGradient id="' + skin + '" x1="0" y1="0" x2="0.300" y2="1"><stop offset="0.200" stop-color="' + SKIN + '"/><stop offset="1" stop-color="' + SKIN_DARK + '"/></linearGradient></defs>'
      + '<g class="r-root"><g class="r-hairback">' + look.hairBack + '</g><g class="r-leg">' + leg + '</g><g class="r-leg">' + leg + '</g>'
      + '<g class="r-hips"><g class="r-chest">' + look.torso + '</g><g class="r-head">' + look.headBack + '<g class="r-face">' + EYES + EYES + BROW + BROW + FACE_PARTS + '</g>' + look.headFront + '</g><g class="r-chest"><g class="r-arm">' + arm + '</g><g class="r-arm">' + arm + '</g></g></g></g></svg>';
    var one = function (s) { return box.querySelector(s); };
    var all = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
    var n = { hairBack: one('.r-hairback'), hips: one('.r-hips'), chest: all('.r-chest'), head: one('.r-head'), face: one('.r-face'), eyes: all('.r-eye'), whites: all('.r-eye > :first-child'), pupils: all('.r-pupil'), brows: all('.r-brow'), nose: one('.r-nose'), mouth: one('.r-mouth'), teeth: one('.r-teeth'), fore: all('.r-fore'), upper: all('.r-upper'), shin: all('.r-shin'), thigh: all('.r-thigh'), boot: all('.r-boot') };
    var f = function (v) { return v.toFixed(2); };
    function put(node, x, y, angle, sx, sy) {
      node.setAttribute('transform', 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(angle || 0) + ')' + (sx === undefined ? '' : ' scale(' + f(sx) + ' ' + f(sy) + ')'));
    }
    function limb(i, shoulderX, hx, hy, bend) {
      var sy = 85.5;
      // Close to the body the arm foreshortens instead of poking its elbow out.
      var fold = Math.max(0.66, Math.min(1, Math.hypot(hx - shoulderX, hy - sy) / 27));
      var e = P.joint(shoulderX, sy, hx, hy, 14 * fold, 17 * fold, bend);
      var angle = function (dx, dy) { return Math.atan2(dy, dx) * 180 / Math.PI - 90; };
      var fore = Math.hypot(hx - e.x, hy - e.y); var upper = Math.hypot(e.x - shoulderX, e.y - sy);
      put(n.upper[i], shoulderX, sy, angle(e.x - shoulderX, e.y - sy), i ? -1 : 1, Math.max(0.6, upper / 14));
      put(n.fore[i], e.x, e.y, angle(hx - e.x, hy - e.y), i ? -1 : 1, Math.max(0.6, fore / 17));
    }
    function legAt(i, hipX, v, x, y, angle, toe) {
      var hy = 107 - v.lift; var ankle = y;
      var k = P.joint(hipX, hy, x, ankle, 7.6, 7.6, -1);
      var knee = f(k.x) + ' ' + f(k.y);
      n.shin[i].setAttribute('d', 'M' + knee + 'L' + f(x) + ' ' + f(ankle));
      var t = look.cuff ? 0.45 : 0.1;
      n.thigh[i].setAttribute('d', 'M' + f(hipX) + ' ' + f(hy) + 'L' + knee + 'L' + f(k.x + (x - k.x) * t) + ' ' + f(k.y + (ankle - k.y) * t));
      put(n.boot[i], x, y, angle, Math.abs(toe) < 0.15 ? 0.15 : toe, 1);
    }
    function draw(v, blink, breath) {
      n.hips.setAttribute('transform', 'translate(0 ' + f(-v.lift) + ')');
      var chest = 'rotate(' + f(v.lean) + ' 48 104)';
      n.chest.forEach(function (c) { c.setAttribute('transform', chest); });
      var neck = P.turn(48, 81, 48, 104, v.lean);
      var head = 'translate(' + f(neck.x - 48) + ' ' + f(neck.y - 81 - breath * 0.7) + ') rotate(' + f(v.lean * 0.45 + v.head) + ' 48 81)';
      n.head.setAttribute('transform', head);
      n.hairBack.setAttribute('transform', 'translate(0 ' + f(-v.lift) + ') ' + head + ' rotate(' + f(Math.max(-14, Math.min(14, v.hair))) + ' 49 56)');
      // The features slide a little with the eyes, which reads as a head turn.
      n.face.setAttribute('transform', 'translate(' + f(v.lookx * 1.5) + ' ' + f(v.looky * 1.1) + ')');
      for (var i = 0; i < 2; i += 1) {
        put(n.eyes[i], look.eyes[i][0], look.eyes[i][1], 0, 1, Math.max(0.09, v.eye * blink));
        // Shut eyes read as a dark lash line, not a white slit.
        n.whites[i].setAttribute('fill', v.eye * blink < 0.2 ? '#a65f42' : '#fff');
        n.pupils[i].setAttribute('transform', 'translate(' + f(v.lookx * 2.3) + ' ' + f(v.looky * 2.3) + ')');
        put(n.brows[i], look.brows[i][0], look.brows[i][1] - v.by + (1 - blink) * 0.8, look.brows[i][2] + (i ? 1 : -1) * v.ba);
      }
      put(n.nose, look.nose[0], look.nose[1]);
      var w = 6.3 * v.wide; var c = v.curve * 2.2; var o = Math.max(0, v.open) * 4.2;
      put(n.mouth, look.mouth[0], look.mouth[1]); put(n.teeth, look.mouth[0], look.mouth[1]);
      n.mouth.setAttribute('d', 'M' + f(-w) + ' ' + f(-c / 2) + 'Q0 ' + f(c) + ' ' + f(w) + ' ' + f(-c / 2) + 'Q' + f(w * 0.7) + ' ' + f(c + o * 1.3) + ' 0 ' + f(c * 0.6 + o * 1.3) + 'T' + f(-w) + ' ' + f(-c / 2) + 'Z');
      var bite = v.curve > 0.6 ? Math.min(3.2, o * 0.6) : 0;
      n.teeth.setAttribute('d', bite < 0.3 ? 'M0 0' : 'M' + f(-w * 0.86) + ' ' + f(-c * 0.2) + 'Q0 ' + f(c * 0.95) + ' ' + f(w * 0.55) + ' ' + f(-c * 0.02) + 'V' + f(-c * 0.02 + bite) + 'Q0 ' + f(c * 0.9 + bite) + ' ' + f(-w * 0.72) + ' ' + f(-c * 0.2 + bite) + 'Z');
      limb(0, 31.5, v.hlx, v.hly - breath, v.bl); limb(1, 66, v.hrx, v.hry - breath, -v.br);
      legAt(0, 40.5, v, v.flx, v.fly, v.fla, v.tl); legAt(1, 55.5, v, v.frx, v.fry, v.fra, v.tr);
    }
    return { el: box, draw: draw, head: look.eyes[0] };
  }

  window.TenseTales.stage.rig = { create: create };
})();
