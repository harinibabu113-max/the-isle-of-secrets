import { useCallback, useEffect, useMemo, useState } from "react";
import "./Level3.css";
import lab from "./assets/lab.webp";
import labFront from "./assets/lab-front.webp";
import GameShell from "../../shared/GameShell.jsx";
import Stage, { Hotspot } from "../../shared/Stage.jsx";
import Closeup from "../../shared/Closeup.jsx";
import Character, { Portrait } from "../../shared/Character.jsx";
import Hud, { Inventory } from "../../shared/Hud.jsx";
import { DialogueBox, useDialogue } from "../../shared/Dialogue.jsx";
import { ITEMS } from "../../shared/items.jsx";
import { audio } from "../../shared/audio.js";
import { useLater, useLevelState } from "../../shared/hooks.js";
import { JARS, HIDING, HINTS, OBJECTIVES, journal, makeCase, stageOf } from "./data/case.jsx";
import { Patch, PastLens, PastRoom, Torch, makeTorchStore } from "./components/LabBits.jsx";
import { CameraExam, FuseBox } from "./puzzles/Small.jsx";
import ImagingBench from "./puzzles/ImagingBench.jsx";
import Computer from "./puzzles/Computer.jsx";
import CameraArchive from "./puzzles/CameraArchive.jsx";
import { CabinetInside } from "./puzzles/Cabinet.jsx";
import DoorPanel from "./puzzles/DoorPanel.jsx";
import { PRESETS } from "./data/presets.js";

/* Where each character stands: [x, feet y, height] */
const home = (hero) => ({ [hero]: [1110, 752, 430], Maya: [1210, 694, 385], Arthur: [852, 678, 372] });
const depth = (y) => Math.round(250 + (y - 480) * 0.68);

export default function Level3({ hero, sandbox = false, onExit, onFinish }) {
  const [state, act, reset] = useLevelState(3, hero, sandbox);
  const [view, setView] = useState(null);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(null);
  const [spot, setSpot] = useState(null);     // where the protagonist has walked to
  const [lens, setLens] = useState(false);
  const [lifted, setLifted] = useState(null);
  const [ending, setEnding] = useState(state.flags.done ? "card" : null);
  const [shake, setShake] = useState(false);
  const [torch] = useState(makeTorchStore);
  const dialogue = useDialogue(hero, paused);
  const { say } = dialogue;
  const later = useLater();
  const f = state.flags;
  const c = useMemo(() => makeCase(state.seed), [state.seed]);
  const stage = stageOf(f, state.inv);
  const has = (i) => state.inv.includes(i);

  useEffect(() => { audio.ambience("lab"); return () => audio.stop(); }, []);

  const walk = useCallback((x, y) => { setSpot({ x, y }); }, []);
  const openView = (name, at) => {
    if (at) walk(at[0], at[1]);
    later(() => setView(name), at ? 420 : 0);
  };
  const collect = (item, note) => { act.give(item); if (note) act.note(note); audio.play("pickup"); };

  function enter() {
    audio.unlock(); audio.play("metal");
    act.flag("entered"); act.note("liam");
    later(() => say([
      ["Maya", "It's so dark… Liam? Liam, are you in here?"],
      ["Arthur", "Keep your voice down. We stay together, all three of us."],
      ["hero", { Ethan: "I've got the torch. If he came through here, he left something.", Lara: "I have the torch. Watch where you step, and touch nothing yet." }],
    ]), 1500);
  }

  /* ---------- the room ---------- */
  function takeFuse() {
    collect("fuse");
    say([["Maya", "A fuse. Still wrapped. Someone meant to come back for it."]]);
  }
  function powerOn() {
    setView(null); act.flag("power"); act.take("fuse"); audio.play("power");
    setSpot(null);
    later(() => say([
      ["Maya", "Look at the dust. Clean squares everywhere… things were moved, and not long ago."],
      ["Arthur", "That computer just woke up on its own. I don't like it."],
    ]), 900);
  }
  function computer() {
    if (!f.power) return say([["hero", "A computer. Completely dead without power."]]);
    if (!f.imaged) {
      if (!has("drive") || !has("kit")) {
        walk(520, 730);
        return say([["hero", { Ethan: "“No storage device.” The disk is over on that table. I shouldn't plug it in bare.", Lara: "“No storage device.” There's a disk on the table, but plugging it straight in would contaminate it." }]]);
      }
      return openView("bench", [520, 730]);
    }
    return openView("computer", [520, 730]);
  }
  function drive() {
    if (!f.power) return say([["Maya", "Something metal. I can't see what it is properly."]]);
    walk(960, 750);
    collect("drive");
    say([["Arthur", "A hard disk with its lid off. Somebody tried to kill it and ran out of time."]]);
  }
  function kit() {
    walk(690, 705);
    collect("kit"); collect("uv");
    say([["hero", { Ethan: "A field kit. Blank disk, a write blocker, a UV lamp. Someone here knew how to handle evidence.", Lara: "A forensic field kit: blank disk, write blocker, UV lamp. Whoever worked here was careful." }]]);
  }
  function camera() {
    if (!f.power) return say([["Maya", "A camera. Why leave a camera behind?"]]);
    openView("camera", [590, 750]);
  }
  function diaryOrSpot(key) {
    if (f.captured && !f.gotKey) {
      walk(key === "keyboard" ? 540 : 1220, key === "keyboard" ? 700 : 750);
      if (key !== c.spot) return say([["hero", "Nothing hidden here. Check the frame in the journal again."]]);
      act.flag("gotKey"); collect("key"); audio.play("glass");
      return say([["Maya", "The key! Right where he put it. Liam, you clever thing."]]);
    }
    if (!f.power) return say([["hero", "Too dark to make sense of it."]]);
    if (key === "keyboard") return say([["hero", "Yellowed keys. Three of them are cleaner than the rest."]]);
    if (key === "lamp") return say([["Arthur", "Still warm. A lamp doesn't stay warm for years."]]);
    return say([["Maya", "Drawings of plants and seeds. Pages near the back have been cut out."]]);
  }
  function jar(id) {
    if (!f.power) return say([["Maya", "Something in a jar. I really don't want to guess."]]);
    if (!f.photo || f.card) return say([["Arthur", "Specimens, all labelled and facing the same way. Don't move things without a reason."]]);
    if (!f.compared) return say([["Arthur", "Compare first. Hold that old picture up and be sure which ones moved."]]);
    walk(720, 700); setLifted(id); audio.play("glass");
    later(() => setLifted(null), 2000);
    if (id === c.moved) {
      later(() => { act.flag("card"); collect("card", "card"); say([["Maya", "There! A memory card, taped underneath. Someone hid this on purpose."]]); }, 700);
    } else if (id === c.partner) {
      say([["hero", "Only a ring in the dust. But this one did swap places… try its partner."]]);
    } else {
      say([["Arthur", "That one hasn't been touched in years. Look at the picture again."]]);
    }
    return undefined;
  }
  function cabinet(item) {
    if (f.cabinet) return openView("cabinet", [1150, 706]);
    if (!f.power) return say([["hero", "A tall steel cabinet, padlocked."]]);
    if (item === "key") {
      walk(1150, 706); audio.play("lock"); setSelected(null);
      later(() => { audio.play("cabinet"); act.take("key"); act.flag("cabinet"); }, 500);
      later(() => { setView("cabinet"); say([["Arthur", "Slowly. We don't know what else has been arranged for us."]]); }, 1500);
      return undefined;
    }
    walk(1150, 706); audio.play("lock");
    return say([["hero", f.gotKey ? "Padlocked. I should use the key on it." : "Padlocked. A small brass keyhole, recently oiled."]]);
  }
  function door() {
    walk(1010, 610);
    if (ending === "open" || f.done) return finishWalk();
    if (!(f.compass && f.page)) return say([["Maya", f.power ? "No handle that works. There's a dead panel beside it with five empty slots." : "A steel door. It isn't going to open by pushing."]]);
    return openView("panel");
  }
  function doorOpens() {
    setView(null); setEnding("open"); audio.play("metal"); setShake(true);
    later(() => setShake(false), 800);
    later(() => say([
      ["Arthur", "Cables on the floor, all running one way. Some kind of signal room."],
      ["Maya", "If there's a radio in there, we can call for help. And for Liam."],
      ["hero", { Ethan: "Together. Nobody walks in alone.", Lara: "Together. No one goes ahead by themselves." }],
    ], () => finishWalk()), 900);
  }
  function finishWalk() {
    setSpot({ x: 1000, y: 490, all: true });
    audio.play("metal");
    later(() => { act.flag("done"); setEnding("card"); audio.play("success"); }, 2300);
  }

  function use(item, target) {
    if (target === "cabinet") return cabinet(item);
    if (target === "computer") {
      if (item === "drive" || item === "kit") return computer();
    }
    audio.play("soft");
    return say([["hero", `The ${ITEMS[item].name.toLowerCase()} doesn't help there.`]]);
  }
  const click = (target, fn) => () => {
    if (selected && ["cabinet", "computer"].includes(target)) { use(selected, target); setSelected(null); return; }
    fn();
  };

  const onFirstLiam = useCallback(() => {
    say([["Maya", "Wait— is that… LIAM?!"], ["Arthur", "Look at him. He knows the camera is there. He's trying to show us something."]]);
  }, [say]);
  const onWatched = useCallback(() => {
    say([
      ["Maya", "That's… that's us. That is us, right now."],
      ["Arthur", "Don't turn round. It's looking from the shelf on the right."],
      ["hero", "Who is on the other end of that?"],
    ]);
  }, [say]);

  function demo(d) {
    act.replace(d.state);
    setView(null); setEnding(null); setSpot(null); setLens(false); setSelected(null); dialogue.clear();
  }
  function restart() {
    reset(); setView(null); setEnding(null); setSpot(null); setLens(false); setSelected(null); dialogue.clear();
  }

  /* ---------- characters ---------- */
  const base = home(hero);
  const party = Object.entries(base).map(([name, [hx, hy, hh]], i) => {
    let x = hx, y = hy, h = hh;
    if (name === hero && spot) { x = spot.x; y = spot.y; h = depth(spot.y); }
    if (spot?.all) { x = 960 + i * 55; y = 480 + i * 8; h = 245; }
    if (!f.entered) { x = 250 - i * 120; }
    return { name, x, y, h };
  });
  const faceTo = (p) => (p.name !== hero && spot ? (spot.x < p.x ? -1 : 1) : p.x > 1100 ? -1 : 1);

  const entries = journal(state.notes, c, <div className="mini-past"><div><PastRoom moved={c.moved} partner={c.partner} /></div></div>);
  const dark = !f.power;

  return (
    <GameShell className={`level3 ${view ? "has-close" : ""}`}>
      <Stage backdrop={lab} focusX={spot?.x || 836} className={`${dark ? "dark" : "lit"} ${shake ? "shake" : ""}`} onPointer={dark ? (p) => torch.set(p) : undefined}>
        <img className="layer" src={lab} alt="An abandoned laboratory with windows onto a foggy shore" />
        {f.cabinet && <div className="cab-open" aria-hidden="true"><div className="hollow" /><div className="leaf l" /><div className="leaf r" /></div>}
        {ending && <div className="door-open" aria-hidden="true"><div className="beyond" /><div className="leaf" /></div>}
        {lifted && <><div className="dust-ring" style={{ left: JARS[lifted].x, top: JARS[lifted].y + JARS[lifted].h - 16, width: JARS[lifted].w }}>{lifted === c.moved && <i />}</div><Patch className="lifted" from={JARS[lifted]} /></>}

        {/* small things drawn into the room */}
        <div className={`breaker ${f.power ? "on" : ""}`} aria-hidden="true"><i /><b /></div>
        {!has("fuse") && !f.fuseIn && !f.power && <div className="loose-fuse" style={{ left: c.fuse.x, top: c.fuse.y }} />}
        {f.power && !has("kit") && !f.imaged && <div className="case-prop" />}
        {(has("drive") || f.imaged) && <div className="taken-drive" />}
        {f.captured && !f.lensCovered && <div className="hidden-lens" />}

        {party.map((p) => <Character key={p.name} {...p} face={faceTo(p)} mood={f.watched && !f.gotKey ? "fear" : ""} />)}
        <img className="layer front" src={labFront} alt="" />
        <div className="lamp-glow" />
        <div className="dust" />

        {/* hotspots */}
        {!has("fuse") && !f.fuseIn && !f.power && <Hotspot id="fuse" x={c.fuse.x - 45} y={c.fuse.y - 35} w={90} h={70} label="Something glints" onClick={takeFuse} kind="use" />}
        <Hotspot id="breaker" x={808} y={208} w={84} h={100} label="Fuse box" glint={dark && has("fuse")} onClick={() => (f.power ? say([["hero", "Humming steadily. Leave it alone."]]) : openView("fuse", [840, 640]))} />
        <Hotspot id="computer" x={40} y={295} w={340} h={215} label="Computer" glint={f.power && has("drive") && has("kit") && !f.imaged} onClick={click("computer", computer)} />
        <Hotspot id="keyboard" {...HIDING.keyboard} label="Keyboard" onClick={() => diaryOrSpot("keyboard")} />
        <Hotspot id="camera" x={72} y={655} w={210} h={165} label="Camera" onClick={camera} />
        {f.power && !has("kit") && !f.imaged && <Hotspot id="kit" x={585} y={512} w={112} h={84} label="A case under the bench" glint onClick={kit} kind="use" />}
        {!has("drive") && !f.imaged && <Hotspot id="drive" x={632} y={662} w={338} h={188} label="Hard disk" glint={f.power} onClick={drive} kind="use" />}
        {Object.entries(JARS).map(([id, j]) => <Hotspot key={id} id={`jar-${id}`} {...j} label={j.name} onClick={() => jar(id)} />)}
        <Hotspot id="cabinet" x={1232} y={74} w={286} h={550} label="Steel cabinet" glint={has("key")} onClick={click("cabinet", cabinet)} />
        <Hotspot id="door" x={928} y={190} w={154} h={266} label={ending ? "The open door" : "Steel door"} glint={(f.compass && f.page && !f.done) || ending === "open"} onClick={door} />
        <Hotspot id="diary" {...HIDING.diary} label="Open diary" onClick={() => diaryOrSpot("diary")} />
        <Hotspot id="lamp" {...HIDING.lamp} label="Lamp base" onClick={() => diaryOrSpot("lamp")} />
        {f.captured && !f.lensCovered && <Hotspot id="lens" x={1598} y={222} w={74} h={70} label="A tiny red reflection" onClick={() => {
          walk(1220, 690); act.flag("lensCovered"); audio.play("glass");
          say([["Arthur", "A lens, wired into the shelf. There. My handkerchief over it."], ["Maya", "So somebody can't watch us. From this one."]]);
        }} />}

        {dark && <Torch pos={torch} />}
        {lens && <PastLens moved={c.moved} partner={c.partner} onClose={() => { setLens(false); setSelected(null); }}
          onSeen={() => { if (!f.compared) { act.flag("compared"); say([["Maya", "In the picture those jars are the other way round. And there's no padlock on the cabinet!"]]); } }} />}
      </Stage>

      {f.entered && !ending && !view && (
        <Inventory items={state.inv} selected={selected}
          onSelect={(id) => {
            audio.play("click");
            if (id === "photo") { setLens((v) => !v); setSelected(lens ? null : id); return; }
            setSelected(selected === id ? null : id);
          }}
          onDrop={(item, target) => { setSelected(null); use(item, target); }} />
      )}

      {(f.entered || sandbox) && ending !== "card" && (
        <Hud chapter="III" title="Abandoned Laboratory" objective={OBJECTIVES[stage]} entries={entries} fresh={state.notes.length}
          hints={HINTS[stage]} hintCount={state.hints[stage] || 0} onHint={(n) => act.hint(stage, n)}
          onRestart={restart} onExit={onExit} sandbox={sandbox} demos={PRESETS} onDemo={demo} onPause={setPaused} />
      )}

      {view === "fuse" && <Closeup title="Fuse box" w={520} h={620} onClose={() => setView(null)}>
        <FuseBox hasFuse={has("fuse")} fuseIn={f.fuseIn} power={f.power} onInsert={() => { act.flag("fuseIn"); act.take("fuse"); audio.play("lock"); }} onPower={powerOn} />
      </Closeup>}
      {view === "camera" && <Closeup title="Camera" w={760} h={560} onClose={() => setView(null)}>
        <CameraExam serial={c.serial} hasUV={has("uv")} onSeen={() => act.note("camera")} />
      </Closeup>}
      {view === "bench" && <Closeup title="Forensic imaging" onClose={() => setView(null)}>
        <ImagingBench seed={state.seed} badBlock={c.badBlock} saved={state.data.bench || {}} onSave={(d) => act.data("bench", d)}
          onStrike={() => act.data("strikes", (state.data.strikes || 0) + 1)}
          onDone={() => {
            act.flag("imaged"); act.take("drive"); act.take("kit"); act.note("image"); audio.play("boot"); setView("computer");
            say([["Arthur", "Original sealed. Whatever we do now, we do to the copy."]]);
          }} />
      </Closeup>}
      {view === "computer" && <Closeup title="Station 03" onClose={() => setView(null)}>
        <Computer c={c} inv={state.inv} saved={{ ...(state.data.pc || {}), cardIn: f.cardIn }} onSave={(d) => act.data("pc", { wins: d.wins, restored: d.restored, ext: d.ext })}
          onNote={act.note} printed={!!f.photo}
          onPrint={() => { act.flag("photo"); collect("photo", "photo"); audio.play("printer"); say([["Maya", "This is this room. Yesterday morning. Something isn't where it used to be."]]); }}
          onOpenCameras={() => { if (!f.cardIn) { act.flag("cardIn"); act.take("card"); audio.play("disk"); } setView("cameras"); }} />
      </Closeup>}
      {view === "cameras" && <Closeup title="Camera archive" onClose={() => setView(f.imaged ? "computer" : null)}>
        <CameraArchive c={c} flags={f} party={party.map((p) => ({ ...p, x: p.x - 60 }))} onFlag={act.flag} onNote={act.note}
          onFirstLiam={onFirstLiam} onWatched={onWatched} onDone={() => { setView(null); setSpot(null); }} />
      </Closeup>}
      {view === "cabinet" && <Closeup title="Inside the cabinet" onClose={() => setView(null)}>
        <CabinetInside flags={f}
          onCompass={() => { act.flag("compass"); collect("compass"); say([["Maya", "That's Liam's compass."], ["Arthur", "Then I'll keep it close for him, until I can hand it back."]]); }}
          onPage={() => { if (!f.page) { act.flag("page"); act.note("page"); audio.play("sting"); say([["hero", "This ink was written today. Liam didn't write it."], ["Maya", "Someone wants us to believe the wrong story."]]); } }}
          onUV={() => { act.note("uv"); audio.play("success"); }} />
        {f.compass && f.page && <button className="plain main cab-done" onClick={() => { setView(null); setSpot(null); audio.play("power"); say([["Arthur", "Hear that? The panel by the door just came alive."]]); }}>Step back</button>}
      </Closeup>}
      {view === "panel" && <Closeup title="Door record" w={1000} h={640} onClose={() => setView(null)}>
        <DoorPanel order={c.eventOrder} saved={state.data.panel || {}} onSave={(d) => act.data("panel", d)}
          onWrong={() => { setShake(true); later(() => setShake(false), 700); }} onOpen={doorOpens} />
      </Closeup>}

      <DialogueBox dialogue={dialogue} />

      {!f.entered && (
        <div className="card-screen">
          <small>Chapter III</small>
          <h1>Abandoned Laboratory</h1>
          <p>Liam is still missing. The trail from the old campsite ends at a building with its windows broken outward.</p>
          <div className="faces">{[hero, "Maya", "Arthur"].map((n) => <Portrait key={n} name={n} size={88} />)}</div>
          <button className="plain main" onClick={enter}>Step inside</button>
          <button className="plain" onClick={onExit}>Back to the map</button>
          <small>SOUND ON, IF YOU CAN</small>
        </div>
      )}

      {ending === "card" && (
        <div className="card-screen veil">
          <small>Chapter III complete</small>
          <h1>All three walked through</h1>
          <p>Liam was here. Someone was watching. And the cables lead on to a room built for sending messages.</p>
          <div className="faces">{[hero, "Maya", "Arthur"].map((n) => <Portrait key={n} name={n} size={88} />)}</div>
          <p className="stats">Original evidence: {state.data.strikes ? `touched ${state.data.strikes} time(s) before it was protected` : "never altered"} · Records rejected at the door: {state.data.panel?.wrong || 0}</p>
          <button className="plain main" onClick={onFinish}>{sandbox ? "Continue to Level 4 (test)" : "Return to the expedition map"}</button>
          <button className="plain" onClick={restart}>Play this chapter again</button>
        </div>
      )}
    </GameShell>
  );
}
