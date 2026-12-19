const assert = require('assert'), {load} = require('./load');
const G = load(['barcadia.js']);

test('roll is repeatable and within range', () => {
  const s = 'ABCD|1|Curtis|0';
  assert.strictEqual(G.roll(s, 20), G.roll(s, 20));
  assert.ok(G.roll(s, 20) >= 1 && G.roll(s, 20) <= 20);
});
test('roll reaches every face of a d20 across seeds', () => {
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(G.roll('seed' + i, 20));
  for (let n = 1; n <= 20; n++) assert.ok(seen.has(n), 'missing ' + n);
});
test('d20 total is die plus modifier', () => {
  const r = G.d20('x|y', 3);
  assert.strictEqual(r.total, r.die + 3);
});
