// Illustrated recording room used behind the Level 6 dialogue.
const range = (n) => Array.from({ length: n }, (_, i) => i);

export default function RecordingRoom() {
  return (
    <svg className="l6-room" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="rr-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#15100e" /><stop offset="1" stopColor="#3b2b22" />
        </linearGradient>
        <linearGradient id="rr-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38261a" /><stop offset="1" stopColor="#140d09" />
        </linearGradient>
        <linearGradient id="rr-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b8d8a" /><stop offset="0.15" stopColor="#4a4e4d" /><stop offset="1" stopColor="#212526" />
        </linearGradient>
        <radialGradient id="rr-light">
          <stop offset="0" stopColor="#ffcf80" stopOpacity="0.55" /><stop offset="1" stopColor="#ffcf80" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rr-dark" cx="0.55" cy="0.55" r="0.75">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.8" />
        </radialGradient>
        <pattern id="rr-foam" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 0L30 30L0 60Z" fill="#2b2b2e" /><path d="M0 0L30 30L60 0Z" fill="#3a393c" />
          <path d="M60 0L30 30L60 60Z" fill="#19191c" /><path d="M0 60L30 30L60 60Z" fill="#111114" />
        </pattern>
      </defs>

      <rect width="1600" height="660" fill="url(#rr-wall)" />
      {range(3).map((i) => <rect key={i} x={620 + i * 320} y="180" width="240" height="240" fill="url(#rr-foam)" />)}

      {/* floor boards in perspective */}
      <rect y="650" width="1600" height="250" fill="url(#rr-floor)" />
      {range(21).map((i) => <path key={i} d={`M${i * 80} 650L${800 + (i * 80 - 800) * 2.2} 900`} stroke="#0c0705" strokeWidth="2" />)}
      <rect y="646" width="1600" height="10" fill="#120c09" />

      {/* doorway and swinging door */}
      <rect x="300" y="240" width="220" height="412" fill="#4a3624" />
      <rect x="314" y="254" width="192" height="398" fill="#b98b55" />
      <ellipse cx="410" cy="450" rx="190" ry="270" fill="url(#rr-light)" />
      <g className="l6-room-door">
        <rect x="314" y="254" width="192" height="398" fill="#4b2f20" />
        <rect x="336" y="280" width="148" height="150" fill="none" stroke="#2c1a11" strokeWidth="6" />
        <rect x="336" y="460" width="148" height="164" fill="none" stroke="#2c1a11" strokeWidth="6" />
        <circle cx="482" cy="452" r="8" fill="#c8a45c" />
      </g>
      <rect x="352" y="196" width="116" height="30" rx="5" fill="#3a0d0b" />
      <text x="410" y="217" textAnchor="middle" fontSize="17" fontWeight="700" fill="#ff8a70">ON AIR</text>

      {/* console desk */}
      <ellipse cx="1090" cy="810" rx="440" ry="34" fill="#000" opacity="0.5" />
      <rect x="720" y="610" width="30" height="200" fill="#1c120c" />
      <rect x="1430" y="610" width="30" height="200" fill="#1c120c" />
      <path d="M720 540H1460L1500 625H680Z" fill="url(#rr-metal)" />
      <rect x="680" y="625" width="820" height="34" fill="#4a2e1c" />
      {range(14).map((i) => (
        <g key={i} transform={`translate(${760 + i * 28} 550)`}>
          <circle cx="6" cy="6" r="6" fill="#111" stroke="#999" />
          <circle cx="6" cy="22" r="6" fill="#111" stroke="#999" />
          <rect x="4" y="34" width="4" height="36" fill="#0b0b0b" />
          <rect x="-1" y={38 + ((i * 11) % 22)} width="14" height="7" fill="#d9d6cc" />
        </g>
      ))}

      {/* reel deck */}
      <rect x="1170" y="350" width="270" height="225" rx="8" fill="url(#rr-metal)" stroke="#0e0f10" strokeWidth="4" />
      {[1238, 1372].map((x) => (
        <g key={x} className="l6-room-reel">
          <circle cx={x} cy="425" r="60" fill="#b9bbb6" />
          <circle cx={x} cy="425" r="47" fill="#2a1a12" />
          {[0, 120, 240].map((a) => <rect key={a} x={x - 8} y="380" width="16" height="42" rx="8" fill="#b9bbb6" transform={`rotate(${a} ${x} 425)`} />)}
          <circle cx={x} cy="425" r="9" fill="#333" />
        </g>
      ))}
      <path d="M1238 485Q1305 535 1372 485" fill="none" stroke="#2a1a12" strokeWidth="4" />
      {[1215, 1315].map((x) => (
        <g key={x}>
          <rect x={x} y="525" width="80" height="34" fill="#f0dca6" />
          <path d={`M${x + 40} 558L${x + 56} 530`} stroke="#8c1f14" strokeWidth="2" />
        </g>
      ))}

      {/* aged photographs */}
      {[-9, 5, -2].map((a, i) => (
        <g key={a} transform={`rotate(${a} 1085 520)`}>
          <rect x={1040 + i * 4} y={490 - i * 6} width="92" height="64" fill="#e6d8b6" />
          <rect x={1047 + i * 4} y={496 - i * 6} width="78" height="46" fill="#8d7450" />
          <path d={`M${1047 + i * 4} ${542 - i * 6}l26 -26 18 14 16 -18 18 30Z`} fill="#5d4a30" />
        </g>
      ))}

      {/* desk lamp and microphone */}
      <path d="M770 550L790 420L850 385" fill="none" stroke="#111" strokeWidth="10" />
      <path d="M835 360L900 385L870 420Z" fill="#1d3a31" />
      <ellipse cx="890" cy="500" rx="240" ry="170" fill="url(#rr-light)" />
      <path d="M1520 200L1400 260L985 330" fill="none" stroke="#151515" strokeWidth="9" />
      <rect x="950" y="315" width="42" height="84" rx="20" fill="url(#rr-metal)" />

      {range(26).map((i) => (
        <circle key={i} className="l6-room-dust" cx={(i * 263) % 1600} cy={260 + ((i * 97) % 420)} r={1 + (i % 3) * 0.7}
          fill="#ffe4b0" style={{ animationDelay: `${-(i % 9)}s` }} />
      ))}
      <rect width="1600" height="900" fill="url(#rr-dark)" />
    </svg>
  );
}
