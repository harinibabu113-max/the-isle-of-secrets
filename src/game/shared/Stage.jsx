import { useEffect, useRef, useState } from "react";
import { useViewport } from "./hooks.js";
import { StageContext } from "./stageContext.js";

export const SCENE_W = 1672;
export const SCENE_H = 941;

/* The room is drawn at the artwork's own size and scaled as one piece, so hotspots never drift.
   On narrow portrait screens the room stays large and can be dragged sideways. */
export default function Stage({ backdrop, focusX = SCENE_W / 2, className = "", onPointer, children }) {
  const { w, h } = useViewport();
  const portrait = h > w * 1.1;
  const scale = portrait ? Math.max(w / SCENE_W, (h * 0.56) / SCENE_H) : Math.min(w / SCENE_W, h / SCENE_H);
  const min = Math.min(0, w - SCENE_W * scale);
  const clamp = (v) => (min === 0 ? (w - SCENE_W * scale) / 2 : Math.max(min, Math.min(0, v)));
  const [pan, setPan] = useState(() => ({ focus: focusX, offset: 0 }));
  if (pan.focus !== focusX) setPan({ focus: focusX, offset: 0 });
  const left = clamp(w / 2 - focusX * scale + pan.offset);
  const top = (h - SCENE_H * scale) * (portrait ? 0.34 : 0.5);

  const room = useRef(null);
  const drag = useRef(null);
  useEffect(() => { room.current?.parentElement.scrollTo(0, 0); });

  const toScene = (e) => {
    const r = room.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  };
  const down = (e) => {
    drag.current = { x: e.clientX, offset: left - (w / 2 - focusX * scale), moved: false };
    onPointer?.(toScene(e));
  };
  const move = (e) => {
    onPointer?.(toScene(e));
    const d = drag.current;
    if (d && portrait && Math.abs(e.clientX - d.x) > 8) {
      d.moved = true;
      setPan({ focus: focusX, offset: clamp(w / 2 - focusX * scale + d.offset + e.clientX - d.x) - (w / 2 - focusX * scale) });
    }
  };
  const up = () => { drag.current = null; };
  const nudge = (dir) => {
    const base = w / 2 - focusX * scale;
    setPan({ focus: focusX, offset: clamp(left - dir * w * 0.7) - base });
  };

  return (
    <StageContext.Provider value={{ scale, toScene }}>
      <div className="viewport" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        <img className="viewport-fill" src={backdrop} alt="" />
        <div ref={room} className={`room ${className}`} style={{ width: SCENE_W, height: SCENE_H, transform: `translate(${left}px, ${top}px) scale(${scale})` }}>
          {children}
        </div>
        {portrait && min < 0 && (
          <div className="pan" onPointerDown={(e) => e.stopPropagation()}>
            <button onClick={() => nudge(-1)} disabled={left >= -1} aria-label="Look left">‹</button>
            <span>look around</span>
            <button onClick={() => nudge(1)} disabled={left <= min + 1} aria-label="Look right">›</button>
          </div>
        )}
      </div>
    </StageContext.Provider>
  );
}

/* Scales a fixed-size close-up (an instrument, a screen, a desk) to fit whatever space is free. */
export function Fit({ w = 1200, h = 700, children, className = "" }) {
  const view = useViewport();
  const scale = Math.min((view.w - 16) / w, (view.h - 64) / h, 1.35);
  return (
    <div style={{ width: w * scale, height: h * scale }}>
      <div className={`fit ${className}`} data-scale={scale} style={{ width: w, height: h, transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
}

export function Hotspot({ id, x, y, w, h, label, onClick, kind = "look", glint = false, children }) {
  return (
    <button className={`hotspot ${kind} ${glint ? "glint" : ""}`} data-drop={id} aria-label={label} title=""
      style={{ left: x, top: y, width: w, height: h }} onClick={onClick}>
      {children}
      <span>{label}</span>
    </button>
  );
}
