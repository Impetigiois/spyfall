// Barcadia: world, chapters and tiles. Every chapter has the same 12-tile shape:
// 1 splits to 2 or 3, those meet at 4; 4 splits to 5 or 6, meeting at 7; 7 splits to 8 or 9, meeting at 10; 10, 11, then the boss.
const WORLD = {
  name: 'Barcadia',
  blurb: 'A lawless port city built around the oldest bar in the world, where the dead are served last call and debts are paid in souls. Tonight the bell that keeps them in their seats has been stolen.',
};

const PATTERN = ['event', 'combat', 'hazard', 'loot', 'combat', 'event', 'rest', 'combat', 'hazard', 'event', 'combat', 'boss'];
const EXITS = [[2, 3], [4], [4], [5, 6], [7], [7], [8, 9], [10], [10], [11], [12], []];
const foe = (id, name, hp, atk, ac, tier = 1) => ({id, name, hp, maxHp: hp, atk, ac, tier});

// rows: twelve [title, text] pairs in PATTERN order. water: true marks every tile as a water scene.
function chapter(n, id, title, intro, outro, bossFoes, rows, water){
  const ids = rows.map((_, i) => `${n}-${i + 1}`);
  const tiles = rows.map(([t, text], i) => ({
    id: ids[i], title: t, text, kind: PATTERN[i], next: EXITS[i].map(x => `${n}-${x}`),
    ...(PATTERN[i] === 'boss' ? {enemies: bossFoes} : {}), ...(water ? {water: true} : {}),
  }));
  return {chapter: {id, title, intro, outro, tiles: ids, boss: ids[11]}, tiles};
}

const BUILT = [
  chapter(1, 'rusty-anchor', 'Last Call at the Rusty Anchor',
    'The Rusty Anchor goes silent. The brass last-call bell above the bar is gone, and at table nine the regulars, all of them dead, are starting to stand up. Dead people who stand up do not sit back down for free.',
    'Tiny steps aside and weeps into his apron. Behind him, a trail of wet boot prints leads down the cellar stairs. Whoever took the bell is headed to the place where the dead are kept.',
    [foe('tiny', 'Tiny the Troll Bouncer', 60, 4, 12, 3), foe('rat-a', 'Bar Rat', 12, 2, 10)], [
    ['The Bell Is Gone', 'The brass bell is gone and the bartender is on her knees looking for it behind the bar. At table nine, a ghost in a bowler hat slowly stands.'],
    ['Table Flip', 'A drunk dwarf accuses you of stealing the bell, then of stealing his seat. Before you can answer, someone throws a chair, and it is a good chair.'],
    ['The Sticky Floor', 'Forty years of spilled ale have turned the floor into something between glue and soup. It is also, somehow, moving. If Lilith is here, she has seen this floor before.'],
    ['Behind the Bar', 'Under the bar, past a bucket nobody has ever asked about and a mousetrap with a mouse still in it, something small and shiny glints in the dark.'],
    ['The Dart League', 'The Tuesday dart league has been drinking since noon. They throw at the board, at the wall, at each other, and now at you.'],
    ['The Jukebox', 'The jukebox lights up and plays a song only the dead know. Every ghost in the room sings along, loudly, and slightly off key.'],
    ['The Corner Booth', 'A quiet booth with a guttering candle and a bowl of peanuts of doubtful age. For a moment the room is somebody else\'s problem.'],
    ['Kitchen Nightmares', 'The cook is a goblin with a cleaver and a long grudge about online reviews. He has heard what you said about his stew.'],
    ['The Grease Fire', 'The deep fryer erupts. Flames lick the ceiling beams and a ghost shouts "flambe" in a tone of real excitement.'],
    ['The Informant', 'A one-eyed barmaid lowers her voice. She saw who took the bell, but information costs, and she has not decided on the currency.'],
    ['The Back Door', 'Two of Tiny\'s cousins block the back door. They have heard every excuse, including yours, and they have a few new ones of their own.'],
    ['Tiny at the Door', 'Tiny the troll has not let anyone leave since the bell went missing. He is seven feet of apology and knuckles, and he is very sorry about what happens next.']]),

  chapter(2, 'gutter-alley', 'The Gutters of Barcadia',
    'Out in the alleys, the city does what it does best: lie, steal, and sell you your own boots. A trail of salt and bell-brass dust leads through the Gutters toward the cellar entrance, and every fence in town wants a cut.',
    'Big Mags drops the last of her knives and nods at a drain cover older than the city. "Down there," she says. "Bring a clothespin."',
    [foe('mags', 'Big Mags, Queen of Fences', 75, 5, 13, 3), foe('knife-a', 'Cutpurse', 14, 3, 11), foe('knife-b', 'Cutpurse', 14, 3, 11)], [
    ['Wanted Posters', 'Every wall in the alley is papered with posters of the bell thief. The sketch is of a man with no face, which is somehow better than no sketch at all.'],
    ['The Pickpocket Parade', 'A cheerful gang of street children closes in around you, all smiles, all hands. You are about to be very lightly robbed.'],
    ['The Rain Barrels', 'The rain barrels are full of something that is not rain. Something in the lead barrel is humming, and it knows your name.'],
    ['The Fence\'s Cart', 'A fence has left her cart unattended, which is how you know it is a trap. Among the mops and stolen shoes, something golden catches the light.'],
    ['Alley Cats', 'A parliament of one-eared tomcats decides this alley is theirs. They have thoughts about your boots and your general lack of fish.'],
    ['The Gargoyle Bartender', 'A gargoyle on a ledge is mixing drinks with surprising dexterity. He will tell you what he saw if you can name the cocktail.'],
    ['The Laundry Line', 'A rooftop laundry line sags across the alley. Under the sheets is a hammock, a blanket and a lullaby from an old woman who does not ask questions.'],
    ['Streetlight Ambush', 'The streetlamp goes out all at once. In the dark, things with too many teeth discover that you smell like dinner.'],
    ['The Collapsing Stairs', 'The iron stairs to the next alley groan and then agree to hold you. Briefly. Possibly not at the same time.'],
    ['The Rumor Mill', 'A crowd of gossips at a noodle stall all have a different story about the thief. Sorting truth from nonsense takes a good ear and a thicker skin.'],
    ['The Last Fence', 'A few of Mags\'s lieutenants stand by the drain cover to the cellar. Business is business, and you are bad for it.'],
    ['Big Mags', 'Big Mags is wide, quick and wearing a coat lined with knives. "Whatever you want," she says, "it is not for sale. And you are not leaving."']]),

  chapter(3, 'cellar-dead', 'The Cellar of the Dead',
    'Under the Rusty Anchor lie endless rows of tables where the dead sit for eternity, nursing drinks that never run out. They are restless tonight. The bell is the only thing that keeps them seated, and without it, the cellar is waking up.',
    'The Barrel Wraith collapses into a puddle of warm, flat beer. The dead around you settle slightly. At the far end of the cellar a door swings open onto a stairwell that smells of money and brine.',
    [foe('wraith', 'The Barrel Wraith', 90, 5, 13, 3), foe('ghost-a', 'Thirsty Ghost', 16, 3, 12), foe('ghost-b', 'Thirsty Ghost', 16, 3, 12)], [
    ['Table Nine Is Empty', 'Table nine stands empty and cold. The abandoned drinks are still full, and whoever was sitting here left in a hurry and without finishing a very good lager.'],
    ['Rowdy Ghosts', 'A table of dead sailors insists you owe them a round. The accountant at the next table says that in fairness, you do.'],
    ['The Spilled Spirits', 'A cracked barrel has soaked the floor in ghost-proof spirits. Fumes rise in tiny faces, and every one of them is begging you to light a match.'],
    ['The Dead Man\'s Tab', 'A long-dead regular left his tab pinned to the bar. It is surprisingly large, and it seems to have been paid in something that is now in your pocket.'],
    ['Skeleton Waiters', 'A row of skeleton waiters are carrying trays at a funeral march. They stop and, in unison, turn their skulls toward you.'],
    ['The Karaoke Spirit', 'A very old ghost takes the cellar\'s tiny stage and is about to sing. Everyone in the room knows how this ends. Either you sing with her, or you leave.'],
    ['The Cold Cask', 'A barrel the size of a house sits in an alcove, empty, dry and oddly cozy. It is a good place to rest. It is also definitely haunted.'],
    ['Bone Bouncers', 'The cellar bouncers are made entirely of bones. They are not pleased you are not dead.'],
    ['The Drowning Floor', 'The cellar floor gives way to an old well of beer. The surface is calm, and then it is not.'],
    ['The Widow\'s Request', 'A ghost in a wedding dress asks for a single dance. If Uthred is here, she asks him a direct question, and he is going to have to answer it.'],
    ['The Wraith\'s Servants', 'Lesser ghosts crowd the doorway to the Wraith\'s cask, moaning in unison. It sounds almost exactly like a drinking song.'],
    ['The Barrel Wraith', 'The Barrel Wraith swells out of a vast oak cask, trailing froth and rage. It has been aged for four hundred years, and it is only getting meaner.']]),

  chapter(4, 'gutter-market', 'The Gutter Market',
    'Beyond the cellar lies a midnight bazaar run by demons, lawyers and, in a few cases, both. Here, souls are bottled, traded and haggled over. If the thief sold the bell, it is somewhere in these stalls.',
    'Haggle slumps behind his counter, defeated by the one thing he could never put a price on. Behind a curtain of beads, a stair spirals down toward the sound of lapping water.',
    [foe('haggle', 'Haggle, the Demon Broker', 105, 6, 14, 3), foe('imp-a', 'Contract Imp', 18, 4, 12), foe('imp-b', 'Contract Imp', 18, 4, 12)], [
    ['The Market Gate', 'A tollbooth manned by a cheerful skeleton demands payment in "anything you will miss." He will not specify. He will be very pleased about whichever thing it turns out to be.'],
    ['Haggling Gone Wrong', 'A merchant claims you insulted his mother and his goods in the same sentence. His mother, for the record, has been dead for three hundred years and is standing right behind him.'],
    ['The Slippery Stall', 'A stall of live eels and other things that wriggle has been set up on a downhill slope. Something at the bottom of the barrel is very much not an eel.'],
    ['The Bargain Bin', 'A tray of cursed odds and ends is marked "Must Go." One of the objects glows. It is possible this is a very good bargain, and possible you will regret it.'],
    ['Pickpocket Imps', 'A cloud of tiny imps swirls through the crowd, taking everything that is not nailed down. They are working through your pockets with real artistry.'],
    ['The Fortune Teller', 'A fortune teller tells you your fortune, all of it, and then asks for payment. She says the price for the truth is a small, honest lie.'],
    ['The Soul Laundromat', 'A laundromat for tarnished souls is open all night. The attendant offers you a bag of quarters and a place to sit while your spirit tumbles dry.'],
    ['Market Enforcers', 'A pair of ogre enforcers in tiny hats take offense at your lack of a permit. They would like to show you what a permit is, up close.'],
    ['The Cursed Carousel', 'A carousel of enchanted horses spins out of control. Each horse is a screaming mount of fate, and you are already on one of them.'],
    ['The Auction', 'An auctioneer is selling souls by the bushel. If you have an honest face, and a bit of cunning, you could bid on the one thing you need.'],
    ['Haggle\'s Guards', 'Haggle\'s bodyguards are lawyers made flesh, with briefcases full of teeth. They have already served you notice.'],
    ['Haggle the Broker', 'Haggle has a grin full of contracts and an office full of fire. "Let us discuss terms," he says, as the door locks itself.']]),

  chapter(5, 'sunken-ship', 'The Dregs, the Sunken Bar-Ship',
    'The trail ends at the harbor, where the bar-ship The Dregs lies half under the tide, its decks sunk into the water and its brass bell long since lost. Its drowned crew still serve drinks to anyone brave or foolish enough to board.',
    'Captain Bilge folds into a heap of rope and kelp. His last words are a sea shanty, and not a good one. In the captain\'s cabin sits a map, smeared with salt, pointing across the desert to the Dry County.',
    [foe('bilge', 'Captain Barnacle Bilge', 120, 6, 14, 3), foe('crew-a', 'Drowned Deckhand', 20, 4, 12), foe('crew-b', 'Drowned Deckhand', 20, 4, 12)], [
    ['Boarding the Dregs', 'A rotten plank leads from the pier to the half-sunk bar-ship. A drowned doorman in a captain\'s hat looks you up and down and says: "Cover charge is a story."'],
    ['The Drowned Crew', 'The drowned crew of the Dregs are having a very wet party. They offer you a drink, and the drink is also wet.'],
    ['The Flooded Hold', 'Seawater swells through the ship\'s hold, and something with too many arms is enjoying it. The deck is slick, and the dark water is rising.'],
    ['The Captain\'s Stash', 'Behind a false bulkhead a sailor has hidden his rum, his love letters and a very strange bag of pearls. He does not need them anymore.'],
    ['Kraken Cocktail', 'The bar\'s signature cocktail turns out to be a kraken. It does not like being served.'],
    ['The Mermaid Singer', 'A mermaid on the stage sings a sweet, wordless song. It is very beautiful and very bad for your decision-making. Resist, or follow it.'],
    ['The Crow\'s Nest', 'High in the rigging, a dry, windless crow\'s nest holds a rope hammock and a bottle of something spiced. Nobody is up here. Nobody will find you.'],
    ['Cutlass Cabaret', 'A line of skeleton pirates strikes a pose and bursts into a dance number. It is a very sharp dance number.'],
    ['The Tidal Surge', 'A wave crashes over the deck and keeps going. The ship lurches, and every barrel on the deck starts to roll.'],
    ['The Ghost Chef\'s Dilemma', 'The ship\'s ghost chef asks you to settle an argument: is a hot dog a sandwich? Both sides are armed.'],
    ['Mutiny Below Decks', 'The crew has mutinied against the captain, and against each other, and also against you. They are not particular who they mutiny against.'],
    ['Captain Bilge', 'Captain Barnacle Bilge stands on the poop deck with a harpoon, a parrot and a profound dislike of landlubbers. The parrot, somehow, is worse.']], true),

  chapter(6, 'dry-county', 'The Dry County',
    'Past the harbor lies the Dry County, a burnt, cracked desert where every bar ran out of beer a hundred years ago and no one has forgiven the sky. Dust devils wear the faces of thirsty drunks. Somewhere out here is a hideout.',
    'Dolores spins down into a harmless cloud of dust and then, with a sigh, a faint scent of lime. The mountains ahead are capped by a white-roofed monastery.',
    [foe('dolores', 'Dust Devil Dolores', 125, 6, 14, 3), foe('dust-a', 'Dust Imp', 20, 4, 13), foe('dust-b', 'Dust Imp', 20, 4, 13)], [
    ['The Last Oasis Bar', 'A shack in the middle of nowhere promises "ICE COLD BEER." The sign is faded. The bartender is a cactus.'],
    ['Thirsty Bandits', 'A gang of bandits who have not seen a drink in three years emerge from the rocks. They would very much like yours.'],
    ['The Mirage', 'A shimmering bar appears ahead, complete with a neon sign and a bartender waving you in. It is not real. It is also very, very convincing.'],
    ['The Buried Caravan', 'Half buried in a dune is a merchant caravan with its barrels cracked open and its cargo long gone. One crate was missed.'],
    ['Sand Worm Surprise', 'The ground rumbles, and something very large and very toothy rises from the dunes. It does not care for company.'],
    ['The Hermit Barkeep', 'A sun-bleached hermit keeps a bar on a rock in the desert. He has no drinks and a lot of opinions, and will happily share both.'],
    ['The Shade Tree', 'A single dead tree casts exactly enough shade for a party to sit. Somebody has left a canteen and a tin of crackers. It is, honestly, perfect.'],
    ['Scorpion Cowboys', 'Cowboys with scorpion tails leap out of a stagecoach, all spurs and no apologies. They have been waiting for someone to duel.'],
    ['The Heat Wave', 'The temperature climbs until the air itself shimmers. The ground starts to crack, and the cracks are glowing.'],
    ['The Tumbleweed Council', 'A circle of tumbleweeds holds a very serious meeting. They are debating whether you are a threat, and they look to you for a vote.'],
    ['Dolores\'s Gang', 'A swirl of angry dust and a dozen dried-out ghosts block the pass. They are thirsty, and you are the only thing in the desert with any moisture.'],
    ['Dust Devil Dolores', 'Dolores is a tornado in a sundress, with the voice of a woman who has not had a drink in a century. "One sip," she says. "One. Sip."']]),

  chapter(7, 'sober-monastery', 'The Monastery of Perpetual Water',
    'High in the mountains stands the Monastery of Perpetual Water, home of the Sober Cult. Its monks believe the dead should stay dead and the living should drink nothing stronger than tea. They have the bell. They have chanting. They have a great deal of herbal tea.',
    'Abbot Sobrius lowers his staff. "Perhaps," he says at last, "a single glass is not the end of the world." Behind his chair a trapdoor drops toward a cold, white glow.',
    [foe('sobrius', 'Abbot Sobrius', 135, 6, 14, 3), foe('monk-a', 'Teetotal Monk', 22, 4, 13), foe('monk-b', 'Teetotal Monk', 22, 4, 13)], [
    ['The Mountain Pass', 'A monk with a clipboard checks you in at the gate, with a smile. "No spirits beyond this point," he says, and he has no idea how literal that is.'],
    ['The Tea Ceremony', 'A line of monks serves tea with the focus of a surgeon. Refusing is rude. Accepting means three hours of silent contemplation.'],
    ['The Sacred Staircase', 'A thousand steps of slippery marble climb into the mist. Each step has a carved motto about moderation, and the motto is moving.'],
    ['The Library of Abstinence', 'Shelves of dry sermons and a table of confiscated hip flasks. If Lilith is here, she is already eyeing the flasks.'],
    ['The Chanting Hall', 'A hall full of monks chanting a single, droning syllable. It is not quite hypnotic, but you feel your thoughts being tidied up.'],
    ['The Vow of Silence', 'A silent monk blocks your path, holding a sign: "ANSWER MY QUESTION." He then, of course, does not ask it.'],
    ['The Herbal Garden', 'A walled garden of calming herbs sits in the sun. A fountain, a bench and a very patient bee invite you to rest.'],
    ['The Disciplinarians', 'The monastery\'s enforcers are monks in grey robes with very long staves. They have decided you are a temptation and need to be corrected.'],
    ['The Cold Bath', 'The monks\' cleansing bath is an ice-cold pool, mandatory for visitors. It is also, you notice, full of tiny sharp things.'],
    ['The Abbot\'s Riddle', 'A gong sounds and the abbot\'s voice floods the hall with a riddle. Answer it correctly and the way forward opens. Answer dishonestly and it closes forever. If Uthred is here, he is very quiet.'],
    ['The Last Line', 'The monastery\'s elite stand shoulder to shoulder before the inner sanctum, steel on their knuckles and serenity in their faces.'],
    ['Abbot Sobrius', 'Abbot Sobrius is tall, calm and absolutely certain. He holds the stolen bell in one hand and a cup of tea in the other. He tells you the world would be better without a last call.']]),

  chapter(8, 'walk-in-freezer', 'The Walk-In Freezer',
    'Beneath the monastery lies a vast, frozen vault: the Walk-In Freezer of the gods, where the world\'s oldest ice and its coldest secrets are kept. The thief was here. The air is so cold even the ghosts have goosebumps.',
    'The Glacial Barkeep cracks, and shatters, and melts into a river of the finest vodka you have ever smelled. At the far end of the vault, a spiral staircase of ice descends into impossible light.',
    [foe('barkeep', 'The Glacial Barkeep', 145, 7, 14, 3), foe('ice-a', 'Frost Wisp', 22, 4, 13), foe('ice-b', 'Frost Wisp', 22, 4, 13)], [
    ['The Frozen Door', 'A heavy steel door crusted with frost swings shut behind you. A sign above reads: "IF YOU CAN READ THIS, THE LIGHT IS STILL ON."'],
    ['Icicle Ambush', 'Spears of ice hang from the ceiling, and they begin, one at a time, to fall. Some of them aim.'],
    ['The Slippery Slope', 'A glassy ramp curves down into the dark. There are skid marks, a lost boot and a note from a previous visitor that says only "AAAAAAA."'],
    ['The Frozen Stash', 'Entombed in a block of ice is a crate of rare bottles, a frozen smile and a sword. The ice is cold, but the sword is colder.'],
    ['Frost Giants on Break', 'Two frost giants are on their lunch break and have taken your arrival personally. They are both holding frozen hams.'],
    ['The Ice Sculptor', 'A masterful ice sculpture of the bell thief stands in an alcove. It starts to talk, then drip, then it asks you to finish the job.'],
    ['The Cozy Corner', 'In the back of the freezer, a wood stove has burned for a century, with a pot of soup on top. Someone has left blankets and a note: "Rest."'],
    ['Snow Wraiths', 'Pale shapes drift out of the walls, wearing the faces of every person who ever froze. They want a place by the fire.'],
    ['The Thin Ice', 'A frozen lake stretches across the vault. Underneath the surface, something enormous and not unfriendly moves in slow circles.'],
    ['The Frozen Truth', 'In the heart of the freezer, a frozen mirror shows you what you really want. Answering it honestly is difficult. Lying to it is worse.'],
    ['The Cold Sentinels', 'Two sentinels of living ice guard the stairs to the final vault. They do not blink, because they do not have eyes.'],
    ['The Glacial Barkeep', 'The Glacial Barkeep is a mountain of ice in an apron, shaking a cocktail shaker the size of a car. "What can I get you?" it asks, and means it.']]),

  chapter(9, 'last-glass', 'The Bottom of the Last Glass',
    'The staircase ends at a cellar of impossible size: shelves of bottled souls, glowing in rows that vanish into the distance. At its center sits a velvet armchair, and in the chair sits the thief with the bell, finally, calmly, waiting to be found.',
    'Malachar Quaff lowers his corkscrew. The bell rings, once, in your hands, and every ghost in Barcadia sits down at last. The bar stays open, the tab is settled, and the first round, as always, is yours.',
    [foe('malachar', 'Malachar Quaff, Sommelier of Souls', 170, 8, 15, 3), foe('decanter-a', 'Living Decanter', 24, 5, 13), foe('decanter-b', 'Living Decanter', 24, 5, 13)], [
    ['The Wine Cellar of Souls', 'Row upon row of bottled souls, each with a vintage and a tasting note. The labels read "bold," "smoky" and, on one, "terrified."'],
    ['The Tasting Room', 'A long table is set for a tasting. Seat cards bear your names, and the glasses are already poured. It would be rude to refuse.'],
    ['The Cork Avalanche', 'A shelf of old corks gives way, a million little plugs rolling downhill like a very small, very rude flood.'],
    ['The Reserve Collection', 'Behind a locked grille sits a reserve of souls so old they have no labels. A key hangs from a nail, within reach and clearly bait.'],
    ['Decanter Dancers', 'A line of living crystal decanters waltzes into the aisle. They shatter well, and they cut even better.'],
    ['The Sommelier\'s Apprentice', 'A nervous young apprentice hiding behind a rack of bottles offers a deal: he will tell you the Sommelier\'s weakness if you promise not to tell anyone he did.'],
    ['The Aging Room', 'A quiet room kept at exactly the right temperature. A few chairs, a barrel of something spicy and a very comfortable rug.'],
    ['Vintage Guardians', 'Armored suits wearing labels and old cobwebs rise from the shelves. Their vintage is "mean," and they are best served cold.'],
    ['The Spilling Barrels', 'A row of cracked barrels leaks the thin, fizzing liquid of a thousand sweet-voiced souls. The floor is slick, and the souls are screaming.'],
    ['The Confession', 'The Sommelier appears on the balcony and offers a confession. He wants someone to hear it. He will give you the bell if one of you can lie to him convincingly, and he will know.'],
    ['The Final Pour', 'Malachar\'s last line of defense: a vast tide of poured souls rising like a wine-dark tidal wave, carrying every drowned regret with it.'],
    ['Malachar Quaff', 'Malachar Quaff, Sommelier of Souls, rises from his velvet chair with a gleaming corkscrew. "Barcadia has been drinking its dead for centuries," he says. "I am merely the one who finally bothered to taste them."']]),
];

const CHAPTERS = BUILT.map(b => b.chapter);
const TILES = BUILT.flatMap(b => b.tiles);
