// M5: one switch for "reduce motion" in the game (the OS setting, or ?rm=1 for tests and owners), the same rule as the results card.
// With it on, the M5 animations are skipped or reduced to a short fade: no drop, jump-in, drift, slide, flight, fish or run dust.
export const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search); } catch (e) { return false; } };
