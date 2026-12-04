import type { BattleEvent, BattleState, Side } from "@/core/battle";
import { CONTENT } from "@/core/content";

const STAT_NAME = { atk: "Voima", def: "Suoja", spd: "Vauhti" } as const;

function petName(state: BattleState, side: Side, index: number) {
  const s = side === "player" ? state.player : state.foe;
  const pet = s.team[index];
  if (side === "player") return pet.name;
  return state.kind === "wild" ? `Villi ${pet.name}` : `Vastustajan ${pet.name}`;
}

/** Message and on-screen duration for one battle event. */
export function describeEvent(
  e: BattleEvent,
  state: BattleState,
  active: Record<Side, number>,
  trainerName?: string,
): { text: string | null; ms: number } {
  switch (e.t) {
    case "enter":
      if (e.side === "player") return { text: `Mene, ${petName(state, "player", e.index)}!`, ms: 900 };
      if (state.kind === "wild") return { text: `${petName(state, "foe", e.index)} ilmestyi!`, ms: 1000 };
      return { text: `${trainerName ?? "Vastustaja"} lähettää: ${state.foe.team[e.index].name}!`, ms: 1000 };
    case "move": {
      const move = CONTENT.moves[e.move];
      const isSuper = move.category === "super";
      return { text: `${petName(state, e.side, active[e.side])} käyttää: ${move.name}${isSuper ? " 🌟" : ""}!`, ms: isSuper ? 1100 : 750 };
    }
    case "hit":
      if (e.friend) return { text: "Ystävyysisku! 💖", ms: 850 };
      if (e.eff === "super") return { text: "Tosi tehokas!", ms: 850 };
      if (e.eff === "weak") return { text: "Ei kovin tehokas…", ms: 850 };
      return { text: null, ms: 650 };
    case "stat":
      return {
        text: `${petName(state, e.side, active[e.side])}: ${STAT_NAME[e.stat]} ${e.delta > 0 ? "nousi" : e.delta < 0 ? "laski" : "ei muuttunut"}!`,
        ms: 850,
      };
    case "heal":
      return { text: `${petName(state, e.side, active[e.side])} sai puhtia takaisin!`, ms: 850 };
    case "charge":
      return { text: null, ms: 0 };
    case "endure":
      return { text: `${petName(state, e.side, active[e.side])} sinnitteli ystävyyden voimalla!`, ms: 1000 };
    case "item":
      return { text: `Käytit: ${CONTENT.items[e.item].name}`, ms: 850 };
    case "capsule":
      return {
        text: e.caught ? `Napattu! 🎉` : `Voi! ${petName(state, "foe", active.foe)} pääsi karkuun kapselista!`,
        ms: 700 + e.shakes * 750 + 1000,
      };
    case "tired":
      return { text: `${petName(state, e.side, e.index)} väsähti!`, ms: 1000 };
    case "needSwitch":
      return { text: "Valitse seuraava kaveri!", ms: 200 };
    case "end":
      switch (e.outcome) {
        case "won":
          return { text: "Voitit ottelun! 🏆", ms: 1200 };
        case "caught":
          return { text: "Uusi kaveri liittyi joukkoon!", ms: 1000 };
        case "fled":
          return { text: "Pääsit turvallisesti pois!", ms: 900 };
        case "tired":
          return { text: "Kaikki kaverit väsähtivät…", ms: 1200 };
        default: {
          const _exhaustive: never = e.outcome;
          return _exhaustive;
        }
      }
    default: {
      const _exhaustive: never = e;
      return _exhaustive;
    }
  }
}
