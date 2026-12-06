import { nextRandom } from "@/core/rng";
import { typeMultiplier } from "./elements";
import { movesOf, statsAt } from "./progression";
import type { MoveDef, PetType, Rarity, SpeciesDef } from "./types";

export type Side = "player" | "foe";
export type BattleKind = "wild" | "master";
export type Outcome = "won" | "lost" | "caught" | "fled";
export type Effectiveness = "super" | "weak" | "normal";

export type Fighter = {
  uid: string;
  species: string;
  name: string;
  type: PetType;
  rarity: Rarity;
  level: number;
  hp: number;
  max: number;
  atk: number;
  def: number;
  spd: number;
  moves: string[];
  uses: Record<string, number>;
  shield: number;
  power: boolean;
};

export type MbBattle = {
  kind: BattleKind;
  seed: number;
  player: Fighter[];
  foe: Fighter[];
  active: Record<Side, number>;
  calm: number;
  attempts: number;
  foeTired: boolean;
  turn: number;
  outcome: Outcome | null;
};

export type BattleAction =
  | { t: "move"; move: string }
  | { t: "switch"; index: number }
  | { t: "treat" }
  | { t: "throw"; timing: number }
  | { t: "flee" };

export type BattleEvent =
  | { t: "enter"; side: Side; index: number }
  | { t: "move"; side: Side; move: string }
  | { t: "hit"; side: Side; dmg: number; hp: number; eff: Effectiveness; shielded: boolean }
  | { t: "heal"; side: Side; amount: number; hp: number }
  | { t: "buff"; side: Side; effect: "shield" | "power" }
  | { t: "tired"; side: Side; index: number }
  | { t: "treat"; calm: number }
  | { t: "throw"; chance: number; caught: boolean; wobbles: number }
  | { t: "end"; outcome: Outcome };

export type BattleContent = { species: Record<string, SpeciesDef>; moves: Record<string, MoveDef> };

export type FighterInput = { uid: string; species: string; level: number; nickname?: string };

export const TREAT_CALM = 0.25;
export const MAX_CALM = 0.5;
export const GUARANTEED_ATTEMPT = 3;

export function makeFighter(c: BattleContent, p: FighterInput): Fighter {
  const def = c.species[p.species];
  const s = statsAt(def, p.level);
  const moves = movesOf(def);
  return {
    uid: p.uid,
    species: def.id,
    name: p.nickname ?? def.name,
    type: def.type,
    rarity: def.rarity,
    level: p.level,
    hp: s.hp,
    max: s.hp,
    atk: s.atk,
    def: s.def,
    spd: s.spd,
    moves,
    uses: Object.fromEntries(moves.filter((m) => c.moves[m].uses).map((m) => [m, c.moves[m].uses!])),
    shield: 0,
    power: false,
  };
}

export function createBattle(
  c: BattleContent,
  kind: BattleKind,
  party: FighterInput[],
  foes: FighterInput[],
  seed: number,
): { state: MbBattle; events: BattleEvent[] } {
  const state: MbBattle = {
    kind,
    seed,
    player: party.map((p) => makeFighter(c, p)),
    foe: foes.map((p) => makeFighter(c, p)),
    active: { player: 0, foe: 0 },
    calm: 0,
    attempts: 0,
    foeTired: false,
    turn: 0,
    outcome: null,
  };
  return {
    state,
    events: [
      { t: "enter", side: "foe", index: 0 },
      { t: "enter", side: "player", index: 0 },
    ],
  };
}

export function active(s: MbBattle, side: Side) {
  return s[side][s.active[side]];
}

export function effectiveness(mult: number): Effectiveness {
  return mult > 1.01 ? "super" : mult < 0.99 ? "weak" : "normal";
}

export function captureChance(s: MbBattle, timing: number) {
  if (s.foeTired || s.attempts + 1 >= GUARANTEED_ATTEMPT) return 1;
  const foe = active(s, "foe");
  const tired = 1 - foe.hp / foe.max;
  const rare = foe.rarity === "common" ? 0 : 0.1;
  return Math.min(0.95, Math.max(0.05, 0.3 + 0.5 * tired + s.calm + 0.15 * timing - rare));
}

class Dice {
  constructor(public seed: number) {}
  next() {
    const [v, s] = nextRandom(this.seed);
    this.seed = s;
    return v;
  }
}

function clone(s: MbBattle): MbBattle {
  return {
    ...s,
    player: s.player.map((f) => ({ ...f, uses: { ...f.uses } })),
    foe: s.foe.map((f) => ({ ...f, uses: { ...f.uses } })),
    active: { ...s.active },
  };
}

function other(side: Side): Side {
  return side === "player" ? "foe" : "player";
}

export function canUse(f: Fighter, moveId: string) {
  return f.uses[moveId] === undefined || f.uses[moveId] > 0;
}

function applyMove(c: BattleContent, s: MbBattle, side: Side, moveId: string, dice: Dice, events: BattleEvent[]) {
  const me = active(s, side);
  const move = c.moves[moveId];
  if (!move || !canUse(me, moveId)) return;
  if (me.uses[moveId] !== undefined) me.uses[moveId] -= 1;
  events.push({ t: "move", side, move: moveId });
  if (move.kind === "support") {
    switch (move.effect) {
      case "heal": {
        const amount = Math.min(me.max - me.hp, Math.ceil(me.max * 0.35));
        me.hp += amount;
        events.push({ t: "heal", side, amount, hp: me.hp });
        return;
      }
      case "shield":
        me.shield = 2;
        events.push({ t: "buff", side, effect: "shield" });
        return;
      case "power":
        me.power = true;
        events.push({ t: "buff", side, effect: "power" });
        return;
      case undefined:
        return;
      default: {
        const _exhaustive: never = move.effect;
        return _exhaustive;
      }
    }
  }
  const target = active(s, other(side));
  const mult = typeMultiplier(move.type, [target.type]);
  const roll = 0.85 + dice.next() * 0.15;
  let dmg = ((move.power ?? 40) / 10) * (2 + me.level * 0.4) * (me.atk / target.def) * mult * roll;
  if (me.power) {
    dmg *= 1.5;
    me.power = false;
  }
  const shielded = target.shield > 0;
  if (shielded) {
    dmg *= 0.5;
    target.shield -= 1;
  }
  const final = Math.max(1, Math.round(dmg));
  target.hp = Math.max(0, target.hp - final);
  events.push({ t: "hit", side: other(side), dmg: final, hp: target.hp, eff: effectiveness(mult), shielded });
}

export function foeChoice(c: BattleContent, s: MbBattle, dice: Dice | { next: () => number }): string {
  const me = active(s, "foe");
  const target = active(s, "player");
  const usable = me.moves.filter((m) => canUse(me, m));
  const heal = usable.find((m) => c.moves[m].effect === "heal");
  if (heal && me.hp < me.max * 0.4 && dice.next() < 0.5) return heal;
  const attacks = usable.filter((m) => c.moves[m].kind === "attack");
  const strong = attacks.filter((m) => typeMultiplier(c.moves[m].type, [target.type]) > 1);
  const pool = strong.length > 0 && dice.next() < 0.6 ? strong : attacks.length > 0 ? attacks : usable;
  return pool[Math.floor(dice.next() * pool.length)];
}

function nextHealthy(team: Fighter[]) {
  return team.findIndex((f) => f.hp > 0);
}

/** Resolves knocked-out fighters; returns true when the battle is over. */
function settleTired(s: MbBattle, events: BattleEvent[]): boolean {
  const foe = active(s, "foe");
  if (foe.hp <= 0 && !s.foeTired) {
    events.push({ t: "tired", side: "foe", index: s.active.foe });
    if (s.kind === "wild") {
      s.foeTired = true;
    } else {
      const next = nextHealthy(s.foe);
      if (next < 0) {
        s.outcome = "won";
        events.push({ t: "end", outcome: "won" });
        return true;
      }
      s.active.foe = next;
      events.push({ t: "enter", side: "foe", index: next });
    }
  }
  const me = active(s, "player");
  if (me.hp <= 0) {
    events.push({ t: "tired", side: "player", index: s.active.player });
    const next = nextHealthy(s.player);
    if (next < 0) {
      s.outcome = "lost";
      events.push({ t: "end", outcome: "lost" });
      return true;
    }
    s.active.player = next;
    events.push({ t: "enter", side: "player", index: next });
  }
  return false;
}

function foeTurn(c: BattleContent, s: MbBattle, dice: Dice, events: BattleEvent[]) {
  if (s.foeTired) return;
  applyMove(c, s, "foe", foeChoice(c, s, dice), dice, events);
}

export function step(c: BattleContent, state: MbBattle, action: BattleAction): { state: MbBattle; events: BattleEvent[] } {
  if (state.outcome) return { state, events: [] };
  const s = clone(state);
  const dice = new Dice(s.seed);
  const events: BattleEvent[] = [];
  s.turn += 1;
  switch (action.t) {
    case "move": {
      const me = active(s, "player");
      if (!me.moves.includes(action.move) || !canUse(me, action.move)) return { state, events: [] };
      if (s.foeTired) return { state, events: [] };
      const foe = active(s, "foe");
      const playerFirst = me.spd > foe.spd || (me.spd === foe.spd && dice.next() < 0.5);
      if (playerFirst) {
        applyMove(c, s, "player", action.move, dice, events);
        if (!settleTired(s, events) && active(s, "foe").hp > 0 && !s.foeTired) {
          foeTurn(c, s, dice, events);
          settleTired(s, events);
        }
      } else {
        foeTurn(c, s, dice, events);
        if (!settleTired(s, events) && active(s, "player").uid === me.uid) {
          applyMove(c, s, "player", action.move, dice, events);
          settleTired(s, events);
        }
      }
      break;
    }
    case "switch": {
      const target = s.player[action.index];
      if (!target || target.hp <= 0 || action.index === s.active.player) return { state, events: [] };
      s.active.player = action.index;
      events.push({ t: "enter", side: "player", index: action.index });
      foeTurn(c, s, dice, events);
      settleTired(s, events);
      break;
    }
    case "treat": {
      if (s.kind !== "wild" || s.foeTired) return { state, events: [] };
      s.calm = Math.min(MAX_CALM, s.calm + TREAT_CALM);
      events.push({ t: "treat", calm: s.calm });
      break;
    }
    case "throw": {
      if (s.kind !== "wild") return { state, events: [] };
      const chance = captureChance(s, Math.max(0, Math.min(1, action.timing)));
      s.attempts += 1;
      const caught = dice.next() < chance;
      events.push({ t: "throw", chance, caught, wobbles: caught ? 3 : 1 + Math.floor(dice.next() * 2) });
      if (caught) {
        s.outcome = "caught";
        events.push({ t: "end", outcome: "caught" });
      } else {
        foeTurn(c, s, dice, events);
        settleTired(s, events);
      }
      break;
    }
    case "flee": {
      s.outcome = s.kind === "wild" && s.foeTired ? "won" : "fled";
      events.push({ t: "end", outcome: s.outcome });
      break;
    }
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
  s.seed = dice.seed;
  return { state: s, events };
}
