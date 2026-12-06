"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group, MeshStandardMaterial } from "three";
import { PALETTE, Toy } from "@/game/models/materials";
import { footprintTiles, type PartDef, type PartRow } from "../core/build";
import type { FieldState } from "../core/buildings";
import { PARTS } from "../core/content";
import type { Rot } from "../core/types";

export const WALL_H = 1.5;

/** Build colours — no MiniBox yellow (reserved). Copper stands in for “rare”. */
export const MATERIAL_COLOR: Record<string, string> = {
  lankku: "#C68B59",
  kivi: "#A9AEB8",
  tiili: "#C8644B",
  villa: "#FFF8EC",
  punainen: "#E0604A",
  sininen: "#3FA7E8",
  olki: "#E0B86A",
  kulta: PALETTE.copper,
  keltainen: "#E8C89A",
  multa: "#7A5233",
  kirkas: "#FF8FB1",
};

export const MATERIAL_NAME: Record<string, string> = {
  lankku: "Lankku",
  kivi: "Kivi",
  tiili: "Tiili",
  villa: "Villa",
  punainen: "Punainen",
  sininen: "Sininen",
  olki: "Olki",
  kulta: "Kupari",
  keltainen: "Kerma",
  multa: "Multa",
  kirkas: "Kirkas",
};

function darken(hex: string, f = 0.8) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(Math.min(255, v * f));
  return `#${((c((n >> 16) & 255) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, "0")}`;
}

/** Offset from the anchor tile centre to the centre of a (possibly rotated) footprint. */
export function footprintCenter(def: PartDef, rot: Rot): [number, number] {
  const [w, h] = def.footprint ?? [1, 1];
  const [fw, fh] = rot % 2 ? [h, w] : [w, h];
  return [(fw - 1) / 2, (fh - 1) / 2];
}

function Edge({ rot, children }: { rot: Rot; children: ReactNode }) {
  return (
    <group rotation={[0, (-rot * Math.PI) / 2, 0]}>
      <group position={[0, 0, -0.43]}>{children}</group>
    </group>
  );
}

function Turn({ rot, children }: { rot: Rot; children: ReactNode }) {
  return <group rotation={[0, (-rot * Math.PI) / 2, 0]}>{children}</group>;
}

type ModelProps = { row: PartRow; field?: FieldState; lit?: boolean; fadeRoof?: boolean };

export function PartModel({ row, field, lit, fadeRoof }: ModelProps) {
  const def = PARTS[row.part];
  if (!def) return null;
  const c = MATERIAL_COLOR[row.material] ?? PALETTE.wood;
  switch (row.part) {
    case "kuutio":
      return (
        <RoundedBox args={[0.92, 0.92, 0.92]} radius={0.12} position={[0, 0.46, 0]} castShadow receiveShadow>
          <Toy color={c} />
        </RoundedBox>
      );
    case "lattia":
      return (
        <group>
          <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
            <boxGeometry args={[1, 0.12, 1]} />
            <Toy color={c} />
          </mesh>
          {[-0.25, 0.25].map((x) => (
            <mesh key={x} position={[x, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.03, 0.98]} />
              <Toy color={darken(c, 0.75)} />
            </mesh>
          ))}
        </group>
      );
    case "seina":
      return (
        <Edge rot={row.rot}>
          <mesh position={[0, WALL_H / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.02, WALL_H, 0.14]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0, WALL_H + 0.04, 0]} castShadow>
            <boxGeometry args={[1.06, 0.08, 0.18]} />
            <Toy color={darken(c, 0.85)} />
          </mesh>
          {row.material === "tiili" &&
            [0.35, 0.75, 1.15].map((y) => (
              <mesh key={y} position={[0, y, 0.072]}>
                <planeGeometry args={[1, 0.03]} />
                <Toy color={darken(c, 0.75)} />
              </mesh>
            ))}
        </Edge>
      );
    case "ovi":
      return (
        <Edge rot={row.rot}>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, WALL_H / 2, 0]} castShadow>
              <boxGeometry args={[0.22, WALL_H, 0.16]} />
              <Toy color={c} />
            </mesh>
          ))}
          <mesh position={[0, WALL_H - 0.12, 0]} castShadow>
            <boxGeometry args={[1.02, 0.24, 0.16]} />
            <Toy color={c} />
          </mesh>
          <group position={[-0.29, 0, 0.05]} rotation={[0, -0.9, 0]}>
            <mesh position={[0.29, 0.62, 0]} castShadow>
              <boxGeometry args={[0.58, 1.22, 0.06]} />
              <Toy color={PALETTE.woodDark} />
            </mesh>
            <mesh position={[0.48, 0.62, 0.05]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color={PALETTE.copper} metalness={0.45} roughness={0.35} />
            </mesh>
          </group>
        </Edge>
      );
    case "ikkuna":
      return (
        <Edge rot={row.rot}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.02, 0.5, 0.14]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0, WALL_H - 0.2, 0]} castShadow>
            <boxGeometry args={[1.02, 0.4, 0.14]} />
            <Toy color={c} />
          </mesh>
          {[-0.42, 0.42].map((x) => (
            <mesh key={x} position={[x, 0.8, 0]} castShadow>
              <boxGeometry args={[0.18, 0.6, 0.14]} />
              <Toy color={c} />
            </mesh>
          ))}
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.66, 0.6, 0.04]} />
            <meshStandardMaterial color="#FFF8EC" emissive="#FFE3A3" emissiveIntensity={0.55} transparent opacity={0.88} />
          </mesh>
          <mesh position={[0, 0.8, 0.03]}>
            <boxGeometry args={[0.04, 0.6, 0.02]} />
            <Toy color={PALETTE.white} />
          </mesh>
          <mesh position={[0, WALL_H + 0.04, 0]} castShadow>
            <boxGeometry args={[1.06, 0.08, 0.18]} />
            <Toy color={darken(c, 0.85)} />
          </mesh>
        </Edge>
      );
    case "aita":
      return (
        <Edge rot={row.rot}>
          {[-0.45, 0, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.32, 0]} castShadow>
              <boxGeometry args={[0.1, 0.64, 0.1]} />
              <Toy color={PALETTE.cream} />
            </mesh>
          ))}
          {[0.22, 0.48].map((y) => (
            <mesh key={y} position={[0, y, 0]} castShadow>
              <boxGeometry args={[1, 0.08, 0.06]} />
              <Toy color={PALETTE.cream} />
            </mesh>
          ))}
        </Edge>
      );
    case "katto":
      return (
        <group position={[0, WALL_H + 0.08, 0]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.12, 0.24, 1.12]} />
            <meshStandardMaterial color={c} roughness={0.6} transparent={fadeRoof} opacity={fadeRoof ? 0.25 : 1} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[0.78, 0.22, 0.78]} />
            <meshStandardMaterial color={darken(c, 0.9)} roughness={0.6} transparent={fadeRoof} opacity={fadeRoof ? 0.25 : 1} />
          </mesh>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.42, 0.16, 0.42]} />
            <meshStandardMaterial color={c} roughness={0.6} transparent={fadeRoof} opacity={fadeRoof ? 0.25 : 1} />
          </mesh>
        </group>
      );
    case "portaat":
      return (
        <Turn rot={row.rot}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, (i + 1) * 0.125, 0.375 - i * 0.25]} castShadow receiveShadow>
              <boxGeometry args={[1, (i + 1) * 0.25, 0.25]} />
              <Toy color={i % 2 ? c : darken(c, 0.9)} />
            </mesh>
          ))}
        </Turn>
      );
    case "silta":
      return (
        <Turn rot={row.rot}>
          {[-0.36, -0.12, 0.12, 0.36].map((z) => (
            <mesh key={z} position={[0, -0.02, z]} castShadow receiveShadow>
              <boxGeometry args={[1.02, 0.12, 0.22]} />
              <Toy color={z > 0 ? c : darken(c, 0.9)} />
            </mesh>
          ))}
          {[-0.46, 0.46].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.3, 0]} castShadow>
                <boxGeometry args={[0.07, 0.07, 1]} />
                <Toy color={PALETTE.woodDark} />
              </mesh>
              {[-0.4, 0.4].map((z) => (
                <mesh key={z} position={[x, 0.15, z]}>
                  <boxGeometry args={[0.08, 0.32, 0.08]} />
                  <Toy color={PALETTE.woodDark} />
                </mesh>
              ))}
            </group>
          ))}
        </Turn>
      );
    case "lyhty":
      return (
        <group>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.1, 1, 0.1]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[0.26, 0.26, 0.26]} />
            <meshStandardMaterial color="#FFF8EC" emissive="#FFE3A3" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0, 1.27, 0]}>
            <boxGeometry args={[0.32, 0.06, 0.32]} />
            <Toy color={PALETTE.ink} />
          </mesh>
        </group>
      );
    case "kukka":
      return (
        <group>
          {[
            [-0.18, -0.1],
            [0.15, 0.12],
            [0.05, -0.2],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 0.15, 0]}>
                <boxGeometry args={[0.04, 0.3, 0.04]} />
                <Toy color={PALETTE.leafDark} />
              </mesh>
              <mesh position={[0, 0.32, 0]} castShadow>
                <boxGeometry args={[0.16, 0.12, 0.16]} />
                <Toy color={c} />
              </mesh>
              <mesh position={[0, 0.39, 0]}>
                <boxGeometry args={[0.07, 0.04, 0.07]} />
                <Toy color={PALETTE.lemon} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "pesa":
      return (
        <group>
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.32, 0.13, 8, 18]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0, 0.12, 0]} scale={[1, 0.35, 1]}>
            <sphereGeometry args={[0.32, 14, 10]} />
            <Toy color={PALETTE.pink} />
          </mesh>
        </group>
      );
    case "pelto":
      return <Field state={field} />;
    case "leikkipaikka":
      return (
        <group>
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[1.9, 0.08, 1.9]} />
            <Toy color="#F7E2B5" />
          </mesh>
          <mesh position={[-0.5, 0.7, -0.4]} castShadow>
            <boxGeometry args={[0.6, 0.12, 0.6]} />
            <Toy color={PALETTE.lemon} />
          </mesh>
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sz) => (
              <mesh key={`${sx}${sz}`} position={[-0.5 + sx * 0.25, 0.35, -0.4 + sz * 0.25]}>
                <boxGeometry args={[0.07, 0.7, 0.07]} />
                <Toy color={PALETTE.sky} />
              </mesh>
            )),
          )}
          <mesh position={[0.1, 0.38, 0.15]} rotation={[0, -0.7, -0.62]} castShadow>
            <boxGeometry args={[1.1, 0.06, 0.4]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0.55, 0.2, -0.5]} castShadow>
            <sphereGeometry args={[0.2, 14, 12]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        </group>
      );
    case "verstas":
      return (
        <group>
          <RoundedBox args={[1.6, 1.1, 1.5]} radius={0.06} position={[0, 0.55, 0]} castShadow receiveShadow>
            <Toy color={c} />
          </RoundedBox>
          <mesh position={[0, 1.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.25, 0.6, 4]} />
            <Toy color={PALETTE.coral} />
          </mesh>
          <mesh position={[0, 0.45, 0.76]}>
            <boxGeometry args={[0.6, 0.8, 0.04]} />
            <Toy color={PALETTE.woodDark} />
          </mesh>
          <group position={[0.55, 1.0, 0.8]} rotation={[0, 0, 0.6]}>
            <mesh>
              <boxGeometry args={[0.06, 0.4, 0.06]} />
              <Toy color={PALETTE.wood} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.22, 0.1, 0.1]} />
              <meshStandardMaterial color={PALETTE.stone} metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        </group>
      );
    case "majakka":
      return <Beacon lit={Boolean(lit)} />;
    case "sanky":
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.6, 0.22, 0.9]} />
            <Toy color={PALETTE.wood} />
          </mesh>
          <mesh position={[0, 0.34, 0.08]}>
            <boxGeometry args={[0.56, 0.08, 0.7]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0, 0.36, -0.3]}>
            <boxGeometry args={[0.4, 0.1, 0.18]} />
            <Toy color={PALETTE.white} />
          </mesh>
        </group>
      );
    case "matto":
      return (
        <mesh position={[0, 0.135, 0]} receiveShadow>
          <boxGeometry args={[0.86, 0.025, 0.86]} />
          <Toy color={c} />
        </mesh>
      );
    case "poyta":
      return (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.7, 0.08, 0.7]} />
            <Toy color={c} />
          </mesh>
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sz) => (
              <mesh key={`${sx}${sz}`} position={[sx * 0.28, 0.32, sz * 0.28]}>
                <boxGeometry args={[0.07, 0.42, 0.07]} />
                <Toy color={darken(c, 0.8)} />
              </mesh>
            )),
          )}
        </group>
      );
    case "ruokakuppi":
      return (
        <group position={[0, 0.12, 0]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.14, 0.12, 14]} />
            <Toy color={c} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        </group>
      );
    case "lamppu":
      return (
        <group position={[0, 0.12, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.06, 0.7, 0.06]} />
            <Toy color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <coneGeometry args={[0.22, 0.26, 8, 1, true]} />
            <meshStandardMaterial color="#FFF8EC" emissive="#FFE3A3" emissiveIntensity={0.75} side={2} />
          </mesh>
        </group>
      );
    default:
      return (
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <Toy color={c} />
        </mesh>
      );
  }
}

function Field({ state }: { state?: FieldState }) {
  const stage = state?.stage ?? "empty";
  const grow = state?.stage === "growing" ? state.progress : stage === "ready" ? 1 : 0;
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.9, 0.12, 1.9]} />
        <Toy color={MATERIAL_COLOR.multa} />
      </mesh>
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.15, 0]}>
          <boxGeometry args={[0.18, 0.08, 1.7]} />
          <Toy color="#8A6040" />
        </mesh>
      ))}
      {stage !== "empty" &&
        [-0.6, -0.2, 0.2, 0.6].flatMap((x) =>
          [-0.6, 0, 0.6].map((z) => (
            <group key={`${x}${z}`} position={[x, 0.2, z]} scale={0.3 + grow * 0.7}>
              <mesh position={[0, 0.18, 0]} castShadow>
                <boxGeometry args={[0.26, 0.36, 0.26]} />
                <Toy color={PALETTE.leaf} />
              </mesh>
              {stage === "ready" && (
                <mesh position={[0.1, 0.32, 0.12]}>
                  <sphereGeometry args={[0.08, 8, 8]} />
                  <Toy color={PALETTE.coral} />
                </mesh>
              )}
            </group>
          )),
        )}
    </group>
  );
}

function Beacon({ lit }: { lit: boolean }) {
  const light = useRef<MeshStandardMaterial>(null);
  const ring = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (light.current) light.current.emissiveIntensity = lit ? 1.6 + Math.sin(t * 4) * 0.5 : 0.3;
    if (ring.current) ring.current.rotation.y = lit ? t * 1.5 : 0;
  });
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.3 + i * 0.5, 0]} castShadow>
          <boxGeometry args={[0.7 - i * 0.08, 0.5, 0.7 - i * 0.08]} />
          <Toy color={i % 2 ? PALETTE.coral : PALETTE.white} />
        </mesh>
      ))}
      <group ref={ring} position={[0, 2.35, 0]}>
        <mesh>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshStandardMaterial ref={light} color={PALETTE.minibox} emissive={PALETTE.miniboxGlow} emissiveIntensity={1} />
        </mesh>
        {lit &&
          [0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[0, 0, 0]}>
              <boxGeometry args={[0.05, 0.05, 1.4]} />
              <meshStandardMaterial color={PALETTE.lemon} emissive={PALETTE.lemon} emissiveIntensity={1.5} transparent opacity={0.6} />
            </mesh>
          ))}
      </group>
      <mesh position={[0, 2.7, 0]}>
        <coneGeometry args={[0.36, 0.4, 4]} />
        <Toy color={PALETTE.coral} />
      </mesh>
    </group>
  );
}

/** Translucent stand-in used for placement previews and build-site hints. */
export function GhostPart({ row, ok, pulse }: { row: Omit<PartRow, "uid">; ok: boolean; pulse?: boolean }) {
  const def = PARTS[row.part];
  const mat = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current && pulse) mat.current.opacity = 0.35 + Math.sin(clock.elapsedTime * 4) * 0.15;
  });
  if (!def) return null;
  const color = ok ? "#7CFFB2" : "#FF6B6B";
  const material = <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.45} depthWrite={false} />;
  const [fw, fh] = (() => {
    const tiles = footprintTiles(def, 0, 0, row.rot);
    return [Math.max(...tiles.map((t) => t.x)) + 1, Math.max(...tiles.map((t) => t.y)) + 1];
  })();
  switch (def.slot) {
    case "wall":
      return (
        <Edge rot={row.rot}>
          <mesh position={[0, (row.part === "aita" ? 0.64 : WALL_H) / 2, 0]}>
            <boxGeometry args={[1.02, row.part === "aita" ? 0.64 : WALL_H, 0.18]} />
            {material}
          </mesh>
        </Edge>
      );
    case "roof":
      return (
        <mesh position={[0, WALL_H + 0.3, 0]}>
          <boxGeometry args={[1.12, 0.5, 1.12]} />
          {material}
        </mesh>
      );
    case "floor":
      return def.climb ? (
        <Turn rot={row.rot}>
          <mesh position={[0, 0.5, 0.0]} rotation={[Math.PI / 4.6, 0, 0]}>
            <boxGeometry args={[1, 0.15, 1.35]} />
            {material}
          </mesh>
        </Turn>
      ) : (
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[1, 0.14, 1]} />
          {material}
        </mesh>
      );
    case "object": {
      const [cx, cz] = footprintCenter(def, row.rot);
      const tall = def.building === "beacon" ? 2.6 : def.building ? 1.1 : 0.6;
      return (
        <mesh position={[cx, tall / 2, cz]}>
          <boxGeometry args={[fw * 0.96, tall, fh * 0.96]} />
          {material}
        </mesh>
      );
    }
    default: {
      const _exhaustive: never = def.slot;
      return _exhaustive;
    }
  }
}
