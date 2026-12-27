import { useRef, useState } from "react";
import { audio } from "../../../shared/audio.js";
import { PastRoom } from "../components/LabBits.jsx";

const APPS = { files: ["Research", "🗀"], bin: ["Recycle Bin", "♺"], log: ["Activity Log", "≣"], cameras: ["Camera Archive", "◉"], device: ["This Machine", "▣"] };

const DOCS = {
  "welcome.txt": "Four places are to be made ready before the boat is sighted.\nDo not put names on anything until they have given them themselves.",
  "specimens.txt": "Specimens are returned to the same shelf, facing the same way.\nA thing that has been moved was moved by somebody.",
  "weather.txt": "Fog again. The lenses on the east side need wiping.\nThe one on the shelf is new. Nobody will notice it.",
};

const SIGNATURE = { jpg: "FF D8 FF E0", txt: "54 68 65 20", zip: "50 4B 03 04" };

export default function Computer({ c, saved, onSave, inv, onOpenCameras, onNote, onPrint, printed }) {
  const [wins, setWins] = useState(saved.wins || []);
  const [restored, setRestored] = useState(saved.restored || []);
  const [ext, setExt] = useState(saved.ext || "txt");
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const drag = useRef(null);
  const persist = (p) => onSave({ wins, restored, ext, ...p });
  const setAll = (next) => { setWins(next); persist({ wins: next }); };

  const open = (id) => {
    audio.play("key");
    if (id === "log") onNote("log");
    const found = wins.find((w) => w.id === id);
    const n = Object.keys(APPS).concat("view", "text").indexOf(id);
    setAll([...wins.filter((w) => w.id !== id), found || { id, x: 190 + (n % 4) * 62, y: 26 + (n % 4) * 30 }]);
  };
  const close = (id) => { audio.play("key"); setAll(wins.filter((w) => w.id !== id)); };
  const front = (id) => setAll([...wins.filter((w) => w.id !== id), wins.find((w) => w.id === id)]);

  const down = (e, w) => {
    const s = +e.currentTarget.closest(".fit").dataset.scale;
    drag.current = { id: w.id, x: e.clientX, y: e.clientY, wx: w.x, wy: w.y, s };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const x = Math.max(0, Math.min(640, d.wx + (e.clientX - d.x) / d.s));
    const y = Math.max(0, Math.min(360, d.wy + (e.clientY - d.y) / d.s));
    setWins((ws) => ws.map((w) => (w.id === d.id ? { ...w, x, y } : w)));
  };
  const up = () => { if (drag.current) persist({ wins }); drag.current = null; };

  const disguised = c.fileName.replace("txt", ext);
  const binFiles = [
    { name: c.fileName, shown: disguised, bytes: SIGNATURE.jpg, size: "184 KB", disguised: true },
    { name: "weather.txt", shown: "weather.txt", bytes: SIGNATURE.txt, size: "1 KB" },
  ];

  const restore = (name) => {
    const next = [...restored, name];
    setRestored(next); persist({ restored: next }); audio.play("disk");
  };
  const openFile = (f) => {
    setFile(f.name); setMsg("");
    open(f.disguised && ext === "jpg" ? "view" : "text");
  };
  const rename = (to) => {
    setExt(to); persist({ ext: to }); audio.play("key");
    if (to === "jpg") { setMsg("The viewer accepts it. Open the file."); audio.play("success"); }
    else setMsg(to === "txt" ? "" : "Still unreadable. That type doesn't match what's inside.");
  };

  const body = (id) => {
    if (id === "files") return <div className="list">{Object.keys(DOCS).filter((n) => n !== "weather.txt").map((n) => <button key={n} onClick={() => { setFile(n); open("text"); }}>🗎 {n}</button>)}</div>;
    if (id === "bin") return (
      <>
        <table><thead><tr><th>Deleted item</th><th>First bytes</th><th>Size</th><th /></tr></thead><tbody>
          {binFiles.map((f) => (
            <tr key={f.name}>
              <td>{f.shown}</td><td><code>{f.bytes}</code></td><td>{f.size}</td>
              <td>{restored.includes(f.name) ? <button onClick={() => openFile(f)}>Open</button> : <button onClick={() => restore(f.name)}>Restore</button>}</td>
            </tr>
          ))}
        </tbody></table>
        <p className="meta">Deleted today 06:40 by a remote session.</p>
        {restored.includes(c.fileName) && (
          <p>Rename {disguised} → {["txt", "zip", "jpg"].map((x) => <button key={x} aria-pressed={ext === x} onClick={() => rename(x)}>.{x}</button>)} {msg}</p>
        )}
      </>
    );
    if (id === "text") {
      const gibber = file === c.fileName;
      return <pre>{gibber ? "ÿØÿà··JFIF··`·`··ÿÛ·C····\n·%$#·'9=82<.342ÿÀ··­·Ï\n\nThis is not text. The name says .txt,\nbut the first bytes say something else." : DOCS[file] || ""}</pre>;
    }
    if (id === "view") return (
      <>
        <div className="viewer"><PastRoom moved={c.moved} partner={c.partner} /></div>
        <p className="meta">Taken yesterday 09:12 · Camera SN-{c.serial} · 1672 × 941</p>
        <button disabled={printed} onClick={onPrint}>{printed ? "Print is in your inventory" : "Print a copy to take into the room"}</button>
      </>
    );
    if (id === "log") return (
      <ul className="log">
        <li><time>Yesterday 09:12</time> Picture saved from camera SN-{c.serial}</li>
        <li><time>Yesterday {c.clock(c.dipAt)}</time> Supply: power dip</li>
        <li><time>Yesterday {c.clock(c.visitAt[c.right] + 2)}</time> Tag K-7 (cabinet key): no further movement</li>
        <li><time>Yesterday 18:06</time> Camera archive: card ejected by hand</li>
        <li><time>Today 06:40</time> Remote session: 2 items moved to bin</li>
      </ul>
    );
    if (id === "cameras") return (
      <>
        <p>CAM 1 · CAM 2 archive</p>
        <p className="meta">NO MEDIA — card ejected yesterday 18:06.</p>
        {inv.includes("card") || saved.cardIn ? <button className="big" onClick={onOpenCameras}>{saved.cardIn ? "Open recordings" : "Insert the memory card"}</button> : <p>The recordings left with the card.</p>}
      </>
    );
    return <pre>{`Station: 03\nClock source: internal, checked\nCameras registered: 2\nCameras answering: ${saved.cardIn ? "3 (?)" : "0"}\nOwner: —`}</pre>;
  };

  return (
    <div className="monitor">
      <div className="sticker"><b>FIRST BYTES</b>FF D8 FF → .jpg<br />50 4B 03 04 → .zip<br />25 50 44 46 → .pdf<br />52 49 46 46 → .wav</div>
      <div className="screen">
        <div className="icons">
          {Object.entries(APPS).map(([id, [label, g]]) => <button key={id} onClick={() => open(id)}><i>{g}</i>{label}</button>)}
        </div>
        {wins.map((w) => (
          <section key={w.id} className={`win ${w.id}`} style={{ left: w.x, top: w.y }} onPointerDown={() => wins.at(-1).id !== w.id && front(w.id)}>
            <header onPointerDown={(e) => down(e, w)} onPointerMove={move} onPointerUp={up}>
              <span>{w.id === "view" ? disguised : w.id === "text" ? file : APPS[w.id][0]}</span>
              <button aria-label="Close window" onPointerDown={(e) => e.stopPropagation()} onClick={() => close(w.id)}>×</button>
            </header>
            <div>{body(w.id)}</div>
          </section>
        ))}
        <div className="taskbar"><b>STATION 03</b><span>WORKING COPY · original sealed</span></div>
      </div>
    </div>
  );
}
