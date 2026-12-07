var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import {
  createArenaThemeFloorPBRSet,
  createEnvironmentPropTextureSet
} from "./textures.js";
const THEME_SPECS = {
  training: {
    curbColor: 4937062,
    ringColor: 13662806,
    ringOpacity: 0.24
  },
  earth: {
    curbColor: 8152137,
    ringColor: 13935672,
    ringOpacity: 0.24
  },
  fire: {
    curbColor: 4667447,
    ringColor: 16739886,
    ringOpacity: 0.28
  },
  air: {
    curbColor: 9280164,
    ringColor: 3513517,
    ringOpacity: 0.26
  },
  water: {
    curbColor: 6784411,
    ringColor: 7133439,
    ringOpacity: 0.26
  }
};
function createBokehParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    grad.addColorStop(0.28, "rgba(255, 252, 245, 0.86)");
    grad.addColorStop(0.62, "rgba(245, 248, 255, 0.28)");
    grad.addColorStop(1, "rgba(240, 245, 255, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function createAuroraCurtainTexture(primaryHex, secondaryHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 2) {
      const u = x / 256;
      const edgeFade = Math.sin(u * Math.PI);
      const curtain = 0.5 + 0.3 * Math.sin(u * Math.PI * 6) + 0.2 * Math.cos(u * Math.PI * 14 + 1.1);
      const alpha = Math.max(0, Math.min(1, edgeFade * edgeFade * curtain));
      const grad = ctx.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.0)");
      grad.addColorStop(0.18, `${primaryHex}${Math.round(alpha * 195).toString(16).padStart(2, "0")}`);
      grad.addColorStop(0.55, `${secondaryHex}${Math.round(alpha * 125).toString(16).padStart(2, "0")}`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 2, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
function createCalderaRimGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = size * 0.5;
    const grad = ctx.createRadialGradient(c, c, size * 0.34, c, c, size * 0.49);
    grad.addColorStop(0, "rgba(255, 80, 18, 0.0)");
    grad.addColorStop(0.32, "rgba(255, 92, 22, 0.36)");
    grad.addColorStop(0.56, "rgba(255, 62, 12, 0.22)");
    grad.addColorStop(1, "rgba(180, 30, 8, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
class ArenaEnvironmentController {
  constructor(scene, maxAniso, isSoftwareGl, initialFloorSet) {
    __publicField(this, "maxAniso");
    __publicField(this, "isSoftwareGl");
    __publicField(this, "floorTexCache", /* @__PURE__ */ new Map());
    __publicField(this, "propTex");
    __publicField(this, "bokehTex");
    __publicField(this, "auroraTexA");
    __publicField(this, "auroraTexB");
    __publicField(this, "calderaGlowTex");
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "themeGroups");
    __publicField(this, "themeParticles", {});
    __publicField(this, "activeTheme", "training");
    __publicField(this, "activeTod", "day");
    __publicField(this, "calderaGlowMat");
    __publicField(this, "auroraArcs", []);
    __publicField(this, "auroraMatPrimary");
    __publicField(this, "auroraMatSecondary");
    this.maxAniso = maxAniso;
    this.isSoftwareGl = isSoftwareGl;
    this.floorTexCache.set("training", initialFloorSet);
    this.propTex = createEnvironmentPropTextureSet(maxAniso);
    this.bokehTex = createBokehParticleTexture();
    this.auroraTexA = createAuroraCurtainTexture("#4cf2b8", "#42c4ff");
    this.auroraTexB = createAuroraCurtainTexture("#48d6ff", "#8b7dff");
    this.calderaGlowTex = createCalderaRimGlowTexture();
    this.themeGroups = {
      training: new THREE.Group(),
      earth: new THREE.Group(),
      fire: new THREE.Group(),
      air: new THREE.Group(),
      water: new THREE.Group()
    };
    this.buildParticleTheme(this.themeGroups.training, "training", {
      color: 16766328,
      size: 0.42,
      opacity: 0.68,
      count: isSoftwareGl ? 28 : 54,
      minRadius: 12,
      maxRadius: 44,
      heightSpan: 12,
      minSpeed: 0.35,
      maxSpeed: 0.72,
      direction: 1,
      swirlFactor: 0.16,
      additive: true
    });
    this.buildParticleTheme(this.themeGroups.earth, "earth", {
      color: 15252598,
      size: 0.34,
      opacity: 0.56,
      count: isSoftwareGl ? 28 : 52,
      minRadius: 12,
      maxRadius: 45,
      heightSpan: 15,
      minSpeed: 0.4,
      maxSpeed: 0.85,
      direction: 1,
      swirlFactor: 0.24,
      additive: false
    });
    this.buildFireAtmosphere(this.themeGroups.fire);
    this.buildParticleTheme(this.themeGroups.air, "air", {
      color: 16773110,
      size: 0.38,
      opacity: 0.64,
      count: isSoftwareGl ? 30 : 60,
      minRadius: 10,
      maxRadius: 45,
      heightSpan: 19,
      minSpeed: 0.55,
      maxSpeed: 1.05,
      direction: -1,
      swirlFactor: 0.34,
      additive: false
    });
    this.buildWaterAtmosphere(this.themeGroups.water);
    for (const k of Object.keys(this.themeGroups)) {
      this.themeGroups[k].visible = k === "training";
      scene.add(this.themeGroups[k]);
    }
  }
  trackGeo(g) {
    this.geometries.push(g);
    return g;
  }
  trackMat(m) {
    this.materials.push(m);
    return m;
  }
  buildParticleTheme(group, theme, cfg) {
    const count = cfg.count;
    const positions = new Float32Array(count * 3);
    const baseAngles = new Float32Array(count);
    const radii = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2 + i % 5 * 0.19;
      const r = THREE.MathUtils.lerp(cfg.minRadius, cfg.maxRadius, i * 37 % 100 / 100);
      const y = 0.6 + i * 53 % 100 / 100 * cfg.heightSpan;
      baseAngles[i] = a;
      radii[i] = r;
      speeds[i] = THREE.MathUtils.lerp(cfg.minSpeed, cfg.maxSpeed, i % 7 / 6);
      phases[i] = i * 1.13;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = this.trackGeo(new THREE.BufferGeometry());
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", posAttr);
    const mat = this.trackMat(
      new THREE.PointsMaterial({
        color: cfg.color,
        map: this.bokehTex,
        size: cfg.size,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        blending: cfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending
      })
    );
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 5;
    group.add(points);
    this.themeParticles[theme] = {
      points,
      geo,
      mat,
      posAttr,
      positions,
      baseAngles,
      radii,
      speeds,
      phases,
      count,
      heightSpan: cfg.heightSpan,
      direction: cfg.direction,
      swirlFactor: cfg.swirlFactor,
      baseColor: cfg.color,
      baseOpacity: cfg.opacity
    };
  }
  buildFireAtmosphere(group) {
    const glowGeo = this.trackGeo(new THREE.PlaneGeometry(118, 118));
    glowGeo.rotateX(-Math.PI / 2);
    this.calderaGlowMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.calderaGlowTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const glowMesh = new THREE.Mesh(glowGeo, this.calderaGlowMat);
    glowMesh.position.y = -0.01;
    glowMesh.renderOrder = -50;
    group.add(glowMesh);
    this.buildParticleTheme(group, "fire", {
      color: 16749624,
      size: 0.44,
      opacity: 0.78,
      count: this.isSoftwareGl ? 34 : 68,
      minRadius: 11,
      maxRadius: 46,
      heightSpan: 22,
      minSpeed: 1.15,
      maxSpeed: 2.3,
      direction: 1,
      swirlFactor: 0.14,
      additive: true
    });
  }
  buildWaterAtmosphere(group) {
    const auroraGeo = this.trackGeo(
      new THREE.CylinderGeometry(185, 205, 42, 72, 1, true, 0, Math.PI * 1.18)
    );
    this.auroraMatPrimary = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.auroraTexA,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.auroraMatSecondary = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.auroraTexB,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending
      })
    );
    for (let i = 0; i < 2; i++) {
      const arc = new THREE.Mesh(
        auroraGeo,
        i === 0 ? this.auroraMatPrimary : this.auroraMatSecondary
      );
      arc.position.y = 82 + i * 16;
      arc.rotation.y = i * Math.PI * 0.9;
      arc.renderOrder = -75;
      group.add(arc);
      this.auroraArcs.push(arc);
    }
    this.buildParticleTheme(group, "water", {
      color: 15464447,
      size: 0.36,
      opacity: 0.72,
      count: this.isSoftwareGl ? 32 : 64,
      minRadius: 10,
      maxRadius: 45,
      heightSpan: 21,
      minSpeed: 0.65,
      maxSpeed: 1.3,
      direction: -1,
      swirlFactor: 0.16,
      additive: false
    });
  }
  setTimeOfDay(tod) {
    this.activeTod = tod;
  }
  setAtmosphereLook(particleTint, opacityMult) {
    for (const k of Object.keys(this.themeParticles)) {
      const sys = this.themeParticles[k];
      if (!sys) continue;
      if (k === "fire") {
        sys.mat.color.setHex(sys.baseColor);
        sys.mat.opacity = sys.baseOpacity * (0.85 + 0.15 * opacityMult);
      } else {
        sys.mat.color.setHex(sys.baseColor).multiply(particleTint);
        sys.mat.opacity = sys.baseOpacity * opacityMult;
      }
    }
  }
  applyTheme(theme, refs) {
    this.activeTheme = theme;
    const spec = THEME_SPECS[theme];
    for (const k of Object.keys(this.themeGroups)) {
      this.themeGroups[k].visible = k === theme;
    }
    let floorSet = this.floorTexCache.get(theme);
    if (!floorSet) {
      floorSet = createArenaThemeFloorPBRSet(theme, this.maxAniso);
      this.floorTexCache.set(theme, floorSet);
    }
    if (refs.floorMat.map !== floorSet.map) {
      refs.floorMat.map = floorSet.map;
      refs.floorMat.bumpMap = floorSet.bumpMap;
      refs.floorMat.bumpScale = 0.048;
      refs.floorMat.roughnessMap = floorSet.roughnessMap;
      refs.floorMat.roughness = 1;
      refs.floorMat.needsUpdate = true;
    }
    if (!refs.curbMat.bumpMap) {
      refs.curbMat.map = this.propTex.stone.map;
      refs.curbMat.bumpMap = this.propTex.stone.bumpMap;
      refs.curbMat.bumpScale = 0.055;
      refs.curbMat.roughnessMap = this.propTex.stone.roughnessMap;
      refs.curbMat.roughness = 0.95;
      refs.curbMat.needsUpdate = true;
    }
    refs.curbMat.color.setHex(spec.curbColor);
    refs.ringMat.color.setHex(spec.ringColor);
    refs.ringMat.opacity = spec.ringOpacity;
  }
  updateParticles(sys, elapsed, topLift) {
    const pos = sys.positions;
    for (let i = 0; i < sys.count; i++) {
      const phase = sys.phases[i];
      const travel = (elapsed * sys.speeds[i] + phase * 1.4) % sys.heightSpan;
      const y = (sys.direction > 0 ? 0.5 + travel : 0.5 + (sys.heightSpan - travel)) + topLift * 0.2;
      const ang = sys.baseAngles[i] + elapsed * sys.swirlFactor * 0.35 + Math.sin(elapsed * 0.85 + phase) * 0.14;
      const r = sys.radii[i] + Math.cos(elapsed * 0.65 + phase) * 0.9;
      const i3 = i * 3;
      pos[i3] = Math.cos(ang) * r;
      pos[i3 + 1] = y;
      pos[i3 + 2] = Math.sin(ang) * r;
    }
    sys.posAttr.needsUpdate = true;
  }
  update(dt, elapsed, topLift) {
    const particles = this.themeParticles[this.activeTheme];
    if (particles) {
      this.updateParticles(particles, elapsed, topLift);
    }
    if (this.activeTheme === "fire" && this.calderaGlowMat) {
      const todGlow = this.activeTod === "night" ? 1.35 : this.activeTod === "sunset" ? 1.15 : 0.85;
      this.calderaGlowMat.opacity = (0.34 + Math.sin(elapsed * 2.1) * 0.08) * todGlow;
    } else if (this.activeTheme === "water") {
      const auroraBoost = this.activeTod === "night" ? 1.55 : this.activeTod === "sunset" || this.activeTod === "dawn" ? 1.05 : 0.28;
      if (this.auroraMatPrimary) {
        this.auroraMatPrimary.opacity = (0.28 + Math.sin(elapsed * 0.75) * 0.06) * auroraBoost;
      }
      if (this.auroraMatSecondary) {
        this.auroraMatSecondary.opacity = (0.2 + Math.cos(elapsed * 0.6) * 0.05) * auroraBoost;
      }
      for (let i = 0; i < this.auroraArcs.length; i++) {
        this.auroraArcs[i].rotation.y += dt * (i === 0 ? 0.025 : -0.02);
      }
    }
  }
  getWindVector(theme, elapsed, out) {
    const baseStrength = theme === "air" ? 3.2 : theme === "water" ? 2.1 : theme === "fire" ? 1.8 : theme === "earth" ? 1.4 : 0.9;
    const angle = elapsed * 0.24 + (theme === "air" ? 0.8 : 0);
    const gust = 0.7 + 0.3 * Math.sin(elapsed * 1.15);
    return out.set(Math.cos(angle) * baseStrength * gust, Math.sin(angle) * baseStrength * gust);
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.bokehTex.dispose();
    this.auroraTexA.dispose();
    this.auroraTexB.dispose();
    this.calderaGlowTex.dispose();
    this.floorTexCache.forEach((set) => {
      set.map.dispose();
      set.bumpMap.dispose();
      set.roughnessMap.dispose();
    });
    this.floorTexCache.clear();
    this.propTex.dispose();
  }
}
export {
  ArenaEnvironmentController
};
