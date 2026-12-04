import { describe, expect, it } from "vitest";
import { CONTENT } from "@/core/content";
import { applyBattle, applyCare, decayOffline, moodMultiplier, NEED_FLOOR, addFriendship } from "@/core/needs";
import { canEvolve, createPet, evolve, gainXp } from "@/core/progression";
import { applyOfflineDecay, emptySave, migrateV2 } from "@/core/save";
import { availableMoves, levelCap, xpToNext } from "@/core/stats";

const content = CONTENT;

describe("progression", () => {
  it("levels up, learns moves and respects the cap", () => {
    const pet = createPet(content, "kipinakettu", 3, "p", "", 0);
    expect(pet.moves).toEqual(["kipinapomppu", "nappinapsu"]);
    const r = gainXp(content, pet, 10_000, levelCap(0));
    expect(r.pet.level).toBe(10);
    expect(r.learned).toContain("lampohali");
    expect(r.pet.moves.length).toBeLessThanOrEqual(4);
    expect(r.pet.xp).toBeLessThan(xpToNext(10));
    expect(r.canEvolve).toBe(true);
  });

  it("evolution keeps the nickname unless it was the species name", () => {
    let pet = createPet(content, "kipinakettu", 10, "p", "", 0);
    expect(canEvolve(content, pet)).toBe(true);
    pet = evolve(content, pet);
    expect(pet.species).toBe("liekkikettu");
    expect(pet.nickname).toBe("Liekkikettu");
    const named = evolve(content, { ...createPet(content, "kipinakettu", 10, "q", "Kipsu", 0) });
    expect(named.nickname).toBe("Kipsu");
  });

  it("evolved pets keep their earlier learnset and can use matching move cards", () => {
    const pet = createPet(content, "liekkikettu", 12, "p", "", 0);
    const moves = availableMoves(content, pet, ["siemenpommi", "pomppuhyppy", "hehkuisku"]);
    expect(moves).toContain("kipinapomppu");
    expect(moves).toContain("pomppuhyppy");
    expect(moves).not.toContain("siemenpommi");
  });
});

describe("needs", () => {
  it("never decays below the floor offline", () => {
    const n = decayOffline({ hunger: 100, joy: 100, clean: 100, sleep: 100 }, 1000 * 3_600_000);
    for (const v of Object.values(n)) expect(v).toBeGreaterThanOrEqual(NEED_FLOOR);
  });

  it("decays at most ~30% in a day", () => {
    const n = decayOffline({ hunger: 100, joy: 100, clean: 100, sleep: 100 }, 24 * 3_600_000);
    for (const v of Object.values(n)) expect(v).toBeGreaterThanOrEqual(70);
  });

  it("battles tire, care restores and mood affects stats", () => {
    let n = applyBattle({ hunger: 80, joy: 80, clean: 80, sleep: 80 }, "won");
    expect(n.hunger).toBeLessThan(80);
    n = applyCare(n, "sleep");
    expect(n.sleep).toBe(100);
    expect(moodMultiplier({ hunger: 90, joy: 90, clean: 90, sleep: 90 })).toBe(1.1);
    expect(moodMultiplier({ hunger: 30, joy: 90, clean: 90, sleep: 90 })).toBe(0.95);
  });

  it("caps daily friendship from care", () => {
    let pet = createPet(content, "nappihiiri", 3, "p", "", 0);
    const start = pet.friendship;
    for (let i = 0; i < 20; i += 1) pet = addFriendship(pet, "care", "2026-1-1");
    expect(pet.friendship - start).toBe(10);
  });
});

describe("save", () => {
  it("migrates a v2 robot save into a starter pet and coins", () => {
    const save = migrateV2(content, { robotId: "lehti-pollo", energy: 10, buttons: 5 }, [], 1000);
    expect(save).not.toBeNull();
    expect(save!.pets[0].species).toBe("lehtipollo");
    expect(save!.pets[0].level).toBe(3);
    expect(save!.coins).toBeGreaterThan(emptySave([]).coins);
    expect(save!.team).toEqual([save!.pets[0].uid]);
  });

  it("ignores v2 saves without a robot", () => {
    expect(migrateV2(content, { robotId: null }, [], 0)).toBeNull();
  });

  it("applies offline decay on load", () => {
    const save = migrateV2(content, { robotId: "nappi-hiiri" }, [], 0)!;
    const later = applyOfflineDecay(save, 48 * 3_600_000);
    expect(later.pets[0].needs.hunger).toBeLessThan(100);
  });
});
