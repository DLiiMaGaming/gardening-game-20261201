// Sunpetal Garden — tiny WebAudio sound effects, synthesized, no audio files.
// One job: short blips for plant, water, harvest, coins and the end of a day.
let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  return audioCtx;
}

function tone(muted, freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

export function playSound(name, muted) {
  if (muted) return;
  if (name === 'plant') tone(muted, 320, 0.12, 'triangle', 0.18);
  else if (name === 'water') {
    tone(muted, 520, 0.1, 'sine', 0.12);
    tone(muted, 660, 0.12, 'sine', 0.1, 0.08);
  } else if (name === 'harvest') {
    tone(muted, 660, 0.12, 'triangle', 0.18);
    tone(muted, 880, 0.16, 'triangle', 0.18, 0.09);
  } else if (name === 'coin') {
    tone(muted, 990, 0.1, 'square', 0.08);
    tone(muted, 1320, 0.14, 'square', 0.08, 0.07);
  } else if (name === 'day') {
    tone(muted, 392, 0.14, 'triangle', 0.14);
    tone(muted, 523, 0.14, 'triangle', 0.14, 0.12);
    tone(muted, 659, 0.2, 'triangle', 0.14, 0.24);
  } else if (name === 'error') tone(muted, 160, 0.15, 'sawtooth', 0.1);
  else if (name === 'festival') {
    [523, 659, 784, 1047].forEach((f, i) => tone(muted, f, 0.2, 'triangle', 0.16, i * 0.12));
  }
}
