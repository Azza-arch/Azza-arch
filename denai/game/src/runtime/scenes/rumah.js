// The kampung house (rumah kampung), Dunia 1's landmark: a rumah ibu on stilts with a serambi, stairs, a steep gable roof with
// silang gunting. Kenney has no Malay house, so it is drawn with Phaser shapes the way Kenney draws its tiles (thick dark
// outline, a light band along the top, a darker band along the bottom, colours taken from the plank tiles), with Kenney's own
// fence, bush and grass on it. The front is drawn as an architect's front view: the back row of stilts peeks out beside the front.
// The floor and the stair treads are one-way platforms (stand on them, jump up through them); the player can walk under the house.
const T = 64, INK = 0x3a2b2b, LW = 6;

/** The house with the foot of its stairs at x (the stairs and flower pots stand to its left), on ground y = gy. Width: 8.6 tiles. */
export function rumahKampung(s, x, gy) {
  const x0 = x + 2.4 * T;
  // Kenney palette (taken from the plank/dirt tiles): base, light top band, dark bottom shade
  const P = { wood: [0xe07b45, 0xf59a5e, 0xb85d33], pale: [0xeaa46c, 0xf7c08a, 0xcf8550], roof: [0x9b4f2c, 0xbf6a3d, 0x7a3b20], dark: [0x4b3a3c, 0x5d4a4c, 0x3a2b2b], stone: [0xbcc4ca, 0xdfe5ea, 0x98a1a8] };
  const g = d => s.add.graphics().setDepth(d);
  // one Kenney-style piece: rounded body, light band along the top, darker band along the bottom, thick dark outline
  const piece = (gr, x, y, w, h, pal, r = 8) => {
    gr.fillStyle(pal[0], 1).fillRoundedRect(x, y, w, h, r);
    if (h > 14) { gr.fillStyle(pal[1], 1).fillRoundedRect(x + 4, y + 4, w - 8, Math.min(8, h * 0.22), { tl: r - 3, tr: r - 3, bl: 2, br: 2 }); gr.fillStyle(pal[2], 1).fillRoundedRect(x + 4, y + h - Math.min(9, h * 0.25) - 3, w - 8, Math.min(9, h * 0.25), { tl: 2, tr: 2, bl: r - 3, br: r - 3 }); }
    gr.lineStyle(LW, INK, 1).strokeRoundedRect(x, y, w, h, r);
  };
  const W = 6.3 * T, SER = 2 * T, fy = gy - 1.7 * T, hx = x0 + SER, hw = W - SER, wh = 1.45 * T, wy = fy - wh;
  // stilts on a structural grid, as an architect draws the front: the front row sits under the walls' edges (serambi corner,
  // serambi/rumah ibu joint, middle of the rumah ibu, far corner); the back row is the same grid seen through, a little to the
  // right and higher (it stands further back), darker and behind, so each back post peeks out beside its front post
  const grid = [8, SER - 10, SER + (W - SER) / 2 - 10, W - 28], gs = g(1.4), gk = g(1.35);
  const SHADE = [0xa8552e, 0xbd6a3e, 0x8a4524];
  grid.forEach(dx => { piece(gk, x0 + dx + 16, fy + 2, 18, gy - fy - 8, SHADE, 6); piece(gk, x0 + dx + 11, gy - 12, 28, 13, [0x9aa3aa, 0xb9c1c7, 0x838c93], 4); });   // back footings stand on the same ground line, behind the front ones
  gk.fillStyle(0x6e3a22, 1).fillRect(x0 + 10, fy + 14, W - 20, 10);   // the floor's underside between the rows
  grid.forEach(dx => { piece(gs, x0 + dx, fy + 6, 22, gy - fy - 10, P.wood, 6); piece(gs, x0 + dx - 6, gy - 14, 34, 16, P.stone, 5); });
  // rumah ibu wall: one board wall, boards drawn as seams with a soft shade, not perfect stripes
  const gw = g(1.5); piece(gw, hx, wy, hw, wh + 10, P.pale, 6);
  gw.lineStyle(3, P.pale[2], 1); [18, 37, 55, 76, 94, 113, 133, 151, 170, 190, 208, 228, 247, 266, 284].filter(dx => dx < hw - 10).forEach(dx => gw.lineBetween(hx + dx, wy + 12, hx + dx, wy + wh));
  gw.lineStyle(LW, INK, 1).strokeRoundedRect(hx, wy, hw, wh + 10, 6);
  // windows: one open (shutters out), one shut
  const win = (x, open) => { if (open) { piece(gw, x - 24, wy + 18, 20, 54, P.wood, 5); piece(gw, x + 42, wy + 18, 20, 54, P.wood, 5); piece(gw, x - 4, wy + 16, 46, 58, P.dark, 6); }
    else { piece(gw, x - 4, wy + 16, 23, 58, P.wood, 5); piece(gw, x + 19, wy + 16, 23, 58, P.wood, 5); } };
  win(hx + 112, true); win(hx + 220, false);
  // floor beam: one long board across the whole house, the serambi floor on it
  const gf = g(1.6); piece(gf, x0 - 6, fy - 2, W + 12, 22, P.wood, 8);
  // serambi: Kenney fence railing, a post, a lean-to roof
  s.add.image(x0 + 4, fy - T + 2, 'tiles', 'fence').setOrigin(0, 0).setScale(0.5).setDepth(1.56); s.add.image(x0 + T + 4, fy - T + 2, 'tiles', 'fence').setOrigin(0, 0).setScale(0.5).setDepth(1.56);
  piece(gw, x0 + 4, wy + 18, 16, fy - wy - 18, P.wood, 5);
  const gr = g(1.62);
  const lean = [{ x: x0 - 30, y: wy + 20 }, { x: hx + 10, y: wy - 26 }, { x: hx + 10, y: wy - 2 }, { x: x0 - 30, y: wy + 42 }];
  gr.fillStyle(P.roof[0], 1).fillPoints(lean, true); gr.fillStyle(P.roof[1], 1).fillPoints([lean[0], lean[1], { x: hx + 10, y: wy - 18 }, { x: x0 - 30, y: wy + 28 }], true); gr.lineStyle(LW, INK, 1).strokePoints(lean, true);
  // main roof: a steep gable, eaves wider than the walls, a lighter face inside, silang gunting on top
  const L = hx - 30, Rr = hx + hw + 30, cx = (L + Rr) / 2 + 4, top = wy + 10, apex = top - (Rr - L) * 0.52;
  gr.fillStyle(P.roof[0], 1).fillTriangle(L, top, Rr, top, cx, apex);
  gr.fillStyle(P.roof[1], 1).fillTriangle(L + 12, top - 6, cx - 6, apex + 14, cx + 2, apex + 26); gr.lineStyle(LW, INK, 1).strokeTriangle(L, top, Rr, top, cx, apex);
  const fL = L + 46, fR = Rr - 46, fA = apex + 52; gr.fillStyle(P.pale[0], 1).fillTriangle(fL, top - 4, fR, top - 4, cx, fA); gr.fillStyle(P.pale[2], 1).fillRect(fL + 14, top - 16, fR - fL - 28, 10); gr.lineStyle(5, INK, 1).strokeTriangle(fL, top - 4, fR, top - 4, cx, fA);
  piece(gr, cx - 26, fA + 44, 52, 34, P.dark, 6); gr.lineStyle(4, P.pale[2], 1); [0, 1, 2].forEach(k => gr.lineBetween(cx - 20, fA + 54 + k * 9, cx + 20, fA + 54 + k * 9));
  piece(gr, L - 6, top - 6, Rr - L + 12, 16, P.wood, 7);   // eave board
  const beam = (x1, y1, x2, y2) => { gr.lineStyle(16, INK, 1).lineBetween(x1, y1, x2, y2); gr.lineStyle(8, P.roof[1], 1).lineBetween(x1, y1, x2, y2); };
  beam(cx - 34, apex + 26, cx + 18, apex - 26); beam(cx + 34, apex + 26, cx - 18, apex - 26);
  // stairs: two side boards and four treads
  const st = g(1.59); st.lineStyle(14, INK, 1).lineBetween(x0 - 4, fy + 10, x0 - 104, gy - 4); st.lineStyle(7, P.wood[0], 1).lineBetween(x0 - 4, fy + 10, x0 - 104, gy - 4); for (let k = 0; k < 4; k++) piece(st, x0 - 30 - k * 24, fy + 20 + k * 22, 44, 12, P.wood, 4);

  // a wooden door from the serambi into the rumah ibu
  piece(gw, hx + 16, wy + 14, 48, wh - 10, P.wood, 6); gw.fillStyle(P.wood[2], 1).fillRoundedRect(hx + 24, wy + 24, 32, 20, 4).fillRoundedRect(hx + 24, wy + 52, 32, 20, 4);
  gw.fillStyle(INK, 1).fillCircle(hx + 54, wy + 58, 4);
  // a pelita hanging under the serambi roof
  const gl = g(1.63); gl.lineStyle(4, INK, 1).lineBetween(x0 + 70, wy + 12, x0 + 70, wy + 34);
  piece(gl, x0 + 58, wy + 32, 24, 26, [0xffd166, 0xfff0b3, 0xe0a43a], 7); gl.fillStyle(INK, 1).fillRoundedRect(x0 + 56, wy + 28, 28, 7, 3);
  // flower pots at the foot of the stairs: a clay pot with a Kenney bush in it
  const pot = (px, sc) => { const gp = g(1.66); s.add.image(px, gy - 26 * sc, 'tiles', 'bush').setOrigin(0.5, 1).setScale(0.36 * sc).setDepth(1.65);
    gp.fillStyle(0xb5603a, 1).fillPoints([{ x: px - 17 * sc, y: gy - 28 * sc }, { x: px + 17 * sc, y: gy - 28 * sc }, { x: px + 12 * sc, y: gy }, { x: px - 12 * sc, y: gy }], true);
    gp.fillStyle(0xd9804f, 1).fillRect(px - 15 * sc, gy - 26 * sc, 30 * sc, 6 * sc);
    gp.lineStyle(5, INK, 1).strokePoints([{ x: px - 17 * sc, y: gy - 28 * sc }, { x: px + 17 * sc, y: gy - 28 * sc }, { x: px + 12 * sc, y: gy }, { x: px - 12 * sc, y: gy }], true); };
  pot(x0 - 156, 1); pot(x0 - 118, 0.8);
  // grass tufts and a bush at the stilts, so the house sits in the ground
  [[x0 + 70, 'grass'], [x0 + 196, 'grass'], [x0 + W - 70, 'bush']].forEach(([gx, f]) => s.add.image(gx, gy + 2, 'tiles', f).setOrigin(0.5, 1).setScale(f === 'bush' ? 0.5 : 0.45).setDepth(1.67));
  // one-way platforms: the floor (serambi and rumah ibu) and the four treads
  const oneWay = (bx, by, bw, bh) => { const r = s.block(bx, by, bw, bh); r.body.checkCollision.down = false; r.body.checkCollision.left = false; r.body.checkCollision.right = false; return r; };
  oneWay(x0 - 6, fy, W + 12, 30);   // thicker than the drawn board: a fall at full speed moves ~17 px a frame
  for (let k = 0; k < 4; k++) oneWay(x0 - 30 - k * 24, fy + 20 + k * 22, 44, 20);
  return { x0, x1: x0 + W, floor: fy, serambi: x0 + SER / 2 };
}
