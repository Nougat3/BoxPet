"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Rng } from "@/core/rng";
import { PALETTE, Toy } from "@/game/models/materials";
import { player } from "../input";
import { HALF } from "../store";
import { Balloon, Windmill } from "./models";

const SKY_TOP = new THREE.Color(PALETTE.sky);
const SKY_MID = new THREE.Color("#9ED8FF");
const SKY_BOTTOM = new THREE.Color(PALETTE.skyWarm);

export function Sky() {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog("#B8DFF8", 42, 95);
    scene.background = null;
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
        uniforms: { top: { value: SKY_TOP }, mid: { value: SKY_MID }, bottom: { value: SKY_BOTTOM } },
        vertexShader: "varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = normalize(vPos).y; float lo = smoothstep(-0.2, 0.12, h); float hi = smoothstep(0.12, 0.65, h); vec3 c = mix(bottom, mid, lo); c = mix(c, top, hi); gl_FragColor = vec4(c, 1.0); }",
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={material} renderOrder={-1}>
      <sphereGeometry args={[200, 28, 18]} />
    </mesh>
  );
}

export function WorldLights() {
  const light = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const x = player.x - HALF;
    const z = player.y - HALF;
    // Golden-hour key light from the left, matching key art
    l.position.set(x - 14, player.h + 16, z + 8);
    target.position.set(x, player.h, z);
    target.updateMatrixWorld();
    if (fill.current) fill.current.position.set(x + 8, player.h + 10, z - 10);
  });
  return (
    <>
      <hemisphereLight args={[PALETTE.sky, PALETTE.grassDark, 0.75]} />
      <ambientLight intensity={0.35} color={PALETTE.skyWarm} />
      <primitive object={target} />
      <directionalLight
        ref={light}
        target={target}
        color={PALETTE.skyWarm}
        intensity={2.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
      />
      <directionalLight ref={fill} color={PALETTE.shadowTint} intensity={0.45} />
    </>
  );
}

function Cloud({ seed }: { seed: number }) {
  const rng = useMemo(() => new Rng(seed), [seed]);
  const puffs = useMemo(
    () => Array.from({ length: 5 }, (_, i) => ({ x: (i - 2) * 1.35 + rng.next() * 0.5, y: rng.next() * 0.6, z: rng.next() * 1.1 - 0.55, s: 1.05 + rng.next() * 1.0 })),
    [rng],
  );
  return (
    <group>
      {puffs.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]} scale={p.s}>
          <boxGeometry args={[1.5, 0.85, 1.25]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.95} transparent opacity={0.94} />
        </mesh>
      ))}
    </group>
  );
}

function Clouds() {
  const ref = useRef<THREE.Group>(null);
  const clouds = useMemo(() => {
    const rng = new Rng(4);
    return Array.from({ length: 11 }, (_, i) => ({ seed: i + 1, x: rng.next() * 90 - 45, y: 24 + rng.next() * 9, z: rng.next() * 110 - 55, s: 0.85 + rng.next() * 0.95 }));
  }, []);
  useFrame((_, d) => {
    ref.current?.children.forEach((c) => {
      c.position.x += d * 0.45;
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
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 32;
    const ctx = c.getContext("2d")!;
    for (let y = 0; y < 32; y += 1) {
      ctx.fillStyle = y % 4 < 2 ? "#D6F2FF" : "#8FD3FA";
      ctx.fillRect(0, y, 8, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.repeat.set(1, 3);
    return t;
  }, []);
  useFrame((_, d) => {
    tex.offset.y += d * 1.15;
  });
  const h = top - bottom;
  return (
    <mesh position={[x, bottom + h / 2, z]}>
      <boxGeometry args={[0.95, h, 0.28]} />
      <meshStandardMaterial map={tex} transparent opacity={0.82} emissive="#5FC3F5" emissiveIntensity={0.3} />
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
