import { useCallback, useEffect, useMemo, useState } from "react";
import "./Level4.css";
import comm from "./assets/comm.webp";
import commFront from "./assets/comm-front.webp";
import braceletImg from "./assets/bracelet.svg";
import photoA from "./assets/photo-a.webp";
import photoB from "./assets/photo-b.webp";
import GameShell from "../../shared/GameShell.jsx";
import Stage, { Hotspot } from "../../shared/Stage.jsx";
import Closeup from "../../shared/Closeup.jsx";
import Character, { Portrait } from "../../shared/Character.jsx";
import Hud, { Inventory } from "../../shared/Hud.jsx";
import { DialogueBox, useDialogue } from "../../shared/Dialogue.jsx";
import { audio } from "../../shared/audio.js";
import { useLater, useLevelState } from "../../shared/hooks.js";
import { DEVICES, HINTS, OBJECTIVES, journal, makeCase, stageOf } from "./data/case.jsx";
import { PRESETS } from "./data/presets.js";
import Patch from "./puzzles/Patch.jsx";
import Traffic from "./puzzles/Traffic.jsx";
import Tape from "./puzzles/Tape.jsx";
import Reveal from "./puzzles/Reveal.jsx";
import Inspect from "./puzzles/Inspect.jsx";
import Direction from "./puzzles/Direction.jsx";

const PHOTOS = [photoA, photoB];
const SPOTS = {
  terminal: { x: 696, y: 596, w: 246, h: 240, walk: [636, 802] },
  printer: { x: 1226, y: 598, w: 280, h: 168, walk: [1180, 812] },
  radio: { x: 44, y: 540, w: 372, h: 200, walk: [470, 800] },
  monitors: { x: 1124, y: 214, w: 376, h: 302, walk: [1140, 752] },
};

export default function Level4({ hero, sandbox = false, onExit, onFinish }) {
  const [state, act, reset] = useLevelState(4, hero, sandbox);
  const [view, setView] = useState(null);
  const [plate, setPlate] = useState(null);
  const [paused, setPaused] = useState(false);
  const [spot, setSpot] = useState(null);
  const [black, setBlack] = useState(false);
  const [run, setRun] = useState(0); // bumps on restart / demo jump so the entrance replays
  const [ending, setEnding] = useState(state.flags.done ? "card" : null);
  const dialogue = useDialogue(hero, paused);
  const { say, clear } = dialogue;
  const later = useLater();
  const f = state.flags;
  const c = useMemo(() => makeCase(state.seed), [state.seed]);
  const stage = stageOf(f, state.data);
  const plates = state.data.plates || [];

  useEffect(() => { audio.ambience("comm"); return () => audio.stop(); }, []);

  /* The entrance: three walk in, the lights fail, two remain. */
  const entering = f.entered && !f.vanished;
  useEffect(() => {
    if (!entering) return undefined;
    const timers = [
      setTimeout(() => say([
        ["Arthur", "Radios, screens, a printer. Someone spoke to the outside world from here."],
        ["Maya", "Someone was listening. Look at that light by the—"],
        ["Arthur", "Maya, step back. Stay where I can see you."],
      ]), 1800),
      setTimeout(() => { setBlack(true); clear(); audio.hush(true); audio.play("powerdown"); }, 14800),
      setTimeout(() => audio.play("metal"), 16000),
      setTimeout(() => {
        setBlack(false); audio.hush(false); audio.play("sting");
        act.flag("vanished"); act.note("arthur");
        say([
          ["Arthur", "Maya? Can you hear me? Stay close. Watch your footing."],
          ["hero", { Ethan: "The door never opened. I was looking right at it.", Lara: "I never heard the door. I would have heard it." }],
          ["Arthur", "First Liam, now Maya. We search together. No splitting up."],
        ]);
      }, 17900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [entering, run, say, clear, act]);

  const walk = (x, y) => setSpot({ x, y });
  const open = (name, at) => { if (at) walk(...at); later(() => setView(name), at ? 450 : 0); };

  function enter() { audio.unlock(); audio.play("metal"); act.flag("entered"); }

  function device(id) {
    const s = SPOTS[id];
    if (!f.vanished) return;
    if (!f.patched) {
      walk(...s.walk);
      if (!plates.includes(id)) act.data("plates", [...plates, id]);
      act.note("plates");
      later(() => { setPlate(id); setView("plate"); audio.play("soft"); }, 450);
      return;
    }
    if (id === "terminal") {
      if (!f.contained) return open("traffic", s.walk);
      if (!f.assembled) return open("tape", s.walk);
      return say([["Arthur", "The log is quiet now. Too quiet."]]);
    }
    if (id === "printer") {
      walk(...s.walk);
      if (!f.contained) return say([["Arthur", "It keeps starting a line and losing it. Something's eating the job."]]);
      if (!f.assembled) return say([["hero", "The job arrived in pieces. I need to rebuild it at the terminal."]]);
      if (!f.printed) return open("reveal", s.walk);
      return open("inspect", s.walk);
    }
    if (id === "radio") {
      walk(...s.walk);
      if (f.printed && f.towers && f.compass && f.map) return open("direction", s.walk);
      if (f.printed) return say([["Arthur", "Before we chase a signal, look properly at those pictures."]]);
      return say([["Arthur", "Keep listening. There’s something under that static."]]);
    }
    walk(...s.walk);
    return say([["hero", f.printed ? "Six dark screens. I keep expecting to see them in one." : "Faint shapes crawl across the screens."]]);
  }
  function register() {
    if (!f.vanished) return;
    walk(560, 770); act.flag("registerRead"); act.note("register");
    later(() => { setView("register"); audio.play("soft"); }, 450);
  }
  function rack() {
    if (!f.vanished) return;
    if (f.patched) { say([["hero", "Four green lights. Leave them."]]); return; }
    if (plates.length < 4 || !f.registerRead) {
      walk(470, 760);
      say([["Arthur", plates.length < 4 ? "Five loose cables with only numbers on them. Whose numbers? The machines have plates." : "We know the numbers. We still need to know which port each machine belongs in."]]);
      return;
    }
    open("patch", [470, 760]);
  }
  function door() {
    if (ending === "open") return leave();
    walk(1490, 720);
    return say([["hero", "Sealed. The lock is wired to the network."]]);
  }
  function traced() {
    setView(null); act.flag("traced"); act.note("signal"); setEnding("open"); audio.play("metal");
    later(() => say([
      ["Arthur", "The door just unlocked. Whoever sent those prints knows we’re here."],
      ["hero", { Ethan: "Liam and Maya are still missing. That signal is our best lead.", Lara: "Liam and Maya are still out there. We follow the signal." }],
      ["Arthur", "Restricted territory. I’ll go first. Stay right behind me."],
    ], () => leave()), 700);
  }
  function leave() {
    setSpot({ x: 1560, y: 690, all: true }); audio.play("metal");
    later(() => { act.flag("done"); setEnding("card"); audio.play("success"); }, 3000);
  }

  const reveal = useCallback((lines) => say(lines), [say]);
  function wipe() { setView(null); setSpot(null); setEnding(null); setBlack(false); clear(); setRun((r) => r + 1); }
  function demo(d) { wipe(); act.replace(d.state); audio.hush(false); }
  function restart() { wipe(); reset(); audio.hush(false); }

  /* ---------- characters ---------- */
  const heroBase = f.entered ? { x: 636, y: 804, h: 440 } : { x: -150, y: 804, h: 440 };
  const party = [
    { name: hero, ...heroBase },
    { name: "Arthur", x: f.entered ? 1070 : -260, y: 794, h: 420 },
    ...(!f.vanished ? [{ name: "Maya", x: f.entered ? 500 : -350, y: 760, h: 400 }] : []),
  ];
  if (spot && !spot.all) { party[0].x = spot.x; party[0].y = spot.y; party[0].h = Math.round(250 + (spot.y - 480) * 0.6); }
  if (spot?.all) { party[0] = { name: hero, x: 1540, y: 668, h: 320 }; party[1] = { name: "Arthur", x: 1610, y: 678, h: 312 }; }

  const entries = journal(state.notes, state.data, c, PHOTOS);
  const showRoomUi = f.entered && !ending && !view;

  return (
    <GameShell className={`level4 ${view && view !== "reveal" ? "has-close" : ""}`}>
      <Stage backdrop={comm} focusX={spot?.x || 836} className={`${f.patched ? "powered" : "emergency"} ${ending ? "leaving" : ""}`}>
        <img className="layer" src={comm} alt="A dim communication centre with radios, screens and a wall map" />
        <div className="beacon" />
        {f.patched && <div className={`screens ${f.contained ? "calm" : ""}`} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>}
        {ending && <div className="exit-open" aria-hidden="true"><div className="beyond" /><div className="slab" /></div>}
        {party.map((p) => <Character key={p.name} {...p} face={spot && p.name !== hero ? (spot.x < p.x ? -1 : 1) : p.name === "Arthur" ? -1 : 1} mood={f.vanished ? "fear" : ""} />)}
        <img className="layer front" src={commFront} alt="" />
        {f.vanished && !f.capTaken && <img className="cap" src={braceletImg} alt="Maya’s bracelet" />}
        <div className="haze" />

        {f.vanished && !f.capTaken && <Hotspot id="cap" x={472} y={772} w={100} h={70} label="On the floor" glint kind="use" onClick={() => {
          walk(560, 830); act.flag("capTaken"); act.give("cap"); audio.play("pickup");
          say([["Arthur", "Maya’s bracelet. I tied that knot for her on the boat."]]);
        }} />}
        {Object.entries(SPOTS).map(([id, s]) => <Hotspot key={id} id={id} {...s} label={DEVICES[id].title} glint={(stage === "tape" && id === "terminal") || (stage === "traffic" && id === "terminal") || (stage === "print" && id === "printer") || (stage === "trace" && id === "radio")} onClick={() => device(id)} />)}
        <Hotspot id="rack" x={248} y={196} w={200} h={340} label="Patch rack" glint={stage === "patch"} onClick={rack} />
        <Hotspot id="register" x={478} y={362} w={92} h={126} label="Clipboard" glint={stage === "survey" && !f.registerRead} onClick={register} />
        <Hotspot id="map" x={590} y={156} w={464} h={261} label="Wall map" onClick={() => say([["Arthur", f.printed ? "In the photograph there's a pin on the walled compound. Ours is missing it." : "Our whole island. Somebody has been drawing routes on it."]])} />
        <Hotspot id="door" x={1508} y={168} w={150} h={494} label={ending ? "The open door" : "Restricted door"} glint={ending === "open"} onClick={door} />
      </Stage>

      {showRoomUi && f.vanished && (
        <Inventory items={state.inv} selected={null}
          onSelect={(id) => {
            audio.play("click");
            if (id === "prints") setView("inspect");
            else say([["Arthur", "Hold on to it. We’ll give it back to Maya ourselves."]]);
          }}
          onDrop={() => audio.play("soft")} />
      )}

      {(f.entered || sandbox) && ending !== "card" && view !== "reveal" && (
        <Hud chapter="IV" title="Communication Centre" objective={OBJECTIVES[stage]} entries={entries} fresh={state.notes.length + plates.length}
          hints={HINTS[stage]} hintCount={state.hints[stage] || 0} onHint={(n) => act.hint(stage, n)}
          onRestart={restart} onExit={onExit} sandbox={sandbox} demos={PRESETS} onDemo={demo} onPause={setPaused} />
      )}

      {view === "plate" && plate && <Closeup title={DEVICES[plate].title} w={560} h={300} onClose={() => setView(null)}>
        <div className="asset-plate"><small>PROPERTY · DO NOT REMOVE</small><b>{DEVICES[plate].name}</b><code>HW {c.hw[plate]}</code><p>Noted in the journal.</p></div>
      </Closeup>}
      {view === "register" && <Closeup title="Clipboard" w={520} h={600} onClose={() => setView(null)}>
        <div className="register"><h3>PORT REGISTER</h3><p>Where a machine appears twice, the later entry stands.</p>
          <table><thead><tr><th>Device</th><th>Port</th><th>Entered</th></tr></thead>
            <tbody>{c.register.map((e) => <tr key={e.d + e.port}><td>{DEVICES[e.d].name}</td><td>{e.port}</td><td>{e.date}</td></tr>)}</tbody></table>
        </div>
      </Closeup>}
      {view === "patch" && <Closeup title="Patch rack" onClose={() => setView(null)}>
        <Patch c={c} saved={state.data.patch || {}} onSave={(d) => act.data("patch", d)} onRogue={() => act.data("rogue", (state.data.rogue || 0) + 1)}
          onDone={() => {
            act.flag("patched"); act.note("network"); setView(null); setSpot(null); audio.play("boot");
            say([["Arthur", "The screens are on. The printer— it's trying to print something!"], ["hero", "And something else keeps stopping it. Let's watch the terminal."]]);
          }} />
      </Closeup>}
      {view === "traffic" && <Closeup title="Network monitor" onClose={() => setView(null)}>
        <Traffic c={c} contained={f.contained} onContain={() => {
          act.flag("contained"); act.note("contain"); setView("tape");
          say([["Arthur", "It stopped. What's left of the job is still in the buffer."]]);
        }} />
      </Closeup>}
      {view === "tape" && <Closeup title="Print buffer" onClose={() => setView(null)}>
        <Tape c={c} saved={state.data.tape || {}} onSave={(d) => act.data("tape", d)}
          onDone={() => {
            act.flag("assembled"); act.note("tape"); setView(null); setSpot(null); audio.play("printer");
            say([["Arthur", "Stand back. The printer’s moving."]]);
          }} />
      </Closeup>}
      {view === "reveal" && <Closeup title="Incoming" className="quiet" onClose={null}>
        <Reveal photos={PHOTOS} freq={c.freq} say={reveal} paused={paused}
          onDone={() => { act.flag("printed"); act.give("prints"); act.note("photos"); setView("inspect"); }} />
      </Closeup>}
      {view === "inspect" && <Closeup title="The photographs" onClose={() => { setView(null); setSpot(null); }}>
        <Inspect photos={PHOTOS} freq={c.freq} found={f} onFind={(id) => { if (!f[id]) { act.flag(id); act.note(id); } }} />
        {f.towers && f.compass && f.map && <button className="plain main done-look" onClick={() => { setView(null); setSpot(null); say([["Arthur", "Where were these sent from? That radio still has the signal."]]); }}>Find where they were sent from</button>}
      </Closeup>}
      {view === "direction" && <Closeup title="Direction finder" onClose={() => setView(null)}>
        <Direction freq={c.freq} saved={state.data.df || {}} onSave={(d) => act.data("df", d)} onDone={traced} />
      </Closeup>}

      <DialogueBox dialogue={dialogue} />
      {black && <div className="blackout" />}

      {!f.entered && (
        <div className="card-screen">
          <small>Chapter IV</small>
          <h1>Communication Centre</h1>
          <p>The corridor from the laboratory ends at a room that still draws power from somewhere.</p>
          <div className="faces">{[hero, "Maya", "Arthur"].map((n) => <Portrait key={n} name={n} size={88} />)}</div>
          <button className="plain main" onClick={enter}>Step Inside</button>
          <button className="plain" onClick={onExit}>Back to the map</button>
        </div>
      )}

      {ending === "card" && (
        <div className="card-screen veil">
          <small>Chapter IV complete</small>
          <h1>They are still out there</h1>
          <p>Two photographs of Liam and Maya, taken tonight. Someone sent them knowing you would rebuild them.</p>
          <div className="faces">{[hero, "Arthur"].map((n) => <Portrait key={n} name={n} size={88} />)}<Portrait name="Liam" tone="mono" size={88} /><Portrait name="Maya" tone="mono" size={88} /></div>
          <p><b>Next: Restricted Territory</b></p>
          <button className="plain main" onClick={onFinish}>{sandbox ? "Finish test" : "Return to the expedition map"}</button>
          <button className="plain" onClick={restart}>Play this chapter again</button>
        </div>
      )}
    </GameShell>
  );
}
