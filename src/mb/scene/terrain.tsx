"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Rng } from "@/core/rng";
import { PALETTE } from "@/game/models/materials";
import { kindAt, levelAt, VOID_LEVEL, type TileKind, type WorldMap } from "../core/world";

const ISLAND_BOTTOM = -4;

const CAP_COLOR: Partial<Record<TileKind, string>> = {
  grass: PALETTE.grass,
  tall: "#6BC84E",
  flower: "#86D660",
  tree: "#72C856",
  rock: PALETTE.grass,
  path: "#E8C89A",
};

/** Soft luminance wash — no Minecraft-style grain. */
let softTexture: THREE.Texture | null = null;

export function softMap() {
  if (softTexture) return softTexture;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size * 0.35, size * 0.3, 4, size * 0.5, size * 0.5, size * 0.7);
  g.addColorStop(0, "rgb(255,255,255)");
  g.addColorStop(0.55, "rgb(236,236,236)");
  g.addColorStop(1, "rgb(210,210,210)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  softTexture = t;
  return t;
}

/** @deprecated alias — callers expecting pixelMap keep working */
export function pixelMap() {
  return softMap();
}

type Inst = { x: number; y: number; z: number; sx?: number; sy?: number; sz?: number; ry?: number; color: string };

function Instances({
  items,
  geometry,
  shadow = true,
  map = true,
  kind,
  roughness = 0.72,
}: {
  items: Inst[];
  geometry: THREE.BufferGeometry;
  shadow?: boolean;
  map?: boolean;
  kind?: string;
  roughness?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const texture = useMemo(() => (map ? softMap() : null), [map]);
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
      <meshStandardMaterial map={texture} roughness={roughness} metalness={0} />
    </instancedMesh>
  );
}

function jitter(hex: string, rng: Rng, amount = 0.04) {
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
          const base =
            k === "sand" || k === "water"
              ? depth <= 2
                ? "#F0D9A8"
                : "#C9A877"
              : depth <= 1
                ? "#A87448"
                : depth <= 3
                  ? "#8F5F38"
                  : l < -1
                    ? "#7A7E90"
                    : "#9094A0";
          blocks.push({ x: wx, y: l + 0.5, z: wz, color: jitter(base, rng, 0.03) });
        }
        const cap = CAP_COLOR[k];
        if (cap) caps.push({ x: wx, y: t - 0.06, z: wz, sx: 1.02, sy: 0.14, sz: 1.02, color: jitter(cap, rng, 0.035) });
        if (k === "water") water.push({ x: wx, y: levelAt(world, x, y) - 0.16, z: wz, color: PALETTE.water });
        if (k === "tree") {
          const h = 1.1 + Math.floor(rng.next() * 2) * 0.45;
          const ox = (rng.next() - 0.5) * 0.15;
          const oz = (rng.next() - 0.5) * 0.15;
          trunks.push({ x: wx + ox, y: t + h / 2, z: wz + oz, sx: 0.34, sy: h, sz: 0.34, color: jitter(PALETTE.woodDark, rng) });
          const green = rng.next() < 0.18 ? "#F29BB8" : rng.next() < 0.45 ? "#5CBF4A" : "#6BD35A";
          const s = 1.2 + rng.next() * 0.28;
          leaves.push({ x: wx + ox, y: t + h + s / 2 - 0.08, z: wz + oz, sx: s, sy: s * 0.95, sz: s, ry: rng.next() * 0.35, color: jitter(green, rng) });
          leaves.push({
            x: wx + ox + 0.15,
            y: t + h + s * 0.55,
            z: wz + oz - 0.1,
            sx: s * 0.7,
            sy: s * 0.65,
            sz: s * 0.7,
            ry: rng.next(),
            color: jitter(green, rng, 0.08),
          });
        }
        if (k === "rock") rocks.push({ x: wx, y: t + 0.28, z: wz, sx: 0.72, sy: 0.52, sz: 0.62, ry: rng.next() * 3, color: jitter("#A8ADB8", rng) });
        if (k === "flower") {
          for (let i = 0; i < 3; i += 1) {
            const colors = ["#FF7FA8", "#FFFFFF", "#9FD3FF", "#FF9F6B", "#C9B6FF"];
            flowers.push({
              x: wx + (rng.next() - 0.5) * 0.7,
              y: t + 0.14,
              z: wz + (rng.next() - 0.5) * 0.7,
              color: colors[Math.floor(rng.next() * colors.length)],
            });
          }
        }
        if (k === "tall") {
          for (let i = 0; i < 4; i += 1) {
            tufts.push({
              x: wx + (rng.next() - 0.5) * 0.8,
              y: t + 0.2,
              z: wz + (rng.next() - 0.5) * 0.8,
              sy: 0.75 + rng.next() * 0.55,
              ry: rng.next() * 3,
              color: jitter(PALETTE.grassDark, rng, 0.08),
            });
          }
        }
      }
    return { blocks, caps, water, trunks, leaves, rocks, flowers, tufts };
  }, [world, half]);

  const geo = useMemo(
    () => ({
      block: new THREE.BoxGeometry(0.98, 0.98, 0.98),
      cap: new THREE.BoxGeometry(1, 1, 1),
      water: new THREE.BoxGeometry(1, 0.08, 1),
      unit: new THREE.BoxGeometry(1, 1, 1),
      rock: new THREE.DodecahedronGeometry(0.55, 0),
      flower: new THREE.BoxGeometry(0.14, 0.14, 0.14),
      tuft: new THREE.BoxGeometry(0.09, 0.38, 0.09),
    }),
    [],
  );

  return (
    <group>
      <Instances items={data.blocks} geometry={geo.block} kind="terrain" roughness={0.78} />
      <Instances items={data.caps} geometry={geo.cap} kind="terrain" roughness={0.65} />
      <Instances items={data.trunks} geometry={geo.unit} roughness={0.85} />
      <Instances items={data.leaves} geometry={geo.unit} roughness={0.6} />
      <Instances items={data.rocks} geometry={geo.rock} map={false} roughness={0.9} />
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
      <meshStandardMaterial color="#5BC4F5" emissive="#3A9AE0" emissiveIntensity={0.35} transparent opacity={0.78} roughness={0.12} metalness={0.08} />
    </instancedMesh>
  );
}

/** World-space Y of the ground top under a tile, as used by the terrain renderer. */
export function groundTop(world: WorldMap, x: number, y: number) {
  const l = levelAt(world, x, y);
  return l === VOID_LEVEL ? 0 : l;
}
