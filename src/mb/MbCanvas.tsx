"use client";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BattleScene } from "./scene/BattleScene";
import { WorldScene } from "./scene/WorldScene";
import { useMb } from "./store";

export default function MbCanvas() {
  const view = useMb((s) => s.view);
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 42, near: 0.1, far: 400, position: [0, 14, 14] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      className="!absolute inset-0"
    >
      {view === "battle" ? <BattleScene key="battle" /> : <WorldScene key="world" />}
    </Canvas>
  );
}
