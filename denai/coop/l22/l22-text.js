// Display text for the 2-2 station panel (same notation as DENAI's solo level-2-2.js generalForm, which is not exported).
const num = (v) => (Number.isInteger(v) ? String(v) : String(v).replace('.', ','));
export function generalForm({ a, b, c }) {
  const t = `y = ${a === -1 ? '−' : a === 1 ? '' : num(a)}x² ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}x ${c < 0 ? '−' : '+'} ${num(Math.abs(c))}`;
  return t.replace(/ \+ 0$/, '');
}
