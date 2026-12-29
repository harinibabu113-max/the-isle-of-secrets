import { useCallback, useEffect, useRef } from "react";
const DIALOGUE_AUTO_MS = 5500;

export function Chapter({ hero, img, onEnter, onBack }) {
  return <div className="l7-full l7-chapter">
    <small>Chapter VII</small><h1>The Reunion</h1>
    <p>The torn map from the recording room leads to a building where the lights are still on.</p>
    <span className="l7-face"><img src={img} alt={hero} /></span><b>{hero}</b>
    <button onClick={onEnter}>Step inside</button>
    <button className="l7-secondary" onClick={onBack}>Back to the map</button>
  </div>;
}

export function Talk({ hero, heroImg, liamImg, story, line, onNext }) {
  const { who, text } = story[line];
  const nextRef = useRef(onNext);
  const timerRef = useRef(null);
  const tokenRef = useRef(0);

  useEffect(() => { nextRef.current = onNext; }, [onNext]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Auto-advance after 5.5s, stopping on the final line so it waits for manual click.
  useEffect(() => {
    clearTimer();
    if (line >= story.length - 1) return undefined;
    const myToken = ++tokenRef.current;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (tokenRef.current !== myToken) return;
      tokenRef.current += 1;
      nextRef.current();
    }, DIALOGUE_AUTO_MS);
    return clearTimer;
  }, [line, story.length, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const handleNext = () => {
    clearTimer();
    tokenRef.current += 1;
    nextRef.current();
  };

  return <div className="l7-full l7-scene">
    <button className="l7-bubble" onClick={handleNext}>
      <span className="l7-face"><img src={who === "Liam" ? liamImg : heroImg} alt="" /></span>
      <span><b>{who}</b><br />{text}</span><i>▸</i>
    </button>
    <div className={"l7-actor hero" + (who === hero ? " talking" : "")}><img src={heroImg} alt={hero} /></div>
    {line >= 2 && <div className={"l7-actor liam" + (who === "Liam" ? " talking" : "")}><img src={liamImg} alt="Liam" /></div>}
  </div>;
}
