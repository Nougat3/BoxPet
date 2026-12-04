import { activePet, canUseMove, type BattleState } from "./battle";
import { typeMultiplier } from "./stats";
import type { Content } from "./types";

/** Greedy player policy: super when charged, heal when low, else strongest expected hit. */
export function chooseBestMove(state: BattleState, content: Content): number {
  const me = activePet(state, "player");
  const foe = activePet(state, "foe");
  const usable = me.moves.map((_, i) => i).filter((i) => canUseMove(state, "player", i, content));
  if (usable.length === 0) return 0;
  const def = (i: number) => content.moves[me.moves[i].id];
  const heal = usable.find((i) => def(i).effect?.kind === "heal");
  if (heal !== undefined && me.hp / me.maxHp < 0.35) return heal;
  const superSlot = usable.find((i) => def(i).category === "super");
  if (superSlot !== undefined) return superSlot;
  const score = (i: number) => {
    const m = def(i);
    if (!m.power) return 0;
    return m.power * typeMultiplier(m.type, foe.type) * (m.type === me.type ? 1.1 : 1);
  };
  return [...usable].sort((a, b) => score(b) - score(a))[0];
}

export function recommendedSlot(state: BattleState, content: Content) {
  return chooseBestMove(state, content);
}
