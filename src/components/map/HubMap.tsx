"use client";

import type { OutfitId, Robot } from "@/lib/types";
import { MapHotspot, WorldMapView } from "@/components/map/WorldMapView";
import { RobotAvatar } from "@/components/game/RobotAvatar";

const MAP_W = 1400;
const MAP_H = 1100;

type Props = {
  robot: Robot;
  outfit: OutfitId;
  careLevel: number;
  partsCount: number;
  stampsCount: number;
  forestProgress: string;
  playerX: number;
  playerY: number;
  onMovePlayer: (x: number, y: number) => void;
  onCare: () => void;
  onDress: () => void;
  onCollection: () => void;
  onForest: () => void;
};

export function HubMap({
  robot,
  outfit,
  careLevel,
  partsCount,
  stampsCount,
  forestProgress,
  playerX,
  playerY,
  onMovePlayer,
  onCare,
  onDress,
  onCollection,
  onForest,
}: Props) {
  return (
    <div className="relative h-[min(68dvh,560px)] w-full overflow-hidden rounded-[2rem] border-4 border-white shadow-toy">
      <WorldMapView
        width={MAP_W}
        height={MAP_H}
        initialX={-180}
        initialY={-120}
        initialScale={0.9}
        className="h-full w-full"
        onTapWorld={onMovePlayer}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 40% 35%, ${robot.color}55 0%, transparent 35%),
              radial-gradient(circle at 75% 70%, #ffd6e0 0%, transparent 40%),
              linear-gradient(145deg, #fff6e8 0%, #e8f8ff 55%, #f3e8ff 100%)
            `,
          }}
        />

        {/* Yard path */}
        <svg className="pointer-events-none absolute inset-0" aria-hidden>
          <ellipse cx="700" cy="560" rx="420" ry="260" fill="#fff8e8" opacity="0.7" />
          <ellipse cx="700" cy="560" rx="280" ry="160" fill="#ffe8c8" opacity="0.5" />
        </svg>

        {[
          { x: 220, y: 240, emoji: "🪴", s: 48 },
          { x: 1180, y: 260, emoji: "🌈", s: 52 },
          { x: 240, y: 860, emoji: "🧸", s: 44 },
          { x: 1160, y: 820, emoji: "⭐", s: 40 },
        ].map((d, i) => (
          <div
            key={i}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: d.x, top: d.y, fontSize: d.s }}
          >
            {d.emoji}
          </div>
        ))}

        <MapHotspot
          x={700}
          y={520}
          label="Robotti"
          onActivate={() => onMovePlayer(700, 480)}
        >
          <div className="flex flex-col items-center">
            <div className="rounded-[2rem] border-4 border-white bg-white/80 p-3 shadow-toy">
              <RobotAvatar robot={robot} outfit={outfit} size="lg" glow={careLevel >= 3} />
            </div>
            <span className="mt-2 rounded-full bg-white px-3 py-1 text-sm font-black">
              {robot.name}
            </span>
          </div>
        </MapHotspot>

        <MapHotspot
          x={420}
          y={360}
          label="Hoito"
          onActivate={() => {
            onMovePlayer(420, 320);
            onCare();
          }}
        >
          <Building emoji="🛁" title="Hoito" subtitle={`Taso ${careLevel}/10`} color="#B8D9FF" />
        </MapHotspot>

        <MapHotspot
          x={980}
          y={360}
          label="Puku"
          onActivate={() => {
            onMovePlayer(980, 320);
            onDress();
          }}
        >
          <Building emoji="👗" title="Puku" subtitle="Asusteet" color="#FFD6E0" />
        </MapHotspot>

        <MapHotspot
          x={420}
          y={760}
          label="Kokoelma"
          onActivate={() => {
            onMovePlayer(420, 720);
            onCollection();
          }}
        >
          <Building
            emoji="⭐"
            title="Kokoelma"
            subtitle={`${partsCount} osaa · ${stampsCount} merkkiä`}
            color="#D4C4FF"
          />
        </MapHotspot>

        <MapHotspot
          x={980}
          y={760}
          label="Elämän metsä"
          onActivate={() => {
            onMovePlayer(980, 720);
            onForest();
          }}
        >
          <Building
            emoji="🌲"
            title="Elämän metsä"
            subtitle={forestProgress}
            color="#B8F0D4"
            pulse
          />
        </MapHotspot>

        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full transition-all duration-500 ease-out"
          style={{ left: playerX, top: playerY }}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-coral text-2xl shadow-toy-sm">
            👧
          </div>
          <div className="mx-auto mt-1 h-2 w-8 rounded-full bg-ink/20" />
        </div>
      </WorldMapView>

      <div className="pointer-events-none absolute left-3 top-3 rounded-2xl bg-white/90 px-3 py-2 text-xs font-bold shadow-toy-sm sm:text-sm">
        Raahaa · napauta maata / rakennusta
      </div>
    </div>
  );
}

function Building({
  emoji,
  title,
  subtitle,
  color,
  pulse,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  color: string;
  pulse?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`flex h-24 w-24 items-center justify-center rounded-[1.75rem] border-4 border-white text-4xl shadow-toy ${
          pulse ? "animate-bob" : ""
        }`}
        style={{ backgroundColor: color }}
      >
        {emoji}
      </div>
      <span className="mt-1 rounded-full bg-white/95 px-3 py-1 text-center text-sm font-black shadow-toy-sm">
        {title}
      </span>
      <span className="mt-0.5 text-xs font-bold text-soft">{subtitle}</span>
    </div>
  );
}

export const HUB_START = { x: 700, y: 640 };
