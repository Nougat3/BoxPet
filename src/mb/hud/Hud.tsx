"use client";

import { useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { PARTS, QUESTS, WORLD } from "../core/content";
import { wish } from "../core/needs";
import { activeQuest, questProgress } from "../core/quests";
import { inRect } from "../core/world";
import { joy, player } from "../input";
import { questFacts, useMb, type Interact } from "../store";
import { BattleHud } from "./BattleHud";
import { BuildBar } from "./BuildBar";
import { Modals } from "./Modals";
import { CubeIcon, Portrait } from "./ui";

const NEAR = 1.9;

type Near = { target: Interact; label: string; icon: string } | null;

function nearest(): Near {
  const s = useMb.getState();
  const px = player.x;
  const py = player.y;
  let best: Near = null;
  let bestD = NEAR;
  const consider = (x: number, y: number, n: NonNullable<Near>) => {
    const d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  };
  for (const npc of WORLD.def.npcs) {
    const icon = npc.role === "shop" ? "🛒" : npc.role === "master" ? "⚔️" : "💬";
    consider(npc.at[0], npc.at[1], { target: { t: "npc", id: npc.id }, label: npc.name, icon });
  }
  consider(WORLD.def.portal[0], WORLD.def.portal[1], { target: { t: "npc", id: "lehva" }, label: "Portaali", icon: "🌀" });
  for (const c of WORLD.def.chests) if (!s.openedChests.includes(c.id)) consider(c.at[0], c.at[1], { target: { t: "chest", id: c.id }, label: "Avaa arkku", icon: "🎁" });
  for (const site of WORLD.def.sites)
    if (!s.sites.includes(site.id)) {
      const n = { target: { t: "site", id: site.id } as Interact, label: `Rakenna: ${site.name}`, icon: site.emoji };
      consider(site.from[0], site.from[1], n);
      consider(site.rect[0], site.rect[1], n);
    }
  for (const r of s.parts) {
    const def = PARTS[r.part];
    if (!def.building) continue;
    const label = def.building === "field" ? "Pelto" : def.building === "nest" ? "Pesä" : def.building === "play" ? "Leiki" : def.building === "workshop" ? "Verstas" : "Majakka";
    const [w, h] = def.footprint ?? [1, 1];
    for (let dy = 0; dy < h; dy += 1) for (let dx = 0; dx < w; dx += 1) consider(r.x + dx, r.y + dy, { target: { t: "part", uid: r.uid }, label, icon: def.icon });
  }
  return best;
}

function ContextButton() {
  const [near, setNear] = useState<Near>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      const n = nearest();
      setNear((prev) => (prev?.label === n?.label && JSON.stringify(prev?.target) === JSON.stringify(n?.target) ? prev : n));
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  if (!near) return null;
  return (
    <button
      type="button"
      onClick={() => useMb.getState().interact(near.target)}
      className="pointer-events-auto animate-pop flex min-h-20 items-center gap-2 rounded-[2rem] border-4 border-white bg-lemon px-5 font-display text-xl font-black text-ink shadow-toy active:translate-y-1"
    >
      <span className="text-3xl">{near.icon}</span>
      {near.label}
    </button>
  );
}

function BuildButton() {
  const creative = useMb((s) => s.creative);
  const [inPlot, setInPlot] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (useMb.getState().creative) {
        setInPlot(true);
        return;
      }
      const P = WORLD.plot;
      setInPlot(inRect({ x: P.x - 1, y: P.y - 1, w: P.w + 2, h: P.h + 2 }, Math.floor(player.x), Math.floor(player.y)));
    }, 300);
    return () => window.clearInterval(id);
  }, []);
  if (!inPlot && !creative) return null;
  return (
    <button type="button" onClick={() => useMb.getState().enterBuild("plot")} className="hud-btn pointer-events-auto bg-gradient-to-b from-[#FFE680] to-[#FFC93C]">
      <span className="text-3xl">🧊</span>
      {creative ? "Kuutiot" : "Rakenna"}
    </button>
  );
}

function TopBar() {
  const { cubes, coins, badges, muted, creative } = useMb(
    useShallow((s) => ({ cubes: s.cubes, coins: s.coins, badges: s.badges, muted: s.settings.muted, creative: s.creative })),
  );
  const s = useMb.getState();
  return (
    <div className="pointer-events-none flex items-start justify-between gap-2">
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border-4 border-white bg-white/90 px-3 py-1.5 font-display text-lg font-black shadow-toy-sm">
        <span className="flex items-center gap-1.5">
          <CubeIcon size={20} /> {creative ? "∞" : cubes}
        </span>
        {!creative && <span>{coins} 🪙</span>}
        {!creative && badges.length > 0 && <span title="Merkit">🍃×{badges.length}</span>}
        {creative && <span className="text-soft">Oma satu</span>}
      </div>
      <div className="pointer-events-auto flex gap-2">
        <button type="button" aria-label={muted ? "Äänet päälle" : "Äänet pois"} onClick={() => s.setSetting("muted", !muted)} className="hud-round">
          {muted ? "🔇" : "🔊"}
        </button>
        <button type="button" aria-label="Valikko" onClick={() => s.openModal({ k: "menu" })} className="hud-round">
          ☰
        </button>
      </div>
    </div>
  );
}

function QuestBubble() {
  const { claimed, facts } = useMb(
    useShallow((s) => {
      const f = questFacts(s);
      return { claimed: s.claimed, facts: JSON.stringify(f) };
    }),
  );
  const q = activeQuest(QUESTS, claimed);
  if (!q) return null;
  const p = questProgress(q, JSON.parse(facts));
  const done = p.have >= p.need;
  return (
    <div className={`pointer-events-auto mt-2 flex max-w-[16rem] items-center gap-2 rounded-3xl border-4 border-white p-2 pr-3 shadow-toy-sm ${done ? "animate-bob bg-mint" : "bg-white/90"}`}>
      <span className="text-2xl">{q.icon}</span>
      <div className="flex-1">
        <div className="font-display text-sm font-black leading-tight">{q.title}</div>
        {p.need > 1 && !done && (
          <div className="text-xs font-black text-soft">
            {p.have}/{p.need}
          </div>
        )}
      </div>
      {done && (
        <button type="button" onClick={() => useMb.getState().claimQuest()} className="rounded-2xl border-4 border-white bg-coral px-2 py-1 font-display text-sm font-black text-white">
          🎁 Palkinto
        </button>
      )}
    </div>
  );
}

function GuideBubble() {
  const guide = useMb((s) => s.guide);
  const s = useMb.getState();
  useEffect(() => {
    if (!guide) return;
    const id = window.setTimeout(() => {
      if (useMb.getState().guide?.nonce === guide.nonce) useMb.getState().closeGuide();
    }, Math.max(7000, guide.text.length * 90));
    return () => window.clearTimeout(id);
  }, [guide]);
  if (!guide) return null;
  return (
    <div key={guide.nonce} className="pointer-events-auto animate-pop flex max-w-md items-start gap-2 rounded-3xl border-4 border-white bg-white/95 p-3 shadow-toy">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush text-3xl">👵</span>
      <p className="flex-1 font-display text-lg font-bold leading-snug text-ink">{guide.text}</p>
      <div className="flex flex-col gap-1">
        <button type="button" aria-label="Kuuntele uudestaan" onClick={() => s.repeatGuide()} className="hud-round !h-10 !w-10 !text-base">
          🔊
        </button>
        <button type="button" aria-label="Sulje" onClick={() => s.closeGuide()} className="hud-round !h-10 !w-10 !text-base">
          ✕
        </button>
      </div>
    </div>
  );
}

function Toast() {
  const toast = useMb((s) => s.toast);
  const [shown, setShown] = useState<typeof toast>(null);
  useEffect(() => {
    if (!toast) return;
    setShown(toast);
    const id = window.setTimeout(() => setShown(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);
  if (!shown) return null;
  return (
    <div key={shown.nonce} className="animate-pop pointer-events-none fixed left-1/2 top-20 z-30 max-w-[90vw] -translate-x-1/2 rounded-full border-4 border-white bg-ink/85 px-4 py-2 text-center font-display font-black text-white shadow-toy">
      {shown.text}
    </div>
  );
}

function TeamStrip() {
  const pets = useMb(useShallow((s) => s.team.map((id) => s.pets.find((p) => p.uid === id)).filter((p): p is NonNullable<typeof p> => Boolean(p))));
  const s = useMb.getState();
  return (
    <div className="pointer-events-auto flex gap-1.5">
      {pets.map((p) => (
        <button key={p.uid} type="button" onClick={() => s.openModal({ k: "care", uid: p.uid })} className="relative" aria-label={p.nickname}>
          <Portrait species={p.species} cosmetics={p.cosmetics} size="md" />
          {wish(p.needs) && <span className="absolute -right-1 -top-1 rounded-full bg-white px-1 text-sm shadow">{wish(p.needs) === "food" ? "🍎" : wish(p.needs) === "play" ? "⚽" : "😴"}</span>}
        </button>
      ))}
    </div>
  );
}

function JoystickRing() {
  const outer = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const o = outer.current;
      const k = knob.current;
      if (o && k) {
        o.style.opacity = joy.active ? "1" : "0";
        o.style.transform = `translate(${joy.ox - 60}px, ${joy.oy - 60}px)`;
        k.style.transform = `translate(${joy.x * 40}px, ${joy.y * 40}px)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={outer} className="pointer-events-none fixed left-0 top-0 z-10 flex h-[120px] w-[120px] items-center justify-center rounded-full border-4 border-white/80 bg-white/25 opacity-0 transition-opacity">
      <div ref={knob} className="h-14 w-14 rounded-full border-4 border-white bg-lemon/90 shadow-toy-sm" />
    </div>
  );
}

export function Hud() {
  const { view, mode, creative } = useMb(useShallow((s) => ({ view: s.view, mode: s.mode, creative: s.creative })));
  if (view === "battle" && !creative) {
    return (
      <>
        <BattleHud />
        <Modals />
        <Toast />
      </>
    );
  }
  return (
    <>
      <JoystickRing />
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div>
          <TopBar />
          {mode === "play" && !creative && <QuestBubble />}
        </div>
        {mode === "play" && (
          <div className="flex flex-col gap-2 pb-[env(safe-area-inset-bottom)]">
            <GuideBubble />
            <div className="flex items-end justify-between gap-2">
              <TeamStrip />
              <div className="flex items-end gap-2">
                {!creative && <ContextButton />}
                <BuildButton />
              </div>
            </div>
          </div>
        )}
      </div>
      {mode === "build" && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-3">
            <GuideBubble />
          </div>
          <BuildBar />
        </>
      )}
      <Modals />
      <Toast />
    </>
  );
}
