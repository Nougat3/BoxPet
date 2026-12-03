"use client";

import { isoToScreen, TILE_H, TILE_W } from "@/components/map/iso";

type Props = {
  cols: number;
  rows: number;
  originX: number;
  originY: number;
  /** grass | forest */
  theme?: "yard" | "forest";
};

export function IsoGrid({ cols, rows, originX, originY, theme = "yard" }: Props) {
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const { x: sx, y: sy } = isoToScreen(x, y, originX, originY);
      const checker = (x + y) % 2 === 0;
      const fill =
        theme === "forest"
          ? checker
            ? "#5fbf78"
            : "#54b06c"
          : checker
            ? "#7ed57a"
            : "#6fc96c";
      const stroke = theme === "forest" ? "#3f8f52" : "#4fa85a";
      tiles.push(
        <g key={`${x}-${y}`} transform={`translate(${sx}, ${sy})`}>
          <polygon
            points={`0,${TILE_H / 2} ${TILE_W / 2},0 ${TILE_W},${TILE_H / 2} ${TILE_W / 2},${TILE_H}`}
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            opacity="0.98"
          />
          {/* tiny grass tuft */}
          {(x * 13 + y * 7) % 11 === 0 && (
            <ellipse
              cx={TILE_W / 2}
              cy={TILE_H / 2 + 2}
              rx="5"
              ry="2.5"
              fill="#3d9a55"
              opacity="0.35"
            />
          )}
        </g>,
      );
    }
  }

  const width = (cols + rows) * (TILE_W / 2) + TILE_W;
  const height = (cols + rows) * (TILE_H / 2) + TILE_H * 2;

  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={Math.max(width, originX + cols * TILE_W)}
      height={Math.max(height, originY + rows * TILE_H + 200)}
      aria-hidden
    >
      {tiles}
    </svg>
  );
}
