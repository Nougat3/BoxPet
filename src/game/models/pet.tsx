"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group, MeshStandardMaterial } from "three";
import { CONTENT } from "@/core/content";
import { TYPE_LABEL } from "@/core/stats";
import type { PetBack, PetBody, PetCosmetics, PetEars, PetExtra, PetEyes, PetLook, PetTail } from "@/core/types";
import { PALETTE, Toy } from "./materials";

type V3 = [number, number, number];

export type PetExpression = "open" | "happy" | "sleepy" | "dizzy";

type Anatomy = {
  /** Face anchor; for one-piece bodies this sits on the body itself. */
  head: V3;
  headR: number;
  separateHead: boolean;
  back: V3;
  tail: V3;
  neck: V3;
  bodyR: number;
  core: V3;
  coreTilt: number;
  seam?: { y: number; r: number; sx?: number };
  arms?: V3;
  feet?: { x: number; z: number; r: number };
};

const ANATOMY: Record<PetBody, Anatomy> = {
  round: {
    head: [0, 0.48, 0],
    headR: 0.46,
    separateHead: false,
    back: [0, 0.62, -0.3],
    tail: [0, 0.28, -0.42],
    neck: [0, 0.3, 0.12],
    bodyR: 0.45,
    core: [0, 0.2, 0.37],
    coreTilt: -0.75,
    seam: { y: 0.22, r: 0.4 },
    arms: [0.42, 0.34, 0.08],
    feet: { x: 0.18, z: 0.14, r: 0.12 },
  },
  blob: {
    head: [0, 0.42, 0],
    headR: 0.5,
    separateHead: false,
    back: [0, 0.6, -0.3],
    tail: [0, 0.2, -0.45],
    neck: [0, 0.22, 0.2],
    bodyR: 0.5,
    core: [0, 0.16, 0.4],
    coreTilt: -0.8,
    seam: { y: 0.2, r: 0.45, sx: 1.1 },
    arms: [0.52, 0.3, 0.08],
    feet: { x: 0.24, z: 0.16, r: 0.13 },
  },
  bean: {
    head: [0, 0.84, 0.06],
    headR: 0.4,
    separateHead: true,
    back: [0, 0.42, -0.24],
    tail: [0, 0.24, -0.3],
    neck: [0, 0.56, 0.04],
    bodyR: 0.27,
    core: [0, 0.32, 0.23],
    coreTilt: 0,
    seam: { y: 0.5, r: 0.27 },
    arms: [0.28, 0.36, 0.04],
    feet: { x: 0.13, z: 0.06, r: 0.1 },
  },
  long: {
    head: [0, 0.52, 0.44],
    headR: 0.36,
    separateHead: true,
    back: [0, 0.42, -0.2],
    tail: [0, 0.22, -0.62],
    neck: [0, 0.32, 0.26],
    bodyR: 0.24,
    core: [0, 0.47, -0.2],
    coreTilt: -Math.PI / 2,
    feet: { x: 0.12, z: -0.2, r: 0.08 },
  },
  bird: {
    head: [0, 0.8, 0.04],
    headR: 0.38,
    separateHead: true,
    back: [0, 0.46, -0.2],
    tail: [0, 0.26, -0.3],
    neck: [0, 0.55, 0.08],
    bodyR: 0.3,
    core: [0, 0.34, 0.28],
    coreTilt: 0,
    seam: { y: 0.48, r: 0.27 },
    feet: { x: 0.11, z: 0.08, r: 0.08 },
  },
  fish: {
    head: [0, 0.52, 0.28],
    headR: 0.36,
    separateHead: true,
    back: [0, 0.72, -0.04],
    tail: [0, 0.45, -0.5],
    neck: [0, 0.4, 0.24],
    bodyR: 0.32,
    core: [0, 0.3, 0.12],
    coreTilt: -0.9,
  },
};

type Props = {
  species: string;
  cosmetics?: PetCosmetics;
  legPhase?: number;
  glow?: number;
  expression?: PetExpression;
  /** Skips idle animation (used for portrait snapshots). */
  still?: boolean;
};

export function PetModel({ species, ...rest }: Props) {
  const def = CONTENT.species[species];
  return <PetFigure look={def.look} coreColor={TYPE_LABEL[def.type].color} {...rest} />;
}

type FigureProps = Omit<Props, "species"> & { look: PetLook; coreColor: string };

export function PetFigure({ look, coreColor, cosmetics, legPhase = 0, glow = 0, expression = "open", still }: FigureProps) {
  const a = ANATOMY[look.body];
  const [main, accent, dark] = look.colors;
  const swing = Math.sin(legPhase) * 0.5;

  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const arms = useRef<Group>(null);
  const ears = useRef<Group>(null);
  const core = useRef<MeshStandardMaterial>(null);
  const seed = useMemo(() => Math.random() * 100, []);

  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime + seed;
    const breath = Math.sin(t * 2.3);
    if (body.current) {
      body.current.scale.set(1 - breath * 0.012, 1 + breath * 0.028, 1 - breath * 0.012);
    }
    if (head.current) {
      const sleepy = expression === "sleepy";
      head.current.rotation.z = Math.sin(t * 0.7) * (a.separateHead ? 0.1 : 0.04) + (sleepy ? 0.25 : 0);
      head.current.rotation.x = Math.sin(t * 0.53) * 0.05 + (sleepy ? 0.2 : 0);
      head.current.rotation.y = a.separateHead ? Math.sin(t * 0.31) * 0.28 : 0;
    }
    if (eyes.current) {
      const blink = expression === "open" && t % 3.7 < 0.13;
      eyes.current.scale.y = blink ? 0.1 : 1;
    }
    if (ears.current) ears.current.rotation.z = Math.sin(t * 3.1) * 0.04;
    if (arms.current) {
      const wave = expression === "happy" ? Math.sin(t * 14) * 0.6 : Math.sin(t * 2.3) * 0.08;
      arms.current.children.forEach((c, i) => {
        c.rotation.z = (i === 0 ? 1 : -1) * (0.35 + wave);
      });
    }
    if (core.current) core.current.emissiveIntensity = 0.7 + glow + Math.sin(t * 3) * 0.3;
  });

  return (
    <group scale={look.scale}>
      <group ref={body}>
        <Body body={look.body} main={main} accent={accent} />
        {a.seam && (
          <mesh position={[0, a.seam.y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[a.seam.sx ?? 1, 1, 1]}>
            <torusGeometry args={[a.seam.r, 0.018, 6, 32]} />
            <Toy color={shade(main)} />
          </mesh>
        )}
        <group position={a.core} rotation={[a.coreTilt, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.04, 20]} />
            <Toy color={PALETTE.stone} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <sphereGeometry args={[0.075, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              ref={core}
              color={coreColor}
              emissive={coreColor}
              emissiveIntensity={0.9 + glow}
              roughness={0.2}
            />
          </mesh>
        </group>
        {a.arms && (
          <group ref={arms}>
            {[1, -1].map((s) => (
              <mesh key={s} position={[s * a.arms![0], a.arms![1], a.arms![2]]} rotation={[0, 0, s * 0.35]} castShadow>
                <capsuleGeometry args={[0.06, 0.1, 4, 8]} />
                <Toy color={main} />
              </mesh>
            ))}
          </group>
        )}
        {!a.separateHead && (
          <Screws at={[0, a.head[1] - 0.02, 0]} r={a.bodyR * (look.body === "blob" ? 1.08 : 0.99)} />
        )}
      </group>

      {a.feet &&
        [-1, 1].map((s, i) => (
          <mesh
            key={s}
            position={[s * a.feet!.x, a.feet!.r * 0.6 + Math.max(0, (i === 0 ? swing : -swing) * 0.12), a.feet!.z + (i === 0 ? swing : -swing) * 0.08]}
            scale={[1, 0.65, 1.25]}
            castShadow
          >
            <sphereGeometry args={[a.feet!.r, 14, 10]} />
            <Toy color={accent} />
          </mesh>
        ))}

      <group position={a.head}>
        <group ref={head}>
          {a.separateHead && (
            <>
              <mesh castShadow>
                <sphereGeometry args={[a.headR, 28, 20]} />
                <Toy color={main} />
              </mesh>
              <mesh position={[0, -a.headR * 0.28, a.headR * 0.55]} scale={[1, 0.7, 0.55]}>
                <sphereGeometry args={[a.headR * 0.6, 20, 14]} />
                <Toy color={accent} />
              </mesh>
              <Screws at={[0, 0, 0]} r={a.headR * 0.98} />
            </>
          )}
          <group ref={eyes}>
            <Eyes eyes={look.eyes} r={a.headR} dark={dark} expression={expression} />
          </group>
          <Mouth r={a.headR} dark={dark} expression={expression} />
          <Cheeks r={a.headR} />
          <group ref={ears}>
            <Ears ears={look.ears} r={a.headR} main={main} accent={accent} glow={glow} />
          </group>
          {look.body === "bird" && (
            <mesh position={[0, -a.headR * 0.1, a.headR + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.07, 0.15, 4]} />
              <Toy color={PALETTE.gold} />
            </mesh>
          )}
          {look.extra && <Extra extra={look.extra} r={a.headR} main={main} accent={accent} dark={dark} />}
          {cosmetics?.head && <PetCosmetic id={cosmetics.head} r={a.headR} />}
        </group>
      </group>
      {look.extra === "fluff" && <Fluff r={a.bodyR} y={a.head[1] - (a.separateHead ? a.headR : 0.05)} color={main} />}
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

function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.72));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function Screws({ at, r }: { at: V3; r: number }) {
  return (
    <group position={at}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * r, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.055, 0.05, 14]} />
            <meshStandardMaterial color="#D9DDE6" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, s * 0.027, 0]}>
            <boxGeometry args={[0.07, 0.008, 0.014]} />
            <Toy color={PALETTE.stoneDark} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Body({ body, main, accent }: { body: PetBody; main: string; accent: string }) {
  switch (body) {
    case "round":
      return (
        <>
          <mesh position={[0, 0.48, 0]} castShadow>
            <sphereGeometry args={[0.46, 32, 24]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.22, 0.2]} scale={[1, 0.6, 0.6]}>
            <sphereGeometry args={[0.3, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "blob":
      return (
        <>
          <mesh position={[0, 0.42, 0]} scale={[1.1, 0.85, 1]} castShadow>
            <sphereGeometry args={[0.5, 32, 24]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.2, 0.26]} scale={[1, 0.6, 0.5]}>
            <sphereGeometry args={[0.34, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "bean":
      return (
        <>
          <RoundedBox args={[0.5, 0.46, 0.42]} radius={0.18} position={[0, 0.3, 0]} castShadow>
            <Toy color={main} />
          </RoundedBox>
          <RoundedBox args={[0.3, 0.26, 0.05]} radius={0.05} position={[0, 0.3, 0.2]}>
            <Toy color={accent} />
          </RoundedBox>
        </>
      );
    case "long":
      return (
        <>
          {[0.12, -0.2, -0.46].map((z, i) => (
            <mesh key={z} position={[0, 0.24 - i * 0.02, z]} castShadow>
              <sphereGeometry args={[0.25 - i * 0.035, 20, 16]} />
              <Toy color={i % 2 === 0 ? main : accent} />
            </mesh>
          ))}
        </>
      );
    case "bird":
      return (
        <>
          <mesh position={[0, 0.36, 0]} scale={[1, 1.1, 1]} castShadow>
            <sphereGeometry args={[0.3, 24, 18]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.32, 0.16]} scale={[1, 1.15, 0.5]}>
            <sphereGeometry args={[0.21, 20, 16]} />
            <Toy color={accent} />
          </mesh>
        </>
      );
    case "fish":
      return (
        <>
          <mesh position={[0, 0.42, 0]} scale={[0.8, 0.9, 1.25]} castShadow>
            <sphereGeometry args={[0.34, 24, 18]} />
            <Toy color={main} />
          </mesh>
          <mesh position={[0, 0.33, 0.08]} scale={[0.7, 0.6, 1.1]}>
            <sphereGeometry args={[0.27, 20, 16]} />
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

function Eyes({ eyes, r, dark, expression }: { eyes: PetEyes; r: number; dark: string; expression: PetExpression }) {
  const z = r * 0.9;
  const dx = r * 0.4;
  const y = r * 0.1;
  switch (expression) {
    case "happy":
    case "sleepy":
      return (
        <>
          {[-dx, dx].map((x) => (
            <mesh key={x} position={[x, y, z + 0.02]} rotation={[0, 0, expression === "happy" ? 0 : Math.PI]}>
              <torusGeometry args={[r * 0.13, r * 0.035, 6, 14, Math.PI]} />
              <Toy color={dark} />
            </mesh>
          ))}
        </>
      );
    case "dizzy":
      return (
        <>
          {[-dx, dx].map((x) =>
            [1, -1].map((s) => (
              <mesh key={`${x}${s}`} position={[x, y, z + 0.02]} rotation={[0, 0, s * Math.PI / 4]}>
                <boxGeometry args={[r * 0.3, r * 0.06, 0.02]} />
                <Toy color={dark} />
              </mesh>
            )),
          )}
        </>
      );
    case "open":
      break;
    default: {
      const _exhaustive: never = expression;
      return _exhaustive;
    }
  }
  if (eyes === "visor") {
    return (
      <>
        <RoundedBox args={[r * 1.35, r * 0.48, 0.07]} radius={0.05} position={[0, y, z]}>
          <meshStandardMaterial color={dark} roughness={0.15} />
        </RoundedBox>
        {[-dx * 0.85, dx * 0.85].map((x) => (
          <mesh key={x} position={[x, y, z + 0.04]} scale={[1, 1.25, 1]}>
            <sphereGeometry args={[r * 0.12, 12, 10]} />
            <Toy color={PALETTE.teal} emissive={PALETTE.teal} emissiveIntensity={1.1} />
          </mesh>
        ))}
      </>
    );
  }
  const big = eyes === "big";
  const er = r * (big ? 0.19 : 0.15);
  return (
    <>
      {[-dx, dx].map((x) => (
        <group key={x} position={[x, y, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[er * 1.25, er * 1.25, 0.03, 24]} />
            <Toy color={big ? PALETTE.white : shade(PALETTE.stone)} />
          </mesh>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[er, er, 0.03, 24]} />
            <meshStandardMaterial color={dark} roughness={0.15} />
          </mesh>
          {!big &&
            [
              [-1, 1],
              [1, 1],
              [-1, -1],
              [1, -1],
            ].map(([sx, sy], i) => (
              <mesh key={i} position={[sx * er * 0.3, sy * er * 0.3, 0.037]}>
                <circleGeometry args={[er * 0.12, 8]} />
                <meshBasicMaterial color={PALETTE.stoneDark} />
              </mesh>
            ))}
          <mesh position={[er * 0.35, er * 0.38, 0.04]}>
            <circleGeometry args={[er * 0.3, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-er * 0.3, -er * 0.35, 0.04]}>
            <circleGeometry args={[er * 0.13, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Mouth({ r, dark, expression }: { r: number; dark: string; expression: PetExpression }) {
  const y = -r * 0.22;
  const z = r * 0.93;
  if (expression === "happy") {
    return (
      <group position={[0, y, z]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]}>
          <cylinderGeometry args={[r * 0.12, r * 0.12, 0.03, 16, 1, false, Math.PI / 2, Math.PI]} />
          <Toy color={dark} />
        </mesh>
        <mesh position={[0, -r * 0.05, 0.016]} scale={[1, 0.6, 1]}>
          <circleGeometry args={[r * 0.06, 12]} />
          <meshBasicMaterial color={PALETTE.coral} />
        </mesh>
      </group>
    );
  }
  if (expression === "dizzy") {
    return (
      <mesh position={[0, y, z]} rotation={[0, 0, 0]}>
        <torusGeometry args={[r * 0.07, r * 0.02, 6, 12]} />
        <Toy color={dark} />
      </mesh>
    );
  }
  return (
    <mesh position={[0, y + r * 0.02, z]} rotation={[0, 0, Math.PI]}>
      <torusGeometry args={[r * 0.09, r * 0.022, 6, 12, Math.PI]} />
      <Toy color={dark} />
    </mesh>
  );
}

function Extra({ extra, r, main, accent, dark }: { extra: PetExtra; r: number; main: string; accent: string; dark: string }) {
  switch (extra) {
    case "trunk":
      return (
        <group position={[0, -r * 0.12, r * 0.86]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, -i * r * 0.17, i * r * 0.07 + (i > 2 ? r * 0.06 : 0)]} castShadow>
              <sphereGeometry args={[r * (0.2 - i * 0.025), 12, 10]} />
              <Toy color={main} />
            </mesh>
          ))}
          <mesh position={[0, -r * 0.56, r * 0.3]} rotation={[Math.PI / 2.4, 0, 0]}>
            <torusGeometry args={[r * 0.1, r * 0.035, 6, 12]} />
            <Toy color={accent} />
          </mesh>
        </group>
      );
    case "snout":
      return (
        <group position={[0, -r * 0.22, r * 0.84]}>
          <mesh scale={[1.15, 0.8, 0.9]} castShadow>
            <sphereGeometry args={[r * 0.3, 16, 12]} />
            <Toy color={accent} />
          </mesh>
          <mesh position={[0, r * 0.1, r * 0.25]} scale={[1.3, 0.9, 1]}>
            <sphereGeometry args={[r * 0.09, 10, 8]} />
            <Toy color={dark} />
          </mesh>
        </group>
      );
    case "whiskers":
      return (
        <group position={[0, -r * 0.25, r * 0.88]}>
          {[-1, 1].flatMap((s) =>
            [-0.12, 0.08].map((tilt) => (
              <mesh key={`${s}${tilt}`} position={[s * r * 0.42, 0, 0]} rotation={[0, 0, Math.PI / 2 + s * tilt]}>
                <cylinderGeometry args={[0.008, 0.008, r * 0.55, 4]} />
                <Toy color={dark} />
              </mesh>
            )),
          )}
        </group>
      );
    case "fluff":
      return (
        <group position={[0, r * 0.72, -0.02]}>
          {[-1, 0, 1].map((s) => (
            <mesh key={s} position={[s * r * 0.32, s === 0 ? r * 0.08 : 0, 0]} castShadow>
              <sphereGeometry args={[r * 0.26, 12, 10]} />
              <Toy color={main} />
            </mesh>
          ))}
        </group>
      );
    default: {
      const _exhaustive: never = extra;
      return _exhaustive;
    }
  }
}

function Fluff({ r, y, color }: { r: number; y: number; color: string }) {
  return (
    <group position={[0, y * 0.55, 0]}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * r * 0.95, Math.sin(i * 1.7) * r * 0.15, Math.sin(a) * r * 0.95]} castShadow>
            <sphereGeometry args={[r * 0.36, 10, 8]} />
            <Toy color={color} />
          </mesh>
        );
      })}
    </group>
  );
}

function Cheeks({ r }: { r: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * r * 0.62, -r * 0.16, r * 0.76]} rotation={[0, s * 0.6, 0]} scale={[1, 0.6, 0.3]}>
          <sphereGeometry args={[r * 0.13, 10, 8]} />
          <Toy color={PALETTE.pink} opacity={0.85} />
        </mesh>
      ))}
    </>
  );
}

function Ears({ ears, r, main, accent, glow }: { ears: PetEars; r: number; main: string; accent: string; glow: number }) {
  switch (ears) {
    case "fox":
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * r * 0.55, r * 0.82, -0.02]} rotation={[0, 0, -s * 0.35]}>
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
                <cylinderGeometry args={[r * 0.4, r * 0.4, 0.07, 24]} />
                <Toy color={main} />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <cylinderGeometry args={[r * 0.26, r * 0.26, 0.02, 24]} />
                <Toy color={PALETTE.pink} />
              </mesh>
              {[0, 1, 2, 3].map((i) => (
                <mesh key={i} position={[Math.cos(i * 1.57 + 0.78) * r * 0.1, 0.052, Math.sin(i * 1.57 + 0.78) * r * 0.1]}>
                  <cylinderGeometry args={[r * 0.03, r * 0.03, 0.01, 8]} />
                  <Toy color={PALETTE.white} />
                </mesh>
              ))}
            </group>
          ))}
        </>
      );
    case "tuft":
      return (
        <>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * r * 0.6, r * 0.84, 0]} rotation={[0, 0, -s * 0.6]} castShadow>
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
            <group key={s} position={[s * r * 0.35, r * 1.25, -0.04]} rotation={[0, 0, -s * 0.15]}>
              <mesh castShadow>
                <capsuleGeometry args={[r * 0.16, r * 1.1, 4, 10]} />
                <Toy color={main} />
              </mesh>
              <mesh position={[0, 0, r * 0.1]} scale={[0.55, 0.8, 0.5]}>
                <capsuleGeometry args={[r * 0.16, r * 1.1, 4, 10]} />
                <Toy color={PALETTE.pink} />
              </mesh>
            </group>
          ))}
        </>
      );
    case "antenna":
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * r * 0.35, r * 0.9, 0]} rotation={[0, 0, -s * 0.3]}>
              <mesh>
                <cylinderGeometry args={[0.018, 0.018, r * 0.7, 6]} />
                <Toy color={PALETTE.ink} />
              </mesh>
              <mesh position={[0, r * 0.38, 0]}>
                <sphereGeometry args={[r * 0.13, 12, 10]} />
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
      return (
        <group position={[0, r * 0.95, 0]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.05, 0.1, 8]} />
            <meshStandardMaterial color="#D9DDE6" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <Toy color={PALETTE.coral} emissive={PALETTE.coral} emissiveIntensity={0.4 + glow} />
          </mesh>
        </group>
      );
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
        <group position={at} rotation={[-1.1, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.02, 0.035, 0.5, 6]} />
            <Toy color={PALETTE.pink} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <Toy color={PALETTE.lemon} emissive={PALETTE.gold} emissiveIntensity={0.4} />
          </mesh>
        </group>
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
            <mesh key={s} position={[s * 0.28, 0, 0]} rotation={[0.3, s * 0.5, s * 0.6]} scale={[0.25, 1, 0.7]} castShadow>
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
            <mesh key={s} position={[s * 0.09, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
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
            <mesh key={s} position={[s * 0.08, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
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

export function lookOf(speciesId: string): PetLook {
  return CONTENT.species[speciesId].look;
}
