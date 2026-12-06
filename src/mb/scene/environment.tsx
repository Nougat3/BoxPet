"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Rng } from "@/core/rng";
import { PALETTE, Toy } from "@/game/models/materials";
import { player } from "../input";
import { HALF } from "../store";
import { Balloon, Windmill } from "./models";

const SKY_TOP = new THREE.Color("#5BB8F5");
const SKY_BOTTOM = new THREE.Color("#FFE6C7");

export function Sky() {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog("#CFE8F7", 38, 85);
    return () => {
      scene.fog = null;
    };
  }, [scene]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: SKY_TOP }, bottom: { value: SKY_BOTTOM } },
        vertexShader: "varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = normalize(vPos).y; float t = smoothstep(-0.15, 0.55, h); gl_FragColor = vec4(mix(bottom, top, t), 1.0); }",
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={material} renderOrder={-1}>
      <sphereGeometry args={[200, 24, 16]} />
    </mesh>
  );
}

export function WorldLights() {
  const light = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const x = player.x - HALF;
    const z = player.y - HALF;
    l.position.set(x + 10, player.h + 18, z + 7);
    target.position.set(x, player.h, z);
    target.updateMatrixWorld();
  });
  return (
    <>
      <hemisphereLight args={["#DFF3FF", "#9BC97A", 0.9]} />
      <ambientLight intensity={0.25} />
      <primitive object={target} />
      <directionalLight
        ref={light}
        target={target}
        color="#FFF1D6"
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      />
    </>
  );
}

function Cloud({ seed }: { seed: number }) {
  const rng = useMemo(() => new Rng(seed), [seed]);
  const puffs = useMemo(
    () => Array.from({ length: 5 }, (_, i) => ({ x: (i - 2) * 1.3 + rng.next() * 0.6, y: rng.next() * 0.7, z: rng.next() * 1.2 - 0.6, s: 1 + rng.next() * 1.1 })),
    [rng],
  );
  return (
    <group>
      {puffs.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]} scale={p.s}>
          <boxGeometry args={[1.4, 0.9, 1.2]} />
          <meshStandardMaterial color="#FFFFFF" roughness={1} transparent opacity={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function Clouds() {
  const ref = useRef<THREE.Group>(null);
  const clouds = useMemo(() => {
    const rng = new Rng(4);
    return Array.from({ length: 10 }, (_, i) => ({ seed: i + 1, x: rng.next() * 90 - 45, y: 26 + rng.next() * 8, z: rng.next() * 110 - 55, s: 0.8 + rng.next() * 0.9 }));
  }, []);
  useFrame((_, d) => {
    ref.current?.children.forEach((c) => {
      c.position.x += d * 0.5;
      if (c.position.x > 50) c.position.x = -50;
    });
  });
  return (
    <group ref={ref}>
      {clouds.map((c) => (
        <group key={c.seed} position={[c.x, c.y, c.z]} scale={c.s}>
          <Cloud seed={c.seed} />
        </group>
      ))}
    </group>
  );
}

function DistantIsland({ position, scale, top }: { position: [number, number, number]; scale: number; top: string }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4, 0.5, 4]} />
        <Toy color={top} />
      </mesh>
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[3.6, 2, 3.6]} />
        <Toy color={PALETTE.woodDark} />
      </mesh>
      <mesh position={[0, -2.8, 0]}>
        <boxGeometry args={[2.2, 1.4, 2.2]} />
        <Toy color={PALETTE.stone} />
      </mesh>
      <mesh position={[0.8, 1, 0.5]}>
        <boxGeometry args={[1, 1.2, 1]} />
        <Toy color={PALETTE.leafDark} />
      </mesh>
      <mesh position={[-0.9, 0.6, -0.6]}>
        <boxGeometry args={[0.7, 0.5, 0.7]} />
        <Toy color={PALETTE.cream} />
      </mesh>
    </group>
  );
}

function Waterfall({ x, z, top, bottom }: { x: number; z: number; top: number; bottom: number }) {
  const ref = useRef<THREE.MeshStandardMaterial>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 32;
    const ctx = c.getContext("2d")!;
    for (let y = 0; y < 32; y += 1) {
      ctx.fillStyle = y % 4 < 2 ? "#BFE9FF" : "#7FD0FA";
      ctx.fillRect(0, y, 8, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.repeat.set(1, 3);
    return t;
  }, []);
  useFrame((_, d) => {
    tex.offset.y += d * 1.2;
  });
  const h = top - bottom;
  return (
    <mesh position={[x, bottom + h / 2, z]}>
      <boxGeometry args={[0.9, h, 0.25]} />
      <meshStandardMaterial ref={ref} map={tex} transparent opacity={0.85} emissive="#5FC3F5" emissiveIntensity={0.25} />
    </mesh>
  );
}

export function Scenery() {
  return (
    <>
      <Clouds />
      <DistantIsland position={[-34, -2, -20]} scale={1.6} top={PALETTE.leaf} />
      <DistantIsland position={[30, 4, -36]} scale={1.2} top="#F29BB8" />
      <DistantIsland position={[-26, 6, 30]} scale={1.1} top={PALETTE.leaf} />
      <DistantIsland position={[38, -4, 26]} scale={1.4} top="#F1D9A0" />
      <group position={[-30, 9, 4]}>
        <Balloon />
      </group>
      <group position={[-35, -1.6, -20]} scale={0.6}>
        <Windmill />
      </group>
      <Waterfall x={34.5 - HALF} z={8.3 - HALF} top={3} bottom={-3.5} />
    </>
  );
}
