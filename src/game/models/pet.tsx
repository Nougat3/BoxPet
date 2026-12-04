"use client";

import { RoundedBox } from "@react-three/drei";
import type { PetBack, PetBody, PetCosmetics, PetEars, PetEyes, PetLook, PetTail } from "@/core/types";
import { CONTENT } from "@/core/content";
import { PALETTE, Toy } from "./materials";

type V3 = [number, number, number];

type Anatomy = { head: V3; headR: number; back: V3; tail: V3; neck: V3; bodyR: number };

const ANATOMY: Record<PetBody, Anatomy> = {
  round: { head: [0, 0.5, 0.05], headR: 0.42, back: [0, 0.62, -0.28], tail: [0, 0.3, -0.42], neck: [0, 0.3, 0.12], bodyR: 0.42 },
  bean: { head: [0, 0.88, 0.12], headR: 0.32, back: [0, 0.6, -0.26], tail: [0, 0.35, -0.36], neck: [0, 0.62, 0.1], bodyR: 0.3 },
  long: { head: [0, 0.48, 0.42], headR: 0.3, back: [0, 0.5, -0.05], tail: [0, 0.25, -0.6], neck: [0, 0.3, 0.3], bodyR: 0.26 },
  blob: { head: [0, 0.42, 0.05], headR: 0.46, back: [0, 0.6, -0.3], tail: [0, 0.2, -0.45], neck: [0, 0.22, 0.2], bodyR: 0.46 },
  bird: { head: [0, 0.82, 0.06], headR: 0.3, back: [0, 0.55, -0.22], tail: [0, 0.3, -0.36], neck: [0, 0.6, 0.12], bodyR: 0.34 },
  fish: { head: [0, 0.48, 0.28], headR: 0.32, back: [0, 0.75, 0], tail: [0, 0.45, -0.52], neck: [0, 0.42, 0.25], bodyR: 0.34 },
};

type Props = {
  look: PetLook;
  cosmetics?: PetCosmetics;
  legPhase?: number;
  glow?: number;
};

export function PetModel({ look, cosmetics, legPhase = 0, glow = 0 }: Props) {
  const a = ANATOMY[look.body];
  const [main, accent, dark] = look.colors;
  const swing = Math.sin(legPhase) * 0.45;
  return (
    <group scale={look.scale}>
      <Body body={look.body} main={main} accent={accent} />
      {look.body !== "fish" && look.body !== "long" && (
        <>
          {[-0.16, 0.16].map((x, i) => (
            <mesh key={x} position={[x, 0.1, 0.08]} rotation={[i === 0 ? swing : -swing, 0, 0]} castShadow>
              <capsuleGeometry args={[0.07, 0.08, 4, 8]} />
              <Toy color={main} />
            </mesh>
          ))}
        </>
      )}
      <group position={a.head}>
        {look.body !== "round" && look.body !== "blob" && (
          <mesh castShadow>
            <sphereGeometry args={[a.headR, 24, 18]} />
            <Toy color={main} />
          </mesh>
        )}
        <Face eyes={look.eyes} r={a.headR} dark={dark} />
        <Ears ears={look.ears} r={a.headR} main={main} accent={accent} glow={glow} />
        {look.body === "bird" && (
          <mesh position={[0, -0.05, a.headR + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.14, 4]} />
            <Toy color={PALETTE.gold} />
          </mesh>
        )}
        {cosmetics?.head && <PetCosmetic id={cosmetics.head} r={a.headR} />}
      </group>
      <Tail tail={look.tail} at={a.tail} main={main} accent={accent} />
      <Back back={look.back} at={a.back} main={main} accent={accent} glow={glow} />
      {cosmetics?.neck && (
        <group position={a.neck}>
          <PetCosmetic id={cosmetics.neck} r={a.bodyR} />
        </group>
      )}
      {cosmetics?.back && (
        <group position={a.back}>
          <PetCosmetic id={cosmetics.back} r={a.bodyR} />
        </group>
      )}
    </group>
  );
}

function Body({ body, main, accent }: { body: PetBody; main: string; accent: string }) {
  switch (body) {
    case "round":
      return (
        <>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.45, 28, 20]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.36, 0.2]} scale={[1, 1, 0.6]}>
            <sphereGeometry args={[0.3, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "blob":
      return (
        <>
          <mesh position={[0, 0.42, 0]} scale={[1.1, 0.85, 1]} castShadow>
            <sphereGeometry args={[0.5, 28, 20]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.3, 0.26]} scale={[1, 0.8, 0.5]}>
            <sphereGeometry args={[0.32, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "bean":
      return (
        <>
          <RoundedBox args={[0.56, 0.52, 0.48]} radius={0.2} position={[0, 0.44, 0]} castShadow>
            <Toy color={main} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.32, 0.06]} radius={0.06} position={[0, 0.42, 0.24]}>
            <Toy color={accent} />
          </RoundedBox>
        </>
      );
    case "long":
      return (
        <>
          {[0.1, -0.22, -0.48].map((z, i) => (
            <mesh key={z} position={[0, 0.26 - i * 0.02, z]} castShadow>
              <sphereGeometry args={[0.27 - i * 0.04, 20, 16]} />
              <Toy color={i % 2 === 0 ? main : accent} />
            </mesh>
          ))}
        </>
      );
    case "bird":
      return (
        <>
          <mesh position={[0, 0.42, 0]} scale={[1, 1.15, 1]} castShadow>
            <sphereGeometry args={[0.36, 24, 18]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.4, 0.2]} scale={[1, 1.2, 0.5]}>
            <sphereGeometry args={[0.24, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "fish":
      return (
        <>
          <mesh position={[0, 0.45, 0]} scale={[0.8, 0.9, 1.3]} castShadow>
            <sphereGeometry args={[0.38, 24, 18]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.36, 0.1]} scale={[0.7, 0.6, 1.1]}>
            <sphereGeometry args={[0.3, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    default: {
      const _exhaustive: never = body;
      return _exhaustive;
    }
  }
}

function Face({ eyes, r, dark }: { eyes: PetEyes; r: number; dark: string }) {
  const z = r * 0.92;
  const dx = r * 0.36;
  const y = r * 0.12;
  return (
    <group>
      {eyes === "visor" ? (
        <>
          <RoundedBox args={[r * 1.3, r * 0.42, 0.06]} radius={0.05} position={[0, y, z]}>
            <Toy color={dark} />
          </RoundedBox>
          {[-dx, dx].map((x) => (
            <mesh key={x} position={[x, y, z + 0.035]}>
              <sphereGeometry args={[r * 0.12, 10, 10]} />
              <Toy color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={1} />
            </mesh>
          ))}
        </>
      ) : (
        [-dx, dx].map((x) => (
          <group key={x} position={[x, y, z]}>
            {eyes === "big" && (
              <mesh>
                <sphereGeometry args={[r * 0.24, 14, 12]} />
                <Toy color={PALETTE.white} />
              </mesh>
            )}
            <mesh position={[0, 0, eyes === "big" ? r * 0.16 : 0.01]}>
              <sphereGeometry args={[r * (eyes === "big" ? 0.13 : 0.11), 12, 10]} />
              <meshStandardMaterial color={dark} roughness={0.2} />
            </mesh>
            <mesh position={[r * 0.04, r * 0.05, eyes === "big" ? r * 0.27 : r * 0.1]}>
              <sphereGeometry args={[r * 0.035, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
        ))
      )}
      {[-dx * 1.5, dx * 1.5].map((x) => (
        <mesh key={x} position={[x, y - r * 0.32, z * 0.86]} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[r * 0.13, 10, 8]} />
          <Toy color={PALETTE.pink} opacity={0.85} />
        </mesh>
      ))}
      <mesh position={[0, y - r * 0.3, z + 0.01]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[r * 0.1, r * 0.025, 6, 12, Math.PI]} />
        <Toy color={dark} />
      </mesh>
    </group>
  );
}

function Ears({ ears, r, main, accent, glow }: { ears: PetEars; r: number; main: string; accent: string; glow: number }) {
  switch (ears) {
    case "fox":
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * r * 0.55, r * 0.8, 0]} rotation={[0, 0, -s * 0.35]}>
              <mesh castShadow>
                <coneGeometry args={[r * 0.32, r * 0.75, 4]} />
                <Toy color={main} />
              </mesh>
              <mesh position={[0, -0.02, r * 0.08]} scale={0.6}>
                <coneGeometry args={[r * 0.32, r * 0.75, 4]} />
                <Toy color={accent} />
              </mesh>
            </group>
          ))}
        </>
      );
    case "round":
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * r * 0.72, r * 0.72, -0.02]} rotation={[Math.PI / 2, 0, s * 0.2]}>
              <mesh castShadow>
                <cylinderGeometry args={[r * 0.38, r * 0.38, 0.06, 20]} />
                <Toy color={main} />
              </mesh>
              <mesh position={[0, 0.035, 0]}>
                <cylinderGeometry args={[r * 0.24, r * 0.24, 0.02, 20]} />
                <Toy color={PALETTE.pink} />
              </mesh>
            </group>
          ))}
        </>
      );
    case "tuft":
      return (
        <>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * r * 0.6, r * 0.82, 0]} rotation={[0, 0, -s * 0.6]} castShadow>
              <coneGeometry args={[r * 0.18, r * 0.55, 5]} />
              <Toy color={accent} />
            </mesh>
          ))}
        </>
      );
    case "long":
      return (
        <>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * r * 0.35, r * 1.25, -0.04]} rotation={[0, 0, -s * 0.15]} castShadow>
              <capsuleGeometry args={[r * 0.16, r * 1.1, 4, 10]} />
              <Toy color={main} />
            </mesh>
          ))}
        </>
      );
    case "antenna":
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * r * 0.35, r * 0.9, 0]} rotation={[0, 0, -s * 0.3]}>
              <mesh>
                <cylinderGeometry args={[0.015, 0.015, r * 0.7, 6]} />
                <Toy color={PALETTE.ink} />
              </mesh>
              <mesh position={[0, r * 0.38, 0]}>
                <sphereGeometry args={[r * 0.12, 10, 10]} />
                <Toy color={accent} emissive={accent} emissiveIntensity={0.6 + glow} />
              </mesh>
            </group>
          ))}
        </>
      );
    case "cap":
      return (
        <group position={[0, r * 0.55, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[r * 1.25, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Toy color={main} />
          </mesh>
          {[
            [0.3, 0.6, 0.6],
            [-0.5, 0.45, 0.4],
            [0.1, 0.9, -0.3],
            [-0.2, 0.7, 0.8],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x * r, y * r, z * r]}>
              <sphereGeometry args={[r * 0.15, 10, 8]} />
              <Toy color={accent} />
            </mesh>
          ))}
        </group>
      );
    case "none":
      return null;
    default: {
      const _exhaustive: never = ears;
      return _exhaustive;
    }
  }
}

function Tail({ tail, at, main, accent }: { tail: PetTail; at: V3; main: string; accent: string }) {
  switch (tail) {
    case "fluffy":
      return (
        <group position={at} rotation={[-0.9, 0, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <capsuleGeometry args={[0.14, 0.3, 6, 12]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <sphereGeometry args={[0.13, 12, 10]} />
            <Toy color={accent} />
          </mesh>
        </group>
      );
    case "thin":
      return (
        <mesh position={at} rotation={[-1.1, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.035, 0.5, 6]} />
          <Toy color={PALETTE.pink} />
        </mesh>
      );
    case "stub":
      return (
        <mesh position={at}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <Toy color={accent} />
        </mesh>
      );
    case "fin":
      return (
        <mesh position={at} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 1, 1]} castShadow>
          <coneGeometry args={[0.3, 0.4, 3]} />
          <Toy color={accent} />
        </mesh>
      );
    case "none":
      return null;
    default: {
      const _exhaustive: never = tail;
      return _exhaustive;
    }
  }
}

function Back({ back, at, main, accent, glow }: { back: PetBack; at: V3; main: string; accent: string; glow: number }) {
  switch (back) {
    case "spikes":
      return (
        <group position={at}>
          {[-0.18, 0, 0.18].map((x, i) =>
            [-0.08, 0.12].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0.06 + (i === 1 ? 0.06 : 0), z]} rotation={[-0.5, 0, x * 1.5]} castShadow>
                <coneGeometry args={[0.07, 0.26, 5]} />
                <Toy color={accent === PALETTE.white ? main : accent} />
              </mesh>
            )),
          )}
        </group>
      );
    case "wings":
      return (
        <group position={at}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.3, 0, 0]} rotation={[0.3, s * 0.5, s * 0.6]} scale={[0.25, 1, 0.7]} castShadow>
              <sphereGeometry args={[0.32, 16, 12]} />
              <Toy color={accent} />
            </mesh>
          ))}
        </group>
      );
    case "shell":
      return (
        <RoundedBox args={[0.46, 0.36, 0.3]} radius={0.08} position={[at[0], at[1] - 0.05, at[2] - 0.04]} castShadow>
          <Toy color={accent} />
        </RoundedBox>
      );
    case "leaf":
      return (
        <mesh position={[at[0], at[1] + 0.12, at[2] + 0.1]} rotation={[-0.3, 0, 0.2]} scale={[1, 0.12, 1.3]} castShadow>
          <sphereGeometry args={[0.3, 16, 10]} />
          <Toy color={PALETTE.leaf} />
        </mesh>
      );
    case "glow":
      return (
        <mesh position={[at[0], at[1] + 0.32, at[2] - 0.05]}>
          <icosahedronGeometry args={[0.14, 0]} />
          <Toy color={PALETTE.lemon} emissive={PALETTE.gold} emissiveIntensity={0.9 + glow} />
        </mesh>
      );
    case "none":
      return null;
    default: {
      const _exhaustive: never = back;
      return _exhaustive;
    }
  }
}

export function PetCosmetic({ id, r }: { id: string; r: number }) {
  const c = CONTENT.cosmetics[id];
  if (!c) return null;
  const color = c.color;
  switch (c.shape) {
    case "bow":
      return (
        <group position={[r * 0.5, r * 0.85, 0.05]} rotation={[0, 0, -0.4]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.09, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}>
              <coneGeometry args={[0.08, 0.16, 4]} />
              <Toy color={color} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.04, 8, 8]} />
            <Toy color={color} />
          </mesh>
        </group>
      );
    case "tophat":
      return (
        <group position={[0, r * 0.95, 0]} rotation={[0, 0, 0.12]}>
          <mesh castShadow>
            <cylinderGeometry args={[r * 0.55, r * 0.55, 0.03, 20]} />
            <Toy color={color} />
          </mesh>
          <mesh position={[0, r * 0.3, 0]} castShadow>
            <cylinderGeometry args={[r * 0.34, r * 0.34, r * 0.6, 20]} />
            <Toy color={color} />
          </mesh>
          <mesh position={[0, r * 0.08, 0]}>
            <cylinderGeometry args={[r * 0.35, r * 0.35, 0.05, 20]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        </group>
      );
    case "wreath":
      return (
        <group position={[0, r * 0.82, 0]}>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * r * 0.55, 0, Math.sin((i / 8) * Math.PI * 2) * r * 0.55]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <Toy color={i % 2 ? color : PALETTE.lemon} />
            </mesh>
          ))}
        </group>
      );
    case "crown":
      return (
        <group position={[0, r * 0.92, 0]}>
          <mesh>
            <cylinderGeometry args={[r * 0.4, r * 0.4, r * 0.3, 10, 1, true]} />
            <meshStandardMaterial color={color} side={2} metalness={0.5} roughness={0.3} />
          </mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * r * 0.4, r * 0.2, Math.sin((i / 5) * Math.PI * 2) * r * 0.4]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <Toy color={PALETTE.pink} />
            </mesh>
          ))}
        </group>
      );
    case "mushroom":
      return (
        <group position={[0, r * 0.9, 0]}>
          <mesh>
            <sphereGeometry args={[r * 0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Toy color={color} />
          </mesh>
          {[0, 2, 4].map((i) => (
            <mesh key={i} position={[Math.cos(i) * r * 0.3, r * 0.32, Math.sin(i) * r * 0.3]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <Toy color={PALETTE.white} />
            </mesh>
          ))}
        </group>
      );
    case "scarf":
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r * 0.62, 0.06, 8, 24]} />
            <Toy color={color} />
          </mesh>
          <mesh position={[r * 0.3, -0.12, r * 0.5]} rotation={[0.2, 0, 0.3]}>
            <boxGeometry args={[0.1, 0.22, 0.04]} />
            <Toy color={color} />
          </mesh>
        </group>
      );
    case "bell":
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r * 0.58, 0.03, 6, 24]} />
            <Toy color={PALETTE.coral} />
          </mesh>
          <mesh position={[0, -0.08, r * 0.62]}>
            <sphereGeometry args={[0.08, 12, 10]} />
            <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} emissive={color} emissiveIntensity={0.2} />
          </mesh>
        </group>
      );
    case "bowtie":
      return (
        <group position={[0, 0, r * 0.62]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.08, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}>
              <coneGeometry args={[0.07, 0.14, 4]} />
              <Toy color={color} />
            </mesh>
          ))}
        </group>
      );
    case "backpack":
      return (
        <RoundedBox args={[0.32, 0.3, 0.16]} radius={0.06} position={[0, -0.05, -0.08]} castShadow>
          <Toy color={color} />
        </RoundedBox>
      );
    case "cape":
      return (
        <mesh position={[0, -0.12, -0.1]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.45, 0.03]} />
          <Toy color={color} />
        </mesh>
      );
    case "wings":
      return (
        <group>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.22, 0.12, -0.05]} rotation={[0.2, s * 0.6, s * 0.5]} scale={[0.15, 1, 0.8]}>
              <sphereGeometry args={[0.3, 14, 10]} />
              <Toy color={color} opacity={0.75} />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

export function lookOf(speciesId: string) {
  return CONTENT.species[speciesId].look;
}
