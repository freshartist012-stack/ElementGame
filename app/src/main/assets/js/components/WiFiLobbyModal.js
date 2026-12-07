import { Fragment, jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import {
  CloudFog,
  CloudLightning,
  CloudRain,
  Copy,
  Droplets,
  Flame,
  Globe,
  Moon,
  Mountain,
  Play,
  RefreshCw,
  Shield,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  Users,
  Wifi,
  Wind,
  X
} from "lucide-react";
import { useEffect, useState } from "../../vendor/react.js";
import { networkSession } from "../network/networkSession.js";
const ELEMENTS = [
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d] border-[#f6b89e]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d] border-[#ccf4ff]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" }
];
const ARENAS = [
  { id: "training", label: "Training" },
  { id: "earth", label: "Earth" },
  { id: "fire", label: "Fire" },
  { id: "air", label: "Air" },
  { id: "water", label: "Water" }
];
const TIMES = [
  { id: "dawn", label: "Dawn" },
  { id: "day", label: "Day" },
  { id: "sunset", label: "Sunset" },
  { id: "night", label: "Night" }
];
const WEATHERS = [
  { id: "clear", label: "Clear" },
  { id: "mist", label: "Mist" },
  { id: "rain", label: "Rain" },
  { id: "snow", label: "Snow" },
  { id: "storm", label: "Storm" }
];
const PRESETS = [
  { id: "1v1", label: "1v1", desc: "2 Fighters (2P or 1P+CPU)" },
  { id: "2v1_cpu", label: "2v1 CPU", desc: "2 Humans vs 1 CPU Boss" },
  { id: "2v2_cpu", label: "2P + 2 CPU", desc: "2v2 Mixed Squads" },
  { id: "ffa_3", label: "3P FFA", desc: "3-Way Free-for-All" },
  { id: "2v1_humans", label: "3P 2v1", desc: "3 Humans (2 vs 1)" },
  { id: "3v1_boss", label: "3v1 Boss", desc: "3 Allies vs Boss CPU" },
  { id: "2v2_teams", label: "4P 2v2", desc: "Full 4-Fighter Teams" },
  { id: "ffa_4", label: "4P FFA", desc: "4-Way Free-for-All" }
];
function ElementIcon({ el, className }) {
  if (el === "fire") return /* @__PURE__ */ jsx(Flame, { className });
  if (el === "air") return /* @__PURE__ */ jsx(Wind, { className });
  if (el === "water") return /* @__PURE__ */ jsx(Droplets, { className });
  return /* @__PURE__ */ jsx(Mountain, { className });
}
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
const WiFiLobbyModal = ({
  initialElement,
  initialArenaTheme,
  initialTimeOfDay,
  initialWeather,
  onClose
}) => {
  const [snap, setSnap] = useState(() => networkSession.getLobbySnapshot());
  const [joinAddress, setJoinAddress] = useState(() => snap.joinAddress || "");
  const [prePickElement, setPrePickElement] = useState(initialElement);
  const [copiedAddr, setCopiedAddr] = useState(false);
  useEffect(() => {
    const unsub = networkSession.subscribeLobby((next) => {
      setSnap(next);
    });
    return unsub;
  }, []);
  const hasBridge = typeof window !== "undefined" && Boolean(window.AndroidBridge);
  const handleHostClick = () => {
    networkSession.startHostSession(initialArenaTheme, initialTimeOfDay, initialWeather);
    networkSession.sendJoinerPickElement(prePickElement);
  };
  const handleJoinClick = (e) => {
    e.preventDefault();
    networkSession.joinHostSession(joinAddress, prePickElement);
  };
  const handleDisconnectAndBack = () => {
    networkSession.disconnectSession(true);
  };
  const handleCloseModal = () => {
    if (snap.role !== "offline_solo" && !snap.matchActive) {
      networkSession.disconnectSession(true);
    }
    onClose();
  };
  const handleCopyAddress = () => {
    const addr = snap.localAddress;
    if (!addr) return;
    try {
      void navigator.clipboard?.writeText(addr);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
    }
  };
  const swapSlotOrder = (idxA, idxB) => {
    if (idxA < 0 || idxB < 0 || idxA >= snap.config.slots.length || idxB >= snap.config.slots.length) {
      return;
    }
    networkSession.updateHostConfig((prev) => {
      const nextSlots = [...prev.slots];
      const temp = nextSlots[idxA];
      nextSlots[idxA] = nextSlots[idxB];
      nextSlots[idxB] = temp;
      return { ...prev, slots: nextSlots };
    });
  };
  const isHost = snap.role === "host";
  const isJoiner = snap.role === "joiner";
  const inJoinerLobby = isJoiner && snap.localSlot >= 0;
  const presetMeta = PRESETS.find((p) => p.id === snap.config.preset);
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-black/30", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsx(Wifi, { className: "w-4 h-4 text-[#34d399] shrink-0" }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-base sm:text-lg font-bold text-[#f3f1ed] truncate", children: "WiFi Multiplayer" }),
          /* @__PURE__ */ jsx("p", { className: "text-[11px] text-white/60 truncate", children: isHost ? `Host Room · ${snap.connectedPeersCount} joiner${snap.connectedPeersCount === 1 ? "" : "s"} connected` : inJoinerLobby ? `Joined Slot ${snap.localSlot + 1} · ${snap.statusText}` : isJoiner ? snap.statusText : "Connect phones over hotspot or WiFi" })
        ] })
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleCloseModal,
          "aria-label": "Close WiFi Multiplayer",
          className: "p-1.5 rounded-lg text-white/65 hover:text-white hover:bg-white/10 transition-colors",
          children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 studio-scroll", children: [
      !hasBridge && /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-[#991b1b]/35 border border-[#fca5a5]/40 px-3.5 py-2.5 text-xs text-[#fecaca]", children: "Available in the Android app (window.AndroidBridge not detected in this browser)." }),
      snap.role === "offline_solo" && /* @__PURE__ */ jsxs("div", { className: "grid sm:grid-cols-2 gap-3.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-4 flex flex-col justify-between space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#34d399]", children: [
              /* @__PURE__ */ jsx(Shield, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsx("span", { children: "Host Match" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-white/65 leading-relaxed", children: "Start a room on your WiFi or hotspot. You control the mode, arena, rules, CPUs, and match start." })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-white/70 mb-1.5", children: "Your Fighter" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1", children: ELEMENTS.map((item) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setPrePickElement(item.id),
                className: `flex flex-col items-center gap-1 py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors ${prePickElement === item.id ? item.activeCls : "bg-white/[0.06] border-white/12 text-white/75 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: item.label })
                ]
              },
              item.id
            )) })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled: !hasBridge,
              onClick: handleHostClick,
              className: "w-full py-2.5 px-4 rounded-xl bg-[#34d399] text-[#0c192c] text-xs font-extrabold hover:bg-[#6ee7b7] disabled:opacity-45 transition-colors",
              children: hasBridge ? "Host WiFi Room" : "Available in the Android app"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(
          "form",
          {
            onSubmit: handleJoinClick,
            className: "rounded-xl bg-black/35 border border-white/12 p-4 flex flex-col justify-between space-y-4",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-2.5", children: [
                /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#38bdf8]", children: [
                  /* @__PURE__ */ jsx(Users, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: "Join Match" })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "text-xs text-white/65 leading-relaxed", children: "Enter the host address shown on the host phone to enter their lobby." }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx(
                    "label",
                    {
                      htmlFor: "wifi-host-address",
                      className: "block text-[11px] font-semibold text-white/75 mb-1",
                      children: "Host IP / Address"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      id: "wifi-host-address",
                      type: "text",
                      value: joinAddress,
                      onChange: (e) => setJoinAddress(e.target.value),
                      placeholder: "192.168.43.1",
                      autoCapitalize: "none",
                      autoCorrect: "off",
                      spellCheck: false,
                      className: "w-full px-3 py-2 rounded-lg bg-[#11141a] border border-white/20 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#38bdf8]"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "submit",
                  disabled: !hasBridge || !joinAddress.trim(),
                  className: "w-full py-2.5 px-4 rounded-xl bg-[#38bdf8] text-[#0c192c] text-xs font-extrabold hover:bg-[#7dd3fc] disabled:opacity-45 transition-colors",
                  children: hasBridge ? "Connect to Host" : "Available in the Android app"
                }
              )
            ]
          }
        )
      ] }),
      isJoiner && !inJoinerLobby && /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/15 p-5 text-center space-y-3", children: [
        /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-[#f3f1ed]", children: snap.rejectedReason ? "Connection Rejected" : `Connecting to ${snap.joinAddress}...` }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-white/70", children: snap.rejectedReason || snap.statusText }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleDisconnectAndBack,
            className: "px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors",
            children: "Cancel"
          }
        )
      ] }),
      isHost && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-[#34d399]/[0.1] border border-[#34d399]/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-[#6ee7b7]", children: "Host Address (Share with Joiners)" }),
            /* @__PURE__ */ jsx("div", { className: "text-sm font-mono font-bold text-white tabular-nums", children: snap.localAddress || "Waiting for local IP..." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.refreshLocalAddress(),
                className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/15 text-[11px] font-semibold text-white/85 hover:text-white",
                children: [
                  /* @__PURE__ */ jsx(RefreshCw, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { children: "Refresh" })
                ]
              }
            ),
            snap.localAddress && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleCopyAddress,
                className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#34d399]/20 border border-[#34d399]/50 text-[11px] font-semibold text-[#a7f3d0]",
                children: [
                  /* @__PURE__ */ jsx(Copy, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { children: copiedAddr ? "Copied" : "Copy" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-3.5 space-y-2.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold uppercase tracking-wider text-[#ffd166]", children: "Match Mode (Up to 4 Fighters)" }),
            /* @__PURE__ */ jsx("span", { className: "text-[11px] text-white/55", children: presetMeta?.desc })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-1.5", children: PRESETS.map((p) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => networkSession.applyHostPreset(p.id),
              className: `py-1.5 px-2 rounded-lg border text-xs font-semibold transition-colors ${snap.config.preset === p.id ? "bg-[#ffd166] text-[#14171d] border-white/50" : "bg-white/[0.06] border-white/12 text-white/80 hover:bg-white/[0.12]"}`,
              children: p.label
            },
            p.id
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-3.5 space-y-2.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-bold uppercase tracking-wider text-white/80", children: [
              "Spawn Slots & Teams (",
              snap.config.slots.length,
              "/4)"
            ] }),
            /* @__PURE__ */ jsx("span", { className: "text-[10.5px] text-white/50", children: "Reorder slots to set spawn side" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "space-y-2", children: snap.config.slots.map((slot, idx) => {
            const isMe = slot.peerId === snap.localPeerId;
            const isRemoteHuman = Boolean(slot.peerId && !isMe);
            const takenByOther = new Set(
              snap.config.slots.filter((s) => s.slotIndex !== idx).map((s) => s.element)
            );
            return /* @__PURE__ */ jsxs(
              "div",
              {
                className: "rounded-lg bg-white/[0.04] border border-white/12 px-3 py-2 flex flex-wrap items-center justify-between gap-2",
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 min-w-[155px]", children: [
                    /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-mono font-bold text-white/45", children: [
                      "#",
                      idx + 1
                    ] }),
                    !snap.config.freeForAll ? /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => networkSession.updateHostConfig((prev) => {
                          const next = [...prev.slots];
                          next[idx] = {
                            ...next[idx],
                            team: next[idx].team === "A" ? "B" : "A"
                          };
                          return { ...prev, slots: next };
                        }),
                        className: `px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${slot.team === "A" ? "bg-[#38bdf8] text-[#0c192c]" : "bg-[#f87171] text-[#14171d]"}`,
                        children: [
                          "Team ",
                          slot.team
                        ]
                      }
                    ) : /* @__PURE__ */ jsx("span", { className: "px-2 py-0.5 rounded bg-[#a78bfa] text-[#14171d] text-[10px] font-extrabold uppercase", children: "FFA" }),
                    /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-white truncate max-w-[95px]", children: isMe ? "You (Host)" : slot.playerName }),
                    !isMe && !isRemoteHuman && /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => networkSession.updateHostConfig((prev) => {
                          const next = [...prev.slots];
                          const nextCpu = !next[idx].isCpu;
                          next[idx] = {
                            ...next[idx],
                            isCpu: nextCpu,
                            playerName: nextCpu ? `CPU ${idx + 1}` : "Open Slot",
                            ready: nextCpu
                          };
                          return { ...prev, slots: next };
                        }),
                        className: "px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white/80",
                        children: slot.isCpu ? "CPU ↻" : "Open ↻"
                      }
                    ),
                    isRemoteHuman && /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: `px-1.5 py-0.5 rounded text-[9.5px] font-bold ${slot.ready ? "bg-[#34d399]/25 text-[#6ee7b7]" : "bg-[#ffd166]/20 text-[#ffd166]"}`,
                        children: slot.ready ? "READY" : "WAITING"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsx("div", { className: "inline-flex items-center gap-1", children: ELEMENTS.map((el) => {
                      const blocked = !snap.config.dupElementsAllowed && takenByOther.has(el.id) && slot.element !== el.id;
                      const editable = isMe || !isRemoteHuman;
                      return /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          disabled: !editable || blocked,
                          onClick: () => {
                            if (isMe) {
                              networkSession.sendJoinerPickElement(el.id);
                            } else if (!isRemoteHuman) {
                              networkSession.updateHostConfig((prev) => {
                                const next = [...prev.slots];
                                next[idx] = { ...next[idx], element: el.id };
                                return { ...prev, slots: next };
                              });
                            }
                          },
                          className: `p-1.5 rounded border text-[10.5px] font-semibold transition-colors ${slot.element === el.id ? el.activeCls : "bg-black/40 border-white/12 text-white/60 hover:text-white"} disabled:opacity-45`,
                          title: el.label,
                          children: /* @__PURE__ */ jsx(ElementIcon, { el: el.id, className: "w-3.5 h-3.5" })
                        },
                        el.id
                      );
                    }) }),
                    /* @__PURE__ */ jsxs("div", { className: "inline-flex flex-col gap-0.5", children: [
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          disabled: idx === 0,
                          onClick: () => swapSlotOrder(idx, idx - 1),
                          className: "px-1 rounded bg-white/10 text-[9px] leading-tight text-white/75 disabled:opacity-25",
                          title: "Move Spawn Up",
                          children: "▲"
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          disabled: idx === snap.config.slots.length - 1,
                          onClick: () => swapSlotOrder(idx, idx + 1),
                          className: "px-1 rounded bg-white/10 text-[9px] leading-tight text-white/75 disabled:opacity-25",
                          title: "Move Spawn Down",
                          children: "▼"
                        }
                      )
                    ] })
                  ] })
                ]
              },
              `host-slot-${idx}`
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-3.5 space-y-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80", children: [
            /* @__PURE__ */ jsx(Globe, { className: "w-3.5 h-3.5 text-[#ffd166]" }),
            /* @__PURE__ */ jsx("span", { children: "Arena, Weather & Rules (Host Only)" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: ARENAS.map((a) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, arenaTheme: a.id })),
              className: `py-1.5 rounded-md text-[11px] font-semibold transition-colors ${snap.config.arenaTheme === a.id ? "bg-[#f3f1ed] text-[#14171d]" : "bg-white/[0.06] text-white/70 hover:text-white"}`,
              children: a.label
            },
            a.id
          )) }),
          /* @__PURE__ */ jsxs("div", { className: "grid sm:grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1", children: TIMES.map((t) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, timeOfDay: t.id })),
                className: `inline-flex items-center justify-center gap-1 py-1.5 rounded-md text-[10.5px] font-semibold ${snap.config.timeOfDay === t.id ? "bg-[#ffd166] text-[#14171d]" : "bg-white/[0.06] text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(TodIcon, { tod: t.id, className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { children: t.label })
                ]
              },
              t.id
            )) }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-1", children: WEATHERS.map((w) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, weather: w.id })),
                className: `inline-flex items-center justify-center gap-1 py-1.5 rounded-md text-[10.5px] font-semibold ${snap.config.weather === w.id ? "bg-[#38bdf8] text-[#0c192c]" : "bg-white/[0.06] text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(WeatherIcon, { weather: w.id, className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { children: w.label })
                ]
              },
              w.id
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid sm:grid-cols-3 gap-2 text-[11px]", children: [
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("div", { className: "text-white/55 font-semibold", children: "Rounds" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1", children: [1, 3, 5].map((r) => /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, rounds: r })),
                  className: `py-1 rounded font-bold ${snap.config.rounds === r ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75"}`,
                  children: r === 1 ? "1" : `BO${r}`
                },
                r
              )) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("div", { className: "text-white/55 font-semibold", children: "Time Limit" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-1", children: [0, 90, 120, 180].map((sec) => /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, timeLimitSec: sec })),
                  className: `py-1 rounded font-bold ${snap.config.timeLimitSec === sec ? "bg-[#38bdf8] text-[#0c192c]" : "bg-white/10 text-white/75"}`,
                  children: sec === 0 ? "Off" : `${sec}s`
                },
                sec
              )) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("div", { className: "text-white/55 font-semibold", children: "CPU Difficulty" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1", children: [
                { label: "Easy", v: 0.7 },
                { label: "Std", v: 1 },
                { label: "Hard", v: 1.35 }
              ].map((d) => /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => networkSession.updateHostConfig((prev) => ({ ...prev, difficulty: d.v })),
                  className: `py-1 rounded font-bold ${Math.abs(snap.config.difficulty - d.v) < 0.05 ? "bg-[#e2865f] text-[#14171d]" : "bg-white/10 text-white/75"}`,
                  children: d.label
                },
                d.label
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 pt-1", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.updateHostConfig((prev) => ({
                  ...prev,
                  freeForAll: !prev.freeForAll
                })),
                className: `px-3 py-1.5 rounded-lg border text-[11px] font-semibold ${snap.config.freeForAll ? "bg-[#a78bfa]/25 border-[#a78bfa]/60 text-[#ddd6fe]" : "bg-white/[0.06] border-white/15 text-white/70"}`,
                children: [
                  "Free-For-All: ",
                  snap.config.freeForAll ? "On" : "Off"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.updateHostConfig((prev) => ({
                  ...prev,
                  friendlyFire: !prev.friendlyFire
                })),
                className: `px-3 py-1.5 rounded-lg border text-[11px] font-semibold ${snap.config.friendlyFire ? "bg-[#f87171]/25 border-[#f87171]/60 text-[#fecaca]" : "bg-white/[0.06] border-white/15 text-white/70"}`,
                children: [
                  "Friendly Fire: ",
                  snap.config.friendlyFire ? "On" : "Off"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => networkSession.updateHostConfig((prev) => ({
                  ...prev,
                  dupElementsAllowed: !prev.dupElementsAllowed
                })),
                className: `px-3 py-1.5 rounded-lg border text-[11px] font-semibold ${snap.config.dupElementsAllowed ? "bg-[#34d399]/20 border-[#34d399]/50 text-[#a7f3d0]" : "bg-[#ffd166]/20 border-[#ffd166]/50 text-[#ffd166]"}`,
                children: [
                  "Duplicate Elements: ",
                  snap.config.dupElementsAllowed ? "Allowed" : "Unique Only"
                ]
              }
            )
          ] })
        ] })
      ] }),
      inJoinerLobby && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-[#38bdf8]/[0.1] border border-[#38bdf8]/35 p-3.5 space-y-2.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-[11px] font-bold uppercase tracking-wider text-[#7dd3fc]", children: [
            "Pick Your Character (Slot ",
            snap.localSlot + 1,
            ")"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: ELEMENTS.map((item) => {
            const taken = !snap.config.dupElementsAllowed && snap.config.slots.some(
              (s) => s.slotIndex !== snap.localSlot && s.element === item.id
            );
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                disabled: taken,
                onClick: () => networkSession.sendJoinerPickElement(item.id),
                className: `flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg border text-xs font-bold transition-colors ${snap.localElement === item.id ? item.activeCls : "bg-white/[0.06] border-white/12 text-white/80 hover:text-white"} disabled:opacity-35`,
                children: [
                  /* @__PURE__ */ jsx(ElementIcon, { el: item.id, className: "w-4 h-4" }),
                  /* @__PURE__ */ jsx("span", { children: item.label })
                ]
              },
              item.id
            );
          }) }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => networkSession.sendJoinerReady(!snap.localReady),
              className: `w-full py-2.5 rounded-xl text-xs font-extrabold transition-colors ${snap.localReady ? "bg-[#34d399] text-[#0c192c] hover:bg-[#6ee7b7]" : "bg-[#ffd166] text-[#14171d] hover:bg-[#ffe08a]"}`,
              children: snap.localReady ? "Ready ✓ (Tap to Unready)" : "Tap to Ready Up"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-black/35 border border-white/12 p-3.5 space-y-2.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[11px]", children: [
            /* @__PURE__ */ jsx("span", { className: "font-bold uppercase tracking-wider text-white/75", children: "Host Match Settings (Read-Only)" }),
            /* @__PURE__ */ jsx("span", { className: "text-white/50", children: "Waiting for host to start" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-white/85", children: [
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Mode" }),
              /* @__PURE__ */ jsx("div", { className: "font-bold", children: presetMeta?.label ?? snap.config.preset })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5 capitalize", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Arena" }),
              /* @__PURE__ */ jsx("div", { className: "font-bold", children: snap.config.arenaTheme })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5 capitalize", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Sky / Weather" }),
              /* @__PURE__ */ jsxs("div", { className: "font-bold", children: [
                snap.config.timeOfDay,
                " · ",
                snap.config.weather
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Rounds / Timer" }),
              /* @__PURE__ */ jsxs("div", { className: "font-bold", children: [
                snap.config.rounds === 1 ? "1 Rnd" : `BO${snap.config.rounds}`,
                " ·",
                " ",
                snap.config.timeLimitSec > 0 ? `${snap.config.timeLimitSec}s` : "No Limit"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Rules" }),
              /* @__PURE__ */ jsxs("div", { className: "font-bold", children: [
                snap.config.freeForAll ? "FFA" : "Teams",
                " ·",
                " ",
                snap.config.friendlyFire ? "FF On" : "FF Off"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-white/[0.04] px-2.5 py-1.5", children: [
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/45", children: "Elements" }),
              /* @__PURE__ */ jsx("div", { className: "font-bold", children: snap.config.dupElementsAllowed ? "Duplicates OK" : "Unique" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "space-y-1.5 pt-1", children: snap.config.slots.map((s, idx) => /* @__PURE__ */ jsxs(
            "div",
            {
              className: "flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-mono text-white/45", children: [
                    "#",
                    idx + 1
                  ] }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `px-1.5 py-0.5 rounded text-[9.5px] font-extrabold ${snap.config.freeForAll ? "bg-[#a78bfa] text-[#14171d]" : s.team === "A" ? "bg-[#38bdf8] text-[#0c192c]" : "bg-[#f87171] text-[#14171d]"}`,
                      children: snap.config.freeForAll ? "FFA" : `Team ${s.team}`
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "font-semibold text-white", children: idx === snap.localSlot ? "You" : s.playerName })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: "capitalize text-white/75", children: s.element }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `text-[10px] font-bold ${s.ready ? "text-[#34d399]" : "text-[#ffd166]"}`,
                      children: s.isCpu ? "CPU" : s.ready ? "READY" : "WAIT"
                    }
                  )
                ] })
              ]
            },
            `joiner-slot-${idx}`
          )) })
        ] })
      ] })
    ] }),
    (isHost || isJoiner) && /* @__PURE__ */ jsxs("div", { className: "px-4 sm:px-5 py-3 border-t border-white/10 bg-black/35 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleDisconnectAndBack,
          className: "px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors",
          children: "Disconnect"
        }
      ),
      isHost ? /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => networkSession.startHostMatch(),
          className: "inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#ffd166] text-[#14171d] text-xs font-extrabold hover:bg-[#ffe08a] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5 fill-current" }),
            /* @__PURE__ */ jsx("span", { children: "Start WiFi Match" })
          ]
        }
      ) : /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-white/60", children: "Only the host can start the match" })
    ] })
  ] }) });
};
export {
  WiFiLobbyModal
};
