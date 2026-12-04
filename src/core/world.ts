import type { AreaDef, Corner, Rect } from "./types";

export type TileKind = "ground" | "path" | "grass" | "water";
export type XY = [number, number];

export type AreaMap = {
  w: number;
  h: number;
  kinds: TileKind[][];
  paths: XY[];
  grassTiles: XY[];
  /** Tiles blocked by terrain or props; entity tiles are added separately. */
  terrainBlocked: Set<string>;
  border: XY[];
  nookRing: XY[];
  nookInside: XY[];
  obstacle: XY;
  loot: XY;
  entityTiles: Map<string, string>;
};

export const key = (x: number, y: number) => `${x},${y}`;

function rectTiles(r: Rect): XY[] {
  const out: XY[] = [];
  for (let x = r.x; x < r.x + r.w; x += 1) for (let y = r.y; y < r.y + r.h; y += 1) out.push([x, y]);
  return out;
}

export function expandSegments(segments: { from: XY; to: XY }[]): XY[] {
  const out: XY[] = [];
  const seen = new Set<string>();
  for (const seg of segments) {
    let [x, y] = seg.from;
    const [x1, y1] = seg.to;
    for (;;) {
      if (!seen.has(key(x, y))) {
        seen.add(key(x, y));
        out.push([x, y]);
      }
      if (x === x1 && y === y1) break;
      if (x !== x1) x += Math.sign(x1 - x);
      else y += Math.sign(y1 - y);
    }
  }
  return out;
}

export function nook(corner: Corner, w: number, h: number) {
  const left = corner === "nw" || corner === "sw";
  const top = corner === "nw" || corner === "ne";
  const xs = left ? [1, 2, 3] : [w - 4, w - 3, w - 2];
  const ys = top ? [1, 2, 3] : [h - 4, h - 3, h - 2];
  const ringX = left ? 4 : w - 5;
  const ringY = top ? 4 : h - 5;
  const inside: XY[] = [];
  for (const x of xs) for (const y of ys) inside.push([x, y]);
  const ring: XY[] = [];
  for (const y of [...ys, ringY]) ring.push([ringX, y]);
  for (const x of xs) ring.push([x, ringY]);
  const obstacle: XY = [ringX, ys[1]];
  const loot: XY = [xs[1], ys[1]];
  return { inside, ring, obstacle, loot };
}

export function buildAreaMap(area: AreaDef): AreaMap {
  const [w, h] = area.size;
  const kinds: TileKind[][] = Array.from({ length: w }, () => Array.from({ length: h }, () => "ground" as TileKind));
  const paths = expandSegments(area.paths);
  const grassTiles = area.grass.flatMap(rectTiles);
  for (const [x, y] of grassTiles) kinds[x][y] = "grass";
  for (const [x, y] of paths) kinds[x][y] = "path";
  const waterTiles = area.water.flatMap(rectTiles);
  for (const [x, y] of waterTiles) kinds[x][y] = "water";

  const terrainBlocked = new Set<string>();
  const border: XY[] = [];
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < h; y += 1) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        border.push([x, y]);
        terrainBlocked.add(key(x, y));
      }
    }
  }
  for (const [x, y] of waterTiles) terrainBlocked.add(key(x, y));
  for (const [x, y] of area.rocks) terrainBlocked.add(key(x, y));
  for (const d of area.decor) {
    if (d.type !== "flowerbed") terrainBlocked.add(key(d.at[0], d.at[1]));
  }

  const n = nook(area.secret.corner, w, h);
  for (const [x, y] of n.ring) terrainBlocked.add(key(x, y));

  const entityTiles = new Map<string, string>();
  const put = (at: XY, id: string) => entityTiles.set(key(at[0], at[1]), id);
  put(area.home, "home");
  put(area.shop.at, "shop");
  put(area.master.at, `trainer:${area.master.id}`);
  for (const t of area.trainers) put(t.at, `trainer:${t.id}`);
  for (const c of area.chests) put(c.at, `chest:${c.id}`);
  put(n.loot, `chest:${area.secret.id}`);
  if (area.next) put(area.next.at, "gate");
  if (area.legend) put(area.legend.at, "legend");

  return {
    w,
    h,
    kinds,
    paths,
    grassTiles,
    terrainBlocked,
    border,
    nookRing: n.ring,
    nookInside: n.inside,
    obstacle: n.obstacle,
    loot: n.loot,
    entityTiles,
  };
}

/** Blocked tiles for walking given which obstacle states are active. */
export function blockedSet(map: AreaMap, obstacleCleared: boolean): Set<string> {
  const out = new Set(map.terrainBlocked);
  for (const k of map.entityTiles.keys()) out.add(k);
  if (obstacleCleared) out.delete(key(map.obstacle[0], map.obstacle[1]));
  return out;
}

export function sightTiles(at: XY, facing: "up" | "down" | "left" | "right", sight: number): XY[] {
  const [dx, dy] = facing === "up" ? [0, -1] : facing === "down" ? [0, 1] : facing === "left" ? [-1, 0] : [1, 0];
  return Array.from({ length: sight }, (_, i) => [at[0] + dx * (i + 1), at[1] + dy * (i + 1)] as XY);
}

export function reachable(blocked: Set<string>, w: number, h: number, start: XY): Set<string> {
  const seen = new Set<string>([key(start[0], start[1])]);
  const queue: XY[] = [start];
  while (queue.length) {
    const [x, y] = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const k = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen.has(k) || blocked.has(k)) continue;
      seen.add(k);
      queue.push([nx, ny]);
    }
  }
  return seen;
}
