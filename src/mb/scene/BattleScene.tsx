"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useShallow } from "zustand/react/shallow";
import { Rng } from "@/core/rng";
import { PALETTE, Toy } from "@/game/models/materials";
import { Shadow } from "@/game/world/PlayerWalker";
import type { Side } from "../core/battle";
import { TYPE_INFO } from "../core/elements";
import { useMb } from "../store";
import { Sky } from "./environment";
import { MbEffects } from "./fx";
import { MbPet } from "./models";
import { pixelMap } from "./terrain";

const POS: Record<Side, [number, number, number]> = { player: [-1.9, 0, 1.2], foe: [1.9, 0, -1.2] };

function BattleCamera() {
  const { camera } = useThree();
  const shake = useRef(0);
  const nonce = useMb((s) => s.battle?.anim?.nonce);
  const ev = useMb((s) => s.battle?.anim?.event);
  useEffect(() => {
    if (ev?.t === "hit" && ev.eff === "super") shake.current = 0.35;
  }, [nonce, ev]);
  useFrame((_, d) => {
    shake.current = Math.max(0, shake.current - d);
    const s = shake.current * 0.5;
    camera.position.set(-4.2 + (Math.random() - 0.5) * s, 4.4 + (Math.random() - 0.5) * s, 7.6);
    camera.lookAt(0.3, 0.6, 0);
  });
  return null;
}

function Arena({ color }: { color: string }) {
  const map = useMemo(() => pixelMap(), []);
  const deco = useMemo(() => {
    const rng = new Rng(3);
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 + rng.next() * 0.2;
      const r = 8 + rng.next() * 4;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r - 2, h: 1 + rng.next() * 1.5, s: 1.2 + rng.next() * 0.8, pink: rng.next() < 0.2 };
    });
  }, []);
  return (
    <group>
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[40, 1, 40]} />
        <meshStandardMaterial color="#7DCB5A" map={map} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[3.6, 3.9, 48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      {(["player", "foe"] as Side[]).map((side) => (
        <mesh key={side} position={[POS[side][0], 0.06, POS[side][2]]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.12, 6]} />
          <Toy color={side === "player" ? "#E8C88E" : "#D9F0C8"} />
        </mesh>
      ))}
      {deco.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow>
            <boxGeometry args={[0.35, t.h, 0.35]} />
            <Toy color={PALETTE.wood} />
          </mesh>
          <mesh position={[0, t.h + t.s / 2 - 0.1, 0]} castShadow>
            <boxGeometry args={[t.s, t.s, t.s]} />
            <meshStandardMaterial color={t.pink ? "#F29BB8" : "#5FC255"} map={map} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Fighter({ side }: { side: Side }) {
  const { species, tired, index } = useMb(
    useShallow((s) => {
      const b = s.battle;
      const i = b?.view.active[side] ?? -1;
      const f = b && i >= 0 ? b.state[side][i] : undefined;
      return { species: f?.species, tired: side === "foe" && b ? b.state.foeTired && b.view.hp.foe[i] <= 0 : false, index: i };
    }),
  );
  const ref = useRef<THREE.Group>(null);
  const flash = useRef(0);
  const lunge = useRef(0);
  const captured = useRef(0);
  const enter = useRef(0);
  const anim = useMb((s) => s.battle?.anim);
  useEffect(() => {
    enter.current = 0;
  }, [index]);
  useEffect(() => {
    if (!anim) return;
    const e = anim.event;
    if (e.t === "move" && e.side === side) lunge.current = 1;
    if (e.t === "hit" && e.side === side) flash.current = 1;
    if (e.t === "throw" && side === "foe") captured.current = 0.0001;
  }, [anim, side]);
  useFrame(({ clock }, d) => {
    const g = ref.current;
    if (!g) return;
    enter.current = Math.min(1, enter.current + d * 3);
    lunge.current = Math.max(0, lunge.current - d * 2.4);
    flash.current = Math.max(0, flash.current - d * 2.5);
    const dir = side === "player" ? 1 : -1;
    const l = Math.sin(lunge.current * Math.PI) * 0.9;
    const shakeX = flash.current > 0 ? Math.sin(clock.elapsedTime * 60) * 0.12 * flash.current : 0;
    g.position.set(POS[side][0] + dir * l + shakeX, 0.12 + Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.05, POS[side][2] - dir * l * 0.6);
    let scale = (side === "player" ? 1.25 : 1.35) * (0.4 + 0.6 * enter.current);
    const b = useMb.getState().battle;
    const ev = b?.anim?.event;
    if (side === "foe" && ev?.t === "throw" && b?.anim) {
      const t = (Date.now() - b.anim.nonce) / 1000;
      if (t > 0.6 && (ev.caught || t < 1.4 + ev.wobbles * 0.25)) scale *= Math.max(0, 1 - (t - 0.6) * 3);
    }
    g.scale.setScalar(scale);
    g.rotation.y = side === "player" ? 0.9 : -2.3;
  });
  if (!species) return null;
  return (
    <group ref={ref}>
      <MbPet species={species} expression={tired ? "dizzy" : "open"} />
      <Shadow r={0.42} />
    </group>
  );
}

function ThrowCube() {
  const anim = useMb((s) => s.battle?.anim);
  const ref = useRef<THREE.Group>(null);
  const ev = anim?.event;
  useFrame(() => {
    const g = ref.current;
    if (!g || !anim || ev?.t !== "throw") return;
    const t = (Date.now() - anim.nonce) / 1000;
    const from = new THREE.Vector3(-3, 1.6, 2.4);
    const to = new THREE.Vector3(POS.foe[0], 0.35, POS.foe[2]);
    if (t < 0.6) {
      const k = t / 0.6;
      g.position.lerpVectors(from, to, k);
      g.position.y += Math.sin(k * Math.PI) * 2.2;
      g.rotation.set(k * 8, k * 6, 0);
      g.visible = true;
    } else {
      g.position.copy(to);
      const wt = t - 0.8;
      const wobbleEnd = ev.wobbles * 0.45;
      if (wt > 0 && wt < wobbleEnd) g.rotation.set(0, 0, Math.sin(wt * 14) * 0.35);
      else g.rotation.set(0, 0, 0);
      g.visible = ev.caught || wt < wobbleEnd + 0.1;
      g.scale.setScalar(ev.caught && wt > wobbleEnd ? 1.15 : 1);
    }
  });
  if (ev?.t !== "throw") return null;
  return (
    <group ref={ref} position={[-3, 1.6, 2.4]}>
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#FFD84D" emissive="#FFC93C" emissiveIntensity={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.26]}>
        <boxGeometry args={[0.2, 0.2, 0.02]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function BattleFx() {
  const anim = useMb((s) => s.battle?.anim);
  const push = useMb((s) => s.pushFx);
  useEffect(() => {
    if (!anim) return;
    const e = anim.event;
    const at = (side: Side, y = 1.2): [number, number, number] => [POS[side][0], y, POS[side][2]];
    switch (e.t) {
      case "hit":
        push("dust", at(e.side, 0.3));
        if (e.eff === "super") push("sparkle", at(e.side));
        break;
      case "heal":
      case "buff":
        push("sparkle", at(e.side));
        break;
      case "treat":
        push("hearts", at("foe"));
        break;
      case "throw":
        if (e.caught) window.setTimeout(() => push("confetti", at("foe", 1)), 1800);
        else window.setTimeout(() => push("dust", at("foe", 0.4)), 1500);
        break;
      case "enter":
      case "move":
      case "tired":
      case "end":
        break;
      default: {
        const _exhaustive: never = e;
        return _exhaustive;
      }
    }
  }, [anim, push]);
  return null;
}

export function BattleScene() {
  const color = useMb((s) => {
    const b = s.battle;
    const f = b && b.view.active.foe >= 0 ? b.state.foe[b.view.active.foe] : undefined;
    return f ? TYPE_INFO[f.type].color : PALETTE.leaf;
  });
  return (
    <>
      <Sky />
      <hemisphereLight args={["#DFF3FF", "#9BC97A", 1]} />
      <directionalLight position={[6, 10, 6]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />
      <BattleCamera />
      <Arena color={color} />
      <Fighter side="player" />
      <Fighter side="foe" />
      <ThrowCube />
      <BattleFx />
      <MbEffects />
    </>
  );
}
