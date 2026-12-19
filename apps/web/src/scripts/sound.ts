export type SoundId =
  | "copySuccess"
  | "copyFail"
  | "skateOllie"
  | "inspectorYay"
  | "cardDeal"
  | "sheetClose"
  | "chipTick"
  | "sortFlip"
  | "accordionToggle"
  | "taskCheck"
  | "searchOpen"
  | "soundToggle";

export interface SoundOptions {
  force?: boolean;
  minGapMs?: number;
  redraw?: boolean;
  toneShift?: number;
  direction?: "az" | "recent";
  open?: boolean;
  checked?: boolean;
  on?: boolean;
}

const STORAGE_KEY = "skills:sound";
const MASTER_VOLUME = 0.55;

type SoundListener = (enabled: boolean) => void;

interface ToneSpec {
  type?: OscillatorType;
  freqStart: number;
  freqEnd?: number;
  start?: number;
  dur?: number;
  attack?: number;
  gain?: number;
  lowpass?: number;
  jitterPct?: number;
}

interface NoiseSpec {
  color?: "pink" | "white";
  filterType?: BiquadFilterType;
  freqStart?: number;
  freqEnd?: number;
  q?: number;
  start?: number;
  dur?: number;
  attack?: number;
  gain?: number;
  jitterPct?: number;
}

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let whiteBuffer: AudioBuffer | null = null;
let pinkBuffer: AudioBuffer | null = null;
let soundEnabled = readInitialPreference();

const lastPlayedAt = new Map<SoundId, number>();
const listeners = new Set<SoundListener>();

function readInitialPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

function persistPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // Ignore storage failures in private browsing or restricted contexts.
  }
}

function notify(): void {
  for (const listener of listeners) listener(soundEnabled);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    const next = event.newValue !== "0";
    if (next === soundEnabled) return;
    soundEnabled = next;
    notify();
  });
}

function ensureContext(): AudioContext | null {
  if (audioCtx) {
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  }
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  const ctx = new Ctor();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -10;
  compressor.knee.value = 12;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.08;

  const master = ctx.createGain();
  master.gain.value = MASTER_VOLUME;

  master.connect(compressor);
  compressor.connect(ctx.destination);

  buildNoiseBuffers(ctx);
  audioCtx = ctx;
  masterGain = master;
  return ctx;
}

function buildNoiseBuffers(ctx: AudioContext): void {
  const length = Math.floor(ctx.sampleRate * 0.7);
  const white = ctx.createBuffer(1, length, ctx.sampleRate);
  const pink = ctx.createBuffer(1, length, ctx.sampleRate);
  const wd = white.getChannelData(0);
  const pd = pink.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const w = Math.random() * 2 - 1;
    wd[i] = w;
    // Paul Kellet's 7-pole pink noise approximation keeps paper/wood textures warm.
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }

  whiteBuffer = white;
  pinkBuffer = pink;
}

function jitter(value: number, pct: number): number {
  return value * (1 + (Math.random() * 2 - 1) * pct);
}

function tone(ctx: AudioContext, master: GainNode, spec: ToneSpec): void {
  const {
    type = "sine",
    freqStart,
    freqEnd = freqStart,
    start = 0,
    dur = 0.06,
    attack = 0.003,
    gain = 0.2,
    lowpass = 3800,
    jitterPct = 0.025,
  } = spec;

  const t0 = ctx.currentTime + start;
  const f0 = jitter(freqStart, jitterPct);
  const f1 = Math.max(30, freqEnd * (f0 / freqStart));

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  if (Math.abs(f1 - f0) > 0.5) {
    osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  }

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(lowpass, t0);

  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(master);

  osc.start(t0);
  osc.stop(t0 + dur + 0.015);
}

function noise(ctx: AudioContext, master: GainNode, spec: NoiseSpec): void {
  const {
    color = "pink",
    filterType = "bandpass",
    freqStart = 1500,
    freqEnd = freqStart,
    q = 1.6,
    start = 0,
    dur = 0.05,
    attack = 0.004,
    gain = 0.16,
    jitterPct = 0.04,
  } = spec;

  const buffer = color === "white" ? whiteBuffer : pinkBuffer;
  if (!buffer) return;

  const t0 = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, t0);

  const f0 = Math.min(14000, Math.max(80, jitter(freqStart, jitterPct)));
  const f1 = Math.min(14000, Math.max(80, freqEnd));
  filter.frequency.setValueAtTime(f0, t0);
  if (Math.abs(f1 - f0) > 2) {
    filter.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  }

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);

  const maxOffset = Math.max(0.01, buffer.duration - dur - 0.02);
  src.start(t0, Math.random() * maxOffset, dur + 0.02);
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function onSoundChange(listener: SoundListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSoundEnabled(enabled: boolean): void {
  if (soundEnabled === enabled) return;
  soundEnabled = enabled;
  persistPreference(enabled);
  notify();
}

export function toggleSound(): boolean {
  const next = !soundEnabled;
  if (next) {
    setSoundEnabled(true);
    playSound("soundToggle", { on: true, minGapMs: 0 });
  } else {
    // Play a quiet damped tap before muting so the toggle itself feels acknowledged.
    playSound("soundToggle", { on: false, force: true, minGapMs: 0 });
    setSoundEnabled(false);
  }
  return next;
}

export function playSound(id: SoundId, opts: SoundOptions = {}): void {
  if (!soundEnabled && !opts.force) return;

  const minGap = opts.minGapMs ?? 30;
  if (minGap > 0) {
    const now = performance.now();
    const prev = lastPlayedAt.get(id) ?? 0;
    if (now - prev < minGap) return;
    lastPlayedAt.set(id, now);
  }

  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const master = masterGain;

  switch (id) {
    case "copySuccess":
      noise(ctx, master, { freqStart: 1550, freqEnd: 950, q: 2.1, dur: 0.018, attack: 0.002, gain: 0.2 });
      tone(ctx, master, { freqStart: 698.46, start: 0.002, dur: 0.085, attack: 0.002, gain: 0.24, lowpass: 3400 });
      tone(ctx, master, { type: "triangle", freqStart: 1396.9, start: 0.002, dur: 0.045, attack: 0.002, gain: 0.045, lowpass: 2800 });
      tone(ctx, master, { freqStart: 1022, freqEnd: 1046.5, start: 0.056, dur: 0.135, attack: 0.003, gain: 0.27, lowpass: 3800 });
      tone(ctx, master, { freqStart: 2093, start: 0.056, dur: 0.065, attack: 0.002, gain: 0.04, lowpass: 4200 });
      break;

    case "copyFail":
      tone(ctx, master, { type: "triangle", freqStart: 262, freqEnd: 238, dur: 0.062, gain: 0.23, lowpass: 780 });
      tone(ctx, master, { type: "triangle", freqStart: 208, freqEnd: 176, start: 0.072, dur: 0.085, gain: 0.21, lowpass: 640 });
      break;

    case "skateOllie":
      // Aligned to home.ts jump() 710ms timeline: 0.14 tail pop, 0.17–0.78 spin/pages, 0.83 landing.
      noise(ctx, master, { freqStart: 920, freqEnd: 430, q: 1.5, start: 0.082, dur: 0.042, attack: 0.002, gain: 0.42 });
      noise(ctx, master, { color: "white", filterType: "highpass", freqStart: 2600, freqEnd: 1900, q: 0.9, start: 0.082, dur: 0.018, attack: 0.001, gain: 0.13 });
      tone(ctx, master, { freqStart: 255, freqEnd: 82, start: 0.08, dur: 0.052, attack: 0.002, gain: 0.34, lowpass: 950 });

      noise(ctx, master, { freqStart: 620, freqEnd: 1500, q: 2.0, start: 0.21, dur: 0.14, attack: 0.025, gain: 0.17 });
      noise(ctx, master, { color: "white", freqStart: 2400, freqEnd: 3250, q: 2.5, start: 0.255, dur: 0.042, attack: 0.008, gain: 0.11 });
      noise(ctx, master, { color: "white", freqStart: 2100, freqEnd: 2850, q: 2.6, start: 0.335, dur: 0.044, attack: 0.008, gain: 0.095 });

      tone(ctx, master, { freqStart: 170, freqEnd: 58, start: 0.545, dur: 0.058, attack: 0.002, gain: 0.33, lowpass: 720 });
      noise(ctx, master, { freqStart: 540, freqEnd: 290, q: 1.4, start: 0.545, dur: 0.036, attack: 0.002, gain: 0.25 });
      tone(ctx, master, { freqStart: 142, freqEnd: 54, start: 0.574, dur: 0.05, attack: 0.002, gain: 0.23, lowpass: 680 });
      noise(ctx, master, { freqStart: 1050, freqEnd: 650, q: 1.8, start: 0.574, dur: 0.055, attack: 0.004, gain: 0.085 });
      break;

    case "inspectorYay": {
      const notes = [587.33, 739.99, 880];
      notes.forEach((freq, i) => {
        const t = i * 0.058;
        noise(ctx, master, { color: "white", freqStart: 2500 + i * 320, freqEnd: 3700 + i * 280, q: 2.5, start: t, dur: 0.025, attack: 0.003, gain: 0.095 });
        tone(ctx, master, { freqStart: freq * 0.96, freqEnd: freq, start: t + 0.004, dur: 0.052, attack: 0.002, gain: 0.16, lowpass: 3400 });
      });
      tone(ctx, master, { freqStart: 940, freqEnd: 1174.66, start: 0.185, dur: 0.135, attack: 0.003, gain: 0.25, lowpass: 4200 });
      tone(ctx, master, { freqStart: 2349.3, start: 0.19, dur: 0.075, attack: 0.003, gain: 0.05, lowpass: 4800 });
      break;
    }

    case "cardDeal": {
      const shift = opts.redraw ? 1.07 : 1;
      noise(ctx, master, { freqStart: 1150 * shift, freqEnd: 2950 * shift, q: 1.35, dur: 0.068, attack: 0.006, gain: 0.25, jitterPct: 0.05 });
      noise(ctx, master, { color: "white", freqStart: 2600 * shift, freqEnd: 1450 * shift, q: 1.8, start: 0.022, dur: 0.042, attack: 0.004, gain: 0.08, jitterPct: 0.05 });
      tone(ctx, master, { freqStart: 205 * shift, freqEnd: 108 * shift, start: 0.048, dur: 0.038, attack: 0.002, gain: 0.16, lowpass: 900, jitterPct: 0.045 });
      break;
    }

    case "sheetClose":
      noise(ctx, master, { freqStart: 1550, freqEnd: 660, q: 1.5, dur: 0.052, attack: 0.004, gain: 0.17 });
      tone(ctx, master, { freqStart: 168, freqEnd: 92, start: 0.014, dur: 0.036, attack: 0.002, gain: 0.11, lowpass: 760 });
      break;

    case "chipTick": {
      const mul = Math.pow(2, (opts.toneShift ?? 0) / 12);
      noise(ctx, master, { freqStart: 2150 * mul, freqEnd: 1350 * mul, q: 2.0, dur: 0.012, attack: 0.001, gain: 0.12, jitterPct: 0.04 });
      tone(ctx, master, { freqStart: 780 * mul, freqEnd: 410 * mul, dur: 0.026, attack: 0.0015, gain: 0.18, lowpass: 2800, jitterPct: 0.04 });
      break;
    }

    case "sortFlip": {
      const up = opts.direction === "az";
      tone(ctx, master, { freqStart: up ? 520 : 680, freqEnd: up ? 340 : 460, dur: 0.022, attack: 0.0015, gain: 0.13, lowpass: 2400 });
      tone(ctx, master, { freqStart: up ? 710 : 480, freqEnd: up ? 490 : 310, start: 0.028, dur: 0.025, attack: 0.0015, gain: 0.16, lowpass: 2600 });
      noise(ctx, master, { freqStart: 1900, freqEnd: 1200, q: 2.0, start: 0.026, dur: 0.014, attack: 0.001, gain: 0.08 });
      break;
    }

    case "accordionToggle":
      if (opts.open !== false) {
        noise(ctx, master, { freqStart: 880, freqEnd: 1920, q: 1.55, dur: 0.056, attack: 0.006, gain: 0.15 });
        tone(ctx, master, { freqStart: 330, freqEnd: 455, start: 0.005, dur: 0.04, attack: 0.004, gain: 0.065, lowpass: 1800 });
      } else {
        noise(ctx, master, { freqStart: 1680, freqEnd: 740, q: 1.55, dur: 0.046, attack: 0.004, gain: 0.13 });
        tone(ctx, master, { freqStart: 410, freqEnd: 285, start: 0.004, dur: 0.034, attack: 0.003, gain: 0.055, lowpass: 1600 });
      }
      break;

    case "taskCheck":
      if (opts.checked !== false) {
        noise(ctx, master, { color: "white", freqStart: 2700, freqEnd: 4000, q: 2.3, dur: 0.022, attack: 0.003, gain: 0.095 });
        tone(ctx, master, { freqStart: 659.25, start: 0.004, dur: 0.032, attack: 0.002, gain: 0.14, lowpass: 3200 });
        tone(ctx, master, { freqStart: 987.77, start: 0.028, dur: 0.052, attack: 0.002, gain: 0.16, lowpass: 3600 });
      } else {
        noise(ctx, master, { freqStart: 1750, freqEnd: 920, q: 1.8, dur: 0.026, attack: 0.003, gain: 0.1 });
        tone(ctx, master, { freqStart: 430, freqEnd: 300, start: 0.002, dur: 0.034, attack: 0.002, gain: 0.1, lowpass: 1900 });
      }
      break;

    case "searchOpen":
      noise(ctx, master, { color: "white", freqStart: 2900, freqEnd: 2200, q: 2.2, dur: 0.015, attack: 0.002, gain: 0.055 });
      tone(ctx, master, { freqStart: 880, dur: 0.072, attack: 0.003, gain: 0.15, lowpass: 3400 });
      tone(ctx, master, { freqStart: 1760, start: 0.002, dur: 0.036, attack: 0.002, gain: 0.03, lowpass: 4200 });
      break;

    case "soundToggle":
      if (opts.on !== false) {
        tone(ctx, master, { freqStart: 523.25, dur: 0.065, attack: 0.003, gain: 0.16, lowpass: 2800 });
        tone(ctx, master, { freqStart: 783.99, start: 0.048, dur: 0.095, attack: 0.003, gain: 0.19, lowpass: 3200 });
      } else {
        tone(ctx, master, { freqStart: 392, freqEnd: 220, dur: 0.042, attack: 0.002, gain: 0.13, lowpass: 1400 });
      }
      break;
  }
}
