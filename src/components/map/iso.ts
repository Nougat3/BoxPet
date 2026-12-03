export const TILE_W = 88;
export const TILE_H = 44;

export function isoToScreen(
  gridX: number,
  gridY: number,
  originX: number,
  originY: number,
  tileW = TILE_W,
  tileH = TILE_H,
) {
  return {
    x: (gridX - gridY) * (tileW / 2) + originX,
    y: (gridX + gridY) * (tileH / 2) + originY,
  };
}

export function screenToIso(
  screenX: number,
  screenY: number,
  originX: number,
  originY: number,
  tileW = TILE_W,
  tileH = TILE_H,
) {
  const x = screenX - originX;
  const y = screenY - originY;
  return {
    gridX: (x / (tileW / 2) + y / (tileH / 2)) / 2,
    gridY: (y / (tileH / 2) - x / (tileW / 2)) / 2,
  };
}
