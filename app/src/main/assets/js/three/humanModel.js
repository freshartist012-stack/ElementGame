import * as THREE from "../../vendor/three.js";
import { createGarmentPBRSet, createRealisticSkinPBRSet } from "./textures.js";
const DEG = Math.PI / 180;
const _probeVec = new THREE.Vector3();
function createSculptedLimbGeometry(profile, scaleX, scaleZ, radialSegments = 24) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.scale(scaleX, 1, scaleZ);
  geo.computeVertexNormals();
  return geo;
}
function createTailoredGarmentLimbGeometry(profile, scaleX, scaleZ, radialSegments = 26, folds = []) {
  const geo = createSculptedLimbGeometry(profile, scaleX, scaleZ, radialSegments);
  if (folds.length === 0) return geo;
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const rHoriz = Math.hypot(v.x, v.z);
    if (rHoriz < 8e-3) continue;
    const theta = Math.atan2(v.z, v.x);
    let radialDelta = 0;
    for (let f = 0; f < folds.length; f++) {
      const spec = folds[f];
      const dy = (v.y - spec.yCenter) / Math.max(0.01, spec.ySpan);
      if (Math.abs(dy) >= 1) continue;
      const env = Math.cos(dy * Math.PI * 0.5);
      const envSq = env * env;
      const wave = Math.sin(theta * spec.radialFreq + v.y * spec.verticalWaves * Math.PI * 2 + (spec.phase ?? 0)) * 0.65 + Math.cos(v.y * spec.verticalWaves * Math.PI * 2.4 + Math.sin(theta * 2) * 0.8) * 0.35;
      radialDelta += envSq * spec.amp * wave;
    }
    if (radialDelta !== 0) {
      const nx = v.x / rHoriz;
      const nz = v.z / rHoriz;
      v.x += nx * radialDelta;
      v.z += nz * radialDelta;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
function createAnatomicalNeckBaseGeometry() {
  const geo = createSculptedLimbGeometry(
    [
      [0.01, 0.254],
      [0.095, 0.272],
      [0.098, 0.296],
      [0.074, 0.318],
      [0.056, 0.334],
      [0.044, 0.348],
      [0.01, 0.352]
    ],
    1.28,
    0.88,
    28
  );
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const absX = Math.abs(v.x);
    if (absX > 0.048 && v.y > 0.28) {
      const trapDrop = Math.min(1, (absX - 0.048) / 0.078);
      v.y -= trapDrop * 0.022;
      v.x += Math.sign(v.x) * trapDrop * 0.014;
    }
    if (v.z > 0.02 && v.y > 0.29 && v.y < 0.334 && absX < 0.045) {
      const notch = (1 - absX / 0.045) * Math.sin(Math.min(1, (v.y - 0.29) / 0.044) * Math.PI);
      v.z -= notch * 0.011;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createContouredPufferVestGeometry() {
  const segU = 34;
  const segV = 22;
  const yMin = 8e-3;
  const yMax = 0.312;
  const frontHalfGap = 0.088;
  const positions = [];
  const uvs = [];
  const indices = [];
  const layers = [1, -1];
  const thetaSpan = Math.PI * 2 - frontHalfGap * 2;
  for (let layerIdx = 0; layerIdx < 2; layerIdx++) {
    const isOuter = layers[layerIdx] > 0;
    const baseVertex = positions.length / 3;
    for (let iv = 0; iv <= segV; iv++) {
      const vFrac = iv / segV;
      const yBase = yMin + (yMax - yMin) * vFrac;
      const torsoR = vFrac < 0.25 ? THREE.MathUtils.lerp(0.118, 0.136, vFrac / 0.25) : vFrac < 0.68 ? THREE.MathUtils.lerp(0.136, 0.156, (vFrac - 0.25) / 0.43) : THREE.MathUtils.lerp(0.156, 0.086, (vFrac - 0.68) / 0.32);
      const bafflePhase = vFrac * 3;
      const baffleLocal = bafflePhase - Math.floor(bafflePhase);
      const puffBulge = Math.pow(Math.sin(baffleLocal * Math.PI), 0.72) * 0.0165;
      const collarRoll = vFrac > 0.88 ? Math.sin((vFrac - 0.88) / 0.12 * Math.PI) * 0.012 : 0;
      for (let iu = 0; iu <= segU; iu++) {
        const uFrac = iu / segU;
        const theta = Math.PI * 0.5 + frontHalfGap + uFrac * thetaSpan;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const sideFactor = Math.max(0, Math.abs(cosT) - 0.62) / 0.38;
        const armholeCut = vFrac > 0.56 ? sideFactor * ((vFrac - 0.56) / 0.44) : 0;
        const armInset = Math.pow(armholeCut, 0.9) * 0.044;
        const frontEdgeTaper = Math.min(1, Math.min(uFrac, 1 - uFrac) * 9);
        const wallOffset = isOuter ? 8e-3 + (puffBulge * (1 - armholeCut * 0.7) + collarRoll) * frontEdgeTaper : -3e-3;
        const r = Math.max(0.056, torsoR - armInset + wallOffset);
        const rx = r * 1.15;
        const rz = r * 0.86;
        const neckPull = vFrac > 0.82 ? (1 - frontEdgeTaper) * 0.028 * ((vFrac - 0.82) / 0.18) : 0;
        const y = yBase - neckPull;
        positions.push(cosT * rx, y, sinT * rz);
        uvs.push(uFrac, vFrac);
      }
    }
    const rowStride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = baseVertex + iv * rowStride + iu;
        const b = a + 1;
        const c = a + rowStride;
        const d = c + 1;
        if (isOuter) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
  }
  const ringStride = segU + 1;
  const innerOffset = (segV + 1) * ringStride;
  for (let iu = 0; iu < segU; iu++) {
    const o0 = iu;
    const o1 = iu + 1;
    const i0 = innerOffset + iu;
    const i1 = innerOffset + iu + 1;
    indices.push(o0, o1, i0, o1, i1, i0);
    const topOff = segV * ringStride;
    indices.push(topOff + o0, innerOffset + topOff + o0, topOff + o1, topOff + o1, innerOffset + topOff + o0, innerOffset + topOff + o1);
  }
  for (let iv = 0; iv < segV; iv++) {
    const r0 = iv * ringStride;
    const r1 = (iv + 1) * ringStride;
    indices.push(r0, innerOffset + r0, r1, r1, innerOffset + r0, innerOffset + r1);
    const l0 = r0 + segU;
    const l1 = r1 + segU;
    indices.push(l0, l1, innerOffset + l0, l1, innerOffset + l1, innerOffset + l0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createContouredPufferFlapGeometry(sideSign) {
  const segU = 14;
  const segV = 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  const thetaStart = sideSign > 0 ? Math.PI * 0.5 - 0.14 : Math.PI * 0.5 + 0.14;
  const thetaEnd = sideSign > 0 ? -Math.PI * 0.25 : Math.PI * 1.25;
  for (let layer = 0; layer < 2; layer++) {
    const outer = layer === 0;
    const baseV = positions.length / 3;
    for (let iv = 0; iv <= segV; iv++) {
      const vFrac = iv / segV;
      const y = -0.075 * (1 - vFrac);
      const puff = Math.sin(vFrac * Math.PI) * 0.015;
      for (let iu = 0; iu <= segU; iu++) {
        const uFrac = iu / segU;
        const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, uFrac);
        const edgeTaper = Math.min(1, Math.min(uFrac, 1 - uFrac) * 6);
        const r = 0.12 + (1 - vFrac) * 0.011 + (outer ? 8e-3 + puff * edgeTaper : -3e-3);
        const x = Math.cos(theta) * r * 1.14 - sideSign * 0.078;
        const z = Math.sin(theta) * r * 0.86;
        positions.push(x, y, z);
        uvs.push(uFrac, vFrac);
      }
    }
    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = baseV + iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (outer) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createSculptedHoodCowlGeometry() {
  const geo = new THREE.CylinderGeometry(0.088, 0.112, 0.175, 24, 12, true, Math.PI * 0.48, Math.PI * 1.04);
  geo.rotateX(Math.PI * 0.36);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 1.16;
    v.y *= 0.62;
    const pleat = Math.sin(v.x * 58) * 55e-4 + Math.cos(v.z * 44) * 35e-4;
    v.y += pleat;
    if (v.z < -0.05) {
      const tip = Math.min(1, (-v.z - 0.05) / 0.1);
      v.y -= tip * 0.024;
      v.x *= 1 - tip * 0.24;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createContouredKangarooPocketGeometry() {
  const segU = 18;
  const segV = 8;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iv = 0; iv <= segV; iv++) {
    const vf = iv / segV;
    const y = 0.018 + vf * 0.095;
    const halfAng = THREE.MathUtils.lerp(0.86, 0.58, vf);
    for (let iu = 0; iu <= segU; iu++) {
      const uf = iu / segU;
      const theta = Math.PI * 0.5 + (uf - 0.5) * 2 * halfAng;
      const edgeTuck = Math.min(1, Math.min(uf, 1 - uf) * 7);
      const bulge = Math.sin(uf * Math.PI) * Math.sin(vf * Math.PI) * 0.011;
      const r = 0.109 + bulge + edgeTuck * 6e-3;
      positions.push(Math.cos(theta) * r * 1.07, y, Math.sin(theta) * r * 0.83);
      uvs.push(uf, vf);
    }
  }
  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createRoundedBoxBevel(w, h, d, radius, bevel = 8e-3) {
  const hw = Math.max(1e-3, w / 2 - radius);
  const hh = Math.max(1e-3, h / 2 - radius);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh - radius);
  shape.lineTo(hw, -hh - radius);
  shape.quadraticCurveTo(hw + radius, -hh - radius, hw + radius, -hh);
  shape.lineTo(hw + radius, hh);
  shape.quadraticCurveTo(hw + radius, hh + radius, hw, hh + radius);
  shape.lineTo(-hw, hh + radius);
  shape.quadraticCurveTo(-hw - radius, hh + radius, -hw - radius, hh);
  shape.lineTo(-hw - radius, -hh);
  shape.quadraticCurveTo(-hw - radius, -hh - radius, -hw, -hh - radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(2e-3, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}
function createTaperFadeBaseGeometry(crownLift, sideTightness, waveRipple) {
  const geo = new THREE.SphereGeometry(0.0885, 34, 24);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.885;
    v.y *= 1.085;
    v.z *= 1.035;
    const normY = v.y / 0.095;
    if (normY > 0.25) {
      const topAmt = Math.min(1, (normY - 0.25) / 0.68);
      v.y += crownLift * topAmt;
      v.x *= 1 + sideTightness * 0.08 * topAmt;
      v.z *= 1 + sideTightness * 0.06 * topAmt;
      if (waveRipple > 0) {
        v.y += Math.sin(v.z * 115 + v.x * 24) * waveRipple * topAmt;
      }
    } else {
      v.x *= 0.96;
      v.z *= 0.97;
    }
    if (v.z > 0.01 && v.y < 0.032) {
      const frontAmt = Math.min(1, (v.z - 0.01) / 0.065);
      const lowAmt = Math.min(1, (0.032 - v.y) / 0.11);
      const carve = frontAmt * lowAmt;
      v.z -= carve * 0.058;
      v.y += carve * 0.025;
      v.x *= 1 - carve * 0.15;
    }
    if (v.y < -0.048) {
      const nape = Math.min(1, (-0.048 - v.y) / 0.045);
      v.z += nape * 0.022;
      v.x *= 1 - nape * 0.18;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createTopFadeCurlPadGeometry() {
  const geo = new THREE.SphereGeometry(0.072, 28, 18);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.92;
    v.y *= 0.34;
    v.z *= 1.16;
    if (v.y < -5e-3) v.y *= 0.4;
    n.copy(v).normalize();
    const wave = Math.sin(v.x * 95 + v.z * 48) * 24e-4 + Math.cos(v.z * 110 - v.x * 55) * 18e-4;
    if (v.y > 0) {
      v.y += wave;
      v.x += n.x * wave * 0.4;
      v.z += n.z * wave * 0.4;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createBraidStrandGeometry(pts, radius = 72e-4, segments = 20) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const geo = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const twist = Math.sin(v.y * 190 + v.z * 140) * 11e-4;
    v.x += twist * (v.x >= 0 ? 1 : -1);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createSculptedHeadGeometry() {
  const geo = new THREE.SphereGeometry(0.088, 36, 28);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.84;
    v.y *= 1.15;
    v.z *= 1.02;
    const absX = Math.abs(v.x);
    if (absX > 0.056 && v.z > -0.01 && v.y > -0.01) {
      const templeT = Math.min(1, (absX - 0.056) / 0.025);
      v.x -= Math.sign(v.x) * templeT * 52e-4;
    }
    if (v.y < 0.01) {
      const jawT = Math.min(1, (-v.y + 0.01) / 0.105);
      const taperX = Math.pow(jawT, 1.35) * 0.34;
      v.x *= 1 - taperX;
      if (v.z > 0) {
        const frontT = Math.min(1, v.z / 0.075);
        v.z += frontT * jawT * 0.021;
        v.y -= frontT * jawT * 0.016;
      } else {
        v.y += jawT * 0.012;
        v.z += jawT * 0.018;
      }
    }
    if (v.z > 0.042 && v.y > 6e-3 && v.y < 0.036 && absX < 0.052) {
      const browDist = Math.abs(v.y - 0.021) / 0.015;
      const sideFade = 1 - absX / 0.055;
      const browAmt = Math.max(0, 1 - browDist) * Math.max(0, sideFade);
      v.z += browAmt * 85e-4;
    }
    if (v.z > 0.045 && v.y > -0.018 && v.y < 0.018) {
      const dx = (absX - 0.029) / 0.019;
      const dy = (v.y - 2e-3) / 0.015;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1) {
        const socket = (1 - distSq) * (1 - distSq);
        v.z -= socket * 95e-4;
      }
    }
    if (v.z > 0.032 && v.y > -0.034 && v.y < -2e-3) {
      const dx = (absX - 0.039) / 0.021;
      const dy = (v.y + 0.018) / 0.016;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1) {
        const cheek = 1 - distSq;
        v.z += cheek * 78e-4;
        v.x += Math.sign(v.x) * cheek * 45e-4;
      }
    }
    if (v.z > 0.05 && v.y > -0.068 && v.y < -0.022 && absX < 0.026) {
      const dx = absX / 0.026;
      const dy = (v.y + 0.044) / 0.023;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1) {
        v.z += (1 - distSq) * 68e-4;
      }
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createDrapedClothFlapGeometry(topW, botW, length, thickness, curveBack = 0.01, wrapCurve = 0.018) {
  const geo = new THREE.BoxGeometry(1, length, thickness, 8, 10, 1);
  geo.translate(0, -length * 0.5, 0);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.min(1, Math.max(0, -v.y / length));
    const xNorm = v.x * 2;
    const w = topW + (botW - topW) * t;
    v.x *= w;
    const curveArch = -(xNorm * xNorm) * wrapCurve;
    const clothPleats = Math.sin(xNorm * Math.PI * 2.5) * 42e-4 * (0.35 + 0.65 * t);
    v.z += Math.sin(t * Math.PI) * curveBack + curveArch + clothPleats;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function createSculptedFootGeometry() {
  const mainShape = new THREE.Shape();
  mainShape.moveTo(-0.052, 0);
  mainShape.lineTo(0.112, 0);
  mainShape.quadraticCurveTo(0.118, 0.022, 0.095, 0.044);
  mainShape.lineTo(0.025, 0.072);
  mainShape.quadraticCurveTo(-0.025, 0.076, -0.05, 0.048);
  mainShape.quadraticCurveTo(-0.06, 0.022, -0.052, 0);
  const mainFoot = new THREE.ExtrudeGeometry(mainShape, {
    depth: 0.076,
    bevelEnabled: true,
    bevelThickness: 9e-3,
    bevelSize: 8e-3,
    bevelSegments: 3
  });
  mainFoot.translate(0, 0, -0.038);
  mainFoot.rotateY(-Math.PI / 2);
  mainFoot.computeVertexNormals();
  const toeShape = new THREE.Shape();
  toeShape.moveTo(-6e-3, 0);
  toeShape.lineTo(0.068, 0);
  toeShape.quadraticCurveTo(0.082, 0.012, 0.068, 0.028);
  toeShape.quadraticCurveTo(0.03, 0.04, -6e-3, 0.038);
  toeShape.closePath();
  const toeCap = new THREE.ExtrudeGeometry(toeShape, {
    depth: 0.074,
    bevelEnabled: true,
    bevelThickness: 8e-3,
    bevelSize: 7e-3,
    bevelSegments: 3
  });
  toeCap.translate(0, 0, -0.037);
  toeCap.rotateY(-Math.PI / 2);
  toeCap.computeVertexNormals();
  return { mainFoot, toeCap };
}
function createHumanRig(maxAnisotropy, isEnemy = false) {
  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };
  const skinPBR = createRealisticSkinPBRSet(maxAnisotropy);
  const garmentPBR = createGarmentPBRSet(maxAnisotropy);
  textures.push(
    skinPBR.map,
    skinPBR.bumpMap,
    skinPBR.roughnessMap,
    garmentPBR.knit.map,
    garmentPBR.knit.bumpMap,
    garmentPBR.knit.roughnessMap,
    garmentPBR.twill.map,
    garmentPBR.twill.bumpMap,
    garmentPBR.twill.roughnessMap,
    garmentPBR.ripstop.bumpMap,
    garmentPBR.ripstop.roughnessMap
  );
  const skinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isEnemy ? 4531736 : 6108964,
      map: skinPBR.map,
      bumpMap: skinPBR.bumpMap,
      bumpScale: 28e-4,
      roughnessMap: skinPBR.roughnessMap,
      roughness: 1,
      metalness: 0,
      sheen: 0.36,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(13332044),
      clearcoat: 0.08,
      clearcoatRoughness: 0.46
    })
  );
  const earInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isEnemy ? 3677458 : 4925979,
      map: skinPBR.map,
      roughness: 0.68,
      metalness: 0
    })
  );
  const lipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isEnemy ? 3414032 : 4793112,
      roughness: 0.34,
      metalness: 0,
      sheen: 0.22,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(10179654)
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 3953192,
      map: garmentPBR.knit.map,
      bumpMap: garmentPBR.knit.bumpMap,
      bumpScale: 38e-4,
      roughnessMap: garmentPBR.knit.roughnessMap,
      roughness: 1,
      metalness: 0,
      sheen: 0.44,
      sheenRoughness: 0.78,
      side: THREE.DoubleSide
    })
  );
  const sleeveMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 3953192,
      map: garmentPBR.knit.map,
      bumpMap: garmentPBR.knit.bumpMap,
      bumpScale: 38e-4,
      roughnessMap: garmentPBR.knit.roughnessMap,
      roughness: 1,
      metalness: 0,
      sheen: 0.42,
      sheenRoughness: 0.78,
      side: THREE.DoubleSide
    })
  );
  const collarMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 13935672,
      map: garmentPBR.knit.map,
      bumpMap: garmentPBR.knit.bumpMap,
      bumpScale: 34e-4,
      roughnessMap: garmentPBR.knit.roughnessMap,
      roughness: 0.94,
      metalness: 0.02,
      sheen: 0.34,
      sheenRoughness: 0.72
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 2498844,
      map: garmentPBR.twill.map,
      bumpMap: garmentPBR.twill.bumpMap,
      bumpScale: 46e-4,
      roughnessMap: garmentPBR.twill.roughnessMap,
      roughness: 1,
      metalness: 0.02,
      sheen: 0.36,
      sheenRoughness: 0.8,
      side: THREE.DoubleSide
    })
  );
  const sockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 15591386,
      map: garmentPBR.knit.map,
      bumpMap: garmentPBR.knit.bumpMap,
      bumpScale: 32e-4,
      roughnessMap: garmentPBR.knit.roughnessMap,
      roughness: 0.96,
      metalness: 0
    })
  );
  const trimAccentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 13935672,
      map: garmentPBR.twill.map,
      roughness: 0.56,
      metalness: 0.1,
      sheen: 0.32,
      sheenRoughness: 0.65,
      side: THREE.DoubleSide
    })
  );
  const buckleMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 13214548,
      roughness: 0.32,
      metalness: 0.78
    })
  );
  const pufferMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16054009,
      bumpMap: garmentPBR.ripstop.bumpMap,
      bumpScale: 26e-4,
      roughnessMap: garmentPBR.ripstop.roughnessMap,
      roughness: 0.72,
      metalness: 0.03,
      sheen: 0.32,
      sheenRoughness: 0.48,
      side: THREE.DoubleSide
    })
  );
  const whiteHatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16119802,
      map: garmentPBR.twill.map,
      bumpMap: garmentPBR.twill.bumpMap,
      bumpScale: 3e-3,
      roughnessMap: garmentPBR.twill.roughnessMap,
      roughness: 0.9,
      metalness: 0.01,
      side: THREE.DoubleSide
    })
  );
  const hoodieCordMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16052714,
      roughness: 0.82,
      metalness: 0
    })
  );
  const hairMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 1380880,
      roughness: 0.78,
      metalness: 0.03,
      sheen: 0.45,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(3813933)
    })
  );
  const fadeShadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 2234644,
      roughness: 0.84,
      metalness: 0
    })
  );
  const hairBeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 14264138,
      roughness: 0.28,
      metalness: 0.65
    })
  );
  const scleraMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 15855593,
      roughness: 0.16,
      metalness: 0
    })
  );
  const irisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 3875862,
      roughness: 0.12,
      metalness: 0.04
    })
  );
  const pupilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 722951,
      roughness: 0.06,
      metalness: 0.02
    })
  );
  const catchlightMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 16777215
    })
  );
  const lashMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 1446158,
      roughness: 0.78,
      metalness: 0
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 1842982,
      bumpMap: garmentPBR.ripstop.bumpMap,
      bumpScale: 24e-4,
      roughnessMap: garmentPBR.ripstop.roughnessMap,
      roughness: 0.78,
      metalness: 0.04
    })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 15131870,
      roughness: 0.56,
      metalness: 0.03
    })
  );
  const heelTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 13201227,
      roughness: 0.48,
      metalness: 0.08
    })
  );
  const rigLineMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 15764579,
      depthTest: false,
      transparent: true,
      opacity: 0.9
    })
  );
  const rigJointMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 7198189,
      depthTest: false,
      transparent: true,
      opacity: 0.85
    })
  );
  const makeMesh = (geo, mat, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    return m;
  };
  const proceduralBodyNodes = [];
  const proceduralShoeNodes = [];
  const proceduralScalpNodes = [];
  const root = new THREE.Group();
  const pelvisPivot = new THREE.Group();
  pelvisPivot.position.set(0, 0.96, 0);
  root.add(pelvisPivot);
  const pelvisGarmentGroup = new THREE.Group();
  pelvisPivot.add(pelvisGarmentGroup);
  const pelvisGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.01, -0.076],
        [0.092, -0.062],
        [0.121, -0.014],
        [0.121, 0.036],
        [0.108, 0.076],
        [0.01, 0.08]
      ],
      1.05,
      0.83,
      28
    )
  );
  const pelvisMesh = makeMesh(pelvisGeo, pantsMat);
  pelvisGarmentGroup.add(pelvisMesh);
  const flySeamGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [4e-3, 0.056, 0.094],
        [5e-3, 0.025, 0.102],
        [3e-3, -0.012, 0.098]
      ],
      48e-4,
      10
    )
  );
  const flySeam = makeMesh(flySeamGeo, pantsMat, false);
  pelvisGarmentGroup.add(flySeam);
  const beltGroup = new THREE.Group();
  const beltGeo = trackGeo(new THREE.TorusGeometry(0.107, 8e-3, 10, 32));
  beltGeo.rotateX(Math.PI / 2);
  beltGeo.scale(1.06, 1, 0.84);
  const beltMesh = makeMesh(beltGeo, trimAccentMat);
  beltMesh.position.y = 0.066;
  beltGroup.add(beltMesh);
  const beltBuckleGeo = trackGeo(createRoundedBoxBevel(0.032, 0.021, 0.012, 4e-3, 2e-3));
  const beltBuckle = makeMesh(beltBuckleGeo, buckleMetalMat, false);
  beltBuckle.position.set(0, 0.066, 0.094);
  beltGroup.add(beltBuckle);
  const beltLoopGeo = trackGeo(createRoundedBoxBevel(9e-3, 0.024, 0.01, 2e-3, 1e-3));
  for (const loopPos of [
    [0.056, 0.088, 0.14],
    [-0.056, 0.088, -0.14],
    [0.056, -0.086, -0.14],
    [-0.056, -0.086, 0.14]
  ]) {
    const loop = makeMesh(beltLoopGeo, pantsMat, false);
    loop.position.set(loopPos[0], 0.066, loopPos[1]);
    loop.rotation.y = loopPos[2];
    beltGroup.add(loop);
  }
  pelvisGarmentGroup.add(beltGroup);
  const lumbarPivot = new THREE.Group();
  lumbarPivot.position.set(0, 0.064, 0);
  pelvisPivot.add(lumbarPivot);
  const lumbarGarmentGroup = new THREE.Group();
  lumbarPivot.add(lumbarGarmentGroup);
  const abdomenGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.01, -0.02],
        [0.103, 0],
        [0.105, 0.065],
        [0.112, 0.12],
        [0.01, 0.13]
      ],
      1.04,
      0.79,
      28,
      [{ yCenter: 0.05, ySpan: 0.06, amp: 26e-4, radialFreq: 5, verticalWaves: 7 }]
    )
  );
  const abdomenMesh = makeMesh(abdomenGeo, shirtMat);
  lumbarGarmentGroup.add(abdomenMesh);
  const earthWaistGroup = new THREE.Group();
  const frontFlapGeo = trackGeo(createDrapedClothFlapGeometry(0.165, 0.195, 0.15, 0.012, 0.013, 0.024));
  const sideFlapGeo = trackGeo(createDrapedClothFlapGeometry(0.135, 0.165, 0.16, 0.012, 0.011, 0.02));
  const earthHemFrontPivot = new THREE.Group();
  earthHemFrontPivot.position.set(0, 0.015, 0.103);
  earthHemFrontPivot.add(makeMesh(frontFlapGeo, shirtMat));
  earthWaistGroup.add(earthHemFrontPivot);
  const earthHemBackPivot = new THREE.Group();
  earthHemBackPivot.position.set(0, 0.015, -0.1);
  earthHemBackPivot.add(makeMesh(frontFlapGeo, shirtMat));
  earthWaistGroup.add(earthHemBackPivot);
  const earthHemLeftPivot = new THREE.Group();
  earthHemLeftPivot.position.set(0.126, 0.015, 0);
  earthHemLeftPivot.rotation.y = Math.PI / 2;
  earthHemLeftPivot.add(makeMesh(sideFlapGeo, shirtMat));
  earthWaistGroup.add(earthHemLeftPivot);
  const earthHemRightPivot = new THREE.Group();
  earthHemRightPivot.position.set(-0.126, 0.015, 0);
  earthHemRightPivot.rotation.y = -Math.PI / 2;
  earthHemRightPivot.add(makeMesh(sideFlapGeo, shirtMat));
  earthWaistGroup.add(earthHemRightPivot);
  const sashSegTopGeo = trackGeo(createDrapedClothFlapGeometry(0.036, 0.032, 0.13, 7e-3, 8e-3, 4e-3));
  const sashSegTipGeo = trackGeo(createDrapedClothFlapGeometry(0.032, 0.025, 0.125, 6e-3, 0.012, 4e-3));
  const earthSashLeftPivot = new THREE.Group();
  earthSashLeftPivot.position.set(0.112, 0.012, 0.07);
  earthSashLeftPivot.add(makeMesh(sashSegTopGeo, trimAccentMat));
  const earthSashLeftTipPivot = new THREE.Group();
  earthSashLeftTipPivot.position.set(0, -0.125, 5e-3);
  earthSashLeftTipPivot.add(makeMesh(sashSegTipGeo, trimAccentMat));
  earthSashLeftPivot.add(earthSashLeftTipPivot);
  earthWaistGroup.add(earthSashLeftPivot);
  const earthSashRightPivot = new THREE.Group();
  earthSashRightPivot.position.set(0.078, 0.012, 0.094);
  earthSashRightPivot.add(makeMesh(sashSegTopGeo, trimAccentMat));
  const earthSashRightTipPivot = new THREE.Group();
  earthSashRightTipPivot.position.set(0, -0.125, 5e-3);
  earthSashRightTipPivot.add(makeMesh(sashSegTipGeo, trimAccentMat));
  earthSashRightPivot.add(earthSashRightTipPivot);
  earthWaistGroup.add(earthSashRightPivot);
  lumbarGarmentGroup.add(earthWaistGroup);
  const fireWaistGroup = new THREE.Group();
  const fireHemBackPivot = new THREE.Group();
  fireHemBackPivot.position.set(0, 0.015, -0.102);
  fireHemBackPivot.add(makeMesh(frontFlapGeo, shirtMat));
  fireWaistGroup.add(fireHemBackPivot);
  const fireHemFrontPivot = new THREE.Group();
  fireHemFrontPivot.position.set(0, 0.015, 0.103);
  fireHemFrontPivot.add(makeMesh(frontFlapGeo, shirtMat));
  fireWaistGroup.add(fireHemFrontPivot);
  const fireSashLeftPivot = new THREE.Group();
  fireSashLeftPivot.position.set(-0.122, 0.01, -0.025);
  fireSashLeftPivot.rotation.y = -Math.PI * 0.42;
  fireSashLeftPivot.add(makeMesh(sashSegTopGeo, trimAccentMat));
  const fireSashLeftTipPivot = new THREE.Group();
  fireSashLeftTipPivot.position.set(0, -0.125, 5e-3);
  fireSashLeftTipPivot.add(makeMesh(sashSegTipGeo, trimAccentMat));
  fireSashLeftPivot.add(fireSashLeftTipPivot);
  fireWaistGroup.add(fireSashLeftPivot);
  const fireSashRightPivot = new THREE.Group();
  fireSashRightPivot.position.set(-0.114, 0.01, 0.028);
  fireSashRightPivot.rotation.y = -Math.PI * 0.56;
  fireSashRightPivot.add(makeMesh(sashSegTopGeo, trimAccentMat));
  const fireSashRightTipPivot = new THREE.Group();
  fireSashRightTipPivot.position.set(0, -0.125, 5e-3);
  fireSashRightTipPivot.add(makeMesh(sashSegTipGeo, trimAccentMat));
  fireSashRightPivot.add(fireSashRightTipPivot);
  fireWaistGroup.add(fireSashRightPivot);
  lumbarGarmentGroup.add(fireWaistGroup);
  const airWaistGroup = new THREE.Group();
  const hoodieRibHemGeo = trackGeo(new THREE.TorusGeometry(0.116, 0.015, 10, 28));
  hoodieRibHemGeo.rotateX(Math.PI / 2);
  hoodieRibHemGeo.scale(1.16, 1, 0.87);
  const hoodieRibHem = makeMesh(hoodieRibHemGeo, shirtMat);
  hoodieRibHem.position.y = 8e-3;
  airWaistGroup.add(hoodieRibHem);
  const airSkirtBackGeo = trackGeo(createDrapedClothFlapGeometry(0.21, 0.23, 0.112, 0.015, 0.012, 0.026));
  const airHemBackPivot = new THREE.Group();
  airHemBackPivot.position.set(0, 4e-3, -0.102);
  airHemBackPivot.add(makeMesh(airSkirtBackGeo, shirtMat));
  airWaistGroup.add(airHemBackPivot);
  const airHemFrontPivot = new THREE.Group();
  airHemFrontPivot.position.set(0, 4e-3, 0.103);
  airHemFrontPivot.add(makeMesh(airSkirtBackGeo, shirtMat));
  airWaistGroup.add(airHemFrontPivot);
  const kangarooPocketGeo = trackGeo(createContouredKangarooPocketGeometry());
  const kangarooPocket = makeMesh(kangarooPocketGeo, shirtMat);
  airWaistGroup.add(kangarooPocket);
  lumbarGarmentGroup.add(airWaistGroup);
  const waterWaistVestGroup = new THREE.Group();
  const vestLowerLeftGeo = trackGeo(createContouredPufferFlapGeometry(1));
  const vestLowerRightGeo = trackGeo(createContouredPufferFlapGeometry(-1));
  const waterVestLeftFlapPivot = new THREE.Group();
  waterVestLeftFlapPivot.position.set(0.078, 0.082, 0);
  waterVestLeftFlapPivot.add(makeMesh(vestLowerLeftGeo, pufferMat));
  waterWaistVestGroup.add(waterVestLeftFlapPivot);
  const waterVestRightFlapPivot = new THREE.Group();
  waterVestRightFlapPivot.position.set(-0.078, 0.082, 0);
  waterVestRightFlapPivot.add(makeMesh(vestLowerRightGeo, pufferMat));
  waterWaistVestGroup.add(waterVestRightFlapPivot);
  const waterCordTopGeo = trackGeo(createDrapedClothFlapGeometry(0.017, 0.015, 0.095, 6e-3, 6e-3, 2e-3));
  const waterCordTipGeo = trackGeo(createDrapedClothFlapGeometry(0.015, 0.012, 0.095, 5e-3, 9e-3, 2e-3));
  const waterCordLeftPivot = new THREE.Group();
  waterCordLeftPivot.position.set(0.055, 0.018, 0.114);
  waterCordLeftPivot.add(makeMesh(waterCordTopGeo, pufferMat));
  const waterCordLeftTipPivot = new THREE.Group();
  waterCordLeftTipPivot.position.set(0, -0.092, 4e-3);
  waterCordLeftTipPivot.add(makeMesh(waterCordTipGeo, pufferMat));
  waterCordLeftPivot.add(waterCordLeftTipPivot);
  waterWaistVestGroup.add(waterCordLeftPivot);
  const waterCordRightPivot = new THREE.Group();
  waterCordRightPivot.position.set(-0.055, 0.018, 0.114);
  waterCordRightPivot.add(makeMesh(waterCordTopGeo, pufferMat));
  const waterCordRightTipPivot = new THREE.Group();
  waterCordRightTipPivot.position.set(0, -0.092, 4e-3);
  waterCordRightTipPivot.add(makeMesh(waterCordTipGeo, pufferMat));
  waterCordRightPivot.add(waterCordRightTipPivot);
  waterWaistVestGroup.add(waterCordRightPivot);
  lumbarGarmentGroup.add(waterWaistVestGroup);
  const thoraxPivot = new THREE.Group();
  thoraxPivot.position.set(0, 0.11, 0);
  lumbarPivot.add(thoraxPivot);
  const thoraxGarmentGroup = new THREE.Group();
  thoraxPivot.add(thoraxGarmentGroup);
  const thoraxGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.01, -0.02],
        [0.106, 0],
        [0.128, 0.075],
        [0.148, 0.165],
        [0.153, 0.238],
        [0.132, 0.292],
        [0.072, 0.314],
        [0.058, 0.312],
        [0.048, 0.282]
      ],
      1.12,
      0.81,
      28,
      [
        { yCenter: 0.08, ySpan: 0.08, amp: 28e-4, radialFreq: 6, verticalWaves: 6 },
        { yCenter: 0.23, ySpan: 0.07, amp: 22e-4, radialFreq: 4, verticalWaves: 5 }
      ]
    )
  );
  const thoraxMesh = makeMesh(thoraxGeo, shirtMat);
  thoraxGarmentGroup.add(thoraxMesh);
  const neckBaseGeo = trackGeo(createAnatomicalNeckBaseGeometry());
  const neckBaseMesh = makeMesh(neckBaseGeo, skinMat);
  thoraxPivot.add(neckBaseMesh);
  proceduralBodyNodes.push(neckBaseMesh);
  const shirtHemGeo = trackGeo(new THREE.TorusGeometry(0.106, 6e-3, 8, 28));
  shirtHemGeo.rotateX(Math.PI / 2);
  shirtHemGeo.scale(1.06, 1, 0.81);
  const shirtLowerHem = makeMesh(shirtHemGeo, shirtMat, false);
  shirtLowerHem.position.y = -0.108;
  thoraxGarmentGroup.add(shirtLowerHem);
  const fireGearGroup = new THREE.Group();
  const fireLapelTrimGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [-0.058, 0.31, 0.046],
        [-0.02, 0.268, 0.106],
        [0.036, 0.205, 0.118],
        [0.078, 0.12, 0.106],
        [0.095, 0.02, 0.086]
      ],
      75e-4,
      18
    )
  );
  const fireLapelTrim = makeMesh(fireLapelTrimGeo, trimAccentMat);
  fireGearGroup.add(fireLapelTrim);
  const fireScarfCollarGeo = trackGeo(new THREE.TorusGeometry(0.068, 0.016, 12, 28));
  fireScarfCollarGeo.rotateX(Math.PI / 2);
  fireScarfCollarGeo.scale(1.12, 1, 1.06);
  const fireScarfCollar = makeMesh(fireScarfCollarGeo, trimAccentMat);
  fireScarfCollar.position.set(0, 0.308, -4e-3);
  fireScarfCollar.rotation.x = 0.14;
  fireGearGroup.add(fireScarfCollar);
  const fireScarfTopGeo = trackGeo(createDrapedClothFlapGeometry(0.068, 0.058, 0.155, 9e-3, 0.012, 8e-3));
  const fireScarfTipGeo = trackGeo(createDrapedClothFlapGeometry(0.058, 0.044, 0.155, 8e-3, 0.018, 6e-3));
  const fireScarfTailPivot = new THREE.Group();
  fireScarfTailPivot.position.set(-0.042, 0.302, -0.098);
  fireScarfTailPivot.rotation.set(0.22, -0.15, -0.08);
  fireScarfTailPivot.add(makeMesh(fireScarfTopGeo, trimAccentMat));
  const fireScarfTipPivot = new THREE.Group();
  fireScarfTipPivot.position.set(0, -0.148, 0.01);
  fireScarfTipPivot.add(makeMesh(fireScarfTipGeo, trimAccentMat));
  fireScarfTailPivot.add(fireScarfTipPivot);
  fireGearGroup.add(fireScarfTailPivot);
  thoraxGarmentGroup.add(fireGearGroup);
  const airHoodieGroup = new THREE.Group();
  const hoodCollarWrapGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.022, 12, 28));
  hoodCollarWrapGeo.rotateX(Math.PI / 2);
  hoodCollarWrapGeo.scale(1.14, 1, 1.08);
  const hoodCollarWrap = makeMesh(hoodCollarWrapGeo, shirtMat);
  hoodCollarWrap.position.set(0, 0.308, -0.012);
  hoodCollarWrap.rotation.x = 0.22;
  airHoodieGroup.add(hoodCollarWrap);
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0, 0.296, -0.068);
  const drapedHoodGeo = trackGeo(createSculptedHoodCowlGeometry());
  const drapedHood = makeMesh(drapedHoodGeo, shirtMat);
  drapedHood.position.set(0, -0.024, -0.058);
  hoodPivot.add(drapedHood);
  airHoodieGroup.add(hoodPivot);
  const airCordLeftPivot = new THREE.Group();
  airCordLeftPivot.position.set(0.032, 0.3, 0.092);
  const airCordRightPivot = new THREE.Group();
  airCordRightPivot.position.set(-0.032, 0.3, 0.092);
  const cordUpperGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0, 0, 0],
        [2e-3, -0.036, 0.03],
        [1e-3, -0.068, 0.034]
      ],
      46e-4,
      10
    )
  );
  const cordLowerGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0, 0, 0],
        [1e-3, -0.032, 3e-3],
        [0, -0.058, 2e-3]
      ],
      43e-4,
      8
    )
  );
  const agletGeo = trackGeo(new THREE.CylinderGeometry(52e-4, 52e-4, 0.016, 8));
  const airCordTipPivots = [];
  for (const [sideSign, cordPivot] of [
    [1, airCordLeftPivot],
    [-1, airCordRightPivot]
  ]) {
    const cm = makeMesh(cordUpperGeo, hoodieCordMat, false);
    cm.scale.x = sideSign;
    const tipPivot = new THREE.Group();
    tipPivot.position.set(sideSign * 1e-3, -0.066, 0.034);
    const cmLow = makeMesh(cordLowerGeo, hoodieCordMat, false);
    cmLow.scale.x = sideSign;
    const aglet = makeMesh(agletGeo, trimAccentMat, false);
    aglet.position.set(0, -0.062, 2e-3);
    tipPivot.add(cmLow, aglet);
    cordPivot.add(cm, tipPivot);
    airCordTipPivots.push(tipPivot);
    airHoodieGroup.add(cordPivot);
  }
  thoraxGarmentGroup.add(airHoodieGroup);
  const waterPufferVestGroup = new THREE.Group();
  const vestShellGeo = trackGeo(createContouredPufferVestGeometry());
  const vestShell = makeMesh(vestShellGeo, pufferMat);
  waterPufferVestGroup.add(vestShell);
  const vestCollarGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.02, 10, 24, Math.PI * 1.38));
  vestCollarGeo.rotateX(Math.PI / 2);
  vestCollarGeo.rotateY(Math.PI * 0.81);
  vestCollarGeo.scale(1.08, 1.15, 1.05);
  const vestCollar = makeMesh(vestCollarGeo, pufferMat);
  vestCollar.position.set(0, 0.312, -8e-3);
  waterPufferVestGroup.add(vestCollar);
  const zipperTrackGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0, 0.025, 0.114],
        [0, 0.145, 0.132],
        [0, 0.255, 0.115]
      ],
      42e-4,
      12
    )
  );
  const zipperTrack = makeMesh(zipperTrackGeo, soleMat, false);
  waterPufferVestGroup.add(zipperTrack);
  const zipperPullGeo = trackGeo(createRoundedBoxBevel(9e-3, 0.017, 5e-3, 2e-3, 1e-3));
  const zipperPull = makeMesh(zipperPullGeo, buckleMetalMat, false);
  zipperPull.position.set(0, 0.246, 0.123);
  zipperPull.rotation.x = -0.25;
  waterPufferVestGroup.add(zipperPull);
  thoraxGarmentGroup.add(waterPufferVestGroup);
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.312, 4e-3);
  thoraxPivot.add(neckPivot);
  const crewCollarGeo = trackGeo(new THREE.TorusGeometry(0.056, 82e-4, 10, 28));
  crewCollarGeo.rotateX(Math.PI / 2);
  crewCollarGeo.scale(1.08, 1, 0.96);
  const neckCollar = makeMesh(crewCollarGeo, collarMat);
  neckCollar.position.set(0, 2e-3, 2e-3);
  neckPivot.add(neckCollar);
  const neckGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.062, -0.032],
        [0.05, -2e-3],
        [0.042, 0.046],
        [0.041, 0.098]
      ],
      1.02,
      1.02,
      22
    )
  );
  const neckMesh = makeMesh(neckGeo, skinMat);
  neckPivot.add(neckMesh);
  proceduralBodyNodes.push(neckMesh);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.094, 8e-3);
  headPivot.scale.setScalar(1.03);
  neckPivot.add(headPivot);
  const proceduralHeadGroup = new THREE.Group();
  headPivot.add(proceduralHeadGroup);
  proceduralBodyNodes.push(proceduralHeadGroup);
  const hairGarmentGroup = new THREE.Group();
  headPivot.add(hairGarmentGroup);
  const headGeo = trackGeo(createSculptedHeadGeometry());
  const headMesh = makeMesh(headGeo, skinMat);
  headMesh.position.set(0, 0.112, 2e-3);
  proceduralHeadGroup.add(headMesh);
  const noseBridgeGeo = trackGeo(new THREE.CylinderGeometry(4e-3, 72e-4, 0.034, 14));
  noseBridgeGeo.scale(0.84, 1, 1.12);
  const noseBridge = makeMesh(noseBridgeGeo, skinMat);
  noseBridge.position.set(0, 0.107, 0.0825);
  noseBridge.rotation.x = -0.25;
  proceduralHeadGroup.add(noseBridge);
  const noseTipGeo = trackGeo(new THREE.SphereGeometry(76e-4, 14, 10));
  noseTipGeo.scale(1.02, 0.78, 0.94);
  const noseTip = makeMesh(noseTipGeo, skinMat);
  noseTip.position.set(0, 0.091, 0.0885);
  proceduralHeadGroup.add(noseTip);
  const nostrilWingGeo = trackGeo(new THREE.SphereGeometry(42e-4, 10, 8));
  nostrilWingGeo.scale(0.82, 0.68, 0.88);
  const leftNostril = makeMesh(nostrilWingGeo, skinMat);
  leftNostril.position.set(61e-4, 0.0885, 0.0845);
  proceduralHeadGroup.add(leftNostril);
  const rightNostril = makeMesh(nostrilWingGeo, skinMat);
  rightNostril.position.set(-61e-4, 0.0885, 0.0845);
  proceduralHeadGroup.add(rightNostril);
  const upperLipGeo = trackGeo(new THREE.SphereGeometry(0.0138, 16, 10));
  upperLipGeo.scale(1.16, 0.21, 0.44);
  const upperLip = makeMesh(upperLipGeo, lipMat, false);
  upperLip.position.set(0, 0.062, 0.0842);
  proceduralHeadGroup.add(upperLip);
  const lowerLipGeo = trackGeo(new THREE.SphereGeometry(0.012, 16, 10));
  lowerLipGeo.scale(1, 0.28, 0.46);
  const lowerLip = makeMesh(lowerLipGeo, lipMat, false);
  lowerLip.position.set(0, 0.0566, 0.083);
  proceduralHeadGroup.add(lowerLip);
  const leftBrowGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0.01, 0.131, 0.0832],
        [0.025, 0.136, 0.0805],
        [0.043, 0.132, 0.0705]
      ],
      36e-4,
      10
    )
  );
  proceduralHeadGroup.add(makeMesh(leftBrowGeo, hairMat, false));
  const rightBrowGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [-0.01, 0.131, 0.0832],
        [-0.025, 0.136, 0.0805],
        [-0.043, 0.132, 0.0705]
      ],
      36e-4,
      10
    )
  );
  proceduralHeadGroup.add(makeMesh(rightBrowGeo, hairMat, false));
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.0124, 18, 14));
  scleraGeo.scale(1.14, 0.72, 0.62);
  const irisGeo = trackGeo(new THREE.SphereGeometry(74e-4, 16, 12));
  irisGeo.scale(0.98, 1.04, 0.44);
  const pupilGeo = trackGeo(new THREE.SphereGeometry(38e-4, 12, 8));
  pupilGeo.scale(0.96, 1.04, 0.42);
  const catchlightGeo = trackGeo(new THREE.SphereGeometry(14e-4, 8, 6));
  const catchlightSubGeo = trackGeo(new THREE.SphereGeometry(75e-5, 8, 6));
  const upperEyelidGeo = trackGeo(
    new THREE.SphereGeometry(0.0136, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)
  );
  upperEyelidGeo.scale(1.18, 0.78, 0.68);
  const lashLineGeo = trackGeo(new THREE.TorusGeometry(0.0126, 15e-4, 6, 16, Math.PI * 0.94));
  const eyelidPivots = [];
  for (const eyeSide of [1, -1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(eyeSide * 0.0265, 0.1145, 0.0756);
    eyeGrp.rotation.y = eyeSide * 0.16;
    proceduralHeadGroup.add(eyeGrp);
    const sclera = makeMesh(scleraGeo, scleraMat, false);
    eyeGrp.add(sclera);
    const iris = makeMesh(irisGeo, irisMat, false);
    iris.position.set(0, -4e-4, 58e-4);
    eyeGrp.add(iris);
    const pupil = makeMesh(pupilGeo, pupilMat, false);
    pupil.position.set(0, -4e-4, 78e-4);
    eyeGrp.add(pupil);
    const catchlight = makeMesh(catchlightGeo, catchlightMat, false);
    catchlight.position.set(24e-4, 23e-4, 87e-4);
    eyeGrp.add(catchlight);
    const catchlightSub = makeMesh(catchlightSubGeo, catchlightMat, false);
    catchlightSub.position.set(-18e-4, -2e-3, 86e-4);
    eyeGrp.add(catchlightSub);
    const upperLidPivot = new THREE.Group();
    upperLidPivot.position.set(0, 5e-4, 2e-4);
    upperLidPivot.rotation.x = -0.38;
    const upperLid = makeMesh(upperEyelidGeo, skinMat, false);
    upperLidPivot.add(upperLid);
    const lash = makeMesh(lashLineGeo, lashMat, false);
    lash.rotation.z = Math.PI * 0.03;
    lash.position.set(0, 4e-4, 76e-4);
    upperLidPivot.add(lash);
    eyeGrp.add(upperLidPivot);
    eyelidPivots.push(upperLidPivot);
  }
  const earGeo = trackGeo(new THREE.SphereGeometry(0.0195, 16, 12));
  earGeo.scale(0.32, 1, 0.62);
  const conchaGeo = trackGeo(new THREE.SphereGeometry(0.0105, 10, 8));
  conchaGeo.scale(0.24, 0.7, 0.5);
  for (const earSide of [1, -1]) {
    const ear = makeMesh(earGeo, skinMat);
    ear.position.set(earSide * 0.072, 0.106, -7e-3);
    ear.rotation.y = earSide * 0.22;
    const concha = makeMesh(conchaGeo, earInnerMat, false);
    concha.position.set(earSide * 2e-3, -1e-3, 1e-3);
    ear.add(concha);
    proceduralHeadGroup.add(ear);
  }
  const fireHairGroup = new THREE.Group();
  const fireFadeCapGeo = trackGeo(createTaperFadeBaseGeometry(7e-3, 0.13, 12e-4));
  const fireFadeMesh = makeMesh(fireFadeCapGeo, hairMat);
  fireFadeMesh.position.set(0, 0.128, -7e-3);
  fireHairGroup.add(fireFadeMesh);
  proceduralScalpNodes.push(fireFadeMesh);
  const fireCrownPivot = new THREE.Group();
  fireCrownPivot.position.set(0, 0.205, 0.012);
  const fireCrownCurlGeo = trackGeo(createTopFadeCurlPadGeometry());
  const fireCrownCurls = makeMesh(fireCrownCurlGeo, hairMat);
  fireCrownCurls.scale.set(0.84, 0.72, 0.88);
  fireCrownPivot.add(fireCrownCurls);
  fireHairGroup.add(fireCrownPivot);
  hairGarmentGroup.add(fireHairGroup);
  const waterHairGroup = new THREE.Group();
  const waterFadeShadowGeo = trackGeo(createTaperFadeBaseGeometry(2e-3, 0.02, 0));
  const waterFadeShadow = makeMesh(waterFadeShadowGeo, fadeShadowMat, false);
  waterFadeShadow.position.set(0, 0.125, -7e-3);
  waterHairGroup.add(waterFadeShadow);
  proceduralScalpNodes.push(waterFadeShadow);
  const waterNapeLocsPivot = new THREE.Group();
  waterNapeLocsPivot.position.set(0, 0.118, -0.088);
  const waterLocGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0, 0, 0],
        [0, -0.036, -0.012],
        [0, -0.068, -0.018]
      ],
      68e-4,
      10
    )
  );
  for (const lx of [-0.036, -0.018, 0, 0.018, 0.036]) {
    const loc = makeMesh(waterLocGeo, hairMat);
    loc.position.set(lx, 0, Math.abs(lx) * 0.25);
    waterNapeLocsPivot.add(loc);
  }
  waterHairGroup.add(waterNapeLocsPivot);
  const waterHatGroup = new THREE.Group();
  waterHatGroup.position.set(0, 0.143, -8e-3);
  waterHatGroup.rotation.x = -0.08;
  const capDomeGeo = trackGeo(
    new THREE.SphereGeometry(0.089, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.54)
  );
  capDomeGeo.scale(0.92, 0.96, 1.09);
  const capDome = makeMesh(capDomeGeo, whiteHatMat);
  waterHatGroup.add(capDome);
  const capBandGeo = trackGeo(new THREE.TorusGeometry(0.0825, 55e-4, 8, 30));
  capBandGeo.rotateX(Math.PI / 2);
  capBandGeo.scale(0.915, 1, 1.095);
  const capBand = makeMesh(capBandGeo, whiteHatMat, false);
  capBand.position.y = 2e-3;
  waterHatGroup.add(capBand);
  const capButtonGeo = trackGeo(new THREE.SphereGeometry(85e-4, 12, 8));
  capButtonGeo.scale(1, 0.5, 1);
  const capButton = makeMesh(capButtonGeo, whiteHatMat, false);
  capButton.position.set(0, 0.086, -4e-3);
  waterHatGroup.add(capButton);
  const visorGeo = trackGeo(new THREE.BoxGeometry(0.156, 75e-4, 0.095, 16, 1, 8));
  const vPos = visorGeo.attributes.position;
  for (let i = 0; i < vPos.count; i++) {
    let vx = vPos.getX(i);
    let vy = vPos.getY(i);
    const vz = vPos.getZ(i);
    const fwdT = Math.max(0, (vz + 0.0475) / 0.095);
    const roundPull = 1 - Math.pow(fwdT, 1.7) * 0.24;
    vx *= roundPull;
    vy -= vx * vx * (1.8 + fwdT * 0.9);
    const zPull = fwdT * (1 - Math.min(1, Math.abs(vx) / 0.072) * 0.22);
    vPos.setXYZ(i, vx, vy, zPull * 0.092 - 0.015);
  }
  visorGeo.computeVertexNormals();
  const capVisor = makeMesh(visorGeo, whiteHatMat);
  capVisor.position.set(0, 2e-3, 0.088);
  capVisor.rotation.x = 0.14;
  waterHatGroup.add(capVisor);
  const capEmblemGeo = trackGeo(createRoundedBoxBevel(0.024, 0.018, 5e-3, 4e-3, 1e-3));
  const capEmblem = makeMesh(capEmblemGeo, collarMat, false);
  capEmblem.position.set(0, 0.032, 0.089);
  capEmblem.rotation.x = -0.26;
  waterHatGroup.add(capEmblem);
  waterHairGroup.add(waterHatGroup);
  hairGarmentGroup.add(waterHairGroup);
  const earthHairGroup = new THREE.Group();
  const earthFadeCapGeo = trackGeo(createTaperFadeBaseGeometry(4e-3, 0.05, 0));
  const earthFadeMesh = makeMesh(earthFadeCapGeo, fadeShadowMat, false);
  earthFadeMesh.position.set(0, 0.127, -7e-3);
  earthHairGroup.add(earthFadeMesh);
  proceduralScalpNodes.push(earthFadeMesh);
  const beadRingGeo = trackGeo(new THREE.TorusGeometry(78e-4, 22e-4, 6, 12));
  const earthFrontBraidPivot = new THREE.Group();
  earthFrontBraidPivot.position.set(0, 0.205, 0.032);
  const earthBackBraidPivots = [];
  const earthBraidX = [-0.046, -0.032, -0.017, 0, 0.017, 0.032, 0.046];
  for (let i = 0; i < earthBraidX.length; i++) {
    const bx = earthBraidX[i];
    const sideDir = bx === 0 ? 0.25 : Math.sign(bx);
    const archY = 9e-3 - Math.abs(bx) * 0.16;
    const braidGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [bx * 0.72, 3e-3 - Math.abs(bx) * 0.12, -0.014],
          [bx * 0.96, archY + 0.012, 0.022],
          [bx * 1.18 + sideDir * 8e-3, archY - 0.016, 0.05],
          [bx * 1.24 + sideDir * 0.012, archY - 0.048, 0.058]
        ],
        76e-4,
        16
      )
    );
    earthFrontBraidPivot.add(makeMesh(braidGeo, hairMat));
    if (i === 1 || i === 5) {
      const cuff = makeMesh(beadRingGeo, hairBeadMat, false);
      cuff.position.set(bx * 1.21 + sideDir * 0.01, archY - 0.034, 0.055);
      cuff.rotation.x = 0.75;
      earthFrontBraidPivot.add(cuff);
    }
    const backPivot = new THREE.Group();
    backPivot.position.set(bx * 0.85, 0.195 - Math.abs(bx) * 0.14, -0.048);
    const backGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [0, 0, 0],
          [bx * 0.22, -0.022, -0.032],
          [bx * 0.3, -0.072, -0.052],
          [bx * 0.34, -0.122, -0.058]
        ],
        78e-4,
        16
      )
    );
    backPivot.add(makeMesh(backGeo, hairMat));
    if (i === 0 || i === 3 || i === 6) {
      const tipCuff = makeMesh(beadRingGeo, hairBeadMat, false);
      tipCuff.position.set(bx * 0.32, -0.102, -0.056);
      tipCuff.rotation.x = Math.PI / 2;
      backPivot.add(tipCuff);
    }
    earthHairGroup.add(backPivot);
    earthBackBraidPivots.push(backPivot);
  }
  earthHairGroup.add(earthFrontBraidPivot);
  hairGarmentGroup.add(earthHairGroup);
  const airHairGroup = new THREE.Group();
  const airScalpBaseGeo = trackGeo(createTaperFadeBaseGeometry(2e-3, 0.03, 0));
  const airScalpBase = makeMesh(airScalpBaseGeo, fadeShadowMat, false);
  airScalpBase.position.set(0, 0.126, -7e-3);
  airHairGroup.add(airScalpBase);
  proceduralScalpNodes.push(airScalpBase);
  const airNapeTailPivots = [];
  const cornrowOffsets = [-0.042, -0.025, -85e-4, 85e-4, 0.025, 0.042];
  for (let i = 0; i < cornrowOffsets.length; i++) {
    const cx = cornrowOffsets[i];
    const crownDrop = Math.abs(cx) * 0.26;
    const cornScalpGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [cx * 0.85, 0.166 - crownDrop * 0.4, 0.072],
          [cx * 0.96, 0.208 - crownDrop, 0.022],
          [cx * 1, 0.204 - crownDrop, -0.05],
          [cx * 0.98, 0.154 - crownDrop * 0.6, -0.092]
        ],
        68e-4,
        18
      )
    );
    airHairGroup.add(makeMesh(cornScalpGeo, hairMat));
    const tailPivot = new THREE.Group();
    tailPivot.position.set(cx * 0.98, 0.152 - crownDrop * 0.6, -0.092);
    const cornTailGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [0, 0, 0],
          [cx * -0.04, -0.068, -0.012],
          [cx * -0.06, -0.145, -8e-3]
        ],
        65e-4,
        14
      )
    );
    tailPivot.add(makeMesh(cornTailGeo, hairMat));
    if (i === 0 || i === 2 || i === 3 || i === 5) {
      const tipBead = makeMesh(beadRingGeo, hairBeadMat, false);
      tipBead.position.set(cx * -0.05, -0.132, -9e-3);
      tipBead.rotation.x = Math.PI / 2;
      tailPivot.add(tipBead);
    }
    airHairGroup.add(tailPivot);
    airNapeTailPivots.push(tailPivot);
  }
  hairGarmentGroup.add(airHairGroup);
  const shoulderBareGeo = trackGeo(new THREE.SphereGeometry(0.045, 20, 16));
  shoulderBareGeo.scale(1, 1.06, 1.04);
  const sleeveCapGeo = trackGeo(new THREE.SphereGeometry(0.0555, 20, 16));
  sleeveCapGeo.scale(0.98, 1.04, 1.06);
  const shortSleeveGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.043, -0.118],
        [0.052, -0.146],
        [0.057, -0.143],
        [0.057, -0.088],
        [0.055, -0.03],
        [0.049, 0.018]
      ],
      0.99,
      1.06,
      24,
      [{ yCenter: -0.085, ySpan: 0.055, amp: 22e-4, radialFreq: 4, verticalWaves: 7 }]
    )
  );
  const shortSleeveCuffGeo = trackGeo(new THREE.TorusGeometry(0.0545, 46e-4, 8, 24));
  shortSleeveCuffGeo.rotateX(Math.PI / 2);
  shortSleeveCuffGeo.scale(0.99, 1, 1.06);
  const longUpperSleeveGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.043, -0.295],
        [0.049, -0.21],
        [0.055, -0.11],
        [0.058, -0.02],
        [0.05, 0.018]
      ],
      0.99,
      1.06,
      24,
      [{ yCenter: -0.21, ySpan: 0.08, amp: 26e-4, radialFreq: 5, verticalWaves: 7 }]
    )
  );
  const longForearmSleeveGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.024, -0.205],
        [0.029, -0.236],
        [0.034, -0.234],
        [0.041, -0.175],
        [0.046, -0.08],
        [0.046, -0.018],
        [0.039, 8e-3]
      ],
      0.97,
      1.06,
      22,
      [
        { yCenter: -0.06, ySpan: 0.05, amp: 28e-4, radialFreq: 4, verticalWaves: 9 },
        { yCenter: -0.185, ySpan: 0.045, amp: 32e-4, radialFreq: 5, verticalWaves: 10 }
      ]
    )
  );
  const longSleeveCuffGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.0295, 0.036, 18));
  const upperArmSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.035, -0.295],
        [0.042, -0.21],
        [0.048, -0.12],
        [0.049, -0.03],
        [0.043, 0.012]
      ],
      0.97,
      1.05,
      20
    )
  );
  const elbowJointGeo = trackGeo(new THREE.SphereGeometry(0.0355, 18, 14));
  const forearmGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.023, -0.255],
        [0.031, -0.175],
        [0.04, -0.078],
        [0.038, -0.018],
        [0.033, 5e-3]
      ],
      0.94,
      1.05,
      20
    )
  );
  const wristWrapGeo = trackGeo(new THREE.CylinderGeometry(0.029, 0.027, 0.044, 16));
  const wristJointGeo = trackGeo(new THREE.SphereGeometry(0.0225, 14, 12));
  const palmGeo = trackGeo(createRoundedBoxBevel(0.027, 0.088, 0.073, 0.011, 5e-3));
  const thumbGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [86e-4, -0.056],
        [0.0106, -0.022],
        [0.0115, 0]
      ],
      1.04,
      1.04,
      10
    )
  );
  const fingerGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [68e-4, -0.082],
        [85e-4, -0.036],
        [94e-4, 0]
      ],
      1,
      1.04,
      10
    )
  );
  const armVariantNodes = {
    sleeveCaps: [],
    shortSleeves: [],
    longUpperSleeves: [],
    longForearmSleeves: [],
    elbowClothBalls: [],
    wristWraps: []
  };
  const armGarmentGroups = {
    upper: [],
    forearm: []
  };
  function buildArm(side) {
    const claviclePivot = new THREE.Group();
    claviclePivot.position.set(side * 0.038, 0.256, 0);
    thoraxPivot.add(claviclePivot);
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.154, 4e-3, 0);
    claviclePivot.add(shoulderPivot);
    const upperArmGarment = new THREE.Group();
    shoulderPivot.add(upperArmGarment);
    armGarmentGroups.upper.push(upperArmGarment);
    const bareShoulderBall = makeMesh(shoulderBareGeo, skinMat);
    shoulderPivot.add(bareShoulderBall);
    proceduralBodyNodes.push(bareShoulderBall);
    const upperArmMesh = makeMesh(upperArmSkinGeo, skinMat);
    shoulderPivot.add(upperArmMesh);
    proceduralBodyNodes.push(upperArmMesh);
    const sleeveCap = makeMesh(sleeveCapGeo, sleeveMat);
    upperArmGarment.add(sleeveCap);
    armVariantNodes.sleeveCaps.push(sleeveCap);
    const shortSleeveMesh = makeMesh(shortSleeveGeo, sleeveMat);
    const shortSleeveCuff = makeMesh(shortSleeveCuffGeo, sleeveMat, false);
    shortSleeveCuff.position.y = -0.143;
    shortSleeveMesh.add(shortSleeveCuff);
    upperArmGarment.add(shortSleeveMesh);
    armVariantNodes.shortSleeves.push(shortSleeveMesh);
    const longUpperMesh = makeMesh(longUpperSleeveGeo, sleeveMat);
    upperArmGarment.add(longUpperMesh);
    armVariantNodes.longUpperSleeves.push(longUpperMesh);
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.295, 0);
    shoulderPivot.add(elbowPivot);
    const forearmGarment = new THREE.Group();
    elbowPivot.add(forearmGarment);
    armGarmentGroups.forearm.push(forearmGarment);
    const elbowBall = makeMesh(elbowJointGeo, skinMat);
    elbowPivot.add(elbowBall);
    proceduralBodyNodes.push(elbowBall);
    const elbowClothBall = makeMesh(elbowJointGeo, sleeveMat);
    elbowClothBall.scale.setScalar(1.08);
    forearmGarment.add(elbowClothBall);
    armVariantNodes.elbowClothBalls.push(elbowClothBall);
    const forearmMesh = makeMesh(forearmGeo, skinMat);
    elbowPivot.add(forearmMesh);
    proceduralBodyNodes.push(forearmMesh);
    const longForearmMesh = makeMesh(longForearmSleeveGeo, sleeveMat);
    const longCuff = makeMesh(longSleeveCuffGeo, sleeveMat, false);
    longCuff.position.y = -0.228;
    longForearmMesh.add(longCuff);
    forearmGarment.add(longForearmMesh);
    armVariantNodes.longForearmSleeves.push(longForearmMesh);
    const wristWrap = makeMesh(wristWrapGeo, trimAccentMat);
    wristWrap.position.y = -0.226;
    forearmGarment.add(wristWrap);
    armVariantNodes.wristWraps.push(wristWrap);
    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.255, 0);
    elbowPivot.add(wristPivot);
    const wristBall = makeMesh(wristJointGeo, skinMat);
    wristPivot.add(wristBall);
    proceduralBodyNodes.push(wristBall);
    const palmMesh = makeMesh(palmGeo, skinMat);
    palmMesh.position.set(0, -0.045, 0);
    wristPivot.add(palmMesh);
    proceduralBodyNodes.push(palmMesh);
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(side * -6e-3, -0.025, 0.032);
    thumbPivot.rotation.set(-0.55, 0, side * -0.35);
    wristPivot.add(thumbPivot);
    const thumbMesh = makeMesh(thumbGeo, skinMat);
    thumbPivot.add(thumbMesh);
    proceduralBodyNodes.push(thumbMesh);
    const fingersPivot = new THREE.Group();
    fingersPivot.position.set(0, -0.088, 0);
    wristPivot.add(fingersPivot);
    const zOffsets = [0.023, 8e-3, -8e-3, -0.023];
    const scales = [0.94, 1.04, 0.96, 0.78];
    const naturalRestCurl = [0.03, 0.08, 0.15, 0.24];
    for (let i = 0; i < 4; i++) {
      const f = makeMesh(fingerGeo, skinMat);
      f.position.set(0, 0, zOffsets[i]);
      f.scale.set(1, scales[i], 1);
      f.rotation.z = side * -naturalRestCurl[i];
      f.rotation.x = (1.5 - i) * 0.035;
      fingersPivot.add(f);
      proceduralBodyNodes.push(f);
    }
    const handAnchor = new THREE.Object3D();
    handAnchor.position.set(0, -0.075, 0.015);
    wristPivot.add(handAnchor);
    return {
      claviclePivot,
      shoulderPivot,
      elbowPivot,
      wristPivot,
      fingersPivot,
      thumbPivot,
      handAnchor
    };
  }
  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);
  const hipJointGeo = trackGeo(new THREE.SphereGeometry(0.065, 20, 16));
  const fullThighPantsGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.056, -0.435],
        [0.065, -0.32],
        [0.075, -0.185],
        [0.08, -0.05],
        [0.068, 0.015]
      ],
      0.99,
      1.06,
      24,
      [
        { yCenter: -0.09, ySpan: 0.07, amp: 24e-4, radialFreq: 5, verticalWaves: 6 },
        { yCenter: -0.35, ySpan: 0.07, amp: 25e-4, radialFreq: 4, verticalWaves: 8 }
      ]
    )
  );
  const baggyThighPantsGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.08, -0.435],
        [0.088, -0.32],
        [0.094, -0.185],
        [0.09, -0.05],
        [0.077, 0.015]
      ],
      1.06,
      1.09,
      26,
      [
        { yCenter: -0.14, ySpan: 0.11, amp: 42e-4, radialFreq: 4, verticalWaves: 5 },
        { yCenter: -0.34, ySpan: 0.09, amp: 45e-4, radialFreq: 5, verticalWaves: 7 }
      ]
    )
  );
  const shortsThighGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.06, -0.222],
        [0.072, -0.256],
        [0.078, -0.246],
        [0.081, -0.145],
        [0.082, -0.045],
        [0.07, 0.015]
      ],
      1.03,
      1.08,
      24,
      [{ yCenter: -0.12, ySpan: 0.08, amp: 26e-4, radialFreq: 5, verticalWaves: 6 }]
    )
  );
  const bareThighSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.046, -0.435],
        [0.054, -0.33],
        [0.064, -0.22]
      ],
      0.95,
      1.03,
      22
    )
  );
  const cargoPocketGeo = trackGeo(createRoundedBoxBevel(0.022, 0.132, 0.09, 8e-3, 4e-3));
  const cargoFlapGeo = trackGeo(createRoundedBoxBevel(0.025, 0.032, 0.094, 6e-3, 3e-3));
  const sideStripeThighGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [0, -0.045, 0],
        [0.011, -0.185, 0],
        [2e-3, -0.32, 0],
        [-6e-3, -0.415, 0]
      ],
      52e-4,
      14
    )
  );
  const sideStripeShinGeo = trackGeo(
    createBraidStrandGeometry(
      [
        [-2e-3, -0.02, 0],
        [6e-3, -0.13, 0],
        [-2e-3, -0.28, 0],
        [-9e-3, -0.395, 0]
      ],
      5e-3,
      14
    )
  );
  const kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.049, 20, 16));
  kneeBallGeo.scale(0.95, 1, 1.04);
  const fullShinPantsGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.035, -0.398],
        [0.043, -0.432],
        [0.048, -0.395],
        [0.05, -0.31],
        [0.057, -0.19],
        [0.059, -0.1],
        [0.055, -0.02],
        [0.05, 0.01]
      ],
      0.98,
      1.07,
      24,
      [
        { yCenter: -0.09, ySpan: 0.07, amp: 26e-4, radialFreq: 4, verticalWaves: 7 },
        { yCenter: -0.34, ySpan: 0.065, amp: 32e-4, radialFreq: 5, verticalWaves: 9 }
      ]
    )
  );
  const baggyShinPantsGeo = trackGeo(
    createTailoredGarmentLimbGeometry(
      [
        [0.044, -0.402],
        [0.057, -0.436],
        [0.068, -0.382],
        [0.074, -0.28],
        [0.075, -0.17],
        [0.072, -0.07],
        [0.068, -0.01],
        [0.065, 0.015]
      ],
      1.06,
      1.1,
      26,
      [
        { yCenter: -0.11, ySpan: 0.08, amp: 44e-4, radialFreq: 5, verticalWaves: 7 },
        { yCenter: -0.35, ySpan: 0.08, amp: 56e-4, radialFreq: 5, verticalWaves: 10 }
      ]
    )
  );
  const croppedShinPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.044, -0.34],
        [0.048, -0.325],
        [0.053, -0.21],
        [0.056, -0.1],
        [0.053, -0.02],
        [0.049, 0.01]
      ],
      0.97,
      1.06,
      24
    )
  );
  const bareShinSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.032, -0.345],
        [0.04, -0.27],
        [0.052, -0.17],
        [0.054, -0.1],
        [0.045, -0.02],
        [0.04, 0.01]
      ],
      0.94,
      1.06,
      22
    )
  );
  const crewSockGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.033, -0.435],
        [0.035, -0.36],
        [0.038, -0.315]
      ],
      0.95,
      1.05,
      20
    )
  );
  const pantCuffGeo = trackGeo(new THREE.TorusGeometry(0.045, 62e-4, 8, 22));
  pantCuffGeo.rotateX(Math.PI / 2);
  pantCuffGeo.scale(0.99, 1, 1.07);
  const ankleSockGeo = trackGeo(new THREE.CylinderGeometry(0.033, 0.035, 0.046, 16));
  const heelTabGeo = trackGeo(createRoundedBoxBevel(0.052, 0.018, 0.02, 5e-3, 3e-3));
  const laceBarGeo = trackGeo(createRoundedBoxBevel(0.038, 6e-3, 0.011, 2e-3, 1e-3));
  const { mainFoot: footGeo, toeCap: toeGeo } = createSculptedFootGeometry();
  footGeo.scale(1.1, 1.1, 1.06);
  toeGeo.scale(1.1, 1.1, 1.06);
  trackGeo(footGeo);
  trackGeo(toeGeo);
  const solePlateGeo = trackGeo(createRoundedBoxBevel(0.096, 0.019, 0.186, 0.024, 4e-3));
  const toeSoleGeo = trackGeo(createRoundedBoxBevel(0.092, 0.018, 0.086, 0.022, 4e-3));
  const groundProbes = [];
  const legVariantNodes = {
    fullThighs: [],
    baggyThighs: [],
    shortsThighs: [],
    bareThighs: [],
    cargoPockets: [],
    fireStripes: [],
    kneePants: [],
    baggyKnees: [],
    kneeSkin: [],
    fullShins: [],
    baggyShins: [],
    croppedShins: [],
    bareShins: [],
    crewSocks: []
  };
  const legGarmentGroups = {
    thigh: [],
    shin: []
  };
  function buildLeg(side) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.095, -0.024, 0);
    pelvisPivot.add(hipPivot);
    const thighGarment = new THREE.Group();
    hipPivot.add(thighGarment);
    legGarmentGroups.thigh.push(thighGarment);
    const hipBall = makeMesh(hipJointGeo, pantsMat);
    thighGarment.add(hipBall);
    const fullThighMesh = makeMesh(fullThighPantsGeo, pantsMat);
    thighGarment.add(fullThighMesh);
    legVariantNodes.fullThighs.push(fullThighMesh);
    const baggyThighMesh = makeMesh(baggyThighPantsGeo, pantsMat);
    thighGarment.add(baggyThighMesh);
    legVariantNodes.baggyThighs.push(baggyThighMesh);
    const shortsThighMesh = makeMesh(shortsThighGeo, pantsMat);
    thighGarment.add(shortsThighMesh);
    legVariantNodes.shortsThighs.push(shortsThighMesh);
    const bareThighMesh = makeMesh(bareThighSkinGeo, skinMat);
    hipPivot.add(bareThighMesh);
    legVariantNodes.bareThighs.push(bareThighMesh);
    proceduralBodyNodes.push(bareThighMesh);
    const cargoPocket = makeMesh(cargoPocketGeo, pantsMat);
    cargoPocket.position.set(side * 0.066, -0.225, 5e-3);
    const cargoFlap = makeMesh(cargoFlapGeo, pantsMat, false);
    cargoFlap.position.set(0, 0.056, 0);
    cargoPocket.add(cargoFlap);
    thighGarment.add(cargoPocket);
    legVariantNodes.cargoPockets.push(cargoPocket);
    const thighStripe = makeMesh(sideStripeThighGeo, trimAccentMat, false);
    thighStripe.position.set(side * 0.068, 0, 0);
    if (side < 0) thighStripe.scale.x = -1;
    thighGarment.add(thighStripe);
    legVariantNodes.fireStripes.push(thighStripe);
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.435, 0);
    hipPivot.add(kneePivot);
    const shinGarment = new THREE.Group();
    kneePivot.add(shinGarment);
    legGarmentGroups.shin.push(shinGarment);
    const kneePantsBall = makeMesh(kneeBallGeo, pantsMat);
    shinGarment.add(kneePantsBall);
    legVariantNodes.kneePants.push(kneePantsBall);
    const kneeBaggyBall = makeMesh(kneeBallGeo, pantsMat);
    kneeBaggyBall.scale.set(1.32, 1.12, 1.32);
    shinGarment.add(kneeBaggyBall);
    legVariantNodes.baggyKnees.push(kneeBaggyBall);
    const kneeSkinBall = makeMesh(kneeBallGeo, skinMat);
    kneeSkinBall.scale.multiplyScalar(0.88);
    kneePivot.add(kneeSkinBall);
    legVariantNodes.kneeSkin.push(kneeSkinBall);
    proceduralBodyNodes.push(kneeSkinBall);
    const fullShinMesh = makeMesh(fullShinPantsGeo, pantsMat);
    fullShinMesh.position.z = -4e-3;
    const fullCuff = makeMesh(pantCuffGeo, pantsMat, false);
    fullCuff.position.y = -0.425;
    fullShinMesh.add(fullCuff);
    shinGarment.add(fullShinMesh);
    legVariantNodes.fullShins.push(fullShinMesh);
    const baggyShinMesh = makeMesh(baggyShinPantsGeo, pantsMat);
    baggyShinMesh.position.z = -4e-3;
    const baggyCuff = makeMesh(pantCuffGeo, pantsMat, false);
    baggyCuff.position.y = -0.43;
    baggyCuff.scale.set(1.3, 1, 1.3);
    baggyShinMesh.add(baggyCuff);
    shinGarment.add(baggyShinMesh);
    legVariantNodes.baggyShins.push(baggyShinMesh);
    const croppedShinMesh = makeMesh(croppedShinPantsGeo, pantsMat);
    croppedShinMesh.position.z = -4e-3;
    shinGarment.add(croppedShinMesh);
    legVariantNodes.croppedShins.push(croppedShinMesh);
    const bareShinMesh = makeMesh(bareShinSkinGeo, skinMat);
    bareShinMesh.position.z = -5e-3;
    kneePivot.add(bareShinMesh);
    legVariantNodes.bareShins.push(bareShinMesh);
    proceduralBodyNodes.push(bareShinMesh);
    const crewSockMesh = makeMesh(crewSockGeo, sockMat);
    crewSockMesh.position.z = -4e-3;
    shinGarment.add(crewSockMesh);
    legVariantNodes.crewSocks.push(crewSockMesh);
    const shinStripe = makeMesh(sideStripeShinGeo, trimAccentMat, false);
    shinStripe.position.set(side * 0.053, 0, -4e-3);
    if (side < 0) shinStripe.scale.x = -1;
    shinGarment.add(shinStripe);
    legVariantNodes.fireStripes.push(shinStripe);
    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.435, 0);
    kneePivot.add(anklePivot);
    const ankleCollar = makeMesh(ankleSockGeo, sockMat);
    ankleCollar.position.y = -0.015;
    anklePivot.add(ankleCollar);
    proceduralShoeNodes.push(ankleCollar);
    const footMesh = makeMesh(footGeo, shoeMat);
    footMesh.position.set(0, -0.082, 0);
    anklePivot.add(footMesh);
    proceduralShoeNodes.push(footMesh);
    for (let lb = 0; lb < 3; lb++) {
      const lace = makeMesh(laceBarGeo, soleMat, false);
      lace.position.set(0, -0.028 - lb * 9e-3, 0.048 + lb * 0.02);
      lace.rotation.x = 0.36;
      anklePivot.add(lace);
      proceduralShoeNodes.push(lace);
    }
    const heelTrim = makeMesh(heelTabGeo, heelTrimMat);
    heelTrim.position.set(0, -0.025, -0.053);
    anklePivot.add(heelTrim);
    proceduralShoeNodes.push(heelTrim);
    const soleMesh = makeMesh(solePlateGeo, soleMat);
    soleMesh.position.set(0, -0.079, 0.03);
    anklePivot.add(soleMesh);
    proceduralShoeNodes.push(soleMesh);
    const toePivot = new THREE.Group();
    toePivot.position.set(0, -0.082, 0.123);
    anklePivot.add(toePivot);
    const toeMesh = makeMesh(toeGeo, shoeMat);
    toePivot.add(toeMesh);
    proceduralShoeNodes.push(toeMesh);
    const toeSole = makeMesh(toeSoleGeo, soleMat);
    toeSole.position.set(0, 3e-3, 0.038);
    toePivot.add(toeSole);
    proceduralShoeNodes.push(toeSole);
    const heelProbe = new THREE.Object3D();
    heelProbe.position.set(0, -0.088, -0.05);
    anklePivot.add(heelProbe);
    const ballProbe = new THREE.Object3D();
    ballProbe.position.set(0, -0.088, 0.112);
    anklePivot.add(ballProbe);
    const toeProbe = new THREE.Object3D();
    toeProbe.position.set(0, -6e-3, 0.078);
    toePivot.add(toeProbe);
    const bootAnchor = new THREE.Object3D();
    bootAnchor.position.set(0, -0.092, 0.015);
    anklePivot.add(bootAnchor);
    groundProbes.push(heelProbe, ballProbe, toeProbe);
    return { hipPivot, kneePivot, anklePivot, toePivot, bootAnchor, heelProbe, ballProbe, toeProbe };
  }
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);
  const rigOverlayGroup = new THREE.Group();
  rigOverlayGroup.visible = false;
  root.add(rigOverlayGroup);
  const jointMarkerGeo = trackGeo(new THREE.SphereGeometry(0.016, 10, 8));
  const trackedJoints = [
    pelvisPivot,
    lumbarPivot,
    thoraxPivot,
    neckPivot,
    headPivot,
    leftArm.shoulderPivot,
    leftArm.elbowPivot,
    leftArm.wristPivot,
    rightArm.shoulderPivot,
    rightArm.elbowPivot,
    rightArm.wristPivot,
    leftLeg.hipPivot,
    leftLeg.kneePivot,
    leftLeg.anklePivot,
    rightLeg.hipPivot,
    rightLeg.kneePivot,
    rightLeg.anklePivot
  ];
  const rigJointNodes = [];
  for (const j of trackedJoints) {
    const node = new THREE.Mesh(jointMarkerGeo, rigJointMat);
    node.renderOrder = 20;
    j.add(node);
    rigJointNodes.push(node);
  }
  const bonePairs = [
    [pelvisPivot, lumbarPivot],
    [lumbarPivot, thoraxPivot],
    [thoraxPivot, neckPivot],
    [neckPivot, headPivot],
    [thoraxPivot, leftArm.shoulderPivot],
    [leftArm.shoulderPivot, leftArm.elbowPivot],
    [leftArm.elbowPivot, leftArm.wristPivot],
    [thoraxPivot, rightArm.shoulderPivot],
    [rightArm.shoulderPivot, rightArm.elbowPivot],
    [rightArm.elbowPivot, rightArm.wristPivot],
    [pelvisPivot, leftLeg.hipPivot],
    [leftLeg.hipPivot, leftLeg.kneePivot],
    [leftLeg.kneePivot, leftLeg.anklePivot],
    [pelvisPivot, rightLeg.hipPivot],
    [rightLeg.hipPivot, rightLeg.kneePivot],
    [rightLeg.kneePivot, rightLeg.anklePivot]
  ];
  const linePositions = new Float32Array(bonePairs.length * 2 * 3);
  const rigLineGeo = trackGeo(new THREE.BufferGeometry());
  rigLineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const rigLines = new THREE.LineSegments(rigLineGeo, rigLineMat);
  rigLines.renderOrder = 19;
  rigLines.frustumCulled = false;
  rigOverlayGroup.add(rigLines);
  const setRigNodesVisible = (visible) => {
    for (const n of rigJointNodes) n.visible = visible;
  };
  setRigNodesVisible(false);
  rigOverlayGroup.userData.updateOverlay = (visible) => {
    if (rigOverlayGroup.visible !== visible) {
      rigOverlayGroup.visible = visible;
      setRigNodesVisible(visible);
    }
    if (!visible) return;
    const attr = rigLineGeo.attributes.position;
    for (let i = 0; i < bonePairs.length; i++) {
      const [a, b] = bonePairs[i];
      a.getWorldPosition(_probeVec);
      root.worldToLocal(_probeVec);
      attr.setXYZ(i * 2, _probeVec.x, _probeVec.y, _probeVec.z);
      b.getWorldPosition(_probeVec);
      root.worldToLocal(_probeVec);
      attr.setXYZ(i * 2 + 1, _probeVec.x, _probeVec.y, _probeVec.z);
    }
    attr.needsUpdate = true;
  };
  const wrapTailGeo = trackGeo(createDrapedClothFlapGeometry(0.018, 0.012, 0.11, 4e-3, 6e-3));
  const wristWrapTails = [];
  for (const armFore of armGarmentGroups.forearm) {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, -0.236, -0.028);
    tailPivot.add(makeMesh(wrapTailGeo, trimAccentMat, false));
    armFore.add(tailPivot);
    wristWrapTails.push(tailPivot);
  }
  const baseSwatches = {
    skin: 6174756,
    earInner: 4926235,
    lip: isEnemy ? 3414032 : 4793112,
    shirt: 4084777,
    sleeve: 4084777,
    collar: 13935672,
    pants: 2695707,
    trimAccent: 13935672,
    sock: 2695707,
    shoe: 3025184,
    sole: 13945522,
    heelTrim: 13208110,
    puffer: 15199216,
    whiteHat: 15133166,
    hoodieCord: 14933974,
    buckle: 12885844,
    hair: 1446673
  };
  let activeAtmosLook = {
    characterGarmentTint: new THREE.Color(16777215),
    characterSkinTint: new THREE.Color(16777215),
    characterWetness: 0,
    characterFrost: 0,
    characterEnvIntensity: 0.88,
    waterSkyColor: new THREE.Color(14412279)
  };
  const applyHarmonizedMaterials = () => {
    const gTint = activeAtmosLook.characterGarmentTint;
    const sTint = activeAtmosLook.characterSkinTint;
    const wet = activeAtmosLook.characterWetness;
    const frost = activeAtmosLook.characterFrost;
    const envInt = activeAtmosLook.characterEnvIntensity;
    const applyColor = (mat, baseHex, tint, tintStrength) => {
      mat.color.setHex(baseHex);
      if (tintStrength > 1e-3) {
        const tintedR = mat.color.r * tint.r;
        const tintedG = mat.color.g * tint.g;
        const tintedB = mat.color.b * tint.b;
        mat.color.r += (tintedR - mat.color.r) * tintStrength;
        mat.color.g += (tintedG - mat.color.g) * tintStrength;
        mat.color.b += (tintedB - mat.color.b) * tintStrength;
      }
      mat.envMapIntensity = envInt;
    };
    applyColor(skinMat, baseSwatches.skin, sTint, 0.85);
    applyColor(earInnerMat, baseSwatches.earInner, sTint, 0.85);
    applyColor(lipMat, baseSwatches.lip, sTint, 0.72);
    skinMat.clearcoat = 0.08 + wet * 0.36;
    skinMat.clearcoatRoughness = THREE.MathUtils.lerp(0.46, 0.16, wet);
    skinMat.sheenColor.setHex(13332044).lerp(activeAtmosLook.waterSkyColor, wet * 0.3 + frost * 0.45);
    applyColor(shirtMat, baseSwatches.shirt, gTint, 0.92);
    applyColor(sleeveMat, baseSwatches.sleeve, gTint, 0.92);
    applyColor(collarMat, baseSwatches.collar, gTint, 0.88);
    applyColor(pantsMat, baseSwatches.pants, gTint, 0.92);
    applyColor(trimAccentMat, baseSwatches.trimAccent, gTint, 0.88);
    applyColor(sockMat, baseSwatches.sock, gTint, 0.92);
    applyColor(shoeMat, baseSwatches.shoe, gTint, 0.92);
    applyColor(soleMat, baseSwatches.sole, gTint, 0.95);
    applyColor(heelTrimMat, baseSwatches.heelTrim, gTint, 0.86);
    applyColor(pufferMat, baseSwatches.puffer, gTint, 0.95);
    applyColor(whiteHatMat, baseSwatches.whiteHat, gTint, 0.95);
    applyColor(hoodieCordMat, baseSwatches.hoodieCord, gTint, 0.95);
    applyColor(buckleMetalMat, baseSwatches.buckle, gTint, 0.65);
    applyColor(hairMat, baseSwatches.hair, gTint, 0.6);
    const fabricRoughScale = THREE.MathUtils.lerp(1, 0.68, wet);
    shirtMat.roughness = 1 * fabricRoughScale;
    sleeveMat.roughness = 1 * fabricRoughScale;
    pantsMat.roughness = 1 * fabricRoughScale;
    pufferMat.roughness = THREE.MathUtils.lerp(0.72, 0.38, wet);
    whiteHatMat.roughness = THREE.MathUtils.lerp(0.9, 0.62, wet);
    shoeMat.roughness = THREE.MathUtils.lerp(0.78, 0.44, wet);
    soleMat.roughness = THREE.MathUtils.lerp(0.56, 0.28, wet);
    const sheenTint = activeAtmosLook.waterSkyColor;
    shirtMat.sheenColor.setHex(16777215).lerp(sheenTint, 0.32 + wet * 0.25 + frost * 0.4);
    sleeveMat.sheenColor.copy(shirtMat.sheenColor);
    pantsMat.sheenColor.copy(shirtMat.sheenColor);
    pufferMat.sheenColor.copy(shirtMat.sheenColor);
    hairMat.sheenColor.setHex(3813933).lerp(sheenTint, 0.25 + wet * 0.2 + frost * 0.4);
  };
  const applyElementLook = (element) => {
    earthHairGroup.visible = element === "earth";
    fireHairGroup.visible = element === "fire";
    airHairGroup.visible = element === "air";
    waterHairGroup.visible = element === "water";
    const isSleeveless = element === "earth";
    const isLongSleeve = element === "air";
    const isShortSleeve = element === "fire" || element === "water";
    earthWaistGroup.visible = element === "earth";
    fireWaistGroup.visible = element === "fire";
    fireGearGroup.visible = element === "fire";
    airWaistGroup.visible = element === "air";
    airHoodieGroup.visible = element === "air";
    waterWaistVestGroup.visible = element === "water";
    waterPufferVestGroup.visible = element === "water";
    neckCollar.visible = element !== "air" && element !== "fire";
    beltGroup.visible = element !== "air";
    shirtLowerHem.visible = element === "fire" || element === "water";
    for (const m of armVariantNodes.sleeveCaps) m.visible = !isSleeveless;
    for (const m of armVariantNodes.shortSleeves) m.visible = isShortSleeve;
    for (const m of armVariantNodes.longUpperSleeves) m.visible = isLongSleeve;
    for (const m of armVariantNodes.longForearmSleeves) m.visible = isLongSleeve;
    for (const m of armVariantNodes.elbowClothBalls) m.visible = isLongSleeve;
    for (const m of armVariantNodes.wristWraps) m.visible = element === "earth" || element === "air";
    for (const tp of wristWrapTails) tp.visible = element === "earth" || element === "air";
    const isShorts = element === "water";
    const isBaggy = element === "air";
    for (const m of legVariantNodes.fullThighs) m.visible = !isShorts && !isBaggy;
    for (const m of legVariantNodes.baggyThighs) m.visible = isBaggy;
    for (const m of legVariantNodes.shortsThighs) m.visible = isShorts;
    for (const m of legVariantNodes.bareThighs) m.visible = isShorts;
    for (const m of legVariantNodes.cargoPockets) m.visible = element === "earth";
    for (const m of legVariantNodes.fireStripes) m.visible = element === "fire";
    for (const m of legVariantNodes.kneePants) m.visible = !isShorts && !isBaggy;
    for (const m of legVariantNodes.baggyKnees) m.visible = isBaggy;
    for (const m of legVariantNodes.kneeSkin) m.visible = isShorts;
    for (const m of legVariantNodes.fullShins) m.visible = !isShorts && !isBaggy;
    for (const m of legVariantNodes.baggyShins) m.visible = isBaggy;
    for (const m of legVariantNodes.croppedShins) m.visible = false;
    for (const m of legVariantNodes.bareShins) m.visible = isShorts;
    for (const m of legVariantNodes.crewSocks) m.visible = isShorts;
    if (element === "fire") {
      baseSwatches.skin = isEnemy ? 4662810 : 5648416;
      baseSwatches.earInner = isEnemy ? 3677202 : 4531224;
      irisMat.color.setHex(9193236);
      baseSwatches.shirt = 1710880;
      baseSwatches.sleeve = 1710880;
      baseSwatches.collar = 12070438;
      baseSwatches.pants = 1447966;
      baseSwatches.trimAccent = 12070438;
      baseSwatches.sock = 2040104;
      baseSwatches.shoe = 1579294;
      baseSwatches.sole = 2763828;
      baseSwatches.heelTrim = 14241062;
    } else if (element === "air") {
      baseSwatches.skin = isEnemy ? 5780257 : 6963499;
      baseSwatches.earInner = isEnemy ? 4663065 : 5648928;
      irisMat.color.setHex(4938857);
      baseSwatches.shirt = 13919266;
      baseSwatches.sleeve = 13919266;
      baseSwatches.collar = 13919266;
      baseSwatches.pants = 14933974;
      baseSwatches.trimAccent = 12079640;
      baseSwatches.sock = 14933974;
      baseSwatches.shoe = 14472907;
      baseSwatches.sole = 15394268;
      baseSwatches.heelTrim = 13919266;
    } else if (element === "water") {
      baseSwatches.skin = isEnemy ? 4532250 : 5714722;
      baseSwatches.earInner = isEnemy ? 3546643 : 4597529;
      irisMat.color.setHex(2383234);
      baseSwatches.shirt = 2252469;
      baseSwatches.sleeve = 2252469;
      baseSwatches.collar = 1987490;
      baseSwatches.pants = 1787788;
      baseSwatches.trimAccent = 15133424;
      baseSwatches.sock = 15133424;
      baseSwatches.shoe = 14870252;
      baseSwatches.sole = 15527924;
      baseSwatches.heelTrim = 2252469;
    } else {
      baseSwatches.skin = isEnemy ? 4794906 : 6174756;
      baseSwatches.earInner = isEnemy ? 3809299 : 4926235;
      irisMat.color.setHex(5132830);
      baseSwatches.shirt = 4413485;
      baseSwatches.sleeve = 4413485;
      baseSwatches.collar = 13212216;
      baseSwatches.pants = 2893086;
      baseSwatches.trimAccent = 13212216;
      baseSwatches.sock = 2893086;
      baseSwatches.shoe = 3156770;
      baseSwatches.sole = 13813679;
      baseSwatches.heelTrim = 12551214;
    }
    applyHarmonizedMaterials();
  };
  const setAtmosphereLook = (look) => {
    activeAtmosLook = {
      characterGarmentTint: look.characterGarmentTint.clone(),
      characterSkinTint: look.characterSkinTint.clone(),
      characterWetness: look.characterWetness,
      characterFrost: look.characterFrost,
      characterEnvIntensity: look.characterEnvIntensity,
      waterSkyColor: look.waterSkyColor.clone()
    };
    applyHarmonizedMaterials();
  };
  applyElementLook("earth");
  let hairTrailX = 0;
  let hairTrailVelX = 0;
  let hairSideZ = 0;
  let hairSideVelZ = 0;
  let clothTrailX = 0;
  let clothTrailVelX = 0;
  let clothSideZ = 0;
  let clothSideVelZ = 0;
  let cordSwingX = 0;
  let cordSwingVelX = 0;
  let blinkCooldown = isEnemy ? 2.4 : 3.1;
  let blinkProgress = -1;
  const updateDynamics = (dt, velX, velY, velZ, turnRate, speedMs, isAirborne, windX, windZ, timeSec) => {
    const stepDt = Math.min(0.03, Math.max(1e-3, dt));
    const yaw = root.rotation.y;
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    const relVx = velX - windX;
    const relVz = velZ - windZ;
    const localFwd = relVx * sinY + relVz * cosY;
    const localRight = relVx * cosY - relVz * sinY;
    const airMul = isAirborne ? 1.56 : 1;
    const windSpeed = Math.hypot(relVx, relVz);
    const aeroSpeed = Math.max(speedMs, windSpeed * 0.85) + Math.max(0, -velY - 0.5) * 0.9;
    const fallUpdraft = Math.max(0, -velY - 0.4) * 0.145;
    const speedGlow = Math.min(1.8, aeroSpeed * 0.18);
    const waveFreq = 6.2 + aeroSpeed * 1.38;
    const flutter = Math.sin(timeSec * waveFreq) * (0.068 + Math.min(0.24, aeroSpeed * 0.028));
    const flutterB = Math.cos(timeSec * (waveFreq * 1.24 + 0.7)) * (0.056 + Math.min(0.21, aeroSpeed * 0.024));
    const tipLagWave = Math.sin(timeSec * (waveFreq * 1.15) - 1.35) * (0.085 + Math.min(0.32, aeroSpeed * 0.036));
    const tipLagSide = Math.cos(timeSec * (waveFreq * 1.32) - 1.15) * (0.072 + Math.min(0.26, aeroSpeed * 0.03));
    const targetHairX = THREE.MathUtils.clamp(
      localFwd * (0.128 + speedGlow * 0.015) * airMul - velY * 0.11 + flutter * 0.95,
      -0.48,
      1.32
    );
    const targetHairZ = THREE.MathUtils.clamp(
      -localRight * 0.115 - turnRate * 0.115 + flutterB * 0.78,
      -0.78,
      0.78
    );
    const kHair = 82;
    const dHair = 12.6;
    hairTrailVelX += ((targetHairX - hairTrailX) * kHair - hairTrailVelX * dHair) * stepDt;
    hairTrailX += hairTrailVelX * stepDt;
    hairSideVelZ += ((targetHairZ - hairSideZ) * kHair - hairSideVelZ * dHair) * stepDt;
    hairSideZ += hairSideVelZ * stepDt;
    const targetClothX = THREE.MathUtils.clamp(
      localFwd * (0.126 + speedGlow * 0.015) * airMul - velY * 0.095 + flutter * 0.95,
      -0.46,
      1.26
    );
    const targetClothZ = THREE.MathUtils.clamp(
      -localRight * 0.105 - turnRate * 0.105 + flutterB * 0.75,
      -0.74,
      0.74
    );
    const kCloth = 62;
    const dCloth = 9.4;
    clothTrailVelX += ((targetClothX - clothTrailX) * kCloth - clothTrailVelX * dCloth) * stepDt;
    clothTrailX += clothTrailVelX * stepDt;
    clothSideVelZ += ((targetClothZ - clothSideZ) * kCloth - clothSideVelZ * dCloth) * stepDt;
    clothSideZ += clothSideVelZ * stepDt;
    const targetCordX = THREE.MathUtils.clamp(
      localFwd * 0.096 - velY * 0.088 + Math.sin(timeSec * (8.6 + aeroSpeed * 0.9)) * (0.058 + aeroSpeed * 0.036),
      -0.58,
      0.78
    );
    cordSwingVelX += ((targetCordX - cordSwingX) * 76 - cordSwingVelX * 8.6) * stepDt;
    cordSwingX += cordSwingVelX * stepDt;
    const legLiftFront = Math.max(0, -leftLeg.hipPivot.rotation.x, -rightLeg.hipPivot.rotation.x);
    const legLiftBack = Math.max(0, leftLeg.hipPivot.rotation.x, rightLeg.hipPivot.rotation.x);
    if (earthHairGroup.visible) {
      earthFrontBraidPivot.rotation.x = THREE.MathUtils.clamp(-hairTrailX * 0.24, -0.22, 0.18);
      earthFrontBraidPivot.rotation.z = hairSideZ * 0.14;
      for (let i = 0; i < earthBackBraidPivots.length; i++) {
        const wave = Math.sin(timeSec * 6.4 + i * 0.65) * (0.025 + speedMs * 0.012);
        earthBackBraidPivots[i].rotation.x = THREE.MathUtils.clamp(-0.08 - hairTrailX * 0.72 + wave, -1.15, 0.22);
        earthBackBraidPivots[i].rotation.z = hairSideZ * 0.55 + (i - 3) * 0.02;
      }
    }
    if (airHairGroup.visible) {
      for (let i = 0; i < airNapeTailPivots.length; i++) {
        const wave = Math.sin(timeSec * 7.8 + i * 0.75) * (0.03 + speedMs * 0.015);
        airNapeTailPivots[i].rotation.x = THREE.MathUtils.clamp(-0.06 - hairTrailX * 0.85 + wave, -1.25, 0.2);
        airNapeTailPivots[i].rotation.z = hairSideZ * 0.62;
      }
    }
    if (waterHairGroup.visible) {
      waterNapeLocsPivot.rotation.x = THREE.MathUtils.clamp(-0.05 - hairTrailX * 0.65, -0.95, 0.2);
      waterNapeLocsPivot.rotation.z = hairSideZ * 0.45;
    }
    if (fireHairGroup.visible) {
      fireCrownPivot.rotation.x = THREE.MathUtils.clamp(-hairTrailX * 0.08, -0.1, 0.08);
    }
    if (earthWaistGroup.visible) {
      earthHemFrontPivot.rotation.x = -Math.max(
        0.06,
        legLiftFront * 0.68 + Math.max(0, -clothTrailX) * 0.42 + fallUpdraft * 0.65 + Math.abs(flutter) * 0.22
      );
      earthHemBackPivot.rotation.x = Math.max(
        0.06,
        legLiftBack * 0.64 + Math.max(0, clothTrailX) * 0.72 + fallUpdraft * 0.7 + flutter * 0.26
      );
      earthHemLeftPivot.rotation.x = -Math.max(
        0.05,
        Math.abs(clothSideZ) * 0.48 + fallUpdraft * 0.68 + Math.abs(flutterB) * 0.24
      );
      earthHemRightPivot.rotation.x = -Math.max(
        0.05,
        Math.abs(clothSideZ) * 0.48 + fallUpdraft * 0.68 + Math.abs(flutter) * 0.24
      );
      earthSashLeftPivot.rotation.x = THREE.MathUtils.clamp(
        0.06 + clothTrailX * 0.78 + fallUpdraft * 0.55 + flutter * 0.48,
        -0.35,
        1.15
      );
      earthSashLeftPivot.rotation.z = clothSideZ * 0.62 + 0.08;
      earthSashLeftTipPivot.rotation.x = THREE.MathUtils.clamp(
        clothTrailX * 0.46 + tipLagWave * 0.95,
        -0.75,
        0.95
      );
      earthSashLeftTipPivot.rotation.z = tipLagSide * 0.7;
      earthSashRightPivot.rotation.x = THREE.MathUtils.clamp(
        0.06 + clothTrailX * 0.74 + fallUpdraft * 0.55 + flutterB * 0.48,
        -0.35,
        1.15
      );
      earthSashRightPivot.rotation.z = clothSideZ * 0.58 - 0.05;
      earthSashRightTipPivot.rotation.x = THREE.MathUtils.clamp(
        clothTrailX * 0.42 - tipLagWave * 0.92,
        -0.75,
        0.95
      );
      earthSashRightTipPivot.rotation.z = -tipLagSide * 0.68;
    }
    if (fireGearGroup.visible) {
      fireScarfTailPivot.rotation.x = THREE.MathUtils.clamp(
        0.24 + clothTrailX * 0.85 + fallUpdraft * 0.65 + flutter * 0.56,
        -0.15,
        1.35
      );
      fireScarfTailPivot.rotation.z = THREE.MathUtils.clamp(-0.08 + clothSideZ * 0.72 + flutterB * 0.34, -0.68, 0.58);
      fireScarfTipPivot.rotation.x = THREE.MathUtils.clamp(
        0.12 + clothTrailX * 0.48 + tipLagWave * 1.15,
        -0.7,
        1.05
      );
      fireScarfTipPivot.rotation.z = tipLagSide * 0.82;
      fireHemBackPivot.rotation.x = Math.max(
        0.04,
        legLiftBack * 0.58 + Math.max(0, clothTrailX) * 0.65 + fallUpdraft * 0.65 + flutter * 0.24
      );
      fireHemFrontPivot.rotation.x = -Math.max(
        0.04,
        legLiftFront * 0.62 + fallUpdraft * 0.62 + Math.abs(flutterB) * 0.22
      );
      fireSashLeftPivot.rotation.x = THREE.MathUtils.clamp(
        0.08 + clothTrailX * 0.8 + fallUpdraft * 0.58 + flutter * 0.46,
        -0.35,
        1.15
      );
      fireSashLeftTipPivot.rotation.x = THREE.MathUtils.clamp(clothTrailX * 0.46 + tipLagWave, -0.75, 0.95);
      fireSashLeftTipPivot.rotation.z = tipLagSide * 0.65;
      fireSashRightPivot.rotation.x = THREE.MathUtils.clamp(
        0.08 + clothTrailX * 0.74 + fallUpdraft * 0.58 + flutterB * 0.46,
        -0.35,
        1.15
      );
      fireSashRightTipPivot.rotation.x = THREE.MathUtils.clamp(clothTrailX * 0.42 - tipLagWave, -0.75, 0.95);
      fireSashRightTipPivot.rotation.z = -tipLagSide * 0.62;
    }
    if (airHoodieGroup.visible) {
      hoodPivot.rotation.x = THREE.MathUtils.clamp(
        clothTrailX * 0.48 + fallUpdraft * 0.52 + flutter * 0.32,
        -0.18,
        0.64
      );
      hoodPivot.rotation.z = THREE.MathUtils.clamp(clothSideZ * 0.42 + flutterB * 0.22, -0.44, 0.44);
      airCordLeftPivot.rotation.x = cordSwingX;
      airCordLeftPivot.rotation.z = clothSideZ * 0.48 + 0.06;
      airCordTipPivots[0].rotation.x = THREE.MathUtils.clamp(cordSwingX * 0.62 + tipLagWave * 0.9, -0.7, 0.85);
      airCordTipPivots[0].rotation.z = tipLagSide * 0.55;
      airCordRightPivot.rotation.x = cordSwingX * 0.94 + flutterB * 0.28;
      airCordRightPivot.rotation.z = clothSideZ * 0.48 - 0.06;
      airCordTipPivots[1].rotation.x = THREE.MathUtils.clamp(cordSwingX * 0.58 - tipLagWave * 0.9, -0.7, 0.85);
      airCordTipPivots[1].rotation.z = -tipLagSide * 0.55;
      airHemBackPivot.rotation.x = Math.max(
        0.04,
        legLiftBack * 0.56 + Math.max(0, clothTrailX) * 0.58 + fallUpdraft * 0.62 + flutter * 0.25
      );
      airHemFrontPivot.rotation.x = -Math.max(
        0.04,
        legLiftFront * 0.58 + fallUpdraft * 0.58 + Math.abs(flutterB) * 0.22
      );
    }
    if (waterPufferVestGroup.visible) {
      const flapLift = Math.max(0, clothTrailX) * 0.16 + fallUpdraft * 0.38 + Math.abs(flutter) * 0.18;
      waterVestLeftFlapPivot.rotation.z = 0.04 + flapLift + Math.max(0, clothSideZ) * 0.16;
      waterVestRightFlapPivot.rotation.z = -0.04 - flapLift - Math.max(0, -clothSideZ) * 0.16;
      waterVestLeftFlapPivot.rotation.x = -Math.max(0, legLiftFront) * 0.28 - fallUpdraft * 0.26;
      waterVestRightFlapPivot.rotation.x = -Math.max(0, legLiftFront) * 0.28 - fallUpdraft * 0.26;
      waterCordLeftPivot.rotation.x = cordSwingX * 0.92;
      waterCordLeftPivot.rotation.z = clothSideZ * 0.42 + 0.05;
      waterCordLeftTipPivot.rotation.x = THREE.MathUtils.clamp(cordSwingX * 0.55 + tipLagWave * 0.85, -0.75, 0.85);
      waterCordRightPivot.rotation.x = cordSwingX * 0.88 + flutter * 0.2;
      waterCordRightPivot.rotation.z = clothSideZ * 0.42 - 0.05;
      waterCordRightTipPivot.rotation.x = THREE.MathUtils.clamp(cordSwingX * 0.52 - tipLagWave * 0.85, -0.75, 0.85);
    }
    if (wristWrapTails[0].visible) {
      const armWave = Math.sin(timeSec * (8.2 + aeroSpeed * 0.7)) * (0.1 + aeroSpeed * 0.032);
      wristWrapTails[0].rotation.x = THREE.MathUtils.clamp(0.1 + clothTrailX * 0.58 + fallUpdraft * 0.4 + armWave, -0.8, 1.05);
      wristWrapTails[0].rotation.z = clothSideZ * 0.4;
      wristWrapTails[1].rotation.x = THREE.MathUtils.clamp(0.1 + clothTrailX * 0.58 + fallUpdraft * 0.4 - armWave, -0.8, 1.05);
      wristWrapTails[1].rotation.z = clothSideZ * 0.4;
    }
    if (blinkProgress >= 0) {
      blinkProgress += stepDt / 0.14;
      if (blinkProgress >= 1) {
        blinkProgress = -1;
        blinkCooldown = 2.9 + (Math.sin(timeSec * 3.7) * 0.5 + 0.5) * 2.2;
      }
    } else {
      blinkCooldown -= stepDt;
      if (blinkCooldown <= 0) blinkProgress = 0;
    }
    const blinkAmt = blinkProgress >= 0 ? Math.sin(Math.min(1, blinkProgress) * Math.PI) : 0;
    const lidRot = -0.38 + blinkAmt * 1.15;
    for (let i = 0; i < eyelidPivots.length; i++) {
      eyelidPivots[i].rotation.x = lidRot;
    }
  };
  const rig = {
    root,
    pelvisPivot,
    lumbarPivot,
    thoraxPivot,
    neckPivot,
    headPivot,
    leftClaviclePivot: leftArm.claviclePivot,
    leftShoulderPivot: leftArm.shoulderPivot,
    leftElbowPivot: leftArm.elbowPivot,
    leftWristPivot: leftArm.wristPivot,
    leftFingersPivot: leftArm.fingersPivot,
    leftThumbPivot: leftArm.thumbPivot,
    rightClaviclePivot: rightArm.claviclePivot,
    rightShoulderPivot: rightArm.shoulderPivot,
    rightElbowPivot: rightArm.elbowPivot,
    rightWristPivot: rightArm.wristPivot,
    rightFingersPivot: rightArm.fingersPivot,
    rightThumbPivot: rightArm.thumbPivot,
    leftHipPivot: leftLeg.hipPivot,
    leftKneePivot: leftLeg.kneePivot,
    leftAnklePivot: leftLeg.anklePivot,
    leftToePivot: leftLeg.toePivot,
    rightHipPivot: rightLeg.hipPivot,
    rightKneePivot: rightLeg.kneePivot,
    rightAnklePivot: rightLeg.anklePivot,
    rightToePivot: rightLeg.toePivot,
    leftHandAnchor: leftArm.handAnchor,
    rightHandAnchor: rightArm.handAnchor,
    leftBootAnchor: leftLeg.bootAnchor,
    rightBootAnchor: rightLeg.bootAnchor,
    groundProbes,
    rigOverlayGroup,
    setElement: applyElementLook,
    setAtmosphereLook,
    updateDynamics,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    }
  };
  return rig;
}
function applyJointAngles(rig, a, verticalLift, showRigOverlay, knockdownBlend = 0, skipGroundClamp = false, groundClampWeight = skipGroundClamp ? 0 : 1) {
  let safeSpineYaw = a.spineYaw;
  let safeNeckYaw = Math.max(-38, Math.min(38, a.neckYaw));
  if (!skipGroundClamp && knockdownBlend < 0.35) {
    const totalHeadYaw = a.pelvisYaw + safeSpineYaw + safeNeckYaw;
    if (totalHeadYaw > 82) {
      const excess = totalHeadYaw - 82;
      const neckTrim = Math.min(excess, Math.max(0, safeNeckYaw + 38));
      safeNeckYaw -= neckTrim;
      const rem = a.pelvisYaw + safeSpineYaw + safeNeckYaw - 82;
      if (rem > 0) safeSpineYaw -= rem;
    } else if (totalHeadYaw < -82) {
      const excess = -82 - totalHeadYaw;
      const neckTrim = Math.min(excess, Math.max(0, 38 - safeNeckYaw));
      safeNeckYaw += neckTrim;
      const rem = -82 - (a.pelvisYaw + safeSpineYaw + safeNeckYaw);
      if (rem > 0) safeSpineYaw += rem;
    }
  }
  rig.pelvisPivot.rotation.set(a.pelvisPitch * DEG, a.pelvisYaw * DEG, -a.pelvisRoll * DEG, "YXZ");
  rig.lumbarPivot.rotation.set(
    a.spinePitch * 0.45 * DEG,
    safeSpineYaw * 0.42 * DEG,
    -a.spineRoll * 0.45 * DEG,
    "YXZ"
  );
  rig.thoraxPivot.rotation.set(
    a.spinePitch * 0.55 * DEG,
    safeSpineYaw * 0.58 * DEG,
    -a.spineRoll * 0.55 * DEG,
    "YXZ"
  );
  const headCounterRoll = a.spineRoll * 0.24 * DEG;
  rig.neckPivot.rotation.set(a.neckPitch * 0.45 * DEG, safeNeckYaw * 0.45 * DEG, headCounterRoll * 0.4, "YXZ");
  rig.headPivot.rotation.set(a.neckPitch * 0.55 * DEG, safeNeckYaw * 0.55 * DEG, headCounterRoll * 0.6, "YXZ");
  const lFingerCurl = Math.max(2, Math.min(96, a.fingerCurl + (a.leftFingerDelta ?? 0)));
  const rFingerCurl = Math.max(2, Math.min(96, a.fingerCurl + (a.rightFingerDelta ?? 0)));
  const clavBreath = a.clavicleBreath ?? 0;
  const lPalmOpen = Math.max(0, 26 - lFingerCurl) / 26;
  const lFistClosed = Math.max(0, Math.min(1, (lFingerCurl - 55) / 30));
  const lPalmReach = Math.max(0, Math.min(1, (a.leftShoulderPitch - 20) / 55));
  const lPunchPronate = lFistClosed * Math.max(0, Math.min(1, (a.leftShoulderPitch - 45) / 45));
  const lWristYaw = lPalmOpen * (18 + 30 * lPalmReach) - lPunchPronate * 64 + (1 - lFistClosed) * 6 + (a.leftWristYaw ?? 0);
  const lWristCock = lPalmOpen * (12 + 20 * lPalmReach) - lPunchPronate * 6 + Math.sin(a.leftElbow * DEG) * (1 - lFistClosed) * 7 + (a.leftWristPitch ?? 0);
  const lWristRoll = a.leftWristRoll ?? 0;
  const lClavElev = Math.max(0, a.leftShoulderPitch - 42, a.leftShoulderRoll - 35) * 0.18 + Math.max(-4.5, Math.min(4.5, a.spineRoll * -0.18)) + clavBreath;
  const lClavProtract = Math.max(-10, Math.min(15, a.leftShoulderPitch * 0.13)) - clavBreath * 0.55;
  rig.leftClaviclePivot.rotation.set(0, -lClavProtract * DEG, lClavElev * DEG, "YXZ");
  rig.leftShoulderPivot.rotation.set(
    -a.leftShoulderPitch * DEG,
    a.leftShoulderYaw * DEG,
    a.leftShoulderRoll * DEG,
    "YXZ"
  );
  rig.leftElbowPivot.rotation.set(-Math.max(0, a.leftElbow) * DEG, 0, 0);
  rig.leftWristPivot.rotation.set(lWristRoll * DEG, lWristYaw * DEG, lWristCock * DEG, "YXZ");
  rig.leftFingersPivot.rotation.set(lWristRoll * 0.18 * DEG, 0, -lFingerCurl * DEG);
  rig.leftThumbPivot.rotation.set(-0.52 + lPalmOpen * 0.12, 0, -0.32 - lFingerCurl * 0.45 * DEG);
  const rPalmOpen = Math.max(0, 26 - rFingerCurl) / 26;
  const rFistClosed = Math.max(0, Math.min(1, (rFingerCurl - 55) / 30));
  const rPalmReach = Math.max(0, Math.min(1, (a.rightShoulderPitch - 20) / 55));
  const rPunchPronate = rFistClosed * Math.max(0, Math.min(1, (a.rightShoulderPitch - 45) / 45));
  const rWristYaw = rPalmOpen * (18 + 30 * rPalmReach) - rPunchPronate * 64 + (1 - rFistClosed) * 6 + (a.rightWristYaw ?? 0);
  const rWristCock = rPalmOpen * (12 + 20 * rPalmReach) - rPunchPronate * 6 + Math.sin(a.rightElbow * DEG) * (1 - rFistClosed) * 7 + (a.rightWristPitch ?? 0);
  const rWristRoll = a.rightWristRoll ?? 0;
  const rClavElev = Math.max(0, a.rightShoulderPitch - 42, a.rightShoulderRoll - 35) * 0.18 + Math.max(-4.5, Math.min(4.5, a.spineRoll * 0.18)) + clavBreath;
  const rClavProtract = Math.max(-10, Math.min(15, a.rightShoulderPitch * 0.13)) - clavBreath * 0.55;
  rig.rightClaviclePivot.rotation.set(0, rClavProtract * DEG, -rClavElev * DEG, "YXZ");
  rig.rightShoulderPivot.rotation.set(
    -a.rightShoulderPitch * DEG,
    -a.rightShoulderYaw * DEG,
    -a.rightShoulderRoll * DEG,
    "YXZ"
  );
  rig.rightElbowPivot.rotation.set(-Math.max(0, a.rightElbow) * DEG, 0, 0);
  rig.rightWristPivot.rotation.set(rWristRoll * DEG, -rWristYaw * DEG, -rWristCock * DEG, "YXZ");
  rig.rightFingersPivot.rotation.set(rWristRoll * 0.18 * DEG, 0, rFingerCurl * DEG);
  rig.rightThumbPivot.rotation.set(-0.52 + rPalmOpen * 0.12, 0, 0.32 + rFingerCurl * 0.45 * DEG);
  rig.leftHipPivot.rotation.set(-a.leftHipPitch * DEG, a.leftHipYaw * DEG, a.leftHipRoll * DEG, "ZXY");
  rig.leftKneePivot.rotation.set(Math.max(0, a.leftKnee) * DEG, 0, 0);
  rig.leftAnklePivot.rotation.set(-a.leftAnkle * DEG, 0, 0);
  const lToeFlex = Math.max(0, -a.leftAnkle - 4) * 0.72;
  rig.leftToePivot.rotation.set(-lToeFlex * DEG, 0, 0);
  rig.rightHipPivot.rotation.set(-a.rightHipPitch * DEG, -a.rightHipYaw * DEG, -a.rightHipRoll * DEG, "ZXY");
  rig.rightKneePivot.rotation.set(Math.max(0, a.rightKnee) * DEG, 0, 0);
  rig.rightAnklePivot.rotation.set(-a.rightAnkle * DEG, 0, 0);
  const rToeFlex = Math.max(0, -a.rightAnkle - 4) * 0.72;
  rig.rightToePivot.rotation.set(-rToeFlex * DEG, 0, 0);
  const clampW = skipGroundClamp ? 0 : Math.max(0, Math.min(1, groundClampWeight));
  const nominalPelvisY = 0.96;
  const allowLowCom = skipGroundClamp || groundClampWeight < 0.99 && verticalLift < 0;
  const aerialComY = nominalPelvisY + (allowLowCom ? Math.max(-0.78, verticalLift) : Math.max(0, verticalLift));
  if (clampW <= 1e-3) {
    rig.pelvisPivot.position.y = aerialComY;
    rig.root.updateMatrixWorld(true);
  } else {
    rig.pelvisPivot.position.y = nominalPelvisY;
    rig.root.updateMatrixWorld(true);
    let minY = Infinity;
    for (let i = 0; i < rig.groundProbes.length; i++) {
      rig.groundProbes[i].getWorldPosition(_probeVec);
      const localY = _probeVec.y - rig.root.position.y;
      if (localY < minY) minY = localY;
    }
    if (Number.isFinite(minY)) {
      const standingPelvisY = nominalPelvisY - minY;
      const lyingPelvisY = 0.16;
      const blendedBaseY = standingPelvisY + (lyingPelvisY - standingPelvisY) * Math.max(0, Math.min(1, knockdownBlend));
      const groundedPelvisY = blendedBaseY + verticalLift;
      rig.pelvisPivot.position.y = aerialComY + (groundedPelvisY - aerialComY) * clampW;
      rig.root.updateMatrixWorld(true);
    }
  }
  const updateOverlay = rig.rigOverlayGroup.userData.updateOverlay;
  updateOverlay?.(showRigOverlay);
}
export {
  applyJointAngles,
  createHumanRig
};
