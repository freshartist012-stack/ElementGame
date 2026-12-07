var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { getActiveGameplayRng } from "../utils/rng.js";
import { createEnvironmentPropTextureSet } from "./textures.js";
let _nextFireCombatId = 1e5;
const FLAME_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uSpeed;
  uniform float uTurbulence;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = clamp(uv.y, 0.0, 1.0);
    float t = uTime * uSpeed + uSeed * 11.3;
    float swayX = sin(h * 5.6 - t * 1.35) * 0.14 + cos(h * 9.4 - t * 2.1 + uSeed) * 0.06;
    float swayZ = cos(h * 4.8 - t * 1.15 + uSeed * 2.1) * 0.12;
    pos.x += swayX * pow(h, 1.15) * uTurbulence;
    pos.z += swayZ * pow(h, 1.15) * uTurbulence;
    pos.y += sin(uv.x * 6.2831 - t) * 0.045 * h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`
);
const FLAME_TONGUE_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uTurbulence;
  uniform float uTaper;
  uniform float uCoreHeat;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.54;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.09 + vec2(13.1, 7.7);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    float y = clamp(vUv.y, 0.0, 1.0);
    float x = (vUv.x - 0.5) * 2.0;

    float t = uTime * uSpeed + uSeed * 19.37;

    // Domain-warped rising convection plumes + detached flickering flame licks
    float warp = (fbm(vec2(y * 2.6 - t * 0.95, uSeed * 5.3 + x * 0.9)) - 0.5) * (0.22 + 0.68 * y) * uTurbulence;
    float n1 = fbm(vec2(x * 2.9 + warp * 1.4 + uSeed * 3.1, y * 3.8 - t * 1.12));
    float n2 = fbm(vec2(x * 6.2 - t * 0.42, y * 7.1 - t * 1.68 + uSeed * 11.1));
    float turb = mix(n1, n2, 0.46);

    float widthProfile = mix(0.84, 0.11, pow(y, uTaper)) * smoothstep(0.0, 0.13, y);
    float dist = abs(x - warp) / max(0.06, widthProfile);

    float edge = dist + (turb - 0.47) * (0.64 + 0.72 * y) * uTurbulence;
    float body = smoothstep(1.02, 0.14, edge);
    float tipLick = smoothstep(1.03, 0.42, y + (turb - 0.5) * 0.58 * uTurbulence);
    float baseFade = smoothstep(0.0, 0.09, y);

    float intensity = body * tipLick * baseFade;
    if (intensity < 0.015) discard;

    // Physical blackbody radiation temperature curve: intense white/blue gas ignition root -> gold -> deep crimson
    float centerHot = (1.0 - clamp(dist, 0.0, 1.0)) * (1.0 - y * 0.78);
    float heat = clamp(
      intensity * (1.08 - y * 0.66) + centerHot * 0.42 * uCoreHeat,
      0.0,
      1.0
    );

    vec3 colCrimson = vec3(0.76, 0.07, 0.01);
    vec3 colOrange = vec3(1.0, 0.36, 0.02);
    vec3 colGold = vec3(1.0, 0.80, 0.19);
    vec3 colWhite = vec3(1.0, 0.97, 0.86);
    vec3 colBlueRoot = vec3(0.45, 0.78, 1.0);

    vec3 color = mix(colCrimson, colOrange, smoothstep(0.08, 0.40, heat));
    color = mix(color, colGold, smoothstep(0.40, 0.72, heat));
    color = mix(color, colWhite, smoothstep(0.72, 0.95, heat));
    float blueMask = smoothstep(0.24, 0.04, y) * smoothstep(0.72, 0.96, heat) * clamp(uCoreHeat - 0.85, 0.0, 1.0);
    color = mix(color, colBlueRoot, blueMask * 0.55);

    float alpha = intensity * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`
);
const FIREBALL_CORE_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    float t = uTime * 5.2 + uSeed * 7.3;
    float boil = sin(position.x * 13.0 + t) * cos(position.y * 11.0 - t * 1.2) * sin(position.z * 14.0 + t * 0.8);
    vec3 displaced = position + normal * (boil * 0.055);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const FIREBALL_CORE_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.13 + vec2(9.2, 4.3);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    float t = uTime * 4.4 + uSeed * 7.0;
    float warp = fbm(vUv * vec2(4.0, 3.0) - vec2(t * 0.3, t * 0.7));
    float turb = fbm(vUv * vec2(7.0, 5.0) - vec2(warp * 1.5, t * 1.15));
    float rimSoft = pow(ndotv, 1.28);
    float flameRim = smoothstep(0.04, 0.94, rimSoft + (turb - 0.5) * 0.5);

    float heat = clamp(ndotv * 0.68 + turb * 0.54, 0.0, 1.0);
    vec3 cDark = vec3(0.55, 0.06, 0.01);
    vec3 cOuter = vec3(0.98, 0.25, 0.02);
    vec3 cMid = vec3(1.0, 0.66, 0.1);
    vec3 cCore = vec3(1.0, 0.97, 0.82);

    vec3 color = mix(cDark, cOuter, smoothstep(0.12, 0.42, heat));
    color = mix(color, cMid, smoothstep(0.42, 0.72, heat));
    color = mix(color, cCore, smoothstep(0.72, 0.96, heat));

    float alpha = flameRim * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`
);
function createSmokeSpriteTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const blobs = [
      [64, 64, 52, 0.34],
      [52, 56, 36, 0.28],
      [78, 58, 34, 0.26],
      [60, 76, 35, 0.24],
      [70, 46, 30, 0.22]
    ];
    for (const [cx, cy, r, a] of blobs) {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      grad.addColorStop(0, `rgba(255,255,255,${a})`);
      grad.addColorStop(0.52, `rgba(220,215,212,${a * 0.52})`);
      grad.addColorStop(1, "rgba(180,175,172,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createFlameMaterial(seed, speed = 3.6, turbulence = 1, taper = 0.8, coreHeat = 1) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.9 },
    uSpeed: { value: speed },
    uTurbulence: { value: turbulence },
    uTaper: { value: taper },
    uCoreHeat: { value: coreHeat }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: FLAME_VERT,
    fragmentShader: FLAME_TONGUE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  return { mat, uniforms };
}
function createCoreMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.9 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: FIREBALL_CORE_VERT,
    fragmentShader: FIREBALL_CORE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  return { mat, uniforms };
}
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _localDown = new THREE.Vector3(0, -1, 0);
const _quat = new THREE.Quaternion();
const _bootQuat = new THREE.Quaternion();
const _dirVec = new THREE.Vector3();
const _bootDir = new THREE.Vector3();
const _velDir = new THREE.Vector3();
const FIRE_STICK_COORDS = [
  [5.2, 4.2],
  [-5.5, -3.6],
  [11.8, -7.2],
  [-11.5, 8.2],
  [14, 10.5],
  [-13.5, -11]
];
class FlameMasterySystem {
  constructor(isSoftwareGl = false, includeArenaProps = false) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "items", []);
    __publicField(this, "smokePuffs", []);
    __publicField(this, "rings", []);
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "textures", []);
    // Environment Fire Sticks & Ignitable Ground Fire Patches
    __publicField(this, "hasArenaProps", false);
    __publicField(this, "woodStakeMat");
    __publicField(this, "ironBowlMat");
    __publicField(this, "propTex");
    __publicField(this, "fireSticks", []);
    __publicField(this, "groundFires", []);
    __publicField(this, "absorbWisps", []);
    __publicField(this, "absorbSourceTarget", new THREE.Vector3());
    // Active Flamethrower emitter window (Hand 1)
    __publicField(this, "streamActive", false);
    __publicField(this, "streamElapsed", 0);
    __publicField(this, "streamEmitAccum", 0);
    __publicField(this, "streamHeading", 0);
    __publicField(this, "streamHandToggle", false);
    __publicField(this, "streamCharge", 0);
    __publicField(this, "streamVolleyId", 0);
    // Rocket Boot Hover + Permanent Rocket Flight state (Ride button)
    __publicField(this, "leftJetGroup", new THREE.Group());
    __publicField(this, "rightJetGroup", new THREE.Group());
    __publicField(this, "leftHandJetGroup", new THREE.Group());
    __publicField(this, "rightHandJetGroup", new THREE.Group());
    __publicField(this, "leftJetUniforms");
    __publicField(this, "rightJetUniforms");
    __publicField(this, "leftHandJetUniforms");
    __publicField(this, "rightHandJetUniforms");
    __publicField(this, "leftNozzleMat");
    __publicField(this, "rightNozzleMat");
    __publicField(this, "hoverBlend", 0);
    __publicField(this, "flightJetBlend", 0);
    __publicField(this, "wasHovering", false);
    __publicField(this, "hoverPhase", 0);
    __publicField(this, "hoverEmberTimer", 0);
    __publicField(this, "hoverRingTimer", 0);
    __publicField(this, "hoverVx", 0);
    __publicField(this, "hoverVy", 0);
    __publicField(this, "hoverVz", 0);
    __publicField(this, "hoverPrevCharX", 0);
    __publicField(this, "hoverPrevCharZ", 0);
    __publicField(this, "hasHoverPrevPos", false);
    __publicField(this, "hoverHeading", 0);
    __publicField(this, "hoverIsFlight", false);
    __publicField(this, "globalTime", 0);
    // Audio telemetry queues
    __publicField(this, "pendingFireLaunches", []);
    __publicField(this, "pendingFireImpacts", []);
    __publicField(this, "hoverIgnitePending", 0);
    __publicField(this, "shieldBrokenPending", false);
    __publicField(this, "activeTheme", "training");
    __publicField(this, "activePropTint", new THREE.Color(16777215));
    __publicField(this, "activeWetness", 0);
    this.hasArenaProps = includeArenaProps;
    const flamePlaneGeo = new THREE.PlaneGeometry(1.12, 1.52, 4, 8);
    flamePlaneGeo.translate(0, 0.24, 0);
    const shieldPlaneGeo = new THREE.PlaneGeometry(1.32, 1.85, 4, 8);
    shieldPlaneGeo.translate(0, 0.85, 0);
    const coreGeo = new THREE.SphereGeometry(0.32, 20, 16);
    const jetPlaneGeo = new THREE.PlaneGeometry(0.42, 0.88, 3, 6);
    jetPlaneGeo.rotateZ(Math.PI);
    jetPlaneGeo.translate(0, -0.44, 0);
    const tailPlaneGeo = new THREE.PlaneGeometry(0.84, 1.95, 4, 8);
    tailPlaneGeo.rotateZ(Math.PI);
    tailPlaneGeo.translate(0, -0.88, 0);
    const emberGeo = new THREE.BoxGeometry(0.055, 0.22, 0.055);
    const nozzleGlowGeo = new THREE.SphereGeometry(0.09, 10, 8);
    const ringGeo = new THREE.RingGeometry(0.44, 0.82, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.geometries.push(
      flamePlaneGeo,
      shieldPlaneGeo,
      coreGeo,
      jetPlaneGeo,
      tailPlaneGeo,
      emberGeo,
      nozzleGlowGeo,
      ringGeo
    );
    const makeItem = (kind, idx) => {
      const group = new THREE.Group();
      const seed = (idx * 0.731 + 0.17) % 10;
      if (kind === "stream") {
        const { mat, uniforms } = createFlameMaterial(seed, 4.6, 1.25, 0.75, 1.05);
        this.materials.push(mat);
        const mesh2 = new THREE.Mesh(flamePlaneGeo, mat);
        group.add(mesh2);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: mesh2,
          flameUniforms: uniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 0,
          attackType: "hand1",
          kind,
          age: 0,
          delay: 0,
          duration: 0.48,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 1,
          spinPhase: 0,
          yawFacing: false
        };
        this.items.push(item2);
        return item2;
      }
      if (kind === "fireball" || kind === "absorbed") {
        const { mat: coreMat, uniforms: coreUniforms } = createCoreMaterial(seed);
        const { mat: auraMat, uniforms: flameUniforms } = createFlameMaterial(
          seed,
          4.4,
          1.15,
          0.7,
          1.25
        );
        const { mat: tailMat, uniforms: tailUniforms } = createFlameMaterial(
          seed + 3.7,
          5.2,
          1.2,
          0.95,
          1.15
        );
        this.materials.push(coreMat, auraMat, tailMat);
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        const auraMesh = new THREE.Mesh(flamePlaneGeo, auraMat);
        auraMesh.scale.set(1.38, 1.38, 1.38);
        const tailGroup = new THREE.Group();
        const tailA = new THREE.Mesh(tailPlaneGeo, tailMat);
        const tailB = new THREE.Mesh(tailPlaneGeo, tailMat);
        tailB.rotation.y = Math.PI / 2;
        tailGroup.add(tailA, tailB);
        tailGroup.visible = false;
        group.add(coreMesh, auraMesh, tailGroup);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: auraMesh,
          tailGroup,
          flameUniforms,
          tailUniforms,
          coreUniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 0,
          attackType: "hand2",
          kind,
          age: 0,
          delay: 0,
          duration: 1.8,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 1,
          spinPhase: 0,
          yawFacing: false
        };
        this.items.push(item2);
        return item2;
      }
      if (kind === "shield") {
        const { mat, uniforms } = createFlameMaterial(seed, 3.8, 1.25, 0.85, 1);
        this.materials.push(mat);
        const mesh2 = new THREE.Mesh(shieldPlaneGeo, mat);
        const meshSide = new THREE.Mesh(shieldPlaneGeo, mat);
        meshSide.rotation.y = Math.PI / 2.4;
        group.add(mesh2, meshSide);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: mesh2,
          flameUniforms: uniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 24,
          attackType: "leg1",
          kind,
          age: 0,
          delay: 0,
          duration: 2.4,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 2,
          spinPhase: 0,
          yawFacing: true
        };
        this.items.push(item2);
        return item2;
      }
      const emberMat = new THREE.MeshBasicMaterial({
        color: 16765040,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      this.materials.push(emberMat);
      const mesh = new THREE.Mesh(emberGeo, emberMat);
      group.add(mesh);
      group.visible = false;
      this.group.add(group);
      const item = {
        group,
        billboardMesh: mesh,
        emberMat,
        active: false,
        combatId: 0,
        charge: 0,
        wallHp: 0,
        attackType: "hand1",
        kind,
        age: 0,
        delay: 0,
        duration: 0.5,
        origin: new THREE.Vector3(),
        hoverPos: new THREE.Vector3(),
        launchTime: 0,
        launched: false,
        heading: 0,
        vel: new THREE.Vector3(),
        baseScale: 1,
        targetHeight: 1,
        spinPhase: 0,
        yawFacing: false
      };
      this.items.push(item);
      return item;
    };
    for (let i = 0; i < 64; i++) makeItem("stream", i);
    for (let i = 0; i < 14; i++) makeItem("fireball", i);
    for (let i = 0; i < 4; i++) makeItem("absorbed", i + 20);
    for (let i = 0; i < 14; i++) makeItem("shield", i);
    for (let i = 0; i < 72; i++) makeItem("ember", i);
    const smokeTex = createSmokeSpriteTexture();
    this.textures.push(smokeTex);
    for (let i = 0; i < 36; i++) {
      const sMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: 3880242,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      });
      this.materials.push(sMat);
      const sprite = new THREE.Sprite(sMat);
      sprite.visible = false;
      this.group.add(sprite);
      this.smokePuffs.push({
        sprite,
        mat: sMat,
        active: false,
        age: 0,
        duration: 1.05,
        vel: new THREE.Vector3(),
        baseScale: 0.9,
        maxOpacity: 0.45,
        seed: i * 1.37
      });
    }
    for (let i = 0; i < 16; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 16736792,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.materials.push(rMat);
      const mesh = new THREE.Mesh(ringGeo, rMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.rings.push({
        mesh,
        mat: rMat,
        active: false,
        age: 0,
        delay: 0,
        duration: 0.48,
        maxScale: 2
      });
    }
    if (includeArenaProps) {
      const propTex = createEnvironmentPropTextureSet(isSoftwareGl ? 2 : 8);
      this.propTex = propTex;
      const stakeGeo = new THREE.CylinderGeometry(0.055, 0.085, 1.35, 8);
      stakeGeo.translate(0, 0.675, 0);
      const bowlGeo = new THREE.CylinderGeometry(0.24, 0.12, 0.22, 10);
      bowlGeo.translate(0, 1.38, 0);
      const coalGeo = new THREE.DodecahedronGeometry(0.16, 0);
      coalGeo.translate(0, 1.44, 0);
      const baseStoneGeo = new THREE.CylinderGeometry(0.26, 0.34, 0.14, 8);
      baseStoneGeo.translate(0, 0.07, 0);
      const woodStakeMat = new THREE.MeshStandardMaterial({
        color: 6045996,
        map: propTex.wood.map,
        bumpMap: propTex.wood.bumpMap,
        bumpScale: 0.035,
        roughnessMap: propTex.wood.roughnessMap,
        roughness: 1,
        metalness: 0.04
      });
      const ironBowlMat = new THREE.MeshStandardMaterial({
        color: 4409943,
        bumpMap: propTex.metal.bumpMap,
        bumpScale: 0.025,
        roughnessMap: propTex.metal.roughnessMap,
        roughness: 0.72,
        metalness: 0.72
      });
      this.woodStakeMat = woodStakeMat;
      this.ironBowlMat = ironBowlMat;
      this.geometries.push(stakeGeo, bowlGeo, coalGeo, baseStoneGeo);
      this.materials.push(woodStakeMat, ironBowlMat);
      for (let i = 0; i < FIRE_STICK_COORDS.length; i++) {
        const [fx, fz] = FIRE_STICK_COORDS[i];
        const stickGroup = new THREE.Group();
        stickGroup.position.set(fx, 0, fz);
        const baseStone = new THREE.Mesh(baseStoneGeo, ironBowlMat);
        baseStone.receiveShadow = true;
        const stake = new THREE.Mesh(stakeGeo, woodStakeMat);
        stake.castShadow = !isSoftwareGl;
        const bowl = new THREE.Mesh(bowlGeo, ironBowlMat);
        bowl.castShadow = !isSoftwareGl;
        const coalMat = new THREE.MeshStandardMaterial({
          color: 4526597,
          emissive: 16731402,
          emissiveIntensity: 1.4,
          roughness: 0.6
        });
        this.materials.push(coalMat);
        const coal = new THREE.Mesh(coalGeo, coalMat);
        const { mat: fMat, uniforms: fUni } = createFlameMaterial(2.5 + i * 1.9, 4.1, 1.2, 0.78, 1.15);
        this.materials.push(fMat);
        const flameGroup = new THREE.Group();
        flameGroup.position.y = 1.42;
        const planeA = new THREE.Mesh(shieldPlaneGeo, fMat);
        const planeB = new THREE.Mesh(shieldPlaneGeo, fMat);
        planeB.rotation.y = Math.PI / 2;
        flameGroup.add(planeA, planeB);
        flameGroup.scale.set(0.62, 0.85, 0.62);
        stickGroup.add(baseStone, stake, bowl, coal, flameGroup);
        this.group.add(stickGroup);
        this.fireSticks.push({
          pos: new THREE.Vector3(fx, 1.5, fz),
          flameGroup,
          flameUniforms: fUni,
          coalMat,
          dousedTimer: 0,
          dimTimer: 0
        });
      }
    }
    const charDiscGeo = new THREE.CircleGeometry(0.65, 20);
    charDiscGeo.rotateX(-Math.PI / 2);
    this.geometries.push(charDiscGeo);
    for (let i = 0; i < 20; i++) {
      const gGroup = new THREE.Group();
      const charMat = new THREE.MeshBasicMaterial({
        color: 2821380,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      const { mat: pFlameMat, uniforms: pFlameUni } = createFlameMaterial(
        i * 1.43 + 0.7,
        4.4,
        1.28,
        0.75,
        1.15
      );
      this.materials.push(charMat, pFlameMat);
      const disc = new THREE.Mesh(charDiscGeo, charMat);
      disc.position.y = 0.014;
      const flameA = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      const flameB = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      flameB.rotation.y = Math.PI / 3;
      const flameC = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      flameC.rotation.y = Math.PI * 2 / 3;
      gGroup.add(disc, flameA, flameB, flameC);
      gGroup.visible = false;
      this.group.add(gGroup);
      this.groundFires.push({
        group: gGroup,
        flameUniforms: pFlameUni,
        charMat,
        pos: new THREE.Vector3(),
        active: false,
        age: 0,
        duration: 22,
        radius: 0.85
      });
    }
    for (let i = 0; i < 8; i++) {
      const { mat: wMat, uniforms: wUni } = createFlameMaterial(i * 1.7 + 0.3, 6.2, 1.15, 0.85, 1.3);
      this.materials.push(wMat);
      const wg = new THREE.Group();
      const m = new THREE.Mesh(flamePlaneGeo, wMat);
      wg.add(m);
      wg.visible = false;
      this.group.add(wg);
      this.absorbWisps.push({
        group: wg,
        uniforms: wUni,
        active: false,
        age: 0,
        duration: 0.36,
        startPos: new THREE.Vector3(),
        endPos: new THREE.Vector3(),
        arcOffset: new THREE.Vector3()
      });
    }
    const { mat: lJetMat, uniforms: lJetUniforms } = createFlameMaterial(1.3, 6.2, 1.05, 0.95, 1.35);
    const { mat: rJetMat, uniforms: rJetUniforms } = createFlameMaterial(4.9, 6.2, 1.05, 0.95, 1.35);
    this.leftJetUniforms = lJetUniforms;
    this.rightJetUniforms = rJetUniforms;
    this.leftNozzleMat = new THREE.MeshBasicMaterial({
      color: 16773818,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    this.rightNozzleMat = this.leftNozzleMat.clone();
    this.materials.push(lJetMat, rJetMat, this.leftNozzleMat, this.rightNozzleMat);
    const buildJet = (jetGroup, jetMat, nozzleMat) => {
      const sheetA = new THREE.Mesh(jetPlaneGeo, jetMat);
      const sheetB = new THREE.Mesh(jetPlaneGeo, jetMat);
      sheetB.rotation.y = Math.PI / 2;
      const nozzle = new THREE.Mesh(nozzleGlowGeo, nozzleMat);
      nozzle.position.y = -0.02;
      jetGroup.add(sheetA, sheetB, nozzle);
      jetGroup.visible = false;
      this.group.add(jetGroup);
    };
    buildJet(this.leftJetGroup, lJetMat, this.leftNozzleMat);
    buildJet(this.rightJetGroup, rJetMat, this.rightNozzleMat);
    const { mat: lhJetMat, uniforms: lhJetUni } = createFlameMaterial(2.7, 6.6, 1.05, 0.95, 1.35);
    const { mat: rhJetMat, uniforms: rhJetUni } = createFlameMaterial(6.1, 6.6, 1.05, 0.95, 1.35);
    this.leftHandJetUniforms = lhJetUni;
    this.rightHandJetUniforms = rhJetUni;
    this.materials.push(lhJetMat, rhJetMat);
    buildJet(this.leftHandJetGroup, lhJetMat, this.leftNozzleMat);
    buildJet(this.rightHandJetGroup, rhJetMat, this.rightNozzleMat);
  }
  acquire(kind) {
    let oldest = null;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.kind !== kind) continue;
      if (!it.active) return it;
      if (!oldest || it.age > oldest.age) oldest = it;
    }
    return oldest;
  }
  spawnRing(x, z, delay, maxScale, duration = 0.45, y = 0.018) {
    let slot = null;
    for (let i = 0; i < this.rings.length; i++) {
      if (!this.rings[i].active) {
        slot = this.rings[i];
        break;
      }
    }
    if (!slot) slot = this.rings[0];
    slot.active = true;
    slot.age = 0;
    slot.delay = delay;
    slot.duration = duration;
    slot.maxScale = maxScale;
    slot.mesh.position.set(x, y, z);
    slot.mesh.scale.setScalar(0.25);
    slot.mesh.visible = delay <= 0;
  }
  spawnEmbers(x, y, z, delay, count, spread = 2) {
    for (let i = 0; i < count; i++) {
      const e = this.acquire("ember");
      if (!e) return;
      const angle = i / count * Math.PI * 2 + i * 0.9;
      const speed = spread * (0.35 + i * 29 % 10 / 14);
      e.active = true;
      e.age = 0;
      e.delay = delay;
      e.duration = 0.48;
      e.origin.set(x, y, z);
      e.vel.set(Math.cos(angle) * speed, 1.8 + i * 17 % 10 * 0.28, Math.sin(angle) * speed);
      e.baseScale = 0.8 + i * 11 % 10 * 0.06;
      e.group.position.copy(e.origin);
      e.group.scale.setScalar(e.baseScale);
      e.group.visible = delay <= 0;
    }
  }
  spawnSmoke(x, y, z, vx = 0, vy = 1.4, vz = 0, baseScale = 0.85, maxOpacity = 0.42, duration = 1.05) {
    let slot = null;
    let oldest = this.smokePuffs[0];
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const s = this.smokePuffs[i];
      if (!s.active) {
        slot = s;
        break;
      }
      if (s.age > oldest.age) oldest = s;
    }
    const p = slot ?? oldest;
    if (!p) return;
    p.active = true;
    p.age = 0;
    p.duration = duration;
    p.vel.set(
      vx + (getActiveGameplayRng().next() - 0.5) * 0.75,
      vy + getActiveGameplayRng().next() * 0.7,
      vz + (getActiveGameplayRng().next() - 0.5) * 0.75
    );
    p.baseScale = baseScale;
    p.maxOpacity = maxOpacity;
    p.mat.color.setHex(getActiveGameplayRng().next() > 0.4 ? 3880242 : 5392452);
    p.mat.opacity = maxOpacity;
    p.sprite.position.set(x, Math.max(0.1, y), z);
    p.sprite.scale.setScalar(baseScale * 0.5);
    p.sprite.visible = true;
  }
  igniteGroundAt(x, z, radius = 0.88) {
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const dx = gf.pos.x - x;
      const dz = gf.pos.z - z;
      if (dx * dx + dz * dz < 1.15 * 1.15) {
        gf.age = Math.min(gf.age, 2);
        gf.radius = Math.min(1.35, Math.max(gf.radius, radius));
        return;
      }
    }
    let slot = null;
    let oldest = this.groundFires[0];
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) {
        slot = gf;
        break;
      }
      if (gf.age > oldest.age) oldest = gf;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = 0;
    target.duration = 22;
    target.radius = radius;
    target.pos.set(x, 0, z);
    target.group.position.set(x, 0, z);
    target.group.scale.setScalar(radius);
    target.group.visible = true;
  }
  /**
   * Called when Water, Ice, Earth, or Air strikes active ground flames or burning Fire Sticks!
   * Returns true if any flame was extinguished.
   */
  extinguishAt(x, z, radius) {
    let extinguished = false;
    const rSq = radius * radius;
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const dx = gf.pos.x - x;
      const dz = gf.pos.z - z;
      if (dx * dx + dz * dz <= (radius + gf.radius * 0.6) ** 2) {
        gf.active = false;
        gf.group.visible = false;
        extinguished = true;
      }
    }
    for (let i = 0; i < this.fireSticks.length; i++) {
      const st = this.fireSticks[i];
      if (st.dousedTimer > 0) continue;
      const dx = st.pos.x - x;
      const dz = st.pos.z - z;
      if (dx * dx + dz * dz <= rSq * 1.3) {
        st.dousedTimer = 7.5;
        extinguished = true;
      }
    }
    return extinguished;
  }
  getNearestActiveGroundFire(x, z) {
    let bestDist = Infinity;
    let best = null;
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const d = Math.hypot(gf.pos.x - x, gf.pos.z - z);
      if (d < bestDist) {
        bestDist = d;
        best = { x: gf.pos.x, z: gf.pos.z, dist: d };
      }
    }
    return best;
  }
  hasSpecialSourceNearby(charX, charZ, envFireSys, otherFireSys) {
    const maxSq = 3.85 * 3.85;
    const scan = (sys) => {
      for (let i = 0; i < sys.fireSticks.length; i++) {
        const st = sys.fireSticks[i];
        if (st.dousedTimer > 0) continue;
        const dx = st.pos.x - charX;
        const dz = st.pos.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      for (let i = 0; i < sys.groundFires.length; i++) {
        const gf = sys.groundFires[i];
        if (!gf.active) continue;
        const dx = gf.pos.x - charX;
        const dz = gf.pos.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      for (let i = 0; i < sys.items.length; i++) {
        const it = sys.items[i];
        if (!it.active || it.kind !== "shield" || it.wallHp <= 0) continue;
        const dx = it.group.position.x - charX;
        const dz = it.group.position.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      return false;
    };
    if (scan(this)) return true;
    if (envFireSys && envFireSys !== this && scan(envFireSys)) return true;
    if (otherFireSys && otherFireSys !== this && otherFireSys !== envFireSys && scan(otherFireSys)) {
      return true;
    }
    return false;
  }
  /**
   * Fire Special: Absorbs flames from a close-proximity Fire Stick, Ground Fire Patch, or Fire Wall,
   * pulling fire wisps into the Flame Master's hands and launching a huge Absorbed Inferno Fireball!
   */
  triggerSpecialAbsorb(charX, charY, charZ, heading, aimTarget, envFireSys, otherFireSys) {
    const maxDist = 3.85;
    let bestDist = maxDist;
    let foundSource = null;
    const scanSys = (sys) => {
      for (let i = 0; i < sys.fireSticks.length; i++) {
        const st = sys.fireSticks[i];
        if (st.dousedTimer > 0) continue;
        const d = Math.hypot(st.pos.x - charX, st.pos.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = { kind: "stick", sys, idx: i, x: st.pos.x, y: 1.5, z: st.pos.z };
        }
      }
      for (let i = 0; i < sys.groundFires.length; i++) {
        const gf = sys.groundFires[i];
        if (!gf.active) continue;
        const d = Math.hypot(gf.pos.x - charX, gf.pos.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = { kind: "patch", sys, idx: i, x: gf.pos.x, y: 0.35, z: gf.pos.z };
        }
      }
      for (let i = 0; i < sys.items.length; i++) {
        const it = sys.items[i];
        if (!it.active || it.kind !== "shield" || it.wallHp <= 0) continue;
        const d = Math.hypot(it.group.position.x - charX, it.group.position.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = {
            kind: "shield",
            sys,
            idx: i,
            x: it.group.position.x,
            y: 1,
            z: it.group.position.z
          };
        }
      }
    };
    scanSys(this);
    if (envFireSys && envFireSys !== this) scanSys(envFireSys);
    if (otherFireSys && otherFireSys !== this && otherFireSys !== envFireSys) scanSys(otherFireSys);
    if (!foundSource) {
      return { triggered: false, reason: "Move near a Fire Stick or Flame!" };
    }
    const src = foundSource;
    if (src.kind === "patch") {
      const gf = src.sys.groundFires[src.idx];
      gf.active = false;
      gf.group.visible = false;
    } else if (src.kind === "stick") {
      src.sys.fireSticks[src.idx].dimTimer = 2.6;
    }
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const gatherX = charX + fwdX * 0.55;
    const gatherY = charY + 1.18;
    const gatherZ = charZ + fwdZ * 0.55;
    this.absorbSourceTarget.set(gatherX, gatherY, gatherZ);
    for (let i = 0; i < 6; i++) {
      const w = this.absorbWisps[i];
      if (!w) break;
      w.active = true;
      w.age = 0;
      w.duration = 0.34 + i * 0.025;
      w.startPos.set(
        src.x + (getActiveGameplayRng().next() - 0.5) * 0.35,
        src.y + (getActiveGameplayRng().next() - 0.5) * 0.2,
        src.z + (getActiveGameplayRng().next() - 0.5) * 0.35
      );
      w.endPos.copy(this.absorbSourceTarget);
      w.arcOffset.set((getActiveGameplayRng().next() - 0.5) * 0.9, 0.35 + getActiveGameplayRng().next() * 0.5, (getActiveGameplayRng().next() - 0.5) * 0.9);
      w.group.position.copy(w.startPos);
      w.group.scale.setScalar(0.85);
      w.group.visible = true;
    }
    this.spawnRing(src.x, src.z, 0, 3.4, 0.48);
    this.spawnEmbers(src.x, src.y, src.z, 0, 14, 3.8);
    const fb = this.acquire("absorbed");
    if (fb) {
      fb.active = true;
      fb.combatId = _nextFireCombatId++;
      fb.charge = 1;
      fb.attackType = "hand2";
      fb.age = 0;
      fb.delay = 0.05;
      fb.duration = 3;
      fb.origin.set(gatherX, gatherY, gatherZ);
      fb.hoverPos.set(gatherX, gatherY, gatherZ);
      fb.launchTime = 0.38;
      fb.launched = false;
      fb.spawnFromRig = void 0;
      fb.heading = heading;
      const spd = 21.5;
      if (aimTarget) {
        const dx = aimTarget.x - gatherX;
        const dy = aimTarget.y - gatherY;
        const dz = aimTarget.z - gatherZ;
        const dist = Math.max(0.1, Math.hypot(dx, dy, dz));
        fb.vel.set(dx / dist * spd, dy / dist * spd, dz / dist * spd);
      } else {
        fb.vel.set(fwdX * spd, 0.2, fwdZ * spd);
      }
      fb.baseScale = 2.65;
      fb.spinPhase = 0;
      fb.group.position.copy(fb.hoverPos);
      fb.group.scale.setScalar(0.25);
      fb.group.visible = true;
      if (fb.tailGroup) fb.tailGroup.visible = false;
    }
    return { triggered: true };
  }
  spawnStreamPuff(x, y, z, heading, spread = 0.08, charge = 0, combatId = 0, aimSlopeY = 0) {
    const p = this.acquire("stream");
    if (!p) return;
    const yaw = heading + (getActiveGameplayRng().next() - 0.5) * spread;
    const pitch = aimSlopeY + (getActiveGameplayRng().next() - 0.44) * 0.07;
    const speed = (15.8 + getActiveGameplayRng().next() * 2.8) * (1 + charge * 0.26);
    p.active = true;
    p.combatId = combatId;
    p.charge = charge;
    p.attackType = "hand1";
    p.age = 0;
    p.delay = 0;
    p.duration = 0.72 + charge * 0.2;
    p.origin.set(x, y, z);
    p.heading = yaw;
    p.vel.set(Math.sin(yaw) * speed, pitch * speed + 0.65, Math.cos(yaw) * speed);
    p.baseScale = (1.15 + getActiveGameplayRng().next() * 0.48) * (1 + charge * 0.78);
    p.spinPhase = (getActiveGameplayRng().next() - 0.5) * 0.55;
    p.group.position.copy(p.origin);
    p.group.scale.setScalar(p.baseScale);
    p.group.visible = true;
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    const c = Math.max(0, Math.min(1, charge));
    const sizeScale = 1 + c * 0.85;
    const speedScale = 1 + c * 0.24;
    if (type === "hand1") {
      this.streamActive = true;
      this.streamElapsed = 0;
      this.streamEmitAccum = 0;
      this.streamHeading = heading;
      this.streamCharge = c;
      this.streamVolleyId = _nextFireCombatId++;
      this.spawnRing(charX + fwdX * 0.45, charZ + fwdZ * 0.45, 0.31, 2.8 * sizeScale, 0.56, charY + 0.02);
    } else if (type === "hand2") {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const fb = this.acquire("fireball");
        if (!fb) break;
        const sideSign = i % 2 === 0 ? 1 : -1;
        const slotIndex = Math.floor(i / 2);
        const sideDist = sideSign * (0.28 + slotIndex * 0.12);
        const fwdOffset = 0.55 - slotIndex * 0.08;
        const hoverY = charY + 1.28 + slotIndex * 0.15;
        const fx = charX + rightX * sideDist + fwdX * fwdOffset;
        const fz = charZ + rightZ * sideDist + fwdZ * fwdOffset;
        const delay = 0.21 + i * 0.048;
        const worldLaunch = 1.02 + i * 0.25;
        fb.active = true;
        fb.combatId = _nextFireCombatId++;
        fb.charge = c;
        fb.attackType = "hand2";
        fb.age = 0;
        fb.delay = delay;
        fb.duration = 2.65;
        fb.origin.set(fx, hoverY, fz);
        fb.hoverPos.set(fx, hoverY, fz);
        fb.launchTime = worldLaunch - delay;
        fb.launched = false;
        fb.spawnFromRig = void 0;
        fb.heading = heading;
        fb.vel.set(fwdX * 17.8 * speedScale, 0.12, fwdZ * 17.8 * speedScale);
        fb.baseScale = (1.18 + i % 2 * 0.16) * (1 + c * 0.7);
        fb.spinPhase = i * 1.1;
        fb.group.position.copy(fb.hoverPos);
        fb.group.scale.setScalar(0.1);
        fb.group.visible = false;
        if (fb.tailGroup) fb.tailGroup.visible = false;
      }
      this.spawnRing(charX, charZ, 0.21, 3.2 * (1 + c * 0.4), 0.6, charY + 0.02);
    } else if (type === "leg1") {
      const wallDist = 1.95;
      const count = 11;
      const castTime = 0.5;
      this.spawnRing(
        charX + fwdX * wallDist,
        charZ + fwdZ * wallDist,
        castTime,
        4.8 * (1 + c * 0.35),
        0.72,
        charY + 0.02
      );
      if (charY < 1.8) {
        this.igniteGroundAt(charX + fwdX * wallDist, charZ + fwdZ * wallDist, 1.35);
      }
      for (let i = 0; i < count; i++) {
        const col = this.acquire("shield");
        if (!col) break;
        const norm = (i - (count - 1) / 2) / ((count - 1) / 2);
        const lateral = norm * (2.2 + c * 0.6);
        const curveFwd = wallDist - Math.abs(norm) * 0.55;
        const px = charX + fwdX * curveFwd + rightX * lateral;
        const pz = charZ + fwdZ * curveFwd + rightZ * lateral;
        const centerBias = 1 - Math.abs(norm) * 0.22;
        col.active = true;
        col.combatId = _nextFireCombatId++;
        col.charge = c;
        col.wallHp = 28 + c * 36;
        col.attackType = "leg1";
        col.age = 0;
        col.delay = castTime + Math.abs(norm) * 0.06;
        col.duration = 3.6 + c * 1.2;
        col.origin.set(px, charY, pz);
        col.heading = heading;
        col.targetHeight = (2.15 + c * 0.85) * centerBias;
        col.baseScale = 1.45 * (1 + c * 0.32);
        col.spinPhase = i * 0.7;
        col.group.position.set(px, charY, pz);
        col.group.scale.set(1, 0.05, 1);
        col.group.visible = false;
        this.spawnEmbers(px, charY + 0.45, pz, castTime + 0.04, 3, 2.4);
      }
    } else if (type === "leg2") {
      const timings = [
        { t: 0.36, rigBone: "leftBoot" },
        { t: 0.98, rigBone: "rightBoot" }
      ];
      for (let i = 0; i < timings.length; i++) {
        const fb = this.acquire("fireball");
        if (!fb) break;
        const cfg = timings[i];
        fb.active = true;
        fb.combatId = _nextFireCombatId++;
        fb.charge = c;
        fb.attackType = "leg2";
        fb.age = 0;
        fb.delay = cfg.t;
        fb.duration = 2.05;
        fb.origin.set(charX + fwdX * 0.7, charY + 1.05, charZ + fwdZ * 0.7);
        fb.hoverPos.copy(fb.origin);
        fb.launchTime = 0;
        fb.launched = false;
        fb.spawnFromRig = cfg.rigBone;
        fb.heading = heading;
        fb.vel.set(fwdX * 18.4 * speedScale, 0.25, fwdZ * 18.4 * speedScale);
        fb.baseScale = 1.72 * sizeScale;
        fb.spinPhase = i * 2.1;
        fb.group.position.copy(fb.origin);
        fb.group.scale.setScalar(fb.baseScale);
        fb.group.visible = false;
        if (fb.tailGroup) fb.tailGroup.visible = false;
        this.spawnRing(charX + fwdX * 0.45, charZ + fwdZ * 0.45, cfg.t, 3 * sizeScale, 0.52, charY + 0.02);
      }
    }
  }
  syncRocketJetsToAnchors(rig) {
    const downThrust = 1.18 + Math.max(-0.35, Math.min(0.65, this.hoverVy * 0.14));
    _velDir.set(-this.hoverVx * 0.145, -downThrust, -this.hoverVz * 0.145);
    if (_velDir.lengthSq() < 1e-5) {
      _velDir.set(-Math.sin(this.hoverHeading) * 0.25, -1, -Math.cos(this.hoverHeading) * 0.25);
    }
    _velDir.normalize();
    const orientJet = (anchor, jetGroup, velWeight) => {
      anchor.getWorldPosition(_tmpVec);
      anchor.getWorldQuaternion(_bootQuat);
      jetGroup.position.copy(_tmpVec);
      _bootDir.copy(_localDown).applyQuaternion(_bootQuat);
      _bootDir.lerp(_velDir, velWeight);
      if (_bootDir.y > -0.14 && !this.hoverIsFlight) {
        _bootDir.y = -0.14;
      }
      if (_bootDir.lengthSq() < 1e-5) _bootDir.copy(_velDir);
      _bootDir.normalize();
      if (_bootDir.y > 0.996) {
        _bootDir.set(_velDir.x, 0.95, _velDir.z).normalize();
      }
      jetGroup.quaternion.setFromUnitVectors(_localDown, _bootDir);
    };
    if (this.hoverBlend >= 0.02) {
      orientJet(rig.leftBootAnchor, this.leftJetGroup, this.hoverIsFlight ? 0.36 : 0.28);
      orientJet(rig.rightBootAnchor, this.rightJetGroup, this.hoverIsFlight ? 0.36 : 0.28);
    }
    if (this.flightJetBlend > 0.03) {
      orientJet(rig.leftHandAnchor, this.leftHandJetGroup, 0.48);
      orientJet(rig.rightHandAnchor, this.rightHandJetGroup, 0.48);
    }
  }
  updateRocketHover(active, isFlight, rig, charX, charZ, heading, speedMs, dt, charVy = 0) {
    if (active && !this.wasHovering) {
      this.hoverIgnitePending = isFlight ? 1 : 0.72;
      this.spawnRing(charX, charZ, 0, isFlight ? 3 : 2.4, 0.48);
      this.spawnEmbers(charX, 0.15, charZ, 0, isFlight ? 16 : 12, 2.8);
    }
    this.wasHovering = active;
    const target = active ? 1 : 0;
    this.hoverBlend = THREE.MathUtils.damp(this.hoverBlend, target, active ? 9 : 11, dt);
    this.flightJetBlend = THREE.MathUtils.damp(this.flightJetBlend, active && isFlight ? 1 : 0, 9, dt);
    this.hoverHeading = heading;
    this.hoverIsFlight = isFlight;
    if (this.hoverBlend < 0.02) {
      this.leftJetGroup.visible = false;
      this.rightJetGroup.visible = false;
      this.leftHandJetGroup.visible = false;
      this.rightHandJetGroup.visible = false;
      this.hasHoverPrevPos = false;
      this.hoverVx = 0;
      this.hoverVy = 0;
      this.hoverVz = 0;
      return 0;
    }
    if (this.hasHoverPrevPos && dt > 1e-4) {
      const instVx = THREE.MathUtils.clamp((charX - this.hoverPrevCharX) / dt, -14, 14);
      const instVz = THREE.MathUtils.clamp((charZ - this.hoverPrevCharZ) / dt, -14, 14);
      this.hoverVx = THREE.MathUtils.damp(this.hoverVx, instVx, 12, dt);
      this.hoverVz = THREE.MathUtils.damp(this.hoverVz, instVz, 12, dt);
    } else {
      this.hoverVx = Math.sin(heading) * speedMs;
      this.hoverVz = Math.cos(heading) * speedMs;
      this.hasHoverPrevPos = true;
    }
    this.hoverPrevCharX = charX;
    this.hoverPrevCharZ = charZ;
    this.hoverVy = THREE.MathUtils.damp(this.hoverVy, charVy, 12, dt);
    this.hoverPhase += dt * (4 + speedMs * 0.6);
    const bob = Math.sin(this.hoverPhase * 0.75) * 0.038 * this.hoverBlend;
    const hoverLift = active && !isFlight ? this.hoverBlend * 0.66 + bob : 0;
    const speedRatio = Math.min(1, speedMs / 8);
    const flickerL = 0.88 + Math.sin(this.hoverPhase * 8.1) * 0.16;
    const flickerR = 0.88 + Math.cos(this.hoverPhase * 7.6) * 0.16;
    const jetLen = (0.85 + speedRatio * 0.55 + this.flightJetBlend * 0.35) * this.hoverBlend;
    this.leftJetUniforms.uTime.value = this.globalTime;
    this.rightJetUniforms.uTime.value = this.globalTime + 0.45;
    this.leftJetUniforms.uOpacity.value = 0.92 * this.hoverBlend;
    this.rightJetUniforms.uOpacity.value = 0.92 * this.hoverBlend;
    this.leftNozzleMat.opacity = 0.85 * this.hoverBlend;
    this.rightNozzleMat.opacity = 0.85 * this.hoverBlend;
    this.leftJetGroup.visible = true;
    this.leftJetGroup.scale.set(this.hoverBlend, jetLen * flickerL, this.hoverBlend);
    this.rightJetGroup.visible = true;
    this.rightJetGroup.scale.set(this.hoverBlend, jetLen * flickerR, this.hoverBlend);
    if (this.flightJetBlend > 0.03) {
      const handJetLen = (0.62 + speedRatio * 0.48) * this.flightJetBlend;
      const handScale = 0.68 * this.flightJetBlend;
      this.leftHandJetUniforms.uTime.value = this.globalTime + 0.25;
      this.rightHandJetUniforms.uTime.value = this.globalTime + 0.7;
      this.leftHandJetUniforms.uOpacity.value = 0.88 * this.flightJetBlend;
      this.rightHandJetUniforms.uOpacity.value = 0.88 * this.flightJetBlend;
      this.leftHandJetGroup.visible = true;
      this.leftHandJetGroup.scale.set(handScale, handJetLen * flickerL, handScale);
      this.rightHandJetGroup.visible = true;
      this.rightHandJetGroup.scale.set(handScale, handJetLen * flickerR, handScale);
    } else {
      this.leftHandJetGroup.visible = false;
      this.rightHandJetGroup.visible = false;
    }
    this.syncRocketJetsToAnchors(rig);
    if (active) {
      this.hoverEmberTimer += dt * (1 + speedRatio * 1.6);
      if (this.hoverEmberTimer >= 0.075) {
        this.hoverEmberTimer = 0;
        rig.leftBootAnchor.getWorldPosition(_tmpVec);
        rig.rightBootAnchor.getWorldPosition(_tmpVec2);
        const side = getActiveGameplayRng().next() > 0.5 ? _tmpVec : _tmpVec2;
        this.spawnEmbers(side.x, Math.max(0.08, side.y - 0.12), side.z, 0, 2, 1.5);
      }
      if (!isFlight) {
        this.hoverRingTimer += dt;
        if (this.hoverRingTimer >= 0.28) {
          this.hoverRingTimer = 0;
          this.spawnRing(charX, charZ, 0, 1.45 + speedRatio * 0.5, 0.42);
        }
      }
    }
    return hoverLift;
  }
  update(dt, rig, heading, cameraQuat, cameraPos, aimTarget) {
    this.globalTime += dt;
    if (this.hasArenaProps) {
      for (let i = 0; i < this.fireSticks.length; i++) {
        const st = this.fireSticks[i];
        if (st.dousedTimer > 0) st.dousedTimer = Math.max(0, st.dousedTimer - dt);
        if (st.dimTimer > 0) st.dimTimer = Math.max(0, st.dimTimer - dt);
        if (st.dousedTimer > 0) {
          st.flameGroup.visible = false;
          st.coalMat.emissiveIntensity = 0.2;
        } else {
          st.flameGroup.visible = true;
          const dimScale = st.dimTimer > 0 ? 0.35 + 0.65 * (1 - st.dimTimer / 2.6) : 1;
          const flick = (0.95 + Math.sin(this.globalTime * 7.2 + i) * 0.08) * dimScale;
          st.flameGroup.scale.set(0.62 * flick, 0.85 * flick, 0.62 * flick);
          st.flameUniforms.uTime.value = this.globalTime;
          st.flameUniforms.uOpacity.value = 0.88 * dimScale;
          st.coalMat.emissiveIntensity = 1.35 * dimScale;
        }
      }
    }
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      gf.age += dt;
      const fadeIn = Math.min(1, gf.age / 0.25);
      const fadeOut = gf.age > gf.duration - 2.5 ? Math.max(0, (gf.duration - gf.age) / 2.5) : 1;
      const s = gf.radius * (0.4 + 0.6 * fadeIn) * fadeOut;
      gf.group.scale.set(s, s * (0.72 + Math.sin(this.globalTime * 8 + i) * 0.08), s);
      gf.flameUniforms.uTime.value = this.globalTime;
      gf.flameUniforms.uOpacity.value = 0.82 * fadeIn * fadeOut;
      gf.charMat.opacity = 0.72 * fadeIn * fadeOut;
      if (getActiveGameplayRng().next() < dt * 2.2) {
        this.spawnEmbers(
          gf.pos.x + (getActiveGameplayRng().next() - 0.5) * 0.6,
          0.16,
          gf.pos.z + (getActiveGameplayRng().next() - 0.5) * 0.6,
          0,
          1,
          1.2
        );
      }
      if (gf.age >= gf.duration) {
        gf.active = false;
        gf.group.visible = false;
      }
    }
    for (let i = 0; i < this.absorbWisps.length; i++) {
      const w = this.absorbWisps[i];
      if (!w.active) continue;
      w.age += dt;
      const p = Math.min(1, w.age / w.duration);
      const ease = p * p * (3 - 2 * p);
      w.group.position.lerpVectors(w.startPos, w.endPos, ease);
      w.group.position.addScaledVector(w.arcOffset, Math.sin(ease * Math.PI));
      w.group.quaternion.copy(cameraQuat);
      w.group.scale.setScalar(1.05 * (1 - p * 0.45));
      w.uniforms.uTime.value = this.globalTime;
      w.uniforms.uOpacity.value = 0.92 * Math.sin(p * Math.PI);
      if (p >= 1) {
        w.active = false;
        w.group.visible = false;
      }
    }
    this.syncRocketJetsToAnchors(rig);
    if (this.streamActive) {
      this.streamElapsed += dt;
      this.streamHeading = heading;
      if (this.streamElapsed >= 0.31 && this.streamElapsed <= 1.36) {
        this.streamEmitAccum += dt;
        while (this.streamEmitAccum >= 0.022) {
          this.streamEmitAccum -= 0.022;
          this.streamHandToggle = !this.streamHandToggle;
          if (this.streamHandToggle) {
            rig.rightHandAnchor.getWorldPosition(_tmpVec);
          } else {
            rig.leftHandAnchor.getWorldPosition(_tmpVec);
          }
          let puffHeading = this.streamHeading;
          let slopeY = 0;
          if (aimTarget) {
            const adx = aimTarget.x - _tmpVec.x;
            const adz = aimTarget.z - _tmpVec.z;
            const aDist = Math.hypot(adx, adz);
            if (aDist > 0.25) {
              puffHeading = Math.atan2(adx, adz);
              slopeY = THREE.MathUtils.clamp((aimTarget.y - _tmpVec.y) / aDist, -0.85, 0.85);
            }
          }
          this.spawnStreamPuff(
            _tmpVec.x,
            _tmpVec.y,
            _tmpVec.z,
            puffHeading,
            0.08,
            this.streamCharge,
            this.streamVolleyId,
            slopeY
          );
          if (getActiveGameplayRng().next() > 0.3) {
            this.spawnEmbers(_tmpVec.x, _tmpVec.y, _tmpVec.z, 0, 1, 2.8);
          }
        }
      }
      if (this.streamElapsed > 1.48) {
        this.streamActive = false;
      }
    }
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active) continue;
      it.age += dt;
      if (it.age < it.delay) {
        it.group.visible = false;
        continue;
      }
      it.group.visible = true;
      const t = it.age - it.delay;
      if (it.kind === "stream") {
        const p = Math.min(1, t / it.duration);
        const curlAngle = t * 14 + it.spinPhase * 9;
        it.vel.x += Math.cos(curlAngle) * 3.4 * dt;
        it.vel.z += Math.sin(curlAngle) * 3.4 * dt;
        it.vel.y += (2.4 + p * 4.4) * dt;
        it.vel.multiplyScalar(Math.max(0.28, 1 - (0.78 + p * 0.65) * dt));
        it.group.position.addScaledVector(it.vel, dt);
        if (p > 0.48 && getActiveGameplayRng().next() < dt * 7.5) {
          this.spawnSmoke(
            it.group.position.x,
            it.group.position.y + 0.25,
            it.group.position.z,
            it.vel.x * 0.14,
            1.45,
            it.vel.z * 0.14,
            it.baseScale * 0.78,
            0.36,
            0.85
          );
        }
        if (p > 0.58 && it.group.position.y < 1.15 && getActiveGameplayRng().next() < 0.11) {
          this.igniteGroundAt(it.group.position.x, it.group.position.z, 0.96);
        }
        it.billboardMesh.quaternion.copy(cameraQuat);
        it.billboardMesh.rotateZ(it.spinPhase * (0.45 + p * 1.15) + Math.sin(t * 9) * 0.14);
        const grow = it.baseScale * (0.95 + p * 2.35);
        it.group.scale.set(grow * (1 + p * 0.18), grow * (1.1 + p * 0.52), grow);
        if (it.flameUniforms) {
          it.flameUniforms.uTime.value = this.globalTime;
          it.flameUniforms.uOpacity.value = Math.max(
            0,
            0.92 * Math.min(1, p * 7.5) * Math.pow(1 - p, 1.2)
          );
          it.flameUniforms.uCoreHeat.value = Math.max(0.18, 1.42 * (1 - p * 0.82));
        }
        if (p >= 1) {
          it.active = false;
          it.group.visible = false;
        }
      } else if (it.kind === "fireball" || it.kind === "absorbed") {
        if (t < it.launchTime) {
          const riseP = Math.min(1, t / Math.max(0.14, it.launchTime * 0.85));
          const pulse = 1 + Math.sin((t + it.spinPhase) * 14) * 0.08;
          it.group.position.set(
            it.hoverPos.x,
            it.hoverPos.y + Math.sin(t * 7 + it.spinPhase) * 0.03,
            it.hoverPos.z
          );
          it.group.scale.setScalar(it.baseScale * riseP * pulse);
          it.billboardMesh.quaternion.copy(cameraQuat);
          if (it.tailGroup) it.tailGroup.visible = false;
          if (it.coreUniforms) {
            it.coreUniforms.uTime.value = this.globalTime;
            it.coreUniforms.uOpacity.value = 0.92;
          }
          if (it.flameUniforms) {
            it.flameUniforms.uTime.value = this.globalTime;
            it.flameUniforms.uOpacity.value = 0.88;
          }
        } else {
          if (!it.launched) {
            it.launched = true;
            if (it.spawnFromRig === "rightBoot") {
              rig.rightBootAnchor.getWorldPosition(_tmpVec);
              it.group.position.copy(_tmpVec);
            } else if (it.spawnFromRig === "leftBoot") {
              rig.leftBootAnchor.getWorldPosition(_tmpVec);
              it.group.position.copy(_tmpVec);
            }
            if (aimTarget) {
              const spd = it.vel.length();
              _dirVec.subVectors(aimTarget, it.group.position);
              if (_dirVec.lengthSq() > 0.09 && spd > 0.5) {
                _dirVec.normalize().multiplyScalar(spd);
                it.vel.copy(_dirVec);
              }
            }
            this.pendingFireLaunches.push({
              charge: it.charge,
              kind: it.kind,
              attackType: it.attackType,
              x: it.group.position.x,
              y: it.group.position.y,
              z: it.group.position.z,
              vx: it.vel.x,
              vy: it.vel.y,
              vz: it.vel.z
            });
            this.spawnEmbers(it.group.position.x, it.group.position.y, it.group.position.z, 0, 8, 2.8);
          }
          it.vel.y += (it.kind === "absorbed" ? 0.55 : 0.85) * dt;
          it.group.position.addScaledVector(it.vel, dt);
          it.billboardMesh.quaternion.copy(cameraQuat);
          if (getActiveGameplayRng().next() < dt * (it.kind === "absorbed" ? 22 : 12)) {
            this.spawnSmoke(
              it.group.position.x,
              it.group.position.y + 0.1,
              it.group.position.z,
              it.vel.x * 0.08,
              1.35,
              it.vel.z * 0.08,
              it.baseScale * 0.62,
              0.38,
              0.92
            );
          }
          if (getActiveGameplayRng().next() < dt * 16) {
            this.spawnEmbers(it.group.position.x, it.group.position.y, it.group.position.z, 0, 1, 1.8);
          }
          if (it.tailGroup) {
            it.tailGroup.visible = true;
            _dirVec.copy(it.vel).normalize();
            _quat.setFromUnitVectors(_upAxis, _dirVec);
            it.tailGroup.quaternion.copy(_quat);
          }
          if (it.group.position.y <= 0.28) {
            this.igniteGroundAt(
              it.group.position.x,
              it.group.position.z,
              it.kind === "absorbed" ? 1.25 : 0.85
            );
            it.active = false;
            it.group.visible = false;
            this.spawnRing(it.group.position.x, it.group.position.z, 0, it.kind === "absorbed" ? 3.2 : 1.9, 0.46);
            this.spawnEmbers(it.group.position.x, 0.2, it.group.position.z, 0, 10, 3);
            this.spawnSmoke(it.group.position.x, 0.35, it.group.position.z, 0, 2.1, 0, it.baseScale * 1.15, 0.52, 1.25);
            continue;
          }
          const fade = t > it.duration - 0.35 ? Math.max(0.05, (it.duration - t) / 0.35) : 1;
          it.group.scale.setScalar(it.baseScale * fade);
          if (it.coreUniforms) {
            it.coreUniforms.uTime.value = this.globalTime;
            it.coreUniforms.uOpacity.value = 0.92 * fade;
          }
          if (it.flameUniforms) {
            it.flameUniforms.uTime.value = this.globalTime;
            it.flameUniforms.uOpacity.value = 0.88 * fade;
          }
          if (it.tailUniforms) {
            it.tailUniforms.uTime.value = this.globalTime;
            it.tailUniforms.uOpacity.value = 0.9 * fade;
          }
          if (t >= it.duration) {
            if (it.group.position.y < 1.8) {
              this.igniteGroundAt(it.group.position.x, it.group.position.z, 0.82);
            }
            it.active = false;
            it.group.visible = false;
          }
        }
      } else if (it.kind === "shield") {
        const riseDur = 0.28;
        const fadeDur = 0.45;
        let hRatio = 1;
        if (t < riseDur) {
          const p = t / riseDur;
          hRatio = 1 - Math.pow(1 - p, 3);
        } else if (t > it.duration - fadeDur) {
          hRatio = Math.max(0.02, (it.duration - t) / fadeDur);
        }
        const flicker = 1 + Math.sin(t * 18 + it.spinPhase) * 0.06;
        it.group.scale.set(
          it.baseScale,
          Math.max(0.04, it.targetHeight * hRatio * flicker),
          it.baseScale
        );
        const dx = cameraPos.x - it.group.position.x;
        const dz = cameraPos.z - it.group.position.z;
        it.group.rotation.set(0, Math.atan2(dx, dz), 0);
        const alphaScale = t > it.duration - fadeDur ? Math.max(0, (it.duration - t) / fadeDur) : 1;
        if (it.flameUniforms) {
          it.flameUniforms.uTime.value = this.globalTime;
          it.flameUniforms.uOpacity.value = 0.82 * alphaScale;
        }
        if (t >= it.duration) {
          it.active = false;
          it.group.visible = false;
        }
      } else if (it.kind === "ember") {
        const p = Math.min(1, t / it.duration);
        it.vel.y += 2.1 * dt;
        it.group.position.addScaledVector(it.vel, dt);
        _dirVec.copy(it.vel);
        if (_dirVec.lengthSq() > 1e-4) {
          _dirVec.normalize();
          it.group.quaternion.setFromUnitVectors(_upAxis, _dirVec);
        }
        it.group.scale.set(
          it.baseScale * (1 - p * 0.6),
          it.baseScale * (1.2 - p),
          it.baseScale * (1 - p * 0.6)
        );
        if (it.emberMat) {
          it.emberMat.opacity = Math.max(0, 0.92 * (1 - p));
        }
        if (p >= 1) {
          it.active = false;
          it.group.visible = false;
        }
      }
    }
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const s = this.smokePuffs[i];
      if (!s.active) continue;
      s.age += dt;
      const p = Math.min(1, s.age / s.duration);
      s.vel.x += Math.sin(this.globalTime * 4.2 + s.seed) * 0.65 * dt;
      s.vel.z += Math.cos(this.globalTime * 3.8 + s.seed) * 0.65 * dt;
      s.vel.multiplyScalar(Math.max(0.25, 1 - 1.15 * dt));
      s.vel.y += 1.45 * dt;
      s.sprite.position.addScaledVector(s.vel, dt);
      s.sprite.scale.setScalar(s.baseScale * (0.65 + p * 2.15));
      s.mat.opacity = s.maxOpacity * Math.sin(p * Math.PI * 0.85) * (1 - p);
      if (p >= 1) {
        s.active = false;
        s.sprite.visible = false;
      }
    }
    for (let i = 0; i < this.rings.length; i++) {
      const ring = this.rings[i];
      if (!ring.active) continue;
      ring.age += dt;
      if (ring.age < ring.delay) {
        ring.mesh.visible = false;
        continue;
      }
      ring.mesh.visible = true;
      const p = Math.min(1, (ring.age - ring.delay) / ring.duration);
      const ease = 1 - Math.pow(1 - p, 2);
      ring.mesh.scale.setScalar(0.3 + ease * ring.maxScale);
      ring.mat.opacity = 0.45 * (1 - p);
      if (p >= 1) {
        ring.active = false;
        ring.mesh.visible = false;
      }
    }
  }
  collectOffenses(out) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.age < it.delay) continue;
      if (it.kind === "absorbed") {
        if (!it.launched) continue;
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: "hand2",
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: 1.15,
          damage: 32,
          knockback: 14.5,
          launchVy: 5.8,
          strength: 42,
          causesKnockdown: true
        });
      } else if (it.kind === "fireball") {
        if (!it.launched) continue;
        const isBig = it.attackType === "leg2";
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: it.attackType,
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: (isBig ? 0.72 : 0.54) * (1 + it.charge * 0.6),
          damage: (isBig ? 15 : 6.8) * (1 + it.charge * 1.1),
          knockback: (isBig ? 10.2 : 4.8) * (1 + it.charge * 0.85),
          launchVy: isBig ? 4 + it.charge * 3.6 : it.charge > 0.6 ? 2.5 : 0.6,
          strength: (isBig ? 25 : 13) * (1 + it.charge * 1.15),
          causesKnockdown: isBig ? it.charge > 0.3 : it.charge > 0.68
        });
      } else if (it.kind === "stream") {
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: "hand1",
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: 0.64 * (1 + it.charge * 0.62),
          damage: 15 * (1 + it.charge * 1.05),
          knockback: 7.2 * (1 + it.charge * 0.75),
          launchVy: 2 + it.charge * 2.6,
          strength: 20 * (1 + it.charge * 1.1),
          causesKnockdown: it.charge > 0.55
        });
      }
    }
  }
  collectWalls(out) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.kind !== "shield" || it.age < it.delay || it.wallHp <= 0) continue;
      out.push({
        id: it.combatId,
        element: "fire",
        kind: "fire_wall",
        pos: it.group.position.clone(),
        heading: it.heading,
        radius: 0.62 * (1 + it.charge * 0.32),
        height: it.targetHeight * 1.6,
        hp: it.wallHp
      });
    }
  }
  consumeOffense(id) {
    let emitted = false;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.combatId !== id) continue;
      if (!emitted) {
        emitted = true;
        const imp = it.kind === "absorbed" ? 1.15 : it.attackType === "leg2" ? 0.92 + it.charge * 0.2 : 0.65 + it.charge * 0.3;
        this.pendingFireImpacts.push({
          intensity: imp,
          isSteam: false,
          x: it.group.position.x,
          y: it.group.position.y,
          z: it.group.position.z,
          vx: it.vel.x,
          vy: it.vel.y,
          vz: it.vel.z,
          hasPos: true
        });
      }
      if (it.group.position.y < 2.2) {
        this.igniteGroundAt(
          it.group.position.x,
          it.group.position.z,
          it.kind === "absorbed" ? 1.55 : 1.05
        );
      }
      this.spawnRing(
        it.group.position.x,
        it.group.position.z,
        0,
        it.kind === "absorbed" ? 4.4 : 2.5,
        0.44,
        Math.max(0.03, it.group.position.y)
      );
      this.spawnEmbers(
        it.group.position.x,
        Math.max(0.2, it.group.position.y),
        it.group.position.z,
        0,
        it.kind === "absorbed" ? 18 : 9,
        it.kind === "absorbed" ? 4.2 : 3.2
      );
      this.spawnSmoke(
        it.group.position.x,
        Math.max(0.25, it.group.position.y),
        it.group.position.z,
        0,
        2.2,
        0,
        it.kind === "absorbed" ? 1.8 : 1.05,
        0.55,
        1.25
      );
      it.active = false;
      it.group.visible = false;
    }
  }
  redirectOffense(id, newVel) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.combatId !== id) continue;
      if (it.kind === "fireball" || it.kind === "stream" || it.kind === "absorbed") {
        it.vel.copy(newVel);
      }
    }
  }
  damageWall(id, dmg) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.kind !== "shield" || it.combatId !== id) continue;
      it.wallHp -= dmg;
      this.spawnEmbers(it.group.position.x, 0.8, it.group.position.z, 0, 3, 2);
      if (dmg >= 10) {
        this.pendingFireImpacts.push({
          intensity: Math.min(0.85, 0.45 + dmg / 65),
          isSteam: false,
          x: it.group.position.x,
          y: 0.9,
          z: it.group.position.z,
          vx: 0,
          vy: 0,
          vz: 0,
          hasPos: true
        });
      }
      if (it.wallHp <= 0) {
        it.active = false;
        it.group.visible = false;
        let anyLeft = false;
        for (let k = 0; k < this.items.length; k++) {
          const other = this.items[k];
          if (other.active && other.kind === "shield" && other.wallHp > 0) {
            anyLeft = true;
            break;
          }
        }
        if (!anyLeft) {
          this.shieldBrokenPending = true;
        }
      }
    }
  }
  notifyFireImpact(intensity, isSteam = false, x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0, hasPos = false) {
    this.pendingFireImpacts.push({
      intensity: Math.max(0.3, Math.min(1.25, intensity)),
      isSteam,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      hasPos
    });
  }
  consumeFireImpact() {
    if (this.pendingFireImpacts.length === 0) return null;
    return this.pendingFireImpacts.shift() ?? null;
  }
  consumeFireLaunch() {
    if (this.pendingFireLaunches.length === 0) return null;
    return this.pendingFireLaunches.shift() ?? null;
  }
  consumeHoverIgnite() {
    const val = this.hoverIgnitePending;
    this.hoverIgnitePending = 0;
    return val;
  }
  consumeShieldBroken() {
    if (!this.shieldBrokenPending) return false;
    this.shieldBrokenPending = false;
    return true;
  }
  isStreamActive() {
    return this.streamActive;
  }
  isShieldActive() {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.active && it.kind === "shield" && it.wallHp > 0) return true;
    }
    return false;
  }
  isBarragePreLaunchActive() {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.active && it.kind === "fireball" && it.attackType === "hand2" && !it.launched) return true;
    }
    return false;
  }
  isKickWaveActive() {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.active && it.kind === "fireball" && it.attackType === "leg2" && !it.launched) return true;
    }
    return false;
  }
  isSpecialPreLaunchActive() {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.active && it.kind === "absorbed" && !it.launched) return true;
    }
    return false;
  }
  isPreLaunchActive() {
    if (this.streamActive && this.streamElapsed < 0.31) return true;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active) continue;
      if ((it.kind === "fireball" || it.kind === "absorbed") && !it.launched) return true;
      if (it.kind === "shield" && it.age < it.delay) return true;
    }
    return false;
  }
  interruptPreLaunch() {
    if (this.streamActive && this.streamElapsed < 0.31) {
      this.streamActive = false;
    }
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active) continue;
      if ((it.kind === "fireball" || it.kind === "absorbed") && !it.launched) {
        it.active = false;
        it.group.visible = false;
      } else if (it.kind === "shield" && it.age < it.delay) {
        it.active = false;
        it.group.visible = false;
      }
    }
  }
  getHoverBlend() {
    return this.hoverBlend;
  }
  getFlightJetBlend() {
    return this.flightJetBlend;
  }
  clearAll() {
    this.streamActive = false;
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false;
      this.items[i].group.visible = false;
    }
    for (let i = 0; i < this.smokePuffs.length; i++) {
      this.smokePuffs[i].active = false;
      this.smokePuffs[i].sprite.visible = false;
    }
    for (let i = 0; i < this.groundFires.length; i++) {
      this.groundFires[i].active = false;
      this.groundFires[i].group.visible = false;
    }
    for (let i = 0; i < this.absorbWisps.length; i++) {
      this.absorbWisps[i].active = false;
      this.absorbWisps[i].group.visible = false;
    }
    for (let i = 0; i < this.fireSticks.length; i++) {
      this.fireSticks[i].dousedTimer = 0;
      this.fireSticks[i].dimTimer = 0;
    }
    this.leftJetGroup.visible = false;
    this.rightJetGroup.visible = false;
    this.leftHandJetGroup.visible = false;
    this.rightHandJetGroup.visible = false;
    this.hoverBlend = 0;
    this.flightJetBlend = 0;
    this.wasHovering = false;
    this.pendingFireLaunches.length = 0;
    this.pendingFireImpacts.length = 0;
    this.hoverIgnitePending = 0;
    this.shieldBrokenPending = false;
  }
  applyPropHarmony() {
    if (!this.hasArenaProps) return;
    const theme = this.activeTheme;
    if (theme === "earth") {
      this.woodStakeMat?.color.setHex(7690555);
      this.ironBowlMat?.color.setHex(6575172);
    } else if (theme === "fire") {
      this.woodStakeMat?.color.setHex(4469556);
      this.ironBowlMat?.color.setHex(8928806);
    } else if (theme === "air") {
      this.woodStakeMat?.color.setHex(10726582);
      this.ironBowlMat?.color.setHex(13937238);
    } else if (theme === "water") {
      this.woodStakeMat?.color.setHex(5993096);
      this.ironBowlMat?.color.setHex(9876427);
    } else {
      this.woodStakeMat?.color.setHex(6045996);
      this.ironBowlMat?.color.setHex(4409943);
    }
    this.woodStakeMat?.color.multiply(this.activePropTint);
    this.ironBowlMat?.color.multiply(this.activePropTint);
    if (this.woodStakeMat) {
      this.woodStakeMat.roughness = THREE.MathUtils.lerp(0.88, 0.5, this.activeWetness);
    }
    if (this.ironBowlMat) {
      this.ironBowlMat.roughness = THREE.MathUtils.lerp(0.42, 0.24, this.activeWetness);
    }
  }
  setArenaTheme(theme) {
    this.activeTheme = theme;
    this.applyPropHarmony();
  }
  setAtmosphereLook(propTint, wetness) {
    this.activePropTint.copy(propTint);
    this.activeWetness = wetness;
    this.applyPropHarmony();
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.propTex?.dispose();
  }
}
export {
  FlameMasterySystem
};
