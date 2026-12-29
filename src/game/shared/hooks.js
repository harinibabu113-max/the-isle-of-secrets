import { checkpoint, save } from '../landing/expedition.js'
import { useCallback, useEffect, useRef, useState } from "react";
import { saveLevel, clearLevel } from "../landing/saveManager.js";
import { newSeed } from "./util.js";

const fresh = (hero) => ({ v: 1, hero, seed: newSeed(), flags: {}, inv: [], notes: [], data: {}, hints: {} });

/* One object holds everything about a level attempt. */
export function useLevelState(levelId, hero) {
  const [state, setState] = useState(() => (checkpoint(levelId).v === 1 && checkpoint(levelId).hero === hero && checkpoint(levelId)) || fresh(hero));
  useEffect(() => { saveLevel(levelId, state); save(levelId,state); }, [levelId, state]);

  const [actions] = useState(() => ({
      flag: (name, value = true) => setState((s) => ({ ...s, flags: { ...s.flags, [name]: value } })),
      give: (item) => setState((s) => (s.inv.includes(item) ? s : { ...s, inv: [...s.inv, item] })),
      take: (item) => setState((s) => ({ ...s, inv: s.inv.filter((i) => i !== item) })),
      note: (id) => setState((s) => (s.notes.includes(id) ? s : { ...s, notes: [...s.notes, id] })),
      data: (key, value) => setState((s) => ({ ...s, data: { ...s.data, [key]: value } })),
      hint: (stage, n) => setState((s) => ({ ...s, hints: { ...s.hints, [stage]: n } })),
  }));
  const reset = useCallback(() => {
    clearLevel(levelId);
    setState(fresh(hero));
  }, [levelId, hero]);
  return [state, actions, reset];
}

/* setTimeout that is cancelled automatically when the component goes away. */
export function useLater() {
  const ids = useRef(new Set());
  useEffect(() => {
    const set = ids.current;
    return () => { set.forEach(clearTimeout); set.clear(); };
  }, []);
  return useCallback((fn, ms) => {
    const id = setTimeout(() => { ids.current.delete(id); fn(); }, ms);
    ids.current.add(id);
    return id;
  }, []);
}

export function useViewport() {
  const [size, set] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const on = () => set({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return size;
}
