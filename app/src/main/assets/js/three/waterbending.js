var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
let _nextWaterCombatId = 3e5;
const WATER_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vec4 mvPos = viewMatrix * worldPos;
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`
);
const WATER_STREAM_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uFlowSpeed;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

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
    float fresnel = pow(1.0 - ndotv, 2.1);

    float t = uTime * uFlowSpeed + uSeed * 3.7;
    float streakA = noise(vec2(vUv.x * 7.0 - t, vUv.y * 5.0 + sin(vUv.x * 6.0 - t * 0.6)));
    float streakB = noise(vec2(vUv.x * 13.0 - t * 1.45, vUv.y * 9.0 - uSeed));
    float foam = smoothstep(0.54, 0.92, streakA * 0.6 + streakB * 0.45);

    // Specular wet sheen from overhead directional light
    vec3 L = normalize(vec3(0.45, 0.78, 0.42));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0);

    vec3 colDeep = vec3(0.05, 0.36, 0.68);
    vec3 colAqua = vec3(0.22, 0.72, 0.96);
    vec3 colFoam = vec3(0.86, 0.97, 1.0);

    vec3 color = mix(colDeep, colAqua, clamp(ndotv * 0.45 + streakA * 0.55, 0.0, 1.0));
    color = mix(color, colFoam, clamp(foam * 0.68 + fresnel * 0.55, 0.0, 1.0));
    color += vec3(0.95, 0.99, 1.0) * spec * 0.85;

    float endFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
    float alpha = clamp((0.68 + fresnel * 0.25 + foam * 0.12) * endFade * uOpacity, 0.0, 0.95);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(color, alpha);
  }
`
);
const WATER_POOL_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uRippleTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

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
    vec2 c = vUv - vec2(0.5);
    float r = length(c) * 2.0;
    if (r > 1.0) discard;

    float t = uTime * 1.6 + uSeed * 5.1;
    float causticA = noise(vUv * 8.0 + vec2(t * 0.35, -t * 0.25));
    float causticB = noise(vUv * 12.0 + vec2(-t * 0.4, t * 0.3));
    float caustic = smoothstep(0.45, 0.88, mix(causticA, causticB, 0.5));

    // Extraction ripple ring when waterbender draws from this pool/lake/bucket
    float ripWave = 0.0;
    if (uRippleTime > 0.0 && uRippleTime < 1.2) {
      float targetR = uRippleTime * 0.95;
      float band = exp(-pow((r - targetR) * 10.0, 2.0));
      ripWave = band * (1.0 - uRippleTime / 1.2);
    }

    float edgeFeather = smoothstep(1.0, 0.72, r);
    vec3 colDeep = vec3(0.06, 0.32, 0.62);
    vec3 colSurface = vec3(0.24, 0.72, 0.95);
    vec3 colGlint = vec3(0.84, 0.96, 1.0);

    vec3 color = mix(colDeep, colSurface, 0.35 + caustic * 0.45);
    color = mix(color, colGlint, clamp(caustic * 0.32 + ripWave * 0.85, 0.0, 1.0));

    float alpha = (0.76 + ripWave * 0.2) * edgeFeather * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`
);
function createWaterStreamMaterial(seed, flowSpeed = 3.6) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.92 },
    uFlowSpeed: { value: flowSpeed }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_STREAM_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  return { mat, uniforms };
}
function createWaterPoolMaterial(seed) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: 0.88 },
    uRippleTime: { value: 99 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_POOL_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  return { mat, uniforms };
}
const _tangent = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _upRef = new THREE.Vector3(0, 1, 0);
const _altRef = new THREE.Vector3(1, 0, 0);
const _ptA = new THREE.Vector3();
const _ptB = new THREE.Vector3();
const _sourcePos = new THREE.Vector3();
const _ringTarget = new THREE.Vector3();
const _handPos = new THREE.Vector3();
const _dirVec = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const TUBE_RADIAL = 8;
class DynamicWaterTube {
  constructor(segs, seed, flowSpeed = 4.2) {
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
    const vertsPerRing = TUBE_RADIAL + 1;
    const vertCount = rings * vertsPerRing;
    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      for (let j = 0; j <= TUBE_RADIAL; j++) {
        const v = j / TUBE_RADIAL;
        const idx = i * vertsPerRing + j;
        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;
      }
      this.spinePoints.push(new THREE.Vector3());
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < TUBE_RADIAL; j++) {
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
    const { mat, uniforms } = createWaterStreamMaterial(seed, flowSpeed);
    this.mat = mat;
    this.uniforms = uniforms;
    this.mesh = new THREE.Mesh(this.geometry, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  updateMesh(baseRadius, tipRadius, waveAmp, wavePhase) {
    const vertsPerRing = TUBE_RADIAL + 1;
    for (let i = 0; i <= this.segs; i++) {
      const u = i / this.segs;
      const pCurr = this.spinePoints[i];
      const pPrev = this.spinePoints[Math.max(0, i - 1)];
      const pNext = this.spinePoints[Math.min(this.segs, i + 1)];
      _tangent.subVectors(pNext, pPrev);
      if (_tangent.lengthSq() < 1e-6) _tangent.set(0, 0, 1);
      else _tangent.normalize();
      const ref = Math.abs(_tangent.y) > 0.92 ? _altRef : _upRef;
      _binormal.crossVectors(_tangent, ref).normalize();
      _normal.crossVectors(_binormal, _tangent).normalize();
      const wavePulse = 1 + Math.sin(u * 11 - wavePhase * 8) * waveAmp;
      const endsTaper = Math.sin(u * Math.PI);
      const r = THREE.MathUtils.lerp(baseRadius, tipRadius, u) * (0.38 + 0.62 * endsTaper) * wavePulse;
      for (let j = 0; j <= TUBE_RADIAL; j++) {
        const theta = j / TUBE_RADIAL * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const nx = _normal.x * cos + _binormal.x * sin;
        const ny = _normal.y * cos + _binormal.y * sin;
        const nz = _normal.z * cos + _binormal.z * sin;
        const idx = (i * vertsPerRing + j) * 3;
        this.positions[idx] = pCurr.x + nx * r;
        this.positions[idx + 1] = pCurr.y + ny * r;
        this.positions[idx + 2] = pCurr.z + nz * r;
        this.normals[idx] = nx;
        this.normals[idx + 1] = ny;
        this.normals[idx + 2] = nz;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }
}
function createIceSpikeGeometry(seed) {
  const geo = new THREE.ConeGeometry(0.24, 1, 6, 2);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const j = Math.sin(v.x * 13 + seed * 2.1) * Math.cos(v.z * 11 - seed * 1.7);
    v.x *= 0.85 + j * 0.25;
    v.z *= 0.85 + j * 0.25;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
class WaterbendingSystem {
  constructor(isSoftwareGl, includeArenaWater = true) {
    __publicField(this, "group", new THREE.Group());
    __publicField(this, "geometries", []);
    __publicField(this, "materials", []);
    __publicField(this, "globalTime", 0);
    // Environment Water Sources (Lake + 6 Composite Wooden/Iron Buckets + Puddles)
    __publicField(this, "lakeCenter", new THREE.Vector3(-7.5, 0, -6.5));
    __publicField(this, "lakeRadius", 3.2);
    __publicField(this, "lakeUniforms");
    __publicField(this, "lakeRippleAge", 99);
    __publicField(this, "buckets", []);
    __publicField(this, "puddles", []);
    __publicField(this, "droplets", []);
    // Core Flowing Water Ribbon Engine (Source -> Orbital Ring around Character -> Action)
    __publicField(this, "feedTube");
    __publicField(this, "ringTubeA");
    __publicField(this, "ringTubeB");
    __publicField(this, "ringTubeC");
    __publicField(this, "octopusTubes", []);
    __publicField(this, "punchJetTube");
    // Water Special: 4 Heavy Surging Water Source Tentacles erupting from nearest Reservoir toward enemy
    __publicField(this, "specialTubes", []);
    __publicField(this, "specialActive", false);
    __publicField(this, "specialAge", 0);
    __publicField(this, "specialDuration", 1.62);
    __publicField(this, "specialSourcePos", new THREE.Vector3());
    __publicField(this, "specialTargetPos", new THREE.Vector3());
    __publicField(this, "specialHeading", 0);
    __publicField(this, "specialCombatIds", [0, 0, 0, 0]);
    __publicField(this, "specialConsumed", [false, false, false, false]);
    __publicField(this, "specialSplashed", [false, false, false, false]);
    // Active Attack Sequencers
    __publicField(this, "hasArenaProps", true);
    __publicField(this, "activeKind", "none");
    __publicField(this, "attackAge", 0);
    __publicField(this, "attackHeading", 0);
    __publicField(this, "attackCharge", 0);
    __publicField(this, "punchCombatId", 0);
    __publicField(this, "punchActive", false);
    __publicField(this, "whipCombatIds", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipConsumed", [false, false, false, false, false, false]);
    __publicField(this, "whipHeadings", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipPitchSlopes", [0, 0, 0, 0, 0, 0]);
    __publicField(this, "whipHeadingLocked", [false, false, false, false, false, false]);
    __publicField(this, "punchHeading", 0);
    __publicField(this, "punchPitchSlope", 0);
    __publicField(this, "punchHeadingLocked", false);
    __publicField(this, "wallCombatId", 0);
    __publicField(this, "wallHp", 0);
    __publicField(this, "charPos", new THREE.Vector3());
    __publicField(this, "drawSource", new THREE.Vector3());
    __publicField(this, "punchTipPos", new THREE.Vector3());
    __publicField(this, "punchSplashed", false);
    __publicField(this, "whipSplashed", [false, false, false, false, false, false]);
    __publicField(this, "ringDispersionDropped", false);
    // Leg 2: Freeze Blast Ice Spikes + Melting -> Puddles
    __publicField(this, "iceSpikes", []);
    // Ride slot: Sky Ice Ride Ramp + Melting Trailing Ice Bridge
    __publicField(this, "iceSledGroup", new THREE.Group());
    __publicField(this, "iceSledMat");
    __publicField(this, "iceSledMesh");
    __publicField(this, "iceTrailPool", []);
    __publicField(this, "iceRideBlend", 0);
    __publicField(this, "wasIceRiding", false);
    __publicField(this, "iceClimbY", 0);
    __publicField(this, "iceTrailTimer", 0);
    __publicField(this, "icePhase", 0);
    this.hasArenaProps = includeArenaWater;
    if (includeArenaWater) {
      const lakeGroup = new THREE.Group();
      lakeGroup.position.copy(this.lakeCenter);
      const lakeBedGeo = new THREE.CircleGeometry(this.lakeRadius + 0.12, 36);
      lakeBedGeo.rotateX(-Math.PI / 2);
      const lakeBedMat = new THREE.MeshStandardMaterial({
        color: 1450541,
        roughness: 0.94,
        metalness: 0.05
      });
      const lakeBed = new THREE.Mesh(lakeBedGeo, lakeBedMat);
      lakeBed.position.y = 8e-3;
      lakeBed.receiveShadow = true;
      lakeGroup.add(lakeBed);
      const { mat: lakeWaterMat, uniforms: lakeUni } = createWaterPoolMaterial(0.4);
      this.lakeUniforms = lakeUni;
      const lakeWaterGeo = new THREE.CircleGeometry(this.lakeRadius, 40);
      lakeWaterGeo.rotateX(-Math.PI / 2);
      const lakeWater = new THREE.Mesh(lakeWaterGeo, lakeWaterMat);
      lakeWater.position.y = 0.035;
      lakeGroup.add(lakeWater);
      const shoreRockGeo = new THREE.DodecahedronGeometry(0.32, 1);
      const shoreRockMat = new THREE.MeshStandardMaterial({
        color: 4936542,
        roughness: 0.9,
        metalness: 0.04,
        flatShading: true
      });
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const wobble = Math.sin(i * 2.7) * 0.14;
        const dist = this.lakeRadius + 0.12 + wobble;
        const rock = new THREE.Mesh(shoreRockGeo, shoreRockMat);
        rock.position.set(Math.cos(a) * dist, 0.055, Math.sin(a) * dist);
        rock.scale.set(1.2 + i % 3 * 0.35, 0.36 + i % 2 * 0.18, 0.95 + i % 4 * 0.2);
        rock.rotation.set(i * 0.4, -a, i * 0.25);
        rock.castShadow = !isSoftwareGl;
        rock.receiveShadow = true;
        lakeGroup.add(rock);
      }
      this.group.add(lakeGroup);
      this.geometries.push(lakeBedGeo, lakeWaterGeo, shoreRockGeo);
      this.materials.push(lakeBedMat, lakeWaterMat, shoreRockMat);
    }
    const bucketCoords = [
      [4.5, -3.5],
      [-4.2, 4.2],
      [11.5, 6.5],
      [-12.5, 5.5],
      [9.5, -10.5],
      [-2.5, -12]
    ];
    if (includeArenaWater) {
      const barrelOuterGeo = new THREE.CylinderGeometry(0.24, 0.19, 0.46, 16, 1, true);
      barrelOuterGeo.translate(0, 0.23, 0);
      const barrelBottomGeo = new THREE.CircleGeometry(0.19, 16);
      barrelBottomGeo.rotateX(-Math.PI / 2);
      const hoopGeo = new THREE.TorusGeometry(0.228, 0.014, 8, 24);
      hoopGeo.rotateX(Math.PI / 2);
      const handleGeo = new THREE.TorusGeometry(0.235, 0.011, 8, 20, Math.PI);
      const bucketWaterGeo = new THREE.CircleGeometry(0.21, 20);
      bucketWaterGeo.rotateX(-Math.PI / 2);
      const woodMat = new THREE.MeshStandardMaterial({
        color: 7031602,
        roughness: 0.84,
        metalness: 0.04,
        side: THREE.DoubleSide
      });
      const ironHoopMat = new THREE.MeshStandardMaterial({
        color: 3883596,
        roughness: 0.34,
        metalness: 0.72
      });
      this.geometries.push(barrelOuterGeo, barrelBottomGeo, hoopGeo, handleGeo, bucketWaterGeo);
      this.materials.push(woodMat, ironHoopMat);
      for (let i = 0; i < bucketCoords.length; i++) {
        const [bx, bz] = bucketCoords[i];
        const bGroup = new THREE.Group();
        bGroup.position.set(bx, 0, bz);
        const shell = new THREE.Mesh(barrelOuterGeo, woodMat);
        shell.castShadow = !isSoftwareGl;
        shell.receiveShadow = true;
        const bottom = new THREE.Mesh(barrelBottomGeo, woodMat);
        bottom.position.y = 0.02;
        const hoopLow = new THREE.Mesh(hoopGeo, ironHoopMat);
        hoopLow.position.y = 0.11;
        hoopLow.scale.setScalar(0.92);
        const hoopHigh = new THREE.Mesh(hoopGeo, ironHoopMat);
        hoopHigh.position.y = 0.36;
        hoopHigh.scale.setScalar(1.02);
        const handle = new THREE.Mesh(handleGeo, ironHoopMat);
        handle.position.y = 0.44;
        handle.rotation.x = 0.55;
        handle.rotation.y = i * 0.9;
        const { mat: bwMat, uniforms: bwUni } = createWaterPoolMaterial(1.7 + i * 2.1);
        this.materials.push(bwMat);
        const waterMesh = new THREE.Mesh(bucketWaterGeo, bwMat);
        waterMesh.position.y = 0.4;
        bGroup.add(shell, bottom, hoopLow, hoopHigh, handle, waterMesh);
        this.group.add(bGroup);
        this.buckets.push({
          pos: new THREE.Vector3(bx, 0.4, bz),
          waterMesh,
          poolUniforms: bwUni,
          fillLevel: 1,
          rippleAge: 99
        });
      }
    } else {
      for (let i = 0; i < bucketCoords.length; i++) {
        const [bx, bz] = bucketCoords[i];
        this.buckets.push({
          pos: new THREE.Vector3(bx, 0.4, bz),
          fillLevel: 1,
          rippleAge: 99
        });
      }
    }
    const puddleGeo = new THREE.CircleGeometry(0.62, 24);
    puddleGeo.rotateX(-Math.PI / 2);
    this.geometries.push(puddleGeo);
    for (let i = 0; i < 24; i++) {
      const { mat: pMat, uniforms: pUni } = createWaterPoolMaterial(3.3 + i * 0.7);
      this.materials.push(pMat);
      const mesh = new THREE.Mesh(puddleGeo, pMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.puddles.push({
        mesh,
        uniforms: pUni,
        active: false,
        age: 0,
        duration: 16,
        maxScale: 1,
        rippleAge: 99
      });
    }
    this.feedTube = new DynamicWaterTube(24, 1.1, 4.8);
    this.ringTubeA = new DynamicWaterTube(32, 2.2, 4.4);
    this.ringTubeB = new DynamicWaterTube(32, 3.3, 4.9);
    this.ringTubeC = new DynamicWaterTube(32, 4.4, 3.8);
    this.punchJetTube = new DynamicWaterTube(22, 5.5, 6.2);
    this.group.add(
      this.feedTube.mesh,
      this.ringTubeA.mesh,
      this.ringTubeB.mesh,
      this.ringTubeC.mesh,
      this.punchJetTube.mesh
    );
    this.geometries.push(
      this.feedTube.geometry,
      this.ringTubeA.geometry,
      this.ringTubeB.geometry,
      this.ringTubeC.geometry,
      this.punchJetTube.geometry
    );
    this.materials.push(
      this.feedTube.mat,
      this.ringTubeA.mat,
      this.ringTubeB.mat,
      this.ringTubeC.mat,
      this.punchJetTube.mat
    );
    for (let i = 0; i < 6; i++) {
      const whip = new DynamicWaterTube(24, 6.1 + i * 1.3, 5.4);
      this.group.add(whip.mesh);
      this.geometries.push(whip.geometry);
      this.materials.push(whip.mat);
      this.octopusTubes.push(whip);
    }
    for (let i = 0; i < 4; i++) {
      const specTube = new DynamicWaterTube(26, 9.2 + i * 1.7, 6.1);
      this.group.add(specTube.mesh);
      this.geometries.push(specTube.geometry);
      this.materials.push(specTube.mat);
      this.specialTubes.push(specTube);
    }
    const dropGeo = new THREE.DodecahedronGeometry(0.055, 0);
    this.geometries.push(dropGeo);
    for (let i = 0; i < 56; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 10938623,
        transparent: true,
        opacity: 0.82,
        depthWrite: false
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(dropGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.droplets.push({
        mesh,
        mat,
        active: false,
        age: 0,
        delay: 0,
        duration: 0.65,
        vel: new THREE.Vector3(),
        baseScale: 1,
        isIce: false
      });
    }
    const spikeGeoA = createIceSpikeGeometry(1.4);
    const spikeGeoB = createIceSpikeGeometry(4.9);
    this.geometries.push(spikeGeoA, spikeGeoB);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 10281727,
        emissive: 1460856,
        emissiveIntensity: 0.35,
        roughness: 0.14,
        metalness: 0.08,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1,
        flatShading: true
      });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(i % 2 === 0 ? spikeGeoA : spikeGeoB, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.visible = false;
      this.group.add(mesh);
      this.iceSpikes.push({
        mesh,
        mat,
        combatId: 0,
        charge: 0,
        active: false,
        age: 0,
        delay: 0,
        duration: 2.5,
        targetHeight: 1.3,
        meltedSpawned: false
      });
    }
    const sledGeo = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(0, 0.56);
        s.lineTo(0.36, 0.1);
        s.lineTo(0.28, -0.45);
        s.lineTo(-0.28, -0.45);
        s.lineTo(-0.36, 0.1);
        s.closePath();
        return s;
      })(),
      { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }
    );
    sledGeo.rotateX(Math.PI / 2);
    sledGeo.center();
    const trailGeo = new THREE.BoxGeometry(0.68, 0.15, 0.92);
    this.geometries.push(sledGeo, trailGeo);
    this.iceSledMat = new THREE.MeshPhysicalMaterial({
      color: 10938623,
      emissive: 1727114,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1
    });
    this.materials.push(this.iceSledMat);
    this.iceSledMesh = new THREE.Mesh(sledGeo, this.iceSledMat);
    this.iceSledMesh.castShadow = !isSoftwareGl;
    this.iceSledGroup.add(this.iceSledMesh);
    this.iceSledGroup.visible = false;
    this.group.add(this.iceSledGroup);
    for (let i = 0; i < 64; i++) {
      const tMat = new THREE.MeshPhysicalMaterial({
        color: 10084607,
        emissive: 1198197,
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.05,
        transparent: true,
        opacity: 0.82,
        clearcoat: 0.9
      });
      this.materials.push(tMat);
      const mesh = new THREE.Mesh(trailGeo, tMat);
      mesh.castShadow = !isSoftwareGl;
      mesh.visible = false;
      this.group.add(mesh);
      this.iceTrailPool.push({
        mesh,
        mat: tMat,
        active: false,
        age: 0,
        duration: 4.5,
        baseScale: new THREE.Vector3(1, 1, 1),
        melted: false
      });
    }
  }
  spawnPuddle(x, z, delay, maxScale = 1.05) {
    let slot = null;
    let oldest = this.puddles[0];
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active) {
        slot = p;
        break;
      }
      if (p.age > oldest.age) oldest = p;
    }
    const target = slot ?? oldest;
    target.active = true;
    target.age = -delay;
    target.duration = 16;
    target.maxScale = maxScale;
    target.rippleAge = 0;
    target.mesh.position.set(x, 0.014, z);
    target.mesh.scale.setScalar(0.15);
    target.mesh.visible = delay <= 0;
    target.uniforms.uOpacity.value = 0.82;
  }
  spawnSplash(x, y, z, delay, count, isIce = false) {
    for (let i = 0; i < count; i++) {
      let slot = null;
      let oldest = this.droplets[0];
      for (let j = 0; j < this.droplets.length; j++) {
        const d2 = this.droplets[j];
        if (!d2.active) {
          slot = d2;
          break;
        }
        if (d2.age > oldest.age) oldest = d2;
      }
      const d = slot ?? oldest;
      const angle = i / count * Math.PI * 2 + i * 0.85;
      const spd = 1.6 + i * 23 % 10 * 0.25;
      d.active = true;
      d.age = 0;
      d.delay = delay;
      d.duration = isIce ? 0.8 : 0.62;
      d.isIce = isIce;
      d.vel.set(Math.cos(angle) * spd, 2.2 + i * 13 % 10 * 0.22, Math.sin(angle) * spd);
      d.baseScale = isIce ? 1.25 : 0.9;
      d.mat.color.setHex(isIce ? 14677759 : 8116479);
      d.mesh.position.set(x, Math.max(0.08, y), z);
      d.mesh.scale.setScalar(d.baseScale);
      d.mesh.visible = delay <= 0;
    }
  }
  /**
   * Resolves the closest environmental water reservoir:
   * active floor puddle > wooden/iron bucket > nearest edge of the stone-rimmed lake.
   */
  acquireNearestSource(charX, charZ, out) {
    let bestDistSq = Infinity;
    let sourceKind = "lake";
    let bestBucketIdx = -1;
    let bestPuddleIdx = -1;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0.05) continue;
      const dx = p.mesh.position.x - charX;
      const dz = p.mesh.position.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        out.set(p.mesh.position.x, 0.04, p.mesh.position.z);
        sourceKind = "puddle";
        bestPuddleIdx = i;
      }
    }
    for (let i = 0; i < this.buckets.length; i++) {
      const b = this.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        out.set(b.pos.x, 0.42, b.pos.z);
        sourceKind = "bucket";
        bestBucketIdx = i;
      }
    }
    const lx = charX - this.lakeCenter.x;
    const lz = charZ - this.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    const edgeR = Math.min(this.lakeRadius * 0.72, lLen);
    const nx = lLen > 1e-4 ? lx / lLen : 1;
    const nz = lLen > 1e-4 ? lz / lLen : 0;
    const edgeX = this.lakeCenter.x + nx * edgeR;
    const edgeZ = this.lakeCenter.z + nz * edgeR;
    const lakeDistSq = (edgeX - charX) ** 2 + (edgeZ - charZ) ** 2;
    if (lakeDistSq < bestDistSq) {
      out.set(edgeX, 0.05, edgeZ);
      sourceKind = "lake";
    }
    if (sourceKind === "bucket" && bestBucketIdx >= 0) {
      const b = this.buckets[bestBucketIdx];
      b.fillLevel = Math.max(0.42, b.fillLevel - 0.34);
      b.rippleAge = 0;
      this.spawnSplash(b.pos.x, 0.44, b.pos.z, 0.02, 5, false);
    } else if (sourceKind === "puddle" && bestPuddleIdx >= 0) {
      this.puddles[bestPuddleIdx].rippleAge = 0;
      this.spawnSplash(out.x, 0.05, out.z, 0.02, 4, false);
    } else {
      this.lakeRippleAge = 0;
      this.spawnSplash(out.x, 0.06, out.z, 0.02, 6, false);
    }
  }
  pullNearestSource(charX, charZ, out) {
    this.acquireNearestSource(charX, charZ, out);
  }
  hasSpecialSourceNearby(charX, charZ, envWaterSys) {
    const maxPuddleBucketSq = 3.8 * 3.8;
    const srcSys = envWaterSys ?? this;
    const puddleSystems = envWaterSys && envWaterSys !== this ? [this, envWaterSys] : [this];
    for (let s = 0; s < puddleSystems.length; s++) {
      const sys = puddleSystems[s];
      for (let i = 0; i < sys.puddles.length; i++) {
        const p = sys.puddles[i];
        if (!p.active || p.age < 0.05) continue;
        const dx = p.mesh.position.x - charX;
        const dz = p.mesh.position.z - charZ;
        if (dx * dx + dz * dz <= maxPuddleBucketSq) return true;
      }
    }
    for (let i = 0; i < srcSys.buckets.length; i++) {
      const b = srcSys.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      if (dx * dx + dz * dz <= maxPuddleBucketSq) return true;
    }
    const lx = charX - srcSys.lakeCenter.x;
    const lz = charZ - srcSys.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    return lLen <= srcSys.lakeRadius + 3.2;
  }
  /**
   * Water Special: Erupts 4 thick surging water tentacles directly from the close-proximity
   * environmental Water Source (Lake, Bucket, or Puddle) to ambush and slam the enemy!
   */
  triggerSpecialTentacles(charX, charZ, heading, aimTarget, envWaterSys) {
    const maxSourceDist = 3.8;
    let bestDistSq = maxSourceDist * maxSourceDist;
    let found = false;
    let sourceKind = "lake";
    let bestBucketIdx = -1;
    let bestPuddleOwner = null;
    let bestPuddleIdx = -1;
    const srcSys = envWaterSys ?? this;
    const puddleSystems = envWaterSys && envWaterSys !== this ? [this, envWaterSys] : [this];
    for (let s = 0; s < puddleSystems.length; s++) {
      const sys = puddleSystems[s];
      for (let i = 0; i < sys.puddles.length; i++) {
        const p = sys.puddles[i];
        if (!p.active || p.age < 0.05) continue;
        const dx = p.mesh.position.x - charX;
        const dz = p.mesh.position.z - charZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          this.specialSourcePos.set(p.mesh.position.x, 0.06, p.mesh.position.z);
          found = true;
          sourceKind = "puddle";
          bestPuddleOwner = sys;
          bestPuddleIdx = i;
        }
      }
    }
    for (let i = 0; i < srcSys.buckets.length; i++) {
      const b = srcSys.buckets[i];
      const dx = b.pos.x - charX;
      const dz = b.pos.z - charZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        this.specialSourcePos.set(b.pos.x, 0.42, b.pos.z);
        found = true;
        sourceKind = "bucket";
        bestBucketIdx = i;
      }
    }
    const lx = charX - srcSys.lakeCenter.x;
    const lz = charZ - srcSys.lakeCenter.z;
    const lLen = Math.hypot(lx, lz);
    const edgeR = Math.min(srcSys.lakeRadius * 0.82, lLen);
    const nx = lLen > 1e-4 ? lx / lLen : 1;
    const nz = lLen > 1e-4 ? lz / lLen : 0;
    const edgeX = srcSys.lakeCenter.x + nx * edgeR;
    const edgeZ = srcSys.lakeCenter.z + nz * edgeR;
    const lakeDistSq = (edgeX - charX) ** 2 + (edgeZ - charZ) ** 2;
    if (lLen <= srcSys.lakeRadius + 3.2 && lakeDistSq < bestDistSq) {
      this.specialSourcePos.set(edgeX, 0.06, edgeZ);
      found = true;
      sourceKind = "lake";
    }
    if (!found) {
      return { triggered: false, reason: "Stand near a Lake, Bucket, or Puddle!" };
    }
    if (sourceKind === "bucket" && bestBucketIdx >= 0 && srcSys.buckets[bestBucketIdx]) {
      srcSys.buckets[bestBucketIdx].fillLevel = Math.max(0.32, srcSys.buckets[bestBucketIdx].fillLevel - 0.55);
      srcSys.buckets[bestBucketIdx].rippleAge = 0;
    } else if (sourceKind === "puddle" && bestPuddleOwner && bestPuddleIdx >= 0) {
      bestPuddleOwner.puddles[bestPuddleIdx].rippleAge = 0;
    } else {
      srcSys.lakeRippleAge = 0;
    }
    this.spawnSplash(this.specialSourcePos.x, this.specialSourcePos.y + 0.15, this.specialSourcePos.z, 0, 12, false);
    if (aimTarget) {
      this.specialTargetPos.copy(aimTarget);
      this.specialHeading = Math.atan2(
        aimTarget.x - this.specialSourcePos.x,
        aimTarget.z - this.specialSourcePos.z
      );
    } else {
      this.specialHeading = heading;
      this.specialTargetPos.set(
        charX + Math.sin(heading) * 6.5,
        0.95,
        charZ + Math.cos(heading) * 6.5
      );
    }
    this.specialActive = true;
    this.specialAge = 0;
    this.specialDuration = 1.62;
    for (let i = 0; i < 4; i++) {
      this.specialCombatIds[i] = _nextWaterCombatId++;
      this.specialConsumed[i] = false;
      this.specialSplashed[i] = false;
    }
    return { triggered: true };
  }
  trigger(type, charX, charZ, heading, charge = 0, charY = 0) {
    void charY;
    const c = Math.max(0, Math.min(1, charge));
    this.activeKind = type;
    this.attackAge = 0;
    this.attackHeading = heading;
    this.attackCharge = c;
    this.punchSplashed = false;
    this.punchActive = type === "hand1";
    this.punchHeading = heading;
    this.punchPitchSlope = 0;
    this.punchHeadingLocked = false;
    this.punchCombatId = _nextWaterCombatId++;
    this.wallCombatId = _nextWaterCombatId++;
    this.wallHp = type === "leg1" ? 34 + c * 38 : 0;
    this.ringDispersionDropped = false;
    for (let i = 0; i < 6; i++) {
      this.whipSplashed[i] = false;
      this.whipConsumed[i] = false;
      this.whipHeadings[i] = heading;
      this.whipPitchSlopes[i] = 0;
      this.whipHeadingLocked[i] = false;
      this.whipCombatIds[i] = _nextWaterCombatId++;
    }
    this.acquireNearestSource(charX, charZ, this.drawSource);
    if (type === "leg2") {
      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const rightX = Math.cos(heading);
      const rightZ = -Math.sin(heading);
      const releaseTime = 0.8;
      for (let i = 0; i < 8; i++) {
        const sp = this.iceSpikes[i];
        const dist = (1.2 + i * 0.78) * (1 + c * 0.26);
        const lat = (i % 2 === 0 ? 1 : -1) * (0.14 + i % 3 * 0.06);
        const px = charX + fwdX * dist + rightX * lat;
        const pz = charZ + fwdZ * dist + rightZ * lat;
        sp.combatId = _nextWaterCombatId++;
        sp.charge = c;
        sp.active = true;
        sp.age = 0;
        sp.delay = releaseTime + i * 0.072;
        sp.duration = 2.75;
        sp.targetHeight = (0.85 + i / 7 * 0.85) * (1 + c * 0.65);
        sp.meltedSpawned = false;
        sp.mesh.position.set(px, -0.04, pz);
        sp.mesh.rotation.set(0, heading + lat * 0.35, 0);
        sp.mesh.rotateX(0.32);
        sp.mesh.scale.set(0.85 * (1 + c * 0.4), 0.02, 0.85 * (1 + c * 0.4));
        sp.mat.opacity = 0.88;
        sp.mesh.visible = false;
        this.spawnSplash(px, 0.15, pz, sp.delay, 3, true);
      }
      this.spawnSplash(charX + fwdX * 0.65, 1, charZ + fwdZ * 0.65, releaseTime, 12, true);
    }
  }
  /**
   * Dual-mode Ice Ride:
   * - Tap (!isSkyRide): Normal floor ice skate prow + ground ice trail melting into water puddles
   * - Hold (isSkyRide): Sky Ice Ride with explicit Up/Down altitude (charY) & sloped sky-ice bridge trail
   */
  updateIceRide(active, isSkyRide, charX, charY, charZ, heading, speedMs, dt) {
    if (active && !this.wasIceRiding) {
      this.spawnSplash(charX, Math.max(0.2, charY + 0.15), charZ, 0, 10, true);
      this.iceTrailTimer = 0.04;
      this.iceClimbY = charY;
    } else if (!active && this.wasIceRiding) {
      this.spawnSplash(charX, Math.max(0.2, this.iceClimbY + 0.15), charZ, 0, 8, true);
    }
    this.wasIceRiding = active;
    const target = active ? 1 : 0;
    this.iceRideBlend = THREE.MathUtils.damp(this.iceRideBlend, target, active ? 9 : 8, dt);
    if (active) {
      const prevY = this.iceClimbY;
      this.iceClimbY = charY;
      const climbSlope = isSkyRide ? Math.atan2(this.iceClimbY - prevY, Math.max(0.035, Math.max(1.8, speedMs) * dt)) : 0;
      this.icePhase += dt * (4 + speedMs * 1.4);
      const bob = Math.sin(this.icePhase * 0.6) * (isSkyRide ? 0.02 : 0.014);
      const ease = 1 - Math.pow(1 - this.iceRideBlend, 2);
      const sledY = isSkyRide ? Math.max(0.11, charY + bob - 0.1) : charY + 0.21 * ease + bob;
      this.iceSledGroup.visible = true;
      this.iceSledGroup.position.set(charX, sledY, charZ);
      this.iceSledGroup.rotation.set(
        -THREE.MathUtils.clamp(climbSlope * 0.65, -0.45, 0.45),
        heading,
        0,
        "YXZ"
      );
      this.iceSledGroup.scale.setScalar(0.5 + 0.5 * ease);
      this.iceSledMat.opacity = 0.86 * this.iceRideBlend;
      if (speedMs > 0.45) {
        this.iceTrailTimer += dt * (1.2 + speedMs * 0.48);
        if (this.iceTrailTimer >= 0.18) {
          this.iceTrailTimer = 0;
          let slot = null;
          let oldest = this.iceTrailPool[0];
          for (let i = 0; i < this.iceTrailPool.length; i++) {
            const s = this.iceTrailPool[i];
            if (!s.active) {
              slot = s;
              break;
            }
            if (s.age > oldest.age) oldest = s;
          }
          const seg = slot ?? oldest;
          const fwdX = Math.sin(heading);
          const fwdZ = Math.cos(heading);
          seg.active = true;
          seg.age = 0;
          seg.duration = 4.8;
          seg.melted = false;
          seg.baseScale.set(1 + Math.min(0.25, speedMs * 0.03), 1, 1.08);
          const trailY = isSkyRide ? Math.max(0.08, charY - 0.09) : Math.max(0.08, charY + 0.08);
          seg.mesh.position.set(charX - fwdX * 0.42, trailY, charZ - fwdZ * 0.42);
          seg.mesh.rotation.set(
            -THREE.MathUtils.clamp(climbSlope * 0.75, -0.42, 0.42),
            heading,
            0,
            "YXZ"
          );
          seg.mesh.scale.copy(seg.baseScale);
          seg.mat.opacity = 0.82;
          seg.mesh.visible = true;
          this.spawnSplash(seg.mesh.position.x, seg.mesh.position.y, seg.mesh.position.z, 0, 2, true);
        }
      }
      return ease * 0.31 + bob;
    }
    if (this.iceRideBlend < 0.02) {
      this.iceSledGroup.visible = false;
      this.iceClimbY = 0;
      return 0;
    }
    this.iceSledGroup.visible = true;
    this.iceSledGroup.position.y = Math.max(0.06, this.iceClimbY - 0.05);
    this.iceSledGroup.scale.setScalar(this.iceRideBlend);
    this.iceSledMat.opacity = 0.86 * this.iceRideBlend;
    return 0;
  }
  fillSourceToRingFeed(tube, source, ringCenterX, ringCenterY, ringCenterZ, ringRadius, entryAngle, progress) {
    const targetX = ringCenterX + Math.sin(entryAngle) * ringRadius;
    const targetZ = ringCenterZ + Math.cos(entryAngle) * ringRadius;
    const midX = (source.x + targetX) * 0.5;
    const midZ = (source.z + targetZ) * 0.5;
    const archH = Math.max(source.y, ringCenterY) + 0.55;
    const segs = tube.spinePoints.length - 1;
    const headLimit = Math.min(1, progress * 1.45);
    const tailStart = Math.max(0, (progress - 0.62) / 0.38);
    for (let i = 0; i <= segs; i++) {
      const u = THREE.MathUtils.lerp(tailStart, headLimit, i / segs);
      const omt = 1 - u;
      const x = omt * omt * source.x + 2 * omt * u * midX + u * u * targetX + Math.sin(u * 9 - this.globalTime * 8) * 0.08 * Math.sin(u * Math.PI);
      const y = omt * omt * source.y + 2 * omt * u * archH + u * u * ringCenterY;
      const z = omt * omt * source.z + 2 * omt * u * midZ + u * u * targetZ + Math.cos(u * 9 - this.globalTime * 8) * 0.08 * Math.sin(u * Math.PI);
      tube.spinePoints[i].set(x, y, z);
    }
    tube.mesh.visible = headLimit > tailStart + 0.03;
    if (tube.mesh.visible) {
      tube.uniforms.uTime.value = this.globalTime;
      tube.uniforms.uOpacity.value = 0.92 * (1 - Math.max(0, (progress - 0.72) / 0.28));
      tube.updateMesh(0.068, 0.052, 0.22, this.globalTime);
    }
  }
  fillOrbitalRing(tube, cx, cy, cz, radius, tiltX, tiltZ, startAng, arcSpan, thickness, opacity) {
    const segs = tube.spinePoints.length - 1;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = startAng + u * arcSpan;
      const waveY = Math.sin(u * Math.PI * 4 + this.globalTime * 5) * 0.075;
      const waveR = radius + Math.cos(u * Math.PI * 3 - this.globalTime * 4.5) * 0.055;
      const lx = Math.sin(a) * waveR;
      const lz = Math.cos(a) * waveR;
      const ly = lx * tiltX + lz * tiltZ + waveY;
      tube.spinePoints[i].set(cx + lx, Math.max(0.15, cy + ly), cz + lz);
    }
    tube.mesh.visible = opacity > 0.02;
    if (tube.mesh.visible) {
      tube.uniforms.uTime.value = this.globalTime;
      tube.uniforms.uOpacity.value = opacity;
      tube.updateMesh(thickness, thickness * 0.82, 0.16, this.globalTime);
    }
  }
  update(dt, rig, charX, charZ, heading, aimTarget) {
    this.globalTime += dt;
    this.lakeRippleAge += dt;
    if (this.hasArenaProps) {
      this.lakeUniforms.uTime.value = this.globalTime;
      this.lakeUniforms.uRippleTime.value = this.lakeRippleAge;
    }
    for (let i = 0; i < this.buckets.length; i++) {
      const b = this.buckets[i];
      b.rippleAge += dt;
      b.fillLevel = THREE.MathUtils.damp(b.fillLevel, 1, 0.45, dt);
      if (this.hasArenaProps && b.waterMesh && b.poolUniforms) {
        b.waterMesh.position.y = THREE.MathUtils.lerp(0.16, 0.4, b.fillLevel);
        const rScale = THREE.MathUtils.lerp(0.84, 1, b.fillLevel);
        b.waterMesh.scale.setScalar(rScale);
        b.poolUniforms.uTime.value = this.globalTime;
        b.poolUniforms.uRippleTime.value = b.rippleAge;
      }
    }
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age < 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      p.rippleAge += dt;
      const growP = Math.min(1, p.age / 0.25);
      const fadeP = p.age > p.duration - 2.2 ? Math.max(0, (p.duration - p.age) / 2.2) : 1;
      const s = p.maxScale * (0.35 + 0.65 * (1 - Math.pow(1 - growP, 2)));
      p.mesh.scale.setScalar(s);
      p.uniforms.uTime.value = this.globalTime;
      p.uniforms.uRippleTime.value = p.rippleAge;
      p.uniforms.uOpacity.value = 0.82 * fadeP;
      if (p.age >= p.duration) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
    this.feedTube.mesh.visible = false;
    this.ringTubeA.mesh.visible = false;
    this.ringTubeB.mesh.visible = false;
    this.ringTubeC.mesh.visible = false;
    this.punchJetTube.mesh.visible = false;
    for (let i = 0; i < 6; i++) this.octopusTubes[i].mesh.visible = false;
    for (let i = 0; i < 4; i++) this.specialTubes[i].mesh.visible = false;
    if (this.specialActive) {
      this.specialAge += dt;
      const sx = this.specialSourcePos.x;
      const sy = this.specialSourcePos.y;
      const sz = this.specialSourcePos.z;
      const tx = this.specialTargetPos.x;
      const ty = Math.max(0.45, this.specialTargetPos.y);
      const tz = this.specialTargetPos.z;
      const sRightX = Math.cos(this.specialHeading);
      const sRightZ = -Math.sin(this.specialHeading);
      for (let w = 0; w < 4; w++) {
        const tube = this.specialTubes[w];
        const delay = w * 0.095;
        const localT = this.specialAge - delay;
        if (localT < 0 || localT > 1.24 || this.specialConsumed[w]) {
          tube.mesh.visible = false;
          continue;
        }
        const extendP = Math.min(1, localT / 0.36);
        const easeOut = 1 - Math.pow(1 - extendP, 2.2);
        const retractP = localT > 0.72 ? Math.min(1, (localT - 0.72) / 0.52) : 0;
        const ext = easeOut * (1 - retractP * 0.82);
        const latSpan = (w - 1.5) * 0.62;
        const archPeak = 1.45 + w % 2 * 0.65;
        const endX = THREE.MathUtils.lerp(sx, tx, ext);
        const endY = THREE.MathUtils.lerp(sy + 0.12, ty, ext);
        const endZ = THREE.MathUtils.lerp(sz, tz, ext);
        const segs = tube.spinePoints.length - 1;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const omt = 1 - u;
          const midLat = latSpan * Math.sin(u * Math.PI);
          const whipWave = Math.sin(u * 6.5 - this.globalTime * 11 + w * 1.4) * 0.24 * Math.sin(u * Math.PI);
          const midX = (sx + endX) * 0.5 + sRightX * midLat;
          const midY = Math.max(sy, endY) + archPeak;
          const midZ = (sz + endZ) * 0.5 + sRightZ * midLat;
          const px = omt * omt * sx + 2 * omt * u * midX + u * u * endX + sRightX * whipWave;
          const py = Math.max(0.06, omt * omt * sy + 2 * omt * u * midY + u * u * endY);
          const pz = omt * omt * sz + 2 * omt * u * midZ + u * u * endZ + sRightZ * whipWave;
          tube.spinePoints[i].set(px, py, pz);
        }
        if (localT >= 0.34 && !this.specialSplashed[w]) {
          this.specialSplashed[w] = true;
          const tip = tube.spinePoints[segs];
          this.spawnSplash(tip.x, Math.max(0.18, tip.y * 0.5), tip.z, 0, 8, false);
          this.spawnPuddle(tip.x, tip.z, 0.04, 1.15);
        }
        const fadeOut = retractP > 0 ? Math.max(0.02, 1 - retractP) : 1;
        tube.mesh.visible = true;
        tube.uniforms.uTime.value = this.globalTime + w * 0.5;
        tube.uniforms.uOpacity.value = 0.95 * fadeOut;
        tube.updateMesh(0.115, 0.045, 0.2, this.globalTime + w);
      }
      if (this.specialAge >= this.specialDuration) {
        this.specialActive = false;
        for (let w = 0; w < 4; w++) this.specialTubes[w].mesh.visible = false;
      }
    }
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);
    const charBaseY = rig.pelvisPivot.position.y + 0.14;
    this.charPos.set(charX, charBaseY, charZ);
    if (this.activeKind !== "none") {
      this.attackAge += dt;
      if (this.activeKind === "hand1") {
        const feedP = Math.min(1, this.attackAge / 0.84);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          0.92,
          heading + this.attackAge * 4.5,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.16) / 0.24, 0, 1);
        const ringDrain = this.attackAge > 0.92 ? Math.max(0, 1 - (this.attackAge - 0.92) / 0.4) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY,
          charZ,
          0.88,
          0.16,
          -0.12,
          heading + this.attackAge * 6,
          Math.PI * 1.75 * ringIn,
          0.072,
          0.92 * ringIn * ringDrain
        );
        if (this.punchActive && this.attackAge >= 0.9 && this.attackAge <= 1.86) {
          rig.rightHandAnchor.getWorldPosition(_handPos);
          if (!this.punchHeadingLocked) {
            this.punchHeadingLocked = true;
            if (aimTarget) {
              const adx = aimTarget.x - _handPos.x;
              const adz = aimTarget.z - _handPos.z;
              const horiz = Math.hypot(adx, adz);
              this.punchHeading = horiz > 0.15 ? Math.atan2(adx, adz) : heading;
              this.punchPitchSlope = horiz > 0.2 ? THREE.MathUtils.clamp((aimTarget.y - _handPos.y) / horiz, -0.9, 0.9) : 0;
            } else {
              this.punchHeading = heading;
              this.punchPitchSlope = 0;
            }
          }
          const pFwdX = Math.sin(this.punchHeading);
          const pFwdZ = Math.cos(this.punchHeading);
          const pRightX = Math.cos(this.punchHeading);
          const pRightZ = -Math.sin(this.punchHeading);
          const punchT = this.attackAge - 0.9;
          const punchP = Math.min(1, punchT / 0.92);
          const isHigh = charBaseY > 1.35;
          const reach = THREE.MathUtils.lerp(
            0.45,
            7.8 * (1 + this.attackCharge * 0.42),
            1 - Math.pow(1 - Math.min(1, punchT / 0.42), 2)
          );
          const segs = this.punchJetTube.spinePoints.length - 1;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const dist = u * reach;
            const whipSway = Math.sin(u * 5.2 - this.globalTime * 11) * 0.12 * u;
            const dropY = isHigh ? u * u * punchP * 0.18 : u * u * punchP * 0.65;
            this.punchJetTube.spinePoints[i].set(
              _handPos.x + pFwdX * dist + pRightX * whipSway,
              Math.max(0.08, _handPos.y + dist * this.punchPitchSlope + Math.sin(u * Math.PI) * 0.18 - dropY),
              _handPos.z + pFwdZ * dist + pRightZ * whipSway
            );
          }
          this.punchJetTube.mesh.visible = true;
          this.punchJetTube.uniforms.uTime.value = this.globalTime;
          this.punchJetTube.uniforms.uOpacity.value = 0.96 * (1 - Math.pow(punchP, 1.8));
          this.punchJetTube.updateMesh(
            0.085 * (1 + this.attackCharge * 0.65),
            0.032 * (1 + this.attackCharge * 0.55),
            0.2,
            this.globalTime
          );
          if (punchT >= 0.28 && !this.punchSplashed) {
            this.punchSplashed = true;
            this.punchTipPos.copy(this.punchJetTube.spinePoints[segs]);
            this.spawnSplash(this.punchTipPos.x, Math.max(0.12, this.punchTipPos.y), this.punchTipPos.z, 0, 10, false);
            if (this.punchTipPos.y < 1.25) {
              this.spawnPuddle(this.punchTipPos.x, this.punchTipPos.z, 0.04, 1.3 + this.attackCharge * 0.5);
            }
          }
        }
        if (this.attackAge >= 1.94) this.activeKind = "none";
      } else if (this.activeKind === "hand2") {
        const feedP = Math.min(1, this.attackAge / 0.88);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          0.95,
          heading + this.attackAge * 4.8,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.16) / 0.3, 0, 1);
        const ringOut = this.attackAge > 2.35 ? Math.max(0, 1 - (this.attackAge - 2.35) / 0.48) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY - 0.05,
          charZ,
          0.86,
          0.14,
          0.14,
          heading + this.attackAge * 4.6,
          Math.PI * 1.95 * ringIn,
          0.068,
          0.9 * ringIn * ringOut
        );
        const whipAppear = THREE.MathUtils.clamp((this.attackAge - 0.28) / 0.3, 0, 1);
        if (whipAppear > 0.01) {
          for (let w = 0; w < 6; w++) {
            const tube = this.octopusTubes[w];
            const sideSign = w % 2 === 0 ? 1 : -1;
            const slotIdx = Math.floor(w / 2);
            const baseLat = sideSign * (0.48 + slotIdx * 0.22);
            const baseHeight = charBaseY + 0.06 + slotIdx * 0.22;
            const strikeTime = 1 + w * 0.25;
            const sinceStrike = this.attackAge - strikeTime;
            const segs = tube.spinePoints.length - 1;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              if (sinceStrike < 0) {
                const coilAngle = w * 1.05 + this.globalTime * 4.2 + u * 3.1;
                const curlR = (0.35 + u * 0.48) * whipAppear;
                const wx = charX + rightX * (baseLat + Math.cos(coilAngle) * curlR * 0.45) + fwdX * (u * 0.25 - 0.15);
                const wy = baseHeight + Math.sin(coilAngle) * 0.24 * u + u * 0.35;
                const wz = charZ + rightZ * (baseLat + Math.cos(coilAngle) * curlR * 0.45) + fwdZ * (u * 0.25 - 0.15);
                tube.spinePoints[i].set(wx, Math.max(0.15, wy), wz);
              } else {
                if (!this.whipHeadingLocked[w]) {
                  this.whipHeadingLocked[w] = true;
                  if (aimTarget) {
                    const adx = aimTarget.x - charX;
                    const adz = aimTarget.z - charZ;
                    const horiz = Math.hypot(adx, adz);
                    this.whipHeadings[w] = horiz > 0.15 ? Math.atan2(adx, adz) : heading;
                    this.whipPitchSlopes[w] = horiz > 0.2 ? THREE.MathUtils.clamp((aimTarget.y - baseHeight) / horiz, -0.85, 0.85) : 0;
                  } else {
                    this.whipHeadings[w] = heading;
                    this.whipPitchSlopes[w] = 0;
                  }
                }
                const wh = this.whipHeadings[w];
                const wFwdX = Math.sin(wh);
                const wFwdZ = Math.cos(wh);
                const wRightX = Math.cos(wh);
                const wRightZ = -Math.sin(wh);
                const strikeP = Math.min(1, sinceStrike / 0.52);
                const retractP = sinceStrike > 0.58 ? Math.min(1, (sinceStrike - 0.58) / 0.45) : 0;
                const snapExt = Math.sin(strikeP * Math.PI * 0.5) * (1 - retractP * 0.68);
                const reach = 0.3 + snapExt * 5.2;
                const sWave = Math.sin(u * 5.8 - sinceStrike * 14 + w) * 0.18 * u * (1 - strikeP * 0.45);
                const arcLift = Math.sin(u * Math.PI) * (0.42 - strikeP * 0.26);
                const isHigh = baseHeight > 1.55;
                const tipDip = isHigh ? u * u * strikeP * 0.15 : u * u * strikeP * 0.72;
                const wx = charX + wRightX * (baseLat * (1 - u * 0.65) + sWave) + wFwdX * (0.18 + u * reach);
                const wy = Math.max(
                  0.06,
                  baseHeight + u * reach * this.whipPitchSlopes[w] + arcLift - tipDip
                );
                const wz = charZ + wRightZ * (baseLat * (1 - u * 0.65) + sWave) + wFwdZ * (0.18 + u * reach);
                tube.spinePoints[i].set(wx, wy, wz);
              }
            }
            if (sinceStrike >= 0.32 && !this.whipSplashed[w]) {
              this.whipSplashed[w] = true;
              const tip = tube.spinePoints[segs];
              this.spawnSplash(tip.x, Math.max(0.12, tip.y), tip.z, 0, 7, false);
              if (tip.y < 1.25) {
                this.spawnPuddle(tip.x, tip.z, 0.03, 0.95);
              }
            }
            const whipOpacity = this.whipConsumed[w] ? 0 : 0.94 * whipAppear * ringOut * (sinceStrike > 0.95 ? Math.max(0.02, 1 - (sinceStrike - 0.95) / 0.38) : 1);
            tube.mesh.visible = whipOpacity > 0.03;
            if (tube.mesh.visible) {
              tube.uniforms.uTime.value = this.globalTime + w * 0.4;
              tube.uniforms.uOpacity.value = whipOpacity;
              tube.updateMesh(
                0.068 * (1 + this.attackCharge * 0.48),
                0.022 * (1 + this.attackCharge * 0.45),
                0.18,
                this.globalTime + w
              );
            }
          }
        }
        if (this.attackAge >= 2.86) this.activeKind = "none";
      } else if (this.activeKind === "leg1") {
        const feedP = Math.min(1, this.attackAge / 0.74);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          1.15,
          heading + this.attackAge * 5.2,
          feedP
        );
        const inB = THREE.MathUtils.clamp((this.attackAge - 0.28) / 0.32, 0, 1);
        const outB = this.attackAge > 3.4 ? Math.max(0, 1 - (this.attackAge - 3.4) / 0.6) : 1;
        const alpha = inB * outB;
        const shieldVis = this.wallHp > 0 ? alpha : 0;
        const ringRad = 1.18 * (1 + this.attackCharge * 0.25);
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY - 0.14,
          charZ,
          ringRad,
          0.18,
          -0.14,
          this.attackAge * 4.8,
          Math.PI * 1.92 * inB,
          0.115 * (1 + this.attackCharge * 0.35),
          0.94 * shieldVis
        );
        this.fillOrbitalRing(
          this.ringTubeB,
          charX,
          charBaseY + 0.12,
          charZ,
          ringRad - 0.06,
          -0.22,
          0.18,
          -this.attackAge * 5.3 + 2.1,
          Math.PI * 1.85 * inB,
          0.095 * (1 + this.attackCharge * 0.35),
          0.88 * shieldVis
        );
        this.fillOrbitalRing(
          this.ringTubeC,
          charX,
          charBaseY + 0.34,
          charZ,
          ringRad - 0.18,
          0.26,
          0.12,
          this.attackAge * 4.1 + 4.2,
          Math.PI * 1.7 * inB,
          0.075 * (1 + this.attackCharge * 0.35),
          0.78 * shieldVis
        );
        if (this.attackAge >= 3.55 && !this.ringDispersionDropped) {
          this.ringDispersionDropped = true;
          if (charBaseY < 2.2) {
            this.spawnPuddle(charX + rightX * 0.9, charZ + rightZ * 0.9, 0.05, 1);
            this.spawnPuddle(charX - rightX * 0.9, charZ - rightZ * 0.9, 0.05, 1);
          }
          this.spawnSplash(charX, Math.max(0.45, charBaseY - 0.25), charZ, 0.02, 8, false);
        }
        if (this.attackAge >= 4) this.activeKind = "none";
      } else if (this.activeKind === "leg2") {
        const feedP = Math.min(1, this.attackAge / 0.74);
        this.fillSourceToRingFeed(
          this.feedTube,
          this.drawSource,
          charX,
          charBaseY,
          charZ,
          0.95,
          this.attackHeading + this.attackAge * 5.4,
          feedP
        );
        const ringIn = THREE.MathUtils.clamp((this.attackAge - 0.15) / 0.22, 0, 1);
        const freezeCut = this.attackAge > 0.8 ? Math.max(0, 1 - (this.attackAge - 0.8) / 0.28) : 1;
        this.fillOrbitalRing(
          this.ringTubeA,
          charX,
          charBaseY,
          charZ,
          0.92,
          0.12,
          -0.12,
          this.attackHeading + this.attackAge * 6.5,
          Math.PI * 1.85 * ringIn,
          0.088,
          0.92 * ringIn * freezeCut
        );
        if (this.attackAge >= 1.95) this.activeKind = "none";
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active) continue;
      sp.age += dt;
      if (sp.age < sp.delay) {
        sp.mesh.visible = false;
        continue;
      }
      sp.mesh.visible = true;
      const t = sp.age - sp.delay;
      const riseDur = 0.14;
      const meltStart = sp.duration - 0.95;
      let hRatio = 1;
      let alpha = 0.88;
      if (t < riseDur) {
        const p = t / riseDur;
        hRatio = 1 - Math.pow(1 - p, 3);
      } else if (t > meltStart) {
        const meltP = Math.min(1, (t - meltStart) / 0.95);
        hRatio = Math.max(0.02, 1 - meltP * 0.92);
        alpha = 0.88 * (1 - meltP);
        if (meltP >= 0.45 && !sp.meltedSpawned) {
          sp.meltedSpawned = true;
          this.spawnPuddle(sp.mesh.position.x, sp.mesh.position.z, 0, 0.92);
        }
      }
      sp.mesh.scale.set(0.85, Math.max(0.02, sp.targetHeight * hRatio), 0.85);
      sp.mat.opacity = alpha;
      if (t >= sp.duration) {
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      const seg = this.iceTrailPool[i];
      if (!seg.active) continue;
      seg.age += dt;
      const p = Math.min(1, seg.age / seg.duration);
      const meltStart = 0.55;
      if (p > meltStart) {
        const mp = (p - meltStart) / (1 - meltStart);
        seg.mesh.scale.set(
          seg.baseScale.x * (1 - mp * 0.45),
          seg.baseScale.y * Math.max(0.08, 1 - mp * 0.9),
          seg.baseScale.z * (1 - mp * 0.35)
        );
        seg.mesh.position.y -= dt * 0.14;
        seg.mat.opacity = 0.82 * (1 - mp);
        if (mp > 0.65 && !seg.melted) {
          seg.melted = true;
          this.spawnPuddle(seg.mesh.position.x, seg.mesh.position.z, 0, 0.82);
        }
      }
      if (p >= 1) {
        seg.active = false;
        seg.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      if (!d.active) continue;
      d.age += dt;
      if (d.age < d.delay) {
        d.mesh.visible = false;
        continue;
      }
      d.mesh.visible = true;
      const t = d.age - d.delay;
      const p = Math.min(1, t / d.duration);
      d.vel.y -= 11.5 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      if (d.mesh.position.y < 0.03) {
        d.mesh.position.y = 0.03;
        d.vel.y = 0;
        d.vel.multiplyScalar(0.6);
      }
      d.mesh.scale.setScalar(d.baseScale * (1 - p * 0.75));
      d.mat.opacity = (d.isIce ? 0.88 : 0.8) * (1 - p);
      if (p >= 1) {
        d.active = false;
        d.mesh.visible = false;
      }
    }
    void _ptA;
    void _ptB;
    void _sourcePos;
    void _ringTarget;
    void _dirVec;
    void _quat;
  }
  collectOffenses(out) {
    const fwdX = Math.sin(this.attackHeading);
    const fwdZ = Math.cos(this.attackHeading);
    const c = this.attackCharge;
    if (this.activeKind === "hand1" && this.punchActive && this.attackAge >= 1.08 && this.attackAge <= 1.78) {
      const pts = this.punchJetTube.spinePoints;
      const segs = pts.length - 1;
      const mid = pts[Math.floor(segs * 0.62)];
      const tip = pts[segs];
      out.push({
        id: this.punchCombatId,
        element: "water",
        attackType: "hand1",
        pos: tip.clone(),
        vel: new THREE.Vector3(fwdX * 15, 0.2, fwdZ * 15),
        radius: 0.48 * (1 + c * 0.55),
        damage: 14 * (1 + c * 1.05),
        knockback: 7.4 * (1 + c * 0.8),
        launchVy: 2 + c * 2.4,
        strength: 16 * (1 + c * 1),
        causesKnockdown: c > 0.55
      });
      out.push({
        id: this.punchCombatId,
        element: "water",
        attackType: "hand1",
        pos: mid.clone(),
        vel: new THREE.Vector3(fwdX * 14, 0.2, fwdZ * 14),
        radius: 0.42 * (1 + c * 0.5),
        damage: 14 * (1 + c * 1.05),
        knockback: 7.4 * (1 + c * 0.8),
        launchVy: 2 + c * 2.4,
        strength: 16 * (1 + c * 1),
        causesKnockdown: c > 0.55
      });
    }
    if (this.activeKind === "hand2") {
      for (let w = 0; w < 6; w++) {
        if (this.whipConsumed[w]) continue;
        const strikeTime = 1.18 + w * 0.295;
        const sinceStrike = this.attackAge - strikeTime;
        if (sinceStrike < 0.05 || sinceStrike > 0.56) continue;
        const pts = this.octopusTubes[w].spinePoints;
        const tip = pts[pts.length - 1];
        out.push({
          id: this.whipCombatIds[w],
          element: "water",
          attackType: "hand2",
          pos: tip.clone(),
          vel: new THREE.Vector3(fwdX * 14, 0, fwdZ * 14),
          radius: 0.38 * (1 + c * 0.48),
          damage: 6.4 * (1 + c * 1.05),
          knockback: 4.5 * (1 + c * 0.75),
          launchVy: 0.8 + c * 2.2,
          strength: 11 * (1 + c * 1),
          causesKnockdown: c > 0.75
        });
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active || sp.age < sp.delay || sp.age > sp.delay + 0.68) continue;
      out.push({
        id: sp.combatId,
        element: "water",
        attackType: "leg2",
        pos: sp.mesh.position.clone().setY(0.65),
        vel: new THREE.Vector3(fwdX * 9, 4.5, fwdZ * 9),
        radius: 0.48 * (1 + sp.charge * 0.45),
        damage: 13.5 * (1 + sp.charge * 1.1),
        knockback: 8.6 * (1 + sp.charge * 0.8),
        launchVy: 4.5 + sp.charge * 3,
        strength: 19 * (1 + sp.charge * 1.05),
        causesKnockdown: sp.charge > 0.25
      });
    }
    if (this.specialActive) {
      const spFwdX = Math.sin(this.specialHeading);
      const spFwdZ = Math.cos(this.specialHeading);
      for (let w = 0; w < 4; w++) {
        if (this.specialConsumed[w]) continue;
        const localT = this.specialAge - w * 0.095;
        if (localT < 0.14 || localT > 0.78) continue;
        const pts = this.specialTubes[w].spinePoints;
        const tip = pts[pts.length - 1];
        out.push({
          id: this.specialCombatIds[w],
          element: "water",
          attackType: "leg2",
          pos: tip.clone(),
          vel: new THREE.Vector3(spFwdX * 15, 2.5, spFwdZ * 15),
          radius: 0.56,
          damage: 9.5,
          knockback: 8.6,
          launchVy: 3.4,
          strength: 22,
          causesKnockdown: w >= 2
        });
      }
    }
  }
  collectWalls(out) {
    if (this.activeKind !== "leg1" || this.wallHp <= 0 || this.attackAge < 0.34 || this.attackAge > 3.85) return;
    out.push({
      id: this.wallCombatId,
      element: "water",
      kind: "water_redirect",
      pos: this.charPos.clone(),
      heading: this.attackHeading,
      radius: 1.32 * (1 + this.attackCharge * 0.25),
      height: 2.1,
      hp: this.wallHp
    });
  }
  consumeOffense(id) {
    if (id === this.punchCombatId && this.punchActive) {
      this.punchActive = false;
      const tip = this.punchJetTube.spinePoints[this.punchJetTube.spinePoints.length - 1];
      this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 8, false);
    }
    for (let w = 0; w < 6; w++) {
      if (this.whipCombatIds[w] === id && !this.whipConsumed[w]) {
        this.whipConsumed[w] = true;
        const tip = this.octopusTubes[w].spinePoints[this.octopusTubes[w].spinePoints.length - 1];
        this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 6, false);
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (sp.active && sp.combatId === id) {
        this.spawnSplash(sp.mesh.position.x, 0.55, sp.mesh.position.z, 0, 6, true);
        sp.active = false;
        sp.mesh.visible = false;
      }
    }
    if (this.specialActive) {
      for (let w = 0; w < 4; w++) {
        if (this.specialCombatIds[w] === id && !this.specialConsumed[w]) {
          this.specialConsumed[w] = true;
          const tip = this.specialTubes[w].spinePoints[this.specialTubes[w].spinePoints.length - 1];
          this.spawnSplash(tip.x, Math.max(0.2, tip.y), tip.z, 0, 7, false);
        }
      }
    }
  }
  redirectOffense(id, newVel) {
    const deflectedHeading = Math.atan2(newVel.x, newVel.z);
    if (id === this.punchCombatId && this.punchActive) {
      this.attackHeading = deflectedHeading;
      const tip = this.punchJetTube.spinePoints[this.punchJetTube.spinePoints.length - 1];
      this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 8, false);
      this.punchActive = false;
    }
    for (let w = 0; w < 6; w++) {
      if (this.whipCombatIds[w] === id && !this.whipConsumed[w]) {
        this.whipConsumed[w] = true;
        const tip = this.octopusTubes[w].spinePoints[this.octopusTubes[w].spinePoints.length - 1];
        this.spawnSplash(tip.x, Math.max(0.25, tip.y), tip.z, 0, 6, false);
      }
    }
  }
  damageWall(id, dmg) {
    if (this.wallCombatId !== id || this.wallHp <= 0) return;
    this.wallHp = Math.max(0, this.wallHp - dmg);
    this.spawnSplash(this.charPos.x, Math.max(0.35, this.charPos.y), this.charPos.z, 0, 5, false);
  }
  /** Fire attacks vaporize nearby puddles and melt ice spikes/trails cleanly */
  evaporateAt(x, z, radius) {
    let hitWater = false;
    const rSq = radius * radius;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0) continue;
      const dx = p.mesh.position.x - x;
      const dz = p.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq) {
        p.active = false;
        p.mesh.visible = false;
        hitWater = true;
      }
    }
    for (let i = 0; i < this.iceSpikes.length; i++) {
      const sp = this.iceSpikes[i];
      if (!sp.active) continue;
      const dx = sp.mesh.position.x - x;
      const dz = sp.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq * 1.3) {
        sp.active = false;
        sp.mesh.visible = false;
        hitWater = true;
      }
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      const seg = this.iceTrailPool[i];
      if (!seg.active) continue;
      const dx = seg.mesh.position.x - x;
      const dz = seg.mesh.position.z - z;
      if (dx * dx + dz * dz <= rSq) {
        seg.active = false;
        seg.mesh.visible = false;
        hitWater = true;
      }
    }
    return hitWater;
  }
  isInArenaWater(x, z) {
    const lx = x - this.lakeCenter.x;
    const lz = z - this.lakeCenter.z;
    if (lx * lx + lz * lz <= this.lakeRadius * this.lakeRadius) return true;
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      if (!p.active || p.age < 0) continue;
      const dx = p.mesh.position.x - x;
      const dz = p.mesh.position.z - z;
      if (dx * dx + dz * dz <= 0.65 * 0.65) return true;
    }
    return false;
  }
  clearAll() {
    this.activeKind = "none";
    this.specialActive = false;
    for (let w = 0; w < this.specialTubes.length; w++) {
      this.specialTubes[w].mesh.visible = false;
    }
    this.punchActive = false;
    this.wallHp = 0;
    for (let i = 0; i < this.iceSpikes.length; i++) {
      this.iceSpikes[i].active = false;
      this.iceSpikes[i].mesh.visible = false;
    }
    for (let i = 0; i < this.iceTrailPool.length; i++) {
      this.iceTrailPool[i].active = false;
      this.iceTrailPool[i].mesh.visible = false;
    }
    for (let i = 0; i < this.puddles.length; i++) {
      this.puddles[i].active = false;
      this.puddles[i].mesh.visible = false;
    }
    this.iceSledGroup.visible = false;
    this.iceRideBlend = 0;
    this.wasIceRiding = false;
  }
  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
export {
  WaterbendingSystem
};

================================================================================
