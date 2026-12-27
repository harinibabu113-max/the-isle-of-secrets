import { useState } from "react";
import { getLevelEntry } from "../levels.js";

/* Developer / demonstration mode (#level3, #level4). Runs in memory only:
   it never reads or writes the player's saved expedition. */
export default function DevLevel({ id }) {
  const [hero, setHero] = useState(null);
  const Level = getLevelEntry(id).component;
  if (!hero) {
    return (
      <main style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", background: "#0a1012", color: "#e9dfc6", font: "16px system-ui", textAlign: "center", padding: 20 }}>
        <p>Developer test mode · Level {id} · your saved expedition is not touched</p>
        <div style={{ display: "flex", gap: 12 }}>
          {["Ethan", "Lara"].map((n) => <button key={n} onClick={() => setHero(n)} style={{ padding: "12px 28px", cursor: "pointer" }}>Play as {n}</button>)}
        </div>
        <a href="#" style={{ color: "#d8b15a" }}>Back to the game</a>
      </main>
    );
  }
  return <Level hero={hero} sandbox onExit={() => { window.location.hash = ""; }} onFinish={() => { window.location.hash = id === 3 ? "level4" : ""; }} />;
}
