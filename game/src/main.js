// Input, effects, and turn flow. Rules live in state.js.
import { newGame, playCard, endTurn, showcaseState } from './state.js';
import { intentText, PHASES } from './ai.js';
import { render } from './render.js';
import { sounds, setMuted, isMuted } from './sound.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot && shot !== 'title' ? showcaseState(shot) : newGame(Date.now() % 100000);
if (shot === 'title') state.phase = 'title';

function draw() { app.innerHTML = render(state, isMuted()); }
function log(line) { state.log.push(line); state.log = state.log.slice(-6); }

function floater(zoneId, text, cls) {
  const zone = document.getElementById(zoneId);
  if (!zone) return;
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${38 + Math.random() * 24}%`;
  el.style.top = '6px';
  zone.style.position = 'relative';
  zone.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function banner(text) {
  const el = document.createElement('div');
  el.className = 'banner';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1650);
}

function shake(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
}

function start() {
  state = newGame(Date.now() % 100000);
  state.phase = 'play';
  state.message = `Ratu berniat: ${intentText(state)}. Mainkan kartumu!`;
  log('Duel dimulai. Semoga beruntung, Prajurit!');
  sounds.start();
  draw();
  banner(PHASES[0].label);
}

function play(index) {
  const btn = app.querySelector(`[data-card="${index}"]`);
  const events = playCard(state, index);
  if (!events) { sounds.deny(); return; }
  const { card } = events;
  if (btn) btn.classList.add('playing');
  sounds.play(card);
  const total = events.hits.reduce((a, h) => a + h.dealt, 0);
  const blocked = events.hits.reduce((a, h) => a + h.blocked, 0);
  setTimeout(() => {
    draw();
    if (total > 0) { floater('enemy-zone', `-${total}`, 'dmg'); shake('enemy-art'); }
    if (blocked > 0) floater('enemy-zone', `🛡-${blocked}`, 'block');
    if (events.healed > 0) floater('player-panel', `+${events.healed}`, 'heal');
    if (events.blocked > 0) floater('player-panel', `🛡+${events.blocked}`, 'block');
    if (events.phaseBanner) { banner(PHASES[events.phaseBanner - 1].label); sounds.phase(); }
    if (state.phase === 'won') sounds.win();
  }, 300);
  log(`Kamu: ${card.icon} ${card.name}${total ? ` -${total} HP Ratu` : ''}${events.healed ? ` +${events.healed} HP` : ''}${events.blocked ? ` block ${events.blocked}` : ''}`);
  state.message = state.phase === 'won' ? 'Ratu tumbang!'
    : `Energi tersisa ${state.energy}. Ratu berniat: ${intentText(state)}.`;
}

function end() {
  if (state.phase !== 'play') return;
  const events = endTurn(state);
  if (!events) return;
  const move = events.move;
  sounds.enemy();
  draw();
  const dmg = events.hits.reduce((a, h) => a + h.dealt, 0);
  const blocked = events.hits.reduce((a, h) => a + h.blocked, 0);
  if (events.poisonDamage) floater('enemy-zone', `☠-${events.poisonDamage}`, 'dmg');
  if (dmg > 0) { floater('player-panel', `-${dmg}`, 'dmg'); shake('player-panel'); }
  if (blocked > 0) floater('player-panel', `🛡-${blocked}`, 'block');
  if (events.playerPoisonDamage) floater('player-panel', `☠-${events.playerPoisonDamage}`, 'dmg');
  if (events.phaseBanner) { banner(PHASES[events.phaseBanner - 1].label); sounds.phase(); }
  log(`Ratu: ${move.icon} ${move.label}${dmg ? ` -${dmg} HP kamu` : ''}${blocked ? ` (block menahan ${blocked})` : ''}${events.blocked ? ` block ${events.blocked}` : ''}`);
  if (state.phase === 'lost') { sounds.lose(); state.message = 'Kamu terjerat jaring Ratu…'; }
  else if (state.phase === 'won') { sounds.win(); state.message = 'Racun menghabisi Ratu!'; }
  else state.message = `Giliran ${state.turn}. Ratu berniat: ${intentText(state)}.`;
  draw();
}

app.addEventListener('click', (e) => {
  const cardBtn = e.target.closest('[data-card]');
  const actionBtn = e.target.closest('[data-action]');
  if (cardBtn && !cardBtn.disabled) play(Number(cardBtn.dataset.card));
  else if (actionBtn?.dataset.action === 'start') start();
  else if (actionBtn?.dataset.action === 'end') end();
  else if (actionBtn?.dataset.action === 'mute') { setMuted(!isMuted()); draw(); }
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '9') play(Number(e.key) - 1);
  else if (e.key === 'Enter' || e.key.toLowerCase() === 'e') {
    if (state.phase === 'play') end(); else start();
  } else if (e.key === ' ') { e.preventDefault(); if (state.phase !== 'play') start(); }
  else if (e.key.toLowerCase() === 'm') { setMuted(!isMuted()); draw(); }
});

draw();
