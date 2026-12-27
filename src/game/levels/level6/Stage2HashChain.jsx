import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Link2,
  Plus,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import { sha256Text } from "./crypto.js";
import AudioPlayer from "./AudioPlayer.jsx";

export default function Stage2HashChain({
  fragments,
  onSubmit,
  checking,
  feedback,
}) {
  const [verifiedMap, setVerifiedMap] = useState({});
  const [verifyingId, setVerifyingId] = useState(null);
  const [chain, setChain] = useState([]);

  const handleVerifyOne = async (frag) => {
    setVerifyingId(frag.id);
    try {
      const { hex } = await sha256Text(frag.hashInput);
      const computedShort = hex.slice(0, 6);
      const match = computedShort === frag.declaredHash;
      setVerifiedMap((prev) => ({
        ...prev,
        [frag.id]: { computedShort, match },
      }));
    } finally {
      setVerifyingId(null);
    }
  };

  const handleVerifyAll = async () => {
    setVerifyingId("ALL");
    try {
      const next = {};
      for (const frag of fragments) {
        const { hex } = await sha256Text(frag.hashInput);
        const computedShort = hex.slice(0, 6);
        next[frag.id] = {
          computedShort,
          match: computedShort === frag.declaredHash,
        };
      }
      setVerifiedMap(next);
    } finally {
      setVerifyingId(null);
    }
  };

  const addToChain = (id) => {
    setChain((prev) => {
      if (prev.includes(id) || prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const removeFromChain = (idx) => {
    setChain((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveItem = (idx, delta) => {
    setChain((prev) => {
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (chain.length !== 4 || checking) return;
    onSubmit(chain.join(","));
  };

  const fragById = Object.fromEntries(fragments.map((f) => [f.id, f]));

  return (
    <div className="l6-stage">
      <div className="l6-stage-intro">
        <span className="l6-eyebrow">Stage 2 of 4</span>
        <h3>Hash Chain</h3>
        <p>
          The genuine recording has split into 4 fragments with scrambled timestamps,
          plus 1 forged fragment slipped into the pile. Verify each fragment&apos;s hash,
          follow the <span className="l6-inline-code">previous → declared</span> link
          starting from <span className="l6-inline-code">000000</span>, and arrange the
          4 authentic links in order.
        </p>
      </div>

      <div className="l6-toolbar">
        <span className="l6-toolbar-note">
          The first genuine fragment points to <span className="l6-inline-code">previous = 000000</span>.
        </span>
        <button
          type="button"
          className="l6-btn l6-btn-secondary"
          onClick={handleVerifyAll}
          disabled={verifyingId !== null || fragments.length === 0}
        >
          <ShieldAlert size={15} aria-hidden="true" />
          <span>{verifyingId === "ALL" ? "Verifying..." : "Verify hash (all)"}</span>
        </button>
      </div>

      <div className="l6-frags-grid">
        {fragments.map((frag) => {
          const check = verifiedMap[frag.id];
          const inChainIdx = chain.indexOf(frag.id);
          const isInChain = inChainIdx !== -1;

          return (
            <article
              key={frag.id}
              className={`l6-frag-card${
                check ? (check.match ? " is-valid" : " is-forged") : ""
              }${isInChain ? " is-queued" : ""}`}
            >
              <header className="l6-frag-head">
                <div>
                  <h4>{frag.displayLabel}</h4>
                  <span className="l6-frag-time l6-mono">
                    Stamp: {frag.wrongTimestamp}
                  </span>
                </div>
                {check ? (
                  <span
                    className={`l6-verify-badge ${check.match ? "is-ok" : "is-bad"}`}
                  >
                    {check.match ? (
                      <>
                        <CheckCircle2 size={13} aria-hidden="true" /> MATCH
                      </>
                    ) : (
                      <>
                        <XCircle size={13} aria-hidden="true" /> MISMATCH
                      </>
                    )}
                  </span>
                ) : (
                  <span className="l6-verify-badge is-pending">Unverified</span>
                )}
              </header>

              <div className="l6-link-table l6-mono">
                <div>
                  <span className="l6-link-label">Previous</span>
                  <span className="l6-link-val">{frag.prevHash}</span>
                </div>
                <div>
                  <span className="l6-link-label">Declared</span>
                  <span className="l6-link-val">{frag.declaredHash}</span>
                </div>
                {check && (
                  <div>
                    <span className="l6-link-label">Computed</span>
                    <span
                      className={`l6-link-val ${check.match ? "is-ok" : "is-bad"}`}
                    >
                      {check.computedShort}
                    </span>
                  </div>
                )}
              </div>

              <AudioPlayer
                src={frag.url}
                title={frag.displayLabel}
                cues={frag.cues}
                durationSec={frag.durationSec}
                compact
              />

              <div className="l6-frag-actions">
                <button
                  type="button"
                  className="l6-mini-btn"
                  onClick={() => handleVerifyOne(frag)}
                  disabled={verifyingId !== null}
                >
                  {verifyingId === frag.id ? "Checking..." : "Verify hash"}
                </button>
                <button
                  type="button"
                  className={`l6-add-btn${isInChain ? " is-added" : ""}`}
                  onClick={() =>
                    isInChain ? removeFromChain(inChainIdx) : addToChain(frag.id)
                  }
                  disabled={!isInChain && chain.length >= 4}
                >
                  {isInChain ? (
                    <>Slot #{inChainIdx + 1} — Remove</>
                  ) : (
                    <>
                      <Plus size={13} aria-hidden="true" /> Add to chain
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <form className="l6-answer-bar" onSubmit={handleFormSubmit}>
        <div className="l6-chain-header">
          <div className="l6-answer-label">
            <Link2 size={15} aria-hidden="true" /> Assembled Chain ({chain.length} / 4)
          </div>
          {chain.length > 0 && (
            <button
              type="button"
              className="l6-mini-btn"
              onClick={() => setChain([])}
              disabled={checking}
            >
              Clear chain
            </button>
          )}
        </div>

        <ol className="l6-chain-slots">
          {[0, 1, 2, 3].map((slotIdx) => {
            const id = chain[slotIdx];
            const frag = id ? fragById[id] : null;
            return (
              <li key={slotIdx} className={`l6-chain-slot${frag ? " is-filled" : ""}`}>
                <span className="l6-slot-num">#{slotIdx + 1}</span>
                {frag ? (
                  <>
                    <div className="l6-slot-info">
                      <strong>{frag.displayLabel}</strong>
                      <span className="l6-mono">
                        {frag.prevHash} → {frag.declaredHash}
                      </span>
                    </div>
                    <div className="l6-slot-btns">
                      <button
                        type="button"
                        onClick={() => moveItem(slotIdx, -1)}
                        disabled={slotIdx === 0 || checking}
                        aria-label={`Move ${frag.displayLabel} earlier`}
                      >
                        <ArrowUp size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(slotIdx, 1)}
                        disabled={slotIdx >= chain.length - 1 || checking}
                        aria-label={`Move ${frag.displayLabel} later`}
                      >
                        <ArrowDown size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromChain(slotIdx)}
                        disabled={checking}
                        aria-label={`Remove ${frag.displayLabel}`}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </>
                ) : (
                  <span className="l6-slot-empty">Select a fragment above</span>
                )}
              </li>
            );
          })}
        </ol>

        <div className="l6-answer-controls l6-answer-controls-end">
          <button
            type="submit"
            className="l6-btn l6-btn-primary"
            disabled={chain.length !== 4 || checking}
          >
            {checking ? "Checking chain..." : "Submit Chain Order"}
          </button>
        </div>

        {feedback && (
          <p className={`l6-feedback is-${feedback.type}`} role="status" aria-live="polite">
            {feedback.message}
          </p>
        )}
      </form>
    </div>
  );
}
