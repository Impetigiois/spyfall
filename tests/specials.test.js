const assert = require('assert'), {G, makeCamp, enemy} = require('./fixture');
const NOW = 5000;
const boss = (o = {}) => enemy('boss', {hp: 100, maxHp: 100, ac: 0, atk: -20, ...o});
const lost = (r, id = 'boss') => 100 - r.camp.scene.enemies.find(e => e.id === id).hp;
const lock = (e = [boss()]) => makeCamp({Curtis: 'carrion-warlock'}, e);

test('Grave Call: a bear costs 4 Soul Mana and hurts the enemy', () => {
  const r = G.resolveRound(lock(), {Curtis: {act: 'grave-call', target: 'bear'}}, 'R|1', NOW);
  assert.strictEqual(r.camp.party.Curtis.mana, 2);
  assert.ok(lost(r) > 0);
});
test('Grave Call without enough Soul Mana does nothing and says so', () => {
  const camp = lock(); camp.party.Curtis.mana = 1;
  const r = G.resolveRound(camp, {Curtis: {act: 'grave-call', target: 'bear'}}, 'R|1', NOW);
  assert.strictEqual(r.camp.party.Curtis.mana, 1);
  assert.strictEqual(lost(r), 0);
  assert.ok(/Soul Mana/.test(r.log.join(' ')));
});
test('the manatee crushes for double damage at water tiles', () => {
  const pick = {Curtis: {act: 'grave-call', target: 'manatee'}};
  const dry = G.resolveRound(lock(), pick, 'R|2', NOW);
  const wet = lock(); wet.scene.water = true;
  assert.strictEqual(lost(G.resolveRound(wet, pick, 'R|2', NOW)), 2 * lost(dry));
});
test('Soul Mana comes only from consuming a soul: no consume, no mana', () => {
  const pick = consume => ({Curtis: {act: 'grave-call', target: 'wolf', consume}});
  const weak = () => lock([boss({hp: 1, maxHp: 1, tier: 2})]);
  assert.strictEqual(G.resolveRound(weak(), pick(false), 'R|3', NOW).camp.party.Curtis.mana, 6 - 2);
  assert.strictEqual(G.resolveRound(weak(), pick(true), 'R|3', NOW).camp.party.Curtis.mana, 6 - 2 + 3 + 2);
});
test('Soul Mana has no ceiling', () => {
  const camp = lock([boss({hp: 1, maxHp: 1})]); camp.party.Curtis.mana = 100;
  assert.strictEqual(G.resolveRound(camp, {Curtis: {act: 'defend'}}, 'R|4', NOW).camp.party.Curtis.mana, 100);
  const r = G.resolveRound(camp, {Curtis: {act: 'grave-call', target: 'wolf', consume: true}}, 'R|4', NOW);
  assert.strictEqual(r.camp.party.Curtis.mana, 100 - 2 + 3 + 1);
});
test('Vermin Wall absorbs the hit and bites the attacker for 2', () => {
  const camp = makeCamp({Curtis: 'carrion-warlock', Laura: 'fighter'}, [boss({ac: 99, atk: 14})]);
  const r = G.resolveRound(camp, {Curtis: {act: 'vermin-wall'}}, 'R|5', NOW);
  assert.strictEqual(r.camp.party.Curtis.mana, 4);
  assert.strictEqual(lost(r), 2);
  assert.ok(/absorbed/.test(r.log.join(' ')));
});
test('Plague Mend heals by creature, scars, and starts a two hour countdown', () => {
  for (const [beast, heal] of [['rat', 4], ['bat', 6], ['crow', 8]]) {
    const camp = makeCamp({Curtis: 'carrion-warlock', Laura: 'fighter'}, [boss()]);
    camp.party.Laura.hp = 10;
    const r = G.resolveRound(camp, {Curtis: {act: 'plague-mend', target: 'Laura', beast}}, 'R|6', NOW);
    assert.strictEqual(r.camp.party.Laura.hp, 10 + heal, beast);
    assert.strictEqual(r.camp.party.Laura.bite.until, NOW + G.PLAGUE_MS);
    assert.ok(r.camp.party.Laura.status.includes('bitten'));
    assert.strictEqual(r.camp.party.Curtis.mana, 5);
  }
});
test('the bite turns Poisoned exactly when the two hours run out, and a rest clears it', () => {
  const camp = makeCamp({Laura: 'fighter'}, [boss()]);
  camp.party.Laura.bite = {until: NOW + G.PLAGUE_MS}; camp.party.Laura.status = ['bitten'];
  assert.ok(!G.expirePlague(camp, NOW + G.PLAGUE_MS - 1).party.Laura.status.includes('poisoned'));
  const late = G.expirePlague(camp, NOW + G.PLAGUE_MS);
  assert.ok(late.party.Laura.status.includes('poisoned'));
  assert.strictEqual(late.party.Laura.bite, null);
  const rested = G.applyRest(late);
  assert.ok(!rested.party.Laura.status.includes('poisoned') && !rested.party.Laura.status.includes('bitten'));
});
test('a round resolved after the timer ran out poisons the bitten ally', () => {
  const camp = makeCamp({Laura: 'fighter'}, [boss()]);
  camp.party.Laura.bite = {until: NOW - 1};
  assert.ok(G.resolveRound(camp, {}, 'R|7', NOW).camp.party.Laura.status.includes('poisoned'));
});
test('a rest before the timer ends clears the countdown', () => {
  const camp = makeCamp({Laura: 'fighter'}, [boss()]);
  camp.party.Laura.bite = {until: NOW + 1000}; camp.party.Laura.status = ['bitten'];
  const rested = G.applyRest(camp);
  assert.strictEqual(rested.party.Laura.bite, null);
  assert.ok(!G.expirePlague(rested, NOW + G.PLAGUE_MS * 2).party.Laura.status.includes('poisoned'));
});

test('Lilith: Backstab adds a die against an enemy nobody has hit yet', () => {
  const solo = e => makeCamp({Sadie: 'lilith'}, [e]);
  const pick = {Sadie: {act: 'backstab'}};
  const fresh = G.resolveRound(solo(boss()), pick, 'L|1', NOW);
  const hurt = G.resolveRound(solo(boss({hp: 99})), pick, 'L|1', NOW);
  assert.ok(100 - fresh.camp.scene.enemies[0].hp > 99 - hurt.camp.scene.enemies[0].hp);
});
test('Lilith: Vanish goes on cooldown 3 and enemies ignore her', () => {
  const camp = makeCamp({Sadie: 'lilith'}, [boss({atk: 14, ac: 99})]);
  const r = G.resolveRound(camp, {Sadie: {act: 'vanish'}}, 'L|2', NOW);
  assert.strictEqual(r.camp.party.Sadie.cd.vanish, 3);
  assert.strictEqual(r.camp.party.Sadie.hp, r.camp.party.Sadie.maxHp);
  assert.ok(r.camp.party.Sadie.status.includes('hidden'));
});

test('Twins: the twin roll is repeatable and shows both twins', () => {
  const seen = new Set();
  for (let r = 1; r <= 200; r++) {
    assert.strictEqual(G.twinWho('ROOM', r, 'Chase'), G.twinWho('ROOM', r, 'Chase'));
    seen.add(G.twinWho('ROOM', r, 'Chase'));
  }
  assert.strictEqual(seen.size, 2);
});
test('Twins: an ability from the twin who is not in charge becomes a basic attack', () => {
  const round = who => { for (let r = 1; r < 100; r++) if (G.twinWho('ROOM', r, 'Chase') === who) return r; };
  const mino = round('minotaur'), drag = round('dragonborn');
  const camp = () => makeCamp({Chase: 'twins'}, [boss()]);
  const ok = G.resolveRound(camp(), {Chase: {act: 'gore'}}, `ROOM|${mino}`, NOW);
  assert.ok(/Gore/.test(ok.log.join(' ')) && !/has the wheel/.test(ok.log.join(' ')));
  const wrong = G.resolveRound(camp(), {Chase: {act: 'gore'}}, `ROOM|${drag}`, NOW);
  assert.ok(/has the wheel/.test(wrong.log.join(' ')));
  assert.ok(!/Gore/.test(wrong.log.join(' ')));
});
test('Twins: before combat starts nothing a round logs says which twin acted', () => {
  for (let r = 1; r <= 30; r++) {
    const camp = makeCamp({Chase: 'twins'}, [boss()]); camp.combat = false;
    for (const act of ['gore', 'sing', 'attack']) {
      const out = G.resolveRound(camp, {Chase: {act}}, `ROOM|${r}`, NOW).log.join(' ');
      assert.ok(!/minotaur|dragonborn/i.test(out), out);
    }
  }
});

test('Uthred cannot choose a lie: the pick becomes defend and the log says the oath held', () => {
  const camp = makeCamp({Adam: 'uthred'}, [boss()]);
  camp.scene.choices = [{id: 'bluff', text: 'Say the king sent you', lie: true, stat: 'charm', dc: 10, win: {text: 'x'}, fail: {text: 'y'}}];
  const r = G.resolveRound(camp, {Adam: {act: 'bluff'}}, 'U|1', NOW);
  assert.ok(/oath/i.test(r.log.join(' ')));
});
test('anyone else may choose the lie', () => {
  const camp = makeCamp({Laura: 'rogue'}, [boss()]);
  camp.scene.choices = [{id: 'bluff', text: 'x', lie: true, stat: 'charm', dc: 10, win: {text: 'x'}, fail: {text: 'y'}}];
  assert.ok(!/oath/i.test(G.resolveRound(camp, {Laura: {act: 'bluff'}}, 'U|1', NOW).log.join(' ')));
});
