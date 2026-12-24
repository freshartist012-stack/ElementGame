const NEUTRAL_POSE = {
  neckPitch: 4,
  neckYaw: -14,
  spinePitch: 9,
  spineYaw: 15,
  spineRoll: -2,
  // Lead left arm in poised Hung Gar Tiger-Claw (Fu Jow) bridge guard
  leftShoulderPitch: 46,
  leftShoulderRoll: 18,
  leftShoulderYaw: -20,
  leftElbow: 62,
  // Rear right arm chambered tight at ribs in closed Hung Gar Iron Fist (Yau Kuen)
  rightShoulderPitch: 10,
  rightShoulderRoll: 18,
  rightShoulderYaw: -10,
  rightElbow: 108,
  fingerCurl: 54,
  leftWristPitch: 14,
  leftWristRoll: -8,
  leftWristYaw: -8,
  rightWristPitch: -4,
  rightWristRoll: 6,
  rightWristYaw: 4,
  leftFingerDelta: -6,
  rightFingerDelta: 40,
  clavicleBreath: 0,
  // Rooted wide Hung Gar Sei-Ping-Ma / Bow-Horse stance (externally rotated femurs, sunken knees)
  leftHipPitch: 26,
  leftHipRoll: 12,
  leftHipYaw: 18,
  leftKnee: 40,
  leftAnkle: 12,
  rightHipPitch: -14,
  rightHipRoll: 12,
  rightHipYaw: 24,
  rightKnee: 32,
  rightAnkle: -6,
  pelvisPitch: 7,
  pelvisRoll: 0,
  pelvisYaw: -18
};
const ANGLE_KEYS = Object.keys(NEUTRAL_POSE);
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
function makePose(overrides) {
  return { ...NEUTRAL_POSE, ...overrides };
}
function mirrorLeftRight(p) {
  return {
    neckPitch: p.neckPitch,
    neckYaw: -p.neckYaw,
    spinePitch: p.spinePitch,
    spineYaw: -p.spineYaw,
    spineRoll: -p.spineRoll,
    leftShoulderPitch: p.rightShoulderPitch,
    leftShoulderRoll: p.rightShoulderRoll,
    leftShoulderYaw: p.rightShoulderYaw,
    leftElbow: p.rightElbow,
    rightShoulderPitch: p.leftShoulderPitch,
    rightShoulderRoll: p.leftShoulderRoll,
    rightShoulderYaw: p.leftShoulderYaw,
    rightElbow: p.leftElbow,
    fingerCurl: p.fingerCurl,
    leftWristPitch: p.rightWristPitch,
    leftWristRoll: p.rightWristRoll,
    leftWristYaw: p.rightWristYaw,
    rightWristPitch: p.leftWristPitch,
    rightWristRoll: p.leftWristRoll,
    rightWristYaw: p.leftWristYaw,
    leftFingerDelta: p.rightFingerDelta,
    rightFingerDelta: p.leftFingerDelta,
    clavicleBreath: p.clavicleBreath,
    leftHipPitch: p.rightHipPitch,
    leftHipRoll: p.rightHipRoll,
    leftHipYaw: p.rightHipYaw,
    leftKnee: p.rightKnee,
    leftAnkle: p.rightAnkle,
    rightHipPitch: p.leftHipPitch,
    rightHipRoll: p.leftHipRoll,
    rightHipYaw: p.leftHipYaw,
    rightKnee: p.leftKnee,
    rightAnkle: p.leftAnkle,
    pelvisPitch: p.pelvisPitch,
    pelvisRoll: -p.pelvisRoll,
    pelvisYaw: -p.pelvisYaw
  };
}
const WALK_HALF = [
  // 0.000: Left Heel Strike (crisp heel touch, trailing toe pressing ground, natural arm pendulum)
  {
    lift: 2e-3,
    angles: makePose({
      neckPitch: 1,
      neckYaw: -3,
      spinePitch: 5.5,
      spineYaw: 9,
      spineRoll: -2.8,
      pelvisPitch: 3.5,
      pelvisYaw: -8.5,
      pelvisRoll: -3.2,
      leftShoulderPitch: -24,
      leftShoulderRoll: 8.5,
      leftShoulderYaw: -5,
      leftElbow: 16,
      rightShoulderPitch: 27,
      rightShoulderRoll: 9.5,
      rightShoulderYaw: -12,
      rightElbow: 46,
      fingerCurl: 17,
      leftHipPitch: 29,
      leftHipRoll: 3.5,
      leftHipYaw: 5,
      leftKnee: 9,
      leftAnkle: 13,
      rightHipPitch: -18,
      rightHipRoll: 3.5,
      rightHipYaw: 5,
      rightKnee: 24,
      rightAnkle: -19
    })
  },
  // 0.125: Left Loading Response (weight accepts smoothly onto front foot, knee cushions COM drop)
  {
    lift: 0,
    angles: makePose({
      neckPitch: 2.5,
      neckYaw: -1.5,
      spinePitch: 6.5,
      spineYaw: 4,
      spineRoll: -1.6,
      pelvisPitch: 4.5,
      pelvisYaw: -4,
      pelvisRoll: -4.8,
      leftShoulderPitch: -12,
      leftShoulderRoll: 9,
      leftShoulderYaw: -7,
      leftElbow: 23,
      rightShoulderPitch: 18,
      rightShoulderRoll: 10,
      rightShoulderYaw: -10,
      rightElbow: 40,
      fingerCurl: 17,
      leftHipPitch: 18,
      leftHipRoll: 3.5,
      leftHipYaw: 5,
      leftKnee: 25,
      leftAnkle: 3,
      rightHipPitch: -4,
      rightHipRoll: 3.5,
      rightHipYaw: 5,
      rightKnee: 56,
      rightAnkle: -12
    })
  },
  // 0.250: Left Mid-Stance Vault / Right Knee Swing Through (highest stance crest, smooth contralateral swing)
  {
    lift: 8e-3,
    angles: makePose({
      neckPitch: 1.5,
      neckYaw: 1,
      spinePitch: 4.5,
      spineYaw: -3.5,
      spineRoll: 1.4,
      pelvisPitch: 2.5,
      pelvisYaw: 2.5,
      pelvisRoll: -1.6,
      leftShoulderPitch: 9,
      leftShoulderRoll: 9,
      leftShoulderYaw: -9,
      leftElbow: 33,
      rightShoulderPitch: -6,
      rightShoulderRoll: 8.5,
      rightShoulderYaw: -7,
      rightElbow: 25,
      fingerCurl: 17,
      leftHipPitch: 2,
      leftHipRoll: 3.5,
      leftHipYaw: 5,
      leftKnee: 11,
      leftAnkle: 8,
      rightHipPitch: 23,
      rightHipRoll: 4.5,
      rightHipYaw: 5,
      rightKnee: 62,
      rightAnkle: 3
    })
  },
  // 0.375: Left Terminal Push-Off / Right Reach (ankle plantarflexion propels body forward cleanly)
  {
    lift: 0.011,
    angles: makePose({
      neckPitch: 2,
      neckYaw: 3,
      spinePitch: 6.5,
      spineYaw: -9,
      spineRoll: 2.8,
      pelvisPitch: 3.5,
      pelvisYaw: 8.5,
      pelvisRoll: 2.8,
      leftShoulderPitch: 26,
      leftShoulderRoll: 9.5,
      leftShoulderYaw: -12,
      leftElbow: 45,
      rightShoulderPitch: -22,
      rightShoulderRoll: 8.5,
      rightShoulderYaw: -5,
      rightElbow: 17,
      fingerCurl: 17,
      leftHipPitch: -18,
      leftHipRoll: 3.5,
      leftHipYaw: 5,
      leftKnee: 16,
      leftAnkle: -23,
      rightHipPitch: 31,
      rightHipRoll: 4,
      rightHipYaw: 5,
      rightKnee: 17,
      rightAnkle: 12
    })
  }
];
const WALK_FRAMES = [
  ...WALK_HALF,
  ...WALK_HALF.map((f) => ({ lift: f.lift, angles: mirrorLeftRight(f.angles) }))
];
const SPRINT_HALF = [
  // 0.000: Left Touchdown (Left leg front => pelvisYaw -, Right arm driving up => spineYaw +)
  {
    lift: 4e-3,
    angles: makePose({
      neckPitch: -11,
      neckYaw: -4.5,
      spinePitch: 17,
      spineYaw: 12,
      spineRoll: -2.8,
      pelvisPitch: 9,
      pelvisYaw: -9,
      pelvisRoll: -3.2,
      leftShoulderPitch: -41,
      leftShoulderRoll: 10.5,
      leftShoulderYaw: -6,
      leftElbow: 64,
      rightShoulderPitch: 55,
      rightShoulderRoll: 9,
      rightShoulderYaw: -17,
      rightElbow: 98,
      fingerCurl: 44,
      leftHipPitch: 41,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 15,
      leftAnkle: 8,
      rightHipPitch: -15,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 96,
      rightAnkle: -15
    })
  },
  // 0.125: Left Mid-Stance Cushion + Right Knee Drive Passing Through
  {
    lift: 0,
    angles: makePose({
      neckPitch: -10,
      neckYaw: -2,
      spinePitch: 16,
      spineYaw: 4.5,
      spineRoll: -1.6,
      pelvisPitch: 7.5,
      pelvisYaw: -3.5,
      pelvisRoll: -4.2,
      leftShoulderPitch: -13,
      leftShoulderRoll: 9.5,
      leftShoulderYaw: -9,
      leftElbow: 80,
      rightShoulderPitch: 24,
      rightShoulderRoll: 9.5,
      rightShoulderYaw: -14,
      rightElbow: 94,
      fingerCurl: 44,
      leftHipPitch: 10,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 33,
      leftAnkle: 11,
      rightHipPitch: 38,
      rightHipRoll: 3.5,
      rightHipYaw: 4,
      rightKnee: 100,
      rightAnkle: 3
    })
  },
  // 0.250: Left Explosive Push-Off + Right Stride Reach
  {
    lift: 0.018,
    angles: makePose({
      neckPitch: -9.5,
      neckYaw: 2.5,
      spinePitch: 15.5,
      spineYaw: -6.5,
      spineRoll: 1.4,
      pelvisPitch: 8,
      pelvisYaw: 4.5,
      pelvisRoll: 2,
      leftShoulderPitch: 30,
      leftShoulderRoll: 9.5,
      leftShoulderYaw: -14,
      leftElbow: 94,
      rightShoulderPitch: -21,
      rightShoulderRoll: 10,
      rightShoulderYaw: -7,
      rightElbow: 72,
      fingerCurl: 44,
      leftHipPitch: -27,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 16,
      leftAnkle: -25,
      rightHipPitch: 55,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 50,
      rightAnkle: 7
    })
  },
  // 0.375: Compact Flight Glide + Left Arm Cheek-High / Right Arm Back Behind Hip
  {
    lift: 0.032,
    angles: makePose({
      neckPitch: -10.5,
      neckYaw: 4.5,
      spinePitch: 16.5,
      spineYaw: -12,
      spineRoll: 2.8,
      pelvisPitch: 8.5,
      pelvisYaw: 9,
      pelvisRoll: 3.2,
      leftShoulderPitch: 57,
      leftShoulderRoll: 9,
      leftShoulderYaw: -17,
      leftElbow: 100,
      rightShoulderPitch: -43,
      rightShoulderRoll: 10.5,
      rightShoulderYaw: -5,
      rightElbow: 62,
      fingerCurl: 44,
      leftHipPitch: -18,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 88,
      leftAnkle: -15,
      rightHipPitch: 49,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 23,
      rightAnkle: 8
    })
  }
];
const SPRINT_FRAMES = [
  ...SPRINT_HALF,
  ...SPRINT_HALF.map((f) => ({ lift: f.lift, angles: mirrorLeftRight(f.angles) }))
];
function evaluateCyclicTrack(frames, uRaw, out) {
  const n = frames.length;
  const u = (uRaw % 1 + 1) % 1;
  const scaled = u * n;
  const i1 = Math.floor(scaled) % n;
  const t = scaled - Math.floor(scaled);
  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;
  const f0 = frames[i0];
  const f1 = frames[i1];
  const f2 = frames[i2];
  const f3 = frames[i3];
  for (let k = 0; k < ANGLE_KEYS.length; k++) {
    const key = ANGLE_KEYS[k];
    out[key] = catmullRom(f0.angles[key], f1.angles[key], f2.angles[key], f3.angles[key], t);
  }
  return Math.max(0, catmullRom(f0.lift, f1.lift, f2.lift, f3.lift, t));
}
function hermiteNonUniform(p0, t0, p1, t1, p2, t2, p3, t3, u) {
  const h1 = Math.max(1e-4, t2 - t1);
  const s1 = (p2 - p1) / h1;
  const h0 = Math.max(1e-4, t1 - t0);
  const s0 = t1 > t0 ? (p1 - p0) / h0 : s1;
  const h2 = Math.max(1e-4, t3 - t2);
  const s2 = t3 > t2 ? (p3 - p2) / h2 : s1;
  let d1 = 0;
  if (s0 * s1 > 0) {
    const w0 = 2 * h1 + h0;
    const w1 = h1 + 2 * h0;
    d1 = (w0 + w1) / (w0 / s0 + w1 / s1) * h1;
  }
  let d2 = 0;
  if (s1 * s2 > 0) {
    const w1 = 2 * h2 + h1;
    const w2 = h2 + 2 * h1;
    d2 = (w1 + w2) / (w1 / s1 + w2 / s2) * h1;
  }
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return h00 * p1 + h10 * d1 + h01 * p2 + h11 * d2;
}
function evaluateActionTrack(keyframes, tRaw, out) {
  const t = clamp01(tRaw);
  let idx = 0;
  while (idx < keyframes.length - 2 && t > keyframes[idx + 1].t) {
    idx++;
  }
  const k1 = keyframes[idx];
  const k2 = keyframes[Math.min(keyframes.length - 1, idx + 1)];
  const k0 = keyframes[Math.max(0, idx - 1)];
  const k3 = keyframes[Math.min(keyframes.length - 1, idx + 2)];
  const span = Math.max(1e-5, k2.t - k1.t);
  const localT = clamp01((t - k1.t) / span);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    out[key] = hermiteNonUniform(
      k0.angles[key],
      k0.t,
      k1.angles[key],
      k1.t,
      k2.angles[key],
      k2.t,
      k3.angles[key],
      k3.t,
      localT
    );
  }
  const lift = hermiteNonUniform(
    k0.verticalLift ?? 0,
    k0.t,
    k1.verticalLift ?? 0,
    k1.t,
    k2.verticalLift ?? 0,
    k2.t,
    k3.verticalLift ?? 0,
    k3.t,
    localT
  );
  const boost = hermiteNonUniform(
    k0.forwardSpeedBoost ?? 0,
    k0.t,
    k1.forwardSpeedBoost ?? 0,
    k1.t,
    k2.forwardSpeedBoost ?? 0,
    k2.t,
    k3.forwardSpeedBoost ?? 0,
    k3.t,
    localT
  );
  const latBoost = hermiteNonUniform(
    k0.lateralSpeedBoost ?? 0,
    k0.t,
    k1.lateralSpeedBoost ?? 0,
    k1.t,
    k2.lateralSpeedBoost ?? 0,
    k2.t,
    k3.lateralSpeedBoost ?? 0,
    k3.t,
    localT
  );
  const spin = hermiteNonUniform(
    k0.spinYawDeg ?? 0,
    k0.t,
    k1.spinYawDeg ?? 0,
    k1.t,
    k2.spinYawDeg ?? 0,
    k2.t,
    k3.spinYawDeg ?? 0,
    k3.t,
    localT
  );
  return {
    verticalLift: Math.max(0, lift),
    forwardSpeedBoost: Math.max(0, boost),
    lateralSpeedBoost: latBoost,
    spinYawDeg: Math.max(-360, Math.min(360, spin))
  };
}
function computeGaitMetrics(magnitude, crouching, sprintHoldBlend = 0) {
  const m = clamp01(magnitude);
  if (m <= 0.025) {
    return { speedMs: 0, stepsPerSec: 0, runBlend: 0, sprintBlend: 0 };
  }
  const crouchScale = crouching ? 0.55 : 1;
  const runBlend = smoothstep(0.36, 0.78, m);
  const sprintBlend = smoothstep(0.72, 1, m);
  const overdrive = crouching ? 0 : clamp01(sprintHoldBlend) * smoothstep(0.55, 0.9, m);
  let stepLength;
  let stepsPerSec;
  if (m < 0.42) {
    const t = m / 0.42;
    stepLength = lerp(0.32, 0.62, t);
    stepsPerSec = lerp(1.55, 2.6, t);
  } else if (m < 0.78) {
    const t = (m - 0.42) / 0.36;
    stepLength = lerp(0.62, 0.96, t);
    stepsPerSec = lerp(2.6, 4.08, t);
  } else {
    const t = (m - 0.78) / 0.22;
    stepLength = lerp(0.96, 1.18, t);
    stepsPerSec = lerp(4.08, 4.92, t);
  }
  if (overdrive > 1e-3) {
    stepLength = lerp(stepLength, 1.44, overdrive);
    stepsPerSec = lerp(stepsPerSec, 5.56, overdrive);
  }
  return {
    speedMs: stepLength * stepsPerSec * crouchScale,
    stepsPerSec: stepsPerSec * (crouching ? 0.85 : 1),
    runBlend: crouching ? runBlend * 0.35 : runBlend,
    sprintBlend: crouching ? 0 : clamp01(sprintBlend + overdrive * 0.35)
  };
}
const _walkBuf = { ...NEUTRAL_POSE };
const _sprintBuf = { ...NEUTRAL_POSE };
const ROCK_RIDE_POSE = makePose({
  neckPitch: 4,
  neckYaw: -18,
  spinePitch: 15,
  spineYaw: 28,
  spineRoll: -4,
  pelvisPitch: 9,
  pelvisRoll: -4,
  pelvisYaw: -38,
  // Lead left arm forward channeling the rising rock wave
  leftShoulderPitch: 56,
  leftShoulderRoll: 24,
  leftShoulderYaw: -14,
  leftElbow: 44,
  // Rear right arm swept back/out for high-speed balance
  rightShoulderPitch: -22,
  rightShoulderRoll: 34,
  rightShoulderYaw: -8,
  rightElbow: 52,
  fingerCurl: 14,
  // Deep wide surfing stance atop the stone crest
  leftHipPitch: 36,
  leftHipRoll: 12,
  leftHipYaw: 14,
  leftKnee: 52,
  leftAnkle: 14,
  rightHipPitch: -24,
  rightHipRoll: 12,
  rightHipYaw: 24,
  rightKnee: 46,
  rightAnkle: -8
});
const FIRE_NEUTRAL_POSE = makePose({
  neckPitch: 3,
  neckYaw: -18,
  spinePitch: 7,
  spineYaw: 22,
  spineRoll: -1,
  // Lead left Shaolin guard high near cheek/jaw with crisp blade-palm readiness
  leftShoulderPitch: 58,
  leftShoulderRoll: 16,
  leftShoulderYaw: -22,
  leftElbow: 82,
  // Rear right iron fist (Chong Quan) chambered tight at floating ribs
  rightShoulderPitch: 20,
  rightShoulderRoll: 16,
  rightShoulderYaw: -12,
  rightElbow: 112,
  fingerCurl: 88,
  leftWristPitch: 8,
  leftWristRoll: 8,
  leftWristYaw: -8,
  rightWristPitch: -5,
  rightWristRoll: -6,
  rightWristYaw: 5,
  leftFingerDelta: -68,
  rightFingerDelta: 7,
  // Lighter, spring-loaded Northern Shaolin stance on balls of feet
  leftHipPitch: 20,
  leftHipRoll: 7,
  leftHipYaw: 14,
  leftKnee: 26,
  leftAnkle: 7,
  rightHipPitch: -11,
  rightHipRoll: 7,
  rightHipYaw: 20,
  rightKnee: 22,
  rightAnkle: -5,
  pelvisPitch: 4,
  pelvisRoll: 0,
  pelvisYaw: -24
});
const FIRE_HOVER_POSE = makePose({
  neckPitch: -6,
  neckYaw: -6,
  spinePitch: 14,
  spineYaw: 8,
  spineRoll: 0,
  leftShoulderPitch: 32,
  leftShoulderRoll: 24,
  leftShoulderYaw: -12,
  leftElbow: 52,
  rightShoulderPitch: 18,
  rightShoulderRoll: 26,
  rightShoulderYaw: -10,
  rightElbow: 58,
  fingerCurl: 20,
  // Relaxed aerial hovering legs with boots angled downward for thrust
  leftHipPitch: 16,
  leftHipRoll: 7,
  leftHipYaw: 6,
  leftKnee: 28,
  leftAnkle: -22,
  rightHipPitch: -6,
  rightHipRoll: 7,
  rightHipYaw: 8,
  rightKnee: 36,
  rightAnkle: -26,
  pelvisPitch: 6,
  pelvisRoll: 0,
  pelvisYaw: -8
});
const FIRE_FLIGHT_POSE = makePose({
  neckPitch: -18,
  neckYaw: -2,
  spinePitch: 24,
  spineYaw: 4,
  spineRoll: 0,
  // Arms angled slightly back/out as hand-rocket stabilizers
  leftShoulderPitch: -26,
  leftShoulderRoll: 28,
  leftShoulderYaw: -8,
  leftElbow: 18,
  rightShoulderPitch: -26,
  rightShoulderRoll: 28,
  rightShoulderYaw: -8,
  rightElbow: 18,
  fingerCurl: 12,
  leftHipPitch: 8,
  leftHipRoll: 5,
  leftHipYaw: 4,
  leftKnee: 16,
  leftAnkle: -32,
  rightHipPitch: -4,
  rightHipRoll: 5,
  rightHipYaw: 4,
  rightKnee: 26,
  rightAnkle: -36,
  pelvisPitch: 18,
  pelvisRoll: 0,
  pelvisYaw: -4
});
const AIR_NEUTRAL_POSE = makePose({
  neckPitch: 1,
  neckYaw: -15,
  spinePitch: 3,
  spineYaw: 19,
  spineRoll: -3,
  // Lead left Bagua Green-Dragon arm floating in upward Ward-Off (Peng) arc
  leftShoulderPitch: 58,
  leftShoulderRoll: 22,
  leftShoulderYaw: -20,
  leftElbow: 52,
  // Rear right palm coiled near lower dantian/rib in Cloud-Hands spiral
  rightShoulderPitch: 24,
  rightShoulderRoll: 26,
  rightShoulderYaw: -22,
  rightElbow: 70,
  fingerCurl: 8,
  // Open, sweeping Baguazhang palms
  leftWristPitch: 14,
  leftWristRoll: -14,
  leftWristYaw: -10,
  rightWristPitch: -8,
  rightWristRoll: 12,
  rightWristYaw: 10,
  leftFingerDelta: -2,
  rightFingerDelta: 2,
  // Nimble, spiraling Baguazhang Koubu/Baibu stance
  leftHipPitch: 18,
  leftHipRoll: 7,
  leftHipYaw: 14,
  leftKnee: 28,
  leftAnkle: 7,
  rightHipPitch: -10,
  rightHipRoll: 7,
  rightHipYaw: 20,
  rightKnee: 22,
  rightAnkle: -4,
  pelvisPitch: 2,
  pelvisRoll: 0,
  pelvisYaw: -18
});
const AIR_SCOOTER_POSE = makePose({
  neckPitch: -6,
  neckYaw: -4,
  spinePitch: 15,
  spineYaw: 4,
  spineRoll: 0,
  // Playful floating open-palm balance arms
  leftShoulderPitch: 36,
  leftShoulderRoll: 32,
  leftShoulderYaw: -14,
  leftElbow: 68,
  rightShoulderPitch: 24,
  rightShoulderRoll: 34,
  rightShoulderYaw: -14,
  rightElbow: 74,
  fingerCurl: 10,
  // True cross-legged lotus perch: positive hipYaw rotates knees outward so calves fold INWARD!
  leftHipPitch: 56,
  leftHipRoll: 38,
  leftHipYaw: 32,
  leftKnee: 124,
  leftAnkle: -22,
  rightHipPitch: 52,
  rightHipRoll: 38,
  rightHipYaw: 32,
  rightKnee: 120,
  rightAnkle: -22,
  pelvisPitch: 8,
  pelvisRoll: 0,
  pelvisYaw: -4
});
const AIR_FLIGHT_POSE = makePose({
  neckPitch: -18,
  neckYaw: -4,
  spinePitch: 22,
  spineYaw: 6,
  spineRoll: 0,
  // Graceful wide swept sky-gliding arms with open palms catching wind currents
  leftShoulderPitch: 18,
  leftShoulderRoll: 54,
  leftShoulderYaw: -16,
  leftElbow: 24,
  rightShoulderPitch: 12,
  rightShoulderRoll: 54,
  rightShoulderYaw: -16,
  rightElbow: 26,
  fingerCurl: 6,
  // One leg lightly tucked, one extended seamlessly trailing in the wind
  leftHipPitch: 20,
  leftHipRoll: 6,
  leftHipYaw: 6,
  leftKnee: 46,
  leftAnkle: -28,
  rightHipPitch: -10,
  rightHipRoll: 5,
  rightHipYaw: 6,
  rightKnee: 14,
  rightAnkle: -34,
  pelvisPitch: 18,
  pelvisRoll: 0,
  pelvisYaw: -6
});
const WATER_NEUTRAL_POSE = makePose({
  neckPitch: 2,
  neckYaw: -15,
  spinePitch: 5,
  spineYaw: 18,
  spineRoll: -2,
  leftShoulderPitch: 54,
  leftShoulderRoll: 19,
  leftShoulderYaw: -21,
  leftElbow: 62,
  rightShoulderPitch: 26,
  rightShoulderRoll: 22,
  rightShoulderYaw: -18,
  rightElbow: 74,
  fingerCurl: 10,
  leftWristPitch: 11,
  leftWristRoll: -11,
  leftWristYaw: -8,
  rightWristPitch: -7,
  rightWristRoll: 13,
  rightWristYaw: 10,
  leftFingerDelta: -2,
  rightFingerDelta: 3,
  leftHipPitch: 22,
  leftHipRoll: 9,
  leftHipYaw: 14,
  leftKnee: 33,
  leftAnkle: 9,
  rightHipPitch: -10,
  rightHipRoll: 9,
  rightHipYaw: 20,
  rightKnee: 26,
  rightAnkle: -5,
  pelvisPitch: 4,
  pelvisRoll: 0,
  pelvisYaw: -16
});
const ICE_RIDE_POSE = makePose({
  neckPitch: -4,
  neckYaw: -16,
  spinePitch: 14,
  spineYaw: 24,
  spineRoll: -4,
  pelvisPitch: 8,
  pelvisRoll: -3,
  pelvisYaw: -32,
  leftShoulderPitch: 52,
  leftShoulderRoll: 24,
  leftShoulderYaw: -14,
  leftElbow: 48,
  rightShoulderPitch: -16,
  rightShoulderRoll: 30,
  rightShoulderYaw: -10,
  rightElbow: 54,
  fingerCurl: 10,
  leftHipPitch: 32,
  leftHipRoll: 10,
  leftHipYaw: 14,
  leftKnee: 46,
  leftAnkle: 12,
  rightHipPitch: -20,
  rightHipRoll: 10,
  rightHipYaw: 22,
  rightKnee: 40,
  rightAnkle: -8
});
function computeLocomotionPose(p, out) {
  const m = clamp01(p.magnitude);
  const turnAmt = Math.min(1, Math.abs(p.turnLean));
  const moveBlend = Math.max(smoothstep(0.02, 0.18, m), turnAmt * 0.28);
  const sprintMix = smoothstep(0.36, 0.86, m);
  const overdrive = p.crouching ? 0 : clamp01(p.sprintHoldBlend ?? 0) * smoothstep(0.45, 0.85, m);
  const u = (p.phase / (Math.PI * 2) % 1 + 1) % 1;
  const walkLift = evaluateCyclicTrack(WALK_FRAMES, u, _walkBuf);
  const sprintLift = evaluateCyclicTrack(SPRINT_FRAMES, u, _sprintBuf);
  const idleBase = p.element === "fire" ? FIRE_NEUTRAL_POSE : p.element === "air" ? AIR_NEUTRAL_POSE : p.element === "water" ? WATER_NEUTRAL_POSE : NEUTRAL_POSE;
  const t = p.time;
  const breath = Math.sin(t * 1.58) + Math.sin(t * 3.16) * 0.22 + Math.sin(t * 0.52 + 0.7) * 0.18;
  const breathFollow = Math.sin(t * 1.58 - 0.52) + Math.sin(t * 3.16 - 0.4) * 0.16;
  const readySpring = Math.sin(t * 3.16 + 0.35) * 0.5 + 0.5;
  const weightShift = Math.sin(t * 0.79) * 0.74 + Math.cos(t * 0.395 + 1.05) * 0.26;
  const weightShiftLag = Math.sin(t * 0.79 - 0.44) * 0.74 + Math.cos(t * 0.395 + 0.62) * 0.26;
  const isFlowStyle = p.element === "water" || p.element === "air";
  const flowGenericScale = isFlowStyle ? 0.24 : 1;
  const guardFloat = (Math.sin(t * 1.58 + 0.65) + Math.cos(t * 0.79) * 0.28) * flowGenericScale;
  const wristWaveL = Math.sin(t * 1.58 - 0.88) * flowGenericScale;
  const wristWaveR = Math.cos(t * 1.58 - 1.06) * flowGenericScale;
  const headGlanceYaw = Math.sin(t * 0.52 + 0.8) * 6 + Math.sin(t * 1.18) * 1.8;
  const headGlancePitch = Math.sin(t * 0.41 + 2) * 2.4 + Math.sin(t * 1.58) * 0.8;
  const shoulderSettle = Math.sin(t * 1.58 - 0.62) * 2.8 * (isFlowStyle ? 0.55 : 1);
  const breathPresence = Math.max(0.32, 1 - moveBlend * 0.68);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    const idleVal = idleBase[key];
    const gaitVal = lerp(_walkBuf[key], _sprintBuf[key], sprintMix);
    out[key] = lerp(idleVal, gaitVal, moveBlend);
  }
  const idleFactor = 1 - moveBlend;
  const weightLoadL = Math.max(0, weightShift);
  const weightLoadR = Math.max(0, -weightShift);
  out.clavicleBreath += breathPresence * (breath * 0.45 + 0.32) + idleFactor * (Math.abs(guardFloat) * 0.12) + moveBlend * (0.28 + sprintMix * 0.38);
  out.spinePitch += breathPresence * (breath * 3) + idleFactor * (readySpring * 1.2 - 1.1);
  out.neckPitch += breathPresence * (-breathFollow * 1.6) + idleFactor * headGlancePitch;
  out.spineYaw += idleFactor * (weightShift * 7.2) + moveBlend * Math.sin(p.phase) * 2.8;
  out.pelvisYaw += idleFactor * (-weightShift * 4.2);
  out.neckYaw += idleFactor * (-weightShiftLag * 4.8 + headGlanceYaw);
  out.pelvisRoll += idleFactor * (weightShift * 4.6);
  out.spineRoll += idleFactor * (-weightShiftLag * 4.2);
  out.leftHipPitch += idleFactor * (weightShift * 4.5 - weightLoadL * 3.4 + readySpring * 1.4);
  out.rightHipPitch += idleFactor * (-weightShift * 4.5 - weightLoadR * 3.4 + readySpring * 1.4);
  out.leftKnee += idleFactor * (-weightLoadL * 8.5 + weightLoadR * 6.8 + breath * 2 + readySpring * 2.2 - 2.8);
  out.rightKnee += idleFactor * (-weightLoadR * 8.5 + weightLoadL * 6.8 + breath * 2 + readySpring * 2.2 - 2.2);
  out.leftAnkle += idleFactor * (weightShift * 2.6);
  out.rightAnkle += idleFactor * (-weightShift * 2.6);
  out.leftShoulderPitch += breathPresence * (guardFloat * 3.6 + breath * 1.7) + idleFactor * (shoulderSettle * 1);
  out.leftShoulderRoll += idleFactor * (-shoulderSettle * 0.8 + weightShift * 1.8);
  out.leftShoulderYaw += idleFactor * (weightShiftLag * 4.2 + breathFollow * 1.6);
  out.leftElbow += breathPresence * (-guardFloat * 5 + shoulderSettle * 1.2);
  out.rightShoulderPitch += breathPresence * (-guardFloat * 3.2 + breath * 1.5) - idleFactor * (shoulderSettle * 0.85);
  out.rightShoulderRoll += idleFactor * (-shoulderSettle * 0.75 - weightShift * 1.8);
  out.rightShoulderYaw += idleFactor * (-weightShiftLag * 4 - breathFollow * 1.5);
  out.rightElbow += breathPresence * (breathFollow * 3.4 - shoulderSettle * 1.1);
  const strideWave = Math.sin(p.phase);
  const strideCos = Math.cos(p.phase);
  out.leftWristPitch += idleFactor * (wristWaveL * 9 - breathFollow * 2.4 * flowGenericScale) + moveBlend * (-strideCos * (6.5 + sprintMix * 6));
  out.leftWristRoll += idleFactor * (Math.cos(t * 1.35) * 6.8 * flowGenericScale + weightShiftLag * 2.8) + moveBlend * (strideWave * 4.5);
  out.leftWristYaw += idleFactor * (Math.sin(t * 1.12 + 0.5) * 5.6 * flowGenericScale) + moveBlend * (strideCos * 4);
  out.rightWristPitch += idleFactor * (wristWaveR * 8.4 + breathFollow * 2.2 * flowGenericScale) + moveBlend * (strideCos * (6.5 + sprintMix * 6));
  out.rightWristRoll += idleFactor * (-Math.sin(t * 1.42) * 6.5 * flowGenericScale - weightShiftLag * 2.8) + moveBlend * (-strideWave * 4.5);
  out.rightWristYaw += idleFactor * (Math.cos(t * 1.18 + 0.3) * 5.4 * flowGenericScale) + moveBlend * (-strideCos * 4);
  out.fingerCurl += idleFactor * (Math.sin(t * 1.58 + 0.4) * 4.6 * flowGenericScale - 2.2);
  out.leftFingerDelta += idleFactor * (Math.sin(t * 1.58 - 0.78) * 6.2 * flowGenericScale) + moveBlend * (Math.sin(p.phase - 0.5) * 5.5);
  out.rightFingerDelta += idleFactor * (Math.cos(t * 1.58 - 0.52) * 6.2 * flowGenericScale) + moveBlend * (-Math.sin(p.phase - 0.5) * 5.5);
  if (p.element === "earth") {
    const eCoil = Math.sin(t * 1.15);
    const ePulse = Math.cos(t * 2.3);
    out.spineYaw += idleFactor * (eCoil * 4.8);
    out.spineRoll += idleFactor * (-eCoil * 2.4);
    out.leftShoulderPitch += idleFactor * (ePulse * 3.8);
    out.rightShoulderPitch += idleFactor * (-ePulse * 2.8);
    out.leftWristPitch += idleFactor * (eCoil * 6.5);
    out.rightWristYaw += idleFactor * (ePulse * 5.5);
    out.leftFingerDelta += idleFactor * (-4.5 + ePulse * 4);
    out.rightFingerDelta += idleFactor * (6 + ePulse * 2.5);
    out.leftKnee += moveBlend * 5.5;
    out.rightKnee += moveBlend * 5.5;
    out.spinePitch += moveBlend * (1.8 + Math.abs(strideWave) * 1.8);
    out.spineRoll += moveBlend * strideCos * 1.6;
  } else if (p.element === "fire") {
    const fBounce = Math.sin(t * 2.55);
    const fSway = Math.cos(t * 1.275);
    out.spineYaw += idleFactor * (fSway * 9);
    out.pelvisYaw += idleFactor * (-fSway * 5.5);
    out.neckYaw += idleFactor * (-fSway * 6);
    out.spineRoll += idleFactor * (fBounce * 2.6);
    out.leftKnee += idleFactor * (fBounce * 4.8);
    out.rightKnee += idleFactor * (-fBounce * 4.2);
    out.leftShoulderPitch += idleFactor * (fBounce * 5.2 + fSway * 4.2);
    out.leftShoulderYaw += idleFactor * (fSway * 6);
    out.leftElbow += idleFactor * (-fBounce * 6.5);
    out.rightShoulderPitch += idleFactor * (-fBounce * 4.2);
    out.rightElbow += idleFactor * (fBounce * 5);
    out.leftWristPitch += idleFactor * (Math.sin(t * 2.55 - 0.7) * 10.5);
    out.leftWristRoll += idleFactor * (Math.cos(t * 1.275 - 0.5) * 7.5);
    out.rightWristRoll += idleFactor * (-Math.sin(t * 1.275 - 0.6) * 7.5);
    out.leftFingerDelta += idleFactor * (-8 + Math.sin(t * 2.55 - 0.8) * 6);
    out.rightFingerDelta += idleFactor * (4 + Math.cos(t * 2.55 - 0.7) * 4);
    out.spinePitch -= moveBlend * 1.2;
    out.leftElbow += moveBlend * (5.5 + strideWave * 3.2);
    out.rightElbow += moveBlend * (5.5 - strideWave * 3.2);
    out.spineYaw += moveBlend * strideCos * 2.8;
  } else if (p.element === "air") {
    const taiSin = Math.sin(t * 1.28);
    const taiCos = Math.cos(t * 1.28);
    const taiLagSin = Math.sin(t * 1.28 - 0.68);
    const taiLagCos = Math.cos(t * 1.28 - 0.68);
    out.spineYaw += idleFactor * (taiCos * 10.5);
    out.pelvisYaw += idleFactor * (-taiCos * 5.5);
    out.pelvisRoll += idleFactor * (taiSin * 3.8);
    out.spineRoll += idleFactor * (taiLagSin * 5);
    out.neckYaw += idleFactor * (-taiCos * 7.2);
    out.leftShoulderPitch += idleFactor * (taiSin * 14.5);
    out.leftShoulderRoll += idleFactor * (taiCos * 10);
    out.leftShoulderYaw += idleFactor * (taiLagCos * 8.5);
    out.leftElbow += idleFactor * (-taiLagCos * 12);
    out.rightShoulderPitch += idleFactor * (-taiSin * 13);
    out.rightShoulderRoll += idleFactor * (-taiCos * 9.5);
    out.rightShoulderYaw += idleFactor * (-taiLagCos * 8);
    out.rightElbow += idleFactor * (taiLagCos * 11.5);
    out.leftWristPitch += idleFactor * (taiLagSin * 18);
    out.leftWristRoll += idleFactor * (taiLagCos * 13.5);
    out.leftWristYaw += idleFactor * (taiSin * 9.5);
    out.rightWristPitch += idleFactor * (-taiLagSin * 16.5);
    out.rightWristRoll += idleFactor * (-taiLagCos * 12.5);
    out.rightWristYaw += idleFactor * (-taiSin * 9);
    out.leftKnee += idleFactor * (taiSin * 7);
    out.rightKnee += idleFactor * (-taiSin * 7);
    out.fingerCurl = lerp(out.fingerCurl, 14, 0.72);
    out.leftFingerDelta += idleFactor * (taiLagSin * 8.5 - 4);
    out.rightFingerDelta += idleFactor * (-taiLagSin * 8.5 - 2);
    out.leftShoulderRoll += moveBlend * 3.4;
    out.rightShoulderRoll += moveBlend * 3.4;
    out.spineRoll += moveBlend * (p.turnLean * 5.8 + strideCos * 1.8);
    out.spinePitch -= moveBlend * 2.2;
  } else if (p.element === "water") {
    const wPhase = t * 1.38;
    const wSin = Math.sin(wPhase);
    const wCos = Math.cos(wPhase);
    const wHipLead = Math.sin(wPhase + 0.35);
    const wSpineSin = Math.sin(wPhase - 0.18);
    const wSpineCos = Math.cos(wPhase - 0.18);
    const wArmSin = Math.sin(wPhase - 0.45);
    const wArmCos = Math.cos(wPhase - 0.45);
    const wWristSin = Math.sin(wPhase - 0.92);
    const wWristCos = Math.cos(wPhase - 0.92);
    const wSink = Math.sin(wPhase * 2 - 0.3) * 0.5 + 0.5;
    out.leftHipPitch += idleFactor * (wHipLead * 7 - wSink * 3);
    out.rightHipPitch += idleFactor * (-wHipLead * 7 - wSink * 3);
    out.leftKnee += idleFactor * (wHipLead * 9.5 + wSink * 5.5);
    out.rightKnee += idleFactor * (-wHipLead * 9.5 + wSink * 5.5);
    out.leftAnkle += idleFactor * (wHipLead * 4.2);
    out.rightAnkle += idleFactor * (-wHipLead * 4.2);
    out.pelvisPitch += idleFactor * (wSink * 4.5 + wCos * 2.4);
    out.pelvisRoll += idleFactor * (wSin * 6.5);
    out.pelvisYaw += idleFactor * (-wCos * 7.5);
    out.spinePitch += idleFactor * (wSink * 4.8 - wSpineCos * 2.6);
    out.spineRoll += idleFactor * (-wSpineSin * 6.8);
    out.spineYaw += idleFactor * (wSpineCos * 11.8);
    out.neckYaw += idleFactor * (-wSpineCos * 8.2);
    out.clavicleBreath += idleFactor * (Math.sin(wPhase - 0.3) * 0.45);
    out.leftShoulderPitch += idleFactor * (wArmSin * 14.5 + wSink * 5);
    out.leftShoulderRoll += idleFactor * (wArmCos * 9.5 + 2.5);
    out.leftShoulderYaw += idleFactor * (wArmCos * 9);
    out.leftElbow += idleFactor * (-wArmCos * 12.5 + wSink * 4);
    out.rightShoulderPitch += idleFactor * (-wArmSin * 13.5 + wSink * 4.5);
    out.rightShoulderRoll += idleFactor * (-wArmCos * 9 + 2.5);
    out.rightShoulderYaw += idleFactor * (-wArmCos * 8.5);
    out.rightElbow += idleFactor * (wArmCos * 12 + wSink * 4);
    out.leftWristPitch += idleFactor * (wWristSin * 19.5);
    out.leftWristRoll += idleFactor * (wWristCos * 13.5);
    out.leftWristYaw += idleFactor * (wArmSin * 9.5);
    out.rightWristPitch += idleFactor * (-wWristSin * 18);
    out.rightWristRoll += idleFactor * (-wWristCos * 12.5);
    out.rightWristYaw += idleFactor * (-wArmSin * 9);
    out.fingerCurl = lerp(out.fingerCurl, 11, 0.78);
    out.leftFingerDelta += idleFactor * (wWristSin * 8.5 - 3.5);
    out.rightFingerDelta += idleFactor * (-wWristSin * 8.5 - 2.5);
    out.pelvisYaw += moveBlend * strideWave * 4.8;
    out.pelvisRoll += moveBlend * strideCos * 2.6;
    out.spineYaw += moveBlend * (-strideWave * 3.8);
    out.spineRoll += moveBlend * (-strideWave * 3.2);
    out.leftWristRoll += moveBlend * strideCos * 6;
    out.rightWristRoll -= moveBlend * strideCos * 6;
  }
  if (overdrive > 0.01) {
    out.spinePitch += overdrive * 12.5;
    out.pelvisPitch += overdrive * 7.5;
    out.neckPitch -= overdrive * 11;
    out.spineYaw += overdrive * strideCos * 4.5;
    out.pelvisYaw -= overdrive * strideCos * 4;
    out.leftShoulderPitch += overdrive * (-strideCos * 14);
    out.rightShoulderPitch += overdrive * (strideCos * 14);
    out.leftElbow += overdrive * (8 + Math.max(0, -strideCos) * 10);
    out.rightElbow += overdrive * (8 + Math.max(0, strideCos) * 10);
    out.leftHipPitch += overdrive * (strideCos * 9 + 4);
    out.rightHipPitch += overdrive * (-strideCos * 9 + 4);
    out.leftKnee = Math.min(134, out.leftKnee + overdrive * (Math.max(0, -strideCos) * 16));
    out.rightKnee = Math.min(134, out.rightKnee + overdrive * (Math.max(0, strideCos) * 16));
    out.fingerCurl = lerp(out.fingerCurl, 88, overdrive * 0.75);
    out.leftWristPitch += overdrive * (-strideCos * 8);
    out.rightWristPitch += overdrive * (strideCos * 8);
  }
  const turnSign = p.turnLean;
  const pivotWeight = Math.min(1, turnAmt * 1.15);
  out.neckYaw += turnSign * (20 * moveBlend + 24 * idleFactor);
  out.spineYaw += turnSign * (15 * moveBlend + 16 * idleFactor);
  out.pelvisYaw += moveBlend * strideWave * (2.2 + overdrive * 3) - turnSign * (7 * moveBlend + 9 * idleFactor);
  out.spineRoll += turnSign * (moveBlend * (16 + overdrive * 4) + idleFactor * 6.5);
  out.pelvisRoll += turnSign * (moveBlend * (10.5 + overdrive * 2.5) + idleFactor * 4.2);
  if (pivotWeight > 0.04) {
    out.spinePitch += idleFactor * pivotWeight * 5.5;
    out.leftKnee += idleFactor * pivotWeight * (9 + Math.max(0, turnSign) * 6);
    out.rightKnee += idleFactor * pivotWeight * (9 + Math.max(0, -turnSign) * 6);
    out.leftShoulderPitch += idleFactor * (-turnSign * 8);
    out.rightShoulderPitch += idleFactor * (turnSign * 8);
    out.leftWristRoll += idleFactor * (turnSign * 8);
    out.rightWristRoll += idleFactor * (-turnSign * 8);
  }
  out.spinePitch += moveBlend * p.accelLean * 3;
  out.pelvisPitch += moveBlend * p.accelLean * 1.6;
  const crouchAmt = p.crouching ? 1 : 0;
  const compressAmt = clamp01(p.landingCompression);
  if (crouchAmt > 0 || compressAmt > 0.01) {
    const kAdd = crouchAmt * 68 + compressAmt * 48;
    const hAdd = crouchAmt * 42 + compressAmt * 31;
    const aAdd = crouchAmt * 22 + compressAmt * 18;
    out.spinePitch += crouchAmt * 22 + compressAmt * 15;
    out.pelvisPitch += crouchAmt * 14 + compressAmt * 10;
    out.neckPitch -= crouchAmt * 16 + compressAmt * 9;
    out.leftHipPitch += hAdd;
    out.rightHipPitch += hAdd;
    out.leftKnee = Math.min(136, out.leftKnee + kAdd);
    out.rightKnee = Math.min(136, out.rightKnee + kAdd);
    out.leftAnkle = Math.min(35, out.leftAnkle + aAdd);
    out.rightAnkle = Math.min(35, out.rightAnkle + aAdd);
    out.leftShoulderPitch += crouchAmt * 22 + compressAmt * 16;
    out.rightShoulderPitch += crouchAmt * 22 + compressAmt * 16;
    out.leftShoulderRoll += compressAmt * 10;
    out.rightShoulderRoll += compressAmt * 10;
    out.leftElbow = Math.max(out.leftElbow, crouchAmt * 56 + compressAmt * 38);
    out.rightElbow = Math.max(out.rightElbow, crouchAmt * 56 + compressAmt * 38);
  }
  const airBuoyancy = p.element === "air" ? 0.028 * moveBlend * (1 - crouchAmt) : 0;
  const overdriveBounce = overdrive * (0.012 + 0.018 * Math.max(0, Math.sin(p.phase * 2 - 0.6)));
  let flightLift = lerp(walkLift, sprintLift, sprintMix) * moveBlend * (1 - crouchAmt * 0.8) + airBuoyancy + overdriveBounce;
  const rideBlend = clamp01(p.rockRideBlend);
  if (rideBlend > 0.01) {
    if (p.element === "fire") {
      const hoverFloat = Math.sin(p.time * 2.4);
      const hoverSway = Math.cos(p.time * 1.55);
      const pedalMicro = Math.sin(p.time * 3.1);
      if (p.specialRideActive) {
        const flySpeed = smoothstep(0.08, 0.78, m);
        const upClimb = clamp01(p.vy / 4.6);
        const downDescend = clamp01(-p.vy / 4.6);
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], FIRE_FLIGHT_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (flySpeed * 26 - upClimb * 22 + downDescend * 12 + hoverFloat * 2.2);
        out.pelvisPitch += rideBlend * (flySpeed * 32 - upClimb * 26 + downDescend * 10);
        out.neckPitch += rideBlend * (-flySpeed * 22 + upClimb * 11 + downDescend * 10);
        out.spineRoll += rideBlend * (p.turnLean * 26 + hoverSway * 2.6);
        out.pelvisRoll += rideBlend * (p.turnLean * 18);
        out.neckYaw += rideBlend * (-p.turnLean * 16);
        out.leftShoulderPitch += rideBlend * (-flySpeed * 12 - upClimb * 12 + downDescend * 58 + hoverFloat * 3.4);
        out.rightShoulderPitch += rideBlend * (-flySpeed * 12 - upClimb * 12 + downDescend * 52 - hoverFloat * 3.4);
        out.leftShoulderRoll += rideBlend * (-flySpeed * 10 + downDescend * 22 + Math.abs(p.turnLean) * 14);
        out.rightShoulderRoll += rideBlend * (-flySpeed * 10 + downDescend * 22 + Math.abs(p.turnLean) * 14);
        out.leftElbow += rideBlend * (downDescend * 34 + hoverSway * 4);
        out.rightElbow += rideBlend * (downDescend * 36 - hoverSway * 4);
        out.leftHipPitch += rideBlend * (upClimb * 12 + downDescend * 28 + pedalMicro * 3.5);
        out.rightHipPitch += rideBlend * (-upClimb * 14 + downDescend * 20 - pedalMicro * 3.5);
        out.leftKnee += rideBlend * (downDescend * 36 + pedalMicro * 4.5);
        out.rightKnee += rideBlend * (downDescend * 28 - pedalMicro * 4.5);
        out.leftAnkle += rideBlend * (-upClimb * 8 + downDescend * 18);
        out.rightAnkle += rideBlend * (-upClimb * 8 + downDescend * 18);
        flightLift = lerp(flightLift, (0.04 + hoverFloat * 0.042 + upClimb * 0.03) * rideBlend, rideBlend);
      } else {
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], FIRE_HOVER_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (m * 20 + hoverFloat * 2.4);
        out.pelvisPitch += rideBlend * (m * 14);
        out.neckPitch += rideBlend * (-m * 14);
        out.spineRoll += rideBlend * (p.turnLean * 22 + hoverSway * 2.6);
        out.pelvisRoll += rideBlend * (p.turnLean * 14);
        out.neckYaw += rideBlend * (-p.turnLean * 16);
        out.leftShoulderPitch += rideBlend * (-m * 16 + hoverFloat * 3.8);
        out.rightShoulderPitch += rideBlend * (-m * 18 - hoverFloat * 3.8);
        out.leftShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 14);
        out.rightShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 14);
        out.leftHipPitch += rideBlend * (-m * 14 + pedalMicro * 2.5);
        out.rightHipPitch += rideBlend * (-m * 18 - pedalMicro * 2.5);
        out.leftKnee += rideBlend * (hoverFloat * 4);
        out.rightKnee += rideBlend * (-hoverFloat * 4);
        flightLift = lerp(flightLift, 0, rideBlend);
      }
    } else if (p.element === "air") {
      if (p.specialRideActive) {
        const soarFloat = Math.sin(p.time * 2.2);
        const soarSway = Math.cos(p.time * 1.45);
        const legDrift = Math.sin(p.time * 2.7);
        const flySpeed = smoothstep(0.08, 0.78, m);
        const upClimb = clamp01(p.vy / 4.8);
        const downDescend = clamp01(-p.vy / 4.8);
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], AIR_FLIGHT_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (flySpeed * 28 - upClimb * 24 + downDescend * 8 + soarFloat * 2.8);
        out.pelvisPitch += rideBlend * (flySpeed * 30 - upClimb * 24 + downDescend * 6);
        out.neckPitch += rideBlend * (-flySpeed * 24 + upClimb * 12 + downDescend * 12);
        out.spineRoll += rideBlend * (p.turnLean * 28 + soarSway * 3.6);
        out.pelvisRoll += rideBlend * (p.turnLean * 18);
        out.neckYaw += rideBlend * (-p.turnLean * 18);
        out.leftShoulderPitch += rideBlend * (soarFloat * 5.2 - flySpeed * 10 - upClimb * 14 + downDescend * 34 - p.turnLean * 8);
        out.rightShoulderPitch += rideBlend * (-soarFloat * 5.2 - flySpeed * 10 - upClimb * 14 + downDescend * 30 + p.turnLean * 8);
        out.leftShoulderRoll += rideBlend * (soarSway * 4.5 + downDescend * 18 + Math.abs(p.turnLean) * 12);
        out.rightShoulderRoll += rideBlend * (-soarSway * 4.5 + downDescend * 18 + Math.abs(p.turnLean) * 12);
        out.leftElbow += rideBlend * (downDescend * 18);
        out.rightElbow += rideBlend * (downDescend * 18);
        out.leftHipPitch += rideBlend * (upClimb * 14 + downDescend * 22 + legDrift * 4);
        out.rightHipPitch += rideBlend * (-upClimb * 10 + downDescend * 16 - legDrift * 4);
        out.leftKnee += rideBlend * (downDescend * 24 + legDrift * 5);
        out.rightKnee += rideBlend * (downDescend * 20 - legDrift * 5);
        flightLift = lerp(flightLift, (0.048 + soarFloat * 0.048 + upClimb * 0.03) * rideBlend, rideBlend);
      } else {
        const scFloat = Math.sin(p.time * 3.2);
        const scSway = Math.cos(p.time * 2.1);
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], AIR_SCOOTER_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (m * 14 + scFloat * 2.5);
        out.pelvisPitch += rideBlend * (m * 8);
        out.neckPitch += rideBlend * (-m * 10);
        out.spineRoll += rideBlend * (p.turnLean * 22 + scSway * 3);
        out.pelvisRoll += rideBlend * (p.turnLean * 14);
        out.neckYaw += rideBlend * (-p.turnLean * 16);
        out.leftShoulderPitch += rideBlend * (scSway * 7 - p.turnLean * 10);
        out.rightShoulderPitch += rideBlend * (-scSway * 7 + p.turnLean * 10);
        out.leftShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 12);
        out.rightShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 12);
        flightLift = lerp(flightLift, 0, rideBlend);
      }
    } else if (p.element === "water") {
      const iceFloat = Math.sin(p.time * 2.8);
      const iceSway = Math.cos(p.time * 1.9);
      const climbFrac = p.specialRideActive ? Math.max(-1, Math.min(1, p.vy / 4.5)) : 0;
      const dropBend = Math.max(0, -climbFrac);
      const climbPush = Math.max(0, climbFrac);
      for (let i = 0; i < ANGLE_KEYS.length; i++) {
        const key = ANGLE_KEYS[i];
        out[key] = lerp(out[key], ICE_RIDE_POSE[key], rideBlend);
      }
      out.spinePitch += rideBlend * (m * 12 - climbFrac * 12 + dropBend * 8 + iceFloat * 2);
      out.pelvisPitch += rideBlend * (-climbFrac * 9 + dropBend * 6);
      out.neckPitch += rideBlend * (climbFrac * 6 - dropBend * 4);
      out.spineRoll += rideBlend * (p.turnLean * 22 + iceSway * 2.8);
      out.pelvisRoll += rideBlend * (p.turnLean * 13);
      out.neckYaw += rideBlend * (-p.turnLean * 16);
      out.leftKnee += rideBlend * (climbPush * 10 + dropBend * 18);
      out.rightKnee += rideBlend * (climbPush * 10 + dropBend * 16);
      out.leftShoulderPitch += rideBlend * (iceSway * 5.5 - p.turnLean * 8 + climbPush * 14 - dropBend * 12);
      out.rightShoulderPitch += rideBlend * (-iceSway * 5 + p.turnLean * 9 + climbPush * 14 - dropBend * 12);
      out.leftShoulderRoll += rideBlend * (dropBend * 10 + Math.abs(p.turnLean) * 12);
      out.rightShoulderRoll += rideBlend * (dropBend * 10 + Math.abs(p.turnLean) * 12);
      flightLift = lerp(flightLift, 0, rideBlend);
    } else {
      const ridePump = Math.sin(p.time * (2.6 + m * 5.2));
      const surfSway = Math.cos(p.time * (1.8 + m * 2.5));
      const climbFrac = p.specialRideActive ? Math.max(-1, Math.min(1, p.vy / 4.5)) : 0;
      const upPush = Math.max(0, climbFrac);
      const downDrop = Math.max(0, -climbFrac);
      for (let i = 0; i < ANGLE_KEYS.length; i++) {
        const key = ANGLE_KEYS[i];
        out[key] = lerp(out[key], ROCK_RIDE_POSE[key], rideBlend);
      }
      out.spinePitch += rideBlend * (m * (p.specialRideActive ? 10 : 9) - upPush * 9 + downDrop * 12 + (p.specialRideActive ? surfSway * 1.4 : ridePump * 2.4));
      out.pelvisPitch += rideBlend * (-upPush * 6 + downDrop * 8);
      out.spineRoll += rideBlend * (p.turnLean * 18 + surfSway * (p.specialRideActive ? 2 : 3));
      out.pelvisRoll += rideBlend * (p.turnLean * 11);
      out.neckYaw += rideBlend * (-p.turnLean * 14);
      out.leftKnee += rideBlend * (p.specialRideActive ? upPush * 12 + downDrop * 22 + surfSway * 2.2 : ridePump * 6.5);
      out.rightKnee += rideBlend * (p.specialRideActive ? upPush * 12 + downDrop * 20 + surfSway * 2 : ridePump * 6);
      out.leftShoulderPitch += rideBlend * (surfSway * 5 - p.turnLean * 8 + upPush * 26 - downDrop * 16);
      out.rightShoulderRoll += rideBlend * (downDrop * 14 + Math.abs(p.turnLean) * 14);
      out.leftShoulderRoll += rideBlend * (downDrop * 12 + upPush * 6);
      out.rightShoulderPitch += rideBlend * (-surfSway * 4.5 + p.turnLean * 10 + upPush * 34 - downDrop * 18);
      out.leftElbow += rideBlend * (-upPush * 10 + downDrop * 16);
      out.rightElbow += rideBlend * (-upPush * 14 + downDrop * 18);
      flightLift = lerp(flightLift, 0, rideBlend);
    }
  }
  const brakeAmt = clamp01(p.brakeIntensity ?? 0);
  if (brakeAmt > 0.01) {
    const bSide = (p.brakeSide ?? 1) >= 0 ? 1 : -1;
    if (rideBlend >= 0.4) {
      const rb = brakeAmt * rideBlend;
      if (p.element === "fire") {
        out.pelvisPitch -= rb * 26;
        out.spinePitch -= rb * 32;
        out.neckPitch += rb * 24;
        out.spineRoll += rb * bSide * 10;
        out.leftHipPitch += rb * 38;
        out.rightHipPitch += rb * 30;
        out.leftKnee += rb * 26;
        out.rightKnee += rb * 22;
        out.leftAnkle -= rb * 16;
        out.rightAnkle -= rb * 14;
        out.leftShoulderPitch += rb * 34;
        out.rightShoulderPitch += rb * 30;
        out.leftShoulderRoll += rb * 24;
        out.rightShoulderRoll += rb * 24;
        out.leftElbow += rb * 20;
        out.rightElbow += rb * 20;
      } else if (p.element === "air") {
        out.pelvisPitch -= rb * 22;
        out.spinePitch -= rb * 26;
        out.neckPitch += rb * 20;
        out.spineRoll += rb * bSide * 12;
        out.leftHipPitch += rb * 32;
        out.rightHipPitch += rb * 26;
        out.leftKnee += rb * 34;
        out.rightKnee += rb * 28;
        out.leftShoulderPitch += rb * 24;
        out.rightShoulderPitch += rb * 24;
        out.leftShoulderRoll += rb * 38;
        out.rightShoulderRoll += rb * 38;
        out.leftElbow += rb * 16;
        out.rightElbow += rb * 16;
      } else {
        out.pelvisYaw += rb * bSide * 24;
        out.pelvisPitch -= rb * 15;
        out.pelvisRoll -= rb * bSide * 12;
        out.spineYaw -= rb * bSide * 14;
        out.spinePitch -= rb * 22;
        out.spineRoll += rb * bSide * 15;
        out.neckPitch += rb * 16;
        out.neckYaw -= rb * bSide * 12;
        out.leftKnee = Math.min(128, out.leftKnee + rb * 32);
        out.rightKnee = Math.min(128, out.rightKnee + rb * 30);
        out.leftShoulderRoll += rb * 28;
        out.rightShoulderRoll += rb * 26;
        out.leftShoulderPitch += rb * (bSide > 0 ? 22 : -18);
        out.rightShoulderPitch += rb * (bSide > 0 ? -18 : 22);
      }
    } else if (p.airFactor < 0.25) {
      const gb = brakeAmt * (1 - p.airFactor * 4) * (1 - rideBlend);
      const leadLeft = bSide > 0;
      out.pelvisPitch = lerp(out.pelvisPitch, -14, gb);
      out.pelvisYaw = lerp(out.pelvisYaw, bSide * 28, gb);
      out.pelvisRoll = lerp(out.pelvisRoll, -bSide * 10, gb);
      out.spinePitch = lerp(out.spinePitch, -20, gb);
      out.spineYaw = lerp(out.spineYaw, -bSide * 20, gb);
      out.spineRoll = lerp(out.spineRoll, -bSide * 12, gb);
      out.neckPitch = lerp(out.neckPitch, 18, gb);
      out.neckYaw = lerp(out.neckYaw, -bSide * 10, gb);
      out.leftHipPitch = lerp(out.leftHipPitch, leadLeft ? 54 : -26, gb);
      out.rightHipPitch = lerp(out.rightHipPitch, leadLeft ? -26 : 54, gb);
      out.leftHipRoll = lerp(out.leftHipRoll, 16, gb);
      out.rightHipRoll = lerp(out.rightHipRoll, 16, gb);
      out.leftKnee = lerp(out.leftKnee, leadLeft ? 48 : 66, gb);
      out.rightKnee = lerp(out.rightKnee, leadLeft ? 66 : 48, gb);
      out.leftAnkle = lerp(out.leftAnkle, leadLeft ? -24 : 16, gb);
      out.rightAnkle = lerp(out.rightAnkle, leadLeft ? 16 : -24, gb);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, leadLeft ? -20 : 42, gb);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, leadLeft ? 42 : -20, gb);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 46, gb);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 42, gb);
      out.leftElbow = lerp(out.leftElbow, leadLeft ? 54 : 78, gb);
      out.rightElbow = lerp(out.rightElbow, leadLeft ? 78 : 54, gb);
      out.fingerCurl = lerp(out.fingerCurl, 18, gb);
      flightLift = lerp(flightLift, -0.055, gb * 0.8);
    }
  }
  if (p.airFactor > 0.01) {
    const a = p.airFactor;
    const altAbove = p.heightAboveGround ?? 1.2;
    const rise = clamp01(p.vy / 4.2);
    const fall = clamp01(-p.vy / 5.4);
    const apexFloat = 1 - Math.max(rise, fall);
    const highDropFactor = smoothstep(1.1, 3.2, altAbove);
    const windSway = Math.sin(p.time * 5.2) * (0.35 + highDropFactor * 0.65) * fall;
    const windCounter = Math.cos(p.time * 3.9) * (0.35 + highDropFactor * 0.65) * fall;
    const brace = clamp01((-p.vy - 0.6) / 3.8) * clamp01((1.25 - altAbove) / 1.05);
    const riseSpine = 7 - rise * 4;
    const fallSpine = 12 - fall * (4 + highDropFactor * 7) + brace * 18;
    const targetSpinePitch = lerp(fallSpine, riseSpine, rise) - apexFloat * 3;
    out.spinePitch = lerp(out.spinePitch, targetSpinePitch, a);
    out.spineRoll = lerp(out.spineRoll, windCounter * 4 * (1 - brace) + p.turnLean * 8, a);
    out.neckPitch = lerp(out.neckPitch, -5 * rise + fall * 13 + brace * 7, a);
    out.pelvisPitch = lerp(out.pelvisPitch, 4 * rise - 4 * fall + brace * 11, a);
    const armL = rise * 74 + apexFloat * 40 + fall * (30 + highDropFactor * 28) + brace * 12;
    const armR = rise * 44 + apexFloat * 32 + fall * (22 + highDropFactor * 22) + brace * 14;
    const rollOut = 18 * rise + 26 * apexFloat + (28 + highDropFactor * 28) * fall - brace * 12;
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, armL + windSway * 9, a);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, armR - windSway * 9, a);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, rollOut + windCounter * 6, a);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, rollOut + 4 - windCounter * 6, a);
    out.leftElbow = lerp(out.leftElbow, 76 * rise + 56 * apexFloat + (38 - highDropFactor * 10) * fall + brace * 32, a);
    out.rightElbow = lerp(out.rightElbow, 82 * rise + 60 * apexFloat + (42 - highDropFactor * 10) * fall + brace * 34, a);
    out.fingerCurl = lerp(out.fingerCurl, 22 - fall * 8 + brace * 24, a);
    const lHipTarget = rise * 64 + apexFloat * 42 + fall * 24 + brace * 24;
    const rHipTarget = -rise * 14 + apexFloat * 18 + fall * 10 + brace * 26;
    const lKneeTarget = rise * 92 + apexFloat * 68 + fall * (32 + highDropFactor * 10) + brace * 38;
    const rKneeTarget = rise * 28 + apexFloat * 46 + fall * (22 + highDropFactor * 8) + brace * 38;
    const lAnkleTarget = rise * -18 + apexFloat * -16 + fall * -18 + brace * 28;
    const rAnkleTarget = rise * -28 + apexFloat * -16 + fall * -14 + brace * 26;
    out.leftHipPitch = lerp(out.leftHipPitch, lHipTarget + windSway * 5, a);
    out.rightHipPitch = lerp(out.rightHipPitch, rHipTarget - windSway * 5, a);
    out.leftKnee = lerp(out.leftKnee, lKneeTarget + windCounter * 5, a);
    out.rightKnee = lerp(out.rightKnee, rKneeTarget - windCounter * 5, a);
    out.leftAnkle = lerp(out.leftAnkle, lAnkleTarget, a);
    out.rightAnkle = lerp(out.rightAnkle, rAnkleTarget, a);
    const diveBlend = clamp01(p.fallDiveBlend ?? 0);
    if (diveBlend > 0.01) {
      const w = diveBlend * a;
      const streamline = smoothstep(0.32, 1, diveBlend);
      const flutterA = Math.sin(p.time * 18) * 3.4;
      const flutterB = Math.cos(p.time * 15.5) * 3;
      out.pelvisPitch = lerp(out.pelvisPitch, lerp(78, 88, streamline), w);
      out.pelvisRoll = lerp(out.pelvisRoll, p.turnLean * 26, w);
      out.spinePitch = lerp(out.spinePitch, lerp(-20, -10, streamline), w);
      out.spineRoll = lerp(out.spineRoll, p.turnLean * 14 + Math.sin(p.time * 9) * 2.2, w);
      out.neckPitch = lerp(out.neckPitch, -54, w);
      out.neckYaw = lerp(out.neckYaw, -p.turnLean * 12, w);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, lerp(18, -36, streamline) + flutterA * 0.6, w);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, lerp(18, -36, streamline) - flutterA * 0.6, w);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, lerp(62, 34, streamline) + flutterB, w);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, lerp(62, 34, streamline) - flutterB, w);
      out.leftShoulderYaw = lerp(out.leftShoulderYaw, -16, w);
      out.rightShoulderYaw = lerp(out.rightShoulderYaw, -16, w);
      out.leftElbow = lerp(out.leftElbow, lerp(56, 26, streamline) + Math.abs(flutterA), w);
      out.rightElbow = lerp(out.rightElbow, lerp(56, 26, streamline) + Math.abs(flutterB), w);
      out.fingerCurl = lerp(out.fingerCurl, 10, w);
      out.leftHipPitch = lerp(out.leftHipPitch, lerp(-14, -8, streamline) + flutterA * 0.4, w);
      out.rightHipPitch = lerp(out.rightHipPitch, lerp(-10, -4, streamline) - flutterA * 0.4, w);
      out.leftHipRoll = lerp(out.leftHipRoll, 16, w);
      out.rightHipRoll = lerp(out.rightHipRoll, 16, w);
      out.leftKnee = lerp(out.leftKnee, lerp(54, 28, streamline) + flutterB * 0.8, w);
      out.rightKnee = lerp(out.rightKnee, lerp(48, 24, streamline) - flutterB * 0.8, w);
      out.leftAnkle = lerp(out.leftAnkle, -24, w);
      out.rightAnkle = lerp(out.rightAnkle, -24, w);
    }
    flightLift = 0;
  }
  return { verticalLift: flightLift };
}
const ATTACK_DURATION = {
  earth: {
    hand1: 1.45,
    hand2: 2.45,
    leg1: 1.45,
    leg2: 1.45
  },
  fire: {
    hand1: 1.85,
    hand2: 2.82,
    leg1: 1.72,
    leg2: 2.05
  },
  air: {
    hand1: 1.82,
    hand2: 2.72,
    leg1: 1.85,
    leg2: 1.72
  },
  water: {
    hand1: 1.94,
    hand2: 2.86,
    leg1: 2,
    leg2: 1.95
  }
};
function getAttackDuration(element, type) {
  return ATTACK_DURATION[element][type];
}
const EARTH_HAND1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) },
  {
    // 0.14 (0.20s): Sink into deep Hung Gar low stance, palms gripping earth
    t: 0.14,
    verticalLift: 0,
    forwardSpeedBoost: 0.15,
    angles: makePose({
      neckPitch: 14,
      neckYaw: -8,
      spinePitch: 28,
      spineYaw: 12,
      pelvisPitch: 15,
      pelvisYaw: 8,
      leftShoulderPitch: 52,
      leftShoulderRoll: 16,
      leftElbow: 36,
      rightShoulderPitch: 58,
      rightShoulderRoll: 14,
      rightElbow: 28,
      fingerCurl: 62,
      leftFingerDelta: -6,
      rightFingerDelta: 12,
      leftHipPitch: 46,
      leftHipRoll: 14,
      leftHipYaw: 12,
      leftKnee: 64,
      leftAnkle: 16,
      rightHipPitch: 38,
      rightHipRoll: 14,
      rightHipYaw: 14,
      rightKnee: 60,
      rightAnkle: 16
    })
  },
  {
    // 0.28 (0.41s): Pull boulder up in front of chest with lead Tiger Claw & chamber tight right fist at ribs
    t: 0.28,
    verticalLift: 0.01,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckPitch: 3,
      neckYaw: -16,
      spinePitch: 8,
      spineYaw: -22,
      pelvisPitch: 6,
      pelvisYaw: -24,
      leftShoulderPitch: 74,
      leftShoulderRoll: 16,
      leftShoulderYaw: -18,
      leftElbow: 48,
      rightShoulderPitch: -8,
      rightShoulderRoll: 18,
      rightShoulderYaw: 6,
      rightElbow: 114,
      fingerCurl: 92,
      leftFingerDelta: -44,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftHipYaw: 12,
      leftKnee: 46,
      leftAnkle: 12,
      rightHipPitch: -12,
      rightHipRoll: 10,
      rightHipYaw: 22,
      rightKnee: 36
    })
  },
  {
    // 0.44 (0.64s): CHARGE BREATH — right iron fist chambered tight by ribs, left Tiger-Claw aiming at hovering boulder!
    t: 0.44,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -20,
      spinePitch: 8,
      spineYaw: -28,
      pelvisPitch: 6,
      pelvisYaw: -28,
      leftShoulderPitch: 78,
      leftShoulderRoll: 14,
      leftShoulderYaw: -20,
      leftElbow: 42,
      rightShoulderPitch: -12,
      rightShoulderRoll: 16,
      rightShoulderYaw: 8,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: -44,
      rightFingerDelta: 0,
      leftHipPitch: 36,
      leftHipRoll: 12,
      leftHipYaw: 12,
      leftKnee: 48,
      leftAnkle: 14,
      rightHipPitch: -14,
      rightHipRoll: 10,
      rightHipYaw: 24,
      rightKnee: 38
    })
  },
  {
    // 0.53 (0.77s): Explosive Hung Gar straight iron-fist punch blasts boulder straight forward at 0.76s!
    t: 0.53,
    verticalLift: 0,
    forwardSpeedBoost: 1.6,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -28,
      spinePitch: 12,
      spineYaw: 28,
      spineRoll: -3,
      pelvisPitch: 6,
      pelvisYaw: 16,
      leftShoulderPitch: 12,
      leftShoulderRoll: 14,
      leftShoulderYaw: 0,
      leftElbow: 114,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 36,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 42,
      leftHipRoll: 10,
      leftHipYaw: 12,
      leftKnee: 52,
      leftAnkle: 14,
      rightHipPitch: -24,
      rightHipYaw: 22,
      rightKnee: 18,
      rightAnkle: -18
    })
  },
  {
    // 0.72 (1.04s): Rooted straight-punch follow-through hold before returning to guard
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -22,
      spinePitch: 10,
      spineYaw: 22,
      spineRoll: -2,
      pelvisPitch: 5,
      pelvisYaw: 14,
      leftShoulderPitch: 18,
      leftShoulderRoll: 14,
      leftShoulderYaw: 0,
      leftElbow: 102,
      rightShoulderPitch: 98,
      rightShoulderRoll: 4,
      rightShoulderYaw: 30,
      rightElbow: 10,
      fingerCurl: 90,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 10,
      leftHipYaw: 10,
      leftKnee: 42,
      leftAnkle: 12,
      rightHipPitch: -18,
      rightHipYaw: 20,
      rightKnee: 22,
      rightAnkle: -12
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) }
];
const ROCK_BARRAGE_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) },
  {
    // 0.10 (0.24s): Drop low gathering earth qi
    t: 0.1,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 8,
      neckYaw: 0,
      spinePitch: 20,
      spineYaw: 0,
      pelvisPitch: 12,
      pelvisYaw: 0,
      leftShoulderPitch: 20,
      leftShoulderRoll: 26,
      leftElbow: 64,
      rightShoulderPitch: 20,
      rightShoulderRoll: 26,
      rightElbow: 64,
      fingerCurl: 16,
      leftHipPitch: 42,
      leftHipRoll: 18,
      leftHipYaw: 14,
      leftKnee: 58,
      leftAnkle: 16,
      rightHipPitch: 42,
      rightHipRoll: 18,
      rightHipYaw: 14,
      rightKnee: 58,
      rightAnkle: 16
    })
  },
  {
    // 0.24 (0.56s): Sweep arms wide & upward lifting 6 rocks into orbit
    t: 0.24,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: -4,
      neckYaw: 0,
      spinePitch: 6,
      spineYaw: 0,
      pelvisPitch: 6,
      pelvisYaw: 0,
      leftShoulderPitch: 54,
      leftShoulderRoll: 50,
      leftElbow: 58,
      rightShoulderPitch: 54,
      rightShoulderRoll: 50,
      rightElbow: 58,
      fingerCurl: 10,
      leftHipPitch: 34,
      leftHipRoll: 16,
      leftHipYaw: 14,
      leftKnee: 50,
      leftAnkle: 14,
      rightHipPitch: 34,
      rightHipRoll: 16,
      rightHipYaw: 14,
      rightKnee: 50,
      rightAnkle: 14
    })
  },
  {
    // 0.31 (0.73s): CHARGE BREATH — fists chambered tight at ribs before straight punch barrage
    t: 0.31,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 2,
      neckYaw: 8,
      spinePitch: 8,
      spineYaw: -12,
      pelvisPitch: 5,
      pelvisYaw: -6,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 32,
      leftHipRoll: 14,
      leftHipYaw: 14,
      leftKnee: 46,
      leftAnkle: 12,
      rightHipPitch: 32,
      rightHipRoll: 14,
      rightHipYaw: 14,
      rightKnee: 46,
      rightAnkle: 12
    })
  },
  {
    // 0.365 (0.86s): Punch 1 — Crisp Left Lead Jab
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.3,
    angles: makePose({
      neckYaw: 18,
      spinePitch: 9,
      spineYaw: -18,
      spineRoll: 3,
      pelvisPitch: 5,
      pelvisYaw: -10,
      leftShoulderPitch: 102,
      leftShoulderRoll: 3,
      leftShoulderYaw: 22,
      leftElbow: 6,
      rightShoulderPitch: 10,
      rightShoulderRoll: 12,
      rightShoulderYaw: -12,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftKnee: 46,
      rightHipPitch: 18,
      rightHipRoll: 12,
      rightKnee: 40
    })
  },
  {
    // 0.455 (1.07s): Punch 2 — Driving Right Cross
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      neckYaw: -22,
      spinePitch: 12,
      spineYaw: 20,
      spineRoll: -4,
      pelvisPitch: 6,
      pelvisYaw: 12,
      leftShoulderPitch: 14,
      leftShoulderRoll: 12,
      leftShoulderYaw: -12,
      leftElbow: 118,
      rightShoulderPitch: 108,
      rightShoulderRoll: 2,
      rightShoulderYaw: 26,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 20,
      leftHipRoll: 12,
      leftKnee: 40,
      rightHipPitch: 34,
      rightHipRoll: 12,
      rightKnee: 46
    })
  },
  {
    // 0.545 (1.28s): Punch 3 — Dipping Left Hook-Drive
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.22,
    angles: makePose({
      neckYaw: 20,
      spinePitch: 14,
      spineYaw: -22,
      spineRoll: 5,
      pelvisPitch: 7,
      pelvisYaw: -12,
      leftShoulderPitch: 98,
      leftShoulderRoll: 14,
      leftShoulderYaw: 28,
      leftElbow: 16,
      rightShoulderPitch: 18,
      rightShoulderRoll: 14,
      rightShoulderYaw: -16,
      rightElbow: 116,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 36,
      leftHipRoll: 12,
      leftKnee: 50,
      rightHipPitch: 16,
      rightHipRoll: 12,
      rightKnee: 44
    })
  },
  {
    // 0.635 (1.49s): Punch 4 — High Right Overhand Cross
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      neckYaw: -22,
      spinePitch: 9,
      spineYaw: 22,
      spineRoll: -5,
      pelvisPitch: 5,
      pelvisYaw: 12,
      leftShoulderPitch: 12,
      leftShoulderRoll: 12,
      leftShoulderYaw: -14,
      leftElbow: 118,
      rightShoulderPitch: 112,
      rightShoulderRoll: 5,
      rightShoulderYaw: 28,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 18,
      leftHipRoll: 12,
      leftKnee: 38,
      rightHipPitch: 34,
      rightHipRoll: 12,
      rightKnee: 44
    })
  },
  {
    // 0.725 (1.70s): Punch 5 — Rising Left Straight Drive
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      neckYaw: 22,
      spinePitch: 8,
      spineYaw: -21,
      spineRoll: 4,
      pelvisPitch: 4,
      pelvisYaw: -11,
      leftShoulderPitch: 109,
      leftShoulderRoll: 2,
      leftShoulderYaw: 26,
      leftElbow: 4,
      rightShoulderPitch: 14,
      rightShoulderRoll: 12,
      rightShoulderYaw: -14,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 32,
      leftHipRoll: 12,
      leftKnee: 42,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 40
    })
  },
  {
    // 0.815 (1.91s): Punch 6 — Final Lunging Right Iron Finisher
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.45,
    angles: makePose({
      neckYaw: -24,
      spinePitch: 13,
      spineYaw: 25,
      spineRoll: -5,
      pelvisPitch: 7,
      pelvisYaw: 14,
      leftShoulderPitch: -10,
      leftShoulderRoll: 10,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 107,
      rightShoulderRoll: 2,
      rightShoulderYaw: 30,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 24,
      leftHipRoll: 12,
      leftKnee: 40,
      rightHipPitch: 30,
      rightHipRoll: 12,
      rightKnee: 44
    })
  },
  {
    // 0.89 (2.09s): Exhale & hold final straight punch briefly before guard return
    t: 0.89,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckYaw: -16,
      spinePitch: 10,
      spineYaw: 14,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: 14,
      leftShoulderRoll: 12,
      leftElbow: 102,
      rightShoulderPitch: 96,
      rightShoulderRoll: 4,
      rightShoulderYaw: 22,
      rightElbow: 12,
      fingerCurl: 90,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 24,
      leftHipRoll: 12,
      leftKnee: 38,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 36
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) }
];
const EARTH_WALL_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) },
  {
    // 0.16 (0.23s): Gather & lift right knee high
    t: 0.16,
    verticalLift: 0.025,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -4,
      spinePitch: -4,
      spineYaw: 6,
      pelvisPitch: -4,
      pelvisRoll: -6,
      pelvisYaw: -6,
      leftShoulderPitch: 26,
      leftShoulderRoll: 34,
      leftElbow: 82,
      rightShoulderPitch: 26,
      rightShoulderRoll: 34,
      rightElbow: 82,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 10,
      leftKnee: 26,
      rightHipPitch: 90,
      rightHipRoll: 10,
      rightKnee: 118,
      rightAnkle: 12
    })
  },
  {
    // 0.25 (0.36s): CHARGE BREATH — poised suspension at peak chamber before stomping
    t: 0.25,
    verticalLift: 0.03,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -2,
      spinePitch: -5,
      spineYaw: 8,
      pelvisPitch: -5,
      pelvisRoll: -7,
      pelvisYaw: -8,
      leftShoulderPitch: 30,
      leftShoulderRoll: 38,
      leftElbow: 88,
      rightShoulderPitch: 30,
      rightShoulderRoll: 38,
      rightElbow: 88,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 12,
      leftKnee: 28,
      rightHipPitch: 92,
      rightHipRoll: 12,
      rightKnee: 120,
      rightAnkle: 14
    })
  },
  {
    // 0.33 (0.48s): Heavy Stomp Impact! Synced with earthWall stompTime = 0.48s
    t: 0.33,
    verticalLift: 0,
    forwardSpeedBoost: 0.7,
    angles: makePose({
      neckPitch: -6,
      neckYaw: 0,
      spinePitch: 20,
      spineYaw: 0,
      pelvisPitch: 12,
      pelvisYaw: 0,
      leftShoulderPitch: 56,
      leftShoulderRoll: 28,
      leftElbow: 62,
      rightShoulderPitch: 56,
      rightShoulderRoll: 28,
      rightElbow: 62,
      fingerCurl: 18,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 40,
      leftHipRoll: 20,
      leftHipYaw: 16,
      leftKnee: 62,
      leftAnkle: 18,
      rightHipPitch: 42,
      rightHipRoll: 20,
      rightHipYaw: 16,
      rightKnee: 62,
      rightAnkle: 18
    })
  },
  {
    // 0.49 (0.71s): Drive both open palms upward raising the curved wall of stone
    t: 0.49,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: -12,
      neckYaw: 0,
      spinePitch: 6,
      spineYaw: 0,
      pelvisPitch: 6,
      pelvisYaw: 0,
      leftShoulderPitch: 118,
      leftShoulderRoll: 18,
      leftElbow: 24,
      rightShoulderPitch: 118,
      rightShoulderRoll: 18,
      rightElbow: 24,
      fingerCurl: 12,
      leftHipPitch: 32,
      leftHipRoll: 18,
      leftHipYaw: 16,
      leftKnee: 48,
      leftAnkle: 14,
      rightHipPitch: 32,
      rightHipRoll: 18,
      rightHipYaw: 16,
      rightKnee: 48,
      rightAnkle: 14
    })
  },
  {
    // 0.72 (1.04s): Hold rooted Hung Gar authority while stone wall looms
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: -8,
      neckYaw: 0,
      spinePitch: 8,
      spineYaw: 0,
      pelvisPitch: 6,
      pelvisYaw: 0,
      leftShoulderPitch: 92,
      leftShoulderRoll: 20,
      leftElbow: 40,
      rightShoulderPitch: 92,
      rightShoulderRoll: 20,
      rightElbow: 40,
      fingerCurl: 16,
      leftHipPitch: 30,
      leftHipRoll: 16,
      leftHipYaw: 14,
      leftKnee: 44,
      leftAnkle: 12,
      rightHipPitch: 30,
      rightHipRoll: 16,
      rightHipYaw: 14,
      rightKnee: 44,
      rightAnkle: 12
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) }
];
const TRAVELING_STOMP_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) },
  {
    // 0.16 (0.23s): Shift back and chamber left knee high
    t: 0.16,
    verticalLift: 0.025,
    forwardSpeedBoost: 0.4,
    angles: makePose({
      neckPitch: 4,
      neckYaw: 6,
      spinePitch: 2,
      spineYaw: -12,
      pelvisYaw: -10,
      leftShoulderPitch: 38,
      leftShoulderRoll: 24,
      leftElbow: 96,
      rightShoulderPitch: 48,
      rightShoulderRoll: 22,
      rightElbow: 102,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 94,
      leftKnee: 120,
      leftAnkle: 14,
      rightHipPitch: 10,
      rightKnee: 28
    })
  },
  {
    // 0.25 (0.36s): CHARGE BREATH — suspended martial balance right before lunging stomp
    t: 0.25,
    verticalLift: 0.032,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckPitch: 4,
      neckYaw: 8,
      spinePitch: 0,
      spineYaw: -16,
      pelvisYaw: -12,
      leftShoulderPitch: 42,
      leftShoulderRoll: 28,
      leftElbow: 102,
      rightShoulderPitch: 52,
      rightShoulderRoll: 24,
      rightElbow: 106,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 96,
      leftKnee: 124,
      leftAnkle: 16,
      rightHipPitch: 12,
      rightKnee: 32
    })
  },
  {
    // 0.34 (0.49s): Explosive forward lunge heel stomp! Synced with travelingStomp stompTime = 0.49s
    t: 0.34,
    verticalLift: 0,
    forwardSpeedBoost: 2.1,
    angles: makePose({
      neckPitch: 6,
      neckYaw: -16,
      spinePitch: 24,
      spineYaw: 22,
      pelvisPitch: 12,
      pelvisYaw: 16,
      leftShoulderPitch: -22,
      leftShoulderRoll: 26,
      leftElbow: 66,
      rightShoulderPitch: 78,
      rightShoulderRoll: 16,
      rightShoulderYaw: -20,
      rightElbow: 20,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: -42,
      leftHipPitch: 50,
      leftHipRoll: 8,
      leftKnee: 56,
      leftAnkle: 16,
      rightHipPitch: -28,
      rightHipYaw: 20,
      rightKnee: 24,
      rightAnkle: -18
    })
  },
  {
    // 0.72 (1.04s): Grounded bow-stance hold & breathe while spikes cascade forward
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -14,
      spinePitch: 18,
      spineYaw: 16,
      pelvisPitch: 8,
      pelvisYaw: 12,
      leftShoulderPitch: -12,
      leftShoulderRoll: 22,
      leftElbow: 74,
      rightShoulderPitch: 70,
      rightShoulderRoll: 16,
      rightShoulderYaw: -16,
      rightElbow: 30,
      fingerCurl: 18,
      leftHipPitch: 42,
      leftHipRoll: 8,
      leftKnee: 48,
      leftAnkle: 14,
      rightHipPitch: -22,
      rightHipYaw: 16,
      rightKnee: 24,
      rightAnkle: -12
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: makePose({}) }
];
const EARTH_ATTACK_TRACKS = {
  hand1: EARTH_HAND1_KEYS,
  hand2: ROCK_BARRAGE_KEYS,
  leg1: EARTH_WALL_KEYS,
  leg2: TRAVELING_STOMP_KEYS
};
const FIRE_HAND1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE },
  {
    // 0.13 (0.20s): Pull both fists back to waist/chest gathering fire breath
    t: 0.13,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 6,
      spineYaw: -10,
      pelvisYaw: -10,
      leftShoulderPitch: 10,
      leftShoulderRoll: 16,
      leftElbow: 112,
      rightShoulderPitch: 10,
      rightShoulderRoll: 16,
      rightElbow: 112,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 24,
      leftKnee: 36,
      rightHipPitch: -8,
      rightKnee: 26
    })
  },
  {
    // 0.22 (0.34s): Thrust both hands straight forward forming twin-hand flamethrower nozzle!
    t: 0.22,
    verticalLift: 0,
    forwardSpeedBoost: 0.9,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 14,
      spineYaw: 2,
      pelvisPitch: 6,
      pelvisYaw: -2,
      leftShoulderPitch: 102,
      leftShoulderRoll: 4,
      leftShoulderYaw: -6,
      leftElbow: 16,
      rightShoulderPitch: 104,
      rightShoulderRoll: 4,
      rightShoulderYaw: -6,
      rightElbow: 10,
      fingerCurl: 14,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 44,
      leftHipRoll: 6,
      leftKnee: 48,
      leftAnkle: 12,
      rightHipPitch: -26,
      rightHipYaw: 18,
      rightKnee: 18,
      rightAnkle: -14
    })
  },
  {
    // 0.74 (1.15s): Sustain roaring twin-hand flame stream in rooted bow stance
    t: 0.74,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 12,
      spineYaw: 2,
      pelvisPitch: 6,
      pelvisYaw: -2,
      leftShoulderPitch: 100,
      leftShoulderRoll: 5,
      leftShoulderYaw: -5,
      leftElbow: 18,
      rightShoulderPitch: 102,
      rightShoulderRoll: 5,
      rightShoulderYaw: -5,
      rightElbow: 12,
      fingerCurl: 14,
      leftHipPitch: 42,
      leftHipRoll: 6,
      leftKnee: 46,
      leftAnkle: 12,
      rightHipPitch: -24,
      rightHipYaw: 18,
      rightKnee: 20,
      rightAnkle: -12
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE }
];
const FIRE_HAND2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE },
  {
    // 0.16 (0.38s): Sweep forearms up & wide summoning 6 fireballs in mid-air
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: 0,
      spinePitch: 4,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 48,
      leftShoulderRoll: 46,
      leftElbow: 68,
      rightShoulderPitch: 48,
      rightShoulderRoll: 46,
      rightElbow: 68,
      fingerCurl: 14,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 26,
      leftHipRoll: 12,
      leftKnee: 38,
      rightHipPitch: 26,
      rightHipRoll: 12,
      rightKnee: 38
    })
  },
  {
    // 0.29 (0.68s): CHARGE BREATH — both Northern Shaolin iron fists chambered tight at ribs
    t: 0.29,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 8,
      spinePitch: 8,
      spineYaw: -14,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 28,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.365 (0.86s): Straight Punch 1 (Crisp Left Lead)
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.3,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 18,
      spinePitch: 8,
      spineYaw: -18,
      spineRoll: 3,
      pelvisPitch: 4,
      pelvisYaw: -10,
      leftShoulderPitch: 102,
      leftShoulderRoll: 3,
      leftShoulderYaw: 22,
      leftElbow: 6,
      rightShoulderPitch: 12,
      rightShoulderRoll: 10,
      rightShoulderYaw: -12,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 28,
      leftHipRoll: 10,
      leftKnee: 36,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 32
    })
  },
  {
    // 0.455 (1.07s): Straight Punch 2 (Weaving Right Cross)
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -22,
      spinePitch: 11,
      spineYaw: 20,
      spineRoll: -4,
      pelvisPitch: 6,
      pelvisYaw: 11,
      leftShoulderPitch: 14,
      leftShoulderRoll: 10,
      leftShoulderYaw: -14,
      leftElbow: 118,
      rightShoulderPitch: 108,
      rightShoulderRoll: 2,
      rightShoulderYaw: 26,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 14,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 32,
      rightHipRoll: 10,
      rightKnee: 40
    })
  },
  {
    // 0.545 (1.28s): Straight Punch 3 (Low-Slip Left Hook)
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 20,
      spinePitch: 13,
      spineYaw: -22,
      spineRoll: 5,
      pelvisPitch: 7,
      pelvisYaw: -12,
      leftShoulderPitch: 98,
      leftShoulderRoll: 14,
      leftShoulderYaw: 28,
      leftElbow: 16,
      rightShoulderPitch: 16,
      rightShoulderRoll: 10,
      rightShoulderYaw: -14,
      rightElbow: 116,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 32,
      leftHipRoll: 10,
      leftKnee: 42,
      rightHipPitch: 12,
      rightHipRoll: 10,
      rightKnee: 36
    })
  },
  {
    // 0.635 (1.49s): Straight Punch 4 (High Right Cross)
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -22,
      spinePitch: 8,
      spineYaw: 21,
      spineRoll: -5,
      pelvisPitch: 4,
      pelvisYaw: 12,
      leftShoulderPitch: 12,
      leftShoulderRoll: 10,
      leftShoulderYaw: -14,
      leftElbow: 118,
      rightShoulderPitch: 111,
      rightShoulderRoll: 4,
      rightShoulderYaw: 28,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 14,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 30,
      rightHipRoll: 10,
      rightKnee: 38
    })
  },
  {
    // 0.725 (1.70s): Straight Punch 5 (Snapping Left Thrust)
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 22,
      spinePitch: 9,
      spineYaw: -20,
      spineRoll: 4,
      pelvisPitch: 5,
      pelvisYaw: -11,
      leftShoulderPitch: 108,
      leftShoulderRoll: 2,
      leftShoulderYaw: 26,
      leftElbow: 4,
      rightShoulderPitch: 14,
      rightShoulderRoll: 10,
      rightShoulderYaw: -14,
      rightElbow: 118,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 30,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 16,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.815 (1.91s): Straight Punch 6 (Final Finishing Right Cross)
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.45,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -24,
      spinePitch: 12,
      spineYaw: 24,
      spineRoll: -5,
      pelvisPitch: 6,
      pelvisYaw: 13,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 107,
      rightShoulderRoll: 2,
      rightShoulderYaw: 30,
      rightElbow: 4,
      fingerCurl: 94,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 20,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 28,
      rightHipRoll: 10,
      rightKnee: 36
    })
  },
  {
    // 0.89 (2.09s): Exhale hold with grounded bow stance before relaxing
    t: 0.89,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -16,
      spinePitch: 10,
      spineYaw: 14,
      spineRoll: -3,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: 14,
      leftShoulderRoll: 12,
      leftElbow: 102,
      rightShoulderPitch: 96,
      rightShoulderRoll: 4,
      rightShoulderYaw: 22,
      rightElbow: 14,
      rightWristPitch: -8,
      fingerCurl: 90,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 20,
      leftHipRoll: 10,
      leftKnee: 32,
      rightHipPitch: 24,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE }
];
const FIRE_LEG1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE },
  {
    // 0.16 (0.23s): Cross arms defensively across chest
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 10,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 56,
      leftShoulderRoll: 6,
      leftShoulderYaw: -38,
      leftElbow: 108,
      rightShoulderPitch: 62,
      rightShoulderRoll: 6,
      rightShoulderYaw: -38,
      rightElbow: 108,
      fingerCurl: 90,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 30,
      leftHipRoll: 14,
      leftKnee: 46,
      rightHipPitch: 30,
      rightHipRoll: 14,
      rightKnee: 46
    })
  },
  {
    // 0.29 (0.42s): Sweep open palms explosively forward-wide projecting the Fire Shield Wall!
    t: 0.29,
    verticalLift: 0,
    forwardSpeedBoost: 0.4,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: 0,
      spinePitch: 12,
      spineYaw: 0,
      pelvisPitch: 8,
      pelvisYaw: 0,
      leftShoulderPitch: 84,
      leftShoulderRoll: 34,
      leftShoulderYaw: -16,
      leftElbow: 18,
      rightShoulderPitch: 84,
      rightShoulderRoll: 34,
      rightShoulderYaw: -16,
      rightElbow: 18,
      fingerCurl: 10,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 18,
      leftHipYaw: 16,
      leftKnee: 52,
      leftAnkle: 14,
      rightHipPitch: 34,
      rightHipRoll: 18,
      rightHipYaw: 16,
      rightKnee: 52,
      rightAnkle: 14
    })
  },
  {
    // 0.72 (1.04s): Hold rooted Fire Shield guard
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: 0,
      spinePitch: 10,
      spineYaw: 0,
      pelvisPitch: 6,
      pelvisYaw: 0,
      leftShoulderPitch: 76,
      leftShoulderRoll: 30,
      leftShoulderYaw: -14,
      leftElbow: 28,
      rightShoulderPitch: 76,
      rightShoulderRoll: 30,
      rightShoulderYaw: -14,
      rightElbow: 28,
      fingerCurl: 14,
      leftHipPitch: 30,
      leftHipRoll: 16,
      leftHipYaw: 14,
      leftKnee: 44,
      leftAnkle: 12,
      rightHipPitch: 30,
      rightHipRoll: 16,
      rightHipYaw: 14,
      rightKnee: 44,
      rightAnkle: 12
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: FIRE_NEUTRAL_POSE }
];
const FIRE_LEG2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: 0, angles: FIRE_NEUTRAL_POSE },
  {
    // 0.10 (0.17s): Spring knee coil & high left kung-fu knee chamber
    t: 0.1,
    verticalLift: 0.015,
    forwardSpeedBoost: 0.5,
    spinYawDeg: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 2,
      neckYaw: 4,
      spinePitch: -2,
      spineYaw: -10,
      pelvisPitch: -5,
      pelvisRoll: 6,
      leftShoulderPitch: 42,
      leftShoulderRoll: 20,
      leftElbow: 94,
      rightShoulderPitch: 54,
      rightShoulderRoll: 20,
      rightElbow: 76,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 96,
      leftHipRoll: 8,
      leftKnee: 118,
      rightHipPitch: 16,
      rightKnee: 36
    })
  },
  {
    // 0.20 (0.34s): Explosive Left Front Snap Kick! Launches Fireball #1 from leftBoot
    t: 0.2,
    verticalLift: 0.03,
    forwardSpeedBoost: 1.7,
    spinYawDeg: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 6,
      neckYaw: 2,
      spinePitch: -15,
      spineYaw: -12,
      pelvisPitch: -18,
      pelvisRoll: 9,
      leftShoulderPitch: -26,
      leftShoulderRoll: 24,
      leftElbow: 52,
      rightShoulderPitch: 44,
      rightShoulderRoll: 26,
      rightElbow: 72,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 98,
      leftHipRoll: 6,
      leftKnee: 6,
      leftAnkle: -28,
      rightHipPitch: 8,
      rightKnee: 18
    })
  },
  {
    // 0.32 (0.55s): Forward step-across plant initiating angular torque + upper-body windup
    t: 0.32,
    verticalLift: 0,
    forwardSpeedBoost: 2,
    spinYawDeg: 35,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: -22,
      spinePitch: 15,
      spineYaw: 24,
      pelvisPitch: 8,
      pelvisYaw: 18,
      leftShoulderPitch: 48,
      leftShoulderRoll: 22,
      leftElbow: 88,
      rightShoulderPitch: 36,
      rightShoulderRoll: 22,
      rightElbow: 94,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 38,
      leftHipRoll: 10,
      leftKnee: 48,
      rightHipPitch: -8,
      rightKnee: 36
    })
  },
  {
    // 0.44 (0.76s): Airborne tight-tuck spin acceleration + early head spotting around shoulder
    t: 0.44,
    verticalLift: 0.16,
    forwardSpeedBoost: 1.8,
    spinYawDeg: 195,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: -34,
      spinePitch: 10,
      spineYaw: -22,
      spineRoll: -8,
      pelvisPitch: 4,
      pelvisYaw: -12,
      leftShoulderPitch: 46,
      leftShoulderRoll: 14,
      leftElbow: 108,
      rightShoulderPitch: 46,
      rightShoulderRoll: 14,
      rightElbow: 108,
      fingerCurl: 92,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 18,
      leftKnee: 46,
      leftAnkle: -20,
      rightHipPitch: 88,
      rightHipRoll: 14,
      rightKnee: 112
    })
  },
  {
    // 0.56 (0.96s): 360° Tornado Crescent/Roundhouse Spin Kick peak! Launches Fireball #2 from rightBoot
    t: 0.56,
    verticalLift: 0.19,
    forwardSpeedBoost: 1.5,
    spinYawDeg: 338,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: -18,
      spinePitch: -12,
      spineRoll: -18,
      spineYaw: 12,
      pelvisPitch: -14,
      pelvisRoll: -14,
      pelvisYaw: 14,
      leftShoulderPitch: -28,
      leftShoulderRoll: 36,
      leftElbow: 48,
      rightShoulderPitch: 52,
      rightShoulderRoll: 26,
      rightElbow: 82,
      fingerCurl: 90,
      leftFingerDelta: -68,
      rightFingerDelta: 0,
      leftHipPitch: 14,
      leftKnee: 32,
      leftAnkle: -24,
      rightHipPitch: 86,
      rightHipRoll: 36,
      rightKnee: 6,
      rightAnkle: -26
    })
  },
  {
    // 0.70 (1.20s): Rotational follow-through & cushioned spring landing absorption
    t: 0.7,
    verticalLift: 0,
    forwardSpeedBoost: 0.4,
    spinYawDeg: 360,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckPitch: 6,
      neckYaw: 14,
      spinePitch: 18,
      spineYaw: -22,
      spineRoll: 6,
      pelvisPitch: 10,
      pelvisYaw: -18,
      leftShoulderPitch: 24,
      leftShoulderRoll: 24,
      leftElbow: 84,
      rightShoulderPitch: 48,
      rightShoulderRoll: 24,
      rightElbow: 88,
      fingerCurl: 90,
      leftFingerDelta: -58,
      rightFingerDelta: 0,
      leftHipPitch: 36,
      leftHipRoll: 12,
      leftKnee: 58,
      rightHipPitch: 28,
      rightHipRoll: 12,
      rightKnee: 52
    })
  },
  {
    // 0.84 (1.44s): Grounded uncoil back toward combat balance
    t: 0.84,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    spinYawDeg: 360,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -8,
      spinePitch: 10,
      spineYaw: 10,
      leftHipPitch: 24,
      leftKnee: 36,
      rightHipPitch: 4,
      rightKnee: 32
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: 360, angles: FIRE_NEUTRAL_POSE }
];
const FIRE_ATTACK_TRACKS = {
  hand1: FIRE_HAND1_KEYS,
  hand2: FIRE_HAND2_KEYS,
  leg1: FIRE_LEG1_KEYS,
  leg2: FIRE_LEG2_KEYS
};
const AIR_HAND1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE },
  {
    // 0.14 (0.22s): Sweeping wide Tai Chi Cloud-Hands circle outward
    t: 0.14,
    verticalLift: 0.015,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 2,
      neckYaw: 0,
      spinePitch: 2,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 42,
      leftShoulderRoll: 52,
      leftShoulderYaw: -10,
      leftElbow: 48,
      rightShoulderPitch: 42,
      rightShoulderRoll: 52,
      rightShoulderYaw: -10,
      rightElbow: 48,
      fingerCurl: 8,
      leftHipPitch: 24,
      leftHipRoll: 10,
      leftKnee: 36,
      rightHipPitch: 24,
      rightHipRoll: 10,
      rightKnee: 36
    })
  },
  {
    // 0.28 (0.43s): Draw palms inward facing each other in front of dantian/chest compressing air!
    t: 0.28,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 6,
      neckYaw: 0,
      spinePitch: 8,
      spineYaw: -8,
      pelvisYaw: -6,
      leftShoulderPitch: 64,
      leftShoulderRoll: 6,
      leftShoulderYaw: -32,
      leftElbow: 74,
      rightShoulderPitch: 64,
      rightShoulderRoll: 6,
      rightShoulderYaw: -32,
      rightElbow: 74,
      fingerCurl: 10,
      leftHipPitch: 28,
      leftHipRoll: 12,
      leftKnee: 42,
      rightHipPitch: 28,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.44 (0.68s): PEAK COMPRESSION HOLD — palms close together pulsing high-pressure orb
    t: 0.44,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 5,
      neckYaw: -10,
      spinePitch: 10,
      spineYaw: -14,
      pelvisYaw: -10,
      leftShoulderPitch: 68,
      leftShoulderRoll: 4,
      leftShoulderYaw: -36,
      leftElbow: 78,
      rightShoulderPitch: 68,
      rightShoulderRoll: 4,
      rightShoulderYaw: -36,
      rightElbow: 78,
      fingerCurl: 10,
      leftHipPitch: 30,
      leftHipRoll: 12,
      leftKnee: 46,
      rightHipPitch: 24,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.505 (0.78s): Crisp Tai Chi Fa Jin Palm Thrust fires compact high-velocity air bullet!
    t: 0.505,
    verticalLift: 0,
    forwardSpeedBoost: 0.9,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 2,
      neckYaw: -18,
      spinePitch: 10,
      spineYaw: 18,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: 28,
      leftShoulderRoll: 24,
      leftShoulderYaw: -12,
      leftElbow: 76,
      rightShoulderPitch: 102,
      rightShoulderRoll: 3,
      rightShoulderYaw: 24,
      rightElbow: 8,
      fingerCurl: 6,
      leftHipPitch: 38,
      leftHipRoll: 8,
      leftKnee: 42,
      rightHipPitch: -20,
      rightHipYaw: 16,
      rightKnee: 18
    })
  },
  {
    // 0.72 (1.12s): Soft Tai Chi exhale & circular release hold in grounded bow stance
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 2,
      neckYaw: -14,
      spinePitch: 6,
      spineYaw: 14,
      pelvisPitch: 4,
      pelvisYaw: 6,
      leftShoulderPitch: 28,
      leftShoulderRoll: 22,
      leftElbow: 72,
      rightShoulderPitch: 88,
      rightShoulderRoll: 10,
      rightShoulderYaw: 14,
      rightElbow: 22,
      rightWristPitch: -12,
      fingerCurl: 8,
      leftHipPitch: 32,
      leftHipRoll: 8,
      leftKnee: 38,
      rightHipPitch: -16,
      rightHipYaw: 16,
      rightKnee: 22
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE }
];
const AIR_HAND2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE },
  {
    // 0.16 (0.36s): Deep spiraling Baguazhang coil right
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -28,
      pelvisPitch: 6,
      pelvisYaw: -16,
      leftShoulderPitch: 74,
      leftShoulderRoll: 34,
      leftShoulderYaw: -24,
      leftElbow: 52,
      rightShoulderPitch: 24,
      rightShoulderRoll: 36,
      rightShoulderYaw: -14,
      rightElbow: 74,
      fingerCurl: 8,
      leftHipPitch: 32,
      leftHipRoll: 14,
      leftKnee: 48,
      rightHipPitch: 26,
      rightHipRoll: 14,
      rightKnee: 44
    })
  },
  {
    // 0.34 (0.76s): Sweep arms upward & across left spiraling the rising tornado vortex
    t: 0.34,
    verticalLift: 0.035,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -6,
      neckYaw: -20,
      spinePitch: 2,
      spineYaw: 28,
      pelvisYaw: 14,
      leftShoulderPitch: 92,
      leftShoulderRoll: 40,
      leftShoulderYaw: -12,
      leftElbow: 46,
      rightShoulderPitch: 86,
      rightShoulderRoll: 34,
      rightShoulderYaw: -22,
      rightElbow: 52,
      fingerCurl: 8,
      leftHipPitch: 24,
      leftHipRoll: 14,
      leftKnee: 36,
      rightHipPitch: 30,
      rightHipRoll: 14,
      rightKnee: 42
    })
  },
  {
    // 0.44 (0.99s): Vortex peak breath coil right before releasing tornado
    t: 0.44,
    verticalLift: 0.045,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: 14,
      spinePitch: 8,
      spineYaw: -22,
      pelvisYaw: -12,
      leftShoulderPitch: 64,
      leftShoulderRoll: 32,
      leftElbow: 78,
      rightShoulderPitch: 56,
      rightShoulderRoll: 36,
      rightElbow: 86,
      fingerCurl: 8,
      leftHipPitch: 32,
      leftHipRoll: 14,
      leftKnee: 46,
      rightHipPitch: 22,
      rightHipRoll: 14,
      rightKnee: 40
    })
  },
  {
    // 0.50 (1.12s): Sweeping Twin-Palm Tai Chi Tornado Release!
    t: 0.5,
    verticalLift: 0.02,
    forwardSpeedBoost: 1.3,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: -6,
      spinePitch: 12,
      spineYaw: 10,
      pelvisPitch: 6,
      pelvisYaw: 6,
      leftShoulderPitch: 96,
      leftShoulderRoll: 24,
      leftShoulderYaw: -14,
      leftElbow: 18,
      rightShoulderPitch: 98,
      rightShoulderRoll: 24,
      rightShoulderYaw: -14,
      rightElbow: 16,
      fingerCurl: 6,
      leftHipPitch: 40,
      leftHipRoll: 10,
      leftKnee: 46,
      rightHipPitch: -20,
      rightHipYaw: 18,
      rightKnee: 20
    })
  },
  {
    // 0.76 (1.71s): Follow-through gracefully watching tornado advance with grounded bow stance
    t: 0.76,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: -6,
      spinePitch: 7,
      spineYaw: 8,
      pelvisPitch: 4,
      pelvisYaw: 4,
      leftShoulderPitch: 74,
      leftShoulderRoll: 28,
      leftElbow: 36,
      rightShoulderPitch: 78,
      rightShoulderRoll: 28,
      rightElbow: 34,
      leftWristPitch: -10,
      rightWristPitch: -10,
      fingerCurl: 8,
      leftHipPitch: 34,
      leftHipRoll: 10,
      leftKnee: 40,
      rightHipPitch: -14,
      rightHipYaw: 18,
      rightKnee: 22
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE }
];
const AIR_LEG1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE },
  {
    // 0.16 (0.25s): Cross soft palms gracefully across heart center
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 6,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 52,
      leftShoulderRoll: 8,
      leftShoulderYaw: -34,
      leftElbow: 96,
      rightShoulderPitch: 58,
      rightShoulderRoll: 8,
      rightShoulderYaw: -34,
      rightElbow: 96,
      fingerCurl: 8,
      leftHipPitch: 28,
      leftHipRoll: 12,
      leftKnee: 42,
      rightHipPitch: 28,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.28 (0.43s): Sweeping wide Tai Chi expansion summoning surrounding wind current
    t: 0.28,
    verticalLift: 0.025,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -2,
      neckYaw: 0,
      spinePitch: 2,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 64,
      leftShoulderRoll: 64,
      leftShoulderYaw: -10,
      leftElbow: 28,
      rightShoulderPitch: 64,
      rightShoulderRoll: 64,
      rightShoulderYaw: -10,
      rightElbow: 28,
      fingerCurl: 6,
      leftHipPitch: 24,
      leftHipRoll: 14,
      leftKnee: 36,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 36
    })
  },
  {
    // 0.68 (1.05s): Serene Tai Chi flowing orbit posture & supple knee sink as wind barrier swirls
    t: 0.68,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 0,
      neckYaw: -6,
      spinePitch: 4,
      spineYaw: 16,
      spineRoll: -3,
      pelvisYaw: -10,
      leftShoulderPitch: 70,
      leftShoulderRoll: 34,
      leftElbow: 44,
      rightShoulderPitch: 38,
      rightShoulderRoll: 34,
      rightElbow: 58,
      leftWristPitch: 12,
      rightWristPitch: -8,
      fingerCurl: 6,
      leftHipPitch: 22,
      leftHipRoll: 12,
      leftKnee: 34,
      rightHipPitch: 18,
      rightHipRoll: 12,
      rightKnee: 30
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE }
];
const AIR_LEG2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE },
  {
    // 0.16 (0.23s): Gather surrounding air inward with soft curved wrists toward dantian
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 8,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 52,
      leftShoulderRoll: 8,
      leftShoulderYaw: -34,
      leftElbow: 94,
      rightShoulderPitch: 52,
      rightShoulderRoll: 8,
      rightShoulderYaw: -34,
      rightElbow: 94,
      fingerCurl: 8,
      leftHipPitch: 30,
      leftHipRoll: 12,
      leftKnee: 46,
      rightHipPitch: 30,
      rightHipRoll: 12,
      rightKnee: 46
    })
  },
  {
    // 0.27 (0.39s): Coil tightly before bursting air outward in 360°
    t: 0.27,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 5,
      neckYaw: 0,
      spinePitch: 12,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 44,
      leftShoulderRoll: 6,
      leftShoulderYaw: -38,
      leftElbow: 108,
      rightShoulderPitch: 44,
      rightShoulderRoll: 6,
      rightShoulderYaw: -38,
      rightElbow: 108,
      fingerCurl: 10,
      leftHipPitch: 36,
      leftHipRoll: 14,
      leftKnee: 56,
      rightHipPitch: 36,
      rightHipRoll: 14,
      rightKnee: 56
    })
  },
  {
    // 0.345 (0.50s): Explosive 360° Tai Chi Air Push bursting outward in every direction!
    t: 0.345,
    verticalLift: 0.03,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -4,
      neckYaw: 0,
      spinePitch: 2,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 72,
      leftShoulderRoll: 76,
      leftShoulderYaw: -8,
      leftElbow: 12,
      rightShoulderPitch: 72,
      rightShoulderRoll: 76,
      rightShoulderYaw: -8,
      rightElbow: 12,
      fingerCurl: 4,
      leftHipPitch: 26,
      leftHipRoll: 18,
      leftKnee: 36,
      rightHipPitch: 26,
      rightHipRoll: 18,
      rightKnee: 36
    })
  },
  {
    // 0.68 (0.99s): Poised open-arm exhale holding the cleared space cleanly
    t: 0.68,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      spinePitch: 5,
      spineYaw: 0,
      pelvisPitch: 4,
      pelvisYaw: 0,
      leftShoulderPitch: 60,
      leftShoulderRoll: 52,
      leftElbow: 26,
      rightShoulderPitch: 60,
      rightShoulderRoll: 52,
      rightElbow: 26,
      fingerCurl: 8,
      leftHipPitch: 24,
      leftHipRoll: 14,
      leftKnee: 34,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 34
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: AIR_NEUTRAL_POSE }
];
const AIR_ATTACK_TRACKS = {
  hand1: AIR_HAND1_KEYS,
  hand2: AIR_HAND2_KEYS,
  leg1: AIR_LEG1_KEYS,
  leg2: AIR_LEG2_KEYS
};
const WATER_HAND1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    // 0.16 (0.26s): Sink weight softly into knees & roll shoulders drawing water up into orbiting ring
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 13,
      spineYaw: -20,
      spineRoll: 4,
      pelvisPitch: 7,
      pelvisRoll: -4,
      pelvisYaw: -14,
      leftShoulderPitch: 62,
      leftShoulderRoll: 34,
      leftElbow: 46,
      leftWristPitch: 16,
      rightShoulderPitch: 36,
      rightShoulderRoll: 28,
      rightElbow: 74,
      rightWristPitch: -12,
      fingerCurl: 10,
      leftHipPitch: 36,
      leftHipRoll: 12,
      leftKnee: 52,
      leftAnkle: 12,
      rightHipPitch: 22,
      rightHipRoll: 12,
      rightKnee: 46,
      rightAnkle: 8
    })
  },
  {
    // 0.36 (0.59s): Fluid hip chamber — coil pelvis & torso behind water ring before whipping forward
    t: 0.36,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: -16,
      spinePitch: 9,
      spineYaw: -28,
      spineRoll: 6,
      pelvisPitch: 6,
      pelvisRoll: -5,
      pelvisYaw: -24,
      clavicleBreath: 0.55,
      leftShoulderPitch: 74,
      leftShoulderRoll: 18,
      leftShoulderYaw: -22,
      leftElbow: 48,
      leftWristPitch: 14,
      rightShoulderPitch: -8,
      rightShoulderRoll: 12,
      rightShoulderYaw: 6,
      rightElbow: 116,
      rightWristPitch: 10,
      fingerCurl: 92,
      leftFingerDelta: -78,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 10,
      leftKnee: 46,
      leftAnkle: 10,
      rightHipPitch: -12,
      rightHipYaw: 20,
      rightKnee: 38,
      rightAnkle: -6
    })
  },
  {
    // 0.475 (0.78s): Explosive Waterbender Lash driving weight into deep bow stance as right punch snaps forward!
    t: 0.475,
    verticalLift: 0,
    forwardSpeedBoost: 1.55,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 3,
      neckYaw: -24,
      spinePitch: 13,
      spineYaw: 26,
      spineRoll: -6,
      pelvisPitch: 8,
      pelvisRoll: 4,
      pelvisYaw: 16,
      leftShoulderPitch: 18,
      leftShoulderRoll: 22,
      leftElbow: 96,
      leftWristPitch: 10,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 34,
      rightElbow: 6,
      rightWristPitch: -10,
      rightWristRoll: 12,
      fingerCurl: 90,
      leftFingerDelta: -76,
      rightFingerDelta: 0,
      leftHipPitch: 42,
      leftHipRoll: 8,
      leftKnee: 48,
      leftAnkle: 14,
      rightHipPitch: -24,
      rightHipYaw: 20,
      rightKnee: 20,
      rightAnkle: -12
    })
  },
  {
    // 0.72 (1.19s): Flowing Tai Chi follow-through keeping grounded bow stance & fluid palm extension
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 2,
      neckYaw: -18,
      spinePitch: 9,
      spineYaw: 16,
      spineRoll: -4,
      pelvisPitch: 6,
      pelvisRoll: 3,
      pelvisYaw: 10,
      leftShoulderPitch: 26,
      leftShoulderRoll: 20,
      leftElbow: 82,
      rightShoulderPitch: 92,
      rightShoulderRoll: 6,
      rightShoulderYaw: 24,
      rightElbow: 16,
      rightWristPitch: -10,
      fingerCurl: 14,
      leftFingerDelta: 0,
      rightFingerDelta: 0,
      leftHipPitch: 34,
      leftHipRoll: 8,
      leftKnee: 40,
      leftAnkle: 10,
      rightHipPitch: -18,
      rightHipYaw: 18,
      rightKnee: 22,
      rightAnkle: -8
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_HAND2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    // 0.14 (0.33s): Sink weight flexibly into water stance drawing floor water up into orbital ring
    t: 0.14,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      spinePitch: 13,
      spineYaw: 0,
      pelvisPitch: 8,
      pelvisYaw: 0,
      leftShoulderPitch: 48,
      leftShoulderRoll: 52,
      leftElbow: 52,
      leftWristPitch: 16,
      rightShoulderPitch: 48,
      rightShoulderRoll: 52,
      rightElbow: 52,
      rightWristPitch: 16,
      fingerCurl: 8,
      leftHipPitch: 34,
      leftHipRoll: 14,
      leftKnee: 52,
      leftAnkle: 12,
      rightHipPitch: 34,
      rightHipRoll: 14,
      rightKnee: 52,
      rightAnkle: 12
    })
  },
  {
    // 0.30 (0.71s): Coil pelvis/spine right & soften knees as 6 sinuous water whips rise behind shoulders
    t: 0.3,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 10,
      spineYaw: -14,
      spineRoll: 5,
      pelvisPitch: 7,
      pelvisRoll: -4,
      pelvisYaw: -8,
      clavicleBreath: 0.5,
      leftShoulderPitch: 14,
      leftShoulderRoll: 18,
      leftElbow: 108,
      leftWristPitch: 18,
      rightShoulderPitch: 14,
      rightShoulderRoll: 18,
      rightElbow: 108,
      rightWristPitch: 18,
      fingerCurl: 14,
      leftHipPitch: 32,
      leftHipRoll: 14,
      leftKnee: 46,
      leftAnkle: 10,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 42,
      rightAnkle: 8
    })
  },
  {
    // 0.365 (0.87s): Octopus Whip 1 — Left hip-drive & rolling torso feed Left Palm Lash
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 16,
      spinePitch: 9,
      spineYaw: -16,
      spineRoll: 5,
      pelvisPitch: 6,
      pelvisRoll: -5,
      pelvisYaw: -9,
      leftShoulderPitch: 100,
      leftShoulderRoll: 5,
      leftShoulderYaw: 22,
      leftElbow: 8,
      leftWristPitch: -14,
      leftWristRoll: -12,
      rightShoulderPitch: 12,
      rightShoulderRoll: 16,
      rightElbow: 110,
      rightWristPitch: 16,
      fingerCurl: 12,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftKnee: 44,
      leftAnkle: 10,
      rightHipPitch: 16,
      rightHipRoll: 12,
      rightKnee: 38,
      rightAnkle: 6
    })
  },
  {
    // 0.455 (1.08s): Octopus Whip 2 — Smooth weight shift onto right leg lifting High-Arc Right Lash
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.22,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -20,
      spinePitch: 11,
      spineYaw: 20,
      spineRoll: -6,
      pelvisPitch: 7,
      pelvisRoll: 5,
      pelvisYaw: 11,
      leftShoulderPitch: 14,
      leftShoulderRoll: 16,
      leftElbow: 110,
      leftWristPitch: 16,
      rightShoulderPitch: 107,
      rightShoulderRoll: 4,
      rightShoulderYaw: 26,
      rightElbow: 6,
      rightWristPitch: -16,
      rightWristRoll: 12,
      fingerCurl: 12,
      leftHipPitch: 16,
      leftHipRoll: 12,
      leftKnee: 36,
      leftAnkle: 6,
      rightHipPitch: 34,
      rightHipRoll: 12,
      rightKnee: 46,
      rightAnkle: 10
    })
  },
  {
    // 0.545 (1.30s): Octopus Whip 3 — Dipping knee wave feeds Sweeping Low-Side Left Lash
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.22,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 18,
      spinePitch: 13,
      spineYaw: -22,
      spineRoll: 7,
      pelvisPitch: 8,
      pelvisRoll: -6,
      pelvisYaw: -12,
      leftShoulderPitch: 96,
      leftShoulderRoll: 14,
      leftShoulderYaw: 28,
      leftElbow: 14,
      leftWristPitch: -14,
      leftWristRoll: -14,
      rightShoulderPitch: 16,
      rightShoulderRoll: 16,
      rightElbow: 108,
      rightWristPitch: 16,
      fingerCurl: 12,
      leftHipPitch: 36,
      leftHipRoll: 12,
      leftKnee: 50,
      leftAnkle: 12,
      rightHipPitch: 14,
      rightHipRoll: 12,
      rightKnee: 42,
      rightAnkle: 8
    })
  },
  {
    // 0.635 (1.51s): Octopus Whip 4 — Rising hip-twist launches Overhead Right Snap Lash
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.22,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -20,
      spinePitch: 9,
      spineYaw: 21,
      spineRoll: -6,
      pelvisPitch: 6,
      pelvisRoll: 5,
      pelvisYaw: 12,
      leftShoulderPitch: 12,
      leftShoulderRoll: 16,
      leftElbow: 112,
      leftWristPitch: 16,
      rightShoulderPitch: 110,
      rightShoulderRoll: 6,
      rightShoulderYaw: 26,
      rightElbow: 6,
      rightWristPitch: -14,
      rightWristRoll: 12,
      fingerCurl: 12,
      leftHipPitch: 18,
      leftHipRoll: 12,
      leftKnee: 38,
      leftAnkle: 6,
      rightHipPitch: 34,
      rightHipRoll: 12,
      rightKnee: 44,
      rightAnkle: 10
    })
  },
  {
    // 0.725 (1.73s): Octopus Whip 5 — Fluid weight return onto left leg for Left Straight Lash
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.22,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -19,
      spineRoll: 6,
      pelvisPitch: 6,
      pelvisRoll: -5,
      pelvisYaw: -11,
      leftShoulderPitch: 106,
      leftShoulderRoll: 3,
      leftShoulderYaw: 24,
      leftElbow: 6,
      leftWristPitch: -14,
      leftWristRoll: -12,
      rightShoulderPitch: 14,
      rightShoulderRoll: 14,
      rightElbow: 112,
      rightWristPitch: 16,
      fingerCurl: 12,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftKnee: 46,
      leftAnkle: 10,
      rightHipPitch: 18,
      rightHipRoll: 12,
      rightKnee: 38,
      rightAnkle: 8
    })
  },
  {
    // 0.815 (1.94s): Octopus Whip 6 — Final Surge Right Lash backed by full bow-stance hip drive
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.38,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -22,
      spinePitch: 13,
      spineYaw: 24,
      spineRoll: -7,
      pelvisPitch: 8,
      pelvisRoll: 6,
      pelvisYaw: 13,
      leftShoulderPitch: 4,
      leftShoulderRoll: 14,
      leftElbow: 110,
      leftWristPitch: 14,
      rightShoulderPitch: 107,
      rightShoulderRoll: 3,
      rightShoulderYaw: 30,
      rightElbow: 6,
      rightWristPitch: -16,
      rightWristRoll: 14,
      fingerCurl: 10,
      leftHipPitch: 20,
      leftHipRoll: 12,
      leftKnee: 38,
      leftAnkle: 8,
      rightHipPitch: 36,
      rightHipRoll: 12,
      rightKnee: 48,
      rightAnkle: 12
    })
  },
  {
    // 0.90 (2.14s): Supple Tai Chi gather-back breath easing smoothly out of final whip
    t: 0.9,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -16,
      spinePitch: 8,
      spineYaw: 14,
      spineRoll: -3,
      pelvisPitch: 5,
      pelvisYaw: 6,
      leftShoulderPitch: 34,
      leftShoulderRoll: 18,
      leftElbow: 86,
      rightShoulderPitch: 78,
      rightShoulderRoll: 10,
      rightShoulderYaw: 14,
      rightElbow: 30,
      rightWristPitch: -8,
      fingerCurl: 10,
      leftHipPitch: 24,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 32
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_LEG1_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    t: 0.18,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 12,
      spinePitch: 8,
      spineYaw: -22,
      spineRoll: 5,
      pelvisPitch: 6,
      pelvisRoll: -4,
      pelvisYaw: -14,
      leftShoulderPitch: 56,
      leftShoulderRoll: 28,
      leftElbow: 48,
      leftWristPitch: 14,
      rightShoulderPitch: 44,
      rightShoulderRoll: 30,
      rightElbow: 58,
      rightWristPitch: -10,
      fingerCurl: 8,
      leftHipPitch: 30,
      leftHipRoll: 14,
      leftKnee: 46,
      leftAnkle: 10,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 42,
      rightAnkle: 8
    })
  },
  {
    t: 0.42,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -12,
      spinePitch: 5,
      spineYaw: 24,
      spineRoll: -5,
      pelvisPitch: 5,
      pelvisRoll: 4,
      pelvisYaw: 14,
      leftShoulderPitch: 68,
      leftShoulderRoll: 52,
      leftElbow: 36,
      leftWristPitch: -12,
      rightShoulderPitch: 74,
      rightShoulderRoll: 46,
      rightElbow: 32,
      rightWristPitch: 12,
      fingerCurl: 6,
      leftHipPitch: 24,
      leftHipRoll: 14,
      leftKnee: 38,
      leftAnkle: 8,
      rightHipPitch: 28,
      rightHipRoll: 14,
      rightKnee: 44,
      rightAnkle: 10
    })
  },
  {
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -10,
      spinePitch: 6,
      spineYaw: 10,
      spineRoll: -2,
      pelvisPitch: 5,
      pelvisYaw: 4,
      leftShoulderPitch: 64,
      leftShoulderRoll: 34,
      leftElbow: 46,
      leftWristPitch: 10,
      rightShoulderPitch: 52,
      rightShoulderRoll: 34,
      rightElbow: 52,
      rightWristPitch: -8,
      fingerCurl: 8,
      leftHipPitch: 24,
      leftHipRoll: 12,
      leftKnee: 36,
      rightHipPitch: 16,
      rightHipRoll: 12,
      rightKnee: 32
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_LEG2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    // 0.18 (0.30s): Gather water ring close across chest while knees soften
    t: 0.18,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 10,
      spineYaw: -12,
      spineRoll: 3,
      pelvisPitch: 7,
      pelvisYaw: -8,
      leftShoulderPitch: 46,
      leftShoulderRoll: 12,
      leftShoulderYaw: -28,
      leftElbow: 96,
      rightShoulderPitch: 46,
      rightShoulderRoll: 12,
      rightShoulderYaw: -28,
      rightElbow: 96,
      fingerCurl: 12,
      leftHipPitch: 34,
      leftHipRoll: 14,
      leftKnee: 50,
      leftAnkle: 12,
      rightHipPitch: 30,
      rightHipRoll: 14,
      rightKnee: 46,
      rightAnkle: 10
    })
  },
  {
    // 0.34 (0.56s): Coil deeply before flash-freezing blast
    t: 0.34,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 14,
      spineYaw: 0,
      pelvisPitch: 9,
      pelvisYaw: 0,
      clavicleBreath: 0.55,
      leftShoulderPitch: 36,
      leftShoulderRoll: 10,
      leftShoulderYaw: -32,
      leftElbow: 108,
      rightShoulderPitch: 36,
      rightShoulderRoll: 10,
      rightShoulderYaw: -32,
      rightElbow: 108,
      fingerCurl: 18,
      leftHipPitch: 38,
      leftHipRoll: 16,
      leftKnee: 58,
      leftAnkle: 14,
      rightHipPitch: 38,
      rightHipRoll: 16,
      rightKnee: 58,
      rightAnkle: 14
    })
  },
  {
    // 0.415 (0.68s): Crisp Twin-Palm Freeze Release driving forward into grounded bow stance!
    t: 0.415,
    verticalLift: 0,
    forwardSpeedBoost: 1.2,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 16,
      spineYaw: 0,
      pelvisPitch: 8,
      pelvisYaw: 0,
      leftShoulderPitch: 96,
      leftShoulderRoll: 10,
      leftShoulderYaw: -10,
      leftElbow: 10,
      leftWristPitch: -14,
      rightShoulderPitch: 96,
      rightShoulderRoll: 10,
      rightShoulderYaw: -10,
      rightElbow: 10,
      rightWristPitch: -14,
      fingerCurl: 6,
      leftHipPitch: 44,
      leftHipRoll: 8,
      leftKnee: 52,
      leftAnkle: 14,
      rightHipPitch: -24,
      rightHipYaw: 18,
      rightKnee: 18,
      rightAnkle: -14
    })
  },
  {
    // 0.72 (1.19s): Grounded bow-stance follow-through holding extended ice stream
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 2,
      spinePitch: 11,
      spineYaw: 0,
      pelvisPitch: 6,
      pelvisYaw: 0,
      leftShoulderPitch: 84,
      leftShoulderRoll: 14,
      leftElbow: 22,
      leftWristPitch: -8,
      rightShoulderPitch: 84,
      rightShoulderRoll: 14,
      rightElbow: 22,
      rightWristPitch: -8,
      fingerCurl: 10,
      leftHipPitch: 36,
      leftHipRoll: 8,
      leftKnee: 42,
      leftAnkle: 10,
      rightHipPitch: -18,
      rightHipYaw: 16,
      rightKnee: 20,
      rightAnkle: -8
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_ATTACK_TRACKS = {
  hand1: WATER_HAND1_KEYS,
  hand2: WATER_HAND2_KEYS,
  leg1: WATER_LEG1_KEYS,
  leg2: WATER_LEG2_KEYS
};
const _attackBuf = { ...NEUTRAL_POSE };
function isBodyCoreKey(key) {
  return key === "pelvisPitch" || key === "pelvisRoll" || key === "pelvisYaw" || key === "spinePitch" || key === "spineRoll" || key === "spineYaw" || key === "neckPitch" || key === "neckYaw";
}
function isArmJointKey(key) {
  return key === "leftShoulderPitch" || key === "leftShoulderRoll" || key === "leftShoulderYaw" || key === "leftElbow" || key === "leftWristPitch" || key === "leftWristRoll" || key === "leftWristYaw" || key === "rightShoulderPitch" || key === "rightShoulderRoll" || key === "rightShoulderYaw" || key === "rightElbow" || key === "rightWristPitch" || key === "rightWristRoll" || key === "rightWristYaw" || key === "fingerCurl" || key === "leftFingerDelta" || key === "rightFingerDelta";
}
function applyAttackOverlay(element, type, progress, keepLowerBodyStance, out, fallDiveBlend = 0) {
  const t = clamp01(progress);
  const track = element === "fire" ? FIRE_ATTACK_TRACKS[type] : element === "air" ? AIR_ATTACK_TRACKS[type] : element === "water" ? WATER_ATTACK_TRACKS[type] : EARTH_ATTACK_TRACKS[type];
  const { verticalLift, forwardSpeedBoost, spinYawDeg } = evaluateActionTrack(
    track,
    t,
    _attackBuf
  );
  const blend = smoothstep(0, 0.09, t) * (1 - smoothstep(0.84, 1, t));
  const diveMask = smoothstep(0.12, 0.45, fallDiveBlend);
  const supportsLowerLock = type === "hand1" || type === "hand2" || (element === "fire" || element === "air" || element === "water") && type === "leg1" || (element === "air" || element === "water") && type === "leg2";
  const rawLowerLock = typeof keepLowerBodyStance === "boolean" ? keepLowerBodyStance ? 1 : 0 : clamp01(keepLowerBodyStance);
  const lowerLock = supportsLowerLock ? Math.max(rawLowerLock, diveMask > 0.2 ? 1 : 0) : 0;
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    const isLowerLimbKey = key.startsWith("leftHip") || key.startsWith("rightHip") || key.startsWith("leftKnee") || key.startsWith("rightKnee") || key.startsWith("leftAnkle") || key.startsWith("rightAnkle") || key === "pelvisRoll";
    let localBlend = blend;
    if (isLowerLimbKey) {
      localBlend *= 1 - lowerLock;
    } else if (key === "pelvisYaw" || key === "pelvisPitch") {
      const pelvisScale = key === "pelvisYaw" ? 0.58 : 0.42;
      localBlend *= lerp(1, pelvisScale, lowerLock);
    }
    if (diveMask > 0.01 && isBodyCoreKey(key)) {
      localBlend *= 1 - diveMask;
    }
    if (localBlend <= 1e-3) continue;
    let targetVal = _attackBuf[key];
    if (diveMask > 0.01 && (key === "leftShoulderPitch" || key === "rightShoulderPitch") && targetVal > 55) {
      targetVal += diveMask * 16;
    }
    out[key] = lerp(out[key], targetVal, localBlend);
  }
  const moveLockFactor = Math.max(rawLowerLock, diveMask);
  return {
    verticalLift: verticalLift * blend * (1 - diveMask),
    forwardSpeedBoost: forwardSpeedBoost * blend * 0.72 * (1 - moveLockFactor),
    spinYawDeg: spinYawDeg * (1 - diveMask)
  };
}
function applyChargePose(element, attackType, chargeLevel, time, out, movingOrAirborne = false, isAirborne = false, fallDiveBlend = 0) {
  const pulse = Math.sin(time * (9.5 + chargeLevel * 7.5)) * (1.8 + chargeLevel * 2.4);
  const isLeg = attackType === "leg1" || attackType === "leg2";
  const diveMask = smoothstep(0.12, 0.45, fallDiveBlend);
  const bodyLock = 1 - diveMask;
  const coil = isAirborne ? Math.max(0.72, 0.72 + 0.28 * chargeLevel) : 0.45 + 0.55 * chargeLevel;
  if (bodyLock > 0.01) {
    const bodyCoil = coil * bodyLock;
    out.neckPitch = lerp(out.neckPitch, isAirborne ? 4 : 6, bodyCoil);
    out.neckYaw = lerp(out.neckYaw, isAirborne ? -10 : -12, bodyCoil);
    out.spinePitch = lerp(out.spinePitch, 16 + chargeLevel * 10 + pulse * 0.4, bodyCoil);
    out.spineYaw = lerp(out.spineYaw, isLeg ? -12 : -22, bodyCoil);
    if (isAirborne) {
      out.pelvisPitch = lerp(out.pelvisPitch, 12 + chargeLevel * 6, bodyCoil);
      out.pelvisRoll = lerp(out.pelvisRoll, 0, bodyCoil);
      out.pelvisYaw = lerp(out.pelvisYaw, isLeg ? -10 : -16, bodyCoil);
      out.spineRoll = lerp(out.spineRoll, -3, bodyCoil);
    } else if (!movingOrAirborne) {
      out.pelvisPitch = lerp(out.pelvisPitch, 10 + chargeLevel * 6, bodyCoil);
      out.pelvisYaw = lerp(out.pelvisYaw, isLeg ? -10 : -18, bodyCoil);
    }
  }
  const openPalm = element === "air" || element === "water";
  out.leftShoulderPitch = lerp(
    out.leftShoulderPitch,
    (isLeg ? 34 : 56 + pulse * 0.7) + diveMask * 18,
    coil
  );
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 22 + chargeLevel * 10, coil);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -24, coil);
  out.leftElbow = lerp(out.leftElbow, openPalm ? 86 : 104, coil);
  out.rightShoulderPitch = lerp(
    out.rightShoulderPitch,
    (isLeg ? 26 : 12 + chargeLevel * 14 - pulse * 0.7) + diveMask * 14,
    coil
  );
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 20 + chargeLevel * 10, coil);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, -12, coil);
  out.rightElbow = lerp(out.rightElbow, 114, coil);
  out.fingerCurl = lerp(out.fingerCurl, openPalm ? 14 : 94, coil);
  if (element === "earth") {
    out.leftFingerDelta = lerp(out.leftFingerDelta, -44, coil);
    out.rightFingerDelta = lerp(out.rightFingerDelta, 0, coil);
  } else if (!openPalm) {
    out.leftFingerDelta = lerp(out.leftFingerDelta, 0, coil);
    out.rightFingerDelta = lerp(out.rightFingerDelta, 0, coil);
  }
  if (diveMask > 0.2) {
    if (isLeg && (element === "earth" || element === "fire" && attackType === "leg2")) {
      out.rightHipPitch = lerp(out.rightHipPitch, 62 + chargeLevel * 14, coil * diveMask);
      out.rightKnee = lerp(out.rightKnee, 104 + chargeLevel * 12, coil * diveMask);
    }
  } else if (isAirborne) {
    out.leftHipPitch = lerp(out.leftHipPitch, 44 + chargeLevel * 8, coil);
    out.leftHipRoll = lerp(out.leftHipRoll, 11, coil);
    out.leftKnee = lerp(out.leftKnee, 74 + chargeLevel * 10, coil);
    out.leftAnkle = lerp(out.leftAnkle, -16, coil);
    out.rightHipPitch = lerp(out.rightHipPitch, isLeg ? 4 : -10, coil);
    out.rightHipRoll = lerp(out.rightHipRoll, 11, coil);
    out.rightKnee = lerp(out.rightKnee, 46 + chargeLevel * 10, coil);
    out.rightAnkle = lerp(out.rightAnkle, -18, coil);
  } else if (!movingOrAirborne) {
    out.leftHipPitch = lerp(out.leftHipPitch, 36 + chargeLevel * 12, coil);
    out.leftHipRoll = lerp(out.leftHipRoll, 13, coil);
    out.leftKnee = lerp(out.leftKnee, 50 + chargeLevel * 16, coil);
    out.leftAnkle = lerp(out.leftAnkle, 14, coil);
    out.rightHipPitch = lerp(out.rightHipPitch, isLeg ? -6 : -14, coil);
    out.rightHipRoll = lerp(out.rightHipRoll, 13, coil);
    out.rightKnee = lerp(out.rightKnee, 42 + chargeLevel * 14, coil);
    out.rightAnkle = lerp(out.rightAnkle, -4, coil);
  }
}
const KNOCKDOWN_SUPINE_POSE = makePose({
  neckPitch: 20,
  neckYaw: 24,
  spinePitch: -4,
  spineYaw: -10,
  spineRoll: 8,
  pelvisPitch: -83,
  pelvisRoll: 12,
  pelvisYaw: 14,
  leftShoulderPitch: 42,
  leftShoulderRoll: 64,
  leftShoulderYaw: 22,
  leftElbow: 46,
  rightShoulderPitch: 14,
  rightShoulderRoll: 30,
  rightShoulderYaw: -18,
  rightElbow: 86,
  fingerCurl: 14,
  leftHipPitch: 36,
  leftHipRoll: 16,
  leftHipYaw: 12,
  leftKnee: 56,
  leftAnkle: -18,
  rightHipPitch: 14,
  rightHipRoll: 8,
  rightHipYaw: 6,
  rightKnee: 16,
  rightAnkle: -22
});
const KIPUP_COIL_POSE = makePose({
  neckPitch: 36,
  neckYaw: -8,
  spinePitch: 22,
  spineYaw: -12,
  spineRoll: -8,
  pelvisPitch: -108,
  pelvisRoll: 12,
  pelvisYaw: -18,
  leftShoulderPitch: -116,
  leftShoulderRoll: 30,
  leftShoulderYaw: 16,
  leftElbow: 96,
  rightShoulderPitch: -112,
  rightShoulderRoll: 28,
  rightShoulderYaw: -16,
  rightElbow: 92,
  fingerCurl: 18,
  leftHipPitch: 110,
  leftHipRoll: 16,
  leftKnee: 124,
  leftAnkle: -12,
  rightHipPitch: 98,
  rightHipRoll: 12,
  rightKnee: 114,
  rightAnkle: -14
});
const GETUP_KEYS = [
  { t: 0, verticalLift: 0, angles: KIPUP_COIL_POSE },
  {
    // Fluid shoulder-roll weight transfer pressing off hand & driving lead boot under hips
    t: 0.34,
    verticalLift: 0.04,
    angles: makePose({
      neckPitch: 14,
      neckYaw: 8,
      spinePitch: 38,
      spineYaw: 20,
      spineRoll: -10,
      pelvisPitch: 26,
      pelvisRoll: -10,
      pelvisYaw: 16,
      leftShoulderPitch: 46,
      leftShoulderRoll: 24,
      leftElbow: 64,
      rightShoulderPitch: -26,
      rightShoulderRoll: 28,
      rightElbow: 44,
      fingerCurl: 46,
      leftHipPitch: 74,
      leftHipRoll: 14,
      leftKnee: 102,
      leftAnkle: 18,
      rightHipPitch: 18,
      rightHipRoll: 10,
      rightKnee: 74,
      rightAnkle: 12
    })
  },
  {
    // Crisp rise out of roll straight back into active guard
    t: 0.72,
    verticalLift: 0,
    angles: makePose({
      neckPitch: 4,
      spinePitch: 14,
      spineYaw: 6,
      pelvisPitch: 8,
      leftShoulderPitch: 42,
      leftShoulderRoll: 18,
      leftElbow: 88,
      rightShoulderPitch: 36,
      rightShoulderRoll: 20,
      rightElbow: 92,
      fingerCurl: 64,
      leftHipPitch: 28,
      leftKnee: 44,
      leftAnkle: 8,
      rightHipPitch: -4,
      rightKnee: 30,
      rightAnkle: 4
    })
  },
  { t: 1, verticalLift: 0, angles: NEUTRAL_POSE }
];
const KIPUP_RECOVERY_KEYS = [
  { t: 0, verticalLift: 0, angles: KIPUP_COIL_POSE },
  {
    // Explosive floor-slap push & whip-kick extension vaulting off shoulders into mid-air arc ("still got it!")
    t: 0.26,
    verticalLift: 0.3,
    angles: makePose({
      neckPitch: 14,
      neckYaw: 0,
      spinePitch: -28,
      spineYaw: 6,
      spineRoll: 0,
      pelvisPitch: -18,
      pelvisRoll: 4,
      pelvisYaw: 6,
      leftShoulderPitch: -54,
      leftShoulderRoll: 34,
      leftShoulderYaw: -10,
      leftElbow: 20,
      rightShoulderPitch: -50,
      rightShoulderRoll: 34,
      rightShoulderYaw: 10,
      rightElbow: 22,
      fingerCurl: 28,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftKnee: 32,
      leftAnkle: -18,
      rightHipPitch: 16,
      rightHipRoll: 10,
      rightKnee: 24,
      rightAnkle: -20
    })
  },
  {
    // Confident low hero-crouch plant catching feet cleanly with sharp guard flare
    t: 0.56,
    verticalLift: 0.02,
    angles: makePose({
      neckPitch: -6,
      neckYaw: -10,
      spinePitch: 24,
      spineYaw: -18,
      spineRoll: -6,
      pelvisPitch: 20,
      pelvisRoll: -4,
      pelvisYaw: -12,
      leftShoulderPitch: 46,
      leftShoulderRoll: 22,
      leftElbow: 86,
      rightShoulderPitch: -34,
      rightShoulderRoll: 26,
      rightElbow: 38,
      fingerCurl: 64,
      leftHipPitch: 68,
      leftHipRoll: 12,
      leftKnee: 96,
      leftAnkle: 18,
      rightHipPitch: 16,
      rightHipRoll: 10,
      rightKnee: 64,
      rightAnkle: 12
    })
  },
  {
    // Cool snappy rise into squared fighting posture
    t: 0.82,
    verticalLift: 0,
    angles: makePose({
      neckPitch: 2,
      spinePitch: 10,
      spineYaw: -4,
      pelvisPitch: 6,
      leftShoulderPitch: 44,
      leftShoulderRoll: 18,
      leftElbow: 90,
      rightShoulderPitch: 38,
      rightShoulderRoll: 20,
      rightElbow: 94,
      fingerCurl: 68,
      leftHipPitch: 24,
      leftKnee: 38,
      leftAnkle: 6,
      rightHipPitch: -6,
      rightKnee: 24,
      rightAnkle: 2
    })
  },
  { t: 1, verticalLift: 0, angles: NEUTRAL_POSE }
];
const _reactBuf = { ...NEUTRAL_POSE };
function applyCombatReactionPose(reaction, progress, time, out, impactStyle = "jab_head", hitLocalX = 0, hitRelY = 1.35, hitLocalZ = 1, isKo = false, isLowHpKipUp = false) {
  const t = clamp01(progress);
  if (reaction === "hitstun") {
    const whipSnap = Math.sin(Math.pow(clamp01(t / 0.56), 0.28) * Math.PI * 0.5) * (1 - smoothstep(0.18, 0.72, t));
    const bodyFollow = smoothstep(0, 0.16, t) * (1 - smoothstep(0.42, 0.98, t));
    const guardRecover = smoothstep(0.46, 0.92, t) * (1 - smoothstep(0.92, 1, t));
    const recoil = Math.max(whipSnap * 0.65, bodyFollow);
    const fromBehind = hitLocalZ < -0.25;
    const sidePush = Math.abs(hitLocalX) > 0.12 ? hitLocalX > 0 ? -1 : 1 : 0;
    if (hitRelY < 0.78) {
      const hitLeftLeg = hitLocalX >= 0;
      const buckleSide = hitLeftLeg ? -1 : 1;
      out.neckPitch = lerp(out.neckPitch, 18, bodyFollow);
      out.neckYaw = lerp(out.neckYaw, buckleSide * 18, whipSnap);
      out.spinePitch = lerp(out.spinePitch, 28, bodyFollow);
      out.spineYaw = lerp(out.spineYaw, buckleSide * 16, bodyFollow);
      out.spineRoll = lerp(out.spineRoll, buckleSide * 18, bodyFollow);
      out.pelvisPitch = lerp(out.pelvisPitch, 18, bodyFollow);
      out.pelvisRoll = lerp(out.pelvisRoll, buckleSide * 20, bodyFollow);
      if (hitLeftLeg) {
        out.leftHipPitch = lerp(out.leftHipPitch, 52, recoil);
        out.leftHipRoll = lerp(out.leftHipRoll, -12, bodyFollow);
        out.leftKnee = lerp(out.leftKnee, 98, recoil);
        out.leftAnkle = lerp(out.leftAnkle, -16, bodyFollow);
        out.rightHipPitch = lerp(out.rightHipPitch, -18, bodyFollow);
        out.rightKnee = lerp(out.rightKnee, 36, bodyFollow);
      } else {
        out.rightHipPitch = lerp(out.rightHipPitch, 52, recoil);
        out.rightHipRoll = lerp(out.rightHipRoll, -12, bodyFollow);
        out.rightKnee = lerp(out.rightKnee, 98, recoil);
        out.rightAnkle = lerp(out.rightAnkle, -16, bodyFollow);
        out.leftHipPitch = lerp(out.leftHipPitch, -18, bodyFollow);
        out.leftKnee = lerp(out.leftKnee, 36, bodyFollow);
      }
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 26, bodyFollow);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 48, whipSnap);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 26, bodyFollow);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 48, whipSnap);
      out.leftElbow = lerp(out.leftElbow, 56, bodyFollow);
      out.rightElbow = lerp(out.rightElbow, 56, bodyFollow);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    if (impactStyle === "gut_kick" || hitRelY < 1.18) {
      const twistDir = sidePush !== 0 ? sidePush : -1;
      const flankAmt = Math.min(1, Math.abs(hitLocalX) * 1.1);
      out.neckPitch = lerp(out.neckPitch, fromBehind ? -22 : 34, whipSnap * 0.8 + bodyFollow * 0.35);
      out.neckYaw = lerp(out.neckYaw, twistDir * (10 + flankAmt * 18), whipSnap);
      out.spinePitch = lerp(out.spinePitch, fromBehind ? -26 : 52, bodyFollow);
      out.spineYaw = lerp(out.spineYaw, twistDir * (14 + flankAmt * 22), bodyFollow);
      out.spineRoll = lerp(out.spineRoll, twistDir * (10 + flankAmt * 18), bodyFollow);
      out.pelvisPitch = lerp(out.pelvisPitch, fromBehind ? -12 : 20, bodyFollow);
      out.pelvisYaw = lerp(out.pelvisYaw, twistDir * (6 + flankAmt * 10), bodyFollow);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 48, bodyFollow);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 12, bodyFollow);
      out.leftElbow = lerp(out.leftElbow, 122, bodyFollow);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 48, bodyFollow);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 12, bodyFollow);
      out.rightElbow = lerp(out.rightElbow, 122, bodyFollow);
      out.leftHipPitch = lerp(out.leftHipPitch, 36, bodyFollow);
      out.rightHipPitch = lerp(out.rightHipPitch, -20, bodyFollow);
      out.leftKnee = lerp(out.leftKnee, 70, bodyFollow);
      out.rightKnee = lerp(out.rightKnee, 52, bodyFollow);
      out.rightAnkle = lerp(out.rightAnkle, -18, bodyFollow);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    if (hitRelY < 1.32 && Math.abs(hitLocalX) > 0.32) {
      const awaySign = sidePush !== 0 ? sidePush : -1;
      out.neckPitch = lerp(out.neckPitch, 14, whipSnap);
      out.neckYaw = lerp(out.neckYaw, awaySign * 26, whipSnap);
      out.spinePitch = lerp(out.spinePitch, fromBehind ? -18 : 22, bodyFollow);
      out.spineYaw = lerp(out.spineYaw, awaySign * 30, bodyFollow);
      out.spineRoll = lerp(out.spineRoll, awaySign * 26, bodyFollow);
      out.pelvisYaw = lerp(out.pelvisYaw, awaySign * 16, bodyFollow);
      out.pelvisRoll = lerp(out.pelvisRoll, awaySign * 12, bodyFollow);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 32, bodyFollow);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 32, bodyFollow);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, awaySign < 0 ? 52 : 20, bodyFollow);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, awaySign > 0 ? 52 : 20, bodyFollow);
      out.leftElbow = lerp(out.leftElbow, 88, bodyFollow);
      out.rightElbow = lerp(out.rightElbow, 88, bodyFollow);
      out.leftHipPitch = lerp(out.leftHipPitch, 30, bodyFollow);
      out.rightHipPitch = lerp(out.rightHipPitch, -18, bodyFollow);
      out.leftKnee = lerp(out.leftKnee, 58, bodyFollow);
      out.rightKnee = lerp(out.rightKnee, 48, bodyFollow);
      out.rightAnkle = lerp(out.rightAnkle, -14, bodyFollow);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    if (impactStyle === "uppercut") {
      out.neckPitch = lerp(out.neckPitch, -52, whipSnap * 0.9 + bodyFollow * 0.25);
      out.neckYaw = lerp(out.neckYaw, sidePush * 16, whipSnap);
      out.spinePitch = lerp(out.spinePitch, -42, bodyFollow);
      out.spineYaw = lerp(out.spineYaw, sidePush * 14, bodyFollow);
      out.spineRoll = lerp(out.spineRoll, sidePush * 10, bodyFollow);
      out.pelvisPitch = lerp(out.pelvisPitch, -20, bodyFollow);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 38, bodyFollow);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 60, whipSnap);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 34, bodyFollow);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 60, whipSnap);
      out.leftElbow = lerp(out.leftElbow, 46, bodyFollow);
      out.rightElbow = lerp(out.rightElbow, 46, bodyFollow);
      out.leftHipPitch = lerp(out.leftHipPitch, 18, bodyFollow);
      out.rightHipPitch = lerp(out.rightHipPitch, -24, bodyFollow);
      out.leftKnee = lerp(out.leftKnee, 34, bodyFollow);
      out.rightKnee = lerp(out.rightKnee, 28, bodyFollow);
      out.leftAnkle = lerp(out.leftAnkle, -18, bodyFollow);
      out.rightAnkle = lerp(out.rightAnkle, -22, bodyFollow);
      return { knockdownBlend: 0, bounceLift: bodyFollow * 0.13 };
    }
    if (impactStyle === "hook_left" || impactStyle === "hook_right" || Math.abs(hitLocalX) > 0.16) {
      const sign = impactStyle === "hook_left" ? 1 : impactStyle === "hook_right" ? -1 : sidePush;
      out.neckPitch = lerp(out.neckPitch, fromBehind ? 34 : -20, whipSnap);
      out.neckYaw = lerp(out.neckYaw, sign * 38, whipSnap);
      out.spinePitch = lerp(out.spinePitch, fromBehind ? 28 : -18, bodyFollow);
      out.spineYaw = lerp(out.spineYaw, sign * 32, bodyFollow);
      out.spineRoll = lerp(out.spineRoll, sign * 24, bodyFollow);
      out.pelvisYaw = lerp(out.pelvisYaw, sign * 18, bodyFollow);
      out.pelvisRoll = lerp(out.pelvisRoll, sign * 12, bodyFollow);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, sign > 0 ? 18 : 42, bodyFollow);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, sign > 0 ? 58 : 34, whipSnap);
      out.leftElbow = lerp(out.leftElbow, sign > 0 ? 38 : 96, bodyFollow);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, sign < 0 ? 18 : 42, bodyFollow);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, sign < 0 ? 58 : 34, whipSnap);
      out.rightElbow = lerp(out.rightElbow, sign < 0 ? 38 : 96, bodyFollow);
      out.leftHipPitch = lerp(out.leftHipPitch, sign > 0 ? 34 : 20, bodyFollow);
      out.rightHipPitch = lerp(out.rightHipPitch, sign > 0 ? -18 : -30, bodyFollow);
      out.leftKnee = lerp(out.leftKnee, 56, bodyFollow);
      out.rightKnee = lerp(out.rightKnee, 44, bodyFollow);
      out.rightAnkle = lerp(out.rightAnkle, -16, bodyFollow);
      if (guardRecover > 0.01) {
        out.leftShoulderPitch = lerp(out.leftShoulderPitch, 68, guardRecover * 0.45);
        out.rightShoulderPitch = lerp(out.rightShoulderPitch, 62, guardRecover * 0.45);
        out.leftElbow = lerp(out.leftElbow, 108, guardRecover * 0.45);
        out.rightElbow = lerp(out.rightElbow, 108, guardRecover * 0.45);
      }
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    const headSnapDir = sidePush !== 0 ? sidePush : 1;
    out.neckPitch = lerp(out.neckPitch, fromBehind ? 36 : -44, whipSnap * 0.9 + bodyFollow * 0.25);
    out.neckYaw = lerp(out.neckYaw, headSnapDir * 20, whipSnap);
    out.spinePitch = lerp(out.spinePitch, fromBehind ? 32 : -34, bodyFollow);
    out.spineYaw = lerp(out.spineYaw, headSnapDir * 14, bodyFollow);
    out.spineRoll = lerp(out.spineRoll, headSnapDir * 9, bodyFollow);
    out.pelvisPitch = lerp(out.pelvisPitch, fromBehind ? 14 : -16, bodyFollow);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 36, bodyFollow);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 48, whipSnap);
    out.leftElbow = lerp(out.leftElbow, 56, bodyFollow);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 32, bodyFollow);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 48, whipSnap);
    out.rightElbow = lerp(out.rightElbow, 56, bodyFollow);
    out.leftHipPitch = lerp(out.leftHipPitch, 28, bodyFollow);
    out.rightHipPitch = lerp(out.rightHipPitch, -24, bodyFollow);
    out.leftKnee = lerp(out.leftKnee, 54, bodyFollow);
    out.rightKnee = lerp(out.rightKnee, 42, bodyFollow);
    out.rightAnkle = lerp(out.rightAnkle, -16, bodyFollow);
    if (guardRecover > 0.01) {
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 68, guardRecover * 0.45);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 62, guardRecover * 0.45);
      out.leftElbow = lerp(out.leftElbow, 110, guardRecover * 0.45);
      out.rightElbow = lerp(out.rightElbow, 110, guardRecover * 0.45);
    }
    return { knockdownBlend: 0, bounceLift: 0 };
  }
  if (reaction === "launched") {
    const impactPhase = clamp01(t / 0.14);
    const balanceSway = Math.sin(time * 8.2);
    const counterTwist = Math.cos(time * 6.4);
    const legCycle = Math.sin(time * 9);
    const fallCurve = smoothstep(0, 0.36, t);
    const braceArc = smoothstep(0.32, 0.85, t);
    const styleSide = impactStyle === "hook_left" ? 1 : impactStyle === "hook_right" ? -1 : Math.abs(hitLocalX) > 0.12 ? hitLocalX > 0 ? -1 : 1 : 1;
    const fromRear = hitLocalZ < -0.25;
    const isUpLaunch = impactStyle === "uppercut";
    const isGutLaunch = impactStyle === "gut_kick";
    for (let i = 0; i < ANGLE_KEYS.length; i++) {
      const k = ANGLE_KEYS[i];
      out[k] = lerp(out[k], KNOCKDOWN_SUPINE_POSE[k], fallCurve * 0.62);
    }
    const startPitch = fromRear ? 22 : isGutLaunch ? 26 : isUpLaunch ? -48 : -32;
    const targetAirPitch = fromRear ? lerp(startPitch, -96, fallCurve) : lerp(startPitch - impactPhase * 22, -108, fallCurve);
    out.pelvisPitch = targetAirPitch + counterTwist * 7;
    out.pelvisRoll = styleSide * lerp(28, 18, fallCurve) + balanceSway * 12;
    out.pelvisYaw = styleSide * lerp(24, 30, fallCurve) + counterTwist * 10;
    out.spinePitch = lerp(fromRear || isGutLaunch ? 34 : isUpLaunch ? -40 : -30, -10, fallCurve) + balanceSway * 7;
    out.spineYaw = styleSide * 26 + counterTwist * 16;
    out.spineRoll = styleSide * 18 + balanceSway * 9;
    out.neckPitch = lerp(isUpLaunch ? -46 : isGutLaunch ? 28 : -26, 18, braceArc);
    out.neckYaw = -styleSide * 18 + counterTwist * 9;
    out.leftShoulderRoll = 66 + balanceSway * 16;
    out.rightShoulderRoll = 64 - balanceSway * 16;
    out.leftShoulderPitch = lerp(58, 72, fallCurve) + balanceSway * 22;
    out.rightShoulderPitch = lerp(42, 28, fallCurve) - balanceSway * 22;
    out.leftElbow = 40 + braceArc * 36 + Math.abs(balanceSway) * 14;
    out.rightElbow = 44 + braceArc * 38 + Math.abs(counterTwist) * 14;
    out.leftHipPitch = lerp(isGutLaunch ? 52 : 34, 62, fallCurve) + legCycle * 14;
    out.rightHipPitch = lerp(isGutLaunch ? 38 : 22, 38, fallCurve) - legCycle * 14;
    out.leftKnee = 64 + legCycle * 18;
    out.rightKnee = 46 - legCycle * 16;
    return { knockdownBlend: lerp(0.22, 0.72, fallCurve), bounceLift: 0 };
  }
  if (reaction === "knockdown") {
    const rollSide = Math.abs(hitLocalX) > 0.12 ? hitLocalX > 0 ? -1 : 1 : 1;
    if (!isKo) {
      const rollPhase = smoothstep(0, 1, t);
      const tuckBlend = smoothstep(0.38, 1, t);
      const bounce12 = t < 0.34 ? Math.sin(t / 0.34 * Math.PI) * 0.22 : 0;
      const bounce22 = t >= 0.34 && t < 0.74 ? Math.sin((t - 0.34) / 0.4 * Math.PI) * 0.12 : 0;
      const bounce3 = bounce12 + bounce22;
      const rollWave2 = Math.sin(t * Math.PI);
      for (let i = 0; i < ANGLE_KEYS.length; i++) {
        const k = ANGLE_KEYS[i];
        out[k] = lerp(KNOCKDOWN_SUPINE_POSE[k], KIPUP_COIL_POSE[k], tuckBlend);
      }
      out.pelvisPitch = lerp(-102 + bounce12 * 42, KIPUP_COIL_POSE.pelvisPitch, tuckBlend) - rollWave2 * 8;
      out.pelvisYaw = lerp(rollSide * 46, KIPUP_COIL_POSE.pelvisYaw, tuckBlend) - rollWave2 * rollSide * 58;
      out.pelvisRoll = lerp(-rollSide * 38, KIPUP_COIL_POSE.pelvisRoll, tuckBlend) + rollWave2 * rollSide * 54;
      out.spineYaw = lerp(rollSide * 44, KIPUP_COIL_POSE.spineYaw, tuckBlend) - rollWave2 * rollSide * 52;
      out.spineRoll = lerp(-rollSide * 26, KIPUP_COIL_POSE.spineRoll, tuckBlend) + rollWave2 * rollSide * 36;
      out.spinePitch = lerp(-12 + bounce12 * 28, KIPUP_COIL_POSE.spinePitch, tuckBlend);
      out.neckPitch = lerp(-10, KIPUP_COIL_POSE.neckPitch, tuckBlend);
      out.neckYaw = lerp(-rollSide * 26, KIPUP_COIL_POSE.neckYaw, tuckBlend);
      out.leftShoulderPitch = lerp(74, KIPUP_COIL_POSE.leftShoulderPitch, tuckBlend) + rollWave2 * 18;
      out.rightShoulderPitch = lerp(-14, KIPUP_COIL_POSE.rightShoulderPitch, tuckBlend) - rollWave2 * 14;
      out.leftShoulderRoll = lerp(68, KIPUP_COIL_POSE.leftShoulderRoll, tuckBlend);
      out.rightShoulderRoll = lerp(58, KIPUP_COIL_POSE.rightShoulderRoll, tuckBlend);
      out.leftHipPitch = lerp(56, KIPUP_COIL_POSE.leftHipPitch, tuckBlend) + rollPhase * 12;
      out.rightHipPitch = lerp(32, KIPUP_COIL_POSE.rightHipPitch, tuckBlend) + rollPhase * 10;
      out.leftKnee = lerp(76, KIPUP_COIL_POSE.leftKnee, tuckBlend) + bounce12 * 40;
      out.rightKnee = lerp(54, KIPUP_COIL_POSE.rightKnee, tuckBlend) + bounce22 * 45;
      return { knockdownBlend: lerp(1, 0.88, tuckBlend), bounceLift: bounce3 };
    }
    const bounce1 = t < 0.24 ? Math.sin(t / 0.24 * Math.PI) * 0.28 : 0;
    const bounce2 = t >= 0.24 && t < 0.52 ? Math.sin((t - 0.24) / 0.28 * Math.PI) * 0.11 : 0;
    const bounce = bounce1 + bounce2;
    const slamArc = smoothstep(0, 0.22, t) * (1 - smoothstep(0.22, 0.52, t));
    const rollWave = Math.sin(clamp01((t - 0.08) / 0.48) * Math.PI);
    const settleMix = smoothstep(0.32, 0.68, t);
    const breath = Math.sin(time * 2.8);
    for (let i = 0; i < ANGLE_KEYS.length; i++) {
      const k = ANGLE_KEYS[i];
      out[k] = KNOCKDOWN_SUPINE_POSE[k];
    }
    out.pelvisPitch = lerp(-108 + bounce1 * 48, KNOCKDOWN_SUPINE_POSE.pelvisPitch, settleMix);
    out.pelvisYaw = lerp(rollSide * 42 - rollWave * rollSide * 64, KNOCKDOWN_SUPINE_POSE.pelvisYaw, settleMix);
    out.pelvisRoll = lerp(-rollSide * 38 + rollWave * rollSide * 56, KNOCKDOWN_SUPINE_POSE.pelvisRoll, settleMix);
    out.spineYaw = lerp(rollSide * 44 - rollWave * rollSide * 62, KNOCKDOWN_SUPINE_POSE.spineYaw, settleMix);
    out.spineRoll = lerp(-rollSide * 28 + rollWave * rollSide * 38, KNOCKDOWN_SUPINE_POSE.spineRoll, settleMix);
    out.spinePitch = lerp(-14 + bounce1 * 32, KNOCKDOWN_SUPINE_POSE.spinePitch, settleMix) + breath * 2.4;
    out.neckPitch = lerp(-12, KNOCKDOWN_SUPINE_POSE.neckPitch, settleMix) + breath * 1.4;
    out.neckYaw = lerp(-rollSide * 28, KNOCKDOWN_SUPINE_POSE.neckYaw, settleMix);
    out.leftShoulderPitch = lerp(84, KNOCKDOWN_SUPINE_POSE.leftShoulderPitch, settleMix) + slamArc * 20;
    out.rightShoulderPitch = lerp(-10, KNOCKDOWN_SUPINE_POSE.rightShoulderPitch, settleMix) + slamArc * 16;
    out.leftShoulderRoll = lerp(74, KNOCKDOWN_SUPINE_POSE.leftShoulderRoll, settleMix);
    out.rightShoulderRoll = lerp(62, KNOCKDOWN_SUPINE_POSE.rightShoulderRoll, settleMix);
    out.leftElbow = lerp(28, KNOCKDOWN_SUPINE_POSE.leftElbow, settleMix);
    out.rightElbow = lerp(52, KNOCKDOWN_SUPINE_POSE.rightElbow, settleMix);
    out.leftHipPitch = lerp(66, KNOCKDOWN_SUPINE_POSE.leftHipPitch, settleMix) - bounce2 * 90;
    out.rightHipPitch = lerp(38, KNOCKDOWN_SUPINE_POSE.rightHipPitch, settleMix) + bounce2 * 80;
    out.leftHipRoll = lerp(rollSide * 28, KNOCKDOWN_SUPINE_POSE.leftHipRoll, settleMix);
    out.rightHipRoll = lerp(18, KNOCKDOWN_SUPINE_POSE.rightHipRoll, settleMix);
    out.leftKnee = lerp(88, KNOCKDOWN_SUPINE_POSE.leftKnee, settleMix) + bounce * 95 + breath * 1.8;
    out.rightKnee = lerp(68, KNOCKDOWN_SUPINE_POSE.rightKnee, settleMix) + bounce * 75 - breath * 1.2;
    return { knockdownBlend: 1, bounceLift: bounce };
  }
  const activeGetupTrack = isLowHpKipUp ? KIPUP_RECOVERY_KEYS : GETUP_KEYS;
  const res = evaluateActionTrack(activeGetupTrack, t, _reactBuf);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const k = ANGLE_KEYS[i];
    out[k] = _reactBuf[k];
  }
  const knockdownBlend = isLowHpKipUp ? (1 - smoothstep(0.02, 0.25, t)) * 0.88 : (1 - smoothstep(0.04, 0.36, t)) * 0.88;
  return { knockdownBlend, bounceLift: res.verticalLift };
}
function applyDodgePose(dir, progress, out) {
  const t = clamp01(progress);
  const bell = Math.sin(t * Math.PI);
  const leadPush = Math.sin(clamp01(t / 0.72) * Math.PI);
  out.neckPitch = lerp(out.neckPitch, -10, bell);
  out.neckYaw = lerp(out.neckYaw, dir * 20, bell);
  out.spinePitch = lerp(out.spinePitch, 18, bell);
  out.spineRoll = lerp(out.spineRoll, dir * 16, bell);
  out.pelvisPitch = lerp(out.pelvisPitch, 12, bell);
  out.pelvisRoll = lerp(out.pelvisRoll, dir * 12, bell);
  if (dir > 0) {
    out.rightHipPitch = lerp(out.rightHipPitch, 44, leadPush);
    out.rightKnee = lerp(out.rightKnee, 62, leadPush);
    out.rightHipRoll = lerp(out.rightHipRoll, 18, bell);
    out.rightAnkle = lerp(out.rightAnkle, 14, bell);
    out.leftHipPitch = lerp(out.leftHipPitch, -16, bell);
    out.leftKnee = lerp(out.leftKnee, 24, bell);
    out.leftHipRoll = lerp(out.leftHipRoll, 16, bell);
    out.leftAnkle = lerp(out.leftAnkle, -26, bell);
  } else {
    out.leftHipPitch = lerp(out.leftHipPitch, 44, leadPush);
    out.leftKnee = lerp(out.leftKnee, 62, leadPush);
    out.leftHipRoll = lerp(out.leftHipRoll, 18, bell);
    out.leftAnkle = lerp(out.leftAnkle, 14, bell);
    out.rightHipPitch = lerp(out.rightHipPitch, -16, bell);
    out.rightKnee = lerp(out.rightKnee, 24, bell);
    out.rightHipRoll = lerp(out.rightHipRoll, 16, bell);
    out.rightAnkle = lerp(out.rightAnkle, -26, bell);
  }
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, 56, bell);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -20, bell);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 12, bell);
  out.leftElbow = lerp(out.leftElbow, 112, bell);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 56, bell);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, -20, bell);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 12, bell);
  out.rightElbow = lerp(out.rightElbow, 112, bell);
  out.fingerCurl = lerp(out.fingerCurl, 88, bell);
  out.leftFingerDelta = lerp(out.leftFingerDelta, 0, bell);
  out.rightFingerDelta = lerp(out.rightFingerDelta, 0, bell);
  return {
    spinYawDeg: -dir * bell * 22,
    hopLift: bell * 0.035
  };
}
function applyDoubleJumpFlipPose(progress, out) {
  const t = clamp01(progress);
  const tuck = Math.sin(clamp01(t / 0.78) * Math.PI);
  const openSpot = smoothstep(0.7, 1, t);
  const whip = smoothstep(0.04, 0.86, t);
  const rotEase = lerp(whip, Math.pow(whip, 0.82), 0.35);
  out.neckPitch = lerp(out.neckPitch, 28, tuck) - openSpot * 8;
  out.spinePitch = lerp(out.spinePitch, 48, tuck) + openSpot * 8;
  out.leftHipPitch = lerp(out.leftHipPitch, 108, tuck) + openSpot * 36;
  out.leftKnee = lerp(out.leftKnee, 126, tuck) + openSpot * 48;
  out.leftAnkle = lerp(out.leftAnkle, -22, tuck) + openSpot * 18;
  out.rightHipPitch = lerp(out.rightHipPitch, 98, tuck) + openSpot * 28;
  out.rightKnee = lerp(out.rightKnee, 118, tuck) + openSpot * 42;
  out.rightAnkle = lerp(out.rightAnkle, -22, tuck) + openSpot * 18;
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, 82, tuck) + openSpot * 26;
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 16, tuck) + openSpot * 22;
  out.leftElbow = lerp(out.leftElbow, 116, tuck) + openSpot * 44;
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 82, tuck) + openSpot * 26;
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 16, tuck) + openSpot * 22;
  out.rightElbow = lerp(out.rightElbow, 116, tuck) + openSpot * 44;
  out.fingerCurl = lerp(out.fingerCurl, 55, tuck) + openSpot * 24;
  return {
    flipPitchDeg: rotEase * 360
  };
}
function applySpecialPose(element, progress, out, fallDiveBlend = 0) {
  const t = clamp01(progress);
  const bell = Math.sin(t * Math.PI);
  if (bell <= 0.01) return;
  const diveMask = smoothstep(0.12, 0.45, fallDiveBlend);
  const bodyLock = 1 - diveMask;
  if (element === "earth") {
    const pry = smoothstep(0.02, 0.22, t) * (1 - smoothstep(0.32, 0.45, t));
    const thrust = smoothstep(0.38, 0.56, t) * (1 - smoothstep(0.74, 1, t));
    const stance = Math.max(pry, thrust);
    if (bodyLock > 0.01) {
      out.spinePitch = lerp(out.spinePitch, 28 * pry + 24 * thrust, stance * bodyLock);
      out.spineYaw = lerp(out.spineYaw, -18 * pry + 6 * thrust, stance * bodyLock);
      out.pelvisPitch = lerp(out.pelvisPitch, 14 * pry + 12 * thrust, stance * bodyLock);
    }
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 48 * pry + 98 * thrust + diveMask * 14, stance);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 56 * pry + 98 * thrust + diveMask * 14, stance);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 26 * pry + 8 * thrust, stance);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 26 * pry + 8 * thrust, stance);
    out.leftElbow = lerp(out.leftElbow, 72 * pry + 10 * thrust, stance);
    out.rightElbow = lerp(out.rightElbow, 68 * pry + 10 * thrust, stance);
    out.fingerCurl = lerp(out.fingerCurl, 56 * pry + 16 * thrust, stance);
    if (bodyLock > 0.01) {
      out.leftHipPitch = lerp(out.leftHipPitch, 58 * pry + 50 * thrust, bell * bodyLock);
      out.leftKnee = lerp(out.leftKnee, 78 * pry + 64 * thrust, bell * bodyLock);
      out.rightHipPitch = lerp(out.rightHipPitch, 32 * pry - 26 * thrust, bell * bodyLock);
      out.rightKnee = lerp(out.rightKnee, 62 * pry + 32 * thrust, bell * bodyLock);
    }
  } else if (element === "fire") {
    const gather = clamp01(t / 0.45) * (1 - smoothstep(0.45, 0.72, t));
    const hurl = smoothstep(0.42, 0.7, t) * (1 - smoothstep(0.75, 1, t));
    if (bodyLock > 0.01) {
      out.spinePitch = lerp(out.spinePitch, -10 * gather + 24 * hurl, bell * bodyLock);
    }
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 54 * gather + 98 * hurl + diveMask * 14, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 54 * gather + 104 * hurl + diveMask * 14, bell);
    out.leftElbow = lerp(out.leftElbow, 88 * gather + 12 * hurl, bell);
    out.rightElbow = lerp(out.rightElbow, 88 * gather + 12 * hurl, bell);
    out.fingerCurl = lerp(out.fingerCurl, 46 * gather + 14 * hurl, bell);
  } else if (element === "water") {
    if (bodyLock > 0.01) {
      out.spinePitch = lerp(out.spinePitch, 14, bell * bodyLock);
      out.spineYaw = lerp(out.spineYaw, -24 + t * 48, bell * bodyLock);
    }
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 86 + diveMask * 14, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 102 + diveMask * 14, bell);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 26, bell);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 20, bell);
    out.leftElbow = lerp(out.leftElbow, 36, bell);
    out.rightElbow = lerp(out.rightElbow, 28, bell);
    out.fingerCurl = lerp(out.fingerCurl, 14, bell);
  }
}
function applyEarthRiseTriggerPose(progress, out, isMidAirCatch = false) {
  const t = clamp01(progress);
  const overall = Math.sin(Math.pow(t, 0.58) * Math.PI);
  if (overall <= 0.01) return;
  const grip = smoothstep(0, 0.05, t) * (1 - smoothstep(0.16, 0.3, t));
  const heave = smoothstep(0.1, 0.3, t) * (1 - smoothstep(0.58, 0.9, t));
  const lock = smoothstep(0.5, 0.72, t) * (1 - smoothstep(0.84, 1, t));
  const w = clamp01(grip + heave + lock);
  const wL = grip * (isMidAirCatch ? 48 : 30) + heave * 126 + lock * 68;
  const wR = grip * (isMidAirCatch ? 44 : 26) + heave * 116 + lock * -10;
  out.spinePitch = lerp(out.spinePitch, (isMidAirCatch ? 16 : 22) * grip - 6 * heave + 12 * lock, w);
  out.spineYaw = lerp(out.spineYaw, -14 * grip + 12 * heave + 20 * lock, w);
  out.pelvisPitch = lerp(out.pelvisPitch, (isMidAirCatch ? 8 : 12) * grip + 2 * heave + 8 * lock, w);
  out.neckPitch = lerp(out.neckPitch, (isMidAirCatch ? 26 : 10) * grip - 12 * heave + 2 * lock, w);
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, wL, w);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, wR, w);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, (isMidAirCatch ? 40 : 28) * grip + 18 * heave + 22 * lock, w);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, (isMidAirCatch ? 42 : 30) * grip + 24 * heave + 32 * lock, w);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -18 * grip - 14 * heave - 12 * lock, w);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, 18 * grip + 14 * heave - 8 * lock, w);
  out.leftElbow = lerp(out.leftElbow, (isMidAirCatch ? 42 : 64) * grip + 32 * heave + 46 * lock, w);
  out.rightElbow = lerp(out.rightElbow, (isMidAirCatch ? 46 : 68) * grip + 42 * heave + 52 * lock, w);
  out.fingerCurl = lerp(out.fingerCurl, 40 * grip + 10 * heave + 36 * lock, w);
  out.leftHipPitch = lerp(out.leftHipPitch, (isMidAirCatch ? 36 : 46) * grip + 24 * heave + 34 * lock, w);
  out.rightHipPitch = lerp(out.rightHipPitch, (isMidAirCatch ? 26 : 18) * grip - 10 * heave - 20 * lock, w);
  out.leftKnee = lerp(out.leftKnee, (isMidAirCatch ? 54 : 66) * grip + 38 * heave + 52 * lock, w);
  out.rightKnee = lerp(out.rightKnee, (isMidAirCatch ? 52 : 60) * grip + 34 * heave + 48 * lock, w);
}
function applySuperheroLandingPose(progress, out) {
  const t = clamp01(progress);
  const w = smoothstep(0, 0.07, t) * (1 - smoothstep(0.58, 1, t));
  if (w <= 0.01) return;
  const lookUp = smoothstep(0.18, 0.44, t);
  const neckTarget = lerp(18, -28, lookUp);
  out.pelvisPitch = lerp(out.pelvisPitch, 24, w);
  out.pelvisYaw = lerp(out.pelvisYaw, -12, w);
  out.pelvisRoll = lerp(out.pelvisRoll, -4, w);
  out.spinePitch = lerp(out.spinePitch, 34, w);
  out.spineYaw = lerp(out.spineYaw, 24, w);
  out.spineRoll = lerp(out.spineRoll, 4, w);
  out.neckPitch = lerp(out.neckPitch, neckTarget, w);
  out.neckYaw = lerp(out.neckYaw, -12, w);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 74, w);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 12, w);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, 10, w);
  out.rightElbow = lerp(out.rightElbow, 12, w);
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, -44, w);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 38, w);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -18, w);
  out.leftElbow = lerp(out.leftElbow, 26, w);
  out.fingerCurl = lerp(out.fingerCurl, 94, w);
  out.leftFingerDelta = lerp(out.leftFingerDelta, 0, w);
  out.rightFingerDelta = lerp(out.rightFingerDelta, 0, w);
  out.rightHipPitch = lerp(out.rightHipPitch, 86, w);
  out.rightHipRoll = lerp(out.rightHipRoll, 8, w);
  out.rightHipYaw = lerp(out.rightHipYaw, 10, w);
  out.rightKnee = lerp(out.rightKnee, 108, w);
  out.rightAnkle = lerp(out.rightAnkle, 18, w);
  out.leftHipPitch = lerp(out.leftHipPitch, -26, w);
  out.leftHipRoll = lerp(out.leftHipRoll, 18, w);
  out.leftHipYaw = lerp(out.leftHipYaw, 16, w);
  out.leftKnee = lerp(out.leftKnee, 74, w);
  out.leftAnkle = lerp(out.leftAnkle, -18, w);
}
function applyVelocityLandingPose(variant, progress, impactIntensity, out) {
  const t = clamp01(progress);
  const intensity = Math.max(0.55, Math.min(1.35, impactIntensity));
  if (variant === 1) {
    const handReach = smoothstep(0, 0.1, t) * (1 - smoothstep(0.18, 0.34, t));
    const tuck = smoothstep(0.06, 0.24, t) * (1 - smoothstep(0.56, 0.78, t));
    const torsoFold = smoothstep(0.02, 0.18, t) * (1 - smoothstep(0.68, 0.98, t));
    const stepOut = smoothstep(0.54, 0.78, t) * (1 - smoothstep(0.84, 1, t));
    const diagTilt = Math.sin(clamp01((t - 0.04) / 0.68) * Math.PI);
    const rollU = clamp01((t - 0.02) / 0.78);
    const rollEase = smoothstep(0, 1, Math.pow(rollU, 0.92));
    out.neckPitch = lerp(out.neckPitch, 42, torsoFold) - stepOut * 14;
    out.neckYaw = lerp(out.neckYaw, -26, diagTilt);
    out.spinePitch = lerp(out.spinePitch, 56, torsoFold);
    out.spineRoll = lerp(out.spineRoll, 20, diagTilt);
    out.spineYaw = lerp(out.spineYaw, 18, diagTilt);
    out.pelvisRoll = lerp(out.pelvisRoll, 14, diagTilt);
    out.pelvisYaw = lerp(out.pelvisYaw, 10, diagTilt);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 108 * handReach + 66 * tuck + 18 * stepOut, clamp01(handReach + tuck + stepOut));
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 18 * handReach + 24 * tuck + 20 * stepOut, torsoFold);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -24 * handReach - 18 * tuck, torsoFold);
    out.rightElbow = lerp(out.rightElbow, 32 * handReach + 114 * tuck + 58 * stepOut, clamp01(handReach + tuck + stepOut));
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 58 * tuck + 52 * stepOut, torsoFold);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 14 * tuck + 24 * stepOut, torsoFold);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -26, tuck);
    out.leftElbow = lerp(out.leftElbow, 118, tuck) + stepOut * 64;
    out.fingerCurl = lerp(out.fingerCurl, 14 * handReach + 42 * tuck, torsoFold);
    const legCompress = smoothstep(0, 0.12, t) * (1 - smoothstep(0.56, 0.84, t));
    out.leftHipPitch = lerp(out.leftHipPitch, 56 * handReach + 98 * tuck + 56 * stepOut, clamp01(legCompress + stepOut));
    out.leftHipRoll = lerp(out.leftHipRoll, 12, torsoFold);
    out.leftKnee = lerp(out.leftKnee, 78 * handReach + 124 * tuck + 62 * stepOut, clamp01(legCompress + stepOut));
    out.leftAnkle = lerp(out.leftAnkle, 18 * handReach - 22 * tuck + 16 * stepOut, clamp01(legCompress + stepOut));
    out.rightHipPitch = lerp(out.rightHipPitch, 48 * handReach + 106 * tuck - 10 * stepOut, clamp01(legCompress + stepOut));
    out.rightHipRoll = lerp(out.rightHipRoll, 14, torsoFold);
    out.rightKnee = lerp(out.rightKnee, 72 * handReach + 128 * tuck + 44 * stepOut, clamp01(legCompress + stepOut));
    out.rightAnkle = lerp(out.rightAnkle, 16 * handReach - 22 * tuck - 14 * stepOut, clamp01(legCompress + stepOut));
    const rollGroundBlend = smoothstep(0.02, 0.16, t) * (1 - smoothstep(0.64, 0.86, t));
    const groundContactBell = Math.sin(clamp01((t - 0.02) / 0.82) * Math.PI);
    const deepestHipPass = Math.sin(clamp01((t - 0.18) / 0.56) * Math.PI);
    const rollLiftOffset = -(0.54 * groundContactBell + 0.12 * deepestHipPass);
    return {
      flipPitchDeg: t >= 0.02 && t <= 0.8 ? rollEase * 360 : null,
      rollLiftOffset,
      slideWeight: lerp(0.92, 0.16, smoothstep(0.16, 0.88, t)),
      rollGroundBlend
    };
  }
  if (variant === 0) {
    const w2 = smoothstep(0, 0.09, t) * (1 - smoothstep(0.46, 1, t));
    const lookUp = smoothstep(0.24, 0.56, t);
    const depth = Math.min(1.22, intensity);
    out.pelvisPitch = lerp(out.pelvisPitch, 22 * depth, w2);
    out.spinePitch = lerp(out.spinePitch, 36 * depth, w2);
    out.neckPitch = lerp(out.neckPitch, lerp(16, -24, lookUp), w2);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 84, w2);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 16, w2);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -8, w2);
    out.leftElbow = lerp(out.leftElbow, 20, w2);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 84, w2);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 16, w2);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -8, w2);
    out.rightElbow = lerp(out.rightElbow, 20, w2);
    out.fingerCurl = lerp(out.fingerCurl, 14, w2);
    out.leftHipPitch = lerp(out.leftHipPitch, 52, w2);
    out.leftHipRoll = lerp(out.leftHipRoll, 14, w2);
    out.leftKnee = lerp(out.leftKnee, 118, w2);
    out.leftAnkle = lerp(out.leftAnkle, 26, w2);
    out.rightHipPitch = lerp(out.rightHipPitch, 48, w2);
    out.rightHipRoll = lerp(out.rightHipRoll, 14, w2);
    out.rightKnee = lerp(out.rightKnee, 114, w2);
    out.rightAnkle = lerp(out.rightAnkle, 26, w2);
    return {
      flipPitchDeg: null,
      rollLiftOffset: 0,
      slideWeight: lerp(0.55, 0.04, smoothstep(0, 0.55, t)),
      rollGroundBlend: 0
    };
  }
  if (variant === 2) {
    const w2 = smoothstep(0, 0.08, t) * (1 - smoothstep(0.48, 1, t));
    const lookUp = smoothstep(0.18, 0.5, t);
    out.pelvisPitch = lerp(out.pelvisPitch, 20, w2);
    out.pelvisYaw = lerp(out.pelvisYaw, -18, w2);
    out.pelvisRoll = lerp(out.pelvisRoll, -7, w2);
    out.spinePitch = lerp(out.spinePitch, 32, w2);
    out.spineYaw = lerp(out.spineYaw, 24, w2);
    out.spineRoll = lerp(out.spineRoll, 8, w2);
    out.neckPitch = lerp(out.neckPitch, lerp(12, -20, lookUp), w2);
    out.neckYaw = lerp(out.neckYaw, -12, w2);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 82, w2);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 16, w2);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, 6, w2);
    out.rightElbow = lerp(out.rightElbow, 16, w2);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, -34, w2);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 38, w2);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -14, w2);
    out.leftElbow = lerp(out.leftElbow, 36, w2);
    out.fingerCurl = lerp(out.fingerCurl, 14, w2);
    out.leftHipPitch = lerp(out.leftHipPitch, 66, w2);
    out.leftHipRoll = lerp(out.leftHipRoll, 12, w2);
    out.leftKnee = lerp(out.leftKnee, 96, w2);
    out.leftAnkle = lerp(out.leftAnkle, 18, w2);
    out.rightHipPitch = lerp(out.rightHipPitch, -18, w2);
    out.rightHipRoll = lerp(out.rightHipRoll, 14, w2);
    out.rightKnee = lerp(out.rightKnee, 114, w2);
    out.rightAnkle = lerp(out.rightAnkle, -28, w2);
    return {
      flipPitchDeg: null,
      rollLiftOffset: 0,
      slideWeight: lerp(0.84, 0.08, smoothstep(0.05, 0.85, t)),
      rollGroundBlend: 0
    };
  }
  const w = smoothstep(0, 0.08, t) * (1 - smoothstep(0.45, 1, t));
  out.pelvisPitch = lerp(out.pelvisPitch, 20, w);
  out.pelvisYaw = lerp(out.pelvisYaw, -14, w);
  out.spinePitch = lerp(out.spinePitch, 28, w);
  out.spineYaw = lerp(out.spineYaw, 16, w);
  out.neckPitch = lerp(out.neckPitch, -16, w);
  out.neckYaw = lerp(out.neckYaw, -10, w);
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, 56, w);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 34, w);
  out.leftElbow = lerp(out.leftElbow, 58, w);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 18, w);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 44, w);
  out.rightElbow = lerp(out.rightElbow, 64, w);
  out.fingerCurl = lerp(out.fingerCurl, 28, w);
  out.leftHipPitch = lerp(out.leftHipPitch, 62, w);
  out.leftHipRoll = lerp(out.leftHipRoll, 22, w);
  out.leftKnee = lerp(out.leftKnee, 98, w);
  out.leftAnkle = lerp(out.leftAnkle, 18, w);
  out.rightHipPitch = lerp(out.rightHipPitch, -28, w);
  out.rightHipRoll = lerp(out.rightHipRoll, 22, w);
  out.rightKnee = lerp(out.rightKnee, 76, w);
  out.rightAnkle = lerp(out.rightAnkle, -16, w);
  return {
    flipPitchDeg: null,
    rollLiftOffset: 0,
    slideWeight: lerp(0.72, 0.05, smoothstep(0.05, 0.8, t)),
    rollGroundBlend: 0
  };
}
function getPunchDurationByStyle(tech, element) {
  const speedScale = element === "fire" ? 0.94 : element === "air" ? 0.96 : element === "water" ? 1 : 1.04;
  const base = tech === "jab" ? 0.37 : tech === "cross" || tech === "palm_whip" ? 0.42 : tech === "weave_hook" || tech === "elbow_slash" ? 0.46 : tech === "uppercut" || tech === "double_palm" ? 0.5 : tech === "superman" ? 0.55 : 0.58;
  return base * speedScale;
}
function getKickDurationByStyle(tech, element) {
  const speedScale = element === "fire" ? 0.95 : element === "air" ? 0.94 : element === "water" ? 1 : 1.04;
  const base = tech === "teep" ? 0.42 : tech === "crescent" || tech === "roundhouse" ? 0.48 : tech === "side_thrust" || tech === "flying_knee" ? 0.5 : tech === "question" || tech === "axe" ? 0.56 : 0.62;
  return base * speedScale;
}
function createMartialPunchMove(base, element, side, tech) {
  const openPalm = element === "air" || tech === "palm_whip" || tech === "double_palm" || tech === "elbow_slash";
  const curl = openPalm ? 8 : 94;
  const fingerDeltaReset = { leftFingerDelta: 0, rightFingerDelta: 0 };
  const isLeft = side === "left";
  if (side === "both") {
    const isUp2 = tech === "uppercut";
    const spin2 = element === "air" && isUp2 ? 360 : 0;
    const track2 = [
      { t: 0, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: 0, angles: base },
      {
        // Coil hips down & pull elbows tight to floating ribs
        t: 0.13,
        verticalLift: 0,
        forwardSpeedBoost: 1.3,
        lateralSpeedBoost: isUp2 ? -0.9 : 0.7,
        spinYawDeg: spin2 * 0.14,
        angles: makePose({
          ...base,
          neckPitch: 8,
          neckYaw: -6,
          spinePitch: isUp2 ? 22 : 12,
          spineYaw: isUp2 ? -10 : 8,
          spineRoll: isUp2 ? -8 : 4,
          pelvisPitch: isUp2 ? 14 : 8,
          pelvisYaw: isUp2 ? -14 : 6,
          leftShoulderPitch: isUp2 ? -36 : -22,
          leftShoulderRoll: 24,
          leftShoulderYaw: -20,
          leftElbow: 118,
          rightShoulderPitch: isUp2 ? -36 : -22,
          rightShoulderRoll: 24,
          rightShoulderYaw: -20,
          rightElbow: 118,
          fingerCurl: curl,
          ...fingerDeltaReset,
          leftHipPitch: 56,
          leftHipRoll: 12,
          leftKnee: 84,
          leftAnkle: 18,
          rightHipPitch: 24,
          rightHipRoll: 12,
          rightKnee: 68,
          rightAnkle: 8
        })
      },
      {
        // Legs drive upward BEFORE arms finish opening!
        t: 0.24,
        verticalLift: isUp2 ? 0.1 : 0.02,
        forwardSpeedBoost: 3.3,
        lateralSpeedBoost: isUp2 ? 0.5 : -0.4,
        spinYawDeg: spin2 * 0.62,
        angles: makePose({
          ...base,
          neckPitch: 2,
          neckYaw: 0,
          spinePitch: isUp2 ? 2 : 18,
          spineYaw: 2,
          pelvisPitch: isUp2 ? -1 : 11,
          pelvisYaw: 0,
          leftShoulderPitch: isUp2 ? 54 : 52,
          leftShoulderRoll: 16,
          leftShoulderYaw: 6,
          leftElbow: isUp2 ? 92 : 68,
          rightShoulderPitch: isUp2 ? 54 : 52,
          rightShoulderRoll: 16,
          rightShoulderYaw: 6,
          rightElbow: isUp2 ? 92 : 68,
          fingerCurl: curl,
          ...fingerDeltaReset,
          leftHipPitch: 40,
          leftKnee: 46,
          leftAnkle: 12,
          rightHipPitch: -18,
          rightKnee: 24,
          rightAnkle: -16
        })
      },
      {
        // Whip peak
        t: 0.35,
        verticalLift: isUp2 ? 0.16 : 0.03,
        forwardSpeedBoost: 3.6,
        lateralSpeedBoost: 0,
        spinYawDeg: spin2 * 0.94,
        angles: makePose({
          ...base,
          neckPitch: isUp2 ? -5 : 4,
          neckYaw: 0,
          spinePitch: isUp2 ? -8 : 25,
          spineYaw: 0,
          pelvisPitch: isUp2 ? -4 : 13,
          pelvisYaw: 0,
          leftShoulderPitch: isUp2 ? 124 : 96,
          leftShoulderRoll: isUp2 ? 14 : 12,
          leftShoulderYaw: 16,
          leftElbow: isUp2 ? 58 : 8,
          rightShoulderPitch: isUp2 ? 124 : 96,
          rightShoulderRoll: isUp2 ? 14 : 12,
          rightShoulderYaw: 16,
          rightElbow: isUp2 ? 58 : 8,
          fingerCurl: curl,
          ...fingerDeltaReset,
          leftHipPitch: 32,
          leftKnee: 24,
          leftAnkle: 8,
          rightHipPitch: -28,
          rightKnee: 16,
          rightAnkle: -24
        })
      },
      {
        // Flowing elastic retraction (hands circle smoothly back to high guard)
        t: 0.56,
        verticalLift: 0.02,
        forwardSpeedBoost: 0.5,
        lateralSpeedBoost: 0,
        spinYawDeg: spin2,
        angles: makePose({
          ...base,
          spinePitch: 12,
          leftShoulderPitch: 74,
          leftShoulderRoll: 24,
          leftShoulderYaw: -20,
          leftElbow: 108,
          rightShoulderPitch: 64,
          rightShoulderRoll: 22,
          rightShoulderYaw: -18,
          rightElbow: 112,
          fingerCurl: curl,
          ...fingerDeltaReset,
          leftHipPitch: 34,
          leftKnee: 44,
          rightHipPitch: -10,
          rightKnee: 28
        })
      },
      { t: 1, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: spin2, angles: base }
    ];
    return {
      track: track2,
      duration: getPunchDurationByStyle(tech, element),
      meta: {
        activeLimb: "bothHands",
        hitStart: 0.25,
        hitEnd: 0.43,
        impactStyle: isUp2 ? "uppercut" : "gut_kick",
        reachMul: isUp2 ? 0.96 : 1.02,
        stepInSpeed: 4.9
      }
    };
  }
  const atk = isLeft ? "left" : "right";
  const grd = isLeft ? "right" : "left";
  const aP = `${atk}ShoulderPitch`;
  const aR = `${atk}ShoulderRoll`;
  const aY = `${atk}ShoulderYaw`;
  const aE = `${atk}Elbow`;
  const aWP = `${atk}WristPitch`;
  const aWR = `${atk}WristRoll`;
  const aWY = `${atk}WristYaw`;
  const gP = `${grd}ShoulderPitch`;
  const gR = `${grd}ShoulderRoll`;
  const gY = `${grd}ShoulderYaw`;
  const gE = `${grd}Elbow`;
  const fHP = `${atk}HipPitch`;
  const fHY = `${atk}HipYaw`;
  const fK = `${atk}Knee`;
  const fA = `${atk}Ankle`;
  const rHP = `${grd}HipPitch`;
  const rHY = `${grd}HipYaw`;
  const rK = `${grd}Knee`;
  const rA = `${grd}Ankle`;
  const dirSign = isLeft ? -1 : 1;
  const spin = tech === "backfist_spin" ? isLeft ? -360 : 360 : 0;
  const isWeave = tech === "weave_hook";
  const isUp = tech === "uppercut";
  const isSuper = tech === "superman";
  const isBack = tech === "backfist_spin";
  const isElbow = tech === "elbow_slash";
  const isPalm = tech === "palm_whip";
  const isCross = tech === "cross";
  const loadPelvisYaw = isBack ? -dirSign * 44 : isWeave ? -dirSign * 34 : isCross ? -dirSign * 30 : -dirSign * 22;
  const loadSpineYaw = isBack ? -dirSign * 28 : isWeave ? -dirSign * 22 : isCross ? -dirSign * 18 : -dirSign * 12;
  const whipPelvisYaw = isBack ? dirSign * 48 : isWeave || isCross ? dirSign * 40 : isUp ? dirSign * 30 : dirSign * 24;
  const whipSpineYaw = isBack ? dirSign * 50 : isWeave ? dirSign * 46 : isCross ? dirSign * 36 : dirSign * 28;
  const slipRoll = isWeave ? dirSign * 20 : tech === "jab" ? -9 : isSuper ? -14 : isCross ? dirSign * 12 : dirSign * 10;
  const latWeave = isWeave ? dirSign * 2.2 : isPalm ? -dirSign * 1.4 : isBack ? dirSign * 1.3 : 0;
  const snapShoulderP = isUp ? 124 : isWeave || isElbow ? 80 : isBack ? 92 : isSuper ? 106 : 96;
  const snapShoulderR = isWeave ? 58 : isElbow ? 66 : isBack ? 54 : isPalm ? 16 : 8;
  const snapShoulderY = isWeave ? 38 : isElbow ? 48 : isBack ? 36 : isPalm ? 22 : 18;
  const snapElbow = isWeave ? 80 : isElbow ? 116 : isUp ? 74 : isBack ? 16 : 4;
  const snapWristPitch = isPalm ? 26 : isUp ? -12 : isElbow ? 10 : 4;
  const snapWristRoll = isWeave ? dirSign * 18 : isBack ? -dirSign * 20 : 0;
  const snapWristYaw = isCross || tech === "jab" ? 16 : isWeave ? 10 : isBack ? -22 : 0;
  const boost = isSuper ? 4.8 : isBack ? 3.8 : isWeave ? 3.2 : isCross ? 3.1 : 2.5;
  const hop = isSuper ? 0.25 : isUp ? 0.08 : isBack ? 0.1 : 0;
  const track = [
    { t: 0, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: 0, angles: base },
    {
      // 0.11: Weight-Drop Coil — slip head off-line, load hip/knee spring, tuck chin BEFORE hand moves!
      t: 0.11,
      verticalLift: isSuper ? 0.09 : 0,
      forwardSpeedBoost: isSuper ? 2.2 : 1,
      lateralSpeedBoost: latWeave,
      spinYawDeg: spin * 0.15,
      angles: makePose({
        ...base,
        neckPitch: isWeave ? 12 : 8,
        neckYaw: -(loadPelvisYaw + loadSpineYaw) * 0.82,
        spinePitch: isWeave ? 26 : isUp ? 22 : 13,
        spineYaw: loadSpineYaw,
        spineRoll: -slipRoll * 0.82,
        pelvisPitch: isWeave ? 15 : 10,
        pelvisRoll: -slipRoll * 0.42,
        pelvisYaw: loadPelvisYaw,
        [aP]: isUp ? -38 : isWeave ? -18 : isBack ? 24 : -16,
        [aR]: isWeave ? 40 : isBack ? 42 : 18,
        [aY]: -22,
        [aE]: isBack ? 86 : 116,
        [aWP]: isPalm ? 18 : 0,
        [gP]: isSuper ? 70 : 80,
        [gR]: 15,
        [gY]: -28,
        [gE]: 122,
        fingerCurl: curl,
        ...fingerDeltaReset,
        [fHP]: isSuper ? 30 : isWeave ? 48 : 34,
        [fHY]: 18,
        [fK]: isWeave ? 72 : 52,
        [fA]: 14,
        [rHP]: isSuper ? 68 : isWeave ? 18 : -8,
        [rHY]: 16,
        [rK]: isSuper ? 104 : isWeave ? 58 : 42,
        [rA]: isSuper ? -18 : 6
      })
    },
    {
      // 0.22: Hip Whip & Rear Foot Pivot — rear heel rises and pivots outward driving torso ahead of fist!
      t: 0.22,
      verticalLift: hop * 0.9,
      forwardSpeedBoost: boost * 0.95,
      lateralSpeedBoost: latWeave * 0.35,
      spinYawDeg: spin * 0.62,
      angles: makePose({
        ...base,
        neckPitch: isUp ? 1 : 8,
        neckYaw: -(whipPelvisYaw * 0.82 + whipSpineYaw * 0.68) * 0.72,
        spinePitch: isUp ? 5 : isWeave ? 17 : 15,
        spineYaw: whipSpineYaw * 0.76,
        spineRoll: slipRoll * 0.92,
        pelvisPitch: isUp ? 2 : 10,
        pelvisRoll: slipRoll * 0.34,
        pelvisYaw: whipPelvisYaw * 0.86,
        [aP]: snapShoulderP - (isWeave ? 12 : 14),
        [aR]: snapShoulderR * 0.74,
        [aY]: isWeave ? -6 : snapShoulderY * 0.55,
        [aE]: snapElbow + 24,
        [aWP]: snapWristPitch * 0.6,
        [aWR]: snapWristRoll * 0.6,
        [aWY]: snapWristYaw * 0.6,
        [gP]: isBack || isSuper ? 22 : 76,
        [gR]: isBack || isSuper ? 30 : 16,
        [gY]: -24,
        [gE]: isBack || isSuper ? 96 : 120,
        fingerCurl: curl,
        ...fingerDeltaReset,
        [fHP]: isSuper ? -12 : 48,
        [fHY]: isCross || isWeave ? 28 : 16,
        [fK]: isSuper ? 32 : 48,
        [fA]: isSuper ? -22 : 12,
        [rHP]: isSuper ? -28 : -26,
        [rHY]: isCross || isWeave ? 42 : 24,
        [rK]: isSuper ? 20 : 18,
        [rA]: isSuper ? -26 : -22
      })
    },
    {
      // 0.31: Peak Snap Impact — full kinetic whip, knuckles/palm pronated, chin tucked behind shoulder!
      t: 0.31,
      verticalLift: hop,
      forwardSpeedBoost: boost,
      lateralSpeedBoost: -latWeave * 0.22,
      spinYawDeg: spin * 0.92,
      angles: makePose({
        ...base,
        neckPitch: isUp ? -4 : 7,
        neckYaw: -(whipPelvisYaw + whipSpineYaw) * 0.82,
        spinePitch: isUp ? -8 : isSuper ? 26 : 18,
        spineYaw: whipSpineYaw,
        spineRoll: slipRoll * 1.15,
        pelvisPitch: isUp ? -3 : isSuper ? 16 : 11,
        pelvisRoll: slipRoll * 0.42,
        pelvisYaw: whipPelvisYaw,
        [aP]: snapShoulderP,
        [aR]: snapShoulderR,
        [aY]: snapShoulderY,
        [aE]: snapElbow,
        [aWP]: snapWristPitch,
        [aWR]: snapWristRoll,
        [aWY]: snapWristYaw,
        [gP]: isBack || isSuper ? -14 : 66,
        [gR]: isBack || isSuper ? 34 : 18,
        [gY]: -24,
        [gE]: isBack || isSuper ? 88 : 118,
        fingerCurl: curl,
        ...fingerDeltaReset,
        [fHP]: isSuper ? 26 : 52,
        [fHY]: isCross || isWeave ? 30 : 18,
        [fK]: isSuper ? 38 : 48,
        [fA]: 14,
        [rHP]: isSuper ? -36 : -30,
        [rHY]: isCross || isWeave ? 48 : 28,
        [rK]: isSuper ? 14 : 16,
        [rA]: -28
      })
    },
    {
      // 0.40: Heavy Follow-Through — slight committed shoulder drive through target line (no wall bounce!)
      t: 0.4,
      verticalLift: hop * 0.65,
      forwardSpeedBoost: boost * 0.28,
      lateralSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: isUp ? -2 : 6,
        neckYaw: -(whipPelvisYaw + whipSpineYaw) * 0.66,
        spinePitch: isUp ? -4 : 15,
        spineYaw: whipSpineYaw * (isWeave || isBack ? 1.08 : 0.88),
        spineRoll: slipRoll * 0.9,
        pelvisPitch: isUp ? -1 : 9,
        pelvisYaw: whipPelvisYaw * 0.92,
        [aP]: snapShoulderP - (isWeave || isBack ? 2 : 8),
        [aR]: snapShoulderR + (isWeave || isBack ? 8 : 2),
        [aY]: snapShoulderY + (isWeave || isBack ? 12 : -4),
        [aE]: isWeave ? 86 : isBack ? 28 : snapElbow + 24,
        [aWP]: snapWristPitch * 0.5,
        [aWY]: snapWristYaw * 0.5,
        [gP]: 70,
        [gR]: 18,
        [gY]: -24,
        [gE]: 116,
        fingerCurl: curl,
        ...fingerDeltaReset,
        [fHP]: 44,
        [fHY]: 22,
        [fK]: 46,
        [fA]: 10,
        [rHP]: -22,
        [rHY]: 30,
        [rK]: 22,
        [rA]: -18
      })
    },
    {
      // 0.58: Tight Elastic Recoil — fist whips straight back along high guard line as stance recovers
      t: 0.58,
      verticalLift: hop * 0.12,
      forwardSpeedBoost: 0.15,
      lateralSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: 4,
        neckYaw: -whipSpineYaw * 0.3,
        spinePitch: 10,
        spineYaw: whipSpineYaw * 0.28,
        spineRoll: slipRoll * 0.22,
        pelvisPitch: 6,
        pelvisYaw: whipPelvisYaw * 0.24,
        [aP]: 72,
        [aR]: 18,
        [aY]: -22,
        [aE]: 120,
        [gP]: 62,
        [gR]: 16,
        [gY]: -20,
        [gE]: 110,
        fingerCurl: curl,
        ...fingerDeltaReset,
        [fHP]: 28,
        [fHY]: 16,
        [fK]: 36,
        [rHP]: -12,
        [rHY]: 18,
        [rK]: 28
      })
    },
    { t: 1, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: spin, angles: base }
  ];
  const impactStyle = isUp ? "uppercut" : isWeave || isElbow || isBack ? isLeft ? "hook_left" : "hook_right" : "jab_head";
  return {
    track,
    duration: getPunchDurationByStyle(tech, element),
    meta: {
      activeLimb: isLeft ? "leftHand" : "rightHand",
      hitStart: isBack || isSuper ? 0.26 : isWeave || isElbow || isUp ? 0.24 : 0.23,
      hitEnd: isBack || isSuper ? 0.44 : 0.41,
      impactStyle,
      reachMul: isSuper ? 1.1 : isBack || isCross ? 1.04 : isPalm ? 1.02 : isWeave ? 0.96 : isUp ? 0.94 : isElbow ? 0.86 : 1,
      stepInSpeed: isSuper ? 5.6 : isBack ? 5.1 : isCross || isWeave ? 4.4 : 4
    }
  };
}
function createMartialKickMove(base, element, side, tech) {
  const isLeft = side === "left";
  const curl = element === "air" || element === "water" ? 10 : 92;
  const fingerDeltaReset = { leftFingerDelta: 0, rightFingerDelta: 0 };
  const kHP = isLeft ? "leftHipPitch" : "rightHipPitch";
  const kHR = isLeft ? "leftHipRoll" : "rightHipRoll";
  const kHY = isLeft ? "leftHipYaw" : "rightHipYaw";
  const kK = isLeft ? "leftKnee" : "rightKnee";
  const kA = isLeft ? "leftAnkle" : "rightAnkle";
  const sHP = isLeft ? "rightHipPitch" : "leftHipPitch";
  const sHY = isLeft ? "rightHipYaw" : "leftHipYaw";
  const sK = isLeft ? "rightKnee" : "leftKnee";
  const sA = isLeft ? "rightAnkle" : "leftAnkle";
  const kAP = isLeft ? "leftShoulderPitch" : "rightShoulderPitch";
  const kAR = isLeft ? "leftShoulderRoll" : "rightShoulderRoll";
  const kAY = isLeft ? "leftShoulderYaw" : "rightShoulderYaw";
  const kAE = isLeft ? "leftElbow" : "rightElbow";
  const gAP = isLeft ? "rightShoulderPitch" : "leftShoulderPitch";
  const gAR = isLeft ? "rightShoulderRoll" : "leftShoulderRoll";
  const gAY = isLeft ? "rightShoulderYaw" : "leftShoulderYaw";
  const gAE = isLeft ? "rightElbow" : "leftElbow";
  const isTornado = tech === "tornado";
  const isWheel = tech === "spin_wheel";
  const isQuestion = tech === "question";
  const isSide = tech === "side_thrust";
  const isAxe = tech === "axe";
  const isKnee = tech === "flying_knee";
  const isRound = tech === "roundhouse";
  const isCrescent = tech === "crescent";
  const spin = isTornado ? isLeft ? -360 : 360 : isWheel ? isLeft ? 360 : -360 : 0;
  const hopLift = isTornado ? 0.56 : isKnee ? 0.34 : isAxe ? 0.24 : isWheel ? 0.14 : 0;
  const boost = isTornado ? 3.8 : isKnee ? 4.1 : isWheel ? 3.4 : isSide ? 2.9 : 2.4;
  const latBoost = isQuestion ? isLeft ? 1.8 : -1.8 : isSide ? isLeft ? -1.2 : 1.2 : 0;
  const counterRoll = isSide ? isLeft ? -36 : 36 : isRound || isQuestion || isTornado ? isLeft ? -31 : 31 : isWheel ? isLeft ? -28 : 28 : isLeft ? -15 : 15;
  const pivotPelvisYaw = isRound || isSide || isQuestion || isTornado || isWheel ? isLeft ? -56 : 56 : isCrescent ? isLeft ? -40 : 40 : isLeft ? -14 : 14;
  const counterSpineYaw = isRound || isSide || isQuestion || isTornado || isWheel ? isLeft ? 32 : -32 : isLeft ? 12 : -12;
  const supportPivotYaw = isRound || isSide || isQuestion || isWheel ? 46 : isCrescent ? 32 : 18;
  const hipRollPeak = isSide ? 68 : isRound || isQuestion || isTornado ? 62 : isWheel ? 52 : isCrescent ? 36 : 6;
  const hipPitchPeak = isAxe ? 26 : tech === "teep" ? 98 : isSide ? 54 : isKnee ? 108 : isQuestion ? 90 : isWheel ? 88 : 78;
  const anklePeak = isRound || isCrescent || isTornado || isQuestion ? -30 : isSide || isWheel ? 28 : 22;
  const chamberHipPitch = isAxe ? 120 : isQuestion ? 74 : isKnee ? 88 : 100;
  const chamberHipRoll = isQuestion ? 12 : hipRollPeak * 0.72;
  const chamberKnee = isAxe ? 20 : isWheel ? 44 : 126;
  const track = [
    { t: 0, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: 0, angles: base },
    {
      // 0.12: Pivot support foot open + weight shift + snap knee straight up into chamber!
      t: 0.12,
      verticalLift: hopLift * 0.42,
      forwardSpeedBoost: 1.3,
      lateralSpeedBoost: latBoost,
      spinYawDeg: spin * 0.16,
      angles: makePose({
        ...base,
        neckPitch: 2,
        neckYaw: -(pivotPelvisYaw * 0.55 + counterSpineYaw * 0.5) * 0.78,
        spinePitch: isKnee ? 14 : 2,
        spineYaw: counterSpineYaw * 0.5,
        spineRoll: counterRoll * 0.38,
        pelvisYaw: pivotPelvisYaw * 0.55,
        [sHP]: isTornado ? 54 : 18,
        [sHY]: supportPivotYaw * 0.55,
        [sK]: isTornado ? 92 : 30,
        [sA]: -8,
        [kHP]: isQuestion ? 64 : 78,
        [kHR]: chamberHipRoll * 0.46,
        [kK]: 118,
        [kA]: -14,
        [gAP]: isKnee ? 98 : 78,
        [gAR]: 16,
        [gAY]: -24,
        [gAE]: isKnee ? 36 : 120,
        [kAP]: isKnee ? 98 : 42,
        [kAR]: 24,
        [kAY]: -18,
        [kAE]: isKnee ? 36 : 92,
        fingerCurl: curl,
        ...fingerDeltaReset
      })
    },
    {
      // 0.22: High Chamber Peak / Question Feint / Airborne Spin Crest
      t: 0.22,
      verticalLift: hopLift * 0.92,
      forwardSpeedBoost: boost * 0.76,
      lateralSpeedBoost: latBoost * 0.45,
      spinYawDeg: spin * 0.58,
      angles: makePose({
        ...base,
        neckPitch: -4,
        neckYaw: -(pivotPelvisYaw * 0.9 + counterSpineYaw * 0.85) * 0.92,
        spinePitch: isAxe ? -15 : isKnee ? 18 : -11,
        spineYaw: counterSpineYaw * 0.82,
        spineRoll: counterRoll * 0.86,
        pelvisPitch: isKnee ? 10 : -8,
        pelvisYaw: pivotPelvisYaw * 0.9,
        [sHP]: isTornado ? 28 : 14,
        [sHY]: supportPivotYaw * 0.85,
        [sK]: isTornado ? 64 : 24,
        [sA]: -14,
        [kHP]: chamberHipPitch,
        [kHR]: chamberHipRoll,
        [kHY]: isCrescent ? -22 : 10,
        [kK]: chamberKnee,
        [kA]: 12,
        [gAP]: isKnee ? 84 : 78,
        [gAR]: 18,
        [gAY]: -26,
        [gAE]: isKnee ? 76 : 120,
        [kAP]: isKnee ? 84 : 14,
        [kAR]: 32,
        [kAY]: -12,
        [kAE]: isKnee ? 76 : 82,
        fingerCurl: curl,
        ...fingerDeltaReset
      })
    },
    {
      // 0.33: Full Whip Snap Impact — planted foot pivoted wide on ball, knee locks cleanly, counter-arm slashes down!
      t: 0.33,
      verticalLift: hopLift,
      forwardSpeedBoost: boost,
      lateralSpeedBoost: -latBoost * 0.25,
      spinYawDeg: spin * 0.92,
      angles: makePose({
        ...base,
        neckPitch: isAxe ? 10 : isKnee ? 6 : -10,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.95,
        spinePitch: isAxe ? 24 : isKnee ? -8 : tech === "teep" ? -19 : -17,
        spineYaw: counterSpineYaw,
        spineRoll: counterRoll,
        pelvisPitch: isAxe ? 9 : isKnee ? -15 : tech === "teep" ? -16 : -12,
        pelvisYaw: pivotPelvisYaw,
        [sHP]: isTornado ? 14 : 12,
        [sHY]: supportPivotYaw,
        [sK]: isTornado ? 44 : 16,
        [sA]: -22,
        [kHP]: hipPitchPeak,
        [kHR]: hipRollPeak,
        [kHY]: isCrescent || isWheel ? 26 : isSide ? 16 : 6,
        [kK]: isKnee ? 120 : 2,
        [kA]: anklePeak,
        [gAP]: isKnee ? -20 : 76,
        [gAR]: isKnee ? 30 : 18,
        [gAY]: -22,
        [gAE]: isKnee ? 106 : 116,
        [kAP]: isKnee ? -20 : -22,
        [kAR]: 40,
        [kAY]: -10,
        [kAE]: isKnee ? 106 : 62,
        fingerCurl: curl,
        ...fingerDeltaReset
      })
    },
    {
      // 0.42: Heavy Follow-Through Arc — shin/hip carries slightly across target line before chambering back!
      t: 0.42,
      verticalLift: hopLift * 0.72,
      forwardSpeedBoost: boost * 0.24,
      lateralSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: isAxe ? 12 : -6,
        neckYaw: -(pivotPelvisYaw * 0.9 + counterSpineYaw * 0.85) * 0.84,
        spinePitch: isAxe ? 26 : -11,
        spineYaw: counterSpineYaw * (isRound || isWheel || isCrescent ? 1.12 : 0.82),
        spineRoll: counterRoll * 0.88,
        pelvisPitch: isAxe ? 10 : -8,
        pelvisYaw: pivotPelvisYaw * (isRound || isWheel || isCrescent ? 1.08 : 0.86),
        [sHP]: 14,
        [sHY]: supportPivotYaw * 0.92,
        [sK]: 22,
        [sA]: -14,
        [kHP]: hipPitchPeak - 8,
        [kHR]: hipRollPeak * 0.88,
        [kHY]: isRound || isCrescent || isWheel ? 30 : 10,
        [kK]: isKnee ? 112 : 24,
        [kA]: anklePeak * 0.6,
        [gAP]: 72,
        [gAR]: 18,
        [gAY]: -22,
        [gAE]: 114,
        [kAP]: -10,
        [kAR]: 34,
        [kAY]: -12,
        [kAE]: 74,
        fingerCurl: curl,
        ...fingerDeltaReset
      })
    },
    {
      // 0.60: Flowing Snap Re-Chamber — fold shin back fast while rotating smoothly to land balanced!
      t: 0.6,
      verticalLift: hopLift * 0.16,
      forwardSpeedBoost: 0.16,
      lateralSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: 2,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.28,
        spinePitch: 6,
        spineYaw: counterSpineYaw * 0.28,
        spineRoll: counterRoll * 0.24,
        pelvisYaw: pivotPelvisYaw * 0.26,
        [sHP]: 18,
        [sHY]: 12,
        [sK]: 32,
        [sA]: 0,
        [kHP]: 56,
        [kHR]: hipRollPeak * 0.3,
        [kK]: 108,
        [kA]: 4,
        [gAP]: 66,
        [gAR]: 16,
        [gAY]: -20,
        [gAE]: 110,
        [kAP]: 50,
        [kAR]: 20,
        [kAY]: -18,
        [kAE]: 102,
        fingerCurl: curl,
        ...fingerDeltaReset
      })
    },
    { t: 1, verticalLift: 0, forwardSpeedBoost: 0, lateralSpeedBoost: 0, spinYawDeg: spin, angles: base }
  ];
  const impactStyle = isAxe || isKnee ? "uppercut" : isRound || isTornado || isQuestion || isCrescent || isWheel ? isLeft ? "hook_left" : "hook_right" : "gut_kick";
  return {
    track,
    duration: getKickDurationByStyle(tech, element),
    meta: {
      activeLimb: isLeft ? "leftBoot" : "rightBoot",
      hitStart: isTornado || isWheel || isQuestion ? 0.27 : isAxe ? 0.27 : 0.25,
      hitEnd: isTornado || isWheel || isQuestion ? 0.46 : 0.43,
      impactStyle,
      reachMul: isTornado || isWheel ? 1.1 : isQuestion ? 1.08 : isSide || isRound ? 1.06 : isTeepOrCrescent(tech) ? 1.04 : isAxe ? 1.02 : 0.88,
      stepInSpeed: isTornado || isKnee ? 5.2 : isRound || isSide ? 4.4 : 4.1
    }
  };
}
function isTeepOrCrescent(tech) {
  return tech === "teep" || tech === "crescent";
}
function buildPunchRoutines(base, element) {
  const specs = element === "fire" ? [
    [
      { side: "left", tech: "jab" },
      { side: "right", tech: "cross" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "backfist_spin" }
    ],
    [
      { side: "right", tech: "cross" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "uppercut" },
      { side: "right", tech: "superman" }
    ],
    [
      { side: "left", tech: "palm_whip" },
      { side: "right", tech: "backfist_spin" },
      { side: "left", tech: "cross" },
      { side: "both", tech: "uppercut" }
    ],
    [
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "elbow_slash" },
      { side: "left", tech: "backfist_spin" },
      { side: "right", tech: "superman" }
    ]
  ] : element === "air" ? [
    [
      { side: "left", tech: "palm_whip" },
      { side: "right", tech: "backfist_spin" },
      { side: "left", tech: "weave_hook" },
      { side: "both", tech: "uppercut" }
    ],
    [
      { side: "right", tech: "palm_whip" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "superman" },
      { side: "left", tech: "backfist_spin" }
    ],
    [
      { side: "left", tech: "jab" },
      { side: "right", tech: "elbow_slash" },
      { side: "right", tech: "backfist_spin" },
      { side: "both", tech: "double_palm" }
    ],
    [
      { side: "left", tech: "backfist_spin" },
      { side: "right", tech: "palm_whip" },
      { side: "left", tech: "uppercut" },
      { side: "right", tech: "superman" }
    ]
  ] : element === "water" ? [
    [
      { side: "left", tech: "palm_whip" },
      { side: "right", tech: "weave_hook" },
      { side: "left", tech: "elbow_slash" },
      { side: "both", tech: "double_palm" }
    ],
    [
      { side: "right", tech: "palm_whip" },
      { side: "left", tech: "cross" },
      { side: "right", tech: "backfist_spin" },
      { side: "both", tech: "uppercut" }
    ],
    [
      { side: "left", tech: "jab" },
      { side: "right", tech: "palm_whip" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "backfist_spin" }
    ],
    [
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "uppercut" },
      { side: "left", tech: "palm_whip" },
      { side: "both", tech: "double_palm" }
    ]
  ] : [
    // Earth: Grounded Hung Gar & Heavy Boxing power flow
    [
      { side: "left", tech: "jab" },
      { side: "right", tech: "cross" },
      { side: "left", tech: "weave_hook" },
      { side: "both", tech: "uppercut" }
    ],
    [
      { side: "right", tech: "cross" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "uppercut" },
      { side: "both", tech: "double_palm" }
    ],
    [
      { side: "left", tech: "palm_whip" },
      { side: "right", tech: "elbow_slash" },
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "superman" }
    ],
    [
      { side: "left", tech: "weave_hook" },
      { side: "right", tech: "backfist_spin" },
      { side: "left", tech: "uppercut" },
      { side: "right", tech: "cross" }
    ]
  ];
  return specs.map((row) => row.map((s) => createMartialPunchMove(base, element, s.side, s.tech)));
}
function buildKickRoutines(base, element) {
  const specs = element === "fire" ? [
    [
      { side: "right", tech: "teep" },
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "question" },
      { side: "left", tech: "tornado" }
    ],
    [
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "spin_wheel" },
      { side: "left", tech: "flying_knee" },
      { side: "right", tech: "tornado" }
    ],
    [
      { side: "right", tech: "question" },
      { side: "left", tech: "side_thrust" },
      { side: "right", tech: "axe" },
      { side: "left", tech: "spin_wheel" }
    ],
    [
      { side: "left", tech: "crescent" },
      { side: "right", tech: "roundhouse" },
      { side: "left", tech: "axe" },
      { side: "right", tech: "tornado" }
    ]
  ] : element === "air" ? [
    [
      { side: "right", tech: "crescent" },
      { side: "left", tech: "question" },
      { side: "right", tech: "spin_wheel" },
      { side: "left", tech: "tornado" }
    ],
    [
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "tornado" },
      { side: "left", tech: "crescent" },
      { side: "right", tech: "spin_wheel" }
    ],
    [
      { side: "right", tech: "teep" },
      { side: "left", tech: "flying_knee" },
      { side: "right", tech: "question" },
      { side: "left", tech: "tornado" }
    ],
    [
      { side: "left", tech: "question" },
      { side: "right", tech: "crescent" },
      { side: "left", tech: "side_thrust" },
      { side: "right", tech: "tornado" }
    ]
  ] : element === "water" ? [
    [
      { side: "right", tech: "teep" },
      { side: "left", tech: "crescent" },
      { side: "right", tech: "question" },
      { side: "left", tech: "spin_wheel" }
    ],
    [
      { side: "left", tech: "crescent" },
      { side: "right", tech: "roundhouse" },
      { side: "left", tech: "side_thrust" },
      { side: "right", tech: "tornado" }
    ],
    [
      { side: "right", tech: "question" },
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "crescent" },
      { side: "left", tech: "axe" }
    ],
    [
      { side: "left", tech: "teep" },
      { side: "right", tech: "side_thrust" },
      { side: "left", tech: "flying_knee" },
      { side: "right", tech: "spin_wheel" }
    ]
  ] : [
    [
      { side: "right", tech: "teep" },
      { side: "left", tech: "side_thrust" },
      { side: "right", tech: "roundhouse" },
      { side: "left", tech: "axe" }
    ],
    [
      { side: "left", tech: "side_thrust" },
      { side: "right", tech: "flying_knee" },
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "spin_wheel" }
    ],
    [
      { side: "right", tech: "crescent" },
      { side: "left", tech: "question" },
      { side: "right", tech: "side_thrust" },
      { side: "left", tech: "axe" }
    ],
    [
      { side: "left", tech: "roundhouse" },
      { side: "right", tech: "axe" },
      { side: "left", tech: "flying_knee" },
      { side: "right", tech: "tornado" }
    ]
  ];
  return specs.map((row) => row.map((s) => createMartialKickMove(base, element, s.side, s.tech)));
}
const PUNCH_ROUTINE_LIBRARY = {
  earth: buildPunchRoutines(NEUTRAL_POSE, "earth"),
  fire: buildPunchRoutines(FIRE_NEUTRAL_POSE, "fire"),
  air: buildPunchRoutines(AIR_NEUTRAL_POSE, "air"),
  water: buildPunchRoutines(WATER_NEUTRAL_POSE, "water")
};
const KICK_ROUTINE_LIBRARY = {
  earth: buildKickRoutines(NEUTRAL_POSE, "earth"),
  fire: buildKickRoutines(FIRE_NEUTRAL_POSE, "fire"),
  air: buildKickRoutines(AIR_NEUTRAL_POSE, "air"),
  water: buildKickRoutines(WATER_NEUTRAL_POSE, "water")
};
function resolveMeleeEntry(element, kind, step, styleVariant = 0) {
  const lib = kind === "punch" ? PUNCH_ROUTINE_LIBRARY[element] : KICK_ROUTINE_LIBRARY[element];
  const v = (styleVariant % lib.length + lib.length) % lib.length;
  const row = lib[v];
  const s = Math.max(0, Math.min(row.length - 1, step));
  return row[s];
}
function getMeleeStepDuration(element, kind, step, styleVariant = 0) {
  return resolveMeleeEntry(element, kind, step, styleVariant).duration;
}
function getMeleeStrikeMeta(element, kind, step, styleVariant = 0) {
  return resolveMeleeEntry(element, kind, step, styleVariant).meta;
}
const _meleeBuf = { ...NEUTRAL_POSE };
function applyMeleeComboPose(element, kind, step, progress, keepLowerBodyStance, out, fallDiveBlend = 0, styleVariant = 0) {
  const t = clamp01(progress);
  const track = resolveMeleeEntry(element, kind, step, styleVariant).track;
  const { verticalLift, forwardSpeedBoost, lateralSpeedBoost, spinYawDeg } = evaluateActionTrack(track, t, _meleeBuf);
  const blend = smoothstep(0, 0.09, t) * (1 - smoothstep(0.84, 1, t));
  const diveMask = smoothstep(0.12, 0.45, fallDiveBlend);
  const upperOnly = (keepLowerBodyStance || diveMask > 0.2) && kind === "punch";
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    if (upperOnly && (key.startsWith("leftHip") || key.startsWith("rightHip") || key.startsWith("leftKnee") || key.startsWith("rightKnee") || key.startsWith("leftAnkle") || key.startsWith("rightAnkle") || key === "pelvisRoll")) {
      continue;
    }
    let localBlend = upperOnly && (key === "pelvisYaw" || key === "pelvisPitch") ? blend * (key === "pelvisYaw" ? 0.55 : 0.4) : blend;
    if (diveMask > 0.01 && isBodyCoreKey(key)) {
      localBlend *= 1 - diveMask;
    }
    let targetVal = _meleeBuf[key];
    if (diveMask > 0.01 && isArmJointKey(key) && (key === "leftShoulderPitch" || key === "rightShoulderPitch") && targetVal > 55) {
      targetVal += diveMask * 16;
    }
    out[key] = lerp(out[key], targetVal, localBlend);
  }
  return {
    verticalLift: upperOnly ? 0 : verticalLift * blend * (1 - diveMask),
    forwardSpeedBoost: keepLowerBodyStance || diveMask > 0.2 ? 0 : forwardSpeedBoost * blend,
    lateralSpeedBoost: keepLowerBodyStance || diveMask > 0.2 ? 0 : lateralSpeedBoost * blend,
    spinYawDeg: spinYawDeg * (1 - diveMask)
  };
}
function applyTrapEarthOpenPose(openProgress, out) {
  const t = clamp01(openProgress);
  const enter = smoothstep(0, 0.18, t);
  const plunge = smoothstep(0.04, 0.36, t) * (1 - smoothstep(0.42, 0.64, t));
  const tearApart = smoothstep(0.36, 0.72, t);
  const clampShut = smoothstep(0.68, 0.96, t);
  out.neckPitch = lerp(out.neckPitch, 14 * plunge - 8 * tearApart, enter);
  out.spinePitch = lerp(out.spinePitch, 34 * plunge + 16 * tearApart, enter);
  out.pelvisPitch = lerp(out.pelvisPitch, 18 * enter, enter);
  out.leftHipPitch = lerp(out.leftHipPitch, 54, enter);
  out.leftKnee = lerp(out.leftKnee, 84, enter);
  out.leftHipRoll = lerp(out.leftHipRoll, 22, enter);
  out.rightHipPitch = lerp(out.rightHipPitch, -14, enter);
  out.rightKnee = lerp(out.rightKnee, 68, enter);
  out.rightHipRoll = lerp(out.rightHipRoll, 22, enter);
  const shoulderP = 28 * plunge + 84 * tearApart + 8 * clampShut;
  const shoulderR = 8 * plunge + 56 * tearApart - 44 * clampShut;
  const shoulderY = -28 * plunge + 14 * tearApart - 26 * clampShut;
  const elbowAng = 42 * plunge + 28 * tearApart + 18 * clampShut;
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, shoulderP, enter);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, shoulderP, enter);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, Math.max(6, shoulderR), enter);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, Math.max(6, shoulderR), enter);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, shoulderY, enter);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, shoulderY, enter);
  out.leftElbow = lerp(out.leftElbow, elbowAng, enter);
  out.rightElbow = lerp(out.rightElbow, elbowAng, enter);
  out.fingerCurl = lerp(out.fingerCurl, 85 * (1 - tearApart * 0.4) + 88 * clampShut, enter);
}
function applyTrapCastPose(element, progress, time, isEarthOpening, out) {
  const t = clamp01(progress);
  if (element === "earth" && isEarthOpening) {
    applyTrapEarthOpenPose(t, out);
    return;
  }
  const bell = smoothstep(0, 0.14, t) * (1 - smoothstep(0.88, 1, t));
  if (bell <= 0.01) return;
  if (element === "earth") {
    const thrust = smoothstep(0.1, 0.55, t);
    out.spinePitch = lerp(out.spinePitch, 18, bell);
    out.pelvisPitch = lerp(out.pelvisPitch, 12, bell);
    out.leftHipPitch = lerp(out.leftHipPitch, 44, bell);
    out.leftKnee = lerp(out.leftKnee, 66, bell);
    out.rightHipPitch = lerp(out.rightHipPitch, -16, bell);
    out.rightKnee = lerp(out.rightKnee, 48, bell);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 38 + 54 * thrust, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 38 + 54 * thrust, bell);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 26 - 14 * thrust, bell);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 26 - 14 * thrust, bell);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -18, bell);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -18, bell);
    out.leftElbow = lerp(out.leftElbow, 76 - 52 * thrust, bell);
    out.rightElbow = lerp(out.rightElbow, 76 - 52 * thrust, bell);
    out.fingerCurl = lerp(out.fingerCurl, 72, bell);
    return;
  }
  if (element === "water") {
    const sway = Math.sin(time * 4.2);
    const liftLift = smoothstep(0.05, 0.75, t);
    out.spinePitch = lerp(out.spinePitch, 10, bell);
    out.spineYaw = lerp(out.spineYaw, sway * 7, bell);
    out.leftHipPitch = lerp(out.leftHipPitch, 28, bell);
    out.leftKnee = lerp(out.leftKnee, 44, bell);
    out.rightHipPitch = lerp(out.rightHipPitch, -10, bell);
    out.rightKnee = lerp(out.rightKnee, 36, bell);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 62 + liftLift * 24 + sway * 5, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 68 + liftLift * 24 - sway * 5, bell);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 18, bell);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 18, bell);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -14, bell);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -14, bell);
    out.leftElbow = lerp(out.leftElbow, 58 - liftLift * 14, bell);
    out.rightElbow = lerp(out.rightElbow, 52 - liftLift * 14, bell);
    out.fingerCurl = lerp(out.fingerCurl, 42, bell);
    return;
  }
  if (element === "fire") {
    const charge = 1 - smoothstep(0.62, 0.76, t);
    const fire = smoothstep(0.64, 0.82, t);
    const arcPhase = t * Math.PI * 2;
    out.spinePitch = lerp(out.spinePitch, 8 * charge + 22 * fire, bell);
    out.spineYaw = lerp(out.spineYaw, Math.sin(arcPhase) * 28 * charge - 26 * fire, bell);
    out.pelvisYaw = lerp(out.pelvisYaw, 18 * fire, bell);
    out.leftHipPitch = lerp(out.leftHipPitch, 36, bell);
    out.leftKnee = lerp(out.leftKnee, 52, bell);
    out.rightHipPitch = lerp(out.rightHipPitch, -18, bell);
    out.rightKnee = lerp(out.rightKnee, 36, bell);
    out.leftShoulderPitch = lerp(
      out.leftShoulderPitch,
      (56 + Math.sin(arcPhase) * 34) * charge + 18 * fire,
      bell
    );
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, (28 + Math.cos(arcPhase) * 18) * charge + 18 * fire, bell);
    out.leftElbow = lerp(out.leftElbow, 48 * charge + 96 * fire, bell);
    out.rightShoulderPitch = lerp(
      out.rightShoulderPitch,
      (56 - Math.sin(arcPhase) * 34) * charge + 96 * fire,
      bell
    );
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, (28 - Math.cos(arcPhase) * 18) * charge + 6 * fire, bell);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -10 * charge - 22 * fire, bell);
    out.rightElbow = lerp(out.rightElbow, 46 * charge + 4 * fire, bell);
    out.fingerCurl = lerp(out.fingerCurl, 14, bell);
    return;
  }
  const swirl = Math.sin(time * 6.5);
  out.spinePitch = lerp(out.spinePitch, 10, bell);
  out.spineYaw = lerp(out.spineYaw, swirl * 10, bell);
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, 80 + swirl * 8, bell);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 80 - swirl * 8, bell);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 22, bell);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 22, bell);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -24, bell);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, -24, bell);
  out.leftElbow = lerp(out.leftElbow, 60, bell);
  out.rightElbow = lerp(out.rightElbow, 60, bell);
  out.fingerCurl = lerp(out.fingerCurl, 22, bell);
}
function applyTrappedVictimPose(trapElement, victimElement, trapTime, entryBlend, breakFreePulse, breakTapCount, out) {
  const pulse = clamp01(breakFreePulse);
  const entry = smoothstep(0, 1, entryBlend);
  let liftY = 0;
  let spinTiltPitch = 0;
  if (trapElement === "earth") {
    const struggle = Math.sin(trapTime * 7.5);
    const sinkOffset = -0.14 * entry;
    liftY = sinkOffset;
    out.neckPitch = lerp(out.neckPitch, 14 + struggle * 5, entry);
    out.spinePitch = lerp(out.spinePitch, 16 + struggle * 4, entry);
    out.spineYaw = lerp(out.spineYaw, struggle * 6, entry);
    out.pelvisPitch = lerp(out.pelvisPitch, 10, entry);
    out.leftHipPitch = lerp(out.leftHipPitch, 38, entry);
    out.leftKnee = lerp(out.leftKnee, 66, entry);
    out.rightHipPitch = lerp(out.rightHipPitch, 26, entry);
    out.rightKnee = lerp(out.rightKnee, 62, entry);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 32, entry);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 28, entry);
    out.leftElbow = lerp(out.leftElbow, 88, entry);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 32, entry);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 28, entry);
    out.rightElbow = lerp(out.rightElbow, 88, entry);
    out.fingerCurl = lerp(out.fingerCurl, 78, entry);
    if (pulse > 0.01) {
      const punchT = clamp01(1 - pulse);
      applyMeleeComboPose(victimElement, "punch", breakTapCount % 3, punchT, true, out);
    }
  } else if (trapElement === "water") {
    const spasm = Math.sin(trapTime * 12);
    const floatBob = Math.sin(trapTime * 2.8) * 0.08 * entry;
    liftY = 1.16 * entry + floatBob;
    spinTiltPitch = (-11 + Math.sin(trapTime * 2.1) * 4) * entry;
    out.neckPitch = lerp(out.neckPitch, -22 + spasm * 5, entry);
    out.neckYaw = lerp(out.neckYaw, Math.sin(trapTime * 3.2) * 20, entry);
    out.spinePitch = lerp(out.spinePitch, -16 + spasm * 3, entry);
    out.spineYaw = lerp(out.spineYaw, Math.cos(trapTime * 3) * 14, entry);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 24 + spasm * 6, entry);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 48, entry);
    out.leftElbow = lerp(out.leftElbow, 48 + spasm * 8, entry);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 22 - spasm * 6, entry);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 50, entry);
    out.rightElbow = lerp(out.rightElbow, 52 - spasm * 8, entry);
    out.leftHipPitch = lerp(out.leftHipPitch, 20, entry);
    out.leftKnee = lerp(out.leftKnee, 40 + spasm * 6, entry);
    out.rightHipPitch = lerp(out.rightHipPitch, 8, entry);
    out.rightKnee = lerp(out.rightKnee, 26 - spasm * 6, entry);
    out.fingerCurl = lerp(out.fingerCurl, 34, entry);
    if (pulse > 0.01) {
      applyAttackOverlay(victimElement, "leg1", clamp01(1 - pulse), true, out);
    }
  } else if (trapElement === "fire") {
    const shockA = Math.sin(trapTime * 34);
    const shockB = Math.cos(trapTime * 29);
    liftY = (0.06 + Math.abs(shockA) * 0.05) * entry;
    out.neckPitch = lerp(out.neckPitch, -28 + shockA * 10, entry);
    out.neckYaw = lerp(out.neckYaw, shockB * 16, entry);
    out.spinePitch = lerp(out.spinePitch, -18 + shockA * 8, entry);
    out.spineYaw = lerp(out.spineYaw, shockB * 14, entry);
    out.spineRoll = lerp(out.spineRoll, shockA * 9, entry);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 42 + shockA * 16, entry);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 50 + shockB * 10, entry);
    out.leftElbow = lerp(out.leftElbow, 44 + Math.abs(shockA) * 24, entry);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 42 - shockA * 16, entry);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 50 - shockB * 10, entry);
    out.rightElbow = lerp(out.rightElbow, 44 + Math.abs(shockB) * 24, entry);
    out.leftHipPitch = lerp(out.leftHipPitch, 22, entry);
    out.leftKnee = lerp(out.leftKnee, 52 + shockA * 8, entry);
    out.rightHipPitch = lerp(out.rightHipPitch, -10, entry);
    out.rightKnee = lerp(out.rightKnee, 46 - shockA * 8, entry);
    out.fingerCurl = lerp(out.fingerCurl, 24, entry);
    if (pulse > 0.01) {
      applyAttackOverlay(victimElement, "hand1", clamp01(1 - pulse), true, out);
    }
  } else {
    const gasp = Math.sin(trapTime * 5.2);
    liftY = (0.24 + Math.sin(trapTime * 2.4) * 0.05) * entry;
    out.neckPitch = lerp(out.neckPitch, -14 + gasp * 7, entry);
    out.neckYaw = lerp(out.neckYaw, Math.sin(trapTime * 2.8) * 12, entry);
    out.spinePitch = lerp(out.spinePitch, 14 + gasp * 4, entry);
    out.spineYaw = lerp(out.spineYaw, Math.cos(trapTime * 2.5) * 9, entry);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 94 + gasp * 7, entry);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 18, entry);
    out.leftShoulderYaw = lerp(out.leftShoulderYaw, -28, entry);
    out.leftElbow = lerp(out.leftElbow, 112, entry);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 94 - gasp * 7, entry);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 18, entry);
    out.rightShoulderYaw = lerp(out.rightShoulderYaw, -28, entry);
    out.rightElbow = lerp(out.rightElbow, 112, entry);
    out.leftHipPitch = lerp(out.leftHipPitch, 26, entry);
    out.leftKnee = lerp(out.leftKnee, 50, entry);
    out.rightHipPitch = lerp(out.rightHipPitch, 16, entry);
    out.rightKnee = lerp(out.rightKnee, 44, entry);
    out.fingerCurl = lerp(out.fingerCurl, 42, entry);
    if (pulse > 0.01) {
      applyAttackOverlay(victimElement, "hand1", clamp01(1 - pulse), true, out);
    }
  }
  return { liftY, spinTiltPitch };
}
export {
  ATTACK_DURATION,
  NEUTRAL_POSE,
  applyAttackOverlay,
  applyChargePose,
  applyCombatReactionPose,
  applyDodgePose,
  applyDoubleJumpFlipPose,
  applyEarthRiseTriggerPose,
  applyMeleeComboPose,
  applySpecialPose,
  applySuperheroLandingPose,
  applyTrapCastPose,
  applyTrapEarthOpenPose,
  applyTrappedVictimPose,
  applyVelocityLandingPose,
  computeGaitMetrics,
  computeLocomotionPose,
  getAttackDuration,
  getMeleeStepDuration,
  getMeleeStrikeMeta
};
