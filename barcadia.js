// Barcadia rules engine. Plain globals, no DOM, so Node can test it.
// Relies on rng() and shuffled() from index.html.

const roll = (seed, sides) => 1 + Math.floor(rng(seed)() * sides);
const d20 = (seed, mod) => { const die = roll(seed, 20); return {die, total: die + mod}; };
