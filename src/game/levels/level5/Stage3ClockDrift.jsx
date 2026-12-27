import { useState } from "react";
import { Clock, KeyRound, Activity } from "lucide-react";
import {
  STAGE3_PANEL_FROZEN_TIME,
  STAGE3_SYNC_LOG,
  STAGE3_TOKEN_SHEETS,
} from "./data.js";

export default function Stage3ClockDrift({ onSubmit, checking, feedback }) {
  const [answer, setAnswer] = useState("");
  const [highlightedEventId, setHighlightedEventId] = useState(null);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };

  return (
    <div className="l5-stage">
      <div className="l5-stage-intro">
        <span className="l5-eyebrow">Stage 3 of 3</span>
        <h3>Clock Drift</h3>
        <p>
          The door panel demands a one-time access code for{" "}
          <span className="l5-inline-code">hwalsh</span>. The panel clock is frozen,
          and its readings no longer match the time server. Check the sync log, correct
          the panel time, and enter the valid code.
        </p>
      </div>

      <div className="l5-stage3-top">
        <section className="l5-clock-card" aria-label="Frozen panel clock">
          <div className="l5-clock-header">
            <Clock size={16} aria-hidden="true" />
            <span>PANEL-05 Display</span>
          </div>
          <div className="l5-clock-face" aria-live="off">
            {STAGE3_PANEL_FROZEN_TIME}
          </div>
          <div className="l5-clock-status">CLOCK FROZEN · LOCAL PANEL TIME</div>
        </section>

        <section className="l5-terminal-card" aria-labelledby="l5-sync-heading">
          <div className="l5-card-head l5-terminal-head">
            <div>
              <h4 id="l5-sync-heading">
                <Activity size={15} aria-hidden="true" /> Sync & Event Log
              </h4>
              <span className="l5-card-sub">
                Click any row to highlight entries with the same Event ID
              </span>
            </div>
            {highlightedEventId && (
              <button
                type="button"
                className="l5-mini-btn"
                onClick={() => setHighlightedEventId(null)}
              >
                Clear mark
              </button>
            )}
          </div>
          <div className="l5-log-scroll l5-sync-scroll">
            <table className="l5-log-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Source</th>
                  <th>Time</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {STAGE3_SYNC_LOG.map((entry, idx) => {
                  const isHighlighted = highlightedEventId === entry.id;
                  return (
                    <tr
                      key={`${entry.id}-${entry.source}-${idx}`}
                      className={`l5-sync-row${isHighlighted ? " is-highlighted" : ""}`}
                      onClick={() =>
                        setHighlightedEventId((prev) =>
                          prev === entry.id ? null : entry.id
                        )
                      }
                    >
                      <td className="l5-bold">{entry.id}</td>
                      <td>
                        <span
                          className={`l5-src-badge l5-src-${entry.source
                            .toLowerCase()
                            .replace(/[^a-z0-9]/g, "")}`}
                        >
                          {entry.source}
                        </span>
                      </td>
                      <td className="l5-bold">{entry.time}</td>
                      <td>{entry.event}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="l5-sheets-section" aria-labelledby="l5-sheets-heading">
        <div className="l5-sheets-head">
          <h4 id="l5-sheets-heading">
            <KeyRound size={15} aria-hidden="true" /> Printed Token Sheets
          </h4>
          <span className="l5-card-sub">
            5-minute windows indexed by <strong>SERVER time</strong> (TIME-SRV)
          </span>
        </div>
        <div className="l5-sheets-grid">
          {STAGE3_TOKEN_SHEETS.map((sheet) => (
            <article key={sheet.account} className="l5-sheet-card">
              <header className="l5-sheet-head">
                <div>
                  <div className="l5-sheet-account l5-mono">{sheet.account}</div>
                  <div className="l5-sheet-name">{sheet.label}</div>
                </div>
                <span className="l5-sheet-role">{sheet.role}</span>
              </header>
              <table className="l5-table l5-sheet-table">
                <thead>
                  <tr>
                    <th>Server window</th>
                    <th>Token code</th>
                  </tr>
                </thead>
                <tbody>
                  {sheet.rows.map((row) => (
                    <tr key={row.window}>
                      <td className="l5-mono">{row.range}</td>
                      <td className="l5-mono l5-code-cell">{row.code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          ))}
        </div>
      </section>

      <form className="l5-answer-bar" onSubmit={handleFormSubmit}>
        <label htmlFor="l5-s3-input" className="l5-answer-label">
          Valid access code for hwalsh
        </label>
        <div className="l5-answer-controls">
          <input
            id="l5-s3-input"
            type="text"
            className="l5-input l5-input-code"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="e.g. ABCD-00"
            autoComplete="off"
            spellCheck="false"
            disabled={checking}
          />
          <button
            type="submit"
            className="l5-btn l5-btn-primary"
            disabled={!answer.trim() || checking}
          >
            {checking ? "Authenticating..." : "Submit Code"}
          </button>
        </div>
        {feedback && (
          <p className={`l5-feedback is-${feedback.type}`} role="status" aria-live="polite">
            {feedback.message}
          </p>
        )}
      </form>
    </div>
  );
}
