// Barcadia rules engine. Plain globals, no DOM, so Node can test it.
// Relies on rng() and shuffled() from index.html.

const roll = (seed, sides) => 1 + Math.floor(rng(seed)() * sides);
const d20 = (seed, mod) => { const die = roll(seed, 20); return {die, total: die + mod}; };

// ---- Round resolution ----
// Camp: {chapter, step, path, party: {[player]: Member}, scene, phase, log, combat, won, rest}
// Member: {hero, hp, maxHp, mana, shield, thorns?, buff?, status[], cd{}, items[], bite}
// Seeds look like `${room}|${round}`; every roll is derived from it, so a reload gives the same dice.
const BASE_MANA = 6, PLAGUE_MS = 2 * 60 * 60 * 1000, SOUL_GAIN = 3;
const PLAGUE_HEAL = {rat: 4, bat: 6, crow: 8}, BEAST_COST = {wolf: 2, owl: 2, bear: 4, manatee: 3};

const clone = x => JSON.parse(JSON.stringify(x));
const heroOf = m => HEROES.find(h => h.id === m.hero);
const aliveMembers = camp => Object.keys(camp.party).filter(p => camp.party[p].hp > 0);
const aliveEnemies = camp => (camp.scene?.enemies || []).filter(e => e.hp > 0);
const dice = (seed, [n, sides, bonus]) => { let t = bonus; for (let i = 0; i < n; i++) t += roll(seed + '|die' + i, sides); return t; };
const hitBonus = m => Math.max(heroOf(m).stats.might, heroOf(m).stats.wits) + (m.buff?.bonus || 0);
const twinWho = (room, round, player) => roll(`${room}|${round}|twin|${player}`, 2) === 1 ? 'minotaur' : 'dragonborn';
const twinOf = (ctx, p) => roll(`${ctx.seed}|twin|${p}`, 2) === 1 ? 'minotaur' : 'dragonborn';
// The twin in charge is only named once combat has started.
const nameOf = (ctx, p) => ctx.camp.combat && ctx.camp.party[p].hero === 'twins' ? `${p} (the ${twinOf(ctx, p)})` : p;
const downIfDead = (ctx, p) => {
  const m = ctx.camp.party[p];
  if (m.hp <= 0 && !m.status.includes('down')) { m.status.push('down'); ctx.log.push(`${p} goes down.`); }
};

function legalActions(camp, player){
  const m = camp.party[player];
  if (!m || m.hp <= 0) return [];
  const abilities = heroOf(m).abilities.filter(a => !(m.cd[a.id] > 0) && (a.cost || 0) <= m.mana).map(a => ({act: a.id}));
  return [{act: 'attack'}, {act: 'defend'}, ...abilities];
}

// Damage one enemy. opts: {auto: always hits, mult: damage multiplier}
function strike(ctx, p, foe, label, power, opts = {}){
  const m = ctx.camp.party[p], hidden = m.status.includes('hidden'), mod = hitBonus(m);
  const r = d20(`${ctx.seed}|atk|${p}|${label}|${foe.id}`, mod), who = nameOf(ctx, p);
  if (hidden) m.status = m.status.filter(s => s !== 'hidden');
  if (!opts.auto && !hidden && r.total < foe.ac) return ctx.log.push(`${who} misses ${foe.name} (rolled ${r.die}+${mod}).`);
  const dmg = (dice(`${ctx.seed}|dmg|${p}|${label}|${foe.id}`, power) + (m.buff?.bonus || 0)) * (opts.mult || 1);
  foe.hp = Math.max(0, foe.hp - dmg);
  ctx.log.push(`${who} hits ${foe.name} for ${dmg}${foe.hp ? '' : ' and it falls'}.`);
}

const pay = (ctx, p, cost, what) => {
  const m = ctx.camp.party[p];
  if (m.mana >= cost) { m.mana -= cost; return true; }
  ctx.failed = true; ctx.log.push(`${p} does not have the Soul Mana for ${what} (needs ${cost}).`);
  return false;
};

// Per-hero rules. pick(): may replace what the player chose. ability(): return true when it handled the ability.
const HOOKS = {
  'carrion-warlock': {
    ability(ctx, p, pick, a, foe){
      if (a.id === 'grave-call') {
        const beast = pick.beast || pick.target, cost = BEAST_COST[beast];
        if (!cost) { ctx.failed = true; ctx.log.push(`${p} must name a beast: wolf, owl, bear or manatee.`); return true; }
        if (!pay(ctx, p, cost, `a ${beast}`)) return true;
        if (pick.consume) ctx.consumers.add(p);
        const target = aliveEnemies(ctx.camp).find(e => e.id === pick.foe) || foe;
        ctx.log.push(`A spectral ${beast} lunges.`);
        strike(ctx, p, target, 'grave-call', beast === 'bear' ? [3, 6, 2] : a.power,
          {auto: true, mult: beast === 'manatee' && ctx.camp.scene.water ? 2 : 1});
        if (beast === 'wolf' || beast === 'manatee') target.stunned = true;
        if (beast === 'owl') target.atk -= 3;
        return true;
      }
      if (a.id === 'plague-mend') {
        const beast = pick.beast || 'rat', ally = ctx.camp.party[pick.target] || ctx.camp.party[p];
        if (!pay(ctx, p, a.cost, 'a Plague Mend')) return true;
        ally.hp = Math.min(ally.maxHp, ally.hp + PLAGUE_HEAL[beast]);
        ally.status = ally.status.filter(s => s !== 'down');
        if (!ally.status.includes('bitten')) ally.status.push('bitten');
        ally.bite = {until: ctx.now + PLAGUE_MS};
        ctx.log.push(`A dead ${beast} bites ${pick.target || p}: ${PLAGUE_HEAL[beast]} health restored. Find a rest within 2 hours or the bite turns poisonous.`);
        return true;
      }
    },
  },
  lilith: {
    ability(ctx, p, pick, a, foe){
      if (a.id === 'backstab') { strike(ctx, p, foe, 'backstab', foe.hp === foe.maxHp ? [4, 6, 3] : a.power); return true; }
      if (a.id === 'vanish') { ctx.camp.party[p].status.push('hidden'); ctx.log.push('Lilith slips into the shadows.'); return true; }
    },
  },
  uthred: {
    pick(ctx, p, pick){
      if (!ctx.camp.scene.choices?.find(c => c.id === pick.act)?.lie) return pick;
      ctx.log.push(`${p}'s oath holds: Uthred will not lie.`);
      return {act: 'defend'};
    },
  },
  twins: {
    pick(ctx, p, pick){
      const a = heroOf(ctx.camp.party[p]).abilities.find(x => x.id === pick.act), who = twinOf(ctx, p);
      if (!a?.twin || a.twin === who) return pick;
      ctx.log.push(ctx.camp.combat ? `${p}: the ${who} has the wheel, so it is a basic attack instead.` : `${p}'s plan falls through. A basic attack it is.`);
      return {act: 'attack', target: pick.target};
    },
  },
};

function useAbility(ctx, p, pick, a){
  const {camp} = ctx, m = camp.party[p], foes = aliveEnemies(camp);
  const foe = foes.find(e => e.id === pick.target) || foes[0], ally = camp.party[pick.target] || m;
  const everyone = () => aliveMembers(camp).map(n => camp.party[n]);
  ctx.failed = false;
  ctx.log.push(`${nameOf(ctx, p)} uses ${a.name}.`);
  if (!HOOKS[m.hero]?.ability?.(ctx, p, pick, a, foe)) {
    if (a.cost && !pay(ctx, p, a.cost, a.name)) return;
    if (a.kind === 'attack') for (const f of a.target === 'all' ? foes : [foe]) strike(ctx, p, f, a.id, a.power);
    else if (a.kind === 'summon') strike(ctx, p, foe, a.id, a.power, {auto: true});
    else if (a.kind === 'heal') {
      const amount = dice(`${ctx.seed}|heal|${p}`, a.power), who = a.target === 'self' ? m : ally;
      who.hp = Math.min(who.maxHp, who.hp + amount);
      who.status = who.status.filter(s => s !== 'down');
      ctx.log.push(`${amount} health restored.`);
    } else if (a.kind === 'guard') {
      const amount = dice(`${ctx.seed}|guard|${p}`, a.power);
      for (const w of a.target === 'all' ? everyone() : [a.target === 'self' ? m : ally]) { w.shield += amount; if (a.thorns) w.thorns = a.thorns; }
      ctx.log.push(`${amount} damage will be absorbed.`);
    } else if (a.kind === 'buff') {
      if (a.target === 'enemy') foe.ac = Math.max(0, foe.ac - a.power[2]);
      else for (const w of a.target === 'all' ? everyone() : [m]) w.buff = {bonus: a.power[2], rounds: 3};
    } else if (a.target === 'enemy') { foe.stunned = true; ctx.log.push(`${foe.name} loses its turn.`); }
  }
  if (a.cd && !ctx.failed) { m.cd[a.id] = a.cd; ctx.used.add(a.id); }
}

function act(ctx, p, rawPick){
  const {camp} = ctx, m = camp.party[p], h = heroOf(m);
  const pick = HOOKS[m.hero]?.pick?.(ctx, p, rawPick) || rawPick;
  const a = h.abilities.find(x => x.id === pick.act);
  if (a && m.cd[a.id] > 0) ctx.log.push(`${a.name} is not ready.`);
  // Anything unknown, or not ready, becomes a defend. A short ability reports its own cost problem.
  if (pick.act === 'defend' || (!a && pick.act !== 'attack') || (a && m.cd[a.id] > 0)) { ctx.defending.add(p); return ctx.log.push(`${p} defends.`); }
  if (a) return useAbility(ctx, p, pick, a);
  const foes = aliveEnemies(camp);
  strike(ctx, p, foes.find(e => e.id === pick.target) || foes[0], 'basic', [1, 6, h.stats.might]);
}

function enemyTurn(ctx, e){
  const {camp} = ctx, targets = aliveMembers(camp).filter(p => !camp.party[p].status.includes('hidden'));
  if (!targets.length || e.stunned) return;
  const p = targets[roll(`${ctx.seed}|etarget|${e.id}`, targets.length) - 1], m = camp.party[p];
  const r = d20(`${ctx.seed}|eatk|${e.id}`, e.atk);
  if (r.total < 10 + heroOf(m).speed) return ctx.log.push(`${e.name} swings at ${p} and misses.`);
  let dmg = roll(`${ctx.seed}|edmg|${e.id}`, 6) + e.atk;
  if (ctx.defending.has(p)) dmg = Math.floor(dmg / 2);
  const absorbed = Math.min(m.shield, dmg);
  m.shield -= absorbed; dmg -= absorbed;
  m.hp = Math.max(0, m.hp - dmg);
  ctx.log.push(`${e.name} hits ${p} for ${dmg}${absorbed ? ` (${absorbed} absorbed)` : ''}.`);
  if (absorbed && m.thorns) { e.hp = Math.max(0, e.hp - m.thorns); ctx.log.push(`The swarm bites ${e.name} for ${m.thorns}.`); }
  downIfDead(ctx, p);
}

// Anyone whose bite timer has run out turns Poisoned.
function expirePlague(input, now){
  const camp = clone(input);
  for (const m of Object.values(camp.party)) {
    if (m.bite && m.bite.until <= now) { if (!m.status.includes('poisoned')) m.status.push('poisoned'); m.bite = null; }
  }
  return camp;
}

// A rest clears bites and poison, revives the downed and heals a quarter of max HP.
function applyRest(input){
  const camp = clone(input);
  for (const m of Object.values(camp.party)) {
    const down = m.hp <= 0, heal = Math.ceil(m.maxHp / 4);
    m.hp = down ? heal : Math.min(m.maxHp, m.hp + heal);
    m.bite = null; m.shield = 0; m.cd = {}; delete m.buff; delete m.thorns;
    m.status = m.status.filter(s => !['poisoned', 'bitten', 'down', 'hidden'].includes(s));
  }
  camp.rest = true;
  return camp;
}

function resolveFight(ctx, picks){
  const {camp, seed} = ctx;
  const before = Object.fromEntries((camp.scene.enemies || []).map(e => [e.id, e.hp]));
  const init = p => d20(`${seed}|init|${p}`, heroOf(camp.party[p]).speed).total;
  const order = aliveMembers(camp).sort((a, b) => init(b) - init(a) || a.localeCompare(b));
  for (const p of order) {
    if (!aliveEnemies(camp).length) break;
    act(ctx, p, picks[p] || {act: 'defend'});
  }
  for (const e of camp.scene.enemies || []) {
    const eater = [...ctx.consumers].find(p => camp.party[p].hp > 0);
    if (before[e.id] > 0 && e.hp <= 0 && eater) {
      camp.party[eater].mana += SOUL_GAIN + e.tier;
      ctx.log.push(`${eater} consumes the soul of ${e.name}: +${SOUL_GAIN + e.tier} Soul Mana.`);
    }
  }
  for (const e of aliveEnemies(camp)) enemyTurn(ctx, e);
  for (const [p, m] of Object.entries(camp.party)) {
    m.shield = 0; delete m.thorns;
    if (m.hp > 0 && m.status.includes('poisoned')) { m.hp = Math.max(1, m.hp - 2); ctx.log.push(`Poison burns ${p} for 2.`); }
    for (const id of Object.keys(m.cd)) if (!ctx.used.has(id)) m.cd[id] = Math.max(0, m.cd[id] - 1);
    if (m.buff && --m.buff.rounds <= 0) delete m.buff;
  }
  for (const e of camp.scene.enemies || []) delete e.stunned;
}

// Event scenes: everyone votes for a choice; the voter best suited to it rolls once for the party.
function branchWinner(votes, options, seed){
  const tally = Object.fromEntries(options.map(o => [o, 0]));
  for (const v of Object.values(votes)) if (v in tally) tally[v]++;
  const top = Math.max(...Object.values(tally)), tied = options.filter(o => tally[o] === top);
  return tied[roll(seed + '|branch', tied.length) - 1];
}

function applyEffect(ctx, e, roller){
  const {camp} = ctx;
  if (e.rest) { const rested = applyRest(camp); camp.party = rested.party; camp.rest = true; }
  for (const p of aliveMembers(camp)) {
    const m = camp.party[p];
    if (e.hp) { m.hp = Math.max(0, Math.min(m.maxHp, m.hp + e.hp)); downIfDead(ctx, p); }
    if (e.mana && m.hero === 'carrion-warlock') m.mana += e.mana;
  }
  if (e.gold) camp.gold = (camp.gold || 0) + e.gold;
  if (e.item && !camp.party[roller].items.includes(e.item)) camp.party[roller].items.push(e.item);
}

function resolveEvent(ctx, picks){
  const {camp, seed} = ctx, scene = camp.scene, living = aliveMembers(camp), votes = {};
  for (const p of living) {
    if (!picks[p]) continue;
    const pick = HOOKS[camp.party[p].hero]?.pick?.(ctx, p, picks[p]) || picks[p];
    if (scene.choices.some(c => c.id === pick.act)) votes[p] = pick.act;
  }
  const winner = branchWinner(votes, scene.choices.map(c => c.id), seed + '|choice');
  const choice = scene.choices.find(c => c.id === winner);
  const stat = p => heroOf(camp.party[p]).stats[choice.stat];
  const voters = Object.keys(votes).filter(p => votes[p] === winner);
  const roller = (voters.length ? voters : living).sort((a, b) => stat(b) - stat(a) || a.localeCompare(b))[0];
  const r = d20(`${seed}|check|${choice.id}`, stat(roller)), ok = r.total >= choice.dc, effect = ok ? choice.win : choice.fail;
  ctx.log.push(`${roller} tries to ${choice.text.toLowerCase()} (rolled ${r.die}+${stat(roller)} vs ${choice.dc}): ${ok ? 'success' : 'failure'}. ${effect.text}`);
  applyEffect(ctx, effect, roller);
}

function resolveRound(input, picks, seed, now){
  const camp = expirePlague(input, now);
  const ctx = {camp, seed, now, log: [], used: new Set(), defending: new Set(), consumers: new Set(), failed: false};
  const event = !(camp.scene.enemies || []).length && camp.scene.choices;
  if (event) resolveEvent(ctx, picks); else resolveFight(ctx, picks);
  if (!aliveMembers(camp).length) { camp.phase = 'over'; camp.won = false; }
  else if (event || !aliveEnemies(camp).length) camp.phase = 'result';
  camp.log = ctx.log;
  return {camp, log: ctx.log};
}

// ---- Campaign flow ----
// Needs CHAPTERS, TILES, ENCOUNTERS, HAZARDS, EVENTS, LOOT, COMPLICATIONS (story and card files).
const tileOf = camp => TILES.find(t => t.id === camp.path[camp.path.length - 1]);
// Bigger parties get tougher enemies; ordinary encounters also toughen by chapter (bosses are already tuned per chapter).
const scaleEnemies = (enemies, n, chapter = 1) => enemies.map(e => {
  const hp = Math.round(e.hp * (1 + 0.15 * Math.max(0, n - 4)) * (1 + 0.12 * (chapter - 1)));
  return {...e, hp, maxHp: hp, atk: e.atk + Math.floor((chapter - 1) / 2)};
});

function pickScene(camp, room){
  const tile = tileOf(camp), n = Object.keys(camp.party).length, seed = `${room}|${camp.chapter}|${camp.step}`;
  const base = {id: tile.id, tile: tile.id, kind: tile.kind, title: tile.title, text: tile.text};
  const from = (name, deck) => shuffled(deck, `${room}|deck|${name}`)[((camp.chapter - 1) * 12 + camp.step - 1) % deck.length];
  const oneChoice = (id, text, win, fail) => [{id, text, stat: 'wits', dc: 0, win, fail}];
  if (tile.kind === 'rest') return {...base, choices: oneChoice('rest', 'Take a rest', {text: 'You sleep like the dead, which is fitting. Wounds close and poisons fade.', rest: true}, {text: ''})};
  if (tile.kind === 'boss') return {...base, enemies: scaleEnemies(tile.enemies, n)};
  if (tile.kind === 'loot') {
    const item = from('loot', LOOT);
    return {...base, title: item.name, text: `${tile.text} ${item.text}`, choices: oneChoice('take', 'Take it', {...item.effect, item: item.id}, item.effect)};
  }
  const pool = tile.pool || (tile.kind === 'combat' ? 'encounters' : tile.kind === 'hazard' ? 'hazards' : 'events');
  const name = pool !== 'encounters' && roll(`${seed}|complication`, 6) === 1 ? 'complications' : pool;
  const deck = {encounters: ENCOUNTERS, hazards: HAZARDS, events: EVENTS, complications: COMPLICATIONS}[name];
  const card = from(name, deck), scene = {...card, tile: tile.id, text: `${tile.text} ${card.text}`};
  if (scene.enemies) scene.enemies = scaleEnemies(card.enemies, n, camp.chapter);
  return scene;
}

function drawScene(camp, room = camp.room){
  const scene = pickScene(camp, room);
  if (tileOf(camp).water) scene.water = true;
  return scene;
}

function enter(camp, room){
  camp.scene = drawScene(camp, room);
  camp.combat = !!camp.scene.enemies?.length;
  camp.phase = 'scene';
  camp.log = [];
}

function newCampaign(room, picks){
  const players = Object.keys(picks), taken = new Set();
  if (players.length < 2 || players.length > 12) throw new Error('Barcadia is for 2 to 12 players.');
  const party = {};
  for (const p of players) {
    const h = HEROES.find(x => x.id === picks[p]);
    if (!h) throw new Error(`Unknown hero: ${picks[p]}`);
    if (taken.has(h.id)) throw new Error(`${h.name} is already taken.`);
    if (h.forPlayer && h.forPlayer !== p) throw new Error(`${h.name} belongs to ${h.forPlayer}.`);
    taken.add(h.id);
    party[p] = {hero: h.id, hp: h.hp, maxHp: h.hp, mana: h.id === 'carrion-warlock' ? BASE_MANA : 0, shield: 0, status: [], cd: {}, items: [], bite: null};
  }
  const camp = {room, chapter: 1, step: 1, path: [CHAPTERS[0].tiles[0]], party, scene: null, phase: 'scene', log: [], combat: false, gold: 0};
  enter(camp, room);
  return camp;
}

// Tiles the party can walk to next (more than one means they vote).
const branchOptions = camp => { const t = tileOf(camp); return camp.phase === 'over' || t.kind === 'boss' ? [] : t.next; };

function nextStep(input, vote, room = input.room){
  const camp = clone(input), tile = tileOf(camp);
  if (tile.id === CHAPTERS[camp.chapter - 1].boss) {
    if (camp.chapter >= CHAPTERS.length) { camp.phase = 'over'; camp.won = true; return camp; }
    camp.chapter++; camp.step = 1; camp.path = [CHAPTERS[camp.chapter - 1].tiles[0]];
  } else {
    const id = tile.next.includes(vote) ? vote : tile.next[roll(`${room}|${camp.chapter}|${camp.step}|branch`, tile.next.length) - 1];
    camp.path.push(id); camp.step++;
  }
  enter(camp, room);
  return camp;
}

// After a wipe: back to the start of the chapter at half HP.
function retryChapter(input){
  const camp = clone(input);
  for (const m of Object.values(camp.party)) {
    m.hp = Math.ceil(m.maxHp / 2); m.status = []; m.bite = null; m.shield = 0; m.cd = {}; delete m.buff; delete m.thorns;
    if (m.hero === 'carrion-warlock') m.mana = Math.max(m.mana, BASE_MANA);
  }
  camp.step = 1; camp.path = [CHAPTERS[camp.chapter - 1].tiles[0]]; delete camp.won;
  enter(camp, camp.room);
  return camp;
}
