// Solo character registry. createPlayer() draws whichever entry soloCharacter() returns.
// Owner decision (Dec 2026): the new DENAI cast (Ara, Bayu, Kancil) replaces Chill Boy only when real sprite
// sheets exist AND every Solo playthrough passes with them at the same physics body. Until then Chill Boy is
// the default and the only playable entry. Nothing here touches physics: the body stays MOTION.bodyWidth ×
// MOTION.bodyHeight (28 × 60) for every character; only the drawn sprite differs.
//
// Sprite rules for the new cast (approved direction, see /denai/shared/CHARACTERS.md):
//   20×32 px source frames drawn at ×3, 1-px outline #2B1D14, ≤ 12 colours, one accent per character,
//   animations idle 4 · run 6 · jump 2 · fall 1 · think 2 · cheer 4.
export const SOLO_CHARACTERS = Object.freeze({
  'chill-boy': {
    label: 'Chill Boy',
    credit: 'Segel2D (versi percuma)',
    ready: true,
    // texture keys come from assets/manifest.json: idle-00 … idle-11, run-00 … run-09, jump-00, fall-00
    frames: { idle: 12, run: 10, jump: 1, fall: 1 },
    fps: { idle: 8, run: 14, jump: 1, fall: 1 },
    key: (anim, i) => `${anim}-${String(i).padStart(2, '0')}`,
    origin: [346 / 659, 525 / 626],   // feet point inside the 659 × 626 source frame
  },
  ara: {
    label: 'Ara',
    ready: false,                      // no production sprite sheet yet: never selected
    frames: { idle: 4, run: 6, jump: 2, fall: 1, think: 2, cheer: 4 },
    sourceSize: [20, 32], drawScale: 3,
  },
});

export const DEFAULT_SOLO_CHARACTER = 'chill-boy';

/** The character to draw. Only an entry marked ready can be chosen; anything else falls back to Chill Boy. */
export function soloCharacter(id = DEFAULT_SOLO_CHARACTER) {
  const c = SOLO_CHARACTERS[id];
  return c?.ready ? c : SOLO_CHARACTERS[DEFAULT_SOLO_CHARACTER];
}
