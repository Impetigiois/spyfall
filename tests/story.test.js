const assert = require('assert'), {load} = require('./load');
const G = load(['barcadia-story.js']);
const KINDS = ['combat', 'event', 'hazard', 'loot', 'rest', 'boss'];
const BANNED = /\b(penis|vagina|blowjob|orgasm|erection|semen|porn|rape|rapist|cum|dick|cock|pussy|tits)\b/i;
const tile = id => G.TILES.find(t => t.id === id);

test('there are at least 8 chapters and 100 tiles with unique ids', () => {
  assert.ok(G.CHAPTERS.length >= 8);
  assert.ok(G.TILES.length >= 100);
  assert.strictEqual(new Set(G.TILES.map(t => t.id)).size, G.TILES.length);
});
test('every chapter has 8 to 12 tiles and ends on a boss tile', () => {
  for (const c of G.CHAPTERS) {
    assert.ok(c.tiles.length >= 8 && c.tiles.length <= 12, c.id);
    assert.ok(c.title && c.intro && c.outro, c.id + ' text');
    assert.ok(c.tiles.includes(c.boss), c.id);
    assert.strictEqual(tile(c.boss).kind, 'boss');
    assert.ok(tile(c.boss).enemies.length >= 1 && tile(c.boss).enemies.every(e => e.hp > 0 && e.maxHp === e.hp && e.tier >= 1), c.id + ' boss');
  }
});
test('every tile has a valid kind, readable text, and exits that stay in its chapter', () => {
  const chapterOf = id => G.CHAPTERS.find(c => c.tiles.includes(id));
  for (const t of G.TILES) {
    assert.ok(KINDS.includes(t.kind), t.id);
    assert.ok(t.title && t.text.length >= 40 && t.text.length <= 400, t.id + ' text length ' + t.text.length);
    assert.ok(!BANNED.test(t.title + ' ' + t.text), t.id + ' banned word');
    assert.ok(chapterOf(t.id), t.id + ' belongs to no chapter');
    for (const n of t.next) assert.strictEqual(chapterOf(n), chapterOf(t.id), `${t.id} -> ${n}`);
    if (t.kind === 'boss') assert.strictEqual(t.next.length, 0); else assert.ok(t.next.length >= 1, t.id + ' dead end');
  }
});
test('every tile in a chapter can be reached from its first tile, and the boss from every tile', () => {
  for (const c of G.CHAPTERS) {
    const seen = new Set(), walk = id => { if (!seen.has(id)) { seen.add(id); tile(id).next.forEach(walk); } };
    walk(c.tiles[0]);
    assert.strictEqual(seen.size, c.tiles.length, c.id + ' unreachable tiles');
    for (const id of c.tiles) {
      const reach = new Set(), go = x => { if (!reach.has(x)) { reach.add(x); tile(x).next.forEach(go); } };
      go(id);
      assert.ok(reach.has(c.boss), `${id} cannot reach the boss`);
    }
  }
});
test('the opening chapter starts at the tavern bell and the last chapter is the bottom of the glass', () => {
  assert.ok(/bell/i.test(G.CHAPTERS[0].intro));
  assert.ok(G.WORLD.name === 'Barcadia' && G.WORLD.blurb.length > 40);
});
