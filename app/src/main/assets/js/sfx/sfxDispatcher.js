import { GameStateStorage } from "../storage/gameStateStorage.js";
let soundEnabledState = (() => {
  const saved = GameStateStorage.get("elemansx_sound_on", GameStateStorage.get("kinesis_sfx_on", "1"));
  return saved !== "0" && saved !== "false";
})();
function isSoundEnabled() {
  return soundEnabledState;
}
function setSoundEnabled(enabled) {
  soundEnabledState = enabled;
  GameStateStorage.set("elemansx_sound_on", enabled ? "1" : "0");
  GameStateStorage.set("kinesis_sfx_on", enabled ? "1" : "0");
}
function emitKinesisSfx(eventName, slot, element, intensity = 1) {
  if (!soundEnabledState) return;
  const clampedIntensity = Math.max(0, Math.min(2, Number.isFinite(intensity) ? intensity : 1));
  if (typeof window !== "undefined") {
    window.KinesisSfx?.(eventName, {
      slot,
      element,
      intensity: clampedIntensity
    });
  }
}
export {
  emitKinesisSfx,
  isSoundEnabled,
  setSoundEnabled
};
