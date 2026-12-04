import { describe, expect, it } from "vitest";
import { createBattle, step, wildBattlePet, type BattleState } from "@/core/battle";
import { CONTENT } from "@/core/content";
import { chooseBestMove } from "@/core/autoplay";
import { Rng } from "@/core/rng";
import { emptySave, startGame, type SaveV3 } from "@/core/save";
import { settleBattle, teamCapacity } from "@/core/settle";
import { createPet } from "@/core/progression";
import { levelCap } from "@/core/stats";
import type { Pet } from "@/core/types";

const content = CONTENT;

function newSave(): SaveV3 {
  return startGame(content, emptySave([]), { name: "Testi", look: { skin: "#fff", hair: "short", hairColor: "#000" } }, "kipinakettu", 1);
}

function autoBattle(state: BattleState, maxTurns = 80): BattleState {
  let s = state;
  for (let i = 0; i < maxTurns && s.phase !== "ended"; i += 1) {
    if (s.phase === "switch") {
      s = step(s, { kind: "switch", index: s.player.team.findIndex((p) => p.hp > 0) }, content).state;
    } else {
      s = step(s, { kind: "move", slot: chooseBestMove(s, content) }, content).state;
    }
  }
  return s;
}

describe("settle", () => {
  it("wild win gives coins, xp, fountain share and dex sighting", () => {
    const save = newSave();
    const { state } = createBattle({
      content,
      kind: "wild",
      party: save.pets,
      foes: [wildBattlePet(content, "pahvipupu", 3, "w")],
      seed: 1,
      ai: "wild",
    });
    const done = autoBattle(state);
    expect(done.outcome).toBe("won");
    const r = settleBattle(content, save, done, { stableLevel: 1, now: 2, day: "d" });
    expect(r.result.coins).toBeGreaterThan(0);
    expect(r.save.coins).toBe(save.coins + r.result.coins);
    expect(r.save.fountain).toBeGreaterThan(0);
    expect(r.result.xp[0].gained).toBeGreaterThan(0);
    expect(r.save.seen).toContain("pahvipupu");
  });

  it("capture adds the pet to the team and gives a dex bonus once", () => {
    const save = newSave();
    const { state } = createBattle({
      content,
      kind: "wild",
      party: save.pets,
      foes: [wildBattlePet(content, "pahvipupu", 3, "w")],
      seed: 1,
      ai: "wild",
    });
    const caughtState: BattleState = { ...state, phase: "ended", outcome: "caught" };
    const r = settleBattle(content, save, caughtState, { stableLevel: 1, now: 5, day: "d" });
    expect(r.result.caught?.isNew).toBe(true);
    expect(r.save.team).toHaveLength(2);
    expect(r.save.caught).toContain("pahvipupu");
    expect(r.result.dexBonus).toBeGreaterThan(0);
    const again = settleBattle(content, r.save, caughtState, { stableLevel: 1, now: 6, day: "d" });
    expect(again.result.caught?.isNew).toBe(false);
    expect(again.result.dexBonus).toBe(0);
  });

  it("master win grants a badge, rematch pays less", () => {
    const save = newSave();
    const sammal = content.trainers.sammal;
    const fakeWon = (s: SaveV3): BattleState => ({
      ...createBattle({
        content,
        kind: "master",
        party: s.pets,
        foes: sammal.team.map((t, i) => wildBattlePet(content, t.species, t.level, `m${i}`)),
        seed: 1,
        ai: "smart",
      }).state,
      phase: "ended",
      outcome: "won",
    });
    const first = settleBattle(content, save, fakeWon(save), { trainerId: "sammal", stableLevel: 1, now: 2, day: "d" });
    expect(first.result.badge).toBe("badge_a1");
    expect(first.result.coins).toBe(sammal.coins);
    const second = settleBattle(content, first.save, fakeWon(first.save), { trainerId: "sammal", stableLevel: 1, now: 3, day: "d" });
    expect(second.result.badge).toBeUndefined();
    expect(second.result.coins).toBeLessThan(sammal.coins);
  });

  it("team capacity grows with the pet home", () => {
    expect(teamCapacity(1)).toBe(3);
    expect(teamCapacity(2)).toBe(4);
    expect(teamCapacity(3)).toBe(6);
  });
});

describe("balance", () => {
  function teamFor(species: [string, number][]): Pet[] {
    return species.map(([s, l], i) => createPet(content, s, l, `t${i}`, "", 0));
  }

  function winRate(team: () => Pet[], masterId: string, runs = 40) {
    const master = content.trainers[masterId];
    let wins = 0;
    for (let seed = 1; seed <= runs; seed += 1) {
      const { state } = createBattle({
        content,
        kind: "master",
        party: team(),
        foes: master.team.map((t, i) => wildBattlePet(content, t.species, t.level, `m${i}`)),
        seed: seed * 7919,
        ai: master.ai,
      });
      if (autoBattle(state).outcome === "won") wins += 1;
    }
    return wins / runs;
  }

  const rng = new Rng(1);
  const starters = ["kipinakettu", "lehtipollo", "nappihiiri"];

  it.each([
    ["sammal", 0, [["pahvipupu", 6], ["hehkumato", 6]]],
    ["aava", 1, [["sammalsiili", 12], ["pahvipupu", 12]]],
    ["lyhty", 2, [["purosammakko", 15], ["karhunpentu", 15]]],
    ["viiri", 3, [["lyhtymato", 19], ["kidekala", 19]]],
    ["tammi", 4, [["kidekarhu", 24], ["lyhtymato", 24]]],
  ] as const)("master %s is beatable but not trivial at the level cap", (masterId, badges, extra) => {
    const cap = levelCap(badges);
    for (const starter of starters) {
      const rate = winRate(
        () => teamFor([[starter, cap], ...(extra as unknown as [string, number][])]),
        masterId,
      );
      expect(rate, `${starter} vs ${masterId}`).toBeGreaterThanOrEqual(0.5);
    }
    const underLevelled = winRate(() => teamFor([[rng.pick(starters), Math.max(3, cap - 6)]]), masterId);
    expect(underLevelled, `solo under-levelled vs ${masterId}`).toBeLessThan(0.9);
  });
});
