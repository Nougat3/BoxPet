import moves from "../../../content/mb/moves.json";
import parts from "../../../content/mb/parts.json";
import prefabs from "../../../content/mb/prefabs.json";
import quests from "../../../content/mb/quests.json";
import species from "../../../content/mb/species.json";
import world1 from "../../../content/mb/world1.json";
import type { PartDef, PrefabDef } from "./build";
import type { QuestDef } from "./quests";
import type { MoveDef, SpeciesDef } from "./types";
import { loadWorld, type WorldDef } from "./world";

function byId<T extends { id: string }>(list: T[]): Record<string, T> {
  return Object.fromEntries(list.map((x) => [x.id, x]));
}

export const SPECIES = byId(species as unknown as SpeciesDef[]);
export const SPECIES_LIST = species as unknown as SpeciesDef[];
export const MOVES = byId(moves as unknown as MoveDef[]);
export const PARTS = byId(parts as unknown as PartDef[]);
export const PART_LIST = parts as unknown as PartDef[];
export const PREFABS = byId(prefabs as unknown as PrefabDef[]);
export const PREFAB_LIST = prefabs as unknown as PrefabDef[];
export const QUESTS = quests as unknown as QuestDef[];
export const WORLD = loadWorld(world1 as unknown as WorldDef, PARTS, PREFABS);

export const STARTERS = ["boksikoira", "lehtinorsu", "roiskuri"] as const;
export const STAGE_NAMES = ["Pikkuinen", "Kasvaja", "Loisto"] as const;

export const LINES = [...new Set(SPECIES_LIST.map((s) => s.line))];
