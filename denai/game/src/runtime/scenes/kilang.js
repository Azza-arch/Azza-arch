// The village sawmill (kilang papan), Dunia 2's landmark ("Gaung Kayu": the world where logs are cut into equal planks).
// An open timber shed under a corrugated zinc roof, a Kenney saw blade turning on the bench inside, a pile of Kenney logs on
// the left and a stack of cut planks on the right. Drawn with the landmark kit (Kenney's way of drawing), front view: the back
// posts peek out beside the front ones. The log pile and the plank stack are one-way platforms.
import { T, INK, LW, P, kit } from './landmark-kit.js';
import { RM } from '../motion.js';

/** The sawmill from x (the log pile) to about x + 9 tiles, on ground y = gy. */
export function kilangPapan(s, x, gy) {
  const { g, piece, oneWay } = kit(s);
  const sx = x + 2.95 * T, SW = 4.6 * T, rh = 2.55 * T, top = gy - rh;   // the shed: from sx, SW wide, its eaves rh above the ground
  // inside the shed: a shadowed interior and a low board wall at the back
  const gi = g(1.3); gi.fillStyle(0x5b3b30, 1).fillRect(sx + 10, top + 8, SW - 20, rh - 8);
  piece(gi, sx + 10, gy - 0.9 * T, SW - 20, 0.9 * T, P.shade, 4);
  gi.lineStyle(3, P.shade[2], 1); for (let bx = sx + 34; bx < sx + SW - 20; bx += 22 + (bx % 3) * 3) gi.lineBetween(bx, gy - 0.9 * T + 8, bx, gy - 6);
  // posts: front row on the bays, back row peeking out a little right and up
  const bays = [0, SW / 2 - 11, SW - 22], gp = g(1.42), gk = g(1.32);
  bays.forEach(dx => piece(gk, sx + dx + 15, top + 4, 18, rh - 10, P.shade, 6));
  bays.forEach(dx => { piece(gp, sx + dx, top + 6, 22, rh - 8, P.wood, 6); piece(gp, sx + dx - 6, gy - 14, 34, 16, P.stone, 5); });
  // the saw bench in the right bay, with a Kenney saw blade turning in a slot in its top
  const bx = sx + SW / 2 + 22, bw = SW / 2 - 56, by = gy - 0.75 * T, gb = g(1.36);
  const saw = s.add.image(bx + bw / 2, by + 4, 'tiles', 'saw').setScale(0.42).setDepth(1.37);
  if (!RM()) s.tweens.add({ targets: saw, angle: 360, duration: 900, repeat: -1 });
  const gt = g(1.38); piece(gt, bx, by, bw, 16, P.wood, 5);
  [bx + 8, bx + bw - 22].forEach(lx => piece(gb, lx, by + 10, 14, gy - by - 10, P.shade, 4));
  // a log waiting on the left bay's floor, cut end showing
  const gl = g(1.39); piece(gl, sx + 36, gy - 34, 92, 32, P.wood, 14); gl.fillStyle(P.pale[1], 1).fillCircle(sx + 112, gy - 18, 11); gl.lineStyle(4, INK, 1).strokeCircle(sx + 112, gy - 18, 11); gl.lineStyle(3, P.pale[2], 1).strokeCircle(sx + 112, gy - 18, 5);
  // zinc roof: a low gable, corrugated, one rusty sheet, wider than the posts
  const L = sx - 34, R = sx + SW + 34, cx = (L + R) / 2, apex = top - 0.42 * T, gr = g(1.6);
  const roof = [{ x: L, y: top + 6 }, { x: cx, y: apex }, { x: R, y: top + 6 }, { x: R, y: top + 26 }, { x: L, y: top + 26 }];
  gr.fillStyle(P.zinc[0], 1).fillPoints(roof, true);
  const ry = k => top + 6 - (k < cx ? k - L : R - k) * (top + 6 - apex) / (cx - L);   // the roof line at x = k
  gr.fillStyle(P.rust[0], 1).fillPoints([{ x: cx + 40, y: ry(cx + 40) }, { x: cx + 92, y: ry(cx + 92) }, { x: cx + 92, y: top + 26 }, { x: cx + 40, y: top + 26 }], true);
  gr.lineStyle(3, P.zinc[2], 1); for (let k = L + 14; k < R - 6; k += 13) gr.lineBetween(k, ry(k) + 5, k, top + 22);
  gr.lineStyle(3, P.rust[2], 1); for (let k = cx + 44; k < cx + 92; k += 13) gr.lineBetween(k, ry(k) + 5, k, top + 22);
  gr.lineStyle(LW, INK, 1).strokePoints(roof, true);
  piece(gr, L - 4, top + 20, R - L + 8, 14, P.wood, 6);   // fascia board under the zinc
  // the sign hanging from the eave
  const gs = g(1.61); gs.lineStyle(4, INK, 1).lineBetween(cx - 46, top + 32, cx - 46, top + 44).lineBetween(cx + 46, top + 32, cx + 46, top + 44);
  piece(gs, cx - 70, top + 42, 140, 34, P.pale, 6);
  s.add.text(cx, top + 59, 'KILANG PAPAN', { fontFamily: '"Baloo 2", system-ui, sans-serif', fontSize: '17px', fontStyle: '800', color: '#4a2c14', resolution: 2 }).setOrigin(0.5).setDepth(1.62);
  // the log pile on the left: Kenney logs, three rows
  const lw = s.textures.getFrame('tiles', 'bridge_logs').width * 0.45 - 2.5, lh = 24;   // logs touch, rows sit in the hollows below
  const logs = (lx, ly, n) => { for (let i = 0; i < n; i++) s.add.image(lx + i * lw, ly, 'tiles', 'bridge_logs').setOrigin(0, 1).setScale(0.45).setDepth(1.5); };
  const lb = gy + 36;   // the Kenney tile holds its logs high: its bottom goes this far below the ground for the logs to rest on it
  logs(x, lb, 3); logs(x + lw / 2, lb - lh, 2); logs(x + lw, lb - 2 * lh, 1);
  oneWay(x + lw, gy - 70, lw, 20);
  // sawdust under the bench, a tuft of grass by the posts
  const gd = g(1.4); gd.fillStyle(P.pale[1], 1).fillEllipse(bx + bw / 2, gy - 4, bw - 10, 18); gd.lineStyle(4, INK, 1).strokeEllipse(bx + bw / 2, gy - 4, bw - 10, 18);
  gd.fillStyle(P.pale[0], 1).fillEllipse(bx + bw / 2, gy - 1, bw - 40, 8);
  ['grass', 'grass'].forEach((f, i) => s.add.image(i ? sx + SW + 18 : x - 18, gy, 'tiles', f).setOrigin(0.5, 1).setScale(0.38).setDepth(1.45));
  // the stack of cut planks on the right, a little uneven
  const px = sx + SW + 30, gq = g(1.5); [[0, 0], [6, 1], [-3, 2], [9, 3], [2, 4]].forEach(([ox, k]) => piece(gq, px + ox, gy - 14 - k * 14, 2 * T, 14, P.wood, 5));
  oneWay(px, gy - 72, 2 * T + 8, 20);
  return { x0: x, x1: px + 2 * T + 10, roof: top, pile: { x: x + 1.5 * lw, y: gy - 70 }, planks: { x: px + 64, y: gy - 72 } };
}
