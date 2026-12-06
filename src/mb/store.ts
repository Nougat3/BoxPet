import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CONTENT as LEGACY } from "@/core/content";
import { Rng, randomSeed } from "@/core/rng";
import type { PetSlot } from "@/core/types";
import { playSfx, setMuted } from "@/game/audio";
import lines from "../../content/mb/lines.fi.json";
import { describe } from "./battleText";
import { active, createBattle, step, type BattleAction, type BattleEvent, type MbBattle, type Outcome, type Side } from "./core/battle";
import {
  canPlace,
  canPlacePrefab,
  expandPrefab,
  nextStackLevel,
  pickPart,
  refundOf,
  type BuildArea,
  type NewPart,
  type PartRow,
  type PlaceCtx,
  type PlaceFail,
} from "./core/build";
import {
  BEACON_MAX_WAITING,
  BEACON_MS,
  BEACON_SPECIES,
  beaconAttraction,
  beaconPick,
  cozyNest,
  FIELD_YIELD,
  fieldState,
  findRooms,
  NEST_REST,
  PLAY_AMOUNT,
} from "./core/buildings";
import { LINES, PARTS, PREFABS, QUESTS, SPECIES, SPECIES_LIST, WORLD, MOVES } from "./core/content";
import { ftueNext, inWorld, type FtueEvent } from "./core/ftue";
import { buildNav, reachable, type Nav } from "./core/nav";
import { care, tickNeeds, tire, type CareKind } from "./core/needs";
import { addXp, canEvolve, evolve, newPet, TEAM_MAX, xpForWin } from "./core/progression";
import { activeQuest, isDone, type QuestFacts } from "./core/quests";
import {
  CREATIVE_CUBES,
  CUBE_PACK,
  dayKey,
  emptySave,
  ITEMS,
  legacyFriends,
  PET_COSMETICS_FOR_SALE,
  type AvatarLook,
  type MbSave,
  type ParentSettings,
} from "./core/save";
import type { Dir, Rot, Tile } from "./core/types";
import { groundInfo, inRect, key, plotArea, siteArea, toRect, type WildZone } from "./core/world";
import { player, setPlayer, tileOf } from "./input";
import { setVoiceEnabled, speak } from "./voice";

export type LineKey = keyof typeof lines;

export type Interact =
  | { t: "npc"; id: string }
  | { t: "chest"; id: string }
  | { t: "site"; id: string }
  | { t: "wild"; id: string }
  | { t: "part"; uid: string }
  | { t: "pet"; uid: string };

export type Modal =
  | { k: "care"; uid: string }
  | { k: "team" }
  | { k: "dex" }
  | { k: "shop" }
  | { k: "workshop" }
  | { k: "parent" }
  | { k: "menu" }
  | { k: "nest"; partUid: string }
  | { k: "loot"; title: string; cubes: number; coins: number }
  | { k: "evolve"; uid: string; from: string }
  | { k: "caught"; uid: string }
  | { k: "master" }
  | { k: "result"; outcome: Outcome; master: boolean; xp: number; coins: number; cubes: number }
  | { k: "limit" };

export type BuildTab = "heita" | "palat" | "sisusta";
export type BuildTool = { k: "part"; part: string; rot: Rot; material: string } | { k: "prefab"; prefab: string; rot: Rot } | { k: "remove" };
export type BuildState = {
  area: string;
  tab: BuildTab;
  tool: BuildTool | null;
  hover: { x: number; y: number; edge: Dir | null } | null;
  prefabAt: Tile | null;
};

export type WildOnMap = { id: string; species: string; level: number; zone: string; home: Tile };
export type FxKind = "confetti" | "dust" | "sparkle" | "text" | "hearts";
export type Fx = { id: number; kind: FxKind; pos: [number, number, number]; text?: string };
export type ThrowAnim = { id: number; from: [number, number, number]; to: [number, number, number]; start: number; dur: number };

export type BattleView = { hp: Record<Side, number[]>; active: Record<Side, number> };
export type BattleSession = {
  state: MbBattle;
  queue: BattleEvent[];
  busy: boolean;
  fast: boolean;
  message: string;
  anim: { event: BattleEvent; nonce: number; ms: number } | null;
  view: BattleView;
  wildId?: string;
  treatsUsed: number;
};

type Transient = {
  view: "world" | "battle";
  mode: "play" | "build";
  build: BuildState | null;
  modal: Modal | null;
  guide: { text: string; nonce: number } | null;
  toast: { text: string; nonce: number } | null;
  goal: { tile: Tile; action?: Interact; nonce: number } | null;
  wilds: WildOnMap[];
  fx: Fx[];
  throwAnim: ThrowAnim | null;
  born: Record<string, number>;
  battle: BattleSession | null;
  cooldownUntil: number;
  bounce: { id: string; nonce: number } | null;
  shake: { nonce: number; reason: PlaceFail } | null;
  hydrated: boolean;
};

type Actions = {
  afterLoad: () => void;
  newGame: () => void;
  /** Imagination sandbox: free build, soft guide, no story gate. */
  startCreative: () => void;
  ftueEvent: (e: FtueEvent) => void;
  chooseAvatar: (look: AvatarLook) => void;
  hatch: (species: string, nickname: string) => void;
  tick: (ms: number) => void;
  say: (k: LineKey, vars?: Record<string, string>) => void;
  repeatGuide: () => void;
  closeGuide: () => void;
  toastMsg: (text: string) => void;
  walkTo: (tile: Tile, action?: Interact) => void;
  clearGoal: () => void;
  interact: (target: Interact) => void;
  collectCube: (index: number) => void;
  openModal: (m: Modal | null) => void;

  startWild: (wildId: string) => void;
  startMaster: () => void;
  battleAct: (a: BattleAction) => void;
  advanceBattle: () => number | null;
  skipBattle: () => void;
  leaveBattle: () => void;

  careFor: (uid: string, kind: CareKind) => void;
  petPet: (uid: string) => void;
  toggleTeam: (uid: string) => void;
  makeLeader: (uid: string) => void;
  rename: (uid: string, name: string) => void;
  buy: (item: string) => void;
  buyCubes: () => void;
  buyCosmetic: (id: string) => void;
  equip: (uid: string, slot: PetSlot, id: string | undefined) => void;
  claimQuest: () => void;

  enterBuild: (area: string) => void;
  exitBuild: () => void;
  setTab: (tab: BuildTab) => void;
  setTool: (tool: BuildTool | null) => void;
  rotateTool: () => void;
  setMaterial: (m: string) => void;
  hoverBuild: (t: { x: number; y: number; edge: Dir | null } | null) => void;
  tapBuild: (t: { x: number; y: number; edge: Dir | null }) => void;
  throwPrefab: () => void;

  restInNest: (partUid: string, petUid: string) => void;
  tapField: (uid: string) => void;
  playground: () => void;
  lightBeacon: () => void;
  craft: (recipe: string) => void;

  setSetting: <K extends keyof ParentSettings>(k: K, v: ParentSettings[K]) => void;
  resetAll: () => void;
  skipFtue: () => void;
  unlockLimit: () => void;

  pushFx: (kind: FxKind, pos: [number, number, number], text?: string) => void;
};

export type MbState = MbSave & Transient & Actions;

export const HALF = WORLD.w / 2;
export const TEXT: Record<LineKey, string> = lines;

export function tileWorld(t: Tile, lift = 0): [number, number, number] {
  return [t.x + 0.5 - HALF, lift, t.y + 0.5 - HALF];
}

let navCache: { parts: PartRow[]; nav: Nav } | null = null;
export const GROUND = groundInfo(WORLD);

export function allParts(parts: PartRow[]) {
  return [...WORLD.worldParts, ...parts];
}

export function navOf(parts: PartRow[]): Nav {
  if (navCache?.parts !== parts) navCache = { parts, nav: buildNav(WORLD, allParts(parts), PARTS) };
  return navCache.nav;
}

export function areaOf(id: string, creative = false): BuildArea {
  if (id === "plot") return plotArea(WORLD, creative);
  const site = WORLD.def.sites.find((s) => s.id === id);
  return site ? siteArea(site) : plotArea(WORLD, creative);
}

export function surface(parts: PartRow[], x: number, y: number) {
  const c = navOf(parts).cells[y * WORLD.w + x];
  return c ? c.level : Math.max(0, WORLD.level[y * WORLD.w + x]);
}

export function questFacts(s: Pick<MbSave, "parts" | "sites" | "stats" | "badges">): QuestFacts {
  const partCounts: Record<string, number> = {};
  for (const p of s.parts) partCounts[p.part] = (partCounts[p.part] ?? 0) + 1;
  return {
    partCounts,
    hasRoom: findRooms(s.parts, PARTS).length > 0,
    sites: s.sites,
    caught: s.stats.caught,
    harvests: s.stats.harvests,
    feeds: s.stats.feeds,
    badges: s.badges,
  };
}

export function lineStages(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const line of LINES) out[line] = SPECIES_LIST.filter((s) => s.line === line).sort((a, b) => a.stage - b.stage).map((s) => s.id);
  return out;
}

function legacyInfo(id: string) {
  const def = LEGACY.species[id];
  if (!def) return null;
  let stage = 1;
  let cur = id;
  for (let guard = 0; guard < 4; guard += 1) {
    const prev = Object.values(LEGACY.species).find((s) => s.evolvesTo?.species === cur);
    if (!prev) break;
    stage += 1;
    cur = prev.id;
  }
  return { type: def.type, stage };
}

function fill(text: string, vars?: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vars?.[k] ?? "");
}

const PART_FAIL_TEXT: Record<PlaceFail, string> = {
  outside: "Tähän ei voi rakentaa tätä osaa.",
  occupied: "Paikka on jo varattu.",
  limit: "Tontti on täynnä osia.",
  noFloor: "Tämä tarvitsee lattian alle.",
  cubes: "Kuutiot loppuivat. Kerää keltaisia kuutioita!",
  locked: "Tämä avautuu tehtävästä.",
  blocksPath: "Polku pitää jättää vapaaksi.",
  ground: "Maa ei sovi tähän.",
};

export function failText(r: PlaceFail) {
  return PART_FAIL_TEXT[r];
}

let seq = 1;
const uid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

const transient: Transient = {
  view: "world",
  mode: "play",
  build: null,
  modal: null,
  guide: null,
  toast: null,
  goal: null,
  wilds: [],
  fx: [],
  throwAnim: null,
  born: {},
  battle: null,
  cooldownUntil: 0,
  bounce: null,
  shake: null,
  hydrated: false,
};

function saveOf(s: MbState): MbSave {
  return {
    version: 1,
    creative: s.creative,
    avatar: s.avatar,
    ftue: s.ftue,
    cubes: s.cubes,
    coins: s.coins,
    pets: s.pets,
    team: s.team,
    parts: s.parts,
    sites: s.sites,
    claimed: s.claimed,
    unlocked: s.unlocked,
    badges: s.badges,
    items: s.items,
    ownedCosmetics: s.ownedCosmetics,
    fields: s.fields,
    nests: s.nests,
    beaconLitAt: s.beaconLitAt,
    collectedCubes: s.collectedCubes,
    openedChests: s.openedChests,
    seen: s.seen,
    caughtSpecies: s.caughtSpecies,
    stats: s.stats,
    settings: s.settings,
    playDay: s.playDay,
    telemetry: s.telemetry,
  };
}

export type Recipe = { id: string; name: string; icon: string; cost: Record<string, number>; gives: { item?: string; amount: number; cubes?: number } };

export const RECIPES: Recipe[] = [
  { id: "herkku", name: "Herkkukeksi", icon: "🍪", cost: { omena: 2 }, gives: { item: "herkku", amount: 1 } },
  { id: "kuutiot", name: "Kuutiopaketti", icon: "🧊", cost: { omena: 3 }, gives: { amount: 0, cubes: 6 } },
];

export const CUBE_RESPAWN_MS = 10 * 60_000;
const BATTLE_COOLDOWN = 2500;

export const useMb = create<MbState>()(
  persist(
    (set, get) => {
      const fx = (kind: FxKind, pos: [number, number, number], text?: string) => get().pushFx(kind, pos, text);

      const updatePet = (id: string, fn: (p: MbSave["pets"][number]) => MbSave["pets"][number]) =>
        set((s) => ({ pets: s.pets.map((p) => (p.uid === id ? fn(p) : p)) }));

      const placeCtx = (s: MbState, area: BuildArea, free = false): PlaceCtx => ({
        defs: PARTS,
        area,
        ground: GROUND,
        cubes: s.cubes,
        unlocked: s.unlocked,
        free: free || s.creative,
      });

      const checkSites = () => {
        const s = get();
        const nav = navOf(s.parts);
        for (const site of WORLD.def.sites) {
          if (s.sites.includes(site.id)) continue;
          const from = { x: site.from[0], y: site.from[1] };
          const to = { x: site.to[0], y: site.to[1] };
          if (reachable(nav, from, to)) {
            set((st) => ({ sites: [...st.sites, site.id] }));
            const mid = tileWorld({ x: site.rect[0] + Math.floor(site.rect[2] / 2), y: site.rect[1] }, site.level + 1.2);
            fx("confetti", mid);
            fx("sparkle", mid);
            playSfx("upgrade");
            get().say("siteSolved", { place: site.opens });
            if (get().mode === "build" && get().build?.area === site.id) window.setTimeout(() => get().exitBuild(), 1200);
          }
        }
      };

      const telemetryFail = (r: PlaceFail) =>
        set((s) => ({
          telemetry: { ...s.telemetry, failedPlacements: { ...s.telemetry.failedPlacements, [r]: (s.telemetry.failedPlacements[r] ?? 0) + 1 } },
          shake: { nonce: Date.now(), reason: r },
        }));

      const spawnWild = (zone: WildZone, rng: Rng, avoid: Set<string>): WildOnMap | null => {
        const r = toRect(zone.rect);
        const tiles: Tile[] = [];
        for (let y = r.y; y < r.y + r.h; y += 1)
          for (let x = r.x; x < r.x + r.w; x += 1) {
            if (WORLD.kind[y * WORLD.w + x] === "tall" && !avoid.has(key(x, y))) tiles.push({ x, y });
          }
        if (tiles.length === 0) return null;
        const home = rng.pick(tiles);
        const entry = rng.weighted(zone.table);
        avoid.add(key(home.x, home.y));
        return { id: uid("w"), species: entry.species, level: rng.int(entry.levels[0], entry.levels[1]), zone: zone.id, home };
      };

      const refillWilds = () => {
        const s = get();
        const rng = new Rng(randomSeed());
        const avoid = new Set(s.wilds.map((w) => key(w.home.x, w.home.y)));
        const near = tileOf(player);
        for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) avoid.add(key(near.x + dx, near.y + dy));
        const next = [...s.wilds];
        for (const zone of WORLD.def.wildZones) {
          if (zone.id === "alku" && s.ftue !== "wild" && s.stats.caught > 0 && rng.next() < 0.7) continue;
          while (next.filter((w) => w.zone === zone.id).length < zone.max) {
            const w = spawnWild(zone, rng, avoid);
            if (!w) break;
            next.push(w);
          }
        }
        set({ wilds: next });
      };

      const beginBattle = (kind: "wild" | "master", foes: { uid: string; species: string; level: number }[], wildId?: string) => {
        const s = get();
        const party = s.team
          .map((id) => s.pets.find((p) => p.uid === id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
          .map((p) => ({ uid: p.uid, species: p.species, level: p.level, nickname: p.nickname }));
        if (party.length === 0) return;
        const { state, events } = createBattle({ species: SPECIES, moves: MOVES }, kind, party, foes, randomSeed());
        const seen = [...new Set([...s.seen, ...foes.map((f) => f.species)])];
        set({
          view: "battle",
          mode: "play",
          build: null,
          modal: null,
          goal: null,
          seen,
          telemetry: { ...s.telemetry, battles: s.telemetry.battles + 1 },
          battle: {
            state,
            queue: events,
            busy: true,
            fast: false,
            message: "",
            anim: null,
            view: { hp: { player: state.player.map((f) => f.max), foe: state.foe.map((f) => f.max) }, active: { player: -1, foe: -1 } },
            wildId,
            treatsUsed: 0,
          },
        });
        playSfx("select");
        if (kind === "wild" && s.stats.caught === 0) window.setTimeout(() => get().say("wildBattle"), 1800);
      };

      const finishBattle = () => {
        const s = get();
        const b = s.battle;
        if (!b) return;
        const outcome = b.state.outcome!;
        const foe = active(b.state, "foe");
        let xp = 0;
        let coins = 0;
        let cubes = 0;
        let pets = s.pets;
        const levelUps: string[] = [];
        if (outcome === "won" || outcome === "caught") {
          const foeLevel = Math.max(...b.state.foe.map((f) => f.level));
          xp = xpForWin(foeLevel) * (b.state.kind === "master" ? 3 : 1);
          coins = b.state.kind === "master" ? WORLD.def.master.reward.coins : 3 + foeLevel * 2;
          cubes = b.state.kind === "master" ? WORLD.def.master.reward.cubes : 2 + (foeLevel > 4 ? 2 : 1);
          pets = pets.map((p) => {
            if (!s.team.includes(p.uid)) return p;
            const r = addXp(p, xp);
            if (canEvolve(SPECIES, r.pet)) levelUps.push(p.uid);
            return { ...r.pet, needs: tire(r.pet.needs, 8), friendship: Math.min(100, r.pet.friendship + 2) };
          });
        } else {
          pets = pets.map((p) => (s.team.includes(p.uid) ? { ...p, needs: tire(p.needs, 5) } : p));
        }
        let caughtUid: string | null = null;
        let team = s.team;
        if (outcome === "caught") {
          const pet = newPet(SPECIES[foe.species], foe.level, uid("p"), Date.now());
          caughtUid = pet.uid;
          pets = [...pets, pet];
          if (team.length < TEAM_MAX) team = [...team, pet.uid];
        }
        const masterWon = b.state.kind === "master" && outcome === "won";
        set({
          pets,
          team,
          coins: s.coins + coins,
          cubes: s.cubes + cubes,
          wilds: b.wildId && outcome !== "fled" && outcome !== "lost" ? s.wilds.filter((w) => w.id !== b.wildId) : s.wilds,
          stats: {
            ...s.stats,
            caught: s.stats.caught + (outcome === "caught" ? 1 : 0),
            wins: s.stats.wins + (outcome === "won" ? 1 : 0),
          },
          caughtSpecies: outcome === "caught" && !s.caughtSpecies.includes(foe.species) ? [...s.caughtSpecies, foe.species] : s.caughtSpecies,
          badges: masterWon && !s.badges.includes(WORLD.def.master.badge) ? [...s.badges, WORLD.def.master.badge] : s.badges,
          modal: caughtUid ? { k: "caught", uid: caughtUid } : { k: "result", outcome, master: b.state.kind === "master", xp, coins, cubes },
        });
        evolveQueue = levelUps;
        if (outcome === "caught") {
          get().ftueEvent({ t: "caught" });
          playSfx("success");
        }
        if (masterWon) get().say("masterWin");
        if (outcome === "lost") {
          const tip =
            b.state.kind === "master"
              ? `${b.state.foe[b.state.active.foe].name} on ${b.state.foe[b.state.active.foe].type === "metsa" ? "Metsä-tyyppiä – Aurinko voittaa sen" : b.state.foe[b.state.active.foe].type === "aurinko" ? "Aurinko-tyyppiä – Vesi sammuttaa sen" : "Vesi-tyyppiä – Ukkonen voittaa sen"}`
              : "";
          get().say("lost");
          if (tip) window.setTimeout(() => get().say("masterTip", { tip }), 2600);
        }
      };

      let evolveQueue: string[] = [];

      const nextEvolution = () => {
        const id = evolveQueue.shift();
        if (!id) return false;
        const pet = get().pets.find((p) => p.uid === id);
        if (!pet || !canEvolve(SPECIES, pet)) return nextEvolution();
        const from = pet.species;
        updatePet(id, (p) => evolve(SPECIES, p));
        set({ modal: { k: "evolve", uid: id, from } });
        playSfx("upgrade");
        get().say("evolve", { pet: pet.nickname });
        return true;
      };

      return {
        ...emptySave(0),
        ...transient,

        afterLoad: () => {
          const s = get();
          setMuted(s.settings.muted);
          setVoiceEnabled(s.settings.voice);
          const day = dayKey(Date.now());
          set({
            ...transient,
            hydrated: true,
            creative: s.creative ?? false,
            playDay: s.playDay.day === day ? s.playDay : { day, ms: 0 },
            telemetry: { ...s.telemetry, sessions: s.telemetry.sessions + 1 },
          });
          setPlayer(WORLD.spawn);
          if (s.creative) {
            window.setTimeout(() => {
              get().enterBuild("plot");
              get().say("creativeWelcome");
            }, 500);
          } else if (s.ftue === "done" && s.pets.length > 0) {
            const leader = s.pets.find((p) => p.uid === s.team[0]);
            if (leader) window.setTimeout(() => get().say("welcomeBack", { pet: leader.nickname }), 1200);
          }
          if (!get().creative) refillWilds();
        },

        startCreative: () => {
          const avatar: AvatarLook = { skin: "#F6D2B5", hair: "#5A3E2B", shirt: "#E85A4F", pack: "#3FA7E8", hairStyle: "short" };
          const pet = { ...newPet(SPECIES.boksikoira, 3, uid("p"), Date.now(), "Kaveri"), friendship: 20 };
          const fresh = emptySave(Date.now());
          set({
            ...fresh,
            ...transient,
            hydrated: true,
            creative: true,
            ftue: "done",
            avatar,
            cubes: CREATIVE_CUBES,
            pets: [pet],
            team: [pet.uid],
            wilds: [],
          });
          setPlayer({ x: WORLD.plot.x + 4, y: WORLD.plot.y + 4 });
          window.setTimeout(() => {
            get().enterBuild("plot");
            get().say("creativeWelcome");
          }, 400);
        },

        newGame: () => {
          const s = get();
          const fresh = emptySave(Date.now());
          let raw: { state?: { pets?: { species: string; nickname: string; level: number; friendship?: number }[] } } | null = null;
          try {
            const text = window.localStorage.getItem("boxpets-save-v3");
            raw = text ? JSON.parse(text) : null;
          } catch {
            raw = null;
          }
          const friends = legacyFriends(raw?.state ?? null, legacyInfo, lineStages()).slice(0, 12);
          const pets = friends.map((f, i) => ({ ...newPet(SPECIES[f.species], f.level, `old${i}`, Date.now(), f.nickname), friendship: f.friendship }));
          set({ ...fresh, settings: s.settings, pets, ...transient, hydrated: true });
          setPlayer(WORLD.spawn);
          refillWilds();
        },

        ftueEvent: (e) => {
          const s = get();
          const next = ftueNext(s.ftue, e);
          if (next === s.ftue) return;
          set({ ftue: next, telemetry: { ...s.telemetry, ftueTimes: { ...s.telemetry.ftueTimes, [next]: Date.now() - s.telemetry.startedAt } } });
          switch (next) {
            case "throwHouse":
              setPlayer(WORLD.spawn);
              window.setTimeout(() => {
                get().say("throwHouse");
                get().enterBuild("plot");
                const P = WORLD.plot;
                set((st) => ({
                  build: st.build && { ...st.build, tab: "heita", tool: { k: "prefab", prefab: "pesamaja", rot: 0 }, prefabAt: { x: P.x + 7, y: P.y + 2 } },
                }));
              }, 600);
              break;
            case "addWindow": {
              get().say("addWindow");
              const P = WORLD.plot;
              const m = PREFABS.pesamaja.missing!;
              set((st) => ({
                build: st.build && {
                  ...st.build,
                  tab: "palat",
                  tool: { k: "part", part: m.part, rot: m.rot, material: "lankku" },
                  prefabAt: null,
                  hover: { x: P.x + 7 + m.x, y: P.y + 2 + m.y, edge: "S" },
                },
              }));
              break;
            }
            case "wild":
              window.setTimeout(() => {
                get().exitBuild();
                get().say("wild");
                refillWilds();
              }, 900);
              break;
            case "hook":
              window.setTimeout(() => {
                get().say("hook");
                get().ftueEvent({ t: "hookSeen" });
              }, 2500);
              break;
            case "avatar":
            case "cube":
            case "hatch":
            case "name":
            case "done":
              break;
            default: {
              const _exhaustive: never = next;
              return _exhaustive;
            }
          }
        },

        chooseAvatar: (look) => {
          set({ avatar: look });
          get().ftueEvent({ t: "avatarChosen" });
          playSfx("success");
        },

        hatch: (species, nickname) => {
          const s = get();
          const pet = { ...newPet(SPECIES[species], 3, uid("p"), Date.now(), nickname), friendship: 10 };
          const team = [pet.uid, ...s.team.filter((id) => s.pets.some((p) => p.uid === id))].slice(0, TEAM_MAX);
          set({ pets: [pet, ...s.pets], team, seen: [...new Set([...s.seen, species])], caughtSpecies: [...new Set([...s.caughtSpecies, species])] });
          get().ftueEvent({ t: "named" });
          playSfx("success");
        },

        tick: (ms) => {
          const s = get();
          if (!s.hydrated || !inWorld(s.ftue)) return;
          const now = Date.now();
          const day = dayKey(now);
          const playDay = s.playDay.day === day ? { day, ms: s.playDay.ms + ms } : { day, ms };
          const pets = s.pets.map((p) => {
            const resting = Object.values(s.nests).includes(p.uid);
            let needs = tickNeeds(p.needs, ms);
            let friendship = p.friendship;
            if (resting) {
              needs = care(needs, "rest", ms / 1000);
              const nestUid = Object.entries(s.nests).find(([, v]) => v === p.uid)?.[0];
              const nest = s.parts.find((r) => r.uid === nestUid);
              const cozy = nest ? cozyNest(findRooms(s.parts, PARTS), nest) : false;
              friendship = Math.min(100, friendship + (ms / 60_000) * (cozy ? 2 : 1));
            }
            return { ...p, needs, friendship };
          });
          const collectedCubes = Object.fromEntries(Object.entries(s.collectedCubes).filter(([, at]) => now - at < CUBE_RESPAWN_MS));
          set({ pets, playDay, collectedCubes, telemetry: { ...s.telemetry, playMs: s.telemetry.playMs + ms } });

          if (s.beaconLitAt && now - s.beaconLitAt >= BEACON_MS) {
            const waiting = s.wilds.filter((w) => w.zone === "tontti").length;
            if (waiting < BEACON_MAX_WAITING) {
              const type = beaconPick(beaconAttraction(s.parts, PARTS), Math.random());
              const species = BEACON_SPECIES[type];
              const beacon = s.parts.find((p) => PARTS[p.part].building === "beacon");
              const P = WORLD.plot;
              const nav = navOf(s.parts);
              const spots: Tile[] = [];
              for (let y = P.y; y < P.y + P.h; y += 1)
                for (let x = P.x; x < P.x + P.w; x += 1) if (nav.cells[y * WORLD.w + x] && (!beacon || Math.hypot(x - beacon.x, y - beacon.y) < 5)) spots.push({ x, y });
              if (spots.length > 0) {
                const home = spots[Math.floor(Math.random() * spots.length)];
                set((st) => ({
                  beaconLitAt: now,
                  wilds: [...st.wilds, { id: uid("w"), species, level: 3 + Math.floor(Math.random() * 3), zone: "tontti", home }],
                }));
                get().say("beacon");
              }
            } else {
              set({ beaconLitAt: now });
            }
          }

          if (s.settings.limit > 0 && playDay.ms >= s.settings.limit * 60_000 && s.modal?.k !== "limit" && s.view === "world") {
            set({ modal: { k: "limit" } });
            get().say("rest");
          }
          if (Math.random() < ms / 20_000) refillWilds();
        },

        say: (k, vars) => {
          const text = fill(TEXT[k], vars);
          set({ guide: { text, nonce: Date.now() } });
          if (get().settings.voice && !speak(text)) playSfx("pop");
        },

        repeatGuide: () => {
          const g = get().guide;
          if (g && !speak(g.text)) playSfx("pop");
        },

        closeGuide: () => set({ guide: null }),

        toastMsg: (text) => set({ toast: { text, nonce: Date.now() } }),

        walkTo: (tile, action) => set({ goal: { tile, action, nonce: Date.now() } }),

        clearGoal: () => set({ goal: null }),

        interact: (target) => {
          const s = get();
          set({ goal: null });
          switch (target.t) {
            case "npc": {
              const npc = WORLD.def.npcs.find((n) => n.id === target.id);
              if (!npc) return;
              set({ bounce: { id: npc.id, nonce: Date.now() } });
              switch (npc.role) {
                case "guide": {
                  const q = activeQuest(QUESTS, s.claimed);
                  if (q) get().say("mummo", { quest: q.title });
                  else get().say("mummoDone");
                  return;
                }
                case "shop":
                  set({ modal: { k: "shop" } });
                  get().say("shop");
                  return;
                case "master":
                  set({ modal: { k: "master" } });
                  playSfx("pop");
                  return;
                default: {
                  const _exhaustive: never = npc.role;
                  return _exhaustive;
                }
              }
            }
            case "chest": {
              const chest = WORLD.def.chests.find((c) => c.id === target.id);
              if (!chest || s.openedChests.includes(chest.id)) return;
              set({
                openedChests: [...s.openedChests, chest.id],
                cubes: s.cubes + chest.cubes,
                coins: s.coins + (chest.coins ?? 0),
                modal: { k: "loot", title: "Aarrearkku!", cubes: chest.cubes, coins: chest.coins ?? 0 },
              });
              const p = tileWorld({ x: chest.at[0], y: chest.at[1] }, surface(s.parts, chest.at[0], chest.at[1]) + 1);
              fx("confetti", p);
              fx("sparkle", p);
              playSfx("collect");
              return;
            }
            case "site": {
              if (s.sites.includes(target.id)) return;
              get().enterBuild(target.id);
              return;
            }
            case "wild":
              get().startWild(target.id);
              return;
            case "pet":
              set({ modal: { k: "care", uid: target.uid }, bounce: { id: target.uid, nonce: Date.now() } });
              playSfx("pop");
              return;
            case "part": {
              const row = s.parts.find((p) => p.uid === target.uid);
              const def = row ? PARTS[row.part] : undefined;
              if (!row || !def?.building) return;
              set({ bounce: { id: row.uid, nonce: Date.now() } });
              switch (def.building) {
                case "nest":
                  set({ modal: { k: "nest", partUid: row.uid } });
                  playSfx("pop");
                  return;
                case "field":
                  get().tapField(row.uid);
                  return;
                case "play":
                  get().playground();
                  return;
                case "workshop":
                  set({ modal: { k: "workshop" } });
                  playSfx("pop");
                  return;
                case "beacon":
                  get().lightBeacon();
                  return;
                default: {
                  const _exhaustive: never = def.building;
                  return _exhaustive;
                }
              }
            }
            default: {
              const _exhaustive: never = target;
              return _exhaustive;
            }
          }
        },

        collectCube: (index) => {
          const s = get();
          if (s.collectedCubes[index] !== undefined) return;
          const t = WORLD.cubeSpots[index];
          set({ collectedCubes: { ...s.collectedCubes, [index]: Date.now() }, cubes: s.cubes + 1 });
          fx("text", tileWorld(t, surface(s.parts, t.x, t.y) + 1.4), "+1 🧊");
          playSfx("collect");
        },

        openModal: (m) => {
          set({ modal: m });
          if (m === null) nextEvolution();
        },

        startWild: (wildId) => {
          const s = get();
          if (s.view !== "world" || s.mode !== "play" || s.modal || Date.now() < s.cooldownUntil) return;
          const w = s.wilds.find((x) => x.id === wildId);
          if (!w) return;
          beginBattle("wild", [{ uid: w.id, species: w.species, level: w.level }], w.id);
        },

        startMaster: () => {
          const team = WORLD.def.master.team.map((m, i) => ({ uid: `lehva${i}`, species: m.species, level: m.level }));
          beginBattle("master", team);
        },

        battleAct: (a) => {
          const s = get();
          const b = s.battle;
          if (!b || b.busy) return;
          if (a.t === "treat") {
            if ((s.items.herkku ?? 0) <= 0) {
              get().toastMsg("Herkut loppuivat. Osta lisää kaupasta!");
              playSfx("error");
              return;
            }
          }
          if (a.t === "throw" && s.cubes <= 0) {
            get().say("noCubes");
            playSfx("error");
            return;
          }
          const r = step({ species: SPECIES, moves: MOVES }, b.state, a);
          if (r.events.length === 0) {
            playSfx("error");
            return;
          }
          const items = a.t === "treat" ? { ...s.items, herkku: s.items.herkku - 1 } : s.items;
          const throwEvent = r.events.find((e) => e.t === "throw");
          const cubes = throwEvent?.t === "throw" && throwEvent.caught ? s.cubes - 1 : s.cubes;
          set({
            items,
            cubes,
            telemetry: a.t === "throw" ? { ...s.telemetry, throws: s.telemetry.throws + 1 } : s.telemetry,
            battle: { ...b, state: r.state, queue: r.events, busy: true, treatsUsed: b.treatsUsed + (a.t === "treat" ? 1 : 0) },
          });
        },

        advanceBattle: () => {
          const b = get().battle;
          if (!b) return null;
          const [e, ...rest] = b.queue;
          if (!e) {
            set({ battle: { ...b, busy: false, fast: false } });
            if (b.state.outcome) finishBattle();
            return null;
          }
          const view: BattleView = { hp: { player: [...b.view.hp.player], foe: [...b.view.hp.foe] }, active: { ...b.view.active } };
          switch (e.t) {
            case "enter":
              view.active[e.side] = e.index;
              break;
            case "hit":
            case "heal":
              view.hp[e.side][view.active[e.side]] = e.hp;
              break;
            case "move":
            case "buff":
            case "tired":
            case "treat":
            case "throw":
            case "end":
              break;
            default: {
              const _exhaustive: never = e;
              return _exhaustive;
            }
          }
          const { text, ms } = describe(e, b.state, view.active, b.fast);
          set({ battle: { ...b, queue: rest, view, message: text ?? b.message, anim: { event: e, nonce: Date.now() + Math.random(), ms } } });
          switch (e.t) {
            case "move":
              playSfx(MOVES[e.move].kind === "support" ? "collect" : "tap");
              break;
            case "hit":
              playSfx(e.eff === "super" ? "place" : "pop");
              break;
            case "throw":
              playSfx("select");
              window.setTimeout(() => playSfx(e.caught ? "success" : "error"), 1600);
              if (!e.caught) window.setTimeout(() => get().say("almost"), 1700);
              break;
            case "tired":
              playSfx("error");
              break;
            default:
              break;
          }
          return ms;
        },

        skipBattle: () => {
          const b = get().battle;
          if (b?.busy && !b.fast) set({ battle: { ...b, fast: true } });
        },

        leaveBattle: () => {
          set({ view: "world", battle: null, modal: null, cooldownUntil: Date.now() + BATTLE_COOLDOWN });
          if (!nextEvolution()) refillWilds();
        },

        careFor: (id, kind) => {
          const s = get();
          const pet = s.pets.find((p) => p.uid === id);
          if (!pet) return;
          switch (kind) {
            case "food":
              if ((s.items.omena ?? 0) <= 0) {
                get().say("needFood");
                return;
              }
              set((st) => ({ items: { ...st.items, omena: st.items.omena - 1 }, stats: { ...st.stats, feeds: st.stats.feeds + 1 } }));
              updatePet(id, (p) => ({ ...p, needs: care(p.needs, "food", 35), friendship: Math.min(100, p.friendship + 2) }));
              playSfx("collect");
              return;
            case "play":
              updatePet(id, (p) => ({ ...p, needs: care(p.needs, "play", 25), friendship: Math.min(100, p.friendship + 2) }));
              set({ bounce: { id, nonce: Date.now() } });
              playSfx("pop");
              return;
            case "rest": {
              const nest = s.parts.find((p) => PARTS[p.part].building === "nest" && !s.nests[p.uid]);
              const already = Object.values(s.nests).includes(id);
              if (already) {
                get().toastMsg(`${pet.nickname} lepää jo pesässä.`);
                return;
              }
              if (!nest) {
                if (s.parts.some((p) => PARTS[p.part].building === "nest")) get().toastMsg("Kaikki pesät ovat käytössä. Rakenna uusi pesä!");
                else get().say("needNest");
                return;
              }
              get().restInNest(nest.uid, id);
              return;
            }
            default: {
              const _exhaustive: never = kind;
              return _exhaustive;
            }
          }
        },

        petPet: (id) => {
          updatePet(id, (p) => ({ ...p, friendship: Math.min(100, p.friendship + 1), needs: care(p.needs, "play", 5) }));
          set({ bounce: { id, nonce: Date.now() } });
          playSfx("pop");
        },

        toggleTeam: (id) => {
          const s = get();
          if (s.team.includes(id)) {
            if (s.team.length <= 1) {
              get().toastMsg("Mukana pitää olla ainakin yksi kaveri.");
              return;
            }
            set({ team: s.team.filter((x) => x !== id) });
          } else {
            if (s.team.length >= TEAM_MAX) {
              get().say("full");
              return;
            }
            const nests = Object.fromEntries(Object.entries(s.nests).filter(([, v]) => v !== id));
            set({ team: [...s.team, id], nests });
          }
          playSfx("pop");
        },

        makeLeader: (id) => {
          const s = get();
          if (!s.team.includes(id)) return;
          set({ team: [id, ...s.team.filter((x) => x !== id)] });
          playSfx("pop");
        },

        rename: (id, name) => {
          const clean = name.trim().slice(0, 14);
          if (clean) updatePet(id, (p) => ({ ...p, nickname: clean }));
        },

        buy: (item) => {
          const s = get();
          const def = ITEMS[item];
          if (!def) return;
          if (s.coins < def.price) {
            get().toastMsg(`Tarvitset ${def.price - s.coins} 🪙 lisää.`);
            playSfx("error");
            return;
          }
          set({ coins: s.coins - def.price, items: { ...s.items, [item]: (s.items[item] ?? 0) + 1 } });
          playSfx("collect");
        },

        buyCubes: () => {
          const s = get();
          if (s.coins < CUBE_PACK.price) {
            get().toastMsg(`Tarvitset ${CUBE_PACK.price - s.coins} 🪙 lisää.`);
            playSfx("error");
            return;
          }
          set({ coins: s.coins - CUBE_PACK.price, cubes: s.cubes + CUBE_PACK.cubes });
          playSfx("collect");
        },

        buyCosmetic: (id) => {
          const s = get();
          const offer = PET_COSMETICS_FOR_SALE.find((c) => c.id === id);
          if (!offer || s.ownedCosmetics.includes(id)) return;
          if (s.coins < offer.price) {
            get().toastMsg(`Tarvitset ${offer.price - s.coins} 🪙 lisää.`);
            playSfx("error");
            return;
          }
          set({ coins: s.coins - offer.price, ownedCosmetics: [...s.ownedCosmetics, id] });
          playSfx("upgrade");
        },

        equip: (id, slot, cos) => {
          updatePet(id, (p) => ({ ...p, cosmetics: { ...p.cosmetics, [slot]: cos } }));
          playSfx("pop");
        },

        claimQuest: () => {
          const s = get();
          const q = activeQuest(QUESTS, s.claimed);
          if (!q || !isDone(q, questFacts(s))) return;
          set({
            claimed: [...s.claimed, q.id],
            cubes: s.cubes + (q.reward.cubes ?? 0),
            coins: s.coins + (q.reward.coins ?? 0),
            unlocked: q.reward.unlock && !s.unlocked.includes(q.reward.unlock) ? [...s.unlocked, q.reward.unlock] : s.unlocked,
          });
          fx("confetti", [player.x - HALF, player.h + 1.5, player.y - HALF]);
          playSfx("upgrade");
          const reward = [q.reward.cubes ? `+${q.reward.cubes} 🧊` : "", q.reward.coins ? `+${q.reward.coins} 🪙` : ""].filter(Boolean).join(" ");
          get().toastMsg(`${q.icon} ${q.title}: ${reward}${q.reward.unlock ? ` · Uusi osa: ${PARTS[q.reward.unlock].name}!` : ""}`);
        },

        enterBuild: (area) => {
          const s = get();
          const site = WORLD.def.sites.find((x) => x.id === area);
          const tab: BuildTab = site ? "palat" : s.creative ? "palat" : "heita";
          const tool: BuildTool | null = site
            ? { k: "part", part: site.hint[0].part, rot: site.hint[0].rot, material: PARTS[site.hint[0].part].materials[0] }
            : s.creative
              ? { k: "part", part: "kuutio", rot: 0, material: PARTS.kuutio.materials[0] }
              : null;
          set({ mode: "build", build: { area, tab, tool, hover: null, prefabAt: null }, goal: null, modal: null });
          if (site) {
            const cost = site.hint.reduce((n, h) => n + PARTS[h.part].cost, 0);
            get().say("sitePrompt", { place: site.name, cubes: String(cost) });
          } else if (s.creative) {
            /* welcome line comes from startCreative / afterLoad */
          } else if (s.ftue === "done") {
            get().say("buildHere");
          }
          playSfx("select");
        },

        exitBuild: () => {
          set({ mode: "play", build: null });
          playSfx("tap");
        },

        setTab: (tab) => {
          const b = get().build;
          if (b) set({ build: { ...b, tab, tool: null, prefabAt: null } });
          playSfx("tap");
        },

        setTool: (tool) => {
          const b = get().build;
          if (!b) return;
          let prefabAt = b.prefabAt;
          if (tool?.k === "prefab" && !prefabAt) {
            const P = WORLD.plot;
            const me = tileOf(player);
            const inside = inRect(P, me.x, me.y);
            prefabAt = inside ? { x: Math.min(me.x + 1, P.x + P.w - 3), y: Math.max(P.y, me.y - 3) } : { x: P.x + 6, y: P.y + 5 };
          }
          set({ build: { ...b, tool, prefabAt: tool?.k === "prefab" ? prefabAt : null } });
          playSfx("tap");
        },

        rotateTool: () => {
          const b = get().build;
          if (!b?.tool || b.tool.k === "remove") return;
          set({ build: { ...b, tool: { ...b.tool, rot: ((b.tool.rot + 1) % 4) as Rot } } });
          playSfx("tap");
        },

        setMaterial: (m) => {
          const b = get().build;
          if (b?.tool?.k === "part") set({ build: { ...b, tool: { ...b.tool, material: m } } });
          playSfx("tap");
        },

        hoverBuild: (t) => {
          const b = get().build;
          if (!b) return;
          const h = b.hover;
          if (h && t && h.x === t.x && h.y === t.y && h.edge === t.edge) return;
          set({ build: { ...b, hover: t } });
        },

        tapBuild: (t) => {
          const s = get();
          const b = s.build;
          if (!b?.tool) {
            if (b) set({ build: { ...b, hover: t } });
            return;
          }
          const area = areaOf(b.area, s.creative);
          switch (b.tool.k) {
            case "prefab":
              set({ build: { ...b, prefabAt: { x: t.x, y: t.y }, hover: t } });
              playSfx("tap");
              return;
            case "remove": {
              if (!inRect(area.rect, t.x, t.y)) return;
              const row = pickPart(s.parts, PARTS, t.x, t.y, t.edge);
              if (!row) return;
              const refund = s.creative ? 0 : refundOf(row, PARTS);
              const nests = Object.fromEntries(Object.entries(s.nests).filter(([k]) => k !== row.uid));
              const fields = Object.fromEntries(Object.entries(s.fields).filter(([k]) => k !== row.uid));
              set({
                parts: s.parts.filter((p) => p.uid !== row.uid),
                cubes: s.cubes + refund,
                nests,
                fields,
                beaconLitAt: PARTS[row.part].building === "beacon" ? null : s.beaconLitAt,
                telemetry: { ...s.telemetry, removes: s.telemetry.removes + 1 },
              });
              fx("dust", tileWorld(t, row.level + 0.3));
              if (refund) fx("text", tileWorld(t, row.level + 1.4), `+${refund} 🧊`);
              playSfx("tap");
              return;
            }
            case "part": {
              const def = PARTS[b.tool.part];
              const rot = def.slot === "wall" && t.edge ? (["N", "E", "S", "W"].indexOf(t.edge) as Rot) : b.tool.rot;
              const level = def.stack
                ? nextStackLevel(allParts(s.parts), PARTS, area, GROUND, t.x, t.y)
                : (area.level ?? GROUND.level(t.x, t.y));
              const row: NewPart = { part: def.id, x: t.x, y: t.y, level, rot, material: b.tool.material };
              const r = canPlace(allParts(s.parts), placeCtx(s, area), row);
              if (!r.ok) {
                telemetryFail(r.reason);
                if (r.reason === "cubes") get().say("noCubes");
                else get().toastMsg(failText(r.reason));
                playSfx("error");
                return;
              }
              const newRow: PartRow = { ...row, uid: uid("r") };
              set({
                parts: [...s.parts, newRow],
                cubes: s.creative ? s.cubes : s.cubes - def.cost,
                born: { ...s.born, [newRow.uid]: performance.now() },
                build: { ...b, hover: t, tool: def.slot === "wall" ? { ...b.tool, rot } : b.tool },
                telemetry: { ...s.telemetry, builds: s.telemetry.builds + 1 },
              });
              fx("dust", tileWorld(t, level + 0.1));
              playSfx("place");
              if (s.ftue === "addWindow") get().ftueEvent({ t: "partPlaced", part: def.id });
              if (!s.creative) checkSites();
              return;
            }
            default: {
              const _exhaustive: never = b.tool;
              return _exhaustive;
            }
          }
        },

        throwPrefab: () => {
          const s = get();
          const b = s.build;
          if (!b || b.tool?.k !== "prefab" || !b.prefabAt || s.throwAnim) return;
          const area = areaOf(b.area, s.creative);
          const prefab = PREFABS[b.tool.prefab];
          const level = area.level ?? GROUND.level(b.prefabAt.x, b.prefabAt.y);
          const rows = expandPrefab(prefab, PARTS, b.prefabAt, b.tool.rot, level);
          const r = canPlacePrefab(allParts(s.parts), placeCtx(s, area), rows);
          if (!r.ok) {
            telemetryFail(r.reason);
            if (r.reason === "cubes") get().say("noCubes");
            else get().toastMsg(failText(r.reason));
            playSfx("error");
            return;
          }
          const [w, h] = b.tool.rot % 2 ? [prefab.size[1], prefab.size[0]] : prefab.size;
          const to: [number, number, number] = [b.prefabAt.x + w / 2 - HALF, level + 0.6, b.prefabAt.y + h / 2 - HALF];
          const from: [number, number, number] = [player.x - HALF, player.h + 1.2, player.y - HALF];
          const dur = 750;
          set({ throwAnim: { id: Date.now(), from, to, start: performance.now(), dur }, cubes: s.cubes - r.cost });
          playSfx("select");
          const prefabId = prefab.id;
          window.setTimeout(() => {
            const now = performance.now();
            const newRows: PartRow[] = rows.map((row) => ({ ...row, uid: uid("r") }));
            const born = { ...get().born };
            newRows.forEach((row, i) => (born[row.uid] = now + i * 55));
            set((st) => ({
              parts: [...st.parts, ...newRows],
              born,
              throwAnim: null,
              build: st.build && { ...st.build, prefabAt: null, tool: null },
              telemetry: { ...st.telemetry, builds: st.telemetry.builds + 1 },
            }));
            fx("dust", [to[0], level + 0.2, to[2]]);
            fx("sparkle", [to[0], level + 1, to[2]]);
            playSfx("upgrade");
            get().ftueEvent({ t: "prefabPlaced", prefab: prefabId });
            checkSites();
          }, dur);
        },

        restInNest: (partUid, petUid) => {
          const s = get();
          const pet = s.pets.find((p) => p.uid === petUid);
          if (!pet) return;
          const nests = Object.fromEntries(Object.entries(s.nests).filter(([, v]) => v !== petUid));
          nests[partUid] = petUid;
          const team = s.team.length > 1 ? s.team.filter((x) => x !== petUid) : s.team;
          set({ nests, team, modal: null });
          updatePet(petUid, (p) => ({ ...p, needs: care(p.needs, "rest", NEST_REST) }));
          get().say("nest", { pet: pet.nickname });
          playSfx("collect");
        },

        tapField: (fieldUid) => {
          const s = get();
          const row = s.parts.find((p) => p.uid === fieldUid);
          if (!row) return;
          const state = fieldState(s.fields[fieldUid], Date.now());
          const pos = tileWorld({ x: row.x + 1, y: row.y + 1 }, row.level + 1);
          switch (state.stage) {
            case "empty":
              set({ fields: { ...s.fields, [fieldUid]: Date.now() } });
              fx("dust", pos);
              playSfx("place");
              get().say("field");
              return;
            case "growing":
              get().toastMsg(`Pelto kasvaa… ${Math.round(state.progress * 100)} %`);
              playSfx("tap");
              return;
            case "ready": {
              const helper = s.team.some((id) => SPECIES[s.pets.find((p) => p.uid === id)?.species ?? ""]?.line === "kipinapupu");
              const amount = FIELD_YIELD + (helper ? 1 : 0);
              const fields = { ...s.fields };
              delete fields[fieldUid];
              set({ fields, items: { ...s.items, omena: (s.items.omena ?? 0) + amount }, stats: { ...s.stats, harvests: s.stats.harvests + 1 } });
              fx("text", pos, `+${amount} 🍎`);
              fx("sparkle", pos);
              playSfx("collect");
              get().say("harvest");
              return;
            }
            default: {
              const _exhaustive: never = state;
              return _exhaustive;
            }
          }
        },

        playground: () => {
          const s = get();
          const home = new Set([...s.team, ...s.pets.filter((p) => !Object.values(s.nests).includes(p.uid)).map((p) => p.uid)]);
          set({ pets: s.pets.map((p) => (home.has(p.uid) ? { ...p, needs: care(p.needs, "play", PLAY_AMOUNT), friendship: Math.min(100, p.friendship + 3) } : p)) });
          fx("hearts", [player.x - HALF, player.h + 1.2, player.y - HALF]);
          fx("confetti", [player.x - HALF, player.h + 1.5, player.y - HALF]);
          get().toastMsg("Kaverit leikkivät! ⚽ Leikki täyttyi.");
          playSfx("success");
        },

        lightBeacon: () => {
          const s = get();
          if (s.beaconLitAt) {
            const left = Math.max(0, Math.ceil((BEACON_MS - (Date.now() - s.beaconLitAt)) / 1000));
            get().toastMsg(`Majakka loistaa! Seuraava kaveri saapuu noin ${left} s päästä.`);
            return;
          }
          set({ beaconLitAt: Date.now() - BEACON_MS + 20_000 });
          get().say("beacon");
          playSfx("upgrade");
        },

        craft: (id) => {
          const s = get();
          const r = RECIPES.find((x) => x.id === id);
          if (!r) return;
          const missing = Object.entries(r.cost).find(([item, n]) => (s.items[item] ?? 0) < n);
          if (missing) {
            get().toastMsg(`Tarvitset lisää: ${ITEMS[missing[0]].emoji}`);
            playSfx("error");
            return;
          }
          const items = { ...s.items };
          for (const [item, n] of Object.entries(r.cost)) items[item] -= n;
          if (r.gives.item) items[r.gives.item] = (items[r.gives.item] ?? 0) + r.gives.amount;
          set({ items, cubes: s.cubes + (r.gives.cubes ?? 0) });
          fx("sparkle", [player.x - HALF, player.h + 1.2, player.y - HALF]);
          playSfx("upgrade");
        },

        setSetting: (k, v) => {
          set((s) => ({ settings: { ...s.settings, [k]: v } }));
          if (k === "muted") setMuted(Boolean(v));
          if (k === "voice") setVoiceEnabled(Boolean(v));
        },

        resetAll: () => {
          set({ ...emptySave(Date.now()), ...transient, hydrated: true });
          setPlayer(WORLD.spawn);
        },

        skipFtue: () => {
          const s = get();
          let pets = s.pets;
          let team = s.team;
          if (pets.length === 0 || team.length === 0) {
            const pet = { ...newPet(SPECIES.boksikoira, 3, uid("p"), Date.now()), friendship: 10 };
            pets = [pet, ...pets];
            team = [pet.uid];
          }
          set({
            ftue: "done",
            avatar: s.avatar ?? { skin: "#F6D2B5", hair: "#5A3E2B", shirt: "#FF7F66", pack: "#3FA9F5", hairStyle: "short" },
            pets,
            team,
            modal: null,
          });
        },

        unlockLimit: () => set((s) => ({ modal: null, playDay: { ...s.playDay, ms: 0 } })),

        pushFx: (kind, pos, text) => {
          const id = seq++;
          set((s) => ({ fx: [...s.fx, { id, kind, pos, text }] }));
          window.setTimeout(() => set((s) => ({ fx: s.fx.filter((f) => f.id !== id) })), kind === "text" ? 1400 : 1700);
        },
      };
    },
    {
      name: "minibox-maailma-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => saveOf(s as MbState),
    },
  ),
);

export type { Tile };
