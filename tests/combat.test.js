const assert = require('assert'), {G, makeCamp, enemy} = require('./fixture');
const NOW = 1000;
const two = (o = {}) => makeCamp({Curtis: 'fighter', Laura: 'rogue'}, [enemy('boss', {hp: 100, ac: 40, atk: 14, ...o})]);

test('resolveRound is repeatable and leaves its input alone', () => {
  const camp = two(), before = JSON.stringify(camp);
  const a = G.resolveRound(camp, {Curtis: {act: 'attack'}}, 'ABCD|1', NOW);
  const b = G.resolveRound(camp, {Curtis: {act: 'attack'}}, 'ABCD|1', NOW);
  assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
  assert.strictEqual(JSON.stringify(camp), before);
});
test('a missing pick defends: the hit that lands is halved, rounded down', () => {
  let checked = 0;
  for (let i = 0; i < 40 && checked < 3; i++) {
    const seed = 'S' + i, camp = two();
    const hit = G.resolveRound(camp, {Curtis: {act: 'attack'}, Laura: {act: 'attack'}}, seed, NOW).camp;
    const lost = hit.party.Curtis.maxHp - hit.party.Curtis.hp;
    if (!lost) continue;                       // the boss picked Laura this time
    const missing = G.resolveRound(camp, {Laura: {act: 'attack'}}, seed, NOW).camp;
    assert.strictEqual(missing.party.Curtis.maxHp - missing.party.Curtis.hp, Math.floor(lost / 2));
    checked++;
  }
  assert.ok(checked >= 3, 'never found a seed where the boss hit Curtis');
});
test('a defeated enemy drops to 0 HP and the scene moves to its result', () => {
  const camp = two({hp: 1, ac: 0, atk: 0});
  const r = G.resolveRound(camp, {Curtis: {act: 'attack'}, Laura: {act: 'attack'}}, 'K', NOW).camp;
  assert.strictEqual(r.scene.enemies[0].hp, 0);
  assert.strictEqual(r.phase, 'result');
});
test('a downed member has no legal actions and cannot act', () => {
  const camp = two();
  camp.party.Curtis.hp = 0; camp.party.Curtis.status = ['down'];
  assert.strictEqual(JSON.stringify(G.legalActions(camp, 'Curtis')), '[]');
  const r = G.resolveRound(camp, {Curtis: {act: 'attack'}}, 'K', NOW).camp;
  assert.strictEqual(r.scene.enemies[0].hp, 100);
});
test('an ability on cooldown is not offered; a used one goes on cooldown', () => {
  const camp = two();
  assert.ok(G.legalActions(camp, 'Curtis').some(a => a.act === 'shield-bash'));
  camp.party.Curtis.cd['shield-bash'] = 2;
  assert.ok(!G.legalActions(camp, 'Curtis').some(a => a.act === 'shield-bash'));
  const fresh = two();
  const used = G.resolveRound(fresh, {Curtis: {act: 'shield-bash'}}, 'K', NOW).camp;
  assert.strictEqual(used.party.Curtis.cd['shield-bash'], 2);
});
test('cooldowns count down by one each round', () => {
  const camp = two();
  camp.party.Curtis.cd['shield-bash'] = 2;
  const r = G.resolveRound(camp, {}, 'K', NOW).camp;
  assert.strictEqual(r.party.Curtis.cd['shield-bash'], 1);
});
test('the whole party going down ends the campaign scene as a defeat', () => {
  const camp = makeCamp({Curtis: 'wizard'}, [enemy('ogre', {hp: 100, ac: 40, atk: 40})]);
  camp.party.Curtis.hp = 1;
  const r = G.resolveRound(camp, {Curtis: {act: 'attack'}}, 'K', NOW).camp;
  assert.strictEqual(r.phase, 'over');
  assert.strictEqual(r.won, false);
});
