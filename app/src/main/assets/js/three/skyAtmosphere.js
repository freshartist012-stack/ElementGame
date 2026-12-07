var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { bgAirUrl } from "../assets/skyBackdrops.js";
import { bgEarthUrl } from "../assets/skyBackdrops.js";
import { bgFireUrl } from "../assets/skyBackdrops.js";
import { bgTrainingUrl } from "../assets/skyBackdrops.js";
import { bgWaterUrl } from "../assets/skyBackdrops.js";
const BACKDROP_URLS = {
  training: bgTrainingUrl,
  earth: bgEarthUrl,
  fire: bgFireUrl,
  air: bgAirUrl,
  water: bgWaterUrl
};
const THEME_ACCENT = {
  training: {
    horizonTint: 15124380,
    zenithTint: 2444154,
    outerTerrainBase: 6056246,
    groundBounceTint: 5792562,
    keyTint: 16773332,
    rimTint: 10799339,
    cloudTint: 15785670,
    fogBias: 1,
    baseGroundRoughness: 0.94
  },
  earth: {
    horizonTint: 14723446,
    zenithTint: 2908822,
    outerTerrainBase: 11032109,
    groundBounceTint: 10177319,
    keyTint: 16769720,
    rimTint: 11391726,
    cloudTint: 16179138,
    fogBias: 0.94,
    baseGroundRoughness: 0.96
  },
  fire: {
    horizonTint: 14247986,
    zenithTint: 2300454,
    outerTerrainBase: 3483428,
    groundBounceTint: 6435873,
    keyTint: 16759930,
    rimTint: 15764564,
    cloudTint: 15897436,
    fogBias: 1.05,
    baseGroundRoughness: 0.9
  },
  air: {
    horizonTint: 13821685,
    zenithTint: 1462678,
    outerTerrainBase: 7101768,
    groundBounceTint: 8024936,
    keyTint: 16775146,
    rimTint: 12444415,
    cloudTint: 16251903,
    fogBias: 0.84,
    baseGroundRoughness: 0.9
  },
  water: {
    horizonTint: 10212077,
    zenithTint: 1793182,
    outerTerrainBase: 5600907,
    groundBounceTint: 5667730,
    keyTint: 15464447,
    rimTint: 9886207,
    cloudTint: 13627132,
    fogBias: 0.96,
    baseGroundRoughness: 0.68
  }
};
const TOD_PRESETS = {
  dawn: {
    skyZenith: 2505574,
    skyMid: 6975129,
    skyHorizon: 15903358,
    skyBottom: 5720148,
    fogColor: 10058108,
    fogDensityMult: 1.05,
    hemiSky: 16766392,
    hemiGround: 4537154,
    hemiIntensity: 1.08,
    keyColor: 16762516,
    keyIntensity: 2.25,
    rimColor: 11454463,
    rimIntensity: 1.32,
    sunColor: 16769202,
    sunSize: 0.026,
    sunGlow: 0.95,
    sunDir: [0.84, 0.24, -0.48],
    cloudColor: 16764848,
    cloudShadow: 6117237,
    cloudCoverage: 0.48,
    cloudDensity: 0.82,
    starStrength: 0.14,
    backdropTint: 16764338,
    backdropSat: 1.06,
    backdropBrightness: 0.92,
    exposure: 1.12
  },
  day: {
    skyZenith: 1858211,
    skyMid: 5542863,
    skyHorizon: 13493237,
    skyBottom: 6124167,
    fogColor: 9416908,
    fogDensityMult: 0.88,
    hemiSky: 15135487,
    hemiGround: 4735804,
    hemiIntensity: 1.24,
    keyColor: 16774628,
    keyIntensity: 2.52,
    rimColor: 11983612,
    rimIntensity: 1.26,
    sunColor: 16775398,
    sunSize: 0.02,
    sunGlow: 0.78,
    sunDir: [0.56, 0.72, 0.41],
    cloudColor: 16448767,
    cloudShadow: 9348802,
    cloudCoverage: 0.42,
    cloudDensity: 0.76,
    starStrength: 0,
    backdropTint: 16777215,
    backdropSat: 1.08,
    backdropBrightness: 1.02,
    exposure: 1.14
  },
  sunset: {
    skyZenith: 1843266,
    skyMid: 7355225,
    skyHorizon: 16747079,
    skyBottom: 4860198,
    fogColor: 10050118,
    fogDensityMult: 1.02,
    hemiSky: 16757637,
    hemiGround: 4663332,
    hemiIntensity: 1.08,
    keyColor: 16754534,
    keyIntensity: 2.38,
    rimColor: 12618999,
    rimIntensity: 1.42,
    sunColor: 16760181,
    sunSize: 0.03,
    sunGlow: 1.15,
    sunDir: [-0.82, 0.21, -0.53],
    cloudColor: 16754803,
    cloudShadow: 5058631,
    cloudCoverage: 0.5,
    cloudDensity: 0.88,
    starStrength: 0.16,
    backdropTint: 16755322,
    backdropSat: 1.16,
    backdropBrightness: 0.9,
    exposure: 1.16
  },
  night: {
    skyZenith: 330007,
    skyMid: 990006,
    skyHorizon: 2505825,
    skyBottom: 1120553,
    fogColor: 1714240,
    fogDensityMult: 1.08,
    hemiSky: 8101329,
    hemiGround: 1580843,
    hemiIntensity: 0.88,
    keyColor: 12769535,
    keyIntensity: 1.56,
    rimColor: 6203135,
    rimIntensity: 1.45,
    sunColor: 15397631,
    sunSize: 0.022,
    sunGlow: 0.52,
    sunDir: [-0.46, 0.64, 0.61],
    cloudColor: 5335183,
    cloudShadow: 1450296,
    cloudCoverage: 0.36,
    cloudDensity: 0.7,
    starStrength: 1,
    backdropTint: 6455480,
    backdropSat: 0.85,
    backdropBrightness: 0.44,
    exposure: 1.04
  }
};
const SKY_VERTEX_SHADER = (
  /* glsl */
  `
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
);
const SKY_FRAGMENT_SHADER = (
  /* glsl */
  `
  precision highp float;

  varying vec3 vLocalDir;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSkyBottom;
  uniform vec3 uFogColor;
  uniform vec3 uSunColor;
  uniform float uSunSize;
  uniform float uSunGlow;
  uniform vec3 uCloudColor;
  uniform vec3 uCloudShadow;
  uniform float uCloudCoverage;
  uniform float uCloudDensity;
  uniform float uShowClouds;
  uniform vec2 uWindOffset;
  uniform float uStarStrength;
  uniform float uLightningFlash;

  uniform sampler2D uBackdropTex;
  uniform float uBackdropBlur;
  uniform vec3 uBackdropTint;
  uniform float uBackdropSat;
  uniform float uBackdropBrightness;
  uniform float uBackdropMix;
  uniform float uMistStrength;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbmClouds(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise2(p);
      p = rot * p * 2.04 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return v;
  }

  vec3 sampleBlurredBackdrop(vec2 uv, float radius) {
    vec2 clampedBase = vec2(uv.x, clamp(uv.y, 0.015, 0.985));
    vec3 acc = texture2D(uBackdropTex, clampedBase).rgb * 0.20;
    float wSum = 0.20;

    // 12-tap bokeh disk around center (golden-angle spiral)
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float ang = fi * 2.3999632;
      float r = sqrt((fi + 0.5) / 12.0) * radius;
      vec2 off = vec2(cos(ang) * r * 0.85, sin(ang) * r * 1.35);
      vec2 suv = vec2(uv.x + off.x, clamp(uv.y + off.y, 0.012, 0.988));
      vec3 c = texture2D(uBackdropTex, suv).rgb;
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      float w = 0.068 * (0.85 + 0.45 * luma);
      acc += c * w;
      wSum += w;
    }
    return acc / wSum;
  }

  void main() {
    vec3 dir = normalize(vLocalDir);
    float y = dir.y;

    // 1. Physically-inspired base atmospheric sky gradient
    vec3 skyCol;
    if (y < 0.0) {
      skyCol = mix(uSkyHorizon, uSkyBottom, clamp(-y * 3.0, 0.0, 1.0));
    } else if (y < 0.24) {
      skyCol = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.24, y));
    } else {
      skyCol = mix(uSkyMid, uSkyZenith, smoothstep(0.24, 0.95, y));
    }

    // Directional solar/lunar horizon scattering glow
    float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
    float horizonScatter = pow(sunCos, 4.0) * smoothstep(0.55, -0.05, y) * 0.45 * uSunGlow;
    skyCol += uSunColor * horizonScatter;

    // 2. Twinkling night stars (attenuated near horizon and behind thick clouds)
    float starVis = uStarStrength * smoothstep(0.05, 0.35, y);
    vec3 starCell = floor(dir * 210.0);
    float sRand = hash31(starCell);
    float sRand2 = hash31(starCell + vec3(19.3, 7.1, 13.7));
    if (starVis > 0.01 && sRand > 0.992) {
      float twinkle = 0.55 + 0.45 * sin(uTime * (2.2 + sRand2 * 3.8) + sRand * 90.0);
      float intensity = smoothstep(0.992, 0.9995, sRand) * twinkle * starVis;
      skyCol += mix(vec3(0.82, 0.90, 1.0), vec3(1.0, 0.92, 0.78), sRand2) * intensity * 1.35;
    }

    // 3. Sun / Moon Disc + Atmospheric Mie Corona
    float sunDisc = smoothstep(uSunSize * 1.32, uSunSize * 0.78, acos(clamp(sunCos, -1.0, 1.0)));
    float sunHalo = (pow(sunCos, 18.0) * 0.34 + pow(sunCos, 160.0) * 0.75) * uSunGlow;
    skyCol += uSunColor * (sunHalo + sunDisc * 1.9);

    // 4. Multi-layer animated volumetric FBM clouds on upper hemisphere
    float cloudMask = 0.0;
    if (y > -0.02 && uShowClouds > 0.05) {
      float projY = max(y, 0.035) + 0.095;
      vec2 cloudUvA = (dir.xz / projY) * 0.62 + uWindOffset * 0.045;
      vec2 cloudUvB = (dir.xz / projY) * 1.18 + uWindOffset * 0.072 + vec2(4.2, -2.7);
      float nA = fbmClouds(cloudUvA);
      float nB = fbmClouds(cloudUvB);
      float density = nA * 0.68 + nB * 0.32;

      float horizonFade = smoothstep(-0.02, 0.14, y);
      float rawCloud = smoothstep(1.0 - uCloudCoverage, 1.06 - uCloudCoverage * 0.55, density);
      cloudMask = rawCloud * uCloudDensity * horizonFade * uShowClouds;

      float silverLining = pow(sunCos, 6.0) * 0.55 + (1.0 - nB) * 0.25;
      vec3 litCloud = mix(uCloudShadow, uCloudColor, clamp(0.32 + silverLining, 0.0, 1.0));
      litCloud += vec3(0.75, 0.85, 1.0) * uLightningFlash * (0.65 + 0.55 * nB);

      skyCol = mix(skyCol, litCloud, clamp(cloudMask, 0.0, 0.92));
    }

    // Storm lightning flash across sky dome
    skyCol += vec3(0.55, 0.68, 0.95) * uLightningFlash * (0.28 + 0.35 * (1.0 - clamp(y, 0.0, 1.0)));

    // 5. Real Landscape Photographic Horizon Scatter (subtle atmospheric backing behind vistaMesh)
    float az = atan(dir.z, dir.x); // -PI..PI
    float photoU = (az / 3.14159265) * 2.0 + 2.0; // Seamless 4-tile 90-deg wrap matching natural photo FOV
    float photoV = clamp((y + 0.08) / 0.36, 0.0, 1.0);

    vec3 photoRaw = sampleBlurredBackdrop(vec2(photoU, photoV), uBackdropBlur * 2.4);
    float photoLuma = dot(photoRaw, vec3(0.299, 0.587, 0.114));
    vec3 photoGraded = mix(vec3(photoLuma), photoRaw, uBackdropSat) * uBackdropTint * uBackdropBrightness;
    photoGraded += uSunColor * (pow(sunCos, 5.0) * 0.14 * uSunGlow);
    photoGraded += vec3(0.45, 0.58, 0.88) * uLightningFlash * 0.30;

    float topMask = 1.0 - smoothstep(0.06, 0.24, y);
    float bottomMask = smoothstep(-0.14, -0.02, y);
    float horizonBlend = topMask * bottomMask * uBackdropMix * 0.26;

    vec3 mistPhoto = mix(photoGraded, uFogColor, clamp(uMistStrength * 0.52 + (1.0 - smoothstep(-0.02, 0.13, y)) * 0.30, 0.0, 0.86));
    vec3 finalCol = mix(skyCol, mistPhoto, clamp(horizonBlend, 0.0, 0.90));

    // Ground seam blend below horizon so outer terrain disk dissolves invisibly
    float belowHorizon = smoothstep(0.01, -0.15, y);
    finalCol = mix(finalCol, uFogColor, belowHorizon * 0.88);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`
);
const VISTA_VERTEX_SHADER = (
  /* glsl */
  `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
);
const VISTA_FRAGMENT_SHADER = (
  /* glsl */
  `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform sampler2D uBackdropTex;
  uniform float uBackdropBlur;
  uniform vec3 uBackdropTint;
  uniform float uBackdropSat;
  uniform float uBackdropBrightness;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uSunGlow;
  uniform vec3 uFogColor;
  uniform float uMistStrength;
  uniform float uLightningFlash;

  vec3 sampleVistaBlur(vec2 uv, float radius) {
    vec2 clampedBase = vec2(uv.x, clamp(uv.y, 0.015, 0.985));
    vec3 acc = texture2D(uBackdropTex, clampedBase).rgb * 0.18;
    float wSum = 0.18;

    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float ang = fi * 2.3999632;
      float r = sqrt((fi + 0.5) / 12.0) * radius;
      vec2 off = vec2(cos(ang) * r * 0.95, sin(ang) * r * 1.45);
      vec2 suv = vec2(uv.x + off.x, clamp(uv.y + off.y, 0.012, 0.988));
      vec3 c = texture2D(uBackdropTex, suv).rgb;
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      float w = 0.068 * (0.85 + 0.5 * luma);
      acc += c * w;
      wSum += w;
    }
    return acc / wSum;
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float az = atan(dir.z, dir.x);
    float photoU = (az / 3.14159265) * 2.0 + 2.0; // True 1:1 scale 90-deg mirrored tiles
    float photoV = clamp(0.42 + vUv.y * 0.40, 0.02, 0.98);

    vec3 raw = sampleVistaBlur(vec2(photoU, photoV), uBackdropBlur * 0.92);
    float luma = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 graded = mix(vec3(luma), raw, uBackdropSat) * uBackdropTint * uBackdropBrightness;

    float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
    graded += uSunColor * (pow(sunCos, 4.0) * 0.16 * uSunGlow);
    graded += vec3(0.45, 0.58, 0.88) * uLightningFlash * 0.32;

    // Subtle aerial perspective near horizon seam without washing out terrain contrast
    float groundHaze = 1.0 - smoothstep(0.02, 0.22, vUv.y);
    vec3 col = mix(graded, uFogColor, clamp(uMistStrength * 0.38 + groundHaze * 0.14, 0.0, 0.78));

    // Preserve snowy peaks (R~=G~=B) while fading clear blue photo sky cleanly into live Dawn/Day/Sunset/Night sky dome
    float blueSky = clamp((raw.b - max(raw.r, raw.g) * 0.92) * 4.5, 0.0, 1.0) * smoothstep(0.22, 0.52, vUv.y);
    float topFade = 1.0 - smoothstep(0.58 - blueSky * 0.24, 0.94, vUv.y);
    float bottomFade = smoothstep(0.005, 0.075, vUv.y);
    float alpha = clamp(topFade * bottomFade, 0.0, 1.0);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`
);
const OUTER_GROUND_VERTEX_SHADER = (
  /* glsl */
  `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
);
const OUTER_GROUND_FRAGMENT_SHADER = (
  /* glsl */
  `
  precision highp float;

  varying vec3 vWorldPos;

  uniform sampler2D uBackdropTex;
  uniform float uBackdropBlur;
  uniform vec3 uBackdropTint;
  uniform float uBackdropSat;
  uniform float uBackdropBrightness;
  uniform vec3 uTerrainTint;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uLightningFlash;

  vec3 sampleGroundBlur(vec2 uv, float radius) {
    vec2 baseUv = vec2(uv.x, clamp(uv.y, 0.02, 0.48));
    vec3 acc = texture2D(uBackdropTex, baseUv).rgb * 0.24;
    float wSum = 0.24;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float ang = fi * 2.3999632;
      float r = sqrt((fi + 0.5) / 8.0) * radius;
      vec2 suv = vec2(uv.x + cos(ang) * r * 1.1, clamp(uv.y + sin(ang) * r * 0.75, 0.02, 0.52));
      acc += texture2D(uBackdropTex, suv).rgb * 0.095;
      wSum += 0.095;
    }
    return acc / wSum;
  }

  void main() {
    vec2 xz = vWorldPos.xz;
    float dist = length(xz);
    float az = atan(xz.y, xz.x);
    float u = (az / 3.14159265) * 2.0 + 2.0;

    float warpDist = dist + sin(az * 3.0 + 0.45) * 6.0 + cos(az * 5.0 - 0.9) * 3.8;
    float groundT = clamp((warpDist - 43.0) / (195.0 - 43.0), 0.0, 1.0);
    float v = clamp(0.04 + pow(groundT, 0.72) * 0.38, 0.02, 0.43);
    float blurR = mix(uBackdropBlur * 0.22, uBackdropBlur * 0.85, groundT);

    vec3 raw = sampleGroundBlur(vec2(u, v), blurR);
    float luma = dot(raw, vec3(0.299, 0.587, 0.114));
    vec3 photoGround = mix(vec3(luma), raw, uBackdropSat) * uBackdropTint * uBackdropBrightness;
    photoGround = mix(photoGround, uTerrainTint, 0.12);
    photoGround += vec3(0.35, 0.48, 0.75) * uLightningFlash * 0.25;

    float organicBlend = smoothstep(41.5, 58.0, warpDist);
    vec3 col = mix(uTerrainTint * 0.95, photoGround, organicBlend);

    float fogAmt = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist * 1.05);
    col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.95));

    gl_FragColor = vec4(col, 1.0);
  }
`
);
function createSoftParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1.0)");
    grad.addColorStop(0.45, "rgba(240,248,255,0.68)");
    grad.addColorStop(1, "rgba(220,240,255,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const IBL_VERTEX_SHADER = (
  /* glsl */
  `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
);
const IBL_FRAGMENT_SHADER = (
  /* glsl */
  `
  precision highp float;
  varying vec3 vDir;

  uniform vec3 uSkyZenith;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uGroundBounce;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunGlow;
  uniform vec3 uRimColor;

  void main() {
    vec3 d = normalize(vDir);
    float y = d.y;

    vec3 col;
    if (y >= 0.0) {
      float t1 = smoothstep(0.0, 0.25, y);
      float t2 = smoothstep(0.22, 0.92, y);
      col = mix(uSkyHorizon, uSkyMid, t1);
      col = mix(col, uSkyZenith, t2);
    } else {
      float g = smoothstep(0.0, -0.45, y);
      col = mix(uSkyHorizon * 0.72 + uGroundBounce * 0.28, uGroundBounce * 0.95, g);
    }

    float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSunColor * (pow(sunDot, 12.0) * 0.55 + pow(sunDot, 72.0) * 1.15) * uSunGlow;

    vec3 rimDir = normalize(vec3(-uSunDir.x, 0.35, -uSunDir.z));
    float rimDot = max(dot(d, rimDir), 0.0);
    col += uRimColor * pow(rimDot, 5.0) * 0.22;

    gl_FragColor = vec4(col, 1.0);
  }
`
);
const _cSkyZenith = new THREE.Color();
const _cSkyMid = new THREE.Color();
const _cSkyHorizon = new THREE.Color();
const _cSkyBottom = new THREE.Color();
const _cFog = new THREE.Color();
const _cHemiSky = new THREE.Color();
const _cHemiGround = new THREE.Color();
const _cKey = new THREE.Color();
const _cRim = new THREE.Color();
const _cSun = new THREE.Color();
const _cCloud = new THREE.Color();
const _cCloudShadow = new THREE.Color();
const _cBackdropTint = new THREE.Color();
const _cThemeH = new THREE.Color();
const _cThemeZ = new THREE.Color();
const _cThemeTerrain = new THREE.Color();
const _cThemeBounce = new THREE.Color();
const _cThemeKey = new THREE.Color();
const _cThemeRim = new THREE.Color();
const _cThemeCloud = new THREE.Color();
const _cWeatherSlate = new THREE.Color(6518410);
const _cStormDark = new THREE.Color(2634823);
const _cSnowTint = new THREE.Color(14412279);
const _cMistTint = new THREE.Color(12111065);
const _cWhite = new THREE.Color(16777215);
const _cSunWarmth = new THREE.Color();
const RAIN_MAX = 520;
const SNOW_MAX = 320;
const MIST_MAX = 40;
class SkyAtmosphereController {
  constructor(scene, maxAniso) {
    __publicField(this, "skyGeo");
    __publicField(this, "skyMat");
    __publicField(this, "skyMesh");
    __publicField(this, "vistaGeo");
    __publicField(this, "vistaMat");
    __publicField(this, "vistaMesh");
    __publicField(this, "outerGroundGeo");
    __publicField(this, "outerGroundMat");
    __publicField(this, "outerGroundMesh");
    __publicField(this, "backdropTextures");
    __publicField(this, "particleTex");
    // Rain streaks (LineSegments)
    __publicField(this, "rainGeo");
    __publicField(this, "rainPositions");
    __publicField(this, "rainPosAttr");
    __publicField(this, "rainMat");
    __publicField(this, "rainMesh");
    __publicField(this, "rainLocalPts");
    // Snowflakes (Points)
    __publicField(this, "snowGeo");
    __publicField(this, "snowPositions");
    __publicField(this, "snowPosAttr");
    __publicField(this, "snowMat");
    __publicField(this, "snowMesh");
    __publicField(this, "snowSeeds");
    // Drifting mist puffs (Points)
    __publicField(this, "mistGeo");
    __publicField(this, "mistPositions");
    __publicField(this, "mistPosAttr");
    __publicField(this, "mistMat");
    __publicField(this, "mistMesh");
    __publicField(this, "mistSeeds");
    __publicField(this, "sunDir", new THREE.Vector3(0.56, 0.72, 0.41).normalize());
    __publicField(this, "activeTheme", "training");
    __publicField(this, "activeTod", "day");
    __publicField(this, "activeWeather", "clear");
    __publicField(this, "activeQuality", "high");
    __publicField(this, "baseKeyIntensity", 2.45);
    __publicField(this, "baseHemiIntensity", 1.18);
    __publicField(this, "baseRimIntensity", 1.24);
    __publicField(this, "baseFogDensity", 22e-4);
    __publicField(this, "lightningTimer", 3.2);
    __publicField(this, "lightningFlash", 0);
    // Dynamic Procedural IBL matching sky, sun, clouds & ground bounce
    __publicField(this, "iblScene", new THREE.Scene());
    __publicField(this, "iblGeo");
    __publicField(this, "iblMat");
    __publicField(this, "iblMesh");
    __publicField(this, "pmremGenerator", null);
    __publicField(this, "envRenderTarget", null);
    __publicField(this, "lastIblKey", "");
    __publicField(this, "lookState", {
      groundTint: new THREE.Color(16777215),
      groundRoughness: 0.94,
      groundEnvIntensity: 0.68,
      characterGarmentTint: new THREE.Color(16777215),
      characterSkinTint: new THREE.Color(16777215),
      characterWetness: 0,
      characterFrost: 0,
      characterEnvIntensity: 0.85,
      rockTint: new THREE.Color(16777215),
      dustTint: new THREE.Color(16777215),
      rockWetness: 0,
      waterSkyColor: new THREE.Color(12445948),
      waterSunColor: new THREE.Color(16776434),
      waterMoodScale: 1,
      sceneEnvIntensity: 0.85,
      particleTint: new THREE.Color(16777215),
      particleOpacityMult: 1
    });
    this.iblGeo = new THREE.SphereGeometry(12, 24, 16);
    this.iblMat = new THREE.ShaderMaterial({
      vertexShader: IBL_VERTEX_SHADER,
      fragmentShader: IBL_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSkyZenith: { value: new THREE.Color(1858211) },
        uSkyMid: { value: new THREE.Color(5542863) },
        uSkyHorizon: { value: new THREE.Color(13493237) },
        uGroundBounce: { value: new THREE.Color(5792562) },
        uSunDir: { value: this.sunDir.clone() },
        uSunColor: { value: new THREE.Color(16775398) },
        uSunGlow: { value: 0.8 },
        uRimColor: { value: new THREE.Color(11983612) }
      }
    });
    this.iblMesh = new THREE.Mesh(this.iblGeo, this.iblMat);
    this.iblScene.add(this.iblMesh);
    const loader = new THREE.TextureLoader();
    const texAniso = Math.min(4, Math.max(1, maxAniso));
    const loadBackdrop = (url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = texAniso;
      return tex;
    };
    this.backdropTextures = {
      training: loadBackdrop(BACKDROP_URLS.training),
      earth: loadBackdrop(BACKDROP_URLS.earth),
      fire: loadBackdrop(BACKDROP_URLS.fire),
      air: loadBackdrop(BACKDROP_URLS.air),
      water: loadBackdrop(BACKDROP_URLS.water)
    };
    this.skyGeo = new THREE.SphereGeometry(680, 48, 28);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: this.sunDir.clone() },
        uSkyZenith: { value: new THREE.Color(1858211) },
        uSkyMid: { value: new THREE.Color(5542863) },
        uSkyHorizon: { value: new THREE.Color(13493237) },
        uSkyBottom: { value: new THREE.Color(6124167) },
        uFogColor: { value: new THREE.Color(9416908) },
        uSunColor: { value: new THREE.Color(16775398) },
        uSunSize: { value: 0.02 },
        uSunGlow: { value: 0.78 },
        uCloudColor: { value: new THREE.Color(16448767) },
        uCloudShadow: { value: new THREE.Color(9348802) },
        uCloudCoverage: { value: 0.42 },
        uCloudDensity: { value: 0.76 },
        uShowClouds: { value: 1 },
        uWindOffset: { value: new THREE.Vector2(0, 0) },
        uStarStrength: { value: 0 },
        uLightningFlash: { value: 0 },
        uBackdropTex: { value: this.backdropTextures.training },
        uBackdropBlur: { value: 22e-4 },
        uBackdropTint: { value: new THREE.Color(16777215) },
        uBackdropSat: { value: 1.08 },
        uBackdropBrightness: { value: 1.02 },
        uBackdropMix: { value: 0.92 },
        uMistStrength: { value: 0.14 }
      }
    });
    this.skyMesh = new THREE.Mesh(this.skyGeo, this.skyMat);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -100;
    scene.add(this.skyMesh);
    this.vistaGeo = new THREE.CylinderGeometry(190, 195, 68, 96, 1, true);
    this.vistaMat = new THREE.ShaderMaterial({
      vertexShader: VISTA_VERTEX_SHADER,
      fragmentShader: VISTA_FRAGMENT_SHADER,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        uBackdropTex: this.skyMat.uniforms.uBackdropTex,
        uBackdropBlur: this.skyMat.uniforms.uBackdropBlur,
        uBackdropTint: this.skyMat.uniforms.uBackdropTint,
        uBackdropSat: this.skyMat.uniforms.uBackdropSat,
        uBackdropBrightness: this.skyMat.uniforms.uBackdropBrightness,
        uSunColor: this.skyMat.uniforms.uSunColor,
        uSunDir: this.skyMat.uniforms.uSunDir,
        uSunGlow: this.skyMat.uniforms.uSunGlow,
        uFogColor: this.skyMat.uniforms.uFogColor,
        uMistStrength: this.skyMat.uniforms.uMistStrength,
        uLightningFlash: this.skyMat.uniforms.uLightningFlash
      }
    });
    this.vistaMesh = new THREE.Mesh(this.vistaGeo, this.vistaMat);
    this.vistaMesh.position.y = 32;
    this.vistaMesh.frustumCulled = false;
    this.vistaMesh.renderOrder = -80;
    scene.add(this.vistaMesh);
    this.outerGroundGeo = new THREE.RingGeometry(40, 520, 128);
    this.outerGroundGeo.rotateX(-Math.PI / 2);
    this.outerGroundMat = new THREE.ShaderMaterial({
      vertexShader: OUTER_GROUND_VERTEX_SHADER,
      fragmentShader: OUTER_GROUND_FRAGMENT_SHADER,
      fog: false,
      uniforms: {
        uBackdropTex: this.skyMat.uniforms.uBackdropTex,
        uBackdropBlur: this.skyMat.uniforms.uBackdropBlur,
        uBackdropTint: this.skyMat.uniforms.uBackdropTint,
        uBackdropSat: this.skyMat.uniforms.uBackdropSat,
        uBackdropBrightness: this.skyMat.uniforms.uBackdropBrightness,
        uTerrainTint: { value: new THREE.Color(3226957) },
        uFogColor: this.skyMat.uniforms.uFogColor,
        uFogDensity: { value: 22e-4 },
        uLightningFlash: this.skyMat.uniforms.uLightningFlash
      }
    });
    this.outerGroundMesh = new THREE.Mesh(this.outerGroundGeo, this.outerGroundMat);
    this.outerGroundMesh.position.y = -0.035;
    this.outerGroundMesh.frustumCulled = false;
    this.outerGroundMesh.renderOrder = -85;
    scene.add(this.outerGroundMesh);
    this.particleTex = createSoftParticleTexture();
    this.rainPositions = new Float32Array(RAIN_MAX * 6);
    this.rainLocalPts = new Float32Array(RAIN_MAX * 3);
    for (let i = 0; i < RAIN_MAX; i++) {
      this.rainLocalPts[i * 3] = (Math.random() - 0.5) * 58;
      this.rainLocalPts[i * 3 + 1] = Math.random() * 34;
      this.rainLocalPts[i * 3 + 2] = (Math.random() - 0.5) * 58;
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainPosAttr = new THREE.BufferAttribute(this.rainPositions, 3);
    this.rainPosAttr.setUsage(THREE.DynamicDrawUsage);
    this.rainGeo.setAttribute("position", this.rainPosAttr);
    this.rainMat = new THREE.LineBasicMaterial({
      color: 13361919,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      fog: false
    });
    this.rainMesh = new THREE.LineSegments(this.rainGeo, this.rainMat);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    this.rainMesh.renderOrder = 20;
    scene.add(this.rainMesh);
    this.snowPositions = new Float32Array(SNOW_MAX * 3);
    this.snowSeeds = new Float32Array(SNOW_MAX * 3);
    for (let i = 0; i < SNOW_MAX; i++) {
      this.snowSeeds[i * 3] = (Math.random() - 0.5) * 58;
      this.snowSeeds[i * 3 + 1] = Math.random() * 32;
      this.snowSeeds[i * 3 + 2] = (Math.random() - 0.5) * 58;
    }
    this.snowGeo = new THREE.BufferGeometry();
    this.snowPosAttr = new THREE.BufferAttribute(this.snowPositions, 3);
    this.snowPosAttr.setUsage(THREE.DynamicDrawUsage);
    this.snowGeo.setAttribute("position", this.snowPosAttr);
    this.snowMat = new THREE.PointsMaterial({
      color: 16055039,
      map: this.particleTex,
      size: 0.34,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      fog: false
    });
    this.snowMesh = new THREE.Points(this.snowGeo, this.snowMat);
    this.snowMesh.frustumCulled = false;
    this.snowMesh.visible = false;
    this.snowMesh.renderOrder = 20;
    scene.add(this.snowMesh);
    this.mistPositions = new Float32Array(MIST_MAX * 3);
    this.mistSeeds = new Float32Array(MIST_MAX * 3);
    for (let i = 0; i < MIST_MAX; i++) {
      const a = i / MIST_MAX * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const r = 18 + Math.random() * 48;
      this.mistSeeds[i * 3] = Math.cos(a) * r;
      this.mistSeeds[i * 3 + 1] = 2 + Math.random() * 8.5;
      this.mistSeeds[i * 3 + 2] = Math.sin(a) * r;
    }
    this.mistGeo = new THREE.BufferGeometry();
    this.mistPosAttr = new THREE.BufferAttribute(this.mistPositions, 3);
    this.mistPosAttr.setUsage(THREE.DynamicDrawUsage);
    this.mistGeo.setAttribute("position", this.mistPosAttr);
    this.mistMat = new THREE.PointsMaterial({
      color: 14017775,
      map: this.particleTex,
      size: 24,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
      fog: false
    });
    this.mistMesh = new THREE.Points(this.mistGeo, this.mistMat);
    this.mistMesh.frustumCulled = false;
    this.mistMesh.visible = false;
    this.mistMesh.renderOrder = -60;
    scene.add(this.mistMesh);
  }
  setQuality(q) {
    this.activeQuality = q;
    this.skyMat.uniforms.uShowClouds.value = q === "low" ? 0.45 : 1;
  }
  applyAtmosphere(theme, tod, weather, refs) {
    this.activeTheme = theme;
    this.activeTod = tod;
    this.activeWeather = weather;
    const todSpec = TOD_PRESETS[tod];
    const themeAccent = THEME_ACCENT[theme];
    _cSkyZenith.setHex(todSpec.skyZenith);
    _cSkyMid.setHex(todSpec.skyMid);
    _cSkyHorizon.setHex(todSpec.skyHorizon);
    _cSkyBottom.setHex(todSpec.skyBottom);
    _cFog.setHex(todSpec.fogColor);
    _cHemiSky.setHex(todSpec.hemiSky);
    _cHemiGround.setHex(todSpec.hemiGround);
    _cKey.setHex(todSpec.keyColor);
    _cRim.setHex(todSpec.rimColor);
    _cSun.setHex(todSpec.sunColor);
    _cCloud.setHex(todSpec.cloudColor);
    _cCloudShadow.setHex(todSpec.cloudShadow);
    _cBackdropTint.setHex(todSpec.backdropTint);
    _cThemeH.setHex(themeAccent.horizonTint);
    _cThemeZ.setHex(themeAccent.zenithTint);
    _cThemeCloud.setHex(themeAccent.cloudTint);
    _cThemeTerrain.setHex(themeAccent.outerTerrainBase);
    _cThemeBounce.setHex(themeAccent.groundBounceTint);
    _cThemeKey.setHex(themeAccent.keyTint);
    _cThemeRim.setHex(themeAccent.rimTint);
    const horizonMixAmt = tod === "night" ? 0.18 : tod === "sunset" ? 0.25 : 0.34;
    const zenithMixAmt = tod === "night" ? 0.22 : 0.32;
    _cSkyHorizon.lerp(_cThemeH, horizonMixAmt);
    _cSkyZenith.lerp(_cThemeZ, zenithMixAmt);
    _cSkyMid.lerp(_cThemeH, 0.18);
    _cFog.lerp(_cThemeH, 0.28);
    _cCloud.lerp(_cThemeCloud, tod === "day" ? 0.28 : 0.14);
    const bounceStrength = tod === "night" ? 0.56 : tod === "sunset" ? 0.62 : 0.72;
    _cHemiGround.lerp(_cThemeBounce, bounceStrength);
    if (tod === "night") {
      _cHemiGround.lerp(_cSkyHorizon, 0.22);
    }
    _cHemiSky.lerp(_cThemeH, tod === "day" ? 0.24 : 0.14);
    _cKey.lerp(_cThemeKey, tod === "day" ? 0.34 : 0.18);
    _cRim.lerp(_cThemeRim, tod === "day" ? 0.38 : 0.22);
    let fogMult = todSpec.fogDensityMult * themeAccent.fogBias;
    let sunGlow = todSpec.sunGlow;
    let cloudCoverage = todSpec.cloudCoverage;
    let cloudDensity = todSpec.cloudDensity;
    let blurRadius = 22e-4;
    let backdropSat = todSpec.backdropSat;
    let backdropBright = todSpec.backdropBrightness;
    let mistStrength = 0.1;
    let keyMult = 1;
    let hemiMult = 1;
    let rimMult = 1;
    let exposure = todSpec.exposure;
    let starMult = 1;
    let sceneEnvInt = tod === "night" ? 0.64 : tod === "sunset" || tod === "dawn" ? 0.86 : 0.94;
    if (weather === "mist") {
      fogMult *= 1.88;
      sunGlow *= 0.62;
      cloudCoverage = Math.min(0.76, cloudCoverage + 0.18);
      cloudDensity = Math.min(0.92, cloudDensity + 0.08);
      blurRadius = 52e-4;
      backdropSat *= 0.78;
      backdropBright *= 0.94;
      mistStrength = 0.62;
      keyMult = 0.84;
      hemiMult = 1.08;
      rimMult = 0.78;
      sceneEnvInt *= 0.86;
      starMult = 0.35;
      _cFog.lerp(_cMistTint, tod === "night" ? 0.25 : 0.45);
      _cSkyHorizon.lerp(_cFog, 0.42);
      _cSkyMid.lerp(_cFog, 0.24);
      _cHemiSky.lerp(_cFog, 0.35);
      _cHemiGround.lerp(_cFog, 0.24);
      _cKey.lerp(_cMistTint, 0.22);
    } else if (weather === "rain") {
      fogMult *= 1.48;
      sunGlow *= 0.32;
      cloudCoverage = 0.78;
      cloudDensity = 0.95;
      blurRadius = 38e-4;
      backdropSat *= 0.72;
      backdropBright *= 0.78;
      mistStrength = 0.44;
      keyMult = 0.68;
      hemiMult = 0.94;
      rimMult = 0.72;
      exposure *= 0.96;
      sceneEnvInt *= 0.96;
      starMult = 0.1;
      _cSkyZenith.lerp(_cWeatherSlate, 0.45);
      _cSkyMid.lerp(_cWeatherSlate, 0.48);
      _cSkyHorizon.lerp(_cWeatherSlate, 0.46);
      _cFog.lerp(_cWeatherSlate, 0.46);
      _cCloud.lerp(_cWeatherSlate, 0.56);
      _cCloudShadow.lerp(_cStormDark, 0.52);
      _cKey.lerp(_cWeatherSlate, 0.42);
      _cHemiSky.lerp(_cWeatherSlate, 0.4);
      _cHemiGround.lerp(_cStormDark, 0.34);
      _cRim.lerp(_cWeatherSlate, 0.45);
      _cBackdropTint.lerp(_cWeatherSlate, 0.36);
    } else if (weather === "snow") {
      fogMult *= 1.52;
      sunGlow *= 0.54;
      cloudCoverage = 0.74;
      cloudDensity = 0.9;
      blurRadius = 42e-4;
      backdropSat *= 0.68;
      backdropBright *= tod === "night" ? 1.08 : 0.98;
      mistStrength = 0.48;
      keyMult = 0.86;
      hemiMult = 1.14;
      rimMult = 0.92;
      sceneEnvInt *= 1.02;
      starMult = 0.18;
      _cSkyHorizon.lerp(_cSnowTint, tod === "night" ? 0.25 : 0.52);
      _cSkyMid.lerp(_cSnowTint, tod === "night" ? 0.18 : 0.34);
      _cFog.lerp(_cSnowTint, tod === "night" ? 0.22 : 0.5);
      _cCloud.lerp(_cSnowTint, 0.52);
      _cBackdropTint.lerp(_cSnowTint, tod === "night" ? 0.2 : 0.32);
      _cHemiSky.lerp(_cSnowTint, 0.36);
      _cHemiGround.lerp(_cSnowTint, tod === "night" ? 0.24 : 0.46);
      _cKey.lerp(_cSnowTint, 0.28);
      _cRim.lerp(_cSnowTint, 0.35);
    } else if (weather === "storm") {
      fogMult *= 1.72;
      sunGlow *= 0.16;
      cloudCoverage = 0.92;
      cloudDensity = 1;
      blurRadius = 46e-4;
      backdropSat *= 0.64;
      backdropBright *= 0.58;
      mistStrength = 0.58;
      keyMult = 0.54;
      hemiMult = 0.84;
      rimMult = 0.68;
      exposure *= 0.92;
      sceneEnvInt *= 0.82;
      starMult = 0;
      _cSkyZenith.lerp(_cStormDark, 0.68);
      _cSkyMid.lerp(_cStormDark, 0.66);
      _cSkyHorizon.lerp(_cStormDark, 0.58);
      _cFog.lerp(_cStormDark, 0.56);
      _cCloud.lerp(_cWeatherSlate, 0.68);
      _cCloudShadow.lerp(_cStormDark, 0.8);
      _cKey.lerp(_cWeatherSlate, 0.56);
      _cHemiSky.lerp(_cWeatherSlate, 0.55);
      _cHemiGround.lerp(_cStormDark, 0.5);
      _cRim.lerp(_cWeatherSlate, 0.58);
      _cBackdropTint.lerp(_cStormDark, 0.42);
    }
    const groundTint = this.lookState.groundTint;
    groundTint.setHex(16777215);
    if (tod === "dawn") {
      groundTint.lerp(_cKey, 0.2).multiplyScalar(0.95);
    } else if (tod === "sunset") {
      groundTint.lerp(_cKey, 0.26).lerp(_cFog, 0.1).multiplyScalar(0.92);
    } else if (tod === "night") {
      groundTint.lerp(_cSkyHorizon, 0.38).multiplyScalar(0.76);
    } else {
      groundTint.lerp(_cThemeH, 0.08);
    }
    let groundRough = themeAccent.baseGroundRoughness;
    let groundEnvInt = theme === "water" ? 1.02 : 0.62;
    let wetness = 0;
    let frost = theme === "water" ? 0.22 : 0;
    if (weather === "mist") {
      groundTint.lerp(_cFog, 0.18);
      groundRough = Math.max(0.54, groundRough * 0.9);
      groundEnvInt += 0.14;
      wetness = 0.26;
    } else if (weather === "rain") {
      groundTint.lerp(_cWeatherSlate, 0.22).multiplyScalar(0.8);
      groundRough = theme === "water" ? 0.3 : 0.4;
      groundEnvInt = 1.42;
      wetness = 0.82;
    } else if (weather === "storm") {
      groundTint.lerp(_cStormDark, 0.28).multiplyScalar(0.72);
      groundRough = theme === "water" ? 0.25 : 0.34;
      groundEnvInt = 1.62;
      wetness = 0.96;
    } else if (weather === "snow") {
      groundTint.lerp(_cSnowTint, tod === "night" ? 0.32 : 0.48);
      groundRough = 0.72;
      groundEnvInt = 1.08;
      frost = 0.78;
    }
    this.lookState.groundRoughness = groundRough;
    this.lookState.groundEnvIntensity = groundEnvInt;
    this.lookState.sceneEnvIntensity = sceneEnvInt;
    const lightBalance = (tod === "night" ? 0.62 : tod === "sunset" ? 0.86 : tod === "dawn" ? 0.9 : 1) * (weather === "storm" ? 0.7 : weather === "rain" ? 0.82 : weather === "mist" ? 0.95 : 1);
    _cThemeTerrain.multiply(groundTint).multiplyScalar(lightBalance);
    if (tod === "night") {
      _cThemeTerrain.lerp(_cFog, 0.24);
    } else if (tod === "sunset" || tod === "dawn") {
      _cThemeTerrain.lerp(_cFog, 0.16);
    }
    if (weather === "snow") {
      _cThemeTerrain.lerp(_cSnowTint, tod === "night" ? 0.18 : 0.34);
    } else if (weather === "storm" || weather === "rain") {
      _cThemeTerrain.lerp(_cStormDark, 0.22);
    }
    this.outerGroundMat.uniforms.uTerrainTint.value.copy(_cThemeTerrain);
    _cSunWarmth.copy(_cKey).lerp(_cSkyHorizon, 0.45);
    this.lookState.characterGarmentTint.copy(_cWhite).lerp(_cSunWarmth, tod === "day" ? 0.16 : 0.24);
    if (weather === "rain" || weather === "storm") {
      this.lookState.characterGarmentTint.lerp(_cWeatherSlate, 0.18).multiplyScalar(weather === "storm" ? 0.84 : 0.89);
    } else if (weather === "snow") {
      this.lookState.characterGarmentTint.lerp(_cSnowTint, 0.16);
    } else if (weather === "mist") {
      this.lookState.characterGarmentTint.lerp(_cFog, 0.14);
    }
    if (tod === "night") {
      this.lookState.characterGarmentTint.multiplyScalar(0.86);
    }
    this.lookState.characterSkinTint.copy(_cWhite).lerp(_cSunWarmth, tod === "day" ? 0.1 : 0.16);
    if (weather === "rain" || weather === "storm") {
      this.lookState.characterSkinTint.lerp(_cWeatherSlate, 0.1);
    }
    this.lookState.characterWetness = wetness;
    this.lookState.characterFrost = frost;
    this.lookState.characterEnvIntensity = (tod === "night" ? 0.7 : 0.88) * (weather === "storm" ? 1.32 : weather === "rain" ? 1.24 : weather === "snow" ? 1.08 : 1);
    this.lookState.rockTint.copy(groundTint);
    this.lookState.dustTint.copy(_cWhite).lerp(_cThemeH, 0.22).lerp(_cFog, weather === "mist" ? 0.36 : 0.16);
    if (tod === "night") this.lookState.dustTint.multiplyScalar(0.68);
    this.lookState.rockWetness = wetness;
    this.lookState.waterSkyColor.copy(_cSkyHorizon).lerp(_cSkyMid, 0.38);
    this.lookState.waterSunColor.copy(_cSun).lerp(_cKey, 0.4);
    this.lookState.waterMoodScale = (tod === "night" ? 0.56 : tod === "sunset" || tod === "dawn" ? 0.9 : 1) * (weather === "storm" ? 0.65 : weather === "rain" ? 0.78 : weather === "mist" ? 0.88 : 1);
    this.lookState.particleTint.copy(_cWhite).lerp(_cSunWarmth, 0.32);
    if (tod === "night") this.lookState.particleTint.lerp(_cSkyHorizon, 0.35);
    this.lookState.particleOpacityMult = weather === "storm" ? 0.58 : weather === "rain" ? 0.72 : weather === "mist" ? 0.75 : 1;
    this.sunDir.set(todSpec.sunDir[0], todSpec.sunDir[1], todSpec.sunDir[2]).normalize();
    this.skyMat.uniforms.uSunDir.value.copy(this.sunDir);
    this.skyMat.uniforms.uSkyZenith.value.copy(_cSkyZenith);
    this.skyMat.uniforms.uSkyMid.value.copy(_cSkyMid);
    this.skyMat.uniforms.uSkyHorizon.value.copy(_cSkyHorizon);
    this.skyMat.uniforms.uSkyBottom.value.copy(_cSkyBottom);
    this.skyMat.uniforms.uFogColor.value.copy(_cFog);
    this.skyMat.uniforms.uSunColor.value.copy(_cSun);
    this.skyMat.uniforms.uSunSize.value = todSpec.sunSize;
    this.skyMat.uniforms.uSunGlow.value = sunGlow;
    this.skyMat.uniforms.uCloudColor.value.copy(_cCloud);
    this.skyMat.uniforms.uCloudShadow.value.copy(_cCloudShadow);
    this.skyMat.uniforms.uCloudCoverage.value = cloudCoverage;
    this.skyMat.uniforms.uCloudDensity.value = cloudDensity;
    this.skyMat.uniforms.uStarStrength.value = todSpec.starStrength * starMult;
    this.skyMat.uniforms.uBackdropTex.value = this.backdropTextures[theme];
    this.skyMat.uniforms.uBackdropBlur.value = blurRadius;
    this.skyMat.uniforms.uBackdropTint.value.copy(_cBackdropTint);
    this.skyMat.uniforms.uBackdropSat.value = backdropSat;
    this.skyMat.uniforms.uBackdropBrightness.value = backdropBright;
    this.skyMat.uniforms.uBackdropMix.value = weather === "storm" ? 0.86 : 0.94;
    this.skyMat.uniforms.uMistStrength.value = mistStrength;
    const iblKey = `${theme}_${tod}_${weather}`;
    if (this.lastIblKey !== iblKey) {
      this.lastIblKey = iblKey;
      this.iblMat.uniforms.uSkyZenith.value.copy(_cSkyZenith);
      this.iblMat.uniforms.uSkyMid.value.copy(_cSkyMid);
      this.iblMat.uniforms.uSkyHorizon.value.copy(_cSkyHorizon);
      this.iblMat.uniforms.uGroundBounce.value.copy(_cHemiGround);
      this.iblMat.uniforms.uSunDir.value.copy(this.sunDir);
      this.iblMat.uniforms.uSunColor.value.copy(_cKey);
      this.iblMat.uniforms.uSunGlow.value = sunGlow;
      this.iblMat.uniforms.uRimColor.value.copy(_cRim);
      if (!this.pmremGenerator) {
        this.pmremGenerator = new THREE.PMREMGenerator(refs.renderer);
        this.pmremGenerator.compileEquirectangularShader();
      }
      const nextRt = this.pmremGenerator.fromScene(this.iblScene, 0.035);
      this.envRenderTarget?.dispose();
      this.envRenderTarget = nextRt;
    }
    if (!(refs.scene.background instanceof THREE.Color)) {
      refs.scene.background = _cFog.clone();
    } else {
      refs.scene.background.copy(_cFog);
    }
    if (refs.floorMat) {
      refs.floorMat.color.copy(this.lookState.groundTint);
      refs.floorMat.roughness = this.lookState.groundRoughness;
      refs.floorMat.envMapIntensity = this.lookState.groundEnvIntensity;
      refs.floorMat.metalness = weather === "rain" || weather === "storm" ? 0.08 : 0.03;
    }
    this.baseFogDensity = 19e-4 * fogMult;
    this.outerGroundMat.uniforms.uFogDensity.value = this.baseFogDensity;
    if (refs.scene.fog instanceof THREE.FogExp2) {
      refs.scene.fog.color.copy(_cFog);
      refs.scene.fog.density = this.baseFogDensity;
    } else {
      refs.scene.fog = new THREE.FogExp2(_cFog.getHex(), this.baseFogDensity);
    }
    refs.hemiLight.color.copy(_cHemiSky);
    refs.hemiLight.groundColor.copy(_cHemiGround);
    this.baseHemiIntensity = todSpec.hemiIntensity * hemiMult;
    refs.hemiLight.intensity = this.baseHemiIntensity;
    refs.keyLight.color.copy(_cKey);
    this.baseKeyIntensity = todSpec.keyIntensity * keyMult;
    refs.keyLight.intensity = this.baseKeyIntensity;
    refs.rimLight.color.copy(_cRim);
    this.baseRimIntensity = todSpec.rimIntensity * rimMult;
    refs.rimLight.intensity = this.baseRimIntensity;
    refs.renderer.toneMappingExposure = exposure;
    this.rainMesh.visible = weather === "rain" || weather === "storm";
    this.rainMat.color.copy(_cSkyHorizon).lerp(_cWhite, 0.45);
    this.rainMat.opacity = weather === "storm" ? 0.5 : 0.38;
    this.snowMesh.visible = weather === "snow";
    this.snowMat.color.copy(_cSnowTint).lerp(_cSkyHorizon, 0.22);
    this.mistMesh.visible = weather === "mist" || weather === "rain" || weather === "storm";
    this.mistMat.color.copy(_cFog).lerp(_cSnowTint, 0.3);
    this.mistMat.opacity = weather === "mist" ? 0.12 : weather === "storm" ? 0.065 : 0.045;
  }
  getEnvironmentTexture() {
    return this.envRenderTarget ? this.envRenderTarget.texture : null;
  }
  getLookState() {
    return this.lookState;
  }
  getBaseFogDensity() {
    return this.baseFogDensity;
  }
  getSunLightOffset(out) {
    const dist = 24;
    return out.set(
      this.sunDir.x * dist,
      Math.max(8.5, this.sunDir.y * dist),
      this.sunDir.z * dist
    );
  }
  update(dt, elapsed, focusX, focusY, focusZ, windX, windZ, hemiLight, keyLight, rimLight) {
    this.skyMat.uniforms.uTime.value = elapsed;
    const windOff = this.skyMat.uniforms.uWindOffset.value;
    windOff.x += (0.25 + windX * 0.14) * dt;
    windOff.y += (0.14 + windZ * 0.14) * dt;
    if (this.activeWeather === "storm") {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1;
        this.lightningTimer = 2.6 + Math.random() * 5.2;
      }
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.8);
    } else {
      this.lightningFlash = 0;
    }
    const flicker = this.lightningFlash > 0.15 ? this.lightningFlash * (0.65 + 0.35 * Math.sin(elapsed * 58)) : this.lightningFlash;
    this.skyMat.uniforms.uLightningFlash.value = flicker;
    keyLight.intensity = this.baseKeyIntensity + flicker * 1.9;
    hemiLight.intensity = this.baseHemiIntensity + flicker * 0.85;
    if (rimLight) {
      rimLight.intensity = this.baseRimIntensity + flicker * 1.1;
    }
    const qualityScale = this.activeQuality === "low" ? 0.32 : this.activeQuality === "medium" ? 0.66 : 1;
    if (this.rainMesh.visible) {
      const count = Math.floor(
        (this.activeWeather === "storm" ? RAIN_MAX : RAIN_MAX * 0.72) * qualityScale
      );
      this.rainGeo.setDrawRange(0, count * 2);
      const speedY = this.activeWeather === "storm" ? 27 : 21;
      const tiltX = windX * (this.activeWeather === "storm" ? 0.28 : 0.16);
      const tiltZ = windZ * (this.activeWeather === "storm" ? 0.28 : 0.16);
      const baseFloorY = Math.max(-2, focusY - 8);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let lx = this.rainLocalPts[i3] + windX * 2.2 * dt;
        let ly = this.rainLocalPts[i3 + 1] - speedY * dt;
        let lz = this.rainLocalPts[i3 + 2] + windZ * 2.2 * dt;
        if (ly < 0) ly += 34;
        if (lx > 29) lx -= 58;
        else if (lx < -29) lx += 58;
        if (lz > 29) lz -= 58;
        else if (lz < -29) lz += 58;
        this.rainLocalPts[i3] = lx;
        this.rainLocalPts[i3 + 1] = ly;
        this.rainLocalPts[i3 + 2] = lz;
        const wx = focusX + lx;
        const wy = baseFloorY + ly;
        const wz = focusZ + lz;
        const i6 = i * 6;
        this.rainPositions[i6] = wx;
        this.rainPositions[i6 + 1] = wy;
        this.rainPositions[i6 + 2] = wz;
        this.rainPositions[i6 + 3] = wx - tiltX * 1.15;
        this.rainPositions[i6 + 4] = wy + 1.35;
        this.rainPositions[i6 + 5] = wz - tiltZ * 1.15;
      }
      this.rainPosAttr.needsUpdate = true;
    }
    if (this.snowMesh.visible) {
      const count = Math.floor(SNOW_MAX * qualityScale);
      this.snowGeo.setDrawRange(0, count);
      const baseFloorY = Math.max(-2, focusY - 6);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let sx = this.snowSeeds[i3] + windX * 0.65 * dt;
        let sy = this.snowSeeds[i3 + 1] - (2.1 + i % 5 * 0.38) * dt;
        let sz = this.snowSeeds[i3 + 2] + windZ * 0.65 * dt;
        if (sy < 0) sy += 32;
        if (sx > 29) sx -= 58;
        else if (sx < -29) sx += 58;
        if (sz > 29) sz -= 58;
        else if (sz < -29) sz += 58;
        this.snowSeeds[i3] = sx;
        this.snowSeeds[i3 + 1] = sy;
        this.snowSeeds[i3 + 2] = sz;
        const swayX = Math.sin(elapsed * 1.3 + i * 0.7) * 0.85;
        const swayZ = Math.cos(elapsed * 1.1 + i * 0.9) * 0.85;
        this.snowPositions[i3] = focusX + sx + swayX;
        this.snowPositions[i3 + 1] = baseFloorY + sy;
        this.snowPositions[i3 + 2] = focusZ + sz + swayZ;
      }
      this.snowPosAttr.needsUpdate = true;
    }
    if (this.mistMesh.visible) {
      const count = Math.floor(MIST_MAX * qualityScale);
      this.mistGeo.setDrawRange(0, count);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const bx = this.mistSeeds[i3];
        const by = this.mistSeeds[i3 + 1];
        const bz = this.mistSeeds[i3 + 2];
        const driftAngle = elapsed * 0.045 * (i % 2 === 0 ? 1 : -1) + i * 0.4;
        const cosA = Math.cos(driftAngle);
        const sinA = Math.sin(driftAngle);
        this.mistPositions[i3] = focusX * 0.35 + (bx * cosA - bz * sinA);
        this.mistPositions[i3 + 1] = by + Math.sin(elapsed * 0.5 + i) * 0.75 + focusY * 0.18;
        this.mistPositions[i3 + 2] = focusZ * 0.35 + (bx * sinA + bz * cosA);
      }
      this.mistPosAttr.needsUpdate = true;
    }
  }
  dispose() {
    this.skyGeo.dispose();
    this.skyMat.dispose();
    this.vistaGeo.dispose();
    this.vistaMat.dispose();
    this.outerGroundGeo.dispose();
    this.outerGroundMat.dispose();
    Object.keys(this.backdropTextures).forEach((k) => {
      this.backdropTextures[k].dispose();
    });
    this.particleTex.dispose();
    this.rainGeo.dispose();
    this.rainMat.dispose();
    this.snowGeo.dispose();
    this.snowMat.dispose();
    this.mistGeo.dispose();
    this.mistMat.dispose();
    this.iblGeo.dispose();
    this.iblMat.dispose();
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
  }
}
export {
  SkyAtmosphereController
};
