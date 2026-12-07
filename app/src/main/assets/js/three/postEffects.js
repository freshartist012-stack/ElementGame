var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../../vendor/three.js";
const MAX_FOCUS_SUBJECTS = 24;
const MAX_PANES = 4;
const _projTmp = new THREE.Vector4();
const _viewPosTmp = new THREE.Vector3();
const _invViewProjTmp = new THREE.Matrix4();
const _curViewProjTmp = new THREE.Matrix4();
const POST_VERT = (
  /* glsl */
  `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`
);
const POST_FRAG = (
  /* glsl */
  `
  precision highp float;

  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 uResolution;
  uniform vec4 uPaneUvBounds; // minU, minV, maxU, maxV

  uniform float uMotionAmount; // 0..1
  uniform float uFocusAmount;  // 0..1
  uniform float uSpeedBoost;   // 0..1
  uniform float uCamNear;
  uniform float uCamFar;

  uniform mat4 uInvViewProj;
  uniform mat4 uPrevViewProj;

  uniform int uSubjectCount;
  uniform int uHeroCount;
  // xyz = uv.x, uv.y, linearViewDepth (>0); w = sharpRadius in UV units
  uniform vec4 uSubjects[${MAX_FOCUS_SUBJECTS}];

  varying vec2 vUv;

  float readLinearDepth(vec2 uv) {
    float z = texture2D(tDepth, uv).x;
    float zNdc = z * 2.0 - 1.0;
    return (2.0 * uCamNear * uCamFar) / max(0.0001, (uCamFar + uCamNear - zNdc * (uCamFar - uCamNear)));
  }

  vec2 clampToPane(vec2 uv) {
    vec2 pad = 0.75 / max(uResolution, vec2(1.0));
    return clamp(uv, uPaneUvBounds.xy + pad, uPaneUvBounds.zw - pad);
  }

  // Returns 0.0 when crisp in-focus (characters, powers, focal plane), 0..1 for surroundings blur
  float computeFocusCoc(vec2 fullUv, vec2 paneUv, float linDepth) {
    if (uFocusAmount <= 0.001) return 0.0;

    float minCoc = 1.0;
    float aspect = uResolution.x / max(1.0, uResolution.y);

    if (uSubjectCount > 0) {
      for (int i = 0; i < ${MAX_FOCUS_SUBJECTS}; i++) {
        if (i >= uSubjectCount) break;
        vec4 subj = uSubjects[i];
        vec2 dScreen = (paneUv - subj.xy) * vec2(aspect, 1.0);
        float screenDist = length(dScreen);
        float dDepth = abs(linDepth - subj.z);

        // Keep exact subject silhouette (fighter or active power/ability) razor-sharp
        float bodySharp = smoothstep(subj.w * 0.85, subj.w * 2.15, screenDist);
        float depthAllowance = max(0.75, subj.z * 0.095) + subj.w * 2.2;
        float depthFactor = smoothstep(depthAllowance * 0.35, depthAllowance * 1.65, dDepth);

        // If pixel lies inside the screen projection AND near subject depth, keep completely sharp
        float insideSubject = 1.0 - smoothstep(subj.w * 0.72, subj.w * 1.65, screenDist);
        float subjectDepthGate = smoothstep(1.2, 4.2, dDepth);
        float silhouetteSharp = max(bodySharp, insideSubject * subjectDepthGate);

        // Crisp shallow DoF transition separating fighters & powers from surrounding terrain/mountains/sky
        float combined = mix(depthFactor, max(depthFactor, silhouetteSharp), 0.78);
        minCoc = min(minCoc, combined);
      }
    } else {
      // Fallback focal plane around center view depth
      float centerLin = readLinearDepth((uPaneUvBounds.xy + uPaneUvBounds.zw) * 0.5);
      minCoc = smoothstep(1.4, 9.0, abs(linDepth - centerLin));
    }

    // Distant mountains / sky background blurs gracefully
    float rawZ = texture2D(tDepth, fullUv).x;
    if (rawZ > 0.9988) {
      minCoc = max(minCoc, 0.95);
    }

    return clamp(minCoc * uFocusAmount, 0.0, 1.0);
  }

  // Returns 0.0 inside main moving character(s) so they stay crisp, 1.0 for everything else
  float computeMotionMask(vec2 paneUv, float linDepth) {
    if (uHeroCount <= 0 || uSubjectCount <= 0) return 1.0;
    float aspect = uResolution.x / max(1.0, uResolution.y);
    float mask = 1.0;
    for (int i = 0; i < 4; i++) {
      if (i >= uHeroCount || i >= uSubjectCount) break;
      vec4 hero = uSubjects[i];
      // Upright human capsule proportions (narrower horizontal, taller vertical)
      vec2 d = (paneUv - hero.xy) * vec2(aspect * 1.48, 0.72);
      float dist = length(d);
      float dDepth = abs(linDepth - hero.z);
      float radialEdge = smoothstep(hero.w * 0.62, hero.w * 1.28, dist);
      float depthAllowance = max(0.85, hero.z * 0.085);
      float depthEdge = smoothstep(depthAllowance * 0.55, depthAllowance * 1.45, dDepth);
      mask = min(mask, max(radialEdge, depthEdge));
    }
    return mask;
  }

  void accumFocusTap(
    vec2 dir,
    vec2 safeFullUv,
    vec2 blurScale,
    vec2 paneSpan,
    float centerDepth,
    inout vec3 dofSum,
    inout float dofWeight
  ) {
    vec2 tapUv = clampToPane(safeFullUv + dir * blurScale);
    float tapDepth = readLinearDepth(tapUv);
    float tapPaneU = (tapUv.x - uPaneUvBounds.x) / paneSpan.x;
    float tapPaneV = (tapUv.y - uPaneUvBounds.y) / paneSpan.y;
    float tapCoc = computeFocusCoc(tapUv, vec2(tapPaneU, tapPaneV), tapDepth);
    float w = (0.14 + 0.86 * smoothstep(0.02, 0.32, tapCoc)) * (tapDepth + 0.65 >= centerDepth ? 1.0 : 0.14);
    dofSum += texture2D(tColor, tapUv).rgb * w;
    dofWeight += w;
  }

  void main() {
    vec2 paneSpan = max(uPaneUvBounds.zw - uPaneUvBounds.xy, vec2(0.0001));
    vec2 fullUv = mix(uPaneUvBounds.xy, uPaneUvBounds.zw, vUv);
    vec2 safeFullUv = clampToPane(fullUv);

    vec4 baseSample = texture2D(tColor, safeFullUv);
    float rawDepth = texture2D(tDepth, safeFullUv).x;
    float centerDepth = readLinearDepth(safeFullUv);

    vec3 accum = baseSample.rgb;

    // 1. Focus Blur (Bokeh surrounding blur keeping characters & elemental powers crisp)
    float centerCoc = computeFocusCoc(safeFullUv, vUv, centerDepth);
    if (uFocusAmount > 0.001 && centerCoc > 0.012) {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      float maxRadiusPx = mix(5.0, 22.0, uFocusAmount);
      vec2 blurScale = (centerCoc * maxRadiusPx) * texel;

      // 12-tap Golden Angle Vogel disk bokeh (pure GLSL ES 1.00)
      vec3 dofSum = vec3(0.0);
      float dofWeight = 0.0;
      accumFocusTap(vec2( 0.354,  0.000), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2(-0.371,  0.342), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.055, -0.614), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.556,  0.471), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2(-0.793, -0.140), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.422, -0.768), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.369,  0.869), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2(-0.960, -0.350), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.722, -0.750), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 0.068,  1.045), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2(-0.935,  0.540), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);
      accumFocusTap(vec2( 1.032,  0.295), safeFullUv, blurScale, paneSpan, centerDepth, dofSum, dofWeight);

      if (dofWeight > 0.01) {
        vec3 blurredCol = dofSum / dofWeight;
        float mixAmt = smoothstep(0.02, 0.36, centerCoc);
        accum = mix(accum, blurredCol, mixAmt);
      }
    }

    // 2. Motion Blur (blurs rushing surroundings/world while keeping main character crisp)
    float centerMotionMask = computeMotionMask(vUv, centerDepth);
    if (uMotionAmount > 0.001 && centerMotionMask > 0.015) {
      vec4 ndcPos = vec4(vUv * 2.0 - 1.0, rawDepth * 2.0 - 1.0, 1.0);
      vec4 worldH = uInvViewProj * ndcPos;
      vec3 worldPos = worldH.xyz / max(0.0001, worldH.w);

      vec4 prevClip = uPrevViewProj * vec4(worldPos, 1.0);
      vec2 vel = vec2(0.0);
      if (prevClip.w > 0.001) {
        vec2 prevPaneUv = (prevClip.xy / prevClip.w) * 0.5 + 0.5;
        vel = (vUv - prevPaneUv) * (0.28 + uMotionAmount * 0.64);
      }

      // Speed-streak radiation around screen perimeter when main character moves fast
      vec2 fromCenter = vUv - vec2(0.5);
      float edgeMask = smoothstep(0.18, 0.76, length(fromCenter));
      vel += fromCenter * (uSpeedBoost * edgeMask * uMotionAmount * 0.022);

      // Convert velocity from pane-local UV to full RT UV and clamp safely
      vel *= paneSpan;
      float maxVel = 0.007 + uMotionAmount * 0.018;
      float velLen = length(vel);
      if (velLen > maxVel) {
        vel *= maxVel / velLen;
      }

      if (velLen > 0.0005) {
        vec3 mbSum = accum;
        float mbWeight = 1.0;
        for (int s = -4; s <= 4; s++) {
          if (s == 0) continue;
          float f = float(s) / 4.0;
          vec2 sampleUv = clampToPane(safeFullUv + vel * f);
          float samplePaneU = (sampleUv.x - uPaneUvBounds.x) / paneSpan.x;
          float samplePaneV = (sampleUv.y - uPaneUvBounds.y) / paneSpan.y;
          float tapDepth = readLinearDepth(sampleUv);
          float tapMask = computeMotionMask(vec2(samplePaneU, samplePaneV), tapDepth);
          float w = (1.0 - abs(f) * 0.35) * tapMask;
          if (w > 0.01) {
            mbSum += texture2D(tColor, sampleUv).rgb * w;
            mbWeight += w;
          }
        }
        float mbBlend = smoothstep(0.0005, 0.0038, velLen) * (0.42 + 0.48 * uMotionAmount) * centerMotionMask;
        accum = mix(accum, mbSum / mbWeight, mbBlend);
      }
    }

    gl_FragColor = vec4(accum, baseSample.a);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
);
class PostEffectsController {
  constructor() {
    __publicField(this, "renderTarget", null);
    __publicField(this, "depthTexture", null);
    __publicField(this, "rtWidth", 0);
    __publicField(this, "rtHeight", 0);
    __publicField(this, "postScene", new THREE.Scene());
    __publicField(this, "postCamera", new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    __publicField(this, "quadGeo", new THREE.PlaneGeometry(2, 2));
    __publicField(this, "postMat");
    __publicField(this, "quadMesh");
    __publicField(this, "prevViewProj", Array.from({ length: MAX_PANES }, () => new THREE.Matrix4()));
    __publicField(this, "prevCamPos", Array.from({ length: MAX_PANES }, () => new THREE.Vector3()));
    __publicField(this, "hasPrevHistory", [false, false, false, false]);
    __publicField(this, "subjectArray", Array.from(
      { length: MAX_FOCUS_SUBJECTS },
      () => new THREE.Vector4(0.5, 0.5, 10, 0.1)
    ));
    this.postMat = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: null },
        tDepth: { value: null },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uPaneUvBounds: { value: new THREE.Vector4(0, 0, 1, 1) },
        uMotionAmount: { value: 0 },
        uFocusAmount: { value: 0 },
        uSpeedBoost: { value: 0 },
        uCamNear: { value: 0.2 },
        uCamFar: { value: 1200 },
        uInvViewProj: { value: new THREE.Matrix4() },
        uPrevViewProj: { value: new THREE.Matrix4() },
        uSubjectCount: { value: 0 },
        uHeroCount: { value: 0 },
        uSubjects: { value: this.subjectArray }
      },
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
      toneMapped: true
    });
    this.quadMesh = new THREE.Mesh(this.quadGeo, this.postMat);
    this.quadMesh.frustumCulled = false;
    this.postScene.add(this.quadMesh);
  }
  invalidateHistory() {
    for (let i = 0; i < MAX_PANES; i++) {
      this.hasPrevHistory[i] = false;
    }
  }
  ensureTarget(renderer, pixelW, pixelH) {
    const w = Math.max(2, Math.floor(pixelW));
    const h = Math.max(2, Math.floor(pixelH));
    if (!this.renderTarget || this.rtWidth !== w || this.rtHeight !== h) {
      this.renderTarget?.dispose();
      this.depthTexture?.dispose();
      this.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      this.depthTexture.minFilter = THREE.NearestFilter;
      this.depthTexture.magFilter = THREE.NearestFilter;
      const canHalfFloat = renderer.capabilities.isWebGL2 && (renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float"));
      this.renderTarget = new THREE.WebGLRenderTarget(w, h, {
        type: canHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
        depthTexture: this.depthTexture
      });
      this.rtWidth = w;
      this.rtHeight = h;
    }
    return this.renderTarget;
  }
  canUseDepthPost(renderer) {
    return renderer.capabilities.isWebGL2 || renderer.extensions.has("WEBGL_depth_texture");
  }
  isActive(cfg) {
    return cfg.motionBlurEnabled && cfg.motionBlurPercent > 0.5 || cfg.focusBlurEnabled && cfg.focusBlurPercent > 0.5;
  }
  populateSubjects(cam, subjects, subjectCount) {
    cam.updateMatrixWorld();
    let outCount = 0;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5));
    const limit = Math.min(subjectCount, MAX_FOCUS_SUBJECTS);
    for (let i = 0; i < limit; i++) {
      const s = subjects[i];
      _viewPosTmp.set(s.x, s.y, s.z).applyMatrix4(cam.matrixWorldInverse);
      const linZ = -_viewPosTmp.z;
      if (linZ < 0.25 || linZ > 160) continue;
      _projTmp.set(s.x, s.y, s.z, 1);
      _projTmp.applyMatrix4(cam.matrixWorldInverse);
      _projTmp.applyMatrix4(cam.projectionMatrix);
      if (Math.abs(_projTmp.w) < 1e-4) continue;
      const ndcX = _projTmp.x / _projTmp.w;
      const ndcY = _projTmp.y / _projTmp.w;
      if (Math.abs(ndcX) > 1.45 || Math.abs(ndcY) > 1.45) continue;
      const uvX = ndcX * 0.5 + 0.5;
      const uvY = ndcY * 0.5 + 0.5;
      const screenRadius = THREE.MathUtils.clamp(s.radius / Math.max(0.5, linZ * tanHalfFov * 1.4), 0.04, 0.55);
      this.subjectArray[outCount].set(uvX, uvY, linZ, screenRadius);
      outCount++;
    }
    this.postMat.uniforms.uSubjectCount.value = outCount;
  }
  renderSingle(renderer, scene, cam, cfg, subjects, subjectCount, heroCount, speedBoost, cssWidth, cssHeight) {
    if (!this.isActive(cfg) || !this.canUseDepthPost(renderer)) {
      this.hasPrevHistory[0] = false;
      renderer.setRenderTarget(null);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cssWidth, cssHeight);
      renderer.render(scene, cam);
      return;
    }
    const dpr = renderer.getPixelRatio();
    const rt = this.ensureTarget(renderer, cssWidth * dpr, cssHeight * dpr);
    renderer.setRenderTarget(rt);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, cssWidth, cssHeight);
    renderer.clear();
    renderer.render(scene, cam);
    this.preparePaneUniforms(0, cam, cfg, subjects, subjectCount, heroCount, speedBoost, 0, 0, 1, 1);
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, cssWidth, cssHeight);
    renderer.render(this.postScene, this.postCamera);
    this.commitPaneHistory(0, cam);
  }
  beginSplitTarget(renderer, cssWidth, cssHeight) {
    const dpr = renderer.getPixelRatio();
    const rt = this.ensureTarget(renderer, cssWidth * dpr, cssHeight * dpr);
    renderer.setRenderTarget(rt);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, cssWidth, cssHeight);
    renderer.clear();
    return rt;
  }
  finishSplitPanePost(renderer, paneIdx, cam, cfg, subjects, subjectCount, heroCount, speedBoost, px, glY, pw, ph, totalW, totalH) {
    const uMin = px / Math.max(1, totalW);
    const vMin = glY / Math.max(1, totalH);
    const uMax = (px + pw) / Math.max(1, totalW);
    const vMax = (glY + ph) / Math.max(1, totalH);
    this.preparePaneUniforms(paneIdx, cam, cfg, subjects, subjectCount, heroCount, speedBoost, uMin, vMin, uMax, vMax);
    renderer.setViewport(px, glY, pw, ph);
    renderer.setScissor(px, glY, pw, ph);
    renderer.render(this.postScene, this.postCamera);
    this.commitPaneHistory(paneIdx, cam);
  }
  preparePaneUniforms(paneIdx, cam, cfg, subjects, subjectCount, heroCount, speedBoost, uMin, vMin, uMax, vMax) {
    const u = this.postMat.uniforms;
    u.tColor.value = this.renderTarget.texture;
    u.tDepth.value = this.depthTexture;
    u.uResolution.value.set(this.rtWidth, this.rtHeight);
    u.uPaneUvBounds.value.set(uMin, vMin, uMax, vMax);
    const motionAmt = cfg.motionBlurEnabled ? THREE.MathUtils.clamp(cfg.motionBlurPercent / 100, 0, 1) : 0;
    const focusAmt = cfg.focusBlurEnabled ? THREE.MathUtils.clamp(cfg.focusBlurPercent / 100, 0, 1) : 0;
    u.uFocusAmount.value = focusAmt;
    u.uSpeedBoost.value = THREE.MathUtils.clamp(speedBoost, 0, 1);
    u.uCamNear.value = cam.near;
    u.uCamFar.value = cam.far;
    cam.updateMatrixWorld();
    _curViewProjTmp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    _invViewProjTmp.copy(_curViewProjTmp).invert();
    u.uInvViewProj.value.copy(_invViewProjTmp);
    const cutDistSq = this.prevCamPos[paneIdx].distanceToSquared(cam.position);
    if (!this.hasPrevHistory[paneIdx] || cutDistSq > 64) {
      u.uMotionAmount.value = 0;
      u.uPrevViewProj.value.copy(_curViewProjTmp);
    } else {
      u.uMotionAmount.value = motionAmt;
      u.uPrevViewProj.value.copy(this.prevViewProj[paneIdx]);
    }
    if (focusAmt > 1e-3 || motionAmt > 1e-3) {
      this.populateSubjects(cam, subjects, subjectCount);
      u.uHeroCount.value = Math.min(heroCount, u.uSubjectCount.value);
    } else {
      u.uSubjectCount.value = 0;
      u.uHeroCount.value = 0;
    }
  }
  commitPaneHistory(paneIdx, cam) {
    this.prevViewProj[paneIdx].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.prevCamPos[paneIdx].copy(cam.position);
    this.hasPrevHistory[paneIdx] = true;
  }
  dispose() {
    this.renderTarget?.dispose();
    this.depthTexture?.dispose();
    this.quadGeo.dispose();
    this.postMat.dispose();
  }
}
export {
  PostEffectsController
};
