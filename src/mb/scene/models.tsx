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

/** Presets avoid Steve silhouette and MiniBox yellow (reserved for the cube). */
export const AVATAR_PRESETS: AvatarLook[] = [
  { skin: "#F6D2B5", hair: "#5A3E2B", shirt: "#E85A4F", pack: "#3FA7E8", hairStyle: "short" },
  { skin: "#E8B48F", hair: "#2B1D16", shirt: "#5CBF9A", pack: "#FF9EC7", hairStyle: "long" },
  { skin: "#C98B62", hair: "#1E1410", shirt: "#6B6BFF", pack: "#FF7A3D", hairStyle: "spiky" },
  { skin: "#8D5A3B", hair: "#E9B97E", shirt: "#C9B6FF", pack: "#E85A4F", hairStyle: "bun" },
  { skin: "#FCE3CF", hair: "#8B6914", shirt: "#3FA7E8", pack: "#5CBF4A", hairStyle: "short" },
  { skin: "#B07552", hair: "#6B2D3C", shirt: "#FF9EC7", pack: "#B9753F", hairStyle: "long" },
];

/** Brand MiniBox — yellow only here, soft bevel + slit eyes like the key-art logo. */
export function MiniBoxMesh({ size = 0.18, glow = true }: { size?: number; glow?: boolean }) {
  const mat = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current && glow) mat.current.emissiveIntensity = 0.85 + Math.sin(clock.elapsedTime * 3) * 0.3;
  });
  const eye = size * 0.14;
  return (
    <group>
      <RoundedBox args={[size, size, size]} radius={size * 0.14} castShadow>
        <meshStandardMaterial ref={mat} color={PALETTE.minibox} emissive={PALETTE.miniboxGlow} emissiveIntensity={glow ? 0.9 : 0.2} roughness={0.28} metalness={0.05} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * size * 0.18, size * 0.06, size * 0.52]}>
          <boxGeometry args={[eye * 0.55, eye * 1.35, eye * 0.25]} />
          <meshStandardMaterial color={PALETTE.ink} roughness={0.6} />
        </mesh>
      ))}
      {glow && (
        <mesh scale={1.55}>
          <sphereGeometry args={[size * 0.55, 12, 10]} />
          <meshBasicMaterial color={PALETTE.miniboxGlow} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

export type Motion = { phase: number };

export function Avatar({ look, motion }: { look: AvatarLook; motion?: Motion }) {
  const legs = useRef<(Group | null)[]>([]);
  const arms = useRef<(Group | null)[]>([]);
  useFrame(() => {
    const swing = Math.sin(motion?.phase ?? 0) * 0.55;
    legs.current.forEach((g, i) => g && (g.rotation.x = i === 0 ? swing : -swing));
    arms.current.forEach((g, i) => g && (g.rotation.x = i === 0 ? -swing * 0.85 : swing * 0.45 - 0.55));
  });
  // Chibi proportions: bigger head, softer limbs — not Steve.
  return (
    <group>
      {[-0.11, 0.11].map((x, i) => (
        <group key={x} position={[x, 0.32, 0]} ref={(g) => void (legs.current[i] = g)}>
          <RoundedBox args={[0.16, 0.3, 0.18]} radius={0.05} position={[0, -0.14, 0]} castShadow>
            <Toy color="#3D5F9A" />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.1, 0.24]} radius={0.04} position={[0, -0.28, 0.02]} castShadow>
            <Toy color="#6B4228" />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox args={[0.48, 0.4, 0.3]} radius={0.1} position={[0, 0.52, 0]} castShadow>
        <Toy color={look.shirt} />
      </RoundedBox>
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * 0.3, 0.66, 0]} rotation={[0, 0, s * 0.1]}>
          <group ref={(g) => void (arms.current[i] = g)}>
            <RoundedBox args={[0.13, 0.32, 0.13]} radius={0.05} position={[0, -0.14, 0]} castShadow>
              <Toy color={look.shirt} />
            </RoundedBox>
            <mesh position={[0, -0.32, 0]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <Toy color={look.skin} />
            </mesh>
            {s === 1 && (
              <group position={[0, -0.4, 0.12]} rotation={[0.35, 0.45, 0.15]}>
                <MiniBoxMesh size={0.17} />
              </group>
            )}
          </group>
        </group>
      ))}
      <group position={[0, 0.52, -0.2]}>
        <RoundedBox args={[0.4, 0.4, 0.16]} radius={0.07} castShadow>
          <Toy color={look.pack} />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.1, 0.08]} radius={0.03} position={[0, -0.14, -0.06]}>
          <Toy color="#E8D5C0" />
        </RoundedBox>
      </group>
      <group position={[0, 1.02, 0]}>
        <RoundedBox args={[0.68, 0.62, 0.6]} radius={0.18} castShadow>
          <Toy color={look.skin} />
        </RoundedBox>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.14, 0.02, 0.3]}>
            <RoundedBox args={[0.11, 0.14, 0.04]} radius={0.03}>
              <Toy color={PALETTE.ink} />
            </RoundedBox>
            <mesh position={[0.02, 0.035, 0.02]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <Toy color={PALETTE.white} />
            </mesh>
            <mesh position={[s * 0.08, -0.11, 0]} scale={[1, 0.55, 0.3]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <Toy color={PALETTE.pink} opacity={0.85} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.14, 0.3]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.055, 0.015, 6, 14, Math.PI]} />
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
    g.rotation.x = 0.35;
  });
  return (
    <group ref={ref}>
      <MiniBoxMesh size={0.28} />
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
        <meshStandardMaterial color={PALETTE.copper} metalness={0.45} roughness={0.35} />
      </mesh>
      {open && (
        <group position={[0, 0.52, 0]}>
          <MiniBoxMesh size={0.16} />
        </group>
      )}
    </group>
  );
}

export function Portal({ active }: { active: boolean }) {
  const disc = useRef<Mesh>(null);
  const ring = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * (active ? 0.55 : 0.15);
    if (disc.current) {
      (disc.current.material as MeshStandardMaterial).emissiveIntensity = active ? 1.15 + Math.sin(clock.elapsedTime * 3) * 0.35 : 0.3;
    }
  });
  // Floating cube-ring + light stream — own portal, not Nether.
  return (
    <group position={[0, 1.35, 0]}>
      <group ref={ring}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0]}>
              <RoundedBox args={[0.3, 0.3, 0.3]} radius={0.07} castShadow>
                <Toy color={PALETTE.lilac} emissive={PALETTE.portal} emissiveIntensity={active ? 0.85 : 0.25} />
              </RoundedBox>
            </group>
          );
        })}
      </group>
      <mesh ref={disc}>
        <circleGeometry args={[0.72, 28]} />
        <meshStandardMaterial color="#C9B6FF" emissive={PALETTE.portal} emissiveIntensity={1} transparent opacity={0.78} side={2} />
      </mesh>
      <mesh position={[0, -0.05, 0.02]}>
        <cylinderGeometry args={[0.12, 0.35, 1.6, 10]} />
        <meshStandardMaterial color="#E8D5FF" emissive={PALETTE.portal} emissiveIntensity={0.9} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, -1.25, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.14, 20]} />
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
