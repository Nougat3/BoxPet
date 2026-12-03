"use client";

import type { ReactNode } from "react";

type Variant = "care" | "dress" | "collection" | "forest" | "home" | "robot";

type Props = {
  variant: Variant;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  pulse?: boolean;
};

const COLORS: Record<
  Variant,
  { wall: string; wallDark: string; roof: string; roofDark: string; accent: string }
> = {
  care: {
    wall: "#B8D9FF",
    wallDark: "#7EB4F0",
    roof: "#FFE566",
    roofDark: "#F0C84A",
    accent: "#FF8B6A",
  },
  dress: {
    wall: "#FFD6E0",
    wallDark: "#F5A8BC",
    roof: "#D4C4FF",
    roofDark: "#B59AE8",
    accent: "#FF8B6A",
  },
  collection: {
    wall: "#D4C4FF",
    wallDark: "#B59AE8",
    roof: "#FFE566",
    roofDark: "#E8C84A",
    accent: "#7BC67E",
  },
  forest: {
    wall: "#B8F0D4",
    wallDark: "#7BCFA8",
    roof: "#7BC67E",
    roofDark: "#5AAA64",
    accent: "#FF8B6A",
  },
  home: {
    wall: "#FFD0C0",
    wallDark: "#F0A890",
    roof: "#FF8B6A",
    roofDark: "#E87055",
    accent: "#FFE566",
  },
  robot: {
    wall: "#FFF6E8",
    wallDark: "#E8D9C0",
    roof: "#B8D9FF",
    roofDark: "#8BB8E8",
    accent: "#FF8B6A",
  },
};

const ICONS: Record<Variant, string> = {
  care: "🛁",
  dress: "👗",
  collection: "⭐",
  forest: "🌲",
  home: "📦",
  robot: "🦊",
};

export function IsoBuilding({ variant, title, subtitle, badge, pulse }: Props) {
  const c = COLORS[variant];
  const icon = badge ?? ICONS[variant];

  return (
    <div className={`relative w-[120px] select-none ${pulse ? "animate-bob" : ""}`}>
      {/* ground shadow */}
      <div
        className="absolute left-1/2 top-[78px] h-5 w-24 -translate-x-1/2 rounded-[100%] bg-black/25 blur-[2px]"
        aria-hidden
      />

      <svg viewBox="0 0 120 100" className="relative z-[1] h-[100px] w-[120px] drop-shadow-md">
        {/* left wall */}
        <polygon points="20,48 60,68 60,98 20,78" fill={c.wallDark} />
        {/* right wall */}
        <polygon points="60,68 100,48 100,78 60,98" fill={c.wall} />
        {/* roof left */}
        <polygon points="20,48 60,28 60,68" fill={c.roofDark} />
        {/* roof right */}
        <polygon points="60,28 100,48 60,68" fill={c.roof} />
        {/* roof ridge highlight */}
        <polyline
          points="60,28 60,68"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="2"
          fill="none"
        />
        {/* door / window */}
        <polygon points="48,78 60,84 60,96 48,90" fill={c.accent} opacity="0.9" />
        <polygon points="60,84 72,78 72,90 60,96" fill={c.accent} opacity="0.7" />
        {/* chimney-ish accent */}
        <rect x="74" y="34" width="10" height="14" rx="2" fill={c.roofDark} />
        <rect x="72" y="30" width="14" height="6" rx="2" fill={c.accent} />
      </svg>

      <div className="absolute left-1/2 top-7 z-[2] -translate-x-1/2 text-3xl drop-shadow">
        {icon}
      </div>

      <div className="relative z-[2] -mt-1 text-center">
        <div className="mx-auto inline-block rounded-full border-2 border-white bg-white/95 px-2.5 py-0.5 text-[11px] font-black text-ink shadow-sm">
          {title}
        </div>
        {subtitle && (
          <div className="mt-0.5 text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}

export function IsoFence({ length = 3 }: { length?: number }) {
  return (
    <div className="pointer-events-none flex -space-x-3">
      {Array.from({ length }).map((_, i) => (
        <svg key={i} width="36" height="28" viewBox="0 0 36 28" className="drop-shadow-sm">
          <polygon points="2,14 18,6 34,14 18,22" fill="#c4a574" stroke="#8a6b3d" strokeWidth="1" />
          <rect x="15" y="4" width="5" height="16" fill="#a8844f" />
        </svg>
      ))}
    </div>
  );
}

export function IsoTree({ big }: { big?: boolean }) {
  const s = big ? 70 : 52;
  return (
    <svg width={s} height={s} viewBox="0 0 52 52" className="drop-shadow-md">
      <ellipse cx="26" cy="44" rx="14" ry="5" fill="rgba(0,0,0,0.2)" />
      <rect x="23" y="30" width="6" height="14" fill="#8B5A2B" />
      <polygon points="26,6 40,28 12,28" fill="#4CAF6A" />
      <polygon points="26,14 38,32 14,32" fill="#66BB6A" />
      <polygon points="26,20 34,36 18,36" fill="#81C784" />
    </svg>
  );
}
