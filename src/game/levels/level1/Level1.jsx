
import "./level1.css";

/**
 * Level 1 — Landing Shore
 *
 * Provisional props:
 * hero: Chosen protagonist name ("Ethan" | "Lara")
 * onComplete: Called after approved puzzle verification
 * onBack: Returns to the Expedition Map
 *
 * Puzzle logic, clues, answers, passwords, and dialogue
 * will be added only after approved details are provided.
 */

export default function Level1({ hero, onComplete, onBack }) {
  const canComplete = false;

  const handleComplete = () => {
    if (!canComplete) return;
    onComplete?.();
  };

  return (
    <main className="l1-container" aria-labelledby="l1-title">
      <header className="l1-header">
        <div className="l1-heading">
          <p className="l1-kicker">Level 1</p>

          <h1 id="l1-title" className="l1-title">
            Landing Shore
          </h1>

          {hero && (
            <p className="l1-meta">Playing as {hero}</p>
          )}
        </div>

        <nav className="l1-nav" aria-label="Level 1 navigation">
          <button
            type="button"
            className="l1-btn l1-btn-secondary"
            onClick={() => onBack?.()}
          >
            Back to Map
          </button>
        </nav>
      </header>

      <div className="l1-body">
        <section className="l1-scene" aria-label="Location overview">
          <div className="l1-stage">
            <div className="l1-stage-inner">
              <p className="l1-stage-label">Scene Workspace</p>

              <p className="l1-stage-text">
                A cloudy beach where an old expedition crate waits.
              </p>

              <p className="l1-placeholder-note">
                Interactive scene elements pending approved assets
                and puzzle details.
              </p>
            </div>
          </div>

          <div className="l1-dialogue" aria-live="polite">
            <h2 className="l1-section-title">Dialogue</h2>

            <p className="l1-placeholder-note">
              Approved character dialogue will appear here.
            </p>
          </div>
        </section>

        <aside className="l1-panel" aria-label="Puzzle panel">
          <div className="l1-panel-head">
            <h2 className="l1-panel-title">Objective</h2>

            <span className="l1-badge">Pending</span>
          </div>

          <p className="l1-placeholder-note">
            Puzzle implementation is pending approved instructions,
            clues, and validation rules.
          </p>

          <div className="l1-slot-group">
            <div className="l1-slot">
              <span className="l1-slot-label">Evidence</span>
              <span className="l1-slot-text">Not yet configured</span>
            </div>

            <div className="l1-slot">
              <span className="l1-slot-label">Input / Interaction</span>
              <span className="l1-slot-text">Not yet configured</span>
            </div>

            <div className="l1-slot">
              <span className="l1-slot-label">Hints</span>
              <span className="l1-slot-text">Not yet configured</span>
            </div>
          </div>

          <div className="l1-actions">
            <button
              type="button"
              className="l1-btn l1-btn-primary"
              disabled={!canComplete}
              onClick={handleComplete}
            >
              Complete Level 1
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
