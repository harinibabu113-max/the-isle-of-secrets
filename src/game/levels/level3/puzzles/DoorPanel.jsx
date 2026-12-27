import { useState } from "react";
import { audio } from "../../../shared/audio.js";
import { useLater } from "../../../shared/hooks.js";
import { EVENTS, TRUE_ORDER } from "../data/case.jsx";

const ART = { photo: "▧", key: "⚿", card: "▤", erase: "♺", watch: "◉" };

/* The final lock: put the day back in the order the evidence proves. */
export default function DoorPanel({ order, saved, onSave, onWrong, onOpen }) {
  const [slots, setSlots] = useState(saved.slots || [null, null, null, null, null]);
  const [held, setHeld] = useState(null);
  const [state, setState] = useState("idle");
  const [wait, setWait] = useState(false);
  const later = useLater();
  const update = (next) => { setSlots(next); onSave({ ...saved, slots: next }); setState("idle"); };
  const put = (i, id) => {
    const next = slots.map((s) => (s === id ? null : s));
    next[i] = id; update(next); setHeld(null); audio.play("lock");
  };
  const tapSlot = (i) => {
    if (held) return put(i, held);
    if (slots[i]) { const next = [...slots]; next[i] = null; update(next); audio.play("soft"); }
    return undefined;
  };
  function submit() {
    if (slots.every((s, i) => s === TRUE_ORDER[i])) { setState("right"); audio.play("success"); later(onOpen, 1400); return; }
    const n = (saved.wrong || 0) + 1;
    onSave({ ...saved, slots, wrong: n }); onWrong();
    setState("wrong"); setWait(true); audio.play("alarm");
    later(() => setWait(false), Math.min(8000, 2000 * n));
  }
  const card = (id) => (
    <button key={id} className={`ecard ${held === id ? "held" : ""}`} draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
      onClick={(e) => { e.stopPropagation(); const at = slots.indexOf(id); if (held && at >= 0) put(at, held); else setHeld(held === id ? null : id); audio.play("soft"); }}>
      <i>{ART[id]}</i>{EVENTS[id]}
    </button>
  );
  return (
    <div className={`doorpanel ${state}`}>
      <div className="lamp" />
      <h3>What happened here?</h3>
      <p>Set the record from earliest to latest.</p>
      <div className="slots">
        {slots.map((s, i) => (
          <div key={i} className="slot" role="button" tabIndex="0" aria-label={`Position ${i + 1}`}
            onClick={() => tapSlot(i)} onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && tapSlot(i)}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData("text/plain"); if (EVENTS[id]) put(i, id); }}>
            <b>{i + 1}</b>{s && card(s)}
          </div>
        ))}
      </div>
      <div className="pool">{order.filter((id) => !slots.includes(id)).map(card)}</div>
      <button className="plain main" disabled={slots.includes(null) || wait} onClick={submit}>{wait ? "Lock resetting…" : "Commit the record"}</button>
      <p role="status">{state === "wrong" ? "Rejected. At least one event is not where the evidence puts it. Check the times in your journal." : state === "right" ? "Accepted." : "Tap a card, then a position."}</p>
    </div>
  );
}
