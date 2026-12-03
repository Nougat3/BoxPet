"use client";

import type { OutfitId, Robot, WorldArea, WorldNode } from "@/lib/types";
import { MapHotspot, WorldMapView } from "@/components/map/WorldMapView";
import { RobotAvatar } from "@/components/game/RobotAvatar";

const MAP_W = 2200;
const MAP_H = 1600;

const NODE_POS: Record<string, { x: number; y: number; emoji: string }> = {
  "korjaa-silta": { x: 720, y: 780, emoji: "🌉" },
  "auta-karhua": { x: 1180, y: 620, emoji: "🐻‍❄️" },
  vuodenajat: { x: 1580, y: 900, emoji: "🍂" },
};

const DECOR = [
  { x: 280, y: 320, emoji: "🌲", size: 64 },
  { x: 420, y: 480, emoji: "🌳", size: 72 },
  { x: 560, y: 260, emoji: "🌲", size: 58 },
  { x: 900, y: 340, emoji: "🍄", size: 40 },
  { x: 1040, y: 980, emoji: "🌲", size: 70 },
  { x: 1320, y: 1100, emoji: "🌳", size: 66 },
  { x: 1700, y: 420, emoji: "🌲", size: 60 },
  { x: 1880, y: 700, emoji: "🌸", size: 44 },
  { x: 480, y: 1100, emoji: "🪨", size: 42 },
  { x: 1450, y: 480, emoji: "✨", size: 36 },
  { x: 800, y: 1200, emoji: "🌼", size: 34 },
  { x: 1900, y: 1100, emoji: "🌲", size: 68 },
];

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
  function isLocked(node: WorldNode, index: number) {
    const done = completedNodes.includes(node.nodeId);
    if (done) return false;
    if (index === 0) return false;
    return !completedNodes.includes(area.nodes[index - 1].nodeId);
  }

  return (
    <div className="relative h-[min(72dvh,640px)] w-full overflow-hidden rounded-[2rem] border-4 border-white shadow-toy">
      <WorldMapView
        width={MAP_W}
        height={MAP_H}
        initialX={-420}
        initialY={-520}
        initialScale={0.75}
        className="h-full w-full"
        onTapWorld={onMovePlayer}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 30% 40%, #c8f7d8 0%, transparent 40%),
              radial-gradient(circle at 70% 60%, #ffe8a8 0%, transparent 35%),
              radial-gradient(circle at 55% 25%, #ffd6e8 0%, transparent 30%),
              linear-gradient(160deg, #9fe3b4 0%, #b8f0d4 40%, #fff1c9 100%)
            `,
          }}
        />

        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <path
            d="M 360 980 C 520 900, 620 820, 720 780 S 980 680, 1180 620 S 1400 760, 1580 900"
            fill="none"
            stroke="#f5e6c8"
            strokeWidth="48"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M 360 980 C 520 900, 620 820, 720 780 S 980 680, 1180 620 S 1400 760, 1580 900"
            fill="none"
            stroke="#fff8e8"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray="16 22"
            opacity="0.8"
          />
        </svg>

        {DECOR.map((d, i) => (
          <div
            key={i}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none"
            style={{ left: d.x, top: d.y, fontSize: d.size }}
          >
            {d.emoji}
          </div>
        ))}

        <MapHotspot x={360} y={980} label="MiniBox-koti" onActivate={onGoHome}>
          <div className="flex flex-col items-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] border-4 border-white bg-coral text-5xl shadow-toy">
              📦
            </div>
            <span className="mt-1 rounded-full bg-white/90 px-3 py-1 text-sm font-black shadow-toy-sm">
              Koti
            </span>
          </div>
        </MapHotspot>

        {area.nodes.map((node, index) => {
          const pos = NODE_POS[node.nodeId] ?? {
            x: 900 + index * 200,
            y: 700,
            emoji: "✨",
          };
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
                onMovePlayer(pos.x, pos.y - 70);
                if (!locked && !done) onOpenNode(node);
              }}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-28 w-28 items-center justify-center rounded-[2rem] border-4 border-white text-5xl shadow-toy transition ${
                    done
                      ? "bg-mint"
                      : locked
                        ? "bg-white/50 grayscale"
                        : "bg-lemon animate-bob"
                  }`}
                >
                  {done ? "✅" : locked ? "🌫️" : pos.emoji}
                </div>
                <span className="mt-1 max-w-[140px] rounded-full bg-white/95 px-3 py-1 text-center text-sm font-black shadow-toy-sm">
                  {node.title}
                </span>
              </div>
            </MapHotspot>
          );
        })}

        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full transition-all duration-500 ease-out"
          style={{ left: playerX, top: playerY }}
        >
          <RobotAvatar robot={robot} outfit={outfit} size="md" glow />
          <div className="mx-auto mt-1 h-3 w-10 rounded-full bg-ink/20 blur-[1px]" />
        </div>
      </WorldMapView>

      <div className="pointer-events-none absolute left-3 top-3 max-w-[220px] rounded-2xl bg-white/90 px-3 py-2 text-xs font-bold shadow-toy-sm sm:max-w-none sm:text-sm">
        Raahaa karttaa · napauta maata liikkuaksesi · zoom +/−
      </div>
    </div>
  );
}

export const FOREST_START = { x: 420, y: 920 };
