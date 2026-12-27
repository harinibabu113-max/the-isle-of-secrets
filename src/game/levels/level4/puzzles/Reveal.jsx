import { useEffect, useRef, useState } from "react";
import { audio } from "../../../shared/audio.js";

/* The printer draws each picture from the floor upwards, so the face arrives last. */
export default function Reveal({ photos, freq, say, onDone, paused }) {
  const [p, setP] = useState(0); // 0..200 : first print, then second
  const said = useRef(new Set());

  useEffect(() => { audio.hush(true); return () => audio.hush(false); }, []);
  useEffect(() => {
    if (paused || p >= 200) return undefined;
    const delay = p === 0 ? 2600 : p === 100 ? 4200 : p % 100 > 74 ? 230 : 120;
    const id = setTimeout(() => { setP((v) => v + 1); if (p % 2 === 0) audio.play("printer"); }, delay);
    return () => clearTimeout(id);
  }, [p, paused]);

  useEffect(() => {
    const beats = [
      [22, [["Arthur", "Boots. Someone standing."]]],
      [52, [["Arthur", "Wait… that tunic. That belt."]]],
      [88, [["hero", "No. It can't be."]]],
      [98, [["Arthur", "Liam. That’s Liam. Check the time on the print."]]],
      [130, [["hero", "It's printing another one."]]],
      [158, [["Arthur", "That jacket… I know that jacket."]]],
      [194, [["Arthur", "Maya."], ["hero", { Ethan: "She was standing next to us. Minutes ago.", Lara: "She was beside us only minutes ago." }]]],
    ];
    beats.forEach(([at, lines]) => {
      if (p >= at && !said.current.has(at)) {
        said.current.add(at); say(lines);
        if (at === 98 || at === 194) { audio.play("sting"); } else if (at === 88 || at === 158) audio.play("heartbeat");
      }
    });
  }, [p, say]);

  const first = Math.min(100, p), second = Math.max(0, p - 100);
  return (
    <div className="reveal">
      <div className={`printout ${p > 100 ? "aside" : ""}`}>
        {[first, second].map((v, i) => (i === 0 || p >= 100) && (
          <figure key={i} className={i ? "b" : "a"}>
            <div className="paper">
              <img src={photos[i]} alt={v >= 95 ? (i ? "A photograph of Maya" : "A photograph of Liam") : "A photograph, still printing"} style={{ clipPath: `inset(${100 - v}% 0 0 0)` }} />
              {v < 100 && <div className="head" style={{ top: `${100 - v}%` }} />}
              <figcaption>{v >= 100 ? `CARRIER ${freq} MHz · ${i ? "22:57" : "22:51"}` : "receiving…"}</figcaption>
            </div>
          </figure>
        ))}
      </div>
      {p >= 200 ? <button className="plain main take" onClick={onDone}>Take the photographs</button>
        : p > 0 && <button className="plain skip" onClick={() => setP(p < 100 ? 99 : 199)}>Print faster</button>}
    </div>
  );
}
