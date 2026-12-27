// Things the cast can hold, drawn in code. A prop can have several views (a
// book is flat, shut or open); changing `view` turns it over like a card.
// x and y are the bottom middle of the prop, in stage units.
(function () {
  function svg(w, h, inner) { return { w: w, h: h, html: '<svg viewBox="0 0 ' + w * 10 + ' ' + h * 10 + '" aria-hidden="true">' + inner + '</svg>' }; }
  function flatBook(main, dark) {
    return { w: 17.5, h: 4.6, html: '<svg viewBox="0 0 88 23" aria-hidden="true"><rect x="6" y="4" width="80" height="15" fill="#fff6e2"/><path d="M8 8h76M8 11.500h76M8 15h76" stroke="#dccdae" stroke-width="1.200"/><path d="M10 0h76v4.500H12a7 7 0 0 0 0 14h74V23H10A10 10 0 0 1 0 13v-3A10 10 0 0 1 10 0z" fill="' + main + '"/><path d="M10 0C4 0 0 5 0 11.500S4 23 10 23h4V18.500h-2a7 7 0 0 1 0-14h2V0z" fill="' + dark + '"/></svg>' };
  }
  function star(x, y, r) { var p = ''; for (var i = 0; i < 10; i += 1) { var a = i * Math.PI / 5 - Math.PI / 2; var d = i % 2 ? r * 0.45 : r; p += (i ? 'L' : 'M') + (x + Math.cos(a) * d).toFixed(1) + ' ' + (y + Math.sin(a) * d).toFixed(1); } return '<path d="' + p + 'z" fill="#ffd75e"/>'; }
  // Fingers that curl round an edge from behind, so a book that hides the hands
  // still looks held. Halfway up, so they also fit a book that is upside down.
  function fingers(x, y, dir) {
    var out = '';
    for (var i = 0; i < 4; i += 1) out += '<rect x="' + (dir > 0 ? x - 9 : x - 17 + (i === 3 ? 4 : 0)) + '" y="' + (y + i * 12) + '" width="' + (i === 3 ? 22 : 26) + '" height="12.500" rx="6.200" fill="#ffd7b1" stroke="#d9a883" stroke-width="1.800"/>';
    return out;
  }
  function storyBook(main, dark) {
    return {
      flat: flatBook(main, dark),
      cover: svg(12, 14.5, '<path d="M8 6h106v132H8z" fill="#fff6e2"/><rect width="112" height="145" rx="7" fill="' + main + '"/><path d="M7 0h11v145H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7z" fill="' + dark + '"/><rect x="32" y="16" width="66" height="7" rx="3.500" fill="#fff6e2"/>' + star(65, 78, 30) + fingers(0, 62, 1) + fingers(112, 62, -1)),
      open: svg(25, 13.5, '<path d="M125 20C95 0 45 0 12 10v110h226V10C205 0 155 0 125 20z" fill="#fff6e2"/><path d="M125 20C95 2 45 2 12 12M125 20C155 2 205 2 238 12" stroke="#dccdae" stroke-width="3" fill="none"/><path d="M0 20C45 8 92 14 118 30v105H8a8 8 0 0 1-8-8zM250 20C205 8 158 14 132 30v105h110a8 8 0 0 0 8-8z" fill="' + main + '"/><path d="M116 28q9 6 18 0v107h-18z" fill="' + dark + '"/>' + star(190, 82, 27) + '<rect x="32" y="66" width="54" height="8" rx="4" fill="#fff6e2"/><rect x="32" y="84" width="38" height="8" rx="4" fill="#fff6e2"/>' + fingers(0, 50, 1) + fingers(250, 50, -1)),
    };
  }
  function phone(screen) { return svg(7, 12.5, '<rect width="70" height="125" rx="13" fill="#27313d"/>' + screen); }
  function folder(paper) { return svg(27, 8, '<path d="M30 6h96l9 6 9-6h96l30 62q1 9-8 9H8q-9 0-8-9z" fill="#e8a33d"/><path d="M135 12V77" stroke="#c07f22" stroke-width="5"/><path d="M150 14h80l22 52H151z" fill="#fffdf6"/><path d="M40 14h80l-1 52H18z" fill="#fffdf6"/>' + paper); }
  var LINES = ['M157 26h70', 'M157 37h76', 'M158 48h62'];
  var ink = function (n) { return '<path d="' + LINES.slice(0, n).join('') + '" stroke="#3b5f8a" stroke-width="4.500" stroke-linecap="round" stroke-dasharray="14 7"/>'; };

  // hang: where the prop's bottom sits compared with the wrist that grips it.
  var PROPS = {
    bookRed: { views: { flat: flatBook('#d8503f', '#a93527') }, hang: -3.4 },
    bookYellow: { views: { flat: flatBook('#f2b632', '#c58a12') }, hang: -3.4 },
    bookBlue: { views: { flat: flatBook('#3f7fc4', '#2a5f9a') }, hang: -3.4 },
    storyBook: { views: storyBook('#8a5cc0', '#64409a'), fingers: { cover: 1, open: 1 }, hang: -5 },
    studyBook: { views: storyBook('#3f7fc4', '#2a5f9a'), fingers: { cover: 1, open: 1 }, hang: -5 },
    leaf: { hold: 'point', views: { one: svg(6, 4, '<path d="M2 30C8 6 34 0 58 6 50 30 28 42 10 34z" fill="#58b84a"/><path d="M4 32C20 24 36 16 56 7" stroke="#3b8f35" stroke-width="3" fill="none"/>') }, hang: 0 },
    phone: {
      hang: 0.5,
      views: {
        back: phone('<rect x="9" y="9" width="24" height="30" rx="8" fill="#3d4b5b"/><circle cx="21" cy="18" r="5" fill="#8fd0f0"/><circle cx="21" cy="31" r="4" fill="#8fd0f0"/>'),
        off: phone('<rect x="6" y="9" width="58" height="107" rx="7" fill="#46566a"/>'),
        on: phone('<rect x="6" y="9" width="58" height="107" rx="7" fill="#8fe0ff"/><circle cx="35" cy="48" r="17" fill="#fff"/><path d="M29 38l16 10-16 10z" fill="#2f74b5"/><rect x="15" y="78" width="40" height="7" rx="3.500" fill="#fff"/><rect x="15" y="92" width="27" height="7" rx="3.500" fill="#fff"/>'),
        photo: phone('<rect x="6" y="9" width="58" height="107" rx="7" fill="#ffe27a"/><circle cx="25" cy="58" r="11" fill="#ffd7b1"/><path d="M13 56q0-14 12-14t12 14q-12-8-24 0z" fill="#bf7958"/><circle cx="47" cy="58" r="11" fill="#ffd7b1"/><path d="M35 54q2-12 12-12t13 10q-13-5-25 2z" fill="#a45f42"/><path d="M12 92q13-24 26 0zM34 92q13-24 26 0z" fill="#3cbd7a"/>'),
      },
    },
    backpack: { hang: -17, views: { one: svg(18, 20, '<path d="M66 22Q66 4 90 4t24 18" stroke="#8c3a2c" stroke-width="9" fill="none"/><rect x="10" y="16" width="160" height="180" rx="44" fill="#d8503f"/><path d="M10 88V60q0-44 44-44h72q44 0 44 44v28q-80 26-160 0z" fill="#e8705c"/><rect x="34" y="108" width="112" height="70" rx="18" fill="#a93527"/><path d="M46 126h88" stroke="#f3b9ab" stroke-width="6" stroke-linecap="round"/><rect x="82" y="78" width="16" height="26" rx="6" fill="#ffd75e"/>') } },
    keys: { hold: 'point', hang: -8.5, views: { one: svg(7, 9, '<circle cx="35" cy="17" r="13" stroke="#c9ced6" stroke-width="6" fill="none"/><g transform="rotate(16 35 30)"><circle cx="35" cy="42" r="12" fill="#ffd24a"/><circle cx="35" cy="39" r="4" fill="#a5760f"/><path d="M31 52h8v34h-8zM39 66h9v7h-9zM39 77h7v7h-7z" fill="#ffd24a"/></g><g transform="rotate(-24 35 30)"><circle cx="35" cy="42" r="11" fill="#e2a92a"/><path d="M31 52h8v28h-8zM22 66h9v7h-9z" fill="#e2a92a"/></g>') } },
    laptop: {
      hang: 0,
      views: {
        shut: svg(25, 3, '<rect y="4" width="250" height="12" rx="6" fill="#aebac6"/><rect x="4" y="15" width="242" height="13" rx="6" fill="#7e8d9c"/>'),
        open: svg(25, 17.5, '<rect x="14" width="222" height="152" rx="12" fill="#aebac6"/><rect x="22" y="8" width="206" height="136" rx="7" fill="#c6d0d9"/><circle cx="125" cy="76" r="17" fill="#fff"/><rect y="152" width="250" height="22" rx="8" fill="#7e8d9c"/>'),
      },
    },
    pencil: { hold: 'point', hang: -9.5, views: { one: svg(2.6, 13, '<path d="M3 14h20v86L13 128 3 100z" fill="#ffc83d"/><path d="M10 14h6v86h-6z" fill="#e6a51f"/><path d="M3 100h20L13 128z" fill="#ffe3bd"/><path d="M9.500 118h7L13 128z" fill="#2c2c34"/><rect x="3" width="20" height="10" rx="4" fill="#ef7f8d"/><rect x="3" y="9" width="20" height="7" fill="#b9c2ca"/>') } },
    folder: { hang: 0, views: { blank: folder(''), some: folder(ink(1)), more: folder(ink(2)), full: folder(ink(3)), shut: svg(27, 6, '<path d="M14 0h84l12 9h144q9 0 10 9l6 32q1 9-8 9H8q-9 0-8-9L6 8q1-8 8-8z" fill="#c07f22"/><path d="M8 16h254l8 34q1 9-8 9H8q-9 0-8-9z" fill="#e8a33d"/><rect x="92" y="26" width="86" height="18" rx="5" fill="#fff6e2"/>') } },
  };

  function create(kind, id, el, layer) {
    var def = PROPS[kind];
    var names = Object.keys(def.views);
    var b = {
      id: id, kind: kind, hang: def.hang, hold: def.hold || 'fist', view: names[0], shownView: names[0], turn: 1, x: 0, y: 0, rot: 0, tilt: 0, flip: 1, hidden: false, behind: false,
      holder: null, slot: 0, lag: 0, grip: null, side: 'r', worn: null, flying: false,
      shadow: el('ts-shadow ts-shadow-prop', layer), el: el('ts-prop', layer, names.map(function (n) { return '<i data-view="' + n + '" style="width:' + def.views[n].w + 'cqh">' + def.views[n].html + '</i>'; }).join('')),
    };
    var faces = {}; Array.prototype.slice.call(b.el.children).forEach(function (n) { faces[n.dataset.view] = n; });
    b.size = function () { return def.views[b.shownView]; };
    b.draw = function (dt, frozen, reduced) {
      if (b.view !== b.shownView || b.turn < 1) {
        if (frozen || reduced || dt === 0) { b.shownView = b.view; b.turn = 1; } else {
          if (b.view !== b.shownView && b.turn >= 1) b.turn = -1;
          b.turn = Math.min(1, b.turn + dt / 85);
          if (b.turn >= 0) b.shownView = b.view;
        }
      }
      names.forEach(function (n) { faces[n].style.display = n === b.shownView ? '' : 'none'; });
      b.el.style.opacity = b.hidden ? 0 : 1;
      b.el.style.zIndex = b.behind ? 0 : 3;
      b.el.style.transform = 'translate(calc(-50% + ' + b.x.toFixed(2) + 'cqh), ' + (-b.y).toFixed(2) + 'cqh) rotate(' + b.rot.toFixed(1) + 'deg) scaleX(' + (b.flip * Math.max(0.06, Math.abs(b.turn))).toFixed(3) + ')';
      b.shadow.style.opacity = b.hidden || b.holder || b.worn || b.shelf ? 0 : 1;
      b.shadow.style.transform = 'translate(calc(-50% + ' + b.x.toFixed(2) + 'cqh), 50%) scale(' + (Math.max(0.3, 1 - b.y / 40) * Math.min(1, b.size().w / 17)).toFixed(2) + ')';
    };
    // Some views draw the fingers that hold them.
    b.hasFingers = function () { return Boolean(def.fingers && def.fingers[b.shownView]); };
    b.free = function () { b.holder = null; b.grip = null; b.worn = null; b.flying = false; b.lag = 0; return b; };
    b.put = function (values) { b.free(); Object.assign(b, { y: 0, rot: 0, tilt: 0, flip: 1, hidden: false, behind: false, shelf: false }, values); b.shownView = b.view; b.turn = 1; return b; };
    b.save = function () { return { x: b.x, y: b.y, rot: b.rot, tilt: b.tilt, flip: b.flip, view: b.shownView, hidden: b.hidden, behind: b.behind, shelf: b.shelf, holder: b.holder, grip: b.grip, side: b.side, worn: b.worn, slot: b.slot, flying: false }; };
    return b;
  }

  window.TenseTales.stage.props = { create: create, PROPS: PROPS };
})();
