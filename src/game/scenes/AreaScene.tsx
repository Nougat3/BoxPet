"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CONTENT, getArea } from "@/core/content";
import type { AreaDef } from "@/core/types";
import { key, sightTiles, type AreaMap } from "@/core/world";
import { areaBlocked, areaMap } from "../areaMaps";
import { CameraRig, type TapHit } from "../CameraRig";
import { AREA_GRID, inBounds, tileToWorld } from "../grid";
import { Portal } from "../models/buildings";
import { DecorModel } from "../models/decor";
import { PALETTE } from "../models/materials";
import { PetModel } from "../models/pet";
import { TrainerModel } from "../models/trainer";
import { useGameStore } from "../store";
import type { DecorType, WildOnMap } from "../types";
import { Butterflies } from "../world/Ambient";
import { dampAngle, PlayerWalker, Shadow } from "../world/PlayerWalker";
import { Arena, Chest, Exclaim, Gate, Obstacle, SpeechDot, Stall } from "../world/props";

export const AREA_THEMES: Record<
  AreaDef["theme"],
  { a: string; b: string; path: string; tall: string; tree: string; trunk: string; water: string; sky: string; base: string; accent: string }
> = {
  leaf: { a: "#8EDB6E", b: "#83D263", path: "#F3D9A4", tall: "#4FAE4F", tree: "#46A85A", trunk: "#8C5A33", water: "#6CC8F5", sky: "#BDE6FF", base: "#B5835A", accent: PALETTE.leafDark },
  lake: { a: "#94DDB0", b: "#89D4A5", path: "#EFE2BF", tall: "#3E9E6A", tree: "#2F8A4A", trunk: "#7A5230", water: "#4FB4F0", sky: "#C8ECFF", base: "#8F7A5A", accent: PALETTE.skyDark },
  mushroom: { a: "#8FC7A0", b: "#84BE96", path: "#E3C9A8", tall: "#5E9472", tree: "#5B7F6A", trunk: "#6B4A33", water: "#7AA8E8", sky: "#DCD2F7", base: "#7D6352", accent: PALETTE.lilacDark },
  windy: { a: "#B7E08A", b: "#ADD780", path: "#F5E3B5", tall: "#7EB85A", tree: "#6CAF5A", trunk: "#9A6B40", water: "#7CCFF5", sky: "#D4F0FF", base: "#B08C5E", accent: PALETTE.coral },
  heart: { a: "#7ACF7F", b: "#70C576", path: "#E8D09A", tall: "#3A9A48", tree: "#2E7D3E", trunk: "#6B4226", water: "#5EC1F5", sky: "#C7F0D8", base: "#7A5A3A", accent: PALETTE.gold },
};

export function AreaScene() {
  const areaId = useGameStore((s) => s.currentArea);
  const area = getArea(areaId)!;
  const cleared = useGameStore((s) => s.clearedObstacles);
  const map = areaMap(areaId);
  const blocked = useMemo(() => areaBlocked(areaId, cleared), [areaId, cleared]);
  const player = useRef<THREE.Group>(null);
  const start = useMemo<[number, number]>(() => {
    const [x, z] = tileToWorld(area.spawn[0], area.spawn[1], AREA_GRID);
    return [x, z];
  }, [area]);

  useEffect(() => {
    const respawn = window.setInterval(() => useGameStore.getState().respawnWild(), 12000);
    return () => window.clearInterval(respawn);
  }, [areaId]);

  const onTap = useCallback(
    (hit: TapHit) => {
      const s = useGameStore.getState();
      if (s.modal) return;
      const id = hit.entityId;
      if (hit.kind === "player") {
        useGameStore.setState({ bounce: { id: "player", nonce: Date.now() } });
        return;
      }
      if (hit.kind === "pet" && id) {
        useGameStore.setState({ bounce: { id, nonce: Date.now() } });
        s.petPet(id.replace("pet:", ""));
        return;
      }
      if (hit.kind === "wild" && id) {
        const w = s.wilds.find((x) => x.id === id);
        if (w) s.walkTo(w.tile, { kind: "wild", wildId: w.id });
        return;
      }
      const tileOf = (at: [number, number]) => ({ x: at[0], y: at[1] });
      switch (hit.kind) {
        case "trainer":
          if (id) {
            const t = [...area.trainers, area.master].find((x) => x.id === id);
            if (t) s.walkTo(tileOf(t.at), { kind: "talk", trainerId: id });
          }
          return;
        case "chest":
          if (id) {
            const at = id === area.secret.id ? map.loot : area.chests.find((c) => c.id === id)?.at;
            if (at) s.walkTo(tileOf(at), { kind: "chest", chestId: id });
          }
          return;
        case "obstacle":
          s.walkTo(tileOf(map.obstacle), { kind: "obstacle" });
          return;
        case "shop":
          s.walkTo(tileOf(area.shop.at), { kind: "shop" });
          return;
        case "home":
          s.walkTo(tileOf(area.home), { kind: "home" });
          return;
        case "gate":
          if (area.next) s.walkTo(tileOf(area.next.at), { kind: "gate" });
          return;
        case "legend":
          if (area.legend) s.walkTo(tileOf(area.legend.at), { kind: "legend" });
          return;
        default:
          if (inBounds(hit.tile.x, hit.tile.y, AREA_GRID)) s.walkTo(hit.tile);
      }
    },
    [area, map],
  );

  return (
    <>
      <CameraRig onTap={onTap} start={start} grid={AREA_GRID} follow={player} />
      <Terrain map={map} theme={area.theme} />
      <Props area={area} map={map} />
      <Trainers area={area} />
      <Chests area={area} map={map} />
      <Secret area={area} map={map} />
      <Wilds map={map} blocked={blocked} />
      <PlayerWalker ref={player} blocked={blocked} grid={AREA_GRID} />
      <Butterflies />
    </>
  );
}

function at(x: number, y: number): [number, number, number] {
  const [wx, wz] = tileToWorld(x, y, AREA_GRID);
  return [wx, 0, wz];
}

function Terrain({ map, theme }: { map: AreaMap; theme: AreaDef["theme"] }) {
  const c = AREA_THEMES[theme];
  const tiles = useRef<THREE.InstancedMesh>(null);
  const tufts = useRef<THREE.InstancedMesh>(null);
  const trees = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const water = useRef<THREE.InstancedMesh>(null);
  const count = map.w * map.h;
  const waterTiles = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = 0; x < map.w; x += 1) for (let y = 0; y < map.h; y += 1) if (map.kinds[x][y] === "water") out.push([x, y]);
    return out;
  }, [map]);
  const borderTrees = useMemo(() => {
    const out: [number, number, number][] = [];
    for (const [x, y] of map.border) out.push([x, y, 0.85 + ((x * 7 + y * 13) % 5) * 0.1]);
    for (let i = 0; i < 60; i += 1) {
      const side = i % 4;
      const t = ((i * 37) % 60) / 60;
      const along = -map.w / 2 - 1 + t * (map.w + 2);
      const depth = map.w / 2 + 1 + ((i * 13) % 3) * 0.9;
      const p = side === 0 ? [along, -depth] : side === 1 ? [depth, along] : side === 2 ? [along, depth] : [-depth, along];
      out.push([p[0] + map.w / 2 - 0.5, p[1] + map.h / 2 - 0.5, 1 + ((i * 7) % 5) * 0.12]);
    }
    return out;
  }, [map]);
  const tuftCount = map.grassTiles.length * 3;

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    if (tiles.current) {
      let i = 0;
      for (let x = 0; x < map.w; x += 1) {
        for (let y = 0; y < map.h; y += 1) {
          const [wx, , wz] = at(x, y);
          const kind = map.kinds[x][y];
          m.makeTranslation(wx, kind === "water" ? -0.28 : -0.1, wz);
          tiles.current.setMatrixAt(i, m);
          col.set(kind === "path" ? c.path : kind === "water" ? c.base : (x + y) % 2 === 0 ? c.a : c.b);
          tiles.current.setColorAt(i, col);
          i += 1;
        }
      }
      tiles.current.instanceMatrix.needsUpdate = true;
      if (tiles.current.instanceColor) tiles.current.instanceColor.needsUpdate = true;
    }
    if (tufts.current) {
      const q = new THREE.Quaternion();
      map.grassTiles.forEach(([x, y], i) => {
        const [wx, , wz] = at(x, y);
        for (let k = 0; k < 3; k += 1) {
          const ox = (((x * 31 + y * 17 + k * 7) % 10) / 10 - 0.5) * 0.7;
          const oz = (((x * 13 + y * 29 + k * 11) % 10) / 10 - 0.5) * 0.7;
          const s = 0.8 + ((x + y + k) % 3) * 0.15;
          q.setFromEuler(new THREE.Euler(0, (x + k) * 1.3, 0));
          m.compose(new THREE.Vector3(wx + ox, 0.18 * s, wz + oz), q, new THREE.Vector3(s, s, s));
          tufts.current!.setMatrixAt(i * 3 + k, m);
        }
      });
      tufts.current.instanceMatrix.needsUpdate = true;
    }
    const q = new THREE.Quaternion();
    borderTrees.forEach(([x, y, s], i) => {
      const [wx, wz] = tileToWorld(x, y, AREA_GRID);
      m.compose(new THREE.Vector3(wx, 0.55 + s * 0.6, wz), q, new THREE.Vector3(s, s, s));
      trees.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(wx, 0.25, wz), q, new THREE.Vector3(1, 1, 1));
      trunks.current?.setMatrixAt(i, m);
    });
    if (trees.current) trees.current.instanceMatrix.needsUpdate = true;
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
    if (water.current) {
      waterTiles.forEach(([x, y], i) => {
        const [wx, , wz] = at(x, y);
        m.makeTranslation(wx, -0.06, wz);
        water.current!.setMatrixAt(i, m);
      });
      water.current.instanceMatrix.needsUpdate = true;
    }
  }, [map, c, borderTrees, waterTiles]);

  return (
    <group>
      <instancedMesh ref={tiles} args={[undefined, undefined, count]} receiveShadow>
        <boxGeometry args={[1, 0.2, 1]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      {waterTiles.length > 0 && (
        <instancedMesh ref={water} args={[undefined, undefined, waterTiles.length]}>
          <boxGeometry args={[1, 0.06, 1]} />
          <meshStandardMaterial color={c.water} roughness={0.15} metalness={0.1} transparent opacity={0.88} />
        </instancedMesh>
      )}
      {tuftCount > 0 && (
        <instancedMesh ref={tufts} args={[undefined, undefined, tuftCount]} castShadow>
          <coneGeometry args={[0.13, 0.42, 4]} />
          <meshStandardMaterial color={c.tall} roughness={0.8} />
        </instancedMesh>
      )}
      <instancedMesh ref={trees} args={[undefined, undefined, borderTrees.length]} castShadow>
        <coneGeometry args={[0.6, 1.5, 7]} />
        <meshStandardMaterial color={c.tree} roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, borderTrees.length]}>
        <cylinderGeometry args={[0.1, 0.12, 0.5, 6]} />
        <meshStandardMaterial color={c.trunk} roughness={0.9} />
      </instancedMesh>
      <RoundedBox args={[map.w + 0.6, 1.2, map.h + 0.6]} radius={0.3} position={[0, -0.8, 0]} receiveShadow>
        <meshStandardMaterial color={c.base} roughness={1} />
      </RoundedBox>
      <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={c.tree} roughness={1} />
      </mesh>
    </group>
  );
}

function Props({ area, map }: { area: AreaDef; map: AreaMap }) {
  const badges = useGameStore((s) => s.badges);
  const caught = useGameStore((s) => s.caught);
  const theme = AREA_THEMES[area.theme];
  return (
    <>
      {area.rocks.map(([x, y]) => (
        <group key={`r${x},${y}`} position={at(x, y)}>
          <DecorModel type="rock" seed={x * 7 + y} />
        </group>
      ))}
      {area.decor.map((d) => (
        <group key={`d${d.at[0]},${d.at[1]}`} position={at(d.at[0], d.at[1])}>
          <DecorModel type={d.type as DecorType} seed={d.at[0] * 3 + d.at[1]} />
        </group>
      ))}
      {map.nookRing
        .filter(([x, y]) => !(x === map.obstacle[0] && y === map.obstacle[1]))
        .map(([x, y]) => (
          <group key={`n${x},${y}`} position={at(x, y)}>
            <DecorModel type={(x + y) % 3 === 0 ? "pine" : "rock"} seed={x + y * 5} />
          </group>
        ))}
      <group position={at(area.home[0], area.home[1])} userData={{ entityId: "home", kind: "home" }} scale={0.45}>
        <Portal color={PALETTE.coral} ring={PALETTE.kraft} />
      </group>
      <group position={at(area.shop.at[0], area.shop.at[1])} userData={{ entityId: "shop", kind: "shop" }}>
        <Stall />
        <group position={[0, 0, -0.25]} scale={0.8}>
          <TrainerModel
            look={{ skin: "#F1C7A5", hair: "curly", hairColor: "#9D84F0" }}
            outfit={{ head: "olkihattu", body: "raitapaita", legs: "farkut", feet: "tennarit" }}
          />
        </group>
      </group>
      {area.next && (
        <group position={at(area.next.at[0], area.next.at[1])} userData={{ entityId: "gate", kind: "gate" }}>
          <Gate open={badges.includes(area.next.requires)} color={theme.accent} />
        </group>
      )}
      {area.legend && !caught.includes(area.legend.species) && (
        <Legend at={area.legend.at} species={area.legend.species} awake={badges.includes(area.legend.requires)} />
      )}
    </>
  );
}

function Legend({ at: pos, species, awake }: { at: [number, number]; species: string; awake: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = awake ? 0.3 + Math.sin(clock.elapsedTime * 2) * 0.15 : 0;
    ref.current.rotation.y = awake ? clock.elapsedTime * 0.6 : 0;
  });
  return (
    <group position={at(pos[0], pos[1])} userData={{ entityId: "legend", kind: "legend" }}>
      <group ref={ref} scale={awake ? 0.6 : 0.45}>
        <PetModel species={species} glow={awake ? 1 : 0} />
      </group>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.65, 24]} />
        <meshBasicMaterial color={awake ? PALETTE.teal : PALETTE.stone} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

const FACING_ROT = { up: Math.PI, down: 0, left: -Math.PI / 2, right: Math.PI / 2 } as const;

function Trainers({ area }: { area: AreaDef }) {
  const defeated = useGameStore((s) => s.defeated);
  const exclaim = useGameStore((s) => s.exclaim);
  const theme = AREA_THEMES[area.theme];
  const master = CONTENT.trainers[area.master.id];
  return (
    <>
      {area.trainers.map((t) => {
        const def = CONTENT.trainers[t.id];
        const beaten = defeated.includes(t.id);
        return (
          <group key={t.id}>
            <group position={at(t.at[0], t.at[1])} rotation={[0, FACING_ROT[t.facing], 0]} userData={{ entityId: t.id, kind: "trainer" }}>
              <TrainerModel look={def.look} outfit={def.outfit} />
              <Shadow r={0.36} />
              {exclaim?.trainerId === t.id ? <Exclaim /> : beaten ? null : <SpeechDot />}
            </group>
            {!beaten &&
              sightTiles(t.at, t.facing, t.sight).map(([x, y]) => (
                <mesh key={key(x, y)} position={[at(x, y)[0], 0.03, at(x, y)[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.7, 0.7]} />
                  <meshBasicMaterial color={PALETTE.lemon} transparent opacity={0.3} depthWrite={false} />
                </mesh>
              ))}
          </group>
        );
      })}
      <group position={at(area.master.at[0], area.master.at[1])}>
        <Arena color={theme.accent} />
        <group userData={{ entityId: area.master.id, kind: "trainer" }} scale={1.15}>
          <TrainerModel look={master.look} outfit={master.outfit} />
          {!defeated.includes(master.id) && <SpeechDot />}
        </group>
      </group>
    </>
  );
}

function Chests({ area }: { area: AreaDef; map: AreaMap }) {
  const opened = useGameStore((s) => s.openedChests);
  return (
    <>
      {area.chests.map((c) => (
        <group key={c.id} position={at(c.at[0], c.at[1])} userData={{ entityId: c.id, kind: "chest" }}>
          <Chest open={opened.includes(c.id)} />
        </group>
      ))}
    </>
  );
}

function Secret({ area, map }: { area: AreaDef; map: AreaMap }) {
  const cleared = useGameStore((s) => s.clearedObstacles.includes(area.secret.id));
  const opened = useGameStore((s) => s.openedChests.includes(area.secret.id));
  return (
    <>
      {!cleared && (
        <group position={at(map.obstacle[0], map.obstacle[1])} userData={{ entityId: "obstacle", kind: "obstacle" }}>
          <Obstacle type={area.secret.clearedBy} />
        </group>
      )}
      <group position={at(map.loot[0], map.loot[1])} userData={{ entityId: area.secret.id, kind: "chest" }}>
        <group scale={1.15}>
          <Chest open={opened} />
        </group>
        {!opened && <Sparkles />}
      </group>
    </>
  );
}

function Sparkles() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 1.5;
  });
  return (
    <group ref={ref} position={[0, 0.9, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos((i / 3) * Math.PI * 2) * 0.45, (i % 2) * 0.2, Math.sin((i / 3) * Math.PI * 2) * 0.45]}>
          <octahedronGeometry args={[0.08]} />
          <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  );
}

function Wilds({ map, blocked }: { map: AreaMap; blocked: Set<string> }) {
  const wilds = useGameStore((s) => s.wilds);
  return (
    <>
      {wilds.map((w) => (
        <WildPet key={w.id} wild={w} map={map} blocked={blocked} />
      ))}
    </>
  );
}

function WildPet({ wild, map, blocked }: { wild: WildOnMap; map: AreaMap; blocked: Set<string> }) {
  const ref = useRef<THREE.Group>(null);
  const spawn = useRef(0);
  const wait = useRef(2 + Math.random() * 3);
  const species = CONTENT.species[wild.species];
  const rare = species.rarity === "rare" || species.rarity === "legend";
  const startPos = useMemo(() => at(wild.tile.x, wild.tile.y), []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    spawn.current = Math.min(1, spawn.current + delta * 2);
    const [tx, , tz] = at(wild.tile.x, wild.tile.y);
    const dx = tx - g.position.x;
    const dz = tz - g.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.02) {
      const stepLen = Math.min(dist, delta * 1.4);
      g.position.x += (dx / dist) * stepLen;
      g.position.z += (dz / dist) * stepLen;
      g.rotation.y = dampAngle(g.rotation.y, Math.atan2(dx, dz), 8, delta);
      g.position.y = Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.12;
    } else {
      g.position.y = Math.abs(Math.sin(clock.elapsedTime * 2.5 + wild.tile.x)) * 0.05;
      wait.current -= delta;
      if (wait.current <= 0) {
        wait.current = 2.5 + Math.random() * 3.5;
        const s = useGameStore.getState();
        if (s.modal || s.scene !== "area") return;
        const options = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]
          .map(([ox, oy]) => ({ x: wild.tile.x + ox, y: wild.tile.y + oy }))
          .filter(
            (t) =>
              inBounds(t.x, t.y, AREA_GRID) &&
              map.kinds[t.x][t.y] === "grass" &&
              !blocked.has(key(t.x, t.y)) &&
              !s.wilds.some((o) => o.tile.x === t.x && o.tile.y === t.y),
          );
        if (options.length) s.moveWild(wild.id, options[Math.floor(Math.random() * options.length)]);
      }
    }
    const sc = 0.55 * (0.4 + 0.6 * spawn.current);
    g.scale.setScalar(sc);
  });

  return (
    <group ref={ref} position={startPos} scale={0.22} userData={{ entityId: wild.id, kind: "wild" }}>
      <PetModel species={species.id} glow={rare ? 0.8 : 0} />
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 20]} />
        <meshBasicMaterial color={rare ? PALETTE.gold : "#000000"} transparent opacity={rare ? 0.45 : 0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}
