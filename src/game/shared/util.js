/* Seeded randomness: a puzzle's layout comes from the saved seed, so it never changes mid-investigation. */
export function rng(seed, salt = 0) {
  let a = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (rand, list) => list[Math.floor(rand() * list.length)];
export function shuffle(rand, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/* Like shuffle, but never returns the original order (so an ordering puzzle is never pre-solved). */
export function scramble(rand, list) {
  const a = shuffle(rand, list);
  if (a.every((v, i) => v === list[i])) a.push(a.shift());
  return a;
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
