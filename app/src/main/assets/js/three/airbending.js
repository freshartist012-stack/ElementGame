var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
let _nextAirCombatId = 2e5;
const WIND_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
);
const WIND_BAND_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uStreaks;
  varying vec2 vUv;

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
    float x = vUv.x;
    float y = vUv.y;
    float t = uTime * uSpeed + uSeed * 5.7;

    float n = noise(vec2(x * 8.0 - t * 0.9, y * 4.5 + uSeed));
    float s1 = 0.5 + 0.5 * sin((x * uStreaks - t + n * 1.4) * 6.28318);
    float s2 = 0.5 + 0.5 * sin((x * (uStreaks * 1.7) - t * 1.45 - y * 2.2) * 6.28318);
    float streak = smoothstep(0.28, 0.95, mix(s1, s2, 0.45));

    float vFade = smoothstep(0.0, 0.22, y) * smoothstep(1.0, 0.72, y);
    float alpha = (0.14 + 0.86 * streak) * vFade * uOpacity;
    if (alpha < 0.015) discard;

    vec3 colCyan = vec3(0.68, 0.93, 1.0);
    vec3 colWhite = vec3(0.97, 0.995, 1.0);
    vec3 color = mix(colCyan, colWhite, streak * 0.75);

    gl_FragColor = vec4(color * alpha, alpha);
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
    float radiusCurve = mix(0.16, 1.15, pow(h, 1.85)) * uLayerScale;
    // Slight mushroom flare near the very top cloud anvil
    radiusCurve += smoothstep(0.75, 1.0, h) * 0.28 * uLayerScale;

    // Animated S-curve serpentine vortex sway along height
    float swayPhase = h * 4.4 - uTime * 5.8 + uSeed;
    float bendAmp = (0.04 + 0.14 * sin(h * 3.14159)) * (0.6 + 0.4 * uLayerScale);
    vec2 centerOffset = vec2(cos(swayPhase), sin(swayPhase * 0.87 + 1.1)) * bendAmp;

    // Turbulent helical ridges spiraling upward
    float ridge = sin(angle * 4.0 + h * 11.0 - uTime * 11.5 + uSeed * 3.0) * 0.065
                + cos(angle * 7.0 - h * 16.0 - uTime * 15.0) * 0.035;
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

    // Fast upward-twisting condensation bands
    float twistUvX = theta * 3.0 + h * 1.4 - uTime * 2.6 + uSeed;
    float cloudA = fbm(vec2(twistUvX * 3.4, h * 4.5 - uTime * 2.4));
    float cloudB = fbm(vec2(twistUvX * 6.2 - uTime * 1.2, h * 8.0 - uTime * 3.8 + 4.1));
    float mist = mix(cloudA, cloudB, 0.48);

    // Spiral condensation striations
    float striation = 0.5 + 0.5 * sin((theta * 5.0 + h * 3.2 - uTime * 3.1 + mist * 1.6) * 6.28318);
    float density = smoothstep(0.18, 0.88, mist * 0.82 + striation * 0.36);

    // Grazing Fresnel feathering so cone edges dissolve organically like real air/vapor
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float rimFade = pow(abs(dot(N, V)), 0.65);

    float vFade = smoothstep(0.0, 0.08, h) * smoothstep(1.0, 0.72, h);
    float alpha = density * (0.35 + 0.65 * rimFade) * vFade * uOpacity * uDensity;
    if (alpha < 0.015) discard;

    // Color transitions from earthy swirling dust at base to misty silver-cyan storm vapor above
    vec3 colDust = vec3(0.54, 0.56, 0.58);
    vec3 colMist = vec3(0.76, 0.88, 0.94);
    vec3 colHighlight = vec3(0.95, 0.99, 1.0);
    vec3 color = mix(colDust, colMist, smoothstep(0.05, 0.42, h));
    color = mix(color, colHighlight, smoothstep(0.55, 0.95, mist * 0.6 + striation * 0.4));

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.88));
  }
`
);
const AIR_CORE_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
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
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    float t = uTime * 5.5 + uSeed * 4.2;
    float swirl = noise(vec2(vUv.x * 10.0 - t, vUv.y * 6.0 + sin(t * 0.5)));
    float rim = pow(1.0 - ndotv, 1.65);
    float coreGlow = pow(ndotv, 2.2);

    float intensity = clamp(rim * 0.85 + coreGlow * 0.65 + swirl * 0.35, 0.0, 1.0);
    vec3 cEdge = vec3(0.58, 0.9, 1.0);
    vec3 cCenter = vec3(0.96, 0.995, 1.0);
    vec3 color = mix(cEdge, cCenter, clamp(coreGlow + swirl * 0.4, 0.0, 1.0));

    float alpha = intensity * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`
);
function createWindMaterial(seed, speed = 2.8, streaks = 3) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.7 },
    uSpeed: { value: speed },
    uStreaks: { value: streaks }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WIND_VERT,
    fragmentShader: WIND_BAND_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false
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
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  return { mat, uniforms };
}
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _tmpTornadoCenter = new THREE.Vector3();
class AirbendingSystem {
  constructor() {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "globalTime", 0);
    // Hand 1: Compressed Air Shot (charge between hands -> blazing fast small bullet)
    __publicField(this, "shotState", "idle");
    __publicField(this, "shotAge", 0);
    __publicField(this, "shotHeading", 0);
    __publicField(this, "shotId", 0);
    __publicField(this, "shotCharge", 0);
    __publicField(this, "shotChargeGroup", new THREE.Group());
    __publicField(this, "shotOrbMesh");
    __publicField(this, "shotOrbUniforms");
    __publicField(this, "shotRings", []);
    __publicField(this, "shotRingMat");
    __publicField(this, "bulletGroup", new THREE.Group());
    __publicField(this, "bulletCoreMesh");
    __publicField(this, "bulletCoreUniforms");
    __publicField(this, "bulletPos", new THREE.Vector3());
    __publicField(this, "bulletVel", new THREE.Vector3());
    __publicField(this, "bulletWakeTimer", 0);
    __publicField(this, "wakes", []);
    // Hand 2: Realistic Multi-Layer Volumetric Tornado with Vortex Suction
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
    __publicField(this, "tornadoWisps", []);
    __publicField(this, "tornadoCaptured", []);
    // Leg 1 slot: Surrounding Flowing Air Shield (follows character & redirects attacks)
    __publicField(this, "flowShieldActive", false);
    __publicField(this, "flowShieldAge", 0);
    __publicField(this, "flowShieldDuration", 3);
    __publicField(this, "flowShieldId", 0);
    __publicField(this, "flowShieldCharge", 0);
    __publicField(this, "flowShieldHp", 40);
    __publicField(this, "flowShieldGroup", new THREE.Group());
    __publicField(this, "flowBands", []);
    __publicField(this, "flowUniforms", []);
    // Leg 2 slot: Surrounding 360° Air Push (expands outward in all surrounding directions!)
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
    __publicField(this, "pushOuterWallUniforms");
    __publicField(this, "pushOuterWallMesh");
    __publicField(this, "pushGusts", []);
    // Ride slot: Aang's Spinning Air Scooter + Weightless Air Flight Aura
    __publicField(this, "scooterGroup", new THREE.Group());
    __publicField(this, "scooterSphereUniforms");
    __publicField(this, "scooterRings", []);
    __publicField(this, "scooterRingMat");
    __publicField(this, "scooterOuterBandUniforms");
    __publicField(this, "scooterBlend", 0);
    __publicField(this, "wasScooting", false);
    __publicField(this, "scooterPhase", 0);
    __publicField(this, "scooterRingTimer", 0);
    __publicField(this, "scooterWakeTimer", 0);
    __publicField(this, "flightGroup", new THREE.Group());
    __publicField(this, "flightBands", []);
    __publicField(this, "flightBandUniforms", []);
    __publicField(this, "flightBlend", 0);
    __publicField(this, "wasFlying", false);
    // Ground swirl rings
    __publicField(this, "rings", []);
    const orbGeo = new THREE.SphereGeometry(0.105, 16, 12);
    const chargeRingGeo = new THREE.TorusGeometry(0.24, 0.012, 8, 28);
    const bulletCoreGeo = new THREE.SphereGeometry(0.085, 14, 10);
    const shockConeGeo = new THREE.ConeGeometry(0.14, 0.34, 16, 1, true);
    shockConeGeo.rotateX(Math.PI / 2);
    shockConeGeo.translate(0, 0, -0.08);
    const wakeRingGeo = new THREE.RingGeometry(0.07, 0.13, 20);
    const tornadoShellGeo = new THREE.CylinderGeometry(1, 1, 3, 36, 26, true);
    tornadoShellGeo.translate(0, 1.5, 0);
    const skirtGeo = new THREE.CylinderGeometry(1.35, 0.52, 0.45, 32, 1, true);
    skirtGeo.translate(0, 0.22, 0);
    const wispGeo = new THREE.PlaneGeometry(0.22, 0.065);
    const flowBandGeo = new THREE.CylinderGeometry(1.12, 1.04, 0.42, 32, 1, true);
    const pushDomeGeo = new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const pushWallGeo = new THREE.CylinderGeometry(1.18, 0.85, 1.35, 40, 1, true);
    pushWallGeo.translate(0, 0.68, 0);
    const pushGustGeo = new THREE.PlaneGeometry(0.95, 0.42);
    const scooterSphereGeo = new THREE.SphereGeometry(0.33, 24, 18);
    const scooterBandGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.24, 28, 1, true);
    const scooterRingGeo = new THREE.TorusGeometry(0.36, 0.017, 8, 32);
    const floorRingGeo = new THREE.RingGeometry(0.32, 0.48, 32);
    floorRingGeo.rotateX(-Math.PI / 2);
    this.geometries.push(
      orbGeo,
      chargeRingGeo,
      bulletCoreGeo,
      shockConeGeo,
      wakeRingGeo,
      tornadoShellGeo,
      skirtGeo,
      wispGeo,
      flowBandGeo,
      pushDomeGeo,
      pushWallGeo,
      pushGustGeo,
      scooterSphereGeo,
      scooterBandGeo,
      scooterRingGeo,
      floorRingGeo
    );
    const { mat: shotOrbMat, uniforms: shotOrbUni } = createAirCoreMaterial(1.1);
    this.shotOrbUniforms = shotOrbUni;
    this.shotOrbMesh = new THREE.Mesh(orbGeo, shotOrbMat);
    this.shotChargeGroup.add(this.shotOrbMesh);
    this.shotRingMat = new THREE.MeshBasicMaterial({
      color: 12514047,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    for (let i = 0; i < 3; i++) {
      const rMesh = new THREE.Mesh(chargeRingGeo, this.shotRingMat);
      rMesh.rotation.set(i * 0.9, i * 1.1, 0);
      this.shotChargeGroup.add(rMesh);
      this.shotRings.push(rMesh);
    }
    this.shotChargeGroup.visible = false;
    this.group.add(this.shotChargeGroup);
    this.materials.push(shotOrbMat, this.shotRingMat);
    const { mat: bulletCoreMat, uniforms: bulletUni } = createAirCoreMaterial(2.4);
    const { mat: shockConeMat } = createWindMaterial(3.3, 6.5, 4);
    this.bulletCoreUniforms = bulletUni;
    this.bulletCoreMesh = new THREE.Mesh(bulletCoreGeo, bulletCoreMat);
    const shockCone = new THREE.Mesh(shockConeGeo, shockConeMat);
    this.bulletGroup.add(this.bulletCoreMesh, shockCone);
    this.bulletGroup.visible = false;
    this.group.add(this.bulletGroup);
    this.materials.push(bulletCoreMat, shockConeMat);
    for (let i = 0; i < 16; i++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: 14088191,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      this.materials.push(wMat);
      const mesh = new THREE.Mesh(wakeRingGeo, wMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.wakes.push({
        mesh,
        mat: wMat,
        active: false,
        age: 0,
        duration: 0.24,
        vel: new THREE.Vector3()
      });
    }
    const layers = [
      { seed: 1.2, scale: 0.42, density: 0.95 },
      { seed: 3.8, scale: 0.78, density: 0.82 },
      { seed: 7.4, scale: 1.18, density: 0.56 }
    ];
    for (let i = 0; i < layers.length; i++) {
      const cfg = layers[i];
      const { mat, uniforms } = createTornadoMaterial(cfg.seed, cfg.scale, cfg.density);
      this.materials.push(mat);
      this.tornadoLayerUniforms.push(uniforms);
      const shell = new THREE.Mesh(tornadoShellGeo, mat);
      this.tornadoGroup.add(shell);
    }
    const { mat: skirtMat, uniforms: skirtUni } = createWindMaterial(5.2, 5.4, 5);
    this.tornadoSkirtUniforms = skirtUni;
    this.materials.push(skirtMat);
    this.tornadoSkirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    this.tornadoGroup.add(this.tornadoSkirtMesh);
    for (let i = 0; i < 18; i++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 10463410 : 14218236,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      this.materials.push(wMat);
      const mesh = new THREE.Mesh(wispGeo, wMat);
      this.tornadoGroup.add(mesh);
      this.tornadoWisps.push({
        mesh,
        mat: wMat,
        angle: i / 18 * Math.PI * 2,
        heightFrac: i / 18 % 1,
        speed: 5.5 + i % 4 * 1.4,
        orbitScale: 0.85 + i % 3 * 0.22
      });
    }
    const capturedDebrisGeo = new THREE.DodecahedronGeometry(0.14, 0);
    this.geometries.push(capturedDebrisGeo);
    for (let i = 0; i < 14; i++) {
      const dMat = new THREE.MeshStandardMaterial({
        color: 9405040,
        roughness: 0.82,
        metalness: 0.08,
        emissive: 0,
        emissiveIntensity: 0.35,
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
        baseScale: 0.75 + i % 3 * 0.28
      });
    }
    this.tornadoGroup.visible = false;
    this.group.add(this.tornadoGroup);
    for (let i = 0; i < 5; i++) {
      const { mat, uniforms } = createWindMaterial(i * 1.9 + 0.5, 3.2 + i * 0.35, 3);
      this.materials.push(mat);
      this.flowUniforms.push(uniforms);
      const band = new THREE.Mesh(flowBandGeo, mat);
      band.position.y = 0.45 + i * 0.28;
      band.scale.setScalar(0.92 + i % 2 * 0.1);
      band.rotation.set((i - 2) * 0.14, i * 1.25, (i % 2 === 0 ? 1 : -1) * 0.16);
      this.flowShieldGroup.add(band);
      this.flowBands.push(band);
    }
    this.flowShieldGroup.visible = false;
    this.group.add(this.flowShieldGroup);
    const { mat: domeMat, uniforms: domeUni } = createAirCoreMaterial(4.7);
    const { mat: wallMat, uniforms: wallUni } = createWindMaterial(8.1, 6.2, 6);
    this.pushDomeUniforms = domeUni;
    this.pushOuterWallUniforms = wallUni;
    this.materials.push(domeMat, wallMat);
    this.pushDomeMesh = new THREE.Mesh(pushDomeGeo, domeMat);
    this.pushOuterWallMesh = new THREE.Mesh(pushWallGeo, wallMat);
    this.pushGroup.add(this.pushDomeMesh, this.pushOuterWallMesh);
    const gustCount = 10;
    for (let i = 0; i < gustCount; i++) {
      const angle = i / gustCount * Math.PI * 2;
      const { mat, uniforms } = createWindMaterial(i * 1.3 + 2, 5.5, 2.5);
      this.materials.push(mat);
      const mesh = new THREE.Mesh(pushGustGeo, mat);
      const tilt = (i % 2 === 0 ? 1 : -1) * 0.18;
      mesh.rotation.set(tilt, angle, 0, "YXZ");
      this.pushGroup.add(mesh);
      this.pushGusts.push({ mesh, uniforms, angle, tilt });
    }
    this.pushGroup.visible = false;
    this.group.add(this.pushGroup);
    const { mat: scCoreMat, uniforms: scCoreUni } = createAirCoreMaterial(3.1);
    const { mat: scBandMat, uniforms: scBandUni } = createWindMaterial(2.2, 6.2, 4);
    this.scooterSphereUniforms = scCoreUni;
    this.scooterOuterBandUniforms = scBandUni;
    this.scooterRingMat = new THREE.MeshBasicMaterial({
      color: 13694719,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.materials.push(scCoreMat, scBandMat, this.scooterRingMat);
    const scSphere = new THREE.Mesh(scooterSphereGeo, scCoreMat);
    const scBand = new THREE.Mesh(scooterBandGeo, scBandMat);
    this.scooterGroup.add(scSphere, scBand);
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(scooterRingGeo, this.scooterRingMat);
      ring.rotation.set(i * 0.52, i * 1.05, i * 0.41);
      ring.scale.setScalar(0.92 + i % 3 * 0.08);
      this.scooterGroup.add(ring);
      this.scooterRings.push(ring);
    }
    this.scooterGroup.visible = false;
    this.group.add(this.scooterGroup);
    for (let i = 0; i < 4; i++) {
      const { mat, uniforms } = createWindMaterial(i * 1.4 + 3.1, 4.4 + i * 0.5, 4);
      this.materials.push(mat);
      this.flightBandUniforms.push(uniforms);
      const band = new THREE.Mesh(flowBandGeo, mat);
      band.position.y = 0.35 + i * 0.32;
      band.scale.setScalar(0.68 + i % 2 * 0.16);
      band.rotation.set((i - 1.5) * 0.28, i * 1.4, (i % 2 === 0 ? 1 : -1) * 0.24);
      this.flightGroup.add(band);
      this.flightBands.push(band);
    }
    this.flightGroup.visible = false;
    this.group.add(this.flightGroup);
    for (let i = 0; i < 18; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 10283263,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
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
  spawnWake(x, y, z, heading) {
    let slot = null;
    for (let i = 0; i < this.wakes.length; i++) {
      if (!this.wakes[i].active) {
        slot = this.wakes[i];
        break;
      }
    }
    if (!slot) slot = this.wakes[0];
    slot.active = true;
    slot.age = 0;
    slot.duration = 0.24;
    slot.vel.set(0, 0.35, 0);
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, heading, 0);
    slot.mesh.scale.setScalar(0.8);
    slot.mesh.visible = true;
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
      slot = this.tornadoCaptured[Math.floor(Math.random() * this.tornadoCaptured.length)];
    }
    slot.active = true;
    slot.heightFrac = 0.14 + Math.random() * 0.45;
    slot.angle = Math.random() * Math.PI * 2;
    slot.spinSpeed = 9.5 + Math.random() * 6.5 + this.tornadoCharge * 4.5;
    slot.orbitScale = 0.92 + Math.random() * 0.36;
    slot.baseScale = THREE.MathUtils.clamp(scale, 0.65, 1.75);
    slot.mat.color.setHex(colorHex);
    slot.mat.emissive.setHex(colorHex === 9405040 ? 0 : colorHex);
    slot.mesh.visible = true;
  }
  getActiveTornadoInfo() {
    if (this.tornadoState !== "flying") return null;
    const cScale = 1 + this.tornadoCharge * 0.92;
    _tmpTornadoCenter.set(this.tornadoPos.x, this.tornadoPos.y + 1.25 * cScale, this.tornadoPos.z);
    return {
      active: true,
      pos: _tmpTornadoCenter,
      charge: this.tornadoCharge,
      suctionRadius: 3.4 + this.tornadoCharge * 3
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
      this.shotChargeGroup.position.set(charX + fwdX * 0.4, charY + 1.15, charZ + fwdZ * 0.4);
      this.shotChargeGroup.visible = false;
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
      this.spawnRing(charX, charZ, 0.15, 2.3 * (1 + c * 0.35), 0.62, charY + 0.02);
      this.spawnRing(this.tornadoPos.x, this.tornadoPos.z, 1.34, 3.8 * (1 + c * 0.6), 0.72, charY + 0.02);
    } else if (type === "leg1") {
      this.flowShieldActive = true;
      this.flowShieldAge = 0;
      this.flowShieldDuration = 3.8 + c * 1.2;
      this.flowShieldId = _nextAirCombatId++;
      this.flowShieldCharge = c;
      this.flowShieldHp = 38 + c * 42;
      this.flowShieldGroup.position.set(charX, charY, charZ);
      this.flowShieldGroup.visible = false;
      this.spawnRing(charX, charZ, 0.5, 2.8 * (1 + c * 0.3), 0.62, charY + 0.02);
    } else if (type === "leg2") {
      this.pushActive = true;
      this.pushAge = 0;
      this.pushId = _nextAirCombatId++;
      this.pushCharge = c;
      this.pushOrigin.set(charX, charY, charZ);
      this.pushGroup.position.set(charX, charY + 0.04, charZ);
      this.pushGroup.scale.setScalar(0.15);
      this.pushGroup.visible = false;
      this.spawnRing(charX, charZ, 0.2, 1.6, 0.42, charY + 0.03);
      this.spawnRing(charX, charZ, 0.58, 4.8 * (1 + c * 0.4), 0.66, charY + 0.03);
      this.spawnRing(charX, charZ, 0.68, 6.4 * (1 + c * 0.45), 0.8, charY + 0.03);
    }
  }
  updateAirScooter(active, isFlight, charX, charY, charZ, heading, speedMs, dt) {
    const scootActive = active && !isFlight;
    const flyActive = active && isFlight;
    if (scootActive && !this.wasScooting) {
      this.spawnRing(charX, charZ, 0, 2.2, 0.48);
    }
    if (flyActive && !this.wasFlying) {
      this.spawnRing(charX, charZ, 0, 2.8, 0.52);
    }
    this.wasScooting = scootActive;
    this.wasFlying = flyActive;
    this.scooterBlend = THREE.MathUtils.damp(this.scooterBlend, scootActive ? 1 : 0, scootActive ? 10 : 12, dt);
    this.flightBlend = THREE.MathUtils.damp(this.flightBlend, flyActive ? 1 : 0, flyActive ? 9 : 11, dt);
    const speedRatio = Math.min(1, speedMs / 8.5);
    this.scooterPhase += dt * (8.5 + speedMs * 2.5);
    if (this.flightBlend >= 0.02) {
      const fBob = Math.sin(this.scooterPhase * 0.3) * 0.045 * this.flightBlend;
      this.flightGroup.visible = true;
      this.flightGroup.position.set(charX, charY + fBob, charZ);
      this.flightGroup.scale.setScalar(0.6 + 0.4 * this.flightBlend);
      for (let i = 0; i < this.flightBands.length; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        this.flightBands[i].rotation.y += dir * dt * (3.2 + speedRatio * 4.5 + i * 0.6);
        this.flightBandUniforms[i].uTime.value = this.globalTime * (1.2 + speedRatio * 0.8);
        this.flightBandUniforms[i].uOpacity.value = 0.58 * this.flightBlend;
      }
      if (flyActive && speedMs > 1) {
        this.scooterWakeTimer += dt * (1.1 + speedRatio);
        if (this.scooterWakeTimer >= 0.14) {
          this.scooterWakeTimer = 0;
          const fwdX = Math.sin(heading);
          const fwdZ = Math.cos(heading);
          this.spawnWake(charX - fwdX * 0.45, charY + 0.9, charZ - fwdZ * 0.45, heading);
        }
      }
    } else {
      this.flightGroup.visible = false;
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
    this.scooterSphereUniforms.uTime.value = this.globalTime * (1.3 + speedRatio);
    this.scooterSphereUniforms.uOpacity.value = 0.84 * this.scooterBlend;
    this.scooterOuterBandUniforms.uTime.value = this.globalTime * (1.5 + speedRatio);
    this.scooterOuterBandUniforms.uOpacity.value = 0.7 * this.scooterBlend;
    this.scooterRingMat.opacity = 0.74 * this.scooterBlend;
    for (let i = 0; i < this.scooterRings.length; i++) {
      const r = this.scooterRings[i];
      r.rotation.x += dt * (9.5 + i * 2.4 + speedMs * 1.4);
      r.rotation.y += dt * (11.5 - i * 2 + speedMs * 1.6);
      r.rotation.z += dt * (6.8 + i * 1.5);
    }
    if (scootActive) {
      this.scooterRingTimer += dt * (1 + speedRatio * 1.2);
      if (this.scooterRingTimer >= 0.28) {
        this.scooterRingTimer = 0;
        this.spawnRing(charX, charZ, 0, 1.4 + speedRatio * 0.5, 0.4);
      }
      if (speedMs > 1.2) {
        this.scooterWakeTimer += dt * (1 + speedRatio);
        if (this.scooterWakeTimer >= 0.14) {
          this.scooterWakeTimer = 0;
          const fwdX = Math.sin(heading);
          const fwdZ = Math.cos(heading);
          this.spawnWake(charX - fwdX * 0.32, 0.34, charZ - fwdZ * 0.32, heading);
        }
      }
    }
    return scootActive ? scooterLift : 0;
  }
  update(dt, rig, charX, charZ, heading, aimTarget) {
    this.globalTime += dt;
    if (this.shotState === "charging") {
      this.shotAge += dt;
      this.shotHeading = heading;
      if (this.shotAge >= 0.15 && this.shotAge < 0.92) {
        this.shotChargeGroup.visible = true;
        rig.leftHandAnchor.getWorldPosition(_tmpVec);
        rig.rightHandAnchor.getWorldPosition(_tmpVec2);
        _tmpVec.lerp(_tmpVec2, 0.5);
        this.shotChargeGroup.position.copy(_tmpVec);
        const chargeP = Math.min(1, (this.shotAge - 0.15) / 0.74);
        const compressScale = THREE.MathUtils.lerp(1.55, 0.42, Math.pow(chargeP, 0.85));
        this.shotOrbMesh.scale.setScalar(THREE.MathUtils.lerp(0.4, 0.92, chargeP));
        this.shotOrbUniforms.uTime.value = this.globalTime * (1 + chargeP * 2);
        this.shotOrbUniforms.uOpacity.value = 0.55 + chargeP * 0.42;
        this.shotRingMat.opacity = 0.35 + chargeP * 0.55;
        for (let i = 0; i < this.shotRings.length; i++) {
          const r = this.shotRings[i];
          const s = compressScale * (0.82 + i * 0.16);
          r.scale.setScalar(s);
          r.rotation.x += dt * (4.5 + chargeP * 10 + i * 1.5);
          r.rotation.y += dt * (6 + chargeP * 11);
        }
      } else if (this.shotAge >= 0.92) {
        this.shotState = "flying";
        this.shotAge = 0;
        this.shotChargeGroup.visible = false;
        rig.rightHandAnchor.getWorldPosition(_tmpVec);
        const bSpd = 22.8 * (1 + this.shotCharge * 0.25);
        if (aimTarget) {
          const adx = aimTarget.x - _tmpVec.x;
          const ady = aimTarget.y - _tmpVec.y;
          const adz = aimTarget.z - _tmpVec.z;
          const dist = Math.hypot(adx, ady, adz);
          if (dist > 0.2) {
            this.shotHeading = Math.atan2(adx, adz);
            this.bulletPos.set(_tmpVec.x + adx / dist * 0.22, _tmpVec.y + ady / dist * 0.22, _tmpVec.z + adz / dist * 0.22);
            this.bulletVel.set(adx / dist * bSpd, ady / dist * bSpd, adz / dist * bSpd);
          } else {
            const fwdX = Math.sin(this.shotHeading);
            const fwdZ = Math.cos(this.shotHeading);
            this.bulletPos.set(_tmpVec.x + fwdX * 0.22, _tmpVec.y, _tmpVec.z + fwdZ * 0.22);
            this.bulletVel.set(fwdX * bSpd, 0.15, fwdZ * bSpd);
          }
        } else {
          const fwdX = Math.sin(this.shotHeading);
          const fwdZ = Math.cos(this.shotHeading);
          this.bulletPos.set(_tmpVec.x + fwdX * 0.22, _tmpVec.y, _tmpVec.z + fwdZ * 0.22);
          this.bulletVel.set(fwdX * bSpd, 0.15, fwdZ * bSpd);
        }
        this.bulletGroup.position.copy(this.bulletPos);
        this.bulletGroup.rotation.set(0, this.shotHeading, 0);
        this.bulletGroup.scale.setScalar(1 + this.shotCharge * 0.85);
        this.bulletGroup.visible = true;
        this.spawnWake(this.bulletPos.x, this.bulletPos.y, this.bulletPos.z, this.shotHeading);
        this.spawnRing(
          charX + Math.sin(this.shotHeading) * 0.5,
          charZ + Math.cos(this.shotHeading) * 0.5,
          0,
          1.5 * (1 + this.shotCharge * 0.4),
          0.42,
          Math.max(0.02, rig.pelvisPivot.position.y - 0.9)
        );
      }
    } else if (this.shotState === "flying") {
      this.shotAge += dt;
      const dur = 1.1;
      const p = Math.min(1, this.shotAge / dur);
      this.bulletPos.addScaledVector(this.bulletVel, dt);
      this.bulletGroup.position.copy(this.bulletPos);
      this.bulletCoreMesh.rotation.z += 16 * dt;
      this.bulletCoreUniforms.uTime.value = this.globalTime * 2.4;
      const fade = p > 0.75 ? Math.max(0.05, (1 - p) / 0.25) : 1;
      this.bulletCoreUniforms.uOpacity.value = 0.95 * fade;
      this.bulletWakeTimer += dt;
      if (this.bulletWakeTimer >= 0.042 && p < 0.85) {
        this.bulletWakeTimer = 0;
        this.spawnWake(this.bulletPos.x, this.bulletPos.y, this.bulletPos.z, this.shotHeading);
      }
      if (p >= 1) {
        this.shotState = "idle";
        this.bulletGroup.visible = false;
      }
    }
    for (let i = 0; i < this.wakes.length; i++) {
      const w = this.wakes[i];
      if (!w.active) continue;
      w.age += dt;
      const p = Math.min(1, w.age / w.duration);
      w.mesh.position.addScaledVector(w.vel, dt);
      w.mesh.scale.setScalar(0.85 + p * 2.4);
      w.mat.opacity = 0.65 * (1 - p);
      if (p >= 1) {
        w.active = false;
        w.mesh.visible = false;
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
        const cScale = 1 + this.tornadoCharge * 0.92;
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
          for (let i = 0; i < this.tornadoLayerUniforms.length; i++) {
            this.tornadoLayerUniforms[i].uTime.value = this.globalTime * (1 + this.tornadoCharge * 0.45);
            this.tornadoLayerUniforms[i].uOpacity.value = 0.92 * fade;
          }
          this.tornadoSkirtUniforms.uTime.value = this.globalTime * (1 + this.tornadoCharge * 0.45);
          this.tornadoSkirtUniforms.uOpacity.value = 0.65 * fade;
          this.tornadoSkirtMesh.rotation.y += dt * (11 + this.tornadoCharge * 6);
          for (let i = 0; i < this.tornadoWisps.length; i++) {
            const w = this.tornadoWisps[i];
            w.heightFrac = (w.heightFrac + dt * (0.54 + this.tornadoCharge * 0.28)) % 1;
            w.angle += dt * (w.speed + this.tornadoCharge * 3.4);
            const h = w.heightFrac * 2.85;
            const radius = THREE.MathUtils.lerp(0.24, 1.28, Math.pow(w.heightFrac, 1.85)) * w.orbitScale;
            w.mesh.position.set(Math.cos(w.angle) * radius, h, Math.sin(w.angle) * radius);
            w.mesh.rotation.set(0.18, -w.angle, 0.25);
            w.mat.opacity = 0.5 * fade * Math.sin(w.heightFrac * Math.PI);
          }
          for (let i = 0; i < this.tornadoCaptured.length; i++) {
            const d = this.tornadoCaptured[i];
            if (!d.active) continue;
            d.heightFrac = 0.1 + (d.heightFrac + dt * 0.34) % 0.84;
            d.angle += dt * d.spinSpeed;
            const h = d.heightFrac * 2.7;
            const rad = THREE.MathUtils.lerp(0.45, 1.48, Math.pow(d.heightFrac, 1.4)) * d.orbitScale;
            d.mesh.position.set(Math.cos(d.angle) * rad, h, Math.sin(d.angle) * rad);
            d.mesh.rotation.x += dt * d.tumbleSpeed;
            d.mesh.rotation.y += dt * d.spinSpeed * 0.7;
            d.mesh.scale.setScalar(d.baseScale * fade);
            d.mat.opacity = 0.92 * fade;
          }
        }
      }
    }
    if (this.flowShieldActive) {
      this.flowShieldAge += dt;
      if (this.flowShieldAge < 0.5) {
        this.flowShieldGroup.visible = false;
      } else {
        const t = this.flowShieldAge - 0.5;
        const dur = this.flowShieldDuration - 0.5;
        const p = Math.min(1, t / dur);
        const fadeIn = Math.min(1, t / 0.22);
        const fadeOut = p > 0.75 ? Math.max(0, (1 - p) / 0.25) : 1;
        const alpha = fadeIn * fadeOut;
        const charFeetY = Math.max(0, rig.pelvisPivot.position.y - 0.92);
        this.flowShieldGroup.visible = true;
        this.flowShieldGroup.position.set(charX, charFeetY, charZ);
        this.flowShieldGroup.scale.setScalar((0.5 + 0.5 * fadeIn) * (1 + this.flowShieldCharge * 0.25));
        for (let i = 0; i < this.flowBands.length; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          this.flowBands[i].rotation.y += dir * dt * (3.8 + i * 0.55);
          this.flowUniforms[i].uTime.value = this.globalTime;
          this.flowUniforms[i].uOpacity.value = 0.68 * alpha;
        }
        if (p >= 1) {
          this.flowShieldActive = false;
          this.flowShieldGroup.visible = false;
        }
      }
    }
    if (this.pushActive) {
      this.pushAge += dt;
      if (this.pushAge < this.pushDelay) {
        this.pushGroup.visible = false;
      } else {
        const t = this.pushAge - this.pushDelay;
        const p = Math.min(1, t / this.pushDuration);
        const ease = 1 - Math.pow(1 - p, 2.6);
        const fade = Math.pow(1 - p, 1.35);
        const pScale = 1 + this.pushCharge * 0.42;
        this.pushGroup.visible = true;
        this.pushGroup.position.set(this.pushOrigin.x, this.pushOrigin.y + 0.04, this.pushOrigin.z);
        this.pushGroup.scale.setScalar(pScale);
        const domeScale = 0.6 + ease * 5.2;
        this.pushDomeMesh.scale.set(domeScale, domeScale * 0.65, domeScale);
        this.pushDomeUniforms.uTime.value = this.globalTime * 2.5;
        this.pushDomeUniforms.uOpacity.value = 0.42 * fade;
        const wallRadius = 0.55 + ease * 4.8;
        this.pushOuterWallMesh.scale.set(wallRadius, 1.15 - p * 0.35, wallRadius);
        this.pushOuterWallUniforms.uTime.value = this.globalTime * 2;
        this.pushOuterWallUniforms.uOpacity.value = 0.72 * fade;
        const gustDist = 0.7 + ease * 5.1;
        for (let i = 0; i < this.pushGusts.length; i++) {
          const g = this.pushGusts[i];
          g.mesh.position.set(
            Math.sin(g.angle) * gustDist,
            0.55 + Math.sin(p * Math.PI) * 0.35,
            Math.cos(g.angle) * gustDist
          );
          g.mesh.scale.set(0.8 + ease * 1.4, 0.9 + (1 - p) * 0.4, 1);
          g.uniforms.uTime.value = this.globalTime;
          g.uniforms.uOpacity.value = 0.68 * fade;
        }
        if (p >= 1) {
          this.pushActive = false;
          this.pushGroup.visible = false;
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
      ring.mat.opacity = 0.45 * (1 - p);
      if (p >= 1) {
        ring.active = false;
        ring.mesh.visible = false;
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
        radius: 0.38 * (1 + this.shotCharge * 0.55),
        damage: 14 * (1 + this.shotCharge * 1.15),
        knockback: 10.5 * (1 + this.shotCharge * 0.9),
        launchVy: 2.6 + this.shotCharge * 3.8,
        strength: 22 * (1 + this.shotCharge * 1.2),
        causesKnockdown: this.shotCharge > 0.32
      });
    }
    if (this.tornadoState === "flying") {
      const cScale = 1 + this.tornadoCharge * 0.92;
      const torPos = this.tornadoPos.clone();
      torPos.y = this.tornadoPos.y + 1.25 * cScale;
      out.push({
        id: this.tornadoId,
        element: "air",
        attackType: "hand2",
        pos: torPos,
        vel: this.tornadoVel.clone(),
        radius: 1.18 * (1 + this.tornadoCharge * 0.65),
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
        const ease = 1 - Math.pow(1 - p, 2.6);
        const curRadius = (0.7 + ease * 4.8) * (1 + this.pushCharge * 0.42);
        const pCenter = this.pushOrigin.clone();
        pCenter.y = this.pushOrigin.y + 0.95;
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
      pos: this.flowShieldGroup.position.clone(),
      heading: 0,
      radius: 1.25 * (1 + this.flowShieldCharge * 0.25),
      height: 2.1,
      hp: this.flowShieldHp
    });
  }
  consumeOffense(id) {
    if (id === this.shotId && this.shotState === "flying") {
      this.spawnRing(this.bulletPos.x, this.bulletPos.z, 0, 1.8, 0.35, Math.max(0.03, this.bulletPos.y));
      this.shotState = "idle";
      this.bulletGroup.visible = false;
    } else if (id === this.tornadoId && this.tornadoState === "flying") {
      this.spawnRing(this.tornadoPos.x, this.tornadoPos.z, 0, 3, 0.45, Math.max(0.03, this.tornadoPos.y + 0.05));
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
      this.flowShieldGroup.position.x,
      this.flowShieldGroup.position.z,
      0,
      2.2,
      0.35,
      Math.max(0.03, this.flowShieldGroup.position.y + 0.05)
    );
    if (this.flowShieldHp <= 0) {
      this.flowShieldActive = false;
      this.flowShieldGroup.visible = false;
    }
  }
  clearAll() {
    this.shotState = "idle";
    this.shotChargeGroup.visible = false;
    this.bulletGroup.visible = false;
    this.tornadoState = "idle";
    this.tornadoGroup.visible = false;
    this.clearCapturedSwirl();
    this.flowShieldActive = false;
    this.flowShieldGroup.visible = false;
    this.pushActive = false;
    this.pushGroup.visible = false;
    this.scooterGroup.visible = false;
    this.scooterBlend = 0;
    this.wasScooting = false;
    this.flightGroup.visible = false;
    this.flightBlend = 0;
    this.wasFlying = false;
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
export {
  AirbendingSystem
};

================================================================================
