/* eslint-disable react-refresh/only-export-components -- small helper exported beside its component */
import { useCallback, useEffect, useRef, useState } from "react";
import { Portrait } from "./Character.jsx";

/* say([[who, line], ...], then). who is "hero" or a companion name; a line may be {Ethan, Lara}. */
export function useDialogue(hero, paused = false) {
  const [queue, setQueue] = useState([]);
  const after = useRef(null);

  const say = useCallback((lines, then) => {
    after.current = then || null;
    setQueue(lines.filter(Boolean).map(([who, text]) => ({
      who: who === "hero" ? hero : who,
      text: typeof text === "string" ? text : text[hero],
    })));
  }, [hero]);

  const next = useCallback(() => setQueue((q) => q.slice(1)), []);
  const clear = useCallback(() => { after.current = null; setQueue([]); }, []);

  useEffect(() => {
    if (paused) return undefined;
    if (queue.length) {
      const t = setTimeout(next, 2200 + queue[0].text.length * 48);
      return () => clearTimeout(t);
    }
    const fn = after.current;
    after.current = null;
    if (fn) fn();
    return undefined;
  }, [queue, next, paused]);

  return { line: queue[0] || null, left: queue.length, say, next, clear };
}

export function DialogueBox({ dialogue }) {
  const { line, next, left } = dialogue;
  if (!line) return null;
  return (
    <button className="dialogue" onClick={next} key={line.who + line.text} aria-live="polite">
      <Portrait name={line.who} size={78} />
      <span>
        <b>{line.who}</b>
        <em>{line.text}</em>
      </span>
      <i aria-hidden="true">{left > 1 ? "▸" : "×"}</i>
    </button>
  );
}
