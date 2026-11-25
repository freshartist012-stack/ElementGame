import { sfxFrame, sfxHits } from "../audio/Sfx.js";
import { mpFrame, mpRemoteOut } from "../network/MpRuntime.js";
import { jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import * as THREE from "../../vendor/three.js";
import { OrbitControls } from "../../vendor/three-orbit-controls.js";
import { RoomEnvironment } from "../../vendor/three-room-environment.js";
import { AirbendingSystem } from "../three/airbending.js";
import {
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
} from "../three/combatPhysics";
import { EarthbendingSystem } from "../three/earthbending.js";
import { FirebendingSystem } from "../three/firebending.js";
import { applyJointAngles, createHumanRig } from "../three/humanModel.js";
import {
  applyAttackOverlay,
  applyChargePose,
  applyCombatReactionPose,
  applyDodgePose,
  applyDoubleJumpFlipPose,
  applyMeleeComboPose,
  applySpecialPose,
  applyTrapCastPose,
  applyTrappedVictimPose,
  computeGaitMetrics,
  computeLocomotionPose,
  getAttackDuration,
  getMeleeStepDuration,
  getMeleeStrikeMeta,
  NEUTRAL_POSE
} from "../three/poses";
import { createContactShadowTexture, createStudioFloorTexture } from "../three/textures.js";
import { TrapSystem } from "../three/trapSystem.js";
import { WaterbendingSystem } from "../three/waterbending.js";
const ALL_ELEMENTS = ["earth", "fire", "air", "water"];
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _enemyMoveDir = new THREE.Vector3();
const _enemy2MoveDir = new THREE.Vector3();
const _dirToEnemy = new THREE.Vector3();
const _shoulderRight = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _duelLookAt = new THREE.Vector3(0, 1, 0);
const _playerCenter = new THREE.Vector3();
const _enemyCenter = new THREE.Vector3();
const _playerAimTarget = new THREE.Vector3();
const _enemyAimTarget = new THREE.Vector3();
const _enemy2AimTarget = new THREE.Vector3();
const _dodgeDirTmp = new THREE.Vector3();
const _dodgeLatTmp = new THREE.Vector3();
const _limbCurTmp = new THREE.Vector3();
const _limbAuxTmp = new THREE.Vector3();
const _camUpTmp = new THREE.Vector3(0, 1, 0);
const _soloForwardTmp = new THREE.Vector3();
const _solidWallsScratch = [];
const _playerTrapWallsScratch = [];
const _enemyTrapWallsScratch = [];
const _incomingThreatOffenses = [];
const _incomingThreatOffenses2 = [];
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
function stepHumanJoints(current, vel, target, baseFreq, dt, isCrispCombat) {
  const stepDt = Math.min(dt, 0.025);
  for (let i = 0; i < ANGLE_KEYS.length; i++) {
    const k = ANGLE_KEYS[i];
    let freqScale = 1;
    let zeta = isCrispCombat ? 0.94 : 0.88;
    if (k === "spinePitch" || k === "spineYaw" || k === "spineRoll") {
      freqScale = isCrispCombat ? 0.88 : 0.78;
      zeta = isCrispCombat ? 0.88 : 0.8;
    } else if (k === "neckPitch" || k === "neckYaw") {
      freqScale = isCrispCombat ? 0.9 : 0.82;
      zeta = isCrispCombat ? 0.9 : 0.84;
    } else if (k === "leftShoulderPitch" || k === "leftShoulderRoll" || k === "leftShoulderYaw" || k === "rightShoulderPitch" || k === "rightShoulderRoll" || k === "rightShoulderYaw") {
      freqScale = isCrispCombat ? 0.98 : 0.92;
      zeta = isCrispCombat ? 0.9 : 0.82;
    } else if (k === "leftElbow" || k === "rightElbow" || k === "fingerCurl") {
      freqScale = isCrispCombat ? 1.06 : 1.02;
      zeta = isCrispCombat ? 0.88 : 0.77;
    } else {
      freqScale = 1.15;
      zeta = 0.96;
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
    heading,
    gaitPhase: 0,
    smoothedMag: 0,
    smoothedHeadingVel: 0,
    prevSpeedMs: 0,
    accelLean: 0,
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
    chargingType: null,
    chargeElapsed: 0,
    chargeLevel: 0,
    specialCooldown: 0,
    specialPoseTimer: 0,
    meleeKind: null,
    meleeComboStep: 0,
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
  f.chargingType = null;
  f.chargeElapsed = 0;
  f.chargeLevel = 0;
  f.specialCooldown = 0;
  f.specialPoseTimer = 0;
  f.meleeKind = null;
  f.meleeComboStep = 0;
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
  cameraMode = "cinematic",
  graphicsQuality = "high",
  element,
  enemyElement,
  difficulty = 1,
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
  resetNonce,
  onCombinedAnalogChange,
  onAttackTriggered,
  onMeleeVisual,
  onChargeVisual,
  onExitRockRide,
  onDuelSnapshot
}) => {
  const mountRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const propsRef = useRef({
    mode,
    paused,
    cameraMode,
    graphicsQuality,
    element,
    enemyElement,
    difficulty,
    analogStick,
    rideMode,
    ascendHeld,
    descendHeld,
    onCombinedAnalogChange,
    onAttackTriggered,
    onMeleeVisual,
    onChargeVisual,
    onExitRockRide,
    onDuelSnapshot
  });
  propsRef.current = {
    mode,
    paused,
    cameraMode,
    graphicsQuality,
    element,
    enemyElement,
    difficulty,
    analogStick,
    rideMode,
    ascendHeld,
    descendHeld,
    onCombinedAnalogChange,
    onAttackTriggered,
    onMeleeVisual,
    onChargeVisual,
    onExitRockRide,
    onDuelSnapshot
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
  const resetRequestedRef = useRef(false);
  const prevResetNonceRef = useRef(resetNonce);
  if (resetNonce !== prevResetNonceRef.current) {
    prevResetNonceRef.current = resetNonce;
    resetRequestedRef.current = true;
  }
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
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
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance"
    });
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
    const handleContextLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    const scene = new THREE.Scene();
    const bgHex = 1778740;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 46e-4);
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(46, aspect, 0.1, 420);
    camera.position.set(-4.2, 2.2, 5.2);
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI * 0.82;
    controls.minPolarAngle = 0.08;
    controls.enablePan = false;
    controls.update();
    let duelCamYawOffset = 0;
    let duelCamPitchOffset = 0;
    let dragPointerId = null;
    let dragLastX = 0;
    let dragLastY = 0;
    const onCanvasPointerDown = (e) => {
      if (propsRef.current.mode === "solo") return;
      dragPointerId = e.pointerId;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
    };
    const onCanvasPointerMove = (e) => {
      if (propsRef.current.mode === "solo" || dragPointerId !== e.pointerId) return;
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      duelCamYawOffset = THREE.MathUtils.clamp(duelCamYawOffset - dx * 55e-4, -1.05, 1.05);
      duelCamPitchOffset = THREE.MathUtils.clamp(duelCamPitchOffset + dy * 4e-3, -0.55, 0.85);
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
    keyLight.shadow.camera.far = 110;
    const d = 28;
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
    const skyGeo = new THREE.SphereGeometry(260, 32, 20);
    const skyPos = skyGeo.attributes.position;
    const skyColors = new Float32Array(skyPos.count * 3);
    const cBottom = new THREE.Color(1778480);
    const cHorizon = new THREE.Color(2965338);
    const cMid = new THREE.Color(1714242);
    const cZenith = new THREE.Color(725536);
    const cTmp = new THREE.Color();
    for (let i = 0; i < skyPos.count; i++) {
      const ny = THREE.MathUtils.clamp(skyPos.getY(i) / 260, -1, 1);
      if (ny < 0) {
        cTmp.copy(cHorizon).lerp(cBottom, Math.min(1, -ny * 2.5));
      } else if (ny < 0.28) {
        cTmp.copy(cHorizon).lerp(cMid, ny / 0.28);
      } else {
        cTmp.copy(cMid).lerp(cZenith, (ny - 0.28) / 0.72);
      }
      skyColors[i * 3] = cTmp.r;
      skyColors[i * 3 + 1] = cTmp.g;
      skyColors[i * 3 + 2] = cTmp.b;
    }
    skyGeo.setAttribute("color", new THREE.BufferAttribute(skyColors, 3));
    const skyMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);
    const cloudGroup = new THREE.Group();
    const cloudGeoA = new THREE.TorusGeometry(82, 5.2, 6, 48);
    cloudGeoA.rotateX(Math.PI / 2);
    const cloudGeoB = new THREE.TorusGeometry(108, 6.8, 6, 48);
    cloudGeoB.rotateX(Math.PI / 2);
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 7112621,
      transparent: true,
      opacity: 0.085,
      fog: false,
      depthWrite: false
    });
    const cloudRingA = new THREE.Mesh(cloudGeoA, cloudMat);
    cloudRingA.position.y = 32;
    cloudRingA.scale.set(1, 0.28, 1);
    const cloudRingB = new THREE.Mesh(cloudGeoB, cloudMat);
    cloudRingB.position.y = 46;
    cloudRingB.scale.set(1, 0.24, 1);
    cloudGroup.add(cloudRingA, cloudRingB);
    scene.add(cloudGroup);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTex = createStudioFloorTexture(maxAniso);
    const floorGeo = new THREE.CircleGeometry(145, 72);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.86,
      metalness: 0.05
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    const curbGeo = new THREE.TorusGeometry(30.5, 0.25, 8, 72);
    curbGeo.rotateX(Math.PI / 2);
    const curbMat = new THREE.MeshStandardMaterial({
      color: 3488840,
      roughness: 0.9,
      metalness: 0.08
    });
    const curbMesh = new THREE.Mesh(curbGeo, curbMat);
    curbMesh.scale.set(1, 0.35, 1);
    curbMesh.position.y = 0.03;
    curbMesh.receiveShadow = true;
    scene.add(curbMesh);
    const monolithGeo = new THREE.CylinderGeometry(1.8, 3.6, 1, 6, 2);
    monolithGeo.translate(0, 0.5, 0);
    const monolithMat = new THREE.MeshStandardMaterial({
      color: 2502978,
      roughness: 0.92,
      metalness: 0.05,
      flatShading: true
    });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + 0.14;
      const dist = 52 + i % 3 * 14;
      const h = 12 + i % 4 * 6;
      const w = 1.4 + i % 3 * 0.7;
      const pillar = new THREE.Mesh(monolithGeo, monolithMat);
      pillar.position.set(Math.cos(a) * dist, -0.1, Math.sin(a) * dist);
      pillar.scale.set(w, h, w * 0.9);
      pillar.rotation.y = a * 1.7;
      scene.add(pillar);
    }
    const ringMat = new THREE.MeshBasicMaterial({
      color: 13662806,
      transparent: true,
      opacity: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const ringGeos = [];
    [3, 9, 18, 29.8].forEach((r) => {
      const rg = new THREE.RingGeometry(r - 0.025, r + 0.025, 84);
      rg.rotateX(-Math.PI / 2);
      ringGeos.push(rg);
      const rm = new THREE.Mesh(rg, ringMat);
      rm.position.y = 3e-3;
      scene.add(rm);
    });
    const contactShadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(1.15, 1.15);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const pShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65
    });
    const eShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65
    });
    const e2ShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65
    });
    const playerShadow = new THREE.Mesh(contactShadowGeo, pShadowMat);
    playerShadow.position.y = 5e-3;
    const enemyShadow = new THREE.Mesh(contactShadowGeo, eShadowMat);
    enemyShadow.position.y = 5e-3;
    const enemy2Shadow = new THREE.Mesh(contactShadowGeo, e2ShadowMat);
    enemy2Shadow.position.y = 5e-3;
    enemy2Shadow.visible = false;
    scene.add(playerShadow, enemyShadow, enemy2Shadow);
    const playerRig = createHumanRig(maxAniso, false);
    const enemyRig = createHumanRig(maxAniso, true);
    const enemy2Rig = createHumanRig(maxAniso, true);
    enemy2Rig.root.visible = false;
    scene.add(playerRig.root, enemyRig.root, enemy2Rig.root);
    const pEarth = new EarthbendingSystem(isSoftwareGl);
    const pFire = new FirebendingSystem(isSoftwareGl, true);
    const pAir = new AirbendingSystem();
    const pWater = new WaterbendingSystem(isSoftwareGl, true);
    scene.add(pEarth.group, pFire.group, pAir.group, pWater.group);
    const eEarth = new EarthbendingSystem(isSoftwareGl);
    const eFire = new FirebendingSystem(isSoftwareGl, false);
    const eAir = new AirbendingSystem();
    const eWater = new WaterbendingSystem(isSoftwareGl, false);
    scene.add(eEarth.group, eFire.group, eAir.group, eWater.group);
    const e2Earth = new EarthbendingSystem(isSoftwareGl);
    const e2Fire = new FirebendingSystem(isSoftwareGl, false);
    const e2Air = new AirbendingSystem();
    const e2Water = new WaterbendingSystem(isSoftwareGl, false);
    scene.add(e2Earth.group, e2Fire.group, e2Air.group, e2Water.group);
    const combatVfx = new CombatVfxSystem(isSoftwareGl);
    scene.add(combatVfx.group);
    const trapSys = new TrapSystem(isSoftwareGl);
    scene.add(trapSys.group);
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
      scene.environment = !isSoftwareGl && q !== "low" ? envTex : null;
      cloudGroup.visible = q !== "low";
      combatVfx.setDensity(q === "low" ? 0.42 : q === "medium" ? 0.72 : 1);
    };
    applyGraphicsQuality(propsRef.current.graphicsQuality ?? "high");
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    const getBendingSystem = (slot, el) => {
      if (slot === true || slot === "player") {
        return el === "fire" ? pFire : el === "air" ? pAir : el === "water" ? pWater : pEarth;
      }
      if (slot === "enemy2") {
        return el === "fire" ? e2Fire : el === "air" ? e2Air : el === "water" ? e2Water : e2Earth;
      }
      return el === "fire" ? eFire : el === "air" ? eAir : el === "water" ? eWater : eEarth;
    };
    const keys = {};
    const keyChargeHold = {
      code: null,
      type: null,
      startMs: 0
    };
    const codeToAttack = (code) => {
      if (code === "KeyQ") return "hand1";
      if (code === "KeyE") return "hand2";
      if (code === "KeyZ") return "leg1";
      if (code === "KeyX") return "leg2";
      return null;
    };
    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (propsRef.current.paused) return;
      keys[e.code] = true;
      if (e.repeat) return;
      const isFlyingNow = propsRef.current.rideMode === "special" && (propsRef.current.element === "fire" || propsRef.current.element === "air");
      if (e.code === "Space") {
        e.preventDefault();
        if (!isFlyingNow) {
          jumpQueuedRef.current += 1;
        }
      } else if (e.code === "KeyC") {
        dodgeQueuedRef.current = -1;
      } else if (e.code === "KeyV") {
        dodgeQueuedRef.current = 1;
      } else if (e.code === "KeyG") {
        if (propsRef.current.element !== "air") {
          specialQueuedRef.current += 1;
        }
      } else if (e.code === "KeyB") {
        trapQueuedRef.current += 1;
      } else if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
        dodgeQueuedRef.current = keys["KeyA"] || keys["ArrowLeft"] ? -1 : 1;
      } else {
        const atk = codeToAttack(e.code);
        if (atk) {
          keyChargeHold.code = e.code;
          keyChargeHold.type = atk;
          keyChargeHold.startMs = performance.now();
          pendingChargeBeginRef.current = { type: atk, nonce: -1 };
        }
      }
    };
    const onKeyUp = (e) => {
      keys[e.code] = false;
      if (keyChargeHold.code === e.code && keyChargeHold.type) {
        if (!propsRef.current.paused) {
          const heldSec = (performance.now() - keyChargeHold.startMs) / 1e3;
          const maxHold = getMaxChargeHoldSeconds(propsRef.current.element, keyChargeHold.type);
          const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / maxHold);
          queuedAttackRef.current = { type: keyChargeHold.type, charge };
        }
        pendingChargeBeginRef.current = { type: null, nonce: -1 };
        keyChargeHold.code = null;
        keyChargeHold.type = null;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    const initInCombat = propsRef.current.mode !== "solo";
    const player = createFighterSim(initInCombat ? -3.4 : 0, initInCombat ? 2.8 : 0, initInCombat ? Math.atan2(6.8, -5.6) : 0);
    const enemy = createFighterSim(3.4, -2.8, Math.atan2(-6.8, 5.6));
    const enemy2 = createFighterSim(-3.4, -5.2, 0);
    const ai = new EnemyAIController();
    const ai2 = new EnemyAIController();
    let lastMode = propsRef.current.mode;
    let lastElement = propsRef.current.element;
    let lastEnemyElement = propsRef.current.enemyElement;
    let activeEnemy1Element = propsRef.current.enemyElement;
    let activeEnemy2Element = "water";
    playerRig.setElement(lastElement);
    enemyRig.setElement(activeEnemy1Element);
    enemy2Rig.setElement(activeEnemy2Element);
    let enemy2Active = false;
    let endlessWave = 1;
    let endlessKills = 0;
    let endlessWaveDifficulty = 1;
    let enemy1KoCounted = false;
    let enemy2KoCounted = false;
    let enemy1DespawnTimer = 0;
    let enemy2DespawnTimer = 0;
    let endlessNextWaveTimer = 0;
    let endlessKoSlowTimer = 0;
    const koMoment = {
      active: false,
      winner: null,
      elapsed: 0,
      duration: 2.05,
      focusEnemy2: false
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
    let prevPlayerX = player.pos.x;
    let prevPlayerZ = player.pos.z;
    let hitStopTimer = 0;
    let cameraShake = 0;
    let clashBannerText = null;
    let clashBannerTimer = 0;
    let hudEmitTimer = 0;
    let lastReportedX = 0;
    let lastReportedY = 0;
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
    const applyEnemyDiffTuning = (f, diffVal, isEndlessDualPartner = false) => {
      const scaledHp = Math.round(
        (isEndlessDualPartner ? 210 : 250) * THREE.MathUtils.clamp(0.92 + Math.max(0, diffVal - 0.85) * 0.42, 0.85, 1.75)
      );
      f.combat.maxHp = scaledHp;
      f.combat.hp = scaledHp;
    };
    const spawnEndlessWave = (waveNum, initial) => {
      endlessWave = waveNum;
      const isDual = waveNum >= 3 && (waveNum % 2 === 1 || waveNum >= 6);
      endlessWaveDifficulty = 0.94 + (waveNum - 1) * 0.14;
      const baseAngle = initial ? -Math.atan2(3.4, -2.8) + Math.PI : Math.random() * Math.PI * 2;
      const el1 = ALL_ELEMENTS[(waveNum - 1 + Math.floor(Math.random() * 2)) % ALL_ELEMENTS.length];
      activeEnemy1Element = el1;
      enemyRig.setElement(el1);
      const spawnR1 = initial ? 4.4 : 11.5;
      const sx1 = THREE.MathUtils.clamp(player.pos.x + Math.cos(baseAngle) * spawnR1, -24, 24);
      const sz1 = THREE.MathUtils.clamp(player.pos.z + Math.sin(baseAngle) * spawnR1, -24, 24);
      resetFighterSim(enemy, sx1, sz1, Math.atan2(player.pos.x - sx1, player.pos.z - sz1));
      applyEnemyDiffTuning(enemy, endlessWaveDifficulty, isDual);
      ai.reset();
      eEarth.clearAll();
      eFire.clearAll();
      eAir.clearAll();
      eWater.clearAll();
      enemy1KoCounted = false;
      enemy1DespawnTimer = 0;
      enemy2Active = isDual;
      if (isDual) {
        const el2 = ALL_ELEMENTS[(ALL_ELEMENTS.indexOf(el1) + 1 + waveNum % 2) % ALL_ELEMENTS.length];
        activeEnemy2Element = el2;
        enemy2Rig.setElement(el2);
        const angle2 = baseAngle + 2.35;
        const sx2 = THREE.MathUtils.clamp(player.pos.x + Math.cos(angle2) * 12.2, -24, 24);
        const sz2 = THREE.MathUtils.clamp(player.pos.z + Math.sin(angle2) * 12.2, -24, 24);
        resetFighterSim(enemy2, sx2, sz2, Math.atan2(player.pos.x - sx2, player.pos.z - sz2));
        applyEnemyDiffTuning(enemy2, endlessWaveDifficulty, true);
        ai2.reset();
        e2Earth.clearAll();
        e2Fire.clearAll();
        e2Air.clearAll();
        e2Water.clearAll();
        enemy2KoCounted = false;
        enemy2DespawnTimer = 0;
        enemy2Rig.root.visible = true;
        enemy2Shadow.visible = true;
      } else {
        enemy2.combat.ko = true;
        enemy2.combat.hp = 0;
        enemy2KoCounted = true;
        enemy2Rig.root.visible = false;
        enemy2Shadow.visible = false;
      }
      if (!initial) {
        player.combat.hp = Math.min(player.combat.maxHp, player.combat.hp + 55);
        player.combat.energy = player.combat.maxEnergy;
        player.combat.invulnAge = Math.max(player.combat.invulnAge, 0.9);
        combatVfx.spawnShockRing(player.pos.x, Math.max(0.1, player.jumpY + 0.15), player.pos.z, 3718648, 2.2);
        clashBannerText = isDual ? `WAVE ${waveNum} · 2v1 ASSAULT!` : `WAVE ${waveNum}`;
        clashBannerTimer = 1.65;
      }
    };
    const triggerReset = (targetMode) => {
      const combat = targetMode !== "solo";
      resetFighterSim(player, combat ? -3.4 : 0, combat ? 2.8 : 0, combat ? Math.atan2(6.8, -5.6) : 0);
      resetFighterSim(enemy, 3.4, -2.8, Math.atan2(-6.8, 5.6));
      resetFighterSim(enemy2, -3.4, -5.2, 0);
      ai.reset();
      ai2.reset();
      pEarth.clearAll();
      pFire.clearAll();
      pAir.clearAll();
      pWater.clearAll();
      eEarth.clearAll();
      eFire.clearAll();
      eAir.clearAll();
      eWater.clearAll();
      e2Earth.clearAll();
      e2Fire.clearAll();
      e2Air.clearAll();
      e2Water.clearAll();
      trapSys.clear();
      prevPlayerX = player.pos.x;
      prevPlayerZ = player.pos.z;
      prevPlayerY = 0;
      duelCamYawOffset = 0;
      duelCamPitchOffset = 0;
      hitStopTimer = 0;
      cameraShake = 0;
      clashBannerText = null;
      clashBannerTimer = 0;
      koMoment.active = false;
      koMoment.winner = null;
      koMoment.elapsed = 0;
      koMoment.focusEnemy2 = false;
      closeCallMoment.active = false;
      closeCallMoment.elapsed = 0;
      closeCallCooldown = 0;
      endlessKoSlowTimer = 0;
      endlessNextWaveTimer = 0;
      enemy1KoCounted = false;
      enemy2KoCounted = false;
      enemy1DespawnTimer = 0;
      enemy2DespawnTimer = 0;
      if (targetMode === "endless") {
        endlessKills = 0;
        spawnEndlessWave(1, true);
      } else {
        enemy2Active = false;
        enemy2Rig.root.visible = false;
        enemy2Shadow.visible = false;
        activeEnemy1Element = propsRef.current.enemyElement;
        enemyRig.setElement(activeEnemy1Element);
        if (targetMode === "arcade") {
          applyEnemyDiffTuning(enemy, propsRef.current.difficulty ?? 1, false);
        }
      }
      if (!combat) {
        controls.target.set(0, 0.95, 0);
        camera.position.set(1.85, 1.55, 3.65);
      } else {
        _duelLookAt.set(0.3, 0.95, -0.3);
        camera.position.set(-4.6, 2.15, 4.4);
      }
    };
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
    function updateFighterStep(f, rig, el, isPlayer, worldMoveDir, moveMag, wantsDodgeDir, rideModeVal, wantsJump, wantsAscend, wantsDescend, wantsAttack, wantsMelee, wantsSpecial, chargingType, isDuel, opponentPos, opponentAirY, opponentHeading, opponentCombat, aimTarget, earthSys, fireSys, airSys, waterSys, trapOut, dt) {
      const side = isPlayer ? "player" : "enemy";
      const isTrappedVictim = trapOut !== null && trapOut.victimHeld && trapOut.victimSide === side;
      const isTrapCaster = trapOut !== null && trapOut.casterSide === side && (trapOut.stage === "charging_bolt" || trapOut.stage === "post_hit_open" || trapOut.stage === "trapped");
      const isTrapCasterPose = isTrapCaster || trapOut !== null && trapOut.casterSide === side && trapOut.stage === "projectile";
      const hardIncapacitated = f.combat.ko || f.combat.reaction === "launched" || f.combat.reaction === "knockdown" || f.combat.reaction === "getup" || isTrappedVictim || isTrapCaster;
      const incapacitated = hardIncapacitated || f.combat.reaction === "hitstun";
      if (f.dodgeCooldown > 0) f.dodgeCooldown = Math.max(0, f.dodgeCooldown - dt);
      if (f.specialCooldown > 0) f.specialCooldown = Math.max(0, f.specialCooldown - dt);
      if (f.specialPoseTimer > 0) f.specialPoseTimer = Math.max(0, f.specialPoseTimer - dt);
      const isSpecialFlight = rideModeVal === "special" && !hardIncapacitated;
      if (f.combat.reaction === "none") {
        f.combat.wasInFlight = f.wasSpecialFlight || isSpecialFlight;
      }
      if (isDuel && !f.combat.ko && f.combat.reaction === "none" && !isTrappedVictim && !f.dodgeActive && !f.flipActive && (isTrapCasterPose || chargingType !== null || wantsAttack !== null || wantsMelee !== null || wantsSpecial || f.activeAttack !== null || f.meleeKind !== null)) {
        const desiredAim = Math.atan2(opponentPos.x - f.pos.x, opponentPos.z - f.pos.z);
        if (isTrapCasterPose || wantsAttack !== null || wantsMelee !== null || wantsSpecial || chargingType !== null) {
          f.heading = desiredAim;
        } else {
          f.heading += shortestAngleDiff(f.heading, desiredAim) * (1 - Math.exp(-15 * dt));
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
          _dodgeLatTmp.copy(_camRight);
        }
        f.dodgeActive = true;
        f.dodgeDir = wantsDodgeDir;
        f.dodgeElapsed = 0;
        f.dodgeCooldown = 0.38;
        f.dodgeMoveVec.copy(_dodgeLatTmp).multiplyScalar(wantsDodgeDir);
        f.chargingType = null;
        f.chargeElapsed = 0;
        f.chargeLevel = 0;
        f.activeAttack = null;
        f.meleeKind = null;
        f.bufferedMelee = null;
        f.combat.invulnAge = Math.max(f.combat.invulnAge, 0.28);
        if (isDuel && f.combat.energy >= 6) {
          f.combat.energy = Math.max(0, f.combat.energy - 6);
        }
        combatVfx.spawnShockRing(f.pos.x, Math.max(0.05, Math.max(f.jumpY, f.flightAlt, f.currentRideLift) + 0.1), f.pos.z, 12248829, 1.35);
        combatVfx.spawnSparks(f.pos.x, Math.max(0.15, Math.max(f.jumpY, f.flightAlt, f.currentRideLift) + 0.3), f.pos.z, 14742270, 5, 3.6);
      }
      if (f.dodgeActive) {
        f.dodgeElapsed += dt;
        if (f.dodgeElapsed >= 0.32) {
          f.dodgeActive = false;
          f.dodgeElapsed = 0;
        }
      }
      if (incapacitated || f.dodgeActive) {
        f.chargingType = null;
        f.chargeElapsed = 0;
        f.chargeLevel = 0;
      } else if (chargingType !== null) {
        if (f.chargingType !== chargingType) {
          f.chargingType = chargingType;
          f.chargeElapsed = 0;
        }
        const maxHold = getMaxChargeHoldSeconds(el, chargingType);
        const baseCost = ATTACK_BASE_ENERGY[chargingType];
        const canAffordExtra = !isDuel || f.combat.energy > baseCost + 1;
        if (canAffordExtra) {
          f.chargeElapsed += dt;
          if (isDuel) {
            const drain = MAX_CHARGE_EXTRA_ENERGY / maxHold * dt;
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
      if (wantsAttack && !incapacitated && !f.dodgeActive) {
        const baseCost = ATTACK_BASE_ENERGY[wantsAttack.type];
        if (!isDuel || f.combat.energy >= baseCost * 0.7) {
          const cVal = Math.max(0, Math.min(1, wantsAttack.charge));
          if (isDuel) {
            f.combat.energy = Math.max(0, f.combat.energy - baseCost);
          }
          f.meleeKind = null;
          f.bufferedMelee = null;
          f.activeAttack = wantsAttack.type;
          f.attackElapsed = 0;
          if (el === "fire") fireSys.trigger(wantsAttack.type, f.pos.x, f.pos.z, f.heading, cVal, curCharAlt);
          else if (el === "air") airSys.trigger(wantsAttack.type, f.pos.x, f.pos.z, f.heading, cVal, curCharAlt);
          else if (el === "water") waterSys.trigger(wantsAttack.type, f.pos.x, f.pos.z, f.heading, cVal, curCharAlt);
          else earthSys.trigger(wantsAttack.type, f.pos.x, f.pos.z, f.heading, cVal, curCharAlt);
          if (isPlayer) propsRef.current.onAttackTriggered?.(wantsAttack.type);
        } else if (isPlayer) {
          clashBannerText = "LOW ENERGY!";
          clashBannerTimer = 0.7;
        }
      }
      if (wantsSpecial && el !== "air" && !incapacitated && !f.dodgeActive && f.specialCooldown <= 0) {
        const specialEnergyCost = 20;
        if (isDuel && f.combat.energy < specialEnergyCost) {
          if (isPlayer) {
            clashBannerText = "LOW ENERGY!";
            clashBannerTimer = 0.7;
          }
        } else {
          let res;
          if (el === "earth") {
            res = earthSys.triggerSpecialConstructPush(
              f.pos.x,
              curCharAlt,
              f.pos.z,
              f.heading,
              aimTarget,
              isDuel ? isPlayer ? eEarth : pEarth : void 0
            );
          } else if (el === "fire") {
            res = fireSys.triggerSpecialAbsorb(
              f.pos.x,
              curCharAlt,
              f.pos.z,
              f.heading,
              aimTarget,
              pFire,
              isDuel ? isPlayer ? eFire : pFire : void 0
            );
          } else {
            res = waterSys.triggerSpecialTentacles(
              f.pos.x,
              f.pos.z,
              f.heading,
              aimTarget,
              pWater
            );
          }
          if (res.triggered) {
            if (isDuel) {
              f.combat.energy = Math.max(0, f.combat.energy - specialEnergyCost);
            }
            f.meleeKind = null;
            f.bufferedMelee = null;
            f.specialCooldown = 4.2;
            f.specialPoseTimer = el === "earth" ? 0.78 : 0.52;
            cameraShake = Math.max(cameraShake, 0.14);
            if (isPlayer) {
              clashBannerText = el === "earth" ? "CONSTRUCT HURL!" : el === "fire" ? "INFERNO ABSORB!" : "TIDAL TENTACLES!";
              clashBannerTimer = 1;
            }
          } else if (isPlayer && res.reason) {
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
      const beginMeleeStep = (kind, step) => {
        f.meleeKind = kind;
        f.meleeComboStep = step;
        f.meleeElapsed = 0;
        f.meleeDuration = getMeleeStepDuration(el, kind, step);
        f.meleeComboWindow = 0;
        f.meleeHitDone = false;
        f.meleeLimbPrimed = false;
        f.meleeTrailAcc = 0;
        f.bufferedMelee = null;
      };
      if (incapacitated || f.dodgeActive || f.flipActive) {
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
            const nextStep = f.meleeComboWindow > 0 ? (f.meleeComboStep + 1) % 3 : 0;
            beginMeleeStep(wantsMelee, nextStep);
          } else if (f.meleeElapsed >= f.meleeDuration * 0.24) {
            f.bufferedMelee = wantsMelee;
          }
        }
        if (f.meleeKind) {
          f.meleeElapsed += dt;
          if (f.meleeElapsed >= f.meleeDuration) {
            if (f.bufferedMelee) {
              beginMeleeStep(f.bufferedMelee, (f.meleeComboStep + 1) % 3);
            } else {
              f.meleeKind = null;
              f.meleeLimbPrimed = false;
              f.meleeComboWindow = 0.52;
            }
          }
        }
      }
      const isNormalRide = rideModeVal === "normal" && !f.isAirborne && !incapacitated && !f.dodgeActive && (!isDuel || f.combat.energy > 2);
      if (rideModeVal === "normal" && isDuel && f.combat.energy <= 2 && isPlayer) {
        propsRef.current.onExitRockRide?.();
      }
      const isRidingVisual = isNormalRide || isSpecialFlight;
      if (!isDuel && isPlayer) {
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
      const effectiveMoveMag = incapacitated || f.chargingType !== null || f.dodgeActive ? 0 : moveMag;
      if (effectiveMoveMag > 0.05 && worldMoveDir.lengthSq() > 1e-5) {
        const desiredHeading = Math.atan2(worldMoveDir.x, worldMoveDir.z);
        const diff = shortestAngleDiff(f.heading, desiredHeading);
        const maxTurn = THREE.MathUtils.lerp(11.5, 7.6, f.smoothedMag);
        f.heading = f.heading + diff * (1 - Math.exp(-maxTurn * dt));
        turnRate = THREE.MathUtils.clamp(diff, -1, 1);
      }
      f.smoothedHeadingVel = THREE.MathUtils.damp(f.smoothedHeadingVel, turnRate, 9.5, dt);
      const isRootedStrike = f.activeAttack !== null && (el === "earth" && (f.activeAttack === "leg1" || f.activeAttack === "leg2") || (el === "fire" || el === "water") && f.activeAttack === "leg2");
      const scaledInput = incapacitated || f.chargingType !== null || f.dodgeActive ? 0 : isRootedStrike ? effectiveMoveMag * 0.14 : effectiveMoveMag;
      f.smoothedMag = THREE.MathUtils.damp(
        f.smoothedMag,
        scaledInput,
        scaledInput > f.smoothedMag ? 9 : 11,
        dt
      );
      const ignoreOwnRiddenP = el === "earth" && isSpecialFlight && earthSys === pEarth;
      const ignoreOwnRiddenE = el === "earth" && isSpecialFlight && earthSys === eEarth;
      const ignoreOwnRiddenE2 = el === "earth" && isSpecialFlight && earthSys === e2Earth;
      const groundFloorY = Math.max(
        pEarth.getRaisedLandHeightAt(f.pos.x, f.pos.z, f.jumpY, !ignoreOwnRiddenP),
        eEarth.getRaisedLandHeightAt(f.pos.x, f.pos.z, f.jumpY, !ignoreOwnRiddenE),
        e2Earth.getRaisedLandHeightAt(f.pos.x, f.pos.z, f.jumpY, !ignoreOwnRiddenE2)
      );
      if (isSpecialFlight) {
        if (!f.wasSpecialFlight) {
          const curH = Math.max(groundFloorY, f.jumpY, f.currentRideLift);
          f.flightAlt = curH;
          f.flightTakeoffTarget = curH < groundFloorY + 0.95 ? groundFloorY + (el === "earth" ? 1.45 : 1.05) : 0;
          f.flightVy = curH < groundFloorY + 0.85 ? 2.4 : THREE.MathUtils.clamp(f.jumpVy * 0.5, -2.5, 2.5);
          f.jumpY = 0;
          f.jumpVy = 0;
          f.isAirborne = false;
          f.flipActive = false;
          f.wasNormalRide = false;
        }
        if (wantsAscend || wantsDescend) {
          f.flightTakeoffTarget = 0;
        }
        let climbTarget = f.combat.reaction === "hitstun" ? -0.45 : (wantsAscend ? el === "air" ? 6.2 : 5.6 : 0) - (wantsDescend ? 5.4 : 0);
        if (f.combat.reaction === "none" && !wantsAscend && !wantsDescend && f.flightTakeoffTarget > f.flightAlt + 0.02) {
          climbTarget = Math.min(2.8, (f.flightTakeoffTarget - f.flightAlt) * 4.4);
        }
        const minSpecialAlt = groundFloorY + (el === "earth" ? 0.35 : 0.06);
        f.flightVy = THREE.MathUtils.damp(f.flightVy, climbTarget, 8.5, dt);
        const nextAlt = Math.min(36, f.flightAlt + f.flightVy * dt);
        f.flightAlt = nextAlt < minSpecialAlt ? THREE.MathUtils.lerp(nextAlt, minSpecialAlt, Math.min(1, dt * 16)) : nextAlt;
        f.wasSpecialFlight = true;
      } else {
        if (f.wasSpecialFlight) {
          f.jumpY = Math.max(groundFloorY, f.flightAlt);
          f.jumpVy = THREE.MathUtils.clamp(f.flightVy, -4, 2);
          if (f.jumpY > groundFloorY + 0.04) {
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            f.airVelX = Math.sin(f.heading) * Math.min(f.prevSpeedMs, 5.2);
            f.airVelZ = Math.cos(f.heading) * Math.min(f.prevSpeedMs, 5.2);
          }
          f.flightAlt = 0;
          f.flightVy = 0;
          f.flightTakeoffTarget = 0;
          f.wasSpecialFlight = false;
        } else if (f.wasNormalRide && !isNormalRide && !wantsJump) {
          if (f.currentRideLift > groundFloorY + 0.05) {
            f.jumpY = Math.max(f.jumpY, f.currentRideLift);
            f.jumpVy = Math.min(f.jumpVy, 0.25);
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            f.airVelX = Math.sin(f.heading) * Math.min(f.prevSpeedMs, 5.4);
            f.airVelZ = Math.cos(f.heading) * Math.min(f.prevSpeedMs, 5.4);
          }
        }
        f.wasNormalRide = isNormalRide;
        if (wantsJump && !incapacitated) {
          if (!f.isAirborne) {
            f.isAirborne = true;
            f.airJumpsUsed = 0;
            f.flipActive = false;
            f.airVelX = Math.sin(f.heading) * Math.min(f.prevSpeedMs, 5);
            f.airVelZ = Math.cos(f.heading) * Math.min(f.prevSpeedMs, 5);
            if (isNormalRide) {
              f.jumpY = Math.max(groundFloorY, f.currentRideLift);
              f.jumpVy = el === "air" ? 6.5 : el === "water" ? 6.25 : el === "fire" ? 6.1 : 5.9;
              if (isPlayer) propsRef.current.onExitRockRide?.();
            } else {
              f.jumpY = Math.max(f.jumpY, groundFloorY);
              f.jumpVy = el === "air" ? 6.15 : 5.75;
            }
          } else if (f.airJumpsUsed < 1) {
            f.airJumpsUsed = 1;
            f.flipActive = true;
            f.flipElapsed = 0;
            f.activeAttack = null;
            f.chargingType = null;
            f.jumpVy = el === "air" ? 6.95 : 6.45;
            combatVfx.spawnShockRing(f.pos.x, Math.max(0.08, f.jumpY + 0.06), f.pos.z, 10415871, 1.5);
            combatVfx.spawnSparks(f.pos.x, Math.max(0.12, f.jumpY + 0.1), f.pos.z, 14742270, 5, 3);
          }
        }
        if (!f.isAirborne && f.jumpY > groundFloorY + 0.22) {
          f.isAirborne = true;
          f.jumpVy = 0;
          f.airVelX = Math.sin(f.heading) * Math.min(f.prevSpeedMs * 0.85, 4.2);
          f.airVelZ = Math.cos(f.heading) * Math.min(f.prevSpeedMs * 0.85, 4.2);
        }
        if (f.isAirborne && !f.combat.wasLaunched && f.combat.reaction !== "launched") {
          const gUp = el === "air" ? 14 : 15;
          const gDown = el === "air" ? 9.4 : 11.2;
          const termFall = el === "air" ? -8.5 : -10.2;
          f.jumpVy -= (f.jumpVy > 0 ? gUp : gDown) * dt;
          if (f.jumpVy < -4) {
            f.jumpVy = THREE.MathUtils.damp(f.jumpVy, termFall, 1.45, dt);
          }
          f.jumpVy = Math.max(termFall, f.jumpVy);
          f.jumpY += f.jumpVy * dt;
          if (f.jumpY <= groundFloorY) {
            f.jumpY = groundFloorY;
            f.jumpVy = 0;
            f.isAirborne = false;
            f.airJumpsUsed = 0;
            f.flipActive = false;
            f.currentAngles.pelvisPitch = f.currentAngles.pelvisPitch % 360;
            f.landingCompression = 0.88;
          }
        } else if (!f.isAirborne && !incapacitated) {
          f.jumpY = groundFloorY;
        }
      }
      if (f.flipActive) {
        f.flipElapsed += dt;
        if (f.flipElapsed >= 0.56) {
          f.flipActive = false;
          f.flipElapsed = 0;
          f.currentAngles.pelvisPitch = 0;
        }
      }
      f.landingCompression = THREE.MathUtils.damp(f.landingCompression, 0, 10.5, dt);
      const airFactor = f.isAirborne ? Math.min(1, Math.max(0, f.jumpY - Math.max(groundFloorY, f.currentRideLift * 0.5)) / 0.28) : 0;
      f.rockRideBlend = THREE.MathUtils.damp(
        f.rockRideBlend,
        isRidingVisual ? 1 : 0,
        isRidingVisual ? 9.5 : 11,
        dt
      );
      const metrics = computeGaitMetrics(f.smoothedMag, false);
      const maxRideSpeed = isSpecialFlight ? el === "air" ? 9.4 : 8.6 : el === "air" ? 7.8 : el === "water" ? 7.5 : el === "fire" ? 7 : 6.5;
      const minRideSpeed = isSpecialFlight ? 2.9 : el === "air" ? 2.8 : el === "water" ? 2.7 : el === "fire" ? 2.6 : 2.3;
      const rideSpeedMs = f.smoothedMag > 0.03 ? THREE.MathUtils.lerp(minRideSpeed, maxRideSpeed, f.smoothedMag) : 0;
      let speedMs = incapacitated || f.dodgeActive ? 0 : THREE.MathUtils.lerp(metrics.speedMs, rideSpeedMs, f.rockRideBlend);
      const rawAccel = THREE.MathUtils.clamp((speedMs - f.prevSpeedMs) / dt / 6, -2.5, 2.5);
      f.accelLean = THREE.MathUtils.damp(f.accelLean, rawAccel, 8, dt);
      f.prevSpeedMs = speedMs;
      const stepLengthNow = metrics.stepsPerSec > 0.01 ? Math.max(0.32, metrics.speedMs / metrics.stepsPerSec) : 0.6;
      let reactionLift = 0;
      let knockdownBlend = 0;
      let spinYawDeg = 0;
      let dodgeHopLift = 0;
      let attackLift = 0;
      let flightLift = 0;
      let flipPitchDeg = null;
      let trapLiftY = 0;
      if (f.combat.reaction !== "none") {
        const prog = f.combat.reactionDuration > 0 ? Math.min(1, f.combat.reactionAge / f.combat.reactionDuration) : 1;
        const rPose = applyCombatReactionPose(
          f.combat.reaction,
          prog,
          elapsed,
          f.targetAngles,
          f.combat.reactionStyle,
          f.combat.reactionHitLocalX,
          f.combat.reactionHitRelY,
          f.combat.reactionHitLocalZ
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
        spinYawDeg = dodgeRes.spinYawDeg;
        dodgeHopLift = dodgeRes.hopLift;
      } else if (f.flipActive) {
        const fp = Math.min(1, f.flipElapsed / 0.56);
        Object.assign(f.targetAngles, NEUTRAL_POSE);
        const flipRes = applyDoubleJumpFlipPose(fp, f.targetAngles);
        flipPitchDeg = flipRes.flipPitchDeg;
      } else if (f.chargingType !== null) {
        applyChargePose(el, f.chargingType, f.chargeLevel, elapsed, f.targetAngles);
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
            heightAboveGround
          },
          f.targetAngles
        );
        flightLift = loco.verticalLift;
        if (f.specialPoseTimer > 0 && !f.activeAttack && !f.meleeKind) {
          const spDur = el === "earth" ? 0.78 : 0.52;
          applySpecialPose(el, 1 - f.specialPoseTimer / spDur, f.targetAngles);
        }
        if (f.activeAttack) {
          const progress = f.attackElapsed / getAttackDuration(el, f.activeAttack);
          const atkResult = applyAttackOverlay(
            el,
            f.activeAttack,
            progress,
            f.rockRideBlend > 0.3 || f.smoothedMag > 0.08 && !isRootedStrike,
            f.targetAngles
          );
          attackLift = atkResult.verticalLift;
          speedMs += atkResult.forwardSpeedBoost;
          spinYawDeg = atkResult.spinYawDeg;
        } else if (f.meleeKind) {
          const mProg = Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration));
          const keepStance = f.rockRideBlend > 0.35;
          const meta = getMeleeStrikeMeta(el, f.meleeKind, f.meleeComboStep);
          const mRes = applyMeleeComboPose(el, f.meleeKind, f.meleeComboStep, mProg, keepStance, f.targetAngles);
          attackLift = mRes.verticalLift;
          speedMs += mRes.forwardSpeedBoost;
          spinYawDeg = mRes.spinYawDeg;
          if (isDuel && !keepStance && !opponentCombat.ko && mProg >= 0.14 && mProg <= 0.44) {
            const pDx = opponentPos.x - f.pos.x;
            const pDz = opponentPos.z - f.pos.z;
            const pDist = Math.hypot(pDx, pDz);
            const pocketDist = f.meleeKind === "kick" ? 1.05 : 0.86;
            if (pDist > pocketDist && pDist < 2.45 && Math.abs(curCharAlt - opponentAirY) < 1.35) {
              speedMs += meta.stepInSpeed * Math.min(1, (pDist - pocketDist) / 0.5);
            }
          }
        }
      }
      const stepPrevX = f.pos.x;
      const stepPrevZ = f.pos.z;
      if (f.dodgeActive && !incapacitated) {
        const dp = Math.min(1, f.dodgeElapsed / 0.32);
        const dashSpeed = Math.sin(dp * Math.PI) * 9.2 + 1.4;
        f.pos.addScaledVector(f.dodgeMoveVec, dashSpeed * dt);
        f.airVelX = f.dodgeMoveVec.x * dashSpeed * 0.45;
        f.airVelZ = f.dodgeMoveVec.z * dashSpeed * 0.45;
      } else if (f.isAirborne && !isRidingVisual && !incapacitated) {
        f.airVelX = THREE.MathUtils.damp(f.airVelX, 0, 1.05, dt);
        f.airVelZ = THREE.MathUtils.damp(f.airVelZ, 0, 1.05, dt);
        if (effectiveMoveMag > 0.05) {
          const steerTargetX = worldMoveDir.x * (metrics.speedMs * 0.58);
          const steerTargetZ = worldMoveDir.z * (metrics.speedMs * 0.58);
          f.airVelX = THREE.MathUtils.damp(f.airVelX, steerTargetX, 2.4, dt);
          f.airVelZ = THREE.MathUtils.damp(f.airVelZ, steerTargetZ, 2.4, dt);
        }
        const strikeBoost = Math.max(0, speedMs - metrics.speedMs);
        f.pos.x += (f.airVelX + Math.sin(f.heading) * strikeBoost) * dt;
        f.pos.z += (f.airVelZ + Math.cos(f.heading) * strikeBoost) * dt;
      } else {
        f.pos.x += Math.sin(f.heading) * speedMs * dt;
        f.pos.z += Math.cos(f.heading) * speedMs * dt;
        if (!incapacitated) {
          f.airVelX = Math.sin(f.heading) * speedMs;
          f.airVelZ = Math.cos(f.heading) * speedMs;
        }
      }
      const activeBaseHeight = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
      const airHeightRef = { airY: activeBaseHeight };
      const allowEarlyRecover = isPlayer && (wantsJump || wantsDodgeDir !== 0);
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
        if (isPlayer) {
          clashBannerText = "AIR RECOVERY!";
          clashBannerTimer = 0.85;
        }
      } else if (f.combat.reaction === "launched" || f.combat.reaction === "knockdown" || f.combat.reaction === "getup" || f.combat.wasLaunched) {
        f.jumpY = Math.max(groundFloorY, airHeightRef.airY);
        f.jumpVy = f.combat.vel.y;
        f.isAirborne = f.jumpY > groundFloorY + 0.04;
      }
      cameraShake = Math.max(cameraShake, bodyPhys.cameraShake);
      if (!f.isAirborne && !isRidingVisual && !incapacitated && !f.dodgeActive && f.combat.reaction === "none") {
        const movedGroundDist = Math.hypot(f.pos.x - stepPrevX, f.pos.z - stepPrevZ);
        if (movedGroundDist > 1e-4 && metrics.stepsPerSec > 0) {
          f.gaitPhase += movedGroundDist / stepLengthNow * Math.PI;
        }
      }
      const activeCharAlt = isSpecialFlight ? f.flightAlt : groundFloorY;
      const earthRideLift = earthSys.updateRockRide(
        el === "earth" && isRidingVisual,
        el === "earth" && isSpecialFlight,
        f.pos.x,
        activeCharAlt,
        f.pos.z,
        f.heading,
        speedMs,
        dt
      );
      if (el === "earth" && isSpecialFlight && earthSys.consumeRideShattered()) {
        f.jumpY = Math.max(0, f.flightAlt);
        f.jumpVy = 1.2;
        f.isAirborne = true;
        f.airJumpsUsed = 0;
        f.flightAlt = 0;
        f.flightVy = 0;
        f.wasSpecialFlight = false;
        if (isPlayer) {
          propsRef.current.onExitRockRide?.();
          clashBannerText = "MOUNTAIN SHATTERED!";
          clashBannerTimer = 0.95;
        } else if (f === enemy) {
          ai.cancelFlight();
        } else if (f === enemy2) {
          ai2.cancelFlight();
        }
        cameraShake = Math.max(cameraShake, 0.22);
      }
      const fireHoverLift = fireSys.updateRocketHover(
        el === "fire" && isRidingVisual,
        el === "fire" && isSpecialFlight,
        rig,
        f.pos.x,
        f.pos.z,
        f.heading,
        speedMs,
        dt
      );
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
      f.currentRideLift = f.wasSpecialFlight && isSpecialFlight ? f.flightAlt : Math.max(
        isNormalRide && el === "earth" ? groundFloorY + earthRideLift : 0,
        fireHoverLift,
        airScooterLift,
        isNormalRide && el === "water" ? groundFloorY + iceRideLift : 0
      );
      if (isDuel && knockdownBlend < 0.4) {
        const sepDx = f.pos.x - opponentPos.x;
        const sepDz = f.pos.z - opponentPos.z;
        const myH = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
        const oppH = aimTarget ? aimTarget.y - 1 : 0;
        const minSep = 0.74;
        const dSq = sepDx * sepDx + sepDz * sepDz;
        if (Math.abs(myH - oppH) < 1.35 && dSq < minSep * minSep && dSq > 1e-6) {
          const dLen = Math.sqrt(dSq);
          const push = (minSep - dLen) * 0.5;
          f.pos.x += sepDx / dLen * push;
          f.pos.z += sepDz / dLen * push;
        }
      }
      const meleeProgNow = f.meleeKind ? Math.min(1, f.meleeElapsed / Math.max(0.05, f.meleeDuration)) : 0;
      const isCrispCombat = f.meleeKind !== null || f.combat.reaction !== "none" || f.dodgeActive || f.flipActive;
      const jointFreq = f.dodgeActive ? 23 : f.flipActive ? 22 : f.combat.reaction !== "none" ? f.combat.reaction === "hitstun" ? 28 : 19 : isTrappedVictim ? trapOut && trapOut.victimBreakPulse > 0.02 ? 24 : 16 : isTrapCasterPose ? 19 : f.meleeKind ? meleeProgNow < 0.56 ? 31 : 25 : f.specialPoseTimer > 0 ? 23 : f.activeAttack ? 22 : 14.5;
      stepHumanJoints(f.currentAngles, f.jointVelocities, f.targetAngles, jointFreq, dt, isCrispCombat);
      if (flipPitchDeg !== null) {
        f.currentAngles.pelvisPitch = flipPitchDeg;
      }
      rig.root.position.set(f.pos.x, 0, f.pos.z);
      rig.root.rotation.y = f.heading + spinYawDeg * Math.PI / 180;
      const trackedHeight = isSpecialFlight ? f.flightAlt : Math.max(f.jumpY, f.currentRideLift);
      const totalVerticalLift = trackedHeight + trapLiftY + reactionLift + dodgeHopLift + ((f.activeAttack || f.meleeKind) && f.combat.reaction === "none" && !f.dodgeActive && !f.flipActive ? attackLift : flightLift);
      applyJointAngles(
        rig,
        f.currentAngles,
        totalVerticalLift,
        false,
        knockdownBlend,
        f.flipActive || trapLiftY > 0.12
      );
      if (f.meleeKind) {
        const meta = getMeleeStrikeMeta(el, f.meleeKind, f.meleeComboStep);
        getLimbWorldPos(rig, meta.activeLimb, _limbCurTmp);
        if (!f.meleeLimbPrimed) {
          f.meleePrevLimbPos.copy(_limbCurTmp);
          f.meleeLimbPos.copy(_limbCurTmp);
          f.meleeLimbPrimed = true;
        } else {
          f.meleePrevLimbPos.copy(f.meleeLimbPos);
          f.meleeLimbPos.copy(_limbCurTmp);
        }
        if (meleeProgNow >= 0.22 && meleeProgNow <= 0.54) {
          f.meleeTrailAcc += dt;
          if (f.meleeTrailAcc >= 0.022) {
            f.meleeTrailAcc = 0;
            combatVfx.spawnLimbTrail(
              f.meleeLimbPos.x,
              f.meleeLimbPos.y,
              f.meleeLimbPos.z,
              getElementAccentHex(el),
              f.meleeComboStep === 2 ? 1.15 : 0.8
            );
          }
        }
        if (!f.meleeHitDone && meleeProgNow >= meta.hitStart && meleeProgNow <= meta.hitEnd) {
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
            opponentPos,
            opponentAirY,
            opponentHeading,
            opponentCombat,
            f.combat,
            pEarth,
            isDuel ? eEarth : null,
            combatVfx,
            isDuel
          );
          if (mHit.hit || mHit.hitWall) {
            f.meleeHitDone = true;
            if (mHit.hitWall) {
              f.pos.x -= Math.sin(f.heading) * 0.08;
              f.pos.z -= Math.cos(f.heading) * 0.08;
            }
            if (mHit.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, mHit.hitStop);
            if (mHit.cameraShake > 0) cameraShake = Math.max(cameraShake, mHit.cameraShake);
          } else if (mHit.closeCall) {
            triggerCloseCall(mHit.closeCall);
          }
        }
      }
      earthSys.update(dt, aimTarget);
      fireSys.update(dt, rig, f.heading, camera.quaternion, camera.position, aimTarget);
      airSys.update(dt, rig, f.pos.x, f.pos.z, f.heading, aimTarget);
      waterSys.update(dt, rig, f.pos.x, f.pos.z, f.heading, aimTarget);
      return totalVerticalLift;
    }
    function tick() {
      if (disposed) return;
      const rawDt = Math.max(1e-3, Math.min(clock.getDelta(), 0.05));
      const p = propsRef.current;
      const isCombat = p.mode !== "solo";
      const isEndless = p.mode === "endless";
      const isArcade = p.mode === "arcade";
      const desiredQuality = p.graphicsQuality ?? "high";
      if (desiredQuality !== appliedGraphicsQuality) {
        applyGraphicsQuality(desiredQuality);
      }
      if (p.paused) {
        if (!isCombat) {
          controls.enabled = true;
          controls.update();
        }
        renderer.render(scene, camera);
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }
      elapsed += rawDt;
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
      if (p.mode !== lastMode) {
        lastMode = p.mode;
        triggerReset(p.mode);
      }
      if (p.element !== lastElement) {
        lastElement = p.element;
        playerRig.setElement(p.element);
        ringMat.color.setHex(
          p.element === "fire" ? 15749672 : p.element === "air" ? 6871799 : p.element === "water" ? 3718648 : 13662806
        );
        player.activeAttack = null;
        player.chargingType = null;
      }
      if (!isEndless && p.enemyElement !== lastEnemyElement) {
        lastEnemyElement = p.enemyElement;
        activeEnemy1Element = p.enemyElement;
        enemyRig.setElement(p.enemyElement);
        enemy.activeAttack = null;
        enemy.chargingType = null;
      }
      if (resetRequestedRef.current) {
        resetRequestedRef.current = false;
        triggerReset(p.mode);
      }
      if (enemy1DespawnTimer > 0) enemy1DespawnTimer = Math.max(0, enemy1DespawnTimer - rawDt);
      if (enemy2DespawnTimer > 0) enemy2DespawnTimer = Math.max(0, enemy2DespawnTimer - rawDt);
      const enemy1Visible = isCombat && (!isEndless || !enemy.combat.ko || enemy1DespawnTimer > 0);
      const enemy2Visible = isEndless && enemy2Active && (!enemy2.combat.ko || enemy2DespawnTimer > 0);
      enemyRig.root.visible = enemy1Visible;
      enemyShadow.visible = enemy1Visible;
      enemy2Rig.root.visible = enemy2Visible;
      enemy2Shadow.visible = enemy2Visible;
      const playerTrappedNow = trapSys.isVictimTrapped("player");
      if (pendingChargeBeginRef.current) {
        const evt = pendingChargeBeginRef.current;
        pendingChargeBeginRef.current = null;
        if (evt.type === null) {
          player.chargingType = null;
          player.chargeElapsed = 0;
          player.chargeLevel = 0;
        } else if (playerTrappedNow) {
          trapSys.tapBreakFree(
            "player",
            combatVfx,
            player.pos,
            Math.max(player.jumpY, player.flightAlt, player.currentRideLift)
          );
        } else if (!player.combat.ko && player.combat.reaction === "none" && !trapSys.isFighterLocked("player")) {
          player.chargingType = evt.type;
          player.chargeElapsed = 0;
          player.chargeLevel = 0;
        }
      }
      let playerAttackToRun = null;
      if (queuedAttackRef.current) {
        if (playerTrappedNow) {
          queuedAttackRef.current = null;
        } else {
          playerAttackToRun = {
            type: queuedAttackRef.current.type,
            charge: queuedAttackRef.current.charge ?? player.chargeLevel
          };
          queuedAttackRef.current = null;
        }
        player.chargingType = null;
        player.chargeElapsed = 0;
        player.chargeLevel = 0;
      }
      let playerMeleeNow = queuedMeleeRef.current;
      if (playerMeleeNow) {
        queuedMeleeRef.current = null;
        if (playerTrappedNow) {
          trapSys.tapBreakFree(
            "player",
            combatVfx,
            player.pos,
            Math.max(player.jumpY, player.flightAlt, player.currentRideLift)
          );
          playerMeleeNow = null;
        }
      }
      p.onChargeVisual?.(player.chargingType, player.chargeLevel);
      p.onMeleeVisual?.(player.meleeKind, player.meleeComboStep);
      const kbX = (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) - (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
      const kbY = (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0) - (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0);
      let inputX = p.analogStick.x + kbX;
      let inputY = p.analogStick.y + kbY;
      const rawLen = Math.hypot(inputX, inputY);
      if (rawLen > 1) {
        inputX /= rawLen;
        inputY /= rawLen;
      }
      const inputMag = Math.min(1, Math.hypot(inputX, inputY));
      if (p.onCombinedAnalogChange && (Math.abs(inputX - lastReportedX) > 0.02 || Math.abs(inputY - lastReportedY) > 0.02)) {
        lastReportedX = inputX;
        lastReportedY = inputY;
        if (Math.abs(kbX) > 0 || Math.abs(kbY) > 0 || p.analogStick.x === 0 && p.analogStick.y === 0) {
          p.onCombinedAnalogChange({ x: inputX, y: inputY });
        }
      }
      camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      if (_camForward.lengthSq() < 1e-5) _camForward.set(0, 0, -1);
      _camForward.normalize();
      _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();
      _moveDir.set(0, 0, 0);
      _moveDir.addScaledVector(_camRight, inputX);
      _moveDir.addScaledVector(_camForward, inputY);
      if (_moveDir.lengthSq() > 1e-5) _moveDir.normalize();
      cloudGroup.rotation.y += rawDt * 0.015;
      const playerJumpNow = jumpQueuedRef.current > 0;
      if (playerJumpNow) jumpQueuedRef.current = 0;
      const playerDodgeNow = dodgeQueuedRef.current;
      if (playerDodgeNow !== 0) dodgeQueuedRef.current = 0;
      const playerSpecialNow = specialQueuedRef.current > 0;
      if (playerSpecialNow) specialQueuedRef.current = 0;
      const playerTrapNow = trapQueuedRef.current > 0;
      if (playerTrapNow) trapQueuedRef.current = 0;
      const playerAscendNow = p.ascendHeld || Boolean(keys["Space"]);
      const playerDescendNow = p.descendHeld || Boolean(keys["KeyF"]) || Boolean(keys["ControlLeft"]);
      _solidWallsScratch.length = 0;
      pEarth.collectWalls(_solidWallsScratch);
      if (isCombat) eEarth.collectWalls(_solidWallsScratch);
      if (isEndless && enemy2Active) e2Earth.collectWalls(_solidWallsScratch);
      const enemyAltNow = Math.max(enemy.jumpY, enemy.flightAlt, enemy.currentRideLift);
      const enemy2AltNow = Math.max(enemy2.jumpY, enemy2.flightAlt, enemy2.currentRideLift);
      const playerAltNow = Math.max(player.jumpY, player.flightAlt, player.currentRideLift);
      const distE1 = enemy.combat.ko ? 9999 : player.pos.distanceTo(enemy.pos);
      const distE2 = !enemy2Active || enemy2.combat.ko ? 9999 : player.pos.distanceTo(enemy2.pos);
      const targetingEnemy2 = isEndless && enemy2Active && !enemy2.combat.ko && (enemy.combat.ko || distE2 < distE1);
      const primaryEnemy = targetingEnemy2 ? enemy2 : enemy;
      const primaryEnemyAlt = targetingEnemy2 ? enemy2AltNow : enemyAltNow;
      const primaryEnemyElement = targetingEnemy2 ? activeEnemy2Element : activeEnemy1Element;
      const primaryEnemyRig = targetingEnemy2 ? enemy2Rig : enemyRig;
      _playerTrapWallsScratch.length = 0;
      _enemyTrapWallsScratch.length = 0;
      pEarth.collectWalls(_playerTrapWallsScratch);
      pFire.collectWalls(_playerTrapWallsScratch);
      pWater.collectWalls(_playerTrapWallsScratch);
      pAir.collectWalls(_playerTrapWallsScratch);
      if (isCombat) {
        const tEarth = targetingEnemy2 ? e2Earth : eEarth;
        const tFire = targetingEnemy2 ? e2Fire : eFire;
        const tWater = targetingEnemy2 ? e2Water : eWater;
        const tAir = targetingEnemy2 ? e2Air : eAir;
        tEarth.collectWalls(_enemyTrapWallsScratch);
        tFire.collectWalls(_enemyTrapWallsScratch);
        tWater.collectWalls(_enemyTrapWallsScratch);
        tAir.collectWalls(_enemyTrapWallsScratch);
      }
      const playerTrapParticipant = {
        pos: player.pos,
        airY: playerAltNow,
        heading: player.heading,
        element: p.element,
        rig: playerRig,
        hp: player.combat.hp,
        energy: player.combat.energy,
        ko: player.combat.ko,
        invulnAge: player.combat.invulnAge,
        reaction: player.combat.reaction
      };
      const primaryEnemyTrapParticipant = {
        pos: primaryEnemy.pos,
        airY: primaryEnemyAlt,
        heading: primaryEnemy.heading,
        element: primaryEnemyElement,
        rig: primaryEnemyRig,
        hp: primaryEnemy.combat.hp,
        energy: primaryEnemy.combat.energy,
        ko: primaryEnemy.combat.ko,
        invulnAge: primaryEnemy.combat.invulnAge,
        reaction: primaryEnemy.combat.reaction
      };
      if (playerTrapNow && !player.combat.ko && player.combat.reaction === "none" && !trapSys.isFighterLocked("player")) {
        if (isCombat) {
          player.heading = Math.atan2(primaryEnemy.pos.x - player.pos.x, primaryEnemy.pos.z - player.pos.z);
        }
        const tRes = trapSys.trigger(
          "player",
          playerTrapParticipant,
          primaryEnemyTrapParticipant,
          pWater,
          combatVfx,
          isCombat
        );
        if (tRes.triggered) {
          player.combat.energy = Math.max(0, player.combat.energy - tRes.energySpent);
          player.activeAttack = null;
          player.meleeKind = null;
          player.chargingType = null;
        } else if (tRes.reason) {
          clashBannerText = tRes.reason;
          clashBannerTimer = 0.85;
        }
      }
      const activeDifficulty = isEndless ? endlessWaveDifficulty : isArcade ? p.difficulty ?? 1 : 1;
      let aiOut = null;
      let ai2Out = null;
      if (isCombat) {
        _incomingThreatOffenses.length = 0;
        getBendingSystem("player", p.element).collectOffenses(_incomingThreatOffenses);
        if (!enemy.combat.ko) {
          let closestThreat1 = 99;
          for (let i = 0; i < _incomingThreatOffenses.length; i++) {
            const o = _incomingThreatOffenses[i];
            const d2 = Math.hypot(o.pos.x - enemy.pos.x, o.pos.z - enemy.pos.z);
            if (d2 < closestThreat1) closestThreat1 = d2;
          }
          aiOut = window.KinesisMP?.active ? mpRemoteOut() : ai.update(
            simDt,
            enemy.pos,
            player.pos,
            activeEnemy1Element,
            enemy.combat,
            player.combat,
            player.activeAttack || player.meleeKind ? 1 : 0,
            enemy.activeAttack || enemy.meleeKind ? 1 : 0,
            closestThreat1,
            enemyAltNow,
            playerAltNow,
            activeDifficulty
          );
          if (aiOut.triggerTrap && !enemy.combat.ko && enemy.combat.reaction === "none" && !trapSys.isFighterLocked("enemy") && !targetingEnemy2) {
            enemy.heading = Math.atan2(player.pos.x - enemy.pos.x, player.pos.z - enemy.pos.z);
            const eTrapRes = trapSys.trigger(
              "enemy",
              primaryEnemyTrapParticipant,
              playerTrapParticipant,
              pWater,
              combatVfx,
              true
            );
            if (eTrapRes.triggered) {
              enemy.combat.energy = Math.max(0, enemy.combat.energy - eTrapRes.energySpent);
              enemy.activeAttack = null;
              enemy.meleeKind = null;
              enemy.chargingType = null;
            }
          }
        }
        if (isEndless && enemy2Active && !enemy2.combat.ko) {
          _incomingThreatOffenses2.length = 0;
          getBendingSystem("player", p.element).collectOffenses(_incomingThreatOffenses2);
          let closestThreat2 = 99;
          for (let i = 0; i < _incomingThreatOffenses2.length; i++) {
            const o = _incomingThreatOffenses2[i];
            const d2 = Math.hypot(o.pos.x - enemy2.pos.x, o.pos.z - enemy2.pos.z);
            if (d2 < closestThreat2) closestThreat2 = d2;
          }
          ai2Out = ai2.update(
            simDt,
            enemy2.pos,
            player.pos,
            activeEnemy2Element,
            enemy2.combat,
            player.combat,
            player.activeAttack || player.meleeKind ? 1 : 0,
            enemy2.activeAttack || enemy2.meleeKind ? 1 : 0,
            closestThreat2,
            enemy2AltNow,
            playerAltNow,
            activeDifficulty * 0.96
          );
        }
      }
      const activeTrapOut = trapSys.update(
        simDt,
        playerTrapParticipant,
        primaryEnemyTrapParticipant,
        pWater,
        _playerTrapWallsScratch,
        _enemyTrapWallsScratch,
        combatVfx,
        isCombat
      );
      if (activeTrapOut.victimSide) {
        const vFighter = activeTrapOut.victimSide === "player" ? player : primaryEnemy;
        if (activeTrapOut.victimHpDrain > 0 && !vFighter.combat.ko) {
          vFighter.combat.hp = Math.max(0, vFighter.combat.hp - activeTrapOut.victimHpDrain);
          vFighter.combat.ko = vFighter.combat.hp <= 0;
        }
        if (activeTrapOut.victimEnergyDrain > 0) {
          vFighter.combat.energy = Math.max(0, vFighter.combat.energy - activeTrapOut.victimEnergyDrain);
        }
        if (activeTrapOut.justBrokenFree || activeTrapOut.justExpired) {
          if (activeTrapOut.trapElement === "water" || activeTrapOut.trapElement === "air") {
            const releaseH = activeTrapOut.trapElement === "water" ? 1.12 : 0.24;
            vFighter.jumpY = Math.max(vFighter.jumpY, releaseH);
            vFighter.isAirborne = true;
            vFighter.jumpVy = activeTrapOut.justBrokenFree ? 0.9 : 0.2;
          }
          if (activeTrapOut.justBrokenFree) {
            vFighter.combat.invulnAge = Math.max(vFighter.combat.invulnAge, 0.55);
            vFighter.combat.vel.x = activeTrapOut.victimReleaseKnockDirX * 3.4;
            vFighter.combat.vel.z = activeTrapOut.victimReleaseKnockDirZ * 3.4;
          }
        }
      }
      if (activeTrapOut.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, activeTrapOut.hitStop);
      if (activeTrapOut.cameraShake > 0) cameraShake = Math.max(cameraShake, activeTrapOut.cameraShake);
      if (activeTrapOut.bannerText) {
        clashBannerText = activeTrapOut.bannerText;
        clashBannerTimer = 1.1;
      }
      const enemyAim = isCombat ? _playerAimTarget.set(
        primaryEnemy.pos.x,
        primaryEnemyAlt + 1,
        primaryEnemy.pos.z
      ) : null;
      const playerAim = isCombat ? _enemyAimTarget.set(
        player.pos.x,
        playerAltNow + 1,
        player.pos.z
      ) : null;
      const playerAimForE2 = isCombat ? _enemy2AimTarget.set(
        player.pos.x,
        playerAltNow + 1,
        player.pos.z
      ) : null;
      const playerTrapView = targetingEnemy2 && activeTrapOut.victimSide === "enemy" ? null : activeTrapOut;
      if (window.KinesisMP?.active) mpFrame(player, enemy, { mx: _moveDir.x, mz: _moveDir.z, mag: inputMag, ride: p.rideMode, asc: playerAscendNow, desc: playerDescendNow, chg: player.chargingType, atk: playerAttackToRun, mel: playerMeleeNow, spc: playerSpecialNow, dod: playerDodgeNow, jmp: playerJumpNow }, simDt);
      sfxHits(player, enemy, p.element, activeEnemy1Element);
      sfxFrame("p", p.element, playerAttackToRun, playerMeleeNow, playerSpecialNow, playerDodgeNow, playerJumpNow, 1);
      const pTotalLift = updateFighterStep(
        player,
        playerRig,
        p.element,
        true,
        _moveDir,
        inputMag,
        playerDodgeNow,
        p.rideMode,
        playerJumpNow,
        playerAscendNow,
        playerDescendNow,
        playerAttackToRun,
        playerMeleeNow,
        playerSpecialNow,
        player.chargingType,
        isCombat,
        primaryEnemy.pos,
        primaryEnemyAlt,
        primaryEnemy.heading,
        primaryEnemy.combat,
        enemyAim,
        pEarth,
        pFire,
        pAir,
        pWater,
        playerTrapView,
        simDt
      );
      if (isEndless && enemy2Active && !player.meleeHitDone && player.meleeKind && !enemy2.combat.ko) {
        const otherTarget = targetingEnemy2 ? enemy : enemy2;
        const otherAlt = targetingEnemy2 ? enemyAltNow : enemy2AltNow;
        if (!otherTarget.combat.ko) {
          const pMeta = getMeleeStrikeMeta(p.element, player.meleeKind, player.meleeComboStep);
          const pProg = player.meleeElapsed / Math.max(0.05, player.meleeDuration);
          if (pProg >= pMeta.hitStart && pProg <= pMeta.hitEnd) {
            const altHit = resolveMeleeComboStrike(
              player.pos,
              playerAltNow,
              player.heading,
              p.element,
              player.meleeKind,
              player.meleeComboStep,
              player.meleePrevLimbPos,
              player.meleeLimbPos,
              pMeta.impactStyle,
              pMeta.reachMul,
              otherTarget.pos,
              otherAlt,
              otherTarget.heading,
              otherTarget.combat,
              player.combat,
              pEarth,
              targetingEnemy2 ? eEarth : e2Earth,
              combatVfx,
              true
            );
            if (altHit.hit) {
              player.meleeHitDone = true;
              if (altHit.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, altHit.hitStop);
              if (altHit.cameraShake > 0) cameraShake = Math.max(cameraShake, altHit.cameraShake);
            } else if (altHit.closeCall) {
              triggerCloseCall(altHit.closeCall);
            }
          }
        }
      }
      let eTotalLift = 0;
      let enemyIsCharging = false;
      let e2TotalLift = 0;
      let enemy2IsCharging = false;
      if (isCombat && enemy1Visible) {
        if (aiOut) {
          enemyIsCharging = aiOut.charging;
          _enemyMoveDir.set(aiOut.analog.x, 0, aiOut.analog.y);
        } else {
          _enemyMoveDir.set(0, 0, 0);
        }
        const eMag = Math.min(1, _enemyMoveDir.length());
        if (eMag > 1e-4) _enemyMoveDir.normalize();
        const enemy1TrapView = targetingEnemy2 && activeTrapOut.victimSide === "enemy" ? null : activeTrapOut;
        const e1RideMode = aiOut?.specialFlight ? "special" : aiOut?.riding ? "normal" : "none";
        if (aiOut) sfxFrame("e", activeEnemy1Element, aiOut.triggerAttack, aiOut.triggerMelee, aiOut.triggerSpecial, aiOut.dodgeDir, aiOut.jump, Math.max(0.25, 1 - Math.hypot(enemy.pos.x - player.pos.x, enemy.pos.z - player.pos.z) / 22));
        eTotalLift = updateFighterStep(
          enemy,
          enemyRig,
          activeEnemy1Element,
          false,
          _enemyMoveDir,
          eMag,
          aiOut ? aiOut.dodgeDir : 0,
          e1RideMode,
          aiOut ? aiOut.jump : false,
          aiOut ? aiOut.ascend : false,
          aiOut ? aiOut.descend : false,
          aiOut ? aiOut.triggerAttack : null,
          aiOut ? aiOut.triggerMelee : null,
          aiOut ? aiOut.triggerSpecial : false,
          aiOut ? aiOut.chargeType : null,
          true,
          player.pos,
          playerAltNow,
          player.heading,
          player.combat,
          playerAim,
          eEarth,
          eFire,
          eAir,
          eWater,
          enemy1TrapView,
          simDt
        );
        if (player.meleeKind && enemy.meleeKind && !player.meleeHitDone && !enemy.meleeHitDone && !player.combat.ko && !enemy.combat.ko) {
          const pMeta = getMeleeStrikeMeta(p.element, player.meleeKind, player.meleeComboStep);
          const eMeta = getMeleeStrikeMeta(activeEnemy1Element, enemy.meleeKind, enemy.meleeComboStep);
          const pProg = player.meleeElapsed / Math.max(0.05, player.meleeDuration);
          const eProg = enemy.meleeElapsed / Math.max(0.05, enemy.meleeDuration);
          if (pProg >= pMeta.hitStart && pProg <= pMeta.hitEnd && eProg >= eMeta.hitStart && eProg <= eMeta.hitEnd) {
            const mdx = enemy.pos.x - player.pos.x;
            const mdz = enemy.pos.z - player.pos.z;
            const mDist = Math.hypot(mdx, mdz);
            if (mDist <= 1.55 && Math.abs(playerAltNow - enemyAltNow) <= 1.25) {
              player.meleeHitDone = true;
              enemy.meleeHitDone = true;
              const nx = mDist > 0.05 ? mdx / mDist : Math.sin(player.heading);
              const nz = mDist > 0.05 ? mdz / mDist : Math.cos(player.heading);
              player.combat.vel.x = -nx * 3.1;
              player.combat.vel.z = -nz * 3.1;
              enemy.combat.vel.x = nx * 3.1;
              enemy.combat.vel.z = nz * 3.1;
              const cx = (player.pos.x + enemy.pos.x) * 0.5;
              const cy = Math.max(0.6, (playerAltNow + enemyAltNow) * 0.5 + 1.05);
              const cz = (player.pos.z + enemy.pos.z) * 0.5;
              combatVfx.spawnShockRing(cx, cy, cz, 16774064, 2.1);
              combatVfx.spawnSparks(cx, cy, cz, 16765286, 12, 5.2);
              hitStopTimer = Math.max(hitStopTimer, 0.072);
              cameraShake = Math.max(cameraShake, 0.17);
              clashBannerText = "STRIKE CLASH!";
              clashBannerTimer = 0.95;
            }
          }
        }
        const combatRes = resolveElementalCombat(
          player.pos,
          Math.max(player.jumpY, player.flightAlt, player.currentRideLift),
          p.element,
          getBendingSystem("player", p.element),
          pWater,
          pFire,
          pAir,
          player.combat,
          enemy.pos,
          Math.max(enemy.jumpY, enemy.flightAlt, enemy.currentRideLift),
          activeEnemy1Element,
          getBendingSystem("enemy", activeEnemy1Element),
          eWater,
          eFire,
          eAir,
          enemy.combat,
          combatVfx,
          simDt,
          pEarth,
          eEarth
        );
        if (combatRes.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, combatRes.hitStop);
        if (combatRes.cameraShake > 0) cameraShake = Math.max(cameraShake, combatRes.cameraShake);
        if (combatRes.clashLabel) {
          clashBannerText = combatRes.clashLabel;
          clashBannerTimer = 1.05;
        }
        if (combatRes.closeCall) triggerCloseCall(combatRes.closeCall);
      }
      if (isEndless && enemy2Visible) {
        if (ai2Out) {
          enemy2IsCharging = ai2Out.charging;
          _enemy2MoveDir.set(ai2Out.analog.x, 0, ai2Out.analog.y);
        } else {
          _enemy2MoveDir.set(0, 0, 0);
        }
        const e2Mag = Math.min(1, _enemy2MoveDir.length());
        if (e2Mag > 1e-4) _enemy2MoveDir.normalize();
        const enemy2TrapView = targetingEnemy2 && activeTrapOut.victimSide === "enemy" ? activeTrapOut : null;
        const e2RideMode = ai2Out?.specialFlight ? "special" : ai2Out?.riding ? "normal" : "none";
        e2TotalLift = updateFighterStep(
          enemy2,
          enemy2Rig,
          activeEnemy2Element,
          false,
          _enemy2MoveDir,
          e2Mag,
          ai2Out ? ai2Out.dodgeDir : 0,
          e2RideMode,
          ai2Out ? ai2Out.jump : false,
          ai2Out ? ai2Out.ascend : false,
          ai2Out ? ai2Out.descend : false,
          ai2Out ? ai2Out.triggerAttack : null,
          ai2Out ? ai2Out.triggerMelee : null,
          ai2Out ? ai2Out.triggerSpecial : false,
          ai2Out ? ai2Out.chargeType : null,
          true,
          player.pos,
          playerAltNow,
          player.heading,
          player.combat,
          playerAimForE2,
          e2Earth,
          e2Fire,
          e2Air,
          e2Water,
          enemy2TrapView,
          simDt
        );
        if (!enemy.combat.ko && !enemy2.combat.ko) {
          const bdx = enemy2.pos.x - enemy.pos.x;
          const bdz = enemy2.pos.z - enemy.pos.z;
          const bdSq = bdx * bdx + bdz * bdz;
          const minAllySep = 1.05;
          if (Math.abs(enemyAltNow - enemy2AltNow) < 1.35 && bdSq < minAllySep * minAllySep && bdSq > 1e-5) {
            const bdLen = Math.sqrt(bdSq);
            const push = (minAllySep - bdLen) * 0.5;
            enemy.pos.x -= bdx / bdLen * push;
            enemy.pos.z -= bdz / bdLen * push;
            enemy2.pos.x += bdx / bdLen * push;
            enemy2.pos.z += bdz / bdLen * push;
          }
        }
        const combatRes2 = resolveElementalCombat(
          player.pos,
          Math.max(player.jumpY, player.flightAlt, player.currentRideLift),
          p.element,
          getBendingSystem("player", p.element),
          pWater,
          pFire,
          pAir,
          player.combat,
          enemy2.pos,
          Math.max(enemy2.jumpY, enemy2.flightAlt, enemy2.currentRideLift),
          activeEnemy2Element,
          getBendingSystem("enemy2", activeEnemy2Element),
          e2Water,
          e2Fire,
          e2Air,
          enemy2.combat,
          combatVfx,
          simDt,
          pEarth,
          e2Earth
        );
        if (combatRes2.hitStop > 0) hitStopTimer = Math.max(hitStopTimer, combatRes2.hitStop);
        if (combatRes2.cameraShake > 0) cameraShake = Math.max(cameraShake, combatRes2.cameraShake);
        if (combatRes2.clashLabel) {
          clashBannerText = combatRes2.clashLabel;
          clashBannerTimer = 1.05;
        }
        if (combatRes2.closeCall) triggerCloseCall(combatRes2.closeCall);
      }
      if (isCombat) {
        if (isEndless) {
          if (player.combat.ko && !koMoment.active) {
            koMoment.active = true;
            koMoment.winner = "enemy";
            koMoment.elapsed = 0;
            koMoment.duration = 2.15;
            koMoment.focusEnemy2 = false;
            hitStopTimer = Math.max(hitStopTimer, 0.14);
            cameraShake = Math.max(cameraShake, 0.3);
            combatVfx.spawnShockRing(player.pos.x, playerAltNow + 0.5, player.pos.z, 16281969, 2.5);
            combatVfx.spawnSparks(player.pos.x, playerAltNow + 0.9, player.pos.z, 16557477, 16, 5.5);
          }
          if (enemy.combat.ko && !enemy1KoCounted) {
            enemy1KoCounted = true;
            endlessKills += 1;
            endlessKoSlowTimer = 0.52;
            enemy1DespawnTimer = 1.05;
            hitStopTimer = Math.max(hitStopTimer, 0.1);
            cameraShake = Math.max(cameraShake, 0.22);
            combatVfx.spawnShockRing(enemy.pos.x, enemyAltNow + 0.5, enemy.pos.z, 16765286, 2.4);
            combatVfx.spawnSparks(enemy.pos.x, enemyAltNow + 0.9, enemy.pos.z, 16765286, 14, 5.2);
            clashBannerText = "K.O.! +1";
            clashBannerTimer = 1.05;
          }
          if (enemy2Active && enemy2.combat.ko && !enemy2KoCounted) {
            enemy2KoCounted = true;
            endlessKills += 1;
            endlessKoSlowTimer = 0.52;
            enemy2DespawnTimer = 1.05;
            hitStopTimer = Math.max(hitStopTimer, 0.1);
            cameraShake = Math.max(cameraShake, 0.22);
            combatVfx.spawnShockRing(enemy2.pos.x, enemy2AltNow + 0.5, enemy2.pos.z, 16765286, 2.4);
            combatVfx.spawnSparks(enemy2.pos.x, enemy2AltNow + 0.9, enemy2.pos.z, 16765286, 14, 5.2);
            clashBannerText = enemy.combat.ko ? "WAVE CLEARED!" : "K.O.! +1";
            clashBannerTimer = 1.1;
          }
          const waveCleared = !player.combat.ko && enemy.combat.ko && (!enemy2Active || enemy2.combat.ko);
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
        } else if ((enemy.combat.ko || player.combat.ko) && !koMoment.active) {
          koMoment.active = true;
          koMoment.winner = player.combat.ko ? "enemy" : "player";
          koMoment.elapsed = 0;
          koMoment.duration = 2.15;
          koMoment.focusEnemy2 = false;
          hitStopTimer = Math.max(hitStopTimer, 0.15);
          cameraShake = Math.max(cameraShake, 0.3);
          const koFighter = player.combat.ko ? player : enemy;
          const koAlt = player.combat.ko ? playerAltNow : enemyAltNow;
          combatVfx.spawnShockRing(koFighter.pos.x, koAlt + 0.55, koFighter.pos.z, 16765286, 2.7);
          combatVfx.spawnSparks(koFighter.pos.x, koAlt + 0.95, koFighter.pos.z, 16774064, 18, 6);
        }
      }
      combatVfx.updateAura(
        "player",
        isCombat || player.chargingType !== null,
        player.pos.x,
        Math.max(player.jumpY, player.flightAlt, player.currentRideLift),
        player.pos.z,
        p.element,
        player.chargingType !== null,
        player.chargeLevel,
        rawDt
      );
      combatVfx.updateAura(
        "enemy",
        isCombat && !enemy.combat.ko,
        enemy.pos.x,
        Math.max(enemy.jumpY, enemy.flightAlt, enemy.currentRideLift),
        enemy.pos.z,
        activeEnemy1Element,
        enemyIsCharging,
        enemy.chargeLevel,
        rawDt
      );
      combatVfx.updateAura(
        "enemy2",
        isEndless && enemy2Active && !enemy2.combat.ko,
        enemy2.pos.x,
        Math.max(enemy2.jumpY, enemy2.flightAlt, enemy2.currentRideLift),
        enemy2.pos.z,
        activeEnemy2Element,
        enemy2IsCharging,
        enemy2.chargeLevel,
        rawDt
      );
      combatVfx.update(rawDt * 0.65 + simDt * 0.35);
      const pStandingFloor = Math.max(
        pEarth.getRaisedLandHeightAt(player.pos.x, player.pos.z, pTotalLift),
        eEarth.getRaisedLandHeightAt(player.pos.x, player.pos.z, pTotalLift),
        e2Earth.getRaisedLandHeightAt(player.pos.x, player.pos.z, pTotalLift)
      );
      const pHeightAboveSurface = Math.max(0, pTotalLift - pStandingFloor);
      playerShadow.position.set(player.pos.x, pStandingFloor + 8e-3, player.pos.z);
      playerShadow.scale.setScalar(Math.max(0.42, 1 - pHeightAboveSurface * 0.16));
      pShadowMat.opacity = Math.max(0.14, 0.65 - pHeightAboveSurface * 0.12);
      if (isCombat) {
        const eStandingFloor = Math.max(
          pEarth.getRaisedLandHeightAt(enemy.pos.x, enemy.pos.z, eTotalLift),
          eEarth.getRaisedLandHeightAt(enemy.pos.x, enemy.pos.z, eTotalLift),
          e2Earth.getRaisedLandHeightAt(enemy.pos.x, enemy.pos.z, eTotalLift)
        );
        const eHeightAboveSurface = Math.max(0, eTotalLift - eStandingFloor);
        enemyShadow.position.set(enemy.pos.x, eStandingFloor + 8e-3, enemy.pos.z);
        enemyShadow.scale.setScalar(Math.max(0.42, 1 - eHeightAboveSurface * 0.16));
        eShadowMat.opacity = Math.max(0.14, 0.65 - eHeightAboveSurface * 0.12);
        if (isEndless && enemy2Visible) {
          const e2StandingFloor = Math.max(
            pEarth.getRaisedLandHeightAt(enemy2.pos.x, enemy2.pos.z, e2TotalLift),
            eEarth.getRaisedLandHeightAt(enemy2.pos.x, enemy2.pos.z, e2TotalLift),
            e2Earth.getRaisedLandHeightAt(enemy2.pos.x, enemy2.pos.z, e2TotalLift)
          );
          const e2HeightAboveSurface = Math.max(0, e2TotalLift - e2StandingFloor);
          enemy2Shadow.position.set(enemy2.pos.x, e2StandingFloor + 8e-3, enemy2.pos.z);
          enemy2Shadow.scale.setScalar(Math.max(0.42, 1 - e2HeightAboveSurface * 0.16));
          e2ShadowMat.opacity = Math.max(0.14, 0.65 - e2HeightAboveSurface * 0.12);
        }
        const midX = (player.pos.x + primaryEnemy.pos.x) * 0.5;
        const midZ = (player.pos.z + primaryEnemy.pos.z) * 0.5;
        keyLight.position.set(midX + 5.2, 11 + Math.max(pTotalLift, eTotalLift, e2TotalLift) * 0.55, midZ + 5.8);
        keyLight.target.position.set(midX, (pTotalLift + eTotalLift) * 0.35 + 0.9, midZ);
      } else {
        keyLight.position.set(player.pos.x + 4.2, 10.2 + pTotalLift * 0.6, player.pos.z + 4.8);
        keyLight.target.position.set(player.pos.x, 0.9 + pTotalLift, player.pos.z);
      }
      const camMode = p.cameraMode ?? "cinematic";
      cameraShake = THREE.MathUtils.damp(cameraShake, 0, 12, rawDt);
      camera.up.set(0, 1, 0);
      if (isCombat) {
        controls.enabled = false;
        if (dragPointerId === null) {
          duelCamYawOffset = THREE.MathUtils.damp(duelCamYawOffset, 0, 2.2, rawDt);
          duelCamPitchOffset = THREE.MathUtils.damp(duelCamPitchOffset, 0, 2.2, rawDt);
        }
        const pH = Math.max(player.jumpY, player.flightAlt, player.currentRideLift);
        const eH = primaryEnemyAlt;
        _playerCenter.set(player.pos.x, 0.98 + pH * 0.92, player.pos.z);
        _enemyCenter.set(primaryEnemy.pos.x, 0.98 + eH * 0.92, primaryEnemy.pos.z);
        _dirToEnemy.subVectors(_enemyCenter, _playerCenter);
        _dirToEnemy.y = 0;
        const sep = Math.max(0.5, _dirToEnemy.length());
        _dirToEnemy.normalize();
        if (Math.abs(duelCamYawOffset) > 1e-4) {
          const cosY = Math.cos(duelCamYawOffset);
          const sinY = Math.sin(duelCamYawOffset);
          const nx = _dirToEnemy.x * cosY - _dirToEnemy.z * sinY;
          const nz = _dirToEnemy.x * sinY + _dirToEnemy.z * cosY;
          _dirToEnemy.set(nx, 0, nz);
        }
        _shoulderRight.crossVectors(_dirToEnemy, THREE.Object3D.DEFAULT_UP).normalize();
        const heightGap = Math.abs(pH - eH);
        let rawCamX = 0;
        let rawCamY = 2.05;
        let rawCamZ = 0;
        let lookBias = 0.56;
        let posSmooth = 6.2;
        let lookSmooth = 7.4;
        let targetFov = 46;
        if (koMoment.active) {
          const koTarget = koMoment.winner === "enemy" ? player : enemy;
          const koH = koMoment.winner === "enemy" ? pH : enemyAltNow;
          const orbitAng = koTarget.heading + 0.65 + koMoment.elapsed * 0.42;
          const koDist = 3.5;
          rawCamX = koTarget.pos.x + Math.sin(orbitAng) * koDist;
          rawCamZ = koTarget.pos.z + Math.cos(orbitAng) * koDist;
          rawCamY = Math.max(1.1, koH * 0.85 + 1.35);
          _desiredCamPos.set(rawCamX, rawCamY, rawCamZ);
          _desiredLookAt.set(koTarget.pos.x, Math.max(0.55, koH * 0.82 + 0.62), koTarget.pos.z);
          posSmooth = 7.2;
          lookSmooth = 8.4;
          targetFov = 40;
        } else {
          if (camMode === "immersion") {
            const immBack = THREE.MathUtils.clamp(2.15 + sep * 0.14 + heightGap * 0.18, 2.15, 5.2);
            const immSide = 0.72 + Math.min(0.28, sep * 0.02);
            rawCamX = player.pos.x - _dirToEnemy.x * immBack + _shoulderRight.x * immSide;
            rawCamZ = player.pos.z - _dirToEnemy.z * immBack + _shoulderRight.z * immSide;
            rawCamY = 1.32 + pH * 0.94 + (eH - pH) * 0.14 + duelCamPitchOffset * 1.4;
            lookBias = THREE.MathUtils.clamp(0.76 - sep * 0.01, 0.58, 0.8);
            posSmooth = 8.4;
            lookSmooth = 9.8;
            const meleePunchFov = player.meleeKind ? 2.6 : 0;
            const dodgeFov = player.dodgeActive ? 4 : 0;
            targetFov = 56 + (player.rockRideBlend > 0.4 ? 5 : 0) + (player.chargingType ? -4.5 : 0) + meleePunchFov + dodgeFov;
            const rollAmt = THREE.MathUtils.clamp(-player.smoothedHeadingVel * 0.055, -0.075, 0.075);
            _camUpTmp.set(_shoulderRight.x * rollAmt, 1, _shoulderRight.z * rollAmt).normalize();
            camera.up.copy(_camUpTmp);
          } else if (camMode === "ringside") {
            const midX = (player.pos.x + primaryEnemy.pos.x) * 0.5;
            const midZ = (player.pos.z + primaryEnemy.pos.z) * 0.5;
            const sideDist = THREE.MathUtils.clamp(5.2 + sep * 0.58 + heightGap * 0.45, 5.4, 15.5);
            rawCamX = midX + _shoulderRight.x * sideDist - _dirToEnemy.x * 0.65;
            rawCamZ = midZ + _shoulderRight.z * sideDist - _dirToEnemy.z * 0.65;
            rawCamY = 1.95 + (pH + eH) * 0.5 + sep * 0.06 + duelCamPitchOffset * 2.4;
            lookBias = 0.5;
            posSmooth = 5.4;
            lookSmooth = 6.6;
            targetFov = 43 + (player.rockRideBlend > 0.4 ? 3.5 : 0);
          } else if (camMode === "overhead") {
            const midX = (player.pos.x + primaryEnemy.pos.x) * 0.5;
            const midZ = (player.pos.z + primaryEnemy.pos.z) * 0.5;
            const backDist = THREE.MathUtils.clamp(5.8 + sep * 0.45 + heightGap * 0.4, 6, 16.5);
            rawCamX = midX - _dirToEnemy.x * backDist + _shoulderRight.x * 1.4;
            rawCamZ = midZ - _dirToEnemy.z * backDist + _shoulderRight.z * 1.4;
            rawCamY = 7.4 + Math.max(pH, eH) * 0.92 + sep * 0.34 + duelCamPitchOffset * 3;
            lookBias = 0.5;
            posSmooth = 5;
            lookSmooth = 6.2;
            targetFov = 48;
          } else {
            const camBackDist = THREE.MathUtils.clamp(3.6 + sep * 0.28 + heightGap * 0.34, 3.6, 12.5);
            const shoulderSide = 0.85 + Math.min(0.65, sep * 0.04);
            rawCamX = player.pos.x - _dirToEnemy.x * camBackDist + _shoulderRight.x * shoulderSide;
            rawCamZ = player.pos.z - _dirToEnemy.z * camBackDist + _shoulderRight.z * shoulderSide;
            rawCamY = 2.05 + pH * 0.92 + (eH - pH) * 0.22 + sep * 0.07 + duelCamPitchOffset * 2.1;
            lookBias = THREE.MathUtils.clamp(0.62 - sep / 28 * 0.16 - heightGap * 0.015, 0.38, 0.66);
            targetFov = 46 + (player.rockRideBlend > 0.4 ? 4.5 : 0) + (player.chargingType ? -2.2 : 0);
          }
          if (activeTrapOut.cameraFocus.active) {
            rawCamX = activeTrapOut.cameraFocus.camPos.x;
            rawCamY = activeTrapOut.cameraFocus.camPos.y;
            rawCamZ = activeTrapOut.cameraFocus.camPos.z;
            _desiredCamPos.set(rawCamX, rawCamY, rawCamZ);
            _desiredLookAt.copy(activeTrapOut.cameraFocus.focusPos);
            posSmooth = 4.2;
            lookSmooth = 5.4;
            targetFov = activeTrapOut.cameraFocus.fov;
          } else {
            const camGroundAtPos = Math.max(
              pEarth.getRaisedLandHeightAt(rawCamX, rawCamZ, rawCamY),
              eEarth.getRaisedLandHeightAt(rawCamX, rawCamZ, rawCamY)
            );
            const minCamClearance = camMode === "immersion" ? 0.52 : 0.65;
            const camHeight = THREE.MathUtils.clamp(
              rawCamY,
              Math.max(camMode === "immersion" ? 0.88 : 1.05, camGroundAtPos + minCamClearance),
              54
            );
            _desiredCamPos.set(rawCamX, camHeight, rawCamZ);
            _desiredLookAt.lerpVectors(_playerCenter, _enemyCenter, lookBias);
            if (camMode === "immersion") {
              _desiredLookAt.y += 0.24;
            }
          }
        }
        if (!koMoment.active && !activeTrapOut.cameraFocus.active && closeCallMoment.active) {
          const ccBlend = Math.sin(Math.min(1, closeCallMoment.elapsed / closeCallMoment.duration) * Math.PI);
          _desiredLookAt.x = THREE.MathUtils.lerp(_desiredLookAt.x, closeCallMoment.x, 0.38 * ccBlend);
          _desiredLookAt.y = THREE.MathUtils.lerp(_desiredLookAt.y, Math.max(0.6, closeCallMoment.y), 0.38 * ccBlend);
          _desiredLookAt.z = THREE.MathUtils.lerp(_desiredLookAt.z, closeCallMoment.z, 0.38 * ccBlend);
          targetFov -= 6.5 * ccBlend;
        }
        camera.position.lerp(_desiredCamPos, 1 - Math.exp(-posSmooth * rawDt));
        _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-lookSmooth * rawDt));
        if (cameraShake > 2e-3) {
          camera.position.x += (Math.random() - 0.5) * cameraShake;
          camera.position.y += (Math.random() - 0.5) * cameraShake * 0.7;
          camera.position.z += (Math.random() - 0.5) * cameraShake;
        }
        camera.lookAt(_duelLookAt);
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(
            camera.fov,
            targetFov,
            koMoment.active ? 5.2 : activeTrapOut.cameraFocus.active ? 4.4 : 6.2,
            rawDt
          );
          camera.updateProjectionMatrix();
        }
      } else if (camMode === "cinematic") {
        controls.enabled = true;
        const deltaX = player.pos.x - prevPlayerX;
        const deltaZ = player.pos.z - prevPlayerZ;
        const pH = Math.max(player.jumpY, player.flightAlt, player.currentRideLift);
        const deltaY = pH - prevPlayerY;
        if (Math.abs(deltaX) > 1e-6 || Math.abs(deltaY) > 1e-6 || Math.abs(deltaZ) > 1e-6) {
          controls.target.x += deltaX;
          controls.target.y += deltaY;
          controls.target.z += deltaZ;
          camera.position.x += deltaX;
          camera.position.y += deltaY;
          camera.position.z += deltaZ;
        }
        controls.update();
        const soloCamFloor = pEarth.getRaisedLandHeightAt(camera.position.x, camera.position.z, camera.position.y);
        if (camera.position.y < soloCamFloor + 0.35) {
          camera.position.y = soloCamFloor + 0.35;
        }
        if (Math.abs(camera.fov - 46) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, 46, 5.5, rawDt);
          camera.updateProjectionMatrix();
        }
      } else {
        controls.enabled = false;
        const pH = Math.max(player.jumpY, player.flightAlt, player.currentRideLift);
        _soloForwardTmp.set(Math.sin(player.heading), 0, Math.cos(player.heading)).normalize();
        _shoulderRight.crossVectors(_soloForwardTmp, THREE.Object3D.DEFAULT_UP).normalize();
        _playerCenter.set(player.pos.x, 1.05 + pH * 0.92, player.pos.z);
        let rawCamX = player.pos.x;
        let rawCamY = 2 + pH;
        let rawCamZ = player.pos.z;
        let targetFov = 48;
        if (camMode === "immersion") {
          rawCamX = player.pos.x - _soloForwardTmp.x * 2.25 + _shoulderRight.x * 0.68;
          rawCamZ = player.pos.z - _soloForwardTmp.z * 2.25 + _shoulderRight.z * 0.68;
          rawCamY = 1.34 + pH * 0.94;
          _desiredLookAt.set(
            player.pos.x + _soloForwardTmp.x * 2.6,
            1.28 + pH * 0.94,
            player.pos.z + _soloForwardTmp.z * 2.6
          );
          targetFov = 56 + (player.rockRideBlend > 0.4 ? 5 : 0) + (player.meleeKind ? 2.5 : 0);
          const rollAmt = THREE.MathUtils.clamp(-player.smoothedHeadingVel * 0.055, -0.075, 0.075);
          _camUpTmp.set(_shoulderRight.x * rollAmt, 1, _shoulderRight.z * rollAmt).normalize();
          camera.up.copy(_camUpTmp);
        } else if (camMode === "ringside") {
          rawCamX = player.pos.x;
          rawCamZ = player.pos.z + 6;
          rawCamY = 1.9 + pH * 0.92;
          _desiredLookAt.copy(_playerCenter);
          targetFov = 44;
        } else {
          rawCamX = player.pos.x - 4.4;
          rawCamZ = player.pos.z + 6.6;
          rawCamY = 7.6 + pH * 0.94;
          _desiredLookAt.copy(_playerCenter);
          targetFov = 48;
        }
        const camGroundAtPos = pEarth.getRaisedLandHeightAt(rawCamX, rawCamZ, rawCamY);
        const camHeight = THREE.MathUtils.clamp(rawCamY, Math.max(0.9, camGroundAtPos + 0.55), 54);
        _desiredCamPos.set(rawCamX, camHeight, rawCamZ);
        camera.position.lerp(_desiredCamPos, 1 - Math.exp(-7.5 * rawDt));
        _duelLookAt.lerp(_desiredLookAt, 1 - Math.exp(-8.5 * rawDt));
        camera.lookAt(_duelLookAt);
        controls.target.copy(_duelLookAt);
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, rawDt);
          camera.updateProjectionMatrix();
        }
      }
      prevPlayerX = player.pos.x;
      prevPlayerZ = player.pos.z;
      prevPlayerY = Math.max(player.jumpY, player.flightAlt, player.currentRideLift);
      if (clashBannerTimer > 0) {
        clashBannerTimer -= rawDt;
        if (clashBannerTimer <= 0) clashBannerText = null;
      }
      hudEmitTimer += rawDt;
      if (p.onDuelSnapshot && hudEmitTimer >= 0.04) {
        hudEmitTimer = 0;
        const playerSpecialActive = p.element !== "air" && player.specialPoseTimer > 0;
        const enemySpecialActive = activeEnemy1Element !== "air" && enemy.specialPoseTimer > 0;
        const enemy2SpecialActive = activeEnemy2Element !== "air" && enemy2.specialPoseTimer > 0;
        const playerSpecialInRange = p.element === "earth" ? pEarth.hasSpecialSourceNearby(player.pos.x, player.pos.z, isCombat ? eEarth : void 0) : p.element === "fire" ? pFire.hasSpecialSourceNearby(player.pos.x, player.pos.z, pFire, isCombat ? eFire : void 0) : p.element === "water" ? pWater.hasSpecialSourceNearby(player.pos.x, player.pos.z, pWater) : false;
        const koDone = koMoment.active && koMoment.elapsed >= koMoment.duration;
        const koInProgress = koMoment.active && koMoment.elapsed < koMoment.duration;
        p.onDuelSnapshot({
          player: {
            hp: Math.round(player.combat.hp),
            maxHp: player.combat.maxHp,
            energy: Math.round(player.combat.energy),
            maxEnergy: player.combat.maxEnergy,
            element: p.element,
            charging: player.chargingType !== null,
            chargeLevel: player.chargeLevel,
            state: player.combat.reaction,
            ko: player.combat.ko,
            specialActive: playerSpecialActive,
            specialCooldown: player.specialCooldown,
            specialInRange: playerSpecialInRange,
            trapCooldown: trapSys.getCooldown("player"),
            trappedByElement: activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "player" ? activeTrapOut.trapElement : null,
            trapBreakProgress: activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "player" ? activeTrapOut.victimBreakProgress : 0
          },
          enemy: {
            hp: Math.round(enemy.combat.hp),
            maxHp: enemy.combat.maxHp,
            energy: Math.round(enemy.combat.energy),
            maxEnergy: enemy.combat.maxEnergy,
            element: activeEnemy1Element,
            charging: enemyIsCharging,
            chargeLevel: enemy.chargeLevel,
            state: enemy.combat.reaction,
            ko: enemy.combat.ko,
            specialActive: enemySpecialActive,
            specialCooldown: enemy.specialCooldown,
            specialInRange: false,
            trapCooldown: trapSys.getCooldown("enemy"),
            trappedByElement: !targetingEnemy2 && activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "enemy" ? activeTrapOut.trapElement : null,
            trapBreakProgress: !targetingEnemy2 && activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "enemy" ? activeTrapOut.victimBreakProgress : 0
          },
          secondaryEnemy: isEndless && enemy2Active ? {
            hp: Math.round(enemy2.combat.hp),
            maxHp: enemy2.combat.maxHp,
            energy: Math.round(enemy2.combat.energy),
            maxEnergy: enemy2.combat.maxEnergy,
            element: activeEnemy2Element,
            charging: enemy2IsCharging,
            chargeLevel: enemy2.chargeLevel,
            state: enemy2.combat.reaction,
            ko: enemy2.combat.ko,
            specialActive: enemy2SpecialActive,
            specialCooldown: enemy2.specialCooldown,
            specialInRange: false,
            trapCooldown: 0,
            trappedByElement: targetingEnemy2 && activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "enemy" ? activeTrapOut.trapElement : null,
            trapBreakProgress: targetingEnemy2 && activeTrapOut.stage === "trapped" && activeTrapOut.victimSide === "enemy" ? activeTrapOut.victimBreakProgress : 0
          } : null,
          winner: isCombat && koDone ? koMoment.winner : null,
          koPhaseActive: isCombat && koInProgress,
          koWinner: koMoment.active ? koMoment.winner : null,
          endlessKills: isEndless ? endlessKills : void 0,
          endlessWave: isEndless ? endlessWave : void 0,
          endlessDualWave: isEndless ? enemy2Active : false,
          clashText: clashBannerText,
          trapCutsceneActive: activeTrapOut.cameraFocus.active
        });
      }
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }
    tick();
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      window.removeEventListener("pointermove", onCanvasPointerMove);
      window.removeEventListener("pointerup", onCanvasPointerUp);
      window.removeEventListener("pointercancel", onCanvasPointerUp);
      controls.dispose();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      playerRig.dispose();
      enemyRig.dispose();
      enemy2Rig.dispose();
      pEarth.dispose();
      pFire.dispose();
      pAir.dispose();
      pWater.dispose();
      eEarth.dispose();
      eFire.dispose();
      eAir.dispose();
      eWater.dispose();
      e2Earth.dispose();
      e2Fire.dispose();
      e2Air.dispose();
      e2Water.dispose();
      combatVfx.dispose();
      trapSys.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      cloudGeoA.dispose();
      cloudGeoB.dispose();
      cloudMat.dispose();
      curbGeo.dispose();
      curbMat.dispose();
      monolithGeo.dispose();
      monolithMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMat.dispose();
      contactShadowGeo.dispose();
      pShadowMat.dispose();
      eShadowMat.dispose();
      e2ShadowMat.dispose();
      contactShadowTex.dispose();
      envTex.dispose();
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
