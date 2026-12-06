import type { Dir, Rot, Tile } from "./types";

export type PartSlot = "floor" | "wall" | "roof" | "object";
export type BuildingKind = "nest" | "field" | "play" | "workshop" | "beacon";

export type PartDef = {
  id: string;
  name: string;
  icon: string;
  cost: number;
  slot: PartSlot;
  tab: "palat" | "sisusta";
  footprint?: [number, number];
  walkable?: boolean;
  passable?: boolean;
  climb?: boolean;
  needsFloor?: boolean;
  overGap?: boolean;
  /** Soft cubes that stack on top of each other (Plus-Plus / LEGO feel). */
  stack?: boolean;
  building?: BuildingKind;
  unlock?: string;
  materials: string[];
};

export type PartRow = {
  uid: string;
  part: string;
  x: number;
  y: number;
  level: number;
  rot: Rot;
  material: string;
  locked?: boolean;
};

export type NewPart = Omit<PartRow, "uid">;

export type PrefabRow = { part: string; x: number; y: number; rot: Rot };
export type PrefabDef = {
  id: string;
  name: string;
  icon: string;
  size: [number, number];
  rows: PrefabRow[];
  missing?: PrefabRow;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type BuildArea = {
  id: string;
  rect: Rect;
  /** Absolute level parts are placed on; `null` follows the terrain. */
  level: number | null;
  allowed?: string[];
  maxParts: number;
};

/** What the build rules need to know about the ground under a tile. */
export type GroundInfo = {
  level: (x: number, y: number) => number;
  solid: (x: number, y: number) => boolean;
  gap: (x: number, y: number) => boolean;
  protectedTile: (x: number, y: number) => boolean;
};

export type PlaceFail = "outside" | "occupied" | "limit" | "noFloor" | "cubes" | "locked" | "blocksPath" | "ground";
export type PlaceResult = { ok: true } | { ok: false; reason: PlaceFail };

export const DIRS: Dir[] = ["N", "E", "S", "W"];
export const DIR_VEC: Record<Dir, Tile> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };

export function rotDir(rot: Rot): Dir {
  return DIRS[rot];
}

export function opposite(d: Dir): Dir {
  return DIRS[(DIRS.indexOf(d) + 2) % 4];
}

export function addRot(a: Rot, b: Rot): Rot {
  return ((a + b) % 4) as Rot;
}

/** Shared tile edge, so the south wall of one tile is the north wall of the next. */
export function edgeKey(x: number, y: number, dir: Dir, level: number) {
  switch (dir) {
    case "N":
      return `${x},${y},${level},h`;
    case "S":
      return `${x},${y + 1},${level},h`;
    case "W":
      return `${x},${y},${level},v`;
    case "E":
      return `${x + 1},${y},${level},v`;
    default: {
      const _exhaustive: never = dir;
      return _exhaustive;
    }
  }
}

export function footprintTiles(def: PartDef, x: number, y: number, rot: Rot): Tile[] {
  const [w, h] = def.footprint ?? [1, 1];
  const [fw, fh] = rot % 2 === 1 ? [h, w] : [w, h];
  const tiles: Tile[] = [];
  for (let dy = 0; dy < fh; dy += 1) for (let dx = 0; dx < fw; dx += 1) tiles.push({ x: x + dx, y: y + dy });
  return tiles;
}

export function slotKeys(def: PartDef, row: Pick<PartRow, "x" | "y" | "level" | "rot">): string[] {
  switch (def.slot) {
    case "wall":
      return [edgeKey(row.x, row.y, rotDir(row.rot), row.level)];
    case "floor":
    case "roof":
    case "object":
      return footprintTiles(def, row.x, row.y, row.rot).map((t) => `${t.x},${t.y},${row.level},${def.slot}`);
    default: {
      const _exhaustive: never = def.slot;
      return _exhaustive;
    }
  }
}

export function occupancy(rows: PartRow[], defs: Record<string, PartDef>): Map<string, string> {
  const map = new Map<string, string>();
  for (const r of rows) {
    const def = defs[r.part];
    if (!def) continue;
    for (const k of slotKeys(def, r)) map.set(k, r.uid);
  }
  return map;
}

function inRect(rect: Rect, x: number, y: number) {
  return x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h;
}

export type PlaceCtx = {
  defs: Record<string, PartDef>;
  area: BuildArea;
  ground: GroundInfo;
  cubes: number;
  unlocked: string[];
  /** Ignore the cube price, e.g. when a prefab is charged as a whole. */
  free?: boolean;
};

export function placeLevel(area: BuildArea, ground: GroundInfo, x: number, y: number) {
  return area.level ?? ground.level(x, y);
}

/** Highest stack level at a tile, or -1 if empty. */
export function stackTop(rows: PartRow[], defs: Record<string, PartDef>, x: number, y: number) {
  let top = -1;
  for (const r of rows) {
    const def = defs[r.part];
    if (!def?.stack) continue;
    if (footprintTiles(def, r.x, r.y, r.rot).some((t) => t.x === x && t.y === y)) top = Math.max(top, r.level);
  }
  return top;
}

export function nextStackLevel(rows: PartRow[], defs: Record<string, PartDef>, area: BuildArea, ground: GroundInfo, x: number, y: number) {
  const top = stackTop(rows, defs, x, y);
  return top < 0 ? placeLevel(area, ground, x, y) : top + 1;
}

export function canPlace(rows: PartRow[], ctx: PlaceCtx, row: NewPart, occ?: Map<string, string>): PlaceResult {
  const def = ctx.defs[row.part];
  if (!def) return { ok: false, reason: "outside" };
  const { area, ground } = ctx;
  if (area.allowed && !area.allowed.includes(def.id)) return { ok: false, reason: "outside" };
  if (def.unlock && !ctx.unlocked.includes(def.unlock)) return { ok: false, reason: "locked" };
  const tiles = footprintTiles(def, row.x, row.y, row.rot);
  if (!tiles.every((t) => inRect(area.rect, t.x, t.y))) return { ok: false, reason: "outside" };
  for (const t of tiles) {
    if (def.stack) {
      const expect = nextStackLevel(rows, ctx.defs, area, ground, t.x, t.y);
      if (row.level !== expect) return { ok: false, reason: "ground" };
      if (row.level > placeLevel(area, ground, t.x, t.y) + 12) return { ok: false, reason: "limit" };
      if (!ground.solid(t.x, t.y) && !ground.gap(t.x, t.y)) return { ok: false, reason: "ground" };
      continue;
    }
    if (row.level !== placeLevel(area, ground, t.x, t.y)) return { ok: false, reason: "ground" };
    const gap = ground.gap(t.x, t.y) || ground.level(t.x, t.y) < row.level;
    if (def.overGap ? !gap : gap && def.slot !== "floor") return { ok: false, reason: "ground" };
    if (!gap && !ground.solid(t.x, t.y)) return { ok: false, reason: "ground" };
    if ((def.slot === "object" || def.slot === "wall") && !def.walkable && !def.passable && ground.protectedTile(t.x, t.y)) {
      return { ok: false, reason: "blocksPath" };
    }
  }
  const occupied = occ ?? occupancy(rows, ctx.defs);
  if (def.needsFloor && !tiles.every((t) => occupied.has(`${t.x},${t.y},${row.level},floor`))) {
    return { ok: false, reason: "noFloor" };
  }
  if (slotKeys(def, row).some((k) => occupied.has(k))) return { ok: false, reason: "occupied" };
  const inArea = rows.filter((r) => !r.locked && inRect(area.rect, r.x, r.y)).length;
  if (inArea >= area.maxParts) return { ok: false, reason: "limit" };
  if (!ctx.free && ctx.cubes < def.cost) return { ok: false, reason: "cubes" };
  return { ok: true };
}

/** Topmost removable part under a pointer: walls near an edge win, then objects, roofs, floors. */
export function pickPart(
  rows: PartRow[],
  defs: Record<string, PartDef>,
  x: number,
  y: number,
  edge: Dir | null,
): PartRow | null {
  const here = rows.filter((r) => !r.locked);
  if (edge) {
    const wall = here.find(
      (r) => defs[r.part]?.slot === "wall" && edgeKey(r.x, r.y, rotDir(r.rot), r.level) === edgeKey(x, y, edge, r.level),
    );
    if (wall) return wall;
  }
  const covering = (slot: PartSlot) =>
    here.find((r) => {
      const def = defs[r.part];
      return def?.slot === slot && footprintTiles(def, r.x, r.y, r.rot).some((t) => t.x === x && t.y === y);
    });
  return covering("object") ?? covering("roof") ?? covering("floor") ?? null;
}

export function rotateOffset(dx: number, dy: number, rot: Rot): Tile {
  let x = dx;
  let y = dy;
  for (let i = 0; i < rot; i += 1) [x, y] = [-y, x];
  return { x, y };
}

/** Expands a prefab at an anchor; multi-tile parts are re-anchored to their rotated top-left tile. */
export function expandPrefab(
  prefab: PrefabDef,
  defs: Record<string, PartDef>,
  at: Tile,
  rot: Rot,
  level: number,
  material?: string,
): NewPart[] {
  const [w, h] = prefab.size;
  const corners = [rotateOffset(0, 0, rot), rotateOffset(w - 1, 0, rot), rotateOffset(0, h - 1, rot), rotateOffset(w - 1, h - 1, rot)];
  const minX = Math.min(...corners.map((c) => c.x));
  const minY = Math.min(...corners.map((c) => c.y));
  return prefab.rows.map((r) => {
    const def = defs[r.part];
    const tiles = footprintTiles(def, r.x, r.y, r.rot).map((t) => rotateOffset(t.x, t.y, rot));
    const tx = Math.min(...tiles.map((t) => t.x)) - minX;
    const ty = Math.min(...tiles.map((t) => t.y)) - minY;
    const mat = material && def.materials.includes(material) ? material : def.materials[0];
    return { part: r.part, x: at.x + tx, y: at.y + ty, level, rot: addRot(r.rot, rot), material: mat };
  });
}

export const PREFAB_DISCOUNT = 0.8;

export function prefabCost(rows: NewPart[], defs: Record<string, PartDef>) {
  return Math.round(rows.reduce((s, r) => s + defs[r.part].cost, 0) * PREFAB_DISCOUNT);
}

export function canPlacePrefab(rows: PartRow[], ctx: PlaceCtx, parts: NewPart[]): { ok: true; cost: number } | { ok: false; reason: PlaceFail; bad: NewPart[] } {
  const cost = prefabCost(parts, ctx.defs);
  const occ = occupancy(rows, ctx.defs);
  const bad: NewPart[] = [];
  let reason: PlaceFail | null = null;
  const staged: PartRow[] = [];
  for (const p of parts) {
    const r = canPlace([...rows, ...staged], { ...ctx, free: true }, p, occ);
    if (r.ok) {
      const row = { ...p, uid: `stage${staged.length}` };
      staged.push(row);
      for (const k of slotKeys(ctx.defs[p.part], row)) occ.set(k, row.uid);
    } else {
      bad.push(p);
      reason ??= r.reason;
    }
  }
  if (reason) return { ok: false, reason, bad };
  if (ctx.cubes < cost) return { ok: false, reason: "cubes", bad: [] };
  return { ok: true, cost };
}

export function refundOf(row: PartRow, defs: Record<string, PartDef>) {
  return row.locked ? 0 : defs[row.part]?.cost ?? 0;
}
