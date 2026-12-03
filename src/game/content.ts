import buildingsJson from "../../content/village/buildings.json";
import decorJson from "../../content/village/decor.json";
import villageJson from "../../content/village/village_layout.json";
import forestJson from "../../content/village/forest_layout.json";
import type {
  BuildingDef,
  BuildingType,
  DecorDef,
  DecorType,
  ForestStation,
  PathSegment,
  Tile,
  VillageEntity,
} from "./types";

export const BUILDINGS = buildingsJson as Record<BuildingType, BuildingDef>;
export const DECOR = decorJson as Record<DecorType, DecorDef>;

export const GRID = { w: 20, h: 20 };

type LayoutJson = {
  grid: [number, number];
  robotStart: [number, number];
  paths: PathSegment[];
};

function expandPaths(segments: PathSegment[]): Tile[] {
  const tiles: Tile[] = [];
  const seen = new Set<string>();
  for (const seg of segments) {
    const [x0, y0] = seg.from;
    const [x1, y1] = seg.to;
    const dx = Math.sign(x1 - x0);
    const dy = Math.sign(y1 - y0);
    let x = x0;
    let y = y0;
    for (;;) {
      const key = `${x},${y}`;
      if (!seen.has(key)) {
        seen.add(key);
        tiles.push({ x, y });
      }
      if (x === x1 && y === y1) break;
      if (x !== x1) x += dx;
      else y += dy;
    }
  }
  return tiles;
}

const village = villageJson as LayoutJson & { entities: VillageEntity[] };
const forest = forestJson as LayoutJson & {
  portal: { id: string; x: number; y: number };
  stations: ForestStation[];
  decor: VillageEntity[];
};

export const VILLAGE_DEFAULT_ENTITIES: VillageEntity[] = village.entities;
export const VILLAGE_PATHS = expandPaths(village.paths);
export const VILLAGE_START: Tile = { x: village.robotStart[0], y: village.robotStart[1] };

export const FOREST_PATHS = expandPaths(forest.paths);
export const FOREST_START: Tile = { x: forest.robotStart[0], y: forest.robotStart[1] };
export const FOREST_PORTAL = forest.portal;
export const FOREST_STATIONS = forest.stations;
export const FOREST_DECOR = forest.decor;

export function isBuildingType(type: string): type is BuildingType {
  return type in BUILDINGS;
}

export function footprintOf(type: BuildingType | DecorType): [number, number] {
  if (isBuildingType(type)) return BUILDINGS[type].footprint;
  return [1, 1];
}

export function isWalkableType(type: BuildingType | DecorType): boolean {
  if (isBuildingType(type)) return false;
  return DECOR[type].walkable;
}

export const STATION_FOOTPRINT: [number, number] = [3, 3];
export const PORTAL_FOOTPRINT: [number, number] = [3, 3];
