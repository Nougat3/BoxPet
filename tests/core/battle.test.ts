import { describe, expect, it } from "vitest";
import {
  activePet,
  captureChance,
  computeDamage,
  createBattle,
  step,
  wildBattlePet,
  type BattleAction,
  type BattleState,
} from "@/core/battle";
import { CONTENT } from "@/core/content";
import { createPet } from "@/core/progression";
import { Rng } from "@/core/rng";
import { typeMultiplier } from "@/core/stats";

const content = CONTENT;

function party(level = 5, species = "kipinakettu") {
  return [createPet(content, species, level, "p1", "", 0)];
}

function firstAttackSlot(state: BattleState) {
  const pet = activePet(state, "player");
  return pet.moves.findIndex((m) => content.moves[m.id].category === "attack");
}

describe("type chart", () => {
  it("is a rock-paper-scissors loop with neutral nappi", () => {
    expect(typeMultiplier("kipina", "lehti")).toBe(1.5);
    expect(typeMultiplier("lehti", "kide")).toBe(1.5);
    expect(typeMultiplier("kide", "kipina")).toBe(1.5);
    expect(typeMultiplier("lehti", "kipina")).toBe(0.67);
    expect(typeMultiplier("nappi", "kide")).toBe(1);
    expect(typeMultiplier("kide", "nappi")).toBe(1);
  });
});

describe("damage", () => {
  it("is deterministic for a seed and at least 1", () => {
    const a = wildBattlePet(content, "kipinakettu", 5, "a");
    const d = wildBattlePet(content, "sammalsiili", 5, "d");
    const move = content.moves.kipinapomppu;
    const r1 = computeDamage(a, d, move, new Rng(42), false);
    const r2 = computeDamage(a, d, move, new Rng(42), false);
    expect(r1).toEqual(r2);
    expect(r1.amount).toBeGreaterThanOrEqual(1);
    expect(r1.eff).toBe("super");
  });

  it("super-effective hits deal more than resisted ones", () => {
    const a = wildBattlePet(content, "kipinakettu", 5, "a");
    const leaf = wildBattlePet(content, "sammalsiili", 5, "l");
    const water = wildBattlePet(content, "purosammakko", 5, "w");
    const vs = (d: typeof leaf) => computeDamage(a, d, content.moves.kipinapomppu, new Rng(1), false).amount;
    expect(vs(leaf)).toBeGreaterThan(vs(water));
  });
});

describe("battle flow", () => {
  it("a level-5 starter beats a level-3 wild pet", () => {
    let { state } = createBattle({
      content,
      kind: "wild",
      party: party(5),
      foes: [wildBattlePet(content, "pahvipupu", 3, "w")],
      seed: 7,
      ai: "wild",
    });
    for (let i = 0; i < 30 && state.phase !== "ended"; i += 1) {
      state = step(state, { kind: "move", slot: firstAttackSlot(state) }, content).state;
    }
    expect(state.outcome).toBe("won");
  });

  it("rejects invalid actions without changing state", () => {
    const { state } = createBattle({
      content,
      kind: "trainer",
      party: party(5),
      foes: [wildBattlePet(content, "pahvipupu", 3, "w")],
      seed: 7,
      ai: "basic",
    });
    const flee = step(state, { kind: "flee" }, content);
    expect(flee.state).toBe(state);
    expect(flee.events).toHaveLength(0);
    const capsule = step(state, { kind: "capsule", item: "capsule", timing: "perfect" }, content);
    expect(capsule.state).toBe(state);
  });

  it("super move needs full charge and resets it", () => {
    const pets = party(8);
    let { state } = createBattle({
      content,
      kind: "wild",
      party: pets,
      foes: [wildBattlePet(content, "sumusieni", 8, "slow")],
      seed: 3,
      ai: "wild",
    });
    const superSlot = activePet(state, "player").moves.findIndex((m) => content.moves[m.id].category === "super");
    expect(superSlot).toBeGreaterThanOrEqual(0);
    expect(step(state, { kind: "move", slot: superSlot }, content).state).toBe(state);
    state = { ...state, player: { ...state.player, charge: 3 } };
    const next = step(state, { kind: "move", slot: superSlot }, content);
    expect(next.events.some((e) => e.t === "move" && e.side === "player" && e.move === "aurinkosade")).toBe(true);
    expect(next.state.player.charge).toBeLessThanOrEqual(1);
  });

  it("losing the whole team ends as tired, switching is forced first", () => {
    const pets = [
      createPet(content, "kipinakettu", 3, "a", "", 0),
      createPet(content, "lehtipollo", 3, "b", "", 0),
    ];
    let { state } = createBattle({
      content,
      kind: "wild",
      party: pets,
      foes: [wildBattlePet(content, "kidekarhu", 30, "boss")],
      seed: 11,
      ai: "wild",
    });
    let sawSwitch = false;
    for (let i = 0; i < 40 && state.phase !== "ended"; i += 1) {
      const action: BattleAction =
        state.phase === "switch"
          ? { kind: "switch", index: state.player.team.findIndex((p) => p.hp > 0) }
          : { kind: "move", slot: firstAttackSlot(state) };
      if (state.phase === "switch") sawSwitch = true;
      state = step(state, action, content).state;
    }
    expect(sawSwitch).toBe(true);
    expect(state.outcome).toBe("tired");
  });

  it("trainer battles bring in the next foe", () => {
    let { state } = createBattle({
      content,
      kind: "trainer",
      party: party(12),
      foes: [wildBattlePet(content, "sammalsiili", 2, "f1"), wildBattlePet(content, "pahvipupu", 2, "f2")],
      seed: 5,
      ai: "basic",
    });
    const entered: number[] = [];
    for (let i = 0; i < 30 && state.phase !== "ended"; i += 1) {
      const r = step(state, { kind: "move", slot: firstAttackSlot(state) }, content);
      for (const e of r.events) if (e.t === "enter" && e.side === "foe") entered.push(e.index);
      state = r.state;
    }
    expect(entered).toContain(1);
    expect(state.outcome).toBe("won");
  });

  it("is reproducible from the same seed", () => {
    const run = () => {
      let { state } = createBattle({
        content,
        kind: "wild",
        party: party(4),
        foes: [wildBattlePet(content, "hehkumato", 4, "w")],
        seed: 99,
        ai: "wild",
      });
      const log: string[] = [];
      for (let i = 0; i < 20 && state.phase !== "ended"; i += 1) {
        const r = step(state, { kind: "move", slot: 0 }, content);
        log.push(JSON.stringify(r.events));
        state = r.state;
      }
      return log.join("|");
    };
    expect(run()).toBe(run());
  });
});

describe("capture", () => {
  it("is easier at low HP, with better timing and capsules", () => {
    expect(captureChance("common", 0.2, "good", 1)).toBeGreaterThan(captureChance("common", 1, "good", 1));
    expect(captureChance("common", 0.5, "perfect", 1)).toBeGreaterThan(captureChance("common", 0.5, "good", 1));
    expect(captureChance("rare", 0.5, "good", 1.5)).toBeGreaterThan(captureChance("rare", 0.5, "good", 1));
  });

  it("is clamped between 3% and 95%", () => {
    expect(captureChance("legend", 1, "good", 1)).toBeGreaterThanOrEqual(0.03);
    expect(captureChance("common", 0, "perfect", 1.5)).toBeLessThanOrEqual(0.95);
  });

  it("a weak common pet is usually caught with perfect timing", () => {
    let caught = 0;
    for (let seed = 1; seed <= 50; seed += 1) {
      const { state } = createBattle({
        content,
        kind: "wild",
        party: party(5),
        foes: [wildBattlePet(content, "pahvipupu", 3, "w")],
        seed,
        ai: "wild",
      });
      state.foe.team[0].hp = 1;
      const r = step(state, { kind: "capsule", item: "capsule", timing: "perfect" }, content);
      if (r.state.outcome === "caught") caught += 1;
    }
    expect(caught).toBeGreaterThan(35);
  });
});
