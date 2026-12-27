import { useState } from "react";
import { audio } from "../../../shared/audio.js";
import { useLater } from "../../../shared/hooks.js";
import { NOTCH } from "../data/case.jsx";

const SHAPES = ["▲", "●", "■", "◆"];
const Edge = ({ code, side }) => <span className={`edge ${side}`}>{code.map((v, i) => <i key={i} style={{ color: NOTCH[v] }}>{SHAPES[v]}</i>)}</span>;

/* Reassemble the print job: notches must meet, and every piece must come from a machine you trust. */
export default function Tape({ c, saved, onSave, onDone }) {
  const [slots, setSlots] = useState(saved.slots || Array(6).fill(null));
  const [held, setHeld] = useState(null);
  const [msg, setMsg] = useState("Tap a strip, then a space. The notches on touching edges must be identical.");
  const [wait, setWait] = useState(false);
  const later = useLater();
  const byKey = (k) => c.tray.find((f) => f.key === k);
  const update = (next) => { setSlots(next); onSave({ slots: next }); };
  const place = (i) => {
    if (held) {
      const next = slots.map((s) => (s === held ? null : s));
      next[i] = held; update(next); setHeld(null); audio.play("printer");
    } else if (slots[i]) { const next = [...slots]; setHeld(next[i]); next[i] = null; update(next); audio.play("soft"); }
  };
  function feed() {
    if (slots.every((k, i) => k === c.frags[i].key)) { setMsg("The reader accepts all six."); audio.play("success"); later(onDone, 1200); return; }
    const forged = slots.includes("fx");
    setMsg(forged ? "The reader chokes. One of these pieces was never sent by our receiver." : "The reader jams. Somewhere two touching edges don't agree.");
    audio.play("error"); setWait(true); later(() => setWait(false), 2500);
  }
  const strip = (f) => (
    <div className="strip">
      <Edge code={f.left} side="l" />
      <div className="noise-data">{f.from}</div>
      <Edge code={f.right} side="r" />
    </div>
  );
  return (
    <div className="tape">
      <div className="reader">
        <div className="cap-end">START<Edge code={c.frags[0].left} side="r" /></div>
        {slots.map((k, i) => (
          <button key={i} className="hole" onClick={() => place(i)} aria-label={`Tape position ${i + 1}`}>{k ? strip(byKey(k)) : i + 1}</button>
        ))}
        <div className="cap-end"><Edge code={c.frags[5].right} side="l" />END</div>
      </div>
      <div className="tray">
        {c.tray.filter((f) => !slots.includes(f.key)).map((f) => (
          <button key={f.key} className={held === f.key ? "held" : ""} onClick={() => { setHeld(held === f.key ? null : f.key); audio.play("click"); }} aria-label={`Strip from ${f.from}`}>{strip(f)}</button>
        ))}
      </div>
      <footer>
        <p role="status">{msg}</p>
        <button className="plain main" disabled={slots.includes(null) || wait} onClick={feed}>Feed the reader</button>
      </footer>
    </div>
  );
}
