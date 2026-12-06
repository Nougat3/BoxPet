"use client";

import { useFrame } from "@react-three/fiber";
import { memo, useMemo, useRef } from "react";
import type { Group } from "three";
import { useShallow } from "zustand/react/shallow";
import type { TrainerLook, TrainerOutfit } from "@/core/types";
import { TrainerModel } from "@/game/models/trainer";
import { Exclaim, SpeechDot } from "@/game/world/props";
import { dampAngle, Shadow } from "@/game/world/PlayerWalker";
import { PARTS, WORLD } from "../core/content";
import { canStep, findPath, neighbors, surfaceAt, walkable } from "../core/nav";
import type { Pet, Tile } from "../core/types";
import { inRect, kindAt, type NpcDef } from "../core/world";
import { camBasis, joy, player, tileOf, wildPos } from "../input";
import { HALF, navOf, useMb, type Interact, type WildOnMap } from "../store";
import { Avatar, MbPet, type Motion } from "./models";

const SPEED = 3.4;
const trail: { x: number; y: number; h: number }[] = [];
const TRAIL_STEP = 0.18;
const FOLLOW_GAP = 5;

function hopFor(id: string, now: number) {
  const b = useMb.getState().bounce;
  if (!b || b.id !== id) return 0;
  const t = (now - b.nonce) / 1000;
  return t < 0.6 ? Math.sin((t / 0.6) * Math.PI) * 0.6 : 0;
}

export function PlayerActor() {
  const avatar = useMb((s) => s.avatar);
  const ref = useRef<Group>(null);
  const motion = useRef<Motion>({ phase: 0 }).current;
  const path = useRef<Tile[]>([]);
  const action = useRef<Interact | undefined>(undefined);
  const lastGoal = useRef(0);
  const heading = useRef(0);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useMb.getState();
    const nav = navOf(s.parts);

    if (s.goal && s.goal.nonce !== lastGoal.current) {
      lastGoal.current = s.goal.nonce;
      const from = tileOf(player);
      const to = s.goal.tile;
      const adjacent = !walkable(nav, to) || (s.goal.action !== undefined && s.goal.action.t !== "site");
      const p = findPath(nav, from, to, adjacent);
      if (!p) {
        const near = Math.hypot(to.x + 0.5 - player.x, to.y + 0.5 - player.y) < 2;
        if (s.goal.action && near) s.interact(s.goal.action);
        else {
          s.toastMsg("Sinne ei pääse vielä. Ehkä silta tai portaat auttaisivat?");
          s.clearGoal();
        }
        path.current = [];
      } else {
        path.current = p.slice(1);
        action.current = s.goal.action;
        if (path.current.length === 0 && action.current) s.interact(action.current);
      }
    }
    if (!s.goal) {
      path.current = [];
      action.current = undefined;
    }

    const canMove = s.mode === "play" && s.view === "world" && !s.modal;
    let moved = 0;
    let dirX = 0;
    let dirY = 0;
    const jl = Math.hypot(joy.x, joy.y);
    if (canMove && joy.active && jl > 0.15) {
      const rx = -camBasis.fz;
      const rz = camBasis.fx;
      dirX = rx * joy.x - camBasis.fx * joy.y;
      dirY = rz * joy.x - camBasis.fz * joy.y;
      const len = Math.hypot(dirX, dirY) || 1;
      dirX /= len;
      dirY /= len;
      const stepLen = SPEED * Math.min(1, jl) * dt;
      const [nx, ny] = slideNav(nav, dirX * stepLen, dirY * stepLen);
      moved = Math.hypot(nx - player.x, ny - player.y);
      player.x = nx;
      player.y = ny;
    } else if (canMove && path.current.length > 0) {
      const n = path.current[0];
      const dx = n.x + 0.5 - player.x;
      const dy = n.y + 0.5 - player.y;
      const d = Math.hypot(dx, dy);
      const stepLen = Math.min(SPEED * dt, d);
      if (d > 0.001) {
        dirX = dx / d;
        dirY = dy / d;
        player.x += dirX * stepLen;
        player.y += dirY * stepLen;
        moved = stepLen;
      }
      if (d - stepLen < 0.02) {
        path.current.shift();
        if (path.current.length === 0) {
          const a = action.current;
          action.current = undefined;
          if (a) s.interact(a);
          else s.clearGoal();
        }
      }
    }

    player.moving = moved > 0.0005;
    const ground = surfaceAt(nav, player.x, player.y);
    player.h += (ground - player.h) * (1 - Math.exp(-dt * 22));
    if (player.moving) {
      motion.phase += moved * 6.5;
      heading.current = Math.atan2(dirX, dirY);
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(last.x - player.x, last.y - player.y) > TRAIL_STEP) {
        trail.push({ x: player.x, y: player.y, h: player.h });
        if (trail.length > 60) trail.shift();
      }
    } else {
      motion.phase += (Math.round(motion.phase / Math.PI) * Math.PI - motion.phase) * Math.min(1, dt * 10);
    }
    player.heading = dampAngle(player.heading, heading.current, 12, dt);

    const g = ref.current;
    if (g) {
      g.position.set(player.x - HALF, player.h + Math.abs(Math.sin(motion.phase)) * 0.06, player.y - HALF);
      g.rotation.y = player.heading;
    }

    if (!canMove) return;
    WORLD.cubeSpots.forEach((t, i) => {
      if (s.collectedCubes[i] !== undefined) return;
      if (Math.hypot(t.x + 0.5 - player.x, t.y + 0.5 - player.y) < 0.6) s.collectCube(i);
    });
    for (const [id, p] of wildPos) {
      if (Math.hypot(p.x - player.x, p.y - player.y) < 0.7) {
        s.startWild(id);
        break;
      }
    }
  });

  if (!avatar) return null;
  return (
    <group ref={ref}>
      <Avatar look={avatar} motion={motion} />
      <Shadow r={0.38} />
    </group>
  );
}

function slideNav(nav: ReturnType<typeof navOf>, dx: number, dy: number): [number, number] {
  let x = player.x;
  let y = player.y;
  const R = 0.26;
  const free = (px: number, py: number) => {
    const a = { x: Math.floor(x), y: Math.floor(y) };
    const b = { x: Math.floor(px), y: Math.floor(py) };
    if (a.x === b.x && a.y === b.y) return true;
    return canStep(nav, a, b);
  };
  if (dx !== 0 && free(x + dx + Math.sign(dx) * R, y)) x += dx;
  if (dy !== 0 && free(x, y + dy + Math.sign(dy) * R)) y += dy;
  return [x, y];
}

function usePet(uid: string) {
  return useMb((s) => s.pets.find((p) => p.uid === uid));
}

const Follower = memo(function Follower({ uid, index }: { uid: string; index: number }) {
  const pet = usePet(uid);
  const ref = useRef<Group>(null);
  const pos = useRef({ x: player.x - 0.6 * (index + 1), y: player.y + 0.4, h: player.h, phase: 0, heading: 0 });
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = pos.current;
    const ti = trail.length - 1 - (index + 1) * FOLLOW_GAP;
    const target = ti >= 0 ? trail[ti] : { x: player.x - 0.7 * (index + 1), y: player.y + 0.5, h: player.h };
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      p.x = target.x;
      p.y = target.y;
    } else if (d > 0.05) {
      const step = Math.min(d, (SPEED + Math.max(0, d - 1) * 2) * dt);
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      p.phase += step * 7;
      p.heading = dampAngle(p.heading, Math.atan2(dx, dy), 10, dt);
    }
    p.h += (target.h - p.h) * (1 - Math.exp(-dt * 12));
    const g = ref.current;
    if (!g) return;
    const hop = Math.abs(Math.sin(p.phase)) * 0.14 + hopFor(uid, Date.now());
    g.position.set(p.x - HALF, p.h + hop, p.y - HALF);
    g.rotation.y = p.heading;
    g.userData.tile = { x: Math.floor(p.x), y: Math.floor(p.y) };
    g.scale.setScalar(0.85 + Math.sin(clock.elapsedTime * 3 + index) * 0.01);
  });
  if (!pet) return null;
  return (
    <group ref={ref} userData={{ interact: { t: "pet", uid } satisfies Interact, tile: tileOf(player) }}>
      <MbPet species={pet.species} cosmetics={pet.cosmetics} />
      <Shadow r={0.32} />
    </group>
  );
});

export function Followers() {
  const team = useMb(useShallow((s) => s.team));
  const view = useMb((s) => s.view);
  if (view !== "world") return null;
  return (
    <>
      {team.map((uid, i) => (
        <Follower key={uid} uid={uid} index={i} />
      ))}
    </>
  );
}

function plotTiles(nav: ReturnType<typeof navOf>) {
  const P = WORLD.plot;
  const out: Tile[] = [];
  for (let y = P.y; y < P.y + P.h; y += 1) for (let x = P.x; x < P.x + P.w; x += 1) if (walkable(nav, { x, y })) out.push({ x, y });
  return out;
}

const HomePet = memo(function HomePet({ pet, nest }: { pet: Pet; nest: Tile & { level: number } | null }) {
  const ref = useRef<Group>(null);
  const st = useRef<{ x: number; y: number; h: number; path: Tile[]; wait: number; phase: number; heading: number } | null>(null);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useMb.getState();
    const nav = navOf(s.parts);
    if (!st.current) {
      const tiles = plotTiles(nav);
      const t = tiles[Math.floor(Math.random() * tiles.length)] ?? WORLD.spawn;
      st.current = { x: t.x + 0.5, y: t.y + 0.5, h: surfaceAt(nav, t.x + 0.5, t.y + 0.5), path: [], wait: Math.random() * 3, phase: 0, heading: 0 };
    }
    const p = st.current;
    const g = ref.current;
    if (!g) return;
    if (nest) {
      g.position.set(nest.x + 0.5 - HALF, nest.level + 0.12, nest.y + 0.5 - HALF);
      g.rotation.y = 0;
      g.userData.tile = { x: nest.x, y: nest.y };
      return;
    }
    if (p.path.length === 0) {
      p.wait -= dt;
      if (p.wait <= 0) {
        const here = tileOf(p);
        const cands: Tile[] = [];
        for (let dy = -3; dy <= 3; dy += 1)
          for (let dx = -3; dx <= 3; dx += 1) {
            const t = { x: here.x + dx, y: here.y + dy };
            if (inRect(WORLD.plot, t.x, t.y) && walkable(nav, t)) cands.push(t);
          }
        const goal = cands[Math.floor(Math.random() * cands.length)];
        const route = goal ? findPath(nav, here, goal, false, 300) : null;
        p.path = route ? route.slice(1) : [];
        p.wait = 2 + Math.random() * 4;
      }
    } else {
      const n = p.path[0];
      const dx = n.x + 0.5 - p.x;
      const dy = n.y + 0.5 - p.y;
      const d = Math.hypot(dx, dy);
      const step = Math.min(d, 1.2 * dt);
      if (d > 0.001) {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
        p.phase += step * 8;
        p.heading = dampAngle(p.heading, Math.atan2(dx, dy), 8, dt);
      }
      if (d - step < 0.02) p.path.shift();
      if (!walkable(nav, tileOf(p))) p.path = [];
    }
    p.h += (surfaceAt(nav, p.x, p.y) - p.h) * (1 - Math.exp(-dt * 12));
    const hop = Math.abs(Math.sin(p.phase)) * 0.12 + hopFor(pet.uid, Date.now());
    g.position.set(p.x - HALF, p.h + hop, p.y - HALF);
    g.rotation.y = p.heading;
    g.userData.tile = tileOf(p);
  });
  return (
    <group ref={ref} scale={0.8} userData={{ interact: { t: "pet", uid: pet.uid } satisfies Interact, tile: WORLD.spawn }}>
      <MbPet species={pet.species} cosmetics={pet.cosmetics} expression={nest ? "sleepy" : "open"} />
      {!nest && <Shadow r={0.3} />}
    </group>
  );
});

export function HomePets() {
  const { pets, team, nests, parts } = useMb(useShallow((s) => ({ pets: s.pets, team: s.team, nests: s.nests, parts: s.parts })));
  const home = useMemo(() => {
    const nestOf = new Map(Object.entries(nests).map(([partUid, petUid]) => [petUid, partUid]));
    return pets
      .filter((p) => !team.includes(p.uid))
      .slice(0, 10)
      .map((p) => {
        const row = parts.find((r) => r.uid === nestOf.get(p.uid));
        return { pet: p, nest: row && PARTS[row.part].building === "nest" ? { x: row.x, y: row.y, level: row.level } : null };
      });
  }, [pets, team, nests, parts]);
  return (
    <>
      {home.map(({ pet, nest }) => (
        <HomePet key={pet.uid} pet={pet} nest={nest} />
      ))}
    </>
  );
}

const WildPet = memo(function WildPet({ wild }: { wild: WildOnMap }) {
  const ref = useRef<Group>(null);
  const firstWild = useMb((s) => s.ftue === "wild");
  const st = useRef({ x: wild.home.x + 0.5, y: wild.home.y + 0.5, h: 0, tx: wild.home.x + 0.5, ty: wild.home.y + 0.5, wait: Math.random() * 2, phase: 0, heading: 0 });
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const nav = navOf(useMb.getState().parts);
    const p = st.current;
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.05) {
      p.wait -= dt;
      if (p.wait <= 0) {
        const here = tileOf(p);
        const opts = neighbors(here).filter(
          (t) => Math.abs(t.x - wild.home.x) <= 2 && Math.abs(t.y - wild.home.y) <= 2 && canStep(nav, here, t) && (wild.zone === "tontti" || kindAt(WORLD, t.x, t.y) !== "path"),
        );
        const t = opts[Math.floor(Math.random() * opts.length)];
        if (t) {
          p.tx = t.x + 0.5;
          p.ty = t.y + 0.5;
        }
        p.wait = 1 + Math.random() * 2.5;
      }
    } else {
      const step = Math.min(d, 1.1 * dt);
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      p.phase += step * 9;
      p.heading = dampAngle(p.heading, Math.atan2(dx, dy), 8, dt);
    }
    p.h += (surfaceAt(nav, p.x, p.y) - p.h) * (1 - Math.exp(-dt * 12));
    wildPos.set(wild.id, { x: p.x, y: p.y });
    const g = ref.current;
    if (!g) return;
    g.position.set(p.x - HALF, p.h + Math.abs(Math.sin(p.phase)) * 0.14, p.y - HALF);
    g.rotation.y = p.heading + Math.sin(clock.elapsedTime * 2 + wild.home.x) * 0.15;
    g.userData.tile = tileOf(p);
  });
  return (
    <group ref={ref} scale={0.8} userData={{ interact: { t: "wild", id: wild.id } satisfies Interact, tile: wild.home }}>
      <MbPet species={wild.species} glow={0.25} />
      <Shadow r={0.3} />
      {(wild.zone === "tontti" || firstWild) && <Exclaim />}
    </group>
  );
});

export function WildPets() {
  const wilds = useMb((s) => s.wilds);
  const ids = useMemo(() => new Set(wilds.map((w) => w.id)), [wilds]);
  for (const id of [...wildPos.keys()]) if (!ids.has(id)) wildPos.delete(id);
  return (
    <>
      {wilds.map((w) => (
        <WildPet key={w.id} wild={w} />
      ))}
    </>
  );
}

const NPC_LOOK: Record<string, { look: TrainerLook; outfit: TrainerOutfit }> = {
  mummo: { look: { skin: "#F6D2B5", hair: "bun", hairColor: "#E6E6EE" }, outfit: { body: "huppari", legs: "hame", feet: "kumpparit" } },
  kauppias: { look: { skin: "#C98B62", hair: "short", hairColor: "#2B1D16" }, outfit: { head: "olkihattu", body: "raitapaita", legs: "farkut", feet: "tennarit" } },
  lehva: { look: { skin: "#E8B48F", hair: "long", hairColor: "#3E7D3A" }, outfit: { head: "lehtihattu", body: "mestaritakki", legs: "farkut", feet: "tahtikengat" } },
};

const FACING: Record<NpcDef["facing"], number> = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };

function Npc({ npc }: { npc: NpcDef }) {
  const ref = useRef<Group>(null);
  const style = NPC_LOOK[npc.id] ?? NPC_LOOK.kauppias;
  const [x, y] = npc.at;
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const near = Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y) < 4;
    const face = near ? Math.atan2(player.x - (x + 0.5), player.y - (y + 0.5)) : FACING[npc.facing];
    g.rotation.y = dampAngle(g.rotation.y, face, 5, 1 / 60);
    g.position.y = hopFor(npc.id, Date.now()) + Math.sin(clock.elapsedTime * 2 + x) * 0.02;
  });
  const level = WORLD.level[y * WORLD.w + x];
  return (
    <group position={[x + 0.5 - HALF, Math.max(0, level), y + 0.5 - HALF]} userData={{ interact: { t: "npc", id: npc.id } satisfies Interact, tile: { x, y } }}>
      <group ref={ref}>
        <TrainerModel look={style.look} outfit={style.outfit} />
      </group>
      <Shadow r={0.4} />
      {npc.role === "guide" ? <SpeechDot /> : null}
      {npc.role === "master" ? <Exclaim /> : null}
    </group>
  );
}

export function Npcs() {
  return (
    <>
      {WORLD.def.npcs.map((n) => (
        <Npc key={n.id} npc={n} />
      ))}
    </>
  );
}
