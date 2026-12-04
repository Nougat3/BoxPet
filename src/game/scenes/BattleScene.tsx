"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Side } from "@/core/battle";
import { CONTENT, getArea } from "@/core/content";
import { TYPE_LABEL } from "@/core/stats";
import { CAMERA_OFFSET } from "../CameraRig";
import { DecorModel } from "../models/decor";
import { PALETTE, Toy } from "../models/materials";
import { PetModel } from "../models/pet";
import { TrainerModel } from "../models/trainer";
import { useGameStore, type BattleAnim } from "../store";
import { AREA_THEMES } from "./AreaScene";

const POS: Record<Side, THREE.Vector3> = {
  player: new THREE.Vector3(-0.6, 0, 1.9),
  foe: new THREE.Vector3(0.6, 0, -1.9),
};
const ROT: Record<Side, number> = { player: 2.2, foe: -0.15 };
const LOOK_AT = new THREE.Vector3(0.9, 0, 0.9);

export function BattleScene() {
  const areaId = useGameStore((s) => s.currentArea);
  const trainerId = useGameStore((s) => s.battle?.trainerId);
  const trainer = useGameStore((s) => s.trainer);
  const theme = AREA_THEMES[getArea(areaId)?.theme ?? "leaf"];
  const foeTrainer = trainerId ? CONTENT.trainers[trainerId] : undefined;
  return (
    <>
      <BattleCamera />
      <Arena colorA={theme.a} colorB={theme.tall} ring={theme.accent} base={theme.base} />
      <Actor side="player" />
      <Actor side="foe" />
      <Projectile />
      <Capsule />
      {foeTrainer && (
        <group position={[2.6, 0, -3.2]} rotation={[0, -0.4, 0]} scale={1.1}>
          <TrainerModel look={foeTrainer.look} outfit={foeTrainer.outfit} />
        </group>
      )}
      {trainer && (
        <group position={[-2.8, 0, 2.2]} rotation={[0, 1.9, 0]}>
          <TrainerModel look={trainer.look} outfit={trainer.outfit} />
        </group>
      )}
    </>
  );
}

function BattleCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera;
    camera.position.copy(LOOK_AT).add(CAMERA_OFFSET);
    camera.lookAt(LOOK_AT);
    ortho.zoom = Math.max(40, Math.min(size.width / 9.5, size.height / 9));
    ortho.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, size]);
  return null;
}

function Arena({ colorA, colorB, ring, base }: { colorA: string; colorB: string; ring: string; base: string }) {
  const decor = useMemo(() => {
    const out: { type: "pine" | "tree_round" | "bush" | "rock" | "mushroom"; pos: [number, number, number] }[] = [];
    const types = ["pine", "tree_round", "bush", "pine", "rock", "tree_round", "mushroom"] as const;
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      const r = 6.2 + (i % 3) * 0.8;
      out.push({ type: types[i % types.length], pos: [Math.cos(a) * r, 0, Math.sin(a) * r] });
    }
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <cylinderGeometry args={[30, 30, 1, 48]} />
        <meshStandardMaterial color={colorA} roughness={1} />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.1, 48]} />
        <meshStandardMaterial color={base} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[4.3, 4.3, 0.06, 48]} />
        <meshStandardMaterial color={colorB} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.6, 3.85, 48]} />
        <meshBasicMaterial color={ring} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <planeGeometry args={[0.12, 7.4]} />
        <meshBasicMaterial color={PALETTE.white} transparent opacity={0.6} />
      </mesh>
      {(["player", "foe"] as const).map((side) => (
        <mesh key={side} position={[POS[side].x, 0.07, POS[side].z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.85, 1, 32]} />
          <meshBasicMaterial color={PALETTE.white} transparent opacity={0.8} />
        </mesh>
      ))}
      {decor.map((d, i) => (
        <group key={i} position={d.pos}>
          <DecorModel type={d.type} seed={i * 7} />
        </group>
      ))}
    </group>
  );
}

type Timeline = { kind: BattleAnim["event"]["t"]; start: number; data: BattleAnim["event"] };

function Actor({ side }: { side: Side }) {
  const battle = useGameStore((s) => s.battle);
  const index = battle?.view.active[side] ?? -1;
  const pet = index >= 0 ? (side === "player" ? battle!.state.player.team[index] : battle!.state.foe.team[index]) : undefined;
  const owned = useGameStore((s) => (side === "player" && pet ? s.pets.find((p) => p.uid === pet.uid) : undefined));
  const root = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const aura = useRef<THREE.Mesh>(null);
  const tl = useRef<Timeline | null>(null);
  const lastNonce = useRef(0);
  const down = useRef(false);
  const hidden = useRef(false);
  const pushFx = useGameStore((s) => s.pushFx);

  useEffect(() => {
    down.current = false;
    hidden.current = false;
  }, [index]);

  useFrame(({ clock }) => {
    const anim = useGameStore.getState().battle?.anim;
    const t = clock.elapsedTime;
    if (anim && anim.nonce !== lastNonce.current) {
      lastNonce.current = anim.nonce;
      const e = anim.event;
      const mine = "side" in e && e.side === side;
      const relevant =
        mine ||
        (e.t === "capsule" && side === "foe") ||
        (e.t === "item" && side === "player");
      if (relevant) {
        tl.current = { kind: e.t, start: t, data: e };
        const head: [number, number, number] = [POS[side].x, 2.2, POS[side].z];
        if (e.t === "hit") {
          pushFx("text", head, `-${e.amount}`);
          if (e.eff === "super") pushFx("sparkle", [POS[side].x, 1, POS[side].z]);
        }
        if (e.t === "heal" || e.t === "item") pushFx("sparkle", [POS[side].x, 1, POS[side].z]);
        if (e.t === "stat") pushFx("text", head, e.delta > 0 ? "⬆️" : "⬇️");
        if (e.t === "tired") down.current = true;
        if (e.t === "enter") {
          down.current = false;
          hidden.current = false;
          pushFx("dust", [POS[side].x, 0.2, POS[side].z]);
        }
        if (e.t === "capsule") hidden.current = true;
      }
    }
    const g = root.current;
    const inn = inner.current;
    if (!g || !inn) return;
    let ox = 0;
    let oy = 0;
    let oz = 0;
    let rz = 0;
    let spin = 0;
    let scale = 1;
    let auraOn = 0;
    const cur = tl.current;
    const dir = side === "player" ? new THREE.Vector3(0.3, 0, -1) : new THREE.Vector3(-0.3, 0, 1);
    if (cur) {
      const k = t - cur.start;
      switch (cur.kind) {
        case "move": {
          const move = cur.data.t === "move" ? CONTENT.moves[cur.data.move] : undefined;
          if (move?.category === "support") {
            auraOn = Math.max(0, 1 - k / 0.7);
            oy = Math.sin(Math.min(1, k / 0.4) * Math.PI) * 0.4;
          } else {
            const p = Math.min(1, k / 0.35);
            const lunge = Math.sin(p * Math.PI) * 0.9;
            ox = dir.x * lunge;
            oz = dir.z * lunge;
            if (move?.category === "super") {
              spin = Math.min(1, k / 0.6) * Math.PI * 2;
              oy = Math.sin(Math.min(1, k / 0.6) * Math.PI) * 0.8;
              auraOn = Math.max(0, 1 - k / 1);
            }
          }
          break;
        }
        case "hit": {
          if (k < 0.45) {
            ox = Math.sin(k * 60) * 0.12 * (1 - k / 0.45);
            ox -= dir.x * 0.3 * (1 - k / 0.45);
            oz = -dir.z * 0.3 * (1 - k / 0.45);
          }
          break;
        }
        case "heal":
        case "item":
        case "stat":
          auraOn = Math.max(0, 1 - k / 0.8);
          oy = Math.abs(Math.sin(k * 10)) * 0.2 * Math.max(0, 1 - k / 0.6);
          break;
        case "endure":
          auraOn = Math.max(0, 1 - k / 1);
          break;
        case "enter":
          scale = Math.min(1, k / 0.35);
          scale = scale < 1 ? scale * (1.2 - 0.2 * scale) : 1;
          break;
        default:
          break;
      }
    }
    if (down.current) {
      const k = cur && cur.kind === "tired" ? Math.min(1, (t - cur.start) / 0.5) : 1;
      rz = (side === "player" ? 1 : -1) * k * (Math.PI / 2.2);
      scale *= 1 - k * 0.15;
    }
    if (hidden.current) {
      const k = cur && cur.kind === "capsule" ? Math.min(1, Math.max(0, (t - cur.start - 0.55) / 0.25)) : 1;
      scale *= 1 - k;
      const data = cur?.data;
      if (data && data.t === "capsule" && !data.caught) {
        const back = 0.7 + data.shakes * 0.75 + 0.1;
        const kk = Math.min(1, Math.max(0, (t - cur!.start - back) / 0.3));
        scale = (1 - k) + kk;
        if (kk >= 1) hidden.current = false;
      }
    }
    const idle = Math.sin(t * 2.4 + (side === "player" ? 0 : 1.5)) * 0.04;
    g.position.set(POS[side].x + ox, oy + (down.current ? 0 : idle), POS[side].z + oz);
    inn.rotation.set(0, ROT[side] + spin, rz);
    inn.scale.setScalar(Math.max(0.001, scale));
    if (aura.current) {
      const m = aura.current.material as THREE.MeshBasicMaterial;
      m.opacity = auraOn * 0.6;
      aura.current.scale.setScalar(1 + (1 - auraOn) * 0.8);
    }
  });

  if (!pet) return null;
  const color = TYPE_LABEL[pet.type].color;
  const hp = battle!.view.hp[side][index] ?? pet.hp;
  const outcome = battle!.state.outcome;
  const won = side === "player" ? outcome === "won" || outcome === "caught" : outcome === "tired";
  const expression = hp <= 0 ? "dizzy" : !battle!.busy && won ? "happy" : "open";
  return (
    <group ref={root} position={POS[side]}>
      <group ref={inner}>
        <group scale={side === "player" ? 1.45 : 1.35}>
          <PetModel species={pet.species} cosmetics={owned?.cosmetics} glow={0.4} expression={expression} />
        </group>
      </group>
      <mesh ref={aura} position={[0, 0.9, 0]}>
        <sphereGeometry args={[1.1, 20, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.7, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.2} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Projectile() {
  const ref = useRef<THREE.Group>(null);
  const tl = useRef<{ start: number; from: Side; color: string; big: boolean } | null>(null);
  const lastNonce = useRef(0);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const anim = useGameStore.getState().battle?.anim;
    const t = clock.elapsedTime;
    if (anim && anim.nonce !== lastNonce.current) {
      lastNonce.current = anim.nonce;
      const e = anim.event;
      if (e.t === "move") {
        const move = CONTENT.moves[e.move];
        if (move.category !== "support") {
          tl.current = { start: t, from: e.side, color: TYPE_LABEL[move.type].color, big: move.category === "super" };
          matRef.current?.color.set(tl.current.color);
          matRef.current?.emissive.set(tl.current.color);
        }
      }
    }
    const g = ref.current;
    if (!g) return;
    const cur = tl.current;
    if (!cur) {
      g.visible = false;
      return;
    }
    const k = (t - cur.start - 0.15) / (cur.big ? 0.55 : 0.4);
    if (k < 0 || k > 1) {
      g.visible = false;
      if (k > 1) tl.current = null;
      return;
    }
    g.visible = true;
    const a = POS[cur.from];
    const b = POS[cur.from === "player" ? "foe" : "player"];
    g.position.set(a.x + (b.x - a.x) * k, 1 + Math.sin(k * Math.PI) * 1.2, a.z + (b.z - a.z) * k);
    g.rotation.y = t * 10;
    g.scale.setScalar(cur.big ? 1.8 : 1);
  });
  return (
    <group ref={ref} visible={false}>
      <mesh>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial ref={matRef} emissiveIntensity={1.2} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.57) * 0.32, 0, Math.sin(i * 1.57) * 0.32]}>
          <octahedronGeometry args={[0.07]} />
          <meshStandardMaterial color={PALETTE.white} emissive={PALETTE.white} emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Capsule() {
  const ref = useRef<THREE.Group>(null);
  const tl = useRef<{ start: number; shakes: number; caught: boolean } | null>(null);
  const lastNonce = useRef(0);
  const pushFx = useGameStore((s) => s.pushFx);
  const burst = useRef(false);
  useFrame(({ clock }) => {
    const anim = useGameStore.getState().battle?.anim;
    const t = clock.elapsedTime;
    if (anim && anim.nonce !== lastNonce.current) {
      lastNonce.current = anim.nonce;
      const e = anim.event;
      if (e.t === "capsule") {
        tl.current = { start: t, shakes: e.shakes, caught: e.caught };
        burst.current = false;
      } else if (e.t === "enter" || e.t === "move") {
        tl.current = null;
      }
    }
    const g = ref.current;
    if (!g) return;
    const cur = tl.current;
    if (!cur) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const k = t - cur.start;
    const from = new THREE.Vector3(-2.2, 1.6, 2.6);
    const to = POS.foe;
    if (k < 0.55) {
      const p = k / 0.55;
      g.position.set(from.x + (to.x - from.x) * p, from.y + Math.sin(p * Math.PI) * 2 + (0.35 - from.y) * p, from.z + (to.z - from.z) * p);
      g.rotation.set(p * 10, 0, p * 6);
      return;
    }
    g.position.set(to.x, 0.35, to.z);
    const shakeT = k - 0.8;
    const shakeIndex = Math.floor(shakeT / 0.75);
    if (shakeT > 0 && shakeIndex < cur.shakes) {
      const local = (shakeT % 0.75) / 0.75;
      g.rotation.set(0, 0, Math.sin(local * Math.PI * 2) * 0.5 * (local < 0.6 ? 1 : 0));
    } else {
      g.rotation.set(0, 0, 0);
    }
    const done = 0.8 + cur.shakes * 0.75;
    if (k > done && !burst.current) {
      burst.current = true;
      if (cur.caught) {
        pushFx("confetti", [to.x, 0.8, to.z]);
        pushFx("sparkle", [to.x, 0.6, to.z]);
      } else {
        pushFx("dust", [to.x, 0.3, to.z]);
      }
    }
    if (!cur.caught && k > done + 0.1) g.visible = false;
  });
  return (
    <group ref={ref} visible={false}>
      <mesh>
        <sphereGeometry args={[0.32, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toy color={PALETTE.coral} />
      </mesh>
      <mesh rotation={[Math.PI, 0, 0]}>
        <sphereGeometry args={[0.32, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toy color={PALETTE.white} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.035, 8, 24]} />
        <Toy color={PALETTE.ink} />
      </mesh>
      <RoundedBox args={[0.14, 0.14, 0.06]} radius={0.03} position={[0, 0, 0.32]}>
        <Toy color={PALETTE.white} emissive={PALETTE.teal} emissiveIntensity={0.5} />
      </RoundedBox>
    </group>
  );
}
