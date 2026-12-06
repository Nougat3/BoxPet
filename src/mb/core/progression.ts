import type { MoveDef, Pet, PetType, SpeciesDef, Stats } from "./types";

export const TEAM_MAX = 3;
export const NEED_FLOOR = 40;

const MOVESET: Record<PetType, [string, string, string]> = {
  vesi: ["roiske", "aalto", "virkistys"],
  aurinko: ["kipina", "auringonsade", "lampo"],
  metsa: ["lehtiveto", "koynnos", "juurtuminen"],
  kivi: ["kivitoks", "vyory", "kivikuori"],
  ukkonen: ["sahko", "salama", "sapina"],
  pilvi: ["pilvipuuska", "sadekuuro", "pilviverho"],
};

/** Two basic attacks, one special and one support move (PS 5.3). */
export function movesOf(def: SpeciesDef): string[] {
  const [basic, special, support] = MOVESET[def.type];
  return ["toytaisy", basic, special, support];
}

export function statsAt(def: SpeciesDef, level: number): Stats {
  const f = 1 + (level - 1) * 0.1;
  return {
    hp: Math.round(def.base.hp * (1 + (level - 1) * 0.12)),
    atk: Math.round(def.base.atk * f),
    def: Math.round(def.base.def * f),
    spd: Math.round(def.base.spd * f),
  };
}

export function xpToNext(level: number) {
  return 6 + level * 4;
}

export function addXp(pet: Pet, xp: number): { pet: Pet; levels: number } {
  let { level, xp: cur } = pet;
  cur += xp;
  let levels = 0;
  while (cur >= xpToNext(level) && level < 30) {
    cur -= xpToNext(level);
    level += 1;
    levels += 1;
  }
  return { pet: { ...pet, level, xp: cur }, levels };
}

export function canEvolve(species: Record<string, SpeciesDef>, pet: Pet) {
  const evo = species[pet.species]?.evolvesTo;
  return Boolean(evo && pet.level >= evo.level);
}

export function evolve(species: Record<string, SpeciesDef>, pet: Pet): Pet {
  const evo = species[pet.species]?.evolvesTo;
  if (!evo || pet.level < evo.level) return pet;
  const renamed = pet.nickname === species[pet.species].name ? species[evo.species].name : pet.nickname;
  return { ...pet, species: evo.species, nickname: renamed };
}

export function xpForWin(foeLevel: number) {
  return 4 + foeLevel * 3;
}

export function friendshipHearts(friendship: number) {
  return Math.min(10, Math.floor(friendship / 10));
}

export function newPet(def: SpeciesDef, level: number, uid: string, now: number, nickname?: string): Pet {
  return {
    uid,
    species: def.id,
    nickname: nickname ?? def.name,
    level,
    xp: 0,
    friendship: 0,
    needs: { food: 80, play: 80, rest: 80 },
    cosmetics: {},
    caughtAt: now,
  };
}

export function isAttack(m: MoveDef) {
  return m.kind === "attack";
}
