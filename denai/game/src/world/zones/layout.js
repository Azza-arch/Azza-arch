// Pure layout of the five-zone map (no Phaser), shared by the game scene, the co-op Zone 1 map and the co-op server.
// Moved unchanged from runtime/scenes/zones.js.
export const Y = h => 412 - (h - 1) * 64;   // surface of ground of height h tiles (h 1 = the Grove's ground)
export const BOTTOM = 768;
export const TILE = 64;

// The proposal's zone table: name, colour, terrain set, skill. Row entries: ['s', height, tiles, id?] for ground, [kind, tiles, id?] for a gap.
// Every zone starts one step above or below the last, so the change of terrain set sits on a cliff edge (rule B).
export const ZONE_SPEC = [
  { name: 'Pinggir Hutan', color: '#7ccf5a', set: 'grass', skill: 'NUM.RAT.OP',
    row: [['s', 1, 5, 'start'], ['dry', 2, 'dry1'], ['s', 1, 6, 'gate'], ['s', 2, 8, 'levers'], ['pool', 4, 'pool'], ['s', 2, 2, 'pond2'], ['s', 1, 5, 'spring'], ['s', 3, 6, 'tree']] },
  { name: 'Gaung Kayu', color: '#e07a45', set: 'dirt', skill: 'NUM.HCF.LCM',
    row: [['s', 4, 4, 'z2'], ['s', 3, 6, 'logs'], ['river', 5, 'river'], ['s', 3, 4, 'crate'], ['s', 5, 3, 'z2end']] },
  { name: 'Kanopi', color: '#2f9e6f', set: 'stone', skill: 'ALG.EXPR',
    row: [['s', 4, 3, 'z3'], ['s', 5, 3, 'step5'], ['s', 6, 5, 'kstk'], ['chasm', 6, 'chasm'], ['s', 5, 4, 'house'], ['s', 4, 3, 'z3end']] },
  { name: 'Pasar Lama', color: '#d9a441', set: 'sand', skill: 'RAT.RATIO',
    row: [['s', 3, 4, 'z4'], ['dry', 2, 'dry2'], ['s', 3, 7, 'market'], ['dry', 4, 'scale'], ['s', 3, 9, 'fountain'], ['s', 4, 3, 'z4end']] },
  { name: 'Takhta Penjaga', color: '#8c6ad6', set: 'purple', skill: 'ALG.LIN.EQ1',
    row: [['s', 3, 9, 'z5'], ['s', 4, 8, 'balance'], ['moat', 5, 'moat'], ['s', 4, 22, 'arena']] },
];

// Pure layout: positions of every ground step and gap, the ground runs, zone starts, checkpoints and the Guardian. Exported for tests.
// buildLayout(spec) is the generic part (also used by the Dunia levels, world/levels/); layout() adds the five-zone map's own fields.
export function buildLayout(spec) {
  const parts = [], id = {}; let x = 0;
  spec.forEach((z, zi) => z.row.forEach(e => {
    const n = e[0] === 's' ? e[2] : e[1], p = e[0] === 's' ? { kind: 's', h: e[1], set: z.set } : { kind: e[0], set: z.set };
    Object.assign(p, { x0: x, x1: x + n * TILE, zone: zi, id: e[0] === 's' ? e[3] : e[2] });
    parts.push(p); if (p.id) id[p.id] = p; x = p.x1;
  }));
  parts.forEach((p, i) => { p.y = p.kind === 's' ? Y(p.h) : null; p.prev = parts[i - 1] || null; p.next = parts[i + 1] || null; });
  parts.filter(p => p.kind !== 's').forEach(p => { p.bank = Math.max(p.prev.y, p.next.y); p.wy = p.bank + 16; if (p.kind === 'dry') p.floor = p.bank + 96; });
  // rule B: consecutive ground of the same height and set is one run (one fill, no seam between parts)
  const runs = [];
  parts.forEach(p => { if (p.kind !== 's') return; const r = runs[runs.length - 1]; if (r && r.x1 === p.x0 && r.y === p.y && r.set === p.set) { r.x1 = p.x1; r.next = p.next; } else runs.push({ x0: p.x0, x1: p.x1, y: p.y, set: p.set, prev: p.prev, next: p.next }); });
  return { parts, runs, id, w: x };
}
export function layout() {
  const { parts, runs, id, w } = buildLayout(ZONE_SPEC), cx = w - 290;   // the Guardian stands 290 px from the end, as in the Grove (arena positions follow from it)
  const zones = ZONE_SPEC.map((z, i) => [parts.find(p => p.zone === i).x0, z.name, z.color]);
  const cps = [[id.levers.x0 + 40, Y(2)], [id.z2.x0 + 60, Y(4)], [id.z3.x0 + 60, Y(4)], [id.z4.x0 + 70, Y(3)], [id.z5.x0 + 40, Y(3)], [id.arena.x0 + 78, Y(4)]];
  return { parts, runs, id, w, cx, gy: Y(4), zones, cps };
}
export const LAY = layout();
export const ZLV = { w: LAY.w, G: 412, gemTotal: 16, checkpoints: LAY.cps.map(c => c[0]), spawn: { x: 120, y: 340 } };
export const ZZONES = LAY.zones;
export const PUZZLES = ['gate1', 'pool', 'bridge', 'kstk', 'scale', 'fountain', 'key', 'balance'];


// Owner rule (Dec 2026): props only of the ground they stand on (never a bush on purple ground). A world has its own ground; its
// long levels change ground by act (world/levels/common.js actZones), always at a gap or a step.
export const PROPS = {
  grass: ['bush', 'grass', 'mushroom_red'],
  dirt: ['rock', 'fence_broken', 'mushroom_brown'],
  sand: ['cactus', 'rock', 'cactus'],
  purple: ['grass_purple', 'rock', 'grass_purple'],
  stone: ['rock', 'mushroom_brown', 'rock'],
  snow: ['snow', 'rock', 'snow'],
};
