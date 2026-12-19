// Barcadia rules engine. Plain globals, no DOM, so Node can test it.
// Relies on rng() and shuffled() from index.html.

const roll = (seed, sides) => 1 + Math.floor(rng(seed)() * sides);
const d20 = (seed, mod) => { const die = roll(seed, 20); return {die, total: die + mod}; };

// ---- Round resolution ----
// Camp: {chapter, step, path, party: {[player]: Member}, scene, phase, log, combat, won}
// Member: {hero, hp, maxHp, mana, shield, status[], cd{}, items[], bite}
const clone = x => JSON.parse(JSON.stringify(x));
const heroOf = m => HEROES.find(h => h.id === m.hero);
const aliveMembers = camp => Object.keys(camp.party).filter(p => camp.party[p].hp > 0);
const aliveEnemies = camp => (camp.scene?.enemies || []).filter(e => e.hp > 0);
const dice = (seed, [n, sides, bonus]) => { let t = bonus; for (let i = 0; i < n; i++) t += roll(seed + '|die' + i, sides); return t; };
const hitBonus = m => Math.max(heroOf(m).stats.might, heroOf(m).stats.wits) + (m.buff?.bonus || 0);
const defeat = (camp, m, p, log) => { if (m.hp <= 0 && !m.status.includes('down')) { m.status.push('down'); log.push(`${p} goes down.`); } };

function legalActions(camp, player){
  const m = camp.party[player];
  if (!m || m.hp <= 0) return [];
  const abilities = heroOf(m).abilities.filter(a => !(m.cd[a.id] > 0) && (a.cost || 0) <= m.mana).map(a => ({act: a.id}));
  return [{act: 'attack'}, {act: 'defend'}, ...abilities, ...m.items.map(i => ({act: 'item:' + i}))];
}

function strike(camp, p, seed, foe, label, power, log, autoHit){
  const m = camp.party[p], mod = hitBonus(m), r = d20(`${seed}|atk|${p}|${label}|${foe.id}`, mod);
  if (!autoHit && r.total < foe.ac) return log.push(`${p} misses ${foe.name} (rolled ${r.die}+${mod}).`);
  const dmg = dice(`${seed}|dmg|${p}|${label}|${foe.id}`, power) + (m.buff?.bonus || 0);
  foe.hp = Math.max(0, foe.hp - dmg);
  log.push(`${p} hits ${foe.name} for ${dmg}${foe.hp ? '' : ' and it falls'}.`);
}

function useAbility(camp, p, pick, a, seed, log, used, defending){
  const m = camp.party[p], foes = aliveEnemies(camp);
  const foe = foes.find(e => e.id === pick.target) || foes[0];
  const ally = camp.party[pick.target] || m, label = a.id;
  if (a.cd) m.cd[a.id] = a.cd, used.add(a.id);
  log.push(`${p} uses ${a.name}.`);
  if (a.kind === 'attack') for (const f of a.target === 'all' ? foes : [foe]) strike(camp, p, seed, f, label, a.power, log, false);
  else if (a.kind === 'summon') strike(camp, p, seed, foe, label, a.power, log, true);
  else if (a.kind === 'heal') {
    const amount = dice(`${seed}|heal|${p}`, a.power), who = a.target === 'self' ? m : ally;
    who.hp = Math.min(who.maxHp, who.hp + amount);
    who.status = who.status.filter(s => s !== 'down');
    log.push(`${amount} health restored.`);
  } else if (a.kind === 'guard') {
    const amount = dice(`${seed}|guard|${p}`, a.power);
    const who = a.target === 'all' ? aliveMembers(camp).map(n => camp.party[n]) : [a.target === 'self' ? m : ally];
    for (const w of who) w.shield += amount;
    log.push(`${amount} damage will be absorbed.`);
  } else if (a.kind === 'buff') {
    if (a.target === 'enemy') foe.ac = Math.max(0, foe.ac - a.power[2]);
    else for (const w of a.target === 'all' ? aliveMembers(camp).map(n => camp.party[n]) : [m]) w.buff = {bonus: a.power[2], rounds: 3};
  } else if (a.target === 'enemy') { foe.stunned = true; log.push(`${foe.name} loses its turn.`); }
}

function act(camp, p, pick, seed, log, used, defending){
  const m = camp.party[p], h = heroOf(m), a = h.abilities.find(x => x.id === pick.act);
  const legal = legalActions(camp, p).some(l => l.act === pick.act);
  if (pick.act === 'defend' || (!legal && pick.act !== 'attack')) { defending.add(p); return log.push(`${p} defends.`); }
  if (a) return useAbility(camp, p, pick, a, seed, log, used, defending);
  const foes = aliveEnemies(camp), foe = foes.find(e => e.id === pick.target) || foes[0];
  strike(camp, p, seed, foe, 'basic', [1, 6, h.stats.might], log, false);
}

function enemyTurn(camp, e, seed, log, defending){
  const targets = aliveMembers(camp).filter(p => !camp.party[p].status.includes('hidden'));
  if (!targets.length || e.stunned) return;
  const p = targets[roll(`${seed}|etarget|${e.id}`, targets.length) - 1], m = camp.party[p];
  const need = 10 + heroOf(m).speed, r = d20(`${seed}|eatk|${e.id}`, e.atk);
  if (r.total < need) return log.push(`${e.name} swings at ${p} and misses.`);
  let dmg = roll(`${seed}|edmg|${e.id}`, 6) + e.atk;
  if (defending.has(p)) dmg = Math.floor(dmg / 2);
  const absorbed = Math.min(m.shield, dmg);
  m.shield -= absorbed; dmg -= absorbed;
  m.hp = Math.max(0, m.hp - dmg);
  log.push(`${e.name} hits ${p} for ${dmg}${absorbed ? ` (${absorbed} absorbed)` : ''}.`);
  defeat(camp, m, p, log);
}

function resolveRound(input, picks, seed, now){
  const camp = clone(input), log = [], used = new Set(), defending = new Set();
  const init = p => d20(`${seed}|init|${p}`, heroOf(camp.party[p]).speed).total;
  const order = aliveMembers(camp).sort((a, b) => init(b) - init(a) || a.localeCompare(b));
  for (const p of order) {
    if (!aliveEnemies(camp).length) break;
    act(camp, p, picks[p] || {act: 'defend'}, seed, log, used, defending);
  }
  for (const e of aliveEnemies(camp)) enemyTurn(camp, e, seed, log, defending);
  for (const m of Object.values(camp.party)) {
    m.shield = 0;
    for (const id of Object.keys(m.cd)) if (!used.has(id)) m.cd[id] = Math.max(0, m.cd[id] - 1);
    if (m.buff && --m.buff.rounds <= 0) delete m.buff;
  }
  for (const e of camp.scene.enemies || []) delete e.stunned;
  if (!aliveMembers(camp).length) { camp.phase = 'over'; camp.won = false; }
  else if (!aliveEnemies(camp).length) camp.phase = 'result';
  camp.log = log;
  return {camp, log};
}
