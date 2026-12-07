function getAndroidBridge() {
  if (typeof window === "undefined") return void 0;
  return window.AndroidBridge;
}
function hasAndroidBridge() {
  return Boolean(getAndroidBridge());
}
const GameStateStorage = {
  get(key, fallback = "") {
    try {
      const bridge = getAndroidBridge();
      const nativeVal = bridge?.getState?.(key);
      if (nativeVal !== void 0 && nativeVal !== null && nativeVal !== "") {
        return nativeVal;
      }
      return window.localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    const strVal = String(value);
    try {
      window.localStorage.setItem(key, strVal);
    } catch {
    }
    try {
      getAndroidBridge()?.setState?.(key, strVal);
    } catch {
    }
  },
  getRecommendedGraphicsTier() {
    const saved = this.get("kinesis_gfx", "");
    if (saved === "low" || saved === "medium" || saved === "high") {
      return saved;
    }
    try {
      const nativeTier = getAndroidBridge()?.getRecommendedGraphicsTier?.();
      if (nativeTier === "low" || nativeTier === "medium" || nativeTier === "high") {
        return nativeTier;
      }
      if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) {
        return "medium";
      }
    } catch {
    }
    return "medium";
  }
};
if (typeof window !== "undefined") {
  window.KinesisStorage = GameStateStorage;
}
export {
  GameStateStorage,
  getAndroidBridge,
  hasAndroidBridge
};
