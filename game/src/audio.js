// Procedural WebAudio: engine hum, drift screech, item chimes, fanfare.
let ctx = null, engine = null, muted = false;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = 60; gain.gain.value = 0;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 700;
    osc.connect(filt).connect(gain).connect(ctx.destination); osc.start();
    engine = { osc, gain };
  } catch (e) { ctx = null; }
}
export function setEngine(speedRatio, drifting) {
  if (!ctx || !engine) return;
  const t = ctx.currentTime;
  engine.osc.frequency.setTargetAtTime(55 + speedRatio * 165 + (drifting ? 25 : 0), t, 0.05);
  engine.gain.gain.setTargetAtTime(muted ? 0 : 0.015 + speedRatio * 0.03, t, 0.08);
}
function tone(freq, dur, type = 'square', vol = 0.06, when = 0, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  count: (go) => tone(go ? 880 : 440, go ? 0.45 : 0.18, 'square', 0.08),
  pickup: () => { tone(660, 0.1); tone(990, 0.14, 'square', 0.06, 0.08); },
  boost: () => tone(300, 0.4, 'sawtooth', 0.07, 0, 700),
  spin: () => tone(700, 0.5, 'triangle', 0.09, 0, -550),
  shield: () => tone(520, 0.25, 'sine', 0.08, 0, 260),
  lap: () => { tone(784, 0.12); tone(1046, 0.2, 'square', 0.06, 0.11); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'square', 0.07, i * 0.14)),
  click: () => tone(700, 0.06, 'square', 0.04),
};
export function toggleMute() { muted = !muted; return muted; }
export const isMuted = () => muted;
