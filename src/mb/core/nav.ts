import { DIR_VEC, DIRS, edgeKey, footprintTiles, opposite, rotDir, type PartDef, type PartRow } from "./build";
import type { Dir, Tile } from "./types";
import { isStandable, key, kindAt, levelAt, type WorldMap } from "./world";

type Cell = { level: number; climb: Dir | null } | null;

export type Nav = {
  w: number;
  h: number;
  cells: Cell[];
  walls: Set<string>;
};

export function buildNav(m: WorldMap, rows: PartRow[], defs: Record<string, PartDef>): Nav {
  const cells: Cell[] = new Array(m.w * m.h).fill(null);
  for (let y = 0; y < m.h; y += 1)
    for (let x = 0; x < m.w; x += 1) {
      if (isStandable(kindAt(m, x, y)) && !m.props.has(key(x, y))) cells[y * m.w + x] = { level: levelAt(m, x, y), climb: null };
    }
  const walls = new Set<string>();
  const blocked: Tile[] = [];
  for (const r of rows) {
    const def = defs[r.part];
    if (!def) continue;
    switch (def.slot) {
      case "floor": {
        const i = r.y * m.w + r.x;
        const prev = cells[i];
        if (!prev || prev.level <= r.level) cells[i] = { level: r.level, climb: def.climb ? rotDir(r.rot) : null };
        break;
      }
      case "wall":
        if (!def.passable) walls.add(edgeKey(r.x, r.y, rotDir(r.rot), 0));
        break;
      case "object":
        if (!def.walkable) blocked.push(...footprintTiles(def, r.x, r.y, r.rot));
        break;
      case "roof":
        break;
      default: {
        const _exhaustive: never = def.slot;
        return _exhaustive;
      }
    }
  }
  for (const t of blocked) if (t.x >= 0 && t.y >= 0 && t.x < m.w && t.y < m.h) cells[t.y * m.w + t.x] = null;
  return { w: m.w, h: m.h, cells, walls };
}

export function cellAt(nav: Nav, x: number, y: number): Cell {
  if (x < 0 || y < 0 || x >= nav.w || y >= nav.h) return null;
  return nav.cells[y * nav.w + x];
}

function dirBetween(a: Tile, b: Tile): Dir | null {
  for (const d of DIRS) if (a.x + DIR_VEC[d].x === b.x && a.y + DIR_VEC[d].y === b.y) return d;
  return null;
}

/** Height of a cell's edge when leaving (or entering) through side `d`. */
function edgeHeight(c: NonNullable<Cell>, d: Dir) {
  return c.level + (c.climb === d ? 1 : 0);
}

export function canStep(nav: Nav, a: Tile, b: Tile): boolean {
  const ca = cellAt(nav, a.x, a.y);
  const cb = cellAt(nav, b.x, b.y);
  if (!ca || !cb) return false;
  const d = dirBetween(a, b);
  if (!d) return false;
  if (nav.walls.has(edgeKey(a.x, a.y, d, 0))) return false;
  return edgeHeight(ca, d) === edgeHeight(cb, opposite(d));
}

export function walkable(nav: Nav, t: Tile) {
  return cellAt(nav, t.x, t.y) !== null;
}

export function neighbors(t: Tile): Tile[] {
  return DIRS.map((d) => ({ x: t.x + DIR_VEC[d].x, y: t.y + DIR_VEC[d].y }));
}

/**
 * A* over 4-connected tiles. With `adjacent`, the goal itself may be blocked
 * and reaching any tile next to it counts.
 */
export function findPath(nav: Nav, from: Tile, to: Tile, adjacent = false, limit = 4000): Tile[] | null {
  const goalKey = key(to.x, to.y);
  const isGoal = (t: Tile) => {
    if (!adjacent) return t.x === to.x && t.y === to.y;
    return Math.abs(t.x - to.x) + Math.abs(t.y - to.y) <= 1 && walkable(nav, t);
  };
  if (isGoal(from)) return [from];
  if (!adjacent && !walkable(nav, to)) return null;
  const h = (t: Tile) => Math.abs(t.x - to.x) + Math.abs(t.y - to.y);
  const open: { t: Tile; f: number; g: number }[] = [{ t: from, f: h(from), g: 0 }];
  const came = new Map<string, string>();
  const gScore = new Map<string, number>([[key(from.x, from.y), 0]]);
  let steps = 0;
  while (open.length > 0 && steps < limit) {
    steps += 1;
    let bi = 0;
    for (let i = 1; i < open.length; i += 1) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (isGoal(cur.t)) {
      const path: Tile[] = [cur.t];
      let k = key(cur.t.x, cur.t.y);
      while (came.has(k)) {
        k = came.get(k)!;
        const [x, y] = k.split(",").map(Number);
        path.unshift({ x, y });
      }
      return path;
    }
    for (const n of neighbors(cur.t)) {
      const nk = key(n.x, n.y);
      if (nk === goalKey && adjacent) continue;
      if (!canStep(nav, cur.t, n)) continue;
      const g = cur.g + 1;
      if (g >= (gScore.get(nk) ?? Infinity)) continue;
      gScore.set(nk, g);
      came.set(nk, key(cur.t.x, cur.t.y));
      open.push({ t: n, f: g + h(n), g });
    }
  }
  return null;
}

export function reachable(nav: Nav, from: Tile, to: Tile, adjacent = false) {
  return findPath(nav, from, to, adjacent, 20000) !== null;
}

/** Ground height at a continuous tile-space point; stairs ramp along their climb direction. */
export function surfaceAt(nav: Nav, px: number, py: number): number {
  const x = Math.floor(px);
  const y = Math.floor(py);
  const c = cellAt(nav, x, y);
  if (!c) return 0;
  if (!c.climb) return c.level;
  const fx = px - x;
  const fy = py - y;
  const t = c.climb === "N" ? 1 - fy : c.climb === "S" ? fy : c.climb === "E" ? fx : 1 - fx;
  return c.level + Math.min(1, Math.max(0, t));
}

const RADIUS = 0.26;

/** Moves a point by (dx, dy) in tile space, sliding along anything it may not cross. */
export function slide(nav: Nav, px: number, py: number, dx: number, dy: number): [number, number] {
  let x = px;
  let y = py;
  const free = (probeX: number, probeY: number) => {
    const from = { x: Math.floor(x), y: Math.floor(y) };
    const to = { x: Math.floor(probeX), y: Math.floor(probeY) };
    if (from.x === to.x && from.y === to.y) return true;
    return canStep(nav, from, to);
  };
  if (dx !== 0 && free(x + dx + Math.sign(dx) * RADIUS, y)) x += dx;
  if (dy !== 0 && free(x, y + dy + Math.sign(dy) * RADIUS)) y += dy;
  return [x, y];
}
