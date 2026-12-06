import { NEED_FLOOR } from "./progression";
import type { Needs } from "./types";

export type CareKind = "food" | "play" | "rest";

/** Needs drop one point per this many ms of play; time away never counts (PS 5.5). */
export const DECAY_MS = 20_000;

export function tickNeeds(needs: Needs, playedMs: number): Needs {
  const drop = playedMs / DECAY_MS;
  const f = (v: number) => (v <= NEED_FLOOR ? v : Math.max(NEED_FLOOR, v - drop));
  return { food: f(needs.food), play: f(needs.play), rest: f(needs.rest) };
}

export function care(needs: Needs, kind: CareKind, amount: number): Needs {
  return { ...needs, [kind]: Math.min(100, needs[kind] + amount) };
}

export function tire(needs: Needs, amount: number): Needs {
  return { ...needs, rest: Math.max(NEED_FLOOR, needs.rest - amount) };
}

/** The need the pet would most like help with, or null when all are fine. */
export function wish(needs: Needs): CareKind | null {
  const entries: [CareKind, number][] = [
    ["food", needs.food],
    ["play", needs.play],
    ["rest", needs.rest],
  ];
  const [k, v] = entries.reduce((a, b) => (b[1] < a[1] ? b : a));
  return v < 65 ? k : null;
}

export function mood(needs: Needs) {
  return (needs.food + needs.play + needs.rest) / 3;
}
