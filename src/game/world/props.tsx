"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import type { ElementType } from "@/core/types";
import { PALETTE, Toy } from "../models/materials";

export function Chest({ open }: { open: boolean }) {
  const lid = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!lid.current) return;
    const target = open ? -1.9 : 0;
    lid.current.rotation.x += (target - lid.current.rotation.x) * Math.min(1, delta * 6);
  });
  return (
    <group scale={0.9}>
      <RoundedBox args={[0.8, 0.45, 0.55]} radius={0.06} position={[0, 0.25, 0]} castShadow>
        <Toy color={PALETTE.wood} />
      </RoundedBox>
      <mesh position={[0, 0.3, 0.28]}>
        <boxGeometry args={[0.82, 0.08, 0.02]} />
        <Toy color={PALETTE.gold} />
      </mesh>
      <group ref={lid} position={[0, 0.48, -0.27]}>
        <mesh position={[0, 0.06, 0.27]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.82, 16, 1, false, 0, Math.PI]} />
          <Toy color={PALETTE.woodDark} />
        </mesh>
      </group>
      <mesh position={[0, 0.42, 0.29]}>
        <boxGeometry args={[0.12, 0.14, 0.04]} />
        <Toy color={PALETTE.gold} emissive={open ? undefined : PALETTE.gold} emissiveIntensity={0.4} />
      </mesh>
      {open && (
        <mesh position={[0, 0.48, 0]}>
          <sphereGeometry args={[0.2, 12, 10]} />
          <Toy color={PALETTE.lemon} emissive={PALETTE.gold} emissiveIntensity={0.5} opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

export function Obstacle({ type }: { type: ElementType }) {
  switch (type) {
    case "kipina":
      return (
        <group>
          <RoundedBox args={[0.95, 1.1, 0.95]} radius={0.12} position={[0, 0.55, 0]} castShadow>
            <meshStandardMaterial color="#CFF1FF" roughness={0.1} transparent opacity={0.85} />
          </RoundedBox>
          <mesh position={[0.15, 1.2, 0.1]} castShadow>
            <coneGeometry args={[0.18, 0.4, 5]} />
            <meshStandardMaterial color="#E0F7FF" roughness={0.1} />
          </mesh>
        </group>
      );
    case "kide":
      return (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.5, 0.7, 10]} />
            <Toy color={PALETTE.woodDark} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[Math.cos(i * 2) * 0.15, 0.85, Math.sin(i * 2) * 0.15]}>
              <coneGeometry args={[0.15, 0.45, 6]} />
              <Toy color={i === 1 ? PALETTE.lemon : PALETTE.coral} emissive={PALETTE.coral} emissiveIntensity={0.9} />
            </mesh>
          ))}
        </group>
      );
    case "lehti":
      return (
        <group>
          <mesh position={[0, 0.5, 0]} scale={[1, 0.85, 0.9]} castShadow>
            <dodecahedronGeometry args={[0.6, 0]} />
            <Toy color={PALETTE.stoneDark} />
          </mesh>
          <mesh position={[0.2, 0.95, 0.2]} rotation={[0.4, 0, 0.3]}>
            <torusGeometry args={[0.2, 0.03, 6, 12, Math.PI]} />
            <Toy color={PALETTE.leafDark} />
          </mesh>
        </group>
      );
    case "nappi":
      return (
        <group>
          {[
            [0, 0.3, 0, 0.7],
            [0.1, 0.85, 0.05, 0.5],
          ].map(([x, y, z, s], i) => (
            <RoundedBox key={i} args={[s, s * 0.8, s]} radius={0.04} position={[x, y, z]} castShadow>
              <Toy color={i ? PALETTE.kraft : PALETTE.kraftDark} />
            </RoundedBox>
          ))}
          <mesh position={[0, 0.35, 0.37]}>
            <torusGeometry args={[0.15, 0.05, 6, 8]} />
            <Toy color={PALETTE.stone} />
          </mesh>
        </group>
      );
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

export function Gate({ open, color }: { open: boolean; color: string }) {
  return (
    <group>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.6, 10]} />
          <Toy color={PALETTE.wood} />
        </mesh>
      ))}
      <RoundedBox args={[1.2, 0.3, 0.16]} radius={0.06} position={[0, 1.65, 0]} castShadow>
        <Toy color={color} />
      </RoundedBox>
      {open ? (
        <mesh position={[0, 0.8, 0]}>
          <planeGeometry args={[0.8, 1.4]} />
          <meshStandardMaterial color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={0.7} transparent opacity={0.55} side={2} />
        </mesh>
      ) : (
        [-0.2, 0, 0.2].map((x) => (
          <mesh key={x} position={[x, 0.75, 0]}>
            <boxGeometry args={[0.06, 1.3, 0.06]} />
            <Toy color={PALETTE.stoneDark} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function Arena({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.55, 0.08, 32]} />
        <Toy color={PALETTE.cream} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.3, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[-1.3, 1.3].map((x) => (
        <group key={x} position={[x, 0, -0.7]}>
          <mesh position={[0, 0.8, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 6]} />
            <Toy color={PALETTE.wood} />
          </mesh>
          <Flag color={color} />
        </group>
      ))}
    </group>
  );
}

function Flag({ color }: { color: string }) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 3) * 0.3;
  });
  return (
    <mesh ref={ref} position={[0.22, 1.4, 0]}>
      <boxGeometry args={[0.42, 0.28, 0.02]} />
      <Toy color={color} />
    </mesh>
  );
}

export function Stall() {
  return (
    <group>
      <RoundedBox args={[1, 0.5, 0.5]} radius={0.06} position={[0, 0.25, 0.25]} castShadow>
        <Toy color={PALETTE.wood} />
      </RoundedBox>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.9, 0.45]}>
          <cylinderGeometry args={[0.03, 0.03, 1.3, 6]} />
          <Toy color={PALETTE.woodDark} />
        </mesh>
      ))}
      {[-0.36, -0.12, 0.12, 0.36].map((x, i) => (
        <mesh key={x} position={[x, 1.55, 0.3]} rotation={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.04, 0.6]} />
          <Toy color={i % 2 ? PALETTE.white : PALETTE.coral} />
        </mesh>
      ))}
      {[PALETTE.coral, PALETTE.lemon, PALETTE.sky].map((c, i) => (
        <mesh key={c} position={[-0.3 + i * 0.3, 0.58, 0.3]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <Toy color={c} />
        </mesh>
      ))}
    </group>
  );
}

export function Exclaim() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = 2.1 + Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.15;
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 0.25, 0]}>
        <capsuleGeometry args={[0.07, 0.3, 4, 8]} />
        <Toy color={PALETTE.coral} emissive={PALETTE.coral} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <Toy color={PALETTE.coral} emissive={PALETTE.coral} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

export function SpeechDot() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 1.95 + Math.sin(clock.elapsedTime * 3) * 0.06;
  });
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.2, 14, 12]} />
        <Toy color={PALETTE.white} />
      </mesh>
      {[-0.08, 0, 0.08].map((x) => (
        <mesh key={x} position={[x, 0, 0.18]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <Toy color={PALETTE.ink} />
        </mesh>
      ))}
    </group>
  );
}
