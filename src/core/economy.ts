export const START_COINS = 150;
export const START_INVENTORY: Record<string, number> = { capsule: 6, repair_kit: 2, apple: 3 };
export const FOUNTAIN_CUT = 0.15;
export const DAILY_CARE_BONUS = 20;
export const NEW_SPECIES_BONUS = 25;
export const MASTER_REMATCH_FACTOR = 0.25;

export function wildCoins(level: number) {
  return Math.round(8 + level * 1.5);
}

export function battleXp(foeLevel: number, kind: "wild" | "trainer" | "master") {
  const mult = kind === "master" ? 1.6 : kind === "trainer" ? 1.25 : 1;
  return Math.round((10 + foeLevel * 6) * mult);
}

export function dayKey(now: number) {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
