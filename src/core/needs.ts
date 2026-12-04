import type { Needs, Pet } from "./types";

export const NEED_FLOOR = 25;
const MAX_DAILY_DROP = 30;
const HOURLY_DROP: Needs = { hunger: 2.5, joy: 2, clean: 1, sleep: 1.5 };

export const FULL_NEEDS: Needs = { hunger: 100, joy: 100, clean: 100, sleep: 100 };

function clampNeed(v: number) {
  return Math.max(NEED_FLOOR, Math.min(100, Math.round(v)));
}

function mapNeeds(n: Needs, fn: (key: keyof Needs, v: number) => number): Needs {
  return {
    hunger: clampNeed(fn("hunger", n.hunger)),
    joy: clampNeed(fn("joy", n.joy)),
    clean: clampNeed(fn("clean", n.clean)),
    sleep: clampNeed(fn("sleep", n.sleep)),
  };
}

export function decayOffline(needs: Needs, msAway: number): Needs {
  const hours = Math.max(0, msAway) / 3_600_000;
  const days = hours / 24;
  return mapNeeds(needs, (k, v) => v - Math.min(HOURLY_DROP[k] * hours, MAX_DAILY_DROP * Math.max(1, days)));
}

export function applyBattle(needs: Needs, outcome: "won" | "caught" | "fled" | "tired"): Needs {
  const joy = outcome === "won" || outcome === "caught" ? 4 : outcome === "tired" ? -6 : 0;
  return mapNeeds(needs, (k, v) => {
    switch (k) {
      case "hunger":
        return v - 6;
      case "sleep":
        return v - 5;
      case "clean":
        return v - 4;
      case "joy":
        return v + joy;
      default: {
        const _exhaustive: never = k;
        return _exhaustive;
      }
    }
  });
}

export type CareAction = "feed" | "play" | "wash" | "sleep";

export function applyCare(needs: Needs, action: CareAction, food?: { hunger: number; joy: number }): Needs {
  switch (action) {
    case "feed":
      return mapNeeds(needs, (k, v) => (k === "hunger" ? v + (food?.hunger ?? 25) : k === "joy" ? v + (food?.joy ?? 0) : v));
    case "play":
      return mapNeeds(needs, (k, v) => (k === "joy" ? v + 25 : k === "sleep" ? v - 5 : k === "clean" ? v - 5 : v));
    case "wash":
      return mapNeeds(needs, (k, v) => (k === "clean" ? 100 : k === "joy" ? v + 5 : v));
    case "sleep":
      return mapNeeds(needs, (k, v) => (k === "sleep" ? 100 : v));
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export function moodMultiplier(needs: Needs) {
  const values = [needs.hunger, needs.joy, needs.clean, needs.sleep];
  if (values.some((v) => v < 40)) return 0.95;
  if (values.every((v) => v >= 70)) return 1.1;
  return 1;
}

export type Mood = "happy" | "ok" | "hungry" | "sleepy" | "dirty" | "bored";

export function moodOf(needs: Needs): Mood {
  const lowest = (Object.entries(needs) as [keyof Needs, number][]).sort((a, b) => a[1] - b[1])[0];
  if (lowest[1] >= 70) return "happy";
  if (lowest[1] >= 50) return "ok";
  switch (lowest[0]) {
    case "hunger":
      return "hungry";
    case "sleep":
      return "sleepy";
    case "clean":
      return "dirty";
    case "joy":
      return "bored";
    default: {
      const _exhaustive: never = lowest[0];
      return _exhaustive;
    }
  }
}

export const FRIENDSHIP_MAX = 100;
export const CARE_FRIENDSHIP_PER_DAY = 5;

export function friendshipLevel(points: number) {
  return Math.floor(points / 10);
}

export function addFriendship(pet: Pet, source: "care" | "battle", day: string): Pet {
  if (source === "battle") {
    return { ...pet, friendship: Math.min(FRIENDSHIP_MAX, pet.friendship + 1) };
  }
  const care = pet.careToday.day === day ? pet.careToday : { day, count: 0 };
  if (care.count >= CARE_FRIENDSHIP_PER_DAY) return { ...pet, careToday: care };
  return {
    ...pet,
    friendship: Math.min(FRIENDSHIP_MAX, pet.friendship + 2),
    careToday: { day, count: care.count + 1 },
  };
}
