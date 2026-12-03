"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { PALETTE } from "../models/materials";

const BUTTERFLIES = [
  { c: PALETTE.pink, cx: -3, cz: 2, r: 3, h: 1.6, s: 0.5 },
  { c: PALETTE.lemon, cx: 4, cz: -3, r: 2.5, h: 1.9, s: 0.65 },
  { c: PALETTE.lilac, cx: 2, cz: 5, r: 3.5, h: 1.4, s: 0.4 },
  { c: PALETTE.sky, cx: -5, cz: -5, r: 2, h: 2.2, s: 0.55 },
];

export function Butterflies() {
  return (
    <>
      {BUTTERFLIES.map((b, i) => (
        <Butterfly key={i} {...b} phase={i * 1.7} />
      ))}
    </>
  );
}

function Butterfly({ c, cx, cz, r, h, s, phase }: (typeof BUTTERFLIES)[number] & { phase: number }) {
  const group = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * s + phase;
    const g = group.current;
    if (!g) return;
    const x = cx + Math.cos(t) * r;
    const z = cz + Math.sin(t * 1.3) * r * 0.7;
    g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z);
    g.position.set(x, h + Math.sin(t * 3) * 0.3, z);
    const flap = Math.sin(clock.elapsedTime * 18 + phase) * 0.9;
    if (left.current) left.current.rotation.z = flap;
    if (right.current) right.current.rotation.z = -flap;
  });
  return (
    <group ref={group} scale={0.5}>
      <group ref={left}>
        <mesh position={[0.22, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.22, 10]} />
          <meshStandardMaterial color={c} side={2} />
        </mesh>
      </group>
      <group ref={right}>
        <mesh position={[-0.22, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.22, 10]} />
          <meshStandardMaterial color={c} side={2} />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.04, 0.25, 4, 8]} />
        <meshStandardMaterial color={PALETTE.ink} />
      </mesh>
    </group>
  );
}

export function SurpriseGlint() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 2;
    ref.current.position.y = 1.1 + Math.sin(clock.elapsedTime * 3) * 0.1;
    ref.current.scale.setScalar(0.8 + Math.sin(clock.elapsedTime * 6) * 0.2);
  });
  return (
    <group ref={ref}>
      <mesh>
        <octahedronGeometry args={[0.1]} />
        <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

export function Lights() {
  return (
    <>
      <hemisphereLight args={["#FFFFFF", "#9FD18B", 1.1]} />
      <directionalLight
        position={[8, 16, 6]}
        intensity={1.9}
        color="#FFF4E0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
    </>
  );
}
