import "./GateScene.css";

const BOLTS = [0, 1, 2];
const RIVETS = Array.from({ length: 12 });

// Closing line 1: click, panel amber -> green, Inner Gate swings inward an inch.
export default function GateScene() {
  return (
    <div className="l5-gate-scene" aria-hidden="true">
      <div className="l5-gate-opening">
        <div className="l5-gate-beyond" />
        <div className="l5-gate-door">
          {["is-top", "is-mid", "is-bottom"].map((pos) => (
            <div key={pos} className={`l5-gate-strap ${pos}`}>
              {RIVETS.map((_, i) => <i key={i} />)}
            </div>
          ))}
          {["is-top", "is-mid", "is-bottom"].map((pos) => (
            <span key={pos} className={`l5-gate-hinge ${pos}`} />
          ))}
          <span className="l5-gate-sign">INNER GATE</span>
          <span className="l5-gate-handle" />
        </div>
        {BOLTS.map((i) => <span key={i} className={`l5-gate-bolt is-${i}`} />)}
      </div>
      <span className="l5-gate-click" />
      <div className="l5-gate-panel">
        <span className="l5-gate-lamp" />
        <span className="l5-gate-keys" />
      </div>
    </div>
  );
}
