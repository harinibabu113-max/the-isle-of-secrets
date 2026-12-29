import * as cloud from "../../landing/expedition.js";
import { useMemo, useState } from "react";
import "./Level7.css";
import { Puzzle } from "./Puzzles";
import { Chapter, Talk } from "./Scenes";
import Table from "./Table";
import Inbox from "./Inbox";
import ethanImg from "./assets/ethan.webp";
import laraImg from "./assets/lara.webp";
import liamImg from "./assets/liam.webp";
import hospitalFragment from "./assets/hospital-map-fragment.webp";

export default function Level7({ game, onComplete, onExit }) {
  const savedState = cloud.checkpoint(7);
  const hero = game?.hero || "Ethan";
  const [scene,setScene] = useState(savedState.scene ?? "chapter");
  const [line,setLine] = useState(savedState.line ?? 0);
  const [stage,setStage] = useState(savedState.stage ?? 1);
  const [notes,setNotes] = useState(savedState.notes ?? "");
  const [done,setDone] = useState(savedState.done ?? []);
  cloud.useCheckpoint(7, {hero: hero, scene, line, stage, notes, done}, {evidence:done.map(i=>({evidenceName:["Reassembled map","Decoded plates","Invitation"][i-1]}))});


  const story = useMemo(() => [
    {who:hero, text:"This looks like part of an old medical floor plan. The paper is torn, but some room labels are still visible."},
    {who:hero, text:"Why would a hospital map be hidden in the recording room? I should examine this fragment."},
    {who:"Liam", text:"Wait... is that a map piece? I've been searching for you. I found another piece nearby."},
    {who:hero, text:"You have one too? Let me see. The torn edges might fit together."},
    {who:"Liam", text:"If these match, they may show where the rest of the clues lead. Let's put them together."},
  ],[hero]);

  function completeStage(next) {
    setDone(old => old.includes(stage) ? old : [...old,stage]);
    
    if (next === 4) { setScene("ending"); onComplete?.(7); }
    else { setStage(next); }
  }

  return <main className="l7">
    <header className="l7-top"><div><b>THE ISLE OF SECRETS</b><small>LEVEL 7 · THE REUNION</small></div>
      <div className="l7-dots">{[1,2,3].map(n=><i key={n} className={done.includes(n)?"done":stage===n&&scene==="play"?"active":""}/>)}</div>
      <span />
    </header>

    {scene==="chapter" && <Chapter hero={hero} img={hero==="Lara"?laraImg:ethanImg} onEnter={()=>setScene("found")} onBack={onExit}/>}

    {scene==="found" && <section className="l7-card">
      <span className="l7-kicker">A FRAGMENT FROM THE RECORDING ROOM</span>
      <h1>You have found a piece of a map.</h1>
      <p className="l7-lead">Beneath the photograph sleeve, the protagonist finds a torn piece of an old medical building's floor plan.</p>
      <figure className="l7-fragment">
        <img src={hospitalFragment} alt="The right-hand torn fragment of an old hospital floor plan" />
        <figcaption>TORN MAP FRAGMENT — PART A</figcaption>
      </figure>
      <button onClick={()=>setScene("story")}>Continue</button>
    </section>}

    {scene==="story" && <Talk hero={hero} heroImg={hero==="Lara"?laraImg:ethanImg} liamImg={liamImg} story={story} line={line} onNext={()=>line<story.length-1?setLine(line+1):setScene("play")}/>}
    {scene==="play" && stage===1 && <Table onSolved={()=>completeStage(2)}/>}
    {scene==="play" && stage===3 && <Inbox onSolved={()=>completeStage(4)}/>}
    {scene==="play" && stage===2 && <Puzzle key={stage} stage={stage} notes={notes} setNotes={setNotes} onSolved={()=>completeStage(stage+1)}/>}

    {scene==="ending" && <section className="l7-card l7-ending"><span className="l7-kicker">LEVEL 7 COMPLETE</span><h1>The door recognizes something.</h1><p className="l7-lead">The genuine invitation leads the pair through the hospital's archive passage. At the end stands a secured door. Liam has already tried every route he knows.</p><div className="l7-dialogue"><div className="l7-portrait">L</div><div><b>Liam</b><p>I've tried everything, but this door won't open. Maybe you can give it a try. Only you can open it, {hero}.</p></div></div><p className="l7-lead">The door remains locked. Its screen waits for an identity neither of them understands yet.</p><button onClick={()=>{onComplete?.(7);onExit()}}>Return to Map</button><button onClick={()=>{onComplete?.(7);onExit()}}>Back to Map</button></section>}
  </main>;
}
