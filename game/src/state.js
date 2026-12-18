// Pure duel rules: 3 energy, draw 5, discard hand, block expires,
// poison ticks, deterministic Queen patterns across three HP phases.
import { BALANCE, buildDeck, cardById, shuffle } from './cards.js';
import { phaseForHp, intentOf } from './ai.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 1) {
  const rng = mulberry32(seed);
  const state = {
    rng, phase: 'title', hpPhase: 1, patternIndex: 0, turn: 1,
    player: { hp: BALANCE.playerHp, maxHp: BALANCE.playerHp, block: 0, poison: 0, poisonTurns: 0 },
    enemy: { hp: BALANCE.enemyHp, maxHp: BALANCE.enemyHp, block: 0, poison: 0, poisonTurns: 0 },
    energy: BALANCE.energyPerTurn, weaken: 0, feromonUsed: false,
    deck: buildDeck(rng), hand: [], discard: [], played: [],
    message: '', log: [], banner: '', score: 0, damageDealt: 0,
  };
  drawCards(state, BALANCE.handSize);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard.splice(0), state.rng);
    }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

function dealDamage(state, target, amount, isEnemy) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const dealt = amount - blocked;
  target.hp = Math.max(0, target.hp - dealt);
  if (isEnemy) state.damageDealt += dealt;
  return { dealt, blocked };
}

function checkPhase(state, events) {
  const now = phaseForHp(state.enemy.hp);
  if (now !== state.hpPhase && state.enemy.hp > 0) {
    state.hpPhase = now;
    state.patternIndex = 0;
    events.phaseBanner = now;
  }
}

export function canPlay(state, card) {
  if (state.phase !== 'play' || card.cost > state.energy) return false;
  if (card.id === 'feromon' && state.feromonUsed) return false;
  return true;
}

export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || !canPlay(state, card)) return null;
  state.hand.splice(index, 1);
  state.energy -= card.cost;
  const events = { card, hits: [], healed: 0, blocked: 0, phaseBanner: 0 };

  if (card.kind === 'hit') {
    events.hits.push(dealDamage(state, state.enemy, card.power, true));
  } else if (card.kind === 'multi') {
    for (let i = 0; i < card.hits; i++) events.hits.push(dealDamage(state, state.enemy, card.power, true));
  } else if (card.kind === 'block') {
    state.player.block += card.power;
    events.blocked = card.power;
  } else if (card.kind === 'heal') {
    const before = state.player.hp;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + card.power);
    events.healed = state.player.hp - before;
  } else if (card.kind === 'draw') {
    state.feromonUsed = true;
    drawCards(state, card.power);
  } else if (card.kind === 'poison') {
    state.enemy.poison = card.power;
    state.enemy.poisonTurns = card.turns;
  } else if (card.kind === 'trick') {
    state.player.block += card.power;
    events.blocked = card.power;
    state.weaken += card.weaken;
  }
  state.played.push(card);
  state.discard.push(card);
  checkPhase(state, events);
  if (state.enemy.hp <= 0) finishWin(state);
  return events;
}

export function finalScore(state) {
  if (state.phase === 'won') {
    return BALANCE.winBase + state.player.hp * BALANCE.winHpBonus
      + Math.max(0, BALANCE.winTurnPar - state.turn) * BALANCE.winTurnBonus;
  }
  return state.damageDealt * BALANCE.loseDamageScore;
}

function finishWin(state) {
  state.phase = 'won';
  state.score = finalScore(state);
}

// End of player turn: discard hand, Queen acts, then a fresh player turn.
export function endTurn(state) {
  if (state.phase !== 'play') return null;
  state.discard.push(...state.hand.splice(0));
  state.played = [];
  const events = { poisonDamage: 0, hits: [], blocked: 0, phaseBanner: 0, move: intentOf(state) };

  // Enemy block expires at the start of her turn; poison ticks first.
  state.enemy.block = 0;
  if (state.enemy.poisonTurns > 0) {
    events.poisonDamage = state.enemy.poison;
    state.enemy.hp = Math.max(0, state.enemy.hp - events.poisonDamage);
    state.damageDealt += events.poisonDamage;
    state.enemy.poisonTurns -= 1;
    if (state.enemy.poisonTurns === 0) state.enemy.poison = 0;
    checkPhase(state, events);
    if (state.enemy.hp <= 0) { finishWin(state); return events; }
  }

  const move = events.move;
  const weaken = state.weaken;
  state.weaken = 0;
  const hitOnce = (power) => {
    const reduced = Math.max(0, power - weaken);
    events.hits.push(dealDamage(state, state.player, reduced, false));
  };
  if (move.kind === 'attack' || move.kind === 'amuk') hitOnce(move.power);
  else if (move.kind === 'multi') { hitOnce(move.power); hitOnce(move.power); }
  else if (move.kind === 'attackBlock') { hitOnce(move.power); state.enemy.block += move.block; events.blocked = move.block; }
  else if (move.kind === 'block') { state.enemy.block += move.power; events.blocked = move.power; }
  else if (move.kind === 'poison') {
    state.player.poison = move.power;
    state.player.poisonTurns = move.turns;
  }
  state.patternIndex += 1;

  if (state.player.hp <= 0) {
    state.phase = 'lost';
    state.score = finalScore(state);
    return events;
  }

  // Fresh player turn: block expires, poison ticks, energy resets, draw 5.
  state.turn += 1;
  state.player.block = 0;
  state.energy = BALANCE.energyPerTurn;
  state.feromonUsed = false;
  if (state.player.poisonTurns > 0) {
    const dmg = state.player.poison;
    state.player.hp = Math.max(0, state.player.hp - dmg);
    events.playerPoisonDamage = dmg;
    state.player.poisonTurns -= 1;
    if (state.player.poisonTurns === 0) state.player.poison = 0;
    if (state.player.hp <= 0) {
      state.phase = 'lost';
      state.score = finalScore(state);
      return events;
    }
  }
  drawCards(state, BALANCE.handSize);
  return events;
}

// Deterministic showcase states for the four screenshots.
export function showcaseState(kind) {
  const s = newGame(7);
  s.phase = 'play';
  if (kind === 'play') {
    // Turn 3, phase 1: full hand, Queen intent visible.
    s.turn = 3; s.enemy.hp = 54; s.damageDealt = 16; s.player.hp = 33; s.player.block = 6;
    s.hand = ['serbu', 'cakar', 'cangkang', 'racun', 'gigitan'].map(cardById);
    s.discard = ['gigitan', 'sengat', 'feromon'].map(cardById);
    s.deck = s.deck.slice(0, 7);
    s.message = 'Giliran 3 — Ratu akan menyerang 7. Serbu sekarang, atau bertahan?';
    s.log = ['Kamu: Sengat Api -12 HP Ratu', 'Ratu: Serang 7, block menahan 6', 'Kamu: Cangkang Keras block 6'];
  } else if (kind === 'combo') {
    s.turn = 4; s.enemy.hp = 52; s.damageDealt = 18; s.player.hp = 29;
    s.hand = ['serbu', 'gigitan', 'tembok', 'madu', 'tipu'].map(cardById);
    s.message = 'Serbu Koloni! Seluruh sarang menyerbu Ratu.';
    s.log = ['Kamu: Racun Asam, Ratu keracunan', 'Ratu: Block 8'];
  } else if (kind === 'win') {
    s.turn = 8; s.phase = 'won'; s.hpPhase = 3;
    s.player.hp = 17; s.enemy.hp = 0; s.damageDealt = 70;
    s.hand = ['cangkang', 'gigitan'].map(cardById);
    s.played = ['serbu'].map(cardById);
    s.score = finalScore(s);
  } else if (kind === 'loss') {
    s.turn = 9; s.phase = 'lost'; s.hpPhase = 3;
    s.player.hp = 0; s.enemy.hp = 18; s.damageDealt = 52;
    s.hand = ['gigitan', 'cangkang'].map(cardById);
    s.score = finalScore(s);
  }
  return s;
}
