var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
import { getActiveGameplayRng } from "../utils/rng.js";
let _nextEarthCombatId = 1;
const EARTH_THEME_PALETTES = {
  training: {
    rock: 10391936,
    darkRock: 6775390,
    spike: 11969418,
    dustA: 12889744,
    dustB: 10194041,
    ring: 13662806
  },
  earth: {
    rock: 12883044,
    darkRock: 8804667,
    spike: 14201211,
    dustA: 14596486,
    dustB: 11831384,
    ring: 13935672
  },
  fire: {
    rock: 7034450,
    darkRock: 4535605,
    spike: 9660763,
    dustA: 8283229,
    dustB: 5390399,
    ring: 16739886
  },
  air: {
    rock: 11187384,
    darkRock: 7372935,
    spike: 12963538,
    dustA: 13752539,
    dustB: 10135469,
    ring: 6011606
  },
  water: {
    rock: 8032934,
    darkRock: 4874357,
    spike: 10665170,
    dustA: 11190997,
    dustB: 7507105,
    ring: 7133439
  }
};
function createRockTextureSet() {
  const size = 512;
  const colCanvas = document.createElement("canvas");
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext("2d");
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");
  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = "#c4bdb4";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#d4d4d4";
    rCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 5) {
      const wave = Math.sin(y * 0.085) * 24 + Math.cos(y * 0.23) * 12 + Math.sin(y * 0.51) * 6;
      const shade = Math.max(80, Math.min(242, 186 + wave));
      const warmTint = Math.sin(y * 0.045) * 14;
      cCtx.fillStyle = `rgba(${Math.round(Math.min(255, shade + warmTint))},${Math.round(shade)},${Math.round(Math.max(60, shade - warmTint * 0.85))},0.34)`;
      cCtx.fillRect(0, y, size, 4);
      const bShade = Math.max(40, Math.min(235, 132 + wave * 1.45));
      bCtx.fillStyle = `rgba(${Math.round(bShade)},${Math.round(bShade)},${Math.round(bShade)},0.34)`;
      bCtx.fillRect(0, y, size, 3);
    }
    for (let p = 0; p < 46; p++) {
      const px = p * 113 % size;
      const py = p * 179 % size;
      const rad = 22 + p % 5 * 14;
      const grad = cCtx.createRadialGradient(px, py, 2, px, py, rad);
      const kind = p % 3;
      if (kind === 0) {
        grad.addColorStop(0, "rgba(236,228,214,0.22)");
      } else if (kind === 1) {
        grad.addColorStop(0, "rgba(138,128,116,0.24)");
      } else {
        grad.addColorStop(0, "rgba(168,154,126,0.20)");
      }
      grad.addColorStop(1, "rgba(160,160,160,0)");
      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.arc(px, py, rad, 0, Math.PI * 2);
      cCtx.fill();
    }
    for (let i = 0; i < 4200; i++) {
      const x = (i * 73 + Math.floor(i / 13) * 11) % size;
      const y = (i * 139 + Math.floor(i / 7) * 19) % size;
      const r = 1 + i % 3;
      const kind = i % 5;
      if (kind === 0) {
        cCtx.fillStyle = "rgba(248,244,236,0.28)";
        bCtx.fillStyle = "rgba(232,232,232,0.36)";
        rCtx.fillStyle = "rgba(155,155,155,0.35)";
      } else if (kind === 1) {
        cCtx.fillStyle = "rgba(72,66,60,0.30)";
        bCtx.fillStyle = "rgba(26,26,26,0.42)";
        rCtx.fillStyle = "rgba(250,250,250,0.30)";
      } else if (kind === 2) {
        cCtx.fillStyle = "rgba(176,144,114,0.22)";
        bCtx.fillStyle = "rgba(182,182,182,0.25)";
        rCtx.fillStyle = "rgba(205,205,205,0.28)";
      } else {
        cCtx.fillStyle = "rgba(116,120,118,0.22)";
        bCtx.fillStyle = "rgba(66,66,66,0.28)";
        rCtx.fillStyle = "rgba(232,232,232,0.24)";
      }
      cCtx.fillRect(x, y, r, r);
      bCtx.fillRect(x, y, r, r);
      rCtx.fillRect(x, y, r + 1, r + 1);
    }
    for (let c = 0; c < 34; c++) {
      let cx = c * 83 % size;
      let cy = c * 131 % size;
      cCtx.strokeStyle = c % 3 === 0 ? "rgba(64,58,52,0.52)" : "rgba(84,76,68,0.38)";
      bCtx.strokeStyle = "rgba(14,14,14,0.78)";
      rCtx.strokeStyle = "rgba(248,248,248,0.55)";
      cCtx.lineWidth = 1.2 + c % 2 * 0.7;
      bCtx.lineWidth = 2.1;
      rCtx.lineWidth = 2;
      cCtx.beginPath();
      bCtx.beginPath();
      rCtx.beginPath();
      cCtx.moveTo(cx, cy);
      bCtx.moveTo(cx, cy);
      rCtx.moveTo(cx, cy);
      for (let s = 0; s < 7; s++) {
        cx += Math.cos(c * 1.7 + s * 1.25) * 24;
        cy += Math.sin(c * 2.1 + s * 0.95) * 18 + 9;
        cCtx.lineTo(cx, cy);
        bCtx.lineTo(cx, cy);
        rCtx.lineTo(cx, cy);
      }
      cCtx.stroke();
      bCtx.stroke();
      rCtx.stroke();
    }
  }
  const albedo = new THREE.CanvasTexture(colCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(2, 2);
  albedo.needsUpdate = true;
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.needsUpdate = true;
  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(2, 2);
  roughness.needsUpdate = true;
  return { albedo, bump, roughness };
}
function applyRockVertexColors(geo, seed, minY, maxY, rootDarken = true) {
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const span = Math.max(0.05, maxY - minY);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, (y - minY) / span));
    const strata = Math.sin(y * 7.8 + seed * 1.9 + x * 0.65) * 0.08 + Math.cos(y * 17.5 - seed * 2.3 + z * 0.8) * 0.045;
    const fleck = Math.sin(x * 11.7 + y * 9.3 - z * 10.1 + seed * 3.7) * 0.05;
    const baseShade = (rootDarken ? 0.72 + hNorm * 0.34 : 0.88 + hNorm * 0.16) + strata + fleck;
    const warmBand = Math.sin(y * 5.2 + seed) * 0.06;
    const r = Math.max(0.56, Math.min(1.16, baseShade + warmBand));
    const g = Math.max(0.55, Math.min(1.14, baseShade + warmBand * 0.2));
    const b = Math.max(0.54, Math.min(1.14, baseShade - warmBand * 0.75));
    colors[i * 3] = r;
    colors[i * 3 + 1] = g;
    colors[i * 3 + 2] = b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}
function createDustCloudTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const puffs = [
      [64, 64, 52, 0.36],
      [48, 60, 36, 0.28],
      [80, 62, 34, 0.28],
      [64, 48, 32, 0.24]
    ];
    for (const [cx, cy, r, a] of puffs) {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      grad.addColorStop(0, `rgba(255,250,240,${a})`);
      grad.addColorStop(0.55, `rgba(218,198,170,${a * 0.48})`);
      grad.addColorStop(1, "rgba(180,160,132,0)");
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
function createFacetedBoulderGeometry(seed, radius = 0.25) {
  const geo = new THREE.DodecahedronGeometry(radius, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 11.3 + seed * 3.1) * Math.cos(v.y * 9.7 - seed * 2.3) * Math.sin(v.z * 13.1 + seed * 1.7);
    const ledge = Math.sin(v.y * 16 + seed * 1.4) * 0.08;
    const scale = 0.84 + Math.abs(n) * 0.36 + ledge;
    v.multiplyScalar(scale);
    if (v.y < -radius * 0.45) v.y *= 0.8;
    pos.setXYZ(i, v.x, v.y, v.z);
    if (uv) {
      uv.setXY(i, (v.x + v.z) * 1.15 + 0.5, v.y * 1.45 + 0.5);
    }
  }
  geo.computeVertexNormals();
  applyRockVertexColors(geo, seed, -radius * 1.1, radius * 1.1, false);
  return geo;
}
function createPillarGeometry(seed, topR = 0.28, botR = 0.58) {
  const geo = new THREE.CylinderGeometry(topR, botR, 1, 8, 5);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const heightRatio = Math.max(0, Math.min(1, v.y));
    const strataStep = Math.sin(heightRatio * 14 + seed) * 0.06;
    const jitter = Math.sin(v.x * 14 + seed * 2.7 + v.y * 6) * Math.cos(v.z * 13 - seed * 1.9 + v.y * 5);
    const radialScale = 0.84 + jitter * 0.28 + strataStep;
    v.x *= radialScale;
    v.z *= radialScale;
    if (heightRatio > 0.32) {
      v.x += Math.sin(seed * 4.1 + heightRatio * 5) * 0.045;
      v.z += Math.cos(seed * 3.3 + heightRatio * 5) * 0.045;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  applyRockVertexColors(geo, seed, 0, 1, true);
  return geo;
}
const MAX_EARTH_MOUNTAINS = 3;
const PLATEAU_FLAT_RADIUS = 0.68;
const PLATEAU_OUTER_WALK_RADIUS = 1.08;
class StoneMasterySystem {
  constructor(isSoftwareGl) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "rocks", []);
    __publicField(this, "dustPuffs", []);
    __publicField(this, "rings", []);
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "textures", []);
    __publicField(this, "rockMat");
    __publicField(this, "darkRockMat");
    __publicField(this, "spikeMat");
    __publicField(this, "currentTheme", "training");
    // Rock-Riding / Ground-Surfing pooled crest
    __publicField(this, "rideGroup", new THREE.Group());
    __publicField(this, "rideCenter");
    __publicField(this, "rideFrontProw");
    __publicField(this, "rideLeftFlank");
    __publicField(this, "rideRightFlank");
    __publicField(this, "rideBlend", 0);
    __publicField(this, "wasRiding", false);
    __publicField(this, "wasMountainRiding", false);
    __publicField(this, "rideTrailTimer", 0);
    __publicField(this, "ridePhase", 0);
    __publicField(this, "rideSideToggle", 1);
    // Persistent Walkable & Destructible Raised Mountains (strictly max 3 standing; 4th buffer slot handles smooth sink-out)
    __publicField(this, "plateaus", []);
    __publicField(this, "plateauFullHeight", 4.2);
    __publicField(this, "activeRideMountainIdx", -1);
    __publicField(this, "mountainShattered", false);
    __publicField(this, "lastRideAlt", 0);
    __publicField(this, "nextMountainSeq", 1);
    __publicField(this, "boulderRiseEventPending", false);
    __publicField(this, "boulderRiseIntensity", 1);
    __publicField(this, "boulderRisePos", { x: 0, y: 0, z: 0 });
    __publicField(this, "earthStompPending", 0);
    __publicField(this, "earthStompPos", { x: 0, y: 0, z: 0 });
    __publicField(this, "pendingThrowSwings", []);
    __publicField(this, "pendingBoulderBreaks", []);
    __publicField(this, "pendingQuakeSpikes", []);
    __publicField(this, "boulderDisturbed", false);
    __publicField(this, "rockRideMountPending", 0);
    __publicField(this, "rockRideVerticalShiftPending", 0);
    __publicField(this, "rockRideVerticalCooldown", 0);
    __publicField(this, "lastMountainVerticalDir", 0);
    __publicField(this, "activeRockTint", new THREE.Color(16777215));
    __publicField(this, "activeDustTint", new THREE.Color(16777215));
    __publicField(this, "activeWetness", 0);
    __publicField(this, "activeEnvIntensity", 0.85);
    const boulderGeoA = createFacetedBoulderGeometry(1.2, 0.52);
    const boulderGeoB = createFacetedBoulderGeometry(4.7, 0.38);
    const pillarGeoA = createPillarGeometry(2.1, 0.34, 0.64);
    const pillarGeoB = createPillarGeometry(6.4, 0.16, 0.56);
    const debrisGeo = createFacetedBoulderGeometry(9.3, 0.16);
    const hurledGeo = createFacetedBoulderGeometry(5.5, 0.78);
    const ringGeo = new THREE.RingGeometry(0.45, 0.82, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.geometries.push(
      boulderGeoA,
      boulderGeoB,
      pillarGeoA,
      pillarGeoB,
      debrisGeo,
      hurledGeo,
      ringGeo
    );
    const { albedo: rockMap, bump: rockBump, roughness: rockRough } = createRockTextureSet();
    const dustTex = createDustCloudTexture();
    this.textures.push(rockMap, rockBump, rockRough, dustTex);
    const initPal = EARTH_THEME_PALETTES.training;
    const rockMat = new THREE.MeshStandardMaterial({
      color: initPal.rock,
      map: rockMap,
      bumpMap: rockBump,
      bumpScale: 0.085,
      roughnessMap: rockRough,
      roughness: 0.94,
      metalness: 0.05,
      flatShading: true,
      vertexColors: true
    });
    const darkRockMat = new THREE.MeshStandardMaterial({
      color: initPal.darkRock,
      map: rockMap,
      bumpMap: rockBump,
      bumpScale: 0.095,
      roughnessMap: rockRough,
      roughness: 0.96,
      metalness: 0.06,
      flatShading: true,
      vertexColors: true
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: initPal.spike,
      map: rockMap,
      bumpMap: rockBump,
      bumpScale: 0.088,
      roughnessMap: rockRough,
      roughness: 0.9,
      metalness: 0.07,
      flatShading: true,
      vertexColors: true
    });
    this.rockMat = rockMat;
    this.darkRockMat = darkRockMat;
    this.spikeMat = spikeMat;
    this.materials.push(rockMat, darkRockMat, spikeMat);
    for (let i = 0; i < 32; i++) {
      const dMat = new THREE.SpriteMaterial({
        map: dustTex,
        color: i % 2 === 0 ? 11902078 : 9994855,
        transparent: true,
        opacity: 0.56,
        depthWrite: false
      });
      this.materials.push(dMat);
      const sprite = new THREE.Sprite(dMat);
      sprite.visible = false;
      this.group.add(sprite);
      this.dustPuffs.push({
        sprite,
        mat: dMat,
        active: false,
        age: 0,
        delay: 0,
        duration: 0.95,
        vel: new THREE.Vector3(),
        baseScale: 1
      });
    }
    const makeRock = (geo, mat, kind) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isSoftwareGl && kind !== "debris";
      mesh.receiveShadow = true;
      mesh.visible = false;
      this.group.add(mesh);
      const item = {
        mesh,
        active: false,
        kind,
        combatId: 0,
        charge: 0,
        wallHp: 0,
        maxWallHp: 1,
        age: 0,
        delay: 0,
        duration: 1,
        origin: new THREE.Vector3(),
        heading: 0,
        hoverOffset: new THREE.Vector3(),
        launchTime: 0,
        launched: false,
        impacted: false,
        vel: new THREE.Vector3(),
        rotSpeed: new THREE.Vector3(),
        baseScale: new THREE.Vector3(1, 1, 1),
        targetHeight: 1,
        tiltX: 0,
        tiltZ: 0,
        hitShakeTimer: 0,
        riseSoundEmitted: false,
        seqIndex: 0
      };
      this.rocks.push(item);
      return item;
    };
    for (let i = 0; i < 4; i++) makeRock(boulderGeoA, rockMat, "boulder");
    for (let i = 0; i < 14; i++) makeRock(boulderGeoB, darkRockMat, "barrage");
    for (let i = 0; i < 28; i++) makeRock(pillarGeoA, darkRockMat, "wall");
    for (let i = 0; i < 18; i++) makeRock(pillarGeoB, spikeMat, "spike");
    for (let i = 0; i < 64; i++) makeRock(debrisGeo, rockMat, "debris");
    for (let i = 0; i < 4; i++) makeRock(hurledGeo, spikeMat, "hurled");
    for (let i = 0; i < 16; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 13662806,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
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
        duration: 0.5,
        maxScale: 2
      });
    }
    const rideCenterGeo = createFacetedBoulderGeometry(7.7, 0.32);
    this.geometries.push(rideCenterGeo);
    this.rideCenter = new THREE.Mesh(rideCenterGeo, rockMat);
    this.rideCenter.scale.set(1.42, 0.72, 1.56);
    this.rideCenter.position.set(0, 0.16, 0.04);
    this.rideCenter.castShadow = !isSoftwareGl;
    this.rideCenter.receiveShadow = true;
    this.rideFrontProw = new THREE.Mesh(pillarGeoB, spikeMat);
    this.rideFrontProw.scale.set(0.95, 0.72, 0.95);
    this.rideFrontProw.position.set(0, -0.05, 0.28);
    this.rideFrontProw.rotation.set(0.82, 0, 0);
    this.rideFrontProw.castShadow = !isSoftwareGl;
    this.rideFrontProw.receiveShadow = true;
    this.rideLeftFlank = new THREE.Mesh(boulderGeoB, darkRockMat);
    this.rideLeftFlank.scale.set(1.08, 0.78, 1.15);
    this.rideLeftFlank.position.set(0.32, 0.1, -0.14);
    this.rideLeftFlank.castShadow = !isSoftwareGl;
    this.rideLeftFlank.receiveShadow = true;
    this.rideRightFlank = new THREE.Mesh(boulderGeoB, darkRockMat);
    this.rideRightFlank.scale.set(1.04, 0.74, 1.12);
    this.rideRightFlank.position.set(-0.31, 0.09, -0.18);
    this.rideRightFlank.castShadow = !isSoftwareGl;
    this.rideRightFlank.receiveShadow = true;
    this.rideGroup.add(
      this.rideCenter,
      this.rideFrontProw,
      this.rideLeftFlank,
      this.rideRightFlank
    );
    this.rideGroup.visible = false;
    this.group.add(this.rideGroup);
    const plateauGeo = new THREE.CylinderGeometry(
      PLATEAU_FLAT_RADIUS,
      PLATEAU_OUTER_WALK_RADIUS,
      this.plateauFullHeight,
      14,
      10
    );
    plateauGeo.translate(0, -this.plateauFullHeight * 0.5, 0);
    const pPos = plateauGeo.attributes.position;
    const pv = new THREE.Vector3();
    for (let i = 0; i < pPos.count; i++) {
      pv.fromBufferAttribute(pPos, i);
      if (pv.y < -0.1) {
        const ang = Math.atan2(pv.z, pv.x);
        const strata = Math.sin(pv.y * 5.6) * 0.075 + Math.cos(pv.y * 12.2) * 0.03;
        const rib = Math.sin(ang * 5 + pv.y * 1.4) * 0.08;
        const crag = Math.sin(pv.x * 4.8 + pv.y * 2.5) * Math.cos(pv.z * 4.9 - pv.y * 2) * 0.095;
        pv.x *= 1 + crag + strata + rib;
        pv.z *= 1 + crag + strata + rib;
      } else {
        pv.y = Math.min(0, pv.y);
      }
      pPos.setXYZ(i, pv.x, pv.y, pv.z);
    }
    plateauGeo.computeVertexNormals();
    applyRockVertexColors(plateauGeo, 3.1, -this.plateauFullHeight, 0, true);
    const ledgeRimGeo = new THREE.CylinderGeometry(
      PLATEAU_FLAT_RADIUS + 0.03,
      PLATEAU_FLAT_RADIUS - 0.1,
      0.2,
      14,
      2
    );
    ledgeRimGeo.translate(0, -0.1, 0);
    const lPos = ledgeRimGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      pv.fromBufferAttribute(lPos, i);
      const ang = Math.atan2(pv.z, pv.x);
      const chip = 0.92 + Math.sin(ang * 7 + pv.y * 9) * 0.11 + Math.cos(ang * 3) * 0.06;
      pv.x *= chip;
      pv.z *= chip;
      if (pv.y >= -0.01) pv.y = 0;
      lPos.setXYZ(i, pv.x, pv.y, pv.z);
    }
    ledgeRimGeo.computeVertexNormals();
    applyRockVertexColors(ledgeRimGeo, 5.9, -0.2, 0, false);
    const rampStepGeo = new THREE.CylinderGeometry(
      PLATEAU_FLAT_RADIUS + 0.08,
      PLATEAU_OUTER_WALK_RADIUS + 0.14,
      this.plateauFullHeight * 0.36,
      12,
      5
    );
    rampStepGeo.translate(0, -this.plateauFullHeight * 0.2, 0);
    const rPos = rampStepGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      pv.fromBufferAttribute(rPos, i);
      const ang = Math.atan2(pv.z, pv.x);
      const shelf = 0.9 + Math.sin(ang * 6 + pv.y * 4.5) * 0.12 + Math.cos(pv.y * 8) * 0.06;
      pv.x *= shelf;
      pv.z *= shelf;
      rPos.setXYZ(i, pv.x, pv.y, pv.z);
    }
    rampStepGeo.computeVertexNormals();
    applyRockVertexColors(rampStepGeo, 8.4, -this.plateauFullHeight * 0.38, 0, true);
    this.geometries.push(plateauGeo, ledgeRimGeo, rampStepGeo);
    for (let slot = 0; slot < MAX_EARTH_MOUNTAINS + 1; slot++) {
      const pGroup = new THREE.Group();
      const plateauCore = new THREE.Mesh(plateauGeo, rockMat);
      plateauCore.castShadow = !isSoftwareGl;
      plateauCore.receiveShadow = true;
      pGroup.add(plateauCore);
      const rampCollar = new THREE.Mesh(rampStepGeo, darkRockMat);
      rampCollar.position.y = -0.05;
      rampCollar.castShadow = !isSoftwareGl;
      rampCollar.receiveShadow = true;
      pGroup.add(rampCollar);
      const rim = new THREE.Mesh(ledgeRimGeo, darkRockMat);
      rim.position.y = -0.04;
      rim.castShadow = !isSoftwareGl;
      rim.receiveShadow = true;
      pGroup.add(rim);
      const buttresses = [];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + slot * 0.35;
        const buttress = new THREE.Mesh(i % 2 === 0 ? pillarGeoA : pillarGeoB, darkRockMat);
        buttress.position.set(Math.cos(a) * 0.78, -this.plateauFullHeight * 0.92, Math.sin(a) * 0.78);
        buttress.scale.set(0.58, 3 + i % 2 * 0.25, 0.58);
        buttress.rotation.set(Math.sin(a) * 0.14, -a, -Math.cos(a) * 0.14);
        buttress.castShadow = !isSoftwareGl;
        buttress.receiveShadow = true;
        pGroup.add(buttress);
        buttresses.push(buttress);
      }
      pGroup.visible = false;
      this.group.add(pGroup);
      this.plateaus.push({
        group: pGroup,
        coreMesh: plateauCore,
        collarMesh: rampCollar,
        rimMesh: rim,
        buttresses,
        active: false,
        state: "idle",
        isRidden: false,
        createdSeq: 0,
        combatId: 9001 + slot,
        pos: new THREE.Vector3(),
        currentHeight: 0,
        targetHeight: 1.32,
        flatRadius: PLATEAU_FLAT_RADIUS,
        walkRadius: PLATEAU_OUTER_WALK_RADIUS,
        hp: 420,
        maxHp: 420,
        age: 0,
        debrisTimer: 0,
        crackTiltX: 0,
        crackTiltZ: 0
      });
    }
  }
  acquireRock(kind) {
    let oldest = null;
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (r.kind !== kind) continue;
      if (!r.active) return r;
      if (!oldest || r.age > oldest.age) oldest = r;
    }
    return oldest;
  }
  spawnRing(x, z, delay, maxScale, duration = 0.48, y = 0.015) {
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
    slot.mesh.scale.setScalar(0.2);
    slot.mesh.visible = delay <= 0;
  }
  spawnDebrisBurst(x, z, delay, count, spread = 2.4, startY = 0.08) {
    for (let i = 0; i < count; i++) {
      const d = this.acquireRock("debris");
      if (!d) return;
      const angle = i / count * Math.PI * 2 + i * 0.7;
      const speed = spread * (0.45 + i * 37 % 10 / 14);
      d.active = true;
      d.age = 0;
      d.delay = delay;
      d.duration = 0.92;
      d.origin.set(x, Math.max(0.05, startY), z);
      d.vel.set(Math.cos(angle) * speed, 2.5 + i * 19 % 10 * 0.25, Math.sin(angle) * speed);
      d.rotSpeed.set(6 + i, 8 - i * 0.5, 5 + i);
      d.baseScale.setScalar(0.75 + i * 13 % 10 * 0.11);
      d.mesh.position.copy(d.origin);
      d.mesh.scale.copy(d.baseScale);
      d.mesh.visible = delay <= 0;
    }
    const dustCount = Math.max(1, Math.min(4, Math.round(count / 3)));
    for (let i = 0; i < dustCount; i++) {
      let slot = null;
      let oldest = this.dustPuffs[0];
      for (let j = 0; j < this.dustPuffs.length; j++) {
        const dp = this.dustPuffs[j];
        if (!dp.active) {
          slot = dp;
          break;
        }
        if (dp.age > oldest.age) oldest = dp;
      }
      if (!slot) slot = oldest;
      if (!slot) continue;
      const angle = i / dustCount * Math.PI * 2 + getActiveGameplayRng().next() * 0.9;
      const spd = spread * 0.42;
      slot.active = true;
      slot.age = 0;
      slot.delay = delay;
      slot.duration = 0.85 + getActiveGameplayRng().next() * 0.25;
      slot.vel.set(Math.cos(angle) * spd, 1.05 + getActiveGameplayRng().next() * 0.65, Math.sin(angle) * spd);
      slot.baseScale = 0.95 + Math.min(1.4, spread * 0.28);
      slot.mat.opacity = 0.54;
      slot.sprite.position.set(x + Math.cos(angle) * 0.22, Math.max(0.18, startY + 0.15), z + Math.sin(angle) * 0.22);
      slot.sprite.scale.setScalar(slot.baseScale * 0.45);
      slot.sprite.visible = delay <= 0;
    }
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    const c = Math.max(0, Math.min(1, charge));
    const sizeScale = 1 + c * 0.85;
    const speedScale = 1 + c * 0.25;
    if (type === "hand1") {
      const sx = charX + fwdX * 0.85 - rightX * 0.12;
      const sz = charZ + fwdZ * 0.85 - rightZ * 0.12;
      const startY = charY > 0.25 ? charY + 0.12 : -0.25;
      const rock = this.acquireRock("boulder");
      if (rock) {
        rock.active = true;
        rock.combatId = _nextEarthCombatId++;
        rock.charge = c;
        rock.age = 0;
        rock.delay = 0.16;
        rock.duration = 3.2;
        rock.origin.set(sx, startY, sz);
        rock.heading = heading;
        rock.hoverOffset.set(sx, charY + 1.48 + c * 0.18, sz);
        rock.launchTime = 0.62;
        rock.launched = false;
        rock.impacted = false;
        rock.vel.set(fwdX * 17.5 * speedScale, 2.2, fwdZ * 17.5 * speedScale);
        rock.rotSpeed.set(4.8, 2.6, -2);
        rock.baseScale.set(1.28 * sizeScale, 1.18 * sizeScale, 1.28 * sizeScale);
        rock.riseSoundEmitted = false;
        rock.seqIndex = 0;
        rock.mesh.position.copy(rock.origin);
        rock.mesh.scale.copy(rock.baseScale);
        rock.mesh.visible = false;
      }
      this.spawnRing(sx, sz, 0.16, 2.8 * sizeScale, 0.55, charY + 0.015);
      this.spawnDebrisBurst(sx, sz, 0.17, 10 + Math.round(c * 8), 2.9 * sizeScale, charY + 0.1);
    } else if (type === "hand2") {
      const count = 6;
      const startY = charY > 0.25 ? charY + 0.15 : -0.24;
      for (let i = 0; i < count; i++) {
        const rock = this.acquireRock("barrage");
        if (!rock) break;
        const sideSign = i % 2 === 0 ? 1 : -1;
        const slotIndex = Math.floor(i / 2);
        const sideDist = sideSign * (0.34 + slotIndex * 0.14);
        const fwdDist = 0.58 - slotIndex * 0.08;
        const hoverY = charY + 1.32 + slotIndex * 0.16;
        const rx = charX + rightX * sideDist + fwdX * fwdDist;
        const rz = charZ + rightZ * sideDist + fwdZ * fwdDist;
        const delay = 0.18 + i * 0.045;
        const worldLaunch = 0.9 + i * 0.22;
        rock.active = true;
        rock.combatId = _nextEarthCombatId++;
        rock.charge = c;
        rock.age = 0;
        rock.delay = delay;
        rock.duration = 3.2;
        rock.origin.set(rx, startY, rz);
        rock.heading = heading;
        rock.hoverOffset.set(rx, hoverY, rz);
        rock.launchTime = worldLaunch - delay;
        rock.launched = false;
        rock.impacted = false;
        rock.riseSoundEmitted = false;
        rock.seqIndex = i;
        rock.vel.set(fwdX * 18.2 * speedScale, 1.45 + slotIndex * 0.18, fwdZ * 18.2 * speedScale);
        rock.rotSpeed.set(5.8, -4, 3.4);
        rock.baseScale.setScalar((1.05 + i % 3 * 0.14) * (1 + c * 0.62));
        rock.mesh.position.copy(rock.origin);
        rock.mesh.scale.copy(rock.baseScale);
        rock.mesh.visible = false;
        this.spawnDebrisBurst(rx, rz, delay + 0.02, 4, 2, charY + 0.1);
      }
      this.spawnRing(charX, charZ, 0.2, 3.6 * (1 + c * 0.45), 0.65, charY + 0.015);
    } else if (type === "leg1") {
      const wallDist = 2.3;
      const count = 7;
      const stompTime = 0.49;
      this.spawnRing(charX + fwdX * 0.35, charZ + fwdZ * 0.35, stompTime, 3.6, 0.65, charY + 0.015);
      this.spawnRing(
        charX + fwdX * wallDist,
        charZ + fwdZ * wallDist,
        stompTime + 0.07,
        4.8 * (1 + c * 0.35),
        0.75,
        charY + 0.015
      );
      for (let i = 0; i < count; i++) {
        const rock = this.acquireRock("wall");
        if (!rock) break;
        const norm = (i - (count - 1) / 2) / ((count - 1) / 2);
        const lateral = norm * (1.85 + c * 0.55);
        const curveFwd = wallDist - Math.abs(norm) * 0.36;
        const px = charX + fwdX * curveFwd + rightX * lateral;
        const pz = charZ + fwdZ * curveFwd + rightZ * lateral;
        const centerBias = 1 - Math.abs(norm) * 0.24;
        const height = (2.75 + c * 1.15) * centerBias + (i % 2 === 0 ? 0.2 : -0.08);
        const hpVal = 200 + c * 160;
        rock.active = true;
        rock.combatId = _nextEarthCombatId++;
        rock.charge = c;
        rock.wallHp = hpVal;
        rock.maxWallHp = hpVal;
        rock.hitShakeTimer = 0;
        rock.riseSoundEmitted = false;
        rock.seqIndex = i;
        rock.age = 0;
        rock.delay = stompTime + Math.abs(norm) * 0.04;
        rock.duration = 9999;
        rock.origin.set(px, charY, pz);
        rock.heading = heading;
        rock.targetHeight = height;
        rock.tiltX = (i % 2 === 0 ? 0.08 : -0.07) + 0.06;
        rock.tiltZ = norm * -0.12;
        rock.baseScale.set(1.32 * (1 + c * 0.3), 0.01, 1.24 * (1 + c * 0.28));
        rock.mesh.position.set(px, charY - 0.05, pz);
        rock.mesh.rotation.set(rock.tiltX, heading + norm * 0.35, rock.tiltZ);
        rock.mesh.scale.copy(rock.baseScale);
        rock.mesh.visible = false;
        this.spawnDebrisBurst(px, pz, stompTime + 0.05, 3, 2.5, charY + 0.14);
      }
    } else if (type === "leg2") {
      const count = 9;
      const stompTime = 0.5;
      this.spawnRing(charX + fwdX * 0.45, charZ + fwdZ * 0.45, stompTime, 3.2 * (1 + c * 0.35), 0.58);
      for (let i = 0; i < count; i++) {
        const rock = this.acquireRock("spike");
        if (!rock) break;
        const dist = 1.5 + i * (1.1 + c * 0.25);
        const jitterLat = (i % 2 === 0 ? 1 : -1) * 0.16;
        const px = charX + fwdX * dist + rightX * jitterLat;
        const pz = charZ + fwdZ * dist + rightZ * jitterLat;
        const stepDelay = stompTime + i * 0.08;
        const height = (1.45 + i / (count - 1) * 1.45) * (1 + c * 0.65);
        rock.active = true;
        rock.combatId = _nextEarthCombatId++;
        rock.charge = c;
        rock.age = 0;
        rock.delay = stepDelay;
        rock.duration = 2.1;
        rock.riseSoundEmitted = false;
        rock.seqIndex = i;
        rock.origin.set(px, 0, pz);
        rock.heading = heading;
        rock.targetHeight = height;
        rock.tiltX = 0.3 + i % 2 * 0.06;
        rock.tiltZ = 0;
        rock.baseScale.set(1.22 * (1 + c * 0.45), 0.01, 1.22 * (1 + c * 0.45));
        rock.mesh.position.set(px, -0.05, pz);
        rock.mesh.rotation.set(0, heading, 0);
        rock.mesh.rotateX(rock.tiltX);
        rock.mesh.scale.copy(rock.baseScale);
        rock.mesh.visible = false;
        this.spawnRing(px, pz, stepDelay, 2.5 * (1 + c * 0.4), 0.52);
        this.spawnDebrisBurst(px, pz, stepDelay + 0.02, 4, 2.7);
      }
    }
  }
  hasSpecialSourceNearby(charX, charZ, otherEarth) {
    const checkSys = (sys) => {
      for (let i = 0; i < sys.rocks.length; i++) {
        const r = sys.rocks[i];
        if (!r.active || r.kind !== "wall" || r.age < r.delay || r.wallHp <= 0) continue;
        const dx = r.mesh.position.x - charX;
        const dz = r.mesh.position.z - charZ;
        if (dx * dx + dz * dz <= 3.8 * 3.8) return true;
      }
      for (let i = 0; i < sys.plateaus.length; i++) {
        const p = sys.plateaus[i];
        if (!p.active || p.state === "sinking" || p.currentHeight < 0.35 || p.hp <= 0) continue;
        const dx = p.pos.x - charX;
        const dz = p.pos.z - charZ;
        const reach = p.walkRadius + 1.65;
        if (dx * dx + dz * dz <= reach * reach) return true;
      }
      return false;
    };
    return checkSys(this) || (otherEarth ? checkSys(otherEarth) : false);
  }
  /**
   * Earth Special: When in close proximity to an Earth Wall or Raised Land Plateau,
   * drops into a Hung Gar pry stance, fractures loose a jagged rock slab, and blasts it toward the enemy!
   */
  triggerSpecialConstructPush(charX, charY, charZ, heading, aimTarget, otherEarth) {
    const maxWallDistSq = 3.8 * 3.8;
    let bestWallIdx = -1;
    let bestWallSys = this;
    let bestWallDistSq = maxWallDistSq;
    let bestPlateauIdx = -1;
    let bestPlateauSys = this;
    let bestPlateauDistSq = Infinity;
    const scanSystem = (sys) => {
      for (let i = 0; i < sys.rocks.length; i++) {
        const r = sys.rocks[i];
        if (!r.active || r.kind !== "wall" || r.age < r.delay || r.wallHp <= 0) continue;
        const dx = r.mesh.position.x - charX;
        const dz = r.mesh.position.z - charZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestWallDistSq) {
          bestWallDistSq = d2;
          bestWallIdx = i;
          bestWallSys = sys;
        }
      }
      for (let i = 0; i < sys.plateaus.length; i++) {
        const p = sys.plateaus[i];
        if (!p.active || p.state === "sinking" || p.currentHeight < 0.35 || p.hp <= 0) continue;
        const dx = p.pos.x - charX;
        const dz = p.pos.z - charZ;
        const d2 = dx * dx + dz * dz;
        const maxPlat = p.walkRadius + 1.65;
        if (d2 <= maxPlat * maxPlat && d2 < bestPlateauDistSq) {
          bestPlateauDistSq = d2;
          bestPlateauIdx = i;
          bestPlateauSys = sys;
        }
      }
    };
    scanSystem(this);
    if (otherEarth) scanSystem(otherEarth);
    if (bestWallIdx < 0 && bestPlateauIdx < 0) {
      return { triggered: false, reason: "Stand right next to an Earth Construct!" };
    }
    this.boulderRiseEventPending = true;
    this.boulderRiseIntensity = 1.04;
    this.boulderRisePos.x = charX;
    this.boulderRisePos.y = charY;
    this.boulderRisePos.z = charZ;
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    let launchX = charX + fwdX * 0.95;
    let launchY = charY + 1.05;
    let launchZ = charZ + fwdZ * 0.95;
    if (bestWallIdx >= 0 && (bestPlateauIdx < 0 || bestWallDistSq <= bestPlateauDistSq)) {
      const anchor = bestWallSys.rocks[bestWallIdx];
      launchX = anchor.mesh.position.x;
      launchY = anchor.origin.y + Math.max(0.85, anchor.targetHeight * 0.55);
      launchZ = anchor.mesh.position.z;
      let chipped = 0;
      for (let i = 0; i < bestWallSys.rocks.length && chipped < 2; i++) {
        const r = bestWallSys.rocks[i];
        if (!r.active || r.kind !== "wall" || r.wallHp <= 0) continue;
        const dx = r.mesh.position.x - launchX;
        const dz = r.mesh.position.z - launchZ;
        if (dx * dx + dz * dz <= 1.8 * 1.8) {
          r.hitShakeTimer = 0.44;
          bestWallSys.damageWall(r.combatId, chipped === 0 ? 105 : 75);
          chipped++;
        }
      }
      bestWallSys.spawnDebrisBurst(launchX, launchZ, 0.08, 6, 2.4, launchY);
      bestWallSys.spawnDebrisBurst(launchX, launchZ, 0.24, 7, 2.8, launchY);
      bestWallSys.spawnRing(launchX, launchZ, 0.36, 3, 0.52, anchor.origin.y + 0.02);
    } else if (bestPlateauIdx >= 0) {
      const plat = bestPlateauSys.plateaus[bestPlateauIdx];
      const dirX = plat.pos.x - charX;
      const dirZ = plat.pos.z - charZ;
      const dLen = Math.hypot(dirX, dirZ);
      const edgeX = dLen > 0.2 ? charX + dirX / dLen * 0.85 : plat.pos.x + fwdX * 0.85;
      const edgeZ = dLen > 0.2 ? charZ + dirZ / dLen * 0.85 : plat.pos.z + fwdZ * 0.85;
      launchX = edgeX;
      launchY = Math.max(charY + 0.9, plat.currentHeight * 0.78);
      launchZ = edgeZ;
      bestPlateauSys.damageWall(plat.combatId, 92);
      bestPlateauSys.spawnDebrisBurst(launchX, launchZ, 0.08, 7, 2.6, launchY);
      bestPlateauSys.spawnDebrisBurst(launchX, launchZ, 0.24, 8, 3.1, launchY);
      bestPlateauSys.spawnRing(launchX, launchZ, 0.36, 3.2, 0.55, Math.max(0.02, plat.currentHeight * 0.8));
    }
    const hurled = this.acquireRock("hurled");
    if (hurled) {
      const holdX = charX + fwdX * 1.15;
      const holdY = Math.max(1.15, charY + 1.25);
      const holdZ = charZ + fwdZ * 1.15;
      hurled.active = true;
      hurled.combatId = _nextEarthCombatId++;
      hurled.charge = 1;
      hurled.age = 0;
      hurled.delay = 0.04;
      hurled.duration = 3.2;
      hurled.origin.set(launchX, launchY, launchZ);
      hurled.heading = heading;
      hurled.hoverOffset.set(holdX, holdY, holdZ);
      hurled.launchTime = 0.41;
      hurled.launched = false;
      hurled.impacted = false;
      const spd = 23.5;
      if (aimTarget) {
        const dx = aimTarget.x - holdX;
        const dy = aimTarget.y - holdY;
        const dz = aimTarget.z - holdZ;
        const horiz = Math.hypot(dx, dz);
        if (horiz > 0.2) {
          const gravComp = Math.min(2.2, horiz / spd * 5.6 * 0.35);
          hurled.vel.set(dx / horiz * spd, dy / horiz * spd + gravComp, dz / horiz * spd);
        } else {
          hurled.vel.set(fwdX * spd, 1.5, fwdZ * spd);
        }
      } else {
        hurled.vel.set(fwdX * spd, 1.5, fwdZ * spd);
      }
      hurled.rotSpeed.set(6.4, 4.1, -4.6);
      hurled.baseScale.set(1.75, 1.58, 1.75);
      hurled.mesh.position.copy(hurled.origin);
      hurled.mesh.scale.copy(hurled.baseScale).multiplyScalar(0.75);
      hurled.mesh.visible = true;
    }
    return { triggered: true };
  }
  update(dt, aimTarget) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active) continue;
      r.age += dt;
      if (r.age < r.delay) {
        r.mesh.visible = false;
        continue;
      }
      r.mesh.visible = true;
      const t = r.age - r.delay;
      if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
        const liftDur = r.kind === "hurled" ? 0.32 : 0.32;
        if (t < r.launchTime) {
          if (!r.riseSoundEmitted && (r.kind === "boulder" || r.kind === "barrage" && r.seqIndex === 0)) {
            r.riseSoundEmitted = true;
            this.boulderRiseEventPending = true;
            this.boulderRiseIntensity = (r.kind === "barrage" ? 0.94 : 0.88) + r.charge * 0.28;
            this.boulderRisePos.x = r.origin.x;
            this.boulderRisePos.y = r.origin.y;
            this.boulderRisePos.z = r.origin.z;
          }
          const p = Math.min(1, t / liftDur);
          const ease = 1 - Math.pow(1 - p, 3);
          const x = THREE.MathUtils.lerp(r.origin.x, r.hoverOffset.x, ease);
          const y = THREE.MathUtils.lerp(r.origin.y, r.hoverOffset.y, ease);
          const z = THREE.MathUtils.lerp(r.origin.z, r.hoverOffset.z, ease);
          const tremor = Math.sin(t * 34) * (r.kind === "hurled" ? 0.032 : 0.018);
          r.mesh.position.set(x + tremor, y + Math.sin(t * 5.5) * 0.03, z);
          r.mesh.rotation.x += r.rotSpeed.x * 0.25 * dt;
          r.mesh.rotation.y += r.rotSpeed.y * 0.25 * dt;
          if (r.kind === "hurled") {
            r.mesh.scale.copy(r.baseScale).multiplyScalar(0.72 + 0.28 * ease);
          } else {
            r.mesh.scale.copy(r.baseScale);
          }
        } else {
          if (!r.launched) {
            r.launched = true;
            if (aimTarget) {
              const spd = Math.hypot(r.vel.x, r.vel.z);
              const dx = aimTarget.x - r.mesh.position.x;
              const dz = aimTarget.z - r.mesh.position.z;
              const horiz = Math.hypot(dx, dz);
              if (horiz > 0.2 && spd > 0.5) {
                const dy = aimTarget.y - r.mesh.position.y;
                const gravComp = Math.min(2.6, horiz / spd * 7.2 * 0.38);
                r.vel.set(dx / horiz * spd, dy / horiz * spd + gravComp, dz / horiz * spd);
              }
            }
            if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
              this.pendingThrowSwings.push({
                intensity: (r.kind === "hurled" ? 1.08 : r.kind === "barrage" ? 0.78 : 0.9) + r.charge * 0.28,
                x: r.mesh.position.x,
                y: r.mesh.position.y,
                z: r.mesh.position.z,
                vx: r.vel.x,
                vy: r.vel.y,
                vz: r.vel.z
              });
            }
          }
          r.vel.y -= (r.kind === "hurled" ? 7.6 : 9.8) * dt;
          r.vel.x *= Math.max(0.85, 1 - 0.12 * dt);
          r.vel.z *= Math.max(0.85, 1 - 0.12 * dt);
          r.mesh.position.addScaledVector(r.vel, dt);
          r.mesh.rotation.x += r.rotSpeed.x * dt;
          r.mesh.rotation.y += r.rotSpeed.y * dt;
          r.mesh.rotation.z += r.rotSpeed.z * dt;
          const floorY = 0.2 * r.baseScale.y;
          if (r.mesh.position.y <= floorY) {
            r.mesh.position.y = floorY;
            if (!r.impacted) {
              r.impacted = true;
              if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
                const baseWeight = r.kind === "hurled" ? 1.24 : r.kind === "boulder" ? 1.05 : 0.84;
                this.pendingBoulderBreaks.push({
                  intensity: baseWeight + r.charge * 0.32,
                  x: r.mesh.position.x,
                  y: r.mesh.position.y,
                  z: r.mesh.position.z,
                  vx: r.vel.x,
                  vy: r.vel.y,
                  vz: r.vel.z
                });
              }
              const impactDown = Math.abs(r.vel.y);
              r.vel.x *= 0.48;
              r.vel.z *= 0.48;
              r.vel.y = Math.min(4.2, Math.max(1.4, impactDown * 0.36));
              r.rotSpeed.multiplyScalar(0.55);
              this.spawnRing(r.mesh.position.x, r.mesh.position.z, 0, r.kind === "hurled" ? 3.4 : 2.1, 0.5);
              this.spawnDebrisBurst(
                r.mesh.position.x,
                r.mesh.position.z,
                0,
                r.kind === "hurled" ? 12 : 6,
                r.kind === "hurled" ? 3.6 : 2.5
              );
            } else {
              r.vel.y = r.vel.y < -1.1 ? -r.vel.y * 0.22 : 0;
              r.vel.multiplyScalar(Math.max(0.1, 1 - 3.8 * dt));
              r.rotSpeed.multiplyScalar(Math.max(0.1, 1 - 3.5 * dt));
            }
          }
          if (t > r.duration - 0.35) {
            const fade = Math.max(0.01, (r.duration - t) / 0.35);
            r.mesh.scale.copy(r.baseScale).multiplyScalar(fade);
          }
          if (t >= r.duration) {
            r.active = false;
            r.mesh.visible = false;
          }
        }
      } else if (r.kind === "wall") {
        if (!r.riseSoundEmitted) {
          r.riseSoundEmitted = true;
          if (r.seqIndex === 3) {
            this.earthStompPending = Math.max(this.earthStompPending, 1.02 + r.charge * 0.24);
            this.earthStompPos.x = r.origin.x;
            this.earthStompPos.y = r.origin.y;
            this.earthStompPos.z = r.origin.z;
            this.boulderRiseEventPending = true;
            this.boulderRiseIntensity = 1.08 + r.charge * 0.22;
            this.boulderRisePos.x = r.origin.x;
            this.boulderRisePos.y = r.origin.y;
            this.boulderRisePos.z = r.origin.z;
          }
        }
        const riseDur = 0.25;
        let hRatio = 1;
        if (t < riseDur) {
          const p = t / riseDur;
          hRatio = 1 - Math.pow(1 - p, 3);
        }
        if (r.hitShakeTimer > 0) {
          r.hitShakeTimer = Math.max(0, r.hitShakeTimer - dt);
          const jx = Math.sin(r.age * 70) * 0.032 * (r.hitShakeTimer / 0.25);
          r.mesh.position.set(r.origin.x + jx, r.origin.y - 0.05, r.origin.z - jx * 0.5);
        } else {
          r.mesh.position.set(r.origin.x, r.origin.y - 0.05, r.origin.z);
        }
        const hpFrac = r.maxWallHp > 0 ? Math.max(0.32, r.wallHp / r.maxWallHp) : 1;
        const heightDamaged = r.targetHeight * hRatio * (0.52 + 0.48 * hpFrac);
        const widthDamaged = 0.76 + 0.24 * hpFrac;
        r.mesh.scale.set(r.baseScale.x * widthDamaged, Math.max(0.01, heightDamaged), r.baseScale.z * widthDamaged);
      } else if (r.kind === "spike") {
        if (!r.riseSoundEmitted) {
          r.riseSoundEmitted = true;
          if (r.seqIndex === 0) {
            this.earthStompPending = Math.max(this.earthStompPending, 1.05 + r.charge * 0.24);
            this.earthStompPos.x = r.origin.x;
            this.earthStompPos.y = r.origin.y;
            this.earthStompPos.z = r.origin.z;
          }
          this.pendingQuakeSpikes.push({
            index: r.seqIndex,
            total: 9,
            intensity: 0.8 + r.seqIndex / 8 * 0.36 + r.charge * 0.28,
            x: r.origin.x,
            y: r.origin.y,
            z: r.origin.z
          });
        }
        const riseDur = 0.18;
        const sinkDur = 0.35;
        let hRatio = 1;
        if (t < riseDur) {
          const p = t / riseDur;
          hRatio = 1 - Math.pow(1 - p, 3);
        } else if (t > r.duration - sinkDur) {
          const p = Math.max(0, (r.duration - t) / sinkDur);
          hRatio = p * p;
        }
        r.mesh.scale.set(r.baseScale.x, Math.max(0.01, r.targetHeight * hRatio), r.baseScale.z);
        if (t >= r.duration) {
          r.active = false;
          r.mesh.visible = false;
        }
      } else if (r.kind === "debris") {
        r.vel.y -= 13.5 * dt;
        r.mesh.position.addScaledVector(r.vel, dt);
        r.mesh.rotation.x += r.rotSpeed.x * dt;
        r.mesh.rotation.y += r.rotSpeed.y * dt;
        if (r.mesh.position.y < 0.04) {
          r.mesh.position.y = 0.04;
          r.vel.y *= -0.35;
          r.vel.x *= 0.6;
          r.vel.z *= 0.6;
        }
        const fade = Math.max(0.01, 1 - t / r.duration);
        r.mesh.scale.copy(r.baseScale).multiplyScalar(fade);
        if (t >= r.duration) {
          r.active = false;
          r.mesh.visible = false;
        }
      }
    }
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active) continue;
      p.age += dt;
      const hpFrac = p.maxHp > 0 ? Math.max(0.3, p.hp / p.maxHp) : 1;
      const chipScaleXZ = 0.84 + 0.16 * hpFrac;
      if (!p.isRidden) {
        if (p.state === "rising") {
          const remain = Math.max(0, p.targetHeight - p.currentHeight);
          const stepSpeed = Math.max(1.2, Math.min(4.2, 2.2 + remain * 1.4));
          p.currentHeight = Math.min(p.targetHeight, p.currentHeight + stepSpeed * dt);
          p.debrisTimer += dt;
          if (p.debrisTimer >= 0.095) {
            p.debrisTimer = 0;
            const ang = p.age * 7.5;
            this.spawnDebrisBurst(
              p.pos.x + Math.cos(ang) * 2.2,
              p.pos.z + Math.sin(ang) * 2.2,
              0,
              2,
              2.4
            );
            this.spawnDebrisBurst(
              p.pos.x - Math.cos(ang) * 2.2,
              p.pos.z - Math.sin(ang) * 2.2,
              0,
              2,
              2.4
            );
          }
          if (p.currentHeight >= p.targetHeight - 5e-3) {
            p.currentHeight = p.targetHeight;
            p.state = "up";
            this.spawnRing(p.pos.x, p.pos.z, 0, 4, 0.55);
            this.spawnDebrisBurst(p.pos.x, p.pos.z, 0, 8, 2.8);
          }
        } else if (p.state === "sinking") {
          p.currentHeight = Math.max(0, p.currentHeight - 3.6 * dt);
          p.debrisTimer += dt;
          if (p.debrisTimer >= 0.12) {
            p.debrisTimer = 0;
            this.spawnDebrisBurst(p.pos.x, p.pos.z, 0, 2, 2.2);
          }
          if (p.currentHeight <= 0.01) {
            p.active = false;
            p.state = "idle";
            p.group.visible = false;
            continue;
          }
        }
      }
      this.syncPlateauVisual(p, dt);
    }
    for (let i = 0; i < this.dustPuffs.length; i++) {
      const dp = this.dustPuffs[i];
      if (!dp.active) continue;
      dp.age += dt;
      if (dp.age < dp.delay) {
        dp.sprite.visible = false;
        continue;
      }
      dp.sprite.visible = true;
      const t = Math.min(1, (dp.age - dp.delay) / dp.duration);
      dp.vel.multiplyScalar(Math.max(0.25, 1 - 1.65 * dt));
      dp.vel.y += 0.65 * dt;
      dp.sprite.position.addScaledVector(dp.vel, dt);
      dp.sprite.scale.setScalar(dp.baseScale * (0.55 + Math.sin(t * Math.PI * 0.78) * 1.9));
      dp.mat.opacity = 0.52 * (1 - Math.pow(t, 1.3));
      if (t >= 1) {
        dp.active = false;
        dp.sprite.visible = false;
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
      ring.mat.opacity = 0.62 * (1 - p);
      if (p >= 1) {
        ring.active = false;
        ring.mesh.visible = false;
      }
    }
  }
  syncPlateauVisual(p, dt) {
    const hpFrac = p.maxHp > 0 ? Math.max(0.3, p.hp / p.maxHp) : 1;
    const chipScaleXZ = 0.86 + 0.14 * hpFrac;
    const effectiveTop = p.isRidden ? p.currentHeight : p.currentHeight * (0.7 + 0.3 * hpFrac);
    const heightWiden = 1 + Math.min(0.28, effectiveTop * 0.02);
    const xzScale = chipScaleXZ * heightWiden;
    const rumble = p.state === "rising" ? Math.sin(p.age * 42) * 8e-3 : 0;
    p.group.scale.set(xzScale, 1, xzScale);
    p.group.position.set(p.pos.x + rumble, effectiveTop - 5e-3, p.pos.z - rumble * 0.6);
    const coreScaleY = Math.max(0.24, (effectiveTop + 0.45) / this.plateauFullHeight);
    p.coreMesh.scale.set(1, coreScaleY, 1);
    const collarScaleY = Math.max(0.18, (effectiveTop + 0.35) / 1.55);
    p.collarMesh.position.y = -0.05;
    p.collarMesh.scale.set(1.02, collarScaleY, 1.02);
    p.rimMesh.position.y = -0.04;
    p.rimMesh.scale.set(1, 1, 1);
    const baseDrop = effectiveTop + 0.25;
    const maxReach = Math.max(0.18, baseDrop - 0.1);
    const buttressH = Math.min(maxReach, effectiveTop * 0.86 + 0.16);
    for (let b = 0; b < p.buttresses.length; b++) {
      const buttress = p.buttresses[b];
      buttress.position.y = -baseDrop;
      buttress.scale.set(0.58, Math.min(maxReach, buttressH + b % 2 * 0.12), 0.58);
    }
    if (dt > 0) {
      p.group.rotation.x = THREE.MathUtils.damp(p.group.rotation.x, p.crackTiltX, 6, dt);
      p.group.rotation.z = THREE.MathUtils.damp(p.group.rotation.z, p.crackTiltZ, 6, dt);
    } else {
      p.group.rotation.x = p.crackTiltX;
      p.group.rotation.z = p.crackTiltZ;
    }
  }
  /**
   * Acquires a free mountain slot while enforcing strictly MAX_EARTH_MOUNTAINS (3).
   * If 3 standing mountains already exist, the first-built mountain smoothly sinks & disappears.
   */
  acquireMountainSlot() {
    let standingCount = 0;
    let oldestStanding = null;
    let sinkingSlot = null;
    let idleSlot = null;
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active) {
        if (!idleSlot) idleSlot = p;
      } else if (p.state === "sinking") {
        if (!sinkingSlot || p.createdSeq < sinkingSlot.createdSeq) {
          sinkingSlot = p;
        }
      } else {
        standingCount++;
        if (!p.isRidden && (!oldestStanding || p.createdSeq < oldestStanding.createdSeq)) {
          oldestStanding = p;
        }
      }
    }
    if (standingCount >= MAX_EARTH_MOUNTAINS && oldestStanding) {
      if (sinkingSlot) {
        sinkingSlot.active = false;
        sinkingSlot.state = "idle";
        sinkingSlot.isRidden = false;
        sinkingSlot.currentHeight = 0;
        sinkingSlot.group.visible = false;
        idleSlot = sinkingSlot;
      }
      oldestStanding.isRidden = false;
      oldestStanding.state = "sinking";
      this.spawnDebrisBurst(oldestStanding.pos.x, oldestStanding.pos.z, 0, 8, 2.4, 0.15);
    }
    if (idleSlot) return idleSlot;
    if (sinkingSlot) {
      sinkingSlot.active = false;
      sinkingSlot.state = "idle";
      sinkingSlot.isRidden = false;
      sinkingSlot.currentHeight = 0;
      sinkingSlot.group.visible = false;
      return sinkingSlot;
    }
    return oldestStanding ?? this.plateaus[0];
  }
  consumeRideShattered() {
    if (!this.mountainShattered) return false;
    this.mountainShattered = false;
    return true;
  }
  getActiveRiddenMountainHeight() {
    if (this.activeRideMountainIdx < 0) return 0;
    const mtn = this.plateaus[this.activeRideMountainIdx];
    return mtn && mtn.active ? mtn.currentHeight : 0;
  }
  updateRockRide(active, isMountainRide, charX, charY, charZ, heading, speedMs, dt, groundY = 0) {
    if (this.rockRideVerticalCooldown > 0) {
      this.rockRideVerticalCooldown = Math.max(0, this.rockRideVerticalCooldown - dt);
    }
    if (active && isMountainRide) {
      this.rideGroup.visible = false;
      this.rideBlend = THREE.MathUtils.damp(this.rideBlend, 0, 14, dt);
      this.wasRiding = false;
      if (!this.wasMountainRiding || this.activeRideMountainIdx < 0) {
        let claimIdx = -1;
        if (!this.wasMountainRiding) {
          for (let i = 0; i < this.plateaus.length; i++) {
            const p = this.plateaus[i];
            if (!p.active || p.state === "sinking" || p.hp <= 0) continue;
            const dx = charX - p.pos.x;
            const dz = charZ - p.pos.z;
            const heightWiden = 1 + Math.min(0.28, p.currentHeight * 0.02);
            if (dx * dx + dz * dz <= (p.flatRadius * heightWiden * 1.15) ** 2 && Math.abs(charY - p.currentHeight) <= 1.25) {
              claimIdx = i;
              break;
            }
          }
          if (claimIdx < 0) {
            const slot = this.acquireMountainSlot();
            claimIdx = this.plateaus.indexOf(slot);
            slot.active = true;
            slot.state = "rising";
            slot.isRidden = true;
            slot.createdSeq = this.nextMountainSeq++;
            slot.age = 0;
            slot.debrisTimer = 0;
            slot.hp = 420;
            slot.maxHp = 420;
            slot.crackTiltX = 0;
            slot.crackTiltZ = 0;
            slot.pos.set(charX, 0, charZ);
            slot.currentHeight = Math.max(0.05, groundY);
            slot.targetHeight = Math.max(slot.currentHeight, charY);
            slot.group.visible = true;
            slot.group.rotation.set(0, slot.combatId * 1.17 % (Math.PI * 2), 0);
            this.syncPlateauVisual(slot, 0);
          }
          const mounted = this.plateaus[claimIdx];
          mounted.isRidden = true;
          mounted.state = "rising";
          this.activeRideMountainIdx = claimIdx;
          this.mountainShattered = false;
          this.lastRideAlt = mounted.currentHeight;
          this.rideTrailTimer = 0.04;
          this.rockRideMountPending = Math.max(this.rockRideMountPending, 0.72);
          this.rockRideVerticalCooldown = 0.48;
          this.lastMountainVerticalDir = 1;
          this.spawnRing(charX, charZ, 0, 2.2, 0.62, groundY + 0.02);
          this.spawnDebrisBurst(charX, charZ, 0, 10, 2.4, groundY + 0.14);
        }
      }
      this.wasMountainRiding = true;
      if (this.activeRideMountainIdx >= 0) {
        const mtn = this.plateaus[this.activeRideMountainIdx];
        if (!mtn.active || mtn.hp <= 0) {
          mtn.isRidden = false;
          this.activeRideMountainIdx = -1;
          this.mountainShattered = true;
          this.wasMountainRiding = false;
          this.lastMountainVerticalDir = 0;
          return 0;
        }
        mtn.isRidden = true;
        mtn.pos.set(charX, 0, charZ);
        const desiredHeight = Math.max(0.14, charY);
        const gap = desiredHeight - mtn.currentHeight;
        const wasBelow = gap > 0.03;
        if (wasBelow) {
          const riseSpeed = gap > 1.25 ? THREE.MathUtils.clamp(12.5 + gap * 1.15, 12.5, 25) : Math.max(8.2, gap * 5.8);
          mtn.currentHeight = Math.min(desiredHeight, mtn.currentHeight + riseSpeed * dt);
          mtn.state = "rising";
          mtn.debrisTimer += dt;
          if (mtn.debrisTimer >= 0.055) {
            mtn.debrisTimer = 0;
            this.spawnDebrisBurst(charX, charZ, 0, 4, 2.1, groundY + 0.12);
          }
        } else {
          mtn.currentHeight = desiredHeight;
          mtn.state = Math.abs(mtn.currentHeight - this.lastRideAlt) > 0.015 ? "rising" : "up";
        }
        mtn.targetHeight = mtn.currentHeight;
        this.syncPlateauVisual(mtn, dt);
        const deltaAlt = mtn.currentHeight - this.lastRideAlt;
        const vertSpeed = dt > 1e-4 ? deltaAlt / dt : 0;
        const vertDir = vertSpeed > 0.75 ? 1 : vertSpeed < -0.75 ? -1 : 0;
        if (vertDir !== 0 && (vertDir !== this.lastMountainVerticalDir || wasBelow && gap > 0.85) && this.rockRideVerticalCooldown <= 0) {
          this.rockRideVerticalShiftPending = Math.max(
            this.rockRideVerticalShiftPending,
            Math.min(0.74, 0.52 + Math.abs(vertSpeed) * 0.03)
          );
          this.rockRideVerticalCooldown = 0.46;
        }
        if (vertDir !== 0) {
          this.lastMountainVerticalDir = vertDir;
        } else if (Math.abs(vertSpeed) < 0.2) {
          this.lastMountainVerticalDir = 0;
        }
        const verticalMoving = Math.abs(deltaAlt) > 0.015;
        this.lastRideAlt = mtn.currentHeight;
        if (speedMs > 0.55 || verticalMoving) {
          this.rideTrailTimer += dt * (1.2 + speedMs * 0.25 + (verticalMoving ? 1.5 : 0));
          if (this.rideTrailTimer >= 0.14) {
            this.rideTrailTimer = 0;
            this.rideSideToggle *= -1;
            const fwdX = Math.sin(heading);
            const fwdZ = Math.cos(heading);
            const rightX = Math.cos(heading);
            const rightZ = -Math.sin(heading);
            const heightWiden = 1 + Math.min(0.28, mtn.currentHeight * 0.02);
            const baseR = 0.92 * heightWiden;
            const px = charX - fwdX * (baseR * 0.5) + rightX * (this.rideSideToggle * baseR * 0.68);
            const pz = charZ - fwdZ * (baseR * 0.5) + rightZ * (this.rideSideToggle * baseR * 0.68);
            this.spawnDebrisBurst(px, pz, 0, 3, 1.9, groundY + 0.12);
            if (speedMs > 1.2) {
              this.spawnRing(charX, charZ, 0, 1.95 * heightWiden, 0.42, groundY + 0.02);
            }
          }
        }
      }
      return 0;
    }
    this.wasMountainRiding = false;
    this.lastMountainVerticalDir = 0;
    if (this.activeRideMountainIdx >= 0) {
      const mtn = this.plateaus[this.activeRideMountainIdx];
      if (mtn) {
        mtn.isRidden = false;
        mtn.state = "up";
        mtn.targetHeight = mtn.currentHeight;
      }
      this.activeRideMountainIdx = -1;
    }
    if (active && !this.wasRiding) {
      this.rockRideMountPending = Math.max(this.rockRideMountPending, 0.65);
      this.spawnRing(charX, charZ, 0, 2.5, 0.52, charY + 0.02);
      this.spawnDebrisBurst(charX, charZ, 0, 8, 2.5, charY + 0.08);
      this.rideTrailTimer = 0.06;
    } else if (!active && this.wasRiding) {
      this.spawnDebrisBurst(charX, charZ, 0, 6, 2.1, charY + 0.08);
    }
    this.wasRiding = active;
    const target = active ? 1 : 0;
    const lambda = active ? 10 : 12;
    this.rideBlend = THREE.MathUtils.damp(this.rideBlend, target, lambda, dt);
    if (this.rideBlend < 0.01) {
      this.rideGroup.visible = false;
      return 0;
    }
    this.rideGroup.visible = true;
    this.ridePhase += dt * (2.5 + speedMs * 1.9);
    const ease = 1 - Math.pow(1 - this.rideBlend, 2);
    const rumble = active && speedMs > 0.3 ? Math.sin(this.ridePhase * 2.4) * 0.015 : 0;
    this.rideGroup.position.set(charX, charY - 0.36 * (1 - ease) + rumble, charZ);
    this.rideGroup.rotation.set(0, heading, 0, "YXZ");
    this.rideGroup.scale.set(0.7 + 0.3 * ease, 0.2 + 0.8 * ease, 0.7 + 0.3 * ease);
    const spinAmt = speedMs > 0.25 ? dt * (1.2 + speedMs * 0.55) : dt * 0.15;
    this.rideCenter.rotation.x += spinAmt * 0.55;
    this.rideLeftFlank.rotation.x += spinAmt * 1.1;
    this.rideRightFlank.rotation.x += spinAmt * 0.95;
    this.rideFrontProw.position.y = -0.05 + Math.sin(this.ridePhase) * 0.025;
    if (active && speedMs > 0.55) {
      this.rideTrailTimer += dt * (0.7 + speedMs * 0.16);
      if (this.rideTrailTimer >= 0.12) {
        this.rideTrailTimer = 0;
        this.rideSideToggle *= -1;
        const fwdX = Math.sin(heading);
        const fwdZ = Math.cos(heading);
        const rightX = Math.cos(heading);
        const rightZ = -Math.sin(heading);
        const px = charX - fwdX * 0.42 + rightX * (this.rideSideToggle * 0.32);
        const pz = charZ - fwdZ * 0.42 + rightZ * (this.rideSideToggle * 0.32);
        const spike = this.acquireRock("spike");
        if (spike) {
          spike.active = true;
          spike.age = 0;
          spike.delay = 0;
          spike.duration = 0.72;
          spike.origin.set(px, charY, pz);
          spike.heading = heading;
          spike.targetHeight = 0.42 + Math.min(0.28, speedMs * 0.035);
          spike.tiltX = 0.32;
          spike.tiltZ = 0;
          spike.baseScale.set(0.68, 0.01, 0.68);
          spike.mesh.position.set(px, charY - 0.04, pz);
          spike.mesh.rotation.set(0, heading + this.rideSideToggle * 0.25, 0);
          spike.mesh.rotateX(spike.tiltX);
          spike.mesh.scale.copy(spike.baseScale);
          spike.mesh.visible = true;
        }
        this.spawnDebrisBurst(px, pz, 0, 2, 1.7, charY + 0.08);
      }
    }
    return ease * 0.37 + rumble;
  }
  /**
   * Long-press Earth Ride: Raises an accessible, sloped-ramp sculpted rock plateau right beneath
   * the fighter. Remains persistently walkable as part of the arena until shattered!
   */
  raiseLand(charX, charZ) {
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active || p.state === "sinking" || p.hp <= 0) continue;
      const dx = charX - p.pos.x;
      const dz = charZ - p.pos.z;
      if (dx * dx + dz * dz <= (p.flatRadius * 0.95) ** 2 && p.targetHeight < 3.7) {
        p.targetHeight = Math.min(3.9, p.targetHeight + 1.25);
        p.hp = Math.min(p.maxHp, p.hp + 25);
        p.state = "rising";
        p.debrisTimer = 0.05;
        this.boulderRiseEventPending = true;
        this.boulderRiseIntensity = 0.82;
        this.boulderRisePos.x = p.pos.x;
        this.boulderRisePos.y = p.currentHeight;
        this.boulderRisePos.z = p.pos.z;
        this.spawnRing(p.pos.x, p.pos.z, 0, 2.2, 0.52);
        this.spawnDebrisBurst(p.pos.x, p.pos.z, 0, 10, 2.5);
        return;
      }
    }
    const slot = this.acquireMountainSlot();
    slot.active = true;
    slot.state = "rising";
    slot.isRidden = false;
    slot.createdSeq = this.nextMountainSeq++;
    slot.age = 0;
    slot.debrisTimer = 0;
    slot.hp = 420;
    slot.maxHp = 420;
    slot.crackTiltX = 0;
    slot.crackTiltZ = 0;
    slot.pos.set(charX, 0, charZ);
    slot.currentHeight = 0.04;
    slot.targetHeight = 1.32;
    slot.group.visible = true;
    slot.group.rotation.set(0, slot.combatId * 1.17 % (Math.PI * 2), 0);
    this.syncPlateauVisual(slot, 0);
    this.boulderRiseEventPending = true;
    this.boulderRiseIntensity = 0.82;
    this.boulderRisePos.x = charX;
    this.boulderRisePos.y = 0.2;
    this.boulderRisePos.z = charZ;
    this.spawnRing(charX, charZ, 0, 2.4, 0.56);
    this.spawnDebrisBurst(charX, charZ, 0, 12, 2.6);
  }
  triggerSuperheroLandingImpact(x, y, z) {
    this.spawnRing(x, z, 0, 3.4, 0.72, y + 0.03);
    this.spawnDebrisBurst(x, z, 0, 14, 3.2, y + 0.14);
  }
  /**
   * Returns smooth walkable terrain elevation across raised mountains AND their outer sloped rock berms,
   * making it effortless for fighters to climb onto and battle across Earth-raised mountains.
   */
  getRaisedLandHeightAt(x, z, feetY = 99, includeRidden = true) {
    let maxTop = 0;
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active || p.hp <= 0 || p.currentHeight < 0.05) continue;
      if (!includeRidden && p.isRidden) continue;
      const hpFrac = p.maxHp > 0 ? Math.max(0.3, p.hp / p.maxHp) : 1;
      const effectiveTop = p.isRidden ? p.currentHeight : p.currentHeight * (0.7 + 0.3 * hpFrac);
      const chipScaleXZ = 0.86 + 0.14 * hpFrac;
      const heightWiden = 1 + Math.min(0.28, effectiveTop * 0.02);
      const flatR = p.flatRadius * chipScaleXZ * heightWiden;
      const outerR = p.walkRadius * chipScaleXZ * heightWiden;
      const dx = x - p.pos.x;
      const dz = z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d <= flatR) {
        if (feetY >= effectiveTop - 1.45 || p.state === "rising") {
          if (effectiveTop > maxTop) maxTop = effectiveTop;
        }
      } else if (d <= outerR) {
        const u = Math.max(0, Math.min(1, (d - flatR) / (outerR - flatR)));
        const rampFactor = 1 - u * u * (3 - 2 * u);
        const rampH = effectiveTop * rampFactor;
        if (feetY >= rampH - 0.85 || p.state === "rising") {
          if (rampH > maxTop) maxTop = rampH;
        }
      }
    }
    return maxTop;
  }
  collectOffenses(out) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active || r.age < r.delay) continue;
      if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
        if (!r.launched || r.impacted) continue;
        const isHurled = r.kind === "hurled";
        const isBoulder = r.kind === "boulder";
        out.push({
          id: r.combatId,
          element: "earth",
          attackType: isHurled ? "leg1" : isBoulder ? "hand1" : "hand2",
          pos: r.mesh.position.clone(),
          vel: r.vel.clone(),
          radius: isHurled ? 1.15 : (isBoulder ? 0.72 : 0.48) * (1 + r.charge * 0.6),
          damage: isHurled ? 30 : (isBoulder ? 17 : 7) * (1 + r.charge * 1.15),
          knockback: isHurled ? 15 : (isBoulder ? 10.6 : 4.8) * (1 + r.charge * 0.95),
          launchVy: isHurled ? 5.8 : isBoulder ? 3.8 + r.charge * 4 : r.charge > 0.55 ? 2.6 : 0.5,
          strength: isHurled ? 44 : (isBoulder ? 28 : 13) * (1 + r.charge * 1.2),
          causesKnockdown: isHurled ? true : isBoulder ? r.charge > 0.3 : r.charge > 0.68
        });
      } else if (r.kind === "spike") {
        const t = r.age - r.delay;
        if (t > 0.42) continue;
        const hitPos = r.mesh.position.clone();
        hitPos.y = Math.max(0.75, r.targetHeight * 0.55);
        out.push({
          id: r.combatId,
          element: "earth",
          attackType: "leg2",
          pos: hitPos,
          vel: new THREE.Vector3(Math.sin(r.heading) * 6, 5.2, Math.cos(r.heading) * 6),
          radius: 0.68 * (1 + r.charge * 0.48),
          damage: 12 * (1 + r.charge * 0.95),
          knockback: 7.4 * (1 + r.charge * 0.8),
          launchVy: 5.4 + r.charge * 3.4,
          strength: 22 * (1 + r.charge * 1.1),
          causesKnockdown: true
        });
      }
    }
  }
  collectWalls(out) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active || r.kind !== "wall" || r.age < r.delay - 0.06 || r.wallHp <= 0) continue;
      out.push({
        id: r.combatId,
        element: "earth",
        kind: "solid",
        pos: r.mesh.position.clone(),
        heading: r.heading,
        radius: 0.78 * (1 + r.charge * 0.28),
        height: r.targetHeight,
        hp: r.wallHp,
        isSlopeWalkable: false
      });
    }
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active || p.hp <= 0 || p.currentHeight < 0.25) continue;
      const hpFrac = p.maxHp > 0 ? Math.max(0.3, p.hp / p.maxHp) : 1;
      const effectiveTop = p.isRidden ? p.currentHeight : p.currentHeight * (0.7 + 0.3 * hpFrac);
      const heightWiden = 1 + Math.min(0.28, effectiveTop * 0.02);
      out.push({
        id: p.combatId,
        element: "earth",
        kind: "solid",
        pos: p.pos.clone(),
        heading: 0,
        radius: p.flatRadius * (0.86 + 0.14 * hpFrac) * heightWiden,
        height: effectiveTop,
        hp: p.hp,
        isSlopeWalkable: true
      });
    }
  }
  consumeOffense(id) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active || r.combatId !== id) continue;
      if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
        const baseWeight = r.kind === "hurled" ? 1.32 : r.kind === "boulder" ? 1.15 : 0.92;
        this.pendingBoulderBreaks.push({
          intensity: baseWeight + r.charge * 0.34,
          x: r.mesh.position.x,
          y: r.mesh.position.y,
          z: r.mesh.position.z,
          vx: r.vel.x,
          vy: r.vel.y,
          vz: r.vel.z
        });
      }
      const isHurled = r.kind === "hurled";
      this.spawnDebrisBurst(
        r.mesh.position.x,
        r.mesh.position.z,
        0,
        isHurled ? 18 : 9,
        isHurled ? 4.4 : 3.2,
        r.mesh.position.y
      );
      this.spawnRing(r.mesh.position.x, r.mesh.position.z, 0, isHurled ? 4.6 : 2.5, 0.45, Math.max(0.03, r.mesh.position.y));
      if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
        r.active = false;
        r.mesh.visible = false;
      }
    }
  }
  isBoulderPreLaunchActive() {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active) continue;
      if ((r.kind === "boulder" || r.kind === "barrage") && !r.launched) return true;
      if ((r.kind === "wall" || r.kind === "spike") && r.age < r.delay) return true;
    }
    return false;
  }
  interruptBoulderPreLaunch() {
    let stoppedAny = false;
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active) continue;
      if ((r.kind === "boulder" || r.kind === "barrage") && !r.launched) {
        if (r.riseSoundEmitted) stoppedAny = true;
        this.spawnDebrisBurst(r.mesh.position.x, r.mesh.position.z, 0, 5, 2.1, Math.max(0.12, r.mesh.position.y));
        r.active = false;
        r.mesh.visible = false;
      } else if ((r.kind === "wall" || r.kind === "spike") && r.age < r.delay) {
        r.active = false;
        r.mesh.visible = false;
      }
    }
    if (stoppedAny) {
      this.boulderDisturbed = true;
    }
  }
  consumeBoulderRise() {
    if (!this.boulderRiseEventPending) return 0;
    this.boulderRiseEventPending = false;
    return this.boulderRiseIntensity;
  }
  getBoulderRisePos(out) {
    out.x = this.boulderRisePos.x;
    out.y = this.boulderRisePos.y;
    out.z = this.boulderRisePos.z;
  }
  consumeEarthStomp() {
    const val = this.earthStompPending;
    this.earthStompPending = 0;
    return val;
  }
  getEarthStompPos(out) {
    out.x = this.earthStompPos.x;
    out.y = this.earthStompPos.y;
    out.z = this.earthStompPos.z;
  }
  consumeBoulderThrowSwing() {
    if (this.pendingThrowSwings.length === 0) return null;
    return this.pendingThrowSwings.shift() ?? null;
  }
  consumeBoulderBreak() {
    if (this.pendingBoulderBreaks.length === 0) return null;
    return this.pendingBoulderBreaks.shift() ?? null;
  }
  consumeQuakeSpike() {
    if (this.pendingQuakeSpikes.length === 0) return null;
    return this.pendingQuakeSpikes.shift() ?? null;
  }
  consumeBoulderDisturbed() {
    if (!this.boulderDisturbed) return false;
    this.boulderDisturbed = false;
    return true;
  }
  getRockRideBlend() {
    return this.wasMountainRiding && this.activeRideMountainIdx >= 0 ? 1 : this.rideBlend;
  }
  consumeRockRideMount() {
    const val = this.rockRideMountPending;
    this.rockRideMountPending = 0;
    return val;
  }
  consumeRockRideVerticalShift() {
    const val = this.rockRideVerticalShiftPending;
    this.rockRideVerticalShiftPending = 0;
    return val;
  }
  redirectOffense(id, newVel) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active || r.combatId !== id) continue;
      if (r.kind === "boulder" || r.kind === "barrage" || r.kind === "hurled") {
        r.vel.copy(newVel);
      }
    }
  }
  damageWall(id, dmg) {
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i];
      if (!r.active || r.kind !== "wall" || r.combatId !== id) continue;
      r.wallHp -= dmg;
      r.hitShakeTimer = Math.max(r.hitShakeTimer, 0.22);
      this.spawnDebrisBurst(
        r.mesh.position.x,
        r.mesh.position.z,
        0,
        Math.min(7, 3 + Math.round(dmg / 22)),
        2.5,
        r.origin.y + r.targetHeight * 0.45
      );
      if (r.wallHp <= 0) {
        this.pendingBoulderBreaks.push({
          intensity: 1.18,
          x: r.mesh.position.x,
          y: r.origin.y + r.targetHeight * 0.45,
          z: r.mesh.position.z,
          vx: 0,
          vy: 0,
          vz: 0
        });
        r.active = false;
        r.mesh.visible = false;
        this.spawnRing(r.mesh.position.x, r.mesh.position.z, 0, 1.8, 0.4, r.origin.y + 0.015);
        this.spawnDebrisBurst(r.mesh.position.x, r.mesh.position.z, 0, 10, 3.4, r.origin.y + r.targetHeight * 0.35);
      } else if (dmg >= 14) {
        this.pendingBoulderBreaks.push({
          intensity: Math.min(0.88, 0.55 + dmg / 80),
          x: r.mesh.position.x,
          y: r.origin.y + r.targetHeight * 0.45,
          z: r.mesh.position.z,
          vx: 0,
          vy: 0,
          vz: 0
        });
      }
      return;
    }
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      if (!p.active || p.combatId !== id) continue;
      p.hp -= dmg;
      p.crackTiltX += (getActiveGameplayRng().next() - 0.5) * 0.035;
      p.crackTiltZ += (getActiveGameplayRng().next() - 0.5) * 0.035;
      this.spawnDebrisBurst(
        p.pos.x + (getActiveGameplayRng().next() - 0.5) * 0.8,
        p.pos.z + (getActiveGameplayRng().next() - 0.5) * 0.8,
        0,
        5,
        2.5,
        p.currentHeight * 0.6
      );
      if (p.hp <= 0) {
        this.pendingBoulderBreaks.push({
          intensity: 1.25,
          x: p.pos.x,
          y: p.currentHeight * 0.5,
          z: p.pos.z,
          vx: 0,
          vy: 0,
          vz: 0
        });
        p.active = false;
        p.state = "idle";
        p.isRidden = false;
        p.hp = 0;
        p.group.visible = false;
        if (i === this.activeRideMountainIdx) {
          this.activeRideMountainIdx = -1;
          this.mountainShattered = true;
        }
        this.spawnRing(p.pos.x, p.pos.z, 0, 2.6, 0.55);
        this.spawnDebrisBurst(p.pos.x, p.pos.z, 0, 14, 3.4, p.currentHeight * 0.5);
      }
      return;
    }
  }
  clearAll() {
    for (let i = 0; i < this.rocks.length; i++) {
      this.rocks[i].active = false;
      this.rocks[i].wallHp = 0;
      this.rocks[i].mesh.visible = false;
    }
    for (let i = 0; i < this.dustPuffs.length; i++) {
      this.dustPuffs[i].active = false;
      this.dustPuffs[i].sprite.visible = false;
    }
    this.rideGroup.visible = false;
    this.rideBlend = 0;
    this.wasRiding = false;
    this.wasMountainRiding = false;
    this.activeRideMountainIdx = -1;
    this.mountainShattered = false;
    this.nextMountainSeq = 1;
    this.boulderRiseEventPending = false;
    this.earthStompPending = 0;
    this.pendingThrowSwings.length = 0;
    this.pendingBoulderBreaks.length = 0;
    this.pendingQuakeSpikes.length = 0;
    this.boulderDisturbed = false;
    this.rockRideMountPending = 0;
    this.rockRideVerticalShiftPending = 0;
    this.rockRideVerticalCooldown = 0;
    this.lastMountainVerticalDir = 0;
    for (let i = 0; i < this.plateaus.length; i++) {
      const p = this.plateaus[i];
      p.active = false;
      p.state = "idle";
      p.isRidden = false;
      p.createdSeq = 0;
      p.currentHeight = 0;
      p.hp = p.maxHp;
      p.group.visible = false;
    }
  }
  applyEarthHarmony() {
    const pal = EARTH_THEME_PALETTES[this.currentTheme];
    this.rockMat.color.setHex(pal.rock).multiply(this.activeRockTint);
    this.darkRockMat.color.setHex(pal.darkRock).multiply(this.activeRockTint);
    this.spikeMat.color.setHex(pal.spike).multiply(this.activeRockTint);
    const r = THREE.MathUtils.lerp(0.94, 0.52, this.activeWetness);
    this.rockMat.roughness = r;
    this.darkRockMat.roughness = THREE.MathUtils.lerp(0.96, 0.56, this.activeWetness);
    this.spikeMat.roughness = THREE.MathUtils.lerp(0.9, 0.48, this.activeWetness);
    this.rockMat.envMapIntensity = this.activeEnvIntensity;
    this.darkRockMat.envMapIntensity = this.activeEnvIntensity;
    this.spikeMat.envMapIntensity = this.activeEnvIntensity;
    for (let i = 0; i < this.dustPuffs.length; i++) {
      this.dustPuffs[i].mat.color.setHex(i % 2 === 0 ? pal.dustA : pal.dustB).multiply(this.activeDustTint);
    }
    for (let i = 0; i < this.rings.length; i++) {
      this.rings[i].mat.color.setHex(pal.ring).lerp(this.activeDustTint, 0.16);
    }
  }
  setArenaTheme(theme) {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.applyEarthHarmony();
  }
  setAtmosphereLook(rockTint, dustTint, wetness, envIntensity) {
    this.activeRockTint.copy(rockTint);
    this.activeDustTint.copy(dustTint);
    this.activeWetness = wetness;
    this.activeEnvIntensity = envIntensity;
    this.applyEarthHarmony();
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}
export {
  StoneMasterySystem
};
