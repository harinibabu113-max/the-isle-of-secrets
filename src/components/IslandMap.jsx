import { useState } from "react";

const INK = "#2b1d17";

/* hair: back layer and front layer. hat drawn last. */
const CAST = {
  ethan: { name: "Ethan", skin: "#f0bd93", hair: "#5a3822", shirt: "#b49466", pants: "#59452f", hat: "explorer", pack: true },
  liam: { name: "Liam", skin: "#e7ae83", hair: "#2f231d", shirt: "#66714a", pants: "#4b5236", hat: "cap" },
  maya: { name: "Maya", skin: "#f7c9a4", hair: "#f1c654", shirt: "#a8574a", pants: "#4a4f63", female: true },
  arthur: { name: "Arthur", skin: "#e8b48c", hair: "#9a9794", shirt: "#4d5f6b", pants: "#3c3431", hat: "brim", beard: true },
};

export function Character({ id, size = 90 }) {
  const c = CAST[id];
  return (
    <svg viewBox="0 0 100 140" width={size} height={size * 1.4} role="img" aria-label={c.name}>
      <ellipse cx="50" cy="134" rx="28" ry="5" fill="#0003" />
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        {c.female && <path d="M20 45Q12 86 24 100Q34 104 38 92H62Q66 104 76 100Q88 86 80 45Q76 12 50 12T20 45Z" fill={c.hair} />}
        {c.pack && <rect x="18" y="80" width="18" height="30" rx="7" fill="#6e4a2b" />}
        <path d="M37 108V128H48V110M52 110V128H63V108" fill={c.pants} />
        <path d="M34 126H49V134H33ZM51 126H66L67 134H51Z" fill="#4a2f20" />
        <path d="M36 80Q50 74 64 80L66 111H34Z" fill={c.shirt} />
        <path d="M36 82L25 103L33 107L39 94M64 82L75 103L67 107L61 94" fill={c.shirt} />
        <circle cx="29" cy="107" r="5" fill={c.skin} />
        <circle cx="71" cy="107" r="5" fill={c.skin} />
        <path d="M35 101H65" strokeWidth="5" />
        <ellipse cx="50" cy="50" rx="27" ry="28" fill={c.skin} />
        {c.beard && <path d="M25 56Q28 84 50 86T75 56Q66 68 50 62Q34 68 25 56Z" fill="#c4c0bb" />}
        <path d={c.female ? "M22 52Q18 18 52 20Q82 22 79 56Q68 46 66 34Q50 48 22 52Z" : "M23 50Q20 20 50 21T77 50Q70 36 62 35Q44 40 30 35Z"} fill={c.hair} />
        <path d="M34 45L44 44M56 44L66 45" strokeWidth="2.5" fill="none" />
        <ellipse cx="40" cy="54" rx="3" ry="4.5" fill={INK} stroke="none" />
        <ellipse cx="60" cy="54" rx="3" ry="4.5" fill={INK} stroke="none" />
        {c.female && <path d="M35 51L32 48M65 51L68 48" strokeWidth="2" />}
        <path d="M50 57Q53 62 49 63" fill="none" strokeWidth="2" />
        <path d="M43 69Q50 74 57 69" fill="none" stroke={c.female ? "#b4434a" : INK} strokeWidth={c.female ? 3.5 : 2.5} />
        {c.hat === "explorer" && <path d="M27 31Q28 6 50 6T73 31L86 35Q50 25 14 35Z" fill="#9b8057" />}
        {c.hat === "cap" && <path d="M24 34Q25 10 50 10T76 34L82 39Q52 30 22 37Z" fill="#5c6640" />}
        {c.hat === "brim" && <path d="M29 30L33 8Q50 17 67 8L71 30Q88 31 94 23Q88 43 50 36T6 23Q12 31 29 30Z" fill="#59392a" />}
      </g>
    </svg>
  );
}

/* Location names stay vague so the map never gives away the asylum or the treasure. */
const PLACES = [
  { id: 1, name: "Landing shore", x: 130, y: 370 },
  { id: 2, name: "Old campsite", x: 250, y: 300 },
  { id: 3, name: "Laboratory", x: 190, y: 185 },
  { id: 4, name: "Communication centre", x: 340, y: 120 },
  { id: 5, name: "Restricted territory", x: 500, y: 165 },
  { id: 6, name: "Recording room", x: 440, y: 290 },
  { id: 7, name: "Unmarked site", x: 590, y: 340 },
  { id: 8, name: "Last expedition", x: 660, y: 220 },
];

export default function IslandMap({ unlocked = 1, onEnter }) {
  const [picked, setPicked] = useState(1);
  const place = PLACES[picked - 1];
  const open = picked <= unlocked;
  const route = PLACES.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div style={{ background: "#c9d1d0", color: "#23342a", fontFamily: "Georgia, serif", padding: 12, maxWidth: 900, margin: "auto" }}>
      <h1 style={{ margin: "4px 0 10px", fontSize: 26 }}>Isle of Secrets</h1>
      <svg viewBox="0 0 800 460" width="100%" style={{ display: "block", borderRadius: 10 }}>
        <rect width="800" height="460" fill="#8fa9ad" />
        <path d="M60 360Q50 260 130 200Q140 90 300 70Q430 30 560 100Q730 130 735 250Q740 370 610 400Q500 450 370 405Q250 440 170 420Q80 420 60 360Z" fill="#c9b98e" stroke="#eef0e8" strokeWidth="10" />
        <path d="M90 350Q85 270 155 215Q170 115 305 95Q430 60 545 122Q700 150 705 250Q705 350 600 375Q495 420 375 380Q250 415 175 395Q105 395 90 350Z" fill="#6f8456" />
        <path d="M270 250L320 170L355 225L385 185L440 250Z" fill="#7d7f6d" />
        {[[140,280],[170,300],[290,370],[320,350],[260,150],[400,110],[600,190],[640,300],[520,370]].map(([x, y]) => (
          <g key={x} fill="#3f5c3a">
            <path d={`M${x} ${y - 24}l14 26h-28z`} />
            <path d={`M${x + 18} ${y - 14}l11 22h-22z`} />
          </g>
        ))}
        {[[120,60],[420,40],[680,80]].map(([x, y]) => (
          <g key={x} fill="#e3e7e4" opacity=".85">
            <ellipse cx={x} cy={y} rx="70" ry="20" />
            <ellipse cx={x + 25} cy={y - 14} rx="40" ry="20" />
          </g>
        ))}
        <polyline points={route} fill="none" stroke="#f3ead2" strokeWidth="4" strokeDasharray="8 9" />
        {PLACES.map((p) => (
          <g key={p.id} role="button" tabIndex="0" aria-label={p.name} style={{ cursor: "pointer" }}
            onClick={() => setPicked(p.id)} onKeyDown={(e) => e.key === "Enter" && setPicked(p.id)}>
            <circle cx={p.x} cy={p.y} r={picked === p.id ? 23 : 18} fill={p.id <= unlocked ? "#c6a04a" : "#6d7371"} stroke="#23342a" strokeWidth="3" />
            <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="17" fontWeight="bold" fill="#fffaf0">{p.id}</text>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", gap: 8 }}>
        <strong>{place.name}</strong>
        <button disabled={!open || !onEnter} onClick={() => onEnter?.(picked)} style={{ padding: "8px 16px" }}>
          {!open ? "Locked" : onEnter ? "Enter" : "Unlocked"}
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", background: "#e8e0c9", borderRadius: 10, padding: 8 }}>
        {Object.entries(CAST).map(([id, c]) => (
          <figure key={id} style={{ margin: 6, textAlign: "center" }}>
            <Character id={id} />
            <figcaption>{c.name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
