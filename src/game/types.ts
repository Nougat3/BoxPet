export type SceneId = "village" | "forest";

export type BuildingType =
  | "minibox_house"
  | "robot_stable"
  | "dress_shop"
  | "museum"
  | "portal"
  | "energy_well";

export type DecorType =
  | "tree_round"
  | "pine"
  | "flowerbed"
  | "fence"
  | "lamp"
  | "bench"
  | "mushroom"
  | "rock"
  | "bush"
  | "balloon";

export type BuildingAction = "none" | "care" | "dress" | "collection" | "travel" | "collect";

export type BuildingLevel = { cost: number; unlocks: string };

export type BuildingDef = {
  name: string;
  emoji: string;
  description: string;
  footprint: [number, number];
  action: BuildingAction;
  levels: BuildingLevel[];
};

export type DecorDef = {
  name: string;
  emoji: string;
  cost: number;
  minHouseLevel: number;
  walkable: boolean;
};

export type VillageEntity = {
  id: string;
  type: BuildingType | DecorType;
  x: number;
  y: number;
  level?: number;
  surprise?: boolean;
};

export type PathSegment = { from: [number, number]; to: [number, number] };

export type StationModel = "bridge" | "icecave" | "seasontree";

export type ForestStation = {
  nodeId: string;
  model: StationModel;
  x: number;
  y: number;
  front: [number, number];
};

export type Tile = { x: number; y: number };

export type ArriveAction =
  | { kind: "openBuilding"; entityId: string }
  | { kind: "openStation"; nodeId: string }
  | { kind: "goHome" };

export type Modal =
  | { kind: "care" }
  | { kind: "dress" }
  | { kind: "collection" }
  | { kind: "challenge"; nodeId: string; replay: boolean }
  | { kind: "reward"; label: string | null; energy: number; buttons: number }
  | { kind: "replayPrompt"; nodeId: string };

export type FxKind = "confetti" | "dust" | "sparkle" | "text";

export type Fx = {
  id: number;
  kind: FxKind;
  pos: [number, number, number];
  text?: string;
};

export type Placing = {
  type: DecorType | BuildingType;
  fromId?: string;
  tile: Tile;
};
