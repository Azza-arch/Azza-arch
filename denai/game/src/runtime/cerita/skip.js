// The one "Langkau" control of every story scene: a small icon button (top right, the game's own square button style),
// and Enter / Space / Escape on a keyboard. Tapping the canvas does not skip (a child taps to see what happens); the button does.
import { DenaiIcons } from '../../ui/icons.js';

/** Shows the button; onSkip runs once. Returns a function that removes the button and the keys. */
export function skipControl(scene, onSkip) {
  let done = false;
  const old = document.getElementById('cerita-skip'); if (old) old.remove();
  const b = document.createElement('button'); b.type = 'button'; b.id = 'cerita-skip'; b.className = 'dunia-btn cerita-skip'; b.dataset.act = 'langkau';
  b.setAttribute('aria-label', 'Langkau'); b.append(DenaiIcons.make('chevron-right'), DenaiIcons.make('chevron-right'));
  const fire = () => { if (done) return; done = true; off(); onSkip(); };
  b.addEventListener('click', fire);
  const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); fire(); } };
  window.addEventListener('keydown', key, true);
  document.body.append(b);
  const off = () => { done = true; window.removeEventListener('keydown', key, true); b.remove(); };
  scene.events.once('shutdown', off);
  return off;
}
