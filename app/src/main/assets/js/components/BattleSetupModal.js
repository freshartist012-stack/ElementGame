import { jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import {
  Droplets,
  Flame,
  LayoutGrid,
  Maximize,
  Minus,
  Mountain,
  Play,
  Plus,
  Swords,
  Users,
  Wifi,
  Wind,
  X
} from "lucide-react";
const ELEMENTS = [
  { id: "earth", label: "Earth", activeCls: "bg-[#e2865f] text-[#14171d] border-[#f6b89e]" },
  { id: "fire", label: "Fire", activeCls: "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0]" },
  { id: "air", label: "Air", activeCls: "bg-[#68daf7] text-[#14171d] border-[#ccf4ff]" },
  { id: "water", label: "Water", activeCls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" }
];
const HUMAN_CONTROLS = ["p1", "p2", "p3", "p4"];
function ElementIcon({ el, className }) {
  if (el === "fire") return /* @__PURE__ */ jsx(Flame, { className });
  if (el === "air") return /* @__PURE__ */ jsx(Wind, { className });
  if (el === "water") return /* @__PURE__ */ jsx(Droplets, { className });
  return /* @__PURE__ */ jsx(Mountain, { className });
}
function nextDefaultElement(usedCount) {
  const order = ["earth", "fire", "air", "water"];
  return order[usedCount % order.length];
}
const BattleSetupModal = ({
  mode,
  config,
  arenaTheme = "training",
  hasAndroidBridge = false,
  onSwitchToWifi,
  onChangeArenaTheme,
  onChange,
  onStart,
  onClose
}) => {
  const isMultiplayer = mode === "multiplayer";
  const teamACount = config.slots.filter((s) => s.team === "A").length;
  const teamBCount = config.slots.filter((s) => s.team === "B").length;
  const totalCount = config.slots.length;
  const humanCount = config.slots.filter((s) => s.control !== "ai").length;
  const normalizeSlots = (slots) => {
    const out = slots.map((s) => ({ ...s }));
    if (!isMultiplayer) {
      let assignedP1 = false;
      for (const s of out) {
        if (s.team === "A" && !assignedP1) {
          s.control = "p1";
          assignedP1 = true;
        } else {
          s.control = "ai";
        }
      }
      return out;
    }
    const seen = /* @__PURE__ */ new Set();
    const available = [...HUMAN_CONTROLS];
    for (const s of out) {
      if (s.control !== "ai") {
        if (seen.has(s.control)) {
          const fallback = available.find((c) => !seen.has(c));
          s.control = fallback ?? "ai";
        }
        if (s.control !== "ai") seen.add(s.control);
      }
    }
    return out;
  };
  const applyTeamDelta = (team, delta) => {
    if (delta === 1) {
      if (totalCount >= 4) return;
      const usedHumans = new Set(config.slots.map((s) => s.control));
      const nextHuman = HUMAN_CONTROLS.find((c) => !usedHumans.has(c)) ?? "ai";
      const newSlot = {
        team,
        control: isMultiplayer ? nextHuman : "ai",
        element: nextDefaultElement(totalCount)
      };
      const nextSlots = [...config.slots];
      if (team === "A") {
        const lastAIdx = nextSlots.map((s) => s.team).lastIndexOf("A");
        nextSlots.splice(lastAIdx + 1, 0, newSlot);
      } else {
        nextSlots.push(newSlot);
      }
      onChange({ ...config, slots: normalizeSlots(nextSlots) });
    } else {
      const countInTeam = team === "A" ? teamACount : teamBCount;
      if (countInTeam <= 1) return;
      const nextSlots = [...config.slots];
      const idx = nextSlots.map((s) => s.team).lastIndexOf(team);
      if (idx >= 0) {
        nextSlots.splice(idx, 1);
        onChange({ ...config, slots: normalizeSlots(nextSlots) });
      }
    }
  };
  const updateSlotElement = (idx, element) => {
    const nextSlots = config.slots.map((s, i) => i === idx ? { ...s, element } : s);
    onChange({ ...config, slots: nextSlots });
  };
  const cycleSlotControl = (idx) => {
    if (!isMultiplayer) return;
    const current = config.slots[idx];
    const order = ["p1", "p2", "p3", "p4", "ai"];
    const curPos = order.indexOf(current.control);
    for (let step = 1; step <= order.length; step++) {
      const candidate = order[(curPos + step) % order.length];
      if (candidate === "ai") {
        if (humanCount <= 1) continue;
      }
      const swappedSlots = config.slots.map((s, i) => {
        if (i === idx) return { ...s, control: candidate };
        if (candidate !== "ai" && s.control === candidate) {
          return { ...s, control: current.control };
        }
        return s;
      });
      onChange({ ...config, slots: normalizeSlots(swappedSlots) });
      return;
    }
  };
  const applyMultiplayerPreset = (preset) => {
    const baseElements = ["earth", "fire", "air", "water"];
    if (preset === "2p") {
      onChange({
        ...config,
        slots: [
          { team: "A", control: "p1", element: config.slots[0]?.element ?? baseElements[0] },
          { team: "B", control: "p2", element: config.slots[1]?.element ?? baseElements[1] }
        ]
      });
    } else if (preset === "3p") {
      onChange({
        ...config,
        slots: [
          { team: "A", control: "p1", element: config.slots[0]?.element ?? baseElements[0] },
          { team: "B", control: "p2", element: config.slots[1]?.element ?? baseElements[1] },
          { team: "B", control: "p3", element: config.slots[2]?.element ?? baseElements[2] }
        ]
      });
    } else if (preset === "4p") {
      onChange({
        ...config,
        slots: [
          { team: "A", control: "p1", element: config.slots[0]?.element ?? baseElements[0] },
          { team: "A", control: "p2", element: config.slots[2]?.element ?? baseElements[2] },
          { team: "B", control: "p3", element: config.slots[1]?.element ?? baseElements[1] },
          { team: "B", control: "p4", element: config.slots[3]?.element ?? baseElements[3] }
        ]
      });
    } else {
      onChange({
        ...config,
        slots: [
          { team: "A", control: "p1", element: config.slots[0]?.element ?? baseElements[0] },
          { team: "A", control: "ai", element: baseElements[2] },
          { team: "B", control: "p2", element: config.slots[1]?.element ?? baseElements[1] },
          { team: "B", control: "ai", element: baseElements[3] }
        ]
      });
    }
  };
  const setMpLayout = (mpLayout) => {
    onChange({ ...config, mpLayout });
  };
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-[#181c23] border border-white/20 rounded-xl w-full max-w-xl max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between px-4 py-3 border-b border-white/10", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        isMultiplayer ? /* @__PURE__ */ jsx(Users, { className: "w-4 h-4 text-[#38bdf8]" }) : /* @__PURE__ */ jsx(Swords, { className: "w-4 h-4 text-[#ffd166]" }),
        /* @__PURE__ */ jsx("h2", { className: "font-display text-base sm:text-lg font-bold text-[#f3f1ed]", children: isMultiplayer ? "Multiplayer Setup" : "Battle Selector" }),
        /* @__PURE__ */ jsxs("span", { className: "ml-1 px-2 py-0.5 rounded bg-white/10 text-[11px] font-bold text-white/80 tabular-nums", children: [
          teamACount,
          "v",
          teamBCount,
          " · ",
          totalCount,
          "/4 Fighters"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
        isMultiplayer && onSwitchToWifi && /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            disabled: !hasAndroidBridge,
            onClick: onSwitchToWifi,
            title: hasAndroidBridge ? "Switch to WiFi Multiplayer" : "Available in the Android app",
            className: `inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${hasAndroidBridge ? "bg-[#34d399]/15 border-[#34d399]/45 text-[#6ee7b7] hover:bg-[#34d399]/25" : "bg-white/[0.04] border-white/10 text-white/40 cursor-not-allowed"}`,
            children: [
              /* @__PURE__ */ jsx(Wifi, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx("span", { children: hasAndroidBridge ? "WiFi Multiplayer" : "WiFi (Available in the Android app)" })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onClose,
            "aria-label": "Close Setup",
            className: "p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors",
            children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-4 space-y-4 overflow-y-auto", children: [
      isMultiplayer && /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-black/35 border border-white/10 p-3 space-y-2.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold uppercase tracking-[0.14em] text-white/75", children: "Screen Layout" }),
          /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center p-0.5 rounded-lg bg-[#14171d] border border-white/15", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setMpLayout("split"),
                className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${config.mpLayout === "split" ? "bg-[#38bdf8] text-[#0c192c]" : "text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(LayoutGrid, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: "Split Screen (Up to 4P)" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setMpLayout("shared"),
                className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${config.mpLayout === "shared" ? "bg-[#ffd166] text-[#14171d]" : "text-white/70 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx(Maximize, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: "One Screen (Full Area)" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[10px] font-semibold uppercase tracking-wider text-white/50 mr-1", children: "Quick Lineup:" }),
          [
            { id: "2p", label: "2P (1v1)" },
            { id: "3p", label: "3P (1v2)" },
            { id: "4p", label: "4P (2v2)" },
            { id: "2v2", label: "2P + 2 CPU (2v2)" }
          ].map((p) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => applyMultiplayerPreset(p.id),
              className: "px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[11px] font-medium text-white/85 transition-colors",
              children: p.label
            },
            p.id
          ))
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-[#38bdf8]/[0.08] border border-[#38bdf8]/30 p-2.5 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]", children: "Team A (Allies)" }),
            /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold text-[#f3f1ed] tabular-nums", children: [
              teamACount,
              " ",
              teamACount === 1 ? "Fighter" : "Fighters"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => applyTeamDelta("A", -1),
                disabled: teamACount <= 1,
                "aria-label": "Remove Team A Fighter",
                className: "p-1.5 rounded bg-black/40 border border-white/15 text-white/80 hover:bg-black/60 disabled:opacity-35",
                children: /* @__PURE__ */ jsx(Minus, { className: "w-3.5 h-3.5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => applyTeamDelta("A", 1),
                disabled: totalCount >= 4,
                "aria-label": "Add Team A Fighter",
                className: "p-1.5 rounded bg-black/40 border border-white/15 text-white/80 hover:bg-black/60 disabled:opacity-35",
                children: /* @__PURE__ */ jsx(Plus, { className: "w-3.5 h-3.5" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-[#f87171]/[0.08] border border-[#f87171]/30 p-2.5 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-[#fca5a5]", children: "Team B (Rivals)" }),
            /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold text-[#f3f1ed] tabular-nums", children: [
              teamBCount,
              " ",
              teamBCount === 1 ? "Fighter" : "Fighters"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => applyTeamDelta("B", -1),
                disabled: teamBCount <= 1,
                "aria-label": "Remove Team B Fighter",
                className: "p-1.5 rounded bg-black/40 border border-white/15 text-white/80 hover:bg-black/60 disabled:opacity-35",
                children: /* @__PURE__ */ jsx(Minus, { className: "w-3.5 h-3.5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => applyTeamDelta("B", 1),
                disabled: totalCount >= 4,
                "aria-label": "Add Team B Fighter",
                className: "p-1.5 rounded bg-black/40 border border-white/15 text-white/80 hover:bg-black/60 disabled:opacity-35",
                children: /* @__PURE__ */ jsx(Plus, { className: "w-3.5 h-3.5" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-black/35 border border-white/15 p-2.5 flex flex-col justify-between", children: [
          /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-[#ffd166] mb-1", children: "Match Rounds" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1", children: [1, 3, 5].map((r) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onChange({ ...config, rounds: r }),
              className: `py-1 rounded text-xs font-bold tabular-nums transition-colors ${config.rounds === r ? "bg-[#ffd166] text-[#14171d]" : "bg-white/10 text-white/75 hover:bg-white/20"}`,
              children: r === 1 ? "1 Rnd" : `BO${r}`
            },
            r
          )) })
        ] })
      ] }),
      onChangeArenaTheme && /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-black/35 border border-white/15 px-3 py-2 flex flex-wrap items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-white/75", children: "Arena Environment" }),
        /* @__PURE__ */ jsx("div", { className: "inline-flex flex-wrap items-center gap-1", children: [
          { id: "training", label: "Training", cls: "bg-[#f3f1ed] text-[#14171d] border-white" },
          { id: "earth", label: "Earth", cls: "bg-[#e2865f] text-[#14171d] border-[#f6b89e]" },
          { id: "fire", label: "Fire", cls: "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0]" },
          { id: "air", label: "Air", cls: "bg-[#68daf7] text-[#14171d] border-[#ccf4ff]" },
          { id: "water", label: "Water", cls: "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd]" }
        ].map((t) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => onChangeArenaTheme(t.id),
            className: `px-2 py-1 rounded border text-[11px] font-semibold transition-colors ${arenaTheme === t.id ? t.cls : "bg-black/35 border-white/15 text-white/65 hover:text-white"}`,
            children: t.label
          },
          t.id
        )) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "space-y-2", children: config.slots.map((slot, idx) => {
        const isA = slot.team === "A";
        const ctrlLabel = slot.control === "ai" ? "CPU" : slot.control.toUpperCase();
        return /* @__PURE__ */ jsxs(
          "div",
          {
            className: `rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${isA ? "bg-[#38bdf8]/[0.06] border-[#38bdf8]/30" : "bg-[#f87171]/[0.06] border-[#f87171]/30"}`,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 min-w-[130px]", children: [
                /* @__PURE__ */ jsxs(
                  "span",
                  {
                    className: `px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${isA ? "bg-[#38bdf8] text-[#0c192c]" : "bg-[#f87171] text-[#14171d]"}`,
                    children: [
                      "Team ",
                      slot.team
                    ]
                  }
                ),
                isMultiplayer ? /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => cycleSlotControl(idx),
                    title: "Click to switch P1/P2/P3/P4 or CPU",
                    className: "px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white transition-colors",
                    children: [
                      ctrlLabel,
                      " ↻"
                    ]
                  }
                ) : /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-[#f3f1ed]", children: slot.control === "p1" ? "You (P1)" : isA ? `Ally CPU` : `Enemy CPU` })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "inline-flex items-center gap-1", children: ELEMENTS.map((elItem) => /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => updateSlotElement(idx, elItem.id),
                  className: `inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold transition-colors ${slot.element === elItem.id ? elItem.activeCls : "bg-black/35 border-white/15 text-white/65 hover:text-white"}`,
                  children: [
                    /* @__PURE__ */ jsx(ElementIcon, { el: elItem.id, className: "w-3 h-3" }),
                    /* @__PURE__ */ jsx("span", { children: elItem.label })
                  ]
                },
                elItem.id
              )) })
            ]
          },
          `${slot.team}-${idx}`
        );
      }) }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-[11px] text-white/65 leading-relaxed space-y-1", children: [
        totalCount > 2 && /* @__PURE__ */ jsx("p", { className: "text-[#ffd166] font-medium", children: "Multi-Fighter Lock: Focus stays on your selected rival until you press Switch Focus (Tab) or KO them." }),
        isMultiplayer ? /* @__PURE__ */ jsx("p", { children: "Controls: Touch per screen/corner · P1 (WASD, Q/E/Z/X, J/K, Space, R, G/B, Tab) · P2 (Arrows, U/I/O/L, ,/., /, ;, Enter) · Up to 4 Gamepads." }) : /* @__PURE__ */ jsx("p", { children: "Maximum 4 fighters per match (1v1, 2v1, 1v2, 3v1, 1v3, or 2v2)." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "px-4 py-3 border-t border-white/10 flex items-center justify-end gap-2 bg-[#14171d]", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          className: "px-4 py-2 rounded-lg bg-white/10 text-white/80 text-xs font-semibold hover:bg-white/20 transition-colors",
          children: "Cancel"
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onStart,
          className: "inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#ffd166] text-[#14171d] text-xs font-extrabold hover:bg-[#ffe08a] transition-colors",
          children: [
            /* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5 fill-current" }),
            /* @__PURE__ */ jsx("span", { children: isMultiplayer ? "Start Multiplayer" : "Start Battle" })
          ]
        }
      )
    ] })
  ] }) });
};
export {
  BattleSetupModal
};
