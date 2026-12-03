"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { StationModel as StationModelId } from "../types";
import { PALETTE, Toy } from "./materials";

type Props = { model: StationModelId; done: boolean };

export function StationModel({ model, done }: Props) {
  switch (model) {
    case "bridge":
      return <Bridge done={done} />;
    case "icecave":
      return <IceCave done={done} />;
    case "seasontree":
      return <SeasonTree done={done} />;
    default: {
      const _exhaustive: never = model;
      return _exhaustive;
    }
  }
}

function Bridge({ done }: { done: boolean }) {
  const planks = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  return (
    <group>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.9, 0.06, 1.3]} />
        <Toy color={PALETTE.skyDark} emissive={PALETTE.sky} emissiveIntensity={0.2} />
      </mesh>
      {[-1.25, 1.25].map((x) => (
        <RoundedBox key={x} args={[0.5, 0.45, 1.6]} radius={0.1} position={[x, 0.22, 0]} castShadow>
          <Toy color={PALETTE.stone} />
        </RoundedBox>
      ))}
      {planks.map((x, i) => {
        const broken = !done && (i === 2 || i === 3);
        return (
          <RoundedBox
            key={x}
            args={[0.34, 0.1, 1]}
            radius={0.03}
            position={[x, broken ? 0.1 : 0.48, broken ? (i === 2 ? 0.75 : -0.7) : 0]}
            rotation={[broken ? 0.4 : 0, broken ? 0.6 : 0, broken ? 0.3 : 0]}
            castShadow
          >
            <Toy color={i % 2 ? PALETTE.wood : PALETTE.woodDark} />
          </RoundedBox>
        );
      })}
      {[-1.15, 1.15].map((x) =>
        [-0.5, 0.5].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.75, z]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.6, 6]} />
            <Toy color={PALETTE.woodDark} />
          </mesh>
        )),
      )}
      {done &&
        [-0.5, 0.5].map((z) => (
          <mesh key={z} position={[0, 0.95, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 2.3, 6]} />
            <Toy color={PALETTE.coral} />
          </mesh>
        ))}
    </group>
  );
}

function IceCave({ done }: { done: boolean }) {
  return (
    <group>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1.3, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toy color="#E6F6FF" />
      </mesh>
      <mesh position={[0, 0.45, 1.05]} rotation={[0.2, 0, 0]}>
        <circleGeometry args={[0.5, 20, 0, Math.PI]} />
        <meshStandardMaterial color={PALETTE.ink} side={2} />
      </mesh>
      {[-0.6, -0.2, 0.25, 0.65].map((x, i) => (
        <mesh key={x} position={[x, 1.05 - Math.abs(x) * 0.5, 0.75 - Math.abs(x) * 0.2]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.07, 0.25 + (i % 2) * 0.1, 6]} />
          <Toy color={PALETTE.sky} />
        </mesh>
      ))}
      {[
        [0.9, 0.25, -0.6],
        [-1, 0.2, -0.3],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow>
          <octahedronGeometry args={[0.25]} />
          <Toy color={PALETTE.sky} emissive={PALETTE.sky} emissiveIntensity={0.4} />
        </mesh>
      ))}
      {done && (
        <group position={[0.4, 0, 1.4]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <sphereGeometry args={[0.32, 14, 12]} />
            <Toy color={PALETTE.woodDark} />
          </mesh>
          <mesh position={[0, 0.75, 0.05]} castShadow>
            <sphereGeometry args={[0.22, 12, 10]} />
            <Toy color={PALETTE.woodDark} />
          </mesh>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position={[x, 0.95, 0]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <Toy color={PALETTE.woodDark} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

const SEASON_COLORS = [PALETTE.pink, PALETTE.leaf, "#FF9A3C", "#F2F7FF"];

function SeasonTree({ done }: { done: boolean }) {
  const crown = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (crown.current) crown.current.rotation.y = done ? clock.elapsedTime * 0.25 : 0;
  });
  return (
    <group>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.35, 1.8, 10]} />
        <Toy color={PALETTE.woodDark} />
      </mesh>
      <group ref={crown} position={[0, 2.1, 0]}>
        {SEASON_COLORS.map((c, i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={c} position={[Math.cos(a) * 0.45, (i % 2) * 0.2, Math.sin(a) * 0.45]} castShadow>
              <sphereGeometry args={[0.65, 14, 12]} />
              <Toy color={done ? c : PALETTE.stone} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.55, 14, 12]} />
          <Toy color={done ? PALETTE.leafDark : PALETTE.stoneDark} />
        </mesh>
      </group>
    </group>
  );
}
