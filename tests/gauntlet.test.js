const assert = require('assert');
const {load} = require('./load');
const G = load(['trivia.js', 'wyr.js', 'likely.js', 'cah.js', 'hard.js', 'tests/stub-wave.js', 'gauntlet.js']);
const P = ['Ann', 'Bob', 'Cy', 'Di', 'Ed'];
const room = 'TEST';
const answerAll = (tg, q, who, right) => Object.fromEntries(who.map(p => [p, right.includes(p) ? q.right : 'nope']));

test('hard questions: 3 tiers, enough of each, well formed', () => {
  for (const tier of [3, 4, 5]) {
    const set = G.HARD.filter(h => h.tier === tier);
    assert.ok(set.length >= 14, `tier ${tier} has ${set.length}`);
    for (const h of set) {
      assert.strictEqual(h.wrong.length, 3, h.q);
      assert.strictEqual(new Set([h.right, ...h.wrong]).size, 4, h.q);
      assert.ok(h.q.endsWith('?'), h.q);
    }
  }
  assert.strictEqual(new Set(G.HARD.map(h => h.q)).size, G.HARD.length);
});

test('a new game gives everyone two hearts', () => {
  const tg = G.tgNew(P);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(tg.hearts)), {Ann: 2, Bob: 2, Cy: 2, Di: 2, Ed: 2});
  assert.strictEqual(tg.phase, 'q');
});

test('questions 1-2 are easy, 3-5 climb through the hard tiers, and sets never repeat a question', () => {
  const tg = G.tgNew(P), seen = new Set(), tiers = [];
  for (let set = 1; set <= 3; set++) for (let qi = 0; qi < 5; qi++) {
    const q = G.tgQuestion(room, {...tg, set, qi}, set * 10 + qi);
    assert.ok(!seen.has(q.q), 'repeat: ' + q.q);
    seen.add(q.q);
    if (set === 1) tiers.push(q.tier);
    assert.strictEqual(q.options.length, 4);
    assert.ok(q.options.includes(q.right));
  }
  assert.deepStrictEqual(tiers, [1, 2, 3, 4, 5]);
  assert.deepStrictEqual(G.tgQuestion(room, tg, 7), G.tgQuestion(room, tg, 7));
});

test('revealing a question scores only living players', () => {
  let tg = G.tgNew(P);
  tg.hearts.Ed = 0;
  const q = G.tgQuestion(room, tg, 1);
  tg = G.tgReveal(room, tg, 1, {Ann: q.right, Bob: q.right, Ed: q.right, Cy: 'nope'});
  assert.strictEqual(tg.phase, 'qr');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(tg.sc)), {Ann: 1, Bob: 1});
});

test('after question five the lowest two duel, and ties for last all play', () => {
  const base = G.tgNew(P);
  base.phase = 'qr'; base.qi = 4;
  let tg = G.tgAdvance(room, {...base, sc: {Ann: 5, Bob: 3, Cy: 2, Di: 1, Ed: 0}});
  assert.strictEqual(tg.phase, 'mgintro');
  assert.deepStrictEqual([...tg.mg.who].sort(), ['Di', 'Ed']);
  tg = G.tgAdvance(room, {...base, sc: {Ann: 5, Bob: 1, Cy: 1, Di: 1, Ed: 4}});
  assert.deepStrictEqual([...tg.mg.who].sort(), ['Bob', 'Cy', 'Di']);
  tg = G.tgAdvance(room, {...base, sc: {Ann: 5, Bob: 0, Cy: 2, Di: 2, Ed: 4}});
  assert.deepStrictEqual([...tg.mg.who].sort(), ['Bob', 'Cy', 'Di']);
});

test('the duel kind avoids the last one and falls back to murder with no audience', () => {
  const base = G.tgNew(['Ann', 'Bob']);
  base.phase = 'qr'; base.qi = 4; base.sc = {Ann: 1, Bob: 0};
  assert.strictEqual(G.tgAdvance(room, base).mg.kind, 'murder');
  const big = G.tgNew(P);
  big.phase = 'qr'; big.qi = 4; big.sc = {Ann: 5, Bob: 3, Cy: 2, Di: 1, Ed: 0}; big.lastKind = 'wyr';
  assert.notStrictEqual(G.tgAdvance(room, big).mg.kind, 'wyr');
});

test('beat scoring: read the room, roast, punchline, last breath', () => {
  const who = ['Ann', 'Bob'], aud = ['Cy', 'Di', 'Ed'];
  const s = (kind, beat, picks) => JSON.parse(JSON.stringify(G.tgBeatScore(kind, beat, who, picks, aud)));
  assert.deepStrictEqual(s('wyr', {}, {Ann: 'a', Bob: 'b', Cy: 'a', Di: 'a', Ed: 'b'}), {Ann: 1, Bob: 0});
  assert.deepStrictEqual(s('wyr', {}, {Ann: 'a', Bob: 'b', Cy: 'a', Di: 'b', Ed: 'a'}), {Ann: 1, Bob: 0});
  assert.deepStrictEqual(s('likely', {}, {Cy: 'Ann', Di: 'Ann', Ed: 'Bob'}), {Ann: -2, Bob: -1});
  assert.deepStrictEqual(s('cah', {}, {Cy: 'Ann', Di: 'Ann', Ed: 'Bob'}), {Ann: 2, Bob: 1});
  assert.deepStrictEqual(s('murder', {right: 'X'}, {Ann: 'X', Bob: 'Y', Cy: 'Bob', Di: 'Bob', Ed: 'Ann'}), {Ann: 0, Bob: -2});
  assert.deepStrictEqual(s('murder', {right: 'X'}, {Ann: 'Y', Bob: 'Y'}), {Ann: -1, Bob: -1});
});

function duel(kind, who, scripted){
  let tg = G.tgNew(P);
  tg.phase = 'mg';
  tg.mg = {kind, who, beat: 0, pts: Object.fromEntries(who.map(p => [p, 0])), done: false, losers: null};
  const out = [];
  for (let i = 0; i < 12 && tg.phase !== 'mgend'; i++) {
    tg = G.tgReveal(room, tg, i + 1, scripted(tg, i));
    tg = G.tgAdvance(room, tg);
    out.push(tg.phase);
  }
  return tg;
}

test('a duel ends after its beats and the loser loses a heart', () => {
  const tg = duel('likely', ['Di', 'Ed'], () => ({Ann: 'Ed', Bob: 'Ed', Cy: 'Di'}));
  assert.strictEqual(tg.phase, 'mgend');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(tg.mg.losers)), ['Ed']);
  assert.strictEqual(tg.hearts.Ed, 1);
  assert.strictEqual(tg.hearts.Di, 2);
});

test('a duel that stays tied plays extra beats, then fate decides one loser', () => {
  const tg = duel('likely', ['Di', 'Ed'], () => ({}));
  assert.strictEqual(tg.phase, 'mgend');
  assert.strictEqual(tg.mg.losers.length, 1);
  assert.strictEqual(tg.mg.beat, 3 + 3 - 1);
});

test('second dead player triggers the speed round; one survivor wins outright', () => {
  let tg = G.tgNew(P);
  tg.phase = 'mgend'; tg.hearts = {Ann: 2, Bob: 2, Cy: 2, Di: 0, Ed: 0}; tg.mg = {kind: 'wyr'};
  tg = G.tgAdvance(room, tg);
  assert.strictEqual(tg.phase, 'speed');
  assert.deepStrictEqual([...tg.speed.in].sort(), ['Ann', 'Bob', 'Cy']);
  let w = G.tgNew(P);
  w.phase = 'mgend'; w.hearts = {Ann: 2, Bob: 0, Cy: 0, Di: 0, Ed: 0}; w.mg = {kind: 'wyr'};
  w = G.tgAdvance(room, w);
  assert.strictEqual(w.phase, 'won');
  assert.strictEqual(w.winner, 'Ann');
  let q = G.tgNew(P);
  q.phase = 'mgend'; q.hearts = {Ann: 2, Bob: 1, Cy: 1, Di: 0, Ed: 1}; q.mg = {kind: 'wyr'};
  assert.strictEqual(G.tgAdvance(room, q).phase, 'q');
});

function speed(who){
  const tg = G.tgNew(P);
  tg.phase = 'speed';
  tg.speed = {in: [...who], everyone: [...who], ok: Object.fromEntries(who.map(p => [p, 0])), bad: Object.fromEntries(who.map(p => [p, 0])), n: 0, end: null};
  return tg;
}
const stepSpeed = (tg, round, right) => {
  const q = G.tgQuestion(room, tg, round);
  const picks = Object.fromEntries(tg.speed.in.map(p => [p, right.includes(p) ? q.right : 'nope']));
  return G.tgAdvance(room, G.tgReveal(room, tg, round, picks));
};

test('speed round: three wrong answers eliminate, ten right wins', () => {
  let tg = speed(['Ann', 'Bob', 'Cy']);
  for (let i = 0; i < 3; i++) tg = stepSpeed(tg, i + 1, ['Ann', 'Bob']);
  assert.deepStrictEqual([...tg.speed.in].sort(), ['Ann', 'Bob']);
  assert.strictEqual(tg.phase, 'speed');
  for (let i = 3; i < 5; i++) tg = stepSpeed(tg, i + 1, ['Ann']);
  for (let i = 5; i < 9; i++) tg = stepSpeed(tg, i + 1, ['Ann', 'Bob']);
  assert.strictEqual(tg.speed.ok.Ann, 9);
  assert.strictEqual(tg.phase, 'speed');
  tg = stepSpeed(tg, 10, ['Ann']);
  assert.strictEqual(tg.phase, 'won');
  assert.strictEqual(tg.winner, 'Ann');
});

test('speed round: last one standing wins; a simultaneous finish goes to sudden death', () => {
  let tg = speed(['Ann', 'Bob']);
  for (let i = 0; i < 3; i++) tg = stepSpeed(tg, i + 1, ['Ann']);
  assert.strictEqual(tg.phase, 'won');
  assert.strictEqual(tg.winner, 'Ann');
  tg = speed(['Ann', 'Bob', 'Cy']);
  for (let i = 0; i < 10; i++) tg = stepSpeed(tg, i + 1, ['Ann', 'Bob']);
  assert.strictEqual(tg.phase, 'sd');
  assert.deepStrictEqual([...tg.sd.who].sort(), ['Ann', 'Bob']);
});

test('sudden death wavelength: closest guess wins, ties go again, giver is not a contestant', () => {
  let tg = G.tgNew(P);
  tg.phase = 'sd'; tg.sd = {who: ['Ann', 'Bob'], n: 0, last: null, winner: null};
  const w = G.tgWave(room, tg);
  assert.ok(!['Ann', 'Bob'].includes(w.giver));
  assert.ok(w.target >= 0 && w.target <= 100);
  const after = G.tgReveal(room, tg, 1, {Ann: w.target, Bob: (w.target + 30) % 101});
  assert.strictEqual(after.phase, 'sdr');
  assert.strictEqual(after.sd.winner, 'Ann');
  assert.strictEqual(G.tgAdvance(room, after).phase, 'won');
  const tie = G.tgReveal(room, tg, 1, {Ann: 0, Bob: 0});
  const wt = G.tgWave(room, tg);
  if (wt.target !== 0) {
    assert.strictEqual(tie.sd.winner, null);
    assert.strictEqual(G.tgAdvance(room, tie).phase, 'sd');
    assert.strictEqual(G.tgAdvance(room, tie).sd.n, 1);
  }
});

test('a whole game of random answers always ends with exactly one winner', () => {
  for (let seed = 0; seed < 25; seed++) {
    const r = 'SIM' + seed;
    let tg = G.tgNew(P.concat(['Fay', 'Gus']).slice(0, 3 + seed % 5)), round = 1, steps = 0;
    const rnd = (n, k) => G.rng(`${r}|${n}|${k}`)();
    while (tg.phase !== 'won' && steps++ < 4000) {
      if (['qr', 'mgintro', 'mgr', 'mgend', 'speedr', 'sdr'].includes(tg.phase)) { tg = G.tgAdvance(r, tg); round++; continue; }
      const picks = {}, who = G.tgRequired(tg);
      for (const p of who) {
        if (tg.phase === 'q' || tg.phase === 'speed') { const q = G.tgQuestion(r, tg, round); picks[p] = rnd(round, p) < 0.55 ? q.right : 'nope'; }
        else if (tg.phase === 'sd') picks[p] = Math.floor(rnd(round, p) * 101);
        else if (tg.phase === 'mg') {
          const m = tg.mg;
          if (m.kind === 'wyr') picks[p] = rnd(round, p) < 0.5 ? 'a' : 'b';
          else if (m.kind === 'murder') picks[p] = m.who.includes(p) ? (rnd(round, p) < 0.5 ? G.tgBeat(r, tg, round).right : 'nope') : m.who[Math.floor(rnd(round, p) * m.who.length)];
          else picks[p] = m.who[Math.floor(rnd(round, p) * m.who.length)];
        }
      }
      tg = G.tgReveal(r, tg, round, picks); round++;
    }
    assert.strictEqual(tg.phase, 'won', 'seed ' + seed + ' stuck in ' + tg.phase);
    assert.ok(tg.winner && Object.keys(tg.hearts).includes(tg.winner));
  }
});
