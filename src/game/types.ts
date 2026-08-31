export type Screen = "boot" | "title" | "playing" | "levelup" | "paused" | "over" | "won";

export type EnemyKind = "dokkaebi" | "ghost" | "fox" | "elite" | "boss";

export type UpgradeId =
  | "damage"
  | "firerate"
  | "speed"
  | "maxhp"
  | "magnet"
  | "multishot"
  | "pierce"
  | "orbit"
  | "nova"
  | "regen"
  | "armor"
  | "xp"
  | "area";

export type UpgradeDef = {
  id: UpgradeId;
  title: string;
  body: string;
  max: number;
};

export type HudSnapshot = {
  screen: Screen;
  hp: number;
  maxHp: number;
  xp: number;
  xpNext: number;
  level: number;
  time: number;
  kills: number;
  choices: UpgradeDef[];
  muted: boolean;
  shake: boolean;
  bestTime: number;
  bestKills: number;
  lastTime: number;
  lastKills: number;
  lastLevel: number;
};

export type ControlsProbe = {
  getYaw: () => number;
  getSpeed: () => number;
  getPos: () => { x: number; y: number };
  setKeys: (codes: string[]) => void;
  setSteer?: (v: number) => void;
};

declare global {
  interface Window {
    __controlsTest?: ControlsProbe;
  }
}
