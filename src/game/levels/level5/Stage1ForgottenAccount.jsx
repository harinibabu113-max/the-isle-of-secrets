import { useMemo, useState } from "react";
import { Search, ShieldAlert, Filter } from "lucide-react";
import {
  STAGE1_ACCOUNTS,
  STAGE1_ACCESS_LOG,
  STAGE1_POLICY,
  STAGE1_POLICY_NOTE,
} from "./data.js";

export default function Stage1ForgottenAccount({ onSubmit, checking, feedback }) {
  const [answer, setAnswer] = useState("");
  const [accountFilter, setAccountFilter] = useState("ALL");
  const [resultFilter, setResultFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filteredLog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STAGE1_ACCESS_LOG.filter((entry) => {
      if (accountFilter !== "ALL" && entry.account !== accountFilter) return false;
      if (resultFilter !== "ALL" && entry.result !== resultFilter) return false;
      if (!q) return true;
      return (
        entry.account.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q) ||
        entry.time.toLowerCase().includes(q) ||
        entry.door.toLowerCase().includes(q) ||
        entry.result.toLowerCase().includes(q)
      );
    });
  }, [accountFilter, resultFilter, search]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };

  return (
    <div className="l5-stage">
      <div className="l5-stage-intro">
        <span className="l5-eyebrow">Stage 1 of 3</span>
        <h3>Forgotten Account</h3>
        <p>
          Review the account directory and the 30-line access log below. Identify the
          account username that violated the facility access policy.
        </p>
      </div>

      <div className="l5-policy-banner" role="note">
        <ShieldAlert size={18} aria-hidden="true" />
        <div>
          <strong>Access Policy:</strong> {STAGE1_POLICY}{" "}
          <span className="l5-policy-note">({STAGE1_POLICY_NOTE})</span>
        </div>
      </div>

      <div className="l5-stage1-grid">
        <section className="l5-dossier-card" aria-labelledby="l5-accounts-heading">
          <div className="l5-card-head">
            <h4 id="l5-accounts-heading">Account Directory</h4>
            <span className="l5-card-sub">Click a row to filter the log</span>
          </div>
          <div className="l5-table-wrap">
            <table className="l5-table l5-accounts-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {STAGE1_ACCOUNTS.map((acct) => {
                  const selected = accountFilter === acct.username;
                  return (
                    <tr
                      key={acct.username}
                      className={`l5-acct-row${selected ? " is-selected" : ""}`}
                      onClick={() =>
                        setAccountFilter((prev) =>
                          prev === acct.username ? "ALL" : acct.username
                        )
                      }
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setAccountFilter((prev) =>
                            prev === acct.username ? "ALL" : acct.username
                          );
                        }
                      }}
                      aria-pressed={selected}
                    >
                      <td className="l5-mono l5-bold">{acct.username}</td>
                      <td>{acct.name}</td>
                      <td>{acct.role}</td>
                      <td>
                        <span
                          className={`l5-pill l5-pill-${acct.status
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {acct.status}
                        </span>
                        <div className="l5-detail-text">{acct.detail}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="l5-terminal-card" aria-labelledby="l5-log-heading">
          <div className="l5-card-head l5-terminal-head">
            <div>
              <h4 id="l5-log-heading">Access Log (Simulated)</h4>
              <span className="l5-card-sub">
                Showing {filteredLog.length} of {STAGE1_ACCESS_LOG.length} lines
              </span>
            </div>
            {(accountFilter !== "ALL" || resultFilter !== "ALL" || search) && (
              <button
                type="button"
                className="l5-mini-btn"
                onClick={() => {
                  setAccountFilter("ALL");
                  setResultFilter("ALL");
                  setSearch("");
                }}
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="l5-filter-bar">
            <label className="l5-search-box">
              <Search size={14} aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search date, account, door..."
                aria-label="Search access log"
              />
            </label>
            <div className="l5-filter-selects">
              <Filter size={14} aria-hidden="true" />
              <select
                value={accountFilter}
                onChange={(e) => setAccountFilter(e.target.value)}
                aria-label="Filter log by account"
              >
                <option value="ALL">All accounts</option>
                {STAGE1_ACCOUNTS.map((acct) => (
                  <option key={acct.username} value={acct.username}>
                    {acct.username}
                  </option>
                ))}
              </select>
              <select
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value)}
                aria-label="Filter log by result"
              >
                <option value="ALL">All results</option>
                <option value="SUCCESS">SUCCESS</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
          </div>

          <div className="l5-log-scroll">
            <table className="l5-log-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Account</th>
                  <th>Door</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {filteredLog.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="l5-empty-row">
                      No log entries match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredLog.map((row) => (
                    <tr key={row.line}>
                      <td className="l5-log-num">
                        {String(row.line).padStart(2, "0")}
                      </td>
                      <td>{row.date}</td>
                      <td>{row.time}</td>
                      <td className="l5-bold">{row.account}</td>
                      <td>{row.door}</td>
                      <td>
                        <span
                          className={`l5-result l5-result-${row.result.toLowerCase()}`}
                        >
                          {row.result}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <form className="l5-answer-bar" onSubmit={handleFormSubmit}>
        <label htmlFor="l5-s1-input" className="l5-answer-label">
          Breached account username
        </label>
        <div className="l5-answer-controls">
          <input
            id="l5-s1-input"
            type="text"
            className="l5-input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="e.g. username"
            autoComplete="off"
            spellCheck="false"
            disabled={checking}
          />
          <button
            type="submit"
            className="l5-btn l5-btn-primary"
            disabled={!answer.trim() || checking}
          >
            {checking ? "Checking..." : "Submit Account"}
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
