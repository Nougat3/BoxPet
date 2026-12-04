"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { VILLAGE_GRID, worldToTile, type GridSize } from "./grid";
import type { Tile } from "./types";

export const CAMERA_OFFSET = new THREE.Vector3(1, 1.15, 1).normalize().multiplyScalar(40);

export type TapHit = { entityId: string | null; kind: string | null; tile: Tile };

type Props = {
  onTap: (hit: TapHit) => void;
  onGhostDrag?: (tile: Tile) => void;
  start: [number, number];
  grid?: GridSize;
  follow?: RefObject<THREE.Object3D | null>;
};

const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const TAP_SLOP = 8;

export function CameraRig({ onTap, onGhostDrag, start, grid = VILLAGE_GRID, follow }: Props) {
  const bounds = grid.w / 2;
  const lastFollow = useRef<THREE.Vector3 | null>(null);
  const followUntil = useRef(0);
  const { camera, gl, scene, size } = useThree();
  const target = useRef(new THREE.Vector3(start[0], 0, start[1]));
  const velocity = useRef(new THREE.Vector2());
  const dragging = useRef(false);
  const baseZoom = Math.max(22, Math.min(size.width, size.height) / 16);
  const zoomGoal = useRef(baseZoom);
  const handlers = useRef({ onTap, onGhostDrag });
  handlers.current = { onTap, onGhostDrag };

  useEffect(() => {
    target.current.set(start[0], 0, start[1]);
    velocity.current.set(0, 0);
    camera.position.copy(target.current).add(CAMERA_OFFSET);
    camera.lookAt(target.current);
    camera.updateMatrixWorld();
  }, [camera, start]);

  useEffect(() => {
    const el = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt: { x: number; y: number } | null = null;
    let moved = false;
    let mode: "pan" | "ghost" | "pinch" | null = null;
    let anchor: THREE.Vector3 | null = null;
    let pinchDist = 0;
    let pinchZoom = 0;
    let lastT = 0;
    let lastTarget = new THREE.Vector3();

    const aim = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
    };
    const groundPoint = (cx: number, cy: number) => {
      aim(cx, cy);
      const p = new THREE.Vector3();
      return raycaster.ray.intersectPlane(groundPlane, p) ? p : null;
    };
    const pick = (cx: number, cy: number) => {
      aim(cx, cy);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const h of hits) {
        let o: THREE.Object3D | null = h.object;
        while (o) {
          if (o.userData.entityId) {
            return { entityId: o.userData.entityId as string, kind: (o.userData.kind as string) ?? null };
          }
          o = o.parent;
        }
      }
      return null;
    };
    const applyCamera = () => {
      clampTarget(target.current, bounds);
      camera.position.copy(target.current).add(CAMERA_OFFSET);
      camera.updateMatrixWorld();
    };

    const onDown = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      velocity.current.set(0, 0);
      if (pointers.size === 1) {
        downAt = { x: e.clientX, y: e.clientY };
        moved = false;
        const hit = pick(e.clientX, e.clientY);
        if (hit?.kind === "ghost" && handlers.current.onGhostDrag) {
          mode = "ghost";
        } else {
          mode = "pan";
          anchor = groundPoint(e.clientX, e.clientY);
          lastT = performance.now();
          lastTarget = target.current.clone();
        }
        dragging.current = true;
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        pinchZoom = zoomGoal.current;
        mode = "pinch";
        moved = true;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > TAP_SLOP) moved = true;

      if (mode === "pinch" && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0) zoomGoal.current = clampZoom(pinchZoom * (d / pinchDist), baseZoom);
        return;
      }
      if (mode === "ghost") {
        const p = groundPoint(e.clientX, e.clientY);
        if (p) handlers.current.onGhostDrag?.(worldToTile(p.x, p.z, grid));
        return;
      }
      if (mode === "pan" && anchor && moved) {
        const cur = groundPoint(e.clientX, e.clientY);
        if (!cur) return;
        target.current.add(anchor.clone().sub(cur));
        applyCamera();
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        velocity.current.set(
          (target.current.x - lastTarget.x) / dt,
          (target.current.z - lastTarget.z) / dt,
        );
        lastT = now;
        lastTarget = target.current.clone();
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size === 0) {
        dragging.current = false;
        if (performance.now() - lastT > 80) velocity.current.set(0, 0);
        if (!moved && mode !== "pinch" && downAt) {
          const hit = pick(e.clientX, e.clientY);
          const p = groundPoint(e.clientX, e.clientY);
          const tile = p ? worldToTile(p.x, p.z, grid) : { x: -1, y: -1 };
          handlers.current.onTap({ entityId: hit?.entityId ?? null, kind: hit?.kind ?? null, tile });
        }
        mode = null;
        downAt = null;
        anchor = null;
      } else if (pointers.size === 1) {
        const [only] = [...pointers.values()];
        mode = "pan";
        anchor = groundPoint(only.x, only.y);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomGoal.current = clampZoom(zoomGoal.current * Math.exp(-e.deltaY * 0.0015), baseZoom);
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
    };
  }, [camera, gl, scene, baseZoom, grid, bounds]);

  useFrame(({ clock }, delta) => {
    const ortho = camera as THREE.OrthographicCamera;
    const followed = follow?.current;
    if (followed) {
      const p = followed.position;
      if (lastFollow.current && lastFollow.current.distanceToSquared(p) > 1e-6) {
        followUntil.current = clock.elapsedTime + 0.6;
      }
      lastFollow.current = p.clone();
      if (!dragging.current && clock.elapsedTime < followUntil.current) {
        velocity.current.set(0, 0);
        target.current.x = THREE.MathUtils.damp(target.current.x, p.x, 3, delta);
        target.current.z = THREE.MathUtils.damp(target.current.z, p.z, 3, delta);
        clampTarget(target.current, bounds);
        camera.position.copy(target.current).add(CAMERA_OFFSET);
      }
    }
    if (!dragging.current && velocity.current.lengthSq() > 1e-8) {
      const ms = delta * 1000;
      target.current.x += velocity.current.x * ms;
      target.current.z += velocity.current.y * ms;
      velocity.current.multiplyScalar(Math.pow(0.9, ms / 16));
      clampTarget(target.current, bounds);
      camera.position.copy(target.current).add(CAMERA_OFFSET);
    }
    const z = THREE.MathUtils.damp(ortho.zoom, zoomGoal.current, 10, delta);
    if (Math.abs(z - ortho.zoom) > 0.01) {
      ortho.zoom = z;
      ortho.updateProjectionMatrix();
    }
  });

  return null;
}

function clampTarget(v: THREE.Vector3, bounds: number) {
  v.x = THREE.MathUtils.clamp(v.x, -bounds, bounds);
  v.z = THREE.MathUtils.clamp(v.z, -bounds, bounds);
}

function clampZoom(z: number, base: number) {
  return THREE.MathUtils.clamp(z, base * 0.65, base * 2.6);
}
