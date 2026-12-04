"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { moodOf } from "@/core/needs";
import { CAMERA_OFFSET } from "../CameraRig";
import { PALETTE, Toy } from "../models/materials";
import { PetModel, type PetExpression } from "../models/pet";
import { useGameStore } from "../store";

const CENTER = new THREE.Vector3(0.5, 0, 0.5);

export function CareScene() {
  const uid = useGameStore((s) => s.careUid);
  const pet = useGameStore((s) => s.pets.find((p) => p.uid === uid));
  if (!pet) return null;
  return (
    <>
      <CareCamera />
      <Room />
      <CarePet uid={pet.uid} />
      <Ball />
      <Bubbles />
    </>
  );
}

function CareCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera;
    camera.position.copy(CENTER).add(CAMERA_OFFSET);
    camera.lookAt(CENTER);
    ortho.zoom = Math.max(50, Math.min(size.width / 8.5, size.height / 9));
    ortho.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, size]);
  return null;
}

function Room() {
  return (
    <group>
      <RoundedBox args={[7, 0.3, 7]} radius={0.12} position={[0, -0.15, 0]} receiveShadow>
        <Toy color={PALETTE.kraft} />
      </RoundedBox>
      <RoundedBox args={[7, 3.5, 0.3]} radius={0.1} position={[0, 1.6, -3.5]} receiveShadow>
        <Toy color={PALETTE.cream} />
      </RoundedBox>
      <RoundedBox args={[0.3, 3.5, 7]} radius={0.1} position={[-3.5, 1.6, 0]} receiveShadow>
        <Toy color="#FFE9D6" />
      </RoundedBox>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.1, 40]} />
        <meshStandardMaterial color={PALETTE.lilac} roughness={1} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.7, 1.85, 40]} />
        <meshStandardMaterial color={PALETTE.white} />
      </mesh>
      <group position={[-2.4, 0, -2.2]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.9, 1, 0.5, 24]} />
          <Toy color={PALETTE.sky} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.06, 24]} />
          <Toy color={PALETTE.white} />
        </mesh>
      </group>
      <group position={[2.2, 0, -2.4]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.35, 0.24, 20]} />
          <Toy color={PALETTE.coral} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2) * 0.15, 0.27, Math.sin(i * 2) * 0.15]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <Toy color={i ? PALETTE.lemon : PALETTE.coral} />
          </mesh>
        ))}
      </group>
      <RoundedBox args={[1.2, 0.9, 0.1]} radius={0.05} position={[0.6, 2.2, -3.33]}>
        <Toy color={PALETTE.sky} emissive={PALETTE.sky} emissiveIntensity={0.25} />
      </RoundedBox>
      <mesh position={[0.6, 2.2, -3.27]}>
        <boxGeometry args={[0.06, 0.9, 0.02]} />
        <Toy color={PALETTE.white} />
      </mesh>
      <mesh position={[-3.33, 2.1, 0.8]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.45, 5]} />
        <meshStandardMaterial color={PALETTE.lemon} emissive={PALETTE.gold} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function CarePet({ uid }: { uid: string }) {
  const pet = useGameStore((s) => s.pets.find((p) => p.uid === uid))!;
  const petPet = useGameStore((s) => s.petPet);
  const pushFx = useGameStore((s) => s.pushFx);
  const ref = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const reaction = useRef<{ kind: string; start: number } | null>(null);
  const lastNonce = useRef(0);
  const careReaction = useGameStore((s) => s.careReaction);
  const [reacting, setReacting] = useState<PetExpression | null>(null);

  useEffect(() => {
    if (!careReaction) return;
    setReacting(careReaction.kind === "sleep" ? "sleepy" : "happy");
    const timer = setTimeout(() => setReacting(null), 1600);
    return () => clearTimeout(timer);
  }, [careReaction]);

  const expression: PetExpression = reacting ?? (moodOf(pet.needs) === "sleepy" ? "sleepy" : moodOf(pet.needs) === "happy" ? "happy" : "open");

  useFrame(({ clock }) => {
    const r = useGameStore.getState().careReaction;
    const t = clock.elapsedTime;
    if (r && r.nonce !== lastNonce.current) {
      lastNonce.current = r.nonce;
      reaction.current = { kind: r.kind, start: t };
      const head: [number, number, number] = [0, 2.2, 0];
      switch (r.kind) {
        case "feed":
          pushFx("text", head, "😋");
          break;
        case "play":
          pushFx("confetti", [0, 1, 0]);
          break;
        case "wash":
          pushFx("sparkle", [0, 1, 0]);
          break;
        case "sleep":
          pushFx("text", head, "💤");
          break;
        case "pet":
          pushFx("text", head, "💖");
          break;
        default:
          break;
      }
    }
    const g = ref.current;
    const inn = inner.current;
    if (!g || !inn) return;
    let y = Math.sin(t * 2) * 0.03;
    let spin = 0;
    let sx = 1;
    let sy = 1;
    let lie = 0;
    const cur = reaction.current;
    if (cur) {
      const k = t - cur.start;
      switch (cur.kind) {
        case "feed":
          if (k < 1.2) {
            sy = 1 - Math.abs(Math.sin(k * 14)) * 0.1;
            sx = 1 + Math.abs(Math.sin(k * 14)) * 0.06;
          }
          break;
        case "play":
          if (k < 1.4) {
            y = Math.abs(Math.sin(k * 7)) * 0.7;
            spin = (k / 1.4) * Math.PI * 2;
          }
          break;
        case "wash":
          if (k < 1.5) spin = Math.sin(k * 20) * 0.25 * (1 - k / 1.5);
          break;
        case "sleep":
          if (k < 3) {
            lie = Math.min(1, k / 0.4) * (k < 2.6 ? 1 : 1 - (k - 2.6) / 0.4);
            y = 0;
          }
          break;
        case "pet":
          if (k < 0.6) {
            sy = 1 + Math.sin((k / 0.6) * Math.PI) * 0.15;
            y = Math.sin((k / 0.6) * Math.PI) * 0.2;
          }
          break;
        default:
          break;
      }
    }
    g.position.y = y;
    inn.rotation.set(0, 0.6 + spin, lie * 1.3);
    inn.scale.set(sx, sy, sx);
  });

  return (
    <group
      ref={ref}
      onPointerDown={(e) => {
        e.stopPropagation();
        petPet(uid);
      }}
    >
      <group ref={inner}>
        <group scale={1.6}>
          <PetModel species={pet.species} cosmetics={pet.cosmetics} glow={pet.friendship / 100} expression={expression} />
        </group>
      </group>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.8, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.15} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Ball() {
  const ref = useRef<THREE.Mesh>(null);
  const lastNonce = useRef(0);
  const start = useRef(-10);
  useFrame(({ clock }) => {
    const r = useGameStore.getState().careReaction;
    const t = clock.elapsedTime;
    if (r && r.nonce !== lastNonce.current) {
      lastNonce.current = r.nonce;
      if (r.kind === "play") start.current = t;
    }
    const m = ref.current;
    if (!m) return;
    const k = t - start.current;
    if (k < 1.6) {
      m.position.set(1.4 - k * 0.6, 0.25 + Math.abs(Math.sin(k * 6)) * 1.2 * (1 - k / 1.6), 1.2 - k * 0.3);
      m.rotation.x += 0.2;
    } else {
      m.position.set(1.6, 0.25, 1.4);
    }
  });
  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[0.25, 20, 16]} />
      <Toy color={PALETTE.coral} />
    </mesh>
  );
}

function Bubbles() {
  const group = useRef<THREE.Group>(null);
  const lastNonce = useRef(0);
  const start = useRef(-10);
  useFrame(({ clock }) => {
    const r = useGameStore.getState().careReaction;
    const t = clock.elapsedTime;
    if (r && r.nonce !== lastNonce.current) {
      lastNonce.current = r.nonce;
      if (r.kind === "wash") start.current = t;
    }
    const g = group.current;
    if (!g) return;
    const k = t - start.current;
    g.visible = k < 2;
    g.children.forEach((c, i) => {
      const a = i * 1.1;
      c.position.set(Math.cos(a + k) * (0.6 + (i % 3) * 0.2), 0.3 + ((k * 0.8 + i * 0.13) % 1.8), Math.sin(a + k) * (0.6 + (i % 2) * 0.3));
      c.scale.setScalar(0.08 + (i % 4) * 0.03);
    });
  });
  return (
    <group ref={group} visible={false}>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color={PALETTE.white} transparent opacity={0.6} roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
}
