
import "./level2.css";

/**
 * Level 2 — Old Campsite
 *
 * All four friends explore the old campsite together.
 * Nobody goes missing in this level.
 *
 * Puzzle logic, clues, answers and dialogue
 * remain pending lead approval.
 */

export default function Level2({ hero, onComplete, onBack }) {
  const canComplete = false;

  const handleComplete = () => {
    if (!canComplete) return;
    onComplete?.();
  };

  return (
    <main className="l2-container" aria-labelledby="l2-title">

      {/* Level Header */}
      <header className="l2-header">
        <div className="l2-heading">
          <p className="l2-kicker">Level 2</p>

          <h1 id="l2-title" className="l2-title">
            Old Campsite
          </h1>

          {hero && (
            <p className="l2-meta">
              Playing as {hero}
            </p>
          )}
        </div>

        <nav className="l2-nav" aria-label="Level 2 navigation">
          <button
            type="button"
            className="l2-btn l2-btn-secondary"
            onClick={() => onBack?.()}
          >
            Back to Map
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <div className="l2-body">

        {/* Campsite Scene */}
        <section className="l2-scene" aria-label="Old campsite">

          <div className="l2-stage">
            <div className="l2-stage-inner">

              <p className="l2-stage-label">
                Old Campsite
              </p>

              <p className="l2-stage-text">
                All four friends explore the old campsite together,
                searching for clues.
              </p>

              <p className="l2-placeholder-note">
                The group continues their exploration together.
                Interactive scene elements are pending approved assets
                and puzzle details.
              </p>

            </div>
          </div>

          {/* Dialogue Section */}
          <div className="l2-dialogue" aria-live="polite">
            <h2 className="l2-section-title">
              Dialogue
            </h2>

            <p className="l2-placeholder-note">
              Approved character dialogue will appear here.
            </p>
          </div>

        </section>

        {/* Objective Panel */}
        <aside className="l2-panel" aria-label="Puzzle panel">

          <div className="l2-panel-head">
            <h2 className="l2-panel-title">
              Objective
            </h2>

            <span className="l2-badge">
              Pending
            </span>
          </div>

          <p className="l2-placeholder-note">
            The four friends continue exploring the campsite
            together. Puzzle implementation is pending approved
            instructions and validation rules.
          </p>

          {/* Evidence */}
          <div className="l2-slot-group">

            <div className="l2-slot">
              <span className="l2-slot-label">
                Evidence
              </span>

              <span className="l2-slot-text">
                Not yet configured
              </span>
            </div>

            {/* Interaction */}
            <div className="l2-slot">
              <span className="l2-slot-label">
                Input / Interaction
              </span>

              <span className="l2-slot-text">
                Not yet configured
              </span>
            </div>

            {/* Hints */}
            <div className="l2-slot">
              <span className="l2-slot-label">
                Hints
              </span>

              <span className="l2-slot-text">
                Not yet configured
              </span>
            </div>

          </div>

          {/* Completion Button */}
          <div className="l2-actions">
            <button
              type="button"
              className="l2-btn l2-btn-primary"
              disabled={!canComplete}
              onClick={handleComplete}
            >
              Complete Level 2
            </button>
          </div>

        </aside>
      </div>
    </main>
  );
}
