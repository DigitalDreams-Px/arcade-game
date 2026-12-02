// Star Haul — all sound is synthesised with the Web Audio API. No audio files,
// no network, nothing to load: every effect is a short oscillator or noise burst
// built when it is played.

let audioContext = null;
let muted = false;

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

// A short pitched blip that slides from `from` Hz to `to` Hz.
function blip(from, to, seconds, type, gainValue) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

// A burst of filtered noise, for impacts and explosions.
function noiseBurst(seconds, gainValue, filterFreq) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
}

export function unlockAudio() {
  context();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export function playPickup(combo) {
  // The pitch climbs with the cargo chain, so a full hold sounds rewarding.
  const base = 520 + Math.min(combo, 5) * 70;
  blip(base, base * 1.6, 0.12, 'sine', 0.18);
}

export function playDelivery(combo) {
  blip(660, 990, 0.14, 'triangle', 0.22);
  window.setTimeout(() => blip(880, 1320, 0.18, 'triangle', 0.2), 90);
  if (combo >= 2) window.setTimeout(() => blip(1174, 1760, 0.22, 'sine', 0.16), 180);
}

export function playHit() {
  noiseBurst(0.35, 0.4, 900);
  blip(220, 40, 0.35, 'sawtooth', 0.25);
}

export function playNearMiss() {
  blip(1400, 1900, 0.07, 'sine', 0.08);
}

export function playWave() {
  blip(392, 392, 0.1, 'square', 0.1);
  window.setTimeout(() => blip(523, 523, 0.12, 'square', 0.1), 110);
}

export function playGameOver() {
  blip(392, 392, 0.22, 'triangle', 0.2);
  window.setTimeout(() => blip(311, 311, 0.22, 'triangle', 0.2), 220);
  window.setTimeout(() => blip(233, 180, 0.45, 'triangle', 0.2), 440);
}

export function playLaunch() {
  blip(330, 660, 0.18, 'triangle', 0.18);
}
