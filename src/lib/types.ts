export type Robot = {
  id: string;
  name: string;
  material: string;
  mood: string;
  superMove: string;
  color: string;
  emoji: string;
};

export type BuildRecipeTask = {
  type: "build_recipe";
  prompt: string;
  hint: string;
  blocks: number[];
  target: number;
};

export type HabitatItem = {
  id: string;
  label: string;
  emoji: string;
  habitat: string;
};

export type Habitat = {
  id: string;
  label: string;
  emoji: string;
};

export type HabitatSortTask = {
  type: "habitat_sort";
  prompt: string;
  hint: string;
  items: HabitatItem[];
  habitats: Habitat[];
};

export type Task = BuildRecipeTask | HabitatSortTask;

export type Reward = {
  part: string;
  stamp: string;
  label: string;
};

export type WorldNode = {
  nodeId: string;
  title: string;
  story: string;
  superMove: string;
  task: Task;
  reward: Reward;
};

export type WorldArea = {
  areaId: string;
  title: string;
  nodes: WorldNode[];
};

export type World = {
  worldId: string;
  title: string;
  locale: string;
  hubTheme: string;
  robots: Robot[];
  areas: WorldArea[];
};

export type Screen =
  | "title"
  | "companion"
  | "hub"
  | "forest"
  | "challenge"
  | "reward";

export type Progress = {
  robotId: string | null;
  completedNodes: string[];
  unlockedParts: string[];
  playerName: string;
};
