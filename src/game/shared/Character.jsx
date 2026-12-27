import { useEffect, useState } from "react";
import { CAST } from "./cast.js";
import { audio } from "./audio.js";

const SPEED = 300; // scene pixels per second

/* The supplied artwork is rigged in three layers (body, left leg, right leg) so characters step
   rather than slide. x,y is the point between the feet; h is the on-screen height. */
export default function Character({ name, x, y, h, face = 1, mood = "", ghost = false, instant = false }) {
  const c = CAST[name];
  const [prev, setPrev] = useState({ x, y });
  const [move, setMove] = useState({ time: 0, dir: face, walking: false });

  if (prev.x !== x || prev.y !== y) {
    const time = instant ? 0 : Math.min(3.2, Math.max(0.45, Math.hypot(x - prev.x, (y - prev.y) * 1.8) / SPEED));
    setPrev({ x, y });
    setMove({ time, dir: x < prev.x ? -1 : 1, walking: time > 0 });
  }

  useEffect(() => {
    if (!move.walking) return undefined;
    const steps = setInterval(() => audio.play("step"), 330);
    const stop = setTimeout(() => setMove((m) => ({ ...m, walking: false })), move.time * 1000);
    return () => { clearInterval(steps); clearTimeout(stop); };
  }, [move]);

  const w = (h / 900) * c.w;
  const hip = c.hip * 100;
  return (
    <div
      className={`actor ${move.walking ? "walking" : "idle"} ${mood} ${ghost ? "ghost" : ""}`}
      style={{ left: x - w / 2, top: y - h, width: w, height: h, transitionDuration: `${move.time}s` }}
      role="img" aria-label={name}
    >
      <div className="actor-shadow" />
      <div className="actor-turn" style={{ transform: `scaleX(${move.walking ? move.dir : face})` }}>
        <div className="actor-body">
          <img className="part legL" src={c.src} alt="" style={{ clipPath: `inset(${hip}% ${100 - c.split * 100}% 0 0)`, transformOrigin: `${c.split * 80}% ${hip}%` }} />
          <img className="part legR" src={c.src} alt="" style={{ clipPath: `inset(${hip}% 0 0 ${c.split * 100}%)`, transformOrigin: `${c.split * 120}% ${hip}%` }} />
          <img className="part torso" src={c.src} alt="" style={{ clipPath: `inset(0 0 ${99 - hip}% 0)` }} />
        </div>
      </div>
    </div>
  );
}

export function Portrait({ name, size = 92, tone = "" }) {
  const c = CAST[name];
  const crop = 215; // square, in sprite pixels, around the face
  const k = size / crop;
  return (
    <div className={`portrait ${tone}`} role="img" aria-label={name}
      style={{
        width: size, height: size, borderColor: c.colour,
        backgroundImage: `url(${c.src})`,
        backgroundSize: `${c.w * k}px ${900 * k}px`,
        backgroundPosition: `${-(c.head[0] * c.w - crop / 2) * k}px ${-(c.head[1] * 900 - crop / 2) * k}px`,
      }} />
  );
}
