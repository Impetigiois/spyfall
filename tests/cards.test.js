const assert = require('assert'), {load} = require('./load');
const G = load(['barcadia-story.js', 'barcadia-cards.js']);
const BANNED = /\b(penis|vagina|blowjob|orgasm|erection|semen|porn|rape|rapist|cum|dick|cock|pussy|tits)\b/i;
const DECKS = {encounters: G.ENCOUNTERS, hazards: G.HAZARDS, events: G.EVENTS, complications: G.COMPLICATIONS};
const STATS = ['might', 'wits', 'charm', 'nerve'];

test('every deck is big enough', () => {
  assert.ok(G.ENCOUNTERS.length >= 40);
  assert.ok(G.HAZARDS.length >= 20);
  assert.ok(G.EVENTS.length >= 40);
  assert.ok(G.LOOT.length >= 30);
  assert.ok(G.COMPLICATIONS.length >= 20);
});
test('cards and tiles together come to at least 150', () => {
  const cards = G.ENCOUNTERS.length + G.HAZARDS.length + G.EVENTS.length + G.LOOT.length + G.COMPLICATIONS.length;
  assert.ok(cards + G.TILES.length >= 150);
});
test('ids are unique across every deck and tile', () => {
  const ids = [...Object.values(DECKS).flat(), ...G.LOOT, ...G.TILES].map(c => c.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});
test('combat cards have one to four enemies with sane stats', () => {
  for (const c of G.ENCOUNTERS) {
    assert.strictEqual(c.kind, 'combat', c.id);
    assert.ok(c.enemies.length >= 1 && c.enemies.length <= 4, c.id);
    const eids = c.enemies.map(e => e.id);
    assert.strictEqual(new Set(eids).size, eids.length, c.id + ' enemy ids');
    for (const e of c.enemies) {
      assert.ok(e.name && e.hp > 0 && e.maxHp === e.hp, e.id);
      assert.ok(e.ac >= 8 && e.ac <= 16 && e.tier >= 1 && e.tier <= 3 && e.atk >= 1, e.id + ' stats');
    }
  }
});
test('hazards, events and complications offer two or three well-formed choices', () => {
  for (const c of [...G.HAZARDS, ...G.EVENTS, ...G.COMPLICATIONS]) {
    assert.ok(c.choices.length >= 2 && c.choices.length <= 3, c.id);
    const ids = c.choices.map(x => x.id);
    assert.strictEqual(new Set(ids).size, ids.length, c.id + ' choice ids');
    for (const x of c.choices) {
      assert.ok(STATS.includes(x.stat), `${c.id}/${x.id} stat`);
      assert.ok(x.dc >= 6 && x.dc <= 18, `${c.id}/${x.id} dc`);
      assert.ok(x.text && x.win.text && x.fail.text, `${c.id}/${x.id} text`);
      for (const fx of [x.win, x.fail]) for (const k of ['hp', 'mana', 'gold']) if (k in fx) assert.ok(Number.isInteger(fx[k]) && Math.abs(fx[k]) <= 10, `${c.id}/${x.id} ${k}`);
    }
  }
});
test('at least ten events have a lie to tell', () => {
  assert.ok(G.EVENTS.filter(c => c.choices.some(x => x.lie)).length >= 10);
});
test('every card has a title and readable, clean text', () => {
  for (const c of [...Object.values(DECKS).flat(), ...G.LOOT]) {
    const text = c.text + ' ' + (c.title || c.name);
    assert.ok((c.title || c.name) && c.text.length >= 20 && c.text.length <= 400, c.id);
    assert.ok(!BANNED.test(text), c.id + ' banned word');
    for (const x of c.choices || []) assert.ok(!BANNED.test(x.text + x.win.text + x.fail.text), c.id + ' choice banned word');
  }
});
test('loot has a name, text and a small effect', () => {
  for (const l of G.LOOT) {
    assert.ok(l.name && l.text && l.effect.text, l.id);
    for (const k of ['hp', 'mana', 'gold']) if (k in l.effect) assert.ok(l.effect[k] > 0 && l.effect[k] <= 10, l.id + ' ' + k);
  }
});
test('any pool named by a tile is a real deck', () => {
  for (const t of G.TILES) if (t.pool) assert.ok(t.pool in DECKS, t.id);
});
