import { useState, useEffect } from "react";

// Put the reference map image in client/public/assets/ and set its path here.
const MAP_IMAGE = "";

/* Add your team's puzzles here, by level number:
   1: [{ title, context, evidence, answer, hints: [], explain, reward }]  */
const PUZZLES = {};

const CAST = {
  Ethan: { hair: "#6b3f22", skin: "#f1c29b", top: "#8a7a4f", legs: "#4a4032", hat: "#7a5a36", pack: true },
  Liam: { hair: "#2b1d16", skin: "#c98e66", top: "#3f6275", legs: "#2f3338" },
  Maya: { hair: "#f2c84b", skin: "#f6cdae", top: "#1f8a86", legs: "#5a3b2a", female: true },
  Arthur: { hair: "#8d8a85", skin: "#e8b48f", top: "#56493c", legs: "#3b4a5a", hat: "#4a2f20", beard: true },
};

function Person({ name, size = 90 }) {
  const c = CAST[name];
  const line = { stroke: "#2a1a14", strokeWidth: 2.5, strokeLinejoin: "round" };
  return (
    <svg viewBox="0 0 100 150" width={size} height={size * 1.5} role="img" aria-label={name}>
      {c.female && <path d="M25 35Q22 5 52 8Q82 8 76 45Q96 70 82 105Q70 92 72 72L28 62Z" fill={c.hair} {...line} />}
      {c.pack && <rect x="18" y="76" width="20" height="36" rx="8" fill="#6e4b2c" {...line} />}
      <path d="M36 108h12v32H34zM52 108h12l2 32H52z" fill={c.legs} {...line} />
      <path d="M32 76Q50 66 68 76L70 110H30Z" fill={c.top} {...line} />
      {c.female && <path d="M32 100H68L78 124H22Z" fill={c.top} {...line} />}
      <path d="M32 79L23 106M68 79L77 106" stroke={c.skin} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="50" cy="42" rx="27" ry="29" fill={c.skin} {...line} />
      {c.beard && <path d="M25 48Q28 78 50 78Q72 78 75 48Q66 62 50 56Q34 62 25 48Z" fill="#bdb8b0" {...line} />}
      <path d="M23 40Q22 12 50 12Q78 12 77 40Q66 36 60 23Q46 38 23 40Z" fill={c.hair} {...line} />
      {c.hat && <path d="M14 27Q30 22 30 20Q32 2 50 6Q68 2 70 20Q70 22 86 27Q50 36 14 27Z" fill={c.hat} {...line} />}
      <path d="M34 39q6-4 11 0M55 39q6-4 11 0" fill="none" {...line} />
      <circle cx="40" cy="46" r="3.5" fill="#1d1410" />
      <circle cx="60" cy="46" r="3.5" fill="#1d1410" />
      {c.female && <path d="M36 44l-5-3M64 44l5-3" {...line} />}
      <path d="M50 47l-2 8h4" fill="none" {...line} strokeWidth="1.8" />
      <path d="M43 61q7 5 14 0" fill="none" stroke={c.female ? "#c0445a" : "#7a3b30"} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const LEVELS = [
  ["The Treasure Hunt Begins", "Four travellers land on a tropical island, hunting a legendary treasure. An old supply crate holds an encrypted message.", 18, 82],
  ["The First Disappearance", "One traveller vanishes. An abandoned workstation shows suspicious system activity.", 33, 66],
  ["The Abandoned Laboratory", "Computers, research papers and digital evidence sit in a hidden laboratory.", 17, 46],
  ["The Communication Centre", "Intercepted messages and photographs of the missing fill an old radio room.", 36, 27],
  ["The Restricted Territory", "Access panels and locked terminals guard confidential records.", 55, 45],
  ["The Recording Room", "Recordings, photographs and a torn map. Your companions notice you have changed.", 72, 66],
  ["The Forgotten Destination", "The map leads to a nameless, abandoned building with long corridors.", 82, 42],
  ["The Final Expedition", "Every clue must now come together to reach the treasure.", 68, 17],
];

const INTRO = [
  ["Ethan", "We made it. If the old stories are true, the treasure is somewhere on this island."],
  ["Liam", "Looks deserted. Let's search the coast first."],
  ["Maya", "Someone has been here before us. Look at those crates."],
  ["Arthur", "Stay together, all of you. We don't know this place."],
];

const KEY = "isle-save";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };

export default function IsleOfSecrets() {
  const [save, setSave] = useState(() => load() || { solved: {}, started: false });
  const [screen, setScreen] = useState("home");
  const [line, setLine] = useState(0);
  const [level, setLevel] = useState(0);
  const [input, setInput] = useState("");
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} }, [save]);

  const list = PUZZLES[level + 1] || [];
  const done = (i) => (PUZZLES[i + 1]?.length ?? 0) > 0 && PUZZLES[i + 1].every((_, p) => save.solved[`${i}-${p}`]);
  const next = list.findIndex((_, p) => !save.solved[`${level}-${p}`]);
  const puzzle = list[next];

  const check = () => {
    if (input.trim().toLowerCase() === String(puzzle.answer).toLowerCase()) {
      setSave({ ...save, solved: { ...save.solved, [`${level}-${next}`]: true } });
      setMsg(`Correct. ${puzzle.explain || ""}`);
      setInput("");
    } else setMsg("Not it. Check the evidence again.");
  };

  return (
    <div className="isle">
      <style>{`
        .isle{min-height:100vh;background:#cbd2cd;color:#26302a;font-family:Inter,system-ui,sans-serif;padding:16px;box-sizing:border-box;text-align:center}
        .isle h1,.isle h2{font-family:Cinzel,Georgia,serif;margin:8px 0}
        .isle button{background:#2f4a38;color:#f5f0e1;border:2px solid #b49a55;border-radius:6px;padding:10px 18px;margin:4px;cursor:pointer;font:inherit}
        .isle button:disabled{opacity:.45;cursor:not-allowed}
        .card{background:#efe6ce;border:2px solid #7b6a45;border-radius:10px;padding:16px;max-width:620px;margin:12px auto}
        .row{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
        .map{position:relative;max-width:820px;margin:auto;aspect-ratio:4/3}
        .map>svg,.map>img{width:100%;height:100%;object-fit:cover;border-radius:12px}
        .map button{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;padding:0;margin:0}
      `}</style>

      {screen === "home" && <>
        <h1>Isle of Secrets</h1>
        <p>Every clue hides a truth. Every secret leads deeper.</p>
        <div className="row">{Object.keys(CAST).map((n) => <figure key={n}><Person name={n} /><figcaption>{n}</figcaption></figure>)}</div>
        <button onClick={() => { setLine(0); setScreen("intro"); }}>Start expedition</button>
        {save.started && <button onClick={() => setScreen("map")}>Continue expedition</button>}
      </>}

      {screen === "intro" && <div className="card">
        <Person name={INTRO[line][0]} size={130} />
        <h2>{INTRO[line][0]}</h2>
        <p>{INTRO[line][1]}</p>
        <button onClick={() => {
          if (line < INTRO.length - 1) setLine(line + 1);
          else { setSave({ ...save, started: true }); setScreen("map"); }
        }}>Continue</button>
      </div>}

      {screen === "map" && <>
        <h2>Island map</h2>
        <div className="map">
          {MAP_IMAGE ? <img src={MAP_IMAGE} alt="Island map" /> :
            <svg viewBox="0 0 100 75" preserveAspectRatio="none">
              <rect width="100" height="75" fill="#8fa8ad" />
              <path d="M8 62Q2 40 18 28Q28 8 48 16Q66 2 80 14Q96 28 90 46Q94 66 68 62Q52 74 36 66Q18 72 8 62Z" fill="#7f9464" stroke="#d8c99b" strokeWidth="2.5" />
              <path d="M40 40l8-16 8 16M50 42l6-12 7 12" fill="#8b8b7c" />
              <polyline points={LEVELS.map((l) => `${l[2]},${l[3] * 0.75}`).join(" ")} fill="none" stroke="#5a3b22" strokeWidth=".7" strokeDasharray="2 1.5" />
            </svg>}
          {LEVELS.map(([title, , x, y], i) => (
            <button key={title} title={title} aria-label={`Level ${i + 1}: ${title}`} style={{ left: `${x}%`, top: `${y}%` }}
              disabled={!preview && i > 0 && !done(i - 1)}
              onClick={() => { setLevel(i); setMsg(""); setInput(""); setScreen("level"); }}>
              {done(i) ? "✓" : i + 1}
            </button>
          ))}
        </div>
        <label><input type="checkbox" checked={preview} onChange={(e) => setPreview(e.target.checked)} /> Team preview: open all levels</label>
        <div><button onClick={() => setScreen("home")}>Home</button></div>
      </>}

      {screen === "level" && <div className="card">
        <h2>Level {level + 1}: {LEVELS[level][0]}</h2>
        <Person name="Ethan" />
        <p>{LEVELS[level][1]}</p>
        {puzzle ? <>
          <h3>{puzzle.title}</h3>
          <p>{puzzle.context}</p>
          <pre style={{ whiteSpace: "pre-wrap" }}>{puzzle.evidence}</pre>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} aria-label="Your answer" />
          <button onClick={check}>Check answer</button>
          {puzzle.hints?.[0] && <details><summary>Hint</summary>{puzzle.hints.map((h) => <p key={h}>{h}</p>)}</details>}
        </> : <p>{done(level) ? "Level complete." : "No puzzles added for this level yet."}</p>}
        <p role="status">{msg}</p>
        <button onClick={() => setScreen("map")}>Back to map</button>
      </div>}
    </div>
  );
}
