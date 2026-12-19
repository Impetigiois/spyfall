// Tiny stand-in story and decks for engine tests (the real ones come from barcadia-story.js / barcadia-cards.js).
const foe = (id, hp, o = {}) => ({id, name: id, hp, maxHp: hp, atk: 3, ac: 12, tier: 1, ...o});
const ch = (id, text, dc, win, fail) => ({id, text, stat: 'might', dc, win, fail});
const CHAPTERS = [
  {id: 'c1', title: 'One', intro: 'i', outro: 'o', tiles: ['a', 'b', 'c', 'd'], boss: 'd'},
  {id: 'c2', title: 'Two', intro: 'i', outro: 'o', tiles: ['e', 'f'], boss: 'f'},
];
const TILES = [
  {id: 'a', title: 'Door', text: 'A door.', kind: 'combat', next: ['b', 'c']},
  {id: 'b', title: 'Jukebox', text: 'A jukebox.', kind: 'event', next: ['d']},
  {id: 'c', title: 'Bunks', text: 'Bunks.', kind: 'rest', next: ['d']},
  {id: 'd', title: 'Ogre', text: 'An ogre.', kind: 'boss', next: [], enemies: [foe('ogre', 50, {tier: 3})]},
  {id: 'e', title: 'Chest', text: 'A chest.', kind: 'loot', next: ['f']},
  {id: 'f', title: 'Dragon', text: 'A dragon.', kind: 'boss', next: [], enemies: [foe('dragon', 80, {tier: 3})]},
];
const ENCOUNTERS = [1, 2, 3].map(n => ({id: 'enc' + n, kind: 'combat', title: 'Rats ' + n, text: 'Rats.', enemies: [foe('rat' + n, 10)]}));
const HAZARDS = [{id: 'haz1', kind: 'hazard', title: 'Pit', text: 'A pit.', choices: [ch('jump', 'Jump', 5, {text: 'ok'}, {text: 'ow', hp: -3})]}];
const EVENTS = [{id: 'ev1', kind: 'event', title: 'Jukebox', text: 'It plays.', choices: [ch('kick', 'Kick it', 5, {text: 'ok'}, {text: 'ow', hp: -3})]}];
const LOOT = [{id: 'loot1', name: 'Gold tooth', text: 'Shiny.', effect: {text: 'You pocket it.', gold: 5}}];
const COMPLICATIONS = [{id: 'comp1', kind: 'event', title: 'Bad luck', text: 'Ugh.', choices: [ch('shrug', 'Shrug', 0, {text: 'fine'}, {text: 'no'})]}];
