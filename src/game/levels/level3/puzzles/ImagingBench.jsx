import { useState } from "react";
import { audio } from "../../../shared/audio.js";
import { rng } from "../../../shared/util.js";
import { useLater } from "../../../shared/hooks.js";

const DEVICES = [
  { id: "orig", name: "Original disk", sub: "the only copy that exists", x: 40, y: 80, ports: [["orig.out", "DATA", 230, 90]] },
  { id: "block", name: "Write blocker", sub: "lets reads through, stops writes", x: 340, y: 300, ports: [["block.in", "FROM EVIDENCE", -10, 90], ["block.out", "TO COMPUTER", 230, 90]] },
  { id: "pc", name: "Workstation", sub: "writes to whatever it can", x: 640, y: 80, ports: [["pc.src", "READ SOURCE", -10, 90], ["pc.dst", "WRITE COPY", 230, 90]] },
  { id: "blank", name: "Blank disk", sub: "from the forensic case", x: 940, y: 300, ports: [["blank.in", "DATA", -10, 90]] },
];
const PORT = {};
DEVICES.forEach((d) => d.ports.forEach(([id, label, dx, dy]) => { PORT[id] = { x: d.x + dx, y: d.y + dy, label }; }));
const WANT = [["orig.out", "block.in"], ["block.out", "pc.src"], ["pc.dst", "blank.in"]];
const GLYPHS = ["▲", "●", "■", "◆", "✚", "◐"];

const has = (wires, a, b) => wires.some((w) => w.includes(a) && w.includes(b));

/* A picture of a hash: any change to the data changes the whole pattern. */
export function Sigil({ seed, label }) {
  const r = rng(seed, 11);
  const cells = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (r() > 0.45) cells.push([x, y], [4 - x, y]);
  const hue = Math.floor(r() * 360);
  return (
    <figure className="sigil">
      <svg viewBox="0 0 5 5" aria-label={`${label} fingerprint`}>{cells.map(([x, y], i) => <rect key={i} x={x} y={y} width="1.02" height="1.02" fill={`hsl(${hue} 65% 62%)`} />)}</svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export default function ImagingBench({ seed, badBlock, saved, onSave, onStrike, onDone }) {
  const [wires, setWires] = useState(saved.wires || []);
  const [step, setStep] = useState(saved.step || "wire"); // wire → hashed → copying → compare → verified
  const [from, setFrom] = useState(null);
  const [alarm, setAlarm] = useState(false);
  const [progress, setProgress] = useState(step === "compare" || step === "verified" ? 48 : 0);
  const [msg, setMsg] = useState("Connect the equipment. Tap one socket, then another.");
  const later = useLater();

  const r = rng(seed, 7);
  const blocks = Array.from({ length: 48 }, () => [Math.floor(r() * 6), Math.floor(r() * 5)]);
  const wrongGlyph = (blocks[badBlock][0] + 1 + (seed % 5)) % 6;
  const keep = (next) => onSave({ wires, step, ...next });
  const ready = WANT.every(([a, b]) => has(wires, a, b));

  function socket(id) {
    if (step !== "wire") return;
    audio.play("lock");
    const existing = wires.find((w) => w.includes(id));
    if (existing) { const next = wires.filter((w) => w !== existing); setWires(next); keep({ wires: next }); setFrom(null); setMsg("Cable removed."); return; }
    if (!from) { setFrom(id); setMsg("Now choose where the other end goes."); return; }
    if (from === id || from.split(".")[0] === id.split(".")[0]) { setFrom(null); setMsg("A cable needs two different devices."); return; }
    const wire = [from, id];
    setFrom(null);
    if (has([wire], "orig.out", "pc.src") || has([wire], "orig.out", "pc.dst")) {
      setAlarm(true); audio.play("alarm"); onStrike();
      setMsg("STOP. The computer began writing to the original the moment it saw it. Pulled it out in time — barely. Protect it first.");
      later(() => setAlarm(false), 1800);
      return;
    }
    const next = [...wires, wire];
    setWires(next); keep({ wires: next });
    setMsg(WANT.every(([a, b]) => has(next, a, b)) ? "Connected. Take a fingerprint of the original before copying." : next.length >= 3 ? "Something is in the wrong socket. Tap a socket to unplug it." : "Cable seated.");
  }

  function fingerprint() { setStep("hashed"); keep({ step: "hashed" }); audio.play("disk"); setMsg("That pattern is the original's fingerprint. A true copy will produce exactly the same one."); }

  function copy() {
    setStep("copying"); setMsg("Imaging sector by sector…");
    let i = 0;
    const tick = () => {
      i += 2; setProgress(i); if (i % 8 === 0) audio.play("disk");
      if (i < 48) later(tick, 90);
      else { setStep("compare"); keep({ step: "compare" }); audio.play("error"); setMsg("The fingerprints do NOT match. One block was misread. Find it on the two maps and select it on the copy."); }
    };
    later(tick, 90);
  }

  function reread(i) {
    if (step !== "compare") return;
    if (i !== badBlock) { audio.play("soft"); setMsg("That block is identical on both. Compare shape and shade, row by row."); return; }
    setStep("verified"); keep({ step: "verified" }); audio.play("success");
    setMsg("Block re-read. The two fingerprints are now identical: this copy can be trusted.");
  }

  const map = (copySide) => (
    <div className={`sectors ${copySide ? "copy" : ""}`}>
      {blocks.map(([g, s], i) => {
        const bad = copySide && i === badBlock && step !== "verified";
        const filled = !copySide || i < progress;
        const glyph = <span className={`s${s}`}>{filled ? GLYPHS[bad && step !== "copying" ? wrongGlyph : g] : ""}</span>;
        return copySide
          ? <button key={i} onClick={() => reread(i)} aria-label={`Copy block ${i + 1}`}>{glyph}</button>
          : <div key={i}>{glyph}</div>;
      })}
    </div>
  );

  const mapping = step === "copying" || step === "compare" || step === "verified";
  return (
    <div className={`bench ${alarm ? "alarm" : ""}`}>
      {!mapping ? (
        <>
          <svg className="wires" viewBox="0 0 1200 700">
            {wires.map(([a, b]) => <path key={a + b} d={`M${PORT[a].x} ${PORT[a].y} C${(PORT[a].x + PORT[b].x) / 2} ${PORT[a].y + 130}, ${(PORT[a].x + PORT[b].x) / 2} ${PORT[b].y + 130}, ${PORT[b].x} ${PORT[b].y}`} />)}
          </svg>
          {DEVICES.map((d) => (
            <div key={d.id} className={`device ${d.id}`} style={{ left: d.x, top: d.y }}>
              <b>{d.name}</b><small>{d.sub}</small><i className="art" />
              {d.ports.map(([id, label, dx, dy]) => (
                <button key={id} className={`socket ${from === id ? "from" : ""} ${wires.some((w) => w.includes(id)) ? "used" : ""}`}
                  style={{ left: dx - 24, top: dy - 24 }} onClick={() => socket(id)} aria-label={`${d.name}: ${label}`}><span>{label}</span></button>
              ))}
            </div>
          ))}
        </>
      ) : (
        <div className="maps">
          <div><h3>Original (read only)</h3>{map(false)}<Sigil seed={seed} label="Original" /></div>
          <div><h3>Working copy</h3>{map(true)}
            {step === "copying" ? <figure className="sigil pending"><div>{Math.round((progress / 48) * 100)}%</div><figcaption>Imaging</figcaption></figure>
              : <Sigil seed={step === "verified" ? seed : seed + 991} label="Copy" />}
          </div>
        </div>
      )}
      <footer>
        <p role="status">{msg}</p>
        {step === "wire" && ready && <button className="plain main" onClick={fingerprint}>Fingerprint the original</button>}
        {step === "hashed" && <><Sigil seed={seed} label="Original" /><button className="plain main" onClick={copy}>Create working copy</button></>}
        {step === "verified" && <button className="plain main" onClick={onDone}>Seal the original and open the copy</button>}
      </footer>
    </div>
  );
}
