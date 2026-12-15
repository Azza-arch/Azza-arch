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
  // the crown: big leaf clumps behind everything, a darker row at the back
  const gc = g(1.2), blob = (bx, by, r, pal) => { gc.fillStyle(pal[0], 1).fillCircle(bx, by, r); gc.fillStyle(pal[1], 1).fillCircle(bx - r * 0.25, by - r * 0.35, r * 0.45); gc.lineStyle(LW, INK, 1).strokeCircle(bx, by, r); };
  const dark = [0x2a9650, 0x3fbf6a, 0x1f7a3f], cy = fy - 2.1 * T;
  [[-150, 10, 58], [150, 16, 60], [-60, -52, 66], [70, -46, 62]].forEach(([dx, dy, r]) => blob(cx + dx, cy + dy, r, dark));
  [[-196, 52, 50], [196, 58, 48], [-110, 22, 66], [112, 30, 64], [0, -14, 78]].forEach(([dx, dy, r]) => blob(cx + dx, cy + dy, r, P.leaf));
  // the trunk (its top hidden in the crown) and the buttress roots
  const gt = g(1.3);
  piece(gt, cx - tw / 2, cy + 40, tw, gy - cy - 40, P.bark, 10);
  gt.lineStyle(3, P.bark[2], 1); [[-14, 0.25, 0.55], [12, 0.45, 0.8], [-6, 0.7, 0.92]].forEach(([dx, a, b]) => { const y0 = cy + 60 + (gy - cy) * a, y1 = cy + 60 + (gy - cy) * b; gt.lineBetween(cx + dx, y0, cx + dx, Math.min(y1, gy - 30)); });
  const root = d => [{ x: cx + d * tw * 0.35, y: gy - 1.35 * T }, { x: cx + d * (tw * 0.5 + 0.2 * T), y: gy - 0.7 * T }, { x: cx + d * (tw * 0.5 + 1.15 * T), y: gy - 4 }, { x: cx + d * tw * 0.35, y: gy - 4 }];
  [-1, 1].forEach(d => { gt.fillStyle(P.bark[0], 1).fillPoints(root(d), true); gt.lineStyle(LW, INK, 1).strokePoints(root(d), true); gt.lineStyle(3, P.bark[2], 1).lineBetween(cx + d * (tw * 0.5 + 0.25 * T), gy - 0.55 * T, cx + d * (tw * 0.5 + 0.75 * T), gy - 10); });
  // bracket fungi as steps: left low, right higher
  const gf = g(1.4), fungus = (fx, fy2, w, d) => { gf.fillStyle(P.straw[0], 1).fillRoundedRect(fx, fy2, w, 20, { tl: d < 0 ? 14 : 4, tr: d > 0 ? 14 : 4, bl: d < 0 ? 18 : 2, br: d > 0 ? 18 : 2 }); gf.fillStyle(P.straw[1], 1).fillRoundedRect(fx + 4, fy2 + 4, w - 8, 5, 2); gf.lineStyle(LW, INK, 1).strokeRoundedRect(fx, fy2, w, 20, { tl: d < 0 ? 14 : 4, tr: d > 0 ? 14 : 4, bl: d < 0 ? 18 : 2, br: d > 0 ? 18 : 2 }); oneWay(fx, fy2, w, 30); };
  fungus(cx - tw / 2 - 70, gy - 1.3 * T, 80, -1); fungus(cx + tw / 2 - 10, gy - 2.5 * T, 80, 1);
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
  [[cx - 170, 80], [cx + 188, 110], [cx - 92, 40]].forEach(([vx, len]) => {
    const gv = g(1.25); gv.lineStyle(4, INK, 1).lineBetween(0, 0, 0, len); for (let k = 16, i = 0; k < len; k += 20, i++) { const d = i % 2 ? 1 : -1, leaf = [{ x: 0, y: k }, { x: d * 8, y: k - 9 }, { x: d * 19, y: k - 6 }, { x: d * 11, y: k + 3 }];
      gv.fillStyle(0x1f7a3f, 1).fillPoints(leaf, true); gv.lineStyle(3, INK, 1).strokePoints(leaf, true); }
    gv.setPosition(vx, cy + 90); if (!RM()) s.tweens.add({ targets: gv, angle: { from: -3, to: 3 }, duration: 1800 + len * 10, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
  // the trail plaque at the foot, mushrooms and a bush between the roots
  const gs = g(1.62), sx = x + 0.2 * T; piece(gs, sx + 14, gy - 52, 10, 52, P.wood, 3); piece(gs, sx - 22, gy - 84, 82, 36, P.pale, 6);
  s.add.text(sx + 19, gy - 66, 'TUALANG', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '15px', fontStyle: '800', color: '#4a2c14', resolution: 2 }).setOrigin(0.5).setDepth(1.63);
  [[cx - tw / 2 - 26, 'mushroom_red', 0.36], [cx + tw / 2 + 92, 'mushroom_brown', 0.32], [x + 5.7 * T, 'bush', 0.5], [cx - 1.6 * T, 'grass', 0.4]].forEach(([mx, f, k]) => s.add.image(mx, gy + 2, 'tiles', f).setOrigin(0.5, 1).setScale(k).setDepth(1.66));
  return { x0: x, x1: x + 6 * T, floor: fy, steps: [gy - 1.3 * T, gy - 2.5 * T] };
}
