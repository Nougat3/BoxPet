"use client";

import { RoundedBox } from "@react-three/drei";
import { CONTENT } from "@/core/content";
import type { TrainerLook, TrainerOutfit } from "@/core/types";
import { PALETTE, Toy } from "./materials";

type Props = { look: TrainerLook; outfit: TrainerOutfit; legPhase?: number };

function cosmetic(id: string | undefined) {
  return id ? CONTENT.cosmetics[id] : undefined;
}

export function TrainerModel({ look, outfit, legPhase = 0 }: Props) {
  const swing = Math.sin(legPhase) * 0.55;
  const body = cosmetic(outfit.body);
  const legs = cosmetic(outfit.legs);
  const feet = cosmetic(outfit.feet);
  const shirt = body?.color ?? PALETTE.white;
  const pants = legs?.color ?? "#4B6FA8";
  const shoe = feet?.color ?? PALETTE.white;
  const longCoat = body?.shape === "coat" || body?.shape === "raincoat";
  return (
    <group>
      {[-0.13, 0.13].map((x, i) => (
        <group key={x} position={[x, 0.42, 0]} rotation={[i === 0 ? swing : -swing, 0, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.24, 4, 8]} />
            <Toy color={legs?.shape === "shorts" || legs?.shape === "skirt" ? look.skin : pants} />
          </mesh>
          {legs?.shape === "shorts" && (
            <mesh position={[0, -0.02, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.11, 0.16, 10]} />
              <Toy color={pants} />
            </mesh>
          )}
          <RoundedBox args={[0.17, 0.11, 0.26]} radius={0.04} position={[0, -0.36, 0.04]} castShadow>
            <Toy color={shoe} emissive={feet?.shape === "stars" ? shoe : undefined} emissiveIntensity={0.3} />
          </RoundedBox>
        </group>
      ))}
      {legs?.shape === "skirt" && (
        <mesh position={[0, 0.48, 0]} castShadow>
          <coneGeometry args={[0.3, 0.3, 16]} />
          <Toy color={pants} />
        </mesh>
      )}
      <RoundedBox args={[0.48, longCoat ? 0.56 : 0.46, 0.32]} radius={0.12} position={[0, longCoat ? 0.68 : 0.72, 0]} castShadow>
        <Toy color={shirt} />
      </RoundedBox>
      {body?.shape === "stripes" &&
        [0.62, 0.78].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.05, 16]} />
            <Toy color={PALETTE.white} />
          </mesh>
        ))}
      {body?.shape === "hoodie" && (
        <mesh position={[0, 0.95, -0.14]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.16, 0.06, 8, 16]} />
          <Toy color={shirt} />
        </mesh>
      )}
      {body?.shape === "coat" &&
        [0.6, 0.72, 0.84].map((y) => (
          <mesh key={y} position={[0, y, 0.165]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <Toy color={PALETTE.gold} />
          </mesh>
        ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.3, 0.86, 0]} rotation={[s === -1 ? -swing * 0.8 : swing * 0.8, 0, s * 0.2]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.065, 0.2, 4, 8]} />
            <Toy color={shirt} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <Toy color={look.skin} />
          </mesh>
        </group>
      ))}
      <group position={[0, 1.22, 0.02]}>
        <mesh castShadow>
          <sphereGeometry args={[0.32, 24, 20]} />
          <Toy color={look.skin} />
        </mesh>
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.01, 0.29]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color={PALETTE.ink} roughness={0.2} />
          </mesh>
        ))}
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} position={[x, -0.08, 0.26]} scale={[1, 0.6, 0.4]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <Toy color={PALETTE.pink} />
          </mesh>
        ))}
        <mesh position={[0, -0.1, 0.3]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.05, 0.014, 6, 12, Math.PI]} />
          <Toy color={PALETTE.ink} />
        </mesh>
        <Hair look={look} hidden={Boolean(outfit.head) && cosmetic(outfit.head)?.shape !== "crown"} />
        <HeadGear id={outfit.head} />
      </group>
      <Accessory id={outfit.acc} />
    </group>
  );
}

function Hair({ look, hidden }: { look: TrainerLook; hidden: boolean }) {
  const c = look.hairColor;
  const cap = (
    <mesh position={[0, 0.06, -0.03]} scale={[1.06, 1, 1.06]} castShadow>
      <sphereGeometry args={[0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
      <Toy color={c} />
    </mesh>
  );
  switch (look.hair) {
    case "short":
      return cap;
    case "long":
      return (
        <>
          {cap}
          <RoundedBox args={[0.6, 0.42, 0.2]} radius={0.08} position={[0, -0.12, -0.18]} castShadow>
            <Toy color={c} />
          </RoundedBox>
        </>
      );
    case "curly":
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh
              key={i}
              position={[Math.cos((i / 9) * Math.PI * 2) * 0.24, 0.2 + (i % 2) * 0.05, Math.sin((i / 9) * Math.PI * 2) * 0.22 - 0.04]}
              castShadow
            >
              <sphereGeometry args={[0.12, 10, 10]} />
              <Toy color={c} />
            </mesh>
          ))}
        </>
      );
    case "bun":
      return (
        <>
          {cap}
          {!hidden && (
            <mesh position={[0, 0.36, -0.08]} castShadow>
              <sphereGeometry args={[0.13, 14, 12]} />
              <Toy color={c} />
            </mesh>
          )}
        </>
      );
    case "spiky":
      return (
        <>
          {cap}
          {!hidden &&
            [-0.15, 0, 0.15].map((x) => (
              <mesh key={x} position={[x, 0.3, -0.02]} rotation={[0, 0, -x * 2]} castShadow>
                <coneGeometry args={[0.08, 0.22, 5]} />
                <Toy color={c} />
              </mesh>
            ))}
        </>
      );
    default: {
      const _exhaustive: never = look.hair;
      return _exhaustive;
    }
  }
}

function HeadGear({ id }: { id?: string }) {
  const c = cosmetic(id);
  if (!c) return null;
  switch (c.shape) {
    case "cap":
      return (
        <group position={[0, 0.17, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.33, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.01, 0.3]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.36, 0.03, 0.24]} />
            <Toy color={c.color} />
          </mesh>
        </group>
      );
    case "beanie":
      return (
        <group position={[0, 0.15, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.34, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <Toy color={PALETTE.white} />
          </mesh>
        </group>
      );
    case "strawhat":
    case "leafhat":
      return (
        <group position={[0, 0.2, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.04, 24]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 0.2, 20]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.305, 0.305, 0.05, 20]} />
            <Toy color={c.shape === "leafhat" ? PALETTE.leafDark : PALETTE.coral} />
          </mesh>
        </group>
      );
    case "tophat":
      return (
        <group position={[0, 0.24, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.04, 24]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.4, 20]} />
            <Toy color={c.color} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.255, 0.255, 0.06, 20]} />
            <Toy color={PALETTE.gold} />
          </mesh>
        </group>
      );
    case "crown":
      return (
        <group position={[0, 0.32, 0]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.14, 10, 1, true]} />
            <meshStandardMaterial color={c.color} side={2} metalness={0.5} roughness={0.3} />
          </mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.2, 0.1, Math.sin((i / 5) * Math.PI * 2) * 0.2]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <Toy color={PALETTE.pink} />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

function Accessory({ id }: { id?: string }) {
  const c = cosmetic(id);
  if (!c) return null;
  switch (c.shape) {
    case "backpack":
      return (
        <RoundedBox args={[0.38, 0.4, 0.2]} radius={0.08} position={[0, 0.74, -0.24]} castShadow>
          <Toy color={c.color} />
        </RoundedBox>
      );
    case "cape":
      return (
        <mesh position={[0, 0.66, -0.2]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.62, 0.03]} />
          <Toy color={c.color} />
        </mesh>
      );
    case "wings":
      return (
        <group position={[0, 0.82, -0.2]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.28, 0.05, -0.05]} rotation={[0.2, s * 0.5, s * 0.5]} scale={[0.12, 1, 0.75]} castShadow>
              <sphereGeometry args={[0.38, 14, 10]} />
              <Toy color={c.color} />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}
