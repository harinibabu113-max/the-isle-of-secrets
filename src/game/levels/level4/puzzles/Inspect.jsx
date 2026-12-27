import { useState } from "react";
import { audio } from "../../../shared/audio.js";

/* Details are given as fractions of each 900 × 1100 print. */
const DETAILS = [
  [{ id: "towers", x: 0.5, y: 0.11, w: 0.45, h: 0.32, say: "A window. Two watchtowers, a walled yard. I've seen those on the island map." }],
  [
    { id: "compass", x: 0.27, y: 0.5, w: 0.13, h: 0.11, say: "In her hand. Liam’s compass! We only found it today." },
    { id: "map", x: 0.8, y: 0.23, w: 0.11, h: 0.12, say: "That's an island map behind her. Someone has pinned the walled compound." },
  ],
];

export default function Inspect({ photos, freq, found, onFind }) {
  const [which, setWhich] = useState(0);
  const [glass, setGlass] = useState(null);
  const [msg, setMsg] = useState("Move the glass over the print. Select anything that matters.");
  const W = 500, H = 611;
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  function choose(e) {
    const p = at(e);
    setGlass(p);
    const d = DETAILS[which].find((k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h);
    if (!d) { setMsg("Nothing there that tells us anything new."); return; }
    setMsg(d.say); audio.play("success"); onFind(d.id);
  }
  const count = DETAILS.flat().filter((d) => found[d.id]).length;
  return (
    <div className="inspector">
      <div className="thumbs">
        {photos.map((p, i) => <button key={p} aria-pressed={which === i} onClick={() => { setWhich(i); setGlass(null); audio.play("soft"); }}><img src={p} alt={i ? "Photograph of Maya" : "Photograph of Liam"} /></button>)}
      </div>
      <div className="print" style={{ width: W, height: H }} onPointerMove={(e) => setGlass(at(e))} onPointerDown={(e) => setGlass(at(e))} onClick={choose}>
        <img src={photos[which]} alt={which ? "Maya, holding something, in front of a wall map" : "Liam, standing beside a window"} draggable="false" />
        {DETAILS[which].filter((d) => found[d.id]).map((d) => <i key={d.id} className="ring" style={{ left: d.x * W, top: d.y * H, width: d.w * W, height: d.h * H }} />)}
        {glass && <div className="glass" style={{ left: glass.x * W - 100, top: glass.y * H - 100, backgroundImage: `url(${photos[which]})`, backgroundSize: `${W * 2.6}px ${H * 2.6}px`, backgroundPosition: `${100 - glass.x * W * 2.6}px ${100 - glass.y * H * 2.6}px` }} />}
      </div>
      <aside>
        <h3>{which ? "Second print" : "First print"}</h3>
        <p className="margin">CARRIER {freq} MHz · {which ? "22:57" : "22:51"}</p>
        <p role="status">{msg}</p>
        <p className="count">{count} of 3 details noted</p>
      </aside>
    </div>
  );
}
