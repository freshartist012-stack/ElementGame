var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
let _nextFireCombatId = 1e5;
const FLAME_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
);
const FLAME_TONGUE_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uTurbulence;
  uniform float uTaper;
  uniform float uCoreHeat;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float y = clamp(vUv.y, 0.0, 1.0);
    float x = (vUv.x - 0.5) * 2.0;

    float t = uTime * uSpeed + uSeed * 19.37;

    float curl = (fbm(vec2(y * 2.4 - t * 0.9, uSeed * 5.3)) - 0.5) * (0.24 + 0.62 * y) * uTurbulence;
    float n1 = fbm(vec2(x * 2.7 + uSeed * 3.1, y * 3.4 - t));
    float n2 = fbm(vec2(x * 5.4 - t * 0.35, y * 6.2 - t * 1.45 + uSeed * 11.1));
    float turb = mix(n1, n2, 0.45);

    float widthProfile = mix(0.82, 0.14, pow(y, uTaper)) * smoothstep(0.0, 0.14, y);
    float dist = abs(x - curl) / max(0.07, widthProfile);

    float edge = dist + (turb - 0.46) * (0.62 + 0.68 * y) * uTurbulence;
    float body = smoothstep(1.02, 0.16, edge);
    float tipCut = smoothstep(1.02, 0.46, y + (turb - 0.5) * 0.52 * uTurbulence);
    float baseFade = smoothstep(0.0, 0.1, y);

    float intensity = body * tipCut * baseFade;
    if (intensity < 0.015) discard;

    float heat = clamp(
      intensity * (1.12 - y * 0.62) + (1.0 - clamp(dist, 0.0, 1.0)) * 0.36 * (1.0 - y * 0.8) * uCoreHeat,
      0.0,
      1.0
    );

    vec3 colCrimson = vec3(0.88, 0.11, 0.01);
    vec3 colOrange = vec3(1.0, 0.42, 0.03);
    vec3 colGold = vec3(1.0, 0.82, 0.22);
    vec3 colWhite = vec3(1.0, 0.97, 0.84);

    vec3 color = mix(colCrimson, colOrange, smoothstep(0.08, 0.42, heat));
    color = mix(color, colGold, smoothstep(0.42, 0.76, heat));
    color = mix(color, colWhite, smoothstep(0.76, 0.98, heat));

    float alpha = intensity * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`
);
const FIREBALL_CORE_VERT = (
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
const FIREBALL_CORE_FRAG = (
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

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    float t = uTime * 3.8 + uSeed * 7.0;
    float turb = fbm(vUv * vec2(6.0, 4.0) - vec2(0.0, t));
    float rimSoft = pow(ndotv, 1.35);
    float flameRim = smoothstep(0.05, 0.95, rimSoft + (turb - 0.5) * 0.45);

    float heat = clamp(ndotv * 0.72 + turb * 0.48, 0.0, 1.0);
    vec3 cOuter = vec3(0.95, 0.22, 0.02);
    vec3 cMid = vec3(1.0, 0.62, 0.08);
    vec3 cCore = vec3(1.0, 0.96, 0.78);

    vec3 color = mix(cOuter, cMid, smoothstep(0.25, 0.65, heat));
    color = mix(color, cCore, smoothstep(0.65, 0.95, heat));

    float alpha = flameRim * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`
);
function createFlameMaterial(seed, speed = 3.6, turbulence = 1, taper = 0.8, coreHeat = 1) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.9 },
    uSpeed: { value: speed },
    uTurbulence: { value: turbulence },
    uTaper: { value: taper },
    uCoreHeat: { value: coreHeat }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: FLAME_VERT,
    fragmentShader: FLAME_TONGUE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  return { mat, uniforms };
}
function createCoreMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.9 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: FIREBALL_CORE_VERT,
    fragmentShader: FIREBALL_CORE_FRAG,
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
const _upAxis = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _dirVec = new THREE.Vector3();
const FIRE_STICK_COORDS = [
  [5.2, 4.2],
  [-5.5, -3.6],
  [11.8, -7.2],
  [-11.5, 8.2],
  [14, 10.5],
  [-13.5, -11]
];
class FirebendingSystem {
  constructor(isSoftwareGl = false, includeArenaProps = false) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "items", []);
    __publicField(this, "rings", []);
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    // Environment Fire Sticks & Ignitable Ground Fire Patches
    __publicField(this, "hasArenaProps", false);
    __publicField(this, "fireSticks", []);
    __publicField(this, "groundFires", []);
    __publicField(this, "absorbWisps", []);
    __publicField(this, "absorbSourceTarget", new THREE.Vector3());
    // Active Flamethrower emitter window (Hand 1)
    __publicField(this, "streamActive", false);
    __publicField(this, "streamElapsed", 0);
    __publicField(this, "streamEmitAccum", 0);
    __publicField(this, "streamHeading", 0);
    __publicField(this, "streamHandToggle", false);
    __publicField(this, "streamCharge", 0);
    __publicField(this, "streamVolleyId", 0);
    // Rocket Boot Hover + Permanent Rocket Flight state (Ride button)
    __publicField(this, "leftJetGroup", new THREE.Group());
    __publicField(this, "rightJetGroup", new THREE.Group());
    __publicField(this, "leftHandJetGroup", new THREE.Group());
    __publicField(this, "rightHandJetGroup", new THREE.Group());
    __publicField(this, "leftJetUniforms");
    __publicField(this, "rightJetUniforms");
    __publicField(this, "leftHandJetUniforms");
    __publicField(this, "rightHandJetUniforms");
    __publicField(this, "leftNozzleMat");
    __publicField(this, "rightNozzleMat");
    __publicField(this, "hoverBlend", 0);
    __publicField(this, "flightJetBlend", 0);
    __publicField(this, "wasHovering", false);
    __publicField(this, "hoverPhase", 0);
    __publicField(this, "hoverEmberTimer", 0);
    __publicField(this, "hoverRingTimer", 0);
    __publicField(this, "globalTime", 0);
    this.hasArenaProps = includeArenaProps;
    const flamePlaneGeo = new THREE.PlaneGeometry(0.56, 0.78);
    flamePlaneGeo.translate(0, 0.14, 0);
    const shieldPlaneGeo = new THREE.PlaneGeometry(0.76, 1);
    shieldPlaneGeo.translate(0, 0.5, 0);
    const coreGeo = new THREE.SphereGeometry(0.14, 16, 12);
    const jetPlaneGeo = new THREE.PlaneGeometry(0.32, 0.72);
    jetPlaneGeo.rotateZ(Math.PI);
    jetPlaneGeo.translate(0, -0.36, 0);
    const tailPlaneGeo = new THREE.PlaneGeometry(0.36, 0.85);
    tailPlaneGeo.rotateZ(Math.PI);
    tailPlaneGeo.translate(0, -0.42, 0);
    const emberGeo = new THREE.BoxGeometry(0.025, 0.11, 0.025);
    const nozzleGlowGeo = new THREE.SphereGeometry(0.065, 10, 8);
    const ringGeo = new THREE.RingGeometry(0.28, 0.48, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.geometries.push(
      flamePlaneGeo,
      shieldPlaneGeo,
      coreGeo,
      jetPlaneGeo,
      tailPlaneGeo,
      emberGeo,
      nozzleGlowGeo,
      ringGeo
    );
    const makeItem = (kind, idx) => {
      const group = new THREE.Group();
      const seed = (idx * 0.731 + 0.17) % 10;
      if (kind === "stream") {
        const { mat, uniforms } = createFlameMaterial(seed, 4.6, 1.25, 0.75, 1.05);
        this.materials.push(mat);
        const mesh2 = new THREE.Mesh(flamePlaneGeo, mat);
        group.add(mesh2);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: mesh2,
          flameUniforms: uniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 0,
          attackType: "hand1",
          kind,
          age: 0,
          delay: 0,
          duration: 0.48,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 1,
          spinPhase: 0,
          yawFacing: false
        };
        this.items.push(item2);
        return item2;
      }
      if (kind === "fireball" || kind === "absorbed") {
        const { mat: coreMat, uniforms: coreUniforms } = createCoreMaterial(seed);
        const { mat: auraMat, uniforms: flameUniforms } = createFlameMaterial(
          seed,
          4.4,
          1.15,
          0.7,
          1.25
        );
        const { mat: tailMat, uniforms: tailUniforms } = createFlameMaterial(
          seed + 3.7,
          5.2,
          1.2,
          0.95,
          1.15
        );
        this.materials.push(coreMat, auraMat, tailMat);
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        const auraMesh = new THREE.Mesh(flamePlaneGeo, auraMat);
        auraMesh.scale.set(1.15, 1.15, 1.15);
        const tailGroup = new THREE.Group();
        const tailA = new THREE.Mesh(tailPlaneGeo, tailMat);
        const tailB = new THREE.Mesh(tailPlaneGeo, tailMat);
        tailB.rotation.y = Math.PI / 2;
        tailGroup.add(tailA, tailB);
        tailGroup.visible = false;
        group.add(coreMesh, auraMesh, tailGroup);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: auraMesh,
          tailGroup,
          flameUniforms,
          tailUniforms,
          coreUniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 0,
          attackType: "hand2",
          kind,
          age: 0,
          delay: 0,
          duration: 1.8,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 1,
          spinPhase: 0,
          yawFacing: false
        };
        this.items.push(item2);
        return item2;
      }
      if (kind === "shield") {
        const { mat, uniforms } = createFlameMaterial(seed, 3.8, 1.25, 0.85, 1);
        this.materials.push(mat);
        const mesh2 = new THREE.Mesh(shieldPlaneGeo, mat);
        group.add(mesh2);
        group.visible = false;
        this.group.add(group);
        const item2 = {
          group,
          billboardMesh: mesh2,
          flameUniforms: uniforms,
          active: false,
          combatId: 0,
          charge: 0,
          wallHp: 24,
          attackType: "leg1",
          kind,
          age: 0,
          delay: 0,
          duration: 2.4,
          origin: new THREE.Vector3(),
          hoverPos: new THREE.Vector3(),
          launchTime: 0,
          launched: false,
          heading: 0,
          vel: new THREE.Vector3(),
          baseScale: 1,
          targetHeight: 2,
          spinPhase: 0,
          yawFacing: true
        };
        this.items.push(item2);
        return item2;
      }
      const emberMat = new THREE.MeshBasicMaterial({
        color: 16765040,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      this.materials.push(emberMat);
      const mesh = new THREE.Mesh(emberGeo, emberMat);
      group.add(mesh);
      group.visible = false;
      this.group.add(group);
      const item = {
        group,
        billboardMesh: mesh,
        emberMat,
        active: false,
        combatId: 0,
        charge: 0,
        wallHp: 0,
        attackType: "hand1",
        kind,
        age: 0,
        delay: 0,
        duration: 0.5,
        origin: new THREE.Vector3(),
        hoverPos: new THREE.Vector3(),
        launchTime: 0,
        launched: false,
        heading: 0,
        vel: new THREE.Vector3(),
        baseScale: 1,
        targetHeight: 1,
        spinPhase: 0,
        yawFacing: false
      };
      this.items.push(item);
      return item;
    };
    for (let i = 0; i < 44; i++) makeItem("stream", i);
    for (let i = 0; i < 14; i++) makeItem("fireball", i);
    for (let i = 0; i < 4; i++) makeItem("absorbed", i + 20);
    for (let i = 0; i < 14; i++) makeItem("shield", i);
    for (let i = 0; i < 56; i++) makeItem("ember", i);
    for (let i = 0; i < 16; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 16736792,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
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
        duration: 0.48,
        maxScale: 2
      });
    }
    if (includeArenaProps) {
      const stakeGeo = new THREE.CylinderGeometry(0.055, 0.085, 1.35, 8);
      stakeGeo.translate(0, 0.675, 0);
      const bowlGeo = new THREE.CylinderGeometry(0.24, 0.12, 0.22, 10);
      bowlGeo.translate(0, 1.38, 0);
      const coalGeo = new THREE.DodecahedronGeometry(0.16, 0);
      coalGeo.translate(0, 1.44, 0);
      const baseStoneGeo = new THREE.CylinderGeometry(0.26, 0.34, 0.14, 8);
      baseStoneGeo.translate(0, 0.07, 0);
      const woodStakeMat = new THREE.MeshStandardMaterial({
        color: 3877406,
        roughness: 0.88,
        metalness: 0.06
      });
      const ironBowlMat = new THREE.MeshStandardMaterial({
        color: 3093565,
        roughness: 0.42,
        metalness: 0.72
      });
      this.geometries.push(stakeGeo, bowlGeo, coalGeo, baseStoneGeo);
      this.materials.push(woodStakeMat, ironBowlMat);
      for (let i = 0; i < FIRE_STICK_COORDS.length; i++) {
        const [fx, fz] = FIRE_STICK_COORDS[i];
        const stickGroup = new THREE.Group();
        stickGroup.position.set(fx, 0, fz);
        const baseStone = new THREE.Mesh(baseStoneGeo, ironBowlMat);
        baseStone.receiveShadow = true;
        const stake = new THREE.Mesh(stakeGeo, woodStakeMat);
        stake.castShadow = !isSoftwareGl;
        const bowl = new THREE.Mesh(bowlGeo, ironBowlMat);
        bowl.castShadow = !isSoftwareGl;
        const coalMat = new THREE.MeshStandardMaterial({
          color: 4526597,
          emissive: 16731402,
          emissiveIntensity: 1.4,
          roughness: 0.6
        });
        this.materials.push(coalMat);
        const coal = new THREE.Mesh(coalGeo, coalMat);
        const { mat: fMat, uniforms: fUni } = createFlameMaterial(2.5 + i * 1.9, 4.1, 1.2, 0.78, 1.15);
        this.materials.push(fMat);
        const flameGroup = new THREE.Group();
        flameGroup.position.y = 1.42;
        const planeA = new THREE.Mesh(shieldPlaneGeo, fMat);
        const planeB = new THREE.Mesh(shieldPlaneGeo, fMat);
        planeB.rotation.y = Math.PI / 2;
        flameGroup.add(planeA, planeB);
        flameGroup.scale.set(0.62, 0.85, 0.62);
        stickGroup.add(baseStone, stake, bowl, coal, flameGroup);
        this.group.add(stickGroup);
        this.fireSticks.push({
          pos: new THREE.Vector3(fx, 1.5, fz),
          flameGroup,
          flameUniforms: fUni,
          coalMat,
          dousedTimer: 0,
          dimTimer: 0
        });
      }
    }
    const charDiscGeo = new THREE.CircleGeometry(0.65, 20);
    charDiscGeo.rotateX(-Math.PI / 2);
    this.geometries.push(charDiscGeo);
    for (let i = 0; i < 20; i++) {
      const gGroup = new THREE.Group();
      const charMat = new THREE.MeshBasicMaterial({
        color: 2821380,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      const { mat: pFlameMat, uniforms: pFlameUni } = createFlameMaterial(
        i * 1.43 + 0.7,
        4.4,
        1.28,
        0.75,
        1.15
      );
      this.materials.push(charMat, pFlameMat);
      const disc = new THREE.Mesh(charDiscGeo, charMat);
      disc.position.y = 0.014;
      const flameA = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      const flameB = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      flameB.rotation.y = Math.PI / 3;
      const flameC = new THREE.Mesh(shieldPlaneGeo, pFlameMat);
      flameC.rotation.y = Math.PI * 2 / 3;
      gGroup.add(disc, flameA, flameB, flameC);
      gGroup.visible = false;
      this.group.add(gGroup);
      this.groundFires.push({
        group: gGroup,
        flameUniforms: pFlameUni,
        charMat,
        pos: new THREE.Vector3(),
        active: false,
        age: 0,
        duration: 22,
        radius: 0.85
      });
    }
    for (let i = 0; i < 8; i++) {
      const { mat: wMat, uniforms: wUni } = createFlameMaterial(i * 1.7 + 0.3, 6.2, 1.15, 0.85, 1.3);
      this.materials.push(wMat);
      const wg = new THREE.Group();
      const m = new THREE.Mesh(flamePlaneGeo, wMat);
      wg.add(m);
      wg.visible = false;
      this.group.add(wg);
      this.absorbWisps.push({
        group: wg,
        uniforms: wUni,
        active: false,
        age: 0,
        duration: 0.36,
        startPos: new THREE.Vector3(),
        endPos: new THREE.Vector3(),
        arcOffset: new THREE.Vector3()
      });
    }
    const { mat: lJetMat, uniforms: lJetUniforms } = createFlameMaterial(1.3, 6.2, 1.05, 0.95, 1.35);
    const { mat: rJetMat, uniforms: rJetUniforms } = createFlameMaterial(4.9, 6.2, 1.05, 0.95, 1.35);
    this.leftJetUniforms = lJetUniforms;
    this.rightJetUniforms = rJetUniforms;
    this.leftNozzleMat = new THREE.MeshBasicMaterial({
      color: 16773818,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    this.rightNozzleMat = this.leftNozzleMat.clone();
    this.materials.push(lJetMat, rJetMat, this.leftNozzleMat, this.rightNozzleMat);
    const buildJet = (jetGroup, jetMat, nozzleMat) => {
      const sheetA = new THREE.Mesh(jetPlaneGeo, jetMat);
      const sheetB = new THREE.Mesh(jetPlaneGeo, jetMat);
      sheetB.rotation.y = Math.PI / 2;
      const nozzle = new THREE.Mesh(nozzleGlowGeo, nozzleMat);
      nozzle.position.y = -0.02;
      jetGroup.add(sheetA, sheetB, nozzle);
      jetGroup.visible = false;
      this.group.add(jetGroup);
    };
    buildJet(this.leftJetGroup, lJetMat, this.leftNozzleMat);
    buildJet(this.rightJetGroup, rJetMat, this.rightNozzleMat);
    const { mat: lhJetMat, uniforms: lhJetUni } = createFlameMaterial(2.7, 6.6, 1.05, 0.95, 1.35);
    const { mat: rhJetMat, uniforms: rhJetUni } = createFlameMaterial(6.1, 6.6, 1.05, 0.95, 1.35);
    this.leftHandJetUniforms = lhJetUni;
    this.rightHandJetUniforms = rhJetUni;
    this.materials.push(lhJetMat, rhJetMat);
    buildJet(this.leftHandJetGroup, lhJetMat, this.leftNozzleMat);
    buildJet(this.rightHandJetGroup, rhJetMat, this.rightNozzleMat);
  }
  acquire(kind) {
    let oldest = null;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.kind !== kind) continue;
      if (!it.active) return it;
      if (!oldest || it.age > oldest.age) oldest = it;
    }
    return oldest;
  }
  spawnRing(x, z, delay, maxScale, duration = 0.45, y = 0.018) {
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
    slot.mesh.scale.setScalar(0.25);
    slot.mesh.visible = delay <= 0;
  }
  spawnEmbers(x, y, z, delay, count, spread = 2) {
    for (let i = 0; i < count; i++) {
      const e = this.acquire("ember");
      if (!e) return;
      const angle = i / count * Math.PI * 2 + i * 0.9;
      const speed = spread * (0.35 + i * 29 % 10 / 14);
      e.active = true;
      e.age = 0;
      e.delay = delay;
      e.duration = 0.48;
      e.origin.set(x, y, z);
      e.vel.set(Math.cos(angle) * speed, 1.8 + i * 17 % 10 * 0.28, Math.sin(angle) * speed);
      e.baseScale = 0.8 + i * 11 % 10 * 0.06;
      e.group.position.copy(e.origin);
      e.group.scale.setScalar(e.baseScale);
      e.group.visible = delay <= 0;
    }
  }
  igniteGroundAt(x, z, radius = 0.88) {
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const dx = gf.pos.x - x;
      const dz = gf.pos.z - z;
      if (dx * dx + dz * dz < 1.15 * 1.15) {
        gf.age = Math.min(gf.age, 2);
        gf.radius = Math.min(1.35, Math.max(gf.radius, radius));
        return;
      }
    }
    let slot = null;
    let oldest = this.groundFires[0];
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) {
        slot = gf;
        break;
      }
      if (gf.age > oldest.age) oldest = gf;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = 0;
    target.duration = 22;
    target.radius = radius;
    target.pos.set(x, 0, z);
    target.group.position.set(x, 0, z);
    target.group.scale.setScalar(radius);
    target.group.visible = true;
  }
  /**
   * Called when Water, Ice, Earth, or Air strikes active ground flames or burning Fire Sticks!
   * Returns true if any flame was extinguished.
   */
  extinguishAt(x, z, radius) {
    let extinguished = false;
    const rSq = radius * radius;
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const dx = gf.pos.x - x;
      const dz = gf.pos.z - z;
      if (dx * dx + dz * dz <= (radius + gf.radius * 0.6) ** 2) {
        gf.active = false;
        gf.group.visible = false;
        extinguished = true;
      }
    }
    for (let i = 0; i < this.fireSticks.length; i++) {
      const st = this.fireSticks[i];
      if (st.dousedTimer > 0) continue;
      const dx = st.pos.x - x;
      const dz = st.pos.z - z;
      if (dx * dx + dz * dz <= rSq * 1.3) {
        st.dousedTimer = 7.5;
        extinguished = true;
      }
    }
    return extinguished;
  }
  getNearestActiveGroundFire(x, z) {
    let bestDist = Infinity;
    let best = null;
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      const d = Math.hypot(gf.pos.x - x, gf.pos.z - z);
      if (d < bestDist) {
        bestDist = d;
        best = { x: gf.pos.x, z: gf.pos.z, dist: d };
      }
    }
    return best;
  }
  hasSpecialSourceNearby(charX, charZ, envFireSys, otherFireSys) {
    const maxSq = 3.85 * 3.85;
    const scan = (sys) => {
      for (let i = 0; i < sys.fireSticks.length; i++) {
        const st = sys.fireSticks[i];
        if (st.dousedTimer > 0) continue;
        const dx = st.pos.x - charX;
        const dz = st.pos.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      for (let i = 0; i < sys.groundFires.length; i++) {
        const gf = sys.groundFires[i];
        if (!gf.active) continue;
        const dx = gf.pos.x - charX;
        const dz = gf.pos.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      for (let i = 0; i < sys.items.length; i++) {
        const it = sys.items[i];
        if (!it.active || it.kind !== "shield" || it.wallHp <= 0) continue;
        const dx = it.group.position.x - charX;
        const dz = it.group.position.z - charZ;
        if (dx * dx + dz * dz <= maxSq) return true;
      }
      return false;
    };
    if (scan(this)) return true;
    if (envFireSys && envFireSys !== this && scan(envFireSys)) return true;
    if (otherFireSys && otherFireSys !== this && otherFireSys !== envFireSys && scan(otherFireSys)) {
      return true;
    }
    return false;
  }
  /**
   * Fire Special: Absorbs flames from a close-proximity Fire Stick, Ground Fire Patch, or Fire Wall,
   * pulling fire wisps into the Firebender's hands and launching a huge Absorbed Inferno Fireball!
   */
  triggerSpecialAbsorb(charX, charY, charZ, heading, aimTarget, envFireSys, otherFireSys) {
    const maxDist = 3.85;
    let bestDist = maxDist;
    let foundSource = null;
    const scanSys = (sys) => {
      for (let i = 0; i < sys.fireSticks.length; i++) {
        const st = sys.fireSticks[i];
        if (st.dousedTimer > 0) continue;
        const d = Math.hypot(st.pos.x - charX, st.pos.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = { kind: "stick", sys, idx: i, x: st.pos.x, y: 1.5, z: st.pos.z };
        }
      }
      for (let i = 0; i < sys.groundFires.length; i++) {
        const gf = sys.groundFires[i];
        if (!gf.active) continue;
        const d = Math.hypot(gf.pos.x - charX, gf.pos.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = { kind: "patch", sys, idx: i, x: gf.pos.x, y: 0.35, z: gf.pos.z };
        }
      }
      for (let i = 0; i < sys.items.length; i++) {
        const it = sys.items[i];
        if (!it.active || it.kind !== "shield" || it.wallHp <= 0) continue;
        const d = Math.hypot(it.group.position.x - charX, it.group.position.z - charZ);
        if (d < bestDist) {
          bestDist = d;
          foundSource = {
            kind: "shield",
            sys,
            idx: i,
            x: it.group.position.x,
            y: 1,
            z: it.group.position.z
          };
        }
      }
    };
    scanSys(this);
    if (envFireSys && envFireSys !== this) scanSys(envFireSys);
    if (otherFireSys && otherFireSys !== this && otherFireSys !== envFireSys) scanSys(otherFireSys);
    if (!foundSource) {
      return { triggered: false, reason: "Move near a Fire Stick or Flame!" };
    }
    const src = foundSource;
    if (src.kind === "patch") {
      const gf = src.sys.groundFires[src.idx];
      gf.active = false;
      gf.group.visible = false;
    } else if (src.kind === "stick") {
      src.sys.fireSticks[src.idx].dimTimer = 2.6;
    }
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const gatherX = charX + fwdX * 0.55;
    const gatherY = charY + 1.18;
    const gatherZ = charZ + fwdZ * 0.55;
    this.absorbSourceTarget.set(gatherX, gatherY, gatherZ);
    for (let i = 0; i < 6; i++) {
      const w = this.absorbWisps[i];
      if (!w) break;
      w.active = true;
      w.age = 0;
      w.duration = 0.34 + i * 0.025;
      w.startPos.set(
        src.x + (Math.random() - 0.5) * 0.35,
        src.y + (Math.random() - 0.5) * 0.2,
        src.z + (Math.random() - 0.5) * 0.35
      );
      w.endPos.copy(this.absorbSourceTarget);
      w.arcOffset.set((Math.random() - 0.5) * 0.9, 0.35 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9);
      w.group.position.copy(w.startPos);
      w.group.scale.setScalar(0.85);
      w.group.visible = true;
    }
    this.spawnRing(src.x, src.z, 0, 2.2, 0.42);
    this.spawnEmbers(src.x, src.y, src.z, 0, 8, 2.6);
    const fb = this.acquire("absorbed");
    if (fb) {
      fb.active = true;
      fb.combatId = _nextFireCombatId++;
      fb.charge = 1;
      fb.attackType = "hand2";
      fb.age = 0;
      fb.delay = 0.05;
      fb.duration = 3;
      fb.origin.set(gatherX, gatherY, gatherZ);
      fb.hoverPos.set(gatherX, gatherY, gatherZ);
      fb.launchTime = 0.38;
      fb.launched = false;
      fb.spawnFromRig = void 0;
      fb.heading = heading;
      const spd = 18.8;
      if (aimTarget) {
        const dx = aimTarget.x - gatherX;
        const dy = aimTarget.y - gatherY;
        const dz = aimTarget.z - gatherZ;
        const dist = Math.max(0.1, Math.hypot(dx, dy, dz));
        fb.vel.set(dx / dist * spd, dy / dist * spd, dz / dist * spd);
      } else {
        fb.vel.set(fwdX * spd, 0.2, fwdZ * spd);
      }
      fb.baseScale = 2.05;
      fb.spinPhase = 0;
      fb.group.position.copy(fb.hoverPos);
      fb.group.scale.setScalar(0.25);
      fb.group.visible = true;
      if (fb.tailGroup) fb.tailGroup.visible = false;
    }
    return { triggered: true };
  }
  spawnStreamPuff(x, y, z, heading, spread = 0.055, charge = 0, combatId = 0, aimSlopeY = 0) {
    const p = this.acquire("stream");
    if (!p) return;
    const yaw = heading + (Math.random() - 0.5) * spread;
    const pitch = aimSlopeY + (Math.random() - 0.44) * 0.07;
    const speed = (11.4 + Math.random() * 2) * (1 + charge * 0.22);
    p.active = true;
    p.combatId = combatId;
    p.charge = charge;
    p.attackType = "hand1";
    p.age = 0;
    p.delay = 0;
    p.duration = 0.62 + charge * 0.16;
    p.origin.set(x, y, z);
    p.heading = yaw;
    p.vel.set(Math.sin(yaw) * speed, pitch * speed + 0.55, Math.cos(yaw) * speed);
    p.baseScale = (0.88 + Math.random() * 0.42) * (1 + charge * 0.72);
    p.spinPhase = (Math.random() - 0.5) * 0.55;
    p.group.position.copy(p.origin);
    p.group.scale.setScalar(p.baseScale);
    p.group.visible = true;
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    const c = Math.max(0, Math.min(1, charge));
    const sizeScale = 1 + c * 0.85;
    const speedScale = 1 + c * 0.24;
    if (type === "hand1") {
      this.streamActive = true;
      this.streamElapsed = 0;
      this.streamEmitAccum = 0;
      this.streamHeading = heading;
      this.streamCharge = c;
      this.streamVolleyId = _nextFireCombatId++;
      this.spawnRing(charX + fwdX * 0.45, charZ + fwdZ * 0.45, 0.31, 1.8 * sizeScale, 0.56, charY + 0.02);
    } else if (type === "hand2") {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const fb = this.acquire("fireball");
        if (!fb) break;
        const sideSign = i % 2 === 0 ? 1 : -1;
        const slotIndex = Math.floor(i / 2);
        const sideDist = sideSign * (0.2 + slotIndex * 0.08);
        const fwdOffset = 0.5 - slotIndex * 0.07;
        const hoverY = charY + 1.24 + slotIndex * 0.11;
        const fx = charX + rightX * sideDist + fwdX * fwdOffset;
        const fz = charZ + rightZ * sideDist + fwdZ * fwdOffset;
        const delay = 0.21 + i * 0.048;
        const worldLaunch = 1.02 + i * 0.25;
        fb.active = true;
        fb.combatId = _nextFireCombatId++;
        fb.charge = c;
        fb.attackType = "hand2";
        fb.age = 0;
        fb.delay = delay;
        fb.duration = 2.65;
        fb.origin.set(fx, hoverY, fz);
        fb.hoverPos.set(fx, hoverY, fz);
        fb.launchTime = worldLaunch - delay;
        fb.launched = false;
        fb.spawnFromRig = void 0;
        fb.heading = heading;
        fb.vel.set(fwdX * 15.2 * speedScale, 0.1, fwdZ * 15.2 * speedScale);
        fb.baseScale = (0.92 + i % 2 * 0.12) * (1 + c * 0.65);
        fb.spinPhase = i * 1.1;
        fb.group.position.copy(fb.hoverPos);
        fb.group.scale.setScalar(0.1);
        fb.group.visible = false;
        if (fb.tailGroup) fb.tailGroup.visible = false;
      }
      this.spawnRing(charX, charZ, 0.21, 2.2 * (1 + c * 0.35), 0.6, charY + 0.02);
    } else if (type === "leg1") {
      const wallDist = 1.78;
      const count = 11;
      const castTime = 0.5;
      this.spawnRing(
        charX + fwdX * wallDist,
        charZ + fwdZ * wallDist,
        castTime,
        3.6 * (1 + c * 0.3),
        0.72,
        charY + 0.02
      );
      if (charY < 1.8) {
        this.igniteGroundAt(charX + fwdX * wallDist, charZ + fwdZ * wallDist, 1.05);
      }
      for (let i = 0; i < count; i++) {
        const col = this.acquire("shield");
        if (!col) break;
        const norm = (i - (count - 1) / 2) / ((count - 1) / 2);
        const lateral = norm * (1.6 + c * 0.45);
        const curveFwd = wallDist - Math.abs(norm) * 0.45;
        const px = charX + fwdX * curveFwd + rightX * lateral;
        const pz = charZ + fwdZ * curveFwd + rightZ * lateral;
        const centerBias = 1 - Math.abs(norm) * 0.22;
        col.active = true;
        col.combatId = _nextFireCombatId++;
        col.charge = c;
        col.wallHp = 24 + c * 34;
        col.attackType = "leg1";
        col.age = 0;
        col.delay = castTime + Math.abs(norm) * 0.06;
        col.duration = 3.4 + c * 1.2;
        col.origin.set(px, charY, pz);
        col.heading = heading;
        col.targetHeight = (2.25 + c * 0.85) * centerBias;
        col.baseScale = 1.15 * (1 + c * 0.28);
        col.spinPhase = i * 0.7;
        col.group.position.set(px, charY, pz);
        col.group.scale.set(1, 0.05, 1);
        col.group.visible = false;
        this.spawnEmbers(px, charY + 0.35, pz, castTime + 0.04, 2, 1.8);
      }
    } else if (type === "leg2") {
      const timings = [
        { t: 0.36, rigBone: "leftBoot" },
        { t: 0.98, rigBone: "rightBoot" }
      ];
      for (let i = 0; i < timings.length; i++) {
        const fb = this.acquire("fireball");
        if (!fb) break;
        const cfg = timings[i];
        fb.active = true;
        fb.combatId = _nextFireCombatId++;
        fb.charge = c;
        fb.attackType = "leg2";
        fb.age = 0;
        fb.delay = cfg.t;
        fb.duration = 2.05;
        fb.origin.set(charX + fwdX * 0.7, charY + 1.05, charZ + fwdZ * 0.7);
        fb.hoverPos.copy(fb.origin);
        fb.launchTime = 0;
        fb.launched = false;
        fb.spawnFromRig = cfg.rigBone;
        fb.heading = heading;
        fb.vel.set(fwdX * 15.6 * speedScale, 0.25, fwdZ * 15.6 * speedScale);
        fb.baseScale = 1.32 * sizeScale;
        fb.spinPhase = i * 2.1;
        fb.group.position.copy(fb.origin);
        fb.group.scale.setScalar(fb.baseScale);
        fb.group.visible = false;
        if (fb.tailGroup) fb.tailGroup.visible = false;
        this.spawnRing(charX + fwdX * 0.45, charZ + fwdZ * 0.45, cfg.t, 1.9 * sizeScale, 0.48, charY + 0.02);
      }
    }
  }
  updateRocketHover(active, isFlight, rig, charX, charZ, heading, speedMs, dt) {
    if (active && !this.wasHovering) {
      this.spawnRing(charX, charZ, 0, isFlight ? 3 : 2.4, 0.48);
      this.spawnEmbers(charX, 0.15, charZ, 0, isFlight ? 16 : 12, 2.8);
    }
    this.wasHovering = active;
    const target = active ? 1 : 0;
    this.hoverBlend = THREE.MathUtils.damp(this.hoverBlend, target, active ? 9 : 11, dt);
    this.flightJetBlend = THREE.MathUtils.damp(this.flightJetBlend, active && isFlight ? 1 : 0, 9, dt);
    if (this.hoverBlend < 0.02) {
      this.leftJetGroup.visible = false;
      this.rightJetGroup.visible = false;
      this.leftHandJetGroup.visible = false;
      this.rightHandJetGroup.visible = false;
      return 0;
    }
    this.hoverPhase += dt * (4 + speedMs * 0.6);
    const bob = Math.sin(this.hoverPhase * 0.75) * 0.038 * this.hoverBlend;
    const hoverLift = active && !isFlight ? this.hoverBlend * 0.66 + bob : 0;
    rig.leftBootAnchor.getWorldPosition(_tmpVec);
    rig.rightBootAnchor.getWorldPosition(_tmpVec2);
    const speedRatio = Math.min(1, speedMs / 8);
    const flickerL = 0.88 + Math.sin(this.hoverPhase * 8.1) * 0.16;
    const flickerR = 0.88 + Math.cos(this.hoverPhase * 7.6) * 0.16;
    const jetLen = (0.85 + speedRatio * 0.55 + this.flightJetBlend * 0.35) * this.hoverBlend;
    const pitchTilt = -(speedRatio * (isFlight ? 0.78 : 0.45));
    this.leftJetUniforms.uTime.value = this.globalTime;
    this.rightJetUniforms.uTime.value = this.globalTime + 0.45;
    this.leftJetUniforms.uOpacity.value = 0.92 * this.hoverBlend;
    this.rightJetUniforms.uOpacity.value = 0.92 * this.hoverBlend;
    this.leftNozzleMat.opacity = 0.85 * this.hoverBlend;
    this.rightNozzleMat.opacity = 0.85 * this.hoverBlend;
    this.leftJetGroup.visible = true;
    this.leftJetGroup.position.copy(_tmpVec);
    this.leftJetGroup.rotation.set(pitchTilt, heading, 0, "YXZ");
    this.leftJetGroup.scale.set(this.hoverBlend, jetLen * flickerL, this.hoverBlend);
    this.rightJetGroup.visible = true;
    this.rightJetGroup.position.copy(_tmpVec2);
    this.rightJetGroup.rotation.set(pitchTilt, heading, 0, "YXZ");
    this.rightJetGroup.scale.set(this.hoverBlend, jetLen * flickerR, this.hoverBlend);
    if (this.flightJetBlend > 0.03) {
      rig.leftHandAnchor.getWorldPosition(_tmpVec);
      rig.rightHandAnchor.getWorldPosition(_tmpVec2);
      const handJetLen = (0.62 + speedRatio * 0.48) * this.flightJetBlend;
      const handScale = 0.68 * this.flightJetBlend;
      this.leftHandJetUniforms.uTime.value = this.globalTime + 0.25;
      this.rightHandJetUniforms.uTime.value = this.globalTime + 0.7;
      this.leftHandJetUniforms.uOpacity.value = 0.88 * this.flightJetBlend;
      this.rightHandJetUniforms.uOpacity.value = 0.88 * this.flightJetBlend;
      this.leftHandJetGroup.visible = true;
      this.leftHandJetGroup.position.copy(_tmpVec);
      this.leftHandJetGroup.rotation.set(pitchTilt - 0.15, heading, 0, "YXZ");
      this.leftHandJetGroup.scale.set(handScale, handJetLen * flickerL, handScale);
      this.rightHandJetGroup.visible = true;
      this.rightHandJetGroup.position.copy(_tmpVec2);
      this.rightHandJetGroup.rotation.set(pitchTilt - 0.15, heading, 0, "YXZ");
      this.rightHandJetGroup.scale.set(handScale, handJetLen * flickerR, handScale);
    } else {
      this.leftHandJetGroup.visible = false;
      this.rightHandJetGroup.visible = false;
    }
    if (active) {
      this.hoverEmberTimer += dt * (1 + speedRatio * 1.6);
      if (this.hoverEmberTimer >= 0.075) {
        this.hoverEmberTimer = 0;
        const side = Math.random() > 0.5 ? _tmpVec : _tmpVec2;
        this.spawnEmbers(side.x, Math.max(0.08, side.y - 0.12), side.z, 0, 2, 1.5);
      }
      if (!isFlight) {
        this.hoverRingTimer += dt;
        if (this.hoverRingTimer >= 0.28) {
          this.hoverRingTimer = 0;
          this.spawnRing(charX, charZ, 0, 1.45 + speedRatio * 0.5, 0.42);
        }
      }
    }
    return hoverLift;
  }
  update(dt, rig, heading, cameraQuat, cameraPos, aimTarget) {
    this.globalTime += dt;
    if (this.hasArenaProps) {
      for (let i = 0; i < this.fireSticks.length; i++) {
        const st = this.fireSticks[i];
        if (st.dousedTimer > 0) st.dousedTimer = Math.max(0, st.dousedTimer - dt);
        if (st.dimTimer > 0) st.dimTimer = Math.max(0, st.dimTimer - dt);
        if (st.dousedTimer > 0) {
          st.flameGroup.visible = false;
          st.coalMat.emissiveIntensity = 0.2;
        } else {
          st.flameGroup.visible = true;
          const dimScale = st.dimTimer > 0 ? 0.35 + 0.65 * (1 - st.dimTimer / 2.6) : 1;
          const flick = (0.95 + Math.sin(this.globalTime * 7.2 + i) * 0.08) * dimScale;
          st.flameGroup.scale.set(0.62 * flick, 0.85 * flick, 0.62 * flick);
          st.flameUniforms.uTime.value = this.globalTime;
          st.flameUniforms.uOpacity.value = 0.88 * dimScale;
          st.coalMat.emissiveIntensity = 1.35 * dimScale;
        }
      }
    }
    for (let i = 0; i < this.groundFires.length; i++) {
      const gf = this.groundFires[i];
      if (!gf.active) continue;
      gf.age += dt;
      const fadeIn = Math.min(1, gf.age / 0.25);
      const fadeOut = gf.age > gf.duration - 2.5 ? Math.max(0, (gf.duration - gf.age) / 2.5) : 1;
      const s = gf.radius * (0.4 + 0.6 * fadeIn) * fadeOut;
      gf.group.scale.set(s, s * (0.72 + Math.sin(this.globalTime * 8 + i) * 0.08), s);
      gf.flameUniforms.uTime.value = this.globalTime;
      gf.flameUniforms.uOpacity.value = 0.82 * fadeIn * fadeOut;
      gf.charMat.opacity = 0.72 * fadeIn * fadeOut;
      if (Math.random() < dt * 2.2) {
        this.spawnEmbers(
          gf.pos.x + (Math.random() - 0.5) * 0.6,
          0.16,
          gf.pos.z + (Math.random() - 0.5) * 0.6,
          0,
          1,
          1.2
        );
      }
      if (gf.age >= gf.duration) {
        gf.active = false;
        gf.group.visible = false;
      }
    }
    for (let i = 0; i < this.absorbWisps.length; i++) {
      const w = this.absorbWisps[i];
      if (!w.active) continue;
      w.age += dt;
      const p = Math.min(1, w.age / w.duration);
      const ease = p * p * (3 - 2 * p);
      w.group.position.lerpVectors(w.startPos, w.endPos, ease);
      w.group.position.addScaledVector(w.arcOffset, Math.sin(ease * Math.PI));
      w.group.quaternion.copy(cameraQuat);
      w.group.scale.setScalar(1.05 * (1 - p * 0.45));
      w.uniforms.uTime.value = this.globalTime;
      w.uniforms.uOpacity.value = 0.92 * Math.sin(p * Math.PI);
      if (p >= 1) {
        w.active = false;
        w.group.visible = false;
      }
    }
    if (this.hoverBlend >= 0.02) {
      rig.leftBootAnchor.getWorldPosition(_tmpVec);
      rig.rightBootAnchor.getWorldPosition(_tmpVec2);
      this.leftJetGroup.position.copy(_tmpVec);
      this.rightJetGroup.position.copy(_tmpVec2);
    }
    if (this.flightJetBlend >= 0.03) {
      rig.leftHandAnchor.getWorldPosition(_tmpVec);
      rig.rightHandAnchor.getWorldPosition(_tmpVec2);
      this.leftHandJetGroup.position.copy(_tmpVec);
      this.rightHandJetGroup.position.copy(_tmpVec2);
    }
    if (this.streamActive) {
      this.streamElapsed += dt;
      this.streamHeading = heading;
      if (this.streamElapsed >= 0.31 && this.streamElapsed <= 1.36) {
        this.streamEmitAccum += dt;
        while (this.streamEmitAccum >= 0.03) {
          this.streamEmitAccum -= 0.03;
          this.streamHandToggle = !this.streamHandToggle;
          if (this.streamHandToggle) {
            rig.rightHandAnchor.getWorldPosition(_tmpVec);
          } else {
            rig.leftHandAnchor.getWorldPosition(_tmpVec);
          }
          let puffHeading = this.streamHeading;
          let slopeY = 0;
          if (aimTarget) {
            const adx = aimTarget.x - _tmpVec.x;
            const adz = aimTarget.z - _tmpVec.z;
            const aDist = Math.hypot(adx, adz);
            if (aDist > 0.25) {
              puffHeading = Math.atan2(adx, adz);
              slopeY = THREE.MathUtils.clamp((aimTarget.y - _tmpVec.y) / aDist, -0.85, 0.85);
            }
          }
          this.spawnStreamPuff(
            _tmpVec.x,
            _tmpVec.y,
            _tmpVec.z,
            puffHeading,
            0.055,
            this.streamCharge,
            this.streamVolleyId,
            slopeY
          );
          if (Math.random() > 0.45) {
            this.spawnEmbers(_tmpVec.x, _tmpVec.y, _tmpVec.z, 0, 1, 2);
          }
        }
      }
      if (this.streamElapsed > 1.48) {
        this.streamActive = false;
      }
    }
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active) continue;
      it.age += dt;
      if (it.age < it.delay) {
        it.group.visible = false;
        continue;
      }
      it.group.visible = true;
      const t = it.age - it.delay;
      if (it.kind === "stream") {
        const p = Math.min(1, t / it.duration);
        it.group.position.addScaledVector(it.vel, dt);
        it.vel.multiplyScalar(Math.max(0.25, 1 - 1.25 * dt));
        it.vel.y += 2.6 * dt;
        if (p > 0.65 && it.group.position.y < 1 && Math.random() < 0.08) {
          this.igniteGroundAt(it.group.position.x, it.group.position.z, 0.78);
        }
        it.billboardMesh.quaternion.copy(cameraQuat);
        it.billboardMesh.rotateZ(it.spinPhase * (0.4 + p * 0.9));
        const grow = it.baseScale * (0.7 + p * 1.95);
        it.group.scale.set(grow, grow * (1.05 + p * 0.4), grow);
        if (it.flameUniforms) {
          it.flameUniforms.uTime.value = this.globalTime;
          it.flameUniforms.uOpacity.value = Math.max(
            0,
            0.78 * Math.min(1, p * 6) * Math.pow(1 - p, 1.35)
          );
          it.flameUniforms.uCoreHeat.value = Math.max(0.15, 1.25 * (1 - p * 0.85));
        }
        if (p >= 1) {
          it.active = false;
          it.group.visible = false;
        }
      } else if (it.kind === "fireball" || it.kind === "absorbed") {
        if (t < it.launchTime) {
          const riseP = Math.min(1, t / Math.max(0.14, it.launchTime * 0.85));
          const pulse = 1 + Math.sin((t + it.spinPhase) * 14) * 0.08;
          it.group.position.set(
            it.hoverPos.x,
            it.hoverPos.y + Math.sin(t * 7 + it.spinPhase) * 0.03,
            it.hoverPos.z
          );
          it.group.scale.setScalar(it.baseScale * riseP * pulse);
          it.billboardMesh.quaternion.copy(cameraQuat);
          if (it.tailGroup) it.tailGroup.visible = false;
          if (it.coreUniforms) {
            it.coreUniforms.uTime.value = this.globalTime;
            it.coreUniforms.uOpacity.value = 0.92;
          }
          if (it.flameUniforms) {
            it.flameUniforms.uTime.value = this.globalTime;
            it.flameUniforms.uOpacity.value = 0.88;
          }
        } else {
          if (!it.launched) {
            it.launched = true;
            if (it.spawnFromRig === "rightBoot") {
              rig.rightBootAnchor.getWorldPosition(_tmpVec);
              it.group.position.copy(_tmpVec);
            } else if (it.spawnFromRig === "leftBoot") {
              rig.leftBootAnchor.getWorldPosition(_tmpVec);
              it.group.position.copy(_tmpVec);
            }
            if (aimTarget) {
              const spd = it.vel.length();
              _dirVec.subVectors(aimTarget, it.group.position);
              if (_dirVec.lengthSq() > 0.09 && spd > 0.5) {
                _dirVec.normalize().multiplyScalar(spd);
                it.vel.copy(_dirVec);
              }
            }
            this.spawnEmbers(it.group.position.x, it.group.position.y, it.group.position.z, 0, 8, 2.8);
          }
          it.group.position.addScaledVector(it.vel, dt);
          it.billboardMesh.quaternion.copy(cameraQuat);
          if (it.tailGroup) {
            it.tailGroup.visible = true;
            _dirVec.copy(it.vel).normalize();
            _quat.setFromUnitVectors(_upAxis, _dirVec);
            it.tailGroup.quaternion.copy(_quat);
          }
          if (it.group.position.y <= 0.28) {
            this.igniteGroundAt(
              it.group.position.x,
              it.group.position.z,
              it.kind === "absorbed" ? 1.25 : 0.85
            );
            it.active = false;
            it.group.visible = false;
            this.spawnRing(it.group.position.x, it.group.position.z, 0, it.kind === "absorbed" ? 3.2 : 1.9, 0.46);
            this.spawnEmbers(it.group.position.x, 0.2, it.group.position.z, 0, 10, 3);
            continue;
          }
          const fade = t > it.duration - 0.35 ? Math.max(0.05, (it.duration - t) / 0.35) : 1;
          it.group.scale.setScalar(it.baseScale * fade);
          if (it.coreUniforms) {
            it.coreUniforms.uTime.value = this.globalTime;
            it.coreUniforms.uOpacity.value = 0.92 * fade;
          }
          if (it.flameUniforms) {
            it.flameUniforms.uTime.value = this.globalTime;
            it.flameUniforms.uOpacity.value = 0.88 * fade;
          }
          if (it.tailUniforms) {
            it.tailUniforms.uTime.value = this.globalTime;
            it.tailUniforms.uOpacity.value = 0.9 * fade;
          }
          if (t >= it.duration) {
            if (it.group.position.y < 1.8) {
              this.igniteGroundAt(it.group.position.x, it.group.position.z, 0.82);
            }
            it.active = false;
            it.group.visible = false;
          }
        }
      } else if (it.kind === "shield") {
        const riseDur = 0.28;
        const fadeDur = 0.45;
        let hRatio = 1;
        if (t < riseDur) {
          const p = t / riseDur;
          hRatio = 1 - Math.pow(1 - p, 3);
        } else if (t > it.duration - fadeDur) {
          hRatio = Math.max(0.02, (it.duration - t) / fadeDur);
        }
        const flicker = 1 + Math.sin(t * 18 + it.spinPhase) * 0.06;
        it.group.scale.set(
          it.baseScale,
          Math.max(0.04, it.targetHeight * hRatio * flicker),
          it.baseScale
        );
        const dx = cameraPos.x - it.group.position.x;
        const dz = cameraPos.z - it.group.position.z;
        it.group.rotation.set(0, Math.atan2(dx, dz), 0);
        const alphaScale = t > it.duration - fadeDur ? Math.max(0, (it.duration - t) / fadeDur) : 1;
        if (it.flameUniforms) {
          it.flameUniforms.uTime.value = this.globalTime;
          it.flameUniforms.uOpacity.value = 0.82 * alphaScale;
        }
        if (t >= it.duration) {
          it.active = false;
          it.group.visible = false;
        }
      } else if (it.kind === "ember") {
        const p = Math.min(1, t / it.duration);
        it.vel.y += 2.1 * dt;
        it.group.position.addScaledVector(it.vel, dt);
        _dirVec.copy(it.vel);
        if (_dirVec.lengthSq() > 1e-4) {
          _dirVec.normalize();
          it.group.quaternion.setFromUnitVectors(_upAxis, _dirVec);
        }
        it.group.scale.set(
          it.baseScale * (1 - p * 0.6),
          it.baseScale * (1.2 - p),
          it.baseScale * (1 - p * 0.6)
        );
        if (it.emberMat) {
          it.emberMat.opacity = Math.max(0, 0.92 * (1 - p));
        }
        if (p >= 1) {
          it.active = false;
          it.group.visible = false;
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
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.age < it.delay) continue;
      if (it.kind === "absorbed") {
        if (!it.launched) continue;
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: "hand2",
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: 0.72,
          damage: 28,
          knockback: 13,
          launchVy: 5,
          strength: 36,
          causesKnockdown: true
        });
      } else if (it.kind === "fireball") {
        if (!it.launched) continue;
        const isBig = it.attackType === "leg2";
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: it.attackType,
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: (isBig ? 0.46 : 0.34) * (1 + it.charge * 0.55),
          damage: (isBig ? 14 : 6.2) * (1 + it.charge * 1.1),
          knockback: (isBig ? 9.2 : 4.2) * (1 + it.charge * 0.85),
          launchVy: isBig ? 3.5 + it.charge * 3.4 : it.charge > 0.6 ? 2.2 : 0.5,
          strength: (isBig ? 22 : 11) * (1 + it.charge * 1.15),
          causesKnockdown: isBig ? it.charge > 0.35 : it.charge > 0.72
        });
      } else if (it.kind === "stream") {
        out.push({
          id: it.combatId,
          element: "fire",
          attackType: "hand1",
          pos: it.group.position.clone(),
          vel: it.vel.clone(),
          radius: 0.42 * (1 + it.charge * 0.6),
          damage: 14 * (1 + it.charge * 1.05),
          knockback: 6.4 * (1 + it.charge * 0.75),
          launchVy: 1.6 + it.charge * 2.4,
          strength: 18 * (1 + it.charge * 1.1),
          causesKnockdown: it.charge > 0.58
        });
      }
    }
  }
  collectWalls(out) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.kind !== "shield" || it.age < it.delay || it.wallHp <= 0) continue;
      out.push({
        id: it.combatId,
        element: "fire",
        kind: "fire_wall",
        pos: it.group.position.clone(),
        heading: it.heading,
        radius: 0.44 * (1 + it.charge * 0.28),
        height: it.targetHeight,
        hp: it.wallHp
      });
    }
  }
  consumeOffense(id) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.combatId !== id) continue;
      if (it.group.position.y < 2.2) {
        this.igniteGroundAt(
          it.group.position.x,
          it.group.position.z,
          it.kind === "absorbed" ? 1.25 : 0.84
        );
      }
      this.spawnEmbers(
        it.group.position.x,
        Math.max(0.2, it.group.position.y),
        it.group.position.z,
        0,
        it.kind === "absorbed" ? 12 : 5,
        2.6
      );
      it.active = false;
      it.group.visible = false;
    }
  }
  redirectOffense(id, newVel) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.combatId !== id) continue;
      if (it.kind === "fireball" || it.kind === "stream" || it.kind === "absorbed") {
        it.vel.copy(newVel);
      }
    }
  }
  damageWall(id, dmg) {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (!it.active || it.kind !== "shield" || it.combatId !== id) continue;
      it.wallHp -= dmg;
      this.spawnEmbers(it.group.position.x, 0.8, it.group.position.z, 0, 3, 2);
      if (it.wallHp <= 0) {
        it.active = false;
        it.group.visible = false;
      }
    }
  }
  clearAll() {
    this.streamActive = false;
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false;
      this.items[i].group.visible = false;
    }
    for (let i = 0; i < this.groundFires.length; i++) {
      this.groundFires[i].active = false;
      this.groundFires[i].group.visible = false;
    }
    for (let i = 0; i < this.absorbWisps.length; i++) {
      this.absorbWisps[i].active = false;
      this.absorbWisps[i].group.visible = false;
    }
    for (let i = 0; i < this.fireSticks.length; i++) {
      this.fireSticks[i].dousedTimer = 0;
      this.fireSticks[i].dimTimer = 0;
    }
    this.leftJetGroup.visible = false;
    this.rightJetGroup.visible = false;
    this.leftHandJetGroup.visible = false;
    this.rightHandJetGroup.visible = false;
    this.hoverBlend = 0;
    this.flightJetBlend = 0;
    this.wasHovering = false;
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
export {
  FirebendingSystem
};

================================================================================
