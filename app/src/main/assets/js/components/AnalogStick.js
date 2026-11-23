import { jsx, jsxs } from "../../vendor/react-jsx-runtime.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
const AnalogStick = ({
  value,
  onChange,
  size = 116
}) => {
  const padRef = useRef(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const maxRadius = size * 0.36;
  const updateFromPointer = useCallback(
    (clientX, clientY) => {
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius && dist > 0) {
        dx = dx / dist * maxRadius;
        dy = dy / dist * maxRadius;
      }
      const nx = dx / maxRadius;
      const ny = -dy / maxRadius;
      const mag = Math.hypot(nx, ny);
      if (mag < 0.04) {
        onChange({ x: 0, y: 0 });
      } else {
        onChange({
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny))
        });
      }
    },
    [maxRadius, onChange]
  );
  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };
  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };
  const releaseStick = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    onChange({ x: 0, y: 0 });
  }, [onChange]);
  useEffect(() => {
    const onBlur = () => releaseStick();
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [releaseStick]);
  const clampedMag = Math.min(1, Math.hypot(value.x, value.y));
  const knobX = value.x * maxRadius;
  const knobY = -value.y * maxRadius;
  const knobSize = Math.round(size * 0.33);
  const zoneLabel = clampedMag < 0.05 ? "IDLE" : clampedMag < 0.45 ? "WALK" : clampedMag < 0.82 ? "JOG" : "SPRINT";
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1 select-none shrink-0", children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: padRef,
        role: "slider",
        "aria-label": "Movement Analog Stick",
        "aria-valuetext": `${zoneLabel} ${Math.round(clampedMag * 100)}%`,
        tabIndex: 0,
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: releaseStick,
        onPointerCancel: releaseStick,
        style: { width: size, height: size },
        className: "relative rounded-full bg-[#111419] border border-white/15 shadow-inner touch-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2865f]",
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "absolute inset-0 m-auto rounded-full border border-white/[0.06] pointer-events-none",
              style: { width: "44%", height: "44%" }
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "absolute inset-0 m-auto rounded-full border border-dashed border-white/[0.1] pointer-events-none",
              style: { width: "78%", height: "78%" }
            }
          ),
          /* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-2 bottom-2 w-px bg-white/[0.07] -translate-x-1/2 pointer-events-none" }),
          /* @__PURE__ */ jsx("div", { className: "absolute top-1/2 left-2 right-2 h-px bg-white/[0.07] -translate-y-1/2 pointer-events-none" }),
          /* @__PURE__ */ jsx("span", { className: "absolute top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono-tabular text-white/35 pointer-events-none", children: "W" }),
          /* @__PURE__ */ jsx("span", { className: "absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono-tabular text-white/35 pointer-events-none", children: "S" }),
          /* @__PURE__ */ jsx("span", { className: "absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-mono-tabular text-white/35 pointer-events-none", children: "A" }),
          /* @__PURE__ */ jsx("span", { className: "absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono-tabular text-white/35 pointer-events-none", children: "D" }),
          clampedMag > 0.04 && /* @__PURE__ */ jsx(
            "svg",
            {
              width: size,
              height: size,
              viewBox: `0 0 ${size} ${size}`,
              className: "absolute inset-0 pointer-events-none",
              children: /* @__PURE__ */ jsx(
                "line",
                {
                  x1: size / 2,
                  y1: size / 2,
                  x2: size / 2 + knobX,
                  y2: size / 2 + knobY,
                  stroke: "#e2865f",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  opacity: "0.7"
                }
              )
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "absolute left-1/2 top-1/2 rounded-full pointer-events-none flex items-center justify-center",
              style: {
                width: knobSize,
                height: knobSize,
                marginLeft: -knobSize / 2,
                marginTop: -knobSize / 2,
                transform: `translate3d(${knobX}px, ${knobY}px, 0)`,
                transition: isDragging ? "none" : "transform 160ms cubic-bezier(0.16, 1, 0.3, 1)",
                background: clampedMag > 0.05 ? "radial-gradient(circle at 35% 30%, #f09a75, #c96f4b 70%, #8f472c)" : "radial-gradient(circle at 35% 30%, #3a414f, #232832 72%, #191d24)",
                border: "1px solid rgba(255,255,255,0.22)",
                boxShadow: "0 4px 10px rgba(0,0,0,0.55)"
              },
              children: /* @__PURE__ */ jsx("div", { className: "w-2.5 h-2.5 rounded-full border border-white/25 bg-black/20" })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-mono-tabular text-white/65", children: [
      /* @__PURE__ */ jsx("span", { className: clampedMag > 0.05 ? "text-[#f09a75] font-medium" : "text-white/55", children: zoneLabel }),
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "text-white/25", children: "·" }),
      /* @__PURE__ */ jsxs("span", { children: [
        Math.round(clampedMag * 100),
        "%"
      ] })
    ] })
  ] });
};
export {
  AnalogStick
};

================================================================================
