"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { PALETTE } from "@/game/models/materials";
import { Confetti, Dust, Sparkle } from "@/game/world/Effects";
import { useMb, type Fx } from "../store";

export function MbEffects() {
  const fx = useMb((s) => s.fx);
  return (
    <>
      {fx.map((f) => (
        <FxView key={f.id} fx={f} />
      ))}
    </>
  );
}

function FxView({ fx }: { fx: Fx }) {
  switch (fx.kind) {
    case "confetti":
      return <Confetti pos={fx.pos} />;
    case "dust":
      return <Dust pos={fx.pos} />;
    case "sparkle":
      return <Sparkle pos={fx.pos} />;
    case "hearts":
      return <Hearts pos={fx.pos} />;
    case "text":
      return (
        <Html position={fx.pos} center zIndexRange={[40, 0]} style={{ pointerEvents: "none" }}>
          <div className="fx-float whitespace-nowrap font-display text-2xl font-black text-white [text-shadow:0_3px_0_#3B2F4A,0_0_12px_rgba(0,0,0,0.3)]">
            {fx.text}
          </div>
        </Html>
      );
    default: {
      const _exhaustive: never = fx.kind;
      return _exhaustive;
    }
  }
}

function Hearts({ pos }: { pos: [number, number, number] }) {
  const ref = useRef<Group>(null);
  const t = useRef(0);
  const seeds = useMemo(() => Array.from({ length: 7 }, () => Math.random()), []);
  useFrame((_, d) => {
    t.current += d;
    const g = ref.current;
    if (!g) return;
    g.children.forEach((c, i) => {
      const a = seeds[i] * Math.PI * 2;
      c.position.set(Math.cos(a) * (0.3 + t.current * 0.6), t.current * (1 + seeds[i]), Math.sin(a) * (0.3 + t.current * 0.6));
      c.scale.setScalar(Math.max(0, 0.18 * (1 - t.current / 1.7)));
    });
  });
  return (
    <group ref={ref} position={pos}>
      {seeds.map((s, i) => (
        <group key={i}>
          {[-0.45, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.3, 0]}>
              <sphereGeometry args={[0.6, 10, 10]} />
              <meshStandardMaterial color={PALETTE.pink} emissive={PALETTE.pink} emissiveIntensity={0.6} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 4]} position={[0, -0.15, 0]}>
            <boxGeometry args={[0.95, 0.95, 0.9]} />
            <meshStandardMaterial color={s > 0.5 ? PALETTE.pink : PALETTE.coral} emissive={PALETTE.pink} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
