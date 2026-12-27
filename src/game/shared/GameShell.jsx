import { useState } from "react";
import "./shared.css";
import { audio } from "./audio.js";
import { useViewport } from "./hooks.js";

/* The outer frame shared by both levels: unlocks sound and suggests turning small phones sideways. */
export default function GameShell({ children, className = "" }) {
  const { w, h } = useViewport();
  const [anyway, setAnyway] = useState(false);
  return (
    <div className={`game ${className}`} onPointerDown={() => audio.unlock()} onKeyDown={() => audio.unlock()}>
      {children}
      {!anyway && w < 640 && h > w && (
        <div className="rotate-tip">
          <svg viewBox="0 0 60 90" fill="none" stroke="#d8b15a" strokeWidth="4"><rect x="6" y="4" width="48" height="82" rx="8" /><path d="M24 76h12" /></svg>
          <h2>Turn your phone sideways</h2>
          <p>The investigation is easier to see in landscape.</p>
          <button className="plain" onClick={() => setAnyway(true)}>Continue in portrait</button>
        </div>
      )}
    </div>
  );
}
