var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
function fastTanh(x) {
  if (x >= 3) return 0.995;
  if (x <= -3) return -0.995;
  const x2 = x * x;
  return x * (27 + x2) / (27 + 9 * x2);
}
class SoundEngine {
  constructor() {
    __publicField(this, "ctx", null);
    __publicField(this, "dcBlocker", null);
    __publicField(this, "masterLimiter", null);
    __publicField(this, "outCeilingGain", null);
    __publicField(this, "outMasterGain", null);
    __publicField(this, "musicBusGain", null);
    __publicField(this, "sfxEnvVolGain", null);
    __publicField(this, "sfxPauseGain", null);
    __publicField(this, "masterGain", null);
    __publicField(this, "musicEnabled", true);
    __publicField(this, "musicVolume", 0.92);
    __publicField(this, "sfxEnvEnabled", true);
    __publicField(this, "sfxEnvVolume", 0.54);
    __publicField(this, "unlockCallbacks", /* @__PURE__ */ new Set());
    __publicField(this, "waterfallBodyBuffer", null);
    __publicField(this, "waterBubblesBuffer", null);
    __publicField(this, "groundSplashBuffers", []);
    __publicField(this, "freezeSurgeBuffer", null);
    __publicField(this, "iceSpikeBuffers", []);
    __publicField(this, "iceGlideLoopBuffer", null);
    __publicField(this, "iceCrystalSparkleBuffers", []);
    __publicField(this, "envWindBuffer", null);
    __publicField(this, "openAirWindBuffer", null);
    __publicField(this, "envRainBuffer", null);
    __publicField(this, "envCricketBuffer", null);
    __publicField(this, "birdSongBuffers", []);
    __publicField(this, "doveCooBuffer", null);
    __publicField(this, "seaBirdBuffer", null);
    __publicField(this, "hawkCallBuffer", null);
    __publicField(this, "owlHootBuffer", null);
    __publicField(this, "frogCroakBuffer", null);
    __publicField(this, "distantThunderBuffers", []);
    __publicField(this, "footstepBuffers", {
      stone: [],
      earth: [],
      snow: [],
      water: []
    });
    __publicField(this, "meleePunchSwingBuffers", []);
    __publicField(this, "meleeKickSwingBuffers", []);
    __publicField(this, "meleePunchHitBuffers", []);
    __publicField(this, "meleeKickHitBuffers", []);
    __publicField(this, "meleeWallHitBuffer", null);
    __publicField(this, "earthGroundRiseBuffers", []);
    __publicField(this, "earthRockBreakBuffers", []);
    __publicField(this, "earthQuakeSpikeBuffers", []);
    __publicField(this, "earthQuakeTravelBuffer", null);
    __publicField(this, "earthStompBuffer", null);
    __publicField(this, "earthRideLoopBuffer", null);
    __publicField(this, "airShotReleaseBuffer", null);
    __publicField(this, "airTornadoLoopBuffer", null);
    __publicField(this, "airPushGustBuffer", null);
    __publicField(this, "fireRoarLoopBuffer", null);
    __publicField(this, "fireBlastBuffers", []);
    __publicField(this, "fireImpactBuffers", []);
    __publicField(this, "fireJetLoopBuffer", null);
    __publicField(this, "fireTrapArcLoopBuffer", null);
    __publicField(this, "fireTrapBoltBuffer", null);
    __publicField(this, "fireTrapImpactClapBuffer", null);
    __publicField(this, "voiceBanks", [null, null, null, null]);
    __publicField(this, "lastVoiceEffortMs", [0, 0, 0, 0]);
    __publicField(this, "lastVoiceHurtMs", [0, 0, 0, 0]);
    __publicField(this, "activeOneShots", 0);
    __publicField(this, "lastFootstepMs", 0);
    __publicField(this, "lastMeleeSwingMs", 0);
    __publicField(this, "lastMeleeHitMs", 0);
    __publicField(this, "lastSparkleMs", 0);
    __publicField(this, "lastFireBlastMs", 0);
    __publicField(this, "lastFireImpactMs", 0);
    __publicField(this, "lastAirImpactMs", 0);
    __publicField(this, "lastEarthBreakMs", 0);
    __publicField(this, "lastQuakeSpikeMs", 0);
    __publicField(this, "lastFreezeSpikeMs", 0);
    __publicField(this, "lastWhipSplashMs", 0);
    __publicField(this, "lastMoveAirUpdateMs", 0);
    __publicField(this, "wasMoveAirIdle", true);
    __publicField(this, "voiceVariantIndex", 0);
    __publicField(this, "splashVariantIndex", 0);
    __publicField(this, "iceSpikeVariantIndex", 0);
    __publicField(this, "footstepVariantIndex", 0);
    __publicField(this, "meleeVariantIndex", 0);
    __publicField(this, "earthVariantIndex", 0);
    __publicField(this, "airVariantIndex", 0);
    __publicField(this, "fireVariantIndex", 0);
    __publicField(this, "activeWaterVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeIceRideVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeEarthVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeEarthRideVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeAirVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeAirRideVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeFireVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeFireRideVoices", /* @__PURE__ */ new Map());
    __publicField(this, "activeFireTrapVoices", /* @__PURE__ */ new Map());
    __publicField(this, "envRig", null);
    __publicField(this, "movementAirRig", null);
    __publicField(this, "arenaTheme", "training");
    __publicField(this, "timeOfDay", "day");
    __publicField(this, "weather", "clear");
    __publicField(this, "nextWildlifeTimer", 2.6);
    __publicField(this, "nextThunderTimer", 5.2);
    __publicField(this, "unlockListenersBound", false);
    __publicField(this, "isPaused", false);
    __publicField(this, "disposed", false);
    __publicField(this, "warmupStartedForCtx", null);
    __publicField(this, "warmupTimerId", null);
    __publicField(this, "warmupQueue", []);
    __publicField(this, "warmupDone", /* @__PURE__ */ new Set());
    // 3D Listener state & Doppler scratch (zero GC per frame)
    __publicField(this, "listenerReady", false);
    __publicField(this, "listenerPosX", 0);
    __publicField(this, "listenerPosY", 1.8);
    __publicField(this, "listenerPosZ", 7.5);
    __publicField(this, "listenerFwdX", 0);
    __publicField(this, "listenerFwdY", 0);
    __publicField(this, "listenerFwdZ", -1);
    __publicField(this, "listenerRightX", 1);
    __publicField(this, "listenerRightY", 0);
    __publicField(this, "listenerRightZ", 0);
    __publicField(this, "listenerVelX", 0);
    __publicField(this, "listenerVelY", 0);
    __publicField(this, "listenerVelZ", 0);
    __publicField(this, "_acousticsScratch", {
      gain: 1,
      pan: 0,
      airLpHz: 17500,
      dopplerRate: 1
    });
  }
  setListenerTransform(posX, posY, posZ, fwdX, fwdY, fwdZ, rightX, rightY, rightZ, velX = 0, velY = 0, velZ = 0) {
    this.listenerReady = true;
    this.listenerPosX = posX;
    this.listenerPosY = posY;
    this.listenerPosZ = posZ;
    const fLen = Math.hypot(fwdX, fwdY, fwdZ);
    if (fLen > 1e-4) {
      this.listenerFwdX = fwdX / fLen;
      this.listenerFwdY = fwdY / fLen;
      this.listenerFwdZ = fwdZ / fLen;
    }
    const rLen = Math.hypot(rightX, rightY, rightZ);
    if (rLen > 1e-4) {
      this.listenerRightX = rightX / rLen;
      this.listenerRightY = rightY / rLen;
      this.listenerRightZ = rightZ / rLen;
    }
    const vLen = Math.hypot(velX, velY, velZ);
    const vCap = vLen > 24 ? 24 / vLen : 1;
    this.listenerVelX = velX * vCap;
    this.listenerVelY = velY * vCap;
    this.listenerVelZ = velZ * vCap;
  }
  computeSpatialAcoustics(spatial, legacyAtten = 1) {
    const out = this._acousticsScratch;
    if (!spatial || !this.listenerReady) {
      out.gain = Math.max(0, legacyAtten);
      out.pan = 0;
      out.airLpHz = 17500;
      out.dopplerRate = 1;
      return out;
    }
    const rx = spatial.x - this.listenerPosX;
    const ry = spatial.y - this.listenerPosY;
    const rz = spatial.z - this.listenerPosZ;
    const dist = Math.hypot(rx, ry, rz);
    const refDist = 5.4;
    const distEff = Math.max(0, dist - 2.4);
    const gainRaw = Math.min(1.06, Math.max(0.035, 1.06 - Math.min(0.06, dist * 0.015))) * (refDist / (refDist + distEff * 0.42));
    out.gain = Math.min(1.15, Math.max(0.03, gainRaw * (spatial.gainScale ?? 1)));
    const maxHz = this.ctx ? Math.min(17500, this.ctx.sampleRate * 0.43) : 17500;
    out.airLpHz = Math.max(1450, Math.min(maxHz, maxHz / (1 + Math.max(0, dist - 4.5) * 0.085)));
    const dSafe = Math.max(1e-3, dist);
    const nx = rx / dSafe;
    const ny = ry / dSafe;
    const nz = rz / dSafe;
    const azDot = nx * this.listenerRightX + ny * this.listenerRightY + nz * this.listenerRightZ;
    const panWidth = Math.min(1, Math.max(0.22, dist / 2.4));
    out.pan = Math.max(-0.94, Math.min(0.94, azDot * panWidth));
    const cSound = 46;
    const dScale = (spatial.dopplerScale ?? 1) * Math.min(1, dist / 0.65);
    const vListenerTowardSrc = this.listenerVelX * nx + this.listenerVelY * ny + this.listenerVelZ * nz;
    const vSourceTowardListener = -((spatial.vx ?? 0) * nx + (spatial.vy ?? 0) * ny + (spatial.vz ?? 0) * nz);
    const doppler = (cSound + vListenerTowardSrc * dScale) / Math.max(12, cSound - vSourceTowardListener * dScale);
    out.dopplerRate = Math.max(0.7, Math.min(1.42, doppler));
    return out;
  }
  buildSpatialChain(ctx, master, ac, now, baseLpHz = 17500, extraPan = 0, keepDynamic = false) {
    const maxNyquist = ctx.sampleRate * 0.43;
    const cutoffHz = Math.max(300, Math.min(maxNyquist, Math.min(baseLpHz, ac.airLpHz)));
    const needsFilter = keepDynamic || cutoffHz < Math.min(15500, maxNyquist * 0.92);
    const airLp = needsFilter ? ctx.createBiquadFilter() : null;
    if (airLp) {
      airLp.type = "lowpass";
      airLp.frequency.setValueAtTime(cutoffHz, now);
      airLp.Q.setValueAtTime(0.42, now);
    }
    const spatialGain = ctx.createGain();
    spatialGain.gain.setValueAtTime(ac.gain, now);
    const targetPan = Math.max(-0.94, Math.min(0.94, ac.pan + extraPan));
    const hasPan = typeof ctx.createStereoPanner === "function";
    const panner = hasPan && (keepDynamic || Math.abs(targetPan) >= 0.04) ? ctx.createStereoPanner() : null;
    const nodes = [];
    if (airLp) {
      airLp.connect(spatialGain);
      nodes.push(airLp);
    }
    nodes.push(spatialGain);
    if (panner) {
      panner.pan.setValueAtTime(targetPan, now);
      spatialGain.connect(panner);
      panner.connect(master);
      nodes.push(panner);
    } else {
      spatialGain.connect(master);
    }
    return {
      input: airLp ?? spatialGain,
      spatialGain,
      airLp,
      panner,
      nodes
    };
  }
  trackOneShot(src, nodes, fallbackDurSec = 1.5) {
    this.activeOneShots += 1;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeOneShots = Math.max(0, this.activeOneShots - 1);
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    };
    src.onended = cleanup;
    window.setTimeout(cleanup, Math.ceil((fallbackDurSec + 0.25) * 1e3));
  }
  canPlayOneShot(priority = 1) {
    const isLow = priority === true || priority === 0;
    if (isLow && this.activeOneShots >= 7) return false;
    const isHigh = priority === 2;
    return this.activeOneShots < (isHigh ? 14 : 11);
  }
  ensureUnlockListeners() {
    if (this.unlockListenersBound || typeof window === "undefined") return;
    this.unlockListenersBound = true;
    const onGesture = () => {
      if (this.disposed) return;
      void this.unlock();
    };
    window.addEventListener("pointerdown", onGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", onGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onGesture, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => {
      const ctx = this.ctx;
      if (!ctx || this.disposed) return;
      if (document.visibilityState === "hidden") {
        if (ctx.state === "running") void ctx.suspend().catch(() => {
        });
      } else if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
    });
  }
  init() {
    this.disposed = false;
    this.ensureUnlockListeners();
  }
  onAudioUnlocked(cb) {
    this.unlockCallbacks.add(cb);
    if (this.ctx && this.ctx.state === "running") {
      cb();
    }
    return () => {
      this.unlockCallbacks.delete(cb);
    };
  }
  getContext() {
    return this.ctx;
  }
  getMusicDestination() {
    return this.musicBusGain;
  }
  /**
   * Adjusts Music vs Environment & SFX mix levels.
   * `musicVolume` and `sfxEnvVolume` are expected on a 0..100 percentage scale.
   */
  setAudioMix(opts) {
    if (opts.musicEnabled !== void 0) this.musicEnabled = opts.musicEnabled;
    if (opts.musicVolume !== void 0) {
      this.musicVolume = Math.max(0, Math.min(1, opts.musicVolume / 100));
    }
    if (opts.sfxEnvEnabled !== void 0) this.sfxEnvEnabled = opts.sfxEnvEnabled;
    if (opts.sfxEnvVolume !== void 0) {
      this.sfxEnvVolume = Math.max(0, Math.min(1, opts.sfxEnvVolume / 100));
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (this.musicBusGain) {
      const cur = this.musicBusGain.gain.value;
      this.musicBusGain.gain.cancelScheduledValues(now);
      this.musicBusGain.gain.setValueAtTime(cur, now);
      this.musicBusGain.gain.setTargetAtTime(
        this.musicEnabled ? this.musicVolume * 1.04 : 0,
        now,
        0.03
      );
    }
    if (this.sfxEnvVolGain) {
      const cur = this.sfxEnvVolGain.gain.value;
      this.sfxEnvVolGain.gain.cancelScheduledValues(now);
      this.sfxEnvVolGain.gain.setValueAtTime(cur, now);
      this.sfxEnvVolGain.gain.setTargetAtTime(
        this.sfxEnvEnabled ? this.sfxEnvVolume * 0.96 : 0,
        now,
        0.03
      );
    }
  }
  notifyUnlocked() {
    const ctx = this.ctx;
    if (!ctx || this.disposed || ctx.state !== "running") return;
    this.scheduleBufferWarmup(ctx);
    for (const cb of this.unlockCallbacks) {
      try {
        cb();
      } catch {
      }
    }
  }
  async unlock() {
    if (this.disposed || typeof window === "undefined") return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended" && document.visibilityState !== "hidden") {
      try {
        await ctx.resume();
      } catch {
      }
    }
    if (ctx.state === "running") {
      this.notifyUnlocked();
    }
  }
  ensureContext() {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    let ctx;
    try {
      ctx = new AudioCtx({ latencyHint: "playback" });
    } catch {
      ctx = new AudioCtx();
    }
    const now = ctx.currentTime;
    const dcBlocker = ctx.createBiquadFilter();
    dcBlocker.type = "highpass";
    dcBlocker.frequency.setValueAtTime(24, now);
    dcBlocker.Q.setValueAtTime(0.7, now);
    const masterLimiter = ctx.createDynamicsCompressor();
    masterLimiter.threshold.setValueAtTime(-5, now);
    masterLimiter.knee.setValueAtTime(8, now);
    masterLimiter.ratio.setValueAtTime(12, now);
    masterLimiter.attack.setValueAtTime(2e-3, now);
    masterLimiter.release.setValueAtTime(0.095, now);
    const outCeiling = ctx.createGain();
    outCeiling.gain.value = 0.94;
    const outMaster = ctx.createGain();
    outMaster.gain.value = 1;
    outMaster.connect(dcBlocker);
    dcBlocker.connect(masterLimiter);
    masterLimiter.connect(outCeiling);
    outCeiling.connect(ctx.destination);
    const musicBus = ctx.createGain();
    musicBus.gain.value = this.musicEnabled ? this.musicVolume * 1.04 : 0;
    musicBus.connect(outMaster);
    const sfxEnvVol = ctx.createGain();
    sfxEnvVol.gain.value = this.sfxEnvEnabled ? this.sfxEnvVolume * 0.96 : 0;
    sfxEnvVol.connect(outMaster);
    const sfxPause = ctx.createGain();
    sfxPause.gain.value = this.isPaused ? 0 : 1;
    sfxPause.connect(sfxEnvVol);
    const master = ctx.createGain();
    master.gain.value = 0.78;
    master.connect(sfxPause);
    this.ctx = ctx;
    this.dcBlocker = dcBlocker;
    this.masterLimiter = masterLimiter;
    this.outCeilingGain = outCeiling;
    this.outMasterGain = outMaster;
    this.musicBusGain = musicBus;
    this.sfxEnvVolGain = sfxEnvVol;
    this.sfxPauseGain = sfxPause;
    this.masterGain = master;
    ctx.addEventListener("statechange", () => {
      if (this.ctx === ctx && ctx.state === "running" && !this.disposed) {
        this.notifyUnlocked();
      }
    });
    if (ctx.state === "running") {
      this.notifyUnlocked();
    }
    return ctx;
  }
  enqueueWarmupTask(id, run, front = false) {
    if (this.warmupDone.has(id)) return;
    const existingIdx = this.warmupQueue.findIndex((t) => t.id === id);
    if (existingIdx !== -1) {
      if (front && existingIdx > 0) {
        const [item] = this.warmupQueue.splice(existingIdx, 1);
        this.warmupQueue.unshift(item);
      }
      return;
    }
    if (front) {
      this.warmupQueue.unshift({ id, run });
    } else {
      this.warmupQueue.push({ id, run });
    }
  }
  pumpWarmupQueue(ctx) {
    if (this.warmupTimerId !== null || this.disposed || this.ctx !== ctx) return;
    if (this.warmupQueue.length === 0) return;
    const scheduleSlice = (fn) => {
      const ric = window.requestIdleCallback;
      if (typeof ric === "function") {
        this.warmupTimerId = window.setTimeout(() => {
          this.warmupTimerId = null;
          if (!this.disposed && this.ctx === ctx) ric(fn, { timeout: 140 });
        }, 48);
      } else {
        this.warmupTimerId = window.setTimeout(fn, 54);
      }
    };
    const runNext = () => {
      this.warmupTimerId = null;
      if (this.disposed || this.ctx !== ctx) return;
      const next = this.warmupQueue.shift();
      if (next) {
        if (!this.warmupDone.has(next.id)) {
          try {
            next.run();
          } catch {
          }
          this.warmupDone.add(next.id);
        }
      }
      if (this.warmupQueue.length > 0 && !this.disposed && this.ctx === ctx) {
        scheduleSlice(runNext);
      }
    };
    scheduleSlice(runNext);
  }
  scheduleBufferWarmup(ctx) {
    if (this.warmupStartedForCtx === ctx || this.disposed) return;
    this.warmupStartedForCtx = ctx;
    this.enqueueWarmupTask("env:wind", () => {
      if (!this.envWindBuffer) this.envWindBuffer = this.buildSeamlessNoiseLoopBuffer(ctx, 1.5, 0.68, 1.55);
      this.ensureAmbienceRig();
      this.syncAtmosphereGains(0.25);
    });
    this.enqueueWarmupTask("env:air", () => {
      this.ensureOpenAirWindBuffer(ctx);
      this.ensureMovementAirRig();
    });
    this.enqueueWarmupTask("footstep:0", () => this.ensureFootstepBuffers(ctx, true));
    this.enqueueWarmupTask("melee:0", () => this.ensureMeleeBuffers(ctx, true));
    this.enqueueWarmupTask("voice:slot:0", () => this.ensureVoiceSlotBank(ctx, 0));
    this.enqueueWarmupTask("voice:slot:1", () => this.ensureVoiceSlotBank(ctx, 1));
    this.enqueueWarmupTask("water:body", () => this.ensureWaterBuffers(ctx, true, "body"));
    this.enqueueWarmupTask("water:bubbles", () => this.ensureWaterBuffers(ctx, true, "bubbles"));
    this.enqueueWarmupTask("water:splash0", () => this.ensureWaterBuffers(ctx, true, "splash"));
    this.enqueueWarmupTask("ice:surge", () => this.ensureIceBuffers(ctx, true, "surge"));
    this.enqueueWarmupTask("ice:spike0", () => this.ensureIceBuffers(ctx, true, "spike"));
    this.enqueueWarmupTask("ice:glide", () => this.ensureIceBuffers(ctx, true, "glide"));
    this.enqueueWarmupTask("ice:sparkle0", () => this.ensureIceBuffers(ctx, true, "sparkle"));
    this.enqueueWarmupTask("earth:rise0", () => this.ensureEarthBuffers(ctx, true, "rise"));
    this.enqueueWarmupTask("earth:stomp", () => this.ensureEarthBuffers(ctx, true, "stomp"));
    this.enqueueWarmupTask("earth:travel", () => this.ensureEarthBuffers(ctx, true, "travel"));
    this.enqueueWarmupTask("earth:spike0", () => this.ensureEarthBuffers(ctx, true, "spike"));
    this.enqueueWarmupTask("earth:break0", () => this.ensureEarthBuffers(ctx, true, "break"));
    this.enqueueWarmupTask("earth:ride", () => this.ensureEarthBuffers(ctx, true, "ride"));
    this.enqueueWarmupTask("air:shot", () => this.ensureAirBuffers(ctx, "shot"));
    this.enqueueWarmupTask("air:tornado", () => this.ensureAirBuffers(ctx, "tornado"));
    this.enqueueWarmupTask("air:gust", () => this.ensureAirBuffers(ctx, "gust"));
    this.enqueueWarmupTask("fire:roar", () => this.ensureFireBuffers(ctx, true, "roar"));
    this.enqueueWarmupTask("fire:blast0", () => this.ensureFireBuffers(ctx, true, "blast"));
    this.enqueueWarmupTask("fire:impact0", () => this.ensureFireBuffers(ctx, true, "impact"));
    this.enqueueWarmupTask("fire:jet", () => this.ensureFireBuffers(ctx, true, "jet"));
    this.enqueueWarmupTask("fireTrap:arc", () => this.ensureFireTrapBuffers(ctx, "arc"));
    this.enqueueWarmupTask("fireTrap:bolt", () => this.ensureFireTrapBuffers(ctx, "bolt"));
    this.enqueueWarmupTask("fireTrap:clap", () => this.ensureFireTrapBuffers(ctx, "clap"));
    this.enqueueWarmupTask("env:rain", () => {
      if (!this.envRainBuffer) this.envRainBuffer = this.buildDistantRainBuffer(ctx);
      this.syncAtmosphereGains(0.35);
    });
    this.enqueueWarmupTask("env:cricket", () => {
      if (!this.envCricketBuffer) this.envCricketBuffer = this.buildDistantCricketsBuffer(ctx);
      this.syncAtmosphereGains(0.35);
    });
    this.enqueueWarmupTask("env:bird0", () => {
      if (this.birdSongBuffers.length === 0) {
        this.birdSongBuffers = [
          this.buildBirdSongBuffer(ctx, 413413789, 0),
          this.buildBirdSongBuffer(ctx, 1385948993, 1)
        ];
      }
    });
    this.enqueueWarmupTask("env:bird1", () => {
      if (this.birdSongBuffers.length < 4) {
        this.birdSongBuffers.push(
          this.buildBirdSongBuffer(ctx, 2621538547, 2),
          this.buildBirdSongBuffer(ctx, 1065488813, 3)
        );
      }
    });
    this.enqueueWarmupTask("env:doveSea", () => {
      if (!this.doveCooBuffer) this.doveCooBuffer = this.buildDoveCooBuffer(ctx);
      if (!this.seaBirdBuffer) this.seaBirdBuffer = this.buildSeaBirdBuffer(ctx);
    });
    this.enqueueWarmupTask("env:hawkOwl", () => {
      if (!this.hawkCallBuffer) this.hawkCallBuffer = this.buildHawkCallBuffer(ctx);
      if (!this.owlHootBuffer) this.owlHootBuffer = this.buildOwlHootBuffer(ctx);
    });
    this.enqueueWarmupTask("env:frog", () => {
      if (!this.frogCroakBuffer) this.frogCroakBuffer = this.buildFrogCroakBuffer(ctx);
    });
    this.enqueueWarmupTask("env:thunder0", () => {
      if (this.distantThunderBuffers.length === 0) {
        this.distantThunderBuffers = [this.buildDistantThunderBuffer(ctx, 1156678203)];
      }
    });
    this.enqueueWarmupTask("env:thunder1", () => {
      if (this.distantThunderBuffers.length < 2) {
        this.distantThunderBuffers.push(this.buildDistantThunderBuffer(ctx, 2820422103));
      }
    });
    this.enqueueWarmupTask("footstep:full", () => this.ensureFootstepBuffers(ctx, false));
    this.enqueueWarmupTask("melee:full", () => this.ensureMeleeBuffers(ctx, false));
    this.enqueueWarmupTask("water:splashFull", () => this.ensureWaterBuffers(ctx, false, "splash"));
    this.enqueueWarmupTask("ice:spikeFull", () => this.ensureIceBuffers(ctx, false, "spike"));
    this.enqueueWarmupTask("ice:sparkleFull", () => this.ensureIceBuffers(ctx, false, "sparkle"));
    this.enqueueWarmupTask("earth:riseFull", () => this.ensureEarthBuffers(ctx, false, "rise"));
    this.enqueueWarmupTask("earth:breakFull", () => this.ensureEarthBuffers(ctx, false, "break"));
    this.enqueueWarmupTask("earth:spikeFull", () => this.ensureEarthBuffers(ctx, false, "spike"));
    this.enqueueWarmupTask("fire:blastFull", () => this.ensureFireBuffers(ctx, false, "blast"));
    this.enqueueWarmupTask("fire:impactFull", () => this.ensureFireBuffers(ctx, false, "impact"));
    this.enqueueWarmupTask("voice:slot:2", () => this.ensureVoiceSlotBank(ctx, 2));
    this.enqueueWarmupTask("voice:slot:3", () => this.ensureVoiceSlotBank(ctx, 3));
    this.pumpWarmupQueue(ctx);
  }
  /**
   * Moves active combat element & voice slot tasks to the front of the micro-warmup queue
   * so buffers are ready cleanly ahead of the first strike with zero synchronous hitch.
   */
  prewarmElement(element, slotIdx) {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return;
    if (slotIdx !== void 0) {
      const s = Math.abs(slotIdx) & 3;
      this.enqueueWarmupTask(`voice:slot:${s}`, () => this.ensureVoiceSlotBank(ctx, s), true);
    }
    if (element === "water") {
      this.enqueueWarmupTask("ice:glide", () => this.ensureIceBuffers(ctx, true, "glide"), true);
      this.enqueueWarmupTask("ice:spike0", () => this.ensureIceBuffers(ctx, true, "spike"), true);
      this.enqueueWarmupTask("ice:surge", () => this.ensureIceBuffers(ctx, true, "surge"), true);
      this.enqueueWarmupTask("water:splash0", () => this.ensureWaterBuffers(ctx, true, "splash"), true);
      this.enqueueWarmupTask("water:bubbles", () => this.ensureWaterBuffers(ctx, true, "bubbles"), true);
      this.enqueueWarmupTask("water:body", () => this.ensureWaterBuffers(ctx, true, "body"), true);
    } else if (element === "earth") {
      this.enqueueWarmupTask("earth:ride", () => this.ensureEarthBuffers(ctx, true, "ride"), true);
      this.enqueueWarmupTask("earth:break0", () => this.ensureEarthBuffers(ctx, true, "break"), true);
      this.enqueueWarmupTask("earth:spike0", () => this.ensureEarthBuffers(ctx, true, "spike"), true);
      this.enqueueWarmupTask("earth:travel", () => this.ensureEarthBuffers(ctx, true, "travel"), true);
      this.enqueueWarmupTask("earth:stomp", () => this.ensureEarthBuffers(ctx, true, "stomp"), true);
      this.enqueueWarmupTask("earth:rise0", () => this.ensureEarthBuffers(ctx, true, "rise"), true);
    } else if (element === "air") {
      this.enqueueWarmupTask("air:gust", () => this.ensureAirBuffers(ctx, "gust"), true);
      this.enqueueWarmupTask("air:tornado", () => this.ensureAirBuffers(ctx, "tornado"), true);
      this.enqueueWarmupTask("air:shot", () => this.ensureAirBuffers(ctx, "shot"), true);
    } else if (element === "fire") {
      this.enqueueWarmupTask("fireTrap:clap", () => this.ensureFireTrapBuffers(ctx, "clap"), true);
      this.enqueueWarmupTask("fireTrap:bolt", () => this.ensureFireTrapBuffers(ctx, "bolt"), true);
      this.enqueueWarmupTask("fireTrap:arc", () => this.ensureFireTrapBuffers(ctx, "arc"), true);
      this.enqueueWarmupTask("fire:jet", () => this.ensureFireBuffers(ctx, true, "jet"), true);
      this.enqueueWarmupTask("fire:impact0", () => this.ensureFireBuffers(ctx, true, "impact"), true);
      this.enqueueWarmupTask("fire:blast0", () => this.ensureFireBuffers(ctx, true, "blast"), true);
      this.enqueueWarmupTask("fire:roar", () => this.ensureFireBuffers(ctx, true, "roar"), true);
    }
    if (ctx.state === "running") {
      this.pumpWarmupQueue(ctx);
    }
  }
  ensureWaterBuffers(ctx, singleOnly = false, part) {
    const all = !part;
    if ((all || part === "body" || part === "flow") && !this.waterfallBodyBuffer) {
      this.waterfallBodyBuffer = this.buildWaterfallBodyBuffer(ctx);
    }
    if ((all || part === "bubbles" || part === "flow") && !this.waterBubblesBuffer) {
      this.waterBubblesBuffer = this.buildWaterBubblesBuffer(ctx);
    }
    if ((all || part === "splash") && this.groundSplashBuffers.length === 0) {
      this.groundSplashBuffers = [this.buildGroundSplashBuffer(ctx, 1249848093)];
    }
    if (!singleOnly && (all || part === "splash") && this.groundSplashBuffers.length < 3) {
      this.groundSplashBuffers.push(
        this.buildGroundSplashBuffer(ctx, 2445495895),
        this.buildGroundSplashBuffer(ctx, 3341519267)
      );
    }
  }
  ensureIceBuffers(ctx, singleOnly = false, part) {
    const all = !part;
    if ((all || part === "surge") && !this.freezeSurgeBuffer) {
      this.freezeSurgeBuffer = this.buildFreezeSurgeBuffer(ctx);
    }
    if ((all || part === "spike") && this.iceSpikeBuffers.length === 0) {
      this.iceSpikeBuffers = [this.buildIceSpikeBuffer(ctx, 998372397, 1)];
    }
    if (!singleOnly && (all || part === "spike") && this.iceSpikeBuffers.length < 3) {
      this.iceSpikeBuffers.push(
        this.buildIceSpikeBuffer(ctx, 2099880299, 1.06),
        this.buildIceSpikeBuffer(ctx, 3779877251, 0.94)
      );
    }
    if ((all || part === "glide") && !this.iceGlideLoopBuffer) {
      this.iceGlideLoopBuffer = this.buildIceGlideLoopBuffer(ctx);
    }
    if ((all || part === "sparkle") && this.iceCrystalSparkleBuffers.length === 0) {
      this.iceCrystalSparkleBuffers = [this.buildIceCrystalSparkleBuffer(ctx, 1370080023, 1)];
    }
    if (!singleOnly && (all || part === "sparkle") && this.iceCrystalSparkleBuffers.length < 3) {
      this.iceCrystalSparkleBuffers.push(
        this.buildIceCrystalSparkleBuffer(ctx, 2312379951, 1.09),
        this.buildIceCrystalSparkleBuffer(ctx, 578271701, 0.93)
      );
    }
  }
  ensureOpenAirWindBuffer(ctx) {
    if (!this.openAirWindBuffer) this.openAirWindBuffer = this.buildOpenAirWindBuffer(ctx);
  }
  ensureEnvBuffers(ctx) {
    if (!this.envWindBuffer) this.envWindBuffer = this.buildSeamlessNoiseLoopBuffer(ctx, 2.4, 0.68, 1.55);
    if (!this.waterBubblesBuffer) this.waterBubblesBuffer = this.buildWaterBubblesBuffer(ctx);
    if (!this.envRainBuffer) this.envRainBuffer = this.buildDistantRainBuffer(ctx);
    if (!this.envCricketBuffer) this.envCricketBuffer = this.buildDistantCricketsBuffer(ctx);
    if (this.birdSongBuffers.length === 0) {
      this.birdSongBuffers = [
        this.buildBirdSongBuffer(ctx, 413413789, 0),
        this.buildBirdSongBuffer(ctx, 1385948993, 1),
        this.buildBirdSongBuffer(ctx, 2621538547, 2),
        this.buildBirdSongBuffer(ctx, 1065488813, 3)
      ];
    }
    if (!this.doveCooBuffer) this.doveCooBuffer = this.buildDoveCooBuffer(ctx);
    if (!this.seaBirdBuffer) this.seaBirdBuffer = this.buildSeaBirdBuffer(ctx);
    if (!this.hawkCallBuffer) this.hawkCallBuffer = this.buildHawkCallBuffer(ctx);
    if (!this.owlHootBuffer) this.owlHootBuffer = this.buildOwlHootBuffer(ctx);
    if (!this.frogCroakBuffer) this.frogCroakBuffer = this.buildFrogCroakBuffer(ctx);
    if (this.distantThunderBuffers.length === 0) {
      this.distantThunderBuffers = [
        this.buildDistantThunderBuffer(ctx, 1156678203),
        this.buildDistantThunderBuffer(ctx, 2820422103)
      ];
    }
  }
  ensureFootstepBuffers(ctx, singleOnly = false) {
    if (this.footstepBuffers.stone.length === 0) {
      this.footstepBuffers.stone = [this.buildFootstepBuffer(ctx, "stone", 290038299)];
      this.footstepBuffers.earth = [this.buildFootstepBuffer(ctx, "earth", 581480819)];
      this.footstepBuffers.snow = [this.buildFootstepBuffer(ctx, "snow", 863082573)];
      this.footstepBuffers.water = [this.buildFootstepBuffer(ctx, "water", 1149376859)];
    }
    if (!singleOnly && this.footstepBuffers.stone.length < 3) {
      this.footstepBuffers.stone.push(
        this.buildFootstepBuffer(ctx, "stone", 1434698909),
        this.buildFootstepBuffer(ctx, "stone", 2580670255)
      );
      this.footstepBuffers.earth.push(
        this.buildFootstepBuffer(ctx, "earth", 1724176693),
        this.buildFootstepBuffer(ctx, "earth", 2867001113)
      );
      this.footstepBuffers.snow.push(
        this.buildFootstepBuffer(ctx, "snow", 2008408607),
        this.buildFootstepBuffer(ctx, "snow", 3153699937)
      );
      this.footstepBuffers.water.push(
        this.buildFootstepBuffer(ctx, "water", 2294701357),
        this.buildFootstepBuffer(ctx, "water", 3424296567)
      );
    }
  }
  ensureMeleeBuffers(ctx, singleOnly = false) {
    if (this.meleePunchSwingBuffers.length === 0) {
      this.meleePunchSwingBuffers = [this.buildMeleeSwingBuffer(ctx, "punch", 430066801)];
    }
    if (!singleOnly && this.meleePunchSwingBuffers.length < 2) {
      this.meleePunchSwingBuffers.push(this.buildMeleeSwingBuffer(ctx, "punch", 1390942525));
    }
    if (this.meleeKickSwingBuffers.length === 0) {
      this.meleeKickSwingBuffers = [this.buildMeleeSwingBuffer(ctx, "kick", 2285597333)];
    }
    if (!singleOnly && this.meleeKickSwingBuffers.length < 2) {
      this.meleeKickSwingBuffers.push(this.buildMeleeSwingBuffer(ctx, "kick", 3297879595));
    }
    if (this.meleePunchHitBuffers.length === 0) {
      this.meleePunchHitBuffers = [this.buildMeleeHitBuffer(ctx, "punch", 829737107)];
    }
    if (!singleOnly && this.meleePunchHitBuffers.length < 2) {
      this.meleePunchHitBuffers.push(this.buildMeleeHitBuffer(ctx, "punch", 1991416399));
    }
    if (this.meleeKickHitBuffers.length === 0) {
      this.meleeKickHitBuffers = [this.buildMeleeHitBuffer(ctx, "kick", 2447715463)];
    }
    if (!singleOnly && this.meleeKickHitBuffers.length < 2) {
      this.meleeKickHitBuffers.push(this.buildMeleeHitBuffer(ctx, "kick", 3628014185));
    }
    if (!this.meleeWallHitBuffer) {
      this.meleeWallHitBuffer = this.buildMeleeHitBuffer(ctx, "wall", 1267917143);
    }
  }
  ensureEarthBuffers(ctx, singleOnly = false, part) {
    const all = !part;
    if ((all || part === "rise") && this.earthGroundRiseBuffers.length === 0) {
      this.earthGroundRiseBuffers = [this.buildEarthGroundRiseBuffer(ctx, 712104003)];
    }
    if (!singleOnly && (all || part === "rise") && this.earthGroundRiseBuffers.length < 2) {
      this.earthGroundRiseBuffers.push(this.buildEarthGroundRiseBuffer(ctx, 1866047945));
    }
    if ((all || part === "break") && this.earthRockBreakBuffers.length === 0) {
      this.earthRockBreakBuffers = [this.buildEarthRockBreakBuffer(ctx, 1048885537)];
    }
    if (!singleOnly && (all || part === "break") && this.earthRockBreakBuffers.length < 3) {
      this.earthRockBreakBuffers.push(
        this.buildEarthRockBreakBuffer(ctx, 2081617029),
        this.buildEarthRockBreakBuffer(ctx, 3046233677)
      );
    }
    if ((all || part === "spike" || part === "quake") && this.earthQuakeSpikeBuffers.length === 0) {
      this.earthQuakeSpikeBuffers = [this.buildEarthQuakeSpikeBuffer(ctx, 1374235153)];
    }
    if (!singleOnly && (all || part === "spike" || part === "quake") && this.earthQuakeSpikeBuffers.length < 3) {
      this.earthQuakeSpikeBuffers.push(
        this.buildEarthQuakeSpikeBuffer(ctx, 2309258293),
        this.buildEarthQuakeSpikeBuffer(ctx, 3285278329)
      );
    }
    if ((all || part === "travel" || part === "quake") && !this.earthQuakeTravelBuffer) {
      this.earthQuakeTravelBuffer = this.buildEarthQuakeTravelBuffer(ctx);
    }
    if ((all || part === "stomp") && !this.earthStompBuffer) {
      this.earthStompBuffer = this.buildEarthStompBuffer(ctx);
    }
    if ((all || part === "ride") && !this.earthRideLoopBuffer) {
      this.earthRideLoopBuffer = this.buildEarthRideLoopBuffer(ctx);
    }
  }
  ensureAirBuffers(ctx, part) {
    const all = !part;
    this.ensureOpenAirWindBuffer(ctx);
    if ((all || part === "shot") && !this.airShotReleaseBuffer) {
      this.airShotReleaseBuffer = this.buildAirShotReleaseBuffer(ctx);
    }
    if ((all || part === "tornado") && !this.airTornadoLoopBuffer) {
      this.airTornadoLoopBuffer = this.buildAirTornadoLoopBuffer(ctx);
    }
    if ((all || part === "gust") && !this.airPushGustBuffer) {
      this.airPushGustBuffer = this.buildAirPushGustBuffer(ctx);
    }
  }
  ensureFireBuffers(ctx, singleOnly = false, part) {
    const all = !part;
    if ((all || part === "roar" || part === "stream") && !this.fireRoarLoopBuffer) {
      this.fireRoarLoopBuffer = this.buildFireRoarLoopBuffer(ctx);
    }
    if ((all || part === "blast" || part === "stream") && this.fireBlastBuffers.length === 0) {
      this.fireBlastBuffers = [this.buildFireBlastBuffer(ctx, 797029333)];
    }
    if (!singleOnly && (all || part === "blast" || part === "stream") && this.fireBlastBuffers.length < 3) {
      this.fireBlastBuffers.push(
        this.buildFireBlastBuffer(ctx, 1740937759),
        this.buildFireBlastBuffer(ctx, 2748866123)
      );
    }
    if ((all || part === "impact") && this.fireImpactBuffers.length === 0) {
      this.fireImpactBuffers = [this.buildFireImpactBuffer(ctx, 1100146867)];
    }
    if (!singleOnly && (all || part === "impact") && this.fireImpactBuffers.length < 3) {
      this.fireImpactBuffers.push(
        this.buildFireImpactBuffer(ctx, 2242321513),
        this.buildFireImpactBuffer(ctx, 3388165409)
      );
    }
    if ((all || part === "jet") && !this.fireJetLoopBuffer) {
      this.fireJetLoopBuffer = this.buildFireJetLoopBuffer(ctx);
    }
  }
  ensureFireTrapBuffers(ctx, part) {
    const all = !part;
    if ((all || part === "arc") && !this.fireTrapArcLoopBuffer) {
      this.fireTrapArcLoopBuffer = this.buildFireTrapArcLoopBuffer(ctx);
    }
    if ((all || part === "bolt") && !this.fireTrapBoltBuffer) {
      this.fireTrapBoltBuffer = this.buildFireTrapBoltBuffer(ctx);
    }
    if ((all || part === "clap") && !this.fireTrapImpactClapBuffer) {
      this.fireTrapImpactClapBuffer = this.buildFireTrapImpactClapBuffer(ctx);
    }
  }
  ensureVoiceSlotBank(ctx, slotIdx) {
    const idx = Math.abs(slotIdx) & 3;
    const existing = this.voiceBanks[idx];
    if (existing) return existing;
    const built = this.buildVoiceSlotBank(ctx, idx);
    this.voiceBanks[idx] = built;
    return built;
  }
  /**
   * Adds a physically modeled water droplet + micro-impact tap at `startSample`.
   * Real droplets start with a 1.5-2.5ms liquid film contact transient followed
   * by a fast-damped upward Minnaert bubble resonance (avoids synth blip sound).
   */
  stampDroplet(left, right, sampleRate, length, wrapLoop, startSample, baseFreq, chirpRatio, durSec, amp, pan, rand) {
    const durSamples = Math.max(16, Math.floor(durSec * sampleRate));
    const tapSamples = Math.max(8, Math.floor(22e-4 * sampleRate));
    const atkSamples = Math.max(4, Math.floor(sampleRate * 14e-4));
    const lGain = amp * Math.cos(pan * Math.PI * 0.5);
    const rGain = amp * Math.sin(pan * Math.PI * 0.5);
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    const decMul = Math.exp(-4.8 / durSamples);
    const chirpMul = Math.exp(-3 / durSamples);
    let dec = 1;
    let chirpD = 1;
    let phase = 0;
    let c = 1;
    let sP = 0;
    let dc = 1;
    let ds = 0;
    let tapLP = 0;
    const invDur = 1 / durSamples;
    const invTap = 1 / tapSamples;
    const invAtk = 1 / atkSamples;
    for (let s = 0; s < durSamples; s++) {
      const targetIdx = startSample + s;
      if (!wrapLoop && targetIdx >= length) break;
      const idx = wrapLoop ? targetIdx % length : targetIdx;
      if ((s & 3) === 0) {
        const instFreq = baseFreq * (1 + chirpRatio * (1 - chirpD));
        const w = instFreq * twoPiOverSr;
        dc = Math.cos(w);
        ds = Math.sin(w);
        c = Math.cos(phase);
        sP = Math.sin(phase);
      } else {
        const nc = c * dc - sP * ds;
        sP = c * ds + sP * dc;
        c = nc;
      }
      phase += baseFreq * (1 + chirpRatio * (1 - chirpD)) * twoPiOverSr;
      const u = s * invDur;
      const env = (s < atkSamples ? s * invAtk : 1) * dec;
      dec *= decMul;
      chirpD *= chirpMul;
      const tone = sP + 2 * sP * c * 0.14 * (1 - u);
      let tap = 0;
      if (s < tapSamples) {
        const w = rand() * 2 - 1;
        tapLP = tapLP * 0.45 + w * 0.55;
        tap = tapLP * (1 - s * invTap) * 0.55;
      }
      const val = tone * env + tap;
      left[idx] += val * lGain;
      right[idx] += val * rGain;
    }
  }
  /**
   * Builds a seamless 4-second stereo pink+brown noise loop buffer
   * shaped for heavy waterfall cascade rumble + turbulent stream body.
   */
  buildWaterfallBodyBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const length = Math.floor(sampleRate * 2.6);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const fadeSamples = Math.floor(sampleRate * 0.12);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let seed = (ch === 0 ? 324508639 : 610839777) >>> 0;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let brown = 0;
      const raw = new Float32Array(length + fadeSamples);
      for (let i = 0; i < raw.length; i++) {
        const white = rand() * 2 - 1;
        p0 = 0.996 * p0 + white * 0.08;
        p1 = 0.968 * p1 + white * 0.16;
        p2 = 0.85 * p2 + white * 0.3;
        const pink = (p0 + p1 + p2 + white * 0.18) * 0.24;
        brown = (brown + 0.032 * white) / 1.032;
        raw[i] = pink * 0.72 + brown * 1.65;
      }
      const halfPiDivFade = Math.PI * 0.5 / fadeSamples;
      for (let i = 0; i < length; i++) {
        if (i < fadeSamples) {
          const ang = i * halfPiDivFade;
          data[i] = raw[i] * Math.sin(ang) + raw[length + i] * Math.cos(ang);
        } else {
          data[i] = raw[i];
        }
      }
    }
    return buffer;
  }
  /**
   * Builds a vivid, crystal-clear 2.6-second stereo water-droplet & small water-bubble loop.
   */
  buildWaterBubblesBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 2;
    const length = Math.floor(sampleRate * durSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 2654435769 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    for (let d = 0; d < 200; d++) {
      const startSample = Math.floor(rand() * length);
      const baseFreq = 540 + Math.pow(rand(), 1.35) * 1850;
      const chirpRatio = 0.18 + rand() * 0.24;
      const durDrop = 8e-3 + rand() * 0.015;
      const amp = 0.18 + rand() * 0.22;
      const pan = 0.12 + rand() * 0.76;
      this.stampDroplet(
        left,
        right,
        sampleRate,
        length,
        true,
        startSample,
        baseFreq,
        chirpRatio,
        durDrop,
        amp,
        pan,
        rand
      );
    }
    for (let c = 0; c < 55; c++) {
      let curSample = Math.floor(rand() * length);
      const pan = 0.15 + rand() * 0.7;
      const count = 2 + Math.floor(rand() * 3);
      let pitch = 360 + rand() * 680;
      for (let b = 0; b < count; b++) {
        const durDrop = 0.012 + rand() * 0.016;
        const amp = 0.17 + rand() * 0.18;
        this.stampDroplet(
          left,
          right,
          sampleRate,
          length,
          true,
          curSample,
          pitch,
          0.22 + rand() * 0.22,
          durDrop,
          amp,
          Math.max(0.05, Math.min(0.95, pan + (rand() - 0.5) * 0.16)),
          rand
        );
        curSample = (curSample + Math.floor((0.014 + rand() * 0.026) * sampleRate)) % length;
        pitch *= 1.12 + rand() * 0.22;
      }
    }
    for (let s = 0; s < 105; s++) {
      const startSample = Math.floor(rand() * length);
      const baseFreq = 1850 + rand() * 1650;
      const chirpRatio = 0.12 + rand() * 0.16;
      const durDrop = 5e-3 + rand() * 7e-3;
      const amp = 0.11 + rand() * 0.13;
      const pan = rand();
      this.stampDroplet(
        left,
        right,
        sampleRate,
        length,
        true,
        startSample,
        baseFreq,
        chirpRatio,
        durDrop,
        amp,
        pan,
        rand
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.88 / peak * 1.15;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  /**
   * Builds a physically accurate "water thrown onto solid ground" AudioBuffer (~1.3s stereo):
   * - Smeared heavy wet fluid ground-slap mass at impact (no synthetic drum oscillators)
   * - Multi-wave lumpy turbulent water-sheet burst packets fanning outward across the floor
   * - Dense secondary ground-rebound splatters as heavy water globs bounce & slap down again
   * - Rich cascading tail of scattered droplets, puddle plops, and wet floor trickles
   */
  buildGroundSplashBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durationSec = 1.25;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampLiquidBurst = (startSec, durSec, centerHz, bandwidthQ, amp, pan, attackSec) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count <= 0) return;
      const atkSamples = Math.max(4, Math.floor(attackSec * sampleRate));
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const sinW = Math.sin(w0);
      const cosW = Math.cos(w0);
      const alpha = sinW / (2 * Math.max(0.35, bandwidthQ));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * cosW * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const decMul = Math.exp(-3.85 / count);
      let dec = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const atk = s < atkSamples ? s / atkSamples : 1;
        const out = y0 * atk * dec;
        dec *= decMul;
        left[idx] += out * lG;
        right[idx] += out * rG;
      }
    };
    stampLiquidBurst(0, 0.11, 155, 0.85, 1.4, 0.5, 8e-3);
    stampLiquidBurst(4e-3, 0.135, 295, 0.75, 1.25, 0.47, 0.01);
    stampLiquidBurst(6e-3, 0.165, 560, 0.68, 1, 0.53, 0.011);
    stampLiquidBurst(5e-3, 0.21, 1320, 0.62, 0.92, 0.5, 9e-3);
    stampLiquidBurst(8e-3, 0.18, 2850, 0.72, 0.64, 0.5, 0.01);
    for (let i = 0; i < 64; i++) {
      const tNorm = Math.pow(rand(), 1.38);
      const startSec = 8e-3 + tNorm * 0.42;
      const durSec = 0.024 + rand() * 0.056;
      const freq = (240 + rand() * 2550) * (1 - tNorm * 0.22);
      const q = 0.65 + rand() * 0.9;
      const amp = (0.36 + rand() * 0.46) * (1 - tNorm * 0.46);
      const pan = 0.12 + rand() * 0.76;
      stampLiquidBurst(startSec, durSec, freq, q, amp, pan, 5e-3);
    }
    for (let i = 0; i < 36; i++) {
      const tNorm = Math.pow(rand(), 1.2);
      const startSec = 0.06 + tNorm * 0.64;
      const durSec = 0.016 + rand() * 0.036;
      const freq = 460 + rand() * 2250;
      const amp = (0.26 + rand() * 0.34) * (1 - tNorm * 0.55);
      const pan = 0.08 + rand() * 0.84;
      stampLiquidBurst(startSec, durSec, freq, 0.95 + rand() * 0.65, amp, pan, 28e-4);
    }
    for (let d = 0; d < 220; d++) {
      const tNorm = Math.pow(rand(), 1.32);
      const startSec = 0.035 + tNorm * 1.28;
      const startSample = Math.floor(startSec * sampleRate);
      const isLargePuddlePlop = rand() < 0.28;
      const baseFreq = isLargePuddlePlop ? 300 + rand() * 460 : 650 + Math.pow(rand(), 1.18) * 1950;
      const chirpRatio = isLargePuddlePlop ? 0.26 + rand() * 0.22 : 0.16 + rand() * 0.24;
      const durSec = isLargePuddlePlop ? 0.016 + rand() * 0.017 : 6e-3 + rand() * 0.014;
      const amp = (isLargePuddlePlop ? 0.38 : 0.27) * (0.55 + rand() * 0.55) * (1 - tNorm * 0.42);
      const pan = 0.08 + rand() * 0.84;
      this.stampDroplet(
        left,
        right,
        sampleRate,
        length,
        false,
        startSample,
        baseFreq,
        chirpRatio,
        durSec,
        amp,
        pan,
        rand
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const scale = 0.94 / peak * 1.22;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * scale);
      right[i] = fastTanh(right[i] * scale);
    }
    return buffer;
  }
  setPaused(paused) {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    const ctx = this.ctx;
    const sfxPause = this.sfxPauseGain;
    if (!ctx || !sfxPause) return;
    const now = ctx.currentTime;
    const cur = sfxPause.gain.value;
    sfxPause.gain.cancelScheduledValues(now);
    sfxPause.gain.setValueAtTime(cur, now);
    sfxPause.gain.setTargetAtTime(paused ? 0 : 1, now, 0.025);
    if (!paused && ctx.state === "suspended" && document.visibilityState !== "hidden") {
      void ctx.resume().catch(() => {
      });
    }
  }
  /**
   * Builds a physically modeled Flash-Freeze Ray / Thermal Shock Surge (~0.72s stereo):
   * - Supercold vapor & sub-zero frost jet sweeping forward as water turns to ice
   * - 160+ rapid thermal-shock ice-crystal micro-cracks (authentic flash-freezing crackle)
   */
  buildFreezeSurgeBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durationSec = 0.72;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 1864014901 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let bp1X1 = 0;
    let bp1X2 = 0;
    let bp1Y1 = 0;
    let bp1Y2 = 0;
    let lpL = 0;
    let lpR = 0;
    let b0 = 0;
    let b2 = 0;
    let a1 = 0;
    let a2 = 0;
    const envMul = Math.exp(-3.1 / length);
    let envDec = 1;
    const atkLen = Math.max(4, Math.floor(length / 6.5));
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    for (let i = 0; i < length; i++) {
      if ((i & 15) === 0) {
        const u = i / length;
        const sweepHz = u < 0.25 ? 950 + u / 0.25 * 2450 : 3400 - (u - 0.25) / 0.75 * 1950;
        const w0 = sweepHz * twoPiOverSr;
        const alpha = Math.sin(w0) / (2 * 1.35);
        const a0Inv = 1 / (1 + alpha);
        b0 = alpha * a0Inv;
        b2 = -alpha * a0Inv;
        a1 = -2 * Math.cos(w0) * a0Inv;
        a2 = (1 - alpha) * a0Inv;
      }
      const env = (i < atkLen ? i / atkLen : 1) * envDec;
      envDec *= envMul;
      const x0 = rand() * 2 - 1;
      const y0 = b0 * x0 + b2 * bp1X2 - a1 * bp1Y1 - a2 * bp1Y2;
      bp1X2 = bp1X1;
      bp1X1 = x0;
      bp1Y2 = bp1Y1;
      bp1Y1 = y0;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      lpL = lpL * 0.88 + wL * 0.12;
      lpR = lpR * 0.88 + wR * 0.12;
      left[i] += (y0 * 0.85 + lpL * 0.45) * env;
      right[i] += (y0 * 0.85 + lpR * 0.45) * env;
    }
    for (let c = 0; c < 155; c++) {
      const u = Math.pow(rand(), 1.12);
      const startSample = Math.floor(u * (length - sampleRate * 0.05));
      const isGlassShardPing = c % 4 === 0;
      const crackDur = isGlassShardPing ? 0.016 + rand() * 0.024 : 4e-3 + rand() * 0.01;
      const crackSamples = Math.max(12, Math.floor(crackDur * sampleRate));
      const freq = isGlassShardPing ? 2400 + rand() * 4600 : 2500 + rand() * 4800;
      const pan = 0.14 + rand() * 0.72;
      const amp = (isGlassShardPing ? 0.34 + rand() * 0.3 : 0.24 + rand() * 0.3) * (1 - u * 0.38);
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const p1Init = rand() * Math.PI * 2;
      const p2Init = rand() * Math.PI * 2;
      let c1 = Math.cos(p1Init);
      let s1 = Math.sin(p1Init);
      let c2 = Math.cos(p2Init);
      let s2 = Math.sin(p2Init);
      const w1 = Math.min(sampleRate * 0.44, freq) * twoPiOverSr;
      const w2 = Math.min(sampleRate * 0.44, freq * (1.37 + rand() * 0.28)) * twoPiOverSr;
      const dc1 = Math.cos(w1);
      const ds1 = Math.sin(w1);
      const dc2 = Math.cos(w2);
      const ds2 = Math.sin(w2);
      let prev = 0;
      const decMul = Math.exp(-(isGlassShardPing ? 3.8 : 5.4) / crackSamples);
      let dec = 1;
      for (let s = 0; s < crackSamples; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const env = (s < 4 ? s * 0.25 : 1) * dec;
        dec *= decMul;
        const nc1 = c1 * dc1 - s1 * ds1;
        s1 = c1 * ds1 + s1 * dc1;
        c1 = nc1;
        const nc2 = c2 * dc2 - s2 * ds2;
        s2 = c2 * ds2 + s2 * dc2;
        c2 = nc2;
        const w = rand() * 2 - 1;
        const hp = w - prev * 0.78;
        prev = w;
        const glassTone = s1 * 0.65 + s2 * 0.35;
        const sampleVal = (isGlassShardPing ? glassTone * 0.72 + hp * 0.28 : glassTone * 0.45 + hp * 0.55) * env;
        left[idx] += sampleVal * lG;
        right[idx] += sampleVal * rG;
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.9 / peak * 1.15;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildIceSpikeBuffer(ctx, initialSeed, pitchScale) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durationSec = 0.42;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampBandNoise = (startSec, durSec, centerHz, q, amp, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count <= 0) return;
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.44) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.4, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const atkMax = Math.max(3, Math.floor(sampleRate * 12e-4));
      const decMul = Math.exp(-4.8 / count);
      let dec = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const atk = s < atkMax ? s / atkMax : 1;
        const out = y0 * atk * dec;
        dec *= decMul;
        left[idx] += out * lG;
        right[idx] += out * rG;
      }
    };
    const stampGlassShard = (startSec, baseFreq, amp, decayRate, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const ratios = [1, 1.49, 2.13, 2.87];
      const weights = [0.46, 0.34, 0.24, 0.16];
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const atkSamples = Math.max(2, Math.floor(sampleRate * 8e-4));
      for (let m = 0; m < ratios.length; m++) {
        const f = Math.min(sampleRate * 0.43, baseFreq * ratios[m]);
        const initP = rand() * Math.PI * 2;
        let c = Math.cos(initP);
        let sP = Math.sin(initP);
        const w = 2 * Math.PI * f / sampleRate;
        const dc = Math.cos(w);
        const ds = Math.sin(w);
        const decMul = Math.exp(-(decayRate * (1 + m * 0.32)) / sampleRate);
        let dec = 1;
        const modeAmp = weights[m];
        for (let s = 0; startSample + s < length; s++) {
          const atk = s < atkSamples ? s / atkSamples : 1;
          const env = atk * dec;
          dec *= decMul;
          if (env < 15e-4 && s >= atkSamples) break;
          const nc = c * dc - sP * ds;
          sP = c * ds + sP * dc;
          c = nc;
          const v = sP * env * modeAmp;
          const idx = startSample + s;
          left[idx] += v * lG;
          right[idx] += v * rG;
        }
      }
    };
    stampBandNoise(0, 0.055, 240 * pitchScale, 0.9, 0.52, 0.5);
    stampBandNoise(2e-3, 0.042, 920 * pitchScale, 1.1, 0.58, 0.48);
    stampBandNoise(0, 0.032, 3100 * pitchScale, 1.4, 0.95, 0.42);
    stampBandNoise(6e-3, 0.036, 5600 * pitchScale, 1.5, 0.92, 0.58);
    stampBandNoise(0.015, 0.04, 8200 * pitchScale, 1.6, 0.72, 0.47);
    stampGlassShard(0, 1980 * pitchScale, 0.85, 16, 0.45);
    stampGlassShard(9e-3, 2740 * pitchScale, 0.78, 19, 0.56);
    stampGlassShard(0.022, 3380 * pitchScale, 0.62, 22, 0.38);
    stampGlassShard(0.041, 2420 * pitchScale, 0.46, 20, 0.64);
    stampGlassShard(0.068, 3850 * pitchScale, 0.34, 24, 0.32);
    for (let k = 0; k < 20; k++) {
      const startSec = 0.014 + Math.pow(rand(), 1.35) * 0.28;
      stampBandNoise(
        startSec,
        9e-3 + rand() * 0.015,
        (3600 + rand() * 5400) * pitchScale,
        1.7,
        0.26 + rand() * 0.24,
        0.16 + rand() * 0.68
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.92 / peak * 1.12;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  startWaterRingGraph(key, durationSec, options) {
    if (this.disposed) return;
    this.stopWaterRingRedirect(key, 0.025);
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.ensureWaterBuffers(ctx, true, "flow");
    if (!this.waterfallBodyBuffer || !this.waterBubblesBuffer) return;
    if (ctx.state === "suspended" && !this.isPaused) {
      void ctx.resume().catch(() => {
      });
    }
    const now = ctx.currentTime;
    const dur = Math.max(0.7, durationSec);
    const isPunchLeadIn = options.mode === "punch";
    const isOctopusBed = options.mode === "octopus";
    const isFreezeLeadIn = options.mode === "freeze";
    const ac = this.computeSpatialAcoustics(options.spatial, 1);
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(1e-4, now);
    if (isPunchLeadIn) {
      voiceGain.gain.linearRampToValueAtTime(0.7, now + 0.22);
      voiceGain.gain.linearRampToValueAtTime(0.8, now + 0.86);
      voiceGain.gain.linearRampToValueAtTime(0.86, now + 0.96);
      voiceGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    } else if (isFreezeLeadIn) {
      voiceGain.gain.linearRampToValueAtTime(0.72, now + 0.2);
      voiceGain.gain.linearRampToValueAtTime(0.82, now + 0.78);
      voiceGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    } else if (isOctopusBed) {
      voiceGain.gain.linearRampToValueAtTime(0.74, now + 0.24);
      voiceGain.gain.linearRampToValueAtTime(0.82, now + 0.96);
      voiceGain.gain.linearRampToValueAtTime(0.46, now + 1.18);
      voiceGain.gain.setValueAtTime(0.44, now + Math.max(1.25, dur - 0.52));
      voiceGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    } else {
      voiceGain.gain.linearRampToValueAtTime(0.78, now + 0.22);
      voiceGain.gain.setValueAtTime(0.74, now + Math.max(0.32, dur - 0.65));
      voiceGain.gain.linearRampToValueAtTime(0.84, now + Math.max(0.38, dur - 0.48));
      voiceGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    }
    const spatialChain = this.buildSpatialChain(ctx, this.masterGain, ac, now, 16500, 0, true);
    voiceGain.connect(spatialChain.input);
    const panner = spatialChain.panner;
    const bodySrc = ctx.createBufferSource();
    bodySrc.buffer = this.waterfallBodyBuffer;
    bodySrc.loop = true;
    bodySrc.loopStart = 0;
    bodySrc.loopEnd = this.waterfallBodyBuffer.duration;
    const deepFilter = ctx.createBiquadFilter();
    deepFilter.type = "lowpass";
    deepFilter.frequency.setValueAtTime(280, now);
    deepFilter.Q.setValueAtTime(0.85, now);
    const deepGain = ctx.createGain();
    deepGain.gain.setValueAtTime(0.42, now);
    bodySrc.connect(deepFilter);
    deepFilter.connect(deepGain);
    deepGain.connect(voiceGain);
    const flowFilter = ctx.createBiquadFilter();
    flowFilter.type = "bandpass";
    flowFilter.frequency.setValueAtTime(340, now);
    flowFilter.frequency.exponentialRampToValueAtTime(840, now + 0.34);
    if (isPunchLeadIn) {
      flowFilter.frequency.setValueAtTime(840, now + 0.78);
      flowFilter.frequency.exponentialRampToValueAtTime(1650, now + 1.04);
    } else if (isFreezeLeadIn) {
      flowFilter.frequency.setValueAtTime(840, now + 0.68);
      flowFilter.frequency.exponentialRampToValueAtTime(2200, now + 0.96);
    }
    flowFilter.Q.setValueAtTime(1.15, now);
    const flowGain = ctx.createGain();
    flowGain.gain.setValueAtTime(0.34, now);
    const mistBand = ctx.createBiquadFilter();
    mistBand.type = "bandpass";
    mistBand.frequency.setValueAtTime(3100, now);
    mistBand.Q.setValueAtTime(0.75, now);
    const mistCap = ctx.createBiquadFilter();
    mistCap.type = "lowpass";
    mistCap.frequency.setValueAtTime(5400, now);
    const mistGain = ctx.createGain();
    mistGain.gain.setValueAtTime(0.13, now);
    const bubbleSrc = ctx.createBufferSource();
    bubbleSrc.buffer = this.waterBubblesBuffer;
    bubbleSrc.loop = true;
    bubbleSrc.loopStart = 0;
    bubbleSrc.loopEnd = this.waterBubblesBuffer.duration;
    bubbleSrc.playbackRate.setValueAtTime(1, now);
    if (isPunchLeadIn) {
      bubbleSrc.playbackRate.setValueAtTime(1, now + 0.78);
      bubbleSrc.playbackRate.linearRampToValueAtTime(1.16, now + 1.06);
    } else if (isFreezeLeadIn) {
      bubbleSrc.playbackRate.setValueAtTime(1, now + 0.68);
      bubbleSrc.playbackRate.linearRampToValueAtTime(1.24, now + 0.96);
    }
    const bubbleHp = ctx.createBiquadFilter();
    bubbleHp.type = "highpass";
    bubbleHp.frequency.setValueAtTime(320, now);
    const bubblePresence = ctx.createBiquadFilter();
    bubblePresence.type = "peaking";
    bubblePresence.frequency.setValueAtTime(1450, now);
    bubblePresence.Q.setValueAtTime(0.8, now);
    bubblePresence.gain.setValueAtTime(4.5, now);
    const bubbleLp = ctx.createBiquadFilter();
    bubbleLp.type = "lowpass";
    bubbleLp.frequency.setValueAtTime(5500, now);
    const bubbleGain = ctx.createGain();
    bubbleGain.gain.setValueAtTime(0.88, now);
    bubbleSrc.connect(bubbleHp);
    bubbleHp.connect(bubblePresence);
    bubblePresence.connect(bubbleLp);
    bubbleLp.connect(bubbleGain);
    bubbleGain.connect(voiceGain);
    bodySrc.connect(flowFilter);
    flowFilter.connect(flowGain);
    flowGain.connect(voiceGain);
    bodySrc.connect(mistBand);
    mistBand.connect(mistCap);
    mistCap.connect(mistGain);
    mistGain.connect(voiceGain);
    const beatHz = 2.65;
    const beatLfo = ctx.createOscillator();
    beatLfo.type = "sine";
    beatLfo.frequency.setValueAtTime(beatHz, now);
    const flowFreqDepth = ctx.createGain();
    flowFreqDepth.gain.setValueAtTime(290, now);
    beatLfo.connect(flowFreqDepth);
    flowFreqDepth.connect(flowFilter.frequency);
    const flowAmpDepth = ctx.createGain();
    flowAmpDepth.gain.setValueAtTime(0.18, now);
    beatLfo.connect(flowAmpDepth);
    flowAmpDepth.connect(flowGain.gain);
    const mistAmpDepth = ctx.createGain();
    mistAmpDepth.gain.setValueAtTime(0.07, now);
    beatLfo.connect(mistAmpDepth);
    mistAmpDepth.connect(mistGain.gain);
    const bubbleAmpDepth = ctx.createGain();
    bubbleAmpDepth.gain.setValueAtTime(0.28, now);
    beatLfo.connect(bubbleAmpDepth);
    bubbleAmpDepth.connect(bubbleGain.gain);
    const orbitLfo = ctx.createOscillator();
    orbitLfo.type = "sine";
    orbitLfo.frequency.setValueAtTime(beatHz * 0.5, now);
    const deepAmpDepth = ctx.createGain();
    deepAmpDepth.gain.setValueAtTime(0.11, now);
    orbitLfo.connect(deepAmpDepth);
    deepAmpDepth.connect(deepGain.gain);
    const nodes = [
      ...spatialChain.nodes,
      voiceGain,
      deepFilter,
      deepGain,
      flowFilter,
      flowGain,
      mistBand,
      mistCap,
      mistGain,
      bubbleHp,
      bubblePresence,
      bubbleLp,
      bubbleGain,
      flowFreqDepth,
      flowAmpDepth,
      mistAmpDepth,
      bubbleAmpDepth,
      deepAmpDepth
    ];
    let panDepth;
    if (panner) {
      panDepth = ctx.createGain();
      panDepth.gain.setValueAtTime(0.24, now);
      if (isPunchLeadIn || isFreezeLeadIn) {
        const centerStart = isFreezeLeadIn ? 0.68 : 0.78;
        panDepth.gain.setValueAtTime(0.24, now + centerStart);
        panDepth.gain.linearRampToValueAtTime(0.03, now + centerStart + 0.2);
      }
      orbitLfo.connect(panDepth);
      panDepth.connect(panner.pan);
      nodes.push(panDepth);
    }
    const bodyOffset = Math.random() * 1.8;
    const bubbleOffset = Math.random() * 2;
    bodySrc.start(now, bodyOffset);
    bubbleSrc.start(now, bubbleOffset);
    beatLfo.start(now);
    orbitLfo.start(now);
    bodySrc.stop(now + dur + 0.04);
    bubbleSrc.stop(now + dur + 0.04);
    beatLfo.stop(now + dur + 0.04);
    orbitLfo.stop(now + dur + 0.04);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain: voiceGain,
      spatialGain: spatialChain.spatialGain,
      airLp: spatialChain.airLp,
      panner: spatialChain.panner,
      flowFilter,
      pannerGain: panDepth,
      splashTriggered: false,
      lfoDepths: [flowFreqDepth, flowAmpDepth, mistAmpDepth, bubbleAmpDepth, deepAmpDepth],
      sources: [bodySrc, bubbleSrc, beatLfo, orbitLfo],
      nodes,
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      this.cleanupWaterVoice(key, voice);
    }, (dur + 0.12) * 1e3);
    this.activeWaterVoices.set(key, voice);
  }
  updateWaterVoiceSpatial(key, spatial) {
    if (this.disposed || this.isPaused || !spatial) return;
    const voice = this.activeWaterVoices.get(key);
    const ctx = this.ctx;
    if (!voice || voice.stopped || !ctx) return;
    const nowMs = performance.now();
    if (nowMs - (voice.lastSpatialMs ?? 0) < 54) return;
    voice.lastSpatialMs = nowMs;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const now = ctx.currentTime;
    voice.spatialGain?.gain.setTargetAtTime(ac.gain, now, 0.045);
    voice.airLp?.frequency.setTargetAtTime(ac.airLpHz, now, 0.05);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.05);
    }
  }
  playWaterRingRedirect(key, durationSec = 4, spatial) {
    this.startWaterRingGraph(key, durationSec, { mode: "redirect", spatial });
  }
  playWaterPunch(key, spatial) {
    this.startWaterRingGraph(key, 1.32, { mode: "punch", spatial });
  }
  playWaterOctopus(key, spatial) {
    this.startWaterRingGraph(key, 2.75, { mode: "octopus", spatial });
  }
  playGroundSplashInternal(key, intensity, variantOffset, panOffset, isHeavyThrow, handOffVoice, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    if (ac.gain <= 0.04) return;
    const nowMs = performance.now();
    if (!isHeavyThrow) {
      if (nowMs - this.lastWhipSplashMs < 50) return;
      this.lastWhipSplashMs = nowMs;
    }
    this.ensureWaterBuffers(ctx, true, "splash");
    if (isHeavyThrow) this.ensureWaterBuffers(ctx, true, "bubbles");
    if (this.groundSplashBuffers.length === 0) return;
    if (!this.canPlayOneShot(isHeavyThrow ? 2 : 1)) return;
    const now = ctx.currentTime;
    const amp = Math.max(0.45, Math.min(1.2, intensity));
    if (handOffVoice) {
      const voice = this.activeWaterVoices.get(key);
      if (voice && !voice.stopped) {
        voice.splashTriggered = true;
        try {
          const curG = Math.max(1e-4, voice.masterGain.gain.value);
          voice.masterGain.gain.cancelScheduledValues(now);
          voice.masterGain.gain.setValueAtTime(curG, now);
          voice.masterGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.13);
        } catch {
        }
      }
    }
    const bufCount = this.groundSplashBuffers.length;
    const bufIdx = (this.splashVariantIndex + variantOffset) % bufCount;
    const buf = this.groundSplashBuffers[bufIdx];
    this.splashVariantIndex = (this.splashVariantIndex + 1) % bufCount;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (isHeavyThrow ? 0.94 + Math.random() * 0.1 : 0.97 + Math.random() * 0.12) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const warmth = ctx.createBiquadFilter();
    warmth.type = "lowshelf";
    warmth.frequency.setValueAtTime(240, now);
    warmth.gain.setValueAtTime(isHeavyThrow ? 3 : 2, now);
    const splashGain = ctx.createGain();
    splashGain.gain.setValueAtTime((isHeavyThrow ? 1.02 : 0.78) * amp, now);
    const spatialChain = this.buildSpatialChain(
      ctx,
      master,
      ac,
      now,
      isHeavyThrow ? 7e3 : 6600,
      panOffset * 0.65
    );
    src.connect(warmth);
    warmth.connect(splashGain);
    splashGain.connect(spatialChain.input);
    src.start(now);
    this.trackOneShot(src, [warmth, splashGain, ...spatialChain.nodes], (buf.duration / rate + 0.12) * 1e3);
    if (isHeavyThrow && this.waterBubblesBuffer && this.activeOneShots < 7) {
      const spraySrc = ctx.createBufferSource();
      spraySrc.buffer = this.waterBubblesBuffer;
      spraySrc.playbackRate.setValueAtTime(1.06 * ac.dopplerRate, now);
      const sprayHp = ctx.createBiquadFilter();
      sprayHp.type = "highpass";
      sprayHp.frequency.setValueAtTime(380, now);
      const sprayLp = ctx.createBiquadFilter();
      sprayLp.type = "lowpass";
      sprayLp.frequency.setValueAtTime(Math.min(5200, ac.airLpHz), now);
      const sprayGain = ctx.createGain();
      sprayGain.gain.setValueAtTime(1e-4, now);
      sprayGain.gain.linearRampToValueAtTime(0.68 * amp * ac.gain, now + 0.055);
      sprayGain.gain.exponentialRampToValueAtTime(0.18 * amp * ac.gain, now + 0.42);
      sprayGain.gain.exponentialRampToValueAtTime(1e-4, now + 1.05);
      spraySrc.connect(sprayHp);
      sprayHp.connect(sprayLp);
      sprayLp.connect(sprayGain);
      if (spatialChain.panner) {
        sprayGain.connect(spatialChain.panner);
      } else {
        sprayGain.connect(master);
      }
      spraySrc.start(now, Math.random() * 1.4, 1.08);
      this.trackOneShot(spraySrc, [sprayHp, sprayLp, sprayGain], 1200);
    }
  }
  triggerWaterPunchSolidSplash(key, intensity = 1, spatial) {
    this.playGroundSplashInternal(key, intensity, 0, 0, true, true, spatial);
  }
  triggerWaterOctopusWhipSplash(key, whipIdx, intensity = 0.86, spatial) {
    const pan = whipIdx % 2 === 0 ? 0.28 : -0.28;
    this.playGroundSplashInternal(key, intensity, whipIdx, pan, false, false, spatial);
  }
  playWaterFreeze(key, spatial) {
    this.startWaterRingGraph(key, 1.12, { mode: "freeze", spatial });
  }
  triggerFreezeRaySurge(key, intensity = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    if (ac.gain <= 0.04) return;
    this.ensureIceBuffers(ctx, true, "surge");
    if (!this.freezeSurgeBuffer) return;
    if (!this.canPlayOneShot(2)) return;
    const now = ctx.currentTime;
    const amp = Math.max(0.5, Math.min(1.18, intensity));
    const voice = this.activeWaterVoices.get(key);
    if (voice && !voice.stopped) {
      voice.splashTriggered = true;
      try {
        const curG = Math.max(1e-4, voice.masterGain.gain.value);
        voice.masterGain.gain.cancelScheduledValues(now);
        voice.masterGain.gain.setValueAtTime(curG, now);
        voice.masterGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.14);
      } catch {
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = this.freezeSurgeBuffer;
    const rate = (0.98 + Math.random() * 0.06) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const surgeGain = ctx.createGain();
    surgeGain.gain.setValueAtTime(0.92 * amp, now);
    const spatialChain = this.buildSpatialChain(ctx, master, ac, now, 11500);
    src.connect(surgeGain);
    surgeGain.connect(spatialChain.input);
    src.start(now);
    this.trackOneShot(src, [surgeGain, ...spatialChain.nodes], (this.freezeSurgeBuffer.duration / rate + 0.12) * 1e3);
  }
  triggerFreezeSpikeErupt(key, spikeIdx, intensity = 0.9, spatial) {
    void key;
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    if (ac.gain <= 0.04) return;
    const nowMs = performance.now();
    if (spikeIdx > 0 && nowMs - this.lastFreezeSpikeMs < 42) return;
    this.ensureIceBuffers(ctx, true, "spike");
    if (this.iceSpikeBuffers.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastFreezeSpikeMs = nowMs;
    const now = ctx.currentTime;
    const amp = Math.max(0.5, Math.min(1.15, intensity));
    const bufIdx = (this.iceSpikeVariantIndex + spikeIdx) % this.iceSpikeBuffers.length;
    const buf = this.iceSpikeBuffers[bufIdx];
    this.iceSpikeVariantIndex = (this.iceSpikeVariantIndex + 1) % this.iceSpikeBuffers.length;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (0.95 + spikeIdx / 7 * 0.14 + (Math.random() - 0.5) * 0.04) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const spikeGain = ctx.createGain();
    spikeGain.gain.setValueAtTime(0.84 * amp, now);
    const panOffset = spikeIdx % 2 === 0 ? 0.16 : -0.16;
    const spatialChain = this.buildSpatialChain(ctx, master, ac, now, 12500, panOffset);
    src.connect(spikeGain);
    spikeGain.connect(spatialChain.input);
    src.start(now);
    this.trackOneShot(src, [spikeGain, ...spatialChain.nodes], (buf.duration / rate + 0.1) * 1e3);
  }
  playWaterBreakCut(spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || !this.waterfallBodyBuffer || !this.waterBubblesBuffer) return;
    const now = ctx.currentTime;
    const cutDur = 0.11;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const cutGain = ctx.createGain();
    cutGain.gain.setValueAtTime(1e-4, now);
    cutGain.gain.linearRampToValueAtTime(0.56, now + 8e-3);
    cutGain.gain.exponentialRampToValueAtTime(1e-4, now + cutDur);
    const spatialChain = this.buildSpatialChain(ctx, master, ac, now, 12e3);
    cutGain.connect(spatialChain.input);
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.waterfallBodyBuffer;
    const snapBand = ctx.createBiquadFilter();
    snapBand.type = "bandpass";
    snapBand.frequency.setValueAtTime(1500, now);
    snapBand.frequency.exponentialRampToValueAtTime(380, now + cutDur);
    snapBand.Q.setValueAtTime(1.1, now);
    noiseSrc.connect(snapBand);
    snapBand.connect(cutGain);
    const dropSrc = ctx.createBufferSource();
    dropSrc.buffer = this.waterBubblesBuffer;
    dropSrc.playbackRate.setValueAtTime(1.15 * ac.dopplerRate, now);
    const dropHp = ctx.createBiquadFilter();
    dropHp.type = "highpass";
    dropHp.frequency.setValueAtTime(520, now);
    const dropGain = ctx.createGain();
    dropGain.gain.setValueAtTime(0.85, now);
    dropSrc.connect(dropHp);
    dropHp.connect(dropGain);
    dropGain.connect(cutGain);
    noiseSrc.start(now, Math.random() * 2, cutDur + 0.02);
    dropSrc.start(now, Math.random() * 2, cutDur + 0.02);
    const nodes = [cutGain, snapBand, dropHp, dropGain, ...spatialChain.nodes];
    window.setTimeout(() => {
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 180);
  }
  cutWaterRingRedirect(key, spawnBreakTransient = true, spatial) {
    const hadActive = this.activeWaterVoices.has(key);
    this.stopWaterRingRedirect(key, 0.018);
    if (hadActive && spawnBreakTransient) {
      this.playWaterBreakCut(spatial);
    }
  }
  stopWaterRingRedirect(key, fadeSec = 0.04) {
    const voice = this.activeWaterVoices.get(key);
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    this.activeWaterVoices.delete(key);
    if (voice.timerId !== null) {
      window.clearTimeout(voice.timerId);
      voice.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const fade = Math.max(0.015, fadeSec);
    try {
      const curG = Math.max(1e-4, voice.masterGain.gain.value);
      voice.masterGain.gain.cancelScheduledValues(now);
      voice.masterGain.gain.setValueAtTime(curG, now);
      voice.masterGain.gain.linearRampToValueAtTime(1e-4, now + fade);
      if (voice.lfoDepths) {
        for (const d of voice.lfoDepths) {
          const curD = d.gain.value;
          d.gain.cancelScheduledValues(now);
          d.gain.setValueAtTime(curD, now);
          d.gain.linearRampToValueAtTime(0, now + Math.min(0.02, fade));
        }
      }
      for (const src of voice.sources) {
        try {
          src.stop(now + fade + 0.015);
        } catch {
        }
      }
    } catch {
    }
    window.setTimeout(() => {
      for (const node of voice.nodes) {
        try {
          node.disconnect();
        } catch {
        }
      }
    }, (fade + 0.08) * 1e3);
  }
  cleanupWaterVoice(key, voice) {
    if (this.activeWaterVoices.get(key) === voice) {
      this.activeWaterVoices.delete(key);
    }
    if (voice.stopped) return;
    voice.stopped = true;
    for (const node of voice.nodes) {
      try {
        node.disconnect();
      } catch {
      }
    }
  }
  /**
   * Builds a seamless 3.5-second crystalline glass/frosted-ice glide loop for continuous Ice Ride:
   * - Brittle frosted-glass edge scrape/slide whisper (2.1 - 7.8 kHz band-shaped pink noise)
   * - Delicate continuous crystalline shimmer partials & tiny ice-grain creaks
   */
  buildIceGlideLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.15;
    const length = Math.floor(sampleRate * dur);
    const fadeSamples = Math.floor(sampleRate * 0.14);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let seed = (ch === 0 ? 968159521 : 2082573659) >>> 0;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      const raw = new Float32Array(length + fadeSamples);
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let hpPrev = 0;
      let bp1x1 = 0;
      let bp1x2 = 0;
      let bp1y1 = 0;
      let bp1y2 = 0;
      const w0 = 3350 * twoPiOverSr;
      const alpha = Math.sin(w0) / (2 * 1.15);
      const a0Inv = 1 / (1 + alpha);
      const cb0 = alpha * a0Inv;
      const cb2 = -alpha * a0Inv;
      const ca1 = -2 * Math.cos(w0) * a0Inv;
      const ca2 = (1 - alpha) * a0Inv;
      for (let i = 0; i < raw.length; i++) {
        const w = rand() * 2 - 1;
        p0 = 0.996 * p0 + w * 0.08;
        p1 = 0.968 * p1 + w * 0.16;
        p2 = 0.85 * p2 + w * 0.3;
        const pink = (p0 + p1 + p2 + w * 0.18) * 0.24;
        const hp = pink - hpPrev * 0.72;
        hpPrev = pink;
        const scrape = cb0 * w + cb2 * bp1x2 - ca1 * bp1y1 - ca2 * bp1y2;
        bp1x2 = bp1x1;
        bp1x1 = w;
        bp1y2 = bp1y1;
        bp1y1 = scrape;
        raw[i] = hp * 0.55 + scrape * 0.65;
      }
      for (let c = 0; c < 52; c++) {
        const start = Math.floor(rand() * length);
        const ping = c % 3 === 0;
        const grainSamples = Math.max(10, Math.floor((ping ? 0.02 + rand() * 0.022 : 5e-3 + rand() * 8e-3) * sampleRate));
        const f1 = Math.min(sampleRate * 0.43, ping ? 2400 + rand() * 4400 : 3e3 + rand() * 4600);
        const f2 = Math.min(sampleRate * 0.43, f1 * (1.46 + rand() * 0.34));
        const pAi = rand() * Math.PI * 2;
        const pBi = rand() * Math.PI * 2;
        let cA = Math.cos(pAi);
        let sA = Math.sin(pAi);
        let cB = Math.cos(pBi);
        let sB = Math.sin(pBi);
        const wA = f1 * twoPiOverSr;
        const wB = f2 * twoPiOverSr;
        const dcA = Math.cos(wA);
        const dsA = Math.sin(wA);
        const dcB = Math.cos(wB);
        const dsB = Math.sin(wB);
        const decMul = Math.exp(-(ping ? 4.4 : 6) / grainSamples);
        let dec = 1;
        const amp = ping ? 0.12 + rand() * 0.13 : 0.11 + rand() * 0.12;
        for (let s = 0; s < grainSamples; s++) {
          const idx = (start + s) % raw.length;
          const env = (s < 4 ? s * 0.25 : 1) * dec;
          dec *= decMul;
          const ncA = cA * dcA - sA * dsA;
          sA = cA * dsA + sA * dcA;
          cA = ncA;
          const ncB = cB * dcB - sB * dsB;
          sB = cB * dsB + sB * dcB;
          cB = ncB;
          raw[idx] += (sA * 0.62 + sB * 0.38) * env * amp;
        }
      }
      const halfPiDivFade = Math.PI * 0.5 / fadeSamples;
      for (let i = 0; i < length; i++) {
        if (i < fadeSamples) {
          const ang = i * halfPiDivFade;
          data[i] = raw[i] * Math.sin(ang) + raw[length + i] * Math.cos(ang);
        } else {
          data[i] = raw[i];
        }
      }
    }
    let peak = 1e-3;
    for (let ch = 0; ch < 2; ch++) {
      const d = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const a = Math.abs(d[i]);
        if (a > peak) peak = a;
      }
    }
    const norm = 0.85 / peak * 1.1;
    for (let ch = 0; ch < 2; ch++) {
      const d = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) d[i] = fastTanh(d[i] * norm);
    }
    return buffer;
  }
  buildIceCrystalSparkleBuffer(ctx, initialSeed, pitchScale) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.26;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampShard = (startSec, baseHz, amp, decRate, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const ratios = [1, 1.52, 2.24, 3.04];
      const weights = [0.46, 0.34, 0.22, 0.14];
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const atkSamples = Math.max(2, Math.floor(sampleRate * 7e-4));
      for (let m = 0; m < ratios.length; m++) {
        const f = Math.min(sampleRate * 0.43, baseHz * ratios[m]);
        const initP = rand() * Math.PI * 2;
        let c = Math.cos(initP);
        let sP = Math.sin(initP);
        const w = 2 * Math.PI * f / sampleRate;
        const dc = Math.cos(w);
        const ds = Math.sin(w);
        const decMul = Math.exp(-(decRate * (1 + m * 0.3)) / sampleRate);
        let dec = 1;
        const wM = weights[m];
        for (let s = 0; startSample + s < length; s++) {
          const atk = s < atkSamples ? s / atkSamples : 1;
          const env = atk * dec;
          dec *= decMul;
          if (env < 2e-3 && s >= atkSamples) break;
          const nc = c * dc - sP * ds;
          sP = c * ds + sP * dc;
          c = nc;
          const v = sP * env * wM;
          left[startSample + s] += v * lG;
          right[startSample + s] += v * rG;
        }
      }
    };
    stampShard(0, 2350 * pitchScale, 0.85, 22, 0.44);
    stampShard(8e-3, 3280 * pitchScale, 0.72, 26, 0.58);
    stampShard(0.021, 4120 * pitchScale, 0.54, 28, 0.36);
    let prev = 0;
    const hissCount = Math.floor(sampleRate * 0.06);
    const hDecMul = Math.exp(-6.5 / hissCount);
    let hDec = 1;
    for (let s = 0; s < hissCount; s++) {
      const w = rand() * 2 - 1;
      const hp = w - prev * 0.82;
      prev = w;
      const out = hp * (s < 4 ? s * 0.25 : 1) * hDec * 0.48;
      hDec *= hDecMul;
      left[s] += out * 0.72;
      right[s] += out * 0.72;
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.88 / peak;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildSeamlessNoiseLoopBuffer(ctx, durSec, pinkWeight, brownWeight) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.16);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let seed = (ch === 0 ? 49734321 : 1568983523) >>> 0;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      const raw = new Float32Array(length + fadeSamples);
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let brown = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = rand() * 2 - 1;
        p0 = 0.996 * p0 + w * 0.08;
        p1 = 0.968 * p1 + w * 0.16;
        p2 = 0.85 * p2 + w * 0.3;
        const pink = (p0 + p1 + p2 + w * 0.18) * 0.24;
        brown = (brown + 0.028 * w) / 1.028;
        raw[i] = pink * pinkWeight + brown * brownWeight;
      }
      const halfPiDivFade = Math.PI * 0.5 / fadeSamples;
      for (let i = 0; i < length; i++) {
        if (i < fadeSamples) {
          const ang = i * halfPiDivFade;
          data[i] = raw[i] * Math.sin(ang) + raw[length + i] * Math.cos(ang);
        } else {
          data[i] = raw[i];
        }
      }
    }
    return buffer;
  }
  buildDistantRainBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.5;
    const length = Math.floor(sampleRate * dur);
    const fadeSamples = Math.floor(sampleRate * 0.12);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let seed = (ch === 0 ? 1652671571 : 2477249025) >>> 0;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      const raw = new Float32Array(length + fadeSamples);
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let lp = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = rand() * 2 - 1;
        p0 = 0.996 * p0 + w * 0.08;
        p1 = 0.968 * p1 + w * 0.16;
        p2 = 0.85 * p2 + w * 0.3;
        const pink = (p0 + p1 + p2 + w * 0.18) * 0.24;
        lp = lp * 0.65 + pink * 0.35;
        raw[i] = lp * 0.82;
      }
      for (let d = 0; d < 110; d++) {
        const start = Math.floor(rand() * length);
        const dropLen = Math.max(16, Math.floor((8e-3 + rand() * 0.014) * sampleRate));
        const freq = 520 + rand() * 1400;
        const amp = 0.04 + rand() * 0.05;
        let phase = rand() * Math.PI * 2;
        const dPBase = 2 * Math.PI * freq / sampleRate;
        const decMul = Math.exp(-4.5 / dropLen);
        let dec = 1;
        for (let s = 0; s < dropLen; s++) {
          const idx = (start + s) % raw.length;
          const u = s / dropLen;
          const env = (s < 6 ? s / 6 : 1) * dec;
          dec *= decMul;
          phase += dPBase * (1 + u * 0.18);
          raw[idx] += Math.sin(phase) * env * amp;
        }
      }
      const halfPiDivFade = Math.PI * 0.5 / fadeSamples;
      for (let i = 0; i < length; i++) {
        if (i < fadeSamples) {
          const ang = i * halfPiDivFade;
          data[i] = raw[i] * Math.sin(ang) + raw[length + i] * Math.cos(ang);
        } else {
          data[i] = raw[i];
        }
      }
    }
    return buffer;
  }
  buildDistantCricketsBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 2.4;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 1900329107 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const cricketCount = 4;
    for (let cr = 0; cr < cricketCount; cr++) {
      const carrierHz = 3950 + rand() * 620;
      const wP = 2 * Math.PI * carrierHz / sampleRate;
      const dc = Math.cos(wP);
      const ds = Math.sin(wP);
      const pan = 0.08 + rand() * 0.84;
      const lG = (0.28 + rand() * 0.18) * Math.cos(pan * Math.PI * 0.5);
      const rG = (0.28 + rand() * 0.18) * Math.sin(pan * Math.PI * 0.5);
      let cursor = rand() * 0.6;
      while (cursor < dur - 0.45) {
        const pulses = 3 + Math.floor(rand() * 2);
        for (let p = 0; p < pulses; p++) {
          const pStart = Math.floor((cursor + p * 0.044) * sampleRate);
          const pSamples = Math.floor(0.026 * sampleRate);
          let c = 1;
          let sP = 0;
          const dWin = Math.PI / pSamples;
          for (let s = 0; s < pSamples; s++) {
            const idx = (pStart + s) % length;
            const win = Math.sin(s * dWin);
            const nc = c * dc - sP * ds;
            sP = c * ds + sP * dc;
            c = nc;
            const v = sP * win * win;
            left[idx] += v * lG;
            right[idx] += v * rG;
          }
        }
        cursor += 0.55 + rand() * 0.65;
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.72 / peak;
    for (let i = 0; i < length; i++) {
      left[i] *= norm;
      right[i] *= norm;
    }
    return buffer;
  }
  /**
   * Builds one realistic faraway songbird vocal phrase using gentle syringeal portamento whistles & soft trills.
   */
  buildBirdSongBuffer(ctx, initialSeed, phraseStyle) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.45;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const addSyllable = (startSec, lenSec, fStart, fEnd, vibratoHz, vibratoDepth, amp) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(lenSec * sampleRate);
      let phase = 0;
      let lp = 0;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const u = s / count;
        const env = Math.pow(Math.sin(Math.min(1, u * 4.5) * Math.PI * 0.5), 1.3) * Math.exp(-Math.max(0, u - 0.55) * 4.2);
        const fCurve = fStart + (fEnd - fStart) * Math.pow(u, 0.78);
        const f = fCurve + Math.sin(u * lenSec * Math.PI * 2 * vibratoHz) * vibratoDepth;
        phase += 2 * Math.PI * f / sampleRate;
        const breath = (rand() * 2 - 1) * 0.035;
        lp = lp * 0.8 + breath * 0.2;
        const v = (Math.sin(phase) * 0.86 + Math.sin(phase * 2) * 0.14 + lp) * env * amp;
        data[idx] += v;
      }
    };
    if (phraseStyle === 0) {
      addSyllable(0.06, 0.16, 2150, 2950, 12, 45, 0.65);
      addSyllable(0.28, 0.14, 2850, 2350, 10, 35, 0.58);
      addSyllable(0.49, 0.24, 2400, 3450, 16, 80, 0.72);
    } else if (phraseStyle === 1) {
      addSyllable(0.08, 0.11, 3400, 2650, 8, 25, 0.62);
      addSyllable(0.27, 0.13, 3550, 2780, 9, 30, 0.66);
      addSyllable(0.68, 0.1, 3150, 2500, 6, 20, 0.48);
    } else if (phraseStyle === 2) {
      addSyllable(0.05, 0.28, 1950, 2900, 28, 180, 0.65);
      addSyllable(0.42, 0.19, 2750, 3300, 18, 95, 0.56);
    } else {
      addSyllable(0.1, 0.26, 1780, 2120, 6, 22, 0.68);
      addSyllable(0.46, 0.21, 2260, 1880, 5, 18, 0.58);
      addSyllable(0.79, 0.18, 1980, 2420, 7, 25, 0.52);
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(data[i]));
    const norm = 0.78 / peak;
    for (let i = 0; i < length; i++) data[i] *= norm;
    return buffer;
  }
  buildDoveCooBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.85;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const addCoo = (startSec, lenSec, fLow, fPeak, amp) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(lenSec * sampleRate);
      let phase = 0;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const u = s / count;
        const env = Math.sin(u * Math.PI) * Math.pow(Math.sin(u * Math.PI), 0.35);
        const f = fLow + (fPeak - fLow) * Math.sin(u * Math.PI);
        phase += 2 * Math.PI * f / sampleRate;
        data[idx] += Math.sin(phase) * env * amp;
      }
    };
    addCoo(0.05, 0.26, 465, 535, 0.58);
    addCoo(0.32, 0.42, 540, 585, 0.76);
    addCoo(0.88, 0.28, 495, 520, 0.56);
    addCoo(1.28, 0.32, 480, 505, 0.52);
    return buffer;
  }
  buildSeaBirdBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.35;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 1436653629 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const addCry = (startSec, lenSec, fHigh, fLow, amp) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(lenSec * sampleRate);
      let phase = 0;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const u = s / count;
        const env = Math.sin(u * Math.PI) * Math.exp(-u * 1.15);
        const f = fHigh - (fHigh - fLow) * Math.pow(u, 1.35);
        phase += 2 * Math.PI * f / sampleRate;
        const rasp = (rand() * 2 - 1) * 0.08;
        const v = (Math.sin(phase) * 0.74 + Math.sin(phase * 2.02) * 0.24 + rasp) * env * amp;
        data[idx] += v;
      }
    };
    addCry(0.06, 0.34, 2150, 1520, 0.65);
    addCry(0.56, 0.28, 1980, 1460, 0.52);
    return buffer;
  }
  buildHawkCallBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.2;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let phase = 0;
    for (let s = 0; s < length; s++) {
      const u = s / length;
      const env = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * Math.exp(-u * 2.4);
      const f = 2680 - 980 * Math.pow(u, 0.85);
      phase += 2 * Math.PI * f / sampleRate;
      data[s] = (Math.sin(phase) * 0.72 + Math.sin(phase * 1.98) * 0.22) * env * 0.72;
    }
    return buffer;
  }
  buildOwlHootBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 2.1;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 2296459791 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const addHoot = (startSec, lenSec, freq, amp) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(lenSec * sampleRate);
      let phase = 0;
      let breathLp = 0;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const u = s / count;
        const env = Math.sin(u * Math.PI);
        const f = freq * (1 - 0.04 * u + 0.025 * Math.sin(u * Math.PI * 2));
        phase += 2 * Math.PI * f / sampleRate;
        breathLp = breathLp * 0.85 + (rand() * 2 - 1) * 0.15;
        data[idx] += (Math.sin(phase) * 0.85 + breathLp * 0.12) * env * amp;
      }
    };
    addHoot(0.08, 0.36, 370, 0.64);
    addHoot(0.68, 0.2, 390, 0.56);
    addHoot(0.95, 0.22, 385, 0.58);
    addHoot(1.26, 0.58, 362, 0.74);
    return buffer;
  }
  buildFrogCroakBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.85;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const addRibbit = (startSec, lenSec, amp) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(lenSec * sampleRate);
      let phase = 0;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const u = s / count;
        const env = Math.sin(u * Math.PI);
        const pulse = Math.max(0, Math.sin(u * lenSec * Math.PI * 2 * 44));
        const f = 510 + u * 160;
        phase += 2 * Math.PI * f / sampleRate;
        data[idx] += Math.sin(phase) * pulse * env * amp;
      }
    };
    addRibbit(0.05, 0.12, 0.62);
    addRibbit(0.24, 0.15, 0.72);
    return buffer;
  }
  /**
   * Builds a realistic distant rolling thunder rumble (~3.6s stereo) heard far beyond the arena horizon.
   */
  buildDistantThunderBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 3.2;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const peaks = [0.16, 0.55, 1.18, 1.95];
    for (let ch = 0; ch < 2; ch++) {
      const out = ch === 0 ? left : right;
      let brown = 0;
      let lp = 0;
      let swellVal = 0;
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const w = rand() * 2 - 1;
        brown = (brown + 0.018 * w) / 1.018;
        lp = lp * 0.92 + brown * 0.08;
        if ((i & 7) === 0) {
          let s = 0;
          for (let p = 0; p < peaks.length; p++) {
            const dt = t - peaks[p];
            const wDecay = dt >= 0 ? Math.exp(-dt * (1.8 + p * 0.35)) : Math.exp(dt * 9);
            s += wDecay * (0.9 - p * 0.18);
          }
          swellVal = s * Math.exp(-t * 0.72) * 2.2;
        }
        out[i] = lp * swellVal;
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.82 / peak;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildOpenAirWindBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 2.8;
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.16);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let seed = (ch === 0 ? 434337691 : 1779033703) >>> 0;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      const raw = new Float32Array(length + fadeSamples);
      let p0 = 0;
      let p1 = 0;
      let p2 = 0;
      let lp = 0;
      let turbLp = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = rand() * 2 - 1;
        p0 = 0.996 * p0 + w * 0.08;
        p1 = 0.968 * p1 + w * 0.16;
        p2 = 0.85 * p2 + w * 0.3;
        const pink = (p0 + p1 + p2 + w * 0.18) * 0.24;
        const air = pink * 0.78 + w * 0.16;
        lp = lp * 0.42 + air * 0.58;
        turbLp = turbLp * 0.9985 + (rand() * 2 - 1) * 15e-4;
        const eddyMod = 0.88 + Math.max(-0.22, Math.min(0.22, turbLp * 14));
        raw[i] = lp * eddyMod;
      }
      const halfPiDivFade = Math.PI * 0.5 / fadeSamples;
      for (let i = 0; i < length; i++) {
        if (i < fadeSamples) {
          const ang = i * halfPiDivFade;
          data[i] = raw[i] * Math.sin(ang) + raw[length + i] * Math.cos(ang);
        } else {
          data[i] = raw[i];
        }
      }
    }
    return buffer;
  }
  buildFootstepBuffer(ctx, surface, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 24e3);
    const dur = surface === "water" ? 0.19 : 0.125;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    if (surface === "water") {
      let lp = 0;
      let lp2 = 0;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        lp = lp * 0.8 + w * 0.2;
        lp2 = lp2 * 0.88 + lp * 0.12;
        const heel = Math.exp(-t * 36) * Math.min(1, s / Math.max(3, sampleRate * 4e-3));
        const splashRoll = t > 0.015 ? Math.sin(Math.min(1, (t - 0.015) / 0.03) * Math.PI * 0.5) * Math.exp(-(t - 0.015) * 16) : 0;
        data[s] = lp2 * (heel * 0.85 + splashRoll * 0.72);
      }
      const zeroArr = new Float32Array(length);
      for (let d = 0; d < 7; d++) {
        const st = Math.floor((0.02 + rand() * 0.13) * sampleRate);
        this.stampDroplet(
          data,
          zeroArr,
          sampleRate,
          length,
          false,
          st,
          680 + rand() * 1250,
          0.18 + rand() * 0.16,
          7e-3 + rand() * 8e-3,
          0.16 + rand() * 0.14,
          0,
          rand
        );
      }
    } else if (surface === "snow") {
      let lp = 0;
      let band = 0;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        lp = lp * 0.9 + w * 0.1;
        band = band * 0.72 + (w - lp) * 0.28;
        const grain = 0.58 + 0.42 * rand();
        const heelEnv = Math.min(1, s / Math.max(4, sampleRate * 6e-3)) * Math.exp(-t * 38);
        const toeEnv = t >= 0.022 ? Math.sin(Math.min(1, (t - 0.022) / 0.018) * Math.PI * 0.5) * Math.exp(-(t - 0.022) * 28) : 0;
        const weightEnv = heelEnv + toeEnv * 0.82;
        data[s] = (lp * 1.15 + band * grain * 0.42) * weightEnv;
      }
    } else if (surface === "earth") {
      let heelLp = 0;
      let soilLp = 0;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        heelLp = heelLp * 0.94 + w * 0.06;
        soilLp = soilLp * 0.78 + w * 0.22;
        const heelEnv = Math.min(1, s / Math.max(4, sampleRate * 5e-3)) * Math.exp(-t * 42);
        const toeEnv = t >= 0.024 ? Math.sin(Math.min(1, (t - 0.024) / 0.014) * Math.PI * 0.5) * Math.exp(-(t - 0.024) * 34) : 0;
        const gritMod = 0.7 + 0.3 * rand();
        data[s] = heelLp * (heelEnv * 1.7 + toeEnv * 1.15) + soilLp * toeEnv * 0.24 * gritMod;
      }
    } else {
      let heelLp = 0;
      let tapLp = 0;
      let scuffLp = 0;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        heelLp = heelLp * 0.92 + w * 0.08;
        tapLp = tapLp * 0.8 + w * 0.2;
        scuffLp = scuffLp * 0.62 + (w - heelLp) * 0.38;
        const heelEnv = Math.min(1, s / Math.max(3, sampleRate * 3e-3)) * Math.exp(-t * 48);
        const toeEnv = t >= 0.028 ? Math.min(1, (t - 0.028) / 4e-3) * Math.exp(-(t - 0.028) * 38) : 0;
        data[s] = heelLp * heelEnv * 1.45 + tapLp * (heelEnv * 0.45 + toeEnv * 0.95) + scuffLp * (heelEnv * 0.12 + toeEnv * 0.16);
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    const norm = 0.72 / peak;
    for (let i = 0; i < length; i++) data[i] = fastTanh(data[i] * norm);
    return buffer;
  }
  buildMeleeSwingBuffer(ctx, kind, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 24e3);
    const dur = kind === "kick" ? 0.2 : 0.14;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let bpx1 = 0;
    let bpx2 = 0;
    let bpy1 = 0;
    let bpy2 = 0;
    let clothLp = 0;
    const q = kind === "kick" ? 1.05 : 1.18;
    let b0 = 0;
    let b2 = 0;
    let a1 = 0;
    let a2 = 0;
    for (let s = 0; s < length; s++) {
      const u = s / length;
      const speedCurve = Math.sin(Math.pow(u, 0.65) * Math.PI);
      if ((s & 15) === 0) {
        const centerHz = kind === "kick" ? 200 + speedCurve * 540 : 340 + speedCurve * 780;
        const w0 = 2 * Math.PI * centerHz / sampleRate;
        const alpha = Math.sin(w0) / (2 * q);
        const a0Inv = 1 / (1 + alpha);
        b0 = alpha * a0Inv;
        b2 = -alpha * a0Inv;
        a1 = -2 * Math.cos(w0) * a0Inv;
        a2 = (1 - alpha) * a0Inv;
      }
      const x0 = rand() * 2 - 1;
      const y0 = b0 * x0 + b2 * bpx2 - a1 * bpy1 - a2 * bpy2;
      bpx2 = bpx1;
      bpx1 = x0;
      bpy2 = bpy1;
      bpy1 = y0;
      clothLp = clothLp * 0.7 + x0 * 0.3;
      const du = (u - 0.38) * 6.5;
      const clothSnap = Math.exp(-(du * du));
      data[s] = (y0 * 1.15 + clothLp * clothSnap * 0.35) * speedCurve;
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    const norm = 0.85 / peak;
    for (let i = 0; i < length; i++) data[i] = fastTanh(data[i] * norm);
    return buffer;
  }
  buildMeleeHitBuffer(ctx, kind, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 24e3);
    const dur = kind === "kick" ? 0.25 : kind === "wall" ? 0.29 : 0.2;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampBandImpulse = (startSec, durSec, centerHz, q, amp, attackSec, decayMul = 4.5) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count <= 0) return;
      const atkSamples = Math.max(2, Math.floor(attackSec * sampleRate));
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const decMul = Math.exp(-decayMul / count);
      let dec = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const atk = s < atkSamples ? s / atkSamples : 1;
        data[idx] += y0 * atk * dec * amp;
        dec *= decMul;
      }
    };
    if (kind === "wall") {
      let brown = 0;
      let lp = 0;
      const decMul = Math.exp(-16.5 / sampleRate);
      let dec = 1;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        brown = (brown + 0.036 * w) / 1.036;
        lp = lp * 0.87 + brown * 0.13;
        const env = (t < 2e-3 ? t * 500 : 1) * dec;
        dec *= decMul;
        data[s] += lp * env * 3.1;
      }
      stampBandImpulse(0, 0.095, 92, 0.85, 1.45, 2e-3, 4.2);
      stampBandImpulse(0, 0.065, 225, 0.95, 1.15, 15e-4, 4.6);
      stampBandImpulse(0, 0.032, 590, 1.05, 0.88, 1e-3, 5.2);
      stampBandImpulse(2e-3, 0.022, 1380, 1.2, 0.58, 8e-4, 5.8);
      for (let g = 0; g < 10; g++) {
        const tChip = 0.025 + rand() * 0.19;
        stampBandImpulse(tChip, 0.012 + rand() * 0.018, 780 + rand() * 1900, 1.25 + rand() * 0.6, 0.2 + rand() * 0.18, 2e-3, 4.4);
      }
    } else if (kind === "kick") {
      let brown = 0;
      let subLp = 0;
      const decMul = Math.exp(-15 / sampleRate);
      let dec = 1;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        brown = (brown + 0.044 * w) / 1.044;
        subLp = subLp * 0.89 + brown * 0.11;
        const env = (t < 22e-4 ? t / 22e-4 : 1) * dec;
        dec *= decMul;
        data[s] += subLp * env * 3.2;
      }
      stampBandImpulse(0, 0.12, 64, 0.9, 1.65, 22e-4, 4);
      stampBandImpulse(0, 0.085, 128, 0.88, 1.35, 18e-4, 4.5);
      stampBandImpulse(0, 0.055, 290, 0.85, 0.72, 15e-4, 4.8);
      stampBandImpulse(0, 0.022, 820, 1.05, 0.88, 8e-4, 5.5);
      stampBandImpulse(1e-3, 0.015, 1950, 1.15, 0.54, 6e-4, 6.2);
    } else {
      let brown = 0;
      let subLp = 0;
      const decMul = Math.exp(-20 / sampleRate);
      let dec = 1;
      for (let s = 0; s < length; s++) {
        const t = s / sampleRate;
        const w = rand() * 2 - 1;
        brown = (brown + 0.04 * w) / 1.04;
        subLp = subLp * 0.88 + brown * 0.12;
        const env = (t < 16e-4 ? t / 16e-4 : 1) * dec;
        dec *= decMul;
        data[s] += subLp * env * 2.6;
      }
      stampBandImpulse(0, 0.082, 86, 0.9, 1.38, 18e-4, 4.4);
      stampBandImpulse(0, 0.058, 168, 0.88, 1.18, 14e-4, 4.8);
      stampBandImpulse(0, 0.042, 390, 0.9, 0.65, 12e-4, 5);
      stampBandImpulse(0, 0.017, 1080, 1.1, 0.92, 7e-4, 5.8);
      stampBandImpulse(8e-4, 0.012, 2350, 1.2, 0.56, 5e-4, 6.4);
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    const norm = 0.93 / peak * 1.22;
    for (let i = 0; i < length; i++) data[i] = fastTanh(data[i] * norm);
    return buffer;
  }
  /**
   * Shared Earth Base Ground-Extraction Sound (~1.15s stereo):
   * Models a heavy collapsing masonry/building rumble of stones & boulders tearing out of the earth.
   */
  buildEarthGroundRiseBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.05;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampRockChunk = (startSec, durSec, centerHz, q, amp, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count < 4) return;
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const atkInv = 1 / Math.max(4, sampleRate * 5e-3);
      const decMul2 = Math.exp(-4.2 / count);
      let dec2 = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const env = (s * atkInv < 1 ? s * atkInv : 1) * dec2;
        dec2 *= decMul2;
        left[idx] += y0 * env * lG;
        right[idx] += y0 * env * rG;
      }
    };
    let brownL = 0;
    let brownR = 0;
    let lpL = 0;
    let lpR = 0;
    const decMul = Math.exp(-1.9 / length);
    let dec = 1;
    const rampSamples = Math.max(4, Math.floor(0.1 * sampleRate));
    for (let i = 0; i < length; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.03 * wL) / 1.03;
      brownR = (brownR + 0.03 * wR) / 1.03;
      lpL = lpL * 0.86 + brownL * 0.14;
      lpR = lpR * 0.86 + brownR * 0.14;
      const heave = (i < rampSamples ? Math.sin(i / rampSamples * Math.PI * 0.5) : 1) * dec;
      dec *= decMul;
      left[i] += lpL * heave * 2.7;
      right[i] += lpR * heave * 2.7;
    }
    for (let c = 0; c < 44; c++) {
      const u = Math.pow(rand(), 1.15);
      const startSec = u * 0.72;
      const chunkDur = 0.04 + rand() * 0.1;
      const centerHz = c < 15 ? 68 + rand() * 145 : 220 + rand() * 1100;
      const amp = (0.44 + rand() * 0.52) * (1 - u * 0.32);
      stampRockChunk(startSec, chunkDur, centerHz, 0.9 + rand() * 0.85, amp, 0.14 + rand() * 0.72);
    }
    for (let g = 0; g < 68; g++) {
      const u = rand();
      stampRockChunk(
        0.1 + u * 0.85,
        0.012 + rand() * 0.022,
        720 + rand() * 2400,
        1.2 + rand() * 0.75,
        (0.2 + rand() * 0.24) * (1 - u * 0.42),
        0.1 + rand() * 0.8
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.95 / peak * 1.48;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildEarthStompBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.36;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 2008297885 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let brownL = 0;
    let brownR = 0;
    let subLpL = 0;
    let subLpR = 0;
    let thudLp = 0;
    let crackPrev = 0;
    const dt = 1 / sampleRate;
    const atkInv = 1 / 25e-4;
    const snapAtkInv = 1 / 6e-4;
    const subMul = Math.exp(-9.5 * dt);
    const bodyMul = Math.exp(-18 * dt);
    const snapMul = Math.exp(-52 * dt);
    let subD = 1;
    let bodyD = 1;
    let snapD = 1;
    for (let i = 0; i < length; i++) {
      const t = i * dt;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.042 * wL) / 1.042;
      brownR = (brownR + 0.042 * wR) / 1.042;
      subLpL = subLpL * 0.91 + brownL * 0.09;
      subLpR = subLpR * 0.91 + brownR * 0.09;
      thudLp = thudLp * 0.88 + wL * 0.12;
      const crack = wL - crackPrev * 0.56;
      crackPrev = wL;
      const atk = t * atkInv < 1 ? t * atkInv : 1;
      const subEnv = atk * subD;
      const bodyEnv = atk * bodyD;
      const snapEnv = (t * snapAtkInv < 1 ? t * snapAtkInv : 1) * snapD;
      subD *= subMul;
      bodyD *= bodyMul;
      snapD *= snapMul;
      left[i] = fastTanh((subLpL * subEnv * 3.4 + thudLp * bodyEnv * 1.9 + crack * snapEnv * 0.85) * 1.25);
      right[i] = fastTanh((subLpR * subEnv * 3.4 + thudLp * bodyEnv * 1.85 + crack * snapEnv * 0.82) * 1.25);
    }
    return buffer;
  }
  stampNaturalRockShear(left, right, length, sampleRate, rand, startSec, centerHz, q, durSec, amp, pan, options) {
    const startSample = Math.floor(startSec * sampleRate);
    if (startSample < 0 || startSample >= length) return;
    const count = Math.floor(durSec * sampleRate);
    if (count < 6) return;
    const lG = amp * Math.cos(pan * Math.PI * 0.5);
    const rG = amp * Math.sin(pan * Math.PI * 0.5);
    const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
    const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
    const a0Inv = 1 / (1 + alpha);
    const b0 = alpha * a0Inv;
    const b2 = -alpha * a0Inv;
    const a1 = -2 * Math.cos(w0) * a0Inv;
    const a2 = (1 - alpha) * a0Inv;
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    let thudLp = 0;
    let grainLp = 0;
    let crackPrev = 0;
    const grindAmt = options?.grind ?? 0.45;
    const crackAmt = options?.crack ?? 0.25;
    const thudAmt = options?.thud ?? 0.55;
    const atkSamples = Math.max(2, Math.floor((options?.attackSec ?? 25e-4) * sampleRate));
    const decMul = Math.exp(-4.3 / count);
    const crackMul = Math.exp(-145 / sampleRate);
    let dec = 1;
    let crackD = 1;
    for (let s = 0; s < count; s++) {
      const idx = startSample + s;
      if (idx >= length) break;
      const x0 = rand() * 2 - 1;
      const bp = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = bp;
      grainLp = grainLp * 0.84 + Math.abs(rand() * 2 - 1) * 0.16;
      const roughness = 1 - grindAmt + grindAmt * (0.35 + grainLp * 1.45);
      thudLp = thudLp * 0.91 + x0 * 0.09;
      const crack = (x0 - crackPrev * 0.55) * crackD * crackAmt;
      crackPrev = x0;
      crackD *= crackMul;
      const atk = s < atkSamples ? s / atkSamples : 1;
      const env = atk * dec;
      dec *= decMul;
      const val = (bp * roughness + thudLp * thudAmt) * env + crack * atk;
      left[idx] += val * lG;
      right[idx] += val * rG;
    }
  }
  buildEarthQuakeTravelBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.2;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 1259526599 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let brownL = 0;
    let brownR = 0;
    let lpL = 0;
    let lpR = 0;
    let shearLpL = 0;
    let shearLpR = 0;
    let grindMod = 0;
    const riseSamples = Math.max(4, Math.floor(0.075 * sampleRate));
    const decayStart = Math.floor(0.74 * sampleRate);
    const decMul = Math.exp(-3.8 / sampleRate);
    let dec = 1;
    for (let i = 0; i < length; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.036 * wL) / 1.036;
      brownR = (brownR + 0.036 * wR) / 1.036;
      lpL = lpL * 0.87 + brownL * 0.13;
      lpR = lpR * 0.87 + brownR * 0.13;
      shearLpL = shearLpL * 0.78 + (wL - brownL * 0.4) * 0.22;
      shearLpR = shearLpR * 0.78 + (wR - brownR * 0.4) * 0.22;
      grindMod = grindMod * 0.96 + Math.abs(rand() * 2 - 1) * 0.04;
      const riseEnv = i < riseSamples ? i / riseSamples : 1;
      if (i >= decayStart) dec *= decMul;
      const env = riseEnv * dec;
      left[i] += (lpL * 3.25 + shearLpL * (0.45 + grindMod * 1.2) * 0.65) * env;
      right[i] += (lpR * 3.25 + shearLpR * (0.45 + grindMod * 1.2) * 0.65) * env;
    }
    for (let k = 0; k < 46; k++) {
      const u = k / 46;
      const startSec = u * 0.82 + (rand() - 0.5) * 0.018;
      const isDeepFault = k % 3 === 0;
      const centerHz = isDeepFault ? 64 + rand() * 115 : 175 + rand() * 680;
      const chunkDur = isDeepFault ? 0.065 + rand() * 0.1 : 0.035 + rand() * 0.068;
      const amp = (isDeepFault ? 0.68 : 0.46) * (0.75 + rand() * 0.45) * (1 - u * 0.22);
      this.stampNaturalRockShear(
        left,
        right,
        length,
        sampleRate,
        rand,
        Math.max(0, startSec),
        centerHz,
        0.85 + rand() * 0.75,
        chunkDur,
        amp,
        0.18 + rand() * 0.64,
        { grind: 0.72, crack: isDeepFault ? 0.18 : 0.34, thud: isDeepFault ? 0.78 : 0.4, attackSec: 8e-3 }
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.95 / peak * 1.52;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildEarthQuakeSpikeBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.3;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let brownL = 0;
    let brownR = 0;
    let subLpL = 0;
    let subLpR = 0;
    let crackPrev = 0;
    const heaveLen = Math.floor(sampleRate * 0.19);
    const dt = 1 / sampleRate;
    const heaveMul = Math.exp(-13.5 * dt);
    const snapMul = Math.exp(-46 * dt);
    let heaveD = 1;
    let snapD = 1;
    for (let i = 0; i < heaveLen; i++) {
      const t = i * dt;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.044 * wL) / 1.044;
      brownR = (brownR + 0.044 * wR) / 1.044;
      subLpL = subLpL * 0.89 + brownL * 0.11;
      subLpR = subLpR * 0.89 + brownR * 0.11;
      const crack = wL - crackPrev * 0.55;
      crackPrev = wL;
      const atk = t < 2e-3 ? t / 2e-3 : 1;
      const snapAtk = t < 5e-4 ? t / 5e-4 : 1;
      left[i] += subLpL * atk * heaveD * 3.1 + crack * snapAtk * snapD * 0.88;
      right[i] += subLpR * atk * heaveD * 3.1 + crack * snapAtk * snapD * 0.85;
      heaveD *= heaveMul;
      snapD *= snapMul;
    }
    this.stampNaturalRockShear(left, right, length, sampleRate, rand, 0, 92 + rand() * 32, 0.92, 0.125, 1.32, 0.5, {
      grind: 0.65,
      crack: 0.45,
      thud: 0.95,
      attackSec: 2e-3
    });
    this.stampNaturalRockShear(left, right, length, sampleRate, rand, 8e-3, 235 + rand() * 85, 1.05, 0.11, 1.05, 0.46, {
      grind: 0.78,
      crack: 0.36,
      thud: 0.55,
      attackSec: 4e-3
    });
    this.stampNaturalRockShear(left, right, length, sampleRate, rand, 0.022, 490 + rand() * 210, 1.15, 0.095, 0.82, 0.54, {
      grind: 0.82,
      crack: 0.25,
      thud: 0.25,
      attackSec: 6e-3
    });
    for (let g = 0; g < 9; g++) {
      const startSec = 0.03 + g / 9 * 0.19 + (rand() - 0.5) * 0.015;
      this.stampNaturalRockShear(
        left,
        right,
        length,
        sampleRate,
        rand,
        Math.max(0.01, startSec),
        620 + rand() * 1450,
        1.25 + rand() * 0.6,
        0.02 + rand() * 0.026,
        (0.28 + rand() * 0.22) * (1 - g / 9 * 0.45),
        0.16 + rand() * 0.68,
        { grind: 0.55, crack: 0.32, thud: 0.22, attackSec: 15e-4 }
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.95 / peak * 1.54;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildEarthRockBreakBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 1.08;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampRockChunk = (startSec, durSec, centerHz, q, amp, pan, attackSec = 4e-3) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count < 4) return;
      const atkSamples2 = Math.max(2, Math.floor(attackSec * sampleRate));
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const decMul2 = Math.exp(-4.2 / count);
      let dec2 = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const env = (s < atkSamples2 ? s / atkSamples2 : 1) * dec2;
        dec2 *= decMul2;
        left[idx] += y0 * env * lG;
        right[idx] += y0 * env * rG;
      }
    };
    let brownL = 0;
    let brownR = 0;
    let lpL = 0;
    let lpR = 0;
    const decMul = Math.exp(-2.85 / length);
    let dec = 1;
    const atkSamples = Math.max(2, Math.floor(25e-4 * sampleRate));
    for (let i = 0; i < length; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.032 * wL) / 1.032;
      brownR = (brownR + 0.032 * wR) / 1.032;
      lpL = lpL * 0.86 + brownL * 0.14;
      lpR = lpR * 0.86 + brownR * 0.14;
      const impactPeak = (i < atkSamples ? i / atkSamples : 1) * dec;
      dec *= decMul;
      left[i] += lpL * impactPeak * 3.1;
      right[i] += lpR * impactPeak * 3.1;
    }
    stampRockChunk(0, 0.11, 78, 0.88, 1.35, 0.5, 2e-3);
    stampRockChunk(0, 0.095, 165, 0.95, 1.15, 0.45, 2e-3);
    stampRockChunk(4e-3, 0.075, 410, 1.05, 0.92, 0.55, 18e-4);
    stampRockChunk(8e-3, 0.052, 920, 1.15, 0.68, 0.48, 15e-4);
    for (let c = 0; c < 46; c++) {
      const u = Math.pow(rand(), 1.35);
      const startSec = 0.012 + u * 0.74;
      const chunkDur = (0.045 + rand() * 0.095) * (1 - u * 0.35);
      const centerHz = c < 18 ? 68 + rand() * 145 : 210 + rand() * 1050;
      const amp = (0.48 + rand() * 0.54) * (1 - u * 0.44);
      stampRockChunk(startSec, chunkDur, centerHz, 0.9 + rand() * 0.85, amp, 0.12 + rand() * 0.76, 35e-4);
    }
    for (let g = 0; g < 72; g++) {
      const u = Math.pow(rand(), 1.12);
      stampRockChunk(
        0.03 + u * 0.94,
        0.012 + rand() * 0.022,
        720 + rand() * 2350,
        1.2 + rand() * 0.75,
        (0.24 + rand() * 0.28) * (1 - u * 0.48),
        0.08 + rand() * 0.84,
        22e-4
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.96 / peak * 1.54;
    for (let i = 0; i < length; i++) {
      const l = fastTanh(left[i] * norm) * 1.02;
      const r = fastTanh(right[i] * norm) * 1.02;
      left[i] = l > 0.98 ? 0.98 : l < -0.98 ? -0.98 : l;
      right[i] = r > 0.98 ? 0.98 : r < -0.98 ? -0.98 : r;
    }
    return buffer;
  }
  buildEarthRideLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 1.45;
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.18);
    const totalLen = length + fadeSamples;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);
    let seed = 1597620763 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let brownL = 0;
    let brownR = 0;
    let lpL = 0;
    let lpR = 0;
    let rubLpL = 0;
    let rubLpR = 0;
    for (let i = 0; i < totalLen; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.03 * wL) / 1.03;
      brownR = (brownR + 0.03 * wR) / 1.03;
      lpL = lpL * 0.86 + brownL * 0.14;
      lpR = lpR * 0.86 + brownR * 0.14;
      rubLpL = rubLpL * 0.78 + (wL - brownL * 0.4) * 0.22;
      rubLpR = rubLpR * 0.78 + (wR - brownR * 0.4) * 0.22;
      rawL[i] = lpL * 2.15 + rubLpL * 0.28;
      rawR[i] = lpR * 2.15 + rubLpR * 0.28;
    }
    const stampRideGrain = (startSec, durSecChunk, centerHz, q, amp, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSecChunk * sampleRate);
      if (count < 4) return;
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      for (let s = 0; s < count; s++) {
        const idx = (startSample + s) % totalLen;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const u = s / count;
        const env = 4 * u * (1 - u);
        rawL[idx] += y0 * env * lG;
        rawR[idx] += y0 * env * rG;
      }
    };
    for (let c = 0; c < 36; c++) {
      stampRideGrain(
        rand() * durSec,
        0.045 + rand() * 0.095,
        c < 14 ? 72 + rand() * 145 : 220 + rand() * 900,
        0.9 + rand() * 0.8,
        0.34 + rand() * 0.36,
        0.15 + rand() * 0.7
      );
    }
    for (let g = 0; g < 42; g++) {
      stampRideGrain(
        rand() * durSec,
        0.014 + rand() * 0.024,
        740 + rand() * 1950,
        1.1 + rand() * 0.7,
        0.14 + rand() * 0.16,
        0.1 + rand() * 0.8
      );
    }
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const t = i / fadeSamples;
        const fIn = Math.sin(t * Math.PI * 0.5);
        const fOut = Math.cos(t * Math.PI * 0.5);
        outL[i] = rawL[i] * fIn + rawL[length + i] * fOut;
        outR[i] = rawR[i] * fIn + rawR[length + i] * fOut;
      } else {
        outL[i] = rawL[i];
        outR[i] = rawR[i];
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(outL[i]);
      const ar = Math.abs(outR[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.86 / peak * 1.28;
    for (let i = 0; i < length; i++) {
      outL[i] = fastTanh(outL[i] * norm);
      outR[i] = fastTanh(outR[i] * norm);
    }
    return buffer;
  }
  buildAirShotReleaseBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.42;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 1655305235 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let bpx1 = 0;
    let bpx2 = 0;
    let bpy1 = 0;
    let bpy2 = 0;
    let lpJetL = 0;
    let lpJetR = 0;
    let subLp = 0;
    let b0 = 0;
    let b2 = 0;
    let a1 = 0;
    let a2 = 0;
    const dt = 1 / sampleRate;
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    const maxW = sampleRate * 0.42;
    const popMul = Math.exp(-36 * dt);
    const jetMul = Math.exp(-8.2 * dt);
    const tailMul = Math.exp(-5.8 * dt);
    let popD = 1;
    let jetD = 1;
    let tailD = 1;
    for (let i = 0; i < length; i++) {
      const t = i * dt;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      subLp = subLp * 0.88 + wL * 0.12;
      const popEnv = (t < 2e-3 ? t / 2e-3 : 1) * popD;
      if ((i & 15) === 0) {
        const jetHz = 520 + 2400 * Math.exp(-t * 14);
        const w0 = Math.min(jetHz, maxW) * twoPiOverSr;
        const alpha = Math.sin(w0) / (2 * 0.68);
        const a0Inv = 1 / (1 + alpha);
        b0 = alpha * a0Inv;
        b2 = -alpha * a0Inv;
        a1 = -2 * Math.cos(w0) * a0Inv;
        a2 = (1 - alpha) * a0Inv;
      }
      const x0 = wL * 0.7 + wR * 0.3;
      const bp = b0 * x0 + b2 * bpx2 - a1 * bpy1 - a2 * bpy2;
      bpx2 = bpx1;
      bpx1 = x0;
      bpy2 = bpy1;
      bpy1 = bp;
      lpJetL = lpJetL * 0.62 + wL * 0.38;
      lpJetR = lpJetR * 0.62 + wR * 0.38;
      const jetEnv = (t < 4e-3 ? t / 4e-3 : 1) * jetD;
      const tailEnv = (t < 0.012 ? t / 0.012 : 1) * tailD;
      popD *= popMul;
      jetD *= jetMul;
      tailD *= tailMul;
      left[i] = subLp * popEnv * 2.1 + bp * jetEnv * 1.45 + lpJetL * tailEnv * 0.36;
      right[i] = subLp * popEnv * 2.1 + bp * jetEnv * 1.42 + lpJetR * tailEnv * 0.36;
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.92 / peak * 1.25;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildAirTornadoLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 2.6;
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.18);
    const totalLen = length + fadeSamples;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);
    let seed = 999954661 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let p0 = 0;
    let p1 = 0;
    let p2 = 0;
    let draftLpL = 0;
    let draftLpR = 0;
    let shearLpL = 0;
    let shearLpR = 0;
    const dt = 1 / sampleRate;
    const da = Math.PI * 2 * 6 / durSec * dt;
    const db = Math.PI * 2 * 9 / durSec * dt;
    const cosDa = Math.cos(da);
    const sinDa = Math.sin(da);
    const cosDb = Math.cos(db);
    const sinDb = Math.sin(db);
    let cA = 1;
    let sA = 0;
    let cB = 1;
    let sB = 0;
    for (let i = 0; i < totalLen; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const w = (wL + wR) * 0.5;
      p0 = 0.996 * p0 + w * 0.085;
      p1 = 0.968 * p1 + w * 0.185;
      p2 = 0.84 * p2 + w * 0.34;
      const pink = (p0 + p1 + p2 + w * 0.18) * 0.25;
      draftLpL = draftLpL * 0.91 + (pink + wL * 0.18) * 0.09;
      draftLpR = draftLpR * 0.91 + (pink + wR * 0.18) * 0.09;
      shearLpL = shearLpL * 0.56 + (pink * 0.72 + wL * 0.28) * 0.44;
      shearLpR = shearLpR * 0.56 + (pink * 0.72 + wR * 0.28) * 0.44;
      const swirlL = 0.74 + 0.26 * sA * (0.7 + 0.3 * cB);
      const swirlR = 0.74 + 0.26 * cA * (0.7 + 0.3 * sB);
      const ncA = cA * cosDa - sA * sinDa;
      sA = cA * sinDa + sA * cosDa;
      cA = ncA;
      const ncB = cB * cosDb - sB * sinDb;
      sB = cB * sinDb + sB * cosDb;
      cB = ncB;
      rawL[i] = draftLpL * 1.85 + shearLpL * swirlL * 0.88;
      rawR[i] = draftLpR * 1.85 + shearLpR * swirlR * 0.88;
    }
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const u = i / fadeSamples;
        const fIn = Math.sin(u * Math.PI * 0.5);
        const fOut = Math.cos(u * Math.PI * 0.5);
        outL[i] = rawL[i] * fIn + rawL[length + i] * fOut;
        outR[i] = rawR[i] * fIn + rawR[length + i] * fOut;
      } else {
        outL[i] = rawL[i];
        outR[i] = rawR[i];
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(outL[i]);
      const ar = Math.abs(outR[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.9 / peak * 1.25;
    for (let i = 0; i < length; i++) {
      outL[i] = fastTanh(outL[i] * norm);
      outR[i] = fastTanh(outR[i] * norm);
    }
    return buffer;
  }
  buildAirPushGustBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.9;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = 2447852235 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let lpL = 0;
    let lpR = 0;
    const dt = 1 / sampleRate;
    const atkSamples = Math.max(2, Math.floor(0.045 * sampleRate));
    const decMul = Math.exp(-3.15 * dt);
    const alphaMul = Math.exp(-3.8 * dt);
    let dec = 1;
    let alphaD = 1;
    for (let i = 0; i < length; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const w = (wL + wR) * 0.5;
      b0 = 0.996 * b0 + w * 0.08;
      b1 = 0.975 * b1 + w * 0.16;
      b2 = 0.88 * b2 + w * 0.3;
      b3 = 0.62 * b3 + w * 0.45;
      const pink = (b0 + b1 + b2 + b3) * 0.25;
      const lpAlpha = 0.15 + 0.42 * alphaD;
      lpL = lpL * (1 - lpAlpha) + (pink + wL * 0.22) * lpAlpha;
      lpR = lpR * (1 - lpAlpha) + (pink + wR * 0.22) * lpAlpha;
      const env = (i < atkSamples ? i / atkSamples : 1) * dec;
      dec *= decMul;
      alphaD *= alphaMul;
      left[i] = lpL * env * 2.1;
      right[i] = lpR * env * 2.1;
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.88 / peak * 1.18;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildFireRoarLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 2.6;
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.18);
    const totalLen = length + fadeSamples;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);
    let seed = 2051838435 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let p0 = 0;
    let p1 = 0;
    let p2 = 0;
    let brownL = 0;
    let brownR = 0;
    let pressureLpL = 0;
    let pressureLpR = 0;
    let washLpL = 0;
    let washLpR = 0;
    let lickEnvLpL = 0.65;
    let lickEnvLpR = 0.65;
    for (let i = 0; i < totalLen; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const w = (wL + wR) * 0.5;
      p0 = 0.996 * p0 + w * 0.085;
      p1 = 0.968 * p1 + w * 0.185;
      p2 = 0.84 * p2 + w * 0.34;
      const pink = (p0 + p1 + p2 + w * 0.18) * 0.25;
      brownL = (brownL + 0.034 * wL) / 1.034;
      brownR = (brownR + 0.034 * wR) / 1.034;
      pressureLpL = pressureLpL * 0.88 + brownL * 0.12;
      pressureLpR = pressureLpR * 0.88 + brownR * 0.12;
      lickEnvLpL = lickEnvLpL * 0.9965 + (0.55 + rand() * 0.72) * 35e-4;
      lickEnvLpR = lickEnvLpR * 0.9965 + (0.55 + rand() * 0.72) * 35e-4;
      washLpL = washLpL * 0.64 + (pink * 0.76 + wL * 0.24) * 0.36;
      washLpR = washLpR * 0.64 + (pink * 0.76 + wR * 0.24) * 0.36;
      rawL[i] = pressureLpL * 2.35 * lickEnvLpL + washLpL * (0.78 + 0.34 * lickEnvLpL);
      rawR[i] = pressureLpR * 2.35 * lickEnvLpR + washLpR * (0.78 + 0.34 * lickEnvLpR);
    }
    const stampBurnCrackle = (startSec, durSecChunk, centerHz, q, amp, pan) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSecChunk * sampleRate);
      if (count < 4) return;
      const atkSamples = Math.max(2, Math.floor(9e-4 * sampleRate));
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.55, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const decMul = Math.exp(-5.2 / count);
      let dec = 1;
      for (let s = 0; s < count; s++) {
        const idx = (startSample + s) % totalLen;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const env = (s < atkSamples ? s / atkSamples : 1) * dec;
        dec *= decMul;
        rawL[idx] += y0 * env * lG;
        rawR[idx] += y0 * env * rG;
      }
    };
    for (let c = 0; c < 72; c++) {
      const t = rand() * durSec;
      const isHeavyPop = c < 20;
      stampBurnCrackle(
        t,
        isHeavyPop ? 0.018 + rand() * 0.02 : 5e-3 + rand() * 0.01,
        isHeavyPop ? 520 + rand() * 760 : 1450 + rand() * 2900,
        isHeavyPop ? 0.95 : 1.3 + rand() * 0.65,
        isHeavyPop ? 0.42 + rand() * 0.34 : 0.22 + rand() * 0.28,
        0.14 + rand() * 0.72
      );
    }
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const u = i / fadeSamples;
        const fIn = Math.sin(u * Math.PI * 0.5);
        const fOut = Math.cos(u * Math.PI * 0.5);
        outL[i] = rawL[i] * fIn + rawL[length + i] * fOut;
        outR[i] = rawR[i] * fIn + rawR[length + i] * fOut;
      } else {
        outL[i] = rawL[i];
        outR[i] = rawR[i];
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(outL[i]);
      const ar = Math.abs(outR[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.92 / peak * 1.38;
    for (let i = 0; i < length; i++) {
      outL[i] = fastTanh(outL[i] * norm);
      outR[i] = fastTanh(outR[i] * norm);
    }
    return buffer;
  }
  buildFireBlastBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.56;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let bpx1 = 0;
    let bpx2 = 0;
    let bpy1 = 0;
    let bpy2 = 0;
    let brownL = 0;
    let brownR = 0;
    let subLpL = 0;
    let subLpR = 0;
    let jetLpL = 0;
    let jetLpR = 0;
    let b0 = 0;
    let b2 = 0;
    let a1 = 0;
    let a2 = 0;
    const dt = 1 / sampleRate;
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    const maxW = sampleRate * 0.42;
    const whoomphMul = Math.exp(-14.5 * dt);
    const jetMul = Math.exp(-6.8 * dt);
    const tailMul = Math.exp(-4.9 * dt);
    let whoomphD = 1;
    let jetD = 1;
    let tailD = 1;
    for (let i = 0; i < length; i++) {
      const t = i * dt;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.042 * wL) / 1.042;
      brownR = (brownR + 0.042 * wR) / 1.042;
      subLpL = subLpL * 0.87 + brownL * 0.13;
      subLpR = subLpR * 0.87 + brownR * 0.13;
      const whoomphEnv = (t < 35e-4 ? t / 35e-4 : 1) * whoomphD;
      if ((i & 15) === 0) {
        const jetHz = 420 + 2980 * Math.exp(-t * 10.5);
        const w0 = Math.min(jetHz, maxW) * twoPiOverSr;
        const alpha = Math.sin(w0) / (2 * 0.82);
        const a0Inv = 1 / (1 + alpha);
        b0 = alpha * a0Inv;
        b2 = -alpha * a0Inv;
        a1 = -2 * Math.cos(w0) * a0Inv;
        a2 = (1 - alpha) * a0Inv;
      }
      const x0 = wL * 0.65 + wR * 0.35;
      const bp = b0 * x0 + b2 * bpx2 - a1 * bpy1 - a2 * bpy2;
      bpx2 = bpx1;
      bpx1 = x0;
      bpy2 = bpy1;
      bpy1 = bp;
      jetLpL = jetLpL * 0.72 + (wL * 0.45 + brownL * 0.9) * 0.28;
      jetLpR = jetLpR * 0.72 + (wR * 0.45 + brownR * 0.9) * 0.28;
      const jetEnv = (t < 5e-3 ? t / 5e-3 : 1) * jetD;
      const tailEnv = (t < 0.015 ? t / 0.015 : 1) * tailD;
      whoomphD *= whoomphMul;
      jetD *= jetMul;
      tailD *= tailMul;
      left[i] = subLpL * whoomphEnv * 3.1 + bp * jetEnv * 1.48 + jetLpL * tailEnv * 0.78;
      right[i] = subLpR * whoomphEnv * 3.1 + bp * jetEnv * 1.45 + jetLpR * tailEnv * 0.78;
    }
    for (let c = 0; c < 14; c++) {
      const startSec = 0.02 + rand() * 0.4;
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor((7e-3 + rand() * 0.012) * sampleRate);
      if (count < 4) continue;
      const hz = Math.min(sampleRate * 0.42, 1250 + rand() * 2700);
      const w0 = 2 * Math.PI * hz / sampleRate;
      const alpha = Math.sin(w0) / 2.6;
      const a0Inv = 1 / (1 + alpha);
      const cb0 = alpha * a0Inv;
      const cb2 = -alpha * a0Inv;
      const ca1 = -2 * Math.cos(w0) * a0Inv;
      const ca2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const pan = 0.2 + rand() * 0.6;
      const amp = (0.28 + rand() * 0.24) * (1 - startSec * 1.1);
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const cDecMul = Math.exp(-4.8 / count);
      let cDec = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = cb0 * x0 + cb2 * x2 - ca1 * y1 - ca2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        left[idx] += y0 * cDec * lG;
        right[idx] += y0 * cDec * rG;
        cDec *= cDecMul;
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.94 / peak * 1.42;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildFireImpactBuffer(ctx, initialSeed) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const dur = 0.46;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    let seed = initialSeed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const stampBand = (startSec, durSec, centerHz, q, amp, pan = 0.5, decayMul = 4.6) => {
      const startSample = Math.floor(startSec * sampleRate);
      const count = Math.floor(durSec * sampleRate);
      if (count < 4) return;
      const atkSamples = Math.max(2, Math.floor(16e-4 * sampleRate));
      const w0 = 2 * Math.PI * Math.min(centerHz, sampleRate * 0.42) / sampleRate;
      const alpha = Math.sin(w0) / (2 * Math.max(0.45, q));
      const a0Inv = 1 / (1 + alpha);
      const b0 = alpha * a0Inv;
      const b2 = -alpha * a0Inv;
      const a1 = -2 * Math.cos(w0) * a0Inv;
      const a2 = (1 - alpha) * a0Inv;
      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const dMul = Math.exp(-decayMul / count);
      let d = 1;
      for (let s = 0; s < count; s++) {
        const idx = startSample + s;
        if (idx >= length) break;
        const x0 = rand() * 2 - 1;
        const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;
        const env = (s < atkSamples ? s / atkSamples : 1) * d;
        d *= dMul;
        left[idx] += y0 * env * lG;
        right[idx] += y0 * env * rG;
      }
    };
    let brownL = 0;
    let brownR = 0;
    let lpL = 0;
    let lpR = 0;
    let searLpL = 0;
    let searLpR = 0;
    const dt = 1 / sampleRate;
    const slamMul = Math.exp(-15 * dt);
    const burnMul = Math.exp(-5.8 * dt);
    let slamD = 1;
    let burnD = 1;
    for (let i = 0; i < length; i++) {
      const t = i * dt;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      brownL = (brownL + 0.044 * wL) / 1.044;
      brownR = (brownR + 0.044 * wR) / 1.044;
      lpL = lpL * 0.87 + brownL * 0.13;
      lpR = lpR * 0.87 + brownR * 0.13;
      searLpL = searLpL * 0.62 + wL * 0.38;
      searLpR = searLpR * 0.62 + wR * 0.38;
      const slamEnv = (t < 22e-4 ? t / 22e-4 : 1) * slamD;
      const burnEnv = (t < 0.012 ? t / 0.012 : 1) * burnD;
      slamD *= slamMul;
      burnD *= burnMul;
      left[i] += lpL * slamEnv * 3.1 + searLpL * burnEnv * 0.52;
      right[i] += lpR * slamEnv * 3.1 + searLpR * burnEnv * 0.52;
    }
    stampBand(0, 0.085, 118, 0.82, 1.35, 0.5, 4.2);
    stampBand(0, 0.055, 290, 0.9, 1.05, 0.46, 4.6);
    stampBand(2e-3, 0.045, 760, 0.95, 0.78, 0.54, 4.8);
    for (let c = 0; c < 11; c++) {
      stampBand(
        0.015 + rand() * 0.32,
        7e-3 + rand() * 0.014,
        1550 + rand() * 2700,
        1.25 + rand() * 0.5,
        0.26 + rand() * 0.22,
        0.15 + rand() * 0.7,
        5
      );
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(left[i]);
      const ar = Math.abs(right[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.93 / peak * 1.44;
    for (let i = 0; i < length; i++) {
      left[i] = fastTanh(left[i] * norm);
      right[i] = fastTanh(right[i] * norm);
    }
    return buffer;
  }
  buildFireJetLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const durSec = 2.4;
    const length = Math.floor(sampleRate * durSec);
    const fadeSamples = Math.floor(sampleRate * 0.16);
    const totalLen = length + fadeSamples;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);
    let seed = 1546617273 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let brownL = 0;
    let brownR = 0;
    let thrLpL = 0;
    let thrLpR = 0;
    let hissLpL = 0;
    let hissLpR = 0;
    let pulseLp = 0.75;
    for (let i = 0; i < totalLen; i++) {
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const w = (wL + wR) * 0.5;
      b0 = 0.996 * b0 + w * 0.08;
      b1 = 0.975 * b1 + w * 0.16;
      b2 = 0.88 * b2 + w * 0.3;
      b3 = 0.62 * b3 + w * 0.45;
      const pink = (b0 + b1 + b2 + b3) * 0.25;
      brownL = (brownL + 0.036 * wL) / 1.036;
      brownR = (brownR + 0.036 * wR) / 1.036;
      thrLpL = thrLpL * 0.86 + brownL * 0.14;
      thrLpR = thrLpR * 0.86 + brownR * 0.14;
      pulseLp = pulseLp * 0.994 + (0.72 + rand() * 0.56) * 6e-3;
      hissLpL = hissLpL * 0.58 + (pink * 0.72 + wL * 0.28) * 0.42;
      hissLpR = hissLpR * 0.58 + (pink * 0.72 + wR * 0.28) * 0.42;
      rawL[i] = thrLpL * 2.15 * pulseLp + hissLpL * 0.92;
      rawR[i] = thrLpR * 2.15 * pulseLp + hissLpR * 0.92;
    }
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const u = i / fadeSamples;
        const fIn = Math.sin(u * Math.PI * 0.5);
        const fOut = Math.cos(u * Math.PI * 0.5);
        outL[i] = rawL[i] * fIn + rawL[length + i] * fOut;
        outR[i] = rawR[i] * fIn + rawR[length + i] * fOut;
      } else {
        outL[i] = rawL[i];
        outR[i] = rawR[i];
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(outL[i]);
      const ar = Math.abs(outR[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.9 / peak * 1.32;
    for (let i = 0; i < length; i++) {
      outL[i] = fastTanh(outL[i] * norm);
      outR[i] = fastTanh(outR[i] * norm);
    }
    return buffer;
  }
  ensureAmbienceRig() {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || this.envRig || !this.envWindBuffer || !this.openAirWindBuffer) {
      return;
    }
    const now = ctx.currentTime;
    const busGain = ctx.createGain();
    busGain.gain.setValueAtTime(1e-4, now);
    busGain.connect(master);
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.envWindBuffer;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "lowpass";
    windFilter.frequency.setValueAtTime(655, now);
    windFilter.Q.setValueAtTime(0.6, now);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.24, now);
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(busGain);
    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.setValueAtTime(0.09, now);
    const windLfoDepth = ctx.createGain();
    windLfoDepth.gain.setValueAtTime(190, now);
    windLfo.connect(windLfoDepth);
    windLfoDepth.connect(windFilter.frequency);
    const galeSrc = ctx.createBufferSource();
    galeSrc.buffer = this.openAirWindBuffer;
    galeSrc.loop = true;
    const galeFilter = ctx.createBiquadFilter();
    galeFilter.type = "bandpass";
    galeFilter.frequency.setValueAtTime(520, now);
    galeFilter.Q.setValueAtTime(0.45, now);
    const galeGain = ctx.createGain();
    galeGain.gain.setValueAtTime(0.05, now);
    galeSrc.connect(galeFilter);
    galeFilter.connect(galeGain);
    galeGain.connect(busGain);
    windSrc.start(now, Math.random() * 1.4);
    windLfo.start(now);
    galeSrc.start(now, Math.random() * 1.4);
    this.envRig = {
      busGain,
      windSrc,
      windFilter,
      windGain,
      windLfo,
      windLfoDepth,
      galeSrc,
      galeFilter,
      galeGain,
      surfLayer: null,
      streamLayer: null,
      rainLayer: null,
      cricketLayer: null,
      fireHumLayer: null,
      nodes: [busGain, windFilter, windGain, windLfoDepth, galeFilter, galeGain],
      sources: [windSrc, windLfo, galeSrc]
    };
  }
  ensureMovementAirRig() {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || this.movementAirRig || !this.openAirWindBuffer) return;
    const now = ctx.currentTime;
    const busGain = ctx.createGain();
    busGain.gain.setValueAtTime(0, now);
    busGain.connect(master);
    const flutterGain = ctx.createGain();
    flutterGain.gain.setValueAtTime(1, now);
    flutterGain.connect(busGain);
    const flutterLfo = ctx.createOscillator();
    flutterLfo.type = "sine";
    flutterLfo.frequency.setValueAtTime(8.5, now);
    const flutterDepth = ctx.createGain();
    flutterDepth.gain.setValueAtTime(0, now);
    flutterLfo.connect(flutterDepth);
    flutterDepth.connect(flutterGain.gain);
    const src = ctx.createBufferSource();
    src.buffer = this.openAirWindBuffer;
    src.loop = true;
    const airHp = ctx.createBiquadFilter();
    airHp.type = "highpass";
    airHp.frequency.setValueAtTime(115, now);
    airHp.Q.setValueAtTime(0.35, now);
    const airTiltLp = ctx.createBiquadFilter();
    airTiltLp.type = "lowpass";
    airTiltLp.frequency.setValueAtTime(1400, now);
    airTiltLp.Q.setValueAtTime(0.32, now);
    src.connect(airHp);
    airHp.connect(airTiltLp);
    airTiltLp.connect(flutterGain);
    src.start(now, Math.random() * 1.5);
    flutterLfo.start(now);
    this.movementAirRig = {
      busGain,
      flutterGain,
      flutterLfo,
      flutterDepth,
      airHp,
      airTiltLp,
      src,
      nodes: [busGain, flutterGain, flutterDepth, airHp, airTiltLp]
    };
  }
  disposeEnvLayer(layer) {
    if (!layer) return null;
    if (layer.stopTimerId !== null) {
      window.clearTimeout(layer.stopTimerId);
      layer.stopTimerId = null;
    }
    for (const s of layer.sources) {
      try {
        s.stop();
      } catch {
      }
    }
    for (const n of layer.nodes) {
      try {
        n.disconnect();
      } catch {
      }
    }
    return null;
  }
  syncEnvLayer(key, buf, targetAmp, filterType, filterHz, filterQ, panVal, tau, lfoHz = 0, lfoDepthVal = 0) {
    const ctx = this.ctx;
    const rig = this.envRig;
    if (!ctx || !rig) return;
    const now = ctx.currentTime;
    let layer = rig[key];
    if (targetAmp <= 2e-3 || !buf) {
      if (layer && layer.stopTimerId === null) {
        layer.gain.gain.setTargetAtTime(0, now, Math.min(0.28, tau));
        if (layer.lfoDepth) layer.lfoDepth.gain.setTargetAtTime(0, now, 0.15);
        const holdMs = Math.max(300, (Math.min(0.28, tau) * 3.4 + 0.12) * 1e3);
        layer.stopTimerId = window.setTimeout(() => {
          if (this.envRig?.[key] === layer) {
            this.envRig[key] = this.disposeEnvLayer(layer);
          } else {
            this.disposeEnvLayer(layer);
          }
        }, holdMs);
      }
      return;
    }
    if (!layer) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterHz, now);
      filter.Q.setValueAtTime(filterQ, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-4, now);
      const nodes = [filter, gain];
      const sources = [src];
      let lfo;
      let lfoDepth;
      src.connect(filter);
      let tail = filter;
      if (lfoHz > 0) {
        const modGain = ctx.createGain();
        modGain.gain.setValueAtTime(1, now);
        lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(lfoHz, now);
        lfoDepth = ctx.createGain();
        lfoDepth.gain.setValueAtTime(lfoDepthVal, now);
        lfo.connect(lfoDepth);
        lfoDepth.connect(modGain.gain);
        tail.connect(modGain);
        tail = modGain;
        nodes.push(modGain, lfoDepth);
        sources.push(lfo);
      }
      tail.connect(gain);
      if (Math.abs(panVal) > 0.05 && typeof ctx.createStereoPanner === "function") {
        const pan = ctx.createStereoPanner();
        pan.pan.setValueAtTime(panVal, now);
        gain.connect(pan);
        pan.connect(rig.busGain);
        nodes.push(pan);
      } else {
        gain.connect(rig.busGain);
      }
      src.start(now, Math.random() * Math.max(0.5, buf.duration * 0.6));
      lfo?.start(now);
      layer = {
        src,
        filter,
        gain,
        lfo,
        lfoDepth,
        nodes,
        sources,
        stopTimerId: null
      };
      rig[key] = layer;
    } else if (layer.stopTimerId !== null) {
      window.clearTimeout(layer.stopTimerId);
      layer.stopTimerId = null;
    }
    layer.gain.gain.setTargetAtTime(targetAmp, now, tau);
    layer.filter.frequency.setTargetAtTime(filterHz, now, tau);
    if (layer.lfoDepth) {
      layer.lfoDepth.gain.setTargetAtTime(lfoDepthVal, now, tau);
    }
  }
  syncAtmosphereGains(tau = 0.55) {
    const ctx = this.ctx;
    const rig = this.envRig;
    if (!ctx || !rig) return;
    const now = ctx.currentTime;
    const theme = this.arenaTheme;
    const tod = this.timeOfDay;
    const weather = this.weather;
    const isRain = weather === "rain";
    const isStorm = weather === "storm";
    const isSnow = weather === "snow";
    const isMist = weather === "mist";
    const busAmp = isStorm ? 0.68 : theme === "air" ? 0.6 : 0.54;
    rig.busGain.gain.setTargetAtTime(busAmp, now, tau);
    let windAmp = theme === "air" ? 0.34 : theme === "earth" ? 0.28 : theme === "fire" ? 0.22 : 0.2;
    let windHz = theme === "air" ? 860 : theme === "earth" ? 690 : theme === "fire" ? 560 : 640;
    let galeAmp = theme === "air" ? 0.12 : theme === "earth" ? 0.065 : 0.04;
    let galeHz = theme === "air" ? 680 : 520;
    if (isStorm) {
      windAmp *= 2.05;
      windHz = 1120;
      galeAmp = 0.28;
      galeHz = 820;
    } else if (isRain) {
      windAmp *= 1.25;
      windHz = 690;
      galeAmp = Math.max(galeAmp * 1.4, 0.09);
      galeHz = 580;
    } else if (isSnow) {
      windAmp *= 0.92;
      windHz = 420;
      galeAmp *= 0.85;
      galeHz = 360;
    } else if (isMist) {
      windAmp *= 0.72;
      windHz = 460;
      galeAmp *= 0.5;
    }
    if (tod === "dawn") {
      windHz *= 1.05;
      windAmp *= 0.94;
    } else if (tod === "sunset") {
      windAmp *= 0.9;
      windHz *= 0.92;
    } else if (tod === "night") {
      windAmp *= 0.84;
      windHz *= 0.82;
      galeAmp *= isStorm ? 0.96 : 0.78;
    }
    rig.windGain.gain.setTargetAtTime(windAmp * 1.38, now, tau);
    rig.windFilter.frequency.setTargetAtTime(windHz, now, tau);
    rig.galeGain.gain.setTargetAtTime(galeAmp * 1.32, now, tau);
    rig.galeFilter.frequency.setTargetAtTime(galeHz, now, tau);
    const surfAmp = theme === "water" ? isStorm ? 0.3 : isRain ? 0.22 : 0.19 : 0;
    this.syncEnvLayer(
      "surfLayer",
      this.envWindBuffer,
      surfAmp,
      "bandpass",
      360,
      0.62,
      -0.24,
      tau,
      0.14,
      theme === "water" ? isStorm ? 0.34 : 0.28 : 0
    );
    const streamAmp = theme === "training" ? isSnow ? 0.024 : isRain || isStorm ? 0.072 : 0.056 : theme === "water" && isMist ? 0.04 : 0;
    this.syncEnvLayer(
      "streamLayer",
      this.waterBubblesBuffer ?? this.envRainBuffer,
      streamAmp,
      "lowpass",
      1750,
      0.55,
      0.32,
      tau
    );
    const rainAmp = isStorm ? 0.34 : isRain ? 0.24 : 0;
    const rainHz = isStorm ? tod === "night" ? 3050 : 3500 : tod === "night" ? 2350 : 2750;
    this.syncEnvLayer("rainLayer", this.envRainBuffer, rainAmp, "lowpass", rainHz, 0.55, 0, tau);
    let cricketAmp = 0;
    if (!isSnow && !isStorm && theme !== "fire") {
      if (tod === "night") cricketAmp = isRain ? 0.055 : 0.15;
      else if (tod === "sunset") cricketAmp = isRain ? 0.032 : 0.085;
    }
    this.syncEnvLayer(
      "cricketLayer",
      this.envCricketBuffer,
      cricketAmp,
      "lowpass",
      4400,
      0.55,
      0.28,
      tau
    );
    this.syncEnvLayer(
      "fireHumLayer",
      this.envWindBuffer,
      theme === "fire" ? isStorm ? 0.16 : 0.14 : 0,
      "lowpass",
      165,
      0.55,
      0,
      tau
    );
  }
  setAtmosphereState(theme, tod, weather) {
    const changed = this.arenaTheme !== theme || this.timeOfDay !== tod || this.weather !== weather;
    this.arenaTheme = theme;
    this.timeOfDay = tod;
    this.weather = weather;
    if (changed) {
      this.syncAtmosphereGains(0.6);
      if (weather === "storm") {
        this.nextThunderTimer = Math.min(this.nextThunderTimer, 1.8);
      }
      this.nextWildlifeTimer = Math.min(this.nextWildlifeTimer, 2.2);
    }
  }
  /**
   * Drives subtle distant wildlife & storm thunder calls using real simulation elapsed time (freezes when paused).
   */
  tick(dt) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.nextWildlifeTimer -= dt;
    if (this.nextWildlifeTimer <= 0) {
      this.playDistantWildlifeCall();
      const baseWait = this.timeOfDay === "dawn" ? 2.8 + Math.random() * 3.4 : this.timeOfDay === "day" ? 4 + Math.random() * 4.8 : this.timeOfDay === "sunset" ? 4.2 + Math.random() * 4.6 : 5.5 + Math.random() * 6.5;
      this.nextWildlifeTimer = this.weather === "storm" ? baseWait * 1.8 : baseWait;
    }
    if (this.weather === "storm") {
      this.nextThunderTimer -= dt;
      if (this.nextThunderTimer <= 0) {
        this.playDistantThunder();
        this.nextThunderTimer = 6.2 + Math.random() * 7.8;
      }
    }
  }
  playDistantOneShot(buf, gainVal, rateMin, rateMax, lowpassHz) {
    if (this.disposed || this.isPaused || !buf || !this.ctx || !this.masterGain) return;
    if (!this.canPlayOneShot(1)) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = rateMin + Math.random() * (rateMax - rateMin);
    src.playbackRate.setValueAtTime(rate, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(lowpassHz, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, now);
    const hasPan = typeof ctx.createStereoPanner === "function";
    const pan = hasPan ? ctx.createStereoPanner() : null;
    src.connect(lp);
    lp.connect(g);
    if (pan) {
      pan.pan.setValueAtTime((Math.random() - 0.5) * 1.35, now);
      g.connect(pan);
      pan.connect(this.masterGain);
    } else {
      g.connect(this.masterGain);
    }
    src.start(now);
    const nodes = pan ? [lp, g, pan] : [lp, g];
    this.trackOneShot(src, nodes, (buf.duration / rate + 0.15) * 1e3);
  }
  playDistantWildlifeCall() {
    if (this.weather === "storm" || this.weather === "snow") return;
    const theme = this.arenaTheme;
    const tod = this.timeOfDay;
    const isRain = this.weather === "rain";
    if (theme === "fire") {
      if (tod === "day" && !isRain && Math.random() < 0.45) {
        this.playDistantOneShot(this.hawkCallBuffer, 0.055, 0.92, 1.06, 2600);
      }
      return;
    }
    if (tod === "dawn") {
      if (theme === "water" && Math.random() < 0.36) {
        this.playDistantOneShot(this.seaBirdBuffer, 0.068, 0.94, 1.08, 2900);
      } else if (Math.random() < 0.3 && !isRain) {
        this.playDistantOneShot(this.doveCooBuffer, 0.072, 0.96, 1.04, 1800);
      } else if (this.birdSongBuffers.length > 0 && !isRain) {
        const b = this.birdSongBuffers[Math.floor(Math.random() * this.birdSongBuffers.length)];
        this.playDistantOneShot(b, 0.075, 0.92, 1.12, 3400);
      }
    } else if (tod === "day") {
      if ((theme === "earth" || theme === "air") && Math.random() < 0.34 && !isRain) {
        this.playDistantOneShot(this.hawkCallBuffer, 0.062, 0.94, 1.08, 2800);
      } else if (theme === "water" && Math.random() < 0.42) {
        this.playDistantOneShot(this.seaBirdBuffer, 0.065, 0.92, 1.08, 2900);
      } else if (this.birdSongBuffers.length > 0 && !isRain) {
        const b = this.birdSongBuffers[Math.floor(Math.random() * this.birdSongBuffers.length)];
        this.playDistantOneShot(b, 0.068, 0.92, 1.1, 3300);
      }
    } else if (tod === "sunset") {
      if (!isRain && Math.random() < 0.46) {
        this.playDistantOneShot(this.doveCooBuffer, 0.072, 0.95, 1.04, 1800);
      } else if (theme === "water" && Math.random() < 0.35) {
        this.playDistantOneShot(this.seaBirdBuffer, 0.052, 0.92, 1.04, 2500);
      } else if (this.birdSongBuffers.length > 0 && !isRain) {
        const b = this.birdSongBuffers[Math.floor(Math.random() * this.birdSongBuffers.length)];
        this.playDistantOneShot(b, 0.055, 0.9, 1.06, 3e3);
      }
    } else {
      if ((theme === "water" || theme === "training" || isRain) && Math.random() < 0.48) {
        this.playDistantOneShot(this.frogCroakBuffer, 0.064, 0.88, 1.12, 1900);
      } else if (!isRain) {
        this.playDistantOneShot(this.owlHootBuffer, 0.072, 0.94, 1.05, 1650);
      }
    }
  }
  playDistantThunder() {
    if (this.distantThunderBuffers.length === 0) return;
    const buf = this.distantThunderBuffers[Math.floor(Math.random() * this.distantThunderBuffers.length)];
    this.playDistantOneShot(buf, 0.16 + Math.random() * 0.09, 0.88, 1.06, 480);
  }
  /**
   * Ongoing crystalline glass & ice-skate sound while riding Ice Ride (floor skate OR sky ice ride).
   */
  updateIceRideAudio(key, active, blend, speedMs, isSkyRide, iceSegmentCreated, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureIceBuffers(ctx, true, "glide");
    if (!this.iceGlideLoopBuffer) return;
    let voice = this.activeIceRideVoices.get(key);
    const shouldSound = active && blend > 0.03;
    if (!shouldSound && !voice) return;
    const nowMs = performance.now();
    if (voice && shouldSound && !iceSegmentCreated && nowMs - (voice.lastUpdateMs ?? 0) < 54) {
      return;
    }
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (shouldSound && !voice) {
      const now2 = ctx.currentTime;
      const bodySrc = ctx.createBufferSource();
      bodySrc.buffer = this.iceGlideLoopBuffer;
      bodySrc.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(760, now2);
      const edgeFilter = ctx.createBiquadFilter();
      edgeFilter.type = "peaking";
      edgeFilter.frequency.setValueAtTime(3200, now2);
      edgeFilter.Q.setValueAtTime(1.15, now2);
      edgeFilter.gain.setValueAtTime(5.5, now2);
      const lowpassFilter = ctx.createBiquadFilter();
      lowpassFilter.type = "lowpass";
      lowpassFilter.frequency.setValueAtTime(9800, now2);
      const airLp = ctx.createBiquadFilter();
      airLp.type = "lowpass";
      airLp.frequency.setValueAtTime(ac.airLpHz, now2);
      airLp.Q.setValueAtTime(0.42, now2);
      const glideGain = ctx.createGain();
      glideGain.gain.setValueAtTime(1e-4, now2);
      const hasPan = typeof ctx.createStereoPanner === "function";
      const panner = hasPan ? ctx.createStereoPanner() : null;
      bodySrc.connect(hp);
      hp.connect(edgeFilter);
      edgeFilter.connect(lowpassFilter);
      lowpassFilter.connect(airLp);
      airLp.connect(glideGain);
      if (panner) {
        panner.pan.setValueAtTime(ac.pan, now2);
        glideGain.connect(panner);
        panner.connect(master);
      } else {
        glideGain.connect(master);
      }
      bodySrc.start(now2, Math.random() * 1.4);
      voice = {
        started: true,
        wasActive: true,
        glideGain,
        edgeFilter,
        lowpassFilter,
        airLp,
        panner,
        bodySrc,
        nodes: panner ? [hp, edgeFilter, lowpassFilter, airLp, glideGain, panner] : [hp, edgeFilter, lowpassFilter, airLp, glideGain],
        sparkleCooldown: 0,
        shimmerTimer: 0,
        lastUpdateMs: nowMs
      };
      this.activeIceRideVoices.set(key, voice);
      this.playIceCrystalSparkle(isSkyRide ? 0.65 : 0.56, distanceAttenuation, spatial);
    }
    if (!voice) return;
    const now = ctx.currentTime;
    if (!shouldSound) {
      voice.glideGain.gain.setTargetAtTime(1e-4, now, 0.04);
      if (blend <= 0.025) {
        this.stopIceRideVoice(key);
      }
      return;
    }
    voice.lastUpdateMs = nowMs;
    const speedNorm = Math.min(1, speedMs / 8.5);
    const skyMult = isSkyRide ? 1.15 : 1;
    const targetGain = (0.095 + speedNorm * 0.38) * Math.min(1, blend) * skyMult * ac.gain;
    const edgeHz = 2500 + speedNorm * 2200 + (isSkyRide ? 450 : 0);
    const lpHz = 7200 + speedNorm * 4400;
    const rate = (0.88 + speedNorm * 0.34 + (isSkyRide ? 0.06 : 0)) * ac.dopplerRate;
    voice.glideGain.gain.setTargetAtTime(targetGain, now, 0.055);
    voice.edgeFilter.frequency.setTargetAtTime(edgeHz, now, 0.06);
    voice.lowpassFilter.frequency.setTargetAtTime(lpHz, now, 0.06);
    voice.airLp.frequency.setTargetAtTime(ac.airLpHz, now, 0.06);
    voice.bodySrc.playbackRate.setTargetAtTime(rate, now, 0.055);
    if (voice.panner) {
      const sway = spatial ? 0 : Math.sin(now * 3.1) * 0.18 * speedNorm;
      voice.panner.pan.setTargetAtTime(Math.max(-0.94, Math.min(0.94, ac.pan + sway)), now, 0.05);
    }
    if (iceSegmentCreated) {
      this.playIceCrystalSparkle(0.32 + speedNorm * 0.34, distanceAttenuation, spatial);
    }
  }
  playIceCrystalSparkle(intensity, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused || this.iceCrystalSparkleBuffers.length === 0) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSparkleMs < 75) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastSparkleMs = nowMs;
    const now = ctx.currentTime;
    const buf = this.iceCrystalSparkleBuffers[Math.floor(Math.random() * this.iceCrystalSparkleBuffers.length)];
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (0.94 + Math.random() * 0.16) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.62, intensity * 0.62), now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 12200);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.08) * 1e3);
  }
  stopIceRideVoice(key) {
    const voice = this.activeIceRideVoices.get(key);
    if (!voice) return;
    this.activeIceRideVoices.delete(key);
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.glideGain.gain.value);
      voice.glideGain.gain.cancelScheduledValues(now);
      voice.glideGain.gain.setValueAtTime(curG, now);
      voice.glideGain.gain.linearRampToValueAtTime(1e-4, now + 0.07);
      voice.bodySrc.stop(now + 0.085);
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 140);
  }
  /**
   * Subtle, natural footsteps for stone, earth, snow crunch, or shallow puddle steps (deliberately balanced at realistic outdoor loudness).
   */
  triggerFootstep(surface, intensity = 0.7, isLeftFoot = false, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFootstepMs < 80) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureFootstepBuffers(ctx, true);
    const variants = this.footstepBuffers[surface];
    if (!variants || variants.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastFootstepMs = nowMs;
    const now = ctx.currentTime;
    const buf = variants[this.footstepVariantIndex % variants.length];
    this.footstepVariantIndex = (this.footstepVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = ((isLeftFoot ? 0.96 : 1.03) + (Math.random() - 0.5) * 0.08) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    const vol = Math.max(0.032, Math.min(0.14, intensity * 0.095));
    g.gain.setValueAtTime(vol, now);
    const baseLp = surface === "water" ? 3200 : surface === "snow" ? 2800 : 2100;
    const chain = this.buildSpatialChain(ctx, master, ac, now, baseLp, isLeftFoot ? -0.08 : 0.08);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.08) * 1e3);
  }
  triggerFootLanding(surface, impactSpeed, isHeavyDive = false, distanceAttenuation = 1, spatial) {
    const normImpact = Math.min(1.5, Math.max(0.5, impactSpeed / 5.2) * (isHeavyDive ? 1.3 : 1));
    this.lastFootstepMs = 0;
    this.triggerFootstep(surface, normImpact * 1.28, false, distanceAttenuation, spatial);
  }
  updateMovementAirAudio(params) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const rig = this.movementAirRig;
    if (!ctx || !rig || ctx.state !== "running") return;
    const sprintSpeedNorm = Math.max(0, (params.groundSpeedMs - 4.8) / 5.4);
    const sprintFactor = Math.min(1, Math.max(params.sprintBlend * 0.85, sprintSpeedNorm));
    const dodgeFactor = params.isDodging ? 0.38 : 0;
    let flightFactor = 0;
    const fallSpeedNorm = params.isAirborne && params.verticalSpeedMs < -1 ? Math.min(1, (-params.verticalSpeedMs - 1) / 7.5) : 0;
    if (params.isFlying) {
      const flySpdNorm = Math.min(1, Math.hypot(params.airSpeedMs, params.verticalSpeedMs) / 8.5);
      flightFactor = Math.min(1, 0.2 + flySpdNorm * 0.8);
    } else if (params.isAirborne) {
      const airSpdNorm = Math.min(1, Math.hypot(params.airSpeedMs, params.verticalSpeedMs) / 9.2);
      flightFactor = Math.min(1, airSpdNorm * 0.45 + fallSpeedNorm * 0.45 + params.diveBlend * 0.55);
    }
    const activeEnergy = Math.max(sprintFactor * 0.42, flightFactor, dodgeFactor);
    const isIdle = activeEnergy <= 0.04;
    if (isIdle && this.wasMoveAirIdle) return;
    const nowMs = performance.now();
    if (!isIdle && !this.wasMoveAirIdle && nowMs - this.lastMoveAirUpdateMs < 54) return;
    this.lastMoveAirUpdateMs = nowMs;
    this.wasMoveAirIdle = isIdle;
    const now = ctx.currentTime;
    const masterWindGain = !isIdle ? Math.min(0.28, activeEnergy * 0.26) : 0;
    const hpHz = Math.max(62, 135 - flightFactor * 55 - params.diveBlend * 22);
    const lpHz = Math.min(
      ctx.sampleRate * 0.43,
      950 + sprintFactor * 950 + flightFactor * 2250 + params.diveBlend * 1150 + dodgeFactor * 600
    );
    const flutterDepth = Math.min(0.26, flightFactor * 0.12 + params.diveBlend * 0.15 + sprintFactor * 0.04);
    const flutterHz = 7 + flightFactor * 5 + params.diveBlend * 4.5;
    rig.busGain.gain.setTargetAtTime(masterWindGain, now, 0.07);
    if (!isIdle) {
      rig.airHp.frequency.setTargetAtTime(hpHz, now, 0.075);
      rig.airTiltLp.frequency.setTargetAtTime(lpHz, now, 0.075);
      rig.flutterDepth.gain.setTargetAtTime(flutterDepth, now, 0.08);
      rig.flutterLfo.frequency.setTargetAtTime(flutterHz, now, 0.09);
    }
  }
  playMeleeSwing(kind, comboStep, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastMeleeSwingMs < 45) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureMeleeBuffers(ctx, true);
    const pool = kind === "kick" ? this.meleeKickSwingBuffers : this.meleePunchSwingBuffers;
    if (pool.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastMeleeSwingMs = nowMs;
    const now = ctx.currentTime;
    const buf = pool[this.meleeVariantIndex % pool.length];
    this.meleeVariantIndex = (this.meleeVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = ((comboStep >= 2 ? 0.94 : 1.04) + (Math.random() - 0.5) * 0.08) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    const vol = (kind === "kick" ? 0.34 : 0.28) * (1 + Math.min(2, comboStep) * 0.08);
    g.gain.setValueAtTime(vol, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.06) * 1e3);
  }
  playMeleeImpact(kind, comboStep, hitWall, isCounterHit = false, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastMeleeHitMs < 50) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureMeleeBuffers(ctx, true);
    const hitsPool = kind === "kick" ? this.meleeKickHitBuffers : this.meleePunchHitBuffers;
    const buf = hitWall ? this.meleeWallHitBuffer : hitsPool[this.meleeVariantIndex % Math.max(1, hitsPool.length)];
    this.meleeVariantIndex = (this.meleeVariantIndex + 1) % 64;
    if (!buf) return;
    if (!this.canPlayOneShot(2)) return;
    this.lastMeleeHitMs = nowMs;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = ((comboStep >= 3 ? 0.91 : 1) + (Math.random() - 0.5) * 0.08) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    const heavyScale = comboStep >= 3 ? 1.24 : comboStep === 2 ? 1.12 : 1;
    const vol = Math.min(0.72, (kind === "kick" ? 0.46 : 0.38) * heavyScale * (isCounterHit ? 1.18 : 1));
    g.gain.setValueAtTime(vol, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.08) * 1e3);
  }
  updateEarthVoiceSpatial(key, spatial) {
    if (this.disposed || this.isPaused || !spatial) return;
    const voice = this.activeEarthVoices.get(key);
    const ctx = this.ctx;
    if (!voice || voice.stopped || !ctx) return;
    const nowMs = performance.now();
    if (voice.lastSpatialMs && nowMs - voice.lastSpatialMs < 54) return;
    voice.lastSpatialMs = nowMs;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const now = ctx.currentTime;
    voice.spatialGain?.gain.setTargetAtTime(ac.gain, now, 0.045);
    voice.airLp?.frequency.setTargetAtTime(Math.min(4800, ac.airLpHz), now, 0.05);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.045);
    }
    if ("playbackRate" in voice.src) {
      voice.src.playbackRate.setTargetAtTime(
        voice.baseRate * ac.dopplerRate,
        now,
        0.045
      );
    }
  }
  /**
   * Shared Earth Base Ground-Extraction Sound ("collapsing building sound of rocks rising out of the ground").
   */
  playEarthGroundRise(key, intensity = 1, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutEarthMove(key, false);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureEarthBuffers(ctx, true, "rise");
    if (this.earthGroundRiseBuffers.length === 0) return;
    const now = ctx.currentTime;
    const buf = this.earthGroundRiseBuffers[this.earthVariantIndex % this.earthGroundRiseBuffers.length];
    this.earthVariantIndex = (this.earthVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const baseRate = 0.94 + Math.random() * 0.12;
    const rate = baseRate * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const gain = ctx.createGain();
    const amp = Math.max(0.45, Math.min(1.15, intensity)) * 0.72;
    gain.gain.setValueAtTime(1e-4, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.045);
    gain.gain.setValueAtTime(amp, now + 0.55);
    gain.gain.exponentialRampToValueAtTime(1e-4, now + buf.duration / baseRate);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 4800, 0, true);
    src.connect(gain);
    gain.connect(chain.input);
    src.start(now);
    const dur = buf.duration / baseRate;
    const voice = {
      stopAt: now + dur,
      stopped: false,
      gain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate,
      src,
      nodes: [gain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeEarthVoices.get(key) === voice) {
        this.activeEarthVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.1) * 1e3);
    this.activeEarthVoices.set(key, voice);
  }
  /**
   * Small crisp Hung Gar pose swing + boulder throw launch effect when Earth Punch throws the rock.
   */
  triggerEarthThrowSwing(key, intensity = 1, distanceAttenuation = 1, spatial) {
    const voice = this.activeEarthVoices.get(key);
    const ctx = this.ctx;
    if (voice && !voice.stopped && ctx) {
      const now = ctx.currentTime;
      try {
        const curG = Math.max(1e-4, voice.gain.gain.value);
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setValueAtTime(curG, now);
        voice.gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.18);
      } catch {
      }
    }
    this.playMeleeSwing(
      "punch",
      2,
      distanceAttenuation * Math.min(1.1, 0.8 + intensity * 0.25),
      spatial
    );
  }
  /**
   * Heavy Earthbending bedrock foot-stomp (Earth Wall & Earth Quake initiation).
   */
  triggerEarthStomp(intensity = 1, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureEarthBuffers(ctx, true, "stomp");
    if (!this.earthStompBuffer) return;
    if (!this.canPlayOneShot(1)) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.earthStompBuffer;
    const rate = (0.94 + Math.random() * 0.12) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(1.12, 0.94 * intensity), now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 9200);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (this.earthStompBuffer.duration / rate + 0.08) * 1e3);
  }
  /**
   * Individual erupting stone spike crack/heave for sequential Earth Quake (leg2), paired with a high-intensity traveling fissure bed.
   */
  triggerEarthQuakeSpike(spikeIndex, totalSpikes, intensity = 1, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (spikeIndex > 0 && nowMs - this.lastQuakeSpikeMs < 42) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureEarthBuffers(ctx, true, "quake");
    if (this.earthQuakeSpikeBuffers.length === 0) return;
    const now = ctx.currentTime;
    if (spikeIndex === 0 && this.earthQuakeTravelBuffer && this.canPlayOneShot(1)) {
      const tSrc = ctx.createBufferSource();
      tSrc.buffer = this.earthQuakeTravelBuffer;
      tSrc.playbackRate.setValueAtTime(ac.dopplerRate, now);
      const tShelf = ctx.createBiquadFilter();
      tShelf.type = "lowshelf";
      tShelf.frequency.setValueAtTime(145, now);
      tShelf.gain.setValueAtTime(4, now);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(Math.min(1.08, 0.92 * intensity), now);
      const tChain = this.buildSpatialChain(ctx, master, ac, now, 3100);
      tSrc.connect(tShelf);
      tShelf.connect(tGain);
      tGain.connect(tChain.input);
      tSrc.start(now);
      this.trackOneShot(
        tSrc,
        [tShelf, tGain, ...tChain.nodes],
        (this.earthQuakeTravelBuffer.duration + 0.1) * 1e3
      );
    }
    if (!this.canPlayOneShot(spikeIndex === 0 ? 1 : 0)) return;
    this.lastQuakeSpikeMs = nowMs;
    const buf = this.earthQuakeSpikeBuffers[(spikeIndex + this.earthVariantIndex) % this.earthQuakeSpikeBuffers.length];
    this.earthVariantIndex = (this.earthVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const prog = totalSpikes > 1 ? spikeIndex / (totalSpikes - 1) : 0;
    const rate = (1.1 - prog * 0.24 + (Math.random() - 0.5) * 0.04) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.setValueAtTime(155, now);
    lowShelf.gain.setValueAtTime(4.5, now);
    const g = ctx.createGain();
    const isFinale = spikeIndex >= totalSpikes - 1;
    const seqContour = isFinale ? 1.24 : 0.88 + Math.sin(prog * Math.PI) * 0.26 - prog * 0.1;
    g.gain.setValueAtTime(Math.min(1.22, 1.02 * intensity * seqContour), now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 7600 - prog * 1800);
    src.connect(lowShelf);
    lowShelf.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [lowShelf, g, ...chain.nodes], (buf.duration / rate + 0.08) * 1e3);
  }
  /**
   * Heavy, high-intensity Bricks, Concrete Blocks & Giant Boulders shattering apart on Earth Punch / Barrage / Wall impact.
   */
  triggerEarthBoulderSmash(intensity = 1, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastEarthBreakMs < 60) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureEarthBuffers(ctx, true, "break");
    if (this.earthRockBreakBuffers.length === 0) return;
    if (!this.canPlayOneShot(2)) return;
    this.lastEarthBreakMs = nowMs;
    const now = ctx.currentTime;
    const buf = this.earthRockBreakBuffers[this.earthVariantIndex % this.earthRockBreakBuffers.length];
    this.earthVariantIndex = (this.earthVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (0.89 + Math.random() * 0.18) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.setValueAtTime(145, now);
    lowShelf.gain.setValueAtTime(4.2, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(1.24, 1.08 * intensity), now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 7800);
    src.connect(lowShelf);
    lowShelf.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [lowShelf, g, ...chain.nodes], (buf.duration / rate + 0.1) * 1e3);
  }
  cutEarthMove(key, spawnDebrisSnap = true, spatial) {
    const voice = this.activeEarthVoices.get(key);
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    this.activeEarthVoices.delete(key);
    if (voice.timerId !== null) {
      window.clearTimeout(voice.timerId);
      voice.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.gain.gain.value);
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(curG, now);
      voice.gain.gain.linearRampToValueAtTime(1e-4, now + 0.04);
      voice.src.stop(now + 0.055);
    } catch {
    }
    if (spawnDebrisSnap && this.masterGain && this.meleeWallHitBuffer) {
      this.playMeleeImpact("punch", 1, true, false, 0.55, spatial);
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 100);
  }
  /**
   * Ongoing stone-grinding rock-ride audio for Normal Rock Surf and Hold Mountain Ride,
   * kept at decreased background ride loudness so combat & bursts stay crisp.
   */
  updateEarthRideAudio(key, active, isMountainRide, blend, speedMs, verticalVy = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureEarthBuffers(ctx, true, "ride");
    if (!this.earthRideLoopBuffer) return;
    let voice = this.activeEarthRideVoices.get(key);
    const shouldSound = active && blend > 0.03;
    if (!shouldSound && !voice) return;
    const nowMs = performance.now();
    if (voice && shouldSound && voice.lastUpdateMs && nowMs - voice.lastUpdateMs < 54) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (shouldSound && !voice) {
      const now2 = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.earthRideLoopBuffer;
      src.loop = true;
      const rumbleShelf = ctx.createBiquadFilter();
      rumbleShelf.type = "lowshelf";
      rumbleShelf.frequency.setValueAtTime(145, now2);
      rumbleShelf.gain.setValueAtTime(2.5, now2);
      const bodyLp = ctx.createBiquadFilter();
      bodyLp.type = "lowpass";
      bodyLp.frequency.setValueAtTime(1250, now2);
      bodyLp.Q.setValueAtTime(0.65, now2);
      const airLp = ctx.createBiquadFilter();
      airLp.type = "lowpass";
      airLp.frequency.setValueAtTime(ac.airLpHz, now2);
      airLp.Q.setValueAtTime(0.42, now2);
      const glideGain = ctx.createGain();
      glideGain.gain.setValueAtTime(1e-4, now2);
      const hasPan = typeof ctx.createStereoPanner === "function";
      const panner = hasPan ? ctx.createStereoPanner() : null;
      src.connect(rumbleShelf);
      rumbleShelf.connect(bodyLp);
      bodyLp.connect(airLp);
      airLp.connect(glideGain);
      if (panner) {
        panner.pan.setValueAtTime(ac.pan, now2);
        glideGain.connect(panner);
        panner.connect(master);
      } else {
        glideGain.connect(master);
      }
      src.start(now2, Math.random() * 1.4);
      voice = {
        glideGain,
        bodyLp,
        airLp,
        rumbleShelf,
        panner,
        src,
        nodes: panner ? [rumbleShelf, bodyLp, airLp, glideGain, panner] : [rumbleShelf, bodyLp, airLp, glideGain]
      };
      this.activeEarthRideVoices.set(key, voice);
    }
    if (!voice) return;
    const now = ctx.currentTime;
    if (!shouldSound) {
      voice.lastUpdateMs = 0;
      voice.glideGain.gain.setTargetAtTime(1e-4, now, 0.05);
      if (blend <= 0.025) {
        this.stopEarthRideVoice(key);
      }
      return;
    }
    voice.lastUpdateMs = nowMs;
    const speedNorm = Math.min(1, speedMs / 8);
    const vertNorm = isMountainRide ? Math.min(1, Math.abs(verticalVy) / 5.5) : 0;
    const moveEnergy = Math.min(1, Math.max(speedNorm, vertNorm * 0.85));
    const targetGain = (isMountainRide ? 0.052 + moveEnergy * 0.16 : 0.044 + speedNorm * 0.14) * Math.min(1, blend) * ac.gain;
    const lpHz = 640 + speedNorm * 1450 + vertNorm * 720;
    const vertRateBias = isMountainRide ? verticalVy > 0.45 ? 0.09 : verticalVy < -0.45 ? -0.11 : 0 : 0;
    const rate = Math.max(0.72, Math.min(1.22, 0.88 + speedNorm * 0.22 + vertRateBias)) * ac.dopplerRate;
    voice.glideGain.gain.setTargetAtTime(targetGain, now, 0.06);
    voice.bodyLp.frequency.setTargetAtTime(lpHz, now, 0.065);
    voice.airLp.frequency.setTargetAtTime(ac.airLpHz, now, 0.06);
    voice.src.playbackRate.setTargetAtTime(rate, now, 0.055);
    if (voice.panner) {
      const sway = spatial ? 0 : Math.sin(now * 2.4) * 0.14 * moveEnergy;
      voice.panner.pan.setTargetAtTime(Math.max(-0.94, Math.min(0.94, ac.pan + sway)), now, 0.05);
    }
  }
  stopEarthRideVoice(key) {
    const voice = this.activeEarthRideVoices.get(key);
    if (!voice) return;
    this.activeEarthRideVoices.delete(key);
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.glideGain.gain.value);
      voice.glideGain.gain.cancelScheduledValues(now);
      voice.glideGain.gain.setValueAtTime(curG, now);
      voice.glideGain.gain.linearRampToValueAtTime(1e-4, now + 0.065);
      voice.src.stop(now + 0.08);
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 140);
  }
  updateAirVoiceSpatial(key, spatial) {
    if (this.disposed || this.isPaused || !spatial) return;
    const voice = this.activeAirVoices.get(key);
    const ctx = this.ctx;
    if (!voice || voice.stopped || !ctx) return;
    const nowMs = performance.now();
    if (voice.lastSpatialMs && nowMs - voice.lastSpatialMs < 54) return;
    voice.lastSpatialMs = nowMs;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const now = ctx.currentTime;
    voice.spatialGain?.gain.setTargetAtTime(ac.gain, now, 0.045);
    voice.airLp?.frequency.setTargetAtTime(ac.airLpHz, now, 0.05);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.045);
    }
    const primary = voice.sources[0];
    if (primary && "playbackRate" in primary) {
      primary.playbackRate.setTargetAtTime(
        voice.baseRate * ac.dopplerRate,
        now,
        0.045
      );
    }
  }
  /**
   * Smooth, flowing wind barrier sound for Airbending Flow Shield (leg1).
   */
  playAirFlowShield(key, durationSec = 4, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutAirVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.openAirWindBuffer) return;
    const now = ctx.currentTime;
    const dur = Math.max(1.2, durationSec);
    const src = ctx.createBufferSource();
    src.buffer = this.openAirWindBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(140, now);
    hp.Q.setValueAtTime(0.45, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(880, now);
    lp.frequency.linearRampToValueAtTime(1450 + charge * 250, now + 0.55);
    lp.frequency.setValueAtTime(1250 + charge * 200, now + dur - 0.5);
    lp.frequency.linearRampToValueAtTime(620, now + dur);
    lp.Q.setValueAtTime(0.48, now);
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.72, now);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.24, now);
    const masterGain = ctx.createGain();
    const peakAmp = 0.21 + charge * 0.07;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(peakAmp * 0.55, now + 0.42);
    masterGain.gain.linearRampToValueAtTime(peakAmp, now + 0.65);
    masterGain.gain.setValueAtTime(peakAmp * 0.92, Math.max(now + 0.7, now + dur - 0.5));
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    if (chain.panner) {
      lfo.connect(lfoDepth);
      lfoDepth.connect(chain.panner.pan);
    }
    src.start(now, Math.random() * 2);
    src.stop(now + dur + 0.04);
    lfo.start(now);
    lfo.stop(now + dur + 0.04);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [src, lfo],
      nodes: [hp, lp, lfoDepth, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeAirVoices.get(key) === voice) {
        this.activeAirVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.14) * 1e3);
    this.activeAirVoices.set(key, voice);
  }
  /**
   * Smooth palm intake air-flow sound when Air Shot (hand1) starts drawing air in before firing.
   */
  playAirShotWindup(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutAirVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.openAirWindBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.05;
    const src = ctx.createBufferSource();
    src.buffer = this.openAirWindBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(160, now);
    hp.frequency.linearRampToValueAtTime(420, now + 0.9);
    hp.Q.setValueAtTime(0.42, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(680, now);
    lp.frequency.exponentialRampToValueAtTime(2500 + charge * 650, now + 0.9);
    lp.Q.setValueAtTime(0.55, now);
    const masterGain = ctx.createGain();
    const peakAmp = 0.24 + charge * 0.09;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(peakAmp, now + 0.85);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 2);
    src.stop(now + dur + 0.03);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [src],
      nodes: [hp, lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeAirVoices.get(key) === voice) {
        this.activeAirVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.12) * 1e3);
    this.activeAirVoices.set(key, voice);
  }
  /**
   * Fires the crisp Compressed Wind Shot sound right when Air Shot (hand1) releases off the palm.
   */
  triggerAirShotRelease(key, charge = 0, distanceAttenuation = 1, spatial) {
    this.cutAirVoice(key);
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.airShotReleaseBuffer) return;
    if (!this.canPlayOneShot(1)) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.airShotReleaseBuffer;
    const baseRate = 1.06 - charge * 0.14 + (Math.random() - 0.5) * 0.05;
    const rate = baseRate * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.52 + charge * 0.18, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (this.airShotReleaseBuffer.duration / rate + 0.08) * 1e3);
  }
  /**
   * Gathering swirling air-flow funnel buildup before releasing Air Tornado (hand2).
   */
  playAirTornadoBuild(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutAirVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.openAirWindBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.5;
    const src = ctx.createBufferSource();
    src.buffer = this.openAirWindBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(115, now);
    hp.Q.setValueAtTime(0.4, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(2150 - charge * 350, now + 1.3);
    lp.Q.setValueAtTime(0.5, now);
    const masterGain = ctx.createGain();
    const peakAmp = 0.25 + charge * 0.12;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(peakAmp, now + 1.25);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 2);
    src.stop(now + dur + 0.04);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [src],
      nodes: [hp, lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeAirVoices.get(key) === voice) {
        this.activeAirVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.12) * 1e3);
    this.activeAirVoices.set(key, voice);
  }
  /**
   * Launches the strong rushing Tornado wind cyclone whose tone scales high (uncharged) to low/deep (full charge).
   */
  triggerAirTornadoLoop(key, charge = 0, durationSec = 4, distanceAttenuation = 1, spatial) {
    this.cutAirVoice(key);
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.airTornadoLoopBuffer) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const dur = Math.max(1.8, durationSec);
    const src = ctx.createBufferSource();
    src.buffer = this.airTornadoLoopBuffer;
    src.loop = true;
    const baseRate = 1.24 - c * 0.48;
    src.playbackRate.setValueAtTime(baseRate * ac.dopplerRate, now);
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.setValueAtTime(155, now);
    lowShelf.gain.setValueAtTime(c * 5.2, now);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(215 - c * 140, now);
    hp.Q.setValueAtTime(0.4, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(3550 - c * 1750, now);
    lp.Q.setValueAtTime(0.45, now);
    const masterGain = ctx.createGain();
    const peakAmp = 0.36 + c * 0.22;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(peakAmp, now + 0.14);
    masterGain.gain.setValueAtTime(peakAmp * 0.94, Math.max(now + 0.2, now + dur - 0.65));
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500, 0, true);
    src.connect(lowShelf);
    lowShelf.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 1.2);
    src.stop(now + dur + 0.05);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate,
      lp,
      sources: [src],
      nodes: [lowShelf, hp, lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeAirVoices.get(key) === voice) {
        this.activeAirVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.14) * 1e3);
    this.activeAirVoices.set(key, voice);
  }
  /**
   * Air Vortex / 360 Push (leg2): Fires the punch swing whip immediately at trigger alongside flowing air -> radial wind push.
   */
  playAirVortexPush(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutAirVoice(key);
    this.playMeleeSwing("punch", 1, distanceAttenuation * 0.95, spatial);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureAirBuffers(ctx);
    if (!this.openAirWindBuffer || !this.airPushGustBuffer) return;
    const now = ctx.currentTime;
    const pushReleaseTime = now + 0.66;
    const dur = 1.62;
    const flowSrc = ctx.createBufferSource();
    flowSrc.buffer = this.openAirWindBuffer;
    flowSrc.loop = true;
    flowSrc.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(135, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(780, now);
    lp.frequency.linearRampToValueAtTime(1950 + charge * 400, pushReleaseTime);
    lp.frequency.exponentialRampToValueAtTime(620, now + dur);
    const masterGain = ctx.createGain();
    const flowAmp = 0.24 + charge * 0.08;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(flowAmp, now + 0.12);
    masterGain.gain.setValueAtTime(flowAmp, pushReleaseTime);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    flowSrc.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    const gustSrc = ctx.createBufferSource();
    gustSrc.buffer = this.airPushGustBuffer;
    const rate = (1.02 - charge * 0.1) * ac.dopplerRate;
    gustSrc.playbackRate.setValueAtTime(rate, pushReleaseTime);
    const gustGain = ctx.createGain();
    gustGain.gain.setValueAtTime(0.36 + charge * 0.14, pushReleaseTime);
    gustSrc.connect(gustGain);
    gustGain.connect(chain.input);
    flowSrc.start(now, Math.random() * 2);
    flowSrc.stop(now + dur + 0.04);
    gustSrc.start(pushReleaseTime);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [flowSrc, gustSrc],
      nodes: [hp, lp, masterGain, gustGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeAirVoices.get(key) === voice) {
        this.activeAirVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.16) * 1e3);
    this.activeAirVoices.set(key, voice);
  }
  /**
   * Soft-to-medium punch-character air impact when Air Shot, Tornado, or Air Push connects.
   */
  playAirImpact(intensity = 0.7, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastAirImpactMs < 60) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureMeleeBuffers(ctx, true);
    if (this.meleePunchHitBuffers.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastAirImpactMs = nowMs;
    const now = ctx.currentTime;
    const buf = this.meleePunchHitBuffers[this.airVariantIndex % this.meleePunchHitBuffers.length];
    this.airVariantIndex = (this.airVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (0.96 + (Math.random() - 0.5) * 0.08) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    const amp = Math.min(0.35, 0.2 + Math.max(0, Math.min(1, intensity)) * 0.13);
    g.gain.setValueAtTime(amp, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 1450);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.08) * 1e3);
  }
  cutAirVoice(key) {
    const voice = this.activeAirVoices.get(key);
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    this.activeAirVoices.delete(key);
    if (voice.timerId !== null) {
      window.clearTimeout(voice.timerId);
      voice.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.masterGain.gain.value);
      voice.masterGain.gain.cancelScheduledValues(now);
      voice.masterGain.gain.setValueAtTime(curG, now);
      voice.masterGain.gain.linearRampToValueAtTime(1e-4, now + 0.045);
      for (const s of voice.sources) {
        try {
          s.stop(now + 0.06);
        } catch {
        }
      }
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 110);
  }
  /**
   * Continuous ongoing smooth air-flow loop for Air Scooter (normal) and Weightless Air Flight (hold).
   */
  updateAirRideAudio(key, active, isFlight, blend, speedMs, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureAirBuffers(ctx);
    if (!this.openAirWindBuffer) return;
    let voice = this.activeAirRideVoices.get(key);
    const shouldSound = active && blend > 0.03;
    if (!shouldSound && !voice) return;
    const nowMs = performance.now();
    if (voice && shouldSound && voice.lastUpdateMs && nowMs - voice.lastUpdateMs < 54) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (shouldSound && !voice) {
      const now2 = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.openAirWindBuffer;
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(140, now2);
      hp.Q.setValueAtTime(0.38, now2);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1050, now2);
      lp.Q.setValueAtTime(0.42, now2);
      const airLp = ctx.createBiquadFilter();
      airLp.type = "lowpass";
      airLp.frequency.setValueAtTime(ac.airLpHz, now2);
      airLp.Q.setValueAtTime(0.42, now2);
      const flowGain = ctx.createGain();
      flowGain.gain.setValueAtTime(1e-4, now2);
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(isFlight ? 0.65 : 1.8, now2);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.18, now2);
      const hasPan = typeof ctx.createStereoPanner === "function";
      const panner = hasPan ? ctx.createStereoPanner() : null;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(airLp);
      airLp.connect(flowGain);
      if (panner) {
        panner.pan.setValueAtTime(ac.pan, now2);
        lfo.connect(lfoDepth);
        lfoDepth.connect(panner.pan);
        flowGain.connect(panner);
        panner.connect(master);
      } else {
        flowGain.connect(master);
      }
      src.start(now2, Math.random() * 2);
      lfo.start(now2);
      voice = {
        flowGain,
        hp,
        lp,
        airLp,
        panner,
        lfo,
        lfoDepth,
        src,
        nodes: panner ? [hp, lp, airLp, flowGain, panner, lfoDepth] : [hp, lp, airLp, flowGain, lfoDepth]
      };
      this.activeAirRideVoices.set(key, voice);
    }
    if (!voice) return;
    const now = ctx.currentTime;
    if (!shouldSound) {
      voice.lastUpdateMs = 0;
      voice.flowGain.gain.setTargetAtTime(1e-4, now, 0.05);
      if (blend <= 0.025) {
        this.stopAirRideVoice(key);
      }
      return;
    }
    voice.lastUpdateMs = nowMs;
    const speedNorm = Math.min(1, speedMs / 9);
    const targetGain = (isFlight ? 0.095 + speedNorm * 0.14 : 0.085 + speedNorm * 0.13) * Math.min(1, blend) * ac.gain;
    const hpHz = isFlight ? 120 + speedNorm * 65 : 165 + speedNorm * 95;
    const lpHz = isFlight ? 920 + speedNorm * 1350 : 1080 + speedNorm * 1200;
    voice.flowGain.gain.setTargetAtTime(targetGain, now, 0.055);
    voice.hp.frequency.setTargetAtTime(hpHz, now, 0.06);
    voice.lp.frequency.setTargetAtTime(lpHz, now, 0.06);
    voice.airLp.frequency.setTargetAtTime(ac.airLpHz, now, 0.06);
    voice.src.playbackRate.setTargetAtTime(ac.dopplerRate, now, 0.055);
    voice.lfo.frequency.setTargetAtTime(isFlight ? 0.65 + speedNorm * 0.45 : 1.7 + speedNorm * 1.4, now, 0.08);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.05);
    }
  }
  stopAirRideVoice(key) {
    const voice = this.activeAirRideVoices.get(key);
    if (!voice) return;
    this.activeAirRideVoices.delete(key);
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.flowGain.gain.value);
      voice.flowGain.gain.cancelScheduledValues(now);
      voice.flowGain.gain.setValueAtTime(curG, now);
      voice.flowGain.gain.linearRampToValueAtTime(1e-4, now + 0.065);
      voice.src.stop(now + 0.08);
      voice.lfo.stop(now + 0.08);
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 140);
  }
  updateFireVoiceSpatial(key, spatial) {
    if (this.disposed || this.isPaused || !spatial) return;
    const voice = this.activeFireVoices.get(key);
    const ctx = this.ctx;
    if (!voice || voice.stopped || !ctx) return;
    const nowMs = performance.now();
    if (voice.lastSpatialMs && nowMs - voice.lastSpatialMs < 54) return;
    voice.lastSpatialMs = nowMs;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const now = ctx.currentTime;
    voice.spatialGain?.gain.setTargetAtTime(ac.gain, now, 0.045);
    voice.airLp?.frequency.setTargetAtTime(ac.airLpHz, now, 0.05);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.045);
    }
    const primary = voice.sources[0];
    if (primary && "playbackRate" in primary && (voice.rateRampEndAt === void 0 || now >= voice.rateRampEndAt)) {
      primary.playbackRate.setTargetAtTime(
        voice.baseRate * ac.dopplerRate,
        now,
        0.045
      );
    }
  }
  /**
   * Fire Flamethrower Stream (hand1):
   * Air-like pressurized gas intake (0..0.31s) -> ignition blast + roaring high-pressure flame jet (0.31..1.48s).
   */
  playFireStream(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "stream");
    if (!this.fireRoarLoopBuffer || this.fireBlastBuffers.length === 0) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const igniteTime = now + 0.31;
    const dur = 1.56;
    const baseRate = 1.06 - c * 0.16;
    const roarSrc = ctx.createBufferSource();
    roarSrc.buffer = this.fireRoarLoopBuffer;
    roarSrc.loop = true;
    roarSrc.playbackRate.setValueAtTime(baseRate * ac.dopplerRate, now);
    const pressureShelf = ctx.createBiquadFilter();
    pressureShelf.type = "lowshelf";
    pressureShelf.frequency.setValueAtTime(175, now);
    pressureShelf.gain.setValueAtTime(2 + c * 3.5, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(620, now);
    lp.frequency.exponentialRampToValueAtTime(1950, igniteTime);
    lp.frequency.setValueAtTime(2700 + c * 1050, igniteTime + 0.04);
    lp.frequency.setValueAtTime(2450 + c * 950, now + dur - 0.25);
    lp.frequency.exponentialRampToValueAtTime(520, now + dur);
    lp.Q.setValueAtTime(0.55, now);
    const masterGain = ctx.createGain();
    const prepAmp = 0.14 + c * 0.06;
    const jetAmp = 0.38 + c * 0.14;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(prepAmp, igniteTime - 0.02);
    masterGain.gain.linearRampToValueAtTime(jetAmp, igniteTime + 0.035);
    masterGain.gain.setValueAtTime(jetAmp * 0.94, now + dur - 0.26);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500, 0, true);
    roarSrc.connect(pressureShelf);
    pressureShelf.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    const blastBuf = this.fireBlastBuffers[this.fireVariantIndex % this.fireBlastBuffers.length];
    this.fireVariantIndex = (this.fireVariantIndex + 1) % 64;
    const blastSrc = ctx.createBufferSource();
    blastSrc.buffer = blastBuf;
    blastSrc.playbackRate.setValueAtTime((1.04 - c * 0.16) * ac.dopplerRate, igniteTime);
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(0.4 + c * 0.16, igniteTime);
    blastSrc.connect(blastGain);
    blastGain.connect(chain.input);
    roarSrc.start(now, Math.random() * 1.4);
    roarSrc.stop(now + dur + 0.04);
    blastSrc.start(igniteTime);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate,
      lp,
      sources: [roarSrc, blastSrc],
      nodes: [pressureShelf, lp, masterGain, blastGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireVoices.get(key) === voice) {
        this.activeFireVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.15) * 1e3);
    this.activeFireVoices.set(key, voice);
  }
  /**
   * Pressurized thermal simmer & intake buildup for 6-Fireball Barrage (hand2) before volley launches.
   */
  playFireBarrageBuild(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "roar");
    if (!this.fireRoarLoopBuffer) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const dur = 1.12;
    const src = ctx.createBufferSource();
    src.buffer = this.fireRoarLoopBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(2150 + c * 450, now + 0.98);
    lp.Q.setValueAtTime(0.55, now);
    const masterGain = ctx.createGain();
    const peakAmp = 0.23 + c * 0.09;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(peakAmp, now + 0.95);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 1.4);
    src.stop(now + dur + 0.03);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [src],
      nodes: [lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireVoices.get(key) === voice) {
        this.activeFireVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.14) * 1e3);
    this.activeFireVoices.set(key, voice);
  }
  /**
   * Fires a crisp pressurized Fire Blast burst (used per fireball launch, spin kick wave, and Special Inferno).
   */
  triggerFireBlast(charge = 0, weightScale = 1, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFireBlastMs < 50) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "blast");
    if (this.fireBlastBuffers.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastFireBlastMs = nowMs;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const buf = this.fireBlastBuffers[this.fireVariantIndex % this.fireBlastBuffers.length];
    this.fireVariantIndex = (this.fireVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = Math.max(0.58, (1.08 - c * 0.24) * weightScale + (Math.random() - 0.5) * 0.06) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    const heavyBoost = weightScale < 0.8 ? 0.18 : 0.04;
    g.gain.setValueAtTime(0.48 + c * 0.2 + heavyBoost, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / rate + 0.1) * 1e3);
  }
  /**
   * Spinning heated flame aura during Double Fire Kick Wave (leg2); each kick swing + blast syncs cleanly at release.
   */
  playFireKickWaveBuild(key, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "roar");
    if (!this.fireRoarLoopBuffer) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const dur = 1.15;
    const src = ctx.createBufferSource();
    src.buffer = this.fireRoarLoopBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(ac.dopplerRate, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(750, now);
    lp.frequency.linearRampToValueAtTime(2150 + c * 400, now + 0.36);
    lp.frequency.linearRampToValueAtTime(2350 + c * 450, now + 0.98);
    lp.frequency.exponentialRampToValueAtTime(620, now + dur);
    const masterGain = ctx.createGain();
    const amp = 0.2 + c * 0.08;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(amp, now + 0.1);
    masterGain.gain.setValueAtTime(amp, now + 0.96);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 1.4);
    src.stop(now + dur + 0.04);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 1,
      lp,
      sources: [src],
      nodes: [lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireVoices.get(key) === voice) {
        this.activeFireVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.14) * 1e3);
    this.activeFireVoices.set(key, voice);
  }
  /**
   * Towering roaring curtain of flames for Fire Shield (leg1):
   * swift draw (0..0.50s) -> ignition blast + roaring crackling flame wall for durationSec.
   */
  playFireShield(key, durationSec = 4.2, charge = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireVoice(key);
    this.playMeleeSwing("punch", 0, distanceAttenuation * 0.8, spatial);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "stream");
    if (!this.fireRoarLoopBuffer || this.fireBlastBuffers.length === 0) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, charge));
    const eruptAt = now + 0.5;
    const dur = Math.max(1.5, durationSec + 0.5);
    const baseRate = 0.98 - c * 0.14;
    const src = ctx.createBufferSource();
    src.buffer = this.fireRoarLoopBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(baseRate * ac.dopplerRate, now);
    const pressureShelf = ctx.createBiquadFilter();
    pressureShelf.type = "lowshelf";
    pressureShelf.frequency.setValueAtTime(165, now);
    pressureShelf.gain.setValueAtTime(3.2 + c * 2.5, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(640, now);
    lp.frequency.exponentialRampToValueAtTime(1950 + c * 650, eruptAt);
    lp.frequency.setValueAtTime(1850 + c * 600, now + dur - 0.55);
    lp.frequency.exponentialRampToValueAtTime(520, now + dur);
    const masterGain = ctx.createGain();
    const prepAmp = 0.12;
    const wallAmp = 0.31 + c * 0.1;
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(prepAmp, eruptAt - 0.03);
    masterGain.gain.linearRampToValueAtTime(wallAmp, eruptAt + 0.05);
    masterGain.gain.setValueAtTime(wallAmp * 0.9, Math.max(eruptAt + 0.1, now + dur - 0.55));
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(pressureShelf);
    pressureShelf.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    const blastBuf = this.fireBlastBuffers[this.fireVariantIndex % this.fireBlastBuffers.length];
    this.fireVariantIndex = (this.fireVariantIndex + 1) % 64;
    const eruptBlast = ctx.createBufferSource();
    eruptBlast.buffer = blastBuf;
    eruptBlast.playbackRate.setValueAtTime((0.86 - c * 0.1) * ac.dopplerRate, eruptAt);
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(0.42 + c * 0.12, eruptAt);
    eruptBlast.connect(blastGain);
    blastGain.connect(chain.input);
    src.start(now, Math.random() * 1.4);
    src.stop(now + dur + 0.05);
    eruptBlast.start(eruptAt);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate,
      lp,
      sources: [src, eruptBlast],
      nodes: [pressureShelf, lp, masterGain, blastGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireVoices.get(key) === voice) {
        this.activeFireVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.15) * 1e3);
    this.activeFireVoices.set(key, voice);
  }
  /**
   * Vacuum thermal flame suction roar for Fire Special Absorb before launching the Absorbed Inferno Fireball.
   */
  playFireSpecialAbsorb(key, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireVoice(key);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "roar");
    if (!this.fireRoarLoopBuffer) return;
    const now = ctx.currentTime;
    const dur = 0.52;
    const src = ctx.createBufferSource();
    src.buffer = this.fireRoarLoopBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(1.12 * ac.dopplerRate, now);
    src.playbackRate.linearRampToValueAtTime(0.82 * ac.dopplerRate, now + 0.42);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(500, now);
    lp.frequency.exponentialRampToValueAtTime(2650, now + 0.42);
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1e-4, now);
    masterGain.gain.linearRampToValueAtTime(0.38, now + 0.4);
    masterGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16e3, 0, true);
    src.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(chain.input);
    src.start(now, Math.random() * 1.4);
    src.stop(now + dur + 0.04);
    const voice = {
      stopAt: now + dur,
      stopped: false,
      masterGain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate: 0.95,
      rateRampEndAt: now + 0.44,
      lp,
      sources: [src],
      nodes: [lp, masterGain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireVoices.get(key) === voice) {
        this.activeFireVoices.delete(key);
      }
      if (!voice.stopped) {
        voice.stopped = true;
        for (const n of voice.nodes) {
          try {
            n.disconnect();
          } catch {
          }
        }
      }
    }, (dur + 0.14) * 1e3);
    this.activeFireVoices.set(key, voice);
  }
  /**
   * Pressurized Fire impact & burn sear (or rapid steam vaporization sizzle when clashing with Water).
   */
  playFireImpact(intensity = 0.75, isSteam = false, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFireImpactMs < 60) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireBuffers(ctx, true, "impact");
    this.ensureOpenAirWindBuffer(ctx);
    const now = ctx.currentTime;
    const ampNorm = Math.max(0.25, Math.min(1.25, intensity));
    if (isSteam) {
      if (!this.openAirWindBuffer) return;
      if (!this.canPlayOneShot(1)) return;
      this.lastFireImpactMs = nowMs;
      const src2 = ctx.createBufferSource();
      src2.buffer = this.openAirWindBuffer;
      src2.playbackRate.setValueAtTime(ac.dopplerRate, now);
      const dur = 0.48;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(1150, now);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(5200, now);
      lp.frequency.exponentialRampToValueAtTime(1750, now + dur);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(1e-4, now);
      g2.gain.linearRampToValueAtTime(0.34 * ampNorm, now + 0.015);
      g2.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      const chain2 = this.buildSpatialChain(ctx, master, ac, now, 16e3);
      src2.connect(hp);
      hp.connect(lp);
      lp.connect(g2);
      g2.connect(chain2.input);
      src2.start(now, Math.random() * 2);
      src2.stop(now + dur + 0.03);
      this.trackOneShot(src2, [hp, lp, g2, ...chain2.nodes], (dur + 0.08) * 1e3);
      return;
    }
    if (this.fireImpactBuffers.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastFireImpactMs = nowMs;
    const buf = this.fireImpactBuffers[this.fireVariantIndex % this.fireImpactBuffers.length];
    this.fireVariantIndex = (this.fireVariantIndex + 1) % 64;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = Math.max(0.76, 1.04 - (ampNorm - 0.5) * 0.14 + (Math.random() - 0.5) * 0.07) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.62, 0.34 + ampNorm * 0.2), now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / Math.max(0.76, rate) + 0.08) * 1e3);
  }
  triggerFireHoverIgnite(intensity = 0.8, distanceAttenuation = 1, spatial) {
    this.triggerFireBlast(
      Math.min(1, intensity * 0.72),
      0.92,
      distanceAttenuation * 0.72,
      spatial
    );
  }
  cutFireVoice(key) {
    const voice = this.activeFireVoices.get(key);
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    this.activeFireVoices.delete(key);
    if (voice.timerId !== null) {
      window.clearTimeout(voice.timerId);
      voice.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.masterGain.gain.value);
      voice.masterGain.gain.cancelScheduledValues(now);
      voice.masterGain.gain.setValueAtTime(curG, now);
      voice.masterGain.gain.linearRampToValueAtTime(1e-4, now + 0.045);
      for (const s of voice.sources) {
        try {
          s.stop(now + 0.06);
        } catch {
        }
      }
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 110);
  }
  /**
   * Continuous pressurized rocket thruster jet loop for Fire Boot Hover (normal) & 4-Nozzle Jet Flight (hold).
   */
  updateFireRideAudio(key, active, isFlight, blend, speedMs, verticalVy = 0, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== "running") return;
    this.ensureFireBuffers(ctx, true, "jet");
    if (!this.fireJetLoopBuffer) return;
    let voice = this.activeFireRideVoices.get(key);
    const shouldSound = active && blend > 0.03;
    if (!shouldSound && !voice) return;
    const nowMs = performance.now();
    if (voice && shouldSound && voice.lastUpdateMs && nowMs - voice.lastUpdateMs < 54) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (shouldSound && !voice) {
      const now2 = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.fireJetLoopBuffer;
      src.loop = true;
      const rumbleShelf = ctx.createBiquadFilter();
      rumbleShelf.type = "lowshelf";
      rumbleShelf.frequency.setValueAtTime(160, now2);
      rumbleShelf.gain.setValueAtTime(isFlight ? 3.5 : 2.2, now2);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1350, now2);
      lp.Q.setValueAtTime(0.5, now2);
      const airLp = ctx.createBiquadFilter();
      airLp.type = "lowpass";
      airLp.frequency.setValueAtTime(ac.airLpHz, now2);
      airLp.Q.setValueAtTime(0.42, now2);
      const thrustGain = ctx.createGain();
      thrustGain.gain.setValueAtTime(1e-4, now2);
      const hasPan = typeof ctx.createStereoPanner === "function";
      const panner = hasPan ? ctx.createStereoPanner() : null;
      src.connect(rumbleShelf);
      rumbleShelf.connect(lp);
      lp.connect(airLp);
      airLp.connect(thrustGain);
      if (panner) {
        panner.pan.setValueAtTime(ac.pan, now2);
        thrustGain.connect(panner);
        panner.connect(master);
      } else {
        thrustGain.connect(master);
      }
      src.start(now2, Math.random() * 1.4);
      voice = {
        thrustGain,
        rumbleShelf,
        lp,
        airLp,
        panner,
        src,
        nodes: panner ? [rumbleShelf, lp, airLp, thrustGain, panner] : [rumbleShelf, lp, airLp, thrustGain]
      };
      this.activeFireRideVoices.set(key, voice);
    }
    if (!voice) return;
    const now = ctx.currentTime;
    if (!shouldSound) {
      voice.lastUpdateMs = 0;
      voice.thrustGain.gain.setTargetAtTime(1e-4, now, 0.05);
      if (blend <= 0.025) {
        this.stopFireRideVoice(key);
      }
      return;
    }
    voice.lastUpdateMs = nowMs;
    const speedNorm = Math.min(1, speedMs / 9);
    const vertBoost = isFlight ? Math.min(1, Math.max(0, verticalVy) / 5.5) : 0;
    const drive = Math.min(1, Math.max(speedNorm, vertBoost * 0.8));
    const targetGain = (isFlight ? 0.11 + drive * 0.16 : 0.085 + drive * 0.13) * Math.min(1, blend) * ac.gain;
    const lpHz = isFlight ? 1250 + drive * 1750 : 980 + drive * 1350;
    const rate = (isFlight ? 0.94 + drive * 0.24 : 1.04 + drive * 0.18) * ac.dopplerRate;
    voice.thrustGain.gain.setTargetAtTime(targetGain, now, 0.055);
    voice.rumbleShelf.gain.setTargetAtTime(isFlight ? 3.5 + drive * 2.2 : 2 + drive * 1.6, now, 0.08);
    voice.lp.frequency.setTargetAtTime(lpHz, now, 0.06);
    voice.airLp.frequency.setTargetAtTime(ac.airLpHz, now, 0.06);
    voice.src.playbackRate.setTargetAtTime(rate, now, 0.055);
    if (voice.panner) {
      const sway = spatial ? 0 : Math.sin(now * 3.1) * 0.09 * drive;
      voice.panner.pan.setTargetAtTime(Math.max(-0.94, Math.min(0.94, ac.pan + sway)), now, 0.05);
    }
  }
  stopFireRideVoice(key) {
    const voice = this.activeFireRideVoices.get(key);
    if (!voice) return;
    this.activeFireRideVoices.delete(key);
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.thrustGain.gain.value);
      voice.thrustGain.gain.cancelScheduledValues(now);
      voice.thrustGain.gain.setValueAtTime(curG, now);
      voice.thrustGain.gain.linearRampToValueAtTime(1e-4, now + 0.065);
      voice.src.stop(now + 0.08);
    } catch {
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 140);
  }
  /**
   * Builds a seamless 3.2s high-voltage ionized electrical arc loop:
   * 120Hz double-rectified transformer plasma hum + dense dielectric corona crackles + sizzling static arcs.
   */
  buildFireTrapArcLoopBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const length = Math.floor(sampleRate * 2);
    const fadeSamples = Math.floor(sampleRate * 0.12);
    const totalLen = length + fadeSamples;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    let seed = 1547340079 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);
    let hpPrevL = 0;
    let hpPrevR = 0;
    let crackEnvL = 0;
    let crackEnvR = 0;
    const w60 = 2 * Math.PI * 60 / sampleRate;
    const w240 = 2 * Math.PI * 240 / sampleRate;
    const cos60 = Math.cos(w60);
    const sin60 = Math.sin(w60);
    const cos240 = Math.cos(w240);
    const sin240 = Math.sin(w240);
    let c60 = 1;
    let s60 = 0;
    let c240 = 1;
    let s240 = 0;
    for (let i = 0; i < totalLen; i++) {
      const rect120 = (s60 < 0 ? -s60 : s60) * 2 - 1;
      const arcBuzz = fastTanh(rect120 * 2.4) * 0.24 + s240 * 0.09;
      if (rand() < 0.011) crackEnvL = 0.5 + rand() * 0.55;
      if (rand() < 0.011) crackEnvR = 0.5 + rand() * 0.55;
      crackEnvL *= 0.992;
      crackEnvR *= 0.992;
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const hissL = wL - hpPrevL * 0.86;
      const hissR = wR - hpPrevR * 0.86;
      hpPrevL = wL;
      hpPrevR = wR;
      const abs60 = s60 < 0 ? -s60 : s60;
      const rectMod = 0.45 + 0.55 * (abs60 * 0.72 + 0.28 * Math.sqrt(abs60));
      rawL[i] = arcBuzz + hissL * rectMod * (0.28 + crackEnvL * 0.95);
      rawR[i] = arcBuzz + hissR * rectMod * (0.28 + crackEnvR * 0.95);
      const n60 = c60 * cos60 - s60 * sin60;
      s60 = c60 * sin60 + s60 * cos60;
      c60 = n60;
      const n240 = c240 * cos240 - s240 * sin240;
      s240 = c240 * sin240 + s240 * cos240;
      c240 = n240;
    }
    for (let s = 0; s < 86; s++) {
      const start = Math.floor(rand() * length);
      const snapLen = Math.floor((4e-3 + rand() * 0.011) * sampleRate);
      if (snapLen < 2) continue;
      const pan = 0.1 + rand() * 0.8;
      const amp = 0.32 + rand() * 0.45;
      const lG = amp * Math.cos(pan * Math.PI * 0.5);
      const rG = amp * Math.sin(pan * Math.PI * 0.5);
      const decMul = Math.exp(-4.5 / snapLen);
      let dec = 1;
      let prev = 0;
      for (let k = 0; k < snapLen; k++) {
        const idx = start + k;
        if (idx >= totalLen) break;
        const w = rand() * 2 - 1;
        const hp = w - prev * 0.88;
        prev = w;
        rawL[idx] += hp * dec * lG;
        rawR[idx] += hp * dec * rG;
        dec *= decMul;
      }
    }
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const u = i / fadeSamples;
        outL[i] = rawL[i] * Math.sin(u * Math.PI * 0.5) + rawL[length + i] * Math.cos(u * Math.PI * 0.5);
        outR[i] = rawR[i] * Math.sin(u * Math.PI * 0.5) + rawR[length + i] * Math.cos(u * Math.PI * 0.5);
      } else {
        outL[i] = rawL[i];
        outR[i] = rawR[i];
      }
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const al = Math.abs(outL[i]);
      const ar = Math.abs(outR[i]);
      if (al > peak) peak = al;
      if (ar > peak) peak = ar;
    }
    const norm = 0.9 / peak * 1.25;
    for (let i = 0; i < length; i++) {
      outL[i] = fastTanh(outL[i] * norm);
      outR[i] = fastTanh(outR[i] * norm);
    }
    return buffer;
  }
  buildFireTrapBoltBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const length = Math.floor(sampleRate * 0.48);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    let seed = 2447688359 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let prev = 0;
    let thump = 0;
    let phase = 0;
    const dt = 1 / sampleRate;
    const crackMul = Math.exp(-62 * dt);
    const bodyMul = Math.exp(-9.5 * dt);
    const sizzleMul = Math.exp(-4.4 / length);
    const tearMul = Math.exp(-7.5 * dt);
    let crackAmp = 1;
    let bodyAmp = 1;
    let sizzleAmp = 1;
    let tearDecay = 1;
    const w120 = 2 * Math.PI * 120 * dt;
    const cos120 = Math.cos(w120);
    const sin120 = Math.sin(w120);
    let c120 = 1;
    let s120 = 0;
    for (let i = 0; i < length; i++) {
      const w = rand() * 2 - 1;
      const hp = w - prev * 0.85;
      prev = w;
      const tearHz = 950 * tearDecay + 120;
      phase += 2 * Math.PI * tearHz * dt;
      thump = thump * 0.92 + w * 0.08;
      const abs120 = s120 < 0 ? -s120 : s120;
      const sizzleTail = hp * sizzleAmp * (0.45 + 0.55 * abs120);
      const sig = Math.sin(phase) * crackAmp * 0.95 + thump * bodyAmp * 1.6 + hp * crackAmp * 1.15 + sizzleTail * 0.65;
      outL[i] = fastTanh(sig * 0.95);
      outR[i] = fastTanh((sig + (rand() - 0.5) * 0.14 * bodyAmp) * 0.95);
      crackAmp *= crackMul;
      bodyAmp *= bodyMul;
      sizzleAmp *= sizzleMul;
      tearDecay *= tearMul;
      const n120 = c120 * cos120 - s120 * sin120;
      s120 = c120 * sin120 + s120 * cos120;
      c120 = n120;
    }
    return buffer;
  }
  buildFireTrapImpactClapBuffer(ctx) {
    const sampleRate = Math.min(ctx.sampleRate, 22050);
    const length = Math.floor(sampleRate * 0.75);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const outL = buffer.getChannelData(0);
    const outR = buffer.getChannelData(1);
    let seed = 3296406809 >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    let lp = 0;
    let prev = 0;
    let p = 0;
    const dt = 1 / sampleRate;
    const pHzMul = Math.exp(-18 * dt);
    const punchMul = Math.exp(-14 * dt);
    const thunderMul = Math.exp(-3.4 / length);
    const z1Mul = Math.exp(-34 * dt);
    const z2Mul = Math.exp(-6.5 * dt);
    let pHzD = 1;
    let punchD = 1;
    let thunderD = 1;
    let z1D = 1;
    let z2D = 1;
    const w120 = 2 * Math.PI * 120 * dt;
    const cos120 = Math.cos(w120);
    const sin120 = Math.sin(w120);
    let c120 = 1;
    let s120 = 0;
    for (let i = 0; i < length; i++) {
      const w = rand() * 2 - 1;
      const hp = w - prev * 0.82;
      prev = w;
      lp = lp * 0.95 + w * 0.05;
      const punchHz = 180 * pHzD + 46;
      p += 2 * Math.PI * punchHz * dt;
      const punch = Math.sin(p) * punchD;
      const thunder = lp * thunderD * 2.4;
      const abs120 = s120 < 0 ? -s120 : s120;
      const zapCrack = hp * (z1D * 1.4 + z2D * 0.55 * (0.4 + 0.6 * abs120));
      const vL = punch * 0.85 + thunder + zapCrack;
      const vR = punch * 0.85 + thunder + zapCrack * (0.88 + rand() * 0.24);
      outL[i] = fastTanh(vL * 0.9);
      outR[i] = fastTanh(vR * 0.9);
      pHzD *= pHzMul;
      punchD *= punchMul;
      thunderD *= thunderMul;
      z1D *= z1Mul;
      z2D *= z2Mul;
      const n120 = c120 * cos120 - s120 * sin120;
      s120 = c120 * sin120 + s120 * cos120;
      c120 = n120;
    }
    return buffer;
  }
  buildVoiceSlotBank(ctx, slotIdx) {
    const profiles = [
      { f0: 158, formantScale: 1, breath: 0.24, grit: 0.14, seedBase: 271136839 },
      { f0: 112, formantScale: 0.86, breath: 0.2, grit: 0.28, seedBase: 541677671 },
      { f0: 222, formantScale: 1.15, breath: 0.26, grit: 0.1, seedBase: 812218503 },
      { f0: 132, formantScale: 0.93, breath: 0.29, grit: 0.32, seedBase: 1082759335 }
    ];
    const prof = profiles[Math.abs(slotIdx) & 3];
    const make = (count, durBase, pitchMul, pitchDrop, f1a, f1b, f2a, f2b, f3, aspiration, seedOffset) => {
      const list = [];
      for (let idx = 0; idx < count; idx++) {
        const pitchVar = pitchMul * (0.95 + idx * 0.045);
        list.push(
          this.buildVoiceUtteranceBuffer(ctx, {
            durSec: durBase * (0.94 + idx * 0.05),
            f0Start: prof.f0 * pitchVar,
            f0End: prof.f0 * pitchVar * pitchDrop,
            f1Start: f1a * prof.formantScale,
            f1End: f1b * prof.formantScale,
            f2Start: f2a * prof.formantScale,
            f2End: f2b * prof.formantScale,
            f3Hz: f3 * prof.formantScale,
            breathMix: Math.min(0.45, prof.breath * aspiration),
            grit: prof.grit,
            seed: prof.seedBase + seedOffset + idx * 9973 >>> 0
          })
        );
      }
      return list;
    };
    return {
      punch: make(2, 0.135, 1.06, 0.82, 660, 520, 1420, 1180, 2600, 1.15, 101),
      kick: make(2, 0.21, 1.14, 0.78, 760, 560, 1680, 1280, 2720, 1.05, 202),
      heavy: make(2, 0.29, 1.18, 0.72, 790, 510, 1520, 1120, 2680, 0.95, 303),
      flip: make(2, 0.115, 1.16, 0.88, 520, 640, 1340, 1580, 2640, 1.35, 404),
      hurtLight: make(2, 0.18, 0.94, 0.68, 430, 320, 1080, 860, 2420, 1.25, 505),
      hurtLaunch: make(2, 0.34, 1.04, 0.62, 690, 410, 1320, 920, 2500, 1.08, 606),
      hurtKo: make(2, 0.52, 0.96, 0.52, 620, 330, 1180, 780, 2360, 1.18, 707)
    };
  }
  buildVoiceUtteranceBuffer(ctx, p) {
    const sampleRate = Math.min(ctx.sampleRate, 16e3);
    const length = Math.max(64, Math.floor(sampleRate * p.durSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const out = buffer.getChannelData(0);
    let seed = p.seed >>> 0;
    const rand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    const twoPiOverSr = 2 * Math.PI / sampleRate;
    const maxW = sampleRate * 0.42;
    const r1 = { x1: 0, x2: 0, y1: 0, y2: 0, b0: 0, b2: 0, a1: 0, a2: 0 };
    const r2 = { x1: 0, x2: 0, y1: 0, y2: 0, b0: 0, b2: 0, a1: 0, a2: 0 };
    const w3 = Math.min(p.f3Hz, maxW) * twoPiOverSr;
    const al3 = Math.sin(w3) / 18;
    const inv3 = 1 / (1 + al3);
    const r3b0 = al3 * inv3;
    const r3b2 = -r3b0;
    const r3a1 = -2 * Math.cos(w3) * inv3;
    const r3a2 = (1 - al3) * inv3;
    let r3x1 = 0;
    let r3x2 = 0;
    let r3y1 = 0;
    let r3y2 = 0;
    let glotPhase = 0;
    let subPhase = 0;
    let prevSrc = 0;
    let prevNoise = 0;
    let jitter = 0;
    const atkLimit = Math.max(2, Math.floor(length * 0.08));
    for (let i = 0; i < length; i++) {
      const u = i / length;
      const dec = Math.max(0, 1 - u);
      const decEnv = dec * Math.sqrt(dec);
      const ampEnv = (i < atkLimit ? Math.sin(i / atkLimit * Math.PI * 0.5) : 1) * decEnv;
      if ((i & 15) === 0) {
        jitter = (rand() - 0.5) * p.grit * 0.08;
        const w1 = Math.min(p.f1Start + (p.f1End - p.f1Start) * u, maxW) * twoPiOverSr;
        const al1 = Math.sin(w1) / 10.4;
        const inv1 = 1 / (1 + al1);
        r1.b0 = al1 * inv1;
        r1.b2 = -r1.b0;
        r1.a1 = -2 * Math.cos(w1) * inv1;
        r1.a2 = (1 - al1) * inv1;
        const w2 = Math.min(p.f2Start + (p.f2End - p.f2Start) * u, maxW) * twoPiOverSr;
        const al2 = Math.sin(w2) / 14.4;
        const inv2 = 1 / (1 + al2);
        r2.b0 = al2 * inv2;
        r2.b2 = -r2.b0;
        r2.a1 = -2 * Math.cos(w2) * inv2;
        r2.a2 = (1 - al2) * inv2;
      }
      const f0 = (p.f0Start + (p.f0End - p.f0Start) * Math.pow(u, 0.72)) * (1 + jitter);
      glotPhase = (glotPhase + f0 / sampleRate) % 1;
      subPhase = (subPhase + f0 * 0.5 / sampleRate) % 1;
      let pulse = 0;
      if (glotPhase < 0.42) {
        pulse = 0.5 * (1 - Math.cos(Math.PI * glotPhase / 0.42));
      } else if (glotPhase < 0.62) {
        pulse = Math.cos((glotPhase - 0.42) / 0.2 * Math.PI * 0.5);
      }
      const subPulse = subPhase < 0.45 ? Math.sin(subPhase / 0.45 * Math.PI) : 0;
      const glottalWave = pulse - 0.28 + (subPulse - 0.2) * p.grit * 0.55;
      const radiated = glottalWave - prevSrc * 0.65;
      prevSrc = glottalWave;
      const w = rand() * 2 - 1;
      const breathNoise = (w - prevNoise * 0.62) * p.breathMix * (1.5 - u * 0.65);
      prevNoise = w;
      const exc = radiated * 0.92 + breathNoise;
      const y1 = r1.b0 * exc + r1.b2 * r1.x2 - r1.a1 * r1.y1 - r1.a2 * r1.y2;
      r1.x2 = r1.x1;
      r1.x1 = exc;
      r1.y2 = r1.y1;
      r1.y1 = y1;
      const y2 = r2.b0 * exc + r2.b2 * r2.x2 - r2.a1 * r2.y1 - r2.a2 * r2.y2;
      r2.x2 = r2.x1;
      r2.x1 = exc;
      r2.y2 = r2.y1;
      r2.y1 = y2;
      const y3 = r3b0 * exc + r3b2 * r3x2 - r3a1 * r3y1 - r3a2 * r3y2;
      r3x2 = r3x1;
      r3x1 = exc;
      r3y2 = r3y1;
      r3y1 = y3;
      out[i] = (y1 * 0.72 + y2 * 0.44 + y3 * 0.22 + breathNoise * 0.24) * ampEnv;
    }
    let peak = 1e-3;
    for (let i = 0; i < length; i++) {
      const a = Math.abs(out[i]);
      if (a > peak) peak = a;
    }
    const norm = 0.88 / peak * 1.15;
    for (let i = 0; i < length; i++) {
      out[i] = fastTanh(out[i] * norm);
    }
    return buffer;
  }
  updateFireTrapSpatial(key, spatial) {
    if (this.disposed || this.isPaused || !spatial) return;
    const voice = this.activeFireTrapVoices.get(key);
    const ctx = this.ctx;
    if (!voice || voice.stopped || !ctx) return;
    const nowMs = performance.now();
    if (voice.lastSpatialMs && nowMs - voice.lastSpatialMs < 54) return;
    voice.lastSpatialMs = nowMs;
    const ac = this.computeSpatialAcoustics(spatial, 1);
    const now = ctx.currentTime;
    voice.spatialGain?.gain.setTargetAtTime(ac.gain, now, 0.045);
    voice.airLp?.frequency.setTargetAtTime(ac.airLpHz, now, 0.05);
    if (voice.panner) {
      voice.panner.pan.setTargetAtTime(ac.pan, now, 0.045);
    }
    const primary = voice.sources[0];
    if (primary && "playbackRate" in primary && (voice.rateRampEndAt === void 0 || now >= voice.rateRampEndAt)) {
      primary.playbackRate.setTargetAtTime(
        voice.baseRate * ac.dopplerRate,
        now,
        0.045
      );
    }
  }
  /**
   * Stage 1A Fire Trap Audio: Yin-Yang High-Voltage Electrical Charge between hands (1.38s ramp).
   */
  playFireTrapCharge(key, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireTrapVoice(key, false);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireTrapBuffers(ctx);
    if (!this.fireTrapArcLoopBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.48;
    const baseRate = 1.07;
    const src = ctx.createBufferSource();
    src.buffer = this.fireTrapArcLoopBuffer;
    src.loop = true;
    src.playbackRate.setValueAtTime(0.86 * ac.dopplerRate, now);
    src.playbackRate.linearRampToValueAtTime(1.28 * ac.dopplerRate, now + dur);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + dur);
    bp.Q.setValueAtTime(1.2, now);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(8600, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(1e-4, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.16);
    gain.gain.linearRampToValueAtTime(0.56, now + dur - 0.06);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 16500, 0, true);
    src.connect(bp);
    bp.connect(lp);
    lp.connect(gain);
    gain.connect(chain.input);
    src.start(now, Math.random() * 1.6);
    const voice = {
      stopped: false,
      masterGain: gain,
      spatialGain: chain.spatialGain,
      airLp: chain.airLp,
      panner: chain.panner,
      baseRate,
      rateRampEndAt: now + dur + 0.02,
      bp,
      lp,
      sources: [src],
      nodes: [bp, lp, gain, ...chain.nodes],
      timerId: null
    };
    voice.timerId = window.setTimeout(() => {
      if (this.activeFireTrapVoices.get(key) === voice) {
        this.cutFireTrapVoice(key, false);
      }
    }, (dur + 0.2) * 1e3);
    this.activeFireTrapVoices.set(key, voice);
  }
  /**
   * Stage 1B Fire Trap Audio: Supersonic Lightning Bolt Release & Crackling Streak.
   */
  triggerFireTrapBolt(key, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireTrapVoice(key, false);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireTrapBuffers(ctx);
    if (!this.fireTrapBoltBuffer) return;
    if (!this.canPlayOneShot(1)) return;
    const now = ctx.currentTime;
    const boltRate = (0.97 + Math.random() * 0.07) * ac.dopplerRate;
    const boltSrc = ctx.createBufferSource();
    boltSrc.buffer = this.fireTrapBoltBuffer;
    boltSrc.playbackRate.setValueAtTime(boltRate, now);
    const boltGain = ctx.createGain();
    boltGain.gain.setValueAtTime(0.72, now);
    const boltChain = this.buildSpatialChain(ctx, master, ac, now, 17500);
    boltSrc.connect(boltGain);
    boltGain.connect(boltChain.input);
    boltSrc.start(now);
    const nodes = [boltGain, ...boltChain.nodes];
    const sources = [boltSrc];
    let arcVoice = null;
    if (this.fireTrapArcLoopBuffer) {
      const streakBaseRate = 1.32;
      const streakSrc = ctx.createBufferSource();
      streakSrc.buffer = this.fireTrapArcLoopBuffer;
      streakSrc.loop = true;
      streakSrc.playbackRate.setValueAtTime(streakBaseRate * ac.dopplerRate, now);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3200, now);
      bp.Q.setValueAtTime(1, now);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(9200, now);
      const streakGain = ctx.createGain();
      streakGain.gain.setValueAtTime(0.32, now);
      const arcChain = this.buildSpatialChain(ctx, master, ac, now, 17e3, 0, true);
      streakSrc.connect(bp);
      bp.connect(lp);
      lp.connect(streakGain);
      streakGain.connect(arcChain.input);
      streakSrc.start(now, Math.random() * 1.4);
      sources.push(streakSrc);
      nodes.push(bp, lp, streakGain, ...arcChain.nodes);
      arcVoice = {
        stopped: false,
        masterGain: streakGain,
        spatialGain: arcChain.spatialGain,
        airLp: arcChain.airLp,
        panner: arcChain.panner,
        baseRate: streakBaseRate,
        bp,
        lp,
        sources,
        nodes,
        timerId: null
      };
      arcVoice.timerId = window.setTimeout(() => {
        if (this.activeFireTrapVoices.get(key) === arcVoice) {
          this.cutFireTrapVoice(key, false);
        }
      }, 1450);
      this.activeFireTrapVoices.set(key, arcVoice);
    } else {
      this.trackOneShot(boltSrc, nodes, 650);
    }
  }
  /**
   * Stage 2 Fire Trap Audio: Heavy Lightning Strike Thunder Clap + Sustained Electrocution Surge.
   */
  playFireTrapShock(key, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.04) return;
    this.cutFireTrapVoice(key, false);
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    this.ensureFireTrapBuffers(ctx);
    if (!this.fireTrapImpactClapBuffer) return;
    if (!this.canPlayOneShot(1)) return;
    const now = ctx.currentTime;
    const clapSrc = ctx.createBufferSource();
    clapSrc.buffer = this.fireTrapImpactClapBuffer;
    clapSrc.playbackRate.setValueAtTime((0.96 + Math.random() * 0.06) * ac.dopplerRate, now);
    const clapGain = ctx.createGain();
    clapGain.gain.setValueAtTime(0.74, now);
    const clapChain = this.buildSpatialChain(ctx, master, ac, now, 17500);
    clapSrc.connect(clapGain);
    clapGain.connect(clapChain.input);
    clapSrc.start(now);
    const nodes = [clapGain, ...clapChain.nodes];
    const sources = [clapSrc];
    if (this.fireTrapArcLoopBuffer) {
      const surgeBaseRate = 1.16;
      const surgeSrc = ctx.createBufferSource();
      surgeSrc.buffer = this.fireTrapArcLoopBuffer;
      surgeSrc.loop = true;
      surgeSrc.playbackRate.setValueAtTime(surgeBaseRate * ac.dopplerRate, now);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2200, now);
      bp.Q.setValueAtTime(0.75, now);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(8400, now);
      const surgePulseGain = ctx.createGain();
      surgePulseGain.gain.setValueAtTime(1, now);
      const surgeGain = ctx.createGain();
      surgeGain.gain.setValueAtTime(1e-4, now);
      surgeGain.gain.linearRampToValueAtTime(0.46, now + 0.08);
      const pulseLfo = ctx.createOscillator();
      pulseLfo.type = "sine";
      pulseLfo.frequency.setValueAtTime(7.5, now);
      const pulseDepth = ctx.createGain();
      pulseDepth.gain.setValueAtTime(0.24, now);
      pulseLfo.connect(pulseDepth);
      pulseDepth.connect(surgePulseGain.gain);
      const surgeChain = this.buildSpatialChain(ctx, master, ac, now, 17e3, 0, true);
      surgeSrc.connect(bp);
      bp.connect(lp);
      lp.connect(surgePulseGain);
      surgePulseGain.connect(surgeGain);
      surgeGain.connect(surgeChain.input);
      surgeSrc.start(now, Math.random() * 1.4);
      pulseLfo.start(now);
      sources.push(surgeSrc, pulseLfo);
      nodes.push(bp, lp, surgePulseGain, surgeGain, pulseDepth, ...surgeChain.nodes);
      const voice = {
        stopped: false,
        masterGain: surgeGain,
        spatialGain: surgeChain.spatialGain,
        airLp: surgeChain.airLp,
        panner: surgeChain.panner,
        baseRate: surgeBaseRate,
        bp,
        lp,
        lfoDepths: [pulseDepth],
        sources,
        nodes,
        timerId: null
      };
      voice.timerId = window.setTimeout(() => {
        if (this.activeFireTrapVoices.get(key) === voice) {
          this.cutFireTrapVoice(key, true);
        }
      }, 7200);
      this.activeFireTrapVoices.set(key, voice);
    } else {
      this.trackOneShot(clapSrc, nodes, 950);
    }
  }
  cutFireTrapVoice(key, withDischargeSnap = true, spatial) {
    const voice = this.activeFireTrapVoices.get(key);
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    this.activeFireTrapVoices.delete(key);
    if (voice.timerId !== null) {
      window.clearTimeout(voice.timerId);
      voice.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const curG = Math.max(1e-4, voice.masterGain.gain.value);
      voice.masterGain.gain.cancelScheduledValues(now);
      voice.masterGain.gain.setValueAtTime(curG, now);
      voice.masterGain.gain.linearRampToValueAtTime(1e-4, now + 0.04);
      if (voice.lfoDepths) {
        for (const d of voice.lfoDepths) {
          const curD = d.gain.value;
          d.gain.cancelScheduledValues(now);
          d.gain.setValueAtTime(curD, now);
          d.gain.linearRampToValueAtTime(0, now + 0.025);
        }
      }
      for (const s of voice.sources) {
        try {
          s.stop(now + 0.055);
        } catch {
        }
      }
    } catch {
    }
    if (withDischargeSnap && this.fireTrapBoltBuffer && this.masterGain && !this.disposed && !this.isPaused && this.canPlayOneShot(1)) {
      const ac = this.computeSpatialAcoustics(spatial, 1);
      if (ac.gain > 0.04) {
        const pop = ctx.createBufferSource();
        pop.buffer = this.fireTrapBoltBuffer;
        pop.playbackRate.setValueAtTime(1.38 * ac.dopplerRate, now);
        const popG = ctx.createGain();
        popG.gain.setValueAtTime(0.28, now);
        const chain = this.buildSpatialChain(ctx, this.masterGain, ac, now, 16500);
        pop.connect(popG);
        popG.connect(chain.input);
        pop.start(now, 0, 0.24);
        this.trackOneShot(pop, [popG, ...chain.nodes], 300);
      }
    }
    window.setTimeout(() => {
      for (const n of voice.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
    }, 100);
  }
  /**
   * Martial arts vocal effort kiai per fighter slot (4 distinct vocal profiles).
   */
  playVoiceEffort(slotIdx, kind, intensity = 0.85, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.05) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const pIdx = Math.abs(slotIdx) & 3;
    const nowMs = performance.now();
    const minGap = kind === "heavy" ? 280 : 340;
    if (nowMs - (this.lastVoiceEffortMs[pIdx] ?? 0) < minGap) return;
    const bank = this.ensureVoiceSlotBank(ctx, pIdx);
    if (!bank) return;
    const pool = kind === "heavy" ? bank.heavy : kind === "kick" ? bank.kick : kind === "flip" ? bank.flip : bank.punch;
    if (pool.length === 0) return;
    if (!this.canPlayOneShot(1)) return;
    this.lastVoiceEffortMs[pIdx] = nowMs;
    const buf = pool[this.voiceVariantIndex % pool.length];
    this.voiceVariantIndex = (this.voiceVariantIndex + 1) % 64;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (0.96 + Math.random() * 0.08) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const amp = (kind === "heavy" ? 0.56 : kind === "kick" ? 0.48 : 0.4) * Math.max(0.55, Math.min(1.15, intensity));
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 14500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / Math.max(0.65, rate) + 0.08) * 1e3);
  }
  playVoiceHurt(slotIdx, severity, distanceAttenuation = 1, spatial) {
    if (this.disposed || this.isPaused) return;
    const ac = this.computeSpatialAcoustics(spatial, distanceAttenuation);
    if (ac.gain <= 0.05) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const pIdx = Math.abs(slotIdx) & 3;
    const nowMs = performance.now();
    const minGap = severity === "ko" ? 0 : severity === "launch" ? 210 : 300;
    if (nowMs - (this.lastVoiceHurtMs[pIdx] ?? 0) < minGap) return;
    const bank = this.ensureVoiceSlotBank(ctx, pIdx);
    if (!bank) return;
    const pool = severity === "ko" ? bank.hurtKo : severity === "launch" ? bank.hurtLaunch : bank.hurtLight;
    if (pool.length === 0) return;
    if (!this.canPlayOneShot(severity === "ko" ? 2 : 1)) return;
    this.lastVoiceHurtMs[pIdx] = nowMs;
    const buf = pool[this.voiceVariantIndex % pool.length];
    this.voiceVariantIndex = (this.voiceVariantIndex + 1) % 64;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = (severity === "ko" ? 0.94 + Math.random() * 0.06 : 0.96 + Math.random() * 0.09) * ac.dopplerRate;
    src.playbackRate.setValueAtTime(rate, now);
    const amp = severity === "ko" ? 0.68 : severity === "launch" ? 0.58 : 0.44;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, now);
    const chain = this.buildSpatialChain(ctx, master, ac, now, 14500);
    src.connect(g);
    g.connect(chain.input);
    src.start(now);
    this.trackOneShot(src, [g, ...chain.nodes], (buf.duration / Math.max(0.65, rate) + 0.08) * 1e3);
  }
  stopAll() {
    for (const key of Array.from(this.activeWaterVoices.keys())) {
      this.stopWaterRingRedirect(key, 0.025);
    }
    for (const key of Array.from(this.activeIceRideVoices.keys())) {
      this.stopIceRideVoice(key);
    }
    for (const key of Array.from(this.activeEarthVoices.keys())) {
      this.cutEarthMove(key, false);
    }
    for (const key of Array.from(this.activeEarthRideVoices.keys())) {
      this.stopEarthRideVoice(key);
    }
    for (const key of Array.from(this.activeAirVoices.keys())) {
      this.cutAirVoice(key);
    }
    for (const key of Array.from(this.activeAirRideVoices.keys())) {
      this.stopAirRideVoice(key);
    }
    for (const key of Array.from(this.activeFireVoices.keys())) {
      this.cutFireVoice(key);
    }
    for (const key of Array.from(this.activeFireRideVoices.keys())) {
      this.stopFireRideVoice(key);
    }
    for (const key of Array.from(this.activeFireTrapVoices.keys())) {
      this.cutFireTrapVoice(key, false);
    }
    if (this.ctx && this.movementAirRig) {
      this.movementAirRig.busGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
  }
  dispose() {
    this.disposed = true;
    this.warmupStartedForCtx = null;
    this.warmupQueue = [];
    this.warmupDone.clear();
    this.activeOneShots = 0;
    if (this.warmupTimerId !== null) {
      window.clearTimeout(this.warmupTimerId);
      this.warmupTimerId = null;
    }
    this.stopAll();
    if (this.envRig) {
      this.disposeEnvLayer(this.envRig.surfLayer);
      this.disposeEnvLayer(this.envRig.streamLayer);
      this.disposeEnvLayer(this.envRig.rainLayer);
      this.disposeEnvLayer(this.envRig.cricketLayer);
      this.disposeEnvLayer(this.envRig.fireHumLayer);
      for (const s of this.envRig.sources) {
        try {
          s.stop();
        } catch {
        }
      }
      for (const n of this.envRig.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
      this.envRig = null;
    }
    if (this.movementAirRig) {
      try {
        this.movementAirRig.src.stop();
        this.movementAirRig.flutterLfo.stop();
      } catch {
      }
      for (const n of this.movementAirRig.nodes) {
        try {
          n.disconnect();
        } catch {
        }
      }
      this.movementAirRig = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {
      });
      this.ctx = null;
      this.dcBlocker = null;
      this.masterLimiter = null;
      this.outCeilingGain = null;
      this.outMasterGain = null;
      this.musicBusGain = null;
      this.sfxEnvVolGain = null;
      this.sfxPauseGain = null;
      this.masterGain = null;
      this.waterfallBodyBuffer = null;
      this.waterBubblesBuffer = null;
      this.groundSplashBuffers = [];
      this.freezeSurgeBuffer = null;
      this.iceSpikeBuffers = [];
      this.iceGlideLoopBuffer = null;
      this.iceCrystalSparkleBuffers = [];
      this.envWindBuffer = null;
      this.openAirWindBuffer = null;
      this.envRainBuffer = null;
      this.envCricketBuffer = null;
      this.birdSongBuffers = [];
      this.doveCooBuffer = null;
      this.seaBirdBuffer = null;
      this.hawkCallBuffer = null;
      this.owlHootBuffer = null;
      this.frogCroakBuffer = null;
      this.distantThunderBuffers = [];
      this.footstepBuffers = { stone: [], earth: [], snow: [], water: [] };
      this.meleePunchSwingBuffers = [];
      this.meleeKickSwingBuffers = [];
      this.meleePunchHitBuffers = [];
      this.meleeKickHitBuffers = [];
      this.meleeWallHitBuffer = null;
      this.earthGroundRiseBuffers = [];
      this.earthRockBreakBuffers = [];
      this.earthQuakeSpikeBuffers = [];
      this.earthQuakeTravelBuffer = null;
      this.earthStompBuffer = null;
      this.earthRideLoopBuffer = null;
      this.airShotReleaseBuffer = null;
      this.airTornadoLoopBuffer = null;
      this.airPushGustBuffer = null;
      this.fireRoarLoopBuffer = null;
      this.fireBlastBuffers = [];
      this.fireImpactBuffers = [];
      this.fireJetLoopBuffer = null;
      this.fireTrapArcLoopBuffer = null;
      this.fireTrapBoltBuffer = null;
      this.fireTrapImpactClapBuffer = null;
      this.voiceBanks = [null, null, null, null];
    }
  }
}
const soundEngine = new SoundEngine();
export {
  soundEngine
};
