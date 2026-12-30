/* eslint-disable react-refresh/only-export-components -- small helper exported beside its component */
import { useCallback, useEffect, useRef, useState } from "react";
import { Portrait } from "./Character.jsx";

const AUTO_ADVANCE_MS = 5500;

/* say([[who, line], ...], then). who is "hero" or a companion name; a line may be {Ethan, Lara}. */
export function useDialogue(hero, paused = false) {
  const [queue, setQueue] = useState([]);
  const after = useRef(null);
  const timerRef = useRef(null);
  const turnRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const say = useCallback((lines, then) => {
    clearTimer();
    turnRef.current += 1;
    after.current = then || null;
    setQueue(lines.filter(Boolean).map(([who, text]) => ({
      who: who === "hero" ? hero : who,
      text: typeof text === "string" ? text : text[hero],
    })));
  }, [hero, clearTimer]);

  const next = useCallback(() => {
    clearTimer();
    turnRef.current += 1;
    setQueue((q) => (q.length ? q.slice(1) : q));
  }, [clearTimer]);

  const clear = useCallback(() => {
    clearTimer();
    turnRef.current += 1;
    after.current = null;
    setQueue([]);
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();
    if (paused) return undefined;
    // Never auto-advance past or dismiss the final line; wait for manual click.
    if (queue.length > 1) {
      const myTurn = turnRef.current;
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (turnRef.current !== myTurn) return;
        turnRef.current += 1;
        setQueue((q) => (q.length > 1 ? q.slice(1) : q));
      }, AUTO_ADVANCE_MS);
      return clearTimer;
    }
    if (queue.length === 0) {
      const fn = after.current;
      after.current = null;
      if (fn) fn();
    }
    return undefined;
  }, [queue, paused, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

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
