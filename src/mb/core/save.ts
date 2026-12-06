import type { PartRow } from "./build";
import type { FtueStep } from "./ftue";
import type { Pet } from "./types";

export type AvatarLook = { skin: string; hair: string; shirt: string; pack: string; hairStyle: "short" | "long" | "bun" | "spiky" };

export type ParentSettings = {
  muted: boolean;
  voice: boolean;
  /** Daily limit in minutes; 0 = no limit. */
  limit: number;
};

export type Telemetry = {
  startedAt: number;
  ftueTimes: Partial<Record<FtueStep, number>>;
  sessions: number;
  playMs: number;
  builds: number;
  removes: number;
  failedPlacements: Record<string, number>;
  battles: number;
  throws: number;
};

export type MbSave = {
  version: 1;
  /** Imagination-first sandbox: free cubes, no story gate, no battles required. */
  creative: boolean;
  avatar: AvatarLook | null;
  ftue: FtueStep;
  cubes: number;
  coins: number;
  pets: Pet[];
  team: string[];
  parts: PartRow[];
  sites: string[];
  claimed: string[];
  unlocked: string[];
  badges: string[];
  items: Record<string, number>;
  ownedCosmetics: string[];
  fields: Record<string, number>;
  nests: Record<string, string>;
  beaconLitAt: number | null;
  collectedCubes: Record<string, number>;
  openedChests: string[];
  seen: string[];
  caughtSpecies: string[];
  stats: { caught: number; harvests: number; feeds: number; wins: number };
  settings: ParentSettings;
  playDay: { day: string; ms: number };
  telemetry: Telemetry;
};

export const START_CUBES = 30;
export const START_COINS = 20;
export const CREATIVE_CUBES = 9999;

export function emptySave(now: number): MbSave {
  return {
    version: 1,
    creative: false,
    avatar: null,
    ftue: "avatar",
    cubes: START_CUBES,
    coins: START_COINS,
    pets: [],
    team: [],
    parts: [],
    sites: [],
    claimed: [],
    unlocked: [],
    badges: [],
    items: { omena: 3, herkku: 3 },
    ownedCosmetics: [],
    fields: {},
    nests: {},
    beaconLitAt: null,
    collectedCubes: {},
    openedChests: [],
    seen: [],
    caughtSpecies: [],
    stats: { caught: 0, harvests: 0, feeds: 0, wins: 0 },
    settings: { muted: false, voice: true, limit: 0 },
    playDay: { day: "", ms: 0 },
    telemetry: {
      startedAt: now,
      ftueTimes: {},
      sessions: 0,
      playMs: 0,
      builds: 0,
      removes: 0,
      failedPlacements: {},
      battles: 0,
      throws: 0,
    },
  };
}

export const ITEMS: Record<string, { name: string; emoji: string; price: number; text: string }> = {
  omena: { name: "Omena", emoji: "🍎", price: 5, text: "Ruokaa kaverille" },
  herkku: { name: "Herkkukeksi", emoji: "🍪", price: 8, text: "Rauhoittaa villin kaverin" },
};

export const CUBE_PACK = { cubes: 10, price: 25 };

export const PET_COSMETICS_FOR_SALE: { id: string; price: number }[] = [
  { id: "rusetti", price: 20 },
  { id: "huivi", price: 25 },
  { id: "kello", price: 30 },
  { id: "pikkuhattu", price: 40 },
  { id: "solmuke", price: 35 },
  { id: "kukkaseppele", price: 50 },
  { id: "petreppu", price: 60 },
  { id: "petviitta", price: 70 },
  { id: "petsiivet", price: 120 },
];

export function dayKey(now: number) {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Old v0.5 save shape, only the parts needed to bring friends along. */
type LegacyPet = { species: string; nickname: string; level: number; friendship?: number };
type LegacySave = { pets?: LegacyPet[] };

const LEGACY_LINE: Record<string, string> = { kipina: "kipinapupu", lehti: "lehtinorsu", kide: "roiskuri", nappi: "boksikoira" };

/**
 * Maps v0.5 friends onto the new lines by their old type and evolution stage.
 * `legacyInfo` resolves an old species to its type and stage (1–3).
 */
export function legacyFriends(
  raw: LegacySave | null,
  legacyInfo: (species: string) => { type: string; stage: number } | null,
  lineStages: Record<string, string[]>,
): { species: string; nickname: string; level: number; friendship: number }[] {
  if (!raw?.pets) return [];
  return raw.pets.flatMap((p) => {
    const info = legacyInfo(p.species);
    const line = info ? LEGACY_LINE[info.type] : undefined;
    const stages = line ? lineStages[line] : undefined;
    if (!info || !stages) return [];
    const species = stages[Math.min(stages.length, Math.max(1, info.stage)) - 1];
    return [{ species, nickname: p.nickname, level: Math.max(1, Math.min(30, p.level)), friendship: p.friendship ?? 0 }];
  });
}
