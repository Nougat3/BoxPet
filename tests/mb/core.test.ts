import { describe, expect, it } from "vitest";
import { createBattle, captureChance, step, type BattleContent } from "@/mb/core/battle";
import {
  canPlace,
  canPlacePrefab,
  expandPrefab,
  nextStackLevel,
  occupancy,
  pickPart,
  prefabCost,
  type PartRow,
  type PlaceCtx,
} from "@/mb/core/build";
import { beaconAttraction, beaconPick, fieldState, findRooms, FIELD_MS } from "@/mb/core/buildings";
import { MOVES, PARTS, PREFABS, QUESTS, SPECIES, SPECIES_LIST, WORLD } from "@/mb/core/content";
import { BEATS, PET_TYPES, typeMultiplier } from "@/mb/core/elements";
import { ftueNext, FTUE_ORDER } from "@/mb/core/ftue";
import { buildNav, canStep, findPath, reachable, surfaceAt } from "@/mb/core/nav";
import { tickNeeds } from "@/mb/core/needs";
import { addXp, canEvolve, evolve, movesOf, newPet } from "@/mb/core/progression";
import { activeQuest, isDone, type QuestFacts } from "@/mb/core/quests";
import { legacyFriends } from "@/mb/core/save";
import { groundInfo, plotArea, siteArea, siteCost } from "@/mb/core/world";

const C: BattleContent = { species: SPECIES, moves: MOVES };

describe("tyypit", () => {
  it("kehä: jokainen voittaa seuraavansa ja häviää edelliselleen", () => {
    const ring = ["vesi", "aurinko", "metsa", "kivi", "ukkonen"] as const;
    ring.forEach((t, i) => {
      const next = ring[(i + 1) % ring.length];
      const prev = ring[(i + ring.length - 1) % ring.length];
      expect(typeMultiplier(t, [next])).toBe(1.5);
      expect(typeMultiplier(t, [prev])).toBe(0.67);
    });
  });

  it("pilvi on aina neutraali ja kehä sulkeutuu", () => {
    for (const t of PET_TYPES) {
      expect(typeMultiplier("pilvi", [t])).toBe(1);
      expect(typeMultiplier(t, ["pilvi"])).toBe(1);
    }
    let t: (typeof PET_TYPES)[number] = "vesi";
    for (let i = 0; i < 5; i += 1) t = BEATS[t]!;
    expect(t).toBe("vesi");
  });

  it("kaksoistyypin kertoimet kerrotaan", () => {
    expect(typeMultiplier("vesi", ["aurinko", "aurinko"])).toBeCloseTo(2.25);
  });
});

describe("lajit", () => {
  it("8 linjaa × 3 vaihetta ja nousevat tasot", () => {
    expect(SPECIES_LIST).toHaveLength(24);
    const lines = new Set(SPECIES_LIST.map((s) => s.line));
    expect(lines.size).toBe(8);
    for (const s of SPECIES_LIST) {
      if (s.evolvesTo) {
        const next = SPECIES[s.evolvesTo.species];
        expect(next.line).toBe(s.line);
        expect(next.stage).toBe(s.stage + 1);
      } else {
        expect(s.stage).toBe(3);
      }
      const moves = movesOf(s).map((m) => MOVES[m]);
      expect(moves.filter((m) => m.kind === "attack")).toHaveLength(3);
      expect(moves.filter((m) => m.kind === "support")).toHaveLength(1);
      expect(PET_TYPES).toContain(s.type);
    }
  });

  it("kehittyminen vaihtaa lajin ja säilyttää kutsumanimen", () => {
    let pet = newPet(SPECIES.lehtinorsu, 5, "p1", 0, "Nuppu");
    expect(canEvolve(SPECIES, pet)).toBe(false);
    pet = addXp(pet, 1000).pet;
    expect(canEvolve(SPECIES, pet)).toBe(true);
    const evolved = evolve(SPECIES, pet);
    expect(evolved.species).toBe("lehtiruhtinas");
    expect(evolved.nickname).toBe("Nuppu");
  });
});

describe("tarpeet", () => {
  it("eivät laske alle 40 %:n", () => {
    const n = tickNeeds({ food: 90, play: 50, rest: 41 }, 7 * 24 * 3600 * 1000);
    expect(n).toEqual({ food: 40, play: 40, rest: 40 });
  });
});

const ground = groundInfo(WORLD);

function ctx(cubes = 100, unlocked: string[] = []): PlaceCtx {
  return { defs: PARTS, area: plotArea(WORLD), ground, cubes, unlocked };
}

let uidSeq = 0;
function add(rows: PartRow[], p: Omit<PartRow, "uid">) {
  return [...rows, { ...p, uid: `t${uidSeq++}` }];
}

const P = WORLD.plot;

describe("kuutiopino", () => {
  it("pinoutuu korkeammalle Plus-Plus-tyyliin", () => {
    const x = P.x + 3;
    const y = P.y + 3;
    let rows: PartRow[] = [];
    const l0 = nextStackLevel(rows, PARTS, plotArea(WORLD), ground, x, y);
    expect(canPlace(rows, ctx(), { part: "kuutio", x, y, level: l0, rot: 0, material: "punainen" })).toEqual({ ok: true });
    rows = add(rows, { part: "kuutio", x, y, level: l0, rot: 0, material: "punainen" });
    const l1 = nextStackLevel(rows, PARTS, plotArea(WORLD), ground, x, y);
    expect(l1).toBe(l0 + 1);
    expect(canPlace(rows, ctx(), { part: "kuutio", x, y, level: l1, rot: 0, material: "sininen" })).toEqual({ ok: true });
  });
});

describe("rakentaminen", () => {
  it("lattia, seinä ja katto samaan ruutuun", () => {
    let rows: PartRow[] = [];
    for (const part of [
      { part: "lattia", rot: 0 },
      { part: "seina", rot: 0 },
      { part: "katto", rot: 0 },
    ] as const) {
      const row = { ...part, x: P.x + 1, y: P.y + 1, level: 0, material: PARTS[part.part].materials[0] };
      expect(canPlace(rows, ctx(), row)).toEqual({ ok: true });
      rows = add(rows, row);
    }
    expect(canPlace(rows, ctx(), { part: "lattia", x: P.x + 1, y: P.y + 1, level: 0, rot: 0, material: "lankku" })).toEqual({
      ok: false,
      reason: "occupied",
    });
  });

  it("seinän kierto osuu oikeaan reunaan ja naapurin reuna on sama", () => {
    const rows = add([], { part: "seina", x: P.x + 2, y: P.y + 2, level: 0, rot: 2, material: "lankku" });
    const r = canPlace(rows, ctx(), { part: "seina", x: P.x + 2, y: P.y + 3, level: 0, rot: 0, material: "lankku" });
    expect(r).toEqual({ ok: false, reason: "occupied" });
    expect(canPlace(rows, ctx(), { part: "seina", x: P.x + 2, y: P.y + 2, level: 0, rot: 1, material: "lankku" })).toEqual({ ok: true });
  });

  it("2×2-osa varaa neljä ruutua myös kierrettynä", () => {
    const rows = add([], { part: "pelto", x: P.x + 4, y: P.y + 4, level: 0, rot: 1, material: "multa" });
    expect(occupancy(rows, PARTS).size).toBe(4);
    expect(canPlace(rows, ctx(), { part: "pesa", x: P.x + 5, y: P.y + 5, level: 0, rot: 0, material: "olki" }).ok).toBe(false);
  });

  it("huonekalu vaatii lattian, ja tontin ulkopuolelle ei voi rakentaa", () => {
    expect(canPlace([], ctx(), { part: "sanky", x: P.x, y: P.y, level: 0, rot: 0, material: "punainen" })).toEqual({
      ok: false,
      reason: "noFloor",
    });
    expect(canPlace([], ctx(), { part: "lattia", x: P.x - 1, y: P.y, level: 0, rot: 0, material: "lankku" })).toEqual({
      ok: false,
      reason: "outside",
    });
  });

  it("lukitut osat ja kuutiot tarkistetaan", () => {
    expect(canPlace([], ctx(100), { part: "majakka", x: P.x, y: P.y, level: 0, rot: 0, material: "kulta" })).toEqual({
      ok: false,
      reason: "locked",
    });
    expect(canPlace([], ctx(100, ["majakka"]), { part: "majakka", x: P.x, y: P.y, level: 0, rot: 0, material: "kulta" }).ok).toBe(true);
    expect(canPlace([], ctx(0), { part: "lattia", x: P.x, y: P.y, level: 0, rot: 0, material: "lankku" })).toEqual({
      ok: false,
      reason: "cubes",
    });
  });

  it("silta käy vain veden päälle", () => {
    const site = WORLD.def.sites.find((s) => s.id === "silta")!;
    const sctx: PlaceCtx = { ...ctx(), area: siteArea(site) };
    expect(canPlace([], sctx, { part: "silta", x: 33, y: 27, level: 0, rot: 1, material: "lankku" })).toEqual({ ok: true });
    expect(canPlace([], sctx, { part: "lattia", x: 33, y: 27, level: 0, rot: 0, material: "lankku" })).toEqual({
      ok: false,
      reason: "outside",
    });
  });

  it("purku osuu seinään reunan läheltä, muuten esineeseen", () => {
    let rows = add([], { part: "lattia", x: P.x, y: P.y, level: 0, rot: 0, material: "lankku" });
    rows = add(rows, { part: "seina", x: P.x, y: P.y, level: 0, rot: 1, material: "lankku" });
    rows = add(rows, { part: "matto", x: P.x, y: P.y, level: 0, rot: 0, material: "punainen" });
    expect(pickPart(rows, PARTS, P.x, P.y, "E")?.part).toBe("seina");
    expect(pickPart(rows, PARTS, P.x, P.y, null)?.part).toBe("matto");
  });
});

describe("heitä-talo", () => {
  it("pesämaja mahtuu tyhjälle tontille ja alennus lasketaan", () => {
    const parts = expandPrefab(PREFABS.pesamaja, PARTS, { x: P.x + 2, y: P.y + 2 }, 0, 0);
    const full = parts.reduce((s, p) => s + PARTS[p.part].cost, 0);
    expect(prefabCost(parts, PARTS)).toBe(Math.round(full * 0.8));
    const r = canPlacePrefab([], ctx(), parts);
    expect(r.ok).toBe(true);
  });

  it("päällekkäisyys hylätään kokonaan", () => {
    const rows = add([], { part: "pesa", x: P.x + 3, y: P.y + 2, level: 0, rot: 0, material: "olki" });
    const parts = expandPrefab(PREFABS.pesamaja, PARTS, { x: P.x + 2, y: P.y + 2 }, 0, 0);
    const r = canPlacePrefab(rows, ctx(), parts);
    expect(r.ok).toBe(false);
  });

  it("kierto pitää mallin samankokoisena ja sisällä", () => {
    for (const rot of [0, 1, 2, 3] as const) {
      const parts = expandPrefab(PREFABS.pikkutalo, PARTS, { x: P.x + 5, y: P.y + 5 }, rot, 0);
      const xs = parts.map((p) => p.x);
      const ys = parts.map((p) => p.y);
      expect(Math.min(...xs)).toBe(P.x + 5);
      expect(Math.max(...xs)).toBe(P.x + 7);
      expect(Math.min(...ys)).toBe(P.y + 5);
      expect(Math.max(...ys)).toBe(P.y + 7);
      expect(canPlacePrefab([], ctx(), parts).ok).toBe(true);
    }
  });

  it("pesämaja + ikkuna = suljettu huone", () => {
    const parts = expandPrefab(PREFABS.pesamaja, PARTS, { x: P.x + 2, y: P.y + 2 }, 0, 0);
    let rows: PartRow[] = parts.map((p, i) => ({ ...p, uid: `m${i}` }));
    expect(findRooms(rows, PARTS)).toHaveLength(0);
    const m = PREFABS.pesamaja.missing!;
    rows = add(rows, { part: m.part, x: P.x + 2 + m.x, y: P.y + 2 + m.y, level: 0, rot: m.rot, material: "lankku" });
    expect(findRooms(rows, PARTS)).toHaveLength(1);
  });
});

function navWith(extra: PartRow[] = []) {
  return buildNav(WORLD, [...WORLD.worldParts, ...extra], PARTS);
}

function solve(siteId: string): PartRow[] {
  const site = WORLD.def.sites.find((s) => s.id === siteId)!;
  return site.hint.map((h, i) => ({ ...h, uid: `${siteId}${i}`, level: site.level, material: PARTS[h.part].materials[0] }));
}

describe("maailma 1", () => {
  const spawn = WORLD.spawn;
  const master = WORLD.def.npcs.find((n) => n.role === "master")!;

  it("spawnista pääsee tontille, kylään ja niitylle", () => {
    const nav = navWith();
    expect(reachable(nav, spawn, { x: P.x + 8, y: P.y + 8 })).toBe(true);
    const shop = WORLD.def.npcs.find((n) => n.role === "shop")!;
    expect(reachable(nav, spawn, { x: shop.at[0], y: shop.at[1] }, true)).toBe(true);
    expect(reachable(nav, spawn, { x: 25, y: 31 })).toBe(true);
  });

  it("mestarille pääsee vasta sillan jälkeen", () => {
    expect(reachable(navWith(), spawn, { x: master.at[0], y: master.at[1] }, true)).toBe(false);
    expect(reachable(navWith(solve("silta")), spawn, { x: master.at[0], y: master.at[1] }, true)).toBe(true);
  });

  it("kukkula avautuu portaista ja saari pilvisillasta", () => {
    const hill = { x: 19, y: 7 };
    const island = { x: 34, y: 4 };
    expect(reachable(navWith(), spawn, hill)).toBe(false);
    expect(reachable(navWith(solve("portaat")), spawn, hill)).toBe(true);
    expect(reachable(navWith(solve("portaat")), spawn, island)).toBe(false);
    expect(reachable(navWith([...solve("portaat"), ...solve("pilvisilta")]), spawn, island)).toBe(true);
  });

  it("rakennuspaikat ovat ratkaistavissa sallituilla osilla ja ≤ 12 kuutiolla", () => {
    for (const site of WORLD.def.sites) {
      expect(siteCost(site, PARTS)).toBeLessThanOrEqual(12);
      let rows: PartRow[] = [];
      const sctx: PlaceCtx = { defs: PARTS, area: siteArea(site), ground, cubes: 100, unlocked: [] };
      for (const h of site.hint) {
        const row = { ...h, level: site.level, material: PARTS[h.part].materials[0] };
        expect(canPlace([...WORLD.worldParts, ...rows], sctx, row)).toEqual({ ok: true });
        rows = add(rows, row);
      }
    }
  });

  it("portaat nostavat tasoa ja reunan yli ei pääse ilman niitä", () => {
    const nav = navWith(solve("portaat"));
    expect(canStep(nav, { x: 21, y: 14 }, { x: 21, y: 13 })).toBe(true);
    expect(canStep(nav, { x: 20, y: 14 }, { x: 20, y: 13 })).toBe(false);
    expect(surfaceAt(nav, 21.5, 14.99)).toBeCloseTo(0, 1);
    expect(surfaceAt(nav, 21.5, 14.01)).toBeCloseTo(1, 1);
    expect(findPath(nav, { x: 21, y: 15 }, { x: 21, y: 12 })?.length).toBe(4);
  });

  it("seinä estää kävelyn mutta ovi päästää läpi", () => {
    const base = { x: P.x + 6, y: P.y + 6 };
    const wall = [{ uid: "w", part: "seina", x: base.x, y: base.y, level: 0, rot: 1 as const, material: "lankku" }];
    const door = [{ uid: "d", part: "ovi", x: base.x, y: base.y, level: 0, rot: 1 as const, material: "lankku" }];
    expect(canStep(navWith(wall), base, { x: base.x + 1, y: base.y })).toBe(false);
    expect(canStep(navWith(door), base, { x: base.x + 1, y: base.y })).toBe(true);
  });
});

describe("mittely ja nappaus", () => {
  const party = [{ uid: "a", species: "roiskuri", level: 5 }];

  it("väsymys ja herkku nostavat todennäköisyyttä, kolmas yritys onnistuu", () => {
    const { state } = createBattle(C, "wild", party, [{ uid: "w", species: "kipinapupu", level: 3 }], 1);
    const fresh = captureChance(state, 0);
    const tired = { ...state, foe: state.foe.map((f) => ({ ...f, hp: Math.ceil(f.max / 4) })) };
    expect(captureChance(tired, 0)).toBeGreaterThan(fresh);
    expect(captureChance({ ...state, calm: 0.25 }, 0)).toBeGreaterThan(fresh);
    expect(captureChance({ ...state, attempts: 2 }, 0)).toBe(1);
  });

  it("sama siemen antaa saman tuloksen", () => {
    const run = () => {
      let { state } = createBattle(C, "wild", party, [{ uid: "w", species: "kipinapupu", level: 3 }], 42);
      const log: string[] = [];
      for (let i = 0; i < 20 && !state.outcome && !state.foeTired; i += 1) {
        const r = step(C, state, { t: "move", move: "roiske" });
        state = r.state;
        log.push(...r.events.map((e) => e.t));
      }
      return { log, hp: state.foe[0].hp };
    };
    expect(run()).toEqual(run());
  });

  it("väsynyt villi kaveri jää odottamaan ja nappaus onnistuu", () => {
    let { state } = createBattle(C, "wild", [{ uid: "a", species: "roiskuri", level: 20 }], [{ uid: "w", species: "kipinapupu", level: 2 }], 7);
    for (let i = 0; i < 10 && !state.foeTired; i += 1) state = step(C, state, { t: "move", move: "aalto" }).state;
    expect(state.foeTired).toBe(true);
    expect(state.outcome).toBeNull();
    const r = step(C, state, { t: "throw", timing: 0 });
    expect(r.state.outcome).toBe("caught");
  });

  it("mestarilla on kolme vaihetta", () => {
    const team = WORLD.def.master.team.map((m, i) => ({ uid: `m${i}`, species: m.species, level: m.level }));
    let { state } = createBattle(C, "master", [{ uid: "a", species: "aaltoroiskuri", level: 25 }], team, 3);
    const enters: number[] = [];
    for (let i = 0; i < 30 && !state.outcome; i += 1) {
      const r = step(C, state, { t: "move", move: "aalto" in state.player[0].uses && state.player[0].uses.aalto > 0 ? "aalto" : "roiske" });
      state = r.state;
      for (const e of r.events) if (e.t === "enter" && e.side === "foe") enters.push(e.index);
    }
    expect(state.outcome).toBe("won");
    expect(enters).toEqual([1, 2]);
  });
});

describe("rakennukset", () => {
  it("pelto kasvaa ajan kuluessa", () => {
    expect(fieldState(undefined, 0).stage).toBe("empty");
    expect(fieldState(0, FIELD_MS / 2).stage).toBe("growing");
    expect(fieldState(0, FIELD_MS).stage).toBe("ready");
  });

  it("majakka kutsuu tyypin rakenteiden mukaan", () => {
    const rows: PartRow[] = [
      { uid: "a", part: "silta", x: 0, y: 0, level: 0, rot: 0, material: "lankku" },
      { uid: "b", part: "silta", x: 1, y: 0, level: 0, rot: 0, material: "lankku" },
    ];
    const score = beaconAttraction(rows, PARTS);
    expect(beaconPick(score, 0.5)).toBe("vesi");
    expect(beaconPick(beaconAttraction([], PARTS), 0.5)).toBe("pilvi");
  });
});

describe("tehtävät ja ensimmäinen kokemus", () => {
  const facts: QuestFacts = { partCounts: {}, hasRoom: false, sites: [], caught: 0, harvests: 0, feeds: 0, badges: [] };

  it("tehtävät etenevät järjestyksessä", () => {
    expect(QUESTS).toHaveLength(10);
    expect(activeQuest(QUESTS, [])?.id).toBe("q_pesa");
    expect(isDone(QUESTS[0], facts)).toBe(false);
    expect(isDone(QUESTS[0], { ...facts, partCounts: { pesa: 1 } })).toBe(true);
    expect(activeQuest(QUESTS, ["q_pesa"])?.id).toBe("q_talo");
    expect(activeQuest(QUESTS, QUESTS.map((q) => q.id))).toBeNull();
  });

  it("tilakone etenee vain oikeista tapahtumista", () => {
    expect(ftueNext("avatar", { t: "cubeTapped" })).toBe("avatar");
    expect(ftueNext("throwHouse", { t: "prefabPlaced", prefab: "pikkutalo" })).toBe("throwHouse");
    expect(ftueNext("throwHouse", { t: "prefabPlaced", prefab: "pesamaja" })).toBe("addWindow");
    expect(ftueNext("addWindow", { t: "partPlaced", part: "seina" })).toBe("addWindow");
    expect(ftueNext("addWindow", { t: "partPlaced", part: "ikkuna" })).toBe("wild");
    expect(ftueNext("wild", { t: "skip" })).toBe("done");
    const events = [
      { t: "avatarChosen" },
      { t: "cubeTapped" },
      { t: "hatched" },
      { t: "named" },
      { t: "prefabPlaced", prefab: "pesamaja" },
      { t: "partPlaced", part: "ikkuna" },
      { t: "caught" },
      { t: "hookSeen" },
    ] as const;
    let s = FTUE_ORDER[0];
    for (const e of events) s = ftueNext(s, e);
    expect(s).toBe("done");
  });
});

describe("vanhat kaverit", () => {
  it("v0.5-kaverit siirtyvät uusiin linjoihin vaiheen mukaan", () => {
    const stages = { kipinapupu: ["kipinapupu", "liekkipupu", "aurinkopupu"], boksikoira: ["boksikoira", "boksivahti", "boksisankari"] };
    const info = (s: string) => ({ liekkikettu: { type: "kipina", stage: 2 }, pahvipupu: { type: "nappi", stage: 1 } })[s] ?? null;
    const out = legacyFriends(
      { pets: [{ species: "liekkikettu", nickname: "Liekki", level: 12 }, { species: "pahvipupu", nickname: "Pahvi", level: 3 }] },
      info,
      stages,
    );
    expect(out.map((p) => p.species)).toEqual(["liekkipupu", "boksikoira"]);
  });
});
