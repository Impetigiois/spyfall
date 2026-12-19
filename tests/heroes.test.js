const assert = require('assert'), {load} = require('./load');
const G = load(['barcadia.js', 'barcadia-heroes.js']);
const KINDS = ['attack','heal','guard','buff','summon','utility'], TARGETS = ['enemy','ally','self','all'];

test('roster has the four named heroes and at least 14 standard ones', () => {
  assert.ok(G.HEROES.length >= 18);
  const named = Object.fromEntries(G.HEROES.filter(h => h.forPlayer).map(h => [h.forPlayer, h.id]));
  assert.deepStrictEqual(named, {Curtis: 'carrion-warlock', Sadie: 'lilith', Adam: 'uthred', Chase: 'twins'});
  assert.ok(G.HEROES.filter(h => !h.forPlayer).length >= 14);
});
test('hero ids are unique', () => {
  const ids = G.HEROES.map(h => h.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});
test('every hero has stats, hp 24-40 and three abilities (the twins have two per twin)', () => {
  for (const h of G.HEROES) {
    assert.ok(h.name && h.cls && h.blurb, h.id + ' text');
    assert.ok(h.hp >= 24 && h.hp <= 40, h.id + ' hp');
    for (const s of ['might','wits','charm','nerve']) assert.ok(h.stats[s] >= 0 && h.stats[s] <= 4, h.id + ' ' + s);
    assert.strictEqual(h.abilities.length, h.id === 'twins' ? 4 : 3, h.id + ' ability count');
  }
});
test('ability ids are unique across all heroes and every ability is well formed', () => {
  const ids = G.HEROES.flatMap(h => h.abilities.map(a => a.id));
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const a of G.HEROES.flatMap(h => h.abilities)) {
    assert.ok(KINDS.includes(a.kind), a.id + ' kind');
    assert.ok(TARGETS.includes(a.target), a.id + ' target');
    assert.ok(Array.isArray(a.power) && a.power.length === 3 && a.power.every(Number.isInteger), a.id + ' power');
    assert.ok(a.name && a.text, a.id + ' text');
  }
});
test('twins abilities are split between the two twins', () => {
  const t = G.HEROES.find(h => h.id === 'twins');
  for (const who of ['minotaur', 'dragonborn']) assert.strictEqual(t.abilities.filter(a => a.twin === who).length, 2, who);
});
test('heroesFor hides other players\' named heroes', () => {
  assert.ok(!G.heroesFor('Peyton').some(h => h.forPlayer));
  assert.ok(G.heroesFor('Chase').some(h => h.id === 'twins'));
  assert.ok(!G.heroesFor('Chase').some(h => h.id === 'lilith'));
});
