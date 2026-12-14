var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { seededRandom } from "../utils/rng.js";
const TRAP_COOLDOWN_SEC = 18;
const TRAP_ENERGY_COST = 45;
const TRAP_MAX_DURATION = 6.4;
const TRAP_CHARGE_BOLT_SEC = 1.38;
const TRAP_BREAK_PER_TAP = 0.155;
function getPostHitOpenDuration(el) {
  if (el === "earth") return 0.94;
  if (el === "water") return 0.78;
  if (el === "air") return 0.72;
  return 0.42;
}
const _tmpHeadPos = new THREE.Vector3();
const _tmpSrcPos = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _tmpSide = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, 1, 0);
const _tmpRedirectVel = new THREE.Vector3();
const _tmpStart = new THREE.Vector3();
const _tmpEnd = new THREE.Vector3();
const _tmpP0 = new THREE.Vector3();
const _tmpP1 = new THREE.Vector3();
const _tmpDelta = new THREE.Vector3();
const _tmpPerpA = new THREE.Vector3();
const _tmpPerpB = new THREE.Vector3();
const _tmpForkEnd = new THREE.Vector3();
function getTrapElementColor(el) {
  if (el === "fire") return 8246268;
  if (el === "water") return 3718648;
  if (el === "air") return 14742270;
  return 14251782;
}
function lightningRand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}
class JaggedLightningPool {
  constructor(maxSegments, geometries, materials) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "maxVerts");
    __publicField(this, "corePositions");
    __publicField(this, "glowPositions");
    __publicField(this, "coreGeo");
    __publicField(this, "glowGeo");
    __publicField(this, "coreLines");
    __publicField(this, "glowLines");
    __publicField(this, "cursorVert", 0);
    this.maxVerts = maxSegments * 2;
    this.corePositions = new Float32Array(this.maxVerts * 3);
    this.glowPositions = new Float32Array(this.maxVerts * 3);
    this.coreGeo = new THREE.BufferGeometry();
    this.coreGeo.setAttribute("position", new THREE.BufferAttribute(this.corePositions, 3));
    this.glowGeo = new THREE.BufferGeometry();
    this.glowGeo.setAttribute("position", new THREE.BufferAttribute(this.glowPositions, 3));
    geometries.push(this.coreGeo, this.glowGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 16317180,
      transparent: true,
      opacity: 0.98
    });
    const glowMat = new THREE.LineBasicMaterial({
      color: 3718648,
      transparent: true,
      opacity: 0.78
    });
    materials.push(coreMat, glowMat);
    this.coreLines = new THREE.LineSegments(this.coreGeo, coreMat);
    this.glowLines = new THREE.LineSegments(this.glowGeo, glowMat);
    this.coreLines.frustumCulled = false;
    this.glowLines.frustumCulled = false;
    this.group.add(this.glowLines, this.coreLines);
  }
  beginFrame() {
    this.cursorVert = 0;
  }
  pushSegment(ax, ay, az, bx, by, bz, glowScale) {
    if (this.cursorVert + 2 > this.maxVerts) return;
    const i = this.cursorVert * 3;
    this.corePositions[i] = ax;
    this.corePositions[i + 1] = ay;
    this.corePositions[i + 2] = az;
    this.corePositions[i + 3] = bx;
    this.corePositions[i + 4] = by;
    this.corePositions[i + 5] = bz;
    const gx = _tmpPerpA.x * 0.022 * glowScale;
    const gy = _tmpPerpA.y * 0.022 * glowScale + 0.014;
    const gz = _tmpPerpA.z * 0.022 * glowScale;
    this.glowPositions[i] = ax + gx;
    this.glowPositions[i + 1] = ay + gy;
    this.glowPositions[i + 2] = az + gz;
    this.glowPositions[i + 3] = bx - gx;
    this.glowPositions[i + 4] = by - gy;
    this.glowPositions[i + 5] = bz - gz;
    this.cursorVert += 2;
  }
  addBolt(start, end, segments, jitter, seed, addBranches) {
    _tmpDelta.subVectors(end, start);
    const len = _tmpDelta.length();
    if (len < 1e-4) return;
    _tmpDir.copy(_tmpDelta).divideScalar(len);
    if (Math.abs(_tmpDir.y) < 0.92) {
      _tmpPerpA.crossVectors(_tmpDir, _tmpUp).normalize();
    } else {
      _tmpPerpA.set(1, 0, 0).cross(_tmpDir).normalize();
    }
    _tmpPerpB.crossVectors(_tmpDir, _tmpPerpA).normalize();
    _tmpP0.copy(start);
    for (let s = 1; s <= segments; s++) {
      const frac = s / segments;
      const env = Math.sin(frac * Math.PI);
      _tmpP1.lerpVectors(start, end, frac);
      if (s < segments) {
        const nA = lightningRand(seed + s * 13.37);
        const nB = lightningRand(seed + s * 29.71);
        _tmpP1.addScaledVector(_tmpPerpA, nA * jitter * env);
        _tmpP1.addScaledVector(_tmpPerpB, nB * jitter * env);
      }
      this.pushSegment(_tmpP0.x, _tmpP0.y, _tmpP0.z, _tmpP1.x, _tmpP1.y, _tmpP1.z, 1);
      if (addBranches && s >= 2 && s <= segments - 1 && s % 2 === 0 && lightningRand(seed + s * 7.1) > -0.15) {
        const bDirSignA = lightningRand(seed + s * 41.3) >= 0 ? 1 : -1;
        const bDirSignB = lightningRand(seed + s * 53.9);
        const bLen = len * (0.28 + Math.abs(bDirSignB) * 0.22);
        _tmpForkEnd.copy(_tmpP1).addScaledVector(_tmpDir, bLen * 0.65).addScaledVector(_tmpPerpA, bDirSignA * bLen * 0.68).addScaledVector(_tmpPerpB, bDirSignB * bLen * 0.42);
        this.addSubFork(_tmpP1, _tmpForkEnd, 3, jitter * 0.65, seed + s * 97.1);
      }
      _tmpP0.copy(_tmpP1);
    }
  }
  addSubFork(start, end, segments, jitter, seed) {
    let prevX = start.x;
    let prevY = start.y;
    let prevZ = start.z;
    for (let s = 1; s <= segments; s++) {
      const frac = s / segments;
      const env = Math.sin(frac * Math.PI);
      const nx = THREE.MathUtils.lerp(start.x, end.x, frac) + (s < segments ? lightningRand(seed + s * 19.3) * jitter * env : 0);
      const ny = THREE.MathUtils.lerp(start.y, end.y, frac) + (s < segments ? lightningRand(seed + s * 31.1) * jitter * env * 0.7 : 0);
      const nz = THREE.MathUtils.lerp(start.z, end.z, frac) + (s < segments ? lightningRand(seed + s * 47.7) * jitter * env : 0);
      this.pushSegment(prevX, prevY, prevZ, nx, ny, nz, 0.75);
      prevX = nx;
      prevY = ny;
      prevZ = nz;
    }
  }
  commit() {
    this.coreGeo.setDrawRange(0, this.cursorVert);
    this.glowGeo.setDrawRange(0, this.cursorVert);
    this.coreGeo.attributes.position.needsUpdate = true;
    this.glowGeo.attributes.position.needsUpdate = true;
  }
}
class TrapSystem {
  constructor(isSoftwareGl) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    // Active state
    __publicField(this, "stage", "idle");
    __publicField(this, "casterSide", null);
    __publicField(this, "victimSide", null);
    __publicField(this, "casterSlot", -1);
    __publicField(this, "victimSlot", -1);
    __publicField(this, "victimIsAi", true);
    __publicField(this, "trapElement", "earth");
    __publicField(this, "stageElapsed", 0);
    __publicField(this, "postHitDuration", 0.85);
    __publicField(this, "breakProgress", 0);
    __publicField(this, "breakPulse", 0);
    __publicField(this, "breakTapCount", 0);
    __publicField(this, "cpuBreakTimer", 0);
    // Projectile state
    __publicField(this, "projPos", new THREE.Vector3());
    __publicField(this, "projVel", new THREE.Vector3());
    __publicField(this, "projRadius", 0.56);
    __publicField(this, "projAge", 0);
    __publicField(this, "projMaxAge", 1.65);
    __publicField(this, "projRedirected", false);
    // Water source surge ribbon state
    __publicField(this, "sourceSurgeActive", false);
    __publicField(this, "sourceSurgePos", new THREE.Vector3());
    __publicField(this, "sourceSurgeAge", 0);
    // Cooldowns per fighter (and per 4-fighter slot)
    __publicField(this, "playerCooldown", 0);
    __publicField(this, "enemyCooldown", 0);
    __publicField(this, "slotCooldowns", [0, 0, 0, 0]);
    // Initiation Projectile Visuals (Orb for Earth/Water/Air; Jagged Bolt for Fire)
    __publicField(this, "projGroup", new THREE.Group());
    __publicField(this, "projCoreMesh");
    __publicField(this, "projCoreMat");
    __publicField(this, "projRingMesh");
    __publicField(this, "projRingMat");
    __publicField(this, "fireCoreGlowMesh");
    // Water source stream orbs (normal aqua blue)
    __publicField(this, "srcStreamGroup", new THREE.Group());
    __publicField(this, "srcOrbs", []);
    __publicField(this, "srcOrbMat");
    // Real Procedural Jagged Forked Lightning Pool (Charge + Bolt + Electrocution Cage)
    __publicField(this, "lightningPool");
    // Water Bloodbending Ground Ripple (clean subtle aqua ripple — zero red!)
    __publicField(this, "waterRippleGroup", new THREE.Group());
    __publicField(this, "waterRippleMesh");
    __publicField(this, "waterRippleMat");
    // Earth Fissure Trap: Expanding ground fissure + 6 jagged crack lines + 4 rising/clamping slabs
    __publicField(this, "earthTrapGroup", new THREE.Group());
    __publicField(this, "earthFissureDisc");
    __publicField(this, "earthCrackLines");
    __publicField(this, "earthSlabs", []);
    // Pooled Earth Break-Free / Shatter Rock Debris (continues physics even after trap ends!)
    __publicField(this, "earthDebrisGroup", new THREE.Group());
    __publicField(this, "earthDebris", []);
    __publicField(this, "nextDebrisIdx", 0);
    // Air Suffocation Head Orb
    __publicField(this, "airTrapGroup", new THREE.Group());
    __publicField(this, "airOrbOuter");
    __publicField(this, "airOrbOuterMat");
    __publicField(this, "airOrbVacuumUniforms", {
      uTime: { value: 0 },
      uOpacity: { value: 1 }
    });
    __publicField(this, "airWindBands", []);
    __publicField(this, "airBandMat");
    __publicField(this, "airBandUniforms", {
      uTime: { value: 0 },
      uOpacity: { value: 1 }
    });
    // Pre-allocated cutscene camera vectors
    __publicField(this, "camFocusPos", new THREE.Vector3());
    __publicField(this, "camTargetPos", new THREE.Vector3());
    const trackGeo = (g) => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      this.materials.push(m);
      return m;
    };
    this.projCoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 16777215,
        emissive: 3718648,
        emissiveIntensity: 1.35,
        roughness: 0.2,
        transparent: true,
        opacity: 0.9
      })
    );
    this.projCoreMesh = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.32, 1)), this.projCoreMat);
    this.projRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 14742270,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      })
    );
    this.projRingMesh = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.055, 8, 24)), this.projRingMat);
    const fireGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 14743551,
        transparent: true,
        opacity: 0.9
      })
    );
    this.fireCoreGlowMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), fireGlowMat);
    this.projGroup.add(this.projCoreMesh, this.projRingMesh, this.fireCoreGlowMesh);
    this.projGroup.visible = false;
    this.group.add(this.projGroup);
    this.srcOrbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 3718648,
        emissive: 165063,
        emissiveIntensity: 0.65,
        roughness: 0.14,
        transparent: true,
        opacity: 0.88
      })
    );
    const orbGeo = trackGeo(new THREE.SphereGeometry(0.15, 10, 8));
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(orbGeo, this.srcOrbMat);
      this.srcOrbs.push(m);
      this.srcStreamGroup.add(m);
    }
    this.srcStreamGroup.visible = false;
    this.group.add(this.srcStreamGroup);
    this.lightningPool = new JaggedLightningPool(180, this.geometries, this.materials);
    this.lightningPool.group.visible = false;
    this.group.add(this.lightningPool.group);
    this.waterRippleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 3718648,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide
      })
    );
    const rippleGeo = trackGeo(new THREE.RingGeometry(0.55, 0.82, 28));
    rippleGeo.rotateX(-Math.PI / 2);
    this.waterRippleMesh = new THREE.Mesh(rippleGeo, this.waterRippleMat);
    this.waterRippleMesh.position.y = 0.03;
    this.waterRippleGroup.add(this.waterRippleMesh);
    this.waterRippleGroup.visible = false;
    this.group.add(this.waterRippleGroup);
    const fissureGeo = trackGeo(new THREE.CircleGeometry(1.32, 24));
    fissureGeo.rotateX(-Math.PI / 2);
    const fissureMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 1380621,
        transparent: true,
        opacity: 0.94
      })
    );
    this.earthFissureDisc = new THREE.Mesh(fissureGeo, fissureMat);
    this.earthFissureDisc.position.y = 0.024;
    this.earthTrapGroup.add(this.earthFissureDisc);
    const crackPts = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.22;
      const aMid = a + (i % 2 === 0 ? 0.14 : -0.14);
      const r1 = 0.45;
      const r2 = 1.25;
      const r3 = 2.05;
      crackPts.push(
        0,
        0.03,
        0,
        Math.cos(a) * r1,
        0.03,
        Math.sin(a) * r1,
        Math.cos(a) * r1,
        0.03,
        Math.sin(a) * r1,
        Math.cos(aMid) * r2,
        0.03,
        Math.sin(aMid) * r2,
        Math.cos(aMid) * r2,
        0.03,
        Math.sin(aMid) * r2,
        Math.cos(a - 0.08) * r3,
        0.03,
        Math.sin(a - 0.08) * r3
      );
    }
    const crackGeo = trackGeo(new THREE.BufferGeometry());
    crackGeo.setAttribute("position", new THREE.Float32BufferAttribute(crackPts, 3));
    const crackMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 723207,
        transparent: true,
        opacity: 0.95
      })
    );
    this.earthCrackLines = new THREE.LineSegments(crackGeo, crackMat);
    this.earthTrapGroup.add(this.earthCrackLines);
    const slabGeo = trackGeo(new THREE.DodecahedronGeometry(0.56, 0));
    slabGeo.scale(0.62, 1.9, 0.95);
    const slabMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 9203022,
        roughness: 0.9,
        metalness: 0.05,
        flatShading: true
      })
    );
    for (let i = 0; i < 4; i++) {
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.castShadow = !isSoftwareGl;
      slab.receiveShadow = true;
      this.earthSlabs.push(slab);
      this.earthTrapGroup.add(slab);
    }
    this.earthTrapGroup.visible = false;
    this.group.add(this.earthTrapGroup);
    const debrisGeo = trackGeo(new THREE.DodecahedronGeometry(0.22, 0));
    debrisGeo.scale(1.1, 0.78, 0.92);
    const debrisMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 9729365,
        roughness: 0.92,
        metalness: 0.04,
        flatShading: true
      })
    );
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(debrisGeo, debrisMat);
      mesh.visible = false;
      mesh.castShadow = !isSoftwareGl;
      this.earthDebrisGroup.add(mesh);
      this.earthDebris.push({
        mesh,
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        age: 0,
        maxAge: 1,
        baseScale: 1
      });
    }
    this.group.add(this.earthDebrisGroup);
    this.airOrbOuterMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: this.airOrbVacuumUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        vertexShader: `
          uniform float uTime;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;
          void main() {
            vLocalPos = position;
            float ripple = sin(position.y * 14.0 - uTime * 9.0 + position.x * 8.0) * 0.011
                         + cos(position.z * 12.0 + uTime * 7.5) * 0.008;
            vec3 displaced = position + normal * ripple;
            vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uOpacity;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;
          float hash3(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          float noise3(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
                  mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
              mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
                  mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
              f.z
            );
          }
          float fbm(vec3 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 3; i++) {
              v += a * noise3(p);
              p = p * 2.1 + vec3(1.7, -2.3, 0.9);
              a *= 0.5;
            }
            return v;
          }
          void main() {
            vec3 n = normalize(vNormalW);
            vec3 v = normalize(vViewDir);
            float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.35);
            float ang = atan(vLocalPos.z, vLocalPos.x);
            vec3 swirlCoord = vec3(
              vLocalPos.x * 5.2 + cos(ang + uTime * 5.4) * 1.1,
              vLocalPos.y * 6.8 - uTime * 2.2,
              vLocalPos.z * 5.2 + sin(ang + uTime * 5.4) * 1.1
            );
            float vapor = fbm(swirlCoord);
            float streak = smoothstep(0.42, 0.82, vapor);
            // Low-pressure desaturated vacuum core with subtle cool condensation rim
            vec3 coreCol = vec3(0.16, 0.22, 0.28);
            vec3 rimCol = mix(vec3(0.76, 0.84, 0.90), vec3(0.92, 0.96, 0.99), streak);
            vec3 col = mix(coreCol, rimCol, clamp(fresnel * 1.15 + streak * 0.38, 0.0, 1.0));
            float alpha = clamp((0.12 + fresnel * 0.52 + streak * 0.24) * uOpacity, 0.0, 0.78);
            gl_FragColor = vec4(col, alpha);
          }
        `
      })
    );
    this.airOrbOuter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.35, 24, 18)), this.airOrbOuterMat);
    this.airBandMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: this.airBandUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          float hash2(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float noise2(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash2(i);
            float b = hash2(i + vec2(1.0, 0.0));
            float c = hash2(i + vec2(0.0, 1.0));
            float d = hash2(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }
          void main() {
            float edgeFade = sin(vUv.x * 3.14159265);
            float n = noise2(vec2(vUv.x * 10.0 - uTime * 7.5, vUv.y * 4.0 + uTime * 2.0));
            float wisp = smoothstep(0.24, 0.88, n) * pow(edgeFade, 0.65);
            float rim = 1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir)));
            vec3 col = mix(vec3(0.74, 0.82, 0.88), vec3(0.95, 0.98, 1.0), wisp * 0.7 + rim * 0.25);
            float alpha = clamp(wisp * 0.56 * uOpacity, 0.0, 0.68);
            if (alpha < 0.015) discard;
            gl_FragColor = vec4(col, alpha);
          }
        `
      })
    );
    for (let i = 0; i < 4; i++) {
      const arcPts = [];
      const steps = 18;
      const rBase = 0.36 + i % 2 * 0.045;
      const span = Math.PI * (1.15 + i % 3 * 0.22);
      const yAmplitude = 0.16 + i % 2 * 0.06;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const a = u * span;
        const r = rBase + Math.sin(u * Math.PI) * 0.035;
        arcPts.push(new THREE.Vector3(
          Math.cos(a) * r,
          Math.sin(u * Math.PI * 1.4 - 0.7) * yAmplitude,
          Math.sin(a) * r
        ));
      }
      const arcCurve = new THREE.CatmullRomCurve3(arcPts);
      const arcGeo = trackGeo(new THREE.TubeGeometry(arcCurve, 20, 0.018 + i % 2 * 6e-3, 6, false));
      const band = new THREE.Mesh(arcGeo, this.airBandMat);
      this.airWindBands.push(band);
      this.airTrapGroup.add(band);
    }
    this.airTrapGroup.add(this.airOrbOuter);
    this.airTrapGroup.visible = false;
    this.group.add(this.airTrapGroup);
  }
  clear() {
    this.stage = "idle";
    this.casterSide = null;
    this.victimSide = null;
    this.casterSlot = -1;
    this.victimSlot = -1;
    this.victimIsAi = true;
    this.stageElapsed = 0;
    this.breakProgress = 0;
    this.breakPulse = 0;
    this.breakTapCount = 0;
    this.cpuBreakTimer = 0;
    this.projAge = 0;
    this.projRedirected = false;
    this.sourceSurgeActive = false;
    this.playerCooldown = 0;
    this.enemyCooldown = 0;
    this.slotCooldowns.fill(0);
    for (let i = 0; i < this.earthDebris.length; i++) {
      this.earthDebris[i].active = false;
      this.earthDebris[i].mesh.visible = false;
    }
    this.hideAllActiveVisuals();
  }
  hideAllActiveVisuals() {
    this.projGroup.visible = false;
    this.srcStreamGroup.visible = false;
    this.lightningPool.group.visible = false;
    this.waterRippleGroup.visible = false;
    this.earthTrapGroup.visible = false;
    this.airTrapGroup.visible = false;
  }
  spawnEarthRockDebris(centerPos, baseY, count, heavyShatter) {
    for (let c = 0; c < count; c++) {
      const chunk = this.earthDebris[this.nextDebrisIdx];
      this.nextDebrisIdx = (this.nextDebrisIdx + 1) % this.earthDebris.length;
      const angle = c / Math.max(1, count) * Math.PI * 2 + seededRandom() * 0.65;
      const rad = heavyShatter ? 0.55 + seededRandom() * 0.35 : 0.42 + seededRandom() * 0.2;
      const speedOut = heavyShatter ? 3.2 + seededRandom() * 3.4 : 2.1 + seededRandom() * 2.1;
      const speedUp = heavyShatter ? 3.8 + seededRandom() * 3.2 : 2.4 + seededRandom() * 2;
      chunk.active = true;
      chunk.age = 0;
      chunk.maxAge = heavyShatter ? 1.15 : 0.85;
      chunk.baseScale = heavyShatter ? 0.85 + seededRandom() * 0.7 : 0.52 + seededRandom() * 0.4;
      chunk.pos.set(
        centerPos.x + Math.cos(angle) * rad,
        baseY + (heavyShatter ? 0.35 + seededRandom() * 0.55 : 0.45 + seededRandom() * 0.35),
        centerPos.z + Math.sin(angle) * rad
      );
      chunk.vel.set(Math.cos(angle) * speedOut, speedUp, Math.sin(angle) * speedOut);
      chunk.rotVel.set(
        (seededRandom() - 0.5) * 14,
        (seededRandom() - 0.5) * 14,
        (seededRandom() - 0.5) * 14
      );
      chunk.mesh.visible = true;
      chunk.mesh.position.copy(chunk.pos);
      chunk.mesh.scale.setScalar(chunk.baseScale);
    }
  }
  updateEarthDebris(dt) {
    for (let i = 0; i < this.earthDebris.length; i++) {
      const d = this.earthDebris[i];
      if (!d.active) continue;
      d.age += dt;
      if (d.age >= d.maxAge) {
        d.active = false;
        d.mesh.visible = false;
        continue;
      }
      d.vel.y -= 14.5 * dt;
      d.pos.addScaledVector(d.vel, dt);
      if (d.pos.y < 0.08) {
        d.pos.y = 0.08;
        if (d.vel.y < -0.5) {
          d.vel.y = -d.vel.y * 0.32;
          d.vel.x *= 0.65;
          d.vel.z *= 0.65;
        } else {
          d.vel.y = 0;
          d.vel.x *= 0.82;
          d.vel.z *= 0.82;
        }
      }
      d.mesh.position.copy(d.pos);
      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      d.mesh.rotation.z += d.rotVel.z * dt;
      const fadeStart = d.maxAge * 0.68;
      const fade = d.age > fadeStart ? 1 - (d.age - fadeStart) / (d.maxAge - fadeStart) : 1;
      d.mesh.scale.setScalar(Math.max(0.01, d.baseScale * fade));
    }
  }
  getCooldown(side) {
    return side === "player" ? this.playerCooldown : this.enemyCooldown;
  }
  getSlotCooldown(slotIdx) {
    return this.slotCooldowns[slotIdx] ?? 0;
  }
  isActive() {
    return this.stage !== "idle";
  }
  getStage() {
    return this.stage;
  }
  getTrapElement() {
    return this.trapElement;
  }
  isFighterLocked(side) {
    return (this.stage === "post_hit_open" || this.stage === "trapped") && this.victimSide === side || (this.stage === "charging_bolt" || this.stage === "post_hit_open") && this.casterSide === side;
  }
  isSlotLocked(slotIdx) {
    return (this.stage === "post_hit_open" || this.stage === "trapped") && this.victimSlot === slotIdx || (this.stage === "charging_bolt" || this.stage === "post_hit_open") && this.casterSlot === slotIdx;
  }
  isVictimTrapped(side) {
    return this.stage === "trapped" && this.victimSide === side;
  }
  isSlotVictimTrapped(slotIdx) {
    return this.stage === "trapped" && this.victimSlot === slotIdx;
  }
  canStart(side, energy, isDuel, slotIdx) {
    if (this.stage !== "idle") return { ok: false };
    const cd = slotIdx !== void 0 ? this.getSlotCooldown(slotIdx) : this.getCooldown(side);
    if (cd > 0.05) return { ok: false, reason: `TRAP READY IN ${cd.toFixed(1)}S` };
    if (isDuel && energy < TRAP_ENERGY_COST) return { ok: false, reason: "LOW ENERGY!" };
    return { ok: true };
  }
  trigger(casterSide, caster, target, envWaterSys, vfx, isDuel, casterSlotIdx = casterSide === "player" ? 0 : 1, victimSlotIdx = casterSide === "player" ? 1 : 0, victimIsAi = casterSide === "player") {
    const chk = this.canStart(casterSide, caster.energy, isDuel, casterSlotIdx);
    if (!chk.ok) return { triggered: false, energySpent: 0, reason: chk.reason };
    this.casterSide = casterSide;
    this.victimSide = casterSide === "player" ? "enemy" : "player";
    this.casterSlot = casterSlotIdx;
    this.victimSlot = victimSlotIdx;
    this.victimIsAi = victimIsAi;
    this.trapElement = caster.element;
    this.stageElapsed = 0;
    this.breakProgress = 0;
    this.breakPulse = 0;
    this.breakTapCount = 0;
    this.cpuBreakTimer = 0.36;
    this.projRedirected = false;
    if (casterSide === "player") this.playerCooldown = TRAP_COOLDOWN_SEC;
    else this.enemyCooldown = TRAP_COOLDOWN_SEC;
    if (casterSlotIdx >= 0 && casterSlotIdx < 4) {
      this.slotCooldowns[casterSlotIdx] = TRAP_COOLDOWN_SEC;
    }
    if (caster.element === "fire") {
      this.stage = "charging_bolt";
      vfx.spawnShockRing(caster.pos.x, caster.airY + 0.9, caster.pos.z, 8246268, 2);
    } else {
      this.launchInitiationProjectile(caster, target, envWaterSys, vfx, isDuel);
    }
    return {
      triggered: true,
      energySpent: isDuel ? TRAP_ENERGY_COST : 0
    };
  }
  launchInitiationProjectile(caster, target, envWaterSys, vfx, isDuel) {
    this.stage = "projectile";
    this.projAge = 0;
    this.projRedirected = false;
    if (caster.element === "water") {
      envWaterSys.pullNearestSource(caster.pos.x, caster.pos.z, _tmpSrcPos);
      this.sourceSurgeActive = true;
      this.sourceSurgePos.copy(_tmpSrcPos);
      this.sourceSurgeAge = 0;
    } else {
      this.sourceSurgeActive = false;
    }
    const tx = isDuel ? target.pos.x : caster.pos.x + Math.sin(caster.heading) * 8;
    const tz = isDuel ? target.pos.z : caster.pos.z + Math.cos(caster.heading) * 8;
    const ty = isDuel ? target.airY + (caster.element === "earth" ? 0.42 : caster.element === "air" ? 1.48 : 1.02) : caster.airY + (caster.element === "earth" ? 0.32 : 1.12);
    const startY = caster.airY + (caster.element === "earth" ? 0.3 : 1.12);
    this.projPos.set(
      caster.pos.x + Math.sin(caster.heading) * 0.78,
      startY,
      caster.pos.z + Math.cos(caster.heading) * 0.78
    );
    _tmpDir.set(tx - this.projPos.x, ty - this.projPos.y, tz - this.projPos.z);
    if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
    _tmpDir.normalize();
    const speed = caster.element === "fire" ? 25 : caster.element === "air" ? 16.5 : caster.element === "water" ? 16.8 : 15.2;
    this.projVel.copy(_tmpDir).multiplyScalar(speed);
    this.projRadius = caster.element === "earth" ? 0.64 : caster.element === "fire" ? 0.52 : 0.58;
    this.projMaxAge = caster.element === "fire" ? 1.3 : 1.75;
    const fxColor = getTrapElementColor(caster.element);
    vfx.spawnStrikeBurst(this.projPos.x, this.projPos.y, this.projPos.z, _tmpDir.x, _tmpDir.y, _tmpDir.z, fxColor, 1.6);
  }
  tapBreakFree(side, vfx, victimPos, victimAirY) {
    if (this.stage !== "trapped" || this.victimSide !== side) return false;
    return this.applyBreakTap(vfx, victimPos, victimAirY);
  }
  tapSlotBreakFree(slotIdx, vfx, victimPos, victimAirY) {
    if (this.stage !== "trapped" || this.victimSlot !== slotIdx) return false;
    return this.applyBreakTap(vfx, victimPos, victimAirY);
  }
  applyBreakTap(vfx, victimPos, victimAirY) {
    this.breakProgress = Math.min(1, this.breakProgress + TRAP_BREAK_PER_TAP);
    this.breakPulse = 1;
    this.breakTapCount += 1;
    const fxHex = getTrapElementColor(this.trapElement);
    if (this.trapElement === "earth") {
      this.spawnEarthRockDebris(victimPos, victimAirY, 4, false);
    }
    vfx.spawnSparks(victimPos.x, victimAirY + 1.05, victimPos.z, fxHex, 6, 4.2);
    vfx.spawnShockRing(victimPos.x, victimAirY + 0.8, victimPos.z, 16777215, 1.25);
    return true;
  }
  update(dt, player, enemy, envWaterSys, playerWalls, enemyWalls, vfx, isDuel) {
    if (this.playerCooldown > 0) this.playerCooldown = Math.max(0, this.playerCooldown - dt);
    if (this.enemyCooldown > 0) this.enemyCooldown = Math.max(0, this.enemyCooldown - dt);
    for (let i = 0; i < 4; i++) {
      if (this.slotCooldowns[i] > 0) this.slotCooldowns[i] = Math.max(0, this.slotCooldowns[i] - dt);
    }
    this.updateEarthDebris(dt);
    const out = {
      stage: this.stage,
      casterSide: this.casterSide,
      victimSide: this.victimSide,
      casterSlot: this.casterSlot,
      victimSlot: this.victimSlot,
      trapElement: this.stage === "idle" ? null : this.trapElement,
      casterPoseProgress: 0,
      casterOpeningGround: false,
      victimHeld: false,
      victimTrapped: false,
      victimEntryBlend: 1,
      victimBreakPulse: this.breakPulse,
      victimBreakTapCount: this.breakTapCount,
      victimBreakProgress: this.breakProgress,
      victimHpDrain: 0,
      victimEnergyDrain: 0,
      victimReleaseKnockDirX: 0,
      victimReleaseKnockDirZ: 0,
      justBrokenFree: false,
      justTriggeredImpact: false,
      justExpired: false,
      bannerText: null,
      cameraShake: 0,
      hitStop: 0,
      cameraFocus: {
        active: false,
        focusPos: this.camFocusPos,
        camPos: this.camTargetPos,
        fov: 42
      }
    };
    if (this.stage === "idle" || !this.casterSide || !this.victimSide) {
      this.hideAllActiveVisuals();
      return out;
    }
    const caster = this.casterSide === "player" ? player : enemy;
    const victim = this.victimSide === "player" ? player : enemy;
    this.stageElapsed += dt;
    if ((this.stage === "charging_bolt" || this.stage === "projectile") && (caster.ko || caster.reaction === "knockdown" || caster.reaction === "launched")) {
      this.stage = "idle";
      this.casterSide = null;
      this.victimSide = null;
      this.casterSlot = -1;
      this.victimSlot = -1;
      this.hideAllActiveVisuals();
      out.stage = "idle";
      return out;
    }
    if (this.sourceSurgeActive) {
      this.sourceSurgeAge += dt;
      if (this.sourceSurgeAge >= 0.56) {
        this.sourceSurgeActive = false;
        this.srcStreamGroup.visible = false;
      } else {
        this.srcStreamGroup.visible = true;
        const p = this.sourceSurgeAge / 0.56;
        for (let i = 0; i < this.srcOrbs.length; i++) {
          const t = Math.max(0, Math.min(1, p * 1.25 - i * 0.08));
          const x = THREE.MathUtils.lerp(this.sourceSurgePos.x, caster.pos.x, t);
          const z = THREE.MathUtils.lerp(this.sourceSurgePos.z, caster.pos.z, t);
          const y = THREE.MathUtils.lerp(this.sourceSurgePos.y + 0.15, caster.airY + 1.15, t) + Math.sin(t * Math.PI) * 0.72;
          this.srcOrbs[i].position.set(x, y, z);
          this.srcOrbs[i].scale.setScalar(0.65 + Math.sin(t * Math.PI) * 0.55);
        }
      }
    } else {
      this.srcStreamGroup.visible = false;
    }
    if (this.stage === "charging_bolt") {
      const p = Math.min(1, this.stageElapsed / TRAP_CHARGE_BOLT_SEC);
      out.casterPoseProgress = p * 0.68;
      this.lightningPool.group.visible = true;
      this.lightningPool.beginFrame();
      caster.rig.leftHandAnchor.getWorldPosition(_tmpStart);
      caster.rig.rightHandAnchor.getWorldPosition(_tmpEnd);
      const tickSeed = Math.floor(this.stageElapsed * 28);
      this.lightningPool.addBolt(_tmpStart, _tmpEnd, 7, 0.24, tickSeed + 1, true);
      _tmpP0.set(caster.pos.x, caster.airY + 1.18, caster.pos.z);
      this.lightningPool.addBolt(_tmpStart, _tmpP0, 5, 0.18, tickSeed + 17, false);
      this.lightningPool.addBolt(_tmpEnd, _tmpP0, 5, 0.18, tickSeed + 31, false);
      this.lightningPool.commit();
      if (isDuel) {
        _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
        _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
        this.camFocusPos.set(caster.pos.x, caster.airY + 1.18, caster.pos.z);
        this.camTargetPos.set(
          caster.pos.x + _tmpDir.x * 2.55 + _tmpSide.x * 1.25,
          caster.airY + 1.15,
          caster.pos.z + _tmpDir.z * 2.55 + _tmpSide.z * 1.25
        );
        out.cameraFocus.active = true;
        out.cameraFocus.fov = 39;
      }
      if (this.stageElapsed >= TRAP_CHARGE_BOLT_SEC) {
        this.lightningPool.group.visible = false;
        this.launchInitiationProjectile(caster, victim, envWaterSys, vfx, isDuel);
        out.bannerText = "LIGHTNING STRIKE!";
        out.cameraShake = 0.16;
      }
      return out;
    }
    if (this.stage === "projectile") {
      this.projAge += dt;
      this.projPos.addScaledVector(this.projVel, dt);
      out.casterPoseProgress = Math.min(1, 0.68 + this.projAge / 0.5 * 0.32);
      const isBolt = this.trapElement === "fire";
      const fxColor = getTrapElementColor(this.trapElement);
      if (isBolt) {
        this.projGroup.visible = true;
        this.projGroup.position.copy(this.projPos);
        this.projCoreMesh.visible = false;
        this.projRingMesh.visible = false;
        this.fireCoreGlowMesh.visible = true;
        this.fireCoreGlowMesh.scale.setScalar(0.85 + Math.sin(this.projAge * 45) * 0.25);
        _tmpDir.copy(this.projVel).normalize();
        _tmpStart.copy(this.projPos).addScaledVector(_tmpDir, -1.95);
        _tmpEnd.copy(this.projPos).addScaledVector(_tmpDir, 0.35);
        this.lightningPool.group.visible = true;
        this.lightningPool.beginFrame();
        const seed = Math.floor(this.projAge * 36);
        this.lightningPool.addBolt(_tmpStart, _tmpEnd, 9, 0.28, seed + 5, true);
        this.lightningPool.addBolt(_tmpStart, _tmpEnd, 8, 0.22, seed + 53, true);
        this.lightningPool.commit();
      } else {
        this.lightningPool.group.visible = false;
        this.projGroup.visible = true;
        this.projGroup.position.copy(this.projPos);
        this.projCoreMesh.visible = true;
        this.projRingMesh.visible = true;
        this.fireCoreGlowMesh.visible = false;
        this.projCoreMat.color.setHex(fxColor);
        this.projCoreMat.emissive.setHex(fxColor);
        this.projRingMat.color.setHex(fxColor);
        this.projCoreMesh.rotation.set(this.projAge * 7, this.projAge * 10, 0);
        this.projRingMesh.rotation.set(Math.PI * 0.5, this.projAge * 11, this.projAge * 5);
      }
      if (!isDuel) {
        if (this.projAge >= 0.95) {
          vfx.spawnShockRing(this.projPos.x, Math.max(0.2, this.projPos.y), this.projPos.z, fxColor, 2.2);
          this.stage = "idle";
          this.hideAllActiveVisuals();
          out.stage = "idle";
        }
        return out;
      }
      const targetSideIsPlayer = this.projRedirected ? this.casterSide === "player" : this.victimSide === "player";
      const activeWalls = targetSideIsPlayer ? playerWalls : enemyWalls;
      for (let i = 0; i < activeWalls.length; i++) {
        const w = activeWalls[i];
        if (this.trapElement === "fire" && w.kind !== "solid") continue;
        const dx = this.projPos.x - w.pos.x;
        const dz = this.projPos.z - w.pos.z;
        const hitR = w.radius + this.projRadius;
        if (dx * dx + dz * dz <= hitR * hitR && this.projPos.y <= w.pos.y + w.height + 0.55) {
          if (w.kind === "water_redirect" || w.kind === "air_redirect") {
            if (!this.projRedirected) {
              this.projRedirected = true;
              const spd = this.projVel.length();
              const len = Math.max(0.05, Math.hypot(dx, dz));
              const rx = dx / len;
              const rz = dz / len;
              _tmpRedirectVel.set((rx * 0.6 - rz * 0.8) * spd, 0.5, (rz * 0.6 + rx * 0.8) * spd);
              this.projVel.copy(_tmpRedirectVel);
              vfx.spawnShockRing(this.projPos.x, this.projPos.y, this.projPos.z, w.kind === "water_redirect" ? 3718648 : 14742270, 2.1);
              out.bannerText = "TRAP DEFLECTED!";
              out.cameraShake = 0.14;
              return out;
            }
          } else {
            vfx.spawnShockRing(this.projPos.x, this.projPos.y, this.projPos.z, fxColor, 2.4);
            vfx.spawnSparks(this.projPos.x, this.projPos.y, this.projPos.z, fxColor, 10, 4.8);
            this.stage = "idle";
            this.hideAllActiveVisuals();
            out.stage = "idle";
            out.bannerText = "TRAP BLOCKED!";
            out.cameraShake = 0.16;
            return out;
          }
        }
      }
      const activeTarget = this.projRedirected ? caster : victim;
      if (!activeTarget.ko && activeTarget.invulnAge <= 0 && activeTarget.reaction !== "knockdown") {
        const dx = activeTarget.pos.x - this.projPos.x;
        const dy = activeTarget.airY + 0.98 - this.projPos.y;
        const dz = activeTarget.pos.z - this.projPos.z;
        const hitR = this.projRadius + 0.44;
        if (dx * dx + dy * dy * 0.55 + dz * dz <= hitR * hitR) {
          if (this.projRedirected) {
            vfx.spawnShockRing(this.projPos.x, this.projPos.y, this.projPos.z, fxColor, 2.2);
            this.stage = "idle";
            this.hideAllActiveVisuals();
            out.stage = "idle";
            return out;
          }
          this.stage = "post_hit_open";
          this.stageElapsed = 0;
          this.postHitDuration = getPostHitOpenDuration(this.trapElement);
          this.breakProgress = 0;
          this.breakPulse = 0;
          this.breakTapCount = 0;
          this.cpuBreakTimer = 0.38;
          this.projGroup.visible = false;
          this.lightningPool.group.visible = false;
          vfx.spawnShockRing(victim.pos.x, victim.airY + 0.72, victim.pos.z, fxColor, 2.4);
          vfx.spawnSparks(victim.pos.x, victim.airY + 0.85, victim.pos.z, fxColor, 12, 4.8);
          out.stage = "post_hit_open";
          out.victimHeld = true;
          out.victimEntryBlend = 0;
          out.victimHpDrain = victim.ko ? 0 : 9;
          out.casterOpeningGround = this.trapElement === "earth";
          out.justTriggeredImpact = true;
          out.hitStop = 0.065;
          out.cameraShake = 0.24;
          out.bannerText = this.trapElement === "earth" ? "EARTH FISSURE TRAP!" : this.trapElement === "water" ? "BLOODBENDING GRIP!" : this.trapElement === "fire" ? "ELECTROCUTION!" : "AIR SUFFOCATION!";
          return out;
        }
      }
      if (this.projAge >= this.projMaxAge) {
        this.stage = "idle";
        this.hideAllActiveVisuals();
        out.stage = "idle";
        out.bannerText = isBolt ? "LIGHTNING DODGED!" : null;
      }
      return out;
    }
    this.projGroup.visible = false;
    if (this.stage === "post_hit_open") {
      const openP = Math.min(1, this.stageElapsed / Math.max(0.1, this.postHitDuration));
      out.victimHeld = true;
      out.victimTrapped = false;
      out.victimEntryBlend = THREE.MathUtils.smoothstep(openP, 0.05, 0.95);
      out.casterPoseProgress = openP;
      out.casterOpeningGround = this.trapElement === "earth";
      this.renderElementTrapVisuals(caster, victim, openP, true);
      if (isDuel) {
        _tmpDir.subVectors(victim.pos, caster.pos);
        _tmpDir.y = 0;
        if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
        _tmpDir.normalize();
        _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
        if (this.trapElement === "earth") {
          const midWeight = THREE.MathUtils.smoothstep(openP, 0.15, 0.85);
          this.camFocusPos.lerpVectors(
            _tmpStart.set(caster.pos.x, caster.airY + 0.95, caster.pos.z),
            _tmpEnd.set(victim.pos.x, victim.airY + 0.65, victim.pos.z),
            midWeight * 0.72
          );
          const camMidX = (caster.pos.x + victim.pos.x) * 0.5;
          const camMidZ = (caster.pos.z + victim.pos.z) * 0.5;
          this.camTargetPos.set(
            camMidX + _tmpSide.x * 4.2 - _tmpDir.x * 1.4,
            Math.max(1.2, Math.max(caster.airY, victim.airY) + 1.55),
            camMidZ + _tmpSide.z * 4.2 - _tmpDir.z * 1.4
          );
          out.cameraFocus.active = true;
          out.cameraFocus.fov = 42;
        } else {
          const fy = this.trapElement === "water" ? victim.airY + 0.9 + openP * 0.5 : this.trapElement === "air" ? victim.airY + 1.45 : victim.airY + 0.95;
          this.camFocusPos.set(victim.pos.x, fy, victim.pos.z);
          this.camTargetPos.set(
            victim.pos.x - _tmpDir.x * 2.8 + _tmpSide.x * 1.85,
            Math.max(0.85, fy + 0.18),
            victim.pos.z - _tmpDir.z * 2.8 + _tmpSide.z * 1.85
          );
          out.cameraFocus.active = true;
          out.cameraFocus.fov = 40;
        }
      }
      if (this.stageElapsed >= this.postHitDuration) {
        this.stage = "trapped";
        this.stageElapsed = 0;
        out.stage = "trapped";
        out.victimTrapped = true;
        out.victimEntryBlend = 1;
        out.casterOpeningGround = false;
        if (this.trapElement === "earth") {
          this.spawnEarthRockDebris(victim.pos, victim.airY, 5, false);
          out.cameraShake = 0.22;
        }
      }
      return out;
    }
    if (this.stage === "trapped") {
      out.victimHeld = true;
      out.victimTrapped = true;
      out.victimEntryBlend = 1;
      out.casterPoseProgress = 0.72 + Math.sin(this.stageElapsed * 3.6) * 0.1;
      if (this.breakPulse > 0) {
        this.breakPulse = Math.max(0, this.breakPulse - dt * 2.9);
      }
      if (this.victimIsAi && !victim.ko) {
        this.cpuBreakTimer -= dt;
        if (this.cpuBreakTimer <= 0) {
          this.cpuBreakTimer = 0.42 + seededRandom() * 0.18;
          this.tapBreakFree(this.victimSide, vfx, victim.pos, victim.airY);
        }
      }
      out.victimBreakPulse = this.breakPulse;
      out.victimBreakTapCount = this.breakTapCount;
      out.victimBreakProgress = this.breakProgress;
      out.victimHpDrain = 11.8 * dt;
      if (this.trapElement === "water") {
        out.victimEnergyDrain = 18 * dt;
      } else if (this.trapElement === "air") {
        out.victimEnergyDrain = 8 * dt;
      } else {
        out.victimEnergyDrain = 4.5 * dt;
      }
      this.renderElementTrapVisuals(caster, victim, 1, false);
      if (isDuel) {
        _tmpDir.subVectors(victim.pos, caster.pos);
        _tmpDir.y = 0;
        if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
        _tmpDir.normalize();
        _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
        const targetFocusY = this.trapElement === "air" ? victim.airY + 1.48 : this.trapElement === "water" ? victim.airY + 1.38 : victim.airY + 0.94;
        const orbitAngle = Math.sin(this.stageElapsed * 0.62) * 0.35;
        const camSide = 1.85 + orbitAngle * 0.85;
        const camBack = this.trapElement === "air" ? 2.25 : 2.75;
        this.camFocusPos.set(victim.pos.x, targetFocusY, victim.pos.z);
        this.camTargetPos.set(
          victim.pos.x - _tmpDir.x * camBack + _tmpSide.x * camSide,
          Math.max(0.75, targetFocusY + (this.trapElement === "earth" ? 0.34 : 0.16)),
          victim.pos.z - _tmpDir.z * camBack + _tmpSide.z * camSide
        );
        out.cameraFocus.active = true;
        out.cameraFocus.fov = this.trapElement === "air" ? 37 : 41;
      }
      const broken = this.breakProgress >= 1;
      const expired = this.stageElapsed >= TRAP_MAX_DURATION || victim.ko;
      if (broken || expired) {
        const fxHex = getTrapElementColor(this.trapElement);
        if (this.trapElement === "earth") {
          this.spawnEarthRockDebris(victim.pos, victim.airY, 16, true);
        }
        vfx.spawnShockRing(victim.pos.x, victim.airY + 0.9, victim.pos.z, broken ? 16777215 : fxHex, 3.1);
        vfx.spawnSparks(victim.pos.x, victim.airY + 1, victim.pos.z, broken ? 16777215 : fxHex, 18, 6.2);
        _tmpDir.subVectors(victim.pos, caster.pos);
        _tmpDir.y = 0;
        if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
        _tmpDir.normalize();
        out.victimReleaseKnockDirX = _tmpDir.x;
        out.victimReleaseKnockDirZ = _tmpDir.z;
        out.justBrokenFree = broken && !victim.ko;
        out.justExpired = expired;
        if (!victim.ko) {
          out.victimHpDrain += broken ? 7.5 : 10.5;
        }
        out.cameraShake = broken ? 0.28 : 0.22;
        if (broken && !victim.ko) {
          out.bannerText = "BROKE FREE!";
        }
        this.stage = "idle";
        this.casterSide = null;
        this.victimSide = null;
        this.casterSlot = -1;
        this.victimSlot = -1;
        this.hideAllActiveVisuals();
        out.stage = "idle";
        out.victimHeld = false;
        out.victimTrapped = false;
      }
    }
    return out;
  }
  renderElementTrapVisuals(_caster, victim, openFrac, isOpening) {
    this.earthTrapGroup.visible = this.trapElement === "earth";
    this.waterRippleGroup.visible = this.trapElement === "water";
    this.lightningPool.group.visible = this.trapElement === "fire";
    this.airTrapGroup.visible = this.trapElement === "air";
    if (this.trapElement === "earth") {
      this.earthTrapGroup.position.set(victim.pos.x, victim.airY, victim.pos.z);
      const fissureScale = isOpening ? THREE.MathUtils.smoothstep(openFrac, 0.05, 0.65) : 1;
      const crackScale = isOpening ? THREE.MathUtils.smoothstep(openFrac, 0, 0.72) : 1;
      this.earthFissureDisc.scale.setScalar(Math.max(0.05, fissureScale));
      this.earthCrackLines.scale.setScalar(Math.max(0.05, crackScale));
      const slabRise = isOpening ? THREE.MathUtils.smoothstep(openFrac, 0.34, 0.96) : 1;
      const crackApart = this.breakProgress * 0.36;
      const jitter = this.breakPulse * 0.07 * Math.sin(this.stageElapsed * 38);
      for (let i = 0; i < this.earthSlabs.length; i++) {
        const a = i / 4 * Math.PI * 2 + 0.45;
        const r = THREE.MathUtils.lerp(1.22, 0.45, slabRise) + crackApart + jitter;
        const y = THREE.MathUtils.lerp(-0.92, 0.52, slabRise);
        const slab = this.earthSlabs[i];
        slab.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        slab.rotation.set(
          Math.sin(a) * (0.28 + crackApart * 0.6),
          -a,
          Math.cos(a) * (0.28 + crackApart * 0.6)
        );
      }
    } else if (this.trapElement === "water") {
      this.waterRippleGroup.position.set(victim.pos.x, victim.airY, victim.pos.z);
      const pulse = 0.95 + Math.sin(this.stageElapsed * 3.5) * 0.14;
      this.waterRippleMesh.scale.setScalar(pulse * Math.max(0.2, openFrac));
      this.waterRippleMat.opacity = 0.28 * Math.min(1, openFrac * 1.4);
    } else if (this.trapElement === "fire") {
      this.lightningPool.beginFrame();
      const seed = Math.floor(this.stageElapsed * 28);
      const vx = victim.pos.x;
      const vy = victim.airY;
      const vz = victim.pos.z;
      const boltCount = isOpening ? 3 : 6;
      for (let i = 0; i < boltCount; i++) {
        const angA = i / boltCount * Math.PI * 2 + this.stageElapsed * 2.4;
        const angB = angA + 1.35;
        const rBot = 0.52;
        const rTop = 0.38;
        _tmpStart.set(vx + Math.cos(angA) * rBot, vy + 0.12, vz + Math.sin(angA) * rBot);
        _tmpEnd.set(vx + Math.cos(angB) * rTop, vy + 1.65, vz + Math.sin(angB) * rTop);
        this.lightningPool.addBolt(_tmpStart, _tmpEnd, 6, 0.26, seed + i * 37, i < 3);
      }
      victim.rig.leftShoulderPivot.getWorldPosition(_tmpStart);
      victim.rig.rightShoulderPivot.getWorldPosition(_tmpEnd);
      this.lightningPool.addBolt(_tmpStart, _tmpEnd, 4, 0.16, seed + 199, false);
      this.lightningPool.commit();
    } else {
      victim.rig.headPivot.getWorldPosition(_tmpHeadPos);
      this.airTrapGroup.position.set(_tmpHeadPos.x, _tmpHeadPos.y + 0.08, _tmpHeadPos.z);
      this.airOrbVacuumUniforms.uTime.value = this.stageElapsed;
      this.airBandUniforms.uTime.value = this.stageElapsed;
      const orbFade = isOpening ? Math.min(1, openFrac * 1.4) : 1;
      this.airOrbVacuumUniforms.uOpacity.value = orbFade;
      this.airBandUniforms.uOpacity.value = orbFade;
      this.airOrbOuter.rotation.y += 0.045;
      const squeeze = isOpening ? 0.35 + openFrac * 0.65 : 1 - Math.min(0.18, this.stageElapsed * 0.04) + this.breakPulse * 0.14;
      this.airTrapGroup.scale.setScalar(squeeze);
      for (let i = 0; i < this.airWindBands.length; i++) {
        const b = this.airWindBands[i];
        const tighten = 1 - Math.min(0.14, this.stageElapsed * 0.025);
        b.scale.setScalar(tighten);
        b.rotation.set(
          0.48 * i + Math.sin(this.stageElapsed * 4.2 + i * 1.3) * 0.34,
          this.stageElapsed * (6.8 + i * 1.9) + i * 1.57,
          0.36 * (i % 2 === 0 ? 1 : -1)
        );
      }
    }
  }
  getTrapWorldSpatial(out, casterPos, casterAirY, victimPos, victimAirY) {
    if (this.stage === "idle") return false;
    if (this.stage === "charging_bolt") {
      out.x = casterPos.x;
      out.y = casterAirY + 1.25;
      out.z = casterPos.z;
      out.vx = 0;
      out.vy = 0;
      out.vz = 0;
      return true;
    }
    if (this.stage === "projectile") {
      out.x = this.projPos.x;
      out.y = this.projPos.y;
      out.z = this.projPos.z;
      out.vx = this.projVel.x;
      out.vy = this.projVel.y;
      out.vz = this.projVel.z;
      return true;
    }
    out.x = victimPos.x;
    out.y = victimAirY + 1.1;
    out.z = victimPos.z;
    out.vx = 0;
    out.vy = 0;
    out.vz = 0;
    return true;
  }
  triggerJoinerVisual(casterSlotIdx, victimSlotIdx, caster, target, envWaterSys, vfx) {
    this.casterSide = casterSlotIdx === 0 ? "player" : "enemy";
    this.victimSide = victimSlotIdx === 0 ? "player" : "enemy";
    this.casterSlot = casterSlotIdx;
    this.victimSlot = victimSlotIdx;
    this.trapElement = caster.element;
    this.stageElapsed = 0;
    this.breakProgress = 0;
    this.breakPulse = 0;
    this.breakTapCount = 0;
    this.projRedirected = false;
    if (caster.element === "fire") {
      this.stage = "charging_bolt";
      vfx.spawnShockRing(caster.pos.x, caster.airY + 0.9, caster.pos.z, 8246268, 2);
    } else {
      this.launchInitiationProjectile(caster, target, envWaterSys, vfx, true);
    }
  }
  triggerJoinerBolt(caster, target, envWaterSys, vfx) {
    this.lightningPool.group.visible = false;
    this.launchInitiationProjectile(caster, target, envWaterSys, vfx, true);
  }
  applyJoinerImpact(casterSlotIdx, victimSlotIdx, element, victimPos, victimAirY, vfx) {
    this.casterSlot = casterSlotIdx;
    this.victimSlot = victimSlotIdx;
    this.trapElement = element;
    this.stage = "post_hit_open";
    this.stageElapsed = 0;
    this.postHitDuration = getPostHitOpenDuration(element);
    this.breakProgress = 0;
    this.breakPulse = 0;
    this.breakTapCount = 0;
    this.projGroup.visible = false;
    this.lightningPool.group.visible = false;
    const fxColor = getTrapElementColor(element);
    vfx.spawnShockRing(victimPos.x, victimAirY + 0.72, victimPos.z, fxColor, 2.4);
    vfx.spawnSparks(victimPos.x, victimAirY + 0.85, victimPos.z, fxColor, 12, 4.8);
  }
  applyJoinerTap(element, victimPos, victimAirY, vfx) {
    this.breakPulse = 1;
    const fxHex = getTrapElementColor(element);
    if (element === "earth") {
      this.spawnEarthRockDebris(victimPos, victimAirY, 4, false);
    }
    vfx.spawnSparks(victimPos.x, victimAirY + 1.05, victimPos.z, fxHex, 6, 4.2);
    vfx.spawnShockRing(victimPos.x, victimAirY + 0.8, victimPos.z, 16777215, 1.25);
  }
  applyJoinerBreak(element, victimPos, victimAirY, brokenFree, vfx) {
    const fxHex = getTrapElementColor(element);
    if (element === "earth") {
      this.spawnEarthRockDebris(victimPos, victimAirY, 16, true);
    }
    vfx.spawnShockRing(victimPos.x, victimAirY + 0.9, victimPos.z, brokenFree ? 16777215 : fxHex, 3.1);
    vfx.spawnSparks(victimPos.x, victimAirY + 1, victimPos.z, brokenFree ? 16777215 : fxHex, 18, 6.2);
    this.stage = "idle";
    this.casterSide = null;
    this.victimSide = null;
    this.casterSlot = -1;
    this.victimSlot = -1;
    this.hideAllActiveVisuals();
  }
  updateJoinerMirror(dt, getParticipant, puppetVictimSlot, puppetTrappedBy, puppetBreakProgress, puppetBreakPulse) {
    this.updateEarthDebris(dt);
    const camOut = {
      active: false,
      focusPos: this.camFocusPos,
      camPos: this.camTargetPos,
      fov: 42
    };
    if (puppetVictimSlot >= 0 && puppetTrappedBy) {
      if (this.stage === "idle" || this.stage === "projectile" || this.stage === "charging_bolt") {
        this.stage = "trapped";
        this.stageElapsed = 0;
      }
      this.victimSlot = puppetVictimSlot;
      this.trapElement = puppetTrappedBy;
      this.breakProgress = puppetBreakProgress;
      this.breakPulse = Math.max(this.breakPulse, puppetBreakPulse);
    }
    if (this.stage === "idle") {
      this.hideAllActiveVisuals();
      return camOut;
    }
    if (this.breakPulse > 0) {
      this.breakPulse = Math.max(0, this.breakPulse - dt * 2.9);
    }
    const caster = getParticipant(this.casterSlot >= 0 ? this.casterSlot : 0);
    const victim = getParticipant(this.victimSlot >= 0 ? this.victimSlot : 1);
    if (!caster || !victim) {
      this.hideAllActiveVisuals();
      return camOut;
    }
    this.stageElapsed += dt;
    if (this.sourceSurgeActive) {
      this.sourceSurgeAge += dt;
      if (this.sourceSurgeAge >= 0.56) {
        this.sourceSurgeActive = false;
        this.srcStreamGroup.visible = false;
      } else {
        this.srcStreamGroup.visible = true;
        const p = this.sourceSurgeAge / 0.56;
        for (let i = 0; i < this.srcOrbs.length; i++) {
          const t = Math.max(0, Math.min(1, p * 1.25 - i * 0.08));
          const x = THREE.MathUtils.lerp(this.sourceSurgePos.x, caster.pos.x, t);
          const z = THREE.MathUtils.lerp(this.sourceSurgePos.z, caster.pos.z, t);
          const y = THREE.MathUtils.lerp(this.sourceSurgePos.y + 0.15, caster.airY + 1.15, t) + Math.sin(t * Math.PI) * 0.72;
          this.srcOrbs[i].position.set(x, y, z);
          this.srcOrbs[i].scale.setScalar(0.65 + Math.sin(t * Math.PI) * 0.55);
        }
      }
    } else {
      this.srcStreamGroup.visible = false;
    }
    if (this.stage === "charging_bolt") {
      this.lightningPool.group.visible = true;
      this.lightningPool.beginFrame();
      caster.rig.leftHandAnchor.getWorldPosition(_tmpStart);
      caster.rig.rightHandAnchor.getWorldPosition(_tmpEnd);
      const tickSeed = Math.floor(this.stageElapsed * 28);
      this.lightningPool.addBolt(_tmpStart, _tmpEnd, 7, 0.24, tickSeed + 1, true);
      _tmpP0.set(caster.pos.x, caster.airY + 1.18, caster.pos.z);
      this.lightningPool.addBolt(_tmpStart, _tmpP0, 5, 0.18, tickSeed + 17, false);
      this.lightningPool.addBolt(_tmpEnd, _tmpP0, 5, 0.18, tickSeed + 31, false);
      this.lightningPool.commit();
      _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
      _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
      this.camFocusPos.set(caster.pos.x, caster.airY + 1.18, caster.pos.z);
      this.camTargetPos.set(
        caster.pos.x + _tmpDir.x * 2.55 + _tmpSide.x * 1.25,
        caster.airY + 1.15,
        caster.pos.z + _tmpDir.z * 2.55 + _tmpSide.z * 1.25
      );
      camOut.active = true;
      camOut.fov = 39;
      if (this.stageElapsed >= TRAP_CHARGE_BOLT_SEC + 0.35) {
        this.stage = "idle";
        this.hideAllActiveVisuals();
      }
      return camOut;
    }
    if (this.stage === "projectile") {
      this.projAge += dt;
      this.projPos.addScaledVector(this.projVel, dt);
      const isBolt = this.trapElement === "fire";
      const fxColor = getTrapElementColor(this.trapElement);
      if (isBolt) {
        this.projGroup.visible = true;
        this.projGroup.position.copy(this.projPos);
        this.projCoreMesh.visible = false;
        this.projRingMesh.visible = false;
        this.fireCoreGlowMesh.visible = true;
        this.fireCoreGlowMesh.scale.setScalar(0.85 + Math.sin(this.projAge * 45) * 0.25);
        _tmpDir.copy(this.projVel).normalize();
        _tmpStart.copy(this.projPos).addScaledVector(_tmpDir, -1.95);
        _tmpEnd.copy(this.projPos).addScaledVector(_tmpDir, 0.35);
        this.lightningPool.group.visible = true;
        this.lightningPool.beginFrame();
        const seed = Math.floor(this.projAge * 36);
        this.lightningPool.addBolt(_tmpStart, _tmpEnd, 9, 0.28, seed + 5, true);
        this.lightningPool.addBolt(_tmpStart, _tmpEnd, 8, 0.22, seed + 53, true);
        this.lightningPool.commit();
      } else {
        this.lightningPool.group.visible = false;
        this.projGroup.visible = true;
        this.projGroup.position.copy(this.projPos);
        this.projCoreMesh.visible = true;
        this.projRingMesh.visible = true;
        this.fireCoreGlowMesh.visible = false;
        this.projCoreMat.color.setHex(fxColor);
        this.projCoreMat.emissive.setHex(fxColor);
        this.projRingMat.color.setHex(fxColor);
        this.projCoreMesh.rotation.set(this.projAge * 7, this.projAge * 10, 0);
        this.projRingMesh.rotation.set(Math.PI * 0.5, this.projAge * 11, this.projAge * 5);
      }
      if (this.projAge >= this.projMaxAge + 0.25) {
        this.stage = "idle";
        this.hideAllActiveVisuals();
      }
      return camOut;
    }
    this.projGroup.visible = false;
    if (this.stage === "post_hit_open") {
      const openP = Math.min(1, this.stageElapsed / Math.max(0.1, this.postHitDuration));
      this.renderElementTrapVisuals(caster, victim, openP, true);
      _tmpDir.subVectors(victim.pos, caster.pos);
      _tmpDir.y = 0;
      if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
      _tmpDir.normalize();
      _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
      if (this.trapElement === "earth") {
        const midWeight = THREE.MathUtils.smoothstep(openP, 0.15, 0.85);
        this.camFocusPos.lerpVectors(
          _tmpStart.set(caster.pos.x, caster.airY + 0.95, caster.pos.z),
          _tmpEnd.set(victim.pos.x, victim.airY + 0.65, victim.pos.z),
          midWeight * 0.72
        );
        const camMidX = (caster.pos.x + victim.pos.x) * 0.5;
        const camMidZ = (caster.pos.z + victim.pos.z) * 0.5;
        this.camTargetPos.set(
          camMidX + _tmpSide.x * 4.2 - _tmpDir.x * 1.4,
          Math.max(1.2, Math.max(caster.airY, victim.airY) + 1.55),
          camMidZ + _tmpSide.z * 4.2 - _tmpDir.z * 1.4
        );
        camOut.active = true;
        camOut.fov = 42;
      } else {
        const fy = this.trapElement === "water" ? victim.airY + 0.9 + openP * 0.5 : this.trapElement === "air" ? victim.airY + 1.45 : victim.airY + 0.95;
        this.camFocusPos.set(victim.pos.x, fy, victim.pos.z);
        this.camTargetPos.set(
          victim.pos.x - _tmpDir.x * 2.8 + _tmpSide.x * 1.85,
          Math.max(0.85, fy + 0.18),
          victim.pos.z - _tmpDir.z * 2.8 + _tmpSide.z * 1.85
        );
        camOut.active = true;
        camOut.fov = 40;
      }
      if (this.stageElapsed >= this.postHitDuration) {
        this.stage = "trapped";
        this.stageElapsed = 0;
      }
      return camOut;
    }
    if (this.stage === "trapped") {
      this.renderElementTrapVisuals(caster, victim, 1, false);
      _tmpDir.subVectors(victim.pos, caster.pos);
      _tmpDir.y = 0;
      if (_tmpDir.lengthSq() < 1e-4) _tmpDir.set(Math.sin(caster.heading), 0, Math.cos(caster.heading));
      _tmpDir.normalize();
      _tmpSide.crossVectors(_tmpDir, _tmpUp).normalize();
      const targetFocusY = this.trapElement === "air" ? victim.airY + 1.48 : this.trapElement === "water" ? victim.airY + 1.38 : victim.airY + 0.94;
      const orbitAngle = Math.sin(this.stageElapsed * 0.62) * 0.35;
      const camSide = 1.85 + orbitAngle * 0.85;
      const camBack = this.trapElement === "air" ? 2.25 : 2.75;
      this.camFocusPos.set(victim.pos.x, targetFocusY, victim.pos.z);
      this.camTargetPos.set(
        victim.pos.x - _tmpDir.x * camBack + _tmpSide.x * camSide,
        Math.max(0.75, targetFocusY + (this.trapElement === "earth" ? 0.34 : 0.16)),
        victim.pos.z - _tmpDir.z * camBack + _tmpSide.z * camSide
      );
      camOut.active = true;
      camOut.fov = this.trapElement === "air" ? 37 : 41;
      if (!puppetTrappedBy && this.stageElapsed > TRAP_MAX_DURATION + 0.5) {
        this.stage = "idle";
        this.hideAllActiveVisuals();
      }
    }
    return camOut;
  }
  dispose() {
    for (let i = 0; i < this.geometries.length; i++) this.geometries[i].dispose();
    for (let i = 0; i < this.materials.length; i++) this.materials[i].dispose();
  }
}
export {
  TRAP_CHARGE_BOLT_SEC,
  TRAP_COOLDOWN_SEC,
  TRAP_ENERGY_COST,
  TRAP_MAX_DURATION,
  TrapSystem
};
