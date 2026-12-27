import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Headphones,
  Lightbulb,
  Lock,
  Map,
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
import Stage1FileIntegrity from "./Stage1FileIntegrity.jsx";
import Stage2HashChain from "./Stage2HashChain.jsx";
import Stage3HiddenMessage from "./Stage3HiddenMessage.jsx";
import Stage4Archive from "./Stage4Archive.jsx";
import "./Level6.css";

function TornMapFragment() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="l6-map-fragment"
      role="img"
      aria-label="Torn map fragment"
    >
      <defs>
        <filter id="l6-paper-shadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000" floodOpacity="0.55" />
        </filter>
      </defs>
      <path
        d="M28 34 L142 22 L192 38 L266 18 L324 44 L310 86 L336 130 L282 178 L236 164 L182 198 L122 176 L58 192 L34 140 L18 86 Z"
        fill="#e3d4ae"
        stroke="#8c723f"
        strokeWidth="2.5"
        filter="url(#l6-paper-shadow)"
      />
      <path
        d="M66 132 Q108 98 158 112 T248 84 L286 76"
        fill="none"
        stroke="#5a4326"
        strokeWidth="2.5"
        strokeDasharray="6 5"
      />
      <circle cx="286" cy="76" r="10" fill="none" stroke="#8e2c24" strokeWidth="2.5" />
      <path d="M280 70 L292 82 M292 70 L280 82" stroke="#8e2c24" strokeWidth="2.5" />
      <path
        d="M78 72 L106 54 L132 76 M102 68 L122 48 L148 72"
        fill="none"
        stroke="#75613e"
        strokeWidth="1.8"
      />
      <path
        d="M174 146 L220 146 M197 123 L197 169"
        stroke="#75613e"
        strokeWidth="1.4"
        opacity="0.7"
      />
      <circle cx="197" cy="146" r="16" fill="none" stroke="#75613e" strokeWidth="1.4" opacity="0.7" />
      <text x="197" y="119" textAnchor="middle" fill="#5a4326" fontSize="11" fontWeight="700">
        N
      </text>
      <text x="72" y="164" fill="#5a4326" fontSize="11" fontFamily="monospace" opacity="0.8">
        FRAG. IV / UNMARKED
      </text>
    </svg>
  );
}

export default function Level6({ game, onComplete, onExit }) {
  const heroName = game?.hero?.trim() || "Explorer";
  const introLines = useMemo(() => getIntroDialogue(heroName), [heroName]);
  const closingLines = useMemo(() => getClosingDialogue(heroName), [heroName]);
  const missingAssets = useMemo(() => getMissingTeamAssets(), []);

  const [phase, setPhase] = useState("intro"); // "intro" | "play" | "reward"
  const [lineIndex, setLineIndex] = useState(0);

  const [stageIndex, setStageIndex] = useState(0);
  const [completedStages, setCompletedStages] = useState([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState([]);
  const [stageSolved, setStageSolved] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);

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

  const currentStage = STAGE_META[stageIndex];

  const handleVerifyAnswer = async (rawValue) => {
    if (checking || stageSolved) return;
    setChecking(true);
    setFeedback(null);

    try {
      const isCorrect = await verifyAnswerHash(rawValue, ANSWER_HASHES[currentStage.key]);
      if (isCorrect) {
        setStageSolved(true);
        setCompletedStages((prev) =>
          prev.includes(stageIndex) ? prev : [...prev, stageIndex]
        );
        setFeedback({
          type: "success",
          message:
            stageIndex < STAGE_META.length - 1
              ? `Verified. Stage ${currentStage.id} cleared — proceed when ready.`
              : "Archive sleeve unlocked. Something is tucked behind the lining.",
        });
      } else {
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        const unlockedMsg =
          nextWrong <= 2
            ? ` Hint ${nextWrong + 1} is now unlocked.`
            : " All hints for this stage are unlocked.";
        setFeedback({
          type: "error",
          message: `Not a match. Check the evidence and try again.${unlockedMsg}`,
        });
      }
    } finally {
      setChecking(false);
    }
  };

  const handleNextStage = () => {
    if (stageIndex < STAGE_META.length - 1) {
      setStageIndex((i) => i + 1);
      setWrongAttempts(0);
      setRevealedHints([]);
      setStageSolved(false);
      setFeedback(null);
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

  const handleDialogueContinue = () => {
    if (lineIndex < activeDialogue.length - 1) {
      setLineIndex((i) => i + 1);
    } else if (phase === "intro") {
      setPhase("play");
    } else {
      onComplete?.(LEVEL6_ID);
    }
  };

  return (
    <div className="l6-root">
      <header className="l6-topbar">
        <div className="l6-brand">
          <button
            type="button"
            className="l6-btn l6-btn-ghost"
            onClick={() => onExit?.()}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Map</span>
          </button>
          <div className="l6-title-group">
            <span className="l6-level-tag">Level 6</span>
            <h1>The Voice Beneath</h1>
          </div>
        </div>

        <div className="l6-audio-notice">
          <Headphones size={15} aria-hidden="true" />
          <span>
            {missingAssets.length > 0
              ? "Simulated tape audio (team WAVs pending)"
              : "Team WAV assets loaded"}
          </span>
        </div>
      </header>

      {phase === "intro" || phase === "reward" ? (
        <main className="l6-story-screen">
          <div className="l6-story-backdrop" aria-hidden="true">
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
              <rect width="800" height="500" fill="#131618" />
              <circle cx="400" cy="180" r="240" fill="#2c261d" opacity="0.28" />
              <rect x="210" y="310" width="380" height="190" fill="#191c1e" stroke="#393e3f" strokeWidth="2" />
              <circle cx="330" cy="378" r="40" fill="#111314" stroke="#6f6246" strokeWidth="3" />
              <circle cx="470" cy="378" r="40" fill="#111314" stroke="#6f6246" strokeWidth="3" />
              <line x1="330" y1="418" x2="470" y2="418" stroke="#6f6246" strokeWidth="2" />
            </svg>
          </div>

          <div className="l6-story-stage">
            {phase === "reward" && (
              <div className="l6-reward-showcase">
                <span className="l6-reward-tag">
                  <Map size={14} aria-hidden="true" /> Reward Recovered: Torn Map Fragment
                </span>
                <TornMapFragment />
              </div>
            )}

            <section className="l6-dialogue-box" aria-live="polite">
              <div className="l6-dialogue-meta">
                <h2>{activeLine.speaker || "Recording Room"}</h2>
                <span className="l6-dialogue-step">
                  {lineIndex + 1} / {activeDialogue.length}
                </span>
              </div>
              <p>{activeLine.text}</p>
              <div className="l6-dialogue-actions">
                {phase === "intro" && (
                  <button
                    type="button"
                    className="l6-btn l6-btn-ghost"
                    onClick={() => setPhase("play")}
                  >
                    Skip to Console
                  </button>
                )}
                <button
                  type="button"
                  className="l6-btn l6-btn-primary"
                  onClick={handleDialogueContinue}
                >
                  <span>
                    {lineIndex < activeDialogue.length - 1
                      ? "Continue"
                      : phase === "intro"
                      ? "Open Recording Console"
                      : "Claim Fragment & Complete Level 6"}
                  </span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="l6-workspace">
          <nav className="l6-stepper" aria-label="Level 6 stages">
            {STAGE_META.map((stage, idx) => {
              const isDone = completedStages.includes(idx);
              const isCurrent = idx === stageIndex;
              return (
                <div
                  key={stage.key}
                  className={`l6-step${isCurrent ? " is-current" : ""}${
                    isDone ? " is-done" : ""
                  }`}
                >
                  <span className="l6-step-badge">
                    {isDone ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      stage.id
                    )}
                  </span>
                  <div className="l6-step-text">
                    <strong>{stage.title}</strong>
                    <small>{isDone ? "Cleared" : isCurrent ? "Active" : "Locked"}</small>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              className="l6-story-replay"
              onClick={() => {
                setLineIndex(0);
                setPhase("intro");
              }}
            >
              Replay intro
            </button>
          </nav>

          {!audioReady ? (
            <div className="l6-loading-card">Preparing recording console...</div>
          ) : (
            <div className="l6-stage-shell">
              {stageIndex === 0 && (
                <Stage1FileIntegrity
                  copies={copies}
                  onSubmit={handleVerifyAnswer}
                  checking={checking || stageSolved}
                  feedback={feedback}
                />
              )}
              {stageIndex === 1 && (
                <Stage2HashChain
                  fragments={fragments}
                  onSubmit={handleVerifyAnswer}
                  checking={checking || stageSolved}
                  feedback={feedback}
                />
              )}
              {stageIndex === 2 && (
                <Stage3HiddenMessage
                  stegoFile={stegoFile}
                  onSubmit={handleVerifyAnswer}
                  checking={checking || stageSolved}
                  feedback={feedback}
                />
              )}
              {stageIndex === 3 && (
                <Stage4Archive
                  onSubmit={handleVerifyAnswer}
                  checking={checking || stageSolved}
                  feedback={feedback}
                />
              )}

              {stageSolved && (
                <div className="l6-stage-clear-bar" role="status">
                  <div className="l6-clear-text">
                    <CheckCircle2 size={20} aria-hidden="true" />
                    <span>
                      Stage {currentStage.id} complete — {currentStage.title} cleared.
                    </span>
                  </div>
                  <button
                    type="button"
                    className="l6-btn l6-btn-primary"
                    onClick={handleNextStage}
                  >
                    <span>
                      {stageIndex < STAGE_META.length - 1
                        ? `Continue to Stage ${stageIndex + 2}`
                        : "Recover Map Fragment"}
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}

              <section className="l6-hints-panel" aria-labelledby="l6-hints-heading">
                <div className="l6-hints-head">
                  <h4 id="l6-hints-heading">
                    <Lightbulb size={16} aria-hidden="true" /> Field Hints
                  </h4>
                  <span>
                    Hint 1 is available now. Hints 2 and 3 unlock after each further
                    wrong attempt.
                  </span>
                </div>
                <div className="l6-hints-grid">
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
                          <span className="l6-hint-title">Hint {idx + 1}</span>
                          {!unlocked && (
                            <span className="l6-hint-lock">
                              <Lock size={12} aria-hidden="true" />
                              Unlocks after {idx} wrong attempt{idx === 1 ? "" : "s"}
                            </span>
                          )}
                        </div>
                        {revealed ? (
                          <p className="l6-hint-text">{hintText}</p>
                        ) : (
                          <button
                            type="button"
                            className="l6-btn l6-btn-hint"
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
