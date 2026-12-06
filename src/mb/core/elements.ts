import type { PetType } from "./types";

export const PET_TYPES: PetType[] = ["vesi", "aurinko", "metsa", "kivi", "ukkonen", "pilvi"];

/** The cycle Vesi → Aurinko → Metsä → Kivi → Ukkonen → Vesi; Pilvi stays neutral. */
export const BEATS: Record<PetType, PetType | null> = {
  vesi: "aurinko",
  aurinko: "metsa",
  metsa: "kivi",
  kivi: "ukkonen",
  ukkonen: "vesi",
  pilvi: null,
};

export const STRONG = 1.5;
export const WEAK = 0.67;

export function typeMultiplier(attack: PetType, defender: readonly PetType[]): number {
  return defender.reduce((m, d) => m * (BEATS[attack] === d ? STRONG : BEATS[d] === attack ? WEAK : 1), 1);
}

export type TypeInfo = { name: string; icon: string; color: string; pattern: string };

/** v2.2: Aurinko is orange so yellow stays MiniBox-only. Identify by symbol + pattern too. */
export const TYPE_INFO: Record<PetType, TypeInfo> = {
  vesi: { name: "Vesi", icon: "💧", color: "#3FA7E8", pattern: "pisarakuutio" },
  aurinko: { name: "Aurinko", icon: "☀️", color: "#FF7A3D", pattern: "säteinen kuutio" },
  metsa: { name: "Metsä", icon: "🍃", color: "#5CBF4A", pattern: "lehti" },
  kivi: { name: "Kivi", icon: "🪨", color: "#B08A62", pattern: "kuusikulmio" },
  ukkonen: { name: "Ukkonen", icon: "⚡", color: "#6B6BFF", pattern: "sakara" },
  pilvi: { name: "Pilvi", icon: "☁️", color: "#A8E6E0", pattern: "pilvi" },
};

export function beatenBy(t: PetType): PetType | null {
  return PET_TYPES.find((x) => BEATS[x] === t) ?? null;
}
