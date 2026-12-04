import buildingsJson from "../../content/village/buildings.json";
import decorJson from "../../content/village/decor.json";
import villageJson from "../../content/village/village_layout.json";
import { expandSegments } from "@/core/world";
import type { BuildingDef, BuildingType, DecorDef, DecorType, PathSegment, Tile, VillageEntity } from "./types";

export const BUILDINGS = buildingsJson as Record<BuildingType, BuildingDef>;
export const DECOR = decorJson as Record<DecorType, DecorDef>;

const village = villageJson as {
  grid: [number, number];
  robotStart: [number, number];
  paths: PathSegment[];
  entities: VillageEntity[];
};

export const VILLAGE_DEFAULT_ENTITIES: VillageEntity[] = village.entities;
export const VILLAGE_PATHS: Tile[] = expandSegments(village.paths).map(([x, y]) => ({ x, y }));
export const VILLAGE_START: Tile = { x: village.robotStart[0], y: village.robotStart[1] };

export function isBuildingType(type: string): type is BuildingType {
  return type in BUILDINGS;
}

export function footprintOf(type: BuildingType | DecorType): [number, number] {
  if (isBuildingType(type)) return BUILDINGS[type].footprint;
  return [1, 1];
}
