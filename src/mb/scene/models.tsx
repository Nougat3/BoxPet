"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import type { PetCosmetics } from "@/core/types";
import { PALETTE, Toy } from "@/game/models/materials";
import { PetFigure, type PetExpression } from "@/game/models/pet";
import { usePortrait } from "@/game/portraits";
import { SPECIES } from "../core/content";
import { TYPE_INFO } from "../core/elements";
import type { AvatarLook } from "../core/save";

type PetProps = {
  species: string;
  cosmetics?: PetCosmetics;
  legPhase?: number;
  glow?: number;
  expression?: PetExpression;
  still?: boolean;
};

export function MbPet({ species, ...rest }: PetProps) {
  const def = SPECIES[species];
  if (!def) return null;
  return <PetFigure look={def.look} coreColor={TYPE_INFO[def.type].color} {...rest} />;
}

function cosmeticKey(c?: PetCosmetics) {
  if (!c) return "";
  return Object.entries(c)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}:${v}`)
    .sort()
    .join(",");
}

export function useMbPortrait(species: string, cosmetics?: PetCosmetics) {
  return usePortrait(`mb:${species}|${cosmeticKey(cosmetics)}`, () => <MbPet species={species} cosmetics={cosmetics} still />);
}

export const AVATAR_PRESETS: AvatarLook[] = [
  { skin: "#F6D2B5", hair: "#5A3E2B", shirt: "#FF7F66", pack: "#3FA9F5", hairStyle: "short" },
  { skin: "#E8B48F", hair: "#2B1D16", shirt: "#8FE3C0", pack: "#FF9EC7", hairStyle: "long" },
  { skin: "#C98B62", hair: "#1E1410", shirt: "#FFE07A", pack: "#9B6BFF", hairStyle: "spiky" },
  { skin: "#8D5A3B", hair: "#E9B97E", shirt: "#C9B6FF", pack: "#FF7F66", hairStyle: "bun" },
  { skin: "#FCE3CF", hair: "#F2C94C", shirt: "#4BA9E8", pack: "#6CCB5F", hairStyle: "short" },
  { skin: "#B07552", hair: "#C0392B", shirt: "#FF9EC7", pack: "#FFC93C", hairStyle: "long" },
];

export type Motion = { phase: number };

export function Avatar({ look, motion }: { look: AvatarLook; motion?: Motion }) {
  const cube = useRef<MeshStandardMaterial>(null);
  const legs = useRef<(Group | null)[]>([]);
  const arms = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    if (cube.current) cube.current.emissiveIntensity = 0.9 + Math.sin(clock.elapsedTime * 3) * 0.35;
    const swing = Math.sin(motion?.phase ?? 0) * 0.6;
    legs.current.forEach((g, i) => g && (g.rotation.x = i === 0 ? swing : -swing));
    arms.current.forEach((g, i) => g && (g.rotation.x = i === 0 ? -swing * 0.9 : swing * 0.5 - 0.5));
  });
  return (
    <group>
      {[-0.12, 0.12].map((x, i) => (
        <group key={x} position={[x, 0.36, 0]} ref={(g) => void (legs.current[i] = g)}>
          <RoundedBox args={[0.17, 0.36, 0.2]} radius={0.05} position={[0, -0.18, 0]} castShadow>
            <Toy color="#4B6FA8" />
          </RoundedBox>
          <RoundedBox args={[0.19, 0.1, 0.26]} radius={0.04} position={[0, -0.33, 0.03]} castShadow>
            <Toy color={PALETTE.white} />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox args={[0.5, 0.44, 0.32]} radius={0.1} position={[0, 0.58, 0]} castShadow>
        <Toy color={look.shirt} />
      </RoundedBox>
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * 0.31, 0.74, 0]} rotation={[0, 0, s * 0.12]}>
          <group ref={(g) => void (arms.current[i] = g)}>
            <RoundedBox args={[0.14, 0.36, 0.14]} radius={0.05} position={[0, -0.16, 0]} castShadow>
              <Toy color={look.shirt} />
            </RoundedBox>
            <mesh position={[0, -0.36, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <Toy color={look.skin} />
            </mesh>
            {s === 1 && (
              <mesh position={[0, -0.44, 0.1]} rotation={[0.4, 0.5, 0]}>
                <boxGeometry args={[0.16, 0.16, 0.16]} />
                <meshStandardMaterial ref={cube} color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1} roughness={0.3} />
              </mesh>
            )}
          </group>
        </group>
      ))}
      <group position={[0, 0.58, -0.22]}>
        <RoundedBox args={[0.42, 0.44, 0.18]} radius={0.07} castShadow>
          <Toy color={look.pack} />
        </RoundedBox>
        <mesh position={[0, 0.02, -0.1]}>
          <boxGeometry args={[0.18, 0.18, 0.04]} />
          <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1.2} />
        </mesh>
        <RoundedBox args={[0.36, 0.12, 0.1]} radius={0.04} position={[0, -0.16, -0.08]}>
          <Toy color={PALETTE.white} />
        </RoundedBox>
      </group>
      <group position={[0, 1.08, 0]}>
        <RoundedBox args={[0.62, 0.56, 0.56]} radius={0.16} castShadow>
          <Toy color={look.skin} />
        </RoundedBox>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.13, 0.0, 0.285]}>
            <RoundedBox args={[0.1, 0.13, 0.03]} radius={0.03}>
              <Toy color={PALETTE.ink} />
            </RoundedBox>
            <mesh position={[0.02, 0.03, 0.018]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <Toy color={PALETTE.white} />
            </mesh>
            <mesh position={[s * 0.07, -0.1, -0.005]} scale={[1, 0.6, 0.3]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <Toy color={PALETTE.pink} opacity={0.8} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.12, 0.285]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.05, 0.014, 6, 12, Math.PI]} />
          <Toy color={PALETTE.ink} />
        </mesh>
        <Hair look={look} />
      </group>
    </group>
  );
}

function Hair({ look }: { look: AvatarLook }) {
  const c = look.hair;
  const cap = (
    <RoundedBox args={[0.66, 0.2, 0.6]} radius={0.08} position={[0, 0.22, -0.02]} castShadow>
      <Toy color={c} />
    </RoundedBox>
  );
  switch (look.hairStyle) {
    case "short":
      return (
        <>
          {cap}
          <RoundedBox args={[0.64, 0.4, 0.14]} radius={0.06} position={[0, 0.05, -0.24]}>
            <Toy color={c} />
          </RoundedBox>
          <RoundedBox args={[0.3, 0.12, 0.1]} radius={0.04} position={[-0.12, 0.17, 0.26]} rotation={[0, 0, 0.2]}>
            <Toy color={c} />
          </RoundedBox>
        </>
      );
    case "long":
      return (
        <>
          {cap}
          <RoundedBox args={[0.68, 0.72, 0.16]} radius={0.07} position={[0, -0.08, -0.25]}>
            <Toy color={c} />
          </RoundedBox>
          {[-1, 1].map((s) => (
            <RoundedBox key={s} args={[0.1, 0.5, 0.36]} radius={0.04} position={[s * 0.33, -0.02, -0.04]}>
              <Toy color={c} />
            </RoundedBox>
          ))}
        </>
      );
    case "bun":
      return (
        <>
          {cap}
          <mesh position={[0, 0.42, -0.08]} castShadow>
            <sphereGeometry args={[0.15, 12, 10]} />
            <Toy color={c} />
          </mesh>
        </>
      );
    case "spiky":
      return (
        <>
          {cap}
          {[-0.2, 0, 0.2].map((x, i) => (
            <mesh key={x} position={[x, 0.36, -0.02]} rotation={[0, 0, -x]} castShadow>
              <coneGeometry args={[0.1, 0.24 + (i === 1 ? 0.06 : 0), 4]} />
              <Toy color={c} />
            </mesh>
          ))}
        </>
      );
    default: {
      const _exhaustive: never = look.hairStyle;
      return _exhaustive;
    }
  }
}

export function CubePickup() {
  const ref = useRef<Group>(null);
  const seed = useRef(Math.random() * 10);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime + seed.current;
    g.position.y = 0.55 + Math.sin(t * 2.2) * 0.12;
    g.rotation.y = t * 1.3;
    g.rotation.x = 0.4;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function Chest({ open }: { open: boolean }) {
  return (
    <group>
      <RoundedBox args={[0.7, 0.42, 0.5]} radius={0.05} position={[0, 0.21, 0]} castShadow>
        <Toy color={PALETTE.wood} />
      </RoundedBox>
      <group position={[0, 0.42, -0.25]} rotation={[open ? -1.9 : 0, 0, 0]}>
        <RoundedBox args={[0.72, 0.16, 0.52]} radius={0.05} position={[0, 0.08, 0.25]} castShadow>
          <Toy color={PALETTE.woodDark} />
        </RoundedBox>
      </group>
      <mesh position={[0, 0.34, 0.26]}>
        <boxGeometry args={[0.12, 0.14, 0.04]} />
        <meshStandardMaterial color={PALETTE.gold} metalness={0.5} roughness={0.3} />
      </mesh>
      {open && (
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1} />
        </mesh>
      )}
    </group>
  );
}

export function Portal({ active }: { active: boolean }) {
  const disc = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (disc.current) {
      disc.current.rotation.z = clock.elapsedTime * (active ? 1.5 : 0.3);
      (disc.current.material as MeshStandardMaterial).emissiveIntensity = active ? 1 + Math.sin(clock.elapsedTime * 3) * 0.3 : 0.2;
    }
  });
  return (
    <group position={[0, 1.15, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.9, 0.16, 10, 28]} />
        <Toy color={PALETTE.leafDark} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.9, Math.sin((i / 8) * Math.PI * 2) * 0.9, 0.12]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <Toy color={i % 2 ? PALETTE.leaf : PALETTE.pink} />
        </mesh>
      ))}
      <mesh ref={disc}>
        <circleGeometry args={[0.78, 24]} />
        <meshStandardMaterial color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={1} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, -1.1, 0]} receiveShadow>
        <cylinderGeometry args={[1.1, 1.2, 0.15, 20]} />
        <Toy color={PALETTE.stone} />
      </mesh>
    </group>
  );
}

export function Balloon() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.y = Math.sin(t * 0.5) * 0.6;
    g.rotation.y = t * 0.1;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <sphereGeometry args={[1.6, 16, 14]} />
        <meshStandardMaterial color={PALETTE.coral} roughness={0.6} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
          <sphereGeometry args={[1.62, 16, 14, 0, 0.35]} />
          <meshStandardMaterial color={PALETTE.lemon} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, -2.3, 0]} castShadow>
        <boxGeometry args={[0.8, 0.5, 0.8]} />
        <Toy color={PALETTE.wood} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 0.35, -1.75, sz * 0.35]}>
            <cylinderGeometry args={[0.015, 0.015, 0.9, 4]} />
            <Toy color={PALETTE.ink} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function Windmill() {
  const blades = useRef<Group>(null);
  useFrame((_, d) => {
    if (blades.current) blades.current.rotation.z += d * 0.8;
  });
  return (
    <group>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.7, 1.1, 4, 8]} />
        <Toy color={PALETTE.cream} />
      </mesh>
      <mesh position={[0, 4.5, 0]} castShadow>
        <coneGeometry args={[1, 1.2, 8]} />
        <Toy color={PALETTE.coral} />
      </mesh>
      <group ref={blades} position={[0, 3.6, 0.85]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]} position={[0, 0, 0]}>
            <boxGeometry args={[0.4, 3.2, 0.05]} />
            <Toy color={i % 2 ? PALETTE.white : PALETTE.lemon} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
