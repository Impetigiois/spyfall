const assert = require('assert'), {GS: S, makeCamp, enemy} = require('./fixture');
const NOW = 9000, ROOM = 'ABCD';
const party = (o = {Curtis: 'fighter', Laura: 'rogue'}) => S.newCampaign(ROOM, o);
const throwsWith = (fn, re) => assert.throws(fn, e => re.test(e.message));
const names = n => Object.fromEntries(['Curtis','Laura','Sadie','Chase','Kiarra','Socorro','Adam','Sam','Hannah','Peyton','The Spare','Layla','Amelia','Selena']
  .slice(0, n).map((p, i) => [p, S.HEROES.filter(h => !h.forPlayer)[i].id]));

test('newCampaign builds members from heroes and starts the Warlock with base mana', () => {
  const c = S.newCampaign(ROOM, {Curtis: 'carrion-warlock', Laura: 'rogue'});
  assert.strictEqual(c.party.Curtis.mana, S.BASE_MANA);
  assert.strictEqual(c.party.Laura.hp, S.HEROES.find(h => h.id === 'rogue').hp);
  assert.strictEqual(c.chapter, 1);
  assert.strictEqual(c.scene.tile, 'a');
  assert.strictEqual(c.combat, true);
});
test('newCampaign rejects duplicate heroes, someone else\'s named hero, and more than 12 players', () => {
  throwsWith(() => party({Curtis: 'fighter', Laura: 'fighter'}), /already taken/i);
  throwsWith(() => party({Laura: 'carrion-warlock', Sam: 'fighter'}), /belongs to Curtis/);
  throwsWith(() => S.newCampaign(ROOM, names(13)), /2 to 12/);
  assert.doesNotThrow(() => S.newCampaign(ROOM, names(12)));
});
test('drawScene is repeatable and differs between steps', () => {
  const c = party();
  assert.strictEqual(JSON.stringify(S.drawScene(c, ROOM)), JSON.stringify(S.drawScene(c, ROOM)));
  const later = S.clone(c); later.path = ['b']; later.step = 2;
  assert.notStrictEqual(S.drawScene(later, ROOM).tile, S.drawScene(c, ROOM).tile);
});
test('bigger parties face tougher bosses', () => {
  const at = n => { const c = S.newCampaign(ROOM, names(n)); c.path = ['d']; return S.drawScene(c, ROOM).enemies[0].hp; };
  assert.ok(at(12) > at(4));
  assert.strictEqual(at(4), 50);
});
test('branchWinner takes the most votes and breaks ties with a seeded roll', () => {
  assert.strictEqual(S.branchWinner({A: 'b', B: 'b', C: 'c'}, ['b', 'c'], 's'), 'b');
  const seen = new Set();
  for (let i = 0; i < 40; i++) seen.add(S.branchWinner({A: 'b', B: 'c'}, ['b', 'c'], 'tie' + i));
  assert.strictEqual(seen.size, 2);
  assert.strictEqual(S.branchWinner({A: 'b', B: 'c'}, ['b', 'c'], 'tie1'), S.branchWinner({A: 'b', B: 'c'}, ['b', 'c'], 'tie1'));
  assert.ok(['b', 'c'].includes(S.branchWinner({}, ['b', 'c'], 'none')));
});
test('nextStep follows the winning branch, then the chapter boss opens chapter two', () => {
  let c = party();
  assert.strictEqual(JSON.stringify(S.branchOptions(c)), '["b","c"]');
  c = S.nextStep(c, 'c', ROOM);
  assert.strictEqual(c.scene.tile, 'c');
  assert.strictEqual(c.step, 2);
  c = S.nextStep(c, null, ROOM);                       // single exit: no vote needed
  assert.strictEqual(c.scene.tile, 'd');
  c = S.nextStep(c, null, ROOM);                       // boss done
  assert.strictEqual(c.chapter, 2);
  assert.strictEqual(c.scene.tile, 'e');
  assert.strictEqual(c.step, 1);
});
test('finishing the last chapter wins the campaign', () => {
  let c = party(); c.chapter = 2; c.path = ['f']; c.scene = S.drawScene(c, ROOM);
  c = S.nextStep(c, null, ROOM);
  assert.strictEqual(c.phase, 'over');
  assert.strictEqual(c.won, true);
});
test('retryChapter restores a wiped party to half HP at the start of the chapter', () => {
  let c = party(); c.path = ['a', 'b']; c.step = 2;
  for (const m of Object.values(c.party)) { m.hp = 0; m.status = ['down', 'poisoned']; }
  c.phase = 'over'; c.won = false;
  const r = S.retryChapter(c);
  assert.strictEqual(r.phase, 'scene');
  assert.strictEqual(r.step, 1);
  assert.strictEqual(r.scene.tile, 'a');
  assert.strictEqual(r.party.Curtis.hp, Math.ceil(r.party.Curtis.maxHp / 2));
  assert.strictEqual(r.party.Curtis.status.length, 0);
  assert.strictEqual(r.won, undefined);
});

// ---- event scenes: the party votes, the best-suited voter rolls ----
const eventCamp = (dc, win, fail, pickers = {Curtis: 'fighter', Laura: 'rogue'}) => {
  const c = S.newCampaign(ROOM, pickers);
  c.combat = false;
  c.scene = {kind: 'event', id: 'x', title: 'X', text: 'x', choices: [
    {id: 'go', text: 'Go', stat: 'might', dc, win, fail}, {id: 'lie', text: 'Lie', lie: true, stat: 'charm', dc, win, fail}]};
  return c;
};
test('an event resolves with the winning choice and applies a win to everyone', () => {
  const c = eventCamp(0, {text: 'Nice.', hp: 5}, {text: 'Ow.', hp: -5});
  c.party.Curtis.hp = 10; c.party.Laura.hp = 10;
  const r = S.resolveRound(c, {Curtis: {act: 'go'}, Laura: {act: 'go'}}, ROOM + '|1', NOW).camp;
  assert.strictEqual(r.phase, 'result');
  assert.strictEqual(r.party.Curtis.hp, 15);
  assert.strictEqual(r.party.Laura.hp, 15);
});
test('a failed check applies the failure and can down the party', () => {
  const c = eventCamp(99, {text: 'Nice.'}, {text: 'Ow.', hp: -999});
  const r = S.resolveRound(c, {Curtis: {act: 'go'}}, ROOM + '|1', NOW).camp;
  assert.strictEqual(r.phase, 'over');
  assert.strictEqual(r.won, false);
});
test('the voter with the best stat makes the roll and is named in the log', () => {
  const c = eventCamp(0, {text: 'Nice.'}, {text: 'Ow.'}, {Curtis: 'fighter', Laura: 'wizard'});
  const r = S.resolveRound(c, {Curtis: {act: 'go'}, Laura: {act: 'go'}}, ROOM + '|1', NOW);
  assert.ok(/Curtis tries/.test(r.log.join(' ')));
});
test('a rest choice clears a Plague Mend bite and heals a quarter', () => {
  const c = eventCamp(0, {text: 'Sleep.', rest: true}, {text: 'x'});
  c.party.Laura.bite = {until: NOW + 100}; c.party.Laura.status = ['bitten']; c.party.Laura.hp = 1;
  const r = S.resolveRound(c, {Laura: {act: 'go'}}, ROOM + '|1', NOW).camp;
  assert.strictEqual(r.party.Laura.bite, null);
  assert.strictEqual(r.party.Laura.hp, 1 + Math.ceil(r.party.Laura.maxHp / 4));
});
test('Uthred\'s lie vote does not count; the others carry on', () => {
  const c = eventCamp(0, {text: 'Fine.', gold: 7}, {text: 'x'}, {Adam: 'uthred', Laura: 'rogue'});
  const r = S.resolveRound(c, {Adam: {act: 'lie'}, Laura: {act: 'go'}}, ROOM + '|1', NOW);
  assert.ok(/oath/i.test(r.log.join(' ')));
  assert.strictEqual(r.camp.gold, 7);
});
test('a loot tile pays out its item to the party', () => {
  const c = party(); c.chapter = 2; c.path = ['e']; c.step = 1; c.scene = S.drawScene(c, ROOM);
  const r = S.resolveRound(c, {Curtis: {act: 'take'}}, ROOM + '|1', NOW).camp;
  assert.strictEqual(r.gold, 5);
  assert.ok(r.party.Curtis.items.includes('loot1'));
});

test('a water tile marks its scene so the manatee can crush', () => {
  const c = party(); c.chapter = 2; c.path = ['f']; c.step = 1;
  S.TILES.find(t => t.id === 'f').water = true;
  assert.strictEqual(S.drawScene(c, ROOM).water, true);
  delete S.TILES.find(t => t.id === 'f').water;
  assert.ok(!S.drawScene(c, ROOM).water);
});

test('ordinary encounters get tougher in later chapters', () => {
  const at = chapter => { const c = party(); c.chapter = chapter; c.path = ['a']; c.step = 1; return S.drawScene(c, ROOM).enemies[0]; };
  assert.ok(at(5).hp > at(1).hp);
  assert.ok(at(5).atk > at(1).atk);
  assert.strictEqual(at(1).hp, 10);
});
test('boss stats are not scaled by chapter', () => {
  const c = party(); c.chapter = 5; c.path = ['d']; c.step = 1;
  assert.strictEqual(S.drawScene(c, ROOM).enemies[0].hp, 50);
});
