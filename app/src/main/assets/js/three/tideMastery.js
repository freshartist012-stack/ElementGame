var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { getActiveGameplayRng } from "../utils/rng.js";
import { createEnvironmentPropTextureSet } from "./textures.js";
let _nextWaterCombatId = 3e5;
const WATER_THEME_PALETTES = {
  training: {
    deep: 342133,
    mid: 1608391,
    sky: 12445948,
    sun: 16776434,
    ice: 10281727,
    iceEmissive: 1460856,
    mist: 15136767,
    dropWater: 8116479,
    dropIce: 14677759,
    lakeBed: 2503746,
    shoreRock: 6450040,
    bucketShell: 8083e3,
    bucketHoop: 4936544
  },
  earth: {
    deep: 674386,
    mid: 2398620,
    sky: 16048054,
    sun: 16773580,
    ice: 10939352,
    iceEmissive: 1463900,
    mist: 15661556,
    dropWater: 8378575,
    dropIce: 14875637,
    lakeBed: 4865323,
    shoreRock: 9336666,
    bucketShell: 8149302,
    bucketHoop: 10188604
  },
  fire: {
    deep: 1058885,
    mid: 2845066,
    sky: 15775122,
    sun: 16766886,
    ice: 11586275,
    iceEmissive: 2046556,
    mist: 16180956,
    dropWater: 7977180,
    dropIce: 14674935,
    lakeBed: 2958372,
    shoreRock: 4997184,
    bucketShell: 4600884,
    bucketHoop: 11162922
  },
  air: {
    deep: 871032,
    mid: 3515860,
    sky: 14676735,
    sun: 16777215,
    ice: 12906239,
    iceEmissive: 1857925,
    mist: 15923967,
    dropWater: 10150655,
    dropIce: 15661823,
    lakeBed: 4675942,
    shoreRock: 12108491,
    bucketShell: 10584922,
    bucketHoop: 13741412
  },
  water: {
    deep: 273250,
    mid: 1936352,
    sky: 10415871,
    sun: 15268863,
    ice: 9167615,
    iceEmissive: 1199490,
    mist: 14612479,
    dropWater: 7591167,
    dropIce: 14284543,
    lakeBed: 2177614,
    shoreRock: 10405084,
    bucketShell: 5993869,
    bucketHoop: 13165040
  }
};
const WATER_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vec4 mvPos = viewMatrix * worldPos;
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const WATER_STREAM_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uFlowSpeed;
  uniform vec3 uDeepColor;
  uniform vec3 uMidColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 41.3);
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
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.12 + vec2(5.3, 9.7);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Physical water Fresnel (F0 ~ 0.02, crisp grazing sky mirror)
    float fresnel = 0.04 + 0.96 * pow(1.0 - ndotv, 3.0);

    float t = uTime * uFlowSpeed + uSeed * 3.7;
    vec2 flowUv = vec2(vUv.x * 6.8 - t * 0.92, vUv.y * 4.8);
    float warp = fbm(flowUv + vec2(sin(vUv.x * 5.0 - t * 0.6) * 0.4, 0.0));
    float streakA = fbm(flowUv * 1.45 + vec2(warp * 1.35, -t * 0.25));
    float streakB = noise(vec2(vUv.x * 18.0 - t * 1.65 + warp * 1.25, vUv.y * 11.0 - uSeed));
    float crest = smoothstep(0.55, 0.89, streakA * 0.6 + streakB * 0.46);

    // Perturb surface normal with turbulent capillary ripples for sparkling wet specular glints
    vec3 rippleN = normalize(N + vec3((streakA - 0.5) * 0.42, (streakB - 0.5) * 0.36, (warp - 0.5) * 0.16));
    vec3 L = normalize(vec3(0.45, 0.82, 0.36));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(rippleN, H), 0.0), 72.0);
    float sparkle = pow(max(dot(rippleN, normalize(vec3(-0.35, 0.86, 0.42) + V)), 0.0), 30.0) * 0.38;

    vec3 colFoam = mix(vec3(0.92, 0.98, 1.0), uSunColor, 0.28);

    vec3 color = mix(uDeepColor, uMidColor, clamp(ndotv * 0.44 + streakA * 0.56, 0.0, 1.0));
    color = mix(color, uSkyColor, fresnel * 0.76);
    color = mix(color, colFoam, clamp(crest * 0.8, 0.0, 1.0));
    color += uSunColor * (spec * 1.28 + sparkle);

    float endFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    float alpha = clamp((0.54 + fresnel * 0.42 + crest * 0.36) * endFade * uOpacity, 0.0, 0.96);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(color, alpha);
  }
`
);
const WATER_POOL_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uRippleTime;
  uniform float uIsPuddle;
  uniform vec3 uDeepColor;
  uniform vec3 uMidColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 41.3);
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

  void main() {
    vec2 c = vUv - vec2(0.5);
    float rawR = length(c) * 2.0;

    // Floor puddles get organic splashed shapes & subtle wet stone edge; lake/buckets fit container rims cleanly
    float shapeWarp = 0.0;
    if (uIsPuddle > 0.5) {
      float n1 = noise(c * 4.4 + vec2(uSeed * 2.3, -uSeed * 1.7)) - 0.5;
      float n2 = noise(c * 9.2 + vec2(-uSeed * 1.4, uSeed * 2.9)) - 0.5;
      shapeWarp = n1 * 0.34 + n2 * 0.14;
    }
    float r = rawR + shapeWarp;
    if (r > 1.0) discard;

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - ndotv, 2.7);

    float t = uTime * 1.45 + uSeed * 5.1;
    float causticA = noise(vUv * 8.8 + vec2(t * 0.32, -t * 0.24));
    float causticB = noise(vUv * 15.2 + vec2(-t * 0.38, t * 0.28 + causticA * 0.65));
    float caustic = smoothstep(0.45, 0.88, mix(causticA, causticB, 0.52));

    // Perturbed capillary normal for sun glint sparkles across lake, buckets & puddles
    vec3 rippleN = normalize(N + vec3((causticA - 0.5) * 0.36, 0.0, (causticB - 0.5) * 0.36));
    vec3 L = normalize(vec3(0.45, 0.84, 0.32));
    vec3 H = normalize(L + V);
    float sunSpec = pow(max(dot(rippleN, H), 0.0), 86.0);

    // Extraction ripple wave + trailing secondary concentric wavelet
    float ripWave = 0.0;
    if (uRippleTime > 0.0 && uRippleTime < 1.45) {
      float targetR = uRippleTime * 0.92;
      float bandA = exp(-pow((r - targetR) * 11.0, 2.0));
      float bandB = exp(-pow((r - max(0.0, targetR - 0.16)) * 13.0, 2.0)) * 0.55;
      ripWave = (bandA + bandB) * (1.0 - uRippleTime / 1.45);
    }

    // Thin surface-tension meniscus highlight & damp stone perimeter darkening for puddles
    float innerRimFoam = exp(-pow((r - 0.86) * 17.0, 2.0)) * (0.28 + 0.22 * causticA);
    float wetStoneHalo = uIsPuddle > 0.5 ? smoothstep(0.84, 0.99, r) : 0.0;
    float edgeFeather = smoothstep(1.0, uIsPuddle > 0.5 ? 0.78 : 0.74, r);

    vec3 colGlint = mix(vec3(0.92, 0.98, 1.0), uSunColor, 0.35);
    vec3 colWater = mix(uDeepColor, uMidColor, 0.28 + caustic * 0.48 + r * 0.14);
    colWater = mix(colWater, uSkyColor, fresnel * 0.58);
    colWater = mix(colWater, colGlint, clamp(caustic * 0.24 + ripWave * 0.85 + innerRimFoam * 0.55, 0.0, 1.0));
    colWater += uSunColor * (sunSpec * 0.95);
    // Darken wet edge gently where water wets stone
    colWater = mix(colWater, uDeepColor * 0.55, wetStoneHalo * 0.48);

    float baseAlpha = uIsPuddle > 0.5 ? 0.64 : 0.76;
    float alpha = (baseAlpha + fresnel * 0.2 + ripWave * 0.2) * edgeFeather * uOpacity;
    gl_FragColor = vec4(colWater, clamp(alpha, 0.0, 0.95));
  }
`
);
function createWaterStreamMaterial(seed, flowSpeed = 3.6) {
  const pal = WATER_THEME_PALETTES.training;
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.92 },
    uFlowSpeed: { value: flowSpeed },
    uDeepColor: { value: new THREE.Color(pal.deep) },
    uMidColor: { value: new THREE.Color(pal.mid) },
    uSkyColor: { value: new THREE.Color(pal.sky) },
    uSunColor: { value: new THREE.Color(pal.sun) }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_STREAM_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createWaterPoolMaterial(seed, isPuddle = false) {
  const pal = WATER_THEME_PALETTES.training;
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.88 },
    uRippleTime: { value: 99 },
    uIsPuddle: { value: isPuddle ? 1 : 0 },
    uDeepColor: { value: new THREE.Color(pal.deep) },
    uMidColor: { value: new THREE.Color(pal.mid) },
    uSkyColor: { value: new THREE.Color(pal.sky) },
    uSunColor: { value: new THREE.Color(pal.sun) }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_POOL_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  return { mat, uniforms };
}
const _tangent = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _prevNormal = new THREE.Vector3();
const _upRef = new THREE.Vector3(0, 1, 0);
const _altRef = new THREE.Vector3(1, 0, 0);
const _pelvisWorld = new THREE.Vector3();
const _ptA = new THREE.Vector3();
const _ptB = new THREE.Vector3();
const _sourcePos = new THREE.Vector3();
const _ringTarget = new THREE.Vector3();
const _handPos = new THREE.Vector3();
const _dirVec = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const TUBE_RADIAL = 12;
class DynamicWaterTube {
  constructor(segs, seed, flowSpeed = 4.2) {
    __publicField(this, "mesh");
    __publicField(this, "geometry");
    __publicField(this, "mat");
    __publicField(this, "uniforms");
    __publicField(this, "spinePoints", []);
    __publicField(this, "segs");
    __publicField(this, "positions");
    __publicField(this, "normals");
    this.segs = segs;
    const rings = segs + 1;
    const vertsPerRing = TUBE_RADIAL + 1;
    const vertCount = rings * vertsPerRing;
    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      for (let j = 0; j <= TUBE_RADIAL; j++) {
        const v = j / TUBE_RADIAL;
        const idx = i * vertsPerRing + j;
        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;
      }
      this.spinePoints.push(new THREE.Vector3());
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < TUBE_RADIAL; j++) {
        const a = i * vertsPerRing + j;
        const b = (i + 1) * vertsPerRing + j;
        const c = (i + 1) * vertsPerRing + (j + 1);
        const d = i * vertsPerRing + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("normal", new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);
    const { mat, uniforms } = createWaterStreamMaterial(seed, flowSpeed);
    this.mat = mat;
    this.uniforms = uniforms;
    this.mesh = new THREE.Mesh(this.geometry, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  updateMesh(baseRadius, tipRadius, waveAmp, wavePhase) {
    const vertsPerRing = TUBE_RADIAL + 1;
    for (let i = 0; i <= this.segs; i++) {
      const u = i / this.segs;
      const pCurr = this.spinePoints[i];
      const pPrev = this.spinePoints[Math.max(0, i - 1)];
      const pNext = this.spinePoints[Math.min(this.segs, i + 1)];
      _tangent.subVectors(pNext, pPrev);
      if (_tangent.lengthSq() < 1e-6) _tangent.set(0, 0, 1);
      else _tangent.normalize();
      if (i === 0) {
        const ref = Math.abs(_tangent.y) > 0.86 ? _altRef : _upRef;
        _binormal.crossVectors(_tangent, ref).normalize();
        _normal.crossVectors(_binormal, _tangent).normalize();
      } else {
        _normal.copy(_prevNormal).addScaledVector(_tangent, -_prevNormal.dot(_tangent));
        if (_normal.lengthSq() < 1e-5) {
          const ref = Math.abs(_tangent.y) > 0.86 ? _altRef : _upRef;
          _binormal.crossVectors(_tangent, ref).normalize();
          _normal.crossVectors(_binormal, _tangent).normalize();
        } else {
          _normal.normalize();
          _binormal.crossVectors(_tangent, _normal).normalize();
        }
      }
      _prevNormal.copy(_normal);
      const wavePulse = 1 + Math.sin(u * 11 - wavePhase * 8) * waveAmp;
      const endsTaper = Math.sin(u * Math.PI);
      const r = THREE.MathUtils.lerp(baseRadius, tipRadius, u) * (0.38 + 0.62 * endsTaper) * wavePulse;
      for (let j = 0; j <= TUBE_RADIAL; j++) {
        const theta = j / TUBE_RADIAL * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const nx = _normal.x * cos + _binormal.x * sin;
        const ny = _normal.y * cos + _binormal.y * sin;
        const nz = _normal.z * cos + _binormal.z * sin;
        const idx = (i * vertsPerRing + j) * 3;
        this.positions[idx] = pCurr.x + nx * r;
        this.positions[idx + 1] = pCurr.y + ny * r;
        this.positions[idx + 2] = pCurr.z + nz * r;
        this.normals[idx] = nx;
        this.normals[idx + 1] = ny;
        this.normals[idx + 2] = nz;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }
}
function createIceCrystalTextureSet() {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#242424";
  rCtx.fillRect(0, 0, size, size);
  let seed = 918273;
  const rand = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 18 + rand() * 54;
    const h = 14 + rand() * 48;
    const angle = rand() * Math.PI;
    const shade = Math.round(105 + rand() * 85);
    const rShade = Math.round(18 + rand() * 54);
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(angle);
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(-w * 0.5, -h * 0.5, w, h);
    bCtx.restore();
    rCtx.save();
    rCtx.translate(x, y);
    rCtx.rotate(angle);
    rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
    rCtx.fillRect(-w * 0.5, -h * 0.5, w, h);
    rCtx.restore();
  }
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1 + rand() * 2.4;
    bCtx.fillStyle = "rgba(235, 235, 235, 0.36)";
    bCtx.beginPath();
    bCtx.arc(x, y, rad, 0, Math.PI * 2);
    bCtx.fill();
    rCtx.fillStyle = "rgba(170, 170, 170, 0.4)";
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }
  for (let i = 0; i < 26; i++) {
    let x = rand() * size;
    let y = rand() * size;
    const segs = 3 + Math.floor(rand() * 4);
    bCtx.strokeStyle = "rgba(42, 42, 42, 0.65)";
    bCtx.lineWidth = 0.9 + rand() * 1.3;
    rCtx.strokeStyle = "rgba(195, 195, 195, 0.72)";
    rCtx.lineWidth = 1.1 + rand() * 1.5;
    bCtx.beginPath();
    rCtx.beginPath();
    bCtx.moveTo(x, y);
    rCtx.moveTo(x, y);
    for (let s = 0; s < segs; s++) {
      x += (rand() - 0.5) * 44;
      y += (rand() - 0.5) * 44;
      bCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    bCtx.stroke();
    rCtx.stroke();
  }
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.colorSpace = THREE.NoColorSpace;
  bump.needsUpdate = true;
  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;
  roughness.colorSpace = THREE.NoColorSpace;
  roughness.needsUpdate = true;
  return { bump, roughness };
}
function createWaterMistTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  const lobes = [
    { x: 64, y: 64, r: 52, a: 0.34 },
    { x: 48, y: 56, r: 34, a: 0.28 },
    { x: 80, y: 60, r: 32, a: 0.25 },
    { x: 62, y: 78, r: 36, a: 0.24 }
  ];
  for (const l of lobes) {
    const grad = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
    grad.addColorStop(0, `rgba(242, 250, 255, ${l.a})`);
    grad.addColorStop(0.55, `rgba(214, 240, 255, ${l.a * 0.42})`);
    grad.addColorStop(1, "rgba(195, 232, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createIceSpikeGeometry(seed) {
  const geo = new THREE.ConeGeometry(0.46, 1, 6, 2);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const j = Math.sin(v.x * 13 + seed * 2.1) * Math.cos(v.z * 11 - seed * 1.7);
    v.x *= 0.85 + j * 0.25;
    v.z *= 0.85 + j * 0.25;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
class TideMasterySystem {
  constructor(isSoftwareGl, includeArenaWater = true) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "textures", []);
    __publicField(this, "globalTime", 0);
    // Environment Water Sources (Lake + 6 Composite Wooden/Iron Buckets + Puddles)
    __publicField(this, "lakeCenter", new THREE.Vector3(-7.5, 0, -6.5));
    __publicField(this, "lakeRadius", 3.2);
    __publicField(this, "lakeUniforms");
    __publicField(this, "lakeBedMat");
    __publicField(this, "shoreRockMat");
    __publicField(this, "bucketShellMat");
    __publicField(this, "bucketHoopMat");
    __publicField(this, "propTex");
    __publicField(this, "lakeRippleAge", 99);
    __publicField(this, "buckets", []);
    __publicField(this, "puddles", []);
    __publicField(this, "droplets", []);
    __publicField(this, "mistPuffs", []);
    __publicField(this, "mistCooldown", 0);
    __publicField(this, "currentTheme", "training");
    __publicField(this, "ambientBlend", 0);
    __publicField(this, "prevCharX", 0);
    __publicField(this, "prevCharZ", 0);
    __publicField(this, "hasPrevChar", false);
    __publicField(this, "stepRippleCooldown", 0);
    // Core Flowing Water Ribbon Engine (Source -> Orbital Ring around Character -> Action)
    __publicField(this, "feedTube");
    __publicField(this, "ringTubeA");
    __publicField(this, "ringTubeB");
    __publicField(this, "ringTubeC");
    __publicField(this, "ambientTube");
    __publicField(this, "octopusTubes", []);
    __publicField(this, "punchJetTube");
    __publicField(this, "punchCrestTube");
    // Water Special: 4 Heavy Surging Water Source Tentacles erupting from nearest Reservoir toward enemy
    __publicField(this, "specialTubes", []);
    __publicField(this, "specialActive", false);
    __publicField(this, "specialAge", 0);
    __publicField(this, "specialDuration", 1.62);
    __publicField(this, "specialSourcePos", new THREE.Vector3());
    __publicField(this, "specialTargetPos", new THREE.Vector3());
    __publicField(this, "specialHeading", 0);
    __publicField(this, "specialCombatIds", [0, 0, 0, 0]);
    __publicField(this, "specialConsumed", [false, false, false, false]);
    __publicField(this, "specialSplashed", [false, false, false, false]);
    // Active Attack Sequencers
    __publicField(this, "hasArenaProps", true);
    __publicField(this, "activeKind", "none");
    __publicField(this, "attackAge", 0);
    __publicField(this, "attackHeading", 0);
    __publicField(this, "attackCharge", 0);
    __publicField(this, "punchCombatId", 0);
    __publicField(this, "punchActive", false);
    __publicField(this, "whipCombatIds", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipConsumed", [false, false, false, false, false, false]);
    __publicField(this, "whipHeadings", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipPitchSlopes", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipTargetDist", [14.5, 14.5, 14.5, 14.5, 14.5, 14.5]);
    __publicField(this, "whipHeadingLocked", [false, false, false, false, false, false]);
    __publicField(this, "punchHeading", 0);
    __publicField(this, "punchPitchSlope", 0);
    __publicField(this, "punchHeadingLocked", false);
    __publicField(this, "wallCombatId", 0);
    __publicField(this, "wallHp", 0);
    __publicField(this, "charPos", new THREE.Vector3());
    __publicField(this, "drawSource", new THREE.Vector3());
    __publicField(this, "punchTipPos", new THREE.Vector3());
    __publicField(this, "punchSplashed", false);
    __publicField(this, "punchLaunchSplashed", false);
    __publicField(this, "punchSplashEventPending", false);
    __publicField(this, "punchSplashIntensity", 1);
    __publicField(this, "punchSplashEmitted", false);
    __publicField(this, "punchDisturbed", false);
    __publicField(this, "whipSplashed", [false, false, false, false, false, false]);
    __publicField(this, "whipSplashEmitted", [false, false, false, false, false, false]);
    __publicField(this, "whipSplashPendingIntensity", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "octopusDisturbed", false);
    __publicField(this, "freezeRayEmitted", false);
    __publicField(this, "freezeRayEventPending", false);
    __publicField(this, "freezeRayIntensity", 1);
    __publicField(this, "freezeSpikePendingIntensity", [0, 0, 0, 0, 0, 0, 0, 0]);
    __publicField(this, "freezeDisturbed", false);
    __publicField(this, "ringDispersionDropped", false);
    __publicField(this, "ringDisturbed", false);
    // Leg 2: Freeze Blast Ice Spikes + Melting -> Puddles
    __publicField(this, "iceSpikes", []);
    // Ride slot: Sky Ice Ride Ramp + Melting Trailing Ice Bridge
    __publicField(this, "iceSledGroup", new THREE.Group());
    __publicField(this, "iceSledMat");
    __publicField(this, "iceSledMesh");
    __publicField(this, "iceTrailPool", []);
    __publicField(this, "iceRideBlend", 0);
    __publicField(this, "wasIceRiding", false);
    __publicField(this, "iceClimbY", 0);
    __publicField(this, "iceTrailTimer", 0);
    __publicField(this, "iceTrailFrozenEvent", false);
    __publicField(this, "icePhase", 0);
    __publicField(this, "activeSkyColor", new THREE.Color(12445948));
    __publicField(this, "activeSunColor", new THREE.Color(16776434));
    __publicField(this, "activeRockTint", new THREE.Color(16777215));
    __publicField(this, "activeMoodScale", 1);
    __publicField(this, "activeWetness", 0);
    __publicField(this, "activeEnvIntensity", 0.9);
    __publicField(this, "hasCustomAtmos", false);
    this.hasArenaProps = includeArenaWater;
    if (includeArenaWater) {
      const propTex = createEnvironmentPropTextureSet(isSoftwareGl ? 2 : 8);
      this.propTex = propTex;
      const lakeGroup = new THREE.Group();
      lakeGroup.position.copy(this.lakeCenter);
      const lakeBedGeo = new THREE.CircleGeometry(this.lakeRadius + 0.12, 36);
      lakeBedGeo.rotateX(-Math.PI / 2);
      const lakeBedMat = new THREE.MeshStandardMaterial({
        color: 2503746,
        map: propTex.stone.map,
        bumpMap: propTex.stone.bumpMap,
        bumpScale: 0.045,
        roughnessMap: propTex.stone.roughnessMap,
        roughness: 1,
        metalness: 0.05
      });
      this.lakeBedMat = lakeBedMat;
      const lakeBed = new THREE.Mesh(lakeBedGeo, lakeBedMat);
      lakeBed.position.y = 8e-3;
      lakeBed.receiveShadow = true;
      lakeGroup.add(lakeBed);
      const { mat: lakeWaterMat, uniforms: lakeUni } = createWaterPoolMaterial(0.4);
      this.lakeUniforms = lakeUni;
      const lakeWaterGeo = new THREE.CircleGeometry(this.lakeRadius, 40);
      lakeWaterGeo.rotateX(-Math.PI / 2);
      const lakeWater = new THREE.Mesh(lakeWaterGeo, lakeWaterMat);
      lakeWater.position.y = 0.035;
      lakeGroup.add(lakeWater);
      const shoreRockGeo = new THREE.DodecahedronGeometry(0.32, 1);
      const shoreRockMat = new THREE.MeshStandardMaterial({
        color: 6450040,
        map: propTex.stone.map,
        bumpMap: propTex.stone.bumpMap,
        bumpScale: 0.055,
        roughnessMap: propTex.stone.roughnessMap,
        roughness: 0.96,
        metalness: 0.04
      });
      this.shoreRockMat = shoreRockMat;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const wobble = Math.sin(i * 2.7) * 0.14;
        const dist = this.lakeRadius + 0.12 + wobble;
        const rock = new THREE.Mesh(shoreRockGeo, shoreRockMat);
        rock.position.set(Math.cos(a) * dist, 0.055, Math.sin(a) * dist);
        rock.scale.set(1.2 + i % 3 * 0.35, 0.36 + i % 2 * 0.18, 0.95 + i % 4 * 0.2);
        rock.rotation.set(i * 0.4, -a, i * 0.25);
        rock.castShadow = !isSoftwareGl;
        rock.receiveShadow = true;
        lakeGroup.add(rock);
      }
      this.group.add(lakeGroup);
      this.geometries.push(lakeBedGeo, lakeWaterGeo, shoreRockGeo);
      this.materials.push(lakeBedMat, lakeWaterMat, shoreRockMat);
    }
    const bucketCoords = [
      [4.5, -3.5],
      [-4.2, 4.2],
      [11.5, 6.5],
      [-12.5, 5.5],
      [9.5, -10.5],
      [-2.5, -12]
    ];
    if (includeArenaWater) {
      const propTex = this.propTex;
      const barrelOuterGeo = new THREE.CylinderGeometry(0.24, 0.19, 0.46, 16, 1, true);
      barrelOuterGeo.translate(0, 0.23, 0);
      const barrelBottomGeo = new THREE.CircleGeometry(0.19, 16);
      barrelBottomGeo.rotateX(-Math.PI / 2);
      const hoopGeo = new THREE.TorusGeometry(0.228, 0.014, 8, 24);
      hoopGeo.rotateX(Math.PI / 2);
      const handleGeo = new THREE.TorusGeometry(0.235, 0.011, 8, 20, Math.PI);
      const bucketWaterGeo = new THREE.CircleGeometry(0.21, 20);
      bucketWaterGeo.rotateX(-Math.PI / 2);
      const woodMat = new THREE.MeshStandardMaterial({
        color: 8083e3,
        map: propTex.wood.map,
        bumpMap: propTex.wood.bumpMap,
        bumpScale: 0.035,
        roughnessMap: propTex.wood.roughnessMap,
        roughness: 1,
        metalness: 0.04,
        side: THREE.DoubleSide
      });
      const ironHoopMat = new THREE.MeshStandardMaterial({
        color: 4936544,
        bumpMap: propTex.metal.bumpMap,
        bumpScale: 0.025,
        roughnessMap: propTex.metal.roughnessMap,
        roughness: 0.72,
        metalness: 0.74
      });
      this.bucketShellMat = woodMat;
      this.bucketHoopMat = ironHoopMat;
      this.geometries.push(barrelOuterGeo, barrelBottomGeo, hoopGeo, handleGeo, bucketWaterGeo);
      this.materials.push(woodMat, ironHoopMat);
      for (let i = 0; i < bucketCoords.length; i++) {
        const [bx, bz] = bucketCoords[i];
        const bGroup = new THREE.Group();
        bGroup.position.set(bx, 0, bz);
        const shell = new THREE.Mesh(barrelOuterGeo, woodMat);
        shell.castShadow = !isSoftwareGl;
        shell.receiveShadow = true;
        const bottom = new THREE.Mesh(barrelBottomGeo, woodMat);
        bottom.position.y = 0.02;
        const hoopLow = new THREE.Mesh(hoopGeo, ironHoopMat);
        hoopLow.position.y = 0.11;
        hoopLow.scale.setScalar(0.92);
        const hoopHigh = new THREE.Mesh(hoopGeo, ironHoopMat);
        hoopHigh.position.y = 0.36;
        hoopHigh.scale.setScalar(1.02);
        const handle = new THREE.Mesh(handleGeo, ironHoopMat);
        handle.position.y = 0.44;
        handle.rotation.x = 0.55;
        handle.rotation.y = i * 0.9;
        const { mat: bwMat, uniforms: bwUni } = createWaterPoolMaterial(1.7 + i * 2.1);
        this.materials.push(bwMat);
        const waterMesh = new THREE.Mesh(bucketWaterGeo, bwMat);
        waterMesh.position.y = 0.4;
        bGroup.add(shell, bottom, hoopLow, hoopHigh, handle, waterMesh);
        this.group.add(bGroup);
        this.buckets.push({
          pos: new THREE.Vector3(bx, 0.4, bz),
          waterMesh,
          poolUniforms: bwUni,
          fillLevel: 1,
          rippleAge: 99
        });
      }
    } else {
      for (let i = 0; i < bucketCoords.length; i++) {
        const [bx, bz] = bucketCoords[i];
        this.buckets.push({
          pos: new THREE.Vector3(bx, 0.4, bz),
          fillLevel: 1,
          rippleAge: 99
        });
      }
    }
    const puddleGeo = new THREE.CircleGeometry(0.62, 24);
    puddleGeo.rotateX(-Math.PI / 2);
    this.geometries.push(puddleGeo);
    for (let i = 0; i < 24; i++) {
      const { mat: pMat, uniforms: pUni } = createWaterPoolMaterial(3.3 + i * 0.7, true);
      this.materials.push(pMat);
      const mesh = new THREE.Mesh(puddleGeo, pMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.puddles.push({
        mesh,
        uniforms: pUni,
        active: false,
        age: 0,
        duration: 16,
        maxScale: 1,
        rippleAge: 99
      });
    }
    this.feedTube = new DynamicWaterTube(24, 1.1, 4.8);
    this.ringTubeA = new DynamicWaterTube(32, 2.2, 4.4);
    this.ringTubeB = new DynamicWaterTube(32, 3.3, 4.9);
    this.ringTubeC = new DynamicWaterTube(32, 4.4, 3.8);
    this.ambientTube = new DynamicWaterTube(28, 7.7, 3.4);
    this.punchJetTube = new DynamicWaterTube(28, 5.5, 6.8);
    this.punchCrestTube = new DynamicWaterTube(28, 5.9, 7.6);
    this.group.add(
      this.feedTube.mesh,
      this.ringTubeA.mesh,
      this.ringTubeB.mesh,
      this.ringTubeC.mesh,
      this.ambientTube.mesh,
      this.punchJetTube.mesh,
      this.punchCrestTube.mesh
    );
    this.geometries.push(
      this.feedTube.geometry,
      this.ringTubeA.geometry,
      this.ringTubeB.geometry,
      this.ringTubeC.geometry,
      this.ambientTube.geometry,
      this.punchJetTube.geometry,
      this.punchCrestTube.geometry
    );
    this.materials.push(
      this.feedTube.mat,
      this.ringTubeA.mat,
      this.ringTubeB.mat,
      this.ringTubeC.mat,
      this.ambientTube.mat,
      this.punchJetTube.mat,
      this.punchCrestTube.mat
    );
    for (let i = 0; i < 6; i++) {
      const whip = new DynamicWaterTube(24, 6.1 + i * 1.3, 5.4);
      this.group.add(whip.mesh);
      this.geometries.push(whip.geometry);
      this.materials.push(whip.mat);
      this.octopusTubes.push(whip);
    }
    for (let i = 0; i < 4; i++) {
      const specTube = new DynamicWaterTube(26, 9.2 + i * 1.7, 6.1);
      this.group.add(specTube.mesh);
      this.geometries.push(specTube.geometry);
      this.materials.push(specTube.mat);
      this.specialTubes.push(specTube);
    }
    const iceTex = createIceCrystalTextureSet();
    const mistTex = createWaterMistTexture();
    this.textures.push(iceTex.bump, iceTex.roughness, mistTex);
    for (let i = 0; i < 42; i++) {
      const sMat = new THREE.SpriteMaterial({
        map: mistTex,
        color: 15136767,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      });
      this.materials.push(sMat);
      const sprite = new THREE.Sprite(sMat);
      sprite.visible = false;
      this.group.add(sprite);
      this.mistPuffs.push({
        sprite,
        mat: sMat,
        active: false,
        age: 0,
        duration: 0.65,
        vel: new THREE.Vector3(),
        baseScale: 0.9
      });
    }
    const dropGeo = new THREE.DodecahedronGeometry(0.1, 1);
    this.geometries.push(dropGeo);
    for (let i = 0; i < 96; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: WATER_THEME_PALETTES.training.dropWater,
        emissive: WATER_THEME_PALETTES.training.deep,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.14,
        transparent: true,
        opacity: 0.84,
        depthWrite: false
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(dropGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.droplets.push({
        mesh,
        mat,
        active: false,
        age: 0,
        delay: 0,
        duration: 0.65,
        vel: new THREE.Vector3(),
        baseScale: 1,
        isIce: false
      });
    }
    const spikeGeoA = createIceSpikeGeometry(1.4);
    const spikeGeoB = createIceSpikeGeometry(4.9);
    this.geometries.push(spikeGeoA, spikeGeoB);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 10281727,
        emissive: 1460856,
        emissiveIntensity: 0.32,
        roughness: 0.22,
        metalness: 0.05,
        ior: 1.31,
        bumpMap: iceTex.bump,
        bumpScale: 0.04,
        roughnessMap: iceTex.roughness,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1,
        clearcoatRoughness: 0.14,
        flatShading: true
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(i % 2 === 0 ? spikeGeoA : spikeGeoB, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.visible = false;
      this.group.add(mesh);
      this.iceSpikes.push({
        mesh,
        mat,
        combatId: 0,
        charge: 0,
        active: false,
        age: 0,
        delay: 0,
        duration: 2.5,
        targetHeight: 1.3,
        meltedSpawned: false,
        soundEmitted: false
      });
    }
    const sledGeo = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(0, 0.56);
        s.lineTo(0.36, 0.1);
        s.lineTo(0.28, -0.45);
        s.lineTo(-0.28, -0.45);
        s.lineTo(-0.36, 0.1);
        s.closePath();
        return s;
      })(),
      { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }
    );
    sledGeo.rotateX(Math.PI / 2);
    sledGeo.center();
    const trailGeo = new THREE.BoxGeometry(0.68, 0.15, 0.92);
    this.geometries.push(sledGeo, trailGeo);
    this.iceSledMat = new THREE.MeshPhysicalMaterial({
      color: 10938623,
      emissive: 1727114,
      emissiveIntensity: 0.32,
      roughness: 0.24,
      metalness: 0.04,
      ior: 1.31,
      bumpMap: iceTex.bump,
      bumpScale: 0.032,
      roughnessMap: iceTex.roughness,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1
    });
    this.materials.push(this.iceSledMat);
    this.iceSledMesh = new THREE.Mesh(sledGeo, this.iceSledMat);
    this.iceSledMesh.castShadow = !isSoftwareGl;
    this.iceSledGroup.add(this.iceSledMesh);
    this.iceSledGroup.visible = false;
    this.group.add(this.iceSledGroup);
    for (let i = 0; i < 64; i++) {
      const tMat = new THREE.MeshPhysicalMaterial({
        color: 10084607,
        emissive: 1198197,
        emissiveIntensity: 0.24,
        roughness: 0.25,
        metalness: 0.04,
        ior: 1.31,
        bumpMap: iceTex.bump,
        bumpScale: 0.03,
        roughnessMap: iceTex.roughness,
        transparent: true,
        opacity: 0.82,
        clearcoat: 0.9
      });
      this.materials.push(tMat);
      const mesh = new THREE.Mesh(trailGeo, tMat);
      mesh.castShadow = !isSoftwareGl;
      mesh.visible = false;
      this.group.add(mesh);
      this.iceTrailPool.push({
        mesh,
        mat: tMat,
        active: false,
        age: 0,
        duration: 4.5,
        baseScale: new THREE.Vector3(1, 1, 1),
        melted: false
      });
    }
  }
  spawnPuddle(x, z, delay, maxScale = 1.05) {
    let slot = null;
    let oldest = this.puddles[0];
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active) {
        slot = p;
        break;
      }
      if (p.age > oldest.age) oldest = p;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = -delay;
    target.duration = 16;
    target.maxScale = maxScale;
    target.rippleAge = 0;
    target.mesh.position.set(x, 0.014, z);
    target.mesh.scale.setScalar(0.15);
    target.mesh.visible = delay <= 0;
    target.uniforms.uOpacity.value = 0.82;
  }
  spawnMist(x, y, z, vx, vy, vz, scale = 0.85) {
    let slot = null;
    let oldest = this.mistPuffs[0];
    for (let i = 0; i < this.mistPuffs.length; i++) {
      const m = this.mistPuffs[i];
      if (!m.active) {
        slot = m;
        break;
      }
      if (m.age > oldest.age) oldest = m;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = 0;
    target.duration = 0.45 + getActiveGameplayRng().next() * 0.25;
    target.vel.set(vx, vy, vz);
    target.baseScale = scale;
    target.sprite.position.set(x, Math.max(0.08, y), z);
    target.sprite.scale.setScalar(scale * 0.5);
    target.mat.rotation = getActiveGameplayRng().next() * Math.PI * 2;
    target.mat.opacity = 0.46;
    target.sprite.visible = true;
  }
  spawnSplash(x, y, z, delay, count, isIce = false) {
    if (delay <= 0.05) {
      const mistCount = isIce ? 2 : 3;
      for (let m = 0; m < mistCount; m++) {
        const ma = getActiveGameplayRng().next() * Math.PI * 2;
        this.spawnMist(
          x + Math.cos(ma) * 0.22,
          y + 0.15,
          z + Math.sin(ma) * 0.22,
          Math.cos(ma) * 1.4,
          1.2 + getActiveGameplayRng().next() * 0.9,
          Math.sin(ma) * 1.4,
          isIce ? 0.95 : 1.15
        );
      }
    }
    for (let i = 0; i < count; i++) {
      let slot = null;
      let oldest = this.droplets[0];
      for (let j = 0; j < this.droplets.length; j++) {
        const d2 = this.droplets[j];
        if (!d2.active) {
          slot = d2;
          break;
        }
        if (d2.age > oldest.age) oldest = d2;
      }
      const d = slot ?? oldest;
      const angle = i / count * Math.PI * 2 + i * 0.85;
      const spd = 2.4 + i * 23 % 10 * 0.34;
      d.active = true;
      d.age = 0;
      d.delay = delay;
      d.duration = isIce ? 0.9 : 0.72;
      d.isIce = isIce;
      d.vel.set(Math.cos(angle) * spd, 3 + i * 13 % 10 * 0.32, Math.sin(angle) * spd);
      const pal = WATER_THEME_PALETTES[this.currentTheme];
      d.baseScale = isIce ? 1.55 : 1.25;
      d.mat.color.setHex(isIce ? pal.dropIce : pal.dropWater);
      d.mat.emissive.setHex(isIce ? pal.iceEmissive : pal.mid);
      d.mesh.position.set(x, Math.max(0.08, y), z);
      d.mesh.scale.setScalar(d.baseScale);
      d.mesh.visible = delay <= 0;
    }
  }
  /**
   * Resolves the closest environmental water reservoir:
   * active floor puddle > wooden/iron bucket > nearest edge of the stone-rimmed lake.
   */
  acquireNearestSource(charX, charZ, out) {
    let bestDistSq = Infinity;
    let sourceKind = "lake";
    let bestBucketIdx = -1;
    let bestPuddleIdx = -1;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0.05) continue;
      const dx = p.mesh.position.x - charX;
      const dz = p.mesh.position.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        out.set(p.mesh.position.x, 0.04, p.mesh.position.z);
        sourceKind = "puddle";
        bestPuddleIdx = i;
      }
    }
    for (let i = 0; i < this.buckets.length; i++) {
      const b = this.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        out.set(b.pos.x, 0.42, b.pos.z);
        sourceKind = "bucket";
        bestBucketIdx = i;
      }
    }
    const lx = charX - this.lakeCenter.x;
    const lz = charZ - this.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    const edgeR = Math.min(this.lakeRadius * 0.72, lLen);
    const nx = lLen > 1e-4 ? lx / lLen : 1;
    const nz = lLen > 1e-4 ? lz / lLen : 0;
    const edgeX = this.lakeCenter.x + nx * edgeR;
    const edgeZ = this.lakeCenter.z + nz * edgeR;
    const lakeDistSq = (edgeX - charX) ** 2 + (edgeZ - charZ) ** 2;
    if (lakeDistSq < bestDistSq) {
      out.set(edgeX, 0.05, edgeZ);
      sourceKind = "lake";
    }
    if (sourceKind === "bucket" && bestBucketIdx >= 0) {
      const b = this.buckets[bestBucketIdx];
      b.fillLevel = Math.max(0.42, b.fillLevel - 0.34);
      b.rippleAge = 0;
      this.spawnSplash(b.pos.x, 0.44, b.pos.z, 0.02, 5, false);
    } else if (sourceKind === "puddle" && bestPuddleIdx >= 0) {
      this.puddles[bestPuddleIdx].rippleAge = 0;
      this.spawnSplash(out.x, 0.05, out.z, 0.02, 4, false);
    } else {
      this.lakeRippleAge = 0;
      this.spawnSplash(out.x, 0.06, out.z, 0.02, 6, false);
    }
  }
  pullNearestSource(charX, charZ, out) {
    this.acquireNearestSource(charX, charZ, out);
  }
  hasSpecialSourceNearby(charX, charZ, envWaterSys) {
    const maxPuddleBucketSq = 3.8 * 3.8;
    const srcSys = envWaterSys ?? this;
    const puddleSystems = envWaterSys && envWaterSys !== this ? [this, envWaterSys] : [this];
    for (let s = 0; s < puddleSystems.length; s++) {
      const sys = puddleSystems[s];
      for (let i = 0; i < sys.puddles.length; i++) {
        const p = sys.puddles[i];
        if (!p.active || p.age < 0.05) continue;
        const dx = p.mesh.position.x - charX;
        const dz = p.mesh.position.z - charZ;
        if (dx * dx + dz * dz <= maxPuddleBucketSq) return true;
      }
    }
    for (let i = 0; i < srcSys.buckets.length; i++) {
      const b = srcSys.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      if (dx * dx + dz * dz <= maxPuddleBucketSq) return true;
    }
    const lx = charX - srcSys.lakeCenter.x;
    const lz = charZ - srcSys.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    return lLen <= srcSys.lakeRadius + 3.2;
  }
  /**
   * Water Special: Erupts 4 thick surging water tentacles directly from the close-proximity
   * environmental Water Source (Lake, Bucket, or Puddle) to ambush and slam the enemy!
   */
  triggerSpecialTentacles(charX, charZ, heading, aimTarget, envWaterSys) {
    const maxSourceDist = 3.8;
    let bestDistSq = maxSourceDist * maxSourceDist;
    let found = false;
    let sourceKind = "lake";
    let bestBucketIdx = -1;
    let bestPuddleOwner = null;
    let bestPuddleIdx = -1;
    const srcSys = envWaterSys ?? this;
    const puddleSystems = envWaterSys && envWaterSys !== this ? [this, envWaterSys] : [this];
    for (let s = 0; s < puddleSystems.length; s++) {
      const sys = puddleSystems[s];
      for (let i = 0; i < sys.puddles.length; i++) {
        const p = sys.puddles[i];
        if (!p.active || p.age < 0.05) continue;
        const dx = p.mesh.position.x - charX;
        const dz = p.mesh.position.z - charZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          this.specialSourcePos.set(p.mesh.position.x, 0.06, p.mesh.position.z);
          found = true;
          sourceKind = "puddle";
          bestPuddleOwner = sys;
          bestPuddleIdx = i;
        }
      }
    }
    for (let i = 0; i < srcSys.buckets.length; i++) {
      const b = srcSys.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        this.specialSourcePos.set(b.pos.x, 0.42, b.pos.z);
        found = true;
        sourceKind = "bucket";
        bestBucketIdx = i;
      }
    }
    const lx = charX - srcSys.lakeCenter.x;
    const lz = charZ - srcSys.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    const edgeR = Math.min(srcSys.lakeRadius * 0.82, lLen);
    const nx = lLen > 1e-4 ? lx / lLen : 1;
    const nz = lLen > 1e-4 ? lz / lLen : 0;
    const edgeX = srcSys.lakeCenter.x + nx * edgeR;
    const edgeZ = srcSys.lakeCenter.z + nz * edgeR;
    const lakeDistSq = (edgeX - charX) ** 2 + (edgeZ - charZ) ** 2;
    if (lLen <= srcSys.lakeRadius + 3.2 && lakeDistSq < bestDistSq) {
      this.specialSourcePos.set(edgeX, 0.06, edgeZ);
      found = true;
      sourceKind = "lake";
    }
    if (!found) {
      return { triggered: false, reason: "Stand near a Lake, Bucket, or Puddle!" };
    }
    if (sourceKind === "bucket" && bestBucketIdx >= 0 && srcSys.buckets[bestBucketIdx]) {
      srcSys.buckets[bestBucketIdx].fillLevel = Math.max(0.32, srcSys.buckets[bestBucketIdx].fillLevel - 0.55);
      srcSys.buckets[bestBucketIdx].rippleAge = 0;
    } else if (sourceKind === "puddle" && bestPuddleOwner && bestPuddleIdx >= 0) {
      bestPuddleOwner.puddles[bestPuddleIdx].rippleAge = 0;
    } else {
      srcSys.lakeRippleAge = 0;
    }
    this.spawnSplash(this.specialSourcePos.x, this.specialSourcePos.y + 0.15, this.specialSourcePos.z, 0, 18, false);
    if (aimTarget) {
      this.specialTargetPos.copy(aimTarget);
      this.specialHeading = Math.atan2(
        aimTarget.x - this.specialSourcePos.x,
        aimTarget.z - this.specialSourcePos.z
      );
    } else {
      this.specialHeading = heading;
      this.specialTargetPos.set(
        charX + Math.sin(heading) * 6.5,
        0.95,
        charZ + Math.cos(heading) * 6.5
      );
    }
    this.specialActive = true;
    this.specialAge = 0;
    this.specialDuration = 1.62;
    for (let i = 0; i < 4; i++) {
      this.specialCombatIds[i] = _nextWaterCombatId++;
      this.specialConsumed[i] = false;
      this.specialSplashed[i] = false;
    }
    return { triggered: true };
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    void charY;
    const c = Math.max(0, Math.min(1, charge));
    this.activeKind = type;
    this.attackAge = 0;
    this.attackHeading = heading;
    this.attackCharge = c;
    this.punchSplashed = false;
    this.punchLaunchSplashed = false;
    this.punchSplashEventPending = false;
    this.punchSplashIntensity = 1;
    this.punchSplashEmitted = false;
    this.punchDisturbed = false;
    this.punchActive = type === "hand1";
    this.punchHeading = heading;
    this.punchPitchSlope = 0;
    this.punchHeadingLocked = false;
    this.punchCombatId = _nextWaterCombatId++;
    this.wallCombatId = _nextWaterCombatId++;
    this.wallHp = type === "leg1" ? 34 + c * 38 : 0;
    this.ringDispersionDropped = false;
    this.ringDisturbed = false;
    this.octopusDisturbed = false;
    this.freezeRayEmitted = false;
    this.freezeRayEventPending = false;
    this.freezeRayIntensity = 1;
    this.freezeDisturbed = false;
    for (let i = 0; i < 8; i++) {
      this.freezeSpikePendingIntensity[i] = 0;
    }
    for (let i = 0; i < 6; i++) {
      this.whipSplashed[i] = false;
      this.whipSplashEmitted[i] = false;
      this.whipSplashPendingIntensity[i] = 0;
      this.whipConsumed[i] = false;
      this.whipHeadings[i] = heading;
      this.whipPitchSlopes[i] = 0;
      this.whipTargetDist[i] = 14.5 * (1 + c * 0.32);
      this.whipHeadingLocked[i] = false;
      this.whipCombatIds[i] = _nextWaterCombatId++;
    }
    this.acquireNearestSource(charX, charZ, this.drawSource);
    if (type === "leg2") {
      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const rightX = Math.cos(heading);
      const rightZ = -Math.sin(heading);
      const releaseTime = 0.8;
      for (let i = 0; i < 8; i++) {
        const sp = this.iceSpikes[i];
        const dist = (1.35 + i * 0.95) * (1 + c * 0.3);
        const lat = (i % 2 === 0 ? 1 : -1) * (0.18 + i % 3 * 0.08);
        const px = charX + fwdX * dist + rightX * lat;
        const pz = charZ + fwdZ * dist + rightZ * lat;
        sp.combatId = _nextWaterCombatId++;
        sp.charge = c;
        sp.active = true;
        sp.age = 0;
        sp.delay = releaseTime + i * 0.072;
        sp.duration = 2.85;
        sp.targetHeight = (1.45 + i / 7 * 1.45) * (1 + c * 0.68);
        sp.meltedSpawned = false;
        sp.soundEmitted = false;
        sp.mesh.position.set(px, -0.04, pz);
        sp.mesh.rotation.set(0, heading + lat * 0.35, 0);
        sp.mesh.rotateX(0.32);
        sp.mesh.scale.set(1.25 * (1 + c * 0.45), 0.02, 1.25 * (1 + c * 0.45));
        sp.mat.opacity = 0.92;
        sp.mesh.visible = false;
        this.spawnSplash(px, 0.2, pz, sp.delay, 5, true);
      }
      this.spawnSplash(charX + fwdX * 0.75, 1, charZ + fwdZ * 0.75, releaseTime, 16, true);
    }
  }
  /**
   * Dual-mode Ice Ride:
   * - Tap (!isSkyRide): Normal floor ice skate prow + ground ice trail melting into water puddles
   * - Hold (isSkyRide): Sky Ice Ride with explicit Up/Down altitude (charY) & sloped sky-ice bridge trail
   */
  updateIceRide(active, isSkyRide, charX, charY, charZ, heading, speedMs, dt) {
    if (active && !this.wasIceRiding) {
      this.spawnSplash(charX, Math.max(0.2, charY + 0.15), charZ, 0, 10, true);
      this.iceTrailTimer = 0.04;
      this.iceClimbY = charY;
    } else if (!active && this.wasIceRiding) {
      this.spawnSplash(charX, Math.max(0.2, this.iceClimbY + 0.15), charZ, 0, 8, true);
    }
    this.wasIceRiding = active;
    const target = active ? 1 : 0;
    this.iceRideBlend = THREE.MathUtils.damp(this.iceRideBlend, target, active ? 9 : 8, dt);
    if (active) {
      const prevY = this.iceClimbY;
      this.iceClimbY = charY;
      const climbSlope = isSkyRide ? Math.atan2(this.iceClimbY - prevY, Math.max(0.035, Math.max(1.8, speedMs) * dt)) : 0;
      this.icePhase += dt * (4 + speedMs * 1.4);
      const bob = Math.sin(this.icePhase * 0.6) * (isSkyRide ? 0.02 : 0.014);
      const ease = 1 - Math.pow(1 - this.iceRideBlend, 2);
      const sledY = isSkyRide ? Math.max(0.11, charY + bob - 0.1) : charY + 0.21 * ease + bob;
      this.iceSledGroup.visible = true;
      this.iceSledGroup.position.set(charX, sledY, charZ);
      this.iceSledGroup.rotation.set(
        -THREE.MathUtils.clamp(climbSlope * 0.65, -0.45, 0.45),
        heading,
        0,
        "YXZ"
      );
      this.iceSledGroup.scale.setScalar(0.5 + 0.5 * ease);
      this.iceSledMat.opacity = 0.86 * this.iceRideBlend;
      if (speedMs > 0.45) {
        this.iceTrailTimer += dt * (1.2 + speedMs * 0.48);
        if (this.iceTrailTimer >= 0.18) {
          this.iceTrailTimer = 0;
          let slot = null;
          let oldest = this.iceTrailPool[0];
          for (let i = 0; i < this.iceTrailPool.length; i++) {
            const s = this.iceTrailPool[i];
            if (!s.active) {
              slot = s;
              break;
            }
            if (s.age > oldest.age) oldest = s;
          }
          const seg = slot ?? oldest;
          const fwdX = Math.sin(heading);
          const fwdZ = Math.cos(heading);
          seg.active = true;
          seg.age = 0;
          seg.duration = 4.8;
          seg.melted = false;
          seg.baseScale.set(1 + Math.min(0.25, speedMs * 0.03), 1, 1.08);
          const trailY = isSkyRide ? Math.max(0.08, charY - 0.09) : Math.max(0.08, charY + 0.08);
          seg.mesh.position.set(charX - fwdX * 0.42, trailY, charZ - fwdZ * 0.42);
          seg.mesh.rotation.set(
            -THREE.MathUtils.clamp(climbSlope * 0.75, -0.42, 0.42),
            heading,
            0,
            "YXZ"
          );
          seg.mesh.scale.copy(seg.baseScale);
          seg.mat.opacity = 0.82;
          seg.mesh.visible = true;
          this.iceTrailFrozenEvent = true;
          this.spawnSplash(seg.mesh.position.x, seg.mesh.position.y, seg.mesh.position.z, 0, 2, true);
        }
      }
      return ease * 0.31 + bob;
    }
    if (this.iceRideBlend < 0.02) {
      this.iceSledGroup.visible = false;
      this.iceClimbY = 0;
      return 0;
    }
    this.iceSledGroup.visible = true;
    this.iceSledGroup.position.y = Math.max(0.06, this.iceClimbY - 0.05);
    this.iceSledGroup.scale.setScalar(this.iceRideBlend);
    this.iceSledMat.opacity = 0.86 * this.iceRideBlend;
    return 0;
  }
  fillSourceToRingFeed(tube, source, ringCenterX, ringCenterY, ringCenterZ, ringRadius, entryAngle, progress) {
    const targetX = ringCenterX + Math.sin(entryAngle) * ringRadius;
    const targetZ = ringCenterZ + Math.cos(entryAngle) * ringRadius;
    const midX = (source.x + targetX) * 0.5;
    const midZ = (source.z + targetZ) * 0.5;
    const archH = Math.max(source.y, ringCenterY) + 0.55;
    const segs = tube.spinePoints.length - 1;
    const headLimit = Math.min(1, progress * 1.45);
    const tailStart = Math.max(0, (progress - 0.62) / 0.38);
    for (let i = 0; i <= segs; i++) {
      const u = THREE.MathUtils.lerp(tailStart, headLimit, i / segs);
      const omt = 1 - u;
      const x = omt * omt * source.x + 2 * omt * u * midX + u * u * targetX + Math.sin(u * 9 - this.globalTime * 8) * 0.08 * Math.sin(u * Math.PI);
      const y = omt * omt * source.y + 2 * omt * u * archH + u * u * ringCenterY;
      const z = omt * omt * source.z + 2 * omt * u * midZ + u * u * targetZ + Math.cos(u * 9 - this.globalTime * 8) * 0.08 * Math.sin(u * Math.PI);
      tube.spinePoints[i].set(x, y, z);
    }
    tube.mesh.visible = headLimit > tailStart + 0.03;
    if (tube.mesh.visible) {
      tube.uniforms.uTime.value = this.globalTime;
      tube.uniforms.uOpacity.value = 0.94 * (1 - Math.max(0, (progress - 0.72) / 0.28));
      tube.updateMesh(0.13, 0.095, 0.25, this.globalTime);
    }
  }
  fillOrbitalRing(tube, cx, cy, cz, radius, tiltX, tiltZ, startAng, arcSpan, thickness, opacity) {
    const segs = tube.spinePoints.length - 1;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = startAng + u * arcSpan;
      const waveY = Math.sin(u * Math.PI * 4 + this.globalTime * 5) * 0.075;
      const waveR = radius + Math.cos(u * Math.PI * 3 - this.globalTime * 4.5) * 0.055;
      const lx = Math.sin(a) * waveR;
      const lz = Math.cos(a) * waveR;
      const ly = lx * tiltX + lz * tiltZ + waveY;
      tube.spinePoints[i].set(cx + lx, Math.max(0.15, cy + ly), cz + lz);
    }
    tube.mesh.visible = opacity > 0.02;
    if (tube.mesh.visible) {
      tube.uniforms.uTime.value = this.globalTime;
      tube.uniforms.uOpacity.value = opacity;
      tube.updateMesh(thickness, thickness * 0.82, 0.16, this.globalTime);
    }
  }
  update(dt, rig, charX, charZ, heading, aimTarget, isWaterActive = false, isCharging = false) {
    this.globalTime += dt;
    this.mistCooldown = Math.max(0, this.mistCooldown - dt);
    this.stepRippleCooldown = Math.max(0, this.stepRippleCooldown - dt);
    let charSpeed = 0;
    if (this.hasPrevChar && dt > 1e-4) {
      charSpeed = Math.hypot(charX - this.prevCharX, charZ - this.prevCharZ) / dt;
    }
    this.prevCharX = charX;
    this.prevCharZ = charZ;
    this.hasPrevChar = true;
    this.lakeRippleAge += dt;
    if (this.hasArenaProps) {
      this.lakeUniforms.uTime.value = this.globalTime;
      this.lakeUniforms.uRippleTime.value = this.lakeRippleAge;
      const lx = charX - this.lakeCenter.x;
      const lz = charZ - this.lakeCenter.z;
      if (charSpeed > 1.2 && this.stepRippleCooldown <= 0 && lx * lx + lz * lz <= (this.lakeRadius + 0.15) ** 2) {
        this.stepRippleCooldown = 0.28;
        this.lakeRippleAge = 0;
        this.spawnSplash(charX, 0.08, charZ, 0, 3, false);
      }
    }
    for (let i = 0; i < this.buckets.length; i++) {
      const b = this.buckets[i];
      b.rippleAge += dt;
      b.fillLevel = THREE.MathUtils.damp(b.fillLevel, 1, 0.45, dt);
      if (this.hasArenaProps && b.waterMesh && b.poolUniforms) {
        b.waterMesh.position.y = THREE.MathUtils.lerp(0.16, 0.4, b.fillLevel);
        const rScale = THREE.MathUtils.lerp(0.84, 1, b.fillLevel);
        b.waterMesh.scale.setScalar(rScale);
        b.poolUniforms.uTime.value = this.globalTime;
        b.poolUniforms.uRippleTime.value = b.rippleAge;
      }
    }
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age < 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      p.rippleAge += dt;
      if (charSpeed > 1.3 && this.stepRippleCooldown <= 0) {
        const pdx = charX - p.mesh.position.x;
        const pdz = charZ - p.mesh.position.z;
        const pRad = 0.56 * p.maxScale;
        if (pdx * pdx + pdz * pdz <= pRad * pRad) {
          this.stepRippleCooldown = 0.3;
          p.rippleAge = 0;
          this.spawnSplash(charX, 0.06, charZ, 0, 2, false);
        }
      }
      const growP = Math.min(1, p.age / 0.25);
      const fadeP = p.age > p.duration - 2.2 ? Math.max(0, (p.duration - p.age) / 2.2) : 1;
      const s = p.maxScale * (0.35 + 0.65 * (1 - Math.pow(1 - growP, 2)));
      p.mesh.scale.setScalar(s);
      p.uniforms.uTime.value = this.globalTime;
      p.uniforms.uRippleTime.value = p.rippleAge;
      p.uniforms.uOpacity.value = 0.84 * fadeP;
      if (p.age >= p.duration) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    this.ringTubeB.mesh.visible = false;
    this.ringTubeC.mesh.visible = false;
    this.ambientTube.mesh.visible = false;
    this.punchJetTube.mesh.visible = false;
    this.punchCrestTube.mesh.visible = false;
    for (let i = 0; i < 6; i++) this.octopusTubes[i].mesh.visible = false;
    for (let i = 0; i < 4; i++) this.specialTubes[i].mesh.visible = false;
    this.ambientTube.mesh.visible = false;
    this.ambientBlend = 0;
    if (isWaterActive && isCharging && this.activeKind === "none" && !this.specialActive && !this.wasIceRiding) {
      if (this.mistCooldown <= 0) {
        this.mistCooldown = 0.14;
        rig.rightHandAnchor.getWorldPosition(_handPos);
        this.spawnMist(_handPos.x, _handPos.y + 0.04, _handPos.z, 0, 0.38, 0, 0.42);
      }
    }
    if (this.specialActive) {
      this.specialAge += dt;
      const sx = this.specialSourcePos.x;
      const sy = this.specialSourcePos.y;
      const sz = this.specialSourcePos.z;
      const tx = this.specialTargetPos.x;
      const ty = Math.max(0.45, this.specialTargetPos.y);
      const tz = this.specialTargetPos.z;
      const sRightX = Math.cos(this.specialHeading);
      const sRightZ = -Math.sin(this.specialHeading);
      for (let w = 0; w < 4; w++) {
        const tube = this.specialTubes[w];
        const delay = w * 0.095;
        const localT = this.specialAge - delay;
        if (localT < 0 || localT > 1.24 || this.specialConsumed[w]) {
          tube.mesh.visible = false;
          continue;
        }
        const extendP = Math.min(1, localT / 0.36);
        const easeOut = 1 - Math.pow(1 - extendP, 2.2);
        const retractP = localT > 0.72 ? Math.min(1, (localT - 0.72) / 0.52) : 0;
        const ext = easeOut * (1 - retractP * 0.82);
        const latSpan = (w - 1.5) * 0.85;
        const archPeak = 2 + w % 2 * 0.85;
        const endX = THREE.MathUtils.lerp(sx, tx, ext);
        const endY = THREE.MathUtils.lerp(sy + 0.12, ty, ext);
        const endZ = THREE.MathUtils.lerp(sz, tz, ext);
        const segs = tube.spinePoints.length - 1;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const omt = 1 - u;
          const midLat = latSpan * Math.sin(u * Math.PI);
          const whipWave = Math.sin(u * 6.5 - this.globalTime * 11 + w * 1.4) * 0.28 * Math.sin(u * Math.PI);
          const midX = (sx + endX) * 0.5 + sRightX * midLat;
          const midY = Math.max(sy, endY) + archPeak;
          const midZ = (sz + endZ) * 0.5 + sRightZ * midLat;
          const px = omt * omt * sx + 2 * omt * u * midX + u * u * endX + sRightX * whipWave;
          const py = Math.max(0.06, omt * omt * sy + 2 * omt * u * midY + u * u * endY);
          const pz = omt * omt * sz + 2 * omt * u * midZ + u * u * endZ + sRightZ * whipWave;
          tube.spinePoints[i].set(px, py, pz);
        }
        if (localT >= 0.34 && !this.specialSplashed[w]) {
          this.specialSplashed[w] = true;
          const tip = tube.spinePoints[segs];
          this.spawnSplash(tip.x, Math.max(0.2, tip.y * 0.5), tip.z, 0, 14, false);
          this.spawnPuddle(tip.x, tip.z, 0.04, 1.55);
        }
        const fadeOut = retractP > 0 ? Math.max(0.02, 1 - retractP) : 1;
        tube.mesh.visible = true;
        tube.uniforms.uTime.value = this.globalTime + w * 0.5;
        tube.uniforms.uOpacity.value = 0.96 * fadeOut;
        tube.updateMesh(0.26, 0.11, 0.24, this.globalTime + w);
      }
      if (this.specialAge >= this.specialDuration) {
        this.specialActive = false;
        for (let w = 0; w < 4; w++) this.specialTubes[w].mesh.visible = false;
      }
    }
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    rig.pelvisPivot.getWorldPosition(_pelvisWorld);
    const charBaseY = _pelvisWorld.y + 0.14;
    this.charPos.set(charX, charBaseY, charZ);
    if (this.activeKind !== "none") {
      this.attackAge += dt;
      if (this.activeKind === "hand1") {
        const feedP = Math.min(1, this.attackAge / 0.84);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          0.92,
          heading + this.attackAge * 4.5,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.16) / 0.24, 0, 1);
        const ringDrain = this.attackAge > 0.92 ? Math.max(0, 1 - (this.attackAge - 0.92) / 0.4) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY,
          charZ,
          1.05,
          0.16,
          -0.12,
          heading + this.attackAge * 6,
          Math.PI * 1.75 * ringIn,
          0.14,
          0.95 * ringIn * ringDrain
        );
        if (this.punchActive && this.attackAge >= 0.88 && this.attackAge <= 1.88) {
          rig.rightHandAnchor.getWorldPosition(_handPos);
          if (!this.punchHeadingLocked) {
            this.punchHeadingLocked = true;
            if (aimTarget) {
              const adx = aimTarget.x - _handPos.x;
              const adz = aimTarget.z - _handPos.z;
              const horiz = Math.hypot(adx, adz);
              this.punchHeading = horiz > 0.15 ? Math.atan2(adx, adz) : heading;
              this.punchPitchSlope = horiz > 0.2 ? THREE.MathUtils.clamp((aimTarget.y - _handPos.y) / horiz, -0.9, 0.9) : 0;
            } else {
              this.punchHeading = heading;
              this.punchPitchSlope = 0;
            }
          }
          const pFwdX = Math.sin(this.punchHeading);
          const pFwdZ = Math.cos(this.punchHeading);
          const pRightX = Math.cos(this.punchHeading);
          const pRightZ = -Math.sin(this.punchHeading);
          const punchT = this.attackAge - 0.88;
          const punchP = Math.min(1, punchT / 0.96);
          const isHigh = charBaseY > 1.35;
          const reach = THREE.MathUtils.lerp(
            0.85,
            13.6 * (1 + this.attackCharge * 0.34),
            1 - Math.pow(1 - Math.min(1, punchT / 0.24), 2.3)
          );
          const segs = this.punchJetTube.spinePoints.length - 1;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const dist = u * reach;
            const whipSway = Math.sin(u * 7.2 - punchT * 24) * 0.15 * u * (1 - punchP * 0.28);
            const whipCurlY = Math.cos(u * 5.2 - punchT * 19) * 0.16 * u;
            const dropY = isHigh ? u * u * punchP * 0.18 : u * u * punchP * 0.56;
            const wx = _handPos.x + pFwdX * dist + pRightX * whipSway;
            const wy = Math.max(0.08, _handPos.y + dist * this.punchPitchSlope + Math.sin(u * Math.PI) * 0.34 + whipCurlY - dropY);
            const wz = _handPos.z + pFwdZ * dist + pRightZ * whipSway;
            this.punchJetTube.spinePoints[i].set(wx, wy, wz);
            const spiralAng = u * Math.PI * 5 - punchT * 20;
            const spiralRad = (0.14 - u * 0.075) * (1 + this.attackCharge * 0.35);
            this.punchCrestTube.spinePoints[i].set(
              wx + pRightX * Math.cos(spiralAng) * spiralRad,
              Math.max(0.08, wy + Math.sin(spiralAng) * spiralRad * 0.85),
              wz + pRightZ * Math.cos(spiralAng) * spiralRad
            );
          }
          const whipOpacity = 0.98 * (1 - Math.pow(punchP, 1.85));
          this.punchJetTube.mesh.visible = true;
          this.punchJetTube.uniforms.uTime.value = this.globalTime;
          this.punchJetTube.uniforms.uOpacity.value = whipOpacity;
          this.punchJetTube.updateMesh(
            0.28 * (1 + this.attackCharge * 0.65),
            0.11 * (1 + this.attackCharge * 0.55),
            0.26,
            this.globalTime
          );
          this.punchCrestTube.mesh.visible = true;
          this.punchCrestTube.uniforms.uTime.value = this.globalTime * 1.15;
          this.punchCrestTube.uniforms.uOpacity.value = 0.78 * (1 - Math.pow(punchP, 1.7));
          this.punchCrestTube.updateMesh(
            0.12 * (1 + this.attackCharge * 0.5),
            0.045 * (1 + this.attackCharge * 0.45),
            0.22,
            this.globalTime
          );
          if (!this.punchLaunchSplashed) {
            this.punchLaunchSplashed = true;
            this.spawnSplash(_handPos.x, Math.max(0.4, _handPos.y), _handPos.z, 0, 12, false);
            for (let m = 0; m < 3; m++) {
              this.spawnMist(
                _handPos.x + pFwdX * (0.25 + m * 0.35),
                _handPos.y + (getActiveGameplayRng().next() - 0.3) * 0.25,
                _handPos.z + pFwdZ * (0.25 + m * 0.35),
                pFwdX * 3.4 + (getActiveGameplayRng().next() - 0.5) * 1.4,
                0.7 + getActiveGameplayRng().next() * 0.8,
                pFwdZ * 3.4 + (getActiveGameplayRng().next() - 0.5) * 1.4,
                1.05
              );
            }
          }
          if (this.mistCooldown <= 0 && punchP < 0.84) {
            this.mistCooldown = 0.028;
            const tip = this.punchJetTube.spinePoints[segs];
            const mid = this.punchJetTube.spinePoints[Math.floor(segs * 0.68)];
            this.spawnMist(tip.x, tip.y, tip.z, pFwdX * 2.5 + (getActiveGameplayRng().next() - 0.5) * 1.3, 0.95, pFwdZ * 2.5 + (getActiveGameplayRng().next() - 0.5) * 1.3, 1.12);
            this.spawnMist(mid.x, mid.y, mid.z, pFwdX * 1.6 + (getActiveGameplayRng().next() - 0.5) * 0.9, 0.68, pFwdZ * 1.6 + (getActiveGameplayRng().next() - 0.5) * 0.9, 0.88);
          }
          if (punchT >= 0.2 && !this.punchSplashed) {
            this.punchSplashed = true;
            this.punchTipPos.copy(this.punchJetTube.spinePoints[segs]);
            const midFront = this.punchJetTube.spinePoints[Math.floor(segs * 0.76)];
            const midArc = this.punchJetTube.spinePoints[Math.floor(segs * 0.52)];
            this.spawnSplash(this.punchTipPos.x, Math.max(0.14, this.punchTipPos.y), this.punchTipPos.z, 0, 28, false);
            this.spawnSplash(midFront.x, Math.max(0.14, midFront.y), midFront.z, 0.035, 18, false);
            this.spawnSplash(midArc.x, Math.max(0.14, midArc.y), midArc.z, 0.06, 12, false);
            for (let m = 0; m < 6; m++) {
              const ang = m / 6 * Math.PI * 2 + getActiveGameplayRng().next() * 0.4;
              const spd = 2 + getActiveGameplayRng().next() * 1.9;
              this.spawnMist(
                this.punchTipPos.x + Math.cos(ang) * 0.35,
                Math.max(0.18, this.punchTipPos.y + 0.12),
                this.punchTipPos.z + Math.sin(ang) * 0.35,
                Math.cos(ang) * spd + pFwdX * 1.1,
                1 + getActiveGameplayRng().next() * 1.1,
                Math.sin(ang) * spd + pFwdZ * 1.1,
                1.32
              );
            }
            if (!this.punchSplashEmitted) {
              this.punchSplashEmitted = true;
              this.punchSplashEventPending = true;
              this.punchSplashIntensity = Math.min(1.18, (this.punchTipPos.y < 1.35 ? 1.05 : 0.9) + this.attackCharge * 0.14);
            }
            if (this.punchTipPos.y < 1.35) {
              this.spawnPuddle(this.punchTipPos.x, this.punchTipPos.z, 0.04, 2.15 + this.attackCharge * 0.65);
              this.spawnPuddle(midFront.x, midFront.z, 0.07, 1.48 + this.attackCharge * 0.45);
            }
          }
        }
        if (this.attackAge >= 1.94) this.activeKind = "none";
      } else if (this.activeKind === "hand2") {
        const feedP = Math.min(1, this.attackAge / 0.88);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          1.05,
          heading + this.attackAge * 4.8,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.16) / 0.3, 0, 1);
        const ringOut = this.attackAge > 2.35 ? Math.max(0, 1 - (this.attackAge - 2.35) / 0.48) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY - 0.05,
          charZ,
          1.02,
          0.14,
          0.14,
          heading + this.attackAge * 4.6,
          Math.PI * 1.95 * ringIn,
          0.125,
          0.94 * ringIn * ringOut
        );
        const whipAppear = THREE.MathUtils.clamp((this.attackAge - 0.28) / 0.3, 0, 1);
        if (whipAppear > 0.01) {
          for (let w = 0; w < 6; w++) {
            const tube = this.octopusTubes[w];
            const sideSign = w % 2 === 0 ? 1 : -1;
            const slotIdx = Math.floor(w / 2);
            const baseLat = sideSign * (0.48 + slotIdx * 0.22);
            const baseHeight = charBaseY + 0.06 + slotIdx * 0.22;
            const strikeTime = 1 + w * 0.25;
            const sinceStrike = this.attackAge - strikeTime;
            const segs = tube.spinePoints.length - 1;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              if (sinceStrike < 0) {
                const coilAngle = w * 1.05 + this.globalTime * 4.2 + u * 3.1;
                const curlR = (0.35 + u * 0.48) * whipAppear;
                const wx = charX + rightX * (baseLat + Math.cos(coilAngle) * curlR * 0.45) + fwdX * (u * 0.25 - 0.15);
                const wy = baseHeight + Math.sin(coilAngle) * 0.24 * u + u * 0.35;
                const wz = charZ + rightZ * (baseLat + Math.cos(coilAngle) * curlR * 0.45) + fwdZ * (u * 0.25 - 0.15);
                tube.spinePoints[i].set(wx, Math.max(0.15, wy), wz);
              } else {
                const maxReach = 15.5 * (1 + this.attackCharge * 0.32);
                let targetHeading = heading;
                let targetPitchSlope = 0;
                let targetDist = maxReach * 0.94;
                if (aimTarget) {
                  const adx = aimTarget.x - charX;
                  const adz = aimTarget.z - charZ;
                  const horiz = Math.hypot(adx, adz);
                  targetHeading = horiz > 0.15 ? Math.atan2(adx, adz) : heading;
                  targetPitchSlope = horiz > 0.2 ? THREE.MathUtils.clamp((aimTarget.y - baseHeight) / horiz, -0.88, 0.88) : 0;
                  targetDist = THREE.MathUtils.clamp(horiz + 1.8, 6, maxReach);
                }
                if (!this.whipHeadingLocked[w]) {
                  this.whipHeadingLocked[w] = true;
                  this.whipHeadings[w] = targetHeading;
                  this.whipPitchSlopes[w] = targetPitchSlope;
                  this.whipTargetDist[w] = targetDist;
                } else if (aimTarget && sinceStrike < 0.42) {
                  const prevMissed = w > 0 && !this.whipConsumed[w - 1] && this.attackAge - (1 + (w - 1) * 0.25) >= 0.3;
                  const followRate = prevMissed ? 13.5 : 8.5;
                  let dAng = (targetHeading - this.whipHeadings[w] + Math.PI) % (Math.PI * 2) - Math.PI;
                  if (dAng < -Math.PI) dAng += Math.PI * 2;
                  this.whipHeadings[w] += dAng * (1 - Math.exp(-followRate * dt));
                  this.whipPitchSlopes[w] = THREE.MathUtils.damp(
                    this.whipPitchSlopes[w],
                    targetPitchSlope,
                    followRate,
                    dt
                  );
                  this.whipTargetDist[w] = THREE.MathUtils.damp(
                    this.whipTargetDist[w],
                    targetDist,
                    followRate,
                    dt
                  );
                }
                const wh = this.whipHeadings[w];
                const wFwdX = Math.sin(wh);
                const wFwdZ = Math.cos(wh);
                const wRightX = Math.cos(wh);
                const wRightZ = -Math.sin(wh);
                const strikeP = Math.min(1, sinceStrike / 0.44);
                const retractP = sinceStrike > 0.48 ? Math.min(1, (sinceStrike - 0.48) / 0.42) : 0;
                const snapExt = Math.sin(strikeP * Math.PI * 0.5) * (1 - retractP * 0.68);
                const reach = 0.45 + snapExt * this.whipTargetDist[w];
                const sWave = Math.sin(u * 5.8 - sinceStrike * 14 + w) * 0.24 * u * (1 - strikeP * 0.45);
                const arcLift = Math.sin(u * Math.PI) * (0.58 - strikeP * 0.28);
                const isHigh = baseHeight > 1.55;
                const tipDip = isHigh ? u * u * strikeP * 0.14 : u * u * strikeP * 0.65;
                const wx = charX + wRightX * (baseLat * (1 - u * 0.65) + sWave) + wFwdX * (0.18 + u * reach);
                const wy = Math.max(
                  0.06,
                  baseHeight + u * reach * this.whipPitchSlopes[w] + arcLift - tipDip
                );
                const wz = charZ + wRightZ * (baseLat * (1 - u * 0.65) + sWave) + wFwdZ * (0.18 + u * reach);
                tube.spinePoints[i].set(wx, wy, wz);
              }
            }
            if (sinceStrike >= 0.32 && !this.whipSplashed[w]) {
              this.whipSplashed[w] = true;
              const tip = tube.spinePoints[segs];
              this.spawnSplash(tip.x, Math.max(0.12, tip.y), tip.z, 0, 14, false);
              if (!this.whipSplashEmitted[w]) {
                this.whipSplashEmitted[w] = true;
                this.whipSplashPendingIntensity[w] = Math.min(
                  1.05,
                  (tip.y < 1.35 ? 0.88 : 0.78) + this.attackCharge * 0.14
                );
              }
              if (tip.y < 1.25) {
                this.spawnPuddle(tip.x, tip.z, 0.03, 1.25);
              }
            }
            const whipOpacity = this.whipConsumed[w] ? 0 : 0.96 * whipAppear * ringOut * (sinceStrike > 0.95 ? Math.max(0.02, 1 - (sinceStrike - 0.95) / 0.38) : 1);
            tube.mesh.visible = whipOpacity > 0.03;
            if (tube.mesh.visible) {
              tube.uniforms.uTime.value = this.globalTime + w * 0.4;
              tube.uniforms.uOpacity.value = whipOpacity;
              tube.updateMesh(
                0.16 * (1 + this.attackCharge * 0.52),
                0.065 * (1 + this.attackCharge * 0.45),
                0.22,
                this.globalTime + w
              );
            }
          }
        }
        if (this.attackAge >= 2.86) this.activeKind = "none";
      } else if (this.activeKind === "leg1") {
        const feedP = Math.min(1, this.attackAge / 0.74);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          1.15,
          heading + this.attackAge * 5.2,
          feedP
        );
        const inB = THREE.MathUtils.clamp((this.attackAge - 0.28) / 0.32, 0, 1);
        const outB = this.attackAge > 3.4 ? Math.max(0, 1 - (this.attackAge - 3.4) / 0.6) : 1;
        const alpha = inB * outB;
        const shieldVis = this.wallHp > 0 ? alpha : 0;
        const ringRad = 1.45 * (1 + this.attackCharge * 0.28);
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY - 0.16,
          charZ,
          ringRad,
          0.18,
          -0.14,
          this.attackAge * 4.8,
          Math.PI * 1.92 * inB,
          0.21 * (1 + this.attackCharge * 0.38),
          0.96 * shieldVis
        );
        this.fillOrbitalRing(
          this.ringTubeB,
          charX,
          charBaseY + 0.16,
          charZ,
          ringRad - 0.08,
          -0.22,
          0.18,
          -this.attackAge * 5.3 + 2.1,
          Math.PI * 1.85 * inB,
          0.175 * (1 + this.attackCharge * 0.38),
          0.92 * shieldVis
        );
        this.fillOrbitalRing(
          this.ringTubeC,
          charX,
          charBaseY + 0.46,
          charZ,
          ringRad - 0.22,
          0.26,
          0.12,
          this.attackAge * 4.1 + 4.2,
          Math.PI * 1.75 * inB,
          0.145 * (1 + this.attackCharge * 0.38),
          0.86 * shieldVis
        );
        if (this.attackAge >= 3.55 && !this.ringDispersionDropped) {
          this.ringDispersionDropped = true;
          if (charBaseY < 2.2) {
            this.spawnPuddle(charX + rightX * 1.1, charZ + rightZ * 1.1, 0.05, 1.35);
            this.spawnPuddle(charX - rightX * 1.1, charZ - rightZ * 1.1, 0.05, 1.35);
          }
          this.spawnSplash(charX, Math.max(0.45, charBaseY - 0.25), charZ, 0.02, 14, false);
        }
        if (this.attackAge >= 4) this.activeKind = "none";
      } else if (this.activeKind === "leg2") {
        const feedP = Math.min(1, this.attackAge / 0.74);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          1.08,
          this.attackHeading + this.attackAge * 5.4,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.15) / 0.22, 0, 1);
        const freezeCut = this.attackAge > 0.8 ? Math.max(0, 1 - (this.attackAge - 0.8) / 0.28) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY,
          charZ,
          1.08,
          0.12,
          -0.12,
          this.attackHeading + this.attackAge * 6.5,
          Math.PI * 1.85 * ringIn,
          0.155,
          0.95 * ringIn * freezeCut
        );
        if (this.attackAge >= 0.78 && !this.freezeRayEmitted) {
          this.freezeRayEmitted = true;
          this.freezeRayEventPending = true;
          this.freezeRayIntensity = Math.min(1.16, 0.92 + this.attackCharge * 0.24);
        }
        if (this.attackAge >= 1.95) this.activeKind = "none";
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active) continue;
      sp.age += dt;
      if (sp.age < sp.delay) {
        sp.mesh.visible = false;
        continue;
      }
      if (!sp.soundEmitted && i < 8) {
        sp.soundEmitted = true;
        this.freezeSpikePendingIntensity[i] = Math.min(1.12, 0.84 + sp.charge * 0.24);
      }
      sp.mesh.visible = true;
      const t = sp.age - sp.delay;
      const riseDur = 0.14;
      const meltStart = sp.duration - 0.95;
      let hRatio = 1;
      let alpha = 0.92;
      if (t < riseDur) {
        const p = t / riseDur;
        hRatio = 1 - Math.pow(1 - p, 3);
      } else if (t > meltStart) {
        const meltP = Math.min(1, (t - meltStart) / 0.95);
        hRatio = Math.max(0.02, 1 - meltP * 0.92);
        alpha = 0.92 * (1 - meltP);
        if (meltP >= 0.45 && !sp.meltedSpawned) {
          sp.meltedSpawned = true;
          this.spawnPuddle(sp.mesh.position.x, sp.mesh.position.z, 0, 1.25);
        }
      }
      const xzScale = 1.25 * (1 + sp.charge * 0.45);
      sp.mesh.scale.set(xzScale, Math.max(0.02, sp.targetHeight * hRatio), xzScale);
      sp.mat.opacity = alpha;
      if (t >= sp.duration) {
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      const seg = this.iceTrailPool[i];
      if (!seg.active) continue;
      seg.age += dt;
      const p = Math.min(1, seg.age / seg.duration);
      const meltStart = 0.55;
      if (p > meltStart) {
        const mp = (p - meltStart) / (1 - meltStart);
        seg.mesh.scale.set(
          seg.baseScale.x * (1 - mp * 0.45),
          seg.baseScale.y * Math.max(0.08, 1 - mp * 0.9),
          seg.baseScale.z * (1 - mp * 0.35)
        );
        seg.mesh.position.y -= dt * 0.14;
        seg.mat.opacity = 0.82 * (1 - mp);
        if (mp > 0.65 && !seg.melted) {
          seg.melted = true;
          this.spawnPuddle(seg.mesh.position.x, seg.mesh.position.z, 0, 0.82);
        }
      }
      if (p >= 1) {
        seg.active = false;
        seg.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      if (!d.active) continue;
      d.age += dt;
      if (d.age < d.delay) {
        d.mesh.visible = false;
        continue;
      }
      d.mesh.visible = true;
      const t = d.age - d.delay;
      const p = Math.min(1, t / d.duration);
      d.vel.y -= 11.5 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      if (d.mesh.position.y < 0.03) {
        d.mesh.position.y = 0.03;
        d.vel.y = 0;
        d.vel.multiplyScalar(0.6);
      }
      d.mesh.scale.setScalar(d.baseScale * (1 - p * 0.75));
      d.mat.opacity = (d.isIce ? 0.88 : 0.8) * (1 - p);
      if (p >= 1) {
        d.active = false;
        d.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.mistPuffs.length; i++) {
      const m = this.mistPuffs[i];
      if (!m.active) continue;
      m.age += dt;
      const p = Math.min(1, m.age / m.duration);
      m.vel.multiplyScalar(Math.max(0.2, 1 - 2.6 * dt));
      m.vel.y -= 0.45 * dt;
      m.sprite.position.addScaledVector(m.vel, dt);
      if (m.sprite.position.y < 0.06) m.sprite.position.y = 0.06;
      m.sprite.scale.setScalar(m.baseScale * (0.55 + p * 1.45));
      m.mat.opacity = 0.46 * (1 - Math.pow(p, 1.4));
      if (p >= 1) {
        m.active = false;
        m.sprite.visible = false;
      }
    }
    void _ptA;
    void _ptB;
    void _sourcePos;
    void _ringTarget;
    void _dirVec;
    void _quat;
  }
  collectOffenses(out) {
    const fwdX = Math.sin(this.attackHeading);
    const fwdZ = Math.cos(this.attackHeading);
    const c = this.attackCharge;
    if (this.activeKind === "hand1" && this.punchActive && this.attackAge >= 0.9 && this.attackAge <= 1.38) {
      const pts = this.punchJetTube.spinePoints;
      const segs = pts.length - 1;
      const whipFwdX = Math.sin(this.punchHeading);
      const whipFwdZ = Math.cos(this.punchHeading);
      const velSpeed = 22 * (1 + c * 0.25);
      const whipVel = new THREE.Vector3(
        whipFwdX * velSpeed,
        this.punchPitchSlope * velSpeed * 0.65 + 0.5,
        whipFwdZ * velSpeed
      );
      const fractions = [0.08, 0.2, 0.34, 0.5, 0.66, 0.82, 1];
      for (let f = 0; f < fractions.length; f++) {
        const pt = pts[Math.floor(segs * fractions[f])];
        const isTip = f === fractions.length - 1;
        out.push({
          id: this.punchCombatId,
          element: "water",
          attackType: "hand1",
          pos: pt.clone(),
          vel: whipVel.clone(),
          radius: isTip ? 0.58 * (1 + c * 0.45) : 0.49 * (1 + c * 0.4),
          damage: 18.5 * (1 + c * 1.1),
          knockback: 11.8 * (1 + c * 0.85),
          launchVy: 3.4 + c * 3.4,
          strength: 22 * (1 + c * 1.1),
          causesKnockdown: c > 0.24
        });
      }
    }
    if (this.activeKind === "hand2") {
      for (let w = 0; w < 6; w++) {
        if (this.whipConsumed[w]) continue;
        const strikeTime = 1 + w * 0.25;
        const sinceStrike = this.attackAge - strikeTime;
        if (sinceStrike < 0.06 || sinceStrike > 0.56) continue;
        const pts = this.octopusTubes[w].spinePoints;
        const segs = pts.length - 1;
        const wh = this.whipHeadings[w];
        const wFwdX = Math.sin(wh);
        const wFwdZ = Math.cos(wh);
        const wVel = new THREE.Vector3(
          wFwdX * 20.5,
          this.whipPitchSlopes[w] * 13.5 + 0.6,
          wFwdZ * 20.5
        );
        const fractions = [0.62, 0.8, 0.92, 1];
        for (let f = 0; f < fractions.length; f++) {
          const pt = pts[Math.floor(segs * fractions[f])];
          const isTip = f === fractions.length - 1;
          out.push({
            id: this.whipCombatIds[w],
            element: "water",
            attackType: "hand2",
            pos: pt.clone(),
            vel: wVel.clone(),
            radius: (isTip ? 0.66 : 0.56) * (1 + c * 0.48),
            damage: 6.4 * (1 + c * 1.05),
            knockback: 4.5 * (1 + c * 0.75),
            launchVy: 0.8 + c * 2.2,
            strength: 11 * (1 + c * 1),
            causesKnockdown: c > 0.75
          });
        }
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active || sp.age < sp.delay || sp.age > sp.delay + 0.68) continue;
      out.push({
        id: sp.combatId,
        element: "water",
        attackType: "leg2",
        pos: sp.mesh.position.clone().setY(0.95),
        vel: new THREE.Vector3(fwdX * 9.5, 4.8, fwdZ * 9.5),
        radius: 0.68 * (1 + sp.charge * 0.45),
        damage: 13.5 * (1 + sp.charge * 1.1),
        knockback: 8.6 * (1 + sp.charge * 0.8),
        launchVy: 4.5 + sp.charge * 3,
        strength: 19 * (1 + sp.charge * 1.05),
        causesKnockdown: sp.charge > 0.25
      });
    }
    if (this.specialActive) {
      const spFwdX = Math.sin(this.specialHeading);
      const spFwdZ = Math.cos(this.specialHeading);
      for (let w = 0; w < 4; w++) {
        if (this.specialConsumed[w]) continue;
        const localT = this.specialAge - w * 0.095;
        if (localT < 0.14 || localT > 0.78) continue;
        const pts = this.specialTubes[w].spinePoints;
        const tip = pts[pts.length - 1];
        out.push({
          id: this.specialCombatIds[w],
          element: "water",
          attackType: "leg2",
          pos: tip.clone(),
          vel: new THREE.Vector3(spFwdX * 16, 2.5, spFwdZ * 16),
          radius: 0.85,
          damage: 9.5,
          knockback: 8.6,
          launchVy: 3.4,
          strength: 22,
          causesKnockdown: w >= 2
        });
      }
    }
  }
  isRingRedirectActive() {
    return this.activeKind === "leg1" && this.wallHp > 0 && this.attackAge < 3.92;
  }
  interruptRingRedirect() {
    if (this.activeKind !== "leg1") return false;
    this.activeKind = "none";
    this.wallHp = 0;
    this.ringDisturbed = true;
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    this.ringTubeB.mesh.visible = false;
    this.ringTubeC.mesh.visible = false;
    this.spawnSplash(this.charPos.x, Math.max(0.45, this.charPos.y), this.charPos.z, 0, 14, false);
    return true;
  }
  consumeRingRedirectDisturbed() {
    if (!this.ringDisturbed) return false;
    this.ringDisturbed = false;
    return true;
  }
  isPunchPreReleaseActive() {
    return this.activeKind === "hand1" && this.attackAge < 0.88;
  }
  isPunchMoveActive() {
    return this.activeKind === "hand1" && this.attackAge < 1.94;
  }
  interruptWaterPunchPreRelease() {
    if (this.activeKind !== "hand1" || this.attackAge >= 0.88) return false;
    this.activeKind = "none";
    this.punchActive = false;
    this.punchDisturbed = true;
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    this.punchJetTube.mesh.visible = false;
    this.punchCrestTube.mesh.visible = false;
    this.spawnSplash(this.charPos.x, Math.max(0.45, this.charPos.y), this.charPos.z, 0, 12, false);
    return true;
  }
  consumeWaterPunchSplash() {
    if (!this.punchSplashEventPending) return 0;
    this.punchSplashEventPending = false;
    return this.punchSplashIntensity;
  }
  consumeWaterPunchDisturbed() {
    if (!this.punchDisturbed) return false;
    this.punchDisturbed = false;
    return true;
  }
  isOctopusMoveActive() {
    return this.activeKind === "hand2" && this.attackAge < 2.86;
  }
  interruptOctopusWhips() {
    if (this.activeKind !== "hand2" || this.attackAge >= 2.55) return false;
    this.activeKind = "none";
    this.octopusDisturbed = true;
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    for (let w = 0; w < 6; w++) {
      this.whipConsumed[w] = true;
      this.octopusTubes[w].mesh.visible = false;
    }
    this.spawnSplash(this.charPos.x, Math.max(0.45, this.charPos.y), this.charPos.z, 0, 14, false);
    return true;
  }
  consumeOctopusWhipSplash(w) {
    const val = this.whipSplashPendingIntensity[w];
    if (val <= 0) return 0;
    this.whipSplashPendingIntensity[w] = 0;
    return val;
  }
  consumeOctopusDisturbed() {
    if (!this.octopusDisturbed) return false;
    this.octopusDisturbed = false;
    return true;
  }
  isFreezePreReleaseActive() {
    return this.activeKind === "leg2" && this.attackAge < 0.8;
  }
  isFreezeMoveActive() {
    return this.activeKind === "leg2" && this.attackAge < 1.95;
  }
  interruptFreezePreRelease() {
    if (this.activeKind !== "leg2" || this.attackAge >= 0.8) return false;
    this.activeKind = "none";
    this.freezeDisturbed = true;
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (sp.active && sp.age < sp.delay) {
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    this.spawnSplash(this.charPos.x, Math.max(0.45, this.charPos.y), this.charPos.z, 0, 12, false);
    return true;
  }
  consumeFreezeRaySurge() {
    if (!this.freezeRayEventPending) return 0;
    this.freezeRayEventPending = false;
    return this.freezeRayIntensity;
  }
  consumeFreezeSpikeErupt(idx) {
    const val = this.freezeSpikePendingIntensity[idx];
    if (val <= 0) return 0;
    this.freezeSpikePendingIntensity[idx] = 0;
    return val;
  }
  consumeFreezeDisturbed() {
    if (!this.freezeDisturbed) return false;
    this.freezeDisturbed = false;
    return true;
  }
  collectWalls(out) {
    if (this.activeKind !== "leg1" || this.wallHp <= 0 || this.attackAge < 0.34 || this.attackAge > 3.85) return;
    out.push({
      id: this.wallCombatId,
      element: "water",
      kind: "water_redirect",
      pos: this.charPos.clone(),
      heading: this.attackHeading,
      radius: 1.58 * (1 + this.attackCharge * 0.28),
      height: 2.5,
      hp: this.wallHp
    });
  }
  consumeOffense(id) {
    if (id === this.punchCombatId && this.punchActive) {
      this.punchActive = false;
      const tip = this.punchJetTube.spinePoints[this.punchJetTube.spinePoints.length - 1];
      const mid = this.punchJetTube.spinePoints[Math.floor((this.punchJetTube.spinePoints.length - 1) * 0.72)];
      this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 22, false);
      this.spawnSplash(mid.x, Math.max(0.25, mid.y), mid.z, 0.03, 12, false);
      if (!this.punchSplashEmitted || this.attackAge > 1.24) {
        this.punchSplashIntensity = !this.punchSplashEmitted ? Math.min(1.18, 1 + this.attackCharge * 0.18) : 0.82;
        this.punchSplashEmitted = true;
        this.punchSplashEventPending = true;
      }
    }
    for (let w = 0; w < 6; w++) {
      if (this.whipCombatIds[w] === id && !this.whipConsumed[w]) {
        this.whipConsumed[w] = true;
        const tip = this.octopusTubes[w].spinePoints[this.octopusTubes[w].spinePoints.length - 1];
        this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 12, false);
        if (!this.whipSplashEmitted[w]) {
          this.whipSplashEmitted[w] = true;
          this.whipSplashPendingIntensity[w] = Math.min(1.08, 0.92 + this.attackCharge * 0.15);
        }
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (sp.active && sp.combatId === id) {
        this.spawnSplash(sp.mesh.position.x, 0.75, sp.mesh.position.z, 0, 10, true);
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    if (this.specialActive) {
      for (let w = 0; w < 4; w++) {
        if (this.specialCombatIds[w] === id && !this.specialConsumed[w]) {
          this.specialConsumed[w] = true;
          const tip = this.specialTubes[w].spinePoints[this.specialTubes[w].spinePoints.length - 1];
          this.spawnSplash(tip.x, Math.max(0.2, tip.y), tip.z, 0, 12, false);
        }
      }
    }
  }
  redirectOffense(id, newVel) {
    const deflectedHeading = Math.atan2(newVel.x, newVel.z);
    if (id === this.punchCombatId && this.punchActive) {
      this.attackHeading = deflectedHeading;
      this.punchHeading = deflectedHeading;
      const tip = this.punchJetTube.spinePoints[this.punchJetTube.spinePoints.length - 1];
      this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 18, false);
      if (!this.punchSplashEmitted || this.attackAge > 1.24) {
        this.punchSplashIntensity = !this.punchSplashEmitted ? 1.02 : 0.8;
        this.punchSplashEmitted = true;
        this.punchSplashEventPending = true;
      }
      this.punchActive = false;
    }
    for (let w = 0; w < 6; w++) {
      if (this.whipCombatIds[w] === id && !this.whipConsumed[w]) {
        this.whipConsumed[w] = true;
        const tip = this.octopusTubes[w].spinePoints[this.octopusTubes[w].spinePoints.length - 1];
        this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 8, false);
        if (!this.whipSplashEmitted[w]) {
          this.whipSplashEmitted[w] = true;
          this.whipSplashPendingIntensity[w] = Math.min(1.02, 0.86 + this.attackCharge * 0.14);
        }
      }
    }
  }
  damageWall(id, dmg) {
    if (this.wallCombatId !== id || this.wallHp <= 0) return;
    this.wallHp = Math.max(0, this.wallHp - dmg);
    if (this.wallHp <= 0) {
      this.interruptRingRedirect();
    } else {
      this.spawnSplash(this.charPos.x, Math.max(0.35, this.charPos.y), this.charPos.z, 0, 5, false);
    }
  }
  /** Fire attacks vaporize nearby puddles and melt ice spikes/trails cleanly */
  evaporateAt(x, z, radius) {
    let hitWater = false;
    const rSq = radius * radius;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0) continue;
      const dx = p.mesh.position.x - x;
      const dz = p.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq) {
        p.active = false;
        p.mesh.visible = false;
        hitWater = true;
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active) continue;
      const dx = sp.mesh.position.x - x;
      const dz = sp.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq * 1.3) {
        sp.active = false;
        sp.mesh.visible = false;
        hitWater = true;
      }
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      const seg = this.iceTrailPool[i];
      if (!seg.active) continue;
      const dx = seg.mesh.position.x - x;
      const dz = seg.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq) {
        seg.active = false;
        seg.mesh.visible = false;
        hitWater = true;
      }
    }
    return hitWater;
  }
  isInArenaWater(x, z) {
    const lx = x - this.lakeCenter.x;
    const lz = z - this.lakeCenter.z;
    if (lx * lx + lz * lz <= this.lakeRadius * this.lakeRadius) return true;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0) continue;
      const dx = p.mesh.position.x - x;
      const dz = p.mesh.position.z - z;
      if (dx * dx + dz * dz <= 0.65 * 0.65) return true;
    }
    return false;
  }
  clearAll() {
    this.activeKind = "none";
    this.specialActive = false;
    for (let w = 0; w < this.specialTubes.length; w++) {
      this.specialTubes[w].mesh.visible = false;
    }
    this.punchActive = false;
    this.punchLaunchSplashed = false;
    this.punchSplashEventPending = false;
    this.punchSplashEmitted = false;
    this.punchDisturbed = false;
    this.octopusDisturbed = false;
    this.freezeRayEmitted = false;
    this.freezeRayEventPending = false;
    this.freezeDisturbed = false;
    for (let i = 0; i < 8; i++) {
      this.freezeSpikePendingIntensity[i] = 0;
    }
    for (let i = 0; i < 6; i++) {
      this.whipSplashPendingIntensity[i] = 0;
      this.whipSplashEmitted[i] = false;
    }
    this.wallHp = 0;
    this.ringDisturbed = false;
    for (let i = 0; i < this.iceSpikes.length; i++) {
      this.iceSpikes[i].active = false;
      this.iceSpikes[i].mesh.visible = false;
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      this.iceTrailPool[i].active = false;
      this.iceTrailPool[i].mesh.visible = false;
    }
    for (let i = 0; i < this.puddles.length; i++) {
      this.puddles[i].active = false;
      this.puddles[i].mesh.visible = false;
    }
    this.iceSledGroup.visible = false;
    this.iceRideBlend = 0;
    this.wasIceRiding = false;
    this.iceTrailFrozenEvent = false;
    this.ambientBlend = 0;
    this.ambientTube.mesh.visible = false;
    this.hasPrevChar = false;
  }
  getIceRideBlend() {
    return this.iceRideBlend;
  }
  consumeIceTrailFrozen() {
    if (!this.iceTrailFrozenEvent) return false;
    this.iceTrailFrozenEvent = false;
    return true;
  }
  syncPoolUniformPalette(u, pal) {
    u.uDeepColor.value.setHex(pal.deep);
    u.uMidColor.value.setHex(pal.mid);
    u.uSkyColor.value.setHex(pal.sky);
    u.uSunColor.value.setHex(pal.sun);
    if (this.hasCustomAtmos) {
      u.uDeepColor.value.multiplyScalar(0.55 + 0.45 * this.activeMoodScale);
      u.uMidColor.value.multiplyScalar(0.52 + 0.48 * this.activeMoodScale);
      u.uSkyColor.value.lerp(this.activeSkyColor, 0.72);
      u.uSunColor.value.lerp(this.activeSunColor, 0.75);
    }
  }
  syncStreamUniformPalette(u, pal) {
    u.uDeepColor.value.setHex(pal.deep);
    u.uMidColor.value.setHex(pal.mid);
    u.uSkyColor.value.setHex(pal.sky);
    u.uSunColor.value.setHex(pal.sun);
    if (this.hasCustomAtmos) {
      u.uDeepColor.value.multiplyScalar(0.55 + 0.45 * this.activeMoodScale);
      u.uMidColor.value.multiplyScalar(0.52 + 0.48 * this.activeMoodScale);
      u.uSkyColor.value.lerp(this.activeSkyColor, 0.72);
      u.uSunColor.value.lerp(this.activeSunColor, 0.75);
    }
  }
  applyWaterHarmony() {
    const pal = WATER_THEME_PALETTES[this.currentTheme];
    this.syncStreamUniformPalette(this.feedTube.uniforms, pal);
    this.syncStreamUniformPalette(this.ringTubeA.uniforms, pal);
    this.syncStreamUniformPalette(this.ringTubeB.uniforms, pal);
    this.syncStreamUniformPalette(this.ringTubeC.uniforms, pal);
    this.syncStreamUniformPalette(this.ambientTube.uniforms, pal);
    this.syncStreamUniformPalette(this.punchJetTube.uniforms, pal);
    this.syncStreamUniformPalette(this.punchCrestTube.uniforms, pal);
    for (let i = 0; i < this.octopusTubes.length; i++) {
      this.syncStreamUniformPalette(this.octopusTubes[i].uniforms, pal);
    }
    for (let i = 0; i < this.specialTubes.length; i++) {
      this.syncStreamUniformPalette(this.specialTubes[i].uniforms, pal);
    }
    for (let i = 0; i < this.puddles.length; i++) {
      this.syncPoolUniformPalette(this.puddles[i].uniforms, pal);
    }
    const iceScale = 0.55 + 0.45 * this.activeMoodScale;
    for (let i = 0; i < this.iceSpikes.length; i++) {
      this.iceSpikes[i].mat.color.setHex(pal.ice).lerp(this.activeSkyColor, this.hasCustomAtmos ? 0.28 : 0).multiplyScalar(iceScale);
      this.iceSpikes[i].mat.emissive.setHex(pal.iceEmissive).multiplyScalar(this.activeMoodScale);
      this.iceSpikes[i].mat.envMapIntensity = this.activeEnvIntensity;
    }
    this.iceSledMat.color.setHex(pal.ice).lerp(this.activeSkyColor, this.hasCustomAtmos ? 0.28 : 0).multiplyScalar(iceScale);
    this.iceSledMat.emissive.setHex(pal.iceEmissive).multiplyScalar(this.activeMoodScale);
    this.iceSledMat.envMapIntensity = this.activeEnvIntensity;
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      this.iceTrailPool[i].mat.color.setHex(pal.ice).lerp(this.activeSkyColor, this.hasCustomAtmos ? 0.28 : 0).multiplyScalar(iceScale);
      this.iceTrailPool[i].mat.emissive.setHex(pal.iceEmissive).multiplyScalar(this.activeMoodScale);
    }
    for (let i = 0; i < this.mistPuffs.length; i++) {
      this.mistPuffs[i].mat.color.setHex(pal.mist).lerp(this.activeSkyColor, this.hasCustomAtmos ? 0.35 : 0).multiplyScalar(0.62 + 0.38 * this.activeMoodScale);
    }
    if (!this.hasArenaProps) return;
    this.syncPoolUniformPalette(this.lakeUniforms, pal);
    for (let i = 0; i < this.buckets.length; i++) {
      const bu = this.buckets[i].poolUniforms;
      if (bu) this.syncPoolUniformPalette(bu, pal);
    }
    this.lakeBedMat?.color.setHex(pal.lakeBed).multiply(this.activeRockTint);
    if (this.shoreRockMat) {
      this.shoreRockMat.color.setHex(pal.shoreRock).multiply(this.activeRockTint);
      this.shoreRockMat.roughness = THREE.MathUtils.lerp(0.88, 0.44, this.activeWetness);
      this.shoreRockMat.envMapIntensity = this.activeEnvIntensity;
    }
    if (this.bucketShellMat) {
      this.bucketShellMat.color.setHex(pal.bucketShell).multiply(this.activeRockTint);
      this.bucketShellMat.roughness = THREE.MathUtils.lerp(0.84, 0.52, this.activeWetness);
    }
    this.bucketHoopMat?.color.setHex(pal.bucketHoop).multiply(this.activeRockTint);
  }
  setArenaTheme(theme) {
    this.currentTheme = theme;
    this.applyWaterHarmony();
  }
  setAtmosphereLook(skyColor, sunColor, moodScale, rockTint, wetness, envIntensity) {
    this.hasCustomAtmos = true;
    this.activeSkyColor.copy(skyColor);
    this.activeSunColor.copy(sunColor);
    this.activeMoodScale = moodScale;
    this.activeRockTint.copy(rockTint);
    this.activeWetness = wetness;
    this.activeEnvIntensity = envIntensity;
    this.applyWaterHarmony();
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.propTex?.dispose();
  }
}
export {
  TideMasterySystem
};
