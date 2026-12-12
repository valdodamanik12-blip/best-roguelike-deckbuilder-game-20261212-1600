// Synthesised WebAudio sounds — no audio files, no network.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const c = ensure(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.05, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(320, 0.12, 'square', 0.04, -60),
  poison: () => tone(240, 0.25, 'sine', 0.06, -140),
  gold: () => { tone(980, 0.09, 'sine', 0.05); setTimeout(() => tone(1320, 0.12, 'sine', 0.05), 70); },
  hurt: () => tone(110, 0.22, 'sawtooth', 0.1, -50),
  turn: () => tone(440, 0.1, 'triangle', 0.05, 120),
  relic: () => [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'sine', 0.06), i * 90)),
  death: () => tone(220, 0.3, 'triangle', 0.08, -160),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.07), i * 150)),
};
