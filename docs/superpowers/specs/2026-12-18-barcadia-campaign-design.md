# Barcadia: co-op fantasy campaign (design)

Date: 2026-12-18. Status: approved by Curtis in conversation ("yes", plus 12-player roster).

## Intent and why
Curtis wants a game in Game Night that feels like a polished story RPG (Baldur's Gate 3 tone, no graphics yet): a real story, lots of tiles and cards, adults-only humor, fun for hours. Friends play on their own phones; Curtis starts it, like every other game in the app.

## Goals
- Co-op campaign for 2 to 12 phones in one room, state identical on every phone.
- Story told in chapters; each chapter is a small map built from tiles drawn from a deck; cards for encounters, loot, events, and tavern chaos.
- Dice rolls (d20) with modifiers, shown to everyone at once.
- Roster: four named heroes plus at least 14 standard heroes, so 12 players can each pick a different one.
- Several nights of content (target 8+ chapters, 150+ tiles/cards combined at launch, more later).
- 18+ tone: crude humor, drinking, gore, innuendo. No explicit sexual content.

## Non-goals
- No artwork or animation (text, color, icons only for now).
- No accounts or server; no saved campaign beyond what the room already keeps (see Constraints).
- No competitive mode.

## Anti-goals (failure even if it "works")
- Phones disagreeing about who is alive, whose turn it is, or what was rolled.
- A player with a special rule (Adam's oath, Chase's twins) being able to bypass it.
- One phone being required to stay open so the game continues (host may reload).

## Constraints from the existing app
- Static site on GitHub Pages; live sync through retained MQTT messages (room state plus one answer per player per round).
- Everyone derives random content from a seeded shuffle of the room code, so tiles, cards and dice must be seeded by room + round + player and never from Math.random.
- Host is Curtis. Version number and `?v=` on scripts must be raised.
- Per-player actions are sent as that player's answer; the host's phone writes the resolved result into shared state.
- Shared scores/state carry across games; the campaign adds its own party record (heroes, HP, items, chapter, tile position).

## Approaches considered
1. **Host-resolved turns (chosen).** Each player chooses an action on their phone (sent as their answer). When all living players have chosen, Curtis's phone resolves the round with seeded dice and writes the new party state. Fits the app's existing round model, keeps one source of truth.
2. Every phone resolves independently from the same seed. Simpler messaging, but any rules drift or a late joiner desyncs the party. Rejected.
3. Separate lightweight server. Cleanest for a long campaign, but breaks the static-hosting setup. Rejected.

## Design
**Setup.** Curtis picks Barcadia. Players pick heroes (no duplicates). Named heroes are offered to their person first: Curtis, Sadie, Adam, Chase; anyone else may pick a standard hero. Party size 2 to 12.

**Round flow.** A scene card or tile appears with a short story passage. Each living player picks an action (attack, ability, talk, sneak, item, or a scene-specific choice). The host resolves everyone in initiative order with d20 + modifiers against the scene's difficulty, then everyone sees the narration, rolls, damage and what changed. Defeated enemies can be consumed (Curtis) and loot is rolled. Between scenes, the party draws the next tile.

**Chapters and map.** A chapter is 8 to 12 tiles: an entrance, branches, a mid-chapter event, and a boss tile. Tiles are drawn from a seeded deck so the room's map is the same everywhere. The party moves together; a vote picks the branch.

**Cards.** Decks: encounters (combat), hazards/traps, events (tavern brawl, cursed jukebox, shady merchant), loot, and "complications" (bad-luck cards). Written to be funny and a little filthy, not explicit.

**Heroes.**
- *The Carrion Warlock (Curtis).* Soul Mana: starts with a base pool, refills only by consuming a defeated enemy's soul, no cap. Grave Call: summon an undead wolf (fast, knockdown), owl (swoop, blinds), polar bear (heavy maul), or manatee (knockback and crush, strongest at water tiles). Vermin Wall: a wall of rats or insects absorbs incoming damage and chips melee attackers. Plague Mend: an undead rat, bat or crow bites an ally and heals by creature size, leaves a visible bite scar and starts a 2-hour real-time countdown; if the ally hasn't taken a short rest (a rest tile or rest card) before it ends, they become Poisoned.
- *Lilith (Sadie).* Assassin with strong, near-overpowered skills (backstab bonus, vanish, mark target, poisoned blades), tuned to still need cooldowns. Her story hooks tie to the world below.
- *Uthred the Honest (Adam).* Paladin sworn to a god of truth. He can never lie: any choice or line that would need a lie is marked and he must pick the honest option or take the oath penalty. Strong healing and smites.
- *The Conjoined Twins (Chase), minotaur barbarian and dragonborn bard.* Each round of combat, a seeded roll picks which twin acts; it is hidden until combat begins, then revealed. Two ability lists (rage and gore; songs and breath weapon); the roll decides which list is usable that turn, every turn.
- *Standard heroes (at least 14):* Fighter, Rogue, Cleric, Wizard, Ranger, Monk, Druid, Bard, Barbarian, Paladin, Sorcerer, Warlock, Alchemist, Necromancer's Apprentice, Drunken Brawler, Gunslinger-style Tinkerer, plus more as time allows. Each has 3 abilities, HP, a stat spread and a one-line personality for the story to joke about.

**World (my call, easy to swap).** Barcadia: a lawless port city built around the world's oldest bar, where the dead are served last call and debts are paid in souls. The opening campaign: someone is stealing the last-call bell that keeps the dead in their seats. Lilith and Uthred from Curtis's novel appear as heroes only, not as a retelling of the novel. If Curtis shares more about his own Barcadia, the story text is replaced; the engine does not change.

**Look.** Same cantina style as the app; a parchment/lamplight variant for the campaign; tiles drawn as framed cards with icons; health and mana bars; a dice roll that animates briefly.

## What is left to the builder
Exact numbers (HP, damage, difficulty), the wording of the 150+ cards, the final standard hero list, and the layout of the party sheet and map view on a phone.

## Calls I made (change on request)
- Heroes are unique per room; larger parties get the same encounters with scaled enemy HP.
- Plague Mend's 2-hour timer uses the real clock stored in room state, shown to the ally.
- Dice are seeded (room + round + player), so a reload gives the same roll.
- Campaign progress lives in the room state; if the room is abandoned, it is gone.
