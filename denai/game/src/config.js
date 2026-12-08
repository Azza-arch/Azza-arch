// Shared constants. Ported from zip src/scenes/ValidationScene.js (globals KP, PP, W, H, R, BAKE, PS, PARTICLES)
// and src/systems/devmode.js (DENAI_DEV, devParam). Only the Double art set is shipped, so R is fixed at 0.5.
export const KP = 'assets/kenney/new-platformer-pack/';
export const PP = 'assets/kenney/particle-pack/PNG (Transparent)/';
export const W = 960, H = 540;
export const R = 0.5;                      // display scale for Double-set atlas art (sprites are 2x native)
export const BAKE = 128, PS = 64 / BAKE;   // particles baked at 128 px, drawn at a 64 px equivalent
export const PARTICLES = ['muzzle_01', 'spark_01', 'smoke_01', 'dirt_01', 'star_01', 'trace_01', 'circle_03', 'slash_01'];

// Dev-only features need BOTH ?dev=1 and a loopback host (unchanged rule from the zip).
export const DENAI_DEV = (() => {
  try {
    const h = String(location.hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
    const loopback = h === 'localhost' || h.endsWith('.localhost') || /^127\.\d+\.\d+\.\d+$/.test(h) || h === '::1';
    return loopback && new URLSearchParams(location.search).get('dev') === '1';
  } catch (e) { return false; }
})();
export const devParam = name => { if (!DENAI_DEV) return null; try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; } };
