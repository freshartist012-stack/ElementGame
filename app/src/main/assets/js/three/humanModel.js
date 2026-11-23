import * as THREE from "../../vendor/three.js";
import { createCottonWeaveTexture } from "./textures.js";
const DEG = Math.PI / 180;
const _probeVec = new THREE.Vector3();
function createSculptedLimbGeometry(profile, scaleX, scaleZ, radialSegments = 24) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.scale(scaleX, 1, scaleZ);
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
  const clothWeaveTex = createCottonWeaveTexture(maxAnisotropy, "#f3f1eb", 7);
  textures.push(clothWeaveTex);
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isEnemy ? 4531736 : 6108964,
      roughness: 0.56,
      metalness: 0.01
    })
  );
  const lipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isEnemy ? 3151631 : 4268311,
      roughness: 0.44,
      metalness: 0.01
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 3953192,
      map: clothWeaveTex,
      roughness: 0.87,
      metalness: 0
    })
  );
  const sleeveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 3953192,
      map: clothWeaveTex,
      roughness: 0.87,
      metalness: 0
    })
  );
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 13935672,
      map: clothWeaveTex,
      roughness: 0.82,
      metalness: 0.02
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 2498844,
      map: clothWeaveTex,
      roughness: 0.86,
      metalness: 0.02
    })
  );
  const sockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 15591386,
      map: clothWeaveTex,
      roughness: 0.88,
      metalness: 0
    })
  );
  const trimAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 13935672,
      roughness: 0.45,
      metalness: 0.14
    })
  );
  const pufferMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16054009,
      roughness: 0.38,
      metalness: 0.05
    })
  );
  const whiteHatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16119802,
      map: clothWeaveTex,
      roughness: 0.72,
      metalness: 0.02
    })
  );
  const hoodieCordMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16052714,
      roughness: 0.85,
      metalness: 0
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 1380880,
      roughness: 0.92,
      metalness: 0.02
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
      roughness: 0.18,
      metalness: 0
    })
  );
  const irisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 2495756,
      roughness: 0.12,
      metalness: 0.02
    })
  );
  const pupilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 722951,
      roughness: 0.08,
      metalness: 0.02
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 1842982,
      roughness: 0.68,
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
  const root = new THREE.Group();
  const pelvisPivot = new THREE.Group();
  pelvisPivot.position.set(0, 0.94, 0);
  root.add(pelvisPivot);
  const pelvisGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.01, -0.075],
        [0.098, -0.064],
        [0.129, -0.018],
        [0.132, 0.036],
        [0.119, 0.078],
        [0.01, 0.082]
      ],
      1.18,
      0.86,
      28
    )
  );
  const pelvisMesh = makeMesh(pelvisGeo, pantsMat);
  pelvisPivot.add(pelvisMesh);
  const beltGeo = trackGeo(new THREE.TorusGeometry(0.118, 72e-4, 10, 32));
  beltGeo.rotateX(Math.PI / 2);
  beltGeo.scale(1.15, 1, 0.86);
  const beltMesh = makeMesh(beltGeo, trimAccentMat);
  beltMesh.position.y = 0.068;
  pelvisPivot.add(beltMesh);
  const lumbarPivot = new THREE.Group();
  lumbarPivot.position.set(0, 0.065, 0);
  pelvisPivot.add(lumbarPivot);
  const abdomenGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.01, -0.02],
        [0.114, 0],
        [0.112, 0.065],
        [0.118, 0.12],
        [0.01, 0.13]
      ],
      1.16,
      0.86,
      26
    )
  );
  const abdomenMesh = makeMesh(abdomenGeo, shirtMat);
  lumbarPivot.add(abdomenMesh);
  const airWaistGroup = new THREE.Group();
  const hoodieRibHemGeo = trackGeo(new THREE.TorusGeometry(0.119, 0.016, 10, 28));
  hoodieRibHemGeo.rotateX(Math.PI / 2);
  hoodieRibHemGeo.scale(1.18, 1, 0.89);
  const hoodieRibHem = makeMesh(hoodieRibHemGeo, shirtMat);
  hoodieRibHem.position.y = 8e-3;
  airWaistGroup.add(hoodieRibHem);
  const kangarooPocketGeo = trackGeo(createRoundedBoxBevel(0.205, 0.092, 0.032, 0.018, 8e-3));
  const kangarooPocket = makeMesh(kangarooPocketGeo, shirtMat);
  kangarooPocket.position.set(0, 0.068, 0.096);
  airWaistGroup.add(kangarooPocket);
  lumbarPivot.add(airWaistGroup);
  const waterWaistVestGroup = new THREE.Group();
  const vestLowerBaffleGeo = trackGeo(createRoundedBoxBevel(0.128, 0.084, 0.236, 0.028, 0.014));
  for (const side of [1, -1]) {
    const lowerPanel = makeMesh(vestLowerBaffleGeo, pufferMat);
    lowerPanel.position.set(side * 0.076, 0.064, -2e-3);
    lowerPanel.rotation.y = side * -0.08;
    waterWaistVestGroup.add(lowerPanel);
  }
  lumbarPivot.add(waterWaistVestGroup);
  const thoraxPivot = new THREE.Group();
  thoraxPivot.position.set(0, 0.11, 0);
  lumbarPivot.add(thoraxPivot);
  const thoraxGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.01, -0.02],
        [0.116, 0],
        [0.132, 0.07],
        [0.156, 0.16],
        [0.162, 0.238],
        [0.138, 0.295],
        [0.068, 0.326],
        [0.01, 0.33]
      ],
      1.16,
      0.8,
      28
    )
  );
  const thoraxMesh = makeMesh(thoraxGeo, shirtMat);
  thoraxPivot.add(thoraxMesh);
  const chestPlateGeo = trackGeo(createRoundedBoxBevel(0.24, 0.125, 0.056, 0.026, 0.014));
  const chestPlate = makeMesh(chestPlateGeo, shirtMat);
  chestPlate.position.set(0, 0.21, 0.068);
  thoraxPivot.add(chestPlate);
  const chestStripeGeo = trackGeo(createRoundedBoxBevel(0.085, 0.014, 0.012, 4e-3, 2e-3));
  const chestStripe = makeMesh(chestStripeGeo, trimAccentMat);
  chestStripe.position.set(0.055, 0.238, 0.097);
  thoraxPivot.add(chestStripe);
  const airHoodieGroup = new THREE.Group();
  const hoodCollarWrapGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.024, 12, 26));
  hoodCollarWrapGeo.rotateX(Math.PI / 2);
  hoodCollarWrapGeo.scale(1.16, 1, 1.12);
  const hoodCollarWrap = makeMesh(hoodCollarWrapGeo, shirtMat);
  hoodCollarWrap.position.set(0, 0.312, -0.014);
  hoodCollarWrap.rotation.x = 0.22;
  airHoodieGroup.add(hoodCollarWrap);
  const drapedHoodGeo = trackGeo(new THREE.SphereGeometry(0.094, 22, 14));
  drapedHoodGeo.scale(1.14, 0.56, 0.88);
  const drapedHood = makeMesh(drapedHoodGeo, shirtMat);
  drapedHood.position.set(0, 0.278, -0.106);
  drapedHood.rotation.x = 0.42;
  airHoodieGroup.add(drapedHood);
  for (const side of [1, -1]) {
    const cordGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [side * 0.032, 0.305, 0.088],
          [side * 0.038, 0.256, 0.135],
          [side * 0.034, 0.204, 0.138]
        ],
        44e-4,
        12
      )
    );
    airHoodieGroup.add(makeMesh(cordGeo, hoodieCordMat, false));
  }
  thoraxPivot.add(airHoodieGroup);
  const waterPufferVestGroup = new THREE.Group();
  const vestBandSpecs = [
    { y: 0.048, halfW: 0.081, panelW: 0.14, h: 0.076, d: 0.246, z: 0 },
    { y: 0.126, halfW: 0.091, panelW: 0.16, h: 0.078, d: 0.268, z: 2e-3 },
    { y: 0.204, halfW: 0.094, panelW: 0.166, h: 0.078, d: 0.282, z: 4e-3 }
  ];
  for (const b of vestBandSpecs) {
    const panelGeo = trackGeo(createRoundedBoxBevel(b.panelW, b.h, b.d, 0.028, 0.015));
    for (const side of [1, -1]) {
      const m = makeMesh(panelGeo, pufferMat);
      m.position.set(side * b.halfW, b.y, b.z);
      m.rotation.y = side * -0.06;
      waterPufferVestGroup.add(m);
    }
  }
  const vestShoulderYokeGeo = trackGeo(createRoundedBoxBevel(0.082, 0.068, 0.215, 0.022, 0.012));
  for (const side of [1, -1]) {
    const yoke = makeMesh(vestShoulderYokeGeo, pufferMat);
    yoke.position.set(side * 0.104, 0.272, -4e-3);
    yoke.rotation.z = side * -0.24;
    waterPufferVestGroup.add(yoke);
  }
  const vestCollarGeo = trackGeo(new THREE.TorusGeometry(0.074, 0.022, 10, 22, Math.PI * 1.38));
  vestCollarGeo.rotateX(Math.PI / 2);
  vestCollarGeo.rotateY(Math.PI * 0.81);
  vestCollarGeo.scale(1.08, 1.15, 1.05);
  const vestCollar = makeMesh(vestCollarGeo, pufferMat);
  vestCollar.position.set(0, 0.318, -8e-3);
  waterPufferVestGroup.add(vestCollar);
  const zipperTrackGeo = trackGeo(createRoundedBoxBevel(0.014, 0.24, 0.012, 3e-3, 2e-3));
  const zipperTrack = makeMesh(zipperTrackGeo, soleMat);
  zipperTrack.position.set(0, 0.135, 0.132);
  waterPufferVestGroup.add(zipperTrack);
  thoraxPivot.add(waterPufferVestGroup);
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.32, 5e-3);
  thoraxPivot.add(neckPivot);
  const crewCollarGeo = trackGeo(new THREE.TorusGeometry(0.052, 9e-3, 10, 26));
  crewCollarGeo.rotateX(Math.PI / 2);
  crewCollarGeo.scale(1.06, 1, 0.96);
  const neckCollar = makeMesh(crewCollarGeo, collarMat);
  neckCollar.position.set(0, 6e-3, 2e-3);
  neckPivot.add(neckCollar);
  const neckGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.049, -6e-3],
        [0.044, 0.045],
        [0.043, 0.095]
      ],
      1.02,
      1.04,
      20
    )
  );
  const neckMesh = makeMesh(neckGeo, skinMat);
  neckPivot.add(neckMesh);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.095, 8e-3);
  neckPivot.add(headPivot);
  const craniumGeo = trackGeo(new THREE.SphereGeometry(0.086, 30, 24));
  craniumGeo.scale(0.87, 1.08, 1.03);
  const craniumMesh = makeMesh(craniumGeo, skinMat);
  craniumMesh.position.set(0, 0.125, -6e-3);
  headPivot.add(craniumMesh);
  const jawGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [8e-3, 0],
        [0.036, 0.012],
        [0.058, 0.042],
        [0.072, 0.095],
        [0.075, 0.132]
      ],
      0.86,
      0.99,
      24
    )
  );
  const jawMesh = makeMesh(jawGeo, skinMat);
  jawMesh.position.set(0, 2e-3, 0.012);
  jawMesh.rotation.x = -0.11;
  headPivot.add(jawMesh);
  const chinGeo = trackGeo(new THREE.SphereGeometry(0.023, 16, 12));
  chinGeo.scale(1.06, 0.85, 0.88);
  const chinMesh = makeMesh(chinGeo, skinMat);
  chinMesh.position.set(0, 0.022, 0.068);
  headPivot.add(chinMesh);
  const cheekGeo = trackGeo(new THREE.SphereGeometry(0.028, 14, 12));
  cheekGeo.scale(0.95, 0.85, 0.85);
  const leftCheek = makeMesh(cheekGeo, skinMat);
  leftCheek.position.set(0.036, 0.086, 0.056);
  headPivot.add(leftCheek);
  const rightCheek = makeMesh(cheekGeo, skinMat);
  rightCheek.position.set(-0.036, 0.086, 0.056);
  headPivot.add(rightCheek);
  const noseBridgeGeo = trackGeo(new THREE.CylinderGeometry(58e-4, 0.0102, 0.036, 14));
  noseBridgeGeo.scale(0.95, 1, 1.16);
  const noseBridge = makeMesh(noseBridgeGeo, skinMat);
  noseBridge.position.set(0, 0.107, 0.083);
  noseBridge.rotation.x = -0.26;
  headPivot.add(noseBridge);
  const noseTipGeo = trackGeo(new THREE.SphereGeometry(0.0104, 14, 10));
  noseTipGeo.scale(1.08, 0.88, 0.96);
  const noseTip = makeMesh(noseTipGeo, skinMat);
  noseTip.position.set(0, 0.09, 0.091);
  headPivot.add(noseTip);
  const nostrilWingGeo = trackGeo(new THREE.SphereGeometry(68e-4, 10, 8));
  nostrilWingGeo.scale(0.9, 0.78, 1);
  const leftNostril = makeMesh(nostrilWingGeo, skinMat);
  leftNostril.position.set(85e-4, 0.0875, 0.086);
  headPivot.add(leftNostril);
  const rightNostril = makeMesh(nostrilWingGeo, skinMat);
  rightNostril.position.set(-85e-4, 0.0875, 0.086);
  headPivot.add(rightNostril);
  const upperLipGeo = trackGeo(new THREE.SphereGeometry(0.0175, 14, 10));
  upperLipGeo.scale(1.12, 0.28, 0.56);
  const upperLip = makeMesh(upperLipGeo, lipMat, false);
  upperLip.position.set(0, 0.062, 0.0825);
  headPivot.add(upperLip);
  const lowerLipGeo = trackGeo(new THREE.SphereGeometry(0.0155, 14, 10));
  lowerLipGeo.scale(1.04, 0.34, 0.58);
  const lowerLip = makeMesh(lowerLipGeo, lipMat, false);
  lowerLip.position.set(0, 0.0545, 0.081);
  headPivot.add(lowerLip);
  const browArchGeo = trackGeo(createRoundedBoxBevel(0.029, 6e-3, 9e-3, 25e-4, 18e-4));
  const leftEyebrow = makeMesh(browArchGeo, hairMat, false);
  leftEyebrow.position.set(0.029, 0.133, 0.0765);
  leftEyebrow.rotation.set(0.08, -0.18, -0.07);
  headPivot.add(leftEyebrow);
  const rightEyebrow = makeMesh(browArchGeo, hairMat, false);
  rightEyebrow.position.set(-0.029, 0.133, 0.0765);
  rightEyebrow.rotation.set(0.08, 0.18, 0.07);
  headPivot.add(rightEyebrow);
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.0118, 16, 12));
  scleraGeo.scale(1.16, 0.68, 0.68);
  const irisGeo = trackGeo(new THREE.SphereGeometry(66e-4, 14, 10));
  irisGeo.scale(1, 1, 0.44);
  const pupilGeo = trackGeo(new THREE.SphereGeometry(33e-4, 10, 8));
  pupilGeo.scale(1, 1, 0.42);
  const lidFoldGeo = trackGeo(new THREE.SphereGeometry(0.0135, 14, 10));
  lidFoldGeo.scale(1.22, 0.42, 0.66);
  for (const eyeSide of [1, -1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(eyeSide * 0.029, 0.116, 0.0755);
    eyeGrp.rotation.y = eyeSide * 0.17;
    headPivot.add(eyeGrp);
    const sclera = makeMesh(scleraGeo, scleraMat, false);
    eyeGrp.add(sclera);
    const iris = makeMesh(irisGeo, irisMat, false);
    iris.position.set(0, 0, 62e-4);
    eyeGrp.add(iris);
    const pupil = makeMesh(pupilGeo, pupilMat, false);
    pupil.position.set(0, 0, 81e-4);
    eyeGrp.add(pupil);
    const upperLid = makeMesh(lidFoldGeo, skinMat, false);
    upperLid.position.set(0, 58e-4, 8e-4);
    upperLid.rotation.x = 0.22;
    eyeGrp.add(upperLid);
  }
  const earGeo = trackGeo(new THREE.SphereGeometry(0.021, 14, 12));
  earGeo.scale(0.32, 1, 0.6);
  const leftEar = makeMesh(earGeo, skinMat);
  leftEar.position.set(0.074, 0.109, -7e-3);
  leftEar.rotation.y = 0.22;
  headPivot.add(leftEar);
  const rightEar = makeMesh(earGeo, skinMat);
  rightEar.position.set(-0.074, 0.109, -7e-3);
  rightEar.rotation.y = -0.22;
  headPivot.add(rightEar);
  const fireHairGroup = new THREE.Group();
  const fireFadeCapGeo = trackGeo(createTaperFadeBaseGeometry(6e-3, 0.12, 1e-3));
  const fireFadeMesh = makeMesh(fireFadeCapGeo, hairMat);
  fireFadeMesh.position.set(0, 0.128, -7e-3);
  fireHairGroup.add(fireFadeMesh);
  headPivot.add(fireHairGroup);
  const waterHairGroup = new THREE.Group();
  const waterFadeShadowGeo = trackGeo(createTaperFadeBaseGeometry(2e-3, 0.02, 0));
  const waterFadeShadow = makeMesh(waterFadeShadowGeo, fadeShadowMat, false);
  waterFadeShadow.position.set(0, 0.125, -7e-3);
  waterHairGroup.add(waterFadeShadow);
  const waterTopPadGeo = trackGeo(createTopFadeCurlPadGeometry());
  const waterTopPad = makeMesh(waterTopPadGeo, hairMat);
  waterTopPad.position.set(0, 0.204, 4e-3);
  waterTopPad.visible = false;
  waterHairGroup.add(waterTopPad);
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
  headPivot.add(waterHairGroup);
  const earthHairGroup = new THREE.Group();
  const earthFadeCapGeo = trackGeo(createTaperFadeBaseGeometry(4e-3, 0.05, 0));
  const earthFadeMesh = makeMesh(earthFadeCapGeo, fadeShadowMat, false);
  earthFadeMesh.position.set(0, 0.127, -7e-3);
  earthHairGroup.add(earthFadeMesh);
  const beadRingGeo = trackGeo(new THREE.TorusGeometry(78e-4, 22e-4, 6, 12));
  const earthBraidX = [-0.046, -0.032, -0.017, 0, 0.017, 0.032, 0.046];
  for (let i = 0; i < earthBraidX.length; i++) {
    const bx = earthBraidX[i];
    const sideDir = bx === 0 ? 0.25 : Math.sign(bx);
    const archY = 0.214 - Math.abs(bx) * 0.16;
    const braidGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [bx * 0.72, 0.208 - Math.abs(bx) * 0.12, 0.018],
          [bx * 0.96, archY + 0.012, 0.054],
          [bx * 1.18 + sideDir * 8e-3, archY - 0.016, 0.082],
          [bx * 1.24 + sideDir * 0.012, archY - 0.044, 0.09]
        ],
        76e-4,
        16
      )
    );
    earthHairGroup.add(makeMesh(braidGeo, hairMat));
    const backGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [bx * 0.72, 0.208 - Math.abs(bx) * 0.12, 0.012],
          [bx * 1.05, 0.194 - Math.abs(bx) * 0.14, -0.054],
          [bx * 1.16, 0.142, -0.095],
          [bx * 1.18, 0.104, -0.104]
        ],
        78e-4,
        16
      )
    );
    earthHairGroup.add(makeMesh(backGeo, hairMat));
    if (i === 1 || i === 5) {
      const cuff = makeMesh(beadRingGeo, hairBeadMat, false);
      cuff.position.set(bx * 1.21 + sideDir * 0.01, archY - 0.032, 0.087);
      cuff.rotation.x = 0.75;
      earthHairGroup.add(cuff);
    }
  }
  headPivot.add(earthHairGroup);
  const airHairGroup = new THREE.Group();
  const airScalpBaseGeo = trackGeo(createTaperFadeBaseGeometry(2e-3, 0.03, 0));
  const airScalpBase = makeMesh(airScalpBaseGeo, fadeShadowMat, false);
  airScalpBase.position.set(0, 0.126, -7e-3);
  airHairGroup.add(airScalpBase);
  const cornrowOffsets = [-0.042, -0.025, -85e-4, 85e-4, 0.025, 0.042];
  for (let i = 0; i < cornrowOffsets.length; i++) {
    const cx = cornrowOffsets[i];
    const crownDrop = Math.abs(cx) * 0.26;
    const cornGeo = trackGeo(
      createBraidStrandGeometry(
        [
          [cx * 0.85, 0.166 - crownDrop * 0.4, 0.072],
          [cx * 0.96, 0.208 - crownDrop, 0.022],
          [cx * 1, 0.204 - crownDrop, -0.05],
          [cx * 0.98, 0.154 - crownDrop * 0.6, -0.092],
          [cx * 0.94, 0.088, -0.102],
          [cx * 0.92, 0.032, -0.098]
        ],
        68e-4,
        24
      )
    );
    airHairGroup.add(makeMesh(cornGeo, hairMat));
    if (i === 0 || i === 2 || i === 3 || i === 5) {
      const tipBead = makeMesh(beadRingGeo, hairBeadMat, false);
      tipBead.position.set(cx * 0.92, 0.042, -0.099);
      tipBead.rotation.x = Math.PI / 2;
      airHairGroup.add(tipBead);
    }
  }
  headPivot.add(airHairGroup);
  const shoulderBareGeo = trackGeo(new THREE.SphereGeometry(0.046, 20, 16));
  const sleeveCapGeo = trackGeo(new THREE.SphereGeometry(0.055, 20, 16));
  sleeveCapGeo.scale(0.98, 1.04, 1.05);
  const shortSleeveGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.054, -0.145],
        [0.058, -0.14],
        [0.057, -0.09],
        [0.056, -0.03],
        [0.049, 0.018]
      ],
      0.98,
      1.05,
      22
    )
  );
  const longUpperSleeveGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.043, -0.295],
        [0.047, -0.21],
        [0.054, -0.11],
        [0.057, -0.02],
        [0.05, 0.018]
      ],
      0.98,
      1.06,
      22
    )
  );
  const longForearmSleeveGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.029, -0.238],
        [0.034, -0.18],
        [0.043, -0.08],
        [0.044, -0.018],
        [0.039, 8e-3]
      ],
      0.95,
      1.05,
      20
    )
  );
  const upperArmSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.036, -0.295],
        [0.041, -0.21],
        [0.048, -0.12],
        [0.049, -0.03],
        [0.043, 0.012]
      ],
      0.95,
      1.04,
      20
    )
  );
  const elbowJointGeo = trackGeo(new THREE.SphereGeometry(0.035, 18, 14));
  const forearmGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.023, -0.255],
        [0.028, -0.18],
        [0.037, -0.08],
        [0.037, -0.018],
        [0.032, 5e-3]
      ],
      0.9,
      1.02,
      20
    )
  );
  const wristWrapGeo = trackGeo(new THREE.CylinderGeometry(0.029, 0.027, 0.042, 16));
  const wristJointGeo = trackGeo(new THREE.SphereGeometry(0.022, 14, 12));
  const palmGeo = trackGeo(createRoundedBoxBevel(0.025, 0.084, 0.068, 0.01, 4e-3));
  const thumbGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [8e-3, -0.055],
        [0.01, -0.02],
        [0.011, 0]
      ],
      1,
      1,
      10
    )
  );
  const fingerGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [65e-4, -0.078],
        [8e-3, -0.035],
        [9e-3, 0]
      ],
      0.95,
      1,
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
  function buildArm(side) {
    const claviclePivot = new THREE.Group();
    claviclePivot.position.set(side * 0.04, 0.255, 0);
    thoraxPivot.add(claviclePivot);
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.158, 0, 0);
    claviclePivot.add(shoulderPivot);
    const bareShoulderBall = makeMesh(shoulderBareGeo, skinMat);
    shoulderPivot.add(bareShoulderBall);
    const upperArmMesh = makeMesh(upperArmSkinGeo, skinMat);
    shoulderPivot.add(upperArmMesh);
    const sleeveCap = makeMesh(sleeveCapGeo, sleeveMat);
    shoulderPivot.add(sleeveCap);
    armVariantNodes.sleeveCaps.push(sleeveCap);
    const shortSleeveMesh = makeMesh(shortSleeveGeo, sleeveMat);
    shoulderPivot.add(shortSleeveMesh);
    armVariantNodes.shortSleeves.push(shortSleeveMesh);
    const longUpperMesh = makeMesh(longUpperSleeveGeo, sleeveMat);
    shoulderPivot.add(longUpperMesh);
    armVariantNodes.longUpperSleeves.push(longUpperMesh);
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.295, 0);
    shoulderPivot.add(elbowPivot);
    const elbowBall = makeMesh(elbowJointGeo, skinMat);
    elbowPivot.add(elbowBall);
    const elbowClothBall = makeMesh(elbowJointGeo, sleeveMat);
    elbowClothBall.scale.setScalar(1.12);
    elbowPivot.add(elbowClothBall);
    armVariantNodes.elbowClothBalls.push(elbowClothBall);
    const forearmMesh = makeMesh(forearmGeo, skinMat);
    elbowPivot.add(forearmMesh);
    const longForearmMesh = makeMesh(longForearmSleeveGeo, sleeveMat);
    elbowPivot.add(longForearmMesh);
    armVariantNodes.longForearmSleeves.push(longForearmMesh);
    const wristWrap = makeMesh(wristWrapGeo, trimAccentMat);
    wristWrap.position.y = -0.226;
    elbowPivot.add(wristWrap);
    armVariantNodes.wristWraps.push(wristWrap);
    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.255, 0);
    elbowPivot.add(wristPivot);
    const wristBall = makeMesh(wristJointGeo, skinMat);
    wristPivot.add(wristBall);
    const palmMesh = makeMesh(palmGeo, skinMat);
    palmMesh.position.set(0, -0.046, 0);
    wristPivot.add(palmMesh);
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(side * -6e-3, -0.025, 0.032);
    thumbPivot.rotation.set(-0.55, 0, side * -0.35);
    wristPivot.add(thumbPivot);
    const thumbMesh = makeMesh(thumbGeo, skinMat);
    thumbPivot.add(thumbMesh);
    const fingersPivot = new THREE.Group();
    fingersPivot.position.set(0, -0.088, 0);
    wristPivot.add(fingersPivot);
    const zOffsets = [0.023, 8e-3, -8e-3, -0.023];
    const scales = [0.94, 1.04, 0.96, 0.78];
    for (let i = 0; i < 4; i++) {
      const f = makeMesh(fingerGeo, skinMat);
      f.position.set(0, 0, zOffsets[i]);
      f.scale.set(1, scales[i], 1);
      fingersPivot.add(f);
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
  const hipJointGeo = trackGeo(new THREE.SphereGeometry(0.068, 20, 16));
  const fullThighPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.056, -0.42],
        [0.063, -0.31],
        [0.072, -0.18],
        [0.076, -0.05],
        [0.067, 0.015]
      ],
      0.98,
      1.05,
      24
    )
  );
  const baggyThighPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.078, -0.42],
        [0.084, -0.31],
        [0.09, -0.18],
        [0.087, -0.05],
        [0.076, 0.015]
      ],
      1.05,
      1.08,
      24
    )
  );
  const shortsThighGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.071, -0.25],
        [0.075, -0.24],
        [0.077, -0.14],
        [0.079, -0.04],
        [0.069, 0.015]
      ],
      1.03,
      1.08,
      24
    )
  );
  const bareThighSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.046, -0.42],
        [0.053, -0.32],
        [0.062, -0.22]
      ],
      0.95,
      1.03,
      22
    )
  );
  const cargoPocketGeo = trackGeo(createRoundedBoxBevel(0.022, 0.13, 0.088, 8e-3, 4e-3));
  const sideStripeThighGeo = trackGeo(createRoundedBoxBevel(8e-3, 0.36, 0.016, 3e-3, 2e-3));
  const sideStripeShinGeo = trackGeo(createRoundedBoxBevel(8e-3, 0.35, 0.015, 3e-3, 2e-3));
  const kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.05, 20, 16));
  kneeBallGeo.scale(0.95, 1, 1.04);
  const fullShinPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.042, -0.4],
        [0.045, -0.39],
        [0.047, -0.31],
        [0.054, -0.19],
        [0.056, -0.1],
        [0.053, -0.02],
        [0.05, 0.01]
      ],
      0.96,
      1.06,
      24
    )
  );
  const baggyShinPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.054, -0.41],
        [0.062, -0.38],
        [0.069, -0.28],
        [0.072, -0.17],
        [0.07, -0.07],
        [0.067, -0.01],
        [0.064, 0.015]
      ],
      1.05,
      1.08,
      24
    )
  );
  const croppedShinPantsGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.045, -0.325],
        [0.049, -0.315],
        [0.053, -0.21],
        [0.056, -0.1],
        [0.053, -0.02],
        [0.05, 0.01]
      ],
      0.96,
      1.06,
      24
    )
  );
  const bareShinSkinGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.032, -0.33],
        [0.039, -0.26],
        [0.049, -0.17],
        [0.051, -0.1],
        [0.044, -0.02],
        [0.04, 0.01]
      ],
      0.92,
      1.05,
      22
    )
  );
  const crewSockGeo = trackGeo(
    createSculptedLimbGeometry(
      [
        [0.033, -0.415],
        [0.035, -0.35],
        [0.038, -0.305]
      ],
      0.95,
      1.05,
      20
    )
  );
  const ankleSockGeo = trackGeo(new THREE.SphereGeometry(0.032, 16, 12));
  const heelTabGeo = trackGeo(createRoundedBoxBevel(0.048, 0.014, 0.016, 4e-3, 2e-3));
  const { mainFoot: footGeo, toeCap: toeGeo } = createSculptedFootGeometry();
  trackGeo(footGeo);
  trackGeo(toeGeo);
  const solePlateGeo = trackGeo(createRoundedBoxBevel(0.088, 0.014, 0.175, 0.022, 3e-3));
  const toeSoleGeo = trackGeo(createRoundedBoxBevel(0.084, 0.013, 0.082, 0.02, 3e-3));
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
  function buildLeg(side) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.098, -0.025, 0);
    pelvisPivot.add(hipPivot);
    const hipBall = makeMesh(hipJointGeo, pantsMat);
    hipPivot.add(hipBall);
    const fullThighMesh = makeMesh(fullThighPantsGeo, pantsMat);
    hipPivot.add(fullThighMesh);
    legVariantNodes.fullThighs.push(fullThighMesh);
    const baggyThighMesh = makeMesh(baggyThighPantsGeo, pantsMat);
    hipPivot.add(baggyThighMesh);
    legVariantNodes.baggyThighs.push(baggyThighMesh);
    const shortsThighMesh = makeMesh(shortsThighGeo, pantsMat);
    hipPivot.add(shortsThighMesh);
    legVariantNodes.shortsThighs.push(shortsThighMesh);
    const bareThighMesh = makeMesh(bareThighSkinGeo, skinMat);
    hipPivot.add(bareThighMesh);
    legVariantNodes.bareThighs.push(bareThighMesh);
    const cargoPocket = makeMesh(cargoPocketGeo, pantsMat);
    cargoPocket.position.set(side * 0.068, -0.225, 5e-3);
    hipPivot.add(cargoPocket);
    legVariantNodes.cargoPockets.push(cargoPocket);
    const thighStripe = makeMesh(sideStripeThighGeo, trimAccentMat);
    thighStripe.position.set(side * 0.07, -0.21, 0);
    hipPivot.add(thighStripe);
    legVariantNodes.fireStripes.push(thighStripe);
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.42, 0);
    hipPivot.add(kneePivot);
    const kneePantsBall = makeMesh(kneeBallGeo, pantsMat);
    kneePivot.add(kneePantsBall);
    legVariantNodes.kneePants.push(kneePantsBall);
    const kneeBaggyBall = makeMesh(kneeBallGeo, pantsMat);
    kneeBaggyBall.scale.set(1.34, 1.15, 1.34);
    kneePivot.add(kneeBaggyBall);
    legVariantNodes.baggyKnees.push(kneeBaggyBall);
    const kneeSkinBall = makeMesh(kneeBallGeo, skinMat);
    kneeSkinBall.scale.multiplyScalar(0.88);
    kneePivot.add(kneeSkinBall);
    legVariantNodes.kneeSkin.push(kneeSkinBall);
    const fullShinMesh = makeMesh(fullShinPantsGeo, pantsMat);
    fullShinMesh.position.z = -4e-3;
    kneePivot.add(fullShinMesh);
    legVariantNodes.fullShins.push(fullShinMesh);
    const baggyShinMesh = makeMesh(baggyShinPantsGeo, pantsMat);
    baggyShinMesh.position.z = -4e-3;
    kneePivot.add(baggyShinMesh);
    legVariantNodes.baggyShins.push(baggyShinMesh);
    const croppedShinMesh = makeMesh(croppedShinPantsGeo, pantsMat);
    croppedShinMesh.position.z = -4e-3;
    kneePivot.add(croppedShinMesh);
    legVariantNodes.croppedShins.push(croppedShinMesh);
    const bareShinMesh = makeMesh(bareShinSkinGeo, skinMat);
    bareShinMesh.position.z = -5e-3;
    kneePivot.add(bareShinMesh);
    legVariantNodes.bareShins.push(bareShinMesh);
    const crewSockMesh = makeMesh(crewSockGeo, sockMat);
    crewSockMesh.position.z = -4e-3;
    kneePivot.add(crewSockMesh);
    legVariantNodes.crewSocks.push(crewSockMesh);
    const shinStripe = makeMesh(sideStripeShinGeo, trimAccentMat);
    shinStripe.position.set(side * 0.052, -0.2, -4e-3);
    kneePivot.add(shinStripe);
    legVariantNodes.fireStripes.push(shinStripe);
    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.42, 0);
    kneePivot.add(anklePivot);
    const ankleBall = makeMesh(ankleSockGeo, shoeMat);
    anklePivot.add(ankleBall);
    const footMesh = makeMesh(footGeo, shoeMat);
    footMesh.position.set(0, -0.075, 0);
    anklePivot.add(footMesh);
    const heelTrim = makeMesh(heelTabGeo, heelTrimMat);
    heelTrim.position.set(0, -0.025, -0.049);
    anklePivot.add(heelTrim);
    const soleMesh = makeMesh(solePlateGeo, soleMat);
    soleMesh.position.set(0, -0.072, 0.028);
    anklePivot.add(soleMesh);
    const toePivot = new THREE.Group();
    toePivot.position.set(0, -0.075, 0.115);
    anklePivot.add(toePivot);
    const toeMesh = makeMesh(toeGeo, shoeMat);
    toePivot.add(toeMesh);
    const toeSole = makeMesh(toeSoleGeo, soleMat);
    toeSole.position.set(0, 3e-3, 0.036);
    toePivot.add(toeSole);
    const heelProbe = new THREE.Object3D();
    heelProbe.position.set(0, -0.078, -0.045);
    anklePivot.add(heelProbe);
    const ballProbe = new THREE.Object3D();
    ballProbe.position.set(0, -0.078, 0.105);
    anklePivot.add(ballProbe);
    const toeProbe = new THREE.Object3D();
    toeProbe.position.set(0, -4e-3, 0.072);
    toePivot.add(toeProbe);
    const bootAnchor = new THREE.Object3D();
    bootAnchor.position.set(0, -0.082, 0.015);
    anklePivot.add(bootAnchor);
    groundProbes.push(heelProbe, ballProbe, toeProbe);
    return { hipPivot, kneePivot, anklePivot, toePivot, bootAnchor };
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
  const applyElementLook = (element) => {
    earthHairGroup.visible = element === "earth";
    fireHairGroup.visible = element === "fire";
    airHairGroup.visible = element === "air";
    waterHairGroup.visible = element === "water";
    const isSleeveless = element === "earth";
    const isLongSleeve = element === "air";
    const isShortSleeve = element === "fire" || element === "water";
    airWaistGroup.visible = element === "air";
    airHoodieGroup.visible = element === "air";
    waterWaistVestGroup.visible = element === "water";
    waterPufferVestGroup.visible = element === "water";
    neckCollar.visible = element !== "air";
    beltMesh.visible = element !== "air";
    for (const m of armVariantNodes.sleeveCaps) m.visible = !isSleeveless;
    for (const m of armVariantNodes.shortSleeves) m.visible = isShortSleeve;
    for (const m of armVariantNodes.longUpperSleeves) m.visible = isLongSleeve;
    for (const m of armVariantNodes.longForearmSleeves) m.visible = isLongSleeve;
    for (const m of armVariantNodes.elbowClothBalls) m.visible = isLongSleeve;
    for (const m of armVariantNodes.wristWraps) m.visible = element === "earth" || element === "air";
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
      skinMat.color.setHex(isEnemy ? 4531481 : 5385759);
      shirtMat.color.setHex(1447708);
      sleeveMat.color.setHex(1447708);
      collarMat.color.setHex(13118500);
      pantsMat.color.setHex(1250586);
      trimAccentMat.color.setHex(13118500);
      chestStripe.visible = true;
      sockMat.color.setHex(1908518);
      shoeMat.color.setHex(1316122);
      soleMat.color.setHex(2566192);
      heelTrimMat.color.setHex(15749672);
    } else if (element === "air") {
      skinMat.color.setHex(isEnemy ? 5648928 : 6766377);
      shirtMat.color.setHex(15034904);
      sleeveMat.color.setHex(15034904);
      collarMat.color.setHex(15034904);
      pantsMat.color.setHex(15921129);
      trimAccentMat.color.setHex(13194254);
      chestStripe.visible = false;
      sockMat.color.setHex(15921129);
      shoeMat.color.setHex(15328474);
      soleMat.color.setHex(16250352);
      heelTrimMat.color.setHex(15034904);
    } else if (element === "water") {
      skinMat.color.setHex(isEnemy ? 4466458 : 5583136);
      shirtMat.color.setHex(1990856);
      sleeveMat.color.setHex(1990856);
      collarMat.color.setHex(1725618);
      pantsMat.color.setHex(1591446);
      trimAccentMat.color.setHex(16054009);
      chestStripe.visible = false;
      sockMat.color.setHex(16054009);
      shoeMat.color.setHex(15791095);
      soleMat.color.setHex(16777215);
      heelTrimMat.color.setHex(1990856);
    } else {
      skinMat.color.setHex(isEnemy ? 4663321 : 5977634);
      shirtMat.color.setHex(4084777);
      sleeveMat.color.setHex(4084777);
      collarMat.color.setHex(13935672);
      pantsMat.color.setHex(2695707);
      trimAccentMat.color.setHex(13935672);
      chestStripe.visible = false;
      sockMat.color.setHex(2695707);
      shoeMat.color.setHex(3025184);
      soleMat.color.setHex(14405816);
      heelTrimMat.color.setHex(13208110);
    }
  };
  applyElementLook("earth");
  return {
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
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    }
  };
}
function applyJointAngles(rig, a, verticalLift, showRigOverlay, knockdownBlend = 0, skipGroundClamp = false) {
  rig.pelvisPivot.rotation.set(a.pelvisPitch * DEG, a.pelvisYaw * DEG, -a.pelvisRoll * DEG, "YXZ");
  rig.lumbarPivot.rotation.set(
    a.spinePitch * 0.45 * DEG,
    a.spineYaw * 0.42 * DEG,
    -a.spineRoll * 0.45 * DEG,
    "YXZ"
  );
  rig.thoraxPivot.rotation.set(
    a.spinePitch * 0.55 * DEG,
    a.spineYaw * 0.58 * DEG,
    -a.spineRoll * 0.55 * DEG,
    "YXZ"
  );
  rig.neckPivot.rotation.set(a.neckPitch * 0.45 * DEG, a.neckYaw * 0.45 * DEG, 0, "YXZ");
  rig.headPivot.rotation.set(a.neckPitch * 0.55 * DEG, a.neckYaw * 0.55 * DEG, 0, "YXZ");
  const palmOpen = Math.max(0, 26 - a.fingerCurl) / 26;
  const fistClosed = Math.max(0, Math.min(1, (a.fingerCurl - 55) / 30));
  const palmReach = Math.max(0, Math.min(1, (a.leftShoulderPitch - 20) / 55));
  const lPunchPronate = fistClosed * Math.max(0, Math.min(1, (a.leftShoulderPitch - 45) / 45));
  const lWristYaw = palmOpen * (22 + 34 * palmReach) - lPunchPronate * 64;
  const lWristCock = palmOpen * (14 + 22 * palmReach) - lPunchPronate * 6;
  const lClavElev = Math.max(0, a.leftShoulderPitch - 55, a.leftShoulderRoll - 45) * 0.16;
  rig.leftClaviclePivot.rotation.set(0, 0, lClavElev * DEG);
  rig.leftShoulderPivot.rotation.set(
    -a.leftShoulderPitch * DEG,
    a.leftShoulderYaw * DEG,
    a.leftShoulderRoll * DEG,
    "YXZ"
  );
  rig.leftElbowPivot.rotation.set(-Math.max(0, a.leftElbow) * DEG, 0, 0);
  rig.leftWristPivot.rotation.set(0, lWristYaw * DEG, lWristCock * DEG, "YXZ");
  rig.leftFingersPivot.rotation.set(0, 0, -a.fingerCurl * DEG);
  rig.leftThumbPivot.rotation.set(-0.55, 0, -0.35 - a.fingerCurl * 0.45 * DEG);
  const rPalmReach = Math.max(0, Math.min(1, (a.rightShoulderPitch - 20) / 55));
  const rPunchPronate = fistClosed * Math.max(0, Math.min(1, (a.rightShoulderPitch - 45) / 45));
  const rWristYaw = palmOpen * (22 + 34 * rPalmReach) - rPunchPronate * 64;
  const rWristCock = palmOpen * (14 + 22 * rPalmReach) - rPunchPronate * 6;
  const rClavElev = Math.max(0, a.rightShoulderPitch - 55, a.rightShoulderRoll - 45) * 0.16;
  rig.rightClaviclePivot.rotation.set(0, 0, -rClavElev * DEG);
  rig.rightShoulderPivot.rotation.set(
    -a.rightShoulderPitch * DEG,
    -a.rightShoulderYaw * DEG,
    -a.rightShoulderRoll * DEG,
    "YXZ"
  );
  rig.rightElbowPivot.rotation.set(-Math.max(0, a.rightElbow) * DEG, 0, 0);
  rig.rightWristPivot.rotation.set(0, -rWristYaw * DEG, -rWristCock * DEG, "YXZ");
  rig.rightFingersPivot.rotation.set(0, 0, a.fingerCurl * DEG);
  rig.rightThumbPivot.rotation.set(-0.55, 0, 0.35 + a.fingerCurl * 0.45 * DEG);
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
  if (skipGroundClamp) {
    rig.pelvisPivot.position.y = 0.94 + Math.max(0, verticalLift);
    rig.root.updateMatrixWorld(true);
  } else {
    rig.pelvisPivot.position.y = 0.94;
    rig.root.updateMatrixWorld(true);
    let minY = Infinity;
    for (let i = 0; i < rig.groundProbes.length; i++) {
      rig.groundProbes[i].getWorldPosition(_probeVec);
      const localY = _probeVec.y - rig.root.position.y;
      if (localY < minY) minY = localY;
    }
    if (Number.isFinite(minY)) {
      const standingPelvisY = 0.94 - minY;
      const lyingPelvisY = 0.16;
      const blendedBaseY = standingPelvisY + (lyingPelvisY - standingPelvisY) * Math.max(0, Math.min(1, knockdownBlend));
      rig.pelvisPivot.position.y = blendedBaseY + Math.max(0, verticalLift);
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

================================================================================
