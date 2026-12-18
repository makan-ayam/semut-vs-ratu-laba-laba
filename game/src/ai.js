// The Spider Queen's deterministic move patterns, one per HP phase.
// Her next move is always shown above her: icon plus a big number.
export const PHASES = [
  { round: 1, minHp: 46, label: 'RONDE 1 — Sarang Sunyi' },
  { round: 2, minHp: 21, label: 'RONDE 2 — Jaring Beracun' },
  { round: 3, minHp: 0, label: 'RONDE 3 — Amuk Ratu' },
];

export const PATTERNS = {
  1: [
    { kind: 'attack', power: 7, icon: '⚔', label: 'Serang' },
    { kind: 'attack', power: 7, icon: '⚔', label: 'Serang' },
    { kind: 'block', power: 8, icon: '🛡', label: 'Block' },
  ],
  2: [
    { kind: 'attack', power: 10, icon: '⚔', label: 'Serang' },
    { kind: 'poison', power: 2, turns: 3, icon: '☠', label: 'Racun' },
    { kind: 'multi', power: 6, hits: 2, icon: '⚔', label: 'Serang x2' },
  ],
  3: [
    { kind: 'attack', power: 14, icon: '⚔', label: 'Serang' },
    { kind: 'attackBlock', power: 8, block: 6, icon: '⚔', label: 'Serang + Block' },
    { kind: 'amuk', power: 20, icon: '💥', label: 'AMUK' },
  ],
};

export function phaseForHp(hp) {
  if (hp >= 46) return 1;
  if (hp >= 21) return 2;
  return 3;
}

export function intentOf(state) {
  const pattern = PATTERNS[state.hpPhase];
  return pattern[state.patternIndex % pattern.length];
}

export function intentText(state) {
  const move = intentOf(state);
  const num = move.kind === 'multi' ? `${move.power}x${move.hits}` : move.power;
  let text = `${move.icon} ${move.label} ${num}`;
  if (move.kind === 'attackBlock') text += ` 🛡${move.block}`;
  if (move.kind === 'poison') text += `/${move.turns} giliran`;
  // Amuk is announced one turn ahead.
  const pattern = PATTERNS[state.hpPhase];
  const next = pattern[(state.patternIndex + 1) % pattern.length];
  if (next.kind === 'amuk') text += ' · ⚠ AMUK berikutnya!';
  return text;
}
