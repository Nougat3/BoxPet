import a1 from "../../content/game/areas/a1.json";
import a2 from "../../content/game/areas/a2.json";
import a3 from "../../content/game/areas/a3.json";
import a4 from "../../content/game/areas/a4.json";
import a5 from "../../content/game/areas/a5.json";
import cosmetics from "../../content/game/cosmetics.json";
import items from "../../content/game/items.json";
import moves from "../../content/game/moves.json";
import species from "../../content/game/species.json";
import trainers from "../../content/game/trainers.json";
import type { AreaDef, Content, CosmeticDef, ItemDef, MoveDef, NpcTrainerDef, SpeciesDef } from "./types";

export const CONTENT: Content = {
  species: species as unknown as Record<string, SpeciesDef>,
  moves: moves as unknown as Record<string, MoveDef>,
  items: items as unknown as Record<string, ItemDef>,
  cosmetics: cosmetics as unknown as Record<string, CosmeticDef>,
  trainers: trainers as unknown as Record<string, NpcTrainerDef>,
  areas: [a1, a2, a3, a4, a5] as unknown as AreaDef[],
};

export const STARTERS = ["kipinakettu", "lehtipollo", "nappihiiri"] as const;

export const BADGES: Record<string, { name: string; emoji: string }> = {
  badge_a1: { name: "Sammalmerkki", emoji: "🌿" },
  badge_a2: { name: "Aaltomerkki", emoji: "🌊" },
  badge_a3: { name: "Lyhtymerkki", emoji: "🏮" },
  badge_a4: { name: "Viirimerkki", emoji: "🎏" },
  badge_a5: { name: "Tammimerkki", emoji: "🌳" },
};

export const DEFAULT_TRAINER_OUTFIT = { body: "tpaita", legs: "farkut", feet: "tennarit" } as const;

export function getArea(areaId: string) {
  return CONTENT.areas.find((a) => a.areaId === areaId);
}
