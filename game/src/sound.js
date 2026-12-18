// Tiny WebAudio sound effects, synthesised in code: no audio files, offline.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'triangle', gain = 0.12, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game */ }
}

export const sounds = {
  start: () => [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.16), i * 90)),
  play: (card) => {
    if (card.kind === 'hit' || card.kind === 'multi') tone(180, 0.18, 'sawtooth', 0.12, 70);
    else if (card.kind === 'block' || card.kind === 'trick') tone(340, 0.16, 'sine', 0.12, 520);
    else if (card.kind === 'heal') { tone(660, 0.14); setTimeout(() => tone(880, 0.18), 90); }
    else if (card.kind === 'poison') tone(300, 0.3, 'sawtooth', 0.08, 120);
    else tone(520, 0.12, 'triangle', 0.1, 760);
  },
  deny: () => tone(160, 0.12, 'square', 0.07),
  enemy: () => tone(140, 0.22, 'square', 0.08, 60),
  phase: () => [523, 415].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.09), i * 140)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.24), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28), i * 150)),
};
