import { useEffect, useState } from "react";
import { audio } from "../../../shared/audio.js";
import { useLater } from "../../../shared/hooks.js";

const NODES = {
  radio: { x: 90, y: 230, label: "RADIO" }, terminal: { x: 340, y: 70, label: "TERMINAL" },
  printer: { x: 600, y: 230, label: "PRINTER" }, monitors: { x: 340, y: 390, label: "MONITOR" },
  rogue: { x: 620, y: 420, label: "MONITOR" },
};
const CYCLE = [
  ["radio", "printer", "IMAGE PART"],
  ["terminal", "monitors", "CLOCK TICK"],
  ["rogue", "printer", "DELETE PART"],
  ["radio", "printer", "IMAGE PART"],
  ["monitors", "terminal", "SCREEN OK"],
  ["printer", "terminal", "PAPER READY"],
  ["rogue", "printer", "DELETE PART"],
];

/* A live picture of the network. Pause it, open a message, then write one block rule. */
export default function Traffic({ c, contained, onContain }) {
  const [tick, setTick] = useState(5);
  const [running, setRunning] = useState(true);
  const [open, setOpen] = useState(null);
  const [field, setField] = useState("");
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("Watch. Pause when something looks wrong, and open a message to read it.");
  const [wait, setWait] = useState(false);
  const later = useLater();

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), 1100);
    return () => clearInterval(id);
  }, [running]);

  const packet = (n) => {
    const [from, to, type] = CYCLE[n % CYCLE.length];
    return { n, from, to, type };
  };
  const recent = Array.from({ length: 7 }, (_, i) => tick - i).filter((n) => n >= 0).map(packet)
    .filter((p) => !(contained && p.from === "rogue"));
  const inspect = (p) => { setRunning(false); setOpen(p); audio.play("key"); };
  const values = field === "hw" ? [c.hw.radio, c.hw.terminal, c.hw.printer, c.hw.monitors, c.hw.rogue].sort()
    : field === "name" ? ["RADIO", "TERMINAL", "PRINTER", "MONITOR"]
    : field === "dest" ? ["PRINTER", "TERMINAL", "MONITOR"] : [];

  function apply() {
    let fail;
    if (field === "hw" && value === c.hw.rogue) {
      setMsg("The deletions stop. The picture stops losing pieces."); audio.play("success"); later(onContain, 1600); return;
    }
    if (field === "name") fail = value === "MONITOR" ? "Our real screens went black too. Two machines share that name, so a name can't tell them apart." : "That stops a machine we need, and the deletions continue.";
    else if (field === "dest") fail = value === "PRINTER" ? "Now nothing reaches the printer, including the picture we're trying to save." : "The deletions aren't going there.";
    else fail = "That's one of our own machines. The deletions continue.";
    setMsg(`${fail} Rule withdrawn.`); audio.play("error"); setWait(true); later(() => setWait(false), 3500);
  }

  return (
    <div className="traffic">
      <div className="netmap">
        <svg viewBox="0 0 700 480">
          {["radio", "terminal", "monitors", "rogue"].map((k) => <path key={k} className={`link ${k}`} d={`M${NODES[k].x} ${NODES[k].y}L${NODES.printer.x} ${NODES.printer.y}`} />)}
          <path className="link" d={`M${NODES.terminal.x} ${NODES.terminal.y}L${NODES.monitors.x} ${NODES.monitors.y}`} />
          {Object.entries(NODES).map(([k, n]) => (
            <g key={k} className={`node ${k} ${contained && k === "rogue" ? "cut" : ""}`} transform={`translate(${n.x} ${n.y})`}>
              <rect x="-62" y="-30" width="124" height="60" rx="8" /><text y="7">{n.label}</text>
            </g>
          ))}
        </svg>
        {running && recent.slice(0, 2).map((p) => (
          <button key={p.n} className={`dot ${p.type.startsWith("DELETE") ? "del" : ""}`} aria-label={`Open message ${p.type}`}
            style={{ "--x0": `${NODES[p.from].x}px`, "--y0": `${NODES[p.from].y}px`, "--x1": `${NODES[p.to].x}px`, "--y1": `${NODES[p.to].y}px` }}
            onClick={() => inspect(p)} />
        ))}
      </div>
      <div className="wire-log">
        <button className="plain" onClick={() => setRunning((r) => !r)}>{running ? "❚❚ Pause traffic" : "▶︎ Resume"}</button>
        {recent.map((p) => (
          <button key={p.n} className={`row ${p.type.startsWith("DELETE") ? "del" : ""}`} aria-pressed={open?.n === p.n} onClick={() => inspect(p)}>
            <span>{NODES[p.from].label}</span><span>→ {NODES[p.to].label}</span><b>{p.type}</b>
          </button>
        ))}
      </div>
      <div className="inspect">
        {open ? <><b>{open.type}</b><span>From name: {NODES[open.from].label}</span><span>From hardware: {c.hw[open.from]}</span><span>To: {NODES[open.to].label}</span></> : <span>No message opened.</span>}
      </div>
      <div className="rule">
        <b>BLOCK</b> messages where
        <select value={field} onChange={(e) => { setField(e.target.value); setValue(""); }} aria-label="Rule field">
          <option value="">choose…</option><option value="name">sender name is</option><option value="hw">sender hardware is</option><option value="dest">destination is</option>
        </select>
        <select value={value} onChange={(e) => setValue(e.target.value)} disabled={!field} aria-label="Rule value">
          <option value="">…</option>{values.map((v) => <option key={v}>{v}</option>)}
        </select>
        <button className="plain main" disabled={!value || wait || contained} onClick={apply}>Apply rule</button>
        <p role="status">{contained ? "Rule active. The intruder is shut out." : msg}</p>
      </div>
    </div>
  );
}
