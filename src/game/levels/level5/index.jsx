import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import arthurPortrait from "../../landing/assets/arthur.png";
import ethanPortrait from "../../landing/assets/ethan.png";
import laraPortrait from "../../landing/assets/lara.png";
import {
  ANSWER_HASHES,
  LEVEL5_ID,
  MAX_ALERT_BARS,
  STAGE_META,
  getClosingDialogue,
  getIntroDialogue,
} from "./data.js";
import { verifyAnswerHash } from "./crypto.js";
import Stage1ForgottenAccount from "./Stage1ForgottenAccount.jsx";
import Stage2HiddenPermission from "./Stage2HiddenPermission.jsx";
import Stage3ClockDrift from "./Stage3ClockDrift.jsx";
import "./Level5.css";

const PORTRAITS = {
  Arthur: arthurPortrait,
  Ethan: ethanPortrait,
  Lara: laraPortrait,
};

const STAGE_COMPONENTS = [
  Stage1ForgottenAccount,
  Stage2HiddenPermission,
  Stage3ClockDrift,
];

function Portrait({ name }) {
  const src = PORTRAITS[name];
  if (src) {
    return <img src={src} alt={name} className="l5-actor-img" />;
  }
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="l5-actor-fallback" aria-label={name}>
      <span>{initial}</span>
    </div>
  );
}

export default function Level5({ game, onComplete, onExit }) {
  const heroName = game?.hero?.trim() || "Explorer";
  const introLines = useMemo(() => getIntroDialogue(heroName), [heroName]);
  const closingLines = useMemo(() => getClosingDialogue(heroName), [heroName]);

  const [phase, setPhase] = useState("intro"); // "intro" | "play" | "closing"
  const [lineIndex, setLineIndex] = useState(0);

  const [stageIndex, setStageIndex] = useState(0);
  const [completedStages, setCompletedStages] = useState([]);
  const [stageResetCount, setStageResetCount] = useState(0);

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState([]);
  const [stageSolved, setStageSolved] = useState(false);
  const [lockedOut, setLockedOut] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const currentStage = STAGE_META[stageIndex];
  const StageComponent = STAGE_COMPONENTS[stageIndex];

  const resetCurrentStageState = () => {
    setWrongAttempts(0);
    setRevealedHints([]);
    setFeedback(null);
    setLockedOut(false);
    setStageSolved(false);
    setStageResetCount((c) => c + 1);
  };

  const handleRestartAfterLockout = () => {
    resetCurrentStageState();
  };

  const handleVerifyAnswer = async (rawValue) => {
    if (checking || lockedOut || stageSolved) return;
    setChecking(true);
    setFeedback(null);

    try {
      const expectedHash = ANSWER_HASHES[currentStage.key];
      const isCorrect = await verifyAnswerHash(rawValue, expectedHash);

      if (isCorrect) {
        setStageSolved(true);
        setCompletedStages((prev) =>
          prev.includes(stageIndex) ? prev : [...prev, stageIndex]
        );
        setFeedback({
          type: "success",
          message:
            stageIndex < STAGE_META.length - 1
              ? "Verified. Access layer cleared — proceed when ready."
              : "Final code accepted. The Inner Gate unlocks.",
        });
      } else {
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        if (nextWrong >= MAX_ALERT_BARS) {
          setLockedOut(true);
          setFeedback({
            type: "error",
            message:
              "Alert limit reached (3/3). Panel reset triggered — only this stage will restart.",
          });
        } else {
          const remaining = MAX_ALERT_BARS - nextWrong;
          const unlockedHintNum = nextWrong + 1;
          setFeedback({
            type: "error",
            message: `Access denied. Alert bar added (${nextWrong}/${MAX_ALERT_BARS}). Hint ${unlockedHintNum} is now unlocked. ${remaining} attempt${
              remaining === 1 ? "" : "s"
            } left before this stage restarts.`,
          });
        }
      }
    } finally {
      setChecking(false);
    }
  };

  const handleNextStage = () => {
    if (stageIndex < STAGE_META.length - 1) {
      setStageIndex((idx) => idx + 1);
      resetCurrentStageState();
    } else {
      setLineIndex(0);
      setPhase("closing");
    }
  };

  const handleRevealHint = (hintIdx) => {
    if (hintIdx > wrongAttempts) return;
    setRevealedHints((prev) =>
      prev.includes(hintIdx) ? prev : [...prev, hintIdx]
    );
  };

  const activeDialogueLines = phase === "closing" ? closingLines : introLines;
  const activeLine = activeDialogueLines[Math.min(lineIndex, activeDialogueLines.length - 1)];

  const handleDialogueContinue = () => {
    if (lineIndex < activeDialogueLines.length - 1) {
      setLineIndex((i) => i + 1);
    } else if (phase === "intro") {
      setPhase("play");
    } else {
      onComplete?.(LEVEL5_ID);
    }
  };

  return (
    <div className="l5-root">
      <header className="l5-topbar">
        <div className="l5-brand">
          <button
            type="button"
            className="l5-btn l5-btn-ghost"
            onClick={() => onExit?.()}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Map</span>
          </button>
          <div className="l5-title-group">
            <span className="l5-level-tag">Level 5</span>
            <h1>Ghost Access</h1>
          </div>
        </div>

        {phase === "play" && (
          <div className="l5-alert-widget" role="status" aria-live="polite">
            <div className="l5-alert-label">
              <AlertTriangle
                size={15}
                aria-hidden="true"
                className={wrongAttempts > 0 ? "l5-alert-icon-active" : ""}
              />
              <span>Alert</span>
              <strong>
                {wrongAttempts}/{MAX_ALERT_BARS}
              </strong>
            </div>
            <div className="l5-alert-bars" aria-hidden="true">
              {Array.from({ length: MAX_ALERT_BARS }).map((_, idx) => (
                <span
                  key={idx}
                  className={`l5-alert-bar${
                    idx < wrongAttempts
                      ? ` is-lit is-level-${wrongAttempts}`
                      : ""
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </header>

      {phase === "intro" || phase === "closing" ? (
        <main className="l5-story-screen">
          <div className="l5-threshold-bg" aria-hidden="true">
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
              <rect width="800" height="500" fill="#111a17" />
              <rect x="260" y="65" width="280" height="435" fill="#182420" stroke="#3c4c45" strokeWidth="4" />
              <rect x="280" y="85" width="240" height="415" fill="#0d1412" stroke="#2c3a35" strokeWidth="2" />
              <line x1="400" y1="85" x2="400" y2="500" stroke="#22302b" strokeWidth="3" />
              <rect x="572" y="218" width="44" height="72" rx="4" fill="#1d2c26" stroke="#b49a55" strokeWidth="2" />
              <circle
                cx="594"
                cy="240"
                r="6"
                fill={phase === "closing" ? "#68b88a" : "#d8b15a"}
              />
              <rect x="583" y="256" width="22" height="22" rx="2" fill="#0f1714" />
            </svg>
          </div>

          <div className="l5-story-stage">
            {activeLine.speaker && (
              <div className="l5-actor-slot" key={activeLine.speaker}>
                <Portrait name={activeLine.speaker} />
              </div>
            )}

            <section className="l5-dialogue-box" aria-live="polite">
              <div className="l5-dialogue-meta">
                <h2>{activeLine.speaker || "Restricted Territory Entrance"}</h2>
                <span className="l5-dialogue-step">
                  {lineIndex + 1} / {activeDialogueLines.length}
                </span>
              </div>
              <p>{activeLine.text}</p>
              <div className="l5-dialogue-actions">
                {phase === "intro" && (
                  <button
                    type="button"
                    className="l5-btn l5-btn-ghost"
                    onClick={() => setPhase("play")}
                  >
                    Skip to Panel
                  </button>
                )}
                <button
                  type="button"
                  className="l5-btn l5-btn-primary"
                  onClick={handleDialogueContinue}
                >
                  <span>
                    {lineIndex < activeDialogueLines.length - 1
                      ? "Continue"
                      : phase === "intro"
                      ? "Inspect Access Panel"
                      : "Complete Level 5"}
                  </span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="l5-workspace">
          <nav className="l5-stepper" aria-label="Level 5 stages">
            {STAGE_META.map((stage, idx) => {
              const isDone = completedStages.includes(idx);
              const isCurrent = idx === stageIndex;
              return (
                <div
                  key={stage.key}
                  className={`l5-step${isCurrent ? " is-current" : ""}${
                    isDone ? " is-done" : ""
                  }`}
                >
                  <span className="l5-step-badge">
                    {isDone ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      stage.id
                    )}
                  </span>
                  <div className="l5-step-text">
                    <strong>{stage.title}</strong>
                    <small>{isDone ? "Cleared" : isCurrent ? "Active" : "Locked"}</small>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              className="l5-story-replay"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              Replay intro
            </button>
          </nav>

          {lockedOut ? (
            <section className="l5-lockout-card" role="alert">
              <AlertTriangle size={34} aria-hidden="true" />
              <h2>Alert Threshold Reached (3/3)</h2>
              <p>
                Too many incorrect entries triggered a local lockout on{" "}
                <strong>
                  Stage {currentStage.id}: {currentStage.title}
                </strong>
                . Previously cleared stages remain safe, and only this stage will
                restart.
              </p>
              <button
                type="button"
                className="l5-btn l5-btn-primary"
                onClick={handleRestartAfterLockout}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>Restart Stage {currentStage.id}</span>
              </button>
            </section>
          ) : (
            <div className="l5-stage-shell">
              <StageComponent
                key={`${currentStage.key}-${stageResetCount}`}
                onSubmit={handleVerifyAnswer}
                checking={checking || stageSolved}
                feedback={feedback}
              />

              {stageSolved && (
                <div className="l5-stage-clear-bar" role="status">
                  <div className="l5-clear-text">
                    <ShieldCheck size={20} aria-hidden="true" />
                    <span>
                      Stage {currentStage.id} complete — {currentStage.title} cleared.
                    </span>
                  </div>
                  <button
                    type="button"
                    className="l5-btn l5-btn-primary"
                    onClick={handleNextStage}
                  >
                    <span>
                      {stageIndex < STAGE_META.length - 1
                        ? `Continue to Stage ${stageIndex + 2}`
                        : "Unlock the Inner Gate"}
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}

              <section className="l5-hints-panel" aria-labelledby="l5-hints-heading">
                <div className="l5-hints-head">
                  <h4 id="l5-hints-heading">
                    <Lightbulb size={16} aria-hidden="true" /> Field Hints
                  </h4>
                  <span>
                    Hint 1 is available now. Hints 2 and 3 unlock after each further
                    wrong attempt.
                  </span>
                </div>
                <div className="l5-hints-grid">
                  {currentStage.hints.map((hintText, idx) => {
                    const unlocked = idx <= wrongAttempts;
                    const revealed = revealedHints.includes(idx);
                    return (
                      <div
                        key={hintText}
                        className={`l5-hint-card${revealed ? " is-revealed" : ""}${
                          !unlocked ? " is-locked" : ""
                        }`}
                      >
                        <div className="l5-hint-top">
                          <span className="l5-hint-title">Hint {idx + 1}</span>
                          {!unlocked && (
                            <span className="l5-hint-lock">
                              <Lock size={12} aria-hidden="true" />
                              Unlocks after {idx} wrong attempt{idx === 1 ? "" : "s"}
                            </span>
                          )}
                        </div>
                        {revealed ? (
                          <p className="l5-hint-text">{hintText}</p>
                        ) : (
                          <button
                            type="button"
                            className="l5-btn l5-btn-hint"
                            disabled={!unlocked}
                            onClick={() => handleRevealHint(idx)}
                          >
                            {unlocked ? `Reveal Hint ${idx + 1}` : "Locked"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
