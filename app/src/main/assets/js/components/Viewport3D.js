import { jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import * as THREE from "../../vendor/three.js";
import { OrbitControls } from "../../vendor/three-orbit-controls.js";
import { AirbendingSystem } from "../three/airbending.js";
import { ArenaEnvironmentController } from "../three/arenaThemes.js";
import { SkyAtmosphereController } from "../three/skyAtmosphere.js";
import {
  aiOutputToControllerInput,
  ATTACK_BASE_ENERGY,
  CombatVfxSystem,
  createFighterCombatState,
  EnemyAIController,
  getMaxChargeHoldSeconds,
  MAX_CHARGE_EXTRA_ENERGY,
  resetFighterCombatState,
  resolveElementalCombat,
  resolveMeleeComboStrike,
  stepFighterBodyPhysics
} from "../three/combatPhysics.js";
import { EarthbendingSystem } from "../three/earthbending.js";
import { FirebendingSystem } from "../three/firebending.js";
import { applyJointAngles, createHumanRig } from "../three/humanModel.js";
import {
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
  applyTrappedVictimPose,
  applyVelocityLandingPose,
  computeGaitMetrics,
  computeLocomotionPose,
  getAttackDuration,
  getMeleeStepDuration,
  getMeleeStrikeMeta,
  NEUTRAL_POSE
} from "../three/poses.js";
import { createArenaThemeFloorPBRSet, createContactShadowTexture } from "../three/textures.js";
import { TrapSystem } from "../three/trapSystem.js";
import {
  PostEffectsController
} from "../three/postEffects.js";
import { WaterbendingSystem } from "../three/waterbending.js";
import { soundEngine } from "../audio/soundEngine.js";
import { getSplitPaneRects } from "./SplitScreenHud.js";
import { GAME_VERSION } from "../version.js";
import { seededRandom, setGameplaySeed } from "../utils/rng.js";
import { networkSession } from "../network/networkSession.js";
const FIXED_SIM_DT = 1 / 60;
function emitKinesisSfx(eventName, slot, element, intensity = 1) {
  try {
    window.KinesisSfx?.(eventName, { slot, element, intensity });
  } catch {
  }
}
const ALL_ELEMENTS = ["earth", "fire", "air", "water"];
const MAX_FIGHTERS = 4;
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _slotMoveDir = new THREE.Vector3();
const _dirToEnemy = new THREE.Vector3();
const _shoulderRight = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _duelLookAt = new THREE.Vector3(0, 1, 0);
const _playerCenter = new THREE.Vector3();
const _enemyCenter = new THREE.Vector3();
const _slotAimTargets = [
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3()
];
const _dodgeDirTmp = new THREE.Vector3();
const _dodgeLatTmp = new THREE.Vector3();
const _limbCurTmp = new THREE.Vector3();
const _limbAuxTmp = new THREE.Vector3();
const _camUpTmp = new THREE.Vector3(0, 1, 0);
const _soloForwardTmp = new THREE.Vector3();
const _solidWallsScratch = [];
const _trapCasterWallsScratch = [];
const _trapVictimWallsScratch = [];
const _incomingThreatOffenses = [];
const _focusCamForward = new THREE.Vector3();
const _focusCamRight = new THREE.Vector3();
const _velLeadTmp = new THREE.Vector3();
const _sharedDirTmp = new THREE.Vector3();
const _windVecTmp = new THREE.Vector2();
const _sunOffsetTmp = new THREE.Vector3();
const _fallBehindDir = new THREE.Vector3();
const _fallRightTmp = new THREE.Vector3();
const _fallFocusCam = new THREE.Vector3();
const _fallFocusLook = new THREE.Vector3();
const _postSubjects = Array.from({ length: 24 }, () => ({
  x: 0,
  y: 0,
  z: 0,
  radius: 1
}));
const _postOffensesScratch = [];
const _postWallsScratch = [];
const _splitRectScratch = Array.from(
  { length: 4 },
  () => ({ px: 0, glY: 0, pw: 2, ph: 2 })
);
const _spatialScratch = {
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  gainScale: 1,
  dopplerScale: 1
};
const _spatialVecTmp = { x: 0, y: 0, z: 0 };
const _spatialMovTmp = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
const _limbVelScratch = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
const _trigSpatialScratch = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gainScale: 1 };
const _rideSpatialScratch = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gainScale: 1 };
const _fighterSpatialScratch = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gainScale: 1 };
const _postSpatialScratch = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gainScale: 1 };
const _humanMoveDirs = [
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3()
];
const _slotCtrlMoveDirs = [
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3()
];
const _stepZeroDir = new THREE.Vector3(0, 0, 0);
const _evPosTmp = new THREE.Vector3();
const _evAimTmp = new THREE.Vector3();
const _evOffensesScratch = [];
const _zeroCtrlTemplate = {
  analog: { x: 0, y: 0 },
  jump: false,
  dodgeDir: 0,
  ascend: false,
  descend: false,
  triggerAttack: null,
  triggerMelee: null,
  triggerSpecial: false,
  triggerTrap: false,
  chargeType: null,
  charging: false,
  riding: "none",
  specialFlight: false,
  targetSlot: 1
};
const _renderAnglesTmp = {
  neckPitch: 0,
  neckYaw: 0,
  spinePitch: 0,
  spineYaw: 0,
  spineRoll: 0,
  leftShoulderPitch: 0,
  leftShoulderRoll: 0,
  leftShoulderYaw: 0,
  leftElbow: 0,
  rightShoulderPitch: 0,
  rightShoulderRoll: 0,
  rightShoulderYaw: 0,
  rightElbow: 0,
  fingerCurl: 0,
  leftWristPitch: 0,
  leftWristRoll: 0,
  leftWristYaw: 0,
  rightWristPitch: 0,
  rightWristRoll: 0,
  rightWristYaw: 0,
  leftFingerDelta: 0,
  rightFingerDelta: 0,
  clavicleBreath: 0,
  leftHipPitch: 0,
  leftHipRoll: 0,
  leftHipYaw: 0,
  leftKnee: 0,
  leftAnkle: 0,
  rightHipPitch: 0,
  rightHipRoll: 0,
  rightHipYaw: 0,
  rightKnee: 0,
  rightAnkle: 0,
  pelvisPitch: 0,
  pelvisRoll: 0,
  pelvisYaw: 0
};
function getLimbWorldPos(rig, limb, out) {
  if (limb === "leftHand") return rig.leftHandAnchor.getWorldPosition(out);
  if (limb === "rightHand") return rig.rightHandAnchor.getWorldPosition(out);
  if (limb === "leftBoot") return rig.leftBootAnchor.getWorldPosition(out);
  if (limb === "rightBoot") return rig.rightBootAnchor.getWorldPosition(out);
  rig.leftHandAnchor.getWorldPosition(out);
  rig.rightHandAnchor.getWorldPosition(_limbAuxTmp);
  return out.add(_limbAuxTmp).multiplyScalar(0.5);
}
function getElementAccentHex(el) {
  if (el === "fire") return 16347926;
  if (el === "air") return 8246268;
  if (el === "water") return 3718648;
  return 14251782;
}
function cloneAngles(a) {
  return { ...a };
}
function createZeroAngles() {
  return {
    neckPitch: 0,
    neckYaw: 0,
    spinePitch: 0,
    spineYaw: 0,
    spineRoll: 0,
    leftShoulderPitch: 0,
    leftShoulderRoll: 0,
    leftShoulderYaw: 0,
    leftElbow: 0,
    rightShoulderPitch: 0,
    rightShoulderRoll: 0,
    rightShoulderYaw: 0,
    rightElbow: 0,
    fingerCurl: 0,
    leftWristPitch: 0,
    leftWristRoll: 0,
    leftWristYaw: 0,
    rightWristPitch: 0,
    rightWristRoll: 0,
    rightWristYaw: 0,
    leftFingerDelta: 0,
    rightFingerDelta: 0,
    clavicleBreath: 0,
    leftHipPitch: 0,
    leftHipRoll: 0,
    leftHipYaw: 0,
    leftKnee: 0,
    leftAnkle: 0,
    rightHipPitch: 0,
    rightHipRoll: 0,
    rightHipYaw: 0,
    rightKnee: 0,
    rightAnkle: 0,
    pelvisPitch: 0,
    pelvisRoll: 0,
    pelvisYaw: 0
  };
}
const ANGLE_KEYS = Object.keys(NEUTRAL_POSE);
function stepHumanJoints(current, vel, target, baseFreq, dt, isCrispCombat, isAerialFree = false) {
  const stepDt = Math.min(dt, 0.025);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const k = ANGLE_KEYS[i];
    let freqScale = 1;
    let zeta = isCrispCombat ? 0.94 : 0.88;
    if (k === "spinePitch" || k === "spineYaw" || k === "spineRoll") {
      freqScale = isCrispCombat ? 0.8 : isAerialFree ? 0.72 : 0.76;
      zeta = isCrispCombat ? 0.78 : 0.74;
    } else if (k === "clavicleBreath") {
      freqScale = isCrispCombat ? 0.88 : 0.78;
      zeta = isCrispCombat ? 0.8 : 0.72;
    } else if (k === "neckPitch" || k === "neckYaw") {
      freqScale = isCrispCombat ? 0.86 : 0.78;
      zeta = isCrispCombat ? 0.82 : 0.76;
    } else if (k === "leftShoulderPitch" || k === "leftShoulderRoll" || k === "leftShoulderYaw" || k === "rightShoulderPitch" || k === "rightShoulderRoll" || k === "rightShoulderYaw") {
      freqScale = isCrispCombat ? 0.94 : isAerialFree ? 0.86 : 0.9;
      zeta = isCrispCombat ? 0.8 : 0.76;
    } else if (k === "leftWristPitch" || k === "leftWristRoll" || k === "leftWristYaw" || k === "rightWristPitch" || k === "rightWristRoll" || k === "rightWristYaw") {
      freqScale = isCrispCombat ? 1.24 : 1.04;
      zeta = isCrispCombat ? 0.76 : 0.62;
    } else if (k === "leftFingerDelta" || k === "rightFingerDelta" || k === "fingerCurl") {
      freqScale = isCrispCombat ? 1.18 : 1;
      zeta = isCrispCombat ? 0.82 : 0.7;
    } else if (k === "leftElbow" || k === "rightElbow") {
      freqScale = isCrispCombat ? 1.12 : 0.96;
      zeta = isCrispCombat ? 0.85 : 0.72;
    } else {
      freqScale = isCrispCombat ? 1.12 : isAerialFree ? 0.94 : 1.05;
      zeta = isCrispCombat ? 0.9 : isAerialFree ? 0.8 : 0.86;
    }
    const w = baseFreq * freqScale;
    const stiffness = w * w;
    const damping = 2 * zeta * w;
    const displacement = target[k] - current[k];
    let v = vel[k] + (displacement * stiffness - vel[k] * damping) * stepDt;
    if (v > 1400) v = 1400;
    else if (v < -1400) v = -1400;
    vel[k] = v;
    current[k] += v * stepDt;
  }
}
function shortestAngleDiff(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}
function createFighterSim(x, z, heading) {
  return {
    pos: new THREE.Vector3(x, 0, z),
    velX: 0,
    velY: 0,
    velZ: 0,
    heading,
    gaitPhase: 0,
    smoothedMag: 0,
    smoothedHeadingVel: 0,
    prevSpeedMs: 0,
    accelLean: 0,
    brakeIntensity: 0,
    brakeSide: 1,
    brakeVelX: 0,
    brakeVelZ: 0,
    brakeFxCooldown: 0,
    sprintHoldTime: 0,
    sprintHoldBlend: 0,
    sprintRefDirX: Math.sin(heading),
    sprintRefDirZ: Math.cos(heading),
    sprintBurstDone: false,
    sprintVfxAcc: 0,
    landingCompression: 0,
    jumpY: 0,
    jumpVy: 0,
    airVelX: 0,
    airVelZ: 0,
    isAirborne: false,
    airJumpsUsed: 0,
    flipActive: false,
    flipElapsed: 0,
    dodgeActive: false,
    dodgeDir: 1,
    dodgeElapsed: 0,
    dodgeCooldown: 0,
    dodgeMoveVec: new THREE.Vector3(),
    currentRideLift: 0,
    rockRideBlend: 0,
    wasNormalRide: false,
    flightAlt: 0,
    flightVy: 0,
    flightTakeoffTarget: 0,
    wasSpecialFlight: false,
    activeAttack: null,
    attackElapsed: 0,
    attackAimYawOffset: 0,
    rootAimDeg: 0,
    chargingType: null,
    chargeElapsed: 0,
    chargeLevel: 0,
    pendingDodgeAttack: null,
    specialCooldown: 0,
    specialPoseTimer: 0,
    earthRiseAnimTimer: 0,
    earthCatchFalling: false,
    fallTime: 0,
    fallMaxAlt: 0,
    fallDiveBlend: 0,
    fallCamFocus: 0,
    superheroLandTimer: 0,
    jumpLaunchSpeed: 0,
    landAnimTimer: 0,
    landAnimDur: 0.54,
    landAnimVariant: 0,
    landAnimIntensity: 1,
    landAnimCounter: 0,
    landSlideVelX: 0,
    landSlideVelZ: 0,
    meleeKind: null,
    meleeComboStep: 0,
    meleeVariant: 0,
    lastMeleeKind: null,
    meleeElapsed: 0,
    meleeDuration: 0.44,
    meleeComboWindow: 0,
    meleeHitDone: false,
    meleeLimbPrimed: false,
    meleeLimbPos: new THREE.Vector3(),
    meleePrevLimbPos: new THREE.Vector3(),
    meleeTrailAcc: 0,
    bufferedMelee: null,
    currentAngles: cloneAngles(NEUTRAL_POSE),
    targetAngles: cloneAngles(NEUTRAL_POSE),
    jointVelocities: createZeroAngles(),
    combat: createFighterCombatState()
  };
}
function resetFighterSim(f, x, z, heading) {
  f.pos.set(x, 0, z);
  f.heading = heading;
  f.gaitPhase = 0;
  f.smoothedMag = 0;
  f.smoothedHeadingVel = 0;
  f.prevSpeedMs = 0;
  f.accelLean = 0;
  f.brakeIntensity = 0;
  f.brakeSide = 1;
  f.brakeVelX = 0;
  f.brakeVelZ = 0;
  f.brakeFxCooldown = 0;
  f.sprintHoldTime = 0;
  f.sprintHoldBlend = 0;
  f.sprintRefDirX = Math.sin(heading);
  f.sprintRefDirZ = Math.cos(heading);
  f.sprintBurstDone = false;
  f.sprintVfxAcc = 0;
  f.landingCompression = 0;
  f.jumpY = 0;
  f.jumpVy = 0;
  f.airVelX = 0;
  f.airVelZ = 0;
  f.isAirborne = false;
  f.airJumpsUsed = 0;
  f.flipActive = false;
  f.flipElapsed = 0;
  f.dodgeActive = false;
  f.dodgeDir = 1;
  f.dodgeElapsed = 0;
  f.dodgeCooldown = 0;
  f.dodgeMoveVec.set(0, 0, 0);
  f.currentRideLift = 0;
  f.rockRideBlend = 0;
  f.wasNormalRide = false;
  f.flightAlt = 0;
  f.flightVy = 0;
  f.flightTakeoffTarget = 0;
  f.wasSpecialFlight = false;
  f.activeAttack = null;
  f.attackElapsed = 0;
  f.attackAimYawOffset = 0;
  f.rootAimDeg = 0;
  f.chargingType = null;
  f.chargeElapsed = 0;
  f.chargeLevel = 0;
  f.pendingDodgeAttack = null;
  f.specialCooldown = 0;
  f.specialPoseTimer = 0;
  f.earthRiseAnimTimer = 0;
  f.earthCatchFalling = false;
  f.fallTime = 0;
  f.fallMaxAlt = 0;
  f.fallDiveBlend = 0;
  f.fallCamFocus = 0;
  f.superheroLandTimer = 0;
  f.jumpLaunchSpeed = 0;
  f.landAnimTimer = 0;
  f.landAnimDur = 0.54;
  f.landAnimVariant = 0;
  f.landAnimIntensity = 1;
  f.landAnimCounter = 0;
  f.landSlideVelX = 0;
  f.landSlideVelZ = 0;
  f.meleeKind = null;
  f.meleeComboStep = 0;
  f.meleeVariant = 0;
  f.lastMeleeKind = null;
  f.meleeElapsed = 0;
  f.meleeDuration = 0.44;
  f.meleeComboWindow = 0;
  f.meleeHitDone = false;
  f.meleeLimbPrimed = false;
  f.meleeLimbPos.set(0, 0, 0);
  f.meleePrevLimbPos.set(0, 0, 0);
  f.meleeTrailAcc = 0;
  f.bufferedMelee = null;
  Object.assign(f.currentAngles, NEUTRAL_POSE);
  Object.assign(f.targetAngles, NEUTRAL_POSE);
  Object.assign(f.jointVelocities, createZeroAngles());
  resetFighterCombatState(f.combat);
}
const Viewport3D = ({
  mode,
  paused,
  menuPreview = false,
  cameraMode = "cinematic",
  arenaTheme = "training",
  timeOfDay = "day",
  weather = "clear",
  graphicsQuality = "high",
  motionBlurEnabled = false,
  motionBlurPercent = 60,
  focusBlurEnabled = false,
  focusBlurPercent = 65,
  element,
  enemyElement,
  difficulty = 1,
  battleConfig,
  analogStick,
  rideMode,
  jumpTrigger,
  ascendHeld,
  descendHeld,
  dodgeCommand,
  chargeBeginCommand,
  attackCommand,
  meleeCommand,
  specialCommand,
  trapCommand,
  switchFocusCommand,
  playerInputsRef,
  resetNonce,
  onCombinedAnalogChange,
  onAttackTriggered,
  onMeleeVisual,
  onChargeVisual,
  onExitRockRide,
  onDuelSnapshot,
  onExternalStartMatch,
  onExternalStopMatch
}) => {
  const mountRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const propsRef = useRef({
    mode,
    paused,
    menuPreview,
    cameraMode,
    arenaTheme,
    timeOfDay,
    weather,
    graphicsQuality,
    motionBlurEnabled,
    motionBlurPercent,
    focusBlurEnabled,
    focusBlurPercent,
    element,
    enemyElement,
    difficulty,
    battleConfig,
    analogStick,
    rideMode,
    ascendHeld,
    descendHeld,
    playerInputsRef,
    onCombinedAnalogChange,
    onAttackTriggered,
    onMeleeVisual,
    onChargeVisual,
    onExitRockRide,
    onDuelSnapshot,
    onExternalStartMatch,
    onExternalStopMatch
  });
  propsRef.current = {
    mode,
    paused,
    menuPreview,
    cameraMode,
    arenaTheme,
    timeOfDay,
    weather,
    graphicsQuality,
    motionBlurEnabled,
    motionBlurPercent,
    focusBlurEnabled,
    focusBlurPercent,
    element,
    enemyElement,
    difficulty,
    battleConfig,
    analogStick,
    rideMode,
    ascendHeld,
    descendHeld,
    playerInputsRef,
    onCombinedAnalogChange,
    onAttackTriggered,
    onMeleeVisual,
    onChargeVisual,
    onExitRockRide,
    onDuelSnapshot,
    onExternalStartMatch,
    onExternalStopMatch
  };
  const jumpQueuedRef = useRef(0);
  const prevJumpTriggerRef = useRef(jumpTrigger);
  if (jumpTrigger !== prevJumpTriggerRef.current) {
    prevJumpTriggerRef.current = jumpTrigger;
    jumpQueuedRef.current += 1;
  }
  const dodgeQueuedRef = useRef(0);
  const prevDodgeNonceRef = useRef(-1);
  if (dodgeCommand && dodgeCommand.nonce !== prevDodgeNonceRef.current) {
    prevDodgeNonceRef.current = dodgeCommand.nonce;
    dodgeQueuedRef.current = dodgeCommand.dir;
  }
  const pendingChargeBeginRef = useRef(null);
  const prevChargeBeginNonceRef = useRef(-1);
  if (chargeBeginCommand && chargeBeginCommand.nonce !== prevChargeBeginNonceRef.current) {
    prevChargeBeginNonceRef.current = chargeBeginCommand.nonce;
    pendingChargeBeginRef.current = chargeBeginCommand;
  }
  const queuedAttackRef = useRef(null);
  const prevAttackNonceRef = useRef(-1);
  if (attackCommand && attackCommand.nonce !== prevAttackNonceRef.current) {
    prevAttackNonceRef.current = attackCommand.nonce;
    queuedAttackRef.current = { type: attackCommand.type, charge: attackCommand.charge };
  }
  const queuedMeleeRef = useRef(null);
  const prevMeleeNonceRef = useRef(-1);
  if (meleeCommand && meleeCommand.nonce !== prevMeleeNonceRef.current) {
    prevMeleeNonceRef.current = meleeCommand.nonce;
    queuedMeleeRef.current = meleeCommand.kind;
  }
  const specialQueuedRef = useRef(0);
  const prevSpecialNonceRef = useRef(-1);
  if (specialCommand && specialCommand.nonce !== prevSpecialNonceRef.current) {
    prevSpecialNonceRef.current = specialCommand.nonce;
    specialQueuedRef.current += 1;
  }
  const trapQueuedRef = useRef(0);
  const prevTrapNonceRef = useRef(-1);
  if (trapCommand && trapCommand.nonce !== prevTrapNonceRef.current) {
    prevTrapNonceRef.current = trapCommand.nonce;
    trapQueuedRef.current += 1;
  }
  const switchFocusQueuedRef = useRef(0);
  const prevSwitchFocusNonceRef = useRef(-1);
  if (switchFocusCommand && switchFocusCommand.nonce !== prevSwitchFocusNonceRef.current) {
    prevSwitchFocusNonceRef.current = switchFocusCommand.nonce;
    switchFocusQueuedRef.current += 1;
  }
  const resetRequestedRef = useRef(false);
  const prevResetNonceRef = useRef(resetNonce);
  if (resetNonce !== prevResetNonceRef.current) {
    prevResetNonceRef.current = resetNonce;
    resetRequestedRef.current = true;
  }
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    soundEngine.init();
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) return true;
        const ext = probe.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance"
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: "default"
        });
      } catch {
        setContextLost(true);
        return;
      }
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);
    const postEffects = new PostEffectsController();
    const handleContextLost = (e) => {
      e.preventDefault();
      postEffects.invalidateHistory();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      postEffects.invalidateHistory();
      setContextLost(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    const scene = new THREE.Scene();
    const bgHex = 2502976;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 44e-4);
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(46, aspect, 0.2, 1200);
    camera.position.set(-4.2, 2.2, 5.2);
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 68;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.minPolarAngle = 0.08;
    controls.enablePan = false;
    controls.update();
    let duelCamYawOffset = 0;
    let duelCamPitchOffset = 0;
    const stableCombatDir = new THREE.Vector3(0, 0, 1);
    let dragPointerId = null;
    let dragLastX = 0;
    let dragLastY = 0;
    let dragSlotIdx = 0;
    let dragPaneRot = 0;
    const onCanvasPointerDown = (e) => {
      if (propsRef.current.mode === "solo") return;
      dragPointerId = e.pointerId;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragSlotIdx = 0;
      dragPaneRot = 0;
      if (propsRef.current.mode === "multiplayer" && (propsRef.current.battleConfig?.mpLayout ?? "split") === "split") {
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || window.innerWidth;
        const h = rect.height || window.innerHeight;
        const rxPct = (e.clientX - rect.left) / w * 100;
        const ryPct = (e.clientY - rect.top) / h * 100;
        let panes = slots.filter((s) => s.active && s.control !== "ai");
        if (panes.length === 0) panes = slots.filter((s) => s.active).slice(0, 2);
        const rects = getSplitPaneRects(panes.length, w < h);
        for (let idx = 0; idx < panes.length; idx++) {
          const r = rects[idx] ?? rects[0];
          if (rxPct >= r.leftPct && rxPct <= r.leftPct + r.widthPct && ryPct >= r.topPct && ryPct <= r.topPct + r.heightPct) {
            dragSlotIdx = panes[idx].index;
            dragPaneRot = r.rotDeg;
            break;
          }
        }
      }
    };
    const onCanvasPointerMove = (e) => {
      if (propsRef.current.mode === "solo" || dragPointerId !== e.pointerId) return;
      const rawDx = e.clientX - dragLastX;
      const rawDy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      let dx = rawDx;
      let dy = rawDy;
      if (dragPaneRot === 90) {
        dx = rawDy;
        dy = -rawDx;
      } else if (dragPaneRot === -90) {
        dx = -rawDy;
        dy = rawDx;
      } else if (dragPaneRot === 180) {
        dx = -rawDx;
        dy = -rawDy;
      }
      if (dragSlotIdx === 0) {
        duelCamYawOffset = THREE.MathUtils.clamp(duelCamYawOffset - dx * 55e-4, -1.05, 1.05);
        duelCamPitchOffset = THREE.MathUtils.clamp(duelCamPitchOffset + dy * 4e-3, -0.55, 0.85);
      } else if (slots[dragSlotIdx]) {
        slots[dragSlotIdx].camYawOffset = THREE.MathUtils.clamp(
          slots[dragSlotIdx].camYawOffset - dx * 55e-4,
          -1.05,
          1.05
        );
        slots[dragSlotIdx].camPitchOffset = THREE.MathUtils.clamp(
          slots[dragSlotIdx].camPitchOffset + dy * 4e-3,
          -0.55,
          0.85
        );
      }
    };
    const onCanvasPointerUp = (e) => {
      if (dragPointerId === e.pointerId) dragPointerId = null;
    };
    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    window.addEventListener("pointermove", onCanvasPointerMove);
    window.addEventListener("pointerup", onCanvasPointerUp);
    window.addEventListener("pointercancel", onCanvasPointerUp);
    const hemiLight = new THREE.HemisphereLight(12769012, 2828067, 1.05);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(16773600, 2.35);
    keyLight.position.set(4.4, 10.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 190;
    const d = 38;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -5e-4;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);
    const rimLight = new THREE.DirectionalLight(10207472, 1.18);
    rimLight.position.set(-4.2, 5.2, -5.4);
    scene.add(rimLight);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const skyAtmosphere = new SkyAtmosphereController(scene, maxAniso);
    const floorPBR = createArenaThemeFloorPBRSet("training", maxAniso);
    const floorGeo = new THREE.BufferGeometry();
    {
      const radialSegs = 20;
      const angularSegs = 144;
      const vertCount = 1 + radialSegs * angularSegs;
      const positions = new Float32Array(vertCount * 3);
      const normals = new Float32Array(vertCount * 3);
      const uvs = new Float32Array(vertCount * 2);
      const colors = new Float32Array(vertCount * 3);
      const uvSpan = 136;
      positions[0] = 0;
      positions[1] = 0;
      positions[2] = 0;
      normals[0] = 0;
      normals[1] = 1;
      normals[2] = 0;
      uvs[0] = 0.5;
      uvs[1] = 0.5;
      colors[0] = 1;
      colors[1] = 1;
      colors[2] = 1;
      for (let a = 0; a < angularSegs; a++) {
        const theta = a / angularSegs * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const outerR = 54.5 + 7.4 * Math.sin(theta * 3 + 0.45) + 4.6 * Math.cos(theta * 5 - 0.9) + 2.8 * Math.sin(theta * 7 + 1.7) + 1.9 * Math.cos(theta * 2 + 2.3);
        for (let rIdx = 1; rIdx <= radialSegs; rIdx++) {
          const frac = rIdx / radialSegs;
          const r = frac <= 0.72 ? frac / 0.72 * 42.2 : THREE.MathUtils.lerp(42.2, outerR, (frac - 0.72) / 0.28);
          const x = cosT * r;
          const z = sinT * r;
          const rimT = THREE.MathUtils.clamp((r - 42.2) / Math.max(1, outerR - 42.2), 0, 1);
          const slopeY = rimT > 0 ? -0.055 * (rimT * rimT * (3 - 2 * rimT)) + 0.08 * Math.sin(theta * 4 + r * 0.14) * Math.sin(rimT * Math.PI) : 0;
          const shade = 1 - 0.14 * (rimT * rimT);
          const vi = 1 + (rIdx - 1) * angularSegs + a;
          positions[vi * 3] = x;
          positions[vi * 3 + 1] = slopeY;
          positions[vi * 3 + 2] = z;
          normals[vi * 3] = 0;
          normals[vi * 3 + 1] = 1;
          normals[vi * 3 + 2] = 0;
          uvs[vi * 2] = x / uvSpan + 0.5;
          uvs[vi * 2 + 1] = z / uvSpan + 0.5;
          colors[vi * 3] = shade;
          colors[vi * 3 + 1] = shade;
          colors[vi * 3 + 2] = shade;
        }
      }
      const indices = [];
      for (let a = 0; a < angularSegs; a++) {
        const nextA = (a + 1) % angularSegs;
        indices.push(0, 1 + nextA, 1 + a);
      }
      for (let rIdx = 1; rIdx < radialSegs; rIdx++) {
        const ringStart = 1 + (rIdx - 1) * angularSegs;
        const nextRingStart = 1 + rIdx * angularSegs;
        for (let a = 0; a < angularSegs; a++) {
          const nextA = (a + 1) % angularSegs;
          const a0 = ringStart + a;
          const a1 = ringStart + nextA;
          const b0 = nextRingStart + a;
          const b1 = nextRingStart + nextA;
          indices.push(a0, a1, b1, a0, b1, b0);
        }
      }
      floorGeo.setIndex(indices);
      floorGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      floorGeo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      floorGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      floorGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      floorGeo.computeVertexNormals();
    }
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorPBR.map,
      bumpMap: floorPBR.bumpMap,
      bumpScale: 0.052,
      roughnessMap: floorPBR.roughnessMap,
      roughness: 1,
      metalness: 0.03,
      vertexColors: true
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    const curbGeo = new THREE.BufferGeometry();
    const curbMat = new THREE.MeshStandardMaterial({
      color: 4937062,
      roughness: 0.9,
      metalness: 0.06,
      visible: false
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 13662806,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      visible: false
    });
    const ringGeos = [];
    const arenaEnv = new ArenaEnvironmentController(scene, maxAniso, isSoftwareGl, floorPBR);
    const contactShadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(1.15, 1.15);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const focusReticleGeo = new THREE.RingGeometry(0.68, 0.82, 32);
    focusReticleGeo.rotateX(-Math.PI / 2);
    const focusReticleMat = new THREE.MeshBasicMaterial({
      color: 16765286,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const focusReticle = new THREE.Mesh(focusReticleGeo, focusReticleMat);
    focusReticle.visible = false;
    focusReticle.renderOrder = 2;
    scene.add(focusReticle);
    const slots = [];
    for (let i = 0; i < MAX_FIGHTERS; i++) {
      const shadowMat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65
      });
      const shadow = new THREE.Mesh(contactShadowGeo, shadowMat);
      shadow.position.y = 5e-3;
      shadow.visible = i < 2;
      scene.add(shadow);
      const rig = createHumanRig(maxAniso, i % 2 === 1);
      rig.root.visible = i < 2;
      scene.add(rig.root);
      const earth = new EarthbendingSystem(isSoftwareGl);
      const fire = new FirebendingSystem(isSoftwareGl, i === 0);
      const air = new AirbendingSystem();
      const water = new WaterbendingSystem(isSoftwareGl, i === 0);
      scene.add(earth.group, fire.group, air.group, water.group);
      const slotCam = i === 0 ? camera : new THREE.PerspectiveCamera(46, aspect, 0.2, 1200);
      slots.push({
        index: i,
        active: i < 2,
        visible: i < 2,
        team: i === 0 ? "A" : "B",
        control: i === 0 ? "p1" : "ai",
        element: i === 0 ? propsRef.current.element : i === 1 ? propsRef.current.enemyElement : "water",
        label: i === 0 ? "You" : `CPU ${i}`,
        sim: createFighterSim(0, 0, 0),
        rig,
        shadow,
        shadowMat,
        earth,
        fire,
        air,
        water,
        ai: new EnemyAIController(),
        cam: slotCam,
        camYawOffset: 0,
        camPitchOffset: 0,
        stableCombatDir: new THREE.Vector3(i % 2 === 0 ? 1 : -1, 0, i % 2 === 0 ? -1 : 1).normalize(),
        camLookAt: new THREE.Vector3(0, 1, 0),
        focusedTargetSlot: i === 0 ? 1 : 0,
        totalLift: 0,
        isChargingThisFrame: false,
        koCounted: false,
        despawnTimer: 0,
        waterRingSoundOn: false,
        waterPunchSoundOn: false,
        waterOctopusSoundOn: false,
        waterFreezeSoundOn: false,
        meleeSwingSoundPlayed: false,
        earthPunchSoundOn: false,
        airShotSoundOn: false,
        airTornadoSoundOn: false,
        airFlowShieldSoundOn: false,
        airVortexSoundOn: false,
        fireStreamSoundOn: false,
        fireBarrageSoundOn: false,
        fireShieldSoundOn: false,
        fireKickSoundOn: false,
        fireSpecialSoundOn: false,
        prevHp: 250,
        prevKo: false,
        prevReaction: "none",
        prevReactionAge: 0,
        jumpQueued: 0,
        dodgeQueued: 0,
        pendingChargeBegin: null,
        queuedAttack: null,
        queuedMelee: null,
        specialQueued: 0,
        trapQueued: 0,
        switchFocusQueued: 0,
        lastRefJumpNonce: 0,
        lastRefDodgeNonce: -1,
        lastRefChargeNonce: -1,
        lastRefAttackNonce: -1,
        lastRefMeleeNonce: -1,
        lastRefSpecialNonce: -1,
        lastRefTrapNonce: -1,
        lastRefSwitchFocusNonce: 0,
        prevGpButtons: [],
        gpRideHoldElapsed: 0,
        gpRideSpecialFired: false,
        gpChargeType: null,
        gpChargeStartMs: 0,
        gpRideMode: "none",
        remoteRideMode: "none",
        remoteCorrection: {
          active: false,
          x: 0,
          z: 0,
          heading: 0,
          timer: 0
        },
        renderPrevX: 0,
        renderPrevZ: 0,
        renderPrevHeading: 0,
        renderPrevLift: 0,
        renderPrevRootYaw: 0,
        renderPrevAngles: cloneAngles(NEUTRAL_POSE),
        renderX: 0,
        renderZ: 0,
        renderHeading: 0,
        renderLift: 0,
        hasRenderSnapshot: false,
        targetRootYaw: 0,
        lastKnockdownBlend: 0,
        lastSkipClamp: false,
        lastGroundClampWeight: 1,
        lastDynVelX: 0,
        lastDynVelY: 0,
        lastDynVelZ: 0,
        lastDynSpeedMs: 0,
        lastDynAirborne: false
      });
    }
    const combatVfx = new CombatVfxSystem(isSoftwareGl);
    scene.add(combatVfx.group);
    const trapSys = new TrapSystem(isSoftwareGl);
    scene.add(trapSys.group);
    let prevFireTrapStage = "idle";
    let prevTrapElement = null;
    let appliedGraphicsQuality = null;
    const applyGraphicsQuality = (q) => {
      appliedGraphicsQuality = q;
      const dprCap = q === "low" ? 0.85 : q === "medium" ? 1.25 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap));
      const enableShadows = !isSoftwareGl && q !== "low";
      renderer.shadowMap.enabled = enableShadows;
      keyLight.castShadow = enableShadows;
      if (enableShadows) {
        const shadowSize = q === "medium" ? 1024 : 2048;
        if (keyLight.shadow.mapSize.width !== shadowSize) {
          keyLight.shadow.mapSize.width = shadowSize;
          keyLight.shadow.mapSize.height = shadowSize;
          keyLight.shadow.map?.dispose();
          keyLight.shadow.map = null;
        }
      }
      renderer.shadowMap.needsUpdate = true;
      scene.environment = !isSoftwareGl && q !== "low" ? skyAtmosphere.getEnvironmentTexture() : null;
      skyAtmosphere.setQuality(q);
      combatVfx.setDensity(q === "low" ? 0.42 : q === "medium" ? 0.72 : 1);
    };
    applyGraphicsQuality(propsRef.current.graphicsQuality ?? "high");
    let appliedArenaTheme = null;
    let appliedTimeOfDay = null;
    let appliedWeather = null;
    let baseFogDensity = 22e-4;
    const applyAtmosphereState = (theme, tod, weather2) => {
      if (theme !== appliedArenaTheme) {
        appliedArenaTheme = theme;
        arenaEnv.applyTheme(theme, {
          floorMat,
          curbMat,
          ringMat
        });
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          slots[i].earth.setArenaTheme(theme);
          slots[i].water.setArenaTheme(theme);
          slots[i].fire.setArenaTheme(theme);
        }
      }
      appliedTimeOfDay = tod;
      appliedWeather = weather2;
      arenaEnv.setTimeOfDay(tod);
      skyAtmosphere.applyAtmosphere(theme, tod, weather2, {
        scene,
        renderer,
        hemiLight,
        keyLight,
        rimLight,
        floorMat
      });
      const look = skyAtmosphere.getLookState();
      const q = appliedGraphicsQuality ?? propsRef.current.graphicsQuality ?? "high";
      scene.environment = !isSoftwareGl && q !== "low" ? skyAtmosphere.getEnvironmentTexture() : null;
      scene.environmentIntensity = look.sceneEnvIntensity;
      arenaEnv.setAtmosphereLook(look.particleTint, look.particleOpacityMult);
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        slots[i].rig.setAtmosphereLook(look);
        slots[i].earth.setAtmosphereLook(
          look.rockTint,
          look.dustTint,
          look.rockWetness,
          look.characterEnvIntensity
        );
        slots[i].water.setAtmosphereLook(
          look.waterSkyColor,
          look.waterSunColor,
          look.waterMoodScale,
          look.rockTint,
          look.rockWetness,
          look.characterEnvIntensity
        );
        slots[i].fire.setAtmosphereLook(look.rockTint, look.rockWetness);
      }
      baseFogDensity = skyAtmosphere.getBaseFogDensity();
      soundEngine.setAtmosphereState(theme, tod, weather2);
    };
    applyAtmosphereState(
      propsRef.current.arenaTheme ?? "training",
      propsRef.current.timeOfDay ?? "day",
      propsRef.current.weather ?? "clear"
    );
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    const getSlotBendingSystem = (slotIdx, el) => {
      const s = slots[slotIdx];
      return el === "fire" ? s.fire : el === "air" ? s.air : el === "water" ? s.water : s.earth;
    };
    const findSlotByControl = (ctrl) => slots.find((s) => s.active && s.control === ctrl);
    const keys = {};
    const p1KeyHold = {
      code: null,
      type: null,
      startMs: 0
    };
    const p2KeyHold = {
      code: null,
      type: null,
      startMs: 0
    };
    let p2KbRideMode = "none";
    let p2RideTimer = null;
    let p2RideLongFired = false;
    const codeToP1Attack = (code) => {
      if (code === "KeyQ") return "hand1";
      if (code === "KeyE") return "hand2";
      if (code === "KeyZ") return "leg1";
      if (code === "KeyX") return "leg2";
      return null;
    };
    const codeToP2Attack = (code) => {
      if (code === "KeyU" || code === "Numpad4") return "hand1";
      if (code === "KeyI" || code === "Numpad5") return "hand2";
      if (code === "KeyO" || code === "Numpad6") return "leg1";
      if (code === "KeyL" || code === "Numpad8") return "leg2";
      return null;
    };
    const hasP2Human = () => propsRef.current.mode === "multiplayer" && Boolean(findSlotByControl("p2"));
    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (propsRef.current.paused) return;
      keys[e.code] = true;
      if (e.repeat) return;
      const p1Slot = findSlotByControl("p1") ?? slots[0];
      const p2Slot = hasP2Human() ? findSlotByControl("p2") : void 0;
      const p1Flying = (propsRef.current.mode === "multiplayer" ? propsRef.current.playerInputsRef?.current?.[1]?.rideMode ?? "none" : propsRef.current.rideMode) === "special" && (p1Slot.element === "fire" || p1Slot.element === "air");
      if (e.code === "Tab") {
        e.preventDefault();
        p1Slot.switchFocusQueued += 1;
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (!p1Flying) p1Slot.jumpQueued += 1;
      } else if (e.code === "KeyC") {
        p1Slot.dodgeQueued = -1;
      } else if (e.code === "KeyV") {
        p1Slot.dodgeQueued = 1;
      } else if (e.code === "KeyG") {
        if (p1Slot.element !== "air") p1Slot.specialQueued += 1;
      } else if (e.code === "KeyB") {
        p1Slot.trapQueued += 1;
      } else if (e.code === "ShiftLeft") {
        p1Slot.dodgeQueued = keys["KeyA"] ? -1 : 1;
      } else {
        const atk1 = codeToP1Attack(e.code);
        if (atk1) {
          p1KeyHold.code = e.code;
          p1KeyHold.type = atk1;
          p1KeyHold.startMs = performance.now();
          p1Slot.pendingChargeBegin = { type: atk1, nonce: -1 };
        }
      }
      if (propsRef.current.mode === "multiplayer") {
        if (e.code === "KeyJ") p1Slot.queuedMelee = "punch";
        else if (e.code === "KeyK") p1Slot.queuedMelee = "kick";
      }
      if (p2Slot) {
        const p2Flying = p2KbRideMode === "special" && (p2Slot.element === "fire" || p2Slot.element === "air");
        if (e.code === "Enter" || e.code === "NumpadEnter") {
          e.preventDefault();
          p2Slot.switchFocusQueued += 1;
        } else if (e.code === "Slash" || e.code === "Numpad0") {
          e.preventDefault();
          if (!p2Flying) p2Slot.jumpQueued += 1;
        } else if (e.code === "Comma" || e.code === "Numpad1") {
          p2Slot.queuedMelee = "punch";
        } else if (e.code === "Period" || e.code === "Numpad2") {
          p2Slot.queuedMelee = "kick";
        } else if (e.code === "BracketLeft") {
          p2Slot.dodgeQueued = -1;
        } else if (e.code === "Backslash" || e.code === "ShiftRight") {
          p2Slot.dodgeQueued = 1;
        } else if (e.code === "Quote") {
          if (p2Slot.element !== "air") p2Slot.specialQueued += 1;
        } else if (e.code === "BracketRight") {
          p2Slot.trapQueued += 1;
        } else if (e.code === "Semicolon") {
          p2RideLongFired = false;
          if (p2RideTimer !== null) window.clearTimeout(p2RideTimer);
          p2RideTimer = window.setTimeout(() => {
            p2RideTimer = null;
            p2RideLongFired = true;
            p2KbRideMode = "special";
            const refMap = propsRef.current.playerInputsRef?.current;
            if (refMap?.[2]) refMap[2].rideMode = "special";
          }, 340);
        } else {
          const atk2 = codeToP2Attack(e.code);
          if (atk2) {
            p2KeyHold.code = e.code;
            p2KeyHold.type = atk2;
            p2KeyHold.startMs = performance.now();
            p2Slot.pendingChargeBegin = { type: atk2, nonce: -1 };
          }
        }
      }
    };
    const onKeyUp = (e) => {
      keys[e.code] = false;
      const p1Slot = findSlotByControl("p1") ?? slots[0];
      if (p1KeyHold.code === e.code && p1KeyHold.type) {
        if (!propsRef.current.paused) {
          const heldSec = (performance.now() - p1KeyHold.startMs) / 1e3;
          const maxHold = getMaxChargeHoldSeconds(p1Slot.element, p1KeyHold.type);
          const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / maxHold);
          p1Slot.queuedAttack = { type: p1KeyHold.type, charge };
        }
        p1Slot.pendingChargeBegin = { type: null, nonce: -1 };
        p1KeyHold.code = null;
        p1KeyHold.type = null;
      }
      const p2Slot = hasP2Human() ? findSlotByControl("p2") : void 0;
      if (p2Slot && e.code === "Semicolon") {
        if (p2RideTimer !== null) {
          window.clearTimeout(p2RideTimer);
          p2RideTimer = null;
        }
        if (!p2RideLongFired && !propsRef.current.paused) {
          p2KbRideMode = p2KbRideMode === "none" ? "normal" : "none";
          const refMap = propsRef.current.playerInputsRef?.current;
          if (refMap?.[2]) refMap[2].rideMode = p2KbRideMode;
        }
        p2RideLongFired = false;
      }
      if (p2Slot && p2KeyHold.code === e.code && p2KeyHold.type) {
        if (!propsRef.current.paused) {
          const heldSec = (performance.now() - p2KeyHold.startMs) / 1e3;
          const maxHold = getMaxChargeHoldSeconds(p2Slot.element, p2KeyHold.type);
          const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / maxHold);
          p2Slot.queuedAttack = { type: p2KeyHold.type, charge };
        }
        p2Slot.pendingChargeBegin = { type: null, nonce: -1 };
        p2KeyHold.code = null;
        p2KeyHold.type = null;
      }
    };
    const clearHeldKeyboardInputs = () => {
      for (const code of Object.keys(keys)) {
        keys[code] = false;
      }
      if (p2RideTimer !== null) {
        window.clearTimeout(p2RideTimer);
        p2RideTimer = null;
      }
      p2RideLongFired = false;
      p1KeyHold.code = null;
      p1KeyHold.type = null;
      p2KeyHold.code = null;
      p2KeyHold.type = null;
      const p1Slot = findSlotByControl("p1");
      if (p1Slot) p1Slot.pendingChargeBegin = { type: null, nonce: -1 };
      const p2Slot = findSlotByControl("p2");
      if (p2Slot) p2Slot.pendingChargeBegin = { type: null, nonce: -1 };
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearHeldKeyboardInputs);
    const player = slots[0].sim;
    const enemy = slots[1].sim;
    let lastMode = propsRef.current.mode;
    let lastElement = propsRef.current.element;
    let lastEnemyElement = propsRef.current.enemyElement;
    let lastBattleSig = "";
    let endlessWave = 1;
    let endlessKills = 0;
    let endlessWaveDifficulty = 1;
    let endlessNextWaveTimer = 0;
    let endlessKoSlowTimer = 0;
    let roundScoreA = 0;
    let roundScoreB = 0;
    let ffaScores = [0, 0, 0, 0];
    let currentRound = 1;
    let totalRounds = 1;
    let roundWinner = null;
    let matchWinner = null;
    let matchWinnerLabel = void 0;
    let nextRoundTimer = 0;
    let roundTimeRemaining = 0;
    let simAccumulator = 0;
    let snapshotBroadcastTimer = 0;
    let pausedSnapshotBroadcastTimer = 0;
    let prevHostPausedSent = null;
    const wifiSnapBuffer = [];
    const wifiPuppetRideModes = ["none", "none", "none", "none"];
    const wifiPuppetGroundFloors = [0, 0, 0, 0];
    const wifiPuppetTrappedBy = [null, null, null, null];
    const wifiPuppetTrapBreak = [0, 0, 0, 0];
    const wifiPuppetBreakPulses = [0, 0, 0, 0];
    const wifiPuppetSprintBurstDone = [false, false, false, false];
    const wifiPuppetSprintVfxAcc = [0, 0, 0, 0];
    let prevHostTrapStage = "idle";
    let prevHostTrapTapCount = 0;
    let wifiPuppetTrapCutscene = false;
    const getLocalPrimarySlotIdx = () => {
      const pNow = propsRef.current;
      if (pNow.mode === "wifi") {
        const idx = pNow.battleConfig?.localSlot;
        if (typeof idx === "number" && idx >= 0 && idx < MAX_FIGHTERS && slots[idx]?.active) {
          return idx;
        }
        const p1S = findSlotByControl("p1");
        return p1S ? p1S.index : 0;
      }
      return 0;
    };
    const isFreeForAllMatch = () => {
      const pNow = propsRef.current;
      return (pNow.mode === "battle" || pNow.mode === "multiplayer" || pNow.mode === "wifi") && Boolean(pNow.battleConfig?.freeForAll);
    };
    const isFriendlyFireMatch = () => {
      const pNow = propsRef.current;
      return (pNow.mode === "battle" || pNow.mode === "multiplayer" || pNow.mode === "wifi") && Boolean(pNow.battleConfig?.friendlyFire);
    };
    const areSlotsAllied = (a, b) => {
      if (a.index === b.index) return true;
      if (isFreeForAllMatch()) return false;
      return a.team === b.team;
    };
    const canSlotDamage = (attacker, target) => {
      if (attacker.index === target.index) return false;
      if (isFreeForAllMatch() || isFriendlyFireMatch()) return true;
      return attacker.team !== target.team;
    };
    const koMoment = {
      active: false,
      winner: null,
      winnerTeam: null,
      elapsed: 0,
      duration: 2.05,
      focusSlot: 1
    };
    const closeCallMoment = {
      active: false,
      elapsed: 0,
      duration: 0.68,
      x: 0,
      y: 1,
      z: 0
    };
    let closeCallCooldown = 0;
    let elapsed = 0;
    let prevPlayerY = 0;
    let prevPlayerX = 0;
    let prevPlayerZ = 0;
    const prevCamPos = new THREE.Vector3();
    let prevCamReady = false;
    let hitStopTimer = 0;
    let cameraShake = 0;
    let clashBannerText = null;
    let clashBannerTimer = 0;
    let hudEmitTimer = 0;
    let lastReportedX = 0;
    let lastReportedY = 0;
    let sharedStableDir = new THREE.Vector3(0, 0, -1);
    const getControlLabel = (ctrl, team, teamOrd, customLabel) => {
      if (customLabel) return customLabel;
      if (ctrl === "p1") return propsRef.current.mode === "multiplayer" ? "P1" : "You";
      if (ctrl === "p2") return "P2";
      if (ctrl === "p3") return "P3";
      if (ctrl === "p4") return "P4";
      if (ctrl === "remote") return `Peer ${teamOrd}`;
      return team === "A" ? `Ally ${teamOrd}` : `CPU ${teamOrd}`;
    };
    const getFirstAliveOpponentSlot = (selfIdx) => {
      const self = slots[selfIdx];
      let bestIdx = -1;
      let bestDistSq = Infinity;
      for (let j = 0; j < MAX_FIGHTERS; j++) {
        const cand = slots[j];
        if (!cand.active || areSlotsAllied(self, cand) || cand.sim.combat.ko) continue;
        const dSq = self.sim.pos.distanceToSquared(cand.sim.pos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = j;
        }
      }
      if (bestIdx >= 0) return bestIdx;
      for (let j = 0; j < MAX_FIGHTERS; j++) {
        if (slots[j].active && !areSlotsAllied(self, slots[j])) return j;
      }
      return selfIdx === 0 ? 1 : 0;
    };
    const cycleFocusTarget = (slotIdx, announce = true) => {
      const self = slots[slotIdx];
      const candidates = [];
      for (let j = 0; j < MAX_FIGHTERS; j++) {
        const cand = slots[j];
        if (cand.active && !areSlotsAllied(self, cand) && !cand.sim.combat.ko) {
          candidates.push(j);
        }
      }
      if (candidates.length === 0) return;
      const curPos = candidates.indexOf(self.focusedTargetSlot);
      const nextSlot = candidates[(curPos + 1) % candidates.length];
      self.focusedTargetSlot = nextSlot;
      if (announce) {
        const t = slots[nextSlot];
        clashBannerText = `${self.label} FOCUS: ${t.label.toUpperCase()} (${t.element.toUpperCase()})`;
        clashBannerTimer = 0.9;
      }
    };
    const triggerCloseCall = (ev) => {
      if (!ev) return;
      if (koMoment.active || closeCallMoment.active || closeCallCooldown > 0 || trapSys.isActive()) return;
      closeCallMoment.active = true;
      closeCallMoment.elapsed = 0;
      closeCallMoment.x = ev.x;
      closeCallMoment.y = ev.y;
      closeCallMoment.z = ev.z;
      closeCallCooldown = 10.5;
      combatVfx.spawnShockRing(ev.x, Math.max(0.25, ev.y), ev.z, 14742270, 1.85);
      combatVfx.spawnSparks(ev.x, Math.max(0.35, ev.y), ev.z, 16777215, 8, 4.4);
      clashBannerText = ev.dodged ? "SLIP DODGE!" : "CLOSE CALL!";
      clashBannerTimer = 0.88;
    };
    const applyEnemyDiffTuning = (f, diffVal, isMultiPartner = false) => {
      const scaledHp = Math.round(
        (isMultiPartner ? 210 : 250) * THREE.MathUtils.clamp(0.92 + Math.max(0, diffVal - 0.85) * 0.42, 0.85, 1.75)
      );
      f.combat.maxHp = scaledHp;
      f.combat.hp = scaledHp;
    };
    const clearAllSlotBending = () => {
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        slots[i].earth.clearAll();
        slots[i].fire.clearAll();
        slots[i].air.clearAll();
        slots[i].water.clearAll();
        slots[i].waterRingSoundOn = false;
        slots[i].waterPunchSoundOn = false;
        slots[i].waterOctopusSoundOn = false;
        slots[i].waterFreezeSoundOn = false;
        slots[i].meleeSwingSoundPlayed = false;
        slots[i].earthPunchSoundOn = false;
        slots[i].airShotSoundOn = false;
        slots[i].airTornadoSoundOn = false;
        slots[i].airFlowShieldSoundOn = false;
        slots[i].airVortexSoundOn = false;
        slots[i].fireStreamSoundOn = false;
        slots[i].fireBarrageSoundOn = false;
        slots[i].fireShieldSoundOn = false;
        slots[i].fireKickSoundOn = false;
        slots[i].fireSpecialSoundOn = false;
        slots[i].remoteRideMode = "none";
        slots[i].remoteCorrection.active = false;
      }
      soundEngine.stopAll();
      trapSys.clear();
      try { combatVfx.clearAll(); } catch (e) {}
    };
    const positionRoundSpawns = () => {
      const cfg = propsRef.current.battleConfig;
      const activeIndices = slots.filter((s) => s.active).map((s) => s.index);
      if (cfg?.freeForAll && activeIndices.length >= 2) {
        const n = activeIndices.length;
        const spawnR = n >= 4 ? 5.2 : 4.6;
        activeIndices.forEach((slotIdx, idx) => {
          const s = slots[slotIdx];
          const customSpawn = cfg.spawns?.[slotIdx];
          const ang = idx / n * Math.PI * 2 + Math.PI * 0.75;
          const x = customSpawn ? customSpawn.x : Math.sin(ang) * spawnR;
          const z = customSpawn ? customSpawn.z : Math.cos(ang) * spawnR;
          resetFighterSim(s.sim, x, z, Math.atan2(-x, -z));
          s.ai.reset();
          s.koCounted = false;
          s.despawnTimer = 0;
          s.visible = true;
          s.rig.root.visible = true;
          s.shadow.visible = true;
          s.focusedTargetSlot = activeIndices[(idx + 1) % n];
          s.camYawOffset = 0;
          s.camPitchOffset = 0;
          s.prevHp = s.sim.combat.hp;
          s.prevKo = false;
          s.prevReaction = "none";
          s.prevReactionAge = 0;
          s.remoteRideMode = "none";
          s.remoteCorrection.active = false;
          s.renderX = x;
          s.renderZ = z;
          s.renderHeading = s.sim.heading;
          s.renderLift = 0;
          s.targetRootYaw = s.sim.heading;
          s.hasRenderSnapshot = false;
        });
        return;
      }
      const teamAIndices = slots.filter((s) => s.active && s.team === "A").map((s) => s.index);
      const teamBIndices = slots.filter((s) => s.active && s.team === "B").map((s) => s.index);
      teamAIndices.forEach((slotIdx, idx) => {
        const s = slots[slotIdx];
        const customSpawn = cfg?.spawns?.[slotIdx];
        const spread = (idx - (teamAIndices.length - 1) * 0.5) * 3.1;
        const x = customSpawn ? customSpawn.x : -3.4 + spread * 0.65;
        const z = customSpawn ? customSpawn.z : 3.2 + spread * 0.65;
        resetFighterSim(s.sim, x, z, Math.atan2(-x, -z));
        s.ai.reset();
        s.koCounted = false;
        s.despawnTimer = 0;
        s.visible = true;
        s.rig.root.visible = true;
        s.shadow.visible = true;
        s.focusedTargetSlot = teamBIndices[0] ?? 1;
        s.camYawOffset = 0;
        s.camPitchOffset = 0;
        s.prevHp = s.sim.combat.hp;
        s.prevKo = false;
        s.prevReaction = "none";
        s.prevReactionAge = 0;
        s.remoteRideMode = "none";
        s.remoteCorrection.active = false;
        s.renderX = x;
        s.renderZ = z;
        s.renderHeading = s.sim.heading;
        s.renderLift = 0;
        s.targetRootYaw = s.sim.heading;
        s.hasRenderSnapshot = false;
      });
      teamBIndices.forEach((slotIdx, idx) => {
        const s = slots[slotIdx];
        const customSpawn = cfg?.spawns?.[slotIdx];
        const spread = (idx - (teamBIndices.length - 1) * 0.5) * 3.1;
        const x = customSpawn ? customSpawn.x : 3.4 - spread * 0.65;
        const z = customSpawn ? customSpawn.z : -3.2 - spread * 0.65;
        resetFighterSim(s.sim, x, z, Math.atan2(-x, -z));
        s.ai.reset();
        s.koCounted = false;
        s.despawnTimer = 0;
        s.visible = true;
        s.rig.root.visible = true;
        s.shadow.visible = true;
        s.focusedTargetSlot = teamAIndices[0] ?? 0;
        s.camYawOffset = 0;
        s.camPitchOffset = 0;
        s.prevHp = s.sim.combat.hp;
        s.prevKo = false;
        s.prevReaction = "none";
        s.prevReactionAge = 0;
        s.remoteRideMode = "none";
        s.remoteCorrection.active = false;
        s.renderX = x;
        s.renderZ = z;
        s.renderHeading = s.sim.heading;
        s.renderLift = 0;
        s.targetRootYaw = s.sim.heading;
        s.hasRenderSnapshot = false;
      });
    };
    const spawnEndlessWave = (waveNum, initial) => {
      endlessWave = waveNum;
      const isDual = waveNum >= 3 && (waveNum % 2 === 1 || waveNum >= 6);
      endlessWaveDifficulty = 0.94 + (waveNum - 1) * 0.14;
      const pSlot = slots[0];
      const e1 = slots[1];
      const e2 = slots[2];
      const baseAngle = initial ? -Math.atan2(3.4, -2.8) + Math.PI : seededRandom() * Math.PI * 2;
      const el1 = ALL_ELEMENTS[(waveNum - 1 + Math.floor(seededRandom() * 2)) % ALL_ELEMENTS.length];
      e1.active = true;
      e1.visible = true;
      e1.team = "B";
      e1.control = "ai";
      e1.label = isDual ? "CPU 1" : "CPU";
      e1.element = el1;
      e1.rig.setElement(el1);
      soundEngine.prewarmElement(el1, 1);
      const spawnR1 = initial ? 4.4 : 11.5;
      const sx1 = THREE.MathUtils.clamp(pSlot.sim.pos.x + Math.cos(baseAngle) * spawnR1, -24, 24);
      const sz1 = THREE.MathUtils.clamp(pSlot.sim.pos.z + Math.sin(baseAngle) * spawnR1, -24, 24);
      resetFighterSim(e1.sim, sx1, sz1, Math.atan2(pSlot.sim.pos.x - sx1, pSlot.sim.pos.z - sz1));
      applyEnemyDiffTuning(e1.sim, endlessWaveDifficulty, isDual);
      e1.ai.reset();
      e1.earth.clearAll();
      e1.fire.clearAll();
      e1.air.clearAll();
      e1.water.clearAll();
      e1.koCounted = false;
      e1.despawnTimer = 0;
      e1.focusedTargetSlot = 0;
      e1.rig.root.visible = true;
      e1.shadow.visible = true;
      e1.renderX = sx1;
      e1.renderZ = sz1;
      e1.renderHeading = e1.sim.heading;
      e1.renderLift = 0;
      e1.targetRootYaw = e1.sim.heading;
      e1.hasRenderSnapshot = false;
      if (isDual) {
        const el2 = ALL_ELEMENTS[(ALL_ELEMENTS.indexOf(el1) + 1 + waveNum % 2) % ALL_ELEMENTS.length];
        e2.active = true;
        e2.visible = true;
        e2.team = "B";
        e2.control = "ai";
        e2.label = "CPU 2";
        e2.element = el2;
        e2.rig.setElement(el2);
        soundEngine.prewarmElement(el2, 2);
        const angle2 = baseAngle + 2.35;
        const sx2 = THREE.MathUtils.clamp(pSlot.sim.pos.x + Math.cos(angle2) * 12.2, -24, 24);
        const sz2 = THREE.MathUtils.clamp(pSlot.sim.pos.z + Math.sin(angle2) * 12.2, -24, 24);
        resetFighterSim(e2.sim, sx2, sz2, Math.atan2(pSlot.sim.pos.x - sx2, pSlot.sim.pos.z - sz2));
        applyEnemyDiffTuning(e2.sim, endlessWaveDifficulty, true);
        e2.ai.reset();
        e2.earth.clearAll();
        e2.fire.clearAll();
        e2.air.clearAll();
        e2.water.clearAll();
        e2.koCounted = false;
        e2.despawnTimer = 0;
        e2.focusedTargetSlot = 0;
        e2.rig.root.visible = true;
        e2.shadow.visible = true;
        e2.renderX = sx2;
        e2.renderZ = sz2;
        e2.renderHeading = e2.sim.heading;
        e2.renderLift = 0;
        e2.targetRootYaw = e2.sim.heading;
        e2.hasRenderSnapshot = false;
      } else {
        e2.active = false;
        e2.visible = false;
        e2.sim.combat.ko = true;
        e2.sim.combat.hp = 0;
        e2.koCounted = true;
        e2.rig.root.visible = false;
        e2.shadow.visible = false;
      }
      pSlot.focusedTargetSlot = 1;
      if (!initial) {
        pSlot.sim.combat.hp = Math.min(pSlot.sim.combat.maxHp, pSlot.sim.combat.hp + 55);
        pSlot.sim.combat.energy = pSlot.sim.combat.maxEnergy;
        pSlot.sim.combat.invulnAge = Math.max(pSlot.sim.combat.invulnAge, 0.9);
        combatVfx.spawnShockRing(pSlot.sim.pos.x, Math.max(0.1, pSlot.sim.jumpY + 0.15), pSlot.sim.pos.z, 3718648, 2.2);
        clashBannerText = isDual ? `WAVE ${waveNum} · 2v1 ASSAULT!` : `WAVE ${waveNum}`;
        clashBannerTimer = 1.65;
      }
    };
    const startNewRoundCommon = () => {
      const cfg = propsRef.current.battleConfig;
      setGameplaySeed((cfg?.seed ?? 133742069) + currentRound * 7919 >>> 0);
      postEffects.invalidateHistory();
      clearAllSlotBending();
      positionRoundSpawns();
      const diffVal = cfg?.difficulty ?? 1;
      if (diffVal !== 1) {
        const activeLen = slots.filter((s) => s.active).length;
        for (const s of slots) {
          if (s.active && s.control === "ai") {
            applyEnemyDiffTuning(s.sim, diffVal, activeLen > 2);
          }
        }
      }
      roundWinner = null;
      roundTimeRemaining = cfg?.timeLimitSec ?? 0;
      simAccumulator = 0;
      koMoment.active = false;
      koMoment.winner = null;
      koMoment.winnerTeam = null;
      koMoment.elapsed = 0;
      hitStopTimer = 0;
      cameraShake = 0;
      closeCallMoment.active = false;
      closeCallMoment.elapsed = 0;
      closeCallCooldown = 0;
      nextRoundTimer = 0;
      for (const s of slots) {
        s.gpRideMode = "none";
        s.remoteRideMode = "none";
      }
      const refMap = propsRef.current.playerInputsRef?.current;
      if (refMap) {
        for (const k of Object.keys(refMap)) {
          refMap[Number(k)].rideMode = "none";
          refMap[Number(k)].ascendHeld = false;
          refMap[Number(k)].descendHeld = false;
        }
      }
      prevHostTrapStage = "idle";
      prevHostTrapTapCount = 0;
      if (totalRounds > 1) {
        clashBannerText = `ROUND ${currentRound}`;
        clashBannerTimer = 1.35;
      } else {
        clashBannerText = null;
        clashBannerTimer = 0;
      }
      if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
        networkSession.sendHostCombatEvent("round_start", {
          round: currentRound,
          totalRounds
        });
      }
    };
    const triggerReset = (targetMode) => {
      const cfg = propsRef.current.battleConfig;
      setGameplaySeed((cfg?.seed ?? 133742069) >>> 0);
      networkSession.clearInputQueues();
      postEffects.invalidateHistory();
      const combat = targetMode !== "solo";
      clearAllSlotBending();
      hitStopTimer = 0;
      cameraShake = 0;
      clashBannerText = null;
      clashBannerTimer = 0;
      koMoment.active = false;
      koMoment.winner = null;
      koMoment.winnerTeam = null;
      koMoment.elapsed = 0;
      koMoment.focusSlot = 1;
      closeCallMoment.active = false;
      closeCallMoment.elapsed = 0;
      closeCallCooldown = 0;
      endlessKoSlowTimer = 0;
      endlessNextWaveTimer = 0;
      roundScoreA = 0;
      roundScoreB = 0;
      ffaScores = [0, 0, 0, 0];
      currentRound = 1;
      roundWinner = null;
      matchWinner = null;
      matchWinnerLabel = void 0;
      nextRoundTimer = 0;
      roundTimeRemaining = cfg?.timeLimitSec ?? 0;
      simAccumulator = 0;
      snapshotBroadcastTimer = 0;
      pausedSnapshotBroadcastTimer = 0;
      prevHostPausedSent = null;
      wifiSnapBuffer.length = 0;
      wifiPuppetTrapCutscene = false;
      prevHostTrapStage = "idle";
      prevHostTrapTapCount = 0;
      for (let wi = 0; wi < MAX_FIGHTERS; wi++) {
        wifiPuppetRideModes[wi] = "none";
        wifiPuppetGroundFloors[wi] = 0;
        wifiPuppetTrappedBy[wi] = null;
        wifiPuppetTrapBreak[wi] = 0;
        wifiPuppetBreakPulses[wi] = 0;
        wifiPuppetSprintBurstDone[wi] = false;
        wifiPuppetSprintVfxAcc[wi] = 0;
      }
      duelCamYawOffset = 0;
      duelCamPitchOffset = 0;
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        slots[i].active = false;
        slots[i].visible = false;
        slots[i].rig.root.visible = false;
        slots[i].shadow.visible = false;
        slots[i].koCounted = false;
        slots[i].despawnTimer = 0;
        slots[i].gpRideMode = "none";
        slots[i].remoteRideMode = "none";
        slots[i].remoteCorrection.active = false;
        slots[i].hasRenderSnapshot = false;
        slots[i].totalLift = 0;
        slots[i].renderLift = 0;
      }
      if (targetMode === "battle" || targetMode === "multiplayer" || targetMode === "wifi") {
        const cfgSlots = cfg && cfg.slots.length >= 2 ? cfg.slots.slice(0, MAX_FIGHTERS) : [
          { team: "A", control: "p1", element: propsRef.current.element },
          {
            team: "B",
            control: targetMode === "multiplayer" ? "p2" : "ai",
            element: propsRef.current.enemyElement
          }
        ];
        totalRounds = cfg?.rounds ?? 1;
        let ordA = 1;
        let ordB = 1;
        for (let i = 0; i < cfgSlots.length; i++) {
          const cs = cfgSlots[i];
          const s = slots[i];
          s.active = true;
          s.visible = true;
          s.team = cs.team;
          s.control = cs.control;
          s.element = cs.element;
          s.rig.setElement(cs.element);
          soundEngine.prewarmElement(cs.element, i);
          const ord = cs.team === "A" ? ordA++ : ordB++;
          s.label = getControlLabel(cs.control, cs.team, ord, cs.label);
        }
        positionRoundSpawns();
        const diffVal = cfg?.difficulty ?? 1;
        if (diffVal !== 1) {
          for (let i = 0; i < cfgSlots.length; i++) {
            if (slots[i].control === "ai") {
              applyEnemyDiffTuning(slots[i].sim, diffVal, cfgSlots.length > 2);
            }
          }
        }
        if (totalRounds > 1) {
          clashBannerText = `ROUND 1 · BEST OF ${totalRounds}`;
          clashBannerTimer = 1.45;
        }
      } else if (targetMode === "endless") {
        totalRounds = 1;
        const s0 = slots[0];
        s0.active = true;
        s0.visible = true;
        s0.team = "A";
        s0.control = "p1";
        s0.element = propsRef.current.element;
        s0.label = "You";
        s0.rig.setElement(s0.element);
        soundEngine.prewarmElement(s0.element, 0);
        resetFighterSim(s0.sim, -3.4, 2.8, Math.atan2(6.8, -5.6));
        s0.renderX = s0.sim.pos.x;
        s0.renderZ = s0.sim.pos.z;
        s0.renderHeading = s0.sim.heading;
        s0.targetRootYaw = s0.sim.heading;
        s0.rig.root.visible = true;
        s0.shadow.visible = true;
        endlessKills = 0;
        spawnEndlessWave(1, true);
      } else {
        totalRounds = 1;
        const s0 = slots[0];
        s0.active = true;
        s0.visible = true;
        s0.team = "A";
        s0.control = "p1";
        s0.element = propsRef.current.element;
        s0.label = "You";
        s0.rig.setElement(s0.element);
        soundEngine.prewarmElement(s0.element, 0);
        resetFighterSim(s0.sim, combat ? -3.4 : 0, combat ? 2.8 : 0, combat ? Math.atan2(6.8, -5.6) : 0);
        s0.renderX = s0.sim.pos.x;
        s0.renderZ = s0.sim.pos.z;
        s0.renderHeading = s0.sim.heading;
        s0.targetRootYaw = s0.sim.heading;
        s0.rig.root.visible = true;
        s0.shadow.visible = true;
        s0.focusedTargetSlot = 1;
        s0.camYawOffset = 0;
        s0.camPitchOffset = 0;
        if (combat) {
          const s1 = slots[1];
          s1.active = true;
          s1.visible = true;
          s1.team = "B";
          s1.control = "ai";
          s1.element = propsRef.current.enemyElement;
          s1.label = "CPU";
          s1.rig.setElement(s1.element);
          soundEngine.prewarmElement(s1.element, 1);
          resetFighterSim(s1.sim, 3.4, -2.8, Math.atan2(-6.8, 5.6));
          s1.renderX = s1.sim.pos.x;
          s1.renderZ = s1.sim.pos.z;
          s1.renderHeading = s1.sim.heading;
          s1.targetRootYaw = s1.sim.heading;
          s1.ai.reset();
          s1.rig.root.visible = true;
          s1.shadow.visible = true;
          s1.focusedTargetSlot = 0;
          if (targetMode === "arcade") {
            applyEnemyDiffTuning(s1.sim, propsRef.current.difficulty ?? 1, false);
          }
        }
      }
      const primIdx = getLocalPrimarySlotIdx();
      prevPlayerX = slots[primIdx].sim.pos.x;
      prevPlayerZ = slots[primIdx].sim.pos.z;
      prevPlayerY = 0;
      if (!combat) {
        controls.target.set(0, 0.95, 0);
        camera.position.set(1.85, 1.55, 3.65);
        camera.lookAt(controls.target);
      } else {
        const primSlot = slots[primIdx];
        const primOpp = slots[primSlot.focusedTargetSlot] ?? slots[primIdx === 0 ? 1 : 0];
        _duelLookAt.set(
          (primSlot.sim.pos.x + primOpp.sim.pos.x) * 0.5,
          0.95,
          (primSlot.sim.pos.z + primOpp.sim.pos.z) * 0.5
        );
        camera.position.set(primSlot.sim.pos.x - Math.sin(primSlot.sim.heading) * 4.2, 2.25, primSlot.sim.pos.z - Math.cos(primSlot.sim.heading) * 4.2);
        camera.lookAt(_duelLookAt);
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          slots[i].camLookAt.copy(_duelLookAt);
        }
      }
      camera.updateMatrixWorld();
      camera.getWorldDirection(_camForward);
      _camRight.crossVectors(_camForward, camera.up).normalize();
      prevCamPos.copy(camera.position);
      prevCamReady = false;
      soundEngine.setListenerTransform(
        camera.position.x,
        camera.position.y,
        camera.position.z,
        _camForward.x,
        _camForward.y,
        _camForward.z,
        _camRight.x,
        _camRight.y,
        _camRight.z,
        0,
        0,
        0
      );
    };
    triggerReset(propsRef.current.mode);
    const getSlotResolvedRideMode = (s) => {
      if (s.control === "remote") return s.remoteRideMode;
      if (s.gpRideMode !== "none") return s.gpRideMode;
      const pCur = propsRef.current;
      if (s.control === "p1" && pCur.mode !== "multiplayer") return pCur.rideMode;
      if (s.control === "p2" && p2KbRideMode !== "none") return p2KbRideMode;
      const pNum = s.control === "p1" ? 1 : s.control === "p2" ? 2 : s.control === "p3" ? 3 : 4;
      return s.control !== "ai" ? pCur.playerInputsRef?.current?.[pNum]?.rideMode ?? "none" : "none";
    };
    const getSlotActionName = (s, trapped, trapCasting) => {
      if (s.sim.combat.ko) return "ko";
      if (s.sim.combat.reaction !== "none") return "reaction";
      if (trapped) return "trapped";
      if (trapCasting) return "trap_cast";
      if (s.sim.dodgeActive) return "dodge";
      if (s.sim.flipActive) return "flip";
      if (s.sim.activeAttack) return "attack";
      if (s.sim.meleeKind) return "melee";
      if (s.sim.specialPoseTimer > 0) return "special";
      if (s.sim.chargingType !== null) return "charge";
      if (s.sim.rockRideBlend > 0.35) return "ride";
      if (s.sim.smoothedMag > 0.08) return "move";
      return "idle";
    };
    const buildGameSnapshot = () => {
      const pCur = propsRef.current;
      const snapSlots = slots.map((s) => {
        const isSpecFlight = Boolean(s.sim.wasSpecialFlight);
        const trackedH = isSpecFlight ? s.sim.flightAlt : Math.max(s.sim.jumpY, s.sim.currentRideLift);
        const groundFl = getCombinedRaisedFloorAt(
          s.sim.pos.x,
          s.sim.pos.z,
          s.sim.jumpY,
          s.element === "earth" && isSpecFlight ? s.index : -1
        );
        const trappedVictim = lastTrapOut.victimHeld && lastTrapOut.victimSlot === s.index;
        const trapCasterAct = lastTrapOut.casterSlot === s.index && (lastTrapOut.stage === "charging_bolt" || lastTrapOut.stage === "projectile" || lastTrapOut.stage === "post_hit_open" || lastTrapOut.stage === "trapped");
        const trappedBy = lastTrapOut.stage === "trapped" && lastTrapOut.victimSlot === s.index ? lastTrapOut.trapElement : null;
        return {
          slot: s.index,
          x: s.sim.pos.x,
          y: trackedH,
          z: s.sim.pos.z,
          heading: s.sim.heading,
          vx: s.lastDynVelX,
          vy: s.lastDynVelY,
          vz: s.lastDynVelZ,
          hp: Math.round(s.sim.combat.hp * 100) / 100,
          maxHp: s.sim.combat.maxHp,
          energy: Math.round(s.sim.combat.energy * 100) / 100,
          maxEnergy: s.sim.combat.maxEnergy,
          ko: s.sim.combat.ko,
          reaction: s.sim.combat.reaction,
          reactionAge: s.sim.combat.reactionAge,
          reactionDuration: s.sim.combat.reactionDuration,
          reactionStyle: s.sim.combat.reactionStyle,
          reactionHitLocalX: s.sim.combat.reactionHitLocalX,
          reactionHitRelY: s.sim.combat.reactionHitRelY,
          reactionHitLocalZ: s.sim.combat.reactionHitLocalZ,
          reactionKipUp: s.sim.combat.reactionKipUp,
          action: getSlotActionName(s, trappedVictim, trapCasterAct),
          activeAttack: s.sim.activeAttack,
          attackElapsed: s.sim.attackElapsed,
          meleeKind: s.sim.meleeKind,
          meleeComboStep: s.sim.meleeComboStep,
          meleeVariant: s.sim.meleeVariant,
          meleeElapsed: s.sim.meleeElapsed,
          meleeDuration: s.sim.meleeDuration,
          chargingType: s.sim.chargingType,
          chargeLevel: s.sim.chargeLevel,
          rideMode: getSlotResolvedRideMode(s),
          flightState: {
            isAirborne: s.sim.isAirborne,
            isSpecialFlight: isSpecFlight,
            flightAlt: s.sim.flightAlt,
            jumpY: s.sim.jumpY,
            jumpVy: s.sim.jumpVy,
            flightVy: s.sim.flightVy,
            fallDiveBlend: s.sim.fallDiveBlend,
            earthCatchFalling: s.sim.earthCatchFalling,
            currentRideLift: s.sim.currentRideLift,
            landingCompression: s.sim.landingCompression,
            groundFloorY: groundFl
          },
          dodgeActive: s.sim.dodgeActive,
          dodgeDir: s.sim.dodgeDir,
          dodgeElapsed: s.sim.dodgeElapsed,
          flipActive: s.sim.flipActive,
          flipElapsed: s.sim.flipElapsed,
          specialPoseTimer: s.sim.specialPoseTimer,
          earthRiseAnimTimer: s.sim.earthRiseAnimTimer,
          superheroLandTimer: s.sim.superheroLandTimer,
          landAnimTimer: s.sim.landAnimTimer,
          landAnimVariant: s.sim.landAnimVariant,
          landAnimDur: s.sim.landAnimDur,
          landAnimIntensity: s.sim.landAnimIntensity,
          smoothedMag: s.sim.smoothedMag,
          gaitPhase: s.sim.gaitPhase,
          sprintHoldBlend: s.sim.sprintHoldBlend,
          brakeIntensity: s.sim.brakeIntensity,
          brakeSide: s.sim.brakeSide >= 0 ? 1 : -1,
          smoothedHeadingVel: s.sim.smoothedHeadingVel,
          accelLean: s.sim.accelLean,
          rootYaw: s.targetRootYaw,
          focusedTargetSlot: s.focusedTargetSlot,
          trappedByElement: trappedBy,
          trapBreakProgress: trappedBy !== null ? lastTrapOut.victimBreakProgress : 0,
          trapVictimHeld: trappedVictim,
          trapCasterActive: trapCasterAct,
          trapElement: trappedVictim || trapCasterAct ? lastTrapOut.trapElement : null,
          trapCasterPoseProgress: trapCasterAct ? lastTrapOut.casterPoseProgress : 0,
          trapCasterOpeningGround: trapCasterAct ? lastTrapOut.casterOpeningGround : false,
          trapVictimEntryBlend: trappedVictim ? lastTrapOut.victimEntryBlend : 0,
          trapVictimBreakPulse: trappedVictim ? lastTrapOut.victimBreakPulse : 0,
          trapVictimBreakTapCount: trappedVictim ? lastTrapOut.victimBreakTapCount : 0
        };
      });
      const phase = matchWinner ? "match_over" : roundWinner ? "round_over" : koMoment.active ? "ko" : "playing";
      return {
        tick: Math.round(elapsed * 60),
        version: GAME_VERSION,
        elapsed,
        round: currentRound,
        scoreA: roundScoreA,
        scoreB: roundScoreB,
        roundScoreA,
        roundScoreB,
        ffaScores: [...ffaScores],
        timeRemainingSec: pCur.battleConfig?.timeLimitSec ? Math.max(0, roundTimeRemaining) : null,
        phase,
        paused: Boolean(pCur.paused),
        roundWinner,
        matchWinner,
        matchWinnerLabel: matchWinnerLabel ?? null,
        koActive: koMoment.active,
        koWinner: koMoment.winner,
        koWinnerTeam: koMoment.winnerTeam,
        koElapsed: koMoment.elapsed,
        koDuration: koMoment.duration,
        koFocusSlot: koMoment.focusSlot,
        clashText: clashBannerText,
        trapCutsceneActive: lastTrapOut.cameraFocus.active,
        slots: snapSlots
      };
    };
    const applyGameSnapshot = (snap) => {
      if (!snap || !Array.isArray(snap.slots)) return;
      for (let i = 0; i < Math.min(MAX_FIGHTERS, snap.slots.length); i++) {
        const src = snap.slots[i];
        const s = slots[i];
        if (!src || !s.active) continue;
        s.sim.combat.hp = THREE.MathUtils.clamp(Number(src.hp) || 0, 0, s.sim.combat.maxHp);
        s.sim.combat.energy = THREE.MathUtils.clamp(Number(src.energy) || 0, 0, s.sim.combat.maxEnergy);
        s.sim.combat.ko = Boolean(src.ko);
        if (typeof src.x === "number" && typeof src.z === "number") {
          const dist = Math.hypot(src.x - s.sim.pos.x, src.z - s.sim.pos.z);
          if (dist > 4.5) {
            s.sim.pos.x = src.x;
            s.sim.pos.z = src.z;
            if (typeof src.heading === "number") s.sim.heading = src.heading;
            s.remoteCorrection.active = false;
          } else {
            s.sim.pos.x = THREE.MathUtils.lerp(s.sim.pos.x, src.x, 0.25);
            s.sim.pos.z = THREE.MathUtils.lerp(s.sim.pos.z, src.z, 0.25);
            if (typeof src.heading === "number") {
              s.sim.heading += shortestAngleDiff(s.sim.heading, src.heading) * 0.28;
            }
            s.remoteCorrection.active = true;
            s.remoteCorrection.x = src.x;
            s.remoteCorrection.z = src.z;
            s.remoteCorrection.heading = typeof src.heading === "number" ? src.heading : s.sim.heading;
            s.remoteCorrection.timer = 0.22;
          }
        }
      }
      if (typeof snap.roundScoreA === "number") roundScoreA = snap.roundScoreA;
      if (typeof snap.roundScoreB === "number") roundScoreB = snap.roundScoreB;
      if (typeof snap.round === "number" && snap.round > 0) currentRound = snap.round;
      if (typeof snap.timeRemainingSec === "number") roundTimeRemaining = snap.timeRemainingSec;
    };
    const unsubHostSnap = networkSession.onHostSnapshot((snap) => {
      if (propsRef.current.mode === "wifi" && networkSession.getRole() === "joiner") {
        wifiSnapBuffer.push({ recvMs: performance.now(), snap });
        if (wifiSnapBuffer.length > 28) {
          wifiSnapBuffer.splice(0, wifiSnapBuffer.length - 28);
        }
      }
    });
    const consumeNearestVisualOffense = (slotIdx, el, wx, wy, wz, maxDist = 3.2) => {
      if (slotIdx < 0 || slotIdx >= MAX_FIGHTERS) return false;
      const targetEl = el ?? slots[slotIdx].element;
      const sys = getSlotBendingSystem(slotIdx, targetEl);
      _evOffensesScratch.length = 0;
      sys.collectOffenses(_evOffensesScratch);
      let bestId = -1;
      let bestDistSq = maxDist * maxDist;
      for (let oi = 0; oi < _evOffensesScratch.length; oi++) {
        const o = _evOffensesScratch[oi];
        const dx = o.pos.x - wx;
        const dy = o.pos.y - wy;
        const dz = o.pos.z - wz;
        const dSq = dx * dx + dy * dy * 0.5 + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestId = o.id;
        }
      }
      if (bestId >= 0) {
        sys.consumeOffense(bestId);
        return true;
      }
      return false;
    };
    const unsubNetEvents = networkSession.subscribeEvents((ev) => {
      if (propsRef.current.mode !== "wifi" || networkSession.getRole() !== "joiner") return;
      const d2 = ev.data ?? {};
      const localIdx = getLocalPrimarySlotIdx();
      if (ev.kind === "restart" || ev.kind === "rematch") {
        clearAllSlotBending();
        trapSys.clear();
        wifiSnapBuffer.length = 0;
        hitStopTimer = 0;
        cameraShake = 0;
        clashBannerText = null;
        clashBannerTimer = 0;
        wifiPuppetTrapCutscene = false;
        wifiPuppetTrappedBy.fill(null);
        wifiPuppetTrapBreak.fill(0);
        wifiPuppetBreakPulses.fill(0);
        return;
      }
      if (ev.kind === "round_start") {
        const rNum = Number(d2.round ?? currentRound);
        const tot = Number(d2.totalRounds ?? totalRounds);
        currentRound = rNum > 0 ? rNum : currentRound;
        clearAllSlotBending();
        trapSys.clear();
        hitStopTimer = 0;
        cameraShake = 0;
        roundWinner = null;
        koMoment.active = false;
        koMoment.elapsed = 0;
        wifiPuppetTrapCutscene = false;
        wifiPuppetTrappedBy.fill(null);
        wifiPuppetTrapBreak.fill(0);
        wifiPuppetBreakPulses.fill(0);
        if (tot > 1) {
          clashBannerText = `ROUND ${currentRound}`;
          clashBannerTimer = 1.35;
        } else {
          clashBannerText = null;
          clashBannerTimer = 0;
        }
        return;
      }
      if (ev.kind === "round_end") {
        if (typeof d2.roundScoreA === "number") roundScoreA = d2.roundScoreA;
        if (typeof d2.roundScoreB === "number") roundScoreB = d2.roundScoreB;
        if (Array.isArray(d2.ffaScores)) {
          for (let fi = 0; fi < Math.min(4, d2.ffaScores.length); fi++) {
            ffaScores[fi] = Number(d2.ffaScores[fi] ?? 0);
          }
        }
        if (d2.roundWinner !== void 0) roundWinner = d2.roundWinner ?? null;
        if (d2.matchWinner !== void 0) matchWinner = d2.matchWinner ?? null;
        if (typeof d2.matchWinnerLabel === "string") matchWinnerLabel = d2.matchWinnerLabel;
        return;
      }
      if (ev.kind === "ko") {
        const slotIdx = Number(d2.slot ?? 0);
        const s = slots[slotIdx];
        const el = d2.element ?? s?.element ?? "earth";
        const pos = d2.pos;
        const px = Number(pos?.x ?? s?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? s?.sim.pos.z ?? 0);
        hitStopTimer = Math.max(hitStopTimer, 0.12);
        cameraShake = Math.max(cameraShake, 0.24);
        combatVfx.spawnShockRing(px, py + 0.55, pz, 16765286, 2.6);
        combatVfx.spawnSparks(px, py + 0.95, pz, 16774064, 16, 5.6);
        _spatialScratch.x = px;
        _spatialScratch.y = py + 1.45;
        _spatialScratch.z = pz;
        _spatialScratch.vx = 0;
        _spatialScratch.vy = 0;
        _spatialScratch.vz = 0;
        _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.88;
        _spatialScratch.dopplerScale = 1;
        soundEngine.playVoiceHurt(slotIdx, "ko", 1, _spatialScratch);
        emitKinesisSfx("voice_hurt", slotIdx, el, 1.35);
        return;
      }
      if (ev.kind === "dodge") {
        const pos = d2.pos;
        if (!pos) return;
        const px = Number(pos.x ?? 0);
        const py = Number(pos.y ?? 0);
        const pz = Number(pos.z ?? 0);
        combatVfx.spawnShockRing(px, Math.max(0.05, py + 0.1), pz, 12248829, 1.35);
        combatVfx.spawnSparks(px, Math.max(0.15, py + 0.3), pz, 14742270, 5, 3.6);
        return;
      }
      if (ev.kind === "jump_flip") {
        const slotIdx = Number(d2.slot ?? 0);
        const pos = d2.pos;
        const px = Number(pos?.x ?? slots[slotIdx]?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? slots[slotIdx]?.sim.pos.z ?? 0);
        combatVfx.spawnShockRing(px, Math.max(0.08, py + 0.06), pz, 10415871, 1.5);
        combatVfx.spawnSparks(px, Math.max(0.12, py + 0.1), pz, 14742270, 5, 3);
        _spatialScratch.x = px;
        _spatialScratch.y = py + 1.45;
        _spatialScratch.z = pz;
        _spatialScratch.vx = 0;
        _spatialScratch.vy = 6.4;
        _spatialScratch.vz = 0;
        _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.84;
        _spatialScratch.dopplerScale = 1;
        soundEngine.playVoiceEffort(slotIdx, "flip", 0.8, 1, _spatialScratch);
        return;
      }
      if (ev.kind === "super_land") {
        const slotIdx = Number(d2.slot ?? 0);
        const s = slots[slotIdx];
        const el = d2.element ?? s?.element ?? "earth";
        const pos = d2.pos;
        const px = Number(pos?.x ?? s?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? s?.sim.pos.z ?? 0);
        const surf = d2.surface ?? resolveFootstepSurface(px, pz);
        _spatialScratch.x = px;
        _spatialScratch.y = py + 0.08;
        _spatialScratch.z = pz;
        _spatialScratch.vx = 0;
        _spatialScratch.vy = -5.5;
        _spatialScratch.vz = 0;
        _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.78;
        _spatialScratch.dopplerScale = 1;
        soundEngine.triggerFootLanding(surf, 6.2, true, 1, _spatialScratch);
        emitKinesisSfx("land", slotIdx, el, 1.4);
        const elHex = getElementAccentHex(el);
        combatVfx.spawnShockRing(px, py + 0.05, pz, 16777215, 4.2);
        combatVfx.spawnShockRing(px, py + 0.07, pz, elHex, 5.6);
        combatVfx.spawnSteamCloud(px, py + 0.25, pz, 12, 1.45);
        combatVfx.spawnSparks(px, py + 0.18, pz, elHex, 16, 6.8);
        if (el === "earth" && s) {
          s.earth.triggerSuperheroLandingImpact(px, py, pz);
        }
        cameraShake = Math.max(cameraShake, 0.28);
        return;
      }
      if (ev.kind === "land") {
        const slotIdx = Number(d2.slot ?? 0);
        const s = slots[slotIdx];
        const el = d2.element ?? s?.element ?? "earth";
        const pos = d2.pos;
        const px = Number(pos?.x ?? s?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? s?.sim.pos.z ?? 0);
        const impactSpeed = Number(d2.impactSpeed ?? 2);
        const horizSpeed = Number(d2.horizSpeed ?? 0);
        const fallPeak = Number(d2.fallPeak ?? 0);
        if (d2.hasAudio) {
          const surf = d2.surface ?? resolveFootstepSurface(px, pz);
          _spatialScratch.x = px;
          _spatialScratch.y = py + 0.08;
          _spatialScratch.z = pz;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = -impactSpeed;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.78;
          _spatialScratch.dopplerScale = 1;
          soundEngine.triggerFootLanding(surf, impactSpeed, false, 1, _spatialScratch);
          emitKinesisSfx("land", slotIdx, el, Math.min(1.5, impactSpeed / 5));
        }
        if (horizSpeed >= 2.65 || impactSpeed >= 2.9 || fallPeak >= 1.1) {
          combatVfx.spawnSteamCloud(px, py + 0.16, pz, 5, 0.75);
          if (impactSpeed > 4.2 || horizSpeed >= 4.2) {
            combatVfx.spawnShockRing(
              px,
              py + 0.05,
              pz,
              14078929,
              0.65 + Math.min(0.7, Math.max(impactSpeed - 4, horizSpeed - 4) * 0.14)
            );
          }
        } else if (impactSpeed > 4.8) {
          combatVfx.spawnShockRing(
            px,
            py + 0.05,
            pz,
            14078929,
            0.65 + Math.min(0.6, (impactSpeed - 4.8) * 0.14)
          );
        }
        return;
      }
      if (ev.kind === "footstep") {
        const slotIdx = Number(d2.slot ?? 0);
        const s = slots[slotIdx];
        const el = d2.element ?? s?.element ?? "earth";
        const intensity = Number(d2.intensity ?? 0.65);
        const isLeft = Boolean(d2.isLeft);
        const pos = d2.pos;
        const px = Number(pos?.x ?? s?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0.06);
        const pz = Number(pos?.z ?? s?.sim.pos.z ?? 0);
        const surf = d2.surface ?? resolveFootstepSurface(px, pz);
        _spatialScratch.x = px;
        _spatialScratch.y = py;
        _spatialScratch.z = pz;
        _spatialScratch.vx = s?.sim.velX ?? 0;
        _spatialScratch.vy = 0;
        _spatialScratch.vz = s?.sim.velZ ?? 0;
        _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.76;
        _spatialScratch.dopplerScale = 1;
        soundEngine.triggerFootstep(surf, intensity, isLeft, 1, _spatialScratch);
        emitKinesisSfx("footstep", slotIdx, el, intensity);
        return;
      }
      if (ev.kind === "attack_start") {
        const slotIdx = Number(d2.slot ?? 0);
        const slot = slots[slotIdx];
        if (!slot || !slot.active) return;
        const el = d2.element ?? slot.element;
        const atkType = d2.type ?? "hand1";
        const cVal = Math.max(0, Math.min(1, Number(d2.charge ?? 0)));
        const origin = d2.origin;
        const ox = Number(origin?.x ?? slot.sim.pos.x);
        const oy = Number(origin?.y ?? Math.max(slot.sim.jumpY, slot.sim.flightAlt, slot.sim.currentRideLift));
        const oz = Number(origin?.z ?? slot.sim.pos.z);
        const dir = Number(d2.direction ?? slot.sim.heading);
        const isLocalHero = slotIdx === localIdx;
        _trigSpatialScratch.x = ox;
        _trigSpatialScratch.y = oy + 1.05;
        _trigSpatialScratch.z = oz;
        _trigSpatialScratch.vx = slot.sim.velX;
        _trigSpatialScratch.vy = slot.sim.velY;
        _trigSpatialScratch.vz = slot.sim.velZ;
        _trigSpatialScratch.gainScale = isLocalHero ? 1 : 0.86;
        const trigSpatial = _trigSpatialScratch;
        if (el === "fire") {
          if (slot.fire.isPreLaunchActive()) slot.fire.interruptPreLaunch();
          slot.fire.trigger(atkType, ox, oz, dir, cVal, oy);
          if (atkType === "hand1") {
            slot.fireStreamSoundOn = true;
            soundEngine.playFireStream(`fire-stream-${slotIdx}`, cVal, 1, trigSpatial);
          } else if (atkType === "hand2") {
            slot.fireBarrageSoundOn = true;
            soundEngine.playFireBarrageBuild(`fire-barrage-${slotIdx}`, cVal, 1, trigSpatial);
          } else if (atkType === "leg1") {
            slot.fireShieldSoundOn = true;
            soundEngine.playFireShield(`fire-shield-${slotIdx}`, 3.6 + cVal * 1.2, cVal, 1, trigSpatial);
          } else if (atkType === "leg2") {
            slot.fireKickSoundOn = true;
            soundEngine.playFireKickWaveBuild(`fire-kick-${slotIdx}`, cVal, 1, trigSpatial);
          }
        } else if (el === "air") {
          if (slot.air.isPreLaunchActive()) slot.air.interruptPreLaunch();
          slot.air.trigger(atkType, ox, oz, dir, cVal, oy);
          if (atkType === "hand1") {
            slot.airShotSoundOn = true;
            soundEngine.playAirShotWindup(`air-shot-${slotIdx}`, cVal, 1, trigSpatial);
          } else if (atkType === "hand2") {
            slot.airTornadoSoundOn = true;
            soundEngine.playAirTornadoBuild(`air-tornado-${slotIdx}`, cVal, 1, trigSpatial);
          } else if (atkType === "leg1") {
            slot.airFlowShieldSoundOn = true;
            soundEngine.playAirFlowShield(`air-flow-${slotIdx}`, 3.8 + cVal * 1.2, cVal, 1, trigSpatial);
          } else if (atkType === "leg2") {
            slot.airVortexSoundOn = true;
            soundEngine.playAirVortexPush(`air-push-${slotIdx}`, cVal, 1, trigSpatial);
          }
        } else if (el === "water") {
          slot.water.trigger(atkType, ox, oz, dir, cVal, oy);
          if (atkType === "leg1") {
            slot.waterRingSoundOn = true;
            slot.waterPunchSoundOn = false;
            slot.waterOctopusSoundOn = false;
            slot.waterFreezeSoundOn = false;
            soundEngine.playWaterRingRedirect(`slot-${slotIdx}`, 4, trigSpatial);
          } else if (atkType === "hand1") {
            slot.waterPunchSoundOn = true;
            slot.waterRingSoundOn = false;
            slot.waterOctopusSoundOn = false;
            slot.waterFreezeSoundOn = false;
            soundEngine.playWaterPunch(`slot-${slotIdx}`, trigSpatial);
          } else if (atkType === "hand2") {
            slot.waterOctopusSoundOn = true;
            slot.waterRingSoundOn = false;
            slot.waterPunchSoundOn = false;
            slot.waterFreezeSoundOn = false;
            soundEngine.playWaterOctopus(`slot-${slotIdx}`, trigSpatial);
          } else if (atkType === "leg2") {
            slot.waterFreezeSoundOn = true;
            slot.waterRingSoundOn = false;
            slot.waterPunchSoundOn = false;
            slot.waterOctopusSoundOn = false;
            soundEngine.playWaterFreeze(`slot-${slotIdx}`, trigSpatial);
          }
        } else {
          if (slot.earth.isBoulderPreLaunchActive()) slot.earth.interruptBoulderPreLaunch();
          slot.earthPunchSoundOn = atkType === "hand1" || atkType === "hand2" || atkType === "leg1";
          slot.earth.trigger(atkType, ox, oz, dir, cVal, oy);
        }
        if (atkType === "hand2" || atkType === "leg2") {
          _spatialScratch.x = ox;
          _spatialScratch.y = oy + 1.45;
          _spatialScratch.z = oz;
          _spatialScratch.vx = slot.sim.velX;
          _spatialScratch.vy = slot.sim.velY;
          _spatialScratch.vz = slot.sim.velZ;
          _spatialScratch.gainScale = isLocalHero ? 1 : 0.85;
          _spatialScratch.dopplerScale = 1;
          soundEngine.playVoiceEffort(slotIdx, cVal >= 0.45 ? "heavy" : "kick", 0.78 + cVal * 0.28, 1, _spatialScratch);
          emitKinesisSfx("voice_effort", slotIdx, el, 0.78 + cVal * 0.28);
        }
        emitKinesisSfx(`${el}_${atkType}`, slotIdx, el, 0.6 + cVal * 0.4);
        if (isLocalHero) propsRef.current.onAttackTriggered?.(atkType);
        return;
      }
      if (ev.kind === "special") {
        const slotIdx = Number(d2.slot ?? 0);
        const slot = slots[slotIdx];
        if (!slot || !slot.active) return;
        const el = d2.element ?? slot.element;
        const pos = d2.pos;
        const px = Number(pos?.x ?? slot.sim.pos.x);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? slot.sim.pos.z);
        const dir = Number(d2.direction ?? slot.sim.heading);
        const aimObj = d2.aim;
        const aimVec = aimObj ? _evAimTmp.set(Number(aimObj.x ?? 0), Number(aimObj.y ?? 1), Number(aimObj.z ?? 0)) : null;
        const oppSlot = slots[Number(d2.oppSlot ?? slot.focusedTargetSlot)];
        if (el === "earth") {
          slot.earth.triggerSpecialConstructPush(px, py, pz, dir, aimVec, oppSlot?.earth);
        } else if (el === "fire") {
          slot.fire.triggerSpecialAbsorb(px, py, pz, dir, aimVec, slots[0].fire, oppSlot?.fire);
          slot.fireSpecialSoundOn = true;
          _spatialScratch.x = px;
          _spatialScratch.y = py + 1.05;
          _spatialScratch.z = pz;
          _spatialScratch.vx = slot.sim.velX;
          _spatialScratch.vy = slot.sim.velY;
          _spatialScratch.vz = slot.sim.velZ;
          _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.86;
          _spatialScratch.dopplerScale = 1;
          soundEngine.playFireSpecialAbsorb(`fire-spec-${slotIdx}`, 1, _spatialScratch);
        } else if (el === "water") {
          slot.water.triggerSpecialTentacles(px, pz, dir, aimVec, slots[0].water);
        }
        emitKinesisSfx(`${el}_special`, slotIdx, el, 1);
        cameraShake = Math.max(cameraShake, 0.14);
        if (slotIdx === localIdx) {
          clashBannerText = el === "earth" ? "CONSTRUCT HURL!" : el === "fire" ? "INFERNO ABSORB!" : "TIDAL TENTACLES!";
          clashBannerTimer = 1;
        }
        return;
      }
      if (ev.kind === "melee_start") {
        const slotIdx = Number(d2.slot ?? 0);
        const slot = slots[slotIdx];
        const el = d2.element ?? slot?.element ?? "earth";
        const kind = d2.kind ?? "punch";
        const step = Number(d2.step ?? 0);
        const pos = d2.pos;
        const px = Number(pos?.x ?? slot?.sim.pos.x ?? 0);
        const py = Number(pos?.y ?? 0);
        const pz = Number(pos?.z ?? slot?.sim.pos.z ?? 0);
        _limbVelScratch.x = px;
        _limbVelScratch.y = py + 1.1;
        _limbVelScratch.z = pz;
        _limbVelScratch.vx = slot?.sim.velX ?? 0;
        _limbVelScratch.vy = slot?.sim.velY ?? 0;
        _limbVelScratch.vz = slot?.sim.velZ ?? 0;
        _limbVelScratch.gainScale = slotIdx === localIdx ? 1 : 0.84;
        _limbVelScratch.dopplerScale = 1;
        soundEngine.playMeleeSwing(kind, step, 1, _limbVelScratch);
        emitKinesisSfx("melee_swing", slotIdx, el, step >= 2 ? 1 : 0.78);
        const effortKind = kind === "kick" ? step >= 3 ? "heavy" : "kick" : step >= 3 ? "heavy" : "punch";
        _spatialScratch.x = px;
        _spatialScratch.y = py + 1.45;
        _spatialScratch.z = pz;
        _spatialScratch.vx = slot?.sim.velX ?? 0;
        _spatialScratch.vy = slot?.sim.velY ?? 0;
        _spatialScratch.vz = slot?.sim.velZ ?? 0;
        _spatialScratch.gainScale = slotIdx === localIdx ? 1 : 0.84;
        _spatialScratch.dopplerScale = 1;
        soundEngine.playVoiceEffort(slotIdx, effortKind, step >= 2 ? 0.96 : 0.78, 1, _spatialScratch);
        emitKinesisSfx("voice_effort", slotIdx, el, step >= 2 ? 0.96 : 0.78);
        return;
      }
      if (ev.kind === "hit") {
        const hitKind = String(d2.kind ?? "bending");
        const atkIdx = Number(d2.attacker ?? 0);
        const vicIdx = Number(d2.victim ?? 1);
        const el = d2.element ?? slots[atkIdx]?.element ?? "earth";
        const pos = d2.pos;
        const hx = Number(pos?.x ?? slots[vicIdx]?.sim.pos.x ?? 0);
        const hy = Number(pos?.y ?? 1);
        const hz = Number(pos?.z ?? slots[vicIdx]?.sim.pos.z ?? 0);
        const hitStop = Number(d2.hitStop ?? 0);
        const shake = Number(d2.shake ?? 0);
        const shouldLaunch = Boolean(d2.launch);
        if (hitStop > 0) hitStopTimer = Math.max(hitStopTimer, hitStop);
        if (shake > 0) cameraShake = Math.max(cameraShake, shake);
        if (hitKind === "melee") {
          const meleeKind = d2.meleeKind ?? "punch";
          const comboStep = Number(d2.comboStep ?? 0);
          const hitWall = Boolean(d2.hitWall);
          const counterHit = Boolean(d2.counterHit);
          const fxHex = getElementAccentHex(el);
          if (hitWall) {
            combatVfx.spawnSparks(hx, hy, hz, 12753761, comboStep === 2 ? 11 : 7, 4.2);
          } else {
            const isHeavyStep = comboStep >= 2 || shouldLaunch;
            combatVfx.spawnBlastFlash(hx, hy, hz, fxHex, (shouldLaunch ? 2.35 : 1.75) + (counterHit ? 0.35 : 0), shouldLaunch ? 0.26 : 0.18);
            combatVfx.spawnShockRing(hx, hy * 0.72, hz, counterHit ? 16774064 : fxHex, (isHeavyStep ? 2.4 : comboStep === 1 ? 1.9 : 1.55) + (counterHit ? 0.55 : 0));
            combatVfx.spawnSparks(hx, hy, hz, fxHex, isHeavyStep ? 14 : comboStep === 1 ? 11 : 9, isHeavyStep ? 5.6 : 4.8);
            if (counterHit) combatVfx.spawnSparks(hx, hy, hz, 16774064, 10, 6.2);
          }
          _spatialScratch.x = hx;
          _spatialScratch.y = hy;
          _spatialScratch.z = hz;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = atkIdx === localIdx || vicIdx === localIdx ? 1 : 0.86;
          _spatialScratch.dopplerScale = 1;
          soundEngine.playMeleeImpact(meleeKind, comboStep, hitWall, counterHit, 1, _spatialScratch);
          emitKinesisSfx("melee_impact", atkIdx, el, counterHit ? 1.25 : 0.9);
          if (counterHit) {
            clashBannerText = "COUNTER HIT!";
            clashBannerTimer = 0.85;
          }
          if (!hitWall && !slots[vicIdx]?.sim.combat.ko) {
            soundEngine.playVoiceHurt(vicIdx, shouldLaunch ? "launch" : "light", 1, _spatialScratch);
            emitKinesisSfx("voice_hurt", vicIdx, slots[vicIdx]?.element ?? el, shouldLaunch ? 1.05 : 0.72);
          }
        } else if (hitKind === "burn") {
          combatVfx.spawnSparks(hx, hy, hz, 16347926, 6, 3.2);
          _spatialScratch.x = hx;
          _spatialScratch.y = hy + 0.8;
          _spatialScratch.z = hz;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = vicIdx === localIdx ? 1 : 0.86;
          _spatialScratch.dopplerScale = 1;
          if (!slots[vicIdx]?.sim.combat.ko) {
            soundEngine.playVoiceHurt(vicIdx, "light", 1, _spatialScratch);
          }
        } else {
          consumeNearestVisualOffense(atkIdx, el, hx, hy, hz, 3.2);
          const fxColor = getElementAccentHex(el);
          combatVfx.spawnBlastFlash(hx, hy, hz, fxColor, shouldLaunch ? 3.2 : 2.1, shouldLaunch ? 0.3 : 0.22);
          combatVfx.spawnShockRing(hx, hy * 0.7, hz, fxColor, shouldLaunch ? 3.8 : 2.3);
          if (shouldLaunch) {
            combatVfx.spawnShockRing(hx, Math.max(0.08, hy - 0.8), hz, 16777215, 3.2);
          }
          combatVfx.spawnSparks(hx, hy, hz, fxColor, shouldLaunch ? 20 : 12, shouldLaunch ? 6.8 : 4.6);
          _spatialScratch.x = hx;
          _spatialScratch.y = hy + 0.45;
          _spatialScratch.z = hz;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = atkIdx === localIdx || vicIdx === localIdx ? 1 : 0.88;
          _spatialScratch.dopplerScale = 1;
          if (!slots[vicIdx]?.sim.combat.ko) {
            soundEngine.playVoiceHurt(vicIdx, shouldLaunch ? "launch" : "light", 1, _spatialScratch);
            emitKinesisSfx("voice_hurt", vicIdx, slots[vicIdx]?.element ?? el, shouldLaunch ? 1.05 : 0.72);
          }
        }
        return;
      }
      if (ev.kind === "melee_clash") {
        const slotA = Number(d2.slotA ?? 0);
        const slotB = Number(d2.slotB ?? 1);
        const el = d2.element ?? slots[slotA]?.element ?? "earth";
        const pos = d2.pos;
        const cx = Number(pos?.x ?? 0);
        const cy = Number(pos?.y ?? 1);
        const cz = Number(pos?.z ?? 0);
        combatVfx.spawnShockRing(cx, cy, cz, 16774064, 2.8);
        combatVfx.spawnBlastFlash(cx, cy, cz, 16774064, 1.65, 0.24);
        combatVfx.spawnSparks(cx, cy, cz, 16765286, 18, 6.2);
        hitStopTimer = Math.max(hitStopTimer, 0.085);
        cameraShake = Math.max(cameraShake, 0.24);
        clashBannerText = "STRIKE CLASH!";
        clashBannerTimer = 0.95;
        _spatialScratch.x = cx;
        _spatialScratch.y = cy;
        _spatialScratch.z = cz;
        _spatialScratch.vx = 0;
        _spatialScratch.vy = 0;
        _spatialScratch.vz = 0;
        _spatialScratch.gainScale = slotA === localIdx || slotB === localIdx ? 1 : 0.88;
        _spatialScratch.dopplerScale = 1;
        soundEngine.playMeleeImpact("punch", 2, false, true, 1, _spatialScratch);
        emitKinesisSfx("melee_clash", slotA, el, 1.2);
        return;
      }
      if (ev.kind === "clash_fx") {
        const slotA = Number(d2.slotA ?? 0);
        const slotB = Number(d2.slotB ?? 1);
        const atkIdx = Number(d2.attackerSlot ?? -1);
        const fxKind = String(d2.fxKind ?? "clash");
        const el = d2.element ?? "earth";
        const pos = d2.pos;
        const cx = Number(pos?.x ?? 0);
        const cy = Number(pos?.y ?? 0.8);
        const cz = Number(pos?.z ?? 0);
        const hitStop = Number(d2.hitStop ?? 0);
        const shake = Number(d2.shake ?? 0);
        const label = typeof d2.label === "string" ? d2.label : null;
        if (hitStop > 0) hitStopTimer = Math.max(hitStopTimer, hitStop);
        if (shake > 0) cameraShake = Math.max(cameraShake, shake);
        if (label) {
          clashBannerText = label;
          clashBannerTimer = 1.05;
        }
        if (fxKind === "steam" || fxKind === "clash") {
          consumeNearestVisualOffense(slotA, slots[slotA]?.element ?? null, cx, cy, cz, 2.8);
          consumeNearestVisualOffense(slotB, slots[slotB]?.element ?? null, cx, cy, cz, 2.8);
          if (fxKind === "steam") {
            combatVfx.spawnBlastFlash(cx, cy, cz, 16777215, 2.9, 0.3);
            combatVfx.spawnSteamCloud(cx, cy, cz, 16, 1.65);
            combatVfx.spawnShockRing(cx, cy, cz, 16317180, 3.6);
          } else {
            combatVfx.spawnBlastFlash(cx, cy, cz, 16774064, 2.6, 0.28);
            combatVfx.spawnShockRing(cx, cy, cz, 16774064, 3.4);
            combatVfx.spawnSparks(cx, cy, cz, 16765286, 16, 6.2);
          }
        } else if (fxKind === "extinguish") {
          if (atkIdx >= 0) consumeNearestVisualOffense(atkIdx, el, cx, cy, cz, 2.8);
          combatVfx.spawnSteamCloud(cx, cy, cz, 6, 0.95);
        } else if (fxKind === "redirect_water") {
          combatVfx.spawnShockRing(cx, cy, cz, 3718648, 1.8);
        } else if (fxKind === "redirect_air") {
          combatVfx.spawnShockRing(cx, cy, cz, 14742270, 2);
        } else if (fxKind === "wall_solid") {
          if (atkIdx >= 0) consumeNearestVisualOffense(atkIdx, el, cx, cy, cz, 2.8);
          combatVfx.spawnBlastFlash(cx, Math.max(0.4, cy), cz, getElementAccentHex(el), 2.1, 0.22);
          combatVfx.spawnShockRing(cx, cy * 0.5 + 0.25, cz, 14251782, 2.2);
          combatVfx.spawnSparks(cx, cy, cz, 12753761, 14, 5.2);
        } else if (fxKind === "wall_fire") {
          if (atkIdx >= 0) consumeNearestVisualOffense(atkIdx, el, cx, cy, cz, 2.8);
          if (el === "fire") {
            combatVfx.spawnBlastFlash(cx, Math.max(0.5, cy), cz, 16347926, 1.8, 0.22);
            combatVfx.spawnSparks(cx, cy, cz, 16347926, 12, 5.4);
          } else {
            combatVfx.spawnSteamCloud(cx, Math.max(0.6, cy), cz, 10, 1.25);
            combatVfx.spawnShockRing(cx, 0.6, cz, 8246268, 2);
          }
        } else if (fxKind === "vortex_capture") {
          if (atkIdx >= 0) consumeNearestVisualOffense(atkIdx, el, cx, cy, cz, 3);
          const ownerIdx = atkIdx === slotA ? slotB : slotA;
          slots[ownerIdx]?.air.captureSwirlingObject(getElementAccentHex(el), 1);
          combatVfx.spawnShockRing(cx, Math.max(0.25, cy * 0.5), cz, 8246268, 2.2);
          combatVfx.spawnSparks(cx, Math.max(0.3, cy), cz, getElementAccentHex(el), 7, 3.6);
        }
        return;
      }
      if (ev.kind === "trap_start") {
        const cIdx = Number(d2.casterSlot ?? 0);
        const vIdx = Number(d2.victimSlot ?? 1);
        const cSlot = slots[cIdx];
        const vSlot = slots[vIdx];
        if (!cSlot || !vSlot) return;
        trapSys.triggerJoinerVisual(
          cIdx,
          vIdx,
          buildTrapParticipant(cSlot),
          buildTrapParticipant(vSlot),
          slots[0].water,
          combatVfx
        );
        if (cSlot.element === "fire") {
          trapSys.getTrapWorldSpatial(
            _spatialMovTmp,
            cSlot.sim.pos,
            Math.max(cSlot.sim.jumpY, cSlot.sim.flightAlt, cSlot.sim.currentRideLift),
            vSlot.sim.pos,
            Math.max(vSlot.sim.jumpY, vSlot.sim.flightAlt, vSlot.sim.currentRideLift)
          );
          soundEngine.playFireTrapCharge("fire-trap-global", 1, _spatialMovTmp);
          emitKinesisSfx("fire_trap_charge", cIdx, "fire", 0.9);
        }
        return;
      }
      if (ev.kind === "trap_bolt") {
        const cIdx = Number(d2.casterSlot ?? 0);
        const vIdx = Number(d2.victimSlot ?? 1);
        const cSlot = slots[cIdx];
        const vSlot = slots[vIdx];
        if (!cSlot || !vSlot) return;
        trapSys.triggerJoinerBolt(
          buildTrapParticipant(cSlot),
          buildTrapParticipant(vSlot),
          slots[0].water,
          combatVfx
        );
        trapSys.getTrapWorldSpatial(
          _spatialMovTmp,
          cSlot.sim.pos,
          Math.max(cSlot.sim.jumpY, cSlot.sim.flightAlt, cSlot.sim.currentRideLift),
          vSlot.sim.pos,
          Math.max(vSlot.sim.jumpY, vSlot.sim.flightAlt, vSlot.sim.currentRideLift)
        );
        soundEngine.triggerFireTrapBolt("fire-trap-global", 1, _spatialMovTmp);
        emitKinesisSfx("fire_trap", cIdx, "fire", 1);
        clashBannerText = "LIGHTNING STRIKE!";
        clashBannerTimer = 1;
        cameraShake = Math.max(cameraShake, 0.16);
        return;
      }
      if (ev.kind === "trap_impact") {
        const cIdx = Number(d2.casterSlot ?? 0);
        const vIdx = Number(d2.victimSlot ?? 1);
        const el = d2.element ?? slots[cIdx]?.element ?? "earth";
        const pos = d2.pos;
        const vx = Number(pos?.x ?? slots[vIdx]?.sim.pos.x ?? 0);
        const vy = Number(pos?.y ?? 0);
        const vz = Number(pos?.z ?? slots[vIdx]?.sim.pos.z ?? 0);
        _evPosTmp.set(vx, vy, vz);
        trapSys.applyJoinerImpact(cIdx, vIdx, el, _evPosTmp, vy, combatVfx);
        hitStopTimer = Math.max(hitStopTimer, 0.065);
        cameraShake = Math.max(cameraShake, 0.24);
        if (typeof d2.bannerText === "string") {
          clashBannerText = d2.bannerText;
          clashBannerTimer = 1.1;
        }
        _spatialMovTmp.x = vx;
        _spatialMovTmp.y = vy + 1.1;
        _spatialMovTmp.z = vz;
        _spatialMovTmp.vx = 0;
        _spatialMovTmp.vy = 0;
        _spatialMovTmp.vz = 0;
        if (el === "earth") {
          soundEngine.playEarthGroundRise(`trap-${cIdx}`, 1.08, 1, _spatialMovTmp);
          emitKinesisSfx("earth_trap", cIdx, el, 1.08);
        } else if (el === "fire") {
          soundEngine.playFireTrapShock("fire-trap-global", 1, _spatialMovTmp);
          emitKinesisSfx("fire_trap_shock", cIdx, el, 1);
        }
        return;
      }
      if (ev.kind === "trap_tap") {
        const vIdx = Number(d2.victimSlot ?? 1);
        const el = d2.element ?? trapSys.getTrapElement() ?? "earth";
        const pos = d2.pos;
        const vx = Number(pos?.x ?? slots[vIdx]?.sim.pos.x ?? 0);
        const vy = Number(pos?.y ?? 0);
        const vz = Number(pos?.z ?? slots[vIdx]?.sim.pos.z ?? 0);
        _evPosTmp.set(vx, vy, vz);
        trapSys.applyJoinerTap(el, _evPosTmp, vy, combatVfx);
        return;
      }
      if (ev.kind === "trap_break") {
        const cIdx = Number(d2.casterSlot ?? 0);
        const vIdx = Number(d2.victimSlot ?? 1);
        const el = d2.element ?? trapSys.getTrapElement() ?? "earth";
        const brokenFree = Boolean(d2.brokenFree);
        const wasTrapped = Boolean(d2.wasTrapped);
        const pos = d2.pos;
        const vx = Number(pos?.x ?? slots[vIdx]?.sim.pos.x ?? 0);
        const vy = Number(pos?.y ?? 0);
        const vz = Number(pos?.z ?? slots[vIdx]?.sim.pos.z ?? 0);
        _spatialMovTmp.x = vx;
        _spatialMovTmp.y = vy + 1.1;
        _spatialMovTmp.z = vz;
        _spatialMovTmp.vx = 0;
        _spatialMovTmp.vy = 0;
        _spatialMovTmp.vz = 0;
        if (wasTrapped) {
          _evPosTmp.set(vx, vy, vz);
          trapSys.applyJoinerBreak(el, _evPosTmp, vy, brokenFree, combatVfx);
          cameraShake = Math.max(cameraShake, brokenFree ? 0.28 : 0.22);
          if (el === "earth") {
            soundEngine.triggerEarthBoulderSmash(1.12, 1, _spatialMovTmp);
            emitKinesisSfx("earth_trap_break", cIdx, el, 1.12);
          } else if (el === "fire") {
            soundEngine.cutFireTrapVoice("fire-trap-global", true, _spatialMovTmp);
          }
        } else {
          trapSys.clear();
          if (el === "fire") {
            soundEngine.cutFireTrapVoice("fire-trap-global", false, _spatialMovTmp);
          }
        }
        if (typeof d2.bannerText === "string") {
          clashBannerText = d2.bannerText;
          clashBannerTimer = 1.1;
        }
      }
    });
    window.KinesisGame = {
      version: GAME_VERSION,
      startMatch: (config) => {
        if (propsRef.current.onExternalStartMatch) {
          propsRef.current.onExternalStartMatch(config);
        } else {
          triggerReset(propsRef.current.mode);
        }
      },
      stopMatch: () => {
        clearAllSlotBending();
        if (propsRef.current.onExternalStopMatch) {
          propsRef.current.onExternalStopMatch();
        } else {
          triggerReset("solo");
        }
      },
      getSnapshot: buildGameSnapshot,
      applySnapshot: applyGameSnapshot
    };
    const unsubAudioUnlock = soundEngine.onAudioUnlocked(() => {
      for (const s of slots) {
        if (s.active) {
          soundEngine.prewarmElement(s.element, s.index);
        }
      }
    });
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const q = propsRef.current.graphicsQuality ?? "high";
      const dprCap = q === "low" ? 0.85 : q === "medium" ? 1.25 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    function afterDraw(cb) {
      const gl = renderer.getContext();
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }
    function clearHumanRideState(slot) {
      const pRef = propsRef.current;
      slot.gpRideMode = "none";
      if (slot.control === "p1" && pRef.mode !== "multiplayer") {
        pRef.onExitRockRide?.();
      }
      if (slot.control !== "ai" && pRef.playerInputsRef?.current) {
        const pNum = slot.control === "p1" ? 1 : slot.control === "p2" ? 2 : slot.control === "p3" ? 3 : 4;
        const entry = pRef.playerInputsRef.current[pNum];
        if (entry) {
          entry.rideMode = "none";
          entry.ascendHeld = false;
          entry.descendHeld = false;
        }
      }
      if (slot.control === "p2") {
        p2KbRideMode = "none";
      }
    }
    function getCombinedRaisedFloorAt(x, z, fighterY, excludeSlotIdx = -1) {
      let maxH = 0;
      for (let k = 0; k < MAX_FIGHTERS; k++) {
        if (!slots[k].active && k !== 0) continue;
        const h = slots[k].earth.getRaisedLandHeightAt(x, z, fighterY, k !== excludeSlotIdx);
        if (h > maxH) maxH = h;
      }
      return maxH;
    }
    const resolveFootstepSurface = (x, z) => {
      for (let k = 0; k < MAX_FIGHTERS; k++) {
        if ((slots[k].active || k === 0) && slots[k].water.isInArenaWater(x, z)) {
          return "water";
        }
      }
      if (appliedWeather === "snow") return "snow";
      return appliedArenaTheme === "earth" ? "earth" : "stone";
    };
    function stepSlotRideVisualsAndAudio(slotIdx, isRidingVisual, isSpecialFlight, isNormalRide, groundFloorY, speedMs, dt, applyRideResultLift, stepPrevX = 0, stepPrevZ = 0) {
      const slot = slots[slotIdx];
      const f = slot.sim;
      const rig = slot.rig;
      const el = slot.element;
      const isHuman = slot.control !== "ai";
      const earthSys = slot.earth;
      const fireSys = slot.fire;
      const airSys = slot.air;
      const waterSys = slot.water;
      const activeCharAlt = isSpecialFlight ? f.flightAlt : groundFloorY;
      const earthRideLift = earthSys.updateRockRide(
        el === "earth" && isRidingVisual,
        el === "earth" && isSpecialFlight,
        f.pos.x,
        activeCharAlt,
        f.pos.z,
        f.heading,
        speedMs,
        dt,
        groundFloorY
      );
      if (applyRideResultLift && el === "earth" && isSpecialFlight && earthSys.consumeRideShattered()) {
        f.jumpY = Math.max(0, f.flightAlt);
        f.jumpVy = 1.2;
        f.isAirborne = true;
        f.airJumpsUsed = 0;
        f.flightAlt = 0;
        f.flightVy = 0;
        f.wasSpecialFlight = false;
        if (isHuman) {
          clearHumanRideState(slot);
          clashBannerText = `${slot.label}: MOUNTAIN SHATTERED!`;
          clashBannerTimer = 0.95;
        } else {
          slot.ai.cancelFlight();
        }
        cameraShake = Math.max(cameraShake, 0.22);
      }
      if (applyRideResultLift) {
        const stepInvDtRide = dt > 1e-4 ? 1 / dt : 0;
        f.velX = (f.pos.x - stepPrevX) * stepInvDtRide;
        f.velZ = (f.pos.z - stepPrevZ) * stepInvDtRide;
        f.velY = isSpecialFlight ? f.flightVy : f.jumpVy;
      }
      _rideSpatialScratch.x = f.pos.x;
      _rideSpatialScratch.y = (isSpecialFlight ? f.flightAlt : f.jumpY) + 0.45;
      _rideSpatialScratch.z = f.pos.z;
      _rideSpatialScratch.vx = f.velX;
      _rideSpatialScratch.vy = f.velY;
      _rideSpatialScratch.vz = f.velZ;
      _rideSpatialScratch.gainScale = isHuman ? 1 : 0.84;
      const rideSpatial = _rideSpatialScratch;
      soundEngine.updateEarthRideAudio(
        `earth-ride-${slotIdx}`,
        el === "earth" && isRidingVisual && !f.combat.ko,
        el === "earth" && isSpecialFlight,
        earthSys.getRockRideBlend(),
        speedMs,
        f.flightVy,
        1,
        rideSpatial
      );
      if (el === "earth" && !f.combat.ko) {
        const mountAmp = earthSys.consumeRockRideMount();
        if (mountAmp > 0) {
          soundEngine.playEarthGroundRise(`earth-ride-mount-${slotIdx}`, mountAmp, 1, rideSpatial);
        }
        const climbAmp = earthSys.consumeRockRideVerticalShift();
        if (climbAmp > 0) {
          soundEngine.playEarthGroundRise(`earth-climb-${slotIdx}`, climbAmp, 1, rideSpatial);
        }
      }
      const fireHoverLift = fireSys.updateRocketHover(
        el === "fire" && isRidingVisual,
        el === "fire" && isSpecialFlight,
        rig,
        f.pos.x,
        f.pos.z,
        f.heading,
        speedMs,
        dt,
        isSpecialFlight ? f.flightVy : f.jumpVy
      );
      soundEngine.updateFireRideAudio(
        `fire-ride-${slotIdx}`,
        el === "fire" && isRidingVisual && !f.combat.ko,
        el === "fire" && isSpecialFlight,
        isSpecialFlight ? fireSys.getFlightJetBlend() : fireSys.getHoverBlend(),
        speedMs,
        isSpecialFlight ? f.flightVy : f.jumpVy,
        1,
        rideSpatial
      );
      if (el === "fire" && !f.combat.ko) {
        const hoverIgnite = fireSys.consumeHoverIgnite();
        if (hoverIgnite > 0) {
          soundEngine.triggerFireHoverIgnite(hoverIgnite, 1, rideSpatial);
        }
      }
      const airScooterLift = airSys.updateAirScooter(
        el === "air" && isRidingVisual,
        el === "air" && isSpecialFlight,
        f.pos.x,
        isSpecialFlight ? f.flightAlt : f.jumpY,
        f.pos.z,
        f.heading,
        speedMs,
        dt
      );
      soundEngine.updateAirRideAudio(
        `air-ride-${slotIdx}`,
        el === "air" && isRidingVisual && !f.combat.ko,
        el === "air" && isSpecialFlight,
        isSpecialFlight ? airSys.getFlightBlend() : airSys.getScooterBlend(),
        speedMs,
        1,
        rideSpatial
      );
      const iceRideLift = waterSys.updateIceRide(
        el === "water" && isRidingVisual,
        el === "water" && isSpecialFlight,
        f.pos.x,
        activeCharAlt,
        f.pos.z,
        f.heading,
        speedMs,
        dt
      );
      soundEngine.updateIceRideAudio(
        `slot-${slotIdx}`,
        el === "water" && isRidingVisual && !f.combat.ko,
        waterSys.getIceRideBlend(),
        speedMs,
        el === "water" && isSpecialFlight,
        waterSys.consumeIceTrailFrozen(),
        1,
        rideSpatial
      );
      if (applyRideResultLift) {
        f.currentRideLift = f.wasSpecialFlight && isSpecialFlight ? f.flightAlt : Math.max(
          isNormalRide && el === "earth" ? groundFloorY + earthRideLift : 0,
          fireHoverLift,
          airScooterLift,
          isNormalRide && el === "water" ? groundFloorY + iceRideLift : 0
        );
      }
      if (slotIdx === getLocalPrimarySlotIdx()) {
        const curHorizSpd = f.isAirborne ? Math.hypot(f.airVelX, f.airVelZ) : speedMs;
        const curVertSpd = isSpecialFlight ? f.flightVy : f.jumpVy;
        soundEngine.updateMovementAirAudio({
          groundSpeedMs: speedMs,
          sprintBlend: f.sprintHoldBlend,
          airSpeedMs: curHorizSpd,
          verticalSpeedMs: curVertSpd,
          isFlying: isSpecialFlight && el !== "air" && el !== "fire" && !f.combat.ko,
          isAirborne: f.isAirborne && !f.combat.ko,
          diveBlend: f.fallDiveBlend,
          isDodging: f.dodgeActive
        });
      }
    }
    function stepSlotBendingVisualsAndAudio(slotIdx, incapacitated, curCharAlt, aimTarget, activeCam, dt) {
      const slot = slots[slotIdx];
      const f = slot.sim;
      const rig = slot.rig;
      const el = slot.element;
      const isHuman = slot.control !== "ai";
      const earthSys = slot.earth;
      const fireSys = slot.fire;
      const airSys = slot.air;
      const waterSys = slot.water;
      if (waterSys.isRingRedirectActive() && (incapacitated || el !== "water")) {
        if (f.activeAttack === "leg1") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        waterSys.interruptRingRedirect();
      }
      if (waterSys.isPunchPreReleaseActive() && (incapacitated || el !== "water")) {
        if (f.activeAttack === "hand1") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        waterSys.interruptWaterPunchPreRelease();
      }
      if (waterSys.isOctopusMoveActive() && (incapacitated || el !== "water")) {
        if (f.activeAttack === "hand2") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        waterSys.interruptOctopusWhips();
      }
      if (waterSys.isFreezePreReleaseActive() && (incapacitated || el !== "water")) {
        if (f.activeAttack === "leg2") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        waterSys.interruptFreezePreRelease();
      }
      if (earthSys.isBoulderPreLaunchActive() && (incapacitated || el !== "earth")) {
        if (f.activeAttack === "hand1" || f.activeAttack === "hand2" || f.activeAttack === "leg1" || f.activeAttack === "leg2") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        earthSys.interruptBoulderPreLaunch();
      }
      if (airSys.isPreLaunchActive() && (incapacitated || el !== "air")) {
        if (f.activeAttack === "hand1" || f.activeAttack === "hand2" || f.activeAttack === "leg1" || f.activeAttack === "leg2") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        airSys.interruptPreLaunch();
      }
      if (fireSys.isPreLaunchActive() && (incapacitated || el !== "fire")) {
        if (f.activeAttack === "hand1" || f.activeAttack === "hand2" || f.activeAttack === "leg1" || f.activeAttack === "leg2") {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
        fireSys.interruptPreLaunch();
      }
      earthSys.update(dt, aimTarget);
      fireSys.update(dt, rig, f.heading, activeCam.quaternion, activeCam.position, aimTarget);
      airSys.update(dt, rig, f.pos.x, f.pos.z, f.heading, aimTarget);
      waterSys.update(
        dt,
        rig,
        f.pos.x,
        f.pos.z,
        f.heading,
        aimTarget,
        el === "water" && !f.combat.ko,
        f.chargingType !== null
      );
      _fighterSpatialScratch.x = f.pos.x;
      _fighterSpatialScratch.y = curCharAlt + 1.05;
      _fighterSpatialScratch.z = f.pos.z;
      _fighterSpatialScratch.vx = f.velX;
      _fighterSpatialScratch.vy = f.velY;
      _fighterSpatialScratch.vz = f.velZ;
      _fighterSpatialScratch.gainScale = isHuman ? 1 : 0.86;
      const fighterSpatial = _fighterSpatialScratch;
      if (slot.waterRingSoundOn || slot.waterPunchSoundOn || slot.waterOctopusSoundOn || slot.waterFreezeSoundOn) {
        soundEngine.updateWaterVoiceSpatial(`slot-${slotIdx}`, fighterSpatial);
      }
      const ringDisturbed = waterSys.consumeRingRedirectDisturbed();
      if (slot.waterRingSoundOn) {
        if (ringDisturbed || el !== "water" || f.combat.ko) {
          slot.waterRingSoundOn = false;
          soundEngine.cutWaterRingRedirect(`slot-${slotIdx}`, true, fighterSpatial);
        } else if (!waterSys.isRingRedirectActive()) {
          slot.waterRingSoundOn = false;
          soundEngine.stopWaterRingRedirect(`slot-${slotIdx}`, 0.05);
        }
      }
      const punchDisturbed = waterSys.consumeWaterPunchDisturbed();
      const punchSplashAmp = waterSys.consumeWaterPunchSplash();
      if (slot.waterPunchSoundOn) {
        if (punchDisturbed || el !== "water" || f.combat.ko) {
          slot.waterPunchSoundOn = false;
          soundEngine.cutWaterRingRedirect(`slot-${slotIdx}`, true, fighterSpatial);
        } else if (punchSplashAmp > 0) {
          slot.waterPunchSoundOn = false;
          soundEngine.triggerWaterPunchSolidSplash(`slot-${slotIdx}`, punchSplashAmp, fighterSpatial);
        } else if (!waterSys.isPunchMoveActive()) {
          slot.waterPunchSoundOn = false;
        }
      } else if (punchSplashAmp > 0 && el === "water" && !f.combat.ko) {
        soundEngine.triggerWaterPunchSolidSplash(`slot-${slotIdx}`, punchSplashAmp, fighterSpatial);
      }
      const octopusDisturbed = waterSys.consumeOctopusDisturbed();
      if (slot.waterOctopusSoundOn) {
        if (octopusDisturbed || el !== "water" || f.combat.ko) {
          slot.waterOctopusSoundOn = false;
          soundEngine.cutWaterRingRedirect(`slot-${slotIdx}`, true, fighterSpatial);
        } else if (!waterSys.isOctopusMoveActive()) {
          slot.waterOctopusSoundOn = false;
          soundEngine.stopWaterRingRedirect(`slot-${slotIdx}`, 0.06);
        }
      }
      if (el === "water" && !f.combat.ko && !octopusDisturbed) {
        for (let w = 0; w < 6; w++) {
          const whipSplashAmp = waterSys.consumeOctopusWhipSplash(w);
          if (whipSplashAmp > 0) {
            soundEngine.triggerWaterOctopusWhipSplash(`slot-${slotIdx}`, w, whipSplashAmp, fighterSpatial);
          }
        }
      }
      const freezeDisturbed = waterSys.consumeFreezeDisturbed();
      const freezeRayAmp = waterSys.consumeFreezeRaySurge();
      if (slot.waterFreezeSoundOn) {
        if (freezeDisturbed || el !== "water" || f.combat.ko) {
          slot.waterFreezeSoundOn = false;
          soundEngine.cutWaterRingRedirect(`slot-${slotIdx}`, true, fighterSpatial);
        } else if (freezeRayAmp > 0) {
          slot.waterFreezeSoundOn = false;
          soundEngine.triggerFreezeRaySurge(`slot-${slotIdx}`, freezeRayAmp, fighterSpatial);
        } else if (!waterSys.isFreezeMoveActive()) {
          slot.waterFreezeSoundOn = false;
        }
      } else if (freezeRayAmp > 0 && el === "water" && !f.combat.ko && !freezeDisturbed) {
        soundEngine.triggerFreezeRaySurge(`slot-${slotIdx}`, freezeRayAmp, fighterSpatial);
      }
      if (el === "water" && !f.combat.ko && !freezeDisturbed) {
        for (let si = 0; si < 8; si++) {
          const spikeAmp = waterSys.consumeFreezeSpikeErupt(si);
          if (spikeAmp > 0) {
            soundEngine.triggerFreezeSpikeErupt(`slot-${slotIdx}`, si, spikeAmp, fighterSpatial);
          }
        }
      }
      const earthDisturbed = earthSys.consumeBoulderDisturbed();
      const earthStompAmp = earthSys.consumeEarthStomp();
      const earthRiseAmp = earthSys.consumeBoulderRise();
      if (slot.earthPunchSoundOn && (earthDisturbed || el !== "earth" || f.combat.ko)) {
        slot.earthPunchSoundOn = false;
        earthSys.getBoulderRisePos(_spatialVecTmp);
        _spatialScratch.x = _spatialVecTmp.x;
        _spatialScratch.y = _spatialVecTmp.y;
        _spatialScratch.z = _spatialVecTmp.z;
        _spatialScratch.vx = 0;
        _spatialScratch.vy = 0;
        _spatialScratch.vz = 0;
        _spatialScratch.gainScale = isHuman ? 1 : 0.86;
        soundEngine.cutEarthMove(`earth-${slotIdx}`, earthDisturbed, _spatialScratch);
      } else if (slot.earthPunchSoundOn) {
        earthSys.getBoulderRisePos(_spatialVecTmp);
        _spatialScratch.x = _spatialVecTmp.x;
        _spatialScratch.y = _spatialVecTmp.y;
        _spatialScratch.z = _spatialVecTmp.z;
        _spatialScratch.vx = f.velX;
        _spatialScratch.vy = f.velY;
        _spatialScratch.vz = f.velZ;
        _spatialScratch.gainScale = isHuman ? 1 : 0.86;
        soundEngine.updateEarthVoiceSpatial(`earth-${slotIdx}`, _spatialScratch);
      }
      if (el === "earth" && !f.combat.ko && !earthDisturbed) {
        if (earthStompAmp > 0) {
          earthSys.getEarthStompPos(_spatialVecTmp);
          _spatialScratch.x = _spatialVecTmp.x;
          _spatialScratch.y = _spatialVecTmp.y;
          _spatialScratch.z = _spatialVecTmp.z;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = isHuman ? 1 : 0.88;
          soundEngine.triggerEarthStomp(earthStompAmp, 1, _spatialScratch);
        }
        if (earthRiseAmp > 0) {
          slot.earthPunchSoundOn = true;
          earthSys.getBoulderRisePos(_spatialVecTmp);
          _spatialScratch.x = _spatialVecTmp.x;
          _spatialScratch.y = _spatialVecTmp.y;
          _spatialScratch.z = _spatialVecTmp.z;
          _spatialScratch.vx = 0;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = 0;
          _spatialScratch.gainScale = isHuman ? 1 : 0.88;
          soundEngine.playEarthGroundRise(`earth-${slotIdx}`, earthRiseAmp, 1, _spatialScratch);
        }
        let earthThrow = earthSys.consumeBoulderThrowSwing();
        while (earthThrow) {
          slot.earthPunchSoundOn = false;
          soundEngine.triggerEarthThrowSwing(`earth-${slotIdx}`, earthThrow.intensity, 1, earthThrow);
          earthThrow = earthSys.consumeBoulderThrowSwing();
        }
        let quakeSpike = earthSys.consumeQuakeSpike();
        while (quakeSpike) {
          soundEngine.triggerEarthQuakeSpike(
            quakeSpike.index,
            quakeSpike.total,
            quakeSpike.intensity,
            1,
            quakeSpike
          );
          quakeSpike = earthSys.consumeQuakeSpike();
        }
      }
      if (!f.combat.ko) {
        let earthBreak = earthSys.consumeBoulderBreak();
        while (earthBreak) {
          soundEngine.triggerEarthBoulderSmash(earthBreak.intensity, 1, earthBreak);
          earthBreak = earthSys.consumeBoulderBreak();
        }
      }
      if (airSys.getShotSpatial(_spatialMovTmp)) {
        soundEngine.updateAirVoiceSpatial(`air-shot-${slotIdx}`, _spatialMovTmp);
      }
      if (airSys.getTornadoSpatial(_spatialMovTmp)) {
        soundEngine.updateAirVoiceSpatial(`air-tornado-${slotIdx}`, _spatialMovTmp);
      }
      if (slot.airFlowShieldSoundOn) {
        soundEngine.updateAirVoiceSpatial(`air-flow-${slotIdx}`, fighterSpatial);
      }
      const shotRelCharge = airSys.consumeShotRelease();
      if (shotRelCharge >= 0 && el === "air" && !f.combat.ko) {
        slot.airShotSoundOn = false;
        const hasShot = airSys.getShotSpatial(_spatialMovTmp);
        soundEngine.triggerAirShotRelease(
          `air-shot-${slotIdx}`,
          shotRelCharge,
          1,
          hasShot ? _spatialMovTmp : fighterSpatial
        );
      } else if (slot.airShotSoundOn && (!airSys.isShotActive() || el !== "air" || f.combat.ko)) {
        slot.airShotSoundOn = false;
        soundEngine.cutAirVoice(`air-shot-${slotIdx}`);
      }
      const torRelCharge = airSys.consumeTornadoRelease();
      if (torRelCharge >= 0 && el === "air" && !f.combat.ko) {
        const hasTor = airSys.getTornadoSpatial(_spatialMovTmp);
        soundEngine.triggerAirTornadoLoop(
          `air-tornado-${slotIdx}`,
          torRelCharge,
          3.8 + torRelCharge * 3.2,
          1,
          hasTor ? _spatialMovTmp : fighterSpatial
        );
      }
      if (slot.airTornadoSoundOn && (!airSys.isTornadoActive() || el !== "air" || f.combat.ko)) {
        slot.airTornadoSoundOn = false;
        soundEngine.cutAirVoice(`air-tornado-${slotIdx}`);
      }
      const shieldBroken = airSys.consumeFlowShieldBroken();
      if (slot.airFlowShieldSoundOn && (shieldBroken || !airSys.isFlowShieldActive() || el !== "air" || f.combat.ko)) {
        slot.airFlowShieldSoundOn = false;
        soundEngine.cutAirVoice(`air-flow-${slotIdx}`);
      }
      if (slot.airVortexSoundOn && (!airSys.isPushActive() || el !== "air" || f.combat.ko)) {
        slot.airVortexSoundOn = false;
        soundEngine.cutAirVoice(`air-push-${slotIdx}`);
      }
      if (!f.combat.ko) {
        let airImp = airSys.consumeAirImpact();
        while (airImp) {
          soundEngine.playAirImpact(
            airImp.intensity,
            1,
            airImp.hasPos ? airImp : fighterSpatial
          );
          airImp = airSys.consumeAirImpact();
        }
      }
      if (slot.fireStreamSoundOn) {
        soundEngine.updateFireVoiceSpatial(`fire-stream-${slotIdx}`, fighterSpatial);
      }
      if (slot.fireBarrageSoundOn) {
        soundEngine.updateFireVoiceSpatial(`fire-barrage-${slotIdx}`, fighterSpatial);
      }
      if (slot.fireShieldSoundOn) {
        soundEngine.updateFireVoiceSpatial(`fire-shield-${slotIdx}`, fighterSpatial);
      }
      if (slot.fireKickSoundOn) {
        soundEngine.updateFireVoiceSpatial(`fire-kick-${slotIdx}`, fighterSpatial);
      }
      if (slot.fireSpecialSoundOn) {
        soundEngine.updateFireVoiceSpatial(`fire-spec-${slotIdx}`, fighterSpatial);
      }
      if (slot.fireStreamSoundOn && (!fireSys.isStreamActive() || el !== "fire" || f.combat.ko || incapacitated)) {
        slot.fireStreamSoundOn = false;
        soundEngine.cutFireVoice(`fire-stream-${slotIdx}`);
      }
      if (slot.fireBarrageSoundOn && (!fireSys.isBarragePreLaunchActive() || el !== "fire" || f.combat.ko || incapacitated)) {
        slot.fireBarrageSoundOn = false;
        if (el !== "fire" || f.combat.ko || incapacitated) {
          soundEngine.cutFireVoice(`fire-barrage-${slotIdx}`);
        }
      }
      const fireShieldBroken = fireSys.consumeShieldBroken();
      if (slot.fireShieldSoundOn && (fireShieldBroken || !fireSys.isShieldActive() || el !== "fire" || f.combat.ko)) {
        slot.fireShieldSoundOn = false;
        soundEngine.cutFireVoice(`fire-shield-${slotIdx}`);
      }
      if (slot.fireKickSoundOn && (el !== "fire" || f.combat.ko || incapacitated)) {
        slot.fireKickSoundOn = false;
        soundEngine.cutFireVoice(`fire-kick-${slotIdx}`);
      } else if (slot.fireKickSoundOn && !fireSys.isKickWaveActive()) {
        slot.fireKickSoundOn = false;
      }
      if (slot.fireSpecialSoundOn && (el !== "fire" || f.combat.ko || incapacitated)) {
        slot.fireSpecialSoundOn = false;
        soundEngine.cutFireVoice(`fire-spec-${slotIdx}`);
      }
      if (!f.combat.ko) {
        let fireLaunch = fireSys.consumeFireLaunch();
        while (fireLaunch) {
          if (fireLaunch.kind === "absorbed") {
            slot.fireSpecialSoundOn = false;
            soundEngine.cutFireVoice(`fire-spec-${slotIdx}`);
            soundEngine.triggerFireBlast(1, 0.68, 1, fireLaunch);
          } else if (fireLaunch.attackType === "leg2") {
            soundEngine.playMeleeSwing("kick", Math.round(fireLaunch.charge), 0.9, fireLaunch);
            soundEngine.triggerFireBlast(fireLaunch.charge, 0.86, 1, fireLaunch);
          } else {
            soundEngine.triggerFireBlast(fireLaunch.charge, 1.02, 1, fireLaunch);
          }
          fireLaunch = fireSys.consumeFireLaunch();
        }
        let fireImp = fireSys.consumeFireImpact();
        while (fireImp) {
          soundEngine.playFireImpact(
            fireImp.intensity,
            fireImp.isSteam,
            1,
            fireImp.hasPos ? fireImp : fighterSpatial
          );
          fireImp = fireSys.consumeFireImpact();
        }
      }
    }
    function updateFighterStep(slotIdx, worldMoveDir, moveMag, wantsDodgeDir, rideModeVal, wantsJump, wantsAscend, wantsDescend, wantsAttack, wantsMelee, wantsSpecial, chargingType, isDuel, targetSlotIdx, aimTarget, trapOut, activeCam, dt) {
      const slot = slots[slotIdx];
      const f = slot.sim;
      const rig = slot.rig;
      const el = slot.element;
      const isHuman = slot.control !== "ai";
      const isP1SoloHud = slot.control === "p1" && propsRef.current.mode !== "multiplayer";
      const oppSlot = slots[targetSlotIdx] ?? slots[slotIdx === 0 ? 1 : 0];
      const opponentPos = oppSlot.sim.pos;
      const opponentAirY = Math.max(oppSlot.sim.jumpY, oppSlot.sim.flightAlt, oppSlot.sim.currentRideLift);
      const opponentCombat = oppSlot.sim.combat;
      const earthSys = slot.earth;
      const fireSys = slot.fire;
      const airSys = slot.air;
      const waterSys = slot.water;
      const isTrappedVictim = trapOut !== null && trapOut.victimHeld && trapOut.victimSlot === slotIdx;
      const isTrapCaster = trapOut !== null && trapOut.casterSlot === slotIdx && (trapOut.stage === "charging_bolt" || trapOut.stage === "post_hit_open" || trapOut.stage === "trapped");
      const isTrapCasterPose = isTrapCaster || trapOut !== null && trapOut.casterSlot === slotIdx && trapOut.stage === "projectile";
      const hardIncapacitated = f.combat.ko || f.combat.reaction === "launched" || f.combat.reaction === "knockdown" || f.combat.reaction === "getup" || isTrappedVictim || isTrapCaster;
      const incapacitated = hardIncapacitated || f.combat.reaction === "hitstun";
      if (f.dodgeCooldown > 0) f.dodgeCooldown = Math.max(0, f.dodgeCooldown - dt);
      if (f.specialCooldown > 0) f.specialCooldown = Math.max(0, f.specialCooldown - dt);
      const SUPERHERO_LAND_DUR = 0.88;
      if (f.specialPoseTimer > 0) f.specialPoseTimer = Math.max(0, f.specialPoseTimer - dt);
      if (f.earthRiseAnimTimer > 0) f.earthRiseAnimTimer = Math.max(0, f.earthRiseAnimTimer - dt);
      if (f.superheroLandTimer > 0) f.superheroLandTimer = Math.max(0, f.superheroLandTimer - dt);
      if (f.landAnimTimer > 0) f.landAnimTimer = Math.max(0, f.landAnimTimer - dt);
      const isSpecialFlight = rideModeVal === "special" && !hardIncapacitated;
      if (!isSpecialFlight || el !== "earth") {
        f.earthRiseAnimTimer = 0;
        f.earthCatchFalling = false;
      }
      if (f.superheroLandTimer > 0 && (incapacitated || isSpecialFlight || f.isAirborne || f.superheroLandTimer < SUPERHERO_LAND_DUR - 0.24 && (wantsAttack !== null || wantsMelee !== null || wantsDodgeDir !== 0 || wantsJump))) {
        f.superheroLandTimer = 0;
      }
      if (f.landAnimTimer > 0 && (incapacitated || isSpecialFlight || f.isAirborne || f.landAnimTimer < f.landAnimDur - 0.16 && (wantsAttack !== null || wantsMelee !== null || wantsDodgeDir !== 0 || wantsJump))) {
        f.landAnimTimer = 0;
        f.landSlideVelX = 0;
        f.landSlideVelZ = 0;
      }
      if (f.combat.reaction === "none") {
        f.combat.wasInFlight = f.wasSpecialFlight || isSpecialFlight;
      }
      const curAltForMelee = Math.max(f.jumpY, f.flightAlt, f.currentRideLift);
      const oppDistForMelee = isDuel ? Math.hypot(opponentPos.x - f.pos.x, opponentPos.z - f.pos.z) : 99;
      const oppHeightOkForMelee = isDuel && Math.abs(curAltForMelee - opponentAirY) < 1.55;
      const activeMeleeProgForAim = f.meleeKind ? f.meleeElapsed / Math.max(0.05, f.meleeDuration) : 0;
      const wantsMeleeFacingLock = isDuel && !f.isAirborne && (wantsMelee !== null && oppDistForMelee < 3.35 && oppHeightOkForMelee || f.meleeKind !== null && activeMeleeProgForAim < 0.44 && oppDistForMelee < 3.35 && oppHeightOkForMelee || (wantsMelee !== null || f.meleeKind !== null) && moveMag < 0.22);
      if (isDuel && !f.combat.ko && f.combat.reaction === "none" && !isTrappedVictim && !f.dodgeActive && !f.flipActive && (isTrapCasterPose || wantsMeleeFacingLock)) {
        const desiredAim = Math.atan2(opponentPos.x - f.pos.x, opponentPos.z - f.pos.z);
        if (isTrapCasterPose) {
          f.heading = desiredAim;
        } else {
          const meleeTurnRate = f.meleeKind === null ? 18 : activeMeleeProgForAim < 0.22 ? 22 : activeMeleeProgForAim < 0.42 ? 8.5 : 12;
          f.heading += shortestAngleDiff(f.heading, desiredAim) * (1 - Math.exp(-meleeTurnRate * dt));
        }
      }
      if (wantsDodgeDir !== 0 && !incapacitated && !f.dodgeActive && f.dodgeCooldown <= 0) {
        if (isDuel) {
          _dodgeDirTmp.subVectors(opponentPos, f.pos);
          _dodgeDirTmp.y = 0;
          if (_dodgeDirTmp.lengthSq() < 1e-5) _dodgeDirTmp.set(Math.sin(f.heading), 0, Math.cos(f.heading));
          _dodgeDirTmp.normalize();
          _dodgeLatTmp.crossVectors(_dodgeDirTmp, THREE.Object3D.DEFAULT_UP).normalize();
        } else {
          activeCam.getWorldDirection(_focusCamForward);
          _focusCamForward.y = 0;
          if (_focusCamForward.lengthSq() < 1e-5) _focusCamForward.set(0, 0, -1);
          _focusCamForward.normalize();
          _dodgeLatTmp.crossVectors(_focusCamForward, THREE.Object3D.DEFAULT_UP).normalize();
        }
        f.dodgeActive = true;
        f.dodgeDir = wantsDodgeDir;
        f.dodgeElapsed = 0;
        f.dodgeCooldown = 0.38;
        f.dodgeMoveVec.copy(_dodgeLatTmp).multiplyScalar(wantsDodgeDir);
        f.combat.invulnAge = Math.max(f.combat.invulnAge, 0.28);
        if (isDuel && f.combat.energy >= 6) {
          f.combat.energy = Math.max(0, f.combat.energy - 6);
        }
        combatVfx.spawnShockRing(f.pos.x, Math.max(0.05, Math.max(f.jumpY, f.flightAlt, f.currentRideLift) + 0.1), f.pos.z, 12248829, 1.35);
        combatVfx.spawnSparks(f.pos.x, Math.max(0.15, Math.max(f.jumpY, f.flightAlt, f.currentRideLift) + 0.3), f.pos.z, 14742270, 5, 3.6);
        if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
          networkSession.sendHostCombatEvent("dodge", {
            slot: slotIdx,
            element: el,
            dir: wantsDodgeDir,
            pos: { x: f.pos.x, y: Math.max(f.jumpY, f.flightAlt, f.currentRideLift), z: f.pos.z }
          });
        }
      }
      if (f.dodgeActive) {
        f.dodgeElapsed += dt;
        if (f.dodgeElapsed >= 0.32) {
          f.dodgeActive = false;
          f.dodgeElapsed = 0;
        }
      }
      if (incapacitated) {
        f.chargingType = null;
        f.chargeElapsed = 0;
        f.chargeLevel = 0;
        f.pendingDodgeAttack = null;
        f.activeAttack = null;
        f.attackElapsed = 0;
        f.specialPoseTimer = 0;
      } else if (chargingType !== null) {
        if (f.chargingType !== chargingType) {
          f.chargingType = chargingType;
          f.chargeElapsed = 0;
        }
        const maxHold = getMaxChargeHoldSeconds(el, chargingType);
        const baseCost = ATTACK_BASE_ENERGY[chargingType];
        const canAffordExtra = !isDuel || f.combat.energy > baseCost + 1;
        if (canAffordExtra) {
          const chargeDt = f.dodgeActive ? dt * 0.72 : dt;
          f.chargeElapsed += chargeDt;
          if (isDuel) {
            const drain = MAX_CHARGE_EXTRA_ENERGY / maxHold * chargeDt;
            f.combat.energy = Math.max(baseCost, f.combat.energy - drain);
          }
        }
        f.chargeLevel = Math.min(1, Math.max(0, (f.chargeElapsed - 0.1) / maxHold));
      } else {
        f.chargingType = null;
        f.chargeElapsed = 0;
        f.chargeLevel = 0;
      }
      const curCharAlt = Math.max(f.jumpY, f.flightAlt, f.currentRideLift);
      const attackAimHeading = isDuel ? Math.atan2(opponentPos.x - f.pos.x, opponentPos.z - f.pos.z) : f.heading;
      let effectiveWantsAttack = wantsAttack;
      if (!incapacitated) {
        if (effectiveWantsAttack && f.dodgeActive) {
          f.pendingDodgeAttack = {
            type: effectiveWantsAttack.type,
            charge: Math.max(effectiveWantsAttack.charge, f.chargeLevel)
          };
          effectiveWantsAttack = null;
        } else if (!f.dodgeActive && !effectiveWantsAttack && f.pendingDodgeAttack) {
          effectiveWantsAttack = f.pendingDodgeAttack;
          f.pendingDodgeAttack = null;
        }
      }
      if (effectiveWantsAttack && !incapacitated && !f.dodgeActive) {
        const baseCost = ATTACK_BASE_ENERGY[effectiveWantsAttack.type];
        if (!isDuel || f.combat.energy >= baseCost * 0.7) {
          const cVal = Math.max(0, Math.min(1, effectiveWantsAttack.charge));
          if (isDuel) {
            f.combat.energy = Math.max(0, f.combat.energy - baseCost);
          }
          f.meleeKind = null;
          f.bufferedMelee = null;
          f.activeAttack = effectiveWantsAttack.type;
          f.attackElapsed = 0;
          _trigSpatialScratch.x = f.pos.x;
          _trigSpatialScratch.y = curCharAlt + 1.05;
          _trigSpatialScratch.z = f.pos.z;
          _trigSpatialScratch.vx = f.velX;
          _trigSpatialScratch.vy = f.velY;
          _trigSpatialScratch.vz = f.velZ;
          _trigSpatialScratch.gainScale = isHuman ? 1 : 0.86;
          if (el === "fire") {
            if (fireSys.isPreLaunchActive()) {
              fireSys.interruptPreLaunch();
            }
            const trigSpatial = _trigSpatialScratch;
            fireSys.trigger(effectiveWantsAttack.type, f.pos.x, f.pos.z, attackAimHeading, cVal, curCharAlt);
            if (effectiveWantsAttack.type === "hand1") {
              slot.fireStreamSoundOn = true;
              soundEngine.playFireStream(`fire-stream-${slotIdx}`, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "hand2") {
              slot.fireBarrageSoundOn = true;
              soundEngine.playFireBarrageBuild(`fire-barrage-${slotIdx}`, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "leg1") {
              slot.fireShieldSoundOn = true;
              soundEngine.playFireShield(`fire-shield-${slotIdx}`, 3.6 + cVal * 1.2, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "leg2") {
              slot.fireKickSoundOn = true;
              soundEngine.playFireKickWaveBuild(`fire-kick-${slotIdx}`, cVal, 1, trigSpatial);
            }
          } else if (el === "air") {
            if (airSys.isPreLaunchActive()) {
              airSys.interruptPreLaunch();
            }
            const trigSpatial = _trigSpatialScratch;
            airSys.trigger(effectiveWantsAttack.type, f.pos.x, f.pos.z, attackAimHeading, cVal, curCharAlt);
            if (effectiveWantsAttack.type === "hand1") {
              slot.airShotSoundOn = true;
              soundEngine.playAirShotWindup(`air-shot-${slotIdx}`, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "hand2") {
              slot.airTornadoSoundOn = true;
              soundEngine.playAirTornadoBuild(`air-tornado-${slotIdx}`, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "leg1") {
              slot.airFlowShieldSoundOn = true;
              soundEngine.playAirFlowShield(`air-flow-${slotIdx}`, 3.8 + cVal * 1.2, cVal, 1, trigSpatial);
            } else if (effectiveWantsAttack.type === "leg2") {
              slot.airVortexSoundOn = true;
              soundEngine.playAirVortexPush(`air-push-${slotIdx}`, cVal, 1, trigSpatial);
            }
          } else if (el === "water") {
            const trigSpatial = _trigSpatialScratch;
            waterSys.trigger(effectiveWantsAttack.type, f.pos.x, f.pos.z, attackAimHeading, cVal, curCharAlt);
            if (effectiveWantsAttack.type === "leg1") {
              slot.waterRingSoundOn = true;
              slot.waterPunchSoundOn = false;
              slot.waterOctopusSoundOn = false;
              slot.waterFreezeSoundOn = false;
              soundEngine.playWaterRingRedirect(`slot-${slotIdx}`, 4, trigSpatial);
            } else if (effectiveWantsAttack.type === "hand1") {
              slot.waterPunchSoundOn = true;
              slot.waterRingSoundOn = false;
              slot.waterOctopusSoundOn = false;
              slot.waterFreezeSoundOn = false;
              soundEngine.playWaterPunch(`slot-${slotIdx}`, trigSpatial);
            } else if (effectiveWantsAttack.type === "hand2") {
              slot.waterOctopusSoundOn = true;
              slot.waterRingSoundOn = false;
              slot.waterPunchSoundOn = false;
              slot.waterFreezeSoundOn = false;
              soundEngine.playWaterOctopus(`slot-${slotIdx}`, trigSpatial);
            } else if (effectiveWantsAttack.type === "leg2") {
              slot.waterFreezeSoundOn = true;
              slot.waterRingSoundOn = false;
              slot.waterPunchSoundOn = false;
              slot.waterOctopusSoundOn = false;
              soundEngine.playWaterFreeze(`slot-${slotIdx}`, trigSpatial);
            } else if (slot.waterRingSoundOn || slot.waterPunchSoundOn || slot.waterOctopusSoundOn || slot.waterFreezeSoundOn) {
              slot.waterRingSoundOn = false;
              slot.waterPunchSoundOn = false;
              slot.waterOctopusSoundOn = false;
              slot.waterFreezeSoundOn = false;
              soundEngine.cutWaterRingRedirect(`slot-${slotIdx}`, true, trigSpatial);
            }
          } else {
            if (earthSys.isBoulderPreLaunchActive()) {
              earthSys.interruptBoulderPreLaunch();
            }
            slot.earthPunchSoundOn = effectiveWantsAttack.type === "hand1" || effectiveWantsAttack.type === "hand2" || effectiveWantsAttack.type === "leg1";
            earthSys.trigger(effectiveWantsAttack.type, f.pos.x, f.pos.z, attackAimHeading, cVal, curCharAlt);
          }
          if (effectiveWantsAttack.type === "hand2" || effectiveWantsAttack.type === "leg2") {
            _spatialScratch.x = f.pos.x;
            _spatialScratch.y = curCharAlt + 1.45;
            _spatialScratch.z = f.pos.z;
            _spatialScratch.vx = f.velX;
            _spatialScratch.vy = f.velY;
            _spatialScratch.vz = f.velZ;
            _spatialScratch.gainScale = isHuman ? 1 : 0.85;
            _spatialScratch.dopplerScale = 1;
            soundEngine.playVoiceEffort(
              slotIdx,
              cVal >= 0.45 ? "heavy" : "kick",
              0.78 + cVal * 0.28,
              1,
              _spatialScratch
            );
            emitKinesisSfx("voice_effort", slotIdx, el, 0.78 + cVal * 0.28);
          }
          emitKinesisSfx(`${el}_${effectiveWantsAttack.type}`, slotIdx, el, 0.6 + cVal * 0.4);
          if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
            networkSession.sendHostCombatEvent("attack_start", {
              slot: slotIdx,
              element: el,
              type: effectiveWantsAttack.type,
              charge: cVal,
              origin: { x: f.pos.x, y: curCharAlt, z: f.pos.z },
              direction: attackAimHeading
            });
          }
          if (isP1SoloHud) propsRef.current.onAttackTriggered?.(effectiveWantsAttack.type);
        } else if (isHuman) {
          clashBannerText = `${slot.label}: LOW ENERGY!`;
          clashBannerTimer = 0.7;
        }
      }
      if (wantsSpecial && el !== "air" && !incapacitated && !f.dodgeActive && f.specialCooldown <= 0) {
        const specialEnergyCost = 20;
        if (isDuel && f.combat.energy < specialEnergyCost) {
          if (isHuman) {
            clashBannerText = `${slot.label}: LOW ENERGY!`;
            clashBannerTimer = 0.7;
          }
        } else {
          let res;
          if (el === "earth") {
            res = earthSys.triggerSpecialConstructPush(
              f.pos.x,
              curCharAlt,
              f.pos.z,
              attackAimHeading,
              aimTarget,
              isDuel ? oppSlot.earth : void 0
            );
          } else if (el === "fire") {
            res = fireSys.triggerSpecialAbsorb(
              f.pos.x,
              curCharAlt,
              f.pos.z,
              attackAimHeading,
              aimTarget,
              slots[0].fire,
              isDuel ? oppSlot.fire : void 0
            );
          } else {
            res = waterSys.triggerSpecialTentacles(
              f.pos.x,
              f.pos.z,
              attackAimHeading,
              aimTarget,
              slots[0].water
            );
          }
          if (res.triggered) {
            if (isDuel) {
              f.combat.energy = Math.max(0, f.combat.energy - specialEnergyCost);
            }
            emitKinesisSfx(`${el}_special`, slotIdx, el, 1);
            if (el === "fire") {
              slot.fireSpecialSoundOn = true;
              _spatialScratch.x = f.pos.x;
              _spatialScratch.y = curCharAlt + 1.05;
              _spatialScratch.z = f.pos.z;
              _spatialScratch.vx = f.velX;
              _spatialScratch.vy = f.velY;
              _spatialScratch.vz = f.velZ;
              _spatialScratch.gainScale = isHuman ? 1 : 0.86;
              _spatialScratch.dopplerScale = 1;
              soundEngine.playFireSpecialAbsorb(`fire-spec-${slotIdx}`, 1, _spatialScratch);
            }
            f.meleeKind = null;
            f.bufferedMelee = null;
            f.specialCooldown = 4.2;
            f.specialPoseTimer = el === "earth" ? 0.78 : 0.52;
            cameraShake = Math.max(cameraShake, 0.14);
            if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
              networkSession.sendHostCombatEvent("special", {
                slot: slotIdx,
                element: el,
                pos: { x: f.pos.x, y: curCharAlt, z: f.pos.z },
                direction: attackAimHeading,
                aim: aimTarget ? { x: aimTarget.x, y: aimTarget.y, z: aimTarget.z } : null,
                oppSlot: oppSlot.index
              });
            }
            if (isHuman) {
              clashBannerText = el === "earth" ? "CONSTRUCT HURL!" : el === "fire" ? "INFERNO ABSORB!" : "TIDAL TENTACLES!";
              clashBannerTimer = 1;
            }
          } else if (isHuman && res.reason) {
            clashBannerText = res.reason;
            clashBannerTimer = 0.9;
          }
        }
      }
      if (f.activeAttack) {
        f.attackElapsed += dt;
        if (f.attackElapsed >= getAttackDuration(el, f.activeAttack)) {
          f.activeAttack = null;
          f.attackElapsed = 0;
        }
      }
      const beginMeleeStep = (kind, step, prewarmFrac = 0, switchStyle = false) => {
        if (switchStyle) {
          f.meleeVariant = (f.meleeVariant + 1) % 4;
        }
        const dur = getMeleeStepDuration(el, kind, step, f.meleeVariant);
        f.meleeKind = kind;
        f.lastMeleeKind = kind;
        f.meleeComboStep = step;
        f.meleeDuration = dur;
        f.meleeElapsed = dur * prewarmFrac;
        f.meleeComboWindow = 0;
        f.meleeHitDone = false;
        f.meleeLimbPrimed = false;
        f.meleeTrailAcc = 0;
        f.bufferedMelee = null;
        slot.meleeSwingSoundPlayed = false;
        if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
          networkSession.sendHostCombatEvent("melee_start", {
            slot: slotIdx,
            element: el,
            kind,
            step,
            variant: f.meleeVariant,
            pos: { x: f.pos.x, y: curCharAlt, z: f.pos.z }
          });
        }
      };
      if (incapacitated || f.flipActive) {
        f.meleeKind = null;
        f.meleeComboWindow = 0;
        f.bufferedMelee = null;
        f.meleeLimbPrimed = false;
      } else {
        if (f.meleeComboWindow > 0) {
          f.meleeComboWindow = Math.max(0, f.meleeComboWindow - dt);
        }
        if (wantsMelee && !f.activeAttack && f.chargingType === null) {
          if (!f.meleeKind) {
            const continuingCombo = f.meleeComboWindow > 0;
            const nextStep = continuingCombo ? (f.meleeComboStep + 1) % 4 : 0;
            const rotateStyle = !continuingCombo || f.lastMeleeKind !== null && wantsMelee !== f.lastMeleeKind;
            beginMeleeStep(wantsMelee, nextStep, 0, rotateStyle);
          } else if (f.meleeElapsed >= f.meleeDuration * 0.14) {
            f.bufferedMelee = wantsMelee;
          }
        }
        if (f.meleeKind) {
          f.meleeElapsed += dt;
          const chainFrac = f.meleeHitDone ? 0.46 : 0.56;
          if (f.bufferedMelee && f.meleeElapsed >= f.meleeDuration * chainFrac) {
            const switchedLimb = f.bufferedMelee !== f.lastMeleeKind;
            const nextStep = (f.meleeComboStep + 1) % 4;
            beginMeleeStep(f.bufferedMelee, nextStep, switchedLimb ? 0.09 : 0.11, switchedLimb || nextStep === 0);
          } else if (f.meleeElapsed >= f.meleeDuration) {
            if (f.bufferedMelee) {
              const switchedLimb = f.bufferedMelee !== f.lastMeleeKind;
              const nextStep = (f.meleeComboStep + 1) % 4;
              beginMeleeStep(f.bufferedMelee, nextStep, switchedLimb ? 0.08 : 0.1, switchedLimb || nextStep === 0);
            } else {
              f.meleeKind = null;
              f.meleeLimbPrimed = false;
              f.meleeComboWindow = 0.88;
            }
          }
        }
      }
      const isNormalRide = rideModeVal === "normal" && !f.isAirborne && !incapacitated && !f.dodgeActive && (!isDuel || f.combat.energy > 2);
      if (rideModeVal === "normal" && isDuel && f.combat.energy <= 2 && isHuman) {
        clearHumanRideState(slot);
      }
      const isRidingVisual = isNormalRide || isSpecialFlight;
      if (!isDuel && isHuman) {
        f.combat.energy = f.combat.maxEnergy;
      } else if (isDuel) {
        if (isNormalRide) {
          f.combat.energy = Math.max(0, f.combat.energy - 3 * dt);
        } else if (!f.chargingType && !f.activeAttack && f.combat.reaction === "none") {
          const regen = f.smoothedMag < 0.08 ? 18 : 12;
          f.combat.energy = Math.min(f.combat.maxEnergy, f.combat.energy + regen * dt);
        }
      }
      let turnRate = 0;
      const prevHeadingBeforeTurn = f.heading;
      const effectiveMoveMag = incapacitated || f.dodgeActive ? 0 : moveMag;
      const rollProgNow = f.landAnimTimer > 0 && f.landAnimVariant === 1 ? 1 - f.landAnimTimer / Math.max(0.1, f.landAnimDur) : 1;
      const lockFacingForRelease = isDuel && (isTrapCasterPose || wantsMeleeFacingLock) || f.landAnimTimer > 0 && f.landAnimVariant === 1 && rollProgNow < 0.72;
      let cutBackAngle = 0;
      if (!lockFacingForRelease && effectiveMoveMag > 0.05 && worldMoveDir.lengthSq() > 1e-5) {
        const desiredHeading = Math.atan2(worldMoveDir.x, worldMoveDir.z);
        const diff = shortestAngleDiff(f.heading, desiredHeading);
        cutBackAngle = diff;
        const maxTurn = THREE.MathUtils.lerp(11.5, 7.6, f.smoothedMag);
        f.heading = f.heading + diff * (1 - Math.exp(-maxTurn * dt));
        turnRate = THREE.MathUtils.clamp(diff * 1.45, -1, 1);
      }
      f.smoothedHeadingVel = THREE.MathUtils.damp(f.smoothedHeadingVel, turnRate, turnRate !== 0 ? 12 : 8.5, dt);
      const isRootedStrike = !f.isAirborne && f.activeAttack !== null && (el === "earth" && (f.activeAttack === "leg1" || f.activeAttack === "leg2") || (el === "fire" || el === "water") && f.activeAttack === "leg2");
      const scaledInput = incapacitated || f.dodgeActive ? 0 : isRootedStrike ? effectiveMoveMag * 0.14 : f.chargingType !== null ? effectiveMoveMag * 0.92 : effectiveMoveMag;
      f.smoothedMag = THREE.MathUtils.damp(
        f.smoothedMag,
        scaledInput,
        scaledInput > f.smoothedMag ? 9.2 : 7.6,
        dt
      );
      const canBuildSprint = !incapacitated && !f.dodgeActive && !f.activeAttack && !f.meleeKind && f.chargingType === null && !isTrapCasterPose && f.superheroLandTimer <= 0 && f.landAnimTimer <= 0 && (!f.isAirborne || isRidingVisual) && effectiveMoveMag >= 0.72 && worldMoveDir.lengthSq() > 1e-5;
      if (canBuildSprint) {
        const wLen = Math.hypot(worldMoveDir.x, worldMoveDir.z) || 1;
        const nx = worldMoveDir.x / wLen;
        const nz = worldMoveDir.z / wLen;
        if (f.sprintHoldTime <= 1e-3) {
          f.sprintRefDirX = nx;
          f.sprintRefDirZ = nz;
          f.sprintHoldTime = dt;
        } else {
          const alignDot = nx * f.sprintRefDirX + nz * f.sprintRefDirZ;
          if (alignDot < 0.35) {
            f.sprintHoldTime = 0;
            f.sprintBurstDone = false;
            f.sprintRefDirX = nx;
            f.sprintRefDirZ = nz;
          } else if (alignDot < 0.84) {
            f.sprintHoldTime = Math.max(0, f.sprintHoldTime - dt * 1.45);
            const steerLerp = 1 - Math.exp(-3.4 * dt);
            const rx = f.sprintRefDirX + (nx - f.sprintRefDirX) * steerLerp;
            const rz = f.sprintRefDirZ + (nz - f.sprintRefDirZ) * steerLerp;
            const rLen = Math.hypot(rx, rz) || 1;
            f.sprintRefDirX = rx / rLen;
            f.sprintRefDirZ = rz / rLen;
          } else {
            f.sprintHoldTime = Math.min(2, f.sprintHoldTime + dt);
            const steerLerp = 1 - Math.exp(-2.2 * dt);
            const rx = f.sprintRefDirX + (nx - f.sprintRefDirX) * steerLerp;
            const rz = f.sprintRefDirZ + (nz - f.sprintRefDirZ) * steerLerp;
            const rLen = Math.hypot(rx, rz) || 1;
            f.sprintRefDirX = rx / rLen;
            f.sprintRefDirZ = rz / rLen;
          }
        }
      } else {
        const hardReset = incapacitated || f.dodgeActive || f.activeAttack !== null || f.meleeKind !== null || effectiveMoveMag < 0.35;
        f.sprintHoldTime = Math.max(0, f.sprintHoldTime - dt * (hardReset ? 3.8 : 1.5));
        if (f.sprintHoldTime < 0.16) f.sprintBurstDone = false;
      }
      const sprintTargetBlend = THREE.MathUtils.smoothstep(f.sprintHoldTime, 0.44, 0.78);
      f.sprintHoldBlend = THREE.MathUtils.damp(
        f.sprintHoldBlend,
        sprintTargetBlend,
        sprintTargetBlend > f.sprintHoldBlend ? 8.8 : 10.8,
        dt
      );
      const groundFloorY = getCombinedRaisedFloorAt(
        f.pos.x,
        f.pos.z,
        f.jumpY,
        el === "earth" && isSpecialFlight ? slotIdx : -1
      );
      const EARTH_RISE_ANIM_DUR = 0.52;
      if (isSpecialFlight) {
        if (!f.wasSpecialFlight) {
          const curH = Math.max(groundFloorY, f.jumpY, f.currentRideLift);
          const wasFallingAir = el === "earth" && (f.isAirborne || f.fallDiveBlend > 0.06 || f.jumpVy < -1.5) && curH > groundFloorY + 0.95;
          f.flightAlt = curH;
          f.flightTakeoffTarget = !wasFallingAir && curH < groundFloorY + 0.95 ? groundFloorY + (el === "earth" ? 1.65 : 1.05) : 0;
          if (el === "earth") {
            f.earthRiseAnimTimer = EARTH_RISE_ANIM_DUR;
            f.earthCatchFalling = wasFallingAir;
          } else {
            f.earthCatchFalling = false;
          }
          if (wasFallingAir) {
            f.flightVy = Math.min(-2.1, f.jumpVy * 0.85);
          } else {
            f.flightVy = curH < groundFloorY + 0.85 ? el === "earth" ? 1.85 : 2.4 : el === "earth" ? THREE.MathUtils.clamp(f.jumpVy * 0.45, -1.6, 2) : THREE.MathUtils.clamp(f.jumpVy * 0.5, -2.5, 2.5);
            f.fallTime = 0;
            f.fallMaxAlt = 0;
            f.fallDiveBlend = 0;
          }
          f.jumpY = 0;
          f.jumpVy = 0;
          f.isAirborne = false;
          f.flipActive = false;
          f.wasNormalRide = false;
        }
        if (wantsAscend || wantsDescend) {
          f.flightTakeoffTarget = 0;
        }
        if (el === "earth" && f.earthCatchFalling) {
          f.fallDiveBlend = THREE.MathUtils.damp(f.fallDiveBlend, 0, 9.2, dt);
          const activeMtnTop = earthSys.getActiveRiddenMountainHeight();
          const mtnCatchY = Math.max(groundFloorY, activeMtnTop);
          f.flightVy = Math.max(-6.8, f.flightVy - 5.6 * dt);
          const nextCatchAlt = f.flightAlt + f.flightVy * dt;
          const touchedPillar = activeMtnTop > groundFloorY + 0.08 && nextCatchAlt <= mtnCatchY + 0.16;
          const touchedGround = nextCatchAlt <= groundFloorY + 0.18;
          if (touchedPillar || touchedGround) {
            const catchSpeed = Math.max(0, -f.flightVy);
            f.flightAlt = Math.max(mtnCatchY, groundFloorY + 0.18);
            f.earthCatchFalling = false;
            f.fallTime = 0;
            f.fallMaxAlt = 0;
            f.fallDiveBlend = 0;
            f.flightVy = wantsAscend ? 2.6 : 0.4;
            f.landingCompression = THREE.MathUtils.clamp(0.58 + catchSpeed * 0.055, 0.58, 1);
            combatVfx.spawnShockRing(f.pos.x, f.flightAlt + 0.06, f.pos.z, 14261086, 2.2 + Math.min(1.8, catchSpeed * 0.14));
            combatVfx.spawnSparks(f.pos.x, f.flightAlt + 0.16, f.pos.z, 16498468, 10, 4.5);
            if (catchSpeed >= 6.8) {
              earthSys.triggerSuperheroLandingImpact(f.pos.x, f.flightAlt, f.pos.z);
              cameraShake = Math.max(cameraShake, Math.min(0.24, 0.1 + catchSpeed * 0.012));
            }
          } else {
            f.flightAlt = Math.min(44, nextCatchAlt);
          }
        } else {
          f.fallTime = 0;
          f.fallMaxAlt = 0;
          f.fallDiveBlend = 0;
          const earthRiseElapsed = el === "earth" && f.earthRiseAnimTimer > 0 ? EARTH_RISE_ANIM_DUR - f.earthRiseAnimTimer : EARTH_RISE_ANIM_DUR;
          const earthAscendScale = el === "earth" ? THREE.MathUtils.clamp((earthRiseElapsed - 0.04) / 0.22, 0.22, 1) : 1;
          let climbTarget = f.combat.reaction === "hitstun" ? -0.45 : (wantsAscend ? el === "air" ? 6.4 : el === "earth" ? 5.6 * earthAscendScale : 5.7 : 0) - (wantsDescend ? 5.4 : 0);
          if (f.combat.reaction === "none" && !wantsAscend && !wantsDescend && f.flightTakeoffTarget > f.flightAlt + 0.02) {
            if (el === "earth") {
              climbTarget = earthRiseElapsed < 0.04 ? 0.8 : Math.min(3.4, (f.flightTakeoffTarget - f.flightAlt) * 4.2);
            } else {
              climbTarget = Math.min(2.8, (f.flightTakeoffTarget - f.flightAlt) * 5.2);
            }
          }
          const minSpecialAlt = groundFloorY + (el === "earth" ? 0.18 : 0.06);
          const distAboveMin = f.flightAlt - minSpecialAlt;
          if (climbTarget < -0.5 && distAboveMin < 1.1) {
            climbTarget *= THREE.MathUtils.clamp(0.32 + distAboveMin * 0.62, 0.25, 1);
          }
          const verticalDrag = el === "earth" ? 6.6 : wantsAscend || wantsDescend ? 6.4 : 7.2;
          f.flightVy = THREE.MathUtils.damp(f.flightVy, climbTarget, verticalDrag, dt);
          const nextAlt = Math.min(44, f.flightAlt + f.flightVy * dt);
          f.flightAlt = nextAlt < minSpecialAlt ? THREE.MathUtils.lerp(nextAlt, minSpecialAlt, Math.min(1, dt * 15)) : nextAlt;
        }
        f.wasSpecialFlight = true;
      } else {
        if (f.wasSpecialFlight) {
          f.jumpY = Math.max(groundFloorY, f.flightAlt);
          f.jumpVy = THREE.MathUtils.clamp(f.flightVy, -14.5, 2.5);
          if (f.jumpY > groundFloorY + 0.04) {
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            const exitSpd = Math.min(f.prevSpeedMs, 8.2);
            f.airVelX = Math.sin(f.heading) * exitSpd;
            f.airVelZ = Math.cos(f.heading) * exitSpd;
            f.jumpLaunchSpeed = exitSpd;
          }
          f.flightAlt = 0;
          f.flightVy = 0;
          f.flightTakeoffTarget = 0;
          f.earthCatchFalling = false;
          f.wasSpecialFlight = false;
        } else if (f.wasNormalRide && !isNormalRide && !wantsJump) {
          if (f.currentRideLift > groundFloorY + 0.05) {
            f.jumpY = Math.max(f.jumpY, f.currentRideLift);
            f.jumpVy = Math.min(f.jumpVy, 0.25);
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            const exitSpd = Math.min(f.prevSpeedMs, 8.2);
            f.airVelX = Math.sin(f.heading) * exitSpd;
            f.airVelZ = Math.cos(f.heading) * exitSpd;
            f.jumpLaunchSpeed = exitSpd;
          }
        }
        f.wasNormalRide = isNormalRide;
        if (wantsJump && !incapacitated) {
          if (!f.isAirborne) {
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            f.flipActive = false;
            f.fallTime = 0;
            f.fallDiveBlend = 0;
            f.landAnimTimer = 0;
            const rawVx = Math.sin(f.heading) * f.prevSpeedMs + f.brakeVelX * 0.72 + f.landSlideVelX;
            const rawVz = Math.cos(f.heading) * f.prevSpeedMs + f.brakeVelZ * 0.72 + f.landSlideVelZ;
            const rawSpd = Math.hypot(rawVx, rawVz);
            const launchCarry = Math.min(rawSpd * 1.04, 11.2);
            if (rawSpd > 0.04) {
              f.airVelX = rawVx / rawSpd * launchCarry;
              f.airVelZ = rawVz / rawSpd * launchCarry;
            } else {
              f.airVelX = 0;
              f.airVelZ = 0;
            }
            f.jumpLaunchSpeed = launchCarry;
            f.brakeVelX = 0;
            f.brakeVelZ = 0;
            f.landSlideVelX = 0;
            f.landSlideVelZ = 0;
            const runJumpPop = Math.min(0.45, Math.max(0, launchCarry - 3.6) * 0.11);
            if (isNormalRide) {
              f.jumpY = Math.max(groundFloorY, f.currentRideLift);
              f.jumpVy = (el === "air" ? 6.55 : el === "water" ? 6.3 : el === "fire" ? 6.15 : 5.95) + runJumpPop;
              if (isHuman) clearHumanRideState(slot);
            } else {
              f.jumpY = Math.max(f.jumpY, groundFloorY);
              f.jumpVy = (el === "air" ? 6.2 : 5.85) + runJumpPop;
            }
          } else if (f.airJumpsUsed < 1) {
            f.airJumpsUsed = 1;
            f.flipActive = true;
            f.flipElapsed = 0;
            f.fallTime = 0;
            f.fallDiveBlend = 0;
            f.activeAttack = null;
            f.chargingType = null;
            if (effectiveMoveMag > 0.15 && worldMoveDir.lengthSq() > 1e-5) {
              const airBoost = Math.max(f.jumpLaunchSpeed, Math.min(9.5, f.prevSpeedMs + 1.4));
              f.airVelX = THREE.MathUtils.lerp(f.airVelX, worldMoveDir.x * airBoost, 0.55);
              f.airVelZ = THREE.MathUtils.lerp(f.airVelZ, worldMoveDir.z * airBoost, 0.55);
              f.jumpLaunchSpeed = Math.max(f.jumpLaunchSpeed, Math.hypot(f.airVelX, f.airVelZ));
            }
            f.jumpVy = el === "air" ? 6.95 : 6.45;
            combatVfx.spawnShockRing(f.pos.x, Math.max(0.08, f.jumpY + 0.06), f.pos.z, 10415871, 1.5);
            combatVfx.spawnSparks(f.pos.x, Math.max(0.12, f.jumpY + 0.1), f.pos.z, 14742270, 5, 3);
            _spatialScratch.x = f.pos.x;
            _spatialScratch.y = f.jumpY + 1.45;
            _spatialScratch.z = f.pos.z;
            _spatialScratch.vx = f.airVelX;
            _spatialScratch.vy = f.jumpVy;
            _spatialScratch.vz = f.airVelZ;
            _spatialScratch.gainScale = isHuman ? 1 : 0.84;
            _spatialScratch.dopplerScale = 1;
            soundEngine.playVoiceEffort(slotIdx, "flip", 0.8, 1, _spatialScratch);
            if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
              networkSession.sendHostCombatEvent("jump_flip", {
                slot: slotIdx,
                element: el,
                pos: { x: f.pos.x, y: f.jumpY, z: f.pos.z }
              });
            }
          }
        }
        if (!f.isAirborne && f.jumpY > groundFloorY + 0.22) {
          f.isAirborne = true;
          f.jumpVy = 0;
          const dropSpd = Math.min(f.prevSpeedMs * 0.94, 7.2);
          f.airVelX = Math.sin(f.heading) * dropSpd;
          f.airVelZ = Math.cos(f.heading) * dropSpd;
          f.jumpLaunchSpeed = dropSpd;
        }
        if (f.isAirborne && !f.combat.wasLaunched && f.combat.reaction !== "launched") {
          const curHeightAbove = Math.max(0, f.jumpY - groundFloorY);
          f.fallMaxAlt = Math.max(f.fallMaxAlt, curHeightAbove);
          const canTrackFall = !f.flipActive && !f.dodgeActive && !incapacitated && f.combat.reaction === "none";
          if (canTrackFall && f.jumpVy < -1.05 && curHeightAbove > 1.75) {
            f.fallTime += dt;
          } else if (f.jumpVy >= 0) {
            f.fallTime = 0;
          }
          const wantsSkydive = canTrackFall && f.fallTime >= 0.24 && curHeightAbove >= 2.2 && f.jumpVy <= -2.6;
          f.fallDiveBlend = THREE.MathUtils.damp(
            f.fallDiveBlend,
            wantsSkydive ? 1 : 0,
            wantsSkydive ? 5 : 14,
            dt
          );
          if (f.fallDiveBlend > 0.45 && seededRandom() < dt * 20) {
            const sideJ = (seededRandom() - 0.5) * 0.72;
            const perpX = Math.cos(f.heading) * sideJ;
            const perpZ = -Math.sin(f.heading) * sideJ;
            combatVfx.spawnLimbTrail(
              f.pos.x + perpX,
              f.jumpY + 0.9 + seededRandom() * 0.45,
              f.pos.z + perpZ,
              14742270,
              0.72
            );
          }
          const gUp = el === "air" ? 12.4 : 13.4;
          const gDown = (el === "air" ? 4.4 : 5.2) + f.fallDiveBlend * 1.1;
          const baseTerm = el === "air" ? -4.2 : -4.85;
          const diveTerm = el === "air" ? -5.8 : -6.6;
          const termFall = THREE.MathUtils.lerp(baseTerm, diveTerm, f.fallDiveBlend);
          const apexHangScale = Math.abs(f.jumpVy) < 1.35 ? 0.78 : 1;
          f.jumpVy -= (f.jumpVy > 0 ? gUp : gDown) * apexHangScale * dt;
          if (f.jumpVy < -2.4) {
            f.jumpVy = THREE.MathUtils.damp(f.jumpVy, termFall, 1.35 + f.fallDiveBlend * 0.65, dt);
          }
          f.jumpVy = Math.max(termFall, f.jumpVy);
          f.jumpY += f.jumpVy * dt;
          if (f.jumpY <= groundFloorY) {
            const impactSpeed = Math.max(0, -f.jumpVy);
            const horizSpeed = Math.hypot(f.airVelX, f.airVelZ);
            const wasSuperheroDive = (f.fallDiveBlend > 0.25 || f.fallMaxAlt >= 3.5 && impactSpeed >= 4.7) && horizSpeed < 4.4 && f.chargingType === null;
            const fallPeak = f.fallMaxAlt;
            f.jumpY = groundFloorY;
            f.jumpVy = 0;
            f.isAirborne = false;
            f.airJumpsUsed = 0;
            f.flipActive = false;
            f.fallTime = 0;
            f.fallMaxAlt = 0;
            f.fallDiveBlend = 0;
            f.currentAngles.pelvisPitch = f.currentAngles.pelvisPitch % 360;
            f.landingCompression = wasSuperheroDive ? 1 : THREE.MathUtils.clamp(0.44 + impactSpeed / 7.2 * 0.56, 0.44, 1);
            const surfNow = resolveFootstepSurface(f.pos.x, f.pos.z);
            if (!isRidingVisual && impactSpeed > 0.9) {
              _spatialScratch.x = f.pos.x;
              _spatialScratch.y = groundFloorY + 0.08;
              _spatialScratch.z = f.pos.z;
              _spatialScratch.vx = f.airVelX;
              _spatialScratch.vy = -impactSpeed;
              _spatialScratch.vz = f.airVelZ;
              _spatialScratch.gainScale = isHuman ? 1 : 0.78;
              _spatialScratch.dopplerScale = 1;
              soundEngine.triggerFootLanding(
                surfNow,
                impactSpeed,
                wasSuperheroDive,
                1,
                _spatialScratch
              );
              emitKinesisSfx("land", slotIdx, el, Math.min(1.5, impactSpeed / 5));
            }
            if (wasSuperheroDive) {
              f.superheroLandTimer = SUPERHERO_LAND_DUR;
              f.landAnimTimer = 0;
              f.activeAttack = null;
              f.meleeKind = null;
              const elHex = el === "fire" ? 16742959 : el === "water" ? 3718648 : el === "air" ? 12119807 : 14261086;
              combatVfx.spawnShockRing(f.pos.x, groundFloorY + 0.05, f.pos.z, 16777215, 4.2);
              combatVfx.spawnShockRing(f.pos.x, groundFloorY + 0.07, f.pos.z, elHex, 5.6);
              combatVfx.spawnSteamCloud(f.pos.x, groundFloorY + 0.25, f.pos.z, 12, 1.45);
              combatVfx.spawnSparks(f.pos.x, groundFloorY + 0.18, f.pos.z, elHex, 16, 6.8);
              if (el === "earth") {
                earthSys.triggerSuperheroLandingImpact(f.pos.x, groundFloorY, f.pos.z);
              }
              cameraShake = Math.max(cameraShake, 0.28);
              if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
                networkSession.sendHostCombatEvent("super_land", {
                  slot: slotIdx,
                  element: el,
                  surface: surfNow,
                  pos: { x: f.pos.x, y: groundFloorY, z: f.pos.z }
                });
              }
            } else {
              if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host" && (impactSpeed > 0.9 || horizSpeed >= 2.65 || fallPeak >= 1.1)) {
                networkSession.sendHostCombatEvent("land", {
                  slot: slotIdx,
                  element: el,
                  impactSpeed,
                  horizSpeed,
                  fallPeak,
                  surface: surfNow,
                  hasAudio: !isRidingVisual && impactSpeed > 0.9,
                  pos: { x: f.pos.x, y: groundFloorY, z: f.pos.z }
                });
              }
              if (f.chargingType === null && !f.activeAttack && !f.meleeKind && (horizSpeed >= 2.65 || impactSpeed >= 2.9 || fallPeak >= 1.1)) {
                const variant = horizSpeed >= 3.1 ? f.landAnimCounter % 4 : f.landAnimCounter % 2 === 0 ? 0 : 3;
                f.landAnimCounter += 1;
                f.landAnimVariant = variant;
                f.landAnimDur = variant === 1 ? 0.74 : variant === 2 ? 0.56 : variant === 0 ? 0.54 : 0.5;
                f.landAnimTimer = f.landAnimDur;
                f.landAnimIntensity = THREE.MathUtils.clamp(0.74 + impactSpeed * 0.08 + horizSpeed * 0.04, 0.75, 1.3);
                const slideFactor = variant === 1 ? 0.9 : variant === 2 ? 0.76 : 0.44;
                f.landSlideVelX = f.airVelX * slideFactor;
                f.landSlideVelZ = f.airVelZ * slideFactor;
                f.brakeIntensity = 0;
                f.brakeVelX = 0;
                f.brakeVelZ = 0;
                combatVfx.spawnSteamCloud(f.pos.x, groundFloorY + 0.16, f.pos.z, 5, 0.75);
                if (impactSpeed > 4.2 || horizSpeed >= 4.2) {
                  combatVfx.spawnShockRing(
                    f.pos.x,
                    groundFloorY + 0.05,
                    f.pos.z,
                    14078929,
                    0.65 + Math.min(0.7, Math.max(impactSpeed - 4, horizSpeed - 4) * 0.14)
                  );
                }
              } else if (impactSpeed > 4.8) {
                combatVfx.spawnShockRing(
                  f.pos.x,
                  groundFloorY + 0.05,
                  f.pos.z,
                  14078929,
                  0.65 + Math.min(0.6, (impactSpeed - 4.8) * 0.14)
                );
              }
            }
          }
        } else if (!f.isAirborne && !incapacitated) {
          f.jumpY = groundFloorY;
          f.fallTime = 0;
          f.fallMaxAlt = 0;
          f.fallDiveBlend = THREE.MathUtils.damp(f.fallDiveBlend, 0, 14, dt);
        } else {
          f.fallTime = 0;
          f.fallDiveBlend = THREE.MathUtils.damp(f.fallDiveBlend, 0, 14, dt);
        }
      }
      const activeFallAlt = Math.max(0, (isSpecialFlight ? f.flightAlt : f.jumpY) - groundFloorY);
      let fallFocusTarget = 0;
      if (!isSpecialFlight && f.isAirborne && !f.combat.wasLaunched && f.combat.reaction === "none" && !incapacitated && !f.flipActive && f.jumpVy < -0.9 && activeFallAlt > 0.95) {
        const speedT = THREE.MathUtils.clamp((-f.jumpVy - 0.9) / 3.8, 0, 1);
        const heightT = THREE.MathUtils.clamp((activeFallAlt - 0.95) / 3, 0, 1);
        fallFocusTarget = Math.max(f.fallDiveBlend, speedT * (0.5 + 0.5 * heightT));
      } else if (el === "earth" && isSpecialFlight && f.earthCatchFalling && f.flightVy < -1 && activeFallAlt > 0.85) {
        const catchSpeedT = THREE.MathUtils.clamp((-f.flightVy - 1) / 3.8, 0, 1);
        fallFocusTarget = Math.max(0.45, catchSpeedT * 0.95);
      }
      f.fallCamFocus = THREE.MathUtils.damp(
        f.fallCamFocus,
        fallFocusTarget,
        fallFocusTarget > f.fallCamFocus ? 4.8 : 6.8,
        dt
      );
      if (f.flipActive) {
        f.flipElapsed += dt;
        if (f.flipElapsed >= 0.56) {
          f.flipActive = false;
          f.flipElapsed = 0;
          f.currentAngles.pelvisPitch = 0;
        }
      }
      f.landingCompression = THREE.MathUtils.damp(f.landingCompression, 0, 8.4, dt);
      const airFactor = f.earthCatchFalling ? THREE.MathUtils.clamp(
        (f.flightAlt - Math.max(groundFloorY, earthSys.getActiveRiddenMountainHeight())) / 0.55,
        0.05,
        1
      ) : f.isAirborne ? Math.min(1, Math.max(0, f.jumpY - Math.max(groundFloorY, f.currentRideLift * 0.5)) / 0.28) : 0;
      const targetRideVisualBlend = isRidingVisual ? f.earthCatchFalling ? 0.14 : 1 : 0;
      f.rockRideBlend = THREE.MathUtils.damp(
        f.rockRideBlend,
        targetRideVisualBlend,
        isRidingVisual ? f.earthCatchFalling ? 6 : 10.5 : 11,
        dt
      );
      const metrics = computeGaitMetrics(f.smoothedMag, false, f.sprintHoldBlend);
      const maxRideSpeed = isSpecialFlight ? el === "air" ? 9.4 : 8.6 : el === "air" ? 7.8 : el === "water" ? 7.5 : el === "fire" ? 7 : 6.5;
      const minRideSpeed = isSpecialFlight ? 2.9 : el === "air" ? 2.8 : el === "water" ? 2.7 : el === "fire" ? 2.6 : 2.3;
      const rideSpeedMs = f.smoothedMag > 0.03 ? THREE.MathUtils.lerp(minRideSpeed, maxRideSpeed, f.smoothedMag) * (1 + f.sprintHoldBlend * 0.16) : 0;
      let speedMs = incapacitated || f.dodgeActive ? 0 : THREE.MathUtils.lerp(metrics.speedMs, rideSpeedMs, f.rockRideBlend);
      if (f.superheroLandTimer > 0) {
        speedMs *= THREE.MathUtils.smoothstep(SUPERHERO_LAND_DUR - f.superheroLandTimer, 0.2, 0.65);
      } else if (f.landAnimTimer > 0) {
        const lProg = 1 - f.landAnimTimer / Math.max(0.1, f.landAnimDur);
        if (f.landAnimVariant === 1) {
          speedMs *= THREE.MathUtils.smoothstep(lProg, 0.56, 0.96);
        } else {
          speedMs *= THREE.MathUtils.lerp(0.18, 1, THREE.MathUtils.smoothstep(lProg, 0.52, 0.96));
        }
      }
      if (f.sprintHoldBlend > 0.6 && !f.sprintBurstDone && !incapacitated && speedMs > 4.4) {
        f.sprintBurstDone = true;
        const burstY = (isSpecialFlight ? f.flightAlt : Math.max(groundFloorY, f.currentRideLift)) + 0.08;
        const elRingHex = el === "fire" ? 16486972 : el === "water" ? 3718648 : el === "air" ? 14742270 : 14261086;
        combatVfx.spawnShockRing(f.pos.x, burstY, f.pos.z, elRingHex, 1.55);
        combatVfx.spawnSparks(f.pos.x, burstY + 0.2, f.pos.z, elRingHex, 8, 4.2);
      }
      if (f.sprintHoldBlend > 0.45 && speedMs > 4.6 && !incapacitated && !f.dodgeActive) {
        f.sprintVfxAcc += dt;
        if (f.sprintVfxAcc >= 0.068) {
          f.sprintVfxAcc = 0;
          const trailY = (isSpecialFlight ? f.flightAlt : Math.max(groundFloorY, f.currentRideLift)) + 0.14;
          const sideJ = (seededRandom() - 0.5) * 0.56;
          const perpX = Math.cos(f.heading) * sideJ;
          const perpZ = -Math.sin(f.heading) * sideJ;
          const bTrailHex = el === "fire" ? 16628340 : el === "water" ? 8246268 : el === "air" ? 14742270 : 15194309;
          combatVfx.spawnLimbTrail(f.pos.x + perpX, trailY + 0.55 + seededRandom() * 0.45, f.pos.z + perpZ, bTrailHex, 0.72);
          if (!isRidingVisual && !f.isAirborne) {
            combatVfx.spawnSteamCloud(f.pos.x - Math.sin(f.heading) * 0.25, trailY, f.pos.z - Math.cos(f.heading) * 0.25, 1, 0.36);
          }
        }
      } else {
        f.sprintVfxAcc = 0;
      }
      const rawAccel = THREE.MathUtils.clamp((speedMs - f.prevSpeedMs) / dt / 6, -2.5, 2.5);
      f.accelLean = THREE.MathUtils.damp(f.accelLean, rawAccel, 8, dt);
      if (f.brakeFxCooldown > 0) f.brakeFxCooldown = Math.max(0, f.brakeFxCooldown - dt);
      const canSkidBrake = !incapacitated && !f.dodgeActive && !f.flipActive && !f.isAirborne && f.superheroLandTimer <= 0 && f.landAnimTimer <= 0 && f.activeAttack === null && f.meleeKind === null;
      const isSharpCutBack = canSkidBrake && effectiveMoveMag > 0.35 && Math.abs(cutBackAngle) > 1.85 && f.prevSpeedMs > 4.2 && f.brakeIntensity < 0.25;
      const isFastStopRelease = canSkidBrake && scaledInput < 0.22 && f.prevSpeedMs > 3.7 && (isRidingVisual || f.smoothedMag > 0.42 || Math.hypot(f.brakeVelX, f.brakeVelZ) > 0.8);
      if ((isFastStopRelease || isSharpCutBack) && Math.hypot(f.brakeVelX, f.brakeVelZ) < 1.1) {
        const carryScale = isSpecialFlight ? 0.9 : isRidingVisual ? 0.86 : 0.78;
        f.brakeVelX = Math.sin(prevHeadingBeforeTurn) * f.prevSpeedMs * carryScale;
        f.brakeVelZ = Math.cos(prevHeadingBeforeTurn) * f.prevSpeedMs * carryScale;
        f.brakeSide = Math.abs(cutBackAngle) > 0.15 ? cutBackAngle > 0 ? 1 : -1 : Math.sin(elapsed * 7.3 + slotIdx) >= 0 ? 1 : -1;
        const fxY = (isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift)) + 0.08;
        const fwdX = Math.sin(prevHeadingBeforeTurn);
        const fwdZ = Math.cos(prevHeadingBeforeTurn);
        if (isRidingVisual) {
          const rCol = el === "fire" ? 16742959 : el === "air" ? 12119807 : el === "water" ? 8246268 : 14261086;
          combatVfx.spawnShockRing(f.pos.x + fwdX * 0.35, fxY + 0.04, f.pos.z + fwdZ * 0.35, rCol, el === "fire" || el === "air" ? 1.85 : 1.55);
          combatVfx.spawnSparks(f.pos.x + fwdX * 0.4, fxY + 0.12, f.pos.z + fwdZ * 0.4, rCol, 8, 4.4);
          if (el === "earth" || el === "water") {
            combatVfx.spawnSteamCloud(f.pos.x + fwdX * 0.35, fxY + 0.18, f.pos.z + fwdZ * 0.35, 4, 0.72);
          }
        } else {
          combatVfx.spawnShockRing(f.pos.x + fwdX * 0.32, groundFloorY + 0.04, f.pos.z + fwdZ * 0.32, 14077890, 1.35);
          combatVfx.spawnSparks(f.pos.x + fwdX * 0.35, groundFloorY + 0.12, f.pos.z + fwdZ * 0.35, 14077890, 7, 3.8);
          combatVfx.spawnSteamCloud(f.pos.x + fwdX * 0.3, groundFloorY + 0.16, f.pos.z + fwdZ * 0.3, 4, 0.65);
        }
        f.brakeFxCooldown = 0.06;
      }
      if (!canSkidBrake || f.chargingType !== null) {
        if (incapacitated || f.dodgeActive) {
          f.brakeVelX = 0;
          f.brakeVelZ = 0;
        }
        f.brakeIntensity = THREE.MathUtils.damp(f.brakeIntensity, 0, 18, dt);
      } else {
        const brakeSpeedNow = Math.hypot(f.brakeVelX, f.brakeVelZ);
        if (scaledInput < 0.22 && brakeSpeedNow > 0.25) {
          speedMs = 0;
          f.smoothedMag = THREE.MathUtils.damp(f.smoothedMag, 0, 18, dt);
        }
        if (brakeSpeedNow > 1.25 && f.brakeFxCooldown <= 0) {
          f.brakeFxCooldown = 0.055;
          const fxY = (isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift)) + 0.08;
          const bCol = !isRidingVisual ? 14077890 : el === "fire" ? 16486972 : el === "air" ? 14742270 : el === "water" ? 10415871 : 14261086;
          combatVfx.spawnSparks(f.pos.x, fxY + 0.06, f.pos.z, bCol, 3, 2.8);
          if (!isRidingVisual || el === "earth" || el === "water") {
            combatVfx.spawnSteamCloud(f.pos.x, fxY + 0.12, f.pos.z, 2, 0.45);
          } else {
            combatVfx.spawnLimbTrail(f.pos.x, fxY + 0.45, f.pos.z, bCol, 0.65);
          }
        }
        const brakeThresh = isRidingVisual ? 4.4 : 3.2;
        const targetBrake = scaledInput > 0.25 && !isSharpCutBack ? Math.min(1, brakeSpeedNow / (brakeThresh * 1.35)) : Math.min(1, brakeSpeedNow / brakeThresh);
        f.brakeIntensity = THREE.MathUtils.damp(
          f.brakeIntensity,
          targetBrake,
          targetBrake > f.brakeIntensity ? 18 : 6.2,
          dt
        );
      }
      f.prevSpeedMs = speedMs;
      const stepLengthNow = metrics.stepsPerSec > 0.01 ? Math.max(0.32, metrics.speedMs / metrics.stepsPerSec) : 0.6;
      let reactionLift = 0;
      let knockdownBlend = 0;
      let spinYawDeg = 0;
      let dodgeHopLift = 0;
      let attackLift = 0;
      let flightLift = 0;
      let meleeLatSpeed = 0;
      let flipPitchDeg = null;
      let trapLiftY = 0;
      let isLandRolling = false;
      let rollGroundBlend = 0;
      let landSlideScale = 0;
      if (f.combat.reaction !== "none") {
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        const prog = f.combat.reactionDuration > 0 ? Math.min(1, f.combat.reactionAge / f.combat.reactionDuration) : 1;
        const rPose = applyCombatReactionPose(
          f.combat.reaction,
          prog,
          elapsed,
          f.targetAngles,
          f.combat.reactionStyle,
          f.combat.reactionHitLocalX,
          f.combat.reactionHitRelY,
          f.combat.reactionHitLocalZ,
          f.combat.ko,
          f.combat.reactionKipUp
        );
        knockdownBlend = rPose.knockdownBlend;
        reactionLift = rPose.bounceLift;
      } else if (isTrappedVictim && trapOut?.trapElement) {
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        const tv = applyTrappedVictimPose(
          trapOut.trapElement,
          el,
          elapsed,
          trapOut.victimEntryBlend,
          trapOut.victimBreakPulse,
          trapOut.victimBreakTapCount,
          f.targetAngles
        );
        trapLiftY = tv.liftY;
        f.targetAngles.pelvisPitch += tv.spinTiltPitch;
      } else if (isTrapCasterPose && trapOut?.trapElement) {
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        applyTrapCastPose(
          trapOut.trapElement,
          trapOut.casterPoseProgress,
          elapsed,
          trapOut.casterOpeningGround,
          f.targetAngles
        );
      } else if (f.dodgeActive) {
        const dp = Math.min(1, f.dodgeElapsed / 0.32);
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        const dodgeRes = applyDodgePose(f.dodgeDir, dp, f.targetAngles);
        if (f.chargingType !== null) {
          const cPulse = Math.sin(elapsed * 11) * 2.2;
          f.targetAngles.rightShoulderPitch = THREE.MathUtils.lerp(f.targetAngles.rightShoulderPitch, 28 + f.chargeLevel * 12 + cPulse, 0.55);
          f.targetAngles.rightShoulderRoll = THREE.MathUtils.lerp(f.targetAngles.rightShoulderRoll, 20 + f.chargeLevel * 8, 0.55);
          f.targetAngles.rightElbow = THREE.MathUtils.lerp(f.targetAngles.rightElbow, 114, 0.6);
          f.targetAngles.fingerCurl = THREE.MathUtils.lerp(f.targetAngles.fingerCurl, el === "air" || el === "water" ? 22 : 84, 0.5);
        }
        if (f.activeAttack) {
          const progress = f.attackElapsed / getAttackDuration(el, f.activeAttack);
          applyAttackOverlay(
            el,
            f.activeAttack,
            progress,
            1,
            f.targetAngles,
            f.fallDiveBlend
          );
        } else if (f.meleeKind) {
          const mProg = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
          applyMeleeComboPose(
            el,
            f.meleeKind,
            f.meleeComboStep,
            mProg,
            true,
            f.targetAngles,
            f.fallDiveBlend,
            f.meleeVariant
          );
        }
        spinYawDeg = dodgeRes.spinYawDeg;
        dodgeHopLift = dodgeRes.hopLift;
      } else if (f.flipActive) {
        const fp = Math.min(1, f.flipElapsed / 0.56);
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        const flipRes = applyDoubleJumpFlipPose(fp, f.targetAngles);
        flipPitchDeg = flipRes.flipPitchDeg;
      } else {
        const heightAboveGround = Math.max(0, (isSpecialFlight ? f.flightAlt : f.jumpY) - groundFloorY);
        const loco = computeLocomotionPose(
          {
            element: el,
            magnitude: f.smoothedMag,
            phase: f.gaitPhase,
            time: elapsed,
            turnLean: f.smoothedHeadingVel,
            accelLean: f.accelLean,
            landingCompression: f.landingCompression,
            crouching: false,
            rockRideBlend: f.rockRideBlend,
            specialRideActive: isSpecialFlight,
            airFactor,
            vy: isSpecialFlight ? f.flightVy : f.jumpVy,
            heightAboveGround,
            fallDiveBlend: f.fallDiveBlend,
            brakeIntensity: f.brakeIntensity,
            brakeSide: f.brakeSide,
            sprintHoldBlend: f.sprintHoldBlend
          },
          f.targetAngles
        );
        flightLift = loco.verticalLift;
        if (f.chargingType !== null) {
          applyChargePose(
            el,
            f.chargingType,
            f.chargeLevel,
            elapsed,
            f.targetAngles,
            f.smoothedMag > 0.08 || isRidingVisual || f.isAirborne,
            f.isAirborne && !isRidingVisual,
            f.fallDiveBlend
          );
        }
        if (f.specialPoseTimer > 0 && !f.activeAttack && !f.meleeKind) {
          const spDur = el === "earth" ? 0.78 : 0.52;
          applySpecialPose(el, 1 - f.specialPoseTimer / spDur, f.targetAngles, f.fallDiveBlend);
        } else if (f.earthRiseAnimTimer > 0 && el === "earth" && !f.activeAttack && !f.meleeKind) {
          applyEarthRiseTriggerPose(
            1 - f.earthRiseAnimTimer / EARTH_RISE_ANIM_DUR,
            f.targetAngles,
            f.earthCatchFalling || f.fallDiveBlend > 0.08
          );
        } else if (f.superheroLandTimer > 0 && !f.activeAttack && !f.meleeKind) {
          applySuperheroLandingPose(1 - f.superheroLandTimer / SUPERHERO_LAND_DUR, f.targetAngles);
        } else if (f.landAnimTimer > 0 && !f.activeAttack && !f.meleeKind && f.chargingType === null) {
          const lProg = 1 - f.landAnimTimer / Math.max(0.1, f.landAnimDur);
          const lRes = applyVelocityLandingPose(
            f.landAnimVariant,
            lProg,
            f.landAnimIntensity,
            f.targetAngles
          );
          if (lRes.flipPitchDeg !== null) {
            flipPitchDeg = lRes.flipPitchDeg;
            isLandRolling = true;
            if (lProg >= 0.22 && lProg <= 0.52 && seededRandom() < dt * 15) {
              combatVfx.spawnSteamCloud(f.pos.x, groundFloorY + 0.14, f.pos.z, 1, 0.42);
            }
          }
          rollGroundBlend = lRes.rollGroundBlend;
          flightLift += lRes.rollLiftOffset;
          landSlideScale = lRes.slideWeight;
        }
        if (f.activeAttack) {
          const progress = f.attackElapsed / getAttackDuration(el, f.activeAttack);
          const lowerBodyStanceWeight = Math.max(
            THREE.MathUtils.smoothstep(f.rockRideBlend, 0.15, 0.48),
            f.isAirborne ? 1 : 0,
            (isRootedStrike ? 0 : 1) * THREE.MathUtils.smoothstep(f.smoothedMag, 0.04, 0.24)
          );
          const atkResult = applyAttackOverlay(
            el,
            f.activeAttack,
            progress,
            lowerBodyStanceWeight,
            f.targetAngles,
            f.fallDiveBlend
          );
          attackLift = atkResult.verticalLift * (1 - airFactor * 0.72);
          speedMs += atkResult.forwardSpeedBoost;
          spinYawDeg = atkResult.spinYawDeg;
        } else if (f.meleeKind) {
          const mProg = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
          const keepStance = f.rockRideBlend > 0.35;
          const meta = getMeleeStrikeMeta(el, f.meleeKind, f.meleeComboStep, f.meleeVariant);
          const mRes = applyMeleeComboPose(
            el,
            f.meleeKind,
            f.meleeComboStep,
            mProg,
            keepStance,
            f.targetAngles,
            f.fallDiveBlend,
            f.meleeVariant
          );
          attackLift = mRes.verticalLift * (1 - airFactor * 0.72);
          speedMs += mRes.forwardSpeedBoost;
          meleeLatSpeed = mRes.lateralSpeedBoost;
          spinYawDeg = mRes.spinYawDeg;
          if (isDuel && !keepStance && f.fallDiveBlend < 0.2 && !opponentCombat.ko) {
            const pDx = opponentPos.x - f.pos.x;
            const pDz = opponentPos.z - f.pos.z;
            const pDist = Math.hypot(pDx, pDz);
            const pocketDist = (f.meleeKind === "kick" ? 1.16 : 0.96) * meta.reachMul;
            const minSep = 0.78;
            if (pDist < minSep && pDist > 0.02 && Math.abs(curCharAlt - opponentAirY) < 1.35) {
              const sepPush = (minSep - pDist) * Math.min(1, dt * 11);
              f.pos.x -= pDx / pDist * sepPush;
              f.pos.z -= pDz / pDist * sepPush;
              const fwdDot = (pDx * Math.sin(f.heading) + pDz * Math.cos(f.heading)) / pDist;
              if (fwdDot > 0.2 && speedMs > 0) speedMs = 0;
            } else if (pDist <= pocketDist && pDist > 0.02) {
              const fwdDot = (pDx * Math.sin(f.heading) + pDz * Math.cos(f.heading)) / pDist;
              if (fwdDot > 0.35 && speedMs > 0) {
                speedMs = Math.min(speedMs, (pDist - minSep) * 2.2);
                if (speedMs < 0) speedMs = 0;
              }
            } else if (mProg >= 0.04 && mProg <= 0.32 && pDist > pocketDist && pDist < 3.1 && Math.abs(curCharAlt - opponentAirY) < 1.35) {
              speedMs += meta.stepInSpeed * Math.min(1, (pDist - pocketDist) / 0.48);
            }
          }
        }
      }
      const blockAimState = !isDuel || incapacitated || f.dodgeActive && f.activeAttack === null && f.meleeKind === null || f.flipActive || isTrapCasterPose || isTrappedVictim;
      const spinAimWeight = blockAimState ? 0 : 1 - THREE.MathUtils.smoothstep(Math.abs(spinYawDeg), 14, 48);
      let attackAimEnvelope = 0;
      if (!blockAimState) {
        if (f.activeAttack !== null) {
          const atkDur = getAttackDuration(el, f.activeAttack);
          const atkProg = THREE.MathUtils.clamp(f.attackElapsed / Math.max(0.05, atkDur), 0, 1);
          const holdEnd = f.activeAttack === "hand2" ? 0.78 : 0.62;
          const recovEnd = f.activeAttack === "hand2" ? 0.95 : 0.88;
          attackAimEnvelope = THREE.MathUtils.smoothstep(atkProg, 0, 0.11) * (1 - THREE.MathUtils.smoothstep(atkProg, holdEnd, recovEnd));
        } else if (f.specialPoseTimer > 0) {
          const spDur = el === "earth" ? 0.78 : 0.52;
          const spProg = THREE.MathUtils.clamp(1 - f.specialPoseTimer / spDur, 0, 1);
          attackAimEnvelope = THREE.MathUtils.smoothstep(spProg, 0, 0.14) * (1 - THREE.MathUtils.smoothstep(spProg, 0.64, 0.94));
        } else if (f.meleeKind !== null) {
          const mProg = THREE.MathUtils.clamp(f.meleeElapsed / Math.max(0.05, f.meleeDuration), 0, 1);
          attackAimEnvelope = THREE.MathUtils.smoothstep(mProg, 0, 0.12) * (1 - THREE.MathUtils.smoothstep(mProg, 0.62, 0.92));
        }
      }
      let aimDiffRad = !blockAimState ? shortestAngleDiff(f.heading, attackAimHeading) : 0;
      if (Math.abs(aimDiffRad) > 2.65 && Math.abs(f.attackAimYawOffset) > 0.65) {
        aimDiffRad = Math.sign(f.attackAimYawOffset) * Math.abs(aimDiffRad);
      }
      const targetVisualAimRad = aimDiffRad * attackAimEnvelope * spinAimWeight;
      const aimDampRate = blockAimState ? 24 : attackAimEnvelope > 0.04 ? 17.5 : 10.8;
      f.attackAimYawOffset = THREE.MathUtils.damp(
        f.attackAimYawOffset,
        targetVisualAimRad,
        aimDampRate,
        dt
      );
      const aimDegTotal = THREE.MathUtils.clamp(f.attackAimYawOffset * 180 / Math.PI, -180, 180);
      const diveMask = THREE.MathUtils.smoothstep(f.fallDiveBlend, 0.15, 0.5);
      const moveIntentBlend = THREE.MathUtils.smoothstep(
        Math.max(effectiveMoveMag, f.smoothedMag),
        0.08,
        0.34
      );
      const stationarySpineDeg = THREE.MathUtils.clamp(aimDegTotal * 0.35, -36, 36) * (1 - diveMask * 0.65);
      const stationaryRootDeg = THREE.MathUtils.clamp(
        (aimDegTotal - stationarySpineDeg) * (1 - diveMask),
        -145,
        145
      );
      const movingSpineDeg = THREE.MathUtils.clamp(aimDegTotal * 0.62, -46, 46) * (1 - diveMask * 0.65);
      const targetRootAimDeg = blockAimState || Math.abs(f.attackAimYawOffset) <= 2e-3 ? 0 : stationaryRootDeg * (1 - moveIntentBlend);
      f.rootAimDeg = THREE.MathUtils.damp(
        f.rootAimDeg,
        targetRootAimDeg,
        blockAimState ? 24 : 18,
        dt
      );
      if (!blockAimState && Math.abs(f.attackAimYawOffset) > 5e-3) {
        const spineAimDeg = THREE.MathUtils.lerp(stationarySpineDeg, movingSpineDeg, moveIntentBlend);
        const stationaryNeckDeg = THREE.MathUtils.clamp(
          (aimDegTotal - f.rootAimDeg - spineAimDeg) * 0.72,
          -24,
          24
        );
        const movingNeckDeg = THREE.MathUtils.clamp((aimDegTotal - spineAimDeg) * 0.55, -26, 26);
        const neckAimDeg = THREE.MathUtils.lerp(stationaryNeckDeg, movingNeckDeg, moveIntentBlend);
        f.targetAngles.spineYaw = THREE.MathUtils.clamp(
          f.targetAngles.spineYaw + spineAimDeg,
          -56,
          56
        );
        f.targetAngles.neckYaw = THREE.MathUtils.clamp(
          f.targetAngles.neckYaw + neckAimDeg,
          -32,
          32
        );
      }
      if (!blockAimState || Math.abs(f.attackAimYawOffset) > 2e-3) {
        const maxCombinedHeadYaw = 78;
        const combinedYaw = f.targetAngles.pelvisYaw + f.targetAngles.spineYaw + f.targetAngles.neckYaw;
        if (combinedYaw > maxCombinedHeadYaw) {
          const excess = combinedYaw - maxCombinedHeadYaw;
          const neckTrim = Math.min(excess, Math.max(0, f.targetAngles.neckYaw + 32));
          f.targetAngles.neckYaw = THREE.MathUtils.clamp(
            f.targetAngles.neckYaw - neckTrim,
            -32,
            32
          );
          const remExcess = f.targetAngles.pelvisYaw + f.targetAngles.spineYaw + f.targetAngles.neckYaw - maxCombinedHeadYaw;
          if (remExcess > 0) {
            f.targetAngles.spineYaw = THREE.MathUtils.clamp(
              f.targetAngles.spineYaw - remExcess,
              -56,
              56
            );
          }
        } else if (combinedYaw < -maxCombinedHeadYaw) {
          const excess = -maxCombinedHeadYaw - combinedYaw;
          const neckTrim = Math.min(excess, Math.max(0, 32 - f.targetAngles.neckYaw));
          f.targetAngles.neckYaw = THREE.MathUtils.clamp(
            f.targetAngles.neckYaw + neckTrim,
            -32,
            32
          );
          const remExcess = -maxCombinedHeadYaw - (f.targetAngles.pelvisYaw + f.targetAngles.spineYaw + f.targetAngles.neckYaw);
          if (remExcess > 0) {
            f.targetAngles.spineYaw = THREE.MathUtils.clamp(
              f.targetAngles.spineYaw + remExcess,
              -56,
              56
            );
          }
        }
      }
      const stepPrevX = f.pos.x;
      const stepPrevZ = f.pos.z;
      if (f.combat.reaction !== "none" || f.combat.ko || isTrappedVictim) {
        f.airVelX = 0;
        f.airVelZ = 0;
        f.jumpLaunchSpeed = 0;
        f.brakeVelX = 0;
        f.brakeVelZ = 0;
        f.landSlideVelX = 0;
        f.landSlideVelZ = 0;
        f.smoothedMag = 0;
        f.sprintHoldTime = 0;
        f.sprintHoldBlend = 0;
      } else if (f.dodgeActive && !incapacitated) {
        const dp = Math.min(1, f.dodgeElapsed / 0.32);
        const dashSpeed = Math.sin(dp * Math.PI) * 9.2 + 1.4;
        f.pos.addScaledVector(f.dodgeMoveVec, dashSpeed * dt);
        f.airVelX = f.dodgeMoveVec.x * dashSpeed * 0.45;
        f.airVelZ = f.dodgeMoveVec.z * dashSpeed * 0.45;
      } else if (f.isAirborne && !isRidingVisual && !incapacitated) {
        if (effectiveMoveMag > 0.05) {
          const airCarryTarget = Math.max(f.jumpLaunchSpeed * 0.96, metrics.speedMs * 0.9);
          const steerTargetX = worldMoveDir.x * airCarryTarget;
          const steerTargetZ = worldMoveDir.z * airCarryTarget;
          const curAirSpd = Math.hypot(f.airVelX, f.airVelZ);
          const alignDot = curAirSpd > 0.1 ? (f.airVelX * worldMoveDir.x + f.airVelZ * worldMoveDir.z) / curAirSpd : 1;
          const airTurnDamp = alignDot < 0.25 ? 7.8 : 3.4;
          f.airVelX = THREE.MathUtils.damp(f.airVelX, steerTargetX, airTurnDamp, dt);
          f.airVelZ = THREE.MathUtils.damp(f.airVelZ, steerTargetZ, airTurnDamp, dt);
          f.jumpLaunchSpeed = THREE.MathUtils.damp(
            f.jumpLaunchSpeed,
            Math.max(metrics.speedMs * 0.88, f.jumpLaunchSpeed * 0.95),
            0.36,
            dt
          );
        } else {
          f.airVelX = THREE.MathUtils.damp(f.airVelX, 0, 0.28, dt);
          f.airVelZ = THREE.MathUtils.damp(f.airVelZ, 0, 0.28, dt);
          f.jumpLaunchSpeed = THREE.MathUtils.damp(f.jumpLaunchSpeed, 0, 0.28, dt);
        }
        const strikeBoost = Math.max(0, speedMs - metrics.speedMs);
        f.pos.x += (f.airVelX + Math.sin(f.heading) * strikeBoost) * dt;
        f.pos.z += (f.airVelZ + Math.cos(f.heading) * strikeBoost) * dt;
      } else {
        const latX = -Math.cos(f.heading) * meleeLatSpeed;
        const latZ = Math.sin(f.heading) * meleeLatSpeed;
        f.pos.x += (Math.sin(f.heading) * speedMs + latX + f.brakeVelX + f.landSlideVelX * landSlideScale) * dt;
        f.pos.z += (Math.cos(f.heading) * speedMs + latZ + f.brakeVelZ + f.landSlideVelZ * landSlideScale) * dt;
        const brakeDrag = isSpecialFlight ? 6.8 : isRidingVisual ? 7.8 : 9.6;
        f.brakeVelX = THREE.MathUtils.damp(f.brakeVelX, 0, brakeDrag, dt);
        f.brakeVelZ = THREE.MathUtils.damp(f.brakeVelZ, 0, brakeDrag, dt);
        if (f.landAnimTimer <= 0) {
          f.landSlideVelX = 0;
          f.landSlideVelZ = 0;
        }
        if (!incapacitated) {
          f.airVelX = Math.sin(f.heading) * speedMs + latX + f.brakeVelX * 0.5 + f.landSlideVelX * landSlideScale;
          f.airVelZ = Math.cos(f.heading) * speedMs + latZ + f.brakeVelZ * 0.5 + f.landSlideVelZ * landSlideScale;
        }
      }
      const activeBaseHeight = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
      const airHeightRef = { airY: activeBaseHeight };
      const allowEarlyRecover = isHuman && (wantsJump || wantsDodgeDir !== 0);
      const bodyPhys = stepFighterBodyPhysics(
        f.combat,
        f.pos,
        airHeightRef,
        _solidWallsScratch,
        combatVfx,
        dt,
        groundFloorY,
        allowEarlyRecover
      );
      if (bodyPhys.midAirRecovered) {
        f.flipActive = true;
        f.flipElapsed = 0;
        const stayFlying = rideModeVal === "special";
        if (stayFlying) {
          f.flightAlt = Math.max(groundFloorY + 0.4, airHeightRef.airY);
          f.flightVy = 1.6;
          f.flightTakeoffTarget = 0;
          f.jumpY = 0;
          f.jumpVy = 0;
          f.isAirborne = false;
          f.wasSpecialFlight = true;
        } else {
          f.jumpY = Math.max(groundFloorY + 0.1, airHeightRef.airY);
          f.jumpVy = 2.2;
          f.isAirborne = true;
          f.airJumpsUsed = 0;
        }
        if (isHuman) {
          clashBannerText = `${slot.label}: AIR RECOVERY!`;
          clashBannerTimer = 0.85;
        }
      } else if (f.combat.reaction === "launched" || f.combat.reaction === "knockdown" || f.combat.reaction === "getup" || f.combat.wasLaunched) {
        f.jumpY = Math.max(groundFloorY, airHeightRef.airY);
        f.jumpVy = f.combat.vel.y;
        f.isAirborne = f.jumpY > groundFloorY + 0.04;
      }
      cameraShake = Math.max(cameraShake, bodyPhys.cameraShake);
      if (!f.isAirborne && !isRidingVisual && !incapacitated && !f.dodgeActive && f.combat.reaction === "none" && f.landAnimTimer <= 0) {
        const prevGaitPhase = f.gaitPhase;
        const isSlidingStop = f.brakeIntensity > 0.35 && scaledInput < 0.25;
        const movedGroundDist = isSlidingStop ? 0 : Math.hypot(f.pos.x - stepPrevX, f.pos.z - stepPrevZ);
        if (movedGroundDist > 1e-4 && metrics.stepsPerSec > 0) {
          f.gaitPhase += movedGroundDist / stepLengthNow * Math.PI;
        } else if (!isSlidingStop && Math.abs(f.smoothedHeadingVel) > 0.08) {
          f.gaitPhase += Math.abs(f.smoothedHeadingVel) * 4.4 * dt;
        }
        const prevStepIdx = Math.floor(prevGaitPhase / Math.PI);
        const nextStepIdx = Math.floor(f.gaitPhase / Math.PI);
        const invStepDt = dt > 1e-4 ? 1 / dt : 0;
        const stepVelX = (f.pos.x - stepPrevX) * invStepDt;
        const stepVelZ = (f.pos.z - stepPrevZ) * invStepDt;
        f.velX = stepVelX;
        f.velZ = stepVelZ;
        f.velY = isSpecialFlight ? f.flightVy : f.jumpVy;
        if (nextStepIdx !== prevStepIdx && Math.abs(nextStepIdx - prevStepIdx) <= 2) {
          const stepIntensity = THREE.MathUtils.clamp(0.4 + speedMs / 8.5 * 0.6, 0.36, 1.05);
          const stepSurf = resolveFootstepSurface(f.pos.x, f.pos.z);
          _spatialScratch.x = f.pos.x;
          _spatialScratch.y = groundFloorY + 0.06;
          _spatialScratch.z = f.pos.z;
          _spatialScratch.vx = f.velX;
          _spatialScratch.vy = 0;
          _spatialScratch.vz = f.velZ;
          _spatialScratch.gainScale = isHuman ? 1 : 0.76;
          _spatialScratch.dopplerScale = 1;
          soundEngine.triggerFootstep(
            stepSurf,
            stepIntensity,
            nextStepIdx % 2 === 0,
            1,
            _spatialScratch
          );
          emitKinesisSfx("footstep", slotIdx, el, stepIntensity);
          if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
            networkSession.sendHostCombatEvent("footstep", {
              slot: slotIdx,
              element: el,
              intensity: stepIntensity,
              isLeft: nextStepIdx % 2 === 0,
              surface: stepSurf,
              pos: { x: f.pos.x, y: groundFloorY + 0.06, z: f.pos.z }
            });
          }
        }
      }
      stepSlotRideVisualsAndAudio(
        slotIdx,
        isRidingVisual,
        isSpecialFlight,
        isNormalRide,
        groundFloorY,
        speedMs,
        dt,
        true,
        stepPrevX,
        stepPrevZ
      );
      const meleeProgNow = f.meleeKind ? Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration)) : 0;
      const isCrispCombat = f.meleeKind !== null || f.combat.reaction !== "none" || f.dodgeActive || f.flipActive;
      const isAerialFree = !isCrispCombat && (airFactor > 0.18 || isSpecialFlight && (el === "fire" || el === "air") && f.rockRideBlend > 0.45);
      const jointFreq = f.dodgeActive ? 23 : f.flipActive ? 22 : f.combat.reaction !== "none" ? f.combat.reaction === "hitstun" ? f.combat.reactionAge < 0.08 ? 34 : f.combat.reactionAge < 0.2 ? 26 : 20 : 19 : isTrappedVictim ? trapOut && trapOut.victimBreakPulse > 0.02 ? 24 : 16 : isTrapCasterPose ? 19 : f.meleeKind ? meleeProgNow < 0.14 ? 23 : meleeProgNow < 0.38 ? f.meleeKind === "punch" ? 28 : 26 : meleeProgNow < 0.58 ? 22 : 18 : f.superheroLandTimer > 0 || f.landAnimTimer > 0 ? 25 : f.specialPoseTimer > 0 || f.earthRiseAnimTimer > 0 ? 23 : f.activeAttack ? 22 : f.fallDiveBlend > 0.25 ? 16 : isAerialFree ? 13.2 : 14.5;
      if (flipPitchDeg !== null) {
        f.targetAngles.pelvisPitch = flipPitchDeg;
        f.jointVelocities.pelvisPitch = 0;
      } else if (Math.abs(f.currentAngles.pelvisPitch) > 180) {
        f.currentAngles.pelvisPitch = ((f.currentAngles.pelvisPitch + 180) % 360 + 360) % 360 - 180;
        f.jointVelocities.pelvisPitch = 0;
      }
      stepHumanJoints(
        f.currentAngles,
        f.jointVelocities,
        f.targetAngles,
        jointFreq,
        dt,
        isCrispCombat,
        isAerialFree
      );
      if (flipPitchDeg !== null) {
        f.currentAngles.pelvisPitch = flipPitchDeg;
        f.jointVelocities.pelvisPitch = 0;
      }
      if (f.currentAngles.neckYaw > 36) {
        f.currentAngles.neckYaw = 36;
        if (f.jointVelocities.neckYaw > 0) f.jointVelocities.neckYaw = 0;
      } else if (f.currentAngles.neckYaw < -36) {
        f.currentAngles.neckYaw = -36;
        if (f.jointVelocities.neckYaw < 0) f.jointVelocities.neckYaw = 0;
      }
      if (!f.flipActive && knockdownBlend < 0.35) {
        const curHeadTotal = f.currentAngles.pelvisYaw + f.currentAngles.spineYaw + f.currentAngles.neckYaw;
        const maxUprightHeadYaw = 82;
        if (curHeadTotal > maxUprightHeadYaw) {
          const excess = curHeadTotal - maxUprightHeadYaw;
          const neckAdjust = Math.min(excess, Math.max(0, f.currentAngles.neckYaw + 36));
          f.currentAngles.neckYaw -= neckAdjust;
          if (f.jointVelocities.neckYaw > 0) f.jointVelocities.neckYaw = 0;
          const rem = f.currentAngles.pelvisYaw + f.currentAngles.spineYaw + f.currentAngles.neckYaw - maxUprightHeadYaw;
          if (rem > 0) {
            f.currentAngles.spineYaw -= rem;
            if (f.jointVelocities.spineYaw > 0) f.jointVelocities.spineYaw = 0;
          }
        } else if (curHeadTotal < -maxUprightHeadYaw) {
          const excess = -maxUprightHeadYaw - curHeadTotal;
          const neckAdjust = Math.min(excess, Math.max(0, 36 - f.currentAngles.neckYaw));
          f.currentAngles.neckYaw += neckAdjust;
          if (f.jointVelocities.neckYaw < 0) f.jointVelocities.neckYaw = 0;
          const rem = -maxUprightHeadYaw - (f.currentAngles.pelvisYaw + f.currentAngles.spineYaw + f.currentAngles.neckYaw);
          if (rem > 0) {
            f.currentAngles.spineYaw += rem;
            if (f.jointVelocities.spineYaw < 0) f.jointVelocities.spineYaw = 0;
          }
        }
      }
      const rootYawRad = f.heading + (spinYawDeg + f.rootAimDeg) * Math.PI / 180;
      slot.targetRootYaw = rootYawRad;
      rig.root.position.set(f.pos.x, 0, f.pos.z);
      rig.root.rotation.y = rootYawRad;
      const trackedHeight = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
      const totalVerticalLift = trackedHeight + trapLiftY + reactionLift + dodgeHopLift + ((f.activeAttack || f.meleeKind) && f.combat.reaction === "none" && !f.dodgeActive && !f.flipActive ? attackLift : flightLift);
      const aerialClampRelease = Math.max(
        airFactor,
        isSpecialFlight && (el === "fire" || el === "air") ? f.rockRideBlend : 0
      );
      const rollRelease = Math.max(isLandRolling ? 1 : 0, rollGroundBlend);
      const skipClampNow = f.flipActive || trapLiftY > 0.12;
      const groundClampWeight = skipClampNow ? 0 : Math.max(0, (1 - aerialClampRelease) * (1 - rollRelease));
      slot.lastKnockdownBlend = knockdownBlend;
      slot.lastSkipClamp = skipClampNow;
      slot.lastGroundClampWeight = groundClampWeight;
      applyJointAngles(
        rig,
        f.currentAngles,
        totalVerticalLift,
        false,
        knockdownBlend,
        skipClampNow,
        groundClampWeight
      );
      const safeDynDt = Math.max(1e-3, dt);
      slot.lastDynVelX = (f.pos.x - stepPrevX) / safeDynDt;
      slot.lastDynVelY = isSpecialFlight ? f.flightVy : f.jumpVy;
      slot.lastDynVelZ = (f.pos.z - stepPrevZ) / safeDynDt;
      slot.lastDynSpeedMs = speedMs;
      slot.lastDynAirborne = f.isAirborne || isSpecialFlight;
      if (f.meleeKind) {
        const meta = getMeleeStrikeMeta(el, f.meleeKind, f.meleeComboStep, f.meleeVariant);
        getLimbWorldPos(rig, meta.activeLimb, _limbCurTmp);
        if (!f.meleeLimbPrimed) {
          f.meleePrevLimbPos.copy(_limbCurTmp);
          f.meleeLimbPos.copy(_limbCurTmp);
          f.meleeLimbPrimed = true;
        } else {
          f.meleePrevLimbPos.copy(f.meleeLimbPos);
          f.meleeLimbPos.copy(_limbCurTmp);
        }
        if (!slot.meleeSwingSoundPlayed && meleeProgNow >= 0.08) {
          slot.meleeSwingSoundPlayed = true;
          const invDtM = dt > 1e-4 ? 1 / dt : 0;
          _limbVelScratch.x = f.meleeLimbPos.x;
          _limbVelScratch.y = f.meleeLimbPos.y;
          _limbVelScratch.z = f.meleeLimbPos.z;
          _limbVelScratch.vx = THREE.MathUtils.clamp((f.meleeLimbPos.x - f.meleePrevLimbPos.x) * invDtM, -20, 20);
          _limbVelScratch.vy = THREE.MathUtils.clamp((f.meleeLimbPos.y - f.meleePrevLimbPos.y) * invDtM, -20, 20);
          _limbVelScratch.vz = THREE.MathUtils.clamp((f.meleeLimbPos.z - f.meleePrevLimbPos.z) * invDtM, -20, 20);
          _limbVelScratch.gainScale = isHuman ? 1 : 0.84;
          _limbVelScratch.dopplerScale = 1;
          soundEngine.playMeleeSwing(f.meleeKind, f.meleeComboStep, 1, _limbVelScratch);
          emitKinesisSfx("melee_swing", slotIdx, el, f.meleeComboStep >= 2 ? 1 : 0.78);
          const effortKind = f.meleeKind === "kick" ? f.meleeComboStep >= 3 ? "heavy" : "kick" : f.meleeComboStep >= 3 ? "heavy" : "punch";
          _spatialScratch.x = f.pos.x;
          _spatialScratch.y = curCharAlt + 1.45;
          _spatialScratch.z = f.pos.z;
          _spatialScratch.vx = f.velX;
          _spatialScratch.vy = f.velY;
          _spatialScratch.vz = f.velZ;
          _spatialScratch.gainScale = isHuman ? 1 : 0.84;
          _spatialScratch.dopplerScale = 1;
          soundEngine.playVoiceEffort(
            slotIdx,
            effortKind,
            f.meleeComboStep >= 2 ? 0.96 : 0.78,
            1,
            _spatialScratch
          );
          emitKinesisSfx("voice_effort", slotIdx, el, f.meleeComboStep >= 2 ? 0.96 : 0.78);
        }
        if (meleeProgNow >= 0.12 && meleeProgNow <= 0.42) {
          f.meleeTrailAcc += dt;
          if (f.meleeTrailAcc >= 0.014) {
            f.meleeTrailAcc = 0;
            combatVfx.spawnLimbTrail(
              f.meleeLimbPos.x,
              f.meleeLimbPos.y,
              f.meleeLimbPos.z,
              getElementAccentHex(el),
              f.meleeComboStep >= 3 ? 1.55 : f.meleeComboStep === 2 ? 1.32 : 1.05
            );
          }
        }
        if (!f.meleeHitDone && meleeProgNow >= meta.hitStart && meleeProgNow <= meta.hitEnd) {
          const checkOrder = [];
          if (targetSlotIdx >= 0 && targetSlotIdx < MAX_FIGHTERS && slots[targetSlotIdx].active && canSlotDamage(slot, slots[targetSlotIdx])) {
            checkOrder.push(targetSlotIdx);
          }
          for (let j = 0; j < MAX_FIGHTERS; j++) {
            if (j !== targetSlotIdx && j !== slotIdx && slots[j].active && canSlotDamage(slot, slots[j]) && !slots[j].sim.combat.ko) {
              checkOrder.push(j);
            }
          }
          for (let ci = 0; ci < checkOrder.length; ci++) {
            const oSlot = slots[checkOrder[ci]];
            const oAir = Math.max(oSlot.sim.jumpY, oSlot.sim.flightAlt, oSlot.sim.currentRideLift);
            const oppWindingUp = oSlot.sim.chargingType !== null || oSlot.sim.activeAttack !== null || oSlot.sim.meleeKind !== null && !oSlot.sim.meleeHitDone && oSlot.sim.meleeElapsed / Math.max(0.05, oSlot.sim.meleeDuration) < getMeleeStrikeMeta(oSlot.element, oSlot.sim.meleeKind, oSlot.sim.meleeComboStep, oSlot.sim.meleeVariant).hitStart;
            const mHit = resolveMeleeComboStrike(
              f.pos,
              curCharAlt,
              f.heading,
              el,
              f.meleeKind,
              f.meleeComboStep,
              f.meleePrevLimbPos,
              f.meleeLimbPos,
              meta.impactStyle,
              meta.reachMul,
              oSlot.sim.pos,
              oAir,
              oSlot.sim.heading,
              oSlot.sim.combat,
              f.combat,
              earthSys,
              isDuel ? oSlot.earth : null,
              combatVfx,
              isDuel,
              oppWindingUp
            );
            if (mHit.hit || mHit.hitWall) {
              f.meleeHitDone = true;
              _spatialScratch.x = f.meleeLimbPos.x;
              _spatialScratch.y = f.meleeLimbPos.y;
              _spatialScratch.z = f.meleeLimbPos.z;
              _spatialScratch.vx = f.velX;
              _spatialScratch.vy = f.velY;
              _spatialScratch.vz = f.velZ;
              _spatialScratch.gainScale = isHuman || oSlot.index === getLocalPrimarySlotIdx() ? 1 : 0.86;
              _spatialScratch.dopplerScale = 1;
              soundEngine.playMeleeImpact(
                f.meleeKind,
                f.meleeComboStep,
                mHit.hitWall,
                Boolean(mHit.counterHit),
                1,
                _spatialScratch
              );
              emitKinesisSfx("melee_impact", slotIdx, el, mHit.counterHit ? 1.25 : 0.9);
              if (propsRef.current.mode === "wifi" && networkSession.getRole() === "host") {
                networkSession.sendHostCombatEvent("hit", {
                  kind: "melee",
                  attacker: slotIdx,
                  victim: oSlot.index,
                  element: el,
                  damage: mHit.damage ?? 0,
                  meleeKind: f.meleeKind,
                  comboStep: f.meleeComboStep,
                  hitWall: mHit.hitWall,
                  counterHit: Boolean(mHit.counterHit),
                  launch: Boolean(mHit.launch),
                  shake: mHit.cameraShake,
                  hitStop: mHit.hitStop,
                  pos: {
                    x: mHit.contactX ?? f.meleeLimbPos.x,
                    y: mHit.contactY ?? f.meleeLimbPos.y,
                    z: mHit.contactZ ?? f.meleeLimbPos.z
                  }
                });
              }
              if (mHit.hitWall) {
                f.pos.x -= Math.sin(f.heading) * 0.08;
                f.pos.z -= Math.cos(f.heading) * 0.08;
              } else if (mHit.hit && !oSlot.sim.combat.ko) {
                const isHookL = meta.impactStyle === "hook_left";
                const isHookR = meta.impactStyle === "hook_right";
                const heavyMul = mHit.launch ? 1.45 : mHit.counterHit ? 1.25 : f.meleeComboStep >= 2 ? 1 : 0.6;
                if (isHookL || isHookR) {
                  oSlot.sim.heading += (isHookL ? 0.24 : -0.24) * heavyMul;
                } else {
                  const faceAttacker = Math.atan2(f.pos.x - oSlot.sim.pos.x, f.pos.z - oSlot.sim.pos.z);
                  oSlot.sim.heading += shortestAngleDiff(oSlot.sim.heading, faceAttacker) * 0.28;
                }
                if ((mHit.launch || mHit.counterHit || f.meleeComboStep >= 2) && oAir <= groundFloorY + 0.22) {
                  combatVfx.spawnSteamCloud(oSlot.sim.pos.x, groundFloorY + 0.08, oSlot.sim.pos.z, mHit.launch ? 3 : 2, mHit.launch ? 0.62 : 0.42);
                }
              }
              if (mHit.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, mHit.hitStop);
              if (mHit.cameraShake > 0) cameraShake = Math.max(cameraShake, mHit.cameraShake);
              if (mHit.counterHit) {
                clashBannerText = "COUNTER HIT!";
                clashBannerTimer = 0.85;
              }
              break;
            } else if (mHit.closeCall) {
              triggerCloseCall(mHit.closeCall);
            }
          }
        }
      }
      stepSlotBendingVisualsAndAudio(slotIdx, incapacitated, curCharAlt, aimTarget, activeCam, dt);
      return totalVerticalLift;
    }
    function buildTrapParticipant(s) {
      const alt = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
      return {
        pos: s.sim.pos,
        airY: alt,
        heading: s.sim.heading,
        element: s.element,
        rig: s.rig,
        hp: s.sim.combat.hp,
        energy: s.sim.combat.energy,
        ko: s.sim.combat.ko,
        invulnAge: s.sim.combat.invulnAge,
        reaction: s.sim.combat.reaction
      };
    }
    function updateCombatSlotCamera(camObj, s, targetSlot, camLookAtObj, camMode, yawOff, pitchOff, trapOut, applyTrapCutscene, rawDt) {
      camObj.up.set(0, 1, 0);
      const selfAlt = s.renderLift;
      const oppAlt = targetSlot.renderLift;
      _playerCenter.set(s.renderX, 0.98 + selfAlt, s.renderZ);
      _enemyCenter.set(targetSlot.renderX, 0.98 + oppAlt, targetSlot.renderZ);
      _dirToEnemy.subVectors(_enemyCenter, _playerCenter);
      _dirToEnemy.y = 0;
      const horizSep = _dirToEnemy.length();
      const sep = Math.max(0.65, horizSep);
      const isSideOrTopCam = camMode === "ringside" || camMode === "overhead";
      const distGate = THREE.MathUtils.smoothstep(
        horizSep,
        isSideOrTopCam ? 1.35 : 0.85,
        isSideOrTopCam ? 3.2 : 2.55
      );
      if (horizSep > 0.25) {
        _dirToEnemy.multiplyScalar(1 / horizSep);
        const axisDot = _dirToEnemy.dot(s.stableCombatDir);
        const antiFlipGuard = horizSep < (isSideOrTopCam ? 2.85 : 2.25) && axisDot < 0.15 ? 0.08 : 1;
        const axisFollow = THREE.MathUtils.lerp(0.45, 9.6, distGate) * antiFlipGuard;
        s.stableCombatDir.lerp(_dirToEnemy, 1 - Math.exp(-axisFollow * rawDt)).normalize();
      }
      _dirToEnemy.copy(s.stableCombatDir);
      if (Math.abs(yawOff) > 1e-4) {
        const cosY = Math.cos(yawOff);
        const sinY = Math.sin(yawOff);
        const nx = _dirToEnemy.x * cosY - _dirToEnemy.z * sinY;
        const nz = _dirToEnemy.x * sinY + _dirToEnemy.z * cosY;
        _dirToEnemy.set(nx, 0, nz);
      }
      _shoulderRight.crossVectors(_dirToEnemy, THREE.Object3D.DEFAULT_UP).normalize();
      const closePocket = 1 - THREE.MathUtils.smoothstep(horizSep, 0.7, 2.7);
      const heightGap = Math.abs(selfAlt - oppAlt);
      const altDiff = oppAlt - selfAlt;
      const highAltBoost = Math.max(0, selfAlt - 2);
      _velLeadTmp.set(s.sim.airVelX, 0, s.sim.airVelZ);
      if (_velLeadTmp.lengthSq() > 64) _velLeadTmp.setLength(8);
      let rawCamX = 0;
      let rawCamY = 2.05;
      let rawCamZ = 0;
      let lookBias = 0.56;
      let posSmooth = 6.2;
      let lookSmooth = 7.4;
      let targetFov = 46;
      if (koMoment.active) {
        const koSlot = slots[koMoment.focusSlot] ?? targetSlot;
        const koH = koSlot.renderLift;
        const orbitAng = koSlot.renderHeading + 0.65 + koMoment.elapsed * 0.42;
        const koDist = 3.5;
        rawCamX = koSlot.renderX + Math.sin(orbitAng) * koDist;
        rawCamZ = koSlot.renderZ + Math.cos(orbitAng) * koDist;
        rawCamY = Math.max(1.1, koH + 1.35);
        _desiredCamPos.set(rawCamX, rawCamY, rawCamZ);
        _desiredLookAt.set(koSlot.renderX, Math.max(0.55, koH + 0.62), koSlot.renderZ);
        posSmooth = 7.2;
        lookSmooth = 8.4;
        targetFov = 40;
      } else if (applyTrapCutscene && trapOut.cameraFocus.active) {
        _desiredCamPos.copy(trapOut.cameraFocus.camPos);
        _desiredLookAt.copy(trapOut.cameraFocus.focusPos);
        posSmooth = 4.2;
        lookSmooth = 5.4;
        targetFov = trapOut.cameraFocus.fov;
      } else {
        if (camMode === "shoulder") {
          const isCasting = s.sim.activeAttack !== null || s.sim.specialPoseTimer > 0;
          const isSpecialCast = s.sim.specialPoseTimer > 0;
          const isRidingOrFlying = s.sim.rockRideBlend > 0.35 || selfAlt > 1.5;
          const castPullback = isSpecialCast ? 1.55 : isCasting ? 0.95 : 0;
          const meleePullback = s.sim.meleeKind ? 0.08 : 0;
          const ridePullback = isRidingOrFlying ? Math.min(1.55, 0.72 + highAltBoost * 0.08) : 0;
          const clinchPullback = closePocket * 0.95;
          const shBack = THREE.MathUtils.clamp(
            3.55 + sep * 0.14 + heightGap * 0.18 + castPullback + meleePullback + ridePullback + clinchPullback,
            3.45,
            8.6
          );
          const shSide = 1.06 + Math.min(0.26, sep * 0.015) + (isCasting ? 0.22 : 0) - closePocket * 0.24;
          rawCamX = s.renderX - _dirToEnemy.x * shBack + _shoulderRight.x * shSide;
          rawCamZ = s.renderZ - _dirToEnemy.z * shBack + _shoulderRight.z * shSide;
          const aerialPitchComp = altDiff > 0 ? -Math.min(0.42, altDiff * 0.08) : Math.min(1.5, -altDiff * 0.22);
          rawCamY = 2.1 + selfAlt + aerialPitchComp + (isSpecialCast ? 0.34 : isCasting ? 0.18 : 0) + (isRidingOrFlying ? 0.26 : 0) + closePocket * 0.36 + pitchOff * 1.65;
          lookBias = THREE.MathUtils.clamp(0.76 + sep / 30 * 0.12 - heightGap * 8e-3, 0.74, 0.88);
          lookBias = THREE.MathUtils.lerp(lookBias, 0.56, closePocket * 0.85);
          posSmooth = 7.4;
          lookSmooth = 9;
          targetFov = 50 + (s.sim.chargingType ? -3.2 * (0.35 + s.sim.chargeLevel * 0.65) : 0) + (isSpecialCast ? 5.2 : isCasting ? 3.2 : 0) + (s.sim.meleeKind ? 1.2 : 0) + (s.sim.dodgeActive ? 3.4 : 0) + (s.sim.rockRideBlend > 0.4 ? 4.4 : 0) + s.sim.sprintHoldBlend * 3 + Math.min(7.5, highAltBoost * 0.16 + heightGap * 0.1);
          camObj.up.set(0, 1, 0);
        } else if (camMode === "immersion") {
          const immBack = THREE.MathUtils.clamp(
            2.32 + sep * 0.14 + heightGap * 0.22 + highAltBoost * 0.06 + closePocket * 0.35,
            2.32,
            7.4
          );
          const immSide = 0.74 + Math.min(0.32, sep * 0.02) + closePocket * 0.16;
          rawCamX = s.renderX - _dirToEnemy.x * immBack + _shoulderRight.x * immSide;
          rawCamZ = s.renderZ - _dirToEnemy.z * immBack + _shoulderRight.z * immSide;
          const pitchAbove = Math.max(0, -altDiff) * 0.07 + Math.max(0, altDiff) * 0.05;
          rawCamY = 1.44 + selfAlt + pitchAbove + pitchOff * 1.4 + closePocket * 0.12;
          lookBias = THREE.MathUtils.clamp(0.75 - sep * 0.01 - heightGap * 0.014, 0.38, 0.78);
          lookBias = THREE.MathUtils.lerp(lookBias, 0.5, closePocket * 0.85);
          posSmooth = 8.2;
          lookSmooth = 9.4;
          targetFov = 55 + (s.sim.rockRideBlend > 0.4 ? 5.2 : 0) + (s.sim.chargingType ? -4.8 * (0.4 + s.sim.chargeLevel * 0.6) : 0) + s.sim.sprintHoldBlend * 3.6 + Math.min(8.5, highAltBoost * 0.18 + heightGap * 0.12) + (s.sim.meleeKind ? 1.5 : 0) + (s.sim.dodgeActive ? 4.2 : 0);
          const bankScale = s.sim.rockRideBlend > 0.4 ? 0.072 : 0.048;
          const rollAmt = THREE.MathUtils.clamp(-s.sim.smoothedHeadingVel * bankScale, -0.085, 0.085);
          _camUpTmp.set(_shoulderRight.x * rollAmt, 1, _shoulderRight.z * rollAmt).normalize();
          camObj.up.copy(_camUpTmp);
        } else if (camMode === "ringside") {
          const midX = (s.renderX + targetSlot.renderX) * 0.5;
          const midZ = (s.renderZ + targetSlot.renderZ) * 0.5;
          const sideDist = THREE.MathUtils.clamp(5.4 + sep * 0.58 + heightGap * 0.65, 5.4, 24);
          rawCamX = midX + _shoulderRight.x * sideDist - _dirToEnemy.x * 0.55;
          rawCamZ = midZ + _shoulderRight.z * sideDist - _dirToEnemy.z * 0.55;
          rawCamY = 2 + (selfAlt + oppAlt) * 0.52 + sep * 0.06 + heightGap * 0.08 + pitchOff * 2.4;
          lookBias = 0.5;
          posSmooth = 5.4;
          lookSmooth = 6.6;
          targetFov = 44 + (s.sim.rockRideBlend > 0.4 ? 3.5 : 0) + Math.min(11, heightGap * 0.26 + highAltBoost * 0.12);
        } else if (camMode === "overhead") {
          const midX = (s.renderX + targetSlot.renderX) * 0.5;
          const midZ = (s.renderZ + targetSlot.renderZ) * 0.5;
          const backDist = THREE.MathUtils.clamp(
            5.8 + sep * 0.45 + heightGap * 0.45 + highAltBoost * 0.12,
            6,
            22
          );
          rawCamX = midX - _dirToEnemy.x * backDist + _shoulderRight.x * 1.4;
          rawCamZ = midZ - _dirToEnemy.z * backDist + _shoulderRight.z * 1.4;
          rawCamY = 8 + Math.max(selfAlt, oppAlt) + sep * 0.34 + heightGap * 0.18 + pitchOff * 3;
          lookBias = 0.5;
          posSmooth = 5;
          lookSmooth = 6.2;
          targetFov = 48 + Math.min(8, heightGap * 0.16);
        } else {
          const camBackDist = THREE.MathUtils.clamp(
            3.72 + sep * 0.28 + heightGap * 0.36 + highAltBoost * 0.12 + closePocket * 0.45,
            3.72,
            15.5
          );
          const shoulderSide = 0.88 + Math.min(0.85, sep * 0.04 + heightGap * 0.02) + closePocket * 0.22;
          rawCamX = s.renderX - _dirToEnemy.x * camBackDist + _shoulderRight.x * shoulderSide;
          rawCamZ = s.renderZ - _dirToEnemy.z * camBackDist + _shoulderRight.z * shoulderSide;
          const aboveSelfLift = Math.max(0, -altDiff) * 0.12 + Math.max(0, altDiff) * 0.16;
          rawCamY = 2.15 + selfAlt + aboveSelfLift + sep * 0.07 + pitchOff * 2.1 + closePocket * 0.15;
          lookBias = THREE.MathUtils.clamp(0.62 - sep / 28 * 0.16 - heightGap * 0.014, 0.28, 0.66);
          lookBias = THREE.MathUtils.lerp(lookBias, 0.5, closePocket * 0.82);
          posSmooth = 6.4;
          lookSmooth = 7.6;
          targetFov = 46 + (s.sim.rockRideBlend > 0.4 ? 4.5 : 0) + (s.sim.chargingType ? -2.8 * (0.4 + s.sim.chargeLevel * 0.6) : 0) + s.sim.sprintHoldBlend * 2.8 + Math.min(10, highAltBoost * 0.22 + heightGap * 0.16);
        }
        const isFocusFallCam = camMode === "cinematic" || camMode === "shoulder" || camMode === "immersion";
        const fallFocus = isFocusFallCam ? Math.max(s.sim.fallCamFocus, s.sim.fallDiveBlend) : 0;
        const heroLandProg = s.sim.superheroLandTimer > 0 ? 1 - s.sim.superheroLandTimer / 0.88 : 0;
        const heroLandCam = camMode !== "overhead" && camMode !== "ringside" && s.sim.superheroLandTimer > 0 ? Math.sin(Math.min(1, heroLandProg / 0.78) * Math.PI) : 0;
        if (fallFocus > 0.015) {
          _fallBehindDir.set(Math.sin(s.renderHeading), 0, Math.cos(s.renderHeading)).normalize();
          _fallBehindDir.lerp(_dirToEnemy, 0.84).normalize();
          _fallRightTmp.crossVectors(_fallBehindDir, THREE.Object3D.DEFAULT_UP).normalize();
          const focusBackDist = (camMode === "immersion" ? 2.85 : camMode === "shoulder" ? 3.45 : 3.72) + Math.min(2.1, sep * 0.075 + heightGap * 0.065);
          const focusSideOff = camMode === "immersion" ? 0.64 : camMode === "shoulder" ? 0.94 : 0.78;
          const focusVertLift = (camMode === "immersion" ? 1.56 : camMode === "shoulder" ? 1.76 : 1.88) + Math.min(1.5, Math.max(0, -altDiff) * 0.12);
          rawCamX = THREE.MathUtils.lerp(
            rawCamX,
            s.renderX - _fallBehindDir.x * focusBackDist + _fallRightTmp.x * focusSideOff,
            fallFocus
          );
          rawCamZ = THREE.MathUtils.lerp(
            rawCamZ,
            s.renderZ - _fallBehindDir.z * focusBackDist + _fallRightTmp.z * focusSideOff,
            fallFocus
          );
          rawCamY = THREE.MathUtils.lerp(
            rawCamY,
            selfAlt + focusVertLift,
            fallFocus
          );
          const baseComfortFov = camMode === "immersion" ? 54 : camMode === "shoulder" ? 51 : 49;
          const focusZoomFov = baseComfortFov + Math.min(7.5, heightGap * 0.32 * fallFocus);
          targetFov = THREE.MathUtils.lerp(targetFov, focusZoomFov, fallFocus);
          posSmooth = THREE.MathUtils.lerp(posSmooth, 16.5, fallFocus);
          lookSmooth = THREE.MathUtils.lerp(lookSmooth, 20, fallFocus);
        } else if (heroLandCam > 0.02) {
          const heroY = Math.max(getCombinedRaisedFloorAt(s.renderX, s.renderZ, selfAlt), selfAlt) + 1.05;
          rawCamY = THREE.MathUtils.lerp(rawCamY, heroY, heroLandCam * 0.84);
          rawCamX += _shoulderRight.x * (0.45 * heroLandCam) + _dirToEnemy.x * (0.45 * heroLandCam);
          rawCamZ += _shoulderRight.z * (0.45 * heroLandCam) + _dirToEnemy.z * (0.45 * heroLandCam);
          targetFov -= 4.5 * heroLandCam;
          posSmooth = THREE.MathUtils.lerp(posSmooth, 9.5, heroLandCam);
        }
        const camGroundAtPos = getCombinedRaisedFloorAt(rawCamX, rawCamZ, rawCamY);
        const minCamClearance = camMode === "immersion" ? 0.62 : camMode === "shoulder" ? 0.72 : 0.78;
        const selfMountainClearance = selfAlt > 0.35 && (camMode === "immersion" || camMode === "cinematic" || camMode === "shoulder") ? selfAlt + 1.05 : 0;
        const camHeight = THREE.MathUtils.clamp(
          rawCamY,
          Math.max(camMode === "immersion" ? 0.95 : 1.15, camGroundAtPos + minCamClearance, selfMountainClearance),
          124
        );
        _desiredCamPos.set(rawCamX, camHeight, rawCamZ);
        _desiredLookAt.lerpVectors(_playerCenter, _enemyCenter, lookBias);
        if (camMode === "shoulder") {
          const rightAimOffset = 0.42 * (1 - closePocket * 0.68);
          _desiredLookAt.x += _shoulderRight.x * rightAimOffset + _velLeadTmp.x * 0.032;
          _desiredLookAt.z += _shoulderRight.z * rightAimOffset + _velLeadTmp.z * 0.032;
          _desiredLookAt.y += 0.26;
        } else if (camMode === "immersion") {
          _desiredLookAt.y += 0.22;
          _desiredLookAt.x += _velLeadTmp.x * 0.045;
          _desiredLookAt.z += _velLeadTmp.z * 0.045;
        } else if (camMode === "cinematic") {
          _desiredLookAt.x += _velLeadTmp.x * 0.025;
          _desiredLookAt.z += _velLeadTmp.z * 0.025;
        }
        if (fallFocus > 0.015) {
          _fallFocusLook.set(
            s.renderX + _fallBehindDir.x * 0.52,
            Math.max(0.55, selfAlt + 0.92),
            s.renderZ + _fallBehindDir.z * 0.52
          );
          const dualEnemyWeight = THREE.MathUtils.clamp(
            0.44 + sep / 28 * 0.14 - closePocket * 0.08,
            0.36,
            0.58
          );
          _desiredLookAt.lerpVectors(
            _fallFocusLook,
            _enemyCenter,
            dualEnemyWeight * THREE.MathUtils.lerp(1, 0.85, fallFocus)
          );
        } else if (heroLandCam > 0.02) {
          _desiredLookAt.lerp(_playerCenter, heroLandCam * 0.62);
          _desiredLookAt.y = THREE.MathUtils.lerp(_desiredLookAt.y, selfAlt + 0.78, heroLandCam * 0.7);
        }
        if (closeCallMoment.active) {
          const ccBlend = Math.sin(Math.min(1, closeCallMoment.elapsed / closeCallMoment.duration) * Math.PI);
          _desiredLookAt.x = THREE.MathUtils.lerp(_desiredLookAt.x, closeCallMoment.x, 0.38 * ccBlend);
          _desiredLookAt.y = THREE.MathUtils.lerp(_desiredLookAt.y, Math.max(0.6, closeCallMoment.y), 0.38 * ccBlend);
          _desiredLookAt.z = THREE.MathUtils.lerp(_desiredLookAt.z, closeCallMoment.z, 0.38 * ccBlend);
          targetFov -= 6.5 * ccBlend;
        }
      }
      const aspectComp = camObj.aspect < 1 ? Math.min(10, (1 - camObj.aspect) * 14) : 0;
      const finalFov = targetFov + aspectComp;
      camObj.position.lerp(_desiredCamPos, 1 - Math.exp(-posSmooth * rawDt));
      camLookAtObj.lerp(_desiredLookAt, 1 - Math.exp(-lookSmooth * rawDt));
      if ((camMode === "cinematic" || camMode === "shoulder" || camMode === "immersion") && s.sim.fallCamFocus > 0.02) {
        const yTrack = (1 - Math.exp(-28 * rawDt)) * s.sim.fallCamFocus;
        camObj.position.y = THREE.MathUtils.lerp(camObj.position.y, _desiredCamPos.y, yTrack);
        camLookAtObj.y = THREE.MathUtils.lerp(camLookAtObj.y, _desiredLookAt.y, yTrack);
      }
      if (cameraShake > 2e-3) {
        camObj.position.x += (seededRandom() - 0.5) * cameraShake;
        camObj.position.y += (seededRandom() - 0.5) * cameraShake * 0.7;
        camObj.position.z += (seededRandom() - 0.5) * cameraShake;
      }
      camObj.lookAt(camLookAtObj);
      if (Math.abs(camObj.fov - finalFov) > 0.05) {
        camObj.fov = THREE.MathUtils.damp(
          camObj.fov,
          finalFov,
          koMoment.active ? 5.2 : applyTrapCutscene && trapOut.cameraFocus.active ? 4.4 : 6.2,
          rawDt
        );
        camObj.updateProjectionMatrix();
      }
    }
    const postConfig = {
      motionBlurEnabled: false,
      motionBlurPercent: 60,
      focusBlurEnabled: false,
      focusBlurPercent: 65
    };
    function syncPostConfig() {
      const p = propsRef.current;
      postConfig.motionBlurEnabled = Boolean(p.motionBlurEnabled);
      postConfig.motionBlurPercent = p.motionBlurPercent ?? 60;
      postConfig.focusBlurEnabled = Boolean(p.focusBlurEnabled);
      postConfig.focusBlurPercent = p.focusBlurPercent ?? 65;
    }
    function collectPostSubjectsAndSpeed(heroSlotIdx = 0, protectAllHumans = false) {
      let subjectCount = 0;
      let heroCount = 0;
      let heroMaxSpeed = 0;
      const pushSlotSubject = (s, isHero) => {
        if (!s.visible || subjectCount >= _postSubjects.length) return;
        const alt = s.renderLift;
        const crouchFactor = s.sim.combat.reaction === "knockdown" ? 0.35 : 0.98;
        _postSubjects[subjectCount].x = s.renderX;
        _postSubjects[subjectCount].y = alt + crouchFactor;
        _postSubjects[subjectCount].z = s.renderZ;
        _postSubjects[subjectCount].radius = 1.45;
        subjectCount++;
        if (isHero) {
          heroCount++;
          const sp = s.sim.prevSpeedMs + (s.sim.wasSpecialFlight ? 2.2 : 0) + s.sim.sprintHoldBlend * 2.5 + (s.sim.dodgeActive ? 3 : 0);
          if (sp > heroMaxSpeed) heroMaxSpeed = sp;
        }
      };
      if (protectAllHumans) {
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          if (slots[i].visible && slots[i].control !== "ai") {
            pushSlotSubject(slots[i], true);
          }
        }
        if (heroCount === 0 && slots[heroSlotIdx]) {
          pushSlotSubject(slots[heroSlotIdx], true);
        }
      } else if (slots[heroSlotIdx]?.visible) {
        pushSlotSubject(slots[heroSlotIdx], true);
      }
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!s.visible) continue;
        if (protectAllHumans ? s.control !== "ai" : i === heroSlotIdx) continue;
        pushSlotSubject(s, false);
      }
      _postOffensesScratch.length = 0;
      _postWallsScratch.length = 0;
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!s.visible) continue;
        s.earth.collectOffenses(_postOffensesScratch);
        s.fire.collectOffenses(_postOffensesScratch);
        s.air.collectOffenses(_postOffensesScratch);
        s.water.collectOffenses(_postOffensesScratch);
        s.earth.collectWalls(_postWallsScratch);
        s.fire.collectWalls(_postWallsScratch);
        s.air.collectWalls(_postWallsScratch);
        s.water.collectWalls(_postWallsScratch);
      }
      for (let i = 0; i < _postOffensesScratch.length && subjectCount < _postSubjects.length; i++) {
        const o = _postOffensesScratch[i];
        _postSubjects[subjectCount].x = o.pos.x;
        _postSubjects[subjectCount].y = o.pos.y;
        _postSubjects[subjectCount].z = o.pos.z;
        _postSubjects[subjectCount].radius = Math.max(1.05, o.radius * 1.65);
        subjectCount++;
      }
      for (let i = 0; i < _postWallsScratch.length && subjectCount < _postSubjects.length; i++) {
        const w = _postWallsScratch[i];
        if (w.radius > 3.6) continue;
        _postSubjects[subjectCount].x = w.pos.x;
        _postSubjects[subjectCount].y = w.pos.y + Math.min(1.4, w.height * 0.5);
        _postSubjects[subjectCount].z = w.pos.z;
        _postSubjects[subjectCount].radius = Math.max(1.1, w.radius * 1.35);
        subjectCount++;
      }
      const speedBoost = THREE.MathUtils.clamp((heroMaxSpeed - 4.2) / 5.5, 0, 1);
      return { subjectCount, heroCount, speedBoost };
    }
    function renderSceneSingle(camObj, cssW, cssH) {
      syncPostConfig();
      if (!postEffects.isActive(postConfig)) {
        postEffects.renderSingle(renderer, scene, camObj, postConfig, _postSubjects, 0, 0, 0, cssW, cssH);
        return;
      }
      const pNow = propsRef.current;
      const isSharedView = pNow.mode === "multiplayer" && pNow.battleConfig?.mpLayout === "shared";
      const { subjectCount, heroCount, speedBoost } = collectPostSubjectsAndSpeed(
        getLocalPrimarySlotIdx(),
        isSharedView
      );
      postEffects.renderSingle(
        renderer,
        scene,
        camObj,
        postConfig,
        _postSubjects,
        subjectCount,
        heroCount,
        speedBoost,
        cssW,
        cssH
      );
    }
    function renderSplitPanes(p, rawDt, trapOut, skipCameraUpdate = false) {
      const w = container?.clientWidth || window.innerWidth;
      const h = container?.clientHeight || window.innerHeight;
      let panes = slots.filter((s) => s.active && s.control !== "ai");
      if (panes.length === 0) panes = slots.filter((s) => s.active).slice(0, 2);
      if (panes.length === 0) panes = [slots[0]];
      const rects = getSplitPaneRects(panes.length, w < h);
      const camMode = p.cameraMode ?? "cinematic";
      syncPostConfig();
      const usePost = postEffects.isActive(postConfig);
      if (usePost) {
        postEffects.beginSplitTarget(renderer, w, h);
      }
      renderer.setScissorTest(true);
      for (let idx = 0; idx < panes.length; idx++) {
        const s = panes[idx];
        const r = rects[idx] ?? rects[0];
        const px = Math.round(r.leftPct / 100 * w);
        const pw = Math.max(2, Math.round((r.leftPct + r.widthPct) / 100 * w) - px);
        const pyTop = Math.round(r.topPct / 100 * h);
        const pyBottom = Math.round((r.topPct + r.heightPct) / 100 * h);
        const ph = Math.max(2, pyBottom - pyTop);
        const glY = h - pyBottom;
        if (idx < _splitRectScratch.length) {
          _splitRectScratch[idx].px = px;
          _splitRectScratch[idx].glY = glY;
          _splitRectScratch[idx].pw = pw;
          _splitRectScratch[idx].ph = ph;
        }
        const isRot90 = r.rotDeg === 90 || r.rotDeg === -90;
        const nextAspect = isRot90 ? ph / pw : pw / ph;
        if (Math.abs(s.cam.aspect - nextAspect) > 2e-3) {
          s.cam.aspect = nextAspect;
        }
        if (!skipCameraUpdate) {
          const targetSlot = slots[s.focusedTargetSlot] ?? slots[s.index === 0 ? 1 : 0];
          const isTrapFocus = trapOut.cameraFocus.active && (trapOut.casterSlot === s.index || trapOut.victimSlot === s.index);
          const yawOff = s.index === 0 ? duelCamYawOffset : s.camYawOffset;
          const pitchOff = s.index === 0 ? duelCamPitchOffset : s.camPitchOffset;
          updateCombatSlotCamera(s.cam, s, targetSlot, s.camLookAt, camMode, yawOff, pitchOff, trapOut, isTrapFocus, rawDt);
        }
        s.cam.updateProjectionMatrix();
        if (r.rotDeg !== 0) {
          const m = s.cam.projectionMatrix.elements;
          const r00 = m[0];
          const r01 = m[4];
          const r02 = m[8];
          const r03 = m[12];
          const r10 = m[1];
          const r11 = m[5];
          const r12 = m[9];
          const r13 = m[13];
          if (r.rotDeg === 180) {
            m[0] = -r00;
            m[4] = -r01;
            m[8] = -r02;
            m[12] = -r03;
            m[1] = -r10;
            m[5] = -r11;
            m[9] = -r12;
            m[13] = -r13;
          } else if (r.rotDeg === 90) {
            m[0] = r10;
            m[4] = r11;
            m[8] = r12;
            m[12] = r13;
            m[1] = -r00;
            m[5] = -r01;
            m[9] = -r02;
            m[13] = -r03;
          } else if (r.rotDeg === -90) {
            m[0] = -r10;
            m[4] = -r11;
            m[8] = -r12;
            m[12] = -r13;
            m[1] = r00;
            m[5] = r01;
            m[9] = r02;
            m[13] = r03;
          }
          s.cam.projectionMatrixInverse.copy(s.cam.projectionMatrix).invert();
        }
        renderer.setViewport(px, glY, pw, ph);
        renderer.setScissor(px, glY, pw, ph);
        renderer.render(scene, s.cam);
      }
      if (usePost) {
        renderer.setRenderTarget(null);
        renderer.setScissorTest(true);
        renderer.autoClear = false;
        for (let idx = 0; idx < panes.length && idx < _splitRectScratch.length; idx++) {
          const sr = _splitRectScratch[idx];
          const paneMeta = collectPostSubjectsAndSpeed(panes[idx].index, false);
          postEffects.finishSplitPanePost(
            renderer,
            idx,
            panes[idx].cam,
            postConfig,
            _postSubjects,
            paneMeta.subjectCount,
            paneMeta.heroCount,
            paneMeta.speedBoost,
            sr.px,
            sr.glY,
            sr.pw,
            sr.ph,
            w,
            h
          );
        }
        renderer.autoClear = true;
      }
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, w, h);
    }
    function pollGamepadToSlot(s, gp, rawDt) {
      const zero = { gpX: 0, gpY: 0, ascend: false, descend: false };
      if (!gp || !gp.connected) return zero;
      const ax0 = Math.abs(gp.axes[0] ?? 0) > 0.18 ? gp.axes[0] ?? 0 : 0;
      const ax1 = Math.abs(gp.axes[1] ?? 0) > 0.18 ? -(gp.axes[1] ?? 0) : 0;
      const isPressed = (idx) => Boolean(gp.buttons[idx]?.pressed || (gp.buttons[idx]?.value ?? 0) > 0.45);
      const justPressed = (idx) => isPressed(idx) && !s.prevGpButtons[idx];
      const justReleased = (idx) => !isPressed(idx) && Boolean(s.prevGpButtons[idx]);
      const flying = s.gpRideMode === "special" && (s.element === "fire" || s.element === "air");
      if (justPressed(0) && !flying) s.jumpQueued += 1;
      if (justPressed(1)) s.queuedMelee = "kick";
      if (justPressed(2)) s.queuedMelee = "punch";
      if (justPressed(3) && s.element !== "air") s.specialQueued += 1;
      if (justPressed(4)) s.dodgeQueued = -1;
      if (justPressed(5)) s.dodgeQueued = 1;
      if (justPressed(8)) s.switchFocusQueued += 1;
      if (justPressed(10)) s.trapQueued += 1;
      if (justPressed(14)) s.queuedAttack = { type: "leg1", charge: 0 };
      if (justPressed(15)) s.queuedAttack = { type: "leg2", charge: 0 };
      if (isPressed(12)) {
        if (!s.prevGpButtons[12]) {
          s.gpRideHoldElapsed = 0;
          s.gpRideSpecialFired = false;
        } else {
          s.gpRideHoldElapsed += rawDt;
          if (!s.gpRideSpecialFired && s.gpRideHoldElapsed >= 0.34) {
            s.gpRideSpecialFired = true;
            s.gpRideMode = "special";
          }
        }
      } else if (justReleased(12)) {
        if (!s.gpRideSpecialFired) {
          s.gpRideMode = s.gpRideMode === "none" ? "normal" : "none";
        }
      }
      const trigMap = [
        [7, "hand1"],
        [6, "hand2"]
      ];
      for (const [bIdx, atkType] of trigMap) {
        if (justPressed(bIdx)) {
          s.gpChargeType = atkType;
          s.gpChargeStartMs = performance.now();
          s.pendingChargeBegin = { type: atkType, nonce: -1 };
        } else if (justReleased(bIdx) && s.gpChargeType === atkType) {
          const heldSec = (performance.now() - s.gpChargeStartMs) / 1e3;
          const maxHold = getMaxChargeHoldSeconds(s.element, atkType);
          const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / maxHold);
          s.queuedAttack = { type: atkType, charge };
          s.pendingChargeBegin = { type: null, nonce: -1 };
          s.gpChargeType = null;
        }
      }
      const len = Math.max(s.prevGpButtons.length, gp.buttons.length);
      for (let bi = 0; bi < len; bi++) {
        s.prevGpButtons[bi] = isPressed(bi);
      }
      return {
        gpX: ax0,
        gpY: ax1,
        ascend: isPressed(12) && s.gpRideMode !== "none",
        descend: isPressed(13)
      };
    }
    let lastTrapOut = trapSys.update(
      0,
      buildTrapParticipant(slots[0]),
      buildTrapParticipant(slots[1]),
      slots[0].water,
      _trapCasterWallsScratch,
      _trapVictimWallsScratch,
      combatVfx,
      false
    );
    const SUPERHERO_LAND_DUR_PUPPET = 0.88;
    const EARTH_RISE_ANIM_DUR_PUPPET = 0.52;
    function applyJoinerInterpolatedPuppetState(renderTargetMs, localPrimIdx, dt) {
      if (wifiSnapBuffer.length === 0) return;
      let entryA = wifiSnapBuffer[0];
      let entryB = wifiSnapBuffer[wifiSnapBuffer.length - 1];
      let alpha = 0;
      if (renderTargetMs <= entryA.recvMs) {
        entryB = entryA;
        alpha = 0;
      } else if (renderTargetMs >= entryB.recvMs) {
        entryA = entryB;
        alpha = 1;
      } else {
        for (let bi = 0; bi < wifiSnapBuffer.length - 1; bi++) {
          const cur = wifiSnapBuffer[bi];
          const nxt = wifiSnapBuffer[bi + 1];
          if (renderTargetMs >= cur.recvMs && renderTargetMs <= nxt.recvMs) {
            entryA = cur;
            entryB = nxt;
            alpha = THREE.MathUtils.clamp(
              (renderTargetMs - cur.recvMs) / Math.max(1, nxt.recvMs - cur.recvMs),
              0,
              1
            );
            break;
          }
        }
      }
      const snapA = entryA.snap;
      const snapB = entryB.snap;
      if (typeof snapB.round === "number" && snapB.round > 0) currentRound = snapB.round;
      if (typeof snapB.roundScoreA === "number") roundScoreA = snapB.roundScoreA;
      else if (typeof snapB.scoreA === "number") roundScoreA = snapB.scoreA;
      if (typeof snapB.roundScoreB === "number") roundScoreB = snapB.roundScoreB;
      else if (typeof snapB.scoreB === "number") roundScoreB = snapB.scoreB;
      if (Array.isArray(snapB.ffaScores)) {
        for (let fi = 0; fi < Math.min(4, snapB.ffaScores.length); fi++) {
          ffaScores[fi] = Number(snapB.ffaScores[fi] ?? 0);
        }
      }
      if (typeof snapB.timeRemainingSec === "number") {
        roundTimeRemaining = snapB.timeRemainingSec;
      }
      if (snapB.roundWinner !== void 0) roundWinner = snapB.roundWinner ?? null;
      if (snapB.matchWinner !== void 0) matchWinner = snapB.matchWinner ?? null;
      if (snapB.matchWinnerLabel !== void 0) {
        matchWinnerLabel = snapB.matchWinnerLabel ?? void 0;
      }
      if (snapB.clashText !== void 0) {
        clashBannerText = snapB.clashText ?? null;
      }
      if (typeof snapB.trapCutsceneActive === "boolean") {
        wifiPuppetTrapCutscene = snapB.trapCutsceneActive;
      }
      if (typeof snapB.koActive === "boolean") {
        koMoment.active = snapB.koActive;
        const localTeam = slots[localPrimIdx]?.team ?? "A";
        if (snapB.koWinnerTeam) {
          koMoment.winnerTeam = snapB.koWinnerTeam;
          koMoment.winner = snapB.koWinnerTeam === localTeam ? "player" : "enemy";
        } else if (snapB.koWinner) {
          koMoment.winner = snapB.koWinner;
        }
        if (typeof snapB.koDuration === "number") koMoment.duration = snapB.koDuration;
        if (typeof snapB.koFocusSlot === "number") koMoment.focusSlot = snapB.koFocusSlot;
        const koElA = typeof snapA.koElapsed === "number" ? snapA.koElapsed : snapB.koElapsed ?? 0;
        const koElB = typeof snapB.koElapsed === "number" ? snapB.koElapsed : koElA;
        koMoment.elapsed = koElB < koElA ? koElB : THREE.MathUtils.lerp(koElA, koElB, alpha);
      }
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!s.active) continue;
        const srcA = snapA.slots?.[i];
        const srcB = snapB.slots?.[i];
        if (!srcB && !srcA) continue;
        const sA = srcA ?? srcB;
        const sB = srcB ?? srcA;
        const sRef = alpha >= 0.5 ? sB : sA;
        const jumpSnap = Math.hypot(sB.x - sA.x, sB.z - sA.z) > 4.5;
        const interpX = jumpSnap ? sB.x : THREE.MathUtils.lerp(sA.x, sB.x, alpha);
        const interpZ = jumpSnap ? sB.z : THREE.MathUtils.lerp(sA.z, sB.z, alpha);
        const interpHeading = jumpSnap ? sB.heading : sA.heading + shortestAngleDiff(sA.heading, sB.heading) * alpha;
        const rootYawA = typeof sA.rootYaw === "number" ? sA.rootYaw : sA.heading;
        const rootYawB = typeof sB.rootYaw === "number" ? sB.rootYaw : sB.heading;
        const interpRootYaw = jumpSnap ? rootYawB : rootYawA + shortestAngleDiff(rootYawA, rootYawB) * alpha;
        const yA = sA.y ?? sA.flightState?.flightAlt ?? sA.flightState?.jumpY ?? 0;
        const yB = sB.y ?? sB.flightState?.flightAlt ?? sB.flightState?.jumpY ?? 0;
        const interpTrackedY = jumpSnap ? yB : THREE.MathUtils.lerp(yA, yB, alpha);
        const f = s.sim;
        const el = s.element;
        f.pos.x = interpX;
        f.pos.z = interpZ;
        f.heading = interpHeading;
        f.velX = sB.vx ?? 0;
        f.velY = sB.vy ?? 0;
        f.velZ = sB.vz ?? 0;
        if (typeof sB.maxHp === "number" && sB.maxHp > 0) f.combat.maxHp = sB.maxHp;
        if (typeof sB.maxEnergy === "number" && sB.maxEnergy > 0) f.combat.maxEnergy = sB.maxEnergy;
        f.combat.hp = THREE.MathUtils.clamp(Number(sB.hp) || 0, 0, f.combat.maxHp);
        f.combat.energy = THREE.MathUtils.clamp(Number(sB.energy) || 0, 0, f.combat.maxEnergy);
        f.combat.ko = Boolean(sB.ko);
        f.combat.reaction = sRef.reaction ?? "none";
        f.combat.reactionDuration = sRef.reactionDuration ?? 0.34;
        const rAgeA = sA.reactionAge ?? 0;
        const rAgeB = sB.reactionAge ?? 0;
        f.combat.reactionAge = rAgeB < rAgeA ? rAgeB : THREE.MathUtils.lerp(rAgeA, rAgeB, alpha);
        if (sRef.reactionStyle) f.combat.reactionStyle = sRef.reactionStyle;
        f.combat.reactionHitLocalX = sRef.reactionHitLocalX ?? 0;
        f.combat.reactionHitRelY = sRef.reactionHitRelY ?? 1;
        f.combat.reactionHitLocalZ = sRef.reactionHitLocalZ ?? 1;
        f.combat.reactionKipUp = Boolean(sRef.reactionKipUp);
        f.activeAttack = sRef.activeAttack ?? null;
        const atkElA = sA.attackElapsed ?? 0;
        const atkElB = sB.attackElapsed ?? 0;
        f.attackElapsed = atkElB < atkElA ? atkElB : THREE.MathUtils.lerp(atkElA, atkElB, alpha);
        f.meleeKind = sRef.meleeKind ?? null;
        f.meleeComboStep = sRef.meleeComboStep ?? 0;
        f.meleeVariant = sRef.meleeVariant ?? 0;
        f.meleeDuration = sRef.meleeDuration ?? 0.34;
        const mElA = sA.meleeElapsed ?? 0;
        const mElB = sB.meleeElapsed ?? 0;
        f.meleeElapsed = mElB < mElA ? mElB : THREE.MathUtils.lerp(mElA, mElB, alpha);
        f.chargingType = sRef.chargingType ?? null;
        f.chargeLevel = THREE.MathUtils.lerp(sA.chargeLevel ?? 0, sB.chargeLevel ?? 0, alpha);
        s.isChargingThisFrame = f.chargingType !== null;
        const rMode = sRef.rideMode ?? "none";
        wifiPuppetRideModes[i] = rMode;
        s.remoteRideMode = rMode;
        const fs = sRef.flightState;
        const isSpecialFlight = Boolean(fs?.isSpecialFlight || rMode === "special");
        const isNormalRide = rMode === "normal" && !(fs?.isAirborne ?? false) && !f.combat.ko;
        const isRidingVisual = isNormalRide || isSpecialFlight;
        f.isAirborne = Boolean(fs?.isAirborne);
        f.wasSpecialFlight = isSpecialFlight;
        f.flightAlt = isSpecialFlight ? interpTrackedY : fs?.flightAlt ?? 0;
        f.jumpY = isSpecialFlight ? fs?.jumpY ?? 0 : interpTrackedY;
        f.jumpVy = THREE.MathUtils.lerp(sA.flightState?.jumpVy ?? 0, sB.flightState?.jumpVy ?? 0, alpha);
        f.flightVy = THREE.MathUtils.lerp(sA.flightState?.flightVy ?? 0, sB.flightState?.flightVy ?? 0, alpha);
        f.fallDiveBlend = THREE.MathUtils.lerp(
          sA.flightState?.fallDiveBlend ?? 0,
          sB.flightState?.fallDiveBlend ?? 0,
          alpha
        );
        f.earthCatchFalling = Boolean(fs?.earthCatchFalling);
        f.currentRideLift = fs?.currentRideLift ?? 0;
        f.landingCompression = THREE.MathUtils.lerp(
          sA.flightState?.landingCompression ?? 0,
          sB.flightState?.landingCompression ?? 0,
          alpha
        );
        const groundFl = fs?.groundFloorY ?? 0;
        wifiPuppetGroundFloors[i] = groundFl;
        f.dodgeActive = Boolean(sRef.dodgeActive);
        f.dodgeDir = sRef.dodgeDir === -1 ? -1 : 1;
        const dElA = sA.dodgeElapsed ?? 0;
        const dElB = sB.dodgeElapsed ?? 0;
        f.dodgeElapsed = dElB < dElA ? dElB : THREE.MathUtils.lerp(dElA, dElB, alpha);
        f.flipActive = Boolean(sRef.flipActive);
        const flElA = sA.flipElapsed ?? 0;
        const flElB = sB.flipElapsed ?? 0;
        f.flipElapsed = flElB < flElA ? flElB : THREE.MathUtils.lerp(flElA, flElB, alpha);
        f.specialPoseTimer = THREE.MathUtils.lerp(
          sA.specialPoseTimer ?? 0,
          sB.specialPoseTimer ?? 0,
          alpha
        );
        f.earthRiseAnimTimer = THREE.MathUtils.lerp(
          sA.earthRiseAnimTimer ?? 0,
          sB.earthRiseAnimTimer ?? 0,
          alpha
        );
        f.superheroLandTimer = THREE.MathUtils.lerp(
          sA.superheroLandTimer ?? 0,
          sB.superheroLandTimer ?? 0,
          alpha
        );
        f.landAnimTimer = THREE.MathUtils.lerp(
          sA.landAnimTimer ?? 0,
          sB.landAnimTimer ?? 0,
          alpha
        );
        f.landAnimVariant = sRef.landAnimVariant ?? 0;
        f.landAnimDur = sRef.landAnimDur ?? 0.54;
        f.landAnimIntensity = sRef.landAnimIntensity ?? 1;
        f.smoothedMag = THREE.MathUtils.lerp(sA.smoothedMag ?? 0, sB.smoothedMag ?? 0, alpha);
        const gpA = sA.gaitPhase ?? 0;
        const gpB = sB.gaitPhase ?? 0;
        f.gaitPhase = gpB < gpA ? gpB : THREE.MathUtils.lerp(gpA, gpB, alpha);
        f.sprintHoldBlend = THREE.MathUtils.lerp(
          sA.sprintHoldBlend ?? 0,
          sB.sprintHoldBlend ?? 0,
          alpha
        );
        f.brakeIntensity = THREE.MathUtils.lerp(
          sA.brakeIntensity ?? 0,
          sB.brakeIntensity ?? 0,
          alpha
        );
        f.brakeSide = sRef.brakeSide ?? 1;
        f.smoothedHeadingVel = THREE.MathUtils.lerp(
          sA.smoothedHeadingVel ?? 0,
          sB.smoothedHeadingVel ?? 0,
          alpha
        );
        f.accelLean = THREE.MathUtils.lerp(sA.accelLean ?? 0, sB.accelLean ?? 0, alpha);
        wifiPuppetTrappedBy[i] = sB.trappedByElement ?? null;
        wifiPuppetTrapBreak[i] = sB.trapBreakProgress ?? 0;
        wifiPuppetBreakPulses[i] = sRef.trapVictimBreakPulse ?? 0;
        if (i !== localPrimIdx && typeof sB.focusedTargetSlot === "number") {
          s.focusedTargetSlot = sB.focusedTargetSlot;
        }
        const isTrappedVictim = Boolean(sRef.trapVictimHeld);
        const isTrapCasterPose = Boolean(sRef.trapCasterActive);
        const trapElNow = sRef.trapElement ?? null;
        const airFactor = f.earthCatchFalling ? 0.5 : f.isAirborne ? Math.min(1, Math.max(0, f.jumpY - groundFl) / 0.28) : 0;
        f.rockRideBlend = isRidingVisual ? f.earthCatchFalling ? 0.14 : 1 : 0;
        let reactionLift = 0;
        let knockdownBlend = 0;
        let dodgeHopLift = 0;
        let attackLift = 0;
        let flightLift = 0;
        let flipPitchDeg = null;
        let trapLiftY = 0;
        let isLandRolling = false;
        let rollGroundBlend = 0;
        if (f.combat.reaction !== "none") {
          Object.assign(f.targetAngles, NEUTRAL_POSE);
          const prog = f.combat.reactionDuration > 0 ? Math.min(1, f.combat.reactionAge / f.combat.reactionDuration) : 1;
          const rPose = applyCombatReactionPose(
            f.combat.reaction,
            prog,
            elapsed,
            f.targetAngles,
            f.combat.reactionStyle,
            f.combat.reactionHitLocalX,
            f.combat.reactionHitRelY,
            f.combat.reactionHitLocalZ,
            f.combat.ko,
            f.combat.reactionKipUp
          );
          knockdownBlend = rPose.knockdownBlend;
          reactionLift = rPose.bounceLift;
        } else if (isTrappedVictim && trapElNow) {
          Object.assign(f.targetAngles, NEUTRAL_POSE);
          const tv = applyTrappedVictimPose(
            trapElNow,
            el,
            elapsed,
            sRef.trapVictimEntryBlend ?? 1,
            sRef.trapVictimBreakPulse ?? 0,
            sRef.trapVictimBreakTapCount ?? 0,
            f.targetAngles
          );
          trapLiftY = tv.liftY;
          f.targetAngles.pelvisPitch += tv.spinTiltPitch;
        } else if (isTrapCasterPose && trapElNow) {
          Object.assign(f.targetAngles, NEUTRAL_POSE);
          applyTrapCastPose(
            trapElNow,
            sRef.trapCasterPoseProgress ?? 0.5,
            elapsed,
            Boolean(sRef.trapCasterOpeningGround),
            f.targetAngles
          );
        } else if (f.dodgeActive) {
          const dp = Math.min(1, f.dodgeElapsed / 0.32);
          Object.assign(f.targetAngles, NEUTRAL_POSE);
          const dodgeRes = applyDodgePose(f.dodgeDir, dp, f.targetAngles);
          if (f.chargingType !== null) {
            const cPulse = Math.sin(elapsed * 11) * 2.2;
            f.targetAngles.rightShoulderPitch = THREE.MathUtils.lerp(
              f.targetAngles.rightShoulderPitch,
              28 + f.chargeLevel * 12 + cPulse,
              0.55
            );
            f.targetAngles.rightShoulderRoll = THREE.MathUtils.lerp(
              f.targetAngles.rightShoulderRoll,
              20 + f.chargeLevel * 8,
              0.55
            );
            f.targetAngles.rightElbow = THREE.MathUtils.lerp(f.targetAngles.rightElbow, 114, 0.6);
            f.targetAngles.fingerCurl = THREE.MathUtils.lerp(
              f.targetAngles.fingerCurl,
              el === "air" || el === "water" ? 22 : 84,
              0.5
            );
          }
          if (f.activeAttack) {
            const progress = f.attackElapsed / getAttackDuration(el, f.activeAttack);
            applyAttackOverlay(el, f.activeAttack, progress, 1, f.targetAngles, f.fallDiveBlend);
          } else if (f.meleeKind) {
            const mProg = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
            applyMeleeComboPose(
              el,
              f.meleeKind,
              f.meleeComboStep,
              mProg,
              true,
              f.targetAngles,
              f.fallDiveBlend,
              f.meleeVariant
            );
          }
          dodgeHopLift = dodgeRes.hopLift;
        } else if (f.flipActive) {
          const fp = Math.min(1, f.flipElapsed / 0.56);
          Object.assign(f.targetAngles, NEUTRAL_POSE);
          const flipRes = applyDoubleJumpFlipPose(fp, f.targetAngles);
          flipPitchDeg = flipRes.flipPitchDeg;
        } else {
          const heightAboveGround = Math.max(0, interpTrackedY - groundFl);
          const loco = computeLocomotionPose(
            {
              element: el,
              magnitude: f.smoothedMag,
              phase: f.gaitPhase,
              time: elapsed,
              turnLean: f.smoothedHeadingVel,
              accelLean: f.accelLean,
              landingCompression: f.landingCompression,
              crouching: false,
              rockRideBlend: f.rockRideBlend,
              specialRideActive: isSpecialFlight,
              airFactor,
              vy: isSpecialFlight ? f.flightVy : f.jumpVy,
              heightAboveGround,
              fallDiveBlend: f.fallDiveBlend,
              brakeIntensity: f.brakeIntensity,
              brakeSide: f.brakeSide,
              sprintHoldBlend: f.sprintHoldBlend
            },
            f.targetAngles
          );
          flightLift = loco.verticalLift;
          if (f.chargingType !== null) {
            applyChargePose(
              el,
              f.chargingType,
              f.chargeLevel,
              elapsed,
              f.targetAngles,
              f.smoothedMag > 0.08 || isRidingVisual || f.isAirborne,
              f.isAirborne && !isRidingVisual,
              f.fallDiveBlend
            );
          }
          if (f.specialPoseTimer > 0 && !f.activeAttack && !f.meleeKind) {
            const spDur = el === "earth" ? 0.78 : 0.52;
            applySpecialPose(el, 1 - f.specialPoseTimer / spDur, f.targetAngles, f.fallDiveBlend);
          } else if (f.earthRiseAnimTimer > 0 && el === "earth" && !f.activeAttack && !f.meleeKind) {
            applyEarthRiseTriggerPose(
              1 - f.earthRiseAnimTimer / EARTH_RISE_ANIM_DUR_PUPPET,
              f.targetAngles,
              f.earthCatchFalling || f.fallDiveBlend > 0.08
            );
          } else if (f.superheroLandTimer > 0 && !f.activeAttack && !f.meleeKind) {
            applySuperheroLandingPose(
              1 - f.superheroLandTimer / SUPERHERO_LAND_DUR_PUPPET,
              f.targetAngles
            );
          } else if (f.landAnimTimer > 0 && !f.activeAttack && !f.meleeKind && f.chargingType === null) {
            const lProg = 1 - f.landAnimTimer / Math.max(0.1, f.landAnimDur);
            const lRes = applyVelocityLandingPose(
              f.landAnimVariant,
              lProg,
              f.landAnimIntensity,
              f.targetAngles
            );
            if (lRes.flipPitchDeg !== null) {
              flipPitchDeg = lRes.flipPitchDeg;
              isLandRolling = true;
            }
            rollGroundBlend = lRes.rollGroundBlend;
            flightLift += lRes.rollLiftOffset;
          }
          if (f.activeAttack) {
            const progress = f.attackElapsed / getAttackDuration(el, f.activeAttack);
            const isRootedStrike = !f.isAirborne && (el === "earth" && (f.activeAttack === "leg1" || f.activeAttack === "leg2") || (el === "fire" || el === "water") && f.activeAttack === "leg2");
            const lowerBodyStanceWeight = Math.max(
              THREE.MathUtils.smoothstep(f.rockRideBlend, 0.15, 0.48),
              f.isAirborne ? 1 : 0,
              (isRootedStrike ? 0 : 1) * THREE.MathUtils.smoothstep(f.smoothedMag, 0.04, 0.24)
            );
            const atkResult = applyAttackOverlay(
              el,
              f.activeAttack,
              progress,
              lowerBodyStanceWeight,
              f.targetAngles,
              f.fallDiveBlend
            );
            attackLift = atkResult.verticalLift * (1 - airFactor * 0.72);
          } else if (f.meleeKind) {
            const mProg = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
            const keepStance = f.rockRideBlend > 0.35;
            const mRes = applyMeleeComboPose(
              el,
              f.meleeKind,
              f.meleeComboStep,
              mProg,
              keepStance,
              f.targetAngles,
              f.fallDiveBlend,
              f.meleeVariant
            );
            attackLift = mRes.verticalLift * (1 - airFactor * 0.72);
          }
        }
        const meleeProgNow = f.meleeKind ? Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration)) : 0;
        const isCrispCombat = f.meleeKind !== null || f.combat.reaction !== "none" || f.dodgeActive || f.flipActive;
        const isAerialFree = !isCrispCombat && (airFactor > 0.18 || isSpecialFlight && (el === "fire" || el === "air") && f.rockRideBlend > 0.45);
        const jointFreq = f.dodgeActive ? 23 : f.flipActive ? 22 : f.combat.reaction !== "none" ? f.combat.reaction === "hitstun" ? 28 : 19 : f.meleeKind ? meleeProgNow < 0.52 ? 25 : 20 : f.activeAttack ? 22 : isAerialFree ? 13.2 : 14.5;
        if (flipPitchDeg !== null) {
          f.targetAngles.pelvisPitch = flipPitchDeg;
          f.jointVelocities.pelvisPitch = 0;
        } else if (Math.abs(f.currentAngles.pelvisPitch) > 180) {
          f.currentAngles.pelvisPitch = ((f.currentAngles.pelvisPitch + 180) % 360 + 360) % 360 - 180;
          f.jointVelocities.pelvisPitch = 0;
        }
        stepHumanJoints(
          f.currentAngles,
          f.jointVelocities,
          f.targetAngles,
          jointFreq,
          Math.max(1e-3, dt),
          isCrispCombat,
          isAerialFree
        );
        if (flipPitchDeg !== null) {
          f.currentAngles.pelvisPitch = flipPitchDeg;
          f.jointVelocities.pelvisPitch = 0;
        }
        const totalVerticalLift = interpTrackedY + trapLiftY + reactionLift + dodgeHopLift + ((f.activeAttack || f.meleeKind) && f.combat.reaction === "none" && !f.dodgeActive && !f.flipActive ? attackLift : flightLift);
        const aerialClampRelease = Math.max(
          airFactor,
          isSpecialFlight && (el === "fire" || el === "air") ? f.rockRideBlend : 0
        );
        const rollRelease = Math.max(isLandRolling ? 1 : 0, rollGroundBlend);
        const skipClampNow = f.flipActive || trapLiftY > 0.12;
        const groundClampWeight = skipClampNow ? 0 : Math.max(0, (1 - aerialClampRelease) * (1 - rollRelease));
        s.totalLift = totalVerticalLift;
        s.renderX = interpX;
        s.renderZ = interpZ;
        s.renderHeading = interpHeading;
        s.renderLift = totalVerticalLift;
        s.targetRootYaw = interpRootYaw;
        s.lastKnockdownBlend = knockdownBlend;
        s.lastSkipClamp = skipClampNow;
        s.lastGroundClampWeight = groundClampWeight;
        s.lastDynVelX = f.velX;
        s.lastDynVelY = f.velY;
        s.lastDynVelZ = f.velZ;
        s.lastDynSpeedMs = Math.hypot(f.velX, f.velZ);
        s.lastDynAirborne = f.isAirborne || isSpecialFlight;
        s.rig.root.position.set(interpX, 0, interpZ);
        s.rig.root.rotation.y = interpRootYaw;
        applyJointAngles(
          s.rig,
          f.currentAngles,
          totalVerticalLift,
          false,
          knockdownBlend,
          skipClampNow,
          groundClampWeight
        );
      }
    }
    function tick() {
      if (disposed) return;
      const rawDt = Math.max(1e-3, Math.min(clock.getDelta(), 0.05));
      const p = propsRef.current;
      const isCombat = p.mode !== "solo";
      const isEndless = p.mode === "endless";
      const isArcade = p.mode === "arcade";
      const isTeamMatch = p.mode === "battle" || p.mode === "multiplayer" || p.mode === "wifi";
      const isWifi = p.mode === "wifi";
      const isMultiplayer = p.mode === "multiplayer";
      const mpLayout = isMultiplayer ? p.battleConfig?.mpLayout ?? "split" : "shared";
      const isSplitScreen = isMultiplayer && mpLayout === "split";
      const desiredQuality = p.graphicsQuality ?? "high";
      if (desiredQuality !== appliedGraphicsQuality) {
        applyGraphicsQuality(desiredQuality);
      }
      const desiredArenaTheme = p.arenaTheme ?? "training";
      const desiredTimeOfDay = p.timeOfDay ?? "day";
      const desiredWeather = p.weather ?? "clear";
      if (desiredArenaTheme !== appliedArenaTheme || desiredTimeOfDay !== appliedTimeOfDay || desiredWeather !== appliedWeather) {
        applyAtmosphereState(desiredArenaTheme, desiredTimeOfDay, desiredWeather);
      }
      const cfg = p.battleConfig;
      const battleSig = isWifi ? `wifi|${cfg?.seed ?? 0}|${cfg?.rounds ?? 1}|${cfg?.freeForAll ? 1 : 0}|${cfg?.friendlyFire ? 1 : 0}|${cfg?.timeLimitSec ?? 0}|${cfg?.localSlot ?? 0}|${(cfg?.slots ?? []).map((s) => `${s.team}:${s.element}`).join(",")}` : isTeamMatch ? `${p.mode}|${cfg?.mpLayout ?? "split"}|${cfg?.rounds ?? 1}|${cfg?.freeForAll ? 1 : 0}|${cfg?.friendlyFire ? 1 : 0}|${cfg?.timeLimitSec ?? 0}|${(cfg?.slots ?? []).map((s) => `${s.team}:${s.control}:${s.element}`).join(",")}` : "";
      if (p.mode !== lastMode || battleSig !== "" && battleSig !== lastBattleSig) {
        lastMode = p.mode;
        lastBattleSig = battleSig;
        triggerReset(p.mode);
      } else if (!isTeamMatch) {
        lastBattleSig = "";
      } else if (isWifi && cfg?.slots) {
        for (let i = 0; i < Math.min(MAX_FIGHTERS, cfg.slots.length); i++) {
          if (slots[i].active) {
            slots[i].control = cfg.slots[i].control;
            if (cfg.slots[i].label) slots[i].label = cfg.slots[i].label;
          }
        }
      }
      const localPrimIdx = getLocalPrimarySlotIdx();
      if (!isTeamMatch) {
        if (p.element !== lastElement) {
          lastElement = p.element;
          slots[0].element = p.element;
          slots[0].rig.setElement(p.element);
          soundEngine.prewarmElement(p.element, 0);
          ringMat.color.setHex(
            p.element === "fire" ? 15749672 : p.element === "air" ? 6871799 : p.element === "water" ? 3718648 : 12745563
          );
          slots[0].sim.activeAttack = null;
          slots[0].sim.chargingType = null;
        }
        if (!isEndless && p.enemyElement !== lastEnemyElement) {
          lastEnemyElement = p.enemyElement;
          slots[1].element = p.enemyElement;
          slots[1].rig.setElement(p.enemyElement);
          soundEngine.prewarmElement(p.enemyElement, 1);
          slots[1].sim.activeAttack = null;
          slots[1].sim.chargingType = null;
        }
      } else {
        const sPrim = slots[localPrimIdx] ?? slots[0];
        ringMat.color.setHex(
          sPrim.element === "fire" ? 15749672 : sPrim.element === "air" ? 6871799 : sPrim.element === "water" ? 3718648 : 12745563
        );
      }
      if (resetRequestedRef.current) {
        resetRequestedRef.current = false;
        triggerReset(p.mode);
      }
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!p.paused && s.despawnTimer > 0) s.despawnTimer = Math.max(0, s.despawnTimer - rawDt);
        const vis = isCombat ? s.active && (!isEndless || !s.sim.combat.ko || s.despawnTimer > 0) : i === 0;
        s.visible = vis;
        s.rig.root.visible = vis;
        s.shadow.visible = vis;
      }
      const isWifiHost = isWifi && networkSession.getRole() === "host";
      const isWifiJoiner = isWifi && networkSession.getRole() === "joiner";
      if (isWifiHost && !p.menuPreview) {
        if (prevHostPausedSent !== p.paused) {
          prevHostPausedSent = p.paused;
          pausedSnapshotBroadcastTimer = 0;
          networkSession.sendHostSnapshot(buildGameSnapshot());
        } else if (p.paused) {
          pausedSnapshotBroadcastTimer += rawDt;
          if (pausedSnapshotBroadcastTimer >= 0.1) {
            pausedSnapshotBroadcastTimer = 0;
            networkSession.sendHostSnapshot(buildGameSnapshot());
          }
        }
      }
      soundEngine.setPaused(p.paused);
      if (p.paused) {
        clearHeldKeyboardInputs();
        if (p.menuPreview) {
          elapsed += rawDt;
          arenaEnv.update(rawDt, elapsed, 0);
          combatVfx.update(rawDt * 0.45);
          const menuTheme = propsRef.current.arenaTheme ?? "training";
          arenaEnv.getWindVector(menuTheme, elapsed, _windVecTmp);
          skyAtmosphere.getSunLightOffset(_sunOffsetTmp);
          keyLight.position.set(_sunOffsetTmp.x, _sunOffsetTmp.y, _sunOffsetTmp.z);
          keyLight.target.position.set(0, 0.9, 0);
          skyAtmosphere.update(
            rawDt,
            elapsed,
            0,
            1.2,
            0,
            _windVecTmp.x,
            _windVecTmp.y,
            hemiLight,
            keyLight,
            rimLight
          );
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            const s = slots[i];
            if (!s.visible) continue;
            const locoMenu = computeLocomotionPose(
              {
                element: s.element,
                magnitude: 0,
                phase: 0,
                time: elapsed + i * 1.15,
                turnLean: 0,
                accelLean: 0,
                landingCompression: 0,
                crouching: false,
                rockRideBlend: 0,
                specialRideActive: false,
                airFactor: 0,
                vy: 0,
                heightAboveGround: 0,
                fallDiveBlend: 0,
                brakeIntensity: 0,
                brakeSide: 0,
                sprintHoldBlend: 0
              },
              s.sim.targetAngles
            );
            stepHumanJoints(
              s.sim.currentAngles,
              s.sim.jointVelocities,
              s.sim.targetAngles,
              10.5,
              rawDt,
              false,
              false
            );
            s.rig.root.position.set(s.sim.pos.x, locoMenu.verticalLift, s.sim.pos.z);
            s.rig.root.rotation.y = s.sim.heading;
            applyJointAngles(s.rig, s.sim.currentAngles, locoMenu.verticalLift, false, 0, false, 1);
            s.rig.updateDynamics(rawDt, 0, 0, 0, 0, 0, false, _windVecTmp.x, _windVecTmp.y, elapsed);
            s.shadow.position.set(s.sim.pos.x, 8e-3, s.sim.pos.z);
            s.shadow.scale.setScalar(1);
            s.shadowMat.opacity = 0.65;
          }
          controls.enabled = false;
          const w2 = container?.clientWidth || window.innerWidth;
          const h2 = container?.clientHeight || window.innerHeight;
          if (Math.abs(camera.aspect - w2 / h2) > 2e-3) {
            camera.aspect = w2 / h2;
            camera.updateProjectionMatrix();
          }
          const orbitAng = elapsed * 0.14;
          const orbitRadius = isCombat ? 11.4 : 8.6;
          _desiredCamPos.set(
            Math.sin(orbitAng) * orbitRadius,
            isCombat ? 3.55 : 2.95,
            Math.cos(orbitAng) * orbitRadius
          );
          _desiredLookAt.set(0, 1.05, 0);
          camera.up.set(0, 1, 0);
          camera.position.lerp(_desiredCamPos, 1 - Math.exp(-3.6 * rawDt));
          _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-4 * rawDt));
          camera.lookAt(_duelLookAt);
          if (Math.abs(camera.fov - 45) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, 45, 4, rawDt);
            camera.updateProjectionMatrix();
          }
          camera.updateMatrixWorld();
          camera.getWorldDirection(_camForward);
          _camRight.crossVectors(_camForward, camera.up).normalize();
          soundEngine.setListenerTransform(
            camera.position.x,
            camera.position.y,
            camera.position.z,
            _camForward.x,
            _camForward.y,
            _camForward.z,
            _camRight.x,
            _camRight.y,
            _camRight.z,
            0,
            0,
            0
          );
          renderSceneSingle(camera, w2, h2);
        } else {
          skyAtmosphere.getSunLightOffset(_sunOffsetTmp);
          const p0 = slots[0];
          keyLight.position.set(
            p0.sim.pos.x + _sunOffsetTmp.x,
            p0.totalLift + _sunOffsetTmp.y,
            p0.sim.pos.z + _sunOffsetTmp.z
          );
          skyAtmosphere.update(
            0,
            elapsed,
            p0.sim.pos.x,
            p0.totalLift,
            p0.sim.pos.z,
            _windVecTmp.x,
            _windVecTmp.y,
            hemiLight,
            keyLight,
            rimLight
          );
          if (isSplitScreen) {
            renderSplitPanes(p, rawDt, lastTrapOut, true);
          } else {
            if (!isCombat) {
              controls.enabled = true;
              controls.update();
            }
            const pw = container?.clientWidth || window.innerWidth;
            const ph = container?.clientHeight || window.innerHeight;
            renderSceneSingle(camera, pw, ph);
          }
        }
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }
      elapsed += rawDt;
      soundEngine.tick(rawDt);
      if (closeCallCooldown > 0) closeCallCooldown = Math.max(0, closeCallCooldown - rawDt);
      let simDt = rawDt;
      if (hitStopTimer > 0) {
        hitStopTimer = Math.max(0, hitStopTimer - rawDt);
        simDt = rawDt * 0.04;
      } else if (koMoment.active) {
        koMoment.elapsed += rawDt;
        const slowT = Math.min(1, koMoment.elapsed / koMoment.duration);
        simDt = rawDt * THREE.MathUtils.lerp(0.15, 0.34, slowT);
      } else if (endlessKoSlowTimer > 0) {
        endlessKoSlowTimer = Math.max(0, endlessKoSlowTimer - rawDt);
        simDt = rawDt * 0.28;
      } else if (closeCallMoment.active) {
        closeCallMoment.elapsed += rawDt;
        const ccT = Math.min(1, closeCallMoment.elapsed / closeCallMoment.duration);
        const timeScale = ccT < 0.45 ? 0.16 : THREE.MathUtils.lerp(0.16, 1, (ccT - 0.45) / 0.55);
        simDt = rawDt * timeScale;
        if (closeCallMoment.elapsed >= closeCallMoment.duration) {
          closeCallMoment.active = false;
        }
      }
      const activeFighterCount = isEndless ? slots.filter((s) => s.active && !s.sim.combat.ko).length : slots.filter((s) => s.active).length;
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!s.active) continue;
        const curTarget = slots[s.focusedTargetSlot];
        if (!curTarget || !curTarget.active || areSlotsAllied(s, curTarget) || curTarget.sim.combat.ko) {
          s.focusedTargetSlot = getFirstAliveOpponentSlot(i);
        }
      }
      if (switchFocusQueuedRef.current > 0) {
        switchFocusQueuedRef.current = 0;
        const p1Slot = findSlotByControl("p1") ?? slots[localPrimIdx];
        p1Slot.switchFocusQueued += 1;
      }
      const gamepads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const p2Active = isMultiplayer && Boolean(findSlotByControl("p2"));
      const humanContinuous = [null, null, null, null];
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        if (!s.active || s.control === "ai" || s.control === "remote") continue;
        const pNum = s.control === "p1" ? 1 : s.control === "p2" ? 2 : s.control === "p3" ? 3 : 4;
        const refEntry = p.playerInputsRef?.current?.[pNum];
        const useLegacySingleP1 = pNum === 1 && !isMultiplayer;
        if (refEntry) {
          if (refEntry.jumpNonce !== s.lastRefJumpNonce) {
            s.lastRefJumpNonce = refEntry.jumpNonce;
            s.jumpQueued += 1;
          }
          if (refEntry.dodgeCmd && refEntry.dodgeCmd.nonce !== s.lastRefDodgeNonce) {
            s.lastRefDodgeNonce = refEntry.dodgeCmd.nonce;
            s.dodgeQueued = refEntry.dodgeCmd.dir;
          }
          if (refEntry.chargeBegin && refEntry.chargeBegin.nonce !== s.lastRefChargeNonce) {
            s.lastRefChargeNonce = refEntry.chargeBegin.nonce;
            s.pendingChargeBegin = refEntry.chargeBegin;
          }
          if (refEntry.attackCmd && refEntry.attackCmd.nonce !== s.lastRefAttackNonce) {
            s.lastRefAttackNonce = refEntry.attackCmd.nonce;
            s.queuedAttack = { type: refEntry.attackCmd.type, charge: refEntry.attackCmd.charge };
          }
          if (refEntry.meleeCmd && refEntry.meleeCmd.nonce !== s.lastRefMeleeNonce) {
            s.lastRefMeleeNonce = refEntry.meleeCmd.nonce;
            s.queuedMelee = refEntry.meleeCmd.kind;
          }
          if (refEntry.specialNonce !== s.lastRefSpecialNonce) {
            s.lastRefSpecialNonce = refEntry.specialNonce;
            s.specialQueued += 1;
          }
          if (refEntry.trapNonce !== s.lastRefTrapNonce) {
            s.lastRefTrapNonce = refEntry.trapNonce;
            s.trapQueued += 1;
          }
          if (refEntry.switchFocusNonce !== s.lastRefSwitchFocusNonce) {
            s.lastRefSwitchFocusNonce = refEntry.switchFocusNonce;
            s.switchFocusQueued += 1;
          }
        }
        if (useLegacySingleP1) {
          if (pendingChargeBeginRef.current) {
            s.pendingChargeBegin = pendingChargeBeginRef.current;
            pendingChargeBeginRef.current = null;
          }
          if (queuedAttackRef.current) {
            s.queuedAttack = queuedAttackRef.current;
            queuedAttackRef.current = null;
          }
          if (queuedMeleeRef.current) {
            s.queuedMelee = queuedMeleeRef.current;
            queuedMeleeRef.current = null;
          }
          if (jumpQueuedRef.current > 0) {
            s.jumpQueued += jumpQueuedRef.current;
            jumpQueuedRef.current = 0;
          }
          if (dodgeQueuedRef.current !== 0) {
            s.dodgeQueued = dodgeQueuedRef.current;
            dodgeQueuedRef.current = 0;
          }
          if (specialQueuedRef.current > 0) {
            s.specialQueued += specialQueuedRef.current;
            specialQueuedRef.current = 0;
          }
          if (trapQueuedRef.current > 0) {
            s.trapQueued += trapQueuedRef.current;
            trapQueuedRef.current = 0;
          }
        }
        const gpOut = pollGamepadToSlot(s, gamepads[pNum - 1], rawDt);
        if (s.switchFocusQueued > 0) {
          s.switchFocusQueued = 0;
          cycleFocusTarget(i, true);
        }
        let kbX = 0;
        let kbY = 0;
        let kbAscend = false;
        let kbDescend = false;
        if (pNum === 1) {
          kbX = (keys["KeyD"] || !p2Active && keys["ArrowRight"] ? 1 : 0) - (keys["KeyA"] || !p2Active && keys["ArrowLeft"] ? 1 : 0);
          kbY = (keys["KeyW"] || !p2Active && keys["ArrowUp"] ? 1 : 0) - (keys["KeyS"] || !p2Active && keys["ArrowDown"] ? 1 : 0);
          kbAscend = Boolean(keys["Space"]);
          kbDescend = Boolean(keys["KeyF"]) || Boolean(keys["ControlLeft"]);
        } else if (pNum === 2 && isMultiplayer) {
          kbX = (keys["ArrowRight"] ? 1 : 0) - (keys["ArrowLeft"] ? 1 : 0);
          kbY = (keys["ArrowUp"] ? 1 : 0) - (keys["ArrowDown"] ? 1 : 0);
          kbAscend = Boolean(keys["Equal"]) || Boolean(keys["NumpadAdd"]);
          kbDescend = Boolean(keys["Minus"]) || Boolean(keys["NumpadSubtract"]);
        }
        const hudStick = useLegacySingleP1 ? p.analogStick : refEntry?.analog ?? { x: 0, y: 0 };
        let inX = hudStick.x + kbX + gpOut.gpX;
        let inY = hudStick.y + kbY + gpOut.gpY;
        const rawLen = Math.hypot(inX, inY);
        if (rawLen > 1) {
          inX /= rawLen;
          inY /= rawLen;
        }
        const inMag = Math.min(1, Math.hypot(inX, inY));
        if (useLegacySingleP1) {
          p.onChargeVisual?.(s.sim.chargingType, s.sim.chargeLevel);
          p.onMeleeVisual?.(s.sim.meleeKind, s.sim.meleeComboStep);
          if (p.onCombinedAnalogChange && (Math.abs(inX - lastReportedX) > 0.02 || Math.abs(inY - lastReportedY) > 0.02)) {
            lastReportedX = inX;
            lastReportedY = inY;
            if (Math.abs(kbX) > 0 || Math.abs(kbY) > 0 || p.analogStick.x === 0 && p.analogStick.y === 0) {
              p.onCombinedAnalogChange({ x: inX, y: inY });
            }
          }
        }
        const activeCam = isSplitScreen ? s.cam : camera;
        activeCam.getWorldDirection(_camForward);
        _camForward.y = 0;
        if (_camForward.lengthSq() < 1e-5) _camForward.set(0, 0, -1);
        _camForward.normalize();
        _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();
        const moveDir = _humanMoveDirs[i];
        moveDir.set(0, 0, 0);
        moveDir.addScaledVector(_camRight, inX);
        moveDir.addScaledVector(_camForward, inY);
        if (moveDir.lengthSq() > 1e-5) moveDir.normalize();
        const effectiveRide = s.gpRideMode !== "none" ? s.gpRideMode : useLegacySingleP1 ? p.rideMode : pNum === 2 && p2KbRideMode !== "none" ? p2KbRideMode : refEntry?.rideMode ?? "none";
        const ascendNow = kbAscend || gpOut.ascend || (useLegacySingleP1 ? p.ascendHeld : Boolean(refEntry?.ascendHeld));
        const descendNow = kbDescend || gpOut.descend || (useLegacySingleP1 ? p.descendHeld : Boolean(refEntry?.descendHeld));
        humanContinuous[i] = {
          moveDir,
          moveMag: inMag,
          rideMode: effectiveRide,
          ascend: ascendNow,
          descend: descendNow,
          activeCam
        };
      }
      const activeDifficulty = isEndless ? endlessWaveDifficulty : isTeamMatch ? cfg?.difficulty ?? p.difficulty ?? 1 : isArcade ? p.difficulty ?? 1 : 1;
      let activeTrapOut = lastTrapOut;
      if (isWifiJoiner) {
        const s = slots[localPrimIdx];
        const hc = humanContinuous[localPrimIdx];
        if (s && s.active && hc) {
          let joinerChargingType = s.sim.chargingType;
          if (s.pendingChargeBegin) {
            const evt = s.pendingChargeBegin;
            s.pendingChargeBegin = null;
            joinerChargingType = evt.type;
          }
          let atkNow = null;
          if (s.queuedAttack) {
            atkNow = {
              type: s.queuedAttack.type,
              charge: Math.max(s.queuedAttack.charge ?? 0, s.sim.chargeLevel)
            };
            s.queuedAttack = null;
            joinerChargingType = null;
          }
          const meleeNow = s.queuedMelee;
          if (meleeNow) s.queuedMelee = null;
          const jumpNow = s.jumpQueued > 0;
          if (jumpNow) s.jumpQueued = 0;
          const dodgeNow = s.dodgeQueued;
          if (dodgeNow !== 0) s.dodgeQueued = 0;
          const specialNow = s.specialQueued > 0;
          if (specialNow) s.specialQueued = 0;
          const trapNow = s.trapQueued > 0;
          if (trapNow) s.trapQueued = 0;
          const ctrlObj = {
            analog: { x: hc.moveDir.x * hc.moveMag, y: hc.moveDir.z * hc.moveMag },
            jump: jumpNow,
            dodgeDir: dodgeNow,
            ascend: hc.ascend,
            descend: hc.descend,
            triggerAttack: atkNow,
            triggerMelee: meleeNow,
            triggerSpecial: specialNow,
            triggerTrap: trapNow,
            chargeType: joinerChargingType,
            charging: joinerChargingType !== null,
            riding: hc.rideMode,
            specialFlight: hc.rideMode === "special",
            targetSlot: s.focusedTargetSlot
          };
          networkSession.sendInputFrame(localPrimIdx, ctrlObj);
        }
      } else {
        let substepsToRun = 1;
        let fixedStepDt = simDt;
        if (isWifi) {
          const inSlowMo = hitStopTimer > 0 || koMoment.active || endlessKoSlowTimer > 0 || closeCallMoment.active;
          if (!inSlowMo && simDt >= 0.0136 && simDt <= 0.0196 && Math.abs(simAccumulator + simDt - FIXED_SIM_DT) <= 3e-3) {
            simAccumulator = FIXED_SIM_DT;
          } else {
            simAccumulator = Math.min(simAccumulator + simDt, FIXED_SIM_DT * 2);
          }
          substepsToRun = Math.floor(simAccumulator / FIXED_SIM_DT);
          simAccumulator -= substepsToRun * FIXED_SIM_DT;
          fixedStepDt = FIXED_SIM_DT;
        } else {
          simAccumulator = 0;
        }
        for (let subIdx = 0; subIdx < substepsToRun; subIdx++) {
          const stepDt = fixedStepDt;
          if (isWifi) {
            for (let i = 0; i < MAX_FIGHTERS; i++) {
              const s = slots[i];
              if (!s.active) continue;
              s.renderPrevX = s.sim.pos.x;
              s.renderPrevZ = s.sim.pos.z;
              s.renderPrevHeading = s.sim.heading;
              s.renderPrevLift = s.totalLift;
              s.renderPrevRootYaw = s.targetRootYaw;
              for (let ak = 0; ak < ANGLE_KEYS.length; ak++) {
                const key = ANGLE_KEYS[ak];
                s.renderPrevAngles[key] = s.sim.currentAngles[key];
              }
              s.hasRenderSnapshot = true;
            }
          }
          if (roundTimeRemaining > 0 && isTeamMatch && !roundWinner && !koMoment.active && !matchWinner) {
            roundTimeRemaining = Math.max(0, roundTimeRemaining - stepDt);
          }
          _solidWallsScratch.length = 0;
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            if (slots[i].visible) slots[i].earth.collectWalls(_solidWallsScratch);
          }
          const stepControllers = [null, null, null, null];
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            const s = slots[i];
            if (!s.active) continue;
            if (s.control === "ai") {
              if (!isCombat || s.sim.combat.ko) {
                stepControllers[i] = {
                  ctrl: _zeroCtrlTemplate,
                  moveDir: _stepZeroDir,
                  moveMag: 0,
                  rideMode: "none",
                  activeCam: camera
                };
                continue;
              }
              _incomingThreatOffenses.length = 0;
              for (let j = 0; j < MAX_FIGHTERS; j++) {
                const opp = slots[j];
                if (!opp.active || areSlotsAllied(s, opp)) continue;
                getSlotBendingSystem(j, opp.element).collectOffenses(_incomingThreatOffenses);
              }
              let closestThreat = 99;
              for (let ti = 0; ti < _incomingThreatOffenses.length; ti++) {
                const o = _incomingThreatOffenses[ti];
                const d2 = Math.hypot(o.pos.x - s.sim.pos.x, o.pos.z - s.sim.pos.z);
                if (d2 < closestThreat) closestThreat = d2;
              }
              const tgt = slots[s.focusedTargetSlot] ?? slots[localPrimIdx] ?? slots[0];
              const sAlt = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              const tAlt = Math.max(tgt.sim.jumpY, tgt.sim.flightAlt, tgt.sim.currentRideLift);
              const sMeleeProg = s.sim.meleeKind ? s.sim.meleeElapsed / Math.max(0.05, s.sim.meleeDuration) : 0;
              const sEnemyActionTimer = s.sim.activeAttack ? 1 : s.sim.meleeKind ? sMeleeProg < 0.45 ? 1 : 0.25 : 0;
              const out = s.ai.update(
                stepDt,
                s.sim.pos,
                tgt.sim.pos,
                s.element,
                s.sim.combat,
                tgt.sim.combat,
                tgt.sim.activeAttack || tgt.sim.meleeKind ? 1 : 0,
                sEnemyActionTimer,
                closestThreat,
                sAlt,
                tAlt,
                activeDifficulty * (i > 1 ? 0.96 : 1)
              );
              const aiCtrl = aiOutputToControllerInput(out, s.focusedTargetSlot);
              const md = _slotCtrlMoveDirs[i].set(aiCtrl.analog.x, 0, aiCtrl.analog.y);
              const mm = Math.min(1, md.length());
              if (mm > 1e-4) md.normalize();
              if (aiCtrl.triggerTrap && !s.sim.combat.ko && s.sim.combat.reaction === "none" && !trapSys.isActive() && trapSys.getSlotCooldown(i) <= 0.05) {
                s.sim.heading = Math.atan2(tgt.sim.pos.x - s.sim.pos.x, tgt.sim.pos.z - s.sim.pos.z);
                const eTrapRes = trapSys.trigger(
                  "enemy",
                  buildTrapParticipant(s),
                  buildTrapParticipant(tgt),
                  slots[0].water,
                  combatVfx,
                  true,
                  i,
                  tgt.index,
                  tgt.control === "ai"
                );
                if (eTrapRes.triggered) {
                  s.sim.combat.energy = Math.max(0, s.sim.combat.energy - eTrapRes.energySpent);
                  s.sim.activeAttack = null;
                  s.sim.meleeKind = null;
                  s.sim.chargingType = null;
                  if (isWifiHost) {
                    prevHostTrapTapCount = 0;
                    prevHostTrapStage = trapSys.getStage();
                    networkSession.sendHostCombatEvent("trap_start", {
                      casterSlot: i,
                      victimSlot: tgt.index,
                      element: s.element
                    });
                  }
                }
              }
              stepControllers[i] = {
                ctrl: aiCtrl,
                moveDir: md,
                moveMag: mm,
                rideMode: aiCtrl.riding,
                activeCam: camera
              };
            } else if (s.control === "remote") {
              const remCtrl = networkSession.consumeRemoteInput(i);
              const trappedNow = trapSys.isSlotVictimTrapped(i);
              const sAltNow = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              if (remCtrl) {
                if (typeof remCtrl.targetSlot === "number" && remCtrl.targetSlot >= 0 && remCtrl.targetSlot < MAX_FIGHTERS && remCtrl.targetSlot !== i && slots[remCtrl.targetSlot]?.active) {
                  s.focusedTargetSlot = remCtrl.targetSlot;
                }
                s.remoteRideMode = remCtrl.specialFlight ? "special" : remCtrl.riding === "normal" ? "normal" : remCtrl.riding === "special" ? "special" : "none";
                if (trappedNow && (remCtrl.triggerMelee || remCtrl.charging)) {
                  trapSys.tapSlotBreakFree(i, combatVfx, s.sim.pos, sAltNow);
                }
                if (remCtrl.triggerTrap && !s.sim.combat.ko && s.sim.combat.reaction === "none" && !trapSys.isSlotLocked(i)) {
                  const tgt = slots[s.focusedTargetSlot] ?? slots[i === 0 ? 1 : 0];
                  if (isCombat) {
                    s.sim.heading = Math.atan2(tgt.sim.pos.x - s.sim.pos.x, tgt.sim.pos.z - s.sim.pos.z);
                  }
                  const tRes = trapSys.trigger(
                    s.team === "A" ? "player" : "enemy",
                    buildTrapParticipant(s),
                    buildTrapParticipant(tgt),
                    slots[0].water,
                    combatVfx,
                    isCombat,
                    i,
                    tgt.index,
                    tgt.control === "ai"
                  );
                  if (tRes.triggered) {
                    s.sim.combat.energy = Math.max(0, s.sim.combat.energy - tRes.energySpent);
                    s.sim.activeAttack = null;
                    s.sim.meleeKind = null;
                    s.sim.chargingType = null;
                    if (isWifiHost) {
                      prevHostTrapTapCount = 0;
                      prevHostTrapStage = trapSys.getStage();
                      networkSession.sendHostCombatEvent("trap_start", {
                        casterSlot: i,
                        victimSlot: tgt.index,
                        element: s.element
                      });
                    }
                  }
                }
                const md = _slotCtrlMoveDirs[i].set(remCtrl.analog.x, 0, remCtrl.analog.y);
                const mm = Math.min(1, md.length());
                if (mm > 1e-4) md.normalize();
                stepControllers[i] = {
                  ctrl: remCtrl,
                  moveDir: md,
                  moveMag: mm,
                  rideMode: s.remoteRideMode,
                  activeCam: camera
                };
              } else {
                stepControllers[i] = {
                  ctrl: {
                    analog: { x: 0, y: 0 },
                    jump: false,
                    dodgeDir: 0,
                    ascend: false,
                    descend: false,
                    triggerAttack: null,
                    triggerMelee: null,
                    triggerSpecial: false,
                    triggerTrap: false,
                    chargeType: s.sim.chargingType,
                    charging: s.sim.chargingType !== null,
                    riding: s.remoteRideMode,
                    specialFlight: s.remoteRideMode === "special",
                    targetSlot: s.focusedTargetSlot
                  },
                  moveDir: _stepZeroDir,
                  moveMag: 0,
                  rideMode: s.remoteRideMode,
                  activeCam: camera
                };
              }
            } else {
              const hc = humanContinuous[i];
              const trappedNow = trapSys.isSlotVictimTrapped(i);
              const sAltNow = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              if (s.pendingChargeBegin) {
                const evt = s.pendingChargeBegin;
                s.pendingChargeBegin = null;
                if (evt.type === null) {
                  s.sim.chargingType = null;
                  s.sim.chargeElapsed = 0;
                  s.sim.chargeLevel = 0;
                } else if (trappedNow) {
                  trapSys.tapSlotBreakFree(i, combatVfx, s.sim.pos, sAltNow);
                } else if (!s.sim.combat.ko && s.sim.combat.reaction === "none" && !trapSys.isSlotLocked(i)) {
                  s.sim.chargingType = evt.type;
                  s.sim.chargeElapsed = 0;
                  s.sim.chargeLevel = 0;
                }
              }
              let atkNow = null;
              if (s.queuedAttack) {
                if (trappedNow) {
                  s.queuedAttack = null;
                  s.sim.pendingDodgeAttack = null;
                } else {
                  atkNow = {
                    type: s.queuedAttack.type,
                    charge: Math.max(s.queuedAttack.charge ?? 0, s.sim.chargeLevel)
                  };
                  s.queuedAttack = null;
                }
                s.sim.chargingType = null;
                s.sim.chargeElapsed = 0;
                s.sim.chargeLevel = 0;
              }
              let meleeNow = s.queuedMelee;
              if (meleeNow) {
                s.queuedMelee = null;
                if (trappedNow) {
                  trapSys.tapSlotBreakFree(i, combatVfx, s.sim.pos, sAltNow);
                  meleeNow = null;
                }
              }
              const jumpNow = s.jumpQueued > 0;
              if (jumpNow) s.jumpQueued = 0;
              const dodgeNow = s.dodgeQueued;
              if (dodgeNow !== 0) s.dodgeQueued = 0;
              const specialNow = s.specialQueued > 0;
              if (specialNow) s.specialQueued = 0;
              const trapNow = s.trapQueued > 0;
              if (trapNow) s.trapQueued = 0;
              if (trapNow && !s.sim.combat.ko && s.sim.combat.reaction === "none" && !trapSys.isSlotLocked(i)) {
                const tgt = slots[s.focusedTargetSlot] ?? slots[i === 0 ? 1 : 0];
                if (isCombat) {
                  s.sim.heading = Math.atan2(tgt.sim.pos.x - s.sim.pos.x, tgt.sim.pos.z - s.sim.pos.z);
                }
                const tRes = trapSys.trigger(
                  s.team === "A" ? "player" : "enemy",
                  buildTrapParticipant(s),
                  buildTrapParticipant(tgt),
                  slots[0].water,
                  combatVfx,
                  isCombat,
                  i,
                  tgt.index,
                  tgt.control === "ai"
                );
                if (tRes.triggered) {
                  s.sim.combat.energy = Math.max(0, s.sim.combat.energy - tRes.energySpent);
                  s.sim.activeAttack = null;
                  s.sim.meleeKind = null;
                  s.sim.chargingType = null;
                  if (isWifiHost) {
                    prevHostTrapTapCount = 0;
                    prevHostTrapStage = trapSys.getStage();
                    networkSession.sendHostCombatEvent("trap_start", {
                      casterSlot: i,
                      victimSlot: tgt.index,
                      element: s.element
                    });
                  }
                } else if (tRes.reason) {
                  clashBannerText = tRes.reason;
                  clashBannerTimer = 0.85;
                }
              }
              const ctrlObj = {
                analog: { x: hc.moveDir.x * hc.moveMag, y: hc.moveDir.z * hc.moveMag },
                jump: jumpNow,
                dodgeDir: dodgeNow,
                ascend: hc.ascend,
                descend: hc.descend,
                triggerAttack: atkNow,
                triggerMelee: meleeNow,
                triggerSpecial: specialNow,
                triggerTrap: trapNow,
                chargeType: s.sim.chargingType,
                charging: s.sim.chargingType !== null,
                riding: hc.rideMode,
                specialFlight: hc.rideMode === "special",
                targetSlot: s.focusedTargetSlot
              };
              if (isWifi && i === localPrimIdx) {
                networkSession.sendInputFrame(localPrimIdx, ctrlObj);
              }
              stepControllers[i] = {
                ctrl: ctrlObj,
                moveDir: hc.moveDir,
                moveMag: hc.moveMag,
                rideMode: hc.rideMode,
                activeCam: hc.activeCam
              };
            }
          }
          const cIdx = trapSys.casterSlot >= 0 ? trapSys.casterSlot : 0;
          const vIdx = trapSys.victimSlot >= 0 ? trapSys.victimSlot : 1;
          const playerSlotForTrap = trapSys.casterSide === "enemy" ? vIdx : cIdx;
          const enemySlotForTrap = trapSys.casterSide === "enemy" ? cIdx : vIdx;
          _trapCasterWallsScratch.length = 0;
          _trapVictimWallsScratch.length = 0;
          const pTrapSlot = slots[playerSlotForTrap] ?? slots[0];
          const eTrapSlot = slots[enemySlotForTrap] ?? slots[1];
          pTrapSlot.earth.collectWalls(_trapCasterWallsScratch);
          pTrapSlot.fire.collectWalls(_trapCasterWallsScratch);
          pTrapSlot.water.collectWalls(_trapCasterWallsScratch);
          pTrapSlot.air.collectWalls(_trapCasterWallsScratch);
          if (isCombat) {
            eTrapSlot.earth.collectWalls(_trapVictimWallsScratch);
            eTrapSlot.fire.collectWalls(_trapVictimWallsScratch);
            eTrapSlot.water.collectWalls(_trapVictimWallsScratch);
            eTrapSlot.air.collectWalls(_trapVictimWallsScratch);
          }
          activeTrapOut = trapSys.update(
            stepDt,
            buildTrapParticipant(pTrapSlot),
            buildTrapParticipant(eTrapSlot),
            slots[0].water,
            _trapCasterWallsScratch,
            _trapVictimWallsScratch,
            combatVfx,
            isCombat
          );
          lastTrapOut = activeTrapOut;
          const vTrapSlot = slots[activeTrapOut.victimSlot] ?? eTrapSlot;
          const vTrapAlt = Math.max(
            vTrapSlot.sim.jumpY,
            vTrapSlot.sim.flightAlt,
            vTrapSlot.sim.currentRideLift
          );
          if (isWifiHost) {
            if (activeTrapOut.stage === "trapped" && activeTrapOut.victimBreakTapCount > prevHostTrapTapCount) {
              prevHostTrapTapCount = activeTrapOut.victimBreakTapCount;
              networkSession.sendHostCombatEvent("trap_tap", {
                casterSlot: activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0,
                victimSlot: activeTrapOut.victimSlot,
                element: activeTrapOut.trapElement ?? (slots[activeTrapOut.casterSlot]?.element ?? "earth"),
                pos: { x: vTrapSlot.sim.pos.x, y: vTrapAlt, z: vTrapSlot.sim.pos.z }
              });
            }
            if (activeTrapOut.trapElement === "fire" && activeTrapOut.stage === "projectile" && prevFireTrapStage !== "projectile") {
              networkSession.sendHostCombatEvent("trap_bolt", {
                casterSlot: activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0,
                victimSlot: activeTrapOut.victimSlot,
                element: "fire"
              });
            }
            if (activeTrapOut.justTriggeredImpact) {
              networkSession.sendHostCombatEvent("trap_impact", {
                casterSlot: activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0,
                victimSlot: activeTrapOut.victimSlot,
                element: activeTrapOut.trapElement ?? (slots[activeTrapOut.casterSlot]?.element ?? "earth"),
                bannerText: activeTrapOut.bannerText,
                pos: { x: vTrapSlot.sim.pos.x, y: vTrapAlt, z: vTrapSlot.sim.pos.z }
              });
            }
            if (activeTrapOut.justBrokenFree || activeTrapOut.justExpired) {
              networkSession.sendHostCombatEvent("trap_break", {
                casterSlot: activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0,
                victimSlot: activeTrapOut.victimSlot,
                element: activeTrapOut.trapElement ?? (slots[activeTrapOut.casterSlot]?.element ?? "earth"),
                brokenFree: activeTrapOut.justBrokenFree,
                wasTrapped: true,
                bannerText: activeTrapOut.bannerText,
                pos: { x: vTrapSlot.sim.pos.x, y: vTrapAlt, z: vTrapSlot.sim.pos.z }
              });
            } else if (prevHostTrapStage === "projectile" && activeTrapOut.stage === "idle") {
              networkSession.sendHostCombatEvent("trap_break", {
                casterSlot: activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0,
                victimSlot: activeTrapOut.victimSlot,
                element: activeTrapOut.trapElement ?? (slots[activeTrapOut.casterSlot]?.element ?? "earth"),
                brokenFree: false,
                wasTrapped: false,
                bannerText: activeTrapOut.bannerText,
                pos: { x: vTrapSlot.sim.pos.x, y: vTrapAlt, z: vTrapSlot.sim.pos.z }
              });
            }
            prevHostTrapStage = activeTrapOut.stage;
          }
          const trapCasterSlot = activeTrapOut.casterSlot >= 0 ? activeTrapOut.casterSlot : 0;
          const trapCasterEl = slots[trapCasterSlot]?.element ?? activeTrapOut.trapElement ?? "earth";
          trapSys.getTrapWorldSpatial(
            _spatialMovTmp,
            pTrapSlot.sim.pos,
            Math.max(pTrapSlot.sim.jumpY, pTrapSlot.sim.flightAlt, pTrapSlot.sim.currentRideLift),
            eTrapSlot.sim.pos,
            Math.max(eTrapSlot.sim.jumpY, eTrapSlot.sim.flightAlt, eTrapSlot.sim.currentRideLift)
          );
          if (activeTrapOut.trapElement === "earth") {
            if (activeTrapOut.justTriggeredImpact) {
              soundEngine.playEarthGroundRise(`trap-${trapCasterSlot}`, 1.08, 1, _spatialMovTmp);
              emitKinesisSfx("earth_trap", trapCasterSlot, trapCasterEl, 1.08);
            }
            if (activeTrapOut.justBrokenFree || activeTrapOut.justExpired) {
              soundEngine.triggerEarthBoulderSmash(1.12, 1, _spatialMovTmp);
              emitKinesisSfx("earth_trap_break", trapCasterSlot, trapCasterEl, 1.12);
            }
          } else if (activeTrapOut.trapElement === "fire") {
            if (activeTrapOut.stage === "charging_bolt" && prevFireTrapStage !== "charging_bolt") {
              soundEngine.playFireTrapCharge("fire-trap-global", 1, _spatialMovTmp);
              emitKinesisSfx("fire_trap_charge", trapCasterSlot, trapCasterEl, 0.9);
            }
            if (activeTrapOut.stage === "projectile" && prevFireTrapStage !== "projectile") {
              soundEngine.triggerFireTrapBolt("fire-trap-global", 1, _spatialMovTmp);
              emitKinesisSfx("fire_trap", trapCasterSlot, trapCasterEl, 1);
            }
            if (activeTrapOut.justTriggeredImpact) {
              soundEngine.playFireTrapShock("fire-trap-global", 1, _spatialMovTmp);
              emitKinesisSfx("fire_trap_shock", trapCasterSlot, trapCasterEl, 1);
            }
            if (activeTrapOut.stage !== "idle") {
              soundEngine.updateFireTrapSpatial("fire-trap-global", _spatialMovTmp);
            }
            if (activeTrapOut.justBrokenFree || activeTrapOut.justExpired) {
              soundEngine.cutFireTrapVoice("fire-trap-global", true, _spatialMovTmp);
            }
          } else if (prevTrapElement === "fire" && activeTrapOut.stage === "idle") {
            soundEngine.cutFireTrapVoice(
              "fire-trap-global",
              prevFireTrapStage === "projectile" || prevFireTrapStage === "trapped" || prevFireTrapStage === "post_hit_open",
              _spatialMovTmp
            );
          }
          prevFireTrapStage = activeTrapOut.stage;
          prevTrapElement = activeTrapOut.trapElement;
          if (activeTrapOut.victimSlot >= 0 && activeTrapOut.victimSlot < MAX_FIGHTERS) {
            const vFighter = slots[activeTrapOut.victimSlot].sim;
            if (activeTrapOut.victimHpDrain > 0 && !vFighter.combat.ko) {
              vFighter.combat.hp = Math.max(0, vFighter.combat.hp - activeTrapOut.victimHpDrain);
              vFighter.combat.ko = vFighter.combat.hp <= 0;
            }
            if (activeTrapOut.victimEnergyDrain > 0) {
              vFighter.combat.energy = Math.max(0, vFighter.combat.energy - activeTrapOut.victimEnergyDrain);
            }
            if (activeTrapOut.justBrokenFree || activeTrapOut.justExpired) {
              const vFloorY = getCombinedRaisedFloorAt(vFighter.pos.x, vFighter.pos.z, vFighter.jumpY);
              const releaseH = activeTrapOut.trapElement === "water" ? 1.12 : activeTrapOut.trapElement === "air" ? 0.24 : 0.12;
              vFighter.jumpY = Math.max(vFighter.jumpY, vFloorY + releaseH);
              vFighter.flightAlt = 0;
              vFighter.flightVy = 0;
              vFighter.wasSpecialFlight = false;
              vFighter.wasNormalRide = false;
              vFighter.currentRideLift = 0;
              vFighter.airVelX = 0;
              vFighter.airVelZ = 0;
              vFighter.jumpLaunchSpeed = 0;
              vFighter.brakeVelX = 0;
              vFighter.brakeVelZ = 0;
              vFighter.landSlideVelX = 0;
              vFighter.landSlideVelZ = 0;
              vFighter.smoothedMag = 0;
              vFighter.sprintHoldTime = 0;
              vFighter.sprintHoldBlend = 0;
              vFighter.activeAttack = null;
              vFighter.meleeKind = null;
              vFighter.chargingType = null;
              vFighter.flipActive = false;
              vFighter.dodgeActive = false;
              const relDirX = activeTrapOut.victimReleaseKnockDirX;
              const relDirZ = activeTrapOut.victimReleaseKnockDirZ;
              const sinH = Math.sin(vFighter.heading);
              const cosH = Math.cos(vFighter.heading);
              const incX = -relDirX;
              const incZ = -relDirZ;
              vFighter.combat.reactionKipUp = !vFighter.combat.ko && vFighter.combat.hp < vFighter.combat.maxHp * 0.5;
              vFighter.combat.reaction = "launched";
              vFighter.combat.reactionStyle = "gut_kick";
              vFighter.combat.wasLaunched = true;
              vFighter.combat.wasInFlight = false;
              vFighter.combat.reactionAge = 0;
              vFighter.combat.reactionDuration = activeTrapOut.justBrokenFree ? 0.56 : 0.68;
              vFighter.combat.invulnAge = Math.max(
                vFighter.combat.invulnAge,
                activeTrapOut.justBrokenFree ? 0.72 : 0.55
              );
              vFighter.combat.reactionHitLocalX = incX * cosH - incZ * sinH;
              vFighter.combat.reactionHitLocalZ = incX * sinH + incZ * cosH;
              vFighter.combat.reactionHitRelY = 1.05;
              const knockH = activeTrapOut.justBrokenFree ? 6.4 : 7.4;
              const knockY = activeTrapOut.justBrokenFree ? 3.5 : 4.2;
              vFighter.combat.vel.set(relDirX * knockH, knockY, relDirZ * knockH);
              vFighter.jumpVy = knockY;
              vFighter.isAirborne = true;
            }
          }
          if (activeTrapOut.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, activeTrapOut.hitStop);
          if (activeTrapOut.cameraShake > 0) cameraShake = Math.max(cameraShake, activeTrapOut.cameraShake);
          if (activeTrapOut.bannerText) {
            clashBannerText = activeTrapOut.bannerText;
            clashBannerTimer = 1.1;
          }
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            const s = slots[i];
            if (!s.visible) {
              soundEngine.updateIceRideAudio(`slot-${i}`, false, 0, 0, false, false, 0);
              soundEngine.updateEarthRideAudio(`earth-ride-${i}`, false, false, 0, 0, 0, 0);
              soundEngine.updateAirRideAudio(`air-ride-${i}`, false, false, 0, 0, 0);
              soundEngine.updateFireRideAudio(`fire-ride-${i}`, false, false, 0, 0, 0, 0);
              continue;
            }
            const tgtSlot = slots[s.focusedTargetSlot] ?? slots[i === 0 ? 1 : 0];
            const tgtAlt = Math.max(tgtSlot.sim.jumpY, tgtSlot.sim.flightAlt, tgtSlot.sim.currentRideLift);
            const aim = isCombat ? _slotAimTargets[i].set(tgtSlot.sim.pos.x, tgtAlt + 1, tgtSlot.sim.pos.z) : null;
            const sc = stepControllers[i];
            s.isChargingThisFrame = sc.ctrl.charging || sc.ctrl.chargeType !== null;
            s.totalLift = updateFighterStep(
              i,
              sc.moveDir,
              sc.moveMag,
              sc.ctrl.dodgeDir,
              sc.rideMode,
              sc.ctrl.jump,
              sc.ctrl.ascend,
              sc.ctrl.descend,
              sc.ctrl.triggerAttack,
              sc.ctrl.triggerMelee,
              sc.ctrl.triggerSpecial,
              sc.ctrl.chargeType,
              isCombat,
              tgtSlot.index,
              aim,
              activeTrapOut,
              sc.activeCam,
              stepDt
            );
          }
          if (isCombat) {
            for (let i = 0; i < MAX_FIGHTERS; i++) {
              const a = slots[i];
              if (!a.visible) continue;
              const aAlt = Math.max(a.sim.jumpY, a.sim.flightAlt, a.sim.currentRideLift);
              for (let j = i + 1; j < MAX_FIGHTERS; j++) {
                const b = slots[j];
                if (!b.visible) continue;
                const bAlt = Math.max(b.sim.jumpY, b.sim.flightAlt, b.sim.currentRideLift);
                if (!a.sim.combat.ko && !b.sim.combat.ko && a.sim.combat.reaction !== "knockdown" && b.sim.combat.reaction !== "knockdown") {
                  const sdx = b.sim.pos.x - a.sim.pos.x;
                  const sdz = b.sim.pos.z - a.sim.pos.z;
                  const dSq = sdx * sdx + sdz * sdz;
                  const minSep = areSlotsAllied(a, b) ? 1.02 : 0.76;
                  if (Math.abs(aAlt - bAlt) < 1.35 && dSq < minSep * minSep && dSq > 1e-6) {
                    const dLen = Math.sqrt(dSq);
                    const push = (minSep - dLen) * 0.5;
                    a.sim.pos.x -= sdx / dLen * push;
                    a.sim.pos.z -= sdz / dLen * push;
                    b.sim.pos.x += sdx / dLen * push;
                    b.sim.pos.z += sdz / dLen * push;
                  }
                }
                if (!canSlotDamage(a, b)) continue;
                if (a.sim.meleeKind && b.sim.meleeKind && !a.sim.meleeHitDone && !b.sim.meleeHitDone && !a.sim.combat.ko && !b.sim.combat.ko) {
                  const aMeta = getMeleeStrikeMeta(a.element, a.sim.meleeKind, a.sim.meleeComboStep, a.sim.meleeVariant);
                  const bMeta = getMeleeStrikeMeta(b.element, b.sim.meleeKind, b.sim.meleeComboStep, b.sim.meleeVariant);
                  const aProg = a.sim.meleeElapsed / Math.max(0.05, a.sim.meleeDuration);
                  const bProg = b.sim.meleeElapsed / Math.max(0.05, b.sim.meleeDuration);
                  if (aProg >= aMeta.hitStart - 0.05 && aProg <= aMeta.hitEnd + 0.04 && bProg >= bMeta.hitStart - 0.05 && bProg <= bMeta.hitEnd + 0.04) {
                    const mdx = b.sim.pos.x - a.sim.pos.x;
                    const mdz = b.sim.pos.z - a.sim.pos.z;
                    const mDist = Math.hypot(mdx, mdz);
                    if (mDist <= 1.65 && Math.abs(aAlt - bAlt) <= 1.25) {
                      a.sim.meleeHitDone = true;
                      b.sim.meleeHitDone = true;
                      const nx = mDist > 0.05 ? mdx / mDist : Math.sin(a.sim.heading);
                      const nz = mDist > 0.05 ? mdz / mDist : Math.cos(a.sim.heading);
                      a.sim.combat.vel.x = -nx * 3.1;
                      a.sim.combat.vel.z = -nz * 3.1;
                      b.sim.combat.vel.x = nx * 3.1;
                      b.sim.combat.vel.z = nz * 3.1;
                      const cx = (a.sim.pos.x + b.sim.pos.x) * 0.5;
                      const cy = Math.max(0.6, (aAlt + bAlt) * 0.5 + 1.05);
                      const cz = (a.sim.pos.z + b.sim.pos.z) * 0.5;
                      combatVfx.spawnShockRing(cx, cy, cz, 16774064, 2.8);
                      combatVfx.spawnBlastFlash(cx, cy, cz, 16774064, 1.65, 0.24);
                      combatVfx.spawnSparks(cx, cy, cz, 16765286, 18, 6.2);
                      hitStopTimer = Math.max(hitStopTimer, 0.085);
                      cameraShake = Math.max(cameraShake, 0.24);
                      clashBannerText = "STRIKE CLASH!";
                      clashBannerTimer = 0.95;
                      _spatialScratch.x = cx;
                      _spatialScratch.y = cy;
                      _spatialScratch.z = cz;
                      _spatialScratch.vx = 0;
                      _spatialScratch.vy = 0;
                      _spatialScratch.vz = 0;
                      _spatialScratch.gainScale = a.index === localPrimIdx || b.index === localPrimIdx ? 1 : 0.88;
                      _spatialScratch.dopplerScale = 1;
                      soundEngine.playMeleeImpact("punch", 2, false, true, 1, _spatialScratch);
                      emitKinesisSfx("melee_clash", a.index, a.element, 1.2);
                      if (isWifiHost) {
                        networkSession.sendHostCombatEvent("melee_clash", {
                          slotA: a.index,
                          slotB: b.index,
                          element: a.element,
                          pos: { x: cx, y: cy, z: cz }
                        });
                      }
                    }
                  }
                }
                const combatRes = resolveElementalCombat(
                  a.sim.pos,
                  aAlt,
                  a.element,
                  getSlotBendingSystem(i, a.element),
                  a.water,
                  a.fire,
                  a.air,
                  a.sim.combat,
                  b.sim.pos,
                  bAlt,
                  b.element,
                  getSlotBendingSystem(j, b.element),
                  b.water,
                  b.fire,
                  b.air,
                  b.sim.combat,
                  combatVfx,
                  stepDt,
                  a.earth,
                  b.earth,
                  isWifiHost
                );
                if (isWifiHost && combatRes.events && combatRes.events.length > 0) {
                  for (let ei = 0; ei < combatRes.events.length; ei++) {
                    const cev = combatRes.events[ei];
                    const atkSlotIdx = cev.attackerSide === "player" ? a.index : cev.attackerSide === "enemy" ? b.index : -1;
                    const vicSlotIdx = cev.victimSide === "player" ? a.index : cev.victimSide === "enemy" ? b.index : -1;
                    if (cev.kind === "hit") {
                      networkSession.sendHostCombatEvent("hit", {
                        kind: cev.hitKind ?? "bending",
                        attacker: atkSlotIdx >= 0 ? atkSlotIdx : a.index,
                        victim: vicSlotIdx >= 0 ? vicSlotIdx : b.index,
                        element: cev.element,
                        damage: cev.damage ?? 0,
                        launch: Boolean(cev.launch),
                        hitStop: cev.hitStop,
                        shake: cev.cameraShake,
                        pos: { x: cev.x, y: cev.y, z: cev.z }
                      });
                    } else {
                      networkSession.sendHostCombatEvent("clash_fx", {
                        slotA: a.index,
                        slotB: b.index,
                        attackerSlot: atkSlotIdx,
                        fxKind: cev.fxKind ?? "clash",
                        element: cev.element,
                        hitStop: cev.hitStop,
                        shake: cev.cameraShake,
                        label: cev.label,
                        pos: { x: cev.x, y: cev.y, z: cev.z }
                      });
                    }
                  }
                }
                if (combatRes.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, combatRes.hitStop);
                if (combatRes.cameraShake > 0) cameraShake = Math.max(cameraShake, combatRes.cameraShake);
                if (combatRes.clashLabel) {
                  clashBannerText = combatRes.clashLabel;
                  clashBannerTimer = 1.05;
                }
                if (combatRes.closeCall) triggerCloseCall(combatRes.closeCall);
              }
            }
            for (let k = 0; k < MAX_FIGHTERS; k++) {
              const s = slots[k];
              if (!s.active || s.sim.combat.ko) continue;
              const sAltPost = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              _postSpatialScratch.x = s.sim.pos.x;
              _postSpatialScratch.y = sAltPost + 1;
              _postSpatialScratch.z = s.sim.pos.z;
              _postSpatialScratch.vx = s.sim.velX;
              _postSpatialScratch.vy = s.sim.velY;
              _postSpatialScratch.vz = s.sim.velZ;
              _postSpatialScratch.gainScale = s.index === localPrimIdx ? 1 : 0.88;
              const sPostSpatial = _postSpatialScratch;
              if (s.element === "water") {
                const impactSplash = s.water.consumeWaterPunchSplash();
                if (impactSplash > 0) {
                  s.waterPunchSoundOn = false;
                  soundEngine.triggerWaterPunchSolidSplash(`slot-${s.index}`, impactSplash, sPostSpatial);
                  emitKinesisSfx("water_splash", s.index, s.element, impactSplash);
                }
                for (let w2 = 0; w2 < 6; w2++) {
                  const octImpactSplash = s.water.consumeOctopusWhipSplash(w2);
                  if (octImpactSplash > 0) {
                    soundEngine.triggerWaterOctopusWhipSplash(`slot-${s.index}`, w2, octImpactSplash, sPostSpatial);
                  }
                }
              }
              let smash = s.earth.consumeBoulderBreak();
              while (smash) {
                soundEngine.triggerEarthBoulderSmash(smash.intensity, 1, smash);
                emitKinesisSfx("earth_break", s.index, s.element, smash.intensity);
                smash = s.earth.consumeBoulderBreak();
              }
              let airImp = s.air.consumeAirImpact();
              while (airImp) {
                soundEngine.playAirImpact(
                  airImp.intensity,
                  1,
                  airImp.hasPos ? airImp : sPostSpatial
                );
                emitKinesisSfx("air_impact", s.index, s.element, airImp.intensity);
                airImp = s.air.consumeAirImpact();
              }
              let fireImp = s.fire.consumeFireImpact();
              while (fireImp) {
                soundEngine.playFireImpact(
                  fireImp.intensity,
                  fireImp.isSteam,
                  1,
                  fireImp.hasPos ? fireImp : sPostSpatial
                );
                emitKinesisSfx("fire_impact", s.index, s.element, fireImp.intensity);
                fireImp = s.fire.consumeFireImpact();
              }
            }
            for (let k = 0; k < MAX_FIGHTERS; k++) {
              const s = slots[k];
              if (!s.active) continue;
              const c = s.sim.combat;
              const hAlt = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              _spatialScratch.x = s.sim.pos.x;
              _spatialScratch.y = hAlt + 1.45;
              _spatialScratch.z = s.sim.pos.z;
              _spatialScratch.vx = s.sim.velX;
              _spatialScratch.vy = s.sim.velY;
              _spatialScratch.vz = s.sim.velZ;
              _spatialScratch.gainScale = s.index === localPrimIdx ? 1 : 0.88;
              _spatialScratch.dopplerScale = 1;
              if (!s.prevKo && c.ko) {
                soundEngine.playVoiceHurt(s.index, "ko", 1, _spatialScratch);
                emitKinesisSfx("voice_hurt", s.index, s.element, 1.35);
              } else if (c.reaction !== "none" && (s.prevReaction === "none" || c.reactionAge < s.prevReactionAge - 0.02)) {
                const sev = c.reaction === "launched" || c.reaction === "knockdown" ? "launch" : "light";
                soundEngine.playVoiceHurt(s.index, sev, 1, _spatialScratch);
                emitKinesisSfx("voice_hurt", s.index, s.element, sev === "launch" ? 1.05 : 0.72);
              } else if (c.hp < s.prevHp - 2.6 && !c.ko) {
                soundEngine.playVoiceHurt(s.index, "light", 1, _spatialScratch);
                emitKinesisSfx("voice_hurt", s.index, s.element, 0.7);
              }
              s.prevHp = c.hp;
              s.prevKo = c.ko;
              s.prevReaction = c.reaction;
              s.prevReactionAge = c.reactionAge;
            }
          }
        }
      }
      const dynTheme = p.arenaTheme ?? "training";
      arenaEnv.getWindVector(dynTheme, elapsed, _windVecTmp);
      const dynStepDt = Math.max(1e-3, simDt);
      if (isWifiJoiner) {
        applyJoinerInterpolatedPuppetState(performance.now() - 100, localPrimIdx, dynStepDt);
        const trappedVictimIdx = wifiPuppetTrappedBy.findIndex((x) => x !== null);
        const trapCameraFocus = trapSys.updateJoinerMirror(
          dynStepDt,
          (idx) => {
            const ts = slots[idx];
            return ts && ts.active ? buildTrapParticipant(ts) : null;
          },
          trappedVictimIdx,
          trappedVictimIdx >= 0 ? wifiPuppetTrappedBy[trappedVictimIdx] : null,
          trappedVictimIdx >= 0 ? wifiPuppetTrapBreak[trappedVictimIdx] : 0,
          trappedVictimIdx >= 0 ? wifiPuppetBreakPulses[trappedVictimIdx] : 0
        );
        const trapStageNow = trapSys.getStage();
        activeTrapOut = {
          ...lastTrapOut,
          stage: trapStageNow,
          casterSlot: trapSys.casterSlot,
          victimSlot: trapSys.victimSlot,
          trapElement: trapSys.getTrapElement(),
          cameraFocus: trapCameraFocus,
          victimHeld: trapStageNow === "post_hit_open" || trapStageNow === "trapped",
          victimTrapped: trapStageNow === "trapped",
          victimBreakProgress: trappedVictimIdx >= 0 ? wifiPuppetTrapBreak[trappedVictimIdx] : 0
        };
        lastTrapOut = activeTrapOut;
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          const s = slots[i];
          if (!s.visible) {
            soundEngine.updateIceRideAudio(`slot-${i}`, false, 0, 0, false, false, 0);
            soundEngine.updateEarthRideAudio(`earth-ride-${i}`, false, false, 0, 0, 0, 0);
            soundEngine.updateAirRideAudio(`air-ride-${i}`, false, false, 0, 0, 0);
            soundEngine.updateFireRideAudio(`fire-ride-${i}`, false, false, 0, 0, 0, 0);
            continue;
          }
          const f = s.sim;
          const el = s.element;
          const rMode = wifiPuppetRideModes[i];
          const isSpecialFlight = rMode === "special" && !f.combat.ko;
          const isNormalRide = rMode === "normal" && !f.isAirborne && !f.combat.ko;
          const isRidingVisual = isNormalRide || isSpecialFlight;
          const groundFloorY = wifiPuppetGroundFloors[i];
          const speedMs = Math.hypot(f.velX, f.velZ);
          const curCharAlt = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
          const incapacitated = f.combat.ko || f.combat.reaction !== "none" || wifiPuppetTrappedBy[i] !== null;
          if (f.sprintHoldBlend > 0.6 && !wifiPuppetSprintBurstDone[i] && !incapacitated && speedMs > 4.4) {
            wifiPuppetSprintBurstDone[i] = true;
            const burstY = (isSpecialFlight ? f.flightAlt : Math.max(groundFloorY, f.currentRideLift)) + 0.08;
            const elRingHex = el === "fire" ? 16486972 : el === "water" ? 3718648 : el === "air" ? 14742270 : 14261086;
            combatVfx.spawnShockRing(f.pos.x, burstY, f.pos.z, elRingHex, 1.55);
            combatVfx.spawnSparks(f.pos.x, burstY + 0.2, f.pos.z, elRingHex, 8, 4.2);
          } else if (f.sprintHoldBlend < 0.16) {
            wifiPuppetSprintBurstDone[i] = false;
          }
          if (f.sprintHoldBlend > 0.45 && speedMs > 4.6 && !incapacitated && !f.dodgeActive) {
            wifiPuppetSprintVfxAcc[i] += dynStepDt;
            if (wifiPuppetSprintVfxAcc[i] >= 0.068) {
              wifiPuppetSprintVfxAcc[i] = 0;
              const trailY = (isSpecialFlight ? f.flightAlt : Math.max(groundFloorY, f.currentRideLift)) + 0.14;
              const sideJ = (seededRandom() - 0.5) * 0.56;
              const perpX = Math.cos(f.heading) * sideJ;
              const perpZ = -Math.sin(f.heading) * sideJ;
              const bTrailHex = el === "fire" ? 16628340 : el === "water" ? 8246268 : el === "air" ? 14742270 : 15194309;
              combatVfx.spawnLimbTrail(f.pos.x + perpX, trailY + 0.55 + seededRandom() * 0.45, f.pos.z + perpZ, bTrailHex, 0.72);
              if (!isRidingVisual && !f.isAirborne) {
                combatVfx.spawnSteamCloud(f.pos.x - Math.sin(f.heading) * 0.25, trailY, f.pos.z - Math.cos(f.heading) * 0.25, 1, 0.36);
              }
            }
          } else {
            wifiPuppetSprintVfxAcc[i] = 0;
          }
          if (f.meleeKind) {
            const meta = getMeleeStrikeMeta(el, f.meleeKind, f.meleeComboStep, f.meleeVariant);
            const meleeProgNow = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
            if (meleeProgNow >= 0.12 && meleeProgNow <= 0.42) {
              getLimbWorldPos(s.rig, meta.activeLimb, _limbCurTmp);
              f.meleeTrailAcc += dynStepDt;
              if (f.meleeTrailAcc >= 0.014) {
                f.meleeTrailAcc = 0;
                combatVfx.spawnLimbTrail(
                  _limbCurTmp.x,
                  _limbCurTmp.y,
                  _limbCurTmp.z,
                  getElementAccentHex(el),
                  f.meleeComboStep >= 3 ? 1.55 : f.meleeComboStep === 2 ? 1.32 : 1.05
                );
              }
            }
          }
          const tgtSlot = slots[s.focusedTargetSlot] ?? slots[i === 0 ? 1 : 0];
          const tgtAlt = Math.max(tgtSlot.sim.jumpY, tgtSlot.sim.flightAlt, tgtSlot.sim.currentRideLift);
          const aim = isCombat ? _slotAimTargets[i].set(tgtSlot.sim.pos.x, tgtAlt + 1, tgtSlot.sim.pos.z) : null;
          stepSlotRideVisualsAndAudio(
            i,
            isRidingVisual,
            isSpecialFlight,
            isNormalRide,
            groundFloorY,
            speedMs,
            dynStepDt,
            false
          );
          stepSlotBendingVisualsAndAudio(i, incapacitated, curCharAlt, aim, camera, dynStepDt);
          s.rig.updateDynamics(
            dynStepDt,
            s.lastDynVelX,
            s.lastDynVelY,
            s.lastDynVelZ,
            s.sim.smoothedHeadingVel,
            s.lastDynSpeedMs,
            s.lastDynAirborne,
            _windVecTmp.x,
            _windVecTmp.y,
            elapsed
          );
        }
      } else {
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          const s = slots[i];
          if (!s.active || !s.remoteCorrection.active) continue;
          s.remoteCorrection.timer -= rawDt;
          const alpha = 1 - Math.exp(-9.5 * rawDt);
          s.sim.pos.x = THREE.MathUtils.lerp(s.sim.pos.x, s.remoteCorrection.x, alpha);
          s.sim.pos.z = THREE.MathUtils.lerp(s.sim.pos.z, s.remoteCorrection.z, alpha);
          s.sim.heading += shortestAngleDiff(s.sim.heading, s.remoteCorrection.heading) * alpha;
          if (s.remoteCorrection.timer <= 0 || Math.hypot(s.remoteCorrection.x - s.sim.pos.x, s.remoteCorrection.z - s.sim.pos.z) < 0.02) {
            s.remoteCorrection.active = false;
          }
        }
        const renderAlpha = isWifi ? THREE.MathUtils.clamp(simAccumulator / FIXED_SIM_DT, 0, 1) : 1;
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          const s = slots[i];
          if (!s.visible) continue;
          if (isWifi && s.hasRenderSnapshot && renderAlpha < 0.999) {
            s.renderX = THREE.MathUtils.lerp(s.renderPrevX, s.sim.pos.x, renderAlpha);
            s.renderZ = THREE.MathUtils.lerp(s.renderPrevZ, s.sim.pos.z, renderAlpha);
            s.renderHeading = s.renderPrevHeading + shortestAngleDiff(s.renderPrevHeading, s.sim.heading) * renderAlpha;
            s.renderLift = THREE.MathUtils.lerp(s.renderPrevLift, s.totalLift, renderAlpha);
            const interpYaw = s.renderPrevRootYaw + shortestAngleDiff(s.renderPrevRootYaw, s.targetRootYaw) * renderAlpha;
            for (let ak = 0; ak < ANGLE_KEYS.length; ak++) {
              const key = ANGLE_KEYS[ak];
              _renderAnglesTmp[key] = THREE.MathUtils.lerp(s.renderPrevAngles[key], s.sim.currentAngles[key], renderAlpha);
            }
            s.rig.root.position.set(s.renderX, 0, s.renderZ);
            s.rig.root.rotation.y = interpYaw;
            applyJointAngles(
              s.rig,
              _renderAnglesTmp,
              s.renderLift,
              false,
              s.lastKnockdownBlend,
              s.lastSkipClamp,
              s.lastGroundClampWeight
            );
          } else {
            s.renderX = s.sim.pos.x;
            s.renderZ = s.sim.pos.z;
            s.renderHeading = s.sim.heading;
            s.renderLift = s.totalLift;
            if (isWifi) {
              s.rig.root.position.set(s.renderX, 0, s.renderZ);
              s.rig.root.rotation.y = s.targetRootYaw;
            }
          }
          s.rig.updateDynamics(
            dynStepDt,
            s.lastDynVelX,
            s.lastDynVelY,
            s.lastDynVelZ,
            s.sim.smoothedHeadingVel,
            s.lastDynSpeedMs,
            s.lastDynAirborne,
            _windVecTmp.x,
            _windVecTmp.y,
            elapsed
          );
        }
      }
      if (isWifiHost) {
        snapshotBroadcastTimer += rawDt;
        if (snapshotBroadcastTimer >= 0.05) {
          snapshotBroadcastTimer = 0;
          networkSession.sendHostSnapshot(buildGameSnapshot());
        }
      }
      if (isCombat && !isWifiJoiner) {
        if (isEndless) {
          const p0 = slots[0];
          const p0Alt = Math.max(p0.sim.jumpY, p0.sim.flightAlt, p0.sim.currentRideLift);
          if (p0.sim.combat.ko && !koMoment.active) {
            koMoment.active = true;
            koMoment.winner = "enemy";
            koMoment.winnerTeam = "B";
            koMoment.elapsed = 0;
            koMoment.duration = 2.15;
            koMoment.focusSlot = 0;
            hitStopTimer = Math.max(hitStopTimer, 0.14);
            cameraShake = Math.max(cameraShake, 0.3);
            combatVfx.spawnShockRing(p0.sim.pos.x, p0Alt + 0.5, p0.sim.pos.z, 16281969, 2.5);
            combatVfx.spawnSparks(p0.sim.pos.x, p0Alt + 0.9, p0.sim.pos.z, 16557477, 16, 5.5);
          }
          for (const ei of [1, 2]) {
            const es = slots[ei];
            if (es.active && es.sim.combat.ko && !es.koCounted) {
              es.koCounted = true;
              endlessKills += 1;
              endlessKoSlowTimer = 0.52;
              es.despawnTimer = 1.05;
              const eAlt = Math.max(es.sim.jumpY, es.sim.flightAlt, es.sim.currentRideLift);
              hitStopTimer = Math.max(hitStopTimer, 0.1);
              cameraShake = Math.max(cameraShake, 0.22);
              combatVfx.spawnShockRing(es.sim.pos.x, eAlt + 0.5, es.sim.pos.z, 16765286, 2.4);
              combatVfx.spawnSparks(es.sim.pos.x, eAlt + 0.9, es.sim.pos.z, 16765286, 14, 5.2);
              const allDead = slots[1].sim.combat.ko && (!slots[2].active || slots[2].sim.combat.ko);
              clashBannerText = allDead ? "WAVE CLEARED!" : "K.O.! +1";
              clashBannerTimer = 1.1;
            }
          }
          const waveCleared = !p0.sim.combat.ko && slots[1].sim.combat.ko && (!slots[2].active || slots[2].sim.combat.ko);
          if (waveCleared) {
            if (endlessNextWaveTimer <= 0) {
              endlessNextWaveTimer = 1.2;
            } else {
              endlessNextWaveTimer -= rawDt;
              if (endlessNextWaveTimer <= 0) {
                endlessNextWaveTimer = 0;
                spawnEndlessWave(endlessWave + 1, false);
              }
            }
          }
        } else if (isTeamMatch) {
          let lastFallenIdx = -1;
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            const s = slots[i];
            if (s.active && s.sim.combat.ko && !s.koCounted) {
              s.koCounted = true;
              lastFallenIdx = i;
              const kAlt = Math.max(s.sim.jumpY, s.sim.flightAlt, s.sim.currentRideLift);
              hitStopTimer = Math.max(hitStopTimer, 0.12);
              cameraShake = Math.max(cameraShake, 0.24);
              combatVfx.spawnShockRing(s.sim.pos.x, kAlt + 0.55, s.sim.pos.z, 16765286, 2.6);
              combatVfx.spawnSparks(s.sim.pos.x, kAlt + 0.95, s.sim.pos.z, 16774064, 16, 5.6);
              if (isWifiHost) {
                networkSession.sendHostCombatEvent("ko", {
                  slot: i,
                  element: s.element,
                  pos: { x: s.sim.pos.x, y: kAlt, z: s.sim.pos.z }
                });
              }
            }
          }
          const timedOut = Boolean(cfg?.timeLimitSec && cfg.timeLimitSec > 0 && roundTimeRemaining <= 0);
          if (isFreeForAllMatch()) {
            const aliveSlots = slots.filter((s) => s.active && !s.sim.combat.ko);
            if ((aliveSlots.length <= 1 || timedOut) && !roundWinner && !koMoment.active && !matchWinner) {
              let winSlot = aliveSlots[0];
              if (timedOut || !winSlot) {
                const sorted = [...slots.filter((s) => s.active)].sort(
                  (x, y) => y.sim.combat.hp / Math.max(1, y.sim.combat.maxHp) - x.sim.combat.hp / Math.max(1, x.sim.combat.maxHp)
                );
                winSlot = sorted[0] ?? slots[0];
              }
              const winTeam = winSlot.index === localPrimIdx ? "A" : "B";
              roundWinner = winTeam;
              ffaScores[winSlot.index] += 1;
              if (winSlot.team === "A") roundScoreA += 1;
              else roundScoreB += 1;
              const needed = Math.ceil(totalRounds / 2);
              if (ffaScores[winSlot.index] >= needed) {
                matchWinner = winTeam;
                matchWinnerLabel = `${winSlot.label.toUpperCase()} WINS`;
              }
              koMoment.active = true;
              koMoment.winnerTeam = winTeam;
              koMoment.winner = winSlot.index === localPrimIdx ? "player" : "enemy";
              koMoment.elapsed = 0;
              koMoment.duration = 2.05;
              koMoment.focusSlot = lastFallenIdx >= 0 ? lastFallenIdx : winSlot.index;
              hitStopTimer = Math.max(hitStopTimer, 0.15);
              cameraShake = Math.max(cameraShake, 0.3);
              if (isWifiHost) {
                networkSession.sendHostCombatEvent("round_end", {
                  roundScoreA,
                  roundScoreB,
                  ffaScores: [...ffaScores],
                  roundWinner,
                  matchWinner,
                  matchWinnerLabel
                });
              }
            }
          } else {
            const aliveA = slots.some((s) => s.active && s.team === "A" && !s.sim.combat.ko);
            const aliveB = slots.some((s) => s.active && s.team === "B" && !s.sim.combat.ko);
            if ((!aliveA || !aliveB || timedOut) && !roundWinner && !koMoment.active && !matchWinner) {
              let winTeam = aliveA ? "A" : "B";
              if (timedOut && aliveA && aliveB) {
                const teamASlots = slots.filter((s) => s.active && s.team === "A");
                const teamBSlots = slots.filter((s) => s.active && s.team === "B");
                const cntA = teamASlots.filter((s) => !s.sim.combat.ko).length;
                const cntB = teamBSlots.filter((s) => !s.sim.combat.ko).length;
                if (cntA !== cntB) {
                  winTeam = cntA > cntB ? "A" : "B";
                } else {
                  const hpA = teamASlots.reduce((sum, s) => sum + s.sim.combat.hp / Math.max(1, s.sim.combat.maxHp), 0);
                  const hpB = teamBSlots.reduce((sum, s) => sum + s.sim.combat.hp / Math.max(1, s.sim.combat.maxHp), 0);
                  winTeam = hpA >= hpB ? "A" : "B";
                }
              }
              roundWinner = winTeam;
              if (winTeam === "A") roundScoreA += 1;
              else roundScoreB += 1;
              const needed = Math.ceil(totalRounds / 2);
              if (roundScoreA >= needed || roundScoreB >= needed) {
                matchWinner = winTeam;
              }
              koMoment.active = true;
              koMoment.winnerTeam = winTeam;
              const localTeam = slots[localPrimIdx]?.team ?? "A";
              koMoment.winner = winTeam === localTeam ? "player" : "enemy";
              koMoment.elapsed = 0;
              koMoment.duration = 2.05;
              koMoment.focusSlot = lastFallenIdx >= 0 ? lastFallenIdx : slots.findIndex((s) => s.active && s.team !== winTeam) ?? 1;
              hitStopTimer = Math.max(hitStopTimer, 0.15);
              cameraShake = Math.max(cameraShake, 0.3);
              if (isWifiHost) {
                networkSession.sendHostCombatEvent("round_end", {
                  roundScoreA,
                  roundScoreB,
                  ffaScores: [...ffaScores],
                  roundWinner,
                  matchWinner,
                  matchWinnerLabel
                });
              }
            }
          }
          if (roundWinner && !matchWinner && koMoment.active && koMoment.elapsed >= koMoment.duration) {
            if (nextRoundTimer <= 0) {
              nextRoundTimer = 0.45;
            } else {
              nextRoundTimer -= rawDt;
              if (nextRoundTimer <= 0) {
                currentRound += 1;
                startNewRoundCommon();
              }
            }
          }
        } else if ((slots[1].sim.combat.ko || slots[0].sim.combat.ko) && !koMoment.active) {
          koMoment.active = true;
          koMoment.winner = slots[0].sim.combat.ko ? "enemy" : "player";
          koMoment.winnerTeam = slots[0].sim.combat.ko ? "B" : "A";
          koMoment.elapsed = 0;
          koMoment.duration = 2.15;
          koMoment.focusSlot = slots[0].sim.combat.ko ? 0 : 1;
          hitStopTimer = Math.max(hitStopTimer, 0.15);
          cameraShake = Math.max(cameraShake, 0.3);
          const koSlot = slots[koMoment.focusSlot];
          const koAlt = Math.max(koSlot.sim.jumpY, koSlot.sim.flightAlt, koSlot.sim.currentRideLift);
          combatVfx.spawnShockRing(koSlot.sim.pos.x, koAlt + 0.55, koSlot.sim.pos.z, 16765286, 2.7);
          combatVfx.spawnSparks(koSlot.sim.pos.x, koAlt + 0.95, koSlot.sim.pos.z, 16774064, 18, 6);
          if (isWifiHost) {
            networkSession.sendHostCombatEvent("ko", {
              slot: koSlot.index,
              element: koSlot.element,
              pos: { x: koSlot.sim.pos.x, y: koAlt, z: koSlot.sim.pos.z }
            });
          }
        }
      }
      let midX = 0;
      let midZ = 0;
      let avgLift = 0;
      let topLift = 0;
      let aliveCount = 0;
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        const s = slots[i];
        const sAlt = s.renderLift;
        const teamHex = isFreeForAllMatch() ? getElementAccentHex(s.element) : s.team === "A" ? 3718648 : 16281969;
        combatVfx.updateAura(
          i,
          s.visible && !s.sim.combat.ko && (isCombat || s.sim.chargingType !== null),
          s.renderX,
          sAlt,
          s.renderZ,
          s.element,
          s.sim.chargingType !== null || s.isChargingThisFrame,
          s.sim.chargeLevel,
          rawDt,
          isCombat ? teamHex : 16765286
        );
        if (s.visible) {
          const standingFloor = isWifiJoiner ? wifiPuppetGroundFloors[i] : getCombinedRaisedFloorAt(s.renderX, s.renderZ, s.renderLift);
          const heightAboveSurface = Math.max(0, s.renderLift - standingFloor);
          s.shadow.position.set(s.renderX, standingFloor + 8e-3, s.renderZ);
          s.shadow.scale.setScalar(Math.max(0.42, 1 - heightAboveSurface * 0.16));
          s.shadowMat.opacity = Math.max(0.14, 0.65 - heightAboveSurface * 0.12);
          if (!s.sim.combat.ko) {
            midX += s.renderX;
            midZ += s.renderZ;
            avgLift += s.renderLift;
            if (s.renderLift > topLift) topLift = s.renderLift;
            aliveCount += 1;
          }
        }
      }
      combatVfx.update(rawDt * 0.65 + simDt * 0.35);
      if (aliveCount > 0) {
        midX /= aliveCount;
        midZ /= aliveCount;
        avgLift /= aliveCount;
      }
      skyAtmosphere.getSunLightOffset(_sunOffsetTmp);
      keyLight.position.set(
        midX + _sunOffsetTmp.x,
        topLift + _sunOffsetTmp.y,
        midZ + _sunOffsetTmp.z
      );
      keyLight.target.position.set(midX, avgLift + 0.9, midZ);
      const altitudeHazeT = THREE.MathUtils.clamp(topLift / 44, 0, 1);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.density = THREE.MathUtils.lerp(baseFogDensity, baseFogDensity * 0.36, altitudeHazeT);
      }
      arenaEnv.update(rawDt, elapsed, topLift);
      skyAtmosphere.update(
        rawDt,
        elapsed,
        midX,
        avgLift,
        midZ,
        _windVecTmp.x,
        _windVecTmp.y,
        hemiLight,
        keyLight,
        rimLight
      );
      const p1Main = findSlotByControl("p1") ?? slots[localPrimIdx];
      const p1Focus = slots[p1Main.focusedTargetSlot];
      if (isCombat && activeFighterCount > 2 && p1Focus && p1Focus.visible && !p1Focus.sim.combat.ko && !matchWinner) {
        const fAlt = p1Focus.renderLift;
        const fFloor = getCombinedRaisedFloorAt(p1Focus.renderX, p1Focus.renderZ, fAlt);
        focusReticle.visible = true;
        focusReticle.position.set(p1Focus.renderX, fFloor + 0.025, p1Focus.renderZ);
        focusReticle.scale.setScalar(1 + Math.sin(elapsed * 5.2) * 0.08);
        focusReticle.rotation.z = elapsed * 1.4;
      } else {
        focusReticle.visible = false;
      }
      const camMode = p.cameraMode ?? "cinematic";
      cameraShake = THREE.MathUtils.damp(cameraShake, 0, 12, rawDt);
      if (dragPointerId === null) {
        duelCamYawOffset = THREE.MathUtils.damp(duelCamYawOffset, 0, 2.2, rawDt);
        duelCamPitchOffset = THREE.MathUtils.damp(duelCamPitchOffset, 0, 2.2, rawDt);
        for (let si = 1; si < MAX_FIGHTERS; si++) {
          slots[si].camYawOffset = THREE.MathUtils.damp(slots[si].camYawOffset, 0, 2.2, rawDt);
          slots[si].camPitchOffset = THREE.MathUtils.damp(slots[si].camPitchOffset, 0, 2.2, rawDt);
        }
      }
      const w = container?.clientWidth || window.innerWidth;
      const h = container?.clientHeight || window.innerHeight;
      if (isSplitScreen) {
        controls.enabled = false;
        renderSplitPanes(p, rawDt, activeTrapOut, false);
      } else if (isMultiplayer && mpLayout === "shared") {
        controls.enabled = false;
        if (Math.abs(camera.aspect - w / h) > 2e-3) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        }
        let liveCountShared = 0;
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity;
        for (let i = 0; i < MAX_FIGHTERS; i++) {
          const s = slots[i];
          if (!s.active || s.sim.combat.ko) continue;
          liveCountShared++;
          const sy = s.renderLift;
          if (s.renderX < minX) minX = s.renderX;
          if (s.renderX > maxX) maxX = s.renderX;
          if (s.renderZ < minZ) minZ = s.renderZ;
          if (s.renderZ > maxZ) maxZ = s.renderZ;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }
        if (liveCountShared === 0) {
          for (let i = 0; i < MAX_FIGHTERS; i++) {
            const s = slots[i];
            if (!s.active) continue;
            const sy = s.renderLift;
            if (s.renderX < minX) minX = s.renderX;
            if (s.renderX > maxX) maxX = s.renderX;
            if (s.renderZ < minZ) minZ = s.renderZ;
            if (s.renderZ > maxZ) maxZ = s.renderZ;
            if (sy < minY) minY = sy;
            if (sy > maxY) maxY = sy;
          }
        }
        const cx = (minX + maxX) * 0.5;
        const cz = (minZ + maxZ) * 0.5;
        const avgY = (minY + maxY) * 0.5;
        const hSpan = Math.max(4.5, Math.hypot(maxX - minX, maxZ - minZ));
        const vSpan = Math.max(0, maxY - minY);
        if (koMoment.active) {
          const koSlot = slots[koMoment.focusSlot] ?? slots[1];
          const koH = koSlot.renderLift;
          const orbitAng = koSlot.renderHeading + 0.65 + koMoment.elapsed * 0.42;
          _desiredCamPos.set(
            koSlot.renderX + Math.sin(orbitAng) * 3.5,
            Math.max(1.1, koH + 1.35),
            koSlot.renderZ + Math.cos(orbitAng) * 3.5
          );
          _desiredLookAt.set(koSlot.renderX, Math.max(0.55, koH + 0.62), koSlot.renderZ);
          camera.position.lerp(_desiredCamPos, 1 - Math.exp(-7.2 * rawDt));
          _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-8.4 * rawDt));
          camera.lookAt(_duelLookAt);
        } else if (activeTrapOut.cameraFocus.active) {
          camera.position.lerp(activeTrapOut.cameraFocus.camPos, 1 - Math.exp(-4.2 * rawDt));
          _duelLookAt.lerp(activeTrapOut.cameraFocus.focusPos, 1 - Math.exp(-5.4 * rawDt));
          camera.lookAt(_duelLookAt);
        } else {
          _sharedDirTmp.copy(sharedStableDir);
          if (Math.abs(duelCamYawOffset) > 1e-4) {
            const cosY = Math.cos(duelCamYawOffset);
            const sinY = Math.sin(duelCamYawOffset);
            _sharedDirTmp.set(
              sharedStableDir.x * cosY - sharedStableDir.z * sinY,
              0,
              sharedStableDir.x * sinY + sharedStableDir.z * cosY
            ).normalize();
          }
          const backDist = THREE.MathUtils.clamp(6.8 + hSpan * 0.72 + vSpan * 0.45, 7, 42);
          const camElev = camMode === "overhead" ? 10.5 + maxY + hSpan * 0.35 : 3.1 + avgY + hSpan * 0.24 + vSpan * 0.28 + duelCamPitchOffset * 2.5;
          const rawX = cx - _sharedDirTmp.x * backDist;
          const rawZ = cz - _sharedDirTmp.z * backDist;
          const fl = getCombinedRaisedFloorAt(rawX, rawZ, camElev);
          _desiredCamPos.set(rawX, THREE.MathUtils.clamp(camElev, Math.max(1.8, fl + 0.9), 124), rawZ);
          _desiredLookAt.set(cx, avgY + 0.95 + Math.min(0.45, vSpan * 0.08), cz);
          camera.up.set(0, 1, 0);
          camera.position.lerp(_desiredCamPos, 1 - Math.exp(-5.6 * rawDt));
          _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-6.8 * rawDt));
          camera.lookAt(_duelLookAt);
          const sharedFov = THREE.MathUtils.clamp(46 + hSpan * 0.45 + vSpan * 0.3, 46, 58);
          if (Math.abs(camera.fov - sharedFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, sharedFov, 5.5, rawDt);
            camera.updateProjectionMatrix();
          }
        }
        if (cameraShake > 2e-3) {
          camera.position.x += (seededRandom() - 0.5) * cameraShake;
          camera.position.y += (seededRandom() - 0.5) * cameraShake * 0.7;
          camera.position.z += (seededRandom() - 0.5) * cameraShake;
        }
        renderSceneSingle(camera, w, h);
      } else if (isCombat) {
        controls.enabled = false;
        const heroSlot = slots[localPrimIdx] ?? slots[0];
        const focusTarget = slots[heroSlot.focusedTargetSlot] ?? slots[localPrimIdx === 0 ? 1 : 0];
        updateCombatSlotCamera(
          camera,
          heroSlot,
          focusTarget,
          _duelLookAt,
          camMode,
          duelCamYawOffset,
          duelCamPitchOffset,
          activeTrapOut,
          true,
          rawDt
        );
        renderSceneSingle(camera, w, h);
      } else if (camMode === "cinematic") {
        camera.up.set(0, 1, 0);
        const s0 = slots[0];
        const deltaX = s0.renderX - prevPlayerX;
        const deltaZ = s0.renderZ - prevPlayerZ;
        const pH = s0.renderLift;
        const deltaY = pH - prevPlayerY;
        const soloFallCine = Math.max(s0.sim.fallCamFocus, s0.sim.fallDiveBlend);
        const soloLandCine = s0.sim.superheroLandTimer > 0 ? Math.sin(Math.min(1, (1 - s0.sim.superheroLandTimer / 0.88) / 0.78) * Math.PI) : 0;
        controls.enabled = soloFallCine < 0.08 && soloLandCine < 0.08;
        controls.maxPolarAngle = pH > 2.2 || soloFallCine > 0.04 ? Math.PI * 0.56 : Math.PI * 0.68;
        if (Math.abs(deltaX) > 1e-6 || Math.abs(deltaY) > 1e-6 || Math.abs(deltaZ) > 1e-6) {
          controls.target.x += deltaX;
          controls.target.y += deltaY;
          controls.target.z += deltaZ;
          camera.position.x += deltaX;
          camera.position.y += deltaY;
          camera.position.z += deltaZ;
        }
        if (controls.enabled) {
          controls.update();
        }
        if (soloFallCine > 0.015) {
          _fallBehindDir.set(Math.sin(s0.renderHeading), 0, Math.cos(s0.renderHeading)).normalize();
          _fallRightTmp.crossVectors(_fallBehindDir, THREE.Object3D.DEFAULT_UP).normalize();
          _fallFocusCam.set(
            s0.renderX - _fallBehindDir.x * 3.45 + _fallRightTmp.x * 0.54,
            pH + 1.62,
            s0.renderZ - _fallBehindDir.z * 3.45 + _fallRightTmp.z * 0.54
          );
          _fallFocusLook.set(
            s0.renderX + _fallBehindDir.x * 0.45,
            Math.max(0.45, pH + 0.9),
            s0.renderZ + _fallBehindDir.z * 0.45
          );
          const xzAlpha = (1 - Math.exp(-THREE.MathUtils.lerp(6.5, 16, soloFallCine) * rawDt)) * soloFallCine;
          const yAlpha = (1 - Math.exp(-26 * rawDt)) * soloFallCine;
          camera.position.x = THREE.MathUtils.lerp(camera.position.x, _fallFocusCam.x, xzAlpha);
          camera.position.z = THREE.MathUtils.lerp(camera.position.z, _fallFocusCam.z, xzAlpha);
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, _fallFocusCam.y, yAlpha);
          controls.target.x = THREE.MathUtils.lerp(controls.target.x, _fallFocusLook.x, xzAlpha);
          controls.target.z = THREE.MathUtils.lerp(controls.target.z, _fallFocusLook.z, xzAlpha);
          controls.target.y = THREE.MathUtils.lerp(controls.target.y, _fallFocusLook.y, yAlpha);
          camera.lookAt(controls.target);
        } else if (soloLandCine > 0.02) {
          _soloForwardTmp.set(Math.sin(s0.renderHeading), 0, Math.cos(s0.renderHeading)).normalize();
          _fallRightTmp.crossVectors(_soloForwardTmp, THREE.Object3D.DEFAULT_UP).normalize();
          const soloHeroY = Math.max(s0.earth.getRaisedLandHeightAt(s0.renderX, s0.renderZ, pH), pH) + 1.05;
          _fallFocusCam.set(
            s0.renderX - _soloForwardTmp.x * 2.85 + _fallRightTmp.x * 0.52,
            soloHeroY,
            s0.renderZ - _soloForwardTmp.z * 2.85 + _fallRightTmp.z * 0.52
          );
          _fallFocusLook.set(s0.renderX, pH + 0.78, s0.renderZ);
          camera.position.lerp(_fallFocusCam, Math.min(1, soloLandCine * 0.45));
          controls.target.lerp(_fallFocusLook, Math.min(1, soloLandCine * 0.55));
          camera.lookAt(controls.target);
        }
        const soloCamFloor = s0.earth.getRaisedLandHeightAt(
          camera.position.x,
          camera.position.z,
          camera.position.y + 1.5
        );
        if (camera.position.y < soloCamFloor + 0.55) {
          camera.position.y = soloCamFloor + 0.55;
        }
        const soloTargetFov = THREE.MathUtils.lerp(
          46 + s0.sim.sprintHoldBlend * 2.8 + Math.min(8, Math.max(0, pH - 4) * 0.22),
          42,
          soloFallCine
        ) - soloLandCine * 4;
        if (Math.abs(camera.fov - soloTargetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, soloTargetFov, 5.5, rawDt);
          camera.updateProjectionMatrix();
        }
        renderSceneSingle(camera, w, h);
      } else {
        controls.enabled = false;
        const s0 = slots[0];
        const pH = s0.renderLift;
        _soloForwardTmp.set(Math.sin(s0.renderHeading), 0, Math.cos(s0.renderHeading)).normalize();
        _shoulderRight.crossVectors(_soloForwardTmp, THREE.Object3D.DEFAULT_UP).normalize();
        _playerCenter.set(s0.renderX, 1.05 + pH, s0.renderZ);
        let rawCamX = s0.renderX;
        let rawCamY = 2 + pH;
        let rawCamZ = s0.renderZ;
        let targetFov = 48;
        if (camMode === "shoulder") {
          camera.up.set(0, 1, 0);
          const isCasting = s0.sim.activeAttack !== null || s0.sim.specialPoseTimer > 0;
          const isSpecialCast = s0.sim.specialPoseTimer > 0;
          const castPullback = isSpecialCast ? 1.55 : isCasting ? 0.95 : 0;
          const backPad = 3.65 + castPullback + (s0.sim.rockRideBlend > 0.35 ? 0.75 : 0) + Math.min(1.6, Math.max(0, pH - 2) * 0.05);
          const sidePad = 1.06 + (isCasting ? 0.22 : 0);
          rawCamX = s0.renderX - _soloForwardTmp.x * backPad + _shoulderRight.x * sidePad;
          rawCamZ = s0.renderZ - _soloForwardTmp.z * backPad + _shoulderRight.z * sidePad;
          rawCamY = 2.12 + pH + (isSpecialCast ? 0.32 : isCasting ? 0.18 : 0);
          _desiredLookAt.set(
            s0.renderX + _soloForwardTmp.x * 6.5 + _shoulderRight.x * 0.38 + s0.sim.airVelX * 0.035,
            1.36 + pH + THREE.MathUtils.clamp((s0.sim.flightVy || s0.sim.jumpVy) * 0.03, -0.22, 0.22),
            s0.renderZ + _soloForwardTmp.z * 6.5 + _shoulderRight.z * 0.38 + s0.sim.airVelZ * 0.035
          );
          targetFov = 50 + (s0.sim.chargingType ? -3.2 * (0.35 + s0.sim.chargeLevel * 0.65) : 0) + (isSpecialCast ? 5.2 : isCasting ? 3.2 : 0) + (s0.sim.meleeKind ? 2 : 0) + (s0.sim.dodgeActive ? 3.4 : 0) + (s0.sim.rockRideBlend > 0.4 ? 4.4 : 0) + s0.sim.sprintHoldBlend * 3 + Math.min(7.5, Math.max(0, pH - 3) * 0.16);
        } else if (camMode === "immersion") {
          const backPad = 2.32 + Math.min(1.4, Math.max(0, pH - 2) * 0.04);
          rawCamX = s0.renderX - _soloForwardTmp.x * backPad + _shoulderRight.x * 0.68;
          rawCamZ = s0.renderZ - _soloForwardTmp.z * backPad + _shoulderRight.z * 0.68;
          rawCamY = 1.44 + pH;
          _desiredLookAt.set(
            s0.renderX + _soloForwardTmp.x * 2.6 + s0.sim.airVelX * 0.04,
            1.28 + pH + THREE.MathUtils.clamp((s0.sim.flightVy || s0.sim.jumpVy) * 0.035, -0.25, 0.25),
            s0.renderZ + _soloForwardTmp.z * 2.6 + s0.sim.airVelZ * 0.04
          );
          targetFov = 55 + (s0.sim.rockRideBlend > 0.4 ? 5.2 : 0) + (s0.sim.chargingType ? -4.5 * (0.4 + s0.sim.chargeLevel * 0.6) : 0) + (s0.sim.meleeKind ? 2.6 : 0) + (s0.sim.dodgeActive ? 4 : 0) + s0.sim.sprintHoldBlend * 3.6 + Math.min(7.5, Math.max(0, pH - 3) * 0.18);
          const bankScale = s0.sim.rockRideBlend > 0.4 ? 0.072 : 0.048;
          const rollAmt = THREE.MathUtils.clamp(-s0.sim.smoothedHeadingVel * bankScale, -0.085, 0.085);
          _camUpTmp.set(_shoulderRight.x * rollAmt, 1, _shoulderRight.z * rollAmt).normalize();
          camera.up.copy(_camUpTmp);
        } else if (camMode === "ringside") {
          camera.up.set(0, 1, 0);
          const sidePad = 6 + Math.min(4.5, Math.max(0, pH - 2) * 0.14);
          rawCamX = s0.renderX;
          rawCamZ = s0.renderZ + sidePad;
          rawCamY = 2.1 + pH;
          _desiredLookAt.copy(_playerCenter);
          targetFov = 44 + Math.min(8, Math.max(0, pH - 3) * 0.2);
        } else {
          camera.up.set(0, 1, 0);
          const backPad = 6.6 + Math.min(3.5, Math.max(0, pH - 3) * 0.1);
          rawCamX = s0.renderX - 4.4;
          rawCamZ = s0.renderZ + backPad;
          rawCamY = 8 + pH;
          _desiredLookAt.copy(_playerCenter);
          targetFov = 48 + Math.min(7, Math.max(0, pH - 4) * 0.18);
        }
        const isSoloFocusFall = camMode === "shoulder" || camMode === "immersion";
        const soloFallFocus = isSoloFocusFall ? Math.max(s0.sim.fallCamFocus, s0.sim.fallDiveBlend) : 0;
        const soloLandProg = s0.sim.superheroLandTimer > 0 ? 1 - s0.sim.superheroLandTimer / 0.88 : 0;
        const soloLandCam = isSoloFocusFall && s0.sim.superheroLandTimer > 0 ? Math.sin(Math.min(1, soloLandProg / 0.78) * Math.PI) : 0;
        if (soloFallFocus > 0.015) {
          const focusBackDist = camMode === "immersion" ? 2.65 : 3.25;
          const focusSideOff = camMode === "immersion" ? 0.48 : 0.72;
          const focusVertLift = camMode === "immersion" ? 1.38 : 1.54;
          rawCamX = THREE.MathUtils.lerp(
            rawCamX,
            s0.renderX - _soloForwardTmp.x * focusBackDist + _shoulderRight.x * focusSideOff,
            soloFallFocus
          );
          rawCamZ = THREE.MathUtils.lerp(
            rawCamZ,
            s0.renderZ - _soloForwardTmp.z * focusBackDist + _shoulderRight.z * focusSideOff,
            soloFallFocus
          );
          rawCamY = THREE.MathUtils.lerp(
            rawCamY,
            pH + focusVertLift,
            soloFallFocus
          );
          _fallFocusLook.set(
            s0.renderX + _soloForwardTmp.x * 0.45,
            Math.max(0.45, pH + 0.9),
            s0.renderZ + _soloForwardTmp.z * 0.45
          );
          _desiredLookAt.lerp(_fallFocusLook, soloFallFocus * 0.92);
          const soloFocusFov = (camMode === "immersion" ? 50 : 47) - 4.2 * soloFallFocus;
          targetFov = THREE.MathUtils.lerp(targetFov, soloFocusFov, soloFallFocus);
        } else if (soloLandCam > 0.02) {
          const soloHeroY = Math.max(s0.earth.getRaisedLandHeightAt(s0.renderX, s0.renderZ, pH), pH) + 1.05;
          rawCamY = THREE.MathUtils.lerp(rawCamY, soloHeroY, soloLandCam * 0.85);
          rawCamX += _shoulderRight.x * (0.48 * soloLandCam) + _soloForwardTmp.x * (0.55 * soloLandCam);
          rawCamZ += _shoulderRight.z * (0.48 * soloLandCam) + _soloForwardTmp.z * (0.55 * soloLandCam);
          _desiredLookAt.set(s0.renderX, pH + 0.78, s0.renderZ);
          targetFov -= 4.5 * soloLandCam;
        }
        const camGroundAtPos = s0.earth.getRaisedLandHeightAt(rawCamX, rawCamZ, rawCamY);
        const selfClearance = pH > 0.35 && camMode !== "ringside" ? pH + 0.95 : 0;
        const camHeight = THREE.MathUtils.clamp(
          rawCamY,
          Math.max(0.95, camGroundAtPos + 0.65, selfClearance),
          124
        );
        _desiredCamPos.set(rawCamX, camHeight, rawCamZ);
        const soloPosRate = THREE.MathUtils.lerp(8, 18, soloFallFocus);
        const soloLookRate = THREE.MathUtils.lerp(9, 22, soloFallFocus);
        camera.position.lerp(_desiredCamPos, 1 - Math.exp(-soloPosRate * rawDt));
        _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-soloLookRate * rawDt));
        if (soloFallFocus > 0.02) {
          const yTrack = (1 - Math.exp(-28 * rawDt)) * soloFallFocus;
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, _desiredCamPos.y, yTrack);
          _duelLookAt.y = THREE.MathUtils.lerp(_duelLookAt.y, _desiredLookAt.y, yTrack);
        }
        camera.lookAt(_duelLookAt);
        controls.target.copy(_duelLookAt);
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, rawDt);
          camera.updateProjectionMatrix();
        }
        renderSceneSingle(camera, w, h);
      }
      const listenerCam = isSplitScreen ? slots[0].cam : camera;
      listenerCam.updateMatrixWorld();
      listenerCam.getWorldDirection(_camForward);
      _camRight.crossVectors(_camForward, listenerCam.up);
      if (_camRight.lengthSq() < 1e-5) _camRight.set(1, 0, 0);
      else _camRight.normalize();
      const camInvDt = rawDt > 1e-4 ? 1 / rawDt : 0;
      const listVx = prevCamReady ? (listenerCam.position.x - prevCamPos.x) * camInvDt : 0;
      const listVy = prevCamReady ? (listenerCam.position.y - prevCamPos.y) * camInvDt : 0;
      const listVz = prevCamReady ? (listenerCam.position.z - prevCamPos.z) * camInvDt : 0;
      prevCamPos.copy(listenerCam.position);
      prevCamReady = true;
      soundEngine.setListenerTransform(
        listenerCam.position.x,
        listenerCam.position.y,
        listenerCam.position.z,
        _camForward.x,
        _camForward.y,
        _camForward.z,
        _camRight.x,
        _camRight.y,
        _camRight.z,
        listVx,
        listVy,
        listVz
      );
      const primSlot = slots[localPrimIdx] ?? slots[0];
      prevPlayerX = primSlot.renderX;
      prevPlayerZ = primSlot.renderZ;
      prevPlayerY = primSlot.renderLift;
      if (clashBannerTimer > 0) {
        clashBannerTimer -= rawDt;
        if (clashBannerTimer <= 0) clashBannerText = null;
      }
      hudEmitTimer += rawDt;
      if (p.onDuelSnapshot && hudEmitTimer >= 0.08) {
        hudEmitTimer = 0;
        const buildFighterHud = (s) => {
          const specialInRange = s.element === "earth" ? s.earth.hasSpecialSourceNearby(
            s.sim.pos.x,
            s.sim.pos.z,
            isCombat ? slots[s.focusedTargetSlot]?.earth : void 0
          ) : s.element === "fire" ? s.fire.hasSpecialSourceNearby(
            s.sim.pos.x,
            s.sim.pos.z,
            slots[0].fire,
            isCombat ? slots[s.focusedTargetSlot]?.fire : void 0
          ) : s.element === "water" ? s.water.hasSpecialSourceNearby(s.sim.pos.x, s.sim.pos.z, slots[0].water) : false;
          const pNum = s.control === "p1" ? 1 : s.control === "p2" ? 2 : s.control === "p3" ? 3 : 4;
          const refRide = s.control !== "ai" && s.control !== "remote" ? p.playerInputsRef?.current?.[pNum]?.rideMode : void 0;
          const curRide = isWifiJoiner ? wifiPuppetRideModes[s.index] : s.control === "remote" ? s.remoteRideMode : s.gpRideMode !== "none" ? s.gpRideMode : s.control === "p1" && !isMultiplayer ? p.rideMode : s.control === "p2" && p2KbRideMode !== "none" ? p2KbRideMode : refRide ?? "none";
          const fTgt = slots[s.focusedTargetSlot];
          const trappedElHud = isWifiJoiner ? wifiPuppetTrappedBy[s.index] : activeTrapOut.stage === "trapped" && activeTrapOut.victimSlot === s.index ? activeTrapOut.trapElement : null;
          const trapBreakHud = isWifiJoiner ? wifiPuppetTrapBreak[s.index] : activeTrapOut.stage === "trapped" && activeTrapOut.victimSlot === s.index ? activeTrapOut.victimBreakProgress : 0;
          return {
            slotIndex: s.index,
            label: s.label,
            team: s.team,
            control: s.control,
            hp: Math.round(s.sim.combat.hp),
            maxHp: s.sim.combat.maxHp,
            energy: Math.round(s.sim.combat.energy),
            maxEnergy: s.sim.combat.maxEnergy,
            element: s.element,
            charging: s.sim.chargingType !== null || s.isChargingThisFrame,
            chargeLevel: s.sim.chargeLevel,
            chargeType: s.sim.chargingType,
            activeAttack: s.sim.activeAttack,
            activeMeleeKind: s.sim.meleeKind,
            meleeComboStep: s.sim.meleeComboStep,
            rideMode: curRide,
            state: s.sim.combat.reaction,
            ko: s.sim.combat.ko,
            specialActive: s.element !== "air" && s.sim.specialPoseTimer > 0,
            specialCooldown: s.sim.specialCooldown,
            specialInRange,
            trapCooldown: trapSys.getSlotCooldown(s.index),
            trappedByElement: trappedElHud,
            trapBreakProgress: trapBreakHud,
            focusedTargetSlot: s.focusedTargetSlot,
            focusedTargetLabel: fTgt ? `${fTgt.label} (${fTgt.element})` : void 0
          };
        };
        const activeFightersHud = slots.filter((s) => s.active).map(buildFighterHud);
        const koDone = koMoment.active && koMoment.elapsed >= koMoment.duration || isWifiJoiner && matchWinner !== null && !koMoment.active;
        const koInProgress = koMoment.active && koMoment.elapsed < koMoment.duration;
        const localTeam = slots[localPrimIdx]?.team ?? "A";
        const finalWinner = isTeamMatch ? matchWinner && koDone ? isFreeForAllMatch() ? matchWinner === "A" ? "player" : "enemy" : matchWinner === localTeam ? "player" : "enemy" : null : isCombat && koDone ? koMoment.winner : null;
        const pHud = buildFighterHud(slots[localPrimIdx] ?? slots[0]);
        const e1Slot = slots[(slots[localPrimIdx] ?? slots[0]).focusedTargetSlot] ?? slots[localPrimIdx === 0 ? 1 : 0];
        const eHud = buildFighterHud(e1Slot);
        const secSlot = isEndless && slots[2].active ? slots[2] : null;
        p.onDuelSnapshot({
          player: pHud,
          enemy: eHud,
          secondaryEnemy: secSlot ? buildFighterHud(secSlot) : null,
          fighters: activeFightersHud,
          activeFighterCount,
          roundScoreA,
          roundScoreB,
          currentRound,
          totalRounds,
          roundWinner,
          matchWinner: isTeamMatch && koDone ? matchWinner : null,
          winner: finalWinner,
          winnerLabel: koDone ? matchWinnerLabel : void 0,
          isFreeForAll: isFreeForAllMatch(),
          timeRemainingSec: cfg?.timeLimitSec && cfg.timeLimitSec > 0 ? Math.ceil(roundTimeRemaining) : void 0,
          koPhaseActive: isCombat && koInProgress,
          koWinner: koMoment.active ? koMoment.winner : null,
          endlessKills: isEndless ? endlessKills : void 0,
          endlessWave: isEndless ? endlessWave : void 0,
          endlessDualWave: isEndless ? slots[2].active : false,
          clashText: clashBannerText,
          trapCutsceneActive: isWifiJoiner ? wifiPuppetTrapCutscene : activeTrapOut.cameraFocus.active
        });
      }
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }
    tick();
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      unsubHostSnap();
      unsubNetEvents();
      const winObj = window;
      if (winObj.KinesisGame?.getSnapshot === buildGameSnapshot) {
        delete winObj.KinesisGame;
      }
      if (p2RideTimer !== null) window.clearTimeout(p2RideTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearHeldKeyboardInputs);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      window.removeEventListener("pointermove", onCanvasPointerMove);
      window.removeEventListener("pointerup", onCanvasPointerUp);
      window.removeEventListener("pointercancel", onCanvasPointerUp);
      controls.dispose();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      for (let i = 0; i < MAX_FIGHTERS; i++) {
        slots[i].rig.dispose();
        slots[i].earth.dispose();
        slots[i].fire.dispose();
        slots[i].air.dispose();
        slots[i].water.dispose();
        slots[i].shadowMat.dispose();
      }
      combatVfx.dispose();
      trapSys.dispose();
      skyAtmosphere.dispose();
      arenaEnv.dispose();
      curbGeo.dispose();
      curbMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      contactShadowGeo.dispose();
      contactShadowTex.dispose();
      focusReticleGeo.dispose();
      focusReticleMat.dispose();
      postEffects.dispose();
      unsubAudioUnlock();
      soundEngine.stopAll();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);
  return /* @__PURE__ */ jsxs("div", { className: "relative w-full h-full", children: [
    /* @__PURE__ */ jsx("div", { ref: mountRef, className: "w-full h-full" }),
    contextLost && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-[#14171d] text-[#f3f1ed] p-6", children: /* @__PURE__ */ jsxs("div", { className: "max-w-sm text-center space-y-2", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-display text-lg font-semibold", children: "3D Viewport Suspended" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-white/70", children: "The graphics context was interrupted by the browser. Reload or restore the window to resume rendering." })
    ] }) })
  ] });
};
export {
  Viewport3D
};
