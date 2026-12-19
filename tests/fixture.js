const {load} = require('./load');
const G = load(['barcadia.js', 'barcadia-heroes.js']);
const GS = load(['barcadia.js', 'barcadia-heroes.js', 'tests/stub-content.js']);

const member = heroId => {
  const h = G.HEROES.find(x => x.id === heroId);
  return {hero: heroId, hp: h.hp, maxHp: h.hp, mana: heroId === 'carrion-warlock' ? 6 : 0, shield: 0,
    status: [], cd: {}, items: [], bite: null};
};
const enemy = (id, o = {}) => ({id, name: id, hp: 10, maxHp: 10, atk: 2, ac: 10, tier: 1, ...o});
// players: {Name: heroId}; enemies: Enemy[]
function makeCamp(players, enemies = [enemy('rat')], scene = {}){
  return {chapter: 1, step: 1, path: [], phase: 'scene', combat: true, log: [], won: undefined,
    party: Object.fromEntries(Object.entries(players).map(([p, h]) => [p, member(h)])),
    scene: {kind: 'combat', id: 'test', title: 'Test', text: 'x', enemies, ...scene}};
}
module.exports = {G, GS, makeCamp, enemy, member};
