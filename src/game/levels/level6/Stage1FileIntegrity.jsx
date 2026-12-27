import { useState } from "react";
import { Fingerprint, FileCheck2, FileWarning, ShieldCheck } from "lucide-react";
import { sha256Bytes } from "./crypto.js";
import AudioPlayer from "./AudioPlayer.jsx";

export default function Stage1FileIntegrity({
  copies,
  onSubmit,
  checking,
  feedback,
}) {
  const [computed, setComputed] = useState({});
  const [selectedCopy, setSelectedCopy] = useState("");
  const [hashingId, setHashingId] = useState(null);

  const copyA = copies.find((c) => c.id === "A");
  const copyB = copies.find((c) => c.id === "B");

  const computeForCopy = async (copy) => {
    setHashingId(copy.id);
    try {
      const { hex, engine } = await sha256Bytes(copy.bytes);
      setComputed((prev) => ({ ...prev, [copy.id]: { hex, engine } }));
    } finally {
      setHashingId(null);
    }
  };

  const computeAll = async () => {
    setHashingId("ALL");
    try {
      const next = {};
      for (const copy of copies) {
        next[copy.id] = await sha256Bytes(copy.bytes);
      }
      setComputed(next);
    } finally {
      setHashingId(null);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!selectedCopy || checking) return;
    onSubmit(selectedCopy);
  };

  return (
    <div className="l6-stage">
      <div className="l6-stage-intro">
        <span className="l6-eyebrow">Stage 1 of 4</span>
        <h3>File Integrity</h3>
        <p>
          Three copies of the expedition recording sit on the console. Compute each
          file&apos;s SHA-256 fingerprint in the browser and compare it against the
          registers below to identify the genuine copy.
        </p>
      </div>

      <div className="l6-toolbar">
        <span className="l6-toolbar-note">
          Uses <span className="l6-inline-code">crypto.subtle.digest(&quot;SHA-256&quot;)</span> on the raw WAV bytes.
        </span>
        <button
          type="button"
          className="l6-btn l6-btn-secondary"
          onClick={computeAll}
          disabled={hashingId !== null || copies.length === 0}
        >
          <Fingerprint size={15} aria-hidden="true" />
          <span>{hashingId === "ALL" ? "Computing..." : "Compute All SHA-256 Hashes"}</span>
        </button>
      </div>

      <div className="l6-copies-grid">
        {copies.map((copy) => {
          const digest = computed[copy.id];
          const isSignedMatch = digest && copyB && digest.hex === copyB.hash;
          const isUnsignedMatch = digest && copyA && digest.hex === copyA.hash;
          const isSelected = selectedCopy === copy.id;

          return (
            <article
              key={copy.id}
              className={`l6-copy-card${isSelected ? " is-selected" : ""}`}
            >
              <header className="l6-copy-head">
                <div>
                  <h4>{copy.label}</h4>
                  <div className="l6-mono l6-copy-file">{copy.fileName}</div>
                </div>
                <span className="l6-size-pill l6-mono">
                  {copy.bytes.length.toLocaleString()} B
                </span>
              </header>
              <p className="l6-copy-note">{copy.note}</p>

              <AudioPlayer
                src={copy.url}
                title={copy.label}
                cues={copy.cues}
                durationSec={copy.durationSec}
                compact
              />

              <div className="l6-hash-box">
                <div className="l6-hash-head">
                  <span>SHA-256 fingerprint</span>
                  <button
                    type="button"
                    className="l6-mini-btn"
                    onClick={() => computeForCopy(copy)}
                    disabled={hashingId !== null}
                  >
                    {hashingId === copy.id ? "Hashing..." : digest ? "Recompute" : "Compute SHA-256"}
                  </button>
                </div>
                {digest ? (
                  <>
                    <div className="l6-hash-value l6-mono">{digest.hex}</div>
                    <div className="l6-hash-meta">
                      <span>Engine: {digest.engine}</span>
                      {isSignedMatch && (
                        <span className="l6-match-signed">Matches SIGNED register</span>
                      )}
                      {isUnsignedMatch && (
                        <span className="l6-match-unsigned">Matches UNSIGNED register</span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="l6-hash-pending">Not computed yet</div>
                )}
              </div>

              <button
                type="button"
                className={`l6-select-btn${isSelected ? " is-selected" : ""}`}
                onClick={() => setSelectedCopy(copy.id)}
                aria-pressed={isSelected}
              >
                {isSelected ? `Selected: ${copy.label}` : `Select ${copy.label}`}
              </button>
            </article>
          );
        })}
      </div>

      <section className="l6-registers-grid" aria-label="Archive hash registers">
        <article className="l6-register l6-register-signed">
          <div className="l6-register-head">
            <div className="l6-register-badge is-signed">
              <FileCheck2 size={15} aria-hidden="true" />
              <span>SIGNED REGISTER</span>
            </div>
            <span className="l6-register-issuer">
              <ShieldCheck size={14} aria-hidden="true" /> Verified custodian seal · Key #04
            </span>
          </div>
          <p className="l6-register-desc">
            Counter-signed ledger entry recorded when the master reel was sealed.
          </p>
          <div className="l6-hash-value l6-mono">{copyB?.hash || "Loading..."}</div>
        </article>

        <article className="l6-register l6-register-unsigned">
          <div className="l6-register-head">
            <div className="l6-register-badge is-unsigned">
              <FileWarning size={15} aria-hidden="true" />
              <span>UNSIGNED REGISTER</span>
            </div>
            <span className="l6-register-issuer">No signature · Loose slip</span>
          </div>
          <p className="l6-register-desc">
            Unverified printed note tucked inside the desk drawer. Origin unknown.
          </p>
          <div className="l6-hash-value l6-mono">{copyA?.hash || "Loading..."}</div>
        </article>
      </section>

      <form className="l6-answer-bar" onSubmit={handleFormSubmit}>
        <div className="l6-answer-label">Which copy is genuine? (A, B, or C)</div>
        <div className="l6-answer-controls">
          <div className="l6-inline-choices" role="radiogroup" aria-label="Select genuine copy">
            {["A", "B", "C"].map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selectedCopy === id}
                className={`l6-pill-choice${selectedCopy === id ? " is-selected" : ""}`}
                onClick={() => setSelectedCopy(id)}
                disabled={checking}
              >
                Copy {id}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="l6-btn l6-btn-primary"
            disabled={!selectedCopy || checking}
          >
            {checking ? "Verifying..." : "Submit Copy"}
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
