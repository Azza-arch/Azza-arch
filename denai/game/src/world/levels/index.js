// The Dunia worlds that have their own levels, by world index (0 = Dunia 1). A world without levels yet opens the long map
// at its zone, as before. Add a world here once its levels file exists (owner plan, Dec 2026: 5 worlds × 8 levels).
import * as D1 from './dunia1.js';
import * as D2 from './dunia2.js';
import * as D3 from './dunia3.js';
import * as D4 from './dunia4.js';
import * as D5 from './dunia5.js';
import * as D6 from './dunia6.js';   // Fasa B: Tingkatan 2, world 6 (index 5)
import * as D7 from './dunia7.js';   // Fasa B: world 7 (index 6)
import * as D8 from './dunia8.js';   // Fasa B: world 8 (index 7)
import * as D9 from './dunia9.js';   // Fasa B: world 9 (index 8)
import * as D10 from './dunia10.js';   // Fasa B: world 10 (index 9)
import * as D11 from './dunia11.js';   // Fasa D: Tingkatan 3, world 11 (index 10)
import * as D12 from './dunia12.js';   // Fasa D: world 12 (index 11)
import * as D13 from './dunia13.js';   // Fasa D: world 13 (index 12)
import { levelLayout as layoutIn } from './common.js';
export { levelStars, reachable, JUMP } from './common.js';

export const WORLDS = [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13];
export const PER_WORLD = 8;   // every world has eight levels (the save keeps level numbers 1-8)
export const hasLevels = w => Number.isInteger(w) && !!WORLDS[w];
export const worldOf = w => (hasLevels(w) ? WORLDS[w].WORLD : null);
export const levelsOf = w => (hasLevels(w) ? WORLDS[w].LEVELS : []);
export const levelCount = w => levelsOf(w).length;
export const levelOf = (w, n) => levelsOf(w).find(l => l.n === n) || null;
export const levelLayout = (w, level) => layoutIn(level, worldOf(w));
