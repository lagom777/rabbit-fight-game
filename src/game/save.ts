const KEY = "moonhare-v1";

export type SaveData = {
  version: 1;
  bestTime: number;
  bestKills: number;
  lastTime: number;
  lastKills: number;
  lastLevel: number;
  muted: boolean;
  shake: boolean;
};

const empty: SaveData = {
  version: 1,
  bestTime: 0,
  bestKills: 0,
  lastTime: 0,
  lastKills: 0,
  lastLevel: 1,
  muted: false,
  shake: true,
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...empty,
      ...parsed,
      version: 1,
      muted: parsed.muted ?? false,
      shake: parsed.shake !== false,
    };
  } catch {
    return { ...empty };
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* ignore quota */
  }
}

export function recordRun(time: number, kills: number, level: number, muted: boolean) {
  const prev = loadSave();
  const next: SaveData = {
    version: 1,
    bestTime: Math.max(prev.bestTime, time),
    bestKills: Math.max(prev.bestKills, kills),
    lastTime: time,
    lastKills: kills,
    lastLevel: level,
    muted,
    shake: prev.shake !== false,
  };
  writeSave(next);
  return next;
}
