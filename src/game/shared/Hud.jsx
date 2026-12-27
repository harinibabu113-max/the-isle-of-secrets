import { useEffect, useRef, useState } from "react";
import { BookOpen, Lightbulb, Maximize, Pause, Volume2, VolumeX } from "lucide-react";
import { ITEMS } from "./items.jsx";
import { audio } from "./audio.js";

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

export function Inventory({ items, selected, onSelect, onDrop }) {
  const [drag, setDrag] = useState(null);
  const origin = useRef(null);
  const down = (e, id) => {
    origin.current = { x: e.clientX, y: e.clientY, id, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const o = origin.current;
    if (!o) return;
    if (Math.hypot(e.clientX - o.x, e.clientY - o.y) > 10) o.moved = true;
    if (o.moved) setDrag({ id: o.id, x: e.clientX, y: e.clientY });
  };
  const up = (e) => {
    const o = origin.current;
    origin.current = null;
    setDrag(null);
    if (!o) return;
    if (!o.moved) { onSelect(o.id); return; }
    const target = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.closest("[data-drop]")).find(Boolean);
    if (target) onDrop(o.id, target.dataset.drop);
  };
  if (!items.length) return null;
  return (
    <div className="inventory" aria-label="Inventory">
      {items.map((id) => (
        <button key={id} className={selected === id ? "on" : ""} aria-pressed={selected === id} aria-label={ITEMS[id].name}
          onPointerDown={(e) => down(e, id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { origin.current = null; setDrag(null); }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(id); } }}>
          {ITEMS[id].icon}
          <span>{ITEMS[id].name}</span>
        </button>
      ))}
      {drag && <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}>{ITEMS[drag.id].icon}</div>}
    </div>
  );
}

function Journal({ entries, onClose }) {
  const [open, setOpen] = useState(entries.length - 1);
  const e = entries[Math.min(open, entries.length - 1)];
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="journal" onClick={(ev) => ev.stopPropagation()} role="dialog" aria-label="Evidence journal">
        <nav>
          <h2>Evidence</h2>
          {entries.map((n, i) => <button key={n.id} aria-pressed={i === open} onClick={() => { setOpen(i); audio.play("soft"); }}>{n.title}</button>)}
        </nav>
        <article>
          {e ? <><h3>{e.title}</h3>{e.body}</> : <p>Nothing recorded yet. Look around.</p>}
          <button className="plain" onClick={onClose}>Close journal</button>
        </article>
      </div>
    </div>
  );
}

function Hints({ hints, shown, onMore, onClose }) {
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="note" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Hints">
        <h3>A quiet word</h3>
        {hints.slice(0, shown).map((h, i) => (
          <p key={h}><b>{["Noticed", "Compare", "Try"][i]}</b>{h}</p>
        ))}
        <div className="row">
          {shown < hints.length && <button className="plain" onClick={onMore}>Ask for more</button>}
          <button className="plain" onClick={onClose}>Back to the room</button>
        </div>
      </div>
    </div>
  );
}

function PauseMenu({ onResume, onRestart, onExit, sandbox }) {
  const [settings, setSettings] = useState(audio.settings);
  const [confirm, setConfirm] = useState(false);
  const change = (patch) => { audio.set(patch); setSettings(audio.settings); };
  return (
    <div className="sheet-back solid">
      <div className="note pause" role="dialog" aria-label="Paused">
        <h3>Paused</h3>
        <label>Music<input type="range" min="0" max="1" step="0.05" value={settings.music} onChange={(e) => change({ music: +e.target.value })} /></label>
        <label>Sound effects<input type="range" min="0" max="1" step="0.05" value={settings.sfx} onChange={(e) => { change({ sfx: +e.target.value }); audio.play("click"); }} /></label>
        <label className="check"><input type="checkbox" checked={settings.muted} onChange={(e) => change({ muted: e.target.checked })} />Mute everything</label>
        <button className="plain main" onClick={onResume}>Continue</button>
        <button className="plain" onClick={toggleFullscreen}>Full screen</button>
        <button className="plain" onClick={() => (confirm ? onRestart() : setConfirm(true))}>{confirm ? "Tap again to erase this level's progress" : "Restart level"}</button>
        <button className="plain" onClick={onExit}>Return to expedition map</button>
        <small>{sandbox ? "Developer test mode: nothing here touches your saved expedition." : "Progress is saved automatically."}</small>
      </div>
    </div>
  );
}

export default function Hud({ chapter, title, objective, entries, fresh, hints, hintCount, onHint, onRestart, onExit, sandbox, demos, onDemo, onPause }) {
  const [panel, setPanel] = useState(null);
  const [muted, setMuted] = useState(audio.settings.muted);
  const [seen, setSeen] = useState(0);
  const open = (p) => {
    audio.play("soft");
    setPanel(p);
    onPause?.(p === "pause");
    if (p === "journal") setSeen(fresh);
  };
  useEffect(() => {
    const key = (e) => {
      if (e.key !== "Escape") return;
      onPause?.(!panel);
      setPanel(panel ? null : "pause");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onPause, panel]);
  const close = () => open(null);
  return (
    <>
      <div className="hud-title">
        <small>{chapter} · {title}</small>
        <p key={objective}>{objective}</p>
      </div>
      <div className="hud-buttons">
        <button className="icon-btn" onClick={() => open("journal")} aria-label="Evidence journal"><BookOpen size={20} />{fresh > seen && <i />}</button>
        <button className="icon-btn" onClick={() => { if (!hintCount) onHint(1); open("hint"); }} aria-label="Hint"><Lightbulb size={20} /></button>
        <button className="icon-btn" onClick={() => { audio.set({ muted: !muted }); setMuted(!muted); }} aria-label={muted ? "Unmute" : "Mute"}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
        <button className="icon-btn wide-only" onClick={toggleFullscreen} aria-label="Full screen"><Maximize size={20} /></button>
        <button className="icon-btn" onClick={() => open("pause")} aria-label="Pause"><Pause size={20} /></button>
      </div>
      {sandbox && demos && (
        <details className="demo">
          <summary>Demo jumps</summary>
          {demos.map((d) => <button key={d.label} onClick={(e) => { e.currentTarget.closest("details").open = false; onDemo(d); }}>{d.label}</button>)}
        </details>
      )}
      {panel === "journal" && <Journal entries={entries} onClose={close} />}
      {panel === "hint" && <Hints hints={hints} shown={Math.max(1, hintCount)} onMore={() => onHint(Math.min(3, Math.max(1, hintCount) + 1))} onClose={close} />}
      {panel === "pause" && <PauseMenu onResume={close} onRestart={() => { setPanel(null); onPause?.(false); onRestart(); }} onExit={onExit} sandbox={sandbox} />}
    </>
  );
}
