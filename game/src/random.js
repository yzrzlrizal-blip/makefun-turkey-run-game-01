// Gobble Dash — a tiny seeded random number generator.
// Every roll the world makes comes from here, so the same seed always
// grows the same farmyard: screenshots and replays stay reproducible.

// mulberry32: small, fast, and good enough for a game.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Roll an integer in [min, max] inclusive.
export function rollInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick one entry from a list.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Chance roll: true with probability p.
export function chance(rng, p) {
  return rng() < p;
}
