const KEY = "isle-of-secrets:save";
export const newGame = () => ({ version: 1, hero: null, introDone: false, completed: [], unlocked: [1] });
export function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.version === 1 && s.hero ? s : null;
  } catch { return null; }
}
export function saveGame(game) {
  try { localStorage.setItem(KEY, JSON.stringify(game)); return true; } catch { return false; }
}
export function completeLevel(game, id) {
  if (!game.unlocked.includes(id)) return game;
  const completed = [...new Set([...game.completed, id])];
  const unlocked = id < 8 ? [...new Set([...game.unlocked, id + 1])] : game.unlocked;
  return { ...game, completed, unlocked };
}

const levelKey = (id) => `${KEY}:level${id}`;
export function loadLevel(id, hero) {
  try {
    const s = JSON.parse(localStorage.getItem(levelKey(id)));
    return s && s.v === 1 && s.hero === hero ? s : null;
  } catch { return null; }
}
export function saveLevel(id, state) {
  try { localStorage.setItem(levelKey(id), JSON.stringify(state)); return true; } catch { return false; }
}
export function clearLevel(id) {
  try { localStorage.removeItem(levelKey(id)); } catch { /* storage blocked */ }
}
