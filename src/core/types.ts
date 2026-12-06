export type ElementType = "kipina" | "lehti" | "kide" | "nappi";
export type Rarity = "common" | "uncommon" | "rare" | "legend";
export type StageStat = "atk" | "def" | "spd";

export type Stats = { hp: number; atk: number; def: number; spd: number };

export type MoveEffect =
  | { kind: "heal"; pct: number }
  | { kind: "buff"; stat: StageStat; stages: number }
  | { kind: "debuff"; stat: StageStat; stages: number };

export type MoveCategory = "attack" | "support" | "super";

export type MoveDef = {
  id: string;
  name: string;
  type: ElementType;
  category: MoveCategory;
  power?: number;
  effect?: MoveEffect;
  uses?: number;
  card?: { price: number; badges: number };
};

export type PetBody = "round" | "bean" | "long" | "blob" | "bird" | "fish";
export type PetEars = "fox" | "round" | "tuft" | "long" | "antenna" | "cap" | "none";
export type PetTail = "fluffy" | "thin" | "stub" | "fin" | "none";
export type PetBack = "none" | "spikes" | "wings" | "shell" | "leaf" | "glow";
export type PetEyes = "dot" | "big" | "visor";
export type PetExtra = "trunk" | "snout" | "fluff" | "whiskers";

export type PetLook = {
  body: PetBody;
  ears: PetEars;
  tail: PetTail;
  back: PetBack;
  eyes: PetEyes;
  colors: [string, string, string];
  scale: number;
  extra?: PetExtra;
};

export type SpeciesDef = {
  id: string;
  name: string;
  emoji: string;
  type: ElementType;
  rarity: Rarity;
  base: Stats;
  learnset: [number, string][];
  evolvesTo?: { species: string; level: number };
  look: PetLook;
  dex: string;
};

export type ItemKind = "capsule" | "heal" | "food" | "gear";

export type ItemDef = {
  id: string;
  name: string;
  emoji: string;
  kind: ItemKind;
  price: number;
  description: string;
  capsuleMult?: number;
  healPct?: number;
  food?: { hunger: number; joy: number };
  gear?: { typeBoost?: ElementType; stat?: StageStat; pct: number };
  badges?: number;
};

export type TrainerSlot = "head" | "body" | "legs" | "feet" | "acc";
export type PetSlot = "head" | "neck" | "back";

export type CosmeticDef = {
  id: string;
  name: string;
  emoji: string;
  target: "trainer" | "pet";
  slot: TrainerSlot | PetSlot;
  shape: string;
  color: string;
  price: number;
  badges?: number;
};

export type TrainerLook = {
  skin: string;
  hair: "short" | "long" | "curly" | "bun" | "spiky";
  hairColor: string;
};

export type TrainerOutfit = Partial<Record<TrainerSlot, string>>;
export type PetCosmetics = Partial<Record<PetSlot, string>>;

export type NpcTrainerDef = {
  id: string;
  name: string;
  title: string;
  kind: "trainer" | "master";
  ai: "basic" | "smart";
  team: { species: string; level: number }[];
  coins: number;
  intro: string;
  winLine: string;
  loseLine: string;
  tip?: string;
  look: TrainerLook;
  outfit: TrainerOutfit;
  badge?: string;
};

export type Rect = { x: number; y: number; w: number; h: number };
export type Corner = "ne" | "nw" | "se" | "sw";

export type AreaDef = {
  areaId: string;
  name: string;
  theme: "leaf" | "lake" | "mushroom" | "windy" | "heart";
  description: string;
  size: [number, number];
  spawn: [number, number];
  home: [number, number];
  paths: { from: [number, number]; to: [number, number] }[];
  grass: Rect[];
  water: Rect[];
  rocks: [number, number][];
  decor: { type: string; at: [number, number] }[];
  wild: { maxOnMap: number; table: { species: string; levels: [number, number]; weight: number }[] };
  trainers: { id: string; at: [number, number]; facing: "up" | "down" | "left" | "right"; sight: number }[];
  master: { id: string; at: [number, number] };
  chests: { id: string; at: [number, number]; coins?: number; item?: string; cosmetic?: string }[];
  secret: { id: string; corner: Corner; clearedBy: ElementType; coins?: number; item?: string; cosmetic?: string };
  shop: { at: [number, number] };
  next?: { areaId: string; at: [number, number]; requires: string };
  legend?: { species: string; level: number; at: [number, number]; requires: string };
};

export type Content = {
  species: Record<string, SpeciesDef>;
  moves: Record<string, MoveDef>;
  items: Record<string, ItemDef>;
  cosmetics: Record<string, CosmeticDef>;
  trainers: Record<string, NpcTrainerDef>;
  areas: AreaDef[];
};

export type Needs = { hunger: number; joy: number; clean: number; sleep: number };

export type Pet = {
  uid: string;
  species: string;
  nickname: string;
  level: number;
  xp: number;
  hp: number;
  moves: string[];
  gear?: string;
  cosmetics: PetCosmetics;
  needs: Needs;
  friendship: number;
  careToday: { day: string; count: number };
  caughtAt: number;
};
