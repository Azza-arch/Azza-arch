// The places. Each set gets `add(className, html, x)` to put scenery behind the
// cast and `front(...)` to put it in front. Sky, sun, clouds and light are
// shared by every set, because they belong to the dial. `life` makes things move.
(function () {
  function hills(add) { add('ts-hills', '<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34C50 8 92 8 142 30c46-26 100-30 150-4 38-18 72-16 108 2v32z" fill="#a9dcae"/><path d="M0 60V48c60-20 120-18 176-2 70-20 150-20 224-6v20z" fill="#8ccf93"/></svg>'); }
  // The small trees are far away, so they are paler and move less.
  function pines(add, life, list) { list.forEach(function (p) { var node = life.sway(add('ts-pine', ''), 0.6 + p[1], 'translate(calc(-50% + ' + p[0] + 'cqh), 0) scale(' + p[1] + ')'); if (p[1] < 0.9) node.style.opacity = 0.72; }); }
  function piece(add, w, h, x, bottom, inner, extra) {
    var node = add('ts-piece ' + (extra || ''), '<svg viewBox="0 0 ' + w * 10 + ' ' + h * 10 + '" aria-hidden="true">' + inner + '</svg>');
    node.style.width = w + 'cqh'; node.style.bottom = bottom + 'cqh'; node.style.marginLeft = (x - w / 2) + 'cqh';
    return node;
  }
  function tufts(add, life, list) { list.forEach(function (t) { life.sway(piece(add, 6, 4.5, t[0], t[1], '<path d="M8 45Q10 20 2 12 20 20 20 45zM20 45Q22 12 30 0 34 18 32 45zM34 45Q38 22 54 14 46 28 48 45z" fill="#4fa53c"/>', 'ts-tuft'), 6); }); }

  // ---- visitors (life.js decides whose turn it is) ----
  // Drawn at w x h, shown `big` times larger.
  function scaled(add, w, h, big, inner, extra) { var node = piece(add, w, h, 0, 0, inner, extra); node.style.width = w * big + 'cqh'; return node; }
  function cruise(p, from, to) { return from + (to - from) * p; }
  function birds(add, life, gap, height) {
    var one = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="wing" d="M0 0Q-16-22-34-8-18-10 0 7z" fill="#4c6470"/><path class="wing" d="M0 0Q16-22 34-8 18-10 0 7z" fill="#4c6470"/><ellipse cx="2" cy="3" rx="12" ry="5" fill="#3b515c"/></g>'; };
    var node = scaled(add, 16, 8, 1.4, one(50, 45, 0.8) + one(118, 28, 0.55), 'ts-visitor');
    var wings = node.querySelectorAll('.wing');
    life.visit(node, 9, gap, function (n, p, t) {
      life.place(n, cruise(p, -125, 125), height + Math.sin(p * 5) * 4);
      wings.forEach(function (w, i) { w.setAttribute('transform', 'scale(1 ' + (Math.sin(t * 9 + (i > 1 ? 1.4 : 0)) * 0.9).toFixed(2) + ')'); });
    });
  }
  function butterfly(add, life, gap, x, y) {
    var node = scaled(add, 5, 4.5, 1.6, '<g transform="translate(25 22)"><path class="wing" d="M0 0Q-8-24-22-18-26-2-4 4-20 4-16 18-6 22 0 6z" fill="#f59ac0"/><path class="wing" d="M0 0Q8-24 22-18 26-2 4 4 20 4 16 18 6 22 0 6z" fill="#ef7fae"/><rect x="-1.800" y="-9" width="3.600" height="20" rx="1.800" fill="#5b4152"/></g>', 'ts-visitor');
    var wings = node.querySelectorAll('.wing');
    life.visit(node, 10, gap, function (n, p, t) {
      life.place(n, x + Math.sin(p * 7) * 20 + p * 24 - 12, y + Math.sin(p * 17) * 5 + Math.sin(p * Math.PI) * 8, ' rotate(' + (Math.cos(p * 7) * 18).toFixed(1) + 'deg)');
      wings.forEach(function (w) { w.setAttribute('transform', 'scale(' + (0.3 + 0.7 * Math.abs(Math.sin(t * 8))).toFixed(2) + ' 1)'); });
    });
  }
  function fallingLeaf(add, life, gap, x, top) {
    var node = scaled(add, 4, 2.7, 1.5, '<path d="M1 20C5 4 23 0 39 4 33 20 18 28 7 23z" fill="#7ccf5c"/><path d="M3 21C13 16 24 11 37 5" stroke="#3b8f35" stroke-width="2" fill="none"/>', 'ts-visitor');
    life.visit(node, 5, gap, function (n, p) { life.place(n, x - p * 14 + Math.sin(p * 14) * 6, top + (17 - top) * p, ' rotate(' + (Math.cos(p * 14) * 32).toFixed(1) + 'deg)'); });
  }
  function cyclist(add, life, gap) {
    var wheel = function (x) { return '<g transform="translate(' + x + ' 128)"><g class="spin"><circle r="24" fill="none" stroke="#3a4650" stroke-width="5"/><path d="M-22 0h44M0-22v44" stroke="#8a97a0" stroke-width="2"/></g></g>'; };
    var node = piece(add, 17, 15.5, 0, 0, wheel(32) + wheel(134) + '<path d="M32 128L66 82h50l18 46M66 82l20 44h-54M86 126l30-44" stroke="#d8503f" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M116 82l-4-18h16" stroke="#3a4650" stroke-width="5" fill="none" stroke-linecap="round"/><path class="leg" stroke="#3f5f8f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M56 78Q58 42 78 34l14 8-8 40z" fill="#f2b632"/><path d="M80 44l22 20h16" stroke="#e0a878" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="92" cy="20" r="14" fill="#e0a878"/><path d="M77 18Q78 2 94 3t15 15z" fill="#3f8f86"/>', 'ts-visitor');
    var wheels = node.querySelectorAll('.spin'); var leg = node.querySelector('.leg');
    life.visit(node, 11, gap, function (n, p, t) {
      life.place(n, cruise(p, -125, 125), 18.500);
      wheels.forEach(function (w) { w.setAttribute('transform', 'rotate(' + (t * 300 % 360).toFixed(0) + ')'); });
      var x = 84 + Math.cos(t * 4) * 9; var y = 124 + Math.sin(t * 4) * 9;
      leg.setAttribute('d', 'M66 80L' + (98 + Math.cos(t * 4) * 5).toFixed(1) + ' ' + (98 + Math.sin(t * 4) * 5).toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1));
    });
  }
  // Strolls out, sits down, looks at the player and strolls on.
  function cat(add, life, gap) {
    var node = piece(add, 13, 9, 0, 0, '<path class="tail" stroke="#4a4550" stroke-width="7" stroke-linecap="round" fill="none"/><path class="legs" stroke="#4a4550" stroke-width="8" stroke-linecap="round" fill="none"/><path class="belly" fill="#5b5563"/><g class="head"><path d="M82 34l2-20 11 9h9l11-9 2 20z" fill="#5b5563"/><ellipse cx="99" cy="37" rx="18" ry="15" fill="#5b5563"/><ellipse cx="99" cy="44" rx="9" ry="6" fill="#efe6df"/><circle cx="92" cy="35" r="3" fill="#ffe27a"/><circle cx="106" cy="35" r="3" fill="#ffe27a"/><path d="M97 41h4l-2 3z" fill="#e58a96"/></g>', 'ts-visitor');
    var q = function (c) { return node.querySelector(c); }; var tail = q('.tail'); var legs = q('.legs'); var belly = q('.belly'); var head = q('.head');
    life.visit(node, 14, gap, function (n, p, t) {
      // Walk for 0.4, sit for 0.2, walk again.
      var sit = Math.max(0, Math.min(1, Math.min((p - 0.4) / 0.04, (0.62 - p) / 0.04))); var walked = p < 0.4 ? p : p < 0.62 ? 0.4 : p - 0.22;
      life.place(n, cruise(walked / 0.78, -110, 110), 17.500);
      var s = sit < 1 && !(sit > 0) ? Math.sin(t * 9) * 8 : 0; var hip = 50 + sit * 18;
      legs.setAttribute('d', 'M38 58L' + (38 + s) + ' 86M46 58L' + (46 - s) + ' 86M76 58L' + (76 - s) + ' 86M84 58L' + (84 + s) + ' 86');
      belly.setAttribute('d', 'M30 ' + hip + 'Q34 ' + (40 + sit * 14) + ' 60 40T94 42Q96 62 86 ' + (66 + sit * 18) + 'H36Q28 ' + (66 + sit * 10) + ' 30 ' + hip + 'z');
      tail.setAttribute('d', 'M34 ' + (hip + 4) + 'Q12 ' + (hip + 2) + ' ' + (12 + Math.sin(t * 2.4) * 7).toFixed(1) + ' ' + (20 + sit * 24).toFixed(1));
      head.setAttribute('transform', 'translate(0 ' + (-sit * 5).toFixed(1) + ') rotate(' + (sit * Math.sin(t * 1.6) * 9).toFixed(1) + ' 98 46)');
    });
  }
  // Lands on the roof, hops along, thinks about it and flies off.
  function roofBird(add, life, gap, x, y) {
    var node = piece(add, 7, 6, 0, 0, '<g class="turn"><path d="M24 50v9M34 50v9" stroke="#d98a2b" stroke-width="3" stroke-linecap="round"/><path d="M8 40L-6 34 8 30Q14 12 34 12q18 0 18 18 0 22-24 22Q14 52 8 40z" fill="#4f93c9"/><path d="M52 26l12 4-12 5z" fill="#f2a63a"/><circle cx="43" cy="24" r="3" fill="#22383f"/><path d="M30 52q18-2 21-16-14 0-21 16z" fill="#fff3dc"/><path class="wing" d="M30 32Q18 26 4 38 16 48 32 40z" fill="#336f9f"/></g>', 'ts-visitor');
    var wing = node.querySelector('.wing'); var turn = node.querySelector('.turn');
    life.visit(node, 9, gap, function (n, p, t) {
      var fly = p < 0.2 ? 1 - p / 0.2 : p > 0.8 ? (p - 0.8) / 0.2 : 0; var hops = Math.max(0, Math.min(3, Math.floor((p - 0.3) / 0.1)));
      var inHop = p > 0.3 && p < 0.6 ? ((p - 0.3) / 0.1) % 1 : 0; if (p > 0.3 && p < 0.6) hops += inHop;
      life.place(n, x - hops * 6 + (p < 0.5 ? 1 : -1) * fly * fly * 60, y + Math.sin(inHop * Math.PI) * 3 + fly * 24);
      turn.setAttribute('transform', 'translate(30 0) scale(-1 1) translate(-30 0) rotate(' + (fly ? -14 : Math.sin(t * 2.6) > 0.6 ? 12 : 0) + ' 30 50)');
      wing.setAttribute('transform', fly ? 'rotate(' + (Math.sin(t * 34) * 55).toFixed(0) + ' 30 36)' : '');
    });
  }
  function smoke(add, life, x, y) {
    var puffs = [0, 1, 2].map(function () { return add('ts-smoke', ''); });
    life.loop(function (t) { puffs.forEach(function (n, i) { var p = (t / 7 + i / 3) % 1; life.place(n, x + p * 9 + Math.sin(p * 6 + i) * 1.5, y + p * 15, ' scale(' + (0.35 + p).toFixed(2) + ')'); n.style.opacity = (0.75 * Math.sin(p * Math.PI)).toFixed(2); }); });
  }

  function curtains(node, life) {
    var cloth = node.querySelectorAll('.cloth');
    life.loop(function (t, strength) { cloth.forEach(function (c, i) { c.setAttribute('transform', 'skewX(' + ((i ? -1 : 1) * (Math.sin(t * 1.1 + i) - 1) * 2.2 * strength).toFixed(2) + ')'); }); });
  }

  function wallClock(node, life) {
    var hand = node.querySelector('.second');
    life.loop(function (t) { var whole = Math.floor(t); var tick = Math.min(1, (t - whole) * 9); hand.setAttribute('transform', 'rotate(' + ((whole + tick) * 6 % 360).toFixed(1) + ' 65 65)'); });
  }
  function dustLight(add, life) {
    var specks = [0, 1, 2, 3, 4].map(function () { return add('ts-speck', ''); });
    life.loop(function (t) { specks.forEach(function (n, i) { var p = (t / 16 + i * 0.21) % 1; life.place(n, 16 + i * 6 + Math.sin(p * 8 + i) * 4, 34 + ((i * 17) % 23) + p * 12); n.style.opacity = (0.8 * Math.sin(p * Math.PI)).toFixed(2); }); });
  }

  function house(wall, roof, door) {
    return '<path d="M20 170h260v230H20z" fill="' + wall + '"/><path d="M0 180L150 40l150 140z" fill="' + roof + '"/><rect x="120" y="280" width="60" height="120" rx="6" fill="' + door + '"/><rect x="45" y="220" width="50" height="50" rx="5" fill="#d9f1fb" stroke="#fff" stroke-width="7"/><rect x="205" y="220" width="50" height="50" rx="5" fill="#d9f1fb" stroke="#fff" stroke-width="7"/>';
  }

  var SETS = {
    forest: {
      label: 'Aina and Amir in the park',
      build: function (add, front, life) {
        hills(add); pines(add, life, [[-66, 0.9], [-52, 1.12], [-41, 0.8], [18, 0.72], [66, 1.05], [80, 0.85]]);
        birds(add, life, 5, 74);
        add('ts-ground', ''); life.sway(add('ts-tree', ''), 0.9); life.sway(add('ts-bush', ''), 1.6); life.sway(add('ts-fern', ''), 3);
        tufts(add, life, [[-54, 14], [-26, 4], [30, 3], [70, 7]]);
        fallingLeaf(add, life, 6, 44, 58); butterfly(add, life, 5, -48, 36);
        add('ts-stone', '<svg viewBox="0 0 60 34" aria-hidden="true"><path d="M3 34C0 20 10 5 27 3c18-3 31 12 30 31z" fill="#93a3a8"/><path d="M12 20C14 11 21 7 30 7" stroke="#c4cfd2" stroke-width="4" stroke-linecap="round" fill="none"/></svg>');
      },
    },
    park: {
      label: 'Amir near a big tree in the park',
      build: function (add, front, life) {
        hills(add); pines(add, life, [[-88, 1], [-70, 0.8], [-30, 0.66], [-20, 0.85], [74, 1.1], [90, 0.8]]);
        add('ts-ground', '');
        piece(add, 200, 9, 0, 9, '<path d="M0 60C300 20 600 20 900 45s700 30 1100-10v55H0z" fill="#e6cf9a"/><path d="M0 60C300 20 600 20 900 45s700 30 1100-10" stroke="#d3b87d" stroke-width="5" fill="none"/>');
        life.sway(add('ts-tree ts-tree-big', ''), 0.9); life.sway(add('ts-bush', ''), 1.6); life.sway(add('ts-fern', ''), 3);
        tufts(add, life, [[-56, 4], [-22, 3], [14, 4], [62, 4]]);
        butterfly(add, life, 5, -30, 40); fallingLeaf(add, life, 6, 30, 60); birds(add, life, 6, 78);
      },
    },
    street: {
      label: 'Amir and Aina on their street',
      build: function (add, front, life) {
        hills(add); birds(add, life, 4, 84);
        smoke(add, life, -34, 72); piece(add, 5, 14, -34, 60, '<rect width="50" height="140" fill="#b0523c"/><rect x="-6" width="62" height="16" rx="4" fill="#8f3f2d"/>');
        piece(add, 46, 61, -45, 20, '<g transform="scale(1.530)">' + house('#ffe3b0', '#d8694c', '#8a5cc0') + '</g>');
        piece(add, 40, 53, 4, 20, '<g transform="scale(1.330)">' + house('#cfe6c9', '#4d8f86', '#c4643f') + '</g>');
        piece(add, 46, 61, 54, 20, '<g transform="scale(1.530)">' + house('#f6c9c0', '#6a6fa8', '#3f7fc4') + '</g>');
        piece(add, 40, 53, -100, 20, '<g transform="scale(1.330)">' + house('#cfe6c9', '#6a6fa8', '#c4643f') + '</g>');
        piece(add, 40, 53, 102, 20, '<g transform="scale(1.330)">' + house('#ffe3b0', '#4d8f86', '#8a5cc0') + '</g>');
        add('ts-ground', '');
        piece(add, 300, 13, 0, 3, '<path d="M0 0h3000v130H0z" fill="#d9d3c6"/><path d="M0 0h3000v12H0z" fill="#f0ebdf"/><path d="' + Array.from({ length: 20 }, function (x, i) { return 'M' + (i * 150 + 40) + ' 12l-30 118'; }).join('') + '" stroke="#c4bcab" stroke-width="5"/>');
        cyclist(add, life, 6); cat(add, life, 6);
      },
    },
    home: {
      label: 'Amir outside his front door',
      build: function (add, front, life) {
        hills(add); pines(add, life, [[62, 1], [78, 1.2], [96, 0.9]]);
        add('ts-ground', '');
        piece(add, 150, 7, 45, 9, '<path d="M0 10h1500l-60 60H40z" fill="#e6d8bd"/><path d="M0 10h1500" stroke="#cbb994" stroke-width="7"/>');
        piece(add, 150, 72, -65, 17, '<path d="M0 90h1430v630H0z" fill="#ffe3b0"/><path d="M0 590h1430v130H0z" fill="#e9c58b"/><path d="M0 0h1450l50 90H0z" fill="#d8694c"/><path d="M0 90h1500v18H0z" fill="#b54f36"/>'
          + '<rect x="830" y="270" width="260" height="450" rx="12" fill="#fff6e2"/><rect x="855" y="295" width="210" height="425" rx="6" fill="#3f8f86"/><rect x="885" y="330" width="150" height="130" rx="8" fill="#5bb0a5"/><rect x="885" y="500" width="150" height="180" rx="8" fill="#347a72"/><circle cx="1040" cy="520" r="13" fill="#ffd24a"/>'
          + '<rect x="420" y="300" width="290" height="220" rx="12" fill="#fff6e2"/><rect x="442" y="322" width="246" height="176" fill="#bfe6f7"/><path d="M565 322v176M442 410h246" stroke="#fff6e2" stroke-width="14"/><path d="M430 520h270v34H430z" fill="#c4643f"/><circle cx="480" cy="512" r="24" fill="#ef7f8d"/><circle cx="560" cy="508" r="26" fill="#ffd24a"/><circle cx="640" cy="512" r="24" fill="#ef7f8d"/>'
          + '<rect x="1160" y="455" width="190" height="26" rx="8" fill="#a5653f"/><path d="M1255 481v16q0 14 14 14" stroke="#7e8d9c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M1200 481v16q0 14 14 14M1310 481v16q0 14 14 14" stroke="#7e8d9c" stroke-width="9" fill="none" stroke-linecap="round"/>');
        curtains(piece(add, 24.600, 17.600, -83.500, 39.200, '<path class="cloth" d="M0 0h84q-8 90-52 150H0z" fill="#fff" opacity="0.860"/><path class="cloth" d="M246 0h-84q8 90 52 150h32z" fill="#fff" opacity="0.860"/>'), life);
        tufts(add, life, [[6, 5], [34, 3], [60, 5], [-30, 4]]);
        roofBird(add, life, 5, 0, 87.500); birds(add, life, 6, 80); butterfly(add, life, 6, 40, 34);
      },
    },
    study: {
      label: 'Aina at her desk',
      build: function (add, front, life) {
        // The wall has a real hole for the window, so the dial's sky shows through.
        piece(add, 300, 100, 0, 0, '<path fill-rule="evenodd" d="M0 0h3000v1000H0zM1610 90h330v330h-330z" fill="#f3dcc0"/><path d="M0 760h3000v240H0z" fill="#b98457"/><path d="M0 745h3000v24H0z" fill="#fff6e2"/><path d="' + Array.from({ length: 30 }, function (x, i) { return 'M' + (i * 100 + 50) + ' 0v745'; }).join('') + '" stroke="#ecd0ae" stroke-width="7"/>'
          + '<path d="M1610 90h330v330h-330z" fill="none" stroke="#fff6e2" stroke-width="22"/><path d="M1775 90v330M1610 255h330" stroke="#fff6e2" stroke-width="12"/><rect x="1585" y="425" width="380" height="26" rx="8" fill="#e9c58b"/><path fill="#f3dcc0" d="M1601 80h-18v360h18zM1950 80h18v360h-18z"/>');
        curtains(piece(add, 45, 40, 27.500, 54, '<path class="cloth" d="M25 10h85q-6 150-60 300H25z" fill="#ef9a7a"/><path class="cloth" d="M425 10h-85q6 150 60 300h25z" fill="#ef9a7a"/><rect width="450" height="16" rx="8" fill="#a5653f"/>'), life);
        wallClock(piece(add, 13, 13, -20, 78, '<circle cx="65" cy="65" r="60" fill="#fffdf6" stroke="#3f8f86" stroke-width="10"/><path d="M65 16v10M65 104v10M16 65h10M104 65h10" stroke="#22383f" stroke-width="5" stroke-linecap="round"/><path d="M65 65L44 46" stroke="#22383f" stroke-width="8" stroke-linecap="round"/><path d="M65 65V30" stroke="#22383f" stroke-width="6" stroke-linecap="round"/><path class="second" d="M65 74V26" stroke="#d8503f" stroke-width="3" stroke-linecap="round"/><circle cx="65" cy="65" r="6" fill="#d8503f"/>'), life);
        dustLight(add, life);
        // The list on the wall is the clue to the order.
        piece(add, 21, 27, -42, 46, '<rect width="210" height="270" rx="14" fill="#a5653f"/><rect x="13" y="13" width="184" height="244" rx="6" fill="#fffdf6"/><circle cx="105" cy="16" r="9" fill="#d8503f"/>'
          + ['<rect x="72" y="0" width="56" height="32" rx="4" fill="#7e8d9c"/><rect x="60" y="33" width="80" height="8" rx="4" fill="#4f5d6b"/>', '<path d="M100 6q-20-10-42 0v34q22-10 42 0 20-10 42 0V6q-22-10-42 0z" fill="#3f7fc4"/><path d="M100 6v34" stroke="#fff" stroke-width="4"/>', '<path d="M62 34l10-14L122 0l10 10-56 30z" fill="#ffc83d"/><path d="M62 34l10-14 4 20-16 4z" fill="#8a5b36"/>', '<path d="M60 4h30l8 8h44v30H60z" fill="#e8a33d"/>'].map(function (icon, i) { return '<g transform="translate(20 ' + (36 + i * 54) + ')"><circle cx="18" cy="20" r="14" fill="#2f74b5"/><text x="18" y="27" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="800" font-size="20" fill="#fff">' + (i + 1) + '</text>' + icon + '</g>'; }).join(''));
        piece(add, 36, 24, -88, 48, '<rect y="200" width="360" height="22" rx="6" fill="#a5653f"/><path d="M30 60h34v140H30zM150 80h30v120h-30z" fill="#d8503f"/><path d="M68 40h28v160H68z" fill="#3f7fc4"/><path d="M100 70h44v130h-44z" fill="#ffd24a"/><path d="M230 200q-8-70 30-90 40 20 30 90z" fill="#c4643f"/><path d="M260 112q-40-60-10-96 34 30 10 96 10-60 60-70-4 60-60 70z" fill="#58b84a"/>');
        piece(add, 24, 52, 0, 9, '<rect x="20" y="0" width="200" height="300" rx="40" fill="#8a5cc0"/><rect x="45" y="25" width="150" height="240" rx="28" fill="#a57ad6"/>');
        piece(front, 94, 20, 0, -5, '<path d="M14 0h912q14 0 14 14v18H0V14Q0 0 14 0z" fill="#d9a066"/><path d="M0 28h940v14H0z" fill="#b57b45"/><path d="M30 42h880v158H30z" fill="#c98d55"/><path d="M60 66h230v110H60zM650 66h230v110H650z" fill="#b57b45"/><circle cx="175" cy="120" r="11" fill="#ffd24a"/><circle cx="765" cy="120" r="11" fill="#ffd24a"/>', 'is-front');
      },
    },
    kitchen: {
      label: 'Aina and Amir in the kitchen',
      build: function (add, front, life) {
        // Tiles up to the shelf, and the same hole for the sky.
        var tiles = ''; for (var y = 470; y < 800; y += 66) tiles += 'M0 ' + y + 'h3000'; for (var x = 20; x < 3000; x += 100) tiles += 'M' + x + ' 470v330';
        piece(add, 300, 100, 0, 0, '<path fill-rule="evenodd" d="M0 0h3000v1000H0zM1610 90h330v330h-330z" fill="#ffe9c9"/><path d="M0 470h3000v330H0z" fill="#d5ecea"/><path d="' + tiles + '" stroke="#fff" stroke-width="7"/><path d="M0 800h3000v200H0z" fill="#b98457"/>'
          + '<path d="M1610 90h330v330h-330z" fill="none" stroke="#fff6e2" stroke-width="22"/><path d="M1775 90v330M1610 255h330" stroke="#fff6e2" stroke-width="12"/><rect x="1585" y="425" width="380" height="26" rx="8" fill="#e9c58b"/>');
        curtains(piece(add, 45, 40, 27.500, 54, '<path class="cloth" d="M25 10h85q-6 150-60 300H25z" fill="#7fbf9a"/><path class="cloth" d="M425 10h-85q6 150 60 300h25z" fill="#7fbf9a"/><rect width="450" height="16" rx="8" fill="#a5653f"/>'), life);
        wallClock(piece(add, 13, 13, 2, 80, '<circle cx="65" cy="65" r="60" fill="#fffdf6" stroke="#d8503f" stroke-width="10"/><path d="M65 16v10M65 104v10M16 65h10M104 65h10" stroke="#22383f" stroke-width="5" stroke-linecap="round"/><path d="M65 65L44 46" stroke="#22383f" stroke-width="8" stroke-linecap="round"/><path d="M65 65V30" stroke="#22383f" stroke-width="6" stroke-linecap="round"/><path class="second" d="M65 74V26" stroke="#d8503f" stroke-width="3" stroke-linecap="round"/><circle cx="65" cy="65" r="6" fill="#d8503f"/>'), life);
        // The recipe on the wall is the clue to the order.
        piece(add, 21, 27, -46, 62, '<rect width="210" height="270" rx="14" fill="#3f8f86"/><rect x="13" y="13" width="184" height="244" rx="6" fill="#fffdf6"/>'
          + ['<path d="M62 28q30-14 66-4l-4 12q-40 8-62-8z" fill="#f08a34"/><path d="M84 2v9M100-3v9M116 2v9" stroke="#6bbbe0" stroke-width="6" stroke-linecap="round"/>', '<path d="M58 12h54v14H78q-16-2-20-14z" fill="#aebac6"/><rect x="108" y="11" width="34" height="10" rx="5" fill="#a5653f"/>', '<path d="M68 8h64v20q0 12-12 12H80q-12 0-12-12z" fill="#3f8f9f"/><path d="M60 14h80" stroke="#2c6c7b" stroke-width="6" stroke-linecap="round"/>', '<path d="M64 14h72q-2 26-24 26H88q-22 0-24-26z" fill="#ef7f8d"/><path d="M70 13q30-14 60 0z" fill="#f2a540"/>'].map(function (picture, i) { return '<g transform="translate(24 ' + (26 + i * 56) + ')"><circle cx="16" cy="20" r="14" fill="#11303a"/><text x="16" y="27" font-size="20" font-weight="700" font-family="sans-serif" fill="#fff" text-anchor="middle">' + (i + 1) + '</text>' + picture + '</g>'; }).join(''));
        piece(add, 40, 20, -94, 56, '<rect y="170" width="400" height="20" rx="6" fill="#a5653f"/><rect x="30" y="70" width="80" height="100" rx="14" fill="#ffd24a"/><rect x="30" y="58" width="80" height="22" rx="8" fill="#8f5c46"/><rect x="140" y="90" width="70" height="80" rx="14" fill="#ef9a7a"/><rect x="140" y="78" width="70" height="20" rx="8" fill="#8f5c46"/><path d="M260 170v-60h90v60z" fill="#3f7fc4"/><path d="M280 110q-20-60 20-70 0-30 20 0 40 10 10 70z" fill="#4fa53c"/>');
        piece(add, 52, 70, 100, 14, '<rect width="520" height="700" rx="26" fill="#a9cfd6"/><path d="M0 250h520" stroke="#7fb0b9" stroke-width="12"/><rect x="40" y="120" width="18" height="90" rx="9" fill="#5d8f99"/><rect x="40" y="300" width="18" height="150" rx="9" fill="#5d8f99"/>');
        piece(front, 300, 20, 0, -5, '<path d="M0 0h3000v30H0z" fill="#f3f0e6"/><path d="M0 28h3000v12H0z" fill="#cfc8b8"/><path d="M0 40h3000v160H0z" fill="#4c9a94"/><path d="' + [900, 1140, 1380, 1620, 1860].map(function (x) { return 'M' + (x + 14) + ' 58h212v112h-212z'; }).join('') + '" fill="#3f857f"/><path d="M1000 74h40M1240 74h40M1480 74h40M1720 74h40M1960 74h40" stroke="#ffd24a" stroke-width="9" stroke-linecap="round"/><rect x="1830" y="8" width="240" height="16" rx="8" fill="#2f3a42"/><path d="M1862 16h176" stroke="#ff8a4a" stroke-width="5" stroke-linecap="round"/>', 'is-front');
      },
    },
  };
  window.TenseTales.stage.sets = SETS;
})();
