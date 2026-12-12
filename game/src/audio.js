// Tiny synth: card snaps, hits, pollen bursts, a soft orchard chime loop.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  play: () => tone(660, 0.09, 'triangle', 0.06, 220),
  hit: () => tone(160, 0.14, 'square', 0.05, -80),
  block: () => tone(320, 0.1, 'sine', 0.07),
  burst: () => { tone(880, 0.2, 'triangle', 0.09, 440); tone(1320, 0.25, 'sine', 0.05, 200); },
  hurt: () => tone(220, 0.18, 'sawtooth', 0.05, -120),
  coin: () => { tone(990, 0.08, 'square', 0.04); setTimeout(() => tone(1320, 0.12, 'square', 0.04), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 130)),
  turn: () => tone(440, 0.08, 'sine', 0.04, 110),
};
