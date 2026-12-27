import { useState } from "react";
import { audio } from "../../../shared/audio.js";

/* Inside the cabinet. The UV lamp shows what ordinary light cannot. */
export function CabinetInside({ flags, onCompass, onPage, onUV }) {
  const [uv, setUv] = useState(false);
  const [spot, setSpot] = useState({ x: 600, y: 350 });
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({ x: ((e.clientX - r.left) / r.width) * 1200, y: ((e.clientY - r.top) / r.height) * 700 });
  };
  return (
    <div className={`cabinet ${uv ? "uv" : ""}`} onPointerMove={track} onPointerDown={track} style={{ "--x": `${spot.x}px`, "--y": `${spot.y}px` }}>
      <div className="door-inner">
        {uv && <button className="uvtext" onClick={onUV}>Paper remembers what it is told.<br />The machine remembers when.</button>}
        <div className="scratches" />
      </div>
      <div className="shelves">
        <div className="shelf s1">
          {!flags.compass && <button className="compass" onClick={() => { audio.play("pickup"); onCompass(); }} aria-label="A brass compass"><i /></button>}
          <div className="tin" /><div className="tin b" />
        </div>
        <div className="shelf s2">
          <button className="page" onClick={() => { audio.play("soft"); if (uv) onPage(); }} aria-label="A torn journal page">
            <span>Day 9.</span><span>I hid the key before anyone</span><span>photographed this room.</span><span className="sign">— L</span>
            {uv && <em>fresh ink</em>}
          </button>
        </div>
        <div className="shelf s3"><div className="box" /><div className="box b" /></div>
      </div>
      {uv && <div className="uvlight" />}
      <div className="cab-tools">
        <button className="plain" aria-pressed={uv} onClick={() => { setUv((v) => !v); audio.play("soft"); }}>{uv ? "Switch UV off" : "Switch on UV lamp"}</button>
        <p>{uv ? "Tap anything that glows to record it." : flags.compass ? "Liam never let that compass out of his pocket." : "Something brass on the top shelf."}</p>
      </div>
    </div>
  );
}
