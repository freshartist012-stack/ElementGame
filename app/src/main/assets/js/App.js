import { Fragment, jsx, jsxs } from "../vendor/react-jsx-runtime.js";
import {
  Camera,
  Download,
  Droplets,
  Flame,
  Infinity as InfinityIcon,
  Maximize2,
  Minimize2,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Swords,
  Trophy,
  User,
  Wind
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "../vendor/react.js";
import { GamingHud } from "./components/GamingHud.js";
import { Viewport3D } from "./components/Viewport3D.js";
import { getMaxChargeHoldSeconds } from "./three/combatPhysics.js";
import { getAttackDuration } from "./three/poses.js";
const IS_OFFLINE_BUILD = true;
const ELEMENT_META = [
  {
    id: "earth",
    label: "Earth",
    activeCls: "bg-[#e2865f] text-[#14171d]",
    ringCls: "focus-visible:ring-[#e2865f]",
    barCls: "bg-[#e2865f]"
  },
  {
    id: "fire",
    label: "Fire",
    activeCls: "bg-[#ff6a2b] text-[#14171d]",
    ringCls: "focus-visible:ring-[#ff6a2b]",
    barCls: "bg-[#ff6a2b]"
  },
  {
    id: "air",
    label: "Air",
    activeCls: "bg-[#68daf7] text-[#14171d]",
    ringCls: "focus-visible:ring-[#68daf7]",
    barCls: "bg-[#68daf7]"
  },
  {
    id: "water",
    label: "Water",
    activeCls: "bg-[#38bdf8] text-[#0c192c]",
    ringCls: "focus-visible:ring-[#38bdf8]",
    barCls: "bg-[#38bdf8]"
  }
];
function ElementIcon({ el, className }) {
  if (el === "fire") return /* @__PURE__ */ jsx(Flame, { className });
  if (el === "air") return /* @__PURE__ */ jsx(Wind, { className });
  if (el === "water") return /* @__PURE__ */ jsx(Droplets, { className });
  return /* @__PURE__ */ jsx(Mountain, { className });
}
const INITIAL_SNAPSHOT = {
  player: {
    hp: 250,
    maxHp: 250,
    energy: 120,
    maxEnergy: 120,
    element: "earth",
    charging: false,
    chargeLevel: 0,
    state: "none",
    ko: false,
    specialActive: false,
    specialCooldown: 0,
    specialInRange: false,
    trapCooldown: 0,
    trappedByElement: null,
    trapBreakProgress: 0
  },
  enemy: {
    hp: 250,
    maxHp: 250,
    energy: 120,
    maxEnergy: 120,
    element: "fire",
    charging: false,
    chargeLevel: 0,
    state: "none",
    ko: false,
    specialActive: false,
    specialCooldown: 0,
    specialInRange: false,
    trapCooldown: 0,
    trappedByElement: null,
    trapBreakProgress: 0
  },
  winner: null,
  clashText: null,
  trapCutsceneActive: false
};
const CAMERA_ANGLE_META = [
  { id: "cinematic", label: "Dynamic" },
  { id: "immersion", label: "Immersion" },
  { id: "ringside", label: "Side" },
  { id: "overhead", label: "Aerial" }
];
const ARCADE_ELEMENTS = ["earth", "fire", "air", "water"];
function getArcadeOrder(playerEl, level) {
  const others = ARCADE_ELEMENTS.filter((el) => el !== playerEl);
  const shift = (level - 1) % others.length;
  const rotated = [...others.slice(shift), ...others.slice(0, shift)];
  return [...rotated, playerEl];
}
function App() {
  const [mode, setMode] = useState("duel");
  const [cameraMode, setCameraMode] = useState("cinematic");
  const [paused, setPaused] = useState(false);
  const [element, setElement] = useState("earth");
  const [enemyElement, setEnemyElement] = useState("fire");
  const [analogStick, setAnalogStick] = useState({ x: 0, y: 0 });
  const [displayAnalog, setDisplayAnalog] = useState({ x: 0, y: 0 });
  const [dodgeCommand, setDodgeCommand] = useState(null);
  const [rideMode, setRideMode] = useState("none");
  const [jumpTrigger, setJumpTrigger] = useState(0);
  const [ascendHeld, setAscendHeld] = useState(false);
  const [descendHeld, setDescendHeld] = useState(false);
  const [chargeBeginCommand, setChargeBeginCommand] = useState(null);
  const [attackCommand, setAttackCommand] = useState(null);
  const [meleeCommand, setMeleeCommand] = useState(null);
  const [specialCommand, setSpecialCommand] = useState(null);
  const [trapCommand, setTrapCommand] = useState(null);
  const [activeAttackHighlight, setActiveAttackHighlight] = useState(null);
  const [graphicsQuality, setGraphicsQuality] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_gfx") || window.localStorage.getItem("kinesis_gfx");
      if (saved === "low" || saved === "medium" || saved === "high") return saved;
      if (window.matchMedia?.("(pointer: coarse)").matches) return "medium";
    } catch {
    }
    return "high";
  });
  const [meleeVisual, setMeleeVisual] = useState({
    kind: null,
    step: 0
  });
  const [chargeVisual, setChargeVisual] = useState({
    type: null,
    level: 0
  });
  const [duelSnapshot, setDuelSnapshot] = useState(INITIAL_SNAPSHOT);
  const [arcadeLevel, setArcadeLevel] = useState(1);
  const [arcadeBout, setArcadeBout] = useState(0);
  const [resetNonce, setResetNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const [exportingAndroid, setExportingAndroid] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const attackTimerRef = useRef(null);
  const chargeHoldRef = useRef(null);
  const rHoldTimerRef = useRef(null);
  const rTriggeredSpecialRef = useRef(false);
  const elementRef = useRef(element);
  elementRef.current = element;
  const rideModeRef = useRef(rideMode);
  rideModeRef.current = rideMode;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const canFullscreen = typeof document !== "undefined" && typeof document.documentElement?.requestFullscreen === "function";
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);
  const clearTransientInputs = useCallback(() => {
    chargeHoldRef.current = null;
    setChargeBeginCommand((prev) => ({
      type: null,
      nonce: (prev?.nonce ?? 0) + 1
    }));
    setAnalogStick({ x: 0, y: 0 });
    setDisplayAnalog({ x: 0, y: 0 });
    setAscendHeld(false);
    setDescendHeld(false);
  }, []);
  const togglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      if (next) {
        clearTransientInputs();
      }
      return next;
    });
  }, [clearTransientInputs]);
  useEffect(() => {
    const onHostTogglePause = () => togglePause();
    window.addEventListener("kinesis:toggle-pause", onHostTogglePause);
    return () => window.removeEventListener("kinesis:toggle-pause", onHostTogglePause);
  }, [togglePause]);
  useEffect(() => {
    const onMpStart = (e) => {
      const d = e.detail || {};
      if (d.me) setElement(d.me);
      if (d.them) setEnemyElement(d.them);
      setMode("duel");
      setPaused(false);
      setRideMode("none");
      setAscendHeld(false);
      setDescendHeld(false);
      setDuelSnapshot((prev) => ({ ...prev, winner: null, koPhaseActive: false, koWinner: null }));
      setResetNonce((n) => n + 1);
    };
    window.addEventListener("kinesis:mp-start", onMpStart);
    return () => window.removeEventListener("kinesis:mp-start", onMpStart);
  }, []);
  const highlightAttack = useCallback((type) => {
    const el = elementRef.current;
    if (rideModeRef.current === "normal" && (el === "earth" && (type === "leg1" || type === "leg2") || (el === "fire" || el === "water") && type === "leg2")) {
      setRideMode("none");
    }
    setActiveAttackHighlight(type);
    if (attackTimerRef.current !== null) {
      window.clearTimeout(attackTimerRef.current);
    }
    attackTimerRef.current = window.setTimeout(() => {
      setActiveAttackHighlight(null);
      attackTimerRef.current = null;
    }, getAttackDuration(el, type) * 1e3);
  }, []);
  useEffect(() => {
    return () => {
      if (attackTimerRef.current !== null) {
        window.clearTimeout(attackTimerRef.current);
      }
      if (rHoldTimerRef.current !== null) {
        window.clearTimeout(rHoldTimerRef.current);
      }
    };
  }, []);
  const handleRideTap = useCallback(() => {
    setRideMode((prev) => prev === "none" ? "normal" : "none");
    setAscendHeld(false);
    setDescendHeld(false);
  }, []);
  const handleRideSpecial = useCallback(() => {
    setRideMode("special");
    setAscendHeld(false);
    setDescendHeld(false);
  }, []);
  const handleSpecial = useCallback(() => {
    if (pausedRef.current || elementRef.current === "air") return;
    setSpecialCommand((prev) => ({
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleTrap = useCallback(() => {
    if (pausedRef.current) return;
    setTrapCommand((prev) => ({
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleMelee = useCallback((kind) => {
    if (pausedRef.current) return;
    setMeleeCommand((prev) => ({
      kind,
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleMeleeVisual = useCallback((kind, step) => {
    setMeleeVisual((prev) => {
      if (prev.kind === kind && prev.step === step) return prev;
      return { kind, step };
    });
  }, []);
  const handleCycleCamera = useCallback(() => {
    setCameraMode((prev) => {
      const idx = CAMERA_ANGLE_META.findIndex((c) => c.id === prev);
      return CAMERA_ANGLE_META[(idx + 1) % CAMERA_ANGLE_META.length].id;
    });
  }, []);
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.repeat) return;
      if (e.code === "KeyP" || e.code === "Escape") {
        togglePause();
        return;
      }
      if (e.code === "KeyT") {
        handleCycleCamera();
        return;
      }
      if (pausedRef.current) return;
      if (e.code === "KeyG") {
        handleSpecial();
      } else if (e.code === "KeyB") {
        handleTrap();
      } else if (e.code === "KeyJ" || e.code === "KeyU") {
        handleMelee("punch");
      } else if (e.code === "KeyK" || e.code === "KeyI") {
        handleMelee("kick");
      } else if (e.code === "KeyR") {
        rTriggeredSpecialRef.current = false;
        if (rHoldTimerRef.current !== null) {
          window.clearTimeout(rHoldTimerRef.current);
        }
        rHoldTimerRef.current = window.setTimeout(() => {
          rHoldTimerRef.current = null;
          rTriggeredSpecialRef.current = true;
          handleRideSpecial();
        }, 340);
      } else if (e.code === "Digit1") {
        setElement("earth");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (e.code === "Digit2") {
        setElement("fire");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (e.code === "Digit3") {
        setElement("air");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (e.code === "Digit4") {
        setElement("water");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      }
    };
    const onKeyUp = (e) => {
      if (e.code !== "KeyR") return;
      if (rHoldTimerRef.current !== null) {
        window.clearTimeout(rHoldTimerRef.current);
        rHoldTimerRef.current = null;
      }
      if (!rTriggeredSpecialRef.current && !pausedRef.current) {
        handleRideTap();
      }
      rTriggeredSpecialRef.current = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [handleCycleCamera, handleMelee, handleRideSpecial, handleRideTap, handleSpecial, handleTrap, togglePause]);
  const handleSelectElement = useCallback((next) => {
    setElement(next);
    setRideMode("none");
    setAscendHeld(false);
    setDescendHeld(false);
    setActiveAttackHighlight(null);
  }, []);
  const handleSelectEnemyElement = useCallback((next) => {
    setEnemyElement(next);
    setPaused(false);
    setRideMode("none");
    setAscendHeld(false);
    setDescendHeld(false);
    setResetNonce((n) => n + 1);
  }, []);
  const handleSelectMode = useCallback((nextMode) => {
    setMode(nextMode);
    setPaused(false);
    setRideMode("none");
    setAscendHeld(false);
    setDescendHeld(false);
    setActiveAttackHighlight(null);
    if (nextMode === "arcade") {
      setArcadeLevel(1);
      setArcadeBout(0);
    }
    setDuelSnapshot(INITIAL_SNAPSHOT);
  }, []);
  const handleAnalogChange = useCallback((vec) => {
    setAnalogStick(vec);
    setDisplayAnalog(vec);
  }, []);
  const handleCombinedAnalogChange = useCallback((vec) => {
    setDisplayAnalog(vec);
  }, []);
  const handleAttackChargeStart = useCallback((type) => {
    if (pausedRef.current) return;
    chargeHoldRef.current = { type, startMs: performance.now() };
    setChargeBeginCommand((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleAttackRelease = useCallback(
    (type, cancel = false) => {
      const held = chargeHoldRef.current;
      chargeHoldRef.current = null;
      setChargeBeginCommand((prev) => ({
        type: null,
        nonce: (prev?.nonce ?? 0) + 1
      }));
      if (cancel || pausedRef.current) return;
      const heldSec = held && held.type === type ? (performance.now() - held.startMs) / 1e3 : 0;
      const maxHold = getMaxChargeHoldSeconds(elementRef.current, type);
      const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / maxHold);
      setAttackCommand((prev) => ({
        type,
        charge,
        nonce: (prev?.nonce ?? 0) + 1
      }));
      highlightAttack(type);
    },
    [highlightAttack]
  );
  const handleChargeVisual = useCallback((type, level) => {
    setChargeVisual((prev) => {
      if (prev.type === type && Math.abs(prev.level - level) < 0.025) return prev;
      return { type, level };
    });
  }, []);
  const handleDodge = useCallback((dir) => {
    if (pausedRef.current) return;
    setDodgeCommand((prev) => ({
      dir,
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleJump = useCallback(() => {
    if (pausedRef.current) return;
    setJumpTrigger((j) => j + 1);
  }, []);
  const handleReset = useCallback(() => {
    clearTransientInputs();
    setPaused(false);
    setDodgeCommand(null);
    setRideMode("none");
    setActiveAttackHighlight(null);
    setDuelSnapshot((prev) => ({
      ...prev,
      winner: null,
      koPhaseActive: false,
      koWinner: null
    }));
    setResetNonce((n) => n + 1);
  }, [clearTransientInputs]);
  const handleRestartArcade = useCallback(() => {
    clearTransientInputs();
    setPaused(false);
    setDodgeCommand(null);
    setRideMode("none");
    setActiveAttackHighlight(null);
    setArcadeLevel(1);
    setArcadeBout(0);
    setDuelSnapshot(INITIAL_SNAPSHOT);
    setResetNonce((n) => n + 1);
  }, [clearTransientInputs]);
  const handleAdvanceArcade = useCallback(() => {
    clearTransientInputs();
    setPaused(false);
    setDodgeCommand(null);
    setRideMode("none");
    setActiveAttackHighlight(null);
    if (arcadeBout < 3) {
      setArcadeBout((b) => b + 1);
    } else {
      setArcadeLevel((lvl) => lvl + 1);
      setArcadeBout(0);
    }
    setDuelSnapshot(INITIAL_SNAPSHOT);
    setResetNonce((n) => n + 1);
  }, [arcadeBout, clearTransientInputs]);
  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
    }
  }, []);
  const handleChangeGraphicsQuality = useCallback((q) => {
    setGraphicsQuality(q);
    try {
      window.localStorage.setItem("kinesis_gfx", q);
      window.AndroidBridge?.setState?.("kinesis_gfx", q);
    } catch {
    }
  }, []);
  const handleDownloadOfflineHtml = useCallback(async () => {
    if (IS_OFFLINE_BUILD || downloadingOffline) return;
    setDownloadingOffline(true);
    setDownloadError(null);
    try {
      const response = await fetch("./offline-arena.html", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Build failed (${response.status})`);
      }
      const htmlText = await response.text();
      if (!htmlText.includes("<script")) {
        throw new Error("Offline HTML bundle is incomplete.");
      }
      const blob = new Blob([htmlText], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kinesis-arena-offline.html";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 15e3);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to compile offline HTML";
      setDownloadError(msg);
      window.setTimeout(() => setDownloadError(null), 4e3);
    } finally {
      setDownloadingOffline(false);
    }
  }, [downloadingOffline]);
  const handleDownloadAndroidProject = useCallback(async () => {
    if (IS_OFFLINE_BUILD || exportingAndroid) return;
    setExportingAndroid(true);
    setDownloadError(null);
    try {
      const response = await fetch("./android-project.txt", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }
      const projectText = await response.text();
      if (!projectText.includes("FILE: app/build.gradle")) {
        throw new Error("Android Gradle project export is incomplete.");
      }
      const blob = new Blob([projectText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kinesis-arena-android-gradle-project.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 15e3);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to export Android Gradle project";
      setDownloadError(msg);
      window.setTimeout(() => setDownloadError(null), 4e3);
    } finally {
      setExportingAndroid(false);
    }
  }, [exportingAndroid]);
  const arcadeOrder = getArcadeOrder(element, arcadeLevel);
  const effectiveEnemyElement = mode === "arcade" ? arcadeOrder[arcadeBout] : mode === "endless" ? duelSnapshot.enemy.element : enemyElement;
  const arcadeDifficulty = 0.9 + (arcadeLevel - 1) * 0.34 + arcadeBout * 0.14;
  const isCombatMode = mode !== "solo";
  const pBarCls = ELEMENT_META.find((m) => m.id === element)?.barCls ?? "bg-[#e2865f]";
  const eBarCls = ELEMENT_META.find((m) => m.id === effectiveEnemyElement)?.barCls ?? "bg-[#ff6a2b]";
  const e2BarCls = ELEMENT_META.find((m) => m.id === (duelSnapshot.secondaryEnemy?.element ?? "water"))?.barCls ?? "bg-[#38bdf8]";
  return /* @__PURE__ */ jsxs("main", { className: "fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[#14171d] select-none", children: [
    /* @__PURE__ */ jsx(
      Viewport3D,
      {
        mode,
        paused,
        cameraMode,
        graphicsQuality,
        element,
        enemyElement: effectiveEnemyElement,
        difficulty: mode === "arcade" ? arcadeDifficulty : 1,
        analogStick,
        rideMode,
        jumpTrigger,
        ascendHeld,
        descendHeld,
        dodgeCommand,
        chargeBeginCommand,
        attackCommand,
        meleeCommand,
        specialCommand,
        trapCommand,
        resetNonce,
        onCombinedAnalogChange: handleCombinedAnalogChange,
        onAttackTriggered: highlightAttack,
        onMeleeVisual: handleMeleeVisual,
        onChargeVisual: handleChargeVisual,
        onExitRockRide: () => {
          setRideMode("none");
          setAscendHeld(false);
          setDescendHeld(false);
        },
        onDuelSnapshot: setDuelSnapshot
      }
    ),
    /* @__PURE__ */ jsxs(
      "header",
      {
        className: "fixed z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none",
        style: {
          top: "max(6px, env(safe-area-inset-top))",
          left: "max(8px, env(safe-area-inset-left))",
          right: "max(8px, env(safe-area-inset-right))"
        },
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 pointer-events-auto", children: [
            /* @__PURE__ */ jsx("h1", { className: "hidden md:block font-display text-sm lg:text-base font-semibold tracking-tight text-[#f3f1ed]", children: "Kinesis Arena" }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                role: "group",
                "aria-label": "Game Mode",
                className: "inline-flex items-center p-0.5 rounded-lg bg-[#181c23]/[0.94] border border-white/15",
                children: [
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectMode("duel"),
                      "aria-pressed": mode === "duel",
                      className: `inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${mode === "duel" ? "bg-[#f3f1ed] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(Swords, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { children: "1v1" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectMode("arcade"),
                      "aria-pressed": mode === "arcade",
                      className: `inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${mode === "arcade" ? "bg-[#ffd166] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(Trophy, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { children: "Arcade" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectMode("endless"),
                      "aria-pressed": mode === "endless",
                      className: `inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${mode === "endless" ? "bg-[#f87171] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(InfinityIcon, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { children: "Endless" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectMode("solo"),
                      "aria-pressed": mode === "solo",
                      className: `inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${mode === "solo" ? "bg-[#f3f1ed] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(User, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { children: "Solo" })
                      ]
                    }
                  )
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-end gap-1 sm:gap-1.5 pointer-events-auto", children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                role: "group",
                "aria-label": "Your Element",
                className: "inline-flex items-center p-0.5 rounded-lg bg-[#181c23]/[0.94] border border-white/15",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#38bdf8]", children: "You" }),
                  ELEMENT_META.map((item) => /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectElement(item.id),
                      "aria-pressed": element === item.id,
                      className: `inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${item.ringCls} ${element === item.id ? item.activeCls : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { className: "hidden md:inline", children: item.label })
                      ]
                    },
                    item.id
                  ))
                ]
              }
            ),
            mode === "duel" && /* @__PURE__ */ jsxs(
              "div",
              {
                role: "group",
                "aria-label": "Enemy Element",
                className: "inline-flex items-center p-0.5 rounded-lg bg-[#181c23]/[0.94] border border-white/15",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#f87171]", children: "Vs" }),
                  ELEMENT_META.map((item) => /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSelectEnemyElement(item.id),
                      "aria-pressed": enemyElement === item.id,
                      className: `inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${item.ringCls} ${enemyElement === item.id ? item.activeCls : "text-white/70 hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { className: "hidden md:inline", children: item.label })
                      ]
                    },
                    item.id
                  ))
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleCycleCamera,
                "aria-label": `Change Camera Angle (${CAMERA_ANGLE_META.find((c) => c.id === cameraMode)?.label ?? "Dynamic"})`,
                title: "Cycle Camera Angle (T)",
                className: `inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${cameraMode === "immersion" ? "bg-[#ffd166]/[0.2] border-[#ffd166]/65 text-[#ffd166]" : cameraMode !== "cinematic" ? "bg-[#38bdf8]/[0.16] border-[#38bdf8]/45 text-[#bae6fd]" : "bg-[#181c23]/[0.94] border-white/15 text-white/85 hover:text-white hover:border-white/30"}`,
                children: [
                  /* @__PURE__ */ jsx(Camera, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { children: CAMERA_ANGLE_META.find((c) => c.id === cameraMode)?.label ?? "Dynamic" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: togglePause,
                "aria-pressed": paused,
                "aria-label": paused ? "Resume Game" : "Pause Game",
                className: `inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${paused ? "bg-[#ffd166] border-[#ffd166] text-[#14171d]" : "bg-[#181c23]/[0.94] border-white/15 text-white/85 hover:text-white hover:border-white/30"}`,
                children: [
                  paused ? /* @__PURE__ */ jsx(Play, { className: "w-3 h-3" }) : /* @__PURE__ */ jsx(Pause, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: paused ? "Resume" : "Pause" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleReset,
                "aria-label": "Reset Match",
                className: "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#181c23]/[0.94] border border-white/15 text-[11px] font-medium text-white/80 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap shrink-0",
                children: [
                  /* @__PURE__ */ jsx(RotateCcw, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden lg:inline", children: "Reset" })
                ]
              }
            ),
            canFullscreen && /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: handleToggleFullscreen,
                "aria-label": isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen",
                className: "inline-flex items-center justify-center p-1.5 rounded-lg bg-[#181c23]/[0.94] border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-colors shrink-0",
                children: isFullscreen ? /* @__PURE__ */ jsx(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsx(Maximize2, { className: "w-3.5 h-3.5" })
              }
            ),
            !IS_OFFLINE_BUILD && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: handleDownloadOfflineHtml,
                  disabled: downloadingOffline,
                  "aria-label": "Download Offline HTML",
                  className: "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#38bdf8]/[0.16] border border-[#38bdf8]/45 text-[11px] font-semibold text-[#bae6fd] hover:bg-[#38bdf8]/[0.26] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0",
                  children: [
                    /* @__PURE__ */ jsx(Download, { className: "w-3 h-3" }),
                    /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: downloadingOffline ? "Compiling..." : "Offline HTML" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: handleDownloadAndroidProject,
                  disabled: exportingAndroid,
                  "aria-label": "Export Android Gradle Project",
                  className: "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#34d399]/[0.16] border border-[#34d399]/45 text-[11px] font-semibold text-[#a7f3d0] hover:bg-[#34d399]/[0.26] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0",
                  children: [
                    /* @__PURE__ */ jsx(Smartphone, { className: "w-3 h-3" }),
                    /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: exportingAndroid ? "Exporting..." : "Export Android" })
                  ]
                }
              )
            ] })
          ] })
        ]
      }
    ),
    !IS_OFFLINE_BUILD && downloadError && /* @__PURE__ */ jsx(
      "div",
      {
        role: "status",
        className: "fixed z-30 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#991b1b] border border-[#fca5a5]/40 text-[11px] font-medium text-white shadow-lg",
        style: { top: "calc(max(8px, env(safe-area-inset-top)) + 44px)" },
        children: downloadError
      }
    ),
    isCombatMode && /* @__PURE__ */ jsxs(
      "section",
      {
        "aria-label": "Fight Status",
        className: "fixed z-10 pointer-events-none flex items-start justify-between gap-4 sm:gap-10",
        style: {
          top: "calc(max(8px, env(safe-area-inset-top)) + 38px)",
          left: "max(12px, env(safe-area-inset-left))",
          right: "max(12px, env(safe-area-inset-right))"
        },
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex-1 max-w-[290px]", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "You · ",
                element
              ] }),
              /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: duelSnapshot.player.hp })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "h-2.5 w-full rounded-full bg-black/50 ring-1 ring-white/20 overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.65)]", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: `h-full transition-[width] duration-150 ${pBarCls}`,
                style: { width: `${duelSnapshot.player.hp / duelSnapshot.player.maxHp * 100}%` }
              }
            ) }),
            /* @__PURE__ */ jsx("div", { className: "mt-1 h-1.5 w-[84%] rounded-full bg-black/50 ring-1 ring-white/15 overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.6)]", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "h-full bg-[#38bdf8] transition-[width] duration-75",
                style: {
                  width: `${duelSnapshot.player.energy / duelSnapshot.player.maxEnergy * 100}%`
                }
              }
            ) }),
            chargeVisual.type && /* @__PURE__ */ jsxs("div", { className: "mt-1 text-[10px] font-bold tracking-wide text-[#ffd166] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
              "CHARGE ",
              Math.round(chargeVisual.level * 100),
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "hidden sm:flex flex-col items-center justify-center pt-0.5 min-w-[120px]", children: [
            mode === "arcade" ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-bold tracking-[0.18em] text-[#ffd166] uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap", children: [
                "Level ",
                arcadeLevel,
                " · Fight ",
                arcadeBout + 1,
                "/4"
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 flex items-center gap-1.5", children: arcadeOrder.map((elItem, i) => /* @__PURE__ */ jsx(
                "span",
                {
                  title: elItem,
                  className: `inline-flex items-center justify-center transition-opacity ${i < arcadeBout ? "opacity-30 line-through text-white" : i === arcadeBout ? "text-[#ffd166] scale-110" : "text-white/55"}`,
                  children: /* @__PURE__ */ jsx(ElementIcon, { el: elItem, className: "w-3 h-3" })
                },
                elItem
              )) })
            ] }) : mode === "endless" ? /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-bold tracking-[0.18em] text-[#fca5a5] uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap tabular-nums", children: [
              "Wave ",
              duelSnapshot.endlessWave ?? 1,
              " · KOs ",
              duelSnapshot.endlessKills ?? 0,
              duelSnapshot.endlessDualWave ? " · 2v1" : ""
            ] }) : /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold tracking-[0.22em] text-white/50 uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]", children: "VS" }),
            duelSnapshot.clashText && !duelSnapshot.koPhaseActive && /* @__PURE__ */ jsx("span", { className: "mt-1 text-[11px] font-extrabold tracking-wide text-[#ffd166] whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]", children: duelSnapshot.clashText })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 max-w-[290px] flex flex-col items-end", children: [
            /* @__PURE__ */ jsxs("div", { className: "w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
              /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: duelSnapshot.enemy.hp }),
              /* @__PURE__ */ jsxs("span", { children: [
                mode === "endless" && duelSnapshot.secondaryEnemy ? "CPU 1" : "CPU",
                " · ",
                effectiveEnemyElement
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "h-2.5 w-full rounded-full bg-black/50 ring-1 ring-white/20 overflow-hidden flex justify-end shadow-[0_2px_6px_rgba(0,0,0,0.65)]", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: `h-full transition-[width] duration-150 ${eBarCls}`,
                style: { width: `${duelSnapshot.enemy.hp / duelSnapshot.enemy.maxHp * 100}%` }
              }
            ) }),
            /* @__PURE__ */ jsx("div", { className: "mt-1 h-1.5 w-[84%] rounded-full bg-black/50 ring-1 ring-white/15 overflow-hidden flex justify-end shadow-[0_1px_4px_rgba(0,0,0,0.6)]", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "h-full bg-[#f87171] transition-[width] duration-75",
                style: {
                  width: `${duelSnapshot.enemy.energy / duelSnapshot.enemy.maxEnergy * 100}%`
                }
              }
            ) }),
            duelSnapshot.enemy.charging && /* @__PURE__ */ jsxs("div", { className: "mt-1 text-right text-[10px] font-bold text-[#fca5a5] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
              "CPU CHARGE ",
              Math.round(duelSnapshot.enemy.chargeLevel * 100),
              "%"
            ] }),
            mode === "endless" && duelSnapshot.secondaryEnemy && !duelSnapshot.secondaryEnemy.ko && /* @__PURE__ */ jsxs("div", { className: "mt-2 w-[88%] flex flex-col items-end", children: [
              /* @__PURE__ */ jsxs("div", { className: "w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#fde68a] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
                /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: duelSnapshot.secondaryEnemy.hp }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "CPU 2 · ",
                  duelSnapshot.secondaryEnemy.element
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "h-2 w-full rounded-full bg-black/50 ring-1 ring-[#fbbf24]/35 overflow-hidden flex justify-end shadow-[0_2px_6px_rgba(0,0,0,0.65)]", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: `h-full transition-[width] duration-150 ${e2BarCls}`,
                  style: {
                    width: `${duelSnapshot.secondaryEnemy.hp / duelSnapshot.secondaryEnemy.maxHp * 100}%`
                  }
                }
              ) })
            ] })
          ] })
        ]
      }
    ),
    isCombatMode && duelSnapshot.koPhaseActive && !duelSnapshot.winner && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "status",
        className: "fixed inset-0 z-25 pointer-events-none flex flex-col items-center justify-center select-none",
        children: [
          /* @__PURE__ */ jsx("span", { className: "font-display text-6xl sm:text-7xl font-black italic tracking-[0.14em] text-[#ffd166] drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)]", children: "K.O." }),
          /* @__PURE__ */ jsx("span", { className: "mt-1 text-xs font-extrabold uppercase tracking-[0.34em] text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]", children: duelSnapshot.koWinner === "player" ? "FINISHING BLOW" : "DOWNED" })
        ]
      }
    ),
    isCombatMode && duelSnapshot.player.trappedByElement && !duelSnapshot.winner && !duelSnapshot.koPhaseActive && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "status",
        className: "fixed z-25 pointer-events-none left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 px-4 py-2 rounded-xl bg-[#14171d]/[0.92] border border-[#f87171]/60 shadow-xl",
        style: { bottom: "calc(max(14px, env(safe-area-inset-bottom)) + 150px)" },
        children: [
          /* @__PURE__ */ jsx("span", { className: "text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#fca5a5] whitespace-nowrap", children: "Tap Attack to Break Free!" }),
          /* @__PURE__ */ jsx("div", { className: "w-44 h-2 rounded-full bg-black/70 ring-1 ring-white/20 overflow-hidden", children: /* @__PURE__ */ jsx(
            "div",
            {
              className: "h-full bg-[#ffd166] transition-[width] duration-75",
              style: { width: `${Math.round((duelSnapshot.player.trapBreakProgress ?? 0) * 100)}%` }
            }
          ) })
        ]
      }
    ),
    isCombatMode && !paused && /* @__PURE__ */ jsx(
      "div",
      {
        className: "hidden lg:block fixed z-10 pointer-events-none text-[11px] text-white/45 whitespace-nowrap",
        style: {
          bottom: "max(10px, env(safe-area-inset-bottom))",
          left: "50%",
          transform: "translateX(-50%)"
        },
        children: "J/K Combos · Hold Q/E/Z/X Charge · G Special · B Trap · C/V Dodge · T Camera · Hold R Fly · P Pause"
      }
    ),
    paused && (!duelSnapshot.winner || mode === "solo") && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-xl px-6 py-5 max-w-sm w-full text-center shadow-2xl", children: [
      /* @__PURE__ */ jsx("p", { className: "text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd166]", children: "Paused" }),
      /* @__PURE__ */ jsx("h2", { className: "mt-1 font-display text-2xl font-bold text-[#f3f1ed]", children: "Arena Halted" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-xs text-white/65 leading-relaxed", children: mode === "arcade" ? `Arcade Level ${arcadeLevel} · Fight ${arcadeBout + 1}/4 vs ${effectiveEnemyElement}.` : mode === "endless" ? `Endless Survival · Wave ${duelSnapshot.endlessWave ?? 1} · ${duelSnapshot.endlessKills ?? 0} KOs.` : "Chain Punch (J) & Kick (K) combos, charge Tornado (E), hold Ride (R) to fly, or unleash Trap (B)." }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-lg bg-black/35 border border-white/10 p-3 text-left", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 mb-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold uppercase tracking-[0.14em] text-white/75", children: "Graphics Quality" }),
          /* @__PURE__ */ jsx("span", { className: "text-[10px] text-white/50", children: graphicsQuality === "low" ? "Max FPS · No Shadows" : graphicsQuality === "medium" ? "Balanced Mobile" : "Full Detail & Shadows" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1.5", children: [
          { id: "low", label: "Low" },
          { id: "medium", label: "Medium" },
          { id: "high", label: "High" }
        ].map((opt) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => handleChangeGraphicsQuality(opt.id),
            className: `py-1.5 rounded-md text-xs font-semibold transition-colors ${graphicsQuality === opt.id ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
            children: opt.label
          },
          opt.id
        )) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: togglePause,
            className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#f3f1ed] text-[#14171d] text-xs font-semibold hover:bg-white transition-colors",
            children: [
              /* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsx("span", { children: "Resume Match" })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-[#f3f1ed] text-xs font-medium hover:bg-white/20 transition-colors",
            children: [
              /* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsx("span", { children: mode === "arcade" ? "Restart Stage" : mode === "endless" ? "Restart Endless" : "Restart Match" })
            ]
          }
        ),
        mode === "arcade" && /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleRestartArcade,
            className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/[0.06] border border-white/15 text-[#ffd166] text-xs font-medium hover:bg-white/[0.12] transition-colors",
            children: [
              /* @__PURE__ */ jsx(Trophy, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsx("span", { children: "Restart Arcade (Level 1)" })
            ]
          }
        ),
        !IS_OFFLINE_BUILD && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleDownloadOfflineHtml,
              disabled: downloadingOffline,
              className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/[0.07] border border-white/15 text-white/85 text-xs font-semibold hover:bg-white/[0.14] disabled:opacity-60 transition-colors",
              children: [
                /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsx("span", { children: downloadingOffline ? "Compiling Offline HTML..." : "Download Offline HTML" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleDownloadAndroidProject,
              disabled: exportingAndroid,
              className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#34d399]/[0.12] border border-[#34d399]/35 text-[#a7f3d0] text-xs font-semibold hover:bg-[#34d399]/[0.22] disabled:opacity-60 transition-colors",
              children: [
                /* @__PURE__ */ jsx(Smartphone, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsx("span", { children: exportingAndroid ? "Exporting Android Project..." : "Export Android Gradle (.txt)" })
              ]
            }
          )
        ] })
      ] })
    ] }) }),
    isCombatMode && duelSnapshot.winner && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-xl px-6 py-5 max-w-sm w-full text-center shadow-2xl", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-[0.22em] text-[#ffd166]", children: mode === "arcade" ? `Arcade · Level ${arcadeLevel} · Fight ${arcadeBout + 1}/4` : mode === "endless" ? "Endless Run Over" : "Knockout" }),
      /* @__PURE__ */ jsx("h2", { className: "mt-1 font-display text-2xl font-bold text-[#f3f1ed]", children: duelSnapshot.winner === "player" ? mode === "arcade" && arcadeBout === 3 ? `Level ${arcadeLevel} Cleared!` : "Victory!" : "Defeated" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-xs text-white/65 leading-relaxed", children: mode === "endless" ? `You survived to Wave ${duelSnapshot.endlessWave ?? 1} with ${duelSnapshot.endlessKills ?? 0} KOs.` : duelSnapshot.winner === "player" ? mode === "arcade" ? arcadeBout < 3 ? `Defeated CPU ${effectiveEnemyElement}. Next challenger awaits!` : `You beat all 4 element masters in Level ${arcadeLevel}. Level ${arcadeLevel + 1} ups the challenge!` : `Your ${element} mastery overwhelmed CPU's ${effectiveEnemyElement}.` : mode === "arcade" ? `CPU ${effectiveEnemyElement} stopped you on Level ${arcadeLevel} Fight ${arcadeBout + 1}/4. Retry this match or restart Arcade.` : `CPU ${effectiveEnemyElement} took the round. Adjust your defense or charge heavier blasts.` }),
      mode === "arcade" ? duelSnapshot.winner === "player" ? /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleAdvanceArcade,
            className: "w-full px-4 py-2.5 rounded-lg bg-[#ffd166] text-[#14171d] text-xs font-bold hover:bg-[#ffe08a] transition-colors",
            children: arcadeBout < 3 ? `Next Fight (${arcadeBout + 2}/4 · ${arcadeOrder[arcadeBout + 1]})` : `Advance to Level ${arcadeLevel + 1}`
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "w-full px-4 py-2 rounded-lg bg-white/10 text-[#f3f1ed] text-xs font-medium hover:bg-white/20 transition-colors",
            children: "Rematch Stage"
          }
        )
      ] }) : /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "w-full px-4 py-2.5 rounded-lg bg-[#f3f1ed] text-[#14171d] text-xs font-semibold hover:bg-white transition-colors",
            children: [
              "Retry Match (Level ",
              arcadeLevel,
              " · Fight ",
              arcadeBout + 1,
              "/4)"
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleRestartArcade,
            className: "w-full px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-[#ffd166] text-xs font-medium hover:bg-white/20 transition-colors",
            children: "Restart Arcade (Level 1)"
          }
        )
      ] }) : mode === "endless" ? /* @__PURE__ */ jsx("div", { className: "mt-4 flex items-center justify-center gap-2", children: /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleReset,
          className: "w-full px-4 py-2.5 rounded-lg bg-[#f3f1ed] text-[#14171d] text-xs font-semibold hover:bg-white transition-colors",
          children: "Restart Endless"
        }
      ) }) : /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center justify-center gap-2", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "px-4 py-2 rounded-lg bg-[#f3f1ed] text-[#14171d] text-xs font-semibold hover:bg-white transition-colors",
            children: "Rematch"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              const idx = ELEMENT_META.findIndex((m) => m.id === enemyElement);
              handleSelectEnemyElement(ELEMENT_META[(idx + 1) % ELEMENT_META.length].id);
            },
            className: "px-3 py-2 rounded-lg bg-white/10 text-[#f3f1ed] text-xs font-medium hover:bg-white/20 transition-colors",
            children: "Next Opponent"
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(
      GamingHud,
      {
        element,
        analogStick: displayAnalog,
        onAnalogChange: handleAnalogChange,
        onDodge: handleDodge,
        rideMode,
        onRideTap: handleRideTap,
        onRideSpecial: handleRideSpecial,
        onJump: handleJump,
        onAscendChange: setAscendHeld,
        onDescendChange: setDescendHeld,
        activeAttack: activeAttackHighlight,
        chargingType: chargeVisual.type,
        chargingLevel: chargeVisual.level,
        playerEnergy: duelSnapshot.player.energy,
        isDuel: isCombatMode,
        specialActive: duelSnapshot.player.specialActive,
        specialCooldown: duelSnapshot.player.specialCooldown,
        specialInRange: Boolean(duelSnapshot.player.specialInRange),
        onSpecial: handleSpecial,
        trapCooldown: duelSnapshot.player.trapCooldown ?? 0,
        onTrap: handleTrap,
        onMelee: handleMelee,
        activeMeleeKind: meleeVisual.kind,
        meleeComboStep: meleeVisual.step,
        onAttackChargeStart: handleAttackChargeStart,
        onAttackRelease: handleAttackRelease
      }
    )
  ] });
}
export {
  App as default
};
