// Ported from zip src/systems/assets.js. Changes: ES module; co-op partner atlas removed (D7).
import { KP, PP, BAKE, PS, PARTICLES } from '../config.js';
import { FX } from './fx.js';
// Shared asset loading for gameplay scenes (Double set, green player, Particle Pack subset, Kenney sfx).
export const GameAssets = {
  load(scene) {
    const S = KP + 'Spritesheets/';
    for (const n of ['enemies', 'tiles']) scene.load.atlasXML(n, `${S}spritesheet-${n}-double.png`, `${S}spritesheet-${n}-double.xml`);
    scene.load.atlasXML('chars', `${S}spritesheet-characters-double.png`, `${S}spritesheet-characters-double.xml`);   // all five Kenney characters (the shop sells four)
    for (const b of ['background_clouds', 'background_fade_trees', 'background_fade_hills', 'background_color_trees']) scene.load.image(b, `${KP}Sprites/Backgrounds/Double/${b}.png`);   // M1: pale fade_trees replaces color_trees
    for (const p of PARTICLES) scene.load.image('p_' + p, PP + p + '.png');
    for (const s of ['jump', 'bump', 'throw', 'hurt', 'magic', 'disappear', 'coin', 'gem', 'select']) scene.load.audio('sfx_' + s, `${KP}Sounds/sfx_${s}.ogg`);
  },
  emitters(scene) {
    const t = k => FX.bake(scene, 'p_' + k, BAKE, true);
    const e = (tex, cfg) => scene.add.particles(0, 0, t(tex), { emitting: false, ...cfg }).setDepth(50);
    return {
      dust: e('smoke_01', { lifespan: { min: 300, max: 500 }, speed: { min: 15, max: 55 }, angle: { min: 190, max: 350 }, scale: { start: 0.3 * PS, end: 0.8 * PS }, alpha: { start: 0.5, end: 0 }, rotate: { min: 0, max: 360 }, tint: 0xf4ecd2 }),
      debris: e('dirt_01', { lifespan: 380, speed: { min: 60, max: 140 }, angle: { min: 200, max: 340 }, gravityY: 420, scale: { start: 0.4 * PS, end: 0.15 * PS }, alpha: { start: 1, end: 0 }, tint: 0xc08a54 }),
      sparks: e('spark_01', { lifespan: { min: 200, max: 320 }, speed: { min: 30, max: 140 }, angle: { min: 0, max: 360 }, scale: { start: 0.6 * PS, end: 0.15 * PS }, alpha: { start: 1, end: 0 }, rotate: { min: 0, max: 360 }, tint: 0xffe27a, blendMode: 'ADD' }),
      muzzleR: e('muzzle_01', { lifespan: 100, scale: { start: 1.0 * PS, end: 0.5 * PS }, alpha: { start: 1, end: 0 }, rotate: 90, tint: 0x8ff7ff, blendMode: 'ADD' }),
      muzzleL: e('muzzle_01', { lifespan: 100, scale: { start: 1.0 * PS, end: 0.5 * PS }, alpha: { start: 1, end: 0 }, rotate: -90, tint: 0x8ff7ff, blendMode: 'ADD' }),
      muzzleD: e('muzzle_01', { lifespan: 100, scale: { start: 1.0 * PS, end: 0.5 * PS }, alpha: { start: 1, end: 0 }, rotate: 180, tint: 0x8ff7ff, blendMode: 'ADD' }),
      traceH: e('trace_01', { lifespan: 190, scale: { start: 0.8 * PS, end: 0.2 * PS }, alpha: { start: 0.9, end: 0 }, rotate: 90, tint: 0x7ff5ff, blendMode: 'ADD' }),
      traceV: e('trace_01', { lifespan: 190, scale: { start: 0.8 * PS, end: 0.2 * PS }, alpha: { start: 0.9, end: 0 }, tint: 0x7ff5ff, blendMode: 'ADD' }),
      ring: e('circle_03', { lifespan: 300, scale: { start: 0.15 * PS, end: 0.8 * PS }, alpha: { start: 0.9, end: 0 }, tint: 0x8ff7ff, blendMode: 'ADD' }),
      slash: e('slash_01', { lifespan: 150, scale: { start: 0.7 * PS, end: 1.0 * PS }, alpha: { start: 1, end: 0 }, tint: 0xffffff, blendMode: 'ADD' }),
      stars: e('star_01', { lifespan: 450, speed: { min: 40, max: 130 }, angle: { min: 0, max: 360 }, scale: { start: 0.6 * PS, end: 0 }, tint: 0xfff3a0, blendMode: 'ADD' }),
    };
  },
};
