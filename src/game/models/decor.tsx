"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { DecorType } from "../types";
import { PALETTE, Toy } from "./materials";

export function DecorModel({ type, seed = 0 }: { type: DecorType; seed?: number }) {
  switch (type) {
    case "tree_round":
      return <RoundTree seed={seed} />;
    case "pine":
      return <Pine seed={seed} />;
    case "flowerbed":
      return <Flowerbed seed={seed} />;
    case "fence":
      return <Fence />;
    case "lamp":
      return <Lamp />;
    case "bench":
      return <Bench />;
    case "mushroom":
      return <Mushroom />;
    case "rock":
      return <Rock seed={seed} />;
    case "bush":
      return <Bush seed={seed} />;
    case "balloon":
      return <Balloon seed={seed} />;
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function RoundTree({ seed }: { seed: number }) {
  const s = 0.9 + (seed % 3) * 0.1;
  return (
    <group scale={s}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 0.9, 8]} />
        <Toy color={PALETTE.wood} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.55, 14, 12]} />
        <Toy color={seed % 2 ? PALETTE.leaf : PALETTE.leafDark} />
      </mesh>
      <mesh position={[0.25, 1.45, 0.15]} castShadow>
        <sphereGeometry args={[0.35, 12, 10]} />
        <Toy color={PALETTE.leaf} />
      </mesh>
    </group>
  );
}

function Pine({ seed }: { seed: number }) {
  const s = 0.9 + (seed % 3) * 0.12;
  return (
    <group scale={s}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.5, 6]} />
        <Toy color={PALETTE.woodDark} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.7 + i * 0.42, 0]} castShadow>
          <coneGeometry args={[0.55 - i * 0.13, 0.7, 8]} />
          <Toy color={i % 2 ? PALETTE.leaf : PALETTE.leafDark} />
        </mesh>
      ))}
    </group>
  );
}

const FLOWER_COLORS = [PALETTE.coral, PALETTE.lemon, PALETTE.pink, PALETTE.lilac, PALETTE.white];

function Flowerbed({ seed }: { seed: number }) {
  return (
    <group>
      <RoundedBox args={[0.85, 0.14, 0.85]} radius={0.05} position={[0, 0.07, 0]} receiveShadow>
        <Toy color={PALETTE.woodDark} />
      </RoundedBox>
      {[
        [-0.22, -0.22],
        [0.22, -0.2],
        [0, 0.05],
        [-0.2, 0.25],
        [0.24, 0.22],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.2, z]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.14, 4]} />
            <Toy color={PALETTE.leafDark} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.09, 8, 8]} />
            <Toy color={FLOWER_COLORS[(i + seed) % FLOWER_COLORS.length]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Fence() {
  return (
    <group>
      {[-0.35, 0.35].map((x) => (
        <RoundedBox key={x} args={[0.14, 0.6, 0.14]} radius={0.04} position={[x, 0.3, 0]} castShadow>
          <Toy color={PALETTE.cream} />
        </RoundedBox>
      ))}
      {[0.22, 0.45].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow>
          <boxGeometry args={[0.95, 0.08, 0.06]} />
          <Toy color={PALETTE.white} />
        </mesh>
      ))}
    </group>
  );
}

function Lamp() {
  return (
    <group>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.12, 12]} />
        <Toy color={PALETTE.ink} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.1, 8]} />
        <Toy color={PALETTE.ink} />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <sphereGeometry args={[0.18, 14, 12]} />
        <Toy color={PALETTE.lemon} emissive={PALETTE.lemon} emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[0.2, 0.15, 8]} />
        <Toy color={PALETTE.ink} />
      </mesh>
    </group>
  );
}

function Bench() {
  return (
    <group>
      <RoundedBox args={[0.9, 0.08, 0.35]} radius={0.03} position={[0, 0.32, 0]} castShadow>
        <Toy color={PALETTE.wood} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.3, 0.06]} radius={0.03} position={[0, 0.52, -0.16]} castShadow>
        <Toy color={PALETTE.wood} />
      </RoundedBox>
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0.15, 0]}>
          <boxGeometry args={[0.08, 0.3, 0.3]} />
          <Toy color={PALETTE.ink} />
        </mesh>
      ))}
    </group>
  );
}

function Mushroom() {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.4, 10]} />
        <Toy color={PALETTE.cream} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <sphereGeometry args={[0.35, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toy color={PALETTE.coral} />
      </mesh>
      {[
        [0.15, 0.6, 0.15],
        [-0.18, 0.58, 0.05],
        [0.02, 0.7, -0.12],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <Toy color={PALETTE.white} />
        </mesh>
      ))}
    </group>
  );
}

function Rock({ seed }: { seed: number }) {
  return (
    <group rotation={[0, seed, 0]}>
      <mesh position={[0, 0.22, 0]} scale={[1, 0.7, 0.85]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.38]} />
        <Toy color={PALETTE.stone} />
      </mesh>
      <mesh position={[0.28, 0.12, 0.15]} castShadow>
        <dodecahedronGeometry args={[0.16]} />
        <Toy color={PALETTE.stoneDark} />
      </mesh>
    </group>
  );
}

function Bush({ seed }: { seed: number }) {
  return (
    <group rotation={[0, seed, 0]}>
      {[
        [0, 0.28, 0, 0.32],
        [0.25, 0.22, 0.1, 0.24],
        [-0.22, 0.2, 0.08, 0.22],
        [0.05, 0.2, -0.22, 0.22],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 12, 10]} />
          <Toy color={i % 2 ? PALETTE.leaf : PALETTE.leafDark} />
        </mesh>
      ))}
      <mesh position={[0.15, 0.48, 0.15]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <Toy color={PALETTE.coral} />
      </mesh>
    </group>
  );
}

function Balloon({ seed }: { seed: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 1.4 + Math.sin(clock.elapsedTime * 1.6 + seed) * 0.12;
  });
  return (
    <group>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.12, 10]} />
        <Toy color={PALETTE.ink} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.3, 4]} />
        <Toy color={PALETTE.white} />
      </mesh>
      <group ref={ref}>
        <mesh castShadow scale={[1, 1.15, 1]}>
          <sphereGeometry args={[0.32, 16, 14]} />
          <Toy color={seed % 2 ? PALETTE.pink : PALETTE.sky} />
        </mesh>
      </group>
    </group>
  );
}
