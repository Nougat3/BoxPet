"use client";

import { useEffect, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { captureChance, type Fighter, type Side } from "../core/battle";
import { MOVES, SPECIES } from "../core/content";
import { TYPE_INFO } from "../core/elements";
import { useMb } from "../store";
import { Bar, CubeIcon, Portrait, TypeChip } from "./ui";

function useBattleDriver() {
  const busy = useMb((s) => s.battle?.busy ?? false);
  const queueLen = useMb((s) => s.battle?.queue.length ?? 0);
  const nonce = useMb((s) => s.battle?.anim?.nonce ?? 0);
  const fast = useMb((s) => s.battle?.fast ?? false);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    if (!busy) return;
    const s = useMb.getState();
    const b = s.battle;
    if (!b) return;
    const wait = b.anim ? Math.max(0, b.anim.ms - (Date.now() - b.anim.nonce)) : 0;
    timer.current = window.setTimeout(() => useMb.getState().advanceBattle(), fast ? Math.min(wait, 260) : wait);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [busy, queueLen, nonce, fast]);
}

function FighterCard({ side }: { side: Side }) {
  const { f, hp, master, index, count } = useMb(
    useShallow((s) => {
      const b = s.battle;
      const i = b?.view.active[side] ?? -1;
      return {
        f: b && i >= 0 ? (b.state[side][i] as Fighter) : null,
        hp: b && i >= 0 ? b.view.hp[side][i] : 0,
        master: b?.state.kind === "master",
        index: i,
        count: b?.state[side].length ?? 0,
      };
    }),
  );
  if (!f) return <div className="h-20" />;
  return (
    <div className={`flex items-center gap-2 rounded-3xl border-4 border-white bg-white/90 p-2 pr-3 shadow-toy-sm ${side === "foe" ? "flex-row-reverse text-right" : ""}`}>
      <Portrait species={f.species} size="md" dim={hp <= 0} />
      <div className="min-w-[8rem] flex-1">
        <div className={`flex items-center gap-1.5 ${side === "foe" ? "justify-end" : ""}`}>
          <span className="font-display text-lg font-black leading-none">{f.name}</span>
          <span className="text-xs font-black text-soft">Tas. {f.level}</span>
        </div>
        <div className={`my-1 flex gap-1 ${side === "foe" ? "justify-end" : ""}`}>
          <TypeChip type={f.type} small />
          {f.rarity !== "common" && <span className="rounded-full bg-lilac px-1.5 text-[10px] font-black">✨ harvinainen</span>}
        </div>
        <Bar value={hp} max={f.max} />
        {master && side === "foe" && (
          <div className="mt-1 flex justify-end gap-1">
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < index ? "bg-soft/30" : i === index ? "bg-coral" : "bg-mintDark"}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ThrowButton({ guaranteed, disabled }: { guaranteed: boolean; disabled: boolean }) {
  const start = useRef(performance.now());
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        const t = (((performance.now() - start.current) % 1200) / 1200) * 2;
        const timing = 1 - Math.abs(t - 1);
        useMb.getState().battleAct({ t: "throw", timing });
      }}
      className={`relative flex h-24 w-24 flex-col items-center justify-center rounded-[2rem] border-4 border-white font-display text-sm font-black text-ink shadow-toy active:translate-y-1 disabled:opacity-50 ${
        guaranteed ? "animate-bob bg-gradient-to-b from-[#FFF3A0] to-[#FFC93C]" : "bg-lemon"
      }`}
    >
      <span className="pointer-events-none absolute inset-2 rounded-[1.5rem] border-4 border-coral mb-ring" />
      <CubeIcon size={30} />
      <span className="mt-1">Heitä!</span>
    </button>
  );
}

export function BattleHud() {
  useBattleDriver();
  const b = useMb((s) => s.battle);
  const { treats, cubes, team } = useMb(useShallow((s) => ({ treats: s.items.herkku ?? 0, cubes: s.cubes, team: s.team })));
  if (!b) return null;
  const s = useMb.getState();
  const st = b.state;
  const me = st.player[st.active.player];
  const foe = st.foe[st.active.foe];
  const wild = st.kind === "wild";
  const ready = !b.busy && !st.outcome;
  const chance = wild ? captureChance(st, 0.5) : 0;
  const switchable = st.player.map((f, i) => ({ f, i })).filter(({ f, i }) => f.hp > 0 && i !== st.active.player);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
      onPointerDown={() => b.busy && s.skipBattle()}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto">
          <FighterCard side="player" />
        </div>
        <div className="pointer-events-auto">
          <FighterCard side="foe" />
          {wild && (
            <div className="mt-1 flex items-center justify-end gap-2 text-xs font-black text-white [text-shadow:0_1px_2px_#3B2F4A]">
              <span>{st.foeTired ? "😵 Väsynyt – nappaus onnistuu!" : `Nappausmahdollisuus ${Math.round(chance * 100)} %`}</span>
              <span>· Yritys {Math.min(st.attempts + 1, 3)}/3</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)]">
        {b.message && (
          <div className="animate-pop max-w-xl rounded-3xl border-4 border-white bg-white/95 px-5 py-2.5 text-center font-display text-xl font-black text-ink shadow-toy" key={b.anim?.nonce}>
            {b.message}
          </div>
        )}
        {b.busy && <div className="text-xs font-black text-white [text-shadow:0_1px_2px_#3B2F4A]">Napauta nopeuttaaksesi ⏩</div>}

        {ready && me && foe && (
          <div className="pointer-events-auto flex w-full max-w-3xl flex-wrap items-end justify-center gap-2">
            <div className={`grid grid-cols-2 gap-2 ${wild ? "basis-full sm:basis-0 sm:flex-1" : "flex-1"}`}>
              {me.moves.map((id) => {
                const m = MOVES[id];
                const left = m.uses !== undefined ? me.uses[id] ?? 0 : null;
                const color = TYPE_INFO[m.type].color;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={left === 0}
                    onClick={() => s.battleAct({ t: "move", move: id })}
                    className="flex min-h-16 items-center gap-2 rounded-2xl border-4 border-white px-3 py-2 text-left font-display font-black text-white shadow-toy-sm active:translate-y-0.5 disabled:opacity-40"
                    style={{ background: color }}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="min-w-0 flex-1 truncate leading-tight [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]">
                      {m.name}
                      <span className="block text-[11px] opacity-90">
                        {m.kind === "support" ? (m.effect === "heal" ? "Parantaa" : m.effect === "shield" ? "Suojus" : "Voimaa") : TYPE_INFO[m.type].name}
                        {left !== null ? ` · ${left}×` : ""}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              {wild && (
                <>
                  <button
                    type="button"
                    onClick={() => s.battleAct({ t: "treat" })}
                    disabled={treats <= 0 || st.foeTired}
                    className="flex h-24 w-20 flex-col items-center justify-center rounded-[2rem] border-4 border-white bg-blush font-display text-xs font-black shadow-toy active:translate-y-1 disabled:opacity-50"
                  >
                    <span className="text-3xl">🍪</span>
                    Herkku ×{treats}
                  </button>
                  <ThrowButton guaranteed={st.foeTired || st.attempts >= 2} disabled={cubes <= 0} />
                </>
              )}
              <div className="flex flex-col gap-2">
                {switchable.length > 0 && team.length > 1 && (
                  <select
                    aria-label="Vaihda kaveri"
                    value=""
                    onChange={(e) => e.target.value && s.battleAct({ t: "switch", index: Number(e.target.value) })}
                    className="h-11 rounded-2xl border-4 border-white bg-white px-2 font-display text-sm font-black shadow-toy-sm"
                  >
                    <option value="">🔁 Vaihda</option>
                    {switchable.map(({ f, i }) => (
                      <option key={f.uid} value={i}>
                        {f.name} ({SPECIES[f.species].name})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => s.battleAct({ t: "flee" })}
                  className="h-11 rounded-2xl border-4 border-white bg-white/90 px-3 font-display text-sm font-black text-soft shadow-toy-sm"
                >
                  {wild ? "👋 Päästä menemään" : "🏳️ Lopeta"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
