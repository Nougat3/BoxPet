"use client";

import { RoundedBox } from "@react-three/drei";
import type { OutfitId } from "@/lib/types";
import { PALETTE, Toy } from "./materials";

type Species = "fox" | "owl" | "mouse";

export function speciesOf(robotId: string): Species {
  if (robotId.includes("pollo")) return "owl";
  if (robotId.includes("hiiri")) return "mouse";
  return "fox";
}

type Props = {
  species: Species;
  color: string;
  outfit: OutfitId;
  glow: number;
  legPhase: number;
};

export function RobotModel({ species, color, outfit, glow, legPhase }: Props) {
  const swing = Math.sin(legPhase) * 0.5;
  return (
    <group>
      {[-0.16, 0.16].map((x, i) => (
        <mesh key={x} position={[x, 0.18, 0]} rotation={[i === 0 ? swing : -swing, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.32, 8]} />
          <Toy color={PALETTE.stoneDark} />
        </mesh>
      ))}
      <RoundedBox args={[0.6, 0.5, 0.5]} radius={0.14} position={[0, 0.55, 0]} castShadow>
        <Toy color={color} />
      </RoundedBox>
      <mesh position={[0, 0.55, 0.26]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <Toy color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={0.3 + glow * 0.9} />
      </mesh>
      <group position={[0, 1.05, 0.02]}>
        <RoundedBox args={[0.66, 0.52, 0.56]} radius={0.18} castShadow>
          <Toy color={color} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.3, 0.05]} radius={0.06} position={[0, -0.02, 0.28]}>
          <Toy color={PALETTE.ink} />
        </RoundedBox>
        {[-0.12, 0.12].map((x) => (
          <mesh key={x} position={[x, 0, 0.31]}>
            <sphereGeometry args={[species === "owl" ? 0.08 : 0.06, 10, 10]} />
            <Toy color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={1} />
          </mesh>
        ))}
        <Ears species={species} color={color} />
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.25, 6]} />
          <Toy color={PALETTE.ink} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <Toy color={PALETTE.lemon} emissive={PALETTE.lemon} emissiveIntensity={0.4 + glow} />
        </mesh>
        <Outfit outfit={outfit} part="head" />
      </group>
      <Tail species={species} color={color} />
      <Outfit outfit={outfit} part="body" />
    </group>
  );
}

function Ears({ species, color }: { species: Species; color: string }) {
  switch (species) {
    case "fox":
      return (
        <>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 0.34, 0]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]} castShadow>
              <coneGeometry args={[0.12, 0.28, 4]} />
              <Toy color={color} />
            </mesh>
          ))}
        </>
      );
    case "owl":
      return (
        <>
          {[-0.22, 0.22].map((x) => (
            <mesh key={x} position={[x, 0.3, 0]} rotation={[0, 0, x > 0 ? -0.6 : 0.6]} castShadow>
              <coneGeometry args={[0.08, 0.2, 4]} />
              <Toy color={PALETTE.leafDark} />
            </mesh>
          ))}
          <mesh position={[0, -0.1, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.05, 0.12, 4]} />
            <Toy color={PALETTE.gold} />
          </mesh>
        </>
      );
    case "mouse":
      return (
        <>
          {[-0.27, 0.27].map((x) => (
            <mesh key={x} position={[x, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.17, 0.05, 16]} />
              <Toy color={PALETTE.pink} />
            </mesh>
          ))}
        </>
      );
    default: {
      const _exhaustive: never = species;
      return _exhaustive;
    }
  }
}

function Tail({ species, color }: { species: Species; color: string }) {
  switch (species) {
    case "fox":
      return (
        <mesh position={[0, 0.55, -0.4]} rotation={[-0.9, 0, 0]} castShadow>
          <coneGeometry args={[0.14, 0.45, 8]} />
          <Toy color={color} />
        </mesh>
      );
    case "owl":
      return (
        <>
          {[-0.33, 0.33].map((x) => (
            <mesh key={x} position={[x, 0.6, -0.02]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]} castShadow>
              <boxGeometry args={[0.06, 0.35, 0.35]} />
              <Toy color={PALETTE.leafDark} />
            </mesh>
          ))}
        </>
      );
    case "mouse":
      return (
        <mesh position={[0, 0.4, -0.42]} rotation={[-1.1, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.03, 0.45, 6]} />
          <Toy color={PALETTE.pink} />
        </mesh>
      );
    default: {
      const _exhaustive: never = species;
      return _exhaustive;
    }
  }
}

function Outfit({ outfit, part }: { outfit: OutfitId; part: "head" | "body" }) {
  switch (outfit) {
    case "default":
      return null;
    case "scarf":
      return part === "body" ? (
        <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.28, 0.07, 8, 20]} />
          <Toy color={PALETTE.coral} />
        </mesh>
      ) : null;
    case "hat":
      return part === "head" ? (
        <group position={[0, 0.3, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 20]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.3, 20]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.185, 0.185, 0.06, 20]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        </group>
      ) : null;
    case "cape":
      return part === "body" ? (
        <mesh position={[0, 0.55, -0.3]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.6, 0.6, 0.04]} />
          <Toy color={PALETTE.lilacDark} />
        </mesh>
      ) : null;
    case "crown":
      return part === "head" ? (
        <group position={[0, 0.32, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.12, 12, 1, true]} />
            <meshStandardMaterial color={PALETTE.gold} side={2} metalness={0.4} roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              position={[Math.cos((i / 5) * Math.PI * 2) * 0.2, 0.1, Math.sin((i / 5) * Math.PI * 2) * 0.2]}
            >
              <sphereGeometry args={[0.04, 8, 8]} />
              <Toy color={PALETTE.pink} />
            </mesh>
          ))}
        </group>
      ) : null;
    default: {
      const _exhaustive: never = outfit;
      return _exhaustive;
    }
  }
}
