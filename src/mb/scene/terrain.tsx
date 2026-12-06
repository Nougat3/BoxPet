"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Rng } from "@/core/rng";
import { kindAt, levelAt, VOID_LEVEL, type TileKind, type WorldMap } from "../core/world";

const ISLAND_BOTTOM = -4;

const CAP_COLOR: Partial<Record<TileKind, string>> = {
  grass: "#7DCB5A",
  tall: "#6BBE4C",
  flower: "#82CF5E",
  tree: "#72C452",
  rock: "#7DCB5A",
  path: "#E8C88E",
};

let pixelTexture: THREE.Texture | null = null;

/** 16 px greyscale noise, multiplied with each block's colour for the voxel look. */
export function pixelMap() {
  if (pixelTexture) return pixelTexture;
  const size = 16;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rng = new Rng(7);
  for (let y = 0; y < size; y += 1)
    for (let x = 0; x < size; x += 1) {
      const v = Math.round(220 + rng.next() * 35);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  pixelTexture = t;
  return t;
}

type Inst = { x: number; y: number; z: number; sx?: number; sy?: number; sz?: number; ry?: number; color: string };

function Instances({ items, geometry, shadow = true, map = true, kind }: { items: Inst[]; geometry: THREE.BufferGeometry; shadow?: boolean; map?: boolean; kind?: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const texture = useMemo(() => (map ? pixelMap() : null), [map]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z);
      o.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      o.rotation.set(0, it.ry ?? 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(it.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  if (items.length === 0) return null;
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]} castShadow={shadow} receiveShadow userData={{ kind }}>
      <meshStandardMaterial map={texture} roughness={0.9} metalness={0} />
    </instancedMesh>
  );
}

function jitter(hex: string, rng: Rng, amount = 0.06) {
  const c = new THREE.Color(hex);
  const f = 1 + (rng.next() - 0.5) * amount * 2;
  c.r = Math.min(1, c.r * f);
  c.g = Math.min(1, c.g * f);
  c.b = Math.min(1, c.b * f);
  return `#${c.getHexString()}`;
}

export function Terrain({ world }: { world: WorldMap }) {
  const half = world.w / 2;
  const data = useMemo(() => {
    const rng = new Rng(99);
    const blocks: Inst[] = [];
    const caps: Inst[] = [];
    const water: Inst[] = [];
    const trunks: Inst[] = [];
    const leaves: Inst[] = [];
    const rocks: Inst[] = [];
    const flowers: Inst[] = [];
    const tufts: Inst[] = [];
    const top = (x: number, y: number) => {
      const k = kindAt(world, x, y);
      if (k === "void") return ISLAND_BOTTOM;
      return k === "water" ? levelAt(world, x, y) - 1 : levelAt(world, x, y);
    };
    for (let y = 0; y < world.h; y += 1)
      for (let x = 0; x < world.w; x += 1) {
        const k = kindAt(world, x, y);
        if (k === "void") continue;
        const t = top(x, y);
        const edge = [kindAt(world, x + 1, y), kindAt(world, x - 1, y), kindAt(world, x, y + 1), kindAt(world, x, y - 1)].some((n) => n === "void");
        const neighborTop = Math.min(top(x + 1, y), top(x - 1, y), top(x, y + 1), top(x, y - 1));
        const bottom = edge ? ISLAND_BOTTOM - Math.floor(rng.next() * 3) : Math.min(neighborTop, t - 1);
        const wx = x + 0.5 - half;
        const wz = y + 0.5 - half;
        for (let l = Math.floor(bottom); l < t; l += 1) {
          const depth = t - l;
          const base = k === "sand" || k === "water" ? (depth <= 2 ? "#F1D9A0" : "#C9A877") : depth <= 1 ? "#9B6B43" : depth <= 3 ? "#8A5E3B" : l < -1 ? "#7E828F" : "#93979F";
          blocks.push({ x: wx, y: l + 0.5, z: wz, color: jitter(base, rng) });
        }
        const cap = CAP_COLOR[k];
        if (cap) caps.push({ x: wx, y: t - 0.07, z: wz, color: jitter(cap, rng, 0.05) });
        if (k === "water") water.push({ x: wx, y: levelAt(world, x, y) - 0.18, z: wz, color: "#4FB8F0" });
        if (k === "tree") {
          const h = 1 + Math.floor(rng.next() * 2) * 0.5;
          const ox = (rng.next() - 0.5) * 0.2;
          const oz = (rng.next() - 0.5) * 0.2;
          trunks.push({ x: wx + ox, y: t + h / 2, z: wz + oz, sx: 0.32, sy: h, sz: 0.32, color: jitter("#8C5A33", rng) });
          const green = rng.next() < 0.2 ? "#F29BB8" : rng.next() < 0.5 ? "#4FAF4A" : "#5FC255";
          const s = 1.15 + rng.next() * 0.3;
          leaves.push({ x: wx + ox, y: t + h + s / 2 - 0.1, z: wz + oz, sx: s, sy: s, sz: s, ry: rng.next() * 0.4, color: jitter(green, rng) });
          leaves.push({ x: wx + ox, y: t + h + s + 0.15, z: wz + oz, sx: s * 0.6, sy: s * 0.55, sz: s * 0.6, ry: rng.next(), color: jitter(green, rng, 0.1) });
        }
        if (k === "rock") rocks.push({ x: wx, y: t + 0.25, z: wz, sx: 0.7, sy: 0.5, sz: 0.6, ry: rng.next() * 3, color: jitter("#A6ABB5", rng) });
        if (k === "flower") {
          for (let i = 0; i < 3; i += 1) {
            const colors = ["#FF7FA8", "#FFE066", "#FFFFFF", "#9FD3FF", "#FF9F6B"];
            flowers.push({ x: wx + (rng.next() - 0.5) * 0.7, y: t + 0.12, z: wz + (rng.next() - 0.5) * 0.7, color: colors[Math.floor(rng.next() * colors.length)] });
          }
        }
        if (k === "tall") {
          for (let i = 0; i < 4; i += 1) {
            tufts.push({
              x: wx + (rng.next() - 0.5) * 0.8,
              y: t + 0.18,
              z: wz + (rng.next() - 0.5) * 0.8,
              sy: 0.7 + rng.next() * 0.6,
              ry: rng.next() * 3,
              color: jitter("#4FA83B", rng, 0.1),
            });
          }
        }
      }
    return { blocks, caps, water, trunks, leaves, rocks, flowers, tufts };
  }, [world, half]);

  const geo = useMemo(
    () => ({
      block: new THREE.BoxGeometry(1, 1, 1),
      cap: new THREE.BoxGeometry(1.02, 0.16, 1.02),
      water: new THREE.BoxGeometry(1, 0.06, 1),
      unit: new THREE.BoxGeometry(1, 1, 1),
      rock: new THREE.DodecahedronGeometry(0.6, 0),
      flower: new THREE.BoxGeometry(0.12, 0.12, 0.12),
      tuft: new THREE.BoxGeometry(0.08, 0.36, 0.08),
    }),
    [],
  );

  return (
    <group>
      <Instances items={data.blocks} geometry={geo.block} kind="terrain" />
      <Instances items={data.caps} geometry={geo.cap} kind="terrain" />
      <Instances items={data.trunks} geometry={geo.unit} />
      <Instances items={data.leaves} geometry={geo.unit} />
      <Instances items={data.rocks} geometry={geo.rock} map={false} />
      <Instances items={data.flowers} geometry={geo.flower} shadow={false} map={false} />
      <Instances items={data.tufts} geometry={geo.tuft} shadow={false} map={false} />
      <Water items={data.water} geometry={geo.water} />
    </group>
  );
}

function Water({ items, geometry }: { items: Inst[]; geometry: THREE.BufferGeometry }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  if (items.length === 0) return null;
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]} receiveShadow userData={{ kind: "terrain" }}>
      <meshStandardMaterial color="#58BFF2" emissive="#2E8FE0" emissiveIntensity={0.25} transparent opacity={0.82} roughness={0.15} metalness={0.1} />
    </instancedMesh>
  );
}

/** World-space Y of the ground top under a tile, as used by the terrain renderer. */
export function groundTop(world: WorldMap, x: number, y: number) {
  const l = levelAt(world, x, y);
  return l === VOID_LEVEL ? 0 : l;
}
