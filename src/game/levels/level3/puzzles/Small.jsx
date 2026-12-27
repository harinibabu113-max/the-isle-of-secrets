import { useState } from "react";
import { audio } from "../../../shared/audio.js";

/* The fuse box: seat the fuse, throw the lever. */
export function FuseBox({ hasFuse, fuseIn, power, onInsert, onPower }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="fusebox">
      <div className="plate">
        <h3>MAIN SUPPLY</h3>
        <div className="clips">
          {[0, 1, 2].map((i) => i !== 1
            ? <div key={i} className="fuse live" />
            : <button key={i} className={`fuse ${fuseIn ? "live" : "empty"}`} data-drop="clip" aria-label={fuseIn ? "Fuse seated" : "Empty fuse clip"}
                onClick={() => { if (fuseIn) return; if (hasFuse) onInsert(); else { setMsg("The middle clip is empty. It needs a fuse."); audio.play("soft"); } }} />)}
        </div>
        <button className={`lever ${power ? "down" : ""}`} aria-label="Main lever"
          onClick={() => { if (!fuseIn) { setMsg("The lever moves, but nothing happens. A fuse is missing."); audio.play("lock"); } else onPower(); }}><i /></button>
        <p role="status">{msg}</p>
      </div>
    </div>
  );
}

/* Turning the camera over. */
export function CameraExam({ serial, hasUV, onSeen }) {
  const [under, setUnder] = useState(false);
  const [uv, setUv] = useState(false);
  return (
    <div className={`camexam ${uv ? "uvon" : ""}`}>
      <div className={`cam3d ${under ? "flip" : ""}`}>
        <div className="face front">
          <div className="viewfinder" /><div className="barrel"><i /></div><span className="knob a" /><span className="knob b" />
        </div>
        <div className="face back">
          <span className="serial">SN-{serial}</span>
          <div className="cardslot">CARD<br />— empty —</div>
          <div className="tripod" />
          {uv && <div className="prints"><i /><i /><i /></div>}
        </div>
      </div>
      <div className="camexam-actions">
        <button className="plain" onClick={() => { setUnder((u) => !u); audio.play("cabinet"); if (!under) onSeen(); }}>{under ? "Turn it upright" : "Turn it over"}</button>
        {hasUV && under && <button className="plain" onClick={() => { setUv((v) => !v); audio.play("soft"); }}>{uv ? "UV off" : "Shine UV"}</button>}
      </div>
      <p>{!under ? "Heavy, cold, still wound. Cameras usually carry their name underneath." : uv ? "Fingerprints, several hands. Too smeared to tell whose." : "A serial number. The card slot hangs open."}</p>
    </div>
  );
}
