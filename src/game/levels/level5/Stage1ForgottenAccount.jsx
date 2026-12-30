import { useMemo, useState } from "react";
import { Filter, Search, ShieldAlert, FileCheck2, FileWarning, Wrench } from "lucide-react";
import {
  STAGE1_ACCOUNTS,
  STAGE1_ACCESS_LOG,
  STAGE1_MAINTENANCE_WINDOWS,
  STAGE1_RESTORE_TICKETS,
  STAGE1_RULES,
} from "./data.js";

export function Stage1RosterWindow() {
  return (
    <div className="l5-win-body">
      <div className="l5-policy-box" role="note">
        <ShieldAlert size={16} aria-hidden="true" />
        <ul>
          {STAGE1_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      <div className="l5-table-wrap">
        <table className="l5-term-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {STAGE1_ACCOUNTS.map((acct) => (
              <tr key={acct.username}>
                <td className="l5-accent l5-bold">{acct.username}</td>
                <td>{acct.name}</td>
                <td>{acct.role}</td>
                <td>
                  <span
                    className={`l5-badge l5-badge-${acct.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {acct.status}
                  </span>
                </td>
                <td className="l5-dim">{acct.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Stage1LogWindow() {
  const [accountFilter, setAccountFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [resultFilter, setResultFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const sources = useMemo(
    () => Array.from(new Set(STAGE1_ACCESS_LOG.map((r) => r.source))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STAGE1_ACCESS_LOG.filter((row) => {
      if (accountFilter !== "ALL" && row.account !== accountFilter) return false;
      if (sourceFilter !== "ALL" && row.source !== sourceFilter) return false;
      if (resultFilter !== "ALL" && row.result !== resultFilter) return false;
      if (!q) return true;
      return (
        row.date.toLowerCase().includes(q) ||
        row.time.toLowerCase().includes(q) ||
        row.account.toLowerCase().includes(q) ||
        row.source.toLowerCase().includes(q) ||
        row.door.toLowerCase().includes(q) ||
        row.result.toLowerCase().includes(q)
      );
    });
  }, [accountFilter, sourceFilter, resultFilter, search]);

  return (
    <div className="l5-win-body">
      <div className="l5-filter-row">
        <label className="l5-search">
          <Search size={14} aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter date, account, source, door..."
            aria-label="Search access log"
          />
        </label>
        <div className="l5-selects">
          <Filter size={13} aria-hidden="true" />
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            aria-label="Filter by account"
          >
            <option value="ALL">All accounts</option>
            {STAGE1_ACCOUNTS.map((a) => (
              <option key={a.username} value={a.username}>
                {a.username}
              </option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter by source"
          >
            <option value="ALL">All sources</option>
            {sources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            aria-label="Filter by result"
          >
            <option value="ALL">All results</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>
        <span className="l5-count">
          {filtered.length}/{STAGE1_ACCESS_LOG.length} lines
        </span>
      </div>

      <div className="l5-scroll-box">
        <table className="l5-term-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Time</th>
              <th>Account</th>
              <th>Source</th>
              <th>Door</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="l5-empty">
                  No log entries match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.line}>
                  <td className="l5-dim">{String(row.line).padStart(2, "0")}</td>
                  <td>{row.date}</td>
                  <td>{row.time}</td>
                  <td className="l5-bold">{row.account}</td>
                  <td>
                    <span
                      className={`l5-src${
                        row.source === "TEST-1" ? " is-test" : ""
                      }`}
                    >
                      {row.source}
                    </span>
                  </td>
                  <td>{row.door}</td>
                  <td>
                    <span
                      className={`l5-res l5-res-${row.result.toLowerCase()}`}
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
    </div>
  );
}

export function Stage1WindowsWindow() {
  return (
    <div className="l5-win-body">
      <p className="l5-win-lead">
        <Wrench size={14} aria-hidden="true" /> Sign-ins from{" "}
        <span className="l5-code">TEST-1</span> inside a scheduled window below
        are authorized drills.
      </p>
      <div className="l5-table-wrap">
        <table className="l5-term-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>Window</th>
              <th>Source</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {STAGE1_MAINTENANCE_WINDOWS.map((w) => (
              <tr key={w.id}>
                <td className="l5-accent l5-bold">{w.id}</td>
                <td>{w.date}</td>
                <td className="l5-bold">{w.window}</td>
                <td>
                  <span className="l5-src is-test">{w.source}</span>
                </td>
                <td className="l5-dim">{w.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Stage1TicketsWindow() {
  return (
    <div className="l5-win-body">
      <p className="l5-win-lead">
        Only a <strong>SIGNED</strong> ticket restores a removed account.
        Unsigned tickets grant nothing.
      </p>
      <div className="l5-ticket-grid">
        {STAGE1_RESTORE_TICKETS.map((tkt) => {
          const signed = tkt.status === "SIGNED";
          return (
            <article
              key={tkt.id}
              className={`l5-ticket${signed ? " is-signed" : " is-unsigned"}`}
            >
              <div className="l5-ticket-top">
                <span className="l5-bold">{tkt.id}</span>
                <span
                  className={`l5-ticket-stamp ${signed ? "is-ok" : "is-warn"}`}
                >
                  {signed ? (
                    <>
                      <FileCheck2 size={12} aria-hidden="true" /> SIGNED
                    </>
                  ) : (
                    <>
                      <FileWarning size={12} aria-hidden="true" /> UNSIGNED
                    </>
                  )}
                </span>
              </div>
              <div className="l5-ticket-acct">
                <strong className="l5-accent">{tkt.account}</strong> — {tkt.name}
              </div>
              <div className="l5-ticket-meta">
                <span>Issued: {tkt.date}</span>
                <span>Approver: {tkt.approver}</span>
              </div>
              <p className="l5-ticket-note">{tkt.note}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function Stage1KeypadWindow({ onSubmit, checking, feedback }) {
  const [answer, setAnswer] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };
  return (
    <form className="l5-win-body l5-keypad-form" onSubmit={submit}>
      <p className="l5-win-lead"> 
        TASK : FIND THE BREACHED USER ACCOUNT <br></br>
        Cross-check the Access Log, Maintenance Windows, and Restore Tickets.
        Enter the username responsible for the policy breach.
      </p>
      <label htmlFor="l5-s1-key" className="l5-field-label">
        BREACHED ACCOUNT USERNAME
      </label>
      <div className="l5-key-row">
        <input
          id="l5-s1-key"
          type="text"
          className="l5-term-input"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="> enter username"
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
          {checking ? "VERIFYING..." : "SUBMIT"}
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
