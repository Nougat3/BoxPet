"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import type { Group } from "three";
import { CONTENT } from "@/core/content";
import { CameraRig, type TapHit } from "../CameraRig";
import { BUILDINGS, VILLAGE_PATHS, footprintOf, isBuildingType } from "../content";
import { canPlace, footprintCenter, inBounds, occupancyOwners, tileToWorld, VILLAGE_GRID } from "../grid";
import { BuildingModel } from "../models/buildings";
import { DecorModel } from "../models/decor";
import { PALETTE } from "../models/materials";
import { PetModel } from "../models/pet";
import {
  allFootprints,
  frontTile,
  teamPets,
  useGameStore,
  villageBlocked,
  villagePathKeys,
} from "../store";
import type { DecorType, Tile, VillageEntity } from "../types";
import { Butterflies, SurpriseGlint } from "../world/Ambient";
import { Board } from "../world/Board";
import { EntityShell } from "../world/EntityShell";
import { dampAngle, PlayerWalker, Shadow } from "../world/PlayerWalker";

const START: [number, number] = [0, 2];
const MAX_VILLAGE_PETS = 7;

export function VillageScene() {
  const entities = useGameStore((s) => s.entities);
  const selectedId = useGameStore((s) => s.selectedId);
  const mode = useGameStore((s) => s.mode);
  const placing = useGameStore((s) => s.placing);
  const fountain = useGameStore((s) => s.fountain);
  const opened = useGameStore((s) => s.openedChests);
  const blocked = useMemo(() => villageBlocked(entities), [entities]);
  const player = useRef<Group>(null);

  const onTap = useCallback((hit: TapHit) => {
    const s = useGameStore.getState();
    if (s.placing) {
      if (hit.kind !== "ghost" && inBounds(hit.tile.x, hit.tile.y)) s.movePlacing(hit.tile);
      return;
    }
    if (s.mode === "decorate") {
      const isEntity = hit.entityId && hit.kind !== "player" && hit.kind !== "pet";
      s.select(isEntity ? hit.entityId : null);
      return;
    }
    if (hit.kind === "collect") {
      s.collectFountain();
      return;
    }
    if (hit.kind === "player") {
      useGameStore.setState({ bounce: { id: "player", nonce: Date.now() } });
      return;
    }
    if (hit.kind === "pet" && hit.entityId) {
      const uid = hit.entityId.replace("pet:", "");
      s.select(null);
      s.walkTo(hit.tile, { kind: "pet", uid });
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
        s.tapSurprise(e);
        return;
      }
      useGameStore.setState({ bounce: { id: e.id, nonce: Date.now() } });
      s.select(null);
      return;
    }
    s.select(null);
    if (inBounds(hit.tile.x, hit.tile.y)) s.walkTo(hit.tile);
  }, []);

  const onGhostDrag = useCallback((tile: Tile) => {
    if (inBounds(tile.x, tile.y)) useGameStore.getState().movePlacing(tile);
  }, []);

  return (
    <>
      <CameraRig onTap={onTap} onGhostDrag={onGhostDrag} start={START} grid={VILLAGE_GRID} follow={player} />
      <Board theme="village" paths={VILLAGE_PATHS} showGrid={mode === "decorate"} />
      {entities.map((e) => {
        if (placing?.fromId === e.id) return null;
        return (
          <VillageEntityView
            key={e.id}
            entity={e}
            selected={selectedId === e.id}
            fountain={fountain}
            showSurprise={Boolean(e.surprise) && !opened.includes(`village:${e.id}`)}
          />
        );
      })}
      {placing && <Ghost entities={entities} />}
      <PlayerWalker ref={player} blocked={blocked} grid={VILLAGE_GRID} wander />
      <VillagePets blocked={blocked} />
      <Butterflies />
    </>
  );
}

function VillagePets({ blocked }: { blocked: Set<string> }) {
  const pets = useGameStore((s) => s.pets);
  const team = useGameStore((s) => s.team);
  const leader = useGameStore((s) => teamPets(s)[0]);
  const shown = useMemo(() => {
    const others = pets.filter((p) => p.uid !== leader?.uid);
    others.sort((a, b) => Number(team.includes(b.uid)) - Number(team.includes(a.uid)));
    return others.slice(0, MAX_VILLAGE_PETS);
  }, [pets, team, leader]);
  return (
    <>
      {shown.map((p, i) => (
        <WanderingPet key={p.uid} uid={p.uid} species={p.species} cosmetics={p.cosmetics} blocked={blocked} seed={i} />
      ))}
    </>
  );
}

function WanderingPet({
  uid,
  species,
  cosmetics,
  blocked,
  seed,
}: {
  uid: string;
  species: string;
  cosmetics: ReturnType<typeof teamPets>[number]["cosmetics"];
  blocked: Set<string>;
  seed: number;
}) {
  const ref = useRef<Group>(null);
  const target = useRef<[number, number] | null>(null);
  const wait = useRef(1 + seed * 0.7);
  const start = useMemo(() => {
    const spots: Tile[] = [
      { x: 7, y: 13 },
      { x: 12, y: 13 },
      { x: 6, y: 11 },
      { x: 14, y: 11 },
      { x: 9, y: 15 },
      { x: 13, y: 17 },
      { x: 5, y: 17 },
    ];
    const t = spots[seed % spots.length];
    return tileToWorld(t.x, t.y);
  }, [seed]);
  const phase = useRef(0);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    if (!target.current) {
      wait.current -= delta;
      g.position.y = Math.abs(Math.sin(clock.elapsedTime * 2 + seed)) * 0.04;
      if (wait.current <= 0) {
        const hx = Math.round(g.position.x + 9.5);
        const hy = Math.round(g.position.z + 9.5);
        for (let i = 0; i < 6; i += 1) {
          const tx = hx + Math.round(Math.random() * 6 - 3);
          const ty = hy + Math.round(Math.random() * 6 - 3);
          if (inBounds(tx, ty) && !blocked.has(`${tx},${ty}`)) {
            target.current = tileToWorld(tx, ty);
            break;
          }
        }
        wait.current = 2 + Math.random() * 4;
      }
      return;
    }
    const [tx, tz] = target.current;
    const dx = tx - g.position.x;
    const dz = tz - g.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) {
      target.current = null;
      return;
    }
    const stepLen = Math.min(dist, delta * 1.6);
    g.position.x += (dx / dist) * stepLen;
    g.position.z += (dz / dist) * stepLen;
    g.rotation.y = dampAngle(g.rotation.y, Math.atan2(dx, dz), 8, delta);
    phase.current += delta * 12;
    g.position.y = Math.abs(Math.sin(phase.current)) * 0.12;
  });

  return (
    <group ref={ref} position={[start[0], 0, start[1]]} userData={{ entityId: `pet:${uid}`, kind: "pet" }}>
      <group scale={0.6}>
        <PetModel look={CONTENT.species[species].look} cosmetics={cosmetics} />
      </group>
      <Shadow r={0.3} />
    </group>
  );
}

function VillageEntityView({
  entity,
  selected,
  fountain,
  showSurprise,
}: {
  entity: VillageEntity;
  selected: boolean;
  fountain: number;
  showSurprise: boolean;
}) {
  const [w, h] = footprintOf(entity.type);
  const building = isBuildingType(entity.type);
  return (
    <EntityShell id={entity.id} kind={building ? "building" : "decor"} x={entity.x} y={entity.y} w={w} h={h} selected={selected}>
      {isBuildingType(entity.type) ? (
        <>
          <BuildingModel type={entity.type} level={entity.level ?? 1} active={entity.type === "energy_well" && fountain > 0} />
          {selected && (
            <Html position={[0, 4.2, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
              <div className="whitespace-nowrap rounded-full border-4 border-white bg-ink/85 px-3 py-1 text-sm font-black text-white shadow-toy-sm">
                {BUILDINGS[entity.type].name}
                {BUILDINGS[entity.type].levels.length > 1 ? ` · taso ${entity.level ?? 1}` : ""}
              </div>
            </Html>
          )}
          {entity.type === "energy_well" && fountain > 0 && <CollectBubble entityId={entity.id} />}
        </>
      ) : (
        <DecorModel type={entity.type as DecorType} seed={hashSeed(entity.id)} />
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
    ref.current.rotation.y = clock.elapsedTime * 1.5;
  });
  return (
    <group ref={ref} userData={{ entityId, kind: "collect" }}>
      <mesh>
        <sphereGeometry args={[0.62, 24, 18]} />
        <meshStandardMaterial color={PALETTE.white} roughness={0.2} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.08, 20]} />
        <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.7} metalness={0.4} />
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
      canPlace(occupancyOwners(allFootprints(entities)), villagePathKeys(), placing.tile.x, placing.tile.y, w, h, placing.fromId),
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
    </group>
  );
}

function hashSeed(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 997;
  return h;
}
