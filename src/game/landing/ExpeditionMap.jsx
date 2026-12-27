
import { useState } from "react";
import islandMap from "./assets/island-map.png";
import { LEVEL_NOT_CREATED_MESSAGE, getLevelEntry } from "../levels.js";

/* x and y are percentages of the map picture, so markers stay aligned at any size. */
export const PLACES = [
  ["Landing shore", 48, 88, "A cloudy beach where an old expedition crate waits."],
  ["Old campsite", 17, 75, "Abandoned camp gear and a damaged workstation."],
  ["Laboratory", 26, 53, "Silent terminals, filing cabinets and research papers."],
  ["Communication centre", 41, 40, "Radios, old monitors and message archives."],
  ["Restricted territory", 79, 42, "Access panels and locked terminals."],
  ["Recording room", 67, 59, "Audio equipment and old photographs."],
  ["Unmarked site", 52, 27, "A building with no name on any record."],
  ["Last expedition", 64, 13, "Where every clue must come together."],
];

export default function ExpeditionMap({
  game,
  onSave,
  onBack,
  onComplete,
  onEnterLevel,
  adminReview = false,
  selectedLevel,
  onSelectLevel,
  statusNote,
  onStatusNote,
}) {
  const [localPick, setLocalPick] = useState(1);
  const [localNote, setLocalNote] = useState("");

  const pick = selectedLevel ?? localPick;
  const setPick = onSelectLevel ?? setLocalPick;
  const note = statusNote ?? localNote;
  const setNote = onStatusNote ?? setLocalNote;

  const [name, , , about] = PLACES[pick - 1];
  const levelEntry = getLevelEntry(pick);

  // Admin can access every level. Players follow normal progression.
  const open = adminReview || game.unlocked.includes(pick);

  const testing = window.location.hash === "#test";

  const handleEnterLocation = () => {
    if (!open) return;

    const entry = getLevelEntry(pick);
    if (entry?.available && entry.component) {
      setNote("");
      onEnterLevel?.(pick);
    } else {
      setNote(LEVEL_NOT_CREATED_MESSAGE);
    }
  };

  return (
    <main className="exp">
      <header>
        <div>
          <h1>The Isle of Secrets</h1>
          <h2>Expedition Map</h2>
          <p>
            Choose a gold marker. Playing as {adminReview ? (game.hero || "Admin") : game.hero}.
          </p>
          {adminReview && <strong>ADMIN REVIEW MODE</strong>}
        </div>

        <nav>
          <span role="status">{note}</span>

          <button
            onClick={() => {
              if (adminReview) {
                setNote("Saving is disabled in Admin Review Mode");
                return;
              }
              setNote(onSave() ? "Expedition saved" : "Saving is blocked in this browser");
            }}
          >
            Save Expedition
          </button>

          <button onClick={onBack}>Back to Start</button>
        </nav>
      </header>

      <div className="body">
        <div className="stage">
          <div className="chart">
            <img src={islandMap} alt="Island expedition map" />

            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline points={PLACES.map((p) => `${p[1]},${p[2]}`).join(" ")} />
            </svg>

            {PLACES.map(([label, x, y], i) => {
              // Admin sees all markers unlocked.
              const unlocked = adminReview || game.unlocked.includes(i + 1);

              return (
                <button
                  key={label}
                  className={`mark${unlocked ? " open" : ""}${pick === i + 1 ? " on" : ""}`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  onClick={() => {
                    setPick(i + 1);
                    setNote("");
                  }}
                  aria-label={`Level ${i + 1}, ${label}, ${unlocked ? "unlocked" : "locked"}`}
                >
                  {unlocked ? i + 1 : "🔒"}
                </button>
              );
            })}
          </div>
        </div>

        <aside aria-live="polite">
          <p>
            Level {pick}
            {levelEntry?.title ? ` — ${levelEntry.title}` : ""}
          </p>
          <h3>{name}</h3>
          <p>{about}</p>

          <p>
            <strong>
              {game.completed.includes(pick)
                ? "Completed"
                : open
                  ? adminReview ? "Admin Access" : "Unlocked"
                  : "Locked"}
            </strong>
          </p>

          {open ? (
            <button onClick={handleEnterLocation}>
              Enter Location
            </button>
          ) : (
            <p>This location is locked. Complete Level {pick - 1} first.</p>
          )}

          {open && testing && (
            <button onClick={() => onComplete(pick)}>
              Mark complete (test)
            </button>
          )}

          <p>{note}</p>
        </aside>
      </div>
    </main>
  );
}
