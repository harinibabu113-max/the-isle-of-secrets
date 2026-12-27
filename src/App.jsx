import { useEffect, useState } from "react";
import IsleOfSecrets from "./game/landing/IsleOfSecrets.jsx";
import DevLevel from "./game/levels/DevLevel.jsx";


const devLevel = () => {
  const match = /^#level([34])$/.exec(window.location.hash);
  return match ? Number(match[1]) : null;
};

export default function App() {
  const [dev, setDev] = useState(devLevel);
  useEffect(() => {
    const on = () => setDev(devLevel());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return dev ? <DevLevel key={dev} id={dev} /> : <IsleOfSecrets />;
}
