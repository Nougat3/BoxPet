import { DIR_VEC, DIRS, edgeKey, rotDir, type PartDef, type PartRow } from "./build";
import type { PetType, Tile } from "./types";
import { key } from "./world";

export const FIELD_MS = 90_000;
export const FIELD_YIELD = 3;
export const BEACON_MS = 120_000;
export const BEACON_MAX_WAITING = 2;
export const NEST_REST = 40;
export const PLAY_AMOUNT = 35;

export type FieldState = { stage: "empty" } | { stage: "growing"; progress: number } | { stage: "ready" };

export function fieldState(plantedAt: number | undefined, now: number): FieldState {
  if (plantedAt === undefined) return { stage: "empty" };
  const progress = (now - plantedAt) / FIELD_MS;
  return progress >= 1 ? { stage: "ready" } : { stage: "growing", progress: Math.max(0, progress) };
}

export type Room = { tiles: Tile[]; hasDoor: boolean; furniture: string[] };

/** Enclosed rooms: floor + roof tiles fully bounded by walls, with at least one door. */
export function findRooms(rows: PartRow[], defs: Record<string, PartDef>): Room[] {
  const floors = new Set<string>();
  const roofs = new Set<string>();
  const edges = new Map<string, PartDef>();
  const objects = new Map<string, string[]>();
  for (const r of rows) {
    const d = defs[r.part];
    if (!d) continue;
    if (d.slot === "floor" && !d.climb) floors.add(`${key(r.x, r.y)},${r.level}`);
    if (d.slot === "roof") roofs.add(`${key(r.x, r.y)},${r.level}`);
    if (d.slot === "wall" && d.id !== "aita") edges.set(edgeKey(r.x, r.y, rotDir(r.rot), r.level), d);
    if (d.slot === "object") {
      const k = `${key(r.x, r.y)},${r.level}`;
      objects.set(k, [...(objects.get(k) ?? []), d.id]);
    }
  }
  const indoor = [...floors].filter((k) => roofs.has(k));
  const seen = new Set<string>();
  const rooms: Room[] = [];
  for (const start of indoor) {
    if (seen.has(start)) continue;
    const [sx, sy, level] = start.split(",").map(Number);
    const stack: Tile[] = [{ x: sx, y: sy }];
    const tiles: Tile[] = [];
    let closed = true;
    let hasDoor = false;
    const furniture: string[] = [];
    seen.add(start);
    while (stack.length > 0) {
      const t = stack.pop()!;
      tiles.push(t);
      furniture.push(...(objects.get(`${key(t.x, t.y)},${level}`) ?? []));
      for (const d of DIRS) {
        const wall = edges.get(edgeKey(t.x, t.y, d, level));
        const n = { x: t.x + DIR_VEC[d].x, y: t.y + DIR_VEC[d].y };
        const nk = `${key(n.x, n.y)},${level}`;
        if (wall) {
          if (wall.passable) hasDoor = true;
          continue;
        }
        if (!floors.has(nk) || !roofs.has(nk)) {
          closed = false;
          continue;
        }
        if (!seen.has(nk)) {
          seen.add(nk);
          stack.push(n);
        }
      }
    }
    if (closed && hasDoor) rooms.push({ tiles, hasDoor, furniture });
  }
  return rooms;
}

/** A nest inside a room with a bed and a food bowl doubles friendship growth. */
export function cozyNest(rooms: Room[], nest: Tile) {
  return rooms.some(
    (r) =>
      r.tiles.some((t) => t.x === nest.x && t.y === nest.y) && r.furniture.includes("sanky") && r.furniture.includes("ruokakuppi"),
  );
}

/** Which type of wild BoxPet the beacon calls, based on what the child has built (PS 5.2). */
export function beaconAttraction(rows: PartRow[], defs: Record<string, PartDef>): Record<PetType, number> {
  const score: Record<PetType, number> = { vesi: 0, aurinko: 0, metsa: 0, kivi: 0, ukkonen: 0, pilvi: 0 };
  for (const r of rows) {
    const d = defs[r.part];
    if (!d) continue;
    if (d.id === "silta") score.vesi += 2;
    if (d.id === "pelto") score.metsa += 3;
    if (d.id === "kukka") score.metsa += 1;
    if (d.id === "lyhty" || d.id === "lamppu") score.aurinko += 2;
    if (d.id === "ikkuna") score.aurinko += 1;
    if (d.id === "katto" || d.id === "portaat") score.pilvi += 1;
    if (d.slot === "wall" && r.material === "kivi") score.kivi += 1;
    if (d.slot === "floor" && r.material === "kivi") score.kivi += 1;
  }
  return score;
}

export const BEACON_SPECIES: Record<PetType, string> = {
  vesi: "roiskuri",
  aurinko: "kipinapupu",
  metsa: "lehtinorsu",
  kivi: "mokky",
  ukkonen: "voltkettu",
  pilvi: "boksikoira",
};

export function beaconPick(score: Record<PetType, number>, roll: number): PetType {
  const entries = (Object.entries(score) as [PetType, number][]).filter(([, v]) => v > 0);
  if (entries.length === 0) return "pilvi";
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let r = roll * total;
  for (const [t, v] of entries) {
    r -= v;
    if (r <= 0) return t;
  }
  return entries[entries.length - 1][0];
}
