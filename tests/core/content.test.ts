import { describe, expect, it } from "vitest";
import { BADGES, CONTENT } from "@/core/content";
import { blockedSet, buildAreaMap, key, reachable, sightTiles } from "@/core/world";

const { species, moves, items, cosmetics, trainers, areas } = CONTENT;

describe("content integrity", () => {
  it("species reference existing moves and evolutions", () => {
    for (const s of Object.values(species)) {
      for (const [, m] of s.learnset) expect(moves[m], `${s.id} → ${m}`).toBeDefined();
      if (s.evolvesTo) expect(species[s.evolvesTo.species], s.id).toBeDefined();
      expect(s.look.colors).toHaveLength(3);
    }
  });

  it("every species can attack at level 1 of its line", () => {
    for (const s of Object.values(species)) {
      const isEvolved = Object.values(species).some((o) => o.evolvesTo?.species === s.id);
      if (isEvolved) continue;
      const lvl1 = s.learnset.filter(([l]) => l <= 1).map(([, m]) => moves[m]);
      expect(lvl1.some((m) => m.category === "attack"), s.id).toBe(true);
    }
  });

  it("moves are well formed", () => {
    for (const m of Object.values(moves)) {
      if (m.category === "support") {
        expect(m.effect, m.id).toBeDefined();
        expect(m.uses, m.id).toBeGreaterThan(0);
      } else {
        expect(m.power, m.id).toBeGreaterThan(0);
      }
    }
  });

  it("trainers use known species and badges", () => {
    for (const t of Object.values(trainers)) {
      for (const p of t.team) expect(species[p.species], `${t.id} → ${p.species}`).toBeDefined();
      if (t.kind === "master") expect(BADGES[t.badge ?? ""], t.id).toBeDefined();
      for (const c of Object.values(t.outfit)) expect(cosmetics[c], `${t.id} → ${c}`).toBeDefined();
    }
  });

  it("areas reference known content", () => {
    for (const a of areas) {
      for (const w of a.wild.table) expect(species[w.species], `${a.areaId} → ${w.species}`).toBeDefined();
      for (const t of a.trainers) expect(trainers[t.id], t.id).toBeDefined();
      expect(trainers[a.master.id]?.kind).toBe("master");
      for (const c of [...a.chests, a.secret]) {
        if (c.item) expect(items[c.item], c.id).toBeDefined();
        if (c.cosmetic) expect(cosmetics[c.cosmetic], c.id).toBeDefined();
      }
      if (a.next) expect(areas.some((o) => o.areaId === a.next!.areaId)).toBe(true);
    }
  });

  it.each(areas.map((a) => [a.areaId, a] as const))("area %s is fully walkable", (_, area) => {
    const map = buildAreaMap(area);
    const tiles = new Map<string, string>();
    const claim = (x: number, y: number, what: string) => {
      const k = key(x, y);
      expect(tiles.has(k), `${area.areaId}: ${what} overlaps ${tiles.get(k)} at ${k}`).toBe(false);
      tiles.set(k, what);
    };
    for (const [k, id] of map.entityTiles) {
      const [x, y] = k.split(",").map(Number);
      claim(x, y, id);
      expect(map.terrainBlocked.has(k), `${area.areaId}: ${id} on blocked terrain`).toBe(false);
      expect(map.kinds[x][y] === "path", `${area.areaId}: ${id} on path`).toBe(false);
    }
    for (const [x, y] of map.paths) expect(map.terrainBlocked.has(key(x, y)), `path ${x},${y}`).toBe(false);
    const spawnKey = key(area.spawn[0], area.spawn[1]);
    expect(map.terrainBlocked.has(spawnKey) || map.entityTiles.has(spawnKey)).toBe(false);

    const before = reachable(blockedSet(map, false), map.w, map.h, area.spawn);
    const after = reachable(blockedSet(map, true), map.w, map.h, area.spawn);
    const adjacentReachable = (x: number, y: number, set: Set<string>) =>
      [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => set.has(key(x + dx, y + dy)));

    for (const [k, id] of map.entityTiles) {
      const [x, y] = k.split(",").map(Number);
      const set = id === `chest:${area.secret.id}` ? after : before;
      expect(adjacentReachable(x, y, set), `${area.areaId}: ${id} unreachable`).toBe(true);
      if (id === `chest:${area.secret.id}`) {
        expect(adjacentReachable(x, y, before), `${area.areaId}: secret open without clearing`).toBe(false);
      }
    }
    expect(adjacentReachable(map.obstacle[0], map.obstacle[1], before), `${area.areaId}: obstacle`).toBe(true);
    for (const [x, y] of map.grassTiles) {
      if (map.kinds[x][y] === "grass" && !map.terrainBlocked.has(key(x, y)) && !map.entityTiles.has(key(x, y))) {
        expect(before.has(key(x, y)), `${area.areaId}: grass ${x},${y}`).toBe(true);
      }
    }
  });

  it.each(areas.map((a) => [a.areaId, a] as const))("trainers in %s can see a walkable tile", (_, area) => {
    const map = buildAreaMap(area);
    const walk = reachable(blockedSet(map, false), map.w, map.h, area.spawn);
    for (const t of area.trainers) {
      const seen = sightTiles(t.at, t.facing, t.sight).filter(([x, y]) => walk.has(key(x, y)));
      expect(seen.length, t.id).toBeGreaterThan(0);
    }
  });
});
