import type { BattleEvent, MbBattle, Side } from "./core/battle";
import { MOVES } from "./core/content";

/** Message and display time for one battle event; `fast` shortens everything (tap to skip). */
export function describe(e: BattleEvent, s: MbBattle, act: Record<Side, number>, fast: boolean): { text: string | null; ms: number } {
  const k = fast ? 0.35 : 1;
  const name = (side: Side) => s[side][act[side]].name;
  switch (e.t) {
    case "enter": {
      const f = s[e.side][e.index];
      if (e.side === "foe") {
        const text = s.kind === "wild" ? `Villi ${f.name} hyppäsi esiin!` : `Mestari Lehvä: “Mennään, ${f.name}!”`;
        return { text, ms: 1100 * k };
      }
      return { text: `${f.name}, sinun vuorosi!`, ms: 800 * k };
    }
    case "move": {
      return { text: `${name(e.side)}: ${MOVES[e.move].name}! ${MOVES[e.move].emoji}`, ms: 750 * k };
    }
    case "hit": {
      const extra = e.eff === "super" ? " Tosi tehokas!" : e.eff === "weak" ? " Ei kovin tehokas." : "";
      const shield = e.shielded ? " Suojus pehmensi." : "";
      return { text: `−${e.dmg} puhtia.${extra}${shield}`, ms: 750 * k };
    }
    case "heal":
      return { text: `${name(e.side)} virkistyi! +${e.amount}`, ms: 750 * k };
    case "buff":
      return { text: e.effect === "shield" ? `${name(e.side)} teki suojuksen!` : `${name(e.side)} keräsi voimaa!`, ms: 750 * k };
    case "tired": {
      const f = s[e.side][e.index];
      if (e.side === "foe" && s.kind === "wild") return { text: `${f.name} on väsynyt ja istahtaa. Heitä MiniBox!`, ms: 1100 * k };
      return { text: `${f.name} väsähti ja lepää.`, ms: 1000 * k };
    }
    case "treat":
      return { text: `${name("foe")} maistelee herkkua ja rauhoittuu… 🍪`, ms: 1100 * k };
    case "throw":
      return { text: e.caught ? "Klik! Onnistui!" : "Melkein! Kokeillaan uudestaan.", ms: e.caught ? 2400 : 2000 };
    case "end":
      return { text: null, ms: 300 };
    default: {
      const _exhaustive: never = e;
      return _exhaustive;
    }
  }
}
