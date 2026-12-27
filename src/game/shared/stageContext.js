import { createContext } from "react";
export const StageContext = createContext({ scale: 1, toScene: () => ({ x: 0, y: 0 }) });
