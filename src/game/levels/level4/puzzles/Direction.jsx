import { useEffect, useState } from "react";
import island from "../../../landing/assets/island-map.png";
import { audio } from "../../../shared/audio.js";
import { useLater } from "../../../shared/hooks.js";
import { STATIONS, TARGET, bearing } from "../data/case.jsx";

/* Tune, turn two antennas until each is loudest, and pin where the bearings cross. */
export default function Direction({ freq, saved, onSave, onDone }) {
  const [tune, setTune] = useState(saved.tune || 1400);
  const [station, setStation] = useState("mast");
  const [angle, setAngle] = useState(saved.angle || { mast: 250, lab: 320 });
  const [locked, setLocked] = useState(saved.locked || {});
  const [msg, setMsg] = useState("");
  const [pin, setPin] = useState(null);
  const later = useLater();
  const target = Math.round(+freq * 10);
  const tuned = tune === target;
  const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const want = bearing(STATIONS[station], TARGET);
  const strength = tuned ? Math.max(4, Math.round(100 - diff(angle[station], want) * 1.6)) : Math.max(3, 22 - Math.abs(tune - target));
  const both = locked.mast && locked.lab;
  const keep = (p) => onSave({ tune, angle, locked, ...p });

  useEffect(() => {
    if (both) return undefined;
    const id = setInterval(() => audio.blip(220 + strength * 7, 0.015 + strength / 1600), 620);
    return () => clearInterval(id);
  }, [strength, both]);

  const ray = (k) => {
    const a = (angle[k] * Math.PI) / 180, s = STATIONS[k];
    return `M${s.x} ${s.y}L${s.x + Math.sin(a) * 1100} ${s.y - Math.cos(a) * 1100}`;
  };
  function lock() {
    if (!tuned) { setMsg("Only hiss. Tune the receiver first."); audio.play("static"); return; }
    if (strength < 92) { setMsg("The signal can still get louder."); audio.play("soft"); return; }
    const next = { ...locked, [station]: true };
    const a = { ...angle, [station]: Math.round(want) };
    setLocked(next); setAngle(a); keep({ locked: next, angle: a }); audio.play("success");
    const other = station === "mast" ? "lab" : "mast";
    if (!next[other]) { setStation(other); setMsg("One line. It could be anywhere along it. Now the other station."); }
    else setMsg("Two lines. Put the pin where they are sending from.");
  }
  function place(e) {
    if (!both || pin) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = { x: ((e.clientX - r.left) / r.width) * 1672, y: ((e.clientY - r.top) / r.height) * 941 };
    if (Math.hypot(p.x - TARGET.x, p.y - TARGET.y) > 85) { setMsg("The two lines don't meet there."); audio.play("error"); return; }
    setPin(TARGET); setMsg("The walled compound. The restricted territory."); audio.play("sting"); later(onDone, 2200);
  }
  return (
    <div className="df">
      <div className="df-map" onClick={place}>
        <img src={island} alt="Island map" />
        <svg viewBox="0 0 1672 941">
          {Object.keys(STATIONS).map((k) => (locked[k] || (tuned && station === k)) && <path key={k} d={ray(k)} className={locked[k] ? "locked" : ""} />)}
          {Object.entries(STATIONS).map(([k, s]) => <g key={k}><circle cx={s.x} cy={s.y} r="16" className={station === k ? "on" : ""} /><text x={s.x} y={s.y + 46}>{s.name}</text></g>)}
          {pin && <g className="pin"><circle cx={pin.x} cy={pin.y} r="24" /><circle cx={pin.x} cy={pin.y} r="60" /></g>}
        </svg>
      </div>
      <div className="df-set">
        <label>Receiver <b>{(tune / 10).toFixed(1)} MHz</b>
          <input type="range" min="1400" max="1550" value={tune} disabled={both} onChange={(e) => { setTune(+e.target.value); keep({ tune: +e.target.value }); }} aria-label="Frequency" />
        </label>
        <div className="fine">
          <button className="plain" disabled={both} onClick={() => { setTune(tune - 1); keep({ tune: tune - 1 }); }} aria-label="Frequency down">−0.1</button>
          <button className="plain" disabled={both} onClick={() => { setTune(tune + 1); keep({ tune: tune + 1 }); }} aria-label="Frequency up">+0.1</button>
        </div>
        <div className="stations">
          {Object.entries(STATIONS).map(([k, s]) => <button key={k} className="plain" aria-pressed={station === k} onClick={() => setStation(k)}>{s.name}{locked[k] ? " ✓" : ""}</button>)}
        </div>
        <label>Antenna <b>{Math.round(angle[station])}°</b>
          <input type="range" min="0" max="359" value={Math.round(angle[station])} disabled={locked[station]} onChange={(e) => { const a = { ...angle, [station]: +e.target.value }; setAngle(a); keep({ angle: a }); }} aria-label="Antenna bearing" />
        </label>
        <div className="meter" role="meter" aria-label="Signal strength" aria-valuenow={strength} aria-valuemin="0" aria-valuemax="100"><i style={{ width: `${strength}%` }} /><span>signal {strength}</span></div>
        <button className="plain main" disabled={!!locked[station]} onClick={lock}>Lock this bearing</button>
        <p role="status">{msg || "The photographs carried their own carrier number."}</p>
      </div>
    </div>
  );
}
