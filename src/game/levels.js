// Dynamic level registry for all 8 expedition locations.
// Uses Vite's import.meta.glob to detect implemented level components without
// assuming every level folder exists yet.

export const LEVEL_NOT_CREATED_MESSAGE =
  "The puzzles for this level have not been created yet. Please explore another unlocked location.";

export const LEVELS = [
  { id: 1, title: "The Treasure Hunt Begins", folder: "level1" },
  { id: 2, title: "The First Disappearance", folder: "level2" },
  { id: 3, title: "The Abandoned Laboratory", folder: "level3" },
  { id: 4, title: "The Communication Centre", folder: "level4" },
  { id: 5, title: "The Restricted Territory", folder: "level5" },
  { id: 6, title: "The Recording Room", folder: "level6" },
  { id: 7, title: "The Reunion", folder: "level7" },
  { id: 8, title: "The Final Expedition", folder: "level8" },
];

const INDEX_MODULES = import.meta.glob("./levels/*/index.{jsx,js,tsx,ts}", {
  eager: true,
});

const NAMED_MODULES = import.meta.glob("./levels/*/Level*.{jsx,js,tsx,ts}", {
  eager: true,
});

function isReactComponent(candidate) {
  if (typeof candidate === "function") return true;
  if (candidate && typeof candidate === "object" && "$$typeof" in candidate) {
    return true;
  }
  return false;
}

function findModuleForLevel(levelId) {
  const indexPattern = new RegExp(
    `^\\./levels/level${levelId}/index\\.(jsx|js|tsx|ts)$`,
    "i"
  );
  for (const [path, mod] of Object.entries(INDEX_MODULES)) {
    if (indexPattern.test(path)) {
      return { path, mod };
    }
  }

  const namedPattern = new RegExp(
    `^\\./levels/level${levelId}/level${levelId}\\.(jsx|js|tsx|ts)$`,
    "i"
  );
  for (const [path, mod] of Object.entries(NAMED_MODULES)) {
    if (namedPattern.test(path)) {
      return { path, mod };
    }
  }

  return null;
}

export const LEVEL_REGISTRY = Object.fromEntries(
  LEVELS.map((meta) => {
    const match = findModuleForLevel(meta.id);
    const component = match?.mod?.default ?? null;
    const available = isReactComponent(component);

    return [
      meta.id,
      {
        ...meta,
        path: match?.path ?? null,
        component: available ? component : null,
        available,
      },
    ];
  })
);

export function getLevelEntry(levelId) {
  return LEVEL_REGISTRY[levelId] ?? null;
}

export function hasLevelComponent(levelId) {
  const entry = getLevelEntry(levelId);
  return Boolean(entry?.available && entry.component);
}

export function getAvailableLevelIds() {
  return LEVELS.filter((l) => hasLevelComponent(l.id)).map((l) => l.id);
}
