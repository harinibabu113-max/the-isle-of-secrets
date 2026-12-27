import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Subtitles,
} from "lucide-react";

function formatTime(sec) {
  const safe = Number.isFinite(sec) ? Math.max(0, sec) : 0;
  const mins = Math.floor(safe / 60);
  const rem = Math.floor(safe % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export default function AudioPlayer({
  src,
  title,
  cues = [],
  durationSec = 0,
  compact = false,
}) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [metaDuration, setMetaDuration] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [muted, setMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [audioError, setAudioError] = useState("");

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
    el.muted = muted;
  }, [volume, muted]);

  const activeCue =
    cues.find((c) => currentTime >= c.start && currentTime < c.end) || null;

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError("");
    if (el.paused) {
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setAudioError("Audio playback was blocked by the browser. Try clicking Play again.");
      }
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const handleReplay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError("");
    el.currentTime = 0;
    setCurrentTime(0);
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setAudioError("Audio playback was blocked by the browser.");
    }
  };

  const total = durationSec || metaDuration;
  const progressPct = total > 0 ? Math.min(100, (currentTime / total) * 100) : 0;

  return (
    <div className={`l6-player${compact ? " is-compact" : ""}`}>
      <audio
        ref={audioRef}
        src={src || undefined}
        preload="metadata"
        onLoadStart={() => {
          setPlaying(false);
          setCurrentTime(0);
          setAudioError("");
          setMetaDuration(0);
        }}
        onLoadedMetadata={(e) => setMetaDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      <div className="l6-player-row">
        <div className="l6-player-transport">
          <button
            type="button"
            className="l6-icon-btn l6-play-btn"
            onClick={handleTogglePlay}
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
            disabled={!src}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            className="l6-icon-btn"
            onClick={handleReplay}
            aria-label={`Replay ${title}`}
            disabled={!src}
            title="Replay"
          >
            <RotateCcw size={14} aria-hidden="true" />
            {!compact && <span>Replay</span>}
          </button>
        </div>

        <div className="l6-player-meter" aria-label={`Playback position for ${title}`}>
          <div className="l6-progress-track">
            <div className="l6-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="l6-player-time l6-mono">
            {formatTime(currentTime)} / {formatTime(total)}
          </span>
        </div>

        <div className="l6-player-aux">
          <button
            type="button"
            className={`l6-icon-btn${muted ? " is-active" : ""}`}
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? `Unmute ${title}` : `Mute ${title}`}
            aria-pressed={muted}
            title={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
          </button>
          <input
            type="range"
            className="l6-volume-slider"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={(e) => {
              const next = parseFloat(e.target.value);
              setVolume(next);
              if (next > 0 && muted) setMuted(false);
            }}
            aria-label={`Volume for ${title}`}
          />
          <button
            type="button"
            className={`l6-icon-btn${showCaptions ? " is-active" : ""}`}
            onClick={() => setShowCaptions((c) => !c)}
            aria-label={`${showCaptions ? "Hide" : "Show"} captions for ${title}`}
            aria-pressed={showCaptions}
            title="Toggle captions"
          >
            <Subtitles size={15} aria-hidden="true" />
            {!compact && <span>CC</span>}
          </button>
        </div>
      </div>

      {audioError && (
        <p className="l6-player-error" role="alert">
          {audioError}
        </p>
      )}

      {showCaptions && cues.length > 0 && (
        <div className="l6-captions" aria-live="polite">
          {activeCue ? (
            <p className="l6-caption-active">
              <span className="l6-caption-num">Line {activeCue.num}</span>{" "}
              “{activeCue.text}”
            </p>
          ) : (
            <ul className="l6-caption-list">
              {cues.map((cue) => (
                <li key={`${cue.num}-${cue.start}`}>
                  <span className="l6-caption-num">#{cue.num}</span> “{cue.text}”
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
