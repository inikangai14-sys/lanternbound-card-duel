// sound-effects.js — procedural WebAudio: no audio files, every sound is synthesized.
// A dealt hand has weight (low thump + paper snap), counters ring a harbour bell.
let audioContext = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function context() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}
function tone(freq, start, length, type = 'sine', gain = 0.16, slideTo = null) {
  if (muted) return;
  const ctx = context(), t = ctx.currentTime + start;
  const osc = ctx.createOscillator(), amp = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + length + 0.02);
}
function paperSnap(start = 0, gain = 0.2) {
  if (muted) return;
  const ctx = context(), t = ctx.currentTime + start;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.09, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1900;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination); src.start(t);
}
export const playDealSound = (i = 0) => { paperSnap(i * 0.09); tone(96, i * 0.09, 0.16, 'sine', 0.22, 58); };
export const playCardSound = () => { paperSnap(0, 0.26); tone(220, 0, 0.12, 'triangle', 0.14, 330); };
export const playCounterBell = () => { tone(1318, 0, 0.5, 'sine', 0.2); tone(1975, 0.02, 0.38, 'sine', 0.1); tone(659, 0, 0.3, 'triangle', 0.12); };
export const playHurtSound = () => { tone(160, 0, 0.28, 'sawtooth', 0.14, 70); paperSnap(0, 0.12); };
export const playGuardSound = () => { tone(392, 0, 0.2, 'triangle', 0.16); tone(587, 0.07, 0.24, 'triangle', 0.12); };
export const playDraftChime = () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.34, 'triangle', 0.15));
export const playWinFlourish = () => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.17));
export const playLossTone = () => [330, 262, 196, 131].forEach((f, i) => tone(f, i * 0.24, 0.6, 'sine', 0.16));
export const playClickSound = () => tone(740, 0, 0.07, 'triangle', 0.1);
