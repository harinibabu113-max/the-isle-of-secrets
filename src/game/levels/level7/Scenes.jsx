import { useEffect, useRef } from "react";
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
  const next = useRef(onNext);
  next.current = onNext;
  /* moves on by itself after 5 seconds; a click restarts the count for the next line */
  useEffect(() => { const t = setTimeout(() => next.current(), 5000); return () => clearTimeout(t); }, [line]);
  return <div className="l7-full l7-scene">
    <button className="l7-bubble" onClick={onNext}>
      <span className="l7-face"><img src={who === "Liam" ? liamImg : heroImg} alt="" /></span>
      <span><b>{who}</b><br />{text}</span><i>▸</i>
    </button>
    <div className={"l7-actor hero" + (who === hero ? " talking" : "")}><img src={heroImg} alt={hero} /></div>
    {line >= 2 && <div className={"l7-actor liam" + (who === "Liam" ? " talking" : "")}><img src={liamImg} alt="Liam" /></div>}
  </div>;
}
