// Barcadia heroes. power = [dice, sides, bonus]. kind: attack | heal | guard | buff | summon | utility.
const A = (id, name, kind, target, power, text, extra = {}) => ({id, name, kind, target, power, text, ...extra});
const H = (id, name, cls, hp, speed, stats, blurb, abilities, extra = {}) =>
  ({id, name, cls, hp, speed, stats: {might: stats[0], wits: stats[1], charm: stats[2], nerve: stats[3]}, blurb, abilities, ...extra});

const HEROES = [
  // Named heroes: only their own player can pick them.
  H('carrion-warlock', 'The Carrion Warlock', 'Soul-Feeder', 30, 2, [1, 3, 1, 3],
    'Drinks souls the way other people drink ale. Surprisingly polite about it.', [
    A('grave-call', 'Grave Call', 'summon', 'enemy', [2, 6, 2], 'Raise an undead beast to attack: wolf (fast, knocks down), owl (swoops, blinds), polar bear (heavy maul) or manatee (knockback and crush, best in water). Costs 2 to 4 Soul Mana.', {cost: 2}),
    A('vermin-wall', 'Vermin Wall', 'guard', 'all', [2, 6, 4], 'A writhing wall of rats and roaches soaks up damage and bites anyone who hits it in melee. Costs 2 Soul Mana.', {cost: 2, thorns: 2}),
    A('plague-mend', 'Plague Mend', 'heal', 'ally', [0, 0, 0], 'A dead rat, bat or crow bites an ally and heals them. They get a bite scar, and 2 hours to take a rest or they turn Poisoned. Costs 1 Soul Mana.', {cost: 1}),
  ], {forPlayer: 'Curtis'}),
  H('lilith', 'Lilith', 'Assassin', 28, 4, [2, 3, 2, 3],
    'Betrayed, underestimated, and carrying more knives than the law allows.', [
    A('backstab', 'Backstab', 'attack', 'enemy', [3, 6, 3], 'Hits hard. Brutal against an enemy that has not been hit yet this fight.'),
    A('vanish', 'Vanish', 'utility', 'self', [0, 0, 0], 'Slip out of sight. Enemies ignore you next round and your next attack is a sure hit.', {cd: 3}),
    A('poison-blades', 'Poison Blades', 'buff', 'self', [1, 6, 2], 'Your attacks add poison damage for three rounds.', {cd: 4}),
  ], {forPlayer: 'Sadie'}),
  H('uthred', 'Uthred the Honest', 'Paladin of Truth', 38, 1, [3, 2, 3, 4],
    'Sworn to a god of truth. Has never told a lie, including the ones that would have helped.', [
    A('smite', 'Truthful Smite', 'attack', 'enemy', [2, 8, 3], 'A holy blow. Double damage against liars, undead, and anyone who has lied this chapter.'),
    A('lay-on-hands', 'Lay on Hands', 'heal', 'ally', [2, 8, 4], 'Heal an ally with a steady hand and an awkward amount of eye contact.', {cd: 2}),
    A('oath-ward', 'Oath Ward', 'guard', 'all', [2, 6, 2], 'Swear to protect the party. Everyone shrugs off some damage this round.', {cd: 3}),
  ], {forPlayer: 'Adam'}),
  H('twins', 'The Twins', 'Minotaur Barbarian / Dragonborn Bard', 40, 2, [4, 1, 3, 2],
    'Two heads, one body, zero agreement. Who is in charge today is anyone\'s guess.', [
    A('gore', 'Gore', 'attack', 'enemy', [2, 10, 4], 'The minotaur lowers his horns and charges.', {twin: 'minotaur'}),
    A('rage', 'Rage', 'buff', 'self', [0, 0, 3], 'The minotaur roars. Take less damage and hit harder for three rounds.', {twin: 'minotaur', cd: 3}),
    A('sing', 'Rousing Song', 'buff', 'all', [0, 0, 2], 'The dragonborn plays a ballad. The whole party hits more accurately next round.', {twin: 'dragonborn', cd: 2}),
    A('breath', 'Breath Weapon', 'attack', 'all', [2, 6, 2], 'The dragonborn breathes fire on every enemy. Hope you were not standing close.', {twin: 'dragonborn', cd: 3}),
  ], {forPlayer: 'Chase'}),

  // Standard heroes: anyone can pick these.
  H('fighter', 'Sir Reginald Brawn', 'Fighter', 40, 1, [4, 1, 1, 3], 'Wears full plate to the bar. Has never once been invited back.', [
    A('power-strike', 'Power Strike', 'attack', 'enemy', [2, 8, 4], 'A big, honest swing.'),
    A('shield-bash', 'Shield Bash', 'attack', 'enemy', [1, 6, 2], 'Hit them and stun them for a round.', {cd: 2}),
    A('second-wind', 'Second Wind', 'heal', 'self', [2, 6, 3], 'Catch your breath and a quick swig of something.', {cd: 3})]),
  H('rogue', 'Fingers McGee', 'Rogue', 26, 4, [2, 3, 2, 1], 'Acquires things. Technically they were unattended.', [
    A('sneak-attack', 'Sneak Attack', 'attack', 'enemy', [3, 6, 2], 'Strikes from the shadows for big damage.'),
    A('pickpocket', 'Pickpocket', 'utility', 'enemy', [0, 0, 0], 'Lift an item or some gold from the enemy.', {cd: 2}),
    A('smoke-bomb', 'Smoke Bomb', 'guard', 'all', [1, 6, 2], 'Everyone is harder to hit this round. Except you, you left.', {cd: 3})]),
  H('cleric', 'Sister Mabel Goodbrew', 'Cleric', 32, 1, [2, 2, 3, 3], 'Her god is the god of hospitality, and she keeps the receipts.', [
    A('healing-word', 'Healing Word', 'heal', 'ally', [2, 8, 3], 'Heal an ally with a divine whisper.'),
    A('sacred-flame', 'Sacred Flame', 'attack', 'enemy', [2, 8, 2], 'Holy fire from above.'),
    A('bless', 'Bless the Party', 'buff', 'all', [0, 0, 2], 'The whole party fights better next round.', {cd: 2})]),
  H('wizard', 'Ozzick the Unwise', 'Wizard', 24, 2, [0, 4, 2, 2], 'Has read every book and understood none of the warnings.', [
    A('fireball', 'Fireball', 'attack', 'all', [3, 6, 2], 'Burns every enemy. Occasionally scorches an eyebrow.', {cd: 3}),
    A('magic-missile', 'Magic Missile', 'attack', 'enemy', [3, 4, 3], 'Three darts that never miss.'),
    A('mage-armor', 'Mage Armor', 'guard', 'self', [2, 8, 2], 'A shimmering shield absorbs damage.', {cd: 2})]),
  H('ranger', 'Thistle Quickfoot', 'Ranger', 30, 3, [2, 3, 1, 2], 'Smells like pine. Judges everyone who does not.', [
    A('longshot', 'Longshot', 'attack', 'enemy', [2, 8, 3], 'An arrow from far away.'),
    A('volley', 'Volley', 'attack', 'all', [2, 6, 1], 'Fire a hail of arrows at every enemy.', {cd: 3}),
    A('hunters-mark', 'Hunter\'s Mark', 'buff', 'enemy', [0, 0, 2], 'Mark an enemy. The whole party hits it harder.', {cd: 2})]),
  H('monk', 'Brother Quill', 'Monk', 30, 4, [3, 2, 1, 3], 'Took a vow of silence. Breaks it constantly, to say "ow".', [
    A('flurry', 'Flurry of Blows', 'attack', 'enemy', [3, 4, 3], 'Three quick punches.'),
    A('stunning-fist', 'Stunning Fist', 'attack', 'enemy', [1, 6, 2], 'Hit and stun an enemy for a round.', {cd: 2}),
    A('inner-peace', 'Inner Peace', 'heal', 'self', [2, 6, 2], 'Meditate through the pain.', {cd: 3})]),
  H('druid', 'Moss', 'Druid', 30, 2, [1, 3, 2, 2], 'Talks to animals. Several have asked her to stop.', [
    A('thorn-whip', 'Thorn Whip', 'attack', 'enemy', [2, 6, 2], 'Vines lash an enemy.'),
    A('regrowth', 'Regrowth', 'heal', 'ally', [2, 6, 3], 'Moss and mushrooms knit wounds shut.', {cd: 2}),
    A('wild-shape', 'Wild Shape', 'buff', 'self', [0, 0, 3], 'Turn into a bear for three rounds. Hit harder, take less.', {cd: 4})]),
  H('bard', 'Dazzle Fontaine', 'Bard', 28, 3, [1, 2, 4, 2], 'Writes songs about everyone. Mostly unflattering.', [
    A('vicious-mockery', 'Vicious Mockery', 'attack', 'enemy', [2, 6, 2], 'An insult so good it does damage.'),
    A('inspire', 'Inspiring Ballad', 'buff', 'all', [0, 0, 2], 'The party fights better next round.', {cd: 2}),
    A('soothing-song', 'Soothing Song', 'heal', 'all', [1, 8, 2], 'A lullaby that heals everyone a little.', {cd: 3})]),
  H('barbarian', 'Grunk Ironbelly', 'Barbarian', 40, 1, [4, 0, 1, 4], 'Solves problems by becoming the problem.', [
    A('cleave', 'Cleave', 'attack', 'all', [2, 8, 3], 'A wide swing that hits every enemy.', {cd: 2}),
    A('reckless-attack', 'Reckless Attack', 'attack', 'enemy', [3, 8, 4], 'Huge damage, but you take extra damage too.'),
    A('rage-on', 'Rage', 'buff', 'self', [0, 0, 3], 'Rage for three rounds: more damage, less pain.', {cd: 4})]),
  H('paladin', 'Dame Gwen Brightshield', 'Paladin', 36, 1, [3, 1, 3, 3], 'Lawful, loud, and extremely hard to bribe.', [
    A('divine-smite', 'Divine Smite', 'attack', 'enemy', [2, 8, 3], 'Holy damage.'),
    A('shield-of-faith', 'Shield of Faith', 'guard', 'ally', [2, 6, 3], 'Shield an ally with a golden barrier.', {cd: 2}),
    A('lay-hands', 'Lay Hands', 'heal', 'ally', [2, 6, 4], 'Heal an ally.', {cd: 2})]),
  H('sorcerer', 'Vex Embervale', 'Sorcerer', 26, 3, [0, 2, 4, 2], 'Magic runs in the family. So does the shame.', [
    A('chaos-bolt', 'Chaos Bolt', 'attack', 'enemy', [3, 8, 1], 'Wild magic. Big and unpredictable.'),
    A('charm', 'Charm Person', 'utility', 'enemy', [0, 0, 0], 'An enemy sits out a round and thinks you are great.', {cd: 3}),
    A('twin-spell', 'Twin Spell', 'attack', 'all', [2, 6, 2], 'Cast your bolt at every enemy.', {cd: 3})]),
  H('hexblade', 'Maribel Crow', 'Pact Warlock', 28, 2, [2, 2, 3, 3], 'Made a deal with something terrible. Got a decent discount.', [
    A('eldritch-blast', 'Eldritch Blast', 'attack', 'enemy', [2, 10, 2], 'A beam of crackling dark.'),
    A('hex', 'Hex', 'buff', 'enemy', [0, 0, 2], 'Curse an enemy so everyone hits it more.', {cd: 2}),
    A('dark-bargain', 'Dark Bargain', 'heal', 'self', [3, 6, 0], 'Heal yourself. Something owes someone a favor now.', {cd: 3})]),
  H('alchemist', 'Pip Fizzwhistle', 'Alchemist', 26, 3, [1, 4, 2, 1], 'Everything in the bag is either medicine or an explosive. Mostly.', [
    A('acid-flask', 'Acid Flask', 'attack', 'enemy', [3, 6, 1], 'Throw acid at an enemy.'),
    A('healing-draught', 'Healing Draught', 'heal', 'ally', [2, 8, 2], 'Splash a bright potion on an ally.', {cd: 2}),
    A('mystery-brew', 'Mystery Brew', 'buff', 'all', [0, 0, 2], 'Whatever is in this makes everyone brave. Possibly a little glowy.', {cd: 3})]),
  H('apprentice', 'Wilbur Grimsby', 'Necromancer\'s Apprentice', 26, 2, [0, 4, 1, 2], 'Dropped out of death school. Kept the skeleton.', [
    A('skeleton-minion', 'Skeleton Minion', 'summon', 'enemy', [2, 6, 1], 'A skeleton named Gary hits something.'),
    A('bone-shield', 'Bone Shield', 'guard', 'self', [2, 6, 2], 'Gary blocks for you.', {cd: 2}),
    A('life-drain', 'Life Drain', 'attack', 'enemy', [2, 6, 2], 'Hurt an enemy and heal yourself.', {cd: 2})]),
  H('brawler', 'Big Dottie', 'Drunken Brawler', 38, 2, [4, 0, 2, 3], 'Fights better with a drink in each hand. Has never been tested sober.', [
    A('barstool-swing', 'Barstool Swing', 'attack', 'enemy', [2, 8, 3], 'Furniture is a weapon.'),
    A('liquid-courage', 'Liquid Courage', 'buff', 'self', [0, 0, 3], 'Hit harder next round and ignore a little pain.', {cd: 3}),
    A('last-call', 'Last Call', 'attack', 'all', [2, 6, 2], 'Throw everything on the bar at every enemy.', {cd: 3})]),
  H('tinkerer', 'Gizmo Ratchet', 'Tinkerer', 28, 3, [1, 4, 1, 2], 'Every gadget works exactly once.', [
    A('rocket-gauntlet', 'Rocket Gauntlet', 'attack', 'enemy', [2, 8, 3], 'A rocket-propelled punch.'),
    A('auto-turret', 'Auto-Turret', 'summon', 'enemy', [2, 6, 2], 'A little turret shoots for a few rounds.', {cd: 3}),
    A('repair-kit', 'Repair Kit', 'heal', 'ally', [2, 6, 2], 'Bandages, duct tape and flair.', {cd: 2})]),
  H('swashbuckler', 'Captain Isolde Vane', 'Swashbuckler', 30, 4, [2, 2, 4, 3], 'Swings from chandeliers. Has an invoice for each one.', [
    A('riposte', 'Riposte', 'attack', 'enemy', [2, 8, 3], 'A fast, elegant stab.'),
    A('flourish', 'Flourish', 'buff', 'self', [0, 0, 3], 'Dazzle everyone. Your next attack cannot miss.', {cd: 2}),
    A('chandelier-swing', 'Chandelier Swing', 'attack', 'all', [2, 6, 2], 'Swing in and kick every enemy.', {cd: 3})]),
  H('gravedigger', 'Old Hob', 'Gravedigger', 34, 1, [3, 2, 0, 4], 'Has seen things in the ground. Doesn\'t want to talk about it, then does.', [
    A('shovel-whack', 'Shovel Whack', 'attack', 'enemy', [2, 8, 3], 'A long day makes a heavy shovel.'),
    A('grim-patience', 'Grim Patience', 'guard', 'self', [2, 8, 3], 'You have buried worse. Absorb damage.', {cd: 2}),
    A('pay-respects', 'Pay Respects', 'heal', 'all', [1, 8, 3], 'A quiet moment that somehow heals everyone.', {cd: 3})]),
];

// Heroes this player may pick: all standard heroes, plus their own named hero if they have one.
const heroesFor = player => HEROES.filter(h => !h.forPlayer || h.forPlayer === player);
