import * as cloud from "../../landing/expedition.js";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  FolderOpen,
  KeyRound,
  Lightbulb,
  Lock,
  Monitor,
  Network,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import arthurPortrait from "./assets/arthur_full.png";
import arthurHead from "./assets/arthur_head.png";
import ethanPortrait from "./assets/ethan.png";
import laraPortrait from "./assets/lara.png";
import ethanHead from "./assets/ethan_head.png";
import laraHead from "./assets/lara_head.png";
import {
  ANSWER_HASHES,
  LEVEL5_ID,
  MAX_ALERT_BARS,
  STAGE3_CLOCK_LABEL,
  STAGE_META,
  getClosingDialogue,
  getIntroDialogue,
} from "./data.js";
import { verifyAnswerHash } from "./crypto.js";
import TypingText from "./TypingText.jsx";
import GateScene from "./GateScene.jsx";
import {
  Stage1KeypadWindow,
  Stage1LogWindow,
  Stage1RosterWindow,
  Stage1TicketsWindow,
  Stage1WindowsWindow,
} from "./Stage1ForgottenAccount.jsx";
import {
  Stage2GroupMapWindow,
  Stage2KeypadWindow,
  Stage2RulesWindow,
} from "./Stage2HiddenPermission.jsx";
import {
  Stage3ClockWindow,
  Stage3KeypadWindow,
  Stage3SyncLogWindow,
  Stage3TokenSheetsWindow,
} from "./Stage3ClockDrift.jsx";
import "./Level5.css";

const DIALOGUE_MS = 4500; // each line stays this long, then advances


const BG_GLOB = import.meta.glob("./background.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});
const LEVEL5_BG_URL = Object.values(BG_GLOB)[0] || null;

const PORTRAITS = {
  Arthur: arthurPortrait,
  Ethan: ethanPortrait,
  Lara: laraPortrait,
};

// Lara/Ethan resolve to themselves; "Explorer" or an empty name falls back to Ethan.
function resolveProtagonist(name) {
  const raw = String(name || "").trim();
  const key = Object.keys(PORTRAITS).filter((k) => k !== "Arthur").find(
    (k) => k.toLowerCase() === raw.toLowerCase()
  );
  if (key) return key;
  if (!raw || raw.toLowerCase() === "explorer") return "Ethan";
  return raw;
}

const HEAD_PORTRAITS = { Arthur: arthurHead, Ethan: ethanHead, Lara: laraHead };

// Circular head-and-shoulders portrait used on the cast screen.
function HeadPortrait({ name }) {
  const key = Object.keys(HEAD_PORTRAITS).find(
    (k) => k.toLowerCase() === String(name || "").trim().toLowerCase()
  );
  if (key) return <img src={HEAD_PORTRAITS[key]} alt={key} />;
  return (
    <div className="l5-actor-fallback" aria-label={name}>
      <span>{(name || "?").trim().charAt(0).toUpperCase()}</span>
    </div>
  );
}

function Portrait({ name }) {
  const key = Object.keys(PORTRAITS).find(
    (k) => k.toLowerCase() === String(name || "").trim().toLowerCase()
  );
  const src = key ? PORTRAITS[key] : null;
  if (src) return <img src={src} alt={key} className="l5-actor-img" />;
  return (
    <div className="l5-actor-fallback" aria-label={name}>
      <span>{(name || "?").trim().charAt(0).toUpperCase()}</span>
    </div>
  );
}

const SCENE_OBJECTS_BY_STAGE = [
  [
    { id: "s1-log", label: "Access Terminal", sub: "30-line sign-in log", icon: Monitor, x: 24, y: 54 },
    { id: "s1-windows", label: "Schedule Board", sub: "Maintenance windows", icon: CalendarClock, x: 52, y: 31 },
    { id: "s1-tickets", label: "Ticket Cabinet", sub: "Restore tickets", icon: FolderOpen, x: 76, y: 58 },
    { id: "s1-roster", label: "Staff Clipboard", sub: "Accounts & rules", icon: Users, x: 16, y: 74 },
    { id: "s1-keypad", label: "Security Keypad", sub: "Enter breached account", icon: KeyRound, x: 50, y: 72, isPrimary: true },
  ],
  [
    { id: "s2-map", label: "Group Terminal", sub: "Hierarchy map", icon: Network, x: 28, y: 52 },
    { id: "s2-rules", label: "Policy Cabinet", sub: "8 access rules & doors", icon: FileSpreadsheet, x: 72, y: 50 },
    { id: "s2-keypad", label: "Gate Keypad", sub: "Type deciding group", icon: KeyRound, x: 50, y: 74, isPrimary: true },
  ],
  [
    { id: "s3-clock", label: "Locked Clock", sub: STAGE3_CLOCK_LABEL, icon: Clock, x: 50, y: 28 },
    { id: "s3-sync", label: "Sync Terminal", sub: "Event & time server log", icon: Monitor, x: 25, y: 56 },
    { id: "s3-sheets", label: "Token Cabinet", sub: "3 printed code sheets", icon: FolderOpen, x: 75, y: 56 },
    { id: "s3-keypad", label: "Gate Keypad", sub: "Enter server-time token", icon: KeyRound, x: 50, y: 76, isPrimary: true },
  ],
];

const WINDOW_TITLES = {
  "s1-log": "TERMINAL // ACCESS_LOG (30 LINES)",
  "s1-windows": "SCHEDULE // MAINTENANCE_WINDOWS",
  "s1-tickets": "CABINET // RESTORE_TICKETS",
  "s1-roster": "ROSTER // ACCOUNTS_&_POLICY",
  "s1-keypad": "KEYPAD // STAGE_1_BREACH_ACCOUNT",
  "s2-map": "TERMINAL // GROUP_HIERARCHY",
  "s2-rules": "CABINET // ACCESS_RULES_&_DOORS",
  "s2-keypad": "KEYPAD // STAGE_2_DECIDING_GROUP",
  "s3-clock": "HARDWARE // LOCKED_PANEL_CLOCK",
  "s3-sync": "TERMINAL // SYNC_&_EVENT_LOG",
  "s3-sheets": "CABINET // TOKEN_SHEETS",
  "s3-keypad": "KEYPAD // STAGE_3_TOKEN_ENTRY",
  hints: "FIELD_HINTS // DECRYPTION_NOTES",
};

export default function Level5({ game, onComplete, onExit }) {
  const savedState = cloud.checkpoint(5);
  const heroName = resolveProtagonist(game?.hero);
  const introLines = useMemo(() => getIntroDialogue(heroName), [heroName]);
  const closingLines = useMemo(() => getClosingDialogue(heroName), [heroName]);

  const [phase, setPhase] = useState(savedState.phase ?? "cast"); // "cast" | "intro" | "play" | "closing"
  const [lineIndex, setLineIndex] = useState(savedState.lineIndex ?? 0);

  const [stageIndex, setStageIndex] = useState(savedState.stageIndex ?? 0);
  const [completedStages, setCompletedStages] = useState(savedState.completedStages ?? []);
  const [stageResetCount, setStageResetCount] = useState(0);

  const [openWindow, setOpenWindow] = useState(null);
  const [wrongAttempts, setWrongAttempts] = useState(savedState.wrongAttempts ?? 0);
  const [revealedHints, setRevealedHints] = useState(savedState.revealedHints ?? []);
  const [lockedOut, setLockedOut] = useState(savedState.lockedOut ?? false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [shakeTick, setShakeTick] = useState(0);
  const [grantedVisible, setGrantedVisible] = useState(savedState.grantedVisible ?? false);
  cloud.useCheckpoint(5, {hero: game.hero, phase, lineIndex, stageIndex, completedStages, wrongAttempts, revealedHints, grantedVisible, lockedOut}, {
    puzzles:[{puzzleId:"stage"+(stageIndex+1),hintsUsed:revealedHints.length}],
    evidence:completedStages.map(i=>({evidenceName:STAGE_META[i].title}))
  });


  const currentStage = STAGE_META[stageIndex];
  const sceneObjects = SCENE_OBJECTS_BY_STAGE[stageIndex];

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
    const levelState = { ...window.history.state, l5Lock: true };
    if (!window.history.state?.l5Lock) {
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

  const resetStageState = () => {
    setWrongAttempts(0);
    setRevealedHints([]);
    setLockedOut(false);
    setFeedback(null);
    setOpenWindow(null);
    setStageResetCount((c) => c + 1);
  };

  const triggerShake = () => {
    setShakeTick((t) => t + 1);
  };

  const handleVerifyAnswer = async (rawValue) => {
    if (checking || lockedOut || grantedVisible) return;
    setChecking(true);
    setFeedback(null);

    try {
      const ok = await cloud.verify(5,stageIndex+1,rawValue,()=>verifyAnswerHash(rawValue, ANSWER_HASHES[currentStage.key]));
      if (ok) {
        setCompletedStages((prev) =>
          prev.includes(stageIndex) ? prev : [...prev, stageIndex]
        );
        setOpenWindow(null);
        setGrantedVisible(true);
      } else {
        triggerShake();
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        if (nextWrong >= MAX_ALERT_BARS) {
          setOpenWindow(null);
          setLockedOut(true);
          setFeedback({
            type: "error",
            message: "Alert threshold reached (3/3). Current stage reset.",
          });
        } else {
          const left = MAX_ALERT_BARS - nextWrong;
          setFeedback({
            type: "error",
            message: `ACCESS DENIED. Alert ${nextWrong}/${MAX_ALERT_BARS}. Hint ${
              nextWrong + 1
            } unlocked. ${left} attempt${left === 1 ? "" : "s"} left.`,
          });
        }
      }
    } finally {
      setChecking(false);
    }
  };

  const handleProceedAfterGranted = () => {
    setGrantedVisible(false);
    if (stageIndex < STAGE_META.length - 1) {
      setStageIndex((i) => i + 1);
      resetStageState();
    } else {
      setLineIndex(0);
      setPhase("closing");
    }
  };

  const handleRevealHint = (idx) => {
    if (idx > wrongAttempts) return;
    setRevealedHints((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const activeDialogue = phase === "closing" ? closingLines : introLines;
  const activeLine = activeDialogue[Math.min(lineIndex, activeDialogue.length - 1)];

  const levelCompletedRef = useRef(false);

  const handleDialogueNext = () => {
    if (lineIndex < activeDialogue.length - 1) {
      setLineIndex((i) => i + 1);
    } else if (phase === "intro") {
      setPhase("play");
    } else if (!levelCompletedRef.current) {
      levelCompletedRef.current = true; // a click and the timer must not both complete the level
      onComplete?.(LEVEL5_ID);
    }
  };

  // Auto-advance the dialogue. The timer restarts on every new line, including after a click.
  const dialogueNextRef = useRef(handleDialogueNext);
  dialogueNextRef.current = handleDialogueNext;

  useEffect(() => {
    if (phase !== "intro" && phase !== "closing") return undefined;
    const id = window.setTimeout(() => dialogueNextRef.current(), DIALOGUE_MS);
    return () => window.clearTimeout(id);
  }, [phase, lineIndex, activeLine.text]);

  const isStory = phase === "intro" || phase === "closing";
  const heroArt = PORTRAITS[heroName] || ethanPortrait;
  const speakerClass = (name) =>
    activeLine.speaker && activeLine.speaker !== name ? " is-quiet" : "";

  const unlockedHintCount = Math.min(3, wrongAttempts + 1);

  return (
    <div
      key={`root-shake-${shakeTick}`}
      className={`l5-root${shakeTick > 0 ? " is-shaking" : ""}${isStory ? " is-story" : ""}`}
    >
      {/* Full-screen blurred background */}
      <div className="l5-bg-layer" aria-hidden="true">
        {LEVEL5_BG_URL ? (
          <img src={LEVEL5_BG_URL} alt="" className="l5-bg-img" />
        ) : (
          <svg
            viewBox="0 0 1200 720"
            preserveAspectRatio="xMidYMid slice"
            className="l5-bg-fallback"
          >
            <defs>
              <radialGradient id="l5-lamp" cx="50%" cy="22%" r="60%">
                <stop offset="0%" stopColor="#354d42" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#0b110f" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="1200" height="720" fill="url(#l5-lamp)" />
            <rect x="430" y="95" width="340" height="515" fill="#141e1a" stroke="#2d3e37" strokeWidth="6" />
            <rect x="458" y="122" width="284" height="488" fill="#0d1412" stroke="#23312b" strokeWidth="3" />
            <line x1="600" y1="122" x2="600" y2="610" stroke="#1e2a25" strokeWidth="3" />
            <rect x="90" y="340" width="270" height="220" fill="#141d1a" stroke="#2a3a33" strokeWidth="3" />
            <rect x="835" y="290" width="270" height="280" fill="#141d1a" stroke="#2a3a33" strokeWidth="3" />
            <line x1="0" y1="610" x2="1200" y2="610" stroke="#26362f" strokeWidth="4" />
          </svg>
        )}
        <div className="l5-bg-overlay" />
        <div className="l5-scanlines" />
        {phase === "closing" && lineIndex === 0 && <GateScene />}
      </div>

      {/* Top HUD (hidden during dialogue) */}
      {!isStory && (
      <header className="l5-hud">
        <div className="l5-hud-left">
          <div className="l5-hud-title">
            <span className="l5-hud-tag">LEVEL 05</span>
            <h1>GHOST ACCESS</h1>
          </div>
        </div>

        <div className="l5-stage-lights" aria-label="Stage progress lights">
          {STAGE_META.map((s, idx) => {
            const done = completedStages.includes(idx);
            const active = phase === "play" && idx === stageIndex;
            return (
              <div
                key={s.key}
                className={`l5-light-item${active ? " is-active" : ""}${
                  done ? " is-done" : ""
                }`}
                title={`Stage ${s.id}: ${s.title}`}
              >
                <span className="l5-led" />
                <span className="l5-light-label">S{s.id}</span>
              </div>
            );
          })}
        </div>

        <div className="l5-hud-right">
          <div className="l5-alert-hud" role="status" aria-live="polite">
            <AlertTriangle
              size={14}
              aria-hidden="true"
              className={wrongAttempts > 0 ? "l5-alert-hot" : ""}
            />
            <span>ALERT</span>
            <div className="l5-alert-bars" aria-label={`Alert ${wrongAttempts} of ${MAX_ALERT_BARS}`}>
              {Array.from({ length: MAX_ALERT_BARS }).map((_, idx) => (
                <span
                  key={idx}
                  className={`l5-bar${
                    idx < wrongAttempts ? ` is-lit is-l${wrongAttempts}` : ""
                  }`}
                />
              ))}
            </div>
          </div>

          {phase === "play" && (
            <button
              type="button"
              className={`l5-hud-btn l5-hint-trigger${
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

      {/* Story intro / closing */}
      {phase === "cast" ? (
        <main className="l5-cast-layer">
          <div className="l5-cast-box">
            <p className="l5-cast-eyebrow">Level 5</p>
            <h1 className="l5-cast-title">Restricted Territory</h1>
            <p className="l5-cast-sub">Characters in this level</p>
            <div className="l5-cast-row">
              {["Arthur", heroName].map((name) => (
                <figure key={name} className="l5-cast-card">
                  <HeadPortrait name={name} />
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
            <button
              type="button"
              className="l5-btn l5-btn-primary l5-cast-go"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              <span>Step Inside</span>
            </button>
            <button
              type="button"
              className="l5-btn l5-btn-ghost"
              style={{ display: "flex", margin: "12px auto 0" }}
              onClick={() => onExit?.()}
            >
              <span>BACK TO MAP</span>
            </button>
          </div>
        </main>
      ) : isStory ? (
        <main className="l5-stage" onClick={handleDialogueNext}>
          <section
            className={`l5-talk${activeLine.speaker ? " has-portrait" : ""}`}
            aria-live="polite"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
                e.preventDefault();
                handleDialogueNext();
              }
            }}
          >
            {activeLine.speaker && (
              <div className="l5-talk-avatar">
                {HEAD_PORTRAITS[activeLine.speaker] ? (
                  <HeadPortrait name={activeLine.speaker} />
                ) : (
                  <Portrait name={activeLine.speaker} />
                )}
              </div>
            )}
            <div>
              {activeLine.speaker && <h2>{activeLine.speaker}</h2>}
              <p>{activeLine.text}</p>
            </div>
            <span className="l5-talk-next" aria-hidden="true">▸</span>
          </section>

          <img src={heroArt} alt={heroName} className={`l5-sprite is-left${speakerClass(heroName)}`} />
          <img src={arthurPortrait} alt="Arthur" className={`l5-sprite is-right${speakerClass("Arthur")}`} />
        </main>
      ) : (
        <main className="l5-scene">
          {/* Diegetic stage banner */}
          <div className="l5-scene-banner">
            <span className="l5-banner-tag">
              STAGE {currentStage.id} / {STAGE_META.length}
            </span>
            <h2>
              <TypingText
                key={`title-${stageIndex}-${stageResetCount}`}
                text={currentStage.title.toUpperCase()}
                speed={28}
              />
            </h2>
            <p className="l5-banner-sub">
              Click objects in the room to inspect records and unlock the gate.
            </p>
          </div>

          {/* Clickable room objects */}
          {!lockedOut && !grantedVisible && (
            <div className="l5-hotspots" role="group" aria-label="Interactive room objects">
              {sceneObjects.map((obj) => {
                const Icon = obj.icon;
                const isOpen = openWindow === obj.id;
                return (
                  <button
                    key={obj.id}
                    type="button"
                    className={`l5-hotspot${obj.isPrimary ? " is-primary" : ""}${
                      isOpen ? " is-open" : ""
                    }`}
                    style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                    onClick={() => setOpenWindow(obj.id)}
                  >
                    <span className="l5-hs-ring" aria-hidden="true" />
                    <span className="l5-hs-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="l5-hs-label">{obj.label}</span>
                    <span className="l5-hs-sub">{obj.sub}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom compact status line */}
          <div className="l5-scene-footer">
            <span>
              OPERATOR: <strong>{heroName.toUpperCase()}</strong>
            </span>
            <button
              type="button"
              className="l5-link-btn"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              [REPLAY INTRO]
            </button>
          </div>

          {/* Modal game window */}
          {openWindow && !lockedOut && !grantedVisible && (
            <div
              className="l5-modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpenWindow(null);
              }}
            >
              <section
                className={`l5-window${
                  openWindow.endsWith("keypad") || openWindow === "s3-clock"
                    ? " is-compact"
                    : ""
                }`}
                role="dialog"
                aria-modal="true"
                aria-label={WINDOW_TITLES[openWindow]}
              >
                <header className="l5-win-head">
                  <span className="l5-win-title">
                    <span className="l5-win-dot" aria-hidden="true" />
                    {WINDOW_TITLES[openWindow]}
                  </span>
                  <button
                    type="button"
                    className="l5-win-close"
                    onClick={() => setOpenWindow(null)}
                    aria-label="Close window"
                  >
                    <span>ESC</span>
                    <X size={16} aria-hidden="true" />
                  </button>
                </header>

                {openWindow === "s1-log" && <Stage1LogWindow key={`log-${stageResetCount}`} />}
                {openWindow === "s1-windows" && <Stage1WindowsWindow />}
                {openWindow === "s1-tickets" && <Stage1TicketsWindow />}
                {openWindow === "s1-roster" && <Stage1RosterWindow />}
                {openWindow === "s1-keypad" && (
                  <Stage1KeypadWindow
                    key={`k1-${stageResetCount}`}
                    onSubmit={handleVerifyAnswer}
                    checking={checking}
                    feedback={feedback}
                  />
                )}

                {openWindow === "s2-map" && <Stage2GroupMapWindow />}
                {openWindow === "s2-rules" && <Stage2RulesWindow />}
                {openWindow === "s2-keypad" && (
                  <Stage2KeypadWindow
                    key={`k2-${stageResetCount}`}
                    onSubmit={handleVerifyAnswer}
                    checking={checking}
                    feedback={feedback}
                  />
                )}

                {openWindow === "s3-clock" && <Stage3ClockWindow />}
                {openWindow === "s3-sync" && <Stage3SyncLogWindow key={`sync-${stageResetCount}`} />}
                {openWindow === "s3-sheets" && <Stage3TokenSheetsWindow />}
                {openWindow === "s3-keypad" && (
                  <Stage3KeypadWindow
                    key={`k3-${stageResetCount}`}
                    onSubmit={handleVerifyAnswer}
                    checking={checking}
                    feedback={feedback}
                  />
                )}

                {openWindow === "hints" && (
                  <div className="l5-win-body">
                    <p className="l5-win-lead">
                      Hint 1 is available on request. Hints 2 and 3 unlock after each
                      further wrong attempt.
                    </p>
                    <div className="l5-hints-list">
                      {currentStage.hints.map((hintText, idx) => {
                        const unlocked = idx <= wrongAttempts;
                        const revealed = revealedHints.includes(idx);
                        return (
                          <div
                            key={hintText}
                            className={`l5-hint-row${revealed ? " is-open" : ""}${
                              !unlocked ? " is-locked" : ""
                            }`}
                          >
                            <div className="l5-hint-meta">
                              <strong>HINT {idx + 1}</strong>
                              {!unlocked && (
                                <span className="l5-hint-lock">
                                  <Lock size={12} aria-hidden="true" />
                                  Unlocks after {idx} wrong attempt{idx === 1 ? "" : "s"}
                                </span>
                              )}
                            </div>
                            {revealed ? (
                              <p className="l5-hint-body">
                                <TypingText key={`h-${stageIndex}-${idx}`} text={hintText} speed={14} />
                              </p>
                            ) : (
                              <button
                                type="button"
                                className="l5-btn l5-btn-ghost"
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
                )}
              </section>
            </div>
          )}

          {/* Lockout overlay (3/3 alert bars) */}
          {lockedOut && (
            <div className="l5-modal-backdrop">
              <section className="l5-lockout-box" role="alert">
                <AlertTriangle size={38} aria-hidden="true" />
                <h3>ALERT LIMIT REACHED (3/3)</h3>
                <p>
                  Local lockout triggered on Stage {currentStage.id}:{" "}
                  {currentStage.title}. Previous stages remain cleared — only this
                  stage will restart.
                </p>
                <button
                  type="button"
                  className="l5-btn l5-btn-primary"
                  onClick={resetStageState}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>RESTART STAGE {currentStage.id}</span>
                </button>
              </section>
            </div>
          )}

          {/* ACCESS GRANTED animation overlay */}
          {grantedVisible && (
            <div className="l5-granted-overlay" role="status" aria-live="assertive">
              <div className="l5-granted-card">
                <div className="l5-granted-sweep" aria-hidden="true" />
                <ShieldCheck size={42} aria-hidden="true" />
                <div className="l5-granted-title">ACCESS GRANTED</div>
                <p>
                  STAGE {currentStage.id} // {currentStage.title.toUpperCase()} CLEARED
                </p>
                <button
                  type="button"
                  className="l5-btn l5-btn-granted"
                  onClick={handleProceedAfterGranted}
                >
                  <span>
                    {stageIndex < STAGE_META.length - 1
                      ? `PROCEED TO STAGE ${stageIndex + 2}`
                      : "OPEN INNER GATE"}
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
