# Barcadia Campaign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add "Barcadia", a co-op, 18+ fantasy campaign (story chapters, tile map, cards, d20 combat, 4 named heroes plus 14+ standard heroes) to Game Night, playable by 2 to 12 phones in one room.

**Architecture:** A pure rules engine (`barcadia.js`, plain globals, no DOM) takes the campaign state plus every player's chosen action and returns the next state, using seeded dice so any phone gets the same result. Curtis's phone calls the engine and writes the result into the room's shared state; other phones only render it. Story and card content live in data files; the UI is one new view in `index.html`.

**Tech Stack:** Vanilla JS in `index.html` plus script files (same as the other games), MQTT room sync already in the app, Node (built-in `assert`, `vm`) for engine tests, Playwright (existing `t.py` harness) for multi-phone tests.

**Spec:** `docs/superpowers/specs/2026-12-18-barcadia-campaign-design.md`

## Global Constraints

- Static site on GitHub Pages; no server, no new dependencies.
- Dice are seeded from `room + round + player` through the existing `rng`/`shuffled`; never `Math.random` (it is used only to make the room code).
- Raise `VERSION` in `index.html` and the `?v=` on every script tag with this change.
- Party size 2 to 12; heroes unique per room; named heroes (Curtis, Sadie, Adam, Chase) selectable only by that person.
- Roster: the 4 named heroes plus at least 14 standard heroes, each with 3 abilities.
- Content target: 8+ chapters, 150+ tiles and cards combined.
- Plague Mend countdown is exactly 2 hours of real time (7,200,000 ms), stored as an absolute timestamp.
- Soul Mana: starts at a base pool, no cap, refills only by consuming a defeated enemy's soul.
- Tone: crude, drinking, gore, innuendo; no explicit sexual content. No artwork.

## Review Focus

- A phone reloads or the host reloads mid-round: same dice, same scene, nobody's pick lost.
- A player closes the app with an action pending: Curtis can resolve with that player defaulting to Defend instead of the game hanging.
- Whole party reaches 0 HP: a defeat screen with "retry chapter", not a stuck state.
- Plague Mend timer expires while nobody resolves a round, or after a reload: Poisoned is applied on the next resolve/render, and a rest clears the timer.
- Chase's twin identity must not appear in any rendered text or state field readable on his phone before combat starts; Adam's lie-flagged choices are disabled client-side and rejected by the engine.

---

## File structure

- `barcadia.js` (new): engine, ~one responsibility: rules. Globals: `roll`, `d20`, `newCampaign`, `legalActions`, `resolveRound`, `drawScene`, `nextStep`, `expirePlague`, `twinWho`.
- `barcadia-heroes.js` (new): `const HEROES`.
- `barcadia-story.js` (new): `const WORLD`, `const CHAPTERS`, `const TILES`.
- `barcadia-cards.js` (new): `const ENCOUNTERS, HAZARDS, EVENTS, LOOT, COMPLICATIONS`.
- `index.html` (modify): tile, `barView()`, hero select, party sheet, parchment CSS, `start`/`render` wiring.
- `tests/load.js`, `tests/run.js`, `tests/*.test.js` (new): Node tests. `t8.py` (new): browser test.

Shared shapes (all tasks use these exact names):

- `Hero = {id, name, forPlayer?: string, cls, blurb, hp, speed, abilities: Ability[3]}`
- `Ability = {id, name, text, kind: 'attack'|'heal'|'guard'|'buff'|'summon'|'utility', power: [count, sides, bonus], cost?: number, cd?: number, target: 'enemy'|'ally'|'self'|'all'}`
- `Member = {hero: string, hp, maxHp, mana: number, status: string[], cd: {[abilityId]: number}, items: string[], bite: {until: number}|null}`
- `Scene = {kind: 'combat'|'boss'|'event'|'hazard'|'rest'|'loot', id, title, text, enemies?: Enemy[], choices?: Choice[]}`
- `Enemy = {id, name, hp, maxHp, atk, ac, tier: 1|2|3}`, `Choice = {id, text, lie?: true, stat: 'might'|'wits'|'charm'|'nerve', dc: number, win: Effect, fail: Effect}`, `Effect = {text, hp?: number, mana?: number, item?: string, gold?: number}`
- `Action = {act: string, target?: string}` (act is an ability id, `'attack'`, `'defend'`, `'item:<id>'`, or a Choice id)
- `Camp = {chapter, step, path: string[], party: {[player]: Member}, scene: Scene|null, phase: 'scene'|'result'|'vote'|'over', log: string[], combat: boolean}`

### Task 1: Test harness and dice

**Files:** Create `tests/load.js`, `tests/run.js`, `tests/dice.test.js`, `barcadia.js` (start).

**Interfaces:**
- Produces: `load(files: string[]): object` in `tests/load.js` (runs the files, plus the `rng`/`shuffled` functions copied out of `index.html`, in one `vm` context and returns the context). `roll(seed: string, sides: number): number` in `barcadia.js` (1..sides). `d20(seed: string, mod: number): {die: number, total: number}`.

- [ ] **Step 1: Write failing test** `tests/dice.test.js`: `roll('ABCD|1|Curtis|0', 20)` equals itself on a second call and is between 1 and 20; over 2000 different seeds every value 1..20 appears; `d20(s, 3).total === d20(s, 3).die + 3`.
- [ ] **Step 2: Run** `node tests/run.js` → FAIL (`roll` not defined).
- [ ] **Step 3: Implement** `roll` over the existing `rng` (extract `rng` and `shuffled` from `index.html` by regex in `load.js`; do not copy them into `barcadia.js`).
- [ ] **Step 4: Run** `node tests/run.js` → PASS.
- [ ] **Step 5: Commit** `git add tests barcadia.js && git commit -m "Barcadia: test harness and seeded dice"`.

### Task 2: Hero roster

**Files:** Create `barcadia-heroes.js`, `tests/heroes.test.js`.

**Interfaces:** Produces `const HEROES: Hero[]`; `heroesFor(player: string): Hero[]` (standard heroes plus that player's named hero if any, excluding other players' named heroes).

- [ ] **Step 1: Write failing test:** at least 18 heroes; ids unique; exactly 4 have `forPlayer` (`Curtis` carrion-warlock, `Sadie` lilith, `Adam` uthred, `Chase` twins); at least 14 without; every hero has 3 abilities with ids unique across all heroes; every ability has `kind`, `target` and a valid `power`; `heroesFor('Peyton')` has no named hero and `heroesFor('Chase')` includes `twins`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Write the roster.** Named heroes per the spec (abilities: Warlock `grave-call` (summon, with option wolf/owl/bear/manatee), `vermin-wall` (guard), `plague-mend` (heal); Lilith `backstab`, `vanish`, `poison-blades` with cooldowns; Uthred `smite`, `lay-on-hands`, `oath-ward`; Twins `gore`/`rage`/`sing`/`breath` split across `minotaur` and `dragonborn` lists via an extra `twin` field). Standard heroes: Fighter, Rogue, Cleric, Wizard, Ranger, Monk, Druid, Bard, Barbarian, Paladin, Sorcerer, Warlock, Alchemist, Necromancer's Apprentice, Drunken Brawler, Tinkerer, plus two more. Each gets a one-line funny `blurb`. HP 24 to 40.
- [ ] **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: hero roster`.

### Task 3: Core round resolution

**Files:** Modify `barcadia.js`; Create `tests/combat.test.js`.

**Interfaces:**
- Consumes: `roll`, `d20`, `HEROES`.
- Produces: `legalActions(camp: Camp, player: string): Action[]`; `resolveRound(camp: Camp, picks: {[player]: Action}, seed: string, now: number): {camp: Camp, log: string[]}` (pure; does not mutate its input). Order: players by initiative `d20(seed+'|init|'+player, hero.speed)` descending, then enemies. Attack hits if `d20 + might bonus >= enemy.ac`; damage is the ability's `power`. A missing pick counts as `{act: 'defend'}`. Defeated enemies are listed in `camp.scene.enemies` with `hp: 0`; members at 0 HP get status `down` and are skipped.

- [ ] **Step 1: Write failing tests** with a fixture camp (2 players, 1 enemy hp 10 ac 10): same inputs give identical output and the input camp is unchanged; a missing pick defends (damage taken is halved, rounded down); enemy at 0 HP is marked defeated and `camp.phase` becomes `'result'`; a downed member has no legal actions except none (empty array); an ability on cooldown is not in `legalActions`; `cd` counts down by 1 each round.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** the signatures above. **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: round resolution`.

### Task 4: Signature mechanics

**Files:** Modify `barcadia.js`; Create `tests/specials.test.js`.

**Interfaces:**
- Produces: `twinWho(room: string, round: number, player: string): 'minotaur'|'dragonborn'`; `expirePlague(camp: Camp, now: number): Camp` (adds status `poisoned` to any member whose `bite.until <= now` and clears `bite`); constants `BASE_MANA = 6`, `PLAGUE_MS = 7200000`, `PLAGUE_HEAL = {rat: 4, bat: 6, crow: 8}`, `BEAST_COST = {wolf: 2, owl: 2, bear: 4, manatee: 3}`, `SOUL_GAIN = 3` (plus the enemy's `tier`).

- [ ] **Step 1: Write failing tests:** (a) Warlock: casting `grave-call` with `{act:'grave-call', target:'bear'}` costs 4 mana and fails with a log line if mana is short; manatee damage is doubled when `camp.scene.water === true`; defeating an enemy gives `mana` +3 + tier only if Curtis chose `consume` that round, otherwise no mana; mana is never capped (give 100, stays 100). (b) `vermin-wall` absorbs the next hit up to its value and deals 2 back to a melee attacker. (c) `plague-mend` with target rat heals 4, sets `bite.until === now + PLAGUE_MS`; `expirePlague(camp, now + PLAGUE_MS - 1)` does nothing; at `now + PLAGUE_MS` the ally is `poisoned`; a rest (`rest: true` scene result) clears both `bite` and `poisoned` from it. (d) Lilith: `backstab` against an unhit enemy deals +1 die; `vanish` goes on cooldown 3. (e) Twins: `twinWho` is deterministic for the same `(room, round, player)` and returns both values across 200 rounds; with `camp.combat === false` the Twins member's resolved log line never names which twin acted; the chosen ability must be from that twin's list or the engine substitutes that twin's basic attack and logs it. (f) Uthred: a pick that is a choice with `lie: true` is rejected by the engine (action becomes `defend`, log says the oath held).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** inside `resolveRound`/`legalActions` through small per-hero hook functions keyed by hero id (one function per hero, not a growing if-chain). **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: signature hero mechanics`.

### Task 5: Campaign flow

**Files:** Modify `barcadia.js`; Create `tests/flow.test.js`.

**Interfaces:**
- Consumes: `CHAPTERS`, `TILES`, `ENCOUNTERS`, `HAZARDS`, `EVENTS`, `LOOT`, `COMPLICATIONS` (stubbed in the test until Tasks 6 and 7 land).
- Produces: `newCampaign(room: string, picks: {[player]: string}): Camp` (HP from hero, Warlock mana `BASE_MANA`); `drawScene(camp: Camp, room: string): Scene` (seeded by `room|chapter|step`; enemy HP scaled `+15%` per player above 4); `nextStep(camp: Camp, vote: string|null, room: string): Camp` (advances the tile; after the chapter's last tile advances `chapter`; a `rest` tile heals 25% and sets `rest: true`; the final chapter's boss sets `phase: 'over'` with `camp.won = true`); `retryChapter(camp: Camp): Camp`.

- [ ] **Step 1: Write failing tests:** `newCampaign` rejects duplicate heroes and a named hero chosen by the wrong player and more than 12 players (throws `Error` with those messages); `drawScene` is identical for the same inputs and differs between steps; scaling: boss HP with 12 players is greater than with 4; when every member is `down`, `resolveRound` returns `phase: 'over'` and `won: false`, and `retryChapter` restores all members to half HP at the chapter's first step; `nextStep` with a branch vote picks the tile named by the most votes, ties broken by seeded `roll`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: campaign flow`.

### Task 6: World, chapters and tiles

**Files:** Create `barcadia-story.js`, `tests/story.test.js`.

**Interfaces:** Produces `const WORLD = {name, blurb}`, `const CHAPTERS: {id, title, intro, outro, tiles: string[], boss: string}[]`, `const TILES: {id, title, text, kind: Scene['kind'], pool?: string, next: string[]}[]`.

- [ ] **Step 1: Write failing test:** at least 8 chapters; every chapter has 8 to 12 tiles and its `boss` is one of them; every tile `next` id exists; at least 100 tiles; ids unique; every `text` is between 40 and 400 characters; no tile text contains the words from a small banned list (explicit sexual terms) defined in the test.
- [ ] **Step 2: Run** → FAIL. **Step 3: Write the content** per the spec: Barcadia, the lawless port city around the world's oldest bar; opening arc is the stolen last-call bell; chapters escalate from the tavern floor to the cellar of the dead to the sunken bar-ship to the bottom of the last glass. Lilith and Uthred appear as heroes with 2 to 3 personalized lines on their tiles. Funny, crude, never explicit. **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: story and tiles`.

### Task 7: Card decks

**Files:** Create `barcadia-cards.js`, `tests/cards.test.js`.

**Interfaces:** Produces `ENCOUNTERS: Scene[]` (combat, 40+), `HAZARDS: Scene[]` (20+), `EVENTS: Scene[]` (40+, each with 2 to 3 `Choice`s, at least one `lie: true` choice in 10 of them), `LOOT: {id, name, text, effect}[]` (30+), `COMPLICATIONS: Scene[]` (20+).

- [ ] **Step 1: Write failing test:** counts above; ids unique across all decks; every `Choice.stat` and `dc` (6 to 18) valid; every combat enemy has `hp > 0`, `ac` 8 to 16, `tier` 1 to 3; every `pool` named in `TILES` exists as a deck name; total cards plus tiles is at least 150.
- [ ] **Step 2: Run** → FAIL. **Step 3: Write the content** (tavern brawls, cursed jukebox, shady merchant, mimic keg, bard-hating ghosts, etc.). **Step 4: Run** → PASS. **Step 5: Commit** `Barcadia: card decks`.

### Task 8: UI

**Files:** Modify `index.html`.

**Interfaces:**
- Consumes: the engine globals; existing `state`, `answerOf`, `send`, `save`, `host`, `render`, `nameButtons`.
- Produces: tile `data-game="bar"`; section `#bar`; `barView(seat: number): void`, `barPick(): void` (hero select), `barSheet(player: string): HTMLElement`.

- [ ] **Step 1: Write a failing browser check** (added to `t8.py`, Task 9): selecting the Barcadia tile with 2 players shows hero buttons and no page errors. Run `python3 t8.py` → FAIL.
- [ ] **Step 2: Wire it up.** Add the tile (Barcadia, "18+ co-op campaign. Heroes, tiles, dice."), accent `body[data-game=bar]{--g:#e0a030}` and a parchment/lamplight panel style; add `'bar'` to the `render` game lists; add the script tags (`?v=4`) in dependency order; set `VERSION = 4`; in `start()` carry `camp: state?.camp || null` and refuse more than 12 players for `bar`.
- [ ] **Step 3: Hero select.** While `state.game === 'bar' && !state.camp`: each player's pick is sent with `vote`-style answer `{hero}`; taken heroes are disabled; Curtis sees "Begin" (enabled when everyone has picked) which calls `newCampaign` and `save({camp, revealed: false})`.
- [ ] **Step 4: Scene view.** Shows chapter and tile title, text, enemies with HP bars, the party strip (name, hero, HP, mana for the Warlock, statuses, a visible bite scar and a countdown for a bitten ally), your actions from `legalActions` (lie-flagged choices disabled for Adam), a text-only dice reveal after resolve, and the log. Chase's card shows "Twins" with no twin name until `camp.combat`.
- [ ] **Step 5: Host controls.** Curtis's phone calls `resolveRound` automatically once every living player has an answer for this round, guarded so it only runs once per round, and shows a "Resolve now" button that fills missing picks with defend. After resolve, "Continue" runs `nextStep` (branch vote if `next` has 2+ options) and bumps `round` with `save`. Defeat shows "Retry chapter"; victory shows the ending. Call `expirePlague(camp, Date.now())` before every render on the host and before every resolve.
- [ ] **Step 6: Run** `python3 t8.py` → hero select check PASS. **Step 7: Commit** `Barcadia: UI`.

### Task 9: Multi-phone browser tests

**Files:** Create `t8.py` (based on `t.py`'s fake-mqtt harness).

- [ ] **Step 1:** 4 players (Curtis, Sadie, Adam, Chase): pick named heroes, Curtis begins, all submit an action, the party strip is identical on every page, no page errors for 3 rounds. Assert Chase's page text never contains `Minotaur` or `Dragonborn` before combat.
- [ ] **Step 2:** 12 players pick 12 distinct heroes and the 13th hero click is disabled for a taken one; round resolves; reload one non-host page mid-round and assert the same scene title and dice text.
- [ ] **Step 3:** Skip the action of one player, press "Resolve now" and assert the round advances. Wipe the party (set a camp with all members at 1 HP via a test hook on `state`) and assert the defeat screen with "Retry chapter".
- [ ] **Step 4:** Run `python3 t8.py` → PASS, then `python3 t7.py` (trivia) still PASS. Commit `Barcadia: browser tests`.

### Task 10: Deploy

- [ ] **Step 1:** Confirm `VERSION = 4` and every script uses `?v=4`; run `node tests/run.js` and `python3 t8.py`.
- [ ] **Step 2:** `git push -q origin HEAD:main`; check `gh api repos/Impetigiois/spyfall/deployments` shows success.
- [ ] **Step 3:** Tell Curtis to refresh, copy the new invite link (ending `v=4`), and send it to everyone.
