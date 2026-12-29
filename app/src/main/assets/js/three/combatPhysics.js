var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { seededRandom } from "../utils/rng.js";
function getElementAccentHex(element) {
  if (element === "fire") return 16347926;
  if (element === "air") return 8246268;
  if (element === "water") return 3718648;
  return 14251782;
}
const ATTACK_BASE_ENERGY = {
  hand1: 12,
  hand2: 22,
  leg1: 18,
  leg2: 24
};
const MAX_CHARGE_HOLD_SECONDS = 1.12;
const MAX_CHARGE_EXTRA_ENERGY = 18;
function getMaxChargeHoldSeconds(element, type) {
  return element === "air" && type === "hand2" ? 2.2 : MAX_CHARGE_HOLD_SECONDS;
}
function createFighterCombatState() {
  return {
    hp: 250,
    maxHp: 250,
    energy: 120,
    maxEnergy: 120,
    vel: new THREE.Vector3(),
    reaction: "none",
    reactionStyle: "jab_head",
    reactionHitLocalX: 0,
    reactionHitRelY: 1.35,
    reactionHitLocalZ: 1,
    reactionAge: 0,
    reactionDuration: 0,
    wasLaunched: false,
    wasInFlight: false,
    invulnAge: 0,
    groundBurnCooldown: 0,
    hitIds: /* @__PURE__ */ new Set(),
    grazedIds: /* @__PURE__ */ new Set(),
    redirectedIds: /* @__PURE__ */ new Set(),
    ko: false,
    reactionKipUp: false
  };
}
function resetFighterCombatState(s) {
  s.hp = s.maxHp;
  s.energy = s.maxEnergy;
  s.vel.set(0, 0, 0);
  s.reaction = "none";
  s.reactionStyle = "jab_head";
  s.reactionHitLocalX = 0;
  s.reactionHitRelY = 1.35;
  s.reactionHitLocalZ = 1;
  s.reactionAge = 0;
  s.reactionDuration = 0;
  s.wasLaunched = false;
  s.wasInFlight = false;
  s.invulnAge = 0;
  s.groundBurnCooldown = 0;
  s.hitIds.clear();
  s.grazedIds.clear();
  s.redirectedIds.clear();
  s.ko = false;
  s.reactionKipUp = false;
}
const _burstNormal = new THREE.Vector3();
const _burstForward = new THREE.Vector3(0, 0, 1);
const _burstUp = new THREE.Vector3(0, 1, 0);
const _sparkDir = new THREE.Vector3();
function createVfxCloudTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  const lobes = [
    { x: 64, y: 64, r: 50, a: 0.48 },
    { x: 46, y: 56, r: 34, a: 0.36 },
    { x: 82, y: 58, r: 32, a: 0.34 },
    { x: 54, y: 78, r: 34, a: 0.3 },
    { x: 76, y: 76, r: 30, a: 0.28 }
  ];
  for (const l of lobes) {
    const grad = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
    grad.addColorStop(0, `rgba(248, 251, 255, ${l.a})`);
    grad.addColorStop(0.55, `rgba(220, 232, 242, ${l.a * 0.45})`);
    grad.addColorStop(1, "rgba(205, 220, 232, 0)");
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
class CombatVfxSystem {
  constructor(_isSoftwareGl) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "textures", []);
    __publicField(this, "steamPuffs", []);
    __publicField(this, "shockRings", []);
    __publicField(this, "sparks", []);
    __publicField(this, "limbTrails", []);
    __publicField(this, "strikeBursts", []);
    __publicField(this, "blastFlashes", []);
    __publicField(this, "auras", []);
    __publicField(this, "vfxDensity", 1);
    const cloudTex = createVfxCloudTexture();
    this.textures.push(cloudTex);
    const ringGeo = new THREE.RingGeometry(0.42, 0.74, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const sparkGeo = new THREE.OctahedronGeometry(0.115, 0);
    const trailGeo = new THREE.SphereGeometry(0.16, 10, 8);
    const burstGeo = new THREE.RingGeometry(0.2, 0.68, 28);
    const blastFlashGeo = new THREE.SphereGeometry(0.55, 14, 10);
    this.geometries.push(ringGeo, sparkGeo, trailGeo, burstGeo, blastFlashGeo);
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: 15134709,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      });
      this.materials.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.group.add(sprite);
      this.steamPuffs.push({
        sprite,
        mat,
        active: false,
        age: 0,
        duration: 1,
        vel: new THREE.Vector3(),
        baseScale: 1,
        spin: (i % 2 === 0 ? 1 : -1) * (0.6 + i % 4 * 0.25)
      });
    }
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.shockRings.push({
        mesh,
        mat,
        active: false,
        age: 0,
        duration: 0.48,
        maxScale: 2.6
      });
    }
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 16765066,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.sparks.push({
        mesh,
        mat,
        active: false,
        age: 0,
        duration: 0.48,
        vel: new THREE.Vector3(),
        baseScale: 1
      });
    }
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(trailGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.limbTrails.push({
        mesh,
        mat,
        active: false,
        age: 0,
        duration: 0.18,
        baseScale: 1
      });
    }
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.strikeBursts.push({
        mesh,
        mat,
        active: false,
        age: 0,
        duration: 0.28,
        maxScale: 1.8
      });
    }
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(blastFlashGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.blastFlashes.push({
        mesh,
        mat,
        active: false,
        age: 0,
        duration: 0.26,
        maxScale: 2.2
      });
    }
    this.auras = [
      this.createAura(3718648),
      this.createAura(16281969),
      this.createAura(16498468),
      this.createAura(16281969)
    ];
  }
  setDensity(density) {
    this.vfxDensity = THREE.MathUtils.clamp(density, 0.35, 1);
  }
  createAura(teamHex) {
    const auraGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(0.84, 0.055, 8, 32);
    ringGeo.rotateX(Math.PI / 2);
    const coreGeo = new THREE.CylinderGeometry(0.58, 0.82, 2.25, 20, 1, true);
    coreGeo.translate(0, 1.1, 0);
    const teamGeo = new THREE.RingGeometry(0.48, 0.56, 32);
    teamGeo.rotateX(-Math.PI / 2);
    this.geometries.push(ringGeo, coreGeo, teamGeo);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const teamRingMat = new THREE.MeshBasicMaterial({
      color: teamHex,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.materials.push(ringMat, coreMat, teamRingMat);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    const teamRingMesh = new THREE.Mesh(teamGeo, teamRingMat);
    teamRingMesh.position.y = 0.015;
    ringMesh.visible = false;
    coreMesh.visible = false;
    auraGroup.add(ringMesh, coreMesh);
    this.group.add(auraGroup, teamRingMesh);
    return {
      group: auraGroup,
      ringMesh,
      ringMat,
      coreMesh,
      coreMat,
      teamRingMesh,
      teamRingMat,
      phase: 0
    };
  }
  spawnSteamCloud(x, y, z, count = 8, scaleMul = 1) {
    const scaledCount = Math.max(1, Math.round(count * this.vfxDensity));
    for (let i = 0; i < scaledCount; i++) {
      let slot = null;
      let oldest = this.steamPuffs[0];
      for (let j = 0; j < this.steamPuffs.length; j++) {
        const s = this.steamPuffs[j];
        if (!s.active) {
          slot = s;
          break;
        }
        if (s.age > oldest.age) oldest = s;
      }
      const p = slot ?? oldest;
      const a = i / scaledCount * Math.PI * 2 + seededRandom() * 0.6;
      const spd = (0.85 + seededRandom() * 1.45) * scaleMul;
      p.active = true;
      p.age = 0;
      p.duration = 0.85 + seededRandom() * 0.45;
      p.vel.set(Math.cos(a) * spd, 1.85 + seededRandom() * 1.5, Math.sin(a) * spd);
      p.baseScale = (1.15 + seededRandom() * 0.65) * scaleMul;
      p.mat.color.setHex(i % 2 === 0 ? 15857145 : 13358561);
      p.mat.rotation = seededRandom() * Math.PI * 2;
      p.sprite.position.set(x + Math.cos(a) * 0.14, Math.max(0.15, y), z + Math.sin(a) * 0.14);
      p.sprite.scale.setScalar(p.baseScale * 0.45);
      p.sprite.visible = true;
    }
  }
  spawnShockRing(x, y, z, colorHex, maxScale = 2.4) {
    let slot = null;
    for (let i = 0; i < this.shockRings.length; i++) {
      if (!this.shockRings[i].active) {
        slot = this.shockRings[i];
        break;
      }
    }
    if (!slot) slot = this.shockRings[0];
    slot.active = true;
    slot.age = 0;
    slot.duration = 0.42;
    slot.maxScale = maxScale;
    slot.mat.color.setHex(colorHex);
    slot.mesh.position.set(x, Math.max(0.03, y), z);
    slot.mesh.scale.setScalar(0.28);
    slot.mesh.visible = true;
  }
  spawnSparks(x, y, z, colorHex, count = 8, speed = 4.2) {
    const scaledCount = Math.max(1, Math.round(count * this.vfxDensity));
    for (let i = 0; i < scaledCount; i++) {
      let slot = null;
      for (let j = 0; j < this.sparks.length; j++) {
        if (!this.sparks[j].active) {
          slot = this.sparks[j];
          break;
        }
      }
      if (!slot) slot = this.sparks[0];
      const theta = seededRandom() * Math.PI * 2;
      const vy = 1.4 + seededRandom() * 3.4;
      const spd = speed * (0.55 + seededRandom() * 0.65);
      slot.active = true;
      slot.age = 0;
      slot.duration = 0.34 + seededRandom() * 0.18;
      slot.vel.set(Math.cos(theta) * spd, vy, Math.sin(theta) * spd);
      slot.baseScale = 0.8 + seededRandom() * 0.5;
      slot.mat.color.setHex(colorHex);
      slot.mesh.position.set(x, Math.max(0.12, y), z);
      slot.mesh.scale.setScalar(slot.baseScale);
      slot.mesh.visible = true;
    }
  }
  spawnLimbTrail(x, y, z, colorHex, scale = 0.9) {
    let slot = null;
    let oldest = this.limbTrails[0];
    for (let i = 0; i < this.limbTrails.length; i++) {
      const t = this.limbTrails[i];
      if (!t.active) {
        slot = t;
        break;
      }
      if (t.age > oldest.age) oldest = t;
    }
    const p = slot ?? oldest;
    p.active = true;
    p.age = 0;
    p.duration = 0.14;
    p.baseScale = scale;
    p.mat.color.setHex(colorHex);
    p.mat.opacity = 0.44;
    p.mesh.position.set(x, Math.max(0.06, y), z);
    p.mesh.scale.setScalar(scale);
    p.mesh.visible = true;
  }
  spawnStrikeBurst(x, y, z, dirX, dirY, dirZ, colorHex, maxScale = 1.6) {
    let slot = null;
    let oldest = this.strikeBursts[0];
    for (let i = 0; i < this.strikeBursts.length; i++) {
      const b = this.strikeBursts[i];
      if (!b.active) {
        slot = b;
        break;
      }
      if (b.age > oldest.age) oldest = b;
    }
    const s = slot ?? oldest;
    s.active = true;
    s.age = 0;
    s.duration = 0.24;
    s.maxScale = maxScale;
    s.mat.color.setHex(colorHex);
    s.mat.opacity = 0.92;
    s.mesh.position.set(x, Math.max(0.1, y), z);
    _burstNormal.set(dirX, dirY, dirZ);
    if (_burstNormal.lengthSq() < 1e-5) _burstNormal.copy(_burstUp);
    else _burstNormal.normalize();
    s.mesh.quaternion.setFromUnitVectors(_burstForward, _burstNormal);
    s.mesh.scale.setScalar(0.35);
    s.mesh.visible = true;
  }
  spawnBlastFlash(x, y, z, colorHex, maxScale = 2.4, duration = 0.25) {
    let slot = null;
    let oldest = this.blastFlashes[0];
    for (let i = 0; i < this.blastFlashes.length; i++) {
      const f = this.blastFlashes[i];
      if (!f.active) {
        slot = f;
        break;
      }
      if (f.age > oldest.age) oldest = f;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = 0;
    target.duration = duration;
    target.maxScale = maxScale;
    target.mat.color.setHex(colorHex);
    target.mat.opacity = 0.92;
    target.mesh.position.set(x, Math.max(0.15, y), z);
    target.mesh.scale.setScalar(0.35);
    target.mesh.visible = true;
  }
  updateAura(slot, visible, x, y, z, element, charging, chargeLevel, dt, teamHex) {
    const idx = typeof slot === "number" ? Math.max(0, Math.min(this.auras.length - 1, slot)) : slot === true || slot === "player" ? 0 : slot === "enemy2" ? 2 : slot === "enemy3" ? 3 : 1;
    const aura = this.auras[idx];
    if (teamHex !== void 0) {
      aura.teamRingMat.color.setHex(teamHex);
    }
    aura.teamRingMesh.visible = visible;
    if (!visible) {
      aura.ringMesh.visible = false;
      aura.coreMesh.visible = false;
      return;
    }
    aura.teamRingMesh.position.set(x, 0.015, z);
    aura.teamRingMat.opacity = charging ? 0.62 : 0.3;
    if (!charging && chargeLevel < 0.02) {
      aura.ringMesh.visible = false;
      aura.coreMesh.visible = false;
      return;
    }
    aura.phase += dt * (5.5 + chargeLevel * 11);
    const hex = getElementAccentHex(element);
    aura.ringMat.color.setHex(hex);
    aura.coreMat.color.setHex(hex);
    aura.group.position.set(x, y, z);
    aura.ringMesh.visible = true;
    aura.coreMesh.visible = true;
    const pulse = 1 + Math.sin(aura.phase * 1.4) * 0.09;
    aura.ringMesh.position.y = 0.08 + aura.phase * 0.14 % 0.24;
    aura.ringMesh.scale.setScalar((0.86 + chargeLevel * 0.68) * pulse);
    aura.ringMat.opacity = 0.56 + chargeLevel * 0.42;
    aura.coreMesh.rotation.y = aura.phase;
    aura.coreMesh.scale.set(
      (0.84 + chargeLevel * 0.52) * pulse,
      0.72 + chargeLevel * 0.68,
      (0.84 + chargeLevel * 0.52) * pulse
    );
    aura.coreMat.opacity = 0.2 + chargeLevel * 0.34;
    if (chargeLevel > 0.18 && seededRandom() < dt * (14 + chargeLevel * 24)) {
      this.spawnSparks(
        x + (seededRandom() - 0.5) * 1.25,
        y + 0.15,
        z + (seededRandom() - 0.5) * 1.25,
        hex,
        1,
        2.1
      );
    }
  }
  clearAll() {
    for (const key of Object.keys(this)) {
      const list = this[key];
      if (!Array.isArray(list)) continue;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        if (!it || typeof it !== "object" || typeof it.active !== "boolean") continue;
        it.active = false;
        if (typeof it.age === "number") it.age = 0;
        for (const k of Object.keys(it)) {
          const o = it[k];
          if (o && typeof o === "object" && typeof o.visible === "boolean") o.visible = false;
        }
      }
    }
  }
  update(dt) {
    for (let i = 0; i < this.steamPuffs.length; i++) {
      const p = this.steamPuffs[i];
      if (!p.active) continue;
      p.age += dt;
      const t = Math.min(1, p.age / p.duration);
      p.vel.multiplyScalar(Math.max(0.2, 1 - 1.4 * dt));
      p.vel.y += 1.15 * dt;
      p.sprite.position.addScaledVector(p.vel, dt);
      p.mat.rotation += p.spin * dt;
      const grow = p.baseScale * (0.45 + Math.sin(t * Math.PI * 0.72) * 1.85);
      p.sprite.scale.setScalar(grow);
      p.mat.opacity = 0.62 * (1 - Math.pow(t, 1.35));
      if (t >= 1) {
        p.active = false;
        p.sprite.visible = false;
      }
    }
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (!r.active) continue;
      r.age += dt;
      const t = Math.min(1, r.age / r.duration);
      const ease = 1 - Math.pow(1 - t, 2.2);
      r.mesh.scale.setScalar(0.3 + ease * r.maxScale);
      r.mat.opacity = 0.78 * (1 - t);
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      if (!sp.active) continue;
      sp.age += dt;
      const t = Math.min(1, sp.age / sp.duration);
      sp.vel.y -= 12.5 * dt;
      sp.mesh.position.addScaledVector(sp.vel, dt);
      if (sp.mesh.position.y < 0.04) {
        sp.mesh.position.y = 0.04;
        sp.vel.y *= -0.35;
      }
      const speedSq = sp.vel.lengthSq();
      const s = sp.baseScale * (1 - t * 0.72);
      if (speedSq > 0.04) {
        const speed = Math.sqrt(speedSq);
        _sparkDir.copy(sp.vel).multiplyScalar(1 / speed);
        sp.mesh.quaternion.setFromUnitVectors(_burstUp, _sparkDir);
        sp.mesh.scale.set(s * 0.75, s * (1 + Math.min(2.2, speed * 0.16)), s * 0.75);
      } else {
        sp.mesh.scale.setScalar(s);
      }
      sp.mat.opacity = 0.92 * (1 - t);
      if (t >= 1) {
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.limbTrails.length; i++) {
      const lt = this.limbTrails[i];
      if (!lt.active) continue;
      lt.age += dt;
      const t = Math.min(1, lt.age / lt.duration);
      lt.mesh.scale.setScalar(lt.baseScale * (1 - t * 0.65));
      lt.mat.opacity = 0.44 * (1 - t);
      if (t >= 1) {
        lt.active = false;
        lt.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.strikeBursts.length; i++) {
      const sb = this.strikeBursts[i];
      if (!sb.active) continue;
      sb.age += dt;
      const t = Math.min(1, sb.age / sb.duration);
      const ease = 1 - Math.pow(1 - t, 2.4);
      sb.mesh.scale.setScalar(0.35 + ease * sb.maxScale);
      sb.mat.opacity = 0.94 * (1 - t * t);
      if (t >= 1) {
        sb.active = false;
        sb.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.blastFlashes.length; i++) {
      const bf = this.blastFlashes[i];
      if (!bf.active) continue;
      bf.age += dt;
      const t = Math.min(1, bf.age / bf.duration);
      const ease = 1 - Math.pow(1 - t, 2.8);
      bf.mesh.scale.setScalar(0.35 + ease * bf.maxScale);
      bf.mat.opacity = 0.92 * Math.pow(1 - t, 1.5);
      if (t >= 1) {
        bf.active = false;
        bf.mesh.visible = false;
      }
    }
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}
function stepFighterBodyPhysics(state, pos, airHeightRef, solidWalls, vfx, dt, groundFloorY = 0, allowEarlyRecover = false) {
  let cameraShake = 0;
  let midAirRecovered = false;
  if (state.invulnAge > 0) {
    state.invulnAge = Math.max(0, state.invulnAge - dt);
  }
  if (state.groundBurnCooldown > 0) {
    state.groundBurnCooldown = Math.max(0, state.groundBurnCooldown - dt);
  }
  if (state.reaction !== "none") {
    const prevAge = state.reactionAge;
    state.reactionAge += dt;
    if (state.reaction === "hitstun" && state.reactionAge >= state.reactionDuration) {
      state.reaction = "none";
      state.reactionAge = 0;
    } else if (state.reaction === "knockdown" && state.reactionAge >= state.reactionDuration) {
      if (state.ko) {
        state.reactionAge = state.reactionDuration;
      } else {
        state.reactionKipUp = state.hp < state.maxHp * 0.5;
        state.reaction = "getup";
        state.reactionAge = 0;
        state.reactionDuration = state.reactionKipUp ? 0.56 : 0.62;
        state.invulnAge = 0.85;
      }
    } else if (state.reaction === "getup") {
      if (state.reactionKipUp && prevAge < 0.17 && state.reactionAge >= 0.17) {
        vfx.spawnShockRing(pos.x, groundFloorY + 0.05, pos.z, 16498468, 1.9);
        vfx.spawnSparks(pos.x, groundFloorY + 0.22, pos.z, 16639626, 8, 4.2);
      }
      if (state.reactionAge >= state.reactionDuration) {
        state.reaction = "none";
        state.reactionAge = 0;
        state.reactionKipUp = false;
      }
    }
  }
  pos.x += state.vel.x * dt;
  pos.z += state.vel.z * dt;
  const horizSpeed = Math.hypot(state.vel.x, state.vel.z);
  if (state.reaction === "knockdown" && horizSpeed > 1.8) {
    if (seededRandom() < dt * 26) {
      vfx.spawnSparks(pos.x, groundFloorY + 0.14, pos.z, 14077890, 2, Math.min(3.8, horizSpeed * 0.65));
    }
    if (seededRandom() < dt * 11) {
      vfx.spawnSteamCloud(pos.x, groundFloorY + 0.16, pos.z, 2, 0.45);
    }
  }
  const horizDrag = airHeightRef.airY - groundFloorY > 0.08 ? 2.2 : state.reaction === "knockdown" ? state.ko ? state.reactionAge < 0.45 ? 4.6 : 11.5 : 4.1 : state.reaction === "getup" ? 7.8 : state.reaction === "hitstun" ? THREE.MathUtils.clamp(13.2 - horizSpeed * 0.72, 7.6, 13.2) : 11.2;
  state.vel.x = THREE.MathUtils.damp(state.vel.x, 0, horizDrag, dt);
  state.vel.z = THREE.MathUtils.damp(state.vel.z, 0, horizDrag, dt);
  if (state.wasLaunched || state.reaction === "launched") {
    const launchGravity = state.vel.y > 0 ? 19.5 : 22;
    state.vel.y -= launchGravity * dt;
    state.vel.y = Math.max(-11, state.vel.y);
    airHeightRef.airY += state.vel.y * dt;
    const heightAboveFloor = airHeightRef.airY - groundFloorY;
    const minWakeDelay = state.wasInFlight ? 0.38 : 0.48;
    const earlyManual = allowEarlyRecover && state.reactionAge >= 0.28;
    const autoMidAirWake = state.reactionAge >= minWakeDelay && (heightAboveFloor >= 4.2 || state.vel.y <= 0.8);
    if (!state.ko && state.reaction === "launched" && heightAboveFloor >= 2.05 && (earlyManual || autoMidAirWake)) {
      state.reaction = "none";
      state.wasLaunched = false;
      state.reactionAge = 0;
      state.vel.y = Math.max(state.vel.y * 0.15, 1.35);
      state.vel.x *= 0.32;
      state.vel.z *= 0.32;
      state.invulnAge = Math.max(state.invulnAge, 0.58);
      midAirRecovered = true;
      vfx.spawnShockRing(pos.x, airHeightRef.airY + 0.55, pos.z, 12248829, 1.85);
      vfx.spawnSparks(pos.x, airHeightRef.airY + 0.72, pos.z, 14742270, 8, 3.6);
    } else if (airHeightRef.airY <= groundFloorY) {
      airHeightRef.airY = groundFloorY;
      const impactSpeed = Math.abs(state.vel.y);
      state.wasLaunched = false;
      state.vel.y = 0;
      state.vel.x *= 0.78;
      state.vel.z *= 0.78;
      state.reactionKipUp = !state.ko && state.hp < state.maxHp * 0.5;
      state.reaction = "knockdown";
      state.reactionAge = 0;
      state.reactionDuration = state.ko ? 1.05 : state.reactionKipUp ? 0.46 : 0.5;
      state.invulnAge = state.ko ? 1.25 : 0.95;
      vfx.spawnShockRing(pos.x, groundFloorY + 0.04, pos.z, 13358561, Math.min(3.5, 1.5 + impactSpeed * 0.14));
      vfx.spawnSparks(pos.x, groundFloorY + 0.18, pos.z, 14077890, 9, 4.2);
      vfx.spawnSteamCloud(pos.x, groundFloorY + 0.22, pos.z, 4, 0.72);
      cameraShake = Math.min(0.3, 0.1 + impactSpeed * 0.015);
    }
  } else if (airHeightRef.airY <= groundFloorY) {
    state.vel.y = 0;
  }
  const rSq = pos.x * pos.x + pos.z * pos.z;
  const maxR = 42;
  if (rSq > maxR * maxR) {
    const r = Math.sqrt(rSq);
    pos.x = pos.x / r * maxR;
    pos.z = pos.z / r * maxR;
    state.vel.x *= -0.3;
    state.vel.z *= -0.3;
  }
  const charRadius = 0.44;
  for (let i = 0; i < solidWalls.length; i++) {
    const w = solidWalls[i];
    if (w.kind !== "solid") continue;
    if (w.isSlopeWalkable) {
      if (airHeightRef.airY >= w.pos.y + w.height - 1.35 || airHeightRef.airY + 1.65 < w.pos.y) continue;
      const dx2 = pos.x - w.pos.x;
      const dz2 = pos.z - w.pos.z;
      const minCoreDist = w.radius * 0.86 + charRadius;
      const d22 = dx2 * dx2 + dz2 * dz2;
      if (d22 < minCoreDist * minCoreDist && d22 > 1e-6) {
        const d = Math.sqrt(d22);
        const push = minCoreDist - d;
        pos.x += dx2 / d * push;
        pos.z += dz2 / d * push;
      }
      continue;
    }
    if (airHeightRef.airY >= w.pos.y + w.height - 0.56 || airHeightRef.airY + 1.65 < w.pos.y) continue;
    const dx = pos.x - w.pos.x;
    const dz = pos.z - w.pos.z;
    const minDist = w.radius + charRadius;
    const d2 = dx * dx + dz * dz;
    if (d2 < minDist * minDist && d2 > 1e-6) {
      const d = Math.sqrt(d2);
      const push = minDist - d;
      const nx = dx / d;
      const nz = dz / d;
      pos.x += nx * push;
      pos.z += nz * push;
    }
  }
  return { cameraShake, midAirRecovered };
}
const _pOffenses = [];
const _eOffenses = [];
const _pWalls = [];
const _eWalls = [];
const _reflectedToP = [];
const _reflectedToE = [];
const _tmpRedirectVel = new THREE.Vector3();
function handleWallsVsOffenses(offenses, attackerSys, walls, defenderSys, attackerState, defenderState, consumedIds, vfx, setClashLabel, pushEvent) {
  for (let i = 0; i < offenses.length; i++) {
    const off = offenses[i];
    if (!off.isAreaPush && !off.isPersistentVortex && consumedIds.has(off.id)) continue;
    for (let j = 0; j < walls.length; j++) {
      const wall = walls[j];
      const dx = off.pos.x - wall.pos.x;
      const dz = off.pos.z - wall.pos.z;
      const hitDist = off.radius + wall.radius;
      if (dx * dx + dz * dz > hitDist * hitDist) continue;
      if (off.pos.y > wall.pos.y + wall.height + 0.5 || off.pos.y < wall.pos.y - 0.55) continue;
      if (off.isAreaPush || off.isPersistentVortex) {
        if (wall.kind === "solid") {
          const hitKey = off.id * 1024 + wall.id % 1024;
          if (!defenderState.hitIds.has(hitKey)) {
            defenderState.hitIds.add(hitKey);
            defenderSys.damageWall(wall.id, off.strength * 0.9);
            if (off.element === "air") {
              attackerSys.notifyAirImpact?.(
                off.isPersistentVortex ? 0.65 : 0.56,
                wall.pos.x,
                wall.pos.y + Math.min(1, wall.height * 0.6),
                wall.pos.z,
                off.vel.x,
                off.vel.y,
                off.vel.z,
                true
              );
            }
            vfx.spawnSparks(
              wall.pos.x,
              wall.pos.y + Math.min(1, wall.height * 0.6),
              wall.pos.z,
              12753761,
              6,
              3
            );
          }
        }
        continue;
      }
      if (wall.kind === "solid") {
        defenderSys.damageWall(wall.id, off.strength);
        attackerSys.consumeOffense(off.id);
        consumedIds.add(off.id);
        vfx.spawnBlastFlash(off.pos.x, Math.max(0.4, off.pos.y), off.pos.z, getElementAccentHex(off.element), 1.6 + off.radius, 0.22);
        vfx.spawnShockRing(off.pos.x, off.pos.y * 0.5 + 0.25, off.pos.z, 14251782, 2.2);
        vfx.spawnSparks(off.pos.x, off.pos.y, off.pos.z, 12753761, 14, 5.2);
        pushEvent?.({
          kind: "clash",
          fxKind: "wall_solid",
          element: off.element,
          hitStop: 0,
          cameraShake: 0.08,
          x: off.pos.x,
          y: Math.max(0.4, off.pos.y),
          z: off.pos.z
        });
        break;
      }
      if (wall.kind === "fire_wall") {
        if (off.element === "water") {
          attackerSys.consumeOffense(off.id);
          consumedIds.add(off.id);
          defenderSys.damageWall(wall.id, off.strength * 0.45);
          defenderSys.notifyFireImpact?.(0.85, true, off.pos.x, Math.max(0.5, off.pos.y), off.pos.z, 0, 0, 0, true);
          vfx.spawnBlastFlash(off.pos.x, Math.max(0.5, off.pos.y), off.pos.z, 16317180, 2, 0.24);
          vfx.spawnSteamCloud(off.pos.x, Math.max(0.5, off.pos.y), off.pos.z, 14, 1.55);
          vfx.spawnShockRing(off.pos.x, 0.5, off.pos.z, 15857145, 2.8);
          setClashLabel("STEAM VAPOR!");
          pushEvent?.({
            kind: "clash",
            fxKind: "steam",
            element: off.element,
            label: "STEAM VAPOR!",
            hitStop: 0,
            cameraShake: 0.12,
            x: off.pos.x,
            y: Math.max(0.5, off.pos.y),
            z: off.pos.z
          });
        } else {
          attackerSys.consumeOffense(off.id);
          consumedIds.add(off.id);
          defenderSys.damageWall(wall.id, off.strength * 0.85);
          vfx.spawnBlastFlash(off.pos.x, Math.max(0.5, off.pos.y), off.pos.z, 16347926, 1.8, 0.22);
          vfx.spawnSparks(off.pos.x, off.pos.y, off.pos.z, 16347926, 12, 5.4);
          pushEvent?.({
            kind: "clash",
            fxKind: "wall_fire",
            element: off.element,
            hitStop: 0,
            cameraShake: 0.08,
            x: off.pos.x,
            y: Math.max(0.5, off.pos.y),
            z: off.pos.z
          });
        }
        break;
      }
      if (wall.kind === "water_redirect") {
        if (off.element === "fire") {
          attackerSys.consumeOffense(off.id);
          consumedIds.add(off.id);
          attackerSys.notifyFireImpact?.(0.75, true, off.pos.x, Math.max(0.6, off.pos.y), off.pos.z, 0, 0, 0, true);
          defenderSys.damageWall(wall.id, off.strength * 0.65);
          vfx.spawnSteamCloud(off.pos.x, Math.max(0.6, off.pos.y), off.pos.z, 10, 1.25);
          vfx.spawnShockRing(off.pos.x, 0.6, off.pos.z, 8246268, 2);
          setClashLabel("FIRE EXTINGUISHED!");
          pushEvent?.({
            kind: "clash",
            fxKind: "extinguish",
            element: off.element,
            label: "FIRE EXTINGUISHED!",
            hitStop: 0,
            cameraShake: 0.1,
            x: off.pos.x,
            y: Math.max(0.6, off.pos.y),
            z: off.pos.z
          });
          break;
        } else if (!attackerState.redirectedIds.has(off.id)) {
          attackerState.redirectedIds.add(off.id);
          const len = Math.max(0.01, Math.hypot(dx, dz));
          const rx = dx / len;
          const rz = dz / len;
          const spd = Math.max(12, Math.hypot(off.vel.x, off.vel.z));
          const tx = -rz;
          const tz = rx;
          _tmpRedirectVel.set((rx * 0.65 + tx * 0.75) * spd, 0.8, (rz * 0.65 + tz * 0.75) * spd);
          attackerSys.redirectOffense(off.id, _tmpRedirectVel);
          defenderSys.damageWall(wall.id, off.strength * 0.45);
          vfx.spawnShockRing(off.pos.x, 0.9, off.pos.z, 3718648, 1.8);
          setClashLabel("WATER REDIRECT!");
          pushEvent?.({
            kind: "clash",
            fxKind: "redirect_water",
            element: off.element,
            label: "WATER REDIRECT!",
            hitStop: 0,
            cameraShake: 0.08,
            x: off.pos.x,
            y: 0.9,
            z: off.pos.z
          });
          break;
        }
      }
      if (wall.kind === "air_redirect") {
        if (!attackerState.redirectedIds.has(off.id)) {
          attackerState.redirectedIds.add(off.id);
          const len = Math.max(0.01, Math.hypot(dx, dz));
          const rx = dx / len;
          const rz = dz / len;
          const spd = Math.max(14, Math.hypot(off.vel.x, off.vel.z) * 1.1);
          const tx = rz;
          const tz = -rx;
          _tmpRedirectVel.set((rx * 0.55 + tx * 0.85) * spd, 1.1, (rz * 0.55 + tz * 0.85) * spd);
          attackerSys.redirectOffense(off.id, _tmpRedirectVel);
          defenderSys.damageWall(wall.id, off.strength * 0.42);
          vfx.spawnShockRing(off.pos.x, 0.9, off.pos.z, 14742270, 2);
          setClashLabel("WIND DEFLECT!");
          pushEvent?.({
            kind: "clash",
            fxKind: "redirect_air",
            element: off.element,
            label: "WIND DEFLECT!",
            hitStop: 0,
            cameraShake: 0.08,
            x: off.pos.x,
            y: 0.9,
            z: off.pos.z
          });
          break;
        }
      }
    }
  }
}
const _combatEventsScratch = [];
function resolveElementalCombat(playerPos, playerAirY, playerElement, playerSys, playerWaterSys, playerFireSys, playerAirSys, playerState, enemyPos, enemyAirY, enemyElement, enemySys, enemyWaterSys, enemyFireSys, enemyAirSys, enemyState, vfx, dt = 0.016, playerEarthSys, enemyEarthSys, collectEvents = false) {
  _pOffenses.length = 0;
  _eOffenses.length = 0;
  _pWalls.length = 0;
  _eWalls.length = 0;
  _reflectedToP.length = 0;
  _reflectedToE.length = 0;
  if (collectEvents) _combatEventsScratch.length = 0;
  const pushNetEvent = collectEvents ? (ev) => _combatEventsScratch.push(ev) : void 0;
  playerSys.collectOffenses(_pOffenses);
  playerSys.collectWalls(_pWalls);
  if (playerEarthSys && playerEarthSys !== playerSys) {
    playerEarthSys.collectWalls(_pWalls);
  }
  enemySys.collectOffenses(_eOffenses);
  enemySys.collectWalls(_eWalls);
  if (enemyEarthSys && enemyEarthSys !== enemySys) {
    enemyEarthSys.collectWalls(_eWalls);
  }
  let hitStop = 0;
  let cameraShake = 0;
  let clashLabel = null;
  let closeCall = null;
  const setClashLabel = (msg) => {
    clashLabel = msg;
  };
  const consumedP = /* @__PURE__ */ new Set();
  const consumedE = /* @__PURE__ */ new Set();
  const applyTornadoVortex = (ownerAirSys, incoming, incomingSys, consumedIncoming, targetPos, targetAirY, targetState) => {
    const info = ownerAirSys.getActiveTornadoInfo();
    if (!info || !info.active) return;
    const { pos: tPos, charge, suctionRadius } = info;
    const captureRadius = 1.28 + charge * 0.55;
    const swirlStrength = 0.45 + charge * 0.95;
    for (let i = 0; i < incoming.length; i++) {
      const o = incoming[i];
      if (o.isAreaPush || o.isPersistentVortex || consumedIncoming.has(o.id)) continue;
      const dx = tPos.x - o.pos.x;
      const dy = tPos.y - o.pos.y;
      const dz = tPos.z - o.pos.z;
      const dist = Math.hypot(dx, dy * 0.55, dz);
      if (dist > suctionRadius + o.radius) continue;
      if (dist < captureRadius + o.radius * 0.45) {
        incomingSys.consumeOffense(o.id);
        consumedIncoming.add(o.id);
        ownerAirSys.captureSwirlingObject(getElementAccentHex(o.element), 0.78 + o.radius * 0.58);
        vfx.spawnShockRing(tPos.x, Math.max(0.25, tPos.y * 0.5), tPos.z, 8246268, 2 + charge * 0.8);
        vfx.spawnSparks(o.pos.x, Math.max(0.3, o.pos.y), o.pos.z, getElementAccentHex(o.element), 7, 3.6);
        setClashLabel("VORTEX CAPTURE!");
      } else {
        const horizD = Math.max(0.05, Math.hypot(dx, dz));
        const nx = dx / horizD;
        const nz = dz / horizD;
        const tx = -nz;
        const tz = nx;
        const orbSpd = (12 + charge * 11) * swirlStrength;
        _tmpRedirectVel.set(
          (nx * 0.68 + tx * 0.78) * orbSpd,
          THREE.MathUtils.clamp(dy * 3.5, -6, 7),
          (nz * 0.68 + tz * 0.78) * orbSpd
        );
        incomingSys.redirectOffense(o.id, _tmpRedirectVel);
      }
    }
    if (!targetState.ko && targetState.reaction !== "knockdown" && targetState.reaction !== "getup") {
      const fdx = tPos.x - targetPos.x;
      const fdy = tPos.y - (targetAirY + 0.9);
      const fdz = tPos.z - targetPos.z;
      const fDist = Math.hypot(fdx, fdy * 0.5, fdz);
      if (fDist <= suctionRadius && fDist > 0.15) {
        const proximity = 1 - fDist / suctionRadius;
        const nx = fdx / Math.max(0.05, Math.hypot(fdx, fdz));
        const nz = fdz / Math.max(0.05, Math.hypot(fdx, fdz));
        const tx = -nz;
        const tz = nx;
        const pullAccel = (14 + charge * 18) * (0.45 + proximity * 0.75);
        const spinAccel = (16 + charge * 20) * (0.45 + proximity * 0.75);
        targetState.vel.x += (nx * pullAccel + tx * spinAccel) * dt;
        targetState.vel.z += (nz * pullAccel + tz * spinAccel) * dt;
        if (proximity > 0.32 && targetAirY < tPos.y + 0.6) {
          targetState.vel.y = Math.max(targetState.vel.y, 2.2 + charge * 3.2);
          targetState.wasLaunched = true;
        }
      }
    }
  };
  applyTornadoVortex(playerAirSys, _eOffenses, enemySys, consumedE, enemyPos, enemyAirY, enemyState);
  applyTornadoVortex(enemyAirSys, _pOffenses, playerSys, consumedP, playerPos, playerAirY, playerState);
  handleWallsVsOffenses(_pOffenses, playerSys, _eWalls, enemySys, playerState, enemyState, consumedP, vfx, setClashLabel, pushNetEvent);
  handleWallsVsOffenses(_eOffenses, enemySys, _pWalls, playerSys, enemyState, playerState, consumedE, vfx, setClashLabel, pushNetEvent);
  for (let i = 0; i < _pOffenses.length; i++) {
    const po = _pOffenses[i];
    if (po.isAreaPush || consumedP.has(po.id)) continue;
    for (let j = 0; j < _eOffenses.length; j++) {
      const eo = _eOffenses[j];
      if (eo.isAreaPush || consumedE.has(eo.id)) continue;
      const dx = po.pos.x - eo.pos.x;
      const dy = po.pos.y - eo.pos.y;
      const dz = po.pos.z - eo.pos.z;
      const hitR = po.radius + eo.radius + 0.15;
      if (dx * dx + dy * dy + dz * dz > hitR * hitR) continue;
      const mx = (po.pos.x + eo.pos.x) * 0.5;
      const my = Math.max(0.3, (po.pos.y + eo.pos.y) * 0.5);
      const mz = (po.pos.z + eo.pos.z) * 0.5;
      const fireVsWater = po.element === "fire" && eo.element === "water" || po.element === "water" && eo.element === "fire";
      if (fireVsWater) {
        (po.element === "fire" ? playerFireSys : enemyFireSys).notifyFireImpact?.(0.92, true, mx, my, mz, 0, 0, 0, true);
        vfx.spawnBlastFlash(mx, my, mz, 16777215, 2.9, 0.3);
        vfx.spawnSteamCloud(mx, my, mz, 16, 1.65);
        vfx.spawnShockRing(mx, my, mz, 16317180, 3.6);
        setClashLabel("STEAM CLASH!");
        cameraShake = Math.max(cameraShake, 0.22);
        const pFireBonus = po.element === "fire" ? 1.12 : 1;
        const eFireBonus = eo.element === "fire" ? 1.12 : 1;
        const pPow = po.strength * pFireBonus;
        const ePow = eo.strength * eFireBonus;
        if (pPow > ePow * 1.25) {
          if (!eo.isPersistentVortex) {
            enemySys.consumeOffense(eo.id);
            consumedE.add(eo.id);
          }
        } else if (ePow > pPow * 1.25) {
          if (!po.isPersistentVortex) {
            playerSys.consumeOffense(po.id);
            consumedP.add(po.id);
          }
        } else {
          if (!po.isPersistentVortex) {
            playerSys.consumeOffense(po.id);
            consumedP.add(po.id);
          }
          if (!eo.isPersistentVortex) {
            enemySys.consumeOffense(eo.id);
            consumedE.add(eo.id);
          }
        }
        hitStop = Math.max(hitStop, 0.048);
        pushNetEvent?.({
          kind: "clash",
          fxKind: "steam",
          element: "fire",
          label: "STEAM CLASH!",
          hitStop: 0.048,
          cameraShake: 0.22,
          x: mx,
          y: my,
          z: mz
        });
      } else {
        vfx.spawnBlastFlash(mx, my, mz, 16774064, 2.6, 0.28);
        vfx.spawnShockRing(mx, my, mz, 16774064, 3.4);
        vfx.spawnSparks(mx, my, mz, 16765286, 16, 6.2);
        setClashLabel("ELEMENTAL CLASH!");
        cameraShake = Math.max(cameraShake, 0.19);
        if (po.strength > eo.strength * 1.35) {
          if (!eo.isPersistentVortex) {
            enemySys.consumeOffense(eo.id);
            consumedE.add(eo.id);
          }
        } else if (eo.strength > po.strength * 1.35) {
          if (!po.isPersistentVortex) {
            playerSys.consumeOffense(po.id);
            consumedP.add(po.id);
          }
        } else {
          if (!po.isPersistentVortex) {
            playerSys.consumeOffense(po.id);
            consumedP.add(po.id);
          }
          if (!eo.isPersistentVortex) {
            enemySys.consumeOffense(eo.id);
            consumedE.add(eo.id);
          }
        }
        hitStop = Math.max(hitStop, 0.03);
        pushNetEvent?.({
          kind: "clash",
          fxKind: "clash",
          element: po.element,
          label: "ELEMENTAL CLASH!",
          hitStop: 0.03,
          cameraShake: 0.19,
          x: mx,
          y: my,
          z: mz
        });
      }
    }
  }
  const checkFireOnWaterAndExtinguish = (offenses) => {
    for (let i = 0; i < offenses.length; i++) {
      const o = offenses[i];
      if (o.element === "fire" && o.pos.y <= 1.15) {
        const evapP = playerWaterSys.evaporateAt?.(o.pos.x, o.pos.z, o.radius + 0.55) ?? false;
        const evapE = enemyWaterSys.evaporateAt?.(o.pos.x, o.pos.z, o.radius + 0.55) ?? false;
        const inLake = playerWaterSys.isInArenaWater?.(o.pos.x, o.pos.z) ?? false;
        if (evapP || evapE || inLake && seededRandom() < 0.25) {
          vfx.spawnSteamCloud(o.pos.x, 0.25, o.pos.z, 5, 0.9);
        }
      } else if (o.element !== "fire" && o.pos.y <= 2.1) {
        const extRadius = o.radius + 0.9;
        const dousedP = playerFireSys.extinguishAt?.(o.pos.x, o.pos.z, extRadius) ?? false;
        const dousedE = enemyFireSys.extinguishAt?.(o.pos.x, o.pos.z, extRadius) ?? false;
        if (dousedP || dousedE) {
          if (o.element === "water") {
            (dousedP ? playerFireSys : enemyFireSys).notifyFireImpact?.(0.64, true, o.pos.x, 0.35, o.pos.z, 0, 0, 0, true);
            vfx.spawnSteamCloud(o.pos.x, 0.35, o.pos.z, 7, 1.05);
            setClashLabel("FIRE EXTINGUISHED!");
          } else {
            vfx.spawnSparks(o.pos.x, 0.3, o.pos.z, o.element === "air" ? 14742270 : 12753761, 7, 3.6);
          }
        }
      }
    }
  };
  checkFireOnWaterAndExtinguish(_pOffenses);
  checkFireOnWaterAndExtinguish(_eOffenses);
  const checkGroundFireBurn = (pos, airY, el, st, victimSide) => {
    if (el === "fire" || st.ko || st.reaction !== "none" || st.groundBurnCooldown > 0 || airY > 0.72) return;
    const f1 = playerFireSys.getNearestActiveGroundFire?.(pos.x, pos.z);
    const f2 = enemyFireSys.getNearestActiveGroundFire?.(pos.x, pos.z);
    if (f1 && f1.dist < 0.88 || f2 && f2.dist < 0.88) {
      st.groundBurnCooldown = 0.88;
      st.hp = Math.max(0, st.hp - 4);
      st.ko = st.hp <= 0;
      (f1 && f1.dist < 0.88 ? playerFireSys : enemyFireSys).notifyFireImpact?.(0.48, false, pos.x, airY + 0.35, pos.z, 0, 0, 0, true);
      vfx.spawnSparks(pos.x, airY + 0.35, pos.z, 16347926, 6, 3.2);
      pushNetEvent?.({
        kind: "hit",
        attackerSide: victimSide === "player" ? "enemy" : "player",
        victimSide,
        hitKind: "burn",
        element: "fire",
        damage: 4,
        launch: false,
        hitStop: 0,
        cameraShake: 0,
        x: pos.x,
        y: airY + 0.35,
        z: pos.z
      });
    }
  };
  checkGroundFireBurn(playerPos, playerAirY, playerElement, playerState, "player");
  checkGroundFireBurn(enemyPos, enemyAirY, enemyElement, enemyState, "enemy");
  const applyOffensesToTarget = (offenses, attackerState, attackerSys, targetPos, targetAirY, targetElement, targetState, consumedIds, skipRedirectedCheck = true, attackerSide = "player", victimSide = "enemy") => {
    if (targetState.ko) return;
    const targetCenterY = targetAirY + 0.95;
    const bodyRadius = 0.44;
    if (!closeCall && targetState.reaction !== "knockdown" && targetState.reaction !== "getup") {
      for (let i = 0; i < offenses.length; i++) {
        const o = offenses[i];
        if (consumedIds.has(o.id) || targetState.hitIds.has(o.id) || targetState.grazedIds.has(o.id)) continue;
        if (o.isPersistentVortex || o.isAreaPush) continue;
        if (skipRedirectedCheck && attackerState.redirectedIds.has(o.id)) continue;
        const dx = targetPos.x - o.pos.x;
        const dy = targetCenterY - o.pos.y;
        const dz = targetPos.z - o.pos.z;
        const hitDist = o.radius + bodyRadius;
        const d3 = Math.hypot(dx, dy * 0.72, dz);
        if (d3 <= hitDist + 0.44) {
          const speed = Math.hypot(o.vel.x, o.vel.z);
          if (targetState.invulnAge > 0 && d3 <= hitDist + 0.34) {
            targetState.grazedIds.add(o.id);
            closeCall = {
              x: (targetPos.x + o.pos.x) * 0.5,
              y: Math.max(0.45, (targetCenterY + o.pos.y) * 0.5),
              z: (targetPos.z + o.pos.z) * 0.5,
              dodged: true
            };
            break;
          } else if (d3 > hitDist && speed > 5 && dx * o.vel.x + dz * o.vel.z >= 0 && o.damage >= 12) {
            targetState.grazedIds.add(o.id);
            if (seededRandom() < 0.36) {
              closeCall = {
                x: (targetPos.x + o.pos.x) * 0.5,
                y: Math.max(0.45, (targetCenterY + o.pos.y) * 0.5),
                z: (targetPos.z + o.pos.z) * 0.5,
                dodged: false
              };
              break;
            }
          }
        }
      }
    }
    if (targetState.reaction === "knockdown" || targetState.reaction === "getup" || targetState.invulnAge > 0) {
      return;
    }
    for (let i = 0; i < offenses.length; i++) {
      const o = offenses[i];
      if (consumedIds.has(o.id)) continue;
      if (targetState.hitIds.has(o.id)) continue;
      if (skipRedirectedCheck && attackerState.redirectedIds.has(o.id)) continue;
      const dx = targetPos.x - o.pos.x;
      const dy = targetCenterY - o.pos.y;
      const dz = targetPos.z - o.pos.z;
      const hitDist = o.radius + bodyRadius;
      const dyWeighted = o.isAreaPush ? dy * 0.45 : dy * 0.72;
      if (dx * dx + dyWeighted * dyWeighted + dz * dz > hitDist * hitDist) continue;
      targetState.hitIds.add(o.id);
      if (!o.isAreaPush && !o.isPersistentVortex) {
        attackerSys.consumeOffense(o.id);
      } else if (o.element === "air") {
        attackerSys.notifyAirImpact?.(
          o.isPersistentVortex ? 0.72 : 0.62,
          targetPos.x,
          targetCenterY,
          targetPos.z,
          o.vel.x,
          o.vel.y,
          o.vel.z,
          true
        );
      }
      let dmg = o.damage;
      if (o.element === "fire" && targetElement === "water") {
        dmg *= 1.06;
        vfx.spawnSteamCloud(targetPos.x, targetCenterY, targetPos.z, 5, 0.85);
      }
      targetState.hp = Math.max(0, targetState.hp - dmg);
      targetState.ko = targetState.hp <= 0;
      let kx = dx;
      let kz = dz;
      const distLen = Math.hypot(kx, kz);
      if (distLen > 0.05) {
        kx /= distLen;
        kz /= distLen;
      } else {
        const vLen = Math.max(0.01, Math.hypot(o.vel.x, o.vel.z));
        kx = o.vel.x / vLen;
        kz = o.vel.z / vLen;
      }
      targetState.vel.x = kx * o.knockback;
      targetState.vel.z = kz * o.knockback;
      targetState.reactionStyle = "jab_head";
      targetState.reactionHitLocalX = 0;
      targetState.reactionHitRelY = Math.max(0.4, Math.min(1.65, o.pos.y - targetAirY));
      targetState.reactionHitLocalZ = 1;
      const shouldLaunch = targetState.ko || o.causesKnockdown || o.launchVy >= 2.8;
      targetState.reactionKipUp = !targetState.ko && targetState.hp < targetState.maxHp * 0.5;
      if (shouldLaunch) {
        const launchPop = targetState.wasInFlight && !targetState.ko ? Math.min(2.8, Math.max(1.6, o.launchVy * 0.52)) : o.launchVy < 3.4 && !targetState.ko ? Math.min(2.7, Math.max(1.9, o.launchVy * 0.75)) : Math.max(3.4, o.launchVy);
        targetState.vel.y = Math.max(targetState.vel.y * 0.25, launchPop);
        targetState.wasLaunched = true;
        targetState.reaction = "launched";
        targetState.reactionAge = 0;
        targetState.reactionDuration = 0.65;
        hitStop = Math.max(hitStop, 0.055);
        cameraShake = Math.max(cameraShake, 0.28);
      } else {
        targetState.reaction = "hitstun";
        targetState.reactionAge = 0;
        targetState.reactionDuration = 0.34;
        hitStop = Math.max(hitStop, 0.032);
        cameraShake = Math.max(cameraShake, 0.15);
      }
      const fxColor = getElementAccentHex(o.element);
      const impactScale = (shouldLaunch ? 2.6 : 1.7) + o.radius * 0.9;
      vfx.spawnBlastFlash(targetPos.x, targetCenterY, targetPos.z, fxColor, impactScale, shouldLaunch ? 0.3 : 0.22);
      vfx.spawnShockRing(targetPos.x, targetCenterY * 0.7, targetPos.z, fxColor, shouldLaunch ? 3.8 : 2.3);
      if (shouldLaunch) {
        vfx.spawnShockRing(targetPos.x, targetAirY + 0.08, targetPos.z, 16777215, 3.2);
      }
      vfx.spawnSparks(targetPos.x, targetCenterY, targetPos.z, fxColor, shouldLaunch ? 20 : 12, shouldLaunch ? 6.8 : 4.6);
      pushNetEvent?.({
        kind: "hit",
        attackerSide,
        victimSide,
        hitKind: "bending",
        element: o.element,
        damage: dmg,
        launch: shouldLaunch,
        hitStop: shouldLaunch ? 0.055 : 0.032,
        cameraShake: shouldLaunch ? 0.28 : 0.15,
        x: targetPos.x,
        y: targetCenterY,
        z: targetPos.z
      });
      break;
    }
  };
  applyOffensesToTarget(_pOffenses, playerState, playerSys, enemyPos, enemyAirY, enemyElement, enemyState, consumedP, true, "player", "enemy");
  applyOffensesToTarget(_eOffenses, enemyState, enemySys, playerPos, playerAirY, playerElement, playerState, consumedE, true, "enemy", "player");
  if (_reflectedToP.length > 0) {
    applyOffensesToTarget(_reflectedToP, playerState, playerSys, playerPos, playerAirY, playerElement, playerState, consumedP, false, "player", "player");
  }
  if (_reflectedToE.length > 0) {
    applyOffensesToTarget(_reflectedToE, enemyState, enemySys, enemyPos, enemyAirY, enemyElement, enemyState, consumedE, false, "enemy", "enemy");
  }
  return {
    hitStop,
    cameraShake,
    clashLabel,
    closeCall,
    events: collectEvents && _combatEventsScratch.length > 0 ? _combatEventsScratch : void 0
  };
}
const _meleeWallsScratch = [];
const _segAB = new THREE.Vector3();
const _segAP = new THREE.Vector3();
const _segClosest = new THREE.Vector3();
const _wallClosest = new THREE.Vector3();
function closestPointOnSeg(a, b, p, out) {
  _segAB.subVectors(b, a);
  const lenSq = _segAB.lengthSq();
  if (lenSq < 1e-6) return out.copy(b);
  _segAP.subVectors(p, a);
  const t = Math.max(0, Math.min(1, _segAP.dot(_segAB) / lenSq));
  return out.copy(a).addScaledVector(_segAB, t);
}
function resolveMeleeComboStrike(attackerPos, attackerAirY, attackerHeading, attackerElement, kind, comboStep, limbPrevPos, limbCurPos, impactStyle, reachMul, defenderPos, defenderAirY, defenderHeading, defenderState, attackerState, playerEarthSys, enemyEarthSys, vfx, isDuel, defenderWindingUp = false) {
  const fwdX = Math.sin(attackerHeading);
  const fwdZ = Math.cos(attackerHeading);
  const fxHex = getElementAccentHex(attackerElement);
  _meleeWallsScratch.length = 0;
  playerEarthSys.collectWalls(_meleeWallsScratch);
  if (enemyEarthSys) enemyEarthSys.collectWalls(_meleeWallsScratch);
  const chipDmg = comboStep === 2 ? 22 : 10;
  for (let i = 0; i < _meleeWallsScratch.length; i++) {
    const w = _meleeWallsScratch[i];
    if (w.kind !== "solid") continue;
    if (limbCurPos.y > w.pos.y + w.height + 0.35 || limbCurPos.y < w.pos.y - 0.25) continue;
    const wallTargetY = Math.max(w.pos.y + 0.15, Math.min(w.pos.y + w.height, limbCurPos.y));
    const wallCenter = _segClosest.set(w.pos.x, wallTargetY, w.pos.z);
    const closest = closestPointOnSeg(limbPrevPos, limbCurPos, wallCenter, _wallClosest);
    const dx = closest.x - w.pos.x;
    const dz = closest.z - w.pos.z;
    const contactR = w.radius + 0.28;
    if (dx * dx + dz * dz <= contactR * contactR) {
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const cx = w.pos.x + dx / len * w.radius;
      const cz = w.pos.z + dz / len * w.radius;
      playerEarthSys.damageWall(w.id, chipDmg);
      enemyEarthSys?.damageWall(w.id, chipDmg);
      vfx.spawnStrikeBurst(cx, limbCurPos.y, cz, fwdX, 0.1, fwdZ, 14071164, comboStep === 2 ? 1.65 : 1.15);
      vfx.spawnSparks(cx, limbCurPos.y, cz, 12753761, comboStep === 2 ? 11 : 7, 4.2);
      return {
        hit: false,
        hitWall: true,
        hitStop: comboStep === 2 ? 0.05 : 0.032,
        cameraShake: comboStep === 2 ? 0.13 : 0.07,
        closeCall: null,
        damage: chipDmg,
        launch: false,
        contactX: cx,
        contactY: limbCurPos.y,
        contactZ: cz
      };
    }
  }
  if (!isDuel || defenderState.ko) {
    return { hit: false, hitWall: false, hitStop: 0, cameraShake: 0, closeCall: null };
  }
  if (defenderState.reaction === "knockdown" || defenderState.reaction === "getup") {
    return { hit: false, hitWall: false, hitStop: 0, cameraShake: 0, closeCall: null };
  }
  const defFootY = defenderAirY + 0.18;
  const defHeadY = defenderAirY + 1.69;
  const clampY = Math.max(defFootY, Math.min(defHeadY, limbCurPos.y));
  const targetPt = _segClosest.set(defenderPos.x, clampY, defenderPos.z);
  _segAB.subVectors(limbCurPos, limbPrevPos);
  const segLenSq = _segAB.lengthSq();
  let tSeg = 1;
  if (segLenSq > 1e-6) {
    _segAP.subVectors(targetPt, limbPrevPos);
    tSeg = Math.max(0, Math.min(1, _segAP.dot(_segAB) / segLenSq));
  }
  const limbX = limbPrevPos.x + _segAB.x * tSeg;
  const limbY = limbPrevPos.y + _segAB.y * tSeg;
  const limbZ = limbPrevPos.z + _segAB.z * tSeg;
  const estRelY = Math.max(0.18, Math.min(1.69, limbY - defenderAirY));
  const zoneRadius = estRelY >= 1.38 ? 0.165 : estRelY >= 0.96 ? 0.235 : estRelY >= 0.55 ? 0.2 : 0.15;
  const ldx = defenderPos.x - limbX;
  const ldy = clampY - limbY;
  const ldz = defenderPos.z - limbZ;
  const limbHorizDist = Math.hypot(ldx, ldz);
  const limbDist = Math.hypot(ldx, ldy * 0.72, ldz);
  const limbHitThresh = zoneRadius + (kind === "kick" ? 0.24 : 0.2) * reachMul;
  const bdx = defenderPos.x - attackerPos.x;
  const bdz = defenderPos.z - attackerPos.z;
  const bodyDist = Math.hypot(bdx, bdz);
  const bodyDy = Math.abs(defenderAirY - attackerAirY);
  const forwardDot = bodyDist > 0.05 ? bdx / bodyDist * fwdX + bdz / bodyDist * fwdZ : 1;
  const limbFwdExt = (limbCurPos.x - attackerPos.x) * fwdX + (limbCurPos.z - attackerPos.z) * fwdZ;
  const minFwdExt = kind === "kick" ? 0.34 : 0.26;
  const maxPocket = (kind === "kick" ? 1.28 : 1.08) * reachMul;
  const pocketHit = bodyDist <= maxPocket && bodyDy <= 1.15 && forwardDot >= 0.48 && limbFwdExt >= minFwdExt && limbHorizDist <= 0.62 * reachMul;
  if (defenderState.invulnAge > 0) {
    if (bodyDist <= maxPocket + 0.42 && bodyDy <= 1.25 && forwardDot >= 0.22) {
      return {
        hit: false,
        hitWall: false,
        hitStop: 0,
        cameraShake: 0,
        closeCall: {
          x: (attackerPos.x + defenderPos.x) * 0.5,
          y: clampY,
          z: (attackerPos.z + defenderPos.z) * 0.5,
          dodged: true
        }
      };
    }
    return { hit: false, hitWall: false, hitStop: 0, cameraShake: 0, closeCall: null };
  }
  if (limbDist > limbHitThresh && !pocketHit) {
    if ((comboStep >= 1 || kind === "kick") && limbDist <= limbHitThresh + 0.28 && bodyDy <= 1.15 && seededRandom() < 0.26) {
      return {
        hit: false,
        hitWall: false,
        hitStop: 0,
        cameraShake: 0,
        closeCall: {
          x: THREE.MathUtils.lerp(limbX, defenderPos.x, 0.5),
          y: clampY,
          z: THREE.MathUtils.lerp(limbZ, defenderPos.z, 0.5),
          dodged: false
        }
      };
    }
    return { hit: false, hitWall: false, hitStop: 0, cameraShake: 0, closeCall: null };
  }
  const surfDx = limbX - defenderPos.x;
  const surfDz = limbZ - defenderPos.z;
  const surfLen = Math.hypot(surfDx, surfDz);
  const surfNx = surfLen > 0.02 ? surfDx / surfLen : -fwdX;
  const surfNz = surfLen > 0.02 ? surfDz / surfLen : -fwdZ;
  const contactX = defenderPos.x + surfNx * zoneRadius;
  const contactY = Math.max(defenderAirY + 0.28, Math.min(defenderAirY + 1.66, estRelY + defenderAirY));
  const contactZ = defenderPos.z + surfNz * zoneRadius;
  const defFwdX = Math.sin(defenderHeading);
  const defFwdZ = Math.cos(defenderHeading);
  const defLeftX = Math.cos(defenderHeading);
  const defLeftZ = -Math.sin(defenderHeading);
  const relOffX = contactX - defenderPos.x;
  const relOffZ = contactZ - defenderPos.z;
  const invZoneR = 1 / Math.max(0.14, zoneRadius);
  const hitLocalX = THREE.MathUtils.clamp((relOffX * defLeftX + relOffZ * defLeftZ) * invZoneR, -1, 1);
  const hitLocalZ = THREE.MathUtils.clamp((relOffX * defFwdX + relOffZ * defFwdZ) * invZoneR, -1, 1);
  const hitRelY = Math.max(0.22, Math.min(1.7, contactY - defenderAirY));
  const isFinisher = comboStep >= 3 || comboStep >= 2 && impactStyle === "uppercut";
  const isHeavyStep = comboStep === 2 && !isFinisher;
  const isCounterHit = defenderWindingUp && !defenderState.ko;
  const baseDmg = comboStep === 0 ? kind === "kick" ? 8 : 7 : comboStep === 1 ? kind === "kick" ? 11 : 10 : comboStep === 2 ? kind === "kick" ? 15 : 13 : kind === "kick" ? 21 : 19;
  const dmg = isCounterHit ? Math.round(baseDmg * 1.35) : baseDmg;
  defenderState.hp = Math.max(0, defenderState.hp - dmg);
  defenderState.ko = defenderState.hp <= 0;
  attackerState.energy = Math.min(attackerState.maxEnergy, attackerState.energy + (isCounterHit ? 8 : 5));
  const baseKx = bodyDist > 0.05 ? bdx / bodyDist : fwdX;
  const baseKz = bodyDist > 0.05 ? bdz / bodyDist : fwdZ;
  const segH = Math.hypot(_segAB.x, _segAB.z);
  let kx = baseKx;
  let kz = baseKz;
  if (segH > 0.015) {
    const lvX = _segAB.x / segH;
    const lvZ = _segAB.z / segH;
    const sideMix = impactStyle === "hook_left" || impactStyle === "hook_right" ? 0.36 : 0.14;
    const mx = baseKx * (1 - sideMix) + lvX * sideMix;
    const mz = baseKz * (1 - sideMix) + lvZ * sideMix;
    const mLen = Math.hypot(mx, mz);
    if (mLen > 0.05) {
      kx = mx / mLen;
      kz = mz / mLen;
    }
  }
  let kb = isFinisher ? impactStyle === "uppercut" ? 6.6 : 11.8 : isHeavyStep ? kind === "kick" ? 6.8 : 5.6 : comboStep === 1 ? kind === "kick" ? 5.2 : 4.3 : kind === "kick" ? 4 : 2.7;
  if (isCounterHit) kb *= 1.32;
  defenderState.vel.x = kx * kb;
  defenderState.vel.z = kz * kb;
  defenderState.reactionStyle = impactStyle;
  defenderState.reactionHitLocalX = hitLocalX;
  defenderState.reactionHitRelY = hitRelY;
  defenderState.reactionHitLocalZ = hitLocalZ;
  let burstNx = kx;
  let burstNy = 0.12;
  let burstNz = kz;
  if (impactStyle === "uppercut") {
    burstNx = kx * 0.45;
    burstNy = 0.85;
    burstNz = kz * 0.45;
  } else if (impactStyle === "hook_left") {
    burstNx = -kz * 0.72 + kx * 0.55;
    burstNy = 0.06;
    burstNz = kx * 0.72 + kz * 0.55;
  } else if (impactStyle === "hook_right") {
    burstNx = kz * 0.72 + kx * 0.55;
    burstNy = 0.06;
    burstNz = -kx * 0.72 + kz * 0.55;
  }
  defenderState.reactionKipUp = !defenderState.ko && defenderState.hp < defenderState.maxHp * 0.5;
  if (isFinisher || defenderState.ko) {
    const launchPop = defenderState.wasInFlight && !defenderState.ko ? impactStyle === "uppercut" ? 2.8 : 2.4 : impactStyle === "uppercut" ? 5.4 : 3.3;
    defenderState.vel.y = Math.max(defenderState.vel.y * 0.25, launchPop);
    defenderState.wasLaunched = true;
    defenderState.reaction = "launched";
    defenderState.reactionAge = 0;
    defenderState.reactionDuration = 0.65 + (isCounterHit ? 0.1 : 0);
    vfx.spawnBlastFlash(contactX, contactY, contactZ, fxHex, isCounterHit ? 2.65 : 2.35, 0.26);
    vfx.spawnStrikeBurst(contactX, contactY, contactZ, burstNx, burstNy, burstNz, fxHex, isCounterHit ? 3.25 : 2.9);
    vfx.spawnShockRing(defenderPos.x, contactY * 0.72, defenderPos.z, isCounterHit ? 16774064 : fxHex, isCounterHit ? 3.65 : 3.2);
    vfx.spawnSparks(contactX, contactY, contactZ, fxHex, 18, 6.8);
    if (isCounterHit) {
      vfx.spawnSparks(contactX, contactY, contactZ, 16774064, 10, 6.2);
    }
    return {
      hit: true,
      hitWall: false,
      hitStop: 0.088 + (isCounterHit ? 0.024 : 0),
      cameraShake: 0.29 + (isCounterHit ? 0.05 : 0),
      closeCall: null,
      counterHit: isCounterHit,
      damage: dmg,
      launch: true,
      contactX,
      contactY,
      contactZ
    };
  }
  defenderState.reaction = "hitstun";
  defenderState.reactionAge = 0;
  defenderState.reactionDuration = (isHeavyStep ? 0.39 : comboStep === 1 ? 0.33 : 0.27) + (isCounterHit ? 0.1 : 0);
  const hitScale = isHeavyStep ? 1.85 : comboStep === 1 ? 1.5 : 1.2;
  vfx.spawnBlastFlash(contactX, contactY, contactZ, fxHex, hitScale + (isCounterHit ? 0.35 : 0), 0.18);
  vfx.spawnStrikeBurst(contactX, contactY, contactZ, burstNx, burstNy, burstNz, fxHex, (isHeavyStep ? 2.45 : comboStep === 1 ? 2 : 1.65) + (isCounterHit ? 0.45 : 0));
  vfx.spawnShockRing(contactX, contactY * 0.72, contactZ, isCounterHit ? 16774064 : fxHex, (isHeavyStep ? 2.4 : comboStep === 1 ? 1.9 : 1.55) + (isCounterHit ? 0.55 : 0));
  vfx.spawnSparks(contactX, contactY, contactZ, fxHex, isHeavyStep ? 14 : comboStep === 1 ? 11 : 9, isHeavyStep ? 5.6 : 4.8);
  if (isCounterHit) {
    vfx.spawnSparks(contactX, contactY, contactZ, 16774064, 10, 6.2);
  }
  return {
    hit: true,
    hitWall: false,
    hitStop: (isHeavyStep ? 0.07 : comboStep === 1 ? 0.056 : 0.044) + (isCounterHit ? 0.024 : 0),
    cameraShake: (isHeavyStep ? 0.2 : comboStep === 1 ? 0.15 : 0.11) + (isCounterHit ? 0.05 : 0),
    closeCall: null,
    counterHit: isCounterHit,
    damage: dmg,
    launch: false,
    contactX,
    contactY,
    contactZ
  };
}
class EnemyAIController {
  constructor() {
    __publicField(this, "strafeDir", 1);
    __publicField(this, "strafeTimer", 1.8);
    __publicField(this, "attackCooldown", 1.45);
    __publicField(this, "meleeCooldown", 0.35);
    __publicField(this, "rideTimer", 0);
    __publicField(this, "rideCooldown", 5.5);
    __publicField(this, "dodgeCooldown", 1.25);
    __publicField(this, "specialCooldown", 7.5);
    __publicField(this, "trapCooldown", 12);
    // Long-press special flight state (balanced mix of ground combat & occasional sky bouts)
    __publicField(this, "flightActive", false);
    __publicField(this, "flightHoldElapsed", 0);
    __publicField(this, "flightHoldTarget", 0);
    __publicField(this, "flightSessionTimer", 0);
    __publicField(this, "flightDescendTimer", 0);
    __publicField(this, "flightCooldown", 7.5);
    __publicField(this, "flightDesiredHeight", 2.6);
    __publicField(this, "playerHighTime", 0);
    __publicField(this, "airJumpTimer", 0.6);
    __publicField(this, "activeChargeType", null);
    __publicField(this, "chargeElapsed", 0);
    __publicField(this, "chargeTarget", 0);
    __publicField(this, "meleeBurstRemaining", 0);
  }
  reset() {
    this.strafeDir = seededRandom() < 0.5 ? 1 : -1;
    this.strafeTimer = 1.6;
    this.attackCooldown = 1.15;
    this.meleeCooldown = 0.35;
    this.rideTimer = 0;
    this.rideCooldown = 4.6;
    this.dodgeCooldown = 1.15;
    this.specialCooldown = 7;
    this.trapCooldown = 11.5;
    this.flightActive = false;
    this.flightHoldElapsed = 0;
    this.flightHoldTarget = 0;
    this.flightSessionTimer = 0;
    this.flightDescendTimer = 0;
    this.flightCooldown = 7.2 + seededRandom() * 2.5;
    this.flightDesiredHeight = 2.5;
    this.playerHighTime = 0;
    this.airJumpTimer = 0.5;
    this.activeChargeType = null;
    this.chargeElapsed = 0;
    this.chargeTarget = 0;
    this.meleeBurstRemaining = 0;
  }
  cancelFlight() {
    this.flightActive = false;
    this.flightHoldTarget = 0;
    this.flightHoldElapsed = 0;
    this.flightDescendTimer = 0;
    this.flightCooldown = Math.max(this.flightCooldown, 5.5);
  }
  update(dt, enemyPos, playerPos, enemyElement, enemyState, playerState, playerActionTimer, enemyActionTimer, incomingThreatDist, enemyAirY = 0, playerAirY = 0, difficulty = 1) {
    const out = {
      analog: { x: 0, y: 0 },
      dodgeDir: 0,
      riding: false,
      specialFlight: false,
      ascend: false,
      descend: false,
      jump: false,
      charging: false,
      chargeLevel: 0,
      chargeType: null,
      triggerAttack: null,
      triggerSpecial: false,
      triggerTrap: false,
      triggerMelee: null
    };
    if (enemyState.ko || playerState.ko || enemyState.reaction !== "none") {
      this.activeChargeType = null;
      this.chargeElapsed = 0;
      this.meleeBurstRemaining = 0;
      if (enemyState.ko || enemyState.reaction === "launched" || enemyState.reaction === "knockdown" || enemyState.reaction === "getup") {
        this.flightActive = false;
        this.flightHoldElapsed = 0;
        this.flightHoldTarget = 0;
        this.flightDescendTimer = 0;
      }
      out.specialFlight = this.flightActive;
      return out;
    }
    const diff = THREE.MathUtils.clamp(difficulty, 0.75, 2.25);
    const cdScale = 1 / Math.pow(diff, 0.44);
    const isAirOrFire = enemyElement === "fire" || enemyElement === "air";
    const dx = playerPos.x - enemyPos.x;
    const dz = playerPos.z - enemyPos.z;
    const dist = Math.hypot(dx, dz);
    const airGap = playerAirY - enemyAirY;
    this.strafeTimer -= dt;
    if (this.strafeTimer <= 0) {
      this.strafeDir = seededRandom() < 0.5 ? 1 : -1;
      this.strafeTimer = (0.95 + seededRandom() * 1.25) * Math.max(0.65, cdScale);
    }
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.meleeCooldown = Math.max(0, this.meleeCooldown - dt);
    this.rideCooldown = Math.max(0, this.rideCooldown - dt);
    this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
    this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    this.trapCooldown = Math.max(0, this.trapCooldown - dt);
    this.flightCooldown = Math.max(0, this.flightCooldown - dt);
    this.airJumpTimer = Math.max(0, this.airJumpTimer - dt);
    if (playerAirY > 2.6) {
      this.playerHighTime = Math.min(4, this.playerHighTime + dt);
    } else {
      this.playerHighTime = Math.max(0, this.playerHighTime - dt * 1.9);
    }
    const playerIsSustainedHigh = this.playerHighTime >= 1.05;
    if (this.flightActive) {
      this.flightSessionTimer -= dt;
      const shouldLand = this.flightSessionTimer <= 0 && !playerIsSustainedHigh;
      if (shouldLand) {
        out.descend = true;
        this.flightDescendTimer += dt;
        if (enemyAirY <= 1.25 || this.flightDescendTimer >= 1.55) {
          this.flightActive = false;
          this.flightDescendTimer = 0;
          this.flightCooldown = (isAirOrFire ? 12.5 : 14.5) + seededRandom() * 6.5 * cdScale;
        }
      } else {
        this.flightDescendTimer = 0;
        const desiredAlt = playerIsSustainedHigh ? THREE.MathUtils.clamp(playerAirY + 0.35, 2.2, 22) : this.flightDesiredHeight;
        const altDiff = desiredAlt - enemyAirY;
        if (altDiff > 0.45) out.ascend = true;
        else if (altDiff < -0.58 && enemyAirY > 1.35) out.descend = true;
      }
      out.specialFlight = this.flightActive;
    } else if (this.flightHoldTarget > 0) {
      this.flightHoldElapsed += dt;
      if (this.flightHoldElapsed >= this.flightHoldTarget) {
        this.flightHoldTarget = 0;
        this.flightHoldElapsed = 0;
        this.flightActive = true;
        this.flightDescendTimer = 0;
        this.flightSessionTimer = playerIsSustainedHigh ? 4.8 : 2.8 + seededRandom() * 1.4;
        this.flightDesiredHeight = playerIsSustainedHigh ? THREE.MathUtils.clamp(playerAirY + 0.45, 2.4, 22) : 2 + seededRandom() * 1.2;
        out.specialFlight = true;
        out.ascend = true;
      }
    } else if (playerIsSustainedHigh && airGap > 1.6 && this.flightCooldown <= 3.6 && seededRandom() < dt * 1.45 || this.flightCooldown <= 0 && seededRandom() < dt * ((isAirOrFire ? 0.09 : 0.065) * diff)) {
      this.flightHoldTarget = 0.34;
      this.flightHoldElapsed = 0;
    }
    if (this.activeChargeType !== null) {
      const maxHold = getMaxChargeHoldSeconds(enemyElement, this.activeChargeType);
      const extraCost = this.chargeElapsed / maxHold * MAX_CHARGE_EXTRA_ENERGY;
      const baseCost = ATTACK_BASE_ENERGY[this.activeChargeType];
      this.chargeElapsed += dt;
      const level = Math.min(1, this.chargeElapsed / maxHold);
      const lowEnergy = enemyState.energy < baseCost + extraCost + 4;
      if (this.chargeElapsed >= this.chargeTarget || lowEnergy || dist < 1.55 && Math.abs(airGap) < 1.6) {
        out.triggerAttack = { type: this.activeChargeType, charge: level };
        this.activeChargeType = null;
        this.chargeElapsed = 0;
        this.attackCooldown = (1.35 + seededRandom() * 0.8) * cdScale;
        return out;
      }
      out.charging = true;
      out.chargeLevel = level;
      out.chargeType = this.activeChargeType;
      return out;
    }
    const verticalClose = Math.abs(airGap) < 1.65;
    if (this.meleeBurstRemaining > 0 && enemyActionTimer > 0.08 && enemyActionTimer <= 0.35 && this.meleeCooldown <= 0 && dist < 2.55 && verticalClose && playerState.reaction !== "knockdown") {
      out.triggerMelee = seededRandom() < (this.meleeBurstRemaining === 1 ? 0.42 : 0.62) ? "punch" : "kick";
      this.meleeBurstRemaining--;
      this.meleeCooldown = this.meleeBurstRemaining > 0 ? 0.14 : (0.34 + seededRandom() * 0.24) * cdScale;
      return out;
    }
    if (enemyActionTimer > 0.08) {
      return out;
    }
    const dodgeChanceScale = THREE.MathUtils.clamp(diff, 0.8, 1.65);
    if (incomingThreatDist < 4.4 || dist < 2.15 && verticalClose && playerActionTimer > 0.05) {
      if (this.dodgeCooldown <= 0 && enemyState.energy >= 8 && seededRandom() < (dist < 2.15 ? 0.36 : 0.46) * dodgeChanceScale) {
        this.meleeBurstRemaining = 0;
        out.dodgeDir = this.strafeDir > 0 ? 1 : -1;
        this.dodgeCooldown = (1.15 + seededRandom() * 0.65) * cdScale;
        return out;
      }
      if (incomingThreatDist < 4.2 && this.attackCooldown <= 0.35 && enemyState.energy >= ATTACK_BASE_ENERGY.leg1) {
        out.triggerAttack = { type: "leg1", charge: seededRandom() < 0.35 * dodgeChanceScale ? 0.35 : 0 };
        this.attackCooldown = 1.65 * cdScale;
        return out;
      }
    }
    if (enemyElement !== "air" && this.specialCooldown <= 0 && enemyState.energy >= 30 && dist < 11.5 && seededRandom() < dt * (0.45 * diff)) {
      out.triggerSpecial = true;
      this.specialCooldown = 8.2 * cdScale;
    }
    if (this.trapCooldown <= 0 && enemyState.energy >= 46 && dist >= 1.8 && dist <= 12.5 && playerState.reaction === "none" && seededRandom() < dt * (0.34 * diff)) {
      out.triggerTrap = true;
      this.trapCooldown = 20.5 - Math.min(5, (diff - 1) * 4.5);
      return out;
    }
    if (!out.specialFlight) {
      if (this.rideTimer > 0) {
        this.rideTimer -= dt;
        if (enemyState.energy < 10 || dist < 4.2 && airGap < 1) {
          this.rideTimer = 0;
        } else {
          out.riding = true;
          const nx2 = dx / Math.max(0.01, dist);
          const nz2 = dz / Math.max(0.01, dist);
          out.analog.x = THREE.MathUtils.clamp(nx2 * 0.8 + -nz2 * this.strafeDir * 0.5, -1, 1);
          out.analog.y = THREE.MathUtils.clamp(nz2 * 0.8 + nx2 * this.strafeDir * 0.5, -1, 1);
          return out;
        }
      } else if (dist > 7.4 && this.rideCooldown <= 0 && enemyState.energy > 42 && seededRandom() < dt * (1.15 * diff)) {
        this.rideTimer = 1.8 + seededRandom() * 1.1;
        this.rideCooldown = 6.2 * cdScale;
      }
    }
    const wantsBrawl = dist < 3.6 && verticalClose;
    const preferredMin = wantsBrawl ? 1.12 : out.specialFlight ? 2.4 : enemyElement === "air" ? 2.4 : 2;
    const preferredMax = out.specialFlight ? 6.2 : enemyElement === "fire" ? 4.8 : 5.4;
    const nx = dx / Math.max(0.01, dist);
    const nz = dz / Math.max(0.01, dist);
    const sx = -nz * this.strafeDir;
    const sz = nx * this.strafeDir;
    let fwdFactor = 0.28;
    if (dist > preferredMax) fwdFactor = 0.9;
    else if (dist < preferredMin) fwdFactor = -0.04;
    else if (wantsBrawl && dist > 1.35) fwdFactor = 0.45;
    const strafeWeight = dist < 4.5 ? 0.78 : 0.42;
    out.analog.x = THREE.MathUtils.clamp(nx * fwdFactor + sx * strafeWeight, -1, 1);
    out.analog.y = THREE.MathUtils.clamp(nz * fwdFactor + sz * strafeWeight, -1, 1);
    if (!out.specialFlight && incomingThreatDist < 2.8 && seededRandom() < dt * (1.45 * diff)) {
      out.jump = true;
    }
    if (dist < 2.45 && verticalClose && this.meleeCooldown <= 0 && playerState.reaction !== "knockdown") {
      if (this.meleeBurstRemaining <= 0) {
        const comboRoll = seededRandom();
        this.meleeBurstRemaining = comboRoll < 0.28 ? 3 : comboRoll < 0.65 ? 2 : comboRoll < 0.88 ? 1 : 0;
      } else {
        this.meleeBurstRemaining--;
      }
      out.triggerMelee = seededRandom() < 0.54 ? "punch" : "kick";
      this.meleeCooldown = this.meleeBurstRemaining > 0 ? 0.12 : (0.34 + seededRandom() * 0.24) * cdScale;
      return out;
    }
    const effectiveRange = out.specialFlight ? 14.5 : 11.5;
    if (this.attackCooldown <= 0 && dist < effectiveRange && playerState.reaction !== "knockdown") {
      const roll = seededRandom();
      let chosen = "hand1";
      if (roll < 0.36) chosen = "hand1";
      else if (roll < 0.68) chosen = "hand2";
      else if (roll < 0.92) chosen = "leg2";
      else chosen = "leg1";
      if (enemyElement === "air" && chosen === "leg2" && dist > 4.2) {
        chosen = "hand2";
      }
      const cost = ATTACK_BASE_ENERGY[chosen];
      if (enemyState.energy >= cost) {
        const chargeProb = THREE.MathUtils.clamp((playerActionTimer <= 0 ? 0.52 : 0.3) * diff, 0.25, 0.78);
        const wantsCharge = enemyState.energy >= cost + 14 && seededRandom() < chargeProb;
        if (wantsCharge) {
          const maxHold = getMaxChargeHoldSeconds(enemyElement, chosen);
          this.activeChargeType = chosen;
          this.chargeElapsed = 0;
          this.chargeTarget = Math.min(maxHold, 0.4 + seededRandom() * (maxHold * 0.7));
          out.charging = true;
          out.chargeLevel = 0.02;
          out.chargeType = chosen;
        } else {
          out.triggerAttack = { type: chosen, charge: 0 };
          this.attackCooldown = (1.35 + seededRandom() * 0.85) * cdScale;
        }
      }
    }
    return out;
  }
}
function aiOutputToControllerInput(aiOut, targetSlot) {
  return {
    analog: { x: aiOut.analog.x, y: aiOut.analog.y },
    jump: aiOut.jump,
    dodgeDir: aiOut.dodgeDir,
    ascend: aiOut.ascend,
    descend: aiOut.descend,
    triggerAttack: aiOut.triggerAttack ? { ...aiOut.triggerAttack } : null,
    triggerMelee: aiOut.triggerMelee,
    triggerSpecial: aiOut.triggerSpecial,
    triggerTrap: aiOut.triggerTrap,
    chargeType: aiOut.chargeType,
    charging: aiOut.charging,
    riding: aiOut.specialFlight ? "special" : aiOut.riding ? "normal" : "none",
    specialFlight: aiOut.specialFlight,
    targetSlot
  };
}
export {
  ATTACK_BASE_ENERGY,
  CombatVfxSystem,
  EnemyAIController,
  MAX_CHARGE_EXTRA_ENERGY,
  MAX_CHARGE_HOLD_SECONDS,
  aiOutputToControllerInput,
  createFighterCombatState,
  getMaxChargeHoldSeconds,
  resetFighterCombatState,
  resolveElementalCombat,
  resolveMeleeComboStrike,
  stepFighterBodyPhysics
};
