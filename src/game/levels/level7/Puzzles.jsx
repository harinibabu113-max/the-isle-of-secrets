import * as cloud from "../../landing/expedition.js";
import Note from "./Note";
import { useEffect, useState } from "react";
import { validate } from "./validate";
import leftHalf from "./assets/hospital-map-left.webp";
import hospitalFragment from "./assets/hospital-map-fragment.webp";

export function WholeMap() {
  return <div className="l7-whole">
    <img src={leftHalf} alt="Liam's half of the Ravenbrook Hospital floor plan" />
    <img src={hospitalFragment} alt="Your half of the Ravenbrook Hospital floor plan" />
  </div>;
}

const R = (id, label, text) => ({ id, label, text });
const SCANS = [["scan_04", "right half", "174966", "2 Jun 14:10", "7b0c"], ["scan_09", "left half", "161204", "3 Jun 09:30", "5fa3"], ["scan_12", "left half", "158877", "1 Jun 11:02", "81bb"], ["scan_17", "right half", "174966", "31 May 16:45", "9e41"], ["scan_22", "right half", "175310", "1 Jun 08:00", "c2d8"], ["scan_31", "left half", "161204", "31 May 17:05", "d07e"]];

export const PUZZLES = {
  1: {
    title: "The Two Halves", text: "Six scans exist. Establish which one of each half can be trusted.",
    format: "right scan, left scan, supporting ticket (e.g. scan_00 scan_00 CT-0)",
    records: [
      ...SCANS.map(([n, half, size, time, code]) => R(n, n, `File: ${n}\nShows: ${half}\nSize: ${size} bytes\nModified: ${time}\nFingerprint: ${code}`)),
      R("ra", "Register, sealed 1 Jun", "right half  9e41  174966 bytes\nleft half   d07e  161204 bytes"),
      R("rb", "Register, sealed 9 Jun", "right half  7b0c  174966 bytes\nleft half   d07e  161204 bytes"),
      R("t3", "Change ticket CT-3", "3 Jun. Left half rescanned after water damage.\nNew fingerprint 5fa3.\nSigned: Records Officer"),
      R("t5", "Change ticket CT-5", "2 Jun. Right half rescanned.\nNew fingerprint 7b0c.\nSigned: ______"),
      R("inc", "Custody note", "The archive account was taken over from 5 Jun. Anything it sealed afterwards cannot be relied on."),
    ],
    hints: ["Decide which records you can trust before judging any file.", "Integrity needs a baseline, and approved changes move that baseline.", "Check the date of each register and the signature on each ticket."],
  },
  2: {
    title: "The Coded Floor Plan", text: "Find the open service route from the entrance hall to the room fitted with the newest lock.",
    format: "every room on the route, in order, by name", map: true, decoder: true,
    records: [
      R("pl", "Damaged room plates", "Room 1  GOMFT\nRoom 2  GAMSMAE??Y  (torn)\nRoom 3  MEN??DD  (torn)\nRoom 4  NEN??IEC  (torn)\nRoom 5  OHPEORP\nRoom 6  NTLMMS\nRoom 7  YIC??TZV  (torn)"),
      R("pa", "Service passages", "1-2  1-3  2-4  3-4\n3-5  4-6  5-6  6-7"),
      R("m1", "Maintenance book", "2 Jun  passage 3-4 sealed\n3 Jun  room plates reprinted, cipher keyed to the fitter's surname\n4 Jun  passage 2-4 sealed\n6 Jun  passage 3-4 reopened\n7 Jun  passage 5-6 sealed\n8 Jun  new electronic lock fitted, room 7"),
      R("st", "Staff sheet", "2 Jun fitter on duty: R. Hart\n3 Jun fitter on duty: M. Vale\n4 Jun fitter on duty: T. Moss"),
      R("lg", "Door log", "7 Jun 09:12 passage 2-4 OPEN\n7 Jun 09:12 passage 2-4 SEALED (second reader)\nThis log's clock has not been checked."),
    ],
    hints: ["The plates and the passages have to be solved separately, then joined.", "This is a repeating-key cipher; the latest signed-off work record beats a noisy log.", "Find who was working when the plates changed, then strike out passages by their newest entry."],
  },
  3: {
    title: "The False Invitation", text: "One archived message can be trusted. Use it to settle the approved route.",
    format: "message number, then every room on the approved route", map: true,
    records: [
      R("ref", "Verified old message", "From: records@ravenbrook.example\nRelay: mx1.ravenbrook.example\nSPF pass · DKIM pass · DMARC pass\nDate: 11 May\n\nNeither the place of experiments nor the place of protection holds the way forward."),
      R("inc", "Incident notes", "8 Jun 07:00: staff mailbox eclarke reported stolen. Not yet recovered."),
      R("m1", "Message 1", "From: Records <records@ravenbrook.example>\nReturn-Path: bulk@mailer.example\nRelay: out.mailer.example\nSPF fail · DKIM none · DMARC fail\nDate: 10 Jun\nLink shows ravenbrook.example/route, opens mailer.example/in\nAttachment: route.pdf (actual type: program)\n\nTake every passage through the Laboratory."),
      R("m2", "Message 2", "From: Records <records@ravenbrook.example>\nRelay: mx1.ravenbrook.example\nSPF pass · DKIM pass · DMARC pass\nDate: 3 Jun\nAttachment: plan.pdf (PDF)\n\nGo Lobby, Laboratory, Security, Stairs, Director."),
      R("m3", "Message 3", "From: Records <records@ravenbro0k.example>\nRelay: mx1.ravenbro0k.example\nSPF pass · DKIM pass · DMARC pass\nDate: 10 Jun\nAttachment: route.pdf (PDF)\n\nGo through the Theatre, then straight to the Director."),
      R("m4", "Message 4", "From: E. Clarke <eclarke@ravenbrook.example>\nRelay: mx1.ravenbrook.example\nSPF pass · DKIM pass · DMARC pass\nDate: 9 Jun\n\nSecurity is safe tonight. Keep to your route."),
      R("m5", "Message 5", "From: Records <records@ravenbrook.example>\nRelay: mx1.ravenbrook.example\nSPF pass · DKIM pass · DMARC pass\nDate: 10 Jun\nAttachment: notice.pdf (PDF)\n\nPassage 5-6 is open again from today. Keep out of the Security Office. Otherwise use only passages you have confirmed open."),
    ],
    hints: ["Judge who sent each message and when, before what it says.", "Old messages may contain valuable clue.", "Compare each message with the old verified one and the incident notes, then redraw your route."],
  },
};

const shift = (t, key) => { let i = 0; return t.toUpperCase().replace(/[A-Z?]/g, (c) => c === "?" ? (i++, c) : String.fromCharCode((c.charCodeAt(0) - key.charCodeAt(i++ % key.length) + 26) % 26 + 65)); };

function Decoder() {
  const [text, setText] = useState("");
  const [key, setKey] = useState("");
  const k = key.toUpperCase().replace(/[^A-Z]/g, "");
  return <div className="l7-tool"><b>Cipher tool</b><input placeholder="Coded text" value={text} onChange={(e) => setText(e.target.value)} /><input placeholder="Key" value={key} onChange={(e) => setKey(e.target.value)} /><output>{k ? shift(text, k) : ""}</output></div>;
}

export function Puzzle({ stage, notes, setNotes, onSolved }) {
  const p = PUZZLES[stage];
  const [open, setOpen] = useState(null);
  const [pin, setPin] = useState(null);
  const [seen, setSeen] = useState([]);
  const [answer, setAnswer] = useState("");
  const [fails, setFails] = useState(0);
  const [wait, setWait] = useState(0);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState("");
  const [joined, setJoined] = useState(false);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const get = (id) => p.records.find((r) => r.id === id);

  async function check() {
    if (await validate(stage, answer)) { if (stage === 1) setJoined(true); else onSolved(); return; }
    setFails(fails + 1); setWait(Math.min(10 * (fails + 1), 60)); setMsg("Rejected.");
  }

  if (joined) return <section className="l7-card">
    <div className="l7-stage-title"><span>STAGE 1 COMPLETE</span><h2>The map is whole</h2></div>
    <WholeMap />
    <button onClick={onSolved}>Continue</button>
  </section>;

  return <section className="l7-card">
    <div className="l7-stage-title"><span>STAGE {stage} OF 3</span><h2>{p.title}</h2><p>{p.text}</p></div>
    <Note stage={stage} />
    {p.map && <WholeMap />}
    <div className="l7-desk">
      <nav>{p.records.map((r) => <button key={r.id} className={open === r.id ? "on" : ""} onClick={() => { setOpen(r.id); setSeen((s) => s.includes(r.id) ? s : [...s, r.id]); }}>{r.label}</button>)}</nav>
      <div className="l7-viewers">
        {[open, pin].map((id, i) => <pre key={i}>{id ? get(id).text : i ? "Comparison slot" : "Open a record"}</pre>)}
      </div>
      <button disabled={!open} onClick={() => setPin(open)}>Pin to compare</button>
      <small>Evidence inventory: {seen.map((id) => get(id).label).join(" · ") || "empty"}</small>
      {p.decoder && <Decoder />}
      <textarea placeholder="Investigation notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="l7-tool"><input aria-label="Answer" placeholder={p.format} value={answer} onChange={(e) => setAnswer(e.target.value)} /><button disabled={wait > 0 || !answer} onClick={check}>{wait ? `Locked ${wait}s` : "Submit"}</button><span role="status">{msg}</span></div>
      <div className="l7-hint"><button disabled={hints === 3} onClick={() => {setHints(hints + 1);cloud.hint(7,stage,hints+1)}}>Hint {hints}/3</button>{p.hints.slice(0, hints).map((h) => <p key={h}>{h}</p>)}</div>
    </div>
  </section>;
}
