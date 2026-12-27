/* eslint-disable react-refresh/only-export-components -- small helper exported beside its component */
import { useContext, useEffect, useRef, useState } from "react";
import lab from "../assets/lab.webp";
import { JARS } from "../data/case.jsx";
import { StageContext } from "../../../shared/stageContext.js";

/* A rectangle cut from the room painting, placed anywhere (used to move jars about). */
export function Patch({ from, to = from, className = "", style }) {
  const sx = to.w / from.w, sy = to.h / from.h;
  return <div className={`patch ${className}`} style={{
    left: to.x, top: to.y, width: to.w, height: to.h,
    backgroundImage: `url(${lab})`,
    backgroundSize: `${1672 * sx}px ${941 * sy}px`,
    backgroundPosition: `${-from.x * sx}px ${-from.y * sy}px`, ...style,
  }} />;
}

/* The room as it stood when the recovered picture was taken. */
export function PastRoom({ moved, partner }) {
  return (
    <div className="past-room" style={{ backgroundImage: `url(${lab})` }}>
      <Patch from={JARS[partner]} to={JARS[moved]} />
      <Patch from={JARS[moved]} to={JARS[partner]} />
      {/* The padlock was not on the cabinet then. */}
      <Patch from={{ x: 1334, y: 436, w: 40, h: 64 }} to={{ x: 1334, y: 330, w: 40, h: 64 }} />
    </div>
  );
}

/* Hold the old photograph up against the room and drag it around. */
export function PastLens({ moved, partner, onClose, onSeen }) {
  const { toScene } = useContext(StageContext);
  const [pos, setPos] = useState({ x: 760, y: 230 });
  const [then, setThen] = useState(true);
  const grab = useRef(null);
  const W = 520, H = 340;
  useEffect(() => {
    if (pos.x < 640 && pos.x + W > 660 && pos.y < 340 && pos.y + H > 390) onSeen();
  }, [pos, onSeen]);
  return (
    <div className="lens" style={{ left: pos.x, top: pos.y, width: W, height: H }}
      onPointerDown={(e) => { e.stopPropagation(); const p = toScene(e); grab.current = { x: p.x - pos.x, y: p.y - pos.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (!grab.current) return; const p = toScene(e); setPos({ x: Math.max(0, Math.min(1672 - W, p.x - grab.current.x)), y: Math.max(0, Math.min(941 - H, p.y - grab.current.y)) }); }}
      onPointerUp={() => { grab.current = null; }}>
      <div className="lens-view" style={{ opacity: then ? 1 : 0 }}>
        <div style={{ position: "absolute", left: -pos.x - 8, top: -pos.y - 8 }}><PastRoom moved={moved} partner={partner} /></div>
      </div>
      <footer>
        <span>{then ? "YESTERDAY 09:12" : "NOW"}</span>
        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setThen((t) => !t)}>{then ? "Show now" : "Show then"}</button>
        <button onPointerDown={(e) => e.stopPropagation()} onClick={onClose}>Put away</button>
      </footer>
    </div>
  );
}

/* Darkness with a torch that follows the pointer. Updates styles directly to stay smooth. */
export function Torch({ pos }) {
  const ref = useRef(null);
  useEffect(() => pos.subscribe(({ x, y }) => {
    ref.current?.style.setProperty("--tx", `${x}px`);
    ref.current?.style.setProperty("--ty", `${y}px`);
  }), [pos]);
  return <div ref={ref} className="torch" />;
}
export function makeTorchStore() {
  let value = { x: 836, y: 420 };
  const subs = new Set();
  return {
    set(p) { value = p; subs.forEach((f) => f(value)); },
    subscribe(f) { subs.add(f); f(value); return () => subs.delete(f); },
  };
}
