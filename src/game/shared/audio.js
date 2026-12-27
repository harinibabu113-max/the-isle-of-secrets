/* All sound is synthesised in the browser with the Web Audio API: no files, no internet. */
const KEY = "isle-of-secrets:audio";
const defaults = { muted: false, music: 0.6, sfx: 0.8 };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* storage blocked */ }

let ctx, master, musicBus, ambientBus, sfxBus, noiseBuf;
let scene = null;      // wanted ambience: "lab" | "comm" | null
let running = [];      // nodes of the current ambience
let timers = [];
let hushed = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.connect(ctx.destination);
  musicBus = ctx.createGain(); ambientBus = ctx.createGain(); sfxBus = ctx.createGain();
  [musicBus, ambientBus, sfxBus].forEach((g) => g.connect(master));
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 2.6 + (Math.random() * 2 - 1) * 0.18; }
  apply();
  return ctx;
}

function apply() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.05);
  musicBus.gain.setTargetAtTime(hushed ? 0 : settings.music * 0.5, t, hushed ? 0.08 : 0.8);
  ambientBus.gain.setTargetAtTime(hushed ? 0 : settings.sfx * 0.55, t, hushed ? 0.08 : 0.8);
  sfxBus.gain.setTargetAtTime(settings.sfx, t, 0.05);
}

function env(gainNode, t, peak, attack, release) {
  gainNode.gain.setValueAtTime(0.0001, t);
  gainNode.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

function tone(freq, dur, { type = "sine", gain = 0.2, to, delay = 0, bus = sfxBus, attack = 0.008 } = {}) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  env(g, t, gain, attack, dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur + attack + 0.05);
}

function noise(dur, { freq = 1000, q = 1, gain = 0.3, type = "bandpass", to, delay = 0, attack = 0.005, bus = sfxBus } = {}) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  env(g, t, gain, attack, dur);
  s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 2); s.stop(t + dur + attack + 0.05);
}

const SOUNDS = {
  click: () => tone(720, 0.05, { type: "triangle", gain: 0.12 }),
  soft: () => tone(380, 0.09, { gain: 0.1 }),
  pickup: () => { tone(520, 0.12, { type: "triangle", gain: 0.16 }); tone(780, 0.18, { type: "triangle", gain: 0.14, delay: 0.08 }); },
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { type: "triangle", gain: 0.13, delay: i * 0.09 })),
  error: () => { tone(150, 0.22, { type: "sawtooth", gain: 0.14 }); tone(118, 0.3, { type: "sawtooth", gain: 0.14, delay: 0.14 }); },
  step: () => noise(0.07, { freq: 260 + Math.random() * 140, q: 0.8, gain: 0.34, type: "lowpass" }),
  metal: () => { noise(0.9, { freq: 320, q: 7, gain: 0.5, to: 90 }); tone(92, 1.1, { type: "square", gain: 0.05, to: 60 }); tone(1310, 0.5, { gain: 0.03, delay: 0.6 }); },
  cabinet: () => { noise(0.35, { freq: 1400, q: 5, gain: 0.3, to: 500 }); tone(210, 0.3, { type: "square", gain: 0.05, delay: 0.25 }); },
  lock: () => { noise(0.04, { freq: 3000, q: 4, gain: 0.5 }); noise(0.06, { freq: 1800, q: 4, gain: 0.5, delay: 0.13 }); },
  glass: () => [2350, 3180, 4020].forEach((f, i) => tone(f, 0.35, { gain: 0.05, delay: i * 0.02 })),
  key: () => noise(0.025, { freq: 2200 + Math.random() * 900, q: 3, gain: 0.22 }),
  disk: () => { for (let i = 0; i < 9; i++) noise(0.03, { freq: 900 + Math.random() * 900, q: 6, gain: 0.25, delay: i * 0.06 + Math.random() * 0.03 }); },
  boot: () => { tone(60, 1.4, { type: "sawtooth", gain: 0.05, to: 190, attack: 0.3 }); tone(880, 0.12, { type: "square", gain: 0.06, delay: 0.25 }); SOUNDS.disk(); },
  power: () => { tone(48, 1.2, { type: "sawtooth", gain: 0.12, to: 110 }); noise(0.5, { freq: 3000, gain: 0.18, q: 0.6 }); SOUNDS.lock(); },
  powerdown: () => { tone(190, 1.1, { type: "sawtooth", gain: 0.14, to: 30 }); noise(0.2, { freq: 500, gain: 0.4 }); },
  static: () => { noise(0.8, { freq: 2400, q: 0.4, gain: 0.22 }); tone(1180, 0.3, { gain: 0.03, to: 640, delay: 0.2 }); },
  printer: () => { for (let i = 0; i < 6; i++) noise(0.028, { freq: 1500 + (i % 2) * 700, q: 2.5, gain: 0.2, delay: i * 0.034 }); },
  alarm: () => { for (let i = 0; i < 3; i++) { tone(640, 0.2, { type: "square", gain: 0.08, delay: i * 0.42 }); tone(470, 0.2, { type: "square", gain: 0.08, delay: i * 0.42 + 0.2 }); } },
  sting: () => { [110, 116.5, 233, 466].forEach((f) => tone(f, 2.6, { type: "sawtooth", gain: 0.055, attack: 0.02 })); noise(1.6, { freq: 200, q: 0.5, gain: 0.45, type: "lowpass" }); },
  heartbeat: () => { tone(58, 0.14, { gain: 0.5 }); tone(50, 0.18, { gain: 0.4, delay: 0.24 }); },
};

function startAmbience() {
  stopAmbience();
  if (!ctx || !scene) return;
  const comm = scene === "comm";
  const loopNoise = (freq, type, gain, lfoRate, lfoDepth) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = gain;
    l.frequency.value = lfoRate; lg.gain.value = lfoDepth; l.connect(lg).connect(g.gain);
    s.connect(f).connect(g).connect(ambientBus); s.start(); l.start(); running.push(s, l);
  };
  loopNoise(420, "lowpass", 0.3, 0.11, 0.2);          // distant waves
  loopNoise(900, "bandpass", 0.05, 0.07, 0.04);       // wind through the frames
  if (comm) loopNoise(3100, "bandpass", 0.018, 2.3, 0.016); // radio hiss
  [comm ? 60 : 50, comm ? 121 : 100].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f; g.gain.value = i ? 0.015 : 0.05; o.connect(g).connect(ambientBus); o.start(); running.push(o);
  });
  // Slow original score: two detuned voices moving through a minor progression.
  const chords = comm ? [[55, 82.4, 130.8], [51.9, 77.8, 123.5], [58.3, 87.3, 138.6], [49, 73.4, 116.5]]
                      : [[65.4, 98, 155.6], [58.3, 87.3, 138.6], [61.7, 92.5, 146.8], [55, 82.4, 130.8]];
  let n = 0;
  const play = () => {
    chords[n % chords.length].forEach((f) => [1, 1.006].forEach((d) => tone(f * d * 2, 8.5, { type: "triangle", gain: 0.05, attack: 3, bus: musicBus })));
    if (n % 2) tone(chords[n % 4][2] * 8, 3, { gain: 0.025, attack: 0.4, delay: 3, bus: musicBus });
    if (comm) for (let i = 0; i < 8; i++) tone(46, 0.16, { gain: 0.22, delay: i * 1.05, bus: musicBus });
    n++;
  };
  play();
  timers.push(setInterval(play, 8400));
}

function stopAmbience() {
  running.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
  running = []; timers.forEach(clearInterval); timers = [];
}

export const audio = {
  /* Call from any user gesture: browsers only allow sound after one. */
  unlock() {
    if (!ensure()) return;
    if (ctx.state === "suspended") ctx.resume();
    if (scene && !running.length) startAmbience();
  },
  ambience(name) { if (scene === name) return; scene = name; hushed = false; if (ctx) { apply(); startAmbience(); } },
  stop() { scene = null; hushed = false; stopAmbience(); if (ctx) apply(); },
  hush(on) { hushed = on; apply(); },
  play(name) { if (ctx && SOUNDS[name] && !settings.muted) SOUNDS[name](); },
  blip(freq, gain = 0.08) { if (ctx && !settings.muted) tone(freq, 0.09, { gain }); },
  get settings() { return settings; },
  set(patch) {
    settings = { ...settings, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* storage blocked */ }
    apply();
  },
};
