"use client";

import { RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GRID } from "../content";
import { tileToWorld } from "../grid";
import type { Tile } from "../types";

type Theme = "village" | "forest";

const THEMES: Record<Theme, { a: string; b: string; path: string; base: string; outer: string; rim: string }> = {
  village: { a: "#8EDB6E", b: "#83D263", path: "#F3D9A4", base: "#B5835A", outer: "#7CC9E8", rim: "#5FB85A" },
  forest: { a: "#6FC77A", b: "#64BD70", path: "#E3C48E", base: "#8C6343", outer: "#5DA86A", rim: "#3F9A55" },
};

type Props = { theme: Theme; paths: Tile[]; showGrid: boolean };

export function Board({ theme, paths, showGrid }: Props) {
  const colors = THEMES[theme];
  const tiles = useRef<THREE.InstancedMesh>(null);
  const pathMesh = useRef<THREE.InstancedMesh>(null);
  const count = GRID.w * GRID.h;

  useLayoutEffect(() => {
    const mesh = tiles.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const ca = new THREE.Color(colors.a);
    const cb = new THREE.Color(colors.b);
    let i = 0;
    for (let x = 0; x < GRID.w; x += 1) {
      for (let y = 0; y < GRID.h; y += 1) {
        const [wx, wz] = tileToWorld(x, y);
        m.makeTranslation(wx, -0.1, wz);
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, (x + y) % 2 === 0 ? ca : cb);
        i += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [colors]);

  useLayoutEffect(() => {
    const mesh = pathMesh.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    paths.forEach((t, i) => {
      const [wx, wz] = tileToWorld(t.x, t.y);
      m.makeTranslation(wx, 0.01, wz);
      mesh.setMatrixAt(i, m);
    });
    mesh.count = paths.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [paths]);

  const rimTrees = useMemo(() => {
    const out: [number, number, number][] = [];
    const half = GRID.w / 2;
    for (let i = 0; i < 64; i += 1) {
      const side = i % 4;
      const t = ((i * 37) % 64) / 64;
      const along = -half - 1 + t * (GRID.w + 2);
      const depth = half + 1 + ((i * 13) % 3) * 0.9;
      const pos: [number, number] =
        side === 0 ? [along, -depth] : side === 1 ? [depth, along] : side === 2 ? [along, depth] : [-depth, along];
      out.push([pos[0], 0.7 + ((i * 7) % 5) * 0.12, pos[1]]);
    }
    return out;
  }, []);

  const trees = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = trees.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    rimTrees.forEach(([x, s, z], i) => {
      m.compose(new THREE.Vector3(x, s * 0.8 - 0.4, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [rimTrees]);

  return (
    <group>
      <instancedMesh ref={tiles} args={[undefined, undefined, count]} receiveShadow>
        <boxGeometry args={[1, 0.2, 1]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={pathMesh} args={[undefined, undefined, Math.max(1, paths.length)]} receiveShadow>
        <boxGeometry args={[0.96, 0.02, 0.96]} />
        <meshStandardMaterial color={colors.path} roughness={1} />
      </instancedMesh>
      <RoundedBox args={[GRID.w + 0.6, 1.2, GRID.h + 0.6]} radius={0.3} position={[0, -0.8, 0]} receiveShadow>
        <meshStandardMaterial color={colors.base} roughness={1} />
      </RoundedBox>
      <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={colors.outer} roughness={1} />
      </mesh>
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[GRID.w / 2 + 0.8, GRID.w / 2 + 4.5, 48]} />
        <meshStandardMaterial color={colors.rim} roughness={1} />
      </mesh>
      <instancedMesh ref={trees} args={[undefined, undefined, rimTrees.length]} castShadow>
        <coneGeometry args={[0.7, 1.8, 7]} />
        <meshStandardMaterial color={theme === "forest" ? "#2F8A4A" : "#46A85A"} roughness={0.8} />
      </instancedMesh>
      {showGrid && (
        <gridHelper args={[GRID.w, GRID.w, "#ffffff", "#ffffff"]} position={[0, 0.03, 0]} />
      )}
    </group>
  );
}
