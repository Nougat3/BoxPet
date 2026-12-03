"use client";

import { Canvas } from "@react-three/fiber";
import { CAMERA_OFFSET } from "./CameraRig";
import { ForestScene } from "./scenes/ForestScene";
import { VillageScene } from "./scenes/VillageScene";
import { useGameStore } from "./store";
import { Lights } from "./world/Ambient";
import { Effects } from "./world/Effects";

const SKY = { village: "#BDE6FF", forest: "#BFE8CF" };

export default function GameCanvas() {
  const scene = useGameStore((s) => s.scene);
  return (
    <Canvas
      shadows
      orthographic
      dpr={[1, 2]}
      camera={{ position: CAMERA_OFFSET.toArray(), zoom: 40, near: 0.1, far: 200 }}
      gl={{ antialias: true }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[SKY[scene]]} />
      <Lights />
      {scene === "village" ? <VillageScene key="village" /> : <ForestScene key="forest" />}
      <Effects />
    </Canvas>
  );
}
