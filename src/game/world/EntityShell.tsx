"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group, Mesh } from "three";
import { footprintCenter } from "../grid";
import { PALETTE } from "../models/materials";
import { useGameStore } from "../store";

type Props = {
  id: string;
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  selected?: boolean;
  children: ReactNode;
};

/** Positions a model on its footprint, makes it pickable and plays squash-bounce on tap. */
export function EntityShell({ id, kind, x, y, w, h, selected, children }: Props) {
  const [cx, cz] = footprintCenter(x, y, w, h);
  const inner = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const bounceStart = useRef(-1);
  const lastNonce = useRef(0);

  useFrame(({ clock }) => {
    const b = useGameStore.getState().bounce;
    if (b && b.id === id && b.nonce !== lastNonce.current) {
      lastNonce.current = b.nonce;
      bounceStart.current = clock.elapsedTime;
    }
    const g = inner.current;
    if (g) {
      const t = bounceStart.current < 0 ? 1 : (clock.elapsedTime - bounceStart.current) / 0.45;
      if (t < 1) {
        const k = Math.sin(t * Math.PI * 2) * (1 - t) * 0.14;
        g.scale.set(1 + k, 1 - k, 1 + k);
      } else {
        g.scale.set(1, 1, 1);
      }
    }
    if (ring.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 5) * 0.04;
      ring.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[cx, 0, cz]} userData={{ entityId: id, kind }}>
      {selected && (
        <mesh ref={ring} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, h) * 0.55, Math.max(w, h) * 0.55 + 0.14, 40]} />
          <meshBasicMaterial color={PALETTE.lemon} transparent opacity={0.95} />
        </mesh>
      )}
      <group ref={inner}>{children}</group>
    </group>
  );
}
