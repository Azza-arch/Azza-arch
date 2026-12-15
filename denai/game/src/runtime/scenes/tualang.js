// The tualang tree, Dunia 3's landmark ("Kanopi": the world up in the treetops). A tualang is the giant of the Malaysian
// rainforest: a pale straight trunk on wide buttress roots, its crown far above everything. Front view: the trunk on its roots,
// two bracket fungi up its sides as steps, and a pondok tinjau (a lookout with an attap roof) round the trunk under the crown.
// The fungi and the lookout floor are one-way platforms: fungus, fungus, lookout, each a short jump up.
import { T, INK, LW, P, kit } from './landmark-kit.js';
import { RM } from '../motion.js';

/** The tualang from x to about x + 6 tiles, on ground y = gy; the lookout floor is 3.75 tiles up. */
export function pokokTualang(s, x, gy) {
  const { g, piece, oneWay } = kit(s);
  const cx = x + 3 * T, tw = 1.15 * T, fy = gy - 3.75 * T;   // trunk centre and width, lookout floor
  // the crown: above the lookout the trunk splits into curving boughs, each holding up a chunky rounded clump of leaves (a soft
  // squarish blob, the biggest on top, smaller ones lower down and out on the boughs), with little leaf tips poking out of the
  // edges. Drawn the Kenney way: flat teal green of Kenney's bush, a light band along the top, a darker band underneath, one
  // thick outline.
  const LEAF = [0x2cc987, 0x42dc9b, 0x22a06a], cy = fy - 2.9 * T;
  const gb = g(1.29), bough = (x0, y0, qx, qy, x1, y1, w0, w1) => {   // a tapered bark limb along a curve
    const L = [], R = []; for (let i = 0; i <= 16; i++) { const u = i / 16, v = 1 - u, x = v * v * x0 + 2 * u * v * qx + u * u * x1, y = v * v * y0 + 2 * u * v * qy + u * u * y1;
      const tx = 2 * v * (qx - x0) + 2 * u * (x1 - qx), ty = 2 * v * (qy - y0) + 2 * u * (y1 - qy), l = Math.hypot(tx, ty) || 1, w = w0 + (w1 - w0) * u;
      L.push({ x: x - ty / l * w, y: y + tx / l * w }); R.push({ x: x + ty / l * w, y: y - tx / l * w }); }
    const pts = [...L, ...R.reverse()]; gb.fillStyle(P.bark[0], 1).fillPoints(pts, true); gb.lineStyle(LW, INK, 1).strokePoints(pts, true); };
  const by = fy - 1.5 * T;   // the boughs leave the trunk under the lookout roof
  bough(cx + 4, by, cx + 70, cy + 20, cx - 6, cy - 70, 24, 14);            // the leader, bending right then back
  bough(cx - 6, by - 4, cx - 70, cy + 70, cx - 150, cy + 20, 18, 10);       // left
  bough(cx + 8, by - 8, cx + 110, cy + 70, cx + 160, cy + 10, 18, 10);      // right
  bough(cx - 90, cy + 58, cx - 170, cy + 70, cx - 232, cy + 66, 9, 6);       // a thin limb out left to a small clump
  bough(cx + 120, cy + 50, cx + 190, cy + 76, cx + 222, cy + 70, 8, 6);      // and one out right
  const squircle = (ox, oy, a, b, seed, k = 1) => { const pts = []; for (let i = 0; i < 40; i++) { const t = Math.PI * 2 * i / 40, c = Math.cos(t), sn = Math.sin(t), w = 1 + 0.05 * Math.sin(4 * t + seed) + 0.025 * Math.sin(7 * t + seed * 2);
    pts.push({ x: ox + a * k * w * Math.sign(c) * Math.pow(Math.abs(c), 0.8), y: oy + b * k * w * Math.sign(sn) * Math.pow(Math.abs(sn), 0.8) }); } return pts; };
  const clump = (gc, ox, oy, a, b, seed, tips) => {
    const edge = squircle(ox, oy, a, b, seed);
    gc.fillStyle(LEAF[2], 1).fillPoints(edge, true);
    gc.fillStyle(LEAF[1], 1).fillPoints(squircle(ox, oy - b * 0.1, a - 6, b * 0.86, seed), true);
    gc.fillStyle(LEAF[0], 1).fillPoints(squircle(ox, oy - b * 0.02, a - 8, b * 0.78, seed), true);
    gc.lineStyle(LW, INK, 1).strokePoints(edge, true);
    tips.forEach(t => {   // a small leaf lying across the edge at angle t, tilted, half out of the clump
      const c = Math.cos(t), sn = Math.sin(t), ex = ox + a * 0.97 * Math.sign(c) * Math.pow(Math.abs(c), 0.8), ey = oy + b * 0.97 * Math.sign(sn) * Math.pow(Math.abs(sn), 0.8);
      const r = t + 0.9, ux = Math.cos(r), uy = Math.sin(r), leaf = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; leaf.push({ x: ex + ux * u * 14 - uy * (1 - u * u) * 7, y: ey + uy * u * 14 + ux * (1 - u * u) * 7 }); }
      for (let i = 7; i > 0; i--) { const u = i / 8 * 2 - 1; leaf.push({ x: ex + ux * u * 14 + uy * (1 - u * u) * 7, y: ey + uy * u * 14 - ux * (1 - u * u) * 7 }); }
      gc.fillStyle(LEAF[1], 1).fillPoints(leaf, true); gc.lineStyle(3, INK, 1).strokePoints(leaf, true); gc.lineStyle(2, LEAF[2], 1).lineBetween(ex - ux * 9, ey - uy * 9, ex + ux * 9, ey + uy * 9); });
  };
  clump(g(1.34), cx + 6, cy - 52, 122, 74, 1, [-2.3, -0.6, 3.4]);
  clump(g(1.341), cx - 142, cy + 14, 86, 60, 2, [3.0, -1.9]);
  clump(g(1.342), cx + 154, cy + 2, 82, 58, 3, [-0.3, -1.2]);
  clump(g(1.343), cx - 236, cy + 58, 42, 32, 4, [3.3]);
  clump(g(1.344), cx + 228, cy + 62, 36, 28, 5, [0.2]);
  // trunk and buttress roots as one outline, so the roots grow out of the trunk with no seam: each side runs from the root tip
  // up a hollow curve to the trunk, then straight up (a little narrower at the top) into the crown
  const gt = g(1.3), hw = tw / 2, top = fy - 1.6 * T, side = d => {
    const pts = [], tipX = cx + d * (hw + 1.2 * T), jx = cx + d * hw, jy = gy - 1.5 * T;
    for (let i = 0; i <= 10; i++) { const u = i / 10, v = 1 - u; pts.push({ x: v * v * tipX + 2 * u * v * jx + u * u * jx, y: v * v * gy + 2 * u * v * (gy - 6) + u * u * jy }); }
    pts.push({ x: cx + d * (hw - 6), y: top }); return pts; };
  const outline = [...side(-1), ...side(1).reverse()];
  gt.fillStyle(P.bark[0], 1).fillPoints(outline, true);
  gt.fillStyle(P.bark[1], 1).fillRoundedRect(cx - hw + 10, top, 10, gy - 2 * T - top, 5);     // Kenney's light edge on the left of the trunk
  gt.fillStyle(P.bark[2], 1).fillRoundedRect(cx + hw - 20, top, 10, gy - 2 * T - top, 5);     // and the shade on the right
  gt.lineStyle(3, P.bark[2], 1); [[-10, 0.3, 0.55], [8, 0.5, 0.78], [-4, 0.72, 0.9]].forEach(([dx, a, b]) => gt.lineBetween(cx + dx, top + (gy - top) * a, cx + dx, top + (gy - top) * b));
  [-1, 1].forEach(d => gt.lineBetween(cx + d * (hw - 6), gy - 1.1 * T, cx + d * (hw + 0.4 * T), gy - 12));   // a crease down each root
  gt.lineStyle(LW, INK, 1).strokePoints(outline, false);
  // bracket fungi as steps, left low and right higher: half-moon shelves growing out of the bark, their inner end tucked
  // behind the trunk; gills on the underside
  const gf = g(1.28), fungus = (fy2, w, d) => {
    const x0 = cx + d * (hw - 14), ry = 26, pts = [{ x: x0, y: fy2 }];   // flat top, a rounded underside back to the bark
    for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 * i / 12; pts.push({ x: x0 + d * w * Math.cos(a), y: fy2 + ry * Math.sin(a) }); }
    gf.fillStyle(P.wood[0], 1).fillPoints(pts, true);
    gf.fillStyle(P.wood[1], 1).fillRoundedRect(d < 0 ? x0 - w + 10 : x0 + 14, fy2 + 4, w - 24, 6, 3);
    gf.lineStyle(3, P.wood[2], 1); for (let k = 26; k < w - 14; k += 14) gf.lineBetween(x0 + d * k, fy2 + 14, x0 + d * k, fy2 + ry * Math.sin(Math.acos(k / w)) - 4);
    gf.lineStyle(LW, INK, 1).strokePoints(pts, true);
    oneWay(d < 0 ? x0 - w : x0, fy2, w, 30); };
  fungus(gy - 1.3 * T, 90, -1); fungus(gy - 2.5 * T, 90, 1);
  // the lookout: floor round the trunk, two posts, an attap roof, a Kenney fence at each end
  const L = cx - 1.5 * T, W = 3 * T, rt = fy - 1.75 * T, gp = g(1.5);
  [L + 10, L + W - 26].forEach(px => piece(gp, px, rt + 10, 16, fy - rt - 6, P.wood, 5));
  piece(gp, L - 6, fy, W + 12, 22, P.wood, 7);
  [[L + 12, fy + 20], [L + W - 12, fy + 20]].forEach(([bx]) => { gp.lineStyle(LW, INK, 1).lineBetween(bx, fy + 20, cx + (bx < cx ? -tw / 2 : tw / 2), fy + 20 + 0.6 * T); gp.lineStyle(4, P.wood[0], 1).lineBetween(bx, fy + 20, cx + (bx < cx ? -tw / 2 : tw / 2), fy + 20 + 0.6 * T); });
  [L + 2, L + W - 62].forEach((fx, i) => s.add.image(fx, fy + 4, 'tiles', 'fence').setOrigin(0, 1).setScale(0.5).setFlipX(i === 1).setDepth(1.55));
  oneWay(L - 6, fy, W + 12, 30);
  const gr = g(1.6), roof = [{ x: L - 30, y: rt + 22 }, { x: L + 30, y: rt - 26 }, { x: L + W - 30, y: rt - 26 }, { x: L + W + 30, y: rt + 22 }];
  gr.fillStyle(P.straw[0], 1).fillPoints(roof, true);
  gr.lineStyle(3, P.straw[2], 1); for (let k = L - 10; k < L + W + 20; k += 14) gr.lineBetween(k, rt - 14 + Math.max(0, Math.abs(k - cx) - (W / 2 - 30)) * 0.6, k + 4, rt + 16);
  gr.fillStyle(P.straw[1], 1).fillRect(L + 34, rt - 20, W - 68, 6);
  gr.lineStyle(LW, INK, 1).strokePoints(roof, true);
  // the jagged attap edge
  const fringe = []; for (let k = 0; k <= 12; k++) fringe.push({ x: L - 30 + k * (W + 60) / 12, y: rt + 22 + (k % 2 ? 8 : 0) });
  gr.fillStyle(P.straw[2], 1).fillPoints([...fringe, { x: L + W + 30, y: rt + 18 }, { x: L - 30, y: rt + 18 }], true);
  gr.lineStyle(4, INK, 1).strokePoints(fringe, false);
  // vines hanging from the crown, swaying a little
  [[cx - 170, cy + 66, 70], [cx + 178, cy + 52, 90]].forEach(([vx, vy, len]) => {
    const gv = g(1.33); gv.lineStyle(4, INK, 1).lineBetween(0, 0, 0, len); for (let k = 16, i = 0; k < len; k += 20, i++) { const d = i % 2 ? 1 : -1, leaf = [{ x: 0, y: k }, { x: d * 8, y: k - 9 }, { x: d * 19, y: k - 6 }, { x: d * 11, y: k + 3 }];
      gv.fillStyle(0x1f7a3f, 1).fillPoints(leaf, true); gv.lineStyle(3, INK, 1).strokePoints(leaf, true); }
    gv.setPosition(vx, vy); if (!RM()) s.tweens.add({ targets: gv, angle: { from: -3, to: 3 }, duration: 1800 + len * 10, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
  // the trail plaque at the foot, mushrooms and a bush between the roots
  const gs = g(1.62), sx = x + 0.2 * T; piece(gs, sx + 14, gy - 52, 10, 52, P.wood, 3); piece(gs, sx - 22, gy - 84, 82, 36, P.pale, 6);
  s.add.text(sx + 19, gy - 66, 'TUALANG', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '15px', fontStyle: '800', color: '#4a2c14', resolution: 2 }).setOrigin(0.5).setDepth(1.63);
  [[cx - tw / 2 - 26, 'mushroom_red', 0.36], [cx + tw / 2 + 92, 'mushroom_brown', 0.32], [x + 5.7 * T, 'bush', 0.5], [cx - 1.6 * T, 'grass', 0.4]].forEach(([mx, f, k]) => s.add.image(mx, gy + 2, 'tiles', f).setOrigin(0.5, 1).setScale(k).setDepth(1.66));
  return { x0: x, x1: x + 6 * T, floor: fy, steps: [gy - 1.3 * T, gy - 2.5 * T] };
}
