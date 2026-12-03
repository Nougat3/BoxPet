"use client";

import type { OutfitId, Robot, WorldArea, WorldNode } from "@/lib/types";
import { IsoBuilding, IsoTree } from "@/components/map/IsoBuilding";
import { IsoGrid } from "@/components/map/IsoGrid";
import { isoToScreen, TILE_H, TILE_W } from "@/components/map/iso";
import { MapHotspot, WorldMapView } from "@/components/map/WorldMapView";
import { RobotAvatar } from "@/components/game/RobotAvatar";

const MAP_W = 2200;
const MAP_H = 1700;
const ORIGIN = { x: 1100, y: 160 };
const COLS = 16;
const ROWS = 16;

function at(gx: number, gy: number, lift = 0) {
  const p = isoToScreen(gx, gy, ORIGIN.x, ORIGIN.y);
  return { x: p.x, y: p.y - lift };
}

const NODE_GRID: Record<string, { gx: number; gy: number; emoji: string }> = {
  "korjaa-silta": { gx: 5, gy: 7, emoji: "🌉" },
  "auta-karhua": { gx: 9, gy: 5, emoji: "🐻‍❄️" },
  vuodenajat: { gx: 12, gy: 9, emoji: "🍂" },
};

type Props = {
  area: WorldArea;
  completedNodes: string[];
  robot: Robot;
  outfit: OutfitId;
  playerX: number;
  playerY: number;
  onMovePlayer: (x: number, y: number) => void;
  onOpenNode: (node: WorldNode) => void;
  onGoHome: () => void;
};

export function ForestMap({
  area,
  completedNodes,
  robot,
  outfit,
  playerX,
  playerY,
  onMovePlayer,
  onOpenNode,
  onGoHome,
}: Props) {
  const home = at(2, 10, 40);
  const trees = [
    at(1, 1),
    at(3, 2),
    at(14, 2),
    at(15, 4),
    at(2, 14),
    at(14, 13),
    at(7, 1),
    at(11, 14),
    at(15, 10),
  ];

  function isLocked(_node: WorldNode, index: number) {
    if (completedNodes.includes(area.nodes[index].nodeId)) return false;
    if (index === 0) return false;
    return !completedNodes.includes(area.nodes[index - 1].nodeId);
  }

  return (
    <div className="relative h-[min(78dvh,720px)] w-full overflow-hidden rounded-[1.5rem] border-4 border-[#2f6f3f] bg-[#2f7a45] shadow-toy">
      <WorldMapView
        width={MAP_W}
        height={MAP_H}
        focusX={FOREST_START.x}
        focusY={FOREST_START.y}
        initialScale={0.68}
        background="#2f7a45"
        className="absolute inset-0 h-full w-full"
        onTapWorld={onMovePlayer}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 35% at 50% 0%, #8ecfff 0%, transparent 50%)",
          }}
        />

        <IsoGrid
          cols={COLS}
          rows={ROWS}
          originX={ORIGIN.x}
          originY={ORIGIN.y}
          theme="forest"
        />

        {/* dirt path diamonds */}
        <svg className="pointer-events-none absolute left-0 top-0" width={MAP_W} height={MAP_H}>
          {[
            [2, 10],
            [3, 9],
            [4, 8],
            [5, 7],
            [6, 6],
            [7, 6],
            [8, 5],
            [9, 5],
            [10, 6],
            [11, 7],
            [12, 8],
            [12, 9],
          ].map(([gx, gy]) => {
            const p = isoToScreen(gx, gy, ORIGIN.x, ORIGIN.y);
            return (
              <polygon
                key={`${gx}-${gy}`}
                points={`${p.x},${p.y + TILE_H / 2} ${p.x + TILE_W / 2},${p.y} ${p.x + TILE_W},${p.y + TILE_H / 2} ${p.x + TILE_W / 2},${p.y + TILE_H}`}
                fill="#cbb07a"
                stroke="#a88955"
                strokeWidth="1"
                opacity="0.95"
              />
            );
          })}
        </svg>

        {trees.map((t, i) => (
          <div
            key={i}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            style={{ left: t.x, top: t.y, zIndex: Math.round(t.y) }}
          >
            <IsoTree big={i % 3 !== 0} />
          </div>
        ))}

        <MapHotspot x={home.x} y={home.y} label="MiniBox-koti" onActivate={onGoHome}>
          <IsoBuilding variant="home" title="Koti" subtitle="MiniBox" />
        </MapHotspot>

        {area.nodes.map((node, index) => {
          const conf = NODE_GRID[node.nodeId] ?? { gx: 6 + index * 2, gy: 8, emoji: "✨" };
          const pos = at(conf.gx, conf.gy, 40);
          const done = completedNodes.includes(node.nodeId);
          const locked = isLocked(node, index);
          return (
            <MapHotspot
              key={node.nodeId}
              x={pos.x}
              y={pos.y}
              disabled={locked}
              label={node.title}
              onActivate={() => {
                onMovePlayer(pos.x, pos.y + 36);
                if (!locked && !done) onOpenNode(node);
              }}
            >
              <div className={locked ? "grayscale opacity-70" : undefined}>
                <IsoBuilding
                  variant="forest"
                  title={done ? "Valmis!" : node.title}
                  subtitle={locked ? "Lukossa" : conf.emoji}
                  badge={done ? "✅" : locked ? "🌫️" : conf.emoji}
                  pulse={!done && !locked}
                />
              </div>
            </MapHotspot>
          );
        })}

        <div
          className="pointer-events-none absolute z-[60] -translate-x-1/2 -translate-y-full transition-all duration-500 ease-out"
          style={{ left: playerX, top: playerY }}
        >
          <div className="relative">
            <div className="absolute left-1/2 top-[48px] h-3 w-12 -translate-x-1/2 rounded-full bg-black/30 blur-[1px]" />
            <RobotAvatar robot={robot} outfit={outfit} size="md" glow />
          </div>
        </div>
      </WorldMapView>

      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-2xl border-2 border-white/70 bg-[#1f4d2c]/80 px-3 py-2 text-xs font-bold text-white shadow-toy-sm sm:text-sm">
        Raahaa metsää · napauta polkua / haastetta
      </div>
    </div>
  );
}

export const FOREST_START = at(3, 11, 0);
