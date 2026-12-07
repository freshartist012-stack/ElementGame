import * as THREE from "../../vendor/three.js";
function makeHashNoise2D(seedBase) {
  return (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seedBase, 1442695041);
    n = (n ^ n >>> 13) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  };
}
function createValueNoiseGrid(gridSize, seedBase) {
  const rand = makeHashNoise2D(seedBase);
  const grid = new Float32Array(gridSize * gridSize);
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      grid[y * gridSize + x] = rand(x, y);
    }
  }
  return grid;
}
function sampleTileableNoise(grid, gridSize, u, v) {
  const gx = (u % 1 + 1) % 1 * gridSize;
  const gy = (v % 1 + 1) % 1 * gridSize;
  const x0 = Math.floor(gx) % gridSize;
  const y0 = Math.floor(gy) % gridSize;
  const x1 = (x0 + 1) % gridSize;
  const y1 = (y0 + 1) % gridSize;
  const fx = gx - Math.floor(gx);
  const fy = gy - Math.floor(gy);
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = grid[y0 * gridSize + x0];
  const n10 = grid[y0 * gridSize + x1];
  const n01 = grid[y1 * gridSize + x0];
  const n11 = grid[y1 * gridSize + x1];
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}
function sampleTileableFbm(g1, s1, g2, s2, g3, s3, u, v) {
  return sampleTileableNoise(g1, s1, u, v) * 0.54 + sampleTileableNoise(g2, s2, u, v) * 0.31 + sampleTileableNoise(g3, s3, u, v) * 0.15;
}
function configureTexture(canvas, repeatX, repeatY, maxAnisotropy, isColor) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 16);
  tex.needsUpdate = true;
  return tex;
}
function createArenaThemeFloorPBRSet(theme, maxAnisotropy) {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");
  const recipe = theme === "earth" ? {
    // Monument Valley terracotta sandstone, burnt sienna earth, ochre desert dust & sage scrub
    primaryRgb: [162, 88, 48],
    secondaryRgb: [194, 124, 72],
    creviceRgb: [98, 46, 25],
    veinRgb: [112, 118, 68],
    accentRgba: "rgba(104, 116, 62, 0.26)",
    roughMin: 0.72,
    roughMax: 0.94,
    creviceRough: 0.96,
    repeat: 13,
    seed: 911,
    contrast: 44,
    crackCount: 11,
    crackColor: "rgba(78, 34, 18, 0.42)",
    patchCount: 16
  } : theme === "fire" ? {
    // Volcanic caldera obsidian basalt, warm charcoal ash, bronze scoria & subtle ember seams
    primaryRgb: [46, 38, 36],
    secondaryRgb: [92, 54, 36],
    creviceRgb: [22, 18, 18],
    veinRgb: [188, 82, 30],
    accentRgba: "rgba(218, 90, 28, 0.28)",
    roughMin: 0.64,
    roughMax: 0.92,
    creviceRough: 0.96,
    repeat: 13,
    seed: 2027,
    contrast: 34,
    crackCount: 13,
    crackColor: "rgba(224, 86, 24, 0.42)",
    patchCount: 14
  } : theme === "air" ? {
    // High Himalayan sunlit bronze-slate ridge granite, weathered stone & high-altitude frost
    primaryRgb: [108, 94, 75],
    secondaryRgb: [138, 121, 97],
    creviceRgb: [60, 52, 44],
    veinRgb: [198, 214, 228],
    accentRgba: "rgba(202, 218, 232, 0.26)",
    roughMin: 0.6,
    roughMax: 0.88,
    creviceRough: 0.93,
    repeat: 13,
    seed: 3181,
    contrast: 40,
    crackCount: 9,
    crackColor: "rgba(54, 46, 38, 0.36)",
    patchCount: 13
  } : theme === "water" ? {
    // Arctic glacier fjord shelf: cool granite slate rock, wind-packed snow drifts & turquoise glacier ice veins
    primaryRgb: [86, 108, 124],
    secondaryRgb: [152, 182, 200],
    creviceRgb: [42, 58, 70],
    veinRgb: [72, 152, 182],
    accentRgba: "rgba(216, 238, 248, 0.30)",
    roughMin: 0.34,
    roughMax: 0.74,
    creviceRough: 0.86,
    repeat: 12,
    seed: 4409,
    contrast: 42,
    crackCount: 10,
    crackColor: "rgba(188, 228, 244, 0.42)",
    patchCount: 16
  } : {
    // Training (Dolomites alpine valley): mossy olive-emerald meadow, warm earth & pale limestone scree
    primaryRgb: [88, 104, 50],
    secondaryRgb: [122, 116, 68],
    creviceRgb: [52, 64, 32],
    veinRgb: [148, 144, 130],
    accentRgba: "rgba(114, 132, 62, 0.28)",
    roughMin: 0.68,
    roughMax: 0.92,
    creviceRough: 0.95,
    repeat: 13,
    seed: 1337,
    contrast: 40,
    crackCount: 8,
    crackColor: "rgba(54, 48, 32, 0.32)",
    patchCount: 18
  };
  const g0 = createValueNoiseGrid(6, recipe.seed + 17);
  const g1 = createValueNoiseGrid(14, recipe.seed);
  const g2 = createValueNoiseGrid(36, recipe.seed + 79);
  const g3 = createValueNoiseGrid(96, recipe.seed + 251);
  const rand = makeHashNoise2D(recipe.seed + 509);
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const macro = sampleTileableNoise(g0, 6, u, v);
      const fbm = sampleTileableFbm(g1, 14, g2, 36, g3, 96, u, v);
      const fine = sampleTileableNoise(g3, 96, u * 2, v * 2);
      const micro = sampleTileableNoise(g3, 96, u * 4 + 0.37, v * 4 + 0.19);
      const strata = Math.sin((u * 2 + v * 1 + fbm * 1.35) * Math.PI * 2) * 0.5 + Math.cos((v * 3 - u * 1 - macro * 1.15) * Math.PI * 2) * 0.5;
      const patchMix = THREE.MathUtils.clamp(macro * 0.62 + fbm * 0.48 + strata * 0.14 - 0.12, 0, 1);
      const creviceMask = THREE.MathUtils.smoothstep(0.32, 0.14, fbm + strata * 0.12);
      const veinMask = Math.max(0, 1 - Math.abs(fbm + strata * 0.18 - 0.56) * 11.5);
      const grain = (fbm - 0.5) * recipe.contrast + (fine - 0.5) * 18 + (micro - 0.5) * 11;
      let cr = THREE.MathUtils.lerp(recipe.primaryRgb[0], recipe.secondaryRgb[0], patchMix) + grain;
      let cg = THREE.MathUtils.lerp(recipe.primaryRgb[1], recipe.secondaryRgb[1], patchMix) + grain * 0.92;
      let cb = THREE.MathUtils.lerp(recipe.primaryRgb[2], recipe.secondaryRgb[2], patchMix) + grain * 0.84;
      cr = THREE.MathUtils.lerp(cr, recipe.creviceRgb[0], creviceMask * 0.62);
      cg = THREE.MathUtils.lerp(cg, recipe.creviceRgb[1], creviceMask * 0.62);
      cb = THREE.MathUtils.lerp(cb, recipe.creviceRgb[2], creviceMask * 0.62);
      const veinWeight = theme === "fire" ? 0.36 : theme === "water" ? 0.42 : theme === "air" ? 0.28 : 0.32;
      cr = THREE.MathUtils.lerp(cr, recipe.veinRgb[0], veinMask * veinWeight);
      cg = THREE.MathUtils.lerp(cg, recipe.veinRgb[1], veinMask * veinWeight);
      cb = THREE.MathUtils.lerp(cb, recipe.veinRgb[2], veinMask * veinWeight);
      const idx = (py * size + px) * 4;
      cImg.data[idx] = THREE.MathUtils.clamp(cr, 0, 255);
      cImg.data[idx + 1] = THREE.MathUtils.clamp(cg, 0, 255);
      cImg.data[idx + 2] = THREE.MathUtils.clamp(cb, 0, 255);
      cImg.data[idx + 3] = 255;
      const bumpHeight = 122 + (fbm - 0.5) * 86 + (fine - 0.5) * 42 + (micro - 0.5) * 24 + strata * 18 - creviceMask * 54 + veinMask * 14;
      const bVal = THREE.MathUtils.clamp(bumpHeight, 0, 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
      const rFrac = THREE.MathUtils.lerp(
        recipe.roughMin,
        recipe.roughMax,
        THREE.MathUtils.clamp(0.42 + (1 - fbm) * 0.42 + creviceMask * 0.28 - veinMask * 0.2, 0, 1)
      );
      const rVal = Math.round(
        THREE.MathUtils.lerp(rFrac, recipe.creviceRough, creviceMask * 0.45) * 255
      );
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  for (let m = 0; m < recipe.patchCount; m++) {
    const mx = rand(m, 103) * size;
    const my = rand(m, 131) * size;
    const rad = 10 + rand(m, 157) * 22;
    cCtx.fillStyle = recipe.accentRgba;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        cCtx.beginPath();
        cCtx.ellipse(
          mx + ox,
          my + oy,
          rad,
          rad * (0.55 + rand(m, 193) * 0.45),
          rand(m, 211) * Math.PI,
          0,
          Math.PI * 2
        );
        cCtx.fill();
      }
    }
  }
  cCtx.lineCap = "round";
  bCtx.lineCap = "round";
  for (let i = 0; i < recipe.crackCount; i++) {
    let cx = rand(i, 11) * size;
    let cy = rand(i, 29) * size;
    const segs = 3 + Math.floor(rand(i, 47) * 4);
    cCtx.strokeStyle = recipe.crackColor;
    cCtx.lineWidth = 1 + rand(i, 61) * 1.5;
    bCtx.strokeStyle = "rgba(22, 22, 22, 0.52)";
    bCtx.lineWidth = 2;
    cCtx.beginPath();
    bCtx.beginPath();
    cCtx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < segs; s++) {
      cx += (rand(i * 13 + s, 71) - 0.5) * 68;
      cy += (rand(i * 13 + s, 89) - 0.5) * 68;
      cCtx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    cCtx.stroke();
    bCtx.stroke();
  }
  return {
    map: configureTexture(colorCanvas, recipe.repeat, recipe.repeat, maxAnisotropy, true),
    bumpMap: configureTexture(bumpCanvas, recipe.repeat, recipe.repeat, maxAnisotropy, false),
    roughnessMap: configureTexture(roughCanvas, recipe.repeat, recipe.repeat, maxAnisotropy, false)
  };
}
function createStudioFloorTexture(maxAnisotropy) {
  return createArenaThemeFloorPBRSet("training", maxAnisotropy).map;
}
function createArenaThemeFloorTexture(theme, maxAnisotropy) {
  return createArenaThemeFloorPBRSet(theme, maxAnisotropy).map;
}
function createEnvironmentPropTextureSet(maxAnisotropy) {
  const size = 256;
  const stoneC = document.createElement("canvas");
  stoneC.width = stoneC.height = size;
  const sCtx = stoneC.getContext("2d");
  const stoneB = document.createElement("canvas");
  stoneB.width = stoneB.height = size;
  const sbCtx = stoneB.getContext("2d");
  const stoneR = document.createElement("canvas");
  stoneR.width = stoneR.height = size;
  const srCtx = stoneR.getContext("2d");
  const sg1 = createValueNoiseGrid(10, 5101);
  const sg2 = createValueNoiseGrid(28, 5209);
  const sg3 = createValueNoiseGrid(72, 5303);
  const sCImg = sCtx.createImageData(size, size);
  const sBImg = sbCtx.createImageData(size, size);
  const sRImg = srCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fbm = sampleTileableFbm(sg1, 10, sg2, 28, sg3, 72, u, v);
      const strata = Math.sin((v * 5 + fbm * 0.9) * Math.PI * 2) * 0.5 + 0.5;
      const pit = fbm < 0.28 ? (0.28 - fbm) * 2.2 : 0;
      const idx = (y * size + x) * 4;
      const lum = THREE.MathUtils.clamp(212 + (fbm - 0.5) * 48 + (strata - 0.5) * 24 - pit * 65, 130, 255);
      sCImg.data[idx] = lum;
      sCImg.data[idx + 1] = THREE.MathUtils.clamp(lum * 0.99, 0, 255);
      sCImg.data[idx + 2] = THREE.MathUtils.clamp(lum * 0.97, 0, 255);
      sCImg.data[idx + 3] = 255;
      const bVal = THREE.MathUtils.clamp(128 + (fbm - 0.5) * 110 + (strata - 0.5) * 44 - pit * 95, 0, 255);
      sBImg.data[idx] = sBImg.data[idx + 1] = sBImg.data[idx + 2] = bVal;
      sBImg.data[idx + 3] = 255;
      const rVal = THREE.MathUtils.clamp(185 + (1 - fbm) * 58 + pit * 40, 140, 255);
      sRImg.data[idx] = sRImg.data[idx + 1] = sRImg.data[idx + 2] = rVal;
      sRImg.data[idx + 3] = 255;
    }
  }
  sCtx.putImageData(sCImg, 0, 0);
  sbCtx.putImageData(sBImg, 0, 0);
  srCtx.putImageData(sRImg, 0, 0);
  const woodC = document.createElement("canvas");
  woodC.width = woodC.height = size;
  const wCtx = woodC.getContext("2d");
  const woodB = document.createElement("canvas");
  woodB.width = woodB.height = size;
  const wbCtx = woodB.getContext("2d");
  const woodR = document.createElement("canvas");
  woodR.width = woodR.height = size;
  const wrCtx = woodR.getContext("2d");
  const wg1 = createValueNoiseGrid(8, 6101);
  const wg2 = createValueNoiseGrid(24, 6203);
  const wg3 = createValueNoiseGrid(64, 6311);
  const wCImg = wCtx.createImageData(size, size);
  const wBImg = wbCtx.createImageData(size, size);
  const wRImg = wrCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = sampleTileableFbm(wg1, 8, wg2, 24, wg3, 64, u, v * 0.25);
      const fiber = Math.sin((u * 14 + warp * 2.6) * Math.PI * 2) * 0.5 + 0.5;
      const plankSeam = Math.min(x % 64, 64 - x % 64) < 2 ? 1 : 0;
      const idx = (y * size + x) * 4;
      const lum = plankSeam ? 145 : THREE.MathUtils.clamp(216 + (fiber - 0.5) * 42 + (warp - 0.5) * 26, 155, 255);
      wCImg.data[idx] = lum;
      wCImg.data[idx + 1] = THREE.MathUtils.clamp(lum * 0.97, 0, 255);
      wCImg.data[idx + 2] = THREE.MathUtils.clamp(lum * 0.93, 0, 255);
      wCImg.data[idx + 3] = 255;
      const bVal = plankSeam ? 45 : THREE.MathUtils.clamp(128 + (fiber - 0.5) * 86, 0, 255);
      wBImg.data[idx] = wBImg.data[idx + 1] = wBImg.data[idx + 2] = bVal;
      wBImg.data[idx + 3] = 255;
      const rVal = plankSeam ? 242 : THREE.MathUtils.clamp(192 + (1 - fiber) * 48, 150, 250);
      wRImg.data[idx] = wRImg.data[idx + 1] = wRImg.data[idx + 2] = rVal;
      wRImg.data[idx + 3] = 255;
    }
  }
  wCtx.putImageData(wCImg, 0, 0);
  wbCtx.putImageData(wBImg, 0, 0);
  wrCtx.putImageData(wRImg, 0, 0);
  const metalB = document.createElement("canvas");
  metalB.width = metalB.height = size;
  const mbCtx = metalB.getContext("2d");
  const metalR = document.createElement("canvas");
  metalR.width = metalR.height = size;
  const mrCtx = metalR.getContext("2d");
  const mg1 = createValueNoiseGrid(12, 7109);
  const mg2 = createValueNoiseGrid(40, 7211);
  const mg3 = createValueNoiseGrid(96, 7307);
  const mBImg = mbCtx.createImageData(size, size);
  const mRImg = mrCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const brush = sampleTileableNoise(mg3, 96, u * 0.35, v * 3.2);
      const patina = sampleTileableFbm(mg1, 12, mg2, 40, mg3, 96, u, v);
      const idx = (y * size + x) * 4;
      const bVal = THREE.MathUtils.clamp(128 + (brush - 0.5) * 46 + (patina - 0.5) * 58, 0, 255);
      mBImg.data[idx] = mBImg.data[idx + 1] = mBImg.data[idx + 2] = bVal;
      mBImg.data[idx + 3] = 255;
      const rVal = THREE.MathUtils.clamp(78 + patina * 88 + (1 - brush) * 28, 50, 210);
      mRImg.data[idx] = mRImg.data[idx + 1] = mRImg.data[idx + 2] = rVal;
      mRImg.data[idx + 3] = 255;
    }
  }
  mbCtx.putImageData(mBImg, 0, 0);
  mrCtx.putImageData(mRImg, 0, 0);
  const snowC = document.createElement("canvas");
  snowC.width = snowC.height = size;
  const snCtx = snowC.getContext("2d");
  const snowB = document.createElement("canvas");
  snowB.width = snowB.height = size;
  const snbCtx = snowB.getContext("2d");
  const snowR = document.createElement("canvas");
  snowR.width = snowR.height = size;
  const snrCtx = snowR.getContext("2d");
  const sng1 = createValueNoiseGrid(10, 8101);
  const sng2 = createValueNoiseGrid(30, 8219);
  const sng3 = createValueNoiseGrid(80, 8317);
  const snCImg = snCtx.createImageData(size, size);
  const snBImg = snbCtx.createImageData(size, size);
  const snRImg = snrCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fbm = sampleTileableFbm(sng1, 10, sng2, 30, sng3, 80, u, v);
      const drift = Math.sin((u * 3 + v * 1.5 + fbm * 0.9) * Math.PI * 2) * 0.5 + 0.5;
      const sparkle = fbm > 0.72 ? 22 : 0;
      const idx = (y * size + x) * 4;
      const lum = THREE.MathUtils.clamp(226 + (drift - 0.5) * 22 + (fbm - 0.5) * 18 + sparkle, 192, 255);
      snCImg.data[idx] = THREE.MathUtils.clamp(lum * 0.97, 0, 255);
      snCImg.data[idx + 1] = THREE.MathUtils.clamp(lum * 0.99, 0, 255);
      snCImg.data[idx + 2] = lum;
      snCImg.data[idx + 3] = 255;
      const bVal = THREE.MathUtils.clamp(128 + (drift - 0.5) * 72 + (fbm - 0.5) * 58, 0, 255);
      snBImg.data[idx] = snBImg.data[idx + 1] = snBImg.data[idx + 2] = bVal;
      snBImg.data[idx + 3] = 255;
      const rVal = THREE.MathUtils.clamp(112 + (1 - drift) * 64 - sparkle * 1.5, 45, 225);
      snRImg.data[idx] = snRImg.data[idx + 1] = snRImg.data[idx + 2] = rVal;
      snRImg.data[idx + 3] = 255;
    }
  }
  snCtx.putImageData(snCImg, 0, 0);
  snbCtx.putImageData(snBImg, 0, 0);
  snrCtx.putImageData(snRImg, 0, 0);
  const stone = {
    map: configureTexture(stoneC, 2, 2, maxAnisotropy, true),
    bumpMap: configureTexture(stoneB, 2, 2, maxAnisotropy, false),
    roughnessMap: configureTexture(stoneR, 2, 2, maxAnisotropy, false)
  };
  const wood = {
    map: configureTexture(woodC, 2, 2, maxAnisotropy, true),
    bumpMap: configureTexture(woodB, 2, 2, maxAnisotropy, false),
    roughnessMap: configureTexture(woodR, 2, 2, maxAnisotropy, false)
  };
  const metal = {
    bumpMap: configureTexture(metalB, 2, 2, maxAnisotropy, false),
    roughnessMap: configureTexture(metalR, 2, 2, maxAnisotropy, false)
  };
  const snowIce = {
    map: configureTexture(snowC, 2, 2, maxAnisotropy, true),
    bumpMap: configureTexture(snowB, 2, 2, maxAnisotropy, false),
    roughnessMap: configureTexture(snowR, 2, 2, maxAnisotropy, false)
  };
  return {
    stone,
    wood,
    metal,
    snowIce,
    dispose: () => {
      stone.map.dispose();
      stone.bumpMap.dispose();
      stone.roughnessMap.dispose();
      wood.map.dispose();
      wood.bumpMap.dispose();
      wood.roughnessMap.dispose();
      metal.bumpMap.dispose();
      metal.roughnessMap.dispose();
      snowIce.map.dispose();
      snowIce.bumpMap.dispose();
      snowIce.roughnessMap.dispose();
    }
  };
}
function createRealisticSkinPBRSet(maxAnisotropy) {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  for (const c of [colorCanvas, bumpCanvas, roughCanvas]) {
    c.width = size;
    c.height = size;
  }
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const gBroad = createValueNoiseGrid(10, 6101);
  const gMid = createValueNoiseGrid(28, 6109);
  const gFine = createValueNoiseGrid(72, 6113);
  const gPores = createValueNoiseGrid(128, 6121);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const undertone = sampleTileableFbm(gBroad, 10, gMid, 28, gFine, 72, u, v);
      const pore = sampleTileableNoise(gPores, 128, u, v);
      const microCrease = Math.sin((u * 14 + undertone * 0.45) * Math.PI * 2) * Math.cos((v * 14 - undertone * 0.35) * Math.PI * 2);
      const poreIndent = pore < 0.24 ? (0.24 - pore) / 0.24 : 0;
      const warmFlush = (undertone - 0.5) * 12;
      const rCol = THREE.MathUtils.clamp(249 + warmFlush * 0.6 - poreIndent * 10, 218, 255);
      const gCol = THREE.MathUtils.clamp(242 - Math.abs(warmFlush) * 0.35 - poreIndent * 12, 210, 254);
      const bCol = THREE.MathUtils.clamp(238 - warmFlush * 0.55 - poreIndent * 11, 206, 252);
      cImg.data[idx] = rCol;
      cImg.data[idx + 1] = gCol;
      cImg.data[idx + 2] = bCol;
      cImg.data[idx + 3] = 255;
      const bumpH = THREE.MathUtils.clamp(
        134 + (undertone - 0.5) * 28 + microCrease * 12 - poreIndent * 64,
        24,
        240
      );
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bumpH;
      bImg.data[idx + 3] = 255;
      const roughVal = THREE.MathUtils.clamp(
        128 + (0.5 - undertone) * 26 + poreIndent * 28 - microCrease * 6,
        104,
        166
      );
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  const map = configureTexture(colorCanvas, 3, 3, maxAnisotropy, true);
  const bumpMap = configureTexture(bumpCanvas, 5, 5, maxAnisotropy, false);
  const roughnessMap = configureTexture(roughCanvas, 4, 4, maxAnisotropy, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    }
  };
}
function createGarmentPBRSet(maxAnisotropy) {
  const size = 256;
  const makeCanvas = () => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    return c;
  };
  const kC = makeCanvas(), kB = makeCanvas(), kR = makeCanvas();
  const kcCtx = kC.getContext("2d"), kbCtx = kB.getContext("2d"), krCtx = kR.getContext("2d");
  const kCImg = kcCtx.createImageData(size, size);
  const kBImg = kbCtx.createImageData(size, size);
  const kRImg = krCtx.createImageData(size, size);
  const tC = makeCanvas(), tB = makeCanvas(), tR = makeCanvas();
  const tcCtx = tC.getContext("2d"), tbCtx = tB.getContext("2d"), trCtx = tR.getContext("2d");
  const tCImg = tcCtx.createImageData(size, size);
  const tBImg = tbCtx.createImageData(size, size);
  const tRImg = trCtx.createImageData(size, size);
  const rB = makeCanvas(), rR = makeCanvas();
  const rbCtx = rB.getContext("2d"), rrCtx = rR.getContext("2d");
  const rBImg = rbCtx.createImageData(size, size);
  const rRImg = rrCtx.createImageData(size, size);
  const gCloth = createValueNoiseGrid(20, 8111);
  const gThread = createValueNoiseGrid(64, 8117);
  const gDrape = createValueNoiseGrid(8, 8191);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const slub = sampleTileableFbm(gCloth, 20, gThread, 64, gThread, 64, u, v);
      const drapeShade = sampleTileableNoise(gDrape, 8, u, v * 0.5);
      const softFold = (drapeShade - 0.5) * 14;
      const ribX = Math.sin(u * 52 * Math.PI * 2);
      const rowY = Math.sin((v * 58 + Math.abs(ribX) * 0.25) * Math.PI * 2);
      const knitHeight = ribX * 0.5 + rowY * 0.5;
      const kLum = THREE.MathUtils.clamp(242 + (slub - 0.5) * 18 + knitHeight * 10 + softFold * 0.65, 206, 255);
      kCImg.data[idx] = kCImg.data[idx + 1] = kCImg.data[idx + 2] = kLum;
      kCImg.data[idx + 3] = 255;
      const kBump = THREE.MathUtils.clamp(128 + knitHeight * 48 + (slub - 0.5) * 30, 16, 240);
      kBImg.data[idx] = kBImg.data[idx + 1] = kBImg.data[idx + 2] = kBump;
      kBImg.data[idx + 3] = 255;
      const kRough = THREE.MathUtils.clamp(212 + (0.5 - knitHeight) * 20 + (slub - 0.5) * 16, 174, 245);
      kRImg.data[idx] = kRImg.data[idx + 1] = kRImg.data[idx + 2] = kRough;
      kRImg.data[idx + 3] = 255;
      const diag = Math.sin((u * 44 + v * 44) * Math.PI * 2);
      const cross = Math.sin((u * 88 - v * 30) * Math.PI * 2) * 0.38;
      const twillHeight = diag * 0.72 + cross;
      const tLum = THREE.MathUtils.clamp(238 + (slub - 0.5) * 20 + twillHeight * 14 + softFold * 0.7, 198, 255);
      tCImg.data[idx] = tCImg.data[idx + 1] = tCImg.data[idx + 2] = tLum;
      tCImg.data[idx + 3] = 255;
      const tBump = THREE.MathUtils.clamp(128 + twillHeight * 58 + (slub - 0.5) * 28, 16, 242);
      tBImg.data[idx] = tBImg.data[idx + 1] = tBImg.data[idx + 2] = tBump;
      tBImg.data[idx + 3] = 255;
      const tRough = THREE.MathUtils.clamp(202 - diag * 18 + (slub - 0.5) * 18, 164, 240);
      tRImg.data[idx] = tRImg.data[idx + 1] = tRImg.data[idx + 2] = tRough;
      tRImg.data[idx + 3] = 255;
      const gridCell = 16;
      const gx = x % gridCell;
      const gy = y % gridCell;
      const isRipThread = gx === 0 || gy === 0 || gx === 1 || gy === 1;
      const weaveSub = Math.sin(u * 96 * Math.PI * 2) * Math.cos(v * 96 * Math.PI * 2);
      const ripBump = THREE.MathUtils.clamp(
        122 + (isRipThread ? 52 : 0) + weaveSub * 16 + (slub - 0.5) * 16,
        24,
        238
      );
      rBImg.data[idx] = rBImg.data[idx + 1] = rBImg.data[idx + 2] = ripBump;
      rBImg.data[idx + 3] = 255;
      const ripRough = THREE.MathUtils.clamp(
        100 + (isRipThread ? 28 : 0) + (slub - 0.5) * 20,
        70,
        158
      );
      rRImg.data[idx] = rRImg.data[idx + 1] = rRImg.data[idx + 2] = ripRough;
      rRImg.data[idx + 3] = 255;
    }
  }
  kcCtx.putImageData(kCImg, 0, 0);
  kbCtx.putImageData(kBImg, 0, 0);
  krCtx.putImageData(kRImg, 0, 0);
  tcCtx.putImageData(tCImg, 0, 0);
  tbCtx.putImageData(tBImg, 0, 0);
  trCtx.putImageData(tRImg, 0, 0);
  rbCtx.putImageData(rBImg, 0, 0);
  rrCtx.putImageData(rRImg, 0, 0);
  const knit = {
    map: configureTexture(kC, 4, 4, maxAnisotropy, true),
    bumpMap: configureTexture(kB, 5, 5, maxAnisotropy, false),
    roughnessMap: configureTexture(kR, 5, 5, maxAnisotropy, false)
  };
  const twill = {
    map: configureTexture(tC, 5, 5, maxAnisotropy, true),
    bumpMap: configureTexture(tB, 6, 6, maxAnisotropy, false),
    roughnessMap: configureTexture(tR, 6, 6, maxAnisotropy, false)
  };
  const ripstop = {
    bumpMap: configureTexture(rB, 6, 6, maxAnisotropy, false),
    roughnessMap: configureTexture(rR, 6, 6, maxAnisotropy, false)
  };
  return {
    knit,
    twill,
    ripstop,
    dispose: () => {
      knit.map.dispose();
      knit.bumpMap.dispose();
      knit.roughnessMap.dispose();
      twill.map.dispose();
      twill.bumpMap.dispose();
      twill.roughnessMap.dispose();
      ripstop.bumpMap.dispose();
      ripstop.roughnessMap.dispose();
    }
  };
}
function createSkinShadeTexture(maxAnisotropy) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f8f2ee";
  ctx.fillRect(0, 0, size, size);
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  let seed = 7717;
  for (let i = 0; i < data.length; i += 4) {
    seed = seed * 1664525 + 1013904223 >>> 0;
    const n = ((seed & 255) / 255 - 0.5) * 6;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n * 0.9));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n * 0.85));
  }
  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.48);
  grad.addColorStop(0, "rgba(6, 8, 12, 0.72)");
  grad.addColorStop(0.45, "rgba(8, 10, 14, 0.35)");
  grad.addColorStop(1, "rgba(8, 10, 14, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
function createFabricTexture(maxAnisotropy) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#2d3746";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
function createCottonWeaveTexture(maxAnisotropy, baseColorHex, grainStrength = 7) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, size, size);
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  let seed = 4242;
  for (let i = 0; i < data.length; i += 4) {
    seed = seed * 1664525 + 1013904223 >>> 0;
    const n = ((seed & 255) / 255 - 0.5) * grainStrength;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  for (let y = 0; y < size; y += 3) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = "rgba(0, 0, 0, 0.045)";
  for (let x = 0; x < size; x += 3) {
    ctx.fillRect(x, 0, 1, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
export {
  createArenaThemeFloorPBRSet,
  createArenaThemeFloorTexture,
  createContactShadowTexture,
  createCottonWeaveTexture,
  createEnvironmentPropTextureSet,
  createFabricTexture,
  createGarmentPBRSet,
  createRealisticSkinPBRSet,
  createSkinShadeTexture,
  createStudioFloorTexture
};
