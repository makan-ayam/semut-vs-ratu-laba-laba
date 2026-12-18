// Renders the whole table from state; main.js owns input and effects.
import { spiderQueenSVG, antSoldierSVG, cardArtSVG } from './art.js';
import { intentText, PHASES } from './ai.js';
import { canPlay } from './state.js';
import { BALANCE } from './cards.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (hp, max) => Math.max(0, Math.round((hp / max) * 100));

function statusChips(fighter, weaken) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip block">🛡 Block ${fighter.block}</span>`);
  if (fighter.poisonTurns > 0) chips.push(`<span class="chip poison">☠ Racun ${fighter.poison} (${fighter.poisonTurns} giliran)</span>`);
  if (weaken > 0) chips.push(`<span class="chip">🎭 Serangan Ratu -${weaken}</span>`);
  return chips.join('');
}

function cardHTML(state, card, i) {
  const power = card.kind === 'multi' ? `${card.power}x${card.hits}`
    : card.kind === 'draw' ? `+${card.power}`
    : card.kind === 'poison' ? `${card.power}x${card.turns}`
    : card.power;
  return `<button class="card ${card.suit}" data-card="${i}" ${canPlay(state, card) ? '' : 'disabled'}
    aria-label="${esc(card.name)}, biaya ${card.cost}, ${esc(card.text)}">
    <span class="cost">${card.cost}</span><span class="key">${i + 1}</span>
    <div class="name">${esc(card.name)}</div>
    <div class="art">${cardArtSVG(card)}</div>
    <div class="power">${power}</div>
    <div class="text">${esc(card.text)}</div>
  </button>`;
}

export function render(state, muted) {
  const phase = PHASES[state.hpPhase - 1];
  const pips = [0, 1, 2].map((i) =>
    `<span class="pip ${i < state.energy ? '' : 'off'}">${i < state.energy ? '⚡' : '·'}</span>`).join('');
  const log = state.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')
    || '<div>Ratu menunggu di jaringnya…</div>';
  const played = state.played.map((c) => `<span class="played-chip">${c.icon} ${esc(c.name)}</span>`).join('');

  let overlay = '';
  if (state.phase === 'title') {
    overlay = `<div class="overlay">
      <div class="queen">${spiderQueenSVG()}</div>
      <h1><span class="teal">SEMUT</span> vs <span class="orange">RATU LABA-LABA</span></h1>
      <p>Duel kartu satu layar. Kamu Semut Prajurit HP 40 melawan Ratu HP 70.
      Setiap giliran: energi 3, tarik 5 kartu. Niat Ratu selalu terlihat — rencanakan block-mu!
      Turunkan HP-nya melewati 3 ronde sebelum jaringnya menelanmu.</p>
      <div class="howto"><span>🖱 Klik kartu</span><span>⌨ Tombol 1–5</span><span>Enter = akhiri giliran</span></div>
      <button class="big-btn" data-action="start">▶ MULAI DUEL</button>
    </div>`;
  } else if (state.phase === 'won' || state.phase === 'lost') {
    const won = state.phase === 'won';
    const breakdown = won
      ? `Skor dasar 500<br>Sisa HP ${state.player.hp} x10 = ${state.player.hp * 10}<br>
         Giliran ${state.turn} (par ${BALANCE.winTurnPar}) bonus ${Math.max(0, BALANCE.winTurnPar - state.turn) * BALANCE.winTurnBonus}<br>
         <b>SKOR ${state.score}</b>`
      : `HP Ratu yang dikurangi: ${state.damageDealt} x5<br><b>SKOR ${state.score}</b>`;
    overlay = `<div class="overlay">
      <div class="queen">${won ? antSoldierSVG() : spiderQueenSVG()}</div>
      <h1>${won ? '<span class="teal">🏆 RATU TUMBANG!</span>' : '<span class="orange">🕸 TERJERAT JARING…</span>'}</h1>
      <p>${won ? `Koloni semut merdeka dalam ${state.turn} giliran!` : `Ratu masih berdiri dengan HP ${state.enemy.hp}. Coba lagi, Prajurit.`}</p>
      <div class="score-breakdown">${breakdown}</div>
      <button class="big-btn" data-action="start">↻ MAIN LAGI</button>
    </div>`;
  }

  return `
  <div class="topbar">
    <div class="round-badge"><b>RONDE ${state.hpPhase}</b><span>${esc(phase.label.split('—')[1].trim())} · Giliran ${state.turn}</span></div>
    <div class="log">${log}</div>
    <div class="score-box"><span>SKOR</span><b>${state.phase === 'won' || state.phase === 'lost' ? state.score : state.damageDealt * BALANCE.loseDamageScore}</b></div>
  </div>
  <section class="enemy-zone" id="enemy-zone">
    <div class="enemy-art" id="enemy-art">${spiderQueenSVG()}</div>
    <div class="enemy-info">
      <div class="enemy-name">🕷 RATU LABA-LABA</div>
      <div class="intent"><small>NIAT BERIKUTNYA:</small> ${esc(intentText(state))}</div>
      <div class="hpbar"><div class="fill" style="width:${pct(state.enemy.hp, state.enemy.maxHp)}%"></div>
        <div class="hp-text">HP ${state.enemy.hp} / ${state.enemy.maxHp}</div></div>
      <div class="status-row">${statusChips(state.enemy, state.weaken)}</div>
    </div>
  </section>
  <div class="message">${esc(state.message)}</div>
  <div class="played-strip">${played}</div>
  <section class="bottom">
    <div class="player-panel" id="player-panel">
      <div class="player-art">${antSoldierSVG()}</div>
      <div class="player-name">🐜 SEMUT PRAJURIT</div>
      <div class="hpbar teal"><div class="fill" style="width:${pct(state.player.hp, state.player.maxHp)}%"></div>
        <div class="hp-text">HP ${state.player.hp} / ${state.player.maxHp}</div></div>
      <div class="status-row">${statusChips(state.player, 0)}</div>
      <div class="energy">${pips}<span style="font-size:24px;font-weight:700">${state.energy}/3</span></div>
      <div class="deck-counts">🂠 Deck ${state.deck.length} · Buang ${state.discard.length}</div>
      <button class="end-turn" data-action="end" ${state.phase === 'play' ? '' : 'disabled'}>AKHIRI GILIRAN ⏎</button>
      <button class="mute-btn" data-action="mute">${muted ? '🔇 Suara mati (M)' : '🔊 Suara nyala (M)'}</button>
    </div>
    <div class="hand">${state.hand.map((c, i) => cardHTML(state, c, i)).join('')}</div>
  </section>
  ${overlay}`;
}
