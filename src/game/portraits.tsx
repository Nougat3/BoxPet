"use client";

import { createRoot, useThree, type ReconcilerRoot } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Box3, MathUtils, Vector3, type Group, type PerspectiveCamera } from "three";
import type { PetCosmetics } from "@/core/types";
import { PetModel } from "./models/pet";

const SIZE = 256;
const FOV = 26;
const VIEW_DIR = new Vector3(0.45, 0.28, 1).normalize();

const cache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();
let root: ReconcilerRoot<HTMLCanvasElement> | null = null;
let queue: Promise<unknown> = Promise.resolve();

function keyOf(species: string, cosmetics?: PetCosmetics) {
  if (!cosmetics) return species;
  const parts = Object.entries(cosmetics)
    .filter(([, id]) => id)
    .map(([slot, id]) => `${slot}:${id}`)
    .sort();
  return parts.length ? `${species}|${parts.join(",")}` : species;
}

function Snap({ species, cosmetics, onDone }: { species: string; cosmetics?: PetCosmetics; onDone: (url: string) => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const model = useRef<Group>(null);

  useEffect(() => {
    const box = new Box3().setFromObject(model.current!);
    const center = box.getCenter(new Vector3());
    const size = box.getSize(new Vector3());
    center.y += size.y * 0.08;
    const radius = Math.max(size.x, size.y) * 0.46;
    const dist = radius / Math.tan(MathUtils.degToRad(FOV / 2));
    camera.fov = FOV;
    camera.position.copy(center).addScaledVector(VIEW_DIR, dist);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
    onDone(gl.domElement.toDataURL("image/png"));
  }, [camera, gl, scene, onDone]);

  return (
    <>
      <hemisphereLight args={["#fff8ee", "#b9a7d6", 1.6]} />
      <directionalLight position={[2.5, 4, 3]} intensity={2.2} />
      <directionalLight position={[-3, 1.5, -1]} intensity={0.6} color="#cfe3ff" />
      <group ref={model}>
        <PetModel species={species} cosmetics={cosmetics} still />
      </group>
    </>
  );
}

async function renderPortrait(species: string, cosmetics: PetCosmetics | undefined, key: string) {
  if (!root) {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    root = createRoot(canvas);
    await root.configure({
      gl: { alpha: true, antialias: true, preserveDrawingBuffer: true },
      size: { width: SIZE, height: SIZE, top: 0, left: 0 },
      dpr: 1,
      frameloop: "never",
    });
  }
  const target = root;
  return new Promise<string>((resolve) => {
    target.render(<Snap key={key} species={species} cosmetics={cosmetics} onDone={resolve} />);
  });
}

function requestPortrait(species: string, cosmetics?: PetCosmetics) {
  const key = keyOf(species, cosmetics);
  const known = pending.get(key);
  if (known) return known;
  const job = queue.then(() => renderPortrait(species, cosmetics, key));
  queue = job.catch(() => undefined);
  const result = job.then((url) => {
    cache.set(key, url);
    return url;
  });
  result.catch(() => pending.delete(key));
  pending.set(key, result);
  return result;
}

export function usePetPortrait(species: string, cosmetics?: PetCosmetics) {
  const key = keyOf(species, cosmetics);
  const [loaded, setLoaded] = useState<{ key: string; url: string } | null>(null);
  const cached = cache.get(key);

  useEffect(() => {
    if (cached) return;
    let live = true;
    requestPortrait(species, cosmetics).then(
      (url) => live && setLoaded({ key, url }),
      () => undefined,
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key covers cosmetics contents
  }, [key, cached, species]);

  return cached ?? (loaded?.key === key ? loaded.url : null);
}
