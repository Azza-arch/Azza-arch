// Draws a jointed character. The shapes and colours follow the Kenney Toon
// Characters poses this game started with, redrawn as separate moving parts.
(function () {
  var P = window.TenseTales.stage.poses;
  var HAIR = '#bf7958'; var HAIR_LIGHT = '#db855c'; var SKIN = '#ffd7b1'; var SKIN_DARK = '#d9b796'; var BOOT = '#a36e55';

  var EYES = '<g class="r-eye"><ellipse rx="5" ry="6" fill="#fff"/><g class="r-pupil"><ellipse rx="3.300" ry="4.400" fill="#8a4a33"/><circle cx="1.100" cy="-1.700" r="1.150" fill="#fff"/></g></g><path class="r-cheek" d="M-6.200 2.500Q0-2.200 6.200 2.500Q5 4.800 0 4.800T-6.200 2.500z" fill="' + SKIN + '"/>';
  var FACE_PARTS = '<ellipse class="r-nose" rx="3.200" ry="1.900" fill="#e6b687"/><path class="r-mouth" stroke="#a0533b" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"/><path class="r-teeth" fill="#fff"/><ellipse class="r-tongue" fill="#e08a78"/>';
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
      headBack: '<path d="M30 46v20c0 10 10 16 19 16s20-6 20-16V46z" fill="' + SKIN + '"/>',
      headFront: '<path d="M24.500 57C23 41 34 33 49 33s26 8 24.800 24l-4.300 0-1 8.500C58 65 50 59 45.500 48 42 52 38 54 32 54.500z" fill="' + HAIR + '"/><path d="M26.500 46C30 37 39 33 49 33s19 4 22.500 13C66 40 58 38 49 38s-17 2-22.500 8z" fill="' + HAIR_LIGHT + '"/><path d="M31 48.500C34 43 40 40.300 49 40.300S64 43 67 48.500C60 45 38 44.500 31 48.500z" fill="#71a2be"/><path d="M45.500 48C50 59 58 65 68.500 65.500l1-9.500C58 56.500 50 53 45.500 48z" fill="' + HAIR_LIGHT + '"/><ellipse cx="28.500" cy="62.500" rx="5.500" ry="8" fill="#f2cda9"/><ellipse cx="29.700" cy="62.500" rx="2.800" ry="5" fill="#dcb48d"/><ellipse cx="71" cy="62.500" rx="5" ry="7.800" fill="#f2cda9"/><ellipse cx="70.300" cy="63" rx="2.600" ry="5" fill="#dcb48d"/>',
    },
  };
  var BOOT_SHAPE = '<path d="M-6.200-3H6.200V1L11.500 4V6H-6.500z" fill="' + BOOT + '"/><path d="M-6.400 3.800H11.300V6H-6.500z" fill="#8f5c46"/>';

  // Hands. The wrist is at 0,0, fingers point down and the thumb is on the right;
  // the middle of the palm (0, GRIP) is what holds things. Flat colours only: a
  // gradient defined inside a hidden screen paints nothing.
  var GRIP = 5.4; var EDGE = '#cf9c76';
  var LINE = ' stroke="' + EDGE + '" stroke-width="0.900" stroke-linecap="round" stroke-linejoin="round"';
  function finger(d, width) { return '<path d="' + d + '" stroke="' + EDGE + '" stroke-width="' + (width + 1.5) + '" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="' + SKIN + '" stroke-width="' + width + '" stroke-linecap="round" fill="none"/>'; }
  var FIST = '<path d="M-3.400-1.500H3.400Q6.800 0.500 6.500 5.500T2.600 11.200H-2.600Q-6.400 11-6.500 5.500-6.800 0.500-3.400-1.500z" fill="' + SKIN + '"' + LINE + '/>';
  var KNUCKLES = '<path d="M-3.300 11v-3.600M-0.200 11.300v-3.900M2.900 11v-3.600" fill="none"' + LINE + '/>';
  var WRIST = '<path d="M-3.300-3H3.300V1.200H-3.300z" fill="' + SKIN + '"/>';
  var HANDS = {
    rest: '<path d="M-3.400-1.500H3.400Q6 2.500 5.600 7.300 5 12 1.200 12.600H-1.800Q-5.600 12.300-5.800 7.300-6 2.500-3.400-1.500z" fill="' + SKIN + '"' + LINE + '/><path d="M-3 12v-3.900M-0.300 12.500v-4.300M2.500 12v-3.900" fill="none"' + LINE + '/><path d="M4.200 1.600Q8.300 3.200 7.700 7.400 7 10.200 5 9.200 4.600 6 3.200 4.200" fill="' + SKIN + '"' + LINE + '/>' + WRIST,
    fist: FIST + KNUCKLES + finger('M4.600 2.800Q3.600 6 0 6', 3) + WRIST,
    open: finger('M-2.600 4L-6.300 10.800', 3) + finger('M-1 5L-2.200 13.600', 3) + finger('M1.200 5L2 13.700', 3) + finger('M3 4L5.700 11.400', 3) + finger('M2.500 3L8.700 4.600', 3.200) + '<path d="M-3.400-1.500H3.400Q5.700 2 4.700 5.500 3 8.500 0 8.500T-4.700 5.500Q-5.700 2-3.400-1.500z" fill="' + SKIN + '"/>' + WRIST,
    point: finger('M3.400 7L4.300 13.600', 3) + FIST + '<path d="M-3.300 11v-3.600M-0.200 11.300v-3.900" fill="none"' + LINE + '/>' + finger('M4.800 2.600L3 7.600', 2.900) + WRIST,
  };
  // The thumb again, on top of whatever the hand is holding.
  var THUMB = finger('M5.200 2.400Q4 6 0.600 6', 3.100);
  var NAMES = Object.keys(HANDS);

  function create(name) {
    var look = LOOKS[name];
    var arm = '<path class="r-fore" d="M-5-3Q0-6 5-3L3.500 14H-3.500z" fill="' + SKIN + '"/><path class="r-shade" d="M-5 1.500H4.900L4.400 5.500Q0 7.500-4.600 5.500z" fill="' + SKIN_DARK + '"/><g class="r-hand">' + NAMES.map(function (h) { return '<g data-hand="' + h + '">' + HANDS[h] + '</g>'; }).join('') + '</g><g class="r-upper">' + look.sleeve + '</g>';
    var leg = '<path class="r-shin" fill="none" stroke="' + look.shin + '" stroke-width="12" stroke-linejoin="round"/><path class="r-thigh" fill="none" stroke="' + look.thigh + '" stroke-width="12.400" stroke-linejoin="round" stroke-linecap="round"/><g class="r-boot">' + BOOT_SHAPE + '</g>';
    var box = document.createElement('span');
    box.className = 'ts-actor ts-' + name;
    box.innerHTML = '<svg viewBox="0 0 96 128" aria-hidden="true">'
      + '<g class="r-root"><g class="r-hairback">' + look.hairBack + '</g><g class="r-leg">' + leg + '</g><g class="r-leg">' + leg + '</g>'
      + '<g class="r-hips"><g class="r-chest">' + look.torso + '</g><g class="r-head">' + look.headBack + '<g class="r-face">' + EYES + EYES + BROW + BROW + FACE_PARTS + '</g>' + look.headFront + '</g><g class="r-chest"><g class="r-arm">' + arm + '</g><g class="r-arm">' + arm + '</g></g></g></g></svg>';
    // A second sheet above the props: only the thumbs that hold them.
    var front = document.createElement('span');
    front.className = 'ts-actor ts-front';
    front.innerHTML = '<svg viewBox="0 0 96 128" aria-hidden="true"><g class="r-hips"><g class="r-chest"><g class="r-thumb">' + THUMB + '</g><g class="r-thumb">' + THUMB + '</g></g></g></svg>';
    var thumbs = Array.prototype.slice.call(front.querySelectorAll('.r-thumb'));
    var one = function (s) { return box.querySelector(s); };
    var all = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
    var n = { hairBack: one('.r-hairback'), hips: one('.r-hips'), chest: all('.r-chest'), head: one('.r-head'), face: one('.r-face'), eyes: all('.r-eye'), whites: all('.r-eye > :first-child'), pupils: all('.r-pupil'), brows: all('.r-brow'), nose: one('.r-nose'), mouth: one('.r-mouth'), teeth: one('.r-teeth'), tongue: one('.r-tongue'), cheeks: all('.r-cheek'), fore: all('.r-fore'), shade: all('.r-shade'), hand: all('.r-hand'), upper: all('.r-upper'), shin: all('.r-shin'), thigh: all('.r-thigh'), boot: all('.r-boot') };
    var hands = n.hand.map(function (g) { return { shown: '', all: Array.prototype.slice.call(g.children) }; });
    var f = function (v) { return v.toFixed(2); };
    function put(node, x, y, angle, sx, sy) {
      node.setAttribute('transform', 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(angle || 0) + ')' + (sx === undefined ? '' : ' scale(' + f(sx) + ' ' + f(sy) + ')'));
    }
    function limb(i, shoulderX, hx, hy, bend, wrist, kind, holds) {
      var sy = 85.5;
      // Close to the body the arm foreshortens instead of poking its elbow out.
      var fold = Math.max(0.66, Math.min(1, Math.hypot(hx - shoulderX, hy - sy) / 27));
      var e = P.joint(shoulderX, sy, hx, hy, 14 * fold, 17 * fold, bend);
      var angle = function (dx, dy) { return Math.atan2(dy, dx) * 180 / Math.PI - 90; };
      var fore = Math.hypot(hx - e.x, hy - e.y); var upper = Math.hypot(e.x - shoulderX, e.y - sy);
      put(n.upper[i], shoulderX, sy, angle(e.x - shoulderX, e.y - sy), i ? -1 : 1, Math.max(0.6, upper / 14));
      var aim = angle(hx - e.x, hy - e.y); var side = i ? -1 : 1; var long = Math.max(0.6, fore / 17);
      put(n.fore[i], e.x, e.y, aim, side, long); put(n.shade[i], e.x, e.y, aim, side, long);
      // The palm stays exactly on the spot; the hand turns around it.
      var bent = aim + wrist; var r = bent * Math.PI / 180;
      var wx = hx + Math.sin(r) * GRIP; var wy = hy - Math.cos(r) * GRIP;
      put(n.hand[i], wx, wy, bent, side, 1); put(thumbs[i], wx, wy, bent, side, 1);
      thumbs[i].style.display = holds ? '' : 'none';
      if (hands[i].shown !== kind) { hands[i].shown = kind; hands[i].all.forEach(function (g) { g.style.display = g.dataset.hand === kind ? '' : 'none'; }); }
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
    function draw(v, blink, breath, holding) {
      holding = holding || { l: 'rest', r: 'rest' };
      var rise = 'translate(0 ' + f(-v.lift) + ')';
      n.hips.setAttribute('transform', rise); front.querySelector('.r-hips').setAttribute('transform', rise);
      var chest = 'rotate(' + f(v.lean) + ' 48 104)';
      n.chest.forEach(function (c) { c.setAttribute('transform', chest); }); front.querySelector('.r-chest').setAttribute('transform', chest);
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
        n.pupils[i].style.display = v.eye * blink < 0.2 ? 'none' : '';
        n.pupils[i].setAttribute('transform', 'translate(' + f(v.lookx * 1.6) + ' ' + f(v.looky * 1.5) + ')');
        n.cheeks[i].setAttribute('transform', 'translate(' + look.eyes[i][0] + ' ' + f(look.eyes[i][1] + 5.4 - v.cheek * 3.6) + ')');
        put(n.brows[i], look.brows[i][0], look.brows[i][1] - v.by + (1 - blink) * 0.8, look.brows[i][2] + (i ? 1 : -1) * v.ba);
      }
      put(n.nose, look.nose[0], look.nose[1]);
      // One rounded shape for every mouth: a soft line when shut, and a round-
      // bottomed bowl, a small "o" or a wobbly frown when it opens.
      var w = 7 * v.wide; var c = v.curve * 2.6; var o = Math.max(0, v.open) * 6; var smile = Math.max(0, Math.min(1, v.curve));
      var y0 = -c * 0.45; var top = y0 + c * (o > 0.4 ? 0.55 : 1.25) - o * 0.75 * (1 - smile); var low = Math.max(top, y0 + c * 1.25 + o * (0.7 + 0.45 * smile));
      var spot = 'translate(' + look.mouth[0] + ' ' + look.mouth[1] + ')';
      [n.mouth, n.teeth, n.tongue].forEach(function (m) { m.setAttribute('transform', spot); });
      var shut = o < 0.4;
      n.mouth.setAttribute('fill', shut ? 'none' : '#8d4533');
      n.mouth.setAttribute('d', 'M' + f(-w) + ' ' + f(y0) + 'C' + f(-w * 0.55) + ' ' + f(top) + ' ' + f(w * 0.55) + ' ' + f(top) + ' ' + f(w) + ' ' + f(y0) + (shut ? '' : 'C' + f(w) + ' ' + f(low) + ' ' + f(-w) + ' ' + f(low) + ' ' + f(-w) + ' ' + f(y0) + 'Z'));
      var bite = smile > 0.6 ? Math.min(1.9, o * 0.34) : 0;
      var edge = y0 + (top - y0) * 0.55 + 0.7;
      n.teeth.setAttribute('d', bite < 0.4 ? 'M0 0' : 'M' + f(-w * 0.72) + ' ' + f(edge - 0.3) + 'Q0 ' + f(edge + 0.7) + ' ' + f(w * 0.72) + ' ' + f(edge - 0.3) + 'Q' + f(w * 0.66) + ' ' + f(edge + bite) + ' ' + f(w * 0.45) + ' ' + f(edge + bite) + 'H' + f(-w * 0.45) + 'Q' + f(-w * 0.66) + ' ' + f(edge + bite) + ' ' + f(-w * 0.72) + ' ' + f(edge - 0.3) + 'Z');
      var floor = y0 + (low - y0) * 0.75;
      var lick = o > 3 && smile > 0.6 ? 1 : 0;
      n.tongue.setAttribute('cy', f(floor - o * 0.16)); n.tongue.setAttribute('rx', f(lick * w * 0.4)); n.tongue.setAttribute('ry', f(lick * o * 0.14));
      limb(0, 31.5, v.hlx, v.hly - breath, v.bl, v.wl || 0, holding.l, holding.lf); limb(1, 66, v.hrx, v.hry - breath, -v.br, v.wr || 0, holding.r, holding.rf);
      legAt(0, 40.5, v, v.flx, v.fly, v.fla, v.tl); legAt(1, 55.5, v, v.frx, v.fry, v.fra, v.tr);
    }
    return { el: box, front: front, draw: draw, head: look.eyes[0] };
  }

  window.TenseTales.stage.rig = { create: create };
})();
