import { FULL_NEEDS } from "./needs";
import { learnsetUpTo, maxHp, statsFor, xpToNext } from "./stats";
import type { Content, Pet } from "./types";

export function createPet(
  content: Content,
  speciesId: string,
  level: number,
  uid: string,
  nickname: string,
  now: number,
): Pet {
  const species = content.species[speciesId];
  const moves = defaultMoves(content, speciesId, level);
  return {
    uid,
    species: speciesId,
    nickname: nickname || species.name,
    level,
    xp: 0,
    hp: statsFor(species, level).hp,
    moves,
    cosmetics: {},
    needs: { ...FULL_NEEDS },
    friendship: 10,
    careToday: { day: "", count: 0 },
    caughtAt: now,
  };
}

/** Latest four learnable non-super moves, plus the super if already learned. */
export function defaultMoves(content: Content, speciesId: string, level: number) {
  const all = learnsetUpTo(content, speciesId, level);
  const supers = all.filter((m) => content.moves[m].category === "super");
  const rest = all.filter((m) => content.moves[m].category !== "super");
  const picked = [...rest.slice(-(4 - Math.min(1, supers.length))), ...supers.slice(-1)];
  return picked.slice(0, 4);
}

export type XpResult = {
  pet: Pet;
  levelsGained: number;
  learned: string[];
  canEvolve: boolean;
};

export function gainXp(content: Content, pet: Pet, amount: number, cap: number): XpResult {
  let { level, xp } = pet;
  const before = level;
  xp += amount;
  while (level < cap && xp >= xpToNext(level)) {
    xp -= xpToNext(level);
    level += 1;
  }
  if (level >= cap) xp = Math.min(xp, xpToNext(level) - 1);

  const learned: string[] = [];
  const moves = [...pet.moves];
  const species = content.species[pet.species];
  for (const [lvl, move] of species.learnset) {
    if (lvl > before && lvl <= level) {
      learned.push(move);
      if (moves.length < 4 && !moves.includes(move)) moves.push(move);
    }
  }

  const grown: Pet = { ...pet, level, xp, moves };
  const hpGain = level > before ? maxHp(content, grown) - maxHp(content, pet) : 0;
  grown.hp = Math.min(maxHp(content, grown), pet.hp + hpGain);
  return { pet: grown, levelsGained: level - before, learned, canEvolve: canEvolve(content, grown) };
}

export function canEvolve(content: Content, pet: Pet) {
  const evo = content.species[pet.species].evolvesTo;
  return Boolean(evo && pet.level >= evo.level);
}

export function evolve(content: Content, pet: Pet): Pet {
  const evo = content.species[pet.species].evolvesTo;
  if (!evo || pet.level < evo.level) return pet;
  const oldName = content.species[pet.species].name;
  const next: Pet = {
    ...pet,
    species: evo.species,
    nickname: pet.nickname === oldName ? content.species[evo.species].name : pet.nickname,
  };
  next.hp = maxHp(content, next);
  return next;
}
