import { Fragment, jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Crosshair, Music, SkipForward } from "../../vendor/lucide-react.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { MUSIC_TRACKS } from "../audio/musicEngine.js";
import { ATTACK_BASE_ENERGY } from "../three/combatPhysics.js";
import { AnalogStick } from "./AnalogStick.js";
const ELEMENT_LABELS = {
  earth: {
    hand1: ["Throw", "Punch"],
    hand2: ["Barrage", "Hand 2"],
    leg1: ["Wall", "Leg 1"],
    leg2: ["Quake", "Leg 2"],
    ride: ["Ride", "Hold:Mtn"],
    specialRide: ["Mtn", "Ride"],
    special: ["Push", "Construct"],
    trap: ["Fissure", "Trap"]
  },
  fire: {
    hand1: ["Flame", "Stream"],
    hand2: ["Blaze", "Punch"],
    leg1: ["Shield", "Wall"],
    leg2: ["Kick", "Spin 2x"],
    ride: ["Jet", "Hold:Fly"],
    specialRide: ["Rocket", "Flight"],
    special: ["Absorb", "Fireball"],
    trap: ["Bolt", "Trap"]
  },
  air: {
    hand1: ["Air Shot", "Compress"],
    hand2: ["Tornado", "Long Hold"],
    leg1: ["Flow", "Vortex"],
    leg2: ["Air Push", "Surround"],
    ride: ["Scooter", "Hold:Fly"],
    specialRide: ["Air", "Flight"],
    trap: ["Vacuum", "Trap"]
  },
  water: {
    hand1: ["Water", "Whip"],
    hand2: ["Octopus", "Whips"],
    leg1: ["Ring", "Redirect"],
    leg2: ["Freeze", "Blast"],
    ride: ["Ice", "Hold:Fly"],
    specialRide: ["Sky", "Ice"],
    special: ["Source", "Tentacles"],
    trap: ["Blood", "Trap"]
  }
};
function computeHudScale() {
  if (typeof window === "undefined") return 1;
  const vv = window.visualViewport;
  const vw = vv ? Math.min(vv.width, window.innerWidth) : window.innerWidth;
  const vh = vv ? Math.min(vv.height, window.innerHeight) : window.innerHeight;
  const availH = Math.max(126, vh - 72);
  const availW = Math.max(220, vw - 24);
  const scaleByHeight = availH / 214;
  const scaleByWidth = availW / 442;
  return Math.max(0.48, Math.min(1.06, Math.min(scaleByHeight, scaleByWidth)));
}
const CHARGE_RING_CIRCUMFERENCE = 2 * Math.PI * 22.5;
const RIDE_LONG_PRESS_MS = 340;
const GamingHud = ({
  element,
  analogStick,
  onAnalogChange,
  onDodge,
  rideMode,
  onRideTap,
  onRideSpecial,
  onJump,
  onAscendChange,
  onDescendChange,
  activeAttack,
  chargingType = null,
  chargingLevel = 0,
  playerEnergy = 120,
  isDuel = false,
  specialActive = false,
  specialCooldown = 0,
  specialInRange = false,
  onSpecial,
  trapCooldown = 0,
  onTrap,
  onMelee,
  activeMeleeKind = null,
  meleeComboStep = 0,
  onAttackChargeStart,
  onAttackRelease,
  showSwitchFocus = false,
  focusTargetLabel,
  onSwitchFocus,
  musicEnabled = true,
  musicTrackIndex = 0,
  onSwitchMusicTrack
}) => {
  const [pressedBtn, setPressedBtn] = useState(null);
  const [holdingRide, setHoldingRide] = useState(false);
  const [hudScale, setHudScale] = useState(() => computeHudScale());
  const heldPointerRef = useRef(null);
  const rideTimerRef = useRef(null);
  const rideLongFiredRef = useRef(false);
  const ridePointerIdRef = useRef(null);
  const isFlyingSpecial = rideMode === "special";
  useEffect(() => {
    const update = () => setHudScale(computeHudScale());
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      window.visualViewport?.removeEventListener("resize", update);
      if (rideTimerRef.current !== null) {
        window.clearTimeout(rideTimerRef.current);
      }
    };
  }, []);
  const bindTouchAction = (id, action) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      setPressedBtn(id);
      action();
    },
    onPointerUp: () => setPressedBtn(null),
    onPointerLeave: () => setPressedBtn(null),
    onPointerCancel: () => setPressedBtn(null)
  });
  const bindHoldAction = (id, onChange) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      setPressedBtn(id);
      onChange?.(true);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      setPressedBtn(null);
      onChange?.(false);
    },
    onPointerCancel: () => {
      setPressedBtn(null);
      onChange?.(false);
    }
  });
  const bindRideButton = () => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      ridePointerIdRef.current = e.pointerId;
      rideLongFiredRef.current = false;
      setPressedBtn("ride");
      setHoldingRide(true);
      if (rideTimerRef.current !== null) {
        window.clearTimeout(rideTimerRef.current);
      }
      rideTimerRef.current = window.setTimeout(() => {
        rideTimerRef.current = null;
        rideLongFiredRef.current = true;
        setHoldingRide(false);
        onRideSpecial();
      }, RIDE_LONG_PRESS_MS);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      if (ridePointerIdRef.current !== e.pointerId) return;
      ridePointerIdRef.current = null;
      setPressedBtn(null);
      setHoldingRide(false);
      if (rideTimerRef.current !== null) {
        window.clearTimeout(rideTimerRef.current);
        rideTimerRef.current = null;
      }
      if (!rideLongFiredRef.current) {
        onRideTap();
      }
    },
    onPointerCancel: (e) => {
      if (ridePointerIdRef.current !== e.pointerId) return;
      ridePointerIdRef.current = null;
      setPressedBtn(null);
      setHoldingRide(false);
      if (rideTimerRef.current !== null) {
        window.clearTimeout(rideTimerRef.current);
        rideTimerRef.current = null;
      }
    }
  });
  const bindChargeAttack = (type) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      heldPointerRef.current = { id: e.pointerId, type };
      setPressedBtn(type);
      onAttackChargeStart(type);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      if (heldPointerRef.current?.id === e.pointerId && heldPointerRef.current.type === type) {
        heldPointerRef.current = null;
        setPressedBtn(null);
        onAttackRelease(type, false);
      }
    },
    onPointerCancel: (e) => {
      if (heldPointerRef.current?.id === e.pointerId && heldPointerRef.current.type === type) {
        heldPointerRef.current = null;
        setPressedBtn(null);
        onAttackRelease(type, true);
      }
    }
  });
  const labels = ELEMENT_LABELS[element];
  const isFire = element === "fire";
  const isAir = element === "air";
  const isWater = element === "water";
  const activeStyle = isFire ? "bg-[#ff6a2b] text-[#14171d] border-[#ffc3a0] scale-95 shadow-[0_0_22px_rgba(255,106,43,0.58)]" : isAir ? "bg-[#68daf7] text-[#14171d] border-[#ccf4ff] scale-95 shadow-[0_0_22px_rgba(104,218,247,0.55)]" : isWater ? "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd] scale-95 shadow-[0_0_22px_rgba(56,189,248,0.58)]" : "bg-[#e2865f] text-[#14171d] border-[#f6b89e] scale-95 shadow-[0_0_20px_rgba(226,134,95,0.5)]";
  const specialRideStyle = isFire ? "bg-[#ff4500] text-white border-[#ffe0b2] scale-95 shadow-[0_0_24px_rgba(255,90,30,0.72)]" : isAir ? "bg-[#38bdf8] text-[#0a1929] border-white scale-95 shadow-[0_0_24px_rgba(104,218,247,0.72)]" : isWater ? "bg-[#38bdf8] text-[#0c192c] border-[#bae6fd] scale-95 shadow-[0_0_22px_rgba(56,189,248,0.58)]" : "bg-[#d97706] text-white border-[#fde68a] scale-95 shadow-[0_0_24px_rgba(217,119,6,0.7)]";
  const accentIdleStyle = isFire ? "bg-[#1a1c24]/[0.94] text-[#f3f1ed] border-[#ff6a2b]/45 hover:border-[#ff6a2b] shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : isAir ? "bg-[#161e26]/[0.94] text-[#f3f1ed] border-[#68daf7]/45 hover:border-[#68daf7] shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : isWater ? "bg-[#121c2a]/[0.94] text-[#f3f1ed] border-[#38bdf8]/45 hover:border-[#38bdf8] shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : "bg-[#1a1f28]/[0.94] text-[#f3f1ed] border-[#e2865f]/40 hover:border-[#e2865f] shadow-[0_8px_18px_rgba(0,0,0,0.48)]";
  const secondaryIdleStyle = isFire ? "bg-[#181a22]/[0.94] text-white/90 border-[#ff6a2b]/28 hover:border-[#ff6a2b]/65 shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : isAir ? "bg-[#161c24]/[0.94] text-white/90 border-[#68daf7]/28 hover:border-[#68daf7]/65 shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : isWater ? "bg-[#121a26]/[0.94] text-white/90 border-[#38bdf8]/28 hover:border-[#38bdf8]/65 shadow-[0_8px_18px_rgba(0,0,0,0.48)]" : "bg-[#181c23]/[0.94] text-white/90 border-white/22 hover:border-white/45 shadow-[0_8px_18px_rgba(0,0,0,0.48)]";
  const ringStrokeHex = isFire ? "#ff9d5c" : isAir ? "#9eeeff" : isWater ? "#7dd3fc" : "#f6b89e";
  const hand1Active = pressedBtn === "hand1" || activeAttack === "hand1" || chargingType === "hand1";
  const hand2Active = pressedBtn === "hand2" || activeAttack === "hand2" || chargingType === "hand2";
  const leg1Active = pressedBtn === "leg1" || activeAttack === "leg1" || chargingType === "leg1";
  const leg2Active = pressedBtn === "leg2" || activeAttack === "leg2" || chargingType === "leg2";
  const rideActive = pressedBtn === "ride" || rideMode !== "none";
  const dodgeLeftActive = pressedBtn === "dodgeLeft";
  const dodgeRightActive = pressedBtn === "dodgeRight";
  const jumpActive = pressedBtn === "jump";
  const descendActive = pressedBtn === "descend";
  const specialPressedOrActive = pressedBtn === "special" || specialActive;
  const punchActive = pressedBtn === "meleePunch" || activeMeleeKind === "punch";
  const kickActive = pressedBtn === "meleeKick" || activeMeleeKind === "kick";
  const stickSize = Math.round(112 * hudScale);
  const rideLabel = rideMode === "special" ? labels.specialRide : labels.ride;
  const lowSpecialEnergy = isDuel && playerEnergy < 20;
  const lowTrapEnergy = isDuel && playerEnergy < 45;
  const trapPressed = pressedBtn === "trap";
  const showSpecialBtn = element !== "air" && Boolean(labels.special) && (specialInRange || specialActive);
  const renderAttackBtn = (type, pos, isActive, isAccent) => {
    const lowEnergy = isDuel && playerEnergy < ATTACK_BASE_ENERGY[type] * 0.7;
    const isChargingThis = chargingType === type;
    const dashOffset = CHARGE_RING_CIRCUMFERENCE * (1 - (isChargingThis ? chargingLevel : 0));
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-label": `${type}: ${labels[type][0]} (tap or hold to charge)`,
        ...bindChargeAttack(type),
        style: { right: pos.right, bottom: pos.bottom, width: 50, height: 50 },
        className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-100 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${isActive ? activeStyle : isAccent ? accentIdleStyle : secondaryIdleStyle} ${lowEnergy ? "opacity-45" : ""}`,
        children: [
          isChargingThis && /* @__PURE__ */ jsx(
            "svg",
            {
              width: "56",
              height: "56",
              viewBox: "0 0 56 56",
              className: "absolute -inset-[3px] pointer-events-none -rotate-90",
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "28",
                  cy: "28",
                  r: "22.5",
                  fill: "none",
                  stroke: ringStrokeHex,
                  strokeWidth: "3.2",
                  strokeLinecap: "round",
                  strokeDasharray: CHARGE_RING_CIRCUMFERENCE,
                  strokeDashoffset: dashOffset
                }
              )
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "text-[11px] font-semibold relative z-10", children: labels[type][0] }),
          /* @__PURE__ */ jsx("span", { className: "text-[8.5px] opacity-65 relative z-10", children: labels[type][1] })
        ]
      },
      type
    );
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    onSwitchMusicTrack && /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-label": `Switch Music Track (${MUSIC_TRACKS[musicTrackIndex]?.title ?? "Track"})`,
        title: "Switch Music Track",
        ...bindTouchAction("musicSwitch", onSwitchMusicTrack),
        style: {
          bottom: `calc(max(10px, env(safe-area-inset-bottom)) + ${stickSize + 10}px)`,
          left: "max(12px, env(safe-area-inset-left))"
        },
        className: `fixed z-20 pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-semibold backdrop-blur-sm touch-none transition-transform duration-100 active:scale-95 whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.48)] ${pressedBtn === "musicSwitch" ? "bg-[#ffd166] text-[#14171d] border-white" : musicEnabled ? "bg-[#14171d]/85 border-white/20 text-[#f3f1ed] hover:border-[#ffd166]/65" : "bg-[#14171d]/75 border-white/12 text-white/55 hover:text-white/85"}`,
        children: [
          /* @__PURE__ */ jsx(Music, { className: "w-3 h-3 text-[#ffd166] shrink-0" }),
          /* @__PURE__ */ jsxs("span", { className: "tabular-nums text-[#ffd166]", children: [
            musicTrackIndex + 1,
            "/6"
          ] }),
          /* @__PURE__ */ jsx("span", { className: "max-w-[92px] truncate", children: musicEnabled ? MUSIC_TRACKS[musicTrackIndex]?.title ?? "Music" : "Muted" }),
          /* @__PURE__ */ jsx(SkipForward, { className: "w-3 h-3 opacity-75 shrink-0" })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed z-20 pointer-events-auto",
        style: {
          bottom: "max(10px, env(safe-area-inset-bottom))",
          left: "max(12px, env(safe-area-inset-left))"
        },
        children: /* @__PURE__ */ jsx(AnalogStick, { value: analogStick, onChange: onAnalogChange, size: stickSize })
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "fixed z-20 pointer-events-none select-none",
        style: {
          bottom: "max(10px, env(safe-area-inset-bottom))",
          right: "max(12px, env(safe-area-inset-right))",
          width: 296,
          height: 214,
          transform: `scale(${hudScale})`,
          transformOrigin: "bottom right"
        },
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              width: "296",
              height: "214",
              viewBox: "0 0 296 214",
              className: "absolute inset-0 pointer-events-none",
              "aria-hidden": "true",
              children: [
                /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: "M 164 46 A 145 145 0 0 1 248 39",
                    fill: "none",
                    stroke: isFire ? "rgba(255,106,43,0.28)" : isAir ? "rgba(104,218,247,0.28)" : isWater ? "rgba(56,189,248,0.28)" : "rgba(226,134,95,0.22)",
                    strokeWidth: "1.5",
                    strokeDasharray: "3 4"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: "M 132 110 A 145 145 0 0 1 208 103",
                    fill: "none",
                    stroke: "rgba(255,255,255,0.12)",
                    strokeWidth: "1.5",
                    strokeDasharray: "3 4"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": `Trap: ${labels.trap[0]} ${labels.trap[1]}`,
              ...bindTouchAction("trap", () => onTrap?.()),
              style: { right: 236, bottom: 140, width: 48, height: 48 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-100 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f87171] ${trapPressed ? specialRideStyle : "bg-[#22161c]/[0.95] text-[#fca5a5] border-[#f87171]/60 hover:border-[#fca5a5] shadow-[0_8px_18px_rgba(0,0,0,0.52)]"} ${trapCooldown > 0.1 || lowTrapEnergy ? "opacity-50" : ""}`,
              children: trapCooldown > 0.1 ? /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-bold tabular-nums", children: [
                trapCooldown.toFixed(1),
                "s"
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-bold", children: labels.trap[0] }),
                /* @__PURE__ */ jsx("span", { className: "text-[8px] opacity-75", children: labels.trap[1] })
              ] })
            }
          ),
          showSwitchFocus && onSwitchFocus && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-label": `Switch Focus Target (${focusTargetLabel ?? "Next Rival"})`,
              ...bindTouchAction("switchFocus", onSwitchFocus),
              style: { right: 12, bottom: 204 },
              className: `pointer-events-auto absolute inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10.5px] font-bold tracking-wide touch-none transition-transform duration-100 active:scale-95 whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.55)] ${pressedBtn === "switchFocus" ? "bg-[#ffd166] text-[#14171d] border-white" : "bg-[#181c23]/[0.95] text-[#ffd166] border-[#ffd166]/65 hover:border-[#ffd166]"}`,
              children: [
                /* @__PURE__ */ jsx(Crosshair, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "Focus",
                  focusTargetLabel ? `: ${focusTargetLabel}` : ""
                ] })
              ]
            }
          ),
          showSpecialBtn && labels.special && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": `Special: ${labels.special[0]} ${labels.special[1]}`,
              ...bindTouchAction("special", onSpecial),
              style: { right: 174, bottom: 140, width: 48, height: 48 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-100 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd166] ${specialPressedOrActive ? specialRideStyle : "bg-[#1a1f28]/[0.95] text-[#ffd166] border-[#ffd166]/65 hover:border-[#ffd166] shadow-[0_8px_18px_rgba(0,0,0,0.52)]"} ${specialCooldown > 0.1 || lowSpecialEnergy ? "opacity-50" : ""}`,
              children: specialCooldown > 0.1 ? /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-bold tabular-nums", children: [
                specialCooldown.toFixed(1),
                "s"
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-bold", children: labels.special[0] }),
                /* @__PURE__ */ jsx("span", { className: "text-[8px] opacity-75", children: labels.special[1] })
              ] })
            }
          ),
          renderAttackBtn("hand1", { right: 102, bottom: 142 }, hand1Active, true),
          renderAttackBtn("hand2", { right: 30, bottom: 148 }, hand2Active, true),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-label": "Regular Punch Combo (0 Energy)",
              ...bindTouchAction("meleePunch", () => onMelee?.("punch")),
              style: { right: 214, bottom: 80, width: 46, height: 46 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-75 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${punchActive ? activeStyle : "bg-[#181c23]/[0.94] text-white/95 border-white/30 hover:border-white/55 shadow-[0_8px_18px_rgba(0,0,0,0.48)]"}`,
              children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] font-semibold", children: "Punch" }),
                /* @__PURE__ */ jsx("span", { className: "text-[8px] opacity-70 tabular-nums", children: activeMeleeKind === "punch" ? `Hit ${meleeComboStep + 1}` : "Combo" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-label": "Regular Kick Combo (0 Energy)",
              ...bindTouchAction("meleeKick", () => onMelee?.("kick")),
              style: { right: 204, bottom: 20, width: 46, height: 46 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-75 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${kickActive ? activeStyle : "bg-[#181c23]/[0.94] text-white/95 border-white/30 hover:border-white/55 shadow-[0_8px_18px_rgba(0,0,0,0.48)]"}`,
              children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] font-semibold", children: "Kick" }),
                /* @__PURE__ */ jsx("span", { className: "text-[8px] opacity-70 tabular-nums", children: activeMeleeKind === "kick" ? `Hit ${meleeComboStep + 1}` : "Combo" })
              ]
            }
          ),
          renderAttackBtn("leg1", { right: 136, bottom: 78 }, leg1Active, false),
          renderAttackBtn("leg2", { right: 68, bottom: 84 }, leg2Active, false),
          isFlyingSpecial && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": "Fly Down",
              ...bindHoldAction("descend", onDescendChange),
              style: { right: 18, bottom: 72, width: 38, height: 38 },
              className: `pointer-events-auto absolute rounded-full flex items-center justify-center border touch-none transition-transform duration-75 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${descendActive ? activeStyle : accentIdleStyle}`,
              children: /* @__PURE__ */ jsx(ChevronDown, { className: "w-4 h-4 stroke-[2.5]" })
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-label": `${rideLabel[0]} ${rideLabel[1]} (Tap for normal, long press for special)`,
              "aria-pressed": rideMode !== "none",
              ...bindRideButton(),
              style: { right: 150, bottom: 14, width: 48, height: 48 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border leading-tight touch-none transition-transform duration-100 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${rideMode === "special" ? specialRideStyle : rideActive ? activeStyle : accentIdleStyle} ${holdingRide ? "ring-2 ring-white/70" : ""}`,
              children: [
                /* @__PURE__ */ jsx("span", { className: "text-[10.5px] font-semibold", children: rideLabel[0] }),
                /* @__PURE__ */ jsx("span", { className: "text-[7.5px] opacity-75", children: rideLabel[1] })
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": "Dodge Left",
              ...bindTouchAction("dodgeLeft", () => onDodge(-1)),
              style: { right: 108, bottom: 10, width: 36, height: 36 },
              className: `pointer-events-auto absolute rounded-full flex items-center justify-center border touch-none transition-transform duration-75 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${dodgeLeftActive ? activeStyle : accentIdleStyle}`,
              children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4 stroke-[2.5]" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": "Dodge Right",
              ...bindTouchAction("dodgeRight", () => onDodge(1)),
              style: { right: 68, bottom: 10, width: 36, height: 36 },
              className: `pointer-events-auto absolute rounded-full flex items-center justify-center border touch-none transition-transform duration-75 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${dodgeRightActive ? activeStyle : accentIdleStyle}`,
              children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4 stroke-[2.5]" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": isFlyingSpecial ? "Fly Up" : "Jump",
              ...isFlyingSpecial ? bindHoldAction("jump", onAscendChange) : bindTouchAction("jump", onJump),
              style: { right: 8, bottom: 6, width: 56, height: 56 },
              className: `pointer-events-auto absolute rounded-full flex flex-col items-center justify-center border text-xs font-semibold touch-none transition-transform duration-100 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f] ${jumpActive ? activeStyle : "bg-[#20252f]/[0.94] text-[#f3f1ed] border-white/24 hover:border-white/40 shadow-[0_8px_20px_rgba(0,0,0,0.5)]"}`,
              children: isFlyingSpecial ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(ChevronUp, { className: "w-4 h-4 stroke-[2.5]" }),
                /* @__PURE__ */ jsx("span", { className: "text-[9.5px] leading-none", children: "Fly Up" })
              ] }) : /* @__PURE__ */ jsx("span", { children: "Jump" })
            }
          )
        ]
      }
    )
  ] });
};
export {
  GamingHud
};
