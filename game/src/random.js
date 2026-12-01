// Starfall Harvest — a tiny deterministic random source.
// One clear job: the seeded generator behind screenshot mode and the live game's
// spawn jitter, so a fixed seed replays the same sky every time.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A bell-ish spread for spawn x positions: most seeds fall near the basket's
// neighbourhood, a few drift wide so the player has to travel for them.
export function spreadX(rng, centre, width, margin) {
  const u = (rng() + rng() + rng()) / 3;
  const x = centre + (u - 0.5) * width;
  return Math.max(margin, Math.min(960 - margin, x));
}
