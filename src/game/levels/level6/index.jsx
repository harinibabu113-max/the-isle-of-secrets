import * as cloud from "../../landing/expedition.js";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Binary,
  Camera,
  ChevronRight,
  Disc3,
  FileSearch,
  FolderOpen,
  Headphones,
  KeyRound,
  Lightbulb,
  Link2,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  ANSWER_HASHES,
  LEVEL6_ID,
  STAGE_META,
  getClosingDialogue,
  getIntroDialogue,
} from "./data.js";
import { verifyAnswerHash } from "./crypto.js";
import {
  buildStage1Copies,
  buildStage2Fragments,
  buildStage3StegoWav,
  getMissingTeamAssets,
} from "./audioEngine.js";
import TypingText from "./TypingText.jsx";
import Stage1FileIntegrity from "./Stage1FileIntegrity.jsx";
import Stage2HashChain from "./Stage2HashChain.jsx";
import Stage3HiddenMessage from "./Stage3HiddenMessage.jsx";
import Stage4Archive from "./Stage4Archive.jsx";
import "./Level6.css";

const DIALOGUE_MS = 4500; // each line stays this long, then advances
import RecordingRoom from "./RecordingRoom.jsx";
import ethanHead from "./assets/ethan_head.png";
import laraHead from "./assets/lara_head.png";
import laraPortrait from "./assets/lara.png";
import ethanPortrait from "./assets/ethan.png";

const HEADS = { Lara: laraHead, Ethan: ethanHead };

const PROTAGONISTS = {
  Lara: laraPortrait,
  Ethan: ethanPortrait,
};

// Lara/Ethan resolve to themselves; "Explorer" or an empty name falls back to Ethan.
function resolveProtagonist(name) {
  const raw = String(name || "").trim();
  const key = Object.keys(PROTAGONISTS).find(
    (k) => k.toLowerCase() === raw.toLowerCase()
  );
  if (key) return key;
  if (!raw || raw.toLowerCase() === "explorer") return "Ethan";
  return raw;
}

function ProtagonistPortrait({ name }) {
  const key = Object.keys(PROTAGONISTS).find(
    (k) => k.toLowerCase() === String(name || "").trim().toLowerCase()
  );
  if (key) return <img src={PROTAGONISTS[key]} alt={key} className="l6-cast-hero" />;
  return (
    <div className="l6-cast-fallback" aria-label={name}>
      <span>{(name || "?").trim().charAt(0).toUpperCase()}</span>
    </div>
  );
}

const BG_GLOB = import.meta.glob("./background.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});
const LEVEL6_BG_URL = Object.values(BG_GLOB)[0] || null;

const MAX_HUD_BARS = 3;

const SCENE_OBJECTS_BY_STAGE = [
  [
    { id: "console", label: "Reel Tape Deck", sub: "Copies A / B / C & SHA-256", icon: Disc3, x: 28, y: 52 },
    { id: "registers", label: "Register Cabinet", sub: "Signed & unsigned logs", icon: FolderOpen, x: 72, y: 48 },
    { id: "keypad", label: "Console Keypad", sub: "Confirm genuine copy", icon: KeyRound, x: 50, y: 74, isPrimary: true },
  ],
  [
    { id: "console", label: "Fragment Rack", sub: "5 audio clips & verify hash", icon: Disc3, x: 30, y: 50 },
    { id: "chain", label: "Chain Terminal", sub: "Link & submit 4 fragments", icon: Link2, x: 70, y: 58, isPrimary: true },
  ],
  [
    { id: "console", label: "Master Reel Deck", sub: "Listen to line 3 & captions", icon: Headphones, x: 25, y: 54 },
    { id: "inspect", label: "File Inspector", sub: "Raw WAV trailing bytes", icon: FileSearch, x: 52, y: 34 },
    { id: "cipher", label: "Cipher Dial", sub: "Base64 & letter-shift dial", icon: Binary, x: 76, y: 56, isPrimary: true },
  ],
  [
    { id: "console", label: "Archive Cabinet", sub: "15 numbered photographs", icon: Camera, x: 34, y: 52 },
    { id: "keypad", label: "Sleeve Lock Keypad", sub: "Unlock map fragment", icon: KeyRound, x: 68, y: 60, isPrimary: true },
  ],
];

const WINDOW_TITLES = [
  "CONSOLE // STAGE_1_FILE_INTEGRITY",
  "CONSOLE // STAGE_2_HASH_CHAIN",
  "CONSOLE // STAGE_3_HIDDEN_MESSAGE",
  "CONSOLE // STAGE_4_ARCHIVE",
];


export default function Level6({ game, onComplete, onExit }) {
  const savedState = cloud.checkpoint(6);
  const heroName = resolveProtagonist(game?.hero);
  const introLines = useMemo(() => getIntroDialogue(heroName), [heroName]);
  const closingLines = useMemo(() => getClosingDialogue(heroName), [heroName]);
  const missingAssets = useMemo(() => getMissingTeamAssets(), []);

  const [phase, setPhase] = useState(savedState.phase ?? "cast"); // "cast" | "intro" | "play" | "reward"
  const [lineIndex, setLineIndex] = useState(savedState.lineIndex ?? 0);

  const [stageIndex, setStageIndex] = useState(savedState.stageIndex ?? 0);
  const [completedStages, setCompletedStages] = useState(savedState.completedStages ?? []);
  const [wrongAttempts, setWrongAttempts] = useState(savedState.wrongAttempts ?? 0);
  const [revealedHints, setRevealedHints] = useState(savedState.revealedHints ?? []);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [openWindow, setOpenWindow] = useState(null); // null | "hints" | stage-object id
  const [shakeTick, setShakeTick] = useState(0);
  const [grantedVisible, setGrantedVisible] = useState(savedState.grantedVisible ?? false);
  cloud.useCheckpoint(6, {hero: game.hero, phase, lineIndex, stageIndex, completedStages, wrongAttempts, revealedHints, grantedVisible}, {
    puzzles:[{puzzleId:"stage"+(stageIndex+1),hintsUsed:revealedHints.length}],
    evidence:completedStages.map(i=>({evidenceName:STAGE_META[i].title}))
  });


  const [copies, setCopies] = useState([]);
  const [fragments, setFragments] = useState([]);
  const [stegoFile, setStegoFile] = useState(null);
  const [audioReady, setAudioReady] = useState(false);

  const blobUrlsRef = useRef([]);

  useEffect(() => {
    let active = true;
    const urls = [];

    (async () => {
      const [builtCopies, builtFrags] = await Promise.all([
        buildStage1Copies(),
        buildStage2Fragments(),
      ]);
      const builtStego = buildStage3StegoWav();

      if (!active) {
        builtCopies.forEach((c) => URL.revokeObjectURL(c.url));
        builtFrags.forEach((f) => URL.revokeObjectURL(f.url));
        URL.revokeObjectURL(builtStego.url);
        return;
      }

      builtCopies.forEach((c) => urls.push(c.url));
      builtFrags.forEach((f) => urls.push(f.url));
      urls.push(builtStego.url);
      blobUrlsRef.current = urls;

      setCopies(builtCopies);
      setFragments(builtFrags);
      setStegoFile(builtStego);
      setAudioReady(true);
    })();

    return () => {
      active = false;
      blobUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      blobUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && openWindow && !grantedVisible) {
        setOpenWindow(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openWindow, grantedVisible]);

  // Level lock (starts at GO IN): browser Back cannot leave the level, and refresh/close asks first.
  // Both listeners are removed when the level unmounts after completion.
  const isLocked = phase !== "cast";

  useEffect(() => {
    if (!isLocked) return;
    const levelUrl = window.location.href;
    const levelState = { ...window.history.state, l6Lock: true };
    if (!window.history.state?.l6Lock) {
      window.history.pushState(levelState, "", levelUrl);
    }
    const onPopState = (e) => {
      e.stopImmediatePropagation(); // keep the host router from opening the map
      window.history.pushState(levelState, "", levelUrl);
    };
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("popstate", onPopState, true);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("popstate", onPopState, true);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [isLocked]);

  const currentStage = STAGE_META[stageIndex];
  const sceneObjects = SCENE_OBJECTS_BY_STAGE[stageIndex];

  const handleVerifyAnswer = async (rawValue) => {
    if (checking || grantedVisible) return;
    setChecking(true);
    setFeedback(null);

    try {
      const isCorrect = await cloud.verify(6,stageIndex+1,rawValue,()=>verifyAnswerHash(rawValue, ANSWER_HASHES[currentStage.key]));
      if (isCorrect) {
        setCompletedStages((prev) =>
          prev.includes(stageIndex) ? prev : [...prev, stageIndex]
        );
        setOpenWindow(null);
        setGrantedVisible(true);
      } else {
        setShakeTick((t) => t + 1);
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        const unlockedMsg =
          nextWrong <= 2
            ? ` Hint ${nextWrong + 1} unlocked.`
            : " All hints unlocked.";
        setFeedback({
          type: "error",
          message: `ACCESS DENIED. Check the evidence and try again.${unlockedMsg}`,
        });
      }
    } finally {
      setChecking(false);
    }
  };

  const handleProceedAfterGranted = () => {
    setGrantedVisible(false);
    if (stageIndex < STAGE_META.length - 1) {
      setStageIndex((i) => i + 1);
      setWrongAttempts(0);
      setRevealedHints([]);
      setFeedback(null);
      setOpenWindow(null);
    } else {
      setLineIndex(0);
      setPhase("reward");
    }
  };

  const handleRevealHint = (hintIdx) => {
    if (hintIdx > wrongAttempts) return;
    setRevealedHints((prev) =>
      prev.includes(hintIdx) ? prev : [...prev, hintIdx]
    );
  };

  const activeDialogue = phase === "reward" ? closingLines : introLines;
  const activeLine = activeDialogue[Math.min(lineIndex, activeDialogue.length - 1)];
  const inDialogue = phase === "intro" || phase === "reward";
  const levelCompletedRef = useRef(false);

  const handleDialogueContinue = () => {
    if (lineIndex < activeDialogue.length - 1) {
      setLineIndex((i) => i + 1);
    } else if (phase === "intro") {
      setPhase("play");
    } else if (!levelCompletedRef.current) {
      levelCompletedRef.current = true; // a click and the timer must not both complete the level
      onComplete?.(LEVEL6_ID);
    }
  };

  // Auto-advance the dialogue. The timer restarts on every new line, including after a click.
  const dialogueNextRef = useRef(handleDialogueContinue);
  dialogueNextRef.current = handleDialogueContinue;

  useEffect(() => {
    if (!inDialogue) return undefined;
    const id = window.setTimeout(() => dialogueNextRef.current(), DIALOGUE_MS);
    return () => window.clearTimeout(id);
  }, [inDialogue, phase, lineIndex, activeLine.text]);

  const isEntering = phase === "intro" && lineIndex === 0;
  const heroArt = PROTAGONISTS[heroName] || ethanPortrait;

  const alertBarsLit = Math.min(MAX_HUD_BARS, wrongAttempts);
  const unlockedHintCount = Math.min(3, wrongAttempts + 1);
  const isConsoleOpen = openWindow !== null && openWindow !== "hints";

  return (
    <div
      key={`l6-shake-${shakeTick}`}
      className={`l6-root${shakeTick > 0 ? " is-shaking" : ""}`}
    >
      {/* Full-screen blurred background */}
      <div className="l6-bg-layer" aria-hidden="true">
        {LEVEL6_BG_URL ? (
          <img src={LEVEL6_BG_URL} alt="" className="l6-bg-img" />
        ) : (
          <svg
            viewBox="0 0 1200 720"
            preserveAspectRatio="xMidYMid slice"
            className="l6-bg-fallback"
          >
            <defs>
              <radialGradient id="l6-glow" cx="50%" cy="28%" r="60%">
                <stop offset="0%" stopColor="#3a3324" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#0d1012" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="1200" height="720" fill="url(#l6-glow)" />
            <rect x="260" y="390" width="680" height="260" fill="#171a1c" stroke="#353b3c" strokeWidth="4" />
            <circle cx="490" cy="495" r="78" fill="#111314" stroke="#6f6246" strokeWidth="5" />
            <circle cx="710" cy="495" r="78" fill="#111314" stroke="#6f6246" strokeWidth="5" />
            <rect x="100" y="210" width="190" height="390" fill="#141719" stroke="#2c3233" strokeWidth="3" />
            <rect x="910" y="210" width="190" height="390" fill="#141719" stroke="#2c3233" strokeWidth="3" />
          </svg>
        )}
        <div className="l6-bg-overlay" />
        <div className="l6-scanlines" />
      </div>

      {/* Top HUD (hidden during dialogue) */}
      {!inDialogue && (
      <header className="l6-hud">
        <div className="l6-hud-left">
          <div className="l6-hud-title">
            <span className="l6-hud-tag">LEVEL 06</span>
            <h1>THE VOICE BENEATH</h1>
          </div>
        </div>

        <div className="l6-stage-lights" aria-label="Stage progress lights">
          {STAGE_META.map((s, idx) => {
            const done = completedStages.includes(idx);
            const active = phase === "play" && idx === stageIndex;
            return (
              <div
                key={s.key}
                className={`l6-light-item${active ? " is-active" : ""}${
                  done ? " is-done" : ""
                }`}
                title={`Stage ${s.id}: ${s.title}`}
              >
                <span className="l6-led" />
                <span>S{s.id}</span>
              </div>
            );
          })}
        </div>

        <div className="l6-hud-right">
          <div className="l6-alert-hud" role="status" aria-live="polite">
            <AlertTriangle
              size={14}
              aria-hidden="true"
              className={alertBarsLit > 0 ? "l6-alert-hot" : ""}
            />
            <span>ALERT</span>
            <div className="l6-alert-bars" aria-label={`Alert ${alertBarsLit} of ${MAX_HUD_BARS}`}>
              {Array.from({ length: MAX_HUD_BARS }).map((_, idx) => (
                <span
                  key={idx}
                  className={`l6-bar${
                    idx < alertBarsLit ? ` is-lit is-l${alertBarsLit}` : ""
                  }`}
                />
              ))}
            </div>
          </div>

          {phase === "play" && (
            <button
              type="button"
              className={`l6-hud-btn l6-hint-trigger${
                openWindow === "hints" ? " is-open" : ""
              }`}
              onClick={() =>
                setOpenWindow((prev) => (prev === "hints" ? null : "hints"))
              }
            >
              <Lightbulb size={15} aria-hidden="true" />
              <span>HINTS ({unlockedHintCount}/3)</span>
            </button>
          )}
        </div>
      </header>
      )}

      {phase === "cast" ? (
        <main className="l6-cast-layer">
          <div className="l6-cast-box">
            <p className="l6-cast-eyebrow">Level 6</p>
            <h1 className="l6-cast-title">Recording Room</h1>
            <p className="l6-cast-context">
              Three copies of an expedition recording sit on the console. One voice on the tape feels strangely familiar, and the hero is determined to find out why.
            </p>
            <ProtagonistPortrait name={heroName} />
            <p className="l6-cast-name">{heroName}</p>
            <button
              type="button"
              className="l6-btn l6-btn-primary l6-cast-go"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              <span>Step Inside</span>
            </button>
            <button
              type="button"
              className="l6-btn l6-btn-ghost l6-cast-back"
              onClick={() => onExit?.()}
            >
              <span>BACK TO MAP</span>
            </button>
          </div>
        </main>
      ) : inDialogue ? (
        <main className={`l6-stage${isEntering ? " is-entering" : ""}`} onClick={handleDialogueContinue}>
          <RecordingRoom />
          <div className="l6-walker" role="img" aria-label={heroName}>
            <img src={heroArt} alt="" />
            <img src={heroArt} alt="" />
            <img src={heroArt} alt="" />
          </div>
          <section
            className={`l6-talk${activeLine.speaker ? " has-portrait" : ""}`}
            aria-live="polite"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
                e.preventDefault();
                handleDialogueContinue();
              }
            }}
          >
            {activeLine.speaker && <img src={HEADS[activeLine.speaker] || ethanHead} alt="" />}
            <div>
              {activeLine.speaker && <h2>{activeLine.speaker}</h2>}
              <p>{activeLine.text}</p>
            </div>
            <span className="l6-talk-next" aria-hidden="true">▸</span>
          </section>
        </main>
      ) : (
        <main className="l6-scene">
          <div className="l6-scene-banner">
            <span className="l6-banner-tag">
              STAGE {currentStage.id} / {STAGE_META.length}
            </span>
            <h2>
              <TypingText
                key={`l6-title-${stageIndex}`}
                text={currentStage.title.toUpperCase()}
                speed={28}
              />
            </h2>
            <p className="l6-banner-sub">
              Click equipment in the recording room to examine tapes, hashes, and photos.
            </p>
          </div>

          {!grantedVisible && (
            <div className="l6-hotspots" role="group" aria-label="Interactive room objects">
              {sceneObjects.map((obj) => {
                const Icon = obj.icon;
                const isOpen = openWindow === obj.id;
                return (
                  <button
                    key={obj.id}
                    type="button"
                    className={`l6-hotspot${obj.isPrimary ? " is-primary" : ""}${
                      isOpen ? " is-open" : ""
                    }`}
                    style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                    onClick={() => setOpenWindow(obj.id)}
                  >
                    <span className="l6-hs-ring" aria-hidden="true" />
                    <span className="l6-hs-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="l6-hs-label">{obj.label}</span>
                    <span className="l6-hs-sub">{obj.sub}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="l6-scene-footer">
            <span>
              <Headphones size={12} aria-hidden="true" />{" "}
              {missingAssets.length > 0
                ? "PLACEHOLDER TAPE AUDIO (TEAM WAVs PENDING)"
                : "TEAM WAV ASSETS LOADED"}
            </span>
            <button
              type="button"
              className="l6-link-btn"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              [REPLAY INTRO]
            </button>
          </div>

          {/* Keep active stage mounted inside modal overlay so state (hashes, chains, dials, photos) persists! */}
          <div
            className="l6-modal-backdrop"
            style={{ display: isConsoleOpen && !grantedVisible ? "flex" : "none" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpenWindow(null);
            }}
          >
            <section
              className="l6-window"
              role="dialog"
              aria-modal="true"
              aria-label={WINDOW_TITLES[stageIndex]}
            >
              <header className="l6-win-head">
                <span className="l6-win-title">
                  <span className="l6-win-dot" aria-hidden="true" />
                  {WINDOW_TITLES[stageIndex]}
                </span>
                <button
                  type="button"
                  className="l6-win-close"
                  onClick={() => setOpenWindow(null)}
                  aria-label="Close window"
                >
                  <span>ESC</span>
                  <X size={16} aria-hidden="true" />
                </button>
              </header>
              <div className="l6-win-scroll">
                {!audioReady ? (
                  <div className="l6-loading-card">INITIALIZING TAPE DECK...</div>
                ) : (
                  <>
                    {stageIndex === 0 && (
                      <Stage1FileIntegrity
                        copies={copies}
                        onSubmit={handleVerifyAnswer}
                        checking={checking}
                        feedback={feedback}
                      />
                    )}
                    {stageIndex === 1 && (
                      <Stage2HashChain
                        fragments={fragments}
                        onSubmit={handleVerifyAnswer}
                        checking={checking}
                        feedback={feedback}
                      />
                    )}
                    {stageIndex === 2 && (
                      <Stage3HiddenMessage
                        stegoFile={stegoFile}
                        onSubmit={handleVerifyAnswer}
                        checking={checking}
                        feedback={feedback}
                      />
                    )}
                    {stageIndex === 3 && (
                      <Stage4Archive
                        onSubmit={handleVerifyAnswer}
                        checking={checking}
                        feedback={feedback}
                      />
                    )}
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Hints window */}
          {openWindow === "hints" && !grantedVisible && (
            <div
              className="l6-modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpenWindow(null);
              }}
            >
              <section
                className="l6-window is-compact"
                role="dialog"
                aria-modal="true"
                aria-label="Field hints"
              >
                <header className="l6-win-head">
                  <span className="l6-win-title">
                    <span className="l6-win-dot" aria-hidden="true" />
                    FIELD_HINTS // STAGE_{currentStage.id}
                  </span>
                  <button
                    type="button"
                    className="l6-win-close"
                    onClick={() => setOpenWindow(null)}
                    aria-label="Close hints"
                  >
                    <span>ESC</span>
                    <X size={16} aria-hidden="true" />
                  </button>
                </header>
                <div className="l6-win-scroll">
                  <p className="l6-muted-prompt">
                    Hint 1 is available on request. Hints 2 and 3 unlock after each
                    further wrong attempt.
                  </p>
                  <div className="l6-hints-list">
                    {currentStage.hints.map((hintText, idx) => {
                      const unlocked = idx <= wrongAttempts;
                      const revealed = revealedHints.includes(idx);
                      return (
                        <div
                          key={hintText}
                          className={`l6-hint-card${revealed ? " is-revealed" : ""}${
                            !unlocked ? " is-locked" : ""
                          }`}
                        >
                          <div className="l6-hint-top">
                            <span className="l6-hint-title">HINT {idx + 1}</span>
                            {!unlocked && (
                              <span className="l6-hint-lock">
                                <Lock size={12} aria-hidden="true" />
                                Unlocks after {idx} wrong attempt{idx === 1 ? "" : "s"}
                              </span>
                            )}
                          </div>
                          {revealed ? (
                            <p className="l6-hint-text">
                              <TypingText key={`l6-h-${stageIndex}-${idx}`} text={hintText} speed={14} />
                            </p>
                          ) : (
                            <button
                              type="button"
                              className="l6-btn l6-btn-hint"
                              disabled={!unlocked}
                              onClick={() => handleRevealHint(idx)}
                            >
                              {unlocked ? `REVEAL HINT ${idx + 1}` : "LOCKED"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ACCESS GRANTED animation */}
          {grantedVisible && (
            <div className="l6-granted-overlay" role="status" aria-live="assertive">
              <div className="l6-granted-card">
                <div className="l6-granted-sweep" aria-hidden="true" />
                <ShieldCheck size={42} aria-hidden="true" />
                <div className="l6-granted-title">ACCESS GRANTED</div>
                <p>
                  STAGE {currentStage.id} // {currentStage.title.toUpperCase()} CLEARED
                </p>
                <button
                  type="button"
                  className="l6-btn l6-btn-granted"
                  onClick={handleProceedAfterGranted}
                >
                  <span>
                    {stageIndex < STAGE_META.length - 1
                      ? `PROCEED TO STAGE ${stageIndex + 2}`
                      : "RECOVER MAP FRAGMENT"}
                  </span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
