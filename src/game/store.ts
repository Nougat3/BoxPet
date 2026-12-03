import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getNode, world } from "@/lib/world";
import { playSfx, setMuted } from "./audio";
import {
  BUILDINGS,
  DECOR,
  FOREST_START,
  VILLAGE_DEFAULT_ENTITIES,
  VILLAGE_PATHS,
  VILLAGE_START,
  footprintOf,
  isBuildingType,
} from "./content";
import { buildOccupancy, canPlace, footprintCenter } from "./grid";
import type { OutfitId } from "@/lib/types";
import type {
  ArriveAction,
  BuildingType,
  DecorType,
  Fx,
  FxKind,
  Modal,
  Placing,
  SceneId,
  Tile,
  VillageEntity,
} from "./types";

export const FIRST_CLEAR_ENERGY = 15;
export const FIRST_CLEAR_BUTTONS = 5;
export const REPLAY_ENERGY = 5;

const LEGACY_KEY = "minibox-world-progress-v1";

type Persisted = {
  robotId: string | null;
  outfit: OutfitId;
  careLevel: number;
  completedNodes: string[];
  unlockedParts: string[];
  stamps: string[];
  energy: number;
  pendingEnergy: number;
  buttons: number;
  entities: VillageEntity[];
  collected: string[];
  muted: boolean;
};

type Transient = {
  scene: SceneId;
  selectedId: string | null;
  modal: Modal | null;
  mode: "play" | "decorate";
  placing: Placing | null;
  fx: Fx[];
  toast: { id: number; text: string } | null;
  goal: { tile: Tile; action?: ArriveAction; nonce: number } | null;
  robotTile: Tile;
  bounce: { id: string; nonce: number } | null;
};

type Actions = {
  startNew: (robotId: string) => void;
  setScene: (scene: SceneId) => void;
  select: (id: string | null) => void;
  walkTo: (tile: Tile, action?: ArriveAction) => void;
  arrive: (action: ArriveAction) => void;
  setRobotTile: (tile: Tile) => void;
  openModal: (modal: Modal | null) => void;
  openBuilding: (entityId: string) => void;
  tapSurprise: (scene: SceneId, entity: VillageEntity) => void;
  completeChallenge: (nodeId: string, replay: boolean) => void;
  collectWell: () => void;
  upgrade: (entityId: string) => void;
  care: () => void;
  setOutfit: (outfit: OutfitId) => void;
  setMode: (mode: "play" | "decorate") => void;
  startPlacing: (type: DecorType | BuildingType, fromId?: string) => void;
  movePlacing: (tile: Tile) => void;
  confirmPlacing: () => void;
  cancelPlacing: () => void;
  removeEntity: (id: string) => void;
  pushFx: (kind: FxKind, pos: [number, number, number], text?: string) => void;
  showToast: (text: string) => void;
  toggleMute: () => void;
  migrateLegacy: () => void;
};

export type GameState = Persisted & Transient & Actions;

const initialPersisted: Persisted = {
  robotId: null,
  outfit: "default",
  careLevel: 0,
  completedNodes: [],
  unlockedParts: [],
  stamps: [],
  energy: 0,
  pendingEnergy: 0,
  buttons: 5,
  entities: VILLAGE_DEFAULT_ENTITIES,
  collected: [],
  muted: false,
};

let fxSeq = 1;
let toastSeq = 1;
let goalSeq = 1;
let entitySeq = 1;

export function houseLevel(entities: VillageEntity[]) {
  return entities.find((e) => e.type === "minibox_house")?.level ?? 1;
}

export function entityWorldPos(e: VillageEntity, lift = 1.5): [number, number, number] {
  const [w, h] = footprintOf(e.type);
  const [x, z] = footprintCenter(e.x, e.y, w, h);
  return [x, lift, z];
}

export function frontTile(e: { x: number; y: number }, w: number, h: number): Tile {
  return { x: e.x + Math.floor(w / 2), y: e.y + h };
}

export function villagePathKeys() {
  return new Set(VILLAGE_PATHS.map((t) => `${t.x},${t.y}`));
}

export function villageBlockers(entities: VillageEntity[]) {
  return entities
    .filter((e) => isBuildingType(e.type) || !DECOR[e.type as DecorType].walkable)
    .map((e) => {
      const [w, h] = footprintOf(e.type);
      return { id: e.id, x: e.x, y: e.y, w, h };
    });
}

export function allFootprints(entities: VillageEntity[]) {
  return entities.map((e) => {
    const [w, h] = footprintOf(e.type);
    return { id: e.id, x: e.x, y: e.y, w, h };
  });
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initialPersisted,
      scene: "village",
      selectedId: null,
      modal: null,
      mode: "play",
      placing: null,
      fx: [],
      toast: null,
      goal: null,
      robotTile: VILLAGE_START,
      bounce: null,

      startNew: (robotId) => {
        set({
          ...initialPersisted,
          muted: get().muted,
          robotId,
          scene: "village",
          selectedId: null,
          modal: null,
          mode: "play",
          placing: null,
          goal: null,
          robotTile: VILLAGE_START,
        });
      },

      setScene: (scene) => {
        set({
          scene,
          selectedId: null,
          mode: "play",
          placing: null,
          goal: null,
          modal: null,
          robotTile: scene === "village" ? VILLAGE_START : FOREST_START,
        });
        playSfx("success");
      },

      select: (id) => {
        set({ selectedId: id, bounce: id ? { id, nonce: Date.now() } : null });
        if (id) playSfx("select");
      },

      walkTo: (tile, action) => {
        set({ goal: { tile, action, nonce: goalSeq++ } });
      },

      setRobotTile: (tile) => set({ robotTile: tile }),

      arrive: (action) => {
        set({ goal: null });
        switch (action.kind) {
          case "openBuilding":
            get().openBuilding(action.entityId);
            return;
          case "openStation": {
            const area = world.areas[0];
            const index = area.nodes.findIndex((n) => n.nodeId === action.nodeId);
            const done = get().completedNodes.includes(action.nodeId);
            if (done) {
              set({ modal: { kind: "replayPrompt", nodeId: action.nodeId } });
              return;
            }
            const prev = index > 0 ? area.nodes[index - 1] : null;
            if (prev && !get().completedNodes.includes(prev.nodeId)) {
              get().showToast(`Auta ensin: ${prev.title}`);
              playSfx("error");
              return;
            }
            set({ modal: { kind: "challenge", nodeId: action.nodeId, replay: false } });
            playSfx("pop");
            return;
          }
          case "goHome":
            get().setScene("village");
            return;
          default: {
            const _exhaustive: never = action;
            return _exhaustive;
          }
        }
      },

      openModal: (modal) => set({ modal }),

      openBuilding: (entityId) => {
        const e = get().entities.find((x) => x.id === entityId);
        if (!e || !isBuildingType(e.type)) return;
        const def = BUILDINGS[e.type];
        switch (def.action) {
          case "care":
            set({ modal: { kind: "care" } });
            break;
          case "dress":
            set({ modal: { kind: "dress" } });
            break;
          case "collection":
            set({ modal: { kind: "collection" } });
            break;
          case "travel":
            get().setScene("forest");
            return;
          case "collect":
            get().collectWell();
            return;
          case "none":
            get().showToast(def.description);
            return;
          default: {
            const _exhaustive: never = def.action;
            return _exhaustive;
          }
        }
        playSfx("pop");
      },

      tapSurprise: (scene, entity) => {
        const key = `${scene}:${entity.id}`;
        const pos: [number, number, number] =
          scene === "village"
            ? entityWorldPos(entity, 1.2)
            : (() => {
                const [x, z] = footprintCenter(entity.x, entity.y, 1, 1);
                return [x, 1.2, z] as [number, number, number];
              })();
        set({ bounce: { id: entity.id, nonce: Date.now() } });
        if (get().collected.includes(key)) {
          playSfx("tap");
          return;
        }
        const gain = 2;
        set((s) => ({ collected: [...s.collected, key], buttons: s.buttons + gain }));
        get().pushFx("sparkle", pos);
        get().pushFx("text", pos, `+${gain} 🔘`);
        playSfx("collect");
      },

      completeChallenge: (nodeId, replay) => {
        const node = getNode(nodeId);
        if (!node) return;
        if (replay) {
          set((s) => ({
            pendingEnergy: s.pendingEnergy + REPLAY_ENERGY,
            modal: { kind: "reward", label: null, energy: REPLAY_ENERGY, buttons: 0 },
          }));
        } else {
          set((s) => ({
            completedNodes: s.completedNodes.includes(nodeId)
              ? s.completedNodes
              : [...s.completedNodes, nodeId],
            unlockedParts: s.unlockedParts.includes(node.reward.part)
              ? s.unlockedParts
              : [...s.unlockedParts, node.reward.part],
            stamps: s.stamps.includes(node.reward.stamp)
              ? s.stamps
              : [...s.stamps, node.reward.stamp],
            pendingEnergy: s.pendingEnergy + FIRST_CLEAR_ENERGY,
            buttons: s.buttons + FIRST_CLEAR_BUTTONS,
            modal: {
              kind: "reward",
              label: node.reward.label,
              energy: FIRST_CLEAR_ENERGY,
              buttons: FIRST_CLEAR_BUTTONS,
            },
          }));
        }
        const t = get().robotTile;
        const [rx, rz] = footprintCenter(t.x, t.y, 1, 1);
        get().pushFx("confetti", [rx, 1.5, rz]);
        get().pushFx("sparkle", [rx, 1, rz]);
        playSfx("success");
      },

      collectWell: () => {
        const well = get().entities.find((e) => e.type === "energy_well");
        const pending = get().pendingEnergy;
        if (!well) return;
        const pos = entityWorldPos(well, 2);
        if (pending <= 0) {
          get().showToast("Kaivo odottaa energiaa — auta olentoja metsässä!");
          playSfx("tap");
          return;
        }
        set((s) => ({ energy: s.energy + pending, pendingEnergy: 0 }));
        get().pushFx("sparkle", pos);
        get().pushFx("confetti", pos);
        get().pushFx("text", pos, `+${pending} 💎`);
        playSfx("collect");
      },

      upgrade: (entityId) => {
        const s = get();
        const e = s.entities.find((x) => x.id === entityId);
        if (!e || !isBuildingType(e.type)) return;
        const def = BUILDINGS[e.type];
        const level = e.level ?? 1;
        const next = def.levels[level];
        if (!next) return;
        const hl = houseLevel(s.entities);
        if (e.type !== "minibox_house" && level + 1 > hl) {
          s.showToast(`Päivitä ensin MiniBox-talo tasolle ${level + 1}`);
          playSfx("error");
          return;
        }
        if (s.energy < next.cost) {
          s.showToast(`Tarvitset ${next.cost - s.energy} 💎 lisää — kerää metsästä!`);
          playSfx("error");
          return;
        }
        set((st) => ({
          energy: st.energy - next.cost,
          entities: st.entities.map((x) => (x.id === entityId ? { ...x, level: level + 1 } : x)),
          bounce: { id: entityId, nonce: Date.now() },
        }));
        const pos = entityWorldPos(e, 1.5);
        get().pushFx("dust", [pos[0], 0.3, pos[2]]);
        get().pushFx("confetti", pos);
        get().pushFx("text", pos, `Taso ${level + 1}!`);
        get().showToast(`${def.name} taso ${level + 1}! ${next.unlocks}`);
        playSfx("upgrade");
      },

      care: () => {
        const stable = get().entities.find((e) => e.type === "robot_stable");
        const cap = 5 * (stable?.level ?? 1);
        if (get().careLevel >= cap) {
          get().showToast(
            cap < 10 ? "Päivitä Robottitalli, niin hoito voi kasvaa lisää!" : "Robotti on täydessä hehkussa!",
          );
          playSfx("tap");
          return;
        }
        set((s) => ({ careLevel: s.careLevel + 1 }));
        playSfx("pop");
      },

      setOutfit: (outfit) => {
        set({ outfit });
        playSfx("pop");
      },

      setMode: (mode) => {
        set({ mode, placing: null, selectedId: null });
        playSfx("tap");
      },

      startPlacing: (type, fromId) => {
        const s = get();
        let tile: Tile = { x: s.robotTile.x + 1, y: s.robotTile.y + 1 };
        if (fromId) {
          const e = s.entities.find((x) => x.id === fromId);
          if (e) tile = { x: e.x, y: e.y };
        }
        set({ placing: { type, fromId, tile }, selectedId: null });
        playSfx("tap");
      },

      movePlacing: (tile) => {
        const p = get().placing;
        if (!p) return;
        set({ placing: { ...p, tile } });
      },

      confirmPlacing: () => {
        const s = get();
        const p = s.placing;
        if (!p) return;
        const [w, h] = footprintOf(p.type);
        if (!canPlace(buildOccupancy(allFootprints(s.entities)), villagePathKeys(), p.tile.x, p.tile.y, w, h, p.fromId)) {
          s.showToast("Ei mahdu tähän — kokeile toista kohtaa");
          playSfx("error");
          return;
        }
        if (p.fromId) {
          set((st) => ({
            entities: st.entities.map((e) =>
              e.id === p.fromId ? { ...e, x: p.tile.x, y: p.tile.y } : e,
            ),
            placing: null,
          }));
        } else {
          const def = DECOR[p.type as DecorType];
          if (s.buttons < def.cost) {
            s.showToast(`Tarvitset ${def.cost - s.buttons} 🔘 lisää`);
            playSfx("error");
            return;
          }
          const id = `d${Date.now()}_${entitySeq++}`;
          set((st) => ({
            buttons: st.buttons - def.cost,
            entities: [...st.entities, { id, type: p.type, x: p.tile.x, y: p.tile.y }],
            placing: null,
          }));
        }
        const [x, z] = footprintCenter(p.tile.x, p.tile.y, w, h);
        get().pushFx("dust", [x, 0.2, z]);
        playSfx("place");
      },

      cancelPlacing: () => set({ placing: null }),

      removeEntity: (id) => {
        const e = get().entities.find((x) => x.id === id);
        if (!e || isBuildingType(e.type)) return;
        const refund = DECOR[e.type as DecorType].cost;
        set((s) => ({
          entities: s.entities.filter((x) => x.id !== id),
          buttons: s.buttons + refund,
          selectedId: null,
        }));
        get().pushFx("dust", entityWorldPos(e, 0.3));
        playSfx("tap");
      },

      pushFx: (kind, pos, text) => {
        const id = fxSeq++;
        set((s) => ({ fx: [...s.fx, { id, kind, pos, text }] }));
        window.setTimeout(() => {
          set((s) => ({ fx: s.fx.filter((f) => f.id !== id) }));
        }, kind === "text" ? 1400 : 1600);
      },

      showToast: (text) => {
        const id = toastSeq++;
        set({ toast: { id, text } });
        window.setTimeout(() => {
          if (get().toast?.id === id) set({ toast: null });
        }, 2800);
      },

      toggleMute: () => {
        const next = !get().muted;
        setMuted(next);
        set({ muted: next });
      },

      migrateLegacy: () => {
        if (get().robotId || typeof window === "undefined") return;
        try {
          const raw = window.localStorage.getItem(LEGACY_KEY);
          if (!raw) return;
          const old = JSON.parse(raw) as Partial<Persisted>;
          if (!old.robotId) return;
          set({
            robotId: old.robotId,
            outfit: (old.outfit as OutfitId) ?? "default",
            careLevel: Math.min(5, old.careLevel ?? 0),
            completedNodes: old.completedNodes ?? [],
            unlockedParts: old.unlockedParts ?? [],
            stamps: old.stamps ?? [],
            pendingEnergy: (old.completedNodes?.length ?? 0) * FIRST_CLEAR_ENERGY,
          });
          window.localStorage.removeItem(LEGACY_KEY);
        } catch {
          // corrupted legacy save: ignore
        }
      },
    }),
    {
      name: "minibox-world-v2",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): Persisted => ({
        robotId: s.robotId,
        outfit: s.outfit,
        careLevel: s.careLevel,
        completedNodes: s.completedNodes,
        unlockedParts: s.unlockedParts,
        stamps: s.stamps,
        energy: s.energy,
        pendingEnergy: s.pendingEnergy,
        buttons: s.buttons,
        entities: s.entities,
        collected: s.collected,
        muted: s.muted,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) setMuted(state.muted);
      },
    },
  ),
);
