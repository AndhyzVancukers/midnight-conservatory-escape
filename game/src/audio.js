// Small WebAudio sounds, made on the spot: no files, no network.
// Every sound is a short envelope over a sine or triangle tone.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.06); }
export function playKey() { tone(880, 0.06, 'square', 0.035); }
export function playDial() { tone(420, 0.05, 'triangle', 0.05, 0, 520); }
export function playDeny() { tone(196, 0.22, 'sawtooth', 0.05, 0, 147); }
export function playPickup() { tone(784, 0.1, 'sine', 0.1); tone(1175, 0.16, 'sine', 0.09, 0.07); }
export function playUnlock() {
  tone(523, 0.12, 'triangle', 0.11);
  tone(659, 0.12, 'triangle', 0.11, 0.09);
  tone(784, 0.22, 'triangle', 0.12, 0.18);
}
export function playCreak() { tone(140, 0.5, 'sawtooth', 0.03, 0, 90); }
export function playEscape() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, i * 0.13));
}
