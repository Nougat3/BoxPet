import type { Progress } from "./types";

export const STORAGE_KEY = "minibox-world-progress-v1";

export const initialProgress: Progress = {
  robotId: null,
  completedNodes: [],
  unlockedParts: [],
  playerName: "Seikkailija",
  careLevel: 0,
  outfit: "default",
  stamps: [],
};

export function loadProgress(): Progress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      ...initialProgress,
      ...parsed,
      completedNodes: parsed.completedNodes ?? [],
      unlockedParts: parsed.unlockedParts ?? [],
      stamps: parsed.stamps ?? [],
    };
  } catch {
    return null;
  }
}

export function saveProgress(progress: Progress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function clearProgress() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
