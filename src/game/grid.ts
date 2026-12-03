import { GRID } from "./content";
import type { Tile } from "./types";

export type Blocker = { x: number; y: number; w: number; h: number; id: string };

export function tileToWorld(x: number, y: number): [number, number] {
  return [x - GRID.w / 2 + 0.5, y - GRID.h / 2 + 0.5];
}

export function footprintCenter(x: number, y: number, w: number, h: number): [number, number] {
  return [x + w / 2 - GRID.w / 2, y + h / 2 - GRID.h / 2];
}

export function worldToTile(wx: number, wz: number): Tile {
  return { x: Math.floor(wx + GRID.w / 2), y: Math.floor(wz + GRID.h / 2) };
}

export function inBounds(x: number, y: number) {
  return x >= 0 && y >= 0 && x < GRID.w && y < GRID.h;
}

export function buildOccupancy(blockers: Blocker[]): Map<string, string> {
  const occ = new Map<string, string>();
  for (const b of blockers) {
    for (let dx = 0; dx < b.w; dx += 1) {
      for (let dy = 0; dy < b.h; dy += 1) {
        occ.set(`${b.x + dx},${b.y + dy}`, b.id);
      }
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

export function nearestFree(occ: Map<string, string>, target: Tile): Tile | null {
  if (inBounds(target.x, target.y) && !occ.has(`${target.x},${target.y}`)) return target;
  for (let r = 1; r < 6; r += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const t = { x: target.x + dx, y: target.y + dy };
        if (inBounds(t.x, t.y) && !occ.has(`${t.x},${t.y}`)) return t;
      }
    }
  }
  return null;
}

/** A* on 8-connected grid without corner cutting. Returns tiles after start. */
export function findPath(occ: Map<string, string>, start: Tile, goal: Tile): Tile[] {
  const key = (t: Tile) => `${t.x},${t.y}`;
  const startKey = key(start);
  const goalKey = key(goal);
  if (startKey === goalKey) return [];

  const open = new Map<string, Tile>([[startKey, start]]);
  const came = new Map<string, string>();
  const g = new Map<string, number>([[startKey, 0]]);
  const f = new Map<string, number>([[startKey, heuristic(start, goal)]]);
  const blocked = (x: number, y: number) =>
    !inBounds(x, y) || (occ.has(`${x},${y}`) && `${x},${y}` !== goalKey);

  let guard = 0;
  while (open.size > 0 && guard < 4000) {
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
        if (blocked(nx, ny)) continue;
        if (dx !== 0 && dy !== 0 && (blocked(current.x + dx, current.y) || blocked(current.x, current.y + dy))) {
          continue;
        }
        const nk = `${nx},${ny}`;
        const tentative = (g.get(currentKey) ?? Infinity) + (dx !== 0 && dy !== 0 ? 1.414 : 1);
        if (tentative < (g.get(nk) ?? Infinity)) {
          came.set(nk, currentKey);
          g.set(nk, tentative);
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
