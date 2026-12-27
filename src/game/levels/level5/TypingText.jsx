import { useEffect, useState } from "react";

// Lightweight terminal typing effect. Respects prefers-reduced-motion.
export default function TypingText({ text = "", speed = 16, className = "" }) {
  const [displayedLen, setDisplayedLen] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return text.length;
    }
    return 0;
  });

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      return undefined;
    }
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setDisplayedLen(idx);
      if (idx >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed]);

  const done = displayedLen >= text.length;
  return (
    <span
      className={className}
      onClick={() => {
        if (!done) setDisplayedLen(text.length);
      }}
    >
      {text.slice(0, displayedLen)}
      {!done && <span className="l5-caret" aria-hidden="true">▌</span>}
    </span>
  );
}
