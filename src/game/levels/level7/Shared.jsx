import * as cloud from "../../landing/expedition.js";
import { useEffect, useState } from "react";
import { validate } from "./validate";

export function useCheck(stage, onPass, onFail) {
  const [fails, setFails] = useState(0);
  const [wait, setWait] = useState(0);
  const [msg, setMsg] = useState("");
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  async function check(text) {
    if (await validate(stage, text)) return onPass();
    setFails(fails + 1); setWait(Math.min(10 * (fails + 1), 60)); setMsg("Rejected.");
    onFail?.();
  }
  return { wait, msg, check };
}

export function Hints({ list, stage }) {
  const [n, setN] = useState(0);
  return <div className="l7-hint"><button disabled={n === 3} onClick={() => {setN(n + 1);cloud.hint(7,stage,n+1)}}>Hint {n}/3</button>{list.slice(0, n).map((h) => <p key={h}>{h}</p>)}</div>;
}
