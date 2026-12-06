"use client";

import { useFrame } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useShallow } from "zustand/react/shallow";
import { canPlace, canPlacePrefab, expandPrefab, nextStackLevel, type NewPart, type PartRow, type Rect } from "../core/build";
import { fieldState } from "../core/buildings";
import { PARTS, PREFABS, WORLD } from "../core/content";
import type { Rot } from "../core/types";
import { player } from "../input";
import { allParts, areaOf, GROUND, HALF, tileWorld, useMb, type Interact } from "../store";
import { Followers, HomePets, Npcs, PlayerActor, WildPets } from "./actors";
import { MbControls } from "./controls";
import { Scenery, Sky, WorldLights } from "./environment";
import { MbEffects } from "./fx";
import { CubePickup, Chest, MiniBoxMesh, Portal } from "./models";
import { footprintCenter, GhostPart, PartModel } from "./parts";
import { Terrain } from "./terrain";

const BORN_MS = 380;

function elastic(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 + Math.pow(2, -10 * t) * Math.sin(((t - 0.075) * (2 * Math.PI)) / 0.3);
}

const PartNode = memo(function PartNode({ row, plantedAt, lit, fadeRoof, now }: { row: PartRow; plantedAt?: number; lit: boolean; fadeRoof: boolean; now: number }) {
  const def = PARTS[row.part];
  const ref = useRef<THREE.Group>(null);
  const done = useRef(false);
  useFrame(() => {
    if (done.current || !ref.current) return;
    const born = useMb.getState().born[row.uid];
    if (born === undefined) {
      done.current = true;
      ref.current.scale.setScalar(1);
      return;
    }
    const t = (performance.now() - born) / BORN_MS;
    const s = elastic(t);
    ref.current.scale.set(s, s, s);
    ref.current.position.y = t < 1 ? (1 - Math.min(1, Math.max(0, t))) * 1.2 : 0;
    if (t >= 1) done.current = true;
  });
  if (!def) return null;
  const [cx, cz] = def.slot === "object" ? footprintCenter(def, row.rot) : [0, 0];
  const interact: Interact | undefined = def.building && !row.locked ? { t: "part", uid: row.uid } : undefined;
  return (
    <group position={[row.x + 0.5 - HALF + cx, row.level, row.y + 0.5 - HALF + cz]} userData={{ kind: "part", interact, tile: { x: row.x, y: row.y } }}>
      <group ref={ref} scale={useMb.getState().born[row.uid] !== undefined ? 0 : 1}>
        <group rotation={[0, def.slot === "object" ? (-row.rot * Math.PI) / 2 : 0, 0]}>
          <PartModel row={row} field={def.building === "field" ? fieldState(plantedAt, now) : undefined} lit={lit} fadeRoof={fadeRoof} />
        </group>
      </group>
    </group>
  );
});

function PartsLayer() {
  const { parts, fields, lit, fadeRoof } = useMb(
    useShallow((s) => ({ parts: s.parts, fields: s.fields, lit: s.beaconLitAt !== null, fadeRoof: s.build?.tab === "sisusta" })),
  );
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 2000);
    return () => window.clearInterval(id);
  }, []);
  const rows = useMemo(() => allParts(parts), [parts]);
  return (
    <>
      {rows.map((r) => (
        <PartNode key={r.uid} row={r} plantedAt={fields[r.uid]} lit={lit} fadeRoof={fadeRoof} now={PARTS[r.part]?.building === "field" ? now : 0} />
      ))}
    </>
  );
}

function rectLines(r: Rect, level: number) {
  const x0 = r.x - HALF;
  const z0 = r.y - HALF;
  const x1 = x0 + r.w;
  const z1 = z0 + r.h;
  const y = level + 0.06;
  const pts: number[] = [];
  for (let i = 0; i <= r.w; i += 1) pts.push(x0 + i, y, z0, x0 + i, y, z1);
  for (let j = 0; j <= r.h; j += 1) pts.push(x0, y, z0 + j, x1, y, z0 + j);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function AreaGrid({ areaId }: { areaId: string }) {
  const creative = useMb((s) => s.creative);
  const area = areaOf(areaId, creative);
  const geo = useMemo(() => rectLines(area.rect, area.level ?? 0), [area.rect, area.level]);
  const mat = useRef<THREE.LineBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.opacity = 0.35 + Math.sin(clock.elapsedTime * 2) * 0.1;
  });
  const r = area.rect;
  const level = area.level ?? 0;
  return (
    <group>
      <lineSegments geometry={geo}>
        <lineBasicMaterial ref={mat} color="#FFFFFF" transparent opacity={0.4} depthWrite={false} />
      </lineSegments>
      {[
        [r.x, r.y, r.w, 0.12, 0],
        [r.x, r.y + r.h, r.w, 0.12, 0],
        [r.x, r.y, 0.12, r.h, 1],
        [r.x + r.w, r.y, 0.12, r.h, 1],
      ].map(([x, y, w, h, v], i) => (
        <mesh key={i} position={[x - HALF + (v ? 0 : w / 2), level + 0.08, y - HALF + (v ? h / 2 : 0)]}>
          <boxGeometry args={[v ? 0.12 : w + 0.12, 0.06, v ? h + 0.12 : 0.12]} />
          <meshBasicMaterial color="#8CF5E6" />
        </mesh>
      ))}
    </group>
  );
}

function HoverGhost() {
  const { build, parts, cubes, unlocked, creative } = useMb(
    useShallow((s) => ({ build: s.build, parts: s.parts, cubes: s.cubes, unlocked: s.unlocked, creative: s.creative })),
  );
  if (!build?.hover || !build.tool) return null;
  const { x, y, edge } = build.hover;
  const area = areaOf(build.area, creative);
  switch (build.tool.k) {
    case "prefab":
      return null;
    case "remove":
      return (
        <mesh position={[x + 0.5 - HALF, (area.level ?? GROUND.level(x, y)) + 0.6, y + 0.5 - HALF]}>
          <boxGeometry args={[1.04, 1.2, 1.04]} />
          <meshStandardMaterial color="#FF6B6B" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      );
    case "part": {
      const def = PARTS[build.tool.part];
      const rot = def.slot === "wall" && edge ? (["N", "E", "S", "W"].indexOf(edge) as Rot) : build.tool.rot;
      const pool = allParts(parts);
      const level = def.stack ? nextStackLevel(pool, PARTS, area, GROUND, x, y) : (area.level ?? GROUND.level(x, y));
      const row: NewPart = { part: def.id, x, y, level, rot, material: build.tool.material };
      const ok = canPlace(pool, { defs: PARTS, area, ground: GROUND, cubes, unlocked, free: creative }, row).ok;
      return (
        <group position={[x + 0.5 - HALF, level, y + 0.5 - HALF]}>
          <GhostPart row={row} ok={ok} pulse />
        </group>
      );
    }
    default: {
      const _exhaustive: never = build.tool;
      return _exhaustive;
    }
  }
}

function PrefabGhost() {
  const { build, parts, cubes, unlocked, throwing, creative } = useMb(
    useShallow((s) => ({
      build: s.build,
      parts: s.parts,
      cubes: s.cubes,
      unlocked: s.unlocked,
      throwing: s.throwAnim !== null,
      creative: s.creative,
    })),
  );
  if (!build || build.tool?.k !== "prefab" || !build.prefabAt || throwing) return null;
  const area = areaOf(build.area, creative);
  const prefab = PREFABS[build.tool.prefab];
  const level = area.level ?? GROUND.level(build.prefabAt.x, build.prefabAt.y);
  const rows = expandPrefab(prefab, PARTS, build.prefabAt, build.tool.rot, level);
  const r = canPlacePrefab(allParts(parts), { defs: PARTS, area, ground: GROUND, cubes, unlocked }, rows);
  const bad = new Set(r.ok ? [] : r.reason === "cubes" ? rows : r.bad);
  return (
    <group>
      {rows.map((row, i) => (
        <group key={i} position={[row.x + 0.5 - HALF, row.level, row.y + 0.5 - HALF]}>
          <GhostPart row={row} ok={!bad.has(row)} pulse />
        </group>
      ))}
    </group>
  );
}

function SiteMarkers() {
  const { sites, mode, buildArea, creative } = useMb(
    useShallow((s) => ({ sites: s.sites, mode: s.mode, buildArea: s.build?.area, creative: s.creative })),
  );
  if (creative) return null;
  return (
    <>
      {WORLD.def.sites
        .filter((site) => !sites.includes(site.id))
        .map((site) => {
          const interact: Interact = { t: "site", id: site.id };
          const showHints = mode === "play" || buildArea === site.id;
          return (
            <group key={site.id} userData={{ interact, tile: { x: site.from[0], y: site.from[1] } }}>
              {showHints &&
                site.hint.map((h, i) => (
                  <group key={i} position={[h.x + 0.5 - HALF, site.level, h.y + 0.5 - HALF]}>
                    <GhostPart row={{ part: h.part, x: h.x, y: h.y, level: site.level, rot: h.rot, material: PARTS[h.part].materials[0] }} ok pulse />
                  </group>
                ))}
              {mode === "play" && <SiteBeacon x={site.rect[0] + site.rect[2] / 2} y={site.rect[1] + 0.5} level={site.level} />}
            </group>
          );
        })}
    </>
  );
}

function SiteBeacon({ x, y, level }: { x: number; y: number; level: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    g.position.y = level + 2 + Math.sin(clock.elapsedTime * 2.5) * 0.2;
    g.rotation.y = clock.elapsedTime * 1.2;
  });
  return (
    <group ref={ref} position={[x - HALF, level + 2, y - HALF]}>
      <group rotation={[0.5, 0.4, 0.3]}>
        <MiniBoxMesh size={0.42} />
      </group>
      <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.16, 0.32, 4]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFE680" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function Cubes() {
  const collected = useMb((s) => s.collectedCubes);
  return (
    <>
      {WORLD.cubeSpots.map((t, i) =>
        collected[i] !== undefined ? null : (
          <group key={i} position={tileWorld(t, Math.max(0, WORLD.level[t.y * WORLD.w + t.x]))}>
            <CubePickup />
          </group>
        ),
      )}
    </>
  );
}

function Chests() {
  const opened = useMb((s) => s.openedChests);
  return (
    <>
      {WORLD.def.chests.map((c) => {
        const t = { x: c.at[0], y: c.at[1] };
        const interact: Interact = { t: "chest", id: c.id };
        return (
          <group key={c.id} position={tileWorld(t, Math.max(0, WORLD.level[t.y * WORLD.w + t.x]))} userData={{ interact, tile: t }}>
            <Chest open={opened.includes(c.id)} />
          </group>
        );
      })}
    </>
  );
}

function PortalProp() {
  const active = useMb((s) => s.sites.includes("silta"));
  const t = { x: WORLD.def.portal[0], y: WORLD.def.portal[1] };
  const interact: Interact = { t: "npc", id: "lehva" };
  return (
    <group position={tileWorld(t, 0)} rotation={[0, -Math.PI / 2, 0]} userData={{ interact, tile: t }}>
      <Portal active={active} />
    </group>
  );
}

function ThrowCube() {
  const anim = useMb((s) => s.throwAnim);
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g || !anim) return;
    const t = Math.min(1, (performance.now() - anim.start) / anim.dur);
    const [fx, fy, fz] = anim.from;
    const [tx, ty, tz] = anim.to;
    g.position.set(fx + (tx - fx) * t, fy + (ty - fy) * t + Math.sin(t * Math.PI) * 4, fz + (tz - fz) * t);
    g.rotation.set(t * 9, t * 7, 0);
    g.scale.setScalar(0.6 + t * 1.4);
  });
  if (!anim) return null;
  return (
    <group ref={ref} position={anim.from}>
      <MiniBoxMesh size={0.38} />
    </group>
  );
}

function BuildOverlays() {
  const area = useMb((s) => (s.mode === "build" ? s.build?.area : undefined));
  if (!area) return null;
  return (
    <>
      <AreaGrid areaId={area} />
      <HoverGhost />
      <PrefabGhost />
    </>
  );
}

export function WorldScene() {
  useEffect(() => {
    player.h = Math.max(0, WORLD.level[Math.floor(player.y) * WORLD.w + Math.floor(player.x)] ?? 0);
  }, []);
  return (
    <>
      <Sky />
      <WorldLights />
      <MbControls />
      <Terrain world={WORLD} />
      <Scenery />
      <PartsLayer />
      <SiteMarkers />
      <BuildOverlays />
      <Cubes />
      <Chests />
      <PortalProp />
      <Npcs />
      <PlayerActor />
      <Followers />
      <HomePets />
      <WildPets />
      <ThrowCube />
      <MbEffects />
    </>
  );
}

