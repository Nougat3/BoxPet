import type { Content, ElementType, Pet, SpeciesDef, Stats } from "./types";

const STRONG: Record<ElementType, ElementType | null> = {
  kipina: "lehti",
  lehti: "kide",
  kide: "kipina",
  nappi: null,
};

export const TYPE_LABEL: Record<ElementType, { name: string; emoji: string; color: string }> = {
  kipina: { name: "Kipinä", emoji: "🔥", color: "#FF7F50" },
  lehti: { name: "Lehti", emoji: "🍃", color: "#55C26A" },
  kide: { name: "Kide", emoji: "💧", color: "#4BA9E8" },
  nappi: { name: "Nappi", emoji: "⚙️", color: "#A58BE6" },
};

export function typeMultiplier(attack: ElementType, defend: ElementType) {
  if (STRONG[attack] === defend) return 1.5;
  if (STRONG[defend] === attack) return 0.67;
  return 1;
}

export function levelFactor(level: number) {
  return 1 + level * 0.1;
}

export function statsFor(species: SpeciesDef, level: number, mood = 1): Stats {
  const f = levelFactor(level);
  return {
    hp: Math.round(species.base.hp * f),
    atk: Math.round(species.base.atk * f * mood),
    def: Math.round(species.base.def * f * mood),
    spd: Math.round(species.base.spd * f * mood),
  };
}

export function stageMultiplier(stage: number) {
  const s = Math.max(-3, Math.min(3, stage));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

export function levelCap(badges: number) {
  return Math.min(30, 10 + badges * 4);
}

export function xpToNext(level: number) {
  return Math.floor(15 * Math.pow(level, 1.6));
}

export function maxHp(content: Content, pet: Pet) {
  return statsFor(content.species[pet.species], pet.level).hp;
}

/** Moves a pet may equip: its learnset up to its level plus owned cards it can use. */
export function availableMoves(content: Content, pet: Pet, ownedCards: string[]) {
  const species = content.species[pet.species];
  const fromLevel = learnsetUpTo(content, pet.species, pet.level);
  const fromCards = ownedCards.filter((id) => {
    const m = content.moves[id];
    return m && (m.type === species.type || m.type === "nappi");
  });
  return [...new Set([...fromLevel, ...fromCards])];
}

/** Includes moves learned by earlier evolution stages. */
export function learnsetUpTo(content: Content, speciesId: string, level: number): string[] {
  const chain = evolutionChain(content, speciesId);
  const out: string[] = [];
  for (const id of chain) {
    for (const [lvl, move] of content.species[id].learnset) {
      if (lvl <= level && !out.includes(move)) out.push(move);
    }
  }
  return out;
}

export function evolutionChain(content: Content, speciesId: string): string[] {
  const parents: string[] = [];
  let current: string | undefined = speciesId;
  while (current) {
    parents.unshift(current);
    current = Object.values(content.species).find((s) => s.evolvesTo?.species === current)?.id;
  }
  return parents;
}
