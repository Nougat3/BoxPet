"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { useShallow } from "zustand/react/shallow";
import { unlockAudio } from "@/game/audio";
import { SPECIES, STARTERS } from "./core/content";
import { TYPE_INFO } from "./core/elements";
import { inWorld } from "./core/ftue";
import type { AvatarLook } from "./core/save";
import { Hud } from "./hud/Hud";
import { CubeIcon, Portrait, TypeChip } from "./hud/ui";
import { AVATAR_PRESETS } from "./scene/models";
import { TEXT, useMb } from "./store";
import { speak } from "./voice";

const MbCanvas = dynamic(() => import("./MbCanvas"), { ssr: false, loading: () => <Loading /> });

const NAMES = ["Nappi", "Pörrö", "Tähti", "Muru", "Pipo", "Hippu"];

function Loading() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#4FB3FF] via-[#9ED8FF] to-[#FFE3A3]">
      <span className="animate-bob">
        <CubeIcon size={72} />
      </span>
      <p className="font-display text-2xl font-black text-ink">Ladataan maailmaa…</p>
    </div>
  );
}

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#4FB3FF] via-[#9ED8FF] to-[#FFE3A3]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { t: "12%", l: "8%", c: "#5CBF4A", d: "0s" },
          { t: "18%", l: "88%", c: "#FF7A3D", d: "0.4s" },
          { t: "72%", l: "12%", c: "#3FA7E8", d: "0.8s" },
          { t: "78%", l: "82%", c: "#FF9EC7", d: "1.2s" },
        ].map((p) => (
          <span
            key={p.l + p.t}
            className="float-cube absolute h-5 w-5 rounded-md border-2 border-white/70 opacity-80"
            style={{ top: p.t, left: p.l, background: p.c, animationDelay: p.d }}
          />
        ))}
      </div>
      <div className="relative mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center gap-5 px-4 py-8">{children}</div>
    </div>
  );
}

function BrandLogo() {
  const outline = "[text-shadow:-3px_-3px_0_#2B2540,3px_-3px_0_#2B2540,-3px_3px_0_#2B2540,3px_3px_0_#2B2540,0_4px_0_#2B2540]";
  return (
    <div className="relative flex flex-col items-center drop-shadow-lg">
      <div className="relative flex flex-nowrap items-end justify-center whitespace-nowrap">
        <span className={`font-display text-[3.25rem] font-black leading-none tracking-tight text-white sm:text-7xl ${outline}`}>MiniB</span>
        <span className="relative z-10 -mx-0.5 mb-1 shrink-0 animate-bob sm:mb-2">
          <CubeIcon size={52} />
        </span>
        <span className={`font-display text-[3.25rem] font-black leading-none tracking-tight text-white sm:text-7xl ${outline}`}>x</span>
      </div>
      <div className="wood-sign -mt-1 rounded-xl px-8 py-1.5 sm:py-2">
        <span className="font-display text-3xl font-black tracking-wide text-white [text-shadow:0_2px_0_rgba(43,37,64,0.4)]">Maailma</span>
      </div>
    </div>
  );
}

function GuideLine({ text }: { text: string }) {
  useEffect(() => {
    if (useMb.getState().settings.voice) speak(text);
  }, [text]);
  return (
    <div className="animate-pop flex items-start gap-2 rounded-3xl border-4 border-white bg-white/95 p-3 shadow-toy">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush text-3xl">👵</span>
      <p className="flex-1 font-display text-xl font-bold leading-snug text-ink">{text}</p>
      <button type="button" aria-label="Kuuntele uudestaan" onClick={() => speak(text)} className="hud-round !h-10 !w-10 !text-base">
        🔊
      </button>
    </div>
  );
}

function AvatarCard({ look, onPick }: { look: AvatarLook; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} className="flex flex-col items-center rounded-[2rem] border-4 border-white bg-white/80 p-3 shadow-toy-sm transition active:translate-y-1">
      <span className="relative block h-28 w-20">
        <span className="absolute left-1/2 top-0 h-14 w-16 -translate-x-1/2 rounded-2xl" style={{ background: look.skin }}>
          <span
            className="absolute inset-x-0 top-0 rounded-t-2xl"
            style={{ height: look.hairStyle === "spiky" ? "50%" : "38%", background: look.hair, clipPath: look.hairStyle === "spiky" ? "polygon(0 100%,0 30%,20% 0,40% 30%,60% 0,80% 30%,100% 0,100% 100%)" : undefined }}
          />
          {look.hairStyle === "long" && (
            <>
              <span className="absolute -left-1 top-2 h-14 w-3 rounded" style={{ background: look.hair }} />
              <span className="absolute -right-1 top-2 h-14 w-3 rounded" style={{ background: look.hair }} />
            </>
          )}
          {look.hairStyle === "bun" && <span className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full" style={{ background: look.hair }} />}
          <span className="absolute left-4 top-8 h-2.5 w-2 rounded-full bg-ink" />
          <span className="absolute right-4 top-8 h-2.5 w-2 rounded-full bg-ink" />
        </span>
        <span className="absolute bottom-2 left-1/2 h-12 w-14 -translate-x-1/2 rounded-xl" style={{ background: look.shirt }} />
        <span className="absolute bottom-4 right-0">
          <CubeIcon size={16} />
        </span>
        <span className="absolute bottom-5 left-0 h-9 w-3 rounded" style={{ background: look.pack }} />
      </span>
    </button>
  );
}

function AvatarStep() {
  return (
    <Screen>
      <GuideLine text={TEXT.avatar} />
      <div className="grid grid-cols-3 gap-3">
        {AVATAR_PRESETS.map((look, i) => (
          <AvatarCard key={i} look={look} onPick={() => useMb.getState().chooseAvatar(look)} />
        ))}
      </div>
    </Screen>
  );
}

function CubeStep() {
  const [tapped, setTapped] = useState(false);
  return (
    <Screen>
      <GuideLine text={TEXT.cube} />
      <button
        type="button"
        aria-label="MiniBox-kuutio"
        onClick={() => {
          setTapped(true);
          window.setTimeout(() => useMb.getState().ftueEvent({ t: "cubeTapped" }), 700);
        }}
        className={`relative my-6 transition duration-700 ${tapped ? "scale-150 rotate-[360deg]" : "animate-bob"}`}
      >
        <span className="absolute inset-0 -m-14 rounded-full bg-[#FFE680]/55 blur-3xl" />
        <CubeIcon size={148} />
      </button>
      <p className="font-display text-xl font-black text-ink">Napauta kuutiota! ✨</p>
    </Screen>
  );
}

function HatchStep({ onPick }: { onPick: (species: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Screen>
      <GuideLine text={TEXT.hatch} />
      <div className="flex flex-wrap justify-center gap-4">
        {STARTERS.map((id) => {
          const def = SPECIES[id];
          const isOpen = open === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setOpen(id)}
              className={`flex w-36 flex-col items-center gap-2 rounded-[2rem] border-4 bg-white/80 p-3 shadow-toy-sm transition ${isOpen ? "scale-105 border-coral" : "border-white"}`}
            >
              {isOpen ? (
                <span className="animate-pop">
                  <Portrait species={id} size="lg" />
                </span>
              ) : (
                <span className="flex h-24 w-24 items-center justify-center">
                  <span className="block h-16 w-16 animate-bob rounded-xl border-4 border-white/80 shadow-[0_0_20px_#FFD84D]" style={{ background: `linear-gradient(135deg,#FFF3A0,${TYPE_INFO[def.type].color})` }} />
                </span>
              )}
              <TypeChip type={def.type} small />
              {isOpen && <span className="font-display text-lg font-black">{def.name}</span>}
            </button>
          );
        })}
      </div>
      {open && (
        <div className="animate-pop flex flex-col items-center gap-2">
          <p className="max-w-sm text-center font-bold text-soft">{SPECIES[open].dex}</p>
          <button
            type="button"
            onClick={() => {
              onPick(open);
              useMb.getState().ftueEvent({ t: "hatched" });
            }}
            className="toy-btn-primary text-2xl"
          >
            Tämä on minun kaverini! 💛
          </button>
        </div>
      )}
    </Screen>
  );
}

function NameStep({ species }: { species: string }) {
  return (
    <Screen>
      <GuideLine text={TEXT.name} />
      <span className="animate-bob">
        <Portrait species={species} size="xl" />
      </span>
      <div className="grid grid-cols-3 gap-3">
        {NAMES.map((n) => (
          <button key={n} type="button" onClick={() => useMb.getState().hatch(species, n)} className="toy-btn-soft min-w-24 text-xl">
            {n}
          </button>
        ))}
      </div>
    </Screen>
  );
}

function Title({ onPlay }: { onPlay: () => void }) {
  const { ftue, pets, creative, parts } = useMb(
    useShallow((s) => ({ ftue: s.ftue, pets: s.pets.length, creative: s.creative, parts: s.parts.length })),
  );
  const hasWorld = creative || ftue === "done" || pets > 0 || parts > 0;
  return (
    <Screen>
      <BrandLogo />
      <div className="flex gap-3">
        {["boksikoira", "lehtinorsu", "roiskuri"].map((id, i) => (
          <span key={id} className="animate-bob rounded-full border-4 border-white shadow-toy-sm" style={{ animationDelay: `${i * 0.25}s` }}>
            <Portrait species={id} size="lg" />
          </span>
        ))}
      </div>
      <p className="max-w-sm text-center font-display text-lg font-bold text-ink/80">
        Kultainen MiniBox vapauttaa mielikuvituksen — rakenna oma maailma ja satu!
      </p>
      <button
        type="button"
        onClick={() => {
          unlockAudio();
          useMb.getState().startCreative();
          onPlay();
        }}
        className="toy-btn-primary px-10 text-2xl sm:text-3xl"
      >
        ✨ Luo oma maailma
      </button>
      {hasWorld && (
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            onPlay();
          }}
          className="toy-btn-soft px-8 text-xl"
        >
          ▶ Jatka
        </button>
      )}
    </Screen>
  );
}

export function MbApp() {
  const [hydrated, setHydrated] = useState(false);
  const [started, setStarted] = useState(false);
  const [starter, setStarter] = useState<string>("boksikoira");
  const ftue = useMb((s) => s.ftue);
  const view = useMb((s) => s.view);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __mb: useMb });
    void Promise.resolve(useMb.persist.rehydrate()).then(() => {
      useMb.getState().afterLoad();
      setHydrated(true);
    });
  }, []);

  const creative = useMb((s) => s.creative);
  const playing = hydrated && started && (creative || inWorld(ftue));
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const ms = Math.min(5000, now - last);
      last = now;
      if (document.visibilityState === "visible" && useMb.getState().view === "world") useMb.getState().tick(ms);
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  if (!hydrated) return <Loading />;
  if (!started) return <Title onPlay={() => setStarted(true)} />;

  if (creative || inWorld(ftue)) {
    return (
      <div className="game-root select-none" onPointerDown={unlockAudio} data-view={view}>
        <MbCanvas />
        <Hud />
      </div>
    );
  }

  switch (ftue) {
    case "avatar":
      return <AvatarStep />;
    case "cube":
      return <CubeStep />;
    case "hatch":
      return <HatchStep onPick={setStarter} />;
    case "name":
      return <NameStep species={starter} />;
    case "throwHouse":
    case "addWindow":
    case "wild":
    case "hook":
    case "done":
      return (
        <div className="game-root select-none" onPointerDown={unlockAudio} data-view={view}>
          <MbCanvas />
          <Hud />
        </div>
      );
    default: {
      const _exhaustive: never = ftue;
      return _exhaustive;
    }
  }
}
