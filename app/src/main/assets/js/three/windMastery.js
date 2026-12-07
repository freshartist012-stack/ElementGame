var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { getActiveGameplayRng } from "../utils/rng.js";
let _nextAirCombatId = 2e5;
const AIR_RIBBON_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uSpeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float wave = sin(uv.x * 11.0 - uTime * uSpeed * 2.2 + uSeed * 3.7) * 0.035 * sin(uv.x * 3.14159);
    vec3 displaced = position + normal * wave;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const AIR_RIBBON_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uStreaks;
  uniform float uDustTint;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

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
      p = p * 2.09 + vec2(4.7, 9.1);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    float x = vUv.x;
    float y = vUv.y;
    float t = uTime * uSpeed + uSeed * 4.3;

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Feather ribbon edges smoothly while keeping subtle grazing air-refraction highlight
    float edgeSoft = pow(ndotv, 0.65);

    float warp = fbm(vec2(x * 5.5 - t * 0.95, y * 2.8 + uSeed));
    float s1 = 0.5 + 0.5 * sin((y * uStreaks + warp * 1.45 - t * 0.45) * 6.28318);
    float s2 = 0.5 + 0.5 * sin((x * 3.8 - t * 1.15 + warp * 1.2) * 6.28318);
    float fine = noise(vec2(x * 16.0 - t * 1.85 + warp, y * 9.0 + uSeed));
    float filament = smoothstep(0.24, 0.92, mix(s1, s2, 0.38) * (0.55 + fine * 0.6));

    float endFeather = smoothstep(0.0, 0.16, x) * smoothstep(1.0, 0.72, x);
    float alpha = (0.08 + 0.78 * filament) * (0.35 + 0.65 * edgeSoft) * endFeather * uOpacity;
    if (alpha < 0.015) discard;

    // Realistic atmospheric vapor palette: cool mist, bright condensed filament white, faint dust tint near ground
    vec3 colAirMist = vec3(0.76, 0.86, 0.93);
    vec3 colDustMist = vec3(0.82, 0.80, 0.75);
    vec3 colMist = mix(colAirMist, colDustMist, uDustTint);
    vec3 colVapor = vec3(0.95, 0.985, 1.0);
    vec3 colRim = vec3(0.84, 0.93, 0.99);
    float rim = pow(1.0 - ndotv, 2.2);

    vec3 color = mix(colMist, colVapor, smoothstep(0.28, 0.9, filament));
    color = mix(color, colRim, rim * 0.35);

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.82));
  }
`
);
const AIR_BOW_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float edge = clamp(1.0 - uv.y, 0.0, 1.0);
    float shimmer = sin(uv.x * 18.0 - uTime * 20.0 + uSeed) * 0.012 * edge;
    vec3 pos = position + normal * shimmer;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const AIR_BOW_FRAG = (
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
    // uv.y = 1 at forward bow nose, lower toward trailing skirt edge
    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float rim = pow(1.0 - ndotv, 1.45);

    float t = uTime * 11.0 + uSeed;
    float streak = noise(vec2(vUv.x * 14.0, h * 10.0 - t));
    float bowArc = smoothstep(0.12, 0.62, h) * (0.55 + 0.45 * smoothstep(1.0, 0.78, h));
    float edgeFeather = smoothstep(0.02, 0.38, h);

    float density = clamp(bowArc * 0.58 + rim * 0.64 * edgeFeather + streak * 0.22 * edgeFeather, 0.0, 1.0);
    float alpha = density * uOpacity * 0.85;
    if (alpha < 0.015) discard;

    vec3 colMist = vec3(0.76, 0.89, 0.97);
    vec3 colPressure = vec3(0.97, 0.995, 1.0);
    vec3 color = mix(colMist, colPressure, clamp(bowArc * 0.65 + rim * 0.55, 0.0, 1.0));

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.88));
  }
`
);
const SHOCK_RING_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float flutter = sin(uv.x * 24.0 - uTime * 22.0 + uSeed) * 0.008;
    vec3 pos = position + normal * flutter;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const SHOCK_RING_FRAG = (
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
    p += dot(p, p + 31.7);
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
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float softTube = pow(ndotv, 0.72);
    float rim = pow(1.0 - ndotv, 1.8);

    float n = noise(vec2(vUv.x * 16.0 - uTime * 9.0 + uSeed, vUv.y * 5.0));
    float wisp = smoothstep(0.22, 0.9, n);
    float alpha = (0.35 + 0.65 * wisp) * (0.45 * softTube + 0.55 * rim) * uOpacity;
    if (alpha < 0.015) discard;

    vec3 colOuter = vec3(0.79, 0.90, 0.98);
    vec3 colCore = vec3(0.97, 0.995, 1.0);
    vec3 color = mix(colOuter, colCore, clamp(softTube * 0.6 + wisp * 0.45, 0.0, 1.0));

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.85));
  }
`
);
const AIR_CORE_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float t = uTime * 7.2 + uSeed;
    float ripple = sin(position.x * 11.0 + t) * cos(position.y * 10.0 - t * 1.2) * sin(position.z * 11.0 + t * 0.8);
    vec3 displaced = position + normal * (ripple * 0.045);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const AIR_CORE_FRAG = (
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

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);

    float t = uTime * 5.2 + uSeed * 4.2;
    float swirlA = noise(vec2(vUv.x * 9.0 - t, vUv.y * 6.0 + sin(t * 0.4)));
    float swirlB = noise(vec2(vUv.x * 16.0 - t * 1.5, vUv.y * 10.0 - t * 0.4));
    float swirl = mix(swirlA, swirlB, 0.45);
    float rim = pow(1.0 - ndotv, 1.9);
    float softBody = pow(ndotv, 0.85);

    // Clear low-pressure core with swirling condensation vapor filaments and soft Fresnel mist edge
    float density = clamp(rim * 0.55 + swirl * 0.52 * softBody + pow(ndotv, 2.8) * 0.25, 0.0, 1.0);
    vec3 colHaze = vec3(0.78, 0.88, 0.95);
    vec3 colVapor = vec3(0.96, 0.985, 1.0);
    vec3 color = mix(colHaze, colVapor, clamp(swirl * 0.72 + pow(ndotv, 2.0) * 0.35, 0.0, 1.0));

    float alpha = density * uOpacity * 0.72;
    if (alpha < 0.015) discard;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.84));
  }
`
);
const TORNADO_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uLayerScale;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float h = clamp(uv.y, 0.0, 1.0);
    float angle = uv.x * 6.2831853;

    // Exponential funnel bell silhouette (tight suction tip -> graceful flared anvil top)
    float radiusCurve = mix(0.15, 1.12, pow(h, 1.85)) * uLayerScale;
    radiusCurve += smoothstep(0.74, 1.0, h) * 0.32 * uLayerScale;

    // Animated S-curve serpentine vortex sway along height
    float swayPhase = h * 4.4 - uTime * 5.8 + uSeed;
    float bendAmp = (0.04 + 0.14 * sin(h * 3.14159)) * (0.6 + 0.4 * uLayerScale);
    vec2 centerOffset = vec2(cos(swayPhase), sin(swayPhase * 0.87 + 1.1)) * bendAmp;

    // Turbulent helical suction ridges spiraling upward
    float ridge = sin(angle * 4.0 + h * 12.0 - uTime * 12.5 + uSeed * 3.0) * 0.075
                + cos(angle * 7.0 - h * 17.0 - uTime * 16.0) * 0.04;
    float r = radiusCurve * (1.0 + ridge * (0.45 + h * 0.65));

    vec3 pos = vec3(cos(angle) * r + centerOffset.x, position.y, sin(angle) * r + centerOffset.y);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normalize(vec3(cos(angle), 0.15, sin(angle))));
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const TORNADO_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uDensity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 39.7);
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
      p = p * 2.13 + vec2(7.3, 11.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float h = clamp(vUv.y, 0.0, 1.0);
    float theta = vUv.x;

    // Fast upward-twisting condensation storm cloud bands
    float twistUvX = theta * 3.0 + h * 1.45 - uTime * 2.75 + uSeed;
    float cloudA = fbm(vec2(twistUvX * 3.6, h * 4.8 - uTime * 2.6));
    float cloudB = fbm(vec2(twistUvX * 6.8 - uTime * 1.35, h * 8.5 - uTime * 4.0 + 4.1));
    float mist = mix(cloudA, cloudB, 0.5);

    float striation = 0.5 + 0.5 * sin((theta * 5.0 + h * 3.4 - uTime * 3.4 + mist * 1.7) * 6.28318);
    float density = smoothstep(0.16, 0.86, mist * 0.84 + striation * 0.34);

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = dot(N, V);
    float rimFade = pow(abs(ndotv), 0.62);
    // Slight dark core shadow on interior wall facing away from light
    float frontLight = mix(0.68, 1.05, smoothstep(-0.3, 0.65, ndotv));

    float vFade = smoothstep(0.0, 0.07, h) * smoothstep(1.0, 0.72, h);
    float alpha = density * (0.38 + 0.62 * rimFade) * vFade * uOpacity * uDensity;
    if (alpha < 0.015) discard;

    // Earthy ground soil base -> cool silver storm cloud -> bright condensation highlight
    vec3 colDust = vec3(0.42, 0.37, 0.32);
    vec3 colStorm = vec3(0.64, 0.73, 0.80);
    vec3 colMist = vec3(0.84, 0.90, 0.94);
    vec3 colHighlight = vec3(0.95, 0.985, 1.0);
    vec3 color = mix(colDust, colStorm, smoothstep(0.04, 0.34, h));
    color = mix(color, colMist, smoothstep(0.28, 0.68, mist));
    color = mix(color, colHighlight, smoothstep(0.62, 0.95, mist * 0.6 + striation * 0.4));
    color *= frontLight;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.88));
  }
`
);
const PUSH_WAVE_VERT = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    float t = uTime * 9.0 + uSeed;
    float ripple = sin(uv.x * 18.0 + t) * cos(uv.y * 10.0 - t * 1.3) * 0.045;
    vec3 displaced = position + normal * ripple;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const PUSH_WAVE_FRAG = (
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
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 1.45);

    float t = uTime * 6.5 + uSeed;
    float streakA = noise(vec2(vUv.x * 20.0, vUv.y * 7.0 - t));
    float streakB = noise(vec2(vUv.x * 34.0 + 3.1, vUv.y * 12.0 - t * 1.45));
    float ray = smoothstep(0.32, 0.9, mix(streakA, streakB, 0.45));

    float vMask = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
    float alpha = (fresnel * 0.58 + ray * 0.46) * vMask * uOpacity;
    if (alpha < 0.015) discard;

    vec3 colOuter = vec3(0.78, 0.88, 0.95);
    vec3 colShock = vec3(0.96, 0.99, 1.0);
    vec3 color = mix(colOuter, colShock, clamp(fresnel * 0.55 + ray * 0.55, 0.0, 1.0));

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
  }
`
);
function createAirRibbonMaterial(seed, speed = 3.2, streaks = 3.5, dustTint = 0) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.7 },
    uSpeed: { value: speed },
    uStreaks: { value: streaks },
    uDustTint: { value: dustTint }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: AIR_RIBBON_VERT,
    fragmentShader: AIR_RIBBON_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createTornadoMaterial(seed, layerScale, density) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.85 },
    uLayerScale: { value: layerScale },
    uDensity: { value: density }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: TORNADO_VERT,
    fragmentShader: TORNADO_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createAirCoreMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.85 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: AIR_CORE_VERT,
    fragmentShader: AIR_CORE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  return { mat, uniforms };
}
function createAirBowMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.85 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: AIR_BOW_VERT,
    fragmentShader: AIR_BOW_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createShockRingMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.85 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: SHOCK_RING_VERT,
    fragmentShader: SHOCK_RING_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createPushWaveMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.7 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: PUSH_WAVE_VERT,
    fragmentShader: PUSH_WAVE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
const _ribTan = new THREE.Vector3();
const _ribNorm = new THREE.Vector3();
const _ribBinorm = new THREE.Vector3();
const _ribUp = new THREE.Vector3(0, 1, 0);
const _ribAlt = new THREE.Vector3(1, 0, 0);
const RIBBON_RADIAL = 6;
class DynamicAirRibbon {
  constructor(segs, seed, speed = 4.2, streaks = 3.5, dustTint = 0) {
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
    const vertsPerRing = RIBBON_RADIAL + 1;
    const vertCount = rings * vertsPerRing;
    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      for (let j = 0; j <= RIBBON_RADIAL; j++) {
        const v = j / RIBBON_RADIAL;
        const idx = i * vertsPerRing + j;
        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;
      }
      this.spinePoints.push(new THREE.Vector3());
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < RIBBON_RADIAL; j++) {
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
    const { mat, uniforms } = createAirRibbonMaterial(seed, speed, streaks, dustTint);
    this.mat = mat;
    this.uniforms = uniforms;
    this.mesh = new THREE.Mesh(this.geometry, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  updateMesh(baseRadius, tipRadius, flatness = 0.36, twistRate = 2.4, wavePhase = 0) {
    const vertsPerRing = RIBBON_RADIAL + 1;
    for (let i = 0; i <= this.segs; i++) {
      const u = i / this.segs;
      const pCurr = this.spinePoints[i];
      const pPrev = this.spinePoints[Math.max(0, i - 1)];
      const pNext = this.spinePoints[Math.min(this.segs, i + 1)];
      _ribTan.subVectors(pNext, pPrev);
      if (_ribTan.lengthSq() < 1e-6) _ribTan.set(0, 0, 1);
      else _ribTan.normalize();
      const ref = Math.abs(_ribTan.y) > 0.92 ? _ribAlt : _ribUp;
      _ribBinorm.crossVectors(_ribTan, ref).normalize();
      _ribNorm.crossVectors(_ribBinorm, _ribTan).normalize();
      const taper = Math.sin(u * Math.PI);
      const rMajor = THREE.MathUtils.lerp(baseRadius, tipRadius, u) * (0.28 + 0.72 * taper);
      const rMinor = rMajor * flatness;
      const twist = u * twistRate + wavePhase;
      for (let j = 0; j <= RIBBON_RADIAL; j++) {
        const theta = j / RIBBON_RADIAL * Math.PI * 2 + twist;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const ox = _ribNorm.x * cos * rMajor + _ribBinorm.x * sin * rMinor;
        const oy = _ribNorm.y * cos * rMajor + _ribBinorm.y * sin * rMinor;
        const oz = _ribNorm.z * cos * rMajor + _ribBinorm.z * sin * rMinor;
        const nx = _ribNorm.x * cos + _ribBinorm.x * sin;
        const ny = _ribNorm.y * cos + _ribBinorm.y * sin;
        const nz = _ribNorm.z * cos + _ribBinorm.z * sin;
        const idx = (i * vertsPerRing + j) * 3;
        this.positions[idx] = pCurr.x + ox;
        this.positions[idx + 1] = pCurr.y + oy;
        this.positions[idx + 2] = pCurr.z + oz;
        this.normals[idx] = nx;
        this.normals[idx + 1] = ny;
        this.normals[idx + 2] = nz;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }
}
function createWindDustTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  const lobes = [
    { x: 64, y: 64, r: 44, a: 0.34 },
    { x: 42, y: 54, r: 30, a: 0.28 },
    { x: 84, y: 58, r: 30, a: 0.26 },
    { x: 56, y: 80, r: 28, a: 0.24 },
    { x: 76, y: 44, r: 24, a: 0.22 }
  ];
  for (const l of lobes) {
    const grad = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r);
    grad.addColorStop(0, `rgba(246, 250, 254, ${l.a})`);
    grad.addColorStop(0.5, `rgba(218, 232, 242, ${l.a * 0.44})`);
    grad.addColorStop(1, "rgba(195, 214, 228, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineCap = "round";
  for (let s = 0; s < 4; s++) {
    ctx.lineWidth = 2.2 - s * 0.3;
    ctx.beginPath();
    ctx.arc(64, 64, 22 + s * 8, s * 1.4, s * 1.4 + Math.PI * 0.85);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _tmpTornadoCenter = new THREE.Vector3();
const _tmpBulletDir = new THREE.Vector3();
const _tmpBulletSide = new THREE.Vector3();
const _tmpBulletUp = new THREE.Vector3();
class WindMasterySystem {
  constructor() {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "textures", []);
    __publicField(this, "globalTime", 0);
    // Hand 1: Compact Compressed Air Shot (tight palm compression -> dense air pellet + bow cap + dual shock rings + linear wake)
    __publicField(this, "shotState", "idle");
    __publicField(this, "shotAge", 0);
    __publicField(this, "shotHeading", 0);
    __publicField(this, "shotId", 0);
    __publicField(this, "shotCharge", 0);
    __publicField(this, "shotChargeCenter", new THREE.Vector3());
    __publicField(this, "shotOrbMesh");
    __publicField(this, "shotOrbUniforms");
    __publicField(this, "shotIntakeRibbons", []);
    __publicField(this, "shotChargeMistTimer", 0);
    __publicField(this, "bulletGroup", new THREE.Group());
    __publicField(this, "bulletCoreMesh");
    __publicField(this, "bulletCoreUniforms");
    __publicField(this, "bulletBowUniforms");
    __publicField(this, "bulletRing1Mesh");
    __publicField(this, "bulletRing1Uniforms");
    __publicField(this, "bulletRing2Mesh");
    __publicField(this, "bulletRing2Uniforms");
    __publicField(this, "shotMuzzleMesh");
    __publicField(this, "shotMuzzleUniforms");
    __publicField(this, "shotMuzzleActive", false);
    __publicField(this, "shotMuzzleAge", 0);
    __publicField(this, "shotMuzzlePos", new THREE.Vector3());
    __publicField(this, "shotMuzzleDir", new THREE.Vector3());
    __publicField(this, "bulletSlipRibbons", []);
    __publicField(this, "bulletPos", new THREE.Vector3());
    __publicField(this, "bulletVel", new THREE.Vector3());
    __publicField(this, "bulletWakeTimer", 0);
    // Hand 2: Volumetric Multi-Layer Tornado + Continuous 3D Vortex Streamers + Debris Collar
    __publicField(this, "tornadoState", "idle");
    __publicField(this, "tornadoAge", 0);
    __publicField(this, "tornadoId", 0);
    __publicField(this, "tornadoCharge", 0);
    __publicField(this, "tornadoOriginY", 0);
    __publicField(this, "tornadoPos", new THREE.Vector3());
    __publicField(this, "tornadoVel", new THREE.Vector3());
    __publicField(this, "tornadoGroup", new THREE.Group());
    __publicField(this, "tornadoLayerUniforms", []);
    __publicField(this, "tornadoSkirtUniforms");
    __publicField(this, "tornadoSkirtMesh");
    __publicField(this, "tornadoStreamers", []);
    __publicField(this, "tornadoCaptured", []);
    // Leg 1 slot: Surrounding Flowing 3D Orbital Air Ribbons (Tai Chi barrier)
    __publicField(this, "flowShieldActive", false);
    __publicField(this, "flowShieldAge", 0);
    __publicField(this, "flowShieldDuration", 3);
    __publicField(this, "flowShieldId", 0);
    __publicField(this, "flowShieldCharge", 0);
    __publicField(this, "flowShieldPos", new THREE.Vector3());
    __publicField(this, "flowShieldHp", 40);
    __publicField(this, "flowRibbons", []);
    __publicField(this, "flowMistTimer", 0);
    // Leg 2 slot: Surrounding 360° Air Push (turbulent pressure shell + curved 3D gale tendrils + dust burst)
    __publicField(this, "pushActive", false);
    __publicField(this, "pushAge", 0);
    __publicField(this, "pushId", 0);
    __publicField(this, "pushCharge", 0);
    __publicField(this, "pushDelay", 0.68);
    __publicField(this, "pushDuration", 1.35);
    __publicField(this, "pushGroup", new THREE.Group());
    __publicField(this, "pushOrigin", new THREE.Vector3());
    __publicField(this, "pushDomeMesh");
    __publicField(this, "pushDomeUniforms");
    __publicField(this, "pushWallMesh");
    __publicField(this, "pushWallUniforms");
    __publicField(this, "pushTendrils", []);
    // Ride slot: Aang's Spinning Air Scooter (swirling vapor ball + 5 rapid 3D wind ribbons) & Weightless Flight
    __publicField(this, "scooterGroup", new THREE.Group());
    __publicField(this, "scooterSphereUniforms");
    __publicField(this, "scooterRibbons", []);
    __publicField(this, "scooterBlend", 0);
    __publicField(this, "wasScooting", false);
    __publicField(this, "scooterPhase", 0);
    __publicField(this, "scooterRingTimer", 0);
    __publicField(this, "scooterDustTimer", 0);
    __publicField(this, "flightRibbons", []);
    __publicField(this, "flightBlend", 0);
    __publicField(this, "wasFlying", false);
    __publicField(this, "flightWakeTimer", 0);
    // Soft ground wind-pressure rings & swirling atmospheric mist/dust sprites
    __publicField(this, "rings", []);
    __publicField(this, "windPuffs", []);
    __publicField(this, "tornadoDustTimer", 0);
    __publicField(this, "shotReleasePending", -1);
    __publicField(this, "tornadoReleasePending", -1);
    __publicField(this, "flowShieldBroken", false);
    __publicField(this, "pendingAirImpacts", []);
    const orbGeo = new THREE.SphereGeometry(0.18, 18, 14);
    const bulletCoreGeo = new THREE.SphereGeometry(0.135, 18, 14);
    const airBowGeo = new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.44);
    airBowGeo.rotateX(Math.PI / 2);
    airBowGeo.translate(0, 0, -0.02);
    const shockRingGeo1 = new THREE.TorusGeometry(0.19, 0.022, 10, 28);
    const shockRingGeo2 = new THREE.TorusGeometry(0.25, 0.017, 10, 28);
    const muzzleRingGeo = new THREE.TorusGeometry(0.28, 0.03, 10, 32);
    const tornadoShellGeo = new THREE.CylinderGeometry(1, 1, 4.6, 36, 26, true);
    tornadoShellGeo.translate(0, 2.3, 0);
    const skirtGeo = new THREE.CylinderGeometry(2.15, 0.78, 0.78, 32, 6, true);
    skirtGeo.translate(0, 0.39, 0);
    const pushDomeGeo = new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const pushWallGeo = new THREE.CylinderGeometry(1.38, 0.96, 2.1, 36, 8, true);
    pushWallGeo.translate(0, 1.05, 0);
    const scooterSphereGeo = new THREE.SphereGeometry(0.33, 24, 18);
    const floorRingGeo = new THREE.RingGeometry(0.55, 0.72, 36);
    floorRingGeo.rotateX(-Math.PI / 2);
    this.geometries.push(
      orbGeo,
      bulletCoreGeo,
      airBowGeo,
      shockRingGeo1,
      shockRingGeo2,
      muzzleRingGeo,
      tornadoShellGeo,
      skirtGeo,
      pushDomeGeo,
      pushWallGeo,
      scooterSphereGeo,
      floorRingGeo
    );
    const { mat: shotOrbMat, uniforms: shotOrbUni } = createAirCoreMaterial(1.1);
    this.shotOrbUniforms = shotOrbUni;
    this.shotOrbMesh = new THREE.Mesh(orbGeo, shotOrbMat);
    this.shotOrbMesh.visible = false;
    this.group.add(this.shotOrbMesh);
    this.materials.push(shotOrbMat);
    for (let i = 0; i < 3; i++) {
      const rib = new DynamicAirRibbon(18, 1.5 + i * 1.4, 5.2, 3);
      this.group.add(rib.mesh);
      this.geometries.push(rib.geometry);
      this.materials.push(rib.mat);
      this.shotIntakeRibbons.push(rib);
    }
    const { mat: bulletCoreMat, uniforms: bulletUni } = createAirCoreMaterial(2.4);
    const { mat: bulletBowMat, uniforms: bulletBowUni } = createAirBowMaterial(3.3);
    const { mat: ring1Mat, uniforms: ring1Uni } = createShockRingMaterial(4.1);
    const { mat: ring2Mat, uniforms: ring2Uni } = createShockRingMaterial(6.7);
    const { mat: muzzleMat, uniforms: muzzleUni } = createShockRingMaterial(8.4);
    this.bulletCoreUniforms = bulletUni;
    this.bulletBowUniforms = bulletBowUni;
    this.bulletRing1Uniforms = ring1Uni;
    this.bulletRing2Uniforms = ring2Uni;
    this.shotMuzzleUniforms = muzzleUni;
    this.bulletCoreMesh = new THREE.Mesh(bulletCoreGeo, bulletCoreMat);
    this.bulletCoreMesh.scale.set(0.95, 0.95, 1.28);
    const bulletBow = new THREE.Mesh(airBowGeo, bulletBowMat);
    this.bulletRing1Mesh = new THREE.Mesh(shockRingGeo1, ring1Mat);
    this.bulletRing1Mesh.position.z = -0.1;
    this.bulletRing2Mesh = new THREE.Mesh(shockRingGeo2, ring2Mat);
    this.bulletRing2Mesh.position.z = -0.29;
    this.bulletGroup.add(this.bulletCoreMesh, bulletBow, this.bulletRing1Mesh, this.bulletRing2Mesh);
    this.bulletGroup.visible = false;
    this.group.add(this.bulletGroup);
    this.shotMuzzleMesh = new THREE.Mesh(muzzleRingGeo, muzzleMat);
    this.shotMuzzleMesh.visible = false;
    this.group.add(this.shotMuzzleMesh);
    this.materials.push(bulletCoreMat, bulletBowMat, ring1Mat, ring2Mat, muzzleMat);
    for (let i = 0; i < 3; i++) {
      const slip = new DynamicAirRibbon(12, 4.1 + i * 1.7, 7.8, 3.5);
      this.group.add(slip.mesh);
      this.geometries.push(slip.geometry);
      this.materials.push(slip.mat);
      this.bulletSlipRibbons.push(slip);
    }
    const layers = [
      { seed: 1.2, scale: 0.42, density: 0.92 },
      { seed: 3.8, scale: 0.78, density: 0.78 },
      { seed: 7.4, scale: 1.18, density: 0.54 }
    ];
    for (let i = 0; i < layers.length; i++) {
      const cfg = layers[i];
      const { mat, uniforms } = createTornadoMaterial(cfg.seed, cfg.scale, cfg.density);
      this.materials.push(mat);
      this.tornadoLayerUniforms.push(uniforms);
      const shell = new THREE.Mesh(tornadoShellGeo, mat);
      this.tornadoGroup.add(shell);
    }
    const { mat: skirtMat, uniforms: skirtUni } = createAirRibbonMaterial(5.2, 5.4, 5, 0.62);
    this.tornadoSkirtUniforms = skirtUni;
    this.materials.push(skirtMat);
    this.tornadoSkirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    this.tornadoGroup.add(this.tornadoSkirtMesh);
    for (let i = 0; i < 6; i++) {
      const streamer = new DynamicAirRibbon(22, 6.2 + i * 1.3, 6.4, 3.2, i % 2 === 0 ? 0.32 : 0.08);
      this.tornadoGroup.add(streamer.mesh);
      this.geometries.push(streamer.geometry);
      this.materials.push(streamer.mat);
      this.tornadoStreamers.push(streamer);
    }
    const capturedDebrisGeo = new THREE.DodecahedronGeometry(0.24, 0);
    this.geometries.push(capturedDebrisGeo);
    for (let i = 0; i < 14; i++) {
      const dMat = new THREE.MeshStandardMaterial({
        color: 9405040,
        roughness: 0.86,
        metalness: 0.06,
        emissive: 0,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.92
      });
      this.materials.push(dMat);
      const dMesh = new THREE.Mesh(capturedDebrisGeo, dMat);
      dMesh.visible = false;
      this.tornadoGroup.add(dMesh);
      this.tornadoCaptured.push({
        mesh: dMesh,
        mat: dMat,
        active: false,
        angle: i / 14 * Math.PI * 2,
        heightFrac: i / 14 % 1,
        spinSpeed: 8.5 + i % 5 * 1.6,
        orbitScale: 0.9 + i % 3 * 0.2,
        tumbleSpeed: 6 + i % 4 * 2.1,
        baseScale: 0.72 + i % 3 * 0.26
      });
    }
    this.tornadoGroup.visible = false;
    this.group.add(this.tornadoGroup);
    for (let i = 0; i < 5; i++) {
      const rib = new DynamicAirRibbon(24, 9.1 + i * 1.5, 4.6 + i * 0.4, 3.2, 0.06);
      this.group.add(rib.mesh);
      this.geometries.push(rib.geometry);
      this.materials.push(rib.mat);
      this.flowRibbons.push(rib);
    }
    const { mat: domeMat, uniforms: domeUni } = createPushWaveMaterial(4.7);
    const { mat: wallMat, uniforms: wallUni } = createPushWaveMaterial(8.1);
    this.pushDomeUniforms = domeUni;
    this.pushWallUniforms = wallUni;
    this.materials.push(domeMat, wallMat);
    this.pushDomeMesh = new THREE.Mesh(pushDomeGeo, domeMat);
    this.pushWallMesh = new THREE.Mesh(pushWallGeo, wallMat);
    this.pushGroup.add(this.pushDomeMesh, this.pushWallMesh);
    this.pushGroup.visible = false;
    this.group.add(this.pushGroup);
    for (let i = 0; i < 8; i++) {
      const tendril = new DynamicAirRibbon(16, 12 + i * 1.1, 6.8, 3.5, 0.14);
      this.group.add(tendril.mesh);
      this.geometries.push(tendril.geometry);
      this.materials.push(tendril.mat);
      this.pushTendrils.push(tendril);
    }
    const { mat: scCoreMat, uniforms: scCoreUni } = createAirCoreMaterial(3.1);
    this.scooterSphereUniforms = scCoreUni;
    this.materials.push(scCoreMat);
    const scSphere = new THREE.Mesh(scooterSphereGeo, scCoreMat);
    this.scooterGroup.add(scSphere);
    for (let i = 0; i < 5; i++) {
      const sRib = new DynamicAirRibbon(20, 15.2 + i * 1.4, 7.6, 3.8, 0.08);
      this.scooterGroup.add(sRib.mesh);
      this.geometries.push(sRib.geometry);
      this.materials.push(sRib.mat);
      this.scooterRibbons.push(sRib);
    }
    this.scooterGroup.visible = false;
    this.group.add(this.scooterGroup);
    for (let i = 0; i < 4; i++) {
      const fRib = new DynamicAirRibbon(16, 18.4 + i * 1.3, 6.2, 3.5, 0);
      this.group.add(fRib.mesh);
      this.geometries.push(fRib.geometry);
      this.materials.push(fRib.mat);
      this.flightRibbons.push(fRib);
    }
    for (let i = 0; i < 18; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 15135482,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      });
      this.materials.push(rMat);
      const mesh = new THREE.Mesh(floorRingGeo, rMat);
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
    const windDustTex = createWindDustTexture();
    this.textures.push(windDustTex);
    for (let i = 0; i < 44; i++) {
      const pMat = new THREE.SpriteMaterial({
        map: windDustTex,
        color: 14871538,
        transparent: true,
        opacity: 0.44,
        depthWrite: false
      });
      this.materials.push(pMat);
      const sprite = new THREE.Sprite(pMat);
      sprite.visible = false;
      this.group.add(sprite);
      this.windPuffs.push({
        sprite,
        mat: pMat,
        active: false,
        age: 0,
        duration: 0.85,
        vel: new THREE.Vector3(),
        baseScale: 1.2,
        spinRate: (i % 2 === 0 ? 1 : -1) * (1.8 + i % 4 * 0.65)
      });
    }
  }
  spawnWindPuff(x, y, z, vx, vy, vz, scale, colorHex, duration = 0.85, swirlTarget, opacity = 0.44) {
    let slot = null;
    let oldest = this.windPuffs[0];
    for (let i = 0; i < this.windPuffs.length; i++) {
      const w = this.windPuffs[i];
      if (!w.active) {
        slot = w;
        break;
      }
      if (w.age > oldest.age) oldest = w;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = 0;
    target.duration = duration;
    target.vel.set(vx, vy, vz);
    target.baseScale = scale;
    target.swirlTarget = swirlTarget;
    target.mat.color.setHex(colorHex);
    target.mat.rotation = getActiveGameplayRng().next() * Math.PI * 2;
    target.mat.opacity = opacity;
    target.sprite.position.set(x, Math.max(0.08, y), z);
    target.sprite.scale.setScalar(scale * 0.55);
    target.sprite.visible = true;
  }
  spawnRing(x, z, delay, maxScale, duration = 0.48, y = 0.018) {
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
    slot.mesh.scale.setScalar(0.22);
    slot.mesh.visible = delay <= 0;
  }
  captureSwirlingObject(colorHex, scale = 1) {
    if (this.tornadoState !== "flying") return;
    let slot = null;
    for (let i = 0; i < this.tornadoCaptured.length; i++) {
      if (!this.tornadoCaptured[i].active) {
        slot = this.tornadoCaptured[i];
        break;
      }
    }
    if (!slot) {
      slot = this.tornadoCaptured[Math.floor(getActiveGameplayRng().next() * this.tornadoCaptured.length)];
    }
    slot.active = true;
    slot.heightFrac = 0.14 + getActiveGameplayRng().next() * 0.45;
    slot.angle = getActiveGameplayRng().next() * Math.PI * 2;
    slot.spinSpeed = 9.5 + getActiveGameplayRng().next() * 6.5 + this.tornadoCharge * 4.5;
    slot.orbitScale = 0.92 + getActiveGameplayRng().next() * 0.36;
    slot.baseScale = THREE.MathUtils.clamp(scale, 0.65, 1.75);
    slot.mat.color.setHex(colorHex);
    slot.mat.emissive.setHex(colorHex === 9405040 ? 0 : colorHex);
    slot.mesh.visible = true;
  }
  getActiveTornadoInfo() {
    if (this.tornadoState !== "flying") return null;
    const cScale = 1.25 + this.tornadoCharge * 1.1;
    _tmpTornadoCenter.set(this.tornadoPos.x, this.tornadoPos.y + 2.05 * cScale, this.tornadoPos.z);
    return {
      active: true,
      pos: _tmpTornadoCenter,
      charge: this.tornadoCharge,
      suctionRadius: 4.5 + this.tornadoCharge * 3.5
    };
  }
  clearCapturedSwirl() {
    for (let i = 0; i < this.tornadoCaptured.length; i++) {
      this.tornadoCaptured[i].active = false;
      this.tornadoCaptured[i].mesh.visible = false;
    }
  }
  seedInitialTornadoDebris() {
    this.clearCapturedSwirl();
    const initialCount = 3 + Math.round(this.tornadoCharge * 6);
    for (let i = 0; i < initialCount && i < this.tornadoCaptured.length; i++) {
      const c = this.tornadoCaptured[i];
      c.active = true;
      c.angle = i / Math.max(1, initialCount) * Math.PI * 2;
      c.heightFrac = 0.12 + i / Math.max(1, initialCount) * 0.72;
      c.spinSpeed = 8.5 + i % 4 * 1.9 + this.tornadoCharge * 4.5;
      c.orbitScale = 0.88 + i % 3 * 0.22;
      c.baseScale = 0.72 + i % 3 * 0.24;
      c.mat.color.setHex(i % 2 === 0 ? 9141869 : 10728386);
      c.mat.emissive.setHex(0);
      c.mesh.visible = true;
    }
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const c = Math.max(0, Math.min(1, charge));
    if (type === "hand1") {
      this.shotState = "charging";
      this.shotAge = 0;
      this.shotHeading = heading;
      this.shotId = _nextAirCombatId++;
      this.shotCharge = c;
      this.bulletWakeTimer = 0;
      this.shotChargeMistTimer = 0;
      this.shotChargeCenter.set(charX + fwdX * 0.4, charY + 1.15, charZ + fwdZ * 0.4);
      this.shotOrbMesh.visible = false;
      for (let i = 0; i < this.shotIntakeRibbons.length; i++) this.shotIntakeRibbons[i].mesh.visible = false;
      for (let i = 0; i < this.bulletSlipRibbons.length; i++) this.bulletSlipRibbons[i].mesh.visible = false;
      this.bulletGroup.visible = false;
    } else if (type === "hand2") {
      this.tornadoState = "charging";
      this.tornadoAge = 0;
      this.tornadoId = _nextAirCombatId++;
      this.tornadoCharge = c;
      this.tornadoOriginY = charY;
      this.tornadoPos.set(charX + fwdX * 0.95, charY, charZ + fwdZ * 0.95);
      this.tornadoVel.set(fwdX * (6.2 + c * 2), 0, fwdZ * (6.2 + c * 2));
      this.tornadoGroup.position.copy(this.tornadoPos);
      this.tornadoGroup.scale.setScalar(0.1);
      this.tornadoGroup.visible = false;
      this.clearCapturedSwirl();
      this.spawnRing(charX, charZ, 0.15, 2.9 * (1 + c * 0.4), 0.65, charY + 0.02);
      this.spawnRing(this.tornadoPos.x, this.tornadoPos.z, 1.34, 4.6 * (1 + c * 0.6), 0.74, charY + 0.02);
    } else if (type === "leg1") {
      this.flowShieldActive = true;
      this.flowShieldAge = 0;
      this.flowShieldDuration = 3.8 + c * 1.2;
      this.flowShieldId = _nextAirCombatId++;
      this.flowShieldCharge = c;
      this.flowShieldHp = 38 + c * 42;
      this.flowShieldPos.set(charX, charY, charZ);
      this.flowMistTimer = 0;
      for (let i = 0; i < this.flowRibbons.length; i++) this.flowRibbons[i].mesh.visible = false;
      this.spawnRing(charX, charZ, 0.5, 3.2 * (1 + c * 0.32), 0.64, charY + 0.02);
    } else if (type === "leg2") {
      this.pushActive = true;
      this.pushAge = 0;
      this.pushId = _nextAirCombatId++;
      this.pushCharge = c;
      this.pushOrigin.set(charX, charY, charZ);
      this.pushGroup.position.set(charX, charY + 0.04, charZ);
      this.pushGroup.scale.setScalar(0.2);
      this.pushGroup.visible = false;
      for (let i = 0; i < this.pushTendrils.length; i++) this.pushTendrils[i].mesh.visible = false;
      this.spawnRing(charX, charZ, 0.2, 2.2, 0.42, charY + 0.03);
      this.spawnRing(charX, charZ, 0.62, 6.6 * (1 + c * 0.45), 0.72, charY + 0.03);
      const gustPuffs = 18;
      for (let i = 0; i < gustPuffs; i++) {
        const a = i / gustPuffs * Math.PI * 2 + getActiveGameplayRng().next() * 0.22;
        const spd = 7.2 + c * 3.8 + i % 3 * 1.1;
        const isGround = charY < 1.2 && i % 2 === 0;
        this.spawnWindPuff(
          charX + Math.sin(a) * 0.55,
          Math.max(0.18, charY + (isGround ? 0.22 : 0.75 + i % 3 * 0.3)),
          charZ + Math.cos(a) * 0.55,
          Math.sin(a) * spd,
          isGround ? 0.45 + getActiveGameplayRng().next() * 0.6 : 1.1 + getActiveGameplayRng().next() * 1,
          Math.cos(a) * spd,
          1.4 + c * 0.6,
          isGround ? 11905432 : 15003639,
          0.74,
          void 0,
          isGround ? 0.42 : 0.36
        );
      }
    }
  }
  updateAirScooter(active, isFlight, charX, charY, charZ, heading, speedMs, dt) {
    const scootActive = active && !isFlight;
    const flyActive = active && isFlight;
    if (scootActive && !this.wasScooting) {
      this.spawnRing(charX, charZ, 0, 2.1, 0.45);
    }
    if (flyActive && !this.wasFlying) {
      this.spawnRing(charX, charZ, 0, 2.5, 0.48);
    }
    this.wasScooting = scootActive;
    this.wasFlying = flyActive;
    this.scooterBlend = THREE.MathUtils.damp(this.scooterBlend, scootActive ? 1 : 0, scootActive ? 10 : 12, dt);
    this.flightBlend = THREE.MathUtils.damp(this.flightBlend, flyActive ? 1 : 0, flyActive ? 9 : 11, dt);
    const speedRatio = Math.min(1, speedMs / 8.5);
    this.scooterPhase += dt * (8.5 + speedMs * 2.5);
    if (this.flightBlend >= 0.02) {
      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const rightX = Math.cos(heading);
      const rightZ = -Math.sin(heading);
      const streamLen = (1.15 + speedRatio * 1.45) * this.flightBlend;
      for (let r = 0; r < this.flightRibbons.length; r++) {
        const rib = this.flightRibbons[r];
        const sideSign = r % 2 === 0 ? 1 : -1;
        const heightOff = r < 2 ? 1.24 : 0.74;
        const latOff = (r < 2 ? 0.36 : 0.28) * sideSign;
        const segs = rib.spinePoints.length - 1;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const back = u * streamLen;
          const sway = Math.sin(u * 6.2 - this.globalTime * (12 + speedRatio * 8) + r * 1.7) * (0.08 + u * 0.22);
          const lift = Math.cos(u * 5 - this.globalTime * 10 + r * 2.1) * (0.05 + u * 0.14);
          rib.spinePoints[i].set(
            charX + rightX * (latOff + sway) - fwdX * back,
            Math.max(0.12, charY + heightOff + lift - u * 0.18),
            charZ + rightZ * (latOff + sway) - fwdZ * back
          );
        }
        rib.mesh.visible = true;
        rib.uniforms.uTime.value = this.globalTime * (1.2 + speedRatio);
        rib.uniforms.uOpacity.value = 0.62 * this.flightBlend * (0.55 + speedRatio * 0.45);
        rib.updateMesh(0.065, 0.018, 0.28, 3.2, this.globalTime * 6 + r);
      }
      if (flyActive && speedMs > 1.2) {
        this.flightWakeTimer += dt * (1 + speedRatio * 1.4);
        if (this.flightWakeTimer >= 0.11) {
          this.flightWakeTimer = 0;
          this.spawnWindPuff(
            charX - fwdX * 0.55 + (getActiveGameplayRng().next() - 0.5) * 0.35,
            charY + 0.95 + (getActiveGameplayRng().next() - 0.5) * 0.3,
            charZ - fwdZ * 0.55 + (getActiveGameplayRng().next() - 0.5) * 0.35,
            -fwdX * 1.6,
            0.25,
            -fwdZ * 1.6,
            0.82,
            15463675,
            0.46,
            void 0,
            0.28
          );
        }
      }
    } else {
      for (let r = 0; r < this.flightRibbons.length; r++) {
        this.flightRibbons[r].mesh.visible = false;
      }
    }
    if (this.scooterBlend < 0.02) {
      this.scooterGroup.visible = false;
      return 0;
    }
    const bob = Math.sin(this.scooterPhase * 0.45) * 0.028 * this.scooterBlend;
    const scooterLift = this.scooterBlend * 0.44 + bob;
    const ease = 1 - Math.pow(1 - this.scooterBlend, 2);
    this.scooterGroup.visible = true;
    this.scooterGroup.position.set(charX, 0.34 * ease + bob * 0.6, charZ);
    this.scooterGroup.scale.setScalar(0.35 + 0.65 * ease);
    this.scooterSphereUniforms.uTime.value = this.globalTime * (1.4 + speedRatio);
    this.scooterSphereUniforms.uOpacity.value = 0.68 * this.scooterBlend;
    for (let r = 0; r < this.scooterRibbons.length; r++) {
      const rib = this.scooterRibbons[r];
      const tiltX = (r - 2) * 0.42;
      const tiltZ = (r % 2 === 0 ? 1 : -1) * 0.48;
      const spinStart = this.scooterPhase * (1.15 + r * 0.18) + r * 1.35;
      const orbR = 0.36 + r % 2 * 0.04;
      const segs = rib.spinePoints.length - 1;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const a = spinStart + u * Math.PI * 1.55;
        const lx = Math.sin(a) * orbR;
        const lz = Math.cos(a) * orbR;
        const ly = lx * tiltX + lz * tiltZ + Math.sin(u * Math.PI * 3 + this.globalTime * 12) * 0.035;
        rib.spinePoints[i].set(lx, ly, lz);
      }
      rib.mesh.visible = true;
      rib.uniforms.uTime.value = this.globalTime * (1.5 + speedRatio);
      rib.uniforms.uOpacity.value = 0.85 * this.scooterBlend;
      rib.updateMesh(0.068, 0.025, 0.32, 3.8, this.globalTime * 8 + r);
    }
    if (scootActive) {
      this.scooterRingTimer += dt * (1 + speedRatio * 1.2);
      if (this.scooterRingTimer >= 0.3) {
        this.scooterRingTimer = 0;
        this.spawnRing(charX, charZ, 0, 1.3 + speedRatio * 0.45, 0.38);
      }
      this.scooterDustTimer += dt * (1.2 + speedRatio * 1.8);
      if (this.scooterDustTimer >= 0.085) {
        this.scooterDustTimer = 0;
        const a = getActiveGameplayRng().next() * Math.PI * 2;
        const tangX = -Math.sin(a);
        const tangZ = Math.cos(a);
        this.spawnWindPuff(
          charX + Math.cos(a) * 0.34,
          0.12,
          charZ + Math.sin(a) * 0.34,
          tangX * 2.2 + Math.cos(a) * 1.1,
          0.65,
          tangZ * 2.2 + Math.sin(a) * 1.1,
          0.62 + speedRatio * 0.28,
          13156016,
          0.46,
          void 0,
          0.32
        );
      }
    }
    return scootActive ? scooterLift : 0;
  }
  update(dt, rig, charX, charZ, heading, aimTarget) {
    this.globalTime += dt;
    if (this.shotMuzzleActive) {
      this.shotMuzzleAge += dt;
      const mp = Math.min(1, this.shotMuzzleAge / 0.24);
      const ease = 1 - Math.pow(1 - mp, 2.2);
      const mScale = (0.48 + ease * 1.05) * (1 + this.shotCharge * 0.35);
      this.shotMuzzleMesh.visible = true;
      this.shotMuzzleMesh.position.copy(this.shotMuzzlePos).addScaledVector(this.shotMuzzleDir, ease * 0.42);
      this.shotMuzzleMesh.scale.setScalar(mScale);
      this.shotMuzzleUniforms.uTime.value = this.globalTime * 2.2;
      this.shotMuzzleUniforms.uOpacity.value = 0.86 * (1 - mp);
      if (mp >= 1) {
        this.shotMuzzleActive = false;
        this.shotMuzzleMesh.visible = false;
      }
    }
    if (this.shotState === "charging") {
      this.shotAge += dt;
      this.shotHeading = heading;
      if (this.shotAge >= 0.15 && this.shotAge < 0.92) {
        rig.leftHandAnchor.getWorldPosition(_tmpVec);
        rig.rightHandAnchor.getWorldPosition(_tmpVec2);
        _tmpVec.lerp(_tmpVec2, 0.5);
        this.shotChargeCenter.copy(_tmpVec);
        const chargeP = Math.min(1, (this.shotAge - 0.15) / 0.74);
        this.shotOrbMesh.visible = true;
        this.shotOrbMesh.position.copy(this.shotChargeCenter);
        this.shotOrbMesh.scale.setScalar(THREE.MathUtils.lerp(0.24, 0.56, chargeP));
        this.shotOrbUniforms.uTime.value = this.globalTime * (1.2 + chargeP * 2.2);
        this.shotOrbUniforms.uOpacity.value = 0.45 + chargeP * 0.45;
        const outerR = THREE.MathUtils.lerp(0.84, 0.22, Math.pow(chargeP, 0.75));
        for (let r = 0; r < this.shotIntakeRibbons.length; r++) {
          const rib = this.shotIntakeRibbons[r];
          const segs = rib.spinePoints.length - 1;
          const baseAng = r / 3 * Math.PI * 2 + this.globalTime * (7.5 + chargeP * 8);
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const spiralRad = THREE.MathUtils.lerp(outerR, 0.08, u);
            const ang = baseAng + u * Math.PI * 2;
            const yOff = (1 - u) * Math.sin(ang + r) * 0.24;
            rib.spinePoints[i].set(
              this.shotChargeCenter.x + Math.cos(ang) * spiralRad,
              Math.max(0.12, this.shotChargeCenter.y + yOff),
              this.shotChargeCenter.z + Math.sin(ang) * spiralRad
            );
          }
          rib.mesh.visible = true;
          rib.uniforms.uTime.value = this.globalTime * (1.4 + chargeP);
          rib.uniforms.uOpacity.value = (0.42 + chargeP * 0.42) * (1 - Math.max(0, chargeP - 0.88) * 3);
          rib.updateMesh(0.038, 0.012, 0.35, 3.2, this.globalTime * 8 + r);
        }
        this.shotChargeMistTimer += dt;
        if (this.shotChargeMistTimer >= 0.11) {
          this.shotChargeMistTimer = 0;
          const a = getActiveGameplayRng().next() * Math.PI * 2;
          const r = 0.65 + getActiveGameplayRng().next() * 0.35;
          this.spawnWindPuff(
            this.shotChargeCenter.x + Math.cos(a) * r,
            this.shotChargeCenter.y + (getActiveGameplayRng().next() - 0.5) * 0.28,
            this.shotChargeCenter.z + Math.sin(a) * r,
            -Math.cos(a) * 2.2,
            0.08,
            -Math.sin(a) * 2.2,
            0.38,
            15463932,
            0.32,
            void 0,
            0.26
          );
        }
      } else if (this.shotAge >= 0.92) {
        this.shotState = "flying";
        this.shotAge = 0;
        this.shotReleasePending = this.shotCharge;
        this.shotOrbMesh.visible = false;
        for (let r = 0; r < this.shotIntakeRibbons.length; r++) {
          this.shotIntakeRibbons[r].mesh.visible = false;
        }
        rig.rightHandAnchor.getWorldPosition(_tmpVec);
        const bSpd = 29 * (1 + this.shotCharge * 0.28);
        if (aimTarget) {
          const adx = aimTarget.x - _tmpVec.x;
          const ady = aimTarget.y - _tmpVec.y;
          const adz = aimTarget.z - _tmpVec.z;
          const dist = Math.hypot(adx, ady, adz);
          if (dist > 0.2) {
            this.shotHeading = Math.atan2(adx, adz);
            this.bulletPos.set(_tmpVec.x + adx / dist * 0.25, _tmpVec.y + ady / dist * 0.25, _tmpVec.z + adz / dist * 0.25);
            this.bulletVel.set(adx / dist * bSpd, ady / dist * bSpd, adz / dist * bSpd);
          } else {
            const fwdX = Math.sin(this.shotHeading);
            const fwdZ = Math.cos(this.shotHeading);
            this.bulletPos.set(_tmpVec.x + fwdX * 0.25, _tmpVec.y, _tmpVec.z + fwdZ * 0.25);
            this.bulletVel.set(fwdX * bSpd, 0.15, fwdZ * bSpd);
          }
        } else {
          const fwdX = Math.sin(this.shotHeading);
          const fwdZ = Math.cos(this.shotHeading);
          this.bulletPos.set(_tmpVec.x + fwdX * 0.25, _tmpVec.y, _tmpVec.z + fwdZ * 0.25);
          this.bulletVel.set(fwdX * bSpd, 0.15, fwdZ * bSpd);
        }
        this.bulletGroup.position.copy(this.bulletPos);
        _tmpBulletDir.copy(this.bulletVel).normalize();
        const pitch = Math.asin(THREE.MathUtils.clamp(-_tmpBulletDir.y, -0.95, 0.95));
        const yaw = Math.atan2(_tmpBulletDir.x, _tmpBulletDir.z);
        this.bulletGroup.rotation.set(pitch, yaw, 0, "YXZ");
        this.bulletGroup.scale.setScalar(0.82 + this.shotCharge * 0.42);
        this.bulletGroup.visible = true;
        this.shotMuzzleActive = true;
        this.shotMuzzleAge = 0;
        this.shotMuzzlePos.copy(this.bulletPos);
        this.shotMuzzleDir.copy(_tmpBulletDir);
        this.shotMuzzleMesh.position.copy(this.bulletPos);
        this.shotMuzzleMesh.rotation.set(pitch, yaw, 0, "YXZ");
        this.shotMuzzleMesh.scale.setScalar(0.48);
        this.shotMuzzleMesh.visible = true;
        for (let m = 0; m < 4; m++) {
          const ma = m / 4 * Math.PI * 2;
          this.spawnWindPuff(
            this.bulletPos.x,
            this.bulletPos.y,
            this.bulletPos.z,
            Math.cos(ma) * 1.9 + _tmpBulletDir.x * 3,
            Math.sin(ma) * 0.95,
            Math.sin(ma) * 1.9 + _tmpBulletDir.z * 3,
            0.46,
            15595260,
            0.28,
            void 0,
            0.34
          );
        }
        this.spawnRing(
          charX + Math.sin(this.shotHeading) * 0.45,
          charZ + Math.cos(this.shotHeading) * 0.45,
          0,
          1.45 * (1 + this.shotCharge * 0.35),
          0.32,
          Math.max(0.02, rig.pelvisPivot.position.y - 0.9)
        );
      }
    } else if (this.shotState === "flying") {
      this.shotAge += dt;
      const dur = 1.1;
      const p = Math.min(1, this.shotAge / dur);
      this.bulletPos.addScaledVector(this.bulletVel, dt);
      this.bulletGroup.position.copy(this.bulletPos);
      _tmpBulletDir.copy(this.bulletVel);
      if (_tmpBulletDir.lengthSq() > 1e-4) {
        _tmpBulletDir.normalize();
      } else {
        _tmpBulletDir.set(Math.sin(this.shotHeading), 0, Math.cos(this.shotHeading));
      }
      const pitch = Math.asin(THREE.MathUtils.clamp(-_tmpBulletDir.y, -0.95, 0.95));
      this.bulletGroup.rotation.set(pitch, Math.atan2(_tmpBulletDir.x, _tmpBulletDir.z), 0, "YXZ");
      const fade = p > 0.75 ? Math.max(0.05, (1 - p) / 0.25) : 1;
      const ringPulse = 1 + Math.sin(this.shotAge * 36) * 0.08;
      this.bulletCoreUniforms.uTime.value = this.globalTime * 3.2;
      this.bulletCoreUniforms.uOpacity.value = 0.9 * fade;
      this.bulletBowUniforms.uTime.value = this.globalTime * 1.4;
      this.bulletBowUniforms.uOpacity.value = 0.86 * fade;
      this.bulletRing1Mesh.scale.setScalar(ringPulse);
      this.bulletRing1Uniforms.uTime.value = this.globalTime * 2;
      this.bulletRing1Uniforms.uOpacity.value = 0.85 * fade;
      this.bulletRing2Mesh.scale.setScalar(1 + Math.cos(this.shotAge * 32) * 0.09);
      this.bulletRing2Uniforms.uTime.value = this.globalTime * 2.3;
      this.bulletRing2Uniforms.uOpacity.value = 0.62 * fade;
      _tmpBulletSide.set(_tmpBulletDir.z, 0, -_tmpBulletDir.x);
      if (_tmpBulletSide.lengthSq() < 1e-4) _tmpBulletSide.set(1, 0, 0);
      else _tmpBulletSide.normalize();
      _tmpBulletUp.crossVectors(_tmpBulletSide, _tmpBulletDir).normalize();
      const slipLen = 0.72 + this.shotCharge * 0.38;
      const slipRadBase = 0.11 + this.shotCharge * 0.045;
      for (let r = 0; r < this.bulletSlipRibbons.length; r++) {
        const rib = this.bulletSlipRibbons[r];
        const segs = rib.spinePoints.length - 1;
        const a0 = r / 3 * Math.PI * 2 + 0.4;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const back = u * slipLen;
          const shimmer = Math.sin(u * 5 - this.globalTime * 26 + r * 2.1) * 0.014 * u;
          const rad = THREE.MathUtils.lerp(slipRadBase, 0.015, u);
          const ox = _tmpBulletSide.x * (Math.cos(a0) * rad + shimmer) + _tmpBulletUp.x * Math.sin(a0) * rad;
          const oy = _tmpBulletSide.y * (Math.cos(a0) * rad + shimmer) + _tmpBulletUp.y * Math.sin(a0) * rad;
          const oz = _tmpBulletSide.z * (Math.cos(a0) * rad + shimmer) + _tmpBulletUp.z * Math.sin(a0) * rad;
          rib.spinePoints[i].set(
            this.bulletPos.x - _tmpBulletDir.x * back + ox,
            Math.max(0.08, this.bulletPos.y - _tmpBulletDir.y * back + oy),
            this.bulletPos.z - _tmpBulletDir.z * back + oz
          );
        }
        rib.mesh.visible = true;
        rib.uniforms.uTime.value = this.globalTime * 1.8;
        rib.uniforms.uOpacity.value = 0.56 * fade;
        rib.updateMesh(0.03, 7e-3, 0.35, 1, this.globalTime * 10 + r);
      }
      this.bulletWakeTimer += dt;
      if (this.bulletWakeTimer >= 0.048 && p < 0.88) {
        this.bulletWakeTimer = 0;
        const spread = 0.08;
        this.spawnWindPuff(
          this.bulletPos.x - _tmpBulletDir.x * 0.28 + (getActiveGameplayRng().next() - 0.5) * spread,
          this.bulletPos.y + (getActiveGameplayRng().next() - 0.5) * spread,
          this.bulletPos.z - _tmpBulletDir.z * 0.28 + (getActiveGameplayRng().next() - 0.5) * spread,
          -_tmpBulletDir.x * 1.4,
          0.12 + getActiveGameplayRng().next() * 0.16,
          -_tmpBulletDir.z * 1.4,
          0.32 + this.shotCharge * 0.14,
          15595003,
          0.26,
          void 0,
          0.22 * fade
        );
        if (this.bulletPos.y < 1.35) {
          this.spawnWindPuff(
            this.bulletPos.x + (getActiveGameplayRng().next() - 0.5) * 0.25,
            0.1,
            this.bulletPos.z + (getActiveGameplayRng().next() - 0.5) * 0.25,
            (getActiveGameplayRng().next() - 0.5) * 1.6,
            0.45 + getActiveGameplayRng().next() * 0.35,
            (getActiveGameplayRng().next() - 0.5) * 1.6,
            0.44,
            12365982,
            0.34,
            void 0,
            0.22 * fade
          );
        }
      }
      if (p >= 1) {
        this.shotState = "idle";
        this.bulletGroup.visible = false;
        for (let r = 0; r < this.bulletSlipRibbons.length; r++) {
          this.bulletSlipRibbons[r].mesh.visible = false;
        }
      }
    }
    if (this.tornadoState === "charging" || this.tornadoState === "flying") {
      this.tornadoAge += dt;
      const isCharging = this.tornadoState === "charging";
      if (isCharging && this.tornadoAge < 0.15) {
        this.tornadoGroup.visible = false;
      } else {
        if (isCharging && this.tornadoAge >= 1.34) {
          this.tornadoState = "flying";
          this.tornadoAge = 0;
          this.tornadoReleasePending = this.tornadoCharge;
          this.seedInitialTornadoDebris();
          const torSpeed = 6 + this.tornadoCharge * 2.1;
          if (aimTarget) {
            const adx = aimTarget.x - this.tornadoPos.x;
            const ady = Math.max(0, aimTarget.y - 1) - this.tornadoPos.y;
            const adz = aimTarget.z - this.tornadoPos.z;
            const d = Math.hypot(adx, ady, adz);
            if (d > 0.2) {
              this.tornadoVel.set(
                adx / d * torSpeed,
                THREE.MathUtils.clamp(ady / d * torSpeed * 0.85, -5.5, 5.5),
                adz / d * torSpeed
              );
            } else {
              this.tornadoVel.set(Math.sin(heading) * torSpeed, 0, Math.cos(heading) * torSpeed);
            }
          } else {
            const fwdX = Math.sin(heading);
            const fwdZ = Math.cos(heading);
            this.tornadoVel.set(fwdX * torSpeed, 0, fwdZ * torSpeed);
          }
        }
        let fade = 1;
        let widthGrow = 1;
        let heightGrow = 1;
        const cScale = 1.25 + this.tornadoCharge * 1.1;
        if (this.tornadoState === "charging") {
          const p = (this.tornadoAge - 0.15) / 1.19;
          const fwdX = Math.sin(heading);
          const fwdZ = Math.cos(heading);
          this.tornadoPos.set(charX + fwdX * 0.95, this.tornadoOriginY, charZ + fwdZ * 0.95);
          widthGrow = (0.34 + 0.56 * p) * cScale;
          heightGrow = (0.25 + 0.65 * p) * cScale;
          fade = 0.45 + 0.45 * p;
        } else {
          const dur = 3.8 + this.tornadoCharge * 3.2;
          const p = Math.min(1, this.tornadoAge / dur);
          this.tornadoPos.addScaledVector(this.tornadoVel, dt);
          if (this.tornadoPos.y < 0) {
            this.tornadoPos.y = 0;
            this.tornadoVel.y = 0;
          }
          widthGrow = (0.92 + Math.sin(p * Math.PI * 0.85) * 0.58) * cScale;
          heightGrow = (0.95 + p * 0.42) * cScale;
          fade = p > 0.78 ? Math.max(0.02, (1 - p) / 0.22) : 1;
          if (p >= 1) {
            this.tornadoState = "idle";
            this.tornadoGroup.visible = false;
            this.clearCapturedSwirl();
          }
        }
        if (this.tornadoState !== "idle") {
          this.tornadoGroup.visible = true;
          this.tornadoGroup.position.copy(this.tornadoPos);
          this.tornadoGroup.scale.set(widthGrow, heightGrow, widthGrow);
          this.tornadoDustTimer += dt;
          if (this.tornadoDustTimer >= 0.055) {
            this.tornadoDustTimer = 0;
            const a = getActiveGameplayRng().next() * Math.PI * 2;
            const rad = 1.25 + getActiveGameplayRng().next() * 1.45;
            const tangX = -Math.sin(a);
            const tangZ = Math.cos(a);
            this.spawnWindPuff(
              this.tornadoPos.x + Math.cos(a) * rad,
              this.tornadoPos.y + 0.22,
              this.tornadoPos.z + Math.sin(a) * rad,
              tangX * 3.8 - Math.cos(a) * 2.1,
              1.6 + getActiveGameplayRng().next() * 1.5,
              tangZ * 3.8 - Math.sin(a) * 2.1,
              1.18 * widthGrow,
              this.tornadoPos.y < 1.2 ? 10720642 : 13951724,
              0.82,
              this.tornadoPos,
              0.46
            );
          }
          const tTime = this.globalTime * (1 + this.tornadoCharge * 0.45);
          for (let i = 0; i < this.tornadoLayerUniforms.length; i++) {
            this.tornadoLayerUniforms[i].uTime.value = tTime;
            this.tornadoLayerUniforms[i].uOpacity.value = 0.94 * fade;
          }
          this.tornadoSkirtUniforms.uTime.value = tTime;
          this.tornadoSkirtUniforms.uOpacity.value = 0.76 * fade;
          this.tornadoSkirtMesh.rotation.y += dt * (11 + this.tornadoCharge * 6);
          for (let s = 0; s < this.tornadoStreamers.length; s++) {
            const st = this.tornadoStreamers[s];
            const segs = st.spinePoints.length - 1;
            const seedAng = s / 6 * Math.PI * 2 + this.globalTime * (6.2 + s * 0.45 + this.tornadoCharge * 3);
            const hMin = 0.04 + s % 2 * 0.08;
            const hMax = 0.88 + s % 3 * 0.04;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              const hFrac = THREE.MathUtils.lerp(hMin, hMax, u);
              const h = hFrac * 4.55;
              const funnelR = (0.18 + Math.pow(hFrac, 1.8) * 1.28 + (hFrac > 0.74 ? (hFrac - 0.74) * 1.1 : 0)) * (0.95 + s % 3 * 0.12);
              const swayPhase = hFrac * 4.4 - tTime * 5.8 + 1.2;
              const bendAmp = 0.04 + 0.14 * Math.sin(hFrac * Math.PI);
              const ang = seedAng + u * Math.PI * (3.2 + s % 2 * 0.8);
              st.spinePoints[i].set(
                Math.cos(ang) * funnelR + Math.cos(swayPhase) * bendAmp,
                h,
                Math.sin(ang) * funnelR + Math.sin(swayPhase * 0.87 + 1.1) * bendAmp
              );
            }
            st.mesh.visible = true;
            st.uniforms.uTime.value = tTime;
            st.uniforms.uOpacity.value = 0.76 * fade;
            st.updateMesh(0.085, 0.15, 0.28, 3.6, this.globalTime * 7 + s);
          }
          for (let i = 0; i < this.tornadoCaptured.length; i++) {
            const d = this.tornadoCaptured[i];
            if (!d.active) continue;
            d.heightFrac = 0.1 + (d.heightFrac + dt * 0.34) % 0.84;
            const rankineFactor = 1.45 - 0.65 * d.heightFrac;
            d.angle += dt * d.spinSpeed * rankineFactor;
            const h = d.heightFrac * 4.2;
            const rad = THREE.MathUtils.lerp(0.55, 1.75, Math.pow(d.heightFrac, 1.4)) * d.orbitScale;
            d.mesh.position.set(Math.cos(d.angle) * rad, h, Math.sin(d.angle) * rad);
            d.mesh.rotation.x += dt * d.tumbleSpeed;
            d.mesh.rotation.y += dt * d.spinSpeed * 0.7;
            d.mesh.scale.setScalar(d.baseScale * fade);
            d.mat.opacity = 0.94 * fade;
          }
        }
      }
    }
    if (this.flowShieldActive) {
      this.flowShieldAge += dt;
      if (this.flowShieldAge < 0.5) {
        for (let i = 0; i < this.flowRibbons.length; i++) this.flowRibbons[i].mesh.visible = false;
      } else {
        const t = this.flowShieldAge - 0.5;
        const dur = this.flowShieldDuration - 0.5;
        const p = Math.min(1, t / dur);
        const fadeIn = Math.min(1, t / 0.22);
        const fadeOut = p > 0.75 ? Math.max(0, (1 - p) / 0.25) : 1;
        const alpha = fadeIn * fadeOut;
        const charFeetY = Math.max(0, rig.pelvisPivot.position.y - 0.92);
        const radBase = (0.55 + 0.45 * fadeIn) * 1.42 * (1 + this.flowShieldCharge * 0.28);
        this.flowShieldPos.set(charX, charFeetY, charZ);
        for (let r = 0; r < this.flowRibbons.length; r++) {
          const rib = this.flowRibbons[r];
          const dir = r % 2 === 0 ? 1 : -1;
          const spinStart = dir * this.globalTime * (4.6 + r * 0.55) + r * 1.25;
          const baseH = 0.42 + r * 0.26;
          const tiltA = (r - 2) * 0.22;
          const segs = rib.spinePoints.length - 1;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const a = spinStart + u * Math.PI * 1.65;
            const radius = radBase * (0.94 + Math.sin(u * Math.PI * 2 + this.globalTime * 5 + r) * 0.08);
            const lx = Math.sin(a) * radius;
            const lz = Math.cos(a) * radius;
            const ly = baseH + Math.sin(a + r) * 0.28 * tiltA + Math.sin(u * Math.PI * 3 - this.globalTime * 7) * 0.1;
            rib.spinePoints[i].set(charX + lx, Math.max(0.12, charFeetY + ly), charZ + lz);
          }
          rib.mesh.visible = true;
          rib.uniforms.uTime.value = this.globalTime * 1.25;
          rib.uniforms.uOpacity.value = 0.82 * alpha;
          rib.updateMesh(0.12, 0.055, 0.32, 2.8, this.globalTime * 6 + r);
        }
        this.flowMistTimer += dt;
        if (this.flowMistTimer >= 0.14 && p < 0.88) {
          this.flowMistTimer = 0;
          const a = getActiveGameplayRng().next() * Math.PI * 2;
          this.spawnWindPuff(
            charX + Math.cos(a) * radBase * 0.9,
            charFeetY + 0.18,
            charZ + Math.sin(a) * radBase * 0.9,
            -Math.sin(a) * 2.2,
            0.9,
            Math.cos(a) * 2.2,
            0.78,
            charFeetY < 1 ? 13617084 : 15398139,
            0.52,
            void 0,
            0.28 * alpha
          );
        }
        if (p >= 1) {
          this.flowShieldActive = false;
          for (let i = 0; i < this.flowRibbons.length; i++) this.flowRibbons[i].mesh.visible = false;
        }
      }
    }
    if (this.pushActive) {
      this.pushAge += dt;
      if (this.pushAge < this.pushDelay) {
        this.pushGroup.visible = false;
        for (let i = 0; i < this.pushTendrils.length; i++) this.pushTendrils[i].mesh.visible = false;
      } else {
        const t = this.pushAge - this.pushDelay;
        const p = Math.min(1, t / this.pushDuration);
        const ease = 1 - Math.pow(1 - p, 2.5);
        const fade = Math.pow(1 - p, 1.3);
        const pScale = 1 + this.pushCharge * 0.42;
        this.pushGroup.visible = true;
        this.pushGroup.position.set(this.pushOrigin.x, this.pushOrigin.y + 0.04, this.pushOrigin.z);
        this.pushGroup.scale.setScalar(pScale);
        const domeScale = 0.8 + ease * 6.8;
        this.pushDomeMesh.scale.set(domeScale, domeScale * 0.68, domeScale);
        this.pushDomeUniforms.uTime.value = this.globalTime * 2.6;
        this.pushDomeUniforms.uOpacity.value = 0.54 * fade;
        const wallRadius = 0.75 + ease * 6.4;
        this.pushWallMesh.scale.set(wallRadius, 1.2 - p * 0.3, wallRadius);
        this.pushWallUniforms.uTime.value = this.globalTime * 2.3;
        this.pushWallUniforms.uOpacity.value = 0.68 * fade;
        const maxR = (1.1 + ease * 6.8) * pScale;
        const minR = maxR * 0.38;
        for (let k = 0; k < this.pushTendrils.length; k++) {
          const ten = this.pushTendrils[k];
          const baseAngle = k / this.pushTendrils.length * Math.PI * 2;
          const segs = ten.spinePoints.length - 1;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const r = THREE.MathUtils.lerp(minR, maxR, u);
            const curlAngle = baseAngle + Math.sin(u * Math.PI * 1.4 - this.globalTime * 9 + k) * 0.24 * u;
            const yArc = 0.42 + Math.sin(u * Math.PI) * 0.75 + u * u * (0.65 + k % 2 * 0.45);
            ten.spinePoints[i].set(
              this.pushOrigin.x + Math.sin(curlAngle) * r,
              Math.max(0.1, this.pushOrigin.y + yArc),
              this.pushOrigin.z + Math.cos(curlAngle) * r
            );
          }
          ten.mesh.visible = true;
          ten.uniforms.uTime.value = this.globalTime * 1.4;
          ten.uniforms.uOpacity.value = 0.84 * fade;
          ten.updateMesh(0.14 * pScale, 0.26 * pScale, 0.32, 3.2, this.globalTime * 9 + k);
        }
        if (p >= 1) {
          this.pushActive = false;
          this.pushGroup.visible = false;
          for (let i = 0; i < this.pushTendrils.length; i++) this.pushTendrils[i].mesh.visible = false;
        }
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
      ring.mat.opacity = 0.3 * (1 - p);
      if (p >= 1) {
        ring.active = false;
        ring.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.windPuffs.length; i++) {
      const wp = this.windPuffs[i];
      if (!wp.active) continue;
      wp.age += dt;
      const p = Math.min(1, wp.age / wp.duration);
      if (wp.swirlTarget && this.tornadoState !== "idle") {
        const dx = wp.swirlTarget.x - wp.sprite.position.x;
        const dz = wp.swirlTarget.z - wp.sprite.position.z;
        const dist = Math.hypot(dx, dz) + 1e-4;
        wp.vel.x += (dx / dist * 5.2 - dz / dist * 6.4) * dt;
        wp.vel.z += (dz / dist * 5.2 + dx / dist * 6.4) * dt;
        wp.vel.y += 2.2 * dt;
      } else {
        wp.vel.multiplyScalar(Math.max(0.2, 1 - 2.2 * dt));
        wp.vel.y += 0.55 * dt;
      }
      wp.sprite.position.addScaledVector(wp.vel, dt);
      wp.mat.rotation += wp.spinRate * dt;
      wp.sprite.scale.setScalar(wp.baseScale * (0.55 + p * 1.45));
      wp.mat.opacity = 0.42 * (1 - Math.pow(p, 1.35));
      if (p >= 1) {
        wp.active = false;
        wp.sprite.visible = false;
      }
    }
  }
  collectOffenses(out) {
    if (this.shotState === "flying") {
      out.push({
        id: this.shotId,
        element: "air",
        attackType: "hand1",
        pos: this.bulletPos.clone(),
        vel: this.bulletVel.clone(),
        radius: 0.64 * (1 + this.shotCharge * 0.6),
        damage: 14 * (1 + this.shotCharge * 1.15),
        knockback: 10.5 * (1 + this.shotCharge * 0.9),
        launchVy: 2.6 + this.shotCharge * 3.8,
        strength: 22 * (1 + this.shotCharge * 1.2),
        causesKnockdown: this.shotCharge > 0.32
      });
    }
    if (this.tornadoState === "flying") {
      const cScale = 1.25 + this.tornadoCharge * 1.1;
      const torPos = this.tornadoPos.clone();
      torPos.y = this.tornadoPos.y + 2.05 * cScale;
      out.push({
        id: this.tornadoId,
        element: "air",
        attackType: "hand2",
        pos: torPos,
        vel: this.tornadoVel.clone(),
        radius: 1.65 * (1 + this.tornadoCharge * 0.65),
        damage: 18 * (1 + this.tornadoCharge * 1.15),
        knockback: 11 * (1 + this.tornadoCharge * 0.9),
        launchVy: 6.4 + this.tornadoCharge * 4,
        strength: 30 * (1 + this.tornadoCharge * 1.35),
        causesKnockdown: true,
        isPersistentVortex: true
      });
    }
    if (this.pushActive && this.pushAge >= this.pushDelay) {
      const t = this.pushAge - this.pushDelay;
      if (t < 0.75) {
        const p = Math.min(1, t / this.pushDuration);
        const ease = 1 - Math.pow(1 - p, 2.5);
        const curRadius = (0.9 + ease * 6.4) * (1 + this.pushCharge * 0.42);
        const pCenter = this.pushOrigin.clone();
        pCenter.y = this.pushOrigin.y + 1.25;
        out.push({
          id: this.pushId,
          element: "air",
          attackType: "leg2",
          pos: pCenter,
          vel: new THREE.Vector3(0, 0, 0),
          radius: curRadius,
          damage: 13 * (1 + this.pushCharge * 1),
          knockback: 12.5 * (1 + this.pushCharge * 0.95),
          launchVy: 4 + this.pushCharge * 3.4,
          strength: 22 * (1 + this.pushCharge * 1.15),
          causesKnockdown: true,
          isAreaPush: true
        });
      }
    }
  }
  collectWalls(out) {
    if (!this.flowShieldActive || this.flowShieldAge < 0.5 || this.flowShieldHp <= 0) return;
    out.push({
      id: this.flowShieldId,
      element: "air",
      kind: "air_redirect",
      pos: this.flowShieldPos.clone(),
      heading: 0,
      radius: 1.52 * (1 + this.flowShieldCharge * 0.28),
      height: 2.5,
      hp: this.flowShieldHp
    });
  }
  consumeOffense(id) {
    if (id === this.shotId && this.shotState === "flying") {
      this.pendingAirImpacts.push({
        intensity: 0.56 + this.shotCharge * 0.42,
        x: this.bulletPos.x,
        y: this.bulletPos.y,
        z: this.bulletPos.z,
        vx: this.bulletVel.x,
        vy: this.bulletVel.y,
        vz: this.bulletVel.z,
        hasPos: true
      });
      this.spawnRing(this.bulletPos.x, this.bulletPos.z, 0, 2.6, 0.38, Math.max(0.03, this.bulletPos.y));
      for (let m = 0; m < 6; m++) {
        const a = m / 6 * Math.PI * 2;
        this.spawnWindPuff(
          this.bulletPos.x,
          this.bulletPos.y,
          this.bulletPos.z,
          Math.cos(a) * 3.4,
          0.9 + getActiveGameplayRng().next(),
          Math.sin(a) * 3.4,
          1.15,
          15595260,
          0.46,
          void 0,
          0.42
        );
      }
      this.shotState = "idle";
      this.bulletGroup.visible = false;
      for (let r = 0; r < this.bulletSlipRibbons.length; r++) {
        this.bulletSlipRibbons[r].mesh.visible = false;
      }
    } else if (id === this.tornadoId && this.tornadoState === "flying") {
      this.pendingAirImpacts.push({
        intensity: 0.75 + this.tornadoCharge * 0.25,
        x: this.tornadoPos.x,
        y: this.tornadoPos.y + 1.2,
        z: this.tornadoPos.z,
        vx: this.tornadoVel.x,
        vy: this.tornadoVel.y,
        vz: this.tornadoVel.z,
        hasPos: true
      });
      this.spawnRing(this.tornadoPos.x, this.tornadoPos.z, 0, 4, 0.48, Math.max(0.03, this.tornadoPos.y + 0.05));
      this.tornadoState = "idle";
      this.tornadoGroup.visible = false;
      this.clearCapturedSwirl();
    }
  }
  redirectOffense(id, newVel) {
    if (id === this.shotId && this.shotState === "flying") {
      this.bulletVel.copy(newVel);
    } else if (id === this.tornadoId && this.tornadoState === "flying") {
      this.tornadoVel.copy(newVel);
    }
  }
  damageWall(id, dmg) {
    if (!this.flowShieldActive || id !== this.flowShieldId) return;
    this.flowShieldHp -= dmg;
    this.spawnRing(
      this.flowShieldPos.x,
      this.flowShieldPos.z,
      0,
      2.2,
      0.35,
      Math.max(0.03, this.flowShieldPos.y + 0.05)
    );
    if (this.flowShieldHp <= 0) {
      this.flowShieldActive = false;
      this.flowShieldBroken = true;
      for (let i = 0; i < this.flowRibbons.length; i++) this.flowRibbons[i].mesh.visible = false;
    }
  }
  notifyAirImpact(intensity, x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0, hasPos = false) {
    this.pendingAirImpacts.push({
      intensity: Math.max(0.35, Math.min(1.15, intensity)),
      x,
      y,
      z,
      vx,
      vy,
      vz,
      hasPos
    });
  }
  consumeAirImpact() {
    if (this.pendingAirImpacts.length === 0) return null;
    return this.pendingAirImpacts.shift() ?? null;
  }
  getShotSpatial(out) {
    if (this.shotState === "flying") {
      out.x = this.bulletPos.x;
      out.y = this.bulletPos.y;
      out.z = this.bulletPos.z;
      out.vx = this.bulletVel.x;
      out.vy = this.bulletVel.y;
      out.vz = this.bulletVel.z;
      return true;
    }
    if (this.shotState === "charging") {
      out.x = this.shotChargeCenter.x;
      out.y = this.shotChargeCenter.y;
      out.z = this.shotChargeCenter.z;
      out.vx = 0;
      out.vy = 0;
      out.vz = 0;
      return true;
    }
    return false;
  }
  getTornadoSpatial(out) {
    if (this.tornadoState === "idle") return false;
    out.x = this.tornadoPos.x;
    out.y = this.tornadoPos.y + 1.25;
    out.z = this.tornadoPos.z;
    if (this.tornadoState === "flying") {
      out.vx = this.tornadoVel.x;
      out.vy = this.tornadoVel.y;
      out.vz = this.tornadoVel.z;
    } else {
      out.vx = 0;
      out.vy = 0;
      out.vz = 0;
    }
    return true;
  }
  consumeShotRelease() {
    const val = this.shotReleasePending;
    this.shotReleasePending = -1;
    return val;
  }
  consumeTornadoRelease() {
    const val = this.tornadoReleasePending;
    this.tornadoReleasePending = -1;
    return val;
  }
  consumeFlowShieldBroken() {
    if (!this.flowShieldBroken) return false;
    this.flowShieldBroken = false;
    return true;
  }
  isShotActive() {
    return this.shotState !== "idle";
  }
  isTornadoActive() {
    return this.tornadoState !== "idle";
  }
  isFlowShieldActive() {
    return this.flowShieldActive;
  }
  isPushActive() {
    return this.pushActive;
  }
  isPreLaunchActive() {
    return this.shotState === "charging" || this.tornadoState === "charging" || this.pushActive && this.pushAge < this.pushDelay;
  }
  interruptPreLaunch() {
    if (this.shotState === "charging") {
      this.shotState = "idle";
      this.shotOrbMesh.visible = false;
      for (let r = 0; r < this.shotIntakeRibbons.length; r++) this.shotIntakeRibbons[r].mesh.visible = false;
    }
    if (this.tornadoState === "charging") {
      this.tornadoState = "idle";
      this.tornadoGroup.visible = false;
      this.clearCapturedSwirl();
    }
    if (this.pushActive && this.pushAge < this.pushDelay) {
      this.pushActive = false;
      this.pushGroup.visible = false;
      for (let i = 0; i < this.pushTendrils.length; i++) this.pushTendrils[i].mesh.visible = false;
    }
  }
  getScooterBlend() {
    return this.scooterBlend;
  }
  getFlightBlend() {
    return this.flightBlend;
  }
  clearAll() {
    this.shotState = "idle";
    this.shotOrbMesh.visible = false;
    this.shotMuzzleActive = false;
    this.shotMuzzleMesh.visible = false;
    for (let r = 0; r < this.shotIntakeRibbons.length; r++) this.shotIntakeRibbons[r].mesh.visible = false;
    this.bulletGroup.visible = false;
    for (let r = 0; r < this.bulletSlipRibbons.length; r++) this.bulletSlipRibbons[r].mesh.visible = false;
    this.tornadoState = "idle";
    this.tornadoGroup.visible = false;
    this.clearCapturedSwirl();
    this.flowShieldActive = false;
    this.flowShieldBroken = false;
    for (let i = 0; i < this.flowRibbons.length; i++) this.flowRibbons[i].mesh.visible = false;
    this.pushActive = false;
    this.pushGroup.visible = false;
    for (let i = 0; i < this.pushTendrils.length; i++) this.pushTendrils[i].mesh.visible = false;
    this.scooterGroup.visible = false;
    this.scooterBlend = 0;
    this.wasScooting = false;
    for (let r = 0; r < this.flightRibbons.length; r++) this.flightRibbons[r].mesh.visible = false;
    this.flightBlend = 0;
    this.wasFlying = false;
    this.shotReleasePending = -1;
    this.tornadoReleasePending = -1;
    this.pendingAirImpacts.length = 0;
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}
export {
  WindMasterySystem
};
