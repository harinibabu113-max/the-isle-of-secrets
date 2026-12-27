
import { useEffect, useState } from "react";
import "./game.css";
import ExpeditionMap from "./ExpeditionMap.jsx";
import { newGame, loadGame, saveGame, completeLevel } from "./saveManager.js";
import ethan from "./assets/ethan.png";
import liam from "./assets/liam.png";
import maya from "./assets/maya.png";
import arthur from "./assets/arthur.png";
import lara from "./assets/lara.png";
import island from "./assets/island.jpg";
import AdminLogin from "./AdminLogin.jsx";

const IMG = { Ethan: ethan, Liam: liam, Maya: maya, Arthur: arthur, Lara: lara };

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
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminReview, setAdminReview] = useState(false);
  const [saved, setSaved] = useState(() => loadGame());
  const [game, setGame] = useState(newGame);
  const [screen, setScreen] = useState("land");
  const [line, setLine] = useState(0);
  const [choice, setChoice] = useState(null);

  /* autosave once a protagonist exists */
  useEffect(() => {
    if (game.hero && saveGame(game)) setSaved(game);
  }, [game]);

  const go = (next) => {
    setLine(0);
    setScreen(next);
  };

  const fresh = () => {
    setAdminReview(false);
    setGame(newGame());
    setChoice(null);
    go("intro");
  };

  const resume = () => {
    setAdminReview(false);
    setGame(saved);
    go(saved.introDone ? "map" : "talk");
  };

  const finish = () => {
    setGame((g) => ({ ...g, introDone: true }));
    go("map");
  };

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
              <button onClick={fresh}>Start Expedition</button>
              {saved && <button onClick={resume}>Continue Expedition</button>}
              <button onClick={() => setShowAdminLogin(true)}>Admin</button>
            </div>
          </header>
          <div className="crew">
            {["Liam", "Maya", "Ethan", "Arthur"].map((n) => (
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
            disabled={!choice}
            onClick={() => {
              setGame({ ...newGame(), hero: choice });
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
          adminReview={adminReview}
          onSave={() => saveGame(game)}
          onBack={() => {
            setAdminReview(false);
            go("land");
          }}
          onComplete={(id) => {
            if (!adminReview) {
              setGame((g) => completeLevel(g, id));
            }
          }}
        />
      )}

      {showAdminLogin && (
        <AdminLogin
          onClose={() => setShowAdminLogin(false)}
          onSuccess={() => {
            setShowAdminLogin(false);
            setAdminReview(true);
            go("map");
          }}
        />
      )}
    </div>
  );
}
