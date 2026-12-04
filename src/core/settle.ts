import type { BattleKind, BattleState } from "./battle";
import { battleXp, FOUNTAIN_CUT, MASTER_REMATCH_FACTOR, NEW_SPECIES_BONUS, wildCoins } from "./economy";
import { addFriendship, applyBattle } from "./needs";
import { createPet, gainXp } from "./progression";
import type { SaveV3 } from "./save";
import { levelCap, maxHp } from "./stats";
import type { Content, Pet } from "./types";

export type XpLine = {
  uid: string;
  name: string;
  species: string;
  gained: number;
  levelBefore: number;
  levelAfter: number;
  learned: string[];
};

export type BattleResult = {
  outcome: NonNullable<BattleState["outcome"]>;
  kind: BattleKind;
  coins: number;
  xp: XpLine[];
  caught?: { uid: string; species: string; isNew: boolean; toTeam: boolean };
  badge?: string;
  trainerId?: string;
  evolutions: string[];
  dexBonus: number;
};

export function teamCapacity(stableLevel: number) {
  return stableLevel >= 3 ? 6 : stableLevel === 2 ? 4 : 3;
}

export function settleBattle(
  content: Content,
  save: SaveV3,
  battle: BattleState,
  opts: { trainerId?: string; stableLevel: number; fountainCut?: number; now: number; day: string },
): { save: SaveV3; result: BattleResult } {
  const outcome = battle.outcome ?? "fled";
  const byUid = new Map(battle.player.team.map((p) => [p.uid, p]));
  const participants = new Set(battle.player.participants);
  let pets: Pet[] = save.pets.map((p) => {
    const b = byUid.get(p.uid);
    if (!b) return p;
    let next: Pet = { ...p, hp: b.hp, needs: applyBattle(p.needs, outcome) };
    if (participants.has(p.uid) && outcome !== "fled") next = addFriendship(next, "battle", opts.day);
    return next;
  });

  const trainer = opts.trainerId ? content.trainers[opts.trainerId] : undefined;
  const firstWin = trainer ? !save.defeated.includes(trainer.id) : false;
  const won = outcome === "won" || outcome === "caught";

  let coins = 0;
  if (outcome === "won") {
    if (trainer) coins = firstWin ? trainer.coins : Math.round(trainer.coins * MASTER_REMATCH_FACTOR);
    else coins = battle.foe.team.reduce((s, f) => s + wildCoins(f.level), 0);
  } else if (outcome === "caught") {
    coins = Math.round(wildCoins(battle.foe.team[0].level) / 2);
  }

  const totalXp = battle.foe.team.reduce((s, f) => s + battleXp(f.level, battle.kind), 0);
  const xpFactor = outcome === "fled" ? 0 : outcome === "tired" ? 0.4 : 1;
  const cap = levelCap(save.badges.length);
  const xp: XpLine[] = [];
  const evolutions: string[] = [];
  pets = pets.map((p) => {
    if (!save.team.includes(p.uid) || xpFactor === 0) return p;
    const share = participants.has(p.uid) ? 1 : 0.5;
    const amount = Math.round(totalXp * xpFactor * share);
    if (amount <= 0) return p;
    const r = gainXp(content, p, amount, cap);
    xp.push({
      uid: p.uid,
      name: p.nickname,
      species: p.species,
      gained: amount,
      levelBefore: p.level,
      levelAfter: r.pet.level,
      learned: r.learned,
    });
    if (r.canEvolve) evolutions.push(p.uid);
    return r.pet;
  });

  const seen = new Set(save.seen);
  for (const f of battle.foe.team) seen.add(f.species);

  let caught: BattleResult["caught"];
  let caughtList = save.caught;
  let team = save.team;
  let dexBonus = 0;
  if (outcome === "caught") {
    const foe = battle.foe.team[battle.foe.active];
    const uid = `p${opts.now}`;
    const pet = createPet(content, foe.species, foe.level, uid, "", opts.now);
    pet.hp = maxHp(content, pet);
    pets = [...pets, pet];
    const isNew = !save.caught.includes(foe.species);
    if (isNew) {
      caughtList = [...save.caught, foe.species];
      dexBonus = NEW_SPECIES_BONUS;
    }
    const toTeam = team.length < teamCapacity(opts.stableLevel);
    if (toTeam) team = [...team, uid];
    caught = { uid, species: foe.species, isNew, toTeam };
  }

  const badge = won && trainer?.badge && !save.badges.includes(trainer.badge) ? trainer.badge : undefined;
  const fountainGain = Math.round(coins * (opts.fountainCut ?? FOUNTAIN_CUT));

  return {
    save: {
      ...save,
      pets,
      team,
      coins: save.coins + coins + dexBonus,
      fountain: save.fountain + fountainGain,
      seen: [...seen],
      caught: caughtList,
      defeated: won && trainer && firstWin ? [...save.defeated, trainer.id] : save.defeated,
      badges: badge ? [...save.badges, badge] : save.badges,
    },
    result: {
      outcome,
      kind: battle.kind,
      coins,
      xp,
      caught,
      badge,
      trainerId: trainer?.id,
      evolutions,
      dexBonus,
    },
  };
}

export function healTeam(content: Content, save: SaveV3): SaveV3 {
  return { ...save, pets: save.pets.map((p) => ({ ...p, hp: maxHp(content, p) })) };
}
