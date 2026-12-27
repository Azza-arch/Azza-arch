// The places. Each set gets `add(className, html, x)` to put scenery behind the
// cast and `front(...)` to put it in front. Sky, sun, clouds and light are
// shared by every set, because they belong to the dial.
(function () {
  function hills(add) { add('ts-hills', '<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34C50 8 92 8 142 30c46-26 100-30 150-4 38-18 72-16 108 2v32z" fill="#a9dcae"/><path d="M0 60V48c60-20 120-18 176-2 70-20 150-20 224-6v20z" fill="#8ccf93"/></svg>'); }
  function pines(add, list) { list.forEach(function (p) { add('ts-pine', '').style.transform = 'translate(calc(-50% + ' + p[0] + 'cqh), 0) scale(' + p[1] + ')'; }); }
  function piece(add, w, h, x, bottom, inner, extra) {
    var node = add('ts-piece ' + (extra || ''), '<svg viewBox="0 0 ' + w * 10 + ' ' + h * 10 + '" aria-hidden="true">' + inner + '</svg>');
    node.style.width = w + 'cqh'; node.style.bottom = bottom + 'cqh'; node.style.marginLeft = (x - w / 2) + 'cqh';
    return node;
  }
  function house(wall, roof, door) {
    return '<path d="M20 170h260v230H20z" fill="' + wall + '"/><path d="M0 180L150 40l150 140z" fill="' + roof + '"/><rect x="120" y="280" width="60" height="120" rx="6" fill="' + door + '"/><rect x="45" y="220" width="50" height="50" rx="5" fill="#d9f1fb" stroke="#fff" stroke-width="7"/><rect x="205" y="220" width="50" height="50" rx="5" fill="#d9f1fb" stroke="#fff" stroke-width="7"/>';
  }

  var SETS = {
    forest: {
      label: 'Aina and Amir in the park',
      build: function (add) {
        hills(add); pines(add, [[-66, 0.9], [-52, 1.12], [-41, 0.8], [18, 0.72], [66, 1.05], [80, 0.85]]);
        add('ts-ground', ''); add('ts-tree', ''); add('ts-bush', ''); add('ts-fern', '');
        add('ts-stone', '<svg viewBox="0 0 60 34" aria-hidden="true"><path d="M3 34C0 20 10 5 27 3c18-3 31 12 30 31z" fill="#93a3a8"/><path d="M12 20C14 11 21 7 30 7" stroke="#c4cfd2" stroke-width="4" stroke-linecap="round" fill="none"/></svg>');
      },
    },
    park: {
      label: 'Amir near a big tree in the park',
      build: function (add) {
        hills(add); pines(add, [[-88, 1], [-70, 0.8], [-30, 0.66], [-20, 0.85], [74, 1.1], [90, 0.8]]);
        add('ts-ground', '');
        piece(add, 200, 9, 0, 9, '<path d="M0 60C300 20 600 20 900 45s700 30 1100-10v55H0z" fill="#e6cf9a"/><path d="M0 60C300 20 600 20 900 45s700 30 1100-10" stroke="#d3b87d" stroke-width="5" fill="none"/>');
        add('ts-tree ts-tree-big', ''); add('ts-bush', ''); add('ts-fern', '');
      },
    },
    street: {
      label: 'Amir and Aina on their street',
      build: function (add) {
        hills(add);
        piece(add, 46, 61, -45, 20, '<g transform="scale(1.530)">' + house('#ffe3b0', '#d8694c', '#8a5cc0') + '</g>');
        piece(add, 40, 53, 4, 20, '<g transform="scale(1.330)">' + house('#cfe6c9', '#4d8f86', '#c4643f') + '</g>');
        piece(add, 46, 61, 54, 20, '<g transform="scale(1.530)">' + house('#f6c9c0', '#6a6fa8', '#3f7fc4') + '</g>');
        piece(add, 40, 53, -100, 20, '<g transform="scale(1.330)">' + house('#cfe6c9', '#6a6fa8', '#c4643f') + '</g>');
        piece(add, 40, 53, 102, 20, '<g transform="scale(1.330)">' + house('#ffe3b0', '#4d8f86', '#8a5cc0') + '</g>');
        add('ts-ground', '');
        piece(add, 300, 13, 0, 3, '<path d="M0 0h3000v130H0z" fill="#d9d3c6"/><path d="M0 0h3000v12H0z" fill="#f0ebdf"/><path d="' + Array.from({ length: 20 }, function (x, i) { return 'M' + (i * 150 + 40) + ' 12l-30 118'; }).join('') + '" stroke="#c4bcab" stroke-width="5"/>');
      },
    },
    home: {
      label: 'Amir outside his front door',
      build: function (add) {
        hills(add); pines(add, [[62, 1], [78, 1.2], [96, 0.9]]);
        add('ts-ground', '');
        piece(add, 150, 7, 45, 9, '<path d="M0 10h1500l-60 60H40z" fill="#e6d8bd"/><path d="M0 10h1500" stroke="#cbb994" stroke-width="7"/>');
        piece(add, 150, 72, -65, 17, '<path d="M0 90h1430v630H0z" fill="#ffe3b0"/><path d="M0 590h1430v130H0z" fill="#e9c58b"/><path d="M0 0h1450l50 90H0z" fill="#d8694c"/><path d="M0 90h1500v18H0z" fill="#b54f36"/>'
          + '<rect x="830" y="270" width="260" height="450" rx="12" fill="#fff6e2"/><rect x="855" y="295" width="210" height="425" rx="6" fill="#3f8f86"/><rect x="885" y="330" width="150" height="130" rx="8" fill="#5bb0a5"/><rect x="885" y="500" width="150" height="180" rx="8" fill="#347a72"/><circle cx="1040" cy="520" r="13" fill="#ffd24a"/>'
          + '<rect x="420" y="300" width="290" height="220" rx="12" fill="#fff6e2"/><rect x="442" y="322" width="246" height="176" fill="#bfe6f7"/><path d="M565 322v176M442 410h246" stroke="#fff6e2" stroke-width="14"/><path d="M430 520h270v34H430z" fill="#c4643f"/><circle cx="480" cy="512" r="24" fill="#ef7f8d"/><circle cx="560" cy="508" r="26" fill="#ffd24a"/><circle cx="640" cy="512" r="24" fill="#ef7f8d"/>'
          + '<rect x="1160" y="455" width="190" height="26" rx="8" fill="#a5653f"/><path d="M1255 481v16q0 14 14 14" stroke="#7e8d9c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M1200 481v16q0 14 14 14M1310 481v16q0 14 14 14" stroke="#7e8d9c" stroke-width="9" fill="none" stroke-linecap="round"/>');
      },
    },
    study: {
      label: 'Aina at her desk',
      build: function (add, front) {
        // The wall has a real hole for the window, so the dial's sky shows through.
        piece(add, 300, 100, 0, 0, '<path fill-rule="evenodd" d="M0 0h3000v1000H0zM1610 90h330v330h-330z" fill="#f3dcc0"/><path d="M0 760h3000v240H0z" fill="#b98457"/><path d="M0 745h3000v24H0z" fill="#fff6e2"/><path d="' + Array.from({ length: 30 }, function (x, i) { return 'M' + (i * 100 + 50) + ' 0v745'; }).join('') + '" stroke="#ecd0ae" stroke-width="7"/>'
          + '<path d="M1610 90h330v330h-330z" fill="none" stroke="#fff6e2" stroke-width="22"/><path d="M1775 90v330M1610 255h330" stroke="#fff6e2" stroke-width="12"/><rect x="1585" y="425" width="380" height="26" rx="8" fill="#e9c58b"/><path fill="#f3dcc0" d="M1601 80h-18v360h18zM1950 80h18v360h-18z"/><path d="M1575 70h85q-6 150-60 300h-25zM1975 70h-85q6 150 60 300h25z" fill="#ef9a7a"/><rect x="1550" y="60" width="450" height="16" rx="8" fill="#a5653f"/>');
        // The list on the wall is the clue to the order.
        piece(add, 21, 27, -42, 46, '<rect width="210" height="270" rx="14" fill="#a5653f"/><rect x="13" y="13" width="184" height="244" rx="6" fill="#fffdf6"/><circle cx="105" cy="16" r="9" fill="#d8503f"/>'
          + ['<rect x="72" y="0" width="56" height="32" rx="4" fill="#7e8d9c"/><rect x="60" y="33" width="80" height="8" rx="4" fill="#4f5d6b"/>', '<path d="M100 6q-20-10-42 0v34q22-10 42 0 20-10 42 0V6q-22-10-42 0z" fill="#3f7fc4"/><path d="M100 6v34" stroke="#fff" stroke-width="4"/>', '<path d="M62 34l10-14L122 0l10 10-56 30z" fill="#ffc83d"/><path d="M62 34l10-14 4 20-16 4z" fill="#8a5b36"/>', '<path d="M60 4h30l8 8h44v30H60z" fill="#e8a33d"/>'].map(function (icon, i) { return '<g transform="translate(20 ' + (36 + i * 54) + ')"><circle cx="18" cy="20" r="14" fill="#2f74b5"/><text x="18" y="27" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="800" font-size="20" fill="#fff">' + (i + 1) + '</text>' + icon + '</g>'; }).join(''));
        piece(add, 36, 24, -88, 48, '<rect y="200" width="360" height="22" rx="6" fill="#a5653f"/><path d="M30 60h34v140H30zM150 80h30v120h-30z" fill="#d8503f"/><path d="M68 40h28v160H68z" fill="#3f7fc4"/><path d="M100 70h44v130h-44z" fill="#ffd24a"/><path d="M230 200q-8-70 30-90 40 20 30 90z" fill="#c4643f"/><path d="M260 112q-40-60-10-96 34 30 10 96 10-60 60-70-4 60-60 70z" fill="#58b84a"/>');
        piece(add, 24, 52, 0, 9, '<rect x="20" y="0" width="200" height="300" rx="40" fill="#8a5cc0"/><rect x="45" y="25" width="150" height="240" rx="28" fill="#a57ad6"/>');
        piece(front, 94, 20, 0, -5, '<path d="M14 0h912q14 0 14 14v18H0V14Q0 0 14 0z" fill="#d9a066"/><path d="M0 28h940v14H0z" fill="#b57b45"/><path d="M30 42h880v158H30z" fill="#c98d55"/><path d="M60 66h230v110H60zM650 66h230v110H650z" fill="#b57b45"/><circle cx="175" cy="120" r="11" fill="#ffd24a"/><circle cx="765" cy="120" r="11" fill="#ffd24a"/>', 'is-front');
      },
    },
  };
  window.TenseTales.stage.sets = SETS;
})();
