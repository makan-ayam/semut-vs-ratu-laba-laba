// All balance constants for Semut vs Ratu Laba-laba live in this one file.
export const BALANCE = {
  playerHp: 40,
  enemyHp: 70,
  energyPerTurn: 3,
  handSize: 5,
  winBase: 500,
  winHpBonus: 10,
  winTurnBonus: 20,
  winTurnPar: 15,
  loseDamageScore: 5,
};

// kind: hit, multi (damage x hits), block, heal, draw, poison, trick
export const CARD_TYPES = [
  { id: 'gigitan', name: 'Gigitan Kecil', suit: 'serang', icon: '🦷', cost: 1, kind: 'hit', power: 6, text: 'Damage 6' },
  { id: 'sengat', name: 'Sengat Api', suit: 'serang', icon: '🔥', cost: 2, kind: 'hit', power: 12, text: 'Damage 12' },
  { id: 'serbu', name: 'Serbu Koloni', suit: 'serang', icon: '🐜', cost: 3, kind: 'hit', power: 20, text: 'Damage 20' },
  { id: 'cakar', name: 'Cakar Ganda', suit: 'serang', icon: '⚔', cost: 1, kind: 'multi', power: 4, hits: 2, text: 'Dua pukulan' },
  { id: 'cangkang', name: 'Cangkang Keras', suit: 'bertahan', icon: '🛡', cost: 1, kind: 'block', power: 6, text: 'Block 6' },
  { id: 'tembok', name: 'Tembok Sarang', suit: 'bertahan', icon: '🧱', cost: 2, kind: 'block', power: 13, text: 'Block 13' },
  { id: 'madu', name: 'Madu Penyembuh', suit: 'bertahan', icon: '🍯', cost: 2, kind: 'heal', power: 8, text: 'Heal 8 HP' },
  { id: 'feromon', name: 'Feromon Semangat', suit: 'bertahan', icon: '✨', cost: 0, kind: 'draw', power: 1, text: 'Tarik 1 kartu' },
  { id: 'racun', name: 'Racun Asam', suit: 'serang', icon: '☠', cost: 1, kind: 'poison', power: 3, turns: 3, text: 'Racun 3 x 3' },
  { id: 'tipu', name: 'Tipu Daya', suit: 'bertahan', icon: '🎭', cost: 1, kind: 'trick', power: 4, weaken: 3, text: 'Block 4, musuh -3' },
];

// The 15-card deck, exactly as designed.
export const DECK_RECIPE = {
  gigitan: 3, sengat: 2, serbu: 1, cakar: 2, cangkang: 2,
  tembok: 1, madu: 1, feromon: 1, racun: 1, tipu: 1,
};

let uid = 0;
export function cardById(id) {
  return { ...CARD_TYPES.find((c) => c.id === id), uid: ++uid };
}

export function buildDeck(rng) {
  const deck = [];
  for (const [id, copies] of Object.entries(DECK_RECIPE)) {
    for (let i = 0; i < copies; i++) deck.push(cardById(id));
  }
  shuffle(deck, rng);
  return deck;
}

export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
