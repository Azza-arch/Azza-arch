// Ported from zip src/systems/ui.js (canvas helpers). Global const -> export; R imported.
import { R } from '../config.js';
// DENAI — menu/results UI helpers (Duolingo-style rounded card + chunky buttons, code-drawn) plus text.
export const UI = {
  T: 64,
  text(s, x, y, str, size, color, o = {}) {
    return s.add.text(x, y, str, Object.assign({ fontFamily: 'system-ui,-apple-system,sans-serif', fontSize: size + 'px', fontStyle: 'bold', color, stroke: '#14220f', strokeThickness: Math.max(3, size / 6) }, o.style || {})).setOrigin(o.ox ?? 0.5, o.oy ?? 0.5).setResolution(2);
  },
  // Duolingo-style: chunky rounded shapes, flat colours, a solid darker lip under every card and button. Drawn in code (not Kenney art).
  panel(s, cx, cy, cols, rows, depth = 10) {   // warm cream card with a brown outline and lip, matching the logo and the round buttons; container centred on (cx, cy)
    const c = s.add.container(cx, cy).setDepth(depth), w = cols * UI.T, h = rows * UI.T, g = s.add.graphics();
    g.fillStyle(0x4a230a, 1).fillRoundedRect(-w / 2 - 4, -h / 2 + 6, w + 8, h + 8, 30);      // outline + lip
    g.fillStyle(0xb8723a, 1).fillRoundedRect(-w / 2, -h / 2 + 10, w, h, 26);
    g.fillStyle(0xfff4dc, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 26);
    g.lineStyle(3, 0xe8cf9f, 1).strokeRoundedRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, 25);
    c.add(g); return c;
  },
  INK: { '#ffe9a6': '#e0590a', '#ffe27a': '#e0590a', '#ffd24a': '#e0590a', '#ffffff': '#7a3e17', '#d8f5c8': '#8a4a1c', '#a99886': '#b89a78', '#bdaa98': '#b89a78', '#e7d8c8': '#9a6a3a' },
  ink(c) {   // recolour the light-on-dark text of a card for the white card: flat dark/orange text, no outline (skips objects named 'keep')
    c.list.forEach(o => { if (o.type === 'Text' && o.name !== 'keep') { const k = UI.INK[o.style.color]; if (k) o.setColor(k); o.setStroke('#000000', 0).setShadow(0, 0, '#000', 0); } });
    return c;
  },
  smoothClouds(s) {   // The Kenney cloud art is only 3 flat colours: blue sky, a pale back-cloud bank, white puffs. The bank's straight top and bottom edges read as thin horizontal lines, so the sky + bank pixels are rebuilt as ONE smooth gradient (blue -> white); the white puffs keep their own shape.
    if (s.textures.exists('bg_clouds_smooth')) return 'bg_clouds_smooth';
    const src = s.textures.get('background_clouds').getSourceImage(), w = src.width, h = src.height, t = s.textures.createCanvas('bg_clouds_smooth', w, h), cx = t.getContext();
    cx.drawImage(src, 0, 0); const d = cx.getImageData(0, 0, w, h), a = d.data, top = [195, 227, 255], low = [251, 253, 255], end = Math.round(h * 0.74);
    for (let y = 0; y < h; y++) {
      const k = Math.min(1, y / end), gr = top.map((v, i) => Math.round(v + (low[i] - v) * k));
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4, r = a[o], g = a[o + 1], b = a[o + 2]; if (b !== 255 || r === 255) continue;   // only the blue-ish sky/bank/anti-alias pixels; white stays white
        const bank = r >= 211 && r <= 223 && g >= 234 && g <= 240, f = bank || r <= 196 ? 0 : Math.min(1, (r - 195) / 60);   // 0 = sky/bank, 1 = white puff (edge pixels blend)
        a[o] = Math.round(gr[0] + (255 - gr[0]) * f); a[o + 1] = Math.round(gr[1] + (255 - gr[1]) * f); a[o + 2] = 255;
      }
    }
    cx.putImageData(d, 0, 0); t.refresh(); return 'bg_clouds_smooth';
  },
  recolorBand(s, key, dark) {   // a pale Kenney band (white + two pale blues) in another world's colour: the blue's depth maps onto `dark`, white stays white
    const name = `${key}_${dark.toString(16)}`; if (s.textures.exists(name)) return name;
    const src = s.textures.get(key).getSourceImage(), w = src.width, h = src.height, t = s.textures.createCanvas(name, w, h), cx = t.getContext();
    cx.drawImage(src, 0, 0); const d = cx.getImageData(0, 0, w, h), a = d.data, to = [dark >> 16 & 255, dark >> 8 & 255, dark & 255];
    for (let o = 0; o < a.length; o += 4) { const k = Math.max(0, Math.min(1, (255 - a[o]) / 60)); for (let i = 0; i < 3; i++) a[o + i] = Math.round(255 - (255 - to[i]) * k); }
    cx.putImageData(d, 0, 0); t.refresh(); return name;
  },
  skyWash(s, alpha, depth, sf = 1) {   // soft blue -> green -> orange wash laid over the Kenney backgrounds; menu and level share it so they match
    if (!s.textures.exists('menu_grad')) {
      const gc = s.textures.createCanvas('menu_grad', 2, 3000), gx = gc.getContext(), gr = gx.createLinearGradient(0, 0, 0, 3000), at = y => Math.min(1, Math.max(0, (y + 1230) / 3000));
      [[-400, '#2fb4ff'], [0, '#3dbcff'], [200, '#5fe0c0'], [330, '#9be84a'], [420, '#ffd23a'], [540, '#ff8a00']].forEach(([y, c]) => gr.addColorStop(at(y), c));
      gx.fillStyle = gr; gx.fillRect(0, 0, 2, 3000); gc.refresh();
    }
    return s.add.image(-3000, -1230, 'menu_grad').setOrigin(0).setDisplaySize(7000, 3000).setAlpha(alpha).setDepth(depth).setScrollFactor(sf);
  },
  imgButton(s, cx, cy, key, w, cb) {   // a picture button (supplied UI art): grows on hover, squashes when pressed
    const im = s.add.image(cx, cy, key).setDepth(10), base = w / im.width; im.mul = 1; im.k = 1; im.enabled = true;
    im.apply = () => im.setScale(base * im.mul * im.k); im.apply(); im.setInteractive({ useHandCursor: true });
    im.on('pointerover', () => { if (im.enabled) { im.mul = 1.07; im.apply(); } });
    im.on('pointerout', () => { im.mul = 1; im.apply(); });
    im.on('pointerdown', () => { if (im.enabled) { im.mul = 0.9; im.apply(); s.time.delayedCall(120, () => { im.mul = 1; im.apply(); }); s.sfx && s.sfx('magic', 0.5); cb(); } });
    return im;
  },
  ROUND: { red: [0xf2560f, 0xa63208, 0xff7a33], blue: [0x1f9df0, 0x1166b0, 0x5cc0ff], orange: [0xffa81f, 0xb8700a, 0xffc050] },
  roundButton(s, cx, cy, r, tone, icon, cb) {   // glossy round icon button (play / help / records), presses down into its lip
    const col = UI.ROUND[tone], c = s.add.container(cx, cy).setSize(r * 2, r * 2).setDepth(10), g = s.add.graphics(), ic = s.add.container(0, 0);
    const draw = (hot, down) => {
      g.clear(); const d = down ? 5 : 0;
      g.fillStyle(0x4a230a, 1).fillCircle(0, 8, r + 7); g.fillStyle(0x4a230a, 1).fillCircle(0, d, r + 7).fillStyle(0xfff4dc, 1).fillCircle(0, d, r + 4).fillStyle(col[0], 1).fillCircle(0, d, r);
      g.fillStyle(hot ? col[2] : 0xffffff, hot ? 1 : 0.18).fillCircle(0, d, r - 9);
      g.fillStyle(col[0], 1).fillCircle(0, d, r - 12); g.fillStyle(col[1], 0.35).fillEllipse(0, d + r * 0.45, r * 1.5, r * 0.8); g.fillStyle(0xffffff, 0.4).fillEllipse(0, d - r * 0.5, r * 1.05, r * 0.4); ic.y = d;
    };
    draw(false, false); c.add([g, ic]);
    if (icon === 'play') { const t = s.add.graphics(); t.fillStyle(0xffffff, 1).fillTriangle(-r * 0.28, -r * 0.4, -r * 0.28, r * 0.4, r * 0.46, 0); t.fillStyle(0x000000, 0); ic.add(t); }
    else if (icon === 'trophy') { const t = s.add.graphics(); t.fillStyle(0xfff4dc, 1).fillRoundedRect(-r * 0.36, -r * 0.42, r * 0.72, r * 0.5, 6).fillRect(-r * 0.07, r * 0.06, r * 0.14, r * 0.22).fillRoundedRect(-r * 0.3, r * 0.26, r * 0.6, r * 0.14, 3); t.lineStyle(3, 0xfff4dc, 1).strokeCircle(-r * 0.4, -r * 0.22, r * 0.17).strokeCircle(r * 0.4, -r * 0.22, r * 0.17); ic.add(t); }
    else if (icon === 'gear') { const t = s.add.graphics(); t.fillStyle(0xfff4dc, 1).fillCircle(0, 0, r * 0.4); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; t.fillCircle(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.13); } t.fillStyle(col[0], 1).fillCircle(0, 0, r * 0.18); ic.add(t); }
    else if (icon === 'star') ic.add(s.add.image(0, 1, 'tiles', 'star').setScale(R * 0.62));
    else ic.add(UI.text(s, 0, 1, '?', r * 1.0, '#ffffff', { style: { stroke: '#1480b8', strokeThickness: 5 } }));
    c.setInteractive(new Phaser.Geom.Circle(r, r, r), Phaser.Geom.Circle.Contains);
    c.on('pointerover', () => { if (c.enabled) draw(true, false); });
    c.on('pointerout', () => draw(false, false));
    c.on('pointerdown', () => { if (c.enabled) { draw(true, true); s.time.delayedCall(120, () => draw(false, false)); s.sfx && s.sfx('magic', 0.5); cb(); } });
    c.enabled = true; return c;
  },
  TONES: { green: [0x58cc02, 0x58a700, 0x7be52a], blue: [0x1cb0f6, 0x1899d6, 0x4cc4ff] },
  ledgeButton(s, cx, top, cols, label, cb, o = {}) {   // chunky 3D button; presses down into its lip
    const T = UI.T, w = cols * T, h = 52, lip = 6, tone = UI.TONES[o.tone || 'green'], c = s.add.container(cx, top + T / 2).setSize(w, T).setDepth(o.depth || 10), g = s.add.graphics();
    const draw = (hot, down) => {
      g.clear(); const d = down ? lip - 1 : 0, y0 = -h / 2 - 2;
      g.fillStyle(tone[1], 1).fillRoundedRect(-w / 2, y0 + lip, w, h, 18);
      g.fillStyle(hot ? tone[2] : tone[0], 1).fillRoundedRect(-w / 2, y0 + d, w, h, 18);
      g.fillStyle(0xffffff, 0.22).fillRoundedRect(-w / 2 + 12, y0 + d + 5, w - 24, 7, 4);
    };
    draw(false, false); c.add(g);
    const t = UI.text(s, 0, -2, label, o.size || 22, '#ffffff', { style: { strokeThickness: 0 } }); c.add(t);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, T), Phaser.Geom.Rectangle.Contains);
    const rest = () => { draw(false, false); t.y = -2; };
    c.on('pointerover', () => { if (c.enabled) draw(true, false); });
    c.on('pointerout', rest);
    c.on('pointerdown', () => { if (c.enabled) { draw(true, true); t.y = 3; s.time.delayedCall(120, rest); s.sfx && s.sfx('magic', 0.5); cb(); } });
    c.enabled = true; c.label = t; return c;
  },
};
