import * as cloud from "../../landing/expedition.js";
import { useCallback, useEffect, useRef, useState } from "react";
import "./Level8.css";
import { check } from "./check";
import Ending from "./Ending";
import ethan from "./assets/ethan.webp";
import lara from "./assets/lara.webp";
import liam from "./assets/liam.webp";
import a1 from "./assets/a1.webp"; import a2 from "./assets/a2.webp"; import a3 from "./assets/a3.webp"; import a4 from "./assets/a4.webp"; import a5 from "./assets/a5.webp"; import a6 from "./assets/a6.webp"; import a7 from "./assets/a7.webp";
import c1 from "./assets/c1.webp"; import c2 from "./assets/c2.webp"; import c3 from "./assets/c3.webp"; import c4 from "./assets/c4.webp"; import c5 from "./assets/c5.webp";
import r1 from "./assets/r1.webp"; import r2 from "./assets/r2.webp"; import r3 from "./assets/r3.webp"; import r4 from "./assets/r4.webp";
import e1 from "./assets/e1.webp"; import e2 from "./assets/e2.webp"; import e3 from "./assets/e3.webp"; import e4e from "./assets/e4_ethan.webp"; import e4l from "./assets/e4_lara.webp"; import e5 from "./assets/e5.webp"; import e6 from "./assets/e6.webp"; import e7 from "./assets/e7.webp"; import e8 from "./assets/e8.webp"; import e9 from "./assets/e9.webp"; import e10 from "./assets/e10.webp"; import e11 from "./assets/e11.webp";

/* "ME" is replaced by the chosen protagonist */
const TALK = {
  open: [["Liam", "This must be it. We've followed every clue, crossed the entire island, and somehow ended up here."], ["ME", "But why would a hospital have a room like this? What exactly were they hiding?"], ["Liam", "I don't know. But look at this terminal. It seems to contain archived hospital records."], ["ME", "Then let's find out what happened here. Arthur's name has appeared too many times for this to be a coincidence."], ["Liam", "You're right. Maybe these records will finally tell us who he really was."]],
  mid1: [["Liam", "Wait... Arthur was a senior doctor here?"], ["ME", "But why was he involved in the expedition?"], ["Liam", "Are you sure that you didn't see anything else related"], ["ME", "These records don't seem to tell the complete story. Look at this personnel file."], ["Liam", "Somebody has altered these records. We need to find out which version is genuine."]],
  mid2: [["Liam", "So this is the original record. Someone deliberately changed the hospital's files."], ["ME", "But why would someone go to such lengths to hide one person's identity?"], ["Liam", "There's something strange here. The door's authentication system isn't asking for Arthur's details."], ["ME", "Then whose identity is it waiting for?"]],
  pre: [["ME", "I don't know... but everything we've discovered seems to lead back to me."], ["Liam", "Think about all the clues we've collected. The recordings, the photographs, the hospital records... maybe they were never just clues about Arthur."], ["ME", "Maybe they were clues about me all along."]],
};
const NEXT = { open: "p1", mid1: "p2", mid2: "p3", pre: "auth" };
const HINTS = {
  1: ["One paper names a person, but never a number.", "A number can change hands, and a rule book can be replaced.", "Follow the key, then use only what was in force that year."],
  2: ["Two cards can both be real and only one still valid.", "Integrity depends on who sealed the record, and when.", "Settle which index to trust, then look for a signed replacement."],
  3: ["Sometimes, the smallest details are the ones worth remembering.", "Some details only make sense when viewed from a different perspective.", "Perhaps,the digits are telling you more than their values."],
};

function useLock() {
  const [fails, setFails] = useState(0), [wait, setWait] = useState(0);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  return { fails, wait, fail: () => { setFails(fails + 1); setWait(Math.min(5 * (fails + 1), 45)); } };
}
function Hints({ n }) {
  const [k, setK] = useState(0);
  return <div className="l8-hint"><button disabled={k === 3} onClick={() => {setK(k + 1);cloud.hint(8,n,k+1)}}>Hint {k}/3</button>{HINTS[n].slice(0, k).map((h) => <p key={h}>{h}</p>)}</div>;
}
function Desk({ items }) {
  const [zoom, setZoom] = useState(null);
  const [top, setTop] = useState([]);
  const [pos, setPos] = useState({});
  const [drag, setDrag] = useState(null);
  return <>
    <div className="l8-desk" onPointerMove={(e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true; setPos({ ...pos, [drag.id]: [drag.from[0] + dx, drag.from[1] + dy] }); }} onPointerUp={() => setDrag(null)}>
      {items.map(([id, src], i) => <button key={id} style={{ translate: (pos[id] || [0, 0]).map((v) => v + "px").join(" "), rotate: ((i * 37) % 11) - 5 + "deg", zIndex: top.indexOf(id) + 2 }}
        onPointerDown={(e) => { setDrag({ id, x: e.clientX, y: e.clientY, from: pos[id] || [0, 0] }); setTop([...top.filter((t) => t !== id), id]); }}
        onClick={() => { const d = pos[id]; if (!d || drag === null || !drag.moved) setZoom([id, src]); }}><img src={src} alt={"Evidence " + (i + 1)} draggable="false" /></button>)}
    </div>
    {zoom && <div className="l8-zoom" role="dialog" onClick={() => setZoom(null)}><img src={zoom[1]} alt="Enlarged evidence" /><button>Close</button></div>}
  </>;
}
const Select = ({ label, value, set, options }) => <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}><option value="">{label}…</option>{options.map(([v, t]) => <option key={v} value={v}>{t || v}</option>)}</select>;

function Records({ n, onPass }) {
  const [a, setA] = useState(""), [b, setB] = useState(""), [c, setC] = useState(""), [msg, setMsg] = useState("");
  const lock = useLock();
  const one = n === 1;
  const same = (l) => l.map((v) => [v]);
  async function go() { if (await check(n, one ? `${a}|${b}|${c}` : `${a}|${b}`)) onPass(); else { lock.fail(); setMsg("Not verified."); } }
  return <section className="l8-card">
    <span className="l8-kicker">PUZZLE {n} OF 3</span><h2>{one ? "Prove Yourself" : "Which Record Is Real?"}</h2>
    <p>{one ? "Find out what Arthur was to this building. Drag the papers, tap to read them." : "Identify the card that is authentic and still valid, and the paper that settles it."}</p>
    <Desk items={one ? [["a3", a3], ["a1", a1], ["a5", a5], ["a7", a7], ["a2", a2], ["a6", a6], ["a4", a4]] : [["c3", c3], ["r2", r2], ["c1", c1], ["r4", r4], ["c5", c5], ["r1", r1], ["c2", c2], ["r3", r3], ["c4", c4]]} />
    <div className="l8-row">
      {one ? <>
        <Select label="Staff number" value={a} set={setA} options={same(["R-2011", "R-2047", "R-2074", "R-2102"])} />
        <Select label="Unit" value={b} set={setB} options={same(["Cardiology", "Facilities", "Neurology", "Radiology"])} />
        <Select label="Position" value={c} set={setC} options={same(["Junior Doctor", "Porter", "Senior Doctor", "Senior Porter", "Charge Nurse"])} />
      </> : <>
        <Select label="Card (by print)" value={a} set={setA} options={[["C1", "print 8d2e"], ["C2", "print 51c9"], ["C3", "print a77b"], ["C4", "print 3f10"], ["C5", "print e402"]]} />
        <Select label="Settled by" value={b} set={setB} options={[["R1", "Archive index 2010"], ["R2", "Archive index 2019"], ["R3", "Personnel memo"]]} />
      </>}
      <button disabled={lock.wait > 0 || !a || !b || (one && !c)} onClick={go}>{lock.wait ? `Locked ${lock.wait}s` : "Verify"}</button><span role="status">{msg}</span>
    </div>
    <Hints n={n} />
  </section>;
}

function Access({ onPass }) {
  const [v, setV] = useState(""), [msg, setMsg] = useState("");
  const lock = useLock();
  async function go() { if (!v.trim() || lock.wait) return; if (await check(3, v)) onPass(v.trim().toUpperCase()); else { lock.fail(); setV(""); setMsg("ACCESS DENIED"); } }
  return <div className={"l8-access" + (msg ? " denied" : "")} key={lock.fails}>
    <small>RAVENBROOK SECURE ACCESS SYSTEM</small><h1>WHO ARE YOU?</h1><p>Enter your verified identity to continue.</p><p><i>This lock remembers you. Do you remember it?</i></p>
    <input autoFocus aria-label="Identity" value={v} autoComplete="off" spellCheck="false" maxLength="24" onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
    <button disabled={lock.wait > 0} onClick={go}>{lock.wait ? `LOCKED ${lock.wait}s` : "AUTHENTICATE"}</button><b role="status">{msg}</b>
  </div>;
}

export default function Level8({ game, onComplete, onExit }) {
  const savedState = cloud.checkpoint(8);
  const hero = game?.hero || "Ethan";
  const face = hero === "Lara" ? lara : ethan;
  const [scene, setScene] = useState(savedState.scene === "door" ? "auth" : savedState.scene ?? "chapter");
  const [line, setLine] = useState(savedState.line ?? 0);
  const [identity, setIdentity] = useState("");
  const talkTimerRef = useRef(null);
  const talkTokenRef = useRef(0);
  const clearTalkTimer = useCallback(() => {
    if (talkTimerRef.current !== null) {
      clearTimeout(talkTimerRef.current);
      talkTimerRef.current = null;
    }
  }, []);
  const go = (s) => { clearTalkTimer(); talkTokenRef.current += 1; setLine(0); setScene(s); };
  const [drawer, setDrawer] = useState(savedState.drawer ?? false);
  cloud.useCheckpoint(8, {hero: hero, scene, line, drawer}, {evidence:["mid1","p2","mid2","p3","pre","auth","door"].includes(scene)?[{evidenceName:"Staff record"}]:[]});
  const clues = [["e5", e5], ["e2", e2], ["e9", e9], ["e11", e11], ["e4", hero === "Lara" ? e4l : e4e], ["e6", e6], ["e1", e1], ["e10", e10], ["e8", e8], ["e3", e3], ["e7", e7]];
  const talk = TALK[scene];
  const who = talk && (talk[line][0] === "ME" ? hero : talk[line][0]);

  useEffect(() => {
    clearTalkTimer();
    if (!talk || line >= talk.length - 1) return undefined;
    const myToken = ++talkTokenRef.current;
    talkTimerRef.current = setTimeout(() => {
      talkTimerRef.current = null;
      if (talkTokenRef.current !== myToken) return;
      talkTokenRef.current += 1;
      setLine((l) => Math.min(l + 1, talk.length - 1));
    }, 5500);
    return clearTalkTimer;
  }, [talk, line, clearTalkTimer]);

  useEffect(() => clearTalkTimer, [clearTalkTimer]);

  const handleTalkNext = () => {
    clearTalkTimer();
    talkTokenRef.current += 1;
    if (line < talk.length - 1) setLine((l) => l + 1);
    else go(NEXT[scene]);
  };
  const pass = (v) => {
    setIdentity(v);
    go("door");
  };

  // The door checkpoint must be queued by useCheckpoint before completing.
  const completionSent = useRef(false);
  useEffect(() => {
    if (scene !== "door" || completionSent.current) return;
    completionSent.current = true;
    onComplete?.(8);
  }, [scene, onComplete]);

  return <main className="l8">
    {scene === "chapter" && <div className="l8-chapter">
      <small>Chapter VIII</small><h1>The Final Expedition</h1><p>One door remains.</p>
            <div className="l8-cast">
        <div className="l8-cast-card">
          <span className="l8-face">
            <img src={liam} alt="Liam" />
          </span>
          <b>Liam</b>
        </div>

        <div className="l8-cast-card">
          <span className="l8-face">
            <img src={face} alt={hero} />
          </span>
          <b>{hero}</b>
        </div>
      </div>
      <button onClick={() => go("open")}>Step inside</button><button onClick={onExit}>Back to the map</button>
      
    </div>}

    {talk && <div className="l8-scene">
      <button className="l8-bubble" onClick={handleTalkNext}>
        <span className="l8-face"><img src={who === "Liam" ? liam : face} alt="" /></span><span><b>{who}</b><br />{talk[line][1]}</span><i>▸</i>
      </button>
      <img className={"l8-actor left" + (who === hero ? " talking" : "")} src={face} alt={hero} />
      <img className={"l8-actor right" + (who === "Liam" ? " talking" : "")} src={liam} alt="Liam" />
    </div>}

    {scene === "p1" && <Records key="1" n={1} onPass={() => go("mid1")} />}
    {scene === "p2" && <Records key="2" n={2} onPass={() => go("mid2")} />}
    {scene === "p3" && <section className="l8-card">
      <span className="l8-kicker">PUZZLE 3 OF 3</span><h2>Who Are You?</h2><p>Everything you gathered on the way is on the desk.</p>
      <Desk items={clues} />
      <Hints n={3} />
      <div className="l8-row"><button onClick={() => go("pre")}>Go to the door terminal</button></div>
    </section>}
    {scene === "auth" && <div className="l8-scene"><Access onPass={pass} />
      <button className="l8-backdesk" onClick={() => setDrawer(true)}>Open the evidence</button>
      {drawer && <div className="l8-drawer"><button onClick={() => setDrawer(false)}>Back to the lock</button><Desk items={clues} /><Hints n={3} /></div>}
    </div>}

    {scene === "door" && (
  <Ending
    hero={hero}
    identity={identity}
    face={face}
    liam={liam}
    onExit={onExit}
    onComplete={onComplete}
  />
)}
  </main>;
}
