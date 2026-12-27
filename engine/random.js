// A portable 32-bit stream. Dates, wall clocks and session IDs never affect a case.
export function random(seed) {
  let state = 2166136261;
  for (const c of seed) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let v = Math.imul(state ^ (state >>> 15), 1 | state);
    v ^= v + Math.imul(v ^ (v >>> 7), 61 | v);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  }
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = xs => xs[int(0, xs.length - 1)];
  function shuffle(items) {
    const xs = [...items];
    for (let i = xs.length - 1; i > 0; i--) {
      const j = int(0, i);
      [xs[i], xs[j]] = [xs[j], xs[i]];
    }
    return xs;
  }
  return { int, pick, shuffle, chance: p => next() < p, sample: (xs,n) => shuffle(xs).slice(0,n) };
}
export const range = n => Array.from({length:n}, (_,i) => i);
export const upper = s => s[0].toUpperCase() + s.slice(1);
export const list = (words, join='and') => words.length < 2 ? words.join('') :
  words.slice(0,-1).join(', ') + ' ' + join + ' ' + words.at(-1);

