// Tadika entry (K1 + K2 + Fasa 1): the Taman map with three free games. ?main=katak|lebah|kira opens a game,
// ?tahap=1..5 opens a Katak level directly (K1 behaviour kept), ?peta=1..10 a map level (if it is open).
import { EN } from './common.js';
import { menu as katakMenu, play as katakPlay, setHub } from './katak.js';
import { LEVELS } from './katak-logic.js';
import { lebah } from './lebah.js';
import { kira } from './kira.js';
import { mapScreen, startLevel } from './peta.js';
import { kidsLoad } from './kids-save.js';
import { freeRange } from './peta-logic.js';

// "Main bebas" uses the range the child has reached on the map (freeRange), so it never jumps ahead of the map
const free = async game => { const k = await kidsLoad(); return freeRange(game, (k && k.peta && k.peta.done) || []); };

const GAMES = [
  // easiest first: know the numbers, then count one by one, then the frog's five levels (count, compare, add, subtract)
  ['lebah', 'Tangkap Lebah', EN + 'bee_a.png', 'Kenal nombor', async () => lebah(hub, await free('lebah'))],
  ['kira', 'Ketik dan Kira', EN + 'ladybug_rest.png', 'Kira satu demi satu', async () => kira(hub, await free('kira'))],
  ['katak', 'Katak makan lalat', EN + 'frog_idle.png', 'Kira, banding, tambah, tolak', () => katakMenu()],
];

// Fasa 1: the home screen is the Taman map (peta.js); the three games stay free to play under it ("Main bebas").
export function hub() { mapScreen(GAMES); }
setHub(hub);

const qs = new URLSearchParams(location.search), lvl = Number(qs.get('tahap')), main = qs.get('main'), petaN = Number(qs.get('peta'));
// wait for the fonts (at most a second) so the top bar has its final height before anything is placed under it
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1000))]).then(() => {
  if (lvl >= 1 && lvl <= LEVELS.length) katakPlay(lvl);
  else if (petaN >= 1 && petaN <= 10) { hub(); startLevel(petaN); }
  else { const g = GAMES.find(x => x[0] === main); if (g) g[4](); else hub(); }
});
window.__katak = { LEVELS };
