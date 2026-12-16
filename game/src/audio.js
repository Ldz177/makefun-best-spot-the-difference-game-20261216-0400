// Synthesised sound effects via WebAudio — no audio files. A soft marimba
// pluck for finds (rising with the streak), a low thud for mistakes, a
// little arpeggio for completion. Created lazily on first user gesture.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const c = ac(); if (!c || muted) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + t0);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  find(streak = 0) {
    const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.34, 'triangle', 0.2);
    tone(base * 2, 0.02, 0.22, 'sine', 0.08);
  },
  mistake() { tone(138, 0, 0.26, 'sawtooth', 0.07); tone(104, 0.03, 0.3, 'sine', 0.12); },
  hint() { tone(880, 0, 0.18, 'sine', 0.1); tone(1174.7, 0.09, 0.24, 'sine', 0.1); },
  complete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.16));
  },
  click() { tone(660, 0, 0.07, 'triangle', 0.05); },
  tick() { tone(990, 0, 0.06, 'square', 0.03); },
};
