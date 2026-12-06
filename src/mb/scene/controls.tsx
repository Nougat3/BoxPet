"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { PARTS, WORLD } from "../core/content";
import type { Dir, Tile } from "../core/types";
import { buildFocus, camBasis, cameraYaw, joy, player } from "../input";
import { areaOf, HALF, useMb, type Interact } from "../store";

const TAP_SLOP = 12;
const JOY_RADIUS = 55;

function edgeOf(fx: number, fy: number, always: boolean): Dir | null {
  const d: [Dir, number][] = [
    ["N", fy],
    ["S", 1 - fy],
    ["W", fx],
    ["E", 1 - fx],
  ];
  const [dir, dist] = d.reduce((a, b) => (b[1] < a[1] ? b : a));
  return always || dist < 0.28 ? dir : null;
}

export function MbControls() {
  const { camera, gl, scene } = useThree();
  const target = useRef(new THREE.Vector3(player.x - HALF, 0, player.y - HALF));
  const dist = useRef(16);
  // Tilted 3/4 — still “from above”, matches key art / v2.2 camera proposal
  const pitch = useRef(0.78);

  useEffect(() => {
    const el = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointers = new Map<number, { x: number; y: number }>();
    let start: { x: number; y: number; id: number } | null = null;
    let last = { x: 0, y: 0 };
    let moved = false;
    let mode: "joy" | "orbit" | "pan" | "paint" | "pinch" | null = null;
    let pinchDist = 0;
    let pinchStart = 0;

    const aim = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
    };

    const buildPoint = (cx: number, cy: number) => {
      const s = useMb.getState();
      if (!s.build) return null;
      const area = areaOf(s.build.area, s.creative);
      const level = area.level ?? 0;
      aim(cx, cy);
      const p = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -level), p)) return null;
      const tx = p.x + HALF;
      const ty = p.z + HALF;
      const tool = s.build.tool;
      const wallTool = tool?.k === "part" && PARTS[tool.part]?.slot === "wall";
      const x = Math.floor(tx);
      const y = Math.floor(ty);
      return { x, y, edge: edgeOf(tx - x, ty - y, wallTool) };
    };

    const tapPlay = (cx: number, cy: number) => {
      aim(cx, cy);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const h of hits) {
        let o: THREE.Object3D | null = h.object;
        let kind: string | undefined;
        while (o) {
          if (o.userData.interact) {
            const tile = o.userData.tile as Tile;
            useMb.getState().walkTo(tile, o.userData.interact as Interact);
            return;
          }
          kind ??= o.userData.kind as string | undefined;
          o = o.parent;
        }
        if (kind === "terrain" || kind === "part") {
          const n = h.face?.normal ?? new THREE.Vector3(0, 1, 0);
          const tile = { x: Math.floor(h.point.x + HALF - n.x * 0.02), y: Math.floor(h.point.z + HALF - n.z * 0.02) };
          if (tile.x >= 0 && tile.y >= 0 && tile.x < WORLD.w && tile.y < WORLD.h) useMb.getState().walkTo(tile);
          return;
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic pointers (tests, some webviews) cannot be captured.
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        last = { x: e.clientX, y: e.clientY };
        moved = false;
        mode = null;
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        pinchStart = dist.current;
        mode = "pinch";
        moved = true;
        joy.active = false;
        joy.x = 0;
        joy.y = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const s = useMb.getState();
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === "mouse" && s.mode === "build") s.hoverBuild(buildPoint(e.clientX, e.clientY));
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === "pinch" && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0) dist.current = THREE.MathUtils.clamp(pinchStart * (pinchDist / d), 8, 34);
        return;
      }
      if (!start || e.pointerId !== start.id) return;
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) {
        moved = true;
        const r = el.getBoundingClientRect();
        const paint =
          s.mode === "build" && s.creative && s.build?.tool && (s.build.tool.k === "part" || s.build.tool.k === "remove");
        if (paint) mode = "paint";
        else if (s.mode === "build") mode = "pan";
        else if (start.x - r.left < r.width * 0.5) {
          mode = "joy";
          joy.active = true;
          joy.ox = start.x;
          joy.oy = start.y;
          s.clearGoal();
        } else mode = "orbit";
      }
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      switch (mode) {
        case "joy": {
          const vx = (e.clientX - joy.ox) / JOY_RADIUS;
          const vy = (e.clientY - joy.oy) / JOY_RADIUS;
          const len = Math.hypot(vx, vy);
          const k = len > 1 ? 1 / len : 1;
          joy.x = vx * k;
          joy.y = vy * k;
          break;
        }
        case "orbit":
          cameraYaw.value -= dx * 0.008;
          pitch.current = THREE.MathUtils.clamp(pitch.current + dy * 0.004, 0.55, 1.25);
          break;
        case "paint": {
          const t = buildPoint(e.clientX, e.clientY);
          if (t) s.tapBuild(t);
          break;
        }
        case "pan": {
          const k = dist.current * 0.0022;
          const fx = camBasis.fx;
          const fz = camBasis.fz;
          buildFocus.x += (fz * dx + fx * dy) * k;
          buildFocus.z += (-fx * dx + fz * dy) * k;
          const area = s.build ? areaOf(s.build.area, s.creative).rect : WORLD.plot;
          buildFocus.x = THREE.MathUtils.clamp(buildFocus.x, area.x - HALF - 2, area.x + area.w - HALF + 2);
          buildFocus.z = THREE.MathUtils.clamp(buildFocus.z, area.y - HALF - 2, area.y + area.h - HALF + 2);
          break;
        }
        case "pinch":
        case null:
          break;
        default: {
          const _exhaustive: never = mode;
          return _exhaustive;
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (start && e.pointerId === start.id) {
        if (!moved) {
          const s = useMb.getState();
          if (s.mode === "build") {
            const t = buildPoint(e.clientX, e.clientY);
            if (t) s.tapBuild(t);
          } else if (s.view === "world" && !s.modal) {
            tapPlay(e.clientX, e.clientY);
          }
        }
        if (mode === "joy") {
          joy.active = false;
          joy.x = 0;
          joy.y = 0;
        }
        start = null;
        mode = pointers.size > 0 ? mode : null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      dist.current = THREE.MathUtils.clamp(dist.current * Math.exp(e.deltaY * 0.001), 8, 34);
    };

    el.style.touchAction = "none";
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      joy.active = false;
      joy.x = 0;
      joy.y = 0;
    };
  }, [camera, gl, scene]);

  const lastMode = useRef<"play" | "build">("play");
  const modeDist = useRef({ play: 15, build: 22 });

  useFrame((_, delta) => {
    const s = useMb.getState();
    if (s.mode !== lastMode.current) {
      modeDist.current[lastMode.current] = dist.current;
      lastMode.current = s.mode;
      dist.current = modeDist.current[s.mode];
      if (s.mode === "build" && s.build) {
        const r = areaOf(s.build.area).rect;
        buildFocus.x = r.x + r.w / 2 - HALF;
        buildFocus.z = r.y + r.h / 2 - HALF;
        if (s.build.area === "plot") dist.current = Math.max(dist.current, 20);
        else dist.current = 13;
      }
    }
    let goal: THREE.Vector3;
    if (s.mode === "build" && s.build) {
      const level = areaOf(s.build.area).level ?? 0;
      goal = new THREE.Vector3(buildFocus.x, level, buildFocus.z);
    } else {
      goal = new THREE.Vector3(player.x - HALF, player.h, player.y - HALF);
    }
    const k = 1 - Math.exp(-delta * 5);
    target.current.lerp(goal, k);
    const pitchGoal = s.mode === "build" ? Math.max(pitch.current, 1.0) : pitch.current;
    const yaw = cameraYaw.value;
    const d = dist.current;
    const off = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitchGoal), Math.sin(pitchGoal), Math.cos(yaw) * Math.cos(pitchGoal)).multiplyScalar(d);
    camera.position.copy(target.current).add(off);
    camera.lookAt(target.current.x, target.current.y + 0.6, target.current.z);
    camBasis.fx = -Math.sin(yaw);
    camBasis.fz = -Math.cos(yaw);
  });

  return null;
}
