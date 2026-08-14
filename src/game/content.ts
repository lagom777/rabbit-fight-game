import type { EnemyKind, UpgradeDef, UpgradeId } from "./types";

export const WORLD = 3200;
export const TILE = 512;
export const WIN_TIME = 600;
export const BOSS_TIME = 300;
export const FIXED_DT = 1 / 60;

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  damage: { id: "damage", title: "달빛 칼날", body: "투사체 공격력 증가", max: 6 },
  firerate: { id: "firerate", title: "빠른 숨결", body: "공격 속도 증가", max: 6 },
  speed: { id: "speed", title: "밤안개 걸음", body: "이동 속도 증가", max: 5 },
  maxhp: { id: "maxhp", title: "두꺼운 털", body: "최대 체력과 회복", max: 5 },
  magnet: { id: "magnet", title: "달의 인력", body: "조각 흡인 범위 증가", max: 5 },
  multishot: { id: "multishot", title: "흩뿌리는 떡", body: "추가 투사체", max: 4 },
  pierce: { id: "pierce", title: "관통하는 빛", body: "투사체가 적을 통과", max: 4 },
  orbit: { id: "orbit", title: "떠도는 등롱", body: "주변을 도는 등불", max: 4 },
  nova: { id: "nova", title: "보름 파동", body: "주기적인 범위 폭발", max: 4 },
  regen: { id: "regen", title: "달빛 이슬", body: "천천히 체력 회복", max: 4 },
  armor: { id: "armor", title: "볏짚 갑옷", body: "받는 피해 감소", max: 4 },
  xp: { id: "xp", title: "욕심쟁이", body: "경험치 획득량 증가", max: 4 },
  area: { id: "area", title: "큰 달떡", body: "투사체와 파동 크기", max: 4 },
};

export const UPGRADE_POOL = Object.keys(UPGRADES) as UpgradeId[];

export type EnemyDef = {
  kind: EnemyKind;
  hp: number;
  speed: number;
  radius: number;
  touch: number;
  xp: number;
  sheet: "dokkaebi" | "ghost" | "fox" | "boss";
  draw: number;
};

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  dokkaebi: { kind: "dokkaebi", hp: 14, speed: 68, radius: 16, touch: 8, xp: 4, sheet: "dokkaebi", draw: 46 },
  ghost: { kind: "ghost", hp: 8, speed: 96, radius: 14, touch: 6, xp: 3, sheet: "ghost", draw: 42 },
  fox: { kind: "fox", hp: 18, speed: 124, radius: 15, touch: 9, xp: 6, sheet: "fox", draw: 44 },
  elite: { kind: "elite", hp: 70, speed: 76, radius: 22, touch: 14, xp: 18, sheet: "dokkaebi", draw: 68 },
  boss: { kind: "boss", hp: 1400, speed: 52, radius: 38, touch: 22, xp: 80, sheet: "boss", draw: 118 },
};

export type PropKind = "rock" | "lantern" | "stump" | "bush";

export const PROP_DEFS: Record<PropKind, { r: number; drawW: number; drawH: number }> = {
  rock: { r: 28, drawW: 72, drawH: 64 },
  lantern: { r: 16, drawW: 42, drawH: 68 },
  stump: { r: 26, drawW: 70, drawH: 62 },
  bush: { r: 30, drawW: 78, drawH: 70 },
};

export function xpToNext(level: number) {
  return Math.round(8 + level * 6 + level * level * 1.15);
}

export function spawnBudget(time: number) {
  const t = Math.max(0, time);
  const interval = Math.max(0.14, 1.05 - t / 380);
  const burst = 1 + Math.floor(t / 42) + (t > 240 ? 1 : 0) + (t > 420 ? 2 : 0);
  return { interval, burst: Math.min(8, burst) };
}

export function pickKinds(time: number, rng: () => number): EnemyKind[] {
  const pool: EnemyKind[] = ["dokkaebi"];
  if (time > 45) pool.push("ghost");
  if (time > 110) pool.push("fox");
  if (time > 200 && rng() < 0.12) return ["elite"];
  if (time > 360 && rng() < 0.18) return ["elite"];
  return [pool[Math.floor(rng() * pool.length)] ?? "dokkaebi"];
}
