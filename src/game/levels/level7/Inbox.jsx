import Note from "./Note";
import { useEffect, useState } from "react";
import { PUZZLES, WholeMap } from "./Puzzles";
import { Hints, useCheck } from "./Shared";

const ROOMS = ["Director", "Laboratory", "Lobby", "Records", "Security", "Stairs", "Theatre"];
const ORDER = ["ref", "m2", "m4", "inc", "m1", "m5", "m3"];

export default function Inbox({ onSolved }) {
  const p = PUZZLES[3];
  const [count, setCount] = useState(1);
  const [open, setOpen] = useState(null);
  const [shown, setShown] = useState({});
  const [pick, setPick] = useState("");
  const [route, setRoute] = useState([]);
  const { wait, msg, check } = useCheck(3, onSolved, () => setRoute([]));
  useEffect(() => { if (count >= ORDER.length) return; const t = setTimeout(() => setCount(count + 1), 2600); return () => clearTimeout(t); }, [count]);

  const got = ORDER.slice(0, count).map((id) => p.records.find((r) => r.id === id));
  const item = got.find((r) => r.id === open);
  const lines = item ? item.text.split("\n\n")[0].split("\n") : [];
  const body = item?.text.split("\n\n")[1];
  const find = (s) => lines.find((l) => l.startsWith(s));
  const reveal = (k) => setShown({ ...shown, [open + k]: true });
  const [linkText, linkTo] = (find("Link") || "").replace("Link shows ", "").split(", opens ");

  return <section className="l7-card">
    <div className="l7-stage-title"><span>STAGE 3 OF 3</span><h2>{p.title}</h2><p>{p.text}</p></div>
    <Note stage={3} />
    <WholeMap />
    <div className="l7-mail">
      <ul>{[...got].reverse().map((r) => <li key={r.id}><button className={open === r.id ? "on" : ""} onClick={() => setOpen(r.id)}>{r.id === "inc" ? "⚠ " : "✉ "}{r.label}</button></li>)}
        {count < ORDER.length && <li className="l7-typing">Receiving<i>.</i><i>.</i><i>.</i></li>}</ul>
      <article>
        {!item ? <p>Select a message.</p> : !body ? <p className="l7-pre">{item.text}</p> : <>
          <p><b>{find("From")?.replace(/ <.*>/, "")}</b> · {find("Date")?.slice(6)}</p>
          <button onClick={() => reveal("h")}>Show sender details</button>
          {shown[open + "h"] && <p className="l7-pre">{lines.filter((l) => !/^(Link|Attachment|Date)/.test(l)).join("\n")}</p>}
          <p className="l7-pre">{body}</p>
          {linkText && <p><button onClick={() => reveal("l")}>{linkText}</button> {shown[open + "l"] && <small>→ {linkTo}</small>}</p>}
          {find("Attachment") && <p><button onClick={() => reveal("a")}>📎 {find("Attachment").slice(12).split(" (")[0]}</button> {shown[open + "a"] && <small>{find("Attachment").match(/\((.*)\)/)?.[1]}</small>}</p>}
        </>}
      </article>
    </div>
    <p><b>Approved route:</b> {route.join(" → ") || "tap rooms in walking order"}</p>
    <div className="l7-tool">{ROOMS.map((r) => <button key={r} aria-pressed={route.includes(r)} style={route.includes(r) ? { opacity: 0.5 } : null} onClick={() => setRoute(route.includes(r) ? route.filter((x) => x !== r) : [...route, r])}>{r}</button>)}<button onClick={() => setRoute(route.slice(0, -1))}>Undo</button></div>
    <div className="l7-tool">
      <select value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Trusted message…</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Message {n}</option>)}</select>
      <button disabled={wait > 0 || !pick || route.length < 2} onClick={() => check(pick + route.join(""))}>{wait ? `Locked ${wait}s` : "Open the route"}</button><span role="status">{msg}</span>
    </div>
    <Hints stage={3} list={p.hints} />
  </section>;
}
