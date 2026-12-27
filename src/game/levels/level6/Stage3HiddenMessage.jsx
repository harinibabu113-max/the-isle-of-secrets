import { useMemo, useState } from "react";
import { Binary, FileSearch, Minus, Plus, RotateCw } from "lucide-react";
import { caesarShift } from "./crypto.js";
import AudioPlayer from "./AudioPlayer.jsx";

export default function Stage3HiddenMessage({
  stegoFile,
  onSubmit,
  checking,
  feedback,
}) {
  const [inspected, setInspected] = useState(false);
  const [base64Decoded, setBase64Decoded] = useState("");
  const [decodeError, setDecodeError] = useState("");
  const [shift, setShift] = useState(0);
  const [answer, setAnswer] = useState("");

  const shiftedText = useMemo(() => {
    if (!base64Decoded) return "";
    return caesarShift(base64Decoded, shift);
  }, [base64Decoded, shift]);

  const mappedSample = useMemo(() => {
    const sampleFrom = "D";
    const sampleTo = caesarShift(sampleFrom, shift);
    return `${sampleFrom} → ${sampleTo}`;
  }, [shift]);

  const handleDecodeBase64 = () => {
    setDecodeError("");
    const raw = stegoFile?.inspection?.trailingText?.trim() || "";
    if (!raw) {
      setDecodeError("No trailing text found. Inspect the file first.");
      return;
    }
    try {
      const decoded = atob(raw);
      setBase64Decoded(decoded);
    } catch {
      setDecodeError("Trailing payload is not valid Base64.");
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };

  const info = stegoFile?.inspection;
  const dialAngle = (shift / 26) * 360;

  return (
    <div className="l6-stage">
      <div className="l6-stage-intro">
        <span className="l6-eyebrow">Stage 3 of 4</span>
        <h3>Hidden Message</h3>
        <p>
          The genuine recording contains something beyond what you can hear. Listen to
          the speaker&apos;s words carefully, inspect the raw file, and decode the
          hidden message.
        </p>
      </div>

      <section className="l6-panel">
        <div className="l6-panel-head">
          <h4>Master Recording ({stegoFile?.fileName || "log_copy_B_master.wav"})</h4>
          <button
            type="button"
            className="l6-btn l6-btn-secondary"
            onClick={() => setInspected(true)}
            disabled={!info}
          >
            <FileSearch size={15} aria-hidden="true" />
            <span>{inspected ? "File Inspected" : "Inspect file"}</span>
          </button>
        </div>

        <AudioPlayer
          src={stegoFile?.url}
          title="Master Recording"
          cues={stegoFile?.cues || []}
          durationSec={stegoFile?.durationSec || 0}
        />

        {inspected && info && (
          <div className="l6-inspect-drawer" role="region" aria-label="File inspection details">
            <div className="l6-inspect-stats">
              <div>
                <span className="l6-stat-label">Container</span>
                <span className="l6-stat-val">{info.formatLabel}</span>
              </div>
              <div>
                <span className="l6-stat-label">Declared Audio End</span>
                <span className="l6-stat-val l6-mono">
                  {info.declaredEndOffset.toLocaleString()} bytes
                </span>
              </div>
              <div>
                <span className="l6-stat-label">Actual File Size</span>
                <span className="l6-stat-val l6-mono">
                  {info.totalBytes.toLocaleString()} bytes
                </span>
              </div>
              <div>
                <span className="l6-stat-label">Extra Trailing Data</span>
                <span className="l6-stat-val l6-mono l6-warn-text">
                  +{info.extraByteCount} bytes after EOF
                </span>
              </div>
            </div>

            <div className="l6-trailing-box">
              <div className="l6-trailing-head">
                <span className="l6-mono">Trailing hex (offset +{info.declaredEndOffset})</span>
                <span className="l6-mono l6-hex-preview">{info.trailingHexPreview}</span>
              </div>
              <div className="l6-trailing-ascii">
                <span className="l6-stat-label">Extra text appended after audio end</span>
                <code className="l6-payload-code l6-mono">{info.trailingText}</code>
              </div>
              <div className="l6-decoder-actions">
                <button
                  type="button"
                  className="l6-btn l6-btn-secondary"
                  onClick={handleDecodeBase64}
                >
                  <Binary size={15} aria-hidden="true" />
                  <span>Decode Base64</span>
                </button>
                {decodeError && <span className="l6-inline-err">{decodeError}</span>}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="l6-panel" aria-labelledby="l6-dial-heading">
        <div className="l6-panel-head">
          <h4 id="l6-dial-heading">
            <RotateCw size={15} aria-hidden="true" /> Base64 Output &amp; Letter-Shift Dial
          </h4>
          <span className="l6-panel-sub">
            Sample mapping: <strong className="l6-mono">{mappedSample}</strong>
          </span>
        </div>

        {!base64Decoded ? (
          <p className="l6-muted-prompt">
            Inspect the file above and click <strong>Decode Base64</strong> to load the
            text into the letter-shift dial.
          </p>
        ) : (
          <div className="l6-cipher-workbench">
            <div className="l6-dial-control">
              <div className="l6-dial-ring" aria-hidden="true">
                <div
                  className="l6-dial-needle"
                  style={{ transform: `rotate(${dialAngle}deg)` }}
                />
                <span className="l6-dial-value l6-mono">−{shift}</span>
              </div>
              <div className="l6-dial-inputs">
                <label htmlFor="l6-shift-range">
                  Shift letters back by <strong>{shift}</strong> place
                  {shift === 1 ? "" : "s"}
                </label>
                <div className="l6-dial-row">
                  <button
                    type="button"
                    className="l6-icon-btn"
                    onClick={() => setShift((s) => (s + 25) % 26)}
                    aria-label="Decrease shift by 1"
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <input
                    id="l6-shift-range"
                    type="range"
                    min="0"
                    max="25"
                    step="1"
                    value={shift}
                    onChange={(e) => setShift(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="l6-icon-btn"
                    onClick={() => setShift((s) => (s + 1) % 26)}
                    aria-label="Increase shift by 1"
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="l6-cipher-outputs">
              <div className="l6-cipher-box">
                <span className="l6-stat-label">Base64-decoded text</span>
                <div className="l6-cipher-text l6-mono">{base64Decoded}</div>
              </div>
              <div className="l6-cipher-box is-output">
                <span className="l6-stat-label">Shifted preview (back {shift})</span>
                <div className="l6-cipher-text l6-mono">{shiftedText}</div>
              </div>
            </div>
          </div>
        )}
      </section>

      <form className="l6-answer-bar" onSubmit={handleFormSubmit}>
        <label htmlFor="l6-s3-input" className="l6-answer-label">
          Hidden message
        </label>
        <div className="l6-answer-controls">
          <input
            id="l6-s3-input"
            type="text"
            className="l6-input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter the decoded phrase"
            autoComplete="off"
            spellCheck="false"
            disabled={checking}
          />
          <button
            type="submit"
            className="l6-btn l6-btn-primary"
            disabled={!answer.trim() || checking}
          >
            {checking ? "Checking..." : "Submit Message"}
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
