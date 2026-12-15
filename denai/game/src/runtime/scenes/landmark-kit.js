// Shared drawing kit for the world landmarks (rumah.js, kilang.js, tualang.js). Kenney has no Malay buildings, so landmarks are drawn with
// Phaser shapes the way Kenney draws its tiles: a rounded body, a light band along the top, a darker band along the bottom and a
// thick dark outline, in colours taken from Kenney's own tiles. Kenney's own props (fence, bush, grass, saw, logs) go on them.
export const T = 64, INK = 0x3a2b2b, LW = 6;
// Kenney palette: base, light top band, dark bottom shade
export const P = {
  wood: [0xe07b45, 0xf59a5e, 0xb85d33], pale: [0xeaa46c, 0xf7c08a, 0xcf8550], roof: [0x9b4f2c, 0xbf6a3d, 0x7a3b20],
  dark: [0x4b3a3c, 0x5d4a4c, 0x3a2b2b], stone: [0xbcc4ca, 0xdfe5ea, 0x98a1a8], zinc: [0xaab6bf, 0xd3dce2, 0x87939c],
  shade: [0xa8552e, 0xbd6a3e, 0x8a4524], rust: [0xc0683a, 0xd98a55, 0x9a4f2a],
  bark: [0xc9b49a, 0xe3d3bd, 0xa38f77], leaf: [0x3fbf6a, 0x74db8f, 0x2a9650], straw: [0xe2b45c, 0xf3d184, 0xbf8f3c],
};

/** g(depth) makes a graphics layer; piece() draws one Kenney-style part; oneWay() a platform to stand on and jump up through. */
export function kit(s) {
  const g = d => s.add.graphics().setDepth(d);
  const piece = (gr, x, y, w, h, pal, r = 8) => {
    gr.fillStyle(pal[0], 1).fillRoundedRect(x, y, w, h, r);
    if (h > 14) { gr.fillStyle(pal[1], 1).fillRoundedRect(x + 4, y + 4, w - 8, Math.min(8, h * 0.22), { tl: r - 3, tr: r - 3, bl: 2, br: 2 }); gr.fillStyle(pal[2], 1).fillRoundedRect(x + 4, y + h - Math.min(9, h * 0.25) - 3, w - 8, Math.min(9, h * 0.25), { tl: 2, tr: 2, bl: r - 3, br: r - 3 }); }
    gr.lineStyle(LW, INK, 1).strokeRoundedRect(x, y, w, h, r);
  };
  const oneWay = (bx, by, bw, bh) => { const r = s.block(bx, by, bw, bh); r.body.checkCollision.down = false; r.body.checkCollision.left = false; r.body.checkCollision.right = false; return r; };
  return { g, piece, oneWay };
}
