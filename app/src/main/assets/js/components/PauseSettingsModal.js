import { Fragment, jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import {
  Camera,
  CloudFog,
  CloudLightning,
  CloudRain,
  Download,
  Globe,
  Home,
  Maximize2,
  Minimize2,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Settings2,
  SkipForward,
  Smartphone,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  Trophy,
  Volume2
} from "lucide-react";
import { useState } from "../../vendor/react.js";
import { MUSIC_TRACKS } from "../audio/musicEngine.js";
import { RotaryKnob } from "./RotaryKnob.js";
const ARENA_THEMES = [
  { id: "training", label: "Training", activeCls: "bg-[#f3f1ed] text-[#14171d]" },
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c]" }
];
const CAMERA_LABELS = {
  cinematic: "Dynamic",
  shoulder: "Shoulder",
  immersion: "Immersion",
  ringside: "Side",
  overhead: "Aerial"
};
const TIME_OF_DAY_OPTIONS = [
  { id: "dawn", label: "Dawn", activeCls: "bg-[#f6b89e] text-[#14171d]" },
  { id: "day", label: "Day", activeCls: "bg-[#ffd166] text-[#14171d]" },
  { id: "sunset", label: "Sunset", activeCls: "bg-[#ff7f4d] text-[#14171d]" },
  { id: "night", label: "Night", activeCls: "bg-[#6388d9] text-white" }
];
const WEATHER_OPTIONS = [
  { id: "clear", label: "Clear", activeCls: "bg-[#f3f1ed] text-[#14171d]" },
  { id: "mist", label: "Mist", activeCls: "bg-[#93c5fd] text-[#0c192c]" },
  { id: "rain", label: "Rain", activeCls: "bg-[#38bdf8] text-[#0c192c]" },
  { id: "snow", label: "Snow", activeCls: "bg-[#e0f2fe] text-[#0c192c]" },
  { id: "storm", label: "Storm", activeCls: "bg-[#a78bfa] text-[#14171d]" }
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
const PauseSettingsModal = ({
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
  teamACount,
  teamBCount,
  multiplayerConfig,
  showSharedTouchPads,
  canFullscreen,
  isFullscreen,
  isOfflineBuild,
  downloadingOffline,
  exportingAndroid,
  onResume,
  onReset,
  onRestartArcade,
  onOpenTeamSetup,
  onToggleMultiplayerLayout,
  onToggleSharedTouchPads,
  onChangeArenaTheme,
  onChangeTimeOfDay,
  onChangeWeather,
  onCycleCamera,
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
  onToggleFullscreen,
  onDownloadOfflineHtml,
  onDownloadAndroidProject,
  onReturnToMainMenu,
  wifiIsHost = false,
  onWifiRematch,
  onWifiEndMatch
}) => {
  const [tab, setTab] = useState("pause");
  const isMultiplayer = mode === "multiplayer";
  const isWifi = mode === "wifi";
  const isTeamMatch = mode === "battle" || mode === "multiplayer";
  const subtitle = mode === "arcade" ? `Arcade Level ${arcadeLevel} · Fight ${arcadeBout + 1}/4 vs ${effectiveEnemyElement}` : mode === "endless" ? `Endless Survival · Wave ${duelSnapshot.endlessWave ?? 1} · ${duelSnapshot.endlessKills ?? 0} KOs` : mode === "battle" ? `Team Battle (${teamACount}v${teamBCount}) · Round ${duelSnapshot.currentRound ?? 1}/${duelSnapshot.totalRounds ?? 1}` : mode === "multiplayer" ? `Multiplayer (${multiplayerConfig.mpLayout === "split" ? "Split Screen" : "One Screen"}) · Round ${duelSnapshot.currentRound ?? 1}/${duelSnapshot.totalRounds ?? 1}` : mode === "wifi" ? `WiFi Multiplayer · ${wifiIsHost ? "Host" : "Joiner"} · Round ${duelSnapshot.currentRound ?? 1}/${duelSnapshot.totalRounds ?? 1}` : mode === "solo" ? "Solo Practice · Free arena training & bending" : `1v1 Duel vs ${effectiveEnemyElement}`;
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-3 sm:p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-2xl w-full max-w-md max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "px-5 pt-4 pb-3 border-b border-white/10 bg-black/25 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-lg font-bold text-[#f3f1ed] leading-tight", children: tab === "pause" ? "Game Paused" : "Settings" }),
        /* @__PURE__ */ jsx("p", { className: "text-[11px] text-white/60 capitalize mt-0.5", children: subtitle })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center p-0.5 rounded-lg bg-black/45 border border-white/15 shrink-0", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => setTab("pause"),
            className: `inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${tab === "pause" ? "bg-[#f3f1ed] text-[#14171d]" : "text-white/70 hover:text-white"}`,
            children: [
              /* @__PURE__ */ jsx(Pause, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx("span", { children: "Match" })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => setTab("settings"),
            className: `inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${tab === "settings" ? "bg-[#ffd166] text-[#14171d]" : "text-white/70 hover:text-white"}`,
            children: [
              /* @__PURE__ */ jsx(Settings, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx("span", { children: "Settings" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "p-5 overflow-y-auto space-y-3 studio-scroll", children: tab === "pause" ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2", children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onResume,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffd166] text-[#14171d] text-xs font-extrabold hover:bg-[#ffe08a] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5 fill-current" }),
            /* @__PURE__ */ jsx("span", { children: isWifi && !wifiIsHost ? "Request Resume (Host)" : "Resume Match" })
          ]
        }
      ),
      isTeamMatch && /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => onOpenTeamSetup(isMultiplayer ? "multiplayer" : "battle"),
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/45 text-[#bae6fd] text-xs font-semibold hover:bg-[#38bdf8]/25 transition-colors",
          children: [
            /* @__PURE__ */ jsx(Settings2, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: "Edit Fighters & Rules" })
          ]
        }
      ),
      !isWifi || wifiIsHost ? /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onReset,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-[#f3f1ed] text-xs font-semibold hover:bg-white/20 transition-colors",
          children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: mode === "arcade" ? "Restart Stage" : mode === "endless" ? "Restart Endless" : mode === "solo" ? "Reset Arena" : "Restart Match" })
          ]
        }
      ) : /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-[11px] text-white/60 text-center", children: "Restart, Rematch, and Match Rules are controlled by the Host. Local camera, graphics, and sound stay editable in Settings." }),
      isWifi && wifiIsHost && onWifiRematch && /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onWifiRematch,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#34d399]/15 border border-[#34d399]/40 text-[#a7f3d0] text-xs font-semibold hover:bg-[#34d399]/25 transition-colors",
          children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: "Rematch" })
          ]
        }
      ),
      mode === "arcade" && /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onRestartArcade,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-[#ffd166] text-xs font-semibold hover:bg-white/[0.12] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Trophy, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: "Restart Arcade (Level 1)" })
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "pt-2 mt-1 border-t border-white/10", children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: isWifi && wifiIsHost && onWifiEndMatch ? onWifiEndMatch : onReturnToMainMenu,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white/85 text-xs font-semibold hover:bg-white/[0.14] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Home, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: isWifi ? wifiIsHost ? "End WiFi Match" : "Leave WiFi Match" : "Main Menu" })
          ]
        }
      ) })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "space-y-3 text-left", children: [
      isWifi && !wifiIsHost ? /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 text-[11px] text-white/60", children: [
        "Arena (",
        arenaTheme,
        "), Sky (",
        timeOfDay,
        "), and Weather (",
        weather,
        ") are synced by the Host. Camera, Graphics, and Audio below are local to your phone."
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2", children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center justify-between gap-2", children: /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: [
            /* @__PURE__ */ jsx(Globe, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
            /* @__PURE__ */ jsx("span", { children: "Arena Environment" })
          ] }) }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: ARENA_THEMES.map((tOpt) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onChangeArenaTheme(tOpt.id),
              className: `py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${arenaTheme === tOpt.id ? tOpt.activeCls : "bg-white/10 text-white/75 hover:bg-white/20"}`,
              children: tOpt.label
            },
            tOpt.id
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: [
              /* @__PURE__ */ jsx(Sun, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
              /* @__PURE__ */ jsx("span", { children: "Time of Day & Weather" })
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "text-[10px] text-white/50 capitalize", children: [
              timeOfDay,
              " · ",
              weather
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1", children: TIME_OF_DAY_OPTIONS.map((opt) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onChangeTimeOfDay(opt.id),
              className: `inline-flex items-center justify-center gap-1 py-1.5 px-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${timeOfDay === opt.id ? opt.activeCls : "bg-white/10 text-white/75 hover:bg-white/20"}`,
              children: [
                /* @__PURE__ */ jsx(TodIcon, { tod: opt.id, className: "w-3 h-3 shrink-0" }),
                /* @__PURE__ */ jsx("span", { children: opt.label })
              ]
            },
            opt.id
          )) }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: WEATHER_OPTIONS.map((opt) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onChangeWeather(opt.id),
              className: `inline-flex items-center justify-center gap-1 py-1.5 px-1 rounded-md text-[10.5px] font-semibold transition-colors whitespace-nowrap ${weather === opt.id ? opt.activeCls : "bg-white/10 text-white/75 hover:bg-white/20"}`,
              children: [
                /* @__PURE__ */ jsx(WeatherIcon, { weather: opt.id, className: "w-3 h-3 shrink-0" }),
                /* @__PURE__ */ jsx("span", { children: opt.label })
              ]
            },
            opt.id
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2", children: [
        /* @__PURE__ */ jsx("div", { className: "text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: "Camera & Display" }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: onCycleCamera,
              className: "flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/10 text-white/90 text-xs font-semibold hover:bg-white/20 transition-colors",
              children: [
                /* @__PURE__ */ jsx(Camera, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "Camera: ",
                  CAMERA_LABELS[cameraMode] ?? "Dynamic"
                ] })
              ]
            }
          ),
          canFullscreen && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: onToggleFullscreen,
              className: "inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/10 text-white/90 text-xs font-semibold hover:bg-white/20 transition-colors",
              children: [
                isFullscreen ? /* @__PURE__ */ jsx(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsx(Maximize2, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsx("span", { children: isFullscreen ? "Window" : "Full" })
              ]
            }
          )
        ] }),
        isMultiplayer && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: onToggleMultiplayerLayout,
              className: "flex-1 min-w-[120px] py-1.5 px-2.5 rounded-lg bg-[#a78bfa]/20 border border-[#a78bfa]/50 text-[#ddd6fe] text-xs font-semibold hover:bg-[#a78bfa]/30 transition-colors",
              children: [
                "View: ",
                multiplayerConfig.mpLayout === "split" ? "Split Screen" : "One Screen"
              ]
            }
          ),
          multiplayerConfig.mpLayout === "shared" && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: onToggleSharedTouchPads,
              className: `py-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors ${showSharedTouchPads ? "bg-[#38bdf8]/20 border-[#38bdf8]/55 text-[#bae6fd]" : "bg-white/10 border-white/15 text-white/75 hover:text-white"}`,
              children: showSharedTouchPads ? "Touch Pads: On" : "Touch Pads: Off"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: "Graphics Quality" }),
          /* @__PURE__ */ jsx("span", { className: "text-[10px] text-white/50", children: graphicsQuality === "low" ? "Max FPS · No Shadows" : graphicsQuality === "medium" ? "Balanced Mobile" : "Full Detail & Shadows" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1.5", children: ["low", "medium", "high"].map((opt) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => onChangeGraphicsQuality(opt),
            className: `py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${graphicsQuality === opt ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
            children: opt
          },
          opt
        )) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: [
            /* @__PURE__ */ jsx(Volume2, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
            /* @__PURE__ */ jsx("span", { children: "Sound & Music" })
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: onNextMusicTrack,
              className: "inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-[#ffd166] transition-colors",
              children: [
                /* @__PURE__ */ jsx(Music, { className: "w-3 h-3" }),
                /* @__PURE__ */ jsx("span", { children: "Next Track" }),
                /* @__PURE__ */ jsx(SkipForward, { className: "w-3 h-3" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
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
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1 pt-0.5", children: MUSIC_TRACKS.map((track) => {
          const active = track.index === musicTrackIndex;
          return /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onSelectMusicTrack(track.index),
              className: `px-2 py-1 rounded-md text-left border transition-colors ${active ? "bg-[#ffd166]/20 border-[#ffd166]/70 text-[#ffd166]" : "bg-white/[0.05] border-white/10 text-white/70 hover:bg-white/15 hover:text-white"}`,
              children: /* @__PURE__ */ jsxs("div", { className: "text-[10px] font-bold truncate", children: [
                track.index + 1,
                ". ",
                track.title
              ] })
            },
            track.index
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/10 p-3 space-y-2.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80", children: "Camera Blur & Focus" }),
          /* @__PURE__ */ jsx("span", { className: "text-[10px] text-white/50", children: "Drag Dials" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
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
      !isOfflineBuild && /* @__PURE__ */ jsxs("div", { className: "space-y-2 pt-1", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: onDownloadOfflineHtml,
            disabled: downloadingOffline,
            className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.07] border border-white/15 text-white/85 text-xs font-semibold hover:bg-white/[0.14] disabled:opacity-60 transition-colors",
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
            className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#34d399]/[0.12] border border-[#34d399]/35 text-[#a7f3d0] text-xs font-semibold hover:bg-[#34d399]/[0.22] disabled:opacity-60 transition-colors",
            children: [
              /* @__PURE__ */ jsx(Smartphone, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsx("span", { children: exportingAndroid ? "Exporting Android Project..." : "Export Android Gradle (.txt)" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onReturnToMainMenu,
          className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white/85 text-xs font-semibold hover:bg-white/[0.14] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Home, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { children: "Main Menu" })
          ]
        }
      )
    ] }) })
  ] }) });
};
export {
  PauseSettingsModal
};
