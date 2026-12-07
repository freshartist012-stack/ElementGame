import { Fragment, jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { ChevronDown, ChevronUp, Crosshair } from "../../vendor/lucide-react.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { ATTACK_BASE_ENERGY } from "../three/combatPhysics.js";
function createEmptyPlayerHudInput() {
  return {
    analog: { x: 0, y: 0 },
    rideMode: "none",
    ascendHeld: false,
    descendHeld: false,
    jumpNonce: 0,
    dodgeCmd: null,
    chargeBegin: null,
    attackCmd: null,
    meleeCmd: null,
    specialNonce: 0,
    trapNonce: 0,
    switchFocusNonce: 0
  };
}
const ELEMENT_SHORT = {
  earth: { h1: "Throw", h2: "Barrage", l1: "Wall", l2: "Quake", ride: "Ride", fly: "Mtn", bar: "bg-[#e2865f]" },
  fire: { h1: "Flame", h2: "Blaze", l1: "Shield", l2: "Kick", ride: "Jet", fly: "Fly", bar: "bg-[#ff6a2b]" },
  air: { h1: "Shot", h2: "Tornado", l1: "Flow", l2: "Push", ride: "Air", fly: "Fly", bar: "bg-[#68daf7]" },
  water: { h1: "Whip", h2: "Octo", l1: "Ring", l2: "Freeze", ride: "Ice", fly: "Sky", bar: "bg-[#38bdf8]" }
};
function controlToNum(ctrl) {
  if (ctrl === "p1") return 1;
  if (ctrl === "p2") return 2;
  if (ctrl === "p3") return 3;
  if (ctrl === "p4") return 4;
  return 0;
}
function getSplitPaneRects(count, isPortrait) {
  if (count <= 1) {
    return [{ leftPct: 0, topPct: 0, widthPct: 100, heightPct: 100, rotDeg: 0 }];
  }
  if (count === 2) {
    if (isPortrait) {
      return [
        { leftPct: 0, topPct: 50, widthPct: 100, heightPct: 50, rotDeg: 0 },
        { leftPct: 0, topPct: 0, widthPct: 100, heightPct: 50, rotDeg: 180 }
      ];
    }
    return [
      { leftPct: 0, topPct: 0, widthPct: 50, heightPct: 100, rotDeg: 90 },
      { leftPct: 50, topPct: 0, widthPct: 50, heightPct: 100, rotDeg: -90 }
    ];
  }
  if (count === 3) {
    return [
      { leftPct: 0, topPct: 50, widthPct: 100, heightPct: 50, rotDeg: 0 },
      { leftPct: 0, topPct: 0, widthPct: 50, heightPct: 50, rotDeg: 180 },
      { leftPct: 50, topPct: 0, widthPct: 50, heightPct: 50, rotDeg: 180 }
    ];
  }
  return [
    { leftPct: 0, topPct: 50, widthPct: 50, heightPct: 50, rotDeg: 0 },
    { leftPct: 50, topPct: 50, widthPct: 50, heightPct: 50, rotDeg: 0 },
    { leftPct: 0, topPct: 0, widthPct: 50, heightPct: 50, rotDeg: 180 },
    { leftPct: 50, topPct: 0, widthPct: 50, heightPct: 50, rotDeg: 180 }
  ];
}
const MiniPlayerPad = ({
  playerNum,
  fighter,
  activeFighterCount,
  compact,
  rotDeg = 0,
  screenAlignedStick = false,
  showInlineStatus = false,
  playerInputsRef
}) => {
  const [stickUi, setStickUi] = useState({ x: 0, y: 0 });
  const stickBaseRef = useRef(null);
  const stickPidRef = useRef(null);
  const heldAtkRef = useRef(null);
  const ridePidRef = useRef(null);
  const rideTimerRef = useRef(null);
  const rideLongRef = useRef(false);
  const ensureSlot = () => {
    if (!playerInputsRef.current[playerNum]) {
      playerInputsRef.current[playerNum] = createEmptyPlayerHudInput();
    }
    return playerInputsRef.current[playerNum];
  };
  useEffect(() => {
    return () => {
      if (rideTimerRef.current !== null) window.clearTimeout(rideTimerRef.current);
    };
  }, []);
  const stickSize = compact ? 64 : 84;
  const maxR = stickSize * 0.34;
  const labels = ELEMENT_SHORT[fighter.element];
  const isSpecialFly = (fighter.rideMode ?? "none") === "special";
  const updateStickFromClient = (clientX, clientY) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let lx = dx;
    let ly = dy;
    if (rotDeg === 90) {
      lx = dy;
      ly = -dx;
    } else if (rotDeg === -90) {
      lx = -dy;
      ly = dx;
    } else if (rotDeg === 180) {
      lx = -dx;
      ly = -dy;
    }
    const lDist = Math.hypot(lx, ly);
    if (lDist > maxR) {
      lx = lx / lDist * maxR;
      ly = ly / lDist * maxR;
    }
    const nx = lx / maxR;
    const ny = -ly / maxR;
    const localVec = Math.hypot(nx, ny) < 0.08 ? { x: 0, y: 0 } : { x: nx, y: ny };
    setStickUi(localVec);
    if (screenAlignedStick) {
      let sdx = dx;
      let sdy = dy;
      const sDist = Math.hypot(sdx, sdy);
      if (sDist > maxR) {
        sdx = sdx / sDist * maxR;
        sdy = sdy / sDist * maxR;
      }
      const sx = sdx / maxR;
      const sy = -sdy / maxR;
      ensureSlot().analog = Math.hypot(sx, sy) < 0.08 ? { x: 0, y: 0 } : { x: sx, y: sy };
    } else {
      ensureSlot().analog = localVec;
    }
  };
  const triggerAttackStart = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    const st = ensureSlot();
    const nextNonce = (st.chargeBegin?.nonce ?? 0) + 1;
    heldAtkRef.current = { id: e.pointerId, type, startMs: performance.now() };
    st.chargeBegin = { type, nonce: nextNonce };
  };
  const triggerAttackEnd = (e, type, cancel) => {
    e.stopPropagation();
    const held = heldAtkRef.current;
    if (!held || held.id !== e.pointerId || held.type !== type) return;
    heldAtkRef.current = null;
    const st = ensureSlot();
    st.chargeBegin = { type: null, nonce: (st.chargeBegin?.nonce ?? 0) + 1 };
    if (!cancel) {
      const heldSec = (performance.now() - held.startMs) / 1e3;
      const charge = heldSec < 0.14 ? 0 : Math.min(1, (heldSec - 0.14) / 1.12);
      st.attackCmd = { type, charge, nonce: (st.attackCmd?.nonce ?? 0) + 1 };
    }
  };
  const triggerMelee = (kind) => {
    const st = ensureSlot();
    st.meleeCmd = { kind, nonce: (st.meleeCmd?.nonce ?? 0) + 1 };
  };
  const btnCls = compact ? "w-8 h-8 text-[8.5px] rounded-full border flex flex-col items-center justify-center touch-none font-semibold leading-none active:scale-90" : "w-9 h-9 text-[9px] rounded-full border flex flex-col items-center justify-center touch-none font-semibold leading-none active:scale-90";
  const isA = fighter.team === "A";
  const barCls = labels.bar;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start gap-1", children: [
      showInlineStatus && /* @__PURE__ */ jsxs("div", { className: "pointer-events-none bg-[#14171d]/80 border border-white/15 rounded-md px-1.5 py-1 w-[112px]", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-white mb-0.5", children: [
          /* @__PURE__ */ jsxs("span", { className: isA ? "text-[#38bdf8]" : "text-[#f87171]", children: [
            fighter.label ?? `P${playerNum}`,
            " · ",
            fighter.element
          ] }),
          /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fighter.hp })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "h-1.5 w-full rounded-full bg-black/60 overflow-hidden", children: /* @__PURE__ */ jsx(
          "div",
          {
            className: `h-full transition-[width] duration-100 ${barCls}`,
            style: { width: `${fighter.hp / Math.max(1, fighter.maxHp) * 100}%` }
          }
        ) }),
        /* @__PURE__ */ jsx("div", { className: "mt-0.5 h-1 w-[82%] rounded-full bg-black/50 overflow-hidden", children: /* @__PURE__ */ jsx(
          "div",
          {
            className: "h-full bg-[#38bdf8] transition-[width] duration-75",
            style: { width: `${fighter.energy / Math.max(1, fighter.maxEnergy) * 100}%` }
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: stickBaseRef,
          onPointerDown: (e) => {
            e.preventDefault();
            e.stopPropagation();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
            }
            stickPidRef.current = e.pointerId;
            updateStickFromClient(e.clientX, e.clientY);
          },
          onPointerMove: (e) => {
            if (stickPidRef.current !== e.pointerId) return;
            updateStickFromClient(e.clientX, e.clientY);
          },
          onPointerUp: (e) => {
            if (stickPidRef.current !== e.pointerId) return;
            stickPidRef.current = null;
            ensureSlot().analog = { x: 0, y: 0 };
            setStickUi({ x: 0, y: 0 });
          },
          onPointerCancel: (e) => {
            if (stickPidRef.current !== e.pointerId) return;
            stickPidRef.current = null;
            ensureSlot().analog = { x: 0, y: 0 };
            setStickUi({ x: 0, y: 0 });
          },
          style: { width: stickSize, height: stickSize },
          className: "pointer-events-auto relative rounded-full bg-[#181c23]/75 border border-white/25 touch-none flex items-center justify-center shadow-lg",
          children: /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: stickSize * 0.42,
                height: stickSize * 0.42,
                transform: `translate(${stickUi.x * maxR}px, ${-stickUi.y * maxR}px)`
              },
              className: "rounded-full bg-[#f3f1ed]/90 border border-black/30 shadow pointer-events-none"
            }
          )
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "pointer-events-auto flex flex-col items-end gap-1 touch-none select-none", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
        activeFighterCount > 2 && /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              ensureSlot().switchFocusNonce += 1;
            },
            className: "px-2 py-1 rounded-md bg-[#181c23]/90 border border-[#ffd166]/60 text-[9px] font-bold text-[#ffd166] inline-flex items-center gap-1 active:scale-90 touch-none",
            children: [
              /* @__PURE__ */ jsx(Crosshair, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx("span", { children: "Focus" })
            ]
          }
        ),
        fighter.element !== "air" && (fighter.specialInRange || fighter.specialActive) && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              ensureSlot().specialNonce += 1;
            },
            className: "px-2 py-1 rounded-md bg-[#181c23]/90 border border-[#ffd166]/70 text-[9px] font-bold text-[#ffd166] active:scale-90 touch-none",
            children: "Spec"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              ensureSlot().trapNonce += 1;
            },
            className: `px-2 py-1 rounded-md bg-[#22161c]/90 border border-[#f87171]/60 text-[9px] font-bold text-[#fca5a5] active:scale-90 touch-none ${(fighter.trapCooldown ?? 0) > 0.1 || fighter.energy < 45 ? "opacity-50" : ""}`,
            children: (fighter.trapCooldown ?? 0) > 0.1 ? `${fighter.trapCooldown?.toFixed(0)}s` : "Trap"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              triggerMelee("punch");
            },
            className: `${btnCls} bg-[#181c23]/90 text-white border-white/30`,
            children: "Punch"
          }
        ),
        ["hand1", "hand2", "leg1", "leg2"].map((atk) => {
          const txt = atk === "hand1" ? labels.h1 : atk === "hand2" ? labels.h2 : atk === "leg1" ? labels.l1 : labels.l2;
          const active = fighter.activeAttack === atk || fighter.chargeType === atk;
          const lowE = fighter.energy < ATTACK_BASE_ENERGY[atk] * 0.7;
          return /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onPointerDown: (e) => triggerAttackStart(e, atk),
              onPointerUp: (e) => triggerAttackEnd(e, atk, false),
              onPointerCancel: (e) => triggerAttackEnd(e, atk, true),
              className: `${btnCls} ${active ? "bg-[#ffd166] text-[#14171d] border-white" : "bg-[#181c23]/90 text-white/95 border-white/25"} ${lowE ? "opacity-45" : ""}`,
              children: txt
            },
            atk
          );
        })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              triggerMelee("kick");
            },
            className: `${btnCls} bg-[#181c23]/90 text-white border-white/30`,
            children: "Kick"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              const st = ensureSlot();
              st.dodgeCmd = { dir: -1, nonce: (st.dodgeCmd?.nonce ?? 0) + 1 };
            },
            className: "w-7 h-8 rounded-full bg-[#181c23]/90 border border-white/25 text-white text-[10px] font-bold active:scale-90 touch-none",
            children: "<"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              const st = ensureSlot();
              st.dodgeCmd = { dir: 1, nonce: (st.dodgeCmd?.nonce ?? 0) + 1 };
            },
            className: "w-7 h-8 rounded-full bg-[#181c23]/90 border border-white/25 text-white text-[10px] font-bold active:scale-90 touch-none",
            children: ">"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
              }
              ridePidRef.current = e.pointerId;
              rideLongRef.current = false;
              if (rideTimerRef.current !== null) window.clearTimeout(rideTimerRef.current);
              rideTimerRef.current = window.setTimeout(() => {
                rideTimerRef.current = null;
                rideLongRef.current = true;
                const st = ensureSlot();
                st.rideMode = "special";
                st.ascendHeld = false;
                st.descendHeld = false;
              }, 340);
            },
            onPointerUp: (e) => {
              if (ridePidRef.current !== e.pointerId) return;
              ridePidRef.current = null;
              if (rideTimerRef.current !== null) {
                window.clearTimeout(rideTimerRef.current);
                rideTimerRef.current = null;
              }
              if (!rideLongRef.current) {
                const st = ensureSlot();
                const cur = fighter.rideMode ?? st.rideMode;
                st.rideMode = cur === "none" ? "normal" : "none";
                st.ascendHeld = false;
                st.descendHeld = false;
              }
            },
            onPointerCancel: () => {
              ridePidRef.current = null;
              if (rideTimerRef.current !== null) {
                window.clearTimeout(rideTimerRef.current);
                rideTimerRef.current = null;
              }
            },
            className: `${btnCls} ${(fighter.rideMode ?? "none") !== "none" ? "bg-[#ffd166] text-[#14171d] border-white" : "bg-[#181c23]/90 text-white border-white/25"}`,
            children: isSpecialFly ? labels.fly : labels.ride
          }
        ),
        isSpecialFly && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
              }
              ensureSlot().descendHeld = true;
            },
            onPointerUp: () => {
              ensureSlot().descendHeld = false;
            },
            onPointerCancel: () => {
              ensureSlot().descendHeld = false;
            },
            className: `${btnCls} bg-[#181c23]/90 text-white border-white/25`,
            children: /* @__PURE__ */ jsx(ChevronDown, { className: "w-3.5 h-3.5" })
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onPointerDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
              }
              const st = ensureSlot();
              if (isSpecialFly) st.ascendHeld = true;
              else st.jumpNonce += 1;
            },
            onPointerUp: () => {
              if (isSpecialFly) ensureSlot().ascendHeld = false;
            },
            onPointerCancel: () => {
              if (isSpecialFly) ensureSlot().ascendHeld = false;
            },
            className: `${btnCls} bg-[#222834]/95 text-white border-white/35`,
            children: isSpecialFly ? /* @__PURE__ */ jsx(ChevronUp, { className: "w-3.5 h-3.5" }) : "Jump"
          }
        )
      ] })
    ] })
  ] });
};
const SplitScreenHud = ({
  layout,
  fighters,
  humanSlots,
  activeFighterCount,
  paused,
  showSharedTouchPads,
  playerInputsRef
}) => {
  const rootRef = useRef(null);
  const [hudSize, setHudSize] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1024,
    h: typeof window !== "undefined" ? window.innerHeight : 768
  }));
  useEffect(() => {
    const updateSize = () => {
      const el = rootRef.current;
      const w = el?.clientWidth || window.innerWidth;
      const h = el?.clientHeight || window.innerHeight;
      setHudSize((prev) => prev.w === w && prev.h === h ? prev : { w, h });
    };
    updateSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateSize) : null;
    if (ro && rootRef.current) ro.observe(rootRef.current);
    window.addEventListener("resize", updateSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);
  const isPortrait = hudSize.h > hudSize.w;
  if (layout === "split") {
    const rects = getSplitPaneRects(humanSlots.length, isPortrait);
    const compact = humanSlots.length >= 3 || hudSize.w < 720 || hudSize.h < 500;
    return /* @__PURE__ */ jsx("div", { ref: rootRef, className: "fixed inset-0 z-10 pointer-events-none select-none overflow-hidden", children: humanSlots.map((fighter, i) => {
      const rect = rects[i] ?? rects[0];
      const pNum = controlToNum(fighter.control);
      const isA = fighter.team === "A";
      const barCls = ELEMENT_SHORT[fighter.element].bar;
      const paneW = rect.widthPct / 100 * hudSize.w;
      const paneH = rect.heightPct / 100 * hudSize.h;
      const isRot90 = rect.rotDeg === 90 || rect.rotDeg === -90;
      const innerW = isRot90 ? paneH : paneW;
      const innerH = isRot90 ? paneW : paneH;
      const hasSideSeamMenu = isPortrait || humanSlots.length >= 3;
      const padTop = hasSideSeamMenu && rect.rotDeg === 0 && rect.topPct === 50 ? 20 : 8;
      const padBottom = hasSideSeamMenu && rect.rotDeg === 180 && rect.topPct === 0 ? 20 : 8;
      const padLeft = !hasSideSeamMenu && rect.rotDeg === 90 ? 36 : 8;
      const padRight = !hasSideSeamMenu && rect.rotDeg === -90 ? 36 : 8;
      return /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            left: `${rect.leftPct}%`,
            top: `${rect.topPct}%`,
            width: `${rect.widthPct}%`,
            height: `${rect.heightPct}%`
          },
          className: "absolute border border-white/25 overflow-hidden",
          children: /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                width: innerW,
                height: innerH,
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) rotate(${rect.rotDeg}deg)`,
                paddingTop: padTop,
                paddingBottom: padBottom,
                paddingLeft: padLeft,
                paddingRight: padRight
              },
              className: "absolute flex flex-col justify-between",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
                  /* @__PURE__ */ jsxs("div", { className: "w-full max-w-[205px]", children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mb-0.5", children: [
                      /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
                        /* @__PURE__ */ jsx(
                          "span",
                          {
                            className: `px-1 rounded text-[9px] font-extrabold ${isA ? "bg-[#38bdf8] text-[#0c192c]" : "bg-[#f87171] text-[#14171d]"}`,
                            children: fighter.label ?? `P${pNum}`
                          }
                        ),
                        /* @__PURE__ */ jsx("span", { children: fighter.element })
                      ] }),
                      /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fighter.hp })
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "h-2 w-full rounded-full bg-black/60 ring-1 ring-white/25 overflow-hidden", children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        className: `h-full transition-[width] duration-100 ${barCls}`,
                        style: { width: `${fighter.hp / Math.max(1, fighter.maxHp) * 100}%` }
                      }
                    ) }),
                    /* @__PURE__ */ jsx("div", { className: "mt-1 h-1 w-[80%] rounded-full bg-black/55 ring-1 ring-white/15 overflow-hidden", children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        className: "h-full bg-[#38bdf8] transition-[width] duration-75",
                        style: {
                          width: `${fighter.energy / Math.max(1, fighter.maxEnergy) * 100}%`
                        }
                      }
                    ) }),
                    activeFighterCount > 2 && fighter.focusedTargetLabel && !fighter.ko && /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[9px] font-bold text-[#ffd166] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
                      "Target: ",
                      fighter.focusedTargetLabel
                    ] })
                  ] }),
                  fighter.ko && /* @__PURE__ */ jsx("span", { className: "px-2 py-0.5 rounded bg-black/75 border border-[#f87171]/60 text-[10px] font-black text-[#fca5a5] uppercase", children: "K.O." })
                ] }),
                fighter.trappedByElement && !fighter.ko && /* @__PURE__ */ jsxs("div", { className: "self-center px-2.5 py-1 rounded bg-[#14171d]/90 border border-[#f87171]/70 text-center", children: [
                  /* @__PURE__ */ jsx("div", { className: "text-[9.5px] font-extrabold text-[#fca5a5] uppercase", children: "Tap Attack to Break Free!" }),
                  /* @__PURE__ */ jsx("div", { className: "mt-0.5 w-28 h-1.5 rounded-full bg-black/70 overflow-hidden mx-auto", children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "h-full bg-[#ffd166]",
                      style: { width: `${Math.round((fighter.trapBreakProgress ?? 0) * 100)}%` }
                    }
                  ) })
                ] }),
                !paused && !fighter.ko && /* @__PURE__ */ jsx("div", { className: "flex items-end justify-between gap-1.5 w-full", children: /* @__PURE__ */ jsx(
                  MiniPlayerPad,
                  {
                    playerNum: pNum,
                    fighter,
                    activeFighterCount,
                    compact,
                    rotDeg: rect.rotDeg,
                    playerInputsRef
                  }
                ) })
              ]
            }
          )
        },
        `${fighter.slotIndex ?? i}-${fighter.control}`
      );
    }) });
  }
  const teamAFighters = fighters.filter((f) => f.team === "A");
  const teamBFighters = fighters.filter((f) => f.team === "B");
  const sharedHumans = humanSlots.slice(0, 4);
  const edgePadThickness = Math.min(132, Math.max(108, Math.round(Math.min(hudSize.w, hudSize.h) * 0.28)));
  const topHeaderOffset = 8;
  const verticalSpan = Math.max(220, hudSize.h - topHeaderOffset - 8);
  const reserveCenterMenuGap = !isPortrait && sharedHumans.length <= 2;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: rootRef,
      className: "fixed inset-0 z-10 pointer-events-none select-none overflow-hidden",
      children: [
        (!showSharedTouchPads || !isPortrait || sharedHumans.length !== 2) && /* @__PURE__ */ jsxs(
          "div",
          {
            className: `flex items-start justify-between px-3 ${reserveCenterMenuGap ? "gap-24" : "gap-4 sm:gap-12"}`,
            style: {
              marginTop: "max(6px, env(safe-area-inset-top))",
              marginLeft: showSharedTouchPads && !isPortrait && sharedHumans.length === 2 ? edgePadThickness + 8 : 0,
              marginRight: showSharedTouchPads && !isPortrait && sharedHumans.length === 2 ? edgePadThickness + 8 : 0
            },
            children: [
              /* @__PURE__ */ jsx("div", { className: `flex-1 ${reserveCenterMenuGap ? "max-w-[210px]" : "max-w-[270px]"} space-y-1.5`, children: teamAFighters.map((f, idx) => /* @__PURE__ */ jsxs("div", { className: f.ko ? "opacity-45" : "", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
                  /* @__PURE__ */ jsxs("span", { children: [
                    f.label ?? "Team A",
                    " · ",
                    f.element
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: f.hp })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "h-2 w-full rounded-full bg-black/55 ring-1 ring-[#38bdf8]/40 overflow-hidden", children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: `h-full transition-[width] duration-150 ${ELEMENT_SHORT[f.element].bar}`,
                    style: { width: `${f.hp / Math.max(1, f.maxHp) * 100}%` }
                  }
                ) }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 h-1 w-[82%] rounded-full bg-black/50 overflow-hidden", children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "h-full bg-[#38bdf8] transition-[width] duration-75",
                    style: { width: `${f.energy / Math.max(1, f.maxEnergy) * 100}%` }
                  }
                ) })
              ] }, f.slotIndex ?? idx)) }),
              /* @__PURE__ */ jsx("div", { className: `flex-1 ${reserveCenterMenuGap ? "max-w-[210px]" : "max-w-[270px]"} space-y-1.5 flex flex-col items-end`, children: teamBFighters.map((f, idx) => /* @__PURE__ */ jsxs("div", { className: `w-full ${f.ko ? "opacity-45" : ""}`, children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]", children: [
                  /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: f.hp }),
                  /* @__PURE__ */ jsxs("span", { children: [
                    f.label ?? "Team B",
                    " · ",
                    f.element
                  ] })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "h-2 w-full rounded-full bg-black/55 ring-1 ring-[#f87171]/40 overflow-hidden flex justify-end", children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: `h-full transition-[width] duration-150 ${ELEMENT_SHORT[f.element].bar}`,
                    style: { width: `${f.hp / Math.max(1, f.maxHp) * 100}%` }
                  }
                ) }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 h-1 w-[82%] ml-auto rounded-full bg-black/50 overflow-hidden flex justify-end", children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "h-full bg-[#f87171] transition-[width] duration-75",
                    style: { width: `${f.energy / Math.max(1, f.maxEnergy) * 100}%` }
                  }
                ) })
              ] }, f.slotIndex ?? idx)) })
            ]
          }
        ),
        !paused && activeFighterCount > 2 && !showSharedTouchPads && /* @__PURE__ */ jsx("div", { className: "mt-2 flex justify-center pointer-events-auto gap-2", children: humanSlots.filter((f) => !f.ko).map((f) => {
          const pNum = controlToNum(f.control);
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                if (!playerInputsRef.current[pNum]) {
                  playerInputsRef.current[pNum] = createEmptyPlayerHudInput();
                }
                playerInputsRef.current[pNum].switchFocusNonce += 1;
              },
              className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#181c23]/95 border border-[#ffd166]/60 text-[10.5px] font-bold text-[#ffd166] hover:bg-[#ffd166] hover:text-[#14171d] transition-colors shadow-lg",
              children: [
                /* @__PURE__ */ jsx(Crosshair, { className: "w-3 h-3" }),
                /* @__PURE__ */ jsxs("span", { children: [
                  f.label,
                  " Focus",
                  f.focusedTargetLabel ? `: ${f.focusedTargetLabel}` : ""
                ] })
              ]
            },
            pNum
          );
        }) }),
        !paused && showSharedTouchPads && sharedHumans.length === 2 && !isPortrait && /* @__PURE__ */ jsxs(Fragment, { children: [
          !sharedHumans[0].ko && /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                left: 0,
                top: topHeaderOffset,
                width: verticalSpan,
                height: edgePadThickness,
                transformOrigin: "top left",
                transform: `translateX(${edgePadThickness}px) rotate(90deg)`
              },
              className: "fixed flex items-end justify-between gap-1.5 px-2 pb-1.5",
              children: /* @__PURE__ */ jsx(
                MiniPlayerPad,
                {
                  playerNum: controlToNum(sharedHumans[0].control),
                  fighter: sharedHumans[0],
                  activeFighterCount,
                  compact: true,
                  rotDeg: 90,
                  screenAlignedStick: true,
                  showInlineStatus: true,
                  playerInputsRef
                }
              )
            }
          ),
          !sharedHumans[1].ko && /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                right: 0,
                top: topHeaderOffset,
                width: verticalSpan,
                height: edgePadThickness,
                transformOrigin: "top right",
                transform: `translateX(-${edgePadThickness}px) rotate(-90deg)`
              },
              className: "fixed flex items-end justify-between gap-1.5 px-2 pb-1.5",
              children: /* @__PURE__ */ jsx(
                MiniPlayerPad,
                {
                  playerNum: controlToNum(sharedHumans[1].control),
                  fighter: sharedHumans[1],
                  activeFighterCount,
                  compact: true,
                  rotDeg: -90,
                  screenAlignedStick: true,
                  showInlineStatus: true,
                  playerInputsRef
                }
              )
            }
          )
        ] }),
        !paused && showSharedTouchPads && sharedHumans.length === 2 && isPortrait && /* @__PURE__ */ jsxs(Fragment, { children: [
          !sharedHumans[1].ko && /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                left: 6,
                right: 6,
                top: topHeaderOffset,
                transform: "rotate(180deg)"
              },
              className: "fixed flex items-end justify-between gap-1.5 px-1.5 py-1 rounded-lg bg-black/20 border border-white/10",
              children: /* @__PURE__ */ jsx(
                MiniPlayerPad,
                {
                  playerNum: controlToNum(sharedHumans[1].control),
                  fighter: sharedHumans[1],
                  activeFighterCount,
                  compact: true,
                  rotDeg: 180,
                  screenAlignedStick: true,
                  showInlineStatus: true,
                  playerInputsRef
                }
              )
            }
          ),
          !sharedHumans[0].ko && /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                left: 6,
                right: 6,
                bottom: 6
              },
              className: "fixed flex items-end justify-between gap-1.5 px-1.5 py-1 rounded-lg bg-black/20 border border-white/10",
              children: /* @__PURE__ */ jsx(
                MiniPlayerPad,
                {
                  playerNum: controlToNum(sharedHumans[0].control),
                  fighter: sharedHumans[0],
                  activeFighterCount,
                  compact: true,
                  rotDeg: 0,
                  screenAlignedStick: true,
                  showInlineStatus: true,
                  playerInputsRef
                }
              )
            }
          )
        ] }),
        !paused && showSharedTouchPads && sharedHumans.length === 1 && !sharedHumans[0].ko && /* @__PURE__ */ jsx(
          "div",
          {
            style: { left: 6, right: 6, bottom: 6 },
            className: "fixed flex items-end justify-between gap-1.5 px-2 py-1.5 rounded-lg bg-black/20 border border-white/10",
            children: /* @__PURE__ */ jsx(
              MiniPlayerPad,
              {
                playerNum: controlToNum(sharedHumans[0].control),
                fighter: sharedHumans[0],
                activeFighterCount,
                compact: true,
                rotDeg: 0,
                screenAlignedStick: true,
                playerInputsRef
              }
            )
          }
        ),
        !paused && showSharedTouchPads && sharedHumans.length >= 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: { top: topHeaderOffset, left: 6, right: 6 },
              className: "fixed grid grid-cols-2 gap-2",
              children: sharedHumans.slice(sharedHumans.length === 3 ? 1 : 2).map((fighter) => {
                const pNum = controlToNum(fighter.control);
                if (fighter.ko) return /* @__PURE__ */ jsx("div", {}, pNum);
                return /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: { transform: "rotate(180deg)" },
                    className: "flex items-end justify-between gap-1 rounded-lg bg-black/25 border border-white/10 p-1.5",
                    children: /* @__PURE__ */ jsx(
                      MiniPlayerPad,
                      {
                        playerNum: pNum,
                        fighter,
                        activeFighterCount,
                        compact: true,
                        rotDeg: 180,
                        screenAlignedStick: true,
                        playerInputsRef
                      }
                    )
                  },
                  pNum
                );
              })
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: { bottom: 6, left: 6, right: 6 },
              className: `fixed grid gap-2 ${sharedHumans.length === 3 ? "grid-cols-1 max-w-[360px] mx-auto" : "grid-cols-2"}`,
              children: sharedHumans.slice(0, sharedHumans.length === 3 ? 1 : 2).map((fighter) => {
                const pNum = controlToNum(fighter.control);
                if (fighter.ko) return /* @__PURE__ */ jsx("div", {}, pNum);
                return /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "flex items-end justify-between gap-1 rounded-lg bg-black/25 border border-white/10 p-1.5",
                    children: /* @__PURE__ */ jsx(
                      MiniPlayerPad,
                      {
                        playerNum: pNum,
                        fighter,
                        activeFighterCount,
                        compact: true,
                        rotDeg: 0,
                        screenAlignedStick: true,
                        playerInputsRef
                      }
                    )
                  },
                  pNum
                );
              })
            }
          )
        ] })
      ]
    }
  );
};
export {
  SplitScreenHud,
  createEmptyPlayerHudInput,
  getSplitPaneRects
};
