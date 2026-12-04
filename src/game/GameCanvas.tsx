"use client";

import { Canvas } from "@react-three/fiber";
import { getArea } from "@/core/content";
import { CAMERA_OFFSET } from "./CameraRig";
import { AREA_THEMES, AreaScene } from "./scenes/AreaScene";
import { BattleScene } from "./scenes/BattleScene";
import { CareScene } from "./scenes/CareScene";
import { VillageScene } from "./scenes/VillageScene";
import { useGameStore } from "./store";
import type { SceneId } from "./types";
import { Lights } from "./world/Ambient";
import { Effects } from "./world/Effects";

function SceneView({ scene, areaId }: { scene: SceneId; areaId: string }) {
  switch (scene) {
    case "village":
      return <VillageScene key="village" />;
    case "area":
      return <AreaScene key={areaId} />;
    case "battle":
      return <BattleScene key="battle" />;
    case "care":
      return <CareScene key="care" />;
    default: {
      const _exhaustive: never = scene;
      return _exhaustive;
    }
  }
}

export default function GameCanvas() {
  const scene = useGameStore((s) => s.scene);
  const areaId = useGameStore((s) => s.currentArea);
  const theme = AREA_THEMES[getArea(areaId)?.theme ?? "leaf"];
  const sky = scene === "village" ? "#BDE6FF" : scene === "care" ? "#FFE3EC" : theme.sky;
  return (
    <Canvas
      shadows
      orthographic
      dpr={[1, 2]}
      camera={{ position: CAMERA_OFFSET.toArray(), zoom: 40, near: 0.1, far: 200 }}
      gl={{ antialias: true }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[sky]} />
      <Lights />
      <SceneView scene={scene} areaId={areaId} />
      <Effects />
    </Canvas>
  );
}
