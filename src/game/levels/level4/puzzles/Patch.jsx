import { useEffect, useState } from "react";
import { audio } from "../../../shared/audio.js";
import { useLater } from "../../../shared/hooks.js";

const portX = (n) => 170 + (n - 1) * 172;
const COLOURS = ["#b8463a", "#3f7fae", "#c49a2c", "#4c9a68", "#9a6ab8"];

/* The patch bay: cables carry only a hardware number. */
export default function Patch({ c, saved, onSave, onRogue, onDone }) {
  const [plugs, setPlugs] = useState(saved.plugs || {});
  const [held, setHeld] = useState(null);
  const [msg, setMsg] = useState("Tap a plug, then a port. Tap a used port to pull the cable out.");
  const [alarm, setAlarm] = useState(false);
  const later = useLater();
  const solved = Object.keys(plugs).length === 4 && Object.entries(plugs).every(([d, n]) => c.port[d] === n);

  /* Watching the state (not the last click) means closing the rack early cannot strand the puzzle. */
  useEffect(() => {
    if (!solved) return undefined;
    const id = setTimeout(onDone, 1500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when solved
  }, [solved]);

  const apply = (next) => { setPlugs(next); onSave({ plugs: next }); };
  function port(n) {
    const there = Object.keys(plugs).find((k) => plugs[k] === n);
    if (!held) {
      if (there) { const next = { ...plugs }; delete next[there]; apply(next); audio.play("lock"); setMsg("Unplugged."); }
      return;
    }
    if (held === "rogue") {
      setHeld(null); setAlarm(true); audio.play("alarm"); onRogue();
      setMsg("Every screen woke at once, showing our own faces. Pulled it out. That cable belongs to nothing we can name.");
      later(() => setAlarm(false), 2200);
      return;
    }
    const next = { ...plugs };
    if (there) delete next[there];
    next[held] = n; apply(next); setHeld(null); audio.play("lock");
    if (Object.keys(next).length === 4 && Object.entries(next).every(([d, p]) => c.port[d] === p)) {
      setMsg("Four green lights. The network is breathing again."); audio.play("success");
    } else setMsg(c.port[held] === n ? "Green. The link holds." : "Amber. The port answers, but not to that machine.");
  }
  return (
    <div className={`patch-bay ${alarm ? "alarm" : ""}`}>
      <svg viewBox="0 0 1200 700">
        {c.cables.map((d, i) => {
          const x0 = 180 + i * 210;
          const p = plugs[d];
          return p ? <path key={d} d={`M${x0} 590 C${x0} 370 ${portX(p)} 470 ${portX(p)} 250`} stroke={COLOURS[i]} /> : <path key={d} d={`M${x0} 700 V575`} stroke={COLOURS[i]} />;
        })}
      </svg>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const d = Object.keys(plugs).find((k) => plugs[k] === n);
        return (
          <button key={n} className="jack" style={{ left: portX(n) - 52 }} onClick={() => port(n)} aria-label={`Port ${n}${d ? ", in use" : ""}`}>
            <b>PORT {n}</b><i /><em className={d ? (c.port[d] === n ? "green" : "amber") : ""} />
          </button>
        );
      })}
      {c.cables.map((d, i) => (
        <button key={d} className={`plug ${held === d ? "held" : ""} ${plugs[d] ? "used" : ""}`} style={{ left: 110 + i * 210, borderColor: COLOURS[i] }}
          onClick={() => {
            audio.play("click");
            if (plugs[d]) { const next = { ...plugs }; delete next[d]; apply(next); setHeld(d); } else setHeld(held === d ? null : d);
          }}>
          <small>tag</small>{c.hw[d]}
        </button>
      ))}
      <p role="status">{msg}</p>
    </div>
  );
}
