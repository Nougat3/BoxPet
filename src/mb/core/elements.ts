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

export const TYPE_INFO: Record<PetType, TypeInfo> = {
  vesi: { name: "Vesi", icon: "💧", color: "#3FA9F5", pattern: "aallot" },
  aurinko: { name: "Aurinko", icon: "☀️", color: "#FFB020", pattern: "säteet" },
  metsa: { name: "Metsä", icon: "🍃", color: "#4CAF50", pattern: "lehti" },
  kivi: { name: "Kivi", icon: "🪨", color: "#A07850", pattern: "ruudukko" },
  ukkonen: { name: "Ukkonen", icon: "⚡", color: "#9B6BFF", pattern: "salama" },
  pilvi: { name: "Pilvi", icon: "☁️", color: "#9EC9E8", pattern: "pisteet" },
};

export function beatenBy(t: PetType): PetType | null {
  return PET_TYPES.find((x) => BEATS[x] === t) ?? null;
}
