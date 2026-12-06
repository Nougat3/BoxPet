/** The first ten minutes (PS 4) as a small state machine. */
export type FtueStep = "avatar" | "cube" | "hatch" | "name" | "throwHouse" | "addWindow" | "wild" | "hook" | "done";

export type FtueEvent =
  | { t: "avatarChosen" }
  | { t: "cubeTapped" }
  | { t: "hatched" }
  | { t: "named" }
  | { t: "prefabPlaced"; prefab: string }
  | { t: "partPlaced"; part: string }
  | { t: "caught" }
  | { t: "hookSeen" }
  | { t: "skip" };

export const FTUE_ORDER: FtueStep[] = ["avatar", "cube", "hatch", "name", "throwHouse", "addWindow", "wild", "hook", "done"];

export function ftueNext(step: FtueStep, e: FtueEvent): FtueStep {
  if (e.t === "skip") return "done";
  switch (step) {
    case "avatar":
      return e.t === "avatarChosen" ? "cube" : step;
    case "cube":
      return e.t === "cubeTapped" ? "hatch" : step;
    case "hatch":
      return e.t === "hatched" ? "name" : step;
    case "name":
      return e.t === "named" ? "throwHouse" : step;
    case "throwHouse":
      return e.t === "prefabPlaced" && e.prefab === "pesamaja" ? "addWindow" : step;
    case "addWindow":
      return e.t === "partPlaced" && e.part === "ikkuna" ? "wild" : step;
    case "wild":
      return e.t === "caught" ? "hook" : step;
    case "hook":
      return e.t === "hookSeen" ? "done" : step;
    case "done":
      return step;
    default: {
      const _exhaustive: never = step;
      return _exhaustive;
    }
  }
}

export function inWorld(step: FtueStep) {
  return FTUE_ORDER.indexOf(step) >= FTUE_ORDER.indexOf("throwHouse");
}
