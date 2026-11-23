/**
 * Unified offline state storage helper.
 * Reads/writes browser localStorage AND mirrors to native SharedPreferences via AndroidBridge.
 */
export const GameStateStorage = {
  get(key, fallback = "") {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getState === "function") {
        const nativeVal = window.AndroidBridge.getState(key);
        if (nativeVal) return nativeVal;
      }
      return window.localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore WebView storage quota/restriction errors
    }
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.setState === "function") {
        window.AndroidBridge.setState(key, String(value));
      }
    } catch {
      // Ignore bridge errors in desktop browsers
    }
  },

  getRecommendedGraphicsTier() {
    const saved = this.get("kinesis_gfx", "");
    if (saved === "low" || saved === "medium" || saved === "high") return saved;
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getRecommendedGraphicsTier === "function") {
        return window.AndroidBridge.getRecommendedGraphicsTier();
      }
    } catch {
      // Ignore bridge errors
    }
    return "medium";
  }
};

window.KinesisStorage = GameStateStorage;

================================================================================
