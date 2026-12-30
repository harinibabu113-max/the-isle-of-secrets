import { useState } from "react";
import { Clock } from "lucide-react";
import {
  STAGE3_CLOCK_LABEL,
  STAGE3_INSTRUCTION,
  STAGE3_PANEL_FROZEN_TIME,
  STAGE3_SYNC_LOG,
  STAGE3_TOKEN_SHEETS,
} from "./data.js";

export function Stage3ClockWindow() {
  return (
    <div className="l5-win-body l5-clock-window">
      <div className="l5-clock-readout">
        <Clock size={22} aria-hidden="true" />
        <span>{STAGE3_PANEL_FROZEN_TIME}</span>
      </div>
      <p className="l5-clock-label">{STAGE3_CLOCK_LABEL}</p>
      <p className="l5-clock-instr">{STAGE3_INSTRUCTION}</p>
    </div>
  );
}

export function Stage3SyncLogWindow() {
  const [markedId, setMarkedId] = useState(null);

  return (
    <div className="l5-win-body">
      <p className="l5-win-lead">
        Click any row to highlight entries sharing the same Event ID.
      </p>
      <div className="l5-scroll-box">
        <table className="l5-term-table">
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
              const marked = markedId === entry.id;
              return (
                <tr
                  key={`${entry.id}-${entry.source}-${idx}`}
                  className={`l5-click-row${marked ? " is-marked" : ""}`}
                  onClick={() =>
                    setMarkedId((prev) => (prev === entry.id ? null : entry.id))
                  }
                >
                  <td className="l5-accent l5-bold">{entry.id}</td>
                  <td>
                    <span
                      className={`l5-src${
                        entry.source === "PANEL-05" ? " is-test" : " is-srv"
                      }`}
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
    </div>
  );
}

export function Stage3TokenSheetsWindow() {
  return (
    <div className="l5-win-body">
      <p className="l5-win-lead">
        5-minute one-time token sheets indexed by <strong>SERVER time</strong>{" "}
        (<span className="l5-code">TIME-SRV</span>).
      </p>
      <div className="l5-sheets-grid">
        {STAGE3_TOKEN_SHEETS.map((sheet) => (
          <article key={sheet.account} className="l5-sheet">
            <header className="l5-sheet-head">
              <div>
                <strong className="l5-accent">{sheet.account}</strong>
                <div className="l5-dim">{sheet.label}</div>
              </div>
              <span className="l5-badge l5-badge-active">{sheet.role}</span>
            </header>
            <table className="l5-term-table">
              <thead>
                <tr>
                  <th>Server window</th>
                  <th>Code</th>
                </tr>
              </thead>
              <tbody>
                {sheet.rows.map((row) => (
                  <tr key={row.window}>
                    <td>{row.range}</td>
                    <td className="l5-bold l5-code-val">{row.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        ))}
      </div>
    </div>
  );
}

export function Stage3KeypadWindow({ onSubmit, checking, feedback }) {
  const [answer, setAnswer] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };
  return (
    <form className="l5-win-body l5-keypad-form" onSubmit={submit}>
      <div className="l5-request-strip">
        <strong>{STAGE3_CLOCK_LABEL}</strong>
      </div>
      <p className="l5-win-lead">
        TASK : FIND THE CORRECT TOKEN CODE FOR THE BREACHED ACCOUNT <br></br>
        {STAGE3_INSTRUCTION}
      </p>
      <label htmlFor="l5-s3-key" className="l5-field-label">
        TOKEN CODE FOR THE STAGE 1 ACCOUNT
      </label>
      <div className="l5-key-row">
        <input
          id="l5-s3-key"
          type="text"
          className="l5-term-input"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="> ABCD-00"
          autoComplete="off"
          spellCheck="false"
          autoFocus
          disabled={checking}
        />
        <button
          type="submit"
          className="l5-btn l5-btn-primary"
          disabled={!answer.trim() || checking}
        >
          {checking ? "AUTHENTICATING..." : "ENTER CODE"}
        </button>
      </div>
      {feedback && (
        <p className={`l5-feedback is-${feedback.type}`} role="status">
          {feedback.message}
        </p>
      )}
    </form>
  );
}
