import * as cloud from "../../landing/expedition.js";
import { useRef, useState } from "react";
import "./level1.css";
import { DialogueBox, useDialogue } from "../../shared/Dialogue.jsx";
import arthurProfile from "../../landing/assets/arthur.png";
import liamProfile from "../../landing/assets/liam.png";
import mayaProfile from "../../landing/assets/maya.png";
import ethanProfile from "../../landing/assets/ethan.png";
import laraProfile from "../../landing/assets/lara.png";

/**
 * Level 1 — Landing Shore (The Treasure Hunt Begins)
 *
 * Provisional props:
 * - hero: string | null      Chosen protagonist name ("Ethan" | "Lara")
 * - onComplete: () => void   Called once after all three major puzzles are solved
 * - onBack: () => void       Returns to the Expedition Map
 */

const LETTER_LINES = [
  { lead: "N", rest: "ear the driftwood line, watch the tide mark before dusk." },
  { lead: "O", rest: "ld canvas crates sit half-buried beneath the palms." },
  { lead: "R", rest: "ed ribbons tied to two stones mark the dry path." },
  { lead: "T", rest: "he second lantern failed when the wind turned cold." },
  { lead: "H", rest: "old steady past the reef — check the photographs next." },
];

const PHOTOS = [
  { id: 1, title: "Driftwood Beach", time: "08:10", theme: "beach", anomaly: false },
  { id: 2, title: "Camp Clearing", time: "09:05", theme: "camp", anomaly: false },
  { id: 3, title: "Rocky Ridge", time: "10:20", theme: "ridge", anomaly: false },
  { id: 4, title: "Signal Point", time: "12:15", theme: "signal", anomaly: true },
  { id: 5, title: "Palm Inlet", time: "13:40", theme: "inlet", anomaly: false },
  { id: 6, title: "Tide Pools", time: "15:00", theme: "pools", anomaly: false },
];

const GRID_ROWS = ["A", "B", "C", "D", "E"];
const GRID_COLS = [1, 2, 3, 4, 5];
const START_CELL = "C1";
const TARGET_CELL = "D4";
const SOLUTION_PATH = ["C1", "B1", "B4", "D4"];

const CIPHER_TEXT = "DQFKRU";
const CIPHER_ANSWER = "ANCHOR";
const CIPHER_SHIFT = 3;

const CHEST_SOCKETS = [
  { id: "direction", label: "Direction", expected: "NORTH" },
  { id: "coordinate", label: "Coordinate", expected: "D4" },
  { id: "cipher", label: "Cipher Key", expected: "ANCHOR" },
];

const CHEST_TOKENS = ["B2", "SOUTH", "ANCHOR", "HARBOR", "D4", "NORTH"];

const MAX_HINTS = 3;

const L1_DIALOGUE = {
  scene1: [
    ["Liam", "Finally! After all those days of searching, we're actually here!"],
    ["Maya", "This island looks nothing like the pictures we found. Are we sure this is the right place?"],
    ["Arthur", "According to the old expedition records, this is where the treasure was last reported."],
    ["hero", "Then let's stop wasting time. The sooner we find the clues, the sooner we'll find the treasure."],
    ["Liam", "Hold on! There's something written on this old letter."],
    ["Maya", "It looks like an ordinary letter. I don't see anything special."],
    ["Arthur", "Sometimes, the most important information isn't visible at first glance."],
    ["hero", "Let's examine it carefully."],
  ],
  p1Before: [
    ["Liam", "There's something unusual about this letter. Maybe we're overlooking something."],
    ["Maya", "What if the message isn't actually written on the surface?"],
    ["Arthur", "Investigate it. There may be more to this letter than meets the eye."],
  ],
  p1After: [
    ["hero", "I found it! There's a hidden message!"],
    ["Liam", "Brilliant! It points us towards another location."],
    ["Maya", "Looks like our journey is just getting started."],
  ],
  p2Before: [
    ["Arthur", "This map seems incomplete. There are some strange markings around it."],
    ["Liam", "Maybe they're coordinates?"],
    ["Maya", "But how do we know which direction to follow?"],
    ["hero", "Let's connect the markings and figure out where they lead."],
  ],
  p2After: [
    ["hero", "I've got the coordinates!"],
    ["Liam", "That's our next destination. Let's move!"],
    ["Arthur", "Good work. But don't assume everything ahead will be this simple."],
  ],
  p3Before: [
    ["Maya", "Wait! There's a chest buried beneath these old stones."],
    ["Liam", "Finally! The treasure!"],
    ["Arthur", "Don't get excited yet. It's locked."],
    ["hero", "We've collected enough clues. There must be a way to open it."],
  ],
  p3After: [
    ["hero", "It's open!"],
    ["Liam", "But... there's no treasure inside?"],
    ["Maya", "There's a document. Look at the symbol on it."],
    ["Arthur", "This isn't a treasure record. It's pointing towards another place."],
    ["hero", "Then that's where we're going next."],
  ],
  complete: [
    ["Liam", "Well, that was unexpected!"],
    ["Maya", "We came looking for treasure, but all we've found are more questions."],
    ["Arthur", "Perhaps the treasure isn't as simple as we imagined."],
    ["hero", "Whatever it is, we're going to find it."],
  ],
};

const HINTS = {
  1: "Turn on the UV Lamp and read the glowing first letter of each indented line from top to bottom.",
  2: "Look at Photo 4 (12:15 PM) for an item meant for darkness. On the grid: C1 → 1 North (B1) → 3 East (B4) → 2 South.",
  3: "Photo 4's tally '-1' means reduce the photo number by 1 to decode DQFKRU, then place your three verified clues from Puzzles 1, 2, and 3 into the chest.",
};

function decodeCaesar(text, shift) {
  const normalized = ((shift % 26) + 26) % 26;
  return text
    .split("")
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 - normalized + 26) % 26) + 65);
      }
      return ch;
    })
    .join("");
}

function PhotoScene({ photo, zoomed, onLanternClick, lanternFound }) {
  return (
    <svg
      className="l1-photo-svg"
      viewBox="0 0 240 150"
      role="img"
      aria-label={`${photo.title} at ${photo.time}`}
    >
      {/* Sky */}
      <rect
        width="240"
        height="92"
        fill={
          photo.id === 1
            ? "#9bb5bc"
            : photo.id === 2
              ? "#a4c0c4"
              : photo.id === 3
                ? "#93a9b2"
                : photo.id === 4
                  ? "#8ec0d6"
                  : photo.id === 5
                    ? "#97bfc7"
                    : "#8caeb5"
        }
      />

      {/* Sun / sky cue */}
      {photo.id === 4 ? (
        <g>
          <circle cx="120" cy="24" r="14" fill="#f7da73" />
          <line x1="120" y1="4" x2="120" y2="9" stroke="#f7da73" strokeWidth="2.5" />
          <line x1="100" y1="24" x2="95" y2="24" stroke="#f7da73" strokeWidth="2.5" />
          <line x1="140" y1="24" x2="145" y2="24" stroke="#f7da73" strokeWidth="2.5" />
          <line x1="106" y1="10" x2="102" y2="6" stroke="#f7da73" strokeWidth="2.5" />
          <line x1="134" y1="10" x2="138" y2="6" stroke="#f7da73" strokeWidth="2.5" />
        </g>
      ) : (
        <circle
          cx={photo.id === 1 ? 42 : photo.id === 6 ? 196 : 68 + photo.id * 22}
          cy={photo.id === 1 ? 42 : 34}
          r="10"
          fill="#f2df9e"
          opacity="0.9"
        />
      )}

      {/* Horizon water or hills */}
      {photo.theme === "beach" || photo.theme === "inlet" || photo.theme === "pools" ? (
        <rect y="74" width="240" height="26" fill="#4f7c82" />
      ) : (
        <path
          d="M0 92 L54 58 L108 82 L162 50 L240 84 L240 96 L0 96 Z"
          fill="#5c6e5a"
        />
      )}

      {/* Ground */}
      <rect
        y="92"
        width="240"
        height="58"
        fill={
          photo.theme === "beach" || photo.theme === "inlet" || photo.theme === "pools"
            ? "#cfc096"
            : "#6d7c54"
        }
      />

      {/* Scene details per photo */}
      {photo.id === 1 && (
        <g>
          <rect x="44" y="96" width="54" height="30" rx="2" fill="#7c5636" stroke="#2d2015" strokeWidth="2" />
          <line x1="44" y1="111" x2="98" y2="111" stroke="#2d2015" strokeWidth="2" />
          <path d="M150 118 Q170 112 190 119 Q175 128 150 118 Z" fill="#8b7355" />
          <line x1="176" y1="92" x2="176" y2="48" stroke="#4f3724" strokeWidth="5" />
          <path d="M176 48 Q154 44 142 58 Q162 56 176 52 Q196 42 212 56 Q192 56 176 48 Z" fill="#3f613b" />
        </g>
      )}

      {photo.id === 2 && (
        <g>
          <polygon points="56,118 96,70 136,118" fill="#d9cbb0" stroke="#3d3226" strokeWidth="2" />
          <polygon points="96,70 96,118 112,118" fill="#8f7f63" />
          <circle cx="176" cy="118" r="14" fill="#6b6e66" />
          <circle cx="176" cy="118" r="8" fill="#3d3b38" />
          <rect x="148" y="98" width="18" height="22" rx="3" fill="#594a36" stroke="#261f18" strokeWidth="1.5" />
        </g>
      )}

      {photo.id === 3 && (
        <g>
          <ellipse cx="78" cy="116" rx="36" ry="20" fill="#7c7d73" stroke="#3d3d37" strokeWidth="2" />
          <ellipse cx="146" cy="120" rx="22" ry="12" fill="#8a8b82" />
          <ellipse cx="146" cy="108" rx="14" ry="8" fill="#73746c" />
          <ellipse cx="146" cy="99" rx="8" ry="5" fill="#66675f" />
          <path d="M190 36 Q196 30 202 36 Q208 30 214 36" fill="none" stroke="#2f3a3e" strokeWidth="2" />
        </g>
      )}

      {photo.id === 4 && (
        <g>
          {/* Wooden signal post with carved III tally mark */}
          <rect x="58" y="54" width="22" height="68" fill="#6e4f35" stroke="#2b1e14" strokeWidth="2" />
          <rect x="54" y="48" width="30" height="8" fill="#825f41" stroke="#2b1e14" strokeWidth="2" />
          <g className={zoomed ? "l1-tally-zoom" : ""}>
            <line x1="63" y1="68" x2="63" y2="86" stroke="#d8b15a" strokeWidth={zoomed ? 2.8 : 1.8} />
            <line x1="69" y1="68" x2="69" y2="86" stroke="#d8b15a" strokeWidth={zoomed ? 2.8 : 1.8} />
            <line x1="75" y1="68" x2="75" y2="86" stroke="#d8b15a" strokeWidth={zoomed ? 2.8 : 1.8} />
            <line x1="60" y1="68" x2="78" y2="68" stroke="#d8b15a" strokeWidth="1.4" />
            <line x1="60" y1="86" x2="78" y2="86" stroke="#d8b15a" strokeWidth="1.4" />
          </g>

          {/* Supply crate */}
          <rect x="118" y="96" width="66" height="32" fill="#826142" stroke="#2b1e14" strokeWidth="2" />
          <line x1="118" y1="112" x2="184" y2="112" stroke="#2b1e14" strokeWidth="1.5" />

          {/* ANOMALY: Lit storm lantern in bright midday daylight */}
          <g
            className={zoomed && onLanternClick ? "l1-lantern-hotspot" : ""}
            onClick={zoomed && onLanternClick ? onLanternClick : undefined}
            role={zoomed && onLanternClick ? "button" : undefined}
            tabIndex={zoomed && onLanternClick ? 0 : undefined}
            aria-label={zoomed && onLanternClick ? "Inspect lit storm lantern" : undefined}
            onKeyDown={
              zoomed && onLanternClick
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onLanternClick();
                    }
                  }
                : undefined
            }
          >
            <circle cx="151" cy="78" r="24" fill="#ffd966" opacity={lanternFound ? "0.48" : "0.34"} />
            <path d="M143 66 Q151 54 159 66" fill="none" stroke="#2a1f16" strokeWidth="2.5" />
            <rect x="140" y="66" width="22" height="5" rx="1" fill="#3a332b" />
            <rect x="142" y="71" width="18" height="19" rx="2" fill="#ffe68a" stroke="#3a332b" strokeWidth="2" />
            <path d="M151 74 Q156 81 151 87 Q146 81 151 74 Z" fill="#e87924" />
            <rect x="139" y="90" width="24" height="6" rx="1" fill="#3a332b" />
            {zoomed && lanternFound && (
              <circle cx="151" cy="80" r="24" fill="none" stroke="#d8b15a" strokeWidth="2.5" strokeDasharray="4 3" />
            )}
          </g>
        </g>
      )}

      {photo.id === 5 && (
        <g>
          <path d="M0 112 Q80 96 150 118 Q200 130 240 110 L240 150 L0 150 Z" fill="#c7b88e" />
          <line x1="60" y1="108" x2="66" y2="54" stroke="#573d27" strokeWidth="5" />
          <path d="M66 54 Q44 48 34 62 Q52 60 66 58 Q88 46 102 60 Q82 60 66 54 Z" fill="#3a5e39" />
          <circle cx="164" cy="120" r="9" fill="#d9cbb0" stroke="#7d725b" strokeWidth="1.5" />
          <circle cx="184" cy="126" r="6" fill="#d9cbb0" stroke="#7d725b" strokeWidth="1.5" />
        </g>
      )}

      {photo.id === 6 && (
        <g>
          <ellipse cx="72" cy="118" rx="34" ry="14" fill="#4e7e86" stroke="#858376" strokeWidth="4" />
          <ellipse cx="168" cy="122" rx="40" ry="16" fill="#4b7780" stroke="#7c7b6f" strokeWidth="4" />
          <ellipse cx="122" cy="108" rx="18" ry="8" fill="#7c7b6f" />
          <path d="M162 119 L166 123 L172 117" fill="none" stroke="#c78b59" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}

function ChestSvg({ open }) {
  return (
    <svg
      className="l1-chest-svg"
      viewBox="0 0 220 150"
      role="img"
      aria-label={open ? "Open treasure chest" : "Locked treasure chest"}
    >
      <ellipse cx="110" cy="134" rx="82" ry="10" fill="rgba(0, 0, 0, 0.28)" />
      {open ? (
        <g>
          {/* Glow */}
          <ellipse cx="110" cy="70" rx="68" ry="26" fill="#f5d276" opacity="0.4" />
          {/* Open lid */}
          <path d="M42 66 L52 26 Q110 12 168 26 L178 66 Z" fill="#5e3d24" stroke="#16261f" strokeWidth="3" />
          <rect x="64" y="24" width="12" height="40" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
          <rect x="144" y="24" width="12" height="40" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
          {/* Interior treasure */}
          <rect x="44" y="64" width="132" height="22" fill="#2c1d12" stroke="#16261f" strokeWidth="2.5" />
          <circle cx="80" cy="68" r="9" fill="#e6c15c" stroke="#7d6125" strokeWidth="1.5" />
          <circle cx="96" cy="65" r="10" fill="#f0cf70" stroke="#7d6125" strokeWidth="1.5" />
          <circle cx="114" cy="67" r="9" fill="#e6c15c" stroke="#7d6125" strokeWidth="1.5" />
          <circle cx="132" cy="66" r="10" fill="#f0cf70" stroke="#7d6125" strokeWidth="1.5" />
          <circle cx="146" cy="70" r="8" fill="#e6c15c" stroke="#7d6125" strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          {/* Closed lid */}
          <path d="M38 72 Q42 36 110 34 Q178 36 182 72 Z" fill="#6b4528" stroke="#16261f" strokeWidth="3" />
          <rect x="62" y="38" width="12" height="34" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
          <rect x="146" y="38" width="12" height="34" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
        </g>
      )}
      {/* Chest body */}
      <rect x="38" y="72" width="144" height="60" rx="4" fill="#734a2b" stroke="#16261f" strokeWidth="3" />
      <rect x="62" y="72" width="12" height="60" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
      <rect x="146" y="72" width="12" height="60" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
      <rect x="38" y="72" width="144" height="8" fill="#d8b15a" stroke="#7d6125" strokeWidth="1.5" />
      {/* Lock plate */}
      <rect x="96" y="66" width="28" height="28" rx="4" fill="#d8b15a" stroke="#16261f" strokeWidth="2.5" />
      <circle cx="110" cy="79" r="4" fill="#16261f" />
      <rect x="108" y="81" width="4" height="7" fill="#16261f" />
    </svg>
  );
}

/* FRONT PAGE: title screen shown before the puzzles */
function IntroScreen({ hero, onStart, onBack }) {
  const heroProfile = hero === "Lara" ? laraProfile : ethanProfile;

  const characters = [
    { name: "Arthur", image: arthurProfile },
    { name: "Liam", image: liamProfile },
    { name: "Maya", image: mayaProfile },
    { name: hero || "Ethan", image: heroProfile },
  ];
  return (
    <main className="l1-intro" aria-labelledby="l1-intro-title">
      <div className="l1-intro-inner">
        <p className="l1-intro-kicker">Level 1</p>
        <h1 id="l1-intro-title" className="l1-intro-title">
          Landing Shore
        </h1>
        <p className="l1-intro-sub">
          A cloudy beach where an old expedition crate waits.
        </p>

        <div className="l1-character-profiles" aria-label="Level 1 characters">
          {characters.map((character) => (
            <div className="l1-character-card" key={character.name}>
              <div className="l1-character-portrait">
                <img src={character.image} alt={character.name} />
              </div>
              <p>{character.name}</p>
            </div>
          ))}
        </div>
        {hero && <p className="l1-intro-hero">Playing as {hero}</p>}

        <button type="button" className="l1-intro-start" onClick={onStart}>
          Step inside
        </button>
        <button type="button" className="l1-intro-back" onClick={onBack}>
          Back to the map
        </button>
      </div>
    </main>
  );
}

export default function Level1({ hero, onComplete, onBack }) {
  const savedState = cloud.checkpoint(1);
  const resolvedHero = hero === "Lara" ? "Lara" : "Ethan";
  const dialogue = useDialogue(resolvedHero);
  const heroProfile = resolvedHero === "Lara" ? laraProfile : ethanProfile;
  // Front page is shown first; "Step inside" starts the puzzles
  const [showIntro, setShowIntro] = useState(savedState.showIntro ?? true);

  // Navigation between the 3 major puzzles
  const [activePuzzle, setActivePuzzle] = useState(savedState.puzzle2Solved ? 3 : savedState.puzzle1Solved ? 2 : savedState.activePuzzle ?? 1);

  // Puzzle completion state
  const [puzzle1Solved, setPuzzle1Solved] = useState(savedState.puzzle1Solved ?? false);
  const [puzzle2PhotoSolved, setPuzzle2PhotoSolved] = useState(savedState.puzzle2PhotoSolved ?? false);
  const [puzzle2Solved, setPuzzle2Solved] = useState(savedState.puzzle2Solved ?? false);
  const [puzzle3CaesarSolved, setPuzzle3CaesarSolved] = useState(savedState.puzzle3CaesarSolved ?? false);
  const [puzzle3Solved, setPuzzle3Solved] = useState(savedState.puzzle3Solved ?? false);

  // Puzzle 1 — The Invisible Message (Steganography)
  const [letterOpened, setLetterOpened] = useState(savedState.letterOpened ?? false);
  const [letterView, setLetterView] = useState(savedState.letterView ?? "plain"); // "plain" | "uv" | "watermark"
  const [p1Input, setP1Input] = useState("");
  const [p1Feedback, setP1Feedback] = useState({ type: "", text: "" });

  // Puzzle 2 — The Navigator's Challenge (Photos + 5x5 Grid)
  const [zoomedPhotoId, setZoomedPhotoId] = useState(null);
  const [p2Feedback, setP2Feedback] = useState({ type: "", text: "" });
  const [selectedCell, setSelectedCell] = useState(savedState.selectedCell ?? null);

  // Puzzle 3 — The Treasure Chest (Caesar Lock + 3-Socket Lock)
  const [cipherShift, setCipherShift] = useState(savedState.cipherShift ?? 0);
  const [cipherInput, setCipherInput] = useState("");
  const [p3Feedback, setP3Feedback] = useState({ type: "", text: "" });
  const [sockets, setSockets] = useState(savedState.sockets ?? { direction: null, coordinate: null, cipher: null });
  const [selectedToken, setSelectedToken] = useState(null);

  // Shared 3-hint pool across Level 1
  const [revealedHints, setRevealedHints] = useState(savedState.revealedHints ?? { 1: false, 2: false, 3: false });
  cloud.useCheckpoint(1, {hero: hero, showIntro, activePuzzle, puzzle1Solved, puzzle2PhotoSolved, puzzle2Solved, puzzle3CaesarSolved, puzzle3Solved, letterOpened, letterView, selectedCell, cipherShift, sockets, revealedHints}, {
    hintsUsed:Object.values(revealedHints).filter(Boolean).length,
    inventory:letterOpened?[{itemName:"Letter"}]:[],
    evidence:[puzzle1Solved&&"Direction",puzzle2Solved&&"Coordinate",puzzle3CaesarSolved&&"Cipher key"].filter(Boolean).map(evidenceName=>({evidenceName}))
  });


  // Ensure onComplete fires only once
  const completionFiredRef = useRef(false);

  const hintsUsed = Object.values(revealedHints).filter(Boolean).length;
  const hintsLeft = MAX_HINTS - hintsUsed;
  const allSolved = puzzle1Solved && puzzle2Solved && puzzle3Solved;
  const zoomedPhoto = PHOTOS.find((p) => p.id === zoomedPhotoId) || null;
  const decodedPreview = decodeCaesar(CIPHER_TEXT, cipherShift);

  const triggerComplete = () => {
    if (completionFiredRef.current) return;
    completionFiredRef.current = true;
    onComplete?.();
  };

  // --- Hint Handler ---
  const handleUseHint = () => {
    if (revealedHints[activePuzzle] || hintsLeft <= 0) return;
    setRevealedHints((prev) => ({ ...prev, [activePuzzle]: true }));
  };

  // --- Puzzle 1 Validation ---
  const handleP1Submit = (e) => {
    e.preventDefault();
    const cleaned = p1Input.trim().toUpperCase();
    if (!cleaned) {
      setP1Feedback({
        type: "error",
        text: "Enter the hidden word before submitting.",
      });
      return;
    }
    cloud.attempt(1,"letter",cleaned,cleaned === "NORTH");
    if (cleaned === "NORTH") {
      setPuzzle1Solved(true);
      setP1Feedback({
        type: "success",
        text: "Verified: NORTH. Clue logged — proceed to Puzzle 2 to investigate the expedition photographs.",
      });
      dialogue.say(
        [...L1_DIALOGUE.p1After, ...L1_DIALOGUE.p2Before],
        () => setActivePuzzle(2)
      );
    } else {
      setP1Feedback({
        type: "error",
        text: "No match. Inspect the letter under the UV Lamp and read the marked letters from top to bottom.",
      });
    }
  };

  // --- Puzzle 2a Photo Investigation ---
  const handleFlagPhoto = (photo) => {
    if (puzzle2PhotoSolved) return;
    if (photo.anomaly) {
      setP2Feedback({
        type: "info",
        text: "Something in this midday photograph doesn't belong. Click the misplaced object inside the photo.",
      });
    } else {
      setP2Feedback({
        type: "error",
        text: "That photograph matches its timestamp and surroundings. Look for an object that doesn't belong in daylight.",
      });
    }
  };

  const handleLanternInspect = () => {
    if (puzzle2PhotoSolved) return;
    setPuzzle2PhotoSolved(true);
    setP2Feedback({
      type: "success",
      text: "Anomaly found: a lit storm lantern at 12:15 PM, beside a carved tally mark (III). Hidden directions unlocked for the grid map.",
    });
  };

  // --- Puzzle 2b Grid Map Validation ---
  const handleInspectCoordinate = () => {
    if (!puzzle2PhotoSolved || !selectedCell) return;
    cloud.attempt(1,"photo",selectedCell,selectedCell === TARGET_CELL);
    if (selectedCell === TARGET_CELL) {
      setPuzzle2Solved(true);
      setP2Feedback({
        type: "success",
        text: "Coordinate D4 confirmed! Route traced: C1 → B1 → B4 → D4. You unearthed an encrypted brass plate (DQFKRU).",
      });
      dialogue.say(
        [...L1_DIALOGUE.p2After, ...L1_DIALOGUE.p3Before],
        () => setActivePuzzle(3)
      );
    } else {
      setP2Feedback({
        type: "error",
        text: `Empty sand at ${selectedCell}. Re-trace from C1 using the word from Puzzle 1, then East and South.`,
      });
    }
  };

  // --- Puzzle 3a Caesar Validation ---
  const handleCaesarSubmit = (e) => {
    e.preventDefault();
    const cleaned = cipherInput.trim().toUpperCase();
    const candidate = cleaned || decodedPreview;
    if (candidate === CIPHER_ANSWER) {
      setPuzzle3CaesarSolved(true);
      setCipherInput(CIPHER_ANSWER);
      setP3Feedback({
        type: "success",
        text: `Caesar lock decoded: ${CIPHER_ANSWER} (shift ${CIPHER_SHIFT}). Combine your three verified clues in the treasure chest lock.`,
      });
    } else {
      setP3Feedback({
        type: "error",
        text: "The plate stays locked. Check the Roman numeral tally from the photograph and shift the alphabet back.",
      });
    }
  };

  // --- Puzzle 3b Chest Drag-and-Drop / Click-to-Slot ---
  const placeTokenInSocket = (socketId, token) => {
    if (!token || puzzle3Solved) return;
    setSockets((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (next[k] === token) next[k] = null;
      });
      next[socketId] = token;
      return next;
    });
    setSelectedToken(null);
    setP3Feedback({ type: "", text: "" });
  };

  const removeTokenFromSocket = (socketId) => {
    if (puzzle3Solved) return;
    setSockets((prev) => ({ ...prev, [socketId]: null }));
    setP3Feedback({ type: "", text: "" });
  };

  const usedTokens = new Set(Object.values(sockets).filter(Boolean));
  const allSocketsFilled = Boolean(sockets.direction && sockets.coordinate && sockets.cipher);

  const handleUnlockChest = () => {
    if (!allSocketsFilled || puzzle3Solved) return;
    const alignedCount = CHEST_SOCKETS.filter(
      (s) => sockets[s.id] === s.expected
    ).length;

    cloud.attempt(1,"chest",[sockets.direction,sockets.coordinate,sockets.cipher].join("|"),alignedCount === 3);
    if (alignedCount === 3) {
      setPuzzle3Solved(true);
      setP3Feedback({
        type: "success",
        text: "The three tumblers align and the treasure chest springs open! Level 1 complete.",
      });
      dialogue.say(
        [...L1_DIALOGUE.p3After, ...L1_DIALOGUE.complete],
        () => triggerComplete()
      );
    } else {
      setP3Feedback({
        type: "error",
        text: `The lock clicks shut — ${alignedCount} of 3 tumblers aligned. Check your Evidence Log.`,
      });
    }
  };

  const currentFeedback =
    activePuzzle === 1
      ? p1Feedback
      : activePuzzle === 2
        ? p2Feedback
        : p3Feedback;

  const canVisitPuzzle = (num) => {
    if (num === 1) return true;
    if (num === 2) return puzzle1Solved;
    if (num === 3) return puzzle2Solved;
    return false;
  };

  if (showIntro) {
    return (
      <IntroScreen
        hero={resolvedHero}
        onStart={() => {
          setShowIntro(false);
          dialogue.say([...L1_DIALOGUE.scene1, ...L1_DIALOGUE.p1Before]);
        }}
        onBack={onBack}
      />
    );
  }

  return (
    <main className="l1-container" aria-labelledby="l1-title">
      {dialogue.line && (
        <div className="l1-dialogue-overlay">
          <DialogueBox dialogue={dialogue} />
        </div>
      )}
      <header className="l1-header">
        <div className="l1-heading">
          <p className="l1-kicker">Level 1 · The Treasure Hunt Begins</p>
          <h1 id="l1-title" className="l1-title">
            Landing Shore
          </h1>
          {hero && (
            <div className="l1-meta-row">
              <img className="l1-meta-avatar" src={heroProfile} alt="" />
              <p className="l1-meta">Playing as {hero}</p>
            </div>
          )}
        </div>

        <nav className="l1-nav" aria-label="Level 1 navigation">
          <div className="l1-steps" aria-label="Puzzle progress">
            {[1, 2, 3].map((num) => {
              const solved =
                num === 1 ? puzzle1Solved : num === 2 ? puzzle2Solved : puzzle3Solved;
              const unlocked = canVisitPuzzle(num);
              const isActive = !allSolved && activePuzzle === num;
              return (
                <button
                  key={num}
                  type="button"
                  className={`l1-step-btn${isActive ? " is-active" : ""}${solved ? " is-solved" : ""}`}
                  disabled={!unlocked}
                  onClick={() => setActivePuzzle(num)}
                >
                  {solved ? `✓ P${num}` : `P${num}`}
                </button>
              );
            })}
          </div>

          <span className="l1-hint-pill" aria-live="polite">
            Hints Left: {hintsLeft} / {MAX_HINTS}
          </span>
        </nav>
      </header>

      <div className="l1-body">
        <section className="l1-scene" aria-label="Interactive workspace">
          <div className="l1-stage">
            {/* COMPLETION VIEW */}
            {allSolved ? (
              <div className="l1-complete-card">
                <ChestSvg open />
                <h2 className="l1-complete-title">Treasure Chest Unlocked</h2>
                <p className="l1-complete-sub">
                  Level 1 Complete — All three puzzles solved.
                </p>

                <div className="l1-reward-grid">
                  <div className="l1-reward-chip">
                    <span className="l1-slot-label">Direction</span>
                    <strong>NORTH</strong>
                  </div>
                  <div className="l1-reward-chip">
                    <span className="l1-slot-label">Coordinate</span>
                    <strong>D4</strong>
                  </div>
                  <div className="l1-reward-chip">
                    <span className="l1-slot-label">Cipher Key</span>
                    <strong>ANCHOR</strong>
                  </div>
                </div>

                <div className="l1-next-box">
                  <p className="l1-slot-label">Next Destination</p>
                  <p className="l1-next-title">Level 2 — Old Campsite</p>
                  <p className="l1-next-desc">
                    Abandoned camp gear and a damaged workstation.
                  </p>
                </div>

                <div className="l1-complete-actions">
                  <button
                    type="button"
                    className="l1-btn"
                    onClick={() => {
                      triggerComplete();
                      onBack?.();
                    }}
                  >
                    Return to Expedition Map
                  </button>
                </div>
              </div>
            ) : activePuzzle === 1 ? (
              /* PUZZLE 1: THE INVISIBLE MESSAGE */
              <div className="l1-workspace">
                <div className="l1-workspace-head">
                  <span className="l1-badge">Puzzle 1 · Steganography</span>
                  <h2 className="l1-workspace-title">The Invisible Message</h2>
                </div>

                {!letterOpened ? (
                  <div className="l1-crate-box">
                    <p className="l1-stage-text">
                      A cloudy beach where an old expedition crate waits.
                    </p>
                    <p className="l1-stage-muted">
                      Inspect the items inside the supply crate to begin.
                    </p>
                    <div className="l1-crate-items">
                      <button
                        type="button"
                        className="l1-item-card"
                        onClick={() => setLetterOpened(true)}
                      >
                        <span className="l1-item-tag">Inspect Object</span>
                        <strong>Sealed Letter</strong>
                        <small>Folded paper found beneath the crate lid.</small>
                      </button>
                      <button
                        type="button"
                        className="l1-item-card"
                        onClick={() => {
                          setLetterOpened(true);
                          setLetterView("uv");
                        }}
                      >
                        <span className="l1-item-tag">Inspection Tool</span>
                        <strong>UV Lamp</strong>
                        <small>Shines light on faint invisible ink.</small>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="l1-letter-wrap">
                    <div className="l1-tool-bar" role="group" aria-label="Letter inspection view">
                      <button
                        type="button"
                        className={`l1-tool-btn${letterView === "plain" ? " is-active" : ""}`}
                        onClick={() => setLetterView("plain")}
                      >
                        Plain View
                      </button>
                      <button
                        type="button"
                        className={`l1-tool-btn${letterView === "uv" ? " is-active" : ""}`}
                        onClick={() => setLetterView("uv")}
                      >
                        UV Lamp
                      </button>
                      <button
                        type="button"
                        className={`l1-tool-btn${letterView === "watermark" ? " is-active" : ""}`}
                        onClick={() => setLetterView("watermark")}
                      >
                        Watermark / Tilt
                      </button>
                    </div>

                    <article className={`l1-letter l1-letter-${letterView}`}>
                      <p className="l1-letter-heading">Expedition Field Note</p>

                      {letterView === "watermark" && (
                        <p className="l1-watermark-stamp">
                          Read the marked letters top to bottom.
                        </p>
                      )}

                      <div className="l1-letter-body">
                        {LETTER_LINES.map((line) => (
                          <p key={line.lead} className="l1-letter-line">
                            <span className="l1-letter-dot" aria-hidden="true">
                              {letterView === "uv" ? "•" : ""}
                            </span>
                            <span className="l1-letter-lead">{line.lead}</span>
                            {line.rest}
                          </p>
                        ))}
                      </div>

                      {letterView === "uv" && (
                        <p className="l1-uv-caption">
                          UV ink detected along the left margin: <strong>N · O · R · T · H</strong>
                        </p>
                      )}
                    </article>
                  </div>
                )}
              </div>
            ) : activePuzzle === 2 ? (
              /* PUZZLE 2: THE NAVIGATOR'S CHALLENGE (STAGE 2A + 2B) */
              <div className="l1-workspace">
                <div className="l1-workspace-head">
                  <span className="l1-badge">
                    Puzzle 2 · {puzzle2PhotoSolved ? "Stage 2B: Coordinate Grid" : "Stage 2A: Photo Investigation"}
                  </span>
                  <h2 className="l1-workspace-title">The Navigator&apos;s Challenge</h2>
                </div>

                {!puzzle2PhotoSolved ? (
                  zoomedPhoto ? (
                    <div className="l1-zoom-view">
                      <div className="l1-zoom-bar">
                        <button
                          type="button"
                          className="l1-tool-btn"
                          onClick={() => setZoomedPhotoId(null)}
                        >
                          ← Back to All Photos
                        </button>
                        <span className="l1-zoom-meta">
                          Photo {zoomedPhoto.id} — {zoomedPhoto.title} ({zoomedPhoto.time})
                        </span>
                      </div>

                      <div className="l1-zoom-frame">
                        <PhotoScene
                          photo={zoomedPhoto}
                          zoomed
                          lanternFound={puzzle2PhotoSolved}
                          onLanternClick={zoomedPhoto.anomaly ? handleLanternInspect : undefined}
                        />
                      </div>

                      <div className="l1-zoom-actions">
                        <p className="l1-stage-muted">
                          {zoomedPhoto.anomaly
                            ? "Inspect the photograph carefully and click any object that does not match the midday timestamp."
                            : "Compare the lighting, timestamp, and objects visible in this snapshot."}
                        </p>
                        <button
                          type="button"
                          className="l1-tool-btn"
                          onClick={() => handleFlagPhoto(zoomedPhoto)}
                        >
                          Flag Photo {zoomedPhoto.id} as Anomalous
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="l1-gallery">
                      <p className="l1-stage-muted">
                        Inspect the 6 expedition photographs. One contains an object that does not belong in daylight.
                      </p>
                      <div className="l1-photo-grid">
                        {PHOTOS.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            className="l1-photo-card"
                            onClick={() => {
                              setZoomedPhotoId(photo.id);
                              setP2Feedback({ type: "", text: "" });
                            }}
                          >
                            <PhotoScene photo={photo} zoomed={false} lanternFound={false} />
                            <span className="l1-photo-caption">
                              <strong>Photo {photo.id}</strong> — {photo.title}
                            </span>
                            <span className="l1-photo-time">{photo.time}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                ) : (
                  <div className="l1-navigator">
                    <div className="l1-direction-card">
                      <div>
                        <p className="l1-slot-label">Hidden Card Behind Photo 4</p>
                        <p className="l1-direction-text">
                          Start at <strong>C1</strong>. Follow Puzzle 1&apos;s direction (<strong>1 square North</strong>), then move <strong>3 squares East</strong>, then <strong>2 squares South</strong>.
                        </p>
                      </div>
                      <div className="l1-compass" aria-label="Compass directions">
                        <span>N ↑</span>
                        <span>W ← · → E</span>
                        <span>S ↓</span>
                      </div>
                    </div>

                    <div className="l1-grid-shell">
                      <div className="l1-grid-wrap" role="grid" aria-label="5 by 5 island coordinate grid">
                        <div className="l1-grid-corner" />
                        {GRID_COLS.map((col) => (
                          <div key={col} className="l1-grid-label">
                            {col}
                          </div>
                        ))}

                        {GRID_ROWS.map((row) => (
                          <div key={row} className="l1-grid-row">
                            <div className="l1-grid-label">{row}</div>
                            {GRID_COLS.map((col) => {
                              const cellId = `${row}${col}`;
                              const isStart = cellId === START_CELL;
                              const isSelected = selectedCell === cellId;
                              const onSolvedPath = puzzle2Solved && SOLUTION_PATH.includes(cellId);
                              const isTarget = puzzle2Solved && cellId === TARGET_CELL;
                              return (
                                <button
                                  key={cellId}
                                  type="button"
                                  className={`l1-cell${isStart ? " is-start" : ""}${isSelected ? " is-selected" : ""}${onSolvedPath ? " is-path" : ""}${isTarget ? " is-target" : ""}`}
                                  onClick={() => {
                                    setSelectedCell(cellId);
                                    if (!puzzle2Solved) setP2Feedback({ type: "", text: "" });
                                  }}
                                  aria-label={`Grid cell ${cellId}${isStart ? " starting flag" : ""}`}
                                >
                                  <span>{cellId}</span>
                                  {isStart && <small>START</small>}
                                  {isTarget && <small>PLATE</small>}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>

                    {puzzle2Solved && (
                      <div className="l1-plate-found">
                        <p className="l1-slot-label">Unearthed at D4 · Route: C1 → B1 → B4 → D4</p>
                        <p className="l1-plate-code">{CIPHER_TEXT}</p>
                        <p className="l1-stage-muted">
                          Encrypted brass plate recovered with tally mark <strong>III</strong>.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* PUZZLE 3: THE TREASURE CHEST (STAGE 3A + 3B) */
              <div className="l1-workspace">
                <div className="l1-workspace-head">
                  <span className="l1-badge">
                    Puzzle 3 · {puzzle3CaesarSolved ? "Stage 3B: Chest Combination" : "Stage 3A: Caesar Lock"}
                  </span>
                  <h2 className="l1-workspace-title">The Treasure Chest</h2>
                </div>

                {!puzzle3CaesarSolved ? (
                  <div className="l1-caesar-box">
                    <div className="l1-plate-display">
                      <span className="l1-slot-label">Encrypted Brass Plate (from D4)</span>
                      <div className="l1-cipher-row">
                        {CIPHER_TEXT.split("").map((ch, idx) => (
                          <div key={`${ch}-${idx}`} className="l1-cipher-tile">
                            <span className="l1-cipher-top">{ch}</span>
                            <span className="l1-cipher-arrow">↓</span>
                            <span className="l1-cipher-bottom">{decodedPreview[idx]}</span>
                          </div>
                        ))}
                      </div>
                      <p className="l1-stage-muted">
                        Photo 4 Tally Mark: <strong>-1</strong>
                      </p>
                    </div>

                    <div className="l1-dial">
                      <button
                        type="button"
                        className="l1-tool-btn"
                        aria-label="Decrease cipher shift"
                        onClick={() => setCipherShift((s) => (s + 25) % 26)}
                      >
                        ◀
                      </button>
                      <div className="l1-dial-center">
                        <label htmlFor="l1-shift-range" className="l1-dial-label">
                          Shift Back: <strong>{cipherShift}</strong>
                        </label>
                        <input
                          id="l1-shift-range"
                          type="range"
                          min="0"
                          max="25"
                          value={cipherShift}
                          onChange={(e) => setCipherShift(Number(e.target.value))}
                        />
                      </div>
                      <button
                        type="button"
                        className="l1-tool-btn"
                        aria-label="Increase cipher shift"
                        onClick={() => setCipherShift((s) => (s + 1) % 26)}
                      >
                        ▶
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="l1-chest-stage">
                    <div className="l1-chest-top">
                      <ChestSvg open={puzzle3Solved} />
                      <p className="l1-stage-muted">
                        Drag a token into each socket — or click a token, then click a socket.
                      </p>
                    </div>

                    <div className="l1-sockets">
                      {CHEST_SOCKETS.map((socket) => {
                        const value = sockets[socket.id];
                        return (
                          <div
                            key={socket.id}
                            className={`l1-socket${value ? " is-filled" : ""}`}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const dropped = e.dataTransfer.getData("text/plain");
                              placeTokenInSocket(socket.id, dropped);
                            }}
                          >
                            <span className="l1-socket-label">{socket.label}</span>
                            <button
                              type="button"
                              className="l1-socket-btn"
                              onClick={() => {
                                if (selectedToken) {
                                  placeTokenInSocket(socket.id, selectedToken);
                                } else if (value) {
                                  removeTokenFromSocket(socket.id);
                                }
                              }}
                              aria-label={`${socket.label} socket${value ? `, contains ${value}` : ", empty"}`}
                            >
                              {value || "Drop / Select"}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="l1-token-tray" aria-label="Clue tokens">
                      {CHEST_TOKENS.map((token) => {
                        const isUsed = usedTokens.has(token);
                        const isSelected = selectedToken === token;
                        return (
                          <button
                            key={token}
                            type="button"
                            draggable={!isUsed && !puzzle3Solved}
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", token);
                              setSelectedToken(token);
                            }}
                            onClick={() => {
                              if (isUsed || puzzle3Solved) return;
                              setSelectedToken((prev) => (prev === token ? null : token));
                            }}
                            disabled={isUsed || puzzle3Solved}
                            className={`l1-token${isSelected ? " is-selected" : ""}`}
                          >
                            {token}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Evidence & Clue Log (replaces empty dialogue placeholder, no invented character dialogue) */}
          <div className="l1-dialogue" aria-live="polite">
            <h2 className="l1-section-title">Evidence &amp; Clue Log</h2>
            <div className="l1-clue-row">
              <div className={`l1-clue-chip${puzzle1Solved ? " is-found" : ""}`}>
                <span className="l1-clue-label">Direction</span>
                <strong>{puzzle1Solved ? "NORTH" : "—"}</strong>
              </div>
              <div className={`l1-clue-chip${puzzle2PhotoSolved ? " is-found" : ""}`}>
                <span className="l1-clue-label">Photo Tally</span>
                <strong>{puzzle2PhotoSolved ? "III" : "—"}</strong>
              </div>
              <div className={`l1-clue-chip${puzzle2Solved ? " is-found" : ""}`}>
                <span className="l1-clue-label">Coordinate</span>
                <strong>{puzzle2Solved ? "D4" : "—"}</strong>
              </div>
              <div className={`l1-clue-chip${puzzle3CaesarSolved ? " is-found" : ""}`}>
                <span className="l1-clue-label">Cipher Key</span>
                <strong>{puzzle3CaesarSolved ? "ANCHOR" : "—"}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT OBJECTIVE & CONTROLS PANEL */}
        <aside className="l1-panel" aria-label="Puzzle objective panel">
          <div className="l1-panel-head">
            <h2 className="l1-panel-title">
              {allSolved ? "Completed" : `Puzzle ${activePuzzle}`}
            </h2>
            <span className="l1-badge">
              {allSolved
                ? "Solved"
                : activePuzzle === 1
                  ? puzzle1Solved
                    ? "Solved"
                    : "In Progress"
                  : activePuzzle === 2
                    ? puzzle2Solved
                      ? "Solved"
                      : "In Progress"
                    : puzzle3Solved
                      ? "Solved"
                      : "In Progress"}
            </span>
          </div>

          {allSolved ? (
            <div className="l1-panel-block">
              <p className="l1-panel-copy">
                The treasure chest at the landing shore is open and Level 1 is marked complete.
              </p>
              <p className="l1-panel-copy">
                Next stop on the map: <strong>Level 2 — Old Campsite</strong>.
              </p>
            </div>
          ) : activePuzzle === 1 ? (
            <div className="l1-panel-block">
              <p className="l1-panel-copy">
                Inspect the sealed letter from the supply crate and decode the hidden 5-letter word.
              </p>

              <form className="l1-form" onSubmit={handleP1Submit}>
                <label htmlFor="l1-p1-input" className="l1-field-label">
                  Hidden Word
                </label>
                <input
                  id="l1-p1-input"
                  type="text"
                  className="l1-input"
                  value={p1Input}
                  disabled={puzzle1Solved || !letterOpened}
                  onChange={(e) => setP1Input(e.target.value)}
                  placeholder="Enter decoded word"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className="l1-btn l1-btn-primary"
                  disabled={puzzle1Solved || !letterOpened}
                >
                  Submit Word
                </button>
              </form>

              {puzzle1Solved && (
                <button
                  type="button"
                  className="l1-btn l1-btn-primary"
                  onClick={() => setActivePuzzle(2)}
                >
                  Proceed to Puzzle 2 →
                </button>
              )}
            </div>
          ) : activePuzzle === 2 ? (
            <div className="l1-panel-block">
              {!puzzle2PhotoSolved ? (
                <p className="l1-panel-copy">
                  <strong>Stage 2A:</strong> Inspect the 6 photographs and find the misplaced object inside the anomalous photo.
                </p>
              ) : (
                <>
                  <p className="l1-panel-copy">
                    <strong>Stage 2B:</strong> Starting at <strong>C1</strong>, follow the directions on the 5×5 grid to locate the buried plate.
                  </p>
                  <div className="l1-slot">
                    <span className="l1-slot-label">Selected Coordinate</span>
                    <strong className="l1-slot-value">{selectedCell || "None selected"}</strong>
                  </div>
                  <button
                    type="button"
                    className="l1-btn l1-btn-primary"
                    disabled={!selectedCell || puzzle2Solved}
                    onClick={handleInspectCoordinate}
                  >
                    Inspect Coordinate
                  </button>
                </>
              )}

              {puzzle2Solved && (
                <button
                  type="button"
                  className="l1-btn l1-btn-primary"
                  onClick={() => setActivePuzzle(3)}
                >
                  Proceed to Puzzle 3 →
                </button>
              )}
            </div>
          ) : (
            <div className="l1-panel-block">
              {!puzzle3CaesarSolved ? (
                <>
                  <p className="l1-panel-copy">
                    <strong>Stage 3A:</strong> Use the shift dial with the Roman numeral tally from Photo 4 to decode <strong>{CIPHER_TEXT}</strong>.
                  </p>
                  <form className="l1-form" onSubmit={handleCaesarSubmit}>
                    <label htmlFor="l1-cipher-input" className="l1-field-label">
                      Decoded Keyword (or leave blank to check dial)
                    </label>
                    <input
                      id="l1-cipher-input"
                      type="text"
                      className="l1-input"
                      value={cipherInput}
                      onChange={(e) => setCipherInput(e.target.value)}
                      placeholder={`Dial preview: ${decodedPreview}`}
                      autoComplete="off"
                    />
                    <button type="submit" className="l1-btn l1-btn-primary">
                      Confirm Decoded Word
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p className="l1-panel-copy">
                    <strong>Stage 3B:</strong> Place the three verified clues from Puzzles 1, 2, and 3 into their matching chest sockets.
                  </p>
                  <button
                    type="button"
                    className="l1-btn l1-btn-primary"
                    disabled={!allSocketsFilled || puzzle3Solved}
                    onClick={handleUnlockChest}
                  >
                    Unlock Treasure Chest
                  </button>
                </>
              )}
            </div>
          )}

          {/* Feedback Area */}
          {currentFeedback.text && !allSolved && (
            <div
              className={`l1-feedback l1-feedback-${currentFeedback.type}`}
              role="status"
            >
              {currentFeedback.text}
            </div>
          )}

          {/* Limited Hint System (3 hints total for the entire level) */}
          {!allSolved && (
            <div className="l1-hint-box">
              <div className="l1-hint-head">
                <span className="l1-slot-label">Hint System</span>
                <span className="l1-hint-count">
                  {hintsLeft} / {MAX_HINTS} remaining
                </span>
              </div>

              {revealedHints[activePuzzle] ? (
                <p className="l1-hint-text">{HINTS[activePuzzle]}</p>
              ) : (
                <button
                  type="button"
                  className="l1-tool-btn l1-hint-trigger"
                  disabled={hintsLeft <= 0}
                  onClick={handleUseHint}
                >
                  {hintsLeft > 0
                    ? `Reveal Puzzle ${activePuzzle} Hint`
                    : "No Hints Remaining"}
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}