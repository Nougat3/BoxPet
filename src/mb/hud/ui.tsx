"use client";

import type { ReactNode } from "react";
import type { PetCosmetics } from "@/core/types";
import { SPECIES } from "../core/content";
import { TYPE_INFO } from "../core/elements";
import type { PetType } from "../core/types";
import { useMbPortrait } from "../scene/models";
import { useMb } from "../store";

export function Sheet({ title, children, wide, onClose }: { title: ReactNode; children: ReactNode; wide?: boolean; onClose?: () => void }) {
  const close = onClose ?? (() => useMb.getState().openModal(null));
  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-end justify-center bg-ink/30 p-3 sm:items-center" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className={`animate-pop max-h-[88dvh] w-full overflow-y-auto rounded-[2rem] border-4 border-white bg-paper p-4 shadow-toy sm:p-5 ${wide ? "max-w-2xl" : "max-w-md"}`}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-black text-ink">{title}</h2>
          <button
            type="button"
            aria-label="Sulje"
            onClick={close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 border-white bg-white text-xl font-black text-soft shadow-toy-sm"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const PORTRAIT_SIZE = {
  sm: "h-10 w-10 text-xl",
  md: "h-14 w-14 text-3xl",
  lg: "h-24 w-24 text-5xl",
  xl: "h-36 w-36 text-7xl",
} as const;

export function Portrait({
  species,
  cosmetics,
  size = "md",
  dim,
  silhouette,
}: {
  species: string;
  cosmetics?: PetCosmetics;
  size?: keyof typeof PORTRAIT_SIZE;
  dim?: boolean;
  silhouette?: boolean;
}) {
  const def = SPECIES[species];
  const color = TYPE_INFO[def.type].color;
  const url = useMbPortrait(species, cosmetics);
  const hidden = silhouette ? "opacity-30 brightness-0" : "";
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-toy-sm ${PORTRAIT_SIZE[size]} ${dim ? "grayscale" : ""}`}
      style={{ background: silhouette ? "#CFC6DA" : `radial-gradient(circle at 50% 38%, #ffffff 0%, ${color}66 70%, ${color}99 100%)` }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- runtime-rendered data URL
        <img src={url} alt={def.name} draggable={false} className={`h-full w-full max-w-none object-contain ${hidden}`} />
      ) : (
        <span className={hidden}>{TYPE_INFO[def.type].icon}</span>
      )}
    </span>
  );
}

export function TypeChip({ type, small }: { type: PetType; small?: boolean }) {
  const t = TYPE_INFO[type];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-black text-white ${small ? "px-1.5 text-[10px]" : "px-2 py-0.5 text-xs"}`} style={{ background: t.color }}>
      {t.icon} {t.name}
    </span>
  );
}

export function Bar({ value, max, color, height = "h-3" }: { value: number; max: number; color?: string; height?: string }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const auto = pct > 0.5 ? "#4CC38A" : pct > 0.2 ? "#F5B83D" : "#F2645A";
  return (
    <div className={`w-full overflow-hidden rounded-full bg-white/80 ${height}`}>
      <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${pct * 100}%`, background: color ?? auto }} />
    </div>
  );
}

/** MiniBox brand mark — yellow only here, slit eyes like key-art logo “o”. */
export function CubeIcon({ size = 20 }: { size?: number }) {
  const eyeW = Math.max(2, size * 0.12);
  const eyeH = Math.max(4, size * 0.28);
  return (
    <span
      className="relative inline-flex rotate-12 items-center justify-center rounded-[22%] border-2 border-[#2B2540]/70 shadow-glow"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(145deg,#FFE680 0%,#FFC933 48%,#E69A00 100%)",
        boxShadow: `0 0 ${size * 0.35}px rgba(255,201,51,0.55), 0 ${size * 0.08}px 0 rgba(43,37,64,0.2)`,
      }}
      aria-hidden
    >
      <span className="absolute flex gap-[18%]" style={{ top: "32%" }}>
        <span className="rounded-sm bg-ink" style={{ width: eyeW, height: eyeH }} />
        <span className="rounded-sm bg-ink" style={{ width: eyeW, height: eyeH }} />
      </span>
    </span>
  );
}

export function Hearts({ value }: { value: number }) {
  const full = Math.min(5, Math.round(value / 20));
  return (
    <span className="text-sm tracking-tight" aria-label={`Ystävyys ${value}/100`}>
      {"❤️".repeat(full)}
      <span className="opacity-30">{"🤍".repeat(5 - full)}</span>
    </span>
  );
}
