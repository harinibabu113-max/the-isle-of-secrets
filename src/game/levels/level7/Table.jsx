import Note from "./Note";
import { useState } from "react";
import { PUZZLES, WholeMap } from "./Puzzles";
import { Hints, useCheck } from "./Shared";
import s04 from "./assets/scan_04.webp";
import s09 from "./assets/scan_09.webp";
import s12 from "./assets/scan_12.webp";
import s17 from "./assets/scan_17.webp";
import s22 from "./assets/scan_22.webp";
import s31 from "./assets/scan_31.webp";

const IMG = { scan_04: s04, scan_09: s09, scan_12: s12, scan_17: s17, scan_22: s22, scan_31: s31 };
/* starting place on the table: left %, top %, tilt */
const SPOT = [[2, 4, -8], [21, 40, 6], [38, 6, -3], [55, 42, 9], [71, 3, -6], [3, 52, 4], [80, 46, -9], [22, 2, 5], [40, 50, -5], [60, 8, 3], [78, 20, 7], [12, 27, -4]];

export default function Table({ onSolved }) {
  const p = PUZZLES[1];
  const [items, setItems] = useState(() => p.records.map((r, i) => ({ ...r, x: SPOT[i][0], y: SPOT[i][1], tilt: SPOT[i][2], z: i })));
  const [open, setOpen] = useState(null);
  const [back, setBack] = useState(false);
  const [right, setRight] = useState("");
  const [left, setLeft] = useState("");
  const [ticket, setTicket] = useState("");
  const [joined, setJoined] = useState(false);
  const [drag, setDrag] = useState(null);
  const { wait, msg, check } = useCheck(1, () => setJoined(true));

  if (joined) return <section className="l7-card"><h2>The map is whole</h2><WholeMap /><button onClick={onSolved}>Continue</button></section>;

  const down = (e, it) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: it.id, sx: e.clientX, sy: e.clientY, x: it.x, y: it.y, moved: false }); setItems((a) => a.map((o) => o.id === it.id ? { ...o, z: Math.max(...a.map((q) => q.z)) + 1 } : o)); };
  const move = (e) => {
    if (!drag) return;
    const box = e.currentTarget.getBoundingClientRect(), dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    setItems((a) => a.map((o) => o.id === drag.id ? { ...o, x: Math.max(0, Math.min(85, drag.x + dx / box.width * 100)), y: Math.max(0, Math.min(70, drag.y + dy / box.height * 100)) } : o));
  };
  const look = (id) => { setOpen(id); setBack(false); };
  const item = open && p.records.find((r) => r.id === open);

  return <section className="l7-card">
    <div className="l7-stage-title"><span>STAGE 1 OF 3</span><h2>{p.title}</h2><p>Drag the evidence around the table. Tap anything to examine it, then lay the two trusted scans in the tray.</p></div>
    <Note stage={1} />
    <div className="l7-table" onPointerMove={move} onPointerUp={() => { if (drag && !drag.moved) look(drag.id); setDrag(null); }}>
      {items.map((it) => <button key={it.id} className={IMG[it.id] ? "l7-photo" : "l7-paper"} style={{ left: it.x + "%", top: it.y + "%", zIndex: it.z, rotate: it.tilt + "deg" }} onPointerDown={(e) => down(e, it)} onKeyDown={(e) => e.key === "Enter" && look(it.id)}>
        {IMG[it.id] ? <img src={IMG[it.id]} alt="" draggable="false" /> : null}<span>{it.label}</span>
      </button>)}
    </div>
    {item && <div className="l7-zoom" role="dialog">
      {IMG[open] && !back ? <img src={IMG[open]} alt={item.label} /> : <pre>{item.text}</pre>}
      <div className="l7-tool">
        {IMG[open] && <><button onClick={() => setBack(!back)}>Flip over</button><button onClick={() => { setRight(open); setOpen(null); }}>Tray: right half</button><button onClick={() => { setLeft(open); setOpen(null); }}>Tray: left half</button></>}
        <button onClick={() => setOpen(null)}>Close</button>
      </div>
    </div>}
    <div className="l7-tray">
      {[["Left half", left], ["Right half", right]].map(([n, id]) => <div key={n}>{id ? <img src={IMG[id]} alt={id} /> : null}<span>{n}: {id || "empty"}</span></div>)}
    </div>
    <div className="l7-tool">
      <select value={ticket} onChange={(e) => setTicket(e.target.value)}><option value="">Supporting ticket…</option><option>CT-3</option><option>CT-5</option></select>
      <button disabled={wait > 0 || !left || !right || !ticket} onClick={() => check(right + left + ticket)}>{wait ? `Locked ${wait}s` : "Join the halves"}</button><span role="status">{msg}</span>
    </div>
    <Hints stage={1} list={p.hints} />
  </section>;
}
