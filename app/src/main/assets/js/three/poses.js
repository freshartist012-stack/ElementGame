const NEUTRAL_POSE = {
  neckPitch: 4,
  neckYaw: -14,
  spinePitch: 9,
  spineYaw: 15,
  spineRoll: -2,
  // Lead left arm in poised Hung Gar tiger-palm guard
  leftShoulderPitch: 44,
  leftShoulderRoll: 16,
  leftShoulderYaw: -18,
  leftElbow: 64,
  // Rear right arm chambered near ribs ready to strike or pull stone
  rightShoulderPitch: 16,
  rightShoulderRoll: 18,
  rightShoulderYaw: -10,
  rightElbow: 98,
  fingerCurl: 24,
  // Rooted wide earthbending fighting stance (bent knees, anchored heels)
  leftHipPitch: 22,
  leftHipRoll: 9,
  leftHipYaw: 14,
  leftKnee: 34,
  leftAnkle: 10,
  rightHipPitch: -12,
  rightHipRoll: 9,
  rightHipYaw: 22,
  rightKnee: 26,
  rightAnkle: -6,
  pelvisPitch: 6,
  pelvisRoll: 0,
  pelvisYaw: -16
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
  // 0.000: Left Heel Strike (relaxed pendular arm extension, natural hip/thorax counter-twist)
  {
    lift: 0,
    angles: makePose({
      neckPitch: 2,
      neckYaw: -3,
      spinePitch: 5,
      spineYaw: 8,
      spineRoll: -2.2,
      pelvisPitch: 3,
      pelvisYaw: -7,
      pelvisRoll: -3,
      leftShoulderPitch: -22,
      leftShoulderRoll: 8,
      leftShoulderYaw: -5,
      leftElbow: 18,
      rightShoulderPitch: 26,
      rightShoulderRoll: 9,
      rightShoulderYaw: -12,
      rightElbow: 46,
      fingerCurl: 18,
      leftHipPitch: 27,
      leftHipRoll: 4,
      leftHipYaw: 5,
      leftKnee: 10,
      leftAnkle: 11,
      rightHipPitch: -17,
      rightHipRoll: 4,
      rightHipYaw: 5,
      rightKnee: 24,
      rightAnkle: -17
    })
  },
  // 0.125: Left Loading Response (soft knee cushion + relaxed elbow carry)
  {
    lift: 0,
    angles: makePose({
      neckPitch: 2,
      neckYaw: -1,
      spinePitch: 6,
      spineYaw: 3.5,
      spineRoll: -1.4,
      pelvisPitch: 4,
      pelvisYaw: -3,
      pelvisRoll: -4.2,
      leftShoulderPitch: -11,
      leftShoulderRoll: 8,
      leftShoulderYaw: -7,
      leftElbow: 24,
      rightShoulderPitch: 17,
      rightShoulderRoll: 9,
      rightShoulderYaw: -10,
      rightElbow: 38,
      fingerCurl: 18,
      leftHipPitch: 17,
      leftHipRoll: 4,
      leftHipYaw: 5,
      leftKnee: 23,
      leftAnkle: 2,
      rightHipPitch: -4,
      rightHipRoll: 4,
      rightHipYaw: 5,
      rightKnee: 52,
      rightAnkle: -11
    })
  },
  // 0.250: Left Mid-Stance / Right Knee Swing Through
  {
    lift: 0,
    angles: makePose({
      neckPitch: 2,
      neckYaw: 1,
      spinePitch: 5,
      spineYaw: -3,
      spineRoll: 1.2,
      pelvisPitch: 3,
      pelvisYaw: 2,
      pelvisRoll: -1.2,
      leftShoulderPitch: 8,
      leftShoulderRoll: 8,
      leftShoulderYaw: -9,
      leftElbow: 32,
      rightShoulderPitch: -5,
      rightShoulderRoll: 8,
      rightShoulderYaw: -7,
      rightElbow: 26,
      fingerCurl: 18,
      leftHipPitch: 2,
      leftHipRoll: 4,
      leftHipYaw: 5,
      leftKnee: 13,
      leftAnkle: 8,
      rightHipPitch: 21,
      rightHipRoll: 4,
      rightHipYaw: 5,
      rightKnee: 58,
      rightAnkle: 1
    })
  },
  // 0.375: Left Terminal Push-Off / Right Terminal Swing Reach
  {
    lift: 0,
    angles: makePose({
      neckPitch: 2,
      neckYaw: 3,
      spinePitch: 6,
      spineYaw: -8,
      spineRoll: 2.2,
      pelvisPitch: 3,
      pelvisYaw: 7,
      pelvisRoll: 2.4,
      leftShoulderPitch: 25,
      leftShoulderRoll: 9,
      leftShoulderYaw: -12,
      leftElbow: 44,
      rightShoulderPitch: -20,
      rightShoulderRoll: 8,
      rightShoulderYaw: -5,
      rightElbow: 18,
      fingerCurl: 18,
      leftHipPitch: -16,
      leftHipRoll: 4,
      leftHipYaw: 5,
      leftKnee: 17,
      leftAnkle: -20,
      rightHipPitch: 29,
      rightHipRoll: 4,
      rightHipYaw: 5,
      rightKnee: 18,
      rightAnkle: 10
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
      neckPitch: -10,
      neckYaw: -4,
      spinePitch: 16,
      spineYaw: 11,
      spineRoll: -2.4,
      pelvisPitch: 8,
      pelvisYaw: -8,
      pelvisRoll: -3,
      leftShoulderPitch: -39,
      leftShoulderRoll: 10,
      leftShoulderYaw: -6,
      leftElbow: 68,
      rightShoulderPitch: 52,
      rightShoulderRoll: 9,
      rightShoulderYaw: -17,
      rightElbow: 96,
      fingerCurl: 44,
      leftHipPitch: 39,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 16,
      leftAnkle: 7,
      rightHipPitch: -14,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 94,
      rightAnkle: -14
    })
  },
  // 0.125: Left Mid-Stance Cushion + Right Knee Drive Passing Through
  {
    lift: 0,
    angles: makePose({
      neckPitch: -9,
      neckYaw: -2,
      spinePitch: 15,
      spineYaw: 4,
      spineRoll: -1.4,
      pelvisPitch: 7,
      pelvisYaw: -3,
      pelvisRoll: -4,
      leftShoulderPitch: -12,
      leftShoulderRoll: 9,
      leftShoulderYaw: -9,
      leftElbow: 82,
      rightShoulderPitch: 22,
      rightShoulderRoll: 9,
      rightShoulderYaw: -14,
      rightElbow: 92,
      fingerCurl: 44,
      leftHipPitch: 9,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 31,
      leftAnkle: 10,
      rightHipPitch: 36,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 96,
      rightAnkle: 2
    })
  },
  // 0.250: Left Explosive Push-Off + Right Stride Reach
  {
    lift: 0.011,
    angles: makePose({
      neckPitch: -9,
      neckYaw: 2,
      spinePitch: 15,
      spineYaw: -6,
      spineRoll: 1.2,
      pelvisPitch: 8,
      pelvisYaw: 4,
      pelvisRoll: 1.8,
      leftShoulderPitch: 28,
      leftShoulderRoll: 9,
      leftShoulderYaw: -14,
      leftElbow: 94,
      rightShoulderPitch: -19,
      rightShoulderRoll: 10,
      rightShoulderYaw: -7,
      rightElbow: 76,
      fingerCurl: 44,
      leftHipPitch: -25,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 17,
      leftAnkle: -23,
      rightHipPitch: 52,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 52,
      rightAnkle: 6
    })
  },
  // 0.375: Compact Flight Glide + Left Arm Cheek-High / Right Arm Back Behind Hip
  {
    lift: 0.02,
    angles: makePose({
      neckPitch: -10,
      neckYaw: 4,
      spinePitch: 16,
      spineYaw: -11,
      spineRoll: 2.4,
      pelvisPitch: 8,
      pelvisYaw: 8,
      pelvisRoll: 3,
      leftShoulderPitch: 54,
      leftShoulderRoll: 9,
      leftShoulderYaw: -17,
      leftElbow: 98,
      rightShoulderPitch: -41,
      rightShoulderRoll: 10,
      rightShoulderYaw: -5,
      rightElbow: 66,
      fingerCurl: 44,
      leftHipPitch: -17,
      leftHipRoll: 3,
      leftHipYaw: 4,
      leftKnee: 84,
      leftAnkle: -14,
      rightHipPitch: 47,
      rightHipRoll: 3,
      rightHipYaw: 4,
      rightKnee: 24,
      rightAnkle: 7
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
    out[key] = catmullRom(k0.angles[key], k1.angles[key], k2.angles[key], k3.angles[key], localT);
  }
  const lift = catmullRom(
    k0.verticalLift ?? 0,
    k1.verticalLift ?? 0,
    k2.verticalLift ?? 0,
    k3.verticalLift ?? 0,
    localT
  );
  const boost = catmullRom(
    k0.forwardSpeedBoost ?? 0,
    k1.forwardSpeedBoost ?? 0,
    k2.forwardSpeedBoost ?? 0,
    k3.forwardSpeedBoost ?? 0,
    localT
  );
  const spin = catmullRom(
    k0.spinYawDeg ?? 0,
    k1.spinYawDeg ?? 0,
    k2.spinYawDeg ?? 0,
    k3.spinYawDeg ?? 0,
    localT
  );
  return {
    verticalLift: Math.max(0, lift),
    forwardSpeedBoost: Math.max(0, boost),
    spinYawDeg: Math.max(-360, Math.min(360, spin))
  };
}
function computeGaitMetrics(magnitude, crouching) {
  const m = clamp01(magnitude);
  if (m <= 0.025) {
    return { speedMs: 0, stepsPerSec: 0, runBlend: 0, sprintBlend: 0 };
  }
  const crouchScale = crouching ? 0.55 : 1;
  const runBlend = smoothstep(0.36, 0.78, m);
  const sprintBlend = smoothstep(0.72, 1, m);
  let stepLength;
  let stepsPerSec;
  if (m < 0.42) {
    const t = m / 0.42;
    stepLength = lerp(0.32, 0.59, t);
    stepsPerSec = lerp(1.55, 2.52, t);
  } else if (m < 0.78) {
    const t = (m - 0.42) / 0.36;
    stepLength = lerp(0.59, 0.86, t);
    stepsPerSec = lerp(2.52, 3.65, t);
  } else {
    const t = (m - 0.78) / 0.22;
    stepLength = lerp(0.86, 1.04, t);
    stepsPerSec = lerp(3.65, 4.42, t);
  }
  return {
    speedMs: stepLength * stepsPerSec * crouchScale,
    stepsPerSec: stepsPerSec * (crouching ? 0.85 : 1),
    runBlend: crouching ? runBlend * 0.35 : runBlend,
    sprintBlend: crouching ? 0 : sprintBlend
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
  spineYaw: 20,
  spineRoll: -1,
  // Lead left guard high near cheek/jaw
  leftShoulderPitch: 56,
  leftShoulderRoll: 15,
  leftShoulderYaw: -22,
  leftElbow: 84,
  // Rear right fist chambered tight near ribs
  rightShoulderPitch: 24,
  rightShoulderRoll: 16,
  rightShoulderYaw: -12,
  rightElbow: 108,
  fingerCurl: 72,
  // Lighter, spring-loaded Northern Shaolin stance
  leftHipPitch: 18,
  leftHipRoll: 6,
  leftHipYaw: 12,
  leftKnee: 24,
  leftAnkle: 6,
  rightHipPitch: -10,
  rightHipRoll: 6,
  rightHipYaw: 18,
  rightKnee: 20,
  rightAnkle: -4,
  pelvisPitch: 4,
  pelvisRoll: 0,
  pelvisYaw: -22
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
  neckYaw: -12,
  spinePitch: 3,
  spineYaw: 14,
  spineRoll: -2,
  // Lead left arm floating in a graceful Tai Chi Ward-Off (Peng) arc
  leftShoulderPitch: 56,
  leftShoulderRoll: 22,
  leftShoulderYaw: -18,
  leftElbow: 54,
  // Rear right palm poised in lower Cloud-Hands circle near waist
  rightShoulderPitch: 22,
  rightShoulderRoll: 26,
  rightShoulderYaw: -20,
  rightElbow: 68,
  fingerCurl: 8,
  // Open, fluid Tai Chi palms
  // Nimble, light-footed Baguazhang stance
  leftHipPitch: 16,
  leftHipRoll: 6,
  leftHipYaw: 10,
  leftKnee: 24,
  leftAnkle: 6,
  rightHipPitch: -8,
  rightHipRoll: 6,
  rightHipYaw: 16,
  rightKnee: 18,
  rightAnkle: -4,
  pelvisPitch: 2,
  pelvisRoll: 0,
  pelvisYaw: -14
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
  neckYaw: -14,
  spinePitch: 5,
  spineYaw: 16,
  spineRoll: -2,
  leftShoulderPitch: 52,
  leftShoulderRoll: 18,
  leftShoulderYaw: -20,
  leftElbow: 58,
  rightShoulderPitch: 24,
  rightShoulderRoll: 22,
  rightShoulderYaw: -18,
  rightElbow: 72,
  fingerCurl: 10,
  leftHipPitch: 20,
  leftHipRoll: 8,
  leftHipYaw: 12,
  leftKnee: 30,
  leftAnkle: 8,
  rightHipPitch: -10,
  rightHipRoll: 8,
  rightHipYaw: 18,
  rightKnee: 24,
  rightAnkle: -4,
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
  const moveBlend = smoothstep(0.025, 0.16, m);
  const sprintMix = smoothstep(0.38, 0.88, m);
  const u = (p.phase / (Math.PI * 2) % 1 + 1) % 1;
  const walkLift = evaluateCyclicTrack(WALK_FRAMES, u, _walkBuf);
  const sprintLift = evaluateCyclicTrack(SPRINT_FRAMES, u, _sprintBuf);
  const idleBase = p.element === "fire" ? FIRE_NEUTRAL_POSE : p.element === "air" ? AIR_NEUTRAL_POSE : p.element === "water" ? WATER_NEUTRAL_POSE : NEUTRAL_POSE;
  const breath = Math.sin(p.time * 1.72) + Math.sin(p.time * 3.44) * 0.18;
  const weightShift = Math.sin(p.time * 1.02) + Math.cos(p.time * 0.57) * 0.32;
  const guardFloat = Math.sin(p.time * 2.15 + 0.65);
  const headMicro = Math.sin(p.time * 0.85 + 1.1) * 1.8;
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    const idleVal = idleBase[key];
    const gaitVal = lerp(_walkBuf[key], _sprintBuf[key], sprintMix);
    out[key] = lerp(idleVal, gaitVal, moveBlend);
  }
  const idleFactor = 1 - moveBlend;
  out.spinePitch += idleFactor * (breath * 2.5);
  out.neckPitch += idleFactor * (-breath * 1.4 + headMicro * 0.65);
  out.spineYaw += idleFactor * (weightShift * 3.8);
  out.neckYaw += idleFactor * (-weightShift * 3.2 + headMicro * 1.3);
  out.pelvisRoll += idleFactor * (weightShift * 2.4);
  out.spineRoll += idleFactor * (-weightShift * 2);
  out.leftHipPitch += idleFactor * (weightShift * 3.4);
  out.rightHipPitch += idleFactor * (-weightShift * 3.4);
  out.leftKnee += idleFactor * (weightShift * 4.8 + breath * 1.8);
  out.rightKnee += idleFactor * (-weightShift * 4.4 + breath * 1.8);
  out.leftShoulderPitch += idleFactor * (guardFloat * 3.6 + breath * 1.2);
  out.leftElbow += idleFactor * (-guardFloat * 4.2);
  out.rightShoulderPitch += idleFactor * (-guardFloat * 2.8 + breath * 1.2);
  out.rightElbow += idleFactor * (breath * 3.2);
  out.fingerCurl += idleFactor * (Math.sin(p.time * 1.72 + 0.4) * 3.5 - 2);
  if (p.element === "air") {
    const taiSin = Math.sin(p.time * 1.25);
    const taiCos = Math.cos(p.time * 1.25);
    out.spineYaw += idleFactor * (taiCos * 7.5);
    out.neckYaw += idleFactor * (-taiCos * 5.5);
    out.leftShoulderPitch += idleFactor * (taiSin * 11);
    out.leftShoulderRoll += idleFactor * (taiCos * 8);
    out.leftElbow += idleFactor * (-taiCos * 9);
    out.rightShoulderPitch += idleFactor * (-taiSin * 10);
    out.rightShoulderRoll += idleFactor * (-taiCos * 8);
    out.rightElbow += idleFactor * (taiCos * 9);
    out.leftKnee += idleFactor * (taiSin * 5.5);
    out.rightKnee += idleFactor * (-taiSin * 5.5);
    out.fingerCurl = lerp(out.fingerCurl, 14, 0.72);
    out.leftShoulderRoll += moveBlend * 1.5;
    out.rightShoulderRoll += moveBlend * 1.5;
    out.spineRoll += moveBlend * (p.turnLean * 5);
  } else if (p.element === "water") {
    const wSin = Math.sin(p.time * 1.45);
    const wCos = Math.cos(p.time * 1.45);
    out.spineYaw += idleFactor * (wCos * 6.5);
    out.neckYaw += idleFactor * (-wCos * 5);
    out.leftShoulderPitch += idleFactor * (wSin * 9.5);
    out.leftShoulderRoll += idleFactor * (wCos * 6.5);
    out.leftElbow += idleFactor * (-wCos * 8);
    out.rightShoulderPitch += idleFactor * (-wSin * 8.5);
    out.rightShoulderRoll += idleFactor * (-wCos * 6.5);
    out.rightElbow += idleFactor * (wCos * 8);
    out.fingerCurl = lerp(out.fingerCurl, 12, 0.72);
  }
  out.spineRoll += moveBlend * p.turnLean * 12;
  out.pelvisRoll += moveBlend * p.turnLean * 8;
  out.neckYaw += moveBlend * -p.turnLean * 16;
  out.spinePitch += moveBlend * p.accelLean * 2.4;
  out.pelvisPitch += moveBlend * p.accelLean * 1.3;
  const crouchAmt = p.crouching ? 1 : 0;
  const compressAmt = clamp01(p.landingCompression);
  if (crouchAmt > 0 || compressAmt > 0.01) {
    const kAdd = crouchAmt * 68 + compressAmt * 36;
    const hAdd = crouchAmt * 42 + compressAmt * 24;
    const aAdd = crouchAmt * 22 + compressAmt * 14;
    out.spinePitch += crouchAmt * 22 + compressAmt * 12;
    out.pelvisPitch += crouchAmt * 14 + compressAmt * 8;
    out.neckPitch -= crouchAmt * 16 + compressAmt * 6;
    out.leftHipPitch += hAdd;
    out.rightHipPitch += hAdd;
    out.leftKnee = Math.min(136, out.leftKnee + kAdd);
    out.rightKnee = Math.min(136, out.rightKnee + kAdd);
    out.leftAnkle = Math.min(35, out.leftAnkle + aAdd);
    out.rightAnkle = Math.min(35, out.rightAnkle + aAdd);
    out.leftShoulderPitch += crouchAmt * 22 + compressAmt * 14;
    out.rightShoulderPitch += crouchAmt * 22 + compressAmt * 14;
    out.leftElbow = Math.max(out.leftElbow, crouchAmt * 56 + compressAmt * 32);
    out.rightElbow = Math.max(out.rightElbow, crouchAmt * 56 + compressAmt * 32);
  }
  const airBuoyancy = p.element === "air" ? 0.022 * moveBlend * (1 - crouchAmt) : 0;
  let flightLift = lerp(walkLift, sprintLift, sprintMix) * moveBlend * (1 - crouchAmt * 0.8) + airBuoyancy;
  const rideBlend = clamp01(p.rockRideBlend);
  if (rideBlend > 0.01) {
    if (p.element === "fire") {
      const hoverFloat = Math.sin(p.time * 2.4);
      const hoverSway = Math.cos(p.time * 1.6);
      if (p.specialRideActive) {
        const flySpeed = smoothstep(0.08, 0.75, m);
        const climbTilt = clamp01(p.vy / 4.5);
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], FIRE_FLIGHT_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (flySpeed * 28 - climbTilt * 18 + hoverFloat * 2);
        out.pelvisPitch += rideBlend * (flySpeed * 34 - climbTilt * 22);
        out.neckPitch += rideBlend * (-flySpeed * 24 + climbTilt * 10);
        out.spineRoll += rideBlend * (p.turnLean * 26 + hoverSway * 2.5);
        out.pelvisRoll += rideBlend * (p.turnLean * 18);
        out.neckYaw += rideBlend * (-p.turnLean * 16);
        out.leftShoulderPitch += rideBlend * (-flySpeed * 12 + hoverFloat * 3);
        out.rightShoulderPitch += rideBlend * (-flySpeed * 12 - hoverFloat * 3);
        out.leftShoulderRoll += rideBlend * (-flySpeed * 10 + Math.abs(p.turnLean) * 14);
        out.rightShoulderRoll += rideBlend * (-flySpeed * 10 + Math.abs(p.turnLean) * 14);
        flightLift = lerp(flightLift, 0, rideBlend);
      } else {
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], FIRE_HOVER_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (m * 20 + hoverFloat * 2.2);
        out.pelvisPitch += rideBlend * (m * 14);
        out.neckPitch += rideBlend * (-m * 14);
        out.spineRoll += rideBlend * (p.turnLean * 22 + hoverSway * 2.5);
        out.pelvisRoll += rideBlend * (p.turnLean * 14);
        out.neckYaw += rideBlend * (-p.turnLean * 16);
        out.leftShoulderPitch += rideBlend * (-m * 16 + hoverFloat * 3.5);
        out.rightShoulderPitch += rideBlend * (-m * 18 - hoverFloat * 3.5);
        out.leftShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 14);
        out.rightShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 14);
        out.leftHipPitch += rideBlend * (-m * 14);
        out.rightHipPitch += rideBlend * (-m * 18);
        out.leftKnee += rideBlend * (hoverFloat * 3.5);
        out.rightKnee += rideBlend * (-hoverFloat * 3.5);
        flightLift = lerp(flightLift, 0, rideBlend);
      }
    } else if (p.element === "air") {
      if (p.specialRideActive) {
        const soarFloat = Math.sin(p.time * 2.2);
        const soarSway = Math.cos(p.time * 1.45);
        const flySpeed = smoothstep(0.08, 0.75, m);
        const climbTilt = clamp01(p.vy / 4.5);
        for (let i = 0; i < ANGLE_KEYS.length; i++) {
          const key = ANGLE_KEYS[i];
          out[key] = lerp(out[key], AIR_FLIGHT_POSE[key], rideBlend);
        }
        out.spinePitch += rideBlend * (flySpeed * 30 - climbTilt * 18 + soarFloat * 2.5);
        out.pelvisPitch += rideBlend * (flySpeed * 32 - climbTilt * 20);
        out.neckPitch += rideBlend * (-flySpeed * 26 + climbTilt * 10);
        out.spineRoll += rideBlend * (p.turnLean * 28 + soarSway * 3.2);
        out.pelvisRoll += rideBlend * (p.turnLean * 18);
        out.neckYaw += rideBlend * (-p.turnLean * 18);
        out.leftShoulderPitch += rideBlend * (soarFloat * 5 - flySpeed * 10 - p.turnLean * 8);
        out.rightShoulderPitch += rideBlend * (-soarFloat * 5 - flySpeed * 10 + p.turnLean * 8);
        out.leftShoulderRoll += rideBlend * (soarSway * 4.5 + Math.abs(p.turnLean) * 12);
        out.rightShoulderRoll += rideBlend * (-soarSway * 4.5 + Math.abs(p.turnLean) * 12);
        flightLift = lerp(flightLift, 0, rideBlend);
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
      const climbTilt = p.specialRideActive ? Math.max(-1, Math.min(1, p.vy / 4.5)) : 0;
      for (let i = 0; i < ANGLE_KEYS.length; i++) {
        const key = ANGLE_KEYS[i];
        out[key] = lerp(out[key], ICE_RIDE_POSE[key], rideBlend);
      }
      out.spinePitch += rideBlend * (m * 12 - climbTilt * 10 + iceFloat * 2);
      out.pelvisPitch += rideBlend * (-climbTilt * 8);
      out.neckPitch += rideBlend * (climbTilt * 6);
      out.spineRoll += rideBlend * (p.turnLean * 22 + iceSway * 2.8);
      out.pelvisRoll += rideBlend * (p.turnLean * 13);
      out.neckYaw += rideBlend * (-p.turnLean * 16);
      out.leftShoulderPitch += rideBlend * (iceSway * 5.5 - p.turnLean * 8);
      out.rightShoulderPitch += rideBlend * (-iceSway * 5 + p.turnLean * 9);
      out.leftShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 12);
      out.rightShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 12);
      flightLift = lerp(flightLift, 0, rideBlend);
    } else {
      const ridePump = Math.sin(p.time * (2.6 + m * 5.2));
      const surfSway = Math.cos(p.time * (1.8 + m * 2.5));
      const climbFrac = p.specialRideActive ? Math.max(-1, Math.min(1, p.vy / 4.5)) : 0;
      for (let i = 0; i < ANGLE_KEYS.length; i++) {
        const key = ANGLE_KEYS[i];
        out[key] = lerp(out[key], ROCK_RIDE_POSE[key], rideBlend);
      }
      out.spinePitch += rideBlend * (m * (p.specialRideActive ? 10 : 9) - climbFrac * 7 + (p.specialRideActive ? surfSway * 1.4 : ridePump * 2.4));
      out.spineRoll += rideBlend * (p.turnLean * 18 + surfSway * (p.specialRideActive ? 2 : 3));
      out.pelvisRoll += rideBlend * (p.turnLean * 11);
      out.neckYaw += rideBlend * (-p.turnLean * 14);
      out.leftKnee += rideBlend * (p.specialRideActive ? Math.max(0, -climbFrac) * 8 + surfSway * 2.2 : ridePump * 6.5);
      out.rightKnee += rideBlend * (p.specialRideActive ? Math.max(0, -climbFrac) * 8 + surfSway * 2 : ridePump * 6);
      out.leftShoulderPitch += rideBlend * (surfSway * 5 - p.turnLean * 8 + climbFrac * 10);
      out.rightShoulderRoll += rideBlend * (Math.abs(p.turnLean) * 14);
      out.rightShoulderPitch += rideBlend * (-surfSway * 4.5 + p.turnLean * 10 + climbFrac * 10);
      flightLift = lerp(flightLift, 0, rideBlend);
    }
  }
  if (p.airFactor > 0.01) {
    const a = p.airFactor;
    const altAbove = p.heightAboveGround ?? 3;
    const rising = clamp01(p.vy / 4.2);
    const highDropFactor = smoothstep(1.35, 3.6, altAbove);
    const falling = clamp01((-p.vy - 0.55) / 5.4) * Math.max(0.36, highDropFactor);
    const windSway = Math.sin(p.time * 5.4) * falling * highDropFactor;
    const windCounter = Math.cos(p.time * 4.1) * falling * highDropFactor;
    const brace = clamp01((-p.vy - 0.55) / 4.2) * clamp01((1.75 - altAbove) / 1.35);
    const riseSpine = 15 - rising * 7;
    const skySpine = 12 - falling * 8 + brace * 24;
    out.spinePitch = lerp(out.spinePitch, lerp(skySpine, riseSpine, rising), a);
    out.spineRoll = lerp(out.spineRoll, windCounter * 4.5 * (1 - brace), a);
    out.neckPitch = lerp(out.neckPitch, -4 + falling * 16 + brace * 6, a);
    out.pelvisPitch = lerp(out.pelvisPitch, -5 * falling + brace * 14 + rising * 5, a);
    const armPitchSky = 30 + falling * 32 + brace * 14;
    const armRollSky = 22 + falling * 36 - brace * 14;
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, lerp(armPitchSky, 90, rising) + windSway * 10, a);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, lerp(armPitchSky - 8, 70, rising) - windSway * 10, a);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, lerp(armRollSky, 20, rising) + windCounter * 7, a);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, lerp(armRollSky + 4, 22, rising) - windCounter * 7, a);
    out.leftElbow = lerp(out.leftElbow, lerp(48 - falling * 12 + brace * 40, 74, rising), a);
    out.rightElbow = lerp(out.rightElbow, lerp(52 - falling * 12 + brace * 40, 76, rising), a);
    out.fingerCurl = lerp(out.fingerCurl, 16 + brace * 24, a);
    const lHipTarget = lerp(26 + falling * 10 + brace * 32, 58, rising);
    const rHipTarget = lerp(10 + falling * 4 + brace * 34, 24, rising);
    const lKneeTarget = lerp(42 + falling * 18 + brace * 36, 96, rising);
    const rKneeTarget = lerp(28 + falling * 12 + brace * 40, 56, rising);
    out.leftHipPitch = lerp(out.leftHipPitch, lHipTarget + windSway * 6, a);
    out.rightHipPitch = lerp(out.rightHipPitch, rHipTarget - windSway * 6, a);
    out.leftKnee = lerp(out.leftKnee, lKneeTarget + windCounter * 6, a);
    out.rightKnee = lerp(out.rightKnee, rKneeTarget - windCounter * 6, a);
    out.leftAnkle = lerp(out.leftAnkle, -16 + brace * 24, a);
    out.rightAnkle = lerp(out.rightAnkle, -14 + brace * 22, a);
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
      fingerCurl: 78,
      leftHipPitch: 46,
      leftHipRoll: 14,
      leftHipYaw: 12,
      leftKnee: 60,
      leftAnkle: 16,
      rightHipPitch: 38,
      rightHipRoll: 14,
      rightHipYaw: 14,
      rightKnee: 56,
      rightAnkle: 16
    })
  },
  {
    // 0.28 (0.41s): Pull boulder up in front of chest & retract right fist to ribs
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
      rightElbow: 112,
      fingerCurl: 84,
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
    // 0.44 (0.64s): CHARGE BREATH — right fist chambered tight by ribs, left guard aiming at hovering boulder!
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
      fingerCurl: 88,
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
    // 0.53 (0.77s): Explosive Hung Gar straight punch blasts boulder straight forward at 0.76s!
    t: 0.53,
    verticalLift: 0,
    forwardSpeedBoost: 1.6,
    angles: makePose({
      neckPitch: 4,
      neckYaw: -28,
      spinePitch: 12,
      spineYaw: 24,
      spineRoll: -3,
      pelvisPitch: 6,
      pelvisYaw: 14,
      leftShoulderPitch: 12,
      leftShoulderRoll: 14,
      leftShoulderYaw: 0,
      leftElbow: 112,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 36,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 40,
      leftHipRoll: 10,
      leftHipYaw: 10,
      leftKnee: 48,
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
      spineYaw: 20,
      spineRoll: -2,
      pelvisPitch: 5,
      pelvisYaw: 12,
      leftShoulderPitch: 18,
      leftShoulderRoll: 14,
      leftShoulderYaw: 0,
      leftElbow: 102,
      rightShoulderPitch: 98,
      rightShoulderRoll: 4,
      rightShoulderYaw: 30,
      rightElbow: 10,
      fingerCurl: 82,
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
      fingerCurl: 90,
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
    // 0.365 (0.86s): Punch 1 — Straight Left Hung Gar Punch
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 32,
      leftHipRoll: 12,
      leftKnee: 44,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.455 (1.07s): Punch 2 — Straight Right Hung Gar Punch
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckYaw: -20,
      spinePitch: 10,
      spineYaw: 16,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 24,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 20,
      leftHipRoll: 12,
      leftKnee: 42,
      rightHipPitch: 32,
      rightHipRoll: 12,
      rightKnee: 44
    })
  },
  {
    // 0.545 (1.28s): Punch 3 — Straight Left Hung Gar Punch
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 32,
      leftHipRoll: 12,
      leftKnee: 44,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.635 (1.49s): Punch 4 — Straight Right Hung Gar Punch
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckYaw: -20,
      spinePitch: 10,
      spineYaw: 16,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 24,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 20,
      leftHipRoll: 12,
      leftKnee: 42,
      rightHipPitch: 32,
      rightHipRoll: 12,
      rightKnee: 44
    })
  },
  {
    // 0.725 (1.70s): Punch 5 — Straight Left Hung Gar Punch
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 32,
      leftHipRoll: 12,
      leftKnee: 44,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.815 (1.91s): Punch 6 — Final Straight Right Hung Gar Punch
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.35,
    angles: makePose({
      neckYaw: -22,
      spinePitch: 11,
      spineYaw: 18,
      pelvisPitch: 5,
      pelvisYaw: 10,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 107,
      rightShoulderRoll: 2,
      rightShoulderYaw: 28,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 24,
      leftHipRoll: 12,
      leftKnee: 40,
      rightHipPitch: 28,
      rightHipRoll: 12,
      rightKnee: 42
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
      fingerCurl: 84,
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
      fingerCurl: 78,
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
      fingerCurl: 82,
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
      fingerCurl: 22,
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
      fingerCurl: 80,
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
      fingerCurl: 84,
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
      fingerCurl: 14,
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
      fingerCurl: 84,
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
      fingerCurl: 16,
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
      fingerCurl: 18,
      leftHipPitch: 26,
      leftHipRoll: 12,
      leftKnee: 38,
      rightHipPitch: 26,
      rightHipRoll: 12,
      rightKnee: 38
    })
  },
  {
    // 0.29 (0.68s): CHARGE BREATH — both fists chambered tight at ribs like Earth punch
    t: 0.29,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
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
      fingerCurl: 90,
      leftHipPitch: 28,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.365 (0.86s): Straight Punch 1 (Left)
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 30,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.455 (1.07s): Straight Punch 2 (Right)
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -20,
      spinePitch: 10,
      spineYaw: 16,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 24,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 14,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 30,
      rightHipRoll: 10,
      rightKnee: 38
    })
  },
  {
    // 0.545 (1.28s): Straight Punch 3 (Left)
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 30,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.635 (1.49s): Straight Punch 4 (Right)
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -20,
      spinePitch: 10,
      spineYaw: 16,
      pelvisPitch: 5,
      pelvisYaw: 8,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 106,
      rightShoulderRoll: 2,
      rightShoulderYaw: 24,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 14,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 30,
      rightHipRoll: 10,
      rightKnee: 38
    })
  },
  {
    // 0.725 (1.70s): Straight Punch 5 (Left)
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: 20,
      spinePitch: 10,
      spineYaw: -16,
      pelvisPitch: 5,
      pelvisYaw: -8,
      leftShoulderPitch: 106,
      leftShoulderRoll: 2,
      leftShoulderYaw: 24,
      leftElbow: 4,
      rightShoulderPitch: -8,
      rightShoulderRoll: 8,
      rightShoulderYaw: 4,
      rightElbow: 118,
      fingerCurl: 90,
      leftHipPitch: 30,
      leftHipRoll: 10,
      leftKnee: 38,
      rightHipPitch: 14,
      rightHipRoll: 10,
      rightKnee: 34
    })
  },
  {
    // 0.815 (1.91s): Straight Punch 6 (Final Right cross)
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.35,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -22,
      spinePitch: 11,
      spineYaw: 18,
      pelvisPitch: 5,
      pelvisYaw: 10,
      leftShoulderPitch: -8,
      leftShoulderRoll: 8,
      leftShoulderYaw: 4,
      leftElbow: 118,
      rightShoulderPitch: 107,
      rightShoulderRoll: 2,
      rightShoulderYaw: 28,
      rightElbow: 4,
      fingerCurl: 90,
      leftHipPitch: 20,
      leftHipRoll: 10,
      leftKnee: 34,
      rightHipPitch: 28,
      rightHipRoll: 10,
      rightKnee: 36
    })
  },
  {
    // 0.89 (2.09s): Exhale hold before relaxing to stance
    t: 0.89,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...FIRE_NEUTRAL_POSE,
      neckYaw: -16,
      spinePitch: 10,
      spineYaw: 14,
      pelvisPitch: 4,
      pelvisYaw: 8,
      leftShoulderPitch: 14,
      leftShoulderRoll: 12,
      leftElbow: 102,
      rightShoulderPitch: 96,
      rightShoulderRoll: 4,
      rightShoulderYaw: 22,
      rightElbow: 14,
      fingerCurl: 84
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
      fingerCurl: 18,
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
      fingerCurl: 80,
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
      fingerCurl: 80,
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
      fingerCurl: 78,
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
      fingerCurl: 80,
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
      fingerCurl: 26,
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
      fingerCurl: 72,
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
    // 0.72 (1.12s): Soft Tai Chi exhale & circular release hold
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckYaw: -14,
      spinePitch: 6,
      spineYaw: 14,
      rightShoulderPitch: 88,
      rightShoulderRoll: 10,
      rightShoulderYaw: 14,
      rightElbow: 22,
      fingerCurl: 8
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
    // 0.76 (1.71s): Follow-through gracefully watching the tornado advance
    t: 0.76,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: -4,
      spinePitch: 6,
      leftShoulderPitch: 74,
      leftShoulderRoll: 28,
      leftElbow: 36,
      rightShoulderPitch: 78,
      rightShoulderRoll: 28,
      rightElbow: 34,
      fingerCurl: 8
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
    // 0.68 (1.05s): Serene Tai Chi flowing orbit posture as wind barrier swirls
    t: 0.68,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      neckPitch: 0,
      neckYaw: 0,
      spinePitch: 3,
      spineYaw: 16,
      pelvisYaw: -10,
      leftShoulderPitch: 70,
      leftShoulderRoll: 34,
      leftElbow: 44,
      rightShoulderPitch: 38,
      rightShoulderRoll: 34,
      rightElbow: 58,
      fingerCurl: 6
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
    // 0.68 (0.99s): Poised open-arm exhale holding the cleared space
    t: 0.68,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...AIR_NEUTRAL_POSE,
      spinePitch: 4,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 60,
      leftShoulderRoll: 52,
      leftElbow: 26,
      rightShoulderPitch: 60,
      rightShoulderRoll: 52,
      rightElbow: 26,
      fingerCurl: 8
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
    // 0.16 (0.26s): Drop smoothly drawing water upward from environment reservoir into orbiting ring
    t: 0.16,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 12,
      spineYaw: -18,
      pelvisYaw: -12,
      leftShoulderPitch: 62,
      leftShoulderRoll: 34,
      leftElbow: 46,
      rightShoulderPitch: 36,
      rightShoulderRoll: 28,
      rightElbow: 74,
      fingerCurl: 10,
      leftHipPitch: 34,
      leftHipRoll: 12,
      leftKnee: 48,
      rightHipPitch: 20,
      rightHipRoll: 12,
      rightKnee: 42
    })
  },
  {
    // 0.36 (0.59s): Fluid hip chamber — orbital water ring swirls around waist ready to channel!
    t: 0.36,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: -16,
      spinePitch: 8,
      spineYaw: -26,
      pelvisYaw: -24,
      leftShoulderPitch: 74,
      leftShoulderRoll: 18,
      leftShoulderYaw: -22,
      leftElbow: 48,
      rightShoulderPitch: -8,
      rightShoulderRoll: 12,
      rightShoulderYaw: 6,
      rightElbow: 116,
      fingerCurl: 62,
      leftHipPitch: 34,
      leftHipRoll: 10,
      leftKnee: 44,
      rightHipPitch: -12,
      rightHipYaw: 20,
      rightKnee: 36
    })
  },
  {
    // 0.475 (0.78s): Straight Waterbender Punch releasing high-pressure rushing water whip/jet!
    t: 0.475,
    verticalLift: 0,
    forwardSpeedBoost: 1.35,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 3,
      neckYaw: -24,
      spinePitch: 11,
      spineYaw: 22,
      pelvisPitch: 6,
      pelvisYaw: 12,
      leftShoulderPitch: 20,
      leftShoulderRoll: 20,
      leftElbow: 96,
      rightShoulderPitch: 105,
      rightShoulderRoll: 2,
      rightShoulderYaw: 34,
      rightElbow: 6,
      fingerCurl: 42,
      leftHipPitch: 40,
      leftHipRoll: 8,
      leftKnee: 46,
      rightHipPitch: -22,
      rightHipYaw: 20,
      rightKnee: 18
    })
  },
  {
    // 0.72 (1.19s): Flowing follow-through holding extended water whip line
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -18,
      spinePitch: 8,
      spineYaw: 16,
      rightShoulderPitch: 92,
      rightShoulderRoll: 6,
      rightShoulderYaw: 24,
      rightElbow: 16,
      fingerCurl: 16
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_HAND2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    // 0.14 (0.33s): Swoop arms low & wide pulling water from floor puddles / buckets into orbital ring
    t: 0.14,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      spinePitch: 12,
      spineYaw: 0,
      pelvisYaw: 0,
      leftShoulderPitch: 48,
      leftShoulderRoll: 52,
      leftElbow: 52,
      rightShoulderPitch: 48,
      rightShoulderRoll: 52,
      rightElbow: 52,
      fingerCurl: 8,
      leftHipPitch: 32,
      leftHipRoll: 14,
      leftKnee: 48,
      rightHipPitch: 32,
      rightHipRoll: 14,
      rightKnee: 48
    })
  },
  {
    // 0.30 (0.71s): Chamber poised wrists & elbows as 6 sinuous octopus legs coil behind shoulders
    t: 0.3,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 8,
      spineYaw: -12,
      pelvisYaw: -6,
      leftShoulderPitch: 12,
      leftShoulderRoll: 16,
      leftElbow: 108,
      rightShoulderPitch: 12,
      rightShoulderRoll: 16,
      rightElbow: 108,
      fingerCurl: 14,
      leftHipPitch: 30,
      leftHipRoll: 14,
      leftKnee: 44,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 40
    })
  },
  {
    // 0.365 (0.87s): Octopus Whip 1 — Left Straight Lash
    t: 0.365,
    verticalLift: 0,
    forwardSpeedBoost: 0.25,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 18,
      spinePitch: 10,
      spineYaw: -16,
      pelvisYaw: -8,
      leftShoulderPitch: 104,
      leftShoulderRoll: 3,
      leftShoulderYaw: 24,
      leftElbow: 6,
      rightShoulderPitch: 0,
      rightShoulderRoll: 12,
      rightElbow: 112,
      fingerCurl: 12
    })
  },
  {
    // 0.455 (1.08s): Octopus Whip 2 — Right Straight Lash
    t: 0.455,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -18,
      spinePitch: 10,
      spineYaw: 16,
      pelvisYaw: 8,
      leftShoulderPitch: 0,
      leftShoulderRoll: 12,
      leftElbow: 112,
      rightShoulderPitch: 104,
      rightShoulderRoll: 3,
      rightShoulderYaw: 24,
      rightElbow: 6,
      fingerCurl: 12
    })
  },
  {
    // 0.545 (1.30s): Octopus Whip 3 — Left Straight Lash
    t: 0.545,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 18,
      spinePitch: 10,
      spineYaw: -16,
      pelvisYaw: -8,
      leftShoulderPitch: 104,
      leftShoulderRoll: 3,
      leftShoulderYaw: 24,
      leftElbow: 6,
      rightShoulderPitch: 0,
      rightShoulderRoll: 12,
      rightElbow: 112,
      fingerCurl: 12
    })
  },
  {
    // 0.635 (1.51s): Octopus Whip 4 — Right Straight Lash
    t: 0.635,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -18,
      spinePitch: 10,
      spineYaw: 16,
      pelvisYaw: 8,
      leftShoulderPitch: 0,
      leftShoulderRoll: 12,
      leftElbow: 112,
      rightShoulderPitch: 104,
      rightShoulderRoll: 3,
      rightShoulderYaw: 24,
      rightElbow: 6,
      fingerCurl: 12
    })
  },
  {
    // 0.725 (1.73s): Octopus Whip 5 — Left Straight Lash
    t: 0.725,
    verticalLift: 0,
    forwardSpeedBoost: 0.2,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: 18,
      spinePitch: 10,
      spineYaw: -16,
      pelvisYaw: -8,
      leftShoulderPitch: 104,
      leftShoulderRoll: 3,
      leftShoulderYaw: 24,
      leftElbow: 6,
      rightShoulderPitch: 0,
      rightShoulderRoll: 12,
      rightElbow: 112,
      fingerCurl: 12
    })
  },
  {
    // 0.815 (1.94s): Octopus Whip 6 — Final Right Straight Lash
    t: 0.815,
    verticalLift: 0,
    forwardSpeedBoost: 0.3,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -20,
      spinePitch: 11,
      spineYaw: 18,
      pelvisYaw: 10,
      leftShoulderPitch: 0,
      leftShoulderRoll: 12,
      leftElbow: 112,
      rightShoulderPitch: 106,
      rightShoulderRoll: 3,
      rightShoulderYaw: 28,
      rightElbow: 6,
      fingerCurl: 12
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
      spinePitch: 6,
      spineYaw: -22,
      pelvisYaw: -14,
      leftShoulderPitch: 56,
      leftShoulderRoll: 28,
      leftElbow: 48,
      rightShoulderPitch: 44,
      rightShoulderRoll: 30,
      rightElbow: 58,
      fingerCurl: 8,
      leftHipPitch: 28,
      leftHipRoll: 14,
      leftKnee: 44,
      rightHipPitch: 24,
      rightHipRoll: 14,
      rightKnee: 40
    })
  },
  {
    t: 0.42,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckYaw: -10,
      spinePitch: 4,
      spineYaw: 24,
      pelvisYaw: 14,
      leftShoulderPitch: 68,
      leftShoulderRoll: 52,
      leftElbow: 36,
      rightShoulderPitch: 74,
      rightShoulderRoll: 46,
      rightElbow: 32,
      fingerCurl: 6
    })
  },
  {
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 6,
      spineYaw: 8,
      leftShoulderPitch: 64,
      leftShoulderRoll: 34,
      leftElbow: 46,
      rightShoulderPitch: 52,
      rightShoulderRoll: 34,
      rightElbow: 52,
      fingerCurl: 8
    })
  },
  { t: 1, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE }
];
const WATER_LEG2_KEYS = [
  { t: 0, verticalLift: 0, forwardSpeedBoost: 0, angles: WATER_NEUTRAL_POSE },
  {
    // 0.18 (0.30s): Gather water ring close across chest
    t: 0.18,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      neckPitch: 4,
      neckYaw: 0,
      spinePitch: 10,
      spineYaw: -12,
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
      rightHipPitch: 30,
      rightHipRoll: 14,
      rightKnee: 46
    })
  },
  {
    // 0.34 (0.56s): Coil tightly right before flash-freezing blast
    t: 0.34,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 14,
      spineYaw: 0,
      pelvisYaw: 0,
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
      rightHipPitch: 38,
      rightHipRoll: 16,
      rightKnee: 58
    })
  },
  {
    // 0.415 (0.68s): Crisp Twin-Palm Freeze Release locking orbiting water into shooting glacial spikes!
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
      rightShoulderPitch: 96,
      rightShoulderRoll: 10,
      rightShoulderYaw: -10,
      rightElbow: 10,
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
    t: 0.72,
    verticalLift: 0,
    forwardSpeedBoost: 0,
    angles: makePose({
      ...WATER_NEUTRAL_POSE,
      spinePitch: 10,
      leftShoulderPitch: 84,
      leftShoulderRoll: 14,
      leftElbow: 22,
      rightShoulderPitch: 84,
      rightShoulderRoll: 14,
      rightElbow: 22,
      fingerCurl: 10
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
function applyAttackOverlay(element, type, progress, keepLowerBodyStance, out) {
  const t = clamp01(progress);
  const track = element === "fire" ? FIRE_ATTACK_TRACKS[type] : element === "air" ? AIR_ATTACK_TRACKS[type] : element === "water" ? WATER_ATTACK_TRACKS[type] : EARTH_ATTACK_TRACKS[type];
  const { verticalLift, forwardSpeedBoost, spinYawDeg } = evaluateActionTrack(
    track,
    t,
    _attackBuf
  );
  const blend = smoothstep(0, 0.09, t) * (1 - smoothstep(0.84, 1, t));
  const isUpperBodyOnly = keepLowerBodyStance && (type === "hand1" || type === "hand2" || (element === "fire" || element === "air" || element === "water") && type === "leg1" || element === "air" && type === "leg2");
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    if (isUpperBodyOnly && (key.startsWith("leftHip") || key.startsWith("rightHip") || key.startsWith("leftKnee") || key.startsWith("rightKnee") || key.startsWith("leftAnkle") || key.startsWith("rightAnkle") || key === "pelvisPitch" || key === "pelvisRoll")) {
      continue;
    }
    out[key] = lerp(out[key], _attackBuf[key], blend);
  }
  return {
    verticalLift: verticalLift * blend,
    forwardSpeedBoost: keepLowerBodyStance ? 0 : forwardSpeedBoost * blend * 0.72,
    spinYawDeg
  };
}
function applyChargePose(element, attackType, chargeLevel, time, out) {
  const pulse = Math.sin(time * (9.5 + chargeLevel * 7.5)) * (1.5 + chargeLevel * 2);
  const isLeg = attackType === "leg1" || attackType === "leg2";
  const coil = 0.45 + 0.55 * chargeLevel;
  out.neckPitch = lerp(out.neckPitch, 6, coil);
  out.neckYaw = lerp(out.neckYaw, -12, coil);
  out.spinePitch = lerp(out.spinePitch, 16 + chargeLevel * 10 + pulse * 0.4, coil);
  out.spineYaw = lerp(out.spineYaw, isLeg ? -12 : -22, coil);
  out.pelvisPitch = lerp(out.pelvisPitch, 10 + chargeLevel * 6, coil);
  out.pelvisYaw = lerp(out.pelvisYaw, isLeg ? -10 : -18, coil);
  const openPalm = element === "air" || element === "water";
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, isLeg ? 32 : 52 + pulse * 0.6, coil);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 22 + chargeLevel * 10, coil);
  out.leftShoulderYaw = lerp(out.leftShoulderYaw, -24, coil);
  out.leftElbow = lerp(out.leftElbow, openPalm ? 86 : 104, coil);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, isLeg ? 24 : 8 + chargeLevel * 14 - pulse * 0.6, coil);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 20 + chargeLevel * 10, coil);
  out.rightShoulderYaw = lerp(out.rightShoulderYaw, -12, coil);
  out.rightElbow = lerp(out.rightElbow, 114, coil);
  out.fingerCurl = lerp(out.fingerCurl, openPalm ? 16 : 86, coil);
  out.leftHipPitch = lerp(out.leftHipPitch, 36 + chargeLevel * 12, coil);
  out.leftHipRoll = lerp(out.leftHipRoll, 13, coil);
  out.leftKnee = lerp(out.leftKnee, 50 + chargeLevel * 16, coil);
  out.leftAnkle = lerp(out.leftAnkle, 14, coil);
  out.rightHipPitch = lerp(out.rightHipPitch, isLeg ? -6 : -14, coil);
  out.rightHipRoll = lerp(out.rightHipRoll, 13, coil);
  out.rightKnee = lerp(out.rightKnee, 42 + chargeLevel * 14, coil);
  out.rightAnkle = lerp(out.rightAnkle, -4, coil);
}
const KNOCKDOWN_SUPINE_POSE = makePose({
  neckPitch: 24,
  neckYaw: 8,
  spinePitch: -6,
  spineYaw: 4,
  spineRoll: 3,
  pelvisPitch: -82,
  pelvisRoll: 6,
  pelvisYaw: 6,
  leftShoulderPitch: 24,
  leftShoulderRoll: 48,
  leftShoulderYaw: 16,
  leftElbow: 38,
  rightShoulderPitch: 12,
  rightShoulderRoll: 52,
  rightShoulderYaw: 10,
  rightElbow: 44,
  fingerCurl: 18,
  leftHipPitch: 26,
  leftHipRoll: 12,
  leftHipYaw: 8,
  leftKnee: 34,
  leftAnkle: -12,
  rightHipPitch: 18,
  rightHipRoll: 10,
  rightHipYaw: 10,
  rightKnee: 24,
  rightAnkle: -14
});
const GETUP_KEYS = [
  { t: 0, verticalLift: 0, angles: KNOCKDOWN_SUPINE_POSE },
  {
    // Tuck chin & draw right knee up, planting palms behind torso to push upright
    t: 0.34,
    verticalLift: 0,
    angles: makePose({
      neckPitch: 32,
      spinePitch: 26,
      spineYaw: -10,
      pelvisPitch: -34,
      pelvisYaw: -12,
      leftShoulderPitch: -26,
      leftShoulderRoll: 28,
      leftElbow: 24,
      rightShoulderPitch: -18,
      rightShoulderRoll: 26,
      rightElbow: 32,
      fingerCurl: 22,
      leftHipPitch: 74,
      leftHipRoll: 14,
      leftKnee: 102,
      leftAnkle: 10,
      rightHipPitch: 42,
      rightHipRoll: 12,
      rightKnee: 68
    })
  },
  {
    // Athletic push-off into low crouch as weight shifts over planted lead foot
    t: 0.68,
    verticalLift: 0,
    angles: makePose({
      neckPitch: -10,
      spinePitch: 28,
      spineYaw: 8,
      pelvisPitch: 14,
      pelvisYaw: -8,
      leftShoulderPitch: 42,
      leftShoulderRoll: 18,
      leftElbow: 64,
      rightShoulderPitch: 22,
      rightShoulderRoll: 20,
      rightElbow: 86,
      fingerCurl: 36,
      leftHipPitch: 56,
      leftHipRoll: 10,
      leftKnee: 78,
      leftAnkle: 16,
      rightHipPitch: 18,
      rightHipRoll: 10,
      rightKnee: 56,
      rightAnkle: 8
    })
  },
  { t: 1, verticalLift: 0, angles: NEUTRAL_POSE }
];
const _reactBuf = { ...NEUTRAL_POSE };
function applyCombatReactionPose(reaction, progress, time, out, impactStyle = "jab_head", hitLocalX = 0, hitRelY = 1.35, hitLocalZ = 1) {
  const t = clamp01(progress);
  if (reaction === "hitstun") {
    const recoil = Math.sin(Math.pow(t, 0.52) * Math.PI);
    const fromBehind = hitLocalZ < -0.25;
    const sidePush = Math.abs(hitLocalX) > 0.12 ? hitLocalX > 0 ? -1 : 1 : 0;
    if (hitRelY < 0.72) {
      const hitLeftLeg = hitLocalX >= 0;
      const buckleSide = hitLeftLeg ? -1 : 1;
      out.neckPitch = lerp(out.neckPitch, 14, recoil);
      out.spinePitch = lerp(out.spinePitch, 22, recoil);
      out.spineRoll = lerp(out.spineRoll, buckleSide * 14, recoil);
      out.pelvisPitch = lerp(out.pelvisPitch, 14, recoil);
      out.pelvisRoll = lerp(out.pelvisRoll, buckleSide * 16, recoil);
      if (hitLeftLeg) {
        out.leftHipPitch = lerp(out.leftHipPitch, 44, recoil);
        out.leftKnee = lerp(out.leftKnee, 88, recoil);
        out.rightHipPitch = lerp(out.rightHipPitch, -10, recoil);
        out.rightKnee = lerp(out.rightKnee, 28, recoil);
      } else {
        out.rightHipPitch = lerp(out.rightHipPitch, 44, recoil);
        out.rightKnee = lerp(out.rightKnee, 88, recoil);
        out.leftHipPitch = lerp(out.leftHipPitch, -10, recoil);
        out.leftKnee = lerp(out.leftKnee, 28, recoil);
      }
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 38, recoil);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 38, recoil);
      out.leftElbow = lerp(out.leftElbow, 58, recoil);
      out.rightElbow = lerp(out.rightElbow, 58, recoil);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    if (impactStyle === "gut_kick" || hitRelY < 1.24) {
      const twistDir = sidePush !== 0 ? sidePush : -1;
      out.neckPitch = lerp(out.neckPitch, 28, recoil);
      out.neckYaw = lerp(out.neckYaw, twistDir * 12, recoil);
      out.spinePitch = lerp(out.spinePitch, fromBehind ? 38 : 44, recoil);
      out.spineYaw = lerp(out.spineYaw, twistDir * (14 + Math.abs(hitLocalX) * 20), recoil);
      out.spineRoll = lerp(out.spineRoll, twistDir * (10 + Math.abs(hitLocalX) * 14), recoil);
      out.pelvisPitch = lerp(out.pelvisPitch, 16, recoil);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 44, recoil);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 10, recoil);
      out.leftElbow = lerp(out.leftElbow, 114, recoil);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 44, recoil);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 10, recoil);
      out.rightElbow = lerp(out.rightElbow, 114, recoil);
      out.leftKnee = lerp(out.leftKnee, 62, recoil);
      out.rightKnee = lerp(out.rightKnee, 56, recoil);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    if (impactStyle === "uppercut") {
      out.neckPitch = lerp(out.neckPitch, -44, recoil);
      out.neckYaw = lerp(out.neckYaw, sidePush * 14, recoil);
      out.spinePitch = lerp(out.spinePitch, -34, recoil);
      out.spineYaw = lerp(out.spineYaw, sidePush * 12, recoil);
      out.pelvisPitch = lerp(out.pelvisPitch, -14, recoil);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 32, recoil);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 52, recoil);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 28, recoil);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 52, recoil);
      out.leftKnee = lerp(out.leftKnee, 36, recoil);
      out.rightKnee = lerp(out.rightKnee, 32, recoil);
      return { knockdownBlend: 0, bounceLift: recoil * 0.08 };
    }
    if (impactStyle === "hook_left" || impactStyle === "hook_right" || Math.abs(hitLocalX) > 0.16) {
      const sign = impactStyle === "hook_left" ? -1 : impactStyle === "hook_right" ? 1 : sidePush;
      out.neckPitch = lerp(out.neckPitch, fromBehind ? 32 : -18, recoil);
      out.neckYaw = lerp(out.neckYaw, sign * 44, recoil);
      out.spinePitch = lerp(out.spinePitch, fromBehind ? 28 : -16, recoil);
      out.spineYaw = lerp(out.spineYaw, sign * 36, recoil);
      out.spineRoll = lerp(out.spineRoll, sign * 20, recoil);
      out.pelvisYaw = lerp(out.pelvisYaw, sign * 16, recoil);
      out.leftShoulderPitch = lerp(out.leftShoulderPitch, 26, recoil);
      out.leftShoulderRoll = lerp(out.leftShoulderRoll, 44, recoil);
      out.leftElbow = lerp(out.leftElbow, 42, recoil);
      out.rightShoulderPitch = lerp(out.rightShoulderPitch, 20, recoil);
      out.rightShoulderRoll = lerp(out.rightShoulderRoll, 44, recoil);
      out.rightElbow = lerp(out.rightElbow, 42, recoil);
      out.leftKnee = lerp(out.leftKnee, 48, recoil);
      out.rightKnee = lerp(out.rightKnee, 40, recoil);
      return { knockdownBlend: 0, bounceLift: 0 };
    }
    out.neckPitch = lerp(out.neckPitch, fromBehind ? 34 : -36, recoil);
    out.neckYaw = lerp(out.neckYaw, sidePush !== 0 ? sidePush * 24 : 18, recoil);
    out.spinePitch = lerp(out.spinePitch, fromBehind ? 30 : -30, recoil);
    out.spineYaw = lerp(out.spineYaw, sidePush !== 0 ? sidePush * 18 : -16, recoil);
    out.pelvisPitch = lerp(out.pelvisPitch, fromBehind ? 12 : -11, recoil);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 26, recoil);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 44, recoil);
    out.leftElbow = lerp(out.leftElbow, 36, recoil);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 22, recoil);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 44, recoil);
    out.rightElbow = lerp(out.rightElbow, 36, recoil);
    out.leftKnee = lerp(out.leftKnee, 48, recoil);
    out.rightKnee = lerp(out.rightKnee, 38, recoil);
    return { knockdownBlend: 0, bounceLift: 0 };
  }
  if (reaction === "launched") {
    const impactPhase = clamp01(t / 0.28);
    const balanceSway = Math.sin(time * 5.2);
    const counterTwist = Math.cos(time * 4.1);
    const legCycle = Math.sin(time * 6);
    const fallCurve = smoothstep(0.18, 0.88, t);
    const braceArc = smoothstep(0.62, 1, t);
    for (let i = 0; i < ANGLE_KEYS.length; i++) {
      const k = ANGLE_KEYS[i];
      out[k] = lerp(out[k], KNOCKDOWN_SUPINE_POSE[k], fallCurve * 0.48);
    }
    out.pelvisPitch = lerp(-16 - impactPhase * 22, -52, fallCurve) + counterTwist * 7;
    out.pelvisRoll = balanceSway * 12;
    out.spinePitch = lerp(-24, 6, braceArc) + balanceSway * 6;
    out.spineYaw = counterTwist * 16;
    out.neckPitch = lerp(-18, 16, braceArc);
    out.leftShoulderRoll = 54 + balanceSway * 16;
    out.rightShoulderRoll = 54 - balanceSway * 16;
    out.leftShoulderPitch = 44 + balanceSway * 22;
    out.rightShoulderPitch = 36 - balanceSway * 22;
    out.leftElbow = 44 + braceArc * 38 + Math.abs(balanceSway) * 14;
    out.rightElbow = 46 + braceArc * 38 + Math.abs(counterTwist) * 14;
    out.leftHipPitch = lerp(26, 48, fallCurve) + legCycle * 12;
    out.rightHipPitch = lerp(18, 36, fallCurve) - legCycle * 12;
    out.leftKnee = 54 + legCycle * 14;
    out.rightKnee = 44 - legCycle * 14;
    return { knockdownBlend: fallCurve * 0.36, bounceLift: 0 };
  }
  if (reaction === "knockdown") {
    const breath = Math.sin(time * 3.8);
    const bounce = t < 0.24 ? Math.sin(t / 0.24 * Math.PI) * 0.12 : 0;
    for (let i = 0; i < ANGLE_KEYS.length; i++) {
      const k = ANGLE_KEYS[i];
      out[k] = KNOCKDOWN_SUPINE_POSE[k];
    }
    out.spinePitch += breath * 2.5;
    out.leftKnee += bounce * 180 + breath * 2;
    out.rightKnee += bounce * 150 - breath * 2;
    return { knockdownBlend: 1, bounceLift: bounce };
  }
  evaluateActionTrack(GETUP_KEYS, t, _reactBuf);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const k = ANGLE_KEYS[i];
    out[k] = _reactBuf[k];
  }
  const knockdownBlend = 1 - smoothstep(0.18, 0.58, t);
  return { knockdownBlend, bounceLift: 0 };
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
  out.fingerCurl = lerp(out.fingerCurl, 72, bell);
  return {
    spinYawDeg: -dir * bell * 22,
    hopLift: bell * 0.035
  };
}
function applyDoubleJumpFlipPose(progress, out) {
  const t = clamp01(progress);
  const tuck = Math.sin(clamp01(t / 0.85) * Math.PI);
  const rotEase = smoothstep(0.02, 0.9, t);
  out.neckPitch = lerp(out.neckPitch, 26, tuck);
  out.spinePitch = lerp(out.spinePitch, 44, tuck);
  out.leftHipPitch = lerp(out.leftHipPitch, 104, tuck);
  out.leftKnee = lerp(out.leftKnee, 122, tuck);
  out.leftAnkle = lerp(out.leftAnkle, -22, tuck);
  out.rightHipPitch = lerp(out.rightHipPitch, 96, tuck);
  out.rightKnee = lerp(out.rightKnee, 114, tuck);
  out.rightAnkle = lerp(out.rightAnkle, -22, tuck);
  out.leftShoulderPitch = lerp(out.leftShoulderPitch, 78, tuck);
  out.leftShoulderRoll = lerp(out.leftShoulderRoll, 16, tuck);
  out.leftElbow = lerp(out.leftElbow, 116, tuck);
  out.rightShoulderPitch = lerp(out.rightShoulderPitch, 78, tuck);
  out.rightShoulderRoll = lerp(out.rightShoulderRoll, 16, tuck);
  out.rightElbow = lerp(out.rightElbow, 116, tuck);
  out.fingerCurl = lerp(out.fingerCurl, 55, tuck);
  return {
    flipPitchDeg: rotEase * 360
  };
}
function applySpecialPose(element, progress, out) {
  const t = clamp01(progress);
  const bell = Math.sin(t * Math.PI);
  if (bell <= 0.01) return;
  if (element === "earth") {
    const pry = smoothstep(0.02, 0.22, t) * (1 - smoothstep(0.32, 0.45, t));
    const thrust = smoothstep(0.38, 0.56, t) * (1 - smoothstep(0.74, 1, t));
    const stance = Math.max(pry, thrust);
    out.spinePitch = lerp(out.spinePitch, 28 * pry + 24 * thrust, stance);
    out.spineYaw = lerp(out.spineYaw, -18 * pry + 6 * thrust, stance);
    out.pelvisPitch = lerp(out.pelvisPitch, 14 * pry + 12 * thrust, stance);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 48 * pry + 98 * thrust, stance);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 56 * pry + 98 * thrust, stance);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 26 * pry + 8 * thrust, stance);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 26 * pry + 8 * thrust, stance);
    out.leftElbow = lerp(out.leftElbow, 72 * pry + 10 * thrust, stance);
    out.rightElbow = lerp(out.rightElbow, 68 * pry + 10 * thrust, stance);
    out.fingerCurl = lerp(out.fingerCurl, 56 * pry + 16 * thrust, stance);
    out.leftHipPitch = lerp(out.leftHipPitch, 58 * pry + 50 * thrust, bell);
    out.leftKnee = lerp(out.leftKnee, 78 * pry + 64 * thrust, bell);
    out.rightHipPitch = lerp(out.rightHipPitch, 32 * pry - 26 * thrust, bell);
    out.rightKnee = lerp(out.rightKnee, 62 * pry + 32 * thrust, bell);
  } else if (element === "fire") {
    const gather = clamp01(t / 0.45) * (1 - smoothstep(0.45, 0.72, t));
    const hurl = smoothstep(0.42, 0.7, t) * (1 - smoothstep(0.75, 1, t));
    out.spinePitch = lerp(out.spinePitch, -10 * gather + 24 * hurl, bell);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 54 * gather + 98 * hurl, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 54 * gather + 104 * hurl, bell);
    out.leftElbow = lerp(out.leftElbow, 88 * gather + 12 * hurl, bell);
    out.rightElbow = lerp(out.rightElbow, 88 * gather + 12 * hurl, bell);
    out.fingerCurl = lerp(out.fingerCurl, 46 * gather + 14 * hurl, bell);
  } else if (element === "water") {
    out.spinePitch = lerp(out.spinePitch, 14, bell);
    out.spineYaw = lerp(out.spineYaw, -24 + t * 48, bell);
    out.leftShoulderPitch = lerp(out.leftShoulderPitch, 86, bell);
    out.rightShoulderPitch = lerp(out.rightShoulderPitch, 102, bell);
    out.leftShoulderRoll = lerp(out.leftShoulderRoll, 26, bell);
    out.rightShoulderRoll = lerp(out.rightShoulderRoll, 20, bell);
    out.leftElbow = lerp(out.leftElbow, 36, bell);
    out.rightElbow = lerp(out.rightElbow, 28, bell);
    out.fingerCurl = lerp(out.fingerCurl, 14, bell);
  }
}
function getMeleeStepDuration(element, kind, step) {
  const s = Math.max(0, Math.min(2, step));
  if (element === "fire") {
    return kind === "punch" ? [0.4, 0.45, 0.58][s] : [0.44, 0.5, 0.64][s];
  }
  if (element === "air") {
    return kind === "punch" ? [0.41, 0.46, 0.58][s] : [0.45, 0.52, 0.64][s];
  }
  if (element === "water") {
    return kind === "punch" ? [0.44, 0.49, 0.6][s] : [0.48, 0.54, 0.64][s];
  }
  return kind === "punch" ? [0.45, 0.5, 0.64][s] : [0.49, 0.55, 0.68][s];
}
const PUNCH_STRIKE_META = {
  earth: [
    { activeLimb: "leftHand", hitStart: 0.3, hitEnd: 0.54, impactStyle: "jab_head", reachMul: 1, stepInSpeed: 3.4 },
    { activeLimb: "rightHand", hitStart: 0.31, hitEnd: 0.55, impactStyle: "hook_right", reachMul: 1.06, stepInSpeed: 4.1 },
    { activeLimb: "bothHands", hitStart: 0.34, hitEnd: 0.58, impactStyle: "gut_kick", reachMul: 1.12, stepInSpeed: 4.6 }
  ],
  fire: [
    { activeLimb: "leftHand", hitStart: 0.28, hitEnd: 0.52, impactStyle: "jab_head", reachMul: 1.02, stepInSpeed: 3.8 },
    { activeLimb: "rightHand", hitStart: 0.3, hitEnd: 0.55, impactStyle: "hook_right", reachMul: 1.08, stepInSpeed: 4.5 },
    { activeLimb: "rightHand", hitStart: 0.36, hitEnd: 0.62, impactStyle: "hook_left", reachMul: 1.16, stepInSpeed: 5 }
  ],
  air: [
    { activeLimb: "leftHand", hitStart: 0.29, hitEnd: 0.53, impactStyle: "jab_head", reachMul: 1.04, stepInSpeed: 3.9 },
    { activeLimb: "rightHand", hitStart: 0.32, hitEnd: 0.58, impactStyle: "hook_left", reachMul: 1.1, stepInSpeed: 4.4 },
    { activeLimb: "bothHands", hitStart: 0.35, hitEnd: 0.6, impactStyle: "uppercut", reachMul: 1.14, stepInSpeed: 4.8 }
  ],
  water: [
    { activeLimb: "leftHand", hitStart: 0.3, hitEnd: 0.54, impactStyle: "jab_head", reachMul: 1, stepInSpeed: 3.5 },
    { activeLimb: "rightHand", hitStart: 0.31, hitEnd: 0.56, impactStyle: "hook_right", reachMul: 1.06, stepInSpeed: 4 },
    { activeLimb: "bothHands", hitStart: 0.33, hitEnd: 0.58, impactStyle: "gut_kick", reachMul: 1.12, stepInSpeed: 4.4 }
  ]
};
const KICK_STRIKE_META = {
  earth: [
    { activeLimb: "rightBoot", hitStart: 0.31, hitEnd: 0.55, impactStyle: "gut_kick", reachMul: 1.06, stepInSpeed: 3.4 },
    { activeLimb: "leftBoot", hitStart: 0.32, hitEnd: 0.56, impactStyle: "gut_kick", reachMul: 1.12, stepInSpeed: 4 },
    { activeLimb: "rightBoot", hitStart: 0.36, hitEnd: 0.6, impactStyle: "uppercut", reachMul: 1.16, stepInSpeed: 4.4 }
  ],
  fire: [
    { activeLimb: "rightBoot", hitStart: 0.29, hitEnd: 0.53, impactStyle: "gut_kick", reachMul: 1.08, stepInSpeed: 3.8 },
    { activeLimb: "leftBoot", hitStart: 0.31, hitEnd: 0.56, impactStyle: "hook_left", reachMul: 1.14, stepInSpeed: 4.3 },
    { activeLimb: "rightBoot", hitStart: 0.36, hitEnd: 0.62, impactStyle: "hook_right", reachMul: 1.2, stepInSpeed: 4.8 }
  ],
  air: [
    { activeLimb: "rightBoot", hitStart: 0.29, hitEnd: 0.54, impactStyle: "hook_right", reachMul: 1.08, stepInSpeed: 3.8 },
    { activeLimb: "leftBoot", hitStart: 0.33, hitEnd: 0.58, impactStyle: "hook_left", reachMul: 1.14, stepInSpeed: 4.2 },
    { activeLimb: "rightBoot", hitStart: 0.36, hitEnd: 0.62, impactStyle: "hook_right", reachMul: 1.2, stepInSpeed: 4.7 }
  ],
  water: [
    { activeLimb: "rightBoot", hitStart: 0.3, hitEnd: 0.54, impactStyle: "gut_kick", reachMul: 1.06, stepInSpeed: 3.5 },
    { activeLimb: "leftBoot", hitStart: 0.32, hitEnd: 0.56, impactStyle: "hook_left", reachMul: 1.12, stepInSpeed: 4 },
    { activeLimb: "rightBoot", hitStart: 0.35, hitEnd: 0.6, impactStyle: "uppercut", reachMul: 1.16, stepInSpeed: 4.5 }
  ]
};
function getMeleeStrikeMeta(element, kind, step) {
  const s = Math.max(0, Math.min(2, step));
  return kind === "punch" ? PUNCH_STRIKE_META[element][s] : KICK_STRIKE_META[element][s];
}
function buildPunchTrack(base, side, opts) {
  const curl = opts.openPalm ? 6 : 88;
  const sPitch = opts.strikePitch ?? 96;
  const sRoll = opts.strikeRoll ?? 6;
  const lPitch = opts.loadPitch ?? -22;
  const boost = opts.lungeBoost ?? 2.4;
  const spin = opts.spinDeg ?? 0;
  if (side === "both") {
    return [
      { t: 0, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: 0, angles: base },
      {
        t: 0.16,
        verticalLift: 0,
        forwardSpeedBoost: 0.4,
        spinYawDeg: spin * 0.1,
        angles: makePose({
          ...base,
          neckPitch: 8,
          neckYaw: 0,
          spinePitch: -6,
          spineYaw: 0,
          pelvisPitch: 6,
          pelvisYaw: 0,
          leftShoulderPitch: lPitch,
          leftShoulderRoll: 24,
          leftShoulderYaw: -18,
          leftElbow: 118,
          rightShoulderPitch: lPitch,
          rightShoulderRoll: 24,
          rightShoulderYaw: -18,
          rightElbow: 118,
          fingerCurl: curl,
          leftHipPitch: 42,
          leftKnee: 64,
          leftAnkle: 16,
          rightHipPitch: 18,
          rightKnee: 52,
          rightAnkle: 8
        })
      },
      {
        t: 0.27,
        verticalLift: 0,
        forwardSpeedBoost: 1.4,
        spinYawDeg: spin * 0.45,
        angles: makePose({
          ...base,
          neckPitch: 6,
          neckYaw: 0,
          spinePitch: -2,
          spineYaw: 0,
          pelvisPitch: 8,
          pelvisYaw: 0,
          leftShoulderPitch: lPitch + 14,
          leftShoulderRoll: 22,
          leftShoulderYaw: -22,
          leftElbow: 122,
          rightShoulderPitch: lPitch + 14,
          rightShoulderRoll: 22,
          rightShoulderYaw: -22,
          rightElbow: 122,
          fingerCurl: curl,
          leftHipPitch: 48,
          leftKnee: 72,
          leftAnkle: 18,
          rightHipPitch: 12,
          rightKnee: 46
        })
      },
      {
        t: 0.41,
        verticalLift: 0,
        forwardSpeedBoost: boost,
        spinYawDeg: spin * 0.92,
        angles: makePose({
          ...base,
          neckPitch: 4,
          neckYaw: 0,
          spinePitch: opts.uppercutPitch ?? 26,
          spineYaw: 0,
          pelvisPitch: 12,
          pelvisYaw: 0,
          leftShoulderPitch: sPitch,
          leftShoulderRoll: sRoll,
          leftShoulderYaw: 18,
          leftElbow: 6,
          rightShoulderPitch: sPitch,
          rightShoulderRoll: sRoll,
          rightShoulderYaw: 18,
          rightElbow: 6,
          fingerCurl: curl,
          leftHipPitch: 50,
          leftKnee: 58,
          leftAnkle: 14,
          rightHipPitch: -24,
          rightKnee: 16,
          rightAnkle: -18
        })
      },
      {
        t: 0.52,
        verticalLift: 0,
        forwardSpeedBoost: boost * 0.3,
        spinYawDeg: spin,
        angles: makePose({
          ...base,
          neckPitch: 5,
          neckYaw: 0,
          spinePitch: (opts.uppercutPitch ?? 26) - 4,
          spineYaw: 0,
          pelvisPitch: 10,
          pelvisYaw: 0,
          leftShoulderPitch: sPitch - 4,
          leftShoulderRoll: sRoll + 2,
          leftShoulderYaw: 16,
          leftElbow: 10,
          rightShoulderPitch: sPitch - 4,
          rightShoulderRoll: sRoll + 2,
          rightShoulderYaw: 16,
          rightElbow: 10,
          fingerCurl: curl,
          leftHipPitch: 46,
          leftKnee: 54,
          rightHipPitch: -20,
          rightKnee: 20,
          rightAnkle: -14
        })
      },
      {
        t: 0.74,
        verticalLift: 0,
        forwardSpeedBoost: 0,
        spinYawDeg: spin,
        angles: makePose({
          ...base,
          spinePitch: 12,
          leftShoulderPitch: 24,
          leftShoulderRoll: 16,
          leftElbow: 112,
          rightShoulderPitch: 24,
          rightShoulderRoll: 16,
          rightElbow: 112,
          fingerCurl: curl,
          leftHipPitch: 34,
          leftKnee: 44,
          rightHipPitch: -8,
          rightKnee: 32
        })
      },
      { t: 1, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: spin, angles: base }
    ];
  }
  const isLeft = side === "left";
  const yawLoad = isLeft ? Math.abs(opts.loadYaw) : -Math.abs(opts.loadYaw);
  const yawStrike = isLeft ? -Math.abs(opts.strikeYaw) : Math.abs(opts.strikeYaw);
  const atkPrefix = isLeft ? "left" : "right";
  const grdPrefix = isLeft ? "right" : "left";
  const loadPitchKey = `${atkPrefix}ShoulderPitch`;
  const loadRollKey = `${atkPrefix}ShoulderRoll`;
  const loadYawKey = `${atkPrefix}ShoulderYaw`;
  const loadElbowKey = `${atkPrefix}Elbow`;
  const grdPitchKey = `${grdPrefix}ShoulderPitch`;
  const grdRollKey = `${grdPrefix}ShoulderRoll`;
  const grdYawKey = `${grdPrefix}ShoulderYaw`;
  const grdElbowKey = `${grdPrefix}Elbow`;
  return [
    { t: 0, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: 0, angles: base },
    {
      // 0.14: Weight drop & shoulder/hip windup load
      t: 0.14,
      verticalLift: 0,
      forwardSpeedBoost: 0.35,
      spinYawDeg: spin * 0.12,
      angles: makePose({
        ...base,
        neckPitch: 6,
        neckYaw: -yawLoad * 0.7,
        spinePitch: 12,
        spineYaw: yawLoad * 0.85,
        pelvisPitch: 7,
        pelvisYaw: yawLoad * 0.75,
        [loadPitchKey]: lPitch * 0.75,
        [loadRollKey]: 18,
        [loadYawKey]: -14,
        [loadElbowKey]: 116,
        [grdPitchKey]: 56,
        [grdRollKey]: 14,
        [grdYawKey]: -24,
        [grdElbowKey]: 92,
        fingerCurl: curl,
        leftHipPitch: isLeft ? 28 : 38,
        leftKnee: 46,
        rightHipPitch: isLeft ? 18 : -10,
        rightKnee: 42
      })
    },
    {
      // 0.25: FULL CHAMBER — coiled fist pulled back behind ribs, chin tucked, front hand guarding
      t: 0.25,
      verticalLift: 0,
      forwardSpeedBoost: 1.5,
      spinYawDeg: spin * 0.42,
      angles: makePose({
        ...base,
        neckPitch: 7,
        neckYaw: -yawLoad * 0.9,
        spinePitch: 14,
        spineYaw: yawLoad,
        pelvisPitch: 8,
        pelvisYaw: yawLoad * 0.85,
        [loadPitchKey]: lPitch,
        [loadRollKey]: 18,
        [loadYawKey]: -18,
        [loadElbowKey]: 122,
        [grdPitchKey]: 64,
        [grdRollKey]: 12,
        [grdYawKey]: -28,
        [grdElbowKey]: 96,
        fingerCurl: curl,
        leftHipPitch: isLeft ? 24 : 42,
        leftKnee: 52,
        leftAnkle: 12,
        rightHipPitch: isLeft ? 22 : -16,
        rightKnee: 46,
        rightAnkle: isLeft ? 10 : -12
      })
    },
    {
      // 0.39: EXPLOSIVE SNAP STRIKE — hips/spine whip through, fist shoots straight/hooked, guard fist snaps tight to ribs/chin!
      t: 0.39,
      verticalLift: 0,
      forwardSpeedBoost: boost,
      spinYawDeg: spin * 0.9,
      angles: makePose({
        ...base,
        neckPitch: 5,
        neckYaw: -yawStrike * 0.78,
        spinePitch: 16,
        spineYaw: yawStrike,
        spineRoll: isLeft ? 6 : -6,
        pelvisPitch: 9,
        pelvisYaw: yawStrike * 0.65,
        [loadPitchKey]: sPitch,
        [loadRollKey]: sRoll,
        [loadYawKey]: sRoll > 28 ? 22 : 28,
        [loadElbowKey]: sRoll > 28 ? 64 : 5,
        [grdPitchKey]: 14,
        [grdRollKey]: 16,
        [grdYawKey]: -16,
        [grdElbowKey]: 118,
        fingerCurl: curl,
        leftHipPitch: isLeft ? 44 : 34,
        leftKnee: isLeft ? 50 : 38,
        leftAnkle: 14,
        rightHipPitch: isLeft ? -24 : 26,
        rightKnee: isLeft ? 18 : 34,
        rightAnkle: isLeft ? -20 : 10
      })
    },
    {
      // 0.50: IMPACT DRIVE-THROUGH — full shoulder protraction holding extension at target surface
      t: 0.5,
      verticalLift: 0,
      forwardSpeedBoost: boost * 0.28,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: 5,
        neckYaw: -yawStrike * 0.72,
        spinePitch: 15,
        spineYaw: yawStrike * 0.92,
        spineRoll: isLeft ? 4 : -4,
        pelvisPitch: 8,
        pelvisYaw: yawStrike * 0.58,
        [loadPitchKey]: sPitch - 3,
        [loadRollKey]: sRoll,
        [loadYawKey]: sRoll > 28 ? 18 : 24,
        [loadElbowKey]: sRoll > 28 ? 68 : 9,
        [grdPitchKey]: 18,
        [grdRollKey]: 16,
        [grdYawKey]: -16,
        [grdElbowKey]: 114,
        fingerCurl: curl,
        leftHipPitch: isLeft ? 40 : 32,
        leftKnee: isLeft ? 46 : 36,
        rightHipPitch: isLeft ? -20 : 24,
        rightKnee: isLeft ? 20 : 32,
        rightAnkle: isLeft ? -16 : 8
      })
    },
    {
      // 0.72: SNAP RECOIL — fist snaps rapidly back to protective guard near jaw/ribs!
      t: 0.72,
      verticalLift: 0,
      forwardSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: 4,
        neckYaw: -yawStrike * 0.3,
        spinePitch: 10,
        spineYaw: yawStrike * 0.25,
        pelvisPitch: 6,
        pelvisYaw: yawStrike * 0.15,
        [loadPitchKey]: 36,
        [loadRollKey]: 16,
        [loadYawKey]: -18,
        [loadElbowKey]: 114,
        [grdPitchKey]: 38,
        [grdRollKey]: 16,
        [grdYawKey]: -18,
        [grdElbowKey]: 96,
        fingerCurl: curl,
        leftHipPitch: 28,
        leftKnee: 38,
        rightHipPitch: -8,
        rightKnee: 28
      })
    },
    { t: 1, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: spin, angles: base }
  ];
}
function buildKickTrack(base, side, style, opts) {
  const isLeft = side === "left";
  const curl = opts.openPalm ? 8 : 78;
  const boost = opts.lungeBoost ?? 2.2;
  const spin = opts.spinDeg ?? 0;
  const lift = opts.hopLift ?? 0;
  const kHipPitch = isLeft ? "leftHipPitch" : "rightHipPitch";
  const kHipRoll = isLeft ? "leftHipRoll" : "rightHipRoll";
  const kHipYaw = isLeft ? "leftHipYaw" : "rightHipYaw";
  const kKnee = isLeft ? "leftKnee" : "rightKnee";
  const kAnkle = isLeft ? "leftAnkle" : "rightAnkle";
  const sHipPitch = isLeft ? "rightHipPitch" : "leftHipPitch";
  const sHipYaw = isLeft ? "rightHipYaw" : "leftHipYaw";
  const sKnee = isLeft ? "rightKnee" : "leftKnee";
  const counterRoll = isLeft ? -26 : 26;
  const pivotPelvisYaw = style === "roundhouse" || style === "side" ? isLeft ? -44 : 44 : style === "crescent" ? isLeft ? -30 : 30 : isLeft ? -14 : 14;
  const counterSpineYaw = style === "roundhouse" || style === "side" ? isLeft ? 24 : -24 : isLeft ? 12 : -12;
  const kickHipRoll = style === "roundhouse" || style === "side" ? 42 : style === "crescent" ? 26 : 6;
  const kickHipYaw = style === "crescent" ? -18 : style === "side" ? 10 : 4;
  const peakHipPitch = style === "axe" ? 116 : style === "front" ? 94 : 88;
  const ankleStrike = style === "front" || style === "roundhouse" ? -22 : 16;
  return [
    { t: 0, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: 0, angles: base },
    {
      // 0.14: Shift weight onto planted leg & turn supporting foot while drawing kicking knee up
      t: 0.14,
      verticalLift: lift * 0.25,
      forwardSpeedBoost: 0.45,
      spinYawDeg: spin * 0.12,
      angles: makePose({
        ...base,
        neckPitch: 2,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.4,
        spinePitch: 6,
        spineYaw: counterSpineYaw * 0.4,
        spineRoll: counterRoll * 0.35,
        pelvisYaw: pivotPelvisYaw * 0.45,
        [sHipPitch]: 16,
        [sHipYaw]: 10,
        [sKnee]: 30,
        [kHipPitch]: 60,
        [kHipRoll]: kickHipRoll * 0.42,
        [kKnee]: 110,
        [kAnkle]: -12,
        leftShoulderPitch: 44,
        leftShoulderRoll: 16,
        leftShoulderYaw: -20,
        leftElbow: 96,
        rightShoulderPitch: 40,
        rightShoulderRoll: 16,
        rightShoulderYaw: -20,
        rightElbow: 100,
        fingerCurl: curl
      })
    },
    {
      // 0.26: FULL CHAMBER — knee snapped high (`98°`), heel tucked tight (`120°`), pelvis opened cleanly!
      t: 0.26,
      verticalLift: lift * 0.72,
      forwardSpeedBoost: 1.4,
      spinYawDeg: spin * 0.42,
      angles: makePose({
        ...base,
        neckPitch: -4,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.8,
        spinePitch: style === "axe" ? -12 : -8,
        spineYaw: counterSpineYaw * 0.8,
        spineRoll: counterRoll * 0.75,
        pelvisPitch: -6,
        pelvisYaw: pivotPelvisYaw * 0.88,
        [sHipPitch]: 14,
        [sHipYaw]: 18,
        [sKnee]: 26,
        [kHipPitch]: style === "axe" ? 116 : 98,
        [kHipRoll]: kickHipRoll * 0.78,
        [kHipYaw]: kickHipYaw * 0.5,
        [kKnee]: style === "axe" ? 32 : 118,
        [kAnkle]: 12,
        leftShoulderPitch: 48,
        leftShoulderRoll: 18,
        leftShoulderYaw: -22,
        leftElbow: 100,
        rightShoulderPitch: 42,
        rightShoulderRoll: 18,
        rightShoulderYaw: -22,
        rightElbow: 104,
        fingerCurl: curl
      })
    },
    {
      // 0.40: EXPLOSIVE SNAP EXTENSION — knee whips straight (`6°`), foot fires dead-center at target!
      t: 0.4,
      verticalLift: lift,
      forwardSpeedBoost: boost,
      spinYawDeg: spin * 0.92,
      angles: makePose({
        ...base,
        neckPitch: style === "axe" ? 8 : -10,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw),
        spinePitch: style === "axe" ? 18 : -16,
        spineYaw: counterSpineYaw,
        spineRoll: counterRoll,
        pelvisPitch: style === "axe" ? 6 : -10,
        pelvisYaw: pivotPelvisYaw,
        [sHipPitch]: 12,
        [sHipYaw]: 20,
        [sKnee]: 20,
        [kHipPitch]: style === "axe" ? 42 : peakHipPitch,
        [kHipRoll]: kickHipRoll,
        [kHipYaw]: kickHipYaw,
        [kKnee]: 6,
        [kAnkle]: ankleStrike,
        leftShoulderPitch: isLeft ? 20 : 54,
        leftShoulderRoll: 20,
        leftShoulderYaw: -18,
        leftElbow: 92,
        rightShoulderPitch: isLeft ? 54 : 20,
        rightShoulderRoll: 20,
        rightShoulderYaw: -18,
        rightElbow: 92,
        fingerCurl: curl
      })
    },
    {
      // 0.51: IMPACT DRIVE-THROUGH — full extension pushing force through target
      t: 0.51,
      verticalLift: lift * 0.88,
      forwardSpeedBoost: boost * 0.25,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: style === "axe" ? 10 : -8,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.92,
        spinePitch: style === "axe" ? 22 : -14,
        spineYaw: counterSpineYaw * 0.92,
        spineRoll: counterRoll * 0.92,
        pelvisPitch: style === "axe" ? 8 : -8,
        pelvisYaw: pivotPelvisYaw * 0.92,
        [sHipPitch]: 14,
        [sHipYaw]: 18,
        [sKnee]: 22,
        [kHipPitch]: style === "axe" ? 32 : peakHipPitch - 4,
        [kHipRoll]: kickHipRoll * 0.92,
        [kHipYaw]: kickHipYaw,
        [kKnee]: 10,
        [kAnkle]: ankleStrike,
        leftShoulderPitch: isLeft ? 24 : 50,
        leftShoulderRoll: 18,
        leftShoulderYaw: -18,
        leftElbow: 94,
        rightShoulderPitch: isLeft ? 50 : 24,
        rightShoulderRoll: 18,
        rightShoulderYaw: -18,
        rightElbow: 94,
        fingerCurl: curl
      })
    },
    {
      // 0.72: MANDATORY KNEE RE-CHAMBER — fold heel cleanly back behind knee BEFORE dropping foot!
      t: 0.72,
      verticalLift: lift * 0.28,
      forwardSpeedBoost: 0,
      spinYawDeg: spin,
      angles: makePose({
        ...base,
        neckPitch: 2,
        neckYaw: -(pivotPelvisYaw + counterSpineYaw) * 0.35,
        spinePitch: 6,
        spineYaw: counterSpineYaw * 0.35,
        spineRoll: counterRoll * 0.35,
        pelvisYaw: pivotPelvisYaw * 0.35,
        [sHipPitch]: 16,
        [sHipYaw]: 10,
        [sKnee]: 28,
        [kHipPitch]: 62,
        [kHipRoll]: kickHipRoll * 0.4,
        [kKnee]: 108,
        [kAnkle]: 4,
        leftShoulderPitch: 44,
        leftShoulderRoll: 16,
        leftShoulderYaw: -18,
        leftElbow: 92,
        rightShoulderPitch: 36,
        rightShoulderRoll: 18,
        rightShoulderYaw: -18,
        rightElbow: 98,
        fingerCurl: curl
      })
    },
    { t: 1, verticalLift: 0, forwardSpeedBoost: 0, spinYawDeg: spin, angles: base }
  ];
}
const EARTH_MELEE_PUNCH = [
  buildPunchTrack(NEUTRAL_POSE, "left", { loadYaw: 28, strikeYaw: 34, strikePitch: 94, strikeRoll: 6, loadPitch: -20, lungeBoost: 2.3 }),
  buildPunchTrack(NEUTRAL_POSE, "right", { loadYaw: 36, strikeYaw: 42, strikePitch: 96, strikeRoll: 8, loadPitch: -26, lungeBoost: 2.9 }),
  buildPunchTrack(NEUTRAL_POSE, "both", { loadYaw: 0, strikeYaw: 0, strikePitch: 98, strikeRoll: 12, loadPitch: 128, lungeBoost: 3.4, uppercutPitch: 26 })
];
const EARTH_MELEE_KICK = [
  buildKickTrack(NEUTRAL_POSE, "right", "front", { lungeBoost: 2.1 }),
  buildKickTrack(NEUTRAL_POSE, "left", "side", { lungeBoost: 2.6 }),
  buildKickTrack(NEUTRAL_POSE, "right", "axe", { lungeBoost: 3.1, hopLift: 0.26 })
];
const FIRE_MELEE_PUNCH = [
  buildPunchTrack(FIRE_NEUTRAL_POSE, "left", { loadYaw: 26, strikeYaw: 36, strikePitch: 96, strikeRoll: 5, loadPitch: -18, lungeBoost: 2.6 }),
  buildPunchTrack(FIRE_NEUTRAL_POSE, "right", { loadYaw: 38, strikeYaw: 44, strikePitch: 98, strikeRoll: 10, loadPitch: -28, lungeBoost: 3.2 }),
  buildPunchTrack(FIRE_NEUTRAL_POSE, "right", { loadYaw: 34, strikeYaw: 42, strikePitch: 92, strikeRoll: 48, loadPitch: -24, lungeBoost: 3.6, spinDeg: 360 })
];
const FIRE_MELEE_KICK = [
  buildKickTrack(FIRE_NEUTRAL_POSE, "right", "front", { lungeBoost: 2.4 }),
  buildKickTrack(FIRE_NEUTRAL_POSE, "left", "roundhouse", { lungeBoost: 2.8 }),
  buildKickTrack(FIRE_NEUTRAL_POSE, "right", "roundhouse", { lungeBoost: 3.5, spinDeg: 360, hopLift: 0.4 })
];
const AIR_MELEE_PUNCH = [
  buildPunchTrack(AIR_NEUTRAL_POSE, "left", { openPalm: true, loadYaw: 28, strikeYaw: 34, strikePitch: 96, strikeRoll: 8, loadPitch: -20, lungeBoost: 2.7 }),
  buildPunchTrack(AIR_NEUTRAL_POSE, "right", { openPalm: true, loadYaw: 34, strikeYaw: 44, strikePitch: 92, strikeRoll: 42, loadPitch: -24, lungeBoost: 3, spinDeg: 180 }),
  buildPunchTrack(AIR_NEUTRAL_POSE, "both", { openPalm: true, loadYaw: 0, strikeYaw: 0, strikePitch: 96, strikeRoll: 16, loadPitch: -22, lungeBoost: 3.4, spinDeg: 360 })
];
const AIR_MELEE_KICK = [
  buildKickTrack(AIR_NEUTRAL_POSE, "right", "crescent", { openPalm: true, lungeBoost: 2.4 }),
  buildKickTrack(AIR_NEUTRAL_POSE, "left", "roundhouse", { openPalm: true, lungeBoost: 2.7, spinDeg: -180 }),
  buildKickTrack(AIR_NEUTRAL_POSE, "right", "crescent", { openPalm: true, lungeBoost: 3.3, spinDeg: 360, hopLift: 0.44 })
];
const WATER_MELEE_PUNCH = [
  buildPunchTrack(WATER_NEUTRAL_POSE, "left", { openPalm: true, loadYaw: 26, strikeYaw: 30, strikePitch: 92, strikeRoll: 12, loadPitch: -18, lungeBoost: 2.2 }),
  buildPunchTrack(WATER_NEUTRAL_POSE, "right", { openPalm: true, loadYaw: 36, strikeYaw: 38, strikePitch: 92, strikeRoll: 24, loadPitch: -24, lungeBoost: 2.6 }),
  buildPunchTrack(WATER_NEUTRAL_POSE, "both", { openPalm: true, loadYaw: 0, strikeYaw: 0, strikePitch: 94, strikeRoll: 10, loadPitch: -18, lungeBoost: 3 })
];
const WATER_MELEE_KICK = [
  buildKickTrack(WATER_NEUTRAL_POSE, "right", "front", { openPalm: true, lungeBoost: 2.1 }),
  buildKickTrack(WATER_NEUTRAL_POSE, "left", "crescent", { openPalm: true, lungeBoost: 2.5 }),
  buildKickTrack(WATER_NEUTRAL_POSE, "right", "crescent", { openPalm: true, lungeBoost: 3.1, spinDeg: 360, hopLift: 0.24 })
];
const _meleeBuf = { ...NEUTRAL_POSE };
function applyMeleeComboPose(element, kind, step, progress, keepLowerBodyStance, out) {
  const t = clamp01(progress);
  const s = Math.max(0, Math.min(2, step));
  const tracks = kind === "punch" ? element === "fire" ? FIRE_MELEE_PUNCH : element === "air" ? AIR_MELEE_PUNCH : element === "water" ? WATER_MELEE_PUNCH : EARTH_MELEE_PUNCH : element === "fire" ? FIRE_MELEE_KICK : element === "air" ? AIR_MELEE_KICK : element === "water" ? WATER_MELEE_KICK : EARTH_MELEE_KICK;
  const track = tracks[s];
  const { verticalLift, forwardSpeedBoost, spinYawDeg } = evaluateActionTrack(track, t, _meleeBuf);
  const blend = smoothstep(0, 0.08, t) * (1 - smoothstep(0.88, 1, t));
  const upperOnly = keepLowerBodyStance && kind === "punch";
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const key = ANGLE_KEYS[i];
    if (upperOnly && (key.startsWith("leftHip") || key.startsWith("rightHip") || key.startsWith("leftKnee") || key.startsWith("rightKnee") || key.startsWith("leftAnkle") || key.startsWith("rightAnkle") || key === "pelvisPitch" || key === "pelvisRoll")) {
      continue;
    }
    out[key] = lerp(out[key], _meleeBuf[key], blend);
  }
  return {
    verticalLift: upperOnly ? 0 : verticalLift * blend,
    forwardSpeedBoost: keepLowerBodyStance ? 0 : forwardSpeedBoost * blend,
    spinYawDeg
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
  applyMeleeComboPose,
  applySpecialPose,
  applyTrapCastPose,
  applyTrapEarthOpenPose,
  applyTrappedVictimPose,
  computeGaitMetrics,
  computeLocomotionPose,
  getAttackDuration,
  getMeleeStepDuration,
  getMeleeStrikeMeta
};

================================================================================
