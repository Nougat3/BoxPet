import type { PetCosmetics, PetLook } from "@/core/types";

export type PetType = "vesi" | "aurinko" | "metsa" | "kivi" | "ukkonen" | "pilvi";
export type Rarity = "common" | "rare" | "legendary";
export type Stage = 1 | 2 | 3;

export type Stats = { hp: number; atk: number; def: number; spd: number };

export type SpeciesDef = {
  id: string;
  name: string;
  line: string;
  stage: Stage;
  type: PetType;
  rarity: Rarity;
  base: Stats;
  evolvesTo?: { species: string; level: number };
  look: PetLook;
  dex: string;
  special: string;
};

export type MoveEffect = "heal" | "shield" | "power";

export type MoveDef = {
  id: string;
  name: string;
  emoji: string;
  type: PetType;
  kind: "attack" | "support";
  power?: number;
  effect?: MoveEffect;
  uses?: number;
};

export type Needs = { food: number; play: number; rest: number };

export type Pet = {
  uid: string;
  species: string;
  nickname: string;
  level: number;
  xp: number;
  friendship: number;
  needs: Needs;
  cosmetics: PetCosmetics;
  caughtAt: number;
};

export type Tile = { x: number; y: number };

export type Dir = "N" | "E" | "S" | "W";
export type Rot = 0 | 1 | 2 | 3;
