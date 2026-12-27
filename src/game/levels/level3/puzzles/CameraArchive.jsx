import { useEffect, useState } from "react";
import lab from "../assets/lab.webp";
import { CAST } from "../../../shared/cast.js";
import { audio } from "../../../shared/audio.js";
import { HIDING } from "../data/case.jsx";

const LENGTH = 55;
/* Liam's path through the room as CAM 1 saw it: [second, x, feet y, height] */
const PATH = [[0, 1005, 560, 300], [5, 1000, 640, 380], [10, 1080, 720, 440], [13, 1080, 720, 440], [17, 620, 740, 450], [22, 620, 740, 450], [27, 960, 760, 460], [31, 1240, 780, 470], [36, 1240, 780, 470], [42, 1330, 760, 450], [50, 1330, 760, 450], [55, 1005, 600, 340]];

function liamAt(t) {
  const i = Math.max(1, PATH.findIndex((p) => p[0] >= t));
  const [a, b] = [PATH[i - 1], PATH[i]];
  const k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)));
  return [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * k);
}

function Sprite({ name, x, y, h }) {
  const w = (h / 900) * CAST[name].w;
  return <img src={CAST[name].src} alt="" style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, maxWidth: "none" }} />;
}

/* CAM 1: the whole room. */
function Cam1({ t }) {
  const [x, y, h] = liamAt(t);
  const close = t >= 37 && t < 41; // he walks up to the lens
  return (
    <div className="feed room-feed">
      <div style={{ width: 1672, height: 941, transform: "scale(.4545)", transformOrigin: "0 0", position: "relative" }}>
        <img src={lab} alt="" style={{ width: 1672, height: 941, maxWidth: "none" }} />
        {!close && <Sprite name="Liam" x={x} y={y} h={h} />}
        {close && <Sprite name="Liam" x={880} y={2050} h={1900} />}
      </div>
      {close && <div className="tap">tap · tap</div>}
    </div>
  );
}

/* CAM 2: a tight camera that only ever sees one surface at a time. */
function Cam2({ t, c }) {
  const n = c.visitAt.findIndex((s) => t >= s - 3 && t < s + 8);
  const active = n >= 0;
  const spot = HIDING[c.visits[active ? n : 0]];
  const down = active && t >= c.visitAt[n] && t <= c.visitAt[n] + 4;
  const scale = 760 / 420;
  const cx = spot.x + spot.w / 2, cy = spot.y + spot.h / 2;
  const ox = Math.max(0, Math.min(1672 - 420, cx - 210)), oy = Math.max(0, Math.min(941 - 236, cy - 130));
  return (
    <div className="feed">
      {active ? (
        <div style={{ width: 1672, height: 941, transformOrigin: "0 0", transform: `scale(${scale}) translate(${-ox}px, ${-oy}px)`, position: "relative" }}>
          <img src={lab} alt="" style={{ width: 1672, height: 941, maxWidth: "none" }} />
          <svg className="hand" viewBox="0 0 120 200" style={{ left: cx - 55, top: down ? cy - 165 : cy - 300, width: 110, height: 183 }}>
            <path d="M38 0h50l-4 90c16 10 24 32 18 52l-12 30c-3 9-15 8-15-1l1-16-9 34c-3 10-16 7-15-3l3-28-12 29c-4 9-16 4-13-5l8-31-14 18c-7 7-16-1-11-9l18-40c2-12 4-22 12-30z" fill="#b98a6c" stroke="#3a241a" strokeWidth="3" />
            <path d="M36 0h54l-2 46H38z" fill="#8a7a58" />
          </svg>
        </div>
      ) : <div className="idle-cam"><img src={lab} alt="" /><span>no movement</span></div>}
    </div>
  );
}

/* CAM 3: tonight. */
function Cam3({ party }) {
  return (
    <div className="feed room-feed live">
      <div style={{ width: 1672, height: 941, transform: "scale(.56) translate(-300px,-60px)", transformOrigin: "0 0", position: "relative" }}>
        <img src={lab} alt="" style={{ width: 1672, height: 941, maxWidth: "none" }} />
        {party.map((p) => <Sprite key={p.name} {...p} />)}
      </div>
    </div>
  );
}

export default function CameraArchive({ c, flags, party, onFlag, onNote, onFirstLiam, onWatched, onDone }) {
  const [cam, setCam] = useState(flags.synced ? 2 : 1);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(null);
  const [msg, setMsg] = useState(flags.synced ? "Clocks matched. Find the gold diamond." : "CAM 1 first. Then match the two clocks using something both cameras saw.");
  const [live, setLive] = useState(flags.captured && !flags.watched ? "ready" : "off"); // off → ready → on → cut

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setT((v) => {
      if (v >= LENGTH) { setPlaying(false); return v; }
      return v + 1;
    }), 600 / speed);
    return () => clearInterval(id);
  }, [playing, speed]);

  useEffect(() => {
    if (cam === 1 && t >= 4 && !flags.liamSeen) { onFlag("liamSeen"); onNote("liamTape"); onFirstLiam(); }
  }, [cam, t, flags.liamSeen, onFlag, onNote, onFirstLiam]);

  useEffect(() => {
    if (live !== "on") return undefined;
    const id = setTimeout(() => { setLive("cut"); audio.play("static"); audio.hush(false); }, 8500);
    return () => { clearTimeout(id); audio.hush(false); };
  }, [live]);

  const dip = cam !== 3 && (t === c.dipAt || t === c.dipAt + 1);
  const seek = (v) => { setPlaying(false); setT(Math.max(0, Math.min(LENGTH, v))); };
  const choose = (n) => { setCam(n); setZoom(null); setPlaying(false); audio.play("key"); };

  function watchLive() {
    choose(3); setLive("on"); audio.hush(true); audio.play("sting");
    onFlag("watched"); onNote("watch"); onWatched();
  }
  function mark() {
    if (cam !== 2) { setMsg("CAM 1's clock already agrees with the computer. It's CAM 2 that needs matching."); return; }
    if (!dip) { audio.play("error"); setMsg("The picture is steady on this frame. A power dip darkens the whole image."); return; }
    onFlag("synced"); audio.play("success");
    setMsg("CAM 2 was running slow. Its timeline now lines up with the log. Find the gold diamond.");
  }
  function capture() {
    if (cam !== 2) { setMsg("CAM 1 never sees his hands. Use the close camera."); return; }
    const s = c.visitAt[c.right];
    if (t < s || t > s + 4) { audio.play("error"); setMsg("The key was not set down at this moment. The diamond on the log marks when it stopped moving."); return; }
    setPlaying(false); onFlag("captured"); onNote("frame"); audio.play("success"); setLive("ready");
    setMsg("Frame captured. …Wait. A third camera has just appeared.");
  }

  const stamp = cam === 2 ? (flags.synced ? `${c.clock(t)} (corrected)` : c.slow(t)) : c.clock(t);
  const pos = (s) => `${(s / LENGTH) * 100}%`;
  return (
    <div className="cctv">
      <div className="cams">
        <button aria-pressed={cam === 1} onClick={() => choose(1)}>CAM 1 · room</button>
        <button aria-pressed={cam === 2} onClick={() => choose(2)}>CAM 2 · close</button>
        {(live !== "off" || flags.watched) && <button className={`live ${live === "ready" ? "new" : ""}`} aria-pressed={cam === 3} onClick={live === "ready" ? watchLive : () => choose(3)}>● CAM 3 · LIVE</button>}
      </div>
      <div className={`monitor-feed ${dip ? "dip" : ""}`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom(zoom ? null : `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}>
        <div className="zoomer" style={{ transform: zoom ? "scale(2.2)" : "none", transformOrigin: zoom || "50% 50%" }}>
          {cam === 1 && <Cam1 t={t} />}
          {cam === 2 && <Cam2 t={t} c={c} />}
          {cam === 3 && (live === "on" ? <Cam3 party={party} /> : <div className="feed noise"><span>REMOTE SESSION CLOSED</span></div>)}
        </div>
        <code>{cam === 3 ? (live === "on" ? "● LIVE · TODAY" : "NO SIGNAL") : `YESTERDAY ${stamp}`}</code>
      </div>
      <aside>
        <p role="status">{msg}</p>
        {!flags.synced && <button className="plain" onClick={mark}>Mark this frame: power dip</button>}
        {flags.synced && !flags.captured && <button className="plain main" onClick={capture}>Capture evidence frame</button>}
        {flags.captured && <button className="plain main" onClick={onDone}>Leave the recordings</button>}
        <small>Tap the picture to zoom.</small>
      </aside>
      <div className="transport">
        <button onClick={() => seek(0)} aria-label="Rewind">⏮</button>
        <button onClick={() => seek(t - 1)} aria-label="Back one frame">◀︎|</button>
        <button onClick={() => { if (t >= LENGTH) setT(0); setPlaying((p) => !p); }} aria-label={playing ? "Pause recording" : "Play recording"}>{playing ? "❚❚" : "▶︎"}</button>
        <button onClick={() => seek(t + 1)} aria-label="Forward one frame">|▶︎</button>
        <button onClick={() => setSpeed(speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1)} aria-label="Playback speed">{speed}×</button>
        <input type="range" min="0" max={LENGTH} value={t} onChange={(e) => seek(+e.target.value)} aria-label="Timeline" />
      </div>
      <div className="tracks">
        <div className="track log"><b>SYSTEM LOG</b><div>
          <i className="dipm" style={{ left: pos(c.dipAt) }}>▲<span>power dip {c.clock(c.dipAt)}</span></i>
          <i className="keym" style={{ left: pos(c.visitAt[c.right] + 2) }}>◆<span>key stops {c.clock(c.visitAt[c.right] + 2)}</span></i>
          {flags.synced && <u style={{ left: pos(t) }} />}
        </div></div>
        <div className={`track cam2 ${flags.synced ? "synced" : ""}`}><b>CAM 2 CLOCK</b><div>
          <em>{flags.synced ? c.clock(0) : c.slow(0)}</em><em>{flags.synced ? c.clock(LENGTH) : c.slow(LENGTH)}</em>
          <u style={{ left: pos(t) }} />
        </div></div>
      </div>
    </div>
  );
}
