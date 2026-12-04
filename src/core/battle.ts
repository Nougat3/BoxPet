import { moodMultiplier, friendshipLevel } from "./needs";
import { defaultMoves } from "./progression";
import { Rng } from "./rng";
import { levelFactor, stageMultiplier, statsFor, typeMultiplier } from "./stats";
import type { Content, ElementType, ItemDef, MoveDef, Pet, Rarity, StageStat, Stats } from "./types";

export type Side = "player" | "foe";
export type BattleKind = "wild" | "trainer" | "master";
export type Outcome = "won" | "caught" | "fled" | "tired";
export type Timing = "good" | "great" | "perfect";

export type BattlePet = {
  uid: string;
  species: string;
  name: string;
  level: number;
  type: ElementType;
  stats: Stats;
  maxHp: number;
  hp: number;
  moves: { id: string; uses: number | null }[];
  stages: Record<StageStat, number>;
  friendship: number;
  gear?: ItemDef["gear"];
  endureUsed: boolean;
};

type SideState = { active: number; team: BattlePet[]; charge: number };

export type BattleState = {
  seed: number;
  turn: number;
  kind: BattleKind;
  trainerId?: string;
  ai: "wild" | "basic" | "smart";
  foeSwitched: boolean;
  player: SideState & { participants: string[] };
  foe: SideState;
  phase: "choose" | "switch" | "ended";
  outcome?: Outcome;
};

export type BattleAction =
  | { kind: "move"; slot: number }
  | { kind: "capsule"; item: string; timing: Timing }
  | { kind: "item"; item: string; target: number }
  | { kind: "switch"; index: number }
  | { kind: "flee" };

export type Effectiveness = "super" | "normal" | "weak";

export type BattleEvent =
  | { t: "enter"; side: Side; index: number }
  | { t: "move"; side: Side; move: string }
  | { t: "hit"; side: Side; amount: number; eff: Effectiveness; friend: boolean; hp: number }
  | { t: "stat"; side: Side; stat: StageStat; delta: number }
  | { t: "heal"; side: Side; amount: number; hp: number }
  | { t: "charge"; side: Side; value: number }
  | { t: "endure"; side: Side }
  | { t: "item"; item: string; hp: number }
  | { t: "capsule"; shakes: number; caught: boolean }
  | { t: "tired"; side: Side; index: number }
  | { t: "needSwitch" }
  | { t: "end"; outcome: Outcome };

export const SUPER_CHARGE = 3;
const RARITY_CATCH: Record<Rarity, number> = { common: 0.55, uncommon: 0.35, rare: 0.2, legend: 0.08 };
const TIMING_MULT: Record<Timing, number> = { good: 1, great: 1.3, perfect: 1.6 };

export function toBattlePet(content: Content, pet: Pet): BattlePet {
  const species = content.species[pet.species];
  const stats = statsFor(species, pet.level, moodMultiplier(pet.needs));
  return {
    uid: pet.uid,
    species: pet.species,
    name: pet.nickname,
    level: pet.level,
    type: species.type,
    stats,
    maxHp: stats.hp,
    hp: Math.max(0, Math.min(stats.hp, pet.hp)),
    moves: pet.moves.map((id) => ({ id, uses: content.moves[id]?.uses ?? null })),
    stages: { atk: 0, def: 0, spd: 0 },
    friendship: pet.friendship,
    gear: pet.gear ? content.items[pet.gear]?.gear : undefined,
    endureUsed: false,
  };
}

export function wildBattlePet(content: Content, speciesId: string, level: number, uid: string): BattlePet {
  const pet: Pet = {
    uid,
    species: speciesId,
    nickname: content.species[speciesId].name,
    level,
    xp: 0,
    hp: 9999,
    moves: [],
    cosmetics: {},
    needs: { hunger: 80, joy: 80, clean: 80, sleep: 80 },
    friendship: 0,
    careToday: { day: "", count: 0 },
    caughtAt: 0,
  };
  pet.moves = defaultMoves(content, speciesId, level);
  return toBattlePet(content, pet);
}

export function createBattle(opts: {
  content: Content;
  kind: BattleKind;
  party: Pet[];
  foes: BattlePet[];
  seed: number;
  trainerId?: string;
  ai: BattleState["ai"];
}): { state: BattleState; events: BattleEvent[] } {
  const team = opts.party.map((p) => toBattlePet(opts.content, p));
  const active = Math.max(0, team.findIndex((p) => p.hp > 0));
  const state: BattleState = {
    seed: opts.seed,
    turn: 0,
    kind: opts.kind,
    trainerId: opts.trainerId,
    ai: opts.ai,
    foeSwitched: false,
    player: { active, team, charge: 0, participants: [team[active].uid] },
    foe: { active: 0, team: opts.foes, charge: 0 },
    phase: "choose",
  };
  return {
    state,
    events: [
      { t: "enter", side: "foe", index: 0 },
      { t: "enter", side: "player", index: active },
    ],
  };
}

export function activePet(state: BattleState, side: Side) {
  const s = side === "player" ? state.player : state.foe;
  return s.team[s.active];
}

export function canUseMove(state: BattleState, side: Side, slot: number, content: Content) {
  const pet = activePet(state, side);
  const m = pet.moves[slot];
  if (!m) return false;
  const def = content.moves[m.id];
  if (!def) return false;
  if (def.category === "super") return (side === "player" ? state.player : state.foe).charge >= SUPER_CHARGE;
  if (m.uses !== null && m.uses <= 0) return false;
  return true;
}

export function captureChance(rarity: Rarity, hpPct: number, timing: Timing, capsuleMult: number) {
  const p = RARITY_CATCH[rarity] * (1.4 - hpPct) * TIMING_MULT[timing] * capsuleMult;
  return Math.max(0.03, Math.min(0.95, p));
}

function clone(state: BattleState): BattleState {
  return structuredClone(state);
}

function sideOf(state: BattleState, side: Side) {
  return side === "player" ? state.player : state.foe;
}

function other(side: Side): Side {
  return side === "player" ? "foe" : "player";
}

export function step(
  prev: BattleState,
  action: BattleAction,
  content: Content,
): { state: BattleState; events: BattleEvent[] } {
  if (prev.phase === "ended") return { state: prev, events: [] };
  const state = clone(prev);
  const rng = new Rng(state.seed);
  const events: BattleEvent[] = [];

  if (state.phase === "switch") {
    if (action.kind !== "switch") return { state: prev, events: [] };
    if (!doSwitch(state, "player", action.index, events)) return { state: prev, events: [] };
    state.phase = "choose";
    state.seed = rng.seed;
    return { state, events };
  }

  if (!isValid(state, action, content)) return { state: prev, events: [] };
  state.turn += 1;

  const foeAction = chooseFoeAction(state, content, rng);

  const playerFirstPriority = action.kind !== "move";
  const foeFirstPriority = foeAction.kind === "switch";

  type Queued = { side: Side; run: () => void };
  const queue: Queued[] = [];
  const playerRun = () => runPlayerAction(state, action, content, rng, events);
  const foeRun = () => {
    if (foeAction.kind === "switch") {
      doSwitch(state, "foe", foeAction.index, events);
      state.foeSwitched = true;
    } else {
      executeMove(state, "foe", foeAction.slot, content, rng, events);
    }
  };

  if (playerFirstPriority && !foeFirstPriority) {
    queue.push({ side: "player", run: playerRun }, { side: "foe", run: foeRun });
  } else if (foeFirstPriority && !playerFirstPriority) {
    queue.push({ side: "foe", run: foeRun }, { side: "player", run: playerRun });
  } else {
    const ps = speed(activePet(state, "player"));
    const fs = speed(activePet(state, "foe"));
    if (ps >= fs) queue.push({ side: "player", run: playerRun }, { side: "foe", run: foeRun });
    else queue.push({ side: "foe", run: foeRun }, { side: "player", run: playerRun });
  }

  const actorAtStart: Record<Side, string> = {
    player: activePet(state, "player").uid,
    foe: activePet(state, "foe").uid,
  };
  for (const q of queue) {
    if (state.phase !== "choose") break;
    if (q.side === "player" && action.kind === "move" && activePet(state, "player").uid !== actorAtStart.player) continue;
    if (q.side === "foe" && foeAction.kind === "move" && activePet(state, "foe").uid !== actorAtStart.foe) continue;
    if (activePet(state, q.side).hp <= 0) continue;
    q.run();
  }

  state.seed = rng.seed;
  return { state, events };
}

function isValid(state: BattleState, action: BattleAction, content: Content) {
  switch (action.kind) {
    case "move":
      return canUseMove(state, "player", action.slot, content);
    case "capsule":
      return state.kind === "wild" && Boolean(content.items[action.item]?.capsuleMult);
    case "item": {
      const target = state.player.team[action.target];
      return Boolean(content.items[action.item]?.healPct) && Boolean(target) && target.hp > 0 && target.hp < target.maxHp;
    }
    case "switch": {
      const t = state.player.team[action.index];
      return Boolean(t) && t.hp > 0 && action.index !== state.player.active;
    }
    case "flee":
      return state.kind === "wild";
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

function runPlayerAction(state: BattleState, action: BattleAction, content: Content, rng: Rng, events: BattleEvent[]) {
  switch (action.kind) {
    case "move":
      executeMove(state, "player", action.slot, content, rng, events);
      return;
    case "switch":
      doSwitch(state, "player", action.index, events);
      return;
    case "item": {
      const target = state.player.team[action.target];
      const pct = content.items[action.item].healPct ?? 0;
      const amount = Math.min(target.maxHp - target.hp, Math.ceil(target.maxHp * pct));
      target.hp += amount;
      events.push({ t: "item", item: action.item, hp: target.hp });
      if (action.target === state.player.active) events.push({ t: "heal", side: "player", amount, hp: target.hp });
      return;
    }
    case "capsule": {
      const foe = activePet(state, "foe");
      const p = captureChance(
        content.species[foe.species].rarity,
        foe.hp / foe.maxHp,
        action.timing,
        content.items[action.item].capsuleMult ?? 1,
      );
      const caught = rng.next() < p;
      const shakes = caught ? 3 : Math.floor(rng.next() * 3);
      events.push({ t: "capsule", shakes, caught });
      if (caught) end(state, "caught", events);
      return;
    }
    case "flee":
      end(state, "fled", events);
      return;
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

function speed(p: BattlePet) {
  return p.stats.spd * stageMultiplier(p.stages.spd) * (p.gear?.stat === "spd" ? 1 + p.gear.pct : 1);
}

function doSwitch(state: BattleState, side: Side, index: number, events: BattleEvent[]) {
  const s = sideOf(state, side);
  const target = s.team[index];
  if (!target || target.hp <= 0) return false;
  s.team[s.active].stages = { atk: 0, def: 0, spd: 0 };
  s.active = index;
  if (side === "player" && !state.player.participants.includes(target.uid)) state.player.participants.push(target.uid);
  events.push({ t: "enter", side, index });
  return true;
}

export function computeDamage(
  attacker: BattlePet,
  defender: BattlePet,
  move: MoveDef,
  rng: Rng,
  allowFriend: boolean,
): { amount: number; eff: Effectiveness; friend: boolean } {
  const typeMult = typeMultiplier(move.type, defender.type);
  const atk = attacker.stats.atk * stageMultiplier(attacker.stages.atk) * (attacker.gear?.stat === "atk" ? 1 + attacker.gear.pct : 1);
  const def = defender.stats.def * stageMultiplier(defender.stages.def) * (defender.gear?.stat === "def" ? 1 + defender.gear.pct : 1);
  const gear = attacker.gear?.typeBoost === move.type ? 1 + attacker.gear.pct : 1;
  const friend = allowFriend && friendshipLevel(attacker.friendship) >= 5 && rng.next() < 0.15;
  const raw =
    (move.power ?? 0) * (atk / def) * 0.25 * levelFactor(attacker.level) * typeMult * gear * (friend ? 1.2 : 1) * rng.range(0.9, 1.1);
  return {
    amount: Math.max(1, Math.ceil(raw)),
    eff: typeMult > 1 ? "super" : typeMult < 1 ? "weak" : "normal",
    friend,
  };
}

function executeMove(state: BattleState, side: Side, slot: number, content: Content, rng: Rng, events: BattleEvent[]) {
  const me = sideOf(state, side);
  const them = sideOf(state, other(side));
  const attacker = me.team[me.active];
  const defender = them.team[them.active];
  const ref = attacker.moves[slot];
  const move = content.moves[ref.id];
  events.push({ t: "move", side, move: move.id });

  if (move.category === "support") {
    if (ref.uses !== null) ref.uses -= 1;
    const effect = move.effect;
    if (!effect) return;
    switch (effect.kind) {
      case "heal": {
        const amount = Math.min(attacker.maxHp - attacker.hp, Math.ceil(attacker.maxHp * effect.pct));
        attacker.hp += amount;
        events.push({ t: "heal", side, amount, hp: attacker.hp });
        return;
      }
      case "buff": {
        const before = attacker.stages[effect.stat];
        attacker.stages[effect.stat] = Math.min(3, before + effect.stages);
        events.push({ t: "stat", side, stat: effect.stat, delta: attacker.stages[effect.stat] - before });
        return;
      }
      case "debuff": {
        const before = defender.stages[effect.stat];
        defender.stages[effect.stat] = Math.max(-3, before - effect.stages);
        events.push({ t: "stat", side: other(side), stat: effect.stat, delta: defender.stages[effect.stat] - before });
        return;
      }
      default: {
        const _exhaustive: never = effect;
        return _exhaustive;
      }
    }
  }

  const { amount, eff, friend } = computeDamage(attacker, defender, move, rng, side === "player");
  if (move.category === "super") me.charge = 0;
  else me.charge = Math.min(SUPER_CHARGE, me.charge + 1);
  them.charge = Math.min(SUPER_CHARGE, them.charge + 1);

  let next = Math.max(0, defender.hp - amount);
  let endured = false;
  if (next === 0 && other(side) === "player" && !defender.endureUsed && friendshipLevel(defender.friendship) >= 8) {
    next = 1;
    defender.endureUsed = true;
    endured = true;
  }
  defender.hp = next;
  events.push({ t: "hit", side: other(side), amount, eff, friend, hp: next });
  if (endured) events.push({ t: "endure", side: other(side) });
  events.push({ t: "charge", side, value: me.charge }, { t: "charge", side: other(side), value: them.charge });

  if (defender.hp <= 0) handleTired(state, other(side), events);
}

function handleTired(state: BattleState, side: Side, events: BattleEvent[]) {
  const s = sideOf(state, side);
  events.push({ t: "tired", side, index: s.active });
  const nextIndex = s.team.findIndex((p) => p.hp > 0);
  if (side === "foe") {
    if (state.kind === "wild" || nextIndex < 0) {
      end(state, "won", events);
      return;
    }
    s.active = nextIndex;
    s.charge = 0;
    events.push({ t: "enter", side: "foe", index: nextIndex });
    return;
  }
  if (nextIndex < 0) {
    end(state, "tired", events);
    return;
  }
  state.phase = "switch";
  events.push({ t: "needSwitch" });
}

function end(state: BattleState, outcome: Outcome, events: BattleEvent[]) {
  state.phase = "ended";
  state.outcome = outcome;
  events.push({ t: "end", outcome });
}

type FoeAction = { kind: "move"; slot: number } | { kind: "switch"; index: number };

function expectedPower(content: Content, attacker: BattlePet, defender: BattlePet, moveId: string) {
  const m = content.moves[moveId];
  if (!m.power) return 0;
  return m.power * typeMultiplier(m.type, defender.type) * (attacker.gear?.typeBoost === m.type ? 1 + attacker.gear.pct : 1);
}

export function chooseFoeAction(state: BattleState, content: Content, rng: Rng): FoeAction {
  const me = activePet(state, "foe");
  const target = activePet(state, "player");
  const usable = me.moves.map((_, i) => i).filter((i) => canUseMove(state, "foe", i, content));
  if (usable.length === 0) return { kind: "move", slot: 0 };

  const defs = (i: number) => content.moves[me.moves[i].id];
  const heal = usable.find((i) => defs(i).effect?.kind === "heal");
  const superSlot = usable.find((i) => defs(i).category === "super");
  const attacks = usable.filter((i) => defs(i).category !== "support");
  const best = [...attacks].sort(
    (a, b) => expectedPower(content, me, target, me.moves[b].id) - expectedPower(content, me, target, me.moves[a].id),
  )[0];
  const hpPct = me.hp / me.maxHp;

  if (state.ai === "smart") {
    if (heal !== undefined && hpPct < 0.4) return { kind: "move", slot: heal };
    if (superSlot !== undefined) return { kind: "move", slot: superSlot };
    if (!state.foeSwitched && typeMultiplier(target.type, me.type) > 1) {
      const better = state.foe.team.findIndex(
        (p, i) => i !== state.foe.active && p.hp > 0 && typeMultiplier(p.type, target.type) > 1,
      );
      if (better >= 0) return { kind: "switch", index: better };
    }
    const buff = usable.find((i) => {
      const effect = defs(i).effect;
      return effect?.kind === "buff" && me.stages[effect.stat] < 1;
    });
    if (buff !== undefined && rng.next() < 0.25) return { kind: "move", slot: buff };
    if (best !== undefined && rng.next() < 0.85) return { kind: "move", slot: best };
    return { kind: "move", slot: rng.pick(usable) };
  }

  if (heal !== undefined && hpPct < 0.3) return { kind: "move", slot: heal };
  if (superSlot !== undefined && rng.next() < 0.6) return { kind: "move", slot: superSlot };
  if (best !== undefined && rng.next() < 0.7) return { kind: "move", slot: best };
  return { kind: "move", slot: rng.pick(usable) };
}
