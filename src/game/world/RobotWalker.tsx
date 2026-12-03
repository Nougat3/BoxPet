"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { getRobot } from "@/lib/world";
import { playSfx } from "../audio";
import { buildOccupancy, findPath, inBounds, nearestFree, tileToWorld, worldToTile, type Blocker } from "../grid";
import { RobotModel, speciesOf } from "../models/robot";
import { useGameStore } from "../store";
import type { ArriveAction, Tile } from "../types";

const SPEED = 3.4;

export function RobotWalker({ blockers }: { blockers: Blocker[] }) {
  const robotId = useGameStore((s) => s.robotId);
  const outfit = useGameStore((s) => s.outfit);
  const careLevel = useGameStore((s) => s.careLevel);
  const goal = useGameStore((s) => s.goal);
  const group = useRef<Group>(null);
  const body = useRef<Group>(null);
  const path = useRef<Tile[]>([]);
  const action = useRef<ArriveAction | undefined>(undefined);
  const idle = useRef(0);
  const hop = useRef(0);
  const [legPhase, setLegPhase] = useState(0);
  const occ = useMemo(() => buildOccupancy(blockers), [blockers]);

  const start = useMemo(() => {
    const t = useGameStore.getState().robotTile;
    const [x, z] = tileToWorld(t.x, t.y);
    return [x, z] as const;
  }, []);

  useEffect(() => {
    if (!goal || !group.current) return;
    const here = worldToTile(group.current.position.x, group.current.position.z);
    const target = occ.has(`${goal.tile.x},${goal.tile.y}`) ? nearestFree(occ, goal.tile) : goal.tile;
    action.current = goal.action;
    idle.current = 0;
    if (!target) return;
    const route = findPath(occ, here, target);
    path.current = route;
    if (route.length === 0) {
      const a = action.current;
      action.current = undefined;
      useGameStore.getState().setRobotTile(here);
      if (a) useGameStore.getState().arrive(a);
    }
  }, [goal, occ]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const next = path.current[0];
    if (next) {
      const [tx, tz] = tileToWorld(next.x, next.y);
      const dx = tx - g.position.x;
      const dz = tz - g.position.z;
      const dist = Math.hypot(dx, dz);
      const step = SPEED * delta;
      g.rotation.y = dampAngle(g.rotation.y, Math.atan2(dx, dz), 14, delta);
      if (dist <= step) {
        g.position.x = tx;
        g.position.z = tz;
        path.current.shift();
        if (path.current.length === 0) {
          const s = useGameStore.getState();
          s.setRobotTile(next);
          const a = action.current;
          action.current = undefined;
          if (a) s.arrive(a);
        }
      } else {
        g.position.x += (dx / dist) * step;
        g.position.z += (dz / dist) * step;
      }
      setLegPhase((p) => p + delta * 14);
      if (body.current) body.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 14)) * 0.08;
      return;
    }

    if (body.current) {
      if (hop.current > 0) {
        hop.current = Math.max(0, hop.current - delta * 2.2);
        body.current.position.y = Math.sin(hop.current * Math.PI) * 0.7;
        body.current.rotation.y = (1 - hop.current) * Math.PI * 2;
      } else {
        body.current.position.y = Math.sin(clock.elapsedTime * 2.5) * 0.03;
        body.current.rotation.y = 0;
      }
    }

    const s = useGameStore.getState();
    if (s.modal || s.mode !== "play") {
      idle.current = 0;
      return;
    }
    idle.current += delta;
    if (idle.current > 8) {
      idle.current = 0;
      const here = worldToTile(g.position.x, g.position.z);
      for (let i = 0; i < 8; i += 1) {
        const t = { x: here.x + Math.round(Math.random() * 6 - 3), y: here.y + Math.round(Math.random() * 6 - 3) };
        if (inBounds(t.x, t.y) && !occ.has(`${t.x},${t.y}`)) {
          s.walkTo(t);
          break;
        }
      }
    }
  });

  useEffect(() => {
    const unsub = useGameStore.subscribe((s, prev) => {
      if (s.bounce && s.bounce !== prev.bounce && s.bounce.id === "robot") {
        hop.current = 1;
        playSfx("pop");
      }
    });
    return unsub;
  }, []);

  const robot = robotId ? getRobot(robotId) : undefined;
  if (!robot) return null;

  return (
    <group ref={group} position={[start[0], 0, start[1]]} userData={{ entityId: "robot", kind: "robot" }}>
      <group ref={body}>
        <RobotModel
          species={speciesOf(robot.id)}
          color={robot.color}
          outfit={outfit}
          glow={Math.min(1, careLevel / 10)}
          legPhase={legPhase}
        />
      </group>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function dampAngle(current: number, target: number, lambda: number, dt: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}
