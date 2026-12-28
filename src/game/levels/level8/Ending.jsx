import { useEffect, useState } from "react";
import "./Ending.css";
import { reunion, archiveStory, FINAL_LINE } from "./story";
import arthur from "./assets/arthur.webp";
import maya from "./assets/maya.webp";
import room from "./assets/room.webp";
import e8 from "./assets/e8.webp";
import oldPhoto from "./assets/old_photo.webp";

const TALK_MS = 5800, TITLE_MS = 4700, REPORT_MS = 11000, DOOR_MS = 3000;

// One flat list of steps. ms: auto-advance delay. skip: a click may advance. fade: exit time.
function buildSteps(hero) {
  const talk = (props) => ({ type: "talk", ms: TALK_MS, skip: true, fade: 450, ...props });
  const [opening, ...beats] = reunion(hero);
  const out = [
    talk({ type: "lock", sys: true, text: "IDENTITY VERIFIED. ACCESS GRANTED." }),
    talk({ type: "lock", who: hero, text: "It recognized me... How is that even possible?" }),
    talk({ type: "lock", who: "Liam", text: "I think you're finally about to understand everything." }),
    { type: "door", ms: DOOR_MS, fade: 0 },
    talk(opening),
  ];
  const title = (text) => ({ type: "title", text, ms: TITLE_MS, fade: 1200 });
  let current;
  for (const beat of beats) {
    if (beat.title !== current) out.push(title((current = beat.title)));
    out.push(talk(beat));
  }
  out.push(title("THE COMPLETE STORY"), { type: "report", ms: REPORT_MS, fade: 1600 });
  for (const text of archiveStory(hero)) out.push({ type: "narration", text, ms: TALK_MS, skip: true, fade: 900 });
  out.push({ type: "last", ms: TALK_MS, skip: true, fade: 0 }, { type: "end" });
  return out;
}

export default function Ending({ hero, identity, face, liam, onExit }) {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const steps = buildSteps(hero);
  const step = steps[i];
  const faces = { Liam: liam, Maya: maya, Arthur: arthur, [hero]: face };

  // The only timer in the ending. Any change of step or phase clears it first.
  useEffect(() => {
    const delay = leaving ? step.fade : step.ms;
    if (delay === undefined) return;
    const t = setTimeout(() => {
      if (!leaving && step.fade) setLeaving(true);
      else { setLeaving(false); setI(i + 1); }
    }, delay);
    return () => clearTimeout(t);
  }, [i, leaving]);

  // Clicks during a fade are ignored, so a double click cannot skip a line.
  const advance = () => {
    if (!step.skip || leaving) return;
    if (step.fade) setLeaving(true);
    else setI(i + 1);
  };

  const shut = step.type === "lock";
  const inRoom = steps.findIndex((s) => s.type === "report") > i;
  const finale = step.type === "last" || step.type === "end";
  const fade = leaving ? " l8e-leave" : " l8e-enter";

  return <div className="l8-scene l8e" onClick={advance}>
    <img className={"l8-room" + (inRoom ? "" : " dim")} src={room} alt="" />

    {inRoom && <>
      {shut ? <div className="l8-inside"><img src={face} alt={hero} /><img src={liam} alt="Liam" /></div>
        : <div className={"l8-inside l8-group" + (step.attack ? " attack" : "")}>
          {[hero, "Maya", "Arthur", "Liam"].map((n) => <img key={n} src={faces[n]} alt={n}
            className={(n === hero ? "hero" : "l8-appear " + n.toLowerCase()) + (step.who && step.who !== n ? " quiet" : "")} />)}
        </div>}
      <div className={"l8-door a" + (shut ? "" : " opening")} /><div className={"l8-door b" + (shut ? "" : " opening")} />
      {shut && <div className="l8-pair"><img src={face} alt="" /><img src={liam} alt="" /></div>}
    </>}

    {step.type === "lock" && <button key={i} className={"l8-final" + fade}>
      {step.sys ? <span className="sys">{step.text}</span> : <><b>{step.who}</b><br />{step.text}</>}
    </button>}

    {step.type === "talk" && <button key={i} className={"l8-bubble" + fade}>
      {step.who && <span className="l8-face"><img src={faces[step.who]} alt="" /></span>}
      <span>{step.who ? <><b className="l8e-name">{step.who}</b><br />{step.text}</> : <em>{step.text}</em>}</span><i>▸</i>
    </button>}

    {step.type === "title" && <div key={i} className={"l8e-title" + (leaving ? " l8e-leave" : "")}><h2>{step.text}</h2></div>}

    {step.type === "report" && <div className={"l8e-stage" + fade}>
      <section className="l8e-report">
        <header>RAVENBROOK CONFIDENTIAL ARCHIVE</header>
        <h2>{hero}: {identity}</h2>
        <p><i>The hospital's confidential archive record.</i></p>
        <div className="l8e-photos">
          <figure><img className="portrait" src={face} alt={hero} /><figcaption>Patient photograph: {hero}</figcaption></figure>
          <figure className="wide"><img src={oldPhoto} alt="Four people walking along a rocky seashore" /><figcaption>Old photograph</figcaption></figure>
          <figure><img src={e8} alt="Back of a photograph" /><figcaption>Archived record</figcaption></figure>
        </div>
      </section>
    </div>}

    {step.type === "narration" && <div className="l8e-stage">
      <button key={i} className={"l8e-narration" + fade} aria-live="polite"><b>Narrator</b><span>{step.text}</span></button>
    </div>}

    {finale && <>
      <div className="l8-wall" aria-hidden="true">RAVENBROOK CONFIDENTIAL ARCHIVE</div>
      <div className="l8-inside l8-stand">{["Liam", hero, "Maya", "Arthur"].map((n) => <img key={n} src={faces[n]} alt={n} />)}</div>
      <div className="l8-final l8e-enter">
        <p><b>Narrator</b><br />{FINAL_LINE}</p>
        {step.type === "end" && <div className="l8e-enter"><h2>END OF THE ISLE OF SECRETS</h2><button onClick={onExit}>Back to Map</button></div>}
      </div>
    </>}
  </div>;
}
