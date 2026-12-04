import { DEFAULT_TRAINER_OUTFIT } from "./content";
import { START_COINS, START_INVENTORY } from "./economy";
import { decayOffline } from "./needs";
import { createPet } from "./progression";
import type { Content, Pet, TrainerLook, TrainerOutfit } from "./types";

export type SavedEntity = { id: string; type: string; x: number; y: number; level?: number; surprise?: boolean };

export type SaveV3 = {
  version: 3;
  trainer: { name: string; look: TrainerLook; outfit: TrainerOutfit } | null;
  coins: number;
  pets: Pet[];
  team: string[];
  inventory: Record<string, number>;
  moveCards: string[];
  cosmetics: string[];
  badges: string[];
  defeated: string[];
  openedChests: string[];
  clearedObstacles: string[];
  seen: string[];
  caught: string[];
  currentArea: string;
  entities: SavedEntity[];
  fountain: number;
  lastSeen: number;
  lastDailyCare: string;
  muted: boolean;
};

export const TRAINER_PRESETS: TrainerLook[] = [
  { skin: "#F6D2B5", hair: "short", hairColor: "#6B4226" },
  { skin: "#E0A97E", hair: "long", hairColor: "#3B2F4A" },
  { skin: "#8D5A3B", hair: "curly", hairColor: "#2A1E1A" },
  { skin: "#F1C7A5", hair: "bun", hairColor: "#E9B97E" },
  { skin: "#C68C5E", hair: "spiky", hairColor: "#FF7F66" },
  { skin: "#F6D2B5", hair: "long", hairColor: "#C9763A" },
];

export function emptySave(entities: SavedEntity[]): SaveV3 {
  return {
    version: 3,
    trainer: null,
    coins: START_COINS,
    pets: [],
    team: [],
    inventory: { ...START_INVENTORY },
    moveCards: [],
    cosmetics: Object.values(DEFAULT_TRAINER_OUTFIT),
    badges: [],
    defeated: [],
    openedChests: [],
    clearedObstacles: [],
    seen: [],
    caught: [],
    currentArea: "a1",
    entities,
    fountain: 0,
    lastSeen: Date.now(),
    lastDailyCare: "",
    muted: false,
  };
}

export function startGame(
  content: Content,
  base: SaveV3,
  trainer: { name: string; look: TrainerLook },
  starter: string,
  now: number,
): SaveV3 {
  const pet = createPet(content, starter, 3, `p${now}`, "", now);
  return {
    ...base,
    trainer: { ...trainer, outfit: { ...DEFAULT_TRAINER_OUTFIT } },
    pets: [pet],
    team: [pet.uid],
    seen: [starter],
    caught: [starter],
    lastSeen: now,
  };
}

const LEGACY_STARTER: Record<string, string> = {
  "kipina-kettu": "kipinakettu",
  "lehti-pollo": "lehtipollo",
  "nappi-hiiri": "nappihiiri",
};

type V2 = {
  robotId?: string | null;
  energy?: number;
  pendingEnergy?: number;
  buttons?: number;
  entities?: SavedEntity[];
  muted?: boolean;
};

/** Converts a v0.4 village save: the robot becomes a level-3 starter and 💎/🔘 turn into coins. */
export function migrateV2(content: Content, v2: V2, defaults: SavedEntity[], now: number): SaveV3 | null {
  const starter = v2.robotId ? LEGACY_STARTER[v2.robotId] : undefined;
  if (!starter) return null;
  const base = emptySave(v2.entities?.length ? v2.entities : defaults);
  const save = startGame(content, base, { name: "Seikkailija", look: TRAINER_PRESETS[0] }, starter, now);
  const legacyCoins = ((v2.energy ?? 0) + (v2.pendingEnergy ?? 0)) * 3 + (v2.buttons ?? 0) * 2;
  return { ...save, coins: save.coins + legacyCoins, muted: Boolean(v2.muted) };
}

export function applyOfflineDecay(save: SaveV3, now: number): SaveV3 {
  const away = now - save.lastSeen;
  if (away < 60_000) return { ...save, lastSeen: now };
  return {
    ...save,
    pets: save.pets.map((p) => ({ ...p, needs: decayOffline(p.needs, away) })),
    lastSeen: now,
  };
}
