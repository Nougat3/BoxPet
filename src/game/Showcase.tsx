"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MathUtils, Vector3, type Group } from "three";
import { CONTENT } from "@/core/content";
import { TYPE_LABEL } from "@/core/stats";
import { playSfx, unlockAudio } from "./audio";
import { PALETTE, Toy } from "./models/materials";
import { PetModel, type PetExpression } from "./models/pet";

const SPACING = 1.55;
const HOP_SECONDS = 0.9;
const FOV = 30;
const HALF_HEIGHT = 1.25;
const LOOK_AT = new Vector3(0, 0.95, 0);

type Props = {
  species: readonly string[];
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** Random pets hop on their own now and then. */
  lively?: boolean;
};

export default function Showcase({ species, selected, onSelect, lively }: Props) {
  const span = (species.length - 1) * SPACING;
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [0, 1.6, 6], fov: FOV }}
      gl={{ alpha: true, antialias: true }}
      style={{ touchAction: "pan-y" }}
    >
      <FitCamera halfWidth={span / 2 + 0.75} />
      <hemisphereLight args={["#fff8ee", "#c9b6ff", 1.4]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#cfe3ff" />
      {species.map((id, i) => (
        <Pedestal
          key={id}
          id={id}
          x={i * SPACING - span / 2}
          z={-Math.abs(i * SPACING - span / 2) * 0.35}
          selected={selected === id}
          dimmed={Boolean(selected) && selected !== id}
          lively={lively}
          onSelect={onSelect}
        />
      ))}
    </Canvas>
  );
}

function FitCamera({ halfWidth }: { halfWidth: number }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  useLayoutEffect(() => {
    const tanV = Math.tan(MathUtils.degToRad(FOV / 2));
    const dist = Math.max(halfWidth / (tanV * aspect), HALF_HEIGHT / tanV);
    const dir = new Vector3(0, 0.32, 1).normalize();
    camera.position.copy(LOOK_AT).addScaledVector(dir, dist);
    camera.lookAt(LOOK_AT);
  }, [camera, aspect, halfWidth]);

  return null;
}

function Pedestal({
  id,
  x,
  z,
  selected,
  dimmed,
  lively,
  onSelect,
}: {
  id: string;
  x: number;
  z: number;
  selected: boolean;
  dimmed: boolean;
  lively?: boolean;
  onSelect?: (id: string) => void;
}) {
  const def = CONTENT.species[id];
  const color = TYPE_LABEL[def.type].color;
  const pet = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const hopAt = useRef(-10);
  const hopRequested = useRef(false);
  const nextIdleHop = useRef(2 + Math.random() * 5);
  const [expression, setExpression] = useState<PetExpression>("open");

  useEffect(() => {
    if (expression === "open") return;
    const timer = setTimeout(() => setExpression("open"), 1500);
    return () => clearTimeout(timer);
  }, [expression]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (hopRequested.current) {
      hopRequested.current = false;
      hopAt.current = t;
    } else if (lively && t > nextIdleHop.current) {
      nextIdleHop.current = t + 4 + Math.random() * 6;
      hopAt.current = t;
      setExpression("happy");
    }
    const g = pet.current;
    if (!g) return;
    const p = (t - hopAt.current) / HOP_SECONDS;
    const scale = selected ? 1.18 : dimmed ? 0.9 : 1;
    g.scale.setScalar(g.scale.x + (scale - g.scale.x) * Math.min(1, dt * 8));
    if (p >= 0 && p < 1) {
      g.position.y = 0.36 + Math.sin(p * Math.PI) * 0.75;
      g.rotation.y = p * Math.PI * 2;
    } else {
      g.position.y = 0.36;
      g.rotation.y = MathUtils.euclideanModulo(g.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
      const face = Math.sin(t * 0.6 + x) * 0.25 - x * 0.12;
      g.rotation.y += (face - g.rotation.y) * Math.min(1, dt * 3);
    }
    if (ring.current) ring.current.rotation.y = t * 0.8;
  });

  return (
    <group position={[x, 0, z]}>
      <group
        onPointerDown={(e) => {
          e.stopPropagation();
          unlockAudio();
          playSfx("pop");
          hopRequested.current = true;
          setExpression("happy");
          onSelect?.(id);
        }}
      >
        <RoundedBox args={[1.05, 0.36, 1.05]} radius={0.08} position={[0, 0.18, 0]} receiveShadow castShadow>
          <Toy color={PALETTE.kraft} />
        </RoundedBox>
        <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.44, 32]} />
          <Toy color={color} emissive={color} emissiveIntensity={selected ? 0.6 : 0.15} />
        </mesh>
        <mesh position={[0, 0.2, 0.53]}>
          <boxGeometry args={[0.5, 0.06, 0.01]} />
          <Toy color={PALETTE.kraftDark} />
        </mesh>
        <group ref={pet} position={[0, 0.36, 0]}>
          <PetModel species={id} expression={expression} glow={selected ? 1 : 0.3} />
        </group>
      </group>
      {selected && (
        <group ref={ring} position={[0, 0.39, 0]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.62, 0.05, Math.sin((i / 6) * Math.PI * 2) * 0.62]}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <Toy color={PALETTE.lemon} emissive={PALETTE.lemon} emissiveIntensity={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
