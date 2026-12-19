// Trivia Gauntlet rules: no screens in here, only plain functions so Node can test them.
// Phases: q qr | mgintro mg mgr mgend | speed speedr | sd sdr | won
const TG = {hearts: 2, perSet: 5, goal: 10, strikes: 3, beats: {wyr: 3, likely: 3, cah: 2, murder: 3}, extra: 3};
const TG_KINDS = ['wyr', 'likely', 'cah', 'murder'];
const TG_TITLE = {wyr: 'Read the Room', likely: 'Roast Battle', cah: 'Punchline Duel', murder: 'Last Breath'};
const TG_RULES = {
  wyr: 'Guess which option the crowd will pick. Guess wrong and you lose.',
  likely: 'The crowd votes for who fits the prompt best. The most votes loses.',
  cah: 'Play the funniest card. The crowd votes. The fewest votes loses.',
  murder: 'Answer brutal questions. Wrong answers snuff your candles, two if the crowd marked you.'
};
const tgClone = tg => JSON.parse(JSON.stringify(tg));
const tgAll = tg => Object.keys(tg.hearts);
const tgAlive = tg => tgAll(tg).filter(p => tg.hearts[p] > 0);
const tgDead = tg => tgAll(tg).filter(p => tg.hearts[p] <= 0);

function tgNew(players){
  return {hearts: Object.fromEntries(players.map(p => [p, TG.hearts])), set: 1, qi: 0, phase: 'q', sc: {},
    speed: null, mg: null, sd: null, winner: null, lastKind: null};
}

// Everyone who has to answer before the host's phone can reveal this phase.
function tgRequired(tg){
  if (tg.phase === 'q') return tgAlive(tg);
  if (tg.phase === 'speed') return tg.speed.in;
  if (tg.phase === 'mg') return tgAll(tg);
  if (tg.phase === 'sd') return tg.sd.who;
  return [];
}

function tgQuestion(room, tg, round){
  let x;
  if (tg.speed) {
    const pool = [...TRIVIA.map(([cat, q, right, ...wrong]) => ({cat, q, right, wrong, tier: 0})), ...HARD];
    x = shuffled(pool, room + '|tg-speed')[tg.speed.n % pool.length];
  } else if (tg.qi < 2) {
    const [cat, q, right, ...wrong] = shuffled(TRIVIA, room + '|tg-easy')[((tg.set - 1) * 2 + tg.qi) % TRIVIA.length];
    x = {cat, q, right, wrong, tier: tg.qi + 1};
  } else {
    const pool = shuffled(HARD.filter(h => h.tier === tg.qi + 1), room + '|tg-hard' + (tg.qi + 1));
    x = pool[(tg.set - 1) % pool.length];
  }
  return {...x, options: shuffled([x.right, ...x.wrong], `${room}|tg-opts|${round}`)};
}

function tgBeat(room, tg, round){
  const m = tg.mg, i = tg.set * 5 + m.beat;
  if (m.kind === 'wyr') { const [a, b] = shuffled(WYR, room + '|tg-wyr')[i % WYR.length]; return {a, b}; }
  if (m.kind === 'likely') return {prompt: shuffled(LIKELY, room + '|tg-likely')[i % LIKELY.length]};
  if (m.kind === 'cah') {
    const black = shuffled(BLACK, room + '|tg-black')[i % BLACK.length];
    return {black, hands: Object.fromEntries(m.who.map(p => [p, shuffled(WHITE, `${room}|tg-white|${i}|${p}`).slice(0, 4)]))};
  }
  const x = shuffled(HARD.filter(h => h.tier >= 4), room + '|tg-mur')[i % HARD.filter(h => h.tier >= 4).length];
  return {...x, options: shuffled([x.right, ...x.wrong], `${room}|tg-mopts|${round}`)};
}

function tgBeatScore(kind, beat, who, picks, audience){
  const out = Object.fromEntries(who.map(p => [p, 0])), tally = {};
  for (const a of audience) if (picks[a] != null) tally[picks[a]] = (tally[picks[a]] || 0) + 1;
  if (kind === 'wyr') {
    const A = tally.a || 0, B = tally.b || 0;
    if (A !== B) for (const p of who) out[p] = picks[p] === (A > B ? 'a' : 'b') ? 1 : 0;
  } else if (kind === 'likely') for (const p of who) out[p] = -(tally[p] || 0);
  else if (kind === 'cah') for (const p of who) out[p] = tally[p] || 0;
  else {
    let marked = null, best = 0, tie = false;
    for (const p of who) { const n = tally[p] || 0; if (n > best) { best = n; marked = p; tie = false; } else if (n === best && n > 0) tie = true; }
    if (tie) marked = null;
    for (const p of who) out[p] = picks[p] === beat.right ? 0 : -(p === marked ? 2 : 1);
  }
  return out;
}

function tgLosers(pts, who){
  const low = Math.min(...who.map(p => pts[p]));
  return who.every(p => pts[p] === low) ? null : who.filter(p => pts[p] === low);
}

function tgWave(room, tg){
  const s = tg.sd, [lo, hi] = shuffled(SPECTRA, room + '|tg-wave')[s.n % SPECTRA.length].split('|');
  return {lo, hi, giver: tgAll(tg).find(p => !s.who.includes(p)) || null, target: Math.floor(rng(`${room}|tg-target|${s.n}`)() * 101)};
}

function tgStartDuel(room, t){
  const alive = tgAlive(t), score = p => t.sc[p] || 0;
  let who = [];
  for (const v of [...new Set(alive.map(score))].sort((a, b) => a - b)) {
    who = who.concat(alive.filter(p => score(p) === v));
    if (who.length >= 2) break;
  }
  const audience = tgAll(t).filter(p => !who.includes(p));
  const kind = audience.length ? shuffled(TG_KINDS.filter(k => k !== t.lastKind), `${room}|tg-kind|${t.set}`)[0] : 'murder';
  t.mg = {kind, who, beat: 0, pts: Object.fromEntries(who.map(p => [p, 0])), last: null, done: false, losers: null};
}

// Grades whatever is on screen. picks = {player: pick}.
function tgReveal(room, tg, round, picks){
  const t = tgClone(tg);
  if (t.phase === 'q') {
    const q = tgQuestion(room, t, round);
    for (const p of tgAlive(t)) if (picks[p] === q.right) t.sc[p] = (t.sc[p] || 0) + 1;
    t.phase = 'qr';
  } else if (t.phase === 'speed') {
    const s = t.speed, q = tgQuestion(room, t, round);
    for (const p of [...s.in]) {
      if (picks[p] === q.right) s.ok[p]++;
      else if (++s.bad[p] >= TG.strikes) s.in = s.in.filter(x => x !== p);
    }
    const hit = s.everyone.filter(p => s.ok[p] >= TG.goal);
    if (hit.length) s.end = hit.length === 1 ? {winner: hit[0]} : {tied: hit};
    else if (s.in.length === 1) s.end = {winner: s.in[0]};
    else if (!s.in.length) {
      const best = Math.max(...s.everyone.map(p => s.ok[p])), top = s.everyone.filter(p => s.ok[p] === best);
      s.end = top.length === 1 ? {winner: top[0]} : {tied: top};
    }
    t.phase = 'speedr';
  } else if (t.phase === 'mg') {
    const m = t.mg, audience = tgAll(t).filter(p => !m.who.includes(p));
    m.last = tgBeatScore(m.kind, tgBeat(room, t, round), m.who, picks, audience);
    for (const p of m.who) m.pts[p] += m.last[p];
    const base = TG.beats[m.kind];
    if (m.beat + 1 >= base) {
      const l = tgLosers(m.pts, m.who);
      if (l) { m.done = true; m.losers = l; }
      else if (m.beat + 1 >= base + TG.extra) { m.done = true; m.losers = [shuffled(m.who, `${room}|tg-coin|${t.set}`)[0]]; }
    }
    t.phase = 'mgr';
  } else if (t.phase === 'sd') {
    const s = t.sd, w = tgWave(room, t), dist = {};
    for (const p of s.who) dist[p] = picks[p] == null ? 101 : Math.abs(+picks[p] - w.target);
    const best = Math.min(...s.who.map(p => dist[p])), top = s.who.filter(p => dist[p] === best);
    s.last = {target: w.target, dist};
    if (!w.giver || s.n >= 2 || top.length === 1) s.winner = top.length === 1 && w.giver ? top[0] : shuffled(top, `${room}|tg-sd|${s.n}`)[0];
    t.phase = 'sdr';
  }
  return t;
}

// Moves past a result screen.
function tgAdvance(room, tg){
  const t = tgClone(tg);
  if (t.phase === 'qr') {
    if (t.qi < TG.perSet - 1) { t.qi++; t.phase = 'q'; }
    else { tgStartDuel(room, t); t.phase = 'mgintro'; }
  } else if (t.phase === 'mgintro') t.phase = 'mg';
  else if (t.phase === 'mgr') {
    if (t.mg.done) {
      for (const p of t.mg.losers) t.hearts[p] = Math.max(0, t.hearts[p] - 1);
      t.lastKind = t.mg.kind;
      t.phase = 'mgend';
    } else { t.mg.beat++; t.phase = 'mg'; }
  } else if (t.phase === 'mgend') {
    t.sc = {}; t.set++; t.qi = 0;
    const alive = tgAlive(t);
    if (alive.length <= 1) { t.winner = alive[0]; t.phase = 'won'; }
    else if (tgDead(t).length >= 2) {
      t.speed = {in: alive, everyone: alive, ok: Object.fromEntries(alive.map(p => [p, 0])), bad: Object.fromEntries(alive.map(p => [p, 0])), n: 0, end: null};
      t.phase = 'speed';
    } else t.phase = 'q';
  } else if (t.phase === 'speedr') {
    const end = t.speed.end;
    if (end && end.winner) { t.winner = end.winner; t.phase = 'won'; }
    else if (end) { t.sd = {who: end.tied, n: 0, last: null, winner: null}; t.phase = 'sd'; }
    else { t.speed.n++; t.phase = 'speed'; }
  } else if (t.phase === 'sdr') {
    if (t.sd.winner) { t.winner = t.sd.winner; t.phase = 'won'; }
    else { t.sd.n++; t.sd.last = null; t.phase = 'sd'; }
  }
  return t;
}
