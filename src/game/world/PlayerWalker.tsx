"use client";

import { useFrame } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { playSfx } from "../audio";
import { besideTile, findPath, inBounds, nearestFree, tileToWorld, worldToTile, type GridSize } from "../grid";
import { PetModel } from "../models/pet";
import { TrainerModel } from "../models/trainer";
import { teamPets, useGameStore } from "../store";
import type { ArriveAction, Tile } from "../types";

const SPEED = 3.6;

type Props = { blocked: Set<string>; grid: GridSize; wander?: boolean };

export const PlayerWalker = forwardRef<Group | null, Props>(function PlayerWalker({ blocked, grid, wander }, ref) {
  const trainer = useGameStore((s) => s.trainer);
  const leader = useGameStore((s) => teamPets(s)[0]);
  const goal = useGameStore((s) => s.goal);
  const group = useRef<Group>(null);
  const body = useRef<Group>(null);
  const pet = useRef<Group>(null);
  const path = useRef<Tile[]>([]);
  const action = useRef<ArriveAction | undefined>(undefined);
  const idle = useRef(0);
  const hop = useRef(0);
  const petHop = useRef(0);
  const [petHappy, setPetHappy] = useState(false);
  const trail = useRef<[number, number][]>([]);
  const [legPhase, setLegPhase] = useState(0);
  useImperativeHandle(ref, () => group.current as Group, []);

  const start = useMemo(() => {
    const t = useGameStore.getState().playerTile;
    return tileToWorld(t.x, t.y, grid);
  }, [grid]);

  useEffect(() => {
    if (!goal || !group.current) return;
    const here = worldToTile(group.current.position.x, group.current.position.z, grid);
    const goalKey = `${goal.tile.x},${goal.tile.y}`;
    const target = blocked.has(goalKey)
      ? goal.action
        ? besideTile(blocked, goal.tile, here, grid)
        : nearestFree(blocked, goal.tile, grid)
      : goal.tile;
    action.current = goal.action;
    idle.current = 0;
    if (!target) {
      useGameStore.getState().showToast("Sinne ei pääse kävelemällä.");
      return;
    }
    const route = findPath(blocked, here, target, grid);
    path.current = route;
    if (route.length === 0) {
      const a = action.current;
      action.current = undefined;
      if (a) useGameStore.getState().arrive(a);
    }
  }, [goal, blocked, grid]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const next = path.current[0];
    const tr = trail.current;
    const last = tr[tr.length - 1];
    if (!last || Math.hypot(last[0] - g.position.x, last[1] - g.position.z) > 0.12) {
      tr.push([g.position.x, g.position.z]);
      if (tr.length > 40) tr.shift();
    }
    const p = pet.current;
    if (p) {
      const anchor = tr[Math.max(0, tr.length - 8)] ?? [g.position.x - 0.8, g.position.z];
      const dx = anchor[0] - p.position.x;
      const dz = anchor[1] - p.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        p.position.x += dx * Math.min(1, delta * 6);
        p.position.z += dz * Math.min(1, delta * 6);
        p.rotation.y = dampAngle(p.rotation.y, Math.atan2(dx, dz), 10, delta);
      }
      if (petHop.current > 0) {
        petHop.current = Math.max(0, petHop.current - delta * 1.8);
        p.position.y = Math.sin(petHop.current * Math.PI) * 0.7;
        p.rotation.y += delta * Math.PI * 3.6;
      } else {
        p.position.y = dist > 0.1 ? Math.abs(Math.sin(clock.elapsedTime * 12)) * 0.1 : Math.sin(clock.elapsedTime * 3) * 0.02;
      }
    }

    if (next) {
      const [tx, tz] = tileToWorld(next.x, next.y, grid);
      const dx = tx - g.position.x;
      const dz = tz - g.position.z;
      const dist = Math.hypot(dx, dz);
      const stepLen = SPEED * delta;
      g.rotation.y = dampAngle(g.rotation.y, Math.atan2(dx, dz), 14, delta);
      if (dist <= stepLen) {
        g.position.x = tx;
        g.position.z = tz;
        path.current.shift();
        const s = useGameStore.getState();
        const stop = s.stepOnto(next);
        if (stop) {
          path.current = [];
          action.current = undefined;
        } else if (path.current.length === 0) {
          const a = action.current;
          action.current = undefined;
          if (a) s.arrive(a);
        }
      } else {
        g.position.x += (dx / dist) * stepLen;
        g.position.z += (dz / dist) * stepLen;
      }
      setLegPhase((v) => v + delta * 14);
      if (body.current) body.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 14)) * 0.06;
      return;
    }

    if (body.current) {
      if (hop.current > 0) {
        hop.current = Math.max(0, hop.current - delta * 2.2);
        body.current.position.y = Math.sin(hop.current * Math.PI) * 0.6;
        body.current.rotation.y = (1 - hop.current) * Math.PI * 2;
      } else {
        body.current.position.y = 0;
        body.current.rotation.y = 0;
      }
    }

    if (!wander) return;
    const s = useGameStore.getState();
    if (s.modal || s.mode !== "play") {
      idle.current = 0;
      return;
    }
    idle.current += delta;
    if (idle.current > 10) {
      idle.current = 0;
      const here = worldToTile(g.position.x, g.position.z, grid);
      for (let i = 0; i < 8; i += 1) {
        const t = { x: here.x + Math.round(Math.random() * 4 - 2), y: here.y + Math.round(Math.random() * 4 - 2) };
        if (inBounds(t.x, t.y, grid) && !blocked.has(`${t.x},${t.y}`)) {
          s.walkTo(t);
          break;
        }
      }
    }
  });

  useEffect(() => {
    return useGameStore.subscribe((s, prev) => {
      if (s.bounce && s.bounce !== prev.bounce && s.bounce.id === "player") {
        hop.current = 1;
        playSfx("pop");
      }
      if (s.bounce && s.bounce !== prev.bounce && leader && s.bounce.id === `pet:${leader.uid}`) {
        petHop.current = 1;
        setPetHappy(true);
      }
    });
  }, [leader]);

  useEffect(() => {
    if (!petHappy) return;
    const timer = setTimeout(() => setPetHappy(false), 1600);
    return () => clearTimeout(timer);
  }, [petHappy]);

  if (!trainer) return null;

  return (
    <>
      <group ref={group} position={[start[0], 0, start[1]]} userData={{ entityId: "player", kind: "player" }}>
        <group ref={body}>
          <TrainerModel look={trainer.look} outfit={trainer.outfit} legPhase={legPhase} />
        </group>
        <Shadow r={0.36} />
      </group>
      {leader && (
        <group ref={pet} position={[start[0] - 0.8, 0, start[1]]} userData={{ entityId: `pet:${leader.uid}`, kind: "pet" }}>
          <group scale={0.8}>
            <PetModel species={leader.species} cosmetics={leader.cosmetics} legPhase={legPhase} expression={petHappy ? "happy" : "open"} />
          </group>
          <Shadow r={0.3} />
        </group>
      )}
    </>
  );
});

export function Shadow({ r }: { r: number }) {
  return (
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 20]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
    </mesh>
  );
}

export function dampAngle(current: number, target: number, lambda: number, dt: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}
