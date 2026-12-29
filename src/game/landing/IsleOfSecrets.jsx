
import * as cloud from "./expedition.js";
import { useRef, Component, useEffect, useState } from "react";
import "./game.css";
import ExpeditionMap from "./ExpeditionMap.jsx";
import { newGame, saveGame, completeLevel, clearLevel } from "./saveManager.js";
import { getLevelEntry } from "../levels.js";
import ethan from "./assets/ethan.png";
import liam from "./assets/liam.png";
import maya from "./assets/maya.png";
import arthur from "./assets/arthur.png";
import lara from "./assets/lara.png";
import island from "./assets/island.jpg";

const IMG = { Ethan: ethan, Liam: liam, Maya: maya, Arthur: arthur, Lara: lara };

class LevelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ios">
          <main className="story choose">
            <div className="talk" role="alert">
              <h2>Level {this.props.levelId} Unavailable</h2>
              <p>Something went wrong while loading this level.</p>
              <div>
                <button type="button" onClick={this.props.onExit}>
                  Back to Map
                </button>
              </div>
            </div>
          </main>
        </div>
      );
    }
    return this.props.children;
  }
}

const INTRO = [
  [null, "Four friends went on a voyage to collect treasure. After days at sea, a lost island rose out of the mist."],
  ["Ethan", "This is Ethan: curious and determined. He cannot walk past an unanswered question."],
  ["Liam", "This is Liam: loyal and steady, the one who keeps everyone together."],
  ["Maya", "This is Maya: sharp-eyed. She notices what the others miss."],
  ["Arthur", "This is Arthur: the oldest of the four, patient and cautious."],
];

/* "hero" is replaced by the chosen protagonist. */
const TALK = [
  ["hero", "Four of us crossed the sea for one reason: the legendary treasure hidden on this island."],
  ["Maya", "It looks abandoned. But someone has explored it before us. Look at what they left behind."],
  ["Arthur", "An old expedition crate, and a message in code. Nobody hides a message without a reason."],
  ["Liam", "Then we read it, follow the trail and stick together."],
  ["hero", "Recordings, photographs, locked files... whatever this island is keeping, we'll find out."],
];

export default function IsleOfSecrets() {
  const [saved, setSaved] = useState(null);
  const [busy,setBusy] = useState(true);
  const finishing=useRef(null);
  useEffect(()=>{
    let mounted=true;
    const boot=async()=>{
      try {
        const latest=await cloud.restore();
        if(mounted) setSaved(latest);
      }catch(error){if(mounted) cloud.warn(error)}
      finally{if(mounted) setBusy(false)}
    };
    const timer=setTimeout(boot,0);
    return ()=>{mounted=false;clearTimeout(timer)};
  },[]);
  const [game, setGame] = useState(newGame);
  const [screen, setScreen] = useState("land");
  const [line, setLine] = useState(0);
  const [choice, setChoice] = useState(null);
  const [activeLevelId, setActiveLevelId] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [mapNotice, setMapNotice] = useState("");

  /* autosave once a protagonist exists in normal gameplay */
  useEffect(() => {
    if (game.hero) {
      saveGame(game);
    }
  }, [game]);

  const go = (next) => {
    setLine(0);
    setScreen(next);
  };

  const persistNormalGame = (nextGame) => {
    if (nextGame.hero) {
      saveGame(nextGame);
      setSaved(nextGame);
    }
  };

  const fresh = () => {
    setActiveLevelId(null);
    setSelectedLevel(1);
    setMapNotice("");
    setGame(newGame());
    setChoice(null);
    go("intro");
  };

  const resume = () => {
    const latest = saved;
    if (!latest) return;
    setActiveLevelId(null);
    setSelectedLevel(Math.max(...latest.unlocked));
    setMapNotice("");
    setGame(latest);
    go(latest.introDone ? "map" : "talk");
  };

  const finish = () => {
    cloud.intro();
    const nextGame = { ...game, introDone: true };
    setGame(nextGame);
    persistNormalGame(nextGame);
    go("map");
  };

  const handleEnterLevel = async (levelId) => {
    if(busy) return;
    const canAccess = game.unlocked.includes(levelId);
    const entry = getLevelEntry(levelId);
    if (!canAccess || !entry?.available || !entry.component) {
      return;
    }
    setBusy(true);
    try { await cloud.enter(levelId,game.completed.includes(levelId)); }
    catch(error){ cloud.warn(error); return; }
    finally { setBusy(false); }
    setSelectedLevel(levelId);
    setActiveLevelId(levelId);
    setMapNotice("");
    go("level");
  };

  const handleExitLevel = async () => {
    if(finishing.current && !await finishing.current) return;
    cloud.leave();
    setActiveLevelId(null);
    go("map");
  };

  const handleCompleteLevel = (id, keepCard = false) => {
    if (screen !== "level" || activeLevelId !== id || (!game.unlocked.includes(id))) return false;
    if(finishing.current) return finishing.current;
    const commit=async()=>{
      try {
        if(!game.completed.includes(id)){
          // Let the final React checkpoint reach the ordered write queue first.
          await new Promise(resolve=>setTimeout(resolve,0));
          await cloud.complete(id);
          const updated=completeLevel(game,id);
          setGame(updated);
          persistNormalGame(updated);
        }
        setSelectedLevel(id < 8 ? id+1 : id);
        setMapNotice(
            `Level ${id} completed!${id<8 ? " Level "+(id+1)+" is now unlocked." : ""}`);
        if(!keepCard){ cloud.leave(); setActiveLevelId(null); go("map"); }
        return true;
      }catch(error){cloud.warn(error);return false}
    };
    finishing.current=commit().finally(()=>{finishing.current=null});
    return finishing.current;
  };

  const activeLevelEntry = activeLevelId ? getLevelEntry(activeLevelId) : null;
  const ActiveLevelComponent = activeLevelEntry?.available ? activeLevelEntry.component : null;

  if (screen === "level" && activeLevelEntry && ActiveLevelComponent) {
    return (
      <LevelErrorBoundary levelId={activeLevelEntry.id} onExit={handleExitLevel}>
        <ActiveLevelComponent
          key={activeLevelEntry.id}
          game={game}
          hero={game.hero}
          onComplete={() => handleCompleteLevel(activeLevelId, [1,2,7,8].includes(activeLevelId))}
          onFinish={() => handleCompleteLevel(activeLevelId)}
          onBack={handleExitLevel}
          onExit={handleExitLevel}
        />
      </LevelErrorBoundary>
    );
  }

  const lines = screen === "talk" ? TALK : INTRO;
  const [speaker, text] = lines[Math.min(line, lines.length - 1)];
  const who = speaker === "hero" ? game.hero : speaker;

  const next = () => {
    if (line < lines.length - 1) setLine(line + 1);
    else if (screen === "intro") go("choose");
    else finish();
  };

  return (
    <div className="ios">
      {screen === "land" && (
        <main className="land">
          <img className="backdrop" src={island} alt="" />
          <header>
            <h1>Isle of Secrets</h1>
            <p>Four travellers. One legendary treasure. An island that remembers everyone who came before.</p>
            <div className="row">
              <button disabled={busy} onClick={fresh}>Start Expedition</button>
              {saved && <button onClick={resume}>Continue Expedition</button>}
            </div>
          </header>
          <div className="crew">
            {["Liam", "Maya", saved?.hero || "Ethan", "Arthur"].map((n) => (
              <figure key={n}>
                <img src={IMG[n]} alt={n} />
                <figcaption>{n}</figcaption>
              </figure>
            ))}
          </div>
        </main>
      )}

      {(screen === "intro" || screen === "talk" || screen === "begin") && (
        <main className="story">
          <img className="backdrop" src={island} alt="" />
          {screen === "begin" ? (
            <>
              <img className="actor" src={IMG[game.hero]} alt={game.hero} />
              <div className="talk">
                <p>You are {game.hero}. Your expedition begins here.</p>
                <div>
                  <button onClick={() => go("talk")}>Continue</button>
                </div>
              </div>
            </>
          ) : (
            <>
              {who && <img key={who} className="actor" src={IMG[who]} alt={who} />}
              <div className="talk" aria-live="polite">
                <h2>{who || "The voyage"}</h2>
                <p>{text}</p>
                <div>
                  <button onClick={() => (screen === "intro" ? go("choose") : finish())}>Skip</button>
                  <button onClick={next}>Continue</button>
                </div>
              </div>
            </>
          )}
        </main>
      )}

      {screen === "choose" && (
        <main className="story choose">
          <img className="backdrop" src={island} alt="" />
          <h2>Choose your protagonist</h2>
          <div className="row">
            {["Ethan", "Lara"].map((n) => (
              <button
                key={n}
                className="card"
                aria-pressed={choice === n}
                onClick={() => setChoice(n)}
              >
                <img src={IMG[n]} alt="" />
                {n}
              </button>
            ))}
          </div>
          <button
            disabled={!choice || busy}
            onClick={async () => {
              setBusy(true);
              try {await cloud.start(choice)} catch(error){cloud.warn(error);return}
              finally{setBusy(false)}
              clearLevel(3);
              clearLevel(4);
              const nextGame = { ...newGame(), hero: choice };
              setGame(nextGame);
              persistNormalGame(nextGame);
              go("begin");
            }}
          >
            Confirm
          </button>
        </main>
      )}

      {screen === "map" && (
        <ExpeditionMap
          game={game}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          statusNote={mapNotice}
          onStatusNote={setMapNotice}
          onSave={async () => {
            try { await cloud.flush() } catch(error){cloud.warn(error);return false}
            saveGame(game);
            const ok = true;
            if (ok && game.hero) setSaved(game);
            return ok;
          }}
          onBack={() => {
            if(busy) return;
            setActiveLevelId(null);
            setMapNotice("");
            go("land");
          }}
          onEnterLevel={handleEnterLevel}
        />
      )}

    </div>
  );
}
