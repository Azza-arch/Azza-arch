// DENAI typefaces for canvas (Phaser) text. The faces are self-hosted by /denai/shared/tokens.css, which every
// game page loads. Canvas text is drawn once, so the game waits (briefly) for the faces before it boots;
// if they are slow or blocked, the fallbacks in each stack are used and the game still starts.
export const FONT_SANS = 'Nunito, "Segoe UI", Arial, sans-serif';             // labels, prompts, names
export const FONT_MONO = '"JetBrains Mono", ui-monospace, Consolas, monospace'; // equations, numbers, readouts

export function fontsReady(timeoutMs = 1500) {
  const fonts = globalThis.document?.fonts;
  if (!fonts?.load) return Promise.resolve();
  const want = Promise.all(['700 16px Nunito', '400 16px Nunito', '700 16px "JetBrains Mono"', '400 16px "JetBrains Mono"'].map((f) => fonts.load(f).catch(() => null)));
  return Promise.race([want, new Promise((r) => setTimeout(r, timeoutMs))]).then(() => undefined);
}
