import { useState } from "react";
import { Camera, Image as ImageIcon } from "lucide-react";
import { STAGE4_PHOTOS } from "./data.js";

function PhotoScene({ scene }) {
  switch (scene) {
    case "shore":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#2d312c" />
          <path d="M0 64 Q45 55 88 66 T160 60 L160 100 L0 100 Z" fill="#1b1e1b" />
          <path d="M0 58 Q50 50 160 56" stroke="#6f7369" strokeWidth="1.5" fill="none" />
          <circle cx="122" cy="28" r="10" fill="#8b8e80" opacity="0.7" />
        </svg>
      );
    case "crate":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#2a2b25" />
          <rect x="44" y="34" width="72" height="50" fill="#595547" stroke="#222" strokeWidth="2" />
          <line x1="44" y1="50" x2="116" y2="50" stroke="#2a2821" strokeWidth="2" />
          <line x1="44" y1="68" x2="116" y2="68" stroke="#2a2821" strokeWidth="2" />
          <line x1="68" y1="34" x2="92" y2="84" stroke="#3c3a31" strokeWidth="3" />
        </svg>
      );
    case "fence":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#2b2e29" />
          <line x1="25" y1="22" x2="22" y2="95" stroke="#858376" strokeWidth="4" />
          <line x1="80" y1="18" x2="80" y2="95" stroke="#858376" strokeWidth="4" />
          <line x1="136" y1="24" x2="139" y2="95" stroke="#858376" strokeWidth="4" />
          <line x1="10" y1="36" x2="152" y2="34" stroke="#64655c" strokeWidth="2" />
          <line x1="10" y1="56" x2="152" y2="54" stroke="#64655c" strokeWidth="2" />
          <line x1="10" y1="76" x2="152" y2="74" stroke="#64655c" strokeWidth="2" />
        </svg>
      );
    case "latch":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#262823" />
          <rect x="35" y="42" width="90" height="18" rx="4" fill="#6b695e" />
          <circle cx="52" cy="51" r="4" fill="#2a2b25" />
          <rect x="92" y="34" width="18" height="34" rx="3" fill="#4f4d44" stroke="#878477" strokeWidth="1.5" />
        </svg>
      );
    case "lamp":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#21231f" />
          <polygon points="80,26 42,88 118,88" fill="#8f8973" opacity="0.16" />
          <path d="M58 34 L102 34 L90 18 L70 18 Z" fill="#6e6b5c" />
          <rect x="77" y="34" width="6" height="52" fill="#4f4e45" />
          <rect x="58" y="84" width="44" height="6" rx="2" fill="#5e5c50" />
        </svg>
      );
    case "reel":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#242723" />
          <circle cx="58" cy="50" r="24" fill="#3a3c35" stroke="#8c8a7c" strokeWidth="2.5" />
          <circle cx="58" cy="50" r="7" fill="#1b1c19" />
          <circle cx="106" cy="50" r="24" fill="#3a3c35" stroke="#8c8a7c" strokeWidth="2.5" />
          <circle cx="106" cy="50" r="7" fill="#1b1c19" />
          <line x1="58" y1="74" x2="106" y2="74" stroke="#6f6d61" strokeWidth="2" />
        </svg>
      );
    case "stair":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#272925" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={18 + i * 24}
              y={24 + i * 14}
              width={142 - i * 24}
              height="14"
              fill={i % 2 === 0 ? "#5a5a50" : "#44443c"}
            />
          ))}
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#262924" />
          <path d="M56 70 Q62 32 80 28 Q98 32 104 70 Z" fill="#7c7969" />
          <rect x="52" y="70" width="56" height="6" rx="2" fill="#5e5b4e" />
          <circle cx="80" cy="80" r="5" fill="#9a9685" />
        </svg>
      );
    case "lantern":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#20231f" />
          <circle cx="80" cy="48" r="26" fill="#9a937a" opacity="0.18" />
          <rect x="70" y="34" width="20" height="28" rx="3" fill="#6f6b5a" stroke="#a6a18b" strokeWidth="1.5" />
          <rect x="78" y="62" width="4" height="32" fill="#46453c" />
        </svg>
      );
    case "mast":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#2d312c" />
          <line x1="80" y1="12" x2="80" y2="96" stroke="#85867a" strokeWidth="3" />
          <line x1="80" y1="20" x2="28" y2="96" stroke="#5d5f56" strokeWidth="1.2" />
          <line x1="80" y1="20" x2="132" y2="96" stroke="#5d5f56" strokeWidth="1.2" />
          <line x1="60" y1="28" x2="100" y2="28" stroke="#85867a" strokeWidth="2" />
        </svg>
      );
    case "ledgers":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#282924" />
          <rect x="34" y="58" width="92" height="16" rx="2" fill="#595547" />
          <rect x="40" y="42" width="84" height="16" rx="2" fill="#6f6a5a" />
          <rect x="36" y="26" width="88" height="16" rx="2" fill="#4e4b40" />
          <line x1="78" y1="24" x2="78" y2="76" stroke="#9e9781" strokeWidth="1.5" />
        </svg>
      );
    case "doorway":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#232622" />
          <rect x="52" y="14" width="56" height="86" fill="#46473e" stroke="#888574" strokeWidth="2" />
          <rect x="60" y="22" width="40" height="78" fill="#141614" />
          <line x1="100" y1="22" x2="88" y2="94" stroke="#626155" strokeWidth="1.5" />
          <circle cx="116" cy="54" r="3" fill="#b49a55" />
        </svg>
      );
    case "window":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#262823" />
          <rect x="48" y="18" width="64" height="62" fill="#595c53" stroke="#87887a" strokeWidth="3" />
          <line x1="80" y1="18" x2="80" y2="80" stroke="#2c2f2a" strokeWidth="3" />
          <line x1="48" y1="49" x2="112" y2="49" stroke="#2c2f2a" strokeWidth="3" />
        </svg>
      );
    case "compass":
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#242621" />
          <circle cx="80" cy="50" r="28" fill="#3a3a32" stroke="#8f8b78" strokeWidth="2.5" />
          <polygon points="80,26 86,50 80,74 74,50" fill="#8b8876" />
          <polygon points="80,26 86,50 74,50" fill="#b5b09a" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#2a2d28" />
          <line x1="0" y1="68" x2="160" y2="68" stroke="#64675e" strokeWidth="2" />
          <rect x="74" y="34" width="12" height="54" fill="#57564b" />
          <path d="M86 52 Q112 60 128 72" stroke="#7c7b6e" strokeWidth="1.5" fill="none" />
        </svg>
      );
  }
}

export default function Stage4Archive({ onSubmit, checking, feedback }) {
  const [selectedId, setSelectedId] = useState(null);
  const [answer, setAnswer] = useState("");

  const activePhoto = STAGE4_PHOTOS.find((p) => p.id === selectedId) || null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || checking) return;
    onSubmit(answer);
  };

  return (
    <div className="l6-stage">
      <div className="l6-stage-intro">
        <span className="l6-eyebrow">Stage 4 of 4</span>
        <h3>Archive</h3>
        <p>
          Fifteen numbered photographs lie clipped inside the archive folder. Open a
          frame to read its catalog metadata, then enter the archive key to unlock the
          map sleeve.
        </p>
      </div>

      <div className="l6-archive-layout">
        <div className="l6-photo-grid" role="list" aria-label="Archive photographs">
          {STAGE4_PHOTOS.map((photo) => {
            const isSelected = photo.id === selectedId;
            return (
              <button
                key={photo.id}
                type="button"
                role="listitem"
                className={`l6-photo-card${isSelected ? " is-selected" : ""}`}
                onClick={() => setSelectedId(photo.id)}
                aria-pressed={isSelected}
              >
                <div className="l6-photo-frame">
                  <PhotoScene scene={photo.scene} />
                  <span className="l6-photo-num l6-mono">
                    {String(photo.id).padStart(2, "0")}
                  </span>
                </div>
                <span className="l6-photo-title">{photo.title}</span>
              </button>
            );
          })}
        </div>

        <aside className="l6-meta-drawer" aria-live="polite">
          <div className="l6-meta-head">
            <Camera size={16} aria-hidden="true" />
            <h4>Frame Metadata</h4>
          </div>
          {activePhoto ? (
            <div className="l6-meta-body">
              <div className="l6-meta-preview">
                <PhotoScene scene={activePhoto.scene} />
              </div>
              <div className="l6-meta-title">
                <strong>
                  Photo {String(activePhoto.id).padStart(2, "0")} — {activePhoto.title}
                </strong>
              </div>
              <dl className="l6-meta-list">
                <div>
                  <dt>Frame</dt>
                  <dd className="l6-mono">{String(activePhoto.id).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>Catalog Date</dt>
                  <dd>{activePhoto.date}</dd>
                </div>
                <div>
                  <dt>Film Stock</dt>
                  <dd>{activePhoto.stock}</dd>
                </div>
                <div className="l6-meta-note-block">
                  <dt>Metadata Note</dt>
                  <dd>{activePhoto.meta}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="l6-meta-empty">
              <ImageIcon size={28} aria-hidden="true" />
              <p>Select any numbered photograph to inspect its metadata notes.</p>
            </div>
          )}
        </aside>
      </div>

      <form className="l6-answer-bar" onSubmit={handleFormSubmit}>
        <label htmlFor="l6-s4-input" className="l6-answer-label">
          Archive key
        </label>
        <div className="l6-answer-controls">
          <input
            id="l6-s4-input"
            type="text"
            className="l6-input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter archive key"
            autoComplete="off"
            spellCheck="false"
            disabled={checking}
          />
          <button
            type="submit"
            className="l6-btn l6-btn-primary"
            disabled={!answer.trim() || checking}
          >
            {checking ? "Unlocking..." : "Open Archive Sleeve"}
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
