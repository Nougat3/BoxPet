export type QuestGoal =
  | { t: "part"; part: string; count: number }
  | { t: "room" }
  | { t: "site"; id: string }
  | { t: "caught"; count: number }
  | { t: "harvest"; count: number }
  | { t: "feed"; count: number }
  | { t: "master" };

export type QuestReward = { cubes?: number; coins?: number; unlock?: string };

export type QuestDef = { id: string; title: string; icon: string; goal: QuestGoal; reward: QuestReward };

export type QuestFacts = {
  partCounts: Record<string, number>;
  hasRoom: boolean;
  sites: string[];
  caught: number;
  harvests: number;
  feeds: number;
  badges: string[];
};

export function questProgress(q: QuestDef, f: QuestFacts): { have: number; need: number } {
  const g = q.goal;
  switch (g.t) {
    case "part":
      return { have: Math.min(g.count, f.partCounts[g.part] ?? 0), need: g.count };
    case "room":
      return { have: f.hasRoom ? 1 : 0, need: 1 };
    case "site":
      return { have: f.sites.includes(g.id) ? 1 : 0, need: 1 };
    case "caught":
      return { have: Math.min(g.count, f.caught), need: g.count };
    case "harvest":
      return { have: Math.min(g.count, f.harvests), need: g.count };
    case "feed":
      return { have: Math.min(g.count, f.feeds), need: g.count };
    case "master":
      return { have: f.badges.length > 0 ? 1 : 0, need: 1 };
    default: {
      const _exhaustive: never = g;
      return _exhaustive;
    }
  }
}

export function isDone(q: QuestDef, f: QuestFacts) {
  const p = questProgress(q, f);
  return p.have >= p.need;
}

/** Quests are shown one at a time, in order, until claimed. */
export function activeQuest(quests: QuestDef[], claimed: string[]): QuestDef | null {
  return quests.find((q) => !claimed.includes(q.id)) ?? null;
}
