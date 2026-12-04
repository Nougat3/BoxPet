"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import type { BuildingType } from "../types";
import { PALETTE, Toy } from "./materials";

type Props = { level: number; active?: boolean };

export function BuildingModel({ type, level, active }: Props & { type: BuildingType }) {
  switch (type) {
    case "minibox_house":
      return <House level={level} />;
    case "robot_stable":
      return <Stable level={level} />;
    case "dress_shop":
      return <DressShop level={level} />;
    case "museum":
      return <Museum level={level} />;
    case "portal":
      return <Portal color={PALETTE.teal} ring={PALETTE.stone} />;
    case "energy_well":
      return <Well level={level} active={active} />;
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function Smoke({ position }: { position: [number, number, number] }) {
  const puffs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t * 0.45 + i / 3) % 1;
      m.position.set(Math.sin(phase * 4 + i) * 0.15, phase * 1.6, 0);
      const s = 0.18 + phase * 0.3;
      m.scale.setScalar(s);
      const mat = m.material as { opacity: number };
      mat.opacity = 0.8 * (1 - phase);
    });
  });
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => void (puffs.current[i] = m)}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.7} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Window({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.55, 0.55, 0.08]} radius={0.06} castShadow>
        <Toy color={PALETTE.white} />
      </RoundedBox>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.42, 0.42, 0.02]} />
        <Toy color={PALETTE.lemon} emissive={PALETTE.lemon} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function House({ level }: Props) {
  return (
    <group>
      <RoundedBox args={[3.3, 0.25, 3.3]} radius={0.1} position={[0, 0.12, 0]} receiveShadow>
        <Toy color={PALETTE.stone} />
      </RoundedBox>
      <RoundedBox args={[2.9, 2, 2.9]} radius={0.18} position={[0, 1.2, 0]} castShadow receiveShadow>
        <Toy color={PALETTE.kraft} />
      </RoundedBox>
      <mesh position={[0, 1.2, 1.46]}>
        <boxGeometry args={[2.92, 0.22, 0.02]} />
        <Toy color={PALETTE.kraftDark} />
      </mesh>
      <group position={[0, 2.2, 0]}>
        <RoundedBox args={[1.5, 0.12, 2.9]} radius={0.05} position={[-0.95, 0.3, 0]} rotation={[0, 0, 0.55]} castShadow>
          <Toy color={PALETTE.kraftDark} />
        </RoundedBox>
        <RoundedBox args={[1.5, 0.12, 2.9]} radius={0.05} position={[0.95, 0.3, 0]} rotation={[0, 0, -0.55]} castShadow>
          <Toy color={PALETTE.kraftDark} />
        </RoundedBox>
      </group>
      <RoundedBox args={[0.8, 1.2, 0.15]} radius={0.1} position={[0, 0.85, 1.48]} castShadow>
        <Toy color={PALETTE.coral} />
      </RoundedBox>
      <mesh position={[0.22, 0.85, 1.58]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <Toy color={PALETTE.gold} />
      </mesh>
      <Window position={[-0.9, 1.35, 1.48]} />
      <Window position={[0.9, 1.35, 1.48]} />
      <Window position={[1.48, 1.35, 0]} rotationY={Math.PI / 2} />
      <mesh position={[0, 1.9, 1.49]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 20]} />
        <Toy color={PALETTE.pink} />
      </mesh>
      <RoundedBox args={[0.45, 0.9, 0.45]} radius={0.08} position={[0.8, 2.85, -0.7]} castShadow>
        <Toy color={PALETTE.coralDark} />
      </RoundedBox>
      <Smoke position={[0.8, 3.4, -0.7]} />
      {level >= 2 && (
        <group position={[-0.55, 2.95, 0.3]}>
          <RoundedBox args={[1.3, 1, 1.3]} radius={0.12} castShadow>
            <Toy color={PALETTE.mint} />
          </RoundedBox>
          <Window position={[0, 0.05, 0.66]} />
          <mesh position={[0, 0.75, 0]} castShadow>
            <coneGeometry args={[1.05, 0.6, 4]} />
            <Toy color={PALETTE.mintDark} />
          </mesh>
        </group>
      )}
      {level >= 3 && (
        <group position={[-0.55, 3.75, 0.3]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.2, 6]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0.28, 1.0, 0]} castShadow>
            <boxGeometry args={[0.5, 0.32, 0.03]} />
            <Toy color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Stable({ level }: Props) {
  return (
    <group>
      <RoundedBox args={[2.5, 1.5, 2.3]} radius={0.15} position={[0, 0.8, 0]} castShadow receiveShadow>
        <Toy color={PALETTE.mint} />
      </RoundedBox>
      <mesh position={[0, 1.95, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.85, 0.85, 2.7, 3]} />
        <Toy color={PALETTE.coral} />
      </mesh>
      <RoundedBox args={[1, 1.05, 0.12]} radius={0.08} position={[0, 0.6, 1.17]}>
        <Toy color={PALETTE.woodDark} />
      </RoundedBox>
      <mesh position={[0, 0.6, 1.24]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.08, 1.2, 0.03]} />
        <Toy color={PALETTE.wood} />
      </mesh>
      <mesh position={[0, 0.6, 1.24]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.08, 1.2, 0.03]} />
        <Toy color={PALETTE.wood} />
      </mesh>
      <mesh position={[0, 1.95, 1.2]} castShadow>
        <torusGeometry args={[0.25, 0.08, 8, 6]} />
        <Toy color={PALETTE.gold} />
      </mesh>
      {level >= 2 && (
        <group position={[1.45, 0, 0.6]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.12, 16]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.8, 8]} />
            <Toy color={PALETTE.stone} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <Toy color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function DressShop({ level }: Props) {
  return (
    <group>
      <RoundedBox args={[2.4, 1.6, 2.4]} radius={0.2} position={[0, 0.85, 0]} castShadow receiveShadow>
        <Toy color={PALETTE.lilac} />
      </RoundedBox>
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toy color={PALETTE.pink} />
      </mesh>
      <mesh position={[0, 2.95, 0]} castShadow>
        <sphereGeometry args={[0.18, 12, 12]} />
        <Toy color={PALETTE.gold} />
      </mesh>
      <mesh position={[0, 1.2, 1.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 20]} />
        <Toy color={PALETTE.lemon} />
      </mesh>
      {[-0.12, 0.12].map((x) =>
        [-0.12, 0.12].map((y) => (
          <mesh key={`${x}${y}`} position={[x, 1.2 + y, 1.27]}>
            <cylinderGeometry args={[0.05, 0.05, 0.02, 8]} />
            <Toy color={PALETTE.ink} />
          </mesh>
        )),
      )}
      <RoundedBox args={[0.8, 0.9, 0.1]} radius={0.06} position={[0, 0.5, 1.21]}>
        <Toy color={PALETTE.white} />
      </RoundedBox>
      {level >= 2 && (
        <group position={[0, 1.45, 1.35]}>
          {[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0.5, 0, 0]} castShadow>
              <boxGeometry args={[0.45, 0.06, 0.6]} />
              <Toy color={i % 2 === 0 ? PALETTE.coral : PALETTE.white} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function Museum({ level }: Props) {
  const star = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (star.current) star.current.rotation.y = clock.elapsedTime * 0.8;
  });
  return (
    <group>
      <RoundedBox args={[2.7, 0.3, 2.5]} radius={0.08} position={[0, 0.15, 0]} receiveShadow castShadow>
        <Toy color={PALETTE.stone} />
      </RoundedBox>
      <RoundedBox args={[2.2, 1.5, 1.8]} radius={0.12} position={[0, 1.05, -0.2]} castShadow>
        <Toy color={PALETTE.cream} />
      </RoundedBox>
      {[-0.95, -0.32, 0.32, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.05, 0.95]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 1.5, 12]} />
          <Toy color={PALETTE.white} />
        </mesh>
      ))}
      <mesh position={[0, 2.05, 0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.85, 0.7, 4]} />
        <Toy color={PALETTE.skyDark} />
      </mesh>
      <group ref={star} position={[0, 2.75, 0.1]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.28]} />
          <Toy color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.4} />
        </mesh>
      </group>
      {level >= 2 && (
        <>
          <mesh position={[-1.15, 1.3, 0.5]} castShadow>
            <boxGeometry args={[0.05, 0.9, 0.5]} />
            <Toy color={PALETTE.coral} />
          </mesh>
          <mesh position={[1.15, 1.3, 0.5]} castShadow>
            <boxGeometry args={[0.05, 0.9, 0.5]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Portal({ color, ring }: { color: string; ring: string }) {
  const swirl = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (swirl.current) {
      swirl.current.rotation.z = -clock.elapsedTime * 1.5;
      const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.04;
      swirl.current.scale.set(s, s, 1);
    }
  });
  return (
    <group>
      <RoundedBox args={[2.6, 0.3, 1.6]} radius={0.1} position={[0, 0.15, 0]} castShadow receiveShadow>
        <Toy color={PALETTE.stoneDark} />
      </RoundedBox>
      <RoundedBox args={[2, 0.2, 1.2]} radius={0.08} position={[0, 0.38, 0.1]} castShadow>
        <Toy color={PALETTE.stone} />
      </RoundedBox>
      <group position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}>
        <mesh castShadow>
          <torusGeometry args={[1, 0.22, 12, 28]} />
          <Toy color={ring} />
        </mesh>
        <mesh ref={swirl}>
          <circleGeometry args={[0.85, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.9}
            transparent
            opacity={0.85}
            side={2}
          />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 1, Math.sin((i / 5) * Math.PI * 2) * 1, 0.2]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <Toy color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Well({ level, active }: Props) {
  const crystal = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!crystal.current) return;
    crystal.current.position.y = 3.05 + Math.sin(clock.elapsedTime * 2) * 0.12;
    crystal.current.rotation.y = clock.elapsedTime * (active ? 2.4 : 0.7);
  });
  const size = level >= 2 ? 0.42 : 0.32;
  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.9, 0.8, 16]} />
        <Toy color={PALETTE.stone} />
      </mesh>
      <mesh position={[0, 0.81, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.02, 16]} />
        <Toy color={PALETTE.skyDark} emissive={PALETTE.sky} emissiveIntensity={active ? 0.6 : 0.15} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]} castShadow>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <Toy color={PALETTE.wood} />
        </mesh>
      ))}
      <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 1.7, 3]} />
        <Toy color={PALETTE.lilacDark} />
      </mesh>
      <group ref={crystal}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[size, size, 0.1, 24]} />
          <meshStandardMaterial
            color={PALETTE.gold}
            emissive={PALETTE.gold}
            emissiveIntensity={active ? 0.8 : 0.2}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0, 0.055]}>
          <torusGeometry args={[size * 0.6, 0.025, 6, 20]} />
          <meshStandardMaterial color={PALETTE.lemon} metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
