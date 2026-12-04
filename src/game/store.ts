import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  createBattle,
  step,
  wildBattlePet,
  type BattleAction,
  type BattleEvent,
  type BattleKind,
  type BattleState,
  type Side,
} from "@/core/battle";
import { BADGES, CONTENT, getArea } from "@/core/content";
import { DAILY_CARE_BONUS, dayKey } from "@/core/economy";
import { addFriendship, applyCare, type CareAction } from "@/core/needs";
import { canEvolve, evolve } from "@/core/progression";
import { Rng, randomSeed } from "@/core/rng";
import { applyOfflineDecay, emptySave, migrateV2, startGame, type SaveV3 } from "@/core/save";
import { healTeam, settleBattle, teamCapacity, type BattleResult } from "@/core/settle";
import { availableMoves, maxHp } from "@/core/stats";
import type { PetSlot, TrainerLook, TrainerSlot } from "@/core/types";
import { key, sightTiles } from "@/core/world";
import { areaBlocked, areaMap } from "./areaMaps";
import { playSfx, setMuted } from "./audio";
import { describeEvent } from "./battleText";
import { BUILDINGS, DECOR, VILLAGE_DEFAULT_ENTITIES, VILLAGE_PATHS, VILLAGE_START, footprintOf, isBuildingType } from "./content";
import { AREA_GRID, buildOccupancy, canPlace, footprintCenter, occupancyOwners, tileToWorld } from "./grid";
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
  WildOnMap,
} from "./types";

const LEGACY_V2_KEY = "minibox-world-v2";
const SURPRISE_COINS = 5;

export type BattleView = {
  hp: Record<Side, number[]>;
  active: Record<Side, number>;
  charge: Record<Side, number>;
};

export type BattleAnim = { event: BattleEvent; side: Side | null; nonce: number };

export type BattleSession = {
  state: BattleState;
  view: BattleView;
  queue: BattleEvent[];
  busy: boolean;
  message: string;
  anim: BattleAnim | null;
  trainerId?: string;
  wildId?: string;
  legend?: boolean;
  turnNonce: number;
};

type Transient = {
  scene: SceneId;
  modal: Modal | null;
  selectedId: string | null;
  mode: "play" | "decorate";
  placing: Placing | null;
  fx: Fx[];
  toast: { id: number; text: string } | null;
  goal: { tile: Tile; action?: ArriveAction; nonce: number } | null;
  playerTile: Tile;
  bounce: { id: string; nonce: number } | null;
  battle: BattleSession | null;
  wilds: WildOnMap[];
  declined: string[];
  lastResult: BattleResult | null;
  evolveQueue: string[];
  careUid: string | null;
  careReaction: { kind: CareAction | "pet"; nonce: number } | null;
  exclaim: { trainerId: string; nonce: number } | null;
};

type Actions = {
  afterLoad: () => void;
  newGame: (trainer: { name: string; look: TrainerLook }, starter: string) => void;
  goVillage: () => void;
  travelTo: (areaId: string) => void;
  openCare: (uid: string) => void;
  walkTo: (tile: Tile, action?: ArriveAction) => void;
  stepOnto: (tile: Tile) => boolean;
  arrive: (action: ArriveAction) => void;
  openModal: (modal: Modal | null) => void;
  select: (id: string | null) => void;

  startWildBattle: (wildId: string) => void;
  startTrainerBattle: (trainerId: string) => void;
  startLegendBattle: () => void;
  declineTrainer: (trainerId: string) => void;
  battleAct: (action: BattleAction) => void;
  advanceBattle: () => number | null;
  leaveBattle: () => void;
  resolveEvolution: (uid: string, accept: boolean) => void;

  spawnWilds: () => void;
  respawnWild: () => void;
  moveWild: (id: string, tile: Tile) => void;
  openChest: (chestId: string) => void;
  clearObstacle: () => void;

  careAction: (uid: string, action: CareAction, itemId?: string) => void;
  petPet: (uid: string) => void;
  useItemOn: (uid: string, itemId: string) => void;

  buyItem: (id: string) => void;
  buyCard: (id: string) => void;
  buyCosmetic: (id: string) => void;
  equipTrainer: (slot: TrainerSlot, id: string | undefined) => void;
  equipPet: (uid: string, slot: PetSlot, id: string | undefined) => void;
  setGear: (uid: string, itemId: string | undefined) => void;
  toggleTeam: (uid: string) => void;
  makeLeader: (uid: string) => void;
  setMove: (uid: string, slot: number, moveId: string | null) => void;
  rename: (uid: string, name: string) => void;

  collectFountain: () => void;
  upgrade: (entityId: string) => void;
  tapSurprise: (entity: VillageEntity) => void;
  setMode: (mode: "play" | "decorate") => void;
  startPlacing: (type: DecorType | BuildingType, fromId?: string) => void;
  movePlacing: (tile: Tile) => void;
  confirmPlacing: () => void;
  cancelPlacing: () => void;
  removeEntity: (id: string) => void;

  pushFx: (kind: FxKind, pos: [number, number, number], text?: string) => void;
  showToast: (text: string) => void;
  toggleMute: () => void;
};

export type GameState = Omit<SaveV3, "entities"> & { entities: VillageEntity[] } & Transient & Actions;

let fxSeq = 1;
let toastSeq = 1;
let goalSeq = 1;
let entitySeq = 1;
let wildSeq = 1;
let nonceSeq = 1;

export function buildingLevel(entities: VillageEntity[], type: BuildingType) {
  return entities.find((e) => e.type === type)?.level ?? 1;
}

export function houseLevel(entities: VillageEntity[]) {
  return buildingLevel(entities, "minibox_house");
}

export function teamCap(entities: VillageEntity[]) {
  return teamCapacity(buildingLevel(entities, "robot_stable"));
}

export function fountainCut(entities: VillageEntity[]) {
  return buildingLevel(entities, "energy_well") >= 2 ? 0.25 : 0.15;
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

export function villageBlocked(entities: VillageEntity[]) {
  return buildOccupancy(villageBlockers(entities));
}

export function allFootprints(entities: VillageEntity[]) {
  return entities.map((e) => {
    const [w, h] = footprintOf(e.type);
    return { id: e.id, x: e.x, y: e.y, w, h };
  });
}

export function isAreaUnlocked(badges: string[], areaId: string) {
  const index = CONTENT.areas.findIndex((a) => a.areaId === areaId);
  if (index <= 0) return index === 0;
  const prev = CONTENT.areas[index - 1];
  return Boolean(prev.next && badges.includes(prev.next.requires));
}

function areaWorld(t: Tile, lift = 1.4): [number, number, number] {
  const [x, z] = tileToWorld(t.x, t.y, AREA_GRID);
  return [x, lift, z];
}

function emptyView(state: BattleState): BattleView {
  return {
    hp: { player: state.player.team.map((p) => p.hp), foe: state.foe.team.map((p) => p.hp) },
    active: { player: -1, foe: -1 },
    charge: { player: 0, foe: 0 },
  };
}

function applyEventToView(view: BattleView, e: BattleEvent): BattleView {
  const next: BattleView = {
    hp: { player: [...view.hp.player], foe: [...view.hp.foe] },
    active: { ...view.active },
    charge: { ...view.charge },
  };
  switch (e.t) {
    case "enter":
      next.active[e.side] = e.index;
      break;
    case "hit":
    case "heal":
      next.hp[e.side][next.active[e.side]] = e.hp;
      break;
    case "charge":
      next.charge[e.side] = e.value;
      break;
    case "item":
    case "move":
    case "stat":
    case "endure":
    case "capsule":
    case "tired":
    case "needSwitch":
    case "end":
      break;
    default: {
      const _exhaustive: never = e;
      return _exhaustive;
    }
  }
  return next;
}

function eventSide(e: BattleEvent): Side | null {
  return "side" in e ? e.side : null;
}

function fromSave(save: SaveV3): Omit<SaveV3, "entities"> & { entities: VillageEntity[] } {
  return { ...save, entities: save.entities as VillageEntity[] };
}

const initialSave = fromSave(emptySave(VILLAGE_DEFAULT_ENTITIES));

const initialTransient: Transient = {
  scene: "village",
  modal: null,
  selectedId: null,
  mode: "play",
  placing: null,
  fx: [],
  toast: null,
  goal: null,
  playerTile: VILLAGE_START,
  bounce: null,
  battle: null,
  wilds: [],
  declined: [],
  lastResult: null,
  evolveQueue: [],
  careUid: null,
  careReaction: null,
  exclaim: null,
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => {
      const toast = (text: string, sfx: "error" | "tap" = "error") => {
        get().showToast(text);
        playSfx(sfx);
      };

      const updatePet = (uid: string, fn: (p: SaveV3["pets"][number]) => SaveV3["pets"][number]) =>
        set((s) => ({ pets: s.pets.map((p) => (p.uid === uid ? fn(p) : p)) }));

      const saveOf = (s: GameState): SaveV3 => ({
        version: 3,
        trainer: s.trainer,
        coins: s.coins,
        pets: s.pets,
        team: s.team,
        inventory: s.inventory,
        moveCards: s.moveCards,
        cosmetics: s.cosmetics,
        badges: s.badges,
        defeated: s.defeated,
        openedChests: s.openedChests,
        clearedObstacles: s.clearedObstacles,
        seen: s.seen,
        caught: s.caught,
        currentArea: s.currentArea,
        entities: s.entities,
        fountain: s.fountain,
        lastSeen: s.lastSeen,
        lastDailyCare: s.lastDailyCare,
        muted: s.muted,
      });

      const beginBattle = (
        kind: BattleKind,
        foes: ReturnType<typeof wildBattlePet>[],
        ai: BattleState["ai"],
        extra: Pick<BattleSession, "trainerId" | "wildId" | "legend">,
      ) => {
        const s = get();
        const party = s.team.map((uid) => s.pets.find((p) => p.uid === uid)!).filter(Boolean);
        if (!party.some((p) => p.hp > 0)) {
          toast("Kaverisi ovat väsyneitä. Käy kotona lepäämässä!");
          return;
        }
        const ordered = [...party.filter((p) => p.hp > 0), ...party.filter((p) => p.hp <= 0)];
        const { state, events } = createBattle({ content: CONTENT, kind, party: ordered, foes, seed: randomSeed(), ai });
        for (const f of foes) if (!s.seen.includes(f.species)) set((st) => ({ seen: [...st.seen, f.species] }));
        set({
          scene: "battle",
          modal: null,
          goal: null,
          exclaim: null,
          battle: {
            state,
            view: emptyView(state),
            queue: events,
            busy: true,
            message: "",
            anim: null,
            turnNonce: nonceSeq++,
            ...extra,
          },
        });
        playSfx("select");
      };

      return {
        ...initialSave,
        ...initialTransient,

        afterLoad: () => {
          const s = get();
          let save = saveOf(s);
          if (!save.trainer && typeof window !== "undefined") {
            try {
              const raw = window.localStorage.getItem(LEGACY_V2_KEY);
              const legacy = raw ? (JSON.parse(raw) as { state?: Parameters<typeof migrateV2>[1] }) : null;
              const migrated = legacy?.state
                ? migrateV2(CONTENT, legacy.state, VILLAGE_DEFAULT_ENTITIES, Date.now())
                : null;
              if (migrated) {
                save = migrated;
                window.localStorage.removeItem(LEGACY_V2_KEY);
              }
            } catch {
              // unreadable legacy save: start fresh
            }
          }
          save = applyOfflineDecay(save, Date.now());
          setMuted(save.muted);
          set({ ...fromSave(save), ...initialTransient });
        },

        newGame: (trainer, starter) => {
          const base = emptySave(VILLAGE_DEFAULT_ENTITIES);
          const save = startGame(CONTENT, base, trainer, starter, Date.now());
          set({ ...fromSave(save), muted: get().muted, ...initialTransient });
          playSfx("success");
        },

        goVillage: () => {
          const healed = healTeam(CONTENT, saveOf(get()));
          set({
            pets: healed.pets,
            scene: "village",
            modal: null,
            goal: null,
            battle: null,
            wilds: [],
            selectedId: null,
            mode: "play",
            placing: null,
            playerTile: VILLAGE_START,
            careUid: null,
          });
          playSfx("success");
        },

        travelTo: (areaId) => {
          const area = getArea(areaId);
          if (!area || !isAreaUnlocked(get().badges, areaId)) {
            toast("Tämä alue aukeaa, kun voitat edellisen alueen mestarin.");
            return;
          }
          set({
            currentArea: areaId,
            scene: "area",
            modal: null,
            goal: null,
            selectedId: null,
            playerTile: { x: area.spawn[0], y: area.spawn[1] },
            declined: [],
            wilds: [],
            careUid: null,
          });
          get().spawnWilds();
          playSfx("success");
        },

        openCare: (uid) => {
          set({ scene: "care", careUid: uid, modal: null, selectedId: null, goal: null });
          playSfx("pop");
        },

        walkTo: (tile, action) => set({ goal: { tile, action, nonce: goalSeq++ } }),

        stepOnto: (tile) => {
          set({ playerTile: tile });
          const s = get();
          if (s.scene !== "area" || s.modal) return false;
          const area = getArea(s.currentArea);
          if (!area) return false;
          for (const t of area.trainers) {
            if (s.defeated.includes(t.id) || s.declined.includes(t.id)) continue;
            if (sightTiles(t.at, t.facing, t.sight).some(([x, y]) => x === tile.x && y === tile.y)) {
              set({ goal: null, exclaim: { trainerId: t.id, nonce: nonceSeq++ } });
              playSfx("upgrade");
              window.setTimeout(() => {
                if (get().scene === "area") set({ modal: { kind: "dialog", trainerId: t.id, spotted: true } });
              }, 650);
              return true;
            }
          }
          const wild = s.wilds.find((w) => w.tile.x === tile.x && w.tile.y === tile.y);
          if (wild) {
            get().startWildBattle(wild.id);
            return true;
          }
          return false;
        },

        arrive: (action) => {
          set({ goal: null });
          const s = get();
          const area = getArea(s.currentArea);
          switch (action.kind) {
            case "openBuilding": {
              const e = s.entities.find((x) => x.id === action.entityId);
              if (!e || !isBuildingType(e.type)) return;
              const def = BUILDINGS[e.type];
              switch (def.action) {
                case "wardrobe":
                  set({ modal: { kind: "wardrobe" } });
                  break;
                case "pethome":
                  set({ modal: { kind: "team" } });
                  break;
                case "shop":
                  set({ modal: { kind: "shop", tab: "items" } });
                  break;
                case "dex":
                  set({ modal: { kind: "dex" } });
                  break;
                case "worldmap":
                  set({ modal: { kind: "worldmap" } });
                  break;
                case "collect":
                  get().collectFountain();
                  return;
                default: {
                  const _exhaustive: never = def.action;
                  return _exhaustive;
                }
              }
              playSfx("pop");
              return;
            }
            case "talk":
              set({ modal: { kind: "dialog", trainerId: action.trainerId, spotted: false } });
              playSfx("pop");
              return;
            case "chest":
              get().openChest(action.chestId);
              return;
            case "obstacle":
              get().clearObstacle();
              return;
            case "shop":
              set({ modal: { kind: "shop", tab: "items" } });
              playSfx("pop");
              return;
            case "home":
              get().goVillage();
              return;
            case "gate": {
              if (!area?.next) return;
              if (!s.badges.includes(area.next.requires)) {
                const master = CONTENT.trainers[area.master.id];
                toast(`Portti aukeaa ${BADGES[area.next.requires].name}lla. Voita ensin ${master.title} ${master.name}!`);
                return;
              }
              get().travelTo(area.next.areaId);
              return;
            }
            case "legend":
              get().startLegendBattle();
              return;
            case "wild":
              get().startWildBattle(action.wildId);
              return;
            case "pet":
              get().openCare(action.uid);
              return;
            default: {
              const _exhaustive: never = action;
              return _exhaustive;
            }
          }
        },

        openModal: (modal) => set({ modal }),

        select: (id) => {
          set({ selectedId: id, bounce: id ? { id, nonce: Date.now() } : null });
          if (id) playSfx("select");
        },

        startWildBattle: (wildId) => {
          const wild = get().wilds.find((w) => w.id === wildId);
          if (!wild) return;
          beginBattle("wild", [wildBattlePet(CONTENT, wild.species, wild.level, wild.id)], "wild", { wildId });
        },

        startTrainerBattle: (trainerId) => {
          const t = CONTENT.trainers[trainerId];
          if (!t) return;
          const foes = t.team.map((m, i) => wildBattlePet(CONTENT, m.species, m.level, `${t.id}${i}`));
          beginBattle(t.kind === "master" ? "master" : "trainer", foes, t.ai, { trainerId });
        },

        startLegendBattle: () => {
          const s = get();
          const area = getArea(s.currentArea);
          if (!area?.legend) return;
          if (!s.badges.includes(area.legend.requires)) {
            set({
              modal: {
                kind: "info",
                emoji: "💠",
                title: "Uinuva valo",
                text: "Jokin suuri nukkuu tässä. Se herää vasta, kun Suurmestari Tammi on voitettu.",
              },
            });
            return;
          }
          if (s.caught.includes(area.legend.species)) {
            toast("Metsän Ydin on jo kaverisi! 💠", "tap");
            return;
          }
          beginBattle("wild", [wildBattlePet(CONTENT, area.legend.species, area.legend.level, "legend")], "smart", {
            legend: true,
          });
        },

        declineTrainer: (trainerId) => set((s) => ({ declined: [...s.declined, trainerId], modal: null })),

        battleAct: (action) => {
          const b = get().battle;
          if (!b || b.busy) return;
          const s = get();
          if (action.kind === "capsule" || action.kind === "item") {
            if ((s.inventory[action.item] ?? 0) <= 0) {
              toast(`Sinulla ei ole: ${CONTENT.items[action.item].name}`);
              return;
            }
          }
          const r = step(b.state, action, CONTENT);
          if (r.events.length === 0) {
            playSfx("error");
            return;
          }
          if (action.kind === "capsule" || action.kind === "item") {
            set((st) => ({ inventory: { ...st.inventory, [action.item]: (st.inventory[action.item] ?? 1) - 1 } }));
          }
          set({ battle: { ...b, state: r.state, queue: r.events, busy: true, turnNonce: nonceSeq++ } });
        },

        advanceBattle: () => {
          const b = get().battle;
          if (!b) return null;
          const [e, ...rest] = b.queue;
          if (!e) {
            const hp = { player: b.state.player.team.map((p) => p.hp), foe: b.state.foe.team.map((p) => p.hp) };
            set({ battle: { ...b, busy: false, view: { ...b.view, hp } } });
            if (b.state.phase === "ended") finish();
            return null;
          }
          const view = applyEventToView(b.view, e);
          const trainerName = b.trainerId ? CONTENT.trainers[b.trainerId].name : undefined;
          const { text, ms } = describeEvent(e, b.state, view.active, trainerName);
          set({
            battle: {
              ...b,
              queue: rest,
              view,
              message: text ?? b.message,
              anim: ms > 0 ? { event: e, side: eventSide(e), nonce: nonceSeq++ } : b.anim,
            },
          });
          switch (e.t) {
            case "move":
              playSfx(CONTENT.moves[e.move].category === "super" ? "upgrade" : "tap");
              break;
            case "hit":
              playSfx(e.eff === "super" ? "place" : "pop");
              break;
            case "heal":
            case "stat":
              playSfx("collect");
              break;
            case "tired":
              playSfx("error");
              break;
            case "end":
              playSfx(e.outcome === "won" || e.outcome === "caught" ? "success" : "tap");
              break;
            default:
              break;
          }
          return ms;
        },

        leaveBattle: () => {
          const s = get();
          const result = s.lastResult;
          set({ modal: null, battle: null, lastResult: null });
          if (result?.outcome === "tired") {
            get().goVillage();
            get().showToast("Kaverit väsähtivät ja lepäsivät kotona. Nyt taas täynnä puhtia!");
          } else {
            set({ scene: "area" });
          }
          if (result && result.evolutions.length > 0) {
            set({ evolveQueue: result.evolutions, modal: { kind: "evolve", uid: result.evolutions[0] } });
          }
        },

        resolveEvolution: (uid, accept) => {
          if (accept) {
            const pet = get().pets.find((p) => p.uid === uid);
            if (pet && canEvolve(CONTENT, pet)) {
              updatePet(uid, (p) => evolve(CONTENT, p));
              playSfx("upgrade");
            }
          }
          const rest = get().evolveQueue.filter((x) => x !== uid);
          set({ evolveQueue: rest, modal: rest[0] ? { kind: "evolve", uid: rest[0] } : null });
        },

        spawnWilds: () => {
          const s = get();
          const area = getArea(s.currentArea);
          if (!area) return;
          const map = areaMap(area.areaId);
          const blocked = areaBlocked(area.areaId, s.clearedObstacles);
          const rng = new Rng(randomSeed());
          const free = map.grassTiles.filter(([x, y]) => !blocked.has(key(x, y)));
          const wilds: WildOnMap[] = [];
          const taken = new Set<string>();
          for (let i = 0; i < area.wild.maxOnMap && free.length > 0; i += 1) {
            const [x, y] = rng.pick(free);
            if (taken.has(key(x, y))) continue;
            taken.add(key(x, y));
            const entry = rng.weighted(area.wild.table);
            wilds.push({
              id: `w${wildSeq++}`,
              species: entry.species,
              level: rng.int(entry.levels[0], entry.levels[1]),
              tile: { x, y },
            });
          }
          set({ wilds });
        },

        respawnWild: () => {
          const s = get();
          const area = getArea(s.currentArea);
          if (!area || s.scene !== "area" || s.wilds.length >= area.wild.maxOnMap) return;
          const map = areaMap(area.areaId);
          const blocked = areaBlocked(area.areaId, s.clearedObstacles);
          const rng = new Rng(randomSeed());
          const occupied = new Set(s.wilds.map((w) => key(w.tile.x, w.tile.y)));
          const near = (x: number, y: number) => Math.hypot(x - s.playerTile.x, y - s.playerTile.y) < 4;
          const free = map.grassTiles.filter(
            ([x, y]) => !blocked.has(key(x, y)) && !occupied.has(key(x, y)) && !near(x, y),
          );
          if (free.length === 0) return;
          const [x, y] = rng.pick(free);
          const entry = rng.weighted(area.wild.table);
          set({
            wilds: [
              ...s.wilds,
              { id: `w${wildSeq++}`, species: entry.species, level: rng.int(entry.levels[0], entry.levels[1]), tile: { x, y } },
            ],
          });
        },

        moveWild: (id, tile) => set((s) => ({ wilds: s.wilds.map((w) => (w.id === id ? { ...w, tile } : w)) })),

        openChest: (chestId) => {
          const s = get();
          const area = getArea(s.currentArea);
          if (!area) return;
          const chest = [...area.chests, area.secret].find((c) => c.id === chestId);
          if (!chest) return;
          const pos = area.secret.id === chestId ? areaMap(area.areaId).loot : (chest as { at: [number, number] }).at;
          if (s.openedChests.includes(chestId)) {
            toast("Tämä arkku on jo tyhjä.", "tap");
            return;
          }
          const coins = chest.coins ?? 0;
          set((st) => ({
            openedChests: [...st.openedChests, chestId],
            coins: st.coins + coins,
            inventory: chest.item ? { ...st.inventory, [chest.item]: (st.inventory[chest.item] ?? 0) + 1 } : st.inventory,
            cosmetics:
              chest.cosmetic && !st.cosmetics.includes(chest.cosmetic) ? [...st.cosmetics, chest.cosmetic] : st.cosmetics,
            modal: {
              kind: "loot",
              title: area.secret.id === chestId ? "Salainen aarre!" : "Aarrearkku!",
              coins,
              item: chest.item,
              cosmetic: chest.cosmetic,
            },
          }));
          const p = areaWorld({ x: pos[0], y: pos[1] });
          get().pushFx("confetti", p);
          get().pushFx("sparkle", p);
          if (coins) get().pushFx("text", p, `+${coins} 🪙`);
          playSfx("collect");
        },

        clearObstacle: () => {
          const s = get();
          const area = getArea(s.currentArea);
          if (!area || s.clearedObstacles.includes(area.secret.id)) return;
          const type = area.secret.clearedBy;
          const helper = s.team
            .map((uid) => s.pets.find((p) => p.uid === uid))
            .find((p) => p && CONTENT.species[p.species].type === type);
          const typeName = { kipina: "Kipinä 🔥", lehti: "Lehti 🍃", kide: "Kide 💧", nappi: "Nappi ⚙️" }[type];
          if (!helper) {
            set({
              modal: {
                kind: "info",
                emoji: "🤔",
                title: "Jokin on tiellä",
                text: `Tämän esteen saa raivattua ${typeName} -kaverin avulla. Nappaa sellainen ja ota se tiimiin!`,
              },
            });
            playSfx("tap");
            return;
          }
          set((st) => ({ clearedObstacles: [...st.clearedObstacles, area.secret.id] }));
          const [ox, oy] = areaMap(area.areaId).obstacle;
          const p = areaWorld({ x: ox, y: oy }, 0.6);
          get().pushFx("dust", p);
          get().pushFx("sparkle", p);
          get().showToast(`${helper.nickname} raivasi tien! Salainen paikka aukesi ✨`);
          playSfx("upgrade");
        },

        careAction: (uid, action, itemId) => {
          const s = get();
          const pet = s.pets.find((p) => p.uid === uid);
          if (!pet) return;
          let food: { hunger: number; joy: number } | undefined;
          if (action === "feed") {
            const item = itemId ? CONTENT.items[itemId] : undefined;
            if (!item?.food || (s.inventory[item.id] ?? 0) <= 0) {
              toast("Ruoka loppui — osta lisää Kauppakojusta!");
              return;
            }
            food = item.food;
            set((st) => ({ inventory: { ...st.inventory, [item.id]: st.inventory[item.id] - 1 } }));
          }
          const day = dayKey(Date.now());
          updatePet(uid, (p) => addFriendship({ ...p, needs: applyCare(p.needs, action, food) }, "care", day));
          set({ careReaction: { kind: action, nonce: nonceSeq++ } });
          if (s.lastDailyCare !== day) {
            set((st) => ({ coins: st.coins + DAILY_CARE_BONUS, lastDailyCare: day }));
            get().showToast(`Päivän hoitopalkkio: +${DAILY_CARE_BONUS} 🪙`);
            playSfx("collect");
          } else {
            playSfx(action === "sleep" ? "tap" : "pop");
          }
        },

        petPet: (uid) => {
          const day = dayKey(Date.now());
          updatePet(uid, (p) => addFriendship(p, "care", day));
          set({ careReaction: { kind: "pet", nonce: nonceSeq++ } });
          playSfx("pop");
        },

        useItemOn: (uid, itemId) => {
          const s = get();
          const item = CONTENT.items[itemId];
          const pet = s.pets.find((p) => p.uid === uid);
          if (!item?.healPct || !pet || (s.inventory[itemId] ?? 0) <= 0) return;
          const max = maxHp(CONTENT, pet);
          if (pet.hp >= max) {
            toast(`${pet.nickname} on jo täynnä puhtia.`, "tap");
            return;
          }
          updatePet(uid, (p) => ({ ...p, hp: Math.min(max, p.hp + Math.ceil(max * item.healPct!)) }));
          set((st) => ({ inventory: { ...st.inventory, [itemId]: st.inventory[itemId] - 1 } }));
          playSfx("collect");
        },

        buyItem: (id) => {
          const s = get();
          const item = CONTENT.items[id];
          if (!item) return;
          if ((item.badges ?? 0) > s.badges.length) return toast(`Vaatii ${item.badges} mestarimerkkiä.`);
          if (s.coins < item.price) return toast(`Tarvitset ${item.price - s.coins} 🪙 lisää.`);
          set((st) => ({ coins: st.coins - item.price, inventory: { ...st.inventory, [id]: (st.inventory[id] ?? 0) + 1 } }));
          playSfx("collect");
        },

        buyCard: (id) => {
          const s = get();
          const move = CONTENT.moves[id];
          if (!move?.card || s.moveCards.includes(id)) return;
          if (move.card.badges > s.badges.length) return toast(`Vaatii ${move.card.badges} mestarimerkkiä.`);
          if (s.coins < move.card.price) return toast(`Tarvitset ${move.card.price - s.coins} 🪙 lisää.`);
          set((st) => ({ coins: st.coins - move.card!.price, moveCards: [...st.moveCards, id] }));
          get().showToast(`Uusi iskukortti: ${move.name}! Opeta se Pettikodissa.`);
          playSfx("upgrade");
        },

        buyCosmetic: (id) => {
          const s = get();
          const c = CONTENT.cosmetics[id];
          if (!c || s.cosmetics.includes(id)) return;
          if ((c.badges ?? 0) > s.badges.length) return toast(`Vaatii ${c.badges} mestarimerkkiä.`);
          if (s.coins < c.price) return toast(`Tarvitset ${c.price - s.coins} 🪙 lisää.`);
          set((st) => ({ coins: st.coins - c.price, cosmetics: [...st.cosmetics, id] }));
          playSfx("upgrade");
        },

        equipTrainer: (slot, id) => {
          const t = get().trainer;
          if (!t) return;
          set({ trainer: { ...t, outfit: { ...t.outfit, [slot]: id } } });
          playSfx("pop");
        },

        equipPet: (uid, slot, id) => {
          updatePet(uid, (p) => ({ ...p, cosmetics: { ...p.cosmetics, [slot]: id } }));
          playSfx("pop");
        },

        setGear: (uid, itemId) => {
          const s = get();
          const pet = s.pets.find((p) => p.uid === uid);
          if (!pet) return;
          if (itemId && (s.inventory[itemId] ?? 0) <= 0) return;
          const inv = { ...s.inventory };
          if (pet.gear) inv[pet.gear] = (inv[pet.gear] ?? 0) + 1;
          if (itemId) inv[itemId] -= 1;
          set({ inventory: inv });
          updatePet(uid, (p) => ({ ...p, gear: itemId }));
          playSfx("pop");
        },

        toggleTeam: (uid) => {
          const s = get();
          if (s.team.includes(uid)) {
            if (s.team.length <= 1) return toast("Tiimissä pitää olla ainakin yksi kaveri.");
            set({ team: s.team.filter((x) => x !== uid) });
          } else {
            const cap = teamCap(s.entities);
            if (s.team.length >= cap) return toast(`Tiimiin mahtuu ${cap}. Päivitä Pettikoti, niin mahtuu enemmän!`);
            set({ team: [...s.team, uid] });
          }
          playSfx("pop");
        },

        makeLeader: (uid) => {
          const s = get();
          if (!s.team.includes(uid)) return;
          set({ team: [uid, ...s.team.filter((x) => x !== uid)] });
          playSfx("pop");
        },

        setMove: (uid, slot, moveId) => {
          const s = get();
          const pet = s.pets.find((p) => p.uid === uid);
          if (!pet) return;
          if (moveId && !availableMoves(CONTENT, pet, s.moveCards).includes(moveId)) return;
          let moves = [...pet.moves];
          if (moveId === null) {
            if (moves.length <= 1) return toast("Kaverilla pitää olla ainakin yksi isku.");
            moves.splice(slot, 1);
          } else {
            const existing = moves.indexOf(moveId);
            if (existing >= 0) moves[existing] = moves[slot];
            if (slot >= moves.length) moves.push(moveId);
            else moves[slot] = moveId;
            moves = moves.filter(Boolean).slice(0, 4);
          }
          updatePet(uid, (p) => ({ ...p, moves }));
          playSfx("pop");
        },

        rename: (uid, name) => {
          const clean = name.trim().slice(0, 14);
          if (!clean) return;
          updatePet(uid, (p) => ({ ...p, nickname: clean }));
        },

        collectFountain: () => {
          const s = get();
          const well = s.entities.find((e) => e.type === "energy_well");
          if (!well) return;
          const pos = entityWorldPos(well, 2);
          if (s.fountain <= 0) {
            toast("Suihkulähde täyttyy otteluiden kolikoista. Tule myöhemmin!", "tap");
            return;
          }
          const amount = s.fountain;
          set((st) => ({ coins: st.coins + amount, fountain: 0 }));
          get().pushFx("sparkle", pos);
          get().pushFx("confetti", pos);
          get().pushFx("text", pos, `+${amount} 🪙`);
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
          if (e.type !== "minibox_house" && level + 1 > houseLevel(s.entities)) {
            return toast(`Päivitä ensin MiniBox-koti tasolle ${level + 1}`);
          }
          if (s.coins < next.cost) return toast(`Tarvitset ${next.cost - s.coins} 🪙 lisää.`);
          set((st) => ({
            coins: st.coins - next.cost,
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

        tapSurprise: (entity) => {
          const s = get();
          const id = `village:${entity.id}`;
          set({ bounce: { id: entity.id, nonce: Date.now() } });
          if (s.openedChests.includes(id)) {
            playSfx("tap");
            return;
          }
          const pos = entityWorldPos(entity, 1.2);
          set((st) => ({ openedChests: [...st.openedChests, id], coins: st.coins + SURPRISE_COINS }));
          get().pushFx("sparkle", pos);
          get().pushFx("text", pos, `+${SURPRISE_COINS} 🪙`);
          playSfx("collect");
        },

        setMode: (mode) => {
          set({ mode, placing: null, selectedId: null });
          playSfx("tap");
        },

        startPlacing: (type, fromId) => {
          const s = get();
          let tile: Tile = { x: s.playerTile.x + 1, y: s.playerTile.y + 1 };
          if (fromId) {
            const e = s.entities.find((x) => x.id === fromId);
            if (e) tile = { x: e.x, y: e.y };
          }
          set({ placing: { type, fromId, tile }, selectedId: null });
          playSfx("tap");
        },

        movePlacing: (tile) => {
          const p = get().placing;
          if (p) set({ placing: { ...p, tile } });
        },

        confirmPlacing: () => {
          const s = get();
          const p = s.placing;
          if (!p) return;
          const [w, h] = footprintOf(p.type);
          if (!canPlace(occupancyOwners(allFootprints(s.entities)), villagePathKeys(), p.tile.x, p.tile.y, w, h, p.fromId)) {
            return toast("Ei mahdu tähän — kokeile toista kohtaa");
          }
          if (p.fromId) {
            set((st) => ({
              entities: st.entities.map((e) => (e.id === p.fromId ? { ...e, x: p.tile.x, y: p.tile.y } : e)),
              placing: null,
            }));
          } else {
            const def = DECOR[p.type as DecorType];
            if (s.coins < def.cost) return toast(`Tarvitset ${def.cost - s.coins} 🪙 lisää`);
            const id = `d${Date.now()}_${entitySeq++}`;
            set((st) => ({
              coins: st.coins - def.cost,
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
          set((s) => ({ entities: s.entities.filter((x) => x.id !== id), coins: s.coins + refund, selectedId: null }));
          get().pushFx("dust", entityWorldPos(e, 0.3));
          playSfx("tap");
        },

        pushFx: (kind, pos, text) => {
          const id = fxSeq++;
          set((s) => ({ fx: [...s.fx, { id, kind, pos, text }] }));
          window.setTimeout(() => set((s) => ({ fx: s.fx.filter((f) => f.id !== id) })), kind === "text" ? 1400 : 1600);
        },

        showToast: (text) => {
          const id = toastSeq++;
          set({ toast: { id, text } });
          window.setTimeout(() => {
            if (get().toast?.id === id) set({ toast: null });
          }, 3000);
        },

        toggleMute: () => {
          const next = !get().muted;
          setMuted(next);
          set({ muted: next });
        },
      };

      function finish() {
        const s = get();
        const b = s.battle;
        if (!b) return;
        const { save, result } = settleBattle(CONTENT, saveOf(s), b.state, {
          trainerId: b.trainerId,
          stableLevel: buildingLevel(s.entities, "robot_stable"),
          fountainCut: fountainCut(s.entities),
          now: Date.now(),
          day: dayKey(Date.now()),
        });
        const removeWild = b.wildId && (result.outcome === "won" || result.outcome === "caught");
        set({
          ...fromSave(save),
          lastResult: result,
          modal: { kind: "results" },
          wilds: removeWild ? s.wilds.filter((w) => w.id !== b.wildId) : s.wilds,
          declined: b.trainerId && result.outcome !== "won" ? [...s.declined, b.trainerId] : s.declined,
        });
      }
    },
    {
      name: "boxpets-save-v3",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): SaveV3 => ({
        version: 3,
        trainer: s.trainer,
        coins: s.coins,
        pets: s.pets,
        team: s.team,
        inventory: s.inventory,
        moveCards: s.moveCards,
        cosmetics: s.cosmetics,
        badges: s.badges,
        defeated: s.defeated,
        openedChests: s.openedChests,
        clearedObstacles: s.clearedObstacles,
        seen: s.seen,
        caught: s.caught,
        currentArea: s.currentArea,
        entities: s.entities,
        fountain: s.fountain,
        lastSeen: Date.now(),
        lastDailyCare: s.lastDailyCare,
        muted: s.muted,
      }),
    },
  ),
);

export function teamPets(s: Pick<GameState, "team" | "pets">) {
  return s.team.map((uid) => s.pets.find((p) => p.uid === uid)).filter((p): p is SaveV3["pets"][number] => Boolean(p));
}
