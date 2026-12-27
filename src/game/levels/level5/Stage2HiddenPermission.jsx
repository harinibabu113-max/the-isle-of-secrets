import { useState } from "react";
import { DoorClosed, ShieldAlert, GitBranch } from "lucide-react";
import {
  STAGE2_DOORS,
  STAGE2_GROUPS,
  STAGE2_POLICY,
  STAGE2_RULES,
  STAGE2_TARGET_DOOR,
} from "./data.js";

export default function Stage2HiddenPermission({ onSubmit, checking, feedback }) {
  const [selectedGroup, setSelectedGroup] = useState("");

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!selectedGroup || checking) return;
    onSubmit(selectedGroup);
  };

  return (
    <div className="l5-stage">
      <div className="l5-stage-intro">
        <span className="l5-eyebrow">Stage 2 of 3</span>
        <h3>Hidden Permission</h3>
        <p>
          You need to open the <strong>{STAGE2_TARGET_DOOR}</strong> using account{" "}
          <span className="l5-inline-code">hwalsh</span>. Inspect the group hierarchy,
          door list, and rules, then select the group that grants entry.
        </p>
      </div>

      <div className="l5-policy-banner" role="note">
        <ShieldAlert size={18} aria-hidden="true" />
        <div>
          <strong>Precedence Policy:</strong> {STAGE2_POLICY}
        </div>
      </div>

      <div className="l5-stage2-grid">
        <section className="l5-terminal-card" aria-labelledby="l5-graph-heading">
          <div className="l5-card-head l5-terminal-head">
            <div>
              <h4 id="l5-graph-heading">
                <GitBranch size={15} aria-hidden="true" /> Group Membership Map
              </h4>
              <span className="l5-card-sub">
                Arrows show membership from account → direct group → parent group
              </span>
            </div>
          </div>

          <div className="l5-graph-wrap">
            <svg
              viewBox="0 0 640 270"
              className="l5-graph-svg"
              role="img"
              aria-label="Group membership hierarchy for hwalsh"
            >
              <defs>
                <marker
                  id="l5-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#b49a55" />
                </marker>
              </defs>

              {/* Edges: hwalsh -> direct groups (1 step) */}
              <path d="M 140 135 L 228 55" className="l5-edge" markerEnd="url(#l5-arrow)" />
              <path d="M 140 135 L 228 135" className="l5-edge" markerEnd="url(#l5-arrow)" />
              <path d="M 140 135 L 228 215" className="l5-edge" markerEnd="url(#l5-arrow)" />

              {/* Edges: direct groups -> parent groups (2 steps) */}
              <path d="M 390 55 L 456 55" className="l5-edge" markerEnd="url(#l5-arrow)" />
              <path d="M 390 135 L 456 135" className="l5-edge" markerEnd="url(#l5-arrow)" />

              {/* Step distance captions */}
              <text x="176" y="254" className="l5-graph-caption" textAnchor="middle">
                Account
              </text>
              <text x="310" y="254" className="l5-graph-caption" textAnchor="middle">
                Direct groups (1 step)
              </text>
              <text x="540" y="254" className="l5-graph-caption" textAnchor="middle">
                Parent groups (2 steps)
              </text>

              {/* Account Node */}
              <g className="l5-node l5-node-account">
                <rect x="20" y="109" width="120" height="52" rx="8" />
                <text x="80" y="132" textAnchor="middle" className="l5-node-title">
                  hwalsh
                </text>
                <text x="80" y="149" textAnchor="middle" className="l5-node-sub">
                  Account
                </text>
              </g>

              {/* Direct group nodes */}
              <g
                className={`l5-node${
                  selectedGroup === "Maintenance" ? " is-selected" : ""
                }`}
                onClick={() => setSelectedGroup("Maintenance")}
              >
                <rect x="230" y="29" width="160" height="52" rx="8" />
                <text x="310" y="52" textAnchor="middle" className="l5-node-title">
                  Maintenance
                </text>
                <text x="310" y="69" textAnchor="middle" className="l5-node-sub">
                  Direct member
                </text>
              </g>

              <g
                className={`l5-node${
                  selectedGroup === "Night Response" ? " is-selected" : ""
                }`}
                onClick={() => setSelectedGroup("Night Response")}
              >
                <rect x="230" y="109" width="160" height="52" rx="8" />
                <text x="310" y="132" textAnchor="middle" className="l5-node-title">
                  Night Response
                </text>
                <text x="310" y="149" textAnchor="middle" className="l5-node-sub">
                  Direct member
                </text>
              </g>

              <g
                className={`l5-node${
                  selectedGroup === "Legacy Backup" ? " is-selected" : ""
                }`}
                onClick={() => setSelectedGroup("Legacy Backup")}
              >
                <rect x="230" y="189" width="160" height="52" rx="8" />
                <text x="310" y="212" textAnchor="middle" className="l5-node-title">
                  Legacy Backup
                </text>
                <text x="310" y="229" textAnchor="middle" className="l5-node-sub">
                  Direct member
                </text>
              </g>

              {/* Parent group nodes */}
              <g
                className={`l5-node${
                  selectedGroup === "Facility Staff" ? " is-selected" : ""
                }`}
                onClick={() => setSelectedGroup("Facility Staff")}
              >
                <rect x="460" y="29" width="160" height="52" rx="8" />
                <text x="540" y="52" textAnchor="middle" className="l5-node-title">
                  Facility Staff
                </text>
                <text x="540" y="69" textAnchor="middle" className="l5-node-sub">
                  Contains Maintenance
                </text>
              </g>

              <g
                className={`l5-node${
                  selectedGroup === "Emergency Team" ? " is-selected" : ""
                }`}
                onClick={() => setSelectedGroup("Emergency Team")}
              >
                <rect x="460" y="109" width="160" height="52" rx="8" />
                <text x="540" y="132" textAnchor="middle" className="l5-node-title">
                  Emergency Team
                </text>
                <text x="540" y="149" textAnchor="middle" className="l5-node-sub">
                  Contains Night Response
                </text>
              </g>
            </svg>
          </div>
        </section>

        <div className="l5-stage2-side">
          <section className="l5-dossier-card" aria-labelledby="l5-doors-heading">
            <div className="l5-card-head">
              <h4 id="l5-doors-heading">
                <DoorClosed size={15} aria-hidden="true" /> Door Directory
              </h4>
            </div>
            <ul className="l5-door-list">
              {STAGE2_DOORS.map((door) => (
                <li
                  key={door.code}
                  className={`l5-door-item${
                    door.name === STAGE2_TARGET_DOOR ? " is-target" : ""
                  }`}
                >
                  <div>
                    <strong>{door.name}</strong>
                    <div className="l5-detail-text">{door.note}</div>
                  </div>
                  <span className="l5-door-code">{door.code}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="l5-dossier-card" aria-labelledby="l5-rules-heading">
            <div className="l5-card-head">
              <h4 id="l5-rules-heading">Access Rules</h4>
            </div>
            <table className="l5-table">
              <thead>
                <tr>
                  <th>Group</th>
                  <th>Effect</th>
                  <th>Door</th>
                </tr>
              </thead>
              <tbody>
                {STAGE2_RULES.map((rule) => (
                  <tr key={`${rule.group}-${rule.doorCode}`}>
                    <td className="l5-bold">{rule.group}</td>
                    <td>
                      <span
                        className={`l5-result l5-result-${rule.effect.toLowerCase()}`}
                      >
                        {rule.effect}
                      </span>
                    </td>
                    <td className="l5-mono l5-bold">{rule.doorCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>

      <form className="l5-answer-bar" onSubmit={handleFormSubmit}>
        <div className="l5-answer-label">
          Which group grants entry to {STAGE2_TARGET_DOOR}?
        </div>
        <div className="l5-group-choices" role="radiogroup" aria-label="Select granting group">
          {STAGE2_GROUPS.map((group) => {
            const active = selectedGroup === group.name;
            return (
              <button
                key={group.name}
                type="button"
                role="radio"
                aria-checked={active}
                className={`l5-choice-card${active ? " is-selected" : ""}`}
                onClick={() => setSelectedGroup(group.name)}
                disabled={checking}
              >
                <span className="l5-choice-name">{group.name}</span>
                <span className="l5-choice-meta">{group.membership}</span>
              </button>
            );
          })}
        </div>
        <div className="l5-answer-controls l5-answer-controls-end">
          <button
            type="submit"
            className="l5-btn l5-btn-primary"
            disabled={!selectedGroup || checking}
          >
            {checking ? "Verifying..." : "Verify Group"}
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
