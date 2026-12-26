import { useState } from "react";
import "./game.css";
import ethan from "./assets/ethan.png";
import liam from "./assets/liam.png";
import maya from "./assets/maya.png";
import arthur from "./assets/arthur.png";
import island from "./assets/island.jpg";

const IMG = { Ethan: ethan, Liam: liam, Maya: maya, Arthur: arthur };

const STORY = [
  [null, "Four friends went on a voyage to collect treasure. After days at sea, a lost island rose out of the mist."],
  ["Ethan", "This is Ethan, who leads the way and cannot walk past an unanswered question."],
  ["Liam", "This is Liam, Ethan's loyal companion on the voyage."],
  ["Maya", "This is Maya, who notices what the others miss."],
  ["Arthur", "This is Arthur, the oldest of the four and the most cautious."],
  ["Ethan", "Four of us crossed the sea for one reason: the legendary treasure hidden on this island."],
  ["Maya", "It looks abandoned. But someone has explored it before us. Look at what they left behind."],
  ["Arthur", "An old expedition crate, and a message in code. Nobody hides a message without a reason."],
  ["Liam", "Then we read it, follow the trail and stick together."],
  ["Ethan", "Recordings, photographs, locked files... whatever this island is keeping, we'll find out."],
];

/* name, x, y. Names never reveal the asylum or mark the treasure. */
const PLACES = [
  ["Landing shore", 150, 380], ["Old campsite", 270, 320], ["Laboratory", 200, 200], ["Communication centre", 340, 125],
  ["Restricted territory", 520, 160], ["Recording room", 440, 285], ["Unmarked site", 610, 340], ["Last expedition", 660, 225],
];

const Tree = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0q6-16 2-34" stroke="#6b4a2c" strokeWidth="5" fill="none" />
    <path d="M2-34q-22-10-30 8q16-10 30-8q-12-24-32-16q22-2 32 16q4-26 28-20q-20 4-28 20q22-12 32 8q-16-14-32-8z" fill="#2f5d3a" />
  </g>
);

const Land = () => (
  <>
    <path d="M55 370Q40 260 130 195Q145 85 300 65Q440 25 570 98Q745 135 745 250Q750 385 610 410Q500 455 370 415Q260 455 160 430Q65 425 55 370Z" fill="#d9c794" stroke="#cfe3df" strokeWidth="12" />
    <path d="M90 355Q80 270 158 215Q170 112 305 93Q430 55 550 122Q712 152 712 250Q712 355 600 380Q495 425 372 385Q260 418 175 400Q100 400 90 355Z" fill="#6d8a55" />
    <path d="M270 255L335 150L375 210L400 180L470 255Z" fill="#7c8072" />
    <path d="M335 150l-22 36l20-6l14 10z" fill="#e8ebe4" />
    <path className="river" d="M385 230Q330 290 370 330T340 410" fill="none" stroke="#6fa9ae" strokeWidth="9" />
    {[[125,330],[180,295],[300,385],[325,360],[240,165],[420,110],[590,170],[660,320],[540,375],[125,265],[480,350]].map(([x, y]) => <Tree key={x + "-" + y} x={x} y={y} />)}
  </>
);

export default function IsleOfSecrets() {
  const [screen, setScreen] = useState("land");
  const [line, setLine] = useState(0);
  const [pick, setPick] = useState(0);
  const [who, text] = STORY[line];

  return (
    <div className="ios">

      {screen === "land" && (
        <main className="land">
          <img className="backdrop" src={island} alt="" />
          <header>
            <h1>Isle of Secrets</h1>
            <p>Four travellers. One legendary treasure. An island that remembers everyone who came before.</p>
            <button onClick={() => { setLine(0); setScreen("story"); }}>Start Expedition</button>
          </header>
          <div className="crew">
            {["Liam", "Maya", "Ethan", "Arthur"].map((n) => (
              <figure key={n} className={n === "Ethan" ? "lead" : undefined}>
                <img src={IMG[n]} alt={n} />
                <figcaption>{n}</figcaption>
              </figure>
            ))}
          </div>
        </main>
      )}

      {screen === "story" && (
        <main className="story">
          <img className="backdrop" src={island} alt="" />
          {who && <img key={who} className="actor" src={IMG[who]} alt={who} />}
          <div className="talk" aria-live="polite">
            <h2>{who || "The voyage"}</h2>
            <p>{text}</p>
            <div>
              <button onClick={() => setScreen("map")}>Skip story</button>
              <button onClick={() => (line < STORY.length - 1 ? setLine(line + 1) : setScreen("map"))}>Continue</button>
            </div>
          </div>
        </main>
      )}

      {screen === "map" && (
        <main className="hud">
          <h1>Expedition map</h1>
          <div className="map">
            <svg viewBox="0 0 800 480">
              {[40, 110, 450].map((y) => <path key={y} className="wave" d={`M20 ${y}q25-12 50 0t50 0M640 ${y + 15}q25-12 50 0t50 0`} stroke="#a9cdd0" strokeWidth="3" fill="none" />)}
              <Land />
              <g transform="translate(720 420)" className="wave"><path d="M-34 0h68l-14 18h-40z" fill="#5a3a25" /><path d="M0-4v-42l28 36z" fill="#eee6d0" /></g>
              <polyline points={PLACES.map((p) => `${p[1]},${p[2]}`).join(" ")} fill="none" stroke="#fff3d0" strokeWidth="4" strokeDasharray="8 9" />
              {PLACES.map(([name, x, y], i) => (
                <g key={name} className="pin" role="button" tabIndex="0" aria-label={name} onClick={() => setPick(i)} onKeyDown={(e) => e.key === "Enter" && setPick(i)}>
                  {i === 0 && <circle className="pulse" cx={x} cy={y} r="18" fill="none" />}
                  <circle cx={x} cy={y} r={pick === i ? 23 : 18} fill={i === 0 ? "#d8b15a" : "#a7aca8"} />
                  <text x={x} y={y + 6} textAnchor="middle" fontWeight="700">{i + 1}</text>
                </g>
              ))}
            </svg>
          </div>
          <div className="talk">
            <h2>{PLACES[pick][0]}</h2>
            <p>{pick ? "Locked. Finish the earlier locations first." : "Explore the campsite and find the old expedition crate with its encrypted message. Level 1 puzzles will appear here once your team adds them."}</p>
            <div><button onClick={() => setScreen("land")}>Back to start</button></div>
          </div>
        </main>
      )}
    </div>
  );
}
