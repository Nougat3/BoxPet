"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import type { Group } from "three";
import { world } from "@/lib/world";
import { CameraRig, type TapHit } from "../CameraRig";
import {
  DECOR,
  FOREST_DECOR,
  FOREST_PATHS,
  FOREST_PORTAL,
  FOREST_STATIONS,
  PORTAL_FOOTPRINT,
  STATION_FOOTPRINT,
} from "../content";
import { inBounds, type Blocker } from "../grid";
import { Portal } from "../models/buildings";
import { DecorModel } from "../models/decor";
import { PALETTE } from "../models/materials";
import { StationModel } from "../models/stations";
import { frontTile, useGameStore } from "../store";
import type { DecorType } from "../types";
import { Butterflies, SurpriseGlint } from "../world/Ambient";
import { Board } from "../world/Board";
import { EntityShell } from "../world/EntityShell";
import { RobotWalker } from "../world/RobotWalker";

const START: [number, number] = [-3, 3];
const PORTAL_ID = "home_portal";

export function ForestScene() {
  const completed = useGameStore((s) => s.completedNodes);
  const collected = useGameStore((s) => s.collected);
  const nodes = world.areas[0].nodes;

  const blockers = useMemo<Blocker[]>(() => {
    const out: Blocker[] = FOREST_STATIONS.map((st) => ({
      id: st.nodeId,
      x: st.x,
      y: st.y,
      w: STATION_FOOTPRINT[0],
      h: STATION_FOOTPRINT[1],
    }));
    out.push({ id: PORTAL_ID, x: FOREST_PORTAL.x, y: FOREST_PORTAL.y, w: PORTAL_FOOTPRINT[0], h: PORTAL_FOOTPRINT[1] });
    for (const d of FOREST_DECOR) {
      if (!DECOR[d.type as DecorType].walkable) out.push({ id: d.id, x: d.x, y: d.y, w: 1, h: 1 });
    }
    return out;
  }, []);

  const onTap = useCallback((hit: TapHit) => {
    const s = useGameStore.getState();
    if (hit.kind === "robot") {
      useGameStore.setState({ bounce: { id: "robot", nonce: Date.now() } });
      return;
    }
    if (hit.kind === "station" && hit.entityId) {
      const st = FOREST_STATIONS.find((x) => x.nodeId === hit.entityId);
      if (!st) return;
      useGameStore.setState({ bounce: { id: st.nodeId, nonce: Date.now() } });
      s.walkTo({ x: st.front[0], y: st.front[1] }, { kind: "openStation", nodeId: st.nodeId });
      return;
    }
    if (hit.kind === "portal") {
      useGameStore.setState({ bounce: { id: PORTAL_ID, nonce: Date.now() } });
      s.walkTo(frontTile(FOREST_PORTAL, PORTAL_FOOTPRINT[0], PORTAL_FOOTPRINT[1]), { kind: "goHome" });
      return;
    }
    if (hit.entityId) {
      const d = FOREST_DECOR.find((x) => x.id === hit.entityId);
      if (d?.surprise) {
        s.tapSurprise("forest", d);
        return;
      }
      if (d) {
        useGameStore.setState({ bounce: { id: d.id, nonce: Date.now() } });
        return;
      }
    }
    if (inBounds(hit.tile.x, hit.tile.y)) s.walkTo(hit.tile);
  }, []);

  return (
    <>
      <CameraRig onTap={onTap} start={START} />
      <Board theme="forest" paths={FOREST_PATHS} showGrid={false} />
      {FOREST_STATIONS.map((st) => {
        const index = nodes.findIndex((n) => n.nodeId === st.nodeId);
        const node = nodes[index];
        const done = completed.includes(st.nodeId);
        const prev = index > 0 ? nodes[index - 1] : null;
        const locked = !done && Boolean(prev && !completed.includes(prev.nodeId));
        return (
          <EntityShell
            key={st.nodeId}
            id={st.nodeId}
            kind="station"
            x={st.x}
            y={st.y}
            w={STATION_FOOTPRINT[0]}
            h={STATION_FOOTPRINT[1]}
          >
            <StationModel model={st.model} done={done} />
            {locked && <Fog />}
            <Html position={[0, 3.6, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
              <div className="flex flex-col items-center gap-1">
                {!locked && !done && (
                  <span className="animate-bob flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-coral font-display text-xl font-black text-white shadow-toy-sm">
                    !
                  </span>
                )}
                {done && <span className="text-3xl drop-shadow">⭐</span>}
                <span className="whitespace-nowrap rounded-full border-4 border-white bg-ink/85 px-3 py-1 text-sm font-black text-white">
                  {locked ? "🔒 " : ""}
                  {node?.title}
                </span>
              </div>
            </Html>
          </EntityShell>
        );
      })}
      <EntityShell
        id={PORTAL_ID}
        kind="portal"
        x={FOREST_PORTAL.x}
        y={FOREST_PORTAL.y}
        w={PORTAL_FOOTPRINT[0]}
        h={PORTAL_FOOTPRINT[1]}
      >
        <Portal color={PALETTE.pink} ring={PALETTE.kraft} />
        <Html position={[0, 3.3, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-full border-4 border-white bg-ink/85 px-3 py-1 text-sm font-black text-white">
            🏠 Kotiin
          </span>
        </Html>
      </EntityShell>
      {FOREST_DECOR.map((d) => (
        <EntityShell key={d.id} id={d.id} kind="decor" x={d.x} y={d.y} w={1} h={1}>
          <DecorModel type={d.type as DecorType} seed={d.x * 7 + d.y} />
          {d.surprise && !collected.includes(`forest:${d.id}`) && <SurpriseGlint />}
        </EntityShell>
      ))}
      <RobotWalker blockers={blockers} />
      <Butterflies />
    </>
  );
}

function Fog() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.2;
  });
  const puffs: [number, number, number, number][] = [
    [0, 1.2, 0, 1.3],
    [0.9, 0.9, 0.5, 0.9],
    [-0.9, 1, -0.4, 0.95],
    [0.4, 1.8, -0.6, 0.8],
    [-0.5, 1.7, 0.7, 0.85],
  ];
  return (
    <group ref={ref}>
      {puffs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 14, 12]} />
          <meshStandardMaterial color="#F4F1FF" transparent opacity={0.88} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}