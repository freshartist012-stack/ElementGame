import { jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { useCallback, useRef } from "../../vendor/react.js";
import { Minus, Plus } from "../../vendor/lucide-react.js";
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const SWEEP_DEG = MAX_ANGLE - MIN_ANGLE;
const CX = 44;
const CY = 44;
const TRACK_R = 34;
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}
function describeArc(cx, cy, r, startAngle, endAngle) {
  const clampedEnd = Math.max(startAngle + 0.5, endAngle);
  const start = polarToCartesian(cx, cy, r, clampedEnd);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = clampedEnd - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}
const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);
const RotaryKnob = ({
  label,
  sublabel,
  enabled,
  value,
  accentHex,
  activeBtnCls,
  onToggle,
  onChange
}) => {
  const dragRef = useRef({ active: false, startY: 0, startX: 0, startVal: value });
  const clampedVal = Math.max(0, Math.min(100, Math.round(value)));
  const currentAngle = MIN_ANGLE + clampedVal / 100 * SWEEP_DEG;
  const fullTrackPath = describeArc(CX, CY, TRACK_R, MIN_ANGLE, MAX_ANGLE);
  const activeTrackPath = clampedVal > 0 ? describeArc(CX, CY, TRACK_R, MIN_ANGLE, currentAngle) : "";
  const pointerTip = polarToCartesian(CX, CY, 19, currentAngle);
  const pointerBase = polarToCartesian(CX, CY, 9, currentAngle);
  const handlePointerDown = useCallback(
    (e) => {
      if (!enabled) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        startY: e.clientY,
        startX: e.clientX,
        startVal: clampedVal
      };
    },
    [enabled, clampedVal]
  );
  const handlePointerMove = useCallback(
    (e) => {
      if (!dragRef.current.active || !enabled) return;
      const dy = dragRef.current.startY - e.clientY;
      const dx = e.clientX - dragRef.current.startX;
      const deltaPct = (dy + dx * 0.45) / 130 * 100;
      const next = Math.max(0, Math.min(100, Math.round(dragRef.current.startVal + deltaPct)));
      if (next !== clampedVal) {
        onChange(next);
      }
    },
    [enabled, clampedVal, onChange]
  );
  const handlePointerEnd = useCallback((e) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  }, []);
  const handleKeyDown = useCallback(
    (e) => {
      if (!enabled) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        onChange(Math.min(100, clampedVal + 5));
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        onChange(Math.max(0, clampedVal - 5));
      }
    },
    [enabled, clampedVal, onChange]
  );
  const handleWheel = useCallback(
    (e) => {
      if (!enabled) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 5 : -5;
      onChange(Math.max(0, Math.min(100, clampedVal + step)));
    },
    [enabled, clampedVal, onChange]
  );
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex flex-col items-center justify-between gap-2", children: [
    /* @__PURE__ */ jsxs("div", { className: "w-full flex items-center justify-between gap-1.5", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("div", { className: "text-[11.5px] font-bold text-[#f3f1ed] truncate", children: label }),
        sublabel && /* @__PURE__ */ jsx("div", { className: "text-[9.5px] text-white/50 truncate", children: sublabel })
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onToggle,
          "aria-pressed": enabled,
          className: `shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-extrabold uppercase tracking-wide transition-colors ${enabled ? activeBtnCls : "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white"}`,
          children: enabled ? "On" : "Off"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        role: "slider",
        tabIndex: enabled ? 0 : -1,
        "aria-label": `${label} Intensity`,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": clampedVal,
        "aria-disabled": !enabled,
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerEnd,
        onPointerCancel: handlePointerEnd,
        onKeyDown: handleKeyDown,
        onWheel: handleWheel,
        className: `relative select-none touch-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 transition-opacity ${enabled ? "cursor-ns-resize opacity-100" : "cursor-not-allowed opacity-45"}`,
        title: enabled ? "Drag up/down or use arrows to adjust" : `Turn ${label} On to adjust`,
        children: /* @__PURE__ */ jsxs("svg", { width: "88", height: "88", viewBox: "0 0 88 88", className: "block", children: [
          TICKS.map((t) => {
            const ang = MIN_ANGLE + t / 100 * SWEEP_DEG;
            const pOuter = polarToCartesian(CX, CY, 41, ang);
            const pInner = polarToCartesian(CX, CY, 38, ang);
            const lit = enabled && t <= clampedVal;
            return /* @__PURE__ */ jsx(
              "line",
              {
                x1: pInner.x,
                y1: pInner.y,
                x2: pOuter.x,
                y2: pOuter.y,
                stroke: lit ? accentHex : "rgba(255,255,255,0.22)",
                strokeWidth: t % 50 === 0 ? 1.8 : 1.1,
                strokeLinecap: "round"
              },
              t
            );
          }),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: fullTrackPath,
              fill: "none",
              stroke: "rgba(255,255,255,0.12)",
              strokeWidth: "4.5",
              strokeLinecap: "round"
            }
          ),
          activeTrackPath && /* @__PURE__ */ jsx(
            "path",
            {
              d: activeTrackPath,
              fill: "none",
              stroke: enabled ? accentHex : "rgba(255,255,255,0.3)",
              strokeWidth: "4.5",
              strokeLinecap: "round"
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: CX,
              cy: CY,
              r: 24.5,
              fill: "#1f2530",
              stroke: "rgba(255,255,255,0.18)",
              strokeWidth: "1.5"
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: CX,
              cy: CY,
              r: 20,
              fill: "#141820",
              stroke: "rgba(255,255,255,0.08)",
              strokeWidth: "1"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: pointerBase.x,
              y1: pointerBase.y,
              x2: pointerTip.x,
              y2: pointerTip.y,
              stroke: enabled ? accentHex : "rgba(255,255,255,0.4)",
              strokeWidth: "2.8",
              strokeLinecap: "round"
            }
          ),
          /* @__PURE__ */ jsx("circle", { cx: CX, cy: CY, r: 3.2, fill: enabled ? accentHex : "rgba(255,255,255,0.35)" })
        ] })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "w-full flex items-center justify-between gap-1.5 pt-0.5", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          disabled: !enabled || clampedVal <= 0,
          onClick: () => onChange(Math.max(0, clampedVal - 5)),
          "aria-label": `Decrease ${label}`,
          className: "w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-white/85 transition-colors",
          children: /* @__PURE__ */ jsx(Minus, { className: "w-3 h-3" })
        }
      ),
      /* @__PURE__ */ jsxs("span", { className: "text-xs font-bold tabular-nums text-[#f3f1ed]", children: [
        clampedVal,
        "%"
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          disabled: !enabled || clampedVal >= 100,
          onClick: () => onChange(Math.min(100, clampedVal + 5)),
          "aria-label": `Increase ${label}`,
          className: "w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-white/85 transition-colors",
          children: /* @__PURE__ */ jsx(Plus, { className: "w-3 h-3" })
        }
      )
    ] })
  ] });
};
export {
  RotaryKnob
};
