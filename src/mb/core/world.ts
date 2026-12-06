import { Rng } from "@/core/rng";
import { expandPrefab, type BuildArea, type GroundInfo, type PartDef, type PartRow, type PrefabDef, type Rect } from "./build";
import type { Rot, Tile } from "./types";

export type TileKind = "grass" | "tall" | "path" | "sand" | "water" | "tree" | "rock" | "flower" | "void";

type RectTuple = [number, number, number, number];
type Pair = [number, number];

export type SiteDef = {
  id: string;
  name: string;
  emoji: string;
  rect: RectTuple;
  level: number;
  allowed: string[];
  hint: { part: string; x: number; y: number; rot: Rot }[];
  from: Pair;
  to: Pair;
  opens: string;
};

export type NpcDef = { id: string; name: string; role: "guide" | "shop" | "master"; at: Pair; facing: "up" | "down" | "left" | "right" };
export type ChestDef = { id: string; at: Pair; cubes: number; coins?: number };
export type WildEntry = { species: string; levels: Pair; weight: number };
export type WildZone = { id: string; rect: RectTuple; max: number; table: WildEntry[] };
export type MasterDef = {
  id: string;
  name: string;
  badge: string;
  badgeEmoji: string;
  team: { species: string; level: number }[];
  reward: { coins: number; cubes: number };
};

type WorldPartDef =
  | { part: string; x: number; y: number; level: number; rot: Rot; material?: string }
  | { prefab: string; x: number; y: number; rot: Rot; material?: string };

export type WorldDef = {
  id: string;
  name: string;
  size: Pair;
  spawn: Pair;
  plot: RectTuple;
  paint: { kind: TileKind; level: number; rect: RectTuple }[];
  scatter: { kind: TileKind; rect: RectTuple; density: number; seed: number }[];
  sites: SiteDef[];
  worldParts: WorldPartDef[];
  npcs: NpcDef[];
  portal: Pair;
  chests: ChestDef[];
  wildZones: WildZone[];
  master: MasterDef;
  cubes: { count: number; seed: number };
};

export type WorldMap = {
  def: WorldDef;
  w: number;
  h: number;
  kind: TileKind[];
  level: number[];
  spawn: Tile;
  plot: Rect;
  worldParts: PartRow[];
  cubeSpots: Tile[];
  /** Tiles taken by NPCs, chests and the portal. */
  props: Set<string>;
};

export const VOID_LEVEL = -10;

export function key(x: number, y: number) {
  return `${x},${y}`;
}

export function toRect([x, y, w, h]: RectTuple): Rect {
  return { x, y, w, h };
}

export function inRect(r: Rect, x: number, y: number) {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

const STANDABLE: Record<TileKind, boolean> = {
  grass: true,
  tall: true,
  path: true,
  sand: true,
  flower: true,
  water: false,
  tree: false,
  rock: false,
  void: false,
};

export function isStandable(k: TileKind) {
  return STANDABLE[k];
}

export function loadWorld(def: WorldDef, defs: Record<string, PartDef>, prefabs: Record<string, PrefabDef>): WorldMap {
  const [w, h] = def.size;
  const kind: TileKind[] = new Array(w * h).fill("grass");
  const level: number[] = new Array(w * h).fill(0);
  for (const p of def.paint) {
    const [rx, ry, rw, rh] = p.rect;
    for (let y = ry; y < ry + rh; y += 1)
      for (let x = rx; x < rx + rw; x += 1) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        kind[y * w + x] = p.kind;
        level[y * w + x] = p.kind === "void" ? VOID_LEVEL : p.level;
      }
  }

  const plot = toRect(def.plot);
  const props = new Set<string>([
    ...def.npcs.map((n) => key(...n.at)),
    ...def.chests.map((c) => key(...c.at)),
    key(...def.portal),
  ]);
  const reserved = new Set<string>();
  const reserve = (x: number, y: number, r = 1) => {
    for (let dy = -r; dy <= r; dy += 1) for (let dx = -r; dx <= r; dx += 1) reserved.add(key(x + dx, y + dy));
  };
  for (let i = 0; i < w * h; i += 1) if (kind[i] === "path") reserve(i % w, Math.floor(i / w));
  for (const s of def.sites) {
    const r = toRect(s.rect);
    for (let y = r.y; y < r.y + r.h; y += 1) for (let x = r.x; x < r.x + r.w; x += 1) reserve(x, y);
    reserve(...s.from);
    reserve(...s.to);
  }
  for (const p of props) reserve(...(p.split(",").map(Number) as Pair));
  reserve(...def.spawn);

  const worldParts: PartRow[] = [];
  let seq = 0;
  for (const wp of def.worldParts) {
    if ("prefab" in wp) {
      const prefab = prefabs[wp.prefab];
      const rows = expandPrefab(prefab, defs, { x: wp.x, y: wp.y }, wp.rot, level[wp.y * w + wp.x], wp.material);
      for (const r of rows) worldParts.push({ ...r, uid: `world${seq++}`, locked: true });
      const [pw, ph] = prefab.size;
      for (let y = wp.y - 1; y <= wp.y + ph; y += 1) for (let x = wp.x - 1; x <= wp.x + pw; x += 1) reserved.add(key(x, y));
    } else {
      const d = defs[wp.part];
      worldParts.push({
        uid: `world${seq++}`,
        part: wp.part,
        x: wp.x,
        y: wp.y,
        level: wp.level,
        rot: wp.rot,
        material: wp.material ?? d.materials[0],
        locked: true,
      });
      reserve(wp.x, wp.y);
      if (d.footprint) reserve(wp.x + 1, wp.y + 1);
    }
  }

  for (const s of def.scatter) {
    const rng = new Rng(s.seed);
    const [rx, ry, rw, rh] = s.rect;
    for (let y = ry; y < ry + rh; y += 1)
      for (let x = rx; x < rx + rw; x += 1) {
        const roll = rng.next();
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const i = y * w + x;
        if (kind[i] !== "grass" || reserved.has(key(x, y)) || inRect(plot, x, y)) continue;
        if (roll < s.density) kind[i] = s.kind;
      }
  }

  const rng = new Rng(def.cubes.seed);
  const candidates: Tile[] = [];
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const k = kind[y * w + x];
      if ((k === "grass" || k === "flower") && !inRect(plot, x, y) && !props.has(key(x, y))) candidates.push({ x, y });
    }
  const cubeSpots: Tile[] = [];
  const taken = new Set<string>();
  while (cubeSpots.length < def.cubes.count && candidates.length > taken.size) {
    const t = rng.pick(candidates);
    if (taken.has(key(t.x, t.y))) continue;
    if (worldParts.some((p) => p.x === t.x && p.y === t.y)) {
      taken.add(key(t.x, t.y));
      continue;
    }
    taken.add(key(t.x, t.y));
    cubeSpots.push(t);
  }

  return { def, w, h, kind, level, spawn: { x: def.spawn[0], y: def.spawn[1] }, plot, worldParts, cubeSpots, props };
}

export function kindAt(m: WorldMap, x: number, y: number): TileKind {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return "void";
  return m.kind[y * m.w + x];
}

export function levelAt(m: WorldMap, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return VOID_LEVEL;
  return m.level[y * m.w + x];
}

export function groundInfo(m: WorldMap): GroundInfo {
  const protectedTiles = new Set<string>();
  for (let i = 0; i < m.w * m.h; i += 1) if (m.kind[i] === "path") protectedTiles.add(key(i % m.w, Math.floor(i / m.w)));
  for (const s of m.def.sites) {
    protectedTiles.add(key(...s.from));
    protectedTiles.add(key(...s.to));
  }
  protectedTiles.add(key(m.spawn.x, m.spawn.y));
  return {
    level: (x, y) => levelAt(m, x, y),
    solid: (x, y) => isStandable(kindAt(m, x, y)) && !m.props.has(key(x, y)),
    gap: (x, y) => {
      const k = kindAt(m, x, y);
      return k === "water" || k === "void";
    },
    protectedTile: (x, y) => protectedTiles.has(key(x, y)),
  };
}

export const PLOT_MAX_PARTS = 150;
export const CREATIVE_MAX_PARTS = 800;

export function plotArea(m: WorldMap, creative = false): BuildArea {
  if (creative) {
    return {
      id: "plot",
      rect: { x: 1, y: 1, w: Math.max(8, m.w - 2), h: Math.max(8, m.h - 2) },
      level: null,
      maxParts: CREATIVE_MAX_PARTS,
    };
  }
  return { id: "plot", rect: m.plot, level: null, maxParts: PLOT_MAX_PARTS };
}

export function siteArea(site: SiteDef): BuildArea {
  return { id: site.id, rect: toRect(site.rect), level: site.level, allowed: site.allowed, maxParts: 12 };
}

export function siteCost(site: SiteDef, defs: Record<string, PartDef>) {
  return site.hint.reduce((s, h) => s + defs[h.part].cost, 0);
}

export function zoneOf(m: WorldMap, x: number, y: number): WildZone | undefined {
  return m.def.wildZones.find((z) => inRect(toRect(z.rect), x, y));
}
