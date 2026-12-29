import * as cloud from "../../landing/expedition.js";
import { useRef, useState } from "react";
import "./level2.css";
import arthurProfile from "../../landing/assets/arthur.png";
import mayaProfile from "../../landing/assets/maya.png";
import ethanProfile from "../../landing/assets/ethan.png";
import laraProfile from "../../landing/assets/lara.png";
import { DialogueBox, useDialogue } from "../../shared/Dialogue.jsx";

/**
 * Level 2 — Old Campsite (The First Disappearance)
 *
 * Liam goes missing at the old campsite. Ethan, Maya, and Arthur remain
 * together to investigate his belongings, recover workstation access,
 * decode his two-layer journal entry, and trace his last known location.
 *
 * Provisional props:
 * - hero: string | null      Chosen protagonist name ("Ethan" | "Lara")
 * - onComplete: () => void   Called once after all three major puzzles are solved
 * - onBack: () => void       Returns to the Expedition Map
 */

const GEAR_ITEMS = [
  {
    id: "cap",
    name: "Green Field Cap",
    initials: "L.",
    belongsToLiam: true,
    summary: "Worn canvas cap found beside the collapsed tent pole.",
    detail: "Inside the brim, a stitched camp patch reads: PINE.",
  },
  {
    id: "backpack",
    name: "Explorer Backpack",
    initials: "E.",
    belongsToLiam: false,
    summary: "Heavy leather pack leaning against a dry log.",
    detail: "Luggage tag stamped 'E.' — belongs to {hero}, still packed with rope and rations.",
  },
  {
    id: "watch",
    name: "Stopped Wristwatch",
    initials: "L.",
    belongsToLiam: true,
    summary: "Cracked metal watch lying next to the workstation cable.",
    detail: "Engraved 'L.' on the back. Both hands are frozen at exactly 04:15.",
  },
  {
    id: "folder",
    name: "Sketch Folder",
    initials: "M.",
    belongsToLiam: false,
    summary: "Water-resistant sleeve holding charcoal map outlines.",
    detail: "Corner label reads 'M.' — belongs to Maya. Dry and untouched.",
  },
  {
    id: "note",
    name: "Torn Recovery Note",
    initials: "L.",
    belongsToLiam: true,
    summary: "Half-torn sheet tucked beneath the workstation battery.",
    detail: "Stamped 'L.' — Reminder: [cap patch] + [watch time HHMM]. Boot record: size 10, diagonal right-heel notch.",
  },
  {
    id: "glasses",
    name: "Brass Spectacles Case",
    initials: "A.",
    belongsToLiam: false,
    summary: "Scratched hard case resting on the folding stool.",
    detail: "Initialed 'A.' inside the lid — belongs to Arthur.",
  },
];

const WORKSTATION_PASSWORD = "PINE0415";

const JOURNAL_BASE64 = "T1pZVFpHVg==";
const JOURNAL_ATBASH = "OZYTZGV";
const JOURNAL_PLAINTEXT = "LABGATE";

const ATBASH_PAIRS = Array.from({ length: 13 }, (_, idx) => {
  const left = String.fromCharCode(65 + idx);
  const right = String.fromCharCode(90 - idx);
  return { left, right };
});

const BOOT_TRACKS = [
  { id: "Track A", size: 8, note: "Narrow flat sole with smooth oval heel." },
  { id: "Track B", size: 10, note: "Cross-hatched sole with left toe scuff; intact heel." },
  { id: "Track C", size: 10, note: "Deep tread with a diagonal notch cut across the right heel." },
  { id: "Track D", size: 11, note: "Wide chevron sole with missing center heel lug." },
];

const TARGET_TRACK = "Track C";

const TRAIL_MARKERS = [
  {
    id: "signpost",
    label: "Ridge Signpost",
    detail: "Muddy prints turn northeast toward LABGATE.",
  },
  {
    id: "campfire",
    label: "Campfire Edge",
    detail: "Fresh boot print beside the workstation (04:15).",
  },
  {
    id: "branch",
    label: "Snagged Pine Branch",
    detail: "Green fabric thread above uphill Track C prints.",
  },
];

const EXPECTED_MARKER_ORDER = ["campfire", "branch", "signpost"];

const ROUTE_OPTIONS = [
  { id: "South Beach", x: 150, y: 162, desc: "Wet shoreline sand, no matching prints." },
  { id: "West Cliffs", x: 48, y: 92, desc: "Rocky ledge leading back toward the coast." },
  { id: "East Bushes", x: 252, y: 98, desc: "Thick brush with unbroken cobwebs." },
  { id: "North-East Ridge", x: 232, y: 34, desc: "Uphill clearing leading toward the Laboratory." },
];

const TARGET_ROUTE = "North-East Ridge";

const MAX_HINTS = 3;

const L2_DIALOGUE = {
  scene1: [
    ["Maya", "Has anyone seen Liam? He was right behind us a moment ago."],
    ["Arthur", "I thought he was with you."],
    ["hero", "Liam! Where are you? This isn't funny!"],
    ["Maya", "His bag is still here. Why would he leave without it?"],
    ["Arthur", "Something isn't right. We need to investigate before moving ahead."],
    ["hero", "Let's search the campsite. He might have left something behind."],
  ],
  p1Before: [
    ["Maya", "These belongings look familiar. I'm sure some of them belong to Liam."],
    ["Arthur", "Don't jump to conclusions. We need to identify what actually belongs to him."],
    ["hero", "Let's examine everything carefully."],
  ],
  p1After: [
    ["hero", "These definitely belong to Liam."],
    ["Maya", "But why would he leave them here?"],
    ["Arthur", "There's something else. Look at that laptop."],
  ],
  p2Before: [
    ["Maya", "The laptop is locked. I can't access anything."],
    ["Arthur", "There might be something important stored inside it."],
    ["hero", "Liam wouldn't leave without a reason. Let's see if we can recover his journal."],
    ["Maya", "Be careful. We don't know what we're going to find."],
  ],
  p2After: [
    ["hero", "I managed to access the journal!"],
    ["Maya", "What does it say?"],
    ["hero", "It mentions something about the forest... and an unfamiliar location."],
    ["Arthur", "Then that's where we should start looking."],
  ],
  p3Before: [
    ["Arthur", "Look at the ground. There are footprints leading away from the campsite."],
    ["Maya", "Could they be Liam's?"],
    ["hero", "We need to follow the evidence and figure out where they lead."],
    ["Arthur", "Pay attention. Not every footprint necessarily belongs to the same person."],
  ],
  p3After: [
    ["hero", "The trail leads towards the forest."],
    ["Maya", "Liam must have gone that way!"],
    ["Arthur", "There's something strange about that direction. The records mention an old laboratory hidden somewhere in the forest."],
    ["hero", "A laboratory? Why would Liam go there?"],
  ],
  complete: [
    ["Maya", "We can't leave without finding him."],
    ["Arthur", "Agreed. But we should be prepared for whatever is waiting there."],
    ["hero", "Liam is out there somewhere. We're bringing him back."],
    ["Maya", "Then let's go."],
  ],
};

const HINTS = {
  1: "Pick only the three items carrying the initial 'L.' Then join the cap patch word directly to the four digits on the stopped watch.",
  2: "Decode the outer Base64 text ('==') first using the workbench, then mirror every letter in the Atbash chart (A↔Z, B↔Y, C↔X...).",
  3: "Match the sole with a size 10 stamp and diagonal heel notch. Order the markers from the campsite time (04:15) outward toward LABGATE.",
};

function safeBase64Decode(value) {
  try {
    return window.atob(value.trim());
  } catch {
    return null;
  }
}

function GearSvg({ itemId }) {
  return (
    <svg className="l2-gear-svg" viewBox="0 0 120 84" aria-hidden="true">
      <rect width="120" height="84" rx="6" fill="#20352c" />
      {itemId === "cap" && (
        <g>
          <path d="M26 52 Q28 24 62 24 Q88 24 90 52 Z" fill="#5c6e46" stroke="#16261f" strokeWidth="2.5" />
          <path d="M26 50 L94 50 Q104 54 96 60 L26 56 Z" fill="#475736" stroke="#16261f" strokeWidth="2.5" />
          <rect x="47" y="34" width="26" height="11" rx="2" fill="#ede4cb" stroke="#7d6125" strokeWidth="1.5" />
          <text x="60" y="42.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#16261f">
            PINE
          </text>
        </g>
      )}
      {itemId === "watch" && (
        <g>
          <rect x="52" y="8" width="16" height="68" rx="3" fill="#4a392b" stroke="#16261f" strokeWidth="2" />
          <circle cx="60" cy="42" r="21" fill="#ede4cb" stroke="#d8b15a" strokeWidth="3.5" />
          {/* Clock ticks */}
          <line x1="60" y1="24" x2="60" y2="28" stroke="#16261f" strokeWidth="1.5" />
          <line x1="78" y1="42" x2="74" y2="42" stroke="#16261f" strokeWidth="1.5" />
          <line x1="60" y1="60" x2="60" y2="56" stroke="#16261f" strokeWidth="1.5" />
          <line x1="42" y1="42" x2="46" y2="42" stroke="#16261f" strokeWidth="1.5" />
          {/* Hands stopped at 04:15: hour slightly past 4, minute at 3 */}
          <line x1="60" y1="42" x2="69" y2="48" stroke="#16261f" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="60" y1="42" x2="74" y2="42" stroke="#16261f" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="60" cy="42" r="2.2" fill="#7d6125" />
          {/* Crack line across glass */}
          <path d="M47 29 L58 41 L64 38 L74 52" fill="none" stroke="#8a382e" strokeWidth="1.1" />
          <rect x="38" y="64" width="44" height="14" rx="3" fill="#16261f" stroke="#d8b15a" strokeWidth="1" />
          <text x="60" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d8b15a">
            04:15
          </text>
        </g>
      )}
      {itemId === "note" && (
        <g>
          <path d="M30 14 L86 14 L88 64 L74 70 L62 63 L48 70 L30 62 Z" fill="#ede4cb" stroke="#7d6125" strokeWidth="2" />
          <line x1="39" y1="28" x2="79" y2="28" stroke="#4f3d16" strokeWidth="2" />
          <line x1="39" y1="38" x2="72" y2="38" stroke="#4f3d16" strokeWidth="2" />
          <line x1="39" y1="48" x2="77" y2="48" stroke="#4f3d16" strokeWidth="2" />
          <text x="74" y="23" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7d6125">
            L.
          </text>
        </g>
      )}
      {itemId === "backpack" && (
        <g>
          <rect x="34" y="18" width="52" height="52" rx="10" fill="#7d5836" stroke="#16261f" strokeWidth="2.5" />
          <path d="M34 38 Q60 46 86 38" fill="none" stroke="#16261f" strokeWidth="2.5" />
          <rect x="46" y="48" width="28" height="16" rx="3" fill="#634429" stroke="#16261f" strokeWidth="2" />
          <text x="60" y="59" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ede4cb">
            E.
          </text>
        </g>
      )}
      {itemId === "folder" && (
        <g>
          <path d="M26 24 L50 24 L56 30 L94 30 L94 64 L26 64 Z" fill="#c7b281" stroke="#16261f" strokeWidth="2.5" />
          <line x1="38" y1="42" x2="82" y2="42" stroke="#574623" strokeWidth="2" />
          <line x1="38" y1="52" x2="68" y2="52" stroke="#574623" strokeWidth="2" />
          <text x="80" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#16261f">
            M.
          </text>
        </g>
      )}
      {itemId === "glasses" && (
        <g>
          <rect x="24" y="28" width="72" height="30" rx="12" fill="#8f7236" stroke="#16261f" strokeWidth="2.5" />
          <line x1="24" y1="43" x2="96" y2="43" stroke="#16261f" strokeWidth="2" />
          <circle cx="60" cy="43" r="8" fill="#ede4cb" stroke="#16261f" strokeWidth="1.5" />
          <text x="60" y="46.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#16261f">
            A.
          </text>
        </g>
      )}
    </svg>
  );
}

function BootPrintSvg({ trackId }) {
  const isNarrow = trackId === "Track A";
  const isWide = trackId === "Track D";
  const bodyScaleX = isNarrow ? 0.85 : isWide ? 1.12 : 1;

  return (
    <svg className="l2-boot-svg" viewBox="0 0 120 150" aria-hidden="true">
      <rect width="120" height="150" rx="6" fill="#c9ba92" />
      <g transform={`translate(${60 - 60 * bodyScaleX}, 0) scale(${bodyScaleX}, 1)`}>
        {/* Forefoot sole */}
        <path
          d="M40 78 C32 52 38 20 60 18 C82 20 88 52 80 78 Z"
          fill="#4a3727"
          stroke="#261b12"
          strokeWidth="2"
        />
        {/* Tread grooves */}
        <line x1="42" y1="36" x2="78" y2="36" stroke="#c9ba92" strokeWidth="3" />
        <line x1="39" y1="50" x2="81" y2="50" stroke="#c9ba92" strokeWidth="3" />
        <line x1="41" y1="64" x2="79" y2="64" stroke="#c9ba92" strokeWidth="3" />

        {trackId === "Track B" && (
          <>
            <line x1="46" y1="26" x2="72" y2="70" stroke="#c9ba92" strokeWidth="2.5" />
            <circle cx="46" cy="28" r="4" fill="#c9ba92" />
          </>
        )}

        {/* Heel */}
        <path
          d="M41 90 L79 90 L76 122 Q60 132 44 122 Z"
          fill="#4a3727"
          stroke="#261b12"
          strokeWidth="2"
        />

        {trackId === "Track A" && (
          <ellipse cx="60" cy="108" rx="10" ry="8" fill="#5d4633" />
        )}

        {trackId === "Track B" && (
          <g stroke="#c9ba92" strokeWidth="2">
            <line x1="45" y1="100" x2="75" y2="100" />
            <line x1="45" y1="112" x2="75" y2="112" />
          </g>
        )}

        {trackId === "Track C" && (
          /* Distinct diagonal notch across right heel */
          <polygon points="56,90 79,110 79,119 50,90" fill="#c9ba92" />
        )}

        {trackId === "Track D" && (
          <>
            <path d="M46 108 L60 98 L74 108" fill="none" stroke="#c9ba92" strokeWidth="3" />
            <circle cx="60" cy="116" r="5" fill="#c9ba92" />
          </>
        )}
      </g>
      <text x="60" y="143" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16261f">
        SIZE {trackId === "Track A" ? "8" : trackId === "Track D" ? "11" : "10"}
      </text>
    </svg>
  );
}

/* FRONT PAGE: title screen shown before the puzzles */
function IntroScreen({ hero, onStart, onBack }) {
  const resolvedHero = hero === "Lara" ? "Lara" : "Ethan";
  const heroProfile = resolvedHero === "Lara" ? laraProfile : ethanProfile;

  const characters = [
    { name: "Arthur", image: arthurProfile },
    { name: resolvedHero, image: heroProfile },
    { name: "Maya", image: mayaProfile },
  ];

  return (
    <main className="l2-intro" aria-labelledby="l2-intro-title">
      <div className="l2-intro-inner">
        <p className="l2-intro-kicker">Level 2</p>
        <h1 id="l2-intro-title" className="l2-intro-title">
          Old Campsite
        </h1>
        <p className="l2-intro-sub">
          Investigating together: {resolvedHero}, Maya &amp; Arthur. Liam is missing.
        </p>

        <div className="l2-character-profiles">
          {characters.map((character) => (
            <div className="l2-character-card" key={character.name}>
              <div className="l2-character-portrait">
                <img src={character.image} alt={character.name} />
              </div>
              <p>{character.name}</p>
            </div>
          ))}
        </div>

        <p className="l2-intro-hero">Playing as {resolvedHero}</p>

        <button type="button" className="l2-intro-start" onClick={onStart}>
          Step inside
        </button>
        <button type="button" className="l2-intro-back" onClick={onBack}>
          Back to the map
        </button>
      </div>
    </main>
  );
}

export default function Level2({ hero, onComplete, onBack }) {
  const savedState = cloud.checkpoint(2);
  const resolvedHero = hero === "Lara" ? "Lara" : "Ethan";
  const heroProfile = resolvedHero === "Lara" ? laraProfile : ethanProfile;
  const dialogue = useDialogue(resolvedHero);

  // Front page is shown first; "Step inside" starts the puzzles
  const [showIntro, setShowIntro] = useState(savedState.showIntro ?? true);
  // Active major puzzle (1..3)
  const [activePuzzle, setActivePuzzle] = useState(savedState.p2Solved ? 3 : savedState.p1Solved ? 2 : savedState.activePuzzle ?? 1);

  // Completion flags
  const [p1GearSolved, setP1GearSolved] = useState(savedState.p1GearSolved ?? false);
  const [p1Solved, setP1Solved] = useState(savedState.p1Solved ?? false);
  const [p2Base64Solved, setP2Base64Solved] = useState(savedState.p2Base64Solved ?? false);
  const [p2Solved, setP2Solved] = useState(savedState.p2Solved ?? false);
  const [p3TrackSolved, setP3TrackSolved] = useState(savedState.p3TrackSolved ?? false);
  const [p3Solved, setP3Solved] = useState(savedState.p3Solved ?? false);

  // Puzzle 1 — Gear & Workstation
  const [inspectedItemId, setInspectedItemId] = useState(savedState.inspectedItemId ?? "cap");
  const [taggedItems, setTaggedItems] = useState(savedState.taggedItems ?? []);
  const [passwordInput, setPasswordInput] = useState("");
  const [p1Feedback, setP1Feedback] = useState({ type: "", text: "" });

  // Puzzle 2 — Encrypted Journal (Base64 + Atbash)
  const [b64ToolInput, setB64ToolInput] = useState("");
  const [b64ToolOutput, setB64ToolOutput] = useState(savedState.b64ToolOutput ?? "");
  const [b64Answer, setB64Answer] = useState("");
  const [atbashAnswer, setAtbashAnswer] = useState("");
  const [selectedPair, setSelectedPair] = useState(null);
  const [p2Feedback, setP2Feedback] = useState({ type: "", text: "" });

  // Puzzle 3 — Footprint Trail
  const [selectedTrack, setSelectedTrack] = useState(savedState.selectedTrack ?? null);
  const [markerSlots, setMarkerSlots] = useState(savedState.markerSlots ?? [null, null, null]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(savedState.selectedRoute ?? null);
  const [p3Feedback, setP3Feedback] = useState({ type: "", text: "" });

  // Shared 3-hint pool across Level 2
  const [revealedHints, setRevealedHints] = useState(savedState.revealedHints ?? { 1: false, 2: false, 3: false });
  cloud.useCheckpoint(2, {hero: hero, showIntro, activePuzzle, p1GearSolved, p1Solved, p2Base64Solved, p2Solved, p3TrackSolved, p3Solved, inspectedItemId, taggedItems, b64ToolOutput, selectedTrack, markerSlots, selectedRoute, revealedHints}, {
    hintsUsed:Object.values(revealedHints).filter(Boolean).length,
    inventory:p1GearSolved?[{itemName:"Liam's Cap"},{itemName:"Watch"},{itemName:"Note"}]:[],
    evidence:[p1GearSolved&&"Missing Liam",p2Solved&&"Journal",p3TrackSolved&&"Footprint"].filter(Boolean).map(evidenceName=>({evidenceName}))
  });


  // Guard so onComplete fires only once
  const completionFiredRef = useRef(false);

  const hintsUsed = Object.values(revealedHints).filter(Boolean).length;
  const hintsLeft = MAX_HINTS - hintsUsed;
  const allSolved = p1Solved && p2Solved && p3Solved;
  const inspectedItem = GEAR_ITEMS.find((item) => item.id === inspectedItemId) || GEAR_ITEMS[0];

  const triggerComplete = () => {
    if (completionFiredRef.current) return;
    completionFiredRef.current = true;
    onComplete?.();
  };

  const canVisitPuzzle = (num) => {
    if (num === 1) return true;
    if (num === 2) return p1Solved;
    if (num === 3) return p2Solved;
    return false;
  };

  const handleUseHint = () => {
    if (revealedHints[activePuzzle] || hintsLeft <= 0) return;
    setRevealedHints((prev) => ({ ...prev, [activePuzzle]: true }));
  };

  // --- Puzzle 1A: Identify Liam's 3 Belongings ---
  const toggleTagItem = (id) => {
    if (p1GearSolved) return;
    setTaggedItems((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
    setP1Feedback({ type: "", text: "" });
  };

  const handleVerifyBelongings = () => {
    if (taggedItems.length !== 3 || p1GearSolved) return;
    const correctCount = taggedItems.filter((id) =>
      GEAR_ITEMS.find((g) => g.id === id)?.belongsToLiam
    ).length;

    if (correctCount === 3) {
      setP1GearSolved(true);
      setP1Feedback({
        type: "success",
        text: "All 3 of Liam's items confirmed: cap patch 'PINE', watch stopped at '04:15', and boot record (size 10, diagonal right-heel notch). Workstation terminal unlocked for login.",
      });
    } else {
      setP1Feedback({
        type: "error",
        text: `${correctCount} of 3 tagged items belong to Liam. Inspect every item's initials — keep only the ones marked 'L.'.`,
      });
    }
  };

  // --- Puzzle 1B: Workstation Password ---
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const cleaned = passwordInput.trim().toUpperCase();
    if (!cleaned) {
      setP1Feedback({ type: "error", text: "Enter the recovered password to continue." });
      return;
    }
    cloud.attempt(2,"workstation",cleaned,cleaned === WORKSTATION_PASSWORD);
    if (cleaned === WORKSTATION_PASSWORD) {
      setP1Solved(true);
      setP1Feedback({
        type: "success",
        text: "Access granted (PINE0415). Last active session: 04:15. Liam's two-layer encrypted journal backup recovered.",
      });
      dialogue.say(
        [...L2_DIALOGUE.p1After, ...L2_DIALOGUE.p2Before],
        () => setActivePuzzle(2)
      );
    } else {
      setP1Feedback({
        type: "error",
        text: "Access denied. Check Liam's cap patch and the exact time his wristwatch stopped (4 digits, no colon).",
      });
    }
  };

  // --- Puzzle 2A: Base64 Workbench + Check ---
  const handleRunBase64Tool = () => {
    const source = b64ToolInput.trim();
    if (!source) {
      setB64ToolOutput("Paste the encoded text from the journal above first.");
      return;
    }
    const decoded = safeBase64Decode(source);
    if (!decoded) {
      setB64ToolOutput("That string is not valid Base64. Check all characters including '='.");
    } else {
      setB64ToolOutput(decoded);
    }
  };

  const handleVerifyBase64 = (e) => {
    e.preventDefault();
    const cleaned = b64Answer.trim().toUpperCase();
    if (cleaned === JOURNAL_ATBASH) {
      setP2Base64Solved(true);
      setP2Feedback({
        type: "success",
        text: "Outer Base64 layer decoded: OZYTZGV. Now mirror every letter using the Atbash chart.",
      });
    } else {
      setP2Feedback({
        type: "error",
        text: "Invalid Base64 output. Notice the '==' padding — decode the outer Base64 layer first.",
      });
    }
  };

  // --- Puzzle 2B: Atbash Mirror Check ---
  const handleVerifyAtbash = (e) => {
    e.preventDefault();
    const cleaned = atbashAnswer.trim().toUpperCase();
    cloud.attempt(2,"journal",cleaned,cleaned === JOURNAL_PLAINTEXT);
    if (cleaned === JOURNAL_PLAINTEXT) {
      setP2Solved(true);
      setP2Feedback({
        type: "success",
        text: "Journal decoded: LABGATE. Note recovered — 'Heading past the campsite ridge toward LABGATE before dawn.'",
      });
      dialogue.say(
        [...L2_DIALOGUE.p2After, ...L2_DIALOGUE.p3Before],
        () => setActivePuzzle(3)
      );
    } else {
      setP2Feedback({
        type: "error",
        text: "That doesn't match the mirrored alphabet. Pair each letter with its opposite end (A↔Z, B↔Y, C↔X...).",
      });
    }
  };

  // --- Puzzle 3A: Boot-Print Comparison ---
  const handleVerifyTrack = () => {
    if (!selectedTrack || p3TrackSolved) return;
    if (selectedTrack === TARGET_TRACK) {
      setP3TrackSolved(true);
      setP3Feedback({
        type: "success",
        text: "Match confirmed: Track C (size 10, diagonal right-heel notch) matches Liam's gear record.",
      });
    } else {
      setP3Feedback({
        type: "error",
        text: "That tread doesn't match Liam's gear record. Compare the sole size and heel notch carefully.",
      });
    }
  };

  // --- Puzzle 3B: Timeline Ordering & Last Known Location ---
  const placeMarkerInSlot = (slotIndex, markerId) => {
    if (!markerId || p3Solved) return;
    setMarkerSlots((prev) => {
      const next = prev.map((id) => (id === markerId ? null : id));
      next[slotIndex] = markerId;
      return next;
    });
    setSelectedMarker(null);
    setP3Feedback({ type: "", text: "" });
  };

  const clearMarkerSlot = (slotIndex) => {
    if (p3Solved) return;
    setMarkerSlots((prev) => prev.map((id, idx) => (idx === slotIndex ? null : id)));
    setP3Feedback({ type: "", text: "" });
  };

  const placedMarkers = new Set(markerSlots.filter(Boolean));
  const allSlotsFilled = markerSlots.every(Boolean);

  const handleConfirmTrail = () => {
    if (!allSlotsFilled || !selectedRoute || p3Solved) return;
    const orderCorrect = EXPECTED_MARKER_ORDER.every((id, idx) => markerSlots[idx] === id);
    const routeCorrect = selectedRoute === TARGET_ROUTE;

    cloud.attempt(2,"route",[selectedTrack,...markerSlots,selectedRoute].join("|"),orderCorrect && routeCorrect);
    if (orderCorrect && routeCorrect) {
      setP3Solved(true);
      setP3Feedback({
        type: "success",
        text: "Trail verified! Liam's last known location is the North-East Ridge heading toward the Laboratory.",
      });
      dialogue.say(
        [...L2_DIALOGUE.p3After, ...L2_DIALOGUE.complete],
        () => triggerComplete()
      );
    } else if (!orderCorrect && !routeCorrect) {
      setP3Feedback({
        type: "error",
        text: "The timeline doesn't line up with the campsite clues. Start at the workstation time (04:15), follow the physical sign, and end at the journal landmark.",
      });
    } else if (!orderCorrect) {
      setP3Feedback({
        type: "error",
        text: "The route matches, but the marker order is wrong. Start at 04:15 beside the workstation and finish at the ridge signpost.",
      });
    } else {
      setP3Feedback({
        type: "error",
        text: "The marker order is right, but that clearing route doesn't lead toward LABGATE.",
      });
    }
  };

  const currentFeedback =
    activePuzzle === 1 ? p1Feedback : activePuzzle === 2 ? p2Feedback : p3Feedback;

  if (showIntro) {
    return (
      <IntroScreen
        hero={resolvedHero}
        onStart={() => {
          setShowIntro(false);
          dialogue.say([...L2_DIALOGUE.scene1, ...L2_DIALOGUE.p1Before]);
        }}
        onBack={onBack}
      />
    );
  }

  return (
    <main className="l2-container" aria-labelledby="l2-title">
      {dialogue.line && (
        <div className="l2-dialogue-overlay">
          <DialogueBox dialogue={dialogue} />
        </div>
      )}
      <header className="l2-header">
        <div className="l2-heading">
          <p className="l2-kicker">Level 2 · The First Disappearance</p>
          <h1 id="l2-title" className="l2-title">
            Old Campsite
          </h1>
          <div className="l2-meta-row">
            {hero && (
              <img className="l2-meta-avatar" src={heroProfile} alt="" />
            )}
            <p className="l2-meta">
              {hero ? `Playing as ${resolvedHero} · ` : ""}
              Investigating together: {resolvedHero}, Maya &amp; Arthur (Liam is missing)
            </p>
          </div>
        </div>

        <nav className="l2-nav" aria-label="Level 2 navigation">
          <div className="l2-steps" aria-label="Puzzle progress">
            {[1, 2, 3].map((num) => {
              const solved = num === 1 ? p1Solved : num === 2 ? p2Solved : p3Solved;
              const unlocked = canVisitPuzzle(num);
              const isActive = !allSolved && activePuzzle === num;
              return (
                <button
                  key={num}
                  type="button"
                  className={`l2-step-btn${isActive ? " is-active" : ""}${solved ? " is-solved" : ""}`}
                  disabled={!unlocked}
                  onClick={() => setActivePuzzle(num)}
                >
                  {solved ? `✓ P${num}` : `P${num}`}
                </button>
              );
            })}
          </div>

          <span className="l2-hint-pill" aria-live="polite">
            Hints Left: {hintsLeft} / {MAX_HINTS}
          </span>
        </nav>
      </header>

      <div className="l2-body">
        <section className="l2-scene" aria-label="Old campsite workspace">
          <div className="l2-stage">
            {/* COMPLETION VIEW */}
            {allSolved ? (
              <div className="l2-complete-card">
                <span className="l2-badge">Level 2 Complete</span>
                <h2 className="l2-complete-title">Trail Confirmed</h2>
                <p className="l2-complete-sub">
                  {resolvedHero}, Maya, and Arthur have reconstructed Liam&apos;s last known location from the Old Campsite.
                </p>

                <div className="l2-reward-grid">
                  <div className="l2-reward-chip">
                    <span className="l2-slot-label">Password</span>
                    <strong>{WORKSTATION_PASSWORD}</strong>
                  </div>
                  <div className="l2-reward-chip">
                    <span className="l2-slot-label">Journal</span>
                    <strong>{JOURNAL_PLAINTEXT}</strong>
                  </div>
                  <div className="l2-reward-chip">
                    <span className="l2-slot-label">Boot Track</span>
                    <strong>{TARGET_TRACK}</strong>
                  </div>
                  <div className="l2-reward-chip">
                    <span className="l2-slot-label">Last Seen</span>
                    <strong>{TARGET_ROUTE}</strong>
                  </div>
                </div>

                <div className="l2-next-box">
                  <p className="l2-slot-label">Next Destination</p>
                  <p className="l2-next-title">Level 3 — Laboratory</p>
                  <p className="l2-next-desc">
                    Silent terminals, filing cabinets and research papers.
                  </p>
                </div>

                <button
                  type="button"
                  className="l2-btn"
                  onClick={() => {
                    triggerComplete();
                    onBack?.();
                  }}
                >
                  Return to Expedition Map
                </button>
              </div>
            ) : activePuzzle === 1 ? (
              /* PUZZLE 1: ABANDONED GEAR & LOCKED WORKSTATION */
              <div className="l2-workspace">
                <div className="l2-workspace-head">
                  <span className="l2-badge">
                    Puzzle 1 · {p1GearSolved ? "Stage 1B: Damaged Workstation" : "Stage 1A: Missing Belongings"}
                  </span>
                  <h2 className="l2-workspace-title">Abandoned Gear &amp; Locked Workstation</h2>
                </div>

                {!p1GearSolved ? (
                  <div className="l2-gear-layout">
                    <p className="l2-stage-muted">
                      Inspect the 6 campsite items. Tag the <strong>3 items belonging to Liam</strong> (marked <strong>L.</strong>).
                    </p>

                    <div className="l2-gear-grid">
                      {GEAR_ITEMS.map((item) => {
                        const isInspected = inspectedItemId === item.id;
                        const isTagged = taggedItems.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`l2-gear-card${isInspected ? " is-inspected" : ""}${isTagged ? " is-tagged" : ""}`}
                            onClick={() => setInspectedItemId(item.id)}
                          >
                            <GearSvg itemId={item.id} />
                            <span className="l2-gear-name">{item.name}</span>
                            <span className="l2-gear-tag">
                              {isTagged ? "Tagged: Liam" : `Tag: ${item.initials}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="l2-inspect-box">
                      <div>
                        <p className="l2-slot-label">Inspecting Item</p>
                        <p className="l2-inspect-title">
                          {inspectedItem.name} ({inspectedItem.initials})
                        </p>
                        <p className="l2-inspect-copy">{inspectedItem.summary}</p>
                        <p className="l2-inspect-detail">{inspectedItem.detail.replace("{hero}", resolvedHero)}</p>
                      </div>
                      <button
                        type="button"
                        className={`l2-tool-btn${taggedItems.includes(inspectedItem.id) ? " is-active" : ""}`}
                        onClick={() => toggleTagItem(inspectedItem.id)}
                      >
                        {taggedItems.includes(inspectedItem.id)
                          ? "Remove Liam Tag"
                          : "Tag as Liam's"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="l2-terminal">
                    <div className="l2-terminal-bar">
                      <span>CAMPSITE WORKSTATION · OFFLINE</span>
                      <span>LAST ACTIVE: 04:15</span>
                    </div>
                    <div className="l2-terminal-body">
                      <p className="l2-terminal-line">
                        &gt; STATUS: Session interrupted unexpectedly at <strong>04:15</strong>.
                      </p>
                      <p className="l2-terminal-line">
                        &gt; RECOVERY HINT: <strong>[CAP PATCH] + [WATCH TIME HHMM]</strong>
                      </p>
                      <div className="l2-terminal-clues">
                        <div className="l2-mini-clue">
                          <span className="l2-slot-label">Cap Patch (L.)</span>
                          <strong>PINE</strong>
                        </div>
                        <div className="l2-mini-clue">
                          <span className="l2-slot-label">Stopped Watch (L.)</span>
                          <strong>04:15</strong>
                        </div>
                        <div className="l2-mini-clue">
                          <span className="l2-slot-label">Boot Record (L.)</span>
                          <strong>Size 10 · R. Heel Notch</strong>
                        </div>
                      </div>

                      {p1Solved && (
                        <div className="l2-terminal-unlocked">
                          <p className="l2-terminal-line">
                            &gt; LOGIN SUCCESSFUL · Backup file located: <strong>journal.enc</strong>
                          </p>
                          <p className="l2-terminal-line">
                            &gt; ENCODED PAYLOAD: <strong>{JOURNAL_BASE64}</strong>
                          </p>
                          <p className="l2-terminal-line">
                            &gt; LAYERS DETECTED: Layer 1 (Base64) → Layer 2 (Atbash Mirror A↔Z)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : activePuzzle === 2 ? (
              /* PUZZLE 2: LIAM'S ENCRYPTED JOURNAL */
              <div className="l2-workspace">
                <div className="l2-workspace-head">
                  <span className="l2-badge">
                    Puzzle 2 · {p2Base64Solved ? "Stage 2B: Atbash Mirror" : "Stage 2A: Base64 Layer"}
                  </span>
                  <h2 className="l2-workspace-title">Liam&apos;s Encrypted Journal</h2>
                </div>

                {!p2Base64Solved ? (
                  <div className="l2-journal-box">
                    <div className="l2-payload-card">
                      <span className="l2-slot-label">Encrypted Journal Payload (from Workstation · 04:15)</span>
                      <p className="l2-payload-code">{JOURNAL_BASE64}</p>
                      <p className="l2-stage-muted">
                        Notice the <strong>==</strong> padding — peel the outer Base64 layer first.
                      </p>
                    </div>

                    <div className="l2-workbench">
                      <p className="l2-slot-label">Base64 Decoder Workbench</p>
                      <div className="l2-workbench-row">
                        <input
                          type="text"
                          className="l2-input"
                          value={b64ToolInput}
                          onChange={(e) => setB64ToolInput(e.target.value)}
                          placeholder="Paste encoded payload here"
                          aria-label="Base64 decoder input"
                        />
                        <button
                          type="button"
                          className="l2-tool-btn is-active"
                          onClick={handleRunBase64Tool}
                        >
                          Decode Base64
                        </button>
                      </div>
                      <div className="l2-workbench-out" aria-live="polite">
                        <span>Output:</span>{" "}
                        <strong>{b64ToolOutput || "Waiting for input..."}</strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="l2-journal-box">
                    <div className="l2-payload-card">
                      <span className="l2-slot-label">Intermediate Text (after Base64)</span>
                      <div className="l2-letter-tiles">
                        {JOURNAL_ATBASH.split("").map((ch, idx) => (
                          <span key={`${ch}-${idx}`} className="l2-tile">
                            {ch}
                          </span>
                        ))}
                      </div>
                      <p className="l2-stage-muted">
                        Click any pair in the Atbash mirror chart below to inspect its opposite letter.
                      </p>
                    </div>

                    <div className="l2-atbash-grid" aria-label="Atbash mirror alphabet chart">
                      {ATBASH_PAIRS.map((pair) => {
                        const isPicked =
                          selectedPair?.left === pair.left && selectedPair?.right === pair.right;
                        return (
                          <button
                            key={pair.left}
                            type="button"
                            className={`l2-pair-btn${isPicked ? " is-active" : ""}`}
                            onClick={() => setSelectedPair(pair)}
                          >
                            <span>{pair.left}</span>
                            <small>↔</small>
                            <span>{pair.right}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedPair && (
                      <p className="l2-pair-note" aria-live="polite">
                        Mirror pair selected: <strong>{selectedPair.left}</strong> ↔{" "}
                        <strong>{selectedPair.right}</strong>
                      </p>
                    )}

                    {p2Solved && (
                      <div className="l2-journal-note">
                        <span className="l2-slot-label">Recovered Journal Note</span>
                        <p>
                          &ldquo;Heading past the campsite ridge toward <strong>{JOURNAL_PLAINTEXT}</strong> before dawn.&rdquo;
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* PUZZLE 3: THE FOOTPRINT TRAIL */
              <div className="l2-workspace">
                <div className="l2-workspace-head">
                  <span className="l2-badge">
                    Puzzle 3 · {p3TrackSolved ? "Stage 3B: Trail Timeline & Route" : "Stage 3A: Boot-Print Match"}
                  </span>
                  <h2 className="l2-workspace-title">The Footprint Trail</h2>
                </div>

                {!p3TrackSolved ? (
                  <div className="l2-track-stage">
                    <div className="l2-ref-banner">
                      <span className="l2-slot-label">Liam&apos;s Gear Record (from Puzzle 1)</span>
                      <p>
                        <strong>Size 10</strong> 
                      </p>
                    </div>

                    <div className="l2-track-grid">
                      {BOOT_TRACKS.map((track) => {
                        const isSelected = selectedTrack === track.id;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            className={`l2-track-card${isSelected ? " is-selected" : ""}`}
                            onClick={() => {
                              setSelectedTrack(track.id);
                              setP3Feedback({ type: "", text: "" });
                            }}
                          >
                            <BootPrintSvg trackId={track.id} />
                            <strong>{track.id}</strong>
                            <small>{track.note}</small>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="l2-trail-stage">
                    <div className="l2-timeline-wrap">
                      <p className="l2-slot-label">
                        1. Order the 3 Trail Markers (Drag &amp; Drop or Click)
                      </p>
                      <div className="l2-slots-row">
                        {["1. Departure", "2. Mid-Trail", "3. Last Seen"].map((heading, idx) => {
                          const markerId = markerSlots[idx];
                          const marker = TRAIL_MARKERS.find((m) => m.id === markerId);
                          return (
                            <div
                              key={heading}
                              className={`l2-order-slot${marker ? " is-filled" : ""}`}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                placeMarkerInSlot(idx, e.dataTransfer.getData("text/plain"));
                              }}
                            >
                              <span className="l2-order-head">{heading}</span>
                              <button
                                type="button"
                                className="l2-order-btn"
                                onClick={() => {
                                  if (selectedMarker) {
                                    placeMarkerInSlot(idx, selectedMarker);
                                  } else if (marker) {
                                    clearMarkerSlot(idx);
                                  }
                                }}
                              >
                                {marker ? marker.label : "Drop / Select"}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <div className="l2-marker-tray" aria-label="Trail markers">
                        {TRAIL_MARKERS.map((marker) => {
                          const used = placedMarkers.has(marker.id);
                          const isPicked = selectedMarker === marker.id;
                          return (
                            <button
                              key={marker.id}
                              type="button"
                              draggable={!used && !p3Solved}
                              onDragStart={(e) => {
                                e.dataTransfer.setData("text/plain", marker.id);
                                setSelectedMarker(marker.id);
                              }}
                              onClick={() => {
                                if (used || p3Solved) return;
                                setSelectedMarker((prev) => (prev === marker.id ? null : marker.id));
                              }}
                              disabled={used || p3Solved}
                              className={`l2-marker-token${isPicked ? " is-selected" : ""}`}
                            >
                              <strong>{marker.label}</strong>
                              <small>{marker.detail}</small>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="l2-route-wrap">
                      <p className="l2-slot-label">2. Select Liam&apos;s Last Known Location</p>
                      <div className="l2-route-grid">
                        <svg className="l2-route-svg" viewBox="0 0 300 190" aria-label="Campsite route diagram">
                          <rect width="300" height="190" rx="6" fill="#1e3129" />
                          {ROUTE_OPTIONS.map((r) => (
                            <line
                              key={r.id}
                              x1="150"
                              y1="96"
                              x2={r.x}
                              y2={r.y}
                              stroke={selectedRoute === r.id ? "#d8b15a" : "#6b8075"}
                              strokeWidth={selectedRoute === r.id ? "3.5" : "2"}
                              strokeDasharray="6 5"
                            />
                          ))}
                          <circle cx="150" cy="96" r="14" fill="#ede4cb" stroke="#d8b15a" strokeWidth="2.5" />
                          <text x="150" y="100" textAnchor="middle" fontSize="8" fontWeight="800" fill="#16261f">
                            CAMP
                          </text>
                          {ROUTE_OPTIONS.map((r) => (
                            <circle
                              key={r.id}
                              cx={r.x}
                              cy={r.y}
                              r={selectedRoute === r.id ? "9" : "6.5"}
                              fill={selectedRoute === r.id ? "#d8b15a" : "#9db3aa"}
                              stroke="#16261f"
                              strokeWidth="2"
                            />
                          ))}
                        </svg>

                        <div className="l2-route-buttons">
                          {ROUTE_OPTIONS.map((route) => (
                            <button
                              key={route.id}
                              type="button"
                              className={`l2-route-btn${selectedRoute === route.id ? " is-selected" : ""}`}
                              onClick={() => {
                                setSelectedRoute(route.id);
                                setP3Feedback({ type: "", text: "" });
                              }}
                            >
                              <strong>{route.id}</strong>
                              <small>{route.desc}</small>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Evidence & Clue Log (replaces dialogue placeholder, no unapproved dialogue) */}
          <div className="l2-dialogue" aria-live="polite">
            <h2 className="l2-section-title">Evidence &amp; Clue Log</h2>
            <div className="l2-clue-row">
              <div className={`l2-clue-chip${p1GearSolved ? " is-found" : ""}`}>
                <span className="l2-clue-label">Belongings</span>
                <strong>{p1GearSolved ? "PINE · 04:15" : `${taggedItems.length} / 3`}</strong>
              </div>
              <div className={`l2-clue-chip${p1Solved ? " is-found" : ""}`}>
                <span className="l2-clue-label">Password</span>
                <strong>{p1Solved ? WORKSTATION_PASSWORD : "—"}</strong>
              </div>
              <div className={`l2-clue-chip${p2Solved ? " is-found" : ""}`}>
                <span className="l2-clue-label">Journal</span>
                <strong>{p2Solved ? JOURNAL_PLAINTEXT : p2Base64Solved ? JOURNAL_ATBASH : "—"}</strong>
              </div>
              <div className={`l2-clue-chip${p3TrackSolved ? " is-found" : ""}`}>
                <span className="l2-clue-label">Boot Track</span>
                <strong>{p3TrackSolved ? TARGET_TRACK : "—"}</strong>
              </div>
              <div className={`l2-clue-chip${p3Solved ? " is-found" : ""}`}>
                <span className="l2-clue-label">Last Location</span>
                <strong>{p3Solved ? TARGET_ROUTE : "—"}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Right Objective & Hint Panel */}
        <aside className="l2-panel" aria-label="Puzzle objective panel">
          <div className="l2-panel-head">
            <h2 className="l2-panel-title">
              {allSolved ? "Completed" : `Puzzle ${activePuzzle}`}
            </h2>
            <span className="l2-badge">
              {allSolved
                ? "Solved"
                : activePuzzle === 1
                  ? p1Solved
                    ? "Solved"
                    : "In Progress"
                  : activePuzzle === 2
                    ? p2Solved
                      ? "Solved"
                      : "In Progress"
                    : p3Solved
                      ? "Solved"
                      : "In Progress"}
            </span>
          </div>

          {allSolved ? (
            <div className="l2-panel-block">
              <p className="l2-panel-copy">
                Liam&apos;s trail leads away from the Old Campsite along the{" "}
                <strong>{TARGET_ROUTE}</strong>.
              </p>
              <p className="l2-panel-copy">
                Next stop on the map: <strong>Level 3 — Laboratory</strong>.
              </p>
            </div>
          ) : activePuzzle === 1 ? (
            <div className="l2-panel-block">
              {!p1GearSolved ? (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 1A:</strong> Inspect the 6 items and tag the 3 that belong to Liam.
                  </p>
                  <div className="l2-slot">
                    <span className="l2-slot-label">Tagged for Liam</span>
                    <span className="l2-slot-value">{taggedItems.length} / 3 selected</span>
                  </div>
                  <button
                    type="button"
                    className="l2-btn l2-btn-primary"
                    disabled={taggedItems.length !== 3}
                    onClick={handleVerifyBelongings}
                  >
                    Confirm Liam&apos;s Belongings
                  </button>
                </>
              ) : (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 1B:</strong> Combine Liam&apos;s cap patch and stopped watch time (04:15) to unlock the workstation.
                  </p>
                  <form className="l2-form" onSubmit={handlePasswordSubmit}>
                    <label htmlFor="l2-pass-input" className="l2-field-label">
                      Workstation Password
                    </label>
                    <input
                      id="l2-pass-input"
                      type="text"
                      className="l2-input"
                      value={passwordInput}
                      disabled={p1Solved}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Format: WORD"
                      autoComplete="off"
                    />
                    <button
                      type="submit"
                      className="l2-btn l2-btn-primary"
                      disabled={p1Solved}
                    >
                      Unlock Workstation
                    </button>
                  </form>
                </>
              )}

              {p1Solved && (
                <button
                  type="button"
                  className="l2-btn l2-btn-primary"
                  onClick={() => setActivePuzzle(2)}
                >
                  Proceed to Puzzle 2 →
                </button>
              )}
            </div>
          ) : activePuzzle === 2 ? (
            <div className="l2-panel-block">
              {!p2Base64Solved ? (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 2A:</strong> Use the Base64 workbench to decode <strong>{JOURNAL_BASE64}</strong> and submit the intermediate string.
                  </p>
                  <form className="l2-form" onSubmit={handleVerifyBase64}>
                    <label htmlFor="l2-b64-input" className="l2-field-label">
                      Intermediate Text
                    </label>
                    <input
                      id="l2-b64-input"
                      type="text"
                      className="l2-input"
                      value={b64Answer}
                      onChange={(e) => setB64Answer(e.target.value)}
                      placeholder="Decoded Base64 result"
                      autoComplete="off"
                    />
                    <button type="submit" className="l2-btn l2-btn-primary">
                      Verify Base64 Layer
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 2B:</strong> Mirror every letter of <strong>{JOURNAL_ATBASH}</strong> using the Atbash chart (A↔Z).
                  </p>
                  <form className="l2-form" onSubmit={handleVerifyAtbash}>
                    <label htmlFor="l2-atbash-input" className="l2-field-label">
                      Final Journal Keyword
                    </label>
                    <input
                      id="l2-atbash-input"
                      type="text"
                      className="l2-input"
                      value={atbashAnswer}
                      disabled={p2Solved}
                      onChange={(e) => setAtbashAnswer(e.target.value)}
                      placeholder="Enter decoded keyword"
                      autoComplete="off"
                    />
                    <button
                      type="submit"
                      className="l2-btn l2-btn-primary"
                      disabled={p2Solved}
                    >
                      Decode Journal Entry
                    </button>
                  </form>
                </>
              )}

              {p2Solved && (
                <button
                  type="button"
                  className="l2-btn l2-btn-primary"
                  onClick={() => setActivePuzzle(3)}
                >
                  Proceed to Puzzle 3 →
                </button>
              )}
            </div>
          ) : (
            <div className="l2-panel-block">
              {!p3TrackSolved ? (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 3A:</strong> Select the boot print matching Liam's gear record (size 10, diagonal right-heel notch).
                  </p>
                  <div className="l2-slot">
                    <span className="l2-slot-label">Selected Track</span>
                    <span className="l2-slot-value">{selectedTrack || "None selected"}</span>
                  </div>
                  <button
                    type="button"
                    className="l2-btn l2-btn-primary"
                    disabled={!selectedTrack}
                    onClick={handleVerifyTrack}
                  >
                    Match Boot Print
                  </button>
                </>
              ) : (
                <>
                  <p className="l2-panel-copy">
                    <strong>Stage 3B:</strong> Put the 3 trail markers in chronological order and pick Liam's last known location.
                  </p>
                  <div className="l2-slot">
                    <span className="l2-slot-label">Selected Route</span>
                    <span className="l2-slot-value">{selectedRoute || "None selected"}</span>
                  </div>
                  <button
                    type="button"
                    className="l2-btn l2-btn-primary"
                    disabled={!allSlotsFilled || !selectedRoute || p3Solved}
                    onClick={handleConfirmTrail}
                  >
                    Confirm Last Known Location
                  </button>
                </>
              )}
            </div>
          )}

          {/* Feedback Banner */}
          {currentFeedback.text && !allSolved && (
            <div
              className={`l2-feedback l2-feedback-${currentFeedback.type}`}
              role="status"
            >
              {currentFeedback.text}
            </div>
          )}

          {/* Limited 3-Hint Pool */}
          {!allSolved && (
            <div className="l2-hint-box">
              <div className="l2-hint-head">
                <span className="l2-slot-label">Hint System</span>
                <span className="l2-hint-count">
                  {hintsLeft} / {MAX_HINTS} remaining
                </span>
              </div>

              {revealedHints[activePuzzle] ? (
                <p className="l2-hint-text">{HINTS[activePuzzle]}</p>
              ) : (
                <button
                  type="button"
                  className="l2-tool-btn l2-hint-trigger"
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