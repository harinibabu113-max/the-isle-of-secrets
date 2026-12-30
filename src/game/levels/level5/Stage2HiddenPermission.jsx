import { useState } from "react";
import { DoorClosed, ShieldAlert } from "lucide-react";
import {
  STAGE2_DOORS,
  STAGE2_POLICY,
  STAGE2_REQUEST,
  STAGE2_RULES,
} from "./data.js";

export function Stage2GroupMapWindow() {
  return (
    <div className="l5-win-body">
      <div className="l5-request-strip">
        <span>REQUEST:</span>
        <strong>
          {STAGE2_REQUEST.doorName} ({STAGE2_REQUEST.doorCode})
        </strong>
        <span>·</span>
        <strong>{STAGE2_REQUEST.date}</strong>
        <span>·</span>
        <strong>{STAGE2_REQUEST.time}</strong>
      </div>

      <div className="l5-graph-wrap">
        <svg
          viewBox="0 0 760 320"
          className="l5-graph-svg"
          role="img"
          aria-label="Group hierarchy for hwalsh"
        >
          <defs>
            <marker
              id="l5-arr2"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#d8b15a" />
            </marker>
          </defs>

          {/* hwalsh -> 4 direct groups (dist 1) */}
          <path d="M 128 160 L 186 48" className="l5-edge" markerEnd="url(#l5-arr2)" />
          <path d="M 128 160 L 186 122" className="l5-edge" markerEnd="url(#l5-arr2)" />
          <path d="M 128 160 L 186 198" className="l5-edge" markerEnd="url(#l5-arr2)" />
          <path d="M 128 160 L 186 272" className="l5-edge" markerEnd="url(#l5-arr2)" />

          {/* direct -> parents (dist 2) */}
          <path d="M 352 48 L 404 48" className="l5-edge" markerEnd="url(#l5-arr2)" />
          <path d="M 352 122 L 404 122" className="l5-edge" markerEnd="url(#l5-arr2)" />
          <path d="M 352 272 L 404 272" className="l5-edge" markerEnd="url(#l5-arr2)" />

          {/* Facility Staff -> All Staff (dist 3) */}
          <path d="M 564 48 L 610 48" className="l5-edge" markerEnd="url(#l5-arr2)" />

          {/* Distance markers */}
          <text x="72" y="308" textAnchor="middle" className="l5-graph-cap">
            Distance 0
          </text>
          <text x="270" y="308" textAnchor="middle" className="l5-graph-cap">
            Distance 1 (direct)
          </text>
          <text x="485" y="308" textAnchor="middle" className="l5-graph-cap">
            Distance 2 (parent)
          </text>
          <text x="678" y="308" textAnchor="middle" className="l5-graph-cap">
            Distance 3
          </text>

          {/* Account */}
          <g className="l5-node is-account">
            <rect x="16" y="135" width="112" height="50" rx="6" />
            <text x="72" y="158" textAnchor="middle" className="l5-node-t">
              hwalsh
            </text>
            <text x="72" y="174" textAnchor="middle" className="l5-node-s">
              Account
            </text>
          </g>

          {/* Distance 1 */}
          <g className="l5-node">
            <rect x="190" y="24" width="162" height="48" rx="6" />
            <text x="271" y="46" textAnchor="middle" className="l5-node-t">
              Maintenance
            </text>
            <text x="271" y="61" textAnchor="middle" className="l5-node-s">
              Direct member
            </text>
          </g>
          <g className="l5-node">
            <rect x="190" y="98" width="162" height="48" rx="6" />
            <text x="271" y="120" textAnchor="middle" className="l5-node-t">
              Night Response
            </text>
            <text x="271" y="135" textAnchor="middle" className="l5-node-s">
              Direct member
            </text>
          </g>
          <g className="l5-node">
            <rect x="190" y="174" width="162" height="48" rx="6" />
            <text x="271" y="196" textAnchor="middle" className="l5-node-t">
              Archive Support
            </text>
            <text x="271" y="211" textAnchor="middle" className="l5-node-s">
              Direct member
            </text>
          </g>
          <g className="l5-node">
            <rect x="190" y="248" width="162" height="48" rx="6" />
            <text x="271" y="270" textAnchor="middle" className="l5-node-t">
              Legacy Backup
            </text>
            <text x="271" y="285" textAnchor="middle" className="l5-node-s">
              Direct member
            </text>
          </g>

          {/* Distance 2 */}
          <g className="l5-node">
            <rect x="408" y="24" width="156" height="48" rx="6" />
            <text x="486" y="46" textAnchor="middle" className="l5-node-t">
              Facility Staff
            </text>
            <text x="486" y="61" textAnchor="middle" className="l5-node-s">
              Parent of Maintenance
            </text>
          </g>
          <g className="l5-node">
            <rect x="408" y="98" width="156" height="48" rx="6" />
            <text x="486" y="120" textAnchor="middle" className="l5-node-t">
              Emergency Team
            </text>
            <text x="486" y="135" textAnchor="middle" className="l5-node-s">
              Parent of Night Resp.
            </text>
          </g>
          <g className="l5-node">
            <rect x="408" y="248" width="156" height="48" rx="6" />
            <text x="486" y="270" textAnchor="middle" className="l5-node-t">
              Old Systems
            </text>
            <text x="486" y="285" textAnchor="middle" className="l5-node-s">
              Parent of Legacy Bkp.
            </text>
          </g>

          {/* Distance 3 */}
          <g className="l5-node">
            <rect x="614" y="24" width="130" height="48" rx="6" />
            <text x="679" y="46" textAnchor="middle" className="l5-node-t">
              All Staff
            </text>
            <text x="679" y="61" textAnchor="middle" className="l5-node-s">
              Parent of Facility
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function Stage2RulesWindow() {
  return (
    <div className="l5-win-body">
      <div className="l5-request-strip">
        <span>REQUEST:</span>
        <strong>
          {STAGE2_REQUEST.doorName} ({STAGE2_REQUEST.doorCode})
        </strong>
        <span>·</span>
        <strong>{STAGE2_REQUEST.date}</strong>
        <span>·</span>
        <strong>{STAGE2_REQUEST.time}</strong>
      </div>

      <div className="l5-policy-box" role="note">
        <ShieldAlert size={16} aria-hidden="true" />
        <span>
          <strong>POLICY:</strong> {STAGE2_POLICY}
        </span>
      </div>

      <div className="l5-door-strip">
        {STAGE2_DOORS.map((door) => (
          <div
            key={door.code}
            className={`l5-door-chip${
              door.code === STAGE2_REQUEST.doorCode ? " is-target" : ""
            }`}
          >
            <DoorClosed size={14} aria-hidden="true" />
            <strong>{door.name}</strong>
            <span className="l5-code">{door.code}</span>
          </div>
        ))}
      </div>

      <div className="l5-table-wrap">
        <table className="l5-term-table">
          <thead>
            <tr>
              <th>Group</th>
              <th>Effect</th>
              <th>Door</th>
              <th>When Active</th>
            </tr>
          </thead>
          <tbody>
            {STAGE2_RULES.map((rule) => (
              <tr key={`${rule.group}-${rule.doorCode}`}>
                <td className="l5-bold">{rule.group}</td>
                <td>
                  <span
                    className={`l5-res l5-res-${rule.effect.toLowerCase()}`}
                  >
                    {rule.effect}
                  </span>
                </td>
                <td className="l5-accent l5-bold">{rule.doorCode}</td>
                <td>{rule.active}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Stage2KeypadWindow({ onSubmit, checking, feedback }) {
  const [answer, setAnswer] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };
  return (
    <form className="l5-win-body l5-keypad-form" onSubmit={submit}>
      <div className="l5-request-strip">
        <span>REQUEST:</span>
        <strong>
          {STAGE2_REQUEST.doorName} ({STAGE2_REQUEST.doorCode}) ·{" "}
          {STAGE2_REQUEST.date} · {STAGE2_REQUEST.time}
        </strong>
      </div>
      <p className="l5-win-lead">
        TASK : FIND WHICH GROUP THE BREACHED USER ACCOUNT BELONGS TO <br></br>
        Eliminate rules that are expired, off-hours, or for another door. Type
        the exact name of the deciding group.
      </p>
      <label htmlFor="l5-s2-key" className="l5-field-label">
        DECIDING GROUP NAME
      </label>
      <div className="l5-key-row">
        <input
          id="l5-s2-key"
          type="text"
          className="l5-term-input"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="> type group name"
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
          {checking ? "EVALUATING..." : "SUBMIT"}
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
