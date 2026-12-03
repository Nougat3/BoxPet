"use client";

import type { OutfitId, Robot } from "@/lib/types";
import { IsoBuilding, IsoFence, IsoTree } from "@/components/map/IsoBuilding";
import { IsoGrid } from "@/components/map/IsoGrid";
import { isoToScreen } from "@/components/map/iso";
import { MapHotspot, WorldMapView } from "@/components/map/WorldMapView";
import { RobotAvatar } from "@/components/game/RobotAvatar";

const MAP_W = 1800;
const MAP_H = 1400;
const ORIGIN = { x: 900, y: 180 };
const COLS = 14;
const ROWS = 14;

function at(gx: number, gy: number, lift = 0) {
  const p = isoToScreen(gx, gy, ORIGIN.x, ORIGIN.y);
  return { x: p.x, y: p.y - lift };
}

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
  const care = at(3, 4, 40);
  const dress = at(10, 4, 40);
  const collection = at(3, 10, 40);
  const forest = at(10, 10, 40);
  const robotPad = at(6.5, 6.5, 20);
  const trees = [
    at(1, 2, 10),
    at(12, 1, 10),
    at(1, 12, 10),
    at(12, 12, 10),
    at(7, 1, 8),
    at(13, 7, 8),
  ];

  return (
    <div className="relative h-[min(78dvh,720px)] w-full overflow-hidden rounded-[1.5rem] border-4 border-[#3d8f4e] bg-[#4aa05a] shadow-toy">
      <WorldMapView
        width={MAP_W}
        height={MAP_H}
        focusX={HUB_START.x}
        focusY={HUB_START.y}
        initialScale={0.78}
        background="#3f9a55"
        className="absolute inset-0 h-full w-full"
        onTapWorld={onMovePlayer}
      >
        {/* soft sky wash above grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 40% at 50% 0%, #9fd9ff 0%, transparent 55%)",
          }}
        />

        <IsoGrid cols={COLS} rows={ROWS} originX={ORIGIN.x} originY={ORIGIN.y} theme="yard" />

        {/* decorative fences */}
        <div className="absolute" style={{ left: at(5, 3).x - 40, top: at(5, 3).y }}>
          <IsoFence length={4} />
        </div>
        <div className="absolute" style={{ left: at(8, 11).x - 40, top: at(8, 11).y }}>
          <IsoFence length={4} />
        </div>

        {trees.map((t, i) => (
          <div
            key={i}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            style={{ left: t.x, top: t.y, zIndex: Math.round(t.y) }}
          >
            <IsoTree big={i % 2 === 0} />
          </div>
        ))}

        <MapHotspot
          x={robotPad.x}
          y={robotPad.y}
          label="Robotti"
          onActivate={() => onMovePlayer(robotPad.x, robotPad.y + 30)}
        >
          <div className="flex flex-col items-center" style={{ zIndex: Math.round(robotPad.y) }}>
            <div className="mb-1 rounded-[1.25rem] border-4 border-white bg-white/90 p-2 shadow-toy">
              <RobotAvatar robot={robot} outfit={outfit} size="md" glow={careLevel >= 3} />
            </div>
            <IsoBuilding variant="robot" title={robot.name} subtitle="Kotialusta" badge={robot.emoji} />
          </div>
        </MapHotspot>

        <MapHotspot
          x={care.x}
          y={care.y}
          label="Hoito"
          onActivate={() => {
            onMovePlayer(care.x, care.y + 40);
            onCare();
          }}
        >
          <IsoBuilding variant="care" title="Hoito" subtitle={`Taso ${careLevel}/10`} />
        </MapHotspot>

        <MapHotspot
          x={dress.x}
          y={dress.y}
          label="Puku"
          onActivate={() => {
            onMovePlayer(dress.x, dress.y + 40);
            onDress();
          }}
        >
          <IsoBuilding variant="dress" title="Puku" subtitle="Asusteet" />
        </MapHotspot>

        <MapHotspot
          x={collection.x}
          y={collection.y}
          label="Kokoelma"
          onActivate={() => {
            onMovePlayer(collection.x, collection.y + 40);
            onCollection();
          }}
        >
          <IsoBuilding
            variant="collection"
            title="Kokoelma"
            subtitle={`${partsCount} osaa · ${stampsCount} merkkiä`}
          />
        </MapHotspot>

        <MapHotspot
          x={forest.x}
          y={forest.y}
          label="Elämän metsä"
          onActivate={() => {
            onMovePlayer(forest.x, forest.y + 40);
            onForest();
          }}
        >
          <IsoBuilding
            variant="forest"
            title="Elämän metsä"
            subtitle={forestProgress}
            pulse
          />
        </MapHotspot>

        <div
          className="pointer-events-none absolute z-[50] -translate-x-1/2 -translate-y-full transition-all duration-500 ease-out"
          style={{ left: playerX, top: playerY }}
        >
          <div className="relative">
            <div className="absolute left-1/2 top-[42px] h-3 w-10 -translate-x-1/2 rounded-full bg-black/30 blur-[1px]" />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-coral text-3xl shadow-toy">
              👧
            </div>
          </div>
        </div>
      </WorldMapView>

      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-2xl border-2 border-white/80 bg-[#2d6b3a]/80 px-3 py-2 text-xs font-bold text-white shadow-toy-sm sm:text-sm">
        Raahaa kylää · napauta ruutua / rakennusta
      </div>
    </div>
  );
}

export const HUB_START = at(6.5, 8, 0);
