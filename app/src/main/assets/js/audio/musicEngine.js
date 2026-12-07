var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { soundEngine } from "./soundEngine.js";
const MUSIC_TRACKS = [
  {
    index: 0,
    title: "Agni Kai Fury",
    vibe: "Taiko Duel & War Brass",
    bpm: 148,
    bars: 111,
    // 111 * 4 / 148 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 50,
    // D3
    scale: [0, 1, 4, 5, 7, 8, 10],
    // D Phrygian Dominant
    drumStyle: "taiko",
    accentHex: "#ff6a2b"
  },
  {
    index: 1,
    title: "Stormbreaker",
    vibe: "Anime Breakbeat Surge",
    bpm: 160,
    bars: 120,
    // 120 * 4 / 160 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 52,
    // E3
    scale: [0, 2, 3, 5, 7, 8, 10],
    // E Natural Minor
    drumStyle: "break",
    accentHex: "#68daf7"
  },
  {
    index: 2,
    title: "Titan Clash",
    vibe: "Heavy Drop & Anvil Groove",
    bpm: 140,
    bars: 105,
    // 105 * 4 / 140 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 48,
    // C3
    scale: [0, 2, 3, 5, 7, 8, 11],
    // C Harmonic Minor
    drumStyle: "stomp",
    accentHex: "#e2865f"
  },
  {
    index: 3,
    title: "Lightning Strike",
    vibe: "Double-Kick Boss Rush",
    bpm: 164,
    bars: 123,
    // 123 * 4 / 164 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 54,
    // F#3
    scale: [0, 2, 3, 5, 7, 9, 10],
    // F# Dorian
    drumStyle: "voltage",
    accentHex: "#f87171"
  },
  {
    index: 4,
    title: "Tidal Reckoning",
    vibe: "Relentless Tribal Storm",
    bpm: 144,
    bars: 108,
    // 108 * 4 / 144 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 45,
    // A2
    scale: [0, 2, 3, 5, 7, 9, 10],
    // A Dorian
    drumStyle: "tribal",
    accentHex: "#38bdf8"
  },
  {
    index: 5,
    title: "Apex Showdown",
    vibe: "Championship Climax",
    bpm: 156,
    bars: 117,
    // 117 * 4 / 156 * 60 = 180.0s
    durationSec: 180,
    rootMidi: 43,
    // G2
    scale: [0, 2, 3, 5, 7, 8, 10],
    // G Minor
    drumStyle: "fanfare",
    accentHex: "#ffd166"
  }
];
function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
function degreeToMidi(root, scale, degree, octaveOffset = 0) {
  const len = scale.length;
  const wrappedOct = Math.floor(degree / len);
  const idx = (degree % len + len) % len;
  return root + scale[idx] + (wrappedOct + octaveOffset) * 12;
}
const LEAD_MOTIFS_A = [
  // 0: Agni Kai Fury (urgent heroic samurai duel call)
  [0, -1, 4, 2, 1, 2, 4, -1, 5, 4, 2, 1, 0, -1, 2, 4],
  // 1: Stormbreaker (blistering kinetic gale run)
  [0, 2, 4, 7, 5, 4, 2, 4, 7, 9, 7, 5, 4, 2, 1, 2],
  // 2: Titan Clash (colossal ominous proclamation)
  [0, -1, 0, 2, 4, -1, 6, 4, 3, 2, 0, -1, 4, 6, 7, -1],
  // 3: Lightning Strike (syncopated hyper-anime hook)
  [0, 4, 7, -1, 9, 7, 4, 6, 7, 4, 2, 4, 0, -1, 4, 7],
  // 4: Tidal Reckoning (sweeping relentless wave surge)
  [0, -1, 2, 4, 5, 4, 2, 0, 4, -1, 5, 7, 6, 5, 4, 2],
  // 5: Apex Showdown (soaring final boss anthem)
  [0, 0, 4, 7, 5, -1, 4, 2, 4, 5, 7, 9, 7, 5, 4, 5]
];
const LEAD_MOTIFS_B = [
  [5, -1, 7, 5, 4, 2, 1, 0, 1, 2, 4, 5, 7, -1, 5, 4],
  [9, 7, 5, 4, 2, 4, 5, 7, 11, 9, 7, 5, 4, 2, 0, -1],
  [7, -1, 6, 4, 3, -1, 2, 1, 0, 2, 3, 4, 6, 4, 2, 1],
  [11, 9, 7, 4, 9, 7, 6, 4, 5, 4, 2, 0, 4, 6, 7, 9],
  [7, -1, 9, 7, 5, 4, 2, 4, 5, 7, 9, 11, 9, 7, 5, 4],
  [7, 9, 11, 9, 7, -1, 5, 4, 5, 7, 9, 7, 5, 4, 2, 0]
];
const RIFF_PATTERNS = [
  [0, 0, -1, 0, 0, 1, -1, 0, 0, 0, -1, 2, 4, -1, 2, 1],
  [0, -1, 0, 0, 2, -1, 0, 4, 0, -1, 0, 2, 5, 4, 2, 1],
  [0, 0, -1, -1, 0, 0, 2, -1, 0, -1, 3, -1, 4, 3, 2, 1],
  [0, 0, 7, 0, 0, 0, 4, 7, 0, 0, 7, 0, 5, 4, 2, 1],
  [0, -1, 0, 2, 0, -1, 4, 2, 0, -1, 2, 4, 5, 4, 2, 1],
  [0, 0, 4, 0, 0, 5, -1, 4, 0, 0, 4, 0, 6, 5, 4, 2]
];
const PROGRESSION_SETS = [
  [0, 0, 1, 1, 0, 0, 3, 4],
  [0, 0, 5, 5, 3, 3, 4, 6],
  [0, 0, 3, 3, 5, 5, 4, 4],
  [0, 0, 2, 2, 4, 4, 5, 6],
  [0, 0, 6, 6, 3, 3, 4, 4],
  [0, 0, 5, 6, 3, 4, 5, 4]
];
class MusicEngine {
  constructor() {
    __publicField(this, "trackIndex", 0);
    __publicField(this, "enabled", true);
    __publicField(this, "initialized", false);
    __publicField(this, "timerId", null);
    __publicField(this, "busInput", null);
    __publicField(this, "drumBus", null);
    __publicField(this, "musicPresenceCut", null);
    __publicField(this, "musicSmoothShelf", null);
    __publicField(this, "warmSaturator", null);
    __publicField(this, "busCompressor", null);
    __publicField(this, "delayNode", null);
    __publicField(this, "delayFeedback", null);
    __publicField(this, "delayReturn", null);
    __publicField(this, "delayDamp", null);
    __publicField(this, "drumBuffers", null);
    __publicField(this, "tonalBank", null);
    __publicField(this, "currentStep16", 0);
    __publicField(this, "nextStepTime", 0);
    __publicField(this, "prevLeadHz", 0);
    __publicField(this, "listeners", /* @__PURE__ */ new Set());
  }
  init(initialTrackIndex = 0, enabled = true) {
    this.trackIndex = (initialTrackIndex % MUSIC_TRACKS.length + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    this.enabled = enabled;
    if (this.initialized) return;
    this.initialized = true;
    soundEngine.onAudioUnlocked(() => {
      this.ensureBusAndStart();
    });
  }
  onTrackChange(cb) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }
  emitTrackChange() {
    for (const cb of this.listeners) {
      try {
        cb(this.trackIndex);
      } catch {
      }
    }
  }
  getTrackIndex() {
    return this.trackIndex;
  }
  getCurrentTrack() {
    return MUSIC_TRACKS[this.trackIndex] ?? MUSIC_TRACKS[0];
  }
  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) {
      this.ensureBusAndStart();
    }
  }
  setTrack(index) {
    const next = (index % MUSIC_TRACKS.length + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    if (next === this.trackIndex && this.timerId !== null) return;
    this.trackIndex = next;
    this.currentStep16 = 0;
    this.prevLeadHz = 0;
    const ctx = soundEngine.getContext();
    if (ctx) {
      this.nextStepTime = ctx.currentTime + 0.04;
    }
    this.emitTrackChange();
    void soundEngine.unlock();
    this.ensureBusAndStart();
  }
  nextTrack() {
    this.setTrack((this.trackIndex + 1) % MUSIC_TRACKS.length);
    return this.trackIndex;
  }
  prevTrack() {
    this.setTrack((this.trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
    return this.trackIndex;
  }
  buildTonalBank(ctx) {
    const sr = Math.min(ctx.sampleRate, 24e3);
    const twoPiOverSr = Math.PI * 2 / sr;
    const fastTanh = (x) => {
      if (x >= 3) return 1;
      if (x <= -3) return -1;
      const x2 = x * x;
      return x * (27 + x2) / (27 + 9 * x2);
    };
    const synthTonal = (durSec, sampleFn, fadeOutFrac = 0.06) => {
      const len = Math.max(64, Math.floor(sr * durSec));
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      const fadeIn = Math.max(8, Math.floor(sr * 2e-3));
      const fadeOut = Math.max(16, Math.floor(len * fadeOutFrac));
      for (let i = 0; i < len; i++) {
        out[i] = sampleFn(i, i / sr, i / len);
      }
      for (let i = 0; i < fadeIn; i++) out[i] *= i / fadeIn;
      for (let i = 0; i < fadeOut; i++) out[len - 1 - i] *= i / fadeOut;
      return buf;
    };
    const bassRef = 65.406;
    const bassStep = bassRef * twoPiOverSr;
    const subBass = synthTonal(0.42, (i, t) => {
      const ph = i * bassStep;
      const tri = 1 - 4 * Math.abs(ph / (Math.PI * 2) % 1 - 0.5);
      const sub = Math.sin(ph * 0.5);
      const env = Math.exp(-t * 3.8);
      return fastTanh((tri * 0.65 + sub * 0.55) * env * 1.15);
    });
    const gtrRef = 130.813;
    const buildGuitar = (dur, lpStart, lpEnd, decayRate) => {
      let lp = 0;
      return synthTonal(dur, (i, t) => {
        const saw1 = i * gtrRef / sr % 1 * 2 - 1;
        const saw2 = i * gtrRef * 1.498 / sr % 1 * 2 - 1;
        const raw = fastTanh((saw1 * 0.62 + saw2 * 0.5) * 1.35);
        const cutoff = lpEnd + (lpStart - lpEnd) * Math.exp(-t * 9);
        const alpha = Math.min(0.68, 2 * Math.PI * cutoff / (sr + 2 * Math.PI * cutoff));
        lp += (raw - lp) * alpha;
        return lp * Math.exp(-t * decayRate) * 0.95;
      });
    };
    const guitarMute = buildGuitar(0.24, 1650, 480, 9.5);
    const guitarRing = buildGuitar(0.55, 2450, 980, 3.6);
    const brassStab = synthTonal(0.68, (i, t) => {
      const sA = i * gtrRef * 0.996 / sr % 1 * 2 - 1;
      const sB = i * gtrRef * 1.004 / sr % 1 * 2 - 1;
      const sC = i * gtrRef * 1.498 / sr % 1 * 2 - 1;
      const sum = (sA + sB) * 0.36 + sC * 0.34;
      const atk = Math.min(1, t / 0.035);
      return fastTanh(sum * 1.15) * atk * Math.exp(-t * 2.8);
    });
    const stringsPad = synthTonal(1.9, (i, t) => {
      const f1 = gtrRef * 0.997;
      const f2 = gtrRef * 1.498;
      const f3 = gtrRef * 2.004;
      const w1 = Math.sin(i * f1 * twoPiOverSr) * 0.45 + Math.sin(i * f1 * 2 * twoPiOverSr) * 0.22;
      const w2 = Math.sin(i * f2 * twoPiOverSr) * 0.36 + Math.sin(i * f2 * 2 * twoPiOverSr) * 0.16;
      const w3 = Math.sin(i * f3 * twoPiOverSr) * 0.28;
      const swell = Math.min(1, t / 0.22);
      return (w1 + w2 + w3) * swell * Math.exp(-t * 0.85) * 0.85;
    }, 0.14);
    const pluckRef = 261.626;
    const shamisenPluck = synthTonal(0.36, (i, t) => {
      const p1 = i * pluckRef / sr % 1;
      const tri = 1 - 4 * Math.abs(p1 - 0.5);
      const twang = Math.sin(i * pluckRef * 2 * twoPiOverSr) * 0.42 * Math.exp(-t * 16);
      const click = Math.sin(i * pluckRef * 3.02 * twoPiOverSr) * 0.24 * Math.exp(-t * 28);
      return fastTanh((tri * 0.72 + twang + click) * 1.1) * Math.exp(-t * 7.8);
    });
    const staccatoPluck = synthTonal(0.34, (i, t) => {
      const saw = i * pluckRef / sr % 1 * 2 - 1;
      const warm = Math.sin(i * pluckRef * twoPiOverSr) * 0.52;
      const h2 = Math.sin(i * pluckRef * 2 * twoPiOverSr) * 0.28 * Math.exp(-t * 9);
      return fastTanh((saw * 0.34 * Math.exp(-t * 10) + warm + h2) * 1.1) * Math.exp(-t * 6.8);
    });
    const harmonicCount = 16;
    const real = new Float32Array(harmonicCount + 1);
    const imag = new Float32Array(harmonicCount + 1);
    for (let k = 1; k <= harmonicCount; k++) {
      imag[k] = 0.62 / Math.pow(k, 1.24);
    }
    const leadWave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    return {
      subBass,
      guitarMute,
      guitarRing,
      brassStab,
      stringsPad,
      shamisenPluck,
      staccatoPluck,
      leadWave
    };
  }
  buildDrumBuffers(ctx) {
    const sr = Math.min(ctx.sampleRate, 24e3);
    const twoPiOverSr = Math.PI * 2 / sr;
    let seed = 1367130551 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const fastTanh = (x) => {
      if (x >= 3) return 1;
      if (x <= -3) return -1;
      const x2 = x * x;
      return x * (27 + x2) / (27 + 9 * x2);
    };
    const taikoLen = Math.floor(sr * 0.54);
    const taikoHit = ctx.createBuffer(1, taikoLen, sr);
    {
      const out = taikoHit.getChannelData(0);
      let phase = 0;
      let lp = 0;
      let eFast = 1;
      let eMid = 1;
      let eBody = 1;
      let eHarm = 1;
      let eStick = 1;
      const dFast = Math.exp(-1 / (sr * 0.032));
      const dMid = Math.exp(-1 / (sr * 0.14));
      const dBody = Math.exp(-1 / (sr * 0.175));
      const dHarm = Math.exp(-1 / (sr * 0.065));
      const dStick = Math.exp(-1 / (sr * 0.012));
      for (let i = 0; i < taikoLen; i++) {
        const f = 48 + 115 * eFast + 22 * eMid;
        phase += f * twoPiOverSr;
        const stick = (rand() * 2 - 1) * eStick;
        lp += (stick - lp) * 0.35;
        const body = Math.sin(phase) * eBody;
        const harm = Math.sin(phase * 1.62) * 0.28 * eHarm;
        out[i] = fastTanh((body * 1.15 + harm + lp * 0.72) * 1.25);
        eFast *= dFast;
        eMid *= dMid;
        eBody *= dBody;
        eHarm *= dHarm;
        eStick *= dStick;
      }
    }
    const kickLen = Math.floor(sr * 0.23);
    const kickPunch = ctx.createBuffer(1, kickLen, sr);
    {
      const out = kickPunch.getChannelData(0);
      let phase = 0;
      let clickPhase = 0;
      let ePitch = 1;
      let eSub = 1;
      let eClick = 1;
      const dPitch = Math.exp(-1 / (sr * 0.022));
      const dSub = Math.exp(-1 / (sr * 0.095));
      const dClick = Math.exp(-1 / (sr * 4e-3));
      const clickStep = 1900 * twoPiOverSr;
      for (let i = 0; i < kickLen; i++) {
        const f = 46 + 150 * ePitch;
        phase += f * twoPiOverSr;
        clickPhase += clickStep;
        const click = Math.sin(clickPhase) * eClick * 0.35;
        const sub = Math.sin(phase) * eSub;
        out[i] = fastTanh((sub * 1.18 + click) * 1.2);
        ePitch *= dPitch;
        eSub *= dSub;
        eClick *= dClick;
      }
    }
    const snareLen = Math.floor(sr * 0.25);
    const snareCrack = ctx.createBuffer(1, snareLen, sr);
    {
      const out = snareCrack.getChannelData(0);
      let p1 = 0;
      let p2 = 0;
      let prevN = 0;
      let wireLp = 0;
      let ePitch = 1;
      let eShell = 1;
      let eWire = 1;
      const dPitch = Math.exp(-1 / (sr * 0.018));
      const dShell = Math.exp(-1 / (sr * 0.055));
      const dWire = Math.exp(-1 / (sr * 0.095));
      for (let i = 0; i < snareLen; i++) {
        const f1 = 178 + 95 * ePitch;
        p1 += f1 * twoPiOverSr;
        p2 += f1 * 1.54 * twoPiOverSr;
        const shell = (Math.sin(p1) * 0.65 + Math.sin(p2) * 0.28) * eShell;
        const w = rand() * 2 - 1;
        const hpW = w - prevN * 0.68;
        prevN = w;
        wireLp += (hpW - wireLp) * 0.55;
        out[i] = fastTanh((shell + wireLp * eWire * 0.78) * 1.22);
        ePitch *= dPitch;
        eShell *= dShell;
        eWire *= dWire;
      }
    }
    const rimLen = Math.floor(sr * 0.08);
    const rimTick = ctx.createBuffer(1, rimLen, sr);
    {
      const out = rimTick.getChannelData(0);
      let p1 = 0;
      let p2 = 0;
      let eTone = 1;
      let eTick = 1;
      const s1 = 640 * twoPiOverSr;
      const s2 = 1420 * twoPiOverSr;
      const dTone = Math.exp(-1 / (sr * 0.016));
      const dTick = Math.exp(-1 / (sr * 6e-3));
      for (let i = 0; i < rimLen; i++) {
        p1 += s1;
        p2 += s2;
        const tone = (Math.sin(p1) * 0.65 + Math.sin(p2) * 0.45) * eTone;
        const tick = (rand() * 2 - 1) * eTick * 0.45;
        out[i] = fastTanh((tone + tick) * 1.15);
        eTone *= dTone;
        eTick *= dTick;
      }
    }
    const buildHat = (durSec, decTau) => {
      const len = Math.floor(sr * durSec);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      const steps = [263 / sr, 391 / sr, 527 / sr, 742 / sr, 1084 / sr];
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let p3 = 0;
      let p4 = 0;
      let prev = 0;
      let env = 1;
      const dec = Math.exp(-1 / (sr * decTau));
      for (let i = 0; i < len; i++) {
        p0 += steps[0];
        if (p0 >= 1) p0 -= 1;
        p1 += steps[1];
        if (p1 >= 1) p1 -= 1;
        p2 += steps[2];
        if (p2 >= 1) p2 -= 1;
        p3 += steps[3];
        if (p3 >= 1) p3 -= 1;
        p4 += steps[4];
        if (p4 >= 1) p4 -= 1;
        const metal = ((p0 < 0.5 ? 1 : -1) + (p1 < 0.5 ? 1 : -1) + (p2 < 0.5 ? 1 : -1) + (p3 < 0.5 ? 1 : -1) + (p4 < 0.5 ? 1 : -1)) * 0.2;
        const w = rand() * 2 - 1;
        const hp = w - prev * 0.84;
        prev = w;
        out[i] = fastTanh((metal * 0.42 + hp * 0.52) * env * 1.15);
        env *= dec;
      }
      return buf;
    };
    const hatClosed = buildHat(0.065, 0.018);
    const hatOpen = buildHat(0.22, 0.072);
    const buildTom = (baseHz) => {
      const len = Math.floor(sr * 0.26);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      let phase = 0;
      let ePitch = 1;
      let eBody = 1;
      let eNoise = 1;
      const dPitch = Math.exp(-1 / (sr * 0.025));
      const dBody = Math.exp(-1 / (sr * 0.11));
      const dNoise = Math.exp(-1 / (sr * 0.01));
      for (let i = 0; i < len; i++) {
        const f = baseHz + baseHz * 0.9 * ePitch;
        phase += f * twoPiOverSr;
        const n = (rand() * 2 - 1) * eNoise * 0.35;
        out[i] = fastTanh((Math.sin(phase) * eBody + n) * 1.15);
        ePitch *= dPitch;
        eBody *= dBody;
        eNoise *= dNoise;
      }
      return buf;
    };
    const tomHigh = buildTom(148);
    const tomLow = buildTom(102);
    const anvilLen = Math.floor(sr * 0.38);
    const anvilHit = ctx.createBuffer(1, anvilLen, sr);
    {
      const out = anvilHit.getChannelData(0);
      const freqs = [412, 628, 1085, 1690, 2410];
      const fSteps = freqs.map((f) => f * twoPiOverSr);
      const decs = freqs.map((_, k) => Math.exp(-1 / (sr * (0.14 / (1 + k * 0.45)))));
      const phases = [0, 0, 0, 0, 0];
      const envs = [1, 1, 1, 1, 1];
      let thudPhase = 0;
      let eThud = 1;
      const thudStep = 110 * twoPiOverSr;
      const dThud = Math.exp(-1 / (sr * 0.04));
      for (let i = 0; i < anvilLen; i++) {
        let sum = 0;
        for (let k = 0; k < 5; k++) {
          phases[k] += fSteps[k];
          sum += Math.sin(phases[k]) * envs[k];
          envs[k] *= decs[k];
        }
        thudPhase += thudStep;
        const thud = Math.sin(thudPhase) * eThud * 0.55;
        eThud *= dThud;
        out[i] = fastTanh((sum * 0.28 + thud) * 1.1);
      }
    }
    const crashLen = Math.floor(sr * 1.2);
    const crashBoom = ctx.createBuffer(1, crashLen, sr);
    {
      const out = crashBoom.getChannelData(0);
      let prev = 0;
      let lp = 0;
      let phase = 0;
      let ePitch = 1;
      let eShim = 1;
      let eSub = 1;
      const dPitch = Math.exp(-1 / (sr * 0.05));
      const dShim = Math.exp(-1 / (sr * 0.42));
      const dSub = Math.exp(-1 / (sr * 0.28));
      for (let i = 0; i < crashLen; i++) {
        const w = rand() * 2 - 1;
        const hp = w - prev * 0.72;
        prev = w;
        lp += (hp - lp) * 0.62;
        const shimmer = lp * eShim * 0.65;
        phase += (46 + 85 * ePitch) * twoPiOverSr;
        const dropSub = Math.sin(phase) * eSub * 0.62;
        out[i] = fastTanh((shimmer + dropSub) * 0.95);
        ePitch *= dPitch;
        eShim *= dShim;
        eSub *= dSub;
      }
    }
    const smoothEdges = (buf) => {
      const ch = buf.getChannelData(0);
      const fadeIn = Math.min(Math.floor(ch.length * 0.1), Math.max(8, Math.floor(sr * 6e-4)));
      const fadeOut = Math.min(Math.floor(ch.length * 0.25), Math.max(16, Math.floor(sr * 3e-3)));
      for (let i = 0; i < fadeIn; i++) ch[i] *= i / fadeIn;
      for (let i = 0; i < fadeOut; i++) ch[ch.length - 1 - i] *= i / fadeOut;
      return buf;
    };
    return {
      taikoHit: smoothEdges(taikoHit),
      kickPunch: smoothEdges(kickPunch),
      snareCrack: smoothEdges(snareCrack),
      rimTick: smoothEdges(rimTick),
      hatClosed: smoothEdges(hatClosed),
      hatOpen: smoothEdges(hatOpen),
      tomHigh: smoothEdges(tomHigh),
      tomLow: smoothEdges(tomLow),
      anvilHit: smoothEdges(anvilHit),
      crashBoom: smoothEdges(crashBoom)
    };
  }
  ensureBusAndStart() {
    const ctx = soundEngine.getContext();
    const dest = soundEngine.getMusicDestination();
    if (!ctx || !dest) return;
    if (this.busInput && this.busInput.context !== ctx) {
      for (const n of [
        this.busInput,
        this.drumBus,
        this.musicPresenceCut,
        this.musicSmoothShelf,
        this.warmSaturator,
        this.busCompressor,
        this.delayNode,
        this.delayFeedback,
        this.delayReturn,
        this.delayDamp
      ]) {
        if (!n) continue;
        try {
          n.disconnect();
        } catch {
        }
      }
      this.busInput = null;
      this.drumBus = null;
      this.musicPresenceCut = null;
      this.musicSmoothShelf = null;
      this.warmSaturator = null;
      this.busCompressor = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.delayReturn = null;
      this.delayDamp = null;
      this.drumBuffers = null;
      this.tonalBank = null;
    }
    if (!this.drumBuffers) {
      this.drumBuffers = this.buildDrumBuffers(ctx);
    }
    if (!this.tonalBank) {
      this.tonalBank = this.buildTonalBank(ctx);
    }
    if (!this.busInput) {
      const now = ctx.currentTime;
      const presencePocket = ctx.createBiquadFilter();
      presencePocket.type = "peaking";
      presencePocket.frequency.setValueAtTime(3e3, now);
      presencePocket.Q.setValueAtTime(0.85, now);
      presencePocket.gain.setValueAtTime(-3.4, now);
      const smoothShelf = ctx.createBiquadFilter();
      smoothShelf.type = "highshelf";
      smoothShelf.frequency.setValueAtTime(7500, now);
      smoothShelf.gain.setValueAtTime(-2.2, now);
      const melodicIn = ctx.createGain();
      melodicIn.gain.setValueAtTime(0.72, now);
      const drumBus = ctx.createGain();
      drumBus.gain.setValueAtTime(0.8, now);
      const delay = ctx.createDelay(1);
      delay.delayTime.setValueAtTime(0.225, now);
      const fb = ctx.createGain();
      fb.gain.setValueAtTime(0.24, now);
      const dlLp = ctx.createBiquadFilter();
      dlLp.type = "lowpass";
      dlLp.frequency.setValueAtTime(2200, now);
      const ret = ctx.createGain();
      ret.gain.setValueAtTime(0.22, now);
      delay.connect(dlLp);
      dlLp.connect(fb);
      fb.connect(delay);
      dlLp.connect(ret);
      ret.connect(presencePocket);
      melodicIn.connect(presencePocket);
      presencePocket.connect(smoothShelf);
      drumBus.connect(smoothShelf);
      smoothShelf.connect(dest);
      this.busInput = melodicIn;
      this.drumBus = drumBus;
      this.musicPresenceCut = presencePocket;
      this.musicSmoothShelf = smoothShelf;
      this.warmSaturator = null;
      this.busCompressor = null;
      this.delayNode = delay;
      this.delayFeedback = fb;
      this.delayDamp = dlLp;
      this.delayReturn = ret;
    }
    if (this.timerId === null) {
      this.nextStepTime = ctx.currentTime + 0.08;
      this.timerId = window.setInterval(() => this.schedulerTick(), 40);
    }
  }
  getSection(bar, totalBars) {
    if (bar < 8) return "intro";
    if (bar < 24) return "verse";
    if (bar < 48) return "dropA";
    if (bar < 64) return "bridge";
    if (bar < 88) return "dropB";
    if (bar < totalBars - 4) return "climax";
    return "outro";
  }
  schedulerTick() {
    const ctx = soundEngine.getContext();
    if (!ctx || !this.busInput || this.busInput.context !== ctx || ctx.state !== "running") return;
    if (this.nextStepTime < ctx.currentTime - 0.14) {
      this.nextStepTime = ctx.currentTime + 0.04;
    }
    const lookahead = 0.28;
    let stepsScheduled = 0;
    while (this.nextStepTime < ctx.currentTime + lookahead && stepsScheduled < 4) {
      const track = MUSIC_TRACKS[this.trackIndex] ?? MUSIC_TRACKS[0];
      const stepDur = 60 / track.bpm / 4;
      const totalSteps = track.bars * 16;
      if (this.enabled) {
        this.scheduleStep(ctx, track, this.currentStep16, Math.max(ctx.currentTime + 0.01, this.nextStepTime), stepDur);
      }
      this.nextStepTime += stepDur;
      this.currentStep16 += 1;
      stepsScheduled += 1;
      if (this.currentStep16 >= totalSteps) {
        this.currentStep16 = 0;
        this.prevLeadHz = 0;
        this.trackIndex = (this.trackIndex + 1) % MUSIC_TRACKS.length;
        this.emitTrackChange();
      }
    }
  }
  scheduleStep(ctx, track, stepTotal, t, stepDur) {
    const bar = Math.floor(stepTotal / 16);
    const step = stepTotal % 16;
    const section = this.getSection(bar, track.bars);
    const prog = PROGRESSION_SETS[track.index % PROGRESSION_SETS.length];
    const chordDeg = prog[Math.floor(bar / 2) % prog.length];
    const isHeavy = section === "dropA" || section === "dropB" || section === "climax";
    const energyMul = section === "climax" ? 1.08 : section === "dropB" ? 1.02 : section === "dropA" ? 0.96 : section === "verse" ? 0.85 : section === "bridge" ? 0.74 : 0.7;
    this.scheduleDrums(ctx, track, section, bar, step, t, energyMul);
    if (section !== "intro" || bar >= 4) {
      const pat = RIFF_PATTERNS[track.index % RIFF_PATTERNS.length];
      const val = pat[step];
      if (val >= 0) {
        const bassOct = track.drumStyle === "stomp" ? -1 : 0;
        const bassMidi = degreeToMidi(track.rootMidi - 12, track.scale, chordDeg + val, bassOct);
        const bassAmp = (section === "intro" ? 0.28 : section === "bridge" ? 0.34 : 0.48) * energyMul;
        this.triggerSubBass(ctx, midiToHz(bassMidi), t, stepDur * 1.15, bassAmp);
        if (section === "verse" || isHeavy) {
          const chugAmp = (isHeavy ? 0.24 : 0.16) * energyMul;
          const palmMuted = step % 4 !== 0;
          this.triggerPowerGuitar(
            ctx,
            midiToHz(bassMidi + 12),
            t,
            palmMuted ? stepDur * 0.82 : stepDur * 1.85,
            chugAmp,
            palmMuted
          );
        }
      }
    }
    if (step === 0 || isHeavy && step === 6 || section === "climax" && step === 12) {
      if ((section === "intro" || section === "bridge") && step === 0 && bar % 2 === 0) {
        this.triggerWarStringsPad(
          ctx,
          track.rootMidi + (section === "bridge" ? 12 : 0),
          track.scale,
          chordDeg,
          t,
          stepDur * 28,
          section === "bridge" ? 0.18 : 0.15
        );
      } else if (section !== "intro" && section !== "outro") {
        const brassAmp = (isHeavy ? 0.25 : 0.15) * energyMul;
        this.triggerWarBrassStab(
          ctx,
          track.rootMidi + 12,
          track.scale,
          chordDeg,
          t,
          step === 0 ? stepDur * 3.4 : stepDur * 1.9,
          brassAmp
        );
      }
    }
    if (section === "verse" || section === "dropA" || section === "dropB" || section === "climax" || section === "intro" && bar >= 2) {
      const ostActive = section === "dropB" || section === "climax" || step % 2 === 0 || track.drumStyle === "voltage" && step % 3 !== 1;
      if (ostActive) {
        const arpOffset = [0, 2, 4, 2, 5, 4, 2, 1][Math.floor(step / 2) % 8];
        const ostMidi = degreeToMidi(
          track.rootMidi + 12,
          track.scale,
          chordDeg + arpOffset,
          step % 4 === 3 ? 1 : 0
        );
        const ostAmp = (section === "intro" ? 0.13 : isHeavy ? 0.19 : 0.15) * energyMul;
        this.triggerShamisenOstinato(
          ctx,
          midiToHz(ostMidi),
          t,
          stepDur * 1.15,
          ostAmp,
          track.drumStyle === "taiko" || track.drumStyle === "tribal"
        );
      }
    }
    if (section === "dropA" || section === "dropB" || section === "climax" || section === "bridge" && bar % 2 === 1) {
      const phraseB = bar % 2 === 1;
      const motif = phraseB ? LEAD_MOTIFS_B[track.index % LEAD_MOTIFS_B.length] : LEAD_MOTIFS_A[track.index % LEAD_MOTIFS_A.length];
      const deg = motif[step];
      if (deg >= 0) {
        const octBoost = section === "dropB" || section === "climax" ? 1 : 0;
        const barVar = bar % 4 === 3 ? 1 : 0;
        const leadMidi = degreeToMidi(
          track.rootMidi + 24,
          track.scale,
          chordDeg + deg + barVar,
          octBoost
        );
        const isSustained = step === 15 || motif[(step + 1) % 16] < 0;
        const leadDur = isSustained ? stepDur * 2.4 : stepDur * 1.15;
        const leadAmp = (section === "bridge" ? 0.15 : isHeavy ? 0.23 : 0.18) * energyMul;
        this.triggerDuelLead(ctx, midiToHz(leadMidi), t, leadDur, leadAmp);
      }
    }
  }
  playBuffer(ctx, buf, t, amp, rate = 1, sendToDelay = false, useDrumBus = true) {
    const dest = useDrumBus ? this.drumBus : this.busInput;
    if (!dest) return;
    const safeT = Math.max(ctx.currentTime + 3e-3, t);
    const safeAmp = Math.max(1e-4, Math.min(1.1, amp));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rate, safeT);
    const g = ctx.createGain();
    g.gain.setValueAtTime(safeAmp, safeT);
    src.connect(g);
    g.connect(dest);
    if (sendToDelay && this.delayNode) {
      g.connect(this.delayNode);
    }
    src.onended = () => {
      try {
        src.disconnect();
        g.disconnect();
      } catch {
      }
    };
    src.start(safeT);
  }
  scheduleDrums(ctx, track, section, bar, step, t, energyMul) {
    const db = this.drumBuffers;
    if (!db) return;
    const isDrop = section === "dropA" || section === "dropB" || section === "climax";
    const isFillBar = bar % 8 === 7 && step >= 10;
    if (section === "outro") {
      if (step === 0 || step === 8) this.playBuffer(ctx, db.taikoHit, t, 0.72);
      if (step === 12) this.playBuffer(ctx, db.snareCrack, t, 0.42);
      return;
    }
    let hitKick = false;
    if (section === "intro") {
      hitKick = step === 0 || bar >= 4 && (step === 6 || step === 10);
    } else if (section === "bridge") {
      hitKick = step === 0 || step === 10;
    } else if (track.drumStyle === "voltage" || track.drumStyle === "fanfare") {
      hitKick = step === 0 || step === 2 || step === 6 || step === 8 || step === 10 || isDrop && step === 14;
    } else if (track.drumStyle === "stomp") {
      hitKick = step === 0 || step === 6 || step === 8 || isDrop && step === 13;
    } else if (track.drumStyle === "break") {
      hitKick = step === 0 || step === 3 || step === 10 || isDrop && step === 14;
    } else {
      hitKick = step === 0 || step === 4 || step === 8 || step === 10 || isDrop && step === 14;
    }
    if (hitKick) {
      const kBuf = track.drumStyle === "taiko" || track.drumStyle === "tribal" ? db.taikoHit : db.kickPunch;
      const kAmp = (isDrop ? 0.86 : 0.72) * energyMul;
      this.playBuffer(ctx, kBuf, t, kAmp, track.drumStyle === "stomp" ? 0.88 : 1);
      if (isDrop && step === 0 && (track.drumStyle === "stomp" || track.drumStyle === "taiko")) {
        this.playBuffer(ctx, db.kickPunch, t, 0.56 * energyMul, 1);
      }
    }
    const hitSnare = section === "intro" ? bar >= 4 && (step === 4 || step === 12) : section === "bridge" ? step === 8 || isFillBar && step % 2 === 0 : step === 4 || step === 12 || isFillBar && step % 2 === 0 || track.drumStyle === "tribal" && isDrop && step === 15;
    if (hitSnare) {
      const sAmp = (isFillBar && step !== 4 && step !== 12 ? 0.52 : isDrop ? 0.82 : 0.66) * energyMul;
      this.playBuffer(ctx, db.snareCrack, t, sAmp, 0.98 + step % 4 * 0.02, false);
      if (track.drumStyle === "stomp" && (step === 4 || step === 12) && isDrop) {
        this.playBuffer(ctx, db.anvilHit, t, 0.28 * energyMul, 1, true);
      }
    }
    if (section !== "intro" || bar >= 2) {
      const do16th = section === "dropB" || section === "climax" || track.drumStyle === "voltage";
      if (do16th || step % 2 === 0) {
        const openHat = isDrop && step === 14;
        const hatAmp = (step % 4 === 2 ? 0.28 : 0.16) * energyMul;
        this.playBuffer(ctx, openHat ? db.hatOpen : db.hatClosed, t, hatAmp);
      }
      if ((track.drumStyle === "taiko" || track.drumStyle === "tribal") && step % 4 === 3) {
        this.playBuffer(ctx, db.rimTick, t, 0.28 * energyMul);
      }
    }
    if (isFillBar && (step === 11 || step === 13 || step === 15)) {
      this.playBuffer(ctx, step < 14 ? db.tomHigh : db.tomLow, t, 0.54 * energyMul);
    } else if ((track.drumStyle === "taiko" || track.drumStyle === "tribal") && (step === 14 || step === 15) && bar % 2 === 1 && section !== "bridge") {
      this.playBuffer(ctx, step === 14 ? db.tomHigh : db.tomLow, t, 0.48 * energyMul);
    }
    if (step === 0 && (bar === 8 || bar === 24 || bar === 48 || bar === 64 || bar === 88)) {
      this.playBuffer(ctx, db.crashBoom, t, 0.54 * energyMul, 1, true);
    }
  }
  playTonalSample(ctx, buf, targetHz, refHz, t, dur, amp, sendToDelay = false) {
    if (!this.busInput) return;
    const safeT = Math.max(ctx.currentTime + 3e-3, t);
    const safeAmp = Math.max(2e-3, amp);
    const rate = Math.max(0.25, Math.min(4, targetHz / refHz));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rate, safeT);
    const g = ctx.createGain();
    g.gain.setValueAtTime(safeAmp, safeT);
    const playDur = Math.min(dur, buf.duration / rate - 0.025);
    if (playDur > 0.04) {
      g.gain.setValueAtTime(safeAmp, safeT + playDur * 0.72);
      g.gain.exponentialRampToValueAtTime(8e-4, safeT + playDur);
      g.gain.linearRampToValueAtTime(1e-5, safeT + playDur + 0.014);
    }
    src.connect(g);
    g.connect(this.busInput);
    if (sendToDelay && this.delayNode) g.connect(this.delayNode);
    src.onended = () => {
      try {
        src.disconnect();
        g.disconnect();
      } catch {
      }
    };
    src.start(safeT);
    if (playDur > 0.03) {
      src.stop(safeT + playDur + 0.018);
    }
  }
  triggerSubBass(ctx, hz, t, dur, amp) {
    if (!this.tonalBank) return;
    this.playTonalSample(ctx, this.tonalBank.subBass, hz, 65.406, t, dur, amp, false);
  }
  triggerPowerGuitar(ctx, hz, t, dur, amp, palmMuted) {
    if (!this.tonalBank) return;
    const buf = palmMuted ? this.tonalBank.guitarMute : this.tonalBank.guitarRing;
    this.playTonalSample(ctx, buf, hz, 130.813, t, dur, amp * 0.92, false);
  }
  triggerWarBrassStab(ctx, root, scale, deg, t, dur, amp) {
    if (!this.tonalBank) return;
    const m1 = degreeToMidi(root, scale, deg, 0);
    this.playTonalSample(ctx, this.tonalBank.brassStab, midiToHz(m1), 130.813, t, dur, amp, true);
  }
  triggerWarStringsPad(ctx, root, scale, deg, t, dur, amp) {
    if (!this.tonalBank) return;
    const m1 = degreeToMidi(root, scale, deg, 0);
    this.playTonalSample(ctx, this.tonalBank.stringsPad, midiToHz(m1), 130.813, t, dur, amp, true);
  }
  triggerShamisenOstinato(ctx, hz, t, dur, amp, easternPluck) {
    if (!this.tonalBank) return;
    const buf = easternPluck ? this.tonalBank.shamisenPluck : this.tonalBank.staccatoPluck;
    this.playTonalSample(ctx, buf, hz, 261.626, t, dur, amp * 0.92, true);
  }
  triggerDuelLead(ctx, hz, t, dur, amp) {
    if (!this.busInput || !this.tonalBank) return;
    const safeT = Math.max(ctx.currentTime + 3e-3, t);
    const safeAmp = Math.max(2e-3, amp * 0.9);
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.tonalBank.leadWave);
    const startHz = this.prevLeadHz > 40 && Math.abs(hz - this.prevLeadHz) < hz * 0.65 ? this.prevLeadHz : hz * 0.975;
    this.prevLeadHz = hz;
    osc.frequency.setValueAtTime(startHz, safeT);
    osc.frequency.exponentialRampToValueAtTime(hz, safeT + 0.026);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, safeT);
    g.gain.linearRampToValueAtTime(safeAmp, safeT + 0.018);
    g.gain.exponentialRampToValueAtTime(8e-4, safeT + dur);
    g.gain.linearRampToValueAtTime(1e-5, safeT + dur + 0.016);
    osc.connect(g);
    g.connect(this.busInput);
    if (this.delayNode) g.connect(this.delayNode);
    osc.onended = () => {
      try {
        osc.disconnect();
        g.disconnect();
      } catch {
      }
    };
    osc.start(safeT);
    osc.stop(safeT + dur + 0.028);
  }
  dispose() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const n of [
      this.busInput,
      this.drumBus,
      this.musicPresenceCut,
      this.musicSmoothShelf,
      this.warmSaturator,
      this.busCompressor,
      this.delayNode,
      this.delayFeedback,
      this.delayDamp,
      this.delayReturn
    ]) {
      if (!n) continue;
      try {
        n.disconnect();
      } catch {
      }
    }
    this.busInput = null;
    this.drumBus = null;
    this.musicPresenceCut = null;
    this.musicSmoothShelf = null;
    this.warmSaturator = null;
    this.busCompressor = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayDamp = null;
    this.delayReturn = null;
    this.drumBuffers = null;
    this.tonalBank = null;
  }
}
const musicEngine = new MusicEngine();
export {
  MUSIC_TRACKS,
  musicEngine
};
