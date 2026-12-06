"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE } from "../models/materials";
import { useGameStore } from "../store";
import type { Fx } from "../types";

export function Effects() {
  const fx = useGameStore((s) => s.fx);
  return (
    <>
      {fx.map((f) => (
        <FxView key={f.id} fx={f} />
      ))}
    </>
  );
}

function FxView({ fx }: { fx: Fx }) {
  switch (fx.kind) {
    case "confetti":
      return <Confetti pos={fx.pos} />;
    case "dust":
      return <Dust pos={fx.pos} />;
    case "sparkle":
      return <Sparkle pos={fx.pos} />;
    case "text":
      return (
        <Html position={fx.pos} center zIndexRange={[40, 0]} style={{ pointerEvents: "none" }}>
          <div className="fx-float whitespace-nowrap font-display text-2xl font-black text-white [text-shadow:0_3px_0_#3B2F4A,0_0_12px_rgba(0,0,0,0.3)]">
            {fx.text}
          </div>
        </Html>
      );
    default: {
      const _exhaustive: never = fx.kind;
      return _exhaustive;
    }
  }
}

const CONFETTI_COLORS = [PALETTE.coral, PALETTE.lemon, PALETTE.mint, PALETTE.lilac, PALETTE.sky, PALETTE.pink];
const N_CONFETTI = 36;

export function Confetti({ pos }: { pos: [number, number, number] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const parts = useMemo(
    () =>
      Array.from({ length: N_CONFETTI }, () => ({
        p: new THREE.Vector3(...pos),
        v: new THREE.Vector3((Math.random() - 0.5) * 5, 4 + Math.random() * 4, (Math.random() - 0.5) * 5),
        r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0),
      })),
    [pos],
  );
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    parts.forEach((_, i) => m.setColorAt(i, new THREE.Color(CONFETTI_COLORS[i % CONFETTI_COLORS.length])));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [parts]);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    parts.forEach((c, i) => {
      c.v.y -= 9 * delta;
      c.v.multiplyScalar(0.985);
      c.p.addScaledVector(c.v, delta);
      if (c.p.y < pos[1] + 0.05) {
        c.p.y = pos[1] + 0.05;
        c.v.set(0, 0, 0);
      }
      c.r.x += delta * 6;
      c.r.y += delta * 4;
      tmp.position.copy(c.p);
      tmp.rotation.copy(c.r);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N_CONFETTI]}>
      <boxGeometry args={[0.14, 0.02, 0.09]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  );
}

export function Dust({ pos }: { pos: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += delta;
    const g = group.current;
    if (!g) return;
    g.children.forEach((child, i) => {
      const a = (i / g.children.length) * Math.PI * 2;
      const r = 0.4 + t.current * 2.2;
      child.position.set(Math.cos(a) * r, 0.15 + t.current * 0.6, Math.sin(a) * r);
      const s = 0.25 + t.current * 0.4;
      child.scale.setScalar(s);
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = Math.max(0, 0.85 - t.current * 0.9);
    });
  });
  return (
    <group ref={group} position={pos}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#FFF3DE" transparent opacity={0.85} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

export function Sparkle({ pos }: { pos: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);
  const seeds = useMemo(() => Array.from({ length: 12 }, () => Math.random()), []);
  useFrame((_, delta) => {
    t.current += delta;
    const g = group.current;
    if (!g) return;
    g.children.forEach((child, i) => {
      const a = seeds[i] * Math.PI * 2;
      const r = 0.3 + t.current * (0.8 + seeds[i]);
      child.position.set(Math.cos(a) * r, t.current * (1.5 + seeds[i]), Math.sin(a) * r);
      child.rotation.y += delta * 5;
      child.scale.setScalar(Math.max(0, 0.16 * (1 - t.current / 1.5)));
    });
  });
  return (
    <group ref={group} position={pos}>
      {seeds.map((s, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[1]} />
          <meshStandardMaterial
            color={s > 0.5 ? PALETTE.gold : PALETTE.teal}
            emissive={s > 0.5 ? PALETTE.gold : PALETTE.teal}
            emissiveIntensity={1}
          />
        </mesh>
      ))}
    </group>
  );
}
