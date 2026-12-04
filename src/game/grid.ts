import type { Tile } from "./types";

export type GridSize = { w: number; h: number };
export type Blocker = { x: number; y: number; w: number; h: number; id: string };

export const VILLAGE_GRID: GridSize = { w: 20, h: 20 };
export const AREA_GRID: GridSize = { w: 24, h: 24 };

export function tileToWorld(x: number, y: number, g: GridSize = VILLAGE_GRID): [number, number] {
  return [x - g.w / 2 + 0.5, y - g.h / 2 + 0.5];
}

export function footprintCenter(x: number, y: number, w: number, h: number, g: GridSize = VILLAGE_GRID): [number, number] {
  return [x + w / 2 - g.w / 2, y + h / 2 - g.h / 2];
}

export function worldToTile(wx: number, wz: number, g: GridSize = VILLAGE_GRID): Tile {
  return { x: Math.floor(wx + g.w / 2), y: Math.floor(wz + g.h / 2) };
}

export function inBounds(x: number, y: number, g: GridSize = VILLAGE_GRID) {
  return x >= 0 && y >= 0 && x < g.w && y < g.h;
}

export function buildOccupancy(blockers: Blocker[]): Set<string> {
  const occ = new Set<string>();
  for (const b of blockers) {
    for (let dx = 0; dx < b.w; dx += 1) {
      for (let dy = 0; dy < b.h; dy += 1) occ.add(`${b.x + dx},${b.y + dy}`);
    }
  }
  return occ;
}

export function occupancyOwners(blockers: Blocker[]): Map<string, string> {
  const occ = new Map<string, string>();
  for (const b of blockers) {
    for (let dx = 0; dx < b.w; dx += 1) {
      for (let dy = 0; dy < b.h; dy += 1) occ.set(`${b.x + dx},${b.y + dy}`, b.id);
    }
  }
  return occ;
}

export function canPlace(
  occ: Map<string, string>,
  pathKeys: Set<string>,
  x: number,
  y: number,
  w: number,
  h: number,
  ignoreId?: string,
) {
  for (let dx = 0; dx < w; dx += 1) {
    for (let dy = 0; dy < h; dy += 1) {
      const tx = x + dx;
      const ty = y + dy;
      if (!inBounds(tx, ty)) return false;
      const key = `${tx},${ty}`;
      if (pathKeys.has(key)) return false;
      const owner = occ.get(key);
      if (owner && owner !== ignoreId) return false;
    }
  }
  return true;
}

export function nearestFree(blocked: Set<string>, target: Tile, g: GridSize = VILLAGE_GRID): Tile | null {
  if (inBounds(target.x, target.y, g) && !blocked.has(`${target.x},${target.y}`)) return target;
  for (let r = 1; r < 6; r += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const t = { x: target.x + dx, y: target.y + dy };
        if (inBounds(t.x, t.y, g) && !blocked.has(`${t.x},${t.y}`)) return t;
      }
    }
  }
  return null;
}

/** Nearest free tile orthogonally next to a blocked target, preferring ones close to `from`. */
export function besideTile(blocked: Set<string>, target: Tile, from: Tile, g: GridSize = VILLAGE_GRID): Tile | null {
  const options = [
    { x: target.x, y: target.y + 1 },
    { x: target.x + 1, y: target.y },
    { x: target.x - 1, y: target.y },
    { x: target.x, y: target.y - 1 },
  ].filter((t) => inBounds(t.x, t.y, g) && !blocked.has(`${t.x},${t.y}`));
  options.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
  for (const o of options) {
    if (o.x === from.x && o.y === from.y) return o;
    if (findPath(blocked, from, o, g).length > 0) return o;
  }
  return null;
}

/** A* on 8-connected grid without corner cutting. Returns tiles after start. */
export function findPath(blocked: Set<string>, start: Tile, goal: Tile, g: GridSize = VILLAGE_GRID): Tile[] {
  const key = (t: Tile) => `${t.x},${t.y}`;
  const startKey = key(start);
  const goalKey = key(goal);
  if (startKey === goalKey) return [];

  const open = new Map<string, Tile>([[startKey, start]]);
  const came = new Map<string, string>();
  const gScore = new Map<string, number>([[startKey, 0]]);
  const f = new Map<string, number>([[startKey, heuristic(start, goal)]]);
  const isBlocked = (x: number, y: number) => !inBounds(x, y, g) || (blocked.has(`${x},${y}`) && `${x},${y}` !== goalKey);

  let guard = 0;
  while (open.size > 0 && guard < 6000) {
    guard += 1;
    let currentKey = "";
    let best = Infinity;
    for (const [k] of open) {
      const score = f.get(k) ?? Infinity;
      if (score < best) {
        best = score;
        currentKey = k;
      }
    }
    const current = open.get(currentKey)!;
    if (currentKey === goalKey) {
      const path: Tile[] = [];
      let k: string | undefined = currentKey;
      while (k && k !== startKey) {
        const [x, y] = k.split(",").map(Number);
        path.unshift({ x, y });
        k = came.get(k);
      }
      return path;
    }
    open.delete(currentKey);

    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (dx === 0 && dy === 0) continue;
        const nx = current.x + dx;
        const ny = current.y + dy;
        if (isBlocked(nx, ny)) continue;
        if (dx !== 0 && dy !== 0 && (isBlocked(current.x + dx, current.y) || isBlocked(current.x, current.y + dy))) {
          continue;
        }
        const nk = `${nx},${ny}`;
        const tentative = (gScore.get(currentKey) ?? Infinity) + (dx !== 0 && dy !== 0 ? 1.414 : 1);
        if (tentative < (gScore.get(nk) ?? Infinity)) {
          came.set(nk, currentKey);
          gScore.set(nk, tentative);
          f.set(nk, tentative + heuristic({ x: nx, y: ny }, goal));
          open.set(nk, { x: nx, y: ny });
        }
      }
    }
  }
  return [];
}

function heuristic(a: Tile, b: Tile) {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
}
