export type SceneId = "village" | "area" | "battle" | "care";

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

export type BuildingAction = "wardrobe" | "pethome" | "shop" | "dex" | "worldmap" | "collect";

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

export type Tile = { x: number; y: number };

export type ArriveAction =
  | { kind: "openBuilding"; entityId: string }
  | { kind: "talk"; trainerId: string }
  | { kind: "chest"; chestId: string }
  | { kind: "obstacle" }
  | { kind: "shop" }
  | { kind: "home" }
  | { kind: "gate" }
  | { kind: "legend" }
  | { kind: "wild"; wildId: string }
  | { kind: "pet"; uid: string };

export type ShopTab = "items" | "moves" | "trainer" | "pet";

export type Modal =
  | { kind: "wardrobe" }
  | { kind: "team" }
  | { kind: "pet"; uid: string }
  | { kind: "shop"; tab: ShopTab }
  | { kind: "dex" }
  | { kind: "worldmap" }
  | { kind: "dialog"; trainerId: string; spotted: boolean }
  | { kind: "loot"; title: string; coins: number; item?: string; cosmetic?: string }
  | { kind: "results" }
  | { kind: "evolve"; uid: string }
  | { kind: "info"; title: string; text: string; emoji: string };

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

export type WildOnMap = { id: string; species: string; level: number; tile: Tile };
