import { Fragment, jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import {
  Camera,
  CloudFog,
  CloudLightning,
  CloudRain,
  Download,
  Droplets,
  Flame,
  Gamepad2,
  Globe,
  Infinity as InfinityIcon,
  Maximize2,
  Minimize2,
  Moon,
  Mountain,
  Music,
  Play,
  Settings,
  Settings2,
  SkipForward,
  Smartphone,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  Swords,
  Trophy,
  User,
  Users,
  Volume2,
  Wifi,
  Wind
} from "lucide-react";
import { useState } from "../../vendor/react.js";
import { MUSIC_TRACKS } from "../audio/musicEngine.js";
import { RotaryKnob } from "./RotaryKnob.js";
const ELEMENTS = [
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d] border-[#f6b89e]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d] border-[#ccf4ff]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" }
];
const ARENA_THEMES = [
  { id: "training", label: "Training", activeCls: "bg-[#f3f1ed] text-[#14171d] border-white" },
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d] border-[#f6b89e]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d] border-[#ccf4ff]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" }
];
const CAMERA_MODES = [
  { id: "cinematic", label: "Dynamic" },
  { id: "shoulder", label: "Shoulder" },
  { id: "immersion", label: "Immersion" },
  { id: "ringside", label: "Side" },
  { id: "overhead", label: "Aerial" }
];
const TIME_OF_DAY_OPTIONS = [
  { id: "dawn", label: "Dawn", activeCls: "bg-[#f6b89e] text-[#14171d] border-[#fed7c3]" },
  { id: "day", label: "Day", activeCls: "bg-[#ffd166] text-[#14171d] border-[#fde68a]" },
  { id: "sunset", label: "Sunset", activeCls: "bg-[#ff7f4d] text-[#14171d] border-[#ffb899]" },
  { id: "night", label: "Night", activeCls: "bg-[#6388d9] text-white border-[#a5c0ff]" }
];
const WEATHER_OPTIONS = [
  { id: "clear", label: "Clear", activeCls: "bg-[#f3f1ed] text-[#14171d] border-white" },
  { id: "mist", label: "Mist", activeCls: "bg-[#93c5fd] text-[#0c192c] border-[#dbeafe]" },
  { id: "rain", label: "Rain", activeCls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" },
  { id: "snow", label: "Snow", activeCls: "bg-[#e0f2fe] text-[#0c192c] border-white" },
  { id: "storm", label: "Storm", activeCls: "bg-[#a78bfa] text-[#14171d] border-[#ddd6fe]" }
];
function TodIcon({ tod, className }) {
  if (tod === "dawn") return /* @__PURE__ */ jsx(Sunrise, { className });
  if (tod === "sunset") return /* @__PURE__ */ jsx(Sunset, { className });
  if (tod === "night") return /* @__PURE__ */ jsx(Moon, { className });
  return /* @__PURE__ */ jsx(Sun, { className });
}
function WeatherIcon({ weather, className }) {
  if (weather === "mist") return /* @__PURE__ */ jsx(CloudFog, { className });
  if (weather === "rain") return /* @__PURE__ */ jsx(CloudRain, { className });
  if (weather === "snow") return /* @__PURE__ */ jsx(Snowflake, { className });
  if (weather === "storm") return /* @__PURE__ */ jsx(CloudLightning, { className });
  return /* @__PURE__ */ jsx(Sun, { className });
}
const MODES = [
  { id: "duel", label: "1v1 Duel", subtitle: "Head-to-head combat", accentCls: "bg-[#f3f1ed] text-[#14171d]" },
  { id: "arcade", label: "Arcade", subtitle: "4-stage master gauntlet", accentCls: "bg-[#ffd166] text-[#14171d]" },
  { id: "endless", label: "Endless", subtitle: "Escalating waves & 2v1s", accentCls: "bg-[#f87171] text-[#14171d]" },
  { id: "solo", label: "Solo Practice", subtitle: "Free movement & flight", accentCls: "bg-[#f3f1ed] text-[#14171d]" },
  { id: "battle", label: "Team Battle", subtitle: "Custom squads up to 4", accentCls: "bg-[#38bdf8] text-[#0c192c]" },
  { id: "multiplayer", label: "Local Multi", subtitle: "2P–4P split or shared view", accentCls: "bg-[#a78bfa] text-[#14171d]" },
  { id: "wifi", label: "WiFi Multiplayer", subtitle: "Hotspot / WiFi LAN (up to 4)", accentCls: "bg-[#34d399] text-[#0c192c]" }
];
function ElementIcon({ el, className }) {
  if (el === "fire") return /* @__PURE__ */ jsx(Flame, { className });
  if (el === "air") return /* @__PURE__ */ jsx(Wind, { className });
  if (el === "water") return /* @__PURE__ */ jsx(Droplets, { className });
  return /* @__PURE__ */ jsx(Mountain, { className });
}
function ModeIcon({ mode, className }) {
  if (mode === "arcade") return /* @__PURE__ */ jsx(Trophy, { className });
  if (mode === "endless") return /* @__PURE__ */ jsx(InfinityIcon, { className });
  if (mode === "solo") return /* @__PURE__ */ jsx(User, { className });
  if (mode === "battle") return /* @__PURE__ */ jsx(Users, { className });
  if (mode === "multiplayer") return /* @__PURE__ */ jsx(Gamepad2, { className });
  if (mode === "wifi") return /* @__PURE__ */ jsx(Wifi, { className });
  return /* @__PURE__ */ jsx(Swords, { className });
}
const MainMenu = ({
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
  isOfflineBuild,
  downloadingOffline,
  exportingAndroid,
  downloadError,
  onSelectMode,
  onSelectElement,
  onSelectEnemyElement,
  onChangeArenaTheme,
  onChangeTimeOfDay,
  onChangeWeather,
  onChangeCameraMode,
  onChangeGraphicsQuality,
  onToggleMotionBlur,
  onChangeMotionBlurPercent,
  onToggleFocusBlur,
  onChangeFocusBlurPercent,
  onToggleMusic,
  onChangeMusicVolume,
  onToggleSfxEnv,
  onChangeSfxEnvVolume,
  onSelectMusicTrack,
  onNextMusicTrack,
  onToggleSharedTouchPads,
  onToggleFullscreen,
  onOpenTeamSetup,
  onOpenWifiLobby,
  hasAndroidBridge = false,
  onUpdateBattleConfig,
  onUpdateMultiplayerConfig,
  onStartMatch,
  onDownloadOfflineHtml,
  onDownloadAndroidProject
}) => {
  const [activeTab, setActiveTab] = useState("play");
  const canHotSwapInGame = mode === "solo" || mode === "arcade" || mode === "endless";
  const activeModeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];
  const battleTeamA = battleConfig.slots.filter((s) => s.team === "A");
  const battleTeamB = battleConfig.slots.filter((s) => s.team === "B");
  const mpHumans = multiplayerConfig.slots.filter((s) => s.control !== "ai");
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-gradient-to-b from-[#0d1015]/55 via-[#0d1015]/30 to-[#0d1015]/75", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-2xl bg-[#14171d]/[0.92] backdrop-blur-md border border-white/15 shadow-2xl overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-black/25", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "font-display text-xl sm:text-2xl font-bold tracking-tight text-[#f3f1ed]", children: "ElemansX" }),
        /* @__PURE__ */ jsx("p", { className: "text-[11px] font-medium text-white/55", children: "Elemental Martial Arts Combat" })
      ] }),
      /* @__PURE__ */ jsxs(
        "div",
        {
          role: "tablist",
          "aria-label": "Main Menu Sections",
          className: "inline-flex items-center p-0.5 rounded-lg bg-black/45 border border-white/15",
          children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": activeTab === "play",
                onClick: () => setActiveTab("play"),
                className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${activeTab === "play" ? "bg-[#f3f1ed] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(Swords, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: "Play" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": activeTab === "settings",
                onClick: () => setActiveTab("settings"),
                className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${activeTab === "settings" ? "bg-[#ffd166] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(Settings, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: "Settings" })
                ]
              }
            )
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 studio-scroll", children: [
      activeTab === "play" ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("section", { "aria-label": "Select Game Mode", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 mb-2.5", children: [
            /* @__PURE__ */ jsx("h2", { className: "text-[11px] font-bold uppercase tracking-[0.16em] text-white/70", children: "1. Choose Mode" }),
            /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-white/50", children: activeModeMeta.subtitle })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", children: MODES.map((m) => {
            const selected = mode === m.id;
            const isWifiDisabled = m.id === "wifi" && !hasAndroidBridge;
            const subtitleText = isWifiDisabled ? "Available in the Android app" : m.subtitle;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                disabled: isWifiDisabled,
                onClick: () => {
                  onSelectMode(m.id);
                  if (m.id === "wifi" && onOpenWifiLobby) {
                    onOpenWifiLobby();
                  }
                },
                "aria-pressed": selected,
                className: `flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${isWifiDisabled ? "bg-white/[0.02] border-white/8 text-white/40 cursor-not-allowed" : selected ? `${m.accentCls} border-white/60 shadow-md` : "bg-white/[0.04] border-white/10 text-white/85 hover:bg-white/[0.1] hover:border-white/25"}`,
                children: [
                  /* @__PURE__ */ jsx(ModeIcon, { mode: m.id, className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("div", { className: "text-xs font-bold leading-tight truncate", children: m.label }),
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        className: `text-[10px] leading-tight truncate mt-0.5 ${isWifiDisabled ? "text-white/45" : selected ? "opacity-80" : "text-white/50"}`,
                        children: subtitleText
                      }
                    )
                  ] })
                ]
              },
              m.id
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs(
          "section",
          {
            "aria-label": "Match Setup",
            className: "rounded-xl bg-black/35 border border-white/12 p-3.5 sm:p-4 space-y-4",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxs("h2", { className: "text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffd166]", children: [
                  "2. ",
                  activeModeMeta.label,
                  " Setup"
                ] }),
                canHotSwapInGame ? /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-[#bae6fd]", children: "In-game element switching enabled" }) : /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-white/55", children: "Locked fighters once match begins" })
              ] }),
              mode !== "battle" && mode !== "multiplayer" && mode !== "wifi" && /* @__PURE__ */ jsxs("div", { className: `grid gap-3 ${mode === "duel" ? "sm:grid-cols-2" : "grid-cols-1"}`, children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-white/75 mb-1.5", children: "Your Fighter" }),
                  /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1.5", children: ELEMENTS.map((item) => /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => onSelectElement(item.id),
                      "aria-pressed": element === item.id,
                      className: `flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${element === item.id ? item.activeCls : "bg-white/[0.06] border-white/12 text-white/75 hover:bg-white/[0.12] hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsx("span", { children: item.label })
                      ]
                    },
                    item.id
                  )) })
                ] }),
                mode === "duel" && /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-[#fca5a5] mb-1.5", children: "Opponent (CPU)" }),
                  /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1.5", children: ELEMENTS.map((item) => /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => onSelectEnemyElement(item.id),
                      "aria-pressed": enemyElement === item.id,
                      className: `flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${enemyElement === item.id ? item.activeCls : "bg-white/[0.06] border-white/12 text-white/75 hover:bg-white/[0.12] hover:text-white"}`,
                      children: [
                        /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsx("span", { children: item.label })
                      ]
                    },
                    item.id
                  )) })
                ] })
              ] }),
              mode === "battle" && /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2.5", children: [
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-xs font-bold text-[#f3f1ed]", children: [
                      "Team A (",
                      battleTeamA.map((s) => s.element).join(", "),
                      ") vs Team B (",
                      battleTeamB.map((s) => s.element).join(", "),
                      ")"
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-white/55", children: [
                      battleTeamA.length,
                      "v",
                      battleTeamB.length,
                      " ·",
                      " ",
                      battleConfig.rounds === 1 ? "Single Match" : `Best of ${battleConfig.rounds}`
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => onOpenTeamSetup("battle"),
                      className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38bdf8]/20 border border-[#38bdf8]/50 text-[#bae6fd] text-xs font-semibold hover:bg-[#38bdf8]/30 transition-colors whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsx(Settings2, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsx("span", { children: "Customize Fighters" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-semibold uppercase tracking-wider text-white/55 mr-1", children: "Rounds:" }),
                  [1, 3, 5].map((r) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onUpdateBattleConfig({ ...battleConfig, rounds: r }),
                      className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${battleConfig.rounds === r ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
                      children: r === 1 ? "1 Rnd" : `BO${r}`
                    },
                    r
                  ))
                ] })
              ] }),
              mode === "multiplayer" && /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2.5", children: [
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-xs font-bold text-[#f3f1ed]", children: [
                      mpHumans.length,
                      " Human Players ·",
                      " ",
                      multiplayerConfig.mpLayout === "split" ? "Split Screen" : "One Screen",
                      " ·",
                      " ",
                      multiplayerConfig.rounds === 1 ? "1 Round" : `BO${multiplayerConfig.rounds}`
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "text-[11px] text-white/55", children: multiplayerConfig.slots.map((s) => `${s.control === "ai" ? "CPU" : s.control.toUpperCase()} (${s.element})`).join(" · ") })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => onOpenTeamSetup("multiplayer"),
                      className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#a78bfa]/20 border border-[#a78bfa]/50 text-[#ddd6fe] text-xs font-semibold hover:bg-[#a78bfa]/30 transition-colors whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsx(Settings2, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsx("span", { children: "Customize Players" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center p-0.5 rounded-lg bg-black/45 border border-white/12", children: [
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => onUpdateMultiplayerConfig({ ...multiplayerConfig, mpLayout: "split" }),
                        className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${multiplayerConfig.mpLayout === "split" ? "bg-[#38bdf8] text-[#0c192c]" : "text-white/70 hover:text-white"}`,
                        children: "Split Screen"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => onUpdateMultiplayerConfig({ ...multiplayerConfig, mpLayout: "shared" }),
                        className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${multiplayerConfig.mpLayout === "shared" ? "bg-[#ffd166] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                        children: "One Screen"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "inline-flex items-center gap-1", children: [1, 3, 5].map((r) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onUpdateMultiplayerConfig({ ...multiplayerConfig, rounds: r }),
                      className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${multiplayerConfig.rounds === r ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
                      children: r === 1 ? "1 Rnd" : `BO${r}`
                    },
                    r
                  )) })
                ] })
              ] }),
              mode === "wifi" && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#34d399]/[0.08] border border-[#34d399]/30 px-3 py-2.5", children: [
                /* @__PURE__ */ jsxs("div", { className: "space-y-0.5", children: [
                  /* @__PURE__ */ jsx("div", { className: "text-xs font-bold text-[#f3f1ed]", children: "WiFi Multiplayer (1 Player per Phone)" }),
                  /* @__PURE__ */ jsx("div", { className: "text-[11px] text-white/60", children: hasAndroidBridge ? "Host a room or join another phone over hotspot or WiFi." : "Available in the Android app" })
                ] }),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: !hasAndroidBridge,
                    onClick: () => onOpenWifiLobby?.(),
                    className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#34d399] text-[#0c192c] text-xs font-extrabold hover:bg-[#6ee7b7] disabled:opacity-45 transition-colors whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsx(Wifi, { className: "w-3.5 h-3.5" }),
                      /* @__PURE__ */ jsx("span", { children: hasAndroidBridge ? "Host / Join WiFi" : "Available in the Android app" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2 pt-2 border-t border-white/10", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-semibold text-white/75 mb-1.5", children: [
                    /* @__PURE__ */ jsx(Globe, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
                    /* @__PURE__ */ jsx("span", { children: "Arena Environment" })
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: ARENA_THEMES.map((t) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onChangeArenaTheme(t.id),
                      "aria-pressed": arenaTheme === t.id,
                      className: `py-1.5 px-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap ${arenaTheme === t.id ? t.activeCls : "bg-white/[0.06] border-white/12 text-white/70 hover:bg-white/[0.12] hover:text-white"}`,
                      children: t.label
                    },
                    t.id
                  )) })
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-semibold text-white/75 mb-1.5", children: [
                    /* @__PURE__ */ jsx(Camera, { className: "w-3.5 h-3.5 text-[#38bdf8]" }),
                    /* @__PURE__ */ jsx("span", { children: "Camera Angle" })
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: CAMERA_MODES.map((c) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onChangeCameraMode(c.id),
                      "aria-pressed": cameraMode === c.id,
                      className: `py-1.5 px-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap ${cameraMode === c.id ? "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" : "bg-white/[0.06] border-white/12 text-white/70 hover:bg-white/[0.12] hover:text-white"}`,
                      children: c.label
                    },
                    c.id
                  )) })
                ] })
              ] })
            ]
          }
        )
      ] }) : (
        /* Settings Tab inside Main Menu */
        /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-3.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-bold uppercase tracking-wider text-white/80", children: "Sky & Weather" }),
              /* @__PURE__ */ jsxs("span", { className: "text-[11px] text-white/55 capitalize", children: [
                timeOfDay,
                " · ",
                weather
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-white/70 mb-1.5", children: "Time of Day" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1.5", children: TIME_OF_DAY_OPTIONS.map((opt) => /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeTimeOfDay(opt.id),
                  "aria-pressed": timeOfDay === opt.id,
                  className: `inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${timeOfDay === opt.id ? opt.activeCls : "bg-white/[0.06] border-white/12 text-white/75 hover:bg-white/[0.12] hover:text-white"}`,
                  children: [
                    /* @__PURE__ */ jsx(TodIcon, { tod: opt.id, className: "w-3.5 h-3.5 shrink-0" }),
                    /* @__PURE__ */ jsx("span", { children: opt.label })
                  ]
                },
                opt.id
              )) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-white/70 mb-1.5", children: "Weather" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1.5", children: WEATHER_OPTIONS.map((opt) => /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeWeather(opt.id),
                  "aria-pressed": weather === opt.id,
                  className: `inline-flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${weather === opt.id ? opt.activeCls : "bg-white/[0.06] border-white/12 text-white/75 hover:bg-white/[0.12] hover:text-white"}`,
                  children: [
                    /* @__PURE__ */ jsx(WeatherIcon, { weather: opt.id, className: "w-3.5 h-3.5 shrink-0" }),
                    /* @__PURE__ */ jsx("span", { children: opt.label })
                  ]
                },
                opt.id
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-2.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-bold uppercase tracking-wider text-white/80", children: "Graphics Quality" }),
              /* @__PURE__ */ jsx("span", { className: "text-[11px] text-white/55", children: graphicsQuality === "low" ? "Max FPS · No Shadows" : graphicsQuality === "medium" ? "Balanced Mobile" : "Full Detail & Shadows" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: ["low", "medium", "high"].map((opt) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => onChangeGraphicsQuality(opt),
                className: `py-2 rounded-lg text-xs font-semibold capitalize transition-colors ${graphicsQuality === opt ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
                children: opt
              },
              opt
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/80", children: [
                /* @__PURE__ */ jsx(Volume2, { className: "w-4 h-4 text-[#ffd166]" }),
                /* @__PURE__ */ jsx("span", { children: "Sound & Music" })
              ] }),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: onNextMusicTrack,
                  className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#ffd166] transition-colors",
                  children: [
                    /* @__PURE__ */ jsx(Music, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsx("span", { children: "Switch Track" }),
                    /* @__PURE__ */ jsx(SkipForward, { className: "w-3.5 h-3.5" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
              /* @__PURE__ */ jsx(
                RotaryKnob,
                {
                  label: "Music",
                  sublabel: MUSIC_TRACKS[musicTrackIndex]?.title ?? "Soundtrack",
                  enabled: musicEnabled,
                  value: musicVolume,
                  accentHex: "#ffd166",
                  activeBtnCls: "bg-[#ffd166] text-[#14171d]",
                  onToggle: onToggleMusic,
                  onChange: onChangeMusicVolume
                }
              ),
              /* @__PURE__ */ jsx(
                RotaryKnob,
                {
                  label: "Environment",
                  sublabel: "Moves, World & Voices",
                  enabled: sfxEnvEnabled,
                  value: sfxEnvVolume,
                  accentHex: "#38bdf8",
                  activeBtnCls: "bg-[#38bdf8] text-[#0c192c]",
                  onToggle: onToggleSfxEnv,
                  onChange: onChangeSfxEnvVolume
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1", children: MUSIC_TRACKS.map((track) => {
              const active = track.index === musicTrackIndex;
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onSelectMusicTrack(track.index),
                  className: `px-2.5 py-1.5 rounded-lg text-left border transition-colors ${active ? "bg-[#ffd166]/20 border-[#ffd166]/70 text-[#ffd166]" : "bg-white/[0.05] border-white/10 text-white/75 hover:bg-white/15 hover:text-white"}`,
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-[11px] font-bold truncate", children: [
                      track.index + 1,
                      ". ",
                      track.title
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "text-[9.5px] opacity-65 truncate", children: track.vibe })
                  ]
                },
                track.index
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-bold uppercase tracking-wider text-white/80", children: "Camera Blur & Focus" }),
              /* @__PURE__ */ jsx("span", { className: "text-[11px] text-white/55", children: "Drag Dials" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
              /* @__PURE__ */ jsx(
                RotaryKnob,
                {
                  label: "Motion Blur",
                  sublabel: "Speed Trail",
                  enabled: motionBlurEnabled,
                  value: motionBlurPercent,
                  accentHex: "#ffd166",
                  activeBtnCls: "bg-[#ffd166] text-[#14171d]",
                  onToggle: onToggleMotionBlur,
                  onChange: onChangeMotionBlurPercent
                }
              ),
              /* @__PURE__ */ jsx(
                RotaryKnob,
                {
                  label: "Focus Blur",
                  sublabel: "Background Depth",
                  enabled: focusBlurEnabled,
                  value: focusBlurPercent,
                  accentHex: "#38bdf8",
                  activeBtnCls: "bg-[#38bdf8] text-[#0c192c]",
                  onToggle: onToggleFocusBlur,
                  onChange: onChangeFocusBlurPercent
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-3", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-wider text-white/80", children: "Controls & Display" }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: onToggleSharedTouchPads,
                  className: `flex-1 min-w-[160px] py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${showSharedTouchPads ? "bg-[#38bdf8]/20 border-[#38bdf8]/50 text-[#bae6fd]" : "bg-white/10 border-white/15 text-white/75 hover:text-white"}`,
                  children: [
                    "One-Screen Touch Pads: ",
                    showSharedTouchPads ? "On" : "Off"
                  ]
                }
              ),
              canFullscreen && /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: onToggleFullscreen,
                  className: "inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-white/85 hover:bg-white/20 transition-colors",
                  children: [
                    isFullscreen ? /* @__PURE__ */ jsx(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsx(Maximize2, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsx("span", { children: isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen" })
                  ]
                }
              )
            ] })
          ] }),
          !isOfflineBuild && /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 space-y-2.5", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-wider text-white/80", children: "Offline & Android Export" }),
            /* @__PURE__ */ jsxs("div", { className: "grid sm:grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: onDownloadOfflineHtml,
                  disabled: downloadingOffline,
                  className: "inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#38bdf8]/15 border border-[#38bdf8]/40 text-[#bae6fd] text-xs font-semibold hover:bg-[#38bdf8]/25 disabled:opacity-60 transition-colors",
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
                  onClick: onDownloadAndroidProject,
                  disabled: exportingAndroid,
                  className: "inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#34d399]/15 border border-[#34d399]/40 text-[#a7f3d0] text-xs font-semibold hover:bg-[#34d399]/25 disabled:opacity-60 transition-colors",
                  children: [
                    /* @__PURE__ */ jsx(Smartphone, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsx("span", { children: exportingAndroid ? "Exporting Android Project..." : "Export Android Gradle (.txt)" })
                  ]
                }
              )
            ] })
          ] })
        ] })
      ),
      downloadError && /* @__PURE__ */ jsx(
        "div",
        {
          role: "status",
          className: "rounded-lg bg-[#991b1b]/90 border border-[#fca5a5]/40 px-3 py-2 text-xs font-medium text-white",
          children: downloadError
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-white/10 bg-black/35", children: [
      /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-white/55 hidden sm:block", children: [
        "Arena: ",
        /* @__PURE__ */ jsx("span", { className: "text-white/90 font-semibold capitalize", children: arenaTheme }),
        " ·",
        " ",
        "Sky:",
        " ",
        /* @__PURE__ */ jsxs("span", { className: "text-white/90 font-semibold capitalize", children: [
          timeOfDay,
          " / ",
          weather
        ] }),
        " ",
        "· Camera:",
        " ",
        /* @__PURE__ */ jsx("span", { className: "text-white/90 font-semibold", children: CAMERA_MODES.find((c) => c.id === cameraMode)?.label ?? "Dynamic" })
      ] }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onStartMatch,
          className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#ffd166] text-[#14171d] text-sm font-extrabold hover:bg-[#ffe08a] active:scale-[0.99] transition-all shadow-lg",
          children: [
            /* @__PURE__ */ jsx(Play, { className: "w-4 h-4 fill-current" }),
            /* @__PURE__ */ jsx("span", { children: mode === "solo" ? "Enter Practice" : "Start Match" })
          ]
        }
      )
    ] })
  ] }) });
};
export {
  MainMenu
};
