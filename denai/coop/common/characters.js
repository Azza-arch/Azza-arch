// Co-op character registry (shared by the M1 level page and the M2 hub). Both characters use the same 28x60 body and
// DENAI MOTION; only the art differs. Kenney Pixel Platformer characters sheet (24 px frames, CC0):
// Character A = green alien (frames 0-1) for P1, Character B = pink alien (frames 4-5) for P2.
// Chill Boy is not used here; it could be added later as one more entry without changing the scenes.
export const CHARACTERS = { 'kenney-a': { frames: [0, 1], label: 'Watak A (hijau)' }, 'kenney-b': { frames: [4, 5], label: 'Watak B (merah jambu)' } };
export const SEAT_CHARACTER = { 1: 'kenney-a', 2: 'kenney-b' };
export const SCALE = 60 / 24;   // the 24 px sprite drawn at the body height (60), both characters identically
export const SHEET = '/app/addmath/denai/assets/kenney-pixel-platformer/Tilemap/tilemap-characters_packed.png';
