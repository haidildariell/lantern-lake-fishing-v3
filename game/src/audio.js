// Tiny WebAudio synth: no assets, everything generated. Starts on first input.
let ctx = null, master = null, ambientOn = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startAmbient();
  } catch (e) { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, vol, freqFrom, freqTo, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
  f.frequency.setValueAtTime(freqFrom, t);
  f.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}

function startAmbient() {
  if (!ctx || ambientOn) return; ambientOn = true;
  // Slow dusk pad: two detuned triangles through a lowpass, breathing gain.
  const g = ctx.createGain(); g.gain.value = 0.035;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
  [110, 164.8, 220].forEach((fr) => {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = fr;
    o.connect(f); o.start();
  });
  f.connect(g); g.connect(master);
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.07; lg.gain.value = 0.015;
  lfo.connect(lg); lg.connect(g.gain); lfo.start();
  // Occasional crickets.
  const chirp = () => {
    if (!ctx) return;
    for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 600, 0.05, 'sine', 0.012, null, i * 0.09);
    setTimeout(chirp, 1800 + Math.random() * 3200);
  };
  setTimeout(chirp, 900);
}

export const sfx = {
  cast()   { noise(0.45, 0.16, 500, 2400); },
  plip()   { tone(620, 0.16, 'sine', 0.22, 180); noise(0.12, 0.08, 1200, 500); },
  nibble() { tone(880, 0.07, 'sine', 0.1, 660); },
  bite()   { tone(1320, 0.12, 'square', 0.12); tone(1760, 0.16, 'square', 0.12, null, 0.1); },
  hook()   { noise(0.2, 0.2, 900, 300); tone(300, 0.2, 'triangle', 0.2, 520); },
  reel()   { tone(1900 + Math.random() * 500, 0.03, 'square', 0.03); },
  surge()  { noise(0.5, 0.14, 400, 1400); tone(160, 0.4, 'sawtooth', 0.06, 90); },
  splash() { noise(0.35, 0.16, 1600, 600); },
  snap()   { tone(2400, 0.08, 'square', 0.16, 300); noise(0.25, 0.12, 2000, 400); },
  escape() { tone(520, 0.35, 'triangle', 0.16, 190); },
  coin()   { tone(1568, 0.1, 'square', 0.1); tone(2093, 0.22, 'square', 0.1, null, 0.08); },
  buy()    { sfx.coin(); tone(2637, 0.25, 'square', 0.08, null, 0.16); },
  catchFanfare(rarity = 1) {
    const base = [523, 659, 784, 1047, 1319];
    base.slice(0, 3 + Math.min(2, rarity)).forEach((fr, i) => tone(fr, 0.32, 'triangle', 0.2, null, i * 0.11));
    noise(0.4, 0.08, 1800, 700);
  },
};
