"use client";

import type { ReactNode } from "react";
import { CONTENT } from "@/core/content";
import { TYPE_LABEL } from "@/core/stats";
import type { ElementType, PetCosmetics, TrainerLook } from "@/core/types";
import { usePetPortrait } from "@/game/portraits";
import { useGameStore } from "@/game/store";

export function Sheet({
  title,
  children,
  wide,
  onClose,
}: {
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
  onClose?: () => void;
}) {
  const close = onClose ?? (() => useGameStore.getState().openModal(null));
  return (
    <div
      className={`animate-pop max-h-[90dvh] w-full overflow-y-auto rounded-[2rem] border-4 border-white bg-cream p-4 shadow-toy sm:p-5 ${
        wide ? "max-w-2xl" : "max-w-md"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-black text-ink">{title}</h2>
        <button
          type="button"
          aria-label="Sulje"
          onClick={close}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-white bg-white text-xl font-black text-soft shadow-toy-sm"
        >
          ×
        </button>
      </div>
      {children}
    </div>
  );
}

const PORTRAIT_SIZE = {
  sm: "h-10 w-10 text-xl",
  md: "h-14 w-14 text-3xl",
  lg: "h-24 w-24 text-5xl",
  xl: "h-36 w-36 text-7xl",
} as const;

export function PetPortrait({
  species,
  cosmetics,
  size = "md",
  tired,
  silhouette,
}: {
  species: string;
  cosmetics?: PetCosmetics;
  size?: keyof typeof PORTRAIT_SIZE;
  tired?: boolean;
  silhouette?: boolean;
}) {
  const def = CONTENT.species[species];
  const color = TYPE_LABEL[def.type].color;
  const url = usePetPortrait(species, cosmetics);
  const hidden = silhouette ? "opacity-30 brightness-0" : "";
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-toy-sm ${PORTRAIT_SIZE[size]} ${
        tired ? "grayscale" : ""
      }`}
      style={{
        background: silhouette ? "#CFC6DA" : `radial-gradient(circle at 50% 38%, #ffffff 0%, ${color}66 70%, ${color}99 100%)`,
      }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- runtime-rendered data URL
        <img src={url} alt={def.name} draggable={false} className={`h-full w-full max-w-none object-contain ${hidden}`} />
      ) : (
        <span className={hidden}>{def.emoji}</span>
      )}
    </span>
  );
}

export function TypeBadge({ type, small }: { type: ElementType; small?: boolean }) {
  const t = TYPE_LABEL[type];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-black text-white ${small ? "px-1.5 text-[10px]" : "px-2 py-0.5 text-xs"}`}
      style={{ background: t.color }}
    >
      {t.emoji} {t.name}
    </span>
  );
}

export function Bar({ value, max, color, height = "h-3" }: { value: number; max: number; color?: string; height?: string }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const auto = pct > 0.5 ? "#4CC38A" : pct > 0.2 ? "#F5B83D" : "#F2645A";
  return (
    <div className={`w-full overflow-hidden rounded-full bg-white/80 ${height}`}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${pct * 100}%`, background: color ?? auto }}
      />
    </div>
  );
}

export function TrainerFace({ look, size = 56 }: { look: TrainerLook; size?: number }) {
  return (
    <span
      className="relative inline-block shrink-0 overflow-hidden rounded-full border-4 border-white shadow-toy-sm"
      style={{ width: size, height: size, background: look.skin }}
    >
      <span
        className="absolute inset-x-0 top-0"
        style={{
          height: look.hair === "spiky" ? "48%" : "40%",
          background: look.hairColor,
          borderRadius: look.hair === "curly" ? "45% 45% 30% 30%" : "0 0 40% 40%",
        }}
      />
      {look.hair === "bun" && (
        <span
          className="absolute left-1/2 top-0 h-1/4 w-1/4 -translate-x-1/2 rounded-full"
          style={{ background: look.hairColor }}
        />
      )}
      {look.hair === "long" && (
        <>
          <span className="absolute left-0 top-1/4 h-3/4 w-[18%]" style={{ background: look.hairColor }} />
          <span className="absolute right-0 top-1/4 h-3/4 w-[18%]" style={{ background: look.hairColor }} />
        </>
      )}
      <span className="absolute left-[30%] top-[55%] h-[10%] w-[10%] rounded-full bg-ink" />
      <span className="absolute right-[30%] top-[55%] h-[10%] w-[10%] rounded-full bg-ink" />
      <span className="absolute left-1/2 top-[72%] h-[6%] w-[22%] -translate-x-1/2 rounded-full bg-ink/70" />
    </span>
  );
}

export function Coins({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-black">
      {value} <span>🪙</span>
    </span>
  );
}
