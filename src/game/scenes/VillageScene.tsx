"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import type { Group } from "three";
import { CameraRig, type TapHit } from "../CameraRig";
import { BUILDINGS, VILLAGE_PATHS, footprintOf, isBuildingType } from "../content";
import { buildOccupancy, canPlace, footprintCenter, inBounds } from "../grid";
import { BuildingModel } from "../models/buildings";
import { DecorModel } from "../models/decor";
import { PALETTE } from "../models/materials";
import {
  allFootprints,
  frontTile,
  useGameStore,
  villageBlockers,
  villagePathKeys,
} from "../store";
import type { DecorType, Tile, VillageEntity } from "../types";
import { Butterflies, SurpriseGlint } from "../world/Ambient";
import { Board } from "../world/Board";
import { EntityShell } from "../world/EntityShell";
import { RobotWalker } from "../world/RobotWalker";

const START: [number, number] = [0, 2];

export function VillageScene() {
  const entities = useGameStore((s) => s.entities);
  const selectedId = useGameStore((s) => s.selectedId);
  const mode = useGameStore((s) => s.mode);
  const placing = useGameStore((s) => s.placing);
  const pendingEnergy = useGameStore((s) => s.pendingEnergy);
  const collected = useGameStore((s) => s.collected);

  const blockers = useMemo(() => villageBlockers(entities), [entities]);

  const onTap = useCallback(
    (hit: TapHit) => {
      const s = useGameStore.getState();
      if (s.placing) {
        if (hit.kind !== "ghost" && inBounds(hit.tile.x, hit.tile.y)) s.movePlacing(hit.tile);
        return;
      }
      if (s.mode === "decorate") {
        const isEntity = hit.entityId && hit.kind !== "robot";
        s.select(isEntity ? hit.entityId : null);
        return;
      }
      if (hit.kind === "collect") {
        s.collectWell();
        return;
      }
      if (hit.kind === "robot") {
        useGameStore.setState({ bounce: { id: "robot", nonce: Date.now() } });
        return;
      }
      const e = hit.entityId ? s.entities.find((x) => x.id === hit.entityId) : undefined;
      if (e) {
        if (isBuildingType(e.type)) {
          s.select(e.id);
          const [w, h] = footprintOf(e.type);
          s.walkTo(frontTile(e, w, h));
          return;
        }
        if (e.surprise) {
          s.tapSurprise("village", e);
          return;
        }
        useGameStore.setState({ bounce: { id: e.id, nonce: Date.now() } });
        s.select(null);
        return;
      }
      s.select(null);
      if (inBounds(hit.tile.x, hit.tile.y)) s.walkTo(hit.tile);
    },
    [],
  );

  const onGhostDrag = useCallback((tile: Tile) => {
    if (inBounds(tile.x, tile.y)) useGameStore.getState().movePlacing(tile);
  }, []);

  return (
    <>
      <CameraRig onTap={onTap} onGhostDrag={onGhostDrag} start={START} />
      <Board theme="village" paths={VILLAGE_PATHS} showGrid={mode === "decorate"} />
      {entities.map((e) => {
        if (placing?.fromId === e.id) return null;
        return (
          <VillageEntityView
            key={e.id}
            entity={e}
            selected={selectedId === e.id}
            pendingEnergy={pendingEnergy}
            showSurprise={Boolean(e.surprise) && !collected.includes(`village:${e.id}`)}
          />
        );
      })}
      {placing && <Ghost entities={entities} />}
      <RobotWalker blockers={blockers} />
      <Butterflies />
    </>
  );
}

function VillageEntityView({
  entity,
  selected,
  pendingEnergy,
  showSurprise,
}: {
  entity: VillageEntity;
  selected: boolean;
  pendingEnergy: number;
  showSurprise: boolean;
}) {
  const [w, h] = footprintOf(entity.type);
  const building = isBuildingType(entity.type);
  const seed = hashSeed(entity.id);
  return (
    <EntityShell
      id={entity.id}
      kind={building ? "building" : "decor"}
      x={entity.x}
      y={entity.y}
      w={w}
      h={h}
      selected={selected}
    >
      {isBuildingType(entity.type) ? (
        <>
          <BuildingModel
            type={entity.type}
            level={entity.level ?? 1}
            active={entity.type === "energy_well" && pendingEnergy > 0}
          />
          {selected && (
            <Html position={[0, 4.2, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
              <div className="whitespace-nowrap rounded-full border-4 border-white bg-ink/85 px-3 py-1 text-sm font-black text-white shadow-toy-sm">
                {BUILDINGS[entity.type].name}
                {BUILDINGS[entity.type].levels.length > 1 ? ` · taso ${entity.level ?? 1}` : ""}
              </div>
            </Html>
          )}
          {entity.type === "energy_well" && pendingEnergy > 0 && <CollectBubble entityId={entity.id} />}
        </>
      ) : (
        <DecorModel type={entity.type as DecorType} seed={seed} />
      )}
      {showSurprise && <SurpriseGlint />}
    </EntityShell>
  );
}

function CollectBubble({ entityId }: { entityId: string }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = 4.2 + Math.sin(clock.elapsedTime * 3) * 0.15;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 1.5) * 0.3;
  });
  return (
    <group ref={ref} userData={{ entityId, kind: "collect" }}>
      <mesh>
        <sphereGeometry args={[0.62, 24, 18]} />
        <meshStandardMaterial color={PALETTE.white} roughness={0.2} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.4]} />
        <meshStandardMaterial color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, -0.7, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.2, 0.35, 12]} />
        <meshStandardMaterial color={PALETTE.white} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Ghost({ entities }: { entities: VillageEntity[] }) {
  const placing = useGameStore((s) => s.placing)!;
  const [w, h] = footprintOf(placing.type);
  const ok = useMemo(
    () =>
      canPlace(
        buildOccupancy(allFootprints(entities)),
        villagePathKeys(),
        placing.tile.x,
        placing.tile.y,
        w,
        h,
        placing.fromId,
      ),
    [entities, placing, w, h],
  );
  const [cx, cz] = footprintCenter(placing.tile.x, placing.tile.y, w, h);
  const lift = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (lift.current) lift.current.position.y = 0.2 + Math.sin(clock.elapsedTime * 4) * 0.06;
  });
  const existing = placing.fromId ? entities.find((e) => e.id === placing.fromId) : undefined;
  return (
    <group position={[cx, 0, cz]} userData={{ entityId: "ghost", kind: "ghost" }}>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={ok ? "#4ADE80" : "#F87171"} transparent opacity={0.55} />
      </mesh>
      <group ref={lift}>
        {isBuildingType(placing.type) ? (
          <BuildingModel type={placing.type} level={existing?.level ?? 1} />
        ) : (
          <DecorModel type={placing.type as DecorType} />
        )}
      </group>
      <Html position={[0, -0.2, h / 2 + 0.3]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-xs font-black text-ink shadow">
          {ok ? "Raahaa tai napauta paikkaa" : "Ei mahdu tähän"}
        </div>
      </Html>
    </group>
  );
}

function hashSeed(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 997;
  return h;
}
