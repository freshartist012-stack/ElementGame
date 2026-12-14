var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Fragment, jsx, jsxs } from "../vendor/react-jsx-runtime.js";
import {
  Camera,
  Droplets,
  Flame,
  Home,
  Menu,
  Mountain,
  Music,
  Pause,
  SkipForward,
  Wind
} from "lucide-react";
import { Component, useCallback, useEffect, useRef, useState } from "../vendor/react.js";
import { MUSIC_TRACKS, musicEngine } from "./audio/musicEngine.js";
import { soundEngine } from "./audio/soundEngine.js";
import { BattleSetupModal } from "./components/BattleSetupModal.js";
import { GamingHud } from "./components/GamingHud.js";
import { MainMenu } from "./components/MainMenu.js";
import { PauseSettingsModal } from "./components/PauseSettingsModal.js";
import { createEmptyPlayerHudInput, SplitScreenHud } from "./components/SplitScreenHud.js";
import { Viewport3D } from "./components/Viewport3D.js";
import { WiFiLobbyModal } from "./components/WiFiLobbyModal.js";
import { networkSession } from "./network/networkSession.js";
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
  { id: "shoulder", label: "Shoulder" },
  { id: "immersion", label: "Immersion" },
  { id: "ringside", label: "Side" },
  { id: "overhead", label: "Aerial" }
];
const ARENA_THEME_META = [
  { id: "training", label: "Training", activeCls: "bg-[#f3f1ed] text-[#14171d]" },
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c]" }
];
const ARCADE_ELEMENTS = ["earth", "fire", "air", "water"];
function getArcadeOrder(playerEl, level) {
  const others = ARCADE_ELEMENTS.filter((el) => el !== playerEl);
  const shift = (level - 1) % others.length;
  const rotated = [...others.slice(shift), ...others.slice(0, shift)];
  return [...rotated, playerEl];
}
const DEFAULT_BATTLE_CONFIG = {
  slots: [
    { team: "A", control: "p1", element: "earth" },
    { team: "B", control: "ai", element: "fire" },
    { team: "B", control: "ai", element: "water" }
  ],
  rounds: 1,
  mpLayout: "split"
};
const DEFAULT_MULTIPLAYER_CONFIG = {
  slots: [
    { team: "A", control: "p1", element: "earth" },
    { team: "B", control: "p2", element: "fire" }
  ],
  rounds: 3,
  mpLayout: "split"
};
class ViewportErrorBoundary extends Component {
  constructor() {
    super(...arguments);
    __publicField(this, "state", { hasError: false });
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("3D Viewport error:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-[#14171d] flex items-center justify-center text-white/60 text-xs", children: "3D graphics unavailable in this browser context." });
    }
    return this.props.children;
  }
}
function App() {
  const [screen, setScreen] = useState("menu");
  const [mode, setMode] = useState("duel");
  const [cameraMode, setCameraMode] = useState("cinematic");
  const [arenaTheme, setArenaTheme] = useState("training");
  const [timeOfDay, setTimeOfDay] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_tod") || window.localStorage.getItem("kinesis_tod");
      if (saved === "dawn" || saved === "day" || saved === "sunset" || saved === "night") return saved;
    } catch {
    }
    return "day";
  });
  const [weather, setWeather] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_weather") || window.localStorage.getItem("kinesis_weather");
      if (saved === "clear" || saved === "mist" || saved === "rain" || saved === "snow" || saved === "storm") {
        return saved;
      }
    } catch {
    }
    return "clear";
  });
  const [paused, setPaused] = useState(false);
  const [element, setElement] = useState("earth");
  const [enemyElement, setEnemyElement] = useState("fire");
  const [battleConfig, setBattleConfig] = useState(DEFAULT_BATTLE_CONFIG);
  const [multiplayerConfig, setMultiplayerConfig] = useState(
    DEFAULT_MULTIPLAYER_CONFIG
  );
  const [wifiConfig, setWifiConfig] = useState(void 0);
  const [wifiLobbyOpen, setWifiLobbyOpen] = useState(false);
  const [wifiRole, setWifiRole] = useState(() => networkSession.getRole());
  const [wifiPauseReq, setWifiPauseReq] = useState(null);
  const [wifiNotice, setWifiNotice] = useState(null);
  const wifiNoticeTimerRef = useRef(null);
  const [setupModalMode, setSetupModalMode] = useState(null);
  const hasAndroidBridge = typeof window !== "undefined" && Boolean(window.AndroidBridge);
  const [showSharedTouchPads, setShowSharedTouchPads] = useState(() => {
    try {
      return Boolean(window.matchMedia?.("(pointer: coarse)").matches);
    } catch {
      return true;
    }
  });
  const [switchFocusCommand, setSwitchFocusCommand] = useState(null);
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
  const [motionBlurEnabled, setMotionBlurEnabled] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_mb_on") || window.localStorage.getItem("kinesis_mb_on");
      if (saved === "1" || saved === "true") return true;
      if (saved === "0" || saved === "false") return false;
    } catch {
    }
    return true;
  });
  const [motionBlurPercent, setMotionBlurPercent] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_mb_pct") || window.localStorage.getItem("kinesis_mb_pct");
      const num = Number(saved);
      if (Number.isFinite(num) && num >= 0 && num <= 100) return Math.round(num);
    } catch {
    }
    return 50;
  });
  const [focusBlurEnabled, setFocusBlurEnabled] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_fb_on") || window.localStorage.getItem("kinesis_fb_on");
      if (saved === "1" || saved === "true") return true;
      if (saved === "0" || saved === "false") return false;
    } catch {
    }
    return true;
  });
  const [focusBlurPercent, setFocusBlurPercent] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_fb_pct") || window.localStorage.getItem("kinesis_fb_pct");
      const num = Number(saved);
      if (Number.isFinite(num) && num >= 0 && num <= 100) return Math.round(num);
    } catch {
    }
    return 60;
  });
  const [musicEnabled, setMusicEnabled] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_music_on") || window.localStorage.getItem("kinesis_music_on");
      if (saved === "1" || saved === "true") return true;
      if (saved === "0" || saved === "false") return false;
    } catch {
    }
    return true;
  });
  const [musicVolume, setMusicVolume] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_music_vol") || window.localStorage.getItem("kinesis_music_vol");
      const num = Number(saved);
      if (Number.isFinite(num) && num >= 0 && num <= 100) return Math.round(num);
    } catch {
    }
    return 92;
  });
  const [sfxEnvEnabled, setSfxEnvEnabled] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_sfx_on") || window.localStorage.getItem("kinesis_sfx_on");
      if (saved === "1" || saved === "true") return true;
      if (saved === "0" || saved === "false") return false;
    } catch {
    }
    return true;
  });
  const [sfxEnvVolume, setSfxEnvVolume] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_sfx_vol") || window.localStorage.getItem("kinesis_sfx_vol");
      const num = Number(saved);
      if (Number.isFinite(num) && num >= 0 && num <= 100) return Math.round(num);
    } catch {
    }
    return 54;
  });
  const [musicTrackIndex, setMusicTrackIndex] = useState(() => {
    try {
      const bridge = window.AndroidBridge;
      const saved = bridge?.getState?.("kinesis_music_track") || window.localStorage.getItem("kinesis_music_track");
      const num = Number(saved);
      if (Number.isInteger(num) && num >= 0 && num < MUSIC_TRACKS.length) return num;
    } catch {
    }
    return 0;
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
  const [isPortraitViewport, setIsPortraitViewport] = useState(
    () => typeof window !== "undefined" ? window.innerHeight > window.innerWidth : false
  );
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const [exportingAndroid, setExportingAndroid] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const playerInputsRef = useRef({
    1: createEmptyPlayerHudInput(),
    2: createEmptyPlayerHudInput(),
    3: createEmptyPlayerHudInput(),
    4: createEmptyPlayerHudInput()
  });
  const attackTimerRef = useRef(null);
  const chargeHoldRef = useRef(null);
  const rHoldTimerRef = useRef(null);
  const rTriggeredSpecialRef = useRef(false);
  const elementRef = useRef(element);
  elementRef.current = mode === "wifi" && wifiConfig ? wifiConfig.slots[wifiConfig.localSlot ?? 0]?.element ?? element : mode === "battle" ? battleConfig.slots.find((s) => s.control === "p1")?.element ?? battleConfig.slots[0]?.element ?? element : element;
  const rideModeRef = useRef(rideMode);
  rideModeRef.current = rideMode;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const pausedRef = useRef(
    paused || screen === "menu" || setupModalMode !== null || wifiLobbyOpen
  );
  pausedRef.current = paused || screen === "menu" || setupModalMode !== null || wifiLobbyOpen;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const lastNetStartAtRef = useRef(0);
  const lastNetEndAtRef = useRef(0);
  const canFullscreen = typeof document !== "undefined" && typeof document.documentElement?.requestFullscreen === "function";
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const onResize = () => {
      setIsPortraitViewport(window.innerHeight > window.innerWidth);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("resize", onResize);
    };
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
  const showWifiNotice = useCallback((msg) => {
    setWifiNotice(msg);
    if (wifiNoticeTimerRef.current !== null) {
      window.clearTimeout(wifiNoticeTimerRef.current);
    }
    wifiNoticeTimerRef.current = window.setTimeout(() => {
      setWifiNotice(null);
      wifiNoticeTimerRef.current = null;
    }, 2600);
  }, []);
  const togglePause = useCallback(() => {
    if (screenRef.current !== "playing") return;
    if (modeRef.current === "wifi" && networkSession.getRole() === "joiner") {
      const wantPause = !pausedRef.current;
      networkSession.sendJoinerPauseRequest(wantPause);
      showWifiNotice(wantPause ? "Pause request sent to Host" : "Resume request sent to Host");
      return;
    }
    setPaused((prev) => {
      const next = !prev;
      if (next) {
        clearTransientInputs();
      }
      if (modeRef.current === "wifi" && networkSession.getRole() === "host") {
        networkSession.sendHostMatchEvent(next ? "pause" : "resume", { paused: next });
        setWifiPauseReq(null);
      }
      return next;
    });
  }, [clearTransientInputs, showWifiNotice]);
  useEffect(() => {
    const onHostTogglePause = () => togglePause();
    window.addEventListener("kinesis:toggle-pause", onHostTogglePause);
    return () => window.removeEventListener("kinesis:toggle-pause", onHostTogglePause);
  }, [togglePause]);
  useEffect(() => {
    const unsubLobby = networkSession.subscribeLobby((snap) => {
      setWifiRole(snap.role);
      if (snap.role === "joiner" && snap.matchActive) {
        setArenaTheme(snap.config.arenaTheme);
        setTimeOfDay(snap.config.timeOfDay);
        setWeather(snap.config.weather);
      }
    });
    const unsubHostSnapPause = networkSession.onHostSnapshot((snap) => {
      if (modeRef.current !== "wifi" || networkSession.getRole() !== "joiner") return;
      if (typeof snap.paused === "boolean") {
        const nextPaused = snap.paused;
        setPaused((prev) => {
          if (prev === nextPaused) return prev;
          if (nextPaused) clearTransientInputs();
          return nextPaused;
        });
      }
    });
    const unsubEvents = networkSession.subscribeEvents((ev) => {
      if (modeRef.current !== "wifi") return;
      const roleNow = networkSession.getRole();
      if (ev.kind === "pause_req" && roleNow === "host") {
        const peerId = String(ev.data?.peerId ?? "");
        const slot = Number(ev.data?.slot ?? 1);
        const name = String(ev.data?.name ?? `Player ${slot + 1}`);
        const wantPause = Boolean(ev.data?.wantPause);
        if (peerId) {
          setWifiPauseReq({ peerId, slot, name, wantPause });
        }
      } else if (ev.kind === "pause_res" && roleNow === "joiner") {
        const accepted = Boolean(ev.data?.accepted);
        const hostPaused = Boolean(ev.data?.paused);
        if (accepted) {
          if (hostPaused) clearTransientInputs();
          setPaused(hostPaused);
          setWifiNotice(null);
        } else {
          showWifiNotice("Host declined pause request");
        }
      } else if (ev.kind === "pause" && roleNow === "joiner") {
        clearTransientInputs();
        setPaused(true);
        setWifiNotice(null);
      } else if (ev.kind === "resume" && roleNow === "joiner") {
        setPaused(false);
        setWifiNotice(null);
      } else if ((ev.kind === "restart" || ev.kind === "rematch") && roleNow === "joiner") {
        clearTransientInputs();
        setPaused(false);
        setWifiNotice(null);
        setDodgeCommand(null);
        setRideMode("none");
        setActiveAttackHighlight(null);
        if (typeof ev.data?.seed === "number") {
          const nextSeed = ev.data.seed;
          setWifiConfig((prev) => prev ? { ...prev, seed: nextSeed } : prev);
        }
        setDuelSnapshot(INITIAL_SNAPSHOT);
        setResetNonce((n) => n + 1);
      } else if (ev.kind === "slot_cpu" && typeof ev.data?.slot === "number") {
        const droppedIdx = ev.data.slot;
        setWifiConfig((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            slots: prev.slots.map(
              (s, idx) => idx === droppedIdx ? { ...s, control: "ai", label: `CPU ${idx + 1}` } : s
            )
          };
        });
      }
    });
    const onMatchStart = (e) => {
      const detail = e.detail;
      if (!detail || !Array.isArray(detail.slots)) return;
      lastNetStartAtRef.current = performance.now();
      const lobbySnap = networkSession.getLobbySnapshot();
      setArenaTheme(lobbySnap.config.arenaTheme);
      setTimeOfDay(lobbySnap.config.timeOfDay);
      setWeather(lobbySnap.config.weather);
      clearTransientInputs();
      setWifiConfig(detail);
      setWifiPauseReq(null);
      setWifiNotice(null);
      setMode("wifi");
      setWifiLobbyOpen(false);
      setSetupModalMode(null);
      setPaused(false);
      setRideMode("none");
      setActiveAttackHighlight(null);
      setDuelSnapshot(INITIAL_SNAPSHOT);
      setScreen("playing");
      setResetNonce((n) => n + 1);
    };
    const onMatchEnd = () => {
      lastNetEndAtRef.current = performance.now();
      clearTransientInputs();
      setWifiPauseReq(null);
      setWifiNotice(null);
      setPaused(false);
      setRideMode("none");
      setActiveAttackHighlight(null);
      setDuelSnapshot(INITIAL_SNAPSHOT);
      setScreen("menu");
      if (networkSession.getRole() !== "offline_solo") {
        setWifiLobbyOpen(true);
      }
      setResetNonce((n) => n + 1);
    };
    window.addEventListener("kinesis:match-start", onMatchStart);
    window.addEventListener("kinesis:match-end", onMatchEnd);
    return () => {
      unsubLobby();
      unsubHostSnapPause();
      unsubEvents();
      window.removeEventListener("kinesis:match-start", onMatchStart);
      window.removeEventListener("kinesis:match-end", onMatchEnd);
    };
  }, [clearTransientInputs, showWifiNotice]);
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
      if (wifiNoticeTimerRef.current !== null) {
        window.clearTimeout(wifiNoticeTimerRef.current);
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
        if (screenRef.current === "playing") {
          togglePause();
        } else if (e.code === "Escape") {
          setSetupModalMode(null);
        }
        return;
      }
      if (screenRef.current !== "playing") return;
      if (e.code === "KeyT") {
        handleCycleCamera();
        return;
      }
      if (pausedRef.current || modeRef.current === "multiplayer") return;
      const allowCharSwitch = modeRef.current === "solo" || modeRef.current === "arcade" || modeRef.current === "endless";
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
      } else if (allowCharSwitch && e.code === "Digit1") {
        setElement("earth");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (allowCharSwitch && e.code === "Digit2") {
        setElement("fire");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (allowCharSwitch && e.code === "Digit3") {
        setElement("air");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      } else if (allowCharSwitch && e.code === "Digit4") {
        setElement("water");
        setRideMode("none");
        setAscendHeld(false);
        setDescendHeld(false);
        setActiveAttackHighlight(null);
      }
    };
    const onKeyUp = (e) => {
      if (e.code !== "KeyR" || screenRef.current !== "playing" || modeRef.current === "multiplayer") return;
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
  const handleSwitchFocus = useCallback(() => {
    if (pausedRef.current) return;
    setSwitchFocusCommand((prev) => ({
      nonce: (prev?.nonce ?? 0) + 1
    }));
  }, []);
  const handleSelectMode = useCallback(
    (nextMode) => {
      clearTransientInputs();
      setMode(nextMode);
      setRideMode("none");
      setAscendHeld(false);
      setDescendHeld(false);
      setActiveAttackHighlight(null);
      if (nextMode === "arcade") {
        setArcadeLevel(1);
        setArcadeBout(0);
      }
      setDuelSnapshot(INITIAL_SNAPSHOT);
      if (screenRef.current === "playing") {
        setPaused(false);
        if (nextMode === "battle" || nextMode === "multiplayer") {
          setSetupModalMode(nextMode);
        } else {
          setSetupModalMode(null);
        }
      }
    },
    [clearTransientInputs]
  );
  const handleStartConfiguredMatch = useCallback(() => {
    if (modeRef.current === "wifi") {
      setWifiLobbyOpen(true);
      return;
    }
    clearTransientInputs();
    for (const k of [1, 2, 3, 4]) {
      playerInputsRef.current[k] = createEmptyPlayerHudInput();
    }
    setSetupModalMode(null);
    setScreen("playing");
    setPaused(false);
    setRideMode("none");
    setActiveAttackHighlight(null);
    setDuelSnapshot(INITIAL_SNAPSHOT);
    setResetNonce((n) => n + 1);
  }, [clearTransientInputs]);
  const handleReturnToMainMenu = useCallback(() => {
    if (modeRef.current === "wifi" && networkSession.getRole() !== "offline_solo") {
      networkSession.disconnectSession(true);
    }
    clearTransientInputs();
    for (const k of [1, 2, 3, 4]) {
      playerInputsRef.current[k] = createEmptyPlayerHudInput();
    }
    setSetupModalMode(null);
    setWifiLobbyOpen(false);
    setPaused(false);
    setRideMode("none");
    setActiveAttackHighlight(null);
    setDuelSnapshot(INITIAL_SNAPSHOT);
    setScreen("menu");
    setResetNonce((n) => n + 1);
  }, [clearTransientInputs]);
  const handleWifiEndMatch = useCallback(() => {
    if (networkSession.getRole() === "host") {
      networkSession.sendHostMatchEvent("end", { reason: "Host ended match" });
    } else {
      handleReturnToMainMenu();
    }
  }, [handleReturnToMainMenu]);
  const handleToggleMultiplayerLayout = useCallback(() => {
    clearTransientInputs();
    setMultiplayerConfig((prev) => ({
      ...prev,
      mpLayout: prev.mpLayout === "shared" ? "split" : "shared"
    }));
  }, [clearTransientInputs]);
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
    if (modeRef.current === "wifi" && networkSession.getRole() === "joiner") return;
    clearTransientInputs();
    setPaused(false);
    setWifiPauseReq(null);
    setDodgeCommand(null);
    setRideMode("none");
    setActiveAttackHighlight(null);
    if (modeRef.current === "wifi" && networkSession.getRole() === "host") {
      networkSession.sendHostMatchEvent("restart");
      const nextSeed = networkSession.getLobbySnapshot().config.seed;
      setWifiConfig((prev) => prev ? { ...prev, seed: nextSeed } : prev);
    }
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
  const handleChangeArenaThemeSynced = useCallback((theme) => {
    setArenaTheme(theme);
    if (modeRef.current === "wifi" && networkSession.getRole() === "host") {
      networkSession.updateHostConfig((prev) => ({ ...prev, arenaTheme: theme }));
    }
  }, []);
  const handleChangeTimeOfDay = useCallback((tod) => {
    setTimeOfDay(tod);
    if (modeRef.current === "wifi" && networkSession.getRole() === "host") {
      networkSession.updateHostConfig((prev) => ({ ...prev, timeOfDay: tod }));
    }
    try {
      window.localStorage.setItem("kinesis_tod", tod);
      window.AndroidBridge?.setState?.("kinesis_tod", tod);
    } catch {
    }
  }, []);
  const handleChangeWeather = useCallback((w) => {
    setWeather(w);
    if (modeRef.current === "wifi" && networkSession.getRole() === "host") {
      networkSession.updateHostConfig((prev) => ({ ...prev, weather: w }));
    }
    try {
      window.localStorage.setItem("kinesis_weather", w);
      window.AndroidBridge?.setState?.("kinesis_weather", w);
    } catch {
    }
  }, []);
  const persistSetting = useCallback((key, val) => {
    try {
      window.localStorage.setItem(key, val);
      window.AndroidBridge?.setState?.(key, val);
    } catch {
    }
  }, []);
  const handleToggleMotionBlur = useCallback(() => {
    setMotionBlurEnabled((prev) => {
      const next = !prev;
      persistSetting("kinesis_mb_on", next ? "1" : "0");
      return next;
    });
  }, [persistSetting]);
  const handleChangeMotionBlurPercent = useCallback(
    (pct) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      setMotionBlurPercent(clamped);
      persistSetting("kinesis_mb_pct", String(clamped));
    },
    [persistSetting]
  );
  const handleToggleFocusBlur = useCallback(() => {
    setFocusBlurEnabled((prev) => {
      const next = !prev;
      persistSetting("kinesis_fb_on", next ? "1" : "0");
      return next;
    });
  }, [persistSetting]);
  const handleChangeFocusBlurPercent = useCallback(
    (pct) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      setFocusBlurPercent(clamped);
      persistSetting("kinesis_fb_pct", String(clamped));
    },
    [persistSetting]
  );
  useEffect(() => {
    soundEngine.init();
    musicEngine.init(musicTrackIndex, musicEnabled);
    const unsub = musicEngine.onTrackChange((idx) => {
      setMusicTrackIndex(idx);
      persistSetting("kinesis_music_track", String(idx));
    });
    return unsub;
  }, []);
  useEffect(() => {
    soundEngine.setAudioMix({
      musicEnabled,
      musicVolume,
      sfxEnvEnabled,
      sfxEnvVolume
    });
    musicEngine.setEnabled(musicEnabled);
  }, [musicEnabled, musicVolume, sfxEnvEnabled, sfxEnvVolume]);
  const handleToggleMusic = useCallback(() => {
    void soundEngine.unlock();
    setMusicEnabled((prev) => {
      const next = !prev;
      persistSetting("kinesis_music_on", next ? "1" : "0");
      return next;
    });
  }, [persistSetting]);
  const handleChangeMusicVolume = useCallback(
    (pct) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      setMusicVolume(clamped);
      persistSetting("kinesis_music_vol", String(clamped));
    },
    [persistSetting]
  );
  const handleToggleSfxEnv = useCallback(() => {
    void soundEngine.unlock();
    setSfxEnvEnabled((prev) => {
      const next = !prev;
      persistSetting("kinesis_sfx_on", next ? "1" : "0");
      return next;
    });
  }, [persistSetting]);
  const handleChangeSfxEnvVolume = useCallback(
    (pct) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      setSfxEnvVolume(clamped);
      persistSetting("kinesis_sfx_vol", String(clamped));
    },
    [persistSetting]
  );
  const handleSelectMusicTrack = useCallback(
    (idx) => {
      musicEngine.setTrack(idx);
      setMusicTrackIndex(musicEngine.getTrackIndex());
      persistSetting("kinesis_music_track", String(musicEngine.getTrackIndex()));
    },
    [persistSetting]
  );
  const handleNextMusicTrack = useCallback(() => {
    const nextIdx = musicEngine.nextTrack();
    setMusicTrackIndex(nextIdx);
    persistSetting("kinesis_music_track", String(nextIdx));
  }, [persistSetting]);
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
      link.download = "elemansx-offline.html";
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
      link.download = "elemansx-android-gradle-project.txt";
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
  const handleExternalStartMatch = useCallback(
    (rawConfig) => {
      if (performance.now() - lastNetStartAtRef.current < 80) return;
      if (rawConfig && typeof rawConfig === "object" && "slots" in rawConfig) {
        const cfg = rawConfig;
        clearTransientInputs();
        setWifiConfig(cfg);
        setMode("wifi");
        setWifiLobbyOpen(false);
        setSetupModalMode(null);
        setPaused(false);
        setDuelSnapshot(INITIAL_SNAPSHOT);
        setScreen("playing");
        setResetNonce((n) => n + 1);
      } else {
        handleStartConfiguredMatch();
      }
    },
    [clearTransientInputs, handleStartConfiguredMatch]
  );
  const handleExternalStopMatch = useCallback(() => {
    if (performance.now() - lastNetEndAtRef.current < 80) return;
    clearTransientInputs();
    setPaused(false);
    setDuelSnapshot(INITIAL_SNAPSHOT);
    setScreen("menu");
    setResetNonce((n) => n + 1);
  }, [clearTransientInputs]);
  const arcadeOrder = getArcadeOrder(element, arcadeLevel);
  const effectiveEnemyElement = mode === "arcade" ? arcadeOrder[arcadeBout] : mode === "endless" || mode === "battle" || mode === "multiplayer" || mode === "wifi" ? duelSnapshot.enemy.element : enemyElement;
  const arcadeDifficulty = 0.9 + (arcadeLevel - 1) * 0.34 + arcadeBout * 0.14;
  const isCombatMode = mode !== "solo";
  const isTeamMatch = mode === "battle" || mode === "multiplayer" || mode === "wifi";
  const isMultiplayer = mode === "multiplayer";
  const canSwitchCharacterInGame = mode === "solo" || mode === "arcade" || mode === "endless";
  const activeBattleConfig = mode === "wifi" ? wifiConfig : mode === "battle" ? battleConfig : mode === "multiplayer" ? multiplayerConfig : void 0;
  const activePlayerElement = mode === "wifi" && wifiConfig ? wifiConfig.slots[wifiConfig.localSlot ?? 0]?.element ?? element : mode === "battle" ? battleConfig.slots.find((s) => s.control === "p1")?.element ?? battleConfig.slots[0]?.element ?? element : element;
  const activeFighterCount = duelSnapshot.activeFighterCount ?? 2;
  const allFighters = duelSnapshot.fighters ?? [duelSnapshot.player, duelSnapshot.enemy];
  const wifiLocalSlot = wifiConfig?.localSlot ?? 0;
  const wifiLocalFighter = allFighters.find((f) => f.slotIndex === wifiLocalSlot) ?? duelSnapshot.player;
  const wifiLocalTeam = wifiLocalFighter.team ?? "A";
  const teamAFighters = mode === "wifi" ? duelSnapshot.isFreeForAll ? [wifiLocalFighter] : allFighters.filter((f) => f.team === wifiLocalTeam) : mode === "battle" ? allFighters.filter((f) => f.team === "A") : [duelSnapshot.player];
  const teamBFighters = mode === "wifi" ? duelSnapshot.isFreeForAll ? allFighters.filter((f) => f.slotIndex !== wifiLocalFighter.slotIndex) : allFighters.filter((f) => f.team !== wifiLocalTeam) : mode === "battle" ? allFighters.filter((f) => f.team === "B") : mode === "endless" && duelSnapshot.secondaryEnemy ? [duelSnapshot.enemy, duelSnapshot.secondaryEnemy] : [duelSnapshot.enemy];
  const humanSlots = allFighters.filter((f) => f.control && f.control !== "ai");
  const isMpSideSeamMenu = isMultiplayer && (isPortraitViewport || humanSlots.length >= 3);
  const isPlaying = screen === "playing";
  return /* @__PURE__ */ jsxs("main", { className: "fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[#14171d] select-none", children: [
    /* @__PURE__ */ jsx(ViewportErrorBoundary, { children: /* @__PURE__ */ jsx(
      Viewport3D,
      {
        mode,
        paused: paused || !isPlaying || setupModalMode !== null || wifiLobbyOpen,
        menuPreview: !isPlaying,
        cameraMode,
        arenaTheme,
        timeOfDay,
        weather,
        graphicsQuality,
        motionBlurEnabled,
        motionBlurPercent,
        focusBlurEnabled,
        focusBlurPercent,
        element: activePlayerElement,
        enemyElement: effectiveEnemyElement,
        difficulty: mode === "arcade" ? arcadeDifficulty : wifiConfig?.difficulty ?? 1,
        battleConfig: activeBattleConfig,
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
        switchFocusCommand,
        playerInputsRef,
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
        onDuelSnapshot: setDuelSnapshot,
        onExternalStartMatch: handleExternalStartMatch,
        onExternalStopMatch: handleExternalStopMatch
      }
    ) }),
    !isPlaying && setupModalMode === null && !wifiLobbyOpen && /* @__PURE__ */ jsx(
      MainMenu,
      {
        mode,
        element,
        enemyElement,
        arenaTheme,
        timeOfDay,
        weather,
        cameraMode,
        graphicsQuality,
        motionBlurEnabled,
        motionBlurPercent,
        focusBlurEnabled,
        focusBlurPercent,
        musicEnabled,
        musicVolume,
        sfxEnvEnabled,
        sfxEnvVolume,
        musicTrackIndex,
        battleConfig,
        multiplayerConfig,
        showSharedTouchPads,
        canFullscreen,
        isFullscreen,
        isOfflineBuild: IS_OFFLINE_BUILD,
        downloadingOffline,
        exportingAndroid,
        downloadError,
        hasAndroidBridge,
        onSelectMode: handleSelectMode,
        onSelectElement: handleSelectElement,
        onSelectEnemyElement: setEnemyElement,
        onChangeArenaTheme: handleChangeArenaThemeSynced,
        onChangeTimeOfDay: handleChangeTimeOfDay,
        onChangeWeather: handleChangeWeather,
        onChangeCameraMode: setCameraMode,
        onChangeGraphicsQuality: handleChangeGraphicsQuality,
        onToggleMotionBlur: handleToggleMotionBlur,
        onChangeMotionBlurPercent: handleChangeMotionBlurPercent,
        onToggleFocusBlur: handleToggleFocusBlur,
        onChangeFocusBlurPercent: handleChangeFocusBlurPercent,
        onToggleMusic: handleToggleMusic,
        onChangeMusicVolume: handleChangeMusicVolume,
        onToggleSfxEnv: handleToggleSfxEnv,
        onChangeSfxEnvVolume: handleChangeSfxEnvVolume,
        onSelectMusicTrack: handleSelectMusicTrack,
        onNextMusicTrack: handleNextMusicTrack,
        onToggleSharedTouchPads: () => setShowSharedTouchPads((v) => !v),
        onToggleFullscreen: handleToggleFullscreen,
        onOpenTeamSetup: (kind) => setSetupModalMode(kind),
        onOpenWifiLobby: () => setWifiLobbyOpen(true),
        onUpdateBattleConfig: setBattleConfig,
        onUpdateMultiplayerConfig: setMultiplayerConfig,
        onStartMatch: handleStartConfiguredMatch,
        onDownloadOfflineHtml: handleDownloadOfflineHtml,
        onDownloadAndroidProject: handleDownloadAndroidProject
      }
    ),
    isPlaying && !isMultiplayer && /* @__PURE__ */ jsxs(
      "header",
      {
        className: "fixed z-20 flex items-center justify-between gap-2 pointer-events-none",
        style: {
          top: "max(8px, env(safe-area-inset-top))",
          left: "max(10px, env(safe-area-inset-left))",
          right: "max(10px, env(safe-area-inset-right))"
        },
        children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1.5 pointer-events-auto", children: canSwitchCharacterInGame && /* @__PURE__ */ jsx(
            "div",
            {
              role: "group",
              "aria-label": "Switch Character",
              className: "inline-flex items-center p-0.5 rounded-lg bg-[#14171d]/85 backdrop-blur-sm border border-white/15",
              children: ELEMENT_META.map((item) => /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleSelectElement(item.id),
                  "aria-pressed": element === item.id,
                  className: `inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${item.ringCls} ${element === item.id ? item.activeCls : "text-white/75 hover:text-white"}`,
                  children: [
                    /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3 h-3" }),
                    /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: item.label })
                  ]
                },
                item.id
              ))
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 pointer-events-auto", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleCycleCamera,
                "aria-label": `Change Camera Angle (${CAMERA_ANGLE_META.find((c) => c.id === cameraMode)?.label ?? "Dynamic"})`,
                title: "Cycle Camera Angle (T)",
                className: `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 ${cameraMode === "shoulder" ? "bg-[#ffd166]/[0.2] border-[#ffd166]/65 text-[#ffd166]" : cameraMode === "immersion" ? "bg-[#e2865f]/[0.2] border-[#e2865f]/55 text-[#fde68a]" : cameraMode !== "cinematic" ? "bg-[#38bdf8]/[0.18] border-[#38bdf8]/45 text-[#bae6fd]" : "bg-[#14171d]/85 border-white/15 text-white/90 hover:text-white hover:border-white/30"}`,
                children: [
                  /* @__PURE__ */ jsx(Camera, { className: "w-3.5 h-3.5" }),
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
                "aria-label": "Open Pause & Settings Menu",
                className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#14171d]/85 backdrop-blur-sm border border-white/15 text-[11px] font-semibold text-white/90 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap shrink-0",
                children: [
                  /* @__PURE__ */ jsx(Pause, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Menu" })
                ]
              }
            )
          ] })
        ]
      }
    ),
    isPlaying && isMultiplayer && !paused && setupModalMode === null && !duelSnapshot.winner && /* @__PURE__ */ jsxs(
      "div",
      {
        className: `fixed z-20 flex items-center gap-1 ${isMpSideSeamMenu ? "flex-col -translate-y-1/2" : "-translate-x-1/2"}`,
        style: isMpSideSeamMenu ? {
          left: "max(6px, env(safe-area-inset-left))",
          top: "50%"
        } : {
          top: "max(6px, env(safe-area-inset-top))",
          left: "50%"
        },
        children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleNextMusicTrack,
              "aria-label": `Switch Music Track (${MUSIC_TRACKS[musicTrackIndex]?.title ?? "Track"})`,
              title: "Switch Music Track",
              className: "inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#181c23]/95 border border-white/25 text-[11px] font-semibold text-[#ffd166] shadow-lg hover:bg-[#232833] active:scale-95 transition-colors whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsx(Music, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxs("span", { className: "hidden sm:inline tabular-nums", children: [
                  musicTrackIndex + 1,
                  "/6"
                ] }),
                /* @__PURE__ */ jsx(SkipForward, { className: "w-3 h-3 opacity-80" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleCycleCamera,
              "aria-label": "Cycle Camera Angle",
              className: "inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#181c23]/95 border border-white/25 text-[11px] font-semibold text-[#bae6fd] shadow-lg hover:bg-[#232833] active:scale-95 transition-colors whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsx(Camera, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: CAMERA_ANGLE_META.find((c) => c.id === cameraMode)?.label ?? "Dynamic" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: togglePause,
              "aria-label": "Open Match Menu",
              className: "inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#181c23]/95 border border-white/25 text-[11px] font-bold text-[#f3f1ed] shadow-lg hover:bg-[#232833] active:scale-95 transition-colors whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsx(Menu, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
                /* @__PURE__ */ jsx("span", { children: "Menu" })
              ]
            }
          )
        ]
      }
    ),
    isPlaying && !IS_OFFLINE_BUILD && downloadError && /* @__PURE__ */ jsx(
      "div",
      {
        role: "status",
        className: "fixed z-40 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#991b1b] border border-[#fca5a5]/40 text-[11px] font-medium text-white shadow-lg",
        style: { top: "calc(max(8px, env(safe-area-inset-top)) + 44px)" },
        children: downloadError
      }
    ),
    isPlaying && mode === "wifi" && wifiRole === "host" && wifiPauseReq && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "dialog",
        "aria-label": "Pause Request",
        className: "fixed z-40 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#181c23]/95 border border-[#ffd166]/60 text-xs text-[#f3f1ed] shadow-2xl",
        style: { top: "calc(max(8px, env(safe-area-inset-top)) + 44px)" },
        children: [
          /* @__PURE__ */ jsxs("span", { className: "font-semibold whitespace-nowrap", children: [
            wifiPauseReq.name,
            " requested ",
            wifiPauseReq.wantPause ? "pause" : "resume"
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                const req = wifiPauseReq;
                setWifiPauseReq(null);
                if (req.wantPause) clearTransientInputs();
                setPaused(req.wantPause);
                networkSession.respondToJoinerPause(req.peerId, true, req.wantPause);
              },
              className: "px-2.5 py-1 rounded-md bg-[#ffd166] text-[#14171d] text-[11px] font-bold hover:bg-[#ffe08a] transition-colors",
              children: "Allow"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                const req = wifiPauseReq;
                setWifiPauseReq(null);
                networkSession.respondToJoinerPause(req.peerId, false, paused);
              },
              className: "px-2.5 py-1 rounded-md bg-white/10 text-white/85 text-[11px] font-semibold hover:bg-white/20 transition-colors",
              children: "Deny"
            }
          )
        ]
      }
    ),
    isPlaying && mode === "wifi" && wifiNotice && /* @__PURE__ */ jsx(
      "div",
      {
        role: "status",
        className: "fixed z-40 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#181c23]/95 border border-[#38bdf8]/50 text-[11px] font-medium text-[#bae6fd] shadow-lg pointer-events-none",
        style: { top: "calc(max(8px, env(safe-area-inset-top)) + 44px)" },
        children: wifiNotice
      }
    ),
    isPlaying && isCombatMode && !isMultiplayer && /* @__PURE__ */ jsxs(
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
          /* @__PURE__ */ jsxs("div", { className: "flex-1 max-w-[290px] space-y-1.5", children: [
            teamAFighters.map((fighter, idx) => {
              const barCls = ELEMENT_META.find((m) => m.id === fighter.element)?.barCls ?? "bg-[#e2865f]";
              const isPrimary = mode === "wifi" ? fighter.slotIndex === duelSnapshot.player.slotIndex : idx === 0;
              return /* @__PURE__ */ jsxs("div", { className: fighter.ko ? "opacity-45" : "", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
                  /* @__PURE__ */ jsxs("span", { children: [
                    isPrimary ? "You" : fighter.label ?? `Ally ${idx}`,
                    " · ",
                    fighter.element
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fighter.hp })
                ] }),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: `${isPrimary ? "h-2.5" : "h-2"} w-full rounded-full bg-black/50 ring-1 ring-white/20 overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.65)]`,
                    children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        className: `h-full transition-[width] duration-150 ${barCls}`,
                        style: { width: `${fighter.hp / Math.max(1, fighter.maxHp) * 100}%` }
                      }
                    )
                  }
                ),
                isPrimary && /* @__PURE__ */ jsx("div", { className: "mt-1 h-1.5 w-[84%] rounded-full bg-black/50 ring-1 ring-white/15 overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.6)]", children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "h-full bg-[#38bdf8] transition-[width] duration-75",
                    style: {
                      width: `${fighter.energy / Math.max(1, fighter.maxEnergy) * 100}%`
                    }
                  }
                ) })
              ] }, fighter.slotIndex ?? idx);
            }),
            chargeVisual.type && /* @__PURE__ */ jsxs("div", { className: "mt-1 text-[10px] font-bold tracking-wide text-[#ffd166] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
              "CHARGE ",
              Math.round(chargeVisual.level * 100),
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "hidden sm:flex flex-col items-center justify-center pt-0.5 min-w-[130px]", children: [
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
            ] }) : mode === "battle" || mode === "wifi" ? /* @__PURE__ */ jsx("div", { className: "flex flex-col items-center", children: /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-bold tracking-[0.18em] text-[#bae6fd] uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap tabular-nums", children: [
              (duelSnapshot.totalRounds ?? 1) > 1 ? `Round ${duelSnapshot.currentRound ?? 1}/${duelSnapshot.totalRounds} · ${duelSnapshot.roundScoreA ?? 0} - ${duelSnapshot.roundScoreB ?? 0}` : duelSnapshot.isFreeForAll ? "Free-For-All" : `${teamAFighters.length}v${teamBFighters.length} Battle`,
              typeof duelSnapshot.timeRemainingSec === "number" ? ` · ${Math.floor(duelSnapshot.timeRemainingSec / 60)}:${String(
                duelSnapshot.timeRemainingSec % 60
              ).padStart(2, "0")}` : ""
            ] }) }) : /* @__PURE__ */ jsx("span", { className: "text-[10px] font-bold tracking-[0.22em] text-white/50 uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]", children: "VS" }),
            duelSnapshot.clashText && !duelSnapshot.koPhaseActive && /* @__PURE__ */ jsx("span", { className: "mt-1 text-[11px] font-extrabold tracking-wide text-[#ffd166] whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]", children: duelSnapshot.clashText })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex-1 max-w-[290px] flex flex-col items-end space-y-1.5", children: teamBFighters.map((fighter, idx) => {
            const barCls = ELEMENT_META.find((m) => m.id === fighter.element)?.barCls ?? "bg-[#ff6a2b]";
            const isFocused = activeFighterCount > 2 && duelSnapshot.player.focusedTargetSlot !== void 0 && fighter.slotIndex === duelSnapshot.player.focusedTargetSlot;
            const isPrimary = idx === 0;
            if (mode === "endless" && idx > 0 && fighter.ko) return null;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                className: `w-full flex flex-col items-end ${fighter.ko ? "opacity-40" : ""}`,
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fighter.hp }),
                    /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
                      isFocused && /* @__PURE__ */ jsx("span", { className: "px-1 py-px rounded bg-[#ffd166] text-[#14171d] text-[8.5px] font-extrabold tracking-wider", children: "FOCUS" }),
                      /* @__PURE__ */ jsxs("span", { children: [
                        fighter.label ?? (teamBFighters.length > 1 ? `CPU ${idx + 1}` : "CPU"),
                        " ·",
                        " ",
                        fighter.element
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: `${isPrimary ? "h-2.5" : "h-2"} w-full rounded-full bg-black/50 overflow-hidden flex justify-end shadow-[0_2px_6px_rgba(0,0,0,0.65)] ${isFocused ? "ring-2 ring-[#ffd166]" : "ring-1 ring-white/20"}`,
                      children: /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: `h-full transition-[width] duration-150 ${barCls}`,
                          style: { width: `${fighter.hp / Math.max(1, fighter.maxHp) * 100}%` }
                        }
                      )
                    }
                  ),
                  isPrimary && /* @__PURE__ */ jsx("div", { className: "mt-1 h-1.5 w-[84%] rounded-full bg-black/50 ring-1 ring-white/15 overflow-hidden flex justify-end shadow-[0_1px_4px_rgba(0,0,0,0.6)]", children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "h-full bg-[#f87171] transition-[width] duration-75",
                      style: {
                        width: `${fighter.energy / Math.max(1, fighter.maxEnergy) * 100}%`
                      }
                    }
                  ) }),
                  fighter.charging && /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-right text-[10px] font-bold text-[#fca5a5] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
                    "CHARGE ",
                    Math.round(fighter.chargeLevel * 100),
                    "%"
                  ] })
                ]
              },
              fighter.slotIndex ?? idx
            );
          }) })
        ]
      }
    ),
    isPlaying && isMultiplayer && !duelSnapshot.winner && ((duelSnapshot.totalRounds ?? 1) > 1 || duelSnapshot.clashText && !duelSnapshot.koPhaseActive) && /* @__PURE__ */ jsxs(
      "div",
      {
        "aria-label": "Match Rounds",
        className: `fixed z-20 pointer-events-none flex flex-col gap-0.5 ${isMpSideSeamMenu ? "-translate-y-1/2 items-end" : "-translate-x-1/2 items-center"}`,
        style: isMpSideSeamMenu ? {
          right: "max(6px, env(safe-area-inset-right))",
          top: "50%"
        } : {
          top: "calc(max(6px, env(safe-area-inset-top)) + 36px)",
          left: "50%"
        },
        children: [
          (duelSnapshot.totalRounds ?? 1) > 1 && /* @__PURE__ */ jsxs("div", { className: "px-2 py-0.5 rounded-md bg-[#14171d]/90 border border-white/15 text-[10px] font-extrabold tracking-[0.12em] uppercase text-[#f3f1ed] tabular-nums shadow whitespace-nowrap", children: [
            "R",
            duelSnapshot.currentRound ?? 1,
            "/",
            duelSnapshot.totalRounds,
            " ·",
            " ",
            /* @__PURE__ */ jsxs("span", { className: "text-[#38bdf8]", children: [
              "A ",
              duelSnapshot.roundScoreA ?? 0
            ] }),
            " - ",
            /* @__PURE__ */ jsxs("span", { className: "text-[#f87171]", children: [
              duelSnapshot.roundScoreB ?? 0,
              " B"
            ] })
          ] }),
          duelSnapshot.clashText && !duelSnapshot.koPhaseActive && /* @__PURE__ */ jsx("span", { className: "text-[11px] font-extrabold tracking-wide text-[#ffd166] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] whitespace-nowrap", children: duelSnapshot.clashText })
        ]
      }
    ),
    isPlaying && isCombatMode && duelSnapshot.koPhaseActive && !duelSnapshot.winner && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "status",
        className: "fixed inset-0 z-25 pointer-events-none flex flex-col items-center justify-center select-none",
        children: [
          /* @__PURE__ */ jsx("span", { className: "font-display text-6xl sm:text-7xl font-black italic tracking-[0.14em] text-[#ffd166] drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)]", children: "K.O." }),
          /* @__PURE__ */ jsx("span", { className: "mt-1 text-xs font-extrabold uppercase tracking-[0.34em] text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]", children: isTeamMatch ? `TEAM ${duelSnapshot.roundWinner ?? (duelSnapshot.koWinner === "player" ? "A" : "B")} TAKES ROUND · ${duelSnapshot.roundScoreA ?? 0} - ${duelSnapshot.roundScoreB ?? 0}` : duelSnapshot.koWinner === "player" ? "FINISHING BLOW" : "DOWNED" })
        ]
      }
    ),
    isPlaying && isCombatMode && !isMultiplayer && duelSnapshot.player.trappedByElement && !duelSnapshot.winner && !duelSnapshot.koPhaseActive && /* @__PURE__ */ jsxs(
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
    isPlaying && isCombatMode && !isMultiplayer && !paused && setupModalMode === null && /* @__PURE__ */ jsxs(
      "div",
      {
        className: "hidden lg:block fixed z-10 pointer-events-none text-[11px] text-white/45 whitespace-nowrap",
        style: {
          bottom: "max(10px, env(safe-area-inset-bottom))",
          left: "50%",
          transform: "translateX(-50%)"
        },
        children: [
          "J/K Combos · Hold Q/E/Z/X Charge · G Special · B Trap · C/V Dodge · T Camera · Hold R Fly",
          activeFighterCount > 2 ? " · Tab Focus" : "",
          " · P Pause"
        ]
      }
    ),
    isPlaying && paused && setupModalMode === null && (!duelSnapshot.winner || mode === "solo") && /* @__PURE__ */ jsx(
      PauseSettingsModal,
      {
        mode,
        effectiveEnemyElement,
        arenaTheme,
        timeOfDay,
        weather,
        cameraMode,
        graphicsQuality,
        motionBlurEnabled,
        motionBlurPercent,
        focusBlurEnabled,
        focusBlurPercent,
        musicEnabled,
        musicVolume,
        sfxEnvEnabled,
        sfxEnvVolume,
        musicTrackIndex,
        arcadeLevel,
        arcadeBout,
        duelSnapshot,
        teamACount: teamAFighters.length,
        teamBCount: teamBFighters.length,
        multiplayerConfig,
        showSharedTouchPads,
        canFullscreen,
        isFullscreen,
        isOfflineBuild: IS_OFFLINE_BUILD,
        downloadingOffline,
        exportingAndroid,
        onResume: togglePause,
        onReset: handleReset,
        onRestartArcade: handleRestartArcade,
        onOpenTeamSetup: (kind) => {
          setPaused(false);
          setSetupModalMode(kind);
        },
        onToggleMultiplayerLayout: handleToggleMultiplayerLayout,
        onToggleSharedTouchPads: () => setShowSharedTouchPads((v) => !v),
        onChangeArenaTheme: handleChangeArenaThemeSynced,
        onChangeTimeOfDay: handleChangeTimeOfDay,
        onChangeWeather: handleChangeWeather,
        onCycleCamera: handleCycleCamera,
        onChangeGraphicsQuality: handleChangeGraphicsQuality,
        onToggleMotionBlur: handleToggleMotionBlur,
        onChangeMotionBlurPercent: handleChangeMotionBlurPercent,
        onToggleFocusBlur: handleToggleFocusBlur,
        onChangeFocusBlurPercent: handleChangeFocusBlurPercent,
        onToggleMusic: handleToggleMusic,
        onChangeMusicVolume: handleChangeMusicVolume,
        onToggleSfxEnv: handleToggleSfxEnv,
        onChangeSfxEnvVolume: handleChangeSfxEnvVolume,
        onSelectMusicTrack: handleSelectMusicTrack,
        onNextMusicTrack: handleNextMusicTrack,
        onToggleFullscreen: handleToggleFullscreen,
        onDownloadOfflineHtml: handleDownloadOfflineHtml,
        onDownloadAndroidProject: handleDownloadAndroidProject,
        onReturnToMainMenu: handleReturnToMainMenu,
        wifiIsHost: wifiRole === "host",
        onWifiRematch: handleReset,
        onWifiEndMatch: handleWifiEndMatch
      }
    ),
    isPlaying && isCombatMode && duelSnapshot.winner && setupModalMode === null && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-xl px-6 py-5 max-w-sm w-full text-center shadow-2xl", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-[0.22em] text-[#ffd166]", children: mode === "arcade" ? `Arcade · Level ${arcadeLevel} · Fight ${arcadeBout + 1}/4` : mode === "endless" ? "Endless Run Over" : isTeamMatch ? `Match Complete · ${duelSnapshot.roundScoreA ?? 0} - ${duelSnapshot.roundScoreB ?? 0}` : "Knockout" }),
      /* @__PURE__ */ jsx("h2", { className: "mt-1 font-display text-2xl font-bold text-[#f3f1ed]", children: isTeamMatch ? duelSnapshot.winnerLabel || (duelSnapshot.matchWinner === "A" ? "Team A Wins!" : "Team B Wins!") : duelSnapshot.winner === "player" ? mode === "arcade" && arcadeBout === 3 ? `Level ${arcadeLevel} Cleared!` : "Victory!" : "Defeated" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-xs text-white/65 leading-relaxed", children: mode === "endless" ? `You survived to Wave ${duelSnapshot.endlessWave ?? 1} with ${duelSnapshot.endlessKills ?? 0} KOs.` : isTeamMatch ? duelSnapshot.isFreeForAll ? `Free-For-All Complete (Best of ${duelSnapshot.totalRounds ?? 1}).` : `Final Round Score: Team A ${duelSnapshot.roundScoreA ?? 0} — Team B ${duelSnapshot.roundScoreB ?? 0} (Best of ${duelSnapshot.totalRounds ?? 1}).` : duelSnapshot.winner === "player" ? mode === "arcade" ? arcadeBout < 3 ? `Defeated CPU ${effectiveEnemyElement}. Next challenger awaits!` : `You beat all 4 element masters in Level ${arcadeLevel}. Level ${arcadeLevel + 1} ups the challenge!` : `Your ${activePlayerElement} mastery overwhelmed CPU's ${effectiveEnemyElement}.` : mode === "arcade" ? `CPU ${effectiveEnemyElement} stopped you on Level ${arcadeLevel} Fight ${arcadeBout + 1}/4. Retry this match or restart Arcade.` : `CPU ${effectiveEnemyElement} took the round. Adjust your defense or charge heavier blasts.` }),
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
      ) }) : mode === "wifi" ? wifiRole === "host" ? /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center justify-center gap-2", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "px-4 py-2 rounded-lg bg-[#ffd166] text-[#14171d] text-xs font-bold hover:bg-[#ffe08a] transition-colors",
            children: "Rematch"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleWifiEndMatch,
            className: "px-3 py-2 rounded-lg bg-white/10 text-[#f3f1ed] text-xs font-semibold hover:bg-white/20 transition-colors",
            children: "Back to Lobby"
          }
        )
      ] }) : /* @__PURE__ */ jsx("div", { className: "mt-4 text-[11px] font-medium text-white/60", children: "Waiting for host to start a rematch or end the match..." }) : isTeamMatch ? /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center justify-center gap-2", children: [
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
            onClick: () => setSetupModalMode(mode === "multiplayer" ? "multiplayer" : "battle"),
            className: "px-3 py-2 rounded-lg bg-[#ffd166]/20 border border-[#ffd166]/50 text-[#ffd166] text-xs font-semibold hover:bg-[#ffd166]/30 transition-colors",
            children: "Edit Fighters"
          }
        )
      ] }) : /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center justify-center gap-2", children: [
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
      ] }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: mode === "wifi" && wifiRole === "host" ? handleWifiEndMatch : handleReturnToMainMenu,
          className: "mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.06] border border-white/15 text-white/80 text-xs font-medium hover:bg-white/[0.14] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Home, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: mode === "wifi" ? wifiRole === "host" ? "End WiFi Match" : "Leave WiFi Match" : "Main Menu" })
          ]
        }
      )
    ] }) }),
    setupModalMode && /* @__PURE__ */ jsx(
      BattleSetupModal,
      {
        mode: setupModalMode,
        config: setupModalMode === "multiplayer" ? multiplayerConfig : battleConfig,
        arenaTheme,
        hasAndroidBridge,
        onSwitchToWifi: () => {
          setSetupModalMode(null);
          setMode("wifi");
          setWifiLobbyOpen(true);
        },
        onChangeArenaTheme: setArenaTheme,
        onChange: (next) => {
          if (setupModalMode === "multiplayer") setMultiplayerConfig(next);
          else setBattleConfig(next);
        },
        onStart: handleStartConfiguredMatch,
        onClose: () => setSetupModalMode(null)
      }
    ),
    wifiLobbyOpen && /* @__PURE__ */ jsx(
      WiFiLobbyModal,
      {
        initialElement: element,
        initialArenaTheme: arenaTheme,
        initialTimeOfDay: timeOfDay,
        initialWeather: weather,
        onClose: () => setWifiLobbyOpen(false)
      }
    ),
    isPlaying && (isMultiplayer ? /* @__PURE__ */ jsx(
      SplitScreenHud,
      {
        layout: multiplayerConfig.mpLayout,
        fighters: allFighters,
        humanSlots,
        activeFighterCount,
        paused: paused || setupModalMode !== null || Boolean(duelSnapshot.winner),
        showSharedTouchPads,
        playerInputsRef
      }
    ) : /* @__PURE__ */ jsx(
      GamingHud,
      {
        element: activePlayerElement,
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
        onAttackRelease: handleAttackRelease,
        showSwitchFocus: isCombatMode && activeFighterCount > 2,
        focusTargetLabel: duelSnapshot.player.focusedTargetLabel,
        onSwitchFocus: handleSwitchFocus,
        musicEnabled,
        musicTrackIndex,
        onSwitchMusicTrack: handleNextMusicTrack
      }
    ))
  ] });
}
export {
  App as default
};
